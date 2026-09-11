# Restaurants

> **Domain:** Foundation
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Restaurants domain defines the food businesses represented on the platform.

A Restaurant represents the business entity associated with a **Food Business** user account. It contains the public business information that users discover and interact with.

The Restaurants domain is the source of truth for restaurant identity, business information, location, operating information, and its relationship with the food business account that manages it.

This document does **not** define the Restaurant Profile page or its UI. It defines what a restaurant is and the business rules governing it.

---

# Goals

* Represent food businesses on the platform.
* Provide accurate and useful restaurant information.
* Associate a restaurant with its Food Business account.
* Provide the parent context for menu items and business posts.
* Support restaurant discovery.
* Provide the business context for reviews, posts, conversations, and order requests.
* Ensure restaurants are approved before becoming publicly visible.

---

# Responsibilities

The Restaurants domain is responsible for:

* Restaurant identity
* Business information
* Location
* Operating information
* Restaurant status
* Business account association
* Restaurant approval state
* Restaurant metadata
* Restaurant-specific media

The Restaurants domain does **not** own:

* Menu Item lifecycle
* Post lifecycle
* Review/Post lifecycle
* Order Request lifecycle
* Conversation lifecycle

Those responsibilities belong to their respective domains.

---

# Restaurant Model

## Identity

Every restaurant has:

* Restaurant ID
* Name
* Slug
* Description
* Logo
* Cover Image

---

## Business Information

A restaurant may define:

* Cuisine(s)
* Price Range
* Contact Information
* Website
* Social Media Links

---

## Location

Every restaurant has:

* Address
* City
* Country
* Coordinates

Future:

* Service Area
* Multiple Locations

---

## Operating Information

Restaurants may maintain:

* Opening Hours
* Temporary Closures
* Holiday Hours
* Current Status

Possible operational states include:

* Open
* Closed
* Temporarily Closed
* Permanently Closed

---

# Business Account

Every restaurant is associated with a **Food Business** user account.

The Food Business account is responsible for managing the restaurant.

A Food Business can:

* Update restaurant information
* Manage menu items
* Publish business posts
* Upload official restaurant media
* Receive order requests
* Communicate with customers
* Interact with food lover posts

The Users domain owns the account and user identity.

The Restaurants domain owns the restaurant and its business information.

At the current stage of the product:

* A Food Business account manages one restaurant.
* There is no separate owner entity.
* There is no restaurant claiming workflow.
* There is no management team or staff-account system.

Future versions may support multiple users managing the same restaurant.

---

# Approval

Restaurants must be approved before becoming publicly visible.

The onboarding flow is:

```text
Food Business account
        │
        ▼
Restaurant submission
        │
        ▼
Administrative review
        │
   ┌────┴────┐
   │         │
Rejected   Approved
   │         │
   ▼         ▼
Resubmit   Public
```

Administrative approval determines whether a submitted restaurant is allowed to operate publicly on the platform.

Approval and moderation actions are owned by the Administration feature.

---

# Media

A restaurant may have official media such as:

* Logo
* Cover Image
* Gallery Images
* Featured Photos

Official restaurant media is managed by the restaurant account.

User-generated photos associated with food lover posts belong to those posts and remain associated with their creators.

---

# Relationships

A Restaurant:

* Is managed by one Food Business user
* Has many Menu Items
* Can have many Business Posts
* Can receive many Order Requests
* Can be referenced by many Food Lover Posts
* Can participate in many Conversations

Conceptually:

```text
Food Business User
        │
        │ manages
        ▼
    Restaurant
        │
        ├── has ─────────────► Menu Items
        │
        ├── publishes ───────► Business Posts
        │
        ├── receives ────────► Order Requests
        │
        └── referenced by ────► Food Lover Posts
```

The Restaurant does not own these related entities. Each related domain owns its own lifecycle.

---

# Business Rules

## Restaurant Creation

Restaurants are created through the Food Business onboarding process.

1. A Food Business account is created.
2. Restaurant information is submitted.
3. The restaurant enters a pending state.
4. Administrators review the submission.
5. If approved, the restaurant becomes publicly visible.
6. If rejected, the submission may be corrected and resubmitted.

---

## Restaurant Name

* Required.
* Does not need to be globally unique.
* Multiple restaurants may share the same name.
* The slug must uniquely identify the restaurant within the platform.

---

## Business Account Association

* Every restaurant must have one managing Food Business account.
* A Food Business account manages one restaurant in the current version.
* The managing account can update the restaurant's business information.
* Changing the account-to-restaurant relationship is not currently supported.

Future versions may introduce multiple managers or staff accounts.

---

## Public Visibility

A restaurant becomes publicly visible only after administrative approval.

Pending or rejected restaurants must not appear in normal public discovery.

Suspended restaurants may be hidden from public discovery while preserving their historical relationships.

---

## Deletion and Closure

Restaurants should not be hard deleted once they have accumulated public activity.

Instead, they may be:

* Archived
* Temporarily Closed
* Permanently Closed
* Suspended

Historical Food Lover Posts, order records, and other references should remain intact.

---

# Permissions

## Food Business

The managing Food Business account can:

* Edit restaurant information
* Manage menu items
* Publish business posts
* Manage official restaurant media
* View received order requests
* Participate in conversations with customers

---

## Food Lovers

Food Lovers can:

* View approved restaurants
* View restaurant information
* View menus and menu items
* Create food lover posts referencing restaurants
* Submit order requests for menu items
* Interact with restaurant posts
* Communicate with food businesses

---

## Administrators

Administrators can:

* Review restaurant submissions
* Approve restaurants
* Reject restaurants
* Suspend restaurants
* Restore suspended restaurants
* Manage restaurant moderation

These actions belong to the Administration feature.

---

# Used By

The Restaurants domain is consumed by:

* Discovery
* Search
* User Profiles
* Posts
* Menu Items
* Ordering
* Messaging
* Notifications
* Administration

---

# Out of Scope

This document does not define:

* Restaurant page layout
* Menu Item model
* Menu Item management
* Post lifecycle
* Food Lover Post/review lifecycle
* Order Request lifecycle
* Conversation lifecycle
* Search ranking
* Recommendation algorithms
* Restaurant delivery operations
* Payment processing

These are documented separately.

---

# Future Considerations

The Restaurant domain may evolve to support:

* Multiple physical locations
* Restaurant chains and brands
* Multiple managers
* Staff accounts
* Restaurant verification
* Service areas
* Reservations
* Promotions
* Events
* Restaurant analytics

These capabilities should only become part of the domain when they represent meaningful business concepts in the product.

