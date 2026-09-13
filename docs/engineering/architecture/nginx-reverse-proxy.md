# Nginx / Reverse Proxy

## Purpose

This document defines how **Nginx** acts as the external entry point for the platform and how it routes HTTP/API traffic to the backend services.

Nginx is currently the only component exposed directly to clients.

The platform does **not** currently use a dedicated API Gateway.

Nginx therefore provides:

* TLS termination
* reverse proxying
* API request routing
* connection handling
* basic edge-level protections
* centralized external HTTP entry

Nginx does **not** provide:

* business logic
* business authorization
* service-level validation
* database access
* domain-specific request processing
* business workflow orchestration

---

# Architecture

The external request flow is:

```text
                         Client
                           │
                           │ HTTPS
                           ▼
                  ┌──────────────────┐
                  │      Nginx       │
                  │ Reverse Proxy    │
                  └────────┬─────────┘
                           │
          ┌────────────────┼─────────────────┐
          │                │                 │
          ▼                ▼                 ▼
   Users & Identity    Restaurant          Social
          │                │                 │
          │                │                 │
          ├────────────────┼─────────────────┤
          │                │                 │
          ▼                ▼                 ▼
      Discovery      Notifications    Administration
```

Nginx does not sit between services.

Service-to-service communication happens directly through internal HTTP APIs or through the Message Broker.

```text
Client
  │
  ▼
Nginx
  │
  ▼
Service
  │
  ├──── HTTP ────► Other Service
  │
  └──── Event ───► Message Broker
```

---

# Why Nginx Instead of an API Gateway

The current platform does not require a dedicated API Gateway.

Our requirements at this stage are primarily:

* expose the backend through one public entry point
* terminate HTTPS
* route requests to the correct service
* keep backend services private
* provide a simple and predictable network boundary

Nginx is sufficient for these requirements.

Introducing a dedicated API Gateway at this stage would add another architectural layer without providing enough additional value.

The architecture can evolve later if gateway-specific requirements emerge.

---

# Nginx Responsibilities

## 1. TLS Termination

Clients communicate with the platform over HTTPS.

```text
Client
  │
  │ HTTPS
  ▼
Nginx
  │
  │ HTTP / internal network
  ▼
Backend Service
```

Nginx handles TLS termination at the external boundary.

Backend services can therefore communicate internally without each independently terminating public TLS, depending on the deployment/security requirements.

---

## 2. Request Routing

Nginx determines which backend service should receive an incoming request.

Routing is based primarily on the API path.

Example:

```text
/api/auth/*
      └──► Users & Identity

/api/users/*
      └──► Users & Identity

/api/restaurants/*
      └──► Restaurant

/api/menu-items/*
      └──► Restaurant

/api/order-requests/*
      └──► Restaurant

/api/posts/*
      └──► Social

/api/conversations/*
      └──► Social

/api/search/*
      └──► Discovery

/api/discovery/*
      └──► Discovery

/api/notifications/*
      └──► Notifications

/api/admin/*
      └──► Administration
```

The exact public path structure may evolve, but each route must have a clearly defined owning service.

---

# Public API Structure

The public API follows this general structure:

```text
https://<domain>/api/<resource>
```

Examples:

```text
/api/auth/login
/api/users/me

/api/restaurants
/api/restaurants/{restaurant_id}

/api/posts
/api/posts/{post_id}

/api/conversations
/api/conversations/{conversation_id}

/api/search
/api/discovery/feed

/api/notifications

/api/admin/users
/api/admin/restaurants
```

Nginx routes these requests without interpreting their business meaning.

For example:

```text
GET /api/restaurants/123
```

is recognized by Nginx as a Restaurant route.

Nginx does not determine:

* whether restaurant `123` exists
* whether the user may access it
* whether the restaurant is suspended
* what data should be returned

Those decisions belong to the Restaurant service.

---

# Route Ownership

Each public API route must have one owning service.

