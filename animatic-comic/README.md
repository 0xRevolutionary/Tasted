# Tasted — comic story (chapters 1–4)

An animated comic-book version of the problem story: a cover and 19 pages, in
four chapters. Chapter 04, "Breaking news" (pages 10–19), introduces the team
and walks through the product loop. The other presentation folders (`animatic/`, `animatic-story/`)
are not touched by this one.

## Run

```bash
cd animatic-comic
npm install
npm run dev -- --port 5175
```

Open `http://127.0.0.1:5175`. The stage is 1920×1080 and scales to the window.
Use `?page=4` to jump to a page, and add `&instant=1` to show it already
filled in (handy when rehearsing).

## Controls

| Action | Control |
| --- | --- |
| Open the comic | **Open the comic** on the cover / `Space` |
| Next page | **Continue** / `Space` / `Enter` / `→` |
| Previous page | **Back** / `←` |
| Presenter cue | **Cue** / `C` |
| Restart | **Restart** (last page) / `R` |
| Voice + sound effects | **Sound off/on** |

Each page plays itself in reading order. Press Continue while it is still
playing and the page fills in at once. Press it again to turn the page.

## What happens on a page

- **Page turn**: the old page lifts off the left spine and flips over in 3D.
  Back flips the previous page in again, already filled in.
- **Chapter title slam** on the first page of each chapter.
- **Panels open one at a time** with a diagonal wipe and a camera push-in. The
  panel being read lifts up a little.
- **The cast pops in** (squash and stretch). Characters blink, breathe and
  gesture (wave, cheer, shrug, point).
- **Phones slide up**. Their rows come in one by one, feeds scroll, view counts
  tick up, hearts pop, and the order button gets tapped and turns into
  "Request sent".
- **SFX** (`PING!`, `SCROLL`, `TAP!`) burst in. Stamps (`THEY DIED.`,
  `THEY LIVED.`) slam down and shake the page.
- **Captions and speech bubbles type letter by letter**. The speaker's mouth
  moves and they bounce while talking. Bubble tails aim at the speaker by
  themselves, and DM bubbles point at the phone.

## Chapter 04 — Breaking news

- **Page 10:** five viewers watch a cooking show, seen from behind the couch.
  The camera drifts toward the TV, and the news cuts in. Press Continue: the
  camera dives into the TV and comes out in the news studio.
- **Page 11:** the anchor (Ghita, a gazelle) introduces the five researchers.
- **Page 12:** file footage of the team cooking Tasted in the lab.
- **Page 13:** the interview with the tech lead (the monkey): "Not an app. A loop."
- **Pages 14–18:** one page per step: Discover, Engage, Connect, Order, Health.
  The monkey gives a one-line intro, then the member who built that step keeps
  "cooking" it in the lab panel for as long as the presenter talks. Talking
  points are on the cue card (`C`).
- **Page 19:** sign-off with the whole team; the viewers have already ordered.

## Cast

Original cozy animal characters, drawn as SVG by `src/villagers.js`. There are
no image files: each panel picks a mood and a pose.

| Character | Animal | Role |
| --- | --- | --- |
| Maya | cat | food lover, the one who finds the dish |
| Adam | dog | "You pick." |
| Sara | rabbit | sends the DM |
| Karim | koala | popcorn, glasses |
| Omar | bear | owner of Atlas Ramen House |
| Hind | sheep | chef |
| Mehdi | mouse | answers the DMs |
| yhossni | lion, smart casual | Product Owner · Discover |
| ataai | monkey, straw hat + red vest | Tech Lead · the interview, Connect |
| motelti | leopard, baggy casual | Project Manager · Health |
| mel-hamm | wolf, tuxedo | Social service · Engage, Connect |
| aamraouy | squirrel, watermelon cap + keffiyeh | Restaurant service · Order |
| Ghita | gazelle | Food News 24 anchor |
| Nora, Ali, Imane, Salma, Yassine | cat, dog, rabbit, sheep, bear | TV viewers |

- **Moods:** `neutral happy excited frustrated bored tired sad surprised dead determined`
- **Poses:** `idle phone hold shrug point wave cheer sprawl hip`
- **Extras:** `fx: question | exclaim | heart | sweat | tear | vein | zzz`,
  `hold: phone | bowl | popcorn | mic | clipboard | ladle | cloche | magnifier | tablet`,
  `back: true` (seen from behind)

`node scripts/export-characters.mjs [mood] [pose]` writes standalone SVGs to
`public/characters/`, for use in slides.

## Editing pages

`src/comic-story.js` (pages 1–9) and `src/chapter4.js` (pages 10–19) hold
every panel, cast member, phone, bubble, caption and SFX. Every position is a %
of the panel. The schema is at the top of `comic-story.js`; chapter 4's extras
(`hud`, `camera`, `script`, `then`, `exit: "tv"`) are documented at the top of
`chapter4.js`.

## Sound

`src/voice.js`:

- `playAnimalese(char, speaker)` plays an Animalese-style blip for each letter
  (vowel formants, with each speaker's pitch from the cast sheet). Swap the body
  for real samples later. The typewriter already calls it per letter.
- `playSfx(name)` plays synthesized effects: page, pop, ping, thud, whoosh,
  tap, tada, sad. It uses no audio files.

## Contact sheet

With the dev server running:

```bash
node scripts/capture.mjs http://127.0.0.1:5175
```

This writes one PNG per page to `captures/` (ignored by git), rebuilds
`contact-sheet.png`, and fails if the page logged console errors.
