# Discovery

> **Category:** Discovery
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Discovery feature helps users find restaurants, menu items, reviews, and collections they may not have actively searched for.

Unlike Search, which is intent-driven, Discovery is exploration-driven. It encourages users to browse, discover new experiences, and be inspired by food shared by the community.

This document defines how content is surfaced to users independently of search.

It does **not** define recommendation algorithms or feed ranking implementations.

---

# Goals

- Inspire users to discover new food experiences.
- Promote restaurants and menu items beyond direct search.
- Encourage exploration through curated content.
- Surface trending and locally relevant experiences.
- Continuously provide fresh and engaging content.

---

# Discovery Sources

Discovery may surface content from:

- Restaurants
- Menu Items
- Reviews
- Public Collections

Future:

- Restaurant Posts
- Seasonal Content
- Local Events

---

# Discovery Experiences

## Home Feed

The primary discovery surface.

Displays a personalized stream of content based on user activity and platform activity.

Content may include:

- Reviews
- Restaurants
- Menu Items
- Public Collections

---

## Explore

Allows users to browse without a specific goal.

Examples:

- Trending Restaurants
- Popular Menu Items
- Top Rated
- Recently Added
- Featured Collections

---

## Nearby

Highlights restaurants and menu items near the user's location.

Future:

- Open Now
- Walking Distance
- Popular Nearby

---

## Trending

Surfaces content currently receiving high engagement.

Examples:

- Trending Restaurants
- Trending Menu Items
- Trending Reviews
- Trending Collections

---

# Personalization

Future versions may personalize discovery using:

- Reviews
- Collections
- Saved Items
- Cuisine Preferences
- Location
- Interaction History

The discovery experience should remain useful even for new users with no activity history.

---

# Business Rules

## Freshness

Discovery should continuously surface recently created or recently active content.

Older content may reappear if it becomes relevant again.

---

## Visibility

Only publicly visible content may appear in discovery.

Private collections and hidden reviews are excluded.

---

## Diversity

Discovery should avoid showing excessive repetition of:

- The same restaurant
- The same menu item
- The same creator

The experience should encourage exploration across different cuisines, locations, and creators.

---

## Relevance

Discovery should balance:

- Personal interests
- Community trends
- Local relevance
- Editorial selections (Future)

---

# Empty States

If insufficient content exists:

- Highlight recently added restaurants.
- Promote featured collections.
- Encourage users to explore categories.
- Encourage users to contribute reviews.

---

# Permissions

Guests may:

- Browse public discovery content.

Authenticated users may additionally receive:

- Personalized discovery
- Saved preferences
- Tailored recommendations (Future)

---

# Related Domains

- Users
- Restaurants
- Menu Items
- Reviews
- Collections

---

# Related Features

- Search
- Home Feed
- Recommendations

---

# Out of Scope

This document does not define:

- Recommendation algorithms.
- Search implementation.
- AI ranking systems.
- Advertising.
- Sponsored content.

These are documented separately.

---

# Future Enhancements

- AI-powered recommendations
- Semantic discovery
- Trending by location
- Friends' activity
- Curated editorial collections
- Seasonal discovery experiences
