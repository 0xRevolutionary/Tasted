# Users & Identity Service

> **Category:** Architecture
>
> **Status:** MVP
>
> **service:** Users & Identity

# Purpose

The Users & Identity service owns the platform's identity and account-related responsibilities.

It is responsible for:

* user accounts
* authentication
* authorization
* user profiles
* user types and roles
* following relationships
* account lifecycle

The service provides the identity information required by other services while keeping authentication and user data under a single ownership boundary.

---

# Responsibilities

The service owns the following capabilities:

| Capability         | Responsibility                                              |
| ------------------ | ----------------------------------------------------------- |
| User Management    | Account, platform identity, and profile information         |
| Authentication     | Credentials and authentication mechanisms                   |
| Authorization      | Roles and access control                                    |
| Following          | User-to-user and user-to-restaurant following relationships |
| Account Lifecycle  | Activation, suspension, and other account states            |

The service does **not** own:

* restaurants
* menus
* menu items
* posts
* conversations
* messages
* likes
* comments
* shares
* order requests
* search indexes
* notifications
* moderation records

Those responsibilities belong to other services.

---

# Class Model

```mermaid
classDiagram
    class User {
        -UUID id
        -string email
        -string password_hash
        -AccountStatus status
        -string username
        -UserType user_type
        -Role role
        -string bio
        -string avatar_url
        -Cuisine[] preferred_cuisines
        -PriceRange preferred_price_range
        -Language[] languages
        -int follower_count
        -DateTime created_at
        -DateTime updated_at
    }

    class Follow {
        -UUID id
        -UUID follower_id
        -UUID following_id
        -DateTime created_at
    }

    User "1" --> "0..*" Follow : follower
    Follow --> "1" User : following

    note for Follow "follower_id != following_id\nunique(follower_id, following_id)"
```

---

# User

`User` represents both the authentication account and the platform identity of a member.

Because the current product model guarantees a one-to-one relationship between an account and a user, there is no need to model `Account` as a separate entity.

It answers both questions:

> **How does this person access the platform?**

and:

> **Who is this person on the platform?**

## Attributes

| Attribute                 | Description                                           | Decision                              |
| ------------------------- | ----------------------------------------------------- | ------------------------------------- |
| `id`                      | Unique platform user identifier                       | UUID                                  |
| `email`                   | Authentication/contact email associated with the user | Unique                                |
| `password_hash`           | Securely stored password hash                         | Never store plaintext passwords       |
| `status`                  | Current account/user lifecycle state                  | Controlled by Users & Identity        |
| `username`                | Unique platform username                              | Unique                                |
| `user_type`               | Type of platform user                                 | Food Lover / Food Business            |
| `role`                    | Authorization role                                    | Separate from user type               |
| `bio`                     | User's profile description                            | Optional                              |
| `avatar_url`              | Reference to profile avatar                           | Optional                              |
| `preferred_cuisines`      | Cuisines the user prefers                             | Optional, multiple values             |
| `preferred_price_range`   | User's preferred restaurant price range               | Optional                              |
| `languages`               | Languages the user speaks or prefers for interactions | Multiple values                       |
| `follower_count`          | Cached number of followers                            | Derived data                          |
| `created_at`              | User creation timestamp                               | Required                              |
| `updated_at`              | Last user modification timestamp                      | Required                              |

---

## `id`

The User ID is the canonical identifier for the platform user.

Other services should reference users using this identifier.

For example:

```text
Social
    Post.author_id → User.id
```

The User ID is the identity that crosses service boundaries.

There is no separate Account ID in the current model.

---

## `email`

The email is part of the User because the current product does not require a separate Account entity.

It serves as the user's authentication/contact email and should be unique.

Other services should not need access to the email simply because they reference a User.

---

## `password_hash`

Only the password hash is stored.

Plaintext passwords must never be persisted.

The exact hashing algorithm and authentication implementation are infrastructure/security decisions rather than part of the service boundary definition.

---

## `status`

Represents the lifecycle state of the user's account.

Possible values may include:

```text
ACTIVE
SUSPENDED
DISABLED
```

The exact enum can evolve with the authentication requirements.

---

## `username`

The username identifies the user within the platform.

It is unique and is part of the user's public identity.

