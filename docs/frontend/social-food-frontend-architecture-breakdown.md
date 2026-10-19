# Social Food App — Frontend Architecture Breakdown

## Purpose of this document

This report explains the reasoning behind the generated React frontend structure, what each major file or directory is responsible for, why the architecture is organized this way, and what should be verified before the team builds product features on top of it.

The project uses **React, TypeScript, Vite, React Router, Axios, TanStack Query, Tailwind CSS v4, Docker, and Nginx**, with Django providing the backend API.

The goal is not to memorize every file. The goal is to understand the **boundaries between responsibilities** so that developers can add features without duplicating infrastructure or coupling unrelated parts of the application.

> **Core principle:** a reliable frontend skeleton should make the intended way to build the next feature obvious, without introducing abstractions the project does not yet need.

---

# 1. Architecture at a glance

The frontend has several major responsibilities:

- **Runtime and packaging:** how developers run the app and how the production build is served.
- **Application composition:** how React starts and how shared providers are installed.
- **Routing and layouts:** how URLs map to screens and how shared page structure is reused.
- **Design system:** how Figma tokens and components become reusable frontend styles and components.
- **Data contracts:** how TypeScript describes the information exchanged with Django.
- **API communication:** how requests are constructed, sent, and normalized.
- **Feature implementation:** how product capabilities such as discovery, posts, restaurants, and messaging are organized.
- **Feedback states:** how the UI represents loading, empty results, and errors.

A simplified request path looks like this:

```text
Browser
  |
  v
main.tsx
  |
  v
App.tsx
  |
  +--> AppProviders
  |      +--> QueryProvider
  |      +--> AuthProvider
  |
  v
AppRouter
  |
  v
Layout
  |
  v
Page
  |
  v
Feature hook
  |
  v
Domain API module
  |
  v
Shared Axios client
  |
  v
Django API
```

The response returns through the API client and feature hook, then the page renders the appropriate UI state.

This layered structure does not mean every small feature needs many files. It means that when a responsibility is shared or has a clear boundary, it has an identifiable home.

---

# 2. Runtime and containerization

The frontend has separate development and production workflows.

| Environment | Runtime | Purpose |
|---|---|---|
| Development | Node.js + Vite | Fast feedback, hot module replacement, local development |
| Production | Nginx + compiled static files | Serve the optimized frontend to browsers |

React itself does not need to run as a Node server in production. Vite builds the app into static HTML, JavaScript, CSS, and asset files. Nginx can serve those files.

## 2.1 `Dockerfile` — production image

The production Dockerfile uses a **multi-stage build**.

### Build stage

Typically it:

1. Installs dependencies with `npm ci`.
2. Copies the source and the configuration required to build it.
3. Receives `VITE_API_BASE_URL` as a build argument.
4. Runs `npm run build`.
5. Produces the compiled application in `dist/`.

### Runtime stage

The final stage uses `nginx:alpine` and copies in:

- The compiled `dist/` files.
- The Nginx configuration.

Node.js and npm are not needed in the final runtime image because the browser receives static assets from Nginx.

### Why this is useful

- **Smaller runtime image:** no Node toolchain in production.
- **Reduced attack surface:** fewer unnecessary packages and tools.
- **Clear build/runtime separation:** build dependencies are not part of the serving environment.
- **Repeatability:** the app can be built and packaged consistently.

### Important detail: `VITE_API_BASE_URL` is build-time configuration

Vite normally replaces references to `import.meta.env.VITE_API_BASE_URL` during the build. The configured value is embedded in the compiled JavaScript.

Consequently, changing the environment variable in an already-running container does **not** automatically change the API URL embedded in the frontend. With this setup, a different API URL generally requires rebuilding the frontend image, unless a separate runtime-configuration mechanism is implemented.

Do not place secrets in `VITE_*` variables. Anything bundled into frontend JavaScript can be inspected by users.

The build stage must copy every file required by the build, which may include `index.html`, Vite and TypeScript configuration, public assets, and source files. A clean production build is the best way to verify that nothing has been omitted.

## 2.2 `Dockerfile.dev` — development image

The development Dockerfile uses `node:24-alpine`, installs dependencies, and starts Vite.

The important development feature is **hot module replacement (HMR)**. When a developer changes a component, Vite can update the affected module in the browser without requiring a full manual rebuild.

The development container is designed to use a bind mount so source code edited on the host appears inside the container.

Conceptually:

```text
Developer's machine
frontend/src/
      |
      | bind mount
      v
Development container
/app/src/
      |
      v
Vite detects changes and updates the browser
```

### Why keep `node_modules` in a separate volume?

A bind mount over the application directory can obscure files that were installed in the image, including `node_modules`. A separate anonymous volume for `/app/node_modules` allows the container to retain its dependencies while source code is mounted from the host.