| Route                             | Service          |
| --------------------------------- | ---------------- |
| `/api/auth/*`                     | Users & Identity |
| `/api/users/*`                    | Users & Identity |
| `/api/restaurants/*`              | Restaurant       |
| `/api/menus/*`                    | Restaurant       |
| `/api/menu-items/*`               | Restaurant       |
| `/api/order-requests/*`           | Restaurant       |
| `/api/posts/*`                    | Social           |
| `/api/comments/*`                 | Social           |
| `/api/conversations/*`            | Social           |
| `/api/messages/*`                 | Social           |
| `/api/search/*`                   | Discovery        |
| `/api/discovery/*`                | Discovery        |
| `/api/notifications/*`            | Notifications    |
| `/api/notification-preferences/*` | Notifications    |
| `/api/admin/*`                    | Administration   |

The route ownership should match the service ownership defined in `service-boundaries.md`.

---

# Reverse Proxying

Nginx forwards the request to the appropriate internal service.

Example:

```text
Client
  │
  │ GET /api/restaurants/42
  ▼
Nginx
  │
  │ proxy_pass
  ▼
Restaurant Service
  │
  │ response
  ▼
Nginx
  │
  ▼
Client
```

The backend service does not need to know the client's network address or public hostname in order to receive the request.

Nginx acts as the boundary between the public network and the internal service network.

---

# Internal Service Addresses

Services should be addressed through internal network names rather than public URLs.

For example:

```text
http://users-service:8000
http://restaurant-service:8000
http://social-service:8000
http://discovery-service:8000
http://notifications-service:8000
http://administration-service:8000
```

These addresses are examples of the internal Docker/service network structure.

They must not be exposed directly to the public internet.

---

# Example Nginx Routing

A simplified configuration could look like:

```nginx
server {
    listen 443 ssl;
    server_name example.com;

    location /api/auth/ {
        proxy_pass http://users-service:8000;
    }

    location /api/users/ {
        proxy_pass http://users-service:8000;
    }

    location /api/restaurants/ {
        proxy_pass http://restaurant-service:8000;
    }

    location /api/menu-items/ {
        proxy_pass http://restaurant-service:8000;
    }

    location /api/order-requests/ {
        proxy_pass http://restaurant-service:8000;
    }

    location /api/posts/ {
        proxy_pass http://social-service:8000;
    }

    location /api/conversations/ {
        proxy_pass http://social-service:8000;
    }

    location /api/search/ {
        proxy_pass http://discovery-service:8000;
    }

    location /api/discovery/ {
        proxy_pass http://discovery-service:8000;
    }

    location /api/notifications/ {
        proxy_pass http://notifications-service:8000;
    }

    location /api/admin/ {
        proxy_pass http://administration-service:8000;
    }
}
```

The actual configuration will depend on the deployment environment.

The important architectural rule is that Nginx performs **routing**, while the services perform **application processing**.

---

# Request Headers

Nginx should preserve relevant request information when proxying requests.

Typical forwarded information includes:

```text
Host
X-Real-IP
X-Forwarded-For
X-Forwarded-Proto
```

Example:

```nginx
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
```

Services can use these headers when they need information about the original request.

They should not blindly trust client-supplied forwarding headers when Nginx is not the trusted source.

---

# Authentication Flow

Nginx does not authenticate users.

Authentication belongs to Users & Identity.

Example:

```text
Client
  │
  │ POST /api/auth/login
  ▼
Nginx
  │
  ▼
Users & Identity
  │
  ├── authenticate user
  ├── create session/token
  └── return authentication result
  │
  ▼
Nginx
  │
  ▼
Client
```

For an authenticated request:

```text
Client
  │
  │ Authorization: ...
  ▼
Nginx
  │
  │ forwards request
  ▼
Owning Service
  │
  ├── identifies user
  ├── checks authorization
  └── executes operation
```

Nginx does not decide whether the user is allowed to perform the operation.

---

# Authorization

Authorization is performed by the service that owns the requested resource.

For example:

```text
PATCH /api/restaurants/42
```

Nginx routes the request to Restaurant.

Restaurant determines:

* who the authenticated user is
* whether they manage restaurant `42`
* whether their role permits the operation
* whether the requested change is valid

Nginx only routes the request.

This distinction is important:

```text
Nginx
└── "Where should this request go?"

Service
└── "Is this request allowed, and what should happen?"
```

