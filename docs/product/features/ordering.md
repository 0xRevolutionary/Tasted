# Ordering

> **Category:** Commerce
>
> **Status:** Planned
>
> **Owner:** Product Team

---

# Purpose

The Ordering feature enables users to express their intent to purchase a menu item directly from the platform.

Rather than handling payments, delivery logistics, or fulfillment, the platform acts as a bridge between customers and restaurants by collecting order information and forwarding it to the restaurant.

This lightweight approach validates the commerce experience while keeping operational complexity outside the platform.

---

# Goals

- Allow users to order menu items they discover.
- Minimize friction between discovery and purchase.
- Allow restaurants to receive order requests.
- Avoid managing payments and delivery during the MVP.

---

# Order Sources

An order may be initiated from any feature that references a Menu Item.

Examples include:

- Restaurant Page
- Menu Item Page
- Review
- Collection
- Restaurant Post
- Home Feed

The ordering flow is always tied to the selected Menu Item.

---

# User Flow

## Place Order

1. User selects a Menu Item.
2. User clicks **Order**.
3. User provides:
   - Delivery Address
   - Phone Number
   - Quantity
   - Additional Notes (Optional)
4. User confirms the request.
5. The platform creates an Order Request.
6. The restaurant is notified.
7. The user receives confirmation.

---

# Order Request

Each order request contains:

- Order ID
- User
- Restaurant
- Menu Item
- Quantity
- Delivery Address
- Phone Number
- Notes
- Created At
- Current Status

---

# Order Status

Possible states include:

- Pending
- Sent to Restaurant
- Accepted *(Future)*
- Rejected *(Future)*
- Completed
- Cancelled

During the MVP, restaurants may manage fulfillment outside the platform.

---

# Restaurant Experience

Restaurants receive incoming order requests.

Depending on implementation, notifications may be delivered through:

- In-App Messaging
- Email

Restaurants are responsible for:

- Contacting the customer if necessary.
- Preparing the order.
- Managing delivery or pickup.
- Handling payment externally.

---

# User Experience

Users can:

- Place an order request.
- View previous order requests.
- View the current request status.

Future:

- Cancel pending requests.
- Reorder previous meals.

---

# Business Rules

## Authentication

Only authenticated users may place orders.

---

## Availability

Only available Menu Items may be ordered.

Unavailable or archived items cannot be ordered.

---

## Restaurant Approval

Only approved restaurants may receive order requests.

---

## Order Integrity

Every order request references exactly:

- One User
- One Restaurant
- One Menu Item

---

## Persistence

Every submitted order request is stored by the platform.

This allows users and restaurants to maintain a history of interactions even if communication occurs outside the platform.

---

# Permissions

Users can:

- Place order requests.
- View their own order history.

Restaurant Accounts can:

- View incoming requests.
- Manage request status.
- Contact customers.

Administrators can:

- View all order requests.
- Resolve disputes.
- Moderate abuse.

---

# Related Domains

- Users
- Restaurants
- Menu Items

---

# Related Features

- Messaging
- Notifications
- Discovery
- Reviews

---

# Out of Scope

This document does not define:

- Online payments.
- Delivery tracking.
- Driver management.
- Refunds.
- Coupons.
- Taxes.
- Shopping carts.
- Multi-item checkout.

These capabilities may be introduced in future iterations.

---

# Future Enhancements

- Online Payments
- Shopping Cart
- Multiple Menu Items per Order
- Delivery Tracking
- Restaurant Order Dashboard
- Estimated Preparation Time
- Scheduled Orders
- Order Notifications
- Digital Receipts
- Loyalty Rewards
