# Project Design

## MVP Features

```
user posts a meal (photo + text + linked menu item)
         ▼
Others see it in a feed
         ▼
tap 'order this'
         ▼
basic checkout
```

## Core entities

```
User
Restaurant
Menu + MenuItems
Post(photo + caption + linked MenuItem + Linked Order)
Order
useer interaction (following + message)
```

---

## Domain Model

Full schema for the entities grouped by the bounded context that owns them.

### User

```mermaid
classDiagram
    class User {
        -UUID id (unique)
        -string email (unique)
        -string password_hash
        -string username (unique)
        -string bio
        -string avatar_url
        -int follower_count
        -DateTime created_at
        -DateTime updated_at
    }
    class Follow {
        -UUID id
        -UUID follower_id
        -UUID following_id
        -DateTime created_at
        note "follower_id != following_id"
        note "unique(follower_id, following_id)"
    }
    User "1" --> "0..*" Follow : follower
    Follow --> "1" User : following

```

> `Follow` links two `User,` one as `follower` one as `following` with the constraints `follower_id != following_id` and a uniqueness constraint on `(follower_id, following_id)`
> 

### Restaurants

```mermaid
classDiagram
    class Restaurant {
        -UUID id
        -string name
        -string address
        -string Description
        -DateTime created_at
        -DateTime updated_at
    }
    class Menu_Items {
        -UUID id
        -restaurant_id
        -name
        -description
        -price
        -photo_url
        -DateTime created_at
        -DateTime updated_at
    }
    class Order {
        -UUID id
        -user_id
        -menu_item_id
        -status
        -DateTime created_at
        -DateTime updated_at
    }
    Restaurant "1" --> "*" Menu_Items
    Menu_Items "1" --> "*" Order
```

### Social

```mermaid
classDiagram
    class Post {
        -UUID id
        -user_id
        -restaurant_id
        -menu_item_id (nullable)
        -rating
        -caption
        -photo_url
        -created_at
    }
    class Comment {
        -UUID id
        -post_id
        -user_id
        -text
        -created_at
    }
    class Like {
        -UUID id
        -post_id
        -user_id
        -created_at
        UNIQUE(post_id, user_id)
    }

    class Conversation {
        -UUID id
        -DateTime created_at
        -DateTime updated_at
    }

    class ConversationParticipant {
        -UUID conversation_id
        -UUID user_id
        -DateTime joined_at
    }

    class Message {
        -UUID id
        -UUID conversation_id
        -UUID sender_id
        -string text
        -DateTime sent_at
        -DateTime updated_at
    }

    Post "1" --> "*" Comment
    Post "1" --> "*" Like
    Conversation "1" --> "2..*" ConversationParticipant : has
    ConversationParticipant "*" --> "1" Conversation : belongs to
    Conversation "1" --> "0..*" Message : contains
    Message "*" --> "1" Conversation : belongs to
```

> `Message` (chat) lives in Social but isn't tied to a `Post` it's an independent aggregate for direct messaging.
> 


### Vault
```mermaid
classDiagram
    class Vault {}

```
### Notifications

```mermaid
classDiagram
    class Notification {
        -UUID id
        -user_id (recipient)
        -actor_id (who triggered it)
        -type (enum: comment, like, order)
        -target_id (post or order id)
        -created_at
    }
```

## The database tables
```
USER:
    1. users
    2. follows
RESTAURANTS
    3. restaurants
    4. restaurant_accounts
    5. menu_items
    6. orders
SOCIAL
    7. posts
    8. likes
    9. comments
    10. messages
NOTIFICATIONS
    11. notifications
```
---

## Services Diagram

```jsx
                   ┌──────────────┐
                   │ API Gateway  │
                   └───────┬──────┘
                           │
       ┌────────────┬────────────┼────────────┐
       ▼            ▼            ▼            ▼
      User       Social      Restaurants     Vault
       │            │            │            │
       │            │            │            │
       └────────────┴────────────┴────────────┘
                           │
                    publish events
                           │
                           ▼
                 ┌───────────────────┐
                 │   Message Broker  │
                 └─────────┬─────────┘
                           │
                 ┌─────────┴─────────┐
                 ▼                   ▼
    Notifications       Discovery
```

## **Services Responsibility**

### Identity

1. Login/logout
2. Simple Authentication tokens/sessions

### Users

1. Profile (can be updated)
2. Username
3. Avatar
4. Friends/followers and status

