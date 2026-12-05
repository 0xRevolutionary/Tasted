import gsap from "gsap";
import { villagerSvg, ghostSvg, castIdFromName } from "./villagers.js";

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const list = (value) => (value == null ? [] : Array.isArray(value) ? value : [value]);
const pct = (value) => (value == null ? "" : `${value}%`);

/* ------------------------------------------------------------------ */
/* Characters                                                          */
/* ------------------------------------------------------------------ */
function characterHtml(ch) {
  const style = [
    `left:${ch.x}%`,
    `bottom:${ch.bottom ?? 0}%`,
    `height:${ch.h}%`,
    `z-index:${ch.z ?? 3}`,
    `--blink-delay:${(Math.random() * 4).toFixed(2)}s`,
    `--bob-delay:${(Math.random() * 2).toFixed(2)}s`,
  ].join(";");
  const classes = ["cchar", "pre", ch.flip ? "flip" : "", ch.lying ? "lying" : "", ch.dim ? "dim" : ""].join(" ");
  return `
    <div class="${classes}" data-who="${ch.id}" style="${style}">
      <div class="cchar-pop"><div class="cchar-hop">${villagerSvg(ch.id, ch)}</div></div>
    </div>`;
}

function ghostHtml(g) {
  return `
    <div class="cghost pre" style="left:${g.x}%;bottom:${g.bottom}%;height:${g.h}%;--float-delay:${(Math.random() * 1.5).toFixed(2)}s">
      <div class="cghost-float">${ghostSvg(g.id)}</div>
    </div>`;
}

/* ------------------------------------------------------------------ */
/* Phones                                                              */
/* ------------------------------------------------------------------ */
const row = (text, extra = "") => `<div class="cph-row cph-anim ${extra}">${text}</div>`;

