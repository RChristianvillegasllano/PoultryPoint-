FROM node:24-bookworm-slim AS web-build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig*.json vite.config.ts ./
COPY src/ src/
COPY public/ public/
ARG VITE_APK_DOWNLOAD_URL=""
ENV VITE_APK_DOWNLOAD_URL=${VITE_APK_DOWNLOAD_URL}
RUN npm run build

FROM python:3.13-slim-bookworm

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    WEB_BUILD_DIR=/app/web \
    DATABASE_REQUIRE_TLS=true \
    DATABASE_REQUIRE_RESTRICTED_ROLE=true

COPY backend/requirements.txt backend/requirements.txt
RUN python -m pip install --no-cache-dir -r backend/requirements.txt \
    && useradd --system --no-create-home poultrypoint

COPY backend/ backend/
COPY --from=web-build /app/dist/ web/

USER poultrypoint
EXPOSE 8000

CMD ["sh", "-c", "exec python -m uvicorn backend.main:app --host 0.0.0.0 --port \"${PORT:-8000}\""]