---

# Service-to-Service Requests

Internal service communication does not pass through Nginx.

For example:

```text
Social
   │
   │ HTTP
   ▼
Restaurant
```

not:

```text
Social
   │
   ▼
Nginx
   │
   ▼
Restaurant
```

Nginx exists at the external edge.

Internal services communicate directly over the internal network.

This avoids turning Nginx into an internal service communication bottleneck.

---

# Message Broker Traffic

The Message Broker is also not accessed through Nginx.

```text
Restaurant
    │
    │ event
    ▼
Message Broker
    │
    ├──► Discovery
    └──► Notifications
```

Nginx only handles external HTTP traffic.

It does not route events or act as a proxy for the Message Broker.

---

# Vault Traffic

Services communicate with Vault through the internal infrastructure network.

```text
Service
   │
   │ secret request
   ▼
Vault
```

Vault is not exposed through the public Nginx API.

Clients must never have direct access to Vault.

---

# Request Lifecycle

A typical client API request follows this flow:

```text
1. Client creates HTTPS request
            │
            ▼
2. Nginx receives request
            │
            ▼
3. Nginx identifies API route
            │
            ▼
4. Nginx forwards request
            │
            ▼
5. Owning service receives request
            │
            ▼
6. Service authenticates/authorizes
            │
            ▼
7. Service executes business logic
            │
            ├──── synchronous dependency ────► Other Service
            │
            └──── domain event ──────────────► Message Broker
            │
            ▼
8. Service returns response
            │
            ▼
9. Nginx forwards response
            │
            ▼
10. Client receives response
```

---

# Error Handling

Nginx should distinguish between:

### Routing/Infrastructure Errors

Examples:

* backend unavailable
* connection refused
* upstream timeout
* invalid route

These are edge/proxy concerns.

Nginx may return an appropriate HTTP error such as:

```text
502 Bad Gateway
503 Service Unavailable
504 Gateway Timeout
```

### Application Errors

Examples:

* restaurant not found
* user not authorized
* invalid menu item
* invalid request

These are returned by the owning service.

Example:

```text
Client
  │
  ▼
Nginx
  │
  ▼
Restaurant
  │
  │ 404 Restaurant Not Found
  ▼
Nginx
  │
  ▼
Client
```

Nginx should not reinterpret business errors.

---

# Timeouts

Nginx should use explicit upstream timeouts.

The goal is to prevent an unavailable or slow service from holding connections indefinitely.

Timeout values should be configured according to the operation.

Long-running operations should not simply receive extremely large proxy timeouts.

Where appropriate, long-running work should instead be handled asynchronously.

---

# Request Body and File Uploads

Nginx should support the request sizes required by the platform.

This is particularly relevant for:

* post images
* restaurant media
* profile images
* message attachments

Request size limits should be configured explicitly rather than relying on unlimited request bodies.

Example:

```nginx
client_max_body_size 10M;
```

The actual limit should be defined according to the application's media requirements.

Services remain responsible for validating uploaded content.

---

# Rate Limiting

Nginx may provide basic edge-level rate limiting for publicly exposed endpoints.

For example:

```text
Client
  │
  ▼
Nginx
  │
  ├── rate limit
  │
  ▼
Service
```

However, Nginx should not become the only layer responsible for abuse prevention.

Business-specific limits remain the responsibility of the owning service.

For example:

```text
Nginx
└── general request protection

Users & Identity
└── login/authentication limits

Social
└── post/comment/message limits

Restaurant
└── order request limits
```

---

# Health Checks

Services should expose internal health endpoints.

Example:

```text
GET /health
```

Nginx may use service health information indirectly through the deployment/orchestration environment.

Health endpoints should not expose sensitive application information.

A basic health response can be:

```json
{
  "status": "ok"
}
```

More detailed dependency checks may be exposed separately if required.

---

# Security Boundary

Nginx forms the first network boundary between the public internet and backend services.

```text
Public Network
      │
      ▼
    Nginx
      │
      ▼
Internal Service Network
      │
      ├── Users & Identity
      ├── Restaurant
      ├── Social
      ├── Discovery
      ├── Notifications
      └── Administration
```

