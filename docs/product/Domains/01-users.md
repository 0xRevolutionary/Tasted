# Users

> **Domain:** Foundation
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Users domain defines everything related to people using the platform.

It is the source of truth for user identity, preferences, permissions, public profiles, and relationships with other entities within the application.

This document does **not** define how user profile pages look. It defines what a user *is* and what capabilities a user has.

---

# Goals

- Represent every person using the platform.
- Allow users to personalize their identity.
- Enable social interactions.
- Store food preferences and personalization data.
- Act as the owner of user-generated content.

---

# Responsibilities

The Users domain is responsible for:

- User identity
- Authentication linkage
- Public profile
- Preferences
- Privacy
- Roles & permissions
- Social relationships
- User statistics
- Content ownership

---

# User Model

## Identity

Every user has:

- User ID
- Username
- Display Name
- Profile Photo
- Bio

---

## Preferences

A user may define:

- Favorite cuisines
- Dietary restrictions
- Allergens
- Preferred price range
- Preferred dining atmosphere

These preferences improve recommendations but never restrict discovery.

---

## Social

Users can:

- Follow other users
- Be followed
- View followers
- View following

Future:

- Follow chefs
- Follow restaurants

---

## Content Ownership

Users own:

- Reviews
- Collections
- Craving Boards
- Uploaded Photos
- Comments
- Likes
- Saved Restaurants
- Saved Dishes

---

## Activity

The system records user activity such as:

- Reviews written
- Restaurants visited
- Photos uploaded
- Collections created
- Boards created
- Restaurants saved

---

## Reputation

Statistics include:

- Reviews
- Followers
- Following
- Photos
- Helpful Votes
- Collections

Future:

- Contributor Level
- Badges
- Verified Foodie

---

## Privacy

Users control:

- Public / Private profile
- Visible collections
- Visible activity
- Search visibility
- Notification preferences

---

## Roles

Possible roles include:

- User
- Restaurant Owner (future)
- Chef (future)
- Administrator

A single account may have multiple roles.

---

# Relationships

A User can have:

- Many Reviews
- Many Collections
- Many Craving Boards
- Many Saved Restaurants
- Many Saved Dishes
- Many Followers
- Many Following
- Many Uploaded Photos

A User belongs to:

- One Account

---

# Business Rules

## Username

- Unique
- Case insensitive
- Can be changed (cooldown applies)

---

## Display Name

- Not required to be unique
- Supports emojis
- Maximum length: TBD

---

## Profile Picture

- Optional
- Default avatar provided

---

## Bio

- Optional
- Character limit: TBD

---

## Account Deletion

Deleting an account:

- Removes authentication credentials
- Soft deletes user profile
- Preserves historical reviews (marked as deleted user)
- Removes private information

---

# Permissions

A standard user can:

- Write reviews
- Save restaurants
- Create collections
- Create craving boards
- Follow users
- Upload photos

Restaurant owners gain additional permissions. (future)

Moderators receive moderation tools.

---

# Used By

This domain is consumed by:

- Home Feed
- Discover
- Search
- User Profile
- Restaurant Pages
- Reviews
- Collections
- Craving Boards
- Notifications
- Messaging 
- Ordering 

---

# Out of Scope

This document does not define:

- User Profile page layout
- Authentication implementation
- Recommendation algorithms
- Notification delivery
- Feed ranking

These are documented separately.

---

# Open Questions

- Should users have verification?
- Can usernames be recycled?
- Should restaurants be able to follow users?
- Should chefs have separate profiles or additional user roles?
- How should blocked users behave?
