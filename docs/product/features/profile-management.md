# Profile Management

> **Category:** User Features
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Profile Management feature allows users to create, view, and maintain their public presence on the platform.

The platform supports two primary user types:

* **Food Lovers**
* **Food Businesses**

Both user types have a profile, but the information and capabilities associated with each profile differ.

Food Lover profiles represent an individual's culinary identity and social presence.

Food Business profiles represent a restaurant's public business presence.

This document defines profile management capabilities and does **not** define the underlying Users or Restaurants domains.

---

# Goals

* Allow users to maintain an accurate public profile.
* Give Food Lovers a way to express their culinary identity.
* Give Food Businesses a way to present their restaurant publicly.
* Provide a consistent profile experience across user types.
* Allow users to manage their profile visibility and preferences.

---

# Food Lover Profile

Food Lover profiles represent individual users.

## Profile Information

Food Lovers can manage:

* Profile Picture
* Display Name
* Username
* Bio
* Location
* Other public profile information

Future:

* Dietary Identity
* Favorite Cuisines
* Favorite Restaurants
* Featured Posts

---

## Food Lover Activity

The profile may expose:

* Food Lover Posts
* Photos
* Followers
* Following
* Restaurants Visited
* Menu Items Referenced

Activity shown on the profile is derived from the user's interactions with other platform domains.

The profile does not own the underlying posts, restaurants, or menu items.

---

## Social Profile Actions

Other users can:

* View the profile
* Follow the user
* View their posts
* View their public activity
* Start a conversation where permitted

The profile owner can:

* Follow other users
* Manage followers/following
* Control profile visibility

---

# Food Business Profile

Food Business profiles represent restaurants operating on the platform.

The profile is associated with the restaurant managed by the Food Business account.

## Business Information

Food Businesses can manage:

* Restaurant Name
* Description
* Logo
* Cover Image
* Address
* Contact Information
* Website
* Social Links
* Cuisine Categories
* Price Range
* Opening Hours

Restaurant-specific information belongs to the **Restaurants domain**.

Profile Management provides the capability for the business account to manage and present that information.

---

## Business Profile Content

The profile may expose:

* Business Posts
* Menu Items
* Restaurant Information
* Followers
* Customer Posts referencing the restaurant

The profile does not own the underlying posts or menu items.

---

## Business Profile Actions

Food Lovers can:

* View the business profile
* Follow the business
* View restaurant information
* Browse menu items
* View business posts
* View customer posts
* Start a conversation
* Initiate an Order Request where applicable

Food Businesses can:

* Manage their public restaurant information
* Publish business posts
* Manage their restaurant media

---

# Profile Visibility

Users can control aspects of their profile visibility where supported.

Possible visibility states include:

* Public
* Private

Food Business profiles must remain publicly discoverable once the associated restaurant has been approved, subject to restaurant status and administrative actions.

Future:

* Granular activity visibility
* Hidden follower lists
* Content-specific visibility

---

# Profile Media

Users can manage profile-level media.

### Food Lovers

* Profile Picture
* Future profile gallery / featured media

### Food Businesses

* Logo
* Cover Image
* Restaurant Gallery
* Future featured media

Post media remains owned by the Posts domain and is not part of profile media management.

---

# Profile Preferences

Users can manage personal preferences that influence their platform experience.

Possible preferences include:

* Favorite Cuisines
* Dietary Preferences
* Allergens
* Preferred Price Range
* Dining Preferences
* Notification Preferences

These preferences may be used by Discovery and Recommendation features.

Preferences do not directly restrict what users can discover unless explicitly defined by another feature.

---

# Business Rules

## User Type

Every account has one primary user type:

* Food Lover
* Food Business

Profile capabilities are determined by the user's type.

---

## Food Lover Profile

A Food Lover can only modify their own profile.

Other users cannot modify Food Lover profile information.

---

## Food Business Profile

A Food Business can only modify the restaurant associated with its account.

At the current product stage:

* One Food Business account manages one Restaurant.
* There is no restaurant claiming workflow.
* There are no staff or multiple-manager accounts.

---

## Restaurant Approval

Food Business profile information is subject to the Restaurant approval lifecycle.

A restaurant is not publicly discoverable until it has been approved.

Administrative suspension can make the restaurant unavailable publicly.

---

## Profile Identity

The following fields belong to the user's identity:

* Username
* Display Name
* Profile Picture
* Bio

Restaurant-specific business information belongs to the Restaurants domain.

---

# Permissions

### Food Lovers

Can:

* View profiles
* Manage their own profile
* Manage their own preferences
* Follow other users and businesses
* View public activity
* Start conversations where permitted

### Food Businesses

Can:

* View profiles
* Manage their own business profile
* Manage associated restaurant information
* Manage restaurant media
* Publish business content

### Administrators

Can:

* View profiles
* Moderate user accounts
* Moderate restaurant profiles
* Suspend or restore accounts and restaurants where permitted

---

# Related Domains

* Users
* Restaurants
* Posts
* Menu Items
* Conversations

---

# Related Features

* Authentication
* Discovery
* Search
* Social
* Posts
* Messaging
* Notifications
* Restaurant Management
* Administration

---

# Out of Scope

This document does not define:

* Authentication implementation.
* User account lifecycle.
* Restaurant approval workflow.
* Menu item management.
* Post creation or management.
* Following implementation.
* Messaging implementation.
* Ordering.
* Search ranking.
* Recommendation algorithms.
* Restaurant analytics.

These capabilities are documented separately.

---

# Future Enhancements

* Featured Profile Content
* Profile Customization
* Verified Profiles
* Restaurant Staff Accounts
* Multiple Restaurant Management
* Business Analytics
* Profile Badges
* Advanced Privacy Controls
* Dietary Preference Profiles
* Personalized Taste Profiles

