# Tasted — ataai

**Role:** Tech Lead · Identity, upload, gateway, Connect  
**Comic avatar:** monkey (straw hat + vest)  
**Comic voice:** TL  
**Presentation:** 44 pages · chapters 1–7 + epilogue  
**Your job:** frame the five-step product loop in Chapter 4, deliver the technical explanation, defend the architecture in Q&A, and back up the service owners on auth, real-time, and deployment.

> **How to read this file:** quoted lines are spoken. `[Square brackets]` are stage directions and are **not** read aloud. One **Continue** fills the page while it animates; a second **Continue** turns it. The chapter pages before and after yours may be run by the host.

---

## 1. Your run of show

| Page | Chapter | What you do |
|---:|---|---|
| 6 | 02 · The kitchen | Optional technical interjection: the services are not connected |
| 15 | 04 · Breaking news | You are introduced as Tech Lead |
| 16 | 04 · Breaking news | The lab: stack and service boundaries |
| 17 | 04 · Breaking news | The interview: “Not an app. A loop.” |
| 18 | 04 · Breaking news | Frame Discover; PO explains the service |
| 19 | 04 · Breaking news | Frame Engage; mel-hamm explains Social |
| 20 | 04 · Breaking news | Frame Connect; you and mel-hamm explain chat |
| 21 | 04 · Breaking news | Frame Order; aamraouy explains Restaurant |
| 22 | 04 · Breaking news | Frame Health; motelti explains Healthcare |
| 23 | 04 · Breaking news | Hand over to the PM |
| 44 | Epilogue | Technical Q&A backup |

**You are the first answer on:** architecture, stack, deployment, security, auth, JWT, gateway, upload, presence, real-time, service boundaries, and module evidence.

---

## 2. Before you start

1. Know the one-sentence architecture: **one React SPA, six Django services, one PostgreSQL database per service, nginx at the edge, Docker Compose for deployment.**
2. Know the loop: **Discover → Engage → Connect → Order → Health → back to Discover.**
3. Know the boundary rule: **each service owns its data; services reference each other by UUID; Discovery is a derived read model; the frontend talks to one edge.**
4. Know the honest tradeoffs: polling instead of a broker, `.env` instead of Vault, nginx instead of a dedicated gateway, order request instead of checkout.
5. Test the demo before the talk. Your Q&A credibility depends on the app actually running.

**Controls**

| Action | Key |
|---|---|
| Next page | `Continue` / `Space` / `Enter` / `→` |
| Back | `Back` / `←` |
| Fill the page now | **Continue** once while it is animating |
| Turn the page | **Continue** again |
| Presenter cue | `C` |
| Page index | `P` |
| Demo video | click / `K` pause · `J` / `L` skip 10 s |

---

## 3. Optional interjection — Page 6

**Cue:** “Cut to Omar’s kitchen. The same dish. The same Friday. The same DM.”

**On screen:** Omar, Hind and Mehdi in the restaurant. Sara’s DM: “Are you on Glovo?” Mehdi: “Not yet.”

**TL (optional, only if the host leaves you a beat):**

> This is also an architecture problem. The post lives in Social. The menu item lives in Restaurant. The order would live in Restaurant. The message lives in Social. The customer identity lives in Identity. In a normal social app, those pieces are not connected. In Tasted, they are.

**If the host is moving fast, skip this line.** It is a setup, not a required beat. The full architecture explanation belongs on page 16.

---

## 4. Chapter 4 — Breaking News

### Page 15 · The five researchers

**Cue:** “Food News 24. The gazelle anchor introduces the team: one card each, PO, tech lead, PM and the two service devs.”

**On screen:** Ghita at the news desk. Five dossier cards. Your card: **ataai · Tech Lead · Identity, friends & presence, gateway.**

**Your role:** wave when named. Do not speak over the host’s introduction.

**Host’s line about you:**

> **ataai** is the Tech Lead and owns Identity, upload, and the edge.

**Action:** hold the wave, then let the host continue to page 16.

---

### Page 16 · Inside the lab

**Cue:** “File footage: the five of them cooking the solution. React, Django, Postgres, nginx, Docker, websockets go in; Tasted comes out.”

**On screen bubbles:**
- ataai: “Two cups of Django. A pinch of real-time.”
- yhossni: “And make it findable!”
- motelti: “Sprint ends Friday.”
- Caption: “THEY COOKED FOR MONTHS.”
- Cauldron label: “TASTED.”

