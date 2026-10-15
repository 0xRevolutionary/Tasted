# Social Food App — Frontend Team Learning Roadmap

## Purpose

This roadmap lists the JavaScript, TypeScript, React, and frontend engineering concepts the team should understand to work confidently in the Social Food app repository.

The project uses React + TypeScript + Vite, React Router, Axios, TanStack Query, Tailwind CSS v4, Docker/Nginx, and a Django API. The goal is not to learn every feature of every tool; it is to understand the concepts that explain the current architecture and help the team build features consistently.

## 1. Priority overview

| Priority | Topics | Why |
|---|---|---|
| P0 — Essential | JavaScript, TypeScript, React components/hooks, async code | Used in nearly every feature |
| P0 — Essential | React Router, layouts, HTTP/API contracts, TanStack Query | Explains navigation and data flow |
| P0 — Essential | CSS layout, Tailwind v4, responsive design, design tokens | Turns Figma into working UI |
| P1 — Important | Forms, accessibility, error handling, testing, Git/code review | Makes features robust and maintainable |
| P2 — As needed | Advanced generics, performance optimization, Redux/Zustand, state machines, micro-frontends | Learn only when a real requirement justifies them |

**Recommended approach:** learn the fundamentals first, then study each library in the context of the actual project. Avoid starting with a generic course that spends weeks on topics the app does not use.

## 2. JavaScript fundamentals

### Variables, scope, and immutability
Learn `const`/`let`, block scope, object references, and the difference between preventing reassignment and preventing mutation. React state should generally be updated by creating new arrays/objects rather than mutating existing state.

```ts
const nextPosts = [...posts, newPost]; // new array
```

### Functions and callbacks
Learn function declarations, arrow functions, parameters, return values, callbacks, and closures. React event handlers and hooks use functions heavily. Pass a function to an event handler rather than calling it during render.

### Objects, arrays, and modern syntax
Know destructuring, spread/rest syntax, optional chaining (`?.`), nullish coalescing (`??`), template literals, and array methods such as `map`, `filter`, `find`, `some`, and `reduce`.

```tsx
{posts.map((post) => (
  <PostCard key={post.id} post={post} />
))}
```

Understand that `map` returns a new array and that React list keys should be stable and unique.

### Modules
Learn `export`/`import`, named versus default exports, relative imports, barrel files (`index.ts`), and circular dependencies. This explains how `app/`, `features/`, `services/`, `components/`, and `types/` communicate.

### Asynchronous JavaScript
Learn Promises, `async`/`await`, `try`/`catch`, rejected promises, and why network calls can fail or take time. Do not confuse `async` functions with a UI loading strategy: TanStack Query manages request state for server data in this project.

### Errors and debugging
Understand thrown errors, rethrowing, useful logging, and browser DevTools: Console, Network, Elements, and React DevTools. When a request fails, inspect its URL, status, and response before guessing.

**Readiness check:** each developer can explain `map` vs `filter`, update an array immutably, write an async function with error handling, and inspect a failed HTTP request.

## 3. TypeScript fundamentals

### Core types and strictness
Learn `string`, `number`, `boolean`, arrays, object types, inference, function signatures, optional properties, `null`/`undefined`, and strict mode.

### Type aliases, interfaces, and unions
Understand `type`, `interface`, literal types, union types, and discriminated unions. For example:

```ts
type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";
```

Finite unions help prevent invalid states represented by arbitrary strings.

### Domain and API types
Learn how to model a `Post`, `User`, `Restaurant`, feed response, pagination metadata, and error response. Types in `src/types/` should reflect the agreed Django contract, not assumptions. Replace placeholder types such as `unknown` only after the actual response shape is confirmed.

### Generics and narrowing
Understand generics well enough to read helpers like `requestData<T>`. Learn `unknown` vs `any`, type guards, and narrowing. A type assertion such as `response as Post` does not validate JSON at runtime; runtime validation or generated API types may be worthwhile later.

### Naming convention
This project uses `snake_case` in API/domain types to match Django. Keep it consistent unless the team deliberately converts responses to `camelCase` at the API boundary.

**Readiness check:** a developer can define a post response type, mark optional fields correctly, understand a generic, and explain why TypeScript does not validate network data at runtime.

## 4. React fundamentals

### Components and JSX
Learn function components, JSX expressions, conditional rendering, list rendering, and component composition. A component should describe UI from its props and current state.

### Props and composition
Learn typed props, callback props, children, optional props, and focused component responsibilities. A feature component such as `PostCard` can compose generic primitives such as `Avatar` and `Card`; it should not configure Axios itself.

