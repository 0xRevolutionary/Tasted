# Menu Items

> **Domain:** Core
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Menu Items domain defines every item offered by restaurants on the platform.

A Menu Item represents a single offering that users can discover, save, review, and share. It is one of the primary entities of the application and enables food-first discovery rather than restaurant-first discovery.

This document defines what a Menu Item is and the business rules governing it.

It does **not** define how restaurant menus are organized or displayed.

---

# Goals

- Represent every item offered by a restaurant.
- Enable food-first discovery.
- Allow users to review and save individual items.
- Support rich metadata for recommendations and search.
- Maintain consistency across restaurants.

---

# Responsibilities

The Menu Items domain is responsible for:

- Item identity
- Item information
- Pricing
- Availability
- Categorization
- Relationships with restaurants
- Relationships with reviews and collections

---

# Menu Item Model

## Identity

Every Menu Item has:

- Menu Item ID
- Name
- Description
- Slug

---

## Classification

A Menu Item belongs to:

- One Restaurant

A Menu Item may belong to:

- One Menu Section
- Multiple Tags

Examples of menu sections:

- Appetizers
- Main Courses
- Desserts
- Drinks

Examples of tags:

- Spicy
- Vegetarian
- Vegan
- Halal
- Gluten-Free

---

## Pricing

A Menu Item may define:

- Current Price
- Currency

Future:

- Promotional Price
- Multiple Sizes
- Dynamic Pricing

---

## Availability

Possible states include:

- Available
- Temporarily Unavailable
- Seasonal
- Discontinued

---

## Media

A Menu Item may have:

- Primary Image
- Gallery (Future)

---

# Relationships

A Menu Item belongs to:

- One Restaurant

A Menu Item can have:

- Many Reviews
- Many Photos
- Many Collections referencing it
- Many Craving Boards referencing it (Future)

---

# Business Rules

## Creation

Only Restaurant Accounts can create Menu Items.

---

## Naming

- Name is required.
- Names do not need to be unique.
- Restaurants may have items with identical names.

---

## Pricing

- Prices cannot be negative.
- Currency follows the restaurant's configured currency.

---

## Availability

Unavailable items remain visible unless removed by the restaurant.

Historical reviews remain accessible.

---

## Deletion

Menu Items are soft deleted.

Historical reviews and collection references remain preserved.

---

# Permissions

Restaurant Accounts can:

- Create Menu Items
- Edit Menu Items
- Archive Menu Items
- Update availability

Users can:

- View Menu Items
- Save Menu Items
- Review Menu Items
- Share Menu Items

Administrators can:

- Moderate inappropriate content.

---

# Used By

This domain is consumed by:

- Restaurant Page
- Discover
- Search
- Home Feed
- Reviews
- Collections
- Recommendations

---

# Out of Scope

This document does not define:

- Restaurant menus
- Recommendation algorithms
- Search indexing
- Restaurant information
- User collections

These are documented separately.

---

# Open Questions

- Should Menu Items support multiple images?
- Should restaurants be able to schedule availability?
- Should ingredients become first-class entities?
- Should nutritional information be supported?
- Should users be notified when an unavailable item returns?
