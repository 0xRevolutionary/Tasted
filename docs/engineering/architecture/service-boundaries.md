# Service Boundaries

## Purpose

This document defines the ownership boundaries of the platform's backend services.

Each service has:

* a clear business responsibility
* authoritative ownership over specific data
* defined responsibilities
* explicit non-responsibilities

The purpose is to prevent overlapping ownership, shared databases, and unclear service responsibilities.

---

# Services

The platform currently consists of six business services:

1. **Users & Identity**
2. **Restaurant**
3. **Social**
4. **Discovery**
5. **Notifications**
6. **Administration**

Infrastructure components such as Nginx, the Message Broker, and Vault are not business services and therefore do not own product data.

---

# 1. Users & Identity

## Responsibility

Users & Identity owns the identity and account-related aspects of the platform.

It answers:

> Who is this user, and what is this user allowed to do?

## Owns

* user accounts
* authentication
* credentials
* sessions
* roles
* authorization-related identity data
* user profiles
* user preferences
* privacy settings
* following relationships
* user lifecycle
* user-related statistics

Example:

```text id="c4f2v1"
Users & Identity
├── Account
├── Authentication
├── Sessions
├── Roles
├── Profile
├── Preferences
├── Privacy
├── Following
└── User statistics
```

## Does Not Own

* restaurants
* restaurant business information
* menus
* menu items
* order requests
* posts
* comments
* likes
* conversations
* messages
* search indexes
* recommendations
* notifications
* moderation state

A user account may be associated with a restaurant, but the restaurant itself belongs to the Restaurant service.

---

# 2. Restaurant

## Responsibility

Restaurant owns the business-side representation of restaurants and the capabilities directly associated with operating their presence on the platform.

It answers:

> What does this restaurant offer, and what requests has it received?

## Owns

* restaurant identity
* restaurant business profile
* restaurant description
* restaurant location
* contact information
* operating hours
* cuisines
* price range
* restaurant status
* restaurant media references
* menus
* menu items
* menu item availability
* order requests

Example:

```text id="1v9z5r"
Restaurant
├── Restaurant
│   ├── Business information
│   ├── Location
│   ├── Operating information
│   └── Status
│
├── Menus
│
├── Menu Items
│
└── Order Requests
```

## Does Not Own

* user accounts
* authentication
* user profiles
* following relationships
* posts
* conversations
* messages
* likes
* comments
* shares
* search indexes
* recommendations
* notifications
* moderation workflows

---

## Restaurant and User Relationship

A restaurant is operated through a user account, but this does not mean the Users & Identity service owns the restaurant.

The distinction is:

```text id="b1e7sm"
Users & Identity
       │
       │ identifies the account
       ▼
User Account
       │
       │ manages
       ▼
Restaurant Service
       │
       ▼
Restaurant
```

Users & Identity owns **who the account is**.

Restaurant owns **the business entity being managed**.

The current product assumes:

> One business account → one restaurant.

There is currently no restaurant claiming or multi-staff management workflow.

---

# 3. Social

## Responsibility

Social owns the platform's social interaction layer.

It answers:

> What are users and businesses sharing and how are they interacting with each other?

## Owns

### Posts

* Food Lover Posts
* Food Business Posts
* post content
* post lifecycle
* post authorship references
* restaurant references
* menu item references
* media references

### Interactions

* likes
* comments
* shares

### Conversations

* conversations
* participants
* messages
* message lifecycle

Example:

```text id="j5r3tq"
Social
├── Posts
│   ├── Food Lover Posts
│   └── Food Business Posts
│
├── Likes
├── Comments
├── Shares
│
└── Conversations
    ├── Participants
    └── Messages
```

## Does Not Own

* user accounts
* user profiles
* restaurants
* menus
* menu items
* order requests
* search indexes
* recommendations
* notifications
* moderation workflows

---

## Post References

A post may reference entities owned by other services.

For example:

```text id="z2n8kq"
Food Lover Post
├── author_id
├── restaurant_id
└── menu_item_id
```

These references do not transfer ownership.

The ownership remains:

```text id="7b8c4m"
author_id
   └──► Users & Identity

restaurant_id
   └──► Restaurant

menu_item_id
   └──► Restaurant
```

Social owns the **post**, not the entities referenced by the post.

---

# 4. Discovery

