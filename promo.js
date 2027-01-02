/* Mir Financial: discounts for online orders (creator codes and refer-a-friend).
   One discount per order. Every discount is limited by the code's own cap and by a cap per account
   (the client's email) that the admin sets. Works in two modes:
   - preview: codes, rules, orders and referrers are kept in this browser (shared with the admin portal preview)
   - hosted:  config.js has orderEndpoint; the server repeats every check, so prices can't be changed in the browser. */
(function () {
  var CFG = (typeof window !== 'undefined' && window.MIR_CONFIG) || {};
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  var clean = function (c) { return String(c || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24); };
  var norm = function (e) { return String(e || '').trim().toLowerCase(); };
  function ls(k, v, d) { try { if (v === undefined) { var x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? d : x; } localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return d; } }
  var TAX = CFG.taxRates || { ON: 13 };
  var PROV = { ON: 'Ontario', QC: 'Quebec', BC: 'British Columbia', AB: 'Alberta', MB: 'Manitoba', SK: 'Saskatchewan', NS: 'Nova Scotia', NB: 'New Brunswick', NL: 'Newfoundland and Labrador', PE: 'Prince Edward Island', YT: 'Yukon', NT: 'Northwest Territories', NU: 'Nunavut' };

  // Services that can be bought online at a fixed price. Everything else starts with a free review.
  // Personal returns: one price that grows with what's in the return (final pricing: $119 base, +$59 for each business or rental).
  // Business services keep fixed prices. Everything else starts with a free review.
  var CATALOG = [
    { id: 'personal', sec: 'ind', svc: 'personal-return', price: 119, en: 'Personal tax return', fa: 'اظهارنامه مالیات شخصی', enD: 'Your return with T4, T4A, T5 and other slips, and every credit and benefit checked', faD: 'اظهارنامه شما با T4، T4A، T5 و برگه‌های دیگر، با بررسی همه اعتبارها و مزایا' },
    { id: 'hst', sec: 'biz', svc: 'hst', price: 149, en: 'HST return', fa: 'اظهارنامه HST', enD: 'One GST/HST return', faD: 'یک اظهارنامه GST/HST' },
    { id: 't2nil', sec: 'biz', svc: 'corporate-tax', price: 499, en: 'Corporate return, no activity', fa: 'اظهارنامه شرکت بدون فعالیت', enD: 'Nil T2 for an inactive corporation', faD: 'T2 صفر برای شرکت غیرفعال' },
    { id: 't2', sec: 'biz', svc: 'corporate-tax', price: 999, en: 'Corporate return (T2)', fa: 'اظهارنامه شرکت (T2)', enD: 'Active small corporation, financial statements included', faD: 'شرکت کوچک فعال، همراه صورت‌های مالی' }
  ];
  // What's in the return. A business or a rental adds $59; other schedules as priced below.
  var ADDONS = [
    { id: 'self', price: 59, qty: true, for: 'ind', en: 'Self-employment, Uber or a side business', fa: 'خوداشتغالی، اوبر یا کسب‌وکار جانبی', enD: '+$59 for each business (T2125)', faD: '۵۹+ دلار برای هر کسب‌وکار (T2125)' },
    { id: 'rental', price: 59, qty: true, for: 'ind', en: 'Rental property', fa: 'ملک اجاره‌ای', enD: '+$59 for each property (T776)', faD: '۵۹+ دلار برای هر ملک (T776)' },
    { id: 'capgains', price: 50, for: 'ind', en: 'Sold shares, crypto or property', fa: 'فروش سهام، رمزارز یا ملک', enD: 'Capital gains or losses (Schedule 3)', faD: 'سود یا زیان سرمایه (جدول ۳)' },
    { id: 't1135', price: 50, for: 'ind', en: 'Property or accounts abroad over $100,000', fa: 'دارایی یا حساب خارج بیش از ۱۰۰٬۰۰۰ دلار', enD: 'Foreign property form (T1135)', faD: 'فرم دارایی خارجی (T1135)' },
    { id: 'spouse', price: 100, for: 'ind', en: 'Add my spouse’s or partner’s return', fa: 'افزودن اظهارنامه همسرم', enD: 'A second return, filed together with yours', faD: 'اظهارنامه دوم، همراه با اظهارنامه شما' },
    { id: 'years', price: 150, qty: true, for: 'ind', en: 'Earlier years I missed', fa: 'سال‌های قبلی که ثبت نکرده‌ام', enD: '+$150 for each extra year', faD: '۱۵۰+ دلار برای هر سال اضافه' }
  ];

  var DEF = { friendPct: 20, referrerPct: 20, accountCap: 100, capPeriod: 'year', referralsOn: true, newClientsOnly: true };
  function rules() { return Object.assign({}, DEF, CFG.promoRules || {}, ls('mirPromoRules', undefined, {})); }
  function setRules(r) { ls('mirPromoRules', Object.assign(rules(), r)); }

  /* ---------- data in this browser (preview) ---------- */
  var orders = function () { return ls('mirAdminPays', undefined, []); };
  var creators = function () { return (CFG.affiliates || []).concat(ls('mirAdminAffs', undefined, [])); };
  var referrers = function () { return ls('mirReferrers', undefined, []); };
  var saveReferrers = function (a) { ls('mirReferrers', a); };
  function ledger(ev) { var l = ls('mirPromoLedger', undefined, []); l.push(Object.assign({ at: new Date().toISOString() }, ev)); ls('mirPromoLedger', l.slice(-3000)); }
  function outbox(mail) { var o = ls('mirOutbox', undefined, []); o.unshift(Object.assign({ id: 'E' + Date.now().toString(36), at: new Date().toISOString() }, mail)); ls('mirOutbox', o.slice(0, 200)); }
  function isClient(email) {
    email = norm(email); if (!email) return false;
    var d = ls('mirClientDemo', undefined, null), cs = (d && d.clients) || [];
    return cs.some(function (c) { return norm(c.email) === email && !c.sample; }) || orders().some(function (p) { return norm(p.email) === email && p.status === 'paid'; });
  }

  /* ---------- codes ---------- */
  function find(code) {
    code = clean(code); if (!code) return null;
    var a = creators().filter(function (x) { return clean(x.code) === code; }).pop();
    if (a) return { type: 'creator', code: code, name: a.name, handle: a.handle || '', pct: +a.discountPct || 0, cap: +a.capAmount || 0, start: a.startDate || '', end: a.endDate || '', scope: a.scope || 'all', maxUses: +a.maxUses || 0, noAccountCap: !!a.noAccountCap, commissionPct: +a.commissionPct || 0, active: a.active !== false };
    var R = rules(), f = referrers().filter(function (x) { return x.code === code; })[0];
    if (f) return { type: 'referral', code: code, name: f.name, email: norm(f.email), pct: R.friendPct, cap: 0, scope: 'all', active: R.referralsOn !== false && f.active !== false };
    return null;
  }
  function uses(code) { return orders().filter(function (p) { return p.code === code && p.status === 'paid'; }).length; }
  // Discount already given to this account in the current cap period.
  function usedBy(email) {
    var R = rules(), y = String(new Date().getFullYear());
    if (R.capPeriod === 'order') return 0;
    return r2(orders().filter(function (p) { return norm(p.email) === norm(email) && p.status === 'paid' && !p.noAccountCap && (R.capPeriod !== 'year' || String(p.paidAt || p.createdAt || '').slice(0, 4) === y); })
      .reduce(function (t, p) { return t + ((p.quote && p.quote.discount) || 0); }, 0));
  }
  // Why a code can't be used for this order (or '' if it can).
  function problem(p, item, email) {
    if (!p) return 'unknown';
    if (!p.active) return 'inactive';
    var today = new Date().toISOString().slice(0, 10);
    if (p.start && today < p.start) return 'notYet';
    if (p.end && today > p.end) return 'expired';
    if (item && p.scope && p.scope !== 'all' && p.scope !== item.sec && p.scope !== item.id) return 'scope';
    if (p.maxUses && uses(p.code) >= p.maxUses) return 'usedUp';
    if (p.type === 'referral') {
      if (email && norm(email) === p.email) return 'self';
      if (email && rules().newClientsOnly && isClient(email)) return 'notNew';
    }
    return '';
  }
  // A thank-you reward the account has earned by referring friends (used automatically, one per order).
  function reward(email) {
    if (!email) return null;
    var f = referrers().filter(function (x) { return x.email === norm(email) && (x.rewards || 0) > 0; })[0];
    return f ? { type: 'reward', code: f.code, name: f.name, pct: rules().referrerPct, cap: 0, scope: 'all', active: true } : null;
  }

  /* ---------- price ---------- */
  function amountFor(p, fee, email) {
    if (!p) return { discount: 0, capped: '' };
    var R = rules(), d = r2(fee * p.pct / 100), capped = '';
    if (p.cap && d > p.cap) { d = r2(p.cap); capped = 'code'; }
    if (!p.noAccountCap && R.accountCap > 0) { var left = Math.max(0, r2(R.accountCap - (email ? usedBy(email) : 0))); if (d > left) { d = left; capped = 'account'; } }
    return { discount: d, capped: capped };
  }
  function quote(o) {
    // o: { item, qty, addons: { rental: n, t1135: bool }, province, code, email }
    var item = CATALOG.filter(function (x) { return x.id === o.item; })[0]; if (!item) return null;
    var qty = item.qty ? Math.max(1, Math.min(10, +o.qty || 1)) : 1, lines = [{ en: item.en + (qty > 1 ? ' × ' + qty : ''), fa: item.fa + (qty > 1 ? ' × ' + qty : ''), amount: item.price * qty }];
    if (item.sec === 'ind') ADDONS.forEach(function (a) { var n = a.qty ? Math.max(0, Math.min(10, +((o.addons || {})[a.id]) || 0)) : ((o.addons || {})[a.id] ? 1 : 0); if (n) lines.push({ en: a.en + (n > 1 ? ' × ' + n : ''), fa: a.fa + (n > 1 ? ' × ' + n : ''), amount: a.price * n, addon: a.id, n: n }); });
    var fee = r2(lines.reduce(function (t, l) { return t + l.amount; }, 0));
    var p = o.code ? find(o.code) : null, why = o.code ? problem(p, item, o.email) : '';
    var cand = [];
    if (p && !why) cand.push(p);
    var rw = reward(o.email); if (rw) cand.push(rw);
    var best = null, bestAmt = { discount: 0, capped: '' };
    cand.forEach(function (c) { var a = amountFor(c, fee, o.email); if (a.discount > bestAmt.discount) { best = c; bestAmt = a; } });
    var sub = r2(fee - bestAmt.discount), prov = TAX[o.province] != null ? o.province : 'ON', rate = TAX[prov], tax = r2(sub * rate / 100);
    return { item: item, qty: qty, lines: lines, fee: fee, code: best && best.type !== 'reward' ? best.code : '', codeType: best ? best.type : '', creator: best && best.type === 'creator' ? (best.handle ? '@' + best.handle : best.name) : '', referrer: best && best.type === 'referral' ? best.code : '',
      discountPct: best ? best.pct : 0, discount: bestAmt.discount, capped: bestAmt.capped, codeCap: best ? best.cap : 0, codeName: p && !why ? p.name : '', codeHandle: p && !why ? (p.handle || '') : '', codeProblem: why, codeTyped: clean(o.code), noAccountCap: !!(best && best.noAccountCap),
      subtotal: sub, province: prov, provinceName: PROV[prov], taxName: rate === 5 ? 'GST' : 'HST', taxRate: rate, tax: tax, total: r2(sub + tax),
      commissionPct: best && best.type === 'creator' ? best.commissionPct : 0, commission: best && best.type === 'creator' ? r2(sub * best.commissionPct / 100) : 0, accountCap: rules().accountCap, usedBefore: o.email ? usedBy(o.email) : 0 };
  }

  /* ---------- referrers ---------- */
  function referrerFor(email, name) {
    email = norm(email); if (!email) return null;
    var all = referrers(), f = all.filter(function (x) { return x.email === email; })[0];
    if (f) return f;
    var base = clean(String(name || email.split('@')[0]).split(/\s+/)[0]).replace(/[^A-Z]/g, '').slice(0, 8) || 'MIR', code;
    do { code = base + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(); } while (all.some(function (x) { return x.code === code; }) || creators().some(function (x) { return clean(x.code) === code; }));
    f = { code: code, name: String(name || '').trim() || email.split('@')[0], email: email, createdAt: new Date().toISOString(), rewards: 0, earned: 0, friends: [], active: true };
    all.push(f); saveReferrers(all); return f;
  }
  function link(code) { var base = CFG.siteUrl ? CFG.siteUrl.replace(/\/$/, '') + '/' : location.href.replace(/[^/]*([?#].*)?$/, ''); return 'https://portal.mirfinancialservices.com/checkout.html?code=' + encodeURIComponent(code); }

  /* ---------- finishing a paid order (preview; the server does the same in its webhook) ---------- */
  function complete(order) {
    var all = orders(), o = all.filter(function (x) { return x.id === order.id; })[0];
    if (!o) return null;
    if (o.status === 'paid') { var dd = ls('mirClientDemo', undefined, null), cc = dd && (dd.clients || []).filter(function (x) { return norm(x.email) === norm(o.email) && !x.sample; })[0]; return { order: o, client: cc || null }; }
    o.status = 'paid'; o.paidAt = new Date().toISOString(); o.paidBy = 'Card (test payment)';
    ls('mirAdminPays', all);
    var R = rules(), refs = referrers();
    if (o.codeType === 'referral') { var f = refs.filter(function (x) { return x.code === o.code; })[0]; if (f) { f.rewards = (f.rewards || 0) + 1; f.earned = (f.earned || 0) + 1; f.friends = (f.friends || []).concat([{ name: o.name, at: o.paidAt, order: o.id }]); outbox({ to: f.email, kind: 'reward', subject: 'Your friend joined Mir: ' + R.referrerPct + '% off your next filing', text: 'Thanks for referring ' + o.name.split(' ')[0] + '. Your ' + R.referrerPct + '% thank-you discount is saved and applies automatically to your next order (up to $' + R.accountCap + ' per account).' }); } }
    if (o.codeType === 'reward') { var g = refs.filter(function (x) { return x.email === norm(o.email); })[0]; if (g && g.rewards > 0) g.rewards -= 1; }
    saveReferrers(refs);
    if (o.code) ledger({ code: o.code, ev: 'paid', order: o.id, amount: o.quote.subtotal });
    // A portal account, created automatically.
    var d = ls('mirClientDemo', undefined, null) || { clients: [], msgs: {}, activity: {}, files: {} };
    d.msgs = d.msgs || {}; d.activity = d.activity || {}; d.files = d.files || {};
    var c = (d.clients || []).filter(function (x) { return norm(x.email) === norm(o.email) && !x.sample; })[0];
    if (!c) { c = { id: 'PC' + Date.now().toString(36), name: o.name, email: norm(o.email), phone: o.phone || '', language: o.lang === 'fa' ? 'Persian' : 'English', type: o.quote.item.sec === 'biz' ? 'business' : (o.quote.item.id === 'self' ? 'self-employed' : 'personal'), province: o.quote.province, portal: true, createdAt: o.paidAt, source: o.code ? (o.codeType === 'creator' ? 'Creator code ' + o.code : 'Referral ' + o.code) : 'Website checkout', steps: { year: new Date().getFullYear() - 1, stage: 0 }, years: [], requests: [], recs: [], intake: null }; d.clients.push(c); }
    c.orders = (c.orders || []).concat([o.id]); c.service = o.service; c.intakeNeeded = true;
    (d.msgs[c.id] = d.msgs[c.id] || []).push({ id: 'm' + Date.now(), at: o.paidAt, from: 'mir', by: 'Mir Financial', text: (o.lang === 'fa' ? 'سلام ' + o.name.split(' ')[0] + '، پرداخت شما برای «' + o.service + '» دریافت شد. به چند پرسش کوتاه پاسخ دهید تا فهرست دقیق مدارک لازم را ببینید. امیر پیش از ارسال، اظهارنامه را خودش بررسی می‌کند.' : 'Hi ' + o.name.split(' ')[0] + ', your payment for “' + o.service + '” is in. Answer a few quick questions to see exactly which documents to upload. Amir reviews your return himself before it is filed.') });
    (d.activity[c.id] = d.activity[c.id] || []).push({ at: o.paidAt, type: 'payment', text: 'Paid ' + o.service + ' online (' + o.id + ')' + (o.code ? ' with ' + o.code : ''), by: 'client' });
    ls('mirClientDemo', d);
    var mine = referrerFor(o.email, o.name);
    outbox({ to: o.email, kind: 'welcome', subject: o.lang === 'fa' ? 'پرداخت دریافت شد: ورود به پرتال مشتریان' : 'Payment received: your client portal is ready', text: (o.lang === 'fa' ? 'رسید ' + o.id + ' · ' : 'Receipt ' + o.id + ' · ') + o.service + ' · $' + o.quote.total.toFixed(2) + '\n' + (o.lang === 'fa' ? 'برای ورود و بارگذاری مدارک روی لینک امن کلیک کنید.' : 'Click the secure link to sign in and upload your documents.') + '\n' + (o.lang === 'fa' ? 'کد معرفی شما: ' : 'Your referral code: ') + mine.code });
    outbox({ to: 'info@mirfinancialservices.com', kind: 'staff', subject: '[New online client] ' + o.name + ' · ' + o.service, text: 'Paid $' + o.quote.total.toFixed(2) + (o.code ? ' with ' + o.code : '') + '. Portal account created; the client is answering the document questions.' });
    return { order: o, client: c };
  }
  function placeOrder(o) {
    // o: { name, email, phone, lang, quote }
    var q = o.quote, rec = { id: 'MF' + Date.now().toString(36).toUpperCase(), createdAt: new Date().toISOString(), status: 'unpaid', source: 'checkout', name: o.name, email: norm(o.email), phone: o.phone || '', lang: o.lang, marketing: !!o.marketing,
      service: q.item.en + (q.qty > 1 ? ' × ' + q.qty : '') + q.lines.slice(1).map(function (l) { return ' + ' + l.en; }).join(''), code: q.code || (q.codeType === 'reward' ? q.code : ''), codeType: q.codeType, creator: q.creator, noAccountCap: q.noAccountCap,
      quote: { item: { id: q.item.id, sec: q.item.sec, en: q.item.en }, qty: q.qty, lines: q.lines, fee: q.fee, discountPct: q.discountPct, discount: q.discount, subtotal: q.subtotal, province: q.province, provinceName: q.provinceName, taxName: q.taxName, taxRate: q.taxRate, tax: q.tax, total: q.total, commissionPct: q.commissionPct, commission: q.commission } };
    if (q.codeType === 'reward') rec.code = '';
    var all = orders(); all.push(rec); ls('mirAdminPays', all);
    if (rec.code) ledger({ code: rec.code, ev: 'checkout', order: rec.id });
    return rec;
  }

  window.MIR_PROMO = { CATALOG: CATALOG, ADDONS: ADDONS, PROV: PROV, TAX: TAX, rules: rules, setRules: setRules, find: find, problem: problem, quote: quote, usedBy: usedBy, uses: uses,
    referrers: referrers, saveReferrers: saveReferrers, referrerFor: referrerFor, link: link, placeOrder: placeOrder, complete: complete, ledger: ledger, outbox: outbox, isClient: isClient, clean: clean, orders: orders,
    server: !!CFG.orderEndpoint };
})();
