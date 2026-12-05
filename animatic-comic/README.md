# Tasted — comic story (chapters 1–3)

An animated comic-book version of the problem story: a cover and 9 pages, in
three chapters. The other presentation folders (`animatic/`, `animatic-story/`)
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

- **Moods:** `neutral happy excited frustrated bored tired sad surprised dead determined`
- **Poses:** `idle phone hold shrug point wave cheer sprawl hip`
- **Extras:** `fx: question | exclaim | heart | sweat | tear | vein | zzz`, `hold: phone | bowl | popcorn`

`node scripts/export-characters.mjs [mood] [pose]` writes standalone SVGs to
`public/characters/`, for use in slides.

## Editing pages

`src/comic-story.js` is the single source of truth: panels, cast, phones,
bubbles, captions and SFX. Every position is a % of the panel. The schema is at
the top of that file.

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
