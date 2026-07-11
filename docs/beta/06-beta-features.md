# Features

> **Version:** 0.1 (Draft)
>
> **Project:** Beta Prototype (1337 Common Core)
>
> **Purpose:** Describe the primary user journeys through the Beta Prototype.
>
> **Last Updated:** 2026-07-11

---

# Introduction

This document defines the functional capabilities of the application.

The purpose of this document is to establish the project scope before any UI or implementation decisions are made.

Every feature listed here belongs to one of three categories:

- ✅ MVP (Must be implemented for Transcendence)
- 🚧 Planned (Will be implemented after MVP)
- 💡 Future Vision (Startup roadmap)

---

# Product Core

The application revolves around one simple idea:

> Discover food through social content, engage with creators and restaurants, and order meals directly from inspiring posts.

Everything in the application should reinforce one or more of these pillars:

- Discover
- Engage
- Order

---

# Feature Categories

- Authentication
- User Profiles
- Social Feed
- Posts
- Restaurants
- Meals
- Recipes
- Search & Discovery
- Collections
- Orders
- Messaging
- Notifications
- AI
- Administration

---

# Authentication

Status: ✅ MVP

## Purpose

Allow users to securely access the platform.

## Features

- Register
- Login
- Logout
- JWT Authentication
- Password Hashing
- Session Validation

## Roles

- Foodie
- Restaurant
- Administrator

### Future

- OAuth Login
- Two Factor Authentication

---

# User Profiles

Status: ✅ MVP

## Purpose

Represent users within the social platform.

## Features

- Avatar
- Username
- Bio
- Follow Users
- Followers
- Following
- User Statistics

### Personal Content

- User Posts
- Saved Posts
- Saved Recipes
- Collections

### Future

- Badges
- Creator Verification
- Achievements

---

# Social Feed

Status: ✅ MVP

## Purpose

Primary content discovery experience.

## Features

- Personalized Feed
- Latest Feed
- Trending Feed
- Infinite Scrolling

Each post supports:

- Like
- Comment
- Save
- Share

Restaurant posts additionally support:

- Order Meal

---

# Posts

Status: ✅ MVP

## Purpose

Allow users to publish food content.

## Features

- Upload Images
- Caption
- Tags
- Attach Recipe
- Edit
- Delete

Restaurant Accounts can additionally:

- Attach Meal
- Set Price
- Enable Ordering

Future

- Video Posts
- Draft Posts
- Scheduled Publishing

---

# Restaurants

Status: ✅ MVP

## Purpose

Allow businesses to showcase their food.

## Features

- Restaurant Profile
- Restaurant Posts
- Menu Preview
- Meal Management
- Receive Orders

Future

- Restaurant Analytics
- Sponsored Posts
- Promotions

---

# Meals

Status: ✅ MVP

## Purpose

Represent purchasable food items.

## Features

- Name
- Description
- Images
- Price
- Availability

Meals may be linked to:

- Restaurant
- Post
- Recipe

Future

- Variations
- Extras
- Discounts

---

# Recipes

Status: ✅ MVP

## Purpose

Allow creators to share cooking instructions.

## Features

- Ingredients
- Preparation Steps
- Cooking Time
- Difficulty
- Nutrition (optional)

Future

- Ingredient Ordering
- Recipe Scaling
- AI Recipe Generation

---

# Search & Discovery

Status: ✅ MVP

## Purpose

Help users discover new food.

## Search Categories

- Meals
- Recipes
- Restaurants
- Users
- Tags

## Filters

- Cuisine
- Price
- Calories
- Preparation Time
- Ingredients
- Dietary Preferences

Future

- Voice Search
- Visual Search

---

# Collections

Status: ✅ MVP

## Purpose

Allow users to organize inspiration.

Examples

- Weekend Brunch
- Healthy Meals
- Date Night
- Japanese Cuisine

## Features

- Create Collection
- Rename Collection
- Delete Collection
- Save Posts
- Save Recipes

Future

- Collaborative Collections

---

# Orders

Status: ✅ MVP

## Purpose

Transform social discovery into commerce.

## Features

- Place Order
- Cancel Order
- Order History
- Live Status

Order States

- Pending
- Accepted
- Preparing
- Ready
- Completed
- Cancelled

Future

- Payments
- Delivery Tracking
- Coupons

---

# Messaging

Status: ✅ MVP

## Purpose

Enable communication between users and restaurants.

## Features

- Direct Messages
- Restaurant Conversations
- Read Receipts
- Online Status

Future

- Group Chats
- AI Assistant inside conversations

---

# Notifications

Status: ✅ MVP

## Purpose

Keep users informed.

## Types

- Likes
- Comments
- Followers
- Order Updates
- Messages

Future

- Marketing Notifications
- Recommendation Alerts

---

# AI

Status: 🚧 Planned

The AI system is the long-term competitive advantage of the platform.

## Recommendation Engine

Purpose

Recommend food users are likely to enjoy.

Input Signals

- Likes
- Saves
- Orders
- Viewing History
- Preferred Cuisine
- Dietary Preferences

Output

- Personalized Feed
- Meal Suggestions
- Restaurant Suggestions

---

## AI Ordering Assistant

Purpose

Allow users to order using natural language.

Example

> "I want something spicy under \$15."

The assistant searches restaurants and places orders through function calls.

---

## Future AI

- Image Recognition
- Food Tagging
- Nutrition Advisor
- Meal Planning
- Allergy Detection

---

# Administration

Status: ✅ MVP

## Features

- Manage Users
- Manage Restaurants
- Moderate Posts
- Moderate Comments
- Review Reports

Future

- Analytics Dashboard
- Moderation AI

---

# Non-Functional Features

These describe qualities of the system rather than user-facing functionality.

## Security

- JWT Authentication
- Password Hashing
- HTTPS
- Input Validation
- Rate Limiting

---

## Performance

- Lazy Loading
- Pagination
- Image Compression
- Caching

---

## Accessibility

- Responsive Design
- Keyboard Navigation
- Screen Reader Support

---

## Scalability

Architecture should support:

- Independent AI services
- Separate recommendation engine
- Media storage service
- Horizontal backend scaling

---

# Out of Scope (MVP)

The following features are intentionally excluded from the initial version:

- Delivery Fleet Management
- Online Payments
- Grocery Shopping
- Stories
- Short Videos
- Creator Monetization
- Restaurant Advertising
- AI Nutrition Coach
- Meal Planning
- Loyalty Programs
- Live Streaming
- Events
- Food Challenges

These features belong to the post-Transcendence startup roadmap.

---

# Feature Dependencies

Authentication
├── Profiles
├── Orders
├── Messaging
└── Notifications

Profiles
├── Posts
├── Collections
└── Following

Posts
├── Recipes
├── Meals
├── Orders
└── Feed

Restaurants
├── Meals
├── Orders
└── Profiles

AI
├── Feed
├── Search
├── Orders
└── User Activity

---

# MVP Definition

A successful MVP allows users to:

✅ Create an account

✅ Discover food through a social feed

✅ Follow creators and restaurants

✅ Publish food posts

✅ Save recipes and collections

✅ Search meals and restaurants

✅ Order meals directly from posts

✅ Chat with restaurants

✅ Receive real-time notifications

The AI recommendation engine and conversational ordering assistant are designed as modular services that can be integrated incrementally without requiring changes to the core architecture.
