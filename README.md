# React + TypeScript + Vite

## Run PoultryPoint account access locally

Configure `backend/.env` using `backend/.env.example`. From the repository root,
with the backend virtual environment active, run:

```powershell
python -m alembic -c backend/alembic.ini upgrade head
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Set `JWT_SECRET` to a random value of at least 32 characters. Keep it stable
across restarts and use the same value across instances of the same API.

Start the public website with `npm run dev` or `docker compose up --build -d`.
Login and sign-up are available in the Android app.

Run `npm run build:android` and `npx cap sync android` before building the APK
in Android Studio. The Android build uses `dist-android` so it packages the
app assets independently of the website build in `dist`.

For an Android debug build over USB, run `npm run reverse` after connecting the
phone. It forwards the local API on port 8000 and the Vite dev server on port
5173. The phone needs the USB connection and the running local API for account
access. For a device that connects directly to a hosted API, set
`VITE_API_BASE_URL` to that HTTPS API origin before building and syncing Capacitor.
Use the origin without `/api`. The Android default is `http://127.0.0.1:8000`
for USB forwarding. Browser API requests use same-origin `/api` URLs.

## Account API

| Endpoint | Request and result |
| --- | --- |
| `POST /api/auth/login` | Accepts an email address or mobile number and a password. Returns the user, a JWT access token, and a refresh token. |
| `POST /api/auth/refresh` | Accepts `{"refresh_token":"…"}` and returns a JWT access token and its `expires_at` timestamp. |
| `GET /api/auth/me` | Accepts `Authorization: Bearer <access_token>` and returns the current account. |
| `POST /api/auth/logout` | Accepts the access token in the Authorization header or the refresh token in the JSON body. Revokes the session and its access tokens. |
| `GET /api/admin/users` | Requires the `admin` role. Lists account IDs, names, roles, and creation times. Use `after_id` to continue from the last ID and `limit` to request up to 100 records. |

Access tokens last up to 15 minutes. The opaque refresh token can renew access
until the original 12-hour session expires. The database stores its hash and
Android encrypts the refresh token when you choose to remember the phone.

### Roles and authentication tests

New and existing accounts default to `user`. Users and administrators can
read and update their own profile. Only administrators can list accounts.
The API checks the current role in PostgreSQL, so role changes apply to
existing access tokens immediately.

A backend operator can grant or remove administrator access by account ID.
Use the ID returned by `GET /api/auth/me` for the account you intend to manage.

```powershell
python -m backend.set_account_role 123 admin
python -m backend.set_account_role 123 user
```

Run the security tests from the repository root with the backend environment active.
The tests use a disposable schema in the configured local PostgreSQL database.

```powershell
python -m unittest discover -s backend/tests -v
```

## Use the Android app offline

Log in once with **Remember this phone** enabled. The app saves an encrypted
profile on the device and can reopen the dashboard offline until that session's
original 12-hour expiry. To use a fingerprint, open **Settings → Sign-in →
Set up fingerprint login** on a supported phone. Older saved sessions need one
online launch to cache the profile.

The dashboard, sample house readings, simulated controls, settings, and saved
profile are available offline. Creating an account, password login, and saving
profile changes require a connection to the PoultryPoint API.

## Write Android interface copy

Lead with what the user needs to know, then show the reading or limit. For example,
write “Too hot · 31.6°C” or “Too loud · alert above 75.” Use “See house details”
for the house action from Home and alerts. Use “Log in” on the account screens.

## Run PoultryPoint with the development PC off

Deploy the web app and FastAPI to an always-on container host with HTTPS, and
provision a persistent PostgreSQL database that the host can reach. Build from
the repository root using `deploy/Dockerfile`.

```sh
docker build -f deploy/Dockerfile -t poultrypoint .
```

- Set `JWT_SECRET` and `DATABASE_URL` as runtime secrets. Use the hosted database's PostgreSQL
  URL and TLS settings. The service runs Alembic migrations at startup. Use
  `/health/db` as the readiness check. The container listens on `PORT`, or
  `8000` by default.
- Web users can open the host's HTTPS address. To publish an Android download
  on the landing page, build the image with `VITE_APK_DOWNLOAD_URL` as a build
  argument pointing to the signed APK. The download is optional.
- Build Android with `VITE_API_BASE_URL` set to the hosted HTTPS origin. Then
  run `npm run build:android` and `npx cap sync android` before building and installing
  the APK. Verify registration, login and profile edits on the phone with the
  USB cable disconnected and the development PC off.
- A new hosted database starts empty. If existing local accounts need to keep
  working, restore a PostgreSQL backup into the hosted database before the first
  deployment. Store the backup separately from the source code.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
