/* Mir Financial: "Request this service" from any price box.
   Any element with data-request="<service name>" (and optional data-request-price) opens a short form.
   The request is saved as an inquiry (reports.html), sent to Mir by email and WhatsApp, and the client
   gets a confirmation email promising a reply within 5 business hours (Mon-Fri, 9-5 Ottawa time). */
(function () {
  var CFG = window.MIR_CONFIG || {};
  var HOURS = CFG.replyHours || 5;
  function L() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function fd(s) { return L() === 'fa' ? String(s).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }) : String(s); }

  var T = {
    en: {
      kick: 'Request this service', h: 'Start your request', p: 'Send this and Amir replies by email within {h} business hours, with what he needs from you and a fixed price.',
      name: 'Full name', email: 'Email', phone: 'Phone or WhatsApp (optional)', lang: 'Preferred language', langs: ['English', 'Persian (Farsi)'],
      msg: 'Anything we should know? (optional)', msgPh: 'For example: tax year, a CRA deadline, or how many properties',
      consent: 'Also send me tax tips and deadline reminders from Mir Financial. I can unsubscribe at any time.',
      priv: 'Please don’t include your SIN or account numbers. We’ll ask for documents through the secure portal.',
      go: 'Send my request', cancel: 'Cancel', close: 'Close', bad: 'Please enter your name and a valid email.',
      okH: 'Request received', okP: 'Amir will reply to {e} by {t}.', okLocal: 'Saved. In this preview, emails are not sent yet.',
      nextH: 'What happens next', next: ['You get a confirmation email now.', 'Amir reviews your request and replies with the documents he needs and a fixed price.', 'Nothing is charged until you agree to the price.'],
      wa: 'Need it sooner? WhatsApp us', est: 'Business hours: Monday to Friday, 9 am to 5 pm.',
      askKick: 'Ask a question', askP: 'Write your question below. Amir replies by email within {h} business hours.', askMsg: 'Your question', askPh: 'For example: is this the right service for me, or what would it cost?', askBad: 'Please write your question.', askGo: 'Send my question', askOkH: 'Question received', askNext: ['You get a confirmation email now.', 'Amir reads your question and replies by email.', 'Nothing is charged unless you decide to go ahead.'],
      promo: 'Promo code (optional)', promoPh: 'For example, from an Instagram creator', badCode: 'That promo code isn’t valid. Check it, or leave it empty.', withCode: 'With code {c}: {p}% off Mir’s fee, before tax.', okCode: 'Promo code {c} ({p}% off) is saved with your request.'
    },
    fa: {
      kick: 'درخواست این خدمت', h: 'درخواست خود را شروع کنید', p: 'این را بفرستید تا امیر ظرف {h} ساعت کاری با ایمیل پاسخ دهد؛ با فهرست مدارک لازم و قیمت ثابت.',
      name: 'نام و نام خانوادگی', email: 'ایمیل', phone: 'تلفن یا واتس‌اپ (اختیاری)', lang: 'زبان ترجیحی', langs: ['انگلیسی', 'فارسی'],
      msg: 'چیزی که باید بدانیم؟ (اختیاری)', msgPh: 'مثلاً: سال مالیاتی، مهلت اداره درآمد کانادا یا تعداد ملک‌ها',
      consent: 'نکات مالیاتی و یادآور مهلت‌ها را هم از میر فایننشال برایم بفرستید. هر زمان بخواهم می‌توانم لغو کنم.',
      priv: 'لطفاً SIN یا شماره حساب وارد نکنید. مدارک را از طریق پرتال امن درخواست می‌کنیم.',
      go: 'ارسال درخواست', cancel: 'انصراف', close: 'بستن', bad: 'لطفاً نام و یک ایمیل معتبر وارد کنید.',
      okH: 'درخواست دریافت شد', okP: 'امیر تا {t} به {e} پاسخ می‌دهد.', okLocal: 'ذخیره شد. در این پیش‌نمایش هنوز ایمیل فرستاده نمی‌شود.',
      nextH: 'مراحل بعد', next: ['همین الان ایمیل تأیید می‌گیرید.', 'امیر درخواست را بررسی می‌کند و با فهرست مدارک و قیمت ثابت پاسخ می‌دهد.', 'تا قیمت را نپذیرید هیچ هزینه‌ای گرفته نمی‌شود.'],
      wa: 'زودتر لازم دارید؟ در واتس‌اپ پیام دهید', est: 'ساعات کاری: دوشنبه تا جمعه، ۹ صبح تا ۵ عصر.',
      askKick: 'پرسیدن سؤال', askP: 'سؤالتان را در کادر زیر بنویسید. امیر ظرف {h} ساعت کاری با ایمیل پاسخ می‌دهد.', askMsg: 'سؤال شما', askPh: 'مثلاً: آیا این خدمت برای من مناسب است، یا هزینه‌اش چقدر می‌شود؟', askBad: 'لطفاً سؤالتان را بنویسید.', askGo: 'ارسال سؤال', askOkH: 'سؤال شما دریافت شد', askNext: ['همین الان ایمیل تأیید می‌گیرید.', 'امیر سؤال شما را می‌خواند و با ایمیل پاسخ می‌دهد.', 'تا خودتان تصمیم به شروع نگیرید هیچ هزینه‌ای گرفته نمی‌شود.'],
      promo: 'کد تخفیف (اختیاری)', promoPh: 'مثلاً از یک پیج اینستاگرام', badCode: 'این کد تخفیف معتبر نیست. آن را بررسی کنید یا خالی بگذارید.', withCode: 'با کد {c}: {p}٪ تخفیف روی هزینه میر، پیش از مالیات.', okCode: 'کد تخفیف {c} ({p}٪ تخفیف) همراه درخواست شما ذخیره شد.'
    }
  };

  var css = '.mreq-bg{position:fixed;inset:0;background:rgba(11,20,40,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Outfit,Vazirmatn,system-ui,sans-serif}' +
    '.mreq{background:#fff;color:#0F172A;border-radius:24px;max-width:560px;width:100%;max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 30px 80px rgba(0,0,0,.3)}' +
    '.mreq-top{background:#0B2A6B;color:#fff;padding:22px 24px;border-radius:24px 24px 0 0}.mreq-in{padding:20px 24px 24px}' +
    '.mreq label{display:block;font-size:14px;font-weight:500;margin-top:12px}.mreq input[type=text],.mreq input[type=email],.mreq input[type=tel],.mreq select,.mreq textarea{width:100%;box-sizing:border-box;border:1px solid #CFD7E3;border-radius:12px;padding:11px 12px;font:inherit;font-size:16px;background:#fff;color:#0F172A;min-height:46px;margin-top:6px}' +
    '.mreq textarea{min-height:84px;resize:vertical}.mreq-ck{display:flex!important;gap:10px;align-items:flex-start;font-weight:400!important;line-height:1.45;cursor:pointer}.mreq-ck input{width:18px;height:18px;margin-top:1px;flex:0 0 18px;accent-color:#1F5BE0}' +
    '.mreq-b{font:inherit;font-size:15px;font-weight:500;border:0;cursor:pointer;padding:13px 18px;border-radius:12px;min-height:46px;text-decoration:none;display:inline-flex;align-items:center}' +
    '.mreq-g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px, 100%), 1fr));gap:0 12px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bg = null, last = null, ASK = false;
  function TT() { var t = Object.assign({}, T[L()]); if (ASK) { t.kick = t.askKick; t.p = t.askP; t.msg = t.askMsg; t.msgPh = t.askPh; t.go = t.askGo; t.okH = t.askOkH; t.next = t.askNext; } return t; }
  function close() { if (bg) { bg.remove(); bg = null; document.removeEventListener('keydown', onKey); if (last && last.focus) last.focus(); } }
  function onKey(e) { if (e.key === 'Escape') close(); if (e.key === 'Tab' && bg) { var f = bg.querySelectorAll('button,a,input,select,textarea'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
  function shell(inner, svc, price) {
    var t = TT();
    return '<div class="mreq" role="dialog" aria-modal="true" aria-labelledby="mreq-h" dir="' + (L() === 'fa' ? 'rtl' : 'ltr') + '"><div class="mreq-top"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><div style="font-size:13px;color:#9CC3FF;font-weight:500">' + esc(t.kick) + '</div><div style="font-size:22px;font-weight:500;margin-top:4px">' + esc(svc) + '</div>' + (price ? '<div style="font-size:15px;color:#C8D0DD;margin-top:2px">' + esc(price) + '</div>' : '') + '</div><button type="button" data-mreq-x="1" aria-label="' + esc(t.close) + '" style="background:rgba(255,255,255,.12);border:0;color:#fff;width:36px;height:36px;border-radius:50%;font-size:20px;cursor:pointer;flex:0 0 36px">×</button></div></div><div class="mreq-in">' + inner + '</div></div>';
  }
  function open(svc, price, src, mode) {
    close(); last = document.activeElement; ASK = mode === 'ask';
    var t = TT(), ld = store('mirLead') || {}, rc = store('mirRecsContact') || {}, ref = window.MIR_REF ? MIR_REF.get() : null;
    var langVal = ld.language || (L() === 'fa' ? 'Persian (Farsi)' : 'English');
    var form = '<p id="mreq-h" style="margin:0;font-size:15px;line-height:1.55;color:#344054">' + esc(t.p.replace('{h}', fd(HOURS))) + '</p><form novalidate data-mreq-form="1">' +
      '<label>' + esc(t.name) + '<input type="text" name="n" autocomplete="name" value="' + esc(ld.name || rc.name || '') + '"></label>' +
      '<div class="mreq-g2"><label>' + esc(t.email) + '<input type="email" name="e" autocomplete="email" value="' + esc(ld.email || rc.email || '') + '"></label>' +
      '<label>' + esc(t.phone) + '<input type="tel" name="w" autocomplete="tel" value="' + esc(ld.whatsapp || '') + '"></label></div>' +
      '<label>' + esc(t.lang) + '<select name="l">' + ['English', 'Persian (Farsi)'].map(function (v, i) { return '<option value="' + v + '"' + (v === langVal ? ' selected' : '') + '>' + esc(t.langs[i]) + '</option>'; }).join('') + '</select></label>' +
      '<label>' + esc(t.msg) + '<textarea name="m" maxlength="1200" placeholder="' + esc(t.msgPh) + '"></textarea></label>' +
      '<label>' + esc(t.promo) + '<input type="text" name="p" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(t.promoPh) + '" value="' + esc(ref ? ref.code : '') + '" style="text-transform:uppercase"></label>' +
      (ref ? '<div style="font-size:13px;color:#0F7A68;margin-top:6px">' + esc(t.withCode.replace('{c}', ref.code).replace('{p}', fd(ref.pct))) + '</div>' : '') +
      '<label class="mreq-ck"><input type="checkbox" name="c">' + esc(t.consent) + '</label>' +
      '<div data-mreq-err="1" role="alert" style="color:#B42318;font-size:14px;margin-top:8px"></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px"><button type="submit" class="mreq-b" style="background:#1F5BE0;color:#fff">' + esc(t.go) + '</button><button type="button" data-mreq-x="1" class="mreq-b" style="background:#F3F5F9;color:#0F172A">' + esc(t.cancel) + '</button></div>' +
      '<p style="margin:12px 0 0;font-size:12px;color:#526077;line-height:1.5">' + esc(t.priv) + ' ' + esc(t.est) + '</p></form>';
    bg = document.createElement('div'); bg.className = 'mreq-bg'; bg.innerHTML = shell(form, svc, price);
    document.body.appendChild(bg); document.addEventListener('keydown', onKey);
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-mreq-x]')) close(); if (e.target.closest('[data-mreq-wa]')) { close(); } });
    bg.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); submit(e.target, svc, price, src); });
    setTimeout(function () { var f = bg && bg.querySelector((ld.name || ASK) ? 'textarea' : 'input'); if (f) f.focus(); }, 30);
  }
  function submit(f, svc, price, src) {
    var t = TT(), code = f.p ? f.p.value.trim() : '', cur = window.MIR_REF ? MIR_REF.get() : null;
    if (ASK && !f.m.value.trim()) { f.querySelector('[data-mreq-err]').textContent = t.askBad; return; }
    if (!f.n.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.e.value.trim())) { f.querySelector('[data-mreq-err]').textContent = t.bad; return; }
    if (code && window.MIR_REF && (!cur || MIR_REF.clean(code) !== cur.code)) {
      MIR_REF.apply(code, 'request form').then(function (r) { if (!r) { f.querySelector('[data-mreq-err]').textContent = t.badCode; return; } send(f, svc, price, src); });
      return;
    }
    send(f, svc, price, src);
  }
  function send(f, svc, price, src) {
    var t = TT(), n = f.n.value.trim(), e = f.e.value.trim(), w = f.w.value.trim(), lang = f.l.value, m = f.m.value.trim().slice(0, 1200), c = f.c.checked;
    var ref = window.MIR_REF ? MIR_REF.get() : null;
    var now = Date.now(), B = window.MIR_BIZ, due = B ? B.replyBy(now, HOURS) : now + HOURS * 3600e3;
    var old = store('mirLead') || {};
    var lead = Object.assign({}, old, { name: n, email: e, whatsapp: w || old.whatsapp || '', language: lang, service: svc, consent: c || !!old.consent, consentText: c ? T.en.consent : (old.consentText || '') });
    store('mirRecsContact', { name: n.split(' ')[0], email: e });
    if (old.name) store('mirLead', lead);
    var iso = new Date(now).toISOString();
    var rep = { id: 'Q' + now.toString(36), kind: 'request', status: 'new', ref: ref, startedAt: iso, page: location.pathname.split('/').pop() || 'index.html', siteLanguage: L(), lead: lead,
      events: [{ at: iso, type: 'request', text: (ASK ? 'Question about: ' : 'Requested: ') + svc + (price ? ' (' + price + ')' : '') + (src ? ' · from ' + src : '') + (ref ? ' · promo code ' + ref.code + ' (' + ref.pct + '% off, ' + (ref.handle ? '@' + ref.handle : ref.name) + ')' : ''), lines: m ? [m] : [] }],
      request: { mode: ASK ? 'question' : 'request', service: svc, price: price || '', source: src || '', message: m, promo: ref ? ref.code : '', promoPct: ref ? ref.pct : 0, lang: lang === 'Persian (Farsi)' ? 'fa' : 'en', replyBy: due, consent: c } };
    var all = store('mirReports') || []; all.unshift(rep); store('mirReports', all.slice(0, 50));
    if (CFG.reportEndpoint) { try { fetch(CFG.reportEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ notify: 'request' }, rep)), keepalive: true }); } catch (x) {} }
    var when = B ? B.label(due, L()) : '';
    var wa = 'https://wa.me/' + String(CFG.whatsapp || '13435585062').replace(/\D/g, '') + '?text=' + encodeURIComponent((ASK ? 'Hi Amir, I just sent a question about: ' : 'Hi Amir, I just requested: ') + svc + '. My name is ' + n + '.');
    var ok = '<div aria-live="polite"><div style="display:flex;align-items:center;gap:10px"><span style="width:34px;height:34px;border-radius:50%;background:#E2F3EE;color:#0F7A68;display:flex;align-items:center;justify-content:center;font-weight:600">✓</span><div id="mreq-h" style="font-size:21px;font-weight:500">' + esc(t.okH) + '</div></div>' +
      '<p style="margin:12px 0 0;font-size:16px;line-height:1.55">' + esc(t.okP.replace('{e}', e).replace('{t}', when)) + '</p>' +
      (ref ? '<p style="margin:8px 0 0;font-size:14px;color:#0F7A68;font-weight:500">' + esc(t.okCode.replace('{c}', ref.code).replace('{p}', fd(ref.pct))) + '</p>' : '') +
      (CFG.reportEndpoint ? '' : '<p style="margin:6px 0 0;font-size:13px;color:#8A5A00">' + esc(t.okLocal) + '</p>') +
      '<div style="margin-top:16px;font-size:14px;font-weight:600">' + esc(t.nextH) + '</div><ol style="margin:6px 0 0;padding-inline-start:20px;font-size:15px;line-height:1.6;color:#344054">' + t.next.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px"><button type="button" data-mreq-x="1" class="mreq-b" style="background:#0F172A;color:#fff">' + esc(t.close) + '</button><a href="' + wa + '" target="_blank" rel="noopener" data-mreq-wa="1" class="mreq-b" style="background:#E7F7EE;color:#0B6B3A">' + esc(t.wa) + '</a></div></div>';
    bg.querySelector('.mreq-in').innerHTML = ok;
    var b = bg.querySelector('[data-mreq-x]'); if (b) b.focus();
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-request]');
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    open(el.getAttribute('data-request'), el.getAttribute('data-request-price') || '', el.getAttribute('data-request-src') || (location.pathname.split('/').pop() || ''), el.getAttribute('data-request-mode') || '');
  }, true);
  window.MIR_REQUEST = open;
})();
