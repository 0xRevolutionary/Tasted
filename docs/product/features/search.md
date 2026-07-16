# Search

> **Category:** Discovery
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Search feature enables users to quickly discover restaurants, menu items, users, and collections across the platform.

Its primary goal is to reduce friction between a user's intent ("I'm craving sushi") and finding relevant results.

This document defines the search experience, supported search targets, filters, and business rules.

It does **not** define the search engine or indexing implementation.

---

# Goals

- Enable fast discovery across the platform.
- Support multiple searchable entities.
- Provide relevant and useful search results.
- Help users refine results using filters.
- Scale as new searchable entities are introduced.

---

# Searchable Entities

Users can search for:

- Restaurants
- Menu Items
- Users
- Collections

Future:

- Reviews
- Restaurant Posts
- Events

---

# Search Experience

Users may search using:

- Names
- Keywords
- Categories
- Tags

Examples:

- "Ramen"
- "Burger"
- "Coffee"
- "Italian"
- "Casablanca"

Search should return the most relevant matching entities.

---

# Search Results

Results are grouped by entity type.

Examples:

Restaurants
- Burger House
- Tokyo Ramen

Menu Items
- Classic Cheeseburger
- Matcha Latte

Users
- @foodexplorer

Collections
- Best Brunch Spots

Future:

Users may switch between:

- All Results
- Restaurants
- Menu Items
- Users
- Collections

---

# Filters

Users may refine results using:

- Cuisine
- Rating
- Price Range
- Dietary Preferences
- Distance

Future:

- Open Now
- Popular
- Newly Added
- Verified Restaurants

---

# Sorting

Supported sorting options:

- Relevance (Default)
- Highest Rated
- Closest
- Most Reviewed

Future:

- Trending
- Newest

---

# Search History

Future:

Users may:

- View recent searches
- Clear search history
- Pin favorite searches

---

# Empty States

When no results are found:

- Inform the user that no matches exist.
- Encourage broader search terms.
- Suggest similar entities when possible.

---

# Business Rules

## Visibility

Only publicly visible entities appear in search results.

Private collections are never searchable.

Unapproved restaurants are never searchable.

Archived menu items are excluded.

---

## Relevance

Search should prioritize:

- Exact matches
- Partial matches
- Popular entities

The ranking algorithm may evolve without changing the user experience.

---

## Performance

Search results should appear progressively as the user types.

Search should remain responsive regardless of dataset size.

---

# Permissions

Guests may:

- Search public entities.

Authenticated users additionally gain access to:

- Their own private collections.
- Personalized search suggestions (Future).

---

# Related Domains

- Users
- Restaurants
- Menu Items
- Reviews
- Collections

---

# Related Features

- Discover
- Home Feed
- Recommendations

---

# Out of Scope

This document does not define:

- Recommendation algorithms.
- Search engine implementation.
- Search indexing.
- AI-powered search.

These are documented separately.

---

# Future Enhancements

- Semantic Search
- Natural Language Search
- Visual Search
- Voice Search
- AI Search Assistant
- Personalized Search Ranking