**TL:**

> File footage: the lab.
>
> This is the stack, drawn as a cooking show. React, Django, Postgres, nginx, Docker, WebSockets. Two cups of Django, a pinch of real-time, and a lot of iteration.
>
> The recipe is the product: a feed you can eat from, chat with the kitchen, order in one tap, and know what is in the bowl.

**Host:**

> The lab is a metaphor, but the stack is real. One React single-page app, six Django services, PostgreSQL per service, nginx at the edge, Docker Compose for one-command deployment.

**TL:**

> The important part is not the list of technologies. It is the boundary. Each service owns its data, exposes a clear interface, and can be deployed independently. The frontend talks to one edge. The edge routes to the services. Identity issues a token that every service can validate.
>
> That is how five people can work on one product without stepping on each other.

**[Optional deep dive — architecture in one minute]**

> The browser only talks to nginx over HTTPS. nginx serves the React build and routes `/api/user`, `/api/restaurant`, `/api/social`, `/api/search`, `/api/healthcare`, and the WebSocket. Each business service owns its database. The services do not join across databases. They reference each other by UUID. Discovery keeps a derived search index that can be rebuilt from the source services. Upload keeps media on a shared volume. Docker Compose brings the whole stack up.
>
> The target architecture includes a message broker and Vault. The prototype uses polling for the search index and `.env` for secrets. We will be explicit about that tradeoff later.

**Action:** continue to page 17.

---

### Page 17 · The interview — “Not an app. A loop.”

**Cue:** “The tech lead (ataai, the monkey) takes the mic. From here, each page is one step of the loop: play it, then talk over the lab footage as long as you need.”

**On screen bubbles:**
- Ghita: “So what did you five actually build?”
- ataai: “Not an app. A loop.”
- Ghita: “A loop?”
- ataai: “Five steps. From scroll to table, and back again.”

**TL:**

> Ghita asks the obvious question: what did you actually build?
>
> The honest answer is: not an app. A loop.
>
> Five steps. From scroll to table, and back again. Discover, Engage, Connect, Order, Health. Each step is a service boundary and a product moment.

**Host:**

> The next five pages are those five steps. For each one, ataai sets the frame from the studio, and the owner of that step takes over from the lab.

**Action:** continue to page 18. Your job on the next pages is to **frame, not to steal the owner’s detail**.

---

### Page 18 · 1 · Discover

**Cue:** “ataai presents DISCOVER. Built by yhossni (PO): the discovery/search service and search UI. You search for a dish, not a restaurant name; results come with distance, likes and friends.”

**On screen:** You in the studio with the loop HUD. The lab panel: yhossni with a magnifier and search cards. The Tasted panel: Maya with the search phone. Bubble: “Search the dish, not the name.” Caption: “yhossni · PRODUCT OWNER · DISCOVERY SERVICE.”

**TL:**

> Step one: **Discover**.
>
> You do not look for a restaurant. You find a dish. The user searches “spicy ramen near me,” and the results are dish-first: the restaurant, the distance, the likes, the friends who liked it.

**PO:** yhossni takes over with the Discovery service, the derived index, and the result card.

**Your follow-up if needed:**

> The technical point is that Discovery is a read model. It is not a live join across every service database. That is what makes search fast and decoupled.

**Action:** hand to yhossni. Continue to page 19 after the Discover details.

---

### Page 19 · 2 · Engage

**Cue:** “ataai presents ENGAGE. Built by mel-hamm: the social service, feed, posts, likes and comments. Every post is a menu you can act on.”

**On screen:** You in the studio. Lab panel: mel-hamm with the post plates and comments. Tasted panel: Sara with hearts. Bubble: “Plated. Posted. Liked.” Caption: “mel-hamm · SOCIAL SERVICE · FEED, POSTS, LIKES, COMMENTS.”

**TL:**

> Step two: **Engage**.
>
> Every post is a menu. You like it, comment, save it for Friday. The engagement is not vanity; it is the signal that makes discovery social.

**SOCIAL:** mel-hamm takes over with the Social service, the post object, and optimistic likes/comments.

**Your follow-up if needed:**

> The boundary is deliberate: Social owns the post and the engagement. Restaurant owns the menu item. The post references both without owning either. That is why the same post can become an order without merging the services.

**Action:** hand to mel-hamm. Continue to page 20 after the Social details.

---

### Page 20 · 3 · Connect

