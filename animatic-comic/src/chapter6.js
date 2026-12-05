/*
 * Tasted — comic story, chapter 06: The demo (pages 33–35).
 *
 * The broadcast keeps going. The anchor asks for a concrete showcase, and the
 * squirrel (aamraouy) opens their desktop. On Continue the camera zooms
 * through the monitor (step `exit: "screen"`), the desktop fills the page,
 * the recorded walkthrough opens in a window and plays.
 *
 * The video is public/video/tasted-user-flow.mp4 (H.264, 1280×800, 2:29, no
 * audio). It stays an MP4: a GIF of it would be many times larger and lose
 * colour. While it plays: click it or press K to pause, J / L to skip 10 s.
 * The chips under it follow the video (see DEMO_CHAPTERS).
 */

const CHAPTER = "06 · The demo";
const head = (pageCaption, layout) => ({
  chapterNo: "CHAPTER 06",
  chapterTitle: "THE DEMO",
  pageCaption,
  layout,
});
const TICKER =
  "FOOD NEWS 24  ·  LIVE DEMO: TASTED, START TO FINISH  ·  SIGN IN, FEED, SEARCH, ORDER, POST, CHAT, HEALTH  ·  ONE APP, ONE LOOP";

/* Where each part of the walkthrough starts, in seconds of the video. */
const DEMO_CHAPTERS = [
  { t: 0, label: "Sign in" },
  { t: 9, label: "Feed" },
  { t: 38, label: "Search" },
  { t: 53, label: "Restaurants" },
  { t: 59, label: "Order" },
  { t: 75, label: "My orders" },
  { t: 88, label: "Post" },
  { t: 113, label: "Chat" },
  { t: 130, label: "Health" },
  { t: 140, label: "Back to feed" },
];

export const chapter6 = [
  /* ================================================================ */
  /* CHAPTER 06 — THE DEMO                                             */
  /* ================================================================ */
  {
    id: "demo-ask",
    chapter: CHAPTER,
    title: "Show us",
    cue: "The anchor asks for the real thing. aamraouy (the squirrel) wakes their desktop. Press Continue and the camera dives into the screen.",
    exit: "screen",
    comic: {
      ...head("FOOD NEWS 24. THE LIVE DEMO.", "wide"),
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
            { id: "aamraouy", x: 64, h: 62, bottom: 6, mood: "excited", hold: "mic" },
          ],
          hud: [{ type: "broadcast", kicker: "LIVE DEMO", headline: "aamraouy · RESTAURANT SERVICE, TASTED", ticker: TICKER }],
          script: [
            { bubble: { who: "Ghita", x: 4, y: 14, w: 40, text: "Enough talk. Can we see the real app?" } },
            { bubble: { who: "aamraouy", x: 52, y: 14, w: 42, text: "Right now. It's on my desktop." } },
            { bubble: { who: "Ghita", x: 10, y: 36, w: 40, text: "No slides? No mockups?" } },
            { bubble: { who: "aamraouy", x: 54, y: 36, w: 40, text: "Just the app, start to finish." } },
          ],
        },
        {
          area: "b",
          tone: "dark",
          scene: "studio",
          props: [{ type: "desk-top" }, { type: "desk-monitor", x: 17, y: 19, w: 70 }],
          chars: [{ id: "aamraouy", back: true, x: -4, h: 54, bottom: -14, tilt: -4 }],
          script: [
            { caption: { text: "ONE CLICK LATER...", pos: "top" } },
            { sfx: { text: "CLICK!", x: 72, y: 20, rot: 8, size: 46, color: "#7FA2FF", sound: "tap", then: "wake" } },
            { bubble: { who: "aamraouy", x: 6, y: 16, w: 56, text: "Viewers, eyes on my screen." } },
          ],
        },
      ],
    },
  },
  {
    id: "demo-video",
    chapter: CHAPTER,
    title: "The app, live",
    cue: "The walkthrough plays (2:29). Talk over it: sign in, feed (follow, like, comment), search, restaurants, order from a menu, my orders, create a post, chat, health, then the new post in the feed. Click the video or press K to pause; J / L skip 10 s back or forward. Continue when you're done.",
    comic: {
      ...head("ON aamraouy'S DESKTOP.", "full"),
      panels: [
        {
          area: "a",
          tone: "dark",
          scene: "desktop",
          props: [
            { type: "desk-icons" },
            {
              type: "video-window",
              src: "video/tasted-user-flow.mp4",
              title: "tasted-user-flow.mp4",
              start: 1,
              chapters: DEMO_CHAPTERS,
            },
            { type: "webcam" },
          ],
          chars: [{ id: "aamraouy", x: 86, h: 30, bottom: 3, mood: "happy", pose: "wave", flip: true }],
          hud: [{ type: "live-bug", label: "LIVE DEMO" }],
          script: [
            { sfx: { text: "CLICK CLICK!", x: 7, y: 26, rot: -8, size: 40, color: "#FFD76A", sound: "tap", then: "open" } },
            { bubble: { who: "aamraouy", x: 76, y: 16, w: 22, text: "The real app. Recorded on our stack." } },
          ],
        },
      ],
    },
  },
  {
    id: "demo-wrap",
    chapter: CHAPTER,
    title: "Up next",
    cue: "Back in the studio. The loop in one sentence: discover, engage, connect, order. Then hand over to the data: does anyone actually want this?",
    comic: {
      ...head("FOOD NEWS 24. BACK IN THE STUDIO.", "wide"),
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
            { id: "ghita", x: 5, h: 62, bottom: 6, mood: "surprised", hold: "mic" },
            { id: "aamraouy", x: 64, h: 62, bottom: 6, mood: "happy", hold: "mic" },
          ],
          hud: [{ type: "broadcast", kicker: "LIVE DEMO", headline: "aamraouy · RESTAURANT SERVICE, TASTED", ticker: TICKER }],
          script: [
            { bubble: { who: "Ghita", x: 4, y: 14, w: 42, text: "From a post to an order, in one app." } },
            { bubble: { who: "aamraouy", x: 52, y: 14, w: 42, text: "Discover, engage, connect, order. One loop." } },
            { bubble: { who: "Ghita", x: 6, y: 36, w: 46, text: "Pretty. But does anyone actually want it?" } },
            { bubble: { who: "aamraouy", x: 56, y: 36, w: 38, text: "We asked. Our data's next." } },
          ],
        },
        {
          area: "b",
          tone: "night",
          scene: "tvroom",
          props: [{ type: "bigtv", x: 8, y: 40, w: 84, live: true, title: "UP NEXT: THE PROOF" }],
          front: [{ type: "couchback", x: 0, w: 100 }],
          chars: [
            { id: "nora", back: true, x: 0, h: 40, bottom: 9 },
            { id: "ali", back: true, x: 34, h: 42, bottom: 8, tilt: 6 },
            { id: "imane", back: true, x: 68, h: 40, bottom: 9, tilt: -5 },
          ],
          bubbles: [
            { who: "Imane", x: 4, y: 12, w: 46, text: "I can order from the post?" },
            { who: "Ali", x: 54, y: 12, w: 40, text: "Signing up. Now." },
          ],
          caption: { text: "MEANWHILE...", pos: "top" },
        },
      ],
    },
  },
];
