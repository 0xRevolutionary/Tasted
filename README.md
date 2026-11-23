*This project has been created as part of the 42 curriculum by yhossni, mteltipr03, xtreme0, 0xg1ich, amroabd11.*

# Tasted

## Description

**Tasted** is a social food discovery and ordering platform. It combines a
creator-style food feed with restaurant menus and a direct ordering flow:

- food lovers share dishes they ate (photo, caption, rating, restaurant and menu
  item), follow other users, chat in real time, and order the linked dish;
- restaurant accounts publish their restaurant and menu, manage availability,
  and handle incoming orders;
- everyone can search across people, posts, dishes and restaurants;
- an optional nutrition tracker lets users log meals and weight goals.

The project is built as a set of cooperating Django services behind a single
React frontend and an nginx gateway. It is deployed with Docker Compose and is
served over HTTPS.

### Key features

- Email/password registration and login with JWT access and refresh tokens.
- Food-lover and food-business account types.
- Editable profiles, avatar upload, cuisine/language/price preferences.
- Posts with photo, caption, rating, restaurant and optional menu item.
- Likes and comments with optimistic frontend updates.
- Mutual-follow friends list and online/offline presence.
- Real-time one-to-one chat over WebSockets, with history and reconnection.
- Restaurant and menu management for business accounts.
- Order placement and order history for customers; order management for
  restaurants.
- Cross-entity search (users, posts, menu items) with filtering, sorting and
  pagination, backed by a dedicated Discovery service.
- API-key-protected public API with documentation and rate limiting.
- Nutrition/health tracker (extra feature; not claimed as a module).
- Privacy Policy and Terms of Service pages.

---

## Instructions

### Prerequisites

- **Docker Engine 24+** with the Compose v2 plugin.
- **Git**.
- Free host ports `8080` (HTTP) and `8443` (HTTPS).
- Optional, for local checks outside Docker:
  - Node.js **22.12+** and npm 10+ (frontend);
  - Python **3.12+** (backend tests).

### 1. Clone the repository

```bash
git clone git@github.com:Sfeso13/trans.git
cd trans
```

### 2. Create the local environment file

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder secrets, especially:

- `POSTGRES_PASSWORD`
- `USER_MANAGEMENT_PASSWORD`
- `RESTO_MANAGEMENT_PASSWORD`
- `SOCIAL_MANAGEMENT_PASSWORD`
- `DISCOVERY_MANAGEMENT_PASSWORD`
- `HEALTHCARE_MANAGEMENT_PASSWORD`
- `INTERNAL_API_KEY`
- `JWT_SECRET_KEY`
- `DJANGO_SUPERUSER_PASSWORD`

`.env` is ignored by Git. Never commit it.

### 3. Start the whole stack with one command

```bash
docker compose up --build -d
```

Wait until the health checks pass:

```bash
docker compose ps
```

Then open:

```text
https://localhost:8443
```

The stack uses a locally generated self-signed certificate, so the browser will
show a certificate warning once. Accept it to continue.

### 4. Create accounts

- Register a **food lover** account to browse, post, like, comment, follow,
  chat and order.
- Register a **food business** account to create a restaurant and a menu, then
  publish posts for that restaurant.
- Use two different browsers or one normal and one private window to test the
  real-time chat and presence features.

### 5. Useful commands

```bash
# Follow logs
docker compose logs -f

# Stop the stack
docker compose down

# Stop and erase all local data (destructive)
docker compose down -v

# Rebuild a single service
docker compose up --build -d social-service

# Run a Django test suite
docker compose exec user-management python manage.py test
docker compose exec social-service python manage.py test
docker compose exec discovery-service python manage.py test
docker compose exec healthcare-service python manage.py test
```

Frontend checks (inside `frontend/`):

