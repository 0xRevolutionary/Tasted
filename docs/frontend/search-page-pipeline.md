# Search Page Frontend Pipeline

> **Status:** Implemented
>
> **Branch:** `feature/frontend/searchPage`
>
> **Owner:** Discovery frontend

This document describes the full frontend pipeline for the Search page: the
Discovery API contract, the data flow from the URL to the rendered cards, the
component structure, the runtime configuration, and the verification performed.

---

## 1. Scope

The Search page provides a single search bar. After a query is entered, results
are fetched from the Discovery service and rendered in three sections:

1. **Users**
2. **Posts**
3. **Menu items**

There are no tabs, filters, or sorting controls in this version. The page is
mobile-first and uses the existing design-system primitives.

The discovery feed is **not** part of this pipeline. Feed ownership has moved out
of the Discovery service, so the old feed page, hook and API module were removed.

---

## 2. Architecture

The frontend follows the existing API boundary:

```text
SearchPage
    ↓
useSearchQuery / useSearch
    ↓
searchApi
    ↓
apiClient
    ↓
GET /api/search/
    ↓
Discovery service
```

The search page never performs HTTP directly. Card components are
presentational and receive already-fetched result objects.

### Search request lifecycle

```text
User types in SearchBar
        ↓
useSearchQuery debounces input by 300 ms
        ↓
?q=<query> is written to the URL (replace, not push)
        ↓
useSearch derives a React Query key from the URL query
        ↓
searchApi.search({ q, type: 'all', page: 1, page_size: 20 })
        ↓
Axios client adds base URL, auth token and error normalisation
        ↓
Discovery returns grouped results
        ↓
SearchResults renders Users → Posts → Menu items
```

The URL is the committed query source. This keeps `/search?q=ramen` shareable,
refresh-safe, and usable with browser navigation.

---

## 3. Discovery API contract

### Endpoint

```text
GET /api/search/?q=<query>&type=all&page_size=20
```

### Supported types

- `posts`
- `users`
- `menu_items`

Restaurants are not currently indexed by Discovery. Requesting
`type=restaurants` returns `400`, so the page does not expose a Restaurants
section.

### Response shape

The endpoint returns a **bare payload**, not the documented `{ data, meta }`
envelope:

```json
{
  "query": "ramen",
  "types": ["posts", "users", "menu_items"],
  "results": {
    "posts": {
      "items": [],
      "pagination": {
        "page": 1,
        "page_size": 20,
        "total_items": 0,
        "total_pages": 1,
        "has_next": false,
        "has_previous": false
      }
    },
    "users": {},
    "menu_items": {}
  }
}
```

Every result section has its own pagination object. The current UI displays the
first page of each section.

### Nullable fields

- `posts[].rating` may be `null`.
- `posts[].menu_item_id` may be `null`.
- `menu_items[].restaurant_id` may be `null`.
- `menu_items[].price` may be `null` and is serialised as a string because DRF
  uses `DecimalField`.

---

## 4. Implementation

### Step 0 — Discovery ownership cleanup

The feed is no longer owned by Discovery.

- Deleted `frontend/src/services/api/discovery.ts`.
- Removed the Discovery feed page and `useDiscoveryFeed` hook.
- Replaced the `/discover` route target with a neutral
  `frontend/src/pages/feed/FeedPage.tsx` placeholder so primary navigation keeps
  working until the feed owner publishes its page.
- Updated architecture documentation:
  - removed `/api/discovery/feed` and recommendation endpoints from
    `docs/engineering/architecture/communication.md`
  - removed `/api/discovery/*` from the nginx routing contract
  - replaced “discovery feeds” with “feed read models” in the data-ownership
    examples
- Updated `frontend/.env.example` to reference `/api/search/*` instead of
  `/api/discovery/*`.

### Step 1 — Search types

Added `frontend/src/types/search.ts` and re-exported it from
`frontend/src/types/index.ts`.

Types:

- `SearchEntityType`
- `SearchType`
- `SearchPagination`
- `SearchUser`
- `SearchPost`
- `SearchMenuItem`
- `SearchResultSection<T>`
- `SearchResponse`

The types mirror the backend contract as-is: snake_case field names, nullable
values, and optional result sections.

### Step 2 — Search API module

Added `frontend/src/services/api/search.ts`.

- Calls `/api/search/`.
- Defaults to `type=all`, `page=1`, `page_size=20`.
- Trims the query before sending.
- Returns `response.data` directly because the endpoint is bare.
- Forwards an optional `AbortSignal` so React Query can cancel stale requests.