### State and rendering
Learn `useState`, state setters, render cycles, state snapshots, functional state updates, derived values, and immutable updates. Use local React state for UI details such as open menus or selected tabs. Avoid duplicating server data in local state without a reason.

### Events and lists
Learn `onClick`, `onChange`, `onSubmit`, form behavior, and stable keys. Use a button for an action and a link for navigation.

### Hooks and Rules of Hooks
Understand:
- `useState`: local state.
- `useEffect`: synchronize with external systems.
- `useContext`: shared context.
- `useMemo`/`useCallback`: useful in specific cases, not required everywhere.
- Custom hooks: reusable React behavior.
- `useQuery`: server data through TanStack Query.

Call hooks only at the top level of a component or custom hook—not inside conditions, loops, or ordinary nested functions.

### Effects
Learn dependency arrays, cleanup, stale closures, and why effects may run more than once in development under `StrictMode`. `useEffect` is not the default place for every calculation or data request. Prefer TanStack Query for server fetching in this project.

### Context and providers
Understand provider/consumer relationships, when context is useful, and why provider order matters. This explains `AppProviders`, `QueryProvider`, and `AuthProvider`. Context is appropriate for shared capabilities such as auth state, but it is not automatically the best place for all server data.

### Forms
Learn controlled versus uncontrolled inputs, `value`/`onChange`, form submission, validation, field errors, and connecting labels to inputs. These concepts will be used in login, registration, search, post creation, and settings.

**Readiness check:** developers can build a typed component, render a keyed list, implement local state, explain effect dependencies, and choose between local state, context, and server-state tools.

## 5. React Router and the page/layout model

Learn URL paths, dynamic route parameters, nested routes, layout routes, `<Outlet />`, navigation links, active states, not-found routes, route errors, and direct navigation to nested URLs.

- A **route** maps a URL to a screen.
- A **navigation item** is a link the UI chooses to show. Not every route belongs in the sidebar or bottom navigation.
- A **layout** provides shared structure. `AppLayout` can render the header/navigation once and the active child page through `<Outlet />`.
- `RequireAuth` controls frontend UX; it does **not** secure the backend. Django must enforce permissions.
- Nginx needs an SPA fallback so refreshing `/post/123` returns the React app rather than a server 404.

**Exercise:** add a temporary route under the right layout, navigate to it, refresh it directly in production, and verify that an unknown route displays the not-found page.

## 6. Server state and TanStack Query

This is one of the most important library-specific topics.

### Server state vs local UI state
Server state is data owned by Django: posts, restaurant details, messages, and notifications. Local UI state is temporary interface state: an open dropdown or selected tab.

Use TanStack Query for server state and React state for simple local interactions. Use the existing auth context for the shared auth state. Do not add Redux/Zustand just because the app has many pages; first identify a problem the current model cannot handle cleanly.

### `useQuery` and query keys
Learn query functions, query keys, `data`, pending/loading states, errors, stale time, cache garbage collection, retries, refetching, invalidation, and pagination/infinite queries when required.

A query key identifies a cached dataset. If feed results depend on filters, sort order, or cursor, include those inputs in the key so distinct requests do not share the same cache entry accidentally.

### Mutations
Learn mutations for creating posts, following users, saving restaurants, sending messages, and marking notifications as read. Handle pending/success/error states and invalidate or update related queries. Learn optimistic updates later, once rollback and failure handling are understood.

**Exercise:** implement the discovery feed with a real response type, query key, query function, loading/error/empty/success states, and pagination if the backend supports it.

## 7. HTTP, Axios, and Django API contracts

### HTTP fundamentals
Learn GET/POST/PUT/PATCH/DELETE, URL paths, query parameters, headers, JSON bodies, status codes (200/201, 204, 400, 401, 403, 404, 409, and 500), CORS, timeouts, network failures, and why retrying a mutation can be dangerous.

### Axios
Understand instances, `baseURL`, request configuration, interceptors, error objects, and `withCredentials`. In this repository, `client.ts` owns shared HTTP behavior; domain API modules should use it rather than creating unrelated Axios instances.

### Contract with Django
For every endpoint, agree on:
- HTTP method and URL.
- Query parameters and pagination.
- Request body.
- Success response shape.
- Error response shape.
- Authentication and authorization rules.

The frontend types should reflect the real contract. The existence of an API module does not prove that its endpoint is implemented or verified.

### Authentication and security
Understand bearer tokens, cookies/sessions, access and refresh tokens, CSRF, CORS, XSS, authentication vs authorization, and browser-accessible token storage. The current client uses `localStorage` through a token abstraction and attaches bearer tokens. Confirm this matches Django's strategy before building the complete flow. `localStorage` tokens are accessible to page JavaScript; HTTP-only cookies have different CSRF/configuration considerations.

