# Tasted — comic story (chapters 1–3)

A new animated comic-book version of the problem story. It keeps the existing
`animatic/` and `animatic-story/` versions untouched and uses a new toy-like
character style that mixes Animal Crossing proportions with the Tasted palette.

Each page is an animated comic panel. Speech bubbles type letter-by-letter like
Animal Crossing dialogue; the **Voice** button enables a placeholder blip so the
timing is ready for the real Animalese samples later.

## Run

```bash
cd animatic-comic
npm install
npm run dev
```

The stage is 1920×1080 and scales to the browser window.

## Controls

| Action | Control |
| --- | --- |
| Start | **Start the walkthrough** |
| Next page | **Continue** / `Space` / `Enter` / `→` |
| Previous page | **Back** / `←` |
| Presenter cue | **Cue** / `C` |
| Restart | **Restart** / `R` |
| Animalese placeholder | **Voice off/on** |

If you press Continue while a bubble is still typing, the first click completes
the text; the next click advances.

## Chapters

### Chapter 1 — The Couch
Two couples, Maya & Adam and Sara & Karim, try to plan a chill night in:
movie, food, no decisions. Delivery apps show menus, not inspiration. Instagram
shows a ramen reel, but there is no order path. They never agree, never order,
never watch the movie. The final panel is the comic “they died” punchline.

### Chapter 2 — The Kitchen
The same Friday, 8:12 PM at Atlas Ramen House. Omar and Hind post the new dish.
The post gets 40.2k views and 3.1k likes. Sara’s DM arrives, but the restaurant is
not on the delivery app. Mehdi answers messages by hand. The queue gets two
orders, the aggregator takes 25%, and nobody owns the customer.

### Chapter 3 — The Bridge
The same post inside Tasted: the post is anchored to the menu item, the order
button is in the feed, Maya taps, and Omar sees the request. The loop closes:
Discover → Engage → Connect → Order.

## Visual system

- New toy-like SVG characters in `public/characters/` — soft gradients, rounded
  proportions, no ink outlines. Distinct from the comic inspiration.
- Bold comic panels, halftone texture, yellow caption boxes, speech bubbles and
  sound effects.
- `Bangers` for comic display type and `Baloo 2` for dialogue.
- Comic pages are HTML/CSS; the app screenshots are not used in these three
  chapters. The ramen image is reused as the dish prop.

## Animalese timing

`src/voice.js` has a placeholder triangle-wave blip fired per visible character.
Replace `playAnimalese()` with the real Animalese samples later; the typewriter
already calls it on every character, so the timing is in place.

## Note

This is a validation cut of the first three chapters, not the final full
presentation. The earlier `animatic/` (full defense) and `animatic-story/`
(visual story) remain available.
