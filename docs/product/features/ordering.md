# Ordering

> **Category:** Commerce
>
> **Status:** MVP
>
> **Owner:** Product Team

---

# Purpose

The Ordering feature allows Food Lovers to submit **Order Requests** for Menu Items directly from the platform.

The platform acts as a bridge between Food Lovers and Food Businesses.

It collects the information required to communicate the request and forwards it to the restaurant. The restaurant then handles payment, preparation, fulfillment, delivery, and completion outside the platform.

The platform does **not** manage the actual order lifecycle.

---

# Goals

* Allow users to request Menu Items they discover.
* Minimize the distance between food discovery and ordering.
* Provide restaurants with incoming order requests.
* Keep the commerce experience lightweight.
* Avoid payment and fulfillment complexity.

---

# Order Request Sources

An Order Request can be initiated wherever an orderable Menu Item is exposed.

Examples include:

* Restaurant Page
* Menu Item Page
* Business Post
* Home Feed
* Discovery Results

Food Lover Posts may also reference Menu Items, but the availability of ordering from them depends on whether the referenced item is currently orderable.

The request is always associated with a specific Menu Item and Restaurant.

---

# Order Request Flow

## Submit Order Request

1. Food Lover selects an orderable Menu Item.
2. Food Lover selects **Order**.
3. The platform presents the required request information.
4. Food Lover provides the necessary details.
5. Food Lover confirms the request.
6. The platform creates an Order Request.
7. The request is forwarded to the Food Business.
8. The Food Lover receives confirmation that the request was submitted.

The request represents **intent to order**, not a confirmed order.

---

# Order Request

An Order Request contains the information required for the restaurant to process the request.

Possible information includes:

* Order Request ID
* User ID
* Restaurant ID
* Menu Item ID
* Quantity
* Contact Information
* Delivery or Pickup Information, if required
* Additional Notes
* Created At

The exact request fields may evolve based on restaurant requirements.

---

# Request Lifecycle

The platform only guarantees the lifecycle necessary to submit and record a request.

### Platform States

* **Submitted**
* **Forwarded**

After the request has been forwarded, the restaurant handles the actual ordering process outside the platform.

The platform does not currently manage:

* Accepted
* Rejected
* Preparing
* Ready
* Out for Delivery
* Completed
* Cancelled

These states belong to the restaurant's external ordering and fulfillment process.

---

# Restaurant Experience

Food Businesses receive incoming Order Requests for their Menu Items.

The restaurant is responsible for handling the request after it has been received.

This may include:

* Contacting the Food Lover
* Confirming availability
* Confirming the final order
* Collecting payment
* Preparing the food
* Arranging pickup or delivery
* Completing the order

These operations happen outside the platform.

The restaurant may communicate with the Food Lover through the platform's Messaging feature when appropriate.

---

# User Experience

Food Lovers can:

* Initiate an Order Request.
* Provide the required request information.
* Submit the request.
* Receive confirmation that the request was submitted.

Future:

* View submitted requests.
* Withdraw a request before restaurant processing.
* Reorder previously requested items.
* Receive restaurant responses through the platform.

---

# Business Rules

## Authentication

Only authenticated Food Lovers may submit Order Requests.

---

## Menu Item Availability

Only orderable Menu Items may be requested.

Unavailable, archived, or otherwise non-orderable Menu Items cannot receive new requests.

---

## Restaurant Availability

Only approved and active restaurants may receive Order Requests.

---

## Restaurant Ownership

A Menu Item must belong to the Restaurant associated with the Order Request.

---

## Order Integrity

Every Order Request references exactly:

* One Food Lover
* One Restaurant
* One Menu Item

A request may contain a quantity greater than one where supported by the Menu Item.

---

## Request Persistence

Submitted Order Requests are persisted by the platform.

Persistence provides a record of the request and allows the platform to support future features such as request history or restaurant responses.

Persistence does **not** imply that the platform owns the actual order lifecycle.

---

## No Payment Processing

The platform does not process payments.

Any payment arrangement is handled directly between the Food Lover and the Food Business.

---

## No Fulfillment Management

The platform does not manage:

* Food preparation
* Delivery
* Pickup
* Fulfillment
* Completion

These responsibilities belong to the Food Business.

---

# Permissions

### Food Lovers

Can:

* Submit Order Requests.
* View confirmation of submitted requests.

### Food Businesses

Can:

* Receive Order Requests for their Menu Items.
* View request information.
* Contact Food Lovers when necessary.

### Administrators

Can:

* View Order Requests when required for platform administration.
* Investigate abuse or disputes related to Order Requests.

Administrators do not manage restaurant fulfillment.

---

# Related Domains

* Users
* Restaurants
* Menu Items

---

# Related Features

* Discovery
* Search
* Restaurant Management
* Messaging
* Notifications
* Posts

---

# Out of Scope

The Ordering feature does not currently provide:

* Online payments
* Shopping carts
* Multi-item checkout
* Delivery tracking
* Driver management
* Restaurant fulfillment management
* Order status tracking
* Refunds
* Coupons
* Taxes
* Digital receipts
* In-app order completion
* Full order lifecycle management

These capabilities may be introduced if the platform later evolves into a full commerce system.

---

# Future Enhancements

If ordering becomes a larger part of the product, the feature may evolve to support:

* Shopping Cart
* Multiple Menu Items per Order
* Online Payments
* Order Confirmation
* Order Status
* Order History
* Cancellation
* Refunds
* Delivery Tracking
* Scheduled Orders
* Digital Receipts
* Loyalty Rewards

At that point, **Orders may become a standalone business domain** rather than remaining a feature.

Until then, an Order Request is a persisted entity owned by the Ordering feature, while the actual order lifecycle remains outside the platform.

