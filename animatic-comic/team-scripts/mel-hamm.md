# Tasted — mel-hamm

**Role:** Social service · feed, posts, likes, comments, chat  
**Comic avatar:** wolf  
**Comic voice:** SOCIAL  
**Presentation:** 44 pages · chapters 1–7 + epilogue  
**Your job:** explain the Social layer in Chapter 4, defend the chat and feed in Q&A, and own Chapter 7 (“The Data”) from the first answer to the final mapping.

> **How to read this file:** quoted lines are spoken. `[Square brackets]` are stage directions and are **not** read aloud. One **Continue** fills the page while it animates; a second **Continue** turns it.

---

## 1. Your run of show

| Page | Chapter | What you do |
|---:|---|---|
| 15 | 04 · Breaking news | You are introduced as Social owner |
| 19 | 04 · Breaking news | 2 · Engage — the post is the menu |
| 20 | 04 · Breaking news | 3 · Connect — chat and presence, with ataai |
| 36 | 07 · The data | Chapter card — host introduces you |
| 37 | 07 · The data | The data interview: 33 answers, 28 + 5 |
| 38 | 07 · The data | 1 · Discovery — social, not transactional |
| 39 | 07 · The data | 2 · Handoff — the broken path |
| 40 | 07 · The data | 3 · Features — order from the post |
| 41 | 07 · The data | 4 · Business — interested but split |
| 42 | 07 · The data | 5 · Verdict — 18 of 28 |
| 43 | 07 · The data | The data backs the loop |
| 44 | Epilogue | Q&A backup |

**You are the first answer on:** the Social service, feed, posts, likes, comments, messaging, WebSockets, reconnection, survey methodology, survey data, and the quotes.

---

## 2. Before you start

1. Know the Social object: **the post is the review, the menu, and the entry point to the order.**
2. Know the chat boundary: **the socket is transport, not a second database; history is persisted in Social; presence is a separate heartbeat.**
3. Know the survey numbers cold:
   - **33 answers**, Nov 26 – Dec 5.
   - **28 food lovers + 5 food businesses** (4 cloud kitchens, 1 casual dining).
   - **22 of 28** discover food on Instagram, TikTok, or food blogs.
   - **18 of 28** would probably or definitely use Tasted.
   - **17 of 28** rank “order the dish from a post” 4–5 out of 5.
4. Say **pilot** and **directional**. Never say “market study.” Counts are real; percentages are descriptive, not inferential.
5. If a number is challenged, go back to the count: “17 of 28,” not “61%.”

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

## 3. Chapter 4 — the Social pages

### Page 15 · The five researchers

**Cue:** “Food News 24. The gazelle anchor introduces the team: one card each, PO, tech lead, PM and the two service devs.”

**On screen:** Ghita at the news desk. Five dossier cards. Your card: **mel-hamm · Social service · feed, posts, likes, comments, chat.**

**Your role:** wave when named. Do not speak over the host.

**Host’s line about you:**

> **mel-hamm** owns Social: feed, posts, likes, comments, and chat.

**Action:** hold the wave, then let the host continue to page 16.

---

### Page 19 · 2 · Engage

**Cue:** “ataai presents ENGAGE. Built by mel-hamm: the social service, feed, posts, likes and comments. Every post is a menu you can act on.”

**On screen:** ataai in the studio. Lab panel: you with the post plates and comments. Tasted panel: Sara with hearts. Bubble: “Plated. Posted. Liked.” Caption: “mel-hamm · SOCIAL SERVICE · FEED, POSTS, LIKES, COMMENTS.”

**TL:**

> Step two: **Engage**.
>
> Every post is a menu. You like it, comment, save it for Friday. The engagement is not vanity; it is the signal that makes discovery social.

**SOCIAL:**

> I own Social. The feed, posts, likes, comments, and later chat. A post carries the photo, the caption, the rating, the restaurant, and the menu item. The engagement is attached to the post, not to a separate review object.
>
> That is intentional. The post is the review. The post is the menu. The post is the thing you can act on.
>
> Likes and comments are optimistic on the client, so the feed feels instant. The counts come back from the service. The permissions are enforced server-side: you can like once, you can delete your own comment, you cannot edit someone else’s post.