## Responsibility

Discovery owns the platform's search and recommendation capabilities.

It answers:

> What content and entities should be surfaced to the user?

## Owns

* search indexes
* search documents
* search-specific read models
* ranking logic
* recommendation logic
* recommendation models/data
* discovery-specific derived data

Discovery can index:

* users
* restaurants
* menu items
* posts

## Does Not Own

* users
* restaurants
* menu items
* posts
* conversations
* messages
* notifications

These entities remain owned by their respective source services.

---

## Discovery Data

Discovery data is **derived data**.

For example:

```text id="p8w5mz"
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
Restaurant Search Document
```

If Discovery loses its index, it must be possible to rebuild it from the authoritative services.

Discovery must therefore never become the only source of truth for an entity.

---

# 5. Notifications

## Responsibility

Notifications owns the creation, persistence, and delivery of user notifications.

It answers:

> What notifications should a user receive, and what is their current notification state?

## Owns

* notification records
* notification state
* read/unread state
* notification preferences
* notification delivery
* notification delivery state

Example:

```text id="3v6f5p"
Notifications
├── Notification
├── Preferences
├── Delivery
└── Read / Unread state
```

## Does Not Own

* the action that caused a notification
* posts
* comments
* likes
* users
* restaurants
* order requests
* messages

For example, when a user likes a post:

```text id="k1q9vz"
Social
   │
   │ PostLiked
   ▼
Message Broker
   │
   ▼
Notifications
   │
   ▼
Notification
```

Social owns the like.

Notifications owns the resulting notification.

---

# 6. Administration

## Responsibility

Administration owns platform-level administrative and moderation workflows.

It answers:

> What administrative actions have been requested or performed on the platform?

## Owns

* administrative workflows
* moderation workflows
* reports
* moderation decisions
* administrative records
* audit information
* platform-level administrative state

## Manages

Administration may manage or moderate:

* users
* restaurants
* posts
* comments
* other platform content

However, **managing an entity does not mean owning that entity**.

---

## Administration and Ownership

Administration must not directly modify another service's database.

For example:

```text id="s8n4pq"
Administrator
      │
      ▼
Administration
      │
      │ Suspend Restaurant
      ▼
Restaurant Service
      │
      ▼
Restaurant status = Suspended
```

Restaurant remains the owner of the restaurant's state.

Similarly:

```text id="a7r2kc"
Administrator
      │
      ▼
Administration
      │
      │ Remove Post
      ▼
Social
      │
      ▼
Post state updated
```

Social remains the owner of the post.

---

# Ownership Summary

| Data / Capability           | Owner            |
| --------------------------- | ---------------- |
| User account                | Users & Identity |
| Authentication              | Users & Identity |
| User profile                | Users & Identity |
| Following                   | Users & Identity |
| Restaurant                  | Restaurant       |
| Menu                        | Restaurant       |
| Menu item                   | Restaurant       |
| Order request               | Restaurant       |
| Food Lover Post             | Social           |
| Food Business Post          | Social           |
| Like                        | Social           |
| Comment                     | Social           |
| Share                       | Social           |
| Conversation                | Social           |
| Message                     | Social           |
| Search index                | Discovery        |
| Recommendation data         | Discovery        |
| Ranking                     | Discovery        |
| Notification                | Notifications    |
| Notification preferences    | Notifications    |
| Notification delivery state | Notifications    |
| Moderation workflow         | Administration   |
| Report                      | Administration   |
| Administrative/audit record | Administration   |

---

# Cross-Service Ownership Rules

## 1. One Source of Truth

Every business entity has one authoritative owner.

```text id="4y6n2s"
Restaurant ───────► Restaurant Service
Post ─────────────► Social Service
User ─────────────► Users & Identity
```

Other services may reference or derive information from these entities.

---

## 2. References Do Not Transfer Ownership

A service can store another service's identifier without owning the referenced entity.

For example:

```text id="w8h3qk"
Post
└── restaurant_id
```

The presence of `restaurant_id` inside Social does not make Social the owner of the restaurant.

---

## 3. No Direct Cross-Service Database Access

A service must never directly query or modify another service's database.

Incorrect:

```text id="x6d2pk"
Social ────────► Restaurant DB
```

Correct:

```text id="f9q4tz"
Social ────────► Restaurant API
```

