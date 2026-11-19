# Search Page Frontend Pipeline

> **Status:** Implemented
>
> **Branch:** `feature/frontend/search-controls`
>
> **Owner:** Discovery frontend

This document describes the full frontend pipeline for the Search page: the
Discovery API contract, the data flow from the URL to the rendered cards, the
component structure, the runtime configuration, and the verification performed.

---

## 1. Scope

The Search page provides a single search bar with content-type filtering,
type-specific sorting, and pagination. Results are fetched from the Discovery
service and rendered in three sections:

1. **Users**
2. **Posts**
3. **Menu items**

The default “All” view shows all three sections. Selecting a type filters the
results to that section and enables type-specific sorting and pagination. The
page is mobile-first and uses the existing design-system primitives.

The discovery feed is **not** part of this pipeline. Feed ownership has moved out
of the Discovery service, so the old feed page, hook and API module were removed.

---

## 2. Architecture

The frontend follows the existing API boundary:

```text
SearchPage
    ↓
useSearchState / useSearch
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
useSearchState debounces input by 300 ms
        ↓
?q=<query> is written to the URL (replace, not push)
        ↓
Type, ordering and page are read from the same URL
        ↓
useSearch derives a React Query key from q, type, ordering and page
        ↓
searchApi.search({ q, type, ordering, page, page_size: type === 'all' ? 5 : 15 })
        ↓
Axios client adds base URL, auth token and error normalisation
        ↓
Discovery returns grouped results
        ↓
SearchResults renders Users → Posts → Menu items
```

The URL is the committed query source. This keeps
`/search?q=ramen&type=posts&ordering=highest_rated&page=2` shareable,
refresh-safe, and usable with browser navigation.

Changing the query, type or ordering resets the page to 1.

---

## 3. Discovery API contract

### Endpoint

```text
GET /api/search/?q=<query>&type=all&page_size=5
```

Optional parameters:

- `type` — `all`, `posts`, `users`, `menu_items`
- `ordering` — type-specific ordering (see below)
- `page` — positive integer, defaults to 1
- `page_size` — positive integer; 5 for the All preview, 15 for a filtered view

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
        "page_size": 5,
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

Every result section has its own pagination object. The All view displays up to 5
items per section; a filtered view displays up to 15 items per page and uses the
selected section's pagination controls. Section headers show
`Showing X of Y results`, where `X` is the number of cards currently rendered and
`Y` is the backend's total matching count.

### Supported orderings

| Type         | Orderings                                                       |
| ------------ | --------------------------------------------------------------- |
| `posts`      | `newest` (default), `oldest`, `highest_rated`, `lowest_rated`   |
| `users`      | `username` (default), `newest`, `oldest`                        |
| `menu_items` | `name` (default), `price_low`, `price_high`, `newest`, `oldest` |

The backend also accepts the per-type parameters `posts_ordering`,
`users_ordering` and `menu_items_ordering`. The frontend uses the generic
`ordering` parameter because it only orders one type at a time.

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
- Accepts `type`, `ordering`, `page` and `page_size`.
- Uses `page_size=5` for the All preview and `page_size=15` for filtered views.
- Trims the query before sending.
- Returns `response.data` directly because the endpoint is bare.
- Forwards an optional `AbortSignal` so React Query can cancel stale requests.

Exported `searchApi` and `SearchParams` from
`frontend/src/services/api/index.ts`.

### Step 3 — Hooks and URL state

Added:

- `frontend/src/hooks/useDebouncedValue.ts` — generic 300 ms debounce.
- `frontend/src/features/search/hooks/useSearchState.ts` — synchronises input,
  `?q=`, `?type=`, `?ordering=` and `?page=`.
- `frontend/src/features/search/hooks/useSearch.ts` — React Query hook with
  `enabled: query.trim().length > 0`.

The query key is:

```ts
['search', 'query', { q, type, ordering, page }];
```

Whitespace-only queries never reach the API. Changing the type or ordering
removes the page parameter; changing the query also resets to page 1.

### Step 4 — Result components

Added under `frontend/src/features/search/components/`:

| Component               | Purpose                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| `SearchBar`             | Presentational search input with icon and clear button                                                     |
| `SearchTypeFilter`      | All / Users / Posts / Menu items filter chips                                                              |
| `SearchSortSelect`      | Type-specific ordering select                                                                              |
| `SearchPagination`      | Previous / next controls and page indicator                                                                |
| `SearchSection`         | Titled result group with optional total count and action slot                                              |
| `UserSearchCard`        | Avatar, username, role, bio, followers and cuisine chips; links to the profile                             |
| `PostSearchCard`        | Compact post result with media, author, caption, restaurant/menu names, date and rating; links to the post |
| `MenuItemSearchCard`    | Media, name, description, category, price and availability; links to the restaurant when available         |
| `SearchResults`         | Renders the selected sections, with “See all” actions in the All view                                      |
| `SearchResultsSkeleton` | Loading placeholders matching the visible section count                                                    |

