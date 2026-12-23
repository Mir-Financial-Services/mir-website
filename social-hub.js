/* Mir website: social videos and posts on the Guides pages.
   - guides.html: a "Watch and follow" section with every video and post, filterable by platform
   - guide pages: videos and posts matched to that guide
   YouTube plays in place (privacy-enhanced, loads only when pressed); other platforms open in a new tab.
   Adds VideoObject structured data for YouTube videos so search engines can list them. */
(function () {
  var CFG = window.MIR_CONFIG || {};
  var L = function () { return document.documentElement.dir === 'rtl' || document.documentElement.lang === 'fa' ? 'fa' : 'en'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var PLAT = { youtube: ['YouTube', '#FF0033'], instagram: ['Instagram', '#C13584'], tiktok: ['TikTok', '#111111'], facebook: ['Facebook', '#1877F2'], linkedin: ['LinkedIn', '#0A66C2'] };
  var TX = { en: { h: 'Watch and follow', p: 'Short videos and posts from Mir on YouTube and Instagram, sorted by topic.', all: 'All', play: 'Play', open: 'Open on', rel: 'Videos and posts on this topic', follow: 'Follow us', more: 'More videos and posts' },
             fa: { h: 'ببینید و دنبال کنید', p: 'ویدیوها و پست‌های کوتاه میر در یوتیوب و اینستاگرام، بر اساس موضوع.', all: 'همه', play: 'پخش', open: 'باز کردن در', rel: 'ویدیوها و پست‌های این موضوع', follow: 'ما را دنبال کنید', more: 'ویدیوها و پست‌های بیشتر' } };
  var items = null, filter = '';
  function load() {
    if (items) return Promise.resolve(items);
    if (CFG.socialEndpoint) return fetch(CFG.socialEndpoint).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (l) { items = l; return l; });
    try { items = JSON.parse(localStorage.getItem('mirSocial') || '[]').filter(function (x) { return x.status !== 'hidden'; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); } catch (e) { items = []; }
    return Promise.resolve(items);
  }
  var title = function (x) { return (L() === 'fa' ? x.title_fa || x.title : x.title || x.title_fa) || PLAT[x.platform][0]; };
  function card(x) {
    var p = PLAT[x.platform] || ['Link', '#526077'], yt = x.platform === 'youtube' && /^[\w-]{11}$/.test(x.videoId || ''), t = TX[L()];
    var thumb = /^https:\/\//.test(x.thumb || '') ? '<img src="' + esc(x.thumb) + '" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '';
    return '<article class="mir-soc" style="background:#fff;border:1px solid #E3E8F0;border-radius:18px;overflow:hidden;display:flex;flex-direction:column">' +
      '<div class="mir-soc-media" style="position:relative;aspect-ratio:16/9;background:linear-gradient(135deg,#E6EEFF,#E2F3EE)">' + thumb +
      (yt ? '<button type="button" data-yt="' + esc(x.videoId) + '" aria-label="' + esc(t.play + ': ' + title(x)) + '" style="position:absolute;inset:0;border:0;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center"><span aria-hidden="true" style="width:58px;height:58px;border-radius:50%;background:rgba(15,23,42,.78);color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px">▶</span></button>'
          : '<a href="' + esc(x.url) + '" target="_blank" rel="noopener" aria-label="' + esc(t.open + ' ' + p[0] + ': ' + title(x)) + '" style="position:absolute;inset:0"></a>') +
      '<span style="position:absolute;top:10px;inset-inline-start:10px;background:' + p[1] + ';color:#fff;font-size:12px;font-weight:600;padding:3px 8px;border-radius:999px;pointer-events:none">' + esc(p[0]) + '</span></div>' +
      '<div style="padding:14px 16px;display:flex;flex-direction:column;gap:6px;flex:1"><h3 style="margin:0;font-size:16px;font-weight:500;line-height:1.4">' + esc(title(x)) + '</h3>' +
      '<a href="' + esc(x.url) + '" target="_blank" rel="noopener" style="margin-top:auto;font-size:14px;color:#1F5BE0;font-weight:500">' + esc(t.open + ' ' + p[0]) + ' ↗</a></div></article>';
  }
  function grid(list) { return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:14px">' + list.map(card).join('') + '</div>'; }
  function bindPlay(root) {
    root.querySelectorAll('[data-yt]').forEach(function (b) { b.onclick = function () { var m = b.parentNode, id = b.getAttribute('data-yt'); m.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>'; }; });
  }
  function schema(list) {
    var vids = list.filter(function (x) { return x.platform === 'youtube' && x.videoId; }).slice(0, 30); if (!vids.length) return;
    var old = document.getElementById('mir-video-ld'); if (old) old.remove();
    var s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'mir-video-ld';
    s.textContent = JSON.stringify(vids.map(function (x) { return { '@context': 'https://schema.org', '@type': 'VideoObject', name: x.title || x.title_fa, description: (x.desc || x.title || x.title_fa || '').slice(0, 300), thumbnailUrl: x.thumb || 'https://i.ytimg.com/vi/' + x.videoId + '/hqdefault.jpg', uploadDate: x.date || undefined, embedUrl: 'https://www.youtube-nocookie.com/embed/' + x.videoId, contentUrl: x.url, inLanguage: x.lang === 'fa' ? 'fa' : 'en', publisher: { '@type': 'Organization', name: 'Mir Financial Services Inc.' } }; }));
    document.head.appendChild(s);
  }
  function hub(el, list) {
    var t = TX[L()], plats = Array.from(new Set(list.map(function (x) { return x.platform; })));
    var shown = filter ? list.filter(function (x) { return x.platform === filter; }) : list;
    el.innerHTML = '<div style="max-width:1320px;margin:0 auto;padding:10px clamp(16px,4vw,40px) 50px"><h2 style="font-weight:300;font-size:clamp(30px,3.4vw,44px);margin:0">' + esc(t.h) + '</h2><p style="color:#526077;font-size:17px;margin:8px 0 16px">' + esc(t.p) + '</p>' +
      (plats.length > 1 ? '<div role="group" aria-label="' + esc(t.h) + '" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">' + [''].concat(plats).map(function (p) { var on = filter === p; return '<button type="button" data-pf="' + esc(p) + '" aria-pressed="' + on + '" style="font:inherit;font-size:14px;padding:8px 14px;border-radius:999px;border:1px solid ' + (on ? '#1F5BE0' : '#DCE3EE') + ';background:' + (on ? '#1F5BE0' : '#fff') + ';color:' + (on ? '#fff' : '#0F172A') + ';cursor:pointer">' + esc(p ? PLAT[p][0] : t.all) + '</button>'; }).join('') + '</div>' : '') + grid(shown.slice(0, 24)) + '</div>';
    el.querySelectorAll('[data-pf]').forEach(function (b) { b.onclick = function () { filter = b.getAttribute('data-pf'); hub(el, list); }; });
    bindPlay(el);
  }
  function related(el, list) {
    var g = (location.pathname.match(/guide-([a-z0-9-]+)\.html/) || [])[1] || ((location.search.match(/[?&]id=([^&]+)/) || [])[1]);
    var cat = el.getAttribute('data-social-related') || '';
    var mine = list.filter(function (x) { return g && x.guide === g; }), more = list.filter(function (x) { return x.guide !== g && cat && x.topic === cat; });
    var show = mine.concat(more).slice(0, 3); if (!show.length) { el.hidden = true; return; }
    el.hidden = false; el.innerHTML = '<h2 style="font-size:22px;font-weight:400;margin:0 0 12px">' + esc(TX[L()].rel) + '</h2>' + grid(show) + '<p style="margin:12px 0 0"><a href="guides.html#watch" style="color:#1F5BE0;font-weight:500">' + esc(TX[L()].more) + ' →</a></p>';
    bindPlay(el);
  }
  var lastLang = '';
  function scan() {
    var hubs = document.querySelectorAll('[data-social-hub]'), rel = document.querySelectorAll('[data-social-related]');
    if (!hubs.length && !rel.length) return;
    load().then(function (list) {
      if (!list.length) { hubs.forEach(function (h) { var s = h.closest('section'); if (s) s.hidden = true; }); rel.forEach(function (r) { r.hidden = true; }); return; }
      hubs.forEach(function (h) { var s = h.closest('section'); if (s) s.hidden = false; if (!h.firstChild || lastLang !== L()) hub(h, list); });
      rel.forEach(function (r) { if (!r.firstChild || lastLang !== L()) related(r, list); });
      lastLang = L(); schema(list);
    });
  }
  var mo = new MutationObserver(function () { clearTimeout(mo.t); mo.t = setTimeout(scan, 80); });
  function start() { scan(); mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['dir', 'lang'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
