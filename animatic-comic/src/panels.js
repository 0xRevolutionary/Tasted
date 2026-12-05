const ramen = "/ramen.svg";

const status = `
  <div class="p-status">
    <span>9:41</span>
    <span class="p-status-icons">●●●</span>
  </div>
`;

const top = (right = "⌕") => `
  <div class="p-top">
    <span class="p-brand">Tasted</span>
    <span class="p-top-icon">${right}</span>
  </div>
`;

const avatar = (letter, tone = "warm") =>
  `<span class="p-avatar p-avatar-${tone}">${letter}</span>`;

const feedPost = (img, author, place, caption, likes) => `
  <article class="p-post">
    <div class="p-post-head">
      ${avatar(author.slice(0, 1).toUpperCase(), "warm")}
      <div>
        <div class="p-post-author">${author}</div>
        <div class="p-post-place">${place}</div>
      </div>
      <span class="p-post-more">···</span>
    </div>
    <img class="p-post-img${img.endsWith('.svg') ? ' p-post-img-ramen' : ''}" src="${img}" alt="" />
    <div class="p-post-actions">
      <span>♥</span><span>◌</span><span class="p-post-save">▢</span>
    </div>
    <div class="p-post-likes">${likes} likes</div>
    <div class="p-post-caption">${caption}</div>
    <button class="p-btn p-btn-order">Order this dish</button>
  </article>
`;

