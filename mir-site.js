/* Mir website helpers: anonymous statistics, reports to the portal inbox, newsletter signup, guide tables/charts/videos.
   Statistics are counts only: no cookies, no names, no IP addresses. */
(function () {
  var CFG = window.MIR_CONFIG || {};
  var page = function () { return (location.pathname.split('/').pop() || 'index.html') + (location.search.indexOf('id=') >= 0 ? location.search.replace(/.*?(id=[^&]+).*/, '?$1') : ''); };
  var L = function () { return document.documentElement.lang === 'fa' || document.documentElement.dir === 'rtl' ? 'fa' : 'en'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var queue = [], timer = null;
  function flush(beacon) {
    if (!queue.length) return; var batch = queue.splice(0, 30);
    if (CFG.trackEndpoint) {
      var body = JSON.stringify(batch);
      try { if (beacon && navigator.sendBeacon) navigator.sendBeacon(CFG.trackEndpoint, new Blob([body], { type: 'application/json' })); else fetch(CFG.trackEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }); } catch (e) {}
    } else {
      try { var all = JSON.parse(localStorage.getItem('mirEvents') || '[]'), at = new Date().toISOString(); batch.forEach(function (e) { e.at = at; all.push(e); }); localStorage.setItem('mirEvents', JSON.stringify(all.slice(-2000))); } catch (e) {}
    }
  }
  function ev(t, extra) { var e = Object.assign({ t: t, p: page() }, extra || {}); queue.push(e); clearTimeout(timer); timer = setTimeout(flush, 1500); }
  function report(rep) {
    rep = Object.assign({ id: 'Q' + Date.now().toString(36), status: 'new', startedAt: new Date().toISOString(), page: page(), siteLanguage: L(), events: [] }, rep);
    try { var all = JSON.parse(localStorage.getItem('mirReports') || '[]'); all.unshift(rep); localStorage.setItem('mirReports', JSON.stringify(all.slice(0, 50))); } catch (e) {}
    if (CFG.reportEndpoint) { try { fetch(CFG.reportEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ notify: rep.kind }, rep)), keepalive: true }); } catch (e) {} }
    return rep;
  }
  window.MIR_TRACK = { ev: ev, report: report };

  /* page views and key clicks */
  var refCode = (location.search.match(/[?&]ref=([A-Za-z0-9_-]+)/) || [])[1];
  ev('view', refCode ? { r: refCode.toUpperCase() } : null);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button'); if (!a) return;
    var h = a.getAttribute('href') || '', k = '';
    if (/wa\.me|whatsapp/i.test(h)) k = 'whatsapp';
    else if (/^tel:/.test(h)) k = 'phone';
    else if (/^mailto:/.test(h)) k = 'email';
    else if (/#book|calendar/i.test(h)) k = 'book';
    else if (a.hasAttribute('data-req') || /request/i.test(a.className + ' ' + (a.getAttribute('data-k') || ''))) k = 'request';
    else if (/^tool-/.test(h)) k = 'tool';
    else if (/^guide/.test(h)) k = 'guide';
    else if (/^service-/.test(h)) k = 'service';
    if (k) ev('click', { k: k });
  }, true);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(true); });

  /* ---------- newsletter signup (CASL: consent box unticked, clear identification) ---------- */
  var NT = {
    en: { h: 'Short tax tips for Canada, once a month', p: 'In English or Persian. Deadlines, new guides and one useful tip. Unsubscribe anytime.', n: 'First name', e: 'Email', lang: 'Language', c: 'Yes, Mir Financial Services Inc. (499 Preston St, Ottawa) may email me its newsletter. I can unsubscribe at any time.', b: 'Subscribe', ok: 'You’re subscribed. Check your inbox for a welcome email.', okLocal: 'Saved in this preview. Emails start once the site is live.', need: 'Please tick the box so we can email you.' },
    fa: { h: 'نکته‌های کوتاه مالیاتی کانادا، ماهی یک بار', p: 'به فارسی یا انگلیسی. مهلت‌ها، راهنماهای تازه و یک نکته کاربردی. هر وقت خواستید لغو کنید.', n: 'نام', e: 'ایمیل', lang: 'زبان', c: 'بله، شرکت Mir Financial Services Inc. (۴۹۹ خیابان پرستون، اتاوا) می‌تواند خبرنامه‌اش را برایم ایمیل کند. هر زمان می‌توانم لغو کنم.', b: 'عضویت', ok: 'عضو شدید. ایمیل خوشامد را در صندوق خود ببینید.', okLocal: 'در این پیش‌نمایش ذخیره شد. ارسال ایمیل‌ها پس از راه‌اندازی سایت شروع می‌شود.', need: 'لطفاً گزینه را تیک بزنید تا بتوانیم برایتان ایمیل بفرستیم.' }
  };
  function newsletter(el) {
    if (el.getAttribute('data-done')) return; el.setAttribute('data-done', '1');
    var t = NT[L()], fa = L() === 'fa';
    el.innerHTML = '<div style="background:#EEF4FF;border-radius:20px;padding:28px;display:grid;gap:14px;max-width:1120px;margin:0 auto">' +
      '<div><div style="font-size:22px;font-weight:500;color:#0F172A;line-height:1.3">' + esc(t.h) + '</div><p style="margin:6px 0 0;color:#475467;font-size:16px;line-height:1.55">' + esc(t.p) + '</p></div>' +
      '<form style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px;align-items:end" novalidate>' +
      '<label style="display:grid;gap:6px;font-size:14px;color:#344054">' + esc(t.n) + '<input name="n" autocomplete="given-name" style="height:46px;border:1px solid #CBD5E1;border-radius:10px;padding:0 12px;font:inherit;font-size:16px;background:#fff"></label>' +
      '<label style="display:grid;gap:6px;font-size:14px;color:#344054">' + esc(t.e) + '<input name="e" type="email" required autocomplete="email" style="height:46px;border:1px solid #CBD5E1;border-radius:10px;padding:0 12px;font:inherit;font-size:16px;background:#fff;direction:ltr"></label>' +
      '<label style="display:grid;gap:6px;font-size:14px;color:#344054">' + esc(t.lang) + '<select name="l" style="height:46px;border:1px solid #CBD5E1;border-radius:10px;padding:0 10px;font:inherit;font-size:16px;background:#fff"><option value="English"' + (fa ? '' : ' selected') + '>English</option><option value="Persian (Farsi)"' + (fa ? ' selected' : '') + '>فارسی</option></select></label>' +
      '<label style="grid-column:1/-1;display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;color:#344054"><input type="checkbox" name="c" style="margin-top:3px;width:18px;height:18px;flex:none">' + esc(t.c) + '</label>' +
      '<div style="grid-column:1/-1;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button style="height:46px;padding:0 22px;border:0;border-radius:999px;background:#1D4ED8;color:#fff;font:inherit;font-size:16px;font-weight:500;cursor:pointer">' + esc(t.b) + '</button><span class="nl-msg" role="status" style="font-size:14px"></span></div></form></div>';
    var f = el.querySelector('form'), msg = el.querySelector('.nl-msg');
    f.onsubmit = function (e) {
      e.preventDefault(); var em = f.e.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.style.color = '#B42318'; msg.textContent = f.e.validationMessage || 'Email?'; f.e.focus(); return; }
      if (!f.c.checked) { msg.style.color = '#B42318'; msg.textContent = t.need; return; }
      var iso = new Date().toISOString();
      report({ kind: 'newsletter', lead: { name: f.n.value.trim(), email: em, language: f.l.value, consent: true, consentText: NT.en.c }, events: [{ at: iso, type: 'note', text: 'Joined the newsletter on ' + page() }] });
      ev('signup');
      f.innerHTML = '<p style="grid-column:1/-1;margin:0;color:#0F7A68;font-weight:500;font-size:16px">✓ ' + esc(CFG.reportEndpoint ? t.ok : t.okLocal) + '</p>';
    };
  }

  /* ---------- guide blocks: table, chart, video, callout, image ---------- */
  function blockHtml(b, lg) {
    var s = b[lg] && (b[lg].title || b[lg].text || (b[lg].rows || []).length) ? b[lg] : (b.en || {}), cap = s.title ? '<figcaption style="font-size:15px;font-weight:500;color:#0F172A;margin-bottom:10px">' + esc(s.title) + '</figcaption>' : '';
    var wrap = function (inner) { return '<figure class="mir-block" data-mb="1" style="margin:28px 0;padding:20px;border:1px solid #E4E7EC;border-radius:16px;background:#fff">' + cap + inner + (s.text && b.type !== 'callout' ? '<p style="margin:10px 0 0;font-size:14px;color:#526077;line-height:1.5">' + esc(s.text) + '</p>' : '') + '</figure>'; };
    if (b.type === 'table') {
      var r = s.rows || []; if (!r.length) return '';
      return wrap('<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:15px">' + r.map(function (row, i) { return '<tr>' + row.map(function (c) { return i === 0 ? '<th style="text-align:start;padding:10px 12px;background:#F2F5FA;font-weight:500;border-bottom:1px solid #E4E7EC">' + esc(c) + '</th>' : '<td style="padding:10px 12px;border-bottom:1px solid #EEF1F5">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>');
    }
    if (b.type === 'chart') {
      var v = b.values || [], lb = s.labels && s.labels.length ? s.labels : (b.en || {}).labels || []; if (!v.length) return '';
      var max = Math.max.apply(null, v.concat([0])) || 1, unit = b.unit || '';
      if (b.kind === 'line') {
        var W = 600, H = 220, n = v.length, x = function (i) { return 40 + (n < 2 ? 0 : i * (W - 60) / (n - 1)); }, y = function (k) { return 16 + (H - 50) * (1 - k / max); };
        return wrap('<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(s.title || 'Chart') + '" style="width:100%;height:auto"><path d="' + v.map(function (k, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(k); }).join(' ') + '" fill="none" stroke="#1D4ED8" stroke-width="3"/>' + v.map(function (k, i) { return '<circle cx="' + x(i) + '" cy="' + y(k) + '" r="4" fill="#1D4ED8"><title>' + esc((lb[i] || '') + ': ' + k + unit) + '</title></circle><text x="' + x(i) + '" y="' + (H - 12) + '" font-size="12" fill="#526077" text-anchor="middle">' + esc(lb[i] || '') + '</text>'; }).join('') + '</svg>');
      }
      return wrap('<div style="display:grid;gap:10px">' + v.map(function (k, i) { return '<div style="display:grid;grid-template-columns:minmax(90px,32%) 1fr auto;gap:10px;align-items:center;font-size:14px"><span style="color:#344054">' + esc(lb[i] || '') + '</span><span style="display:block;height:14px;background:#EEF1F5;border-radius:7px"><span style="display:block;height:100%;width:' + Math.max(2, k / max * 100) + '%;background:#1D4ED8;border-radius:7px"></span></span><span style="font-variant-numeric:tabular-nums;color:#0F172A">' + esc((unit === '$' ? '$' : '') + Number(k).toLocaleString() + (unit && unit !== '$' ? unit : '')) + '</span></div>'; }).join('') + '</div>');
    }
    if (b.type === 'video') {
      var m = (b.url || '').match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/), vm = (b.url || '').match(/vimeo\.com\/(\d+)/);
      var src = m ? 'https://www.youtube-nocookie.com/embed/' + m[1] : vm ? 'https://player.vimeo.com/video/' + vm[1] : ''; if (!src) return '';
      return wrap('<div style="position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#0F172A"><iframe src="' + esc(src) + '" title="' + esc(s.title || 'Video') + '" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>');
    }
    if (b.type === 'image') { if (!/^https:\/\//.test(b.url || '')) return ''; return wrap('<img src="' + esc(b.url) + '" alt="' + esc(s.alt || '') + '" loading="lazy" style="width:100%;height:auto;border-radius:12px">'); }
    if (b.type === 'callout') { var warn = b.tone === 'warning'; return '<aside class="mir-block" data-mb="1" style="margin:24px 0;padding:18px 20px;border-radius:14px;background:' + (warn ? '#FFF6E5' : '#E8F5F1') + ';color:' + (warn ? '#7A4A00' : '#0B5E50') + ';font-size:16px;line-height:1.55">' + (s.title ? '<b style="font-weight:500;display:block;margin-bottom:4px">' + esc(s.title) + '</b>' : '') + esc(s.text || '') + '</aside>'; }
    return '';
  }
  function injectBlocks() {
    var g = window.MIR_GUIDE, box = document.querySelector('[data-guide-body]'); if (!g || !box || !(g.blocks || []).length) return;
    if (box.getAttribute('data-mb-for') === g.id + L() && box.querySelector('[data-mb]')) return;
    box.querySelectorAll('[data-mb]').forEach(function (n) { n.remove(); });
    var paras = box.querySelectorAll('p'), lg = L();
    g.blocks.slice().sort(function (a, b) { return b.after - a.after; }).forEach(function (b) {
      var html = blockHtml(b, lg); if (!html) return;
      var ref = b.after < 0 || !paras.length ? null : paras[Math.min(b.after, paras.length - 1)];
      if (ref) ref.insertAdjacentHTML('afterend', html); else box.insertAdjacentHTML('afterbegin', html);
    });
    box.setAttribute('data-mb-for', g.id + L());
  }
  window.MIR_BLOCKS = { html: blockHtml, inject: injectBlocks };

  function scan() { var pg = page(); var nlHere = /^(index\.html|guides\.html|guide|about\.html)/.test(pg); document.querySelectorAll('[data-newsletter]').forEach(function (el) { var sec = el.closest('section'); if (!nlHere) { if (sec) sec.hidden = true; return; } newsletter(el); }); injectBlocks(); }
  var mo = new MutationObserver(function () { clearTimeout(mo.t); mo.t = setTimeout(scan, 60); });
  function start() { scan(); mo.observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Refer-a-friend promotion above the footer, and "Start online and pay" on services that can be bought online. */
(function () {
  var PR = window.MIR_PROMO; if (!PR) return;
  var page = location.pathname.split('/').pop() || 'index.html';
  if (/^(checkout|test-pay|refer|client|portal|reports|pay|404)\.html$/.test(page)) return;
  var L = function () { return document.documentElement.lang === 'fa' || document.documentElement.dir === 'rtl' ? 'fa' : 'en'; };
  var fd = function (s) { return L() === 'fa' ? String(s).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }) : String(s); };
  var R = PR.rules();
  var T = { en: { h: 'Give {f}%, get {r}%', p: 'Refer friends and family: they get {f}% off their first filing, and you get {r}% off your next one.', b: 'Get your code', pay: 'Start online and pay', paySub: 'Pay now, then upload your documents in your client portal' },
            fa: { h: '{f}٪ هدیه بدهید، {r}٪ هدیه بگیرید', p: 'دوستان و خانواده را معرفی کنید: آن‌ها {f}٪ تخفیف برای اولین اظهارنامه می‌گیرند و شما {r}٪ برای اظهارنامه بعدی.', b: 'کدتان را بگیرید', pay: 'شروع آنلاین و پرداخت', paySub: 'اکنون پرداخت کنید، سپس مدارک را در پرتال مشتریان بارگذاری کنید' } };
  var f = function (s) { return fd(s.replace(/\{f\}/g, R.friendPct).replace(/\{r\}/g, R.referrerPct)); };
  var SVC = { 'service-personal-return.html': 'personal-return', 'service-newcomers.html': 'newcomers', 'service-students.html': 'students', 'service-seniors.html': 'seniors', 'service-self-employed.html': 'self-employed', 'service-rental.html': 'rental', 'service-foreign-property.html': 'foreign-property', 'service-missed-years.html': 'missed-years', 'service-hst.html': 'hst', 'service-corporate-tax.html': 'corporate-tax' };
  var busy = false, tries = 0, lastL = '';
  function place() {
    if (L() !== lastL) { lastL = L(); tries = 0; }
    if (busy) return; busy = true;
    var t = T[L()];
    if (R.referralsOn !== false && !(window.MIR_CONFIG || {}).hideReferrals && tries < 4) {
      var ft = document.querySelector('footer'), el = document.getElementById('mirRefer');
      if (ft && (!el || el.getAttribute('data-l') !== L() || el.nextElementSibling !== ft)) {
        tries++; // the page's own renderer can remove the banner; give up after a few tries instead of fighting it (that loop made the footer flicker)
        if (el) el.remove();
        el = document.createElement('section'); el.id = 'mirRefer'; el.setAttribute('data-l', L()); el.setAttribute('aria-label', f(t.h));
        el.style.cssText = 'max-width:1200px;margin:40px auto 0;padding:0 20px';
        el.innerHTML = '<div style="background:linear-gradient(135deg,#0B2A6B,#1F5BE0);color:#fff;border-radius:26px;padding:26px 28px;display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between"><div style="flex:1;min-width:240px"><div style="font-size:clamp(24px,3.4vw,34px);font-weight:300;line-height:1.15">🎁 ' + f(t.h) + '</div><p style="margin:8px 0 0;color:#D6E2FF;font-size:16px;line-height:1.5;max-width:640px">' + f(t.p) + '</p></div><a href="refer.html" style="background:#fff;color:#0B2A6B;text-decoration:none;border-radius:14px;padding:14px 20px;font-weight:600;min-height:48px;display:inline-flex;align-items:center">' + t.b + ' →</a></div>';
        ft.parentNode.insertBefore(el, ft);
      }
    }
    busy = false;
  }
  var tm = null; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(place, 120); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang', 'dir'] });
  if (document.readyState !== 'loading') place(); else document.addEventListener('DOMContentLoaded', place);
})();

/* Thousands separators in number boxes on the public site (70000 → 70,000). Tools read the number back with the commas removed. */
(function () {
  var fmt = function (el) {
    if (!el || el.tagName !== 'INPUT' || el.getAttribute('inputmode') !== 'decimal' || el.hasAttribute('data-raw')) return;
    var v = el.value, fa = /[۰-۹]/.test(v); v = v.replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); });
    var m = v.replace(/,/g, '').match(/^(-?)(\d+)(\.\d*)?$/); if (!m || m[2].length < 4) return;
    var pos = el.selectionStart, digitsBefore = pos == null ? null : el.value.slice(0, pos).replace(/[^\d۰-۹.]/g, '').length;
    var out = m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (m[3] || '');
    if (out === el.value) return; el.value = out;
    if (digitsBefore != null && document.activeElement === el) { var n = 0, i = 0; while (i < out.length && n < digitsBefore) { if (/[\d.]/.test(out[i])) n++; i++; } try { el.setSelectionRange(i, i); } catch (e) {} }
  };
  document.addEventListener('input', function (e) { fmt(e.target); }, true);
  var all = function (root) { (root.querySelectorAll ? root.querySelectorAll('input[inputmode="decimal"]') : []).forEach(fmt); };
  var start = function () { all(document); try { new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.tagName === 'INPUT') fmt(n); else all(n); } }); }); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
