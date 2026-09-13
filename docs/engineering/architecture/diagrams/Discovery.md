# Discovery Service

> **Category:** Architecture
>
> **Status:** MVP
>
> **service:** Restaurant

## Purpose

The **Discovery Service** provides search, ranking, and recommendation capabilities across the platform.

Unlike most other services, Discovery does not act as the source of truth for the entities it exposes. Instead, it consumes information owned by other services and maintains derived data optimized for discovery.

The service is responsible for:

- Search
- Search indexes
- Filtering
- Ranking
- Recommendations
- Discovery-oriented derived data

---

# Responsibilities

| Responsibility | Description |
|---|---|
| Search | Find restaurants, menu items, users, and posts |
| Search Indexing | Maintain derived searchable representations of platform entities |
| Filtering | Apply discovery filters such as cuisine, price range, and other relevant attributes |
| Ranking | Order search and discovery results according to relevance and other signals |
| Recommendations | Generate personalized or contextual recommendations |
| Derived Data | Maintain data optimized for discovery and ranking |

Discovery does **not** own the entities being discovered.

---

# Class Model

Discovery's data model is intentionally different from the other services.

It does not contain canonical `Restaurant`, `User`, `MenuItem`, or `Post` entities.

Instead, it maintains derived representations of those entities.

```mermaid
classDiagram
    class SearchDocument {
        -UUID id
        -EntityType entity_type
        -UUID entity_id
        -string title
        -string description
        -string[] searchable_text
        -string[] categories
        -Location location
        -SearchMetadata metadata
        -DateTime indexed_at
        -DateTime updated_at
    }

    class RankingProfile {
        -UUID user_id
        -DiscoverySignals signals
        -DateTime updated_at
    }

    class Recommendation {
        -UUID id
        -UUID user_id
        -EntityType entity_type
        -UUID entity_id
        -float score
        -string reason
        -DateTime generated_at
        -DateTime expires_at
    }

    SearchDocument ..> RankingProfile : ranked by
    RankingProfile ..> Recommendation : influences
````

The exact implementation of ranking and recommendations may change as the product evolves. The model above represents the architectural responsibilities rather than a fixed implementation.

---

# SearchDocument

A `SearchDocument` is a discovery-oriented representation of an entity owned by another service.

For example, a Restaurant owned by the Restaurant Service may be represented inside Discovery as:

```text
SearchDocument
-------------------------
entity_type = RESTAURANT
entity_id   = restaurant-123
title       = "Sushi House"
description = "Japanese restaurant..."
categories  = ["Japanese", "Sushi"]
location    = ...
metadata    = ...
```

The same mechanism can represent other searchable entities:

```text
SearchDocument
    ├── Restaurant
    ├── MenuItem
    ├── User
    └── Post
```

The `entity_id` refers to the canonical entity in its owning service.

Discovery does not become the owner of that entity.

---

# Searchable Entities

The current product supports searching across:

```text
Search
├── Restaurants
├── Menu Items
├── Users
└── Posts
```

Therefore Discovery maintains searchable representations for all four.

### Restaurants

Source of truth:

```text
Restaurant Service
    └── Restaurant
```

Discovery may index information such as:

* restaurant name
* description
* cuisine
* price range
* location
* opening information
* other searchable restaurant attributes

---

### Menu Items

Source of truth:

```text
Restaurant Service
    └── MenuItem
```

Discovery may index:

* menu item name
* description
* price
* restaurant reference
* relevant categories
* availability where appropriate

---

### Users

Source of truth:

```text
Users & Identity
    └── User
```

Discovery may index information such as:

* username
* display/profile information
* other publicly searchable attributes

Private account information must not be indexed.

---

### Posts

Source of truth:

```text
Social Service
    └── Post
```

Discovery may index:

* caption
* referenced restaurant
* referenced menu item
* post metadata
* searchable content

The post itself remains owned by Social.

---

# SearchDocument Ownership

`SearchDocument` is **derived data**.

For example:

```text
Restaurant Service
       │
       │ RestaurantCreated
       │ RestaurantUpdated
       ▼
   Discovery
       │
       ▼
 SearchDocument
```

The same principle applies to other services:

```text
Users & Identity ──────┐
                       │
Restaurant ────────────┼──> Discovery ──> Search Index
                       │
Social ────────────────┘
```

If the source entity changes, Discovery updates its corresponding representation.

If necessary, the search index should be rebuildable from authoritative service data.

---

# Entity Type

`SearchDocument.entity_type` identifies the type of entity represented by the document.

Possible values currently include:

```text
RESTAURANT
MENU_ITEM
USER
POST
```

The combination of:

```text
entity_type + entity_id
```

identifies the source entity represented by a search document.

---

# Ranking

Search results should not necessarily be returned in arbitrary order.

Discovery is responsible for ranking results according to the context of the request.

Ranking may consider factors such as:

* textual relevance
* filters
* popularity
* freshness
* location
* user preferences
* user interactions
* other discovery signals

The exact ranking algorithm is intentionally not defined at the service-boundary level.

Ranking logic may evolve independently from the source services.

---

# RankingProfile

A `RankingProfile` represents derived information that may be useful when producing personalized results.

```text
RankingProfile
├── user_id
├── discovery signals
└── updated_at
```

It is important that this is **not** the user's authoritative profile.

For example, user preferences such as:

```text
preferred_cuisines
preferred_price_range
languages
```

belong to **Users & Identity**.

Discovery may consume those preferences when calculating rankings or recommendations, but it does not become their source of truth.

---

# Recommendations

Recommendations answer a different question from search.

### Search

The user explicitly asks for something:

```text
"pizza"
```

Discovery searches its indexes and returns relevant results.

### Recommendations

Discovery proactively determines what may be relevant to the user:

```text
User
  +