### Error handling
Distinguish a failed request, empty results, 404, permission denial, and unexpected rendering errors. The UI should communicate them differently and should not expose internal stack traces or secrets.

**Exercise:** trace `useDiscoveryFeed` → `discoveryApi` → `client.ts` → Django, and identify where URL construction, auth, response parsing, caching, and UI state are handled.

## 8. CSS, Tailwind v4, and Figma

### CSS fundamentals
Learn the box model, display types, Flexbox, Grid, positioning/stacking, sizing, overflow, typography, inheritance/specificity, pseudo-classes, and media queries.

### Flexbox, Grid, and masonry
Use Flexbox for one-dimensional alignment (e.g. header rows) and Grid for two-dimensional layouts (e.g. sidebar/content). A CSS `columns`-based masonry layout flows content vertically within columns, unlike a conventional row-based grid; choose based on desired visual ordering and responsive behavior.

### Tailwind utilities
Learn utility-first styling, responsive prefixes (`sm:`, `md:`, `lg:`), state variants (`hover:`, `focus-visible:`, `disabled:`), conditional classes, and when a reusable component is preferable to repeating long class strings.

```tsx
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {/* cards */}
</div>
```

Read this as one column by default, two at the configured small breakpoint, and three at the configured large breakpoint. This project's Tailwind v4 theme defines its breakpoints, so verify them rather than assuming defaults.

### Design tokens
Understand CSS variables (`--ds-*`), `var(...)`, raw versus semantic tokens, and how the token files map to Tailwind utilities. Use agreed Figma tokens instead of inventing values for each page. If a token is missing, add it deliberately to the design-system mapping.

### Responsive design and accessibility
Learn mobile-first layouts, breakpoints, fluid sizing, content wrapping, image aspect ratios, touch targets, semantic HTML, keyboard navigation, visible focus, alt text, accessible names for icon-only buttons, contrast, reduced motion, and accessible form errors.

**Exercise:** implement one Figma component with its default, hover, focus, disabled, loading, and responsive states, using tokens and semantic HTML.

## 9. Component boundaries and repository architecture

Understand why the project separates `components/`, `features/`, `pages/`, `services/`, `types/`, and `app/`.

| Layer | Responsibility |
|---|---|
| `app/` | Providers, router, shared layouts |
| `pages/` | Route-level screen composition |
| `features/` | Product-specific behavior, hooks, and components |
| `components/ui/` | Generic visual/interaction primitives |
| `services/api/` | Domain API operations and shared HTTP client |
| `types/` | Domain and transport contracts |
| `styles/` | Tokens, global styles, Tailwind mapping |

A generic `Avatar` belongs in `components/ui/`; a post-specific `PostCard` belongs in a posts feature; `DiscoveryPage` composes the route-level screen.

A good layer has one main responsibility:
- Page: compose the screen.
- Feature hook: coordinate feature data and React behavior.
- Domain API module: define backend operations.
- Shared HTTP client: handle transport concerns.
- UI primitive: reusable presentation and interaction.

Avoid overengineering. Not every component needs a hook, service, context, and dedicated directory. Create abstractions when they clarify a boundary, remove duplication, or improve testability.

## 10. Testing, Git, and debugging

### Testing
Understand:
- Unit tests: isolated functions/logic.
- Component tests: rendering and interactions.
- Integration tests: multiple pieces working together.
- End-to-end tests: full browser workflows.

Start with high-value cases: API response/error parsing, route guard states, shared primitive semantics, discovery loading/empty/success/error states, and critical login/post flows. Use the team's chosen testing stack rather than adding tools casually.

### Git and collaboration
Learn branches, pull requests, small reviewable commits, merge conflicts, reviewing diffs, and keeping lockfiles in sync. Never commit secrets or local environment files.

### Quality checks
Understand the distinct roles of ESLint, Prettier, TypeScript checks, tests, and the production build. One does not replace the others.

### Debugging sequence
1. Reproduce the issue.
2. Check the browser console.
3. Inspect the Network panel and request/response.
4. Confirm the route and component rendered.
5. Check query state and query key.
6. Compare response data with the TypeScript type.
7. Inspect CSS/layout in DevTools.
8. Add or update a regression test where useful.

## 11. Topics to defer

Understand these concepts at a high level, but do not prioritize them until a real need appears:

- Redux or Zustand.
- Advanced `useMemo`/`useCallback` optimization.
- Complex state-machine libraries.
- Micro-frontends.
- Advanced React concurrency features.
- Custom caching infrastructure.
- Optimistic updates for every mutation.
- Highly abstract generic component systems.
- Performance tuning without measurements.
- Additional libraries for problems the current stack already solves.

## 12. Suggested four-week learning plan