**[Optional deep dive — the social object]**

> A traditional review platform separates the review from the menu. A social platform separates the post from the order. Tasted collapses those objects. The post is the review and the menu and the entry point to the order.
>
> That is why the social service is not just a feed. It is the content layer of the product. The data model has to support the post, the author, the restaurant, the menu item, the rating, the likes, and the comments, while keeping the references explicit.

**Action:** hand back to ataai. Continue to page 20 after the Social details.

---

### Page 20 · 3 · Connect

**Cue:** “ataai presents CONNECT (his own part, with mel-hamm): real-time chat with the restaurant and friends, presence, and the gateway that routes it all.”

**On screen:** ataai in the studio. Lab panel: ataai and you with the “WEBSOCKETS · LIVE” pipe. Tasted panel: Omar with the chat phone. Captions: “Gateway’s open!” “Messages flowing.” “ASK BEFORE YOU ORDER.”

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

**Action:** hand back to ataai. Continue to page 21.

---

## 4. Chapter 7 — The Data

### Page 36 · Chapter 7 title card — “The Data”

**Cue:** “Title card. Chapter 07: the survey, 33 answers.”

**On screen:** Chapter card. Wolf with a magnifier. Teaser: “Does anyone actually want this?”

**Host:**

> Chapter seven: **The Data**.
>
> Thirty-three answers. Twenty-eight food lovers. Five food businesses. November 26 to December 5.
>
> This is a pilot survey. Directional, not a market study. The wolf takes the mic.

**Action:** let the host finish, then take the mic on page 37.

---

### Page 37 · The data interview

**Cue:** “mel-hamm takes the mic for the survey. 33 answers between Nov 26 and Dec 5: 28 food lovers and 5 food businesses (4 cloud kitchens, 1 casual dining). It’s a pilot: directional, not a market study.”

**On screen bubbles:**
- Ghita: “Big claims tonight. Any proof?”
- mel-hamm: “We asked. 33 people, in nine days.”
- Ghita: “Who?”
- mel-hamm: “28 food lovers and 5 food businesses.”
- Chart: 33 answers; 28 food lovers, 5 businesses.

**SOCIAL:**

> Ghita asks for proof. We asked 33 people, in nine days: 28 food lovers and 5 food businesses. Four of the businesses are cloud kitchens; one is casual dining. All consented to anonymous use.
>
> This is a pilot. It is directional. It is not a market study, and we will not pretend it is.

**Host:**

> The survey has two halves: the consumer side, with 28 food lovers, and the provider side, with 5 businesses. We will take them one at a time.

**[Optional deep dive — methodology]**

> The survey was a short form, bilingual, shared in food and restaurant communities. It asked where people discover food, what they did the last time they wanted a dish they saw online, which features matter, and whether they would use Tasted. The business section asked how customers find them, whether they can measure posts to orders, and how they feel about an order button and commission.
>
> The sample is small. The value is not statistical significance; it is the shape of the answers. The survey tells us where to look, not what to conclude.

**Action:** continue to page 38.

---

### Page 38 · 1 · Discovery

**Cue:** “Where do food lovers discover new dishes (pick any, n=28): friends or family 15, food blogs or YouTube 13, Google Maps 10, Instagram 9, TikTok 9, delivery apps 7. 22 of 28 use at least one of Instagram, TikTok or food blogs. Delivery apps come last. That’s why Tasted starts with a feed.”

**On screen chart:** “Where do you discover new dishes?” Friends/family 15, food blogs/YouTube 13, Google Maps 10, Instagram 9, TikTok 9, delivery apps 7. Stat: 22/28 discover on Instagram, TikTok, or food blogs.

**SOCIAL:**

