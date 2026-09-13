# Restaurant

> **Category:** Architecture
>
> **Status:** MVP
>
> **service:** Restaurant

# Purpose

The Restaurant service owns the platform's restaurant-related business capabilities.

It is responsible for:

* restaurants
* menus
* menu items
* restaurant-specific business information
* order requests

The service is also responsible for the restaurant-side state of these entities.

A Restaurant is associated with a Food Business account owned by the **Users & Identity** service. The association crosses the service boundary, but ownership of the Restaurant remains within this service.

---

# Responsibilities

| Capability            | Responsibility                                     |
| --------------------- | -------------------------------------------------- |
| Restaurant Management | Restaurant identity and business information       |
| Menu Management       | Creating and managing restaurant menus             |
| Menu Item Management  | Creating and managing menu items                   |
| Order Requests        | Receiving and managing requests submitted by users |
| Restaurant Lifecycle  | Restaurant status and availability                 |

The service does **not** own:

* user accounts
* authentication
* authorization
* user profiles
* following relationships
* posts
* conversations
* messages
* likes, comments, or shares
* search indexes
* recommendations
* notifications
* administrative workflows

---

# Class Model

```mermaid
classDiagram
    class Restaurant {
        -UUID id
        -UUID business_user_id
        -string name
        -string description
        -string address
        -Cuisine[] cuisines
        -PriceRange price_range
        -string contact
        -OpeningHours opening_hours
        -RestaurantStatus status
        -DateTime created_at
        -DateTime updated_at
    }

    class Menu {
        -UUID id
        -UUID restaurant_id
        -string name
        -string description
        -DateTime created_at
        -DateTime updated_at
    }

    class MenuItem {
        -UUID id
        -UUID restaurant_id
        -UUID menu_id
        -string name
        -string description
        -decimal price
        -string photo_url
        -bool available
        -DateTime created_at
        -DateTime updated_at
    }

    class OrderRequest {
        -UUID id
        -UUID user_id
        -UUID menu_item_id
        -OrderRequestStatus status
        -DateTime created_at
        -DateTime updated_at
    }

    Restaurant "1" --> "0..*" Menu : contains
    Restaurant "1" --> "0..*" MenuItem : offers
    Menu "1" --> "0..*" MenuItem : contains
    MenuItem "1" --> "0..*" OrderRequest : requested through

    note for Restaurant "business_user_id references a User owned by Users & Identity"
    note for MenuItem "menu_id must belong to the same restaurant"
    note for OrderRequest "user_id references a User owned by Users & Identity"
```

---

# Restaurant

`Restaurant` represents the business entity managed by a Food Business account.

It answers the question:

> **What restaurant does this business operate on the platform?**

## Attributes

| Attribute          | Description                                | Decision                         |
| ------------------ | ------------------------------------------ | -------------------------------- |
| `id`               | Unique restaurant identifier               | UUID                             |
| `business_user_id` | Food Business user managing the restaurant | Cross-service reference          |
| `name`             | Restaurant name                            | Required                         |
| `description`      | Restaurant description                     | Optional                         |
| `address`          | Restaurant address                         | Required                         |
| `cuisines`         | Cuisine offered by the restaurant          | Multiple values                  |
| `contact`          | Restaurant contact information             | Optional                         |
| `opening_hours`    | Restaurant opening hours                   | Structured value                 |
| `status`           | Current restaurant state                   | Controlled by Restaurant service |
| `created_at`       | Restaurant creation timestamp              | Required                         |
| `updated_at`       | Last modification timestamp                | Required                         |

---

## `id`

The Restaurant ID is the canonical identifier for the restaurant within the platform.

Other services reference the restaurant using this ID.

For example, Social may store:

```text
restaurant_id
```

when a Post references a Restaurant.

Social does not own the Restaurant.

---

## `business_user_id`

This is the most important cross-service relationship in this model.

```text
business_user_id → Users & Identity.User.id
```

