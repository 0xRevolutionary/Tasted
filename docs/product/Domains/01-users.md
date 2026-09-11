# Users

> **Domain:** Foundation
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Users domain defines the accounts that interact with the platform.

The platform supports two primary user types:

* **Food Lovers** — users who discover food, create posts, interact with other users and food businesses, follow accounts, communicate, and request orders.
* **Food Businesses** — business accounts that manage their business presence, publish food-related posts, manage menus, communicate with customers, and receive order requests.

The Users domain is the source of truth for user identity, account type, public profile, preferences, social relationships, and content ownership.

This document does **not** define how user profile pages look. It defines what a user is and the information and relationships owned by the Users domain.

---

# Goals

* Represent every account using the platform.
* Support both Food Lover and Food Business accounts.
* Provide a consistent user identity across the platform.
* Enable social relationships between users.
* Allow users to personalize their identity and preferences.
* Establish ownership of user-generated content.
* Provide the foundation for communication and interaction between users.

---

# Responsibilities

The Users domain is responsible for:

* User identity
* Account type
* Authentication linkage
* Public profile
* Preferences
* Privacy
* Social relationships
* User statistics
* Content ownership

The Users domain does **not** own business-specific restaurant data, menu data, orders, posts, or conversations. Those domains own their respective business entities and lifecycles.

---

# User Types

Every account has one primary user type.

## Food Lover

Food Lovers are users who participate in the platform as food enthusiasts and customers.

They can:

* Discover restaurants and menu items
* Create food lover posts
* Rate and review dining experiences
* Upload photos
* Follow other users
* Follow food businesses
* Interact with posts
* Communicate with other users and food businesses
* Submit order requests for menu items

---

## Food Business

Food Businesses are accounts representing businesses that provide food.

They can:

* Manage their business profile
* Create and manage menus
* Create and publish business posts
* Reference menu items from posts
* Receive order requests
* Communicate with customers
* View and interact with user reviews/posts

Business-specific information is owned by the **Restaurants** domain.

---

# Identity

Every user has:

* User ID
* Username
* Display Name
* Profile Photo
* Bio
* User Type

User Type is one of:

* Food Lover
* Food Business

A user has one primary account type.

---

# Preferences

A user may define preferences such as:

* Favorite cuisines
* Dietary preferences
* Allergens
* Preferred price range
* Preferred dining preferences

Preferences may be used to personalize discovery and recommendations.

Preferences do not restrict what content or businesses a user can access.

---

# Social Relationships

Users can establish social relationships with other users.

Users can:

* Follow other users
* Be followed by other users
* View their followers
* View accounts they follow

Food Lovers can follow:

* Other Food Lovers
* Food Businesses

Food Businesses may interact with users through their business account.

Whether Food Businesses can independently follow users is a product rule to be defined.

---

# Content Ownership

Users are the owners of content they create.

Depending on the user type, this includes:

### Food Lovers

* Food Lover Posts
* Uploaded photos
* Comments
* Likes/reactions, where applicable

### Food Businesses

* Business Posts
* Business-related content created through their account

The actual lifecycle and business rules of each content type are owned by its respective domain.

For example:

* Posts → Posts domain
* Messages → Conversations domain
* Order Requests → Orders domain
* Restaurant information → Restaurants domain
* Menu Items → Menu Items domain

---

# Activity

The system may record user activity such as:

* Posts created
* Posts interacted with
* Restaurants visited through the platform
* Menu items ordered
* Users followed
* Conversations participated in

Activity data may be used by features such as profiles, feeds, discovery, and notifications.

The activity history itself does not necessarily constitute a separate domain.

---

# Reputation and Statistics

The platform may expose statistics associated with a user's activity.

Examples include:

* Number of posts
* Number of followers
* Number of following
* Number of photos
* Number of interactions

For Food Lovers, these statistics primarily reflect their participation in the food community.

