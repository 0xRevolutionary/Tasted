# Architecture Style

## Purpose

This document defines the architectural style chosen for the platform and the decisions that shape it.

The platform uses a **microservices architecture**, but the service boundaries are intentionally based on **business responsibility and data ownership**, not on creating a service for every product domain, feature, or entity.

---

# Chosen Architecture

The platform is structured as a set of independently deployable backend services.

```text
                         ┌──────────────┐
                         │    Client    │
                         └──────┬───────┘
                                │ HTTPS
                                ▼
                    ┌──────────────────────┐
                    │ Nginx / Reverse Proxy│
                    └──────────┬───────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
     Users & Identity     Restaurant             Social
          │                    │                    │
          └────────────────────┼────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
          Discovery      Notifications    Administration


                    Asynchronous communication
                               │
                               ▼
                       ┌───────────────┐
                       │ Message Broker│
                       └───────────────┘

                    Secret management
                               │
                               ▼
                           ┌───────┐
                           │ Vault │
                           └───────┘
```

The current business services are:

* **Users & Identity**
* **Restaurant**
* **Social**
* **Discovery**
* **Notifications**
* **Administration**

Infrastructure components such as Nginx, the Message Broker, and Vault are not considered business services.

---

# Why Microservices

We chose microservices primarily because this project is intended to provide practical experience with distributed systems and service-oriented architecture.

The architecture gives us the opportunity to work with:

* independent services
* service-to-service communication
* separate databases
* asynchronous events
* eventual consistency
* failure handling
* service contracts
* independent deployment

This is an intentional engineering choice for the project.

We accept the additional complexity of microservices because that complexity is part of the learning objective and because the resulting boundaries are still meaningful for the platform.

The architecture should nevertheless avoid introducing distributed-system complexity where it provides no value.

---

# Service Boundaries

Services are defined around **cohesive responsibilities**, not individual entities.

The current boundaries are:

| Service          | Main Responsibility                                          |
| ---------------- | ------------------------------------------------------------ |
| Users & Identity | Accounts, authentication, authorization, profiles, following |
| Restaurant       | Restaurants, menus, menu items, order requests               |
| Social           | Posts, conversations, messages, likes, comments, shares      |
| Discovery        | Search, recommendations, ranking, derived read models        |
| Notifications    | Notification generation, delivery, state, preferences        |
| Administration   | Moderation, reports, administrative workflows                |

This means product domains do not necessarily map directly to services.

For example:

```text
Restaurants
├── Restaurant Service
└── Discovery Service
     └── derived search/discovery data

Posts
├── Social Service
└── Discovery Service
     └── derived search/discovery data

Conversations
└── Social Service
```

The goal is to keep each service internally cohesive rather than artificially splitting the system into many small services.

---

# Restaurant Boundary

Restaurants, menus, menu items, and order requests are currently grouped inside the **Restaurant service**.

We deliberately do not create separate services for:

* Restaurants
* Menus
* Menu Items
* Ordering

These capabilities are closely related and share the same business ownership.

The Restaurant service therefore owns:

```text
Restaurant
├── Restaurant information
├── Business profile
├── Menus
├── Menu items
├── Availability
└── Order requests
```

The platform does not currently manage actual order fulfillment, payment, delivery, or completion.

Therefore, Ordering remains part of the Restaurant service rather than becoming its own domain/service.

---

# Social Boundary

Posts and conversations are currently grouped into the **Social service**.

The service owns:

```text
Social
├── Food Lover Posts
├── Food Business Posts
├── Likes
├── Comments
├── Shares
├── Conversations
└── Messages
```

These capabilities are grouped because they represent the platform's social interaction layer.

A Food Lover Post can reference:

* its author
* a restaurant
* a menu item

but Social does not become the owner of those entities.

---

# Discovery as a Derived Service

Discovery is deliberately separated from the services that own the entities being discovered.

It owns:

* search indexes
* recommendation data
* ranking logic
* derived read models

It does **not** own:

* restaurants
* menu items
* users
* posts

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

The Restaurant service remains the source of truth.

This allows Discovery to optimize its data structures independently without turning the search index into another authoritative database.

---

# Notifications as a Separate Service

Notifications is treated as a dedicated service rather than being implemented inside individual business services.

Business services produce events describing relevant actions.

Notifications consumes those events and handles:

* notification creation
* persistence
* delivery
* read/unread state
* notification preferences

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

This prevents every business service from having to implement its own notification logic.

---

# Administration as a Separate Service

