import gsap from "gsap";
import { villagerSvg, ghostSvg, castIdFromName, CAST } from "./villagers.js";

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
    case "tasted-search":
      return `
        <div class="cph-head cph-app-tasted">Tasted</div>
        <div class="cph-search cph-anim">ramen near me</div>
        ${row("Atlas Ramen<em>0.8 km</em>")}
        ${row("Spicy miso<em>♥ 3.1k</em>")}
        ${row("Liked by friends<em>4</em>")}`;
    case "team-chat":
      return `
        <div class="cph-head cph-app-team"># tasted-team</div>
        <div class="cph-msg left cph-anim"><b>yhossni</b> search index is live</div>
        <div class="cph-msg left cph-anim"><b>aamraouy</b> blocked: menu permissions</div>
        <div class="cph-msg right cph-anim"><b>motelti</b> 15 min call?</div>
        <div class="cph-msg left cph-anim"><b>ataai</b> fixed on main</div>`;
    case "health":
      return `
        <div class="cph-head cph-app-tasted">My health</div>
        <div class="cph-ring cph-anim"><b data-count="1580" data-suffix="">0</b><small>/ 2,100 kcal</small></div>
        ${row("Spicy miso<em>520</em>")}
        ${row("Protein<em>on track</em>")}`;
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
    case "tvroom":
      return `
        <div class="bg bg-tvroom">
          <div class="bg-window tv-win-l"><i class="moon"></i><i class="star s1"></i><i class="star s3"></i><i class="city"></i></div>
          <div class="bg-frame tv-frame-r"></div>
          <div class="tvroom-glow"></div>
          <div class="bg-floor"></div>
        </div>`;
    case "studio":
      return `
        <div class="bg bg-studio">
          <div class="studio-lights"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="studio-logo">FN<b>24</b></div>
          <div class="bg-floor"></div>
        </div>`;
    case "lab":
      return `
        <div class="bg bg-lab">
          <div class="lab-sign">TEST KITCHEN</div>
          <div class="lab-shelf"><i class="flask f1"></i><i class="flask f2"></i><i class="flask f3"></i><i class="flask f4"></i><i class="flask f5"></i></div>
          <div class="bg-floor"></div>
        </div>`;
    case "dossier":
      return `<div class="bg bg-dossier"></div>`;
    case "desktop":
      return `
        <div class="bg bg-desktop">
          <div class="dt-wallmark">tasted.</div>
          <div class="dt-menubar"><b>●</b><span>Finder</span><span>File</span><span>View</span><span>Window</span><em>Wi-Fi</em><em>100%</em><em>Sat 9:41 PM</em></div>
        </div>`;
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
    case "bigtv":
      return open(
        "bigtv",
        `<div class="bigtv-frame${p.live ? " is-live" : ""}">
           <div class="tv-screen bigtv-screen">
             <div class="tv-show"><b>COZY COOKING</b><span>Season 2 · Episode 7</span><i class="tv-show-pot"></i></div>
             <div class="tv-breaking"><div class="tvb-static"></div><div class="tvb-logo">FN<b>24</b></div><div class="tvb-title">${p.title ? esc(p.title) : "BREAKING<br />NEWS"}</div><div class="tvb-bar">LIVE · FOOD NEWS 24</div></div>
           </div>
           <i class="bigtv-led"></i>
         </div>
         <i class="bigtv-stand"></i>`
      );
    case "couchback":
      return open("couchback", `<i class="cb-back"></i><i class="cb-arm l"></i><i class="cb-arm r"></i>`);
    case "newsdesk":
      return open("newsdesk", `<i class="desk-top"></i><div class="desk-front"><span>FN<b>24</b></span></div>`);
    case "studio-screen":
      return open("studio-screen", `<div class="ss-inner"><b>${esc(p.title || "")}</b><span>${esc(p.sub || "")}</span></div>`);
    case "armchair":
      return open("armchair", `<i class="ac-back"></i><i class="ac-seat"></i><i class="ac-arm l"></i><i class="ac-arm r"></i>`);
    case "coffee-table":
      return open("coffee-table", `<i class="ct-top"></i><i class="ct-mug"></i><i class="ct-leg"></i>`);
    case "lab-bench":
      return open("lab-bench", `<i class="lb-top"></i><i class="burner b1"></i><i class="burner b2"></i><i class="beaker k1"></i><i class="beaker k2"></i><i class="beaker k3"></i>`);
    case "cauldron":
      return open(
        "cauldron",
        `<i class="cd-pot"></i><i class="cd-soup"></i><i class="cd-bubble u1"></i><i class="cd-bubble u2"></i><i class="cd-bubble u3"></i><i class="steam s1"></i><i class="steam s2"></i><i class="steam s3"></i>${p.label ? `<b class="cd-label">${esc(p.label)}</b>` : ""}`
      );
    case "ingredients":
      return open(
        "ingredients",
        list(p.items)
          .map((t, i) => `<span class="ing" style="--i:${i};--x:${(i % 3) * 30 + 4}%">${esc(t)}</span>`)
          .join("")
      );
    case "search-cards":
      return open(
        "search-cards",
        `<div class="sc-bar">${esc(p.query || "ramen near me")}<i></i></div>` +
          list(p.items)
            .map((t, i) => `<div class="sc-card" style="--i:${i}"><i></i><span>${esc(t)}</span></div>`)
            .join("")
      );
    case "comments":
      return open("comments", list(p.items).map((t, i) => `<div class="cm" style="--i:${i}">${esc(t)}</div>`).join(""));
    case "post-plates":
      return open(
        "post-plates",
        `<div class="pp-card"><img src="/app/ramen.jpg" alt="" /><b>♥ 3.1k</b><span>87 comments</span></div>`
      );
    case "chat-pipe":
      return open(
        "chat-pipe",
        `<i class="cp-pipe"></i><b class="cp-label">${esc(p.label || "REAL-TIME")}</b>
         <span class="cp-msg m1">Is it spicy?</span><span class="cp-msg m2 r">A little. Lighter?</span><span class="cp-msg m3">Perfect!</span>
         <i class="cp-dot d1"></i><i class="cp-dot d2"></i>`
      );
    case "order-pass":
      return open(
        "order-pass",
        `<i class="op-rail"></i>${[1041, 1042, 1043, 1044]
          .map((n, i) => `<div class="op-ticket" style="--i:${i}"><b>#${n}</b><small>${["Spicy Miso", "Tonkotsu", "Gyoza ×6", "Matcha"][i]}</small></div>`)
          .join("")}<i class="op-bell"></i>`
      );
    case "scale":
      return open(
        "scale",
        `<div class="sl-scale"><i class="sl-bowl"></i><i class="sl-base"></i><b class="sl-read">520 kcal</b></div>
         <div class="sl-macros">${[
           ["Protein", 72],
           ["Carbs", 54],
           ["Fat", 38],
         ]
           .map(([k, v], i) => `<div class="sl-row" style="--v:${v}%;--i:${i}"><span>${k}</span><i><em></em></i></div>`)
           .join("")}<div class="sl-goal">Goal: 2,100 kcal · on track</div></div>`
      );
    case "recipe":
      return open(
        "recipe",
        `<div class="rc-card"><div class="rc-kicker">RECIPE</div><div class="rc-title">${esc(p.title)}</div><ul>${list(p.items)
          .map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`)
          .join("")}</ul><div class="rc-chef">Chef: ${list(p.chefs)
          .map((id) => `<b>${esc(CAST[id]?.name || id)}</b>`)
          .join(" + ")}</div></div>`
      );
    case "loop5": {
      const nodes = [
        ["Discover", "yhossni"],
        ["Engage", "mel-hamm"],
        ["Connect", "ataai"],
        ["Order", "aamraouy"],
        ["Health", "motelti"],
      ];
      return open(
        "loop5",
        `<svg class="loop-ring" viewBox="0 0 400 400"><circle cx="200" cy="200" r="140" fill="none" stroke="#3355FF" stroke-width="5" stroke-dasharray="14 12" opacity=".75"/></svg>
         ${nodes
           .map(([label, id], i) => {
             const a = -Math.PI / 2 + (i / nodes.length) * Math.PI * 2;
             const x = 50 + Math.cos(a) * 35;
             const y = 50 + Math.sin(a) * 35;
             return `<div class="l5-node" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--i:${i}"><div class="l5-head">${villagerSvg(id, { mood: "happy" })}</div><span class="loop-chip">${label}</span></div>`;
           })
           .join("")}
         <div class="loop-center">Tasted</div>`
      );
    }
    case "kanban": {
      const cols = ["Backlog", "Doing", "Review", "Done"];
      const cards = [
        ["Search", "yhossni"],
        ["Chat", "mel-hamm"],
        ["Orders", "aamraouy"],
        ["Health", "motelti"],
        ["Gateway", "ataai"],
      ];
      return open(
        "kanban",
        `<div class="kb-cols">${cols.map((c) => `<div class="kb-col"><b>${c}</b></div>`).join("")}</div>
         ${cards
           .map(([t, id], i) => `<div class="kb-card" style="--i:${i}"><span>${t}</span><i class="kb-head">${villagerSvg(id, { mood: "happy" })}</i></div>`)
           .join("")}`
      );
    }
    case "split-pie": {
      const slices = [
        ["Discovery", "#3355FF", "yhossni"],
        ["Identity · edge", "#E8A33D", "ataai"],
        ["Health", "#5BAE7E", "motelti"],
        ["Social · chat", "#7A84A3", "mel-hamm"],
        ["Restaurants", "#E0453A", "aamraouy"],
      ];
      const r = 92;
      const pt = (a) => [(100 + Math.cos(a) * r).toFixed(1), (100 + Math.sin(a) * r).toFixed(1)];
      const paths = slices
        .map(([label, color], i) => {
          const a0 = -Math.PI / 2 + (i / 5) * Math.PI * 2;
          const a1 = -Math.PI / 2 + ((i + 1) / 5) * Math.PI * 2;
          const mid = (a0 + a1) / 2;
          const [x0, y0] = pt(a0);
          const [x1, y1] = pt(a1);
          const dx = (Math.cos(mid) * 12).toFixed(1);
          const dy = (Math.sin(mid) * 12).toFixed(1);
          return `<g class="sp-slice" style="--dx:${dx}px;--dy:${dy}px;--i:${i}"><path d="M100 100 L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z" fill="${color}" stroke="#0A1133" stroke-width="4" stroke-linejoin="round"/></g>`;
        })
        .join("");
      const labels = slices
        .map(([label, , id], i) => {
          const mid = -Math.PI / 2 + ((i + 0.5) / 5) * Math.PI * 2;
          const x = 50 + Math.cos(mid) * 50;
          const y = 50 + Math.sin(mid) * 50;
          return `<div class="sp-label" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--i:${i}"><b>${esc(label)}</b><span>${esc(id)}</span></div>`;
        })
        .join("");
      return open(
        "split-pie",
        `<svg class="sp-svg" viewBox="0 0 200 200">${paths}<circle cx="100" cy="100" r="22" fill="#FFF4E6" stroke="#0A1133" stroke-width="4"/></svg><div class="sp-center">Tasted</div>${labels}`
      );
    }
    case "owner-tags":
      return open(
        "owner-tags",
        list(p.items)
          .map((t, i) => `<span style="--i:${i}">${esc(t)}</span>`)
          .join("")
      );
    case "week-board": {
      const days = ["MON", "TUE", "WED", "THU", "FRI"];
      return open(
        "week-board",
        `<div class="wb-title">THIS WEEK</div><div class="wb-days">${days
          .map(
            (d, i) =>
              `<div class="wb-day" style="--i:${i}"><b>${d}</b>${i === 0 ? '<span class="wb-sync">WEEKLY SYNC</span>' : ""}<span class="wb-ping">DAILY</span>${
                i === 2 ? '<span class="wb-blocker"><em>BLOCKER</em><strong>FIXED</strong></span>' : ""
              }${i === 4 ? '<span class="wb-demo">DEMO CHECK</span>' : ""}</div>`
          )
          .join("")}</div>`
      );
    }
    case "pr-pass": {
      const plates = ["feat/search", "feat/chat", "fix/orders", "feat/health"];
      return open(
        "pr-pass",
        `<i class="pp-counter"></i><b class="pp-main">MAIN</b>${plates
          .map((t, i) => `<div class="pr-plate" style="--i:${i}"><i class="pr-dish"></i><span>${t}</span><em>APPROVED</em></div>`)
          .join("")}`
      );
    }
    case "git-graph":
      return open(
        "git-graph",
        `<svg viewBox="0 0 400 200" class="gg-svg">
           <path class="gg-main" d="M10 140 L390 140"/>
           <path class="gg-br b1" d="M40 140 C70 140 70 70 110 70 L150 70 C190 70 190 140 220 140"/>
           <path class="gg-br b2" d="M120 140 C150 140 150 40 190 40 L250 40 C290 40 290 140 320 140"/>
           <path class="gg-br b3" d="M200 140 C225 140 225 95 255 95 L300 95 C330 95 330 140 360 140"/>
           <g class="gg-dots"><circle cx="40" cy="140" r="8"/><circle cx="120" cy="140" r="8"/><circle cx="200" cy="140" r="8"/><circle cx="220" cy="140" r="9" class="m"/><circle cx="320" cy="140" r="9" class="m"/><circle cx="360" cy="140" r="9" class="m"/></g>
           <text x="12" y="172">main</text>
         </svg>
         <div class="gg-count"><b data-count="90" data-suffix="+">90+</b><span>merges from all five</span></div>`
      );
    case "milestones": {
      const ms = ["Foundation", "Core loop", "Real-time + health", "Hardening"];
      return open(
        "milestones",
        `<i class="ms-road"></i>${ms
          .map((m, i) => `<div class="ms-flag" style="left:${2 + i * 25}%;--i:${i}"><i></i><b>${String(i + 1).padStart(2, "0")}</b><span>${esc(m)}</span></div>`)
          .join("")}<i class="ms-runner"></i><div class="ms-freeze">FEATURE FREEZE</div>`
      );
    }
    case "freezer":
      return open(
        "freezer",
        `<div class="fz-body"><div class="fz-door"><b>FEATURE FREEZE</b><i class="fz-handle"></i></div><div class="fz-inside"><span>dark mode?</span><span>one more filter</span><span>emoji picker</span></div></div><i class="fz-frost f1"></i><i class="fz-frost f2"></i><i class="fz-frost f3"></i>`
      );
    case "terminal": {
      const lines = list(p.lines);
      return open(
        "terminal",
        `<div class="tm-bar"><i></i><i></i><i></i><span>clean-stack test</span></div><div class="tm-body">${lines
          .map((l, i) => `<div class="tm-line ${l.startsWith("$") ? "cmd" : l.startsWith("[OK]") ? "ok" : ""}" style="--i:${i}">${esc(l)}</div>`)
          .join("")}<i class="tm-caret"></i></div>`
      );
    }
    case "bar-chart": {
      const items = list(p.items);
      const max = p.max || Math.max(...items.map((it) => it.v));
      return open(
        "bar-chart",
        `<div class="bc-card"><div class="bc-title">${esc(p.title || "")}</div>${p.sub ? `<div class="bc-sub">${esc(p.sub)}</div>` : ""}<div class="bc-rows">${items
          .map(
            (it, i) =>
              `<div class="bc-row${it.hl ? ` hl-${it.hl}` : ""}" style="--i:${i};--w:${((it.v / max) * 100).toFixed(1)}%"><span class="bc-label">${esc(it.label)}</span><span class="bc-track"><i class="bc-bar"></i></span><b class="bc-val">${esc(String(it.v))}${p.of ? `<small>/${p.of}</small>` : ""}</b></div>`
          )
          .join("")}</div></div>`
      );
    }
    case "donut": {
      const items = list(p.items);
      const total = items.reduce((n, it) => n + it.v, 0);
      let acc = 0;
      const stops = items
        .map((it) => {
          const a0 = (acc / total) * 100;
          acc += it.v;
          return `${it.color} ${a0.toFixed(2)}% ${((acc / total) * 100).toFixed(2)}%`;
        })
        .join(", ");
      return open(
        "donut",
        `<div class="dn-ring" style="background:conic-gradient(${stops})"><div class="dn-hole"><b>${esc(p.big || String(total))}</b><span>${esc(p.label || "")}</span></div></div>
         <ul class="dn-legend">${items
           .map((it, i) => `<li style="--i:${i}"><i style="background:${it.color}"></i>${esc(it.label)}<b>${it.v}</b></li>`)
           .join("")}</ul>`
      );
    }
    case "stat-card":
      return open(
        "stat-card",
        `<div class="st-big">${esc(p.big)}</div><div class="st-label">${esc(p.label)}</div>${p.sub ? `<div class="st-sub">${esc(p.sub)}</div>` : ""}`
      );
    case "quotes":
      return open(
        "quotes",
        `<div class="qt-kicker">IN THEIR WORDS</div>${list(p.items)
          .map((q, i) => `<blockquote class="qt" style="--i:${i};--n:${list(p.items).length}">“${esc(q)}”</blockquote>`)
          .join("")}<div class="qt-src">${esc(p.source || "open survey answers")}</div>`
      );
    case "need-map":
      return open(
        "need-map",
        `<div class="nm-head"><span>WHAT THEY TOLD US</span><span>WHAT TASTED DOES</span></div>${list(p.items)
          .map(([need, fix], i) => `<div class="nm-row" style="--i:${i}"><span class="nm-need">${esc(need)}</span><i class="nm-arrow"></i><span class="nm-fix">${esc(fix)}</span></div>`)
          .join("")}`
      );
    /* Chapter 06 — the demo */
    case "desk-top":
      return open("desk-top", `<i class="dk-top"></i><i class="dk-front"></i><i class="dk-mug"></i><i class="dk-keys"></i>`);
    case "desk-monitor":
      return open(
        "desk-monitor",
        `<div class="dm-frame">
           <div class="dm-screen">
             <div class="dm-wall"><b>tasted.</b></div>
             <div class="dm-bar"></div>
             <div class="dm-icons"><i class="dm-ic folder"></i><i class="dm-ic video"></i><i class="dm-ic doc"></i></div>
             <i class="dm-cursor"></i>
           </div>
           <i class="dm-led"></i>
         </div>
         <i class="dm-neck"></i><i class="dm-foot"></i>`
      );
    case "desk-icons": {
      const icons = p.items || [
        ["folder", "Transcendence"],
        ["video", "tasted-user-flow.mp4"],
        ["doc", "pitch-v4.pptx"],
        ["sheet", "survey.csv"],
      ];
      return open(
        "desk-icons",
        icons.map(([kind, label]) => `<div class="di di-${kind}"><i></i><span>${esc(label)}</span></div>`).join("")
      );
    }
    case "video-window": {
      const chapters = p.chapters || [];
      return open(
        "video-window",
        `<div class="vw-frame">
           <div class="vw-bar"><i class="vw-dot r"></i><i class="vw-dot y"></i><i class="vw-dot g"></i><b>${esc(p.title || "")}</b><span class="vw-time">0:00</span></div>
           <div class="vw-body">
             <video class="vw-video" src="/${esc(p.src)}" poster="/${esc(p.src.replace(/\.mp4$/, "-poster.jpg"))}" muted playsinline preload="auto" data-play-on="${esc(p.playOn || "open")}" data-start="${Number(p.start) || 0}"></video>
             <div class="vw-paused"><b>❚❚</b><span>Paused · K or click to play</span></div>
           </div>
           <div class="vw-progress"><i></i></div>
           <div class="vw-chapters">${chapters.map((c) => `<span data-t="${c.t}">${esc(c.label)}</span>`).join("")}</div>
         </div>`
      );
    }
    case "town-map":
      return open("town-map", townMapHtml(p));
    case "webcam":
      return open("webcam", `<div class="wc-frame"><span class="wc-rec"><i></i>CAM</span></div>`);
    case "nameplate":
      return open("nameplate", `<b>${esc(p.name)}</b><span>${esc(p.role)}</span>`);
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
    <div class="cbubble pre cbubble-${kind}" data-who="${who}" data-tail="${b.tail || "auto"}"${b.then ? ` data-then="${esc(b.then)}"` : ""} style="${style}">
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
  return `<div class="csfx pre csfx-${s.kind || "pop"}" data-at="${s.at || (s.kind === "stamp" ? "end" : "start")}" data-sound="${s.sound || ""}"${s.then ? ` data-then="${esc(s.then)}"` : ""} style="${style}"><span>${esc(s.text)}</span></div>`;
}

