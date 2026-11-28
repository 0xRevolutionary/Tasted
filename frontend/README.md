# Frontend

React + TypeScript + Vite frontend for Tasted. The architecture this implements is
[docs/engineering/architecture/frontend.md](../docs/engineering/architecture/frontend.md); the
design system it maps onto is [docs/design/design-system.md](../docs/design/design-system.md).

The application contains the product screens for authentication, feed, search, profiles, messaging,
restaurants, orders, health, legal pages and the public API documentation. The root
`docker-compose.yml` builds this package and serves it behind the shared nginx gateway.

## Requirements

Node 22.12+ (Node 24 recommended) and npm 10+.

## Local development

```bash
cp .env.example .env     # optional; the app runs without it
npm ci
npm run dev              # http://localhost:5173
```

If your environment does not deliver filesystem events (common with bind-mounted dev containers),
set `USE_POLLING=true` in `.env`.

## Docker

```bash
cp .env.example .env     # optional
docker compose up --build -d frontend nginx
```

The root `docker-compose.yml` builds `frontend/Dockerfile` and serves the static build through the
shared nginx gateway at `https://localhost:8443`. The frontend container listens on port 80 only
inside the Docker network.

## Production build

```bash
npm run build            # dist/
npm run preview          # serve dist/ locally on :4173
```

The production image is a multi-stage build (`Dockerfile`): `npm ci` -> `npm run build` ->
`nginx:stable-alpine` serving `dist/` on port 80.

Nginx falls back to `index.html` for unknown paths, so client-side routes such as `/search` and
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
├── components/   ui primitives, navigation, feedback
├── features/     product domains (components, hooks, utils, constants)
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
- **Type casing** uses camelCase in frontend domain types; `services/api` modules map snake_case
  transport payloads into those types.
- **Server state** is TanStack Query. **Local UI state** is React state. No global store exists yet;
  add one only when a concrete requirement appears.
- **API errors** arrive as `ApiError` (status, code, message) from the shared client, so features
  never handle Axios internals.
- **Route paths** are declared once in `src/app/router/paths.ts`.

## Known gaps

- Backend responses still use bare payloads and legacy `{ "err": "..." }` errors; the client
  tolerates both until the API envelope is implemented.
- Restaurant and menu types are still minimal; full contracts live in the API modules.
- Media components are not implemented; images are rendered inline.
- The app ships as one bundle; route-level `lazy` loading is not enabled yet.
