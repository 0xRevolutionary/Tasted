# Social Service

> **Category:** Architecture
>
> **Status:** MVP
>
> **service:** Restaurant

## Purpose

The **Social Service** owns the platform's social interactions and user-generated social content.

It is responsible for:

* Food Lover and Food Business posts
* Comments
* Likes
* Direct messaging
* Conversations
* Messages

The service does **not** own users, restaurants, or menu items. It stores references to entities owned by other services.

---

## Responsibilities

| Responsibility      | Description                                       |
| ------------------- | ------------------------------------------------- |
| Posts               | Create, update, retrieve, and manage social posts |
| Comments            | Comments made on posts                            |
| Likes               | User likes on posts                               |
| Conversations       | One-to-one conversations between users            |
| Messages            | Text messages belonging to conversations          |
| Social interactions | Likes, comments, and other post interactions      |

---

# Class Model

```mermaid
classDiagram
    class Post {
        -UUID id
        -UUID user_id
        -UUID restaurant_id
        -UUID menu_item_id
        -int rating
        -string caption
        -string photo_url
        -DateTime created_at
        -DateTime updated_at
    }

    class Comment {
        -UUID id
        -UUID post_id
        -UUID user_id
        -string text
        -DateTime created_at
        -DateTime updated_at
    }

    class Like {
        -UUID id
        -UUID post_id
        -UUID user_id
        -DateTime created_at
    }

    class Conversation {
        -UUID id
        -UUID user1_id
        -UUID user2_id
        -DateTime created_at
        -DateTime updated_at
    }

    class Message {
        -UUID id
        -UUID conversation_id
        -UUID sender_id
        -string text
        -DateTime sent_at
    }

    Post "1" --> "0..*" Comment : has
    Post "1" --> "0..*" Like : has

    Conversation "1" --> "2" User : participants
    Conversation "1" --> "0..*" Message : contains
    Message --> "1" User : sender

    note for Post "restaurant_id is required\nmenu_item_id is optional"
    note for Like "unique(post_id, user_id)"
    note for Conversation "exactly two users\nno group chats"
    note for Message "text only\nno attachments"
```

---

# Post

A `Post` represents a user's dining experience or a restaurant's social content.

### Attributes

| Attribute       | Description                                        |
| --------------- | -------------------------------------------------- |
| `id`            | Unique post identifier                             |
| `user_id`       | User who created the post                          |
| `restaurant_id` | Referenced restaurant; always required             |
| `menu_item_id`  | Referenced dish/menu item; optional                |
| `rating`        | Visual representation of the author's satisfaction |
| `caption`       | Description or text accompanying the post          |
| `photo_url`     | Reference to the post's image                      |
| `created_at`    | Creation timestamp                                 |
| `updated_at`    | Last modification timestamp                        |

### Restaurant Reference

Every post must reference a restaurant.

```text
Post
 └── Restaurant
      └── optional MenuItem
```

A post can therefore be about:

* a restaurant in general
* a specific dish from that restaurant

If `menu_item_id` is provided, the referenced menu item must belong to the referenced restaurant.

The Social Service only stores the IDs. Restaurant and Menu Item remain owned by the **Restaurant Service**.

---

# Post Rating

The `rating` field is **not a public restaurant or menu-item rating**.

It represents the author's personal satisfaction with their experience and is displayed as part of their post.

For example:

```text
"I tried the ramen at Restaurant X"

★★★★★
```

The rating:

* belongs to the post
* represents the author's experience
* does not modify the restaurant's reputation
* does not modify the menu item's reputation
* is not aggregated into a public rating
* is not owned by the Restaurant Service

There is currently no separate `Review` or `Rating` domain.

Food Lover posts effectively serve as the platform's review mechanism while keeping the rating contextual to each individual post.

---

# Post Media

The current model contains a single `photo_url` for simplicity.

The product vision allows users to include **one or multiple images**.

The exact media implementation is intentionally left open for the implementation phase.

If multiple images are introduced, the model can evolve toward something such as:

```text
Post
 └── PostMedia[]
```

without changing the ownership of the post itself.

The Social Service stores media references rather than owning the underlying media storage system.

---

# Comments

A `Comment` represents a user's response to a post.

```text
Comment
 ├── post_id
 ├── user_id
 └── text
```

Comments belong to the Social Service because they are part of the social interaction around a post.

The referenced user remains owned by **Users & Identity**.

The referenced post remains owned by **Social**.

---

# Likes

A `Like` represents a user's positive interaction with a post.

Each user can like a particular post at most once.

### Constraint

```text
UNIQUE(post_id, user_id)
```

This makes the following combination unique:

```text
post_id + user_id
```

The Social Service owns the like relationship.

---

# Conversations

A `Conversation` represents a persistent direct conversation between exactly two users.

Group conversations are not supported.

### Attributes

