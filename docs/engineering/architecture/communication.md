# Communication

## Purpose

This document defines how the platform's services communicate with:

* the client
* each other
* the Message Broker
* Vault

It also defines the current API and event contracts that are important to the architecture.

The platform uses two primary communication mechanisms:

1. **Synchronous HTTP APIs**
2. **Asynchronous events through the Message Broker**

---

# Communication Architecture

The current communication structure is:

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
                 ┌──────────────────┼──────────────────┐
                 │                  │                  │
                 ▼                  ▼                  ▼
          Users & Identity      Restaurant           Social
                 │                  │                  │
                 └──────────────────┼──────────────────┘
                                    │
                     ┌──────────────┼──────────────┐
                     │              │              │
                     ▼              ▼              ▼
                 Discovery    Notifications   Administration


             Synchronous communication
             ─────────────────────────►
                       HTTP


             Asynchronous communication
                       │
                       ▼
               ┌───────────────┐
               │ Message Broker│
               └───────┬───────┘
                       │
              ┌────────┴────────┐
              ▼                 ▼
         Discovery       Notifications


             Secret access
                       │
                       ▼
                    Vault
```

---

# Communication Rules

The following rules apply to all services.

### 1. No Direct Database Communication

A service must never access another service's database.

```text
Incorrect:

Social ──────────► Restaurant DB


Correct:

Social ──────────► Restaurant API
```

or:

```text
Restaurant
    │
    ▼
Message Broker
    │
    ▼
Social
```

---

### 2. HTTP for Immediate Responses

Synchronous HTTP is used when the caller needs an immediate result.

Examples:

* validating a user
* retrieving restaurant information
* validating a menu item
* submitting an Order Request
* requesting an administrative state change

---

### 3. Events for Independent Reactions

Asynchronous events are used when another service needs to react to something that has already happened.

Examples:

* a restaurant was updated
* a post was published
* a post was liked
* a user was created

The originating service does not need to wait for every consumer to finish processing the event.

---

### 4. Services Own Their APIs

Each service defines and maintains the APIs exposing its own resources.

Other services must consume those APIs rather than accessing internal implementation details.

---

### 5. Events Represent Business Facts

Events should represent something that **has happened**, rather than requesting another service to perform an action.

Good:

```text
RestaurantUpdated
PostPublished
OrderRequestSubmitted
```

Avoid:

```text
UpdateRestaurant
CreateNotification
BuildSearchIndex
```

Commands and requests belong to synchronous APIs or explicit command mechanisms.

---

# External API

The client communicates with backend services through Nginx.

There is currently no API Gateway.

```text
Client
  │
  │ HTTPS
  ▼