One caveat: if dependencies change on the host, the container's separate `node_modules` volume may not update automatically. The team needs a documented dependency-update/rebuild workflow.

## 2.3 `nginx.conf` — production web-server behavior

The Nginx configuration handles static file serving and production HTTP behavior.

### SPA fallback

The app uses React Router for paths such as:

- `/discover`
- `/post/123`
- `/restaurant/456`
- `/user/789`

When a browser requests `/post/123` directly, Nginx must return the React app's `index.html` rather than a server-side 404. A directive such as:

```nginx
try_files $uri $uri/ /index.html;
```

provides that fallback. React Router then interprets the URL in the browser.

Static asset paths and API paths still need appropriate handling. In this architecture, `/api/*` routing is owned by the edge layer, not by this Nginx configuration.

### Caching

The configuration applies long-lived immutable caching to `/assets/*`. Vite normally generates hashed asset names, so when an asset changes, its URL changes too.

`index.html` uses `no-cache`, which tells the browser to revalidate it. This helps ensure the HTML references the latest asset bundle after deployment.

### Health check endpoint

`/healthz` returns a simple `200 OK` response. Docker can use this endpoint to determine whether Nginx is responding.

This confirms only that the frontend web server's health endpoint responds. It does **not** prove Django or any other backend service is healthy.

### Compression

Gzip reduces the size of eligible responses, such as JavaScript and CSS, which can reduce transfer time.

### Request body limit

`client_max_body_size 10M` limits request bodies handled by Nginx. If uploads pass through this layer, the limit should align with the product's upload policy and with any limits imposed by the edge and backend. The effective limit is determined by the request path's applicable limits.

## 2.4 `docker-compose.yml` — reproducible local workflows

The Compose file defines how to run the frontend without manually assembling every Docker option.

The described setup provides:

- A development service on port `5173`.
- A bind mount for source files.
- An anonymous `node_modules` volume.
- Optional environment-file loading.
- A `USE_POLLING` setting for file watching.
- A production profile that builds and serves the production image on port `3000`.

The Compose file intentionally contains no Django or other backend services. This is reasonable if the frontend is developed/deployed independently or the backend has its own Compose configuration. It also means that starting the frontend alone does not start the API; the frontend must point to a reachable backend.

### Infrastructure checklist

Before relying on the container setup, verify:

- The development server starts from a clean checkout.
- Source changes trigger HMR.
- The container sees required environment variables.
- Adding a dependency has a documented workflow.
- The production image builds successfully.
- Deep links work in the production container.
- `/healthz` responds.
- The production image contains the built assets and Nginx, not the Node development toolchain.
- The frontend's API URL points to the correct environment.

---

# 3. Application entry and composition

Relevant files:

```text
src/
├── main.tsx
└── app/
    ├── App.tsx
    ├── providers/
    ├── router/
    └── layouts/
```

The architectural idea is to keep **starting React**, **installing shared services**, **matching URLs**, and **rendering shared page structure** as separate responsibilities.

## 3.1 `src/main.tsx` — entry point

This file starts the React application. It generally:

1. Imports `StrictMode` and React's root-rendering APIs.
2. Imports global CSS once.
3. Finds the `#root` element in `index.html`.
4. Throws a clear error if the root element is missing.
5. Renders the root `App` component inside `StrictMode`.

Keeping this file small makes the application entry point predictable. It should not contain feature logic or route-specific UI.

`StrictMode` helps reveal certain unsafe patterns during development. React may re-run some rendering and effect-related logic to expose code that is not safe to repeat. Effects should therefore clean up correctly and should not rely on being executed exactly once.

## 3.2 `src/app/App.tsx` — application composition

`App.tsx` composes the shared providers and router, conceptually:

```tsx
<AppProviders>
  <AppRouter />
</AppProviders>
```

This keeps `App.tsx` small. Providers establish shared capabilities, while the router decides which screen is displayed.

## 3.3 Providers

### `QueryProvider.tsx`

This creates a TanStack Query client and makes it available to descendant components. TanStack Query manages server state such as fetched posts, restaurant details, and notifications.

Configured defaults:

| Setting | Meaning | Trade-off |
|---|---|---|
| `staleTime: 30s` | Data is considered fresh for 30 seconds | Can reduce unnecessary refetches; data may be up to 30 seconds old before being considered stale |
| `gcTime: 5m` | Inactive query data can remain cached for five minutes | Helps reuse recently viewed data |
| Query retry: `1` | Failed queries may retry once | Helps with transient failures without excessive retries |
| Mutation retry: `0` | Mutations are not automatically retried | Reduces the risk of repeating side effects |
| `refetchOnWindowFocus: false` | Focusing the window does not automatically refetch | Reduces requests, but users may see older data until another refresh |

