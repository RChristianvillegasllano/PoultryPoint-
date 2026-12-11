"""Account registration and credential storage."""

import re
from datetime import date, datetime, timedelta, timezone
from hashlib import sha256
from secrets import token_urlsafe
from typing import Annotated, Literal
from uuid import uuid4

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from argon2.low_level import Type
from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr, StringConstraints, ValidationError
from pydantic import field_validator, model_validator
from sqlalchemy import and_, delete, select
from sqlalchemy.engine import Engine
from sqlalchemy.exc import ArgumentError, IntegrityError, OperationalError
from sqlalchemy.orm import Session
from sqlalchemy.sql.elements import ColumnElement

from backend.auth_tokens import auth_settings, issue_access_token, read_access_token
from backend.database import get_database_engine
from backend.models import AccountRole, AccountSession, User

router = APIRouter(prefix="/api/auth", tags=["Accounts"])
password_hasher = PasswordHasher(type=Type.ID)
dummy_password_hash = password_hasher.hash(token_urlsafe(32))
bearer_scheme = HTTPBearer(auto_error=False)
session_lifetime = timedelta(hours=12)
refresh_prefix = "pp_rt_"


class AccountContact(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr | None = None
    phone_number: str | None = Field(default=None, max_length=32)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str | None) -> str | None:
        if value is None:
            return None
        email = value.lower()
        if len(email) > 254:
            raise ValueError("Email must be 254 characters or fewer.")
        return email

    @field_validator("phone_number")
    @classmethod
    def normalize_phone_number(cls, value: str | None) -> str | None:
        if value is None:
            return None
        compact = re.sub(r"[\s().-]", "", value)
        match = re.fullmatch(r"(?:\+?63|0)?(9[0-9]{9})", compact)
        if not match:
            raise ValueError("Enter a valid Philippine mobile number.")
        return f"+63{match[1]}"


class ProfileDetails(BaseModel):
    model_config = ConfigDict(extra="forbid")

    full_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
    birthdate: date
    location: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
    farm_name: Annotated[str, StringConstraints(strip_whitespace=True, max_length=150)] | None = None

    farm_address: Annotated[str, StringConstraints(strip_whitespace=True, max_length=250)] | None = None
    preferred_language: Annotated[str, StringConstraints(strip_whitespace=True, max_length=80)] | None = None
    house_count: int | None = Field(default=None, strict=True, ge=0, le=2147483647)
    cage_count: int | None = Field(default=None, strict=True, ge=0, le=2147483647)

    @field_validator("birthdate")
    @classmethod
    def check_birthdate(cls, value: date | None) -> date | None:
        if value is not None and value > date.today():
            raise ValueError("Birthdate cannot be in the future.")
        return value

    @field_validator("farm_name", "farm_address", "preferred_language")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        return value or None


class RegistrationRequest(AccountContact, ProfileDetails):
    birthdate: date | None = None
    location: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)] | None = None
    password: SecretStr = Field(min_length=8, max_length=128)

    @field_validator("password")
    @classmethod
    def check_password(cls, value: SecretStr) -> SecretStr:
        if not value.get_secret_value().strip():
            raise ValueError("Enter a password with at least one non-space character.")
        return value

    @model_validator(mode="after")
    def require_contact(self) -> "RegistrationRequest":
        if self.email is None and self.phone_number is None:
            raise ValueError("Provide an email address or mobile number.")
        return self


