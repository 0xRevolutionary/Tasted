# Data Ownership

## Purpose

This document defines how data is owned and managed across the platform's microservices.

The main goal is to establish clear **sources of truth** and prevent services from becoming coupled through shared databases or duplicated authoritative data.

The core rule is:

> A service owns its data and is the only service allowed to directly modify that data.

Other services may reference, query, or maintain derived copies of that data when necessary, but ownership remains with the source service.

---

## Data Ownership Principles

### 1. One Source of Truth

Every piece of authoritative business data has one owning service.

For example:

* Users & Identity owns user accounts and profiles.
* Restaurant owns restaurants, menus, and menu items.
* Social owns posts and conversations.
* Discovery owns search and recommendation indexes.

Other services must not create competing authoritative versions of the same data.

---

### 2. Database-per-Service

Each business service owns its own database.

```text
Users & Identity ──────► Users DB

Restaurant ────────────► Restaurant DB

Social ────────────────► Social DB

Discovery ─────────────► Discovery DB

Notifications ────────► Notifications DB

Administration ───────► Administration DB
```

A service must never directly access another service's database.

This means:

* no cross-service SQL queries
* no shared database tables
* no foreign keys between service databases
* no database-level joins across services
* no direct database writes into another service

Cross-service data access happens through service APIs or asynchronous events.

---

## Ownership by Service

### Users & Identity

Users & Identity is the source of truth for user identity and account-related data.

It owns:

* user accounts
* credentials
* authentication state
* sessions
* roles
* user profiles
* profile preferences
* privacy settings
* user lifecycle state
* following relationships
* user-related statistics

Example:

```text
Users & Identity
├── User
├── Credentials
├── Session
├── Role
├── UserProfile
├── Follow
└── UserPreferences
```

Other services may store a `user_id` reference but do not own the user's identity or profile.

---

### Restaurant

Restaurant is the source of truth for business and restaurant-related data.

It owns:

* restaurant identity
* restaurant profile
* location
* contact information
* opening hours
* cuisines
* price range
* restaurant status
* menus
* menu items
* menu item availability
* order requests

Example:

```text
Restaurant
├── Restaurant
├── Menu
├── MenuItem
└── OrderRequest
```

The Restaurant service also owns the relationship between a business account and its restaurant.

The platform currently assumes:

```text
Business Account
      │
      └── Restaurant
```

One business account owns one restaurant.

---

### Social

Social is the source of truth for social content and communication.

It owns:

* Food Lover Posts
* Food Business Posts
* post lifecycle
* post authorship
* post references
* likes
* comments
* shares
* conversations
* conversation participants
* messages

Example:

```text
Social
├── Post
├── Like
├── Comment
├── Share
├── Conversation
└── Message
```

Social may reference users, restaurants, and menu items, but those entities remain owned by their respective services.

For example:

```text
Post
├── author_id ───────► Users & Identity
├── restaurant_id ───► Restaurant
└── menu_item_id ────► Restaurant
```

These references do not transfer ownership.

---

### Discovery

Discovery owns **derived discovery data**, not the entities being discovered.

It owns:

* search indexes
* search documents
* ranking data
* recommendation data
* discovery-specific read models
* other derived discovery data

For example:

```text
Restaurant Service
       │
       │ RestaurantUpdated
       ▼
Message Broker
       │
       ▼
Discovery
       │
       ▼
Restaurant Search Index
```

Discovery may maintain information such as:

```text
RestaurantSearchDocument
├── restaurant_id
├── name
├── cuisines
├── location
├── rating
└── ranking_features
```

This copy is **not authoritative**.

If the Discovery database is lost, it must be possible to rebuild it from authoritative services and their events/data.

---

### Notifications

Notifications owns notification-related state.

It owns:

* notification records
* read/unread state
* notification preferences
* delivery state
* notification metadata
* notification history

Example:

```text
Notifications
├── Notification
├── NotificationPreference
└── DeliveryState
```

Notifications does not own the event that caused a notification.

For example:

```text
PostLiked
    │
    ▼
Notifications
    │
    └── creates notification
```