Administration owns platform-level administrative workflows rather than the underlying business entities.

For example:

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
Restaurant state
```

If an administrator suspends a restaurant, the Administration service requests the Restaurant service to perform the actual state change.

Administration therefore does not bypass service boundaries by directly modifying another service's database.

---

# Database-per-Service

Each business service owns its own database.

```text
Users & Identity ──► Users DB

Restaurant ────────► Restaurant DB

Social ────────────► Social DB

Discovery ─────────► Discovery DB / Indexes

Notifications ─────► Notifications DB

Administration ────► Administration DB
```

There is no shared application database.

A service must never directly query another service's database.

If information owned by another service is required, the service must obtain it through:

* an API call
* an event
* a local derived/read model

This keeps ownership explicit and prevents services from becoming coupled through database schemas.

---

# Communication Style

We use two communication mechanisms.

## Synchronous HTTP

HTTP APIs are used when a service needs an immediate answer.

Examples include:

* retrieving restaurant information
* validating a referenced resource
* submitting an Order Request
* requesting an administrative action from an owning service

We avoid unnecessarily long chains of synchronous calls because they increase latency and create failure dependencies.

---

## Asynchronous Events

The Message Broker is used when services need to react to events without requiring an immediate response.

Examples include:

```text
UserCreated
RestaurantUpdated
RestaurantApproved
PostPublished
PostLiked
CommentCreated
OrderRequestSubmitted
```

Typical consumers include:

```text
                 ┌──► Discovery
                 │
Service ──► Broker
                 │
                 └──► Notifications
```

We do not make every interaction event-driven.

Events are introduced when they provide useful decoupling, background processing, or derived-data updates.

---

# External Request Handling

We currently do **not** use an API Gateway.

Nginx is the external entry point and reverse proxy:

```text
Client
  │
  │ HTTPS
  ▼
Nginx
  │
  ├──► Users & Identity
  ├──► Restaurant
  ├──► Social
  ├──► Discovery
  ├──► Notifications
  └──► Administration
```

Nginx is responsible for edge-level concerns such as:

* TLS termination
* reverse proxying
* request routing
* connection handling

It does not contain application business logic or service-specific authorization rules.

Those responsibilities remain inside the services.

An API Gateway may be introduced later if the platform develops requirements that justify one, but it is intentionally not part of the current architecture.

---

# Secret Management

Secrets are managed through **Vault** rather than being embedded in services or committed to the repository.

Services may retrieve:

* database credentials
* signing secrets
* API credentials
* broker credentials
* encryption keys
* other sensitive configuration

Vault is infrastructure, not a business service.

---

# Consistency Model

Because services own separate databases, the system does not rely on distributed database transactions.

Cross-service state may therefore become **eventually consistent**.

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
Search index updated
```

The Restaurant database is updated first.

The Discovery representation may be updated shortly afterwards.

This is acceptable because the Discovery representation is derived data and is not the source of truth.

---

# Failure Boundaries

Services are expected to handle the possibility that another service is unavailable.

The architecture therefore favors:

* request timeouts
* controlled retries
* idempotent operations
* graceful degradation
* asynchronous processing where appropriate

A temporary failure in Discovery, for example, should not make the Restaurant service's core data unavailable.

Similarly, a notification failure should not cause the original business operation to fail when notification delivery is not part of that operation's required result.

---

# What We Avoid

The architecture intentionally avoids several patterns.

### Service per Entity

We do not create a service for every entity.

For example:

```text
Restaurant
Menu
MenuItem
Order
```

are not four separate services.

### Shared Database

Services do not share one database for convenience.

### Direct Database Access

A service cannot bypass another service's API or events by querying its database.

### Event Everything

Not every interaction becomes an event.

If an immediate response is required, synchronous communication is appropriate.

### Excessive Synchronous Chains

We avoid architectures where one client request requires a long chain such as:

```text
A → B → C → D → E
```

because the availability and latency of the entire chain become coupled.

### Premature Infrastructure

Infrastructure components are introduced when they serve an actual architectural need.

The current platform uses:

* Nginx
* Message Broker
* Vault

There is currently no API Gateway.

---

# Evolution

These boundaries are not permanent.

A service may eventually be split if:

* its responsibilities become too large
* its subdomains become independently scalable
* its deployment requirements diverge
* its ownership boundaries become clearer

Conversely, services may be merged if a boundary proves unnecessarily complex.

The current goal is therefore not to maximize the number of services, but to maintain **clear ownership and useful boundaries while gaining practical experience with distributed architecture**.

