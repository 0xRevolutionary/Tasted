# Tasted — comic presentation handoff

This document hands off the **comic-style animated presentation** for improvement.
It is written for a coding agent (Claude) that will edit the existing project.

The goal is to raise the visual and animation quality of the first **three
chapters** while preserving the story, cast, pacing and the existing defense
versions.

---

## 1. Project context

**Tasted** is a social food discovery and ordering prototype built for the 1337
Common Core — Transcendence.

The core product thesis:

> People do not know what they want to eat. Social feeds create appetite, but
> delivery apps are where the order happens. There is no bridge between the two.
> Tasted makes the post the menu and puts the order in the feed.

The comic presentation exists to make that problem concrete and memorable.

The repo also contains:

- `animatic/` — full 2.5D defense presentation
- `animatic-story/` — earlier visual story cut
- `animatic-comic/` — **this project**, the comic-style validation cut
- `Tasted - Prototype Defense - v4.pptx` — deck backup
- `comic inspiration/` — reference comic pages (do not copy their character style)

**Do not modify `animatic/` or `animatic-story/`.** Work only inside
`animatic-comic/` unless the user explicitly asks otherwise.

---

## 2. Current status

- Branch: `feat/comic-polish` (made from `docs/defense-presentation` at `fed36f4`).
- Pass 2, the "comic polish" pass, is done: new cast, page turns, animated
  panels, typed captions and bubbles, comic controls and cover. See §6.
- The story copy is unchanged. Small additions: Maya's "Best Friday ever." and
  the "THEY LIVED." stamp on page 9, and the closing narration moved from a
  bubble into a caption.

- Pass 3 added **Chapter 04 — Breaking news** (pages 10–19) from
  `next_chapters.md`. Pages 1–9 are untouched: same data, and they render the
  same HTML as before (checked against the pass 2 code).

- Pass 4 added **Chapter 05 — Behind the scenes** (pages 20–26) from
  `5th_chap.md`, and changed page 19 from a sign-off into a "stay with us"
  tease, so the news broadcast keeps running through the rest of the slides.
  Pages 1–18 are unchanged.

- Pass 5 added **Chapter 07 — The data** (then pages 27–33, now 30–36) from `7th_chap.md`
  and the survey CSV, plus page navigation (clickable progress squares and a
  page index on `P`). Pages 1–26 are unchanged.

- Pass 6 added **Chapter 06 — The demo** (pages 27–29) from `6th_chap.md`,
  built around the recorded walkthrough `tasted-user-flow.mp4`. Chapter 07 moved
  to pages 30–36, content unchanged. Pages 1–26 are unchanged.

- Pass 7 added a **title card before every chapter** and a closing
  **Epilogue — Good night** page (`src/cards.js`). Story pages keep their
  content; their numbers shift (now 44 pages). Numbers in the pass notes
  above are the numbers at the time.

The comic has a **cover + 7 chapters + epilogue, 44 animated pages**:

| Page | Chapter | Purpose |
|---:|---|---|
| 1 | 01 — The Couch | Title card |
| 2 | 01 — The Couch | Two couples, Friday 8:10 PM, “What do we eat?” |
| 3 | 01 — The Couch | Delivery apps show menus, not inspiration |
| 4 | 01 — The Couch | Instagram inspiration → search → no order → “They died.” |
| 5 | 02 — The Kitchen | Title card |
| 6 | 02 — The Kitchen | Same Friday, 8:12 PM at Atlas Ramen House |
| 7 | 02 — The Kitchen | Viral post, manual DMs, 2 orders, 25% commission |
| 8 | 02 — The Kitchen | 11:58 PM, empty restaurant, “Attention isn’t an order.” |
| 9 | 03 — The Bridge | Title card |
| 10 | 03 — The Bridge | The same post inside Tasted: menu item + order |
| 11 | 03 — The Bridge | The loop: Discover → Engage → Connect → Order |
| 12 | 03 — The Bridge | They ordered, watched the movie, lived; “From scroll to table.” |
| 13 | 04 — Breaking news | Title card |
| 14 | 04 — Breaking news | Five viewers seen from behind; the news cuts in; camera dives into the TV |
| 15 | 04 — Breaking news | Gazelle anchor (Ghita, Food News 24) + the five researchers, one card each |
| 16 | 04 — Breaking news | File footage: the team cooking Tasted in the lab |
| 17 | 04 — Breaking news | Interview with the tech lead (monkey): “Not an app. A loop.” |
| 18 | 04 — Breaking news | 1 · Discover — lion (yhossni, PO) |
| 19 | 04 — Breaking news | 2 · Engage — wolf (mel-hamm, social) |
| 20 | 04 — Breaking news | 3 · Connect — monkey + wolf (ataai, mel-hamm) |
| 21 | 04 — Breaking news | 4 · Order — squirrel (aamraouy, restaurant) |
| 22 | 04 — Breaking news | 5 · Health — leopard (motelti, PM) |
| 23 | 04 — Breaking news | "Stay with us": the tech lead hands over to the PM (no sign-off) |
| 24 | 05 — Behind the scenes | Title card |
| 25 | 05 — Behind the scenes | The anchor interviews the PM (leopard); kanban "the plan" |
| 26 | 05 — Behind the scenes | 1 · Split — by bounded context, one owner per flow |
| 27 | 05 — Behind the scenes | 2 · Rhythm — weekly sync, daily Discord, blocker triage |
| 28 | 05 — Behind the scenes | 3 · Review — branch per feature, one review, 90+ merges |
| 29 | 05 — Behind the scenes | 4 · Milestones — foundation, core loop, real-time + health, hardening |
| 30 | 05 — Behind the scenes | 5 · Freeze — feature freeze, clean-stack test |
| 31 | 05 — Behind the scenes | "More after the break"; the broadcast stays on |
| 32 | 06 — The demo | Title card |
| 33 | 06 — The demo | "Can we see the real app?" The squirrel wakes their desktop; Continue dives into the monitor |
| 34 | 06 — The demo | The desktop: the video window opens and the 2:29 walkthrough plays |
| 35 | 06 — The demo | Back in the studio; "Does anyone want it?"; viewers see "Up next: the proof" |
| 36 | 07 — The data | Title card |
| 37 | 07 — The data | The anchor interviews the wolf: 33 answers, 28 lovers + 5 businesses |
| 38 | 07 — The data | 1 · Discovery — 22/28 on social; delivery apps last |
| 39 | 07 — The data | 2 · Handoff — 10 Googled, 7 went, 5 gave up, 4 delivery app |
| 40 | 07 — The data | 3 · Features — order from the post is #1 (17/28) |
| 41 | 07 — The data | 4 · Business — word of mouth; can't track posts to orders; split interest |
| 42 | 07 — The data | 5 · Verdict — 18/28 would use Tasted; open answers |
| 43 | 07 — The data | Need → solution map; the broadcast stays on |
| 44 | Epilogue — Good night | OFF AIR; happy viewers; Tasted Town map loops forever (Q&A background) |

Contact sheet: `animatic-comic/contact-sheet.png`

---

## 3. Run and verify

```bash
cd animatic-comic
npm install
npm run dev -- --port 5175
```

Open `http://127.0.0.1:5175`.

Build check:

```bash
npm run build
```

Controls:

| Action | Control |
|---|---|
| Start | **Open the comic** on the cover |
| Next page | `Continue` / `Space` / `Enter` / `→` |
| Previous page | `Back` / `←` |
| Presenter cue | `Cue` / `C` |
| Restart | `Restart` (last page) / `R` |
| Voice + SFX | `Sound off/on` |

If you press Continue while a bubble is typing, the first click completes the
text; the next click advances.

---

## 4. File map