The Social service remains the owner of the like.

---

### Administration

Administration owns administrative and moderation workflow data.

It owns:

* moderation reports
* moderation decisions
* administrative actions
* audit records
* moderation workflow state

It does **not** become the owner of the users, restaurants, posts, or comments that it moderates.

For example:

```text
Administration
      │
      │ suspend user
      ▼
Users & Identity
      │
      └── updates user state
```

The user remains owned by Users & Identity.

Similarly:

```text
Administration
      │
      │ suspend restaurant
      ▼
Restaurant
      │
      └── updates restaurant state
```

Administration records the administrative action, while the owning service changes the actual business entity.

---

## Ownership Summary

| Data                        | Owning Service   |
| --------------------------- | ---------------- |
| User accounts               | Users & Identity |
| Credentials                 | Users & Identity |
| Sessions                    | Users & Identity |
| Roles                       | Users & Identity |
| User profiles               | Users & Identity |
| Following relationships     | Users & Identity |
| Restaurants                 | Restaurant       |
| Menus                       | Restaurant       |
| Menu items                  | Restaurant       |
| Order requests              | Restaurant       |
| Food Lover Posts            | Social           |
| Food Business Posts         | Social           |
| Likes                       | Social           |
| Comments                    | Social           |
| Shares                      | Social           |
| Conversations               | Social           |
| Messages                    | Social           |
| Search indexes              | Discovery        |
| Recommendation data         | Discovery        |
| Ranking data                | Discovery        |
| Notifications               | Notifications    |
| Notification preferences    | Notifications    |
| Notification delivery state | Notifications    |
| Moderation reports          | Administration   |
| Moderation decisions        | Administration   |
| Administrative actions      | Administration   |
| Audit records               | Administration   |

---

## Cross-Service References

Services will frequently need to refer to entities owned by another service.

A reference should normally contain the owning entity's identifier.

For example:

```text
Post
├── id
├── author_id
├── restaurant_id
└── menu_item_id
```

Where:

* `author_id` references Users & Identity
* `restaurant_id` references Restaurant
* `menu_item_id` references Restaurant

These are **references, not ownership relationships**.

The Social service must not create or modify the referenced user, restaurant, or menu item directly.

---

## Referential Integrity Across Services

Traditional database foreign keys cannot enforce relationships between service databases.

For example:

```text
Social DB
    Post.restaurant_id
          │
          X
          │
Restaurant DB
```

There is intentionally no cross-database foreign key.

Instead, referential validation happens through service communication.

For example, when creating a Food Lover Post:

```text
Client
  │
  ▼
Social
  │
  ├── validate user ───────► Users & Identity
  │
  └── validate restaurant ─► Restaurant
  │
  ▼
Create Post
```

The exact validation strategy may evolve as asynchronous workflows are introduced.

---

## Data Duplication

Data duplication is allowed when it serves a clear purpose, but duplicated data must have a defined source of truth.

For example, Discovery may store:

```text
restaurant_id
restaurant_name
cuisines
location
```

while Restaurant remains the source of truth.

The duplicated fields are considered **derived data**.

The rule is:

> Duplicated data may be read locally, but it must not become an independent source of truth.

---

## Derived Data

Derived data is data that can be recreated from authoritative data.

Examples include:

* search indexes
* recommendation features
* ranking scores
* feed read models
* cached representations
* notification projections

Derived data may become temporarily stale.

This is an accepted consequence of the distributed architecture.

For example:

```text
Restaurant
   │
   │ RestaurantUpdated
   ▼
Message Broker
   │
   ▼
Discovery
   │
   ▼
Updated Search Index
```

The Restaurant service does not need to synchronously update Discovery before completing the restaurant update.

---

## Events and Data Ownership

Domain events originate from the service that owns the underlying data.

Examples:

```text
Restaurant ──► RestaurantUpdated
Social ──────► PostPublished
Social ──────► PostLiked
Users ───────► FollowCreated
```

The producing service remains the owner of the event's underlying business data.

Consumers use events to:

* update derived data
* trigger notifications
* maintain read models
* react to business changes