function phoneScreen(type) {
  switch (type) {
    case "delivery":
      return `
        <div class="cph-head cph-app-delivery">Delivery</div>
        <div class="cph-search cph-anim">Search dishes…</div>
        <div class="cph-scroll"><div class="cph-scroll-track">
          ${["Burgers", "Pizza", "Sushi", "Burgers", "Pizza", "Sushi"].map((t) => row(`<i class="cph-thumb"></i>${t}<em>4.2 ★</em>`)).join("")}
        </div></div>
        <div class="cph-note cph-anim">Same menus. No ideas.</div>`;
    case "delivery-two":
      return `
        <div class="cph-head cph-app-delivery">Delivery</div>
        <div class="cph-search cph-anim">Tonight</div>
        <div class="cph-scroll"><div class="cph-scroll-track">
          ${["Salad", "Tacos", "Shawarma", "Salad", "Tacos", "Shawarma"].map((t) => row(`<i class="cph-thumb"></i>${t}<em>30 min</em>`)).join("")}
        </div></div>
        <div class="cph-note cph-anim">Still scrolling…</div>`;
    case "social":
      return `
        <div class="cph-head cph-app-social">For you</div>
        <div class="cph-social-img cph-anim"><img src="/app/ramen.jpg" alt="" /><span class="cph-heart-pop">♥</span></div>
        <div class="cph-social-meta cph-anim"><b>♥ 12.4k</b> · 238 comments</div>
        <div class="cph-note cph-anim">The best spicy miso in Rabat.</div>`;
    case "tag":
      return `
        <div class="cph-head cph-app-social">Post</div>
        <div class="cph-social-img cph-anim"><img src="/app/ramen.jpg" alt="" /></div>
        <div class="cph-tag cph-anim">@atlasramen</div>
        <div class="cph-alert cph-anim">No menu. No order button.</div>`;
    case "search":
      return `
        <div class="cph-browser cph-anim">search</div>
        <div class="cph-search cph-anim">spicy miso ramen rabat</div>
        ${row("Best ramen in Rabat")}
        ${row("Atlas Ramen House")}
        ${row("Spicy miso near me")}
        <div class="cph-alert cph-anim">Not on delivery.</div>`;
    case "analytics":
      return `
        <div class="cph-head cph-app-biz">Atlas Ramen House</div>
        <div class="cph-kicker cph-anim">NEW POST</div>
        <div class="cph-big cph-anim"><span data-count="40.2" data-suffix="k">40.2k</span></div>
        <div class="cph-small cph-anim">views</div>
        <div class="cph-stats cph-anim"><span>♥ 3.1k likes</span><span>87 comments</span></div>
        <div class="cph-alert cph-anim">2 orders</div>`;
    case "dm":
      return `
        <div class="cph-head cph-app-social">Messages</div>
        <div class="cph-msg left cph-anim">Can we order this tonight?</div>
        <div class="cph-msg right cph-anim">We're at 48 Rue des Gourmets.</div>
        <div class="cph-msg left cph-anim">Are you on Glovo?</div>
        <div class="cph-msg right cph-anim">Not yet.</div>
        <div class="cph-note cph-anim">Seen. No order.</div>`;
    case "dm-flood":
      return `
        <div class="cph-head cph-app-social">Messages <b class="cph-badge">99+</b></div>
        ${["Sara: Are you open?", "Yassine: Do you deliver?", "Nora: Price of the ramen?", "Ali: Where are you?", "Sara: Hello??", "Imane: Is it spicy?"]
          .map((t) => `<div class="cph-msg left cph-anim">${t}</div>`)
          .join("")}`;
    case "invoice":
      return `
        <div class="cph-head cph-app-biz">Invoice</div>
        <div class="cph-kicker cph-anim">THIS MONTH</div>
        ${row("Boosted posts<em>1,200</em>")}
        ${row("Influencers<em>2,500</em>")}
        <div class="cph-big cph-red cph-anim">25%</div>
        <div class="cph-small cph-anim">aggregator commission</div>
        <div class="cph-alert cph-anim">2 orders.</div>`;
    case "tasted-post":
      return `
        <div class="cph-head cph-app-tasted">Tasted</div>
        <div class="cph-social-img cph-anim"><img src="/app/ramen.jpg" alt="" /></div>
        <div class="cph-title cph-anim">Spicy Miso Ramen</div>
        <div class="cph-note cph-anim">Atlas Ramen House · $14</div>
        <div class="cph-btn cph-anim">Order this dish</div>`;
    case "tasted-tap":
      return `
        <div class="cph-head cph-app-tasted">Tasted</div>
        <div class="cph-social-img cph-anim"><img src="/app/ramen.jpg" alt="" /></div>
        <div class="cph-title cph-anim">Spicy Miso Ramen</div>
        <div class="cph-btn cph-anim cph-tap-target">Order this dish<i class="cph-ripple"></i></div>
        <div class="cph-sent">
          <div class="cph-check">✓</div>
          <div class="cph-title">Request sent</div>
          <div class="cph-note">Order #1042 · Omar has it</div>
        </div>`;
    case "tasted-order":
      return `
        <div class="cph-head cph-app-tasted">Tasted</div>
        <div class="cph-check cph-anim">✓</div>
        <div class="cph-title cph-anim">Request sent.</div>
        <div class="cph-note cph-anim">Spicy Miso Ramen</div>
        <div class="cph-note cph-anim">Order #1042</div>
        <div class="cph-btn cph-anim">Omar has your order</div>`;
    case "tasted-engage":
      return `
        <div class="cph-head cph-app-tasted">Tasted</div>
        <div class="cph-social-img cph-anim"><img src="/app/ramen.jpg" alt="" /><span class="cph-heart-pop">♥</span></div>
        <div class="cph-social-meta cph-anim"><b>♥ Liked</b> · 3 friends</div>
        <div class="cph-msg left cph-anim">Sara: Friday??</div>`;
    case "queue":
      return `
        <div class="cph-head cph-app-tasted">Business</div>
        <div class="cph-kicker cph-anim">NEW ORDER</div>
        <div class="cph-order-row cph-anim">Maya · Spicy Miso Ramen</div>
        <div class="cph-note cph-anim">Just now · #1042</div>
        <div class="cph-btn cph-anim">Accept request</div>`;
    case "chat":
      return `
        <div class="cph-head cph-app-tasted">Atlas Ramen House</div>
        <div class="cph-msg right cph-anim">Is the miso ramen spicy?</div>
        <div class="cph-msg left cph-anim">It has a kick. We can go lighter.</div>
        <div class="cph-msg right cph-anim">Perfect.</div>`;
    default:
      return "";
  }
}

