# Frontend

React + TypeScript + Vite skeleton for Tasted. The architecture this implements is
[docs/engineering/architecture/frontend.md](../docs/engineering/architecture/frontend.md); the
design system it maps onto is [docs/design/design-system.md](../docs/design/design-system.md).

This package is a foundation, not an application. No product screens exist yet. Backend services
are **not** started by this compose file (see the repository root `docker-compose.yml`).

## Requirements

Node 22.12+ (Node 24 recommended) and npm 10+.

## Local development

```bash
cp .env.example .env     # optional; the app runs without it
npm install
npm run dev              # http://localhost:5173
```

## Development in Docker

```bash
cp .env.example .env     # optional
docker compose up
```

The source directory is bind-mounted into the container, so editing a file on the host updates
the running dev server over HMR. `node_modules` comes from an anonymous volume, so the host mount
cannot shadow the image's dependencies. Rebuild the image only when dependencies change:

```bash
docker compose up --build
```

If your host does not deliver filesystem events across the bind mount (common on Docker Desktop),
set `USE_POLLING=true` in `.env`.

## Production build

```bash
npm run build            # dist/
npm run preview          # serve dist/ locally on :4173
```

The production image is a multi-stage build (`Dockerfile`): `npm ci` -> `npm run build` ->
`nginx:alpine` serving `dist/` on port 3000.

```bash
docker compose --profile prod up --build     # http://localhost:3000
```

Nginx falls back to `index.html` for unknown paths, so client-side routes such as `/discover` and
`/post/123` resolve on a direct request or refresh.

`VITE_*` values are inlined at build time, so pass them as a build argument rather than expecting
them at runtime:

```bash
docker build --build-arg VITE_API_BASE_URL=https://api.example.com -f Dockerfile -t tasted-frontend .
```

## Environment

| Variable            | Purpose                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL` | Base URL for API requests. Empty means the current origin (correct when the platform edge serves the SPA and proxies `/api/*`). |
| `USE_POLLING`       | Dev-only. Polls for file changes instead of relying on native events.                                                           |

Never put secrets in `VITE_*` variables: they are compiled into the browser bundle. There are no
private keys or backend credentials in this package.

## Scripts

| Script                 | Purpose                            |
| ---------------------- | ---------------------------------- |
| `npm run dev`          | Vite dev server with HMR           |
| `npm run build`        | Typecheck, then build to `dist/`   |
| `npm run preview`      | Serve the production build locally |
| `npm run typecheck`    | `tsc --noEmit`                     |
| `npm run lint`         | ESLint                             |
| `npm run lint:fix`     | ESLint with autofix                |
| `npm run format`       | Prettier write                     |
| `npm run format:check` | Prettier check                     |

## Architecture

```text
src/
├── app/          providers, router, layouts
├── components/   ui primitives, navigation, feedback, media
├── features/     product domains (components, hooks, types, utils)
├── pages/        route-level screens
├── services/api/ the only place HTTP happens
├── hooks/        shared hooks
├── lib/          framework-agnostic utilities
├── types/        shared domain and transport types
├── config/       environment configuration
└── styles/       design tokens, typography, global CSS
```

The call chain is fixed and enforced by the folder layout:

```text
Page -> Feature component -> Feature hook -> services/api module -> Axios client -> backend
```

Presentation components never issue HTTP requests, and generic components never import a feature.

### Conventions worth knowing

- **Design tokens** live in `src/styles/tokens/*.css` as `--ds-*` custom properties and are mapped
  onto Tailwind utilities in `src/styles/globals/index.css`. That stylesheet is the only Tailwind
  entry point. Colour, radius, shadow and type values are placeholders until the Figma values land;
  replace them in `tokens/`, not in components.
- **Type casing** mirrors the API as-is (snake_case), because the backend contract is not settled.
- **Server state** is TanStack Query. **Local UI state** is React state. No global store exists yet;
  add one only when a concrete requirement appears.
- **API errors** arrive as `ApiError` (status, code, message) from the shared client, so features
  never handle Axios internals.
- **Route paths** are declared once in `src/app/router/paths.ts`.

## Known gaps

- The authentication flow is not built. `RequireAuth` shows an inline notice instead of redirecting,
  and `AuthProvider` only verifies a stored credential against `GET /api/users/me`.
- The response envelope (`{ data, meta }` / `{ error: { code, message } }`) is documented but not
  implemented by the services, which return bare payloads and `{ "err": "..." }`. The client reads
  both; the fallback in `client.ts` should go once the envelope exists.
- Discovery, posts and restaurant types are identifier-only placeholders. The running services
  expose unprefixed paths on separate ports (`:8000`, `:9000`, `:10000`, `:8888`) and are not yet
  routed behind a single `/api` origin.
- `src/components/media` and `src/hooks` are reserved and empty.
