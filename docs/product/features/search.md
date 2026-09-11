# Search

> **Category:** Discovery
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Search feature enables users to quickly discover **restaurants, menu items, users, and posts** across the platform.

Its primary goal is to reduce friction between a user's intent and finding relevant food-related content, businesses, people, and dishes.

This document defines the search experience, supported search targets, filters, sorting, and business rules.

It does **not** define the search engine, indexing strategy, or implementation.

---

# Goals

* Enable fast discovery across the platform.
* Support multiple searchable entities.
* Provide relevant and useful results.
* Help users refine results using filters.
* Connect search results to relevant platform experiences.
* Scale as new searchable entities are introduced.

---

# Searchable Entities

Users can search for:

* Restaurants
* Menu Items
* Users
* Posts

Posts include:

* Food Lover Posts
* Food Business Posts

Food Lover Posts may represent reviews or dining experiences and are therefore searchable as posts rather than as a separate Review entity.

Future:

* Events
* Other platform entities introduced over time

---

# Search Experience

Users may search using:

* Names
* Keywords
* Categories
* Tags
* Locations

Examples:

* "Ramen"
* "Burger"
* "Coffee"
* "Italian"
* "Casablanca"
* "Best sushi"

Search should return the most relevant matching entities.

The search experience may provide suggestions as the user types.

---

# Search Results

Results are grouped or categorized by entity type.

### Restaurants

* Burger House
* Tokyo Ramen
* La Trattoria

### Menu Items

* Classic Cheeseburger
* Spicy Ramen
* Matcha Latte

### Users

* @foodexplorer
* @ramenlover

### Posts

* Food Lover Posts
* Food Business Posts

Example:

> "Best ramen I've had in Casablanca"

Search results should allow users to navigate directly to the corresponding restaurant, menu item, user profile, or post.

---

# Result Categories

Users may switch between:

* All Results
* Restaurants
* Menu Items
* Users
* Posts

The **All Results** view provides a mixed result set ordered by relevance.

Entity-specific views return only results belonging to the selected category.

---

# Filters

Available filters may depend on the selected result type.

### Restaurant Filters

* Cuisine
* Rating
* Price Range
* Distance

### Menu Item Filters

* Cuisine
* Price Range
* Dietary Preferences
* Restaurant
* Rating where applicable

### Post Filters

* Restaurant
* Rating where applicable
* Post Type
* Date

### User Filters

User-specific filtering may be introduced as the user discovery experience evolves.

Future:

* Open Now
* Popular
* Newly Added
* Verified Restaurants
* Dietary compatibility
* Personalized filters

---

# Sorting

Supported sorting options:

* Relevance (Default)
* Highest Rated
* Closest
* Most Reviewed

Sorting options should adapt to the selected entity type.

For example, **Closest** is primarily relevant to restaurants, while **Highest Rated** may be relevant to restaurants and Food Lover Posts.

Future:

* Trending
* Newest
* Most Popular
* Personalized

---

# Search Suggestions

The search interface may provide suggestions while the user types.

Suggestions can include:

* Restaurant names
* Menu item names
* Usernames
* Relevant keywords
* Locations

Future:

* Personalized suggestions
* Trending searches
* Recent searches
* Query correction
* Semantic suggestions

---

# Search History

Future:

Users may:

* View recent searches
* Clear search history
* Re-run previous searches

Search history should remain private to the individual user.

---

# Empty States

When no results are found:

* Inform the user that no matches exist.
* Encourage broader or different search terms.
* Suggest related terms or entities when possible.
* Provide an easy way to modify the search.

Example:

> No restaurants found for "Sushi Palace".

The interface may suggest:

> Try searching for "sushi" or "Japanese restaurants".

---

# Business Rules

## Visibility

Only entities that are eligible for public discovery appear in search results.

### Restaurants

* Approved restaurants may appear in search.
* Pending restaurants are excluded.
* Rejected restaurants are excluded.
* Suspended restaurants are excluded.
* Permanently closed restaurants may be excluded from active search results.

### Menu Items

* Active and publicly available menu items may appear.
* Archived menu items are excluded from active search results.
* Menu items belonging to unavailable restaurants are excluded from active search results.

### Users

* Public profiles may appear in search.
* Users who disable search visibility are excluded.
* Suspended accounts are excluded.

### Posts

* Published and publicly visible posts may appear.
* Removed or moderated posts are excluded.
* Posts belonging to unavailable or suspended entities may be excluded depending on the entity's state.

---

## Relevance

Search should prioritize:

1. Exact matches
2. Strong partial matches
3. Relevant keywords
4. Entity relevance
5. Popularity where appropriate

The ranking algorithm may evolve without changing the overall search experience.

Search relevance should not be confused with recommendation ranking. Search primarily responds to an explicit user query, while Discovery and Recommendations determine content proactively presented to the user.

---

## Entity Relationships

Search results should preserve relationships between searchable entities.

Examples:

```text
Menu Item
    ↓
Restaurant

Food Lover Post
    ↓
Restaurant
    ↓
Optional Menu Item

Food Business Post
    ↓
Restaurant
    ↓
Optional Menu Item
```

This allows users to move naturally between search results and related platform entities.

For example, searching for a menu item may lead to:

**Menu Item → Restaurant → Restaurant Posts**

or:

**Post → Restaurant → Menu**

---

# Permissions

Guests may:

* Search publicly visible restaurants.
* Search publicly visible menu items.
* Search publicly visible users.
* Search publicly visible posts.

Authenticated users have access to the same public search capabilities.

Future personalized functionality may provide authenticated users with:

* Personalized suggestions
* Search history
* Personalized ranking
* Preference-aware search

Search should not expose private account information or restricted content.

---

# Related Domains

* Users
* Restaurants
* Menu Items
* Posts

---

# Related Features

* Discovery
* Home Feed
* Recommendations
* Profile Management
* Messaging
* Ordering

---

# Out of Scope

This document does not define:

* Recommendation algorithms.
* Feed ranking.
* Search engine implementation.
* Search indexing.
* Database search strategy.
* Search infrastructure.
* AI-powered search implementation.
* Media search implementation.

These concerns are documented separately where applicable.

---

# Future Enhancements

* Semantic Search
* Natural Language Search
* Visual Search
* Voice Search
* AI Search Assistant
* Personalized Search Ranking
* Query correction
* Synonym handling
* Location-aware search
* Dietary-aware search
* Trending searches
* Search analytics
* Advanced entity relationships

