# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.0.x` | Yes |
| `< 1.0.0` | No |

## Architecture & Security Controls

Threat Zone Enterprise is engineered as a zero-backend static web application with defense-in-depth protections:

1. **Strict Content Security Policy (CSP)**: Enforced both at the edge (`vercel.json` / `nginx/security-headers.snippet`) and in `index.html` (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'none'`).
2. **HTTP Security Headers**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, and `Strict-Transport-Security`.
3. **Input & URL State Sanitization**: All numeric simulation parameters and URL hash payloads (`#scenario=...`) pass through strict whitelists, finite-number checks, and engineering boundary clamping (`src/utils/security.ts`, `src/utils/exportScenario.ts`).
4. **Configuration Hardening**: Runtime environment overrides (`VITE_SATELLITE_TILE_URL`, `VITE_DARK_TILE_URL`, `VITE_TELEMETRY_ENDPOINT`) reject non-HTTPS protocols (`src/config/env.ts`).
5. **Hardened Container Runtime**: Production Docker images run as non-root (`USER nginx`), support read-only root filesystems with isolated `tmpfs` mounts, and disable server version tokens.
6. **Automated Dependency & Container Scanning**: CI runs `npm audit --audit-level=high` and Trivy (`vuln`, `misconfig`, `secret`) on every push and pull request to `main`, alongside weekly Dependabot checks.

## Reporting a Vulnerability

If you discover a security vulnerability, please **do not** open a public GitHub issue.

- Email the maintainers privately or use GitHub's **Private Vulnerability Reporting** ("Security" tab -> "Report a vulnerability").
- Include steps to reproduce, affected version/commit SHA (available at `/version.json`), and potential impact.
- You can expect an acknowledgement within **48 hours** and a remediation timeline after triage.
