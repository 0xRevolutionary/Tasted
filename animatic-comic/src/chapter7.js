/*
 * Tasted — comic story, chapter 07: The data (pages 27–33).
 *
 * Chapter 06 (the app demo, built around the recorded video) is not made yet;
 * it will slot in between chapter05.js and this file.
 *
 * The broadcast continues: the anchor interviews mel-hamm (the wolf) about the
 * survey. Same format as the tech lead and PM interviews.
 *
 * Every figure comes from " Sondage food (2 min).csv" at the repo root:
 * 33 answers, Nov 26 – Dec 5 2026, all consented to anonymous use.
 * 28 food lovers + 5 food businesses (4 cloud kitchens, 1 casual dining).
 * It is a pilot: say "directional", never "market study".
 */

const CHAPTER = "07 · The data";
const head = (pageCaption, layout) => ({
  chapterNo: "CHAPTER 07",
  chapterTitle: "THE DATA",
  pageCaption,
  layout,
});
const TICKER =
  "FOOD NEWS 24  ·  33 PEOPLE ASKED: 28 FOOD LOVERS, 5 FOOD BUSINESSES  ·  22 OF 28 DISCOVER FOOD ON SOCIAL  ·  18 OF 28 WOULD USE TASTED  ·  PILOT SURVEY, DIRECTIONAL";
const STEPS = ["Discovery", "Handoff", "Features", "Business", "Verdict"];

const interview = (active, text) => ({
  area: "b",
  tone: "blue",
  scene: "studio",
  chars: [{ id: "mel-hamm", x: 1, h: 94, bottom: -8, mood: "happy", hold: "mic" }],
  hud: [{ type: "loop-hud", items: STEPS, active }],
  bubbles: [{ who: "mel-hamm", x: 38, y: 20, w: 58, text }],
});
const footage = (label) => [{ type: "footage", label: `SURVEY DATA · ${label}` }];
/* The "data lab" panel: the wolf presents one chart. */
const dataLab = (label, chart, line, caption) => ({
  area: "a",
  tone: "lab",
  scene: "lab",
  hud: footage(label),
  props: [{ type: "bar-chart", x: 33, y: 20, w: 64, ...chart }],
  front: [{ type: "lab-bench" }],
  chars: [{ id: "mel-hamm", x: -1, h: 62, bottom: 9, mood: "determined", pose: "point" }],
  bubbles: [{ who: "mel-hamm", x: 3, y: 12, w: 28, text: line }],
  caption: { text: caption, pos: "bottom" },
});

