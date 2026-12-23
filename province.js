/* Mir Financial: province choice for the free tools, with 2026 provincial rates.
   Sources (checked December 2026): KPMG 2026 personal and CCPC rate tables, TaxTips.ca 2026 credit and
   dividend tax credit tables, Revenu Québec 2026 QPP/QPIP rates, provincial 2026 budgets.
   b: brackets [upper limit, rate]; bpa: basic personal amount; cr: rate used for credits;
   dtc: non-eligible dividend tax credit (% of taxable dividend); sb: provincial small business rate;
   tax: sales tax {g: GST %, p: provincial %, h: true when harmonized (HST)}. */
(function () {
  'use strict';
  var I = Infinity;
  var P = {
    AB: { en: 'Alberta', fa: 'آلبرتا', b: [[61200, .08], [154259, .10], [185111, .12], [246813, .13], [370220, .14], [I, .15]], bpa: 22769, cr: .08, dtc: .0218, sb: .02, tax: { g: 5, p: 0 } },
    BC: { en: 'British Columbia', fa: 'بریتیش کلمبیا', b: [[50363, .056], [100728, .077], [115648, .105], [140430, .1229], [190405, .147], [265545, .168], [I, .205]], bpa: 13216, cr: .056, dtc: .0196, sb: .02, tax: { g: 5, p: 7, pn: 'PST' } },
    MB: { en: 'Manitoba', fa: 'منیتوبا', b: [[47000, .108], [100000, .1275], [I, .174]], bpa: 15780, bpaOut: [200000, 400000], cr: .108, dtc: .007835, sb: 0, tax: { g: 5, p: 7, pn: 'RST' } },
    NB: { en: 'New Brunswick', fa: 'نیوبرانزویک', b: [[52333, .094], [104666, .14], [193861, .16], [I, .195]], bpa: 13664, cr: .094, dtc: .0275, sb: .025, tax: { g: 5, p: 10, h: true } },
    NL: { en: 'Newfoundland and Labrador', fa: 'نیوفاندلند و لابرادور', b: [[44678, .087], [89354, .145], [159528, .158], [223340, .178], [285319, .198], [570638, .208], [1141275, .213], [I, .218]], bpa: 15000, cr: .087, dtc: .032, sb: .02, tax: { g: 5, p: 10, h: true } },
    NS: { en: 'Nova Scotia', fa: 'نوا اسکوشیا', b: [[30995, .0879], [61991, .1495], [97417, .1667], [157124, .175], [I, .21]], bpa: 11932, cr: .0879, dtc: .015, sb: .015, tax: { g: 5, p: 9, h: true } },
    NT: { en: 'Northwest Territories', fa: 'قلمرو شمال غربی', b: [[53003, .059], [106009, .086], [172346, .122], [I, .1405]], bpa: 18198, cr: .059, dtc: .06, sb: .02, tax: { g: 5, p: 0 } },
    NU: { en: 'Nunavut', fa: 'نوناووت', b: [[55801, .04], [111602, .07], [181439, .09], [I, .115]], bpa: 19659, cr: .04, dtc: .0261, sb: .03, tax: { g: 5, p: 0 } },
    ON: { en: 'Ontario', fa: 'انتاریو', b: [[53891, .0505], [107785, .0915], [150000, .1116], [220000, .1216], [I, .1316]], bpa: 12989, cr: .0505, dtc: .029863, sb: .022, tax: { g: 5, p: 8, h: true }, surtax: [5818, 7446], ohp: true },
    PE: { en: 'Prince Edward Island', fa: 'جزیره پرنس ادوارد', b: [[33928, .095], [65820, .1347], [106890, .166], [142250, .1762], [200000, .19], [I, .20]], bpa: 15000, cr: .0965, dtc: .013, sb: .01, tax: { g: 5, p: 10, h: true } },
    QC: { en: 'Quebec', fa: 'کبک', b: [[54345, .14], [108680, .19], [132245, .24], [I, .2575]], bpa: 18952, cr: .14, dtc: .0342, sb: .022, tax: { g: 5, p: 9.975, pn: 'QST' }, qc: true },
    SK: { en: 'Saskatchewan', fa: 'ساسکاچوان', b: [[54532, .105], [155805, .125], [I, .145]], bpa: 20381, cr: .105, dtc: .02519, sb: .01, tax: { g: 5, p: 6, pn: 'PST' } },
    YT: { en: 'Yukon', fa: 'یوکان', b: [[58523, .064], [117045, .09], [181440, .109], [500000, .128], [I, .15]], bpa: 'fed', cr: .064, dtc: .0067, sb: 0, tax: { g: 5, p: 0 } }
  };
  var ORDER = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'];
  var KEY = 'mirProv';
  function lang() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function get() { var c = 'ON'; try { c = localStorage.getItem(KEY) || 'ON'; } catch (e) {} return P[c] ? c : 'ON'; }
  function set(c) {
    if (!P[c] || c === get()) return;
    try { localStorage.setItem(KEY, c); } catch (e) {}
    document.querySelectorAll('[data-prov-pick]').forEach(function (s) { s.value = c; });
    document.dispatchEvent(new CustomEvent('mirprov', { detail: c }));
  }
  function name(c, lg) { c = c || get(); return P[c][lg || lang()]; }
  function salesLabel(c) {
    var t = P[c || get()].tax;
    return t.h ? 'HST' : t.p ? 'GST + ' + t.pn : 'GST';
  }
  function salesRate(c) { var t = P[c || get()].tax; return (t.g + t.p) / 100; }
  var TXT = {
    en: { l: 'Your province or territory', n: 'Results use 2026 rates for {p}.' },
    fa: { l: 'استان یا قلمرو شما', n: 'نتایج با نرخ‌های ۲۰۲۶ {p} محاسبه می‌شود.' }
  };
  // The picker shown at the top of every tool. Every picker on the page stays in step.
  function picker() {
    var lg = lang(), c = get(), id = 'prov' + Math.random().toString(36).slice(2, 8);
    return '<div data-prov-wrap style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:16px;padding:12px 14px;background:#EEF3FE;border-radius:14px">' +
      '<label for="' + id + '" style="font-size:14px;font-weight:500;color:#0F172A">' + TXT[lg].l + '</label>' +
      '<select id="' + id + '" data-prov-pick style="font:inherit;font-size:16px;min-height:44px;border:1px solid #CFD7E3;border-radius:12px;padding:8px 12px;background:#fff;color:#0F172A;flex:1;min-width:200px;max-width:340px">' +
      ORDER.map(function (k) { return '<option value="' + k + '"' + (k === c ? ' selected' : '') + '>' + P[k][lg] + '</option>'; }).join('') + '</select></div>';
  }
  document.addEventListener('change', function (e) { var s = e.target.closest && e.target.closest('[data-prov-pick]'); if (s) set(s.value); });
  window.MIR_PROV = { P: P, ORDER: ORDER, get: get, set: set, name: name, picker: picker, salesLabel: salesLabel, salesRate: salesRate, note: function () { return TXT[lang()].n.replace('{p}', name()); } };
})();
