# Posts

> **Category:** Social
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Posts feature enables users to publish and interact with social food content on the platform.

The platform supports two types of posts:

* **Food Lover Posts** — personal dining experiences that function as the platform's review mechanism.
* **Food Business Posts** — content published by Food Businesses to showcase their restaurant, food, or Menu Items.

Posts connect people, restaurants, and food discovery while providing a shared content model for the platform.

This document defines post-related capabilities and does **not** redefine the Posts domain or the domains referenced by posts.

---

# Goals

* Allow Food Lovers to share dining experiences.
* Allow Food Lovers to rate restaurants.
* Allow Food Businesses to publish restaurant content.
* Connect posts to restaurants and Menu Items.
* Support social interaction around food content.
* Provide content that can be surfaced through feeds and discovery.
* Allow users to discover food through other users' experiences and business content.

---

# Post Types

## Food Lover Post

A Food Lover Post represents a personal dining experience.

It acts as the platform's primary review mechanism.

A Food Lover Post can contain:

* Restaurant
* Optional Menu Item
* Rating
* Description
* Photos
* Additional post content

A Food Lover Post must reference a Restaurant.

It may optionally reference a Menu Item from that Restaurant.

---

## Food Business Post

A Food Business Post represents content published by a Food Business.

It can be used to:

* Showcase dishes
* Promote restaurant offerings
* Introduce Menu Items
* Share restaurant updates
* Publish food-related content

A Business Post belongs to the Restaurant managed by the Food Business account.

A Business Post may optionally reference a Menu Item.

When an orderable Menu Item is referenced, users may be able to initiate an Order Request directly from the post.

---

# Creating Posts

## Food Lover Posts

Food Lovers can:

1. Start a new post.
2. Select a Restaurant.
3. Optionally select a Menu Item.
4. Provide a rating.
5. Add a description.
6. Upload photos.
7. Publish the post.

The Restaurant is required.

The Menu Item is optional.

---

## Food Business Posts

Food Businesses can:

1. Start a new post.
2. Provide post content.
3. Upload photos or videos.
4. Optionally reference a Menu Item.
5. Publish the post.

The post is automatically associated with the Restaurant managed by the Food Business account.

---

# Editing Posts

Post authors can:

* Edit their own post.
* Update post content.
* Add or remove supported media.
* Update permitted references.

The original author cannot be changed.

The post type cannot be changed after creation.

Future:

* Edit history
* Drafts
* Scheduled publishing

---

# Deleting Posts

Authors can delete their own posts.

Deleted posts are removed from normal public discovery.

Depending on platform requirements, the underlying record may be retained for moderation, auditability, or historical references.

Administrators may remove posts that violate platform rules.

---

# Post Media

Posts can contain media such as:

* Images

Food Lover Posts primarily support dining photos.

Food Business Posts may support both food photography and promotional media.

The Posts feature manages the relationship between a post and its media.

Actual media storage and delivery are implementation concerns and are outside this feature.

---

# Restaurant References

Posts can reference Restaurants.

### Food Lover Posts

Every Food Lover Post must reference exactly one Restaurant.

### Food Business Posts

Every Food Business Post belongs to the Restaurant managed by its author.

Restaurant references allow posts to appear in:

* Restaurant profiles
* Restaurant discovery
* Search
* Food Lover activity
* Home Feed

---

# Menu Item References

A post may optionally reference one Menu Item.

The referenced Menu Item must belong to the Restaurant associated with the post.

Menu Item references allow users to:

* View the Menu Item
* Discover related food content
* Initiate an Order Request when the item is orderable

The Menu Item itself remains owned and managed by the Menu Items domain.

---

# Social Interactions

Users can interact with posts.

MVP interactions include:

* Like / React
* Comment
* Share

Users may also:

* Open the referenced Restaurant
* Open the referenced Menu Item
* Follow the post author
* Initiate an Order Request from an eligible Menu Item

Interactions are associated with Posts but do not change ownership of the underlying post.

Future:

* Reposts
* Mentions
* Hashtags
* Bookmarks
* Quote Posts

---

# Feed Integration

Posts provide content for discovery experiences such as:

* Home Feed
* Restaurant Pages
* User Profiles
* Menu Item Discovery
* Search Results
* Trending Content

The Posts feature owns the post content.

Feed ranking and recommendation logic belong to Discovery.

---

# Visibility

Posts may have different visibility states.

MVP:

* Public
* Removed

Future:

* Private
* Followers Only
* Scheduled
* Draft

Removed posts are not displayed through normal user-facing discovery.

---

# Notifications

Post activity may generate notifications.

Examples include:

* Someone liked a post.
* Someone commented on a post.
* Someone followed the author.
* Someone interacted with referenced content.

Notification creation and delivery are handled by the Notifications feature.

---

# Business Rules

## Food Lover Posts

* Only Food Lovers can create Food Lover Posts.
* Every Food Lover Post references exactly one Restaurant.
* A rating is required.
* A Menu Item reference is optional.
* If a Menu Item is referenced, it must belong to the selected Restaurant.
* Only the author can edit or delete the post, subject to moderation rules.

---

## Food Business Posts

* Only Food Businesses can create Business Posts.
* A Business Post belongs to the author's Restaurant.
* A Menu Item reference is optional.
* If a Menu Item is referenced, it must belong to the author's Restaurant.
* Only the owning Food Business can edit or delete the post, subject to moderation rules.

---

## Post Ownership

Every post has exactly one author.

The author cannot be changed after publication.

Food Lover Posts are owned by their Food Lover author.

Food Business Posts are owned by the Food Business account and associated with its Restaurant.

---

## Restaurant Association

A post's Restaurant association must remain valid.

A Menu Item referenced by a post must belong to that Restaurant.

If a Restaurant or Menu Item becomes unavailable, historical posts may remain visible according to platform policy.

---

# Permissions

### Food Lovers

Can:

* Create Food Lover Posts.
* Edit their own posts.
* Delete their own posts.
* Upload post media.
* Like and react to posts.
* Comment on posts.
* Share posts.
* View public posts.

### Food Businesses

Can:

* Create Business Posts.
* Edit their own Business Posts.
* Delete their own Business Posts.
* Upload business post media.
* Reference their Menu Items.
* Like and react to posts.
* Comment on posts.
* Share posts.
* View public posts.

### Administrators

Can:

* View posts.
* Review reported posts.
* Remove posts.
* Restore removed posts where appropriate.
* Moderate post interactions.

---

# Related Domains

* Users
* Restaurants
* Menu Items
* Posts

---

# Related Features

* Profile Management
* Discovery
* Search
* Social
* Ordering
* Messaging
* Notifications
* Administration

---

# Out of Scope

This document does not define:

* Restaurant management.
* Menu Item management.
* User profile management.
* Feed ranking.
* Recommendation algorithms.
* Search ranking.
* Media storage infrastructure.
* Messaging.
* Order lifecycle.
* Payment processing.
* Delivery.
* Restaurant approval.
* Internal moderation procedures.

These capabilities are documented separately.

---

# Future Enhancements

* Draft Posts
* Scheduled Posts
* Reposts
* Quote Posts
* Mentions
* Hashtags
* Rich Text Formatting
* Video-First Posts
* Restaurant Replies
* Featured Posts
* Post Analytics
* Sponsored Business Posts
* Advanced Content Moderation