These are starting defaults, not universal rules. Different features may need different behavior. For example, a live or frequently changing feed may need a different refresh policy than a restaurant detail page.

TanStack Query is mainly for **server state**, not every piece of frontend state. It is suitable for data fetched from Django; local UI state such as whether a menu is open usually belongs in React state.

### `AuthProvider.tsx`

The authentication provider centralizes the frontend's understanding of authentication. It exposes:

```ts
type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";
```

Three states are useful because the app may not know whether the user is authenticated until stored credentials are checked and the backend is contacted.

The described flow is:

1. Read stored authentication information through `authTokenStore`.
2. Call `usersApi.getMe()` to validate the current user/session.
3. Set the status to `authenticated` or `unauthenticated`.
4. Register an unauthorized-response callback so the API client can notify the auth layer when a request receives a relevant `401`.
5. Expose functions such as `signOut` and values such as `isAuthenticated`.

The API client should not directly depend on React context. A callback such as `setUnauthorizedHandler` keeps the HTTP layer and React auth state decoupled.

However, not every `401` should necessarily trigger the same global behavior. Invalid login credentials, token refresh, and ordinary requests may require different handling. The implementation should distinguish these cases as needed.

Also, clearing a frontend token is not always equivalent to invalidating a server-side session or refresh token. The sign-out behavior must match the Django authentication contract.

### `AppProviders.tsx`

This composes providers in one place. Provider order matters because a provider's context is available only to components beneath it. If the auth provider uses TanStack Query, for example, it must be inside the query provider.

A single composition point avoids wrapping every page separately and provides a place to add other truly global providers later.

---

# 4. Routing and navigation

Relevant files:

```text
src/app/router/
├── paths.ts
├── nav-items.ts
├── routes.tsx
├── AppRouter.tsx
└── RequireAuth.tsx
```

Routing answers: **which screen should be rendered for a URL?**

Navigation answers: **which destinations should be visible in a particular navigation interface?**

Those responsibilities are related, but not identical.

## 4.1 `paths.ts` — central route definitions

This file defines route paths and helper functions for dynamic routes.

For example, conceptually:

```ts
export const paths = {
  discover: "/discover",
  search: "/search",
  create: "/create",
  post: (postId: string) => `/post/${postId}`,
  restaurant: (restaurantId: string) => `/restaurant/${restaurantId}`,
  user: (userId: string) => `/user/${userId}`,
};
```

This is illustrative; use the actual exports generated by the agent.

A central path definition reduces duplicated strings and makes route changes easier to manage. Dynamic helpers also reduce inconsistent manual URL construction. They do not automatically validate every identifier or make all route parameters type-safe.

## 4.2 `nav-items.ts` — primary navigation

This file defines the primary navigation items:

- Discover
- Search
- Create
- Notifications
- Messages

A route does not have to appear in the primary navigation. Login, registration, and error routes, for example, usually belong elsewhere. Profile or Orders may later be available through a different navigation area.

Keeping navigation items separate lets the team change the sidebar or mobile navigation without rewriting the route tree.

## 4.3 `routes.tsx` — route tree

The route tree maps URLs to page components and nests pages under shared layouts.

The described groups are:

```text
Route tree
├── PublicLayout
│   └── Home
├── AuthLayout
│   ├── Login
│   └── Register
├── AppLayout
│   ├── Discover
│   ├── Search
│   ├── Post detail
│   ├── Restaurant detail
│   └── Protected routes
│       ├── Create
│       ├── Messages
│       ├── Notifications
│       └── Settings
└── Catch-all
    └── NotFoundPage
```

The exact route nesting determines which layouts and guards apply.

Nested layouts prevent every page from having to duplicate the same header and navigation. React Router's `<Outlet />` renders the matched child route within the shared layout.

A catch-all route handles unknown frontend URLs. This is distinct from a valid URL whose backend resource does not exist: the router handles an unknown path, while a page/API error state handles a missing post or restaurant returned by Django.

## 4.4 `AppRouter.tsx` — router creation

This file creates the browser router from the route tree and renders it using React Router's router provider. Separating router creation from route definitions makes the roles easier to understand.

## 4.5 `RequireAuth.tsx` — protected-route UI

This component checks authentication state before rendering protected content.

Conceptually:

```text
loading           -> show a loading/skeleton state
authenticated     -> render the protected page
unauthenticated   -> show the configured access state
```

The current implementation uses an inline placeholder for the unauthenticated state rather than redirecting immediately. That can be useful while the skeleton is being validated, but it is likely a temporary product decision.

Decide the final behavior per route. A public restaurant page may be viewable by anyone, while creating a post or sending a private message may require authentication.