```text
animatic-comic/
├── index.html                 # stage, book container, comic controls, cue card
├── src/
│   ├── main.js                # page flow, 3D page turn, keys, ?page= deep link
│   ├── comic-story.js         # chapters 1–3 (schema at top); assembles all steps
│   ├── cards.js               # chapter title cards + the closing page (town map loop)
│   ├── chapter4.js            # pages 14–23: breaking news, team, the five-step loop
│   ├── chapter5.js            # pages 25–31: the PM interview, how the team worked
│   ├── chapter6.js            # pages 33–35: the app demo (video on the squirrel's desktop)
│   ├── chapter7.js            # pages 37–43: the survey interview
│   ├── comic.js               # cover + page renderer, scenery/props/phones, timeline, bubble tails
│   ├── villagers.js           # cast generator: species, moods, poses, held items, ghosts
│   ├── voice.js               # Animalese-style blips per speaker + synthesized SFX
│   └── style.css              # book, panels, scenery, props, phones, bubbles, controls
├── scripts/
│   ├── capture.mjs            # screenshots every page + rebuilds contact-sheet.png
│   └── export-characters.mjs  # writes public/characters/*.svg from villagers.js
├── public/
│   ├── characters/            # exported SVGs (not used by the page itself)
│   ├── fonts/                 # Bangers + Baloo 2
│   └── app/ramen.jpg          # dish photo prop
├── contact-sheet.png
└── README.md
```

The leftover `panels.js` and `overlays.js` and the three.js stage are gone.

---

## 5. Visual direction

- **Cast:** original cozy animal characters with chibi proportions: huge round
  head, tiny body, dot eyes with highlights, blush. Soft fills with a
  same-hue outline, no black ink. They are drawn as SVG from parts, so every
  panel picks a mood and a pose. They are not copied from any game or from
  `comic inspiration/`.
- **Tasted palette:** navy, blue, cream, terracotta, light blue, with yellow
  for captions and red for alerts and stamps.
- **Comic language:** a paper page with a spine, thick panel borders with
  offset shadows, halftone scenery, yellow caption boxes, name-tagged speech
  bubbles, Bangers SFX and stamps, focus bursts, speed lines, rain.

---

## 6. What pass 2 changed (and what is left)

Done:
- **Characters:** 7 distinct species and silhouettes, 10 moods, 9 poses, held
  phone/bowl/popcorn. Lying "dead" bodies with X eyes, plus ghosts with halos
  rising out of them. Blinking, breathing, wave/cheer/shrug/point loops, and
  mouth flaps while talking.
- **Composition:** reworked every page. Phones sit beside the characters (not
  over faces), and phone text scales with the phone (container queries).
  Fixed page 1C, 2, 5C, 7C and 9B. The death panel is a real scene: couch,
  cobwebs, calendar, TV "Still deciding…".
- **Animation:** 3D page turns, chapter title slam, panels revealed in reading
  order (wipe + push-in), cast pop-in, phone slide-in and screen animations,
  SFX bursts, stamp slam with page shake, typed captions and bubbles with
  auto-aimed tails.
- **Audio:** per-speaker Animalese-style placeholder and synthesized SFX
  (page, pop, ping, thud, tap, tada, sad, whoosh), behind the Sound toggle.
- **Shell:** comic cover, comic buttons, panel-style progress pips, chapter gaps.
- **Performance:** idle motion runs on composited HTML wrappers, not inside
  the SVGs. No blend modes, and no animated backgrounds.

Still open:
- Real Animalese samples (replace the body of `playAnimalese`).
- Video export (MP4). The capture script only makes stills.
- Optional: 3D characters, if the 2D cut is ever replaced.

---

## 6b. What pass 3 added (chapter 04)

- **Team cast** (`villagers.js`): lion `yhossni` (blazer, smart casual),
  monkey `ataai` (straw hat, red open vest, sash, shorts, sandals: a costume
  nod, no names or logos from the series), leopard `motelti` (oversized hoodie,
  baggy pants), wolf `mel-hamm` (tuxedo, bow tie), squirrel `aamraouy`
  (watermelon cap, keffiyeh), gazelle `ghita` (reporter). Five TV viewers:
  `nora ali imane salma yassine`. New: tails, `back: true` (seen from behind),
  held `mic clipboard ladle cloche magnifier tablet`.
