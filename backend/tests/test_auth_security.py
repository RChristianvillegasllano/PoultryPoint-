"""Exercise authentication and authorization in an isolated PostgreSQL schema."""

import asyncio
import json
import sys
from contextlib import redirect_stdout
from datetime import datetime, timedelta, timezone
from hashlib import sha256
from io import StringIO
from os import environ
from secrets import token_urlsafe
from typing import ClassVar
from unittest import IsolatedAsyncioTestCase, SkipTest
from unittest.mock import patch
from urllib.parse import urlsplit
from uuid import uuid4

from alembic import command
from alembic.config import Config
import jwt
from sqlalchemy import create_engine, func, select, text, update
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session
from sqlalchemy.schema import CreateSchema, DropSchema

from backend.accounts import account_engine
from backend.auth_tokens import AUDIENCE, ISSUER, auth_settings
from backend.database import create_migration_engine
from backend.main import app
from backend.models import AccountSession, TelemetryReading, User
from backend.set_account_role import main as set_account_role
from backend.telemetry import hardware_settings


async def request(method, url, payload=None, token=None, *, gateway_token=None):
    """Call the HTTP API without opening a listener or requiring a test dependency."""
    target = urlsplit(url)
    headers = []
    if payload is not None:
        headers.append((b"content-type", b"application/json"))
    if token is not None:
        headers.append((b"authorization", f"Bearer {token}".encode()))
    if gateway_token is not None:
        headers.append((b"x-gateway-token", gateway_token.encode()))
    body = json.dumps(payload).encode() if payload is not None else b""
    messages = []
    sent = False

    async def receive():
        nonlocal sent
        if not sent:
            sent = True
            return {"type": "http.request", "body": body, "more_body": False}
        await asyncio.Event().wait()

    async def send(message):
        messages.append(message)

    await app({
        "type": "http", "asgi": {"version": "3.0", "spec_version": "2.4"},
        "http_version": "1.1", "method": method, "scheme": "http",
        "path": target.path, "raw_path": target.path.encode(), "root_path": "",
        "query_string": target.query.encode(), "headers": headers,
        "server": ("localhost", 8000), "client": ("127.0.0.1", 12345),
    }, receive, send)
    content = b"".join(message.get("body", b"") for message in messages)
    return messages[0]["status"], json.loads(content) if content else None, dict(messages[0]["headers"])


