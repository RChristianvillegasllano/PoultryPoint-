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
Run this command with `DATABASE_MIGRATION_URL` in the operator environment
when the API uses a separate PostgreSQL role.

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

## Bench test an ESP32 with LoRa

For point-to-point LoRa, the ESP32 sensor node sends packets to a LoRa receiver.
The receiver, or the computer attached to it, decodes the packet and sends the
readings to FastAPI over IP. With LoRaWAN, the network server integration
performs the handoff after decoding. The Android app reads from FastAPI in
either setup. [LoRaWAN architecture](https://lora-alliance.org/about-lorawan-old/)

1. Set a random `HARDWARE_GATEWAY_TOKEN` of at least 32 characters in
   `backend/.env`. Apply the migration with
   `python -m alembic -c backend/alembic.ini upgrade head`, then restart the
   API. Keep the gateway token on the receiver or integration and use HTTPS
   when it calls an API on another machine.
2. With the API running locally, send a synthetic measurement from PowerShell.
   The prompt accepts the same token configured on the server.

   ```powershell
   $gatewayToken = Read-Host "Gateway token" -AsSecureString
   $headers = @{ 'X-Gateway-Token' = [pscredential]::new('gateway', $gatewayToken).GetNetworkCredential().Password }
   $reading = @{
     message_id = [guid]::NewGuid().ToString()
     recorded_at = [DateTimeOffset]::UtcNow.ToString('o')
     temperature = 28.4
     humidity = 62
   } | ConvertTo-Json
   Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8000/api/hardware/readings' `
     -Headers $headers -ContentType 'application/json' -Body $reading
   ```

3. A successful upload returns HTTP 204. Sign in to the Android app with
   an administrator account and tap **Settings → Monitoring → Check LoRa
   gateway**. Check that the reported values and time match the test reading.
   Run the same check after sending a packet from the actual sensor node.

This test is assigned to House 1. Reuse the same `message_id` when retrying a
packet. Use the measurement time with a UTC offset, or the gateway's receive
time if the node has no clock. Send at least one measurement and omit channels
that have no sensor. Temperature is in °C, humidity is relative humidity
percent, and sound and movement are integer scores from 0 to 100. The app
displays the last measurement time and keeps its house dashboard and equipment
controls in demo mode during the bench test.

If the API uses a restricted PostgreSQL role, the schema owner also needs to
grant that role `SELECT` and `INSERT` on `public.telemetry_readings` and
`USAGE` on `public.telemetry_readings_id_seq` for the hardware test.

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

- Set `JWT_SECRET` and the restricted role's `DATABASE_URL` as runtime secrets.
  Run migrations separately using the procedure below. Use `/health/db` as the
  readiness check. The container listens on `PORT`, or `8000` by default.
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

### Secure PostgreSQL access

Keep PostgreSQL on a private network and allow connections only from the API
and the operator or migration host. For a local PostgreSQL instance used only
on this PC, bind PostgreSQL to localhost. If the service also hosts other
databases, use dedicated `pg_hba.conf` rules that allow only loopback connections
to `poultrypoint` and reject other addresses for that database. Place those
rules before broader rules. Use SCRAM for password authentication.
For hosted PostgreSQL, use its certificate hostname in the database URL and
configure the provider's trusted CA with `sslrootcert` if necessary. The API
requires `sslmode=verify-full` for remote connections. The hosted image also
requires verified TLS and checks the API role's privileges.

1. Use a dedicated PoultryPoint database. Create a login such as
   `poultrypoint_api` with a unique password and no elevated attributes or
   memberships. Keep the database and schema objects owned by the migration role.
2. In a separate migration job, set `DATABASE_MIGRATION_URL` to the owner's
   PostgreSQL URL and run `python -m alembic -c backend/alembic.ini upgrade head`.
3. Connect with `psql` as the database owner and run
   `psql -X -v runtime_role=poultrypoint_api -f backend/db/grant_runtime.sql`.
   This removes default public access to the dedicated database. Grant
   `CONNECT` explicitly to any backup or monitoring roles that need it.
4. Set the API's `DATABASE_URL` to the restricted login's URL. Keep
   `DATABASE_MIGRATION_URL` in the migration and operator environments.
   Confirm that `/health/db` returns HTTP 200 after deployment.

The API login can register users, update profile fields and password hashes,
and manage login sessions. PostgreSQL denies account role changes, user
deletion, and schema changes with that login. Review the grants when adding
database features. Enable encrypted backups and test restores with the
database provider.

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