function hudHtml(h) {
  switch (h.type) {
    case "broadcast":
      return `
        <div class="hud hud-broadcast">
          <div class="hb-live"><i></i>${esc(h.tag || "LIVE")}</div>
          <div class="hb-logo">FN<b>24</b></div>
          <div class="hb-third">
            <div class="hb-kicker">${esc(h.kicker || "BREAKING NEWS")}</div>
            <div class="hb-headline">${esc(h.headline || "")}</div>
          </div>
          <div class="hb-ticker"><div class="hb-track"><span>${esc(h.ticker || "")}</span><span>${esc(h.ticker || "")}</span></div></div>
        </div>`;
    case "chapter-card":
      return `
        <div class="hud hud-chapter-card">
          <div class="cc-no">CHAPTER <b>${esc(h.no)}</b></div>
          <h2 class="cc-title">${esc(h.title)}</h2>
          ${h.teaser ? `<p class="cc-teaser">${esc(h.teaser)}</p>` : ""}
        </div>`;
    case "live-bug":
      return `<div class="hud hud-live-bug"><span><i></i>${esc(h.label || "LIVE")}</span><b>FN<em>24</em></b></div>`;
    case "footage":
      return `<div class="hud hud-footage"><span><i></i>REC</span><b>${esc(h.label || "FILE FOOTAGE")}</b></div>`;
    case "loop-hud": {
      const items = h.items || ["Discover", "Engage", "Connect", "Order", "Health"];
      return `<div class="hud hud-loop">${items
        .map((t) => `<span class="${t.toLowerCase() === h.active ? "on" : ""}">${t}</span>`)
        .join("<i>›</i>")}</div>`;
    }
    default:
      return "";
  }
}