class AuthSecurityTests(IsolatedAsyncioTestCase):
    engine: ClassVar[Engine]
    secret: ClassVar[str]
    existing_user_id: ClassVar[int]

    @classmethod
    def setUpClass(cls):
        database = create_migration_engine()
        if database is None or database.url.host not in {"localhost", "127.0.0.1", "::1"}:
            raise SkipTest("Configure a local PostgreSQL database to run the authentication tests.")
        cls.addClassCleanup(database.dispose)

        schema = f"auth_test_{uuid4().hex}"
        with database.begin() as connection:
            connection.execute(CreateSchema(schema))

        def drop_test_schema():
            with database.begin() as connection:
                connection.execute(DropSchema(schema, cascade=True))

        cls.addClassCleanup(drop_test_schema)
        cls.engine = create_engine(
            database.url, connect_args={"options": f"-csearch_path={schema}", "connect_timeout": 4},
            hide_parameters=True,
        )
        cls.addClassCleanup(cls.engine.dispose)

        cls.secret = token_urlsafe(48)
        auth_settings.cache_clear()
        cls.addClassCleanup(auth_settings.cache_clear)
        cls.enterClassContext(patch.dict(environ, {"JWT_SECRET": cls.secret}))
        cls.enterClassContext(patch.dict(app.dependency_overrides, {account_engine: lambda: cls.engine}))

        config = Config("backend/alembic.ini")
        with patch("backend.database.create_migration_engine", return_value=cls.engine):
            command.upgrade(config, "0005")
            with cls.engine.begin() as connection:
                cls.existing_user_id = connection.scalar(text(
                    "INSERT INTO users (email, full_name, password_hash) "
                    "VALUES ('existing@example.net', 'Existing account', 'fixture') RETURNING id"
                ))
            command.upgrade(config, "head")

    async def make_account(self, email):
        signup = {
            "email": email, "password": token_urlsafe(18), "full_name": "Test account",
            "birthdate": "2000-01-01", "location": "Test location",
        }
        status, user, _ = await request("POST", "/api/auth/register", signup)
        self.assertEqual(status, 201)
        self.assertEqual(user["role"], "user")
        return signup, user

    async def test_personal_details_optional_and_clearable(self):
        signup = {"full_name": "Farm operator", "email": "minimal@example.net", "password": token_urlsafe(18)}
        status, user, _ = await request("POST", "/api/auth/register", signup)
        self.assertEqual(status, 201)
        self.assertIsNone(user["birthdate"])
        self.assertIsNone(user["location"])
        token = (await self.sign_in(signup))["access_token"]
        details = {"full_name": signup["full_name"]}
        for update, expected in [
            ({"birthdate": "2000-02-29", "location": "Farm road"}, ("2000-02-29", "Farm road")),
            ({}, ("2000-02-29", "Farm road")),
            ({"birthdate": None, "location": None}, (None, None)),
        ]:
            status, user, _ = await request("PUT", "/api/auth/me", {**details, **update}, token)
            self.assertEqual(status, 200)
            self.assertEqual((user["birthdate"], user["location"]), expected)

    async def test_signup_farm_profile_survives_older_profile_update(self):
        details = {"full_name": "Test Farmer", "location": "Home address", "birthdate": "2000-01-01"}
        farm = {"farm_address": "Farm road", "house_count": 2, "cage_count": 0, "preferred_language": "Filipino"}
        signup = {**details, **farm, "email": "farm-profile@example.net", "password": token_urlsafe(18)}
        status, user, _ = await request("POST", "/api/auth/register", signup)
        self.assertEqual(status, 201)
        self.assertEqual({key: user[key] for key in farm}, farm)
        session = await self.sign_in(signup)
        status, updated, _ = await request("PUT", "/api/auth/me", details, session["access_token"])
        self.assertEqual(status, 200)
        self.assertEqual({key: updated[key] for key in farm}, farm)
        for invalid in (-1, 1.5):
            status, _, _ = await request("PUT", "/api/auth/me", {**details, "house_count": invalid}, session["access_token"])
            self.assertEqual(status, 422)

    async def sign_in(self, signup):
        status, session, headers = await request("POST", "/api/auth/login", {
            "email": signup["email"], "password": signup["password"],
        })
        self.assertEqual(status, 200)
        self.assertEqual(headers[b"cache-control"], b"no-store")
        self.assertNotIn("password_hash", session["user"])
        return session

    async def test_hardware_upload_retries_and_admin_read_access(self):
        gateway_token = token_urlsafe(32)
        self.enterContext(patch.dict(environ, {"HARDWARE_GATEWAY_TOKEN": gateway_token}))
        hardware_settings.cache_clear()
        self.addCleanup(hardware_settings.cache_clear)

        now = datetime.now(timezone.utc)
        payload = {"message_id": str(uuid4()), "recorded_at": now.isoformat(), "temperature": 28.4}
        upload = "/api/hardware/readings"
        latest = "/api/hardware/latest"
        self.assertEqual((await request("POST", upload, payload, gateway_token="invalid"))[0], 401)
        self.assertEqual((await request("POST", upload, {**payload, "temperature": None}, gateway_token=gateway_token))[0], 422)

        signup, user = await self.make_account("hardware-test@example.net")
        access_token = (await self.sign_in(signup))["access_token"]
        self.assertEqual((await request("GET", latest, token=access_token))[0], 403)
        with self.engine.begin() as connection:
            connection.execute(update(User).where(User.id == user["id"]).values(role="admin"))
        self.assertEqual((await request("GET", latest, token=access_token))[1], {"house_id": "h1", "reading": None})

        self.assertEqual((await request("POST", upload, payload, gateway_token=gateway_token))[0], 204)
        self.assertEqual((await request("POST", upload, payload, gateway_token=gateway_token))[0], 204)
        older = {**payload, "message_id": str(uuid4()), "recorded_at": (now - timedelta(minutes=1)).isoformat()}
        self.assertEqual((await request("POST", upload, older, gateway_token=gateway_token))[0], 204)
        with self.engine.connect() as connection:
            self.assertEqual(connection.scalar(select(func.count()).select_from(TelemetryReading)), 2)

        status, body, headers = await request("GET", latest, token=access_token)
        self.assertEqual(status, 200)
        self.assertEqual(headers[b"cache-control"], b"no-store")
        self.assertEqual(body["reading"]["message_id"], payload["message_id"])
        self.assertEqual(body["reading"]["temperature"], 28.4)
        self.assertIsNone(body["reading"]["humidity"])

    async def test_role_is_server_controlled_and_rechecked_for_existing_tokens(self):
        with Session(self.engine) as session:
            self.assertEqual(session.get(User, self.existing_user_id).role, "user")

        signup, user = await self.make_account("role-check@example.net")
        token = (await self.sign_in(signup))["access_token"]
        self.assertEqual((await request("GET", "/api/admin/users"))[0], 401)
        self.assertEqual((await request("GET", "/api/admin/users", token=token))[0], 403)
        self.assertEqual((await request("POST", "/api/auth/register", {
            **signup, "email": "role-in-registration@example.net", "role": "admin",
        }))[0], 422)
        self.assertEqual((await request("PUT", "/api/auth/me", {
            "full_name": "Test account", "birthdate": "2000-01-01", "location": "Test location", "role": "admin",
        }, token))[0], 422)
        self.assertEqual((await request("GET", "/api/auth/me", token=token))[1]["role"], "user")

        self.change_role(user["id"], "admin")
        status, accounts, headers = await request(
            "GET", f"/api/admin/users?after_id={user['id'] - 1}&limit=1", token=token,
        )
        self.assertEqual(status, 200)
        self.assertEqual(headers[b"cache-control"], b"no-store")
        self.assertEqual([account["id"] for account in accounts], [user["id"]])
        self.assertEqual(set(accounts[0]), {"id", "full_name", "role", "created_at"})
        self.assertEqual(accounts[0]["role"], "admin")
        self.assertEqual((await request("GET", "/api/admin/users?limit=101", token=token))[0], 422)
        self.assertEqual((await request("GET", "/api/auth/me", token=token))[1]["role"], "admin")

        self.change_role(user["id"], "user")
        self.assertEqual((await request("GET", "/api/admin/users", token=token))[0], 403)
        self.assertEqual((await request("GET", "/api/auth/me", token=token))[1]["role"], "user")

    def change_role(self, user_id, role):
        with (
            patch("backend.set_account_role.create_migration_engine", return_value=self.engine),
            patch.object(sys, "argv", ["set_account_role", str(user_id), role]),
            redirect_stdout(StringIO()),
        ):
            set_account_role()

    async def test_jwt_validation_and_account_ownership(self):
        signup, user = await self.make_account("jwt-check@example.net")
        _, other = await self.make_account("other-profile@example.net")
        token = (await self.sign_in(signup))["access_token"]
        claims = jwt.decode(token, self.secret, algorithms=["HS256"], audience=AUDIENCE, issuer=ISSUER)
        self.assertEqual(claims["sub"], str(user["id"]))
        self.assertLessEqual(claims["exp"] - claims["iat"], 15 * 60)
        for changes, secret in [
            ({}, token_urlsafe(48)),
            ({"exp": 1}, self.secret),
            ({"iss": "another-service"}, self.secret),
            ({"aud": "another-api"}, self.secret),
            ({"sid": 123}, self.secret),
            ({"token_use": "refresh"}, self.secret),
            ({"sub": str(other["id"])}, self.secret),
        ]:
            with self.subTest(claims=list(changes)):
                invalid = jwt.encode({**claims, **changes}, secret, algorithm="HS256")
                self.assertEqual((await request("GET", "/api/auth/me", token=invalid))[0], 401)

        profile = {"full_name": "Changed", "birthdate": "2000-01-01", "location": "Test location"}
        status, updated, _ = await request("PUT", "/api/auth/me", profile, token)
        self.assertEqual(status, 200)
        self.assertEqual(updated["id"], user["id"])
        with Session(self.engine) as session:
            self.assertEqual(session.get(User, other["id"]).full_name, other["full_name"])

    async def test_refresh_expiry_logout_and_legacy_sessions(self):
        signup, user = await self.make_account("refresh-check@example.net")
        session = await self.sign_in(signup)
        refresh = {"refresh_token": session["refresh_token"]}
        digest = sha256(session["refresh_token"].encode()).hexdigest()
        with Session(self.engine) as db:
            original_expiry = db.get(AccountSession, digest).expires_at
        self.assertEqual((await request("GET", "/api/auth/me", token=session["refresh_token"]))[0], 401)
        self.assertEqual((await request("POST", "/api/auth/refresh", {
            "refresh_token": session["access_token"],
        }))[0], 422)
        status, renewed, headers = await request("POST", "/api/auth/refresh", refresh)
        self.assertEqual(status, 200)
        self.assertEqual(headers[b"cache-control"], b"no-store")
        self.assertNotEqual(session["access_token"], renewed["access_token"])
        with Session(self.engine) as db:
            self.assertEqual(db.get(AccountSession, digest).expires_at, original_expiry)
        self.assertEqual((await request("POST", "/api/auth/logout", refresh))[0], 204)
        self.assertEqual((await request("POST", "/api/auth/refresh", refresh))[0], 401)
        self.assertEqual((await request("GET", "/api/auth/me", token=renewed["access_token"]))[0], 401)

        expiring = await self.sign_in(signup)
        legacy_token = token_urlsafe(32)
        now = datetime.now(timezone.utc)
        with Session(self.engine) as db, db.begin():
            db.execute(update(AccountSession).where(AccountSession.user_id == user["id"])
                       .values(expires_at=now - timedelta(seconds=1)))
            db.add(AccountSession(
                token_hash=sha256(legacy_token.encode()).hexdigest(), user_id=user["id"],
                expires_at=now + timedelta(minutes=5),
            ))
        self.assertEqual((await request("POST", "/api/auth/refresh", {
            "refresh_token": expiring["refresh_token"],
        }))[0], 401)
        self.assertEqual((await request("GET", "/api/auth/me", token=expiring["access_token"]))[0], 401)
        self.assertEqual((await request("GET", "/api/auth/me", token=legacy_token))[1]["id"], user["id"])
        self.assertEqual((await request("POST", "/api/auth/logout", token=legacy_token))[0], 204)
        self.assertEqual((await request("GET", "/api/auth/me", token=legacy_token))[0], 401)

    async def test_errors_keep_passwords_private_and_do_not_distinguish_missing_accounts(self):
        signup, _ = await self.make_account("error-check@example.net")
        bad_password = token_urlsafe(18)
        known = await request("POST", "/api/auth/login", {"email": signup["email"], "password": bad_password})
        unknown = await request("POST", "/api/auth/login", {"email": "missing@example.net", "password": bad_password})
        self.assertEqual(known[0], 401)
        self.assertEqual(known[:2], unknown[:2])
        long_password = token_urlsafe(120)
        status, errors, _ = await request("POST", "/api/auth/login", {
            "email": signup["email"], "password": long_password,
        })
        self.assertEqual(status, 422)
        self.assertNotIn(long_password, json.dumps(errors))