export function renderPanel(panel) {
  switch (panel) {
    case "login":
      return `
        ${status}
        ${top("Food lover")}
        <div class="p-body p-login">
          <div class="p-kicker">WELCOME BACK</div>
          <h1 class="p-title">Find your<br />next meal.</h1>
          <p class="p-muted">Discover food through people, not menus.</p>
          <label class="p-label">Email</label>
          <div class="p-input">maya@tasted.test</div>
          <label class="p-label">Password</label>
          <div class="p-input p-password">••••••••</div>
          <button class="p-btn p-btn-primary">Sign in</button>
          <div class="p-hint">New here? <span>Create an account</span></div>
        </div>
      `;

    case "profile":
      return `
        ${status}
        ${top("⚙")}
        <div class="p-body">
          <div class="p-profile-head">
            ${avatar("M", "warm")}
            <div>
              <div class="p-profile-name">Maya</div>
              <div class="p-muted">@maya_eats · Casablanca</div>
            </div>
          </div>
          <p class="p-bio">Ramen hunter. Weekend baker. Always looking for the next hidden gem.</p>
          <div class="p-stats">
            <div><strong>128</strong><span>followers</span></div>
            <div><strong>94</strong><span>following</span></div>
            <div><strong>36</strong><span>posts</span></div>
          </div>
          <div class="p-tabs"><span class="active">Posts</span><span>Friends</span></div>
          <div class="p-grid">
            <img src="/food/food.jpg" alt="" />
            <img src="/food/waffle.jpg" alt="" />
            <img src="/food/frappe.jpg" alt="" />
          </div>
        </div>
      `;

    case "omar-profile":
      return `
        ${status}
        ${top("⚙")}
        <div class="p-body">
          <div class="p-profile-head">
            ${avatar("O", "cool")}
            <div>
              <div class="p-profile-name">Atlas Ramen House</div>
              <div class="p-muted">@atlasramen · Rabat</div>
            </div>
          </div>
          <p class="p-bio">Slow broth, handmade noodles, and toppings worth the queue.</p>
          <div class="p-stats">
            <div><strong>764</strong><span>followers</span></div>
            <div><strong>18</strong><span>menu items</span></div>
            <div><strong>4.9</strong><span>rating</span></div>
          </div>
          <button class="p-btn p-btn-follow">Follow</button>
          <div class="p-tabs"><span class="active">Menu</span><span>Posts</span></div>
          <div class="p-menu-row">
            <img src="${ramen}" alt="" />
            <div><strong>Spicy Miso Ramen</strong><span>$14 · ramen</span></div>
          </div>
          <div class="p-menu-row">
            <img src="/food/food.jpg" alt="" />
            <div><strong>Seasonal Plate</strong><span>$12.50 · mains</span></div>
          </div>
        </div>
      `;

    case "feed":
      return `
        ${status}
        ${top("⌕")}
        <div class="p-body">
          <div class="p-searchbar">Search Tasted</div>
          <div class="p-stories">
            <span class="p-story p-story-warm">M</span>
            <span class="p-story p-story-cool">O</span>
            <span class="p-story p-story-green">A</span>
            <span class="p-story p-story-gold">S</span>
          </div>
          ${feedPost(
            "/ramen.svg",
            "Atlas Ramen House",
            "Rabat · 2h",
            "Slow broth, handmade noodles, no shortcuts.",
            "248"
          )}
        </div>
      `;

    case "search":
      return `
        ${status}
        ${top("⌕")}
        <div class="p-body">
          <div class="p-searchbar p-searchbar-active"><span>ramen</span><span class="p-caret"></span></div>
          <div class="p-tabs p-tabs-search">
            <span>All</span><span>Users</span><span>Posts</span><span class="active">Menu</span>
          </div>
          <div class="p-result">
            <img class="p-result-img-ramen" src="${ramen}" alt="" />
            <div class="p-result-copy">
              <div class="p-result-title">Spicy Miso Ramen</div>
              <div class="p-muted">Atlas Ramen House · $14</div>
              <div class="p-result-tags"><span>ramen</span><span>spicy</span></div>
            </div>
            <span class="p-result-arrow">→</span>
          </div>
          <div class="p-result p-result-small">
            <img src="/food/frappe.jpg" alt="" />
            <div class="p-result-copy">
              <div class="p-result-title">Matcha Latte</div>
              <div class="p-muted">Atlas Ramen House · $5</div>
            </div>
          </div>
        </div>
      `;

    case "post":
      return `
        ${status}
        <div class="p-top p-top-back"><span>←</span><span class="p-brand">Post</span><span>···</span></div>
        <div class="p-body p-body-post">
          <img class="p-post-hero" src="${ramen}" alt="" />
          <div class="p-post-title">Spicy Miso Ramen</div>
          <div class="p-muted">Atlas Ramen House · $14</div>
          <div class="p-rating">★★★★★ <span>4.9</span></div>
          <p class="p-caption">Rich miso broth, chilli oil, pork and a soft egg. The one Maya keeps coming back for.</p>
          <div class="p-post-actions p-post-actions-post"><span>♥ 248</span><span>◌ 31</span><span class="p-post-save">▢</span></div>
          <button class="p-btn p-btn-primary p-btn-order-now">Order this dish</button>
        </div>
      `;

    case "chat-1":
      return `
        ${status}
        <div class="p-chat-head">
          ${avatar("O", "cool")}
          <div><div class="p-chat-name">Atlas Ramen House</div><div class="p-online">● online</div></div>
          <span class="p-top-icon">···</span>
        </div>
        <div class="p-chat-body">
          <div class="p-chat-date">Today</div>
          <div class="p-msg p-msg-maya">Is the miso ramen available tonight?</div>
          <div class="p-typing"><span></span><span></span><span></span></div>
        </div>
        <div class="p-chat-input">Message…</div>
      `;

    case "chat-2":
      return `
        ${status}
        <div class="p-chat-head">
          ${avatar("O", "cool")}
          <div><div class="p-chat-name">Atlas Ramen House</div><div class="p-online">● online</div></div>
          <span class="p-top-icon">···</span>
        </div>
        <div class="p-chat-body">
          <div class="p-chat-date">Today</div>
          <div class="p-msg p-msg-maya">Is the miso ramen available tonight?</div>
          <div class="p-msg p-msg-omar">It has a kick. We can go lighter.</div>
          <div class="p-msg p-msg-maya p-msg-short">Perfect.</div>
        </div>
        <div class="p-chat-input">Message…</div>
      `;

    case "order":
      return `
        ${status}
        ${top("⌕")}
        <div class="p-body p-order-body">
          <div class="p-success">✓</div>
          <div class="p-kicker">REQUEST SENT</div>
          <h2 class="p-order-title">Omar has your order.</h2>
          <p class="p-muted p-center">The restaurant will confirm and handle fulfillment.</p>
          <div class="p-order-card">
            <img src="${ramen}" alt="" />
            <div>
              <strong>Spicy Miso Ramen</strong>
              <span>Atlas Ramen House</span>
              <span class="p-order-status">● Waiting for Omar</span>
            </div>
          </div>
          <div class="p-ticket-strip"><span>ORDER #1042</span><span>1 item</span><span>$14.00</span></div>
          <div class="p-hint p-center">You can track this in My orders</div>
        </div>
      `;

    case "queue":
      return `
        ${status}
        <div class="p-top p-top-business"><span class="p-brand">Tasted</span><span class="p-pill p-pill-blue">Business</span></div>
        <div class="p-body">
          <div class="p-kicker">RESTAURANT ORDERS</div>
          <h2 class="p-queue-title">Incoming request</h2>
          <div class="p-order-row">
            ${avatar("M", "warm")}
            <div class="p-order-copy">
              <strong>Maya · 1 item</strong>
              <span>Spicy Miso Ramen</span>
              <span class="p-muted">Just now · Order #1042</span>
            </div>
            <span class="p-price">$14</span>
          </div>
          <button class="p-btn p-btn-accepted">Accepted ✓</button>
          <div class="p-accepted">✓ Added to the queue</div>
          <div class="p-hint p-center">The restaurant handles payment and fulfillment.</div>
        </div>
      `;

    case "health":
      return `
        ${status}
        ${top("⚙")}
        <div class="p-body">
          <div class="p-kicker">TODAY · DEC 5</div>
          <h2 class="p-health-title">Health dashboard</h2>
          <div class="p-health-main">
            <div class="p-ring"><div><strong>1,240</strong><span>/ 2,000 kcal</span></div></div>
            <div class="p-macros">
              <div><span>Protein</span><strong>68g</strong></div>
              <div><span>Carbs</span><strong>142g</strong></div>
              <div><span>Fat</span><strong>41g</strong></div>
            </div>
          </div>
          <div class="p-logged">
            <img src="${ramen}" alt="" />
            <div><strong>Spicy Miso Ramen</strong><span>620 kcal · lunch</span></div>
            <span class="p-check">✓</span>
          </div>
          <button class="p-btn p-btn-soft">Log another meal</button>
          <div class="p-api-chip">API key ready · /api-docs</div>
        </div>
      `;

    case "loop":
      return `
        ${status}
        ${top("✓")}
        <div class="p-body p-loop-body">
          <div class="p-kicker">LOOP COMPLETE</div>
          <h2 class="p-loop-title">One loop closes.</h2>
          <p class="p-muted">The next post starts the next one.</p>
          <div class="p-loop-list">
            <div class="p-loop-item"><span class="p-loop-icon">⌕</span><div><strong>Discover</strong><span>Feed + search</span></div><span class="p-loop-check">✓</span></div>
            <div class="p-loop-item"><span class="p-loop-icon">♥</span><div><strong>Engage</strong><span>Like + comment</span></div><span class="p-loop-check">✓</span></div>
            <div class="p-loop-item"><span class="p-loop-icon">◌</span><div><strong>Connect</strong><span>Chat + presence</span></div><span class="p-loop-check">✓</span></div>
            <div class="p-loop-item"><span class="p-loop-icon">▢</span><div><strong>Order</strong><span>Request + queue</span></div><span class="p-loop-check">✓</span></div>
          </div>
          <div class="p-loop-foot">Health is the after-meal extension.</div>
        </div>
      `;


    case "social":
      return `
        ${status}
        <div class="p-top p-top-social"><span class="p-brand">For you</span><span class="p-top-icon">⌕</span></div>
        <div class="p-body p-body-social">
          <div class="p-social-head">
            <span class="p-avatar p-avatar-warm">Y</span>
            <div><strong>yasmine.eats</strong><span>Rabat · 2h</span></div>
            <span class="p-social-more">···</span>
          </div>
          <img class="p-social-img" src="/app/ramen.jpg" alt="" />
          <div class="p-social-actions"><span>♥ 12.4k</span><span>◌ 238</span><span class="p-social-save">▢</span></div>
          <p class="p-social-caption"><strong>yasmine.eats</strong> The best spicy miso in Rabat. Save this one.</p>
          <div class="p-social-saved">Saved to screenshots</div>
        </div>
      `;

    case "browser":
      return `
        ${status}
        <div class="p-browser-top"><span>←</span><span class="p-url">google.com/search?q=best+spicy+miso+ramen+rabat</span><span>⋯</span></div>
        <div class="p-body p-browser">
          <div class="p-searchbar p-searchbar-active"><span>best spicy miso ramen rabat</span><span class="p-caret"></span></div>
          <div class="p-browser-result"><strong>Best ramen in Rabat</strong><span>10 places · maps · reviews</span></div>
          <div class="p-browser-result"><strong>Atlas Ramen House</strong><span>48 Rue des Gourmets · menu</span></div>
          <div class="p-browser-result"><strong>Spicy Miso Ramen near me</strong><span>delivery apps · prices</span></div>
          <div class="p-browser-note">She leaves the app to search.</div>
        </div>
      `;

    case "delivery":
      return `
        ${status}
        <div class="p-top p-top-delivery"><span class="p-brand">delivery</span><span class="p-top-icon">⌕</span></div>
        <div class="p-body">
          <div class="p-searchbar">Spicy Miso Ramen</div>
          <div class="p-tabs"><span class="active">Dishes</span><span>Restaurants</span></div>
          <div class="p-empty">
            <div class="p-empty-icon">◌</div>
            <strong>No results nearby</strong>
            <span>Try another search or change your address.</span>
          </div>
          <div class="p-delivery-note">The dish is not there.</div>
        </div>
      `;

    case "giveup":
      return `
        <div class="p-body p-giveup">
          <div class="p-giveup-clock">9:41</div>
          <div class="p-giveup-stack">
            <img src="/app/ramen.jpg" alt="" />
            <img src="/app/ramen.jpg" alt="" />
            <img src="/app/ramen.jpg" alt="" />
          </div>
          <div class="p-giveup-title">Saved. Not ordered.</div>
          <div class="p-giveup-sub">14 dishes saved · 0 ordered</div>
        </div>
      `;

    case "business-empty":
      return `
        ${status}
        <div class="p-top p-top-business"><span class="p-brand">Tasted</span><span class="p-pill p-pill-blue">Business</span></div>
        <div class="p-body">
          <div class="p-kicker">TODAY</div>
          <h2 class="p-biz-title">Atlas Ramen House</h2>
          <div class="p-biz-stats">
            <div><strong>12.4k</strong><span>reach</span></div>
            <div><strong>248</strong><span>likes</span></div>
            <div class="p-zero"><strong>0</strong><span>orders</span></div>
          </div>
          <div class="p-queue-empty">
            <strong>No requests yet</strong>
            <span>Your post is getting attention, but no one has ordered.</span>
          </div>
          <div class="p-hint">Pull to refresh</div>
        </div>
      `;

    default:
      return "";
  }
}
