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

- Branch: `docs/defense-presentation`
- Last commit: `c77cf6b` — `feat: add animated defense presentations and comic story`
- The branch has been pushed to `origin/docs/defense-presentation`.
- Create a new branch for improvements, for example:
  `feat/comic-polish`.
- Do not amend or force-push the existing commit.

The current comic version has **3 chapters, 9 animated pages**:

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
| Start | Start button |
| Next page | `Continue` / `Space` / `Enter` / `→` |
| Previous page | `Back` / `←` |
| Presenter cue | `Cue` / `C` |
| Restart | `Restart` / `R` |
| Voice placeholder | `Voice off/on` |

If you press Continue while a bubble is typing, the first click completes the
text; the next click advances.

---

## 4. File map

```text
animatic-comic/
├── index.html                 # shell, controls, intro, cue panel
├── src/
│   ├── main.js                # scene/step controller, comic branch, typing skip
│   ├── comic-story.js         # 9 pages of comic data (source of truth for content)
│   ├── comic.js               # page renderer, panels, phones, typewriter
│   ├── voice.js               # placeholder Animalese blip + voice toggle
│   ├── panels.js              # legacy mock panels from the earlier story version
│   ├── overlays.js            # legacy overlay renderer from the earlier version
│   └── style.css              # all comic/panel/character/intro styling
├── public/
│   ├── characters/            # maya, adam, sara, karim, omar, hind, mehdi SVGs
│   ├── fonts/                 # Bangers + Baloo 2
│   └── app/ramen.jpg          # dish photo prop
├── contact-sheet.png
└── README.md
```

`panels.js` and `overlays.js` are leftover from `animatic-story/`. The comic
pages do not use them. They are still imported by `main.js`; you can remove the
dead paths if simplifying the shell, but do not break the existing controls.

---

## 5. Visual direction

The current version is a **2D toy-like comic**:

- New rounded characters, soft gradients, no black ink outlines.
- Animal Crossing proportions: large head, small body, dot eyes, simple smile.
- Tasted palette: navy, blue, cream, terracotta, light blue.
- Comic pages: bold borders, halftone, yellow caption boxes, Bangers display type,
  Baloo 2 dialogue.

Do **not** copy the character designs or exact dialogue from
`comic inspiration/`. The inspiration is for panel rhythm and comic language
only.

The long-term direction could be actual 3D characters inside the panels, but the
current 2D cut is intentionally fast and readable. If you introduce 3D, keep the
same cast, story and page structure.

---

## 6. Known weaknesses to improve

These are the main reasons the current cut is a validation version, not a final
presentation.

### Character art
- Faces are very similar; expressions are limited to one smile.
- Poses are static; no arms holding phones, no pointing, no slumped “dead” pose.
- The “they died” panel uses grayscale/tilted smiling characters; it reads as a
  joke but not strongly as a comic death panel.
- Clothing and silhouettes are simple; the cast could be more distinct.

### Panel composition
- Several panels are sparse or crowded:
  - Page 1 panel C has only two characters and lots of empty space.
  - Page 2 phones cover characters; the phone content is small.
  - Page 5 panel C was crowded; phone and Omar overlap.
  - Page 7 panel C crops Omar; page 8 panels feel empty.
  - Page 9 right panel is mostly empty.
- Phone text is 8–10 px inside the prop; readable at full size but not ideal.
- Some speech bubbles cover faces or extend awkwardly.

### Animation
- Animation is limited to panel clip-in, character bob, and typewriter.
- No panel-to-panel camera moves, page turns, or comic SFX.
- No character gestures beyond a small bob.
- No sound effects (ping, scroll, sigh), only placeholder voice blips.

### Animalese
- The typewriter calls `playAnimalese()` per character, but the current sound is a
  synthesized triangle-wave placeholder.
- Replace with the real Animalese samples when the user provides them.
- Keep the per-character timing and punctuation pauses.

