"""Persistent application records."""

from datetime import date, datetime
from typing import Literal
from uuid import UUID

from sqlalchemy import (
    BigInteger, CheckConstraint, Date, DateTime, Float, ForeignKey, Identity, Index, String, Text,
    UniqueConstraint, Uuid, func,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

AccountRole = Literal["user", "admin"]


class Base(DeclarativeBase):
    pass


class TelemetryReading(Base):
    __tablename__ = "telemetry_readings"
    __table_args__ = (
        CheckConstraint("humidity BETWEEN 0 AND 100", name="ck_telemetry_humidity"),
        CheckConstraint("sound BETWEEN 0 AND 100", name="ck_telemetry_sound"),
        CheckConstraint("movement BETWEEN 0 AND 100", name="ck_telemetry_movement"),
        CheckConstraint(
            "temperature IS NOT NULL OR humidity IS NOT NULL OR sound IS NOT NULL OR movement IS NOT NULL",
            name="ck_telemetry_has_measurement",
        ),
        UniqueConstraint("message_id", name="uq_telemetry_message_id"),
        Index("ix_telemetry_house_recorded_at", "house_id", "recorded_at"),
    )

    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    house_id: Mapped[str] = mapped_column(Text)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    temperature: Mapped[float | None] = mapped_column(Float)
    humidity: Mapped[float | None] = mapped_column(Float)
    sound: Mapped[int | None]
    movement: Mapped[int | None]
    message_id: Mapped[UUID | None] = mapped_column(Uuid)


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint(
            "email IS NOT NULL OR phone_number IS NOT NULL", name="ck_users_contact_required"
        ),
        CheckConstraint("role IN ('user', 'admin')", name="ck_users_role"),
        UniqueConstraint("email", name="uq_users_email"),
        UniqueConstraint("phone_number", name="uq_users_phone_number"),
    )

    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    full_name: Mapped[str] = mapped_column(String(150))
    birthdate: Mapped[date | None] = mapped_column(Date)
    location: Mapped[str | None] = mapped_column(String(150))
    farm_address: Mapped[str | None] = mapped_column(String(250))
    preferred_language: Mapped[str | None] = mapped_column(String(80))
    house_count: Mapped[int | None]
    cage_count: Mapped[int | None]
    farm_name: Mapped[str | None] = mapped_column(String(150))
    email: Mapped[str | None] = mapped_column(String(254))
    phone_number: Mapped[str | None] = mapped_column(String(13))
    password_hash: Mapped[str] = mapped_column(Text)
    role: Mapped[AccountRole] = mapped_column(String(16), server_default="user")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AccountSession(Base):
    __tablename__ = "account_sessions"
    __table_args__ = (UniqueConstraint("session_id", name="uq_account_sessions_session_id"),)

    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[UUID | None] = mapped_column(Uuid)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
