# Domains

> **Version:** 0.1 (Draft)
>
> **Project:** Transcendence
>
> **Purpose:** Define the foundational business domains of the platform.
>
> **Last Updated:** 2026-07-17

---

# Introduction

This document provides an overview of the core business domains that make up the foundation of the platform.

A **domain** represents a fundamental business concept with its own data, lifecycle, business rules, and relationships to other domains.

Domains describe **what exists** within the product, independently of how users interact with it or how it is presented in the interface.

Individual domain documents provide the detailed specification for each domain.

---

# What is a Domain?

Within this project, a domain represents a core business entity that:

- Has a distinct identity.
- Owns its own data.
- Defines business rules.
- Has a lifecycle.
- Interacts with other domains.
- Exists independently of any specific feature or page.

Examples include:

- A User
- A Restaurant
- A Menu Item
- A Review
- A Collection

Domains should remain stable even as features and user interfaces evolve.

---

# Domains vs Features

Domains and features serve different purposes.

A **domain** defines **what the platform manages**.

A **feature** defines **what users can do**.

For example:

| Domain | Related Features |
|----------|------------------|
| Users | Authentication, User Profile, Messaging |
| Restaurants | Restaurant Management, Discovery, Ordering |
| Menu Items | Discovery, Search, Ordering |
| Reviews | Reviews, Discovery, Notifications |
| Collections | Collections, Discovery, Search |

---

# Core Domains

The MVP is built around five foundational domains.

## Users

Represents every person who interacts with the platform.

Users create reviews, build collections, communicate with restaurants, and discover new food experiences.

See:

- `users.md`

---

## Restaurants

Represents businesses that publish menus and receive customer interactions.

Restaurants maintain their public information and manage their menu items.

See:

- `restaurants.md`

---

## Menu Items

Represents individual food and beverage offerings provided by restaurants.

Menu Items are the primary objects users discover, review, save, and order.

See:

- `menu-items.md`

---

## Reviews

Represents user-generated dining experiences associated with restaurants and optionally with menu items.

Reviews power discovery, recommendations, and social engagement.

See:

- `reviews.md`

---

## Collections

Represents curated groups of restaurants and menu items created by users.

Collections allow users to organize and share their food discoveries.

See:

- `collections.md`

---

# Domain Relationships

The core domains are closely connected.

```text
Users
│
├── write ─────────────► Reviews
│
├── create ────────────► Collections
│
└── interact with ─────► Restaurants

Restaurants
│
└── own ───────────────► Menu Items

Reviews
│
├── reference ─────────► Restaurants
└── optionally reference► Menu Items

Collections
│
├── contain ───────────► Restaurants
└── contain ───────────► Menu Items
```

---

# Design Principles

The project follows several principles when defining domains.

## Stable

Domains should remain relatively stable throughout the lifetime of the project.

---

## Independent

Domains should describe business concepts rather than user interface elements.

Examples of things that are **not** domains include:

- Home Feed
- Search Page
- Navigation Bar
- Notifications Panel

These are application features or presentation concerns.

---

## Business-Oriented

Domains should reflect how the business thinks about the product rather than how the database is structured.

---

## Reusable

Multiple features may interact with the same domain.

For example:

The Menu Item domain is used by:

- Discovery
- Search
- Ordering
- Reviews
- Collections

without becoming part of any single feature.

---

# Future Domains

As the platform evolves, additional domains may emerge.

Potential future domains include:

- Orders
- Payments
- Recipes
- Promotions
- Events

These are intentionally excluded from the MVP until the existing business model has been validated.

---

# Related Documents

- `features/features.md`
- `architecture/system-design.md`
- Individual domain specifications
