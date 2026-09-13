# Architecture Overview

## Purpose

This document provides a high-level overview of the platform's engineering architecture.

It defines:

* the overall architectural style
* the responsibilities of each service
* infrastructure components
* service ownership
* communication patterns
* data ownership principles
* how the architecture maps to the product structure

This document describes the architecture at a high level. Detailed implementation decisions belong in the corresponding architecture and engineering documents.

---

# Architectural Style

The platform follows a **microservices architecture**.

The system is divided into independently deployable services, each responsible for a cohesive set of business capabilities.

The architecture is intentionally designed around **service ownership and boundaries**, rather than creating one service for every product domain or entity.

The current architecture consists of:

### Business Services

1. Users & Identity
2. Restaurant
3. Social
4. Discovery
5. Notifications
6. Administration

### Infrastructure Components

* Nginx / Reverse Proxy
* Message Broker
* Vault
* Service-specific databases

---

# Architectural Principles

The architecture follows these principles:

### 1. Clear Service Ownership

Every piece of business data has one authoritative owner.

Other services may reference or derive data from it, but they do not become owners of that data.

### 2. Database Ownership

Each service owns its own persistence.

Services must not directly access another service's database.

Communication between services happens through defined interfaces or asynchronous events.

### 3. Independent Services

Services should be independently deployable and maintainable.

A change inside one service should not require modifying unrelated services unless their contracts are affected.

### 4. Explicit Communication

Services communicate through:

* synchronous HTTP APIs when an immediate response is required
* asynchronous events through the Message Broker when loose coupling or event-driven processing is beneficial

### 5. Derived Data Is Rebuildable

Search indexes, recommendation data, rankings, caches, and other derived representations are not authoritative sources of business data.

They must be rebuildable from the services that own the underlying data.

### 6. Infrastructure Is Separate From Business Services

Infrastructure components such as Nginx, the Message Broker, and Vault support the platform but do not own business domains.

---

# Service Responsibilities

## Users & Identity

Responsible for:

* user accounts
* authentication
* authorization
* sessions
* roles
* user profiles
* user preferences and privacy settings
* following relationships
* user lifecycle
* user-related statistics

It does not own:

* restaurant business data
* menus or menu items
* posts
* conversations
* order requests
* notifications
* moderation state

---

## Restaurant

Responsible for:

* restaurant information
* restaurant business profile
* location and operating information
* restaurant status
* menus
* menu items
* menu item availability
* order requests

The Restaurant service owns the business-side representation of a restaurant.

It does not own:

* user authentication
* user profiles
* following relationships
* posts
* conversations
* social interactions
* search indexes
* notifications
* administrative workflows

---

## Social

Responsible for:

* Food Lover Posts
* Food Business Posts
* post lifecycle
* post authorship
* post references
* conversations
* participants
* messages
* likes
* comments
* shares

Posts may reference:

* users
* restaurants
* menu items

Those references do not transfer ownership of the referenced entities to Social.

---

## Discovery

Responsible for:

* search
* search indexes
* ranking
* recommendations
* discovery algorithms
* derived read models
* discovery-specific data

Discovery does **not** become the source of truth for the entities it indexes.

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
 Search Index
```

The Restaurant service remains the authoritative owner of the restaurant.

---

## Notifications

Responsible for:

* notification generation
* notification records
* notification state
* read/unread state
* notification preferences
* notification delivery

Notifications generally reacts to events produced by other services.

For example:

```text
Social
  │
  │ PostLiked
  ▼
Message Broker
  │
  ▼
Notifications
```

The Notifications service does not own the action that caused the notification.

---

## Administration

Responsible for platform-level administration and moderation.

This includes:

* administrative workflows
* reports
* moderation
* audit information
* user administration
* restaurant approval/suspension
* content moderation

Administration does **not** own the entities it administers.

For example, if an administrator suspends a restaurant:

```text
Administrator
      │
      ▼
Administration
      │
      │ command
      ▼
Restaurant Service
      │
      ▼
