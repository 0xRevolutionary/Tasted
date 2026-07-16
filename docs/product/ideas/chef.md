# Chef Profiles

**Status:** 💡 Idea
**Category:** Social / Discovery
**Priority:** Medium
**Target Phase:** V2–V3
**Author:** Product Team
**Created:** 2026-07-16

---

# Summary

Introduce verified chef profiles that allow users to discover restaurants through the people behind the food rather than only the restaurant itself.

Chefs can showcase where they currently work, previous restaurants, signature dishes, awards, cooking style, and recommendations. Users can follow chefs, receive updates when they move restaurants, and discover new places through chefs they trust.

This shifts restaurant discovery from being purely venue-centric to personality-driven.

---

# Problem

People often become loyal to a chef rather than a restaurant.

When a favorite chef changes restaurants, customers rarely find out unless they actively follow local food news or social media.

Likewise, users searching for authentic cuisine or a particular cooking style have no easy way to discover restaurants through the chefs creating the food.

Restaurants also miss an opportunity to leverage their culinary talent as part of their identity.

---

# Hypothesis

If users can discover and follow chefs, they will:

* Build stronger emotional connections with restaurants.
* Discover new restaurants when chefs move.
* Trust recommendations more because they are tied to real culinary professionals.
* Spend more time exploring food content beyond restaurant listings.

---

# User Stories

### Following a Chef

> As a foodie,
> I want to follow chefs I admire,
> so I can know where they cook and discover new restaurants.

---

### Discovering Through Expertise

> As someone looking for authentic food,
> I want to browse chefs by cuisine and experience,
> so I can choose restaurants based on who's cooking.

---

### Chef Identity

> As a chef,
> I want a professional profile showcasing my work,
> so I can build my reputation independently of a single restaurant.

---

# Why It Matters

## User Value

* Adds another discovery path.
* Creates stronger trust signals.
* Makes restaurant exploration more personal.
* Encourages long-term engagement.

## Business Value

* Differentiates the platform from traditional review apps.
* Opens opportunities for chef partnerships.
* Creates premium promotional opportunities.
* Encourages restaurants to keep profiles updated.

---

# Core Concepts

## Chef Profile

Contains:

* Name
* Photo
* Biography
* Cuisine specialties
* Years of experience
* Current restaurant
* Previous restaurants
* Signature dishes
* Awards & recognitions
* Social links
* Verification badge

---

## Career Timeline

A chronological timeline showing where a chef has worked.

Example:

```
2017–2020
Sakura Izakaya

↓

2020–2024
Kumo Sushi

↓

2024–Present
Omakase Lab
```

Users can navigate a chef's career and discover restaurants they've influenced.

---

## Signature Dishes

Chefs can highlight dishes they are known for.

Example:

* Wagyu Ramen
* Matcha Cheesecake
* Truffle Gyoza

These dishes can link directly to restaurant menus when available.

---

## Follow System

Users can follow chefs.

Potential notifications:

* Started working at a new restaurant.
* New signature dish.
* Featured event.
* Collaboration.
* Interview or article.

---

## Discovery

Possible discovery methods:

* Browse by cuisine.
* Browse by city.
* Browse by awards.
* Browse by experience.
* Browse trending chefs.
* Browse newly verified chefs.

---

# Possible UX

Restaurant page:

```
Restaurant

★★★★★

Chef

👨‍🍳 Ahmed Benali

Executive Chef

View Profile →
```

Chef profile:

```
Photo

Ahmed Benali

Executive Chef

Specializes in:

• Moroccan
• French Fusion

Current Restaurant

Le Jardin

Previous Restaurants

• La Table
• Maison Rouge

Signature Dishes

🍲 Lamb Tagine
🥩 Beef Tenderloin
```

---

# Dependencies

Requires:

* Restaurant profiles
* User accounts
* Follow system
* Notification infrastructure
* Verification workflow

Optional:

* Menus
* Events
* Reservations

---

# Risks

## Verification

Anyone could claim to be a chef.

Requires a verification process.

---

## Maintenance

Chefs frequently change workplaces.

Need an easy way to update employment.

---

## Restaurant Cooperation

Restaurants may need to approve associations with chefs.

---

## Regional Differences

Some restaurants prominently feature chefs, while others emphasize the establishment rather than individuals.

---

# Open Questions

* Can multiple chefs belong to one restaurant?
* Should pastry chefs and sous-chefs have profiles?
* Can chefs manage their own pages?
* Who verifies employment?
* Can restaurants invite chefs to claim profiles?
* Should retired chefs remain searchable?
* Can chefs recommend other restaurants?

---

# Success Metrics

* Chef profiles created.
* Verified chef percentage.
* Chef follows per user.
* Restaurant discoveries originating from chef pages.
* Notification engagement.
* Sessions starting from chef search.

---

# Assumptions

* Users care about the people behind the food.
* A chef's reputation influences dining decisions.
* Restaurants benefit from highlighting culinary talent.
* Chef-based discovery complements—not replaces—restaurant discovery.

---

# Why Not Now

The MVP focuses on validating restaurant discovery and community engagement.

Chef profiles introduce:

* A second type of profile.
* Verification workflows.
* Additional moderation.
* New relationships between users, chefs, and restaurants.

Without an active user base and reliable restaurant data, the added complexity is unlikely to provide enough value. This feature becomes more compelling once users are regularly discovering, saving, and sharing restaurants.

---

# Future Extensions

Potential expansions include:

* Chef AMAs (Ask Me Anything).
* Live cooking events.
* Recipe sharing.
* Cooking classes.
* Guest chef announcements.
* Chef-curated restaurant collections.
* Seasonal tasting menus.
* Chef collaborations.
* Michelin and award integrations.
* AI-powered chef recommendations based on user taste preferences.

---

# Evolution

**2026-07-16**

Initial concept documented.

Primary goal is to make restaurant discovery more human by highlighting the people behind the food instead of only the establishments themselves.

