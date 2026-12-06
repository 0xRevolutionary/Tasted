# Tasted — aamraouy

**Role:** Restaurant service · menus, orders, business permissions  
**Comic avatar:** squirrel  
**Comic voice:** RESTAURANT  
**Presentation:** 44 pages · chapters 1–7 + epilogue  
**Your job:** explain the order-request boundary in Chapter 4, narrate the 2:29 app demo in Chapter 6, and defend restaurants, menus, orders, permissions, and the demo in Q&A.

> **How to read this file:** quoted lines are spoken. `[Square brackets]` are stage directions and are **not** read aloud. One **Continue** fills the page while it animates; a second **Continue** turns it.

---

## 1. Your run of show

| Page | Chapter | What you do |
|---:|---|---|
| 15 | 04 · Breaking news | You are introduced as Restaurant owner |
| 21 | 04 · Breaking news | 4 · Order — menus, order request, permissions |
| 32 | 06 · The demo | Chapter card — host introduces the demo |
| 33 | 06 · The demo | “Right now. It’s on my desktop.” |
| 34 | 06 · The demo | Narrate the full 2:29 walkthrough |
| 35 | 06 · The demo | “Discover, engage, connect, order. One loop.” |
| 44 | Epilogue | Q&A backup |

**You are the first answer on:** restaurants, menus, order requests, business permissions, the demo, and the demo fallback.

---

## 2. Before you start

1. Know the boundary: **Tasted creates an order request. The restaurant handles payment, preparation, fulfillment, and delivery.**
2. Know the validation rule: **the menu item must exist, belong to the restaurant, and the restaurant must be the one receiving the request.**
3. Know the demo map:
   - **0:00** Sign in
   - **0:09** Feed
   - **0:38** Search
   - **0:53** Restaurants
   - **0:59** Order
   - **1:15** My Orders
   - **1:28** Post
   - **1:53** Chat
   - **2:10** Health
   - **2:20** Back to feed
4. Know the video controls: click or `K` to pause; `J` / `L` skip 10 seconds; click a chip to jump.
5. Have a fallback ready. If the video fails, describe the same journey and move to the data; do not debug in front of the jury.

**Controls**

| Action | Key |
|---|---|
| Next page | `Continue` / `Space` / `Enter` / `→` |
| Back | `Back` / `←` |
| Fill the page now | **Continue** once while it is animating |
| Turn the page | **Continue** again |
| Presenter cue | `C` |
| Page index | `P` |
| Pause / resume demo | click video or `K` |
| Skip 10 s | `J` back · `L` forward |

---

## 3. Chapter 4 — the Restaurant page

### Page 15 · The five researchers

**Cue:** “Food News 24. The gazelle anchor introduces the team: one card each, PO, tech lead, PM and the two service devs.”

**On screen:** Ghita at the news desk. Five dossier cards. Your card: **aamraouy · Restaurant service · menus, orders, business permissions.**

**Your role:** wave when named. Do not speak over the host.

**Host’s line about you:**

> **aamraouy** owns Restaurant: menus, orders, and business permissions.

**Action:** hold the wave, then let the host continue to page 16.

---

### Page 21 · 4 · Order

**Cue:** “ataai presents ORDER. Built by aamraouy: the restaurant service, menus, orders and business permissions. One tap and the ticket lands in the kitchen.”

**On screen:** ataai in the studio. Lab panel: you with the order pass and “Order up!” Tasted panel: Omar with the order phone and flying ticket. Caption: “FROM SCROLL TO TABLE.”

**TL:**

> Step four: **Order**.
>
> One tap, and the ticket lands in the kitchen.

**RESTAURANT:**

> I own Restaurant: menus, orders, and business permissions.
>
> The order is an **order request**, not a checkout. The user selects a menu item, the service validates that the item belongs to the restaurant, and creates the request. The business sees it in a queue. Payment and fulfillment stay with the restaurant, outside Tasted.
>
> That boundary is important. We are not pretending to be a delivery company. We are closing the handoff between content and the restaurant’s existing operation.

**[Optional deep dive — order validation and permissions]**

> The order request has to be validated on the server. The menu item must exist, it must belong to the restaurant, the restaurant must be the one receiving the request, and the user must be a food lover. The business can mark the request done; the customer sees the order in their list.
>
> The permissions are not cosmetic. They are the difference between a demo and a product. A food business should not be able to place a customer order. A customer should not be able to see another customer’s requests. The service enforces those rules.

**Action:** hand back to ataai. Continue to page 22 after the order details.

---

## 4. Chapter 6 — The Demo

### Page 32 · Chapter 6 title card — “The Demo”

**Cue:** “Title card. Chapter 06: the recorded walkthrough of the real app.”

**On screen:** Chapter card. Squirrel at a desktop. Teaser: “No slides. Just the app.”

**Host:**

> Chapter six: **The Demo**.
>
> No slides. No mockups. Just the app, recorded on the real stack.

**Action:** let the host finish, then take the mic on page 33.

---

### Page 33 · Show us

**Cue:** “The anchor asks for the real thing. aamraouy (the squirrel) wakes their desktop. Press Continue and the camera dives into the screen.”

