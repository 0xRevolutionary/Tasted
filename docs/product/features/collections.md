# Collections

> **Category:** Content
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Collections feature allows users to organize restaurants and menu items into curated lists based on their interests, plans, or cravings.

Collections help users save discoveries, plan future dining experiences, and share recommendations with others.

This document defines how collections are created, managed, and shared.

It does **not** define the Collection domain model.

---

# Goals

- Help users organize food discoveries.
- Encourage exploration and future visits.
- Allow users to curate personalized food experiences.
- Make recommendations easily shareable.

---

# Collection Structure

Every collection contains:

- Name
- Description *(Optional)*
- Cover Image *(Optional)*
- Visibility
- Owner
- Collection Items

Collection items may include:

- Restaurants
- Menu Items

Future:

- Reviews
- Restaurant Posts

---

# Collection Management

Users can:

- Create a collection.
- Rename a collection.
- Update the description.
- Change the cover image.
- Delete a collection.
- Change collection visibility.

---

# Managing Collection Items

Users can:

- Add restaurants.
- Add menu items.
- Remove items.
- Reorder items.

Future:

- Notes for individual items.
- Group items into sections.

---

# Collection Visibility

Collections may be:

- Public
- Private

Public collections are visible throughout the platform.

Private collections are only visible to their owner.

Future:

- Shared
- Unlisted

---

# Sharing

Users can:

- Share public collections.
- View collections shared by other users.

Future:

- Duplicate collections.
- Follow collections.
- Collaborative collections.

---

# User Flow

## Create Collection

1. User selects **Create Collection**.
2. User enters a name.
3. User optionally adds a description.
4. User selects a visibility setting.
5. Collection is created.

---

## Add Item

1. User opens a restaurant or menu item.
2. User selects **Save to Collection**.
3. User chooses an existing collection or creates a new one.
4. The selected item is added.

---

# Business Rules

## Ownership

Users may only modify collections they own.

---

## Visibility

Private collections are never visible to other users.

Only public collections appear in Search and Discovery.

---

## Collection Items

A collection may contain:

- Restaurants
- Menu Items

Duplicate items within the same collection are not allowed.

---

## Deletion

Deleting a collection removes only the collection itself.

Restaurants and menu items remain unaffected.

---

# Permissions

Guests can:

- View public collections.

Authenticated users can:

- Create collections.
- Edit their own collections.
- Delete their own collections.
- Save restaurants.
- Save menu items.
- Share public collections.

Administrators can:

- Moderate public collections.

---

# Related Domains

- Collections
- Restaurants
- Menu Items
- Users

---

# Related Features

- User Profile
- Discovery
- Search
- Notifications

---

# Out of Scope

This document does not define:

- Recommendation algorithms.
- Collaborative editing.
- Collection analytics.
- Collection moderation workflows.

These concerns are documented separately.

---

# Future Enhancements

- Collaborative Collections
- Collection Templates
- Follow Collections
- Duplicate Collections
- Smart Collections
- AI Collection Suggestions
- Collection Comments
- Item Notes
