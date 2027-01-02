/* Mir Financial: site search (header button or the / key) and the mobile menu. */
(function () {
  'use strict';
  var IDX = window.MIR_INDEX || { items: [], menu: { en: [], fa: [] } };
  function L() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var S = {
    en: { ph: 'Search services, tools and guides', close: 'Close', none: 'No matches. Ask our assistant instead:', all: 'Browse all 16 services and prices', ask: 'Ask “{q}”', types: { svc: 'Service', tool: 'Free tool', guide: 'Guide', page: 'Page' }, popular: 'Popular', menu: 'Menu', book: 'Book a free review', hint: 'Press Esc to close' },
    fa: { ph: 'جستجوی خدمات، ابزارها و راهنماها', close: 'بستن', none: 'موردی پیدا نشد. از دستیار بپرسید:', all: 'دیدن همه ۱۶ خدمت و قیمت‌ها', ask: 'پرسیدن «{q}»', types: { svc: 'خدمت', tool: 'ابزار رایگان', guide: 'راهنما', page: 'صفحه' }, popular: 'پرطرفدار', menu: 'منو', book: 'رزرو بررسی رایگان', hint: 'برای بستن Esc را بزنید' }
  };
  var css = '.mx-ov{position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,.45);backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-start;padding:10vh 16px 16px;font-family:Outfit,Vazirmatn,system-ui,sans-serif}' +
    'html[lang=fa] .mx-ov{font-family:Vazirmatn,Outfit,system-ui,sans-serif}.mx-ov *{font-family:inherit;box-sizing:border-box}' +
    '.mx-box{width:min(640px,100%);max-height:78vh;background:#fff;border-radius:24px;box-shadow:0 40px 100px rgba(15,23,42,.35);display:flex;flex-direction:column;overflow:hidden}' +
    '.mx-in{border:0;border-bottom:1px solid #E9EDF3;font-size:18px;padding:20px 22px;outline:none;color:#0F172A;width:100%}' +
    '.mx-res{overflow:auto;padding:8px}.mx-it{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;text-decoration:none;color:#0F172A}.mx-it:hover,.mx-it[aria-selected=true]{background:#F3F5F9}' +
    '.mx-tag{flex:0 0 auto;font-size:11px;font-weight:600;border-radius:999px;padding:3px 8px;margin-top:3px}.mx-t{font-size:16px;font-weight:500}.mx-s{font-size:14px;color:#526077;line-height:1.4;margin-top:2px}' +
    '.mx-foot{display:flex;justify-content:space-between;gap:10px;padding:10px 16px;border-top:1px solid #E9EDF3;font-size:12px;color:#526077}' +
    '.mx-ask{font-size:15px;font-weight:500;border:0;cursor:pointer;background:#1F5BE0;color:#fff;padding:12px 16px;border-radius:12px;margin:6px 14px 14px}' +
    '.mx-dr{position:fixed;inset:0;z-index:10000;background:#F3F5F9;overflow:auto;padding:18px 20px 100px;font-family:Outfit,Vazirmatn,system-ui,sans-serif}html[lang=fa] .mx-dr{font-family:Vazirmatn,Outfit,system-ui,sans-serif}.mx-dr *{font-family:inherit}' +
    '.mx-dr a.l{display:block;background:#fff;border-radius:18px;padding:16px 18px;margin-top:8px;text-decoration:none;color:#0F172A}.mx-dr a.l b{display:block;font-size:18px;font-weight:500}.mx-dr a.l span{display:block;font-size:14px;color:#526077;margin-top:2px}' +
    '.mx-x{width:44px;height:44px;border:0;border-radius:13px;background:#0F172A;color:#fff;font-size:22px;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var ov = null, sel = 0, lastFocus = null;
  function norm(s) { return String(s || '').toLowerCase().replace(/[\u200c]/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک'); }
  var TC = { svc: ['#E6EEFF', '#1F5BE0'], tool: ['#E2F3EE', '#0F7A68'], guide: ['#FFF1DC', '#8A5A00'], page: ['#EEF1F6', '#344054'] };
  var STOPW = ' the a an and or of to in for on is are do does did i im my me we our you your can could what how when where which who with at it its be if this that should have has from much many get need about any there will would am was not no some just tax taxes ' +
    ' من ما به از که را رو در با و یا چی چه چطور چطوری کنم کنیم کنید می میشه میشود می‌شود است هست هستم باید برای یه یک این اون آن داره دارم دارید هم تا کی کجا ';
  function toks(q) { return norm(q).replace(/[?؟!.,،:;()"“”'’]/g, ' ').split(/\s+/).filter(function (w) { return w && STOPW.indexOf(' ' + w + ' ') < 0; }); }
  function has(hay, w) { if (hay.indexOf(w) >= 0) return true; if (w.length >= 5 && /^[a-z]+$/.test(w)) { var st = w.replace(/(ing|ers|er|es|s|ed)$/, ''); return st.length >= 4 && hay.indexOf(st) >= 0; } return false; }
  var TYW = { svc: 0.6, tool: 0.3, guide: 0.2, page: 0 };
  function results(q) {
    var lg = L(), w = toks(q), nq = norm(q).trim();
    if (!nq) return IDX.items.filter(function (it) { return it.pop; }).sort(function (a, b) { return b.pop - a.pop; }).slice(0, 9);
    if (!w.length) w = nq.split(/\s+/);
    var out = IDX.items.map(function (it) {
      var title = norm(it[lg][0] + ' ' + it[lg === 'fa' ? 'en' : 'fa'][0]), syn = norm(it.syn || ''), hay = norm(it.k + ' ' + (it.syn || '')), sc = 0, hit = 0;
      w.forEach(function (x) { var m = 0; if (has(title, x)) m = 3; else if (has(syn, x)) m = 2.5; else if (has(hay, x)) m = 1; if (m) { hit++; sc += m; } });
      if (!hit) return null;
      if (syn && nq.length > 3 && syn.split(' | ').some(function (s) { return s.length > 3 && nq.indexOf(s) >= 0; })) sc += 4;
      return { it: it, hit: hit, sc: sc + TYW[it.ty] + (it.pop || 0) * 0.05 };
    }).filter(Boolean).sort(function (a, b) { return (b.hit - a.hit) || (b.sc - a.sc); });
    return out.slice(0, 9).map(function (x) { return x.it; });
  }
  function draw() {
    var t = S[L()], q = ov.querySelector('.mx-in').value, list = results(q), lg = L(), box = ov.querySelector('.mx-res');
    sel = 0;
    clearTimeout(draw.t); if (q.trim().length > 2 && window.MIR_TRACK) { var nn = !list.length, qq = q.trim(); draw.t = setTimeout(function () { MIR_TRACK.ev('search', nn ? { q: qq, none: 1 } : { q: qq }); }, 1500); }
    if (!list.length) { box.innerHTML = '<div style="padding:14px 14px 0;font-size:15px;color:#526077">' + esc(t.none) + '</div><button type="button" class="mx-ask" data-mx-ask="1">' + esc(t.ask.replace('{q}', q.trim())) + '</button><a class="mx-it" href="services.html" style="margin:0 6px 8px"><span class="mx-tag" style="background:#EEF1F6;color:#344054">' + esc(t.types.page) + '</span><span><span class="mx-t">' + esc(t.all) + '</span></span></a>'; return; }
    box.innerHTML = (q.trim() ? '' : '<div style="padding:8px 14px 2px;font-size:12px;color:#526077">' + esc(t.popular) + '</div>') + list.map(function (it, i) {
      return '<a class="mx-it" role="option" aria-selected="' + (i === 0) + '" href="' + esc(it.h) + '"><span class="mx-tag" style="background:' + TC[it.ty][0] + ';color:' + TC[it.ty][1] + '">' + esc(t.types[it.ty]) + '</span><span><div class="mx-t">' + esc(it[lg][0]) + '</div><div class="mx-s">' + esc(it[lg][1]) + '</div></span></a>';
    }).join('');
  }
  function openSearch() {
    if (ov) return; lastFocus = document.activeElement;
    var t = S[L()];
    ov = document.createElement('div'); ov.className = 'mx-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t.ph);
    ov.innerHTML = '<div class="mx-box"><input class="mx-in" type="search" role="combobox" aria-expanded="true" aria-controls="mx-list" placeholder="' + esc(t.ph) + '" autocomplete="off"><div class="mx-res" id="mx-list" role="listbox"></div><div class="mx-foot"><span>' + esc(t.hint) + '</span><button type="button" data-mx-close="1" style="border:0;background:none;color:#1F5BE0;cursor:pointer;font-size:13px">' + esc(t.close) + '</button></div></div>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('.mx-in');
    inp.addEventListener('input', draw);
    inp.addEventListener('keydown', function (e) {
      var opts = ov.querySelectorAll('.mx-it');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!opts.length) return; opts[sel].setAttribute('aria-selected', 'false'); sel = (sel + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length; opts[sel].setAttribute('aria-selected', 'true'); opts[sel].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter') { e.preventDefault(); if (opts.length) location.href = opts[sel].getAttribute('href'); else askIt(); }
    });
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-mx-close]')) closeSearch(); if (e.target.closest('[data-mx-ask]')) askIt(); if (e.target.closest('.mx-it')) closeSearch(); });
    draw(); inp.focus();
  }
  function askIt() { var q = ov.querySelector('.mx-in').value.trim(); closeSearch(); if (window.MIR && window.MIR.ask) window.MIR.ask(q); }
  function closeSearch() { if (!ov) return; ov.remove(); ov = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  var dr = null;
  function openMenu() {
    if (dr) return; lastFocus = document.activeElement;
    var t = S[L()], lg = L();
    dr = document.createElement('div'); dr.className = 'mx-dr'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-label', t.menu);
    dr.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:24px;font-weight:600;direction:ltr">mir<span style="color:#1F5BE0">.</span></span><span style="display:flex;gap:8px"><button type="button" class="mx-x" data-mx-s="1" aria-label="' + esc(t.ph) + '" style="background:#fff;color:#0F172A">⌕</button><button type="button" class="mx-x" data-mx-x="1" aria-label="' + esc(t.close) + '">×</button></span></div>' +
      IDX.menu[lg].map(function (m) { return '<a class="l" href="' + esc(m.h) + '"><b>' + esc(m.t) + '</b>' + (m.s ? '<span>' + esc(m.s) + '</span>' : '') + '</a>'; }).join('') +
      '<a class="l" href="client.html"><b>' + (lg === 'fa' ? 'ورود مشتریان' : 'Client log in') + '</b><span>' + (lg === 'fa' ? 'مدارک، پیام‌ها و سال‌های مالیاتی شما' : 'Your documents, messages and tax years') + '</span></a>' +
      '<a class="l" href="https://portal.mirfinancialservices.com/checkout.html"><b>' + (lg === 'fa' ? 'شروع آنلاین و پرداخت' : 'Start online and pay') + '</b><span>' + (lg === 'fa' ? 'قیمت ثابت، پرداخت امن با Stripe' : 'Fixed price, secure payment by Stripe') + '</span></a>' +
      '<a class="l" href="refer.html"><b>' + (lg === 'fa' ? 'معرفی به دوستان' : 'Refer a friend') + '</b><span>' + (lg === 'fa' ? 'آن‌ها ۲۰٪ تخفیف می‌گیرند، شما هم' : 'They get 20% off, and so do you') + '</span></a>' +
      '<a class="l" href="contact.html#book" style="background:linear-gradient(135deg,#3B6CF6,#163FB0);color:#fff;text-align:center"><b>' + esc(t.book) + '</b></a>';
    document.body.appendChild(dr); document.body.style.overflow = 'hidden';
    dr.addEventListener('click', function (e) { if (e.target.closest('[data-mx-x]') || e.target.closest('a')) closeMenu(); if (e.target.closest('[data-mx-s]')) { closeMenu(); openSearch(); } });
    dr.querySelector('[data-mx-x]').focus();
  }
  function closeMenu() { if (!dr) return; dr.remove(); dr = null; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-search]')) { e.preventDefault(); openSearch(); }
    else if (e.target.closest('[data-menu]')) { e.preventDefault(); openMenu(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSearch(); closeMenu(); }
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === '/' && !ov && tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !e.target.isContentEditable) { e.preventDefault(); openSearch(); }
  });
})();
/* Skip link: jump past the header to the page's first content block. */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-skip]'); if (!a) return;
    e.preventDefault();
    var h = document.querySelector('#app header'), m = h ? h.nextElementSibling : document.querySelector('#app section');
    while (m && m.offsetHeight === 0) m = m.nextElementSibling;
    if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); m.scrollIntoView(); }
  });
})();