or:

```text id="m3v7cx"
Restaurant
    │
    ▼
Message Broker
    │
    ▼
Social
```

depending on the use case.

---

## 4. Derived Data Does Not Become Ownership

A service may maintain a local copy or optimized representation of another service's data.

That copy remains derived.

```text id="n4k8ws"
Restaurant
    │
    ▼
Discovery
    │
    ▼
Search Document
```

If the derived representation is deleted, the original restaurant still exists.

---

## 5. Administration Does Not Transfer Ownership

Administration may request changes to entities owned by other services.

It does not directly own or mutate those entities.

```text id="p7m3xr"
Administration
      │
      │ command
      ▼
Owning Service
      │
      ▼
Entity State
```

---

## 6. Infrastructure Does Not Own Business Data

The following are infrastructure components:

* Nginx
* Message Broker
* Vault

They do not own business entities.

Their responsibilities are:

| Component      | Responsibility                        |
| -------------- | ------------------------------------- |
| Nginx          | External routing and reverse proxying |
| Message Broker | Asynchronous event transport          |
| Vault          | Secret management                     |

---

# Service Dependency Model

The services may depend on each other, but dependencies must respect ownership.

A simplified model is:

```text id="k5m8dq"
                 ┌──────────────────┐
                 │ Users & Identity │
                 └────────┬─────────┘
                          │
                          │ identity references
                          ▼
                 ┌──────────────────┐
                 │    Restaurant    │
                 └────────┬─────────┘
                          │
                          │ entity references
                          ▼
                 ┌──────────────────┐
                 │      Social      │
                 └────────┬─────────┘
                          │
                          │ events
                          ▼
                 ┌──────────────────┐
                 │ Message Broker   │
                 └───────┬───┬──────┘
                         │   │
                         ▼   ▼
                 Discovery   Notifications

Administration
      │
      │ commands
      ├────────► Users & Identity
      ├────────► Restaurant
      └────────► Social
```

This is a conceptual dependency model rather than a requirement that every interaction follow this exact direction.

---

# Boundary Decision Rules

When deciding where a new capability belongs, use the following order:

### 1. Who owns the underlying data?

The service that owns the data is the primary candidate.

### 2. Is the capability part of an existing responsibility?

If yes, keep it within that service unless there is a strong reason to separate it.

### 3. Does it require a new source of truth?

If it introduces a new business entity, define its ownership explicitly before implementing it.

### 4. Is the data only derived?

If yes, it may belong to Discovery or another appropriate derived-data service rather than the source service.

### 5. Is it an administrative action?

Administration coordinates the action, but the owning service performs the actual state change.

### 6. Is it infrastructure?

If it provides technical platform capabilities rather than business functionality, it should not become a business service.

---

# Current Boundary Decisions

The following decisions are intentional:

| Decision                                                               | Reason                                                                         |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Users & Identity combines identity and users                           | Account identity and user profile management are closely related               |
| Restaurant combines restaurants, menus, menu items, and order requests | These capabilities share business ownership                                    |
| Social combines posts and conversations                                | Both form the platform's social interaction layer                              |
| Reviews are not a separate service                                     | Food Lover Posts provide the review mechanism                                  |
| Ordering is not a separate service                                     | The platform only handles Order Requests                                       |
| Collections are not a domain/service                                   | The current product uses simple Save functionality instead                     |
| Discovery is separate                                                  | Search and recommendation require derived data and specialized processing      |
| Notifications is separate                                              | Notification processing should not be embedded in every business service       |
| Administration is separate                                             | Platform-wide moderation and administrative workflows cross service boundaries |
| Nginx is the external entry point                                      | No API Gateway is currently required                                           |
| Message Broker is infrastructure                                       | It transports events but does not represent a business domain                  |
| Vault is infrastructure                                                | It manages secrets without owning business data                                |

---

# Boundary Evolution

These boundaries are the current architectural decisions, not permanent constraints.

A service may be split when its responsibilities become sufficiently independent.

A service may also absorb a capability when maintaining a separate boundary introduces unnecessary complexity.

Any future boundary change should explicitly redefine:

* data ownership
* service responsibility
* communication contracts
* database ownership
* dependencies
* migration strategy

The objective is to maintain **clear ownership and useful service boundaries**, not to maximize the number of services.