- **Scenes/props** (`comic.js`): `tvroom studio lab dossier`; big TV with a
  show that cuts to breaking news, couch back, news desk, studio screen,
  armchairs, lab bench, cauldron, falling ingredients, recipe card, five-step
  loop with the team, and one looping "cooking" prop per step: `search-cards`,
  `post-plates` + `comments`, `chat-pipe`, `order-pass`, `scale`. Phones:
  `tasted-search`, `health`.
- **Broadcast graphics** (`hud`): LIVE bug, lower third, scrolling ticker;
  "REC" file-footage frame; the five-step loop bar with the active step.
- **Timeline**: `camera` (slow pan/zoom per panel), `script` (exact order of
  captions, bubbles and SFX), `then` (an SFX or bubble switches the panel's
  state, e.g. the TV cutting to the news; also applied on instant/finish).
- **TV zoom transition** (`main.js`): a step with `exit: "tv"` dives into its
  `.bigtv-screen` (pan + zoom, static burst) instead of turning the page.
- **Presenting pages 18–22** (pages 14–18 when written): each page plays the monkey's one-line intro, then
  holds while the lab panel keeps looping, so the real tech lead can talk as
  long as needed. Talking points are on the cue card (`C`).

## 6c. What pass 4 added (chapter 05)

- The PM interview mirrors the tech lead's: `interview()` panel with a step
  bar (`loop-hud` with custom `items`), a looping behind-the-scenes panel, and
  a result panel. Content and cue-card talking points come from the v4 deck,
  slides 49–51 and their speaker notes.
- New props: `kanban`, `split-pie`, `owner-tags`, `week-board`, `pr-pass`,
  `git-graph`, `milestones`, `freezer`, `terminal`; phone `team-chat`;
  `bigtv` accepts `live: true` and `title` (the TV already on the news).
- Progress pips are smaller so 26 pages fit in the control bar.
- The broadcast is meant to continue: new chapters should open on Food News 24
  and end on a tease, not a sign-off.

## 6d. What pass 5 added (chapter 07 + navigation)

- Survey interview with the wolf. Every figure is from
  ` Sondage food (2 min).csv`; the derivation is in the cue texts and the
  header of `chapter7.js`. Keep it honest: N=33 pilot, restaurant answers are
  split, no pricing conclusions.
- New props: `bar-chart` (animated bars, `hl: good | key | bad`), `donut`,
  `stat-card`, `quotes` (cycling), `need-map`.
- Navigation: progress squares are buttons (click to jump); **Pages** / `P`
  opens a page index grouped by chapter; `Esc` closes it. Jumps use the
  normal page turn and play the page from the start.

## 6e. What pass 6 added (chapter 06, the demo)

- `public/video/tasted-user-flow.mp4` (copied from the repo root; H.264,
  1280×800, 2:29, no audio track) and its poster `-poster.jpg` (first frame).
  Kept as MP4: a GIF would be far bigger and lossy. Plays muted, so autoplay
  is always allowed.
- `exit: "screen"` dives into the `.dm-screen` of the `desk-monitor` prop, the
  same transition as `exit: "tv"` (main.js `ZOOM_EXITS`) but ending on a soft
  glow instead of static.
- New scene `desktop`; new props `desk-top`, `desk-monitor` (wakes on
  `then: "wake"`), `desk-icons`, `video-window`, `webcam`; new HUD `live-bug`.
- `video-window` opens on `then: "open"` and starts its video then
  (`data-play-on`). `wireVideos` in comic.js drives the clock, progress bar
  and the chapter chips (`DEMO_CHAPTERS` in chapter6.js, seconds into the
  video). `mediaControl` handles `K` (pause/play, also a click on the video),
  `J` / `L` (∓10 s). Leaving the page pauses the video.
