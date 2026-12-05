# Tasted — 2.5D animated presentation

A full interactive storyboard for the Tasted defense. It follows the whole
narrative — the gap, the cost, the survey, the loop, the stack, the team, the
real app flow and the next course — with a manual **Continue** between beats so
the presenter can explain what is happening without a voiceover.

## Run

```bash
cd animatic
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

The **Cue** panel is hidden by default. It shows the chapter, beat title and a
short presenter prompt for the current step.

## Story structure

1. **The gap** — the hook, the fragmented journey, the cost for food lovers,
   restaurants and creators, the pilot survey and the thesis.
2. **The loop** — the product overview and the “every post is a potential order”
   moment.
3. **Under the hood** — the stack, the six-service architecture and the current
   tradeoffs.
4. **The team** — distribution, process and milestones.
5. **The proof** — the real app flow using screenshots from the seeded stack:
   identity, feed, search, post, chat, order, business queue and health.
6. **The next course** — the three horizons and the close.

## Data and screenshots

The app screenshots in `public/app/` were captured from the running stack with
the presentation seed data. To reproduce:

```bash
docker compose up -d --build
./scripts/seed_search_demo_data.sh
```

Demo accounts use `TastedDemo123!` in the presentation dataset. The key screens:

| File | Screen |
| --- | --- |
| `00-login.png` | Login |
| `04-profile.png` | Maya profile |
| `05-omar-profile.png` | Omar profile |
| `01-feed.png` | Feed with the ramen post |
| `10-search-menu.png` | Search “ramen” → menu items |
| `03-post.png` | Ramen post |
| `11-chat-online.png` | Live chat with Omar |
| `17-my-orders.png` | Maya’s order |
| `19-business-orders.png` | Omar’s business queue |
| `13-health.png` | Health dashboard |

The app panels are real screenshots; the narrative scenes are animated HTML
overlays on the Three.js stage. The characters are original flat SVG
illustrations, not rigged 3D models.

## Note

This is the animated presentation prototype, not the final rendered video. The
next step is to use it for rehearsal and then render a video or keep it as the
live presentation.