**Cue:** “ataai presents CONNECT (his own part, with mel-hamm): real-time chat with the restaurant and friends, presence, and the gateway that routes it all.”

**On screen:** You in the studio. Lab panel: you and mel-hamm with the “WEBSOCKETS · LIVE” pipe. Tasted panel: Omar with the chat phone. Captions: “Gateway’s open!” “Messages flowing.” “ASK BEFORE YOU ORDER.”

**TL:**

> Step three: **Connect**.
>
> Ask the kitchen, ping your friends, see who is online. Live. This is the step that replaces the DM in the problem story.

**TL:**

> I own Identity and the edge, and I built Connect with mel-hamm. The chat is a WebSocket, handled by Django Channels. Messages are persisted in the social database. Presence is a heartbeat in the Users service. The edge upgrades the WebSocket connection and routes it to Social.
>
> The important part is that the conversation is attached to the same identity the rest of the app uses. There is no second login for chat. The token is validated by the service. The message is stored. The presence is separate.

**SOCIAL:**

> On the client, the chat is a single source of truth. Messages are not duplicated between the socket and the cache. Reconnection is handled; the history is persisted. If the socket drops, the user can still read the conversation.

**[Optional deep dive — real-time tradeoffs]**

> Real-time is not just “a socket.” It is a consistency problem. You have a server, a socket, a cache, and a database. If you are not careful, the same message appears twice or disappears on reconnect.
>
> We kept the message state in one place and treated the socket as a transport, not a second database. Presence is deliberately separate: it is a heartbeat, not a chat message. That keeps the chat history clean and the online indicator cheap.

**Action:** continue to page 21.

---

### Page 21 · 4 · Order

**Cue:** “ataai presents ORDER. Built by aamraouy: the restaurant service, menus, orders and business permissions. One tap and the ticket lands in the kitchen.”

**On screen:** You in the studio. Lab panel: aamraouy with the order pass and “Order up!” Tasted panel: Omar with the order phone and flying ticket. Caption: “FROM SCROLL TO TABLE.”

**TL:**

> Step four: **Order**.
>
> One tap, and the ticket lands in the kitchen.

**RESTAURANT:** aamraouy takes over with menus, orders, business permissions, and the order-request boundary.

**Your follow-up if needed:**

> The technical safeguard is server-side validation: the menu item must exist, it must belong to the restaurant, and the restaurant must be the one receiving the request. The client cannot be trusted to enforce that.

**Action:** hand to aamraouy. Continue to page 22 after the order details.

---

### Page 22 · 5 · Health

**Cue:** “ataai presents HEALTH. Built by motelti (PM): the healthcare service and health UI. Calories and macros for what you ordered, against your goals. Then you’re hungry again: back to Discover.”

**On screen:** You in the studio. Lab panel: motelti with the scale and tablet. Tasted panel: Karim with the health phone. Bubble: “520 kcal. Still on track.” Caption: “THEN YOU’RE HUNGRY AGAIN.”

**TL:**

> Step five: **Health**.
>
> Know what is in the bowl, and keep your goals. Then you’re hungry again: back to Discover.

**PM:** motelti takes over with the Healthcare service, the diary, the targets, and the public API.

**Your follow-up if needed:**

> Health is a separate service with its own database and its own API-key flow. It only needs the user identity. It does not need to own restaurant data or social data. That is the modular boundary in practice.

**Action:** hand to motelti. Continue to page 23 after the Health details.

---

### Page 23 · Stay with us

**Cue:** “No sign-off: the broadcast keeps going. The anchor teases the next segment, and the tech lead hands over to the PM.”

**On screen bubbles:**
- Ghita: “Stay with us. Next: how did five people actually pull this off?”
- ataai: “Don’t ask me. Ask our PM.”
- Nora: “Don’t change the channel.”
- Ali: “Ordered ramen. I’m staying.”
- Stamp: “STAY TUNED!”

**TL:**

> Don’t ask me. Ask our PM.

**Action:** hand the floor to motelti. The host continues to Chapter 5.

---

## 5. Chapter 5 and 6 — your supporting role

You are not the lead on pages 24–35. Stay off the mic unless the PM or the presenter asks you to confirm a technical point.

Useful one-liners if you are pulled in:

- **On the project split:** “Each service has one owner and one data model. The frontend is the shared surface.”
- **On the 90+ merges:** “Every merge touched a real service boundary, not a slide.”
- **On the demo:** “The demo is one journey across six services. If it looks seamless, that is the edge doing its job.”

