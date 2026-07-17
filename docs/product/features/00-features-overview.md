# Features

> **Version:** 0.2 (Draft)
>
> **Project:** Social Food Platform
>
> **Purpose:** Define the functional capabilities of the application independently of UI and implementation.
>
> **Last Updated:** 2026-07-16 by yhossni

---

# Introduction

This document defines the functional capabilities of the platform.

Unlike the domain documents, which define the business entities managed by the system, this document describes **what users can do**.

Each feature builds upon one or more core domains.

---

# Core Domains

The application is built around five foundational business domains.

- Users
- Restaurants
- Menu Items
- Reviews
- Collections

These domains are documented separately.

---

# Product Pillars

Every feature should reinforce one or more of these pillars.

- 🍽️ Discover
- ❤️ Engage
- 📚 Collect

Future

- 🛒 Order

---

# Feature Categories

## Platform

- Authentication
- Authorization
- Notifications
- Administration

---

## Discovery

- Home Feed
- Search
- Restaurant Discovery
- Menu Item Discovery
- Trending
- Nearby

---

## User Features

- Manage Profile
- Follow Users
- View Activity
- Preferences

---

## Restaurant Features

- Submit Restaurant
- Manage Restaurant
- Manage Menu Items
- Publish Restaurant Posts *(Future)*

---

## Reviews

- Write Review
- Edit Review
- Delete Review
- Upload Review Photos

Future

- Restaurant Replies
- Helpful Votes
- Review Reactions

---

## Collections

- Create Collection
- Edit Collection
- Delete Collection
- Add Restaurant
- Add Menu Item
- Remove Items
- Reorder Items
- Share Collection

Future

- Collaborative Collections
- Collection Templates
- Follow Collections

---

## Search

Users can search:

- Restaurants
- Menu Items
- Users
- Collections

Filters include:

- Cuisine
- Price
- Rating
- Dietary Preferences
- Distance

Future

- Visual Search
- Voice Search

---

## Social

- Follow Users
- Follow Restaurants *(Future)*
- Share Collections
- Share Reviews

Future

- Activity Feed
- Likes
- Comments

---

# Future Capabilities

These features intentionally fall outside the MVP.

## Ordering

- Place Order
- Track Order
- Cancel Order
- Order History

---

## Messaging

- User ↔ Restaurant Conversations

---

## AI

### Recommendation Engine

Personalized recommendations based on:

- Reviews
- Collections
- Saved Items
- Browsing Activity
- Cuisine Preferences

Outputs

- Restaurant Suggestions
- Menu Item Suggestions
- Personalized Discover Feed

---

### AI Assistant

Future conversational assistant capable of:

- Food recommendations
- Restaurant discovery
- Collection generation

---

# Feature Dependencies

Authentication

├── Users

├── Reviews

├── Collections

└── Restaurants

---

Users

├── Reviews

├── Collections

└── Following

---

Restaurants

├── Menu Items

├── Reviews

└── Discovery

---

Menu Items

├── Reviews

├── Collections

└── Discovery

---

Collections

├── Users

├── Restaurants

└── Menu Items

---

# MVP Definition

A successful MVP allows users to:

✅ Create an account

✅ Discover restaurants

✅ Discover menu items

✅ Search food

✅ Submit restaurants

✅ Manage restaurant information

✅ Write reviews

✅ Save restaurants

✅ Save menu items

✅ Organize collections

✅ Share collections

The architecture should remain modular so additional capabilities such as ordering, messaging, AI recommendations, and restaurant publishing can be introduced without requiring fundamental changes to the core business domains.