Preferences
  +
Interactions
  +
Social signals
  +
Restaurant/Menu data
  +
Ranking
       ↓
Recommendations
```

A `Recommendation` represents a derived result for a user.

```text
Recommendation
├── user_id
├── entity_type
├── entity_id
├── score
├── reason
├── generated_at
└── expires_at
```

The recommended entity remains owned by its original service.

For example:

```text
Recommendation
    entity_type = RESTAURANT
    entity_id   = restaurant-123
```

does not make Discovery the owner of `restaurant-123`.

---

# Discovery Signals

Recommendations and ranking may eventually use signals originating from multiple services.

Examples include:

### Users & Identity

* user preferences
* following relationships
* profile information

### Restaurant

* restaurant attributes
* cuisines
* price range
* menu items
* availability-related information

### Social

* posts
* likes
* comments
* other social interactions

These signals can be consumed through service APIs or events depending on whether the information is needed synchronously or can be processed asynchronously.

---

# Service Interaction

Discovery primarily consumes information from the other services.

```mermaid
flowchart LR
    U[Users & Identity]
    R[Restaurant]
    S[Social]

    D[Discovery]

    I[(Search Index)]
    RD[(Recommendation Data)]

    U -->|user and preference data| D
    R -->|restaurant and menu data| D
    S -->|post and social signals| D

    D --> I
    D --> RD
```

Discovery then exposes capabilities to the application:

```mermaid
flowchart LR
    Client[Client]

    D[Discovery]

    I[(Search Index)]
    RD[(Recommendation Data)]

    Client -->|Search| D
    Client -->|Recommendations| D

    D --> I
    D --> RD

    D -->|Results| Client
```

---

# Cross-Service Data Ownership

Discovery references entities owned by other services.

| Entity         | Source of Truth  |
| -------------- | ---------------- |
| User           | Users & Identity |
| Restaurant     | Restaurant       |
| Menu Item      | Restaurant       |
| Post           | Social           |
| SearchDocument | Discovery        |
| RankingProfile | Discovery        |
| Recommendation | Discovery        |

Discovery must never directly modify the source entities.

For example:

```text
Discovery
    │
    ├── reads/indexes Restaurant
    │
    └── does NOT modify Restaurant
```

If a restaurant needs to be changed, the request must go to the Restaurant Service.

---

# Data Consistency

Discovery data is intentionally **eventually consistent** with the source services.

For example:

```text
Restaurant Service
       │
       │ RestaurantUpdated
       ▼
Discovery
       │
       ▼
SearchDocument updated
```

There may be a short delay between the source entity changing and its searchable representation being updated.

This is acceptable because Discovery contains derived data rather than authoritative business state.

The source service remains authoritative.

---

# Derived Data

Discovery data should be considered rebuildable whenever practical.

For example:

```text
Source Services
      │
      │ events / synchronization
      ▼
Discovery
      │
      ▼
Search Index
```

If the search index is lost or corrupted, it should be possible to reconstruct it from the authoritative data.

This prevents Discovery from becoming a hidden source of truth.

---

# Architectural Decisions

| Decision                                                | Reason                                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Discovery does not own Restaurants                      | Restaurant Service is the source of truth                                                   |
| Discovery does not own Menu Items                       | Restaurant Service owns menus and menu items                                                |
| Discovery does not own Users                            | Users & Identity owns user identity and profile data                                        |
| Discovery does not own Posts                            | Social owns posts                                                                           |
| Search documents are derived                            | Discovery optimizes data for retrieval rather than ownership                                |
| Search covers Restaurants, Menu Items, Users, and Posts | Matches the current product search model                                                    |
| User preferences remain in Users & Identity             | Preferences are part of the user's profile                                                  |
| Discovery may consume user preferences                  | They can improve personalization and ranking                                                |
| Recommendations are derived                             | Recommendation results are generated from source data and signals                           |
| Discovery data may be eventually consistent             | Search and recommendation data does not need transactional consistency with source services |
| Search indexes should be rebuildable                    | Prevents derived infrastructure from becoming a source of truth                             |
| Ranking logic belongs to Discovery                      | Ranking is a discovery concern                                                              |
| Recommendation logic belongs to Discovery               | Recommendations are a discovery concern                                                     |

---

# Service Boundary

Discovery **owns**:

```text
Search Indexes
Search Documents
Ranking Logic
Discovery Signals
Recommendation Data
```

It does **not** own:

```text
Users
Accounts
Following
Restaurants
Menus
Menu Items
Posts
Comments
Likes
Conversations
Messages
Orders
Notifications
Administrative Data
```

---

# What Discovery Does Not Do

Discovery does not:

* create or modify users
* authenticate users
* manage user profiles
* create or modify restaurants
* manage menus
* manage menu items
* create or modify posts
* manage comments or likes
* manage conversations
* process orders
* send notifications
* perform moderation

Instead, it consumes information from the services responsible for those capabilities.

---

# Future Evolution

Discovery may eventually evolve to support:

* personalized home feeds
* location-aware discovery
* semantic search
* typo-tolerant search
* advanced filtering
* recommendation models
* popularity scoring
* trending content
* personalized ranking
* search history
* user behavioral signals
* machine-learning-based recommendations

These capabilities should remain within Discovery as long as they represent discovery, search, ranking, or recommendation responsibilities.

If a capability becomes an independent business domain with its own lifecycle and ownership requirements, its service boundary can be reconsidered.

---

# Related Services

* **Users & Identity** — source of truth for users, preferences, and following
* **Restaurant** — source of truth for restaurants, menus, and menu items
* **Social** — source of truth for posts and social interactions
* **Notifications** — may consume discovery-related events when notifications are required
* **Administration** — may request moderation or administrative actions affecting discoverability


