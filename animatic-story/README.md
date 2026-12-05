# Tasted — 2.5D problem story

A visual story cut of the Tasted presentation. It keeps the current full
presentation untouched and focuses on **showing the problem concretely**:
Maya sees a dish, leaves the app, searches, opens a delivery app, gives up;
Omar gets reach but no orders; the creator gets attention but no connection.
Then it bridges the gap with the Tasted loop and proves it with real app
screenshots.

Each beat pauses for the presenter. No voiceover, no autoplay.

## Run

```bash
cd animatic-story
npm install
npm run dev
```

The stage is designed at 1920×1080 and scales to the browser window.

## Controls

| Action | Control |
| --- | --- |
| Start | **Start the walkthrough** |
| Next beat | **Continue** / `Space` / `Enter` / `→` |
| Previous beat | **Back** / `←` |
| Presenter cue | **Cue** / `C` |
| Restart | **Restart** / `R` |

## The 15 beats

1. A dish she wants — social post
2. She leaves the app — browser search
3. The dish is not there — delivery empty state
4. She gives up — saved, not ordered
5. Omar’s side — reach and likes, zero orders
6. The cost is concrete — three draining meters
7. The handoff is the problem — broken bridge
8. One loop fixes it — the four-step loop
9. The feed — real app screenshot
10. Search — real app screenshot
11. The post — real app screenshot
12. Maya asks Omar — real app chat
13. The order lands — real app order + ticket
14. The loop continues — real app health
15. From scroll to table — close

## Real screenshots

The app screenshots in `public/app/` come from the running stack with the
presentation seed data. The key files are:

- `01-feed.png`
- `10-search-menu.png`
- `03-post.png`
- `11-chat-online.png`
- `17-my-orders.png`
- `13-health.png`

The mock problem panels (social, browser, delivery, give-up, business) are
HTML/CSS, not app screenshots, so they read as the fragmented “other apps”
journey.

## Relation to the full version

- `animatic/` — full defense presentation with the gap, loop, stack,
  architecture, team, real app proof and future.
- `animatic-story/` — this visual story cut, focused on the problem and the
  bridge to the solution.

Both use the same Three.js stage, characters, controls and presenter cue.
