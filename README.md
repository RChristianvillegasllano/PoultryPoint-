# React + TypeScript + Vite

## Run PoultryPoint account access locally

Configure `backend/.env` using `backend/.env.example`. From the repository root,
with the backend virtual environment active, run:

```powershell
python -m alembic -c backend/alembic.ini upgrade head
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Start the public website with `npm run dev` or `docker compose up --build -d`.
Login and sign-up are available in the Android app.

For an Android debug build over USB, run `adb reverse tcp:8000 tcp:8000` with the
device connected. For a device that connects directly to a hosted API, set
`VITE_API_BASE_URL` to that HTTPS API origin before building and syncing Capacitor.

## Use the Android app offline

Log in once with **Remember this phone** enabled. The app saves an encrypted
profile on the device and can reopen the dashboard offline until that session's
original 12-hour expiry. To use a fingerprint, open **Settings → Sign-in →
Set up fingerprint login** on a supported phone. Older saved sessions need one
online launch to cache the profile.

The dashboard, sample house readings, simulated controls, settings, and saved
profile are available offline. Creating an account, password login, and saving
profile changes require a connection to the PoultryPoint API.

## Run PoultryPoint with the development PC off

Deploy the web app and FastAPI to an always-on container host with HTTPS, and
provision a persistent PostgreSQL database that the host can reach. Build from
the repository root using `deploy/Dockerfile`.

```sh
docker build -f deploy/Dockerfile -t poultrypoint .
```

- Set `DATABASE_URL` as a runtime secret using the hosted database's PostgreSQL
  URL and TLS settings. The service runs Alembic migrations at startup. Use
  `/health/db` as the readiness check. The container listens on `PORT`, or
  `8000` by default.
- Web users can open the host's HTTPS address. To publish an Android download
  on the landing page, build the image with `VITE_APK_DOWNLOAD_URL` as a build
  argument pointing to the signed APK. The download is optional.
- Build Android with `VITE_API_BASE_URL` set to the hosted HTTPS origin. Then
  run `npm run build` and `npx cap sync android` before building and installing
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
