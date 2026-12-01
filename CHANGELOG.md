# Changelog

All notable changes to **Threat Zone Enterprise** are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-01

### Added
- **Automated Test Suite (`Vitest`)**: Unit and integration tests covering CCPS VCE/BLEVE physics, input boundary sanitization, URL scenario serialization, plain-language advisories, map cursor metrics, environment config, and telemetry diagnostics.
- **Runtime Observability & Resilience**:
  - React `ErrorBoundary` wrapping the root app and 3D WebGL map canvas with recovery and diagnostic export actions.
  - Client-side `telemetry` module (`src/utils/telemetry.ts`) capturing runtime errors, unhandled promise rejections, WebGL capability, and navigation performance metrics, with optional HTTPS beacon export.
  - Interactive **System Health & Operations Telemetry** modal (`SystemHealthModal.tsx`) accessible from the dashboard top bar.
- **Typed Environment & Build Metadata**:
  - `.env.example` template and `src/config/env.ts` with HTTPS protocol validation.
  - Vite build plugin emitting `/version.json` and `/healthz.json` metadata endpoints.
- **Production Containerization**:
  - Multi-stage non-root `Dockerfile` (`node:24-alpine` -> `nginx:1.27-alpine`) on port `8080` with built-in `HEALTHCHECK`.
  - Hardened `nginx/nginx.conf` with JSON access logs, gzip compression, immutable asset caching, `/healthz`, `/readyz`, and full security headers.
  - Read-only `docker-compose.yml` stack with `tmpfs`, `no-new-privileges`, and resource limits.
- **CI/CD & Supply-Chain Security**:
  - GitHub Actions CI pipeline (`.github/workflows/ci.yml`) for Node 22/24 quality gates, coverage, `npm audit`, Trivy FS/IaC/secret scan, and Docker health smoke testing.
  - Tag-based release workflow (`.github/workflows/release.yml`) publishing verified bundles and GHCR container images.
  - Weekly `.github/dependabot.yml` automation for npm and GitHub Actions.
- **Market-Ready Governance Docs**: Added `LICENSE` (MIT), `SECURITY.md`, `CONTRIBUTING.md`, and `docs/DEPLOYMENT.md`.

### Fixed
- Resolved high-severity npm audit findings (`vite`, `source-map-js`, `zod`, `fast-xml-parser`) so `npm audit --audit-level=high` passes with 0 vulnerabilities.
- Fixed CSP `connect-src` host typo (`https://server.arcgisonline` -> `https://server.arcgisonline.com`) and added SPA fallback + cache headers in `vercel.json`.
- Eliminated all 4 `react/only-export-components` lint warnings by extracting shared utilities and showcase constants.
