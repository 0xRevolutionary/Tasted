# Tasted — motelti

**Role:** Project Manager · Healthcare and the health UI  
**Comic avatar:** leopard (baggy casual)  
**Comic voice:** PM  
**Presentation:** 44 pages · chapters 1–7 + epilogue  
**Your job:** own Chapter 5 (“Behind the Scenes”), explain how five people ran the project, deliver the Health service in Chapter 4, and defend process, milestones, team roles, and Health in Q&A.

> **How to read this file:** quoted lines are spoken. `[Square brackets]` are stage directions and are **not** read aloud. One **Continue** fills the page while it animates; a second **Continue** turns it.

---

## 1. Your run of show

| Page | Chapter | What you do |
|---:|---|---|
| 15 | 04 · Breaking news | You are introduced as PM and Health owner |
| 22 | 04 · Breaking news | PM: Health service |
| 24 | 05 · Behind the scenes | Chapter card — host introduces you |
| 25 | 05 · Behind the scenes | PM interview: “A plan. And a lot of Discord.” |
| 26 | 05 · Behind the scenes | 1 · Split |
| 27 | 05 · Behind the scenes | 2 · Rhythm |
| 28 | 05 · Behind the scenes | 3 · Review |
| 29 | 05 · Behind the scenes | 4 · Milestones |
| 30 | 05 · Behind the scenes | 5 · Freeze |
| 31 | 05 · Behind the scenes | “90+ merges from all five of us.” |
| 41 | 07 · The data | PM follow-up on the business side |

**You are the first answer on:** team roles, process, meetings, milestones, deadlines, Health, public API, and API keys.

---

## 2. Before you start

1. Know the five moves: **Split → Rhythm → Review → Milestones → Freeze.**
2. Know the ownership map cold:
   - **yhossni** — Product Owner · Discovery and search.
   - **ataai** — Tech Lead · Identity, upload, edge.
   - **motelti** — PM · Healthcare and health UI.
   - **mel-hamm** — Social · feed, posts, likes, comments, chat.
   - **aamraouy** — Restaurant · menus, orders, permissions.
3. Know the rhythm: weekly sync, daily Discord, same-day blocker triage, demo checkpoints.
4. Know the evidence: 90+ merge commits from all five members; one clean-stack test before submission.
5. Keep the chapter moving. The PM segment is seven pages; do not let one page become a second interview.

**Controls**

| Action | Key |
|---|---|
| Next page | `Continue` / `Space` / `Enter` / `→` |
| Back | `Back` / `←` |
| Fill the page now | **Continue** once while it is animating |
| Turn the page | **Continue** again |
| Presenter cue | `C` |
| Page index | `P` |

---

## 3. Chapter 4 — your Health page

### Page 15 · The five researchers

**Cue:** “Food News 24. The gazelle anchor introduces the team: one card each, PO, tech lead, PM and the two service devs.”

**On screen:** Ghita at the news desk. Five dossier cards. Your card: **motelti · Project Manager · Health.**

**Your role:** wave when named. Do not speak over the host.

**Host’s line about you:**

> **motelti** is the Project Manager and owns Healthcare and the health UI.

**Action:** hold the wave, then let the host continue to page 16.

---

### Page 22 · 5 · Health

**Cue:** “ataai presents HEALTH. Built by motelti (PM): the healthcare service and health UI. Calories and macros for what you ordered, against your goals. Then you’re hungry again: back to Discover.”

**On screen:** ataai in the studio. Lab panel: you with the scale and tablet. Tasted panel: Karim with the health phone. Bubble: “520 kcal. Still on track.” Caption: “THEN YOU’RE HUNGRY AGAIN.”

**PM:**

> I own Healthcare. The service stores a health profile, nutrition targets, a food diary, weight entries, and progress. The dashboard shows calories and macros against the user’s goals.
>
> Health is the after-meal extension. It is not a core step of the ordering loop, but it is part of the relationship. The user can log the ramen they ordered, see the impact, and come back to the feed for the next meal.
>
> The same data is available through a public API with an API key. We will show the API in the technical appendix if you want it; it is also documented at `/api-docs`.

**[Optional deep dive — why health belongs]**

> Health is not the reason people open Tasted. It is the reason they come back after the meal. The loop is discover, engage, connect, order; health is the after-meal memory. It turns a single order into a history.
>
> It also demonstrates the modular architecture: Healthcare is a separate service with its own database and its own API key flow. It does not need to own the restaurant data or the social data. It just needs the user identity.

