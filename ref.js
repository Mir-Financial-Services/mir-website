/* Mir Financial: creator promo codes.
   A creator shares mirfinancialservices.com/?ref=CODE (or a visitor types the code).
   The code is checked, kept in this browser for 90 days, shown in a small banner with the
   creator's name and a plain disclosure, marked next to prices, and saved with every inquiry,
   request and payment so the creator's commission can be worked out. */
(function () {
  var CFG = window.MIR_CONFIG || {};
  var KEEP_DAYS = 90;
  function L() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fd(s) { return L() === 'fa' ? String(s).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }) : String(s); }
  function clean(c) { return String(c || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24); }
  function get() {
    try { var r = JSON.parse(localStorage.getItem('mirRef') || 'null'); if (r && r.exp > Date.now()) return r; localStorage.removeItem('mirRef'); } catch (e) {}
    return null;
  }
  function save(r) { try { localStorage.setItem('mirRef', JSON.stringify(r)); } catch (e) {} }
  var T = {
    en: { ref: 'Referred by {n}: {p}% off your first filing', refSub: 'Pay online in a few minutes', start: 'Start online', applied: 'Code {c} applied: {p}% off Mir’s fees', thanks: 'Thanks to {n}', disc: '{n} earns a commission when you become a client. It doesn’t change your price.', remove: 'Remove code', hide: 'Hide this message', badge: '−{p}% with {c}', bad: 'That code isn’t valid. Check the spelling or ask the creator for their code.', ok: '{p}% off applied', terms: 'Terms' },
    fa: { ref: 'معرفی‌شده توسط {n}: {p}٪ تخفیف برای اولین اظهارنامه', refSub: 'در چند دقیقه آنلاین پرداخت کنید', start: 'شروع آنلاین', applied: 'کد {c} فعال شد: {p}٪ تخفیف روی هزینه‌های میر', thanks: 'با تشکر از {n}', disc: '{n} وقتی مشتری شوید کمیسیون می‌گیرد. این روی قیمت شما اثری ندارد.', remove: 'حذف کد', hide: 'بستن این پیام', badge: '{p}٪ تخفیف با {c}', bad: 'این کد معتبر نیست. املای آن را بررسی کنید یا کد را از صاحب پیج بپرسید.', ok: '{p}٪ تخفیف اعمال شد', terms: 'شرایط' }
  };
  function lookup(code) {
    code = clean(code);
    if (!code) return Promise.resolve(null);
    if (CFG.affiliateEndpoint) {
      return fetch(CFG.affiliateEndpoint + '?code=' + encodeURIComponent(code)).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { return d && d.ok ? { code: d.code, name: d.name, handle: d.handle || '', pct: +d.pct || 0 } : null; }).catch(function () { return null; });
    }
    // Preview: creator codes made in the admin portal and friends' referral codes, saved in this browser.
    var PR = window.MIR_PROMO, f = PR ? PR.find(code) : null;
    if (f && !PR.problem(f, null, '')) return Promise.resolve({ code: f.code, name: f.name, handle: f.handle || '', pct: f.pct, type: f.type, cap: f.cap });
    var a = (CFG.affiliates || []).filter(function (x) { return clean(x.code) === code && x.active !== false; })[0];
    return Promise.resolve(a ? { code: clean(a.code), name: a.name, handle: a.handle || '', pct: +a.discountPct || 0 } : null);
  }
  function apply(code, src) {
    return lookup(code).then(function (a) {
      if (!a) return null;
      var old = get();
      var r = { code: a.code, name: a.name, handle: a.handle, pct: a.pct, type: a.type || 'creator', src: src || 'typed', firstSeen: (old && old.code === a.code && old.firstSeen) || new Date().toISOString(), exp: Date.now() + KEEP_DAYS * 864e5 };
      save(r); paint(); track(r, 'apply');
      return r;
    });
  }
  function clear() { try { localStorage.removeItem('mirRef'); } catch (e) {} paint(); }
  function track(r, ev) {
    if (r && window.MIR_PROMO) window.MIR_PROMO.ledger({ code: r.code, ev: r.src === 'link' ? 'click' : 'typed', page: location.pathname.split('/').pop() || 'index.html' });
    if (!CFG.affiliateEndpoint || !r) return;
    try { fetch(CFG.affiliateEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: r.code, event: ev, page: location.pathname.split('/').pop() || 'index.html' }), keepalive: true }); } catch (e) {}
  }
  var css = '.mref{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:9000;max-width:min(640px,calc(100% - 24px));background:#0B2A6B;color:#fff;border-radius:18px;padding:12px 14px 12px 16px;display:flex;gap:12px;align-items:center;box-shadow:0 18px 40px rgba(11,42,107,.35);font-family:Outfit,Vazirmatn,system-ui,sans-serif}' +
    'html[lang=fa] .mref{font-family:Vazirmatn,Outfit,system-ui,sans-serif}.mref b{font-weight:600}.mref small{display:block;color:#C8D0DD;font-size:12px;line-height:1.4;margin-top:2px}' +
    '.mref button{flex:0 0 auto;border:0;background:rgba(255,255,255,.14);color:#fff;border-radius:10px;min-width:40px;min-height:40px;font:inherit;font-size:18px;cursor:pointer}' +
    '.mref .tag{flex:0 0 auto;background:#2FBF8F;color:#062B1F;border-radius:10px;padding:6px 9px;font-weight:700;font-size:13px;letter-spacing:.02em}' +
    '@media (max-width:760px){.mref{bottom:80px;left:12px;right:12px;transform:none;max-width:none;width:auto;padding:10px 10px 10px 12px;gap:10px;border-radius:16px}.mref > div{font-size:14px;line-height:1.3}.mref small{font-size:12px}.mref small .long{display:none}.mref .tag{display:none}}' +
    'html[data-ref] [data-price]:not([data-price^="Free"]):not([data-price^="رایگان"]):not([data-price=""])::after{content:var(--ref-label);display:inline-block;margin-inline-start:8px;font-size:12px;font-weight:600;line-height:1.2;letter-spacing:0;color:#0F7A68;background:#E2F3EE;border-radius:999px;padding:3px 8px;vertical-align:middle;white-space:nowrap}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var bar = null, hidden = false;
  try { hidden = sessionStorage.getItem('mirRefHide') === '1'; } catch (e) {}
  function paint() {
    var r = get(), t = T[L()], html = document.documentElement;
    if (!r) { html.removeAttribute('data-ref'); if (bar) { bar.remove(); bar = null; } return; }
    html.setAttribute('data-ref', r.code);
    html.style.setProperty('--ref-label', '"' + t.badge.replace('{p}', fd(r.pct)).replace('{c}', r.code).replace(/"/g, '') + '"');
    if (hidden) { if (bar) { bar.remove(); bar = null; } return; }
    var who = r.handle ? '@' + r.handle.replace(/^@/, '') : r.name;
    var go = '<a href="https://portal.mirfinancialservices.com/checkout.html" style="flex:0 0 auto;background:#2FBF8F;color:#062B1F;text-decoration:none;border-radius:10px;padding:10px 12px;font-weight:600;font-size:14px;min-height:40px;display:inline-flex;align-items:center">' + esc(t.start) + '</a>';
    var inner = r.type === 'referral'
      ? '<div style="flex:1;min-width:0"><b>' + esc(t.ref.replace('{n}', String(r.name || '').split(' ')[0]).replace('{p}', fd(r.pct))) + '</b><small>' + esc(t.refSub) + ' · <a href="refer.html" style="color:#9CC3FF">' + esc(t.terms) + '</a></small></div>' + (/checkout/.test(location.pathname) ? '' : go)
      : '<span class="tag">' + esc(r.code) + '</span><div style="flex:1;min-width:0"><b>' + esc(t.applied.replace('{c}', r.code).replace('{p}', fd(r.pct))) + '</b>' +
      '<small><span class="long">' + esc(t.thanks.replace('{n}', who)) + ' · </span>' + esc(t.disc.replace('{n}', who)) + ' <a href="privacy.html#promo" style="color:#9CC3FF">' + esc(t.terms) + '</a></small></div>' + (/checkout/.test(location.pathname) ? '' : go) +
      '<button type="button" data-ref-x="1" aria-label="' + esc(t.hide) + '">×</button>';
    if (!bar) { bar = document.createElement('div'); bar.className = 'mref'; bar.setAttribute('role', 'status'); document.body.appendChild(bar);
      bar.addEventListener('click', function (e) { if (e.target.closest('[data-ref-x]')) { hidden = true; try { sessionStorage.setItem('mirRefHide', '1'); } catch (x) {} paint(); } }); }
    if (bar._h !== inner) { bar.innerHTML = inner; bar._h = inner; }
  }
  // Read ?ref= or ?code= from the link, then tidy the address bar.
  var q = new URLSearchParams(location.search), inc = q.get('ref') || q.get('code') || q.get('promo');
  if (inc) {
    apply(inc, 'link');
    q.delete('ref'); q.delete('code'); q.delete('promo');
    try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) {}
  }
  else {
    // A saved code that no longer exists (or was removed) is cleared, so old test codes never show.
    var saved = get();
    if (saved && saved.code) lookup(saved.code).then(function (a) { if (!a) clear(); }, function () {});
  }
  paint();
  var _rl = document.documentElement.lang; new MutationObserver(function () { if (document.documentElement.lang === _rl) return; _rl = document.documentElement.lang; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.MIR_REF = { get: function () { var r = get(); return r ? { code: r.code, name: r.name, handle: r.handle, pct: r.pct, firstSeen: r.firstSeen, src: r.src } : null; }, apply: apply, clear: clear, lookup: lookup, clean: clean, T: T };
})();