Consumers must not interpret receiving an event as ownership of the underlying entity.

---

## Administrative Actions

Administrative operations require special handling because Administration can act on data owned by other services.

The ownership model remains:

```text
Administration
      │
      │ command
      ▼
Owning Service
      │
      │ state change
      ▼
Owned Data
```

For example:

```text
Admin
  │
  ▼
Administration
  │
  │ Suspend Restaurant
  ▼
Restaurant
  │
  ├── updates restaurant status
  └── emits RestaurantSuspended
```

Administration records the administrative action, but Restaurant remains the source of truth for restaurant state.

Administration must never perform:

```text
Administration
      │
      X
      ▼
Restaurant DB
```

---

## Deletion and Lifecycle

Entity deletion must also respect ownership.

A service may delete or deactivate only the data it owns.

When an entity is removed, other services may need to react to the corresponding event.

Example:

```text
Users & Identity
      │
      │ UserDeleted
      ▼
Message Broker
      │
      ├──► Social
      ├──► Discovery
      └──► Notifications
```

Each consumer decides how to handle the deletion within its own data.

Possible strategies include:

* deleting references
* anonymizing data
* marking data as unavailable
* rebuilding derived records

The owning service remains responsible for the authoritative lifecycle.

---

## Caching

Caching does not transfer ownership.

A service may cache data from another service when necessary for performance.

For example:

```text
Social
  │
  ├── request user data ──► Users & Identity
  │
  └── local cache
```

The cached copy is not authoritative.

Caches must therefore be treated as disposable and refreshable.

---

## Consistency Model

The platform uses a combination of consistency models.

### Stronger consistency

Used when the operation requires an immediate authoritative result.

Examples:

* authentication
* authorization
* creating a restaurant
* creating a menu item
* submitting an order request
* sending a message

### Eventual consistency

Used for derived or secondary information.

Examples:

* search indexes
* recommendation data
* ranking
* feed read models
* notifications
* analytics-style projections

This distinction prevents the system from requiring synchronous coordination for every operation.

---

## What Services Must Not Do

Services must not:

* directly access another service's database
* modify another service's data
* create competing sources of truth
* assume references are database foreign keys
* treat cached data as authoritative
* treat Discovery data as canonical
* use Administration as an owner of moderated entities
* require every cross-service operation to be synchronous
* duplicate business ownership simply for convenience

---

## Ownership Decision Rules

When deciding where new data belongs, ask:

1. **Which service owns the business capability?**
2. **Which service is responsible for changing the data?**
3. **Would this data still exist if another service disappeared?**
4. **Is this authoritative data or derived data?**
5. **Which service should validate its invariants?**
6. **Who should emit the domain event when it changes?**

The service that can answer these questions consistently should normally be the owner.

---

## Current Ownership Decisions

| Decision                                  | Rationale                                                                        |
| ----------------------------------------- | -------------------------------------------------------------------------------- |
| Each service owns its own database        | Prevents shared persistence coupling                                             |
| Users & Identity owns following           | Following is part of the user relationship model                                 |
| Restaurant owns menus and menu items      | They form one cohesive restaurant management boundary                            |
| Restaurant owns order requests            | Ordering currently concerns requests to restaurants rather than full fulfillment |
| Social owns posts and conversations       | Both represent user-to-user/business interaction                                 |
| Discovery owns only derived data          | Search and recommendations depend on data owned elsewhere                        |
| Notifications owns notification state     | Delivery and notification lifecycle are independent concerns                     |
| Administration owns moderation workflows  | Administrative actions span multiple business services                           |
| No cross-service foreign keys             | Services must remain independently deployable                                    |
| References use IDs                        | Services need references without transferring ownership                          |
| Derived data may be eventually consistent | Immediate synchronization is unnecessary for secondary views                     |
| Caches are disposable                     | Cached data is not authoritative                                                 |

---

## Architectural Rule

The platform follows one fundamental data ownership rule:

> **The service that owns a piece of data is the only service responsible for changing its authoritative state.**

Other services communicate with the owner through APIs or events and may maintain references, caches, or derived representations without taking ownership.

