# Domains

> **Version:** 0.2 (Draft)
>
> **Project:** Transcendence
>
> **Purpose:** Define the foundational business domains of the platform.
>
> **Last Updated:** 2026-09-11

---

# Introduction

This document provides an overview of the core business domains that form the foundation of the platform.

A **domain** represents a fundamental business concept with its own data, lifecycle, business rules, and relationships to other domains.

Domains describe **what exists within the product**, independently of how users interact with it or how it is presented in the interface.

The current version of the product is centered around three primary experiences:

* **Social food content** through posts
* **Communication** between users and food businesses
* **Ordering** dishes from food businesses

The platform supports two types of users:

* **Food Lovers** — users who discover food, create posts/reviews, interact with other users and businesses, follow accounts, chat, and request orders.
* **Food Businesses** — business accounts that manage their business presence, publish food content, manage menus, receive order requests, and interact with customers.

---

# What is a Domain?

Within this project, a domain represents a core business concept that:

* Has a distinct identity.
* Owns its own data.
* Defines business rules.
* Has a lifecycle.
* Interacts with other domains.
* Exists independently of any specific feature or page.

A domain should represent something meaningful to the product itself, rather than a technical implementation detail or interface element.

Examples include:

* A User
* A Restaurant
* A Menu Item
* A Post

Domains should remain relatively stable even as features and user interfaces evolve.

---

# Domains vs Features

Domains and features serve different purposes.

A **domain** defines **what the platform manages**.

A **feature** defines **what users can do with those domains**.

For example:

| Domain        | Related Features                             |
| ------------- | -------------------------------------------- |
| Users         | Authentication, Profiles, Following          |
| Restaurants   | Restaurant Management, Discovery             |
| Menu Items    | Menu Management, Discovery, Search, Ordering |
| Posts         | Feed, Posting, Reviews, Social Interactions  |

A single domain may be used by multiple features.

---

# Core Domains

The current version of the platform is built around six core domains.

## Users

Represents every account that interacts with the platform.

A User can be either:

* **Food Lover**
* **Food Business**

Food Lovers can create posts, interact with other users and businesses, follow accounts, communicate through conversations, and submit order requests.

Food Businesses use their accounts to manage their business presence, publish posts, manage menus, communicate with customers, and receive order requests.

See:

* `users.md`

---

## Restaurants

Represents the food business entity managed by a food business account.

A Restaurant contains the public business identity and information presented to customers, such as:

* Name
* Description
* Location
* Contact information
* Business information
* Menu
* Public content

A Restaurant is associated with a food business user and provides the context in which menu items, business posts, reviews, and order requests exist.

See:

* `restaurants.md`

---

## Menu Items

Represents individual food and beverage offerings provided by restaurants.

Menu Items are central objects throughout the platform. Users can discover them, view them through restaurant or post content, review them, and submit order requests for them.

Menu Items contain information such as:

* Name
* Description
* Price
* Availability
* Images
* Restaurant association

See:

* `menu-items.md`

---

## Posts

Represents the social content published on the platform.

There are two primary types of posts:

### Food Business Posts

Posts published by food businesses to showcase their food, restaurant, promotions, or other content.

A business post may optionally be associated with a Menu Item.

When a post references an orderable Menu Item, users can initiate an order request directly from the post.

### Food Lover Posts

Posts created by food lovers representing their dining experiences.

A food lover post can contain:

* Photos
* Description
* Rating
* Restaurant reference
* Optional Menu Item reference

Food Lover Posts therefore serve as the platform's primary **review mechanism**.

Rather than maintaining separate Post and Review domains, reviews are represented as a specific type of user-generated post.

See:

* `posts.md`

---

# Domain Relationships

The core domains are closely connected.

```text
Users
│
├── are ────────────────► Food Lovers
│
├── are ────────────────► Food Businesses
│
├── create ─────────────► Food Lover Posts
│
├── publish ────────────► Food Business Posts
│
├── follow ─────────────► Users
│
└── participate in ────► Conversations


Food Businesses
│
└── manage ─────────────► Restaurants
                              │
                              └── own ─────────────► Menu Items


Restaurants
│
├── have ───────────────► Food Business Posts
│
├── receive ────────────► Order Requests
│
└── are referenced by ──► Food Lover Posts


Posts
│
├── may reference ──────► Restaurants
│
└── may reference ──────► Menu Items


Menu Items
│
├── belong to ──────────► Restaurants
│
├── may be referenced by► Posts
│
└── may be ordered through► Orders

```

---

# Domain Principles

The project follows several principles when defining domains.

## Stable

Domains should remain relatively stable throughout the lifetime of the project.

Features and UI flows may change without necessarily changing the underlying business domains.

---

## Independent

Domains should describe business concepts rather than interface elements.

Examples of things that are **not** domains include:

* Home Feed
* Search
* Restaurant Page
* Profile Page
* Notification Center
* Navigation Bar
* Order Button

These belong to features or presentation.

---

## Business-Oriented

Domains should reflect how the product operates from a business perspective rather than how the database happens to be structured.

For example, an **Order Request** is a business concept because it represents a real interaction between a customer and a restaurant.

---

## Reusable

Multiple features may interact with the same domain.

For example, the **Menu Item** domain may be used by:

* Discovery
* Search
* Posts
* Ordering
* Restaurant Management
* Reviews

without becoming part of any single feature.

---

## Avoid Artificial Domains

Not every concept requires its own domain.

A concept should become a separate domain only when it has enough independent:

* Data
* Business rules
* Lifecycle
* Relationships
* Responsibility

For example, **Reviews** are currently represented as a type of Food Lover Post rather than as a separate domain.

Likewise, **Food Lovers** and **Food Businesses** are user types rather than separate domains.

---

# Future Domains

As the platform evolves, additional domains may emerge.

Potential future domains include:

* Payments
* Deliveries
* Promotions
* Events
* Recipes
* Notifications
* Recommendations

These should only become independent domains when they develop enough business logic and lifecycle to justify the separation.

---

# Related Documents

* `features/00-features-overview.md`
* `architecture/system-design.md`
* Individual domain specifications

