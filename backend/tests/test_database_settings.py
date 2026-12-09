from unittest import TestCase

from sqlalchemy.exc import ArgumentError

from backend.database import DatabaseSettings


class DatabaseSettingsTests(TestCase):
    def settings(self, **values):
        return DatabaseSettings(_env_file=None, **values)

    def test_remote_requires_certificate_and_hostname_validation(self):
        settings = self.settings(database_url="postgresql://db.example.test/app?sslrootcert=/ca.pem")
        self.assertEqual(settings.connection_url().query, {
            "sslmode": "verify-full", "sslrootcert": "/ca.pem", "gssencmode": "disable",
        })
        for mode in ("disable", "allow", "prefer", "require", "verify-ca"):
            with self.subTest(mode=mode), self.assertRaises(ArgumentError):
                self.settings(database_url=f"postgresql://db.example.test/app?sslmode={mode}").connection_url()

    def test_loopback_does_not_bypass_tls_when_overridden(self):
        self.assertEqual(self.settings(
            database_url="postgresql://127.0.0.1/app?sslmode=disable",
        ).connection_url().query["sslmode"], "disable")
        for key in ("host", "hostaddr", "service"):
            with self.subTest(key=key), self.assertRaises(ArgumentError):
                self.settings(
                    database_url=f"postgresql://127.0.0.1/app?sslmode=disable&{key}=override",
                ).connection_url()
        self.assertEqual(self.settings(
            database_url="postgresql://127.0.0.1/app",
            database_require_tls=True,
        ).connection_url().query["sslmode"], "verify-full")

    def test_runtime_never_uses_migration_url(self):
        settings = self.settings(
            database_url="postgresql://api@127.0.0.1/app",
            database_migration_url="postgresql://owner@127.0.0.1/app",
        )
        self.assertEqual(settings.connection_url().username, "api")
        self.assertEqual(settings.connection_url(migration=True).username, "owner")
