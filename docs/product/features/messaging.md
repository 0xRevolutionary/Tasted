# Messaging

> **Category:** Communication
>
> **Status:** Planned
>
> **Owner:** Product Team

---

# Purpose

The Messaging feature enables direct communication between users and restaurants.

Its primary goal is to facilitate conversations related to restaurants, menu items, reservations, and future orders, creating a more personal and responsive experience.

This document defines the messaging experience, conversation lifecycle, and business rules.

It does **not** define real-time infrastructure or notification delivery.

---

# Goals

- Enable direct communication between users and restaurants.
- Improve customer engagement.
- Provide a simple and intuitive chat experience.
- Support future commerce-related conversations.

---

# Participants

A conversation may exist between:

- User ↔ Restaurant

Future:

- User ↔ User
- Restaurant ↔ Restaurant
- Group Conversations

---

# Features

## Conversations

Users can:

- Start a conversation
- View existing conversations
- Continue previous conversations
- Delete a conversation locally

---

## Messages

Users can:

- Send messages
- Receive messages
- View message history

Future:

- Edit messages
- Delete messages
- Reply to messages

---

## Attachments

Future:

- Photos
- Menu Items
- Restaurants
- Collections
- Location Sharing

---

## Conversation Status

A conversation may be:

- Active
- Archived
- Blocked (Future)

---

# Message States

Messages may have the following states:

- Sending
- Sent
- Delivered
- Read

Future:

- Failed
- Deleted
- Edited

---

# User Flows

## Start Conversation

1. User opens a restaurant profile.
2. User selects **Message Restaurant**.
3. A new conversation is created if one does not already exist.
4. The chat interface opens.

---

## Send Message

1. User writes a message.
2. User submits the message.
3. Message is delivered.
4. Recipient receives a notification.

---

## Read Conversation

1. User opens an existing conversation.
2. Messages are loaded chronologically.
3. Unread messages are marked as read.

---

# Business Rules

## Conversation Creation

Only authenticated users may create conversations.

A conversation is unique per User ↔ Restaurant pair.

Subsequent messages reuse the existing conversation.

---

## Message Ordering

Messages are displayed chronologically.

---

## Visibility

Participants can only access conversations they belong to.

Administrators may access conversations only for moderation purposes.

---

## Retention

Deleted conversations are removed only from the requesting user's view.

Future:

Messages may support permanent deletion policies.

---

# Permissions

Users can:

- Start conversations
- Send messages
- Read their own conversations

Restaurant Accounts can:

- Reply to users
- Manage conversations
- Archive conversations

Administrators can:

- Moderate conversations
- Investigate reported abuse

---

# Related Domains

- Users
- Restaurants

---

# Related Features

- Notifications
- Restaurant Profiles
- Authentication

---

# Out of Scope

This document does not define:

- Real-time communication protocols
- Push notification delivery
- AI chat assistants
- Restaurant support ticketing
- Voice or video calls

These are documented separately.

---

# Future Enhancements

- Typing Indicators
- Read Receipts
- Message Reactions
- Attachments
- AI Conversation Assistant
- Quick Replies
- Conversation Search
- Voice Messages
- Pinned Messages
- Translation Support
