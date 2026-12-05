const cards = (items) =>
  items
    .map(
      (item) => `
      <article class="ov-card">
        <div class="ov-tag">${item.tag}</div>
        <h3>${item.title}</h3>
        <p>${item.body}</p>
      </article>`
    )
    .join("");

export function renderOverlay(overlay) {
  const { type, kicker, title, subtitle, foot } = overlay;

  const header = `
    <div class="ov-kicker">${kicker}</div>
    <h1 class="ov-title">${title}</h1>
    ${subtitle ? `<p class="ov-sub">${subtitle}</p>` : ""}
  `;

  let content = "";
  let extraClass = "";

  switch (type) {
    case "hook":
      extraClass = "ov-hook";
      content = `
        <div class="ov-hook-grid">
          <div class="ov-hook-copy">
            <div class="ov-hook-prompt">Most of us do one of these.</div>
            <div class="ov-hook-actions">
              <span>Screenshot it</span>
              <span>Search Google</span>
              <span>Open a delivery app</span>
              <span>Give up</span>
            </div>
          </div>
          <div class="ov-hook-art">
            <img src="${overlay.image}" alt="" />
            <div class="ov-hook-caption">${overlay.note}</div>
          </div>
        </div>
      `;
      break;

    case "gap":
      extraClass = "ov-gap";
      content = `
        <div class="ov-flow">
          ${overlay.steps
            .map(
              (s) => `
            <article class="ov-step">
              <div class="ov-step-tag">${s.tag}</div>
              <h3>${s.title}</h3>
              <p>${s.body}</p>
            </article>`
            )
            .join('<div class="ov-arrow">→</div>')}
        </div>
      `;
      break;

    case "costs":
      extraClass = "ov-cards";
      content = `<div class="ov-grid-3">${cards(overlay.cards)}</div>`;
      break;

    case "survey":
      extraClass = "ov-survey-wrap";
      content = `
        <div class="ov-survey">
          ${overlay.stats
            .map(
              (s) => `
            <div class="ov-stat">
              <div class="ov-stat-value">${s.value}</div>
              <div class="ov-stat-label">${s.label}</div>
              <div class="ov-stat-note">${s.note}</div>
            </div>`
            )
            .join("")}
          <aside class="ov-quotes">
            <div class="ov-quote-kicker">IN THEIR WORDS</div>
            ${overlay.quotes.map((q) => `<div class="ov-quote">${q}</div>`).join("")}
            <div class="ov-quote-note">open survey responses</div>
          </aside>
        </div>
      `;
      break;

    case "statement":
      extraClass = "ov-statement";
      content = `
        <div class="ov-statement-body">
          ${overlay.accent ? `<div class="ov-accent">${overlay.accent}</div>` : ""}
          <p>${overlay.body}</p>
        </div>
      `;
      break;

    case "loop":
      extraClass = "ov-loop-wrap";
      content = `
        <div class="ov-loop">
          ${overlay.items
            .map(
              (item) => `
            <article class="ov-loop-card">
              <div class="ov-loop-top"><span>${item.tag}</span><span class="ov-loop-dot"></span></div>
              <h3>${item.title}</h3>
              <p>${item.body}</p>
            </article>`
            )
            .join("")}
        </div>
      `;
      break;

    case "product":
      extraClass = "ov-product-wrap";
      content = `
        <div class="ov-product">
          <div class="ov-product-art">
            <img src="${overlay.image}" alt="" />
            <span class="ov-floating-btn">Order this dish</span>
          </div>
          <div class="ov-product-points">
            ${overlay.points
              .map(
                (p) => `
              <div class="ov-point">
                <span>${p.tag}</span>
                <div><h3>${p.title}</h3><p>${p.body}</p></div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      `;
      break;

    case "stack":
      extraClass = "ov-stack-wrap";
      content = `
        <div class="ov-stack">
          ${overlay.cards
            .map(
              (c) => `
            <article class="ov-stack-card">
              <div class="ov-stack-label">${c.label}</div>
              ${c.lines.map((line) => `<div class="ov-stack-line">${line}</div>`).join("")}
            </article>`
            )
            .join("")}
        </div>
      `;
      break;

    case "architecture":
      extraClass = "ov-arch-wrap";
      content = `
        <div class="ov-arch">
          <div class="ov-arch-col">
            <div class="ov-arch-label">CLIENT</div>
            <div class="ov-node ov-node-client">React SPA</div>
            <div class="ov-arch-arrow">↓</div>
            <div class="ov-arch-label">EDGE</div>
            <div class="ov-node ov-node-edge">nginx</div>
          </div>
          <div class="ov-arch-col ov-arch-col-wide">
            <div class="ov-arch-label">SIX DJANGO SERVICES</div>
            <div class="ov-service-grid">
              ${overlay.services
                .map(
                  (s, i) => `
                <div class="ov-service">
                  <strong>${s}</strong>
                  <span>${overlay.stores[i]}</span>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
      break;

    case "split":
      extraClass = "ov-split-wrap";
      content = `
        <div class="ov-split">
          <div class="ov-split-head">${overlay.leftTitle}</div>
          <div class="ov-split-head">${overlay.rightTitle}</div>
          ${overlay.rows
            .map(
              (r) => `
            <div class="ov-split-left">${r.left}</div>
            <div class="ov-split-right">${r.right}</div>`
            )
            .join("")}
        </div>
      `;
      break;

    case "team":
      extraClass = "ov-team-wrap";
      content = `
        <div class="ov-team">
          ${overlay.people
            .map(
              (p) => `
            <article class="ov-person">
              <div class="ov-person-avatar">${p.name.slice(0, 2).toUpperCase()}</div>
              <h3>${p.name}</h3>
              <p class="ov-person-role">${p.role}</p>
              <p class="ov-person-note">${p.note}</p>
            </article>`
            )
            .join("")}
        </div>
      `;
      break;

    case "timeline":
      extraClass = "ov-timeline-wrap";
      content = `
        <div class="ov-timeline">
          ${overlay.items
            .map(
              (item) => `
            <article class="ov-phase">
              <div class="ov-phase-tag">${item.phase}</div>
              <h3>${item.title}</h3>
              <p>${item.body}</p>
            </article>`
            )
            .join("")}
        </div>
      `;
      break;

    case "future":
      extraClass = "ov-future-wrap";
      content = `
        <div class="ov-future">
          ${overlay.items
            .map(
              (item) => `
            <article class="ov-horizon">
              <div class="ov-horizon-tag">${item.tag}</div>
              <h3>${item.title}</h3>
              <p>${item.body}</p>
            </article>`
            )
            .join("")}
        </div>
      `;
      break;

    case "close":
      extraClass = "ov-close";
      content = `
        <div class="ov-close-art">
          <div class="ov-close-loop">
            <span>⌕ Discover</span><span>♥ Engage</span><span>◌ Connect</span><span>▢ Order</span>
          </div>
        </div>
      `;
      break;


    case "cost":
      extraClass = "ov-cost-wrap";
      content = `
        <div class="ov-cost">
          ${overlay.cards
            .map(
              (c) => `
            <article class="ov-cost-card">
              <div class="ov-cost-label">${c.label}</div>
              <div class="ov-cost-value">${c.value}<span>${c.unit}</span></div>
              <div class="ov-cost-meter"><span></span></div>
              <div class="ov-cost-zero">${c.zero}</div>
              <p>${c.note}</p>
            </article>`
            )
            .join("")}
        </div>
      `;
      break;

    case "bridge":
      extraClass = "ov-bridge-wrap";
      content = `
        <div class="ov-bridge">
          <div class="ov-bridge-node ov-bridge-post">
            <img src="/app/ramen.jpg" alt="" />
            <span>POST</span>
            <strong>Inspiration</strong>
          </div>
          <div class="ov-bridge-gap">
            <div class="ov-bridge-line"></div>
            <div class="ov-bridge-x">×</div>
            <div class="ov-bridge-planks">
              <span>Discover</span><span>Engage</span><span>Connect</span><span>Order</span>
            </div>
          </div>
          <div class="ov-bridge-node ov-bridge-order">
            <span>ORDER</span>
            <strong>Conversion</strong>
            <div class="ov-bridge-ticket">#1042</div>
          </div>
        </div>
      `;
      break;

    default:
      content = "";
  }

  return `
    <div class="ov ${extraClass}">
      <div class="ov-inner">
        ${header}
        ${content}
        ${foot ? `<div class="ov-foot">${foot}</div>` : ""}
      </div>
    </div>
  `;
}
