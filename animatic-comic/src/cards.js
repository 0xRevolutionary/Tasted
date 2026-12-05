/*
 * Tasted — comic story: chapter title cards and the closing page.
 *
 * withCards(pages) puts a full-page "Chapter X: title" card in front of the
 * first page of every chapter. CARDS is keyed by the chapter string the pages
 * already carry, so a card groups with its chapter in the progress squares
 * and the page index.
 *
 * CLOSING is the last page: the broadcast signs off, the viewers are won
 * over, and a top-down map of the whole town loops forever, popping up who
 * did what on Tasted. The map loop is pure CSS (gated on `.cpanel.live`), so
 * it can run in the background during the jury's questions.
 */

const CARDS = {
  "01 · The couch": {
    no: "01",
    title: "The couch",
    teaser: "Friday night. Four friends. One question.",
    tone: "warm",
    scene: "living",
    chars: [
      { id: "maya", x: 6, h: 50, bottom: -6, mood: "surprised", pose: "shrug" },
      { id: "adam", x: 28, h: 48, bottom: -6, mood: "bored", pose: "phone" },
      { id: "sara", x: 54, h: 50, bottom: -6, mood: "frustrated", pose: "idle" },
      { id: "karim", x: 76, h: 48, bottom: -6, mood: "tired", pose: "phone", flip: true },
    ],
    cue: "Title card. Chapter 01: the problem, from the food lover's couch.",
  },
  "02 · The kitchen": {
    no: "02",
    title: "The kitchen",
    teaser: "Across town, a restaurant doing everything by hand.",
    tone: "warm",
    scene: "kitchen",
    chars: [
      { id: "omar", x: 12, h: 52, bottom: -6, mood: "tired", pose: "phone" },
      { id: "hind", x: 42, h: 52, bottom: -6, mood: "determined", pose: "hold" },
      { id: "mehdi", x: 70, h: 50, bottom: -6, mood: "surprised", pose: "phone", flip: true },
    ],
    cue: "Title card. Chapter 02: the same problem, from the restaurant's side.",
  },
  "03 · The bridge": {
    no: "03",
    title: "The bridge",
    teaser: "What if the post was the menu?",
    tone: "blue",
    scene: "tasted",
    chars: [
      { id: "maya", x: 10, h: 52, bottom: -6, mood: "excited", pose: "phone" },
      { id: "omar", x: 66, h: 52, bottom: -6, mood: "excited", pose: "cheer", flip: true },
    ],
    cue: "Title card. Chapter 03: Tasted bridges the two sides.",
  },
  "04 · Breaking news": {
    no: "04",
    title: "Breaking news",
    teaser: "The night the news cut in.",
    tone: "blue",
    scene: "studio",
    chars: [
      { id: "yhossni", x: 0, h: 42, bottom: -6, mood: "happy", pose: "wave" },
      { id: "ataai", x: 15, h: 42, bottom: -6, mood: "excited", pose: "cheer" },
      { id: "ghita", x: 41.5, h: 46, bottom: -6, mood: "happy", hold: "mic" },
      { id: "motelti", x: 30, h: 42, bottom: -6, mood: "happy" },
      { id: "mel-hamm", x: 56, h: 42, bottom: -6, mood: "happy", pose: "wave" },
      { id: "aamraouy", x: 71, h: 42, bottom: -6, mood: "excited", pose: "cheer", flip: true },
    ],
    cue: "Title card. Chapter 04: Food News 24 interrupts, the team and the product loop.",
  },
  "05 · Behind the scenes": {
    no: "05",
    title: "Behind the scenes",
    teaser: "How five people pulled it off.",
    tone: "lab",
    scene: "lab",
    chars: [
      { id: "motelti", x: 36, h: 54, bottom: -6, mood: "determined", hold: "clipboard" },
    ],
    cue: "Title card. Chapter 05: the PM on how the team worked.",
  },
  "06 · The demo": {
    no: "06",
    title: "The demo",
    teaser: "No slides. Just the app.",
    tone: "dark",
    scene: "desktop",
    chars: [{ id: "aamraouy", x: 38, h: 54, bottom: -6, mood: "excited", pose: "point" }],
    cue: "Title card. Chapter 06: the recorded walkthrough of the real app.",
  },
  "07 · The data": {
    no: "07",
    title: "The data",
    teaser: "Does anyone actually want this?",
    tone: "gold",
    scene: "dossier",
    chars: [{ id: "mel-hamm", x: 38, h: 54, bottom: -6, mood: "determined", hold: "magnifier" }],
    cue: "Title card. Chapter 07: the survey, 33 answers.",
  },
};

function cardStep(chapter, c) {
  return {
    id: `card-${c.no}`,
    chapter,
    title: `Title: ${c.title}`,
    cue: c.cue,
    comic: {
      card: true,
      chapterNo: `CHAPTER ${c.no}`,
      chapterTitle: c.title.toUpperCase(),
      pageCaption: "",
      layout: "full",
      panels: [
        {
          area: "a",
          tone: c.tone,
          scene: c.scene,
          fx: "burst",
          chars: c.chars,
          hud: [{ type: "chapter-card", no: c.no, title: c.title, teaser: c.teaser }],
        },
      ],
    },
  };
}