**Important security boundary:** route guards are a frontend UX feature, not a security boundary. Django must independently enforce authentication and authorization for protected API operations.

---

# 5. Layouts

Relevant files:

```text
src/app/layouts/
├── AppLayout
├── AuthLayout
├── PublicLayout
└── index.ts
```

A layout defines structure shared by a group of pages. It is a composition of components, not just another primitive component.

## `AppLayout`

The main application shell includes:

- Application header.
- Desktop sidebar navigation.
- Mobile bottom navigation.
- `<Outlet />` for the current page.

This keeps responsive navigation and other shared structure in one place. Individual pages do not need to implement the same shell repeatedly.

## `AuthLayout`

Provides a separate structure for login and registration, which may not need the main app navigation.

## `PublicLayout`

Provides a place for public-facing pages whose structure differs from the authenticated app. Whether it is needed immediately depends on product requirements.

## `index.ts` — barrel file

A barrel file re-exports selected modules from a directory, allowing imports from one entry point. It is a convenience rather than a React requirement. Use barrels consistently, and avoid export structures that create circular dependencies.

---

# 6. Styling: connecting Figma to React

Relevant files:

```text
src/styles/
├── tokens/
├── typography/
│   └── base.css
└── globals/
    └── index.css
```

The intended flow is:

```text
Figma design system
        |
        v
Design tokens
        |
        v
CSS custom properties (--ds-*)
        |
        v
Tailwind v4 theme mapping
        |
        v
Reusable React components
        |
        v
Pages
```

## 6.1 `tokens/` — design-system values

Tokens are named values for repeatable design decisions, such as:

- Colors.
- Typography.
- Spacing.
- Border radii.
- Shadows.
- Breakpoints.

The `--ds-*` prefix marks the project's design-system variables. Values mirror the Figma FDS system, documented in `docs/design/design-system.md`.

For example:

```css
:root {
  --ds-color-content-primary: #1a1a1a;
  --ds-color-bg-primary: #f2f2f2;
  --ds-color-content-brand: #3355ff;
  --ds-radius-m: 0.75rem;
  --ds-space-l: 1rem;
  --ds-shadow-l1: 0 2px 4px rgb(0 0 0 / 0.08);
}
```

The values above are examples only.

A useful distinction is between **raw palette tokens** and **semantic tokens**. Raw tokens represent available values; semantic tokens express purpose, such as primary color, text color, or surface background. Semantic tokens make future themes easier to implement because components can keep using the same meaning while the underlying value changes.

The token `index.css` imports the token files so the token system can be loaded together.

## 6.2 `typography/base.css` — global defaults

This file sets baseline document styles, potentially including:

- Default font family.
- Body font size and line height.
- Global text color.
- Focus-visible behavior.
- Reduced-motion behavior.

Global defaults provide a consistent baseline, but they do not replace component-level typography styles. Headings, captions, metadata, and buttons may still need distinct design-system variants.

Focus indicators and reduced-motion behavior are also useful accessibility foundations.

## 6.3 `globals/index.css` — Tailwind CSS v4 mapping

Tailwind lets developers apply utility classes in JSX, for example:

```tsx
<button className="rounded-lg px-4 py-2 font-semibold">
  Create post
</button>
```

The generated global stylesheet imports Tailwind, tokens, and base styles. It defines custom breakpoints and spacing, and maps design tokens to Tailwind utility namespaces.

The intended result is that developers can use approved design-system values through utilities rather than inventing arbitrary values throughout the application.

Tailwind v4 uses CSS-first theme configuration. The `@theme`/`@theme inline` mapping makes the project's CSS variables available through generated utilities. Keeping the mapping in one file also makes the relationship between tokens and utilities easier to inspect.

The configuration clears some default Tailwind color namespaces and maps the application's own token names. This is a deliberate design-system choice, but verify that all required colors, interaction states, overlays, focus styles, and responsive utilities remain available.

For the designer, this file is an important place to verify that Figma tokens map to the expected code utilities. Correct CSS variables alone are not enough if the utility mapping is wrong.

---

# 7. Types, environment configuration, and utilities

Relevant files:

```text
src/
├── types/
├── config/env.ts
├── lib/
│   ├── cn.ts
│   └── auth-token.ts
└── env.d.ts
```

## 7.1 `src/types/` — domain and API types

The directory contains types for the API contract and domain concepts such as authentication, users, posts, restaurants, menus, messages, and notifications.

These types document the shape of data that the frontend expects from Django. They also give developers autocomplete and compile-time checks.

The project uses `snake_case` for domain/transport types to match the backend contract. This can reduce transformations while integrating with Django. Another valid approach is to convert API responses to `camelCase` at the boundary; consistency matters more than choosing one convention universally.

