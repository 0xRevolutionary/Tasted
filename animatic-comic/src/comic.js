import gsap from "gsap";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function characterHtml(character) {
  const flip = character.flip ? "transform:scaleX(-1);" : "";
  const gray = character.gray ? "filter:grayscale(.55) brightness(.85);" : "";
  const deadClass = character.dead ? " cchar-dead" : "";
  return `<img class="cchar${character.gray ? " cchar-gray" : ""}${deadClass}" src="/characters/${character.id}.svg" alt="" style="left:${character.left}%;height:${character.height}%;${flip}${gray}" />`;
}

function phoneHtml(phone) {
  if (!phone) return "";
  const { type, left, bottom } = phone;
  return `
    <div class="cphone cphone-${type}" style="left:${left}%;bottom:${bottom}%;">
      <div class="cphone-screen">${phoneScreen(type)}</div>
    </div>
  `;
}

function phoneScreen(type) {
  switch (type) {
    case "delivery":
      return `
        <div class="cph-head">delivery</div>
        <div class="cph-search">Spicy Miso Ramen</div>
        <div class="cph-row">Burgers</div>
        <div class="cph-row">Pizza</div>
        <div class="cph-row">Sushi</div>
        <div class="cph-note">4.2 ★ · No inspiration</div>
      `;
    case "delivery-two":
      return `
        <div class="cph-head">delivery</div>
        <div class="cph-search">Tonight</div>
        <div class="cph-row">Salad</div>
        <div class="cph-row">Tacos</div>
        <div class="cph-row">Shawarma</div>
        <div class="cph-note">Still scrolling…</div>
      `;
    case "social":
      return `
        <div class="cph-head">For you</div>
        <div class="cph-social-img"><img src="/app/ramen.jpg" alt="" /></div>
        <div class="cph-social-meta">♥ 12.4k &nbsp; ◌ 238</div>
        <div class="cph-note">The best spicy miso in Rabat.</div>
      `;
    case "tag":
      return `
        <div class="cph-head">Post</div>
        <div class="cph-social-img"><img src="/app/ramen.jpg" alt="" /></div>
        <div class="cph-tag">@atlasramen</div>
        <div class="cph-note">No menu link. No order button.</div>
      `;
    case "search":
      return `
        <div class="cph-browser">google.com</div>
        <div class="cph-search">best spicy miso ramen rabat</div>
        <div class="cph-row">Best ramen in Rabat</div>
        <div class="cph-row">Atlas Ramen House</div>
        <div class="cph-row">Spicy Miso near me</div>
        <div class="cph-note">Not on delivery.</div>
      `;
    case "analytics":
      return `
        <div class="cph-head">Atlas Ramen House</div>
        <div class="cph-kicker">SOCIAL POST</div>
        <div class="cph-big">40.2k</div>
        <div class="cph-small">views</div>
        <div class="cph-stats"><span>3.1k likes</span><span>87 comments</span></div>
        <div class="cph-note">2 orders</div>
      `;
    case "dm":
      return `
        <div class="cph-head">Messages</div>
        <div class="cph-msg left">Can we order this tonight?</div>
        <div class="cph-msg right">We're at 48 Rue des Gourmets.</div>
        <div class="cph-msg left">Are you on Glovo?</div>
        <div class="cph-msg right">Not yet.</div>
        <div class="cph-note">Seen. No order.</div>
      `;
    case "invoice":
      return `
        <div class="cph-head">INVOICE</div>
        <div class="cph-kicker">MONTHLY</div>
        <div class="cph-row">Boosts</div>
        <div class="cph-row">Influencers</div>
        <div class="cph-big">25%</div>
        <div class="cph-small">commission</div>
        <div class="cph-note">2 orders.</div>
      `;
    case "tasted-post":
      return `
        <div class="cph-head">Tasted</div>
        <div class="cph-social-img"><img src="/app/ramen.jpg" alt="" /></div>
        <div class="cph-title">Spicy Miso Ramen</div>
        <div class="cph-note">Atlas Ramen House · $14</div>
        <div class="cph-btn">Order this dish</div>
      `;
    case "tasted-order":
      return `
        <div class="cph-head">Tasted</div>
        <div class="cph-check">✓</div>
        <div class="cph-title">Request sent.</div>
        <div class="cph-note">Spicy Miso Ramen</div>
        <div class="cph-note">Order #1042</div>
        <div class="cph-btn">Omar has your order</div>
      `;
    case "queue":
      return `
        <div class="cph-head">Business</div>
        <div class="cph-kicker">RESTAURANT ORDERS</div>
        <div class="cph-order-row">Maya · Spicy Miso Ramen</div>
        <div class="cph-note">Just now · #1042</div>
        <div class="cph-btn">Accept request</div>
      `;
    case "chat":
      return `
        <div class="cph-head">Atlas Ramen House</div>
        <div class="cph-msg right">Is the miso ramen available?</div>
        <div class="cph-msg left">It has a kick. We can go lighter.</div>
        <div class="cph-msg right">Perfect.</div>
      `;
    default:
      return "";
  }
}