---

## 6. Q&A ownership and answer bank

### Who answers what

| Topic | First answer | Backup |
|---|---|---|
| Architecture, stack, deployment | **ataai** | PO |
| Auth, JWT, gateway, upload, presence | **ataai** | SOCIAL |
| Search, indexing, Discovery service | PO | **ataai** |
| Social feed, posts, likes, comments | SOCIAL | **ataai** |
| Messaging, WebSockets, reconnection | SOCIAL | **ataai** |
| Restaurants, menus, orders, permissions | RESTAURANT | **ataai** |
| Health, public API, API keys | PM | **ataai** |
| Module claim and evidence | **ataai coordinates** | Owners |

### Likely questions

**“What is the architecture?”**

> One React single-page app. Six Django services: Identity, Social, Discovery, Restaurant, Healthcare, and the edge. One PostgreSQL database per service. nginx at the edge. Docker Compose for local and deployment. The browser only talks to nginx over HTTPS; nginx routes to the services and upgrades the WebSocket.

**“Why microservices?”**

> Parallel work and clear ownership. Five people can own five bounded contexts without sharing a database. The tradeoff is operational complexity; Docker Compose and one edge keep it reproducible. We are not claiming this is the final scale architecture; it is the right architecture for a five-person prototype.

**“Why nginx instead of an API gateway?”**

> The prototype needs TLS, routing, rate limiting, static and media serving, and WebSocket upgrade. nginx does all of that with one component. A dedicated gateway is a future decision if routing and auth complexity grow.

**“How does authentication work?”**

> Identity issues a JWT access token and a refresh token. The edge routes the request; each service validates the token. The access token is short-lived; the client refreshes and retries. There is no second login for chat or health. The token carries the user identity and the role.

**“How do you protect user data?”**

> Hashed passwords, JWT access and refresh tokens, HTTPS at the edge, per-IP rate limiting, API keys for external endpoints, and service-level permissions. The admin surface is not exposed in the prototype; moderation is an MVP concern.

**“Why polling instead of a message broker?”**

> Polling is simpler and sufficient for the prototype. A broker is the next step when scale and event volume justify the operational cost. The Discovery index is derived, so eventual consistency is acceptable.

**“How does search stay up to date?”**

> Discovery maintains a derived index of users, posts, and menu items. A sync worker keeps it current. If the index is lost, it can be rebuilt from the source services. That is the difference between a read model and a second source of truth.

**“How does upload work?”**

> The browser sends the file to the upload service through the edge. The service validates the file and stores it on the shared media volume. The post stores the media reference, not the bytes. The same volume is served by nginx.

**“How does presence work?”**

> Presence is a heartbeat in the Users service, separate from chat. The socket carries messages; the heartbeat carries “online.” That keeps the chat history clean and the online indicator cheap.

**“What happens if the socket drops?”**

> The client reconnects and reloads the conversation from the persisted history. The socket is transport, not a second database. Messages are stored once in the social database.

**“What was the hardest technical problem?”**

> The handoff between services. Identity across six services, a search index that can be rebuilt, and real-time chat that does not duplicate messages. The answers are shared JWT, a derived Discovery index, and one source of truth for messages.

**“What is deferred technically?”**

> A message broker, Vault, a dedicated gateway, notifications, moderation, and richer restaurant management. The prototype proves the loop; the MVP proves the operation.

**“Where is the evidence for the module claim?”**

> The demo is the evidence: one journey across Identity, Social, Discovery, Restaurant, Healthcare, and the edge. Each owner can open their service boundary and show the flow. I coordinate the technical evidence; the owners answer for their module.

**“What would you do with more time?”**

> Replace polling with a broker, move secrets to Vault, add order-status notifications, and harden moderation and restaurant management. The loop is already proven end to end.

---

## 7. Hand-off phrases

- To yhossni: “The product framing is yhossni’s — yhossni?”
- To mel-hamm: “The Social and real-time client detail is mel-hamm’s — mel-hamm?”
- To aamraouy: “The restaurant boundary and the demo are aamraouy’s — aamraouy?”
- To motelti: “The process and Health are motelti’s — motelti?”
- To close: “The architecture is the loop: each step owns its data, and the edge connects them.”

---

## 8. Final line if you close the technical section

> The stack is not the story. The boundary is the story. Each service owns one part of the loop, and the loop is what the user feels.
