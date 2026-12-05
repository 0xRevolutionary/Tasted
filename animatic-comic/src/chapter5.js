/*
 * Tasted — comic story, chapter 05: Behind the scenes (pages 25–31).
 *
 * The broadcast from chapter 04 keeps going: the anchor now interviews the PM
 * (motelti, the leopard) about how the team ran the project. Same format as
 * the tech lead's interview: an intro page, then one page per part of the
 * process, each with the PM's one-line answer, a looping "behind the scenes"
 * panel, and a result panel. Content comes from the v4 defense deck,
 * slides 49–51 (team split, how we worked, meetings/milestones/deadlines).
 *
 * Uses the same schema as chapter4.js. New props: kanban, split-pie,
 * owner-tags, week-board, pr-pass, git-graph, milestones, freezer, terminal.
 * New phone: team-chat. `loop-hud` takes custom `items`.
 */

const CHAPTER = "05 · Behind the scenes";
const head = (pageCaption, layout) => ({
  chapterNo: "CHAPTER 05",
  chapterTitle: "BEHIND THE SCENES",
  pageCaption,
  layout,
});
const TICKER =
  "FOOD NEWS 24  ·  INTERVIEW: THE PM BEHIND TASTED  ·  FIVE PEOPLE, SIX SERVICES, ONE LOOP  ·  90+ MERGES FROM ALL FIVE MEMBERS  ·  FEATURE FREEZE HOLDS";
const STEPS = ["Split", "Rhythm", "Review", "Milestones", "Freeze"];

/* The interview panel that opens every process page: the PM explains. */
const interview = (active, text) => ({
  area: "b",
  tone: "blue",
  scene: "studio",
  chars: [{ id: "motelti", x: 1, h: 94, bottom: -8, mood: "happy", hold: "mic" }],
  hud: [{ type: "loop-hud", items: STEPS, active }],
  bubbles: [{ who: "motelti", x: 38, y: 20, w: 58, text }],
});
const footage = (label) => [{ type: "footage", label: `BEHIND THE SCENES · ${label}` }];

