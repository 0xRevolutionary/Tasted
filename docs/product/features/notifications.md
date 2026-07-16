# Notifications

> **Category:** Platform
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Notifications feature keeps users informed about important activity across the platform.

Notifications are presented through a centralized **Notification Center**, allowing users to stay updated without leaving the application.

This document defines notification types, user interactions, and business rules.

It does **not** define the technical implementation of real-time updates or notification delivery.

---

# Goals

- Keep users informed about important events.
- Encourage users to re-engage with the platform.
- Provide a centralized activity inbox.
- Allow users to quickly navigate to relevant content.

---

# Notification Center

Authenticated users have access to a Notification Center from the application's global navigation.

The Notification Center displays:

- Unread notifications
- Previously read notifications
- Recent account activity

Each notification provides enough context for the user to understand what happened and navigate to the related content.

---

# Notification Sources

Notifications may originate from any feature within the platform.

Examples include:

- Reviews
- Collections
- Restaurants
- Messaging
- Ordering
- Administration

---

# Notification Types

## Social

Users may receive notifications when:

- Someone follows them.
- Someone shares one of their collections.
- Someone mentions them. *(Future)*

---

## Reviews

Users may receive notifications when:

- Their review receives a restaurant reply. *(Future)*
- Their review is reported.
- Their review is removed by moderation.

Restaurant accounts may receive notifications when:

- A new review is published.

---

## Restaurants

Restaurant accounts may receive notifications when:

- Their restaurant submission is approved.
- Their restaurant submission is rejected.
- Administrative action requires their attention.

---

## Collections

Users may receive notifications when:

- A collection is shared with them.
- They are invited to collaborate on a collection. *(Future)*

---

## Messaging

Users receive notifications when:

- A new message is received.

---

## Ordering

Users receive notifications when:

- An order request has been submitted.
- An order request is accepted. *(Future)*
- An order request is rejected. *(Future)*
- An order request is completed. *(Future)*

Restaurant accounts receive notifications when:

- A new order request is received.

---

## Administration

Users may receive notifications when:

- Their account status changes.
- Moderation affects their content.
- Platform announcements are published.

---

# Notification States

Every notification exists in one of the following states:

- Unread
- Read

Future:

- Archived

---

# User Actions

Users can:

- Open the Notification Center.
- View notifications.
- Mark individual notifications as read.
- Mark all notifications as read.
- Delete notifications from their own Notification Center.
- Navigate to the related content.

Future:

- Filter notifications.
- Search notifications.
- Mute notification categories.

---

# Navigation

Every notification should link to the content that generated it.

Examples:

| Notification | Destination |
|--------------|-------------|
| New Review | Review |
| Collection Shared | Collection |
| New Message | Conversation |
| Restaurant Approved | Restaurant Dashboard |
| Order Request Received | Order Request Details |

---

# Business Rules

## Ownership

Every notification belongs to exactly one user.

---

## Visibility

Users may only access their own notifications.

---

## Persistence

Notifications remain available until deleted by the user or automatically expired according to platform policy.

Future:

Older notifications may be archived automatically.

---

## Deduplication

The system should avoid generating duplicate notifications for the same event.

Example:

A restaurant should not receive multiple identical notifications because an operation was retried.

---

# Permissions

Authenticated users can:

- View their notifications.
- Manage notification state.

Administrators may generate platform-wide notifications when required.

---

# Related Domains

- Users
- Restaurants
- Reviews
- Collections

---

# Related Features

- Authentication
- Messaging
- Ordering
- Reviews
- Collections
- Restaurant Management

---

# Out of Scope

This document does not define:

- Real-time communication protocols.
- Browser notification APIs.
- Email notifications.
- Push notifications.
- SMS notifications.
- Notification infrastructure.

These implementation details are documented separately.

---

# Future Enhancements

- Browser Notifications
- Email Notifications
- Notification Preferences
- Notification Categories
- Notification Filtering
- Notification Search
- Digest Emails
- Smart Notification Prioritization
