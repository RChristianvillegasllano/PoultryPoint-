"""Account registration and credential storage."""

import re
from datetime import date, datetime, timedelta, timezone
from hashlib import sha256
from secrets import token_urlsafe
from typing import Annotated

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from argon2.low_level import Type
from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr, StringConstraints, ValidationError
from pydantic import field_validator, model_validator
from sqlalchemy import delete, select
from sqlalchemy.engine import Engine
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from backend.database import get_database_engine
from backend.models import AccountSession, User

router = APIRouter(prefix="/api/auth", tags=["Accounts"])
password_hasher = PasswordHasher(type=Type.ID)
dummy_password_hash = password_hasher.hash(token_urlsafe(32))
bearer_scheme = HTTPBearer(auto_error=False)
session_lifetime = timedelta(hours=12)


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

    @field_validator("birthdate")
    @classmethod
    def check_birthdate(cls, value: date | None) -> date | None:
        if value is not None and value > date.today():
            raise ValueError("Birthdate cannot be in the future.")
        return value

    @field_validator("farm_name")
    @classmethod
    def normalize_farm_name(cls, value: str | None) -> str | None:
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
    email: str | None
    phone_number: str | None
    created_at: datetime


class LoginRequest(AccountContact):
    password: SecretStr = Field(min_length=1, max_length=128)

    @model_validator(mode="after")
    def require_one_contact(self) -> "LoginRequest":
        if (self.email is None) == (self.phone_number is None):
            raise ValueError("Provide one email address or mobile number.")
        return self


class SignedInSession(BaseModel):
    token: str
    expires_at: datetime
    user: RegisteredUser


def account_engine() -> Engine:
    try:
        engine = get_database_engine()
    except ValidationError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error
    if engine is None:
        raise HTTPException(status_code=503, detail="Account access is unavailable.")
    return engine


def session_token_hash(credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)]) -> str:
    if credentials is None or len(credentials.credentials) != 43:
        raise HTTPException(status_code=401, detail="Sign in to continue.", headers={"WWW-Authenticate": "Bearer"})
    return sha256(credentials.credentials.encode()).hexdigest()


def session_user(session: Session, token_hash: str) -> User:
    user = session.scalar(
        select(User).join(AccountSession).where(
            AccountSession.token_hash == token_hash,
            AccountSession.expires_at > datetime.now(timezone.utc),
        )
    )
    if user is None:
        raise HTTPException(status_code=401, detail="Your session has ended.", headers={"WWW-Authenticate": "Bearer"})
    return user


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
    login: LoginRequest, response: Response, engine: Annotated[Engine, Depends(account_engine)]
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
            token = token_urlsafe(32)
            expires_at = now + session_lifetime
            session.execute(delete(AccountSession).where(AccountSession.expires_at <= now))
            session.add(AccountSession(token_hash=sha256(token.encode()).hexdigest(), user_id=user.id, expires_at=expires_at))
            response.headers["Cache-Control"] = "no-store"
            return SignedInSession(token=token, expires_at=expires_at, user=RegisteredUser.model_validate(user))
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


@router.get("/me")
def current_account(
    token_hash: Annotated[str, Depends(session_token_hash)],
    engine: Annotated[Engine, Depends(account_engine)],
    response: Response,
) -> RegisteredUser:
    try:
        with Session(engine) as session:
            response.headers["Cache-Control"] = "no-store"
            return RegisteredUser.model_validate(session_user(session, token_hash))
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


@router.put("/me")
def update_account(
    details: ProfileDetails,
    token_hash: Annotated[str, Depends(session_token_hash)],
    engine: Annotated[Engine, Depends(account_engine)],
    response: Response,
) -> RegisteredUser:
    try:
        with Session(engine) as session, session.begin():
            user = session_user(session, token_hash)
            user.full_name = details.full_name
            user.birthdate = details.birthdate
            user.location = details.location
            user.farm_name = details.farm_name
            response.headers["Cache-Control"] = "no-store"
            return RegisteredUser.model_validate(user)
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error


@router.post("/logout", status_code=204)
def logout_account(
    token_hash: Annotated[str, Depends(session_token_hash)],
    engine: Annotated[Engine, Depends(account_engine)],
) -> None:
    try:
        with Session(engine) as session, session.begin():
            session.execute(delete(AccountSession).where(AccountSession.token_hash == token_hash))
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error