### TypeScript does not validate network data at runtime

A TypeScript declaration does not prove that a server response actually matches the declared shape. A type assertion such as `response as Post` does not validate the response at runtime.

If stronger runtime guarantees become necessary, consider response validation or generated API types based on a formal API schema.

## 7.2 `types/api.ts` — common response envelopes

The documented contract includes a success envelope such as:

```json
{
  "data": {
    "id": "123",
    "caption": "Homemade pasta"
  },
  "meta": {}
}
```

and an error envelope such as:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Post not found"
  }
}
```

These examples illustrate the documented format; the actual contract must be verified with Django.

A consistent response shape allows the API client to unwrap data and normalize errors. However, frontend types do not force the backend to follow the contract. The teams should verify each endpoint's method, URL, parameters, request body, success shape, error shape, and authentication requirements.

## 7.3 `env.d.ts` — typing Vite variables

This file augments TypeScript's environment declarations so that variables such as `import.meta.env.VITE_API_BASE_URL` have known types and editor autocomplete.

It describes the variables to TypeScript; it does not itself load or validate environment values.

## 7.4 `config/env.ts` — normalized configuration

This is the central place that reads `import.meta.env`. It normalizes the API base URL and exposes environment information such as development or production mode.

Centralization avoids multiple modules independently interpreting environment variables. Removing trailing slashes from the base URL, for example, helps avoid inconsistent URL construction.

Verify what happens when the API URL is missing or malformed. Failing clearly is usually preferable to silently making requests to an unintended destination.

## 7.5 `lib/cn.ts` — class-name helper

The `cn` helper combines class names, including conditional classes. It keeps component code readable when base styles, state styles, and caller-provided classes must be combined.

A small custom helper is reasonable when it only needs to join strings and ignore false values. It does not necessarily resolve conflicting Tailwind classes: if both `p-2` and `p-6` are present, the intended override may not be reliable. A class-merging dependency can be considered later if real components need that behavior.

## 7.6 `lib/auth-token.ts` — token-storage boundary

This module isolates token reads, writes, and clearing behind `authTokenStore` and `getAccessToken()`.

The current implementation uses `localStorage`. Isolating storage makes future changes easier, but does not itself improve the security of local storage.

Tokens in `localStorage` can be read by JavaScript running in the page, which creates risk if the application suffers an XSS attack. HTTP-only cookies prevent direct JavaScript access to the cookie but introduce CSRF and cookie-configuration considerations.

The frontend and Django teams should agree on the authentication architecture before implementing the full auth flow. A storage abstraction reduces coupling, but changing to cookie authentication still requires coordinated changes to request handling and session behavior.

---

# 8. API communication: the React–Django boundary

Relevant files:

```text
src/services/api/
├── client.ts
├── auth.ts
├── users.ts
├── restaurants.ts
├── posts.ts
├── discovery.ts
├── messaging.ts
├── notifications.ts
├── orders.ts
└── index.ts
```

The intended flow is:

```text
Component
   |
   v
Feature hook
   |
   v
Domain API module
   |
   v
Shared Axios client
   |
   v