```bash
npm ci
npm run typecheck
npm run lint
npm run test:messaging
npm run build
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | PostgreSQL superuser used only for database bootstrap |
| `DB_HOST` / `DB_PORT` | PostgreSQL host and port for the services |
| `*_MANAGEMENT_PASSWORD` | Per-service database role passwords |
| `JWT_SECRET_KEY` | Shared signing key for access/refresh tokens |
| `INTERNAL_API_KEY` | Shared secret for service-to-service internal calls |
| `DISCOVERY_DB_NAME` | Discovery database name |
| `USERS_SYNC_URL`, `POSTS_SYNC_URL`, `MENU_ITEMS_SYNC_URL` | Source endpoints used by the Discovery index sync worker |
| `DJANGO_SUPERUSER_*` | Initial social-service admin account |
| `VITE_API_BASE_URL` | Optional frontend API base URL; empty means same origin |

---

## Team Information

| 42 login | Role(s) | Responsibilities |
| --- | --- | --- |
| **yhossni** | Product Owner (PO), Developer | Product vision and backlog, UX and design system, frontend architecture, legal pages, upload validation, final demo preparation |
| **xtreme0** | Technical Lead / Architect, Developer | Overall architecture, backend standards, identity/authentication, JWT, API keys, friends and presence, code reviews |
| **mteltipr03** | Project Manager / Scrum Master, Developer | Planning and coordination, blocker tracking, Discovery/search service, healthcare service, validation hardening |
| **0xg1ich** | Developer | Social service, feed, posts, likes, comments, messaging UI, real-time chat, visual consistency |
| **amroabd11** | Developer | Restaurant service, menus, orders, business permissions, order completion |

All five members contributed code, reviewed pull requests, tested the running
application, and prepared the demonstration.

The required team roles are covered as follows: PO — **yhossni**; PM/Scrum
Master — **mteltipr03**; Technical Lead/Architect — **xtreme0**; Developers —
all five members.

---

## Project Management

### Organisation

- The team worked in weekly sync meetings and stayed in contact daily on
  Discord.
- The backlog was maintained in GitHub Issues. Each feature, fix or chore was
  implemented on a dedicated branch and merged through a pull request.
- Pull requests were reviewed by at least one other team member before merge;
  the reviewer checked behaviour, code quality and regressions.
- The repository contains 60+ merged pull requests and commits from every team
  member. Feature and fix work was developed on dedicated branches and merged
  through pull requests.
- The PO prioritised the backlog and validated finished features; the PM
  tracked progress and blockers; the Tech Lead reviewed architecture-critical
  changes.

### Tools and channels

| Purpose | Tool |
| --- | --- |
| Source control and code review | GitHub (branches, pull requests, issues) |
| Backlog and task tracking | GitHub Issues |
| Daily communication | Discord |
| Planning and synchronisation | Weekly team meetings |
| Design and architecture notes | `docs/` in this repository |

### Work distribution

Work was split by bounded context so that each service had a clear owner while
the frontend and infrastructure were shared:

- Identity/users and API keys — **xtreme0**
- Restaurant, menus and orders — **amroabd11**
- Social feed, posts, comments, likes and messaging — **0xg1ich**
- Discovery/search and healthcare — **mteltipr03**
- Frontend application, design system, nginx and Docker integration — **yhossni**
- Architecture reviews, integration and release testing — all members

### Risks and mitigation

- Cross-service contracts were agreed before implementation and documented in
  `docs/engineering/architecture/`.
- Authentication and service-to-service calls were tested with invalid and
  expired tokens.
- The stack was tested from a clean `docker compose down -v` state before
  submission.
- Browser compatibility was tested manually in four browsers.

---

## Technical Stack

| Layer | Technology | Why |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite | Component model, type safety and a fast production build |
| Styling | Tailwind CSS 4 with project design tokens | Utility-first styling, responsive layouts and a consistent design system |
| Server state | TanStack Query 5 | Caching, retries, cache invalidation and optimistic updates |
| Routing | React Router 7 | Client-side routing with protected and public layouts |
| HTTP client | Axios | Interceptors for JWT refresh and uniform error handling |
| Icons | lucide-react | Consistent icon set used by the design system |
| Backend | Django 6 + Django REST Framework | Mature ORM, authentication, serializers, validation and rapid API development |
| Real-time | Django Channels + Daphne | Native WebSocket support integrated with Django |
| Auth | SimpleJWT | Stateless access/refresh tokens shared by all services |
| Database | PostgreSQL 16 | Relational integrity, transactions and one schema per service |
| Upload metadata | SQLite | Lightweight storage for the single-purpose upload service; media files live on a shared volume |
| Gateway | nginx | TLS termination, reverse proxy, WebSocket upgrade, static/media serving and rate limiting |
| Deployment | Docker Compose | Reproducible one-command local deployment |
| Architecture | Microservices | Clear ownership, independent services and separate databases |

### Architecture

```mermaid
flowchart LR
  B[Browser] --> N[Nginx gateway :8443]
  N --> F[Frontend]
  N --> U[User management :8000]
  N --> R[Restaurant management :9000]
  N --> S[Social service :10000]
  N --> D[Discovery service :11000]
  N --> H[Healthcare service :12000]
  N --> M[Upload service :8888]

  U --> UDB[(users_db)]
  R --> RDB[(resto_db)]
  S --> SDB[(social_db)]
  D --> DDB[(discovery_db)]
  H --> HDB[(healthcare_db)]
  M --> VOL[(media volume)]

  SYNC[Discovery sync worker] --> D
  SYNC --> U
  SYNC --> R
  SYNC --> S