Restaurant state updated
```

The Restaurant service remains the owner of the restaurant's state.

Administration must not directly modify the Restaurant service's database.

---

# Infrastructure Components

## Nginx / Reverse Proxy

Nginx is the platform's external entry point.

Its responsibilities include:

* TLS termination
* reverse proxying
* request routing
* connection handling
* basic edge-level protections
* potentially serving static assets

The current architecture does **not** use a dedicated API Gateway.

External requests follow:

```text
Client
  │
  │ HTTPS
  ▼
Nginx / Reverse Proxy
  │
  ├──────► Users & Identity
  ├──────► Restaurant
  ├──────► Social
  ├──────► Discovery
  ├──────► Notifications
  └──────► Administration
```

Nginx does not own:

* business logic
* service authorization rules
* domain validation
* business workflows
* service data

Application-level authentication and authorization remain the responsibility of the services.

---

## Message Broker

The Message Broker provides asynchronous communication between services.

It is used for events such as:

* `UserCreated`
* `RestaurantApproved`
* `RestaurantUpdated`
* `PostPublished`
* `PostLiked`
* `CommentCreated`
* `OrderRequestSubmitted`

Typical flow:

```text
Service
   │
   │ Event
   ▼
Message Broker
   │
   ├──────► Discovery
   └──────► Notifications
```

The Message Broker is an **infrastructure component**, not a business service.

It transports events but does not own the business meaning of those events.

---

## Vault

Vault provides centralized secret management.

It may store secrets such as:

* database credentials
* API keys
* OAuth credentials
* JWT/signing secrets
* encryption keys
* Message Broker credentials
* other sensitive configuration

Services retrieve the secrets they require from Vault rather than storing sensitive credentials directly in source code or configuration files.

Vault does not contain business data or business logic.

---

# High-Level System Structure

The current high-level architecture is:

```text
                         ┌──────────────────┐
                         │      Client      │
                         └────────┬─────────┘
                                  │ HTTPS
                                  ▼
                       ┌──────────────────────┐
                       │ Nginx / Reverse Proxy│
                       └──────────┬───────────┘
                                  │
          ┌───────────────────────┼────────────────────────┐
          │                       │                        │
          ▼                       ▼                        ▼
 ┌─────────────────┐    ┌─────────────────┐     ┌─────────────────┐
 │ Users & Identity│    │   Restaurant    │     │     Social      │
 └─────────────────┘    └─────────────────┘     └─────────────────┘
          │                       │                        │
          │                       │                        │
          └───────────────────────┼────────────────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
                    ▼             ▼             ▼
             ┌───────────┐ ┌─────────────┐ ┌──────────────┐
             │ Discovery │ │Notifications│ │Administration│
             └───────────┘ └─────────────┘ └──────────────┘

          Services communicate asynchronously through:

                         ┌─────────────────┐
                         │  Message Broker │
                         └─────────────────┘

          Services obtain secrets through:

                         ┌─────────────────┐
                         │      Vault      │
                         └─────────────────┘
```

---

# Service Ownership

Each service is the authoritative owner of its own business data.

| Service          | Primary Ownership                                              |
| ---------------- | -------------------------------------------------------------- |
| Users & Identity | Users, accounts, authentication, profiles, following           |
| Restaurant       | Restaurants, menus, menu items, order requests                 |
| Social           | Posts, conversations, messages, likes, comments, shares        |
| Discovery        | Search indexes, recommendations, rankings, derived read models |
| Notifications    | Notifications, notification state, preferences                 |
| Administration   | Moderation workflows, reports, administrative records          |

Infrastructure components do not own business entities:

| Component      | Responsibility                        |
| -------------- | ------------------------------------- |
| Nginx          | External routing and reverse proxying |
| Message Broker | Asynchronous event transport          |
| Vault          | Secret management                     |

---

# Database Ownership

Each business service owns its own database.

```text
Users & Identity ──► Users DB

Restaurant ────────► Restaurant DB

Social ────────────► Social DB

Discovery ─────────► Discovery DB / Indexes

Notifications ────► Notifications DB

Administration ────► Administration DB
```

A service must never directly query or modify another service's database.

If information from another service is required, the service should use:

* a synchronous API call
* an asynchronous event
* a derived local read model

depending on the use case.

---

# Inter-Service Communication

Communication is divided into two primary patterns.

## Synchronous Communication

Used when the requesting service needs an immediate response.

Examples:

```text
Social
  └──► Users & Identity
       "Is this user valid?"

