# Beta User Flows

> **Version:** 0.1 (Draft)
>
> **Project:** Beta Prototype (1337 Common Core)
>
> **Purpose:** Describe the primary user journeys through the Beta Prototype.
>
> **Last Updated:** 2026-07-10
>
> These flows define how users interact with the application from entry to exit. They should serve as the foundation for UI design, backend APIs, and implementation planning.

---

# Introduction

The Beta Prototype focuses on validating the platform's core experience:

> **Discover food → Interact → Order**

Each flow represents a complete journey a user can perform.

Future versions of the product may extend these flows but should avoid fundamentally changing them.

---

# Actors

The Beta Prototype supports three primary actors:

- Visitor
- User (Food Explorer)
- Restaurant
- Administrator *(Limited)*

---

# Flow 1 — Authentication

### Goal

Allow a visitor to create an account and access the platform.

```text
Landing Page
      │
      ▼
Register
      │
      ▼
Login
      │
      ▼
Home Feed
```

Alternative Flow

```text
Landing Page
      │
      ▼
Login
      │
      ▼
Home Feed
```

---

# Flow 2 — Food Discovery

### Goal

Allow users to discover meals naturally through content.

```text
Home Feed
      │
      ▼
Browse Posts
      │
      ▼
Open Post
      │
      ▼
View Meal Details
```

Possible actions

- Like
- Comment
- Save
- Visit Profile
- Visit Restaurant
- Order Meal

---

# Flow 3 — Create Content

### Goal

Allow users to contribute food content.

```text
Profile
      │
      ▼
Create Post
      │
      ▼
Upload Image
      │
      ▼
Write Caption
      │
      ▼
Publish
      │
      ▼
Appears in Feed
```

---

# Flow 4 — Social Interaction

### Goal

Encourage community engagement around food.

```text
Open Post
      │
      ▼
Like
      │
      ▼
Comment
      │
      ▼
Follow Author
      │
      ▼
Save Post
```

These actions increase user engagement and help personalize future recommendations.

---

# Flow 5 — Restaurant Publishing

### Goal

Allow restaurants to showcase meals.

```text
Restaurant Dashboard
        │
        ▼
Create Meal
        │
        ▼
Create Post
        │
        ▼
Attach Meal
        │
        ▼
Publish
        │
        ▼
Visible in Feed
```

Every restaurant post should optionally include:

- Meal
- Price
- Description
- Order Button

---

# Flow 6 — Ordering

### Goal

Allow users to purchase meals directly from content.

```text
Open Restaurant Post
        │
        ▼
View Meal
        │
        ▼
Click Order
        │
        ▼
Confirm Order
        │
        ▼
Order Created
```

Restaurant Side

```text
Receive Order
       │
       ▼
Accept Order
       │
       ▼
Preparing
       │
       ▼
Ready
```

Customer Side

```text
Order Submitted
        │
        ▼
Pending
        │
        ▼
Preparing
        │
        ▼
Ready
```

---

# Flow 7 — Personalized Discovery

### Goal

Continuously improve the user's feed.

```text
Browse
    │
    ▼
Like
    │
    ▼
Save
    │
    ▼
Order
    │
    ▼
Recommendation Engine
    │
    ▼
Updated Feed
```

The recommendation engine should learn from user interactions over time.

---

# Flow 8 — Profile Management

### Goal

Allow users to manage their account.

```text
Profile
    │
    ▼
Edit Profile
    │
    ▼
Save Changes
```

Users can manage:

- Avatar
- Username
- Bio

---

# Flow 9 — Restaurant Discovery

### Goal

Allow users to explore restaurants through food rather than menus.

```text
Food Post
      │
      ▼
Restaurant Profile
      │
      ▼
Browse Meals
      │
      ▼
Open Meal
      │
      ▼
Order
```

This reinforces the platform's philosophy:

> **Content leads to restaurants—not the other way around.**

---

# Flow 10 — Complete User Journey

The primary journey the Beta Prototype aims to validate.

```text
Register/Login
        │
        ▼
Browse Feed
        │
        ▼
Discover Meal
        │
        ▼
Open Post
        │
        ▼
Interact
        │
        ├──────────────┐
        ▼              ▼
    Save Post     Order Meal
        │              │
        └──────┬───────┘
               ▼
      Continue Discovering
```

If users naturally complete this journey, the Beta Prototype has successfully demonstrated the platform's core value proposition.

---

# Design Principles

Every user flow should satisfy the following principles:

## Minimize Friction

Users should reach their goal with as few interactions as possible.

---

## Content Before Commerce

Ordering should feel like a natural continuation of discovering food—not an interruption.

---

## Community Before Promotion

Interactions should prioritize authentic engagement over advertising.

---

## Progressive Personalization

Every interaction should improve future recommendations without requiring explicit user input.

---

# Future Flows (Out of Scope)

The following journeys belong to the Market MVP or later versions of the platform:

- AI meal planning
- Nutrition recommendations
- Grocery shopping
- Creator sponsorships
- Creator monetization
- Sponsored campaigns
- Collections & mood boards
- Delivery tracking
- Payments
- Loyalty programs

These are intentionally excluded from the Beta Prototype to maintain a focused scope.
