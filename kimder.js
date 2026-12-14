/* Kimder — site scripts. Loaded via jsDelivr from the Body tracking code (kimder-assets repo, kimder.js).
   Contains, in the same order as the former inline tags:
     1) former <script id="kimder-v2-script">
     2) former <script id="kimder-v3-script"> = UI-style injector + v3 script
   The side-cart drawer code and the Meta Pixel stay inline in GoHighLevel and are NOT in this file.
   Each part runs in its own try/catch so one failure cannot stop the other (as with separate <script> tags). */

/* ---------- part 1: v2 ---------- */
try {
  (function () {
    'use strict';
    if (window.__kimderV2) return;
    window.__kimderV2 = true;

    var doc = document, root = doc.documentElement;
    // The existing side-cart drawer loads /cart?kim-cart-panel=1 inside an iframe.
    var EMBEDDED = window.parent !== window && /[?&]kim-cart-panel=/.test(location.search);
    var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var FINE = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var path = location.pathname.replace(/\/+$/, '') || '/';
    var isPD = /\/product-details\//.test(path);
    var isCart = /\/cart$/.test(path);
    var isCheckout = /\/checkout$/.test(path);

    function safe(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) { if (window.console) console.warn('[kimder-v2]', e); } }; }
    function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

    /* ---------------- 1. Greek UI localization ---------------- */
    var EXACT = {
      'Add to cart': 'Προσθήκη στο καλάθι',
      'Add to Cart': 'Προσθήκη στο καλάθι',
      'Buy now': 'Αγόρασε τώρα',
      'Buy Now': 'Αγόρασε τώρα',
      'Checkout': 'Ολοκλήρωση Παραγγελίας',
      'Your cart is empty': 'Το καλάθι σας είναι άδειο',
      'Your cart is empty.': 'Το καλάθι σας είναι άδειο.',
      'Continue Shopping': 'Συνέχεια αγορών',
      'Continue shopping': 'Συνέχεια αγορών',
      'Read more': 'Διαβάστε περισσότερα',
      'Read More': 'Διαβάστε περισσότερα',
      'Read less': 'Λιγότερα',
      'Read Less': 'Λιγότερα',
      'Show more': 'Περισσότερα',
      'Show less': 'Λιγότερα',
      'Out of stock': 'Εξαντλημένο',
      'Out of Stock': 'Εξαντλημένο',
      'Sold out': 'Εξαντλημένο',
      'In stock': 'Διαθέσιμο',
      'Filter:': 'Φίλτρα:',
      'Sort:': 'Ταξινόμηση:',
      'Availability': 'Διαθεσιμότητα',
      'Price': 'Τιμή',
      'Featured': 'Προτεινόμενα',
      'Apply': 'Εφαρμογή',
      'Reset': 'Επαναφορά',
      'Mon - Fri': 'Δευ - Παρ', 'Mon - Fri:': 'Δευ - Παρ:',
      'Sat - Sun': 'Σαβ - Κυρ', 'Sat - Sun:': 'Σαβ - Κυρ:',
      'Mon': 'Δευ', 'Tue': 'Τρι', 'Wed': 'Τετ', 'Thu': 'Πεμ', 'Fri': 'Παρ', 'Sat': 'Σαβ', 'Sun': 'Κυρ'
    };
    var PATTERNS = [
      [/^(\d+(?:[.,]\d+)?)\s?% off$/i, '$1% έκπτωση'],
      [/^1 products?$/i, '1 προϊόν'],
      [/^(\d+) products$/i, '$1 προϊόντα'],
      [/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*[-–]\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)(:?)$/, function (m, a, b, c) { return EXACT[a] + ' - ' + EXACT[b] + c; }]
    ];
    var PLACEHOLDERS = { 'Coupon code': 'Κωδικός κουπονιού', 'Discount code': 'Κωδικός έκπτωσης', 'Enter coupon code': 'Κωδικός κουπονιού' };
    var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, svg: 1, SVG: 1 };

    function translateText(raw) {
      var t = raw.trim();
      if (!t || t.length > 40 || !/[A-Za-z]/.test(t)) return null;
      var out = Object.prototype.hasOwnProperty.call(EXACT, t) ? EXACT[t] : null;
      if (out === null) {
        for (var i = 0; i < PATTERNS.length; i++) {
          if (PATTERNS[i][0].test(t)) { out = t.replace(PATTERNS[i][0], PATTERNS[i][1]); break; }
        }
      }
      if (out === null || out === t) return null;
      return raw.replace(t, out);
    }
    function localizeNode(node) {
      if (!node) return;
      if (node.nodeType === 3) {
        var p = node.parentNode;
        if (!p || SKIP[p.nodeName] || (p.isContentEditable)) return;
        var next = translateText(node.nodeValue);
        if (next !== null && next !== node.nodeValue) node.nodeValue = next;
        return;
      }
      if (node.nodeType !== 1 || SKIP[node.nodeName]) return;
      var walker = doc.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
      var n, batch = [];
      while ((n = walker.nextNode())) batch.push(n);
      for (var i = 0; i < batch.length; i++) localizeNode(batch[i]);
      var inputs = node.querySelectorAll ? node.querySelectorAll('input[placeholder]') : [];
      for (var j = 0; j < inputs.length; j++) {
        var ph = inputs[j].getAttribute('placeholder');
        if (PLACEHOLDERS[ph]) inputs[j].setAttribute('placeholder', PLACEHOLDERS[ph]);
      }
    }

    /* ---------------- 2. SEO <title> / description fallback ---------------- */
    var BRAND = 'Kimder';
    var TITLES = {
      '/': 'Kimder | Εργαλεία & Εξοπλισμός στον Βώλακα Δράμας',
      '/home': 'Kimder | Εργαλεία & Εξοπλισμός στον Βώλακα Δράμας',
      '/products-list': 'Εργαλεία & Εξοπλισμός | Kimder',
      '/cart': 'Το καλάθι μου | Kimder',
      '/checkout': 'Ολοκλήρωση Παραγγελίας | Kimder',
      '/about-us': 'Σχετικά με εμάς | Kimder – Βώλακας Δράμας',
      '/contact-us': 'Επικοινωνία | Kimder – Βώλακας Δράμας',
      '/gift-card': 'Δωροκάρτα | Kimder'
    };
    var GENERIC = /^(home|products? list|product details|cart|checkout|about us|contact us|thank you!?|gift card|kimder( e-?shop)?|untitled)?$/i;
    var fixTitle = safe(function () {
      var t = (doc.title || '').trim();
      if (isPD) {
        if (t && !/kimder/i.test(t)) doc.title = t + ' | ' + BRAND;
        return;
      }
      if (GENERIC.test(t) && TITLES[path]) doc.title = TITLES[path];
      if (!doc.querySelector('meta[name="description"]') && (path === '/' || path === '/home' || path === '/products-list')) {
        var m = doc.createElement('meta');
        m.name = 'description';
        m.content = 'Kimder: εργαλεία, αναλώσιμα και εξοπλισμός για επαγγελματίες και ιδιώτες. Φυσικό κατάστημα στον Βώλακα Δράμας και online παραγγελία.';
        doc.head.appendChild(m);
      }
    });

    /* ---------------- 3. Fix builder-preview links in custom code ---------------- */
    // Products-list custom code links to app.waradsai.com / sites.leadconnectorhq.com PREVIEW urls.
    var fixLinks = safe(function (ctx) {
      $all('a[href*="/preview/"]', ctx).forEach(function (a) {
        var href = a.getAttribute('href') || '';
        var m = href.match(/^https?:\/\/(?:app\.waradsai\.com\/v2|sites\.leadconnectorhq\.com)\/preview\/[^/]+\/product\/([a-f0-9]{24})/i);
        if (m) { a.setAttribute('href', '/product-details/product/' + m[1]); a.removeAttribute('target'); return; }
        if (/^https?:\/\/sites\.leadconnectorhq\.com\/preview\/RFqCI49NVDK7HB7emu5t/i.test(href)) {
          a.setAttribute('href', '/contact-us' + (href.split('#')[1] ? '#' + href.split('#')[1] : ''));
          a.removeAttribute('target');
        }
      });
    });

    /* ---------------- 4. Trust strip (PD / Cart / Checkout) ---------------- */
    var ICONS = {
      store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M10 20v-5h4v5"/></svg>',
      lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="M12 15v2"/></svg>',
      truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 4h13v12H1z"/><path d="M14 9h4l4 4v3h-8z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/></svg>'
    };
    var TRUST = [
      ['store', 'Φυσικό Κατάστημα', 'στον Βώλακα Δράμας'],
      ['lock', 'Ασφαλείς Πληρωμές', 'Κρυπτογραφημένη συναλλαγή'],
      ['truck', 'Δωρεάν Μεταφορικά', 'για αγορές άνω των €100']
    ];
    function buildTrust(kind) {
      var ul = doc.createElement('ul');
      ul.className = 'kd-trust kd-trust--' + kind;
      ul.setAttribute('data-kd-injected', 'trust-' + kind);
      ul.setAttribute('aria-label', 'Γιατί να αγοράσεις από την Kimder');
      TRUST.forEach(function (t) {
        var li = doc.createElement('li');
        li.className = 'kd-trust__item';
        li.innerHTML = '<span class="kd-trust__icon">' + ICONS[t[0]] + '</span><span class="kd-trust__text">' + t[1] + '<small>' + t[2] + '</small></span>';
        ul.appendChild(li);
      });
      return ul;
    }
    var ensureTrust = safe(function () {
      if (EMBEDDED) return;
      var anchor = null, kind = null, mode = 'after';
      if (isPD) {
        var btn = doc.querySelector('#preview-container #buy-now-btn') || doc.querySelector('#preview-container #add-to-cart-btn');
        if (btn) { anchor = btn.parentElement; kind = 'pd'; }
      } else if (isCart) {
        anchor = doc.querySelector('#preview-container .hl-cart-container'); kind = 'cart';
      } else if (isCheckout) {
        anchor = doc.querySelector('#preview-container .hl-cart-summary-container.cart-summary-desktop') ||
                 doc.querySelector('#preview-container .hl-cart-summary-container');
        kind = 'checkout';
        if (!anchor) { var pay = doc.querySelector('#preview-container .form-btn.payment-btn'); if (pay) { anchor = pay; mode = 'before'; } }
      }
      if (!anchor || !anchor.parentNode) return;
      if (doc.querySelector('[data-kd-injected="trust-' + kind + '"]')) return;
      var strip = buildTrust(kind);
      if (mode === 'before') anchor.parentNode.insertBefore(strip, anchor);
      else anchor.parentNode.insertBefore(strip, anchor.nextSibling);
      observeReveal(strip);
    });

    /* ---------------- 5. Reviews: compact when 0 ---------------- */
    var markEmptyReviews = safe(function () {
      $all('#preview-container .review-component').forEach(function (box) {
        var val = box.querySelector('.rating-value');
        var hasList = box.querySelector('.review-list .review-box, .review-box');
        var empty = !!box.querySelector('.empty-div-total') && !hasList && (!val || /^\s*0(?:[.,]0)?\s*\/\s*5\s*$/.test(val.textContent));
        box.classList.toggle('kd-no-reviews', empty);
      });
    });

    /* ---------------- 6. Scroll reveal ---------------- */
    var REVEAL_SEL = [
      '#preview-container .product-list-container > .relative',
      '#preview-container #kimder-partners .kp-card',
      '#preview-container #col-0lE18z2l6Q', '#preview-container #col-MlEj-Fx7UP', '#preview-container #col-BiZh4kXT7d',
      '#preview-container #kimder-showcase .ks-product',
      '.kd-trust__item'
    ].join(',');
    var io = null;
    if (!EMBEDDED && !REDUCED && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('kd-revealed'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      root.classList.add('kd-js');
    }
    function observeReveal(ctx) {
      if (!io) return;
      var vh = window.innerHeight || root.clientHeight;
      var list = [];
      if (ctx && ctx.nodeType === 1) {
        if (ctx.matches && ctx.matches(REVEAL_SEL)) list.push(ctx);
        list = list.concat($all(REVEAL_SEL, ctx));
      } else list = $all(REVEAL_SEL);
      list.forEach(function (el) {
        if (el.hasAttribute('data-kd-rv')) return;
        el.setAttribute('data-kd-rv', '');
        if (el.closest('[data-animation-class*="animate__"]') && el.closest('[data-animation-class*="animate__"]') !== el) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.92) return; // already visible / above the fold: never hide it
        var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty('--kd-delay', Math.min(sib % 4, 3) * 70 + 'ms');
        el.classList.add('kd-reveal');
        io.observe(el);
      });
    }

    /* ---------------- 7. 3D pointer tilt (desktop only) ---------------- */
    var TILT_SEL = '#preview-container .product-list-container > .relative, #preview-container #kimder-partners .kp-card, #preview-container #col-0lE18z2l6Q, #preview-container #col-MlEj-Fx7UP, #preview-container #col-BiZh4kXT7d';
    function initTilt() {
      if (!FINE || REDUCED || EMBEDDED) return;
      var active = null, raf = 0, px = 0, py = 0;
      function apply() {
        raf = 0;
        if (!active) return;
        var r = active.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = (px - r.left) / r.width - 0.5, y = (py - r.top) / r.height - 0.5;
        var max = active.classList.contains('kp-card') ? 5 : 7;
        active.style.setProperty('--kd-rx', (-y * max).toFixed(2) + 'deg');
        active.style.setProperty('--kd-ry', (x * max).toFixed(2) + 'deg');
        active.style.setProperty('--kd-ty', '-6px');
      }
      function reset(el) {
        if (!el) return;
        el.style.removeProperty('--kd-rx');
        el.style.removeProperty('--kd-ry');
        el.style.removeProperty('--kd-ty');
      }
      doc.addEventListener('pointermove', function (ev) {
        if (ev.pointerType && ev.pointerType !== 'mouse') return;
        var t = ev.target && ev.target.closest ? ev.target.closest(TILT_SEL) : null;
        if (t !== active) { reset(active); active = t; }
        if (!active) return;
        px = ev.clientX; py = ev.clientY;
        if (!raf) raf = requestAnimationFrame(apply);
      }, { passive: true });
      root.addEventListener('mouseleave', function () { reset(active); active = null; });
      window.addEventListener('blur', function () { reset(active); active = null; });
    }

    /* ---------------- 7b. Checkout summary tidy (stray ✓ glyph + empty rows) ---------------- */
    var GLYPH_RE = /^[\s\u2713\u2714\u2705\u2611\ufe0f]+$/;
    var tidySummary = safe(function () {
      if (!isCheckout) return;
      $all('#preview-container .hl-cart-summary-container').forEach(function (box) {
        // 1) stray check-mark glyphs (text nodes or leaf elements) -> remove / hide
        var walker = doc.createTreeWalker(box, NodeFilter.SHOW_TEXT, null);
        var n, kill = [];
        while ((n = walker.nextNode())) {
          if (n.nodeValue && /[\u2713\u2714\u2705\u2611]/.test(n.nodeValue) && GLYPH_RE.test(n.nodeValue)) kill.push(n);
        }
        kill.forEach(function (t) {
          var el = t.parentNode;
          if (el && el !== box && el.children.length === 0 && GLYPH_RE.test(el.textContent)) el.classList.add('kd-stray-glyph');
          else if (t.parentNode) t.parentNode.removeChild(t);
        });
        // 2) rows that carry no text, image, icon or input -> collapse
        $all('.hl-cart-item, .cart-item, .cart-discount, .tax-container, .shipping-container, .cart-row, .cart-summary-row', box).forEach(function (row) {
          if (row.classList.contains('kd-empty-row')) return;
          var hasContent = (row.textContent || '').replace(/\s+/g, '') !== '' || row.querySelector('img,svg,input,select,textarea,button,picture,.shine');
          if (!hasContent) row.classList.add('kd-empty-row');
        });
      });
    });

    /* ---------------- 8. Boot + SPA-safe observer ---------------- */
    var pending = [], timer = 0;
    function flush() {
      timer = 0;
      var nodes = pending; pending = [];
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (!n.isConnected) continue;
        localizeNode(n);
        if (n.nodeType === 1) { fixLinks(n); observeReveal(n); }
      }
      ensureTrust();
      markEmptyReviews();
      tidySummary();
      fixTitle();
    }
    function queue(n) {
      pending.push(n);
      if (!timer) timer = setTimeout(flush, 120);
    }
    var boot = safe(function () {
      localizeNode(doc.body);
      fixLinks(doc);
      fixTitle();
      ensureTrust();
      markEmptyReviews();
      tidySummary();
      observeReveal();
      initTilt();
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'characterData') { queue(m.target); continue; }
          for (var j = 0; j < m.addedNodes.length; j++) {
            var a = m.addedNodes[j];
            if (a.nodeType === 1 && a.getAttribute && a.getAttribute('data-kd-injected')) continue;
            if (a.nodeType === 1 || a.nodeType === 3) queue(a);
          }
        }
      }).observe(doc.body, { childList: true, subtree: true, characterData: true });
      // GHL sometimes resets <title> after hydration
      setTimeout(fixTitle, 1500);
      setTimeout(fixTitle, 4000);
    });

    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true });
    else boot();
  })();
} catch (e) { setTimeout(function () { throw e; }); }