Restaurant
  └──► Users & Identity
       "Is this account authorized?"

Restaurant
  └──► Restaurant
       "Does this menu item belong to this restaurant?"
```

Synchronous communication should be kept intentional to avoid long chains of dependent services.

---

## Asynchronous Communication

Used when the result does not need to be returned immediately or when multiple services need to react independently to an event.

Example:

```text
Social
  │
  │ PostPublished
  ▼
Message Broker
  │
  ├──► Discovery
  │
  └──► Notifications
```

This allows consumers to process the event independently of the originating service.

---

# Cross-Service Data

Services may need information owned by another service.

The architecture distinguishes between:

### Reference

A service stores an identifier pointing to another entity.

Example:

```text
Post
 ├── author_id
 ├── restaurant_id
 └── menu_item_id
```

These identifiers do not transfer ownership.

### Derived Data

A service maintains a local representation optimized for its own needs.

Example:

```text
Restaurant Service
       │
       │ RestaurantUpdated
       ▼
Message Broker
       ▼
Discovery
       │
       ▼
Restaurant Search Document
```

The search document is derived data and can be rebuilt.

### Remote Data

A service temporarily retrieves information from another service through its API.

---

# Cross-Cutting Capabilities

Several capabilities span multiple services without becoming a single shared business domain.

### Authentication & Authorization

Users & Identity owns authentication and identity information.

Individual services remain responsible for enforcing authorization rules relevant to their own resources.

### Notifications

Notifications reacts to events from other services.

### Search & Discovery

Discovery consumes data from multiple services to create optimized indexes and recommendation models.

### Administration

Administration coordinates platform-level management while the owning services remain responsible for their underlying entities.

### Secret Management

Vault provides centralized secret management for services and infrastructure.

---

# Product-to-Architecture Relationship

Product domains and engineering services are intentionally **not one-to-one**.

For example:

```text
Product Domains
│
├── Users
│        └── Users & Identity
│
├── Restaurants
│        ├── Restaurant
│        └── Discovery
│
├── Menu Items
│        ├── Restaurant
│        └── Discovery
│
├── Posts
│        ├── Social
│        └── Discovery
│
└── Conversations
         └── Social
```

The engineering architecture groups functionality according to:

* cohesion
* ownership
* communication patterns
* operational boundaries
* future scalability

rather than strictly following the product documentation structure.

---

# Architectural Decision Principles

When introducing or modifying a service, the following questions should be considered:

1. Who owns the data?
2. Does the capability form a cohesive responsibility?
3. Does it have a clear boundary?
4. Does it require independent deployment or scaling?
5. Would keeping it inside another service create excessive coupling?
6. Does extracting it introduce unnecessary distributed-system complexity?
7. Can the service communicate through explicit contracts?
8. Can failures be isolated gracefully?
9. Can derived data be rebuilt?
10. Is the boundary justified by the current project requirements?

A new service should not be created simply because a new feature or entity exists.

---

# What This Architecture Does Not Assume

The current architecture does not include:

* a dedicated API Gateway
* a shared database
* direct cross-service database access
* one service per entity
* a dedicated Ordering service
* a dedicated Reviews service
* a dedicated Collections service
* payment processing
* order fulfillment
* delivery management
* a service-per-feature architecture

These may be reconsidered if the product grows and the corresponding boundaries become justified.

---

# Evolution

The architecture is expected to evolve as the platform grows.

Possible future changes include:

* introducing an API Gateway if edge/application routing requirements become more complex
* splitting large services when their responsibilities become sufficiently independent
* introducing additional asynchronous workflows
* adding specialized infrastructure
* separating high-scale workloads
* expanding the Ordering domain if the platform eventually manages actual order fulfillment

Such changes should be driven by actual requirements rather than premature architectural complexity.

---

# Related Architecture Documents

* `architecture-style.md`
* `service-boundaries.md`
* `communication.md`
* `nginx-reverse-proxy.md`
* `data-ownership.md`
* `diagrams/`

Infrastructure-specific configuration and deployment details belong in the corresponding infrastructure documentation.