**Action:** hand back to ataai. Continue to page 23 after the Health details.

---

## 4. Chapter 5 — Behind the Scenes

### Page 24 · Chapter 5 title card — “Behind the Scenes”

**Cue:** “Title card. Chapter 05: the PM on how the team worked.”

**On screen:** Chapter card. PM as leopard. Teaser: “How five people pulled it off.”

**Host:**

> Chapter five: **Behind the Scenes**.
>
> The PM takes the mic. The question is no longer “what did you build?” It is “how did five people build it without losing the plot?”

**Action:** let the host finish, then take the mic on page 25.

---

### Page 25 · The PM interview

**Cue:** “motelti (PM) takes the mic. From here, each page is one part of how we ran the project: play it, then talk over the footage as long as you need.”

**On screen bubbles:**
- Ghita: “Five people, six services, one deadline. How?”
- motelti: “A plan. And a lot of Discord.”
- Ghita: “Walk us through it.”
- motelti: “Five moves. Like the product, it loops.”

**PM:**

> Ghita asks the question every jury asks: five people, six services, one deadline. How?
>
> The honest answer is: a plan, and a lot of Discord.
>
> We ran the project like the product: five moves that loop. Split, Rhythm, Review, Milestones, Freeze.

**Host:**

> The next five pages are those moves. The PM explains each one from the studio; the lab footage shows what it looked like in practice.

**Action:** continue to page 26.

---

### Page 26 · 1 · Split

**Cue:** “motelti presents SPLIT (deck: ‘Five people, one loop’). We split by bounded context, not by layer. Each person owns a service and a flow; the frontend was shared. Clear ownership, fewer handoffs.”

**On screen:** PM in the studio. Lab panel: split pie. Dossier: five team members with owner tags. Bubbles: “Five slices. Five owners.” Caption: “SERVICES SPLIT FIVE WAYS. FRONTEND SHARED.”

**PM:**

> Step one: **Split**.
>
> We split by bounded context, not by layer. One owner per flow.
>
> **yhossni** owns Discovery and search. **ataai** owns Identity, upload, and the edge. **motelti** owns Healthcare and the health UI. **mel-hamm** owns Social: feed, posts, likes, comments, chat. **aamraouy** owns Restaurant: menus, orders, and permissions.
>
> The frontend was shared. That is the one deliberate exception. A feed card, a profile, a search result, and an order row all use the same design system, so the product feels like one app even though the backend is six services.

**[Optional deep dive — why not split by layer]**

> If we had split by layer—frontend, backend, database, QA—every person would have touched every feature, and every feature would have needed everyone. That is a recipe for merge conflicts and unclear ownership.
>
> Splitting by bounded context gave each person a domain: one service, one data model, one API, one flow. The frontend was the shared surface where those flows meet. That is also why the comic uses one owner per loop step.

**Action:** continue to page 27.

---

### Page 27 · 2 · Rhythm

**Cue:** “motelti presents RHYTHM (deck: ‘Meetings, milestones, deadlines’). A weekly sync for progress and blockers, Discord every day, blockers triaged the same day, demo checkpoints along the way.”

**On screen:** PM in the studio. Lab panel: week board. Tasted panel: team chat. Bubble: “Blocked? Fixed by Wednesday.” Caption: “WEEKLY SYNC · DAILY CHECK-INS · BLOCKER TRIAGE.”

**PM:**

> Step two: **Rhythm**.
>
> A weekly sync for progress and blockers. Discord every day. Blockers triaged the same day. Demo checkpoints along the way.
>
> The rhythm is boring on purpose. A long group project does not fail because of one big mistake; it fails because small blockers sit for a week. We tried to make the small blockers visible early.

**[Optional deep dive — the meeting shape]**

> The weekly sync had three questions: what moved, what is blocked, what are we demoing next? The daily Discord was for the small stuff: a failing container, a contract mismatch, a UI regression. The demo checkpoint was the forcing function: if it is not demoable, it is not done.
>
> The PM’s job was not to write the most code. It was to keep the loop moving.

**Action:** continue to page 28.

---

### Page 28 · 3 · Review

**Cue:** “motelti presents REVIEW (deck: ‘How we worked’). Every feature on a branch, one peer review before merge, integration tested on main. Tools: GitHub issues and PRs, Discord, a shared backlog, demo rehearsals. 90+ merge commits from all five members.”

