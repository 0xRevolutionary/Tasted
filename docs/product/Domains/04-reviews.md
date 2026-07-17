# Reviews

> **Domain:** Core
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Reviews domain defines structured feedback submitted by users about restaurants and menu items.

Reviews are a core part of the platform, helping users make informed decisions while providing restaurants with valuable feedback.

This document defines what a Review is, how it behaves, and the business rules surrounding it.

It does **not** define how reviews are displayed or ranked.

---

# Goals

- Enable users to share their dining experiences.
- Build trust through authentic feedback.
- Help users discover great restaurants and menu items.
- Contribute to restaurant and menu item reputation.
- Support future community interactions around reviews.

---

# Responsibilities

The Reviews domain is responsible for:

- Review creation
- Ratings
- Written feedback
- Review lifecycle
- Review moderation
- Review visibility
- Relationships with restaurants and menu items

---

# Review Model

## Identity

Every Review has:

- Review ID
- Author
- Target
- Created At
- Updated At

---

## Target

A Review belongs to:

- One Restaurant
- OR
- One Menu Item

A review can never belong to both simultaneously.

---

## Rating

Every Review includes:

- Overall Rating

Future:

- Food Rating
- Service Rating
- Atmosphere Rating
- Value Rating

---

## Content

A Review may contain:

- Title (Optional)
- Written Review
- Photos
- Visit Date (Optional)

Future:

- Videos
- AI-generated summary

---

## Status

Possible states include:

- Published
- Edited
- Reported
- Hidden
- Archived
- Deleted

---

# Relationships

A Review belongs to:

- One User

A Review references:

- One Restaurant
- OR
- One Menu Item

A Review may have:

- Multiple Photos

Future:

- Comments
- Reactions
- Restaurant Replies

---

# Business Rules

## Creation

Only authenticated users may publish reviews.

---

## Target

A review must target exactly one entity.

Either:

- Restaurant

or

- Menu Item

Never both.

---

## Editing

Users may edit their own reviews.

Future:

- Edit history.

---

## Deletion

Reviews are soft deleted.

Deleted reviews no longer appear publicly but remain stored for moderation and historical integrity.

---

## Ratings

Ratings contribute to the reputation of the reviewed entity.

Rating calculations are defined outside this domain.

---

## Moderation

Reported reviews may be:

- Hidden
- Removed
- Restored

Only administrators can permanently remove reviews.

---

# Permissions

Users can:

- Create reviews
- Edit their own reviews
- Delete their own reviews
- Upload review photos

Restaurant Accounts can:

Future:

- Reply to reviews.

Administrators can:

- Moderate reviews
- Hide reviews
- Restore reviews
- Remove reviews

---

# Used By

This domain is consumed by:

- Restaurant Page
- Menu Item Page
- User Profile
- Discover
- Home Feed
- Search
- Recommendations

---

# Out of Scope

This document does not define:

- Feed ranking
- Recommendation algorithms
- Restaurant reputation calculations
- Restaurant replies
- Review comments
- Helpful votes

These are documented separately.

---

# Open Questions

- Can users review the same restaurant multiple times?
- Can users review the same menu item multiple times?
- Should proof of visit ever be required?
- Should reviews expire or remain permanently visible?
- Should users be able to upload videos?
- Should restaurants be able to respond publicly?