export const chapter5 = [
  /* ================================================================ */
  /* CHAPTER 05 — BEHIND THE SCENES                                    */
  /* ================================================================ */
  {
    id: "pm-interview",
    chapter: CHAPTER,
    title: "The PM interview",
    cue: "motelti (PM) takes the mic. From here, each page is one part of how we ran the project: play it, then talk over the footage as long as you need.",
    comic: {
      ...head("FOOD NEWS 24. THE SECOND INTERVIEW.", "wide"),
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
            { id: "motelti", x: 64, h: 62, bottom: 6, mood: "happy", hold: "mic" },
          ],
          hud: [{ type: "broadcast", kicker: "INTERVIEW", headline: "motelti · PROJECT MANAGER, TASTED", ticker: TICKER }],
          script: [
            { bubble: { who: "Ghita", x: 4, y: 14, w: 40, text: "Five people, six services, one deadline. How?" } },
            { bubble: { who: "motelti", x: 52, y: 14, w: 42, text: "A plan. And a lot of Discord." } },
            { bubble: { who: "Ghita", x: 26, y: 36, w: 26, text: "Walk us through it." } },
            { bubble: { who: "motelti", x: 54, y: 36, w: 40, text: "Five moves. Like the product, it loops." } },
          ],
        },
        {
          area: "b",
          tone: "dark",
          scene: "end",
          props: [{ type: "kanban" }],
          caption: { text: "THE PLAN.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "split",
    chapter: CHAPTER,
    title: "1 · Split",
    cue: "motelti presents SPLIT (deck: \"Five people, one loop\"). We split by bounded context, not by layer. Each person owns a service and a flow; the frontend was shared. Clear ownership, fewer handoffs.",
    comic: {
      ...head("1. SPLIT.", "hero"),
      panels: [
        interview("split", "Step one: Split. By bounded context, not by layer. One owner per flow."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: footage("SPLIT"),
          props: [{ type: "split-pie", x: 42, y: 20, w: 42 }],
          front: [{ type: "lab-bench" }],
          chars: [{ id: "motelti", x: 0, h: 62, bottom: 9, mood: "determined", pose: "point" }],
          bubbles: [{ who: "motelti", x: 6, y: 12, w: 28, text: "Five slices. Five owners." }],
          caption: { text: "SERVICES SPLIT FIVE WAYS. FRONTEND SHARED.", pos: "bottom" },
        },
        {
          area: "c",
          tone: "gold",
          scene: "dossier",
          chars: [
            { id: "yhossni", x: -2, h: 64, bottom: 14, mood: "happy" },
            { id: "ataai", x: 18, h: 64, bottom: 14, mood: "happy" },
            { id: "motelti", x: 38, h: 64, bottom: 14, mood: "happy" },
            { id: "mel-hamm", x: 58, h: 64, bottom: 14, mood: "happy" },
            { id: "aamraouy", x: 78, h: 64, bottom: 14, mood: "happy" },
          ],
          props: [{ type: "owner-tags", y: 4, items: ["Search", "Identity", "Health", "Social", "Restaurant"] }],
          caption: { text: "ONE OWNER PER FLOW.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "rhythm",
    chapter: CHAPTER,
    title: "2 · Rhythm",
    cue: "motelti presents RHYTHM (deck: \"Meetings, milestones, deadlines\"). A weekly sync for progress and blockers, Discord every day, blockers triaged the same day, demo checkpoints along the way.",
    comic: {
      ...head("2. RHYTHM.", "hero"),
      panels: [
        interview("rhythm", "Step two: Rhythm. A weekly sync, Discord every day, and blockers triaged the same day."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: footage("RHYTHM"),
          props: [{ type: "week-board", x: 34, y: 22, w: 62 }],
          front: [{ type: "lab-bench" }],
          chars: [{ id: "motelti", x: 0, h: 62, bottom: 9, mood: "happy", hold: "clipboard" }],
          bubbles: [{ who: "motelti", x: 4, y: 12, w: 28, text: "Blocked? Fixed by Wednesday." }],
          caption: { text: "WEEKLY SYNC · DAILY CHECK-INS · BLOCKER TRIAGE", pos: "bottom" },
        },
        {
          area: "c",
          tone: "blue",
          scene: "tasted",
          chars: [{ id: "aamraouy", x: 60, h: 92, bottom: -8, mood: "happy", pose: "phone" }],
          phone: { type: "team-chat", x: 14, top: 8, w: 30, rot: -2 },
          caption: { text: "THE TEAM CHAT NEVER SLEEPS.", pos: "top", x: 50 },
        },
      ],
    },
  },
  {
    id: "review",
    chapter: CHAPTER,
    title: "3 · Review",
    cue: "motelti presents REVIEW (deck: \"How we worked\"). Every feature on a branch, one peer review before merge, integration tested on main. Tools: GitHub issues and PRs, Discord, a shared backlog, demo rehearsals. 90+ merge commits from all five members.",
    comic: {
      ...head("3. REVIEW.", "hero"),
      panels: [
        interview("review", "Step three: Review. Every feature on its own branch. One review before it touches main."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: footage("REVIEW"),
          props: [{ type: "pr-pass", y: 0 }],
          chars: [
            { id: "aamraouy", x: 2, h: 52, bottom: 12, mood: "excited", hold: "cloche" },
            { id: "mel-hamm", x: 36, h: 54, bottom: 12, mood: "determined", hold: "ladle" },
          ],
          bubbles: [
            { who: "aamraouy", x: 4, y: 12, w: 28, text: "PR's up!" },
            { who: "mel-hamm", x: 40, y: 12, w: 32, text: "Tested. Approved." },
          ],
        },
        {
          area: "c",
          tone: "gold",
          scene: "dossier",
          props: [{ type: "git-graph", x: 4, y: 6, w: 62 }],
          chars: [{ id: "ataai", x: 70, h: 84, bottom: -6, mood: "happy", pose: "point", flip: true }],
          caption: { text: "INTEGRATION TESTED ON MAIN.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "milestones",
    chapter: CHAPTER,
    title: "4 · Milestones",
    cue: "motelti presents MILESTONES. Foundation (auth, Docker, boundaries), core loop (feed, search, orders), real-time + health, then hardening (tests, legal, demo). Demo checkpoints along the way. Swap in the real dates if you have them.",
    comic: {
      ...head("4. MILESTONES.", "hero"),
      panels: [
        interview("milestones", "Step four: Milestones. Foundation, core loop, real-time and health, then hardening."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: footage("MILESTONES"),
          props: [{ type: "milestones", y: 40 }],
          chars: [
            { id: "motelti", x: 0, h: 38, bottom: 0, mood: "determined", pose: "point" },
            { id: "ataai", x: 78, h: 38, bottom: 0, mood: "excited", pose: "cheer" },
          ],
          bubbles: [{ who: "motelti", x: 4, y: 12, w: 30, text: "Four milestones. No surprises." }],
        },
        {
          area: "c",
          tone: "blue",
          scene: "studio",
          props: [{ type: "studio-screen", x: 30, y: 30, w: 40, title: "DEMO #3", sub: "Checkpoint passed" }],
          chars: [
            { id: "yhossni", x: 0, h: 82, bottom: -6, mood: "excited", pose: "cheer" },
            { id: "mel-hamm", x: 74, h: 82, bottom: -6, mood: "happy", pose: "wave", flip: true },
          ],
          caption: { text: "DEMO CHECKPOINTS ALONG THE WAY.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "freeze",
    chapter: CHAPTER,
    title: "5 · Freeze",
    cue: "motelti presents FREEZE. We froze features before the demo, then tested from a clean state: docker compose down -v, then up --build, before submission.",
    comic: {
      ...head("5. FREEZE.", "hero"),
      panels: [
        interview("freeze", "Step five: Freeze. No new features before the demo. Then one clean-stack test."),
        {
          area: "a",
          tone: "lab",
          scene: "lab",
          hud: footage("FREEZE"),
          props: [{ type: "freezer", x: 35, y: 8, w: 30 }],
          chars: [
            { id: "aamraouy", x: -2, h: 56, bottom: 4, mood: "sad", fx: "sweat" },
            { id: "motelti", x: 68, h: 58, bottom: 4, mood: "determined", pose: "hip", flip: true },
          ],
          script: [
            { bubble: { who: "aamraouy", x: 4, y: 12, w: 28, text: "Just one more feature?" } },
            { bubble: { who: "motelti", x: 66, y: 12, w: 26, text: "Frozen." } },
            { sfx: { text: "CLUNK!", x: 44, y: 6, rot: -8, size: 52, color: "#7FA2FF", sound: "thud" } },
          ],
        },
        {
          area: "c",
          tone: "gold",
          scene: "dossier",
          props: [
            {
              type: "terminal",
              x: 4,
              y: 10,
              w: 62,
              lines: ["$ docker compose down -v", "$ docker compose up --build", "[OK] all services healthy", "[OK] sign in, feed, chat, order"],
            },
          ],
          chars: [{ id: "ataai", x: 72, h: 84, bottom: -6, mood: "excited", pose: "cheer" }],
          caption: { text: "ONE CLEAN-STACK TEST BEFORE SUBMISSION.", pos: "top" },
        },
      ],
    },
  },
  {
    id: "after-the-break",
    chapter: CHAPTER,
    title: "After the break",
    cue: "Wrap the PM interview. The broadcast stays on air: the anchor sends it to a break, and the viewers keep watching. Continue into the rest of the presentation.",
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
            { id: "motelti", x: 64, h: 62, bottom: 6, mood: "excited", hold: "mic" },
          ],
          hud: [{ type: "broadcast", kicker: "INTERVIEW", headline: "motelti · PROJECT MANAGER, TASTED", ticker: TICKER }],
          script: [
            { bubble: { who: "Ghita", x: 4, y: 14, w: 38, text: "A plan, a rhythm, and a freezer." } },
            { bubble: { who: "motelti", x: 52, y: 14, w: 42, text: "And 90+ merges from all five of us." } },
            { bubble: { who: "Ghita", x: 8, y: 36, w: 46, text: "Stay with us. More after the break." } },
          ],
        },
        {
          area: "b",
          tone: "night",
          scene: "tvroom",
          props: [{ type: "bigtv", x: 8, y: 40, w: 84, live: true, title: "BACK AFTER THE BREAK" }],
          front: [{ type: "couchback", x: 0, w: 100 }],
          chars: [
            { id: "nora", back: true, x: 0, h: 40, bottom: 9 },
            { id: "ali", back: true, x: 34, h: 42, bottom: 8, tilt: 6 },
            { id: "imane", back: true, x: 68, h: 40, bottom: 9, tilt: -5 },
          ],
          bubbles: [
            { who: "Nora", x: 4, y: 12, w: 44, text: "They froze features?" },
            { who: "Ali", x: 54, y: 12, w: 40, text: "Respect." },
          ],
          caption: { text: "MEANWHILE...", pos: "top" },
        },
      ],
    },
  },
];
