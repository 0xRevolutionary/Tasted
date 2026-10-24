# Frontend Architecture

## 1. Purpose

The frontend service is responsible for presenting the application's user experience and coordinating interaction between users and the backend services.

It should:

* Render the application's UI.
* Provide responsive experiences for food lovers and food businesses.
* Manage client-side navigation and UI state.
* Communicate with backend services through defined API boundaries.
* Handle authentication and user sessions.
* Compose reusable UI components into feature-specific interfaces.
* Provide loading, empty, error, and success states.
* Keep domain-specific business logic out of generic UI components.

The frontend should **not** contain business logic that belongs to backend services.

The frontend consumes backend capabilities through APIs rather than directly depending on the internal implementation of individual backend services.

---

# 2. Architectural Principles

The frontend follows several principles.

### 2.1 Component-driven development

Interfaces are built from reusable components.

The hierarchy is:

```text
Design Tokens
    ↓
UI Primitives
    ↓
Composite Components
    ↓
Feature Components
    ↓
Pages
    ↓
Layouts / Application
```

Each layer should have a clear responsibility.

---

### 2.2 Feature-oriented organization

Application functionality should be organized around product domains rather than technical categories.

For example:

```text
features/
├── posts/
├── restaurants/
├── discovery/
├── messaging/
└── notifications/
```

A feature contains the UI, hooks, types, and API interactions specifically related to that feature.

Generic components should not be placed inside feature directories.

---

### 2.3 Pages compose; components implement

Pages should primarily compose existing components.

A page should not contain large amounts of reusable UI implementation.

For example:

```text
DiscoveryPage
    ↓
DiscoveryFeed
    ↓
PostCard
    ↓
Avatar
Image
Badge
Button
```

The page defines **what is displayed**.

The components define **how individual pieces behave and render**.

---

### 2.4 Backend owns business logic

The frontend should not duplicate backend business rules.

For example, the frontend may display:

```text
"Order request sent"
```

but should not independently determine whether an order request is valid.

That decision belongs to the backend.

The frontend is responsible for:

* collecting input;
* displaying available actions;
* sending requests;
* handling responses;
* representing the resulting state.

---

# 3. Project Structure

The initial structure should be:

```text
frontend/
├── public/
│
├── src/
│   ├── app/
│   │   ├── layouts/
│   │   ├── providers/
│   │   └── router/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── navigation/
│   │   ├── feedback/
│   │   └── media/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── restaurants/
│   │   ├── posts/
│   │   ├── discovery/
│   │   ├── messaging/
│   │   ├── notifications/
│   │   └── orders/
│   │
│   ├── pages/
│   │   ├── auth/
│   │   ├── discovery/
│   │   ├── posts/
│   │   ├── users/
│   │   ├── restaurants/
│   │   ├── messaging/
│   │   ├── notifications/
│   │   └── settings/
│   │
│   ├── services/
│   │   └── api/
│   │
│   ├── hooks/
│   │
│   ├── lib/
│   │
│   ├── types/
│   │
│   ├── config/
│   │
│   └── styles/
│       ├── tokens/
│       ├── typography/
│       └── globals/
│
├── package.json
└── ...
```

This structure is intentionally split into **application**, **shared UI**, **features**, and **infrastructure**.

---

# 4. Folder Responsibilities

## 4.1 `app/`

Application-level configuration.

```text
app/
├── layouts/
├── providers/
└── router/
```

### `layouts/`

Defines persistent application structures.

Examples:

```text
AppLayout
AuthLayout
PublicLayout
RestaurantLayout
ProfileLayout
```

Layouts should provide structure rather than feature-specific functionality.

---

### `providers/`

Global providers required by the application.

Potential examples:

```text
AuthProvider
QueryProvider
ThemeProvider
```

Only genuinely global concerns should become providers.

---

### `router/`

Defines application routes and navigation structure.

The router should determine:

* which page renders;
* which layout surrounds it;
* which routes require authentication;
* which routes are public;
* route parameters.

---

# 5. Shared Components

## 5.1 `components/ui/`

This directory contains generic design-system components.

Examples:

```text
Button
Input
Textarea
Select
Checkbox
Radio
Avatar
Badge
Card
Divider
Icon
Tabs
Modal
Dropdown
Tooltip
Skeleton
Spinner
```

These components should have no knowledge of application domains.

For example:

```text
Button
```

should not know what a restaurant or post is.

---

## 5.2 `components/navigation/`

Reusable navigation components.

Examples:

```text
Header
Sidebar
BottomNavigation
Breadcrumbs
NavigationItem
```

These can understand application navigation but should avoid implementing domain-specific business logic.

---

## 5.3 `components/feedback/`

Components representing application feedback.

