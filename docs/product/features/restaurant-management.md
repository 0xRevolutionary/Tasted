# Restaurant Management

> **Category:** Restaurants
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Restaurant Management feature enables restaurant accounts to manage their presence on the platform.

It provides the tools required to maintain restaurant information, manage menu items, and receive customer interactions.

This document defines the management capabilities available to restaurant accounts.

It does **not** define the Restaurant domain or administrative approval process.

---

# Goals

- Allow restaurants to manage their public presence.
- Keep restaurant information accurate and up to date.
- Enable restaurants to maintain their menu.
- Support customer engagement.
- Prepare the platform for future commerce features.

---

# Restaurant Dashboard

After authentication, restaurant accounts have access to a dedicated dashboard.

The dashboard provides access to:

- Restaurant Information
- Menu Management
- Reviews
- Order Requests
- Messages

Future:

- Analytics
- Promotions
- Staff Management

---

# Restaurant Information

Restaurant accounts can:

- Update restaurant name
- Edit description
- Upload restaurant logo
- Upload cover image
- Update address
- Update contact information
- Update opening hours
- Manage cuisine categories

Restaurant information becomes publicly visible once approved.

---

# Menu Management

Restaurant accounts can:

- Create menu items
- Edit menu items
- Archive menu items
- Update pricing
- Update availability
- Upload menu item photos

Future:

- Categories
- Variants
- Extras
- Limited-time items

---

# Reviews

Restaurant accounts can:

- View reviews
- Navigate to customer profiles

Future:

- Reply to reviews
- Highlight reviews

---

# Order Requests

Restaurant accounts can:

- View incoming order requests
- View customer information
- View delivery address
- View order notes

During the MVP, order fulfillment occurs outside the platform.

Future:

- Accept requests
- Reject requests
- Update order status

---

# Messaging

Restaurant accounts can:

- View conversations
- Respond to users

Future:

- Quick replies
- Automated responses
- AI assistant

---

# Business Rules

## Restaurant Ownership

Each restaurant account manages exactly one restaurant.

Restaurant accounts may only modify their own restaurant information.

---

## Menu Ownership

Menu items may only be created and managed by the owning restaurant.

---

## Visibility

Only approved restaurants are publicly visible.

Changes to restaurant information become publicly visible immediately unless administrative review is required.

---

## Availability

Archived menu items are hidden from users.

Unavailable menu items remain visible but cannot be ordered.

---

# Permissions

Restaurant accounts can:

- Manage their restaurant profile.
- Manage menu items.
- View customer reviews.
- Respond to customer messages.
- View order requests.

Administrators can:

- Approve restaurant accounts.
- Moderate restaurant information.
- Suspend restaurant accounts.

---

# Related Domains

- Restaurants
- Menu Items
- Reviews

---

# Related Features

- Authentication
- Ordering
- Messaging
- Notifications
- Administration

---

# Out of Scope

This document does not define:

- Restaurant approval workflow.
- Restaurant ownership model.
- Delivery management.
- Online payments.
- Restaurant analytics.

These concerns are documented separately.

---

# Future Enhancements

- Restaurant Analytics
- Review Replies
- Promotions
- Featured Menu Items
- Staff Accounts
- Multiple Restaurant Management
- AI Business Insights
- Inventory Integration
