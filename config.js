/* Mir Financial website settings. Edit these values, then reload the page. */
window.MIR_CONFIG = {
  hideReferrals: true,
  // WhatsApp number in international format, digits only: +1 (343) 558-5062
  whatsapp: '13435585062',

  // Office: 499 Preston St, Ottawa, ON K1S 4N7 · (613) 796-7030 · Monday to Friday, 9 am to 5 pm
  phone: '+16137967030',

  // Where chat reports go. Used by the "Email this report" button on reports.html,
  // and by the server function once the site is hosted (see README.md).
  reportEmail: 'info@mirfinancialservices.com',

  // Leave empty for the built-in assistant, which answers from the site's own guides.
  // When the site is hosted with the functions in /netlify/functions, set these to
  // '/.netlify/functions/chat' and '/.netlify/functions/report'.
  chatEndpoint: '',
  reportEndpoint: 'https://portal.mirfinancialservices.com/.netlify/functions/report',
  // Anonymous page statistics for the portal (Netlify: '/.netlify/functions/track'). Empty = this browser only.
  trackEndpoint: '',
  // Google Tag Manager container, e.g. 'GTM-ABC1234'. Empty = no Google Analytics and no cookie banner.
  // Analytics only runs after a visitor chooses "Allow" in the banner (analytics.js).
  gtmId: 'GTM-WRXFFFLF',
  // Client portal (client.html). Netlify: '/.netlify/functions/client'. Empty = preview with sample data.
  clientEndpoint: '',
  // Social videos and posts on the Guides pages. Netlify: '/.netlify/functions/social'. Empty = items saved in the admin portal preview.
  socialEndpoint: '',
  // Portal AI and email functions (fill in after hosting; see README)
  aiEndpoint: '',
  campaignEndpoint: '',
  siteUrl: '',

  // The inquiries portal (reports.html) loads every visitor's inquiry from here once hosted:
  // set it to '/.netlify/functions/inquiries' and set ADMIN_KEY in Netlify (see README.md).
  inquiriesEndpoint: '',

  // Creator promo codes. Once hosted, set affiliateEndpoint to '/.netlify/functions/affiliate'
  // and add creators in the portal (reports.html). Keep this list empty: anyone can read this file.
  affiliateEndpoint: '',
  affiliates: [],

  // Online payments with Stripe. Leave false until Stripe is connected (see README.md).
  // Then set payments to true and the two endpoints to '/.netlify/functions/checkout'
  // and '/.netlify/functions/payment'.
  // Guides added in the portal. Once hosted: '/.netlify/functions/guides'
  guidesEndpoint: '',
  // Portal sections for creators and payment links. Once hosted: '/.netlify/functions/admin'
  adminEndpoint: '',
  // Staff sign-in for the portal. Leave empty: it follows adminEndpoint ('/.netlify/functions/staff-auth').
  staffAuthEndpoint: '',
  // Online orders from checkout.html and refer-a-friend codes. Once hosted: '/.netlify/functions/order'.
  // Leave empty to test with the sample payment page (test-pay.html). Discount rules are set in the portal.
  orderEndpoint: '',
  payments: false,
  checkoutEndpoint: '',
  paymentEndpoint: '',

  // Tax charged on Mir's fees by the client's province (GST/HST rates checked December 2026).
  taxRates: { ON: 13, NS: 14, NB: 15, NL: 15, PE: 15, QC: 5, MB: 5, SK: 5, AB: 5, BC: 5, YT: 5, NT: 5, NU: 5 }
};

/* Live on GitHub Pages: enquiries, tool results, service requests, newsletter sign-ups and chats go to the
   Mir portal (portal.mirfinancialservices.com), which saves them to the Inbox and Contacts, emails a notice to
   info@mirfinancialservices.com and starts the follow-up automations. Portals and referrals stay hidden for now; online payment runs on the portal's checkout. */
(function () {
  var EP = window.MIR_CONFIG.reportEndpoint;
  try { var st = document.createElement('style'); st.textContent = 'a[href^="client.html"],a[href^="portal.html"],a[href^="refer.html"],a[href^="reports.html"],#mirRefer{display:none!important}'; (document.head || document.documentElement).appendChild(st); } catch (e) {}
  // Sent as plain text so the browser delivers it straight to the portal (the portal reads it as JSON).
  function post(body) { try { return _fetch(EP, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: body, keepalive: true, mode: 'cors' }); } catch (e) { return Promise.resolve(new Response('{}')); } }
  // Checkout runs on the portal's address, which can't see this site's saved language or promo code: pass them in the link.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="https://portal.mirfinancialservices.com/checkout.html"]') : null; if (!a) return;
    try { var u = new URL(a.href), r = window.MIR_REF && window.MIR_REF.get && window.MIR_REF.get();
      if (r && r.code && !u.searchParams.get('code')) u.searchParams.set('code', r.code);
      if (localStorage.getItem('mirLang') === 'fa') u.searchParams.set('lang', 'fa');
      a.href = u.toString(); } catch (x) {}
  }, true);
  var _fetch = window.fetch.bind(window);
  window.fetch = function (u, o) { if (u === EP && o && typeof o.body === 'string') return post(o.body); return _fetch(u, o); };
  if (navigator.sendBeacon) { var _b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (u, d) { if (u === EP) { if (d && d.text) { d.text().then(function (t) { _b(EP, new Blob([t], { type: 'text/plain;charset=UTF-8' })); }); return true; } if (typeof d === 'string') return _b(EP, new Blob([d], { type: 'text/plain;charset=UTF-8' })); } return _b(u, d); }; }
})();