Examples:

```text
ErrorMessage
EmptyState
LoadingState
Toast
ConfirmationDialog
```

---

## 5.4 `components/media/`

Reusable media-related components.

Examples:

```text
Image
ImageGallery
MediaPreview
ResponsiveImage
```

---

# 6. Feature Structure

Each feature should follow a consistent internal structure.

Example:

```text
features/posts/
├── components/
├── hooks/
├── api/
├── types/
└── utils/
```

For example:

```text
features/posts/
├── components/
│   ├── PostCard
│   ├── PostHeader
│   ├── PostActions
│   └── PostMedia
│
├── hooks/
│   ├── usePost
│   ├── usePosts
│   └── useCreatePost
│
├── api/
│   └── postsApi
│
├── types/
│   └── post
│
└── utils/
```

A feature owns functionality specific to that domain.

---

# 7. Component Hierarchy

The frontend component hierarchy is:

```text
                    Design Tokens
                         │
                         ▼
                  UI Primitives
                         │
             ┌───────────┴───────────┐
             ▼                       ▼
      Composite Components     Navigation Components
             │
             ▼
      Feature Components
             │
             ▼
           Pages
             │
             ▼
          Layouts
             │
             ▼
        Application
```

### Layer 1 — Design tokens

Colors, typography, spacing, radii, shadows, etc.

### Layer 2 — UI primitives

Examples:

```text
Button
Input
Avatar
Card
Icon
```

### Layer 3 — Composite components

Components composed from primitives.

Examples:

```text
SearchBar
UserMenu
CommentInput
RestaurantSummary
PostActions
```

### Layer 4 — Feature components

Components representing product concepts.

Examples:

```text
PostCard
RestaurantCard
DiscoveryFeed
MessageThread
NotificationItem
MenuItem
```

### Layer 5 — Pages

Pages compose features.

Examples:

```text
DiscoveryPage
PostDetailPage
RestaurantPage
ProfilePage
MessagesPage
```

---

# 8. Pages

Pages should be located under:

```text
pages/
```

Pages represent route-level screens.

Example:

```text
pages/discovery/
└── DiscoveryPage
```

The page should primarily compose feature components:

```text
DiscoveryPage
├── PageHeader
├── DiscoveryFilters
└── DiscoveryFeed
    ├── PostCard
    ├── PostCard
    ├── PostCard
    └── ...
```

Pages should avoid directly implementing complex domain logic.

---

# 9. Routing

The initial route structure should be:

```text
/
├── discover
├── search
├── post/:postId
├── user/:userId
├── restaurant/:restaurantId
│
├── create
│
├── messages
├── notifications
│
├── settings
│
└── auth/
    ├── login
    └── register
```

Future routes can be added as features become available.

---

## 9.1 Public routes

Examples:

```text
/auth/login
/auth/register
/discover
/post/:postId
/user/:userId
/restaurant/:restaurantId
```

Whether individual content pages are public or authenticated should be determined by product requirements.

---

## 9.2 Protected routes

Examples:

```text
/create
/messages
/notifications
/settings
```

Protected routes should require an authenticated session.

Authentication checks should be handled by the routing/application layer rather than repeated inside every page.

---

# 10. Layouts

The application should use layouts to avoid duplicating persistent UI.

Example:

```text
PublicLayout
    └── Public Page

AuthLayout
    └── Login / Register

AppLayout
    ├── Header
    ├── Navigation
    └── Page Content
```

A protected page should therefore look conceptually like:

```text
AppLayout
    │
    └── DiscoveryPage
```

rather than having `DiscoveryPage` implement its own navigation.

---

# 11. API Boundary

The frontend communicates with backend services through a dedicated API layer.

The flow should be:

```text
Page
  ↓
Feature Component
  ↓
Feature Hook
  ↓
Feature API Module
  ↓
Shared API Client
  ↓
Backend API
```

Components should **not** directly perform HTTP requests.

Avoid:

```text
Component
    ↓
fetch()
```

Prefer:

```text
Component
    ↓
usePosts()
    ↓
postsApi.getPosts()
    ↓
apiClient
```

---

# 12. API Client

The shared API client is responsible for common HTTP behavior.

For example:

```text
services/api/
├── client
├── auth
├── users
├── restaurants
├── posts
├── discovery
├── messaging
├── notifications
└── orders
```

The shared client handles concerns such as:

* base URL;
* request configuration;
* authentication headers/cookies;
* serialization;
* common error handling;
* response parsing.

Domain-specific API modules define the endpoints required by each feature.

---

# 13. Backend Service Boundary

The frontend should not depend on internal backend service implementation.

For example:

```text
Frontend
    │
    ├── Discovery API
    ├── Posts API
    ├── Users API
    ├── Restaurant API
    └── Messaging API
```

The frontend does not need to know:

```text
Discovery Service
    ├── RabbitMQ
    ├── database
    ├── ranking logic
    └── internal workers
```

Those are backend concerns.

The frontend only consumes the API contract exposed to it.

---

# 14. API Contracts

API responses should be represented by frontend types.

Example:

```ts
type Post = {
    id: string;
    author: User;
    content: string;
    media: Media[];
    createdAt: string;
    likesCount: number;
    commentsCount: number;
};
```

The frontend should not invent fields that the backend does not provide.

If the API contract changes, the corresponding frontend types and API module should be updated together.

---

# 15. State Strategy

Not all state should be managed the same way.

State should be divided into four categories.

## 15.1 Server state

Data originating from backend services.

Examples:

```text
Posts
Users
Restaurants
Messages
Notifications
Menus
```

Server state should be managed through the application's data-fetching/query mechanism rather than manually duplicating server data across components.

Conceptually:

```text
Backend
   ↓
Query / Cache
   ↓
Components
```

The exact query library can be selected during implementation.

---

## 15.2 Local UI state

Temporary state belonging to a component.

Examples:

```text
Modal open/closed
Dropdown open/closed
Input value
Selected tab
Expanded section
```

This should remain local whenever possible.

Avoid putting simple UI state into global state.

---

## 15.3 Authentication state

Authentication is application-level state.

It includes:

```text
Authenticated / unauthenticated
Current user
Session state
Authentication loading state
```

Authentication should be accessible to the application without requiring every feature to implement its own authentication mechanism.

---

## 15.4 Shared client state

Some state may genuinely need to be shared across unrelated components.

Potential examples:

```text
Current UI preferences
Global navigation state
Draft state
Application-level filters
```

Global state should be introduced only when there is a demonstrated need.

Do not create a global store simply because the application might eventually need one.

---

# 16. State Ownership Rule

Use the smallest scope possible.

```text
Component state
    ↓
Feature state
    ↓
Application state
```

For example:

A modal's open state:

```text
Component state
```

A discovery filter shared between several discovery components:

```text
Feature state
```

Current authenticated user:

```text
Application state
```

This prevents the global state layer from becoming a dumping ground.

---

# 17. Loading, Empty and Error States

Every server-driven feature should explicitly handle:

```text
Loading
Success
Empty
Error
```

For example:

```text
DiscoveryFeed
├── LoadingFeed
├── EmptyFeed
├── FeedError
└── FeedContent
```

These states should be designed rather than treated as afterthoughts.

The same principle applies to mutations:

```text
Idle
Submitting
Success
Error
```

---

# 18. Design System Integration

The frontend design system should mirror the Figma design system.

The implementation should include:

```text
Design Tokens
├── Colors
├── Typography
├── Spacing
├── Border Radius
├── Shadows
└── Breakpoints
```

The frontend should use these tokens rather than arbitrary values whenever possible.

The goal is:

```text
Figma Design System
        ↕
Frontend Design System
```

Both should use the same conceptual naming.

---

# 19. Responsive Design

The frontend should be designed mobile-first where appropriate.

Components should not assume a fixed desktop layout.

Responsive behavior should be defined at the component or layout level.

For example:

```text
Desktop
├── Sidebar
├── Wide content
└── Multi-column discovery

Mobile
├── Bottom navigation
├── Full-width content
└── Single-column / masonry content
```

Responsive behavior should follow the design system and page designs rather than being implemented independently by each developer.

---

# 20. Feature Example — Discovery

The discovery feature may eventually look like:

```text
features/discovery/
├── components/
│   ├── DiscoveryFeed
│   ├── DiscoveryFilters
│   └── DiscoveryItem
│
├── hooks/
│   └── useDiscoveryFeed
│
├── api/
│   └── discoveryApi
│
├── types/
│   └── discovery
│
└── utils/
```

The page then becomes:

```text
DiscoveryPage
│
├── DiscoveryHeader
├── DiscoveryFilters
└── DiscoveryFeed
      │
      ├── PostCard
      ├── PostCard
      ├── RestaurantCard
      └── ...
```

The discovery feature owns how discovery data is consumed.

The generic UI layer owns how buttons, cards, images, etc. render.

---

# 21. Feature Example — Posts

```text
features/posts/
├── components/
│   ├── PostCard
│   ├── PostHeader
│   ├── PostMedia
│   ├── PostActions
│   └── PostComposer
│
├── hooks/
│   ├── usePost
│   ├── usePosts
│   ├── useCreatePost
│   └── useLikePost
│
├── api/
│   └── postsApi
│
└── types/
    └── post
```