> Where do food lovers discover new dishes? Friends and family first: 15 of 28. Food blogs and YouTube: 13. Google Maps: 10. Instagram: 9. TikTok: 9. Delivery apps: 7.
>
> Twenty-two of 28 use at least one of Instagram, TikTok, or food blogs. Delivery apps come last.
>
> That is the first finding: **discovery is social, not transactional**. People find food through people, creators, and places they trust—not through a menu.

**PO:**

> This is why Tasted starts with a feed. If we had started with a restaurant list, we would have built a better menu. The data says the menu is not where discovery happens.
>
> The feed is the discovery surface. The post is the unit. The restaurant and the menu item are attached to it.

**Action:** let yhossni add the PO line, then continue to page 39.

---

### Page 39 · 2 · Handoff

**Cue:** “Last time they saw a dish online and wanted it (n=28): 10 Googled the restaurant, 7 went to the restaurant, 5 gave up, 4 searched a delivery app, 2 cooked it themselves. Only 4 got to a delivery app; 5 lost the dish. Frustrations rated 4–5 out of 5: generic recommendations 14/28, can’t find a dish I saw online 10/28, menus hard to browse 9/28.”

**On screen chart:** “Last time you saw a dish online and wanted it…” Googled the restaurant 10, went to the restaurant 7, gave up 5, searched a delivery app 4, cooked it myself 2. Stat: 14/28 say generic recommendations are a real problem.

**SOCIAL:**

> Last time they saw a dish online and wanted it: 10 Googled the restaurant. 7 went to the restaurant. 5 gave up. 4 searched a delivery app. 2 cooked it themselves.
>
> Only 4 got to a delivery app. Five lost the dish completely. And 14 of 28 say generic recommendations are a real problem.
>
> That is the second finding: **the handoff is broken**. People see the dish, leave the app, search, and often give up. The comic is not exaggerating; it is compressing.

**PO:**

> This is the leak we built the product around. The user has the intent. The restaurant has the dish. The system does not have a bridge.
>
> A post that is anchored to a menu item is that bridge. The order can happen in the feed, before the intent decays.

**Action:** let yhossni add the PO line, then continue to page 40.

---

### Page 40 · 3 · Features

**Cue:** “How important is each feature (share rating it 4–5 out of 5, n=28): order the dish from a post 17 (top, average 3.6/5), personalized recommendations 16, recipes and ingredients 15, save into collections 12, follow restaurants and creators 8. A feed where you can save or order a dish: 15 of 28 rated it 4–5.”

**On screen chart:** Order the dish from a post 17, personalized recommendations 16, recipes and ingredients 15, save into collections 12, follow restaurants and creators 8. Stat: 15/28 want a feed to save or order from.

**SOCIAL:**

> How important is each feature? Ordering the dish from a post is the top request: 17 of 28 rate it 4 or 5 out of 5. Personalized recommendations: 16. Recipes and ingredients: 15. Save into collections: 12. Follow restaurants and creators: 8.
>
> And 15 of 28 want a feed where they can save or order a dish.
>
> The top request is exactly the core of Tasted. That is not a coincidence; it is the product thesis showing up in the data.

**PO:**

> This is the part where the survey could have contradicted us. If “order from the post” had come last, we would have had a problem. It came first.
>
> That does not prove the product. It does tell us that the core interaction is the one people say they want.

**Action:** let yhossni add the PO line, then continue to page 41.

---

### Page 41 · 4 · Business

**Cue:** “5 food businesses (4 cloud kitchens, 1 casual dining; 2 chefs, 2 managers, 1 owner). Customers find them by word of mouth 4, walk-in 2, delivery apps 2, Google 1, Instagram 1. Can they measure posts turning into orders: yes 2, partially 2, no 1. Interest in an order button on every post: 3 rated 4–5, 2 rated 1, so interest is split. Commission: 1–5% (2), over 15% (2), monthly subscription (1): no pricing conclusion yet.”

**On screen chart:** How do customers find you? Word of mouth 4, walk-in 2, delivery apps 2, Google 1, Instagram 1. Stat: 3/5 very interested in an order button; 2/5 not. Pricing: no consensus.

**SOCIAL:**