function phoneHtml(phone) {
  if (!phone) return "";
  const pos = [
    `left:${phone.x}%`,
    phone.top != null ? `top:${phone.top}%` : `bottom:${phone.bottom ?? 4}%`,
    `width:${phone.w}%`,
    `--rot:${phone.rot ?? 0}deg`,
    `z-index:${phone.z ?? 5}`,
  ].join(";");
  return `
    <div class="cphone pre cphone-${phone.type}" style="${pos}">
      <div class="cphone-body"><div class="cphone-screen">${phoneScreen(phone.type)}</div></div>
    </div>`;
}

/* ------------------------------------------------------------------ */
/* Scenery                                                             */
/* ------------------------------------------------------------------ */
function sceneHtml(scene) {
  switch (scene) {
    case "living":
      return `
        <div class="bg bg-living">
          <div class="bg-window"><i class="moon"></i><i class="star s1"></i><i class="star s2"></i><i class="star s3"></i><i class="city"></i></div>
          <div class="bg-frame"></div>
          <div class="bg-floor"></div>
        </div>`;
    case "fridge":
      return `<div class="bg bg-living bg-fridge-wall"><div class="bg-floor"></div></div>`;
    case "kitchen":
      return `
        <div class="bg bg-kitchen">
          <div class="bg-shelf"><i class="pan p1"></i><i class="pan p2"></i><i class="pan p3"></i></div>
          <div class="bg-sign">ATLAS RAMEN</div>
          <div class="bg-floor"></div>
        </div>`;
    case "night":
      return `
        <div class="bg bg-night">
          <div class="bg-window big"><i class="moon"></i><i class="star s1"></i><i class="star s2"></i><i class="star s3"></i><i class="city"></i></div>
          <div class="bg-floor"></div>
        </div>`;
    case "tasted":
      return `<div class="bg bg-tasted"><div class="bg-tasted-mark">Tasted</div></div>`;
    case "death":
      return `
        <div class="bg bg-death">
          <div class="bg-window dusty"><i class="moon"></i><i class="city"></i></div>
          <div class="bg-floor"></div>
        </div>`;
    case "end":
      return `<div class="bg bg-end"><i class="star s1"></i><i class="star s2"></i><i class="star s3"></i><i class="star s4"></i><i class="star s5"></i></div>`;
    case "street":
      return `<div class="bg bg-street"><div class="bg-shopfront"><span>ATLAS</span></div><div class="bg-floor"></div></div>`;
    default:
      return `<div class="bg bg-plain"></div>`;
  }
}

function fxHtml(fx) {
  return list(fx)
    .map((f) => `<div class="cfx cfx-${f}"></div>`)
    .join("");
}

