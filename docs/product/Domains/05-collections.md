# Collections

> **Domain:** Core
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Collections domain enables users to curate and organize restaurants and menu items into meaningful lists.

Collections allow users to save, organize, and share food experiences while serving as one of the primary social and discovery mechanisms of the platform.

This document defines what a Collection is, how it behaves, and the business rules surrounding it.

It does **not** define how collections are displayed throughout the application.

---

# Goals

- Allow users to organize restaurants and menu items.
- Encourage discovery through curated lists.
- Enable sharing and collaboration in the future.
- Support both personal and public collections.
- Make collections first-class content within the platform.

---

# Responsibilities

The Collections domain is responsible for:

- Collection creation
- Collection organization
- Saved restaurants
- Saved menu items
- Collection visibility
- Collection lifecycle

---

# Collection Model

## Identity

Every Collection has:

- Collection ID
- Owner
- Title
- Description
- Cover Image (Optional)
- Created At
- Updated At

---

## Visibility

Collections may be:

- Public
- Private
- Unlisted (Future)
- Followers Only (Future)

---

## Content

A Collection may contain:

- Restaurants
- Posts
- Reviews
- Menu Items

Collections may contain any combination of both.

Items preserve the order defined by the collection owner.

---

## Metadata

A Collection may define:

- Tags
- Theme (Future)

Examples:

- Best Burgers
- Late Night Eats
- Date Night
- Coffee Tour
- Hidden Gems
- Weekend Wishlist

---

## Status

Possible states include:

- Active
- Archived
- Deleted

---

# Relationships

A Collection belongs to:

- One User

A Collection can contain:

- Many Restaurants
- Many Menu Items
- Many Posts
- Many Reviews

Future:

- Photos
- Notes
- External Links

---

# Business Rules

## Creation

Only authenticated users may create collections.

---

## Ownership

Only the collection owner may modify the collection.

Future:

- Multiple collaborators.

---

## Ordering

Users may freely reorder items.

The order is preserved.

---

## Duplicates

The same restaurant or menu item may appear multiple times across different collections.

Within a single collection, duplicate items are not allowed.

---

## Deletion

Collections are soft deleted.

Deleting a collection never deletes the restaurants or menu items it references.

---

# Permissions

Users can:

- Create collections
- Edit their own collections
- Delete their own collections
- Add items
- Remove items
- Reorder items
- Share collections

Future:

Users may:

- Follow collections
- Collaborate on collections
- Duplicate public collections

Administrators can:

- Moderate public collections.

---

# Used By

This domain is consumed by:

- User Profile
- Discover
- Home Feed
- Search
- Restaurant Page
- Menu Item Page

---

# Out of Scope

This document does not define:

- Recommendation algorithms
- Feed ranking
- Collection collaboration
- Collection comments
- Collection reactions

These are documented separately.

---

# Open Questions

- Should users be able to collaborate on collections?
- Should public collections be searchable?
- Can collections have custom cover layouts?
- Should restaurants be notified when added to a public collection?
- Should collections support rich text descriptions?
- Should collections support map-based views?