Nginx
  │
  ├── /api/auth/*          → Users & Identity
  ├── /api/users/*         → Users & Identity
  ├── /api/restaurants/*   → Restaurant
  ├── /api/posts/*         → Social
  ├── /api/conversations/* → Social
  ├── /api/search/*        → Discovery
  ├── /api/notifications/* → Notifications
  └── /api/admin/*         → Administration
```

Nginx is responsible for routing requests to the appropriate service.

It does not determine whether the requested business operation is allowed.

Authorization remains the responsibility of the service owning the resource.

---

# API Conventions

All service APIs follow the same general conventions.

## Base Path

Public APIs use:

```text
/api/<resource>
```

Examples:

```text
/api/users
/api/restaurants
/api/posts
/api/search
```

---

## HTTP Methods

| Method   | Purpose                             |
| -------- | ----------------------------------- |
| `GET`    | Retrieve resources                  |
| `POST`   | Create resources or execute actions |
| `PATCH`  | Partially update resources          |
| `DELETE` | Delete resources                    |

`PUT` is not required for the current API design unless a future resource requires full replacement semantics.

---

## Response Format

Successful responses should use JSON.

Example:

```json
{
  "data": {},
  "meta": {}
}
```

For collection responses:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 120
  }
}
```

The exact response schema belongs to the service API contract.

---

## Error Format

Services should return a consistent error structure:

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Restaurant not found."
  }
}
```

The `code` is intended for programmatic handling.

The `message` is intended to provide a human-readable explanation.

---

# Authentication and Identity

Users & Identity owns authentication.

The client authenticates through Users & Identity.

Example:

```text
POST /api/auth/login
```

After successful authentication, the client receives the platform's authentication credentials according to the authentication mechanism implemented by Users & Identity.

Subsequent requests include the user's authentication context.

Nginx forwards the request to the destination service.

The destination service is responsible for determining whether the authenticated user is authorized to perform the requested operation.

---

# Service-to-Service HTTP

Internal HTTP APIs are used when a service needs an immediate answer from another service.

These APIs should be treated separately from the public client-facing API.

Example:

```text
Social
   │
   │ GET /internal/users/{user_id}
   ▼
Users & Identity
```

Internal endpoints should use an explicit namespace such as:

```text
/internal/...
```

They are not intended to be called directly by clients.

---

# Users & Identity API

Users & Identity owns user identity and account information.

## Public API

### Authentication

| Method | Endpoint             | Purpose                            |
| ------ | -------------------- | ---------------------------------- |
| `POST` | `/api/auth/register` | Create a user account              |
| `POST` | `/api/auth/login`    | Authenticate a user                |
| `POST` | `/api/auth/logout`   | End the current session            |
| `POST` | `/api/auth/refresh`  | Refresh authentication credentials |

### Current User

| Method   | Endpoint        | Purpose                           |
| -------- | --------------- | --------------------------------- |
| `GET`    | `/api/users/me` | Retrieve current user's profile   |
| `PATCH`  | `/api/users/me` | Update current user's profile     |
| `DELETE` | `/api/users/me` | Deactivate/delete current account |

### User Profiles

| Method   | Endpoint                         | Purpose                                |
| -------- | -------------------------------- | -------------------------------------- |
| `GET`    | `/api/users/{user_id}`           | Retrieve a public user profile         |
| `GET`    | `/api/users/{user_id}/followers` | Retrieve followers                     |
| `GET`    | `/api/users/{user_id}/following` | Retrieve accounts followed by the user |
| `POST`   | `/api/users/{user_id}/follow`    | Follow a user                          |
| `DELETE` | `/api/users/{user_id}/follow`    | Unfollow a user                        |

The same following mechanism can support following restaurants/business accounts, provided the relationship model allows both user and restaurant targets.

---

## Internal API

Other services may need basic identity information.

| Method | Endpoint                           | Purpose                                         |
| ------ | ---------------------------------- | ----------------------------------------------- |
| `GET`  | `/internal/users/{user_id}`        | Retrieve identity/profile information           |
| `GET`  | `/internal/users/{user_id}/exists` | Verify that a user exists                       |
| `GET`  | `/internal/users/{user_id}/roles`  | Retrieve roles for authorization-related checks |

These endpoints should return only the information necessary for the requesting service.

---

# Restaurant API

Restaurant owns restaurants, menus, menu items, and Order Requests.

## Restaurants

| Method   | Endpoint                           | Purpose                         |
| -------- | ---------------------------------- | ------------------------------- |
| `GET`    | `/api/restaurants`                 | List/discover restaurants       |
| `POST`   | `/api/restaurants`                 | Create a restaurant             |
| `GET`    | `/api/restaurants/{restaurant_id}` | Retrieve restaurant information |
| `PATCH`  | `/api/restaurants/{restaurant_id}` | Update restaurant information   |
| `DELETE` | `/api/restaurants/{restaurant_id}` | Remove/deactivate a restaurant  |

---

## Menus

| Method   | Endpoint                                 | Purpose                   |
| -------- | ---------------------------------------- | ------------------------- |
| `GET`    | `/api/restaurants/{restaurant_id}/menus` | Retrieve restaurant menus |
| `POST`   | `/api/restaurants/{restaurant_id}/menus` | Create a menu             |
| `PATCH`  | `/api/menus/{menu_id}`                   | Update a menu             |
| `DELETE` | `/api/menus/{menu_id}`                   | Delete/deactivate a menu  |

---

## Menu Items

| Method   | Endpoint                                      | Purpose                        |
| -------- | --------------------------------------------- | ------------------------------ |
| `GET`    | `/api/restaurants/{restaurant_id}/menu-items` | Retrieve restaurant menu items |
| `POST`   | `/api/restaurants/{restaurant_id}/menu-items` | Create a menu item             |
| `GET`    | `/api/menu-items/{menu_item_id}`              | Retrieve a menu item           |
| `PATCH`  | `/api/menu-items/{menu_item_id}`              | Update a menu item             |
| `DELETE` | `/api/menu-items/{menu_item_id}`              | Delete/deactivate a menu item  |

---

## Order Requests

The platform only manages the **Order Request** stage.

| Method  | Endpoint                                          | Purpose                                    |
| ------- | ------------------------------------------------- | ------------------------------------------ |
| `POST`  | `/api/menu-items/{menu_item_id}/order-requests`   | Submit an Order Request                    |
| `GET`   | `/api/order-requests/{order_request_id}`          | Retrieve an Order Request                  |
| `GET`   | `/api/users/me/order-requests`                    | Retrieve user's submitted requests         |
| `GET`   | `/api/restaurants/{restaurant_id}/order-requests` | Retrieve requests received by a restaurant |
| `PATCH` | `/api/order-requests/{order_request_id}`          | Update request state                       |

Current platform-level states:

```text
Submitted
    │
    ▼
Forwarded
```

The Restaurant service does not manage:

* payment
* delivery
* preparation
* fulfillment
* refunds
* external order completion

---

## Internal API

| Method | Endpoint                                       | Purpose                             |
| ------ | ---------------------------------------------- | ----------------------------------- |
| `GET`  | `/internal/restaurants/{restaurant_id}`        | Retrieve restaurant information     |
| `GET`  | `/internal/restaurants/{restaurant_id}/exists` | Verify restaurant existence         |
| `GET`  | `/internal/menu-items/{menu_item_id}`          | Retrieve menu item information      |
| `GET`  | `/internal/menu-items/{menu_item_id}/validate` | Validate menu item ownership/status |

For example, Social may use:

```text
GET /internal/restaurants/{restaurant_id}
```

when it needs to validate a restaurant reference.

---

# Social API

Social owns posts, interactions, conversations, and messages.

## Posts

| Method   | Endpoint                                 | Purpose                   |
| -------- | ---------------------------------------- | ------------------------- |
| `POST`   | `/api/posts`                             | Create a post             |
| `GET`    | `/api/posts/{post_id}`                   | Retrieve a post           |
| `PATCH`  | `/api/posts/{post_id}`                   | Update a post             |
| `DELETE` | `/api/posts/{post_id}`                   | Delete a post             |
| `GET`    | `/api/users/{user_id}/posts`             | Retrieve user's posts     |
| `GET`    | `/api/restaurants/{restaurant_id}/posts` | Retrieve restaurant posts |

A Food Lover Post must reference a restaurant.

A menu item reference is optional.

A Food Business Post belongs to the author's restaurant.

---

## Interactions

| Method   | Endpoint                        | Purpose           |
| -------- | ------------------------------- | ----------------- |
| `POST`   | `/api/posts/{post_id}/likes`    | Like a post       |
| `DELETE` | `/api/posts/{post_id}/likes`    | Remove a like     |
| `GET`    | `/api/posts/{post_id}/comments` | Retrieve comments |
| `POST`   | `/api/posts/{post_id}/comments` | Create a comment  |
| `DELETE` | `/api/comments/{comment_id}`    | Delete a comment  |
| `POST`   | `/api/posts/{post_id}/shares`   | Share a post      |

---

# Conversations API

Conversations are owned by Social.

| Method   | Endpoint                                        | Purpose                       |
| -------- | ----------------------------------------------- | ----------------------------- |
| `GET`    | `/api/conversations`                            | Retrieve user's conversations |
| `POST`   | `/api/conversations`                            | Start a conversation          |
| `GET`    | `/api/conversations/{conversation_id}`          | Retrieve conversation         |
| `GET`    | `/api/conversations/{conversation_id}/messages` | Retrieve messages             |
| `POST`   | `/api/conversations/{conversation_id}/messages` | Send a message                |
| `DELETE` | `/api/messages/{message_id}`                    | Delete a message              |

Real-time messaging may later use WebSockets.

The initial architecture does not require a separate messaging service.

---

# Discovery API

Discovery provides search and discovery capabilities.

## Search

| Method | Endpoint      | Purpose                              |
| ------ | ------------- | ------------------------------------ |
| `GET`  | `/api/search` | Search across supported entity types |

Example:

```text
GET /api/search?q=pizza&type=restaurants
```

Supported searchable entities:

* restaurants
* menu items
* users
* posts

The response may group results by entity type.

Example:

```json
{
  "data": {
    "restaurants": [],
    "menu_items": [],
    "users": [],
    "posts": []
  }
}
```

Discovery owns the ranking of search results.

It does not become the authoritative owner of those entities.

---

## Recommendations

| Method | Endpoint                     | Purpose                                 |
| ------ | ---------------------------- | --------------------------------------- |
| `GET`  | `/api/discovery/feed`        | Retrieve personalized discovery content |
| `GET`  | `/api/discovery/restaurants` | Retrieve recommended restaurants        |
| `GET`  | `/api/discovery/menu-items`  | Retrieve recommended menu items         |

Recommendation algorithms and response composition remain internal to Discovery.

---

# Notifications API

Notifications owns notification state and preferences.

| Method  | Endpoint                               | Purpose                           |
| ------- | -------------------------------------- | --------------------------------- |
| `GET`   | `/api/notifications`                   | Retrieve notifications            |
| `PATCH` | `/api/notifications/{notification_id}` | Update notification state         |
| `POST`  | `/api/notifications/read-all`          | Mark notifications as read        |
| `GET`   | `/api/notification-preferences`        | Retrieve notification preferences |
| `PATCH` | `/api/notification-preferences`        | Update notification preferences   |

Notifications are generally created through events rather than direct calls from other business services.

---

# Administration API

Administration exposes administrative operations.

These endpoints are restricted to authorized administrative users.

## Users

| Method | Endpoint                             | Purpose                                  |
| ------ | ------------------------------------ | ---------------------------------------- |
| `GET`  | `/api/admin/users`                   | List/manage users                        |
| `GET`  | `/api/admin/users/{user_id}`         | Retrieve administrative user information |
| `POST` | `/api/admin/users/{user_id}/suspend` | Request user suspension                  |
| `POST` | `/api/admin/users/{user_id}/restore` | Request user restoration                 |

---

## Restaurants

| Method | Endpoint                                         | Purpose                 |
| ------ | ------------------------------------------------ | ----------------------- |
| `GET`  | `/api/admin/restaurants`                         | List/manage restaurants |
| `POST` | `/api/admin/restaurants/{restaurant_id}/approve` | Approve a restaurant    |
| `POST` | `/api/admin/restaurants/{restaurant_id}/suspend` | Suspend a restaurant    |

Administration sends the actual state-changing command to the Restaurant service.

---

## Content

| Method | Endpoint                                  | Purpose                 |
| ------ | ----------------------------------------- | ----------------------- |
| `GET`  | `/api/admin/reports`                      | Retrieve reports        |
| `GET`  | `/api/admin/reports/{report_id}`          | Retrieve a report       |
| `POST` | `/api/admin/reports/{report_id}/resolve`  | Resolve a report        |
| `POST` | `/api/admin/posts/{post_id}/remove`       | Request post removal    |
| `POST` | `/api/admin/comments/{comment_id}/remove` | Request comment removal |

The underlying content remains owned by Social.

---

# Event Communication

Events are transported through the Message Broker.

The current event model is based on **domain events**: facts that have already occurred.

---

# Event Naming

Events use past-tense names.

Examples:

```text
UserCreated
RestaurantUpdated
RestaurantApproved
PostPublished
PostLiked
CommentCreated
OrderRequestSubmitted
```

The event should describe the fact that occurred rather than the action a consumer should perform.

---

# Current Events

## Users & Identity Events

### `UserCreated`

Published when a new user account is successfully created.

Potential consumers:

* Discovery
* Notifications
* Administration

Example payload:

```json
{
  "event": "UserCreated",
  "event_id": "uuid",
  "occurred_at": "2026-01-01T12:00:00Z",
  "data": {
    "user_id": "uuid"
  }
}
```

---

### `UserUpdated`

Published when relevant user information changes.

Consumers may include:

* Discovery
* Notifications

---

### `UserDeleted`

Published when an account is deleted/deactivated in a way that requires other services to react.

Consumers may include:

* Social
* Discovery
* Notifications
* Administration

---

### `FollowCreated`

Published when a follow relationship is created.

Potential consumers:

* Notifications
* Discovery

---

### `FollowRemoved`

Published when a follow relationship is removed.

Potential consumers:

* Discovery

---

# Restaurant Events

### `RestaurantCreated`

Published when a restaurant is created.

Potential consumers:

* Discovery

---

### `RestaurantUpdated`

Published when relevant restaurant information changes.

Potential consumers:

* Discovery

---

### `RestaurantApproved`

Published when a restaurant is approved.

Potential consumers:

* Discovery
* Notifications

---

### `RestaurantSuspended`

Published when a restaurant is suspended.

Potential consumers:

* Discovery
* Notifications

---

### `MenuItemCreated`

Published when a menu item is created.

Potential consumers:

* Discovery

---

### `MenuItemUpdated`

Published when a menu item changes.

Potential consumers:

* Discovery

---

### `MenuItemDeleted`

Published when a menu item is removed.

Potential consumers:

* Discovery
* Social

---

### `OrderRequestSubmitted`

Published when an Order Request is successfully submitted.

Potential consumers:

* Notifications

---

### `OrderRequestForwarded`

Published when an Order Request is forwarded to the restaurant.

Potential consumers:

* Notifications

---

# Social Events

### `PostPublished`

Published when a post becomes publicly available.

Potential consumers:

* Discovery
* Notifications

---

### `PostUpdated`

Published when relevant post content changes.

Potential consumers:

* Discovery

---

### `PostDeleted`

Published when a post is deleted.

Potential consumers:

* Discovery
* Notifications

---

### `PostLiked`

Published when a user likes a post.

Potential consumers:

* Notifications

---

### `PostUnliked`

Published when a user removes a like.

Potential consumers:

* Notifications

---

### `CommentCreated`

Published when a comment is created.

Potential consumers:

* Notifications

---

### `CommentDeleted`

Published when a comment is removed.

Potential consumers:

* Notifications

---

### `MessageSent`

Published when a message is successfully created.

Potential consumers:

* Notifications

Real-time message delivery may use a direct connection mechanism such as WebSockets rather than relying exclusively on the Message Broker.

---

# Event Envelope

Events should use a common envelope.

```json
{
  "event_id": "uuid",
  "event_type": "RestaurantUpdated",
  "occurred_at": "2026-01-01T12:00:00Z",
  "producer": "restaurant-service",
  "version": 1,
  "data": {}
}
```

The envelope provides enough metadata for consumers to:

* identify the event
* identify its producer
* detect duplicate events
* track event versions
* record processing
* debug event flows

The `data` field contains the event-specific payload.

---

# Event Delivery Guarantees

Consumers must assume that events may be:

* delivered more than once
* delayed
* received out of order
* temporarily unavailable

Consumers should therefore implement idempotent processing where appropriate.

For example, if `RestaurantUpdated` is received twice, Discovery should not create two restaurant documents.

---

# Event Ownership

The service that owns the underlying entity owns the corresponding domain events.

Examples:

```text
UserCreated
     └──► Users & Identity

RestaurantUpdated
     └──► Restaurant

PostPublished
     └──► Social

OrderRequestSubmitted
     └──► Restaurant
```

Consumers do not modify the originating service's state directly.

---

# Example Communication Flows

## Publishing a Post

```text
Client
  │
  │ POST /api/posts
  ▼
Nginx
  │
  ▼
Social
  │
  ├── validates author
  ├── validates restaurant/menu item references
  └── creates Post
          │
          │ PostPublished
          ▼
     Message Broker
          │
          ├────────► Discovery
          │
          └────────► Notifications
```

---

## Searching for a Restaurant

```text
Client
  │
  │ GET /api/search?q=pizza
  ▼
Nginx
  │
  ▼
Discovery
  │
  ▼
Search Index
```

Discovery does not query the Restaurant database for every search request.

The search index is maintained from Restaurant events.

---

## Submitting an Order Request

```text
Client
  │
  │ POST /api/menu-items/{id}/order-requests
  ▼
Nginx
  │
  ▼
Restaurant
  │
  ├── validates authenticated user
  ├── validates menu item
  └── creates Order Request
          │
          │ OrderRequestSubmitted
          ▼
     Message Broker
          │
          ▼
     Notifications
```

The platform stops at the Order Request.

The restaurant handles the actual order externally.

---

## Administrative Restaurant Suspension

```text
Administrator
      │
      │ POST /api/admin/restaurants/{id}/suspend
      ▼
Nginx
      │
      ▼
Administration
      │
      │ command
      ▼
Restaurant
      │
      ├── validates command
      ├── changes restaurant state
      └── publishes RestaurantSuspended
                    │
                    ▼
               Message Broker
                    │
                    ├──► Discovery
                    └──► Notifications
```

Administration never directly modifies Restaurant's database.

---

# Service Communication Matrix

| Caller           | Target           | Mechanism | Purpose                         |
| ---------------- | ---------------- | --------- | ------------------------------- |
| Client           | Users & Identity | HTTP      | Authentication/user operations  |
| Client           | Restaurant       | HTTP      | Restaurants, menus, orders      |
| Client           | Social           | HTTP      | Posts and messaging             |
| Client           | Discovery        | HTTP      | Search/recommendations          |
| Client           | Notifications    | HTTP      | Notification state/preferences  |
| Client           | Administration   | HTTP      | Administrative operations       |
| Social           | Users & Identity | HTTP      | Identity/profile validation     |
| Social           | Restaurant       | HTTP      | Restaurant/menu-item validation |
| Administration   | Users & Identity | HTTP      | Administrative user actions     |
| Administration   | Restaurant       | HTTP      | Restaurant administration       |
| Administration   | Social           | HTTP      | Content moderation              |
| Users & Identity | Broker           | Async     | Identity events                 |
| Restaurant       | Broker           | Async     | Restaurant/menu/order events    |
| Social           | Broker           | Async     | Social events                   |
| Broker           | Discovery        | Async     | Update derived data             |
| Broker           | Notifications    | Async     | Generate notifications          |
| Services         | Vault            | Internal  | Secret retrieval                |

This matrix should be updated whenever a new cross-service dependency is introduced.

---

# Failure Handling

## Synchronous Calls

Synchronous calls must use:

* connection timeouts
* request timeouts
* controlled retries where safe
* appropriate HTTP error handling
* graceful failure

Retries must only be used for operations where repeating the request is safe.

For non-idempotent operations, the service should use an idempotency mechanism where necessary.

---

## Asynchronous Processing

Consumers should be able to retry failed event processing without corrupting state.

Failed events should eventually be routed to an appropriate failure/dead-letter mechanism once the Message Broker infrastructure is configured.

---

# Communication Anti-Patterns

The following patterns are prohibited unless explicitly justified.

### Direct Database Access

```text
Service A ─────► Service B DB
```

### Long Synchronous Chains

```text
A → B → C → D → E
```

### Business Logic in Nginx

Nginx must not contain domain-specific authorization or business workflows.

### Event-Driven CRUD

Not every CRUD operation needs an event.

Events should represent meaningful domain changes that other services actually need to react to.

### Shared Contracts Without Ownership

API and event contracts must have an identifiable owning service.

---

# Contract Evolution

APIs and events are contracts between services.

Changes must consider existing consumers.

Breaking changes should use explicit versioning or a migration strategy.

Event schemas include a version:

```json
{
  "event_type": "RestaurantUpdated",
  "version": 1
}
```

Services should prefer backward-compatible changes where possible.

---

# Current Communication Decisions

| Decision                                      | Choice                                         |
| --------------------------------------------- | ---------------------------------------------- |
| External protocol                             | HTTPS                                          |
| External entry point                          | Nginx / Reverse Proxy                          |
| API Gateway                                   | Not currently used                             |
| Service-to-service synchronous communication  | HTTP                                           |
| Service-to-service asynchronous communication | Message Broker                                 |
| Service databases                             | Separate per service                           |
| Direct DB access between services             | Not allowed                                    |
| Search communication                          | Discovery through its derived indexes          |
| Notification communication                    | Events through Message Broker                  |
| Authentication owner                          | Users & Identity                               |
| Business authorization                        | Resource-owning service                        |
| Secret access                                 | Vault                                          |
| Real-time messaging                           | WebSockets may be introduced for conversations |
| Event model                                   | Domain events                                  |
| Event delivery assumption                     | At-least-once / duplicate-tolerant consumers   |
| Cross-service consistency                     | Eventual consistency where appropriate         |

---

# Future Evolution

The communication architecture can evolve as requirements become clearer.

Potential future additions include:

* WebSockets for real-time conversations
* API Gateway if external routing/authentication requirements become more complex
* stronger event delivery guarantees
* event schema registry
* dead-letter queues
* service-to-service authentication
* distributed tracing
* centralized observability

These are not required parts of the current architecture and should only be introduced when justified by the platform's needs.

