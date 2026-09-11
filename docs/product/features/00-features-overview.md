# Features

> **Version:** 0.3 (Draft)
>
> **Project:** Social Food Platform
>
> **Purpose:** Define the functional capabilities of the application independently of UI and implementation.
>
> **Last Updated:** 2026-09-11

---

# Introduction

This document defines the functional capabilities of the platform.

Unlike the domain documents, which define the business entities managed by the system, this document describes **what users can do**.

Each feature builds upon one or more core domains.

Features may span multiple domains without becoming domains themselves.

---

# Core Domains

The application is currently built around five foundational business domains:

* Users
* Restaurants
* Menu Items
* Posts

These domains are documented separately.

> **Note:** Ordering is currently a feature rather than a separate domain. The platform only manages the creation and forwarding of order requests; payment, preparation, fulfillment, delivery, and completion are handled by the restaurant outside the platform.

---

# Product Pillars

Every feature should reinforce one or more of these pillars.

* 🍽️ **Discover** — Find restaurants, food, and people
* ❤️ **Engage** — Share experiences and interact with others
* 💬 **Connect** — Communicate with food lovers and food businesses
* 🛒 **Order** — Request food directly from restaurants

---

# Feature Categories

## Platform

* Authentication
* Authorization
* Notifications
* Administration

---

## Discovery

* Home Feed
* Restaurant Discovery
* Menu Item Discovery
* User Discovery
* Trending
* Nearby
* Personalized Discovery

---

## Search

Users can search:

* Restaurants
* Menu Items
* Users
* Posts

Filters may include:

* Cuisine
* Price Range
* Rating
* Dietary Preferences
* Distance

Future:

* Visual Search
* Voice Search

---

## User Features

* Manage Profile
* Follow Users
* View Followers / Following
* View Activity
* Manage Preferences

Food lovers can follow:

* Other Food Lovers
* Food Businesses

---

## Restaurant Features

* Submit Restaurant
* Manage Restaurant
* Manage Restaurant Information
* Manage Restaurant Media
* Manage Menu Items
* View Order Requests
* Publish Business Posts

Restaurant submission requires administrative approval before the restaurant becomes publicly visible.

---

## Menu Item Features

* Create Menu Item
* Edit Menu Item
* Delete Menu Item
* Manage Item Information
* Manage Item Availability
* Browse Menu Items
* View Menu Item Details
* Initiate Order Request

---

## Posts

Posts are the platform's primary social content mechanism.

There are two post types:

### Food Lover Posts

Food Lover Posts represent personal dining experiences and function as the platform's primary review mechanism.

Users can:

* Create Food Lover Post
* Rate a Restaurant
* Describe a Dining Experience
* Upload Photos
* Reference a Menu Item
* Edit Post
* Delete Post

### Food Business Posts

Food Businesses can:

* Create Business Post
* Publish Food/Restaurant Content
* Upload Photos or Videos
* Reference a Menu Item
* Edit Post
* Delete Post

When a Business Post references an orderable Menu Item, users can initiate an Order Request from the post.

---

## Social

* Follow Users
* Follow Food Businesses
* Like / React to Posts
* Comment on Posts
* Share Posts
* View Social Activity

Future:

* Reposts
* Mentions
* Hashtags
* Restaurant Replies

---

## Messaging

Users can communicate through persistent conversations.

* Start Conversation
* Send Message
* Receive Message
* View Conversations
* View Message History
* Track Unread Messages

Supported communication:

* Food Lover ↔ Food Lover
* Food Lover ↔ Food Business

Future:

* Group Conversations
* Media Messages
* Message Reactions
* Conversation Archiving
* Blocking / Reporting

---

## Ordering

The platform supports **Order Requests**, not full order management.

A Food Lover can:

1. Select an orderable Menu Item.
2. Initiate an Order Request.
3. Provide the required request information.
4. Submit the request to the restaurant.

The platform then forwards the request to the Food Business.

The restaurant handles the rest outside the platform:

* Payment
* Preparation
* Fulfillment
* Delivery
* Completion
* Order tracking

The platform does not currently provide:

* Cart
* Checkout
* In-app payments
* Delivery management
* Order tracking
* Refunds
* Full order lifecycle management

Future:

* Cart
* Checkout
* In-App Payments
* Order History
* Delivery Tracking
* Order Status
* Cancellation
* Refunds

---

## Notifications

Users receive in-app notifications for relevant activity.

Potential notification sources include:

* New followers
* Post interactions
* Comments
* Messages
* Order Requests
* Restaurant activity
* Administrative actions

Notifications may link directly to the relevant resource.

Future:

* Push Notifications
* Email Notifications
* SMS Notifications

---

## Administration

Administrators manage platform-level operations.

* Review Restaurant Submissions
* Approve Restaurants
* Reject Restaurants
* Suspend Restaurants
* Restore Restaurants
* Moderate Posts
* Moderate Users
* Review Reports
* Manage Platform Roles

Administrative actions are performed within the appropriate domain while Administration provides the platform-level moderation capability.

---

# AI

AI capabilities are considered supporting capabilities rather than standalone business domains.

## Recommendation Engine

Personalized recommendations may use:

* User Preferences
* Followed Users
* Followed Businesses
* Post Activity
* Restaurant Interactions
* Menu Item Interactions
* Browsing Activity

Outputs may include:

* Restaurant Suggestions
* Menu Item Suggestions
* Personalized Feed
* Trending Recommendations

---

## AI Assistant

Future conversational assistant capable of:

* Food Recommendations
* Restaurant Discovery
* Menu Item Discovery
* Personalized Suggestions
* Order Assistance

---

# Feature Dependencies

## Authentication

Authentication

├── Users
├── Restaurants
├── Posts
├── Conversations
└── Ordering

---

## Users

Users

├── Profiles
├── Following
├── Posts
├── Conversations
├── Discovery
└── Notifications

---

## Restaurants

Restaurants

├── Menu Items
├── Business Posts
├── Food Lover Posts
├── Ordering
├── Discovery
└── Conversations

---

## Menu Items

Menu Items

├── Restaurants
├── Posts
├── Discovery
├── Search
└── Ordering

---

## Posts

Posts

├── Users
├── Restaurants
├── Menu Items
├── Social Interactions
├── Discovery
└── Notifications

---

## Conversations

Conversations

├── Users
├── Restaurants
├── Messages
└── Notifications

---

# MVP Definition

A successful MVP allows users to:

### Accounts & Profiles

✅ Create an account
✅ Authenticate
✅ Manage a profile
✅ Follow users

### Discovery

✅ Discover restaurants
✅ Discover menu items
✅ Search restaurants, menu items, and users
✅ Browse the home feed

### Restaurants

✅ Submit a restaurant
✅ Manage restaurant information
✅ Manage menu items
✅ Publish business posts

### Social Content

✅ Create Food Lover Posts
✅ Rate restaurants
✅ Upload dining photos
✅ Create Food Business Posts
✅ Like / react to posts
✅ Comment on posts

### Communication

✅ Start conversations
✅ Send messages
✅ Receive messages

### Ordering

✅ Initiate an Order Request
✅ Send the request to a restaurant

The restaurant handles payment and fulfillment outside the platform.

---

# Future Expansion

The architecture should remain modular enough to support additional capabilities without requiring fundamental changes to the core business model.

Potential future capabilities include:

* Advanced ordering and checkout
* In-app payments
* Delivery management
* Group conversations
* Advanced social features
* AI-powered recommendations
* AI food assistant
* Restaurant replies
* Advanced moderation
* Push notifications
* Rich media content
* Multiple restaurant locations
* Restaurant staff accounts

