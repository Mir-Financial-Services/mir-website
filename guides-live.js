/* Guides added in the portal (reports.html → Guides).
   Once hosted they come from CFG.guidesEndpoint; in this preview, from guides saved in this browser.
   - guides.html: adds published guides to their topic and to the search
   - guide.html?id=…: shows one guide with the same layout as the built-in guides
   - every page: adds published guides to the site search */
(function () {
  var CFG = window.MIR_CONFIG || {}, G = window.MIR_GDATA;
  if (!G) return;
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var FAD = '۰۱۲۳۴۵۶۷۸۹';
  function fa(n) { return String(n).replace(/\d/g, function (c) { return FAD[c]; }); }
  function local() { try { return JSON.parse(localStorage.getItem('mirAdminGuides') || '[]'); } catch (e) { return []; } }
  function list() {
    if (CFG.guidesEndpoint) return fetch(CFG.guidesEndpoint).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
    return Promise.resolve(local());
  }
  function one(id) {
    var key = /portal\.html/.test(location.pathname) || document.referrer.indexOf('portal.html') > -1;
    if (CFG.guidesEndpoint) return fetch(CFG.guidesEndpoint + '?id=' + encodeURIComponent(id), { headers: key ? { 'x-mir': '1' } : {}, credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return Promise.resolve(local().filter(function (g) { return g.id === id; })[0] || null);
  }
  function txt(g, L) {  // Persian falls back to English for any field left empty
    var e = g.en || {}, f = g.fa || {}, o = L === 'fa' ? f : e;
    function pick(k) { var v = o[k]; return (Array.isArray(v) ? v.length : v) ? v : e[k]; }
    return { t: pick('t') || '', sum: pick('sum') || '', who: pick('who') || '', p: pick('p') || [], steps: pick('steps') || [], k: pick('k') || [] };
  }
  function mins(g, L) {
    var e = txt(g, 'en'), w = e.p.concat(e.steps).join(' ').split(/\s+/).length + 40, m = Math.max(2, Math.round(w / 180));
    return L === 'fa' ? fa(m) + ' دقیقه مطالعه' : m + ' min read';
  }
  function card(g, L) {
    var c = G.cats[g.cat] || G.cats.ind, x = txt(g, L), kw = [];
    ['en', 'fa'].forEach(function (l) { var y = txt(g, l); kw.push(y.t, y.sum, y.who, (y.k || []).join(' ')); });
    return { href: 'guide.html?id=' + encodeURIComponent(g.id), t: x.t, sum: x.sum, mins: mins(g, L), cid: g.cat, cat: c[L][0], c: c.c, b: c.b, ip: c.ip, kw: kw.join(' ').toLowerCase() };
  }
  function build(g, L, all) {
    var c = G.cats[g.cat] || G.cats.ind, x = txt(g, L), sv = (G.svcs[g.svc] || G.svcs['personal-return'])[L];
    var tools = (g.tools || []).filter(function (t) { return G.tools[t]; }).map(function (t) { return G.tools[t][L]; });
    var same = all.filter(function (y) { return y.cid === g.cat; }), rest = all.filter(function (y) { return y.cid !== g.cat; });
    return {
      g: { t: x.t, p: x.p, sum: x.sum, who: x.who, mins: mins(g, L), cat: c[L][0], catHref: 'guides.html#topic-' + (G.cats[g.cat] ? g.cat : 'ind'), c: c.c, b: c.b,
           steps: x.steps.map(function (s, i) { return { n: L === 'fa' ? fa(i + 1) : String(i + 1), t: s }; }), src: g.src || [] },
      svc: sv, tools: tools, hasTools: tools.length > 0, why: sv.why, others: same.concat(rest).slice(0, 3)
    };
  }
  function rerender() { if (typeof schedule === 'function') schedule(); }
  function pub(arr) { return (arr || []).filter(function (g) { return g && g.id && g.status === 'published' && G.builtin.indexOf(g.id) < 0; }); }

  list().then(function (arr) {
    var gs = pub(arr);
    // site search
    var IDX = window.MIR_INDEX;
    if (IDX && IDX.items) gs.forEach(function (g) {
      var e = txt(g, 'en'), f = txt(g, 'fa');
      IDX.items.push({ ty: 'guide', h: 'guide.html?id=' + encodeURIComponent(g.id), en: [e.t, (e.sum || '').slice(0, 110)], fa: [f.t, (f.sum || '').slice(0, 110)], k: card(g, 'en').kw, pop: 0 });
    });
    if (page === 'guides.html' && gs.length) {
      window.MIR_XG = { en: gs.map(function (g) { return card(g, 'en'); }), fa: gs.map(function (g) { return card(g, 'fa'); }) };
      rerender();
    }
  });

  if (page === 'guide.html') {
    var id = new URLSearchParams(location.search).get('id') || '';
    var done = function (g) {
      var cards = { en: G.cards.en.slice(), fa: G.cards.fa.slice() };
      if (!g) {
        g = { id: '', cat: 'ind', svc: 'personal-return', tools: ['savings'], src: [],
          en: { t: 'Guide not found', sum: 'This guide may have been moved or removed.', who: 'Anyone looking for this guide.', p: ['See all our guides, or ask our assistant your question.'], steps: ['Open the Guides page', 'Search for your topic', 'Or book a free review with Amir'] },
          fa: { t: 'راهنما پیدا نشد', sum: 'ممکن است این راهنما جابه‌جا یا حذف شده باشد.', who: 'هر کسی که دنبال این راهنماست.', p: ['همه راهنماها را ببینید یا پرسش خود را از دستیار بپرسید.'], steps: ['صفحه راهنماها را باز کنید', 'موضوع خود را جستجو کنید', 'یا بررسی رایگان با امیر رزرو کنید'] } };
        try { var m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); } catch (e) {}
      }
      window.MIR_GUIDE = { id: g.id, type: g.type || 'guide', blocks: g.blocks || [], en: build(g, 'en', cards.en), fa: build(g, 'fa', cards.fa) };
      document.title = 'Mir Financial · ' + txt(g, 'en').t;
      rerender();
    };
    if (!id) done(null); else one(id).then(done);
  }
})();
