/* Mir Financial: Google Tag Manager with consent, and the events it reports.
   - Nothing loads until MIR_CONFIG.gtmId is set (config.js).
   - Google Analytics stays off until the visitor chooses "Allow" (Consent Mode v2, all denied by default).
   - Events never include names, emails, phone numbers or what people type into forms or the chat.
   - Not loaded on the client portal or the staff portal. */
(function () {
  var W = window, D = document;
  var PATH = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (/^(client|portal|reports|test-pay)\.html$/.test(PATH)) return;
  var CFG = W.MIR_CONFIG || {};
  var GTM = (CFG.gtmId || '').trim();
  var KEY = 'mirAnalyticsConsent', YEAR = 365 * 24 * 3600 * 1000;

  W.dataLayer = W.dataLayer || [];
  function gtag() { W.dataLayer.push(arguments); }
  W.gtag = W.gtag || gtag;

  function lang() { var h = D.documentElement; return (h.lang || '').slice(0, 2) === 'fa' || h.dir === 'rtl' ? 'fa' : 'en'; }
  var PARAMS = ['lang_from', 'lang_to', 'cta_type', 'cta_location', 'link_text', 'link_url', 'filter_type', 'filter_value', 'video_id', 'video_title', 'content_type', 'item_id',
    'search_term', 'search_location', 'tool_id', 'calc_count', 'form_type', 'marketing_opt_in', 'engaged_seconds', 'consent_analytics'];
  function push(ev, p) { var o = { event: ev }; PARAMS.forEach(function (k) { o[k] = undefined; });
    for (var k in p) if (p[k] !== undefined && p[k] !== '') o[k] = p[k]; o.page_lang = lang(); W.dataLayer.push(o); }
  function clean(s, n) { // never send emails, phone or SIN-like numbers
    s = String(s || '').replace(/\s+/g, ' ').trim();
    s = s.replace(/[^\s@]+@[^\s@]+/g, '[email]').replace(/(\+?\d[\d\s().-]{5,}\d)/g, '[number]');
    return s.slice(0, n || 100);
  }
  function stored() { try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && Date.now() - c.at < YEAR ? c.v : ''; } catch (e) { return ''; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ v: v, at: Date.now() })); } catch (e) {} }

  /* ---------- page context, read by every tag ---------- */
  function ctx() {
    var m, c = { page_type: 'other', content_id: undefined, content_category: undefined };
    if (PATH === 'index.html' || PATH === '') c.page_type = 'home';
    else if ((m = PATH.match(/^service-(.+)\.html$/))) { c.page_type = 'service'; c.content_id = m[1]; }
    else if ((m = PATH.match(/^guide-(.+)\.html$/))) {
      c.page_type = 'guide'; c.content_id = m[1];
      try { var cards = (W.MIR_GDATA && W.MIR_GDATA.cards && W.MIR_GDATA.cards.en) || [];
        cards.forEach(function (x) { if (x.href === PATH) c.content_category = x.cid; }); } catch (e) {}
    }
    else if ((m = PATH.match(/^video-(.+)\.html$/))) { c.page_type = 'video'; c.content_id = m[1]; c.content_category = 'quickbooks_course'; }
    else if ((m = PATH.match(/^tool-(.+)\.html$/))) { c.page_type = 'tool'; c.content_id = m[1]; }
    else {
      var map = { 'guides.html': 'guides_hub', 'guide.html': 'guide', 'tools.html': 'tools_hub', 'services.html': 'services_hub', 'individuals.html': 'audience_hub',
        'business.html': 'audience_hub', 'fix-my-taxes.html': 'audience_hub', 'contact.html': 'contact', 'about.html': 'about', 'checkout.html': 'checkout',
        'pay.html': 'checkout', 'refer.html': 'referral', 'privacy.html': 'legal' };
      c.page_type = map[PATH] || (/\/ig\/?$/.test(location.pathname) || /\/ig\//.test(location.pathname) ? 'instagram_landing' : 'other');
    }
    c.content_group = c.page_type;
    c.page_lang = lang();
    return c;
  }
  var CTX = ctx();
  W.dataLayer.push(CTX);

  /* ---------- consent ---------- */
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', functionality_storage: 'granted', security_storage: 'granted', wait_for_update: 500 });
  var choice = stored();
  if (choice === 'granted') gtag('consent', 'update', { analytics_storage: 'granted' });

  function loadGTM() {
    if (!GTM || W.__mirGtm) return; W.__mirGtm = 1;
    W.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = D.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM);
    D.head.appendChild(s);
  }

  var T = {
    en: { t: 'Help us improve this site?', p: 'With your OK, we use Google Analytics cookies to see which pages, guides and tools are useful. No names or emails, and no ads.', y: 'Allow', n: 'No thanks', more: 'Privacy' },
    fa: { t: 'به بهتر شدن این سایت کمک می‌کنید؟', p: 'با اجازه شما از کوکی‌های Google Analytics استفاده می‌کنیم تا ببینیم کدام صفحه‌ها، راهنماها و ابزارها مفیدند. بدون نام یا ایمیل و بدون تبلیغات.', y: 'اجازه می‌دهم', n: 'نه، ممنون', more: 'حریم خصوصی' }
  };
  var bar;
  function banner() {
    if (!GTM || bar) return;
    var css = D.createElement('style');
    css.textContent = '.mck{position:fixed;inset-inline-start:16px;bottom:16px;z-index:10001;max-width:440px;width:calc(100% - 32px);box-sizing:border-box;background:#fff;color:#0F172A;border-radius:20px;padding:18px 18px 16px;box-shadow:0 12px 40px rgba(15,23,42,.18);font-family:Outfit,Vazirmatn,system-ui,sans-serif}' +
      'html[lang=fa] .mck{font-family:Vazirmatn,Outfit,system-ui,sans-serif}.mck b{display:block;font-size:17px;font-weight:600}.mck p{margin:6px 0 0;font-size:14px;line-height:1.55;color:#344054}' +
      '.mck .r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.mck button{font:inherit;font-size:15px;font-weight:500;border-radius:12px;min-height:44px;padding:10px 16px;cursor:pointer;border:1px solid #CFD7E3;background:#fff;color:#0F172A}' +
      '.mck button.y{background:#1F5BE0;border-color:#1F5BE0;color:#fff}.mck a{font-size:14px;color:#526077;margin-inline-start:auto}@media(max-width:600px){.mck{bottom:84px}}';
    D.head.appendChild(css);
    bar = D.createElement('div'); bar.className = 'mck'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-live', 'polite');
    draw(); D.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.className === 'y' ? 'granted' : 'denied'; save(v);
      gtag('consent', 'update', { analytics_storage: v });
      push('consent_choice', { consent_analytics: v });
      bar.remove(); bar = null;
    });
  }
  function draw() { if (!bar) return; var t = T[lang()]; bar.setAttribute('aria-label', t.t);
    bar.innerHTML = '<b>' + t.t + '</b><p>' + t.p + '</p><div class="r"><button type="button" class="y">' + t.y + '</button><button type="button" class="n">' + t.n + '</button><a href="privacy.html#cookies">' + t.more + '</a></div>'; }

  /* ---------- events ---------- */
  function linkType(href) {
    if (/^tel:/i.test(href)) return 'phone';
    if (/^mailto:/i.test(href)) return 'email';
    if (/wa\.me|whatsapp\.com/i.test(href)) return 'whatsapp';
    if (/contact\.html#book|calendar\.google|appointments/i.test(href)) return 'book_review';
    if (/checkout\.html|pay\.html/i.test(href)) return 'start_online';
    if (/client\.html/i.test(href)) return 'portal_login';
    if (/refer\.html/i.test(href)) return 'referral';
    if (/linkedin\.com|facebook\.com|instagram\.com|alignable\.com/i.test(href)) return 'social';
    if (/youtube\.com\/@|youtube\.com\/channel/i.test(href)) return 'youtube_channel';
    if (/youtube\.com\/watch|youtu\.be/i.test(href)) return 'youtube_video';
    if (/maps\.app\.goo\.gl|google\.[a-z.]+\/maps/i.test(href)) return 'map';
    if (/g\.page|search\.google\.com\/local\/writereview|google\.com\/search.*review/i.test(href)) return 'google_reviews';
    return '';
  }
  function contentLink(href) {
    var m = href.match(/(service|guide|tool|video)-([a-z0-9-]+)\.html/i);
    return m ? { content_type: m[1].toLowerCase(), item_id: m[2] } : null;
  }
  function where(el) {
    if (el.closest('header')) return 'header';
    if (el.closest('footer')) return 'footer';
    if (el.closest('.mx-dr')) return 'mobile_menu';
    if (el.closest('.mira-dock,.mira-panel')) return 'assistant';
    if (el.closest('aside')) return 'sidebar';
    var sec = el.closest('section[id]'); if (sec) return sec.id;
    return 'body';
  }
  D.addEventListener('click', function (e) {
    var el = e.target; if (!el || !el.closest) return;
    // language switch (header buttons with lang=)
    var lb = el.closest('button[lang]');
    if (lb && lb.closest('header, .mx-dr')) { var to = lb.getAttribute('lang') === 'fa' ? 'fa' : 'en'; if (to !== lang()) push('language_switch', { lang_from: lang(), lang_to: to }); return; }
    if (el.closest('[data-chat], .mira-dock button')) { push('assistant_open', { cta_location: where(el) }); }
    if (el.closest('[data-mx-s], button[aria-label*="earch"], button[aria-label*="جستجو"]') && el.closest('header, .mx-dr')) push('site_search_open', { cta_location: where(el) });
    var tab = el.closest('[role=tab]'); if (tab) push('filter_select', { filter_type: CTX.page_type === 'guides_hub' ? 'guide_topic' : 'tab', filter_value: clean(tab.textContent.replace(/\(.*\)/, ''), 60) });
    var chip = el.closest('a.gchip'); if (chip) push('guide_group_jump', { filter_value: clean(chip.childNodes[0] && chip.childNodes[0].textContent, 60) });
    // video play on lesson pages
    var vb = el.closest('button'); if (vb && CTX.page_type === 'video' && vb.querySelector('img[src*="ytimg.com"]')) {
      var vid = (vb.querySelector('img').src.match(/vi\/([^/]+)\//) || [])[1];
      push('video_play', { video_id: vid, video_title: clean((D.querySelector('h1') || {}).textContent, 100), content_id: CTX.content_id });
    }
    var a = el.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href') || '', type = linkType(href), txt = clean(a.textContent, 80), loc = where(a);
    if (type) { push('cta_click', { cta_type: type, link_text: txt, link_url: type === 'phone' || type === 'email' ? undefined : href.slice(0, 200), cta_location: loc }); return; }
    var cl = contentLink(href);
    if (cl) { push('select_content', { content_type: cl.content_type, item_id: cl.item_id, link_text: txt, cta_location: loc }); return; }
    if (loc === 'header' || loc === 'mobile_menu') push('nav_click', { link_text: txt, link_url: href.slice(0, 200), cta_location: loc });
  }, true);

  // searches (guides page box and the site search), sent after the visitor stops typing
  var sTimer, lastQ = '';
  D.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.matches) return;
    var isGuide = el.id === 'g-q', isSite = !!(el.closest && el.closest('.mx-ov'));
    if (isGuide || isSite) {
      clearTimeout(sTimer);
      sTimer = setTimeout(function () { var q = clean(el.value, 80); if (q.length < 2 || q === lastQ) return; lastQ = q;
        push('search', { search_term: q, search_location: isGuide ? 'guides' : 'site' }); }, 1500);
      return;
    }
    toolInput(el);
  }, true);
  D.addEventListener('change', function (e) { toolInput(e.target); }, true);

  // free tools: first use, then a "calculated" event after the visitor pauses
  var tStart = {}, tTimer = {}, tCount = {};
  function toolInput(el) {
    var box = el && el.closest && el.closest('[data-tool], [data-calc]'); if (!box || !el.matches('input, select, textarea') || el.closest('form')) return;
    var id = box.getAttribute('data-tool') || box.getAttribute('data-calc');
    if (!tStart[id]) { tStart[id] = 1; push('tool_start', { tool_id: id, cta_location: CTX.page_type }); }
    clearTimeout(tTimer[id]);
    tTimer[id] = setTimeout(function () { tCount[id] = (tCount[id] || 0) + 1; if (tCount[id] <= 20) push('tool_calculate', { tool_id: id, calc_count: tCount[id] }); }, 2000);
  }

  // forms: which form was sent, never what was in it
  D.addEventListener('submit', function (e) {
    var f = e.target; if (!f || !f.getAttribute) return;
    var type = f.hasAttribute('data-mreq-form') ? 'service_request' : f.hasAttribute('data-recs-form') ? 'tool_recommendations' :
      f.id === 'mira-gate' ? 'assistant_contact' : f.id === 'mira-ask' ? 'assistant_question' : f.querySelector('input[type=email]') ? 'newsletter' : 'form';
    var ok = f.querySelector('input[type=checkbox]');
    push(type === 'assistant_question' ? 'assistant_question' : 'generate_lead', { form_type: type, marketing_opt_in: ok ? (ok.checked ? 'yes' : 'no') : undefined, tool_id: f.closest('[data-tool], [data-calc]') ? (f.closest('[data-tool], [data-calc]').getAttribute('data-tool') || f.closest('[data-tool], [data-calc]').getAttribute('data-calc')) : undefined });
  }, true);

  // time on page, counted only while the tab is visible
  var seen = 0, last = Date.now(), marks = [15, 30, 60, 120, 300, 600], mi = 0;
  setInterval(function () {
    var now = Date.now(); if (!D.hidden) seen += now - last; last = now;
    while (mi < marks.length && seen >= marks[mi] * 1000) { push('engaged_time', { engaged_seconds: marks[mi], content_id: CTX.content_id }); mi++; }
  }, 1000);

  // reading: guides and lesson pages count as "read" at 75% scroll after 30 seconds
  var readSent = false, maxPct = 0;
  W.addEventListener('scroll', function () {
    var h = D.documentElement, p = Math.round(100 * (h.scrollTop + innerHeight) / Math.max(1, h.scrollHeight)); if (p > maxPct) maxPct = p;
    if (!readSent && (CTX.page_type === 'guide' || CTX.page_type === 'video') && maxPct >= 75 && seen >= 30000) {
      readSent = true; push('content_read', { content_type: CTX.page_type, content_id: CTX.content_id, content_category: CTX.content_category });
    }
  }, { passive: true });

  if (CTX.page_type === 'checkout') push('begin_checkout', { item_id: (location.search.match(/[?&](?:s|service)=([a-z0-9-]+)/i) || [])[1] });

  // language changes in place: update the banner and the page language for later events
  new MutationObserver(function () { if (lang() === CTX.page_lang) return; CTX.page_lang = lang(); W.dataLayer.push({ page_lang: CTX.page_lang }); draw(); }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });

  // "Cookie settings" links anywhere on the site
  D.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('[data-cookie-settings]'); if (c) { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (x) {} banner(); } });

  function start() { loadGTM(); if (!choice) banner(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
