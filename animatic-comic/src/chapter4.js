/*
 * Tasted — comic story, chapter 04: Breaking news (pages 14–23).
 *
 * Same panel schema as comic-story.js, plus:
 *   scene:   tvroom | studio | lab | dossier
 *   chars:   back: true   — seen from behind (over-the-shoulder shots)
 *   hud:     { type: broadcast, kicker, headline, ticker, tag }
 *            { type: footage, label }
 *            { type: loop-hud, active: discover | engage | connect | order | health }
 *   camera:  { from, to, duration, origin }  — slow pan/zoom instead of the push-in
 *   script:  [{ bubble } | { caption } | { sfx }]  — played in exactly this order
 *   then:    on a bubble or sfx, adds class `then-<name>` to its panel when it
 *            plays (the TV switching to breaking news uses this)
 * Step fields:
 *   exit: "tv"  — leaving this page zooms into the TV instead of turning the page
 *
 * Team (42 logins):
 *   yhossni  lion, smart casual        Product Owner · Discovery
 *   ataai    monkey, straw hat + vest  Tech Lead · identity, friends & presence, gateway
 *   motelti  leopard, baggy casual     Project Manager · Health
 *   mel-hamm wolf, tuxedo              Social: feed, posts, likes, comments, chat
 *   aamraouy squirrel, watermelon cap + keffiyeh   Restaurant: menus, orders
 *   ghita    gazelle, news reporter (Food News 24)
 */

const CHAPTER = "04 · Breaking news";
const head = (pageCaption, layout) => ({
  chapterNo: "CHAPTER 04",
  chapterTitle: "BREAKING NEWS",
  pageCaption,
  layout,
});
const TICKER =
  "FOOD NEWS 24  ·  FIVE RESEARCHERS REWIRE FOOD DISCOVERY  ·  ONE APP: DISCOVER, ENGAGE, CONNECT, ORDER, HEALTH  ·  CITY REPORTS RECORD NUMBER OF DECIDED DINNERS";

/* The interview panel that opens every loop page: the monkey explains. */
const interview = (active, text) => ({
  area: "b",
  tone: "blue",
  scene: "studio",
  chars: [{ id: "ataai", x: 1, h: 94, bottom: -8, mood: "excited", hold: "mic" }],
  hud: [{ type: "loop-hud", active }],
  bubbles: [{ who: "ataai", x: 38, y: 20, w: 58, text }],
});

export { TICKER };