For Food Businesses, statistics may reflect their activity and presence on the platform.

Future reputation systems may introduce:

* Contributor levels
* Badges
* Verified accounts
* Other recognition mechanisms

These are not part of the current product scope.

---

# Privacy

Users may have privacy controls affecting their account and activity.

Potential controls include:

* Public / Private profile
* Search visibility
* Activity visibility
* Notification preferences

Privacy rules should be enforced consistently across features that expose user information.

---

# Roles and Permissions

User type and platform role are separate concepts.

## User Types

A user is either:

* Food Lover
* Food Business

User type determines the primary capabilities associated with the account.

## Platform Roles

Platform roles control administrative permissions.

Possible roles include:

* User
* Administrator

An Administrator may have additional moderation and platform management permissions.

A Food Lover or Food Business account may also hold the Administrator role where applicable.

Restaurant-specific management permissions belong to the Restaurants domain.

---

# Relationships

A User can have:

* Many followers
* Many following relationships
* Many posts
* Many uploaded photos
* Many comments/interactions
* Many conversations
* Many order requests

A Food Business user can manage:

* One Restaurant

The Restaurant entity and its business information are owned by the Restaurants domain.

A user belongs to:

* One account
* One primary user type

---

# Business Rules

## Username

* Must be unique.
* Comparison is case insensitive.
* May be changed subject to platform rules.
* Username changes may have a cooldown.

---

## Display Name

* Does not need to be unique.
* Supports normal text and emojis.
* Maximum length: TBD

---

## Profile Picture

* Optional.
* Default avatar is provided when no profile picture exists.

---

## Bio

* Optional.
* Character limit: TBD

---

## User Type

* Every account must have one primary user type.
* The user type determines the account's primary product capabilities.
* User type cannot be changed casually after account creation if doing so would affect business data or ownership.
* Exact account-type transition rules: TBD

---

## Account Deletion

Deleting an account should:

* Remove or disable authentication credentials.
* Soft-delete the user profile.
* Remove or anonymize private personal information.
* Preserve necessary historical references to user-generated content where required.
* Represent deleted authors appropriately on preserved content.

The exact deletion behavior of Posts, Messages, Orders, and other domain entities is defined by their respective domains.

---

# Permissions

## Food Lovers

Food Lovers can:

* Create food lover posts
* Upload photos
* Follow users and food businesses
* Interact with posts
* Participate in conversations
* Submit order requests
* Manage their profile and preferences

---

## Food Businesses

Food Businesses can:

* Manage their business account
* Manage their restaurant information
* Manage menus and menu items
* Publish business posts
* Receive order requests
* Participate in conversations
* Interact with food lover posts

Business-specific permissions are defined by the Restaurants, Menu Items, Posts, Orders, and Conversations domains.

---

## Administrators

Administrators can access platform-level moderation and administration capabilities.

These permissions are defined by the Administration feature.

---

# Used By

The Users domain is consumed by:

* Authentication
* User Profiles
* Discovery
* Search
* Posts
* Restaurants
* Menu Items
* Reviews / Food Lover Posts
* Messaging
* Ordering
* Notifications
* Administration

---

# Out of Scope

This document does not define:

* User Profile page layout
* Authentication implementation
* Restaurant business data
* Menu management
* Post lifecycle
* Order lifecycle
* Conversation and message lifecycle
* Recommendation algorithms
* Feed ranking
* Notification delivery
* Moderation workflows

These are documented separately.

---

# Open Questions

* Can a Food Lover convert their account into a Food Business account?
* Can a Food Business follow Food Lovers?
* Can Food Businesses have multiple administrators?
* Can a Food Business account manage more than one Restaurant?
* Should profiles be public by default?
* Should users be able to block other users?
* How should blocked users interact with existing posts and conversations?
* Should usernames be recyclable after account deletion?
* Should Food Businesses have different profile capabilities from Food Lovers beyond their business information?