---

### 3. Restaurants

1. Restaurants
2. Menus
3. Menu items
4. Orders
5. Order status
6. Order history

### 4. Social

1. Post (no review; the post is eliminating the need for reviews)
2. Comments
3. Likes
4. chat/message

---

### 5. Discovery

1. Feed
2. Recommendation logic
3. Ranking
4. Search and filter system

### 6. Notifications

1. New comment
2. New like
3. Friend activity
4. Order status changes

---

### Current map

```
Identity       → Authentication
Users          → Profiles / Friends
Restaurants    → Restaurants / Menus / Cart / Orders
Social         → Post / Comments / Likes / Photos
Discovery      → Feed / Recommendations
Notifications  → Notifications
```

---

## Key Flows

How the services collaborate for the scenarios that matters. read it to get the shape of a request.

### Identity: Register

```mermaid
sequenceDiagram
    participant Client
    participant API Gateway
    participant Identity
    participant Users
    participant Message Broker

    Client->>API Gateway: POST /auth/register
    API Gateway->>Identity: forward request
    Identity->>Identity: create AuthAccount
    Identity->>Message Broker: publish user.registered
    Message Broker-->>Users: consume user.registered
    Users->>Users: create UserProfile
    Identity-->>API Gateway: access_token, refresh_token
    API Gateway-->>Client: Tokens
```

### The Core Loop: Order → Post

```mermaid
sequenceDiagram
    participant Client
    participant API Gateway
    participant Restaurant
    participant Social
    participant Message Broker

    Client->>API Gateway: POST /order (menu_item_id)
    API Gateway->>Restaurant: forward request
    Restaurant->>Restaurant: create Order, status = placed
    Restaurant-->>API Gateway: order_id
    API Gateway-->>Client: order_id

    Client->>API Gateway: POST /posts (caption, photo, order_id)
    API Gateway->>Social: forward
    Social->>Social: create Post
    Social->>Message Broker: publish post.created
    Message Broker->>Message Broker: consume post.created → update feed index
    Social-->>API Gateway: post
    API Gateway-->>Client: post
```

### Real-Time Interaction: Like

```mermaid
sequenceDiagram
    participant Client A
    participant API Gateway
    participant Social
    participant Message Broker
    participant Notification
    participant Client B

    Client A->>API Gateway: POST /post/:id/like
    API Gateway->>Social: forward request
    Social->>Social: create Like
    Social->>Message Broker: publish post.liked
    Social-->>API Gateway: like count
    API Gateway-->>Client A: like count

    Message Broker->>Notification: consume post.liked
    Notification->>Notification: create notification
    Notification-->>Client B: ws notification.new
```

### Order Status Update

```mermaid
sequenceDiagram
    participant Restaurant Admin
    participant API Gateway
    participant Restaurant
    participant Message Broker
    participant Notification
    participant Order Owner

    Restaurant Admin->>API Gateway: PATCH /orders/:id/status
    API Gateway->>Restaurant: forward request
    Restaurant->>Restaurant: update order status
    Restaurant->>Message Broker: publish order.status_changed
    Restaurant-->>API Gateway: order
    API Gateway-->>Restaurant Admin: order

    Message Broker->>Notification: consume order.status_changed
    Notification->>Notification: create notification
    Notification-->>Order Owner: ws notification.new
```

---

## API & Event

## 1. Identity

| Method | Endpoint | Body | Response | Notes |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | `{email, username, password}` | `{user_id}` | Creates Auth record
publishes `user.registered` event |
| POST | `/auth/login` | `{email, password}` | `{access_token, refresh_token}` | login wsaf
access: short term
refresh: long term |
| POST | `/auth/logout` | `{refresh_token}` | `204` (walo) | Invalidates refresh token to not generate access_token |
| POST | `/auth/refresh` | `{refresh_token}` | `{access_token}` | token that keep user login without password each time |
| GET | `/auth/verify` |  | `{user_id, valid: true}` | used by API Gateway to validate requests before routing |

**Publishes:** `user.registered`

---

## 2. Users

