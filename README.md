# dns-manager

Monorepo for DNS management with Convex Auth, Vite admin UI, and provider-based DNS core.

## Stack

- `pnpm` + `turborepo`
- `Convex` + `Convex Auth` (GitHub, Google)
- `Vite` + `React`
- Publishable ESM packages under `@dns-manager/*`

## Workspace packages

- `@dns-manager/core`
- `@dns-manager/provider-hetzner`
- `@dns-manager/store-adapter-convex`
- `@dns-manager/ui`
- `@dns-manager/features-dns`
- `@dns-manager/react-convex`

## Local setup

1. Install dependencies:
   - `pnpm install`
2. Create root env:
   - `cp .env.example .env` (or on Windows: `Copy-Item .env.example .env`)
3. Set required variables:
   - `VITE_CONVEX_URL`
   - `DNS_SECRET_KEY` (base64 key that decodes to 32 bytes)
4. Configure Convex env vars:
   - `SITE_URL`
   - `JWT_PRIVATE_KEY`
   - `JWKS`
   - `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`
   - `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
   - `DNS_SECRET_KEY`
5. Start app:
   - `pnpm dev --filter @dns-manager/web`

## Docker compose

1. Set `.env` at repo root with `VITE_CONVEX_URL`.
2. Run:
   - `docker compose up --build`
3. Open:
   - `http://localhost:8080`