The Restaurant service stores the identifier of the Food Business account/user responsible for the restaurant.

Conceptually:

```text
Users & Identity
┌─────────────────┐
│ User            │
│ id = U123       │
│ type = BUSINESS │
└────────┬────────┘
         │
         │ business_user_id
         ▼
Restaurant Service
┌─────────────────┐
│ Restaurant      │
│ id = R456       │
└─────────────────┘
```

The Restaurant service does **not** store a copy of the User or Account as its own entity.

It only stores the identifier required to establish the relationship.

There is therefore no direct database relationship between the two services.

## `cuisines`

Represents the cuisines offered by the restaurant.

A restaurant may belong to multiple cuisine categories.

```text
cuisines = [MOROCCAN, MEDITERRANEAN]
```

This information can be used by Discovery for filtering, search, and recommendations.

The Restaurant service remains the source of truth.

## `price_range`

Represents the general price level of the restaurant.

The value should use the platform's standardized price-range representation rather than arbitrary text.

This allows Discovery and Search to filter restaurants consistently.

## `contact`

Contains the restaurant's public contact information.

This may include information such as a phone number or other supported contact methods.

The exact structure can evolve as the contact requirements become clearer.

## `opening_hours`

Represents the restaurant's operating schedule.

This should be modeled as structured data rather than a free-form string so that the platform can eventually support operations such as:

- "open now"
- filtering by opening hours
- displaying today's schedule
- determining whether ordering requests can currently be submitted

The exact representation of recurring weekly schedules can be defined at the implementation level.

---

# Restaurant and Business Account Relationship

The current product model defines:

> One Food Business account manages exactly one Restaurant.

Therefore, conceptually:

```text
Account 1 ─── 1 User
                 │
                 │ manages
                 │
                 ▼
             Restaurant
```

The first relationship belongs to Users & Identity.

The second relationship is represented in the Restaurant service through `business_user_id`.

This means the Restaurant service remains the source of truth for the Restaurant, while Users & Identity remains the source of truth for the identity of the business account.

---

# Restaurant Status

`status` represents the lifecycle state of a Restaurant.

Possible states include:

```text
PENDING
APPROVED
REJECTED
SUSPENDED
```

The exact lifecycle is:

```text
PENDING
   |
   +----> APPROVED
   |
   +----> REJECTED

APPROVED
   |
   v
SUSPENDED
```

The Restaurant service owns the actual Restaurant status.

Administration owns the **administrative decision/workflow** that may cause that status to change.

For example:

```text
Administration
      |
      | approve restaurant
      v
Restaurant Service
      |
      | status = APPROVED
      v
Restaurant
```

Administration does not directly modify the Restaurant database.

---

# Menu

A `Menu` represents a collection of menu items belonging to a Restaurant.

A Restaurant can have multiple menus.

Examples might include:

```text
Restaurant
├── Breakfast
├── Lunch
├── Dinner
└── Drinks
```

## Attributes

| Attribute       | Description                   |
| --------------- | ----------------------------- |
| `id`            | Unique menu identifier        |
| `restaurant_id` | Restaurant that owns the menu |
| `name`          | Menu name                     |
| `description`   | Optional menu description     |
| `created_at`    | Creation timestamp            |
| `updated_at`    | Last modification timestamp   |

The Restaurant service owns both the Restaurant and its Menus.

---

# Menu Item

`MenuItem` represents an individual item offered by a Restaurant.

## Attributes

| Attribute       | Description                                 |
| --------------- | ------------------------------------------- |
| `id`            | Unique menu item identifier                 |
| `restaurant_id` | Restaurant offering the item                |
| `menu_id`       | Menu containing the item                    |
| `name`          | Item name                                   |
| `description`   | Item description                            |
| `price`         | Current displayed price                     |
| `photo_url`     | Reference to item image                     |
| `available`     | Whether the item can currently be requested |
| `created_at`    | Creation timestamp                          |
| `updated_at`    | Last modification timestamp                 |