Backend services should not expose their ports directly to the public network.

Only Nginx should need public HTTP/HTTPS exposure.

---

# What Nginx Does Not Do

Nginx must not become an accidental application gateway.

It does not:

* validate business rules
* access service databases
* authenticate users
* determine resource ownership
* perform business authorization
* modify business data
* orchestrate business workflows
* publish domain events
* consume domain events
* communicate with Vault on behalf of services
* replace service APIs

For example, Nginx must not contain logic such as:

```text
"If user has restaurant role,
allow PATCH /api/restaurants/*"
```

That decision belongs to the Restaurant service.

---

# Nginx vs Service Responsibilities

| Concern                 | Nginx | Owning Service |
| ----------------------- | :---: | :------------: |
| TLS termination         |   ✓   |                |
| HTTP routing            |   ✓   |                |
| Reverse proxy           |   ✓   |                |
| Connection handling     |   ✓   |                |
| Basic rate limiting     |   ✓   |                |
| Request size limits     |   ✓   |                |
| Authentication          |       |        ✓       |
| Authorization           |       |        ✓       |
| Business validation     |       |        ✓       |
| Resource ownership      |       |        ✓       |
| Business logic          |       |        ✓       |
| Database access         |       |        ✓       |
| Domain events           |       |        ✓       |
| Service-to-service HTTP |       |        ✓       |
| Event consumption       |       |        ✓       |

---

# API Versioning

API versioning is not required for the initial implementation.

If breaking API changes become necessary, versioning can be introduced at the API boundary.

For example:

```text
/api/v1/restaurants
/api/v2/restaurants
```

Nginx can route different versions to the appropriate service implementation if required.

Versioning should not be introduced prematurely.

---

# Deployment Structure

A typical deployment can expose only Nginx to the host network:

```text
Host
 │
 └── Nginx :443
       │
       ├── users-service
       ├── restaurant-service
       ├── social-service
       ├── discovery-service
       ├── notifications-service
       └── administration-service

Internal Network
       │
       ├── Message Broker
       ├── Vault
       └── Service Databases
```

The exact container/network configuration belongs in the infrastructure and deployment documentation.

---

# Current Routing Contract

The current external routing contract is:

```text
/api/auth/*              → Users & Identity
/api/users/*             → Users & Identity

/api/restaurants/*       → Restaurant
/api/menus/*             → Restaurant
/api/menu-items/*        → Restaurant
/api/order-requests/*    → Restaurant

/api/posts/*             → Social
/api/comments/*          → Social
/api/conversations/*     → Social
/api/messages/*          → Social

/api/search/*            → Discovery
/api/discovery/*         → Discovery

/api/notifications/*     → Notifications
/api/notification-preferences/*
                         → Notifications

/api/admin/*             → Administration
```

This routing table should remain aligned with `service-boundaries.md` and `communication.md`.

---

# Architectural Rules

The following rules apply to the current Nginx architecture:

1. **Nginx is the only public backend entry point.**
2. **Backend services are not publicly exposed.**
3. **Nginx routes requests but does not implement business logic.**
4. **Authentication is handled by Users & Identity.**
5. **Authorization is handled by the service owning the requested resource.**
6. **Service-to-service HTTP bypasses Nginx.**
7. **Message Broker traffic bypasses Nginx.**
8. **Vault is internal and is never exposed through Nginx.**
9. **Nginx may provide edge-level protections, but services remain responsible for business-level protections.**
10. **Every public API route has one owning service.**

---

# Future Evolution

Nginx is sufficient for the current architecture.

An API Gateway may be introduced later if requirements justify capabilities such as:

* centralized API composition
* advanced API authentication
* request transformation
* API-specific rate limiting
* API version management
* centralized policy enforcement
* external developer API management
* more complex routing

If an API Gateway is introduced, the architecture should explicitly redefine the relationship between:

```text
Client
   │
   ▼
Nginx
   │
   ▼
API Gateway
   │
   ▼
Services
```

Until then, the simpler architecture remains:

```text
Client
   │
   ▼
Nginx
   │
   ▼
Services
```

The current system intentionally uses the second model.

