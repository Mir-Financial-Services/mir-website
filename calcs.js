/* Mir Financial calculators. Each fills any element with data-calc="<id>". Estimates only. */
(function () {
  function L() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function fa(s) { return L() === 'fa' ? String(s).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }) : String(s); }
  function money(n) { if (!isFinite(n)) n = 0; return fa(new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 2 }).format(n)); }
  function pct(n) { return fa((Math.round(n * 10) / 10) + '%'); }
  function num(el) { var v = parseFloat(String(el.value).replace(/[^\d.\-]/g, '')); return isFinite(v) ? v : 0; }
  var uid = 0;

  var T = {
    en: {
      hst: { a: 'Amount ($)', add: 'Add {r} {lab} to this amount', rem: 'This amount already includes {lab}', tax: '{lab}', before: 'Before tax', total: 'Total with tax', g: 'GST (5%)', pp: '{pn} ({pr})', note: 'Sales tax in {prov}: {lab} at {r}. The provincial part ({pn}) is charged separately from GST and has its own rules.' },
      latepen: { a: 'Balance owing on the return ($)', m: 'Full months late', r: 'I was charged a late-filing penalty in one of the last 3 years and got a demand to file', pen: 'Estimated penalty', rate: 'Penalty rate', note: 'Interest is extra: CRA charges compound daily interest on the unpaid balance. No balance owing usually means no penalty.' },
      instal: { y0: 'Estimated net tax owing this year ($)', y1: 'Net tax owing last year ($)', y2: 'Net tax owing the year before ($)', yes: 'Yes, you likely have to pay instalments.', no: 'No, you likely don’t have to pay instalments.', note: 'Rule outside Quebec: more than $3,000 this year and more than $3,000 in either of the two previous years. Due March 15, June 15, September 15 and December 15.' },
      share: { t: 'Total floor area of the home (sq ft)', b: 'Area rented out or used for business (sq ft)', e: 'Shared yearly costs: utilities, insurance, property tax… ($)', p: 'Rented or business share', d: 'Share of costs you may claim', note: 'Costs that are only for the rented unit or office can be added in full. Claiming capital cost allowance on your home can affect your principal residence exemption.' },
      vehicle: { b: 'Business kilometres this year', t: 'Total kilometres this year', e: 'Total vehicle costs: fuel, insurance, repairs, lease or interest ($)', p: 'Business-use share', d: 'Costs you may claim', note: 'Keep a logbook of business trips. Driving from home to a regular workplace is usually personal.' }
    },
    fa: {
      hst: { a: 'مبلغ (دلار)', add: '{r} {lab} به این مبلغ اضافه شود', rem: 'این مبلغ شامل {lab} است', tax: '{lab}', before: 'پیش از مالیات', total: 'جمع با مالیات', g: 'GST (۵٪)', pp: '{pn} ({pr})', note: 'مالیات فروش در {prov}: {lab} با نرخ {r}. بخش استانی ({pn}) جدا از GST دریافت می‌شود و قوانین خودش را دارد.' },
      latepen: { a: 'مانده بدهی اظهارنامه (دلار)', m: 'تعداد ماه‌های کامل تأخیر', r: 'در یکی از ۳ سال گذشته جریمه ثبت دیرهنگام داشته‌ام و درخواست رسمی ثبت گرفته‌ام', pen: 'جریمه تخمینی', rate: 'نرخ جریمه', note: 'بهره جداست: اداره درآمد کانادا روی مانده پرداخت‌نشده بهره مرکب روزانه می‌گیرد. اگر بدهی نباشد معمولاً جریمه‌ای نیست.' },
      instal: { y0: 'بدهی مالیاتی تخمینی امسال (دلار)', y1: 'بدهی مالیاتی سال گذشته (دلار)', y2: 'بدهی مالیاتی دو سال گذشته (دلار)', _y2old: 'مالیات خالص بدهی دو سال پیش (دلار)', yes: 'بله، احتمالاً باید پیش‌پرداخت کنید.', no: 'نه، احتمالاً لازم نیست پیش‌پرداخت کنید.', note: 'قاعده خارج از کبک: بیش از ۳٬۰۰۰ دلار امسال و بیش از ۳٬۰۰۰ دلار در یکی از دو سال قبل. مهلت‌ها ۱۵ مارس، ۱۵ ژوئن، ۱۵ سپتامبر و ۱۵ دسامبر.' },
      share: { t: 'کل متراژ خانه (فوت مربع)', b: 'متراژ اجاره‌داده‌شده یا کاری (فوت مربع)', e: 'هزینه‌های مشترک سالانه: قبوض، بیمه، مالیات ملک… (دلار)', p: 'سهم اجاره یا کاری', d: 'سهم قابل مطالبه از هزینه‌ها', note: 'هزینه‌هایی که فقط مربوط به واحد اجاره‌ای یا دفتر است را می‌توان کامل اضافه کرد. مطالبه استهلاک خانه ممکن است بر معافیت محل سکونت اصلی اثر بگذارد.' },
      vehicle: { b: 'کیلومتر کاری امسال', t: 'کل کیلومتر امسال', e: 'کل هزینه خودرو: سوخت، بیمه، تعمیر، اجاره یا بهره (دلار)', p: 'سهم استفاده کاری', d: 'هزینه قابل مطالبه', note: 'دفترچه سفرهای کاری نگه دارید. رفت‌وآمد از خانه به محل کار ثابت معمولاً شخصی است.' }
    }
  };

  var FIELD = 'width:100%;box-sizing:border-box;border:1px solid #CFD7E3;border-radius:12px;padding:11px 12px;font:inherit;font-size:16px;background:#fff;color:#0F172A;min-height:46px';
  var LBL = 'display:block;font-size:14px;font-weight:500;color:#0F172A;margin-bottom:6px';
  function input(id, label, val) { return '<div><label for="' + id + '" style="' + LBL + '">' + label + '</label><input id="' + id + '" type="text" inputmode="decimal" value="' + (val || '') + '" style="' + FIELD + '"></div>'; }
  function out(rows) { return '<div aria-live="polite" class="calc-out" style="margin-top:14px;background:#fff;border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:8px">' + rows + '</div>'; }
  function row(label, value, strong) { return '<div style="display:flex;justify-content:space-between;gap:12px;font-size:15px;color:#344054"><span>' + label + '</span><span style="font-weight:' + (strong ? 600 : 500) + ';color:#0F172A;font-size:' + (strong ? '20px' : '15px') + '">' + value + '</span></div>'; }
  function note(s) { return '<p style="margin:12px 0 0;font-size:13px;line-height:1.55;color:#526077">' + s + '</p>'; }
  var grid = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px, 100%), 1fr));gap:12px';

  var CALCS = {
    hst: function (el, t0, p) {
      var M = window.MIR_PROV, c = M ? M.get() : 'ON', tx = M ? M.P[c].tax : { g: 5, p: 8, h: true }, lab = M ? M.salesLabel(c) : 'HST', rate = (tx.g + tx.p) / 100;
      function ex(n) { return fa(String(+n.toFixed(3)) + '%'); }
      function f(x) { return String(x).replace('{r}', ex(tx.g + tx.p)).replace(/\{lab\}/g, lab).replace(/\{pn\}/g, tx.pn || '').replace('{pr}', ex(tx.p)).replace('{prov}', M ? M.name(c) : 'Ontario'); }
      var t = {}; for (var k in t0) t[k] = f(t0[k]);
      el.innerHTML = (M ? M.picker() : '') + '<div style="' + grid + '">' + input(p + 'a', t.a, '1000') + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:16px;margin-top:12px;font-size:15px"><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="' + p + 'm" value="add" checked>' + t.add + '</label><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="' + p + 'm" value="rem">' + t.rem + '</label></div><div class="o"></div>';
      return function () {
        var a = num(el.querySelector('#' + p + 'a')); var add = el.querySelector('input[name="' + p + 'm"]:checked').value === 'add';
        var pre = add ? a : a / (1 + rate), tax = pre * rate;
        var split = !tx.h && tx.p ? row(t.g, money(pre * tx.g / 100)) + row(t.pp, money(pre * tx.p / 100)) : row(t.tax, money(tax));
        el.querySelector('.o').innerHTML = out(row(t.before, money(pre)) + split + row(t.total, money(pre + tax), true)) + (!tx.h && tx.p ? note(t.note) : '');
      };
    },
    latepen: function (el, t, p) {
      el.innerHTML = '<div style="' + grid + '">' + input(p + 'a', t.a, '5000') + input(p + 'm', t.m, '3') + '</div><label style="display:flex;gap:10px;align-items:flex-start;margin-top:12px;font-size:14px;line-height:1.5"><input id="' + p + 'r" type="checkbox" style="width:18px;height:18px;margin-top:2px">' + t.r + '</label><div class="o"></div>';
      return function () {
        var a = Math.max(0, num(el.querySelector('#' + p + 'a'))), m = Math.max(0, Math.floor(num(el.querySelector('#' + p + 'm')))), r = el.querySelector('#' + p + 'r').checked;
        var rate = r ? 0.10 + 0.02 * Math.min(m, 20) : 0.05 + 0.01 * Math.min(m, 12);
        el.querySelector('.o').innerHTML = out(row(t.rate, pct(rate * 100)) + row(t.pen, money(a * rate), true)) + note(t.note);
      };
    },
    instal: function (el, t, p) {
      el.innerHTML = '<div style="' + grid + '">' + input(p + 'a', t.y0, '4000') + input(p + 'b', t.y1, '3500') + input(p + 'c', t.y2, '1200') + '</div><div class="o"></div>';
      return function () {
        var a = num(el.querySelector('#' + p + 'a')), b = num(el.querySelector('#' + p + 'b')), c = num(el.querySelector('#' + p + 'c'));
        var yes = a > 3000 && (b > 3000 || c > 3000);
        el.querySelector('.o').innerHTML = out('<div style="font-size:17px;font-weight:600;color:' + (yes ? '#8A5A00' : '#0F7A68') + '">' + (yes ? t.yes : t.no) + '</div>') + note(t.note);
      };
    },
    share: function (el, t, p) {
      el.innerHTML = '<div style="' + grid + '">' + input(p + 't', t.t, '2000') + input(p + 'b', t.b, '700') + input(p + 'e', t.e, '9000') + '</div><div class="o"></div>';
      return function () {
        var tot = num(el.querySelector('#' + p + 't')), b = num(el.querySelector('#' + p + 'b')), e = num(el.querySelector('#' + p + 'e'));
        var s = tot > 0 ? Math.min(1, Math.max(0, b / tot)) : 0;
        el.querySelector('.o').innerHTML = out(row(t.p, pct(s * 100)) + row(t.d, money(e * s), true)) + note(t.note);
      };
    },
    vehicle: function (el, t, p) {
      el.innerHTML = '<div style="' + grid + '">' + input(p + 'b', t.b, '12000') + input(p + 't', t.t, '20000') + input(p + 'e', t.e, '8000') + '</div><div class="o"></div>';
      return function () {
        var b = num(el.querySelector('#' + p + 'b')), tot = num(el.querySelector('#' + p + 't')), e = num(el.querySelector('#' + p + 'e'));
        var s = tot > 0 ? Math.min(1, Math.max(0, b / tot)) : 0;
        el.querySelector('.o').innerHTML = out(row(t.p, pct(s * 100)) + row(t.d, money(e * s), true)) + note(t.note);
      };
    }
  };

  function mount(el) {
    var id = el.getAttribute('data-calc'); if (!CALCS[id]) return;
    var lang = L(), M = window.MIR_PROV, key = lang + (id === 'hst' && M ? ':' + M.get() : ''); if (el.getAttribute('data-calc-lang') === key) return;
    var p = 'c' + (++uid) + '_';
    var upd = CALCS[id](el, T[lang][id], p);
    el.setAttribute('data-calc-lang', key);
    el.style.color = '#0F172A';
    if (el._upd) { el.removeEventListener('input', el._upd); el.removeEventListener('change', el._upd); }
    el._upd = upd;
    el.addEventListener('input', upd); el.addEventListener('change', upd); upd();
  }
  function scan() { document.querySelectorAll('[data-calc]').forEach(mount); }
  document.addEventListener('mirprov', scan);
  new MutationObserver(function () { scan(); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