Unlike the email, the username is intended to be publicly visible.

---

# User Type vs Role

`user_type` and `role` represent two different concepts and should not be merged.

## User Type

`user_type` describes **what kind of platform account the user represents**.

Current values:

```text
FOOD_LOVER
FOOD_BUSINESS
```

This corresponds to the product-level distinction between the two primary types of platform users.

A Food Business account manages one Restaurant.

The Restaurant itself remains owned by the Restaurant service.

---

## Role

`role` describes **what the user is allowed to do within the platform**.

For example:

```text
USER
ADMIN
```

An administrator is not a third user type.

Instead:

```text
User
├── user_type = FOOD_LOVER | FOOD_BUSINESS
└── role      = USER | ADMIN
```

This separation allows the system to distinguish:

* what the account represents
* what privileges the account has

For example:

```text
FOOD_LOVER + USER
FOOD_BUSINESS + USER
FOOD_LOVER + ADMIN
FOOD_BUSINESS + ADMIN
```

Whether all combinations are permitted is an authorization/business-rule decision.

---

# Profile Attributes

## `bio`

Optional descriptive text displayed as part of the user's public profile.

The Users & Identity service owns the value.

Social services may reference the User but do not own the profile information.

## `avatar_url`

Stores a reference to the user's profile image.

The service owns the reference, while actual media storage may be handled by separate infrastructure.

The service does not need to own the binary image itself.

---

# User Preferences

## `preferred_cuisines`

Represents the cuisines a user is interested in or prefers when discovering restaurants and menu items.

A user may select multiple cuisines.

```text
preferred_cuisines = [ITALIAN, JAPANESE, MOROCCAN]
```

These preferences may later be consumed by Discovery for personalized recommendations.

The Users & Identity service remains the source of truth for the user's Preferences

## `preferred_price_range`

Represents the price range a user generally prefers when discovering restaurants.

The value should use the platform's standardized price-range representation rather than arbitrary user-entered text.

The preference is optional.

## `languages`

Represents the languages associated with the user's profile and communication preferences.

A user may have multiple languages.

```text
languages = [ENGLISH, FRENCH, ARABIC]
```

The exact language representation can evolve independently from the User entity.


# Following

`Follow` represents a directed following relationship between two Users.

```text
Follower ───────> Following
```

For example:

```text
Alice → Bob
```

means Alice follows Bob.

The same relationship in the opposite direction:

```text
Bob → Alice
```

is a separate relationship.

---

## Follow Attributes

| Attribute      | Description                            |
| -------------- | -------------------------------------- |
| `id`           | Unique identifier for the relationship |
| `follower_id`  | User initiating the follow             |
| `following_id` | User being followed                    |
| `created_at`   | Time the relationship was created      |

---

## Follow Constraints

Two constraints are required.

### No Self-Following

```text
follower_id != following_id
```

A user cannot follow themselves.

### Unique Relationship

```text
unique(follower_id, following_id)
```

A user cannot follow the same target more than once.

The relationship is directional, so:

```text
Alice → Bob
```

and:

```text
Bob → Alice
```

are valid independent relationships.

---

# Why Follow Belongs to Users & Identity

Following is part of the user's social graph.

The relationship is therefore owned by Users & Identity rather than by:

* Restaurant
* Social
* Discovery

For example, when a Food Lover follows a Restaurant, the Restaurant service owns the Restaurant, but the following relationship remains part of the user's social graph.

Conceptually:

```text
Users & Identity
        |
        | owns
        v
Follow
  |         |
  v         v
User    Restaurant reference
             |
             v
       Restaurant Service
```

The exact cross-service representation of following a Restaurant can be refined when the API and data ownership contracts are defined.

---

# Derived Data

## `follower_count`

`follower_count` is a denormalized representation of the number of followers.

The authoritative relationships are stored in `Follow`.

Therefore:

```text
Follow relationships
       |
       v
follower_count
```

`follower_count` should be treated as **derived/cached data**, not as an independent source of truth.

This allows the platform to efficiently display follower counts without calculating the count from all relationships on every request.

If necessary, the count can be recalculated from the underlying relationships.

A corresponding `following_count` may be introduced later if needed.

---

# Unified Account and User Model

