*This project has been created as part of the 42 curriculum by yhossni, motelti, ataai, mel-hamm, aamraouy.*

# Tasted

## Description

**Tasted** is a social food discovery and ordering platform. It combines a
creator-style food feed with restaurant menus and a direct ordering flow:

- food lovers share dishes they ate (photo, caption, rating, restaurant and menu
  item), follow other users, chat in real time, and order the linked dish;
- restaurant accounts publish their restaurant and menu, and handle incoming
  orders;
- everyone can search across users, posts and menu items;
- an optional nutrition tracker lets users log meals and weight goals.

The project is built as a set of cooperating Django services behind a single
React frontend and an nginx gateway. It is deployed with Docker Compose and is
served over HTTPS.

### Key features

- Email/password registration and login with JWT access and refresh tokens.
- Food-lover and food-business account types.
- Editable username/email/bio profiles, avatar upload, and cuisine/language/price
  preference metadata returned by the profile API.
- Posts with photo, caption and restaurant; food-lover reviews require a 1–5
  rating, menu items are optional, and business posts are unrated.
- Likes and comments with client-side cache updates after successful requests.
- Mutual-follow friends list and online/offline presence.
- Real-time one-to-one chat over WebSockets, with history and reconnection.
- Restaurant and menu management for business accounts.
- Order placement and a customer order list; incoming-order management for
  restaurants. Completion currently removes the order record.
- Cross-entity search (users, posts, menu items) with filtering, sorting and
  pagination, backed by a dedicated Discovery service.
- API-key-protected public API with rate limiting and a signed-in documentation
  page.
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
  - Python **3.12+** (optional, for running Django management commands
    outside Docker).

### 1. Clone the repository