---

# Menu Item Ownership

A Menu Item belongs to a Restaurant and is optionally organized within a Menu.

The following invariant must hold:

```text
menu.restaurant_id == menu_item.restaurant_id
```

This prevents an item belonging to one restaurant from being placed inside another restaurant's menu.

Conceptually:

```text
Restaurant
    |
    +── Menu
    |     |
    |     +── MenuItem
    |
    +── MenuItem
```

The direct `restaurant_id` on `MenuItem` provides an explicit restaurant ownership reference, while `menu_id` identifies its menu.

---

# Order Request

The platform does not currently implement a complete ordering system.

The entity is therefore called `OrderRequest` rather than `Order`.

An Order Request represents a user's request to obtain a specific menu item from a restaurant.

## Attributes

| Attribute      | Description                         |
| -------------- | ----------------------------------- |
| `id`           | Unique request identifier           |
| `user_id`      | User submitting the request         |
| `menu_item_id` | Requested menu item                 |
| `status`       | Platform-level request state        |
| `created_at`   | Request creation timestamp          |
| `updated_at`   | Last request modification timestamp |

---

# Order Request Lifecycle

The platform currently owns only a minimal lifecycle:

```text
SUBMITTED → FORWARDED
```

The request is submitted by a Food Lover and forwarded to the Restaurant.

After that, the restaurant handles the actual order outside the platform.

The platform does **not** currently own:

* payment
* cart management
* checkout
* delivery
* pickup
* preparation
* fulfillment
* refunds
* cancellation workflow
* completed order state

Therefore, `OrderRequest` should not evolve into a full `Order` model unless the product requirements change.

---

# Order Request Cross-Service References

`OrderRequest` references a User owned by Users & Identity:

```text
user_id → Users & Identity.User.id
```

It also references a Menu Item owned by this service:

```text
menu_item_id → Restaurant.MenuItem.id
```

Conceptually:

```text
Users & Identity
      |
      | user_id
      v
Restaurant Service
┌──────────────────┐
│ OrderRequest     │
│                  │
│ menu_item_id ────┼──> MenuItem
└──────────────────┘
```

The User is not duplicated inside the Restaurant service.

---

# Cross-Service References

The Restaurant service may contain references to entities owned by other services.

| Reference              | Owner            |
| ---------------------- | ---------------- |
| `business_user_id`     | Users & Identity |
| `OrderRequest.user_id` | Users & Identity |
| `Restaurant.id`        | Restaurant       |
| `Menu.id`              | Restaurant       |
| `MenuItem.id`          | Restaurant       |
| `OrderRequest.id`      | Restaurant       |

These references are identifiers, not shared database relationships.

---

# Service Boundary

The Restaurant service is the source of truth for:

```text
Restaurant
Menu
MenuItem
OrderRequest
```

It is **not** the source of truth for:

```text
User
Account
Follow
```

For example:

```text
Restaurant Service
       |
       | business_user_id
       v
Users & Identity
       |
       v
User
```

The Restaurant service can validate or retrieve information about the referenced User through the appropriate service interface, but it must not access the Users & Identity database directly.

---

# Relationship With Other Services

## Users & Identity

Used for:

* identifying the business account managing a restaurant
* identifying users submitting Order Requests
* authentication and authorization

```text
Users & Identity
       |
       | User identity
       v
Restaurant
```

---

## Social

Social may reference Restaurants and Menu Items from Posts.

```text
Social
   |
   +-- restaurant_id
   |
   +-- menu_item_id
   |
   v
Restaurant Service
```

The Social service owns the Post.

The Restaurant service owns the referenced entities.

---

## Discovery

Discovery consumes Restaurant and Menu Item information to create searchable and discoverable representations.

```text
Restaurant
    |
    | changes/events
    v
Discovery
    |
    v
Search / Ranking Index
```