function panelHtml(panel, index) {
  const captions = [...list(panel.caption), ...list(panel.captions)];
  const scripted = Array.isArray(panel.script);
  const scriptHtml = scripted
    ? panel.script
        .map((step) => {
          if (step.caption) return captionHtml(step.caption).replace('class="ccaption ', 'class="ccaption seq ');
          if (step.bubble) return bubbleHtml(step.bubble).replace('class="cbubble ', 'class="cbubble seq ');
          if (step.sfx) return sfxHtml({ ...step.sfx, at: "seq" }).replace('class="csfx ', 'class="csfx seq ');
          return "";
        })
        .join("")
    : "";
  const cam = panel.camera ? ` data-cam='${esc(JSON.stringify(panel.camera))}'` : "";
  const manual = panel.manual ? ' data-manual="true"' : "";
  return `
    <section class="cpanel pre cpanel-${panel.area} tone-${panel.tone || "warm"}${scripted ? " scripted" : ""}" data-index="${index}"${manual}${cam}>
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
        ${list(panel.hud).map(hudHtml).join("")}
        ${list(panel.sfx).map(sfxHtml).join("")}
        ${captions.map(captionHtml).join("")}
        ${list(panel.bubbles).map(bubbleHtml).join("")}
        ${scriptHtml}
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */
export function renderComic(comic, { pageNo = 1, total = 9 } = {}) {
  return `
    <div class="page-face${comic.card ? " is-card" : ""}">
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
        <div class="cover-issue"><b>#01</b><span>Dec 2026</span><span>7 chapters</span></div>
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
/* Closing page: the town map                                          */
/* ------------------------------------------------------------------ */
/** A villager's head only, for avatars. */
export function faceSvg(id, mood = "happy") {
  return villagerSvg(id, { mood }).replace(/viewBox="[^"]*"/, 'viewBox="18 4 164 164"');
}

const RESIDENTS = {
  home: ["maya", "adam", "sara", "karim"],
  couch: ["nora", "ali", "imane", "salma", "yassine"],
  atlas: ["omar", "hind", "mehdi"],
  studio: ["ghita"],
  hq: ["yhossni", "ataai", "motelti", "mel-hamm", "aamraouy"],
};

function townMapHtml(p) {
  const places = p.places || {};
  const events = p.events || [];
  const hq = places.hq;
  const roads = Object.entries(places)
    .filter(([key]) => key !== "hq" && hq)
    .map(([, pl]) => `<line x1="${hq.x}" y1="${hq.y}" x2="${pl.x}" y2="${pl.y}" />`)
    .join("");
  const arc = (a, b) => {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return `M${a.x} ${a.y} Q${(mx - dy * 0.3).toFixed(1)} ${(my + dx * 0.3).toFixed(1)} ${b.x} ${b.y}`;
  };
  const links = events
    .map((e, i) => {
      const a = places[e.from];
      const b = places[e.to];
      return a && b ? `<path class="tm-link k-${e.kind}" style="--i:${i}" pathLength="1" d="${arc(a, b)}" />` : "";
    })
    .join("");
  const buildings = Object.entries(places)
    .map(
      ([key, pl]) => `
        <div class="tm-place tm-${pl.kind}" style="left:${pl.x}%;top:${pl.y}%">
          <div class="tm-building"><i></i>${pl.kind === "hq" ? "<b>tasted.</b>" : pl.kind === "studio" ? "<b>FN24</b>" : ""}</div>
          <span class="tm-label">${esc(pl.label)}</span>
          <div class="tm-residents">${(RESIDENTS[key] || []).map((id) => `<span class="tm-face">${faceSvg(id)}</span>`).join("")}</div>
        </div>`
    )
    .join("");
  const pulses = events
    .map((e, i) => {
      const b = places[e.to];
      return b ? `<i class="tm-pulse k-${e.kind}" style="--i:${i};left:${b.x}%;top:${b.y}%"></i>` : "";
    })
    .join("");
  const pops = events
    .map((e, i) => {
      const a = places[e.from];
      if (!a) return "";
      const below = a.y < 40;
      const left = Math.max(1, Math.min(64, a.x - 17));
      const pos = below ? `top:${a.y + 9}%` : `bottom:${100 - a.y + 7}%`;
      const name = CAST[e.who]?.name || e.who;
      return `
        <div class="tm-pop k-${e.kind}${below ? " below" : ""}" style="--i:${i};left:${left}%;${pos}">
          <span class="tm-pop-face">${faceSvg(e.who, e.kind === "order" ? "excited" : "happy")}</span>
          <span class="tm-pop-text"><b>${esc(name)}</b> ${esc(e.text)}</span>
          <em>${esc(e.kind)}</em>
        </div>`;
    })
    .join("");
  const scooters = ["home", "couch", "casa", "nonna"]
    .filter((k) => places[k] && hq)
    .map((k, i) => {
      const pl = places[k];
      return `<i class="tm-scooter" style="--x1:${hq.x}%;--y1:${hq.y}%;--x2:${pl.x}%;--y2:${pl.y}%;--d:${(i * 1.7).toFixed(1)}s"></i>`;
    })
    .join("");
  return `
    <div class="tm-ground">
      <i class="tm-park p1"></i><i class="tm-park p2"></i><i class="tm-park p3"></i>
      <i class="tm-tree t1"></i><i class="tm-tree t2"></i><i class="tm-tree t3"></i><i class="tm-tree t4"></i><i class="tm-tree t5"></i><i class="tm-tree t6"></i>
    </div>
    <svg class="tm-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="tm-river" d="M58 -2 C 52 20, 66 34, 60 50 S 54 80, 62 102" />
      <g class="tm-roads">${roads}</g>
      <g class="tm-roadlines">${roads}</g>
      <g class="tm-links">${links}</g>
    </svg>
    <span class="tm-bridge-label">THE BRIDGE</span>
    ${scooters}
    ${buildings}
    ${pulses}
    ${pops}
    <div class="tm-legend"><span class="k-discover">Discover</span><span class="k-engage">Engage</span><span class="k-connect">Connect</span><span class="k-order">Order</span><span class="k-health">Health</span></div>`;
}

/* ------------------------------------------------------------------ */
/* Video (chapter 06)                                                  */
/* ------------------------------------------------------------------ */
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Gives each video window its clock, progress bar, chapter chips and click-to-pause. */
function wireVideos(root) {
  root.querySelectorAll("video.vw-video").forEach((video) => {
    if (video.dataset.wired) return;
    video.dataset.wired = "1";
    const win = video.closest(".prop-video-window");
    const time = win.querySelector(".vw-time");
    const bar = win.querySelector(".vw-progress i");
    const chips = [...win.querySelectorAll(".vw-chapters span")];
    const start = Number(video.dataset.start) || 0;
    const update = () => {
      const t = video.currentTime;
      const d = video.duration || 0;
      time.textContent = d ? `${clock(t)} / ${clock(d)}` : clock(t);
      bar.style.width = d ? `${(t / d) * 100}%` : "0%";
      let active = -1;
      chips.forEach((c, i) => {
        if (t >= Number(c.dataset.t)) active = i;
      });
      chips.forEach((c, i) => {
        c.classList.toggle("on", i === active);
        c.classList.toggle("past", i < active);
      });
    };
    const skipIntro = () => {
      if (video.currentTime < start) video.currentTime = start;
      update();
    };
    if (video.readyState >= 1) skipIntro();
    else video.addEventListener("loadedmetadata", skipIntro, { once: true });
    video.addEventListener("timeupdate", update);
    video.addEventListener("play", () => win.classList.remove("is-paused", "is-ended"));
    video.addEventListener("pause", () => win.classList.toggle("is-paused", !video.ended));
    video.addEventListener("ended", () => win.classList.add("is-ended"));
    win.querySelector(".vw-body").addEventListener("click", () => mediaControl(root, "toggle"));
    chips.forEach((c) =>
      c.addEventListener("click", () => {
        video.currentTime = Math.max(start, Number(c.dataset.t));
        video.play().catch(() => {});
      })
    );
  });
}

const playVideos = (panel, name) =>
  panel?.querySelectorAll(`video[data-play-on="${name}"]`).forEach((v) => {
    if (v.paused && !v.ended && !v.dataset.started) {
      v.dataset.started = "1";
      v.play().catch(() => {});
    }
  });

/**
 * Presenter controls for the page's video, once its window is open:
 * "toggle" (K / click), "back" (J, −10 s), "forward" (L, +10 s).
 * Returns false when the page has no open video.
 */
export function mediaControl(root, action) {
  const video = root?.querySelector("video.vw-video[data-started]");
  if (!video) return false;
  if (action === "toggle") {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  } else if (action === "back" || action === "forward") {
    const d = video.duration || 0;
    video.currentTime = Math.max(0, Math.min(d - 0.1, video.currentTime + (action === "back" ? -10 : 10)));
    if (video.ended || video.paused) video.closest(".prop-video-window").classList.remove("is-ended");
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Animation                                                           */
/* ------------------------------------------------------------------ */
/**
 * Plays a page in reading order: each panel wipes in, its cast pops up,
 * phones slide in, SFX burst, then captions and bubbles type out while the
 * speaker talks. A panel marked `manual` is held back until `revealManual()`
 * is called (the next Continue/Space). Returns
 * { finish, isTyping, hasPendingManual, revealManual, cancel }.
 */
export function animateComic(root, { onDone, onChar, onSfx, instant = false, delay = 0 } = {}) {
  const panels = [...root.querySelectorAll(".cpanel")];
  const manualPanel = panels.find((panel) => panel.dataset.manual === "true") || null;
  const autoPanels = panels.filter((panel) => panel !== manualPanel);
  const typed = [...root.querySelectorAll(".ctext-typed")];
  typed.forEach((el) => {
    el.textContent = "";
  });
  wireVideos(root);

  let cancelled = false;
  let done = false;
  let autoComplete = !manualPanel;
  let manualRevealed = false;
  let timers = [];
  const touched = new Set();

  const stopped = () => cancelled || done;
  const hiddenManual = (el) => Boolean(el.closest("[data-manual]")) && !manualRevealed;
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

  // An element with data-then="x" adds class "then-x" to its panel when it plays.
  const trigger = (el) => {
    if (!el.dataset.then) return;
    const panel = el.closest(".cpanel");
    panel?.classList.add(`then-${el.dataset.then}`);
    playVideos(panel, el.dataset.then);
  };

  const settle = () => {
    root.querySelectorAll(".pre").forEach((el) => {
      if (hiddenManual(el)) return;
      show(el);
    });
    root.querySelectorAll(".talking").forEach((el) => el.classList.remove("talking"));
    root.querySelectorAll(".is-active").forEach((el) => el.classList.remove("is-active"));
    root.querySelectorAll(".cpanel").forEach((el) => {
      if (hiddenManual(el)) return;
      el.classList.add("live");
    });
    root.querySelectorAll(".cphone").forEach((el) => {
      if (hiddenManual(el)) return;
      el.classList.add("live");
    });
    typed.forEach((el) => {
      if (hiddenManual(el)) return;
      el.textContent = el.dataset.text || "";
      el.closest(".ctext")?.classList.add("complete");
    });
    root.querySelectorAll("[data-count]").forEach((el) => {
      if (hiddenManual(el)) return;
      el.textContent = `${el.dataset.count}${el.dataset.suffix || ""}`;
    });
    root.querySelectorAll("[data-then]").forEach((el) => {
      if (hiddenManual(el)) return;
      trigger(el);
    });
    root.querySelectorAll(".cpanel[data-cam]").forEach((panel) => {
      if (hiddenManual(panel)) return;
      const cam = panel.querySelector(".cpanel-cam");
      if (gsap.isTweening(cam)) return; // still drifting at the natural end: let it finish
      const { to, origin = "50% 50%" } = JSON.parse(panel.dataset.cam);
      gsap.set(cam, { ...to, transformOrigin: origin });
    });
  };

  const finish = () => {
    if (done) return;
    autoComplete = true;
    done = true;
    timers.forEach(clearTimeout);
    timers = [];
    touched.forEach((el) => {
      gsap.killTweensOf(el);
      if (el instanceof Element) gsap.set(el, { clearProps: "transform,opacity,clipPath,visibility" });
    });
    settle();
    if (!manualPanel || manualRevealed) onDone?.();
  };

  const cancel = () => {
    cancelled = true;
    root.querySelectorAll("video").forEach((v) => v.pause());
    timers.forEach(clearTimeout);
    timers = [];
    touched.forEach((el) => gsap.killTweensOf(el));
  };

  if (instant) {
    autoComplete = true;
    manualRevealed = true;
    done = true;
    settle();
    onDone?.();
    return {
      finish: () => {},
      isTyping: () => false,
      hasPendingManual: () => false,
      revealManual: () => false,
      cancel,
    };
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
    trigger(bubble);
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
    trigger(sfx);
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
    if (panel.dataset.cam) {
      const { from, to, duration = 6, ease = "power1.inOut", origin = "50% 50%" } = JSON.parse(panel.dataset.cam);
      tween(cam, { ...from, transformOrigin: origin }, { ...to, duration, ease }).then(() => panel.classList.add("live"));
    } else {
      tween(cam, { scale: 1.12 }, { scale: 1, duration: 1.1, ease: "power2.out" }).then(() => {
        if (!stopped()) gsap.set(cam, { clearProps: "transform" });
        panel.classList.add("live");
      });
    }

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
    if (panel.classList.contains("scripted")) {
      for (const el of text.querySelectorAll(".seq")) {
        if (stopped()) return;
        if (el.classList.contains("cbubble")) await playBubble(el, panel);
        else if (el.classList.contains("ccaption")) await playCaption(el);
        else {
          await playSfx(el);
          await wait(420);
        }
      }
    }
    for (const el of text.querySelectorAll(".ccaption[data-pos='top']:not(.seq), .cbubble:not(.seq)")) {
      if (stopped()) return;
      if (el.classList.contains("cbubble")) await playBubble(el, panel);
      else await playCaption(el);
    }
    for (const cap of text.querySelectorAll(".ccaption[data-pos='bottom']:not(.seq)")) {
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

  const revealManual = () => {
    if (!manualPanel || manualRevealed || !autoComplete) return false;
    manualRevealed = true;
    done = false;
    playPanel(manualPanel, panels.indexOf(manualPanel)).then(() => {
      if (cancelled) return;
      settle();
      done = true;
      onDone?.();
    });
    return true;
  };

  (async () => {
    if (delay) await wait(delay);
    for (let i = 0; i < autoPanels.length; i += 1) {
      if (stopped()) return;
      await playPanel(autoPanels[i], i);
    }
    if (!stopped()) {
      autoComplete = true;
      settle();
      done = true;
      if (!manualPanel) onDone?.();
    }
  })();

  return {
    finish,
    isTyping: () => !done,
    hasPendingManual: () => Boolean(manualPanel) && autoComplete && !manualRevealed,
    revealManual,
    cancel,
  };
}