- To swap the recording: replace the MP4 and poster, then retime
  `DEMO_CHAPTERS`.

## 6f. What pass 7 added (title cards + epilogue)

- `withCards()` in `cards.js` inserts a card before the first page of each
  chapter (keyed by the `chapter` string). A card is a one-panel page with
  `comic.card: true` (hides the page header) and the `chapter-card` HUD
  (number badge, slammed title, teaser), plus that chapter's cast.
- `CLOSING` (page 44, layout `closing`: two small panels left, the map
  right). The `town-map` prop renders places, residents' faces (`faceSvg`),
  roads radiating from Tasted HQ, the river and the bridge, delivery dots,
  and one pop-up + drawn link + pulse per event. The loop is CSS only:
  `--cycle` 30 s, `--slot` 3 s, event `i` starts at `i × 3 s`; the keyframe
  percentages assume about ten events.
- Slimmer progress squares (44 pages).

## 7. Improvement priorities (next pass)

1. Rehearse on the real presentation machine at full screen. Adjust the pacing
   in `animateComic` (type speed, pauses) if pages feel long.
2. Plug in real Animalese samples.
3. Optional MP4 export: record `?page=N` runs with Playwright video.

---

## 8. Page-by-page intent

Use `src/comic-story.js` for exact copy and panel data. The intent below is what
must survive an edit.

### Page 2 — The Couch
Establish Maya & Adam hosting, Sara & Karim arriving, a movie night, and the
question. The fridge is empty, the phones are out, nobody has an answer.
Panel A is the wide couch shot. Panel B is the fridge. Panel C is the group with
phones.

### Page 3 — The Apps
The delivery apps show the same menus and no inspiration. Adam & Maya on one
phone; Sara & Karim on another; the group scrolls and still cannot decide.
The phones should be legible but not cover the characters’ faces.

### Page 4 — Friction + death
Maya sees the ramen on social; Sara asks where to order; Adam finds it is not on
delivery. The death panel is the punchline: months later, they never agreed,
never ordered, never watched the movie, **they died**. Keep it darkly funny, no
gore.

### Page 6 — The Kitchen
Omar and Hind plate the new dish; the post lands; the same DM from Sara arrives
at Mehdi’s phone. The cross-cut is the point: the consumer and provider see the
same failed handoff.

### Page 7 — Manual chaos
Mehdi handles DMs and calls by hand; Omar has two orders; the invoice shows 25%
commission. The line is “We made people hungry. We didn’t make it easy to eat.”

### Page 8 — 11:58 PM
Omar alone in the empty restaurant. The close-up carries the emotional low
point. “Attention isn’t an order.”

### Page 10 — The Bridge
The same post inside Tasted: the post is anchored to the menu item, the order
button is in the feed, Maya taps, Omar sees the request. “Finally.”

### Page 11 — The Loop
Discover, Engage, Connect, Order. Each panel should show the action, not just a
label. Keep the four captions short.

### Page 12 — The Ending
The same four friends, same Friday, now with dinner and a movie. “They ordered.
They watched the movie.” Close on “From scroll to table.” and the loop chips.

### Pages 25–31 — Chapter 05, Behind the scenes
The same broadcast. The anchor interviews the PM (leopard) about how the team
managed the work, in the same format as the tech lead: one pausable page per
part of the process (split, rhythm, review, milestones, freeze). Keep the PM's
lines short; the real PM talks over the footage. Page 26 goes to a break.

### Pages 14–23 — Chapter 04, Breaking news
New arc. Over the shoulder of five viewers, the TV is the focal point; the
news interrupts, and the camera zooms into the TV (keep this transition). The
gazelle anchor presents the five researchers (the team, one animal each), lab
footage shows them cooking the solution, and the monkey (tech lead) walks
through Discover, Engage, Connect, Order, Health, one page each, with the
responsible member cooking that step. Keep those pages short so the presenter
can talk over them.

---

## 9. Data schema

Full schema at the top of `src/comic-story.js`. Summary:

```js
{
  id, chapter, title, cue,
  comic: {
    chapterNo: "CHAPTER 01", chapterTitle: "THE COUCH", pageCaption: "FRIDAY. 8:10 PM.",
    layout: "hero" | "grid3" | "top3bottom" | "grid4" | "wide",
    panels: [{
      area: "a", tone: "warm" | "dusk" | "cool" | "kitchen" | "dark" | "blue",
      scene: "living" | "fridge" | "kitchen" | "night" | "tasted" | "death" | "end",
      fx: "burst" | "speed" | "glow" | "rain" | "vignette",
      props: [...], front: [...],              // couch, tv, lamp, fridge, ramen, rail, chairs, …
      chars: [{ id: "maya", x: 4, h: 58, bottom: 6, mood: "happy", pose: "phone", fx: "question" }],
      ghosts: [{ id, x, h, bottom }],
      phone: { type: "tasted-post", x: 46, top: 3, w: 50, rot: 3 },
      bubbles: [{ who: "Maya", x: 3, y: 4, w: 42, text: "I found it.", kind: "speech" | "phone" }],
      caption: { text, pos: "top" | "bottom", x, w },
      sfx: [{ text: "PING!", x, y, rot, size, color, kind: "pop" | "stamp", at: "start" | "end", sound }],
    }],
  },
}
```

All positions are % of the panel. Characters are 2:3 boxes, so the face sits
at roughly 26–70% of the box height.

Character IDs: `maya`, `adam`, `sara`, `karim`, `omar`, `hind`, `mehdi`.

Phone types: `delivery`, `delivery-two`, `social`, `tag`, `search`,
`analytics`, `dm`, `dm-flood`, `invoice`, `tasted-post`, `tasted-tap`,
`tasted-order`, `tasted-engage`, `queue`, `chat`.

---

## 10. Technical notes

- Plain Vite + JavaScript + HTML/CSS + GSAP. No React, no three.js.
- The stage is fixed at 1920×1080 and scaled by `resize()` in `main.js`.
- `animateComic(root)` returns `{ finish, isTyping, cancel }`. `finish()`
  kills every tween it started and moves the page to its final state.
- `layoutBubbles(page)` runs after a page is in the DOM, to aim the tails.
- The page turn uses `#book` perspective, with `.page-face` and `.page-back`
  both set to `backface-visibility: hidden`.
- Fonts are local in `public/fonts`.
- In dev, `window.__comic` exposes `goToStep`, `nextStep`, `finish` and
  `steps`. The capture script uses it.

---

## 11. Acceptance criteria

Before handing back:

- 3 chapters, 9 pages, story intact.
- No walls of text; all dialogue is in speech bubbles.
- Characters are consistent, distinct, and not copied from the inspiration.
- No faces are cropped or hidden by phones/bubbles.
- Phone screens and captions are readable at 1920×1080.
- Typewriter + voice toggle + skip behavior still work.
- Controls Start/Continue/Back/Cue/Voice/Restart still work.
- `npm run build` passes.
- No console errors.
- `animatic/` and `animatic-story/` untouched.
- Update `contact-sheet.png` if the layout changes.

---

## 12. What not to do

- Do not copy the comic inspiration’s realistic character designs or exact
  dialogue.
- Do not turn the pages into slides with paragraphs.
- Do not remove the manual pauses.
- Do not replace the Tasted palette with a generic comic palette.
- Do not add copyrighted Animalese/game audio unless the user provides it.
- Do not modify the older presentation versions.
- Do not commit `node_modules` or `dist`.

---

## 13. Suggested next steps for Claude

1. Run `npm run dev -- --port 5175` and `node scripts/capture.mjs` to see the
   current state.
2. Make content changes in `src/comic-story.js`, and add new expressions or
   poses in `src/villagers.js` (`eyes`, `mouth`, `POSES`).
3. After any layout change, re-run the capture script and check that no faces
   are cropped and no bubbles overlap.
