# Contributing to Threat Zone Enterprise

Thank you for helping make Threat Zone safer, faster, and more reliable for industrial process safety teams.

## Prerequisites

- **Node.js**: `v20+` (CI validates on Node 22 & 24)
- **npm**: `v10+`
- **Docker** (optional, for container parity testing)

## Local Setup

```bash
npm ci
cp .env.example .env.local
npm run dev
```

## Quality Gates

Before opening a pull request, verify that all local checks pass:

```bash
npm run typecheck      # Strict TypeScript compilation
npm run lint:ci        # Zero-warning Oxlint check
npm run test:coverage  # Vitest physics, security & telemetry tests
npm run build          # Production bundle + version.json / healthz.json
npm run security:check # Full check + npm audit (--audit-level=high)
```

## Pull Request Guidelines

1. Keep physics model changes backed by unit tests in `src/utils/__tests__/physics.test.ts` with clear CCPS/OISD references.
2. Never relax CSP directives, security headers, or input bounds in `src/utils/security.ts` without a documented security review.
3. Ensure `oxlint --deny-warnings` passes with 0 warnings and 0 errors.
4. Keep UI components separated from shared utility/constant exports to preserve React Fast Refresh compatibility.