```

### Service responsibilities

| Service | Port | Responsibility |
| --- | --- | --- |
| `user-management` | 8000 | Accounts, JWT, profiles, follows, presence and API keys |
| `resto-management` | 9000 | Restaurants, menu items, orders and business permissions |
| `social-service` | 10000 | Posts, comments, likes, conversations, messages and WebSocket chat |
| `discovery-service` | 11000 | Read-optimised search indexes and the search API |
| `discovery-sync` | — | Periodic full-snapshot sync from source services into Discovery |
| `healthcare-service` | 12000 | Health profile, food diary, weight goals, nutrition targets and external API |
| `upload` | 8888 | Avatar and post-image uploads, validation and media storage |
| `frontend` | 80 | Production React build served by nginx |
| `db` | 5432 | PostgreSQL instance hosting the service databases |
| `nginx` | 8080/8443 | Public gateway, TLS, routing, rate limiting and media serving |

### Communication and data ownership

- The browser talks only to nginx over HTTPS. Internal service-to-service calls
  use HTTP inside the Docker network, as allowed by the subject.
- Each business service owns its database and is the only writer to it.
- Cross-service references are stored as UUIDs (for example a post stores
  `user_id`, `restaurant_id` and `menu_item_id`); the owning service remains the
  source of truth.
- Social validates restaurant and menu-item references through the Restaurant
  API before creating a post.
- Discovery stores a denormalised read model and refreshes it through the
  `discovery-sync` worker. It is rebuildable from the owning services.
- Chat messages are persisted in `social_db`; WebSocket broadcasts are handled
  by Django Channels.

---

## Database Schema

Each service owns its own schema. Cross-service UUID columns are deliberate:
they are references, not database foreign keys across service boundaries.

```mermaid
erDiagram
  USERS ||--o{ FOLLOWS : "follower"
  USERS ||--o{ POSTS : "authors"
  POSTS ||--o{ COMMENTS : "has"
  POSTS ||--o{ LIKES : "has"
  RESTAURANTS ||--o{ MENU_ITEMS : "offers"
  MENU_ITEMS ||--o{ ORDER_REQUESTS : "ordered in"
  CONVERSATIONS ||--o{ MESSAGES : "contains"

  USERS {
    uuid id PK
    string username
    string email
    string password
    string role
    string bio
    string avatar_url
    int follower_count
    datetime last_seen
  }
  FOLLOWS {
    uuid id PK
    uuid follower_id
    uuid following_id
    datetime created_at
  }
  POSTS {
    uuid id PK
    uuid user_id
    uuid restaurant_id
    uuid menu_item_id
    int rating
    string caption
    string photo_url
  }
  COMMENTS {
    uuid id PK
    uuid post_id FK
    uuid user_id
    string text
  }
  LIKES {
    uuid id PK
    uuid post_id FK
    uuid user_id
  }
  RESTAURANTS {
    uuid id PK
    uuid business_user_id
    string name
    string address
    string city
    duration opening_hours
  }
  MENU_ITEMS {
    uuid id PK
    uuid restaurant_id
    string name
    decimal price
    string category
    boolean available
  }
  ORDER_REQUESTS {
    uuid id PK
    uuid user_id
    uuid menu_item_id
    uuid resto_id
    string status
  }
  CONVERSATIONS {
    uuid id PK
    uuid user1_id
    uuid user2_id
  }
  MESSAGES {
    uuid id PK
    uuid conversation_id FK
    uuid sender_id
    string text
  }
```

### Database-by-database summary

| Database | Tables | Key fields and relations |
| --- | --- | --- |
| `users_db` | `users`, `follows` | `users.id` UUID PK; unique `username`, `email` and `apiKey`. `follows` references two user UUIDs; unique `(follower_id, following_id)`. |
| `resto_db` | `restaurants`, `menu_items`, `order_requests` | `restaurants.business_user_id` is unique. `menu_items.restaurant_id` belongs to a restaurant; unique `(name, restaurant_id)`. `order_requests` stores user, item, restaurant and status. |
| `social_db` | `posts`, `comments`, `likes`, `conversations`, `messages` | `comments.post_id` and `likes.post_id` are FKs to `posts`; `likes` has unique `(post_id, user_id)`. `conversations` has unique `(user1_id, user2_id)` and a check that `user1_id < user2_id`. `messages.conversation_id` is a FK to `conversations`. |
| `discovery_db` | `post_documents`, `user_documents`, `menu_item_documents`, `index_sync_states` | Read-only projections with `source_id` unique per source entity; `searchable_text` supports text search; sync state records the last snapshot result per entity. |
| `healthcare_db` | `health_profiles`, `weight_goals`, `weight_entries`, `nutrition_targets`, `food_log_entries` | User-scoped tables keyed by `user_id`; unique daily target per user; indexed by user and date. |
| Upload service | `avatar`, `post_image` | User UUID plus stored image path; images are written to the shared media volume. |

The upload service uses SQLite because it stores only file metadata; PostgreSQL
is used for all business data.

---

## Features List

| Feature | Description | Owner(s) |
| --- | --- | --- |
| Authentication | Register, login, refresh access tokens, role-aware accounts | xtreme0, yhossni |
| Profiles and avatars | Edit profile, upload avatar, default avatar fallback, preferences | xtreme0, yhossni |
| Friends and presence | Follow/unfollow, mutual-follow friends list, online heartbeat | xtreme0, yhossni |
| Social feed | Create/delete posts, photo, caption, rating, restaurant/menu link | 0xg1ich, yhossni |
| Likes and comments | Like/unlike, comment, delete own comment, cached counts | 0xg1ich |
| Real-time chat | Conversations, message history, WebSocket delivery, reconnection | 0xg1ich, xtreme0 |
| Restaurants and menus | Business registration, restaurant profile, menu CRUD, availability | amroabd11, yhossni |
| Orders | Place orders, order history, restaurant-side order list and completion | amroabd11, xtreme0 |
| Discovery/search | Indexed search across users, posts and menu items; type filter, sort, pagination | mteltipr03 |
| File uploads | Avatar and post-image upload with client/server type and size validation | yhossni, xtreme0 |
| Public API | API-key-protected external endpoints, documentation page, nginx rate limiting | mteltipr03, xtreme0 |
| Health tracker | Health profile, food diary, weight entries, nutrition targets, progress dashboard | mteltipr03 |
| Design system | Semantic colour/type/spacing tokens and 10+ reusable UI components | yhossni, 0xg1ich |
| Legal pages | Privacy Policy and Terms of Service | yhossni |
| Infrastructure | Docker Compose, nginx gateway, TLS, health checks, media volume | yhossni, all |

### Search flow

1. Services keep authoritative data in their own databases.
2. `discovery-sync` periodically fetches users, posts and menu items through
   internal endpoints.
3. Discovery upserts projections with a `searchable_text` field.
4. `GET /api/search/?q=...&type=posts,users,menu_items&ordering=...&page=...`
   returns grouped results with pagination metadata.

---

## Modules

The mandatory minimum is **14 points**. This project claims **16 points**:
6 Major modules (12 points) and 4 Minor modules (4 points).

| # | Category | Module | Type | Points | Why chosen and how it is implemented | Owner(s) |
| --- | --- | --- | --- | ---: | --- | --- |
| 1 | Web | Use a framework for both frontend and backend | Major | 2 | React 19 + TypeScript on the frontend; Django REST Framework on every backend service. This gives the project a structured architecture, routing, validation and a complete ecosystem. | all five members |
| 2 | Web | Real-time features using WebSockets | Major | 2 | Django Channels/Daphne powers one-to-one chat. The client reconnects with exponential backoff and handles disconnects; messages are broadcast to every participant in a conversation. | 0xg1ich, xtreme0 |
| 3 | Web | Allow users to interact with other users | Major | 2 | Basic chat, public profiles and a friends system. Friends are mutual follows; the UI exposes add/remove follow actions and a friends list. | 0xg1ich, xtreme0, yhossni |
| 4 | Web | Public API with secured API key, rate limiting, documentation and at least 5 endpoints | Major | 2 | The healthcare service exposes six external endpoints covering `GET`, `POST`, `PUT` and `DELETE` under `/api/healthcare/external/`. Access requires `X-API-Key`, validated through the user service. nginx applies per-IP rate limiting, and `/api-docs` documents the endpoints and examples. | mteltipr03, xtreme0 |
| 5 | User Management | Standard user management and authentication | Major | 2 | Email/password registration and login with Django password hashing, JWT access/refresh tokens, profile editing, avatar upload with a default fallback, friends and online status. | xtreme0, yhossni |
| 6 | Devops | Backend as microservices | Major | 2 | Six independently deployable services with separate databases and a single nginx gateway. Each service has one bounded responsibility and exposes a clear HTTP interface. | all five members (each service owner is listed above) |
| 7 | Web | Use an ORM for the database | Minor | 1 | Django ORM is used for all relational data, migrations, constraints and queries. | xtreme0, mteltipr03, 0xg1ich, amroabd11 |
| 8 | Web | Advanced search with filters, sorting and pagination | Minor | 1 | Dedicated Discovery service with multi-entity text search, entity-type filtering, per-entity ordering (relevance, rating, price, name) and page-based pagination. Results are served from a denormalised, rebuildable index. | mteltipr03 |
| 9 | Web | Custom-made design system with reusable components | Minor | 1 | Semantic design tokens (colour, typography, spacing, radii, elevation) plus 10+ reusable components: `Avatar`, `Button`, `ButtonLink`, `Card`, `Icon`, `Input`, `Skeleton`, `EmptyState`, `ErrorMessage`, navigation components, menu/dialog components and health components. | yhossni, 0xg1ich |
| 10 | Accessibility and Internationalization | Support for additional browsers | Minor | 1 | Full manual testing in **Brave**, **Mozilla Firefox** and **Microsoft Edge** in addition to **Google Chrome**. Core flows were verified in all four; no browser-specific application changes were needed. See [Browser Compatibility](#browser-compatibility). | yhossni, all testers |

### Point calculation

```text
6 Major modules x 2 points = 12 points
4 Minor modules x 1 point  =  4 points
Total                      = 16 points
Required minimum           = 14 points
Margin                     =  2 points
```

The healthcare/nutrition tracker is an extra feature and is **not** claimed as a
module of choice in this submission. The browser module is claimed because the
team tested the complete application manually in Brave, Firefox and Edge in
addition to Chrome.

---

## Browser Compatibility

Chrome is the primary target; the application was also tested manually in three
additional browsers.

| Browser | Tested version | Core flows tested | Result |
| --- | --- | --- | --- |
| Google Chrome | Latest stable (November 2026) | Register/login, feed, post, like, comment, profile, avatar, friends, chat, search, restaurants, orders, health, legal pages | Pass |
| Brave | Latest stable (November 2026) | Same core flows | Pass |
| Mozilla Firefox | Latest stable (November 2026) | Same core flows | Pass |
| Microsoft Edge | Latest stable (November 2026) | Same core flows | Pass |

**Browser-specific limitations**

- The local deployment uses a self-signed TLS certificate, so every browser
  shows a one-time certificate warning that must be accepted. This is a local
  deployment artefact, not an application incompatibility.
- No application-level layout, WebSocket, upload or navigation differences were
  found across the four tested browsers.
- Safari was not part of the test matrix.

The browser console was checked during testing. No application warnings or
errors were observed; the only expected browser-level message is the self-signed
certificate notice.

---

## Individual Contributions

### yhossni — Product Owner, frontend and infrastructure

- Defined the product vision and kept the backlog aligned with the demo.
- Built the React application shell, protected/public layouts, routing, auth
  context and API client with automatic token refresh.
- Implemented the design-system tokens and reusable UI components, plus the
  profile, feed, search, restaurant and legal-page UI.
- Added Privacy Policy and Terms of Service pages.
- Containerised the frontend, configured nginx and the HTTPS gateway, and
  implemented client/server upload validation.
- **Challenges:** token-refresh races, Docker networking and TLS, and keeping
  the UI consistent across mobile and desktop. These were solved with a shared
  refresh promise, service-name networking and a token-driven design system.

### xtreme0 — Technical Lead / Architect, backend

- Designed the service split and reviewed architecture-critical changes.
- Implemented the user/identity service: registration, login, JWT refresh,
  profile updates, avatar integration, follows, friends and presence.
- Implemented API-key generation and internal API-key validation.
- Implemented order placement and order-history integration.
- **Challenges:** sharing authentication across services, handling expired
  tokens, validating API keys without a shared database, and making follow
  operations safe under concurrent requests. These were addressed with shared
  JWT signing, an internal service key and database constraints.

### mteltipr03 — Project Manager / Scrum Master, backend

- Coordinated planning, tracked progress and blockers, and kept the team
  synchronised.
- Built the Discovery service: index models, sync clients, periodic sync
  worker, multi-entity search, ordering and pagination.
- Built the healthcare service and its frontend dashboard: profile, targets,
  diary, weight goals, progress and external API.
- Added validation and age/height/weight limits.
- **Challenges:** eventual consistency between services, rebuilding indexes
  safely, and timezone-aware nutrition calculations. These were solved with
  full-snapshot sync state and explicit per-user date handling.

### 0xg1ich — Developer, social and messaging

- Built the social feed UI and post cards, including photo display, ratings and
  restaurant/menu links.
- Implemented likes, comments, comment deletion, cache updates and optimistic
  interactions.
- Built the messaging UI, conversation list, chat panel and WebSocket client
  with reconnection.
- Contributed to the shared visual language and presence indicators.
- **Challenges:** keeping feed and profile caches in sync, handling real-time
  reconnects, and avoiding duplicate optimistic updates. These were solved with
  React Query invalidation and a single source of truth for message state.

### amroabd11 — Developer, restaurant and orders

- Built the restaurant service: restaurant creation and editing, menu items,
  availability, ordering and business-side order lists.
- Enforced restaurant ownership and role checks for business actions.
- Integrated the restaurant picker, menu view and order flow into the frontend.
- **Challenges:** validating menu-item ownership across services, keeping menu
  names unique per restaurant, and handling order completion consistently.
  These were solved with cross-service validation, unique constraints and
  explicit order actions.

### Shared work

All members participated in code review, integration testing, browser testing,
bug fixing and demo preparation. Cross-cutting fixes were pair-reviewed before
merge.

---

## Resources

### Documentation and references

- 42 **ft_transcendence** subject, version 21.1.
- Django documentation — <https://docs.djangoproject.com/>
- Django REST Framework — <https://www.django-rest-framework.org/>
- Django Channels — <https://channels.readthedocs.io/>
- SimpleJWT — <https://django-rest-framework-simplejwt.readthedocs.io/>
- React — <https://react.dev/>
- Vite — <https://vite.dev/>
- Tailwind CSS — <https://tailwindcss.com/docs>
- TanStack Query — <https://tanstack.com/query/latest>
- React Router — <https://reactrouter.com/>
- PostgreSQL — <https://www.postgresql.org/docs/>
- nginx — <https://nginx.org/en/docs/>
- Docker Compose — <https://docs.docker.com/compose/>
- MDN WebSocket API — <https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API>
- OWASP Password Storage Cheat Sheet — <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>

### How AI was used

AI coding assistants were used as development aids, not as a replacement for
team understanding. Specifically, AI was used for:

- frontend scaffolding and Tailwind/React styling suggestions;
- backend boilerplate and DRF serializer/view patterns;
- debugging suggestions for Docker, nginx, JWT and WebSocket issues;
- drafting and reviewing documentation, including this README;
- proposing test cases and edge cases.

Every AI-assisted change was reviewed by a team member, adapted to the project
conventions and tested against the running stack. The team did not merge code
it could not explain. No feature, test result or contribution in this README
was invented: the described behaviour was verified in the application.

---

## Known Limitations

- The notification centre is not implemented; the related frontend page is a
  placeholder and is not claimed as a module.
- The standalone settings page is intentionally minimal; profile settings are
  available from the profile page.
- File uploads currently support images only (JPEG, PNG, WebP) for avatars and
  post images. The full "file upload and management" module is not claimed.
- The local HTTPS certificate is self-signed. A trusted certificate is required
  for a public deployment.
- Safari was not part of the browser compatibility test matrix.
- The healthcare/nutrition tracker is an extra feature and is not claimed as a
  module of choice in this submission.

---

## License

This project was created for educational purposes as part of the 42 curriculum.
It is not intended for commercial use. All third-party libraries retain their
original licenses.