Exported `searchApi` and `SearchParams` from
`frontend/src/services/api/index.ts`.

### Step 3 — Hooks and URL state

Added:

- `frontend/src/hooks/useDebouncedValue.ts` — generic 300 ms debounce.
- `frontend/src/features/search/hooks/useSearchQuery.ts` — synchronises input,
  debounced input and `?q=`.
- `frontend/src/features/search/hooks/useSearch.ts` — React Query hook with
  `enabled: query.trim().length > 0`.

The query key is:

```ts
['search', 'query', normalizedQuery];
```

Whitespace-only queries never reach the API.

### Step 4 — Result components

Added under `frontend/src/features/search/components/`:

| Component               | Purpose                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| `SearchBar`             | Presentational search input with icon and clear button                                                     |
| `SearchSection`         | Titled result group with optional total count                                                              |
| `UserSearchCard`        | Avatar, username, role, bio, followers and cuisine chips; links to the profile                             |
| `PostSearchCard`        | Compact post result with media, author, caption, restaurant/menu names, date and rating; links to the post |
| `MenuItemSearchCard`    | Media, name, description, category, price and availability; links to the restaurant when available         |
| `SearchResults`         | Renders the three sections in Users → Posts → Menu items order                                             |
| `SearchResultsSkeleton` | Loading placeholders matching the three-section layout                                                     |

A compact `PostSearchCard` was added instead of reusing the social `PostCard`.
The social card includes like, comment, follow and order interactions that the
search result payload does not support; reusing it would show misleading counts
and actions.

### Step 5 — Search page

Rewrote `frontend/src/pages/discovery/SearchPage.tsx`.

The page renders:

- Header and search input
- Idle prompt when there is no query
- Skeleton while the first page is loading
- Error message with retry
- Global empty state when all three sections are empty
- Grouped result cards when data exists

Empty sections are omitted. If all three sections are empty, the page shows one
empty state with the current query.

### Step 6 — Development proxy

Added `/api/search` to `frontend/vite.config.ts`:

```ts
'/api/search': {
  target: 'http://discovery-service:11000',
  changeOrigin: true,
},
```

Production already routes `/api/search/` through nginx to the Discovery service.

### Step 7 — Unrelated typecheck unblockers

The repository had four pre-existing type errors unrelated to search. They were
fixed so the complete frontend project could be typechecked and built:

- Added `userKeys.friends` in `useUserProfile.ts` (used by `useFriends`).
- Added `updateUser` to `AuthContextValue` and `AuthProvider`.
- Fixed `readErrorDetail` returning `undefined` where `null` was expected.
- Added `details?: unknown` to `ApiErrorDetail`.

---

## 5. Component tree

```text
SearchPage
├── SearchBar
├── EmptyState                  (idle / no results)
├── SearchResultsSkeleton       (loading)
├── ErrorMessage                (error + retry)
└── SearchResults
    ├── SearchSection "Users"
    │   └── UserSearchCard
    ├── SearchSection "Posts"
    │   └── PostSearchCard
    └── SearchSection "Menu items"
        └── MenuItemSearchCard
```

---

## 6. Files

### Added

```text
frontend/src/types/search.ts
frontend/src/services/api/search.ts
frontend/src/hooks/useDebouncedValue.ts
frontend/src/features/search/index.ts
frontend/src/features/search/hooks/useSearch.ts
frontend/src/features/search/hooks/useSearchQuery.ts
frontend/src/features/search/utils/format.ts
frontend/src/features/search/components/SearchBar.tsx
frontend/src/features/search/components/SearchSection.tsx
frontend/src/features/search/components/UserSearchCard.tsx
frontend/src/features/search/components/PostSearchCard.tsx
frontend/src/features/search/components/MenuItemSearchCard.tsx
frontend/src/features/search/components/SearchResults.tsx
frontend/src/features/search/components/SearchResultsSkeleton.tsx
frontend/src/pages/feed/FeedPage.tsx
```

### Modified

```text
frontend/src/types/index.ts
frontend/src/types/api.ts
frontend/src/services/api/index.ts
frontend/src/services/api/client.ts
frontend/src/app/router/routes.tsx
frontend/src/app/providers/AuthProvider.tsx
frontend/src/features/users/hooks/useUserProfile.ts
frontend/src/pages/discovery/SearchPage.tsx
frontend/vite.config.ts
frontend/.env.example
docs/engineering/architecture/communication.md
docs/engineering/architecture/data-ownership.md
docs/engineering/architecture/nginx-reverse-proxy.md
```

