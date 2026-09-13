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
| Account Management | Account creation, status, and authentication identity       |
| Authentication     | Credentials and authentication mechanisms                   |
| Authorization      | Roles and access control                                    |
| User Management    | Platform user identity and profile information              |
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
    class Account {
        -UUID id
        -string email
        -string password_hash
        -AccountStatus status
        -DateTime created_at
        -DateTime updated_at
    }

    class User {
        -UUID id
        -UUID account_id
        -string username
        -UserType user_type
        -Role role
        -string bio
        -string avatar_url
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

    Account "1" --> "1" User : owns
    User "1" --> "0..*" Follow : follower
    Follow --> "1" User : following

    note for Follow "follower_id != following_id\nunique(follower_id, following_id)"
```

---

# Account

`Account` represents the authentication and access identity of a platform member.

It answers the question:

> **How does this person access the platform?**

## Attributes

| Attribute       | Description                                              | Decision                        |
| --------------- | -------------------------------------------------------- | ------------------------------- |
| `id`            | Unique identifier for the account                        | UUID                            |
| `email`         | Authentication/contact email associated with the account | Unique                          |
| `password_hash` | Securely stored password hash                            | Never store plaintext passwords |
| `status`        | Current account state                                    | Used for account lifecycle      |
| `created_at`    | Account creation timestamp                               | Required                        |
| `updated_at`    | Last account modification timestamp                      | Required                        |

### `id`

A UUID uniquely identifies the account.

The Account ID is primarily an identity for the authentication/account layer.

It should not automatically be exposed as the public user identifier used throughout the platform.

### `email`

The email belongs to `Account` rather than `User`.

The email is primarily part of the authentication/account layer rather than the user's public platform profile.

It is therefore unique within the account system.

### `password_hash`

Only the password hash is stored.

Plaintext passwords must never be persisted.

The exact hashing algorithm and authentication implementation are infrastructure/security decisions rather than part of the service boundary definition.

### `status`

Represents the lifecycle state of an account.

Possible values may include:

```text
ACTIVE
SUSPENDED
DISABLED
```

The exact enum can evolve with the authentication requirements.

---

# User

`User` represents the platform identity and public-facing identity of an account.

It answers the question:

> **Who is this person on the platform?**

A User is associated with exactly one Account.

## Attributes

| Attribute                 | Description                                           | Decision                   |
| ------------------------- | ----------------------------------------------------- | -------------------------- |
| `id`                      | Unique platform user identifier                       | UUID                       |
| `account_id`              | Associated authentication account                     | References Account         |
| `username`                | Unique platform username                              | Unique                     |
| `user_type`               | Type of platform user                                 | Food Lover / Food Business |
| `role`                    | Authorization role                                    | Separate from user type    |
| `bio`                     | User's profile description                            | Optional                   |
| `avatar_url`              | Reference to profile avatar                           | Optional                   |
| `preferred_cuisines`      | Cuisines the user prefers                             | Optional, multiple values                   |
| `preferred_price_range`   | User's preferred restaurant price range               | Optional|
| `languages`               | Languages the user speaks or prefers for interactions | Multiple values|
| `follower_count`          | Cached number of followers                            | Derived data               |
| `created_at`              | User creation timestamp                               | Required                   |
| `updated_at`              | Last profile modification timestamp                   | Required                   |

---

## `id`

The User ID is the primary identifier for the platform user.

Other services should generally reference users using this identifier.

For example:

```text
Social
    Post.author_id → User.id
```

The User ID is therefore the identity that crosses service boundaries when another service needs to reference a user.

---

## `account_id`

Links the platform user to its authentication account.

The relationship is:

```text
Account 1 ─── 1 User
```

This allows authentication concerns to remain separate from platform profile concerns.

Other services should not need access to authentication credentials simply because they reference a User.

---

## `username`

The username identifies the user within the platform.

It is unique and is part of the user's public identity.

Unlike the email address, the username is considered part of the User rather than the Account.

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

# Account and User Separation

The separation between `Account` and `User` is intentional.

```text
┌──────────────────────┐
│       Account        │
├──────────────────────┤
│ Authentication       │
│ Credentials          │
│ Email                │
│ Account Status       │
└──────────┬───────────┘
           │
           │ 1 : 1
           │
┌──────────▼───────────┐
│        User          │
├──────────────────────┤
│ Platform Identity    │
│ Profile              │
│ User Type            │
│ Role                 │
│ Following             │
└──────────────────────┘
```

This prevents authentication concerns from becoming tightly coupled to the public user model.

It also leaves room for authentication to evolve independently.

For example, authentication may later support:

* password authentication
* OAuth providers
* email verification
* password reset
* sessions
* refresh tokens
* multi-factor authentication

without requiring all of these concerns to become properties of `User`.

---

# Service Boundary

The Users & Identity service is the source of truth for:

```text
Account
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
| Account and User are separate                | Separates authentication from platform identity                     |
| Email belongs to Account                     | Email is primarily an account/authentication concern                |
| User has a separate UUID                     | Provides a stable platform identity for other services              |
| Food Lover / Food Business are user types    | Represents the two primary platform account types                   |
| Admin is a role, not a user type             | Administrative privileges are authorization concerns                |
| Following belongs to Users & Identity        | Following is part of the user's social graph                        |
| Follow is directional                        | `A → B` differs from `B → A`                                        |
| Self-following is forbidden                  | Prevents invalid relationships                                      |
| Duplicate follows are forbidden              | One directed relationship per user pair                             |
| Follower count is derived                    | `Follow` remains the source of truth                                |
| Other services reference Users, not Accounts | Keeps authentication details isolated                               |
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