A compact `PostSearchCard` was added instead of reusing the social `PostCard`.
The social card includes like, comment, follow and order interactions that the
search result payload does not support; reusing it would show misleading counts
and actions.

### Step 5 — Search page

Rewrote `frontend/src/pages/discovery/SearchPage.tsx`.

The page renders:

- Header and search input
- Content-type filter chips
- Type-specific sort select when a single type is selected
- Idle prompt when there is no query
- Skeleton while the first page is loading
- Error message with retry
- Global empty state when the requested results are empty
- Result cards for the selected type, or all three sections in the All view
- Previous / next pagination for a filtered type

In the All view, each section exposes a “See all” action that switches to that
type and resets ordering and pagination. Empty sections are omitted.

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
├── SearchTypeFilter
├── SearchSortSelect            (filtered views only)
├── EmptyState                  (idle / no results)
├── SearchResultsSkeleton       (loading)
├── ErrorMessage                (error + retry)
├── SearchResults
│   ├── SearchSection "Users"
│   │   └── UserSearchCard
│   ├── SearchSection "Posts"
│   │   └── PostSearchCard
│   └── SearchSection "Menu items"
│       └── MenuItemSearchCard
└── SearchPagination            (filtered views with more than one page)
```

---

## 6. Files

### Added

```text
frontend/src/types/search.ts
frontend/src/services/api/search.ts
frontend/src/hooks/useDebouncedValue.ts
frontend/src/features/search/index.ts
frontend/src/features/search/constants.ts
frontend/src/features/search/hooks/useSearch.ts
frontend/src/features/search/hooks/useSearchState.ts
frontend/src/features/search/utils/format.ts
frontend/src/features/search/components/SearchBar.tsx
frontend/src/features/search/components/SearchTypeFilter.tsx
frontend/src/features/search/components/SearchSortSelect.tsx
frontend/src/features/search/components/SearchPagination.tsx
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
frontend/src/features/search/hooks/useSearchQuery.ts
frontend/src/pages/discovery/DiscoveryPage.tsx
```

---

## 7. UI states

| State                       | Behaviour                                                         |
| --------------------------- | ----------------------------------------------------------------- |
| Idle                        | Search bar, type filters and “Start searching” prompt; no request |
| Loading                     | Skeleton matching the visible section count                       |
| All view with results       | Users, posts and menu items sections with “See all” actions       |
| Filtered view with results  | One section with type-specific sorting and pagination             |
| Filtered view, partial page | Page controls show current page and enable previous/next          |
| Success with no results     | Single empty state including the query                            |
| Error                       | `ErrorMessage` with the API message and a retry action            |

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

- Result counters now use `Showing X of Y results` instead of only the total.
- Post and menu-item images now fall back to a placeholder icon when the image
  URL fails to load.
- Follower counts now use `1 follower` / `N followers`.

The page was re-checked at desktop (`1366 × 2200`) and mobile (`390 × 1200`) sizes.

---

## 9. Routing and runtime

- Route: `/search`
- Supported URL parameters: `q`, `type`, `ordering`, `page`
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
✓ 2204 modules transformed.
✓ built in 427ms
```

Targeted Prettier check passed for all changed and new frontend files:

```text
All matched files use Prettier code style!
```

`git diff --check` passed with no whitespace errors.

### Runtime checks

Discovery was seeded and synced, then queried through nginx:

```text
GET https://localhost:8443/api/search/?q=s&type=all&page_size=5
→ posts: 2, users: 1, menu_items: 1
```

```text
GET https://localhost:8443/api/search/?q=w&type=all&page_size=5
→ posts: 1, users: 2, menu_items: 0
```

The search route itself responded successfully:

```text
GET https://localhost:8443/search?q=ramen → 200
```

Headless Firefox checks confirmed:

- All view renders the three result sections and “See all” actions.
- All view limits each section to 5 cards; with the demo dataset it shows
  `Showing 5 of 6 results` for users and `Showing 5 of 60 results` for posts.
- Users filter shows only users and the Username sort select.
- Posts filter shows up to 15 cards per page and reports
  `Showing 15 of 60 results` with `Page 1 of 4`.
- Posts filter with `ordering=highest_rated` orders posts by rating.
- Posts filter with `page=2` shows `Page 2 of 4` with Previous and Next enabled.
- Page 4 shows `Page 4 of 4` with Next disabled.
- Desktop (`1366 × 2200`) and mobile (`390 × 1200`) layouts render correctly.

### Not runnable

`npm run lint` cannot run because the repository has no `eslint.config.*` file.
This is a pre-existing project configuration gap, not a search implementation
failure.

### Demo data

The deterministic test dataset used for sorting, filtering and pagination checks
is documented in
[docs/engineering/testing/search-demo-data.md](../engineering/testing/search-demo-data.md).

---

## 11. Known limitations and follow-ups

1. **No pagination in the All view.** It shows up to 5 items per section and
   relies on “See all” to reach the filtered, paginated view.
2. **No global sort in the All view.** Sorting is type-specific because only
   `newest` and `oldest` are valid for every entity type.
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
