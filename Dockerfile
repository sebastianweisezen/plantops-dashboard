# syntax=docker/dockerfile:1

# Stage 1: build the production bundle with Node (same major version as CI and package.json "engines").
FROM node:24-alpine AS build
WORKDIR /app

# Install dependencies first: this layer is cached as long as package.json and the lockfile do not change.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Output: /app/dist/plantops-dashboard/browser (Angular's application builder, see angular.json).
RUN npm run build

# Stage 2: serve the static files with Nginx. The "unprivileged" image runs as a non-root user and listens on 8080.
FROM nginxinc/nginx-unprivileged:1.31-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/plantops-dashboard/browser /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