The current product model uses a single `User` entity for both authentication and platform identity.

```text
┌──────────────────────────────┐
│             User             │
├──────────────────────────────┤
│ Authentication               │
│ email                        │
│ password_hash                │
│ status                       │
├──────────────────────────────┤
│ Platform Identity            │
│ username                     │
│ user_type                    │
│ role                         │
├──────────────────────────────┤
│ Profile & Preferences        │
│ bio                          │
│ avatar_url                   │
│ preferred_cuisines           │
│ preferred_price_range        │
│ languages                    │
└──────────────────────────────┘
```

This is intentional because the current product guarantees:

```text
1 User = 1 Account
1 Account = 1 User
```

There is therefore no meaningful independent relationship or lifecycle that requires two separate entities.

Authentication concerns remain logically distinct from profile concerns even though they are stored on the same entity. Authentication code, credentials, and security logic can still be isolated at the implementation level without introducing a separate `Account` table.

If the product later introduces requirements that break the strict one-to-one assumption—such as multiple login identities per user or account switching—the authentication model can be split at that point.

---

# Service Boundary

The Users & Identity service is the source of truth for:

```text
User
Follow
```

Other services may reference these entities but must not directly access their persistence layer.

For example:

```text
Social
    Post.author_id
          |
          v
    Users & Identity
          |
          v
        User
```

Similarly:

```text
Restaurant
    business_user_id
          |
          v
    Users & Identity
```

The reference does not transfer ownership.

---

# What Other Services Need to Know

Other services generally need only the minimum identity information necessary for their responsibility.

For example, Social may need:

```text
user_id
username
avatar_url
```

It should not need:

```text
email
password_hash
authentication credentials
```

This follows the principle of **least knowledge across service boundaries**.

---

# Future Considerations

The model may evolve to include additional authentication concepts if required.

Potential future entities include:

```text
Session
OAuthIdentity
PasswordReset
EmailVerification
```

These should only be introduced when the corresponding requirements exist.

The current model intentionally avoids prematurely modeling every possible authentication mechanism.

---

# Architectural Decisions

The following decisions define the current Users & Identity boundary:

| Decision                                     | Rationale                                                           |
| -------------------------------------------- | ------------------------------------------------------------------- |
| Account and User are unified                  | The current product guarantees a strict one-to-one relationship, so a separate entity adds no useful modeling value |
| Authentication fields live on User            | Keeps the model simple while authentication logic remains conceptually distinct |
| User has a single UUID                         | Provides one stable identity for authentication and cross-service references |
| Email belongs to User                          | There is no separate Account entity in the current model |
| Food Lover / Food Business are user types    | Represents the two primary platform account types                   |
| Admin is a role, not a user type             | Administrative privileges are authorization concerns                |
| Following belongs to Users & Identity        | Following is part of the user's social graph                        |
| Follow is directional                        | `A → B` differs from `B → A`                                        |
| Self-following is forbidden                  | Prevents invalid relationships                                      |
| Duplicate follows are forbidden              | One directed relationship per user pair                             |
| Follower count is derived                    | `Follow` remains the source of truth                                |
| Other services reference Users | Keeps authentication details isolated                               |
| No direct cross-service DB access            | Preserves service ownership                                         |
| User preferences belong to Users & Identity  | They describe the user's profile and Preferences                    |
| Preferred cuisines are multi-valued          | Users can be interested in multiple cuisines                        |
| Preferred price range is optional            | Not every user needs to specify a preference                        |
| Languages are multi-valued                   | Users may use multiple languages                                    |
| Preferences may be consumed by Discovery     | Discovery can use them for personalized results without owning them |

---

# Out of Scope

The Users & Identity service does not currently define:

* restaurant profiles
* restaurant ownership data
* menus
* menu items
* posts
* conversations
* messages
* social interactions such as likes/comments
* order requests
* search
* recommendations
* notification delivery
* moderation workflows

These responsibilities belong to other services.

---

# Related Documents

* `00-architecture-overview.md`
* `architecture-style.md`
* `service-boundaries.md`
* `communication.md`
* `data-ownership.md`
* `api-gateway.md`
* `../product/Domains/01-users.md`
* `../product/features/authentication.md`
* `../product/features/profile-management.md`

