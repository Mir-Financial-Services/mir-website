/* Mir Financial: personal recommendations for every free tool.
   After using a tool, a visitor can enter a name and email to get next steps for their numbers.
   The recommendations show on screen, are emailed to the visitor and to Mir (report function),
   and are saved as an inquiry for reports.html. Estimates only, never a promise of savings. */
(function () {
  var CFG = window.MIR_CONFIG || {};
  function L() { return (document.documentElement.lang || 'en').slice(0, 2) === 'fa' ? 'fa' : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); }).replace(/[^\d.\-]/g, '')); return isFinite(x) ? x : 0; }
  function fd(s) { return L() === 'fa' ? String(s).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }) : String(s); }
  function money(n) { return fd(new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(Math.round(n || 0))); }
  function pct(n) { return fd((Math.round(n * 1000) / 10).toFixed(1) + '%'); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function svc(slug) { return 'service-' + slug + '.html'; }

  var T = {
    en: {
      k: 'Free · takes 20 seconds', h: 'Get your personal recommendations',
      p: 'Amir’s next steps for the numbers you entered, sent to your inbox so you can come back to them.',
      name: 'First name', email: 'Email', go: 'Email my recommendations',
      consent: 'Also send me tax tips and deadline reminders from Mir Financial. I can unsubscribe at any time.',
      priv: 'We send only what you asked for. Never include your SIN or account numbers.',
      bad: 'Please enter your name and a valid email.',
      doneH: 'Your recommendations', sentTo: 'A copy is on its way to {e}.', sentLocal: 'Saved. In this preview, emails are not sent yet.',
      again: 'Send to a different email', book: 'Book a free review', est: 'General guidance based on CRA rules and what you entered. Amir confirms what applies to you.',
      more: 'Learn more'
    },
    fa: {
      k: 'رایگان · ۲۰ ثانیه', h: 'توصیه‌های شخصی خود را بگیرید',
      p: 'قدم‌های بعدی امیر برای اعدادی که وارد کردید، به ایمیل شما فرستاده می‌شود تا بعداً هم ببینید.',
      name: 'نام', email: 'ایمیل', go: 'توصیه‌ها را ایمیل کن',
      consent: 'نکات مالیاتی و یادآور مهلت‌ها را هم از میر فایننشال برایم بفرستید. هر زمان بخواهم می‌توانم لغو کنم.',
      priv: 'فقط آنچه خواستید را می‌فرستیم. هرگز SIN یا شماره حساب وارد نکنید.',
      bad: 'لطفاً نام و یک ایمیل معتبر وارد کنید.',
      doneH: 'توصیه‌های شما', sentTo: 'یک نسخه به {e} فرستاده شد.', sentLocal: 'ذخیره شد. در این پیش‌نمایش هنوز ایمیل فرستاده نمی‌شود.',
      again: 'ارسال به ایمیل دیگر', book: 'رزرو بررسی رایگان', est: 'راهنمایی کلی بر اساس قوانین اداره درآمد کانادا و اعداد شما. امیر تأیید می‌کند چه چیزی برای شما صدق می‌کند.',
      more: 'بیشتر بدانید'
    }
  };

  /* ---------- reading values ---------- */
  function readCalc(el) {
    var v = {};
    el.querySelectorAll('input').forEach(function (i) {
      var id = (i.id || '').replace(/^c\d+_/, '');
      if (i.type === 'radio') { if (i.checked) v[(i.name || '').replace(/^c\d+_/, '')] = i.value; }
      else if (i.type === 'checkbox') v[id] = i.checked;
      else if (id) v[id] = num(i.value);
    });
    return v;
  }
  function outLines(el) {
    var o = el.querySelector('.o'); if (!o) return [];
    var rows = [];
    o.querySelectorAll('.calc-out > div, [aria-live] > div').forEach(function (r) { var s = r.textContent.replace(/\s+/g, ' ').trim(); if (s && s.length < 160) rows.push(s); });
    return rows.slice(0, 8);
  }

  /* ---------- rules: each returns [[en, fa, serviceSlug], ...] ---------- */
  function mr(emp, other) { var X = window.MIR_TAX; return X ? X.marginal({ emp: emp, other: other }) : 0.3; }
  var R = {
    savings: function (v) {
      var emp = num(v.emp), oth = num(v.other), m = mr(emp, oth), out = [];
      if (num(v.rrsp) > 0) out.push(['Check your RRSP room on your Notice of Assessment before you contribute. Unused room carries forward, and over-contributing by more than $2,000 costs 1% a month.', 'پیش از واریز، سقف RRSP را در Notice of Assessment ببینید. سقف استفاده‌نشده منتقل می‌شود و واریز بیش از ۲٬۰۰۰ دلار اضافه ماهی ۱٪ جریمه دارد.', 'personal-return']);
      else if (emp + oth > 55000) out.push(['At your income, each $1,000 into an RRSP or FHSA lowers tax by about ' + money(1000 * m) + ' (' + pct(m) + ' marginal rate). The deadline for 2026 is March 1, 2027.', 'با درآمد شما، هر ۱٬۰۰۰ دلار واریز به RRSP یا FHSA حدود ' + money(1000 * m) + ' مالیات را کم می‌کند (نرخ نهایی ' + pct(m) + '). مهلت ۲۰۲۶، ۱ مارس ۲۰۲۷ است.', 'personal-return']);
      if (num(v.med) > 0) out.push(['Medical costs can be claimed for any 12-month period ending in the year. Choosing the right period, and the lower-income spouse, often gives a bigger credit.', 'هزینه پزشکی را می‌توان برای هر دوره ۱۲ ماهه‌ای که در سال تمام می‌شود مطالبه کرد. انتخاب دوره درست و همسر کم‌درآمدتر اغلب اعتبار بیشتری می‌دهد.', 'personal-return']);
      if (num(v.don) > 0) out.push(['Donations above $200 get a much higher credit. Spouses can combine their receipts on one return.', 'کمک‌های بالای ۲۰۰ دلار اعتبار بسیار بیشتری دارند. همسران می‌توانند رسیدها را در یک اظهارنامه جمع کنند.', 'personal-return']);
      if (num(v.care) > 0) out.push(['Child care is usually claimed by the spouse with the lower income. Keep receipts with the provider’s name and number.', 'هزینه نگهداری کودک معمولاً توسط همسر کم‌درآمدتر مطالبه می‌شود. رسید با نام و شماره ارائه‌دهنده نگه دارید.', 'personal-return']);
      if (num(v.move) > 0) out.push(['Moving costs need a move of at least 40 km closer to a new job or school. Keep receipts for movers, travel and temporary stays.', 'هزینه اسباب‌کشی نیاز به جابه‌جایی دست‌کم ۴۰ کیلومتر نزدیک‌تر به کار یا دانشگاه جدید دارد. رسیدها را نگه دارید.', 'personal-return']);
      out.push(['Ask for a free second opinion on last year’s return. Missed credits can be claimed back for up to 10 years.', 'برای اظهارنامه سال قبل نظر دوم رایگان بگیرید. اعتبارهای جامانده تا ۱۰ سال قابل مطالبه است.', 'second-opinion']);
      return out;
    },
    income: function (v) {
      var emp = num(v.emp), oth = num(v.other), m = mr(emp, oth), out = [];
      out.push(['Your marginal rate is about ' + pct(m) + '. That is what each extra dollar, or each dollar of deduction, is worth to you.', 'نرخ نهایی شما حدود ' + pct(m) + ' است؛ ارزش هر دلار درآمد یا کسر اضافه برای شما همین است.', 'personal-return']);
      if (num(v.rrsp) === 0 && emp + oth > 55000) out.push(['An RRSP contribution would lower your tax now. If you are saving for a first home, the FHSA gives the same deduction and tax-free withdrawal.', 'واریز RRSP همین حالا مالیات را کم می‌کند. اگر برای اولین خانه پس‌انداز می‌کنید، FHSA همین کسر را با برداشت بدون مالیات می‌دهد.', 'personal-return']);
      if (oth > 15000) out.push(['With ' + money(oth) + ' of income without tax taken off, you may owe at tax time and CRA may ask for instalments. Setting money aside now avoids interest.', 'با ' + money(oth) + ' درآمد بدون کسر مالیات، ممکن است بدهکار شوید و اداره درآمد کانادا پیش‌پرداخت بخواهد. کنار گذاشتن پول از الان جلوی بهره را می‌گیرد.', 'self-employed']);
      if (m >= 0.43) out.push(['At your income, splitting income with a spouse (through a spousal RRSP or pension splitting later) can lower your family’s total tax.', 'با درآمد شما، تقسیم درآمد با همسر (از طریق RRSP همسر یا تقسیم مستمری در آینده) می‌تواند مالیات کل خانواده را کم کند.', 'personal-return']);
      return out;
    },
    benefits: function (v) {
      var kids = num(v.u6) + num(v.k617), out = [];
      out.push(['File every year, even with low or no income. CRA uses your return to pay the GST/HST credit, child benefits and your province’s credits.', 'هر سال اظهارنامه بدهید، حتی با درآمد کم یا صفر. اداره درآمد کانادا با اظهارنامه اعتبار GST/HST، مزایای فرزند و اعتبارهای استانی را پرداخت می‌کند.', 'personal-return']);
      if (kids > 0) out.push(['Both spouses must file for the Canada Child Benefit to keep coming. Update CRA right away if your marital status or address changes.', 'برای ادامه CCB هر دو همسر باید اظهارنامه بدهند. اگر وضعیت تأهل یا آدرس تغییر کرد، فوراً به اداره درآمد کانادا اطلاع دهید.', 'personal-return']);
      var pv = window.MIR_PROV ? window.MIR_PROV.get() : 'ON';
      if (v.rent) out.push(pv === 'ON' ? ['Keep your rent receipts or property tax bill. You need them for the Ontario Trillium Benefit.', 'رسید اجاره یا قبض مالیات ملک را نگه دارید؛ برای Ontario Trillium لازم است.', 'personal-return'] : ['Keep your rent receipts or property tax bill. Your province may give a credit for them on your return.', 'رسید اجاره یا قبض مالیات ملک را نگه دارید؛ استان شما ممکن است در اظهارنامه برای آن اعتبار بدهد.', 'personal-return']);
      if (v.newc) out.push(['As a newcomer you can apply for benefits before your first return, and you report your world income from before you arrived.', 'به‌عنوان تازه‌وارد می‌توانید پیش از اولین اظهارنامه برای مزایا درخواست دهید و درآمد جهانی پیش از ورود را گزارش می‌کنید.', 'newcomers']);
      if (v.s65) out.push(['Over 65: check pension splitting with your spouse and the OAS recovery tax threshold before year-end.', 'بالای ۶۵ سال: پیش از پایان سال تقسیم مستمری با همسر و آستانه بازپس‌گیری OAS را بررسی کنید.', 'seniors']);
      if (v.dis) out.push(['The disability tax credit can be claimed back up to 10 years once approved. Mir prepares the application for a flat fee.', 'اعتبار ناتوانی پس از تأیید تا ۱۰ سال گذشته قابل مطالبه است. میر درخواست را با هزینه ثابت آماده می‌کند.', 'seniors']);
      return out;
    },
    docs: function (v) {
      var out = [['Upload your documents through the secure client portal. Everything is online. Never send your SIN by email or chat.', 'مدارک را در پرتال امن بارگذاری کنید. همه چیز آنلاین است و نیازی به آوردن حضوری نیست. هرگز SIN را با ایمیل یا چت نفرستید.', 'personal-return']];
      if (v.self) out.push(['Self-employed: a logbook and your home office measurements are what CRA asks for most often.', 'خوداشتغال: دفترچه خودرو و اندازه دفتر خانگی چیزهایی است که اداره درآمد کانادا بیشتر از همه می‌خواهد.', 'self-employed']);
      if (v.rent) out.push(['Rental: in Ottawa, short-term rentals need a city permit, or CRA denies the expenses.', 'اجاره: در اتاوا اجاره کوتاه‌مدت به مجوز شهر نیاز دارد، وگرنه اداره درآمد کانادا هزینه‌ها را رد می‌کند.', 'rental']);
      if (v.newc) out.push(['Newcomers: bring your arrival date and income from before you arrived.', 'تازه‌واردها: تاریخ ورود و درآمد پیش از ورود را بیاورید.', 'newcomers']);
      if (v.foreign) out.push(['Foreign property costing more than $100,000 in total needs Form T1135 every year.', 'دارایی خارجی با بهای کل بیش از ۱۰۰٬۰۰۰ دلار هر سال فرم T1135 لازم دارد.', 'foreign-property']);
      if (v.senior) out.push(['Seniors: bring your spouse’s pension slips so we can test pension splitting.', 'سالمندان: فیش‌های مستمری همسر را بیاورید تا تقسیم مستمری را بررسی کنیم.', 'seniors']);
      return out;
    },
    dates: function (v) {
      var f = num(v.f), out = [['Add the dates to your calendar, and book a short year-end review in November to plan RRSP, donations and FHSA before December 31.', 'تاریخ‌ها را به تقویم اضافه کنید و در نوامبر بررسی کوتاه پایان سال رزرو کنید تا RRSP، خیریه و FHSA را پیش از ۳۱ دسامبر برنامه‌ریزی کنید.', 'personal-return']];
      if (f === 1) out.push(['Self-employed: you file by June 15, but any balance is due April 30. Interest starts May 1.', 'خوداشتغال: تا ۱۵ ژوئن ثبت می‌کنید، اما بدهی ۳۰ آوریل سررسید است و بهره از ۱ مه شروع می‌شود.', 'self-employed']);
      if (f === 2) out.push(['Corporations: tax is due 2 or 3 months after year-end, months before the T2 itself. Plan owner pay before the year closes.', 'شرکت‌ها: مالیات ۲ یا ۳ ماه پس از پایان سال سررسید است، ماه‌ها پیش از خود T2. برداشت مالک را پیش از بسته شدن سال برنامه‌ریزی کنید.', 'corporate-tax']);
      if (f === 3) out.push(['Employers: late payroll remittances cost 3% to 10% of the amount. T4s are due the last day of February.', 'کارفرمایان: واریز دیرهنگام کسورات ۳٪ تا ۱۰٪ مبلغ جریمه دارد. T4 آخرین روز فوریه سررسید است.', 'payroll']);
      return out;
    },
    saldiv: function (v) {
      var P = num(v.p), out = [];
      out.push(['Only salary creates RRSP room (18% of salary, up to the yearly limit) and CPP pension. If you plan to use an RRSP, set a salary that builds the room you need.', 'فقط حقوق سقف RRSP (۱۸٪ حقوق تا سقف سالانه) و مستمری CPP می‌سازد. اگر RRSP می‌خواهید، حقوقی بگذارید که سقف لازم را بسازد.', 'owner-pay']);
      if ((window.MIR_PROV ? window.MIR_PROV.get() : 'ON') === 'ON') out.push(['Ontario’s dividend tax credit on non-eligible dividends drops on January 1, 2027. Ask Amir whether timing a dividend before December 31 makes sense for you.', 'اعتبار سود سهام انتاریو روی سود غیرواجد از ۱ ژانویه ۲۰۲۷ کم می‌شود. از امیر بپرسید آیا پرداخت سود پیش از ۳۱ دسامبر برای شما منطقی است.', 'owner-pay']);
      out.push(['Paying a spouse or adult children through dividends must meet the tax on split income rules, or it is taxed at the top rate.', 'پرداخت سود به همسر یا فرزند بزرگسال باید قوانین مالیات بر درآمد تقسیم‌شده را رعایت کند، وگرنه با بالاترین نرخ مالیات می‌خورد.', 'owner-pay']);
      if (P > 500000) out.push(['Profit above $500,000 is taxed at the general corporate rate, not the small business rate. Planning matters more at this level.', 'سود بالای ۵۰۰٬۰۰۰ دلار با نرخ عمومی شرکت مالیات می‌خورد، نه نرخ کسب‌وکار کوچک. برنامه‌ریزی در این سطح مهم‌تر است.', 'corporate-tax']);
      return out;
    },
    incorp: function (v) {
      var P = num(v.p), need = num(v.need), keep = Math.max(0, P - need), out = [];
      if (keep >= 20000 && !v.psb) out.push(['You leave about ' + money(keep) + ' a year in the business. That is where incorporating starts to pay. A $199 review with Amir puts real numbers on it, credited if you incorporate with Mir.', 'سالانه حدود ' + money(keep) + ' در کسب‌وکار می‌ماند؛ جایی که ثبت شرکت ارزش پیدا می‌کند. بررسی ۱۹۹ دلاری با امیر اعداد واقعی می‌دهد و اگر با میر ثبت کنید کسر می‌شود.', 'owner-pay']);
      else out.push(['Incorporating probably isn’t worth the extra yearly costs yet. Re-check when your profit is well above what you need to live on.', 'ثبت شرکت احتمالاً هنوز ارزش هزینه‌های سالانه را ندارد. وقتی سود خیلی بیشتر از نیاز زندگی شد دوباره بررسی کنید.', 'self-employed']);
      if (v.psb) out.push(['Working mainly for one client who controls your work can make a corporation a personal services business, taxed at a much higher rate.', 'کار اصلی برای یک مشتری که کار شما را کنترل می‌کند می‌تواند شرکت را «کسب‌وکار خدمات شخصی» کند که نرخ مالیات بسیار بالاتری دارد.', 'owner-pay']);
      if (P > 30000) out.push(['With sales above $30,000 over four quarters, you must register for HST, whether or not you incorporate.', 'با فروش بیش از ۳۰٬۰۰۰ دلار در چهار فصل، چه شرکت ثبت کنید چه نه، باید برای HST ثبت‌نام کنید.', 'hst']);
      return out;
    },
    hst: function () {
      return [['You must register once taxable sales pass $30,000 in four consecutive quarters (rideshare and taxi drivers from the first ride).', 'وقتی فروش مشمول در چهار فصل پیاپی از ۳۰٬۰۰۰ دلار بگذرد باید ثبت‌نام کنید (رانندگان تاکسی اینترنتی از اولین سفر).', 'hst'],
        ['Claim input tax credits for HST you pay on business costs. If your sales are $400,000 or less, compare the Quick Method.', 'برای HST پرداختی روی هزینه‌های کاری اعتبار ورودی بگیرید. اگر فروش ۴۰۰٬۰۰۰ دلار یا کمتر است، روش سریع را مقایسه کنید.', 'hst'],
        ['Most businesses must now file HST returns electronically, even nil returns.', 'بیشتر کسب‌وکارها اکنون باید اظهارنامه HST را الکترونیکی ثبت کنند، حتی صفر.', 'bookkeeping']];
    },
    instal: function (v) {
      var yes = num(v.a) > 3000 && (num(v.b) > 3000 || num(v.c) > 3000);
      return yes ? [['Pay the amounts on CRA’s instalment reminders by March 15, June 15, September 15 and December 15. If you pay what the reminder asks, CRA charges no instalment interest.', 'مبالغ یادآور اداره درآمد کانادا را تا ۱۵ مارس، ۱۵ ژوئن، ۱۵ سپتامبر و ۱۵ دسامبر بپردازید. اگر طبق یادآور بپردازید، اداره درآمد کانادا بهره پیش‌پرداخت نمی‌گیرد.', 'self-employed'],
        ['If your income dropped this year, you may pay less based on this year’s estimate, but interest applies if you guess too low.', 'اگر امسال درآمد کم شده، می‌توانید بر اساس تخمین امسال کمتر بپردازید، اما اگر کم تخمین بزنید بهره دارد.', 'self-employed']]
        : [['You likely don’t need instalments yet. Still set money aside for April 30, when any balance is due.', 'احتمالاً هنوز پیش‌پرداخت لازم ندارید. با این حال برای ۳۰ آوریل که بدهی سررسید است پول کنار بگذارید.', 'self-employed']];
    },
    share: function (v) {
      var s = num(v.t) > 0 ? num(v.b) / num(v.t) : 0;
      return [['Keep a simple floor plan with measurements. Your ' + pct(s) + ' share needs to be something you can show CRA.', 'یک نقشه ساده با اندازه‌ها نگه دارید. سهم ' + pct(s) + ' باید قابل نشان دادن به اداره درآمد کانادا باشد.', 'rental'],
        ['Claiming capital cost allowance on your home can affect the tax-free sale of your principal residence. Most owners don’t claim it.', 'مطالبه استهلاک خانه می‌تواند بر فروش بدون مالیات محل سکونت اصلی اثر بگذارد. بیشتر مالکان آن را مطالبه نمی‌کنند.', 'rental'],
        ['Renting on Airbnb in Ottawa? You need a city host permit, or CRA denies the expenses for those days.', 'در اتاوا روی Airbnb اجاره می‌دهید؟ مجوز میزبانی شهر لازم است، وگرنه اداره درآمد کانادا هزینه‌های آن روزها را رد می‌کند.', 'rental']];
    },
    vehicle: function (v) {
      var s = num(v.t) > 0 ? num(v.b) / num(v.t) : 0, out = [['Keep a logbook of every business trip: date, destination, purpose and kilometres. Without one, CRA often reduces the claim.', 'برای هر سفر کاری دفترچه نگه دارید: تاریخ، مقصد، هدف و کیلومتر. بدون آن اداره درآمد کانادا اغلب مطالبه را کم می‌کند.', 'self-employed']];
      if (s > 0.9) out.push(['A business share above 90% gets close attention from CRA. Make sure personal driving, including commuting, is counted.', 'سهم کاری بالای ۹۰٪ توجه زیاد اداره درآمد کانادا را جلب می‌کند. مطمئن شوید رانندگی شخصی، از جمله رفت‌وآمد، حساب شده.', 'self-employed']);
      out.push(['Driving from home to a regular workplace is personal, not business.', 'رانندگی از خانه به محل کار ثابت شخصی است، نه کاری.', 'self-employed']);
      return out;
    },
    latepen: function () {
      return [['File now, even if you can’t pay. The penalty grows by 1% of the balance each month, for up to 12 months.', 'همین الان ثبت کنید، حتی اگر نمی‌توانید بپردازید. جریمه ماهی ۱٪ بدهی تا ۱۲ ماه بیشتر می‌شود.', 'missed-years'],
        ['If CRA hasn’t contacted you yet, the Voluntary Disclosures Program can cancel most penalties and part of the interest.', 'اگر اداره درآمد کانادا هنوز تماس نگرفته، برنامه افشای داوطلبانه می‌تواند بیشتر جریمه‌ها و بخشی از بهره را لغو کند.', 'missed-years'],
        ['If illness or hardship caused the delay, ask CRA for taxpayer relief. It covers the last 10 calendar years.', 'اگر بیماری یا سختی باعث تأخیر شد، از اداره درآمد کانادا بخشودگی بخواهید؛ ۱۰ سال تقویمی اخیر را پوشش می‌دهد.', 'owe-cra']];
    }
  };
  var TITLES = { savings: 'Tax savings estimator', income: 'Tax and RRSP calculator', benefits: 'Benefits checker', docs: 'Document checklist', dates: 'Tax dates 2027', saldiv: 'Salary or dividends?', incorp: 'Should I incorporate?', hst: 'HST calculator', instal: 'Do I need to pay instalments?', share: 'Home office or rental share', vehicle: 'Vehicle business use', latepen: 'Late-filing penalty estimate' };

  /* ---------- card ---------- */
  var IN = 'width:100%;box-sizing:border-box;border:1px solid #CFD7E3;border-radius:12px;padding:11px 12px;font:inherit;font-size:16px;background:#fff;color:#0F172A;min-height:46px;margin-top:6px';
  function form(el, t) {
    var c = store('mirRecsContact') || {}, ld = store('mirLead') || {};
    var nm = c.name || (ld.name || '').split(' ')[0] || '', em = c.email || ld.email || '';
    return '<div class="mir-recs" style="margin-top:16px;border-radius:20px;padding:22px;background:linear-gradient(135deg,#E6EEFF,#E2F3EE)">' +
      '<div style="font-size:13px;font-weight:600;color:#0F7A68">' + esc(t.k) + '</div>' +
      '<div style="font-size:21px;font-weight:500;margin-top:4px">' + esc(t.h) + '</div>' +
      '<p style="margin:6px 0 14px;font-size:15px;line-height:1.5;color:#344054">' + esc(t.p) + '</p>' +
      '<form data-recs-form="1" novalidate><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px, 100%), 1fr));gap:12px">' +
      '<label style="font-size:14px;font-weight:500">' + esc(t.name) + '<input name="n" autocomplete="given-name" value="' + esc(nm) + '" style="' + IN + '"></label>' +
      '<label style="font-size:14px;font-weight:500">' + esc(t.email) + '<input name="e" type="email" autocomplete="email" value="' + esc(em) + '" style="' + IN + '"></label></div>' +
      '<label style="display:flex;gap:10px;align-items:flex-start;margin-top:12px;font-size:14px;line-height:1.45;cursor:pointer"><input name="c" type="checkbox" style="width:18px;height:18px;margin-top:1px;flex:0 0 18px;accent-color:#1F5BE0">' + esc(t.consent) + '</label>' +
      '<div data-recs-err="1" role="alert" style="color:#B42318;font-size:14px;margin-top:8px"></div>' +
      '<button type="submit" style="margin-top:12px;font:inherit;font-size:15px;font-weight:500;border:0;cursor:pointer;background:#1F5BE0;color:#fff;padding:13px 18px;border-radius:12px;min-height:46px">' + esc(t.go) + '</button>' +
      '<p style="margin:10px 0 0;font-size:12px;color:#526077">' + esc(t.priv) + '</p></form></div>';
  }
  function done(el, t, st) {
    var lg = L();
    return '<div class="mir-recs" aria-live="polite" style="margin-top:16px;border-radius:20px;padding:22px;background:#fff;border:1px solid #DCE3EE">' +
      '<div style="font-size:21px;font-weight:500">' + esc(t.doneH) + '</div>' +
      '<p style="margin:6px 0 12px;font-size:14px;color:#0F7A68;font-weight:500">✓ ' + esc(CFG.reportEndpoint ? t.sentTo.replace('{e}', st.email) : t.sentLocal) + '</p>' +
      '<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px">' + st.items.map(function (r, i) {
        return '<li style="display:flex;gap:12px;font-size:15px;line-height:1.55"><span style="flex:0 0 26px;height:26px;border-radius:50%;background:#E2F3EE;color:#0F7A68;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600">' + fd(i + 1) + '</span><span>' + esc(r[lg === 'fa' ? 1 : 0]) + ' <a href="' + svc(r[2]) + '" style="color:#1F5BE0;font-weight:500;white-space:nowrap">' + esc(t.more) + ' →</a></span></li>';
      }).join('') + '</ol>' +
      '<p style="margin:12px 0 0;font-size:13px;color:#526077;line-height:1.5">' + esc(t.est) + '</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px"><a href="contact.html#book" style="background:#0F172A;color:#fff;text-decoration:none;padding:12px 16px;border-radius:12px;font-weight:500">' + esc(t.book) + ' →</a><button type="button" data-recs-again="1" style="font:inherit;font-size:15px;font-weight:500;border:0;cursor:pointer;background:#F3F5F9;color:#0F172A;padding:12px 16px;border-radius:12px">' + esc(t.again) + '</button></div></div>';
  }
  function idOf(el) { return el.getAttribute('data-tool') || el.getAttribute('data-calc'); }
  function valsOf(el) { return el.getAttribute('data-tool') ? (el._vals || {}) : readCalc(el); }
  function render(el) {
    var t = T[L()], old = el.querySelector(':scope > .mir-recs');
    var html = el._recs ? done(el, t, el._recs) : form(el, t);
    if (old) { if (el._recsLang === L() && old._state === !!el._recs) return; old.remove(); }
    var w = document.createElement('div'); w.innerHTML = html; var card = w.firstChild; card._state = !!el._recs; el._recsLang = L();
    el.appendChild(card);
  }
  function submit(el, f) {
    var t = T[L()], n = f.n.value.trim(), e = f.e.value.trim(), c = f.c.checked;
    if (!n || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { f.querySelector('[data-recs-err]').textContent = t.bad; return; }
    var id = idOf(el), v = valsOf(el), items = (R[id] ? R[id](v) : []).slice(0, 5);
    var res = el._result || null, lines = res && res.lines ? res.lines : outLines(el);
    store('mirRecsContact', { name: n, email: e });
    var lead = Object.assign({}, store('mirLead') || {}, { name: (store('mirLead') || {}).name || n, email: e, consent: c || !!(store('mirLead') || {}).consent, consentText: c ? T.en.consent : '' });
    var now = new Date().toISOString();
    var rep = { id: 'R' + Date.now().toString(36), kind: 'recs', ref: window.MIR_REF ? MIR_REF.get() : null, startedAt: now, page: location.pathname.split('/').pop() || 'index.html', siteLanguage: L(), lead: lead,
      events: [{ at: now, type: 'tool', text: TITLES[id] || id, lines: lines, tool: id }, { at: now, type: 'recs', text: 'Recommendations emailed to ' + e + (c ? ' (agreed to tips and reminders)' : ' (no marketing consent)'), lines: items.map(function (r) { return r[0]; }) }],
      recs: { to: e, name: n, lang: L(), consent: c, tool: id, title: TITLES[id] || id, lines: lines, items: items.map(function (r) { return { en: r[0], fa: r[1], href: svc(r[2]) }; }) } };
    var all = store('mirReports') || []; all.unshift(rep); store('mirReports', all.slice(0, 50));
    if (CFG.reportEndpoint) { try { fetch(CFG.reportEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ notify: 'recs' }, rep)), keepalive: true }); } catch (x) {} }
    el._recs = { email: e, items: items };
    render(el);
  }
  function bind(el) {
    if (el._recsBound) return; el._recsBound = true;
    el.addEventListener('submit', function (ev) { var f = ev.target.closest('[data-recs-form]'); if (f) { ev.preventDefault(); ev.stopPropagation(); submit(el, f); } });
    el.addEventListener('click', function (ev) { if (ev.target.closest('[data-recs-again]')) { el._recs = null; render(el); } });
    ['input', 'change'].forEach(function (k) { el.addEventListener(k, function (ev) { if (ev.target.closest && ev.target.closest('.mir-recs')) ev.stopPropagation(); }, true); });
  }
  function scan() {
    document.querySelectorAll('[data-tool],[data-calc]').forEach(function (el) {
      if (!R[idOf(el)]) return;
      var kids = Array.prototype.filter.call(el.children, function (c) { return !c.classList.contains('mir-recs'); });
      if (!kids.length) return;
      bind(el); render(el);
    });
  }
  var busy = false;
  new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; scan(); }, 30); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  window.MIR_RECS = R;
})();
