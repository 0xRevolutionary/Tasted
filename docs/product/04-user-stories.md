# Beta User Stories

> **Version:** 0.1 (Draft)
>
> **Project:** Beta Prototype (1337 Common Core)
>
> **Purpose:** Define the functional requirements for the Beta Prototype.
>
> **Last Updated:** 2026-07-10
>
> These stories describe the minimum user experience required to validate the technical architecture and core product concept.

---

# Story Priority

| Priority | Meaning |
|-----------|---------|
| P0 | Critical - Must exist for the beta |
| P1 | Important - Strongly recommended |
| P2 | Nice to have if time permits |

---

# Epic 1 — Authentication

## US-001 — Register

**Priority:** P0

**As a** visitor

**I want** to create an account

**So that** I can access the platform.

### Acceptance Criteria

- User can register.
- Email and username are unique.
- Password is securely stored.
- User is automatically logged in after registration *(optional)*.

---

## US-002 — Login

**Priority:** P0

**As a** registered user

**I want** to log into my account

**So that** I can access my personalized experience.

### Acceptance Criteria

- Valid credentials authenticate successfully.
- Invalid credentials display an appropriate error.
- Session/token is securely created.

---

## US-003 — Logout

**Priority:** P0

**As a** logged-in user

**I want** to safely log out

**So that** nobody else can use my account.

---

# Epic 2 — Profiles

## US-010 — View Profile

**Priority:** P0

**As a** user

**I want** to view my profile

**So that** I can manage my account.

Acceptance Criteria

- Avatar
- Username
- Bio
- Posts
- Followers count
- Following count

---

## US-011 — Edit Profile

**Priority:** P1

As a user

I want to edit my profile

So that I can personalize my account.

---

# Epic 3 — Feed

## US-020 — Browse Feed

**Priority:** P0

As a Food Explorer

I want to browse food posts

So that I can discover meals.

Acceptance Criteria

- Feed displays posts.
- Feed supports scrolling.
- Posts display author, image and caption.

---

## US-021 — View Post

**Priority:** P0

As a user

I want to open a post

So that I can view its details.

Acceptance Criteria

Display:

- Images
- Caption
- Author
- Likes
- Comments
- Meal information (if available)

---

# Epic 4 — Posts

## US-030 — Create Post

**Priority:** P0

As a user

I want to publish a food post

So that I can share food experiences.

Acceptance Criteria

- Upload image
- Add caption
- Publish

---

## US-031 — Delete Post

**Priority:** P1

As a user

I want to delete my own post

So that I can manage my content.

---

## US-032 — Edit Post

**Priority:** P1

As a user

I want to edit my post

So that I can correct mistakes.

---

# Epic 5 — Social Interaction

## US-040 — Like Posts

**Priority:** P0

As a user

I want to like posts

So that I can express appreciation.

---

## US-041 — Comment

**Priority:** P0

As a user

I want to comment on posts

So that I can participate in discussions.

---

## US-042 — Follow Users

**Priority:** P1

As a user

I want to follow other users

So that I can see more of their content.

---

## US-043 — Save Posts

**Priority:** P1

As a user

I want to save food posts

So that I can revisit them later.

---

# Epic 6 — Restaurants

## US-050 — Restaurant Profile

**Priority:** P0

As a user

I want to visit restaurant pages

So that I can discover their meals.

---

## US-051 — Restaurant Posts

**Priority:** P0

As a restaurant

I want to publish meal posts

So that customers can discover my food.

---

## US-052 — Meal Information

**Priority:** P0

As a user

I want to see meal information

So that I understand what is being offered.

Acceptance Criteria

- Meal name
- Price
- Description
- Restaurant

---

# Epic 7 — Ordering

## US-060 — Order From Post

**Priority:** P0

As a user

I want to order a meal directly from a post

So that I can purchase food that inspired me.

Acceptance Criteria

- Order button visible.
- Creates an order.
- Displays confirmation.

---

## US-061 — View Orders

**Priority:** P1

As a user

I want to see my previous orders

So that I can track my activity.

---

## US-062 — Restaurant Receives Orders

**Priority:** P1

As a restaurant

I want to receive incoming orders

So that I can fulfill them.

---

# Epic 8 — Recommendations

## US-070 — Personalized Feed

**Priority:** P1

As a user

I want my feed to reflect my interests

So that discovering food becomes easier over time.

Acceptance Criteria

Recommendations may initially be based on:

- Likes
- Saves
- Previous interactions

---

# Epic 9 — Real-Time Features

## US-080 — Live Notifications

**Priority:** P1

As a user

I want to receive notifications

So that I know when people interact with my content.

---

## US-081 — Live Order Updates

**Priority:** P1

As a customer

I want to see order status updates

So that I know the progress of my order.

---

# Epic 10 — Administration

## US-090 — Moderate Content

**Priority:** P2

As an administrator

I want to remove inappropriate content

So that the platform remains safe.

---

## US-091 — Moderate Users

**Priority:** P2

As an administrator

I want to suspend abusive users

So that the community remains healthy.

---

# Out of Scope

The following features are intentionally excluded from the Beta Prototype.

- Payments
- Delivery tracking
- Coupons
- Loyalty programs
- Sponsored advertisements
- Creator monetization
- Meal planning
- Grocery integration
- AI nutrition coach
- Collaborative collections
- Video content
- Stories
- Reels
- Advanced analytics

These features belong to the Market MVP or later iterations of the product.

---

# Definition of Done

A user story is considered complete when:

- Functional requirements are implemented.
- Acceptance criteria are satisfied.
- Backend API is complete.
- Frontend integration is complete.
- Tested by another team member.
- Merged into the main development branch.