| Attribute    | Description                    |
| ------------ | ------------------------------ |
| `id`         | Unique conversation identifier |
| `user1_id`   | First participant              |
| `user2_id`   | Second participant             |
| `created_at` | Conversation creation time     |
| `updated_at` | Last activity/update time      |

The users themselves are owned by **Users & Identity**.

The Social Service only stores their IDs.

### Conversation Invariant

A conversation must contain exactly two distinct users.

```text
user1_id != user2_id
```

The same pair of users should not create multiple active conversations for the same direct-message relationship.

The exact uniqueness strategy can be finalized during implementation.

---

# Messages

A `Message` belongs to a `Conversation`.

```text
Message
 ├── conversation_id
 ├── sender_id
 ├── text
 └── sent_at
```

Messages are intentionally simple for the current product vision.

### Supported

* text messages
* one-to-one conversations
* persistent conversation history

### Not currently supported

* group chats
* image attachments
* file attachments
* voice messages
* video messages
* reactions
* other rich messaging features

`sender_id` references a user owned by **Users & Identity**.

---

# Aggregate Relationships

The Social Service contains several distinct aggregates.

```text
Post
 ├── Comments
 └── Likes

Conversation
 └── Messages
```

A `Message` is therefore not related to a `Post`.

Messaging is an independent social capability that happens to live within the same service.

Similarly, a `Comment` or `Like` belongs to the post interaction model and is not part of the `Post`'s core content itself.

---

# Cross-Service References

The Social Service references entities owned by other services.

| Reference               | Owner            |
| ----------------------- | ---------------- |
| `Post.user_id`          | Users & Identity |
| `Post.restaurant_id`    | Restaurant       |
| `Post.menu_item_id`     | Restaurant       |
| `Comment.user_id`       | Users & Identity |
| `Like.user_id`          | Users & Identity |
| `Conversation.user1_id` | Users & Identity |
| `Conversation.user2_id` | Users & Identity |
| `Message.sender_id`     | Users & Identity |

These are **references, not ownership relationships**.

The Social Service must never directly access another service's database.

---

# Data Ownership

```text
Users & Identity
    └── User

Restaurant
    ├── Restaurant
    ├── Menu
    └── MenuItem

Social
    ├── Post
    ├── Comment
    ├── Like
    ├── Conversation
    └── Message
```

For example:

```text
Social.Post.restaurant_id
        │
        └──── references ────> Restaurant.Restaurant.id
```

The Social Service does not duplicate the restaurant's authoritative data.

---

# Architectural Decisions

| Decision                                       | Reason                                                                    |
| ---------------------------------------------- | ------------------------------------------------------------------------- |
| Posts belong to Social                         | Posts are user-generated social content                                   |
| Restaurant reference is required               | Every Food Lover post represents an experience involving a restaurant     |
| Menu Item reference is optional                | A user may talk about the restaurant without focusing on a specific dish  |
| Rating belongs to Post                         | Rating represents the author's personal experience                        |
| No public rating aggregate                     | Prevents individual post ratings from becoming restaurant/menu reputation |
| Comments belong to Social                      | They are interactions around social content                               |
| Likes belong to Social                         | They are social interactions                                              |
| Conversations belong to Social                 | Messaging is a social capability                                          |
| Messages belong to Conversations               | Messages have no meaning outside their conversation                       |
| Conversations are one-to-one                   | Group chat is outside the current product scope                           |
| Messages are text-only                         | Attachments are not currently part of the messaging vision                |
| Social references users by ID                  | User ownership remains with Users & Identity                              |
| Social references restaurants/menu items by ID | Restaurant ownership remains with Restaurant                              |
| Discovery does not own posts                   | Discovery only indexes and ranks social content                           |

---

# Service Boundary

The Social Service **owns**:

```text
Posts
Comments
Likes
Conversations
Messages
```

It does **not** own:

```text
Users
Accounts
Following
Restaurants
Menus
Menu Items
Search
Recommendations
Notifications
Administration
```

Other services interact with Social through its APIs and events rather than accessing its database directly.

---

# Future Evolution

The Social Service can evolve without immediately introducing additional services.

Potential future capabilities include:

* multiple images per post
* post media management
* post sharing
* post saves
* message read/unread state
* message deletion
* conversation archiving
* blocking
* typing indicators
* message reactions
* richer messaging

These should remain inside Social unless their complexity or independent scaling requirements eventually justify a separate service.

---

# Out of Scope

The Social Service does not currently handle:

* public restaurant ratings
* public menu-item ratings
* restaurant reputation calculation
* restaurant ownership
* user authentication
* following relationships
* search
* recommendations
* notifications
* order processing
* payments
* group conversations
* message attachments

---

# Related Services

* **Users & Identity** — owns users, accounts, authentication, authorization, and following
* **Restaurant** — owns restaurants, menus, and menu items
* **Discovery** — indexes and ranks posts and other content
* **Notifications** — handles notifications triggered by social activity
* **Administration** — handles moderation and administrative actions