| Method | Endpoint | Body | Response | Notes |
| --- | --- | --- | --- | --- |
| GET | `/users/{id}` |  | `{id, username, avatar_url, bio, follower_count, following_count}` | Public profile view |
| PATCH | `/users/{id}` | `{username?, bio?}` | `{user}` | Owner only
update info |
| POST | `/users/{id}/avatar` | `multipart/form-data` | `{avatar_url}` | upload avatar (we need to decide storage) |
| POST | `/users/{id}/follow` |  | `{status: "following"}` | Publishes `user.followed` |
| DELETE | `/users/{id}/follow` |  | `204` | Unfollow (we might add user.unfolwed event) |
| GET | `/users/{id}/followers` |  | `{items: [user]}` | chof followers |
| GET | `/users/{id}/following` |  | `{items: [user]}` | chof following |

**Consumes:** `user.registered` → create blank profile row
**Publishes:** `user.followed`

---

## 3. Restaurants

| Method | Endpoint | Body | Response | Notes |
| --- | --- | --- | --- | --- |
| GET | `/restaurants` | query: `?search=` | `{items: [restaurant]}` | list restaurants |
| GET | `/restaurants/{id}` |  | `{restaurant, menu: [menu_item]}` | menu of the restaurant |
| GET | `/menu-items/{id}` |  | `{menu_item}` | menu item
Used by Social when resolving a post's linked item |
| POST | `/orders` | `{menu_item_id, restaurant_id}` | `{order_id, status: "placed"}` | Place order
mock checkout.
Publishes `order.created` |
| GET | `/orders/{id}` |  | `{order}` | Owner only
order details |
| GET | `/orders` | query: `?user_id=` | `{items: [order]}` | Order history |
| PATCH | `/orders/{id}/status` | `{status}` | `{order}` | update order sataus
Publishes `order.status_changed` |

**Publishes:** `order.created`, `order.status_changed`

---

## 4. Social

| Method | Endpoint | Body | Response | Notes |
| --- | --- | --- | --- | --- |
| POST | `/posts` | `{caption, photo, menu_item_id, order_id?}` | `{post}` | create post
Publishes `post.created` |
| GET | `/posts/{id}` |  | `{post}` | post detail |
| DELETE | `/posts/{id}` |  | `204` | Owner only
delete a post |
| POST | `/posts/{id}/like` |  | `{like_count}` | Like
Publishes`post.liked` |
| DELETE | `/posts/{id}/like` |  | `{like_count}` | Unlike (might need post.unlike) |
| GET | `/posts/{id}/comments` |  | `{items: [comment]}` | get comments |
| POST | `/posts/{id}/comments` | `{text}` | `{comment}` | add comment
Publishes`comment.created` |

**WebSocket** `/ws/chat/{conversation_id}` 

We need that for chat and notification, normal request/response doesn’t update message and notifs automatically we need a WebSocket (most likely built in Django - I hope yes-)

| Event (client→server) | Payload | Event (server→client) | Payload |
| --- | --- | --- | --- |
| `message.send` | `{text}` | `message.new` | `{id, sender_id, text, sent_at}` |
| `typing.start` |  | `typing.update` | `{user_id}` |

**Publishes:** `post.created`, `post.liked`, `comment.created`

---

## 5. Discovery

| Method | Endpoint | Body | Response | Notes |
| --- | --- | --- | --- | --- |
| GET | `/feed` | query: `?cursor=&limit=` | `{items: [post_summary], next_cursor}` | Reverse-chron of followed users
recommendation logic layers on later |
| GET | `/search` | query: `?q=&type=posts|restaurants|users` | `{items}` |  |
| GET | `/recommendations` |  | `{items: [post_summary]}` | AI module hooks |

**Consumes:** `post.created`, `post.liked`, `user.followed` → maintains its own read-optimized feed index (denormalized, not a live join into Social's DB)

---

## 6. Notifications

**WebSocket** `/ws/notifications`

| Event (server→client) | Payload |
| --- | --- |
| `notification.new` | `{type, actor_id, target_id, created_at}` |

| Method | Endpoint | Response |
| --- | --- | --- |
| GET | `/notifications` | `{items: [notification]}` |
| PATCH | `/notifications/{id}/read` | `{notification}` |

**Consumes:** `comment.created`, `post.liked`, `user.followed`, `order.status_changed` → generates and pushes a notification for each

---

## Event Summary

| Event | Published by | Consumed by |
| --- | --- | --- |
| `user.registered` | Identity | Users |
| `user.followed` | Users | Discovery, Notifications |
| `order.created` | Restaurants | (available for future use) |
| `order.status_changed` | Restaurants | Notifications |
| `post.created` | Social | Discovery |
| `post.liked` | Social | Discovery, Notifications |
| `comment.created` | Social | Notifications |
