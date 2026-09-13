# Notifications Service

> **Category:** Architecture
>
> **Status:** MVP
>
> **service:** Restaurant

## Purpose

The **Notifications Service** is responsible for generating, storing, and delivering notifications to users based on events occurring across the platform.

It acts as a cross-service consumer rather than a source of truth for the business actions that trigger notifications.

For example:

```text
User A likes User B's post
        │
        ▼
Social Service
        │
        │ PostLiked event
        ▼
Notifications Service
        │
        ▼
Notification for User B
````

The Social Service owns the `Like`.

The Notifications Service owns the notification generated from that event.

---

# Responsibilities

| Responsibility           | Description                                                         |
| ------------------------ | ------------------------------------------------------------------- |
| Notification Generation  | Create notifications from events occurring in other services        |
| Notification Storage     | Persist notifications for users                                     |
| Notification State       | Track whether notifications have been read or seen                  |
| Notification Delivery    | Deliver notifications through supported channels                    |
| Notification Preferences | Respect user preferences for notification types/channels            |
| Notification Lifecycle   | Manage notification creation, reading, and other notification state |

---

# Class Model

```mermaid
classDiagram
    class Notification {
        -UUID id
        -UUID user_id
        -UUID actor_id
        -NotificationType type
        -UUID target_id
        -string target_type
        -NotificationStatus status
        -DateTime created_at
        -DateTime read_at
    }

    Notification --> User : recipient
    Notification --> User : actor

    note for Notification "user_id = recipient\nactor_id = user who triggered the event"
```

The exact notification types can evolve as new platform features are introduced.

---

# Notification

A `Notification` represents an event that is relevant to a particular user.

### Attributes

| Attribute     | Description                                       |
| ------------- | ------------------------------------------------- |
| `id`          | Unique notification identifier                    |
| `user_id`     | User receiving the notification                   |
| `actor_id`    | User who caused the notification, when applicable |
| `type`        | Type of notification                              |
| `target_id`   | ID of the entity the notification refers to       |
| `target_type` | Type of entity referenced by `target_id`          |
| `status`      | Current notification state                        |
| `created_at`  | Time the notification was created                 |
| `read_at`     | Time the notification was marked as read          |

---

# Recipient

`user_id` identifies the user receiving the notification.

The user itself is owned by **Users & Identity**.

The Notifications Service only stores the user's ID.

For example:

```text id="q4w2kh"
Notification
    user_id = user-123
```

does not make Notifications the owner of `user-123`.

---

# Actor

`actor_id` identifies the user responsible for triggering the notification.

For example:

```text id="5h4b4v"
User A likes User B's post
```

The resulting notification could contain:

```text id="c7xk5z"
user_id  = User B
actor_id = User A
type     = LIKE
target_id = Post X
```

Some notifications may not have an actor.

For example:

```text id="f3y2np"
Restaurant approved
```

In such cases:

```text
actor_id = null
```

Therefore `actor_id` should be optional.

---

# Notification Type

`type` identifies what caused the notification.

Initial notification types can include:

```text id="y7w9k2"
LIKE
COMMENT
FOLLOW
MESSAGE
ORDER_REQUEST
```

The exact set should evolve with the product.

For example:

| Type            | Triggering Service | Example                                             |
| --------------- | ------------------ | --------------------------------------------------- |
| `LIKE`          | Social             | Someone liked your post                             |
| `COMMENT`       | Social             | Someone commented on your post                      |
| `FOLLOW`        | Users & Identity   | Someone followed you                                |
| `MESSAGE`       | Social             | You received a message                              |
| `ORDER_REQUEST` | Restaurant         | A restaurant received/responded to an order request |

Notifications should describe the event, but the originating service remains responsible for the underlying action.

---

# Target

A notification can reference the entity associated with the event.

The combination of:

```text id="y9ph4g"
target_type
target_id
```

identifies the target entity.

For example:

```text id="u2t7r5"
type        = COMMENT
target_type = POST
target_id   = post-123
```

or:

```text id="j0f8mc"
type        = ORDER_REQUEST
target_type = ORDER_REQUEST
target_id   = order-request-456
```

The target entity remains owned by its respective service.

---

# Notification Status

Notifications need to track whether the recipient has interacted with them.

A simple initial model is:

```text id="e4q2pm"
UNREAD
READ
```

The transition is:

```text id="2t4xqk"
UNREAD ──────> READ
```

`read_at` records when the notification was marked as read.

This allows the application to determine:

* unread notification count
* read/unread state
* notification history

---

# Event-Driven Generation

Notifications should generally be created from events rather than direct database access.

For example:

```mermaid
flowchart LR
    S[Social Service]
    R[Restaurant Service]
    U[Users & Identity]

    B[Event Bus]

    N[Notifications Service]
    DB[(Notifications DB)]

    S -->|PostLiked / CommentCreated / MessageSent| B
    R -->|OrderRequestCreated| B
    U -->|UserFollowed| B

    B --> N
    N --> DB
```

This keeps the Notifications Service decoupled from the services that produce the underlying events.

---

# Example: Like Notification

When a user likes a post:

```text id="4z2k6q"
User A
   │
   │ likes
   ▼
