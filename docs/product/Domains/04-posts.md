# Posts

> **Domain:** Social Content
>
> **Status:** Draft
>
> **Owner:** Product Team

---

# Purpose

The Posts domain defines the social content published on the platform.

Posts are one of the primary ways users discover food, restaurants, and other members of the community.

The platform supports two types of posts:

* **Food Lover Posts** — user-generated dining experiences that function as reviews.
* **Food Business Posts** — content published by food businesses to showcase their restaurant, food, menu items, or other business-related content.

The Posts domain is the source of truth for post content, authorship, references, media, and post lifecycle.

This document does **not** define how posts are displayed in feeds or on profile pages. It defines what a post is and the business rules governing posts.

---

# Goals

* Provide a shared content model for food lovers and food businesses.
* Allow food lovers to document and share dining experiences.
* Allow food businesses to showcase their food and restaurant.
* Connect posts to restaurants and menu items.
* Provide a foundation for social interaction and discovery.
* Allow users to discover orderable food directly through business content.

---

# Responsibilities

The Posts domain is responsible for:

* Post identity
* Post authorship
* Post type
* Post content
* Media references
* Restaurant references
* Menu Item references
* Publication state
* Post lifecycle
* Post visibility

The Posts domain does **not** own:

* User identity
* Restaurant information
* Menu Item information
* Order Requests
* Conversations
* Feed ranking
* Search ranking
* Notification delivery

Those responsibilities belong to their respective domains or features.

---

# Post Types

Every post has one post type.

## Food Lover Post

A Food Lover Post represents a user's personal dining experience.

It acts as the platform's primary review mechanism.

A Food Lover Post may contain:

* Rating
* Description
* Photos
* Restaurant reference
* Optional Menu Item reference

A Food Lover Post can describe:

### A Dish Experience

The user reviews a specific Menu Item they ordered.

```text id="9z2r4p"
Food Lover
    │
    └──► Food Lover Post
             │
             ├── Rating
             ├── Description
             ├── Photos
             ├── Restaurant
             └── Menu Item
```

### A Restaurant Experience

The user reviews their overall experience at a restaurant.

```text id="z9nq2m"
Food Lover
    │
    └──► Food Lover Post
             │
             ├── Rating
             ├── Description
             ├── Photos
             └── Restaurant
```

A Menu Item reference is therefore optional.

---

## Food Business Post

A Food Business Post is published by a Food Business account.

It allows businesses to showcase their food and communicate with customers through content.

A business post may contain:

* Title or caption
* Description
* Photos
* Videos
* Restaurant reference
* Optional Menu Item reference

A business post can be associated with an orderable Menu Item.

When a Menu Item is referenced, users may initiate an Order Request directly from the post.

```text id="t1q7c3"
Food Business
    │
    └──► Business Post
             │
             ├── Content
             ├── Media
             ├── Restaurant
             └── Menu Item
                       │
                       ▼
                  Order Request
```

The Order Request itself belongs to the Orders domain.

---

# Post Model

## Identity

Every post has:

* Post ID
* Author ID
* Post Type
* Created At
* Updated At

---

## Content

A post may contain:

* Text
* Title or caption
* Media

The exact content requirements depend on the post type.

---

## Restaurant Reference

A post may reference a Restaurant.

For Food Lover Posts, a Restaurant reference is required because the post represents a dining experience.

For Food Business Posts, the Restaurant reference identifies the business publishing the content.

---

## Menu Item Reference

A post may optionally reference a Menu Item.

This allows the platform to connect social content with specific dishes.

A Menu Item reference enables users to:

* Discover the dish
* View its restaurant
* Read related experiences
* Initiate an order request where applicable

---

# Media

Posts may contain user or business-uploaded media.

Supported media may include:

* Images
* Videos

Media is associated with the post and its author.

The Posts domain stores the relationship between a post and its media, while actual file storage and delivery are implementation concerns.

---

# Visibility

Posts may have a visibility state.

Possible states include:

* Public
* Private
* Removed

Public posts may appear in:

* Home Feed
* Discovery
* Search
* User Profiles
* Restaurant Pages
* Menu Item contexts

Private posts are only accessible according to the author's privacy settings.

Removed posts are no longer publicly visible but may be retained for moderation or historical purposes.

---

# Post Lifecycle

A post generally follows:

```text id="1k7f2a"
Draft
  │
  ▼
Published
  │
  ├──► Edited
  │
  └──► Removed
```

For the current version, posts are primarily created and published directly.

Draft support may be introduced later if needed.

---

# Social Interactions

Posts may be interacted with by other users.

Possible interactions include:

* Likes / Reactions
* Comments
* Sharing
* Opening the referenced Restaurant
* Opening the referenced Menu Item
* Initiating an Order Request

These interactions are features built around the Posts domain.

The post itself remains the source of truth for its content and lifecycle.