**On screen bubbles:**
- Ghita: “Enough talk. Can we see the real app?”
- aamraouy: “Right now. It’s on my desktop.”
- Ghita: “No slides? No mockups?”
- aamraouy: “Just the app, start to finish.”

**RESTAURANT:**

> Ghita asks for the real thing. I say: right now, it’s on my desktop. No slides. No mockups. Just the app, start to finish.
>
> The walkthrough is two minutes and twenty-nine seconds. It is silent, so I will talk over it. You can pause with `K`, skip with `J` and `L`, or click a chapter chip.

**Host:**

> One click later, the camera dives into the screen.

**Action:** press **Continue**. Let the zoom happen, then start narrating as the video plays.

---

### Page 34 · The app, live — 2:29 walkthrough

**Cue:** “The walkthrough plays (2:29). Talk over it: sign in, feed (follow, like, comment), search, restaurants, order from a menu, my orders, create a post, chat, health, then the new post in the feed. Click the video or press K to pause; J / L skip 10 s back or forward. Continue when you’re done.”

**On screen:** The recorded app walkthrough. Silent. Chapters: Sign in, Feed, Search, Restaurants, Order, My orders, Post, Chat, Health, Back to feed. The squirrel in the webcam corner.

**RESTAURANT (narrating over the video):**

#### 0:00 — Sign in

> This is the real app, on the real stack.
>
> Maya signs in. Email and password, JWT access and refresh, route guard. If she reloads, the session survives. If the access token expires, the client refreshes and retries.
>
> The account is a food lover. The role matters: a food business sees a different surface.

#### 0:09 — Feed

> This is the feed. The ramen post is from Atlas Ramen House. Maya can follow, like, comment, and—most importantly—order from the post.
>
> The feed is chronological in the prototype. The post is the unit: photo, caption, restaurant, menu item, rating, likes, comments. Every card has an action.

#### 0:38 — Search

> Search. She types “ramen.” The results come from the Discovery index, not from a live join across service databases.
>
> She can switch between users, posts, and menu items. She can sort and paginate. The URL keeps the state, so the search is shareable and reloadable.
>
> The result is dish-first: Spicy Miso Ramen, Atlas Ramen House, price. That is the difference between a menu and a discovery surface.

#### 0:53 — Restaurants

> The restaurant list. Atlas Ramen House, Tasted Bistro, Casablanca Sweets.
>
> A restaurant profile shows the menu, the posts, and the business identity. The restaurant owns the menu; the feed owns the content; the order owns the request.

#### 0:59 — Order

> Maya orders the Spicy Miso Ramen. The request is validated against the menu item and the restaurant. It lands in the business queue.
>
> This is an order request, not a checkout. Payment and fulfillment stay with the restaurant. The product closes the handoff; it does not pretend to be the delivery company.

#### 1:15 — My orders

> My Orders. The customer sees the request and its status. The restaurant sees the same request from the business side, with the customer’s username and the item.
>
> The same object, two views. That is the two-sided market in one screen.

#### 1:28 — Post

> Maya creates a post. Photo, caption, rating, restaurant, menu item. The upload is validated on the client and the server. The post appears in the feed.
>
> This is the content engine. The user is not just consuming; they are producing the next discovery.

#### 1:53 — Chat

> Chat. Maya messages Omar. Omar is online. The message is delivered over the WebSocket, persisted in the social database, and shown in the conversation.
>
> Presence is a heartbeat, separate from the chat. The conversation is attached to the same identity as the feed and the order.

#### 2:10 — Health

> Health. Maya logs the ramen. Calories, macros, progress. The health service is a separate service with its own data.
>
> It is the after-meal extension: the loop continues after the order.

#### 2:20 — Back to feed

> Back to the feed. The new post is now content for the next discovery. The loop closes and starts again.

**RESTAURANT:**

> That is the loop in one take. Sign in, discover, engage, connect, order, track, and back to discovery. The app is not a collection of screens; it is one journey.

**[Optional deep dive — technical walkthrough per segment]**

> If the jury wants the technical version, here is the mapping. Sign in: Identity service, SimpleJWT, refresh-and-retry in Axios. Feed: Social service, paginated posts, likes and comments, optimistic client updates. Search: Discovery service, derived index, type filter, ordering, pagination. Restaurants: Restaurant service, public menu, business ownership. Order: Restaurant service, menu-item validation, order request, business queue. Post: Social service, upload service, media storage, client/server validation. Chat: Django Channels, WebSocket, persisted messages, presence heartbeat. Health: Healthcare service, private data, public API key.
>
> The point is not the list. The point is that each step has one owner, one service, and one boundary. That is why the demo can move from screen to screen without the architecture leaking.

**Action:** when the video ends, continue to page 35.

---

### Page 35 · Up next

**Cue:** “Back in the studio. The loop in one sentence: discover, engage, connect, order. Then hand over to the data: does anyone actually want this?”

**On screen bubbles:**
- Ghita: “From a post to an order, in one app.”
- aamraouy: “Discover, engage, connect, order. One loop.”
- Ghita: “Pretty. But does anyone actually want it?”
- aamraouy: “We asked. Our data’s next.”
- Imane: “I can order from the post?”
- Ali: “Signing up. Now.”

