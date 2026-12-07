"""Endpoints that require the administrator role."""

from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.engine import Engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from backend.accounts import account_engine, authenticated_user
from backend.models import AccountRole, User

router = APIRouter(prefix="/api/admin", tags=["Administration"])


class AccountSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    role: AccountRole
    created_at: datetime


def require_admin(user: Annotated[User, Depends(authenticated_user)]) -> None:
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Administrator access is required.")


@router.get("/users", dependencies=[Depends(require_admin)])
def list_users(
    response: Response,
    engine: Annotated[Engine, Depends(account_engine)],
    after_id: Annotated[int, Query(ge=0, le=2**63 - 1)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 25,
) -> list[AccountSummary]:
    statement = (
        select(User.id, User.full_name, User.role, User.created_at)
        .where(User.id > after_id)
        .order_by(User.id)
        .limit(limit)
    )
    try:
        with Session(engine) as session:
            response.headers["Cache-Control"] = "no-store"
            return [AccountSummary.model_validate(row) for row in session.execute(statement)]
    except OperationalError as error:
        raise HTTPException(status_code=503, detail="Account access is unavailable.") from error