---

# Food Lover Post Rules

## Author

Only Food Lover accounts can create Food Lover Posts.

---

## Rating

A Food Lover Post must contain a rating.

The rating represents the user's experience.

The rating scale is: **TBD**

---

## Restaurant

A Food Lover Post must reference one Restaurant.

---

## Menu Item

A Food Lover Post may reference one Menu Item.

If a Menu Item is referenced:

* It must belong to the referenced Restaurant.
* The Menu Item must exist at the time the post is created.
* The post represents the user's experience with that specific item.

---

## Editing

Food Lovers may edit their own posts.

Editing may update:

* Description
* Rating
* Media
* Menu Item reference

The exact editing rules are TBD.

---

## Deletion

Food Lovers may delete their own posts.

Deleted posts should not remain publicly visible.

Historical references may be preserved where required by other domains.

---

# Food Business Post Rules

## Author

Only Food Business accounts can create Food Business Posts.

---

## Restaurant

A Food Business Post belongs to the Restaurant managed by its author.

A business cannot publish content for another restaurant.

---

## Menu Item

A Food Business Post may reference one Menu Item belonging to the restaurant.

---

## Ordering

A business post may expose an Order action when it references an orderable Menu Item.

The post does not create or manage the order itself.

The flow is:

```text id="5r4k8s"
Business Post
      │
      ▼
Referenced Menu Item
      │
      ▼
Order Request
```

The Orders domain owns the resulting Order Request.

---

## Editing

Food Businesses may edit their own posts.

---

## Deletion

Food Businesses may remove their own posts.

Removed posts should no longer appear in public discovery.

---

# Relationships

A Post:

* Has one author
* Has one post type
* May contain multiple media items
* References one Restaurant where applicable
* May reference one Menu Item
* May have many comments
* May have many reactions
* May generate Order Requests through referenced Menu Items

Conceptually:

```text id="f6k3d2"
User
 │
 └── creates ──────► Post
                       │
                       ├── references ──► Restaurant
                       │
                       ├── references ──► Menu Item
                       │
                       ├── contains ─────► Media
                       │
                       ├── receives ─────► Interactions
                       │
                       └── may lead to ──► Order Request
```

The Post domain does not own the referenced Restaurant, Menu Item, or Order Request.

---

# Business Rules

## Authorship

* Every post has exactly one author.
* The author cannot be changed after publication.
* Only the author can edit or remove their post, subject to administrative moderation.

---

## Post Type

* Every post has exactly one type.
* Food Lover Posts can only be created by Food Lover accounts.
* Food Business Posts can only be created by Food Business accounts.
* A post's type cannot be changed after creation.

---

## Restaurant Association

* Food Lover Posts must reference a Restaurant.
* Food Business Posts must reference their author's Restaurant.
* A post may only reference an existing Restaurant.

---

## Menu Item Association

* A post may reference at most one Menu Item.
* The referenced Menu Item must belong to the referenced Restaurant.
* A post cannot reference a Menu Item belonging to another restaurant.

---

## Content Ownership

Post content belongs to its author.

For Food Lover Posts, the Food Lover owns the content.

For Food Business Posts, the Food Business account owns the content.

---

## Moderation

Administrators may:

* Remove posts
* Restore posts where appropriate
* Review reported posts
* Restrict accounts from publishing

Moderation actions are defined by the Administration feature.

---

# Permissions

## Food Lovers

Food Lovers can:

* Create Food Lover Posts
* Edit their own posts
* Delete their own posts
* Upload media to their posts
* Interact with other posts

---

## Food Businesses

Food Businesses can:

* Create Food Business Posts
* Edit their own posts
* Delete their own posts
* Upload official business media
* Reference their Menu Items
* Interact with Food Lover Posts

---

## Administrators

Administrators can:

* Moderate posts
* Remove posts
* Restore posts where applicable
* Review reported posts

---

# Used By

The Posts domain is consumed by:

* Home Feed
* Discovery
* Search
* User Profiles
* Restaurant Pages
* Menu Item Discovery
* Reviews
* Ordering
* Notifications
* Administration

---

# Out of Scope

This document does not define:

* Feed ranking
* Recommendation algorithms
* Search ranking
* Comment implementation
* Messaging
* Order Request lifecycle
* Restaurant information
* Menu Item lifecycle
* Notification delivery
* Media storage infrastructure
* Post page/feed UI

These are documented separately.

---

# Future Considerations

The Posts domain may eventually support:

* Video-first posts
* Post sharing
* Reposts
* Rich post formatting
* Multiple Menu Items per post
* Multiple restaurants per post
* Restaurant replies to Food Lover Posts
* Post analytics for Food Businesses
* Sponsored business posts
* Scheduled business posts
* Post drafts
* Post moderation history

These capabilities should only be introduced when they represent validated product needs.