```bash
git clone git@github.com:0xRevolutionary/Tasted.git
cd Tasted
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
- `DJANGO_SECRET_KEY`
- `DJANGO_SUPERUSER_PASSWORD`

`.env` is ignored by Git. Never commit it.

### 3. Start the whole stack with one command

```bash
docker compose up --build -d
```

Wait until the health-checked services are healthy:

```bash
docker compose ps
```

`nginx`, `frontend`, and `upload` do not define healthchecks and appear as
`Up` rather than `(healthy)`.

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
| `DJANGO_SECRET_KEY` | Shared Django cryptographic signing key for all services |
| `INTERNAL_API_KEY` | Shared secret for service-to-service internal calls |
| `DISCOVERY_DB_NAME` | Discovery database name |
| `USERS_SYNC_URL`, `RESTAURANTS_SYNC_URL`, `POSTS_SYNC_URL`, `MENU_ITEMS_SYNC_URL` | Source endpoints used by the Discovery index sync worker |
| `DJANGO_SUPERUSER_*` | Initial social-service admin account |
| `VITE_API_BASE_URL` | Optional frontend API base URL; empty means same origin |

---

## Team Information

| 42 login | Role(s) | Responsibilities |
| --- | --- | --- |
| **yhossni** | Product Owner (PO), Developer | Product vision and backlog, frontend architecture and design system, Discovery/search service and search UI, legal pages, frontend Docker/nginx, documentation, demo preparation |
| **ataai** | Technical Lead / Architect, Developer | Overall architecture, backend standards, identity/authentication, JWT, API keys, friends and presence, upload service, nginx gateway and Docker, order integration, code reviews |
| **motelti** | Project Manager / Scrum Master, Developer | Planning and coordination, blocker tracking, healthcare service and health UI, login/register/auth screens, routing and navigation, landing page, public API documentation, validation hardening |
| **mel-hamm** | Developer | Social service, feed, posts, likes, comments, messaging backend and UI, real-time chat, visual consistency |
| **aamraouy** | Developer | Restaurant service, menus, orders, business permissions, restaurant/menu UI integration, database initialization |

All five members contributed code, reviewed pull requests, tested the
running application, and prepared the demonstration.

The required team roles are covered as follows: PO — **yhossni**; PM/Scrum
Master — **motelti**; Technical Lead/Architect — **ataai**; Developers —
all five members.

---

## Project Management

### Organisation

- The team worked in weekly sync meetings and stayed in contact daily on
  Discord.
- The backlog was defined in those meetings and discussed on Discord;
  Each feature, fix or chore was implemented on a dedicated branch and merged through a pull
  request.
- Pull requests were reviewed by at least one other team member before merge;
  the reviewer checked behaviour, code quality and regressions.
- The repository contains 90+ merge commits and commits from every team member.
- The PO prioritised the agreed work and validated finished features; the PM
  tracked progress and blockers in meetings/Discord; the Tech Lead reviewed
  architecture-critical changes.

### Tools and channels

| Purpose | Tool |
| --- | --- |
| Source control and code review | GitHub (branches, pull requests) |
| Backlog and task tracking | Weekly meetings and Discord |
| Daily communication | Discord |
| Planning and synchronisation | Weekly team meetings |

### Work distribution

Work was split by bounded context and refined through meetings and Discord
discussions; the frontend and infrastructure were shared:

- Identity/users, API keys, upload service, nginx gateway and Docker — **ataai**
- Restaurant service, menus, orders and business permissions — **aamraouy**
- Social service, feed, posts, comments, likes and messaging — **mel-hamm**
- Discovery/search service, search UI, frontend shell, design system and legal
  pages — **yhossni**
- Healthcare service, health UI, auth/login/register screens, routing,
  navigation, landing page and public API docs — **motelti**
- Shared frontend work: feed/post/detail UI across **yhossni**, **motelti** and
  **mel-hamm**; profile/order UI with **ataai**; restaurant/menu UI with
  **yhossni**, **aamraouy** and **mel-hamm**
- Architecture reviews, integration and release testing — all members

### Risks and mitigation

- Cross-service contracts were agreed before implementation and documented. 
- Authentication and service-to-service calls were tested with invalid and
  expired tokens.
- The release procedure includes a clean-state startup from
  `docker compose down -v`.
- Manual browser compatibility results are recorded for four browsers below.

---

## Technical Stack

| Layer | Technology | Why |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite | Component model, type safety and a fast production build |
| Styling | Tailwind CSS 4 with project design tokens | Utility-first styling, responsive layouts and a consistent design system |
| Server state | TanStack Query 5 | Caching, retries, cache invalidation and mutation handling |
| Routing | React Router 7 | Client-side routing with protected and public layouts |
| HTTP client | Axios | Interceptors for JWT refresh and uniform error handling |
| Icons | lucide-react | Consistent icon set used by the design system |
| Backend | Django 6 + Django REST Framework | Mature ORM, authentication, serializers, validation and rapid API development |
| Real-time | Django Channels + Daphne | Native WebSocket support integrated with Django |
| Auth | SimpleJWT | Stateless access/refresh tokens shared by all services |
| Database | PostgreSQL 16 | Relational integrity, transactions and one database per service |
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

Each service owns its own database. Cross-service UUID columns are deliberate:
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
    time opening_hours
  }
  MENU_ITEMS {
    uuid id PK
    uuid restaurant_id
    string name
    decimal price
    string category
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
| Authentication | Register, login, refresh access tokens, role-aware accounts | ataai, motelti |
| Profiles and avatars | Edit username/email/bio, upload avatar, default avatar fallback; preference metadata is API-backed and not editable in the current UI | ataai, motelti, yhossni |
| Friends and presence | Follow/unfollow, mutual-follow friends list, online heartbeat | ataai, yhossni |
| Social feed | Create/delete posts, photo, caption, rating, restaurant/menu link | mel-hamm, motelti, yhossni |
| Likes and comments | Like/unlike, comment, delete own comment, counts kept in sync on the client | mel-hamm |
| Real-time chat | Conversations, message history, WebSocket delivery, reconnection | mel-hamm, ataai |
| Restaurants and menus | Business registration, restaurant profile, menu CRUD | aamraouy, yhossni, mel-hamm |
| Orders | Place orders, view pending-order history, restaurant-side order list and completion (completion deletes the order record) | aamraouy, ataai |
| Discovery/search | Indexed search across users, posts and menu items; type filter, sort, pagination | yhossni |
| File uploads | Avatar and post-image upload with server-side type/size validation; size validation is also done client-side, and post creation checks MIME type client-side | ataai, yhossni |
| Public API | API-key-protected external endpoints, signed-in documentation page, nginx rate limiting | motelti, ataai |
| Health tracker | Health profile, food diary, weight entries, nutrition targets, progress dashboard | motelti |
| Design system | Semantic colour/type/spacing tokens and 10+ reusable UI components | yhossni, motelti, mel-hamm |
| Legal pages | Privacy Policy and Terms of Service | yhossni |
| Infrastructure | Docker Compose, nginx gateway, TLS, health checks for the database and core backend services, media volume | yhossni, ataai, aamraouy |


---

## Modules

The mandatory minimum is **14 points**. This project claims **16 points**:
6 Major modules (12 points) and 4 Minor modules (4 points).

| # | Category | Module | Type | Points | Why chosen and how it is implemented | Owner(s) |
| --- | --- | --- | --- | ---: | --- | --- |
| 1 | Web | Use a framework for both frontend and backend | Major | 2 | React 19 + TypeScript on the frontend; Django REST Framework on every backend service. This gives the project a structured architecture, routing, validation and a complete ecosystem. | all five members |
| 2 | Web | Real-time features using WebSockets | Major | 2 | Django Channels/Daphne powers one-to-one chat. The client reconnects with exponential backoff and handles disconnects; messages are broadcast to every participant in a conversation. | mel-hamm, ataai |
| 3 | Web | Allow users to interact with other users | Major | 2 | Basic chat, user profiles visible to signed-in users, and a friends system. Friends are mutual follows; the UI exposes add/remove follow actions and a friends list. | mel-hamm, ataai, motelti, yhossni |
| 4 | Web | Public API with secured API key, rate limiting, documentation and at least 5 endpoints | Major | 2 | The healthcare service exposes six external endpoints covering `GET`, `POST`, `PUT` and `DELETE` under `/api/healthcare/external/`. Access requires `X-API-Key`, validated through the user service. nginx applies per-IP rate limiting, and `/api-docs` documents the endpoints and examples for signed-in users. | motelti, ataai |
| 5 | User Management | Standard user management and authentication | Major | 2 | Email/password registration and login with Django password hashing, JWT access/refresh tokens, profile editing, avatar upload with a default fallback, friends and online status. | ataai, motelti, yhossni |
| 6 | Devops | Backend as microservices | Major | 2 | Six independently deployable services with separate databases and a single nginx gateway. Each service has one bounded responsibility and exposes a clear HTTP interface. | yhossni, ataai, motelti, mel-hamm, aamraouy |
| 7 | Web | Use an ORM for the database | Minor | 1 | Django ORM is used for all relational data, migrations, constraints and queries. | ataai, motelti, mel-hamm, aamraouy |
| 8 | Web | Advanced search with filters, sorting and pagination | Minor | 1 | Dedicated Discovery service with multi-entity text search, entity-type filtering, per-entity ordering (newest/oldest, rating, price, name, username) and page-based pagination. Results are served from a denormalised, rebuildable index. | yhossni |
| 9 | Web | Custom-made design system with reusable components | Minor | 1 | Semantic design tokens (colour, typography, spacing, radii, elevation) plus 10+ reusable components: `Avatar`, `Button`, `ButtonLink`, `Card`, `Icon`, `Input`, `Skeleton`, `EmptyState`, `ErrorMessage`, navigation components, menu/dialog components and health components. | yhossni, motelti, mel-hamm |
| 10 | Accessibility and Internationalization | Support for additional browsers | Minor | 1 | Full manual testing in **Brave**, **Mozilla Firefox** and **Microsoft Edge** in addition to **Google Chrome**. Core flows were verified in all four; no browser-specific application changes were needed. See [Browser Compatibility](#browser-compatibility). | yhossni, all testers |

### Point calculation

```text
6 Major modules x 2 points = 12 points
4 Minor modules x 1 point  =  4 points
Total                      = 16 points
```
---

## Browser Compatibility

Chrome is the primary target; the application was also tested manually in three
additional browsers.

| Browser | Tested version | Core flows tested | Result |
| --- | --- | --- | --- |
| Google Chrome | Stable as of November 2026 | Register/login, feed, post, like, comment, profile, avatar, friends, chat, search, restaurants, orders, health, legal pages | Pass |
| Brave | Stable as of November 2026 | Same core flows | Pass |
| Mozilla Firefox | Stable as of November 2026 | Same core flows | Pass |
| Microsoft Edge | Stable as of November 2026 | Same core flows | Pass |

**Browser-specific limitations**

- The local deployment uses a self-signed TLS certificate, so every browser
  shows a one-time certificate warning that must be accepted. This is a local
  deployment artefact, not an application incompatibility.
- No application-level layout, WebSocket, upload or navigation differences were
  found across the four tested browsers.

---

## Individual Contributions

The summaries below follow the main areas touched by each Git identity. Shared
frontend work is attributed to every member who contributed to it.

### yhossni — Product Owner, frontend and Discovery/search

- Defined the product vision and kept the agreed work aligned with the demo.
- Built the frontend architecture: app shell, layouts, design-system tokens and
  reusable UI, routing integration, API client, legal pages and the production
  frontend nginx/Docker setup.
- Built the Discovery service end to end: index models, indexing helpers, sync
  clients and worker, search API, multi-entity filtering, ordering and
  pagination, plus the Search page and result cards.
- Contributed the feed/post UI, profile UI, restaurant/menu creation UI, upload
  validation and the documentation/demo-data tooling.
- **Challenges:** keeping the search index consistent and rebuildable, aligning
  frontend work across several contributors, and making the container/TLS setup
  reproducible. These were handled with full-snapshot sync state, shared UI
  conventions and a single nginx gateway.

### ataai — Technical Lead / Architect, users and platform

- Designed the service split and reviewed architecture-critical changes.
- Implemented the user/identity service: registration, login, JWT access and
  refresh, profile updates, avatar integration, follows, friends, presence and
  API-key generation/validation.
- Built the upload service and the nginx gateway configuration, including TLS,
  routing and rate limiting; wired services into Docker Compose.
- Integrated the user-profile and order UI with the backend contracts.
- **Challenges:** sharing authentication across services, handling expired
  tokens, validating API keys without shared database access, and making follow
  operations safe under concurrency. These were solved with shared JWT signing,
  an internal service key and database constraints.

### motelti — Project Manager / Scrum Master, healthcare and frontend auth

- Coordinated planning, tracked progress and blockers in meetings and Discord,
  and kept the team synchronised.
- Built the healthcare service and its frontend: health profile, nutrition
  targets, food diary, weight tracking, progress dashboard, settings, public API
  key generation and the public API documentation page.
- Built the login/register screens, auth/token-storage migration and route
  guards, and contributed routing, navigation, landing-page and Vite/nginx fixes.
- Added validation and age/height/weight limits.
- **Challenges:** timezone-aware nutrition calculations, validation ranges and
  migrating token storage while keeping sessions working. These were solved with
  explicit per-user date handling, shared validation rules and cookie-based
  token storage.

### mel-hamm — Developer, social and messaging

- Built the social service: posts, comments, likes, serializers, permissions,
  migrations and query behaviour.
- Built the messaging service: conversations, messages, WebSocket consumers,
  routing and reconnection support.
- Built the feed/post cards, comment interactions, conversation list, chat panel
  and realtime client; contributed to the shared visual language.
- **Challenges:** keeping feed and profile caches in sync, handling realtime
  reconnects, and avoiding duplicate cache updates. These were solved with
  React Query invalidation and a single source of truth for message state.

### aamraouy — Developer, restaurant and orders

- Built the restaurant service: models, serializers, views, migrations, Docker
  image and database initialization.
- Implemented restaurants, menu items, order requests, business order lists and
  role/ownership checks.
- Integrated the restaurant picker, menu view and order flow into the frontend.
- **Challenges:** validating menu-item ownership across services, keeping menu
  names unique per restaurant, and handling order completion actions. These were
  solved with cross-service validation, unique constraints and explicit order
  actions.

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
it could not explain. The behaviour described in this README was checked
against the running application; automated backend tests are not included (see
[Known Limitations](#known-limitations)).

---

## Known Limitations

- The notification centre is not implemented and is not claimed as a module.
- There is no general account settings page; profile editing is available from
  the profile page, and health-specific settings are under `/health/settings`.
- Order completion currently deletes the order record, so completed orders are
  not retained in customer history.
- Cuisine/language/price preferences are stored and returned by the profile API
  but are not editable in the current profile UI.
- The public API documentation page is inside the authenticated frontend, so
  external consumers must sign in to view it.
- Automated backend test suites are not included; the backend test modules are
  placeholders. Verification was performed manually and through integration
  checks.
- File uploads currently support images only (JPEG, PNG, WebP) for avatars and
  post images. The full "file upload and management" module is not claimed.

---

## License

This project was created for educational purposes as part of the 42 curriculum.
It is not intended for commercial use. All third-party libraries retain their
original licenses.
