# User Profile

> **Category:** Users
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The User Profile feature provides users with a personal space to present themselves, manage their account, and showcase their activity on the platform.

It acts as the central hub for a user's identity, reviews, collections, and contributions.

This document defines the profile experience and user interactions.

It does **not** define the User domain or authentication.

---

# Goals

- Allow users to personalize their identity.
- Showcase a user's contributions.
- Provide access to personal content.
- Encourage community interaction.
- Support future creator-focused features.

---

# Profile Information

Every user profile displays:

- Profile Picture
- Display Name
- Username
- Bio
- Location *(Optional)*
- Join Date

Future:

- Website
- Social Links
- Verified Badge

---

# User Statistics

The profile may display:

- Reviews Published
- Public Collections
- Followers
- Following

Future:

- Profile Views
- Menu Items Reviewed
- Restaurants Visited
- Contribution Score

---

# Profile Content

Users can access:

## Reviews

View all reviews published by the user.

---

## Collections

View public collections created by the user.

Owners may also view their private collections.

---

## Saved Items

Users can access their saved:

- Restaurants
- Menu Items

Saved items are only visible to the account owner.

---

## Activity

Future:

A timeline of recent public activity.

Examples:

- Published a review.
- Created a collection.
- Shared a collection.

---

# Profile Management

Users can:

- Update profile picture.
- Edit display name.
- Edit username.
- Update bio.
- Update location.
- Manage privacy settings *(Future).*

---

# Following

Users can:

- Follow other users.
- Unfollow users.
- View followers.
- View following.

Future:

- Follow restaurants.

---

# Sharing

Users can:

- Share their public profile.
- Share collections.
- Share reviews.

---

# Business Rules

## Ownership

Users may only edit their own profile.

Public profiles are viewable by everyone unless future privacy settings restrict visibility.

---

## Usernames

Every username must be unique.

---

## Saved Items

Saved restaurants and menu items are private by default.

---

## Collections

Private collections are visible only to their owner.

Public collections are visible to everyone.

---

# Permissions

Guests can:

- View public user profiles.
- View public reviews.
- View public collections.

Authenticated users can additionally:

- Follow users.
- Access their own private content.
- Edit their own profile.

Administrators can:

- Moderate profile information.
- Suspend accounts.
- Remove inappropriate profile content.

---

# Related Domains

- Users
- Reviews
- Collections

---

# Related Features

- Authentication
- Reviews
- Collections
- Discovery
- Search
- Notifications

---

# Out of Scope

This document does not define:

- Authentication.
- User permissions.
- Recommendation algorithms.
- Messaging.
- Restaurant management.

These are documented separately.

---

# Future Enhancements

- Verified Profiles
- Creator Badges
- Profile Themes
- Achievement System
- Activity Timeline
- Restaurant Following
- Social Links
- Profile Analytics