This allows post functionality to be reused by:

```text
Discovery
Profile
Restaurant
Post Detail
Search
```

without duplicating implementation.

---

# 22. Implementation Strategy

The frontend should not be implemented page-by-page in arbitrary order.

Implementation should proceed from infrastructure toward a complete vertical slice.

## Phase 1 — Foundation

```text
Project setup
Design tokens
Global styles
Typography
Routing
Application providers
API client
Environment configuration
```

---

## Phase 2 — UI Foundation

Implement the most fundamental components:

```text
Button
Input
Textarea
Icon
Avatar
Image
Card
Badge
Modal
Dropdown
Tabs
Skeleton
Feedback components
```

The exact list should follow the existing component inventory.

---

## Phase 3 — Application Shell

Implement:

```text
Header
Navigation
Sidebar / Mobile Navigation
AppLayout
AuthLayout
PublicLayout
```

Then establish the initial route structure.

---

## Phase 4 — Domain/API Foundation

Define:

```text
Domain types
API modules
Authentication handling
Server-state strategy
Error handling
Loading strategy
```

At this stage the frontend should be able to communicate with backend APIs even if the full UI does not yet exist.

---

# 23. Phase 5 — First Vertical Slice

The first complete feature should be a representative product flow.

Recommended initial flow:

```text
Discovery
   ↓
Post
   ↓
Post Detail
   ↓
User / Restaurant
```

This should be implemented end-to-end:

```text
Figma
  ↓
Components
  ↓
Page
  ↓
Frontend API
  ↓
Backend API
  ↓
Real data
```

This phase is important because it validates the architecture before the rest of the application is built.

---

# 24. Phase 6 — Remaining Features

After the first vertical slice has validated the architecture, implement the remaining features:

```text
Authentication
Profiles
Restaurants
Posts
Discovery
Messaging
Notifications
Orders
Settings
```

Features should be implemented as complete vertical slices rather than building all frontend components first.

---

# 25. Development Workflow

For each feature:

```text
1. Review Figma design
        ↓
2. Identify required components
        ↓
3. Check existing component inventory
        ↓
4. Create missing reusable primitives
        ↓
5. Create feature components
        ↓
6. Define API contract
        ↓
7. Implement feature hooks/API
        ↓
8. Compose page
        ↓
9. Implement loading/error/empty states
        ↓
10. Test responsive behavior
        ↓
11. Validate against Figma
```

This keeps design, architecture, and implementation connected.

---

# 26. What Should NOT Happen

### Avoid one giant components directory

Do not put every component into:

```text
components/
├── Button
├── PostCard
├── RestaurantCard
├── MessageThread
├── ...
```

Feature-specific components should belong to their feature.

---

### Avoid API calls inside presentation components

Avoid:

```text
PostCard
    ↓
fetch()
```

Prefer:

```text
usePost()
    ↓
postsApi
```

---

### Avoid unnecessary global state

Not everything needs to go into a global store.

Prefer local state unless multiple parts of the application genuinely need the same state.

---

### Avoid duplicating backend business logic

The frontend should not independently reproduce backend rules.

---

### Avoid building the entire component library before the product

The component inventory is a guide.

Components should be implemented progressively as real features require them.

---

# 27. Definition of Done for a Feature

A feature is considered implemented when:

* Its route exists where applicable.
* Its page is responsive.
* Its components follow the design system.
* API interactions go through the API boundary.
* Loading states exist.
* Empty states exist where applicable.
* Error states exist.
* Authentication/authorization requirements are respected.
* Server state is handled appropriately.
* Components are reusable where reuse is justified.
* The implementation has been validated against the Figma design.
* No unnecessary business logic has been moved into the frontend.

---

# 28. Target Architecture

The resulting frontend should conceptually look like:

```text
                         FRONTEND
                            │
             ┌──────────────┴──────────────┐
             │                             │
         Application                    Pages
             │                             │
       ┌─────┴─────┐                ┌────┴────┐
       │           │                │         │
    Layouts    Providers        Features    Composition
       │                              │
       │                    ┌─────────┼─────────┐
       │                    │         │         │
       │                  Posts    Discovery  Restaurants
       │                    │         │         │
       │                    └─────────┼─────────┘
       │                              │
       │                          Hooks/API
       │                              │
       └──────────────────────────────┤
                                      │
                                API Boundary
                                      │
                                      ▼
                              Backend Services
```

The key architectural boundary is:

```text
UI
 ↓
Features
 ↓
API layer
 ↓
Backend
```

while reusable visual infrastructure remains independent:

```text
Design Tokens
 ↓
UI Components
```

This gives the frontend enough structure to scale with the rest of the application's service architecture without prematurely over-engineering it.