function propHtml(prop) {
  const p = typeof prop === "string" ? { type: prop } : prop;
  const style = [
    p.x != null ? `left:${p.x}%` : "",
    p.y != null ? `bottom:${p.y}%` : "",
    p.w != null ? `width:${p.w}%` : "",
    p.z != null ? `z-index:${p.z}` : "",
  ]
    .filter(Boolean)
    .join(";");
  const open = (cls, inner = "") => `<div class="prop prop-${cls} pre" style="${style}">${inner}</div>`;

  switch (p.type) {
    case "couch":
      return open("couch", `<i class="couch-back"></i><i class="couch-seat"></i><i class="couch-arm l"></i><i class="couch-arm r"></i><i class="couch-cushion c1"></i><i class="couch-cushion c2"></i>`);
    case "tv":
      return open(
        "tv",
        `<div class="tv-screen ${p.on ? "on" : ""}"><span>${esc(p.text || "")}</span></div><i class="tv-stand"></i>`
      );
    case "lamp":
      return open("lamp", `<i class="lamp-shade"></i><i class="lamp-pole"></i><i class="lamp-glow"></i>`);
    case "plant":
      return open("plant", `<i class="leaf l1"></i><i class="leaf l2"></i><i class="leaf l3"></i><i class="pot"></i>`);
    case "table":
      return open("table", `<i class="table-top"></i>${p.bowls ? '<i class="mini-bowl b1"></i><i class="mini-bowl b2"></i><i class="mini-bowl b3"></i>' : '<i class="table-remote"></i>'}`);
    case "fridge":
      return open(
        "fridge",
        `<div class="fridge-body"><i class="fridge-light"></i><i class="fridge-shelf s1"></i><i class="fridge-shelf s2"></i><i class="fridge-shelf s3"></i><i class="fridge-lemon"></i><i class="fridge-jar"></i></div><div class="fridge-door"><i class="door-shelf"></i><i class="door-shelf two"></i></div><i class="fridge-fly"></i>`
      );
    case "counter":
      return open("counter", `<i class="counter-top"></i>`);
    case "ramen":
      return open("ramen", `<img src="/app/ramen.jpg" alt="" /><i class="steam s1"></i><i class="steam s2"></i><i class="steam s3"></i>`);
    case "rail":
      return open(
        "rail",
        `<i class="rail-bar"></i><div class="rail-ticket t1">#1041<br /><small>1 × ramen</small></div><div class="rail-ticket t2">#1042<br /><small>1 × ramen</small></div><i class="rail-clip c3"></i><i class="rail-clip c4"></i><i class="rail-clip c5"></i><i class="rail-clip c6"></i>`
      );
    case "chairs":
      return open(
        "chairs",
        `<div class="ntable t1"><i class="chair c1"></i><i class="chair c2"></i></div><div class="ntable t2"><i class="chair c1"></i><i class="chair c2"></i></div><div class="ntable t3"><i class="chair c1"></i><i class="chair c2"></i></div>`
      );
    case "spotlight":
      return open("spotlight", `<i class="spot-lamp"></i><i class="spot-cone"></i>`);
    case "cobwebs":
      return open("cobwebs", `<i class="web w1"></i><i class="web w2"></i><i class="spider"></i>`);
    case "calendar":
      return open("calendar", `<b>MAR</b><span>14</span><i></i><i></i><i></i>`);
    case "clock":
      return open("clock", `<i class="hand h"></i><i class="hand m"></i>`);
    case "dust":
      return open("dust", `<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>`);
    case "phones-dropped":
      return open("dropped", `<i class="dp d1"></i><i class="dp d2"></i><i class="dp d3"></i>`);
    case "menu-swirl":
      return open(
        "menu-swirl",
        ["BURGERS", "PIZZA", "SUSHI", "TACOS", "SALAD", "BURGERS"]
          .map((t, i) => `<div class="swirl-card sc${i + 1}"><i></i>${t}</div>`)
          .join("")
      );
    case "hearts":
      return open("hearts", "<i>♥</i><i>♥</i><i>♥</i><i>♥</i><i>♥</i><i>♥</i>");
    case "notifications":
      return open(
        "notifications",
        ["♥ 3.1k", "87 comments", "1.2k shares", "♥ +240"].map((t, i) => `<div class="notif n${i + 1}">${t}</div>`).join("")
      );
    case "flying-ticket":
      return open("flying-ticket", `<div class="fly-ticket"><b>ORDER #1042</b><span>Spicy Miso Ramen</span><small>Maya · just now</small></div><i class="fly-trail"></i>`);
    case "loop":
      return open(
        "loop",
        `<svg class="loop-ring" viewBox="0 0 400 400"><circle cx="200" cy="200" r="150" fill="none" stroke="#3355FF" stroke-width="5" stroke-dasharray="14 12" opacity=".75"/><path d="M200 50 l14 -10 v20 z" fill="#3355FF" transform="rotate(45 200 200)"/><path d="M200 50 l14 -10 v20 z" fill="#3355FF" transform="rotate(135 200 200)"/><path d="M200 50 l14 -10 v20 z" fill="#3355FF" transform="rotate(225 200 200)"/><path d="M200 50 l14 -10 v20 z" fill="#3355FF" transform="rotate(315 200 200)"/></svg>
         <span class="loop-chip c1">Discover</span><span class="loop-chip c2">Engage</span><span class="loop-chip c3">Connect</span><span class="loop-chip c4">Order</span>
         <div class="loop-center">Tasted</div>`
      );
    case "wordmark":
      return open("wordmark", "Tasted");
    case "steam-bowls":
      return open("steam-bowls", `<i class="steam s1"></i><i class="steam s2"></i><i class="steam s3"></i>`);
    default:
      return "";
  }
}

