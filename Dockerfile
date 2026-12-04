# syntax=docker/dockerfile:1

# Build the React UI. Node is only needed while building the image.
FROM node:24-bookworm-slim AS frontend-build
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# Preserve the source layout because the UI also imports this shared content.
COPY content/ /src/content/
RUN npm run build

# Build the ASP.NET Core API.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend-build
WORKDIR /src
COPY backend/Portfolio.Api.csproj backend/
RUN dotnet restore backend/Portfolio.Api.csproj
COPY backend/ backend/
COPY content/ content/
RUN dotnet publish backend/Portfolio.Api.csproj \
    --configuration Release \
    --output /out \
    --no-restore \
    /p:UseAppHost=false

# One runtime serves both the React assets and /api. No Node server in production.
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
USER root
# curl is used by the healthcheck; sqlite3 provides consistent online backups.
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl sqlite3 \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /app/data \
    && chown "$APP_UID:app" /app/data

COPY --from=backend-build /out/ ./
COPY --from=frontend-build /src/frontend/dist/ ./wwwroot/
COPY content/ ./content/

ENV ASPNETCORE_ENVIRONMENT=Production \
    ASPNETCORE_HTTP_PORTS=8080 \
    DOTNET_EnableDiagnostics=0 \
    ConnectionStrings__Portfolio="Data Source=/app/data/portfolio.db" \
    Portfolio__ContentPath=/app/content/portfolio.json

EXPOSE 8080
USER $APP_UID

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD curl --fail --silent --show-error http://127.0.0.1:8080/health || exit 1

ENTRYPOINT ["dotnet", "Portfolio.Api.dll"]
