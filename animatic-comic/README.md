# Tasted — comic story (chapters 1–7 + epilogue)

An animated comic-book version of the problem story: a cover and 44 pages.
Every chapter opens on a full-page title card ("Chapter 04: Breaking news"),
and the comic closes on a "Good night" page whose town map loops forever.
Chapter 04, "Breaking news" (pages 14–23), introduces the team
and walks through the product loop. Chapter 05, "Behind the scenes" (pages
25–31), stays on the same broadcast: the anchor interviews the PM about how the
team ran the project. Chapter 06, "The demo" (pages 33–35), plays the recorded
app walkthrough on the squirrel's desktop, and chapter 07, "The data" (pages
37–43), interviews the wolf about the survey. The broadcast never signs off, so it can carry on into
the rest of the presentation. The other presentation folders (`animatic/`, `animatic-story/`)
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
| Jump to any page | click a progress square, or **Pages** / `P` for the page index (`Esc` closes) |
| Demo video (page 34) | click it or `K` to pause/play · `J` / `L` back/forward 10 s · click a chip to jump |
| Restart | **Restart** (last page) / `R` |
| Voice + sound effects | **Sound off/on** |

Each page plays itself in reading order. Press Continue while it is still
playing and the page fills in at once. Press it again to turn the page.

**Page 4 holds its punchline.** The first three panels fill in automatically;
then the page waits. The death panel and its `THEY DIED.` stamp play only when
you press Continue, so you can time the reveal with the talk. Press Continue
again to turn to Chapter 2.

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

- **Page 14:** five viewers watch a cooking show, seen from behind the couch.
  The camera drifts toward the TV, and the news cuts in. Press Continue: the
  camera dives into the TV and comes out in the news studio.
- **Page 15:** the anchor (Ghita, a gazelle) introduces the five researchers.
- **Page 16:** file footage of the team cooking Tasted in the lab.
- **Page 17:** the interview with the tech lead (the monkey): "Not an app. A loop."
- **Pages 18–22:** one page per step: Discover, Engage, Connect, Order, Health.
  The monkey gives a one-line intro, then the member who built that step keeps
  "cooking" it in the lab panel for as long as the presenter talks. Talking
  points are on the cue card (`C`).
- **Page 23:** "Stay with us": the anchor teases the next segment, and the tech
  lead hands over to the PM. No sign-off.

## Chapter 05 — Behind the scenes

Same format as the tech lead's interview, with the PM (motelti, the leopard).
The content comes from the v4 defense deck, slides 49–51.

- **Page 25:** the PM joins the anchor: "Five moves. Like the product, it loops."
  A kanban board shows the plan.
- **Pages 26–30:** one page per part of the process, each pausable like
  pages 18–22:
  - **Split:** by bounded context, one owner per flow, frontend shared.
  - **Rhythm:** weekly sync, Discord every day, blockers triaged the same day.
  - **Review:** a branch per feature, one review before merge, 90+ merges.
  - **Milestones:** foundation, core loop, real-time + health, hardening.
  - **Freeze:** feature freeze, then one clean-stack test.
- **Page 31:** the interview wraps, "More after the break", and the viewers
  keep watching.

## Chapter 06 — The demo

- **Page 33:** the anchor asks for the real app; aamraouy (the squirrel) wakes
  their desktop. Press Continue and the camera dives into the monitor.
- **Page 34:** the desktop fills the page. The file opens in a window and
  `public/video/tasted-user-flow.mp4` plays (2:29, no sound): sign in, feed,
  search, restaurants, order, my orders, post, chat, health, back to the feed.
  The chips under the video follow along and jump when clicked. The presenter
  webcam sits in the corner. The video stops when you turn the page.
- **Page 35:** back in the studio: "Does anyone actually want it?" and the
  viewers see "Up next: the proof".

The video stays an MP4 (H.264): a GIF of 2.5 minutes would be many times
larger and lose quality. To swap in a new recording, replace the MP4 (and its
`-poster.jpg`, the first frame) and adjust the chip times in `DEMO_CHAPTERS`
at the top of `src/chapter6.js`.

## Chapter 07 — The data

The anchor interviews mel-hamm (the wolf) about the survey
(` Sondage food (2 min).csv` at the repo root: 33 answers, Nov 26 – Dec 5,
28 food lovers and 5 food businesses, all consented to anonymous use). Same
format as the other interviews; figures and talking points are on the cue card.

- **Page 37:** "We asked. 33 people, in nine days."
- **Page 38 · Discovery:** 22/28 discover food on Instagram, TikTok or food
  blogs; delivery apps come last (7/28).
- **Page 39 · Handoff:** last time they wanted a dish seen online, 10 Googled
  the restaurant, 7 went there, 5 gave up, 4 used a delivery app.
- **Page 40 · Features:** ordering from the post is the top feature (17/28
  rate it 4–5 out of 5).
- **Page 41 · Business:** word of mouth for 4 of 5; 3 of 5 can't clearly track
  posts to orders; interest in an order button and pricing are split.
- **Page 42 · Verdict:** 18/28 would probably or definitely use Tasted; quotes.
- **Page 43:** each finding mapped to what Tasted does.

It is a pilot survey: present it as directional, not as a market study.

## Title cards

Pages 1, 5, 9, 13, 24, 32 and 36 are full-page chapter cards: "Chapter 0X",
the title slammed in, a one-line teaser, and that chapter's cast. They live
in `src/cards.js` (`CARDS`), keyed by each page's `chapter` string, and are
inserted automatically in front of each chapter's first page.

## Epilogue — Good night (page 44)

- **Broadcast over:** "That's all for tonight. Good night!" and an OFF AIR
  stamp.
- **The viewers:** all five, phones out, won over.
- **Tasted Town · Live:** a top-down map of the whole story world (Maya &
  Adam's, Nora's couch, Atlas Ramen, Nonna's Table, Casa Sol, the FN24 studio,
  Tasted HQ, the river and the bridge), with each place's residents. Every
  3 seconds someone does something on Tasted: their face pops up with what
  they did, and a line draws to the place it touched (colour = discover,
  engage, connect, order, health). Delivery dots run along the roads. It
  loops forever in pure CSS, so leave this page up during the jury's
  questions. Edit the places and events in `PLACES` / `EVENTS` in
  `src/cards.js`.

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

`src/comic-story.js` (pages 2–12, chapters 1–3), `src/chapter4.js` (pages 14–23),
`src/chapter5.js` (pages 25–31), `src/chapter6.js` (pages 33–35),
`src/chapter7.js` (pages 37–43) and `src/cards.js` (title cards + page 44) hold
every panel, cast member, phone, bubble, caption and SFX. Every position is a %
of the panel. The schema is at the top of `comic-story.js`; chapter 4's extras
(`hud`, `camera`, `script`, `then`, `exit: "tv"`) are documented at the top of
`chapter4.js`; chapter 6 adds `exit: "screen"` and the `video-window` prop.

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
