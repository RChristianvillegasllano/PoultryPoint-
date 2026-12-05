"""Account registration and credential storage."""

import re
from datetime import datetime

from argon2 import PasswordHasher
from argon2.low_level import Type
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr, ValidationError
from pydantic import field_validator, model_validator
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from backend.database import get_database_engine
from backend.models import User

router = APIRouter(prefix="/api/auth", tags=["Accounts"])
password_hasher = PasswordHasher(type=Type.ID)


class RegistrationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    full_name: str = Field(max_length=150)
    email: EmailStr | None = None
    phone_number: str | None = Field(default=None, max_length=32)
    password: SecretStr = Field(min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        name = value.strip()
        if not name:
            raise ValueError("Enter your full name.")
        return name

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
    email: str | None
    phone_number: str | None
    created_at: datetime


@router.post(
    "/register",
    status_code=201,
    responses={
        409: {"description": "The email address or mobile number is already registered."},
        503: {"description": "Account registration is unavailable."},
    },
)
def register_account(registration: RegistrationRequest) -> RegisteredUser:
    try:
        engine = get_database_engine()
    except ValidationError as error:
        raise HTTPException(status_code=503, detail="Account registration is unavailable.") from error
    if engine is None:
        raise HTTPException(status_code=503, detail="Account registration is unavailable.")

    user = User(
        full_name=registration.full_name,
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