### Deleted

```text
frontend/src/services/api/discovery.ts
frontend/src/features/discovery/hooks/useDiscoveryFeed.ts
frontend/src/pages/discovery/DiscoveryPage.tsx
```

---

## 7. UI states

| State                        | Behaviour                                              |
| ---------------------------- | ------------------------------------------------------ |
| Idle                         | Search bar plus “Start searching” prompt; no request   |
| Loading                      | Three-section skeleton                                 |
| Success with results         | Users, posts and menu items sections                   |
| Success with partial results | Empty sections are hidden                              |
| Success with no results      | Single empty state including the query                 |
| Error                        | `ErrorMessage` with the API message and a retry action |

---

## 8. Rendering investigation and fix

The first browser render exposed a collapsed content column: the search page was
only about 90 px wide even though the layout shell was full width.

**Cause:** the page used `max-w-3xl`. This project defines both a container scale
(`--container-3xl: 48rem`) and a spacing scale (`--spacing-3xl: 2.5rem`) in the
Tailwind theme. Tailwind resolved `max-w-3xl` against the spacing token, producing
a `max-width` of roughly 40 px instead of 48 rem.

**Fix:** the search page now uses the same explicit value pattern as the
application shell:

```tsx
<div className="mx-auto flex w-full max-w-[48rem] flex-col gap-6">
```

Follow-up checks also fixed two card details found during browser verification:

- Result counters now use `1 result` / `N results` instead of always plural.
- Post and menu-item images now fall back to a placeholder icon when the image
  URL fails to load.
- Follower counts now use `1 follower` / `N followers`.

The page was re-checked at desktop (`1366 × 2200`) and mobile (`390 × 1200`) sizes.

---

## 9. Routing and runtime

- Route: `/search`
- Layout: `AppLayout`
- Public access: yes, the route is not behind `RequireAuth`, matching the product
  rule that guests can search public content.
- Production API path: `/api/search/` via nginx → `discovery-service:11000`
- Development API path: Vite proxy → `http://discovery-service:11000`

The temporary `/discover` route now renders the neutral `FeedPage` placeholder.

---

## 10. Verification

Verification was run inside the running `tasted-frontend-1` container because the
host Node installation is missing `libsimdjson.so.34`.

### Passed

```text
npm run typecheck
```

```text
npm run build
```

Production build completed successfully:

```text
✓ 2200 modules transformed.
✓ built in 431ms
```

Targeted Prettier check passed for all changed and new frontend files:

```text
All matched files use Prettier code style!
```

`git diff --check` passed with no whitespace errors.

### Runtime checks

Discovery was seeded and synced, then queried through nginx:

```text
GET https://localhost:8443/api/search/?q=s&type=all&page_size=20
→ posts: 2, users: 1, menu_items: 1
```

```text
GET https://localhost:8443/api/search/?q=w&type=all&page_size=20
→ posts: 1, users: 2, menu_items: 0
```

The search route itself responded successfully:

```text
GET https://localhost:8443/search?q=ramen → 200
```

Headless Firefox checks confirmed the grouped sections and cards render at both
desktop (`1366 × 2200`) and mobile (`390 × 1200`) viewport sizes.

### Not runnable

`npm run lint` cannot run because the repository has no `eslint.config.*` file.
This is a pre-existing project configuration gap, not a search implementation
failure.

---

## 11. Known limitations and follow-ups

1. **No pagination UI.** Each section shows the first 20 matches. The API already
   returns `has_next` and `total_items`, so per-section “Show more” can be added
   later.
2. **No filters or sorting.** The backend supports orderings, but the product
   request for this version was a simple search bar with grouped results.
3. **No Restaurants section.** Discovery does not index restaurants yet.
4. **No menu-item detail route.** Menu-item cards link to their restaurant when
   `restaurant_id` is available.
5. **No component tests.** The project has no React component-test setup yet.
   Typecheck, production build and live API checks were used instead.
6. **Image URLs are rendered as returned.** If a result URL points at the upload
   container hostname rather than `/media/`, it may need the existing
   `toPublicMediaUrl` treatment in a follow-up.
7. **Feed placeholder.** `/discover` is intentionally a neutral placeholder until
   the feed’s new owner publishes its page.