Django/API service
```

## 8.1 `client.ts` — shared Axios instance

The client centralizes transport behavior such as:

- Base URL from `config/env.ts`.
- Request timeout.
- `Accept: application/json`.
- Authentication headers.
- Response/error normalization.
- Unwrapping the documented response envelope.

This prevents each domain module from reimplementing the same HTTP setup.

### Request interceptor

The request interceptor reads the access token through `authTokenStore` and attaches a bearer header if appropriate:

```http
Authorization: Bearer <access-token>
```

This behavior assumes the backend expects bearer-token authentication. A cookie-based session design would need different request configuration.

### Response interceptor and `ApiError`

The client normalizes transport errors into an `ApiError` abstraction containing information such as status, application error code, message, and details. Helpers may identify unauthorized, not-found, and network errors.

That gives feature code a consistent way to handle failures.

The unauthorized callback allows the client to notify the auth layer without importing React context directly. Ensure that invalid login credentials, refresh flows, and other special cases are not incorrectly treated as a global sign-out event.

### `requestData<T>`

If successful backend responses use a `{ data, meta }` envelope, a helper can unwrap the `data` field so API modules return the resource rather than repeating response parsing.

This is useful only if the actual backend contract is consistent. The agent has noted that some error shapes are placeholders or legacy compatibility cases, so verify them against running services and avoid accumulating permanent fallback logic unnecessarily.

The client should handle transport-level concerns, not business logic such as feed ranking or restaurant recommendations.

## 8.2 Domain API modules

Each domain module groups the operations associated with a backend area. For example, `posts.ts` may provide post retrieval, while `discovery.ts` provides feed and discovery operations.

This keeps components from constructing raw HTTP requests everywhere.

| Layer | Responsibility |
|---|---|
| `client.ts` | Shared HTTP configuration and error handling |
| `posts.ts`, `restaurants.ts`, etc. | Domain API operations |
| Feature hook | Uses an API operation with React state/query behavior |
| Page/component | Displays the data and interaction states |

The same business entity may appear in more than one backend workflow. For example, searching for restaurants may be owned by Discovery, while updating restaurant details may be owned by a different service. The frontend API modules should follow the agreed backend service ownership and endpoint contract rather than infer ownership from the entity's name alone.

## 8.3 What the frontend and Django teams must agree on

For every endpoint, document:

- HTTP method and URL.
- Query parameters and pagination rules.
- Request body.
- Success response.
- Error response.
- Authentication and authorization requirements.

The existence of an API module does not prove the integration is complete. Some generated modules are scaffolding until their endpoints and response types are verified against the backend.

---

# 9. UI primitives and feedback components

Relevant structure:

```text
src/components/
├── ui/
├── navigation/
├── feedback/
└── media/
```

The categories separate generic UI building blocks from navigation-specific components and feedback patterns.

## 9.1 `components/ui/` — generic primitives

Current components include:

- `Button`
- `ButtonLink`
- `Card`
- `Avatar`
- `Input`
- `Icon`
- `Skeleton`

These should be reusable without being tightly coupled to a particular business feature.

### `Button` and `ButtonLink`

A button performs an action; a link navigates. They can share styling while retaining different HTML semantics.

Use a button for operations such as submitting a form or opening a dialog. Use a link for navigation to another URL. This improves accessibility and expected keyboard/browser behavior.

### `Card`

A generic card provides a reusable surface and optional structural pieces such as header, title, description, body, footer, or empty content. It can support restaurant summaries, settings panels, and other content without knowing the business logic of each.

Not every rounded container needs to become a shared component. Extract a component when there is a meaningful reusable pattern.

### `Avatar`

A shared avatar can standardize image dimensions and fallback initials for authors, profiles, comments, messages, and notifications. It should display the data it receives rather than fetching an entire user profile itself.

### `Input`

A shared input can standardize padding, borders, focus states, disabled states, and error styling. It should still support normal HTML input props. Correct labels and error associations are accessibility requirements, not just styling details.

### `Icon`

A shared wrapper around `lucide-react` can standardize icon imports and defaults. It should allow appropriate size and accessibility variation; a navigation icon and a large empty-state illustration do not necessarily serve the same role.

### `Skeleton`

A generic skeleton represents content while data is loading. Later, a feature may compose it into a `PostCardSkeleton` that more closely matches the real content layout.

## 9.2 `components/navigation/`

Contains components such as:

- `Brand`
- `NavigationItem`
- `SidebarNav`
- `BottomNavigation`
- `AppHeader`

These components are specifically concerned with application navigation. Keeping them separate from generic UI primitives helps distinguish navigation behavior from reusable styling.

## 9.3 `components/feedback/`

Contains components such as:

- `EmptyState`
- `ErrorMessage`

A data-driven screen should distinguish between:

1. Loading.
2. Successful data.
3. Successful but empty results.
4. Failed requests.

An empty feed is not the same as a feed that failed to load. Shared feedback components help features represent these states consistently, while each feature supplies its own message and action.

## 9.4 Barrel files

Barrel files re-export components and types from a single import point. They are convenient but optional. Use them consistently and avoid circular dependencies.

---

# 10. Pages versus features

The project has both:

```text
src/pages/
src/features/
```

This separates **route-level screen composition** from **product-specific behavior**.

## 10.1 `src/pages/` — route-level screens

The pages directory contains screens for routes, such as Home, Not Found, authentication, discovery, messaging, notifications, posts, restaurants, settings, and users.

A page typically composes components and decides what the route displays. It should not necessarily implement every low-level UI detail or API request itself.

For example:

```text
DiscoveryPage
├── Page heading
├── Search/filter controls
├── Feed
│   ├── PostCard
│   ├── PostCard
│   └── PostCard
└── Loading / empty / error states
```

## 10.2 `src/features/` — product capabilities

A feature groups related implementation for a product capability. A future posts feature could contain:

```text
features/posts/
├── api/
├── components/
├── hooks/
├── types/
└── index.ts
```

This could group post-specific components, hooks, types, and behavior.

Feature-oriented organization is useful as the app grows because developers can find most code related to a capability in one place. A traditional organization by technical type can also work, especially in smaller apps; the important thing is to use a consistent structure that suits the project.

### Generic UI versus domain components

A generic `Avatar` belongs in `components/ui/Avatar.tsx`.

A domain-specific `PostCard` belongs naturally in `features/posts/components/PostCard.tsx`.

The post card can compose generic primitives with post-specific information and actions. This keeps generic components from becoming coupled to the application's business model.

---

# 11. `useDiscoveryFeed.ts` — the example feature hook

The current example hook lives at:

```text
src/features/discovery/hooks/useDiscoveryFeed.ts
```

It uses TanStack Query and calls `discoveryApi.getFeed()`.

This demonstrates the intended path from a page to the backend:

```text
DiscoveryPage
   |
   v
