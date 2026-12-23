/* Mir Financial free tools. Each fills an element with data-tool="<id>".
   Rates: 2026 federal (CRA) and the province the visitor picks (province.js), checked December 2026. Estimates only. */
(function () {
  'use strict';
  var R = {
    fed: [[58523, 0.14], [117045, 0.205], [181440, 0.26], [258482, 0.29], [Infinity, 0.33]],
    on: [[53891, 0.0505], [107785, 0.0915], [150000, 0.1116], [220000, 0.1216], [Infinity, 0.1316]],
    bpaMax: 16452, bpaMin: 14829, bpaLo: 181440, bpaHi: 258482, cea: 1501, onBpa: 12989,
    s1: 5818, s2: 7446,
    ympe: 74600, ybe: 3500, cpp: 0.0595, cppBase: 0.0495, yampe: 85000, cpp2: 0.04,
    mie: 68900, ei: 0.0163,
    grossNE: 1.15, fedDtcNE: 0.090301, onDtcNE: 0.029863,
    medMax: 2890, rrspPct: 0.18, rrspMax: 33810,
    ccbU6: 8157, ccb617: 6883
  };

  /* ---------- helpers ---------- */
  function L() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function fd(s) { return L() === 'fa' ? String(s).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }) : String(s); }
  function money(n) { if (!isFinite(n)) n = 0; return fd(new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(Math.round(n))); }
  function pct(n) { return fd((Math.round(n * 1000) / 10).toFixed(1) + '%'); }
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); }).replace(/[^\d.\-]/g, '')); return isFinite(x) ? x : 0; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function brk(x, b) { var t = 0, lo = 0; for (var i = 0; i < b.length; i++) { var hi = b[i][0]; if (x > lo) t += (Math.min(x, hi) - lo) * b[i][1]; lo = hi; } return t; }
  function ohp(x) {
    if (x <= 20000) return 0;
    if (x <= 36000) return Math.min(300, 0.06 * (x - 20000));
    if (x <= 48000) return Math.min(450, 300 + 0.06 * (x - 36000));
    if (x <= 72000) return Math.min(600, 450 + 0.25 * (x - 48000));
    if (x <= 200000) return Math.min(750, 600 + 0.25 * (x - 72000));
    return Math.min(900, 750 + 0.25 * (x - 200000));
  }
  function PV() { return window.MIR_PROV || null; }
  function pc(o) { var M = PV(); return (o && o.prov) || (M ? M.get() : 'ON'); }
  function pd(o) { var M = PV(); return M ? M.P[pc(o)] : null; }
  function cppEmp(e, qc) {
    // Quebec uses the QPP (5.3% base + 1% first additional in 2026); elsewhere CPP 5.95% (4.95% base)
    var rate = qc ? 0.063 : R.cpp, baseR = qc ? 0.053 : R.cppBase;
    var c1 = e > R.ybe ? rate * (Math.min(e, R.ympe) - R.ybe) : 0;
    var c2 = R.cpp2 * Math.max(0, Math.min(e, R.yampe) - R.ympe);
    var base = c1 * baseR / rate;
    return { base: base, enh: c1 - base + c2, total: c1 + c2 };
  }
  /* o: emp (employment income), other (other taxable income), ne (non-eligible dividends received), rrsp, ded (other deductions),
        fc / oc (extra federal / provincial non-refundable credits, in dollars of tax), noEI, prov (two-letter code; default: the visitor's pick) */
  function personal(o) {
    var d = pd(o) || { b: R.on, bpa: R.onBpa, cr: 0.0505, dtc: R.onDtcNE, surtax: [R.s1, R.s2], ohp: true }, qc = !!d.qc;
    var emp = o.emp || 0, gne = (o.ne || 0) * R.grossNE;
    var c = cppEmp(emp, qc), ei = o.noEI ? 0 : (qc ? 0.013 : R.ei) * Math.min(emp, R.mie);
    var qpip = qc && !o.noEI ? 0.0043 * Math.min(emp, 103000) : 0;
    var net = Math.max(0, emp + (o.other || 0) + gne - (o.rrsp || 0) - (o.ded || 0) - c.enh);
    var bpa = net <= R.bpaLo ? R.bpaMax : net >= R.bpaHi ? R.bpaMin : R.bpaMax - (R.bpaMax - R.bpaMin) * (net - R.bpaLo) / (R.bpaHi - R.bpaLo);
    var fed = Math.max(0, brk(net, R.fed) - 0.14 * (bpa + Math.min(R.cea, emp) + c.base + ei + qpip) - (o.fc || 0));
    fed = Math.max(0, fed - R.fedDtcNE * gne);
    if (qc) fed = fed * (1 - 0.165); // Quebec abatement
    var pb = d.bpa === 'fed' ? bpa : d.bpa;
    if (d.bpaOut) pb = pb * Math.max(0, Math.min(1, (d.bpaOut[1] - net) / (d.bpaOut[1] - d.bpaOut[0])));
    var provB = qc ? Math.max(0, brk(net, d.b) - d.cr * pb - (o.oc || 0))
                   : Math.max(0, brk(net, d.b) - d.cr * (pb + c.base + ei) - (o.oc || 0));
    var sur = d.surtax ? 0.2 * Math.max(0, provB - d.surtax[0]) + 0.36 * Math.max(0, provB - d.surtax[1]) : 0;
    var prov = Math.max(0, provB + sur - d.dtc * gne);
    var hp = d.ohp ? ohp(net) : 0;
    return { net: net, fed: fed, on: prov, prov: prov, ohp: hp, tax: fed + prov + hp, cpp: c.total, ei: ei + qpip };
  }
  function corpSB() { var d = pd(); return 0.09 + (d ? d.sb : 0.022); }
  function marginal(o) { var a = personal(o), b = personal(Object.assign({}, o, { other: (o.other || 0) + 1000 })); return (b.tax - a.tax) / 1000; }
  window.MIR_TAX = { personal: personal, marginal: marginal, R: R, corpSB: corpSB };

  var FIELD = 'width:100%;box-sizing:border-box;border:1px solid #CFD7E3;border-radius:12px;padding:11px 12px;font:inherit;font-size:16px;background:#fff;color:#0F172A;min-height:46px';
  var LBL = 'display:block;font-size:14px;font-weight:500;color:#0F172A;margin-bottom:6px;line-height:1.35';
  var GRID = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px, 100%), 1fr));gap:12px';
  function inp(k, label, val, hint) { return '<div><label style="' + LBL + '"><span>' + esc(label) + '</span><input data-k="' + k + '" type="text" inputmode="decimal" value="' + esc(val) + '" style="' + FIELD + ';margin-top:6px"></label>' + (hint ? '<div style="font-size:12px;color:#526077;margin-top:4px">' + esc(hint) + '</div>' : '') + '</div>'; }
  function yn(k, label, on, t) {
    return '<fieldset style="border:0;margin:0;padding:0"><legend style="' + LBL + ';padding:0">' + esc(label) + '</legend><div style="display:inline-flex;background:#EEF1F6;border-radius:12px;padding:4px;gap:4px">' +
      ['1', '0'].map(function (v) { return '<label style="display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:9px;cursor:pointer;font-size:15px;min-height:30px" data-pill="1"><input type="radio" name="' + k + '_' + uid + '" data-k="' + k + '" value="' + v + '"' + ((on ? v === '1' : v === '0') ? ' checked' : '') + ' style="accent-color:#1F5BE0">' + esc(v === '1' ? t.yes : t.no) + '</label>'; }).join('') + '</div></fieldset>';
  }
  function sel(k, label, opts, val) { return '<div><label style="' + LBL + '"><span>' + esc(label) + '</span><select data-k="' + k + '" style="' + FIELD + ';margin-top:6px">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label></div>'; }
  function ck(k, label, on) { return '<label style="display:flex;gap:10px;align-items:flex-start;background:#fff;border-radius:12px;padding:12px 14px;font-size:15px;line-height:1.4;cursor:pointer;min-height:24px"><input type="checkbox" data-k="' + k + '"' + (on ? ' checked' : '') + ' style="width:18px;height:18px;margin-top:1px;accent-color:#1F5BE0;flex:0 0 18px">' + esc(label) + '</label>'; }
  function box(inner) { return '<div aria-live="polite" style="margin-top:16px;background:#fff;border-radius:16px;padding:18px 20px">' + inner + '</div>'; }
  function row(label, value, strong, color) { return '<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;font-size:15px;color:#344054"><span>' + esc(label) + '</span><span style="font-weight:' + (strong ? 600 : 500) + ';color:' + (color || '#0F172A') + ';font-size:' + (strong ? '20px' : '15px') + ';white-space:nowrap">' + value + '</span></div>'; }
  function big(label, value, sub) { return '<div style="font-size:14px;color:#526077">' + esc(label) + '</div><div style="font-size:40px;font-weight:400;color:#0F7A68;line-height:1.1;margin-top:4px">' + value + '</div>' + (sub ? '<div style="font-size:14px;color:#526077;margin-top:6px;line-height:1.5">' + sub + '</div>' : ''); }
  function note(s) { return '<p style="margin:12px 0 0;font-size:13px;line-height:1.55;color:#526077">' + s + '</p>'; }
  function vals(el) {
    var v = {};
    el.querySelectorAll('[data-k]').forEach(function (i) {
      var k = i.getAttribute('data-k');
      if (i.type === 'radio') { if (i.checked) v[k] = i.value === '1'; else if (!(k in v)) v[k] = false; }
      else if (i.type === 'checkbox') v[k] = i.checked;
      else v[k] = i.value;
    });
    return v;
  }
  function shareBar(t) {
    return '<div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center"><button type="button" data-share="1" style="font:inherit;font-size:15px;font-weight:500;border:0;cursor:pointer;background:#0F172A;color:#fff;padding:12px 16px;border-radius:12px;min-height:46px">' + esc(t.share) + '</button><span style="font-size:13px;color:#526077">' + esc(t.shareNote) + '</span></div>';
  }
  var uid = 0;
  function provEn() { var M = PV(); return M ? M.name(null, 'en') : 'Ontario'; }
  var PROVTOOLS = { savings: 1, income: 1, saldiv: 1, incorp: 1, benefits: 1 };
  // Fills {prov}, {sb}, {cppn}, {provextra}, {provben} and {divnote} in a tool's texts for the chosen province.
  function provText(t, lg) {
    var M = PV(), c = M ? M.get() : 'ON', nm = M ? M.name(c, lg) : 'Ontario', fa = lg === 'fa';
    var sbp = pct(corpSB());
    var map = {
      '{prov}': nm, '{sb}': sbp,
      '{cppn}': c === 'QC' ? (fa ? 'QPP، EI و QPIP' : 'QPP, EI and QPIP') : (fa ? 'CPP و EI' : 'CPP and EI'),
      '{provextra}': c === 'ON' ? (fa ? '، سورتکس انتاریو و حق بیمه سلامت انتاریو' : ', the Ontario surtax and the Ontario Health Premium') : c === 'QC' ? (fa ? '، کاهش ۱۶٫۵٪ مالیات فدرال برای ساکنان کبک و اظهارنامه جداگانه کبک' : ', the 16.5% federal abatement for Quebec residents and your separate Quebec return') : '',
      '{provben}': c === 'ON' ? (fa ? 'مزایای Ontario Trillium اگر اجاره یا مالیات ملک می‌پردازید' : 'the Ontario Trillium Benefit if you pay rent or property tax') : (fa ? 'اعتبارها و مزایای ' + nm + ' که در اظهارنامه مطالبه می‌شود' : nm + ' credits and benefits claimed on your return'),
      '{divnote}': c === 'ON' ? (fa ? ' انتاریو از ۱ ژانویه ۲۰۲۷ اعتبار مالیاتی سود سهام را کاهش می‌دهد و سود سهام گران‌تر می‌شود.' : ' Ontario is lowering the dividend tax credit on January 1, 2027, which makes dividends cost more from then on.') : c === 'QC' ? (fa ? ' کبک پیشنهاد کرده از ۱ ژانویه ۲۰۲۷ اعتبار سود سهام را کاهش دهد.' : ' Quebec has proposed lowering its dividend tax credit on January 1, 2027.') : ''
    };
    function walk(x) {
      if (typeof x === 'string') return x.replace(/\{(prov|sb|cppn|provextra|provben|divnote)\}/g, function (m) { return map[m]; });
      if (Array.isArray(x)) return x.map(walk);
      if (x && typeof x === 'object') { var o = {}; for (var k in x) o[k] = walk(x[k]); return o; }
      return x;
    }
    return walk(t);
  }

  var C = {
    en: {
      yes: 'Yes', no: 'No', share: 'Send this result to Amir', shareNote: 'He’ll go over it with you, free.',
      savings: { inc: 'Your income from work this year ($)', other: 'Other income: rental, self-employment, interest ($)',
        h: 'What haven’t you claimed yet?', rrsp: 'RRSP or FHSA contributions ($)', care: 'Child care costs ($)', dues: 'Union or professional dues ($)', move: 'Moving costs for a new job or school, 40 km closer ($)', med: 'Medical and dental costs ($)', don: 'Donations to registered charities ($)',
        total: 'Tax you could save, about', per: 'Item by item', mr: 'Your marginal tax rate', none: 'Enter an amount above to see your estimate.',
        names: { rrsp: 'RRSP or FHSA', care: 'Child care', dues: 'Union or professional dues', move: 'Moving costs', med: 'Medical and dental', don: 'Donations' },
        noteT: 'An estimate for {prov} using 2026 rates. Child care is usually claimed by the lower-income spouse, medical costs count only above a threshold (3% of net income, up to $2,890), and RRSP or FHSA deductions need contribution room. Amir confirms what applies to you.',
        miss: 'Also check: {provben}, and the Canada Workers Benefit if you work on a lower income.', missLink: 'Open the benefits checker' },
      income: { emp: 'Employment income ($)', other: 'Other income: rental, interest, self-employment profit ($)', rrsp: 'RRSP contribution you plan to make ($)',
        tax: 'Income tax (federal and {prov})', cpp: '{cppn}', take: 'Left after tax, {cppn}', avg: 'Average tax rate', mr: 'Marginal tax rate on your next $1,000', save: 'Tax your RRSP contribution saves',
        noteT: 'Includes the basic personal amount, Canada employment amount, {cppn} credits{provextra}. Leaves out other credits and provincial low-income tax reductions. If you’re self-employed, you also pay both halves of CPP on your profit, which this calculator doesn’t include. RRSP room is 18% of last year’s earned income, up to $33,810 for 2026.' },
      saldiv: { p: 'Company profit before paying you ($)', s: 'Salary in the mixed option ($)', d: 'Dividends in the mixed option ($)', dHint: 'Leave empty to take out everything that’s left. Anything you don’t take stays in the company.', keep: 'In your business, after corporate tax', total: 'Total: pocket and business', keepNote: 'Money left in your business has only paid corporate tax so far. You pay personal tax on it when you take it out later, so the total isn’t all yours to spend today.', mixSal: 'Salary {x}', mixDiv: 'Dividends {x}',
        h: ['All salary', 'All dividends', 'Mix'], corp: 'Corporate tax', pers: 'Personal tax', cpp: 'CPP (you and the company)', cash: 'In your pocket', room: 'RRSP room created', best: 'Most cash today',
        noteT: 'Assumes a Canadian-controlled private corporation in {prov} paying the {sb} combined small business rate, non-eligible dividends at 2026 rates, no other income, and no EI (most owners with more than 40% of the shares are exempt). CPP isn’t lost money: it builds a pension.{divnote} Amir builds your real pay plan.' },
      incorp: { p: 'Expected yearly business profit ($)', need: 'How much of it you need to live on each year ($)', liab: 'Do you face risks where limited liability matters (clients, staff, contracts)?', grow: 'Do you plan to hire or grow in the next two years?', cost: 'Are you OK with extra bookkeeping and higher yearly accounting fees?', psb: 'Does most of your income come from one client who controls your work, like an ex-employer?',
        defer: 'Tax you could defer each year, about', deferSub: 'On profit you leave in the company. It’s taxed when you take it out later, so this is a delay, not a saving.',
        v: ['Probably not yet', 'Worth a conversation', 'Likely worth it'], why: 'Why',
        r: { keep: 'You’d leave about {x} a year in the company, where it’s taxed at {sb} until you take it out.', keepLow: 'You need most of your profit to live on, so there’s little to leave in the company.', liab: 'A corporation can limit your personal liability.', grow: 'Growth plans fit well with a corporation.', cost: 'A corporation means more paperwork and higher accounting fees each year.', psb: 'Warning: if you work like an employee for one client, CRA may treat the company as a personal services business, which is taxed at a much higher rate.' },
        noteT: 'A rough guide based on 2026 rates for {prov}. Incorporating also affects CPP, how you take money out, and selling the business later. The $199 incorporation review is credited if you incorporate with Mir.' },
      benefits: { u6: 'Children under 6', k617: 'Children aged 6 to 17', inc: 'Family net income last year ($)', rent: 'Do you pay rent or property tax in {prov}?', work: 'Does anyone in your family earn income from work?', s65: 'Is anyone in your family 65 or older?', dis: 'Does anyone have a long-term physical or mental impairment?', dent: 'Does your family have dental insurance?', newc: 'Did you move to Canada in the last two years?',
        likely: 'Likely', check: 'Worth checking', none: 'Fill in a few answers to see your list.', official: 'Official page', help: 'We can apply or check this for you on your return.',
        ccbAmt: 'Maximum for your children: {x} a year, tax-free. It goes down as family income rises.' },
      docs: { h: 'What applies to you this year?', sit: { emp: 'I had a job', self: 'I’m self-employed or drive for an app', rent: 'I rent out a unit or Airbnb', inv: 'I have investments or savings accounts', kids: 'I have children', study: 'I’m a student', newc: 'I moved to Canada recently', senior: 'I’m 65 or older, or get a pension', med: 'I paid medical costs or gave to charity', home: 'I bought or sold a home', foreign: 'I own property outside Canada' },
        title: 'Your checklist', print: 'Print or save as PDF', always: 'Everyone',
        privacy: 'Don’t send your SIN or bank details by chat or email. Amir collects them through the secure client portal.' },
      dates: { f: ['Everyone', 'Self-employed', 'Corporations', 'Employers'], add: 'Add to calendar', all: 'Add all shown to my calendar', done: 'Passed', soon: 'Coming up', next: 'Next deadline' }
    },
    fa: {
      yes: 'بله', no: 'نه', share: 'ارسال این نتیجه برای امیر', shareNote: 'رایگان با شما مرور می‌کند.',
      savings: { inc: 'درآمد شغلی امسال (دلار)', other: 'درآمد دیگر: اجاره، خوداشتغالی، بهره (دلار)',
        h: 'چه مواردی را هنوز مطالبه نکرده‌اید؟', rrsp: 'واریز RRSP یا FHSA (دلار)', care: 'هزینه نگهداری کودک (دلار)', dues: 'حق عضویت اتحادیه یا انجمن حرفه‌ای (دلار)', move: 'هزینه اسباب‌کشی برای کار یا تحصیل، ۴۰ کیلومتر نزدیک‌تر (دلار)', med: 'هزینه‌های پزشکی و دندان‌پزشکی (دلار)', don: 'کمک به خیریه‌های ثبت‌شده (دلار)',
        total: 'مالیاتی که ممکن است کم شود، حدود', per: 'به تفکیک', mr: 'نرخ نهایی مالیات شما', none: 'برای دیدن تخمین، یک مبلغ وارد کنید.',
        names: { rrsp: 'RRSP یا FHSA', care: 'نگهداری کودک', dues: 'حق عضویت', move: 'اسباب‌کشی', med: 'پزشکی و دندان‌پزشکی', don: 'خیریه' },
        noteT: 'تخمین برای {prov} با نرخ‌های ۲۰۲۶. هزینه نگهداری کودک معمولاً توسط همسر کم‌درآمدتر مطالبه می‌شود، هزینه پزشکی فقط بیش از یک آستانه حساب می‌شود (۳٪ درآمد خالص، حداکثر ۲٬۸۹۰ دلار) و کسر RRSP یا FHSA به سقف مجاز نیاز دارد. امیر موارد مربوط به شما را تأیید می‌کند.',
        miss: 'این‌ها را هم بررسی کنید: {provben}، و Canada Workers Benefit اگر با درآمد کم کار می‌کنید.', missLink: 'باز کردن بررسی مزایا' },
      income: { emp: 'درآمد شغلی (دلار)', other: 'درآمد دیگر: اجاره، بهره، سود خوداشتغالی (دلار)', rrsp: 'مبلغ RRSP که قصد واریز دارید (دلار)',
        tax: 'مالیات بر درآمد (فدرال و {prov})', cpp: '{cppn}', take: 'باقی‌مانده پس از مالیات، {cppn}', avg: 'نرخ میانگین مالیات', mr: 'نرخ نهایی روی ۱٬۰۰۰ دلار بعدی', save: 'مالیاتی که واریز RRSP کم می‌کند',
        noteT: 'شامل مبلغ پایه شخصی، مبلغ اشتغال کانادا و اعتبار {cppn}{provextra} است. سایر اعتبارها و کاهش مالیات کم‌درآمدهای استانی را شامل نمی‌شود. اگر خوداشتغال هستید، هر دو سهم CPP را روی سود می‌پردازید که اینجا حساب نشده. سقف RRSP برابر ۱۸٪ درآمد سال قبل، حداکثر ۳۳٬۸۱۰ دلار برای ۲۰۲۶ است.' },
      saldiv: { p: 'سود شرکت پیش از برداشت شما (دلار)', s: 'حقوق در گزینه ترکیبی (دلار)', d: 'سود سهام در گزینه ترکیبی (دلار)', dHint: 'اگر خالی بگذارید، همه باقی‌مانده برداشت می‌شود. هر مبلغی که برندارید در شرکت می‌ماند.', keep: 'در کسب‌وکار شما، پس از مالیات شرکت', total: 'جمع: جیب و کسب‌وکار', keepNote: 'پولی که در کسب‌وکار می‌ماند تا اینجا فقط مالیات شرکت داده است. هنگام برداشت در آینده مالیات شخصی هم دارد، پس همه این جمع امروز قابل خرج نیست.', mixSal: 'حقوق {x}', mixDiv: 'سود سهام {x}',
        h: ['فقط حقوق', 'فقط سود سهام', 'ترکیبی'], corp: 'مالیات شرکت', pers: 'مالیات شخصی', cpp: 'CPP (شما و شرکت)', cash: 'در جیب شما', room: 'سقف RRSP ایجادشده', best: 'بیشترین نقدینگی امروز',
        noteT: 'فرض: شرکت خصوصی کانادایی در {prov} با نرخ ترکیبی {sb} کسب‌وکار کوچک، سود سهام غیرواجد شرایط با نرخ‌های ۲۰۲۶، بدون درآمد دیگر و بدون EI (بیشتر مالکان با بیش از ۴۰٪ سهام معاف‌اند). CPP پول ازدست‌رفته نیست و بازنشستگی می‌سازد.{divnote} امیر برنامه واقعی برداشت شما را می‌سازد.' },
      incorp: { p: 'سود سالانه مورد انتظار کسب‌وکار (دلار)', need: 'چه مقدار از آن را سالانه برای زندگی لازم دارید (دلار)', liab: 'آیا ریسک‌هایی دارید که مسئولیت محدود در آن مهم است (مشتری، کارمند، قرارداد)؟', grow: 'قصد استخدام یا رشد در دو سال آینده دارید؟', cost: 'با دفترداری بیشتر و هزینه حسابداری سالانه بالاتر مشکلی ندارید؟', psb: 'آیا بیشتر درآمدتان از یک مشتری است که کار شما را کنترل می‌کند، مثل کارفرمای قبلی؟',
        defer: 'مالیاتی که ممکن است سالانه به تعویق بیفتد، حدود', deferSub: 'روی سودی که در شرکت می‌ماند. هنگام برداشت بعدی مالیات دارد، پس این تأخیر است نه صرفه‌جویی.',
        v: ['احتمالاً هنوز نه', 'ارزش گفتگو دارد', 'احتمالاً ارزشش را دارد'], why: 'چرا',
        r: { keep: 'حدود {x} در سال در شرکت می‌ماند که تا زمان برداشت با نرخ {sb} مالیات می‌خورد.', keepLow: 'بیشتر سود را برای زندگی لازم دارید، پس چیز زیادی در شرکت نمی‌ماند.', liab: 'شرکت می‌تواند مسئولیت شخصی شما را محدود کند.', grow: 'برنامه رشد با شرکت سازگار است.', cost: 'شرکت یعنی کاغذبازی بیشتر و هزینه حسابداری بالاتر هر سال.', psb: 'هشدار: اگر برای یک مشتری مثل کارمند کار می‌کنید، اداره درآمد کانادا ممکن است شرکت را «کسب‌وکار خدمات شخصی» بداند که نرخ مالیات بسیار بالاتری دارد.' },
        noteT: 'راهنمای تقریبی بر اساس نرخ‌های ۲۰۲۶ {prov}. ثبت شرکت روی CPP، نحوه برداشت پول و فروش کسب‌وکار در آینده هم اثر دارد. هزینه ۱۹۹ دلاری بررسی ثبت شرکت در صورت ثبت با میر کسر می‌شود.' },
      benefits: { u6: 'فرزندان زیر ۶ سال', k617: 'فرزندان ۶ تا ۱۷ سال', inc: 'درآمد خالص خانواده در سال گذشته (دلار)', rent: 'در {prov} اجاره یا مالیات ملک می‌پردازید؟', work: 'کسی در خانواده درآمد از کار دارد؟', s65: 'کسی در خانواده ۶۵ سال یا بیشتر دارد؟', dis: 'کسی ناتوانی جسمی یا ذهنی طولانی‌مدت دارد؟', dent: 'خانواده بیمه دندان‌پزشکی دارد؟', newc: 'در دو سال گذشته به کانادا آمده‌اید؟',
        likely: 'احتمالاً', check: 'ارزش بررسی دارد', none: 'برای دیدن فهرست، به چند سؤال پاسخ دهید.', official: 'صفحه رسمی', help: 'می‌توانیم در اظهارنامه شما این را درخواست یا بررسی کنیم.',
        ccbAmt: 'حداکثر برای فرزندان شما: {x} در سال، بدون مالیات. با افزایش درآمد خانواده کمتر می‌شود.' },
      docs: { h: 'امسال چه مواردی شامل شما می‌شود؟', sit: { emp: 'شغل داشتم', self: 'خوداشتغال هستم یا با اپ کار می‌کنم', rent: 'واحدی اجاره می‌دهم یا Airbnb دارم', inv: 'سرمایه‌گذاری یا حساب پس‌انداز دارم', kids: 'فرزند دارم', study: 'دانشجو هستم', newc: 'به‌تازگی به کانادا آمده‌ام', senior: '۶۵ سال یا بیشتر دارم یا مستمری می‌گیرم', med: 'هزینه پزشکی یا کمک خیریه داشتم', home: 'خانه خریدم یا فروختم', foreign: 'خارج از کانادا ملک دارم' },
        title: 'فهرست شما', print: 'چاپ یا ذخیره PDF', always: 'همه',
        privacy: 'شماره بیمه اجتماعی یا اطلاعات بانکی را در چت یا ایمیل نفرستید. امیر آن‌ها را از طریق پرتال امن دریافت می‌کند.' },
      dates: { f: ['همه', 'خوداشتغال', 'شرکت‌ها', 'کارفرمایان'], add: 'افزودن به تقویم', all: 'افزودن همه موارد نمایش‌داده‌شده به تقویم', done: 'گذشته', soon: 'پیش رو', next: 'مهلت بعدی' }
    }
  };

  /* ---------- benefits data ---------- */
  var BEN = [
    { id: 'ccb', u: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html',
      en: ['Canada Child Benefit', 'A monthly tax-free payment for each child under 18.'], fa: ['مزایای فرزند کانادا (CCB)', 'پرداخت ماهانه بدون مالیات برای هر فرزند زیر ۱۸ سال.'] },
    { id: 'ocb', u: 'https://www.ontario.ca/page/ontario-child-benefit',
      en: ['Ontario Child Benefit', 'Paid with the CCB to Ontario families with low to moderate income.'], fa: ['مزایای فرزند انتاریو', 'همراه CCB به خانواده‌های کم‌درآمد و متوسط انتاریو پرداخت می‌شود.'] },
    { id: 'gst', u: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/goods-services-tax-harmonized-sales-tax-gst-hst-credit.html',
      en: ['GST/HST credit', 'A quarterly tax-free payment for people with low and modest incomes.'], fa: ['اعتبار GST/HST', 'پرداخت فصلی بدون مالیات برای افراد کم‌درآمد و متوسط.'] },
    { id: 'otb', u: 'https://www.ontario.ca/page/ontario-trillium-benefit',
      en: ['Ontario Trillium Benefit', 'Helps with rent or property tax, energy costs and sales tax. You claim it on your return (form ON-BEN).'], fa: ['مزایای Ontario Trillium', 'کمک به اجاره یا مالیات ملک، هزینه انرژی و مالیات فروش. در اظهارنامه با فرم ON-BEN درخواست می‌شود.'] },
    { id: 'cwb', u: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-workers-benefit.html',
      en: ['Canada Workers Benefit', 'A refundable credit for people who work on a lower income.'], fa: ['Canada Workers Benefit', 'اعتبار قابل استرداد برای کسانی که با درآمد کم کار می‌کنند.'] },
    { id: 'cdcp', u: 'https://www.canada.ca/en/services/benefits/dental/dental-care-plan.html',
      en: ['Canadian Dental Care Plan', 'For residents with no dental insurance and adjusted family net income under $90,000.'], fa: ['طرح دندان‌پزشکی کانادا (CDCP)', 'برای ساکنان بدون بیمه دندان و با درآمد خالص تعدیل‌شده خانواده کمتر از ۹۰٬۰۰۰ دلار.'] },
    { id: 'dtc', u: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/segments/tax-credits-deductions-persons-disabilities/disability-tax-credit.html',
      en: ['Disability tax credit', 'Lowers tax for people with a severe and prolonged impairment, and can be claimed back up to 10 years.'], fa: ['اعتبار مالیاتی ناتوانی (DTC)', 'برای افراد دارای ناتوانی شدید و طولانی مالیات را کم می‌کند و تا ۱۰ سال گذشته قابل مطالبه است.'] },
    { id: 'cdb', u: 'https://www.canada.ca/disability-benefit',
      en: ['Canada Disability Benefit', 'A monthly payment for people aged 18 to 64 who are approved for the disability tax credit.'], fa: ['مزایای ناتوانی کانادا', 'پرداخت ماهانه برای افراد ۱۸ تا ۶۴ ساله دارای تأییدیه اعتبار ناتوانی.'] },
    { id: 'cdbk', u: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/child-disability-benefit.html',
      en: ['Child Disability Benefit', 'Added to the CCB for children approved for the disability tax credit.'], fa: ['مزایای ناتوانی کودک', 'برای کودکان دارای تأییدیه اعتبار ناتوانی به CCB اضافه می‌شود.'] },
    { id: 'oas', u: 'https://www.canada.ca/en/services/benefits/publicpensions/old-age-security.html',
      en: ['Old Age Security', 'A monthly pension from age 65 for most people who lived in Canada long enough.'], fa: ['مستمری سالمندی (OAS)', 'مستمری ماهانه از ۶۵ سالگی برای بیشتر کسانی که مدت کافی در کانادا زندگی کرده‌اند.'] },
    { id: 'gis', u: 'https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/guaranteed-income-supplement.html',
      en: ['Guaranteed Income Supplement', 'An extra monthly payment for OAS recipients with low income.'], fa: ['مکمل درآمد تضمینی (GIS)', 'پرداخت ماهانه اضافی برای دریافت‌کنندگان OAS با درآمد کم.'] },
    { id: 'provkids', u: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/provincial-territorial-programs.html',
      en: ['{prov} child and family benefits', 'Most provinces and territories pay their own child or family benefit, often together with the CCB. CRA lists each program.'], fa: ['مزایای فرزند و خانواده {prov}', 'بیشتر استان‌ها و قلمروها مزایای فرزند یا خانواده خود را دارند که اغلب همراه CCB پرداخت می‌شود. اداره درآمد کانادا همه برنامه‌ها را فهرست کرده است.'] },
    { id: 'provcred', u: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/provincial-territorial-programs.html',
      en: ['{prov} credits on your return', 'Your province or territory may have credits for rent, property tax, energy or sales tax, claimed on your return. CRA lists each program.'], fa: ['اعتبارهای {prov} در اظهارنامه', 'استان یا قلمرو شما ممکن است اعتبارهایی برای اجاره، مالیات ملک، انرژی یا مالیات فروش داشته باشد که در اظهارنامه مطالبه می‌شود. اداره درآمد کانادا همه برنامه‌ها را فهرست کرده است.'] },
    { id: 'newc', u: 'https://www.canada.ca/benefits-newcomers',
      en: ['Benefits for newcomers', 'You can apply for the CCB and GST/HST credit before your first Canadian return.'], fa: ['مزایای تازه‌واردان', 'می‌توانید پیش از اولین اظهارنامه کانادایی برای CCB و اعتبار GST/HST درخواست دهید.'] }
  ];

  /* ---------- tools ---------- */
  var TOOLS = {
    savings: {
      form: function (t, v) {
        return '<div style="' + GRID + '">' + inp('inc', t.inc, v.inc != null ? v.inc : '65000') + inp('other', t.other, v.other || '0') + '</div>' +
          '<div style="font-size:16px;font-weight:500;margin:18px 0 10px">' + esc(t.h) + '</div>' +
          '<div style="' + GRID + '">' + ['rrsp', 'care', 'dues', 'move', 'med', 'don'].map(function (k) { return inp(k, t[k], v[k] || (k === 'rrsp' ? '5000' : '')); }).join('') + '</div><div class="o"></div>';
      },
      calc: function (el, t, v, c) {
        var base = { emp: num(v.inc), other: num(v.other) };
        var b0 = personal(base);
        function withItems(it) {
          var o = Object.assign({}, base, { rrsp: it.rrsp || 0, ded: (it.care || 0) + (it.dues || 0) + (it.move || 0) });
          var pre = personal(o), net = pre.net;
          var medBase = Math.max(0, (it.med || 0) - Math.min(0.03 * net, R.medMax));
          var d = it.don || 0;
          o.fc = 0.14 * medBase + 0.14 * Math.min(d, 200) + 0.29 * Math.max(0, d - 200);
          var pv = pd() || { cr: 0.0505 }, hiR = pc() === 'ON' ? 0.1116 : pc() === 'QC' ? 0.24 : pv.cr; // donations over $200: Ontario 11.16%, Quebec 24%; elsewhere the lowest rate, so the estimate stays cautious
          o.oc = (pc() === 'QC' ? 0.2 : pv.cr) * (medBase + Math.min(d, 200)) + hiR * Math.max(0, d - 200);
          return personal(o).tax;
        }
        var all = {}, keys = ['rrsp', 'care', 'dues', 'move', 'med', 'don'];
        keys.forEach(function (k) { all[k] = Math.max(0, num(v[k])); });
        var any = keys.some(function (k) { return all[k] > 0; });
        if (!any) { el.querySelector('.o').innerHTML = box('<div style="font-size:15px;color:#526077">' + esc(t.none) + '</div>'); return null; }
        var total = b0.tax - withItems(all);
        var lines = keys.filter(function (k) { return all[k] > 0; }).map(function (k) { var one = {}; one[k] = all[k]; return row(t.names[k], money(b0.tax - withItems(one))); }).join('');
        el.querySelector('.o').innerHTML = box(big(t.total, money(total)) + '<div style="margin-top:14px;font-size:14px;font-weight:500">' + esc(t.per) + '</div>' + lines + row(t.mr, pct(marginal(base)))) +
          note(esc(t.noteT)) + '<p style="margin:12px 0 0;font-size:14px;line-height:1.55;color:#344054">' + esc(t.miss) + ' <a href="tool-benefits.html" style="color:#1F5BE0;font-weight:500">' + esc(t.missLink) + '</a></p>' + shareBar(c);
        return { title: 'Tax savings estimator (' + provEn() + ')', lines: ['Income from work: ' + money(base.emp) + ', other income: ' + money(base.other)].concat(keys.filter(function (k) { return all[k] > 0; }).map(function (k) { return C.en.savings.names[k] + ': ' + money(all[k]); })).concat(['Estimated tax saved: ' + money(total)]) };
      }
    },
    income: {
      form: function (t, v) { return '<div style="' + GRID + '">' + inp('emp', t.emp, v.emp != null ? v.emp : '85000') + inp('other', t.other, v.other || '0') + inp('rrsp', t.rrsp, v.rrsp != null ? v.rrsp : '5000') + '</div><div class="o"></div>'; },
      calc: function (el, t, v, c) {
        var o = { emp: num(v.emp), other: num(v.other) }, rr = Math.max(0, num(v.rrsp));
        var a = personal(o), b = personal(Object.assign({}, o, { rrsp: rr }));
        var gross = o.emp + o.other;
        el.querySelector('.o').innerHTML = box(row(t.tax, money(b.tax)) + row(t.cpp, money(b.cpp + b.ei)) + row(t.take, money(gross - b.tax - b.cpp - b.ei), true) +
          row(t.avg, pct(gross > 0 ? b.tax / gross : 0)) + row(t.mr, pct(marginal(Object.assign({}, o, { rrsp: rr })))) +
          (rr > 0 ? '<div style="border-top:1px solid #E9EDF3;margin-top:8px;padding-top:8px">' + row(t.save, money(a.tax - b.tax), true, '#0F7A68') + '</div>' : '')) + note(esc(t.noteT)) + shareBar(c);
        return { title: 'Tax and RRSP calculator (' + provEn() + ')', lines: ['Employment income: ' + money(o.emp), 'Other income: ' + money(o.other), 'RRSP: ' + money(rr), 'Income tax: ' + money(b.tax), 'RRSP saves: ' + money(a.tax - b.tax)] };
      }
    },
    saldiv: {
      form: function (t, v) { return '<div style="' + GRID + '">' + inp('p', t.p, v.p != null ? v.p : '150000') + inp('s', t.s, v.s != null ? v.s : '74600') + inp('d', t.d, v.d != null ? v.d : '', t.dHint) + '</div><div class="o"></div>'; },
      calc: function (el, t, v, c) {
        var P = Math.max(0, num(v.p)), Sm = Math.max(0, num(v.s)), dTxt = String(v.d == null ? '' : v.d).trim(), Dm = dTxt === '' ? null : Math.max(0, num(dTxt));
        function cost(S) { return S + cppEmp(S, pc() === 'QC').total; }
        function salFor(budget) { var lo = 0, hi = budget; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (cost(m) > budget) hi = m; else lo = m; } return lo; }
        function scen(S, D) {
          S = Math.min(S, salFor(P));
          var rem = Math.max(0, P - cost(S)), ct = rem * corpSB(), avail = rem - ct, div = D == null ? avail : Math.min(D, avail);
          var p = personal({ emp: S, ne: div, noEI: true });
          var cppAll = 2 * cppEmp(S, pc() === 'QC').total;
          return { S: S, div: div, keep: avail - div, corp: ct, pers: p.tax, cpp: cppAll, cash: S + div - p.tax - p.cpp, room: Math.min(R.rrspMax, R.rrspPct * S) };
        }
        var sc = [scen(P), scen(0), scen(Sm, Dm)], anyKeep = sc[2].keep > 0.5;
        var best = 0; sc.forEach(function (x, i) { if (x.cash > sc[best].cash) best = i; });
        var th = 'padding:10px 8px;text-align:end;font-weight:500;font-size:14px';
        function tr(label, f, strong) { return '<tr><th scope="row" style="text-align:start;padding:10px 8px;font-weight:400;font-size:14px;color:#344054">' + esc(label) + '</th>' + sc.map(function (x, i) { return '<td style="' + th + ';' + (strong ? 'font-size:17px;font-weight:600;' : '') + (i === best && strong ? 'color:#0F7A68' : '') + '">' + money(f(x)) + '</td>'; }).join('') + '</tr>'; }
        el.querySelector('.o').innerHTML = box('<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;min-width:480px"><thead><tr><td></td>' + t.h.map(function (h, i) { return '<th scope="col" style="' + th + ';font-size:15px;color:#0F172A">' + esc(h) + (i === 2 ? '<div style="font-size:12px;color:#526077;font-weight:400;line-height:1.4">' + esc(t.mixSal.replace('{x}', money(sc[2].S))) + '<br>' + esc(t.mixDiv.replace('{x}', money(sc[2].div))) + '</div>' : '') + (i === best ? '<div style="font-size:11px;color:#0F7A68;font-weight:600">' + esc(t.best) + '</div>' : '') + '</th>'; }).join('') + '</tr></thead><tbody style="border-top:1px solid #E9EDF3">' +
          tr(t.corp, function (x) { return x.corp; }) + tr(t.pers, function (x) { return x.pers; }) + tr(t.cpp, function (x) { return x.cpp; }) + tr(t.cash, function (x) { return x.cash; }, true) + tr(t.keep, function (x) { return x.keep; }) + tr(t.total, function (x) { return x.cash + x.keep; }) + tr(t.room, function (x) { return x.room; }) + '</tbody></table></div>') + (anyKeep ? note(esc(t.keepNote)) : '') + note(esc(t.noteT)) + shareBar(c);
        return { title: 'Salary or dividends (' + provEn() + ')', lines: ['Company profit: ' + money(P), 'All salary, in pocket: ' + money(sc[0].cash), 'All dividends, in pocket: ' + money(sc[1].cash), 'Mix (salary ' + money(sc[2].S) + ', dividends ' + money(sc[2].div) + '), in pocket: ' + money(sc[2].cash) + ', kept in company: ' + money(sc[2].keep)] };
      }
    },
    incorp: {
      form: function (t, v, c) {
        return '<div style="' + GRID + '">' + inp('p', t.p, v.p != null ? v.p : '140000') + inp('need', t.need, v.need != null ? v.need : '80000') + '</div>' +
          '<div style="display:flex;flex-direction:column;gap:14px;margin-top:16px">' + yn('liab', t.liab, v.liab, c) + yn('grow', t.grow, v.grow, c) + yn('cost', t.cost, v.cost !== false, c) + yn('psb', t.psb, v.psb, c) + '</div><div class="o"></div>';
      },
      calc: function (el, t, v, c) {
        var P = Math.max(0, num(v.p)), need = Math.min(P, Math.max(0, num(v.need))), keep = P - need;
        var defer = (personal({ other: P }).tax - personal({ other: need }).tax) - keep * corpSB();
        var score = 0, why = [];
        if (keep >= 20000) { score += 2; why.push(t.r.keep.replace('{x}', money(keep))); } else if (keep >= 5000) { score += 1; why.push(t.r.keep.replace('{x}', money(keep))); } else why.push(t.r.keepLow);
        if (v.liab) { score += 1; why.push(t.r.liab); }
        if (v.grow) { score += 1; why.push(t.r.grow); }
        if (!v.cost) { score -= 2; why.push(t.r.cost); }
        if (v.psb) { score -= 2; why.push(t.r.psb); }
        var vi = score >= 3 ? 2 : score >= 1 ? 1 : 0, col = ['#B42318', '#8A5A00', '#0F7A68'][vi], bg = ['#FDECEA', '#FFF1DC', '#E2F3EE'][vi];
        el.querySelector('.o').innerHTML = box('<div style="display:inline-block;font-size:15px;font-weight:600;background:' + bg + ';color:' + col + ';border-radius:999px;padding:6px 14px">' + esc(t.v[vi]) + '</div>' +
          '<div style="margin-top:16px">' + big(t.defer, money(Math.max(0, defer)), esc(t.deferSub)) + '</div>' +
          '<div style="margin-top:14px;font-size:14px;font-weight:500">' + esc(t.why) + '</div><ul style="margin:6px 0 0;padding-inline-start:20px;font-size:15px;line-height:1.6;color:#344054">' + why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>') + note(esc(t.noteT)) + shareBar(c);
        return { title: 'Should I incorporate? (' + provEn() + ')', lines: ['Profit: ' + money(P) + ', needs: ' + money(need), 'Verdict: ' + C.en.incorp.v[vi], 'Deferral per year: ' + money(Math.max(0, defer)), 'Liability risk: ' + (v.liab ? 'yes' : 'no') + ', growth: ' + (v.grow ? 'yes' : 'no') + ', OK with costs: ' + (v.cost ? 'yes' : 'no') + ', one controlling client: ' + (v.psb ? 'yes' : 'no')] };
      }
    },
    benefits: {
      form: function (t, v, c) {
        var kidsOpts = [0, 1, 2, 3, 4, 5].map(function (n) { return [n, fd(n)]; });
        return '<div style="' + GRID + '">' + sel('u6', t.u6, kidsOpts, v.u6 || 0) + sel('k617', t.k617, kidsOpts, v.k617 || 0) + inp('inc', t.inc, v.inc != null ? v.inc : '55000') + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px, 100%), 1fr));gap:14px;margin-top:16px">' + yn('rent', t.rent, v.rent !== false, c) + yn('work', t.work, v.work !== false, c) + yn('dent', t.dent, v.dent, c) + yn('s65', t.s65, v.s65, c) + yn('dis', t.dis, v.dis, c) + yn('newc', t.newc, v.newc, c) + '</div><div class="o"></div>';
      },
      calc: function (el, t, v, c) {
        var lg = L(), u6 = num(v.u6), k = num(v.k617), kids = u6 + k, inc = num(v.inc), out = [];
        function add(id, lvl, extra) { var b = BEN.filter(function (x) { return x.id === id; })[0]; out.push({ b: b, lvl: lvl, extra: extra || '' }); }
        if (kids > 0) add('ccb', 1, t.ccbAmt.replace('{x}', money(u6 * R.ccbU6 + k * R.ccb617)));
        var on = pc() === 'ON';
        if (kids > 0 && on) add('ocb', inc < 90000 ? 1 : 0);
        if (kids > 0 && !on) add('provkids', 0);
        if (inc < 70000) add('gst', inc < 50000 ? 1 : 0);
        if (v.rent && inc < 120000) add(on ? 'otb' : 'provcred', on && inc < 60000 ? 1 : 0);
        if (v.work && inc < 45000) add('cwb', 0);
        if (!v.dent && inc < 90000) add('cdcp', 1);
        if (v.dis) { add('dtc', 0); add('cdb', 0); if (kids > 0) add('cdbk', 0); }
        if (v.s65) { add('oas', 1); if (inc < 50000) add('gis', 0); }
        if (v.newc) add('newc', 1);
        var o = el.querySelector('.o');
        if (!out.length) { o.innerHTML = box('<div style="font-size:15px;color:#526077">' + esc(t.none) + '</div>'); return null; }
        o.innerHTML = '<div aria-live="polite" style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px, 100%), 1fr));gap:12px">' + out.map(function (x) {
          var nm = provText(x.b[lg], lg);
          return '<div style="background:#fff;border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:8px"><span style="align-self:flex-start;font-size:12px;font-weight:600;border-radius:999px;padding:3px 10px;background:' + (x.lvl ? '#E2F3EE' : '#FFF1DC') + ';color:' + (x.lvl ? '#0F7A68' : '#8A5A00') + '">' + esc(x.lvl ? t.likely : t.check) + '</span><div style="font-size:17px;font-weight:500">' + esc(nm[0]) + '</div><div style="font-size:14px;color:#344054;line-height:1.5">' + esc(nm[1]) + '</div>' + (x.extra ? '<div style="font-size:14px;color:#0F7A68;font-weight:500;line-height:1.5">' + esc(x.extra) + '</div>' : '') + '<a href="' + x.b.u + '" target="_blank" rel="noopener" style="font-size:14px;color:#1F5BE0;margin-top:auto">' + esc(t.official) + ' ↗</a></div>';
        }).join('') + '</div>' + note(esc(t.help)) + shareBar(c);
        return { title: 'Benefits checker (' + provEn() + ')', lines: ['Children under 6: ' + u6 + ', 6-17: ' + k + ', family income: ' + money(inc), 'May qualify for: ' + out.map(function (x) { return x.b.en[0]; }).join(', ')] };
      }
    },
    docs: {
      form: function (t, v) { var s = t.sit; return '<div style="font-size:16px;font-weight:500;margin-bottom:10px">' + esc(t.h) + '</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px, 100%), 1fr));gap:8px">' + Object.keys(s).map(function (k) { return ck(k, s[k], v[k] != null ? v[k] : k === 'emp'); }).join('') + '</div><div class="o"></div>'; },
      calc: function (el, t, v, c) {
        var lg = L(), D = DOCS[lg], keys = ['always'].concat(Object.keys(t.sit).filter(function (k) { return v[k]; }));
        var html = keys.map(function (k) { return '<div style="margin-top:12px"><div style="font-size:14px;font-weight:600;color:#1F5BE0">' + esc(k === 'always' ? t.always : t.sit[k]) + '</div><ul style="margin:6px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px">' + D[k].map(function (d) { return '<li style="display:flex;gap:10px;font-size:15px;line-height:1.5"><span aria-hidden="true" style="flex:0 0 18px;height:18px;border:1.5px solid #9AA7BA;border-radius:5px;margin-top:2px"></span>' + esc(d) + '</li>'; }).join('') + '</ul></div>'; }).join('');
        el.querySelector('.o').innerHTML = box('<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div style="font-size:19px;font-weight:500">' + esc(t.title) + '</div><button type="button" data-print="1" style="font:inherit;font-size:14px;font-weight:500;border:0;cursor:pointer;background:#EEF1F6;color:#0F172A;padding:10px 14px;border-radius:10px">' + esc(t.print) + '</button></div><div data-printarea="1">' + html + '</div>') + note(esc(t.privacy)) + shareBar(c);
        return { title: 'Document checklist', lines: ['Situations: ' + keys.filter(function (k) { return k !== 'always'; }).map(function (k) { return C.en.docs.sit[k]; }).join('; ')] };
      }
    },
    dates: {
      form: function (t, v) { return '<div role="group" style="display:inline-flex;flex-wrap:wrap;gap:4px;background:#EEF1F6;border-radius:14px;padding:4px">' + t.f.map(function (f, i) { return '<label style="display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:10px;cursor:pointer;font-size:15px"><input type="radio" name="df_' + uid + '" data-k="f" value="' + i + '"' + (String(v.f || 0) === String(i) ? ' checked' : '') + ' style="accent-color:#1F5BE0">' + esc(f) + '</label>'; }).join('') + '</div><div class="o"></div>'; },
      calc: function (el, t, v, c) {
        var lg = L(), f = 0; el.querySelectorAll('[data-k="f"]').forEach(function (i) { if (i.checked) f = +i.value; });
        var tag = ['all', 'self', 'corp', 'emp'][f];
        var list = DATES.filter(function (d) { return f === 0 || d.who.indexOf(tag) >= 0 || d.who.indexOf('all') >= 0; });
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var nextShown = false;
        el._dates = list;
        el.querySelector('.o').innerHTML = '<div aria-live="polite" style="margin-top:16px;display:flex;flex-direction:column;gap:8px">' + list.map(function (d, i) {
          var dt = new Date(d.d + 'T00:00:00'), past = dt < today, isNext = !past && !nextShown; if (isNext) nextShown = true;
          var lab = new Intl.DateTimeFormat(lg === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-CA', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }).format(dt);
          return '<div style="display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;background:' + (isNext ? '#E6EEFF' : '#fff') + ';border-radius:16px;padding:14px 16px;opacity:' + (past ? '.55' : '1') + '"><div style="flex:0 0 200px;font-size:15px;font-weight:600">' + esc(lab) + (isNext ? '<div style="font-size:12px;color:#1F5BE0;font-weight:600">' + esc(t.next) + '</div>' : past ? '<div style="font-size:12px;color:#526077">' + esc(t.done) + '</div>' : '') + '</div><div style="flex:1 1 260px;font-size:15px;line-height:1.5"><div style="font-weight:500">' + esc(d[lg][0]) + '</div><div style="color:#526077;font-size:14px">' + esc(d[lg][1]) + '</div></div>' + (past ? '' : '<button type="button" data-ics="' + i + '" style="font:inherit;font-size:14px;font-weight:500;border:0;cursor:pointer;background:#F3F5F9;color:#1F5BE0;padding:9px 12px;border-radius:10px">' + esc(t.add) + '</button>') + '</div>';
        }).join('') + '</div><div style="margin-top:12px"><button type="button" data-ics="all" style="font:inherit;font-size:15px;font-weight:500;border:0;cursor:pointer;background:#1F5BE0;color:#fff;padding:12px 16px;border-radius:12px">' + esc(t.all) + '</button></div>' + note(esc(DATES_NOTE[lg]));
        return null;
      }
    }
  };

  var DOCS = {
    en: {
      always: ['Your last Notice of Assessment from CRA', 'Photo ID (you’ll give your SIN through the secure portal, not by chat or email)', 'Your marital status and any change this year', 'Rent receipts or your property tax bill, for the Ontario Trillium Benefit', 'RRSP and FHSA contribution receipts', 'Any letters from CRA this year'],
      emp: ['T4 slip from every employer', 'Form T2200 if your employer asked you to work from home and you had costs', 'Union or professional dues receipts, if not on your T4'],
      self: ['A list of all income, including T4A slips and app payouts', 'Receipts for business costs', 'A vehicle logbook: business and total kilometres', 'Your home office size and the total size of your home', 'Your HST number and HST returns, if registered'],
      rent: ['Rent you received, month by month', 'Mortgage interest statement (not the full payment)', 'Property tax, insurance, utilities and condo fees', 'Repair and maintenance receipts', 'The floor area you rent out, and the total floor area'],
      inv: ['T5, T3 and T5008 slips', 'Records of what you paid for anything you sold', 'Statements for accounts outside Canada'],
      kids: ['Child care receipts with the provider’s name and SIN or business number', 'Your children’s dates of birth', 'Custody details if you share custody'],
      study: ['T2202 tuition slip from your school', 'Student loan interest statement'],
      newc: ['The date you arrived in Canada', 'Your income from before you arrived, from anywhere in the world', 'A list of property you own outside Canada and its cost', 'Your spouse’s income, if you have one'],
      senior: ['T4A(P) for CPP and T4A(OAS) slips', 'Pension slips (T4A, T4RIF)', 'Your spouse’s pension income, for pension splitting'],
      med: ['Medical, dental and prescription receipts for the family', 'Charity donation receipts'],
      home: ['Purchase documents, if you bought your first home', 'Sale details and the years you lived there, if you sold a home'],
      foreign: ['A list of foreign property, its cost and the income it earned (for Form T1135 if over $100,000)']
    },
    fa: {
      always: ['آخرین Notice of Assessment از اداره درآمد کانادا', 'کارت شناسایی عکس‌دار (شماره بیمه اجتماعی را از پرتال امن می‌دهید، نه چت یا ایمیل)', 'وضعیت تأهل و هر تغییری در امسال', 'رسید اجاره یا قبض مالیات ملک، برای مزایای Ontario Trillium', 'رسید واریز RRSP و FHSA', 'هر نامه‌ای که امسال از اداره درآمد کانادا گرفته‌اید'],
      emp: ['فیش T4 از هر کارفرما', 'فرم T2200 اگر کارفرما خواسته از خانه کار کنید و هزینه داشته‌اید', 'رسید حق عضویت اتحادیه یا انجمن، اگر روی T4 نیست'],
      self: ['فهرست همه درآمدها، شامل فیش‌های T4A و پرداخت‌های اپ', 'رسید هزینه‌های کاری', 'دفترچه خودرو: کیلومتر کاری و کل کیلومتر', 'متراژ دفتر خانگی و کل متراژ خانه', 'شماره HST و اظهارنامه‌های HST، اگر ثبت‌نام کرده‌اید'],
      rent: ['اجاره دریافتی، ماه به ماه', 'صورت‌حساب بهره وام مسکن (نه کل قسط)', 'مالیات ملک، بیمه، قبوض و شارژ ساختمان', 'رسید تعمیر و نگهداری', 'متراژ اجاره‌داده‌شده و کل متراژ'],
      inv: ['فیش‌های T5، T3 و T5008', 'سوابق قیمت خرید هر چیزی که فروخته‌اید', 'صورت‌حساب حساب‌های خارج از کانادا'],
      kids: ['رسید نگهداری کودک با نام و شماره بیمه یا کسب‌وکار ارائه‌دهنده', 'تاریخ تولد فرزندان', 'جزئیات حضانت اگر مشترک است'],
      study: ['فیش شهریه T2202 از دانشگاه', 'صورت‌حساب بهره وام دانشجویی'],
      newc: ['تاریخ ورود به کانادا', 'درآمد پیش از ورود، از هر کجای دنیا', 'فهرست دارایی‌های خارج از کانادا و بهای آن‌ها', 'درآمد همسر، اگر متأهل هستید'],
      senior: ['فیش T4A(P) برای CPP و T4A(OAS)', 'فیش‌های مستمری (T4A، T4RIF)', 'درآمد مستمری همسر، برای تقسیم مستمری'],
      med: ['رسیدهای پزشکی، دندان‌پزشکی و دارو برای خانواده', 'رسید کمک به خیریه'],
      home: ['مدارک خرید، اگر اولین خانه را خریده‌اید', 'جزئیات فروش و سال‌های سکونت، اگر خانه فروخته‌اید'],
      foreign: ['فهرست دارایی خارجی، بهای آن و درآمدش (برای فرم T1135 اگر بیش از ۱۰۰٬۰۰۰ دلار است)']
    }
  };

  var DATES = [
    { d: '2026-12-31', who: ['all'], en: ['Last day for 2026 donations and FHSA contributions', 'Gifts and FHSA deposits must be made by December 31 to count for 2026.'], fa: ['آخرین روز کمک خیریه و واریز FHSA برای ۲۰۲۶', 'کمک‌ها و واریز FHSA باید تا ۳۱ دسامبر انجام شود تا برای ۲۰۲۶ حساب شود.'] },
    { d: '2027-01-15', who: ['emp', 'corp'], en: ['Payroll remittance for December', 'Regular remitters send source deductions by the 15th of the next month.'], fa: ['واریز کسورات حقوق دسامبر', 'واریزکنندگان عادی کسورات را تا ۱۵ ماه بعد می‌فرستند.'] },
    { d: '2027-03-01', who: ['all'], en: ['RRSP contribution deadline for 2026', 'Contributions made by this date can be deducted on your 2026 return.'], fa: ['مهلت واریز RRSP برای ۲۰۲۶', 'واریزهای تا این تاریخ در اظهارنامه ۲۰۲۶ قابل کسر است.'] },
    { d: '2027-03-01', who: ['emp', 'corp'], en: ['T4 and T5 slips due', 'Due the last day of February; February 28 falls on a Sunday, so filing on the next business day is on time.'], fa: ['مهلت فیش‌های T4 و T5', 'مهلت آخرین روز فوریه است؛ ۲۸ فوریه یکشنبه است، پس ثبت در اولین روز کاری بعد به‌موقع است.'] },
    { d: '2027-03-15', who: ['self', 'corp'], en: ['First instalment payment', 'If you pay tax by instalments.'], fa: ['اولین پیش‌پرداخت', 'اگر مالیات را با پیش‌پرداخت می‌پردازید.'] },
    { d: '2027-03-31', who: ['corp'], en: ['Corporate tax balance due (December year-end, eligible small CCPCs)', 'Most small Canadian-controlled private corporations pay 3 months after year-end; others pay after 2 months.'], fa: ['مهلت پرداخت مانده مالیات شرکت (پایان سال دسامبر، شرکت‌های کوچک واجد شرایط)', 'بیشتر شرکت‌های کوچک خصوصی کانادایی ۳ ماه پس از پایان سال می‌پردازند؛ بقیه پس از ۲ ماه.'] },
    { d: '2027-04-30', who: ['all'], en: ['Personal tax returns due, and any balance owing', 'Also the payment deadline for self-employed people, even though they can file later.'], fa: ['مهلت اظهارنامه شخصی و پرداخت بدهی', 'مهلت پرداخت برای خوداشتغال‌ها هم هست، هرچند می‌توانند دیرتر ثبت کنند.'] },
    { d: '2027-06-15', who: ['self'], en: ['Self-employed returns due', 'For you and your spouse. Any balance was still due April 30. Annual HST returns for sole proprietors are due too.'], fa: ['مهلت اظهارنامه خوداشتغال‌ها', 'برای شما و همسرتان. پرداخت بدهی همچنان ۳۰ آوریل بود. اظهارنامه سالانه HST مشاغل انفرادی هم سررسید دارد.'] },
    { d: '2027-06-15', who: ['self', 'corp'], en: ['Second instalment payment', 'If you pay tax by instalments.'], fa: ['دومین پیش‌پرداخت', 'اگر مالیات را با پیش‌پرداخت می‌پردازید.'] },
    { d: '2027-06-30', who: ['corp'], en: ['T2 corporate return due (December year-end)', 'Six months after the end of the tax year.'], fa: ['مهلت اظهارنامه شرکت T2 (پایان سال دسامبر)', 'شش ماه پس از پایان سال مالیاتی.'] },
    { d: '2027-09-15', who: ['self', 'corp'], en: ['Third instalment payment', 'If you pay tax by instalments.'], fa: ['سومین پیش‌پرداخت', 'اگر مالیات را با پیش‌پرداخت می‌پردازید.'] },
    { d: '2027-12-15', who: ['self', 'corp'], en: ['Fourth instalment payment', 'If you pay tax by instalments.'], fa: ['چهارمین پیش‌پرداخت', 'اگر مالیات را با پیش‌پرداخت می‌پردازید.'] },
    { d: '2027-12-31', who: ['all'], en: ['Last day for 2027 donations and FHSA contributions', 'Plan year-end moves with Amir in November.'], fa: ['آخرین روز کمک خیریه و واریز FHSA برای ۲۰۲۷', 'اقدامات پایان سال را در نوامبر با امیر برنامه‌ریزی کنید.'] }
  ];
  var DATES_NOTE = { en: 'Corporate dates assume a December 31 year-end. If a deadline falls on a weekend or public holiday, CRA treats it as on time on the next business day. Instalment dates apply if CRA asked you to pay by instalments.', fa: 'تاریخ‌های شرکت با فرض پایان سال ۳۱ دسامبر است. اگر مهلتی به آخر هفته یا تعطیل رسمی بیفتد، اداره درآمد کانادا ثبت در اولین روز کاری بعد را به‌موقع می‌داند. تاریخ‌های پیش‌پرداخت برای کسانی است که اداره درآمد کانادا از آن‌ها پیش‌پرداخت خواسته.' };

  function ics(list) {
    function f(d) { return d.replace(/-/g, ''); }
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mir Financial//Tax dates//EN'];
    list.forEach(function (d, i) {
      var end = new Date(d.d + 'T00:00:00'); end.setDate(end.getDate() + 1);
      var e = end.getFullYear() + String(end.getMonth() + 1).padStart(2, '0') + String(end.getDate()).padStart(2, '0');
      lines.push('BEGIN:VEVENT', 'UID:mir-' + f(d.d) + '-' + i + '@mirfinancial', 'DTSTAMP:20261218T000000Z', 'DTSTART;VALUE=DATE:' + f(d.d), 'DTEND;VALUE=DATE:' + e,
        'SUMMARY:' + d.en[0].replace(/[,;]/g, ' '), 'DESCRIPTION:' + d.en[1].replace(/[,;]/g, ' ') + ' Mir Financial', 'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', 'DESCRIPTION:' + d.en[0].replace(/[,;]/g, ' '), 'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = list.length === 1 ? 'mir-tax-date-' + list[0].d + '.ics' : 'mir-tax-dates-2027.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- mounting ---------- */
  function mount(el) {
    var id = el.getAttribute('data-tool'), tool = TOOLS[id]; if (!tool) return;
    var M = PV(), lang = L(), key = lang + (PROVTOOLS[id] && M ? ':' + M.get() : ''); if (el.getAttribute('data-tool-lang') === key) return;
    var prev = el._vals || {};
    uid++;
    var c = C[lang], t = provText(c[id], lang);
    el.innerHTML = (PROVTOOLS[id] && M ? M.picker() : '') + tool.form(t, prev, c);
    el.setAttribute('data-tool-lang', key);
    el.style.color = '#0F172A'; el.style.fontSize = '15px';
    function upd() { el._vals = vals(el); el._result = tool.calc(el, t, el._vals, c); }
    if (!el._bound) {
      el._bound = true;
      el.addEventListener('input', function () { el._upd && el._upd(); });
      el.addEventListener('change', function () { el._upd && el._upd(); });
      el.addEventListener('click', function (e) {
        var s = e.target.closest('[data-share]');
        if (s && el._result && window.MIR && window.MIR.share) { e.preventDefault(); window.MIR.share({ tool: id, title: el._result.title, lines: el._result.lines }); }
        var ic = e.target.closest('[data-ics]');
        if (ic && el._dates) { var k = ic.getAttribute('data-ics'); ics(k === 'all' ? el._dates.filter(function (d) { return new Date(d.d + 'T00:00:00') >= new Date(new Date().toDateString()); }) : [el._dates[+k]]); }
        var pr = e.target.closest('[data-print]');
        if (pr) { var area = el.querySelector('[data-printarea]'); var w = window.open('', '_blank'); if (w) { w.document.write('<!doctype html><meta charset="utf-8"><title>Mir Financial checklist</title><body style="font-family:Outfit,Vazirmatn,system-ui,sans-serif;padding:32px;direction:' + document.documentElement.dir + '"><h1 style="font-weight:400">Mir Financial</h1>' + area.innerHTML + '</body>'); w.document.close(); w.focus(); w.print(); } }
      });
    }
    el._upd = upd;
    upd();
  }
  function scan() { document.querySelectorAll('[data-tool]').forEach(mount); }
  document.addEventListener('mirprov', scan);
  new MutationObserver(scan).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
