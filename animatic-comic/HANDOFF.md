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

The comic has a **cover + 3 chapters, 9 animated pages**:

| Page | Chapter | Purpose |
|---:|---|---|
| 1 | 01 — The Couch | Two couples, Friday 8:10 PM, “What do we eat?” |
| 2 | 01 — The Couch | Delivery apps show menus, not inspiration |
| 3 | 01 — The Couch | Instagram inspiration → search → no order → “They died.” |
| 4 | 02 — The Kitchen | Same Friday, 8:12 PM at Atlas Ramen House |
| 5 | 02 — The Kitchen | Viral post, manual DMs, 2 orders, 25% commission |
| 6 | 02 — The Kitchen | 11:58 PM, empty restaurant, “Attention isn’t an order.” |
| 7 | 03 — The Bridge | The same post inside Tasted: menu item + order |
| 8 | 03 — The Bridge | The loop: Discover → Engage → Connect → Order |
| 9 | 03 — The Bridge | They ordered, watched the movie, lived; “From scroll to table.” |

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
│   ├── comic-story.js         # 9 pages of comic data (source of truth, schema at top)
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

## 7. Improvement priorities (next pass)

1. Rehearse on the real presentation machine at full screen. Adjust the pacing
   in `animateComic` (type speed, pauses) if pages feel long.
2. Plug in real Animalese samples.
3. Optional MP4 export: record `?page=N` runs with Playwright video.

---

## 8. Page-by-page intent

Use `src/comic-story.js` for exact copy and panel data. The intent below is what
must survive an edit.

### Page 1 — The Couch
Establish Maya & Adam hosting, Sara & Karim arriving, a movie night, and the
question. The fridge is empty, the phones are out, nobody has an answer.
Panel A is the wide couch shot. Panel B is the fridge. Panel C is the group with
phones.

### Page 2 — The Apps
The delivery apps show the same menus and no inspiration. Adam & Maya on one
phone; Sara & Karim on another; the group scrolls and still cannot decide.
The phones should be legible but not cover the characters’ faces.

### Page 3 — Friction + death
Maya sees the ramen on social; Sara asks where to order; Adam finds it is not on
delivery. The death panel is the punchline: months later, they never agreed,
never ordered, never watched the movie, **they died**. Keep it darkly funny, no
gore.

### Page 4 — The Kitchen
Omar and Hind plate the new dish; the post lands; the same DM from Sara arrives
at Mehdi’s phone. The cross-cut is the point: the consumer and provider see the
same failed handoff.

### Page 5 — Manual chaos
Mehdi handles DMs and calls by hand; Omar has two orders; the invoice shows 25%
commission. The line is “We made people hungry. We didn’t make it easy to eat.”

### Page 6 — 11:58 PM
Omar alone in the empty restaurant. The close-up carries the emotional low
point. “Attention isn’t an order.”

### Page 7 — The Bridge
The same post inside Tasted: the post is anchored to the menu item, the order
button is in the feed, Maya taps, Omar sees the request. “Finally.”

### Page 8 — The Loop
Discover, Engage, Connect, Order. Each panel should show the action, not just a
label. Keep the four captions short.

### Page 9 — The Ending
The same four friends, same Friday, now with dinner and a movie. “They ordered.
They watched the movie.” Close on “From scroll to table.” and the loop chips.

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