> The business side is only five answers, so we treat it carefully. Customers find them by word of mouth: 4 of 5. Walk-in: 2. Delivery apps: 2. Google: 1. Instagram: 1.
>
> Three of five cannot clearly track posts to orders. Interest in an order button is split: three rate it 4 or 5, two rate it 1. Commission is also split: two say 1–5%, two say over 15%, one prefers a monthly subscription.
>
> We do not have a pricing conclusion. We have a signal that the provider side is interested, but not unanimous.

**PM:**

> This is important for the next stage. The consumer side says “I want to order from the post.” The provider side says “I want orders, but I am not sure about the model.” The MVP has to answer that with a pilot, not with a pricing slide.

**PO:**

> The honest summary is: the consumer problem is validated directionally; the provider problem is real; the provider solution still needs a pilot.

**Action:** let motelti and yhossni add their lines, then continue to page 42.

---

### Page 42 · 5 · Verdict

**Cue:** “Would you use Tasted (n=28): definitely 8, probably 10, not sure 5, probably not 5, definitely not 0. 18 of 28 said probably or definitely. In their words: “Unreadable menu, and weird ingredient names.” “Not knowing what to cook.” “Breaking the loop and eating something new that I would like.””

**On screen chart:** Would you use Tasted? Definitely 8, probably 10, not sure 5, probably not 5, definitely not 0. Stat: 18/28 would use it. Quotes: “Unreadable menu, and weird ingredient names.” “Not knowing what to cook.” “Breaking the loop and eating something new that I would like.”

**SOCIAL:**

> Would you use Tasted? Eight definitely. Ten probably. Five not sure. Five probably not. Zero definitely not.
>
> Eighteen of 28 said probably or definitely. That is the headline. But the quotes are more useful than the percentage.
>
> “Unreadable menu, and weird ingredient names.” “Not knowing what to cook.” “Breaking the loop and eating something new that I would like.”
>
> Those are the three problems in the users’ own words: the menu is hard to read, the decision is hard, and the loop is hard to break.

**PO:**

> Eighteen of 28 is a signal, not a market. No one said definitely not, which is encouraging. Five probably-nots are a reminder that the product has to earn the habit.
>
> The next step is a larger sample and a real pilot, not a bigger claim.

**Action:** let yhossni add the PO line, then continue to page 43.

---

### Page 43 · The data backs the loop

**Cue:** “Wrap the survey: each finding maps to a part of Tasted. Be honest about the limits: 33 answers, a pilot, and the restaurant side is split on interest and pricing. The broadcast stays on air.”

**On screen bubbles:**
- Ghita: “So the data backs the loop?”
- mel-hamm: “Discovery is social. The handoff is broken. Tasted closes it.”
- Ghita: “And the restaurants?”
- mel-hamm: “Interested, but split. No pricing until we know more.”
- Need map: social discovery → feed; handoff → order from post; generic recs → social signal; menus hard → dish-first; restaurants can’t track → orders from posts.

**SOCIAL:**

> So the data backs the loop.
>
> Discovery is social, so the feed is the entry point. The handoff is broken, so the order belongs in the post. Recommendations feel generic, so likes, comments, and friends are the signal. Menus are hard to read, so the post is dish-first. Restaurants cannot track posts to orders, so the order starts from the post.
>
> Each finding maps to a part of Tasted. That is the strongest argument we can make from 33 answers.

**Host:**

> And the restaurants?
>
> Interested, but split. No pricing until we know more. That is the honest answer, and it is the next stage of the work.

**Action:** hand back to the host. Continue to the epilogue.

---

## 5. Q&A ownership and answer bank

### Who answers what

| Topic | First answer | Backup |
|---|---|---|
| Social feed, posts, likes, comments | **mel-hamm** | TL |
| Messaging, WebSockets, reconnection | **mel-hamm** | TL |
| Survey methodology, data, quotes | **mel-hamm** | PO |
| Architecture, auth, gateway | TL | **mel-hamm** |
| Product vision, scope | PO | **mel-hamm** |
| Restaurants, orders | RESTAURANT | **mel-hamm** |
| Pricing, business model | PO | PM |