### Shell / presentation
- Controls are still the app-style bottom bar, not comic-styled.
- Intro characters are small and partly washed by the gradient.
- No responsive/mobile layout beyond scaling the 1920×1080 stage.
- No video export.

---

## 7. Improvement priorities

Suggested order:

1. **Character art and expressions.** Give each character a distinct silhouette,
   one or two poses, and expressions for neutral, happy, frustrated, dead.
2. **Panel composition.** Fix crops and overlaps; use the panel space
   intentionally. More action, fewer empty areas.
3. **Animation.** Add panel wipes/page transitions, character gestures, phone
   screen slide-ins, SFX text pops.
4. **Animalese audio.** Integrate real samples or a better placeholder; keep the
   voice toggle and per-character hook.
5. **Comic shell.** Make Continue/Back/Cue/Voice feel like part of the comic
   (caption boxes or comic buttons), not an app toolbar.
6. **Export.** Optional: render pages to MP4 or a PDF contact sheet.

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

A comic page in `src/comic-story.js`:

```js
{
  id: "page-id",
  chapter: "01 · The couch",
  title: "Page title for the presenter cue",
  cue: "Presenter prompt",
  scene: "comic",
  comic: {
    chapterNo: "CHAPTER 01",
    chapterTitle: "THE COUCH",
    pageCaption: "FRIDAY. 8:10 PM.",
    layout: "hero" | "grid3" | "top3bottom" | "grid4" | "wide",
    panels: [
      {
        area: "a",
        tone: "warm" | "cool" | "kitchen" | "dark" | "blue",
        chars: [
          { id: "maya", left: 4, height: 78, flip: false, dead: false }
        ],
        phone: { type: "delivery", left: 55, bottom: 4 },
        bubbles: [
          { who: "Maya", side: "left", top: 5, text: "What do we eat?" }
        ],
        caption: { text: "FOUR FRIENDS. ONE QUESTION.", pos: "bottom" },
        sfx: { text: "SCROLL", left: 62, top: 34 },
        prop: "couch" | "fridge" | "death" | "ramen" | "rail" | "empty" | "loop"
      }
    ]
  }
}
```

Character IDs: `maya`, `adam`, `sara`, `karim`, `omar`, `hind`, `mehdi`.

Phone types: `delivery`, `delivery-two`, `social`, `tag`, `search`,
`analytics`, `dm`, `invoice`, `tasted-post`, `tasted-order`, `queue`, `chat`.

---

## 10. Technical notes

- Plain Vite + JavaScript + HTML/CSS + GSAP. No React.
- The stage is fixed at 1920×1080 and scaled by `resize()` in `main.js`.
- `comic.js` renders the page and runs the typewriter. `animateComic()` returns
  `{ finish, isTyping, cancel }`.
- `main.js` handles the `scene: "comic"` branch, hides the 3D/phone stage, and
  shows the comic page in `#overlay-layer`.
- The `Continue` button is enabled during typing so the first click can finish
  the text; `nextStep()` checks `comicController.isTyping()`.
- `voice.js` exposes `setVoiceEnabled`, `isVoiceEnabled`, `playAnimalese`.
  Replace the placeholder blip with real samples later.
- Fonts are local in `public/fonts`; do not rely on Google Fonts at runtime.
- `npm run build` must pass.
- No console errors should be introduced.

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

## 13. Suggested first pass for Claude

1. Open `contact-sheet.png` and the nine pages.
2. Fix the worst panel compositions first: page 1C, page 2 phones, page 5C,
   page 7C, page 9B.
3. Add expressions/poses to the characters, especially:
   - frustrated/indecisive for chapter 1,
   - tired/hopeful for chapter 2,
   - relieved/happy for chapter 3,
   - a proper “dead” pose for page 3.
4. Add one or two panel transitions and character gestures.
5. Improve phone prop legibility.
6. Re-run the build and capture a new contact sheet.