**RESTAURANT:**

> Discover, engage, connect, order. One loop.
>
> We asked. Our data’s next.

**Host:**

> The demo ends with the line that matters: from a post to an order, in one app.
>
> Then Ghita asks the question every jury should ask: pretty, but does anyone actually want it?
>
> The answer is the survey. That is the next chapter.

**Action:** hand back to the host. Continue to Chapter 7.

---

## 5. Optional character voice — Chapter 2

If the host asks you to voice **Omar** in the problem story, keep it light. These are the lines:

| Page | Omar’s line |
|---:|---|
| 6 | “Post it.” |
| 7 | “Two orders.” / “We made people hungry.” |
| 8 | “We made people hungry. We didn’t make it easy to eat.” / “sigh…” |

The host normally narrates these pages. Do not take the voice unless it is agreed in rehearsal.

---

## 6. Q&A ownership and answer bank

### Who answers what

| Topic | First answer | Backup |
|---|---|---|
| Restaurants, menus, orders, permissions | **aamraouy** | TL |
| Demo walkthrough and demo fallback | **aamraouy** | TL |
| Payments and delivery | **aamraouy** | PO |
| Architecture, auth, gateway | TL | **aamraouy** |
| Product vision and scope | PO | **aamraouy** |
| Survey data | SOCIAL | **aamraouy** |
| Pricing and business model | PO | PM |

### Likely questions

**“Why is it an order request and not a checkout?”**

> Because we are not pretending to be a delivery company. Tasted closes the handoff between content and the restaurant’s existing operation. The restaurant keeps payment, preparation, fulfillment, and delivery. The request gives the restaurant a queue and a customer reference without rebuilding the delivery stack.

**“What stops a restaurant from receiving a fake order?”**

> The request is validated on the server: the menu item must exist, it must belong to the restaurant, the restaurant must be the one receiving the request, and the user must be a food lover. The client cannot fake the relationship.

**“Can a food business place a customer order?”**

> No. The role and the permissions are enforced server-side. A food business sees the business surface; a food lover sees the customer surface. The service checks the role, not just the button.

**“Can a customer see another customer’s orders?”**

> No. The order list is scoped to the authenticated user. The restaurant sees its own incoming requests with the customer’s username and the item. The service enforces the scope.

**“How does the restaurant see the order?”**

> It lands in the business queue. The restaurant sees the request, the customer, and the item. It can mark the request done. The customer sees the same object from the customer side. One object, two views.

**“What about payment and delivery?”**

> Out of scope. The restaurant handles payment, preparation, fulfillment, and delivery. Tasted creates the order request. The product is the bridge from content to the restaurant’s operation, not a replacement for the delivery stack.

**“Why no menu management?”**

> Menu management is deferred to MVP. The prototype has a public menu and a business identity. The order request is the part that proves the loop. Restaurant detail and menu editing are the next operational layer.

**“What is deferred on the restaurant side?”**

> Menu management, order-status notifications, richer business reporting, and moderation. The prototype proves the request path; the MVP proves the operation.

**“Why did you choose the Restaurant service for the demo?”**

> Because the order is the moment the loop becomes real. A feed can be a demo; a chat can be a demo; an order request that lands in a business queue is the product. The demo follows the whole journey, but the order is the proof.

**“What if the video fails?”**

> I describe the same loop: sign in, discover a dish in the feed, search, open the restaurant, place an order request, see it in My Orders, post the next dish, chat with the kitchen, log the meal in Health, and come back to the feed. Then we move to the data. The video is evidence, not the only evidence.

**“Is the demo staged?”**

> It is a recorded walkthrough on the real stack. The data is seeded so the journey is repeatable, but the services, the auth, the search index, the order request, the chat, and the health flow are the real implementation. The point is the journey across the boundaries, not a scripted animation.

**“What is the evidence for the module claim?”**

> The demo is the evidence: one journey across Identity, Social, Discovery, Restaurant, Healthcare, and the edge. I can show the order request, the business queue, and the customer view. ataai coordinates the technical evidence across the modules.

**“How do you make money?”**

> That is a PO question, and the honest answer is that we do not have a pricing conclusion. The survey shows restaurants are interested but split: some prefer a small commission, some a subscription, some are not interested. The next step is a pilot, not a pricing slide.

**“What would you do with more time?”**

> Add order-status notifications, restaurant menu management, and a small restaurant pilot. The loop is proven; the next stage is operational trust.

---

## 7. Hand-off phrases

- To ataai: “The architecture and auth detail are ataai’s — ataai?”
- To yhossni: “The product scope and pricing question are yhossni’s — yhossni?”
- To mel-hamm: “The social and survey detail are mel-hamm’s — mel-hamm?”
- To motelti: “The process and Health are motelti’s — motelti?”
- To close: “The order request is the proof: the post becomes a ticket, and the ticket lands in the kitchen.”

---

## 8. Final line if you close the demo

> The app is not a collection of screens. It is one journey: sign in, discover, engage, connect, order, track, and come back to the feed.