### Likely questions

**“Why is the post the review?”**

> Because separating the review from the menu is what breaks the handoff. In Tasted, the post carries the photo, the caption, the rating, the restaurant, and the menu item. The engagement is attached to the thing you can actually order. That is the product thesis in the data model.

**“What makes the feed social?”**

> The post is authored by a person, attached to a real dish, and engaged with by other people. Likes, comments, and follows are the social signal. The feed is not a restaurant list with pictures; it is people sharing dishes you can act on.

**“How do likes and comments work?”**

> They are optimistic on the client, so the feed feels instant. The service returns the authoritative counts. Permissions are enforced server-side: one like per user, you can delete your own comment, you cannot edit someone else’s post. The rules are not cosmetic; they are the difference between a feed and a free-for-all.

**“How does chat work?”**

> It is a WebSocket handled by Django Channels. The edge upgrades the connection and routes it to Social. Messages are persisted in the social database. Presence is a separate heartbeat in the Users service. The client keeps one source of truth and reloads history on reconnect.

**“What happens if the socket drops?”**

> The client reconnects and reloads the conversation from the persisted history. The socket is transport, not a second database. Messages are stored once. That avoids the duplicate-on-reconnect bug that real-time features often ship with.

**“Why is presence separate from chat?”**

> Because “online” is a heartbeat, not a message. Mixing them pollutes the chat history and makes the online indicator expensive. Keeping them separate keeps the conversation clean and the presence cheap.

**“Is the survey scientifically representative?”**

> No, and we do not claim it is. It is a pilot: 33 answers, nine days, bilingual form, shared in food and restaurant communities. The value is the shape of the answers, not statistical significance. We report counts, not invented percentages.

**“Why only 33 answers?”**

> Because it is a pilot, not a market study. The sample is small, and we present it as directional. The next step is a larger sample and a restaurant pilot, not a bigger claim.

**“What did the survey actually teach you?”**

> Three things. Discovery is social: 22 of 28 use Instagram, TikTok, or food blogs. The handoff is broken: only 4 of 28 reached a delivery app, and 5 gave up. The core feature is the one we built: 17 of 28 rank “order the dish from a post” 4–5 out of 5.

**“What about the five restaurants?”**

> It is only five answers, so we treat it carefully. Customers find them by word of mouth: 4 of 5. Three of five cannot clearly track posts to orders. Interest in an order button is split: three rate it 4–5, two rate it 1. Commission is split too: two say 1–5%, two say over 15%, one prefers a subscription. We have a signal, not a pricing conclusion.

**“Why is there no pricing conclusion?”**

> Because five businesses do not justify one. The honest answer is that the provider side is interested but split on the model. The next step is a pilot that tests willingness to pay, not a slide that pretends we know.

**“Which quote matters most?”**

> “Breaking the loop and eating something new that I would like.” It names the habit we are trying to change: people fall back to the familiar because the path to something new is too long. Tasted shortens the path from seeing a dish to eating it.

**“What is deferred?”**

> Notifications, administration and moderation, restaurant detail and menu management, post editing, advanced search filters, and recommendations. The prototype proves the loop; the MVP proves the operation.

**“Where is the evidence for the module claim?”**

> The demo shows the Social flow: feed, post, like, comment, chat. The survey shows why the Social layer is the right entry point. ataai coordinates the technical evidence; I can show the Social service and the data.

---

## 6. Hand-off phrases

- To yhossni: “The product implication is yhossni’s — yhossni?”
- To ataai: “The architecture and auth detail are ataai’s — ataai?”
- To motelti: “The process and Health are motelti’s — motelti?”
- To aamraouy: “The restaurant and order boundary are aamraouy’s — aamraouy?”
- To close: “Discovery is social. The handoff is broken. Tasted closes it.”

---

## 7. Final line if you close the data section

> The data does not prove the market. It proves the shape of the problem: people discover food socially, they lose the dish at the handoff, and the top feature they ask for is the one we built.