/* ------------------------------------------------------------------ */
/* Text: bubbles, captions, SFX                                        */
/* ------------------------------------------------------------------ */
function bubbleHtml(b) {
  const style = [`left:${b.x}%`, `top:${b.y}%`, b.w ? `max-width:${b.w}%` : ""].filter(Boolean).join(";");
  const who = castIdFromName(b.who) || "";
  const kind = b.kind || "speech";
  return `
    <div class="cbubble pre cbubble-${kind}" data-who="${who}" data-tail="${b.tail || "auto"}" style="${style}">
      <div class="cbubble-name">${esc(b.who)}</div>
      <div class="ctext"><span class="ctext-ghost">${esc(b.text)}</span><span class="ctext-typed" data-text="${esc(b.text)}"></span></div>
      <i class="cbubble-tail"></i>
    </div>`;
}

function captionHtml(cap) {
  const style = [cap.x != null ? `left:${cap.x}%` : "", cap.w ? `max-width:${cap.w}%` : ""].filter(Boolean).join(";");
  return `
    <div class="ccaption pre ccaption-${cap.pos || "bottom"} ${cap.dark ? "ccaption-dark" : ""}" data-pos="${cap.pos || "bottom"}" style="${style}">
      <div class="ctext"><span class="ctext-ghost">${esc(cap.text)}</span><span class="ctext-typed" data-text="${esc(cap.text)}"></span></div>
    </div>`;
}

function sfxHtml(s) {
  const style = [
    `left:${s.x}%`,
    `top:${s.y}%`,
    `--rot:${s.rot ?? -8}deg`,
    `font-size:${s.size ?? 64}px`,
    s.color ? `--sfx-color:${s.color}` : "",
  ]
    .filter(Boolean)
    .join(";");
  return `<div class="csfx pre csfx-${s.kind || "pop"}" data-at="${s.at || (s.kind === "stamp" ? "end" : "start")}" data-sound="${s.sound || ""}" style="${style}"><span>${esc(s.text)}</span></div>`;
}