class RegisteredUser(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    birthdate: date | None
    location: str | None
    farm_name: str | None
    farm_address: str | None
    house_count: int | None
    cage_count: int | None
    preferred_language: str | None
    email: str | None
    phone_number: str | None
    role: AccountRole
    created_at: datetime


class LoginRequest(AccountContact):
    password: SecretStr = Field(min_length=1, max_length=128)

    @model_validator(mode="after")
    def require_one_contact(self) -> "LoginRequest":
        if (self.email is None) == (self.phone_number is None):
            raise ValueError("Provide one email address or mobile number.")
        return self


class AccessCredentials(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_at: datetime


class SignedInSession(AccessCredentials):
    refresh_token: str
    refresh_expires_at: datetime
    user: RegisteredUser


class RefreshRequest(BaseModel):
    refresh_token: SecretStr = Field(min_length=49, max_length=49)


def account_engine() -> Engine:
    try:
        engine = get_database_engine()
    except (ArgumentError, ValidationError) as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error
    if engine is None:
        raise HTTPException(status_code=503, detail="Account access is unavailable.")
    return engine


def signing_secret() -> str:
    try:
        return auth_settings().jwt_secret.get_secret_value()
    except ValidationError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


def session_ended() -> HTTPException:
    return HTTPException(status_code=401, detail="Your session has ended.", headers={"WWW-Authenticate": "Bearer"})


def bearer_session(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> ColumnElement[bool]:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Sign in to continue.", headers={"WWW-Authenticate": "Bearer"})
    token = credentials.credentials
    # Existing opaque sessions keep working until their original expiry.
    if re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
        return and_(AccountSession.session_id.is_(None), AccountSession.token_hash == sha256(token.encode()).hexdigest())
    if len(token) > 2048 or token.count(".") != 2:
        raise session_ended()
    try:
        user_id, session_id = read_access_token(token, signing_secret())
    except (jwt.InvalidTokenError, TypeError, ValueError) as error:
        raise session_ended() from error
    return and_(AccountSession.session_id == session_id, AccountSession.user_id == user_id)


def refresh_session(credentials: RefreshRequest) -> ColumnElement[bool]:
    token = credentials.refresh_token.get_secret_value()
    if not re.fullmatch(refresh_prefix + r"[A-Za-z0-9_-]{43}", token):
        raise session_ended()
    return and_(AccountSession.session_id.is_not(None), AccountSession.token_hash == sha256(token.encode()).hexdigest())


def session_user(session: Session, condition: ColumnElement[bool]) -> User:
    user = session.scalar(
        select(User).join(AccountSession).where(
            condition,
            AccountSession.expires_at > datetime.now(timezone.utc),
        )
    )
    if user is None:
        raise session_ended()
    return user


def authenticated_user(
    condition: Annotated[ColumnElement[bool], Depends(bearer_session)],
    engine: Annotated[Engine, Depends(account_engine)],
) -> User:
    try:
        with Session(engine) as session:
            return session_user(session, condition)
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


@router.post(
    "/register",
    status_code=201,
    responses={
        409: {"description": "The email address or mobile number is already registered."},
        503: {"description": "Account registration is unavailable."},
    },
)
def register_account(registration: RegistrationRequest, engine: Annotated[Engine, Depends(account_engine)]) -> RegisteredUser:
    user = User(
        full_name=registration.full_name,
        birthdate=registration.birthdate,
        location=registration.location,
        farm_name=registration.farm_name,
        farm_address=registration.farm_address,
        house_count=registration.house_count,
        cage_count=registration.cage_count,
        preferred_language=registration.preferred_language,
        email=registration.email,
        phone_number=registration.phone_number,
        password_hash=password_hasher.hash(registration.password.get_secret_value()),
    )
    try:
        with Session(engine) as session, session.begin():
            session.add(user)
            session.flush()
            return RegisteredUser.model_validate(user)
    except IntegrityError as error:
        constraint = getattr(getattr(error.orig, "diag", None), "constraint_name", None)
        if constraint in {"uq_users_email", "uq_users_phone_number"}:
            raise HTTPException(status_code=409, detail="An account already uses that contact.") from error
        raise
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account registration is unavailable.") from error


@router.post("/login")
def login_account(
    login: LoginRequest, response: Response, engine: Annotated[Engine, Depends(account_engine)],
    secret: Annotated[str, Depends(signing_secret)],
) -> SignedInSession:
    contact = User.email == login.email if login.email is not None else User.phone_number == login.phone_number
    try:
        with Session(engine) as session, session.begin():
            user = session.scalar(select(User).where(contact))
            password = login.password.get_secret_value()
            try:
                password_hasher.verify(user.password_hash if user is not None else dummy_password_hash, password)
            except (VerificationError, InvalidHashError) as error:
                raise HTTPException(status_code=401, detail="The contact or password is incorrect.") from error
            if user is None:
                raise HTTPException(status_code=401, detail="The contact or password is incorrect.")
            if password_hasher.check_needs_rehash(user.password_hash):
                user.password_hash = password_hasher.hash(password)

            now = datetime.now(timezone.utc)
            refresh_token = refresh_prefix + token_urlsafe(32)
            refresh_expires_at = now + session_lifetime
            session_id = uuid4()
            access_token, expires_at = issue_access_token(user.id, session_id, refresh_expires_at, now, secret)
            session.execute(delete(AccountSession).where(AccountSession.expires_at <= now))
            session.add(AccountSession(
                token_hash=sha256(refresh_token.encode()).hexdigest(),
                session_id=session_id,
                user_id=user.id,
                expires_at=refresh_expires_at,
            ))
            response.headers["Cache-Control"] = "no-store"
            return SignedInSession(
                access_token=access_token, expires_at=expires_at, refresh_token=refresh_token,
                refresh_expires_at=refresh_expires_at, user=RegisteredUser.model_validate(user),
            )
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


@router.post("/refresh")
def refresh_account(
    credentials: RefreshRequest, response: Response, engine: Annotated[Engine, Depends(account_engine)],
    secret: Annotated[str, Depends(signing_secret)],
) -> AccessCredentials:
    condition = refresh_session(credentials)
    try:
        with Session(engine) as session:
            now = datetime.now(timezone.utc)
            record = session.scalar(select(AccountSession).where(condition, AccountSession.expires_at > now))
            if record is None or record.session_id is None:
                raise session_ended()
            access_token, expires_at = issue_access_token(
                record.user_id, record.session_id, record.expires_at, now, secret
            )
            response.headers["Cache-Control"] = "no-store"
            return AccessCredentials(access_token=access_token, expires_at=expires_at)
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


@router.get("/me")
def current_account(
    user: Annotated[User, Depends(authenticated_user)],
    response: Response,
) -> RegisteredUser:
    response.headers["Cache-Control"] = "no-store"
    return RegisteredUser.model_validate(user)


@router.put("/me")
def update_account(
    details: ProfileDetails,
    condition: Annotated[ColumnElement[bool], Depends(bearer_session)],
    engine: Annotated[Engine, Depends(account_engine)],
    response: Response,
) -> RegisteredUser:
    try:
        with Session(engine) as session, session.begin():
            user = session_user(session, condition)
            user.full_name = details.full_name
            user.birthdate = details.birthdate
            user.location = details.location
            user.farm_name = details.farm_name
            for field in ("farm_address", "house_count", "cage_count", "preferred_language"):
                if field in details.model_fields_set:
                    setattr(user, field, getattr(details, field))
            response.headers["Cache-Control"] = "no-store"
            return RegisteredUser.model_validate(user)
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


@router.post("/logout", status_code=204)
def logout_account(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    engine: Annotated[Engine, Depends(account_engine)],
    refresh: RefreshRequest | None = None,
) -> None:
    condition = refresh_session(refresh) if refresh else bearer_session(credentials)
    try:
        with Session(engine) as session, session.begin():
            session.execute(delete(AccountSession).where(condition))
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error
