"""Create and validate short-lived PoultryPoint access tokens."""

from datetime import datetime, timedelta
from functools import lru_cache
from pathlib import Path
from uuid import UUID, uuid4

import jwt
from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ACCESS_LIFETIME = timedelta(minutes=15)
ISSUER = "poultrypoint"
AUDIENCE = "poultrypoint-api"
ALGORITHM = "HS256"


class AuthSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).with_name(".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
    )

    jwt_secret: SecretStr = Field(min_length=32)


@lru_cache(maxsize=1)
def auth_settings() -> AuthSettings:
    return AuthSettings()


def issue_access_token(
    user_id: int, session_id: UUID, session_expires_at: datetime, now: datetime, secret: str
) -> tuple[str, datetime]:
    expires_at = min(now + ACCESS_LIFETIME, session_expires_at).replace(microsecond=0)
    token = jwt.encode(
        {
            "sub": str(user_id),
            "sid": str(session_id),
            "jti": str(uuid4()),
            "iss": ISSUER,
            "aud": AUDIENCE,
            "iat": now,
            "exp": expires_at,
            "token_use": "access",
        },
        secret,
        algorithm=ALGORITHM,
    )
    return token, expires_at


def read_access_token(token: str, secret: str) -> tuple[int, UUID]:
    claims = jwt.decode(
        token,
        secret,
        algorithms=[ALGORITHM],
        issuer=ISSUER,
        audience=AUDIENCE,
        options={"require": ["sub", "sid", "iss", "aud", "iat", "exp", "token_use"]},
    )
    if claims["token_use"] != "access" or not isinstance(claims["sid"], str):
        raise jwt.InvalidTokenError("Invalid token use.")
    return int(claims["sub"]), UUID(claims["sid"])