**On screen:** Lab panel: “PR’s up!” “Tested. Approved.” Dossier: git graph, ataai pointing. Caption: “INTEGRATION TESTED ON MAIN.”

**PM:**

> Step three: **Review**.
>
> Every feature on its own branch. One peer review before it touches main. Integration tested on main.
>
> The tools were GitHub issues and pull requests, Discord, a shared backlog, and demo rehearsals. The repository shows 90+ merge commits from all five members.

**[Optional deep dive — what review caught]**

> Review was not a ceremony. It caught contract mismatches, permission bugs, and UI regressions. It also spread knowledge: the person reviewing learned how another service worked, and the person merging got a second pair of eyes on the boundary.
>
> The 90+ merges are not a vanity metric. They are evidence that every member contributed to the shared product, not just their own corner.

**Action:** continue to page 29.

---

### Page 29 · 4 · Milestones

**Cue:** “motelti presents MILESTONES. Foundation (auth, Docker, boundaries), core loop (feed, search, orders), real-time + health, then hardening (tests, legal, demo). Demo checkpoints along the way. Swap in the real dates if you have them.”

**On screen:** Lab panel: milestone board. Studio panel: “DEMO #3 — Checkpoint passed.” Bubble: “Four milestones. No surprises.” Caption: “DEMO CHECKPOINTS ALONG THE WAY.”

**PM:**

> Step four: **Milestones**.
>
> Foundation: auth, Docker, service boundaries. Core loop: feed, search, orders. Real-time and health. Then hardening: tests, legal pages, demo.
>
> Each milestone had a demo checkpoint. That is how we knew we were actually moving, not just busy.

**[Optional deep dive — milestone contents]**

> Foundation was the least visible and the most important: one-command Docker, shared JWT, service boundaries, database ownership. Core loop was the first end-to-end journey: a user can sign in, see a feed, search, open a restaurant, and place an order request. Real-time and health added the chat, presence, and the health service. Hardening was the unglamorous part: browser tests, legal pages, clean-stack tests, and the demo itself.

**Action:** continue to page 30.

---

### Page 30 · 5 · Freeze

**Cue:** “motelti presents FREEZE. We froze features before the demo, then tested from a clean state: docker compose down -v, then up --build, before submission.”

**On screen:** Lab panel: freezer. “Just one more feature?” “Frozen.” “CLUNK!” Dossier: terminal. Caption: “ONE CLEAN-STACK TEST BEFORE SUBMISSION.”

**PM:**

> Step five: **Freeze**.
>
> No new features before the demo. Then one clean-stack test: `docker compose down -v`, then `docker compose up --build`. All services healthy. Sign in, feed, chat, order.
>
> Freezing is a product decision, not a lack of ambition. It protects the demo and forces the team to finish what is already in flight.

**[Optional deep dive — why clean-stack matters]**

> A demo that only works on the machine where it was built is not a demo. The clean-stack test proved that the repository, the environment file, the database initialization, the seed data, and the services could be rebuilt from zero.
>
> That is also why the README and the `.env.example` matter. The product is not just the running containers; it is the ability to reproduce them.

**Action:** continue to page 31.

---

### Page 31 · After the break

**Cue:** “Wrap the PM interview. The broadcast stays on air: the anchor sends it to a break, and the viewers keep watching. Continue into the rest of the presentation.”

**On screen bubbles:**
- Ghita: “A plan, a rhythm, and a freezer.”
- motelti: “And 90+ merges from all five of us.”
- Ghita: “Stay with us. More after the break.”
- Nora: “They froze features?”
- Ali: “Respect.”
- Stamp: “STAY TUNED!”

**PM:**

> And 90+ merges from all five of us.

**Host:**

> The PM wraps with the line that sums up the process: a plan, a rhythm, and a freezer. Ninety-plus merges from all five.
>
> The anchor sends it to a break. The viewers are still watching. One of them is impressed by the feature freeze.
>
> The broadcast stays on air. Next: the real app.

**Action:** hand back to the host. Continue to Chapter 6.

---

## 5. Chapter 7 — your one follow-up

### Page 41 · 4 · Business

