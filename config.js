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
  reportEndpoint: 'https://formspree.io/f/moeqwdvl',
  // Anonymous page statistics for the portal (Netlify: '/.netlify/functions/track'). Empty = this browser only.
  trackEndpoint: '',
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

/* Live on GitHub Pages: enquiries go to Mir's Formspree inbox as plain fields; online pay, portals and referrals stay hidden until hosting moves. */
(function () {
  var EP = window.MIR_CONFIG.reportEndpoint;
  try { var st = document.createElement('style'); st.textContent = 'a[href^="checkout.html"],a[href^="client.html"],a[href^="portal.html"],a[href^="refer.html"],a[href^="reports.html"],#mirRefer{display:none!important}'; (document.head || document.documentElement).appendChild(st); } catch (e) {}
  function flat(raw) {
    var r; try { r = JSON.parse(raw); } catch (e) { return null; }
    var ld = r.lead || r.contact || {}, rq = r.request || {};
    var email = ld.email || r.email || '';
    if (!email) return null; // chats with no contact details are not sent
    var ev = (r.events || []).map(function (x) { return (x.text || '') + (x.lines && x.lines.length ? ': ' + x.lines.join(' / ') : ''); }).filter(Boolean);
    var kind = rq.mode === 'question' ? 'Question' : (r.kind || r.notify || 'Enquiry');
    return { _subject: 'Website: ' + kind + (rq.service || ld.service ? ' · ' + (rq.service || ld.service) : '') + ' · ' + (ld.name || ''),
      name: ld.name || '', email: email, _replyto: email, phone_or_whatsapp: ld.whatsapp || ld.phone || '', language: ld.language || '',
      type: kind, service: rq.service || ld.service || '', price_shown: rq.price || '', message: rq.message || '', promo_code: rq.promo || '',
      page: r.page || '', site_language: r.siteLanguage || '', marketing_consent: (rq.consent || ld.consent) ? 'yes' : 'no', details: ev.join('\n').slice(0, 4000) };
  }
  function send(raw) { var f = flat(raw); if (!f) return; return _fetch(EP, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(f), keepalive: true }); }
  var _fetch = window.fetch.bind(window);
  window.fetch = function (u, o) { if (u === EP && o && typeof o.body === 'string') { return send(o.body) || Promise.resolve(new Response('{}')); } return _fetch(u, o); };
  if (navigator.sendBeacon) { var _b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (u, d) { if (u === EP) { if (d && d.text) d.text().then(send); else if (typeof d === 'string') send(d); return true; } return _b(u, d); }; }
})();