function panelHtml(panel, index) {
  const captions = [...list(panel.caption), ...list(panel.captions)];
  return `
    <section class="cpanel pre cpanel-${panel.area} tone-${panel.tone || "warm"}" data-index="${index}">
      <div class="cpanel-cam">
        ${sceneHtml(panel.scene)}
        ${fxHtml(panel.fx)}
        ${list(panel.props).map(propHtml).join("")}
        ${list(panel.chars).map(characterHtml).join("")}
        ${list(panel.ghosts).map(ghostHtml).join("")}
        ${phoneHtml(panel.phone)}
        ${list(panel.front).map(propHtml).join("")}
      </div>
      <div class="cpanel-text">
        ${list(panel.sfx).map(sfxHtml).join("")}
        ${captions.map(captionHtml).join("")}
        ${list(panel.bubbles).map(bubbleHtml).join("")}
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */
export function renderComic(comic, { pageNo = 1, total = 9 } = {}) {
  return `
    <div class="page-face">
      <header class="comic-head">
        <div class="comic-chapter">${esc(comic.chapterNo)}</div>
        <h1 class="comic-title">${esc(comic.chapterTitle)}</h1>
        <div class="comic-page-caption">${esc(comic.pageCaption)}</div>
      </header>
      <div class="comic-grid layout-${comic.layout}">
        ${comic.panels.map(panelHtml).join("")}
      </div>
      <footer class="comic-folio"><span>Tasted Comics · Issue 01</span><b>${pageNo} / ${total}</b></footer>
    </div>`;
}

export function renderCover() {
  const cast = [
    { id: "maya", x: 0, h: 60, mood: "surprised", pose: "shrug", fx: "question" },
    { id: "adam", x: 24, h: 57, mood: "bored", pose: "phone" },
    { id: "sara", x: 48, h: 60, mood: "frustrated", pose: "idle", fx: "question" },
    { id: "karim", x: 71, h: 57, mood: "tired", pose: "phone" },
  ];
  return `
    <div class="page-face cover-face">
      <div class="cover-burst"></div>
      <div class="cover-mast">
        <div class="cover-brand">Tasted<span>Comics</span></div>
        <div class="cover-issue"><b>#01</b><span>Dec 2026</span><span>3 chapters</span></div>
      </div>
      <h1 class="cover-title">What should<br />we eat?</h1>
      <p class="cover-sub">The gap between wanting to eat and actually ordering.</p>
      <div class="cover-cast">
        ${cast
          .map(
            (c) => `<div class="cchar" style="left:${c.x}%;bottom:0;height:${c.h}%;--blink-delay:${(Math.random() * 3).toFixed(2)}s"><div class="cchar-pop"><div class="cchar-hop">${villagerSvg(c.id, c)}</div></div></div>`
          )
          .join("")}
        <div class="cover-couch"></div>
      </div>
      <div class="cover-badge"><span>A 1337</span><b>Transcendence</b><span>story</span></div>
      <div class="cover-cta">
        <button class="comic-btn comic-btn-primary cover-start" id="start" type="button">Open the comic ▶</button>
        <div class="cover-hint">Space / → to turn pages · C for the presenter cue</div>
      </div>
    </div>`;
}

/* ------------------------------------------------------------------ */
/* Layout helpers                                                      */
/* ------------------------------------------------------------------ */
/** Aim each speech-bubble tail at its speaker (or phone) inside the panel. */
export function layoutBubbles(root) {
  root.querySelectorAll(".cpanel").forEach((panel) => {
    panel.querySelectorAll(".cbubble").forEach((bubble) => {
      const who = bubble.dataset.who;
      const kind = bubble.classList.contains("cbubble-phone");
      let target = null;
      if (kind) target = panel.querySelector(".cphone");
      if (!target && who) target = panel.querySelector(`.cchar[data-who="${who}"]:not(.lying)`);
      const bw = bubble.offsetWidth;
      if (!target || bubble.dataset.tail === "none") {
        if (bubble.dataset.tail === "none" || !target) {
          const dir = bubble.dataset.tail;
          if (dir === "left" || dir === "right") {
            bubble.style.setProperty("--tail-x", dir === "left" ? "34px" : `${bw - 34}px`);
            bubble.dataset.dir = dir;
          } else {
            bubble.classList.add("no-tail");
          }
        }
        return;
      }
      const center = target.offsetLeft + target.offsetWidth / 2;
      const rel = center - bubble.offsetLeft;
      const clamped = Math.max(34, Math.min(bw - 34, rel));
      bubble.style.setProperty("--tail-x", `${clamped}px`);
      bubble.dataset.dir = rel < 34 ? "left" : rel > bw - 34 ? "right" : "down";
    });
  });
}

/* ------------------------------------------------------------------ */
/* Animation                                                           */
/* ------------------------------------------------------------------ */
/**
 * Plays a page in reading order: each panel wipes in, its cast pops up,
 * phones slide in, SFX burst, then captions and bubbles type out while the
 * speaker talks. Returns { finish, isTyping, cancel }.
 */
export function animateComic(root, { onDone, onChar, onSfx, instant = false, delay = 0 } = {}) {
  const panels = [...root.querySelectorAll(".cpanel")];
  const typed = [...root.querySelectorAll(".ctext-typed")];
  typed.forEach((el) => {
    el.textContent = "";
  });

  let cancelled = false;
  let done = false;
  let timers = [];
  const touched = new Set();

  const stopped = () => cancelled || done;
  const wait = (ms) => new Promise((resolve) => timers.push(setTimeout(resolve, ms)));
  const tween = (el, from, to) => {
    touched.add(el);
    return new Promise((resolve) => {
      gsap.fromTo(el, from, { ...to, onComplete: resolve });
    });
  };
  const show = (el) => {
    el.classList.remove("pre");
    el.classList.add("in");
  };

  const settle = () => {
    root.querySelectorAll(".pre").forEach(show);
    root.querySelectorAll(".talking").forEach((el) => el.classList.remove("talking"));
    root.querySelectorAll(".is-active").forEach((el) => el.classList.remove("is-active"));
    root.querySelectorAll(".cpanel").forEach((el) => el.classList.add("live"));
    root.querySelectorAll(".cphone").forEach((el) => el.classList.add("live"));
    typed.forEach((el) => {
      el.textContent = el.dataset.text || "";
      el.closest(".ctext")?.classList.add("complete");
    });
    root.querySelectorAll("[data-count]").forEach((el) => {
      el.textContent = `${el.dataset.count}${el.dataset.suffix || ""}`;
    });
  };

  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    timers = [];
    touched.forEach((el) => {
      gsap.killTweensOf(el);
      if (el instanceof Element) gsap.set(el, { clearProps: "transform,opacity,clipPath,visibility" });
    });
    settle();
    onDone?.();
  };

  const cancel = () => {
    cancelled = true;
    timers.forEach(clearTimeout);
    timers = [];
    touched.forEach((el) => gsap.killTweensOf(el));
  };

  if (instant) {
    done = true;
    settle();
    onDone?.();
    return { finish: () => {}, isTyping: () => false, cancel };
  }

  const typeInto = async (el, speaker) => {
    const text = el.dataset.text || "";
    for (let i = 0; i < text.length; i += 1) {
      if (stopped()) return;
      const ch = text[i];
      el.textContent = text.slice(0, i + 1);
      if (speaker && ch.trim()) onChar?.(ch, speaker);
      const pause = /[.!?]/.test(ch) && text[i + 1] === " " ? 210 : /[.!?…]/.test(ch) ? 120 : /[,;:]/.test(ch) ? 90 : 30;
      await wait(pause);
    }
    el.closest(".ctext")?.classList.add("complete");
  };

  const playCaption = async (cap) => {
    show(cap);
    await tween(cap, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.28, ease: "power3.out", transformOrigin: "left center" });
    if (stopped()) return;
    await typeInto(cap.querySelector(".ctext-typed"), null);
    await wait(140);
  };

  const playBubble = async (bubble, panel) => {
    const who = bubble.dataset.who;
    const speaker = who ? panel.querySelector(`.cchar[data-who="${who}"]`) : null;
    show(bubble);
    onSfx?.("pop");
    const tailX = bubble.style.getPropertyValue("--tail-x") || "50%";
    await tween(
      bubble,
      { scale: 0.2, opacity: 0, y: 26 },
      { scale: 1, opacity: 1, y: 0, duration: 0.34, ease: "back.out(2.2)", transformOrigin: `${tailX} 110%` }
    );
    if (stopped()) return;
    speaker?.classList.add("talking");
    await typeInto(bubble.querySelector(".ctext-typed"), who || "narrator");
    speaker?.classList.remove("talking");
    await wait(260);
  };

  const playSfx = (sfx) => {
    show(sfx);
    const stamp = sfx.classList.contains("csfx-stamp");
    onSfx?.(sfx.dataset.sound || (stamp ? "thud" : "pop"));
    if (stamp) {
      const page = root.querySelector(".page-face") || root;
      touched.add(page);
      gsap.fromTo(page, { x: -10 }, { x: 0, duration: 0.45, ease: "elastic.out(1, 0.25)", delay: 0.2 });
    }
    return tween(
      sfx,
      stamp ? { scale: 3.2, opacity: 0 } : { scale: 0, opacity: 0, rotation: -30 },
      stamp
        ? { scale: 1, opacity: 1, duration: 0.38, ease: "power4.in" }
        : { scale: 1, opacity: 1, rotation: 0, duration: 0.45, ease: "back.out(3)" }
    );
  };

  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const state = { v: 0 };
    touched.add(state);
    gsap.to(state, {
      v: target,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: () => {
        if (!done) el.textContent = `${state.v.toFixed(1)}${el.dataset.suffix || ""}`;
      },
    });
  };

  const playPanel = async (panel, index) => {
    const cam = panel.querySelector(".cpanel-cam");
    show(panel);
    panel.classList.add("is-active");
    onSfx?.("panel");
    tween(
      panel,
      { clipPath: "polygon(0% 0%, 0% 0%, -20% 100%, -20% 100%)" },
      { clipPath: "polygon(0% 0%, 120% 0%, 100% 100%, -20% 100%)", duration: 0.55, ease: "power3.inOut" }
    );
    tween(cam, { scale: 1.12 }, { scale: 1, duration: 1.1, ease: "power2.out" }).then(() => {
      if (!stopped()) gsap.set(cam, { clearProps: "transform" });
      panel.classList.add("live");
    });

    const props = [...panel.querySelectorAll(".cpanel-cam > .prop")];
    props.forEach((p, i) => {
      show(p);
      tween(p, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.1 + i * 0.05, ease: "power2.out" });
    });

    await wait(220);
    if (stopped()) return;

    const chars = [...panel.querySelectorAll(".cchar")];
    chars.forEach((ch, i) => {
      show(ch);
      const pop = ch.querySelector(".cchar-pop");
      tween(
        pop,
        { yPercent: 35, scaleY: 0.7, scaleX: 1.15, opacity: 0 },
        { yPercent: 0, scaleY: 1, scaleX: 1, opacity: 1, duration: 0.6, delay: i * 0.09, ease: "back.out(2)", transformOrigin: "50% 100%" }
      );
    });

    const ghosts = [...panel.querySelectorAll(".cghost")];
    ghosts.forEach((g, i) => {
      show(g);
      tween(g, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.4, delay: 0.6 + i * 0.25, ease: "power1.out" });
    });

    const phone = panel.querySelector(".cphone");
    if (phone) {
      show(phone);
      await wait(chars.length ? 240 : 60);
      if (stopped()) return;
      onSfx?.("whoosh");
      tween(phone, { yPercent: 55, opacity: 0, rotation: -12 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.6, ease: "back.out(1.4)" });
      const rows = [...phone.querySelectorAll(".cph-anim")];
      rows.forEach((r, i) =>
        tween(r, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.3, delay: 0.35 + i * 0.07, ease: "power2.out" })
      );
      phone.querySelectorAll("[data-count]").forEach((el) => {
        el.textContent = `0${el.dataset.suffix || ""}`;
        timers.push(setTimeout(() => countUp(el), 450));
      });
      timers.push(setTimeout(() => phone.classList.add("live"), 700));
    } else if (chars.length) {
      await wait(200);
    }
    if (stopped()) return;

    const text = panel.querySelector(".cpanel-text");
    const sfxStart = [...text.querySelectorAll('.csfx[data-at="start"]')];
    for (const s of sfxStart) {
      playSfx(s);
      await wait(180);
      if (stopped()) return;
    }

    await wait(260);
    for (const el of text.querySelectorAll(".ccaption[data-pos='top'], .cbubble")) {
      if (stopped()) return;
      if (el.classList.contains("cbubble")) await playBubble(el, panel);
      else await playCaption(el);
    }
    for (const cap of text.querySelectorAll(".ccaption[data-pos='bottom']")) {
      if (stopped()) return;
      await playCaption(cap);
    }
    for (const s of text.querySelectorAll('.csfx[data-at="end"]')) {
      if (stopped()) return;
      await wait(200);
      await playSfx(s);
    }
    panel.classList.remove("is-active");
    await wait(index < panels.length - 1 ? 280 : 0);
  };

  (async () => {
    if (delay) await wait(delay);
    for (let i = 0; i < panels.length; i += 1) {
      if (stopped()) return;
      await playPanel(panels[i], i);
    }
    if (!stopped()) {
      settle();
      done = true;
      onDone?.();
    }
  })();

  return { finish, isTyping: () => !done, cancel };
}