/* ---------- part 2: v3 (UI styles + script) ---------- */
try {
  // UI-only CSS (cart summary / toast / progress etc.) is injected at runtime into <head>, exactly as before.
  (function () {
    if (window.parent !== window && /[?&]kim-cart-panel=/.test(location.search)) return;
    if (document.getElementById('kimder-v3-ui')) return;
    var s = document.createElement('style'); s.id = 'kimder-v3-ui';
    s.textContent = [
      "@media (max-width:768px){#preview-container .hl-cart-summary-container{display:flex!important;flex-direction:column;height:auto!important;min-height:0!important;padding:14px!important;gap:0}#preview-container .hl-cart-summary-container>*:last-child{margin-bottom:0!important}#preview-container .hl-cart-summary-container :is(div,p,span,li):empty:not(.chevron):not(.shine):not(.hl-divider):not(.kd-keep){display:none!important}#preview-container .hl-cart-summary-container .cart-summary-heading-container{display:flex!important;flex-wrap:wrap!important;align-items:center;justify-content:space-between;gap:6px 10px!important;margin:0 0 10px!important}#preview-container .hl-cart-summary-container .cart-summary-heading-container-left{display:flex!important;align-items:center;justify-content:space-between;gap:8px;width:100%!important;flex:1 1 100%!important;min-width:0}#preview-container .hl-cart-summary-container .mobile-flex{display:flex;align-items:center;margin:0}#preview-container .hl-cart-summary-container .hl-cart-heading{font-size:17px!important;line-height:1.25!important;margin:0!important;padding:0!important;font-weight:800!important}#preview-container .hl-cart-summary-container .heading-total-amount{padding:0!important;margin:0 0 0 auto!important;font-size:19px!important;line-height:1.2!important;font-weight:800!important;white-space:nowrap;color:var(--kd-amber)!important}#preview-container .hl-cart-summary-container .hl-image-name-container{padding:10px 0!important;gap:10px}#preview-container .hl-cart-summary-container .hl-cart-product-image{width:72px!important;height:72px!important;margin-right:10px!important;flex:none}#preview-container .hl-cart-summary-container .hl-divider{margin:0!important}#preview-container .hl-cart-summary-container .cart-item-border-bottom:last-of-type{border-bottom:0!important}#preview-container .hl-cart-summary-container .coupon-container{margin:8px 0 10px!important}html:not(.kim-cart-embedded) #preview-container .hl-cart-summary-container .edit-cart{position:static!important;display:inline-flex!important;align-items:center;justify-content:flex-start;gap:6px;flex-wrap:nowrap!important;white-space:nowrap!important;width:auto!important;max-width:100%;line-height:1.2!important;font-size:13px!important;font-weight:700!important;color:var(--kd-amber)!important;text-decoration:none;margin:2px 0 0!important;padding:2px 0!important}html:not(.kim-cart-embedded) #preview-container .hl-cart-summary-container .edit-cart>*{white-space:nowrap!important;flex:none;color:var(--kd-amber)!important}#preview-container .hl-cart-summary-container .edit-cart-icon{display:none!important}#preview-container .hl-cart-summary-container .edit-icon{display:none!important}#preview-container .hl-cart-summary-container .cart-total{display:flex!important;align-items:center;justify-content:space-between;gap:12px;padding:12px 0 0!important;margin:6px 0 0!important}#preview-container .hl-cart-summary-container .cart-total .text-black{font-size:15px!important;font-weight:700!important;line-height:1.2!important}#preview-container .hl-cart-summary-container .total-amount{font-size:20px!important;font-weight:800!important;line-height:1.2!important;margin:0!important;white-space:nowrap}}",
      "#k3-progress{position:fixed;top:0;left:0;width:100%;height:4px;z-index:2147483000;pointer-events:none;background:rgba(255,246,227,.1)}",
      "#k3-progress::after{content:\"\";position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(var(--k3p,0));background:linear-gradient(90deg,#e59a00,#ffb21d 60%,#ffd88a);box-shadow:0 0 12px rgba(255,178,29,.7)}",
      ".k3-crumbs{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 10px;width:100%;box-sizing:border-box;text-align:center;margin:clamp(24px,3vw,38px) 0 14px;padding:0 12px;font:700 12px/1 var(--kd-font);letter-spacing:.14em;text-transform:uppercase;color:var(--k3-sand);animation:k3-up .7s var(--k3-e) both}",
      ".k3-crumbs a{color:var(--k3-sand)!important;text-decoration:none!important;opacity:.75;transition:opacity .2s,color .2s}",
      ".k3-crumbs a:hover{opacity:1;color:var(--k3-amb)!important}",
      ".k3-crumbs i{width:5px;height:5px;border-radius:50%;background:var(--k3-amb);display:inline-block}",
      ".k3-crumbs b{color:var(--k3-amb);font-weight:800}",
      ".k3-eyebrow{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,178,29,.35);background:rgba(255,178,29,.08);color:var(--k3-amb)!important;font:800 11.5px/1 var(--kd-font);letter-spacing:.16em;text-transform:uppercase}",
      ".k3-eyebrow::before{content:\"\";width:7px;height:7px;border-radius:50%;background:var(--k3-amb);box-shadow:0 0 0 4px rgba(255,178,29,.18);animation:k3-pulse 2.4s ease-in-out infinite}",
      "#section-OAAheLM5JQ .k3-crumbs{margin:0 0 12px}",
      ".k3-lead{margin:6px 0 18px;color:#4d4a43;font:500 16px/1.6 var(--kd-font)}",
      ".k3-cc{width:100%;align-self:stretch;box-sizing:border-box;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:14px 0 18px}",
      ".k3-card{--rx:0deg;--ry:0deg;--ty:0px;position:relative;display:flex;flex-direction:column;gap:10px;min-width:0;padding:20px 18px 18px;border-radius:18px;background:linear-gradient(180deg,#24261f,#191b17);color:var(--k3-paper);border:1px solid rgba(255,246,227,.08);box-shadow:0 22px 44px -26px rgba(20,21,19,.75);overflow:hidden;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(var(--ty));transition:transform .45s var(--k3-e),box-shadow .35s,border-color .35s}",
      ".k3-card::before{content:\"\";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,var(--k3-amb),transparent);opacity:.65}",
      ".k3-card::after{content:\"\";position:absolute;inset:0;background:var(--k3-grid-d);background-size:28px 28px;opacity:.5;pointer-events:none;-webkit-mask-image:linear-gradient(160deg,#000,transparent 60%);mask-image:linear-gradient(160deg,#000,transparent 60%)}",
      ".k3-card>*{position:relative;z-index:1}",
      ".k3-ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:rgba(255,178,29,.12);border:1px solid rgba(255,178,29,.35);color:var(--k3-amb);flex:none}",
      ".k3-ic svg{width:22px;height:22px}",
      ".k3-k{margin:0;font:800 11.5px/1 var(--kd-font);letter-spacing:.15em;text-transform:uppercase;color:var(--k3-amb)}",
      ".k3-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}",
      ".k3-v{font-size:15px!important;color:var(--k3-paper)!important;text-decoration:none!important;font:700 15.5px/1.35 var(--kd-font);overflow-wrap:anywhere;min-width:0}",
      "a.k3-v:hover{color:var(--k3-amb)!important}",
      ".k3-sub{margin:0;color:#b9b3a6;font:500 13px/1.45 var(--kd-font)}",
      ".k3-copy{flex:none;width:32px;height:32px;border-radius:9px;border:1px solid rgba(255,246,227,.16);background:rgba(255,246,227,.05);color:var(--k3-sand);display:grid;place-items:center;cursor:pointer;transition:background .2s,border-color .2s,color .2s,transform .2s;padding:0}",
      ".k3-copy svg{width:15px;height:15px}",
      ".k3-copy:hover{border-color:var(--k3-amb);color:var(--k3-amb);transform:translateY(-1px)}",
      ".k3-copy.is-ok{background:var(--k3-amb);border-color:var(--k3-amb);color:#141513}",
      ".k3-act{margin-top:auto;display:inline-flex;align-items:center;gap:6px;color:var(--k3-amb)!important;font:800 13px/1 var(--kd-font);text-decoration:none!important;letter-spacing:.02em}",
      ".k3-act span{transition:transform .25s var(--k3-e)}",
      ".k3-act:hover span{transform:translate(3px,-2px)}",
      ".k3-hours{display:grid;gap:6px;margin:0}",
      ".k3-hours div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed rgba(255,246,227,.12);font:600 13.5px/1.3 var(--kd-font)}",
      ".k3-hours div:last-child{border-bottom:0}",
      ".k3-hours dt{color:#b9b3a6}",
      ".k3-hours dd{margin:0;color:var(--k3-paper);font-variant-numeric:tabular-nums;text-align:right}",
      ".k3-badge{display:inline-flex;align-items:center;gap:10px;margin:4px 0 0;padding:10px 14px;border-radius:12px;background:#fff;border:1px solid var(--k3-sand);box-shadow:0 10px 24px -18px rgba(20,21,19,.5);color:var(--k3-obs);font:700 13.5px/1.35 var(--kd-font)}",
      ".k3-badge i{width:9px;height:9px;border-radius:50%;background:#2fb36d;box-shadow:0 0 0 4px rgba(47,179,109,.18);flex:none;animation:k3-pulse2 2.2s ease-in-out infinite}",
      "#k3-toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,30px);opacity:0;z-index:2147483001;padding:11px 16px;border-radius:12px;background:#141513;color:var(--k3-paper);border:1px solid rgba(255,178,29,.45);font:700 14px/1 var(--kd-font);box-shadow:0 18px 40px -16px rgba(0,0,0,.6);transition:transform .35s var(--k3-e),opacity .3s;pointer-events:none}",
      "#k3-toast.on{opacity:1;transform:translate(-50%,0)}",
      ".k3-fhead{margin:0 0 6px;padding:0 6px}",
      ".k3-fhead h3{margin:10px 0 6px!important;font:800 clamp(22px,2.2vw,28px)/1.15 var(--kd-font)!important;color:var(--k3-obs)!important;letter-spacing:-.01em}",
      ".k3-fhead p{margin:0;color:#5f5b52;font:500 14.5px/1.55 var(--kd-font)}",
      ".k3-fhead .k3-eyebrow{color:#8a5a00!important;background:#fff6e3;border-color:#f1d9a6}",
      "#form-HNd8FF18kv .form-builder--btn-submit button::after,.k3-btn::after,#kimder-showcase .ks-cta::after{content:\"\";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-18deg);transition:left .7s var(--k3-e);pointer-events:none}",
      "#form-HNd8FF18kv .form-builder--btn-submit button:hover::after,.k3-btn:hover::after,#kimder-showcase .ks-cta:hover::after{left:130%}",
      ".k3-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 20px;padding:0;list-style:none}",
      ".k3-chips li{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:999px;background:#fff;border:1px solid var(--k3-sand);box-shadow:0 8px 18px -14px rgba(20,21,19,.5);font:700 13px/1.2 var(--kd-font);color:var(--k3-obs)}",
      ".k3-chips svg{width:15px;height:15px;color:var(--k3-amb2);flex:none}",
      ".k3-btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:54px;padding:0 24px;border-radius:12px;font:800 16px/1 var(--kd-font);text-decoration:none!important;transition:transform .25s,background .25s,color .25s,border-color .25s}",
      ".k3-btn--ghost{color:var(--k3-paper)!important;border:1.5px solid rgba(255,246,227,.45);background:rgba(255,246,227,.04);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}",
      ".k3-btn--ghost:hover{border-color:var(--k3-amb);color:var(--k3-amb)!important;transform:translateY(-2px)}",
      ".k3-tb{display:flex;flex-wrap:wrap;align-items:center;gap:12px 14px;margin:0 0 22px;padding:12px;border-radius:18px;background:rgba(255,246,227,.04);border:1px solid rgba(255,246,227,.1);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}",
      ".k3-pills{display:flex;flex-wrap:wrap;gap:8px;flex:1 1 auto;min-width:0}",
      ".k3-pill{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,246,227,.16);background:transparent;color:var(--k3-sand);font:700 14px/1 var(--kd-font);cursor:pointer;transition:background .25s,color .25s,border-color .25s,transform .2s}",
      ".k3-pill b{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:rgba(255,246,227,.1);font-size:12px;color:inherit}",
      ".k3-pill:hover{border-color:var(--k3-amb);color:var(--k3-amb);transform:translateY(-1px)}",
      ".k3-pill.on{background:var(--k3-amb);border-color:var(--k3-amb);color:#141513}",
      ".k3-pill.on b{background:rgba(20,21,19,.15)}",
      ".k3-search{position:relative;flex:0 1 300px;min-width:0;display:flex;align-items:center}",
      ".k3-search svg{position:absolute;left:13px;width:17px;height:17px;color:#b9b3a6;pointer-events:none}",
      ".k3-search input{width:100%;min-height:42px;padding:0 14px 0 38px;border-radius:12px;border:1px solid rgba(255,246,227,.16);background:rgba(0,0,0,.25);color:var(--k3-paper);font:600 14.5px/1 var(--kd-font);outline:0;transition:border-color .2s,box-shadow .2s}",
      ".k3-search input::placeholder{color:#8f897c}",
      ".k3-search input:focus{border-color:var(--k3-amb);box-shadow:0 0 0 4px rgba(255,178,29,.18)}",
      ".k3-count{display:inline-flex;align-items:center;gap:6px;padding:0 12px;min-height:40px;border-radius:12px;background:rgba(255,178,29,.1);border:1px solid rgba(255,178,29,.3);color:var(--k3-amb);font:700 13.5px/1 var(--kd-font);white-space:nowrap}",
      ".k3-count b{font-size:16px;color:var(--k3-paper)}",
      ".k3-empty{margin:0 0 24px;padding:22px;border-radius:16px;border:1px dashed rgba(255,246,227,.2);color:var(--k3-sand);text-align:center;font:600 15px/1.5 var(--kd-font)}",
      ".k3-empty a{color:var(--k3-amb)!important}",
      "html.k3-js .k3-rv:not(.k3-in){opacity:0;translate:0 26px;animation:k3-fs .01s linear 5s forwards}",
      "html.k3-js .k3-rv{transition:opacity .7s var(--k3-e) var(--d,0ms),translate .8s var(--k3-e) var(--d,0ms),transform .45s var(--k3-e),box-shadow .35s,border-color .35s!important}",
      "html.k3-js .k3-in{opacity:1;translate:0 0}",
      ".k3-mag{transition:translate .25s var(--k3-e)}",
      "@media (max-width:991px){.k3-cc{grid-template-columns:1fr 1fr}}",
      "@media (max-width:767px){.k3-cc{grid-template-columns:1fr;gap:12px}.k3-crumbs{font-size:11px;margin:20px 0 10px}.k3-tb{padding:10px;gap:10px;border-radius:16px}.k3-pills{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;width:100%;padding-bottom:2px}.k3-pills::-webkit-scrollbar{display:none}.k3-pill{flex:none;min-height:38px;font-size:13.5px}.k3-search{flex:1 1 0}.k3-btn{width:100%}}",
      "#preview-container #button-D31fD_9_FH .k3-btn{min-height:58px;padding:0 26px;font-size:17px!important;border-radius:12px}",
      "#preview-container .k3-navbar .menu-item>a::after{content:\"\";position:absolute;left:14px;right:14px;bottom:3px;height:2px;border-radius:2px;background:#ffb21d;box-shadow:0 0 10px rgba(255,178,29,.55);transform:scaleX(0);transform-origin:50% 50%;transition:transform .32s var(--k3-e)}",
      "#preview-container .k3-navbar .menu-item>:is(a:hover,a:focus-visible,a:active){color:#fff!important}",
      "#preview-container .k3-navbar li.k3-on.menu-item>a{color:#fff!important}",
      "#preview-container .k3-navbar .menu-item>:is(a:hover,a:focus-visible)::after,#preview-container .k3-navbar li.k3-on.menu-item>a::after{transform:scaleX(1)}",
      "#preview-container .k3-navbar .menu-item>a.login-hover::after{display:none}",
      "#preview-container .k3-navbar .menu-item>a.login-hover:hover{color:#ffd06a!important;background:rgba(255,178,29,.14)!important}",
      "#preview-container .k3-navbar .nav-cart-button:hover{color:#ffb21d!important;background:rgba(255,178,29,.12)!important}",
      "#preview-container .k3-navbar :is(.menu-item>a,.nav-cart-button,.nav-menu-mobile):focus-visible{outline:2px solid #ffb21d!important;outline-offset:2px!important}",
      "@media(max-width:767px){#preview-container .k3-navbar:has(.nav-menu-desktop:not(.hide-popup)){-webkit-backdrop-filter:none!important;backdrop-filter:none!important;animation:none!important}#preview-container .k3-navbar .nav-menu-desktop:not(.hide-popup){display:block!important;position:fixed!important;inset:0!important;width:100%!important;height:100dvh!important;overflow-y:auto!important;padding:12px 16px 40px!important;background:#0e0f0d!important;z-index:99999!important}#preview-container .k3-navbar .nav-menu-desktop>li.menu-item{display:block!important;width:100%!important;margin:0 0 10px!important;padding:0!important}#preview-container .k3-navbar .nav-menu-desktop>li.cart-search-desktop,#preview-container .k3-navbar .hl-divider{display:none!important}#preview-container .k3-navbar .nav-menu-desktop a.k3-acc:not(.login-hover){display:flex!important;align-items:center;box-sizing:border-box;width:100%;min-height:54px;margin:0 0 10px!important;padding:0 16px!important;border:1px solid rgba(255,178,29,.25)!important;border-radius:12px;background:rgba(255,255,255,.04)!important;color:#ffb21d!important;font:600 16px/1 Manrope,system-ui,sans-serif!important;text-decoration:none!important}#preview-container .k3-navbar .nav-menu-desktop a.k3-acc:not(.login-hover):hover{border-color:#ffb21d!important;background:rgba(255,178,29,.12)!important}#preview-container .k3-navbar .menu-item>:is(a,a:hover,a:focus,a:active){height:auto;min-height:54px;width:100%;padding:0 16px!important;border:1px solid rgba(255,178,29,.25)!important;border-radius:12px;background:rgba(255,255,255,.04)!important}#preview-container .k3-navbar .menu-item :is(.menu-item-title,.menu-item-title:hover){font-size:16px!important}#preview-container .k3-navbar .menu-item>a::after{display:none}#preview-container .k3-navbar .menu-item>:is(a:hover,a:active),#preview-container .k3-navbar li.k3-on.menu-item>a{border-color:#ffb21d!important;background:rgba(255,178,29,.12)!important}#preview-container .k3-navbar li.k3-on.menu-item>a{box-shadow:inset 3px 0 0 #ffb21d!important}#preview-container .k3-navbar .menu-item>a.login-hover{width:100%;justify-content:flex-start;gap:10px;color:#ffb21d!important}#preview-container .k3-navbar .menu-item>a.login-hover::after{display:block;content:\"Ο λογαριασμός μου\";position:static;height:auto;background:none;box-shadow:none;transform:none;font:600 16px/1 Manrope,system-ui,sans-serif;color:#eae5da}}",
      ":is(#section-qVgy7_H7zF,#section-hi5UVYb368,#section-EX3h9PFU-f) :is(.c-heading,.c-sub-heading,.c-paragraph) :is(h1,h2,h3,p){text-align:center!important}",
      ":is(#section-qVgy7_H7zF,#section-hi5UVYb368,#section-EX3h9PFU-f) .c-paragraph p{max-width:720px;margin-left:auto!important;margin-right:auto!important}",
      ":is(#section-qVgy7_H7zF,#section-hi5UVYb368,#section-EX3h9PFU-f) .c-button{display:flex;justify-content:center}",
      "#section-hi5UVYb368 #button-D31fD_9_FH{justify-content:center}",
      "#section-EX3h9PFU-f .k3-chips{justify-content:center}",
      "#heading-_ZFpDdMjCX{border-left:0;padding-left:0;margin:6px 0!important}",
      "#heading-_ZFpDdMjCX::after{content:\"\";display:block;width:48px;height:3px;border-radius:3px;margin:10px auto 0;background:var(--k3-amb)}",
      ":is(#heading-wgkA4KUafQ,#heading-JRaGZZQovA,#heading-lt1V4ipaGc,#heading-aiAZ5UVCyB) h1{text-align:center!important}",
      ":is(#heading-lt1V4ipaGc,#heading-aiAZ5UVCyB,#heading-wgkA4KUafQ)::after{margin-left:auto;margin-right:auto}",
      "#heading-wgkA4KUafQ::after{content:\"\";display:block;width:48px;height:3px;border-radius:3px;margin:12px auto 6px;background:var(--k3-amb)}",
      ".k3-fhead{text-align:center}",
      ".k3-badge{display:flex;width:fit-content;max-width:100%;margin:6px auto 0}",
      "#kimder-showcase .ks-hero-copy{text-align:center}",
      "#kimder-showcase .ks-hero-copy :is(.ks-eyebrow,.ks-lead){justify-content:center;margin-left:auto;margin-right:auto}",
      "#kimder-showcase .ks-hero-copy .ks-hero-cta{display:inline-flex}",
      "#kimder-showcase .ks-help{flex-direction:column!important;align-items:center!important;text-align:center!important;gap:18px!important}",
      "#kimder-showcase .ks-help :is(.ks-eyebrow,p){justify-content:center;text-align:center}",
      ".k3-fine #kimder-showcase .ks-product:hover{--ty:-5px}",
      "#section-zgr5BEdWHy{background:radial-gradient(60% 55% at 50% 0%,rgba(255,178,29,.15),transparent 65%),var(--k3-slate)!important;padding-top:clamp(48px,6vw,88px)!important;padding-bottom:clamp(48px,6vw,88px)!important;border-top:1px solid rgba(255,178,29,.18)}",
      "#section-zgr5BEdWHy>.bg{display:none!important}",
      "#heading-3pE2RQcQPF :is(h1,h2,h3),#heading-3pE2RQcQPF :is(h1,h2,h3) *{color:var(--k3-paper)!important;font-family:var(--kd-font)!important;font-weight:800!important;font-style:normal!important;letter-spacing:-.02em;text-align:center}",
      "#heading-3pE2RQcQPF :is(h1,h2,h3){font-size:clamp(28px,3.4vw,44px)!important;line-height:1.12!important}",
      "#paragraph-ndNTB7wKDH *{color:var(--k3-txt)!important;font-style:normal!important;font-weight:500!important}",
      ".k3-emoji{display:grid;place-items:center;width:62px;height:62px;margin:0 auto 14px;border-radius:18px;background:rgba(255,178,29,.12);border:1px solid rgba(255,178,29,.45);box-shadow:0 0 0 7px rgba(255,178,29,.07),0 16px 30px -14px rgba(255,178,29,.55);font-size:30px;line-height:1}",
      "#section-zgr5BEdWHy .product-list-container>.relative{background:linear-gradient(180deg,#25271f,#191b17)!important;border:1px solid rgba(255,246,227,.12)!important;box-shadow:0 28px 50px -32px rgba(0,0,0,.95)!important}",
      "#section-zgr5BEdWHy .product-list-container .image-wrapper{background:#fff;box-shadow:inset 0 0 0 1px rgba(255,246,227,.06)}",
      "#preview-container #section-zgr5BEdWHy .product-list-container .hl-product-list-product-name{color:var(--k3-paper)!important}",
      "#preview-container #section-zgr5BEdWHy .product-list-container .hl-product-list-product-price{color:#fff!important}",
      "#preview-container #section-zgr5BEdWHy .product-list-container .hl-product-list-price-override{color:#b9b3a6!important}",
      "@media (hover:hover) and (pointer:fine){#section-zgr5BEdWHy .product-list-container>.relative:hover{border-color:rgba(255,178,29,.75)!important;box-shadow:0 36px 64px -30px rgba(0,0,0,1),0 0 0 1px rgba(255,178,29,.4),0 0 38px -12px rgba(255,178,29,.4)!important}#section-zgr5BEdWHy .hl-product-list-product-name{transition:color .25s}#preview-container #section-zgr5BEdWHy .product-list-container>.relative:hover .hl-product-list-product-name{color:var(--k3-amb)!important}}",
      "#preview-container #button-LzYbcG22d- a{background:transparent!important;color:var(--k3-amb)!important;border:1.5px solid rgba(255,178,29,.7)!important;box-shadow:none!important}",
      "#preview-container #button-LzYbcG22d- a *{color:var(--k3-amb)!important}",
      "#preview-container #button-LzYbcG22d- a:hover{background:var(--k3-amb)!important}",
      "#preview-container #button-LzYbcG22d- a:hover *{color:#141513!important}",
      "#preview-container .hl-cart-summary-container.cart-summary-desktop{top:96px!important;z-index:3}",
      "#preview-container .kd-trust--checkout{position:relative;z-index:1}",
      "#preview-container img[src*=\"empty-cart\"]{display:none!important}",
      "html.k3-acct,html.k3-acct body,html.k3-acct #preview-container{background:#171916!important}",
      "html.k3-acct .fullSection:has(#kim-account){background:radial-gradient(900px 420px at 85% -10%,rgba(255,178,29,.16),transparent 60%),linear-gradient(180deg,#20221f,#171916)!important}",
      "html.k3-acct .fullSection:has(#kim-account)>.bg{display:none!important}",
      "#kim-account{box-sizing:border-box;max-width:560px;margin:0 auto;padding:40px 16px 72px;text-align:center;color:#eae5da}",
      ".k3-acc-eb{display:inline-flex;align-items:center;gap:10px;margin:0 0 14px;font:700 12px/1 Manrope,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#ffb21d}",
      ".k3-acc-eb::before{content:\"\";width:22px;height:2px;background:#ffb21d}",
      ".k3-acc-h{margin:0 0 12px;font:700 clamp(36px,7vw,56px)/1.05 \"Roboto Condensed\",Manrope,sans-serif;color:#fff6e3}",
      ".k3-acc-h em{font-style:normal;color:#ffb21d}",
      ".k3-acc-s{margin:0 auto 28px;max-width:440px;font:400 16px/1.6 Manrope,sans-serif;color:#d8d2c4}",
      ".k3-acc-card{position:relative;overflow:hidden;padding:26px 22px;border:1px solid rgba(255,178,29,.28);border-radius:20px;background:linear-gradient(180deg,rgba(32,34,31,.94),rgba(23,25,22,.98));box-shadow:0 30px 60px -30px rgba(0,0,0,.8);text-align:left}",
      ".k3-acc-card::before{content:\"\";position:absolute;inset:0 0 auto;height:3px;background:linear-gradient(90deg,#e59a00,#ffb21d,#ffd88a)}",
      ".k3-acc-card iframe{display:block;width:100%;height:240px;border:0;background:transparent;transition:height .2s}",
      "@media(max-width:480px){.k3-acc-card{padding:20px 14px}}",
      "#preview-container #paragraph-3cShE4TucX{width:100%!important}",
      "#preview-container #heading-JRaGZZQovA{width:100%!important}"
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  })();

  (function () {
    'use strict';
    if (window.__kimderV3) return;
    window.__kimderV3 = true;
    var doc = document, root = doc.documentElement;
    var EMBEDDED = window.parent !== window && /[?&]kim-cart-panel=/.test(location.search);
    if (EMBEDDED) return;
    var mm = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
    var REDUCED = mm('(prefers-reduced-motion: reduce)');
    var FINE = mm('(hover: hover) and (pointer: fine)');
    var path = (location.pathname.replace(/\/+$/, '') || '/').toLowerCase();
    var PAGE = /contact-us$/.test(path) ? 'contact' : /about-us$/.test(path) ? 'about' : /products-list$/.test(path) ? 'products' : /(^\/$|\/home$)/.test(path) ? 'home' : /\/cart$/.test(path) ? 'cart' : 'other';
    root.classList.add('k3', 'k3-p-' + PAGE);
    if (FINE && !REDUCED) root.classList.add('k3-fine');
    function safe(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) { if (window.console) console.warn('[kimder-v3]', e); } }; }
    function $(s, c) { return (c || doc).querySelector(s); }
    function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
    function el(html) { var t = doc.createElement('template'); t.innerHTML = html.trim(); var n = t.content.firstChild; n.setAttribute('data-kd-injected', 'v3'); return n; }
    function txt(n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
    var I = {
      phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
      mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
      pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
      clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
      copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
      store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1-5h16l1 5M4 9v11h16V9M9 20v-6h6v6"/></svg>',
      users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
      truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>'
    };
    var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Βώλακας Δράμας');

    /* ---- toast + copy ---- */
    var toastT = 0;
    function toast(msg) {
      var t = $('#k3-toast');
      if (!t) { t = el('<div id="k3-toast" role="status" aria-live="polite"></div>'); doc.body.appendChild(t); }
      t.textContent = msg; t.classList.add('on');
      clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 1800);
    }
    function copyText(value, btn) {
      var done = function () {
        toast('Αντιγράφηκε: ' + value);
        if (btn) { btn.classList.add('is-ok'); btn.innerHTML = I.check; setTimeout(function () { btn.classList.remove('is-ok'); btn.innerHTML = I.copy; }, 1600); }
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(done, fallback); else fallback();
      function fallback() {
        var ta = doc.createElement('textarea'); ta.value = value; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        doc.body.appendChild(ta); ta.select(); try { doc.execCommand('copy'); } catch (e) {} ta.remove(); done();
      }
    }
    doc.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.k3-copy');
      if (b) { e.preventDefault(); copyText(b.getAttribute('data-copy'), b); }
    });

    /* ---- shared: crumbs ---- */
    function crumbs(beforeSel, label) {
      var ref = $(beforeSel);
      if (!ref || ref.parentElement.querySelector('.k3-crumbs')) return;
      ref.parentElement.insertBefore(el('<nav class="k3-crumbs" aria-label="Πλοήγηση"><a href="/home">Αρχική</a><i></i><b>' + label + '</b></nav>'), ref);
    }

    /* ---- CONTACT ---- */
    var buildContact = safe(function () {
      crumbs('#heading-CelL-ZSYv8', 'Επικοινωνία');
      var col = $('#col-84z1gV4EwC > .inner'), info = $('#bulletList-VE1SXvZWT0'), hrs = $('#bulletList-DcYdcDyMKu');
      if (col && info && !col.querySelector('.k3-cc')) {
        var li = $$('li', info).map(txt);
        var phones = (li[0] || '').split(/[,\/]|\s{2,}/).map(function (s) { return s.replace(/[^\d+]/g, ''); }).filter(function (s) { return s.length >= 8; });
        var email = (li.filter(function (s) { return /@/.test(s); })[0] || '').trim();
        var addr = (li.filter(function (s) { return !/@/.test(s) && !/\d{6,}/.test(s); })[0] || '').trim();
        var fmt = function (p) { return p.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3'); };
        var cards = '';
        if (phones.length) {
          cards += '<article class="k3-card"><span class="k3-ic">' + I.phone + '</span><p class="k3-k">Τηλέφωνο</p>' + phones.map(function (p) {
            return '<div class="k3-row"><a class="k3-v" href="tel:+30' + p + '">' + fmt(p) + '</a><button type="button" class="k3-copy" data-copy="' + p + '" aria-label="Αντιγραφή ' + p + '">' + I.copy + '</button></div>';
          }).join('') + '<a class="k3-act" href="tel:+30' + phones[0] + '">Κάλεσέ μας <span>↗</span></a></article>';
        }
        if (email) cards += '<article class="k3-card"><span class="k3-ic">' + I.mail + '</span><p class="k3-k">Email</p><div class="k3-row"><a class="k3-v" href="mailto:' + email + '">' + email + '</a><button type="button" class="k3-copy" data-copy="' + email + '" aria-label="Αντιγραφή email">' + I.copy + '</button></div><a class="k3-act" href="mailto:' + email + '">Στείλε email <span>↗</span></a></article>';
        if (addr) cards += '<article class="k3-card"><span class="k3-ic">' + I.pin + '</span><p class="k3-k">Φυσικό κατάστημα</p><div class="k3-row"><span class="k3-v">' + addr + '</span><button type="button" class="k3-copy" data-copy="' + addr + '" aria-label="Αντιγραφή διεύθυνσης">' + I.copy + '</button></div><a class="k3-act" href="' + MAPS + '" target="_blank" rel="noopener">Οδηγίες στον χάρτη <span>↗</span></a></article>';
        if (hrs) {
          var rows = $$('li', hrs).map(function (l) { var s = l.querySelector('strong'); var k = txt(s).replace(/:$/, ''); var v = txt(l).replace(txt(s), '').trim(); return k && v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; }).join('');
          if (rows) cards += '<article class="k3-card"><span class="k3-ic">' + I.clock + '</span><p class="k3-k">Ωράριο καταστήματος</p><dl class="k3-hours">' + rows + '</dl></article>';
        }
        var wrap = el('<div class="k3-cc">' + cards + '</div>');
        info.parentElement.insertBefore(wrap, info);
        [info, hrs, $('#heading-rYUBQzNPUN')].forEach(function (n) { if (n) n.classList.add('k3-hide'); });
        var badge = el('<p class="k3-badge"><i></i>Μίλησε απευθείας με την ομάδα της Kimder</p>');
        wrap.parentElement.insertBefore(badge, wrap.nextSibling);
      }
      var fcol = $('#col-w3SgV1VP18 > .inner'), form = $('#form-HNd8FF18kv');
      if (fcol && form && !fcol.querySelector('.k3-fhead')) {
        fcol.insertBefore(el('<div class="k3-fhead"><span class="k3-eyebrow">Φόρμα επικοινωνίας</span><h3>Στείλε μας μήνυμα</h3><p>Συμπλήρωσε τα στοιχεία σου και η ομάδα της Kimder θα επικοινωνήσει μαζί σου.</p></div>'), form);
      }
      // broken placeholder legal links (example.com) inside the form
      $$('#form-HNd8FF18kv a[href*="example.com"]').forEach(function (a) { var h = a.closest('.form-field-wrapper') || a.parentElement; if (h) h.classList.add('k3-nolinks'); });
      // map link pointed at "query=Google"
      $$('#map-zziFcFUgjY a[href*="google.com/maps"]').forEach(function (a) { if (!/Βώλακ|%CE%92/.test(a.href)) { a.href = MAPS; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Άνοιγμα της τοποθεσίας στο Google Maps'); } });
    });

    /* ---- ABOUT ---- */
    var buildAbout = safe(function () {
      crumbs('#heading-QfHxyANm7S', 'Σχετικά με εμάς');
      var p = $('#paragraph-DfCgrNxBRE');
      if (p && !p.parentElement.querySelector('.k3-chips')) {
        p.parentElement.insertBefore(el('<ul class="k3-chips"><li>' + I.store + 'Φυσικό κατάστημα στον Βώλακα Δράμας</li><li>' + I.users + 'Επαγγελματίες, ιδιώτες &amp; επιχειρήσεις</li><li>' + I.truck + 'Δωρεάν μεταφορικά για αγορές άνω των €100</li></ul>'), p.nextSibling);
      }
      var btn = $('#button-D31fD_9_FH_btn');
      if (btn) {
        if (/products-list/.test(btn.getAttribute('href') || '') && /Μίλησε/.test(txt(btn))) btn.setAttribute('href', '/contact-us');
        if (!btn.parentElement.querySelector('.k3-btn')) btn.parentElement.insertBefore(el('<a class="k3-btn k3-btn--ghost" href="/products-list">Δες τα εργαλεία <span aria-hidden="true">→</span></a>'), btn.nextSibling);
      }
    });

    /* ---- PRODUCTS LIST ---- */
    function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ς/g, 'σ'); }
    var buildCatalog = safe(function () {
      crumbs('#heading-_YCLKnvxwF', 'Προϊόντα');
      var list = $('#kimder-showcase .ks-products');
      if (!list || list.parentElement.querySelector('.k3-tb')) return;
      var items = $$('.ks-product', list);
      if (!items.length) return;
      var cats = [], count = {};
      items.forEach(function (a) {
        var c = txt(a.querySelector('.ks-meta span:nth-child(2)')) || '';
        a.setAttribute('data-k3-cat', c);
        a.setAttribute('data-k3-q', norm(txt(a.querySelector('h3')) + ' ' + txt(a.querySelector('.ks-meta')) + ' ' + txt(a.querySelector('.ks-subtitle')) + ' ' + txt(a.querySelector('.ks-description')) + ' ' + txt(a.querySelector('.ks-specs'))));
        if (c && !count[c]) { cats.push(c); count[c] = 0; }
        if (c) count[c]++;
      });
      var pills = '<button type="button" class="k3-pill on" data-f="*" aria-pressed="true">Όλα <b>' + items.length + '</b></button>' + cats.map(function (c) { return '<button type="button" class="k3-pill" data-f="' + c + '" aria-pressed="false">' + c + ' <b>' + count[c] + '</b></button>'; }).join('');
      var tb = el('<div class="k3-tb" role="search"><div class="k3-pills" role="group" aria-label="Κατηγορίες">' + pills + '</div><label class="k3-search">' + I.search + '<input type="search" placeholder="Αναζήτηση εργαλείου…" aria-label="Αναζήτηση προϊόντων" autocomplete="off"></label><span class="k3-count" aria-live="polite"><b>' + items.length + '</b> προϊόντα</span></div>');
      var empty = el('<p class="k3-empty" hidden>Δεν βρέθηκε εργαλείο με αυτά τα κριτήρια. <a href="/contact-us">Ρώτησέ μας</a> και θα σε βοηθήσουμε.</p>');
      list.parentElement.insertBefore(tb, list);
      list.parentElement.insertBefore(empty, list);
      var f = '*', q = '', input = tb.querySelector('input');
      function apply() {
        var n = 0, qq = norm(q).trim();
        items.forEach(function (a) {
          var ok = (f === '*' || a.getAttribute('data-k3-cat') === f) && (!qq || qq.split(/\s+/).every(function (w) { return a.getAttribute('data-k3-q').indexOf(w) > -1; }));
          a.classList.toggle('k3-off', !ok); if (ok) n++;
        });
        tb.querySelector('.k3-count b').textContent = n;
        tb.querySelector('.k3-count').lastChild.textContent = n === 1 ? ' προϊόν' : ' προϊόντα';
        empty.hidden = n > 0;
      }
      tb.addEventListener('click', function (e) {
        var b = e.target.closest('.k3-pill'); if (!b) return;
        f = b.getAttribute('data-f');
        $$('.k3-pill', tb).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        apply();
      });
      input.addEventListener('input', function () { q = input.value; apply(); });
      // task-nav quick jumps also set the matching pill
      $$('#kimder-showcase .ks-task-nav a').forEach(function (a) {
        a.addEventListener('click', function () { var s = txt(a.querySelector('strong')); var b = tb.querySelector('.k3-pill[data-f="' + s + '"]'); if (f !== '*' && b) b.click(); });
      });
    });

    /* ---- reveal ---- */
    var RV = ['.k3-card', '.k3-badge', '.k3-chips li', '#faq-jMtTnnBxD0 .hl-faq-child', '#map-zziFcFUgjY', '#image-zgw_QFGUEs', '#col-JV86KeZ3dD', '#col-uSDkXH-smA', '#col-lBXFEz5fer', '#col-VTeRgsU8g-',
      '#section-ADtSZ92byh .photo-video-gallery-grid-item', '#section-hi5UVYb368 .c-heading', '#section-hi5UVYb368 .c-paragraph', '#section-hi5UVYb368 .c-button', '.k3-tb', '#section-XaYU6EW7oT .c-column'].join(',');
    var io = null;
    if (!REDUCED && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('k3-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      root.classList.add('k3-js');
    }
    var reveal = safe(function () {
      if (!io) return;
      var vh = window.innerHeight || root.clientHeight;
      $$(RV).forEach(function (n) {
        if (n.hasAttribute('data-k3-rv') || n.classList.contains('kd-reveal')) return;
        n.setAttribute('data-k3-rv', '');
        if (n.getBoundingClientRect().top < vh * 0.9) return;
        var i = n.parentElement ? Array.prototype.indexOf.call(n.parentElement.children, n) : 0;
        n.style.setProperty('--d', (i % 4) * 80 + 'ms');
        n.classList.add('k3-rv'); io.observe(n);
      });
    });

    /* ---- tilt + magnetic (desktop) ---- */
    var TILT = '.k3-card,#col-JV86KeZ3dD,#col-uSDkXH-smA,#col-lBXFEz5fer,#col-VTeRgsU8g-,#kimder-showcase .ks-product';
    var MAG = '.k3-btn,.k3-act,#kimder-showcase .ks-cta,#preview-container .c-button a,#form-HNd8FF18kv .form-builder--btn-submit button';
    function initPointer() {
      if (!FINE || REDUCED) return;
      var cur = null, mag = null, raf = 0, px = 0, py = 0;
      function frame() {
        raf = 0;
        if (cur) {
          var r = cur.getBoundingClientRect();
          if (r.width && r.height) {
            var x = (px - r.left) / r.width - 0.5, y = (py - r.top) / r.height - 0.5, m = cur.classList.contains('ks-product') ? 2.2 : 7;
            cur.style.setProperty('--rx', (-y * m).toFixed(2) + 'deg'); cur.style.setProperty('--ry', (x * m).toFixed(2) + 'deg');
          }
        }
        if (mag) {
          var b = mag.getBoundingClientRect();
          var dx = Math.max(-6, Math.min(6, (px - b.left - b.width / 2) * 0.18)), dy = Math.max(-5, Math.min(5, (py - b.top - b.height / 2) * 0.3));
          mag.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
        }
      }
      doc.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        px = e.clientX; py = e.clientY;
        var t = e.target.closest ? e.target.closest(TILT) : null;
        if (t !== cur) { if (cur) { cur.style.setProperty('--rx', '0deg'); cur.style.setProperty('--ry', '0deg'); } cur = t; }
        var m = e.target.closest ? e.target.closest(MAG) : null;
        if (m !== mag) { if (mag) mag.style.translate = ''; mag = m; if (m) m.classList.add('k3-mag'); }
        if (!raf) raf = requestAnimationFrame(frame);
      }, { passive: true });
      doc.addEventListener('pointerleave', function () { if (cur) { cur.style.setProperty('--rx', '0deg'); cur.style.setProperty('--ry', '0deg'); cur = null; } if (mag) { mag.style.translate = ''; mag = null; } });
    }

    /* ---- progress bar + glass header ---- */
    var bar = null, navbar = null, navWrap = null, scrolled = false, ticking = false;
    var setupNav = safe(function () {
      if (navbar && navbar.isConnected) return;
      navWrap = $('#preview-container .c-nav-menu-v2');
      navbar = navWrap && navWrap.querySelector(':scope > div.relative, :scope > div');
      if (!navbar) return;
      navbar.classList.add('k3-navbar');
      var sec = navWrap.closest('.c-section, [id^="section-"]'); if (sec) sec.classList.add('k3-navsec');
    });
    function onScroll() {
      ticking = false;
      var h = root.scrollHeight - root.clientHeight, y = window.pageYOffset || root.scrollTop;
      if (bar) bar.style.setProperty('--k3p', h > 0 ? Math.min(1, y / h).toFixed(4) : 0);
      if (!navbar || !navWrap) return;
      var on = y > Math.max(160, (scrolled ? 0 : navWrap.getBoundingClientRect().bottom + y) + 40);
      if (on !== scrolled) {
        if (on) navWrap.style.minHeight = navWrap.offsetHeight + 'px'; else navWrap.style.minHeight = '';
        scrolled = on; root.classList.toggle('k3-scrolled', on);
      }
    }
    function initScroll() {
      if (!$('#k3-progress')) { bar = el('<div id="k3-progress" aria-hidden="true"></div>'); doc.body.appendChild(bar); }
      setupNav();
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
      window.addEventListener('resize', function () { if (navWrap && !scrolled) navWrap.style.minHeight = ''; onScroll(); }, { passive: true });
      onScroll();
    }

    /* ---- small Greek fixes inside forms ---- */
    var FIX = { 'Bot protection': 'Επαλήθευση ασφαλείας', 'Please complete the challenge and try again.': 'Ολοκλήρωσε την επαλήθευση και δοκίμασε ξανά.',
      "Tumbleweeds are cool, but this cart is looking for more exciting items. Grab your shopping list and let’s roll!": 'Το καλάθι σου περιμένει τα πρώτα σου εργαλεία. Ρίξε μια ματιά στα προϊόντα μας!',
      "Tumbleweeds are cool, but this cart is looking for more exciting items. Grab your shopping list and let's roll!": 'Το καλάθι σου περιμένει τα πρώτα σου εργαλεία. Ρίξε μια ματιά στα προϊόντα μας!' };
    var fixText = safe(function () {
      var rootEl = $('#preview-container'); if (!rootEl) return;
      var w = doc.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) { var k = n.nodeValue.trim(); if (k.length > 8 && FIX[k]) n.nodeValue = n.nodeValue.replace(k, FIX[k]); }
    });

    var DOODLE = /6983b4ad7732b5fb723c6aff|6983d3ed1dfc020ba06444b2/;
    var tidyUI = safe(function () {
      $$('#preview-container .fullSection > .bg').forEach(function (b) {
        var s = b.parentElement; if (s.classList.contains('k3-nodoodle')) return;
        if (DOODLE.test(getComputedStyle(b).backgroundImage)) s.classList.add('k3-nodoodle');
      });
      var h = $('#heading-3pE2RQcQPF h1, #heading-3pE2RQcQPF h2, #heading-3pE2RQcQPF h3');
      if (h && !h.querySelector('.k3-emoji')) {
        var w = doc.createTreeWalker(h, NodeFilter.SHOW_TEXT, null), n;
        while ((n = w.nextNode())) {
          var m = n.nodeValue.match(/^\s*(\uD83D\uDD28)\s*/);
          if (m) { var sp = doc.createElement('span'); sp.className = 'k3-emoji'; sp.setAttribute('aria-hidden', 'true'); sp.setAttribute('data-kd-injected', 'v3'); sp.textContent = m[1]; n.nodeValue = n.nodeValue.slice(m[0].length); h.insertBefore(sp, h.firstChild); break; }
        }
      }
      if (!$('#k3-progress')) { bar = el('<div id="k3-progress" aria-hidden="true"></div>'); doc.body.appendChild(bar); onScroll(); }
    });

    /* ---- header: active link, fixed hrefs, login icon -> /account ---- */
    var NAVKEY = /^\/about-us/.test(path) ? 'about-us' : /^\/contact-us/.test(path) ? 'contact-us' : /^\/(products-list|product-details)/.test(path) ? 'products-list' : '';
    var navTidy = safe(function () {
      $$('#preview-container .k3-navbar a[href*="/store/account/login"],#preview-container .k3-navbar a.k3-acc').forEach(function (a) {
        if (a.getAttribute('href') !== '/account') { a.setAttribute('href', '/account'); a.removeAttribute('target'); a.removeAttribute('rel'); }
        a.classList.add('k3-acc');
        if (!a.querySelector('svg') && a.textContent !== 'Ο λογαριασμός μου') a.textContent = 'Ο λογαριασμός μου';
        if (a.getAttribute('aria-label') !== 'Ο λογαριασμός μου') a.setAttribute('aria-label', 'Ο λογαριασμός μου');
      });
      $$('#preview-container .k3-navbar .menu-item > a:not(.k3-acc)').forEach(function (a) {
        var h = a.getAttribute('href') || '', li = a.parentElement;
        if (h.charAt(0) === '#') { a.setAttribute('href', '/products-list'); h = '/products-list'; }
        var on = !!NAVKEY && h.indexOf(NAVKEY) > -1;
        if (li.classList.contains('k3-on') !== on) li.classList.toggle('k3-on', on);
        if (on) { if (a.getAttribute('aria-current') !== 'page') a.setAttribute('aria-current', 'page'); } else if (a.hasAttribute('aria-current')) a.removeAttribute('aria-current');
      });
    });
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="/store/account/login"],a.k3-acc');
      if (!a || a.closest('#kim-account')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) window.open('/account', '_blank'); else location.assign('/account');
    }, true);

    /* ---- /account: styled customer login inside a same-origin iframe ---- */
    var ACC_CSS = "html,body,#app,.hl-wrapper-container,.container{background:transparent!important;min-height:0!important;height:auto!important;margin:0!important;padding-left:0!important;padding-right:0!important}body{font-family:Manrope,Inter,system-ui,sans-serif!important;color:#eae5da!important}.max-w-96{max-width:100%!important;width:100%}.max-w-96>h1,.max-w-96>h1+div{display:none!important}h1,h2,h3,h4,.text-black,.text-gray-900,.text-gray-800,.n-form-item-label{color:#fff6e3!important}.text-gray-400,.text-gray-500,.text-gray-600,.text-gray-700{color:#d8d2c4!important}.bg-white,.bg-gray-50,.bg-gray-100{background:rgba(255,246,227,.05)!important}.border,.border-gray-200,.border-gray-300,.border-b,.border-t{border-color:rgba(255,246,227,.14)!important}.n-input{--n-height:48px!important;background:rgba(255,246,227,.06)!important;border-radius:12px!important}.n-input .n-input__border,.n-input .n-input__state-border{border-radius:12px!important}.n-input .n-input__border{border:1px solid rgba(255,178,29,.3)!important}.n-input__input-el,.n-input__textarea-el{color:#fff6e3!important;caret-color:#ffb21d!important}.n-input__placeholder,.n-input__placeholder span{color:rgba(234,229,218,.55)!important}.n-input:hover .n-input__state-border,.n-input--focus .n-input__state-border{border:1px solid #ffb21d!important;box-shadow:0 0 0 3px rgba(255,178,29,.2)!important}.n-button--primary-type{background:#ffb21d!important;color:#20221f!important;border-radius:12px!important;height:48px!important;font-size:15px!important;font-weight:800!important;box-shadow:0 12px 26px -14px rgba(255,178,29,.8)}.n-button--primary-type:hover{background:#ffc24d!important}.n-button--primary-type :is(.n-button__border,.n-button__state-border){display:none!important}.n-button:not(.n-button--primary-type){background:rgba(255,246,227,.08)!important;color:#eae5da!important;border-radius:12px!important}#login-submit-button .n-button__content{font-size:0!important}#login-submit-button .n-button__content::after{content:\"Σύνδεση\";font-size:15px}a{color:#ffb21d!important}a:hover{color:#ffd06a!important}table,.n-data-table,.n-data-table-wrapper{background:transparent!important;color:#eae5da!important}.n-data-table .n-data-table-th{background:rgba(255,178,29,.1)!important;color:#ffd88a!important}.n-data-table .n-data-table-td{background:transparent!important;color:#eae5da!important}th,td,.n-data-table-th,.n-data-table-td{border-color:rgba(255,246,227,.12)!important}.n-card,.n-dropdown-menu,.n-popover,.n-modal,.n-notification{background:#20221f!important;color:#eae5da!important;border:1px solid rgba(255,178,29,.28)!important;border-radius:14px!important}.n-notification-main__header,.n-notification-main__description,.n-base-close{color:#eae5da!important}.n-notification-container{position:static!important;width:auto!important;margin:14px 0 0!important;padding:0!important;transform:none!important}.n-notification{width:100%!important;max-width:none!important;margin:0!important}.n-tag{background:rgba(255,178,29,.14)!important;color:#ffd88a!important;border-radius:99px!important}";
    var buildAccount = safe(function () {
      var host = $('#kim-account'); if (!host || host.getAttribute('data-k3a')) return;
      host.setAttribute('data-k3a', '1'); root.classList.add('k3-acct');
      host.innerHTML = '<p class="k3-acc-eb">Kimder E-Shop</p><h1 class="k3-acc-h">Ο λογαριασμός <em>μου</em></h1><p class="k3-acc-s">Συνδέσου με το email της παραγγελίας σου για να δεις τις παραγγελίες σου.</p><div class="k3-acc-card"><iframe title="Σύνδεση λογαριασμού" src="/products-list/store/account/login"></iframe></div>';
      var f = $('iframe', host), mo = null, ro = null;
      function sync() {
        try {
          var d = f.contentDocument; if (!d || !d.body || !d.head) return;
          if (!d.getElementById('k3a-css')) {
            var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&family=Roboto+Condensed:wght@700&display=swap'; d.head.appendChild(l);
            var s = d.createElement('style'); s.id = 'k3a-css'; s.textContent = ACC_CSS; d.head.appendChild(s);
          }
          f.style.height = Math.max(220, Math.ceil(d.body.getBoundingClientRect().height) + 8) + 'px';
        } catch (e) {}
      }
      f.addEventListener('load', function () {
        sync();
        try {
          var d = f.contentDocument;
          if (mo) mo.disconnect(); if (ro) ro.disconnect();
          mo = new MutationObserver(sync); mo.observe(d.documentElement, { childList: true, subtree: true });
          if (window.ResizeObserver) { ro = new ResizeObserver(sync); ro.observe(d.body); }
        } catch (e) {}
        setTimeout(sync, 400); setTimeout(sync, 1500);
      });
      window.addEventListener('resize', sync, { passive: true });
    });
    var ensure = safe(function () {
      if (PAGE === 'contact') buildContact();
      else if (PAGE === 'about') buildAbout();
      else if (PAGE === 'products') buildCatalog();
      fixText();
      tidyUI();
      setupNav();
      navTidy();
      buildAccount();
      reveal();
    });

    var boot = safe(function () {
      ensure();
      initScroll();
      initPointer();
      var t = 0;
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var a = ms[i].addedNodes;
          for (var j = 0; j < a.length; j++) {
            var n = a[j];
            if (n.nodeType === 1 && !(n.getAttribute('data-kd-injected')) && n.id !== 'k3-toast') { if (!t) t = setTimeout(function () { t = 0; ensure(); }, 160); return; }
          }
        }
      }).observe(doc.body, { childList: true, subtree: true });
      setTimeout(ensure, 900); setTimeout(ensure, 2500);
    });
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
  })();
} catch (e) { setTimeout(function () { throw e; }); }
