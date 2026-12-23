/* Business-hours deadline: Monday to Friday, 9 am to 5 pm Ottawa time, skipping Ontario statutory holidays.
   Used by request.js in the browser and by netlify/functions/report.js on the server. */
(function (root) {
  var TZ = 'America/Toronto', OPEN = 9, CLOSE = 17;
  var HOLIDAYS = ['2026-12-25', '2026-12-28', '2027-01-01', '2027-02-15', '2027-03-26', '2027-05-24', '2027-07-01', '2027-09-06', '2027-10-11', '2027-12-27', '2027-12-28',
    '2028-01-03', '2028-02-21', '2028-04-14', '2028-05-22', '2028-07-03', '2028-09-04', '2028-10-09', '2028-12-25', '2028-12-26'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function wall(ms) {
    var p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute };
  }
  function toUtc(y, m, d, h, mi) { // wall time in Toronto -> epoch ms
    var guess = Date.UTC(y, m - 1, d, h, mi);
    for (var i = 0; i < 2; i++) { var w = wall(guess); guess += Date.UTC(y, m - 1, d, h, mi) - Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi); }
    return guess;
  }
  function isWorkDay(y, m, d) { var wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return wd > 0 && wd < 6 && HOLIDAYS.indexOf(y + '-' + pad(m) + '-' + pad(d)) < 0; }
  function nextDay(c) { var t = new Date(Date.UTC(c.y, c.m - 1, c.d + 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: OPEN, mi: 0 }; }
  function replyBy(fromMs, hours) {
    var left = (hours || 5) * 60, c = wall(fromMs || Date.now());
    var mins = c.h * 60 + c.mi;
    for (var guard = 0; guard < 60; guard++) {
      if (!isWorkDay(c.y, c.m, c.d) || mins >= CLOSE * 60) { c = nextDay(c); mins = OPEN * 60; continue; }
      if (mins < OPEN * 60) mins = OPEN * 60;
      var avail = CLOSE * 60 - mins;
      if (left <= avail) { mins += left; return toUtc(c.y, c.m, c.d, Math.floor(mins / 60), mins % 60); }
      left -= avail; c = nextDay(c); mins = OPEN * 60;
    }
    return (fromMs || Date.now()) + 5 * 3600e3;
  }
  function label(ms, lang) {
    var fa = lang === 'fa';
    return new Intl.DateTimeFormat(fa ? 'fa-IR-u-ca-gregory' : 'en-CA', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms)) + (fa ? ' (به وقت اتاوا)' : ' (Ottawa time)');
  }
  var api = { replyBy: replyBy, label: label, HOLIDAYS: HOLIDAYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MIR_BIZ = api;
})(this);