function propHtml(prop, tone) {
  switch (prop) {
    case "couch":
      return '<div class="prop-couch"></div>';
    case "fridge":
      return `
        <div class="prop-fridge">
          <div class="fridge-door"></div>
          <div class="fridge-shelf"></div>
          <div class="fridge-shelf"></div>
          <div class="fridge-empty">EMPTY</div>
        </div>
      `;
    case "death":
      return `
        <div class="prop-death">
          <span class="cobweb cw1"></span><span class="cobweb cw2"></span><span class="cobweb cw3"></span>
          <div class="death-dust"></div>
        </div>
      `;
    case "ramen":
      return '<div class="prop-ramen"><img src="/app/ramen.jpg" alt="" /></div>';
    case "rail":
      return `
        <div class="prop-rail">
          <div class="rail-ticket">#1041</div>
          <div class="rail-ticket">#1042</div>
          <div class="rail-empty">2 orders</div>
        </div>
      `;
    case "empty":
      return `
        <div class="prop-empty">
          <div class="empty-window"></div>
          <div class="empty-table"></div>
          <div class="empty-chair"></div>
        </div>
      `;
    case "loop":
      return `
        <div class="loop-wordmark">Tasted</div>
        <div class="prop-loop">
          <span>DISCOVER</span><span>ENGAGE</span><span>CONNECT</span><span>ORDER</span>
        </div>
      `;
    default:
      return "";
  }
}

function panelHtml(panel) {
  const chars = (panel.chars || []).map(characterHtml).join("");
  const bubbles = (panel.bubbles || [])
    .map(
      (b) => `
      <div class="cbubble cbubble-${b.side}" style="top:${b.top}%;">
        <div class="cbubble-name">${escapeHtml(b.who)}</div>
        <span class="cbubble-text" data-text="${escapeHtml(b.text)}"></span>
      </div>`
    )
    .join("");
  const caption = panel.caption
    ? `<div class="ccaption ccaption-${panel.caption.pos}">${panel.caption.text}</div>`
    : "";
  const sfx = panel.sfx
    ? `<div class="csfx" style="left:${panel.sfx.left}%;top:${panel.sfx.top}%;">${panel.sfx.text}</div>`
    : "";
  return `
    <section class="cpanel cpanel-${panel.area} tone-${panel.tone}">
      ${propHtml(panel.prop, panel.tone)}
      ${chars}
      ${phoneHtml(panel.phone)}
      ${bubbles}
      ${caption}
      ${sfx}
    </section>
  `;
}

export function renderComic(comic) {
  return `
    <div class="comic-page layout-${comic.layout}">
      <header class="comic-head">
        <div class="comic-chapter">${comic.chapterNo}</div>
        <h1 class="comic-title">${comic.chapterTitle}</h1>
        <div class="comic-page-caption">${comic.pageCaption}</div>
      </header>
      <div class="comic-grid layout-${comic.layout}">
        ${comic.panels.map(panelHtml).join("")}
      </div>
    </div>
  `;
}

export function animateComic(root, { onDone, onChar, instant = false } = {}) {
  const panels = [...root.querySelectorAll(".cpanel")];
  const bubbles = [...root.querySelectorAll(".cbubble-text")];
  bubbles.forEach((bubble) => {
    bubble.textContent = "";
  });

  let cancelled = false;
  let done = false;
  let timers = [];

  const clearTimers = () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers = [];
  };

  const finish = () => {
    if (done) return;
    done = true;
    clearTimers();
    bubbles.forEach((bubble) => {
      bubble.textContent = bubble.dataset.text || "";
    });
    onDone?.();
  };

  const cancel = () => {
    cancelled = true;
    clearTimers();
  };

  if (instant) {
    finish();
    return { finish, isTyping: () => false, cancel };
  }

  gsap.fromTo(
    panels,
    { opacity: 0, y: 26, clipPath: "inset(0 100% 0 0)" },
    {
      opacity: 1,
      y: 0,
      clipPath: "inset(0 0% 0 0)",
      duration: 0.55,
      stagger: 0.1,
      ease: "power3.out",
    }
  );
  gsap.fromTo(
    ".comic-head",
    { opacity: 0, y: -16 },
    { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
  );

  const typeBubble = (bubble, index) =>
    new Promise((resolve) => {
      const text = bubble.dataset.text || "";
      let i = 0;
      const step = () => {
        if (cancelled || done) {
          resolve();
          return;
        }
        if (i >= text.length) {
          resolve();
          return;
        }
        const char = text[i];
        bubble.textContent = text.slice(0, i + 1);
        if (onChar && char.trim()) onChar(char);
        i += 1;
        const delay = /[.!?]/.test(char) ? 130 : /[,;]/.test(char) ? 65 : 26;
        timers.push(setTimeout(step, delay));
      };
      timers.push(setTimeout(step, 180 + index * 70));
    });

  (async () => {
    for (let i = 0; i < bubbles.length; i += 1) {
      if (cancelled || done) return;
      await typeBubble(bubbles[i], i);
      if (cancelled || done) return;
      await new Promise((resolve) => timers.push(setTimeout(resolve, 110)));
    }
    if (!cancelled && !done) {
      done = true;
      onDone?.();
    }
  })();

  return { finish, isTyping: () => !done, cancel };
}