useDiscoveryFeed()
   |
   v
discoveryApi.getFeed()
   |
   v
Axios client
   |
   v
Django
```

The hook exposes query state to the page, which decides what to render.

Illustrative example:

```tsx
function DiscoveryPage() {
  const { data, isPending, error } = useDiscoveryFeed();

  if (isPending) {
    return <FeedSkeleton />;
  }

  if (error) {
    return <ErrorMessage message={error.message} />;
  }

  return <Feed posts={data} />;
}
```

This is illustrative, not necessarily the exact current code. The generated hook currently returns `unknown` data, so it needs the agreed feed response type before the page can safely consume it.

## Query keys

The hook uses a query key such as `discoveryKeys.feed`. Query keys identify cached datasets. A feed that includes filters or a cursor should include the relevant parameters in its key so different requests do not incorrectly share cache entries.

The hook is a useful first vertical slice, but it proves only that the basic pattern is established. It does not mean the discovery feature is complete.

---

# 12. Route placeholders and reserved directories

## 12.1 `RoutePlaceholder`

The generated pages currently use placeholders to demonstrate that routes and layouts render. This is a deliberate scaffolding technique.

It allows the team to validate:

- Route matching.
- Layout nesting.
- Navigation.
- Authentication-state handling.
- Not-found behavior.
- Responsive shell structure.

A working placeholder is not a completed feature. A placeholder at `/messages`, for example, does not prove that messaging works.

As features are implemented, replace placeholders with real page compositions. The team can do this incrementally; every component does not need to exist before a page starts taking shape.

## 12.2 `.gitkeep`

Git does not track empty directories by themselves. `.gitkeep` is a conventional empty file used to preserve a directory in the repository.

It has no special behavior in Git.

Reserved directories such as `features/`, `components/media/`, or `hooks/` may be reasonable, but avoid creating many empty directories for hypothetical future needs. Add deeper structure when a real feature requires it.

---

# 13. End-to-end example: opening the discovery feed

Imagine a user opens `/discover`.

1. **Nginx** serves `index.html` and the required assets. The SPA fallback supports direct navigation to the route.
2. **`main.tsx`** mounts React and imports global styles.
3. **`App.tsx`** composes the providers and router.
4. **`QueryProvider`** makes TanStack Query available.
5. **`AuthProvider`** checks the current authentication state.
6. **React Router** matches `/discover` and renders `AppLayout`.
7. **`AppLayout`** renders shared navigation and its `<Outlet />`.
8. **`DiscoveryPage`** calls `useDiscoveryFeed()`.
9. **The hook** uses TanStack Query to manage request state and caching.
10. **`discoveryApi`** constructs the request.
11. **The Axios client** applies common configuration and authentication behavior.
12. **Django** validates the request, enforces permissions, executes business logic, and returns a response.
13. **The client/API module** normalizes the response according to the agreed contract.
14. **TanStack Query** updates the query state and cache.
15. **The page** displays skeletons, feed content, an empty state, or an error message.

This separation also gives developers places to investigate bugs:

- Incorrect API URL: environment configuration.
- Wrong endpoint or parameters: domain API module.
- Unexpected response shape: backend contract or API parsing.
- Incorrect loading behavior: hook/query state.
- Incorrect visual presentation: page and components.
- Broken direct route: Nginx SPA configuration or router setup.

The boundaries do not automatically make every bug easy to solve, but they provide a useful debugging map.

---

# 14. Architecture assessment

The structure is a sensible starting point. Still, distinguish between good design decisions, defaults that may need tuning, and scaffolding that is not yet complete.

| Area | Assessment | Reason |
|---|---|---|
| Feature-oriented organization | Good starting choice | Keeps related product behavior together as the app grows |
| Shared UI primitives | Good | Connects the Figma design system to reusable implementations |
| Separate API modules | Good | Isolates backend operations from presentation |
| Shared Axios client | Good | Centralizes transport configuration and error handling |
| TanStack Query | Good | Provides a common server-state model |
| Explicit auth status | Good | Represents the initial unknown state correctly |
| Separate development and production Dockerfiles | Good | Supports fast development and a lean production runtime |
| Nginx SPA fallback | Good | Supports direct navigation to client-side routes |
| Central design tokens | Good | Provides a bridge between Figma and frontend styles |
| `unknown` feed data | Temporary | Must be replaced with the agreed API type |
| Placeholder pages | Expected in a skeleton | Prove routing, not feature completion |
| `localStorage` token storage | Needs a deliberate security decision | Depends on the agreed authentication architecture |
| Inline unauthenticated placeholder | Likely temporary | Final route behavior needs product decisions |
| Empty reserved directories | Optional | Keep only where they serve a real organizational purpose |
| Backend response fallbacks | Verify | Useful during integration, but the long-term API contract should be consistent |

---

# 15. Important checks before the team builds on this foundation

## A. Agree on authentication with the Django team

Confirm whether the backend uses:

- Bearer tokens.
- Django session authentication with cookies and CSRF protection.
- An access-token/refresh-token flow.

This affects token storage, Axios configuration, CORS, cookies, token refresh, and sign-out behavior. Do not let the frontend and backend independently invent their authentication strategies.

## B. Verify the API contract

For the discovery feed first, agree on:

- Endpoint and HTTP method.
- Query parameters and pagination.
- Success response.
- Error response.
- Authentication and authorization requirements.

Then replace placeholder types such as `unknown` with types matching the actual contract.

## C. Verify the Docker workflows

Test the development and production paths from a clean checkout. Confirm HMR, environment-variable handling, production build success, direct route access, and `/healthz`.

## D. Verify the Figma-to-Tailwind mapping

Check that the tokens match Figma and that Tailwind utilities map to the expected colors, typography, spacing, radii, and responsive breakpoints. Confirm the component states and accessibility styles are covered too.

## E. Verify loading, empty, and error behavior

For the discovery feed, validate initial loading, successful results, empty results, failed requests, refetching, and pagination. Having shared components available does not guarantee each feature uses them correctly.

## F. Verify that API routing belongs to the intended infrastructure layer

The Nginx config does not proxy `/api/*`; the edge layer owns API routing. Make sure development and production both provide the expected routing path to Django, and that the configured API base URL is correct for each environment.

---

# 16. Recommended implementation sequence

Given that the Figma design system and component inventory already exist, a practical sequence is:

## Stage 1 — validate the foundation

Have the agent demonstrate that the generated structure works. Check routing, provider setup, API client behavior, token mapping, and Docker workflows before adding more abstractions.

## Stage 2 — implement the most reusable design-system primitives

Start with the components used throughout the app:

- Button and ButtonLink.
- Input.
- Avatar.
- Card.
- Icon.
- Typography conventions.
- Skeleton.
- Empty and error states.

Map variants and interaction states to Figma. You do not need every conceivable component before moving forward, but widely reused primitives should be reliable.

## Stage 3 — complete the application shell

Validate header, sidebar, mobile navigation, route nesting, and public/authenticated layouts at the intended screen sizes. Developers should be able to add a page without reinventing the shared shell.

## Stage 4 — implement one complete feature

The discovery feed is a useful first feature, provided its API contract is available. It exercises routing, layout, UI primitives, API integration, query caching, TypeScript models, loading/error handling, responsiveness, and pagination.

## Stage 5 — use the feature as a reference implementation

Document the conventions demonstrated by the finished feature:

- How a page calls a feature hook.
- How a hook calls an API module.
- Where feature-specific components belong.
- How types are defined.
- How loading and errors are represented.
- How responsive styles are implemented.
- What checks must pass before a feature is merged.

A complete, well-structured feature teaches the team more than a folder tree alone. The folder tree says where code belongs; the reference feature shows how the pieces work together.

---

# 17. Final takeaway

Think of the architecture as a set of **responsibility boundaries**, not merely a collection of directories.

- **Layouts** own shared page structure.
- **Pages** compose route-level screens.
- **Features** own product-specific behavior.
- **UI primitives** provide reusable visual building blocks.
- **Hooks** connect React components to stateful behavior and data.
- **API modules** describe backend operations.
- **The HTTP client** handles shared transport concerns.
- **Types** document the expected data contracts.
- **Providers** expose shared application capabilities.
- **Design tokens** connect Figma to implementation.
- **Docker and Nginx** establish repeatable development and production environments.

These boundaries mean developers do not have to make every decision from scratch when implementing a new feature. They should not need to independently configure Axios, invent API error formats, recreate buttons, or choose arbitrary colors.

The foundation should make the team's intended approach easy to follow while leaving room to adapt when real features reveal a better solution.

**The best next step is not to add more folders. It is to validate the foundation by implementing one real feature end to end, comparing it with Figma, and correcting any abstractions that prove awkward in practice.**
