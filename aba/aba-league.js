/* ABA LEAGUE - runs the calendar one day at a time.
   2012-13 to 2016-17 are simulated and lead into the real seasons. 2019-20 onward continues from the real 2018-19. */
/* HOW OFTEN PLAYERS MOVE: raise or lower these to taste. */
var ABA_BALANCE = { spread: 1, dogville: -2.3 }; // spread: how much better good teams play against Dogville. dogville: points per game added to Dogville
// stay: chance a player re-signs. trades: fewest and most in a season. tenDay: 10-day contracts and signings: other pickups, per season for both teams together
var ABA_MOVES = { stay: 0.93, trades: [1, 3], tenDay: 6, signings: 5, mostUsed: 20 };
/* */
var ABALeague = (function () {
  "use strict";
  var A = ABA, clamp = A.clamp, SEED = ABA_SETTINGS.seed, OT = ABA_SETTINGS.otherTeamName;
  var TI = {}, byNba = {}, DOG = 0;
  ABA_TEAMS.forEach(function (t, i) { TI[t.name] = i; byNba[t.nba] = i; if (t.name === "Dogville") DOG = i; });
  var L = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcd";

  /* ---------- dates (plain YYYY-MM-DD strings) ---------- */
  function ms(d) { return Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)); }
  function iso(m) { return new Date(m).toISOString().slice(0, 10); }
  function plus(d, n) { return iso(ms(d) + n * 864e5); }
  function diff(a, b) { return Math.round((ms(b) - ms(a)) / 864e5); }
  function label(y) { return y + "-" + String(y + 1).slice(2); }

  /* ---------- schedules ---------- */
  // Each ABA season follows the real NBA season five years earlier.
  // The two shortened NBA seasons are replaced with full 82-game ones.
  var SWAP = { "2019-20": "2010-11", "2020-21": "2009-10", "2011-12": "2006-07" }, KEYS = Object.keys(ABA_SCHEDULES).filter(function (k) { return k > "2014"; });
  function source(y) {
    var k = label(y - 5); if (SWAP[k]) return SWAP[k]; if (ABA_SCHEDULES[k]) return k;
    return KEYS[(y - 2032) % KEYS.length];
  }
  function schedule(y) {
    var days = {}, late = [], leap = new Date(Date.UTC(y + 1, 1, 29)).getUTCMonth() === 1;
    ABA_SCHEDULES[source(y)].split(" ").forEach(function (b) {
      var mm = b.slice(0, 2), dt = (+mm > 7 ? y : y + 1) + "-" + mm + "-" + b.slice(2, 4), g = [];
      for (var i = 4; i < b.length; i += 2) g.push([byNba[ABA_NBA_ORDER[L.indexOf(b[i])]], byNba[ABA_NBA_ORDER[L.indexOf(b[i + 1])]]]);
      if (mm + b.slice(2, 4) === "0229" && !leap) late = g; else days[dt] = g;
    });
    late.forEach(function (g) { // no Feb 29 this year: nearest day both teams are free
      for (var k = 0; k < 40; k++) {
        var d = plus((y + 1) + "-02-28", k % 2 ? (k + 1) / 2 : -k / 2);
        if (!days[d]) continue;
        if (!days[d].some(function (x) { return x.indexOf(g[0]) >= 0 || x.indexOf(g[1]) >= 0; })) { days[d].push(g); return; }
      }
    });
    var n = 0, out = [];
    Object.keys(days).sort().forEach(function (d) { days[d].forEach(function (g) { out.push({ n: n++, date: d, h: g[0], a: g[1] }); }); });
    return out;
  }

  /* ---------- starting point: the end of 2018-19 ---------- */
  function story(b, s, early) {
    if (!s) return; b.fx = {};
    Object.keys(s.times || {}).forEach(function (k) { if (!(early && s.early && s.early[k])) b[k] *= s.times[k]; });
    if (early) Object.keys(s.early || {}).forEach(function (k) { b[k] *= s.early[k]; });
    Object.keys(s.plus || {}).forEach(function (k) { b[k] += s.plus[k]; });
    ["tussle", "fast", "bumbly", "lefty", "spark", "bench", "starts", "mid", "turn", "joke", "enforcer", "energy"].forEach(function (k) { if (s[k] && !((k === "bench" || k === "starts") && early && s.early)) b.fx[k] = s[k]; });
    b.p3 = clamp(b.p3, 0.004, 0.97);
  }
  /* strengths for a player nobody has stats for: always the same for the same name */
  function invent(b, x, n) {
    var r = A.rng("new|" + n), t = r(), m = r();
    b.mpg = x.mpg === undefined ? 5 + 17 * A.m.pow(m, 2.2) : x.mpg;
    var pn = A.pos({ pos: ABA_POS[n], orb: 0, drb: 0 }); t = pn >= 4.5 ? 0 : pn >= 3.5 ? 0.9 : pn <= 2 ? 0.5 : 0.9; if (pn === 4) { b.orb *= 1.4; b.drb *= 1.25; b.p3 *= 0.7; }
    if (t < 0.33) { b.orb *= 1.9; b.drb *= 1.6; b.ast *= 0.7; b.p3 = 0.01; b.f2 += 0.03; } // big
    else if (t < 0.66) { b.ast *= 1.6; b.orb *= 0.7; b.p3 = 0.45; } // guard
    b.u *= A.m.exp(r.g(0, 0.14)); b.f2 += r.g(0, 0.025); b.f3 += r.g(0, 0.02); b.ft = clamp(b.ft + r.g(0, 0.07), 0.45, 0.92); b.ftr *= A.m.exp(r.g(0, 0.2));
  }
  /* 2017-18 was a higher-shooting season, so its sheet is scaled to 2018-19 levels and counts a bit less */
  function scaled17() {
    var a = ABA_REAL["2017"], b = ABA_REAL["2018"], out = [], W = 0.45, seen18 = {}; ["D", "O"].forEach(function (k) { b.reg[k].forEach(function (r) { seen18[r[0]] = (seen18[r[0]] || 0) + r[3]; }); });
    if (!a) return out;
    function tot(R, i) { return R.reg.D.concat(R.reg.O).reduce(function (s, r) { return s + r[i]; }, 0) / (tm(R)); }
    function tm(R) { return R.reg.D.concat(R.reg.O).reduce(function (s, r) { return s + r[3]; }, 0); }
    var k = []; for (var i = 1; i < 15; i++) k[i] = i < 4 ? 1 : tot(b, i) / tot(a, i);
    var p2 = ((tot(b, 4) - tot(b, 6)) / (tot(b, 5) - tot(b, 7))) / ((tot(a, 4) - tot(a, 6)) / (tot(a, 5) - tot(a, 7)));
    a.reg.D.concat(a.reg.O).forEach(function (r) {
      var w = seen18[r[0]] > 300 ? 0.15 : W, o = [r[0]]; for (var i = 1; i < 15; i++) o[i] = r[i] * k[i] * w; // a wild shooting year, so it only counts a little
      o[4] = o[6] + (r[4] - r[6]) / Math.max(1, r[5] - r[7]) * (o[5] - o[7]) * p2; // twos at the scaled percentage
      out.push(o);
    });
    return out;
  }
  function opened(y, n) { var o = typeof ABA_OPENING === "undefined" ? null : ABA_OPENING[y]; return !o ? "" : o.D.indexOf(n) >= 0 ? "D" : o.O.indexOf(n) >= 0 ? "O" : ""; }
  function joins(id) { var y = ABA_ARRIVED[id] || 2012; while (ABA_OVERSEAS[id] && ABA_OVERSEAS[id][y]) y++; return y; } // first season in the ABA
  /* not everyone is ABA-ready right away: weaker players often need a year or more elsewhere first */
  function readyYear(id, q) {
    var y = joins(id), r = A.rng(SEED + "|ready|" + id)();
    var d = q > 7 ? (r < 0.8 ? 0 : 1) : q > 4 ? (r < 0.5 ? 0 : r < 0.8 ? 1 : 2) : (r < 0.25 ? 0 : r < 0.6 ? 1 : r < 0.85 ? 2 : 3);
    return ABA_OVERSEAS[id] || ABA_GONE[id] || (ABA_STORY[id] || {}).sticks > 0.7 ? y : y + d;
  }
  /* players who come and go: 1 to 3 years in the ABA, then 1 to 3 years somewhere else */
  function roaming(id, y) {
    if (!(ABA_STORY[id] || {}).roams || y === 2017 || y === 2018) return false;
    var R = A.rng(SEED + "|roam|" + id), off = false, left = 1 + Math.floor(R() * 3);
    for (var i = 2012; i <= y; i++) {
      if (i === 2017) { off = false; left = 2 + Math.floor(R() * 2); }
      if (!left) { off = !off; left = 1 + Math.floor(R() * (off ? 2.5 : 3)); }
      left--;
    }
    return off;
  }
  function ready(S, p) { return !(p.wait > S.y) && !roaming(p.id, S.y) && (idle(S, p) < 4 || !!(ABA_STORY[p.id] || {}).roams); } // after four years away nobody calls any more
  function on17() { var o = {}, a = ABA_REAL["2017"]; if (a) ["D", "O"].forEach(function (k) { a.reg[k].forEach(function (r) { (o[r[0]] = o[r[0]] || {})[k] = r[1]; }); }); return o; }
  function start(early) {
    var R = A.rng(SEED + "|start"), real = ABA_REAL["2018"], rows = {}, on = {};
    ["D", "O"].forEach(function (k) {
      real.reg[k].concat(real.po[k]).forEach(function (r) { (rows[r[0]] = rows[r[0]] || []).push(r); });
      real.reg[k].forEach(function (r) { (on[r[0]] = on[r[0]] || {})[k] = r[1]; });
    });
    var o17 = on17(); scaled17().forEach(function (r) { (rows[r[0]] = rows[r[0]] || []).push(r); });
    Object.keys(ABA_EXTRA).forEach(function (n) { if (!rows[n]) rows[n] = [[n, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]; });
    var po = {}; ["D", "O"].forEach(function (k) { real.po[k].forEach(function (r) { po[r[0]] = k; }); });
    if (!early) Object.keys(rows).forEach(function (n) { if ((ABA_GONE[n] || { last: 9999 }).last < 2018) delete rows[n]; });
    var S = { P: {}, y: 2018, past: false, seasons: [], pow: [], cur: null, edge: 0.007, left: {} };
    Object.keys(rows).forEach(function (n) {
      var b = A.rate(rows[n]), x = o17[n] || on[n] ? null : ABA_EXTRA[n], o = on[n] || o17[n] || {}, q = A.rng("trait|" + n);
      b.tS = A.m.exp(q.g(0, 0.3)); b.tB = A.m.exp(q.g(0, 0.35)); b.tT = A.m.exp(q.g(0, 0.15)); // each player's own knack for steals, blocks and turnovers
      if (x) invent(b, x, n);
      b.pos = ABA_POS[n]; b.d = 0; story(b, ABA_STORY[n], early);
      QUAL[n] = A.value(b);
      S.P[n] = { id: n, wait: !early && (on[n] || o17[n]) ? 0 : readyYear(n, QUAL[n]), first: realFirst(n), b: b, e: b, f: null, tm: "F", seen: Math.max((ABA_ARRIVED[n] || 2012) - 1, early ? 2011 : on[n] ? 2018 : o17[n] ? 2017 : 2015), inj: 0, why: "", end: 2019, dep: on[n] ? (opened(2018, n) ? 60 : 0) + (po[n] ? 100 : 0) + (o.D || 0) + (o.O || 0) : 0, side: po[n] || (x ? x.team || (A.rng("side|" + n)() < 0.5 ? "D" : "O") : 0) || ((o.D || 0) >= (o.O || 0) ? "D" : "O") };
    });
    ["D", "O"].forEach(function (k) {
      list(S).filter(function (p) { return p.side === k; }).sort(function (a, b) { return b.dep - a.dep; }).slice(0, 15)
        .forEach(function (p) { p.tm = k; p.end = 2019 + R.pick([0, 1, 1, 2, 2, 3]); });
    });
    if (!early) { S.later = []; list(S).forEach(function (p) { if ((ABA_ARRIVED[p.id] || 2012) > 2018) { S.later.push(p); delete S.P[p.id]; } }); }
    ABA_TEAMS.forEach(function (t, i) { S.pow[i] = (t.w1819 - 41) * 0.36; });
    return S;
  }
  /* 2012-13: the original players, on the sides they seem to have been on when 2017-18 opened.
     Everyone else joins in the year listed in ABA_ARRIVED. */
  function startPast() {
    var S = start(true), R = A.rng(SEED + "|past"), on = {}, o17 = on17(), real = ABA_REAL["2018"];
    S.y = 2011; S.past = true; S.later = []; S.core = {};
    ["D", "O"].forEach(function (k) { real.reg[k].forEach(function (r) { on[r[0]] = (on[r[0]] || "") + k; }); });
    list(S).forEach(function (p) {
      if (on[p.id] === "DO") p.side = p.side === "D" ? "O" : "D"; // moved during 2018-19, so began on the other side
      var a = o17[p.id]; // 2017-18 says more about the early years: one team = that team, two teams = they changed sides during it
      if (opened(2017, p.id)) p.side = opened(2017, p.id); else if (a) p.side = a.D && a.O ? (on[p.id] ? (p.side === "D" ? "O" : "D") : a.D > a.O ? "D" : "O") : a.D ? "D" : "O";
      p.tm = "F"; if (val(p) > 5 || ABA_GONE[p.id]) S.core[p.id] = 1;
      if (joins(p.id) > 2012) { S.later.push(p); delete S.P[p.id]; }
    });
    ["D", "O"].forEach(function (k) {
      list(S).filter(function (p) { return p.side === k && !(ABA_EXTRA[p.id] || {}).freeAgent; }).sort(function (a, b) { return (ready({ y: 2012 }, b) ? 1000 : 0) - (ready({ y: 2012 }, a) ? 1000 : 0) + (opened(2017, b.id) || ABA_GONE[b.id] ? 100 : 0) + val(b) - (opened(2017, a.id) || ABA_GONE[a.id] ? 100 : 0) - val(a) || (a.id < b.id ? -1 : 1); }).slice(0, 15).forEach(function (p) { p.tm = k; p.end = 2012 + R.pick([0, 1, 1, 2, 2, 3]); });
    });
    if (ABA_REAL["2017"]) ABA_REAL["2017"].standings.forEach(function (t) { S.pow[TI[t[0]]] = (t[1] - 41) * 0.36; });
    S.pow = S.pow.map(function (x) { return 0.4 * x + R.g(0, 3); });
    return S;
  }
  /* a new player joins the league */
  function debut(S, d, p) {
    if (!(ABA_EXTRA[p.id] || { team: 1 }).team && A.rng("join|" + p.id)() < 0.75) p.side = strength(S, "D") > strength(S, "O") ? "O" : "D"; // most newcomers pick the team that needs help
    var k = p.side, r = roster(S, k), w = r.filter(function (x) { return !keep(S, x); }).pop();
    if (r.length < 15 || (w && val(p) > val(w))) {
      if (r.length >= 15) { w.tm = "F"; note(S, d, "sign", tname(k) + " waives " + w.id, [w.id]); }
      p.tm = k; p.end = S.y + 2; note(S, d, "sign", p.first ? tname(k) + " signs " + p.id : "Newcomer " + p.id + " joins the league and signs with " + tname(k), [p.id]);
    } else if (!p.first) note(S, d, "sign", "Newcomer " + p.id + " joins the league as a free agent", [p.id]);
  }
  function list(S) { return Object.keys(S.P).map(function (k) { return S.P[k]; }); }
  function roster(S, k) { return list(S).filter(function (p) { return p.tm === k; }).sort(function (a, b) { return A.value(b.e) - A.value(a.e) || (a.id < b.id ? -1 : 1); }); }
  function val(p) { return A.value(p.e); }
  function strength(S, k) { var s = 0; roster(S, k).slice(0, 9).forEach(function (p, i) { s += val(p) * (i < 5 ? 1 : 0.6); }); return s; }
  /* seasons since he last played in the ABA (0 if he played last season or never has) */
  function idle(S, p) { return S.past || !p.first ? 0 : Math.max(0, S.y - 1 - p.seen); }
  function regular(S, p) { // played a real part last season, so he gets his spot back
    var g = 0, m = 0, y = S.y - 1, l = S.seasons[S.seasons.length - 1];
    ["D", "O"].forEach(function (k) { if (ABA_REAL[y]) ABA_REAL[y].reg[k].forEach(function (r) { if (r[0] === p.id) { g += r[1]; m += r[3]; } }); else if (l && l.y === y && l.st[k][p.id]) { g += l.st[k][p.id][0]; m += l.st[k][p.id][2] / 60; } });
    return g >= 45 && m / g >= 14;
  }
  function keep(S, p) { return p.stick === S.y || (p.reg === S.y && S.cur.phase === "off") || val(p) > 6 || !!p.ten || (S.core && S.core[p.id]) || (ABA_GONE[p.id] && ABA_GONE[p.id].last === S.y); } // safe from being cut
  function tname(k) { return k === "D" ? "Dogville" : k === "O" ? OT : "free agency"; }
  function note(S, d, type, text, who) { S.cur.txns.push({ date: d, type: type, text: text, who: who || [] }); }

  /* good years and down years: nobody ages, everybody bounces around */
  function newForm(S, y, only) {
    (only || list(S)).forEach(function (p) {
      var R = A.rng(SEED + "|form|" + y + "|" + p.id), big = R() < 0.14 ? 1.9 : 1, o = p.f || { s: 0, r: 0 };
      var f = { s: clamp(0.35 * o.s + R.g(0, 0.85) * big, -2.6, 2.6), r: clamp(0.4 * o.r + R.g(0, 0.8), -2.4, 2.4) };
      var st = ABA_STORY[p.id] || {}; if (st.floor !== undefined) { f.s = Math.max(f.s, st.floor); f.r = Math.max(f.r, st.floor); } if (st.cap !== undefined) { f.s = Math.min(f.s, st.cap); f.r = Math.min(f.r, st.cap); }
      f.score = f.s * 0.62 + f.r * 0.38; p.f = f;
      var b = p.b, m = clamp(b.mpg * A.m.exp(0.085 * f.r + 0.05 * f.s) * (st.roams ? 1 : [1, 0.85, 0.7, 0.55][Math.min(3, idle(S, p))]), 2, 38), e = {}; // time away costs him minutes
      if (b.mpg < 12 && f.score > 1) m += 7 * (f.score - 1) + 3; // breakout off the bench
      e.mpg = m; e.pos = b.pos; e.d = b.d; if (b.fx) e.fx = b.fx; e.tS = b.tS; e.tB = b.tB; e.tT = b.tT; e.u = b.u * A.m.exp(0.06 * f.r + 0.025 * f.s); e.p3 = clamp((st.threes ? byYear(st.threes, y) : b.p3) * A.m.exp(R.g(0, 0.07)), 0.004, 0.97);
      e.f2 = b.f2 + 0.014 * f.s + R.g(0, 0.008); e.f3 = b.f3 + 0.014 * f.s + R.g(0, 0.01); e.ft = clamp(b.ft + R.g(0, 0.025), 0.45, 0.95);
      e.ftr = b.ftr * A.m.exp(R.g(0, 0.08)); e.orb = b.orb * A.m.exp(R.g(0, 0.08)); e.drb = b.drb * A.m.exp(R.g(0, 0.06));
      e.ast = b.ast * A.m.exp(R.g(0, 0.09)); e.pf = b.pf * A.m.exp(R.g(0, 0.06)); p.e = e;
    });
  }
  function byYear(t, y) { // fill in between the years given
    var k = Object.keys(t).map(Number).sort(function (a, b) { return a - b; }), i = 0; if (y <= k[0]) return t[k[0]]; if (y >= k[k.length - 1]) return t[k[k.length - 1]];
    while (k[i + 1] <= y) i++; return t[k[i]] + (t[k[i + 1]] - t[k[i]]) * (y - k[i]) / (k[i + 1] - k[i]);
  }
  function blankRec() { return ABA_TEAMS.map(function () { return { w: 0, l: 0, hw: 0, hl: 0, aw: 0, al: 0, cw: 0, cl: 0, pf: 0, pa: 0, st: 0, l10: [] }; }); }

  /* ---------- new season: June 28 ---------- */
  function newSeason(S, d) {
    var y = S.y + 1, R = A.rng(SEED + "|summer|" + y);
    if (S.cur) { S.cur.final = finalRosters(S); S.seasons.push(S.cur); }
    S.y = y;
    S.cur = { y: y, label: label(y), src: source(y), phase: "off", games: schedule(y), next: 0, rec: blankRec(), st: { D: {}, O: {} }, po: { D: {}, O: {} }, txns: [], e: {}, ctx: {}, series: null, round: 0, champ: null };
    Object.keys(ABA_GONE).forEach(function (n) { if (ABA_GONE[n].last < y && S.P[n]) { delete S.P[n]; note(S, d, "gone", n + ": " + ABA_GONE[n].why.charAt(0).toLowerCase() + ABA_GONE[n].why.slice(1), [n]); } });
    var fresh = []; if (S.later) S.later = S.later.filter(function (p) { if (joins(p.id) !== y || ABA_JOINED[p.id]) return true; S.P[p.id] = p; return false; });
    list(S).forEach(function (p) { if (p.wait === y && p.tm === "F") fresh.push(p.id); });
    if (!S.past) farewells(S, y, d);
    list(S).forEach(function (p) {
      if (p.tm !== "F" && roaming(p.id, y)) { var w = away(p.id, y); note(S, d, "fa", p.id + " leaves " + tname(p.tm) + (w === "D-League" ? " for the D-League" : " to play in " + w), [p.id]); p.tm = "F"; p.ten = 0; }
      var st = ABA_STORY[p.id] && ABA_STORY[p.id].sticks; if (!S.past && p.tm !== "F" && regular(S, p)) p.reg = y;
      if (st && ready(S, p) && A.rng(SEED + "|stick|" + y + p.id)() <= st) p.stick = y; // will hang on to a spot this year
    });
    newForm(S, y); list(S).forEach(function (p) { p.inj = 0; p.why = ""; if (p.ten) { p.ten = 0; p.tm = "F"; } S.cur.e[p.id] = { e: p.e, s: p.f.score }; });
    S.edge *= 0.6;
    S.pow = S.pow.map(function (x) { return 0.72 * x + R.g(0, 2.5); });
    var m = S.pow.reduce(function (a, b) { return a + b; }, 0) / 30; S.pow = S.pow.map(function (x) { return x - m; });
    // free agents decide between July 1 and mid August, best players first
    var fa = list(S).filter(function (p) { return p.tm !== "F" && p.end <= y; }).sort(function (a, b) { return val(b) - val(a); });
    S.queue = []; var day = y + "-07-01";
    fa.forEach(function (p, i) { S.queue.push({ date: day, id: p.id }); if (R() < 0.75) day = plus(day, 1 + Math.floor(R() * 3)); });
    fresh.forEach(function (id, i) { S.queue.push({ date: y + "-09-" + String(3 + Math.floor(i * 16 / Math.max(fresh.length, 1))).padStart(2, "0"), rookie: id }); });
    S.queue.push({ date: y + "-09-20", fill: true });
    Object.keys(ABA_GONE).forEach(function (n) { if (ABA_GONE[n].last === y && S.P[n]) S.queue.push({ date: y + "-09-21", farewell: n }); });
    // trade dates and roster-churn dates for the season
    var o = S.cur.games[0].date, tr = ABA_MOVES.trades, n = tr[0] + Math.floor(A.m.pow(R(), 1.3) * (tr[1] - tr[0] + 1)); S.trades = []; S.churn = []; S.tens = [];
    if (!S.past && R() < 0.12) S.trades.push(y + "-08-" + (20 + Math.floor(R() * 9)));
    for (var i = 0; i < n; i++) S.trades.push(plus(o, 25 + Math.floor(R() * 82)));
    for (i = 0; i < ABA_MOVES.signings; i++) S.churn.push([plus(o, 12 + Math.floor(R() * 150)), R() < 0.5 ? "D" : "O"]);
    for (i = 0; i < ABA_MOVES.tenDay; i++) S.churn.push([plus((y + 1) + "-01-05", Math.floor(R() * 80)), i % 2 ? "D" : "O", "ten"]);
  }
  /* careers wind down: veterans nobody signs any more retire or leave for good */
  function realFirst(id) {
    var f = 0; ["2018", "2017"].forEach(function (y) { ["D", "O"].forEach(function (k) { ABA_REAL[y].reg[k].forEach(function (x) { if (x[0] === id) f = +y; }); }); });
    return f;
  }
  function lastIn(S, p) {
    var l = p.first; ["2017", "2018"].forEach(function (y) { ["D", "O"].forEach(function (k) { ABA_REAL[y].reg[k].forEach(function (x) { if (x[0] === p.id) l = Math.max(l, +y); }); }); });
    S.seasons.forEach(function (s) { if (s.st.D[p.id] || s.st.O[p.id]) l = Math.max(l, s.y); }); return l;
  }
  function farewells(S, y, d) {
    var pool = roster(S, "F").length, gone = 0;
    roster(S, "F").slice().reverse().forEach(function (p) {
      var st = ABA_STORY[p.id] || {}, c = S.cur, last = S.seasons[S.seasons.length - 1], gp = 0;
      if ((gone >= 3 && idle(S, p) < 4) || pool <= 20 || !p.first || ABA_GONE[p.id] || st.star || st.sticks > 0.7) return;
      S.seasons.slice(-2).forEach(function (s) { if (s.y > 2018) ["D", "O"].forEach(function (k) { gp += (s.st[k][p.id] || [0])[0]; }); });
      var away1 = y - 1 - p.seen, yrs = y - p.first, R = A.rng(SEED + "|bye|" + y + "|" + p.id);
      if (yrs < 4 || away1 < 1 || gp > 45 || A.value(p.b) > 8) return;
      if (away1 < 4 && R() > 0.14 + 0.13 * Math.min(3, away1)) return;
      var w = R() < 0.55 ? "" : away(p.id, y), over = w && w !== "D-League";
      S.left[p.id] = { last: lastIn(S, p), why: over ? "Left the ABA to finish his career in " + w : "Retired from basketball" };
      note(S, d, "gone", p.id + (over ? " leaves the ABA for good to play in " + w : " retires from basketball"), [p.id]); delete S.P[p.id]; pool--; gone++;
    });
  }
  function finalRosters(S) { return { D: roster(S, "D").map(function (p) { return p.id; }), O: roster(S, "O").map(function (p) { return p.id; }) }; }

  function years(R) { return R.pick([1, 1, 2, 2, 3, 4]); }
  function decide(S, d, q) {
    if (q.farewell) { // a last season on a roster
      var e = S.P[q.farewell], cut = e.tm === "F" && roster(S, e.side).filter(function (x) { return !keep(S, x); }).pop();
      if (cut) swapIn(S, d, e.side, cut, e, function () { return 1; }); return;
    }
    if (q.rookie) { debut(S, d, S.P[q.rookie]); return; }
    var R = A.rng(SEED + "|fa|" + S.y + "|" + (q.id || "fill"));
    if (q.fill) {
      Object.keys(ABA_STORY).forEach(function (n) { // storied players who will hang on this year cannot be cut in camp
        var st = ABA_STORY[n].sticks, p = S.P[n]; if (st && p && ready(S, p) && A.rng(SEED + "|stick|" + S.y + n)() <= st) p.stick = S.y;
      });
      ["D", "O"].forEach(function (k) { fill(S, d, k, R); });
      // camp battles: a better free agent can take the last spots
      ["D", "O", "D", "O"].forEach(function (k) {
        var worst = roster(S, k).pop(), best = roster(S, "F").filter(function (x) { return ready(S, x); })[0];
        if (best && worst && !keep(S, worst) && val(best) > 1.15 * val(worst)) { swapIn(S, d, k, worst, best, R); }
      });
      // storied players hang on to a spot
      Object.keys(ABA_STORY).forEach(function (n) {
        var st = ABA_STORY[n].sticks, p = S.P[n]; if (!st || !p || !ready(S, p) || A.rng(SEED + "|stick|" + S.y + n)() > st) return;
        if (p.tm === "F") {
          var k = roster(S, "D").filter(function (x) { return Math.abs(A.pos(x.b) - A.pos(p.b)) <= 0.5; }).length < roster(S, "O").filter(function (x) { return Math.abs(A.pos(x.b) - A.pos(p.b)) <= 0.5; }).length ? "D" : "O";
          var weak = function (t) { return roster(S, t).filter(function (x) { return !keep(S, x) && !lastC(S, t, x); }).pop(); }, cut = weak(k); if (!cut) { k = k === "D" ? "O" : "D"; cut = weak(k); } if (!cut) return; swapIn(S, d, k, cut, p, R); // the weakest one goes
        }
        p.stick = S.y;
      });
      bigs(S, d); return;
    }
    var p = S.P[q.id], from = p.tm, to = from === "D" ? "O" : "D"; p.tm = "F";
    var gap = (strength(S, from) - strength(S, to)) / 10, star = val(p) > 11, home = p.side === from;
    var stay = clamp(ABA_MOVES.stay - 0.04 * gap + (star ? 0.02 : 0) + (home ? 0.03 : 0), 0.4, 0.99);
    if (star || (ABA_STORY[p.id] || {}).star || (ABA_STORY[p.id] || {}).with) stay = Math.max(stay, 0.985);
    var bro = (ABA_STORY[p.id] || {}).with; if (bro && S.P[bro] && S.P[bro].tm !== from && S.P[bro].tm !== "F") stay = 0.3; // wants to play with his brother
    if (S.past) stay = 1;
    if (roster(S, to).length >= 15) stay = 1;
    var k = R() < stay ? from : to, yr = years(R);
    if (roster(S, from).length + 0 >= 13 && val(p) < 4.5 && roster(S, "F").length > 3 && !keep(S, p) && R() < 0.4) { note(S, d, "fa", p.id + " is not re-signed by " + tname(from) + " and becomes a free agent", [p.id]); return; }
    p.tm = k; p.end = S.y + yr;
    note(S, d, "fa", k === from ? p.id + " re-signs with " + tname(k) + " (" + yr + (yr > 1 ? " years)" : " year)") : p.id + " leaves " + tname(from) + " and signs with " + tname(k) + " (" + yr + (yr > 1 ? " years)" : " year)"), [p.id]);
  }
  function fill(S, d, k, R) {
    while (roster(S, k).length < 15 && roster(S, "F").length) { var c = roster(S, "F"), rd = c.filter(function (x) { return ready(S, x); }), p = R.w((rd.length ? rd : c).slice(0, 5), function (x) { return val(x) * fits(S, k, x) * (idle(S, x) ? 2 : 1); }); p.tm = k; p.end = S.y + 1; note(S, d, "sign", tname(k) + " signs " + p.id + from(S, p), [p.id]); }
  }
  /* where a player spends a season outside the ABA; stays put for a year or two, then may move */
  var QUAL = {}; // better players land in the better leagues
  function away(id, y) {
    if (ABA_OVERSEAS[id] && ABA_OVERSEAS[id][y]) return ABA_OVERSEAS[id][y];
    var P = QUAL[id] > 6 ? 1.7 : QUAL[id] > 3 ? 1.2 : 0.8, names = Object.keys(ABA_COUNTRIES), tot = 0, wt = names.map(function (n) { var v = A.m.pow(ABA_COUNTRIES[n], P); tot += v; return v; });
    function where(x) { x *= tot; for (var i = 0; i < names.length; i++) { x -= wt[i]; if (x < 0) return names[i]; } return names[0]; }
    var R = A.rng(SEED + "|away|" + id), w = "", home = ABA_HOME[id];
    for (var i = ABA_ARRIVED[id] || 2012; i <= y; i++) {
      var a = R(), b = R(), c = R(), e = R();
      if (!w || a < 0.45) w = b < 0.52 ? "D-League" : home && c < 0.8 ? home : where(e);
    }
    return w;
  }
  function from(S, p) { if (ABA_JOINED[p.id] && ABA_ARRIVED[p.id] === S.y) return ""; var w = away(p.id, S.cur.phase === "off" && p.seen < S.y - 1 && (ABA_ARRIVED[p.id] || 2012) < S.y ? S.y - 1 : S.y); /* where he spent last season */ return p.cut === S.y || p.seen >= S.y ? "" : w === "D-League" ? " from the D-League" : " from a team in " + w; }
  /* players a team has used this season, counting everyone on the roster now */
  function used(S, k) {
    var u = {}; Object.keys(S.cur.st[k]).forEach(function (id) { u[id] = 1; }); roster(S, k).forEach(function (p) { u[p.id] = 1; }); return u;
  }
  function room(S, k) { return Object.keys(used(S, k)).length < ABA_MOVES.mostUsed - 3 + Math.floor(A.rng(SEED + "|room|" + S.y + k)() * 4); }
  /* 10-day contracts, mostly from the D-League */
  function justCut(p, k, d) { return p.ck === k && p.cd > d; } // a team does not take back someone it cut in the last 45 days
  function tenDay(S, d, k, R) {
    if (roster(S, k).some(function (p) { return p.ten; })) return;
    var mine = S.cur.st[k], f = roster(S, "F").filter(function (p) { return !p.inj && !justCut(p, k, d) && (room(S, k) || mine[p.id]); }); if (!f.length) return;
    var p = R.w(f, function (p) { return (ready(S, p) ? 1 : 0.25) * (away(p.id, S.y) === "D-League" ? 4 : 1) * fits(S, k, p) * Math.sqrt(val(p)); }), fr = from(S, p);
    p.nw = plus(d, 21); p.tm = k; p.ten = plus(d, 10); p.end = S.y + 1; S.tens.push({ date: p.ten, id: p.id, k: k });
    note(S, d, "sign", tname(k) + " signs " + p.id + fr + " to a 10-day contract", [p.id]);
  }
  function tenUp(S, d, t) {
    var p = S.P[t.id]; if (!p || !p.ten || p.tm !== t.k) return; p.ten = 0;
    var R = A.rng(SEED + "|tenup|" + d + t.id), cut = roster(S, t.k).filter(function (x) { return x !== p && !keep(S, x) && !lastC(S, t.k, x); }).pop();
    if (R() < 0.25 && cut) { cut.ck = t.k; cut.cd = plus(d, 45); cut.tm = "F"; cut.cut = S.y; note(S, d, "sign", tname(t.k) + " signs " + p.id + " for the rest of the season and waives " + cut.id, [p.id, cut.id]); }
    else { p.tm = "F"; p.cut = S.y; note(S, d, "sign", p.id + "'s 10-day contract with " + tname(t.k) + " is up", [p.id]); }
  }
  function swapIn(S, d, k, out, inn, R) {
    var f = from(S, inn); out.cut = S.y;
    if (S.cur.phase !== "off") inn.nw = plus(d, 21);
    out.ck = k; out.cd = plus(d, 45); out.tm = "F"; inn.tm = k; inn.end = S.y + 1 + (R() < 0.2 ? 1 : 0);
    note(S, d, "sign", tname(k) + " signs " + inn.id + f + " and waives " + out.id, [inn.id, out.id]);
  }
  function bigs(S, d) { // each side needs at least three who can rebound
    ["D", "O"].forEach(function (k) {
      var o = k === "D" ? "O" : "D", mine = roster(S, k), have = mine.filter(function (p) { return A.isBig(p.b); }).length;
      var theirs = roster(S, o).filter(function (p) { return A.isBig(p.b); });
      if (!S.past && have < 3 && theirs.length > 3) {
        var g = theirs[Math.floor(theirs.length / 2)], c = mine.filter(function (p) { return !A.isBig(p.b); }).sort(function (a, b) { return Math.abs(val(a) - val(g)) - Math.abs(val(b) - val(g)); })[0];
        doTrade(S, d, k === "D" ? c : g, k === "D" ? g : c);
      }
    });
  }
  function doTrade(S, d, a, b, a2, b2) {
    a.dealt = b.dealt = S.y; if (a2) a2.dealt = b2.dealt = S.y;
    a.tm = "O"; b.tm = "D"; if (a2) { a2.tm = "O"; b2.tm = "D"; }
    note(S, d, "trade", "Dogville trades " + a.id + (a2 ? " and " + a2.id : "") + " to " + OT + " for " + b.id + (b2 ? " and " + b2.id : ""), [a.id, b.id].concat(a2 ? [a2.id, b2.id] : []));
  }
  function fixed(p) { var s = ABA_STORY[p.id] || {}; return s.star || s.with; }
  /* how much a team could use this player: more if it is short at the position */
  function fits(S, k, p) { var n = roster(S, k).filter(function (x) { return Math.abs(A.pos(x.b) - A.pos(p.b)) <= 0.5; }).length; return (n < 2 ? 3 : n < 3 ? 1.2 : 0.6) * ((ABA_STORY[p.id] || {}).sticks ? 3 : 1); }
  function lastC(S, k, p) { return A.pos(p.b) >= 4.5 && roster(S, k).filter(function (x) { return A.pos(x.b) >= 4.5; }).length <= 2; }
  function tryTrade(S, d) {
    var R = A.rng(SEED + "|trade|" + d), D = roster(S, "D").filter(function (p) { return p.inj < 5 && !p.ten && p.dealt !== S.y; }), O = roster(S, "O").filter(function (p) { return p.inj < 5 && !p.ten && p.dealt !== S.y; }), c = [];
    D.slice(0, 13).forEach(function (a, i) {
      O.slice(0, 13).forEach(function (b, j) {
        var va = val(a), vb = val(b), r = Math.abs(va - vb) / Math.max(va, vb);
        if (r < 0.2) c.push({ a: a, b: b, w: (i < 2 || j < 2 ? 0.02 : i < 4 || j < 4 ? 0.25 : i < 10 && j < 10 ? 1 : 0.5) * (Math.abs(A.pos(a.b) - A.pos(b.b)) <= 1 ? 1 : 0.15) * (fixed(a) || fixed(b) ? 0 : 1) * (S.past ? (a.side === "O" ? 6 : 1) * (b.side === "D" ? 6 : 1) : 1) }); // the early years drift back toward the real 2017-18 rosters
      });
    });
    if (!c.length) return;
    var x = R.w(c, function (t) { return t.w; }), y = null;
    if (R() < 0.12) { c = c.filter(function (t) { return t.a !== x.a && t.b !== x.b && A.isBig(t.a.b) === A.isBig(t.b.b); }); if (c.length) y = R.w(c, function (t) { return t.w; }); }
    doTrade(S, d, x.a, x.b, y && y.a, y && y.b);
  }

  /* ---------- injuries ---------- */
  function healOne(S) { list(S).forEach(function (p) { if (p.inj > 0) { p.inj--; if (!p.inj) p.why = ""; } }); }
  function hurt(S, d, key, box) {
    var R = A.rng(SEED + "|inj|" + key);
    ["D", "O"].forEach(function (k, i) {
      Object.keys(box[i]).sort().forEach(function (id) {
        var r = R(), z = R(), n = R(), w = R(); if (r > 0.021 * ((ABA_STORY[id] || {}).hurt || 1) * box[i][id][2] / 60 / 28) return;
        var p = S.P[id];
        var set = ABA_INJURIES[z < 0.6 ? "minor" : z < 0.88 ? "medium" : z < 0.975 ? "major" : "season"], o = set[Math.floor(w * set.length)];
        p.inj = o[1] >= 99 ? 999 : o[1] + Math.floor(n * (o[2] - o[1] + 1)); p.why = o[0];
        if (p.inj >= 5) note(S, d, "injury", id + " (" + tname(k) + ") is out " + (p.inj > 90 ? "for the season" : "about " + p.inj + " games") + " with " + p.why, [id]);
      });
    });
  }

  /* ---------- playing games ---------- */
  function sidesFor(S, cur, key, h, a) {
    var c = cur.ctx[key];
    function mk(t) { var k = t === DOG ? "D" : "O"; return { name: ABA_TEAMS[t].name, edge: k === "D" ? c.edge : -c.edge, list: c[k].map(function (id) { var e = cur.e[id].e; if (c.nw && c.nw.indexOf(id) >= 0) { e = JSON.parse(JSON.stringify(e)); e.fx = e.fx || {}; e.fx.fresh = 1; } return [id, e]; }) }; }
    return [mk(h), mk(a)];
  }
  /* nobody ever plays hurt: a team that runs short signs a healthy free agent, even in the playoffs */
  function cover(S, d, k) {
    for (var n = 0; n < 8 && roster(S, k).filter(function (p) { return !p.inj; }).length < 8; n++) {
      var used1 = S.cur.st[k], f = roster(S, "F").filter(function (p) { return !p.inj; }); if (!f.length) return;
      var p = f.filter(function (x) { return used1[x.id]; })[0] || f[0], fr = from(S, p);
      p.nw = plus(d, 21); p.tm = k; p.ten = "9999"; p.end = S.y + 1; note(S, d, "sign", tname(k) + " signs " + p.id + fr + " for the rest of the season to cover for injuries", [p.id]);
    }
  }
  function playDog(S, d, g, key, po) {
    cover(S, d, "D"); cover(S, d, "O");
    var cur = S.cur; cur.ctx[key] = { edge: S.edge + (ABA_BALANCE.dogville - ABA_BALANCE.spread * S.pow[g.h === DOG ? g.a : g.h]) / 366, D: active(S, "D", key), O: active(S, "O", key) };
    cur.ctx[key].nw = list(S).filter(function (p) { return p.tm !== "F" && (p.nw > d || idle(S, p) > 1); }).map(function (p) { return p.id; }); // just signed or long gone: comes off the bench
    var r = A.simGame(SEED + "|g|" + key, sidesFor(S, cur, key, g.h, g.a), { playoff: po, calm: d >= ABA_SETTINGS.newClock });
    g.hs = r.hs; g.as = r.as; g.ot = r.ot; g.key = key; g.po = po;
    var bx = g.h === DOG ? r.box : [r.box[1], r.box[0]]; g.box = bx;
    var st = po ? cur.po : cur.st;
    ["D", "O"].forEach(function (k, i) {
      Object.keys(bx[i]).forEach(function (id) { S.P[id].seen = S.y; if (!S.P[id].first) S.P[id].first = S.y; var t = st[k][id] = st[k][id] || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; bx[i][id].forEach(function (v, j) { t[j] += v; }); });
    });
    healOne(S); hurt(S, d, key, bx);
    r.tussles.forEach(function (x, i) { // now and then the commissioner steps in
      var q = A.rng(SEED + "|ban|" + key + i), p = S.P[x[0]]; if (!x[2] || q() > 0.3 || p.inj) return;
      p.inj = q() < 0.75 ? 1 : 2; p.why = "a suspension"; note(S, d, "tussle", "Commissioner " + ABA_STAFF.commissioner[0] + " suspends " + x[0] + " " + p.inj + (p.inj > 1 ? " games" : " game") + " for a tussle with " + x[1], [x[0], x[1]]);
    });
  }
  /* the deep bench gets a turn now and then */
  function active(S, k, key) { var r = roster(S, k), ok = r.filter(function (p) { return !p.inj; }); var tn = ok.filter(function (p) { return p.ten; }); if (tn.length && ok.indexOf(tn[0]) > 12) { ok = ok.filter(function (p) { return p !== tn[0]; }); ok.splice(12, 0, tn[0]); } ok = ok.filter(function (p, i) { // some end-of-bench players get their own chance to dress
      var t = (ABA_STORY[p.id] || {}).turn; return !t || A.rng(SEED + "|turn|" + key + p.id)() < t * (0.65 + 0.45 * A.rng(SEED + "|turns|" + S.y + p.id)()); // some years more than others
    });
    var tu = ok.filter(function (p) { return (ABA_STORY[p.id] || {}).turn; })[0]; if (tu && ok.indexOf(tu) > 12) { ok = ok.filter(function (p) { return p !== tu; }); ok.splice(12, 0, tu); }
    return ok.slice(0, 13).map(function (p) { return p.id; }); }
  function playOther(S, g, key, po) {
    var R = A.rng(SEED + "|g|" + key), m = Math.round(R.g((S.pow[g.h] - S.pow[g.a]) * (po ? 1.1 : 1) + 2.6, 12)), t = R.g(196, 15), ot = 0;
    if (m === 0) { ot = 1; t += 18; m = Math.round(R.g(0, 5)) || (R() < 0.55 ? 3 : -2); }
    g.hs = Math.round((t + m) / 2); g.as = g.hs - m; g.ot = ot; g.key = key; g.po = po;
  }
  function record(cur, g) {
    var h = cur.rec[g.h], a = cur.rec[g.a], hw = g.hs > g.as, c = ABA_TEAMS[g.h].conf === ABA_TEAMS[g.a].conf;
    h.pf += g.hs; h.pa += g.as; a.pf += g.as; a.pa += g.hs;
    if (hw) { h.w++; h.hw++; a.l++; a.al++; if (c) { h.cw++; a.cl++; } } else { a.w++; a.aw++; h.l++; h.hl++; if (c) { a.cw++; h.cl++; } }
    [[h, g.a, hw], [a, g.h, !hw]].forEach(function (x) { var v = x[0].vs = x[0].vs || {}; v = v[x[1]] = v[x[1]] || [0, 0]; v[x[2] ? 0 : 1]++; });
    [[h, hw], [a, !hw]].forEach(function (x) { x[0].st = x[1] ? Math.max(1, x[0].st + 1) : Math.min(-1, x[0].st - 1); x[0].l10.push(x[1] ? 1 : 0); if (x[0].l10.length > 10) x[0].l10.shift(); });
  }

  /* ---------- ties, by the NBA's rules, starting in 2026-27 ----------
     Record against each other, then conference record, record against playoff teams in the conference and then in the other
     one, and point difference. When somebody comes out ahead or drops out, the rest start over from the top.
     (The ABA has no divisions, so those steps are skipped.) Earlier seasons keep the order they were played with. */
  function pctOf(w, l) { return w + l ? w / (w + l) : 0; }
  function against(r, ids) { var w = 0, l = 0; ids.forEach(function (i) { var v = r.vs && r.vs[i]; if (v) { w += v[0]; l += v[1]; } }); return pctOf(w, l); }
  function topEight(cur, conf) { // everybody with a playoff record, ties for eighth included
    var l = ABA_TEAMS.map(function (x, i) { return i; }).filter(function (i) { return ABA_TEAMS[i].conf === conf; }), p = function (i) { return pctOf(cur.rec[i].w, cur.rec[i].l); }, line = l.map(p).sort(function (a, b) { return b - a; })[7]; return l.filter(function (i) { return p(i) >= line - 1e-9; });
  }
  function breakTies(cur, G) { // tied teams, best first
    var o = [], left = G.slice(), W = topEight(cur, "W"), E = topEight(cur, "E");
    while (left.length) {
      var g = left.slice(); while (g.length > 1) {
        var ids = g.map(function (x) { return x.i; }), mine = ABA_TEAMS[ids[0]].conf, n = g.length, st = [function (x) { return against(x.r, ids); }, function (x) { return pctOf(x.r.cw, x.r.cl); }, function (x) { return against(x.r, mine === "W" ? W : E); }, function (x) { return against(x.r, mine === "W" ? E : W); }, function (x) { return x.r.pf - x.r.pa; }];
        for (var k = 0; k < st.length && g.length === n; k++) { var v = g.map(st[k]), m = Math.max.apply(null, v); g = g.filter(function (x, j) { return m - v[j] < 1e-9; }); } if (g.length === n) g = [g.sort(function (a, b) { return a.i - b.i; })[0]];
      }
      o.push(g[0]); left = left.filter(function (x) { return x !== g[0]; });
    } return o;
  }
  /* ---------- standings ---------- */
  function table(cur, conf) {
    var t = []; ABA_TEAMS.forEach(function (x, i) { if (!conf || x.conf === conf) { var r = cur.rec[i], g = r.w + r.l; t.push({ i: i, name: x.name, r: r, pct: g ? r.w / g : 0 }); } });
    t.sort(function (a, b) { return b.pct - a.pct || b.r.w - a.r.w || (b.r.cw - b.r.cl) - (a.r.cw - a.r.cl) || (b.r.pf - b.r.pa) - (a.r.pf - a.r.pa) || a.i - b.i; });
    if (conf && cur.y >= 2026) { var by = [], z = 0; while (z < t.length) { var e = z + 1; while (e < t.length && Math.abs(t[e].pct - t[z].pct) < 1e-9) e++; by = by.concat(e - z > 1 ? breakTies(cur, t.slice(z, e)) : [t[z]]); z = e; } t = by; }
    if (conf) t.forEach(function (x, n) {
      x.seed = n + 1; x.gb = ((t[0].r.w - x.r.w) + (x.r.l - t[0].r.l)) / 2; x.pts = 2 * x.r.w - x.r.l;
      var done = x.r.w + x.r.l === 82;
      // best win total anyone outside the top 8 can still reach, and wins already banked by 8th
      var rest = t.filter(function (o) { return o !== x; }), mx = rest.map(function (o) { return 82 - o.r.l; }).sort(function (a, b) { return b - a; })[7], bank = rest.map(function (o) { return o.r.w; }).sort(function (a, b) { return b - a; })[7];
      var all = t.every(function (o) { return o.r.w + o.r.l === 82; });
      x.magic = mx + 1 - x.r.w; x.elim = 82 - x.r.l + 1 - bank;
      x.mark = all ? (n < 8 ? "*" : "#") : x.magic <= 0 ? "*" : x.elim <= 0 ? "#" : "";
      x.me = x.mark ? "" : n < 8 ? "M" + x.magic : "E" + x.elim;
    });
    return t;
  }

  /* ---------- playoffs ---------- */
  var RN = ["", "Quarterfinals", "Semifinals", "Conference Finals", "ABA Finals"], HOME = [1, 1, 0, 0, 1, 0, 1];
  function mkSeries(S, r, conf, hi, lo, d) { return { r: r, conf: conf, hi: hi.t, lo: lo.t, hs: hi.s, ls: lo.s, w: [0, 0], games: [], first: d }; }
  function better(S, a, b) { // home court by record
    var x = S.cur.rec[a.t], y = S.cur.rec[b.t];
    if (S.cur.y >= 2026 && x.w === y.w) { var h = x.vs && x.vs[b.t] || [0, 0]; if (h[0] !== h[1]) return h[0] > h[1] ? [a, b] : [b, a]; }
    return x.w !== y.w ? (x.w > y.w ? [a, b] : [b, a]) : (x.pf - x.pa >= y.pf - y.pa ? [a, b] : [b, a]);
  }
  function startPO(S, d) {
    var c = S.cur; c.phase = "po"; c.round = 1; c.series = [];
    ["W", "E"].forEach(function (k, ki) {
      var t = table(c, k).slice(0, 8).map(function (x) { return { t: x.i, s: x.seed }; });
      [[0, 7], [3, 4], [2, 5], [1, 6]].forEach(function (p, i) { c.series.push(mkSeries(S, 1, k, t[p[0]], t[p[1]], plus(d, (i + ki) % 2))); });
    });
  }
  function win(s) { return s.w[0] === 4 ? { t: s.hi, s: s.hs } : { t: s.lo, s: s.ls }; }
  function poDay(S, d) {
    var c = S.cur, played = [];
    c.series.forEach(function (s, si) {
      if (s.r !== c.round || s.w[0] === 4 || s.w[1] === 4) return;
      var since = diff(s.first, d); if (since < 0 || since % 2) return;
      var n = s.games.length, hh = HOME[n], g = { date: d, h: hh ? s.hi : s.lo, a: hh ? s.lo : s.hi, si: si, gn: n + 1 }, key = c.y + "-p" + si + "-" + (n + 1);
      if (g.h === DOG || g.a === DOG) playDog(S, d, g, key, true); else playOther(S, g, key, true);
      var hiWon = (g.hs > g.as) === !!hh; s.w[hiWon ? 0 : 1]++; s.games.push(g); played.push(g);
    });
    var cur = c.series.filter(function (s) { return s.r === c.round; });
    if (cur.every(function (s) { return s.w[0] === 4 || s.w[1] === 4; })) {
      if (c.round === 4) { c.champ = win(cur[0]).t; c.phase = "done"; note(S, d, "title", ABA_TEAMS[c.champ].name + " wins the " + (c.y + 1) + " ABA championship. Commissioner " + ABA_STAFF.commissioner[0] + " hands over the trophy"); return played; }
      c.round++; var nd = plus(d, 3);
      if (c.round === 4) { var o = better(S, win(cur[0]), win(cur[1])); c.series.push(mkSeries(S, 4, "F", o[0], o[1], nd)); }
      else for (var i = 0; i < cur.length; i += 2) { var a = win(cur[i]), b = win(cur[i + 1]), z = a.s < b.s ? [a, b] : [b, a]; c.series.push(mkSeries(S, c.round, cur[i].conf, z[0], z[1], plus(nd, (i / 2) % 2))); }
    }
    return played;
  }

  /* ---------- somebody new shows up in the middle of a season ---------- */
  function arrivals(S, d) {
    (S.later || []).slice().forEach(function (p) {
      var J = ABA_JOINED[p.id]; if (!J || J.date !== d || !S.cur) return; S.later = S.later.filter(function (x) { return x !== p; }); S.P[p.id] = p; p.wait = 0; p.first = 0;
      newForm(S, S.y, [p]); S.cur.e[p.id] = { e: p.e, s: p.f.score }; if (!J.team) { p.tm = "F"; note(S, d, "sign", "Newcomer " + p.id + " joins the league" + (J.from ? " from " + J.from : "") + " as a free agent", [p.id]); return; } var k = J.team, cut = roster(S, k).length < 15 ? null : roster(S, k).filter(function (x) { return !keep(S, x) && !lastC(S, k, x); }).pop() || roster(S, k).pop();
      if (cut) { cut.ck = k; cut.cd = plus(d, 45); cut.cut = S.y; cut.tm = "F"; } p.side = k; p.tm = k; p.end = S.y + 2; p.stick = S.y; p.nw = plus(d, 21);
      note(S, d, "sign", tname(k) + " signs " + p.id + (J.from ? " from " + J.from : "") + (cut ? " and waives " + cut.id : ""), cut ? [p.id, cut.id] : [p.id]);
    });
  }

  /* ---------- one calendar day ---------- */
  function step(S, d) {
    if (d.slice(5) === "06-28") newSeason(S, d);
    var c = S.cur; if (!c) return [];
    while (S.queue.length && S.queue[0].date <= d) decide(S, d, S.queue.shift());
    while (S.tens && S.tens.length && S.tens.some(function (t) { return t.date <= d; })) { var ti = S.tens.findIndex(function (t) { return t.date <= d; }); tenUp(S, d, S.tens.splice(ti, 1)[0]); }
    if (c.phase !== "po" && c.phase !== "done") {
      if (S.trades.indexOf(d) >= 0) tryTrade(S, d);
      S.churn.forEach(function (x, i) {
        if (x[0] !== d) return; if (x[2]) { tenDay(S, d, x[1], A.rng(SEED + "|ten|" + d + i)); return; }
        var R = A.rng(SEED + "|churn|" + d + i), r = roster(S, x[1]), o = R.pick(r.slice(11).filter(function (p) { return !keep(S, p) && !lastC(S, x[1], p); })), f = roster(S, "F").filter(function (p) { return !p.inj && ready(S, p) && !justCut(p, x[1], d); }), mine = c.st[x[1]];
        if (!room(S, x[1])) f = f.filter(function (p) { return mine[p.id]; }); // full: only bring back somebody already used this season
        if (o && f.length) swapIn(S, d, x[1], o, R.w(f, function (p) { return fits(S, x[1], p) * Math.sqrt(val(p)) * (1 + 0.4 * Math.min(4, S.y - p.seen)); }), R);
      });
      // short-handed: bring somebody in
      ["D", "O"].forEach(function (k) { var r = roster(S, k); if (c.phase === "reg" && r.filter(function (p) { return !p.inj; }).length < 10) { var out = r.filter(function (p) { return val(p) < 7 && !keep(S, p); }).pop(), inn = roster(S, "F").filter(function (p) { return !p.inj && (room(S, k) || c.st[k][p.id]); })[0]; tenDay(S, d, k, A.rng(SEED + "|sh|" + d + k)); } });
    }
    if (c.phase === "po") return poDay(S, d);
    var out = [];
    while (c.next < c.games.length && c.games[c.next].date <= d) {
      if (c.phase === "off") c.open = finalRosters(S);
      c.phase = "reg"; var g = c.games[c.next++], key = c.y + "-" + g.n;
      if (g.h === DOG || g.a === DOG) playDog(S, d, g, key, false); else playOther(S, g, key, false);
      record(c, g); out.push(g);
    }
    if (c.next >= c.games.length && c.phase === "reg") startPO(S, plus(d, 3));
    return out;
  }

  /* run everything through yesterday, then play today on a copy so standings
     and stats stay "through yesterday" until midnight */
  function firstIn(B, id) { for (var i = 0; i < B.seasons.length; i++) if (B.seasons[i].st.D[id] || B.seasons[i].st.O[id]) return B.seasons[i].y; return 9999; }
  function run(today) {
    var B = startPast(), d = "2012-06-28";
    while (d < "2017-06-28") { step(B, d); d = plus(d, 1); }
    B.cur.final = finalRosters(B); B.seasons.push(B.cur);
    var S = start(); list(S).forEach(function (p) { var f = firstIn(B, p.id); if (f < 9999) p.first = f; }); S.seasons = B.seasons; S.pastRoster = B.cur.final; d = "2019-06-28";
    while (d < today) { arrivals(S, d); step(S, d); d = plus(d, 1); } arrivals(S, today);
    var C = JSON.parse(JSON.stringify({ P: S.P, y: S.y, pow: S.pow, cur: S.cur, edge: S.edge, left: S.left, queue: S.queue || [], trades: S.trades || [], churn: S.churn || [], tens: S.tens || [] })); C.seasons = S.seasons.slice();
    var tg = step(C, today);
    if (!S.cur || C.y !== S.y) { step(S, today); tg = []; C = S; }
    S.today = today; S.todayGames = tg; S.after = C;
    return S;
  }
  function findGame(S, key) {
    var y = +key.slice(0, 4), cur = y === S.y ? S.cur : S.seasons.filter(function (s) { return s.y === y; })[0], g = null, tdy = false;
    if (!cur) return null;
    S.todayGames.forEach(function (x) { if (x.key === key) { g = x; cur = S.after.cur; tdy = true; } });
    if (!g) { if (key.indexOf("-p") > 0) (cur.series || []).forEach(function (s) { s.games.forEach(function (x) { if (x.key === key) g = x; }); }); else g = cur.games.filter(function (x) { return x.key === key; })[0]; }
    return g && g.box ? { g: g, cur: cur, today: tdy } : null;
  }
  function referees(key) { // three for every game
    var R = A.rng(SEED + "|refs|" + key), a = ABA_STAFF.referees.slice(), o = [];
    while (o.length < 3 && a.length) o.push(a.splice(Math.floor(R() * a.length), 1)[0]);
    return o;
  }
  /* ---------- technicals, flagrants and ejections ----------
     These have their own dice and are worked into plays that were happening anyway, so they never change a score or a
     box score: a basket and one becomes a foul, a technical free throw and then the basket. */
  function calls(r, key, g) {
    var E = r.events, R = A.rng(SEED + "|calls|" + key), n = E.length, i, j, k, q = 0, tf = [0, 0], on = r.starters.map(function (x) { return x.slice(); }), at = [], used = {}, pre = {}, drop = {}, tech = {}, pf = {}, ftp = {};
    r.sides.forEach(function (s) { s.list.forEach(function (x) { ftp[x[0]] = x[1].ft; }); });
    var NM = r.sides.map(function (s) { return s.name; }), CO = [0, 1].map(function (s) { return (s === 0) === (g.h === DOG) ? "Coach Star" : "Coach Octo"; }), hot = function (id) { return ABA_TEMPER[id] || 3; };
    function mk(b, s, t, d, k2, x) { var o = { q: b.q, c: b.c, s: s, t: t, h: b.h, a: b.a, d: d || [], sec: 0, k: k2 }; if (x) o.tk = x; return o; }
    function put(i2, l) { pre[i2] = (pre[i2] || []).concat(l); }
    var c = [], fl = [], dead = [];
    for (i = 0; i < n; i++) {
      var e = E[i]; if (e.q !== q) { q = e.q; tf = q > 4 ? [1, 1] : [0, 0]; } at.push([on[0].slice(), on[1].slice()]); if (e.on) { on[e.s] = e.on.slice(); continue; }
      e.d.forEach(function (d) { if (d[1] === "pf") pf[d[0]] = (pf[d[0]] || 0) + d[2]; });
      var m = /Technical foul on (.*)$/.exec(e.t), and1 = (e.k === "make" || e.k === "three") && e.t.indexOf(" fouls on the shot") > 0; if (m && tech[m[1]] !== undefined) { e.t = e.t.replace(/Technical foul on .*$/, "Technical foul on the bench"); e.tk = [["tech", "Bench"]]; } else if (m) { tech[m[1]] = i; e.tk = [["tech", m[1]]]; }
      if (e.k === "foul") tf[e.s]++; if (and1) tf[1 - e.s]++;
      for (j = i + 1; j < n && E[j].k === "sub"; j++); if (j >= n) continue;
      if (and1 && E[j].k === "ft" && tf[1 - e.s] <= 4 && i && E[i - 1].q === e.q && E[i - 1].c - e.c >= 3 && e.c > 2) { var x = e.d.filter(function (d) { return d[1] === "pf"; })[0][0]; if (pf[x] < 6 && ftp[E[j].d[0][0]] >= 0.68) c.push([i, j, x]); }
      if (e.k === "foul" && (m = /^(.*) fouls (.*) on the (3-point )?shot$/.exec(e.t))) {
        for (k = i + 1; k < n && (E[k].k === "sub" || / free throw \d of /.test(E[k].t)); k++) j = E[k].k === "sub" ? j : k;
        if (k < n) fl.push({ i: i, z: k, x: m[1], y: m[2], how: /^End of/.test(E[k].t) ? 1 : /^Off the rim/.test(E[k].t) && E[k].s === 1 - e.s ? 2 : E[j].k === "ft" && E[k].s === 1 - e.s ? 0 : E[j].k === "ft" ? 3 : 0 });
      }
      if (e.k === "foul" || e.k === "time" || (e.k === "to" && e.d.length === 1)) dead.push(i);
    }
    /* flagrants: the other side has to keep the ball afterwards */
    fl.forEach(function (f) {
      var z = R(), w = R(), e = E[f.i]; if (!f.how || z > (f.how === 3 ? 0.0035 : 0.6)) return;
      var o = 1 - e.s, gone = pf[f.x] < 6 && leaves(f.x, f.i) && w < 0.5; used[f.i] = 1; e.t = f.x + R.pick([" hammers " + f.y + " on the shot", " grabs " + f.y + " around the neck on the shot", " hits " + f.y + " hard and gets no ball"]) + (gone ? ". Flagrant 2 on " + f.x + ", and he is ejected" : ". Flagrant foul on " + f.x); e.tk = [["flag", f.x]]; if (gone) { e.tk.push(["eject", f.x]); tech[f.x] = f.i; }
      if (f.how === 2) E[f.z].t = NM[o] + " ball on the side after the flagrant"; if (f.how === 3) put(f.z, [mk(E[f.z - 1], o, NM[o] + " keeps the ball after the flagrant but can't get it in. Five-second violation", [], "to")]);
    });
    function leaves(id, b) { // is he taken out at this whistle for good?
      var s = at[b][0].indexOf(id) >= 0 ? 0 : 1, y; if (at[b][s].indexOf(id) < 0) return false; for (y = b + 1; y < n && !(E[y].k === "sub" && E[y].s === s); y++) if (E[y].k !== "sub" && !/free throw/.test(E[y].t)) return false;
      if (y >= n || E[y].on.indexOf(id) >= 0 || E[y].q !== E[b].q) return false; for (y++; y < n; y++) if (E[y].on && E[y].on.indexOf(id) >= 0) return false; return true;
    }
    /* a technical and its free throw */
    c.forEach(function (z) {
      var i0 = z[0], e = E[i0], fe = E[z[1]], o = e.s, d = 1 - o, w = R(), w2 = R(), b = E[i0 - 1], sh = fe.d[0][0]; if (w > 0.31 || used[i0]) return;
      var who, t, five = at[i0][d].filter(function (p) { return tech[p] === undefined; }), cl = e.c + (b.c - e.c) * 0.55, c2 = cl, tk, twice = tech[CO[d]] !== undefined;
      if (w2 < 0.2) { t = "Defensive 3 seconds on " + NM[d] + ". Technical foul"; tk = [["tech", "Defensive 3 seconds"]]; c2 = e.c + (b.c - e.c) * 0.3; }
      else if (w2 < 0.23) { t = NM[d] + " is slow to give the ball up. Technical foul for delay of game"; tk = [["tech", "Delay of game"]]; }
      else if (w2 < 0.245) { t = NM[d] + " has six on the floor. Technical foul for too many players"; tk = [["tech", "Too many players"]]; }
      else if (w2 < 0.3 && five.length) { t = "Somebody on the " + NM[d] + " bench has too much to say. Technical foul on the bench"; tk = [["tech", "Bench"]]; }
      else if (w2 < (twice ? 0.62 : 0.44) || !five.length) { if (twice && tech[CO[d]] === "out") return; t = CO[d] + R.pick([" is all over the referees", " storms onto the floor", " will not let that call go"]) + (twice ? ". That's two technicals, and " + CO[d] + " is ejected" : ". Technical foul on " + CO[d]); tk = [["tech", CO[d]]]; if (twice) tk.push(["eject", CO[d]]); tech[CO[d]] = twice ? "out" : i0; }
      else { who = R.w(five, function (p) { return hot(p) * (p === z[2] ? 3 : 1); }); t = who + (who === z[2] ? R.pick([" can't believe the call and lets the referee know", " slams the ball down", " argues the call"]) : R.pick([" says something to the referee", " claps at the referee", " complains about the call"])) + ". Technical foul on " + who; tk = [["tech", who]]; tech[who] = i0; }
      var s1 = e.sec * 0.45, s2 = c2 < cl ? e.sec * 0.25 : 0, f = mk({ q: e.q, c: cl, h: b.h, a: b.a }, d, "Foul on " + z[2] + ", " + NM[o] + " ball on the side", [[z[2], "pf", 1]], "foul"), th = mk({ q: e.q, c: c2, h: b.h, a: b.a }, d, t, [], "tussle", tk), ft = mk({ q: e.q, c: c2, h: b.h + (o ? 0 : 1), a: b.a + (o ? 1 : 0) }, o, sh + " makes the technical free throw", fe.d, "ft");
      f.sec = s1; th.sec = s2; e.sec -= s1 + s2; put(i0, [f, th, ft]); e.d = e.d.filter(function (v) { return v[1] !== "pf"; }); e.h = fe.h; e.a = fe.a; for (k = i0 + 1; k < z[1]; k++) { E[k].h = fe.h; E[k].a = fe.a; } drop[z[1]] = 1; used[i0] = 1;
      var df = o ? e.a - e.h : e.h - e.a, p3 = e.k === "three" ? 3 : 2; e.t = e.t.slice(0, e.t.indexOf(", and " + z[2] + " fouls")) + (df === 0 ? ". Tie game" : df > 0 && df - p3 <= 0 ? ". " + NM[o] + " takes the lead" : "");
    });
    /* tempers: a double technical has no free throws. A player is only thrown out where he was done for the night */
    var DB = R() < 0.15, ej = false; dead = dead.filter(function (b) { return !used[b] && !E[b].tk && E[b].q < 5; });
    dead.forEach(function (b) {
      var u = R(), v = R(); if (ej || (E[b].q === 4 && E[b].c < 150)) return; var l = at[b][0].concat(at[b][1]).filter(function (p) { return tech[p] === undefined || tech[p] < b; }).filter(function (p) { return (pf[p] || 0) < 6 && leaves(p, b); }); if (!l.length) return;
      var a = R.w(l, hot), s = at[b][0].indexOf(a) >= 0 ? 0 : 1, had = typeof tech[a] === "number"; if (u > hot(a) * (had ? 0.02 : 0.0021)) return;
      var op = at[b][1 - s].filter(function (p) { return tech[p] === undefined; }); if (!op.length) return; var w = R.w(op, hot), both = v < 0.6 && (pf[w] || 0) < 6 && leaves(w, b);
      put(b + 1, [mk(E[b], s, a + " and " + w + R.pick([" go chest to chest and the benches empty", " start shoving under the basket", " have to be pulled apart"]) + ". Double technical" + (both ? ", and both are ejected" : had ? ". That's two on " + a + ", and he is ejected" : ", and " + a + " is ejected for throwing a punch"), [], "tussle", [["tech", a], ["tech", w], ["eject", a]].concat(both ? [["eject", w]] : []))]); tech[a] = tech[w] = b; ej = true; used[b] = 1;
    });
    if (DB && !ej) { dead = dead.filter(function (b) { return !used[b]; }); if (dead.length) { var b1 = R.pick(dead), l1 = at[b1][0].filter(function (p) { return tech[p] === undefined; }), l2 = at[b1][1].filter(function (p) { return tech[p] === undefined; }); if (l1.length && l2.length) { var a1 = R.w(l1, hot), a2 = R.w(l2, hot); put(b1 + 1, [mk(E[b1], 0, a1 + " and " + a2 + R.pick([" get tangled up and exchange words", " are nose to nose", " will not stop talking to each other"]) + ". Double technical", [], "tussle", [["tech", a1], ["tech", a2]])]); } } }
    /* put it all together, and count to six */
    var o2 = [], six = {}, nt = { tech: [], flag: [], eject: [], out: [] };
    for (i = 0; i <= n; i++) { (pre[i] || []).forEach(function (x2) { o2.push(x2); }); if (i < n && !drop[i]) o2.push(E[i]); }
    o2 = A.retime(o2, SEED + "|" + key, NM);
    o2.forEach(function (e) {
      e.d.forEach(function (d) { if (d[1] !== "pf") return; six[d[0]] = (six[d[0]] || 0) + 1; if (six[d[0]] === 6) { e.t += ". That's six, and " + d[0] + " has fouled out"; e.tk = (e.tk || []).concat([["out", d[0]]]); } });
      (e.tk || []).forEach(function (x2) { var s = Math.max(0, Math.ceil(e.c - 0.001)); nt[x2[0]].push(x2[1] + " " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + " " + (e.q > 5 ? e.q - 4 + "OT" : e.q > 4 ? "OT" : ["1st", "2nd", "3rd", "4th"][e.q - 1])); });
    });
    r.events = o2; r.notes = [["Technicals", "tech"], ["Flagrant", "flag"], ["Ejections", "eject"], ["Fouled out", "out"]].filter(function (x2) { return nt[x2[1]].length; }).map(function (x2) { return x2[0] + ": " + nt[x2[1]].join(", "); });
  }
  function replay(S, key) {
    var f = findGame(S, key); if (!f) return null;
    var sd = sidesFor(S, f.cur, key, f.g.h, f.g.a), r = A.simGame(SEED + "|g|" + key, sd, { playoff: f.g.po, events: true, calm: f.g.date >= ABA_SETTINGS.newClock });
    r.g = f.g; r.cur = f.cur; r.today = f.today; r.sides = sd; calls(r, key, f.g); return r;
  }
  return { run: run, schedule: schedule, away: away, referees: referees, table: table, roster: roster, list: list, replay: replay, findGame: findGame, plus: plus, diff: diff, label: label, RN: RN, DOG: DOG, TI: TI, val: val };
})();
if (typeof module !== "undefined") module.exports = ABALeague;
