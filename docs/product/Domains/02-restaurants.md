# Restaurants

> **Domain:** Foundation
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Restaurants domain defines every restaurant that exists on the platform.

It is the source of truth for restaurant identity, metadata, ownership, operational information, and relationships with other domains.

This document does **not** define the Restaurant Profile page or its UI. It defines what a restaurant is and the business rules governing it.

---

# Goals

- Represent every restaurant on the platform.
- Maintain accurate restaurant information.
- Serve as the parent entity for menus, dishes, and restaurant-generated content.
- Support restaurant discovery and recommendations.
- Enable restaurant ownership and verification. (future)

---

# Responsibilities

The Restaurants domain is responsible for:

- Restaurant identity
- Business information
- Location
- Operational hours
- Ownership (future)
- Verification
- Restaurant metadata
- Relationships with menus, dishes, and reviews

---

# Restaurant Model

## Identity

Every restaurant has:

- Restaurant ID
- Name
- Slug
- Description
- Logo
- Cover Image

---

## Business Information

A restaurant may define:

- Cuisine(s)
- Price Range
- Contact Information
- Website
- Social Media Links

---

## Location

Every restaurant has:

- Address
- City
- Country
- Coordinates
- Service Area (Future)

---

## Operating Information

Restaurants maintain:

- Opening Hours
- Temporary Closures
- Holiday Hours
- Status (Open / Closed / Permanently Closed)

---

## Account

Every restaurant is managed by a Restaurant Account.

A restaurant account can:

- Update restaurant information
- Manage menus
- Publish posts
- Upload official media
- Respond to reviews (Future)

The account is created during restaurant onboarding and becomes active after administrative approval.

---

## Ownership (future)

A restaurant may have:

- Claimed Owner (Future)
- Management Team (Future)
- Staff Accounts (Future)

Restaurants can exist before they are claimed by their owners. (Future)

---

## Verification (future)

Possible states:

- Unclaimed
- Claimed
- Verified
- Suspended

Verification confirms ownership, **not** restaurant quality.

---

## Media

A restaurant may have:

- Logo
- Cover Image
- Gallery
- Featured Photos

Additional media uploaded by users belongs to the Media domain.

---

# Relationships

A Restaurant can have:

- Many Menus
- Many Dishes
- Many Reviews
- Many Photos
- Many Followers
- Many Collections referencing it
- Many Craving Boards referencing it

A Restaurant belongs to:

- One Location
- Zero or One Owner (future)

---

# Business Rules

## Restaurant Onboarding

Restaurants are created through an onboarding process.

1. Restaurant account registers.
2. Restaurant information is submitted.
3. Administrators review the submission.
4. Upon approval, the restaurant becomes publicly visible.

Rejected submissions may be edited and resubmitted.

---

## Restaurant Name

- Required
- Not globally unique
- Multiple restaurants may share the same name.

---

## Ownership (future)

A restaurant can only have one verified owner account at a time.

Ownership transfers require administrative approval.

---

## Deletion

Restaurants are never hard deleted.

Instead they may be:

- Archived
- Permanently Closed
- Merged into another listing

Historical reviews and collections must remain intact.

---

## Status

Possible states include:

- Active
- Temporarily Closed
- Permanently Closed
- Archived

---

# Permissions

Restaurant Accounts can:

- Edit restaurant information
- Manage menus
- Manage dishes
- Publish posts
- Upload official photos

Regular Users can:

- View restaurants
- Review restaurants
- Save restaurants
- Follow restaurants

---

# Used By

This domain is consumed by:

- Home Feed
- Discover
- Search
- Restaurant Page
- Reviews
- Collections
- Craving Boards
- Recommendations
- Maps
- Notifications

---

# Out of Scope

This document does not define:

- Restaurant page layout
- Menu structure
- Dish model
- Review system
- Search ranking
- Recommendation algorithms

These are documented separately.

---

# Open Questions

- Should users be allowed to submit new restaurants?
- Can multiple owners manage the same restaurant?
- How should restaurant chains be represented?
- Should permanently closed restaurants remain searchable?
- Should restaurants support multiple physical locations under one brand?
- Should restaurant owners be able to post updates or announcements?
