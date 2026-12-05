/* ═══════════════════════════════════════════════════════════════════════════
   TASTED — deck engine
   A tiny dependency-free presentation runtime + the interactive moments.
   ═══════════════════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const slides = $$('.slide');
  let current = 0;
  let overlayOpen = false;
  let lastFocus = null;

  /* ───────────────────────────────────────────── console content */

  const consoleConfigs = {
    loop: {
      label: 'tasted · live api',
      tabs: [
        {
          id: 'capture',
          label: 'capture',
          context: 'social-service',
          method: 'POST',
          url: '/api/social/posts/',
          status: '201',
          statusText: 'Created',
          time: '23 ms',
          headers: [
            ['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…'],
            ['Content-Type', 'application/json'],
          ],
          body: `{
  "caption": "Tonkotsu ramen, 12-hour broth",
  "rating": 5,
  "restaurant_id": "a1e4c9b2-…",
  "menu_item_id": "c92b17d4-…",
  "photo_url": "https://…/media/post_images/ramen.jpg"
}`,
          response: `{
  "id": "8f21c4e0-…",
  "user_id": "0b7d3a11-…",
  "post_type": "food_lover",
  "likes_count": 0,
  "comments_count": 0,
  "is_liked": false,
  "created_at": "2026-12-05T20:42:11Z"
}`,
          note: 'restaurant + dish validated over HTTP before the row is written',
        },
        {
          id: 'share',
          label: 'share',
          context: 'social-service',
          method: 'POST',
          url: '/api/social/posts/8f21c4e0-…/like/',
          status: '200',
          statusText: 'OK',
          time: '9 ms',
          headers: [['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…']],
          response: `{
  "is_liked": true,
  "likes_count": 238
}`,
          note: 'unique(post, user_id) · the database makes double likes impossible',
        },
        {
          id: 'discover',
          label: 'discover',
          context: 'discovery-service',
          method: 'GET',
          url: '/api/search/?q=matcha&type=all&page=1',
          status: '200',
          statusText: 'OK',
          time: '18 ms',
          headers: [['Accept', 'application/json']],
          response: `{
  "query": "matcha",
  "types": ["posts", "users", "menu_items"],
  "results": {
    "posts": {
      "items": [{ "id": "8f21…", "caption": "Matcha croissant, still warm", "rating": 5 }],
      "pagination": { "page": 1, "page_size": 10, "total_items": 7, "total_pages": 1 }
    },
    "users": {
      "items": [{ "id": "4c0a…", "username": "matcha.mila", "follower_count": 1204 }],
      "pagination": { "page": 1, "page_size": 10, "total_items": 1, "total_pages": 1 }
    },
    "menu_items": {
      "items": [{ "id": "c92b…", "name": "Ceremonial matcha croissant", "price": "4.5000" }],
      "pagination": { "page": 1, "page_size": 10, "total_items": 2, "total_pages": 1 }
    }
  }
}`,
          note: 'one request fans out across three indexed read models',
        },
        {
          id: 'order',
          label: 'order',
          context: 'resto-management',
          method: 'POST',
          url: '/api/restaurant/add-order/',
          status: '200',
          statusText: 'OK',
          time: '12 ms',
          headers: [
            ['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…'],
            ['Content-Type', 'application/json'],
          ],
          body: `{
  "item_id": "c92b17d4-…",
  "resto_id": "a1e4c9b2-…"
}`,
          response: `{
  "order-created-id": "d67a2c91-…"
}`,
          note: 'stored as pending · dish must belong to the restaurant',
        },
        {
          id: 'track',
          label: 'track',
          context: 'healthcare-service',
          method: 'GET',
          url: '/api/healthcare/dashboard?date=2026-12-05',
          status: '200',
          statusText: 'OK',
          time: '11 ms',
          headers: [['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…']],
          response: `{
  "date": "2026-12-05",
  "target": { "calories_kcal": 2256, "protein_g": 115.2, "carbs_g": 288.0, "fat_g": 69.7 },
  "totals": { "calories_kcal": 1512, "protein_g": 96.0, "carbs_g": 174.0, "fat_g": 48.0 },
  "remaining": { "calories_kcal": 744, "protein_g": 19.2, "carbs_g": 114.0, "fat_g": 21.7 },
  "weight_summary": { "latest_weight_kg": 67.8, "start_weight_kg": 72.0, "target_weight_kg": 63.0, "progress_percent": 68.0 }
}`,
          note: 'BMR, macros and the day boundary are owned by the server',
        },
      ],
    },

    edge: {
      label: 'nginx · wire',
      tabs: [
        {
          id: 'search',
          label: 'search',
          context: 'nginx → discovery',
          method: 'GET',
          url: '/api/search/?q=ramen&type=posts&page=1',
          status: '200',
          statusText: 'OK',
          time: '18 ms',
          headers: [
            ['Host', 'localhost:8443'],
            ['Accept', 'application/json'],
          ],
          response: `{
  "query": "ramen",
  "types": ["posts"],
  "results": {
    "posts": {
      "items": [{
        "id": "8f21c4e0-…",
        "caption": "Tonkotsu ramen, 12-hour broth",
        "author_name": "kenji",
        "restaurant_name": "Menzo Ramen",
        "rating": 5,
        "published_at": "2026-12-05T18:42:00Z"
      }],
      "pagination": { "page": 1, "page_size": 10, "total_items": 3, "total_pages": 1, "has_next": false, "has_previous": false }
    }
  }
}`,
          note: 'TLS terminates once · the services never see the public internet',
        },
        {
          id: 'ws',
          label: 'chat ws',
          context: 'nginx → social',
          method: 'WS',
          url: '/ws/chat/4c0a91b2-…/?token=eyJhbGciOiJIUzI1NiIs…',
          status: '101',
          statusText: 'Switching Protocols',
          time: '24 ms',
          headers: [
            ['Upgrade', 'websocket'],
            ['Connection', 'Upgrade'],
            ['Sec-WebSocket-Version', '13'],
          ],
          response: `← 101 Switching Protocols
← {"type": "chat_message", "id": "6a08…", "sender_id": "0b7d…", "text": "that croissant?", "sent_at": "2026-12-05T20:42:07Z"}`,
          responseRaw: true,
          note: 'token URL is excluded from access logs · read timeout 3600 s',
        },
        {
          id: 'upload',
          label: 'upload',
          context: 'nginx → upload',
          method: 'POST',
          url: '/upload/post-image',
          status: '201',
          statusText: 'Created',
          time: '186 ms',
          headers: [
            ['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…'],
            ['Content-Type', 'multipart/form-data; boundary=----tasted'],
          ],
          body: `<binary: ramen.jpg · 1.4 MB>`,
          bodyRaw: true,
          response: `{
  "upload_id": "b4e8d1f0-…",
  "image_url": "https://…/media/post_images/ramen.jpg"
}`,
          note: 'JPEG / PNG / WebP · 5 MB server cap · 20 MB edge cap',
        },
        {
          id: 'throttle',
          label: 'throttle',
          context: 'nginx · limit_req',
          method: 'GET',
          url: '/api/search/?q=……',
          status: '429',
          statusText: 'Too Many Requests',
          time: '0 ms',
          headers: [['Host', 'localhost:8443']],
          response: `<html>
<head><title>429 Too Many Requests</title></head>
<body>
<h1>429 Too Many Requests</h1>
<center>nginx</center>
</body>
</html>`,
          responseRaw: true,
          note: '20 r/s per IP · burst 30 · 20 concurrent connections',
        },
      ],
    },

    identity: {
      label: 'users · token endpoint',
      tabs: [
        {
          id: 'refresh',
          label: 'refresh',
          context: 'user-management',
          method: 'POST',
          url: '/api/user/token_refresh',
          status: '200',
          statusText: 'OK',
          time: '14 ms',
          headers: [
            ['Content-Type', 'application/json'],
            ['Cookie', 'refresh=eyJhbGciOiJIUzI1NiIs…; HttpOnly; Secure'],
          ],
          body: `{
  "refresh": "eyJhbGciOiJIUzI1NiIs…"
}`,
          response: `{
  "access": "eyJhbGciOiJIUzI1NiIs…",
  "refresh": "eyJhbGciOiJIUzI1NiIs…"
}`,
          note: 'one refresh promise per session · both tokens rotate',
        },
        {
          id: 'login',
          label: 'login',
          context: 'user-management',
          method: 'POST',
          url: '/api/user/login',
          status: '200',
          statusText: 'OK',
          time: '92 ms',
          headers: [['Content-Type', 'application/json']],
          body: `{
  "email": "sara@tasted.local",
  "password": "••••••••"
}`,
          response: `{
  "refresh": "eyJhbGciOiJIUzI1NiIs…",
  "access": "eyJhbGciOiJIUzI1NiIs…"
}`,
          note: '5-minute access · role claim embedded · cookie storage',
        },
        {
          id: 'rejected',
          label: 'rejected',
          context: 'user-management',
          method: 'POST',
          url: '/api/user/token_refresh',
          status: '401',
          statusText: 'Unauthorized',
          time: '8 ms',
          headers: [['Content-Type', 'application/json']],
          body: `{
  "refresh": "eyJhbGciOiJIUzI1NiIs…"
}`,
          response: `{
  "detail": "Token is invalid or expired",
  "code": "token_not_valid"
}`,
          note: 'no retry storm · the session is cleared once, cleanly',
        },
      ],
    },

    social: {
      label: 'social · writes & socket',
      tabs: [
        {
          id: 'create',
          label: 'create post',
          context: 'social-service',
          method: 'POST',
          url: '/api/social/posts/',
          status: '201',
          statusText: 'Created',
          time: '26 ms',
          headers: [
            ['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…'],
            ['Content-Type', 'application/json'],
          ],
          body: `{
  "caption": "Tonkotsu ramen, 12-hour broth",
  "rating": 5,
  "restaurant_id": "a1e4c9b2-…",
  "menu_item_id": "c92b17d4-…",
  "photo_url": "https://…/media/post_images/ramen.jpg"
}`,
          response: `{
  "id": "8f21c4e0-…",
  "likes_count": 0,
  "comments_count": 0,
  "is_liked": false,
  "post_type": "food_lover"
}`,
          note: '503 if resto validation fails · no half-written post',
        },
        {
          id: 'like',
          label: 'like',
          context: 'social-service',
          method: 'POST',
          url: '/api/social/posts/8f21c4e0-…/like/',
          status: '200',
          statusText: 'OK',
          time: '9 ms',
          headers: [['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…']],
          response: `{
  "is_liked": true,
  "likes_count": 238
}`,
          note: 'get_or_create + unique constraint · safe under rapid taps',
        },
        {
          id: 'socket',
          label: 'websocket',
          context: 'social-service · channels',
          method: 'WS',
          url: '/ws/chat/4c0a91b2-…/?token=eyJhbGciOiJIUzI1NiIs…',
          status: '101',
          statusText: 'Switching Protocols',
          time: '23 ms',
          headers: [
            ['Upgrade', 'websocket'],
            ['Connection', 'Upgrade'],
          ],
          body: `{"message": "that croissant? still thinking about it."}`,
          bodyRaw: true,
          response: `← 101 Switching Protocols
→ joined group chat_4c0a91b2-…
← {"type": "chat_message", "id": "6a08…", "text": "that croissant?", "sender_id": "0b7d…"}`,
          responseRaw: true,
          note: 'persisted before broadcast · 1000 character cap · null bytes rejected',
        },
      ],
    },

    orders: {
      label: 'resto · order flow',
      tabs: [
        {
          id: 'create',
          label: 'place order',
          context: 'resto-management',
          method: 'POST',
          url: '/api/restaurant/add-order/',
          status: '200',
          statusText: 'OK',
          time: '12 ms',
          headers: [
            ['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…'],
            ['Content-Type', 'application/json'],
          ],
          body: `{
  "item_id": "c92b17d4-…",
  "resto_id": "a1e4c9b2-…"
}`,
          response: `{
  "order-created-id": "d67a2c91-…"
}`,
          note: 'role food_lover · dish ownership checked · stored pending',
        },
        {
          id: 'board',
          label: 'order board',
          context: 'resto-management',
          method: 'GET',
          url: '/api/restaurant/restaurant-orders/',
          status: '200',
          statusText: 'OK',
          time: '16 ms',
          headers: [['Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs…']],
          response: `[
  {
    "id": "d67a2c91-…",
    "user_id": "0b7d3a11-…",
    "menu_item_id": "c92b17d4-…",
    "resto_id": "a1e4c9b2-…",
    "status": "pending",
    "menu_item_name": "Miso ramen",
    "resto_name": "Menzo Ramen",
    "created_at": "2026-12-05T20:42:11Z"
  }
]`,
          note: 'scoped to the business_user_id of the caller',
        },
        {
          id: 'guard',
          label: 'role guard',
          context: 'resto-management',
          method: 'POST',
          url: '/api/restaurant/add-order/',
          status: '403',
          statusText: 'Forbidden',
          time: '4 ms',
          headers: [
            ['Authorization', 'Bearer eyJ… role=food_business'],
            ['Content-Type', 'application/json'],
          ],
          body: `{
  "item_id": "c92b17d4-…",
  "resto_id": "a1e4c9b2-…"
}`,
          response: `{
  "error": "only food lovers can place orders"
}`,
          note: 'the role gate is server-side, not a hidden button',
        },
      ],
    },

    search: {
      label: 'discovery · search',
      tabs: [
        {
          id: 'search',
          label: 'query',
          context: 'discovery-service',
          method: 'GET',
          url: '/api/search/?q=matcha&type=all&page=1&page_size=6',
          status: '200',
          statusText: 'OK',
          time: '18 ms',
          headers: [['Accept', 'application/json']],
          response: '{}',
          note: 'q + type + ordering + page · empty q returns no rows',
        },
      ],
    },

    health: {
      label: 'healthcare · public api',
      tabs: [
        {
          id: 'dashboard',
          label: 'external dashboard',
          context: 'healthcare-service',
          method: 'GET',
          url: '/api/healthcare/external/dashboard?date=2026-12-05',
          status: '200',
          statusText: 'OK',
          time: '11 ms',
          headers: [
            ['X-API-Key', 'hc_live_9f2c…'],
            ['Accept', 'application/json'],
          ],
          response: `{
  "date": "2026-12-05",
  "target": { "calories_kcal": 2256, "protein_g": 115.2, "carbs_g": 288.0, "fat_g": 69.7 },
  "totals": { "calories_kcal": 1512, "protein_g": 96.0, "carbs_g": 174.0, "fat_g": 48.0 },
  "remaining": { "calories_kcal": 744, "protein_g": 19.2, "carbs_g": 114.0, "fat_g": 21.7 },
  "weight_summary": { "progress_percent": 68.0, "target_weight_kg": 63.0 }
}`,
          note: 'key → user UUID via user-management · timeout 3 s',
        },
        {
          id: 'recalc',
          label: 'recalculate',
          context: 'healthcare-service',
          method: 'POST',
          url: '/api/healthcare/external/targets/recalculate',
          status: '200',
          statusText: 'OK',
          time: '24 ms',
          headers: [['X-API-Key', 'hc_live_9f2c…']],
          response: `{
  "calories_kcal": 2256,
  "protein_g": 115.2,
  "carbs_g": 288.0,
  "fat_g": 69.7
}`,
          note: 'BMR + activity + goal slope + clamps, in one server call',
        },
        {
          id: 'profile',
          label: 'put profile',
          context: 'healthcare-service',
          method: 'PUT',
          url: '/api/healthcare/external/profile',
          status: '200',
          statusText: 'OK',
          time: '31 ms',
          headers: [
            ['X-API-Key', 'hc_live_9f2c…'],
            ['Content-Type', 'application/json'],
          ],
          body: `{
  "birth_date": "1998-04-12",
  "sex": "female",
  "height_cm": 178,
  "activity_level": "moderate",
  "weight_kg": 67.8,
  "target_weight_kg": 63,
  "target_date": "2027-02-27",
  "timezone": "Africa/Casablanca"
}`,
          response: `{
  "profile": { "height_cm": "178.0", "activity_level": "moderate", "timezone": "Africa/Casablanca" },
  "goal": { "target_weight_kg": "63.00", "progress_percent": 68.0 },
  "target": { "calories_kcal": 2256 },
  "latest_weight_kg": 67.8
}`,
          note: 'same shapes as the internal API · 6 operations, one key',
        },
        {
          id: 'no-key',
          label: 'no key',
          context: 'healthcare-service',
          method: 'GET',
          url: '/api/healthcare/external/dashboard',
          status: '401',
          statusText: 'Unauthorized',
          time: '1 ms',
          headers: [['Accept', 'application/json']],
          response: `{
  "error": {
    "code": "INVALID_APIKEY",
    "message": "The API Key you provided is not valid!"
  }
}`,
          note: 'fails closed · WWW-Authenticate: ApiKey realm="tasted-healthcare"',
        },
      ],
    },
  };

  const escapeHTML = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function highlightJSON(source) {
    const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;
    let html = '';
    let last = 0;
    let match;
    while ((match = re.exec(source))) {
      html += escapeHTML(source.slice(last, match.index));
      if (match[1] !== undefined) {
        if (match[2]) {
          html += `<span class="tok-key">${escapeHTML(match[1])}</span>${escapeHTML(match[2])}`;
        } else {
          html += `<span class="tok-str">${escapeHTML(match[1])}</span>`;
        }
      } else if (match[3]) {
        html += `<span class="tok-bool">${match[3]}</span>`;
      } else if (match[4]) {
        html += `<span class="tok-num">${match[4]}</span>`;
      }
      last = re.lastIndex;
    }
    html += escapeHTML(source.slice(last));
    return html;
  }

  const statusTone = (status) => {
    const code = Number(status);
    if (code >= 500) return 'is-err';
    if (code === 429) return 'is-warn';
    if (code >= 400) return 'is-err';
    if (code < 200 || code === 101 || code === 204) return 'is-info';
    return '';
  };

  function methodClass(method) {
    if (method === 'POST') return 'verb--post';
    if (method === 'PUT' || method === 'PATCH') return 'verb--put';
    if (method === 'DELETE') return 'verb--del';
    if (method === 'WS') return 'verb--ws';
    return '';
  }

  function initConsole(root) {
    const key = root.dataset.console;
    const config = consoleConfigs[key];
    if (!config) return;

    root.innerHTML = `
      <div class="console__head">
        <span class="console__lights"><i></i><i></i><i></i></span>
        <span class="console__title" data-console-title></span>
        <span class="console__status" data-console-status></span>
      </div>
      <div class="console__tabs" data-console-tabs role="tablist" aria-label="API examples"></div>
      <div class="console__body" data-console-body></div>
      <div class="console__foot">
        <span data-console-note></span>
        <button type="button" data-console-replay>replay ↻</button>
      </div>
    `;

    const tabsRoot = $('[data-console-tabs]', root);
    const body = $('[data-console-body]', root);
    const title = $('[data-console-title]', root);
    const status = $('[data-console-status]', root);
    const note = $('[data-console-note]', root);
    const state = { tab: config.tabs[0].id };

    const tabsHTML = config.tabs
      .map(
        (tab) =>
          `<button type="button" class="console__tab" role="tab" aria-selected="false" data-tab="${tab.id}">${escapeHTML(
            tab.label,
          )}</button>`,
      )
      .join('');
    tabsRoot.innerHTML = tabsHTML;
    if (config.tabs.length < 2) tabsRoot.style.display = 'none';

    function render() {
      const tab = config.tabs.find((item) => item.id === state.tab) || config.tabs[0];
      state.tab = tab.id;
      $$('[data-tab]', tabsRoot).forEach((button) => {
        const active = button.dataset.tab === tab.id;
        button.classList.toggle('is-on', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      title.innerHTML = `<b>${escapeHTML(tab.context || config.label)}</b> · request`;
      status.className = `console__status ${statusTone(tab.status)}`;
      status.textContent = tab.status;
      note.textContent = tab.note || '';

      const parts = [];
      if (tab.log) {
        tab.log.forEach((line) => {
          parts.push(
            `<div class="log-line ${line.cls || ''}">${line.time ? `<time>${line.time}</time>` : ''}${line.html}</div>`,
          );
        });
      } else {
        const verb = tab.method || 'GET';
        parts.push(`
          <div class="reqline">
            <span class="verb ${methodClass(verb)}">${verb}</span>
            <span class="requrl">${escapeHTML(tab.url || '/')}</span>
            <span class="reqhttp">${verb === 'WS' ? 'RFC 6455' : 'HTTP/1.1'}</span>
          </div>
        `);
        (tab.headers || []).forEach(([header, value]) => {
          parts.push(`<div class="hdr"><b>${escapeHTML(header)}:</b> ${escapeHTML(value)}</div>`);
        });
        if (tab.body) {
          parts.push(
            `<div class="json">${tab.bodyRaw ? escapeHTML(tab.body) : highlightJSON(tab.body)}</div>`,
          );
        }
        if (tab.response) {
          parts.push(`
            <div class="response-line">
              <span>←</span>
              <span class="status-pill ${statusTone(tab.status) === 'is-err' ? 'is-err' : ''}">${tab.status} ${escapeHTML(
                tab.statusText || '',
              )}</span>
              <span class="ms">${escapeHTML(tab.time || '')}</span>
            </div>
          `);
          parts.push(
            `<div class="json">${tab.responseRaw ? escapeHTML(tab.response) : highlightJSON(tab.response)}</div>`,
          );
        }
      }
      body.innerHTML = parts.join('');
      body.scrollTop = 0;
      root.dispatchEvent(
        new CustomEvent('console:select', {
          bubbles: true,
          detail: { id: tab.id, label: tab.label, tab },
        }),
      );
    }

    tabsRoot.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tab]');
      if (!button) return;
      state.tab = button.dataset.tab;
      render();
    });

    $('[data-console-replay]', root).addEventListener('click', () => {
      body.innerHTML = '';
      requestAnimationFrame(render);
    });

    root._console = {
      select(id, animate = true) {
        const tab = config.tabs.find((item) => item.id === id);
        if (!tab) return;
        state.tab = tab.id;
        if (!animate) {
          body.classList.add('no-anim');
          render();
          requestAnimationFrame(() => body.classList.remove('no-anim'));
        } else {
          render();
        }
      },
      get current() {
        return state.tab;
      },
    };

    render();
  }

  $$('[data-console]').forEach(initConsole);

  // Some console headers mirror the selected API tab.
  document.addEventListener('console:select', (event) => {
    const root = event.target.closest('[data-console]');
    if (!root) return;
    const slide = root.closest('.slide');
    if (!slide) return;
    const labelMap = {
      social: 'social-label',
      orders: 'orders-label',
      health: 'health-label',
      identity: 'identity-label',
    };
    const attr = labelMap[root.dataset.console];
    if (!attr) return;
    const target = $(`[data-${attr}]`, slide);
    if (target) target.textContent = event.detail.tab.label;
  });

  /* ───────────────────────────────────────────── helpers */

  function clearTimers(slide) {
    if (!slide) return;
    if (slide._timers) {
      slide._timers.forEach((timer) => clearTimeout(timer));
      slide._timers = [];
    }
    if (slide._raf) {
      cancelAnimationFrame(slide._raf);
      slide._raf = null;
    }
  }

  function queue(slide, fn, delay) {
    if (!slide._timers) slide._timers = [];
    const id = window.setTimeout(fn, delay);
    slide._timers.push(id);
    return id;
  }

  function isActive(slide) {
    return slide && slide.classList.contains('is-active');
  }

  const pad = (n) => String(n).padStart(2, '0');
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function setText(node, text) {
    if (node) node.textContent = text;
  }

  /* ───────────────────────────────────────────── 01 · loop */

  const loopStages = [
    {
      id: 'capture',
      path: 'create',
      caption:
        'A rating is required from food lovers. Businesses publish unrated posts and cannot review themselves.',
      index: '01 / 05',
    },
    {
      id: 'share',
      path: 'feed',
      caption:
        'Likes and comments update the counts immediately. React Query invalidates the post cache after every write.',
      index: '02 / 05',
    },
    {
      id: 'discover',
      path: 'search?q=matcha',
      caption:
        'One query hits users, posts and menu items. Each entity has its own ordering and its own pagination.',
      index: '03 / 05',
    },
    {
      id: 'order',
      path: 'restaurant/menzo/miso-ramen',
      caption:
        'The dish in the post is orderable. The restaurant validates ownership, then the ticket lands on its board.',
      index: '04 / 05',
    },
    {
      id: 'track',
      path: 'health',
      caption:
        'The optional health tracker turns the same meals into timezone-aware calorie and macro targets.',
      index: '05 / 05',
    },
  ];

  let loopSlide = null;
  let loopInterval = null;
  let loopSyncing = false;

  function setLoopStage(index, { auto = false } = {}) {
    if (!loopSlide) return;
    const stage = loopStages[index];
    const rail = $('[data-loop-rail]', loopSlide);

    $$('.loop__tab', rail).forEach((button, i) => {
      const active = i === index;
      button.classList.toggle('is-on', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('[data-screen]', loopSlide).forEach((screen) => {
      screen.classList.toggle('is-on', screen.dataset.screen === stage.id);
    });
    setText($('[data-loop-path]', loopSlide), stage.path);
    setText($('[data-loop-index]', loopSlide), stage.index);
    setText($('[data-loop-caption]', loopSlide), stage.caption);
    setText($('[data-console-stage]', loopSlide), stage.id);

    const consoleRoot = $('[data-console]', loopSlide);
    if (consoleRoot && consoleRoot._console) {
      loopSyncing = true;
      consoleRoot._console.select(stage.id);
      loopSyncing = false;
    }

    if (auto) {
      // Keep the auto-advance running.
      clearTimeout(loopInterval);
      loopInterval = setTimeout(() => {
        const nextIndex = (index + 1) % loopStages.length;
        setLoopStage(nextIndex, { auto: true });
      }, 6000);
    }
  }

  function enterLoop() {
    loopSlide = $('#loop');
    clearTimers(loopSlide);
    clearTimeout(loopInterval);
    setLoopStage(0);
    loopInterval = setTimeout(() => setLoopStage(1, { auto: true }), 6000);
  }

  function initLoop() {
    const slide = $('#loop');
    loopSlide = slide;
    const rail = $('[data-loop-rail]', slide);
    rail.addEventListener('click', (event) => {
      const button = event.target.closest('[data-stage]');
      if (!button) return;
      clearTimeout(loopInterval);
      const index = loopStages.findIndex((stage) => stage.id === button.dataset.stage);
      setLoopStage(index);
    });
    $('[data-loop-replay]', slide).addEventListener('click', () => {
      clearTimeout(loopInterval);
      setLoopStage(0);
      loopInterval = setTimeout(() => setLoopStage(1, { auto: true }), 2200);
    });
    const consoleRoot = $('[data-console]', slide);
    consoleRoot?.addEventListener('console:select', (event) => {
      if (loopSyncing || event.target !== consoleRoot) return;
      const index = loopStages.findIndex((stage) => stage.id === event.detail.id);
      if (index >= 0) {
        clearTimeout(loopInterval);
        setLoopStage(index);
      }
    });
  }

  /* ───────────────────────────────────────────── 02 · edge */

  const edgeRoutes = {
    search: { target: 'search', pathId: 'route-search', label: 'search' },
    ws: { target: 'social', pathId: 'route-ws', label: 'chat socket' },
    upload: { target: 'upload', pathId: 'route-upload', label: 'upload' },
    throttle: { target: null, pathId: 'route-throttle', label: 'rate limited' },
  };
  let edgeSyncing = false;

  function setEdgeRoute(route, { fire = true } = {}) {
    const slide = $('#edge');
    if (!slide) return;
    const config = edgeRoutes[route];
    if (!config) return;

    const topology = $('[data-topology]', slide);
    topology.dataset.route = route;
    $$('.route-tab', slide).forEach((button) => {
      const active = button.dataset.route === route;
      button.classList.toggle('is-on', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('.topo-service', topology).forEach((node) => {
      node.classList.toggle('is-target', node.dataset.service === config.target);
    });
    const routeLabel = $('[data-route-label]', slide);
    if (routeLabel) routeLabel.textContent = config.label;

    const consoleRoot = $('[data-console]', slide);
    if (consoleRoot && consoleRoot._console) {
      edgeSyncing = true;
      consoleRoot._console.select(route);
      edgeSyncing = false;
    }
    if (!fire) return;
    fireEdgePacket(slide, config, route);
  }

  function fireEdgePacket(slide, config, route) {
    const topology = $('[data-topology]', slide);
    const path = $(`#${config.pathId}`, topology);
    const packet = $('#edgePacket', topology);
    const response = $('#edgeResponse', topology);
    if (!path || !packet) return;

    packet.innerHTML = '';
    packet.classList.remove('is-live');
    response.classList.remove('is-on');

    const animate = document.createElementNS(SVG_NS, 'animateMotion');
    animate.setAttribute('dur', '1.55s');
    animate.setAttribute('fill', 'freeze');
    animate.setAttribute('rotate', 'auto');
    animate.setAttribute('path', path.getAttribute('d'));
    packet.appendChild(animate);
    packet.classList.add('is-live');

    if (reducedMotion) {
      packet.classList.remove('is-live');
      response.classList.add('is-on');
      return;
    }

    try {
      animate.beginElement();
    } catch {
      /* SMIL unavailable — the line still animates. */
    }

    clearTimers(slide);
    queue(slide, () => {
      packet.classList.remove('is-live');
      response.classList.add('is-on');
      const text = route === 'throttle' ? '429 · rate limited' : route === 'ws' ? '101 · socket open' : '200 · 18 ms';
      const node = $('text', response);
      if (node) node.textContent = text;
    }, 1600);
  }

  function enterEdge() {
    const slide = $('#edge');
    setEdgeRoute('search', { fire: false });
    clearTimers(slide);
    queue(slide, () => setEdgeRoute('search'), 500);
  }

  function initEdge() {
    const slide = $('#edge');
    $$('.route-tab', slide).forEach((button) => {
      button.addEventListener('click', () => {
        clearTimers(slide);
        setEdgeRoute(button.dataset.route);
      });
    });
    $('[data-edge-replay]', slide).addEventListener('click', () => {
      const active = $('.route-tab.is-on', slide)?.dataset.route || 'search';
      clearTimers(slide);
      setEdgeRoute(active);
    });
    const consoleRoot = $('[data-console]', slide);
    if (consoleRoot) {
      consoleRoot.addEventListener('console:select', (event) => {
        if (edgeSyncing || event.target !== consoleRoot) return;
        if (edgeRoutes[event.detail.id]) {
          setEdgeRoute(event.detail.id, { fire: true });
        }
      });
    }
  }

  /* ───────────────────────────────────────────── 03 · identity */

  const identityCaptions = {
    1: 'The session is live. Three clients hold the same access token, and the socket was authenticated during the handshake.',
    2: 'Five minutes pass. Three calls return 401. Nothing is logged out yet: the access token expired, the session did not.',
    3: 'The interceptor elects one refresh request. Every other caller awaits the same promise instead of stampeding the auth service.',
    4: 'The new token is installed, the socket reconnects with it, and all three calls replay. A rejected refresh clears the session once, cleanly.',
  };

  function setIdentityPhase(phase) {
    const slide = $('#identity');
    if (!slide) return;
    const drill = $('[data-id-drill]', slide);
    const token = $('[data-token]', slide);
    if (!drill || !token) return;

    drill.dataset.phase = String(phase);
    setText($('[data-phase-label]', slide), {
      1: '01 · healthy session',
      2: '02 · access expired',
      3: '03 · one refresh',
      4: '04 · replay complete',
    }[phase]);
    setText($('[data-id-caption]', slide), identityCaptions[phase]);

    $$('[data-id-step]', slide).forEach((step) => {
      step.classList.toggle('is-on', Number(step.dataset.idStep) <= phase);
    });

    const lanes = $$('.id-lane', slide);
    lanes.forEach((lane) => {
      lane.classList.remove('is-err', 'is-wait');
      const status = $('[data-status]', lane);
      setText(status, phase === 2 ? '401' : phase === 3 ? 'wait' : '200');
      if (phase === 2) lane.classList.add('is-err');
      if (phase === 3) lane.classList.add('is-wait');
    });

    token.classList.toggle('is-expired', phase === 2);
    token.classList.toggle('is-fresh', phase === 3);
    const tokenState = $('[data-token-state]', slide);
    const meter = $('[data-token-meter]', slide);
    if (tokenState) tokenState.textContent = phase === 2 ? 'EXPIRED' : phase === 3 ? 'FRESH' : 'VALID';
    if (meter) meter.style.width = phase === 2 ? '3%' : '100%';
  }

  function runIdentityDrill() {
    const slide = $('#identity');
    if (!slide) return;
    clearTimers(slide);
    setIdentityPhase(1);
    if (reducedMotion) {
      setIdentityPhase(4);
      return;
    }
    queue(slide, () => setIdentityPhase(2), 1500);
    queue(slide, () => setIdentityPhase(3), 3300);
    queue(slide, () => setIdentityPhase(4), 5100);
  }

  function initIdentity() {
    const slide = $('#identity');
    const replay = $('[data-identity-replay]', slide);
    replay.addEventListener('click', runIdentityDrill);
  }

  /* ───────────────────────────────────────────── 05 · orders */

  function sendOrder(slide) {
    const market = $('[data-market]', slide);
    if (!market) return;
    market.classList.remove('is-sent');
    const status = $('[data-order-status]', slide);
    if (status) {
      status.textContent = 'sending…';
      status.classList.remove('is-live');
    }
    const consoleRoot = $('[data-console]', slide);
    if (consoleRoot && consoleRoot._console) consoleRoot._console.select('create');
    requestAnimationFrame(() => {
      market.classList.add('is-sent');
      queue(slide, () => {
        if (status) {
          status.textContent = '1 pending';
          status.classList.add('is-live');
        }
      }, 650);
    });
  }

  function initOrders() {
    const slide = $('#orders');
    $$('[data-order-add]', slide).forEach((button) => {
      button.addEventListener('click', () => sendOrder(slide));
    });
    $('[data-orders-replay]', slide).addEventListener('click', () => sendOrder(slide));
  }

  function enterOrders() {
    const slide = $('#orders');
    clearTimers(slide);
    const market = $('[data-market]', slide);
    market.classList.remove('is-sent');
    const status = $('[data-order-status]', slide);
    if (status) {
      status.textContent = 'idle';
      status.classList.remove('is-live');
    }
    const consoleRoot = $('[data-console]', slide);
    if (consoleRoot && consoleRoot._console) consoleRoot._console.select('create', false);
    queue(slide, () => sendOrder(slide), 1000);
  }

  /* ───────────────────────────────────────────── 06 · search */

  const searchData = [
    {
      type: 'posts',
      title: 'Tonkotsu ramen, 12-hour broth',
      sub: '@kenji · Menzo Ramen · ★ 5.0',
      meta: '2h',
      glyph: '✦',
      color: '#efb95c',
      keywords: 'ramen tonkotsu broth menzo kenji casablanca',
    },
    {
      type: 'posts',
      title: 'Matcha croissant, still warm',
      sub: '@saraeats · Sakura Bar · ★ 4.8',
      meta: '5h',
      glyph: '✦',
      color: '#efb95c',
      keywords: 'matcha croissant sakura bar pastry saraeats',
    },
    {
      type: 'posts',
      title: 'Casablanca street-food crawl',
      sub: '@noor.eats · Marché Central · ★ 4.6',
      meta: '1d',
      glyph: '✦',
      color: '#efb95c',
      keywords: 'casablanca street food noor marché central',
    },
    {
      type: 'posts',
      title: 'Matcha cheesecake, almost frozen',
      sub: '@matcha.mila · Sakura Matcha Bar · ★ 4.7',
      meta: '6h',
      glyph: '✦',
      color: '#efb95c',
      keywords: 'matcha cheesecake sakura mila dessert',
    },
    {
      type: 'posts',
      title: 'Matcha affogato, 9pm',
      sub: '@noor.eats · Sakura Matcha Bar · ★ 4.9',
      meta: '8h',
      glyph: '✦',
      color: '#efb95c',
      keywords: 'matcha affogato sakura noor dessert',
    },
    {
      type: 'users',
      title: 'saraeats',
      sub: 'pastry hunter · Casablanca',
      meta: '1.2k',
      glyph: 'S',
      color: '#8bbbc9',
      keywords: 'sara saraeats pastry casablanca',
    },
    {
      type: 'users',
      title: 'kenji.ramen',
      sub: 'broth obsessive · 14 menus',
      meta: '804',
      glyph: 'K',
      color: '#8fc0a1',
      keywords: 'kenji ramen broth menzo',
    },
    {
      type: 'users',
      title: 'matcha.mila',
      sub: 'tea house reviews · Rabat',
      meta: '1.2k',
      glyph: 'M',
      color: '#b7a6e7',
      keywords: 'matcha mila tea rabat',
    },
    {
      type: 'users',
      title: 'croissant.club',
      sub: 'morning person · 6 saved lists',
      meta: '966',
      glyph: 'C',
      color: '#e7a3ae',
      keywords: 'croissant club bakery morning',
    },
    {
      type: 'menu_items',
      title: 'Miso ramen',
      sub: 'Menzo Ramen · $14.00 · available',
      meta: '$14',
      glyph: '◗',
      color: '#efb95c',
      keywords: 'miso ramen menzo noodle',
    },
    {
      type: 'menu_items',
      title: 'Ceremonial matcha croissant',
      sub: 'Sakura Matcha Bar · $4.50 · available',
      meta: '$4.5',
      glyph: '◗',
      color: '#8fc0a1',
      keywords: 'matcha croissant sakura ceremonial',
    },
    {
      type: 'menu_items',
      title: 'Yuzu spritz',
      sub: 'Menzo Ramen · $7.00 · available',
      meta: '$7',
      glyph: '◗',
      color: '#8bbbc9',
      keywords: 'yuzu spritz menzo drink',
    },
    {
      type: 'menu_items',
      title: 'Ceremonial matcha latte',
      sub: 'Sakura Matcha Bar · $5.50 · available',
      meta: '$5.5',
      glyph: '◗',
      color: '#8fc0a1',
      keywords: 'matcha latte sakura drink ceremonial',
    },
  ];

  const typeLabels = { posts: 'POST', users: 'USER', menu_items: 'DISH' };
  const searchTypeName = { all: 'all', posts: 'posts', users: 'users', menu_items: 'menu_items' };

  function searchCounts(query) {
    const q = query.trim().toLowerCase();
    const counts = { all: 0, posts: 0, users: 0, menu_items: 0 };
    if (!q) return counts;
    searchData.forEach((item) => {
      if (`${item.title} ${item.sub} ${item.keywords}`.toLowerCase().includes(q)) {
        counts[item.type] += 1;
        counts.all += 1;
      }
    });
    return counts;
  }

  function toPostAPI(item) {
    return {
      id: '8f21c4e0-…',
      caption: item.title,
      rating: 5,
      author_name: 'saraeats',
      restaurant_name: 'Menzo Ramen',
      published_at: '2026-12-05T18:42:00Z',
    };
  }

  function toUserAPI(item) {
    return {
      id: '4c0a91b2-…',
      username: item.title,
      follower_count: 1204,
      role: 'food_lover',
    };
  }

  function toMenuAPI(item) {
    return {
      id: 'c92b17d4-…',
      name: item.title,
      price: '14.0000',
      is_active: true,
    };
  }

  function buildSearchResponse(query, type) {
    const q = query.trim();
    const types = type === 'all' ? ['posts', 'users', 'menu_items'] : [type];
    const results = {};
    types.forEach((entity) => {
      const matches =
        q === ''
          ? []
          : searchData.filter(
              (item) =>
                item.type === entity &&
                `${item.title} ${item.sub} ${item.keywords}`.toLowerCase().includes(q.toLowerCase()),
            );
      const items = matches.slice(0, 1).map((item) =>
        entity === 'posts' ? toPostAPI(item) : entity === 'users' ? toUserAPI(item) : toMenuAPI(item),
      );
      results[entity] = {
        items,
        pagination: {
          page: 1,
          page_size: 6,
          total_items: matches.length,
          total_pages: matches.length ? Math.ceil(matches.length / 6) : 0,
          has_next: matches.length > 6,
          has_previous: false,
        },
      };
    });
    return { query: q, types, results };
  }

  let searchState = { query: 'matcha', type: 'all' };

  function renderSearch({ animateConsole = true } = {}) {
    const slide = $('#discovery');
    if (!slide) return;
    const resultsRoot = $('[data-search-results]', slide);
    const query = searchState.query.trim();
    const type = searchState.type;
    const counts = searchCounts(query);

    $$('[data-count]', slide).forEach((node) => {
      node.textContent = counts[node.dataset.count] ?? 0;
    });
    $$('[data-search-filters] button', slide).forEach((button) => {
      const active = button.dataset.filter === type;
      button.classList.toggle('is-on', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('[data-search-chips] button', slide).forEach((button) => {
      button.classList.toggle('is-on', button.dataset.q === query.toLowerCase());
    });

    const matches =
      query === ''
        ? []
        : searchData.filter((item) => {
            const typeMatch = type === 'all' || item.type === type;
            const qMatch = `${item.title} ${item.sub} ${item.keywords}`
              .toLowerCase()
              .includes(query.toLowerCase());
            return typeMatch && qMatch;
          });

    const totalNode = $('[data-search-total]', slide);
    if (totalNode) totalNode.textContent = `${counts[type] ?? 0} results`;

    if (!matches.length) {
      resultsRoot.innerHTML = `<div class="search-empty"><span>no results for “${escapeHTML(
        query || '…',
      )}”</span><span>${query ? 'try matcha, ramen or sara' : 'type a query to search across indexed entities'}</span></div>`;
    } else {
      resultsRoot.innerHTML = matches
        .map(
          (item, index) => `
          <div class="result-row" style="animation-delay: ${index * 28}ms">
            <span class="result-row__avatar" style="background:${item.color}">${escapeHTML(item.glyph)}</span>
            <span class="result-row__body">
              <b>${escapeHTML(item.title)}</b>
              <span>${escapeHTML(item.sub)}</span>
            </span>
            <span class="result-row__type result-row__type--${item.type}">${typeLabels[item.type]}</span>
            <span class="result-row__meta">${escapeHTML(item.meta)}</span>
          </div>`,
        )
        .join('');
    }

    const consoleRoot = $('[data-console="search"]', slide);
    if (consoleRoot && consoleRoot._console) {
      const tab = consoleConfigs.search.tabs[0];
      const typeParam = searchTypeName[type];
      tab.url = `/api/search/?q=${encodeURIComponent(query)}&type=${typeParam}&page=1&page_size=6`;
      tab.response = JSON.stringify(buildSearchResponse(query, type), null, 2);
      tab.status = '200';
      tab.note =
        query === ''
          ? 'empty q short-circuits to zero rows · the API does not dump the index'
          : `${matches.length} hit${matches.length === 1 ? '' : 's'} · page 1 of ${
              matches.length ? Math.ceil(matches.length / 6) : 0
            } · icontains over searchable_text`;
      consoleRoot._console.select('search', animateConsole);
    }
  }

  let searchInputHandler = null;
  let searchDebounce = null;

  function initSearch() {
    const slide = $('#discovery');
    const input = $('[data-search-input]', slide);

    searchInputHandler = () => {
      searchState.query = input.value;
      if (searchDebounce) clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => renderSearch({ animateConsole: false }), 120);
      // Immediate local feedback.
      const quick = { ...searchState };
      if (quick) {
        const counts = searchCounts(input.value);
        $$('[data-count]', slide).forEach((node) => {
          node.textContent = counts[node.dataset.count] ?? 0;
        });
      }
    };
    input.addEventListener('input', searchInputHandler);

    $('[data-search-filters]', slide).addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      searchState.type = button.dataset.filter;
      renderSearch();
    });

    $('[data-search-chips]', slide).addEventListener('click', (event) => {
      const button = event.target.closest('[data-q]');
      if (!button) return;
      searchState.query = button.dataset.q;
      input.value = button.dataset.q;
      renderSearch();
    });

    $('[data-search-replay]', slide).addEventListener('click', () => {
      searchState = { query: 'matcha', type: 'all' };
      input.value = 'matcha';
      renderSearch();
      animateSync(slide);
    });

    $('[data-sync-run]', slide).addEventListener('click', () => animateSync(slide));
  }

  function animateSync(slide) {
    const pipeline = $('[data-sync]', slide);
    if (!pipeline) return;
    pipeline.classList.add('is-syncing');
    const targets = { seen: 126, created: 3, updated: 12, deleted: 1 };
    const nodes = {
      seen: $('[data-sync-seen]', slide),
      created: $('[data-sync-created]', slide),
      updated: $('[data-sync-updated]', slide),
      deleted: $('[data-sync-deleted]', slide),
    };
    const start = performance.now();
    const duration = reducedMotion ? 0 : 1250;
    if (slide._raf) cancelAnimationFrame(slide._raf);

    const tick = (now) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = easeOutCubic(t);
      Object.entries(targets).forEach(([key, value]) => {
        setText(nodes[key], String(Math.round(value * eased)));
      });
      if (t < 1) {
        slide._raf = requestAnimationFrame(tick);
      } else {
        pipeline.classList.remove('is-syncing');
        queue(slide, () => pipeline.classList.remove('is-syncing'), 400);
      }
    };
    slide._raf = requestAnimationFrame(tick);
  }

  function enterSearch() {
    const slide = $('#discovery');
    clearTimers(slide);
    searchState = { query: 'matcha', type: 'all' };
    const input = $('[data-search-input]', slide);
    if (input) input.value = 'matcha';
    renderSearch({ animateConsole: true });
    animateSync(slide);
  }

  /* ───────────────────────────────────────────── 07 · health */

  function animateHealth() {
    const slide = $('#health');
    if (!slide) return;
    clearTimers(slide);
    if (slide._raf) cancelAnimationFrame(slide._raf);

    const ring = $('[data-cal-ring]', slide);
    const kcal = $('[data-health-kcal]', slide);
    const left = $('[data-health-left]', slide);
    const protein = $('[data-macro="protein"]', slide);
    const carbs = $('[data-macro="carbs"]', slide);
    const fat = $('[data-macro="fat"]', slide);
    const bmr = $('[data-formula-bmr]', slide);
    const rows = $$('.formula__row', slide);
    const duration = reducedMotion ? 0 : 1500;
    const start = performance.now();

    rows.forEach((row) => row.classList.remove('is-on'));

    const tick = (now) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = easeOutCubic(t);
      const currentKcal = Math.round(1512 * eased);
      setText(kcal, currentKcal.toLocaleString('en-US'));
      setText(left, `${Math.max(0, 2256 - currentKcal).toLocaleString('en-US')} left`);
      setText(protein, `${Math.round(96 * eased)} g`);
      setText(carbs, `${Math.round(174 * eased)} g`);
      setText(fat, `${Math.round(48 * eased)} g`);
      setText(bmr, Math.round(1698 * eased).toLocaleString('en-US'));
      if (ring) ring.style.setProperty('--pct', (67.5 * eased).toFixed(1));
      if (t < 1) {
        slide._raf = requestAnimationFrame(tick);
      } else if (ring) {
        ring.style.setProperty('--pct', '67.5');
      }
    };
    slide._raf = requestAnimationFrame(tick);

    rows.forEach((row, index) => {
      queue(slide, () => row.classList.add('is-on'), 250 + index * 280);
    });
  }

  function initHealth() {
    const slide = $('#health');
    $('[data-health-replay]', slide).addEventListener('click', animateHealth);
  }

  /* ───────────────────────────────────────────── 08 · platform */

  const terminalCommand = 'docker compose up --build -d';
  let terminalTimer = null;

  function runTerminal() {
    const slide = $('#platform');
    if (!slide) return;
    clearTimers(slide);
    clearTimeout(terminalTimer);
    const terminal = $('[data-terminal]', slide);
    const commandNode = $('[data-terminal-cmd]', slide);
    if (!terminal || !commandNode) return;
    terminal.classList.remove('is-running');
    commandNode.textContent = '';
    $$('[data-tline]', slide).forEach((line) => {
      line.style.setProperty('--t', String(Number(line.dataset.tline) - 1));
    });

    if (reducedMotion) {
      commandNode.textContent = terminalCommand;
      terminal.classList.add('is-running');
      return;
    }

    let index = 0;
    terminalTimer = setInterval(() => {
      commandNode.textContent = terminalCommand.slice(0, ++index);
      if (index >= terminalCommand.length) {
        clearInterval(terminalTimer);
        terminalTimer = null;
        terminal.classList.add('is-running');
      }
    }, 24);
  }

  function initPlatform() {
    const slide = $('#platform');
    const replay = $('[data-terminal-replay]', slide);
    replay.addEventListener('click', runTerminal);
  }

  /* ───────────────────────────────────────────── 10 · finale */

  function animateFinale() {
    const slide = $('#finale');
    if (!slide) return;
    clearTimers(slide);
    if (slide._raf) cancelAnimationFrame(slide._raf);
    const ring = $('[data-score-ring]', slide);
    const score = $('[data-score]', slide);
    const duration = reducedMotion ? 0 : 1500;
    const start = performance.now();
    const tick = (now) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = easeOutCubic(t);
      setText(score, String(Math.round(16 * eased)));
      if (ring) ring.style.setProperty('--pct', (100 * eased).toFixed(1));
      if (t < 1) slide._raf = requestAnimationFrame(tick);
    };
    slide._raf = requestAnimationFrame(tick);
    $$('.module', slide).forEach((module, index) => {
      module.style.animationDelay = `${120 + index * 55}ms`;
    });
  }

  /* ───────────────────────────────────────────── controllers */

  const controllers = {
    intro: { enter: () => {}, replay: () => replayAnimations($('#intro')) },
    loop: { enter: enterLoop, replay: enterLoop },
    edge: { enter: enterEdge, replay: enterEdge },
    identity: { enter: runIdentityDrill, replay: runIdentityDrill },
    social: { enter: null, replay: null },
    orders: { enter: enterOrders, replay: () => sendOrder($('#orders')) },
    search: { enter: enterSearch, replay: enterSearch },
    health: { enter: animateHealth, replay: animateHealth },
    platform: { enter: runTerminal, replay: runTerminal },
    craft: { enter: null, replay: null },
    finale: { enter: animateFinale, replay: animateFinale },
  };

  // Attach listeners once.
  initLoop();
  initEdge();
  initIdentity();
  initOrders();
  initSearch();
  initHealth();
  initPlatform();

  function replayAnimations(slide) {
    if (!slide) return;
    if (slide.id === 'intro') {
      const wasActive = slide.classList.contains('is-active');
      slide.classList.remove('is-active');
      slide.style.display = 'none';
      void slide.offsetWidth;
      slide.style.display = '';
      requestAnimationFrame(() => {
        slide.classList.add('is-active');
        if (!wasActive) slide.setAttribute('aria-hidden', 'false');
      });
      return;
    }
    clearTimers(slide);
    slide.classList.remove('is-active');
    void slide.offsetWidth;
    slide.classList.add('is-active');
  }

  /* ───────────────────────────────────────────── navigation */

  const progressFill = $('[data-progress]');
  const currentLabel = $('[data-current]');
  const dockKicker = $('[data-dock-kicker]');
  const dockTitle = $('[data-dock-title]');
  const chapterLabel = $('[data-chapter-label]');
  const root = document.documentElement;

  function updateChrome(slide) {
    const index = Number(slide.dataset.index);
    const kicker = slide.dataset.kicker || '';
    const title = slide.dataset.title || '';
    if (progressFill) progressFill.style.width = `${(current / (slides.length - 1)) * 100}%`;
    if (currentLabel) currentLabel.textContent = pad(current + 1);
    if (dockKicker) dockKicker.textContent = kicker.toUpperCase();
    if (dockTitle) dockTitle.textContent = title;
    if (chapterLabel) chapterLabel.textContent = `${kicker} / ${title}`;
    const accent = getComputedStyle(slide).getPropertyValue('--accent').trim() || '#efb95c';
    if (dockKicker) dockKicker.style.color = accent;
    root.style.setProperty('--accent', accent);
    document.title = `Tasted — ${title}`;
    void index;
  }

  function goTo(index, { updateHash = true } = {}) {
    const next = Math.max(0, Math.min(slides.length - 1, index));
    if (next === current && slides[next].classList.contains('is-active')) {
      // Re-trigger the reveal sequence when the same slide is requested.
      updateChrome(slides[next]);
      return;
    }

    const previous = slides[current];
    if (previous && previous !== slides[next]) {
      previous.classList.remove('is-active');
      previous.setAttribute('aria-hidden', 'true');
      previous.inert = true;
      clearTimers(previous);
      const prevController = controllers[previous.dataset.controller];
      if (prevController && prevController.leave) prevController.leave();
    }
    clearTimeout(loopInterval);
    loopInterval = null;
    if (searchDebounce) {
      clearTimeout(searchDebounce);
      searchDebounce = null;
    }
    if (previous && previous.id === 'platform') {
      clearTimeout(terminalTimer);
      terminalTimer = null;
    }

    current = next;
    const slide = slides[current];
    slide.inert = false;
    slide.setAttribute('aria-hidden', 'false');
    slide.classList.add('is-active');
    slide.scrollTop = 0;
    updateChrome(slide);

    const controller = controllers[slide.dataset.controller];
    if (controller && controller.enter) {
      // Start after the transition has begun.
      requestAnimationFrame(() => controller.enter());
    }

    if (updateHash) {
      try {
        history.replaceState(null, '', `#${slide.id}`);
      } catch {
        /* file:// can reject replaceState in some browsers. */
      }
    }

    closeOverlays();
    try {
      slide.focus({ preventScroll: true });
    } catch {
      /* no-op */
    }

    // Keep the chapter in the screen reader announcement.
    const live = $('.masthead__chapter');
    if (live) live.setAttribute('aria-live', 'polite');
  }

  function next() {
    if (current >= slides.length - 1) return;
    goTo(current + 1);
  }
  function previous() {
    if (current <= 0) return;
    goTo(current - 1);
  }

  $$('[data-next]').forEach((button) =>
    button.addEventListener('click', (event) => {
      if (button.closest('.intro') && button.hasAttribute('data-next')) {
        next();
        return;
      }
      next();
    }),
  );
  $$('[data-prev]').forEach((button) => button.addEventListener('click', previous));
  $$('[data-nav]').forEach((button) => {
    button.addEventListener('click', () => goTo(Number(button.dataset.nav) || 0));
  });
  $$('[data-replay-intro]').forEach((button) =>
    button.addEventListener('click', () => replayAnimations($('#intro'))),
  );
  $$('[data-restart]').forEach((button) => button.addEventListener('click', () => goTo(0)));

  /* keyboard */
  document.addEventListener('keydown', (event) => {
    const tag = document.activeElement?.tagName;
    const typing =
      tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;

    if (event.key === 'Escape') {
      if (overlayOpen) {
        closeOverlays();
        event.preventDefault();
        return;
      }
      if (typing) document.activeElement.blur();
      return;
    }

    if (overlayOpen) return;

    if (typing) {
      if (event.key === 'Enter' && document.activeElement.matches('[data-search-input]')) {
        renderSearch();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
      case ' ':
        if (event.target.closest('button')) return;
        event.preventDefault();
        next();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        if (event.target.closest('button')) return;
        event.preventDefault();
        previous();
        break;
      case 'Home':
        event.preventDefault();
        goTo(0);
        break;
      case 'End':
        event.preventDefault();
        goTo(slides.length - 1);
        break;
      case 'o':
      case 'O':
        event.preventDefault();
        openOverview();
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        toggleFullscreen();
        break;
      case 'r':
      case 'R':
        event.preventDefault();
        replayCurrent();
        break;
      case '?':
        event.preventDefault();
        openHelp();
        break;
      default:
        break;
    }
  });

  /* touch */
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true },
  );
  document.addEventListener(
    'touchend',
    (event) => {
      if (!touchStartX) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      touchStartX = 0;
      touchStartY = 0;
      if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) next();
      else previous();
    },
    { passive: true },
  );

  function replayCurrent() {
    const slide = slides[current];
    const controller = controllers[slide.dataset.controller];
    if (controller && controller.replay) {
      controller.replay();
    } else {
      replayAnimations(slide);
    }
    showToast('Replayed this course');
  }

  /* fullscreen */
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  /* overview */
  const overview = $('#overview');
  const help = $('#help');
  const overviewGrid = $('[data-overview-grid]');

  function buildOverview() {
    if (!overviewGrid) return;
    overviewGrid.innerHTML = slides
      .map(
        (slide, index) => `
        <button type="button" class="overview-card ${index === current ? 'is-current' : ''}" data-overview-index="${index}">
          <span class="overview-card__num">${slide.dataset.index}</span>
          <span class="overview-card__body">
            <em>${escapeHTML(slide.dataset.kicker || '')}</em>
            <b>${escapeHTML(slide.dataset.title || '')}</b>
            <span>${escapeHTML(slide.dataset.summary || '')}</span>
          </span>
          <span class="overview-card__arrow">↗</span>
        </button>`,
      )
      .join('');
  }

  function openOverview() {
    buildOverview();
    lastFocus = document.activeElement;
    overview.hidden = false;
    overlayOpen = true;
    $('[data-close-overview]', overview)?.focus();
  }

  function openHelp() {
    lastFocus = document.activeElement;
    help.hidden = false;
    overlayOpen = true;
    $('[data-close-help]', help)?.focus();
  }

  function closeOverlays() {
    overview.hidden = true;
    help.hidden = true;
    overlayOpen = false;
    lastFocus?.focus?.({ preventScroll: true });
    lastFocus = null;
  }

  if (overviewGrid) {
    overviewGrid.addEventListener('click', (event) => {
      const card = event.target.closest('[data-overview-index]');
      if (!card) return;
      const index = Number(card.dataset.overviewIndex);
      closeOverlays();
      goTo(index);
    });
  }
  $$('[data-close-overview]').forEach((button) => button.addEventListener('click', closeOverlays));
  $$('[data-close-help]').forEach((button) => button.addEventListener('click', closeOverlays));
  overview?.addEventListener('click', (event) => {
    if (event.target === overview) closeOverlays();
  });
  help?.addEventListener('click', (event) => {
    if (event.target === help) closeOverlays();
  });

  $('#overviewBtn')?.addEventListener('click', openOverview);
  $('#overviewBtn2')?.addEventListener('click', openOverview);
  $('#fullscreenBtn')?.addEventListener('click', toggleFullscreen);

  /* toast */
  const toast = $('#toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-on');
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  }

  /* initial */
  function initFromLocation() {
    const hash = decodeURIComponent(location.hash.replace('#', '')).trim();
    if (!hash) return 0;
    const numeric = Number(hash);
    if (Number.isInteger(numeric) && numeric >= 1 && numeric <= slides.length) return numeric - 1;
    const byId = slides.findIndex((slide) => slide.id === hash);
    return byId >= 0 ? byId : 0;
  }

  // Set initial inert state before the first paint.
  slides.forEach((slide, index) => {
    if (index === 0) {
      slide.setAttribute('aria-hidden', 'false');
      slide.inert = false;
    } else {
      slide.setAttribute('aria-hidden', 'true');
      slide.inert = true;
    }
  });

  current = initFromLocation();
  slides.forEach((slide) => slide.classList.remove('is-active'));
  current = Math.max(0, Math.min(slides.length - 1, current));
  updateChrome(slides[current]);
  slides[current].classList.add('is-active');
  slides[current].inert = false;
  slides[current].setAttribute('aria-hidden', 'false');
  if (slides[current].dataset.controller === 'intro') {
    // Intro starts itself through the reveal animation.
  } else {
    const initialController = controllers[slides[current].dataset.controller];
    if (initialController && initialController.enter) {
      requestAnimationFrame(initialController.enter);
    }
  }

  // Re-apply the hash if landing on a deep link.
  if (location.hash) {
    try {
      history.replaceState(null, '', `#${slides[current].id}`);
    } catch {
      /* no-op */
    }
  }
})();