/** Inserts a title card before the first page of every chapter in CARDS. */
export function withCards(pages) {
  const out = [];
  pages.forEach((page, i) => {
    const card = CARDS[page.chapter];
    if (card && (i === 0 || pages[i - 1].chapter !== page.chapter)) out.push(cardStep(page.chapter, card));
    out.push(page);
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Closing page                                                        */
/* ------------------------------------------------------------------ */

/* Places on the town map (x, y = % of the map, centre of the building). */
const PLACES = {
  home: { x: 18, y: 22, label: "Maya & Adam's", kind: "house" },
  couch: { x: 20, y: 70, label: "Nora's couch", kind: "house" },
  atlas: { x: 72, y: 18, label: "Atlas Ramen", kind: "food" },
  nonna: { x: 82, y: 50, label: "Nonna's Table", kind: "food" },
  casa: { x: 68, y: 76, label: "Casa Sol", kind: "food" },
  studio: { x: 44, y: 76, label: "FN24 studio", kind: "studio" },
  hq: { x: 46, y: 46, label: "Tasted HQ", kind: "hq" },
};

/*
 * Who does what, in loop order. One event every 3 s (the CSS cycle is
 * events × 3 s and assumes about ten of them). kind: discover | engage |
 * connect | order | health, which sets the colour.
 */
const EVENTS = [
  { who: "maya", from: "home", to: "atlas", kind: "order", text: "ordered the ramen from the post" },
  { who: "omar", from: "atlas", to: "home", kind: "order", text: "accepted the order: ready in 20 min" },
  { who: "sara", from: "home", to: "nonna", kind: "engage", text: "liked Creamy Tomato Rigatoni ♥" },
  { who: "ali", from: "couch", to: "casa", kind: "order", text: "ordered Black Bean Tostadas" },
  { who: "imane", from: "couch", to: "nonna", kind: "connect", text: "→ Nora: \"Friday? Nonna's Table.\"" },
  { who: "karim", from: "home", to: "atlas", kind: "engage", text: "commented \"Saving this for the weekend.\"" },
  { who: "ghita", from: "studio", to: "casa", kind: "discover", text: "found Casa Sol in the feed" },
  { who: "salma", from: "couch", to: "hq", kind: "health", text: "logged dinner: 640 kcal" },
  { who: "adam", from: "home", to: "atlas", kind: "connect", text: "followed Atlas Ramen" },
  { who: "hind", from: "atlas", to: "couch", kind: "discover", text: "posted tonight's special" },
];

export const CLOSING = {
  id: "good-night",
  chapter: "Epilogue · Good night",
  title: "Good night",
  cue: "The broadcast signs off and the viewers are won over. The town map on the right loops forever: leave this page up during the jury's questions.",
  comic: {
    chapterNo: "EPILOGUE",
    chapterTitle: "GOOD NIGHT",
    pageCaption: "MEANWHILE, ALL OVER TOWN...",
    layout: "closing",
    panels: [
      {
        area: "a",
        tone: "blue",
        scene: "studio",
        chars: [{ id: "ghita", x: 36, h: 66, bottom: 10, mood: "happy", pose: "wave" }],
        hud: [{ type: "broadcast", kicker: "GOOD NIGHT", headline: "THAT'S ALL FROM FOOD NEWS 24", ticker: "FOOD NEWS 24  ·  TASTED: FROM SCROLL TO TABLE  ·  THANK YOU FOR WATCHING  ·  " }],
        script: [
          { bubble: { who: "Ghita", x: 4, y: 12, w: 60, text: "That's all for tonight. Good night!" } },
          { sfx: { text: "OFF AIR", x: 54, y: 24, rot: -8, size: 56, kind: "stamp", color: "#e0453a" } },
        ],
      },
      {
        area: "b",
        tone: "night",
        scene: "tvroom",
        chars: [
          { id: "nora", x: -2, h: 62, bottom: -4, mood: "happy", pose: "phone" },
          { id: "ali", x: 18, h: 64, bottom: -4, mood: "excited", pose: "cheer" },
          { id: "imane", x: 39, h: 62, bottom: -4, mood: "happy", pose: "phone" },
          { id: "salma", x: 59, h: 62, bottom: -4, mood: "excited", pose: "cheer" },
          { id: "yassine", x: 79, h: 64, bottom: -4, mood: "happy", pose: "phone", flip: true },
        ],
        script: [
          { bubble: { who: "Ali", x: 4, y: 8, w: 44, text: "Ramen's on its way!" } },
          { bubble: { who: "Imane", x: 52, y: 8, w: 44, text: "Following three new places." } },
        ],
        caption: { text: "THE VIEWERS? CONVINCED.", pos: "bottom" },
      },
      {
        area: "c",
        tone: "warm",
        scene: "plain",
        props: [{ type: "town-map", places: PLACES, events: EVENTS }],
        caption: { text: "TASTED TOWN · LIVE", pos: "top" },
      },
    ],
  },
};
