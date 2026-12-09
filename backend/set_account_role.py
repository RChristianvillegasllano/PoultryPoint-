"""Assign an account role from a trusted backend environment."""

import argparse

from pydantic import ValidationError
from sqlalchemy import update
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from backend.database import create_migration_engine
from backend.models import User


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("user_id", type=int)
    parser.add_argument("role", choices=("user", "admin"))
    args = parser.parse_args()
    if not 1 <= args.user_id <= 2**63 - 1:
        parser.error("Enter a valid account ID.")

    try:
        engine = create_migration_engine()
        if engine is None:
            parser.exit(1, "Configure the PoultryPoint database first.\n")
        with Session(engine) as session, session.begin():
            changed = session.scalar(
                update(User).where(User.id == args.user_id).values(role=args.role).returning(User.id)
            )
    except (ValidationError, SQLAlchemyError):
        parser.exit(1, "The database could not update that account role.\n")

    if changed is None:
        parser.exit(1, "No account has that ID.\n")
    print(f"Account {args.user_id} now has the {args.role} role.")


if __name__ == "__main__":
    main()
