# Deployment & Operations Guide

Threat Zone Enterprise is packaged for zero-backend static edge hosting (Vercel, Netlify, S3/CloudFront) and containerized enterprise/on-premises deployments (Docker, Docker Compose, Kubernetes, Cloud Run).

## 1. Environment Variables

Copy `.env.example` to `.env.local` for local overrides or configure in your CI/CD platform:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `VITE_APP_ENV` | `production` | Environment badge (`development`, `staging`, `production`) |
| `VITE_APP_VERSION` | `package.json` version | Semantic version exposed in `/version.json` and Diagnostics UI |
| `VITE_BUILD_SHA` | `git rev-parse --short HEAD` | Commit SHA injected into `/version.json` |
| `VITE_SATELLITE_TILE_URL` | Esri World Imagery HTTPS | Custom HTTPS raster tile template for satellite view |
| `VITE_DARK_TILE_URL` | Esri Dark Gray Base HTTPS | Custom HTTPS raster tile template for tactical dark view |
| `VITE_TELEMETRY_ENDPOINT` | *(unset)* | Optional HTTPS webhook for `navigator.sendBeacon` error events |
| `VITE_ENABLE_DIAGNOSTICS` | `true` | Enables interactive System Health modal in Dashboard |

> Note: Any non-HTTPS URL passed to tile or telemetry variables is automatically rejected by `src/config/env.ts`.

## 2. Operational Endpoints

| Endpoint | Purpose | Caching |
| :--- | :--- | :--- |
| `GET /healthz` | Liveness probe (`{"status":"ok","service":"threat-zone"}`) | `no-store` |
| `GET /readyz` | Readiness probe (`{"status":"ready","service":"threat-zone"}`) | `no-store` |
| `GET /version.json` | Deployed version, commit SHA, and build timestamp | `no-cache, no-store` |
| `GET /assets/*` | Content-hashed JS/CSS/media bundles | `public, max-age=31536000, immutable` |

## 3. Docker & Docker Compose Deployment

### Build and Run Locally

```bash
docker compose up --build -d
```

Verify probes:

```bash
curl -s http://localhost:8080/healthz
curl -s http://localhost:8080/readyz
curl -s http://localhost:8080/version.json
```

### Container Hardening Highlights

- Runs unprivileged as `USER nginx` on port `8080`.
- Compatible with `read_only: true` root filesystem (`tmpfs` mounted at `/tmp` and `/var/cache/nginx`).
- Drops privilege escalation (`no-new-privileges:true`) and strips `Server` version tokens (`server_tokens off`).

## 4. Kubernetes Probe Example

```yaml
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 30
readinessProbe:
  httpGet:
    path: /readyz
    port: 8080
  initialDelaySeconds: 3
  periodSeconds: 10
```

## 5. Vercel Deployment

`vercel.json` is pre-configured with strict CSP & security headers, immutable `/assets/*` caching, `/healthz` & `/readyz` probe rewrites, and SPA fallback routing. Connect the repository to Vercel with:

- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## 6. Release Pipeline

Tagging a semantic release triggers `.github/workflows/release.yml`, which runs `npm run security:check`, packages a SHA-256 verified `dist` archive, pushes multi-tag images to `ghcr.io/<owner>/threat-zone`, and publishes a GitHub Release:

```bash
git tag v1.0.0
git push origin v1.0.0
```