Adjust the pace based on the team's experience.

### Week 1 — JavaScript and TypeScript
**Study:** functions, objects/arrays, modules, async/await, error handling, types, unions, generics, narrowing.

**Apply:** read `src/types/`, inspect one API module, write a typed transformation for a list of posts, and compare a real Django response to its type.

**Checkpoint:** developers can read and modify existing TypeScript without relying on `any` or unexplained assertions.

### Week 2 — React and routing
**Study:** components, props, state, events, keys, hooks, effects, context, forms, nested routes, layouts, `<Outlet />`.

**Apply:** trace `App.tsx`, `AppProviders.tsx`, `AppRouter.tsx`, `routes.tsx`, and `AppLayout`; create a small typed component and a temporary route.

**Checkpoint:** developers can explain how a URL becomes a page and how state changes affect rendering.

### Week 3 — API integration and server state
**Study:** HTTP, Axios, API contracts, errors, auth basics, TanStack Query, query keys, mutations, invalidation.

**Apply:** trace `useDiscoveryFeed` through `discoveryApi` and `client.ts`; agree on the backend contract; replace `unknown` with the correct type; implement all request states.

**Checkpoint:** developers can diagnose whether a failure is in the UI, query layer, HTTP client, network, or backend.

### Week 4 — Design system and quality
**Study:** Flexbox/Grid, CSS variables, Tailwind v4, responsive design, accessibility, tests, lint/build workflow.

**Apply:** implement a Figma component with its interaction states, then complete the responsive discovery feed and test its key states.

**Checkpoint:** developers can implement a Figma screen using the shared tokens and components instead of bypassing them.

## 13. First vertical slice: discovery feed

The discovery feed is a good learning project because it exercises most of the architecture without requiring every feature to be complete.

- [ ] Confirm the Django endpoint and response contract.
- [ ] Define feed/post response types.
- [ ] Verify the domain API operation.
- [ ] Add a query key containing relevant filters/cursor inputs.
- [ ] Implement the feature hook with TanStack Query.
- [ ] Build/refine required generic primitives.
- [ ] Build feature-specific post card/feed components.
- [ ] Compose the discovery page.
- [ ] Implement loading, error, empty, and success states.
- [ ] Add pagination if supported.
- [ ] Match Figma spacing, typography, color, and responsive behavior.
- [ ] Check keyboard accessibility and semantics.
- [ ] Test API and component states.
- [ ] Verify direct navigation and production behavior.

Use the completed feed as the reference implementation for posts, restaurants, messaging, and notifications.

## 14. Team readiness checklist

### JavaScript and TypeScript
- [ ] I understand functions, callbacks, arrays, objects, modules, and async/await.
- [ ] I can define API response types and handle optional fields.
- [ ] I understand `unknown` vs `any` and runtime validation.

### React and routing
- [ ] I can explain props, state, rendering, and immutable updates.
- [ ] I can build a typed component and render a keyed list.
- [ ] I understand the Rules of Hooks and when effects are appropriate.
- [ ] I can trace a route through a layout to its page.
- [ ] I understand why frontend route guards do not secure Django endpoints.

### Data and styling
- [ ] I can trace a request from feature hook to Django.
- [ ] I understand query keys, cache state, and invalidation.
- [ ] I can inspect a request in DevTools and compare its response with the contract.
- [ ] I understand Flexbox/Grid, responsive variants, tokens, and Tailwind mapping.
- [ ] I use semantic controls, labels, and visible focus states.

### Team quality
- [ ] I can run lint, type-check, tests, and production build.
- [ ] I can explain how the SPA fallback supports direct route access.
- [ ] I can review a feature for loading, empty, error, success, and accessibility states.

## 15. Recommended official resources

Read the relevant sections of the documentation for the versions installed in the repository.

- JavaScript — [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- TypeScript — [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- React — [React Learn](https://react.dev/learn)
- React Router — [React Router Documentation](https://reactrouter.com/)
- TanStack Query — [TanStack Query Documentation](https://tanstack.com/query/latest/docs/framework/react/overview)
- Axios — [Axios Documentation](https://axios-http.com/docs/intro)
- Tailwind CSS — [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- Accessibility — [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- HTTP — [MDN HTTP Overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)
- Browser debugging — [Chrome DevTools Documentation](https://developer.chrome.com/docs/devtools/)

## Final recommendation

Prioritize understanding over memorizing APIs. Every developer should be able to explain the path from **a route, to a page, to a feature hook, to a domain API module, through the shared HTTP client, and back to the UI**.

If the team can build and explain one complete discovery-feed feature using the existing structure, it will have learned most of the concepts needed to extend the rest of the Social Food frontend consistently.
