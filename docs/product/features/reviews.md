# Reviews

> **Category:** Content
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Reviews feature enables users to share their dining experiences by reviewing restaurants and menu items.

Reviews are the primary form of user-generated content on the platform and play a central role in helping others discover new food experiences.

This document defines how users create, manage, and interact with reviews.

It does **not** define the Review domain model.

---

# Goals

- Encourage users to share authentic food experiences.
- Help other users discover restaurants and menu items.
- Build trust through community-generated content.
- Connect discovery directly to ordering.

---

# Review Structure

Every review consists of:

- Rating
- Written Review
- Photos *(Optional)*
- Restaurant
- Menu Item *(Optional but recommended)*

Future:

- Tags
- Visit Date
- Price Paid
- Dining Occasion

---

# Review Management

Users can:

- Create a review
- Edit their own review
- Delete their own review
- Upload review photos
- Remove review photos

---

# Writing a Review

## User Flow

1. User selects a restaurant.
2. User optionally selects a menu item.
3. User provides a rating.
4. User writes their review.
5. User uploads photos *(Optional)*.
6. User submits the review.

Once published, the review becomes publicly visible.

---

# Viewing Reviews

Reviews may appear in:

- Restaurant Pages
- User Profiles
- Discovery
- Search *(Future)*

Each review should provide enough information for users to evaluate the dining experience.

---

# Ordering

If a review references an available menu item, users may initiate an order directly from the review.

The review serves as inspiration, while the order is always associated with the referenced Menu Item.

---

# Business Rules

## Ownership

Users may only edit or delete their own reviews.

---

## Rating

Every review must include a rating.

---

## Restaurant

Every review must reference exactly one restaurant.

---

## Menu Item

A review may optionally reference one menu item.

Reviews without a menu item remain valid restaurant reviews.

---

## Visibility

Published reviews are publicly visible unless removed through moderation.

---

# Moderation

Users may report inappropriate reviews.

Administrators can:

- Remove reviews.
- Restore removed reviews.

Future:

- Restaurant replies.
- Helpful votes.
- Community moderation.

---

# Permissions

Guests can:

- View public reviews.

Authenticated users can:

- Create reviews.
- Edit their own reviews.
- Delete their own reviews.
- Report reviews.

Restaurant accounts can:

- View reviews associated with their restaurant.

Future:

- Reply to reviews.

Administrators can:

- Moderate reviews.

---

# Related Domains

- Reviews
- Restaurants
- Menu Items
- Users

---

# Related Features

- Discovery
- Search
- Ordering
- Notifications
- Restaurant Management
- User Profile

---

# Out of Scope

This document does not define:

- Review recommendation algorithms.
- Restaurant ratings calculation.
- Media storage.
- Moderation workflows.

These concerns are documented separately.

---

# Future Enhancements

- Restaurant Replies
- Helpful Votes
- Review Reactions
- Visit Verification
- Draft Reviews
- AI Review Summaries
- Rich Text Formatting
- Review Editing History