Post B
```

Social creates the `Like`.

Social then emits an event:

```text id="b0rj3s"
PostLiked
├── post_id
├── actor_id
└── post_author_id
```

Notifications consumes the event and creates:

```text id="8y6h4p"
Notification
├── user_id    = post_author_id
├── actor_id   = actor_id
├── type       = LIKE
├── target_id  = post_id
└── status     = UNREAD
```

The `Like` remains owned by Social.

The notification is owned by Notifications.

---

# Example: Comment Notification

```text id="q8k3vx"
User A comments on User B's post
        │
        ▼
Social
        │
        │ CommentCreated
        ▼
Notifications
        │
        ▼
User B receives notification
```

The notification references the post and the actor, but the comment itself remains owned by Social.

---

# Example: Order Request Notification

Order requests belong to the **Restaurant Service**.

When a Food Lover submits an order request:

```text id="c6h7pa"
Food Lover
    │
    │ Order Request
    ▼
Restaurant Service
    │
    │ OrderRequestCreated
    ▼
Notifications
    │
    ▼
Restaurant's business user
```

Notifications does not manage the order request lifecycle.

It only creates the notification informing the recipient that an event occurred.

---

# Notification Preferences

Users may eventually control which notifications they receive.

Examples:

```text id="1t3v7h"
Like notifications
Comment notifications
Follow notifications
Message notifications
Order notifications
```

Notification preferences are related to the delivery of notifications and therefore can be managed by the Notifications Service.

However, user identity and general profile preferences remain owned by **Users & Identity**.

---

# Delivery

The Notifications Service may eventually support multiple delivery channels.

```text id="r7y3zq"
Notification
      │
      ├── In-app
      ├── Email
      └── Push
```

For the initial implementation, **in-app notifications** are sufficient.

External delivery mechanisms can be introduced later without changing ownership of the underlying notification.

---

# Notification vs Event

A platform event and a notification are not the same thing.

An **event** describes something that happened:

```text id="r8x5mk"
PostLiked
```

A **notification** describes something a particular user should be informed about:

```text id="v2q6hj"
User B
"You have a new like on your post."
```

One event may result in:

* one notification
* multiple notifications
* no notification

depending on the business rules.

For example, users may disable certain notification types.

---

# Data Ownership

```text id="w4s8bc"
Users & Identity
    └── User

Social
    ├── Post
    ├── Like
    ├── Comment
    └── Message

Restaurant
    └── OrderRequest

Notifications
    └── Notification
```

Notifications stores references to these entities but does not own them.

---

# Cross-Service References

| Reference                | Owner                    |
| ------------------------ | ------------------------ |
| `Notification.user_id`   | Users & Identity         |
| `Notification.actor_id`  | Users & Identity         |
| `Notification.target_id` | Depends on `target_type` |
| `Notification`           | Notifications            |

The Notifications Service must never directly access another service's database.

---

# Architectural Decisions

| Decision                                                | Reason                                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Notifications is a separate service                     | Notification generation and delivery are cross-cutting concerns shared by multiple domains |
| Notification is derived from events                     | Notifications represent reactions to actions owned elsewhere                               |
| Notifications owns notification state                   | Read/unread and delivery state belong to the notification lifecycle                        |
| Users remain owned by Users & Identity                  | Notifications only references users                                                        |
| Target entities remain owned by their services          | Notifications does not become a source of truth                                            |
| Notifications should consume events                     | Avoids tight coupling between business services                                            |
| `actor_id` is optional                                  | Some system-generated notifications have no user actor                                     |
| `target_type` + `target_id` identify the target         | Allows notifications to reference different entity types                                   |
| In-app notifications are the initial delivery mechanism | Keeps the initial implementation simple                                                    |
| External delivery can be added later                    | Email/push should not redefine the notification domain                                     |
| Notification preferences belong to Notifications        | They control notification behavior and delivery                                            |
| Events and notifications are separate concepts          | Not every platform event needs to become a user notification                               |

---

# Service Boundary

The Notifications Service **owns**:

```text id="k2x9vp"
Notifications
Notification State
Notification Preferences
Notification Delivery
```

It does **not** own:

```text id="f0s7wa"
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
Order Requests
Search
Recommendations
Moderation
```

---

# Failure Handling

Notifications should not affect the success of the business operation that generated the event.

For example:

```text id="s1m8bd"
User likes post
      │
      ▼
Social successfully records Like
      │
      ▼
PostLiked event
      │
      ▼
Notifications temporarily unavailable
```

The Like should still succeed.

The notification can be processed later when Notifications becomes available.

This is one of the main reasons notification generation should be asynchronous.

---

# Future Evolution

The Notifications Service may eventually support:

* push notifications
* email notifications
* notification batching
* notification grouping
* notification preferences per channel
* notification delivery status
* notification retries
* notification templates
* digest notifications
* real-time in-app notifications

These capabilities can evolve within the service without changing ownership of the underlying business actions.

---

# Out of Scope

The Notifications Service does not currently handle:

* authentication
* user profiles
* following
* posts
* comments
* likes
* conversations
* messages
* restaurants
* menus
* menu items
* order processing
* search
* recommendations
* moderation
* business logic belonging to the event-producing services

---

# Related Services

* **Users & Identity** — owns users and following relationships
* **Social** — produces social events such as likes, comments, and messages
* **Restaurant** — produces restaurant/order-related events
* **Discovery** — may produce discovery-related events in the future
* **Administration** — may produce administrative or moderation events