export const chapter7 = [
  /* ================================================================ */
  /* CHAPTER 07 — THE DATA                                             */
  /* ================================================================ */
  {
    id: "data-interview",
    chapter: CHAPTER,
    title: "The data interview",
    cue: "mel-hamm takes the mic for the survey. 33 answers between Nov 26 and Dec 5: 28 food lovers and 5 food businesses (4 cloud kitchens, 1 casual dining). It's a pilot: directional, not a market study.",
    comic: {
      ...head("FOOD NEWS 24. THE THIRD INTERVIEW.", "wide"),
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
            { id: "mel-hamm", x: 64, h: 62, bottom: 6, mood: "happy", hold: "mic" },
          ],
          hud: [{ type: "broadcast", kicker: "INTERVIEW", headline: "mel-hamm · SOCIAL SERVICE, TASTED", ticker: TICKER }],
          script: [
            { bubble: { who: "Ghita", x: 4, y: 14, w: 38, text: "Big claims tonight. Any proof?" } },
            { bubble: { who: "mel-hamm", x: 52, y: 14, w: 42, text: "We asked. 33 people, in nine days." } },
            { bubble: { who: "Ghita", x: 24, y: 36, w: 20, text: "Who?" } },
            { bubble: { who: "mel-hamm", x: 50, y: 36, w: 44, text: "28 food lovers and 5 food businesses." } },
          ],
        },
        {
          area: "b",
          tone: "dark",
          scene: "end",
          props: [
            {
              type: "donut",
              x: 6,
              y: 24,
              w: 88,
              big: "33",
              label: "answers",
              items: [
                { label: "Food lovers", v: 28, color: "#3355FF" },
                { label: "Food businesses", v: 5, color: "#D9825B" },
              ],
            },
          ],
          captions: [
            { text: "THE SURVEY.", pos: "top" },
            { text: "NOV 26 – DEC 5, 2026 · PILOT, DIRECTIONAL", pos: "bottom" },
          ],
        },
      ],
    },
  },
  {
    id: "data-discovery",
    chapter: CHAPTER,
    title: "1 · Discovery",
    cue: "Where do food lovers discover new dishes (pick any, n=28): friends or family 15, food blogs or YouTube 13, Google Maps 10, Instagram 9, TikTok 9, delivery apps 7. 22 of 28 use at least one of Instagram, TikTok or food blogs. Delivery apps come last. That's why Tasted starts with a feed.",
    comic: {
      ...head("1. DISCOVERY.", "hero"),
      panels: [
        interview("discovery", "Finding one: people discover food through friends and social, not in delivery apps."),
        dataLab(
          "DISCOVERY",
          {
            title: "Where do you discover new dishes?",
            sub: "28 food lovers · pick any",
            of: 28,
            max: 28,
            items: [
              { label: "Friends or family", v: 15 },
              { label: "Food blogs or YouTube", v: 13, hl: "key" },
              { label: "Google Maps", v: 10 },
              { label: "Instagram", v: 9, hl: "key" },
              { label: "TikTok", v: 9, hl: "key" },
              { label: "Delivery apps", v: 7, hl: "bad" },
            ],
          },
          "Delivery apps come last.",
          "SOCIAL FIRST. DELIVERY APPS LAST."
        ),
        {
          area: "c",
          tone: "gold",
          scene: "dossier",
          props: [{ type: "stat-card", x: 4, y: 16, w: 56, big: "22/28", label: "discover food on Instagram, TikTok or food blogs", sub: "at least one of the three" }],
          chars: [{ id: "sara", x: 64, h: 90, bottom: -8, mood: "excited", pose: "phone", fx: "heart" }],
        },
      ],
    },
  },
  {
    id: "data-handoff",
    chapter: CHAPTER,
    title: "2 · Handoff",
    cue: "Last time they saw a dish online and wanted it (n=28): 10 Googled the restaurant, 7 went to the restaurant, 5 gave up, 4 searched a delivery app, 2 cooked it themselves. Only 4 got to a delivery app; 5 lost the dish. Frustrations rated 4–5 out of 5: generic recommendations 14/28, can't find a dish I saw online 10/28, menus hard to browse 9/28.",
    comic: {
      ...head("2. HANDOFF.", "hero"),
      panels: [
        interview("handoff", "Finding two: the handoff is broken. People see a dish, then leave the app to find it."),
        dataLab(
          "HANDOFF",
          {
            title: "Last time you saw a dish online and wanted it...",
            sub: "28 food lovers · one answer",
            of: 28,
            max: 28,
            items: [
              { label: "Googled the restaurant", v: 10 },
              { label: "Went to the restaurant", v: 7 },
              { label: "Gave up", v: 5, hl: "bad" },
              { label: "Searched a delivery app", v: 4 },
              { label: "Cooked it myself", v: 2 },
            ],
          },
          "Five of them just gave up.",
          "SEE IT. LEAVE. SEARCH. MAYBE ORDER."
        ),
        {
          area: "c",
          tone: "gold",
          scene: "dossier",
          props: [
            {
              type: "stat-card",
              x: 4,
              y: 16,
              w: 56,
              big: "14/28",
              label: "say generic recommendations are a real problem",
              sub: "rated 4 or 5 out of 5",
            },
          ],
          chars: [{ id: "adam", x: 64, h: 90, bottom: -8, mood: "frustrated", pose: "phone", fx: "vein" }],
        },
      ],
    },
  },
  {
    id: "data-features",
    chapter: CHAPTER,
    title: "3 · Features",
    cue: "How important is each feature (share rating it 4–5 out of 5, n=28): order the dish from a post 17 (top, average 3.6/5), personalized recommendations 16, recipes and ingredients 15, save into collections 12, follow restaurants and creators 8. A feed where you can save or order a dish: 15 of 28 rated it 4–5.",
    comic: {
      ...head("3. FEATURES.", "hero"),
      panels: [
        interview("features", "Finding three: the feature they want most is ordering the dish straight from the post."),
        dataLab(
          "FEATURES",
          {
            title: "How important is each feature?",
            sub: "28 food lovers · rated 4 or 5 out of 5",
            of: 28,
            max: 28,
            items: [
              { label: "Order the dish from a post", v: 17, hl: "good" },
              { label: "Personalized recommendations", v: 16 },
              { label: "Recipes and ingredients", v: 15 },
              { label: "Save dishes into collections", v: 12 },
              { label: "Follow restaurants and creators", v: 8 },
            ],
          },
          "Number one: order from the post.",
          "THE CORE OF TASTED IS THE TOP REQUEST."
        ),
        {
          area: "c",
          tone: "blue",
          scene: "tasted",
          phone: { type: "tasted-order", x: 8, top: 8, w: 26, rot: -3 },
          props: [{ type: "stat-card", x: 38, y: 40, w: 32, big: "15/28", label: "want a feed to save or order from" }],
          chars: [{ id: "maya", x: 70, h: 90, bottom: -8, mood: "happy", pose: "cheer" }],
        },
      ],
    },
  },
  {
    id: "data-business",
    chapter: CHAPTER,
    title: "4 · Business",
    cue: "5 food businesses (4 cloud kitchens, 1 casual dining; 2 chefs, 2 managers, 1 owner). Customers find them by word of mouth 4, walk-in 2, delivery apps 2, Google 1, Instagram 1. Can they measure posts turning into orders: yes 2, partially 2, no 1. Interest in an order button on every post: 3 rated 4–5, 2 rated 1, so interest is split. Commission: 1–5% (2), over 15% (2), monthly subscription (1): no pricing conclusion yet.",
    comic: {
      ...head("4. BUSINESS.", "hero"),
      panels: [
        interview("business", "Finding four: restaurants can't see which posts bring orders. Most rely on word of mouth."),
        dataLab(
          "BUSINESS",
          {
            title: "How do customers mainly find you?",
            sub: "5 food businesses · 4 cloud kitchens · pick any",
            of: 5,
            max: 5,
            items: [
              { label: "Word of mouth", v: 4, hl: "key" },
              { label: "Walk-in", v: 2 },
              { label: "Delivery apps", v: 2 },
              { label: "Google", v: 1 },
              { label: "Instagram", v: 1, hl: "bad" },
            ],
          },
          "Word of mouth, not posts.",
          "3 OF 5 CAN'T CLEARLY TRACK POSTS TO ORDERS."
        ),
        {
          area: "c",
          tone: "warm",
          scene: "kitchen",
          props: [
            {
              type: "stat-card",
              x: 4,
              y: 16,
              w: 56,
              big: "3/5",
              label: "very interested in a post with an order button",
              sub: "2 of 5: not interested. Pricing: no consensus yet.",
            },
          ],
          chars: [{ id: "omar", x: 64, h: 90, bottom: -8, mood: "neutral", pose: "shrug", fx: "question" }],
        },
      ],
    },
  },
  {
    id: "data-verdict",
    chapter: CHAPTER,
    title: "5 · Verdict",
    cue: "Would you use Tasted (n=28): definitely 8, probably 10, not sure 5, probably not 5, definitely not 0. 18 of 28 said probably or definitely. In their words: \"Unreadable menu, and weird ingredient names.\" \"Not knowing what to cook.\" \"Breaking the loop and eating something new that I would like.\"",
    comic: {
      ...head("5. VERDICT.", "hero"),
      panels: [
        interview("verdict", "Finding five: 18 of 28 food lovers would probably or definitely use Tasted."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: footage("VERDICT"),
          props: [
            {
              type: "donut",
              x: 30,
              y: 22,
              w: 66,
              big: "18/28",
              label: "would use it",
              items: [
                { label: "Definitely", v: 8, color: "#2F7A52" },
                { label: "Probably", v: 10, color: "#5BAE7E" },
                { label: "Not sure", v: 5, color: "#E8A33D" },
                { label: "Probably not", v: 5, color: "#D9825B" },
              ],
            },
          ],
          front: [{ type: "lab-bench" }],
          chars: [{ id: "mel-hamm", x: -1, h: 62, bottom: 9, mood: "happy", pose: "point" }],
          bubbles: [{ who: "mel-hamm", x: 3, y: 12, w: 26, text: "Nobody said definitely not." }],
          caption: { text: "WOULD YOU USE TASTED? 28 FOOD LOVERS.", pos: "bottom" },
        },
        {
          area: "c",
          tone: "dark",
          scene: "end",
          props: [
            {
              type: "quotes",
              x: 4,
              y: 12,
              w: 62,
              items: ["Unreadable menu, and weird ingredient names.", "Not knowing what to cook.", "Breaking the loop and eating something new that I would like."],
            },
          ],
          chars: [{ id: "karim", x: 68, h: 88, bottom: -8, mood: "happy", hold: "popcorn" }],
        },
      ],
    },
  },
  {
    id: "data-wrap",
    chapter: CHAPTER,
    title: "The data backs the loop",
    cue: "Wrap the survey: each finding maps to a part of Tasted. Be honest about the limits: 33 answers, a pilot, and the restaurant side is split on interest and pricing. The broadcast stays on air.",
    comic: {
      ...head("FOOD NEWS 24. STILL LIVE.", "wide"),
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
            { id: "ghita", x: 5, h: 62, bottom: 6, mood: "happy", hold: "mic" },
            { id: "mel-hamm", x: 64, h: 62, bottom: 6, mood: "excited", hold: "mic" },
          ],
          hud: [{ type: "broadcast", kicker: "INTERVIEW", headline: "THE DATA BACKS THE LOOP", ticker: TICKER }],
          script: [
            { bubble: { who: "Ghita", x: 4, y: 14, w: 36, text: "So the data backs the loop?" } },
            { bubble: { who: "mel-hamm", x: 48, y: 12, w: 46, text: "Discovery is social. The handoff is broken. Tasted closes it." } },
            { bubble: { who: "Ghita", x: 12, y: 38, w: 30, text: "And the restaurants?" } },
            { bubble: { who: "mel-hamm", x: 48, y: 36, w: 46, text: "Interested, but split. No pricing until we know more." } },
          ],
        },
        {
          area: "b",
          tone: "dark",
          scene: "end",
          props: [
            {
              type: "need-map",
              y: 8,
              items: [
                ["Dishes are found on social, not delivery apps (22/28)", "A feed where every post is a dish"],
                ["After seeing a dish, people leave or give up (5/28 gave up)", "Order straight from the post"],
                ["Recommendations feel generic (14/28)", "Likes, comments and friends as the signal"],
                ["Menus are hard to read", "Dish-first posts with a photo"],
                ["Restaurants can't track posts to orders (3/5)", "Orders that start from the post"],
              ],
            },
          ],
          caption: { text: "NEED, MEET SOLUTION.", pos: "top" },
        },
      ],
    },
  },
];
