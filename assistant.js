/* Mir Financial: assistant, WhatsApp and lead capture. Works on every page. */
(function () {
  var CFG = window.MIR_CONFIG || {};
  var KB = window.MIR_KB || { entries: [], suggest: { en: [], fa: [] }, services: { en: [], fa: [] } };
  var WA = (CFG.whatsapp || '13435585062').replace(/\D/g, '');

  var CITIES = [
    ['Ontario', ['Ottawa', 'Toronto', 'Mississauga', 'Brampton', 'Hamilton', 'London', 'Markham', 'Vaughan', 'Richmond Hill', 'Oakville', 'Burlington', 'Kitchener', 'Waterloo', 'Cambridge', 'Guelph', 'Windsor', 'Oshawa', 'Barrie', 'St. Catharines', 'Kingston', 'Sudbury', 'Thunder Bay', 'Kanata', 'Orléans', 'Nepean']],
    ['Quebec', ['Montréal', 'Gatineau', 'Québec City', 'Laval', 'Longueuil', 'Sherbrooke']],
    ['British Columbia', ['Vancouver', 'Surrey', 'Burnaby', 'Richmond', 'Coquitlam', 'North Vancouver', 'Victoria', 'Kelowna']],
    ['Alberta', ['Calgary', 'Edmonton', 'Red Deer', 'Lethbridge']],
    ['Manitoba', ['Winnipeg', 'Brandon']],
    ['Saskatchewan', ['Saskatoon', 'Regina']],
    ['Nova Scotia', ['Halifax']],
    ['New Brunswick', ['Moncton', 'Saint John', 'Fredericton']],
    ['Newfoundland and Labrador', ["St. John's"]],
    ['Prince Edward Island', ['Charlottetown']],
    ['Territories', ['Whitehorse', 'Yellowknife', 'Iqaluit']]
  ];

  var S = {
    en: {
      dockChat: 'Ask Mir', dockWa: 'WhatsApp', dockBook: 'Book', title: 'Mir assistant', ai: 'AI', close: 'Close',
      gateWa: 'Before you message us', gateShare: 'Where should Amir send it?',
      confTitle: 'You’re messaging Mir Financial as', confTopic: 'About', confGo: 'Open WhatsApp', confEdit: 'Not you? Edit details', confNote: 'Amir sees these details with your message, so he can answer you properly.',
      lName: 'Name', lCity: 'Location', lWa: 'WhatsApp', lEmail: 'Email', lLang: 'Language',
      sharedTitle: 'Sent to Amir', sharedP: 'He’ll look at your result and reply by WhatsApp or email, usually within 5 business hours.', sharedWa: 'Also message on WhatsApp', sendShare: 'Send my result',
      gateTitle: 'Before we start', gateSub: 'A few details so Amir can follow up with you. It takes 20 seconds.',
      name: 'Full name', city: 'Location', cityPick: 'Choose your city', otherCity: 'Other city in Canada', outside: 'Outside Canada',
      wa: 'WhatsApp number', email: 'Email address', lang: 'Preferred language', svc: 'What are you asking about?', svcPick: 'Choose a service',
      langs: ['English', 'Persian (Farsi)', 'French', 'Other'],
      consent: 'Yes, Mir Financial may send me tax tips and updates by email or WhatsApp. I can unsubscribe at any time.',
      privacy: 'Chats are saved to your file and reviewed by Mir Financial staff, and used only to serve you. Please don’t share your SIN or account numbers.',
      startChat: 'Start chat', toWa: 'Continue to WhatsApp', required: 'Please fill in this field.', badEmail: 'Please enter a valid email.', badPhone: 'Please enter a valid phone number, with area code.',
      notYou: 'Edit my details', disclaimer: 'I’m an AI assistant. I give general information from CRA guides, not advice for your situation. Amir reviews every conversation.',
      hello: function (n) { return 'Hi ' + n + ', I can answer common tax questions from official CRA guides. What would you like to know?'; },
      placeholder: 'Type your question…', send: 'Send', sources: 'Official source', related: 'Related service', guide: 'Read the guide',
      fallback: 'I don’t have a reliable answer to that in my guides, so I’d rather not guess. Amir can answer it directly.',
      handoff: 'Talk to Amir on WhatsApp', book: 'Book a free review', also: 'You might also ask',
      waDone: 'WhatsApp is opening in a new tab with your details filled in. If it didn’t open, use the button below.', waAgain: 'Open WhatsApp', orAsk: 'Or ask the assistant',
      waMsg: function (l, extra) { return 'Hi Mir Financial, I’m ' + l.name + ' from ' + l.city + '.\nI’d like help with: ' + l.service + '\nWhatsApp: ' + l.whatsapp + '\nEmail: ' + l.email + '\nPreferred language: ' + l.language + (extra ? '\n\n' + extra : '') + '\n\n'; },
      thinking: 'Checking the guides…', liveErr: 'The assistant is busy. Here is what the guides say:'
    },
    fa: {
      dockChat: 'پرسش از میر', dockWa: 'واتس‌اپ', dockBook: 'رزرو', title: 'دستیار میر', ai: 'هوش مصنوعی', close: 'بستن',
      gateWa: 'پیش از پیام دادن', gateShare: 'امیر نتیجه را کجا بفرستد؟',
      confTitle: 'شما با این مشخصات به میر فایننشال پیام می‌دهید', confTopic: 'موضوع', confGo: 'باز کردن واتس‌اپ', confEdit: 'شما نیستید؟ ویرایش', confNote: 'امیر این اطلاعات را همراه پیام شما می‌بیند تا بتواند درست پاسخ دهد.',
      lName: 'نام', lCity: 'محل سکونت', lWa: 'واتس‌اپ', lEmail: 'ایمیل', lLang: 'زبان',
      sharedTitle: 'برای امیر ارسال شد', sharedP: 'نتیجه شما را بررسی می‌کند و معمولاً ظرف ۵ ساعت کاری با واتس‌اپ یا ایمیل پاسخ می‌دهد.', sharedWa: 'پیام در واتس‌اپ هم بدهم', sendShare: 'ارسال نتیجه',
      gateTitle: 'پیش از شروع', gateSub: 'چند اطلاعات کوتاه تا امیر بتواند پیگیری کند. ۲۰ ثانیه طول می‌کشد.',
      name: 'نام و نام خانوادگی', city: 'محل سکونت', cityPick: 'شهر خود را انتخاب کنید', otherCity: 'شهر دیگری در کانادا', outside: 'خارج از کانادا',
      wa: 'شماره واتس‌اپ', email: 'ایمیل', lang: 'زبان ترجیحی', svc: 'درباره چه موضوعی می‌پرسید؟', svcPick: 'یک خدمت را انتخاب کنید',
      langs: ['انگلیسی', 'فارسی', 'فرانسوی', 'دیگر'],
      consent: 'بله، میر فایننشال می‌تواند نکات و اخبار مالیاتی را با ایمیل یا واتس‌اپ برایم بفرستد. هر زمان بخواهم می‌توانم لغو کنم.',
      privacy: 'گفت‌وگوها در پرونده شما ذخیره و توسط کارکنان میر فایننشال بررسی می‌شود و فقط برای خدمت به شما استفاده می‌شود. لطفاً شماره بیمه اجتماعی یا شماره حساب ننویسید.',
      startChat: 'شروع گفتگو', toWa: 'ادامه در واتس‌اپ', required: 'لطفاً این قسمت را پر کنید.', badEmail: 'لطفاً ایمیل معتبر وارد کنید.', badPhone: 'لطفاً شماره تلفن معتبر با کد منطقه وارد کنید.',
      notYou: 'ویرایش اطلاعات', disclaimer: 'من دستیار هوش مصنوعی هستم. اطلاعات عمومی از راهنماهای اداره درآمد کانادا می‌دهم، نه توصیه برای شرایط شما. امیر همه گفتگوها را بررسی می‌کند.',
      hello: function (n) { return 'سلام ' + n + '، می‌توانم به پرسش‌های رایج مالیاتی از روی راهنماهای رسمی اداره درآمد کانادا پاسخ دهم. چه می‌خواهید بدانید؟'; },
      placeholder: 'سؤال خود را بنویسید…', send: 'ارسال', sources: 'منبع رسمی', related: 'خدمت مرتبط', guide: 'خواندن راهنما',
      fallback: 'برای این سؤال پاسخ مطمئنی در راهنماهایم ندارم و ترجیح می‌دهم حدس نزنم. امیر می‌تواند مستقیم پاسخ دهد.',
      handoff: 'گفتگو با امیر در واتس‌اپ', book: 'رزرو بررسی رایگان', also: 'شاید بخواهید بپرسید',
      waDone: 'واتس‌اپ در زبانه جدید با اطلاعات شما باز می‌شود. اگر باز نشد، از دکمه زیر استفاده کنید.', waAgain: 'باز کردن واتس‌اپ', orAsk: 'یا از دستیار بپرسید',
      waMsg: function (l, extra) { return 'سلام میر فایننشال، من ' + l.name + ' از ' + l.city + ' هستم.\nموضوع: ' + l.service + '\nواتس‌اپ: ' + l.whatsapp + '\nایمیل: ' + l.email + '\nزبان ترجیحی: ' + l.language + (extra ? '\n\n' + extra : '') + '\n\n'; },
      thinking: 'در حال بررسی راهنماها…', liveErr: 'دستیار مشغول است. این چیزی است که راهنماها می‌گویند:'
    }
  };

  function L() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function T() { return S[L()]; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ---------- styles ---------- */
  var css = '' +
    '.mira-dock,.mira-panel{font-family:Outfit,Vazirmatn,system-ui,-apple-system,"Segoe UI",sans-serif!important;letter-spacing:0}html[lang=fa] .mira-dock,html[lang=fa] .mira-panel{font-family:Vazirmatn,Outfit,system-ui,sans-serif!important}.mira-dock *,.mira-panel *{font-family:inherit!important;box-sizing:border-box}' +
    '.mira-dock{position:fixed;bottom:22px;inset-inline-end:22px;z-index:9998;display:flex;flex-direction:column;align-items:flex-end;gap:10px}' +
    '[dir=rtl] .mira-dock{align-items:flex-start}' +
    '.mira-btn{display:flex;align-items:center;gap:10px;border:0;cursor:pointer;font:inherit;font-size:15px;font-weight:500;border-radius:999px;padding:0 20px 0 14px;height:54px;box-shadow:0 14px 34px rgba(15,23,42,.22);transition:transform .25s ease}' +
    '.mira-btn:hover{transform:translateY(-2px)}.mira-btn:focus-visible{outline:3px solid #0F172A;outline-offset:3px}' +
    '.mira-chat{background:linear-gradient(135deg,#3B6CF6,#163FB0);color:#fff}.mira-wa{background:#15803D;color:#fff}@media (min-width:641px){.mira-wa{width:54px;padding:0;justify-content:center}.mira-wal{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}' +
    '.mira-ic{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center}' +
    '.mira-panel{position:fixed;bottom:22px;inset-inline-end:22px;z-index:9999;width:min(400px,calc(100vw - 24px));height:min(680px,calc(100vh - 44px));background:#fff;border-radius:26px;box-shadow:0 30px 80px rgba(15,23,42,.30);display:flex;flex-direction:column;overflow:hidden;color:#0F172A;animation:miraIn .35s cubic-bezier(.2,.7,.1,1)}' +
    '@keyframes miraIn{from{opacity:0;transform:translateY(20px) scale(.98)}}' +
    '@media (prefers-reduced-motion: reduce){.mira-panel{animation:none}.mira-btn{transition:none}}' +
    '.mira-head{display:flex;align-items:center;gap:10px;padding:14px 14px 14px 18px;background:#0B2A6B;color:#fff}' +
    '.mira-av{width:38px;height:38px;flex:0 0 38px;display:flex}' +
    '.mira-badge{font-size:11px;font-weight:600;background:#9CC3FF;color:#0B2A6B;border-radius:6px;padding:2px 6px;margin-inline-start:6px}' +
    '.mira-x{margin-inline-start:auto;width:40px;height:40px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:20px;cursor:pointer}' +
    '.mira-hwa{height:40px;border-radius:12px;border:0;background:#15803D;color:#fff;font:inherit;font-size:13px;font-weight:500;padding:0 12px;cursor:pointer}' +
    '.mira-body{flex:1;overflow:auto;padding:16px;background:#F6F8FB}' +
    '.mira-note{font-size:12px;line-height:1.5;color:#526077;background:#EEF1F6;border-radius:12px;padding:10px 12px;margin-bottom:12px}' +
    '.mira-m{max-width:88%;margin:0 0 10px;padding:12px 14px;border-radius:18px;font-size:15px;line-height:1.55;white-space:pre-wrap}' +
    '.mira-bot{background:#fff;border:1px solid #E9EDF3;border-end-start-radius:6px}.mira-user{background:#1F5BE0;color:#fff;margin-inline-start:auto;border-end-end-radius:6px}' +
    '.mira-src{margin-top:10px;padding-top:8px;border-top:1px dashed #DDE3EC;font-size:13px}.mira-src a{color:#1F5BE0}.mira-src div{margin-top:4px}' +
    '.mira-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}.mira-chip{border:1px solid #CFD7E3;background:#fff;border-radius:999px;padding:8px 12px;font:inherit;font-size:13px;cursor:pointer;color:#0F172A;min-height:36px}' +
    '.mira-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.mira-a{display:inline-flex;align-items:center;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:500;text-decoration:none;cursor:pointer;border:0;font-family:inherit}' +
    '.mira-a.wa{background:#E7F7EE;color:#0B6B3A}.mira-a.bk{background:#E6EEFF;color:#1F5BE0}' +
    '.mira-foot{display:flex;gap:8px;padding:12px;border-top:1px solid #E9EDF3;background:#fff}' +
    '.mira-in{flex:1;border:1px solid #CFD7E3;border-radius:14px;padding:12px 14px;font:inherit;font-size:15px;min-height:46px}' +
    '.mira-send{border:0;border-radius:14px;background:#1F5BE0;color:#fff;font:inherit;font-weight:500;padding:0 16px;cursor:pointer;min-height:46px}' +
    '.mira-form{display:flex;flex-direction:column;gap:12px}.mira-form label{font-size:13px;font-weight:500;display:block;margin-bottom:4px}' +
    '.mira-form input[type=text],.mira-form input[type=email],.mira-form input[type=tel],.mira-form select{width:100%;box-sizing:border-box;border:1px solid #CFD7E3;border-radius:12px;padding:11px 12px;font:inherit;font-size:15px;background:#fff;color:#0F172A;min-height:46px}' +
    '.mira-form .err{color:#B42318;font-size:12px;margin-top:4px;display:none}.mira-form .bad .err{display:block}.mira-form .bad input,.mira-form .bad select{border-color:#B42318}' +
    '.mira-ck{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.5;color:#344054}.mira-ck input{width:18px;height:18px;margin-top:2px;flex:0 0 18px}' +
    '.mira-go{border:0;border-radius:14px;background:linear-gradient(135deg,#3B6CF6,#163FB0);color:#fff;font:inherit;font-size:16px;font-weight:500;min-height:50px;cursor:pointer}.mira-go.wa{background:#15803D}' +
    '.mira-book{display:none;background:#0F172A;color:#fff;text-decoration:none}' +
    '.mira-card{background:#fff;border:1px solid #E9EDF3;border-radius:18px;padding:16px;font-size:14px;line-height:1.6}.mira-card dt{color:#526077;font-size:12px}.mira-card dd{margin:0 0 8px;font-weight:500;font-size:15px}' +
    '.mira-h{font-size:21px;font-weight:400;letter-spacing:-.01em;line-height:1.25}' +
    '@media (max-width:640px){.mira-dock{inset-inline:0;bottom:0;flex-direction:row;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);backdrop-filter:blur(12px);box-shadow:0 -8px 30px rgba(15,23,42,.10)}.mira-dock .mira-btn{flex:1;justify-content:center;height:48px;padding:0 8px;gap:6px;font-size:14px;white-space:nowrap;box-shadow:none;width:auto!important}.mira-book{display:flex}.mira-panel{inset:0;width:100%;height:100%;border-radius:0}body{padding-bottom:72px}}' +
    '.mira-small{font-size:12px;color:#526077;line-height:1.5}.mira-link{background:none;border:0;color:#1F5BE0;font:inherit;font-size:13px;cursor:pointer;padding:0;text-decoration:underline}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- state ---------- */
  var lead = store('mirLead');
  var session = null;
  var panel = null, mode = null, pendingIntent = 'chat';

  function newSession() {
    session = { id: 'S' + Date.now().toString(36), startedAt: new Date().toISOString(), page: location.pathname.split('/').pop() || 'index.html', siteLanguage: L(), lead: lead, events: [] };
  }
  function log(type, text, extra) {
    if (!session) newSession();
    session.lead = lead;
    session.ref = window.MIR_REF ? MIR_REF.get() : null;
    var ev = { at: new Date().toISOString(), type: type, text: text };
    if (extra) for (var k in extra) ev[k] = extra[k];
    session.events.push(ev);
    saveReport(type);
  }
  /* Reports: saved in this browser, and sent to the report endpoint (email + WhatsApp to the owner) when one is set.
     Important events notify right away; a chat is summarised when it goes quiet, the panel closes or the page is left. */
  var sendTimer = null, chatDirty = false;
  var NOW = { lead: 1, whatsapp: 1, tool: 1 };
  function saveReport(type) {
    var all = store('mirReports') || [];
    var i = all.findIndex(function (r) { return r.id === session.id; });
    if (i >= 0) all[i] = session; else all.unshift(session);
    store('mirReports', all.slice(0, 50));
    if (NOW[type]) { chatDirty = false; postReport(type); }
    else if (type === 'user' || type === 'bot') { chatDirty = true; clearTimeout(sendTimer); sendTimer = setTimeout(function () { flush('chat-idle'); }, 120000); }
  }
  function postReport(reason, beacon) {
    if (!CFG.reportEndpoint || !session) return;
    var body = JSON.stringify(Object.assign({}, session, { notify: reason || '', ref: window.MIR_REF ? MIR_REF.get() : null }));
    try {
      if (beacon && navigator.sendBeacon) navigator.sendBeacon(CFG.reportEndpoint, new Blob([body], { type: 'application/json' }));
      else fetch(CFG.reportEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true });
    } catch (e) {}
  }
  function flush(reason, beacon) { if (chatDirty && session) { chatDirty = false; clearTimeout(sendTimer); postReport(reason, beacon); } }
  window.addEventListener('pagehide', function () { flush('chat-end', true); });

  /* ---------- dock ---------- */
  var dock = document.createElement('div');
  dock.className = 'mira-dock';
  function renderDock() {
    var t = T();
    dock.innerHTML = '<a class="mira-btn mira-book" href="contact.html#book">' + esc(t.dockBook) + '</a>' +
      '<button type="button" class="mira-btn mira-wa" data-wa="1" aria-label="' + esc(t.dockWa) + '" title="' + esc(t.dockWa) + '"><span class="mira-ic" style="background:none">' + waSvg(22) + '</span><span class="mira-wal">' + esc(t.dockWa) + '</span></button>' +
      '<button type="button" class="mira-btn mira-chat" data-chat="1"><span class="mira-ic">' + chatSvg() + '</span>' + esc(t.dockChat) + '</button>';
  }
  function waSvg(s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"></path></svg>'; }
  function logoSvg() { return '<svg width="38" height="38" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#1F5BE0"></rect><path d="M8.5 22v-6.5a3.6 3.6 0 0 1 7.2 0V22m0-6.5a3.6 3.6 0 0 1 7.2 0V22" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round"></path></svg>'; }
  function chatSvg() { return '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M4 5h16v11H9l-5 4z"></path></svg>'; }
  document.body.appendChild(dock);
  renderDock();

  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wa]');
    var c = e.target.closest('[data-chat]');
    if (w) { e.preventDefault(); open('wa'); }
    else if (c) { e.preventDefault(); open('chat'); }
  });

  var shareExtra = '';
  function open(intent) {
    pendingIntent = intent;
    if (!session) newSession();
    if (!lead) return showPanel('gate');
    if (intent === 'wa') return showPanel('waConfirm');
    showPanel('chat');
  }
  function close() { if (panel) { panel.remove(); panel = null; dock.style.display = ''; flush('chat-end'); } }
  var pendingQ = '';
  window.MIR = {
    ask: function (q) { pendingQ = q || ''; open('chat'); },
    answer: function (q) { return answerFor(q); },
    share: function (r) {
      if (!session) newSession();
      var lines = (r.lines || []).join('\n');
      shareExtra = 'My result from “' + r.title + '”:\n' + lines;
      session.pendingTool = { tool: r.tool, title: r.title, lines: r.lines || [] };
      pendingIntent = 'share';
      if (!lead) return showPanel('gate');
      sendShare();
    }
  };
  function sendShare() {
    var p = session.pendingTool; if (!p) return showPanel('chat');
    delete session.pendingTool;
    log('tool', p.title, { lines: p.lines, tool: p.tool });
    showPanel('shared');
  }

  function showPanel(m) {
    mode = m;
    if (!panel) { panel = document.createElement('div'); panel.className = 'mira-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false'); document.body.appendChild(panel); dock.style.display = 'none'; }
    var t = T();
    panel.setAttribute('aria-label', t.title);
    var head = '<div class="mira-head"><div class="mira-av">' + logoSvg() + '</div><div><div style="font-weight:600;font-size:15px">' + esc(t.title) + '<span class="mira-badge">' + esc(t.ai) + '</span></div><div style="font-size:12px;opacity:.85">Mir Financial · Ottawa</div></div>' +
      (lead ? '<button type="button" class="mira-hwa" data-panel-wa="1">' + waSvg(14) + ' WhatsApp</button>' : '') +
      '<button type="button" class="mira-x" aria-label="' + esc(t.close) + '" data-close="1">×</button></div>';
    if (m === 'gate') panel.innerHTML = head + '<div class="mira-body">' + gateHtml() + '</div>';
    else if (m === 'waConfirm') {
      var svcOpts = KB.services[L()].map(function (sv, i) { var v = KB.services.en[i]; return '<option value="' + esc(v) + '"' + (lead.service === v ? ' selected' : '') + '>' + esc(sv) + '</option>'; }).join('');
      panel.innerHTML = head + '<div class="mira-body"><div class="mira-h" style="margin-bottom:12px">' + esc(t.confTitle) + '</div><dl class="mira-card" style="margin:0">' +
        [[t.lName, lead.name], [t.lCity, lead.city], [t.lWa, lead.whatsapp], [t.lEmail, lead.email], [t.lLang, lead.language]].map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') +
        '</dl><div class="mira-form" style="margin-top:14px"><div><label for="mc-svc">' + esc(t.confTopic) + '</label><select id="mc-svc">' + svcOpts + '</select></div>' +
        '<p class="mira-small" style="margin:0">' + esc(t.confNote) + '</p><button type="button" class="mira-go wa" data-conf-go="1">' + esc(t.confGo) + '</button>' +
        '<button type="button" class="mira-link" data-edit="1" style="align-self:flex-start">' + esc(t.confEdit) + '</button></div></div>';
    }
    else if (m === 'shared') {
      panel.innerHTML = head + '<div class="mira-body"><div class="mira-m mira-bot"><div class="mira-h">' + esc(t.sharedTitle) + ' ✓</div><div style="margin-top:6px">' + esc(t.sharedP) + '</div><div class="mira-acts"><button type="button" class="mira-a wa" data-share-wa="1">' + esc(t.sharedWa) + '</button><button type="button" class="mira-a bk" data-to-chat="1">' + esc(t.orAsk) + '</button></div></div></div>';
    }
    else if (m === 'wa') panel.innerHTML = head + '<div class="mira-body"><div class="mira-m mira-bot">' + esc(t.waDone) + '<div class="mira-acts"><a class="mira-a wa" href="' + waLink() + '" target="_blank" rel="noopener" data-wa-direct="1">' + esc(t.waAgain) + '</a><button type="button" class="mira-a bk" data-to-chat="1">' + esc(t.orAsk) + '</button></div></div></div>';
    else {
      panel.innerHTML = head + '<div class="mira-body" id="mira-log" aria-live="polite"><div class="mira-note">' + esc(t.disclaimer) + ' <button type="button" class="mira-link" data-edit="1">' + esc(t.notYou) + '</button></div></div>' +
        '<form class="mira-foot" id="mira-ask"><label for="mira-q" style="position:absolute;left:-9999px">' + esc(t.placeholder) + '</label><input id="mira-q" class="mira-in" autocomplete="off" placeholder="' + esc(t.placeholder) + '"><button class="mira-send" type="submit">' + esc(t.send) + '</button></form>';
      var logEl = panel.querySelector('#mira-log');
      var past = session.events.filter(function (e) { return e.type === 'user' || e.type === 'bot'; });
      if (!past.length) { botMsg({ text: t.hello(lead.name.split(' ')[0]) }, true); if (!pendingQ) chips(KB.suggest[L()]); }
      else past.forEach(function (e) { e.type === 'user' ? userMsg(e.text, true) : botMsg(e.render || { text: e.text }, true); });
      panel.querySelector('#mira-ask').addEventListener('submit', function (ev) { ev.preventDefault(); var q = panel.querySelector('#mira-q'); var v = q.value.trim(); if (!v) return; q.value = ''; ask(v); });
      if (pendingQ) { var pq = pendingQ; pendingQ = ''; setTimeout(function () { ask(pq); }, 60); }
      setTimeout(function () { var q = panel.querySelector('#mira-q'); if (q) q.focus(); }, 50);
      logEl.scrollTop = logEl.scrollHeight;
    }
    panel.querySelector('[data-close]').addEventListener('click', close);
    var hw = panel.querySelector('[data-panel-wa]'); if (hw) hw.addEventListener('click', function () { showPanel('waConfirm'); });
    var cg = panel.querySelector('[data-conf-go]'); if (cg) cg.addEventListener('click', function () { var sv = panel.querySelector('#mc-svc'); if (sv && sv.value !== lead.service) { lead.service = sv.value; store('mirLead', lead); } goWhatsApp(); showPanel('wa'); });
    var sw = panel.querySelector('[data-share-wa]'); if (sw) sw.addEventListener('click', function () { goWhatsApp(shareExtra); showPanel('wa'); });
    var tc = panel.querySelector('[data-to-chat]'); if (tc) tc.addEventListener('click', function () { showPanel('chat'); });
    var wd = panel.querySelector('[data-wa-direct]'); if (wd) wd.addEventListener('click', function () { log('whatsapp', 'Opened WhatsApp again'); });
    var ed = panel.querySelector('[data-edit]'); if (ed) ed.addEventListener('click', function () { if (m !== 'waConfirm') pendingIntent = 'chat'; showPanel('gate'); });
    if (m === 'gate') bindGate();
  }

  /* ---------- lead form ---------- */
  function gateHtml() {
    var t = T(), lg = L();
    var cities = '<option value="">' + esc(t.cityPick) + '</option>' + CITIES.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (c) { return '<option value="' + esc(c + ', ' + g[0]) + '">' + esc(c) + '</option>'; }).join('') + '</optgroup>'; }).join('') +
      '<option value="Other city in Canada">' + esc(t.otherCity) + '</option><option value="Outside Canada">' + esc(t.outside) + '</option>';
    var svcs = '<option value="">' + esc(t.svcPick) + '</option>' + KB.services[lg].map(function (s, i) { return '<option value="' + esc(KB.services.en[i]) + '">' + esc(s) + '</option>'; }).join('');
    var langs = t.langs.map(function (l, i) { var v = S.en.langs[i]; var sel = (lg === 'fa' ? i === 1 : i === 0) ? ' selected' : ''; return '<option value="' + esc(v) + '"' + sel + '>' + esc(l) + '</option>'; }).join('');
    var p = lead || {};
    function f(id, label, type, extra) { return '<div class="fld" data-f="' + id + '"><label for="mf-' + id + '">' + esc(label) + '</label><input id="mf-' + id + '" type="' + type + '" ' + (extra || '') + ' value="' + esc(p[id] || '') + '"><div class="err"></div></div>'; }
    return '<div class="mira-h">' + esc(pendingIntent === 'share' ? t.gateShare : pendingIntent === 'wa' ? t.gateWa : t.gateTitle) + '</div><p class="mira-small" style="margin:6px 0 14px">' + esc(t.gateSub) + '</p>' +
      '<form class="mira-form" id="mira-gate" novalidate>' +
      f('name', t.name, 'text', 'autocomplete="name"') +
      '<div class="fld" data-f="city"><label for="mf-city">' + esc(t.city) + '</label><select id="mf-city">' + cities + '</select><div class="err"></div></div>' +
      f('whatsapp', t.wa, 'tel', 'autocomplete="tel" inputmode="tel" placeholder="(613) 555-0123"') +
      f('email', t.email, 'email', 'autocomplete="email"') +
      '<div class="fld" data-f="language"><label for="mf-language">' + esc(t.lang) + '</label><select id="mf-language">' + langs + '</select><div class="err"></div></div>' +
      '<div class="fld" data-f="service"><label for="mf-service">' + esc(t.svc) + '</label><select id="mf-service">' + svcs + '</select><div class="err"></div></div>' +
      '<label class="mira-ck"><input type="checkbox" id="mf-consent">' + esc(t.consent) + '</label>' +
      '<p class="mira-small" style="margin:0">' + esc(t.privacy) + '</p>' +
      '<button class="mira-go' + (pendingIntent === 'wa' ? ' wa' : '') + '" type="submit">' + esc(pendingIntent === 'wa' ? t.toWa : pendingIntent === 'share' ? t.sendShare : t.startChat) + '</button></form>';
  }
  function bindGate() {
    var form = panel.querySelector('#mira-gate'), t = T();
    if (lead) { ['city', 'language', 'service'].forEach(function (k) { var el = form.querySelector('#mf-' + k); if (lead[k]) el.value = lead[k]; }); form.querySelector('#mf-consent').checked = !!lead.consent; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = {}; var ok = true;
      ['name', 'city', 'whatsapp', 'email', 'language', 'service'].forEach(function (k) {
        var el = form.querySelector('#mf-' + k); var box = form.querySelector('[data-f="' + k + '"]'); var val = (el.value || '').trim(); var msg = '';
        if (!val) msg = t.required;
        else if (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = t.badEmail;
        else if (k === 'whatsapp' && val.replace(/\D/g, '').length < 10) msg = t.badPhone;
        box.classList.toggle('bad', !!msg); box.querySelector('.err').textContent = msg; if (msg) ok = false; v[k] = val;
      });
      if (!ok) { var first = form.querySelector('.bad input, .bad select'); if (first) first.focus(); return; }
      v.consent = form.querySelector('#mf-consent').checked;
      v.consentText = v.consent ? S.en.consent : '';
      v.capturedAt = new Date().toISOString();
      lead = v; store('mirLead', lead);
      log('lead', 'Contact details submitted', { intent: pendingIntent });
      if (pendingIntent === 'wa') { goWhatsApp(); showPanel('wa'); } else if (pendingIntent === 'share') sendShare(); else showPanel('chat');
    });
  }

  /* ---------- WhatsApp ---------- */
  var lastExtra = '';
  function waLink(extra) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(S[L()].waMsg(lead || { name: '', city: '', service: '', language: '', email: '', whatsapp: '' }, extra == null ? lastExtra : extra)); }
  function goWhatsApp(extra) { lastExtra = extra || ''; log('whatsapp', 'Opened WhatsApp chat with Mir', { topic: lead && lead.service, page: location.pathname.split('/').pop() || 'index.html' }); window.open(waLink(lastExtra), '_blank', 'noopener'); }

  /* ---------- chat ---------- */
  function norm(s) { return (' ' + String(s).toLowerCase().replace(/[\u200c\u200f]/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[’'`]/g, '\'').replace(/[^\p{L}\p{N}$'\/ ]+/gu, ' ').replace(/\s+/g, ' ') + ' '); }
  var STOP = { en: ' the a an and or of to in for on is are do i my me you your can what how when with at it be if this that does should have has from much get about there will just ', fa: ' و در به از که این را با برای است آیا من یک چه می ها هم ' };
  function search(q) {
    var lg = L(), nq = norm(q), scored = [];
    KB.entries.forEach(function (e) {
      var sc = 0;
      var hits = 0;
      (e.k[lg] || []).concat(lg === 'fa' ? (e.k.en || []) : []).forEach(function (k) { var nk = norm(k), kk = nk.trim(); if (kk && (nq.indexOf(nk) >= 0 || (/[^\x00-\x7f]/.test(kk) ? nq.indexOf(' ' + kk) >= 0 : (kk.length >= 4 && (nq.indexOf(' ' + kk + 's ') >= 0 || nq.indexOf(' ' + kk + 'es ') >= 0))))) { hits++; sc += nk.trim().indexOf(' ') > 0 ? 3 : (e.weak ? 1 : 2); } });
      if (e.weak && hits < 2) sc = Math.min(sc, 1);
      norm(e.q[lg]).split(' ').forEach(function (w) { if (w.length > 2 && STOP[lg].indexOf(' ' + w + ' ') < 0 && nq.indexOf(' ' + w + ' ') >= 0) sc += 0.6; });
      if (e.weak) sc *= 0.85;
      if (sc > 0) scored.push({ e: e, s: sc });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored;
  }
  function answerFor(q) {
    var lg = L(), t = T(), res = search(q);
    if (!res.length || res[0].s < 2) return { text: t.fallback, fallback: true };
    var e = res[0].e;
    if (/^(prices|book|free|documents|deadlines|persian)$/.test(e.id)) { var sv = res.filter(function (r) { return /^svc-/.test(r.e.id) && r.s >= 2; })[0]; if (sv && sv.s >= res[0].s - 1.5) e = sv.e; }
    var more = res.slice(1, 4).filter(function (r) { return r.s >= 2 && r.e.q[lg] !== e.q[lg]; }).slice(0, 2).map(function (r) { return r.e.q[lg]; });
    return { text: e.a[lg], src: e.src, link: e.link, guide: e.guide, more: more, kb: e.id };
  }
  function ask(q) {
    userMsg(q); log('user', q); if (window.MIR_TRACK) MIR_TRACK.ev('ask', { q: q });
    var t = T();
    if (CFG.chatEndpoint) {
      var hist = session.events.filter(function (e) { return e.type === 'user' || e.type === 'bot'; }).map(function (e) { return { role: e.type === 'user' ? 'user' : 'assistant', content: e.text }; });
      var wait = botMsg({ text: t.thinking });
      fetch(CFG.chatEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lead: lead, language: L(), messages: hist }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) { wait.remove(); var a = { text: d.reply, src: d.sources || [], fallback: !!d.handoff }; botMsg(a); log('bot', a.text, { render: a, mode: 'live' }); })
        .catch(function () { wait.remove(); var a = answerFor(q); a.text = t.liveErr + '\n\n' + a.text; botMsg(a); log('bot', a.text, { render: a, mode: 'guides' }); });
      return;
    }
    var a = answerFor(q);
    setTimeout(function () { botMsg(a); log('bot', a.text, { render: a, matched: a.kb || 'none', mode: 'guides' }); }, 350);
  }
  function userMsg(text, quiet) { var el = document.createElement('div'); el.className = 'mira-m mira-user'; el.textContent = text; append(el); }
  function botMsg(a, quiet) {
    var t = T(), lg = L();
    var el = document.createElement('div'); el.className = 'mira-m mira-bot';
    var h = esc(a.text);
    if (a.src && a.src.length) h += '<div class="mira-src"><strong>' + esc(t.sources) + ':</strong>' + a.src.map(function (s) { return '<div><a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + ' ↗</a></div>'; }).join('') + '</div>';
    if (a.link || a.guide || a.fallback) {
      h += '<div class="mira-acts">';
      if (a.link) h += '<a class="mira-a bk" href="' + esc(a.link.href) + '">' + esc(t.related + ': ' + a.link[lg]) + '</a>';
      if (a.guide) h += '<a class="mira-a bk" href="' + esc(a.guide) + '">' + esc(t.guide) + '</a>';
      if (a.fallback) h += '<button type="button" class="mira-a wa" data-panel-wa2="1">' + esc(t.handoff) + '</button><a class="mira-a bk" href="contact.html#book">' + esc(t.book) + '</a>';
      h += '</div>';
    }
    el.innerHTML = h;
    var b = el.querySelector('[data-panel-wa2]'); if (b) b.addEventListener('click', function () { showPanel('waConfirm'); });
    append(el);
    if (a.more && a.more.length) chips(a.more, t.also);
    return el;
  }
  function chips(list, label) {
    var wrap = document.createElement('div');
    wrap.innerHTML = (label ? '<div class="mira-small" style="margin:2px 0 6px">' + esc(label) + '</div>' : '') + '<div class="mira-chips">' + list.map(function (q) { return '<button type="button" class="mira-chip">' + esc(q) + '</button>'; }).join('') + '</div>';
    wrap.querySelectorAll('.mira-chip').forEach(function (b) { b.addEventListener('click', function () { wrap.remove(); ask(b.textContent); }); });
    append(wrap);
  }
  function append(el) { var logEl = panel && panel.querySelector('#mira-log'); if (!logEl) return; logEl.appendChild(el); logEl.scrollTop = logEl.scrollHeight; }

  /* ---------- language changes ---------- */
  new MutationObserver(function () { renderDock(); if (panel) showPanel(mode); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel && panel.contains(document.activeElement)) close(); });
})();
