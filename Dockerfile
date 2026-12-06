# Stage 1: Build the React application
FROM node:24-alpine AS build

WORKDIR /app

# Copy dependency specifications first to leverage Docker layer caching
COPY package*.json ./
RUN npm ci

# Copy source code and build the production assets
COPY . .
RUN npm run build \
    && test -s dist/app_home_clean_light.jpg \
    && test -s dist/app_home_clean_dark.jpg

# Stage 2: Serve static files with Nginx
FROM nginx:alpine

# Replace default Nginx configuration with SPA-compatible routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy production build artifacts from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Health check to detect container readiness
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/index.html || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