Discovery does not become the source of truth.

---

## Notifications

Restaurant-related events may generate notifications.

Examples include:

```text
OrderRequestSubmitted
RestaurantApproved
RestaurantUpdated
```

The Restaurant service owns the originating business event.

Notifications owns the resulting notification.

---

## Administration

Administration manages platform-level restaurant operations such as:

* approval
* rejection
* suspension
* moderation

Administration owns the administrative workflow.

Restaurant owns the resulting restaurant state.

---

# Architectural Decisions

| Decision                                                | Rationale                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------- |
| Restaurant owns Menus and Menu Items                    | These capabilities form one cohesive restaurant business boundary   |
| Menu is modeled explicitly                              | A Restaurant can organize multiple Menu Items into multiple Menus   |
| Order is modeled as OrderRequest                        | The platform does not own the actual order lifecycle                |
| Restaurant references User through `business_user_id`   | User identity belongs to Users & Identity                           |
| User data is not duplicated                             | Avoids competing sources of truth                                   |
| OrderRequest references `user_id`                       | The requesting user is owned by Users & Identity                    |
| MenuItem references both Restaurant and Menu            | Makes ownership and menu organization explicit                      |
| MenuItem must belong to the same Restaurant as its Menu | Prevents invalid cross-restaurant associations                      |
| Restaurant status belongs to Restaurant                 | Restaurant remains the source of truth for its own state            |
| Administration does not own Restaurant state            | Administration owns administrative decisions, not business entities |
| IDs cross service boundaries, databases do not          | Preserves service ownership                                         |
| Restaurant owns cuisine information                     | Cuisine describes the restaurant's business offering |
| Restaurants may have multiple cuisines                  | A restaurant can offer several cuisine types |
| Price range is standardized | Enables consistent filtering and discovery |
| Contact information belongs to Restaurant | It is business-specific contact information |
| Opening hours belong to Restaurant | They describe the restaurant's operating schedule |
| Opening hours are structured | Enables future "open now" and schedule-based functionality |
| User preferences remain in Users & Identity | Preferences describe the user, not the restaurant |
| Restaurant attributes can be consumed by Discovery | Discovery uses them for search and recommendation but does not own them |

---

# Important Invariants

The Restaurant service must preserve the following rules.

### Business Account

```text
Restaurant.business_user_id
    → valid Food Business User
```

A Food Business account manages one Restaurant under the current product model.

### Menu

```text
Menu.restaurant_id
    → valid Restaurant
```

### Menu Item

```text
MenuItem.restaurant_id
    → valid Restaurant

MenuItem.menu_id
    → valid Menu

MenuItem.restaurant_id
    ==
Menu.restaurant_id
```

### Order Request

```text
OrderRequest.menu_item_id
    → valid MenuItem

OrderRequest.user_id
    → valid User
```

---

# Out of Scope

The Restaurant service does not currently own:

* user authentication
* user profiles
* following
* social posts
* messaging
* likes
* comments
* shares
* search
* recommendations
* notification delivery
* payment processing
* carts
* checkout
* delivery tracking
* order fulfillment
* refunds
* platform moderation workflows

---

# Future Evolution

The current Restaurant service intentionally groups several related capabilities:

```text
Restaurant
├── Menus
├── Menu Items
└── Order Requests
```

This does not prevent future separation.

For example, if ordering becomes significantly more complex, the Order Request capability could eventually evolve into an independent Ordering service.

Likewise, Menu Management could become independent if its complexity or operational requirements justify separation.

Such changes should be driven by actual architectural needs rather than by creating a service for every entity.

---

# Related Documents

* `00-architecture-overview.md`
* `architecture-style.md`
* `service-boundaries.md`
* `communication.md`
* `data-ownership.md`
* `../product/Domains/02-restaurants.md`
* `../product/Domains/03-menu-items.md`
* `../product/features/profile-management.md`
* `../product/features/ordering.md`