**Cue:** “5 food businesses (4 cloud kitchens, 1 casual dining; 2 chefs, 2 managers, 1 owner). Customers find them by word of mouth 4, walk-in 2, delivery apps 2, Google 1, Instagram 1. Can they measure posts turning into orders: yes 2, partially 2, no 1. Interest in an order button on every post: 3 rated 4–5, 2 rated 1, so interest is split. Commission: 1–5% (2), over 15% (2), monthly subscription (1): no pricing conclusion yet.”

**PM:**

> This is important for the next stage. The consumer side says “I want to order from the post.” The provider side says “I want orders, but I am not sure about the model.” The MVP has to answer that with a pilot, not with a pricing slide.

**Action:** let yhossni and mel-hamm close the page. Do not add pricing speculation.

---

## 6. Q&A ownership and answer bank

### Who answers what

| Topic | First answer | Backup |
|---|---|---|
| Team roles, process, meetings, milestones | **motelti** | PO |
| Health, public API, API keys | **motelti** | TL |
| Architecture, deployment, security | TL | **motelti** |
| Product vision, scope, backlog | PO | **motelti** |
| Survey methodology, data | SOCIAL | **motelti** |
| Pricing, business model, pilot | PO | **motelti** |

### Likely questions

**“How did five people coordinate six services?”**

> We split by bounded context, one owner per flow, and shared the frontend. Then we ran a rhythm: weekly sync, daily Discord, same-day blocker triage, and demo checkpoints. The process was deliberately boring because the product was already complex enough.

**“Why did the PM also own Health?”**

> Because a five-person team cannot afford a full-time manager who does not build. I owned one bounded context—Healthcare and the health UI—and ran the process around it. That kept me close to the real constraints instead of managing from a spreadsheet.

**“What was the hardest part of managing the project?”**

> Keeping the integration path short. It is easy for five people to build five services that work alone and do not work together. The weekly demo checkpoint and the clean-stack test were the forcing functions that exposed integration problems early.

**“How many merges?”**

> 90+ merge commits from all five members. That is evidence of shared contribution, not a vanity metric. Every member touched the shared product, not just their own corner.

**“What was in each milestone?”**

> Foundation: auth, Docker, service boundaries. Core loop: feed, search, orders. Real-time and Health: chat, presence, health service. Hardening: tests, legal pages, clean-stack test, demo. Each one had a demo checkpoint.

**“Why freeze features before the demo?”**

> Because a demo is a product promise. If we keep adding features, we risk breaking the loop we already proved. The freeze protected the demo and forced us to finish what was in flight. Then we tested from a clean state: `docker compose down -v`, `docker compose up --build`.

**“What is the Health service?”**

> A separate service with a health profile, nutrition targets, a food diary, weight entries, and progress. The dashboard shows calories and macros against the user’s goals. It also exposes a public API with an API key, documented at `/api-docs`.

**“Why is Health part of the product?”**

> It is the after-meal extension. It is not the reason people open Tasted, but it is the reason they come back after the meal. It turns one order into a history. It also proves the modular boundary: Health needs the user identity, not the restaurant database.

**“How does the public API work?”**

> The Health service exposes a scoped API with an API key. The key identifies the caller and the allowed scope. The service enforces the key server-side; the client cannot grant itself access. The full contract is at `/api-docs`.

**“What would you do with more time?”**

> Run a restaurant pilot, add order-status notifications and moderation, and improve the restaurant management surface. The process is proven; the next stage is operational trust.

**“What is deferred?”**

> Notifications, administration and moderation, restaurant detail and menu management, post editing, advanced search filters, and recommendations. The prototype proves the loop; the MVP proves the operation.

**“Where is the evidence for the module claim?”**

> The demo is the evidence: one journey across Identity, Social, Discovery, Restaurant, Healthcare, and the edge. I can show the Health flow and the public API; ataai coordinates the technical evidence across the modules.

---

## 7. Hand-off phrases

- To ataai: “The architecture detail is ataai’s — ataai?”
- To yhossni: “The product scope and pricing question are yhossni’s — yhossni?”
- To mel-hamm: “The survey detail is mel-hamm’s — mel-hamm?”
- To aamraouy: “The restaurant and order boundary are aamraouy’s — aamraouy?”
- To close: “The process was five moves: split, rhythm, review, milestones, freeze. The product was five steps: discover, engage, connect, order, health.”

---

## 8. Final line if you close the process section

> A plan, a rhythm, and a freezer. That is how five people built one loop without losing the plot.