export const chapter4 = [
  /* ================================================================ */
  /* CHAPTER 04 — BREAKING NEWS                                        */
  /* ================================================================ */
  {
    id: "breaking",
    chapter: CHAPTER,
    title: "We interrupt this program",
    cue: "New story arc. Over the shoulder of five strangers watching a cooking show. The news cuts in; press Continue and the camera dives into the TV.",
    exit: "tv",
    comic: {
      ...head("SAME CITY. ANOTHER COUCH. 9:00 PM.", "full"),
      panels: [
        {
          area: "a",
          tone: "night",
          scene: "tvroom",
          camera: { from: { scale: 1, y: 0 }, to: { scale: 1.16, y: "5%" }, duration: 9, origin: "50% 38%" },
          props: [{ type: "bigtv", x: 31, y: 36, w: 38 }],
          front: [{ type: "couchback", x: 6, w: 88 }],
          chars: [
            { id: "nora", back: true, x: 7, h: 46, bottom: 10 },
            { id: "ali", back: true, x: 21, h: 48, bottom: 9, tilt: 6 },
            { id: "salma", back: true, x: 43, h: 40, bottom: 4 },
            { id: "imane", back: true, x: 64, h: 44, bottom: 10, tilt: -5 },
            { id: "yassine", back: true, x: 78, h: 48, bottom: 9 },
          ],
          script: [
            { caption: { text: "MEANWHILE. SAME CITY. ANOTHER COUCH.", pos: "top" } },
            { bubble: { who: "Imane", x: 72, y: 16, w: 22, text: "Ooh, the dumpling episode." } },
            { sfx: { text: "BZZT!", x: 58, y: 18, rot: 10, size: 64, color: "#FFE27A", sound: "thud", then: "breaking" } },
            { bubble: { who: "Ali", x: 4, y: 18, w: 22, text: "Hey! My show!" } },
            { bubble: { who: "Nora", x: 4, y: 40, w: 22, text: "Shh. Look." } },
          ],
        },
      ],
    },
  },
  {
    id: "the-five",
    chapter: CHAPTER,
    title: "The five researchers",
    cue: "Food News 24. The gazelle anchor introduces the team: one card each, PO, tech lead, PM and the two service devs.",
    comic: {
      ...head("FOOD NEWS 24. LIVE.", "lineup"),
      panels: [
        {
          area: "a",
          tone: "blue",
          scene: "studio",
          props: [{ type: "studio-screen", x: 62, y: 34, w: 32, title: "THE FIVE", sub: "Food discovery, rewired" }],
          front: [{ type: "newsdesk", x: 4, w: 36 }],
          chars: [{ id: "ghita", x: 9, h: 96, bottom: 4, mood: "neutral", hold: "mic" }],
          hud: [
            {
              type: "broadcast",
              kicker: "BREAKING NEWS",
              headline: "5 RESEARCHERS CHANGED HOW WE FIND FOOD",
              ticker: TICKER,
            },
          ],
          bubbles: [
            { who: "Ghita", x: 30, y: 8, w: 30, text: "Good evening. Five researchers just changed how this whole city finds its food." },
          ],
        },
        {
          area: "b",
          tone: "gold",
          scene: "dossier",
          chars: [{ id: "yhossni", x: 18, h: 86, bottom: 12, mood: "determined", pose: "hip" }],
          props: [{ type: "nameplate", name: "yhossni", role: "Product Owner" }],
          sfx: [{ text: "THE VISION", x: 4, y: 6, rot: -6, size: 30, color: "#D9825B" }],
        },
        {
          area: "c",
          tone: "blue",
          scene: "dossier",
          chars: [{ id: "ataai", x: 18, h: 86, bottom: 12, mood: "excited", pose: "cheer" }],
          props: [{ type: "nameplate", name: "ataai", role: "Tech Lead" }],
          sfx: [{ text: "THE ARCHITECT", x: 4, y: 6, rot: -6, size: 30, color: "#3355FF" }],
        },
        {
          area: "d",
          tone: "gold",
          scene: "dossier",
          chars: [{ id: "motelti", x: 18, h: 86, bottom: 12, mood: "happy", hold: "clipboard" }],
          props: [{ type: "nameplate", name: "motelti", role: "Project Manager" }],
          sfx: [{ text: "THE PLAN", x: 4, y: 6, rot: -6, size: 30, color: "#D9825B" }],
        },
        {
          area: "e",
          tone: "blue",
          scene: "dossier",
          chars: [{ id: "mel-hamm", x: 18, h: 86, bottom: 12, mood: "neutral" }],
          props: [{ type: "nameplate", name: "mel-hamm", role: "Social service" }],
          sfx: [{ text: "THE SOCIAL", x: 4, y: 6, rot: -6, size: 30, color: "#3355FF" }],
        },
        {
          area: "f",
          tone: "gold",
          scene: "dossier",
          chars: [{ id: "aamraouy", x: 18, h: 86, bottom: 12, mood: "happy", pose: "wave" }],
          props: [{ type: "nameplate", name: "aamraouy", role: "Restaurant service" }],
          sfx: [{ text: "THE KITCHEN", x: 4, y: 6, rot: -6, size: 30, color: "#D9825B" }],
        },
      ],
    },
  },
  {
    id: "the-lab",
    chapter: CHAPTER,
    title: "Inside the lab",
    cue: "File footage: the five of them cooking the solution. React, Django, Postgres, nginx, Docker, websockets go in; Tasted comes out.",
    comic: {
      ...head("FILE FOOTAGE. THE LAB.", "hero"),
      panels: [
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: [{ type: "footage", label: "FILE FOOTAGE · 2026" }],
          props: [
            { type: "ingredients", x: 37, y: 40, w: 30, items: ["REACT", "DJANGO", "POSTGRES", "NGINX", "DOCKER", "WEBSOCKETS"] },
            { type: "cauldron", x: 34, y: 8, w: 32, label: "TASTED" },
          ],
          front: [{ type: "lab-bench" }],
          chars: [
            { id: "yhossni", x: 0, h: 46, bottom: 8, mood: "determined", hold: "magnifier" },
            { id: "mel-hamm", x: 16, h: 44, bottom: 8, mood: "happy", hold: "cloche" },
            { id: "ataai", x: 38, h: 42, bottom: 34, mood: "excited", hold: "ladle", z: 2 },
            { id: "motelti", x: 64, h: 44, bottom: 8, mood: "happy", hold: "tablet" },
            { id: "aamraouy", x: 79, h: 46, bottom: 8, mood: "excited", pose: "cheer" },
          ],
          bubbles: [
            { who: "ataai", x: 50, y: 10, w: 30, text: "Two cups of Django. A pinch of real-time." },
            { who: "yhossni", x: 4, y: 14, w: 26, text: "And make it findable!" },
          ],
          caption: { text: "THEY COOKED FOR MONTHS.", pos: "bottom" },
        },
        {
          area: "b",
          tone: "warm",
          scene: "lab",
          props: [
            {
              type: "recipe",
              x: 4,
              y: 10,
              w: 58,
              title: "Tasted",
              items: ["A feed you can eat from", "Chat with the kitchen", "Order in one tap", "Know what's in the bowl"],
              chefs: ["yhossni", "ataai", "motelti", "mel-hamm", "aamraouy"],
            },
          ],
          chars: [{ id: "motelti", x: 66, h: 92, bottom: -8, mood: "determined", hold: "clipboard" }],
          bubbles: [{ who: "motelti", x: 50, y: 6, w: 34, text: "Sprint ends Friday." }],
        },
        {
          area: "c",
          tone: "lab",
          scene: "lab",
          fx: "burst",
          props: [{ type: "cauldron", x: 30, y: 0, w: 40 }],
          phone: { type: "tasted-post", x: 38, top: 4, w: 24, rot: -4 },
          chars: [
            { id: "aamraouy", x: 0, h: 82, bottom: -6, mood: "excited", pose: "cheer" },
            { id: "mel-hamm", x: 74, h: 82, bottom: -6, mood: "happy", pose: "wave", flip: true },
          ],
          sfx: [{ text: "BLOOP!", x: 64, y: 8, rot: 10, size: 50, at: "end", sound: "tada" }],
          caption: { text: "AND OUT CAME... TASTED.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "interview",
    chapter: CHAPTER,
    title: "The interview",
    cue: "The tech lead (ataai, the monkey) takes the mic. From here, each page is one step of the loop: play it, then talk over the lab footage as long as you need.",
    comic: {
      ...head("THE INTERVIEW.", "wide"),
      panels: [
        {
          area: "a",
          tone: "blue",
          scene: "studio",
          props: [
            { type: "armchair", x: 1, w: 32 },
            { type: "armchair", x: 60, w: 32 },
          ],
          front: [{ type: "coffee-table", x: 42, w: 16 }],
          chars: [
            { id: "ghita", x: 5, h: 62, bottom: 6, mood: "neutral", hold: "mic" },
            { id: "ataai", x: 64, h: 62, bottom: 6, mood: "happy", hold: "mic" },
          ],
          hud: [{ type: "broadcast", kicker: "INTERVIEW", headline: "ataai · TECH LEAD, TASTED", ticker: TICKER }],
          script: [
            { bubble: { who: "Ghita", x: 4, y: 14, w: 36, text: "So what did you five actually build?" } },
            { bubble: { who: "ataai", x: 54, y: 14, w: 40, text: "Not an app. A loop." } },
            { bubble: { who: "Ghita", x: 30, y: 36, w: 18, text: "A loop?" } },
            { bubble: { who: "ataai", x: 50, y: 34, w: 44, text: "Five steps. From scroll to table, and back again." } },
          ],
        },
        {
          area: "b",
          tone: "dark",
          scene: "end",
          props: [{ type: "loop5" }],
          caption: { text: "THE TASTED LOOP.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "discover",
    chapter: CHAPTER,
    title: "1 · Discover",
    cue: "ataai presents DISCOVER. Built by yhossni (PO): the discovery/search service and search UI. You search for a dish, not a restaurant name; results come with distance, likes and friends.",
    comic: {
      ...head("1. DISCOVER.", "hero"),
      panels: [
        interview("discover", "Step one: Discover. You don't look for a restaurant. You find a dish."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: [{ type: "footage", label: "THE LAB · DISCOVER" }],
          props: [
            {
              type: "search-cards",
              x: 44,
              y: 30,
              w: 50,
              query: "spicy ramen near me",
              items: ["Atlas Ramen House · 0.8 km", "Spicy miso · ♥ 3.1k", "Liked by 4 friends"],
            },
          ],
          front: [{ type: "lab-bench" }],
          chars: [{ id: "yhossni", x: 0, h: 62, bottom: 9, mood: "determined", hold: "magnifier" }],
          bubbles: [{ who: "yhossni", x: 6, y: 12, w: 30, text: "Search the dish, not the name." }],
          caption: { text: "yhossni · PRODUCT OWNER · DISCOVERY SERVICE", pos: "bottom" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "tasted",
          chars: [{ id: "maya", x: 60, h: 94, bottom: -8, mood: "excited", pose: "phone", fx: "exclaim" }],
          phone: { type: "tasted-search", x: 18, top: 8, w: 26, rot: -3 },
          caption: { text: "DISH FIRST.", pos: "top", x: 52 },
        },
      ],
    },
  },
  {
    id: "engage",
    chapter: CHAPTER,
    title: "2 · Engage",
    cue: "ataai presents ENGAGE. Built by mel-hamm: the social service, feed, posts, likes and comments. Every post is a menu you can act on.",
    comic: {
      ...head("2. ENGAGE.", "hero"),
      panels: [
        interview("engage", "Step two: Engage. Every post is a menu. Like it, comment, save it for Friday."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: [{ type: "footage", label: "THE LAB · ENGAGE" }],
          props: [
            { type: "post-plates", x: 40, y: 30, w: 28 },
            { type: "comments", x: 66, y: 26, w: 30, items: ["Looks amazing!", "Friday??", "Is it spicy?", "Saved."] },
          ],
          front: [{ type: "lab-bench" }],
          chars: [{ id: "mel-hamm", x: 0, h: 62, bottom: 9, mood: "happy", hold: "cloche" }],
          bubbles: [{ who: "mel-hamm", x: 6, y: 12, w: 28, text: "Plated. Posted. Liked." }],
          caption: { text: "mel-hamm · SOCIAL SERVICE · FEED, POSTS, LIKES, COMMENTS", pos: "bottom" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "tasted",
          props: [{ type: "hearts" }],
          chars: [{ id: "sara", x: 60, h: 94, bottom: -8, mood: "excited", pose: "phone", fx: "heart" }],
          phone: { type: "tasted-engage", x: 18, top: 8, w: 26, rot: 3 },
          caption: { text: "THE FEED IS THE MENU.", pos: "top", x: 52 },
        },
      ],
    },
  },
  {
    id: "connect",
    chapter: CHAPTER,
    title: "3 · Connect",
    cue: "ataai presents CONNECT (his own part, with mel-hamm): real-time chat with the restaurant and friends, presence, and the gateway that routes it all.",
    comic: {
      ...head("3. CONNECT.", "hero"),
      panels: [
        interview("connect", "Step three: Connect. Ask the kitchen, ping your friends, see who's online. Live."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: [{ type: "footage", label: "THE LAB · CONNECT" }],
          props: [{ type: "chat-pipe", x: 24, y: 36, w: 52, label: "WEBSOCKETS · LIVE" }],
          front: [{ type: "lab-bench" }],
          chars: [
            { id: "ataai", x: 0, h: 62, bottom: 9, mood: "excited", pose: "point" },
            { id: "mel-hamm", x: 72, h: 62, bottom: 9, mood: "happy", pose: "wave", flip: true },
          ],
          bubbles: [
            { who: "ataai", x: 4, y: 10, w: 26, text: "Gateway's open!" },
            { who: "mel-hamm", x: 68, y: 10, w: 28, text: "Messages flowing." },
          ],
          caption: { text: "ataai + mel-hamm · CHAT, FRIENDS & PRESENCE, GATEWAY", pos: "bottom" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "tasted",
          chars: [{ id: "omar", x: 60, h: 92, bottom: -8, mood: "happy", pose: "phone" }],
          phone: { type: "chat", x: 18, top: 8, w: 26, rot: -2 },
          caption: { text: "ASK BEFORE YOU ORDER.", pos: "top", x: 52 },
        },
      ],
    },
  },
  {
    id: "order",
    chapter: CHAPTER,
    title: "4 · Order",
    cue: "ataai presents ORDER. Built by aamraouy: the restaurant service, menus, orders and business permissions. One tap and the ticket lands in the kitchen.",
    comic: {
      ...head("4. ORDER.", "hero"),
      panels: [
        interview("order", "Step four: Order. One tap, and the ticket lands in the kitchen."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: [{ type: "footage", label: "THE LAB · ORDER" }],
          props: [{ type: "order-pass", x: 36, y: 46, w: 58 }],
          front: [{ type: "lab-bench" }],
          chars: [{ id: "aamraouy", x: 0, h: 62, bottom: 9, mood: "excited", pose: "cheer" }],
          bubbles: [{ who: "aamraouy", x: 8, y: 10, w: 26, text: "Order up!" }],
          sfx: [{ text: "DING!", x: 74, y: 70, rot: 8, size: 56, at: "end", sound: "ping" }],
          caption: { text: "aamraouy · RESTAURANT SERVICE · MENUS & ORDERS", pos: "bottom" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "kitchen",
          props: [{ type: "flying-ticket" }],
          chars: [{ id: "omar", x: 60, h: 92, bottom: -8, mood: "excited", pose: "cheer" }],
          phone: { type: "tasted-order", x: 18, top: 8, w: 26, rot: 2 },
          caption: { text: "FROM SCROLL TO TABLE.", pos: "top", x: 52 },
        },
      ],
    },
  },
  {
    id: "health",
    chapter: CHAPTER,
    title: "5 · Health",
    cue: "ataai presents HEALTH. Built by motelti (PM): the healthcare service and health UI. Calories and macros for what you ordered, against your goals. Then you're hungry again: back to Discover.",
    comic: {
      ...head("5. HEALTH.", "hero"),
      panels: [
        interview("health", "Step five: Health. Know what's in the bowl, and keep your goals."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: [{ type: "footage", label: "THE LAB · HEALTH" }],
          props: [{ type: "scale", x: 40, y: 18, w: 56 }],
          front: [{ type: "lab-bench" }],
          chars: [{ id: "motelti", x: 0, h: 62, bottom: 9, mood: "happy", hold: "tablet" }],
          bubbles: [{ who: "motelti", x: 6, y: 10, w: 30, text: "520 kcal. Still on track." }],
          caption: { text: "motelti · PROJECT MANAGER · HEALTHCARE SERVICE", pos: "bottom" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "tasted",
          chars: [{ id: "karim", x: 60, h: 92, bottom: -8, mood: "happy", pose: "phone" }],
          phone: { type: "health", x: 18, top: 8, w: 26, rot: -3 },
          caption: { text: "THEN YOU'RE HUNGRY AGAIN.", pos: "top", x: 50 },
        },
      ],
    },
  },
  {
    id: "stay-with-us",
    chapter: CHAPTER,
    title: "Stay with us",
    cue: "No sign-off: the broadcast keeps going. The anchor teases the next segment, and the tech lead hands over to the PM.",
    comic: {
      ...head("FOOD NEWS 24. STILL LIVE.", "wide"),
      panels: [
        {
          area: "a",
          tone: "blue",
          scene: "studio",
          chars: [
            { id: "ghita", x: -2, h: 56, bottom: 14, mood: "happy", hold: "mic" },
            { id: "yhossni", x: 20, h: 42, bottom: 14, mood: "happy", pose: "wave" },
            { id: "ataai", x: 34, h: 42, bottom: 14, mood: "excited", pose: "cheer" },
            { id: "motelti", x: 48, h: 42, bottom: 14, mood: "surprised", pose: "point", fx: "exclaim" },
            { id: "mel-hamm", x: 62, h: 42, bottom: 14, mood: "happy", pose: "hip" },
            { id: "aamraouy", x: 76, h: 42, bottom: 14, mood: "excited", pose: "cheer" },
          ],
          hud: [{ type: "broadcast", kicker: "COMING UP", headline: "HOW DID FIVE PEOPLE PULL THIS OFF?", ticker: TICKER }],
          bubbles: [
            { who: "Ghita", x: 3, y: 10, w: 34, text: "Stay with us. Next: how did five people actually pull this off?" },
            { who: "ataai", x: 54, y: 10, w: 34, text: "Don't ask me. Ask our PM." },
          ],
        },
        {
          area: "b",
          tone: "warm",
          scene: "living",
          props: [{ type: "couch", x: 2, w: 96 }],
          chars: [
            { id: "nora", x: 2, h: 46, bottom: 8, mood: "happy", pose: "phone" },
            { id: "ali", x: 34, h: 46, bottom: 8, mood: "excited", pose: "phone" },
            { id: "imane", x: 66, h: 46, bottom: 8, mood: "happy", hold: "bowl" },
          ],
          bubbles: [
            { who: "Nora", x: 4, y: 14, w: 40, text: "Don't change the channel." },
            { who: "Ali", x: 46, y: 22, w: 46, text: "Ordered ramen. I'm staying." },
          ],
          caption: { text: "MEANWHILE, BACK ON THE COUCH...", pos: "top" },
          sfx: [{ text: "STAY TUNED!", x: 14, y: 44, rot: -5, size: 64, kind: "stamp", color: "#E0453A", sound: "thud" }],
        },
      ],
    },
  },
];
