/* ABA ENGINE - simulates games and whole seasons.
   Everything comes from the seed and the calendar date, so every visitor
   sees the same league and no server is needed. */
var ABA = (function () {
  "use strict";
  /* ---------- exact math ----------
     Browsers round Math.exp, log, cos and pow slightly differently, which would
     give visitors different leagues. These use only + - * / so they always agree. */
  var LN2 = 0.6931471805599453, PI = 3.141592653589793, M = {
    exp: function (x) {
      if (x < -700) return 0; var k = Math.round(x / LN2), r = x - k * LN2, t = 1, s = 1, i;
      for (i = 1; i < 18; i++) { t *= r / i; s += t; }
      for (; k > 0; k--) s *= 2; for (; k < 0; k++) s /= 2; return s;
    },
    log: function (x) {
      if (x <= 0) return -745; var k = 0; while (x > 1.4142135623730951) { x /= 2; k++; } while (x < 0.7071067811865476) { x *= 2; k--; }
      var z = (x - 1) / (x + 1), q = z * z, t = z, s = z, i; for (i = 3; i < 26; i += 2) { t *= q; s += t / i; } return 2 * s + k * LN2;
    },
    cos: function (x) { // 0 to 2 pi
      if (x > PI) x = 2 * PI - x; var f = 1; if (x > PI / 2) { x = PI - x; f = -1; }
      var q = -x * x, t = 1, s = 1, i; for (i = 1; i < 12; i++) { t *= q / ((2 * i - 1) * 2 * i); s += t; } return f * s;
    },
    pow: function (a, b) { return a <= 0 ? 0 : M.exp(b * M.log(a)); }
  };
  /* ---------- random numbers ---------- */
  function rng(str) {
    var h = 1779033703 ^ str.length, i;
    for (i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    var a = (h ^ (h >>> 16)) >>> 0;
    var f = function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.g = function (m, s) { return m + s * Math.sqrt(-2 * M.log(1 - f())) * M.cos(6.283185307179586 * f()); };
    f.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
    f.w = function (arr, fn) {
      var tot = 0, i, w = [];
      for (i = 0; i < arr.length; i++) { w[i] = Math.max(0, fn(arr[i])); tot += w[i]; }
      var r = f() * tot;
      for (i = 0; i < arr.length; i++) { r -= w[i]; if (r < 0) return arr[i]; }
      return arr[arr.length - 1];
    };
    return f;
  }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }

  /* ---------- player ratings from the real stat sheets ---------- */
  // row: 0 name,1 GP,2 GS,3 MIN,4 FG,5 FGA,6 3P,7 3PA,8 FT,9 FTA,10 DRB,11 ORB,12 AST,13 PF,14 PTS
  function rate(rows) {
    var s = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    rows.forEach(function (r) { for (var i = 1; i < 15; i++) s[i] += r[i]; });
    var m = s[3], P = 150, a2 = s[5] - s[7], m2 = s[4] - s[6];
    return {
      mpg: (s[3] + 4) / (s[1] + 1),
      u: (s[5] + 0.44 * s[9] + P * 0.29) / (m + P),
      p3: s[7] < 0.03 * s[5] ? 0.004 : (s[7] + 5) / (s[5] + 15),
      f2: (m2 + 30 * 0.46) / (a2 + 30),
      f3: (s[6] + 50 * 0.335) / (s[7] + 50),
      ft: (s[8] + 25 * 0.72) / (s[9] + 25),
      ftr: (s[9] + 30 * 0.27) / (s[5] + 30),
      orb: (s[11] + P * 0.04) / (m + P),
      drb: (s[10] + P * 0.125) / (m + P),
      ast: (s[12] + P * 0.11) / (m + P),
      pf: (s[13] + P * 0.075) / (m + P)
    };
  }
  var PN = { PG: 1, G: 1.5, SG: 2, SF: 3, F: 3.5, PF: 4, "F/C": 4.5, C: 5 };
  function pos(e) { return PN[e.pos] || (e.orb + e.drb > 0.185 ? 4.5 : 2.5); }
  function isBig(e) { if (e.pos) return PN[e.pos] >= 4; return e.orb + e.drb > 0.185; }
  function value(e) { // rough game score for a normal night, scaled by role
    var fga = e.u / (1 + 0.44 * e.ftr), a3 = fga * e.p3, a2 = fga - a3;
    var fg = a2 * e.f2 + a3 * e.f3, fta = fga * e.ftr, ft = fta * e.ft;
    var gs = 2 * fg + a3 * e.f3 + ft + 0.4 * fg - 0.7 * fga - 0.4 * (fta - ft) + 0.7 * e.orb + 0.3 * e.drb + 0.7 * e.ast - 0.4 * e.pf;
    return Math.max(0.05, gs) * Math.min(38, e.mpg);
  }

  /* ---------- game engine ---------- */
  var K = { pace: 16.25, sd: 5.0, k2: -0.004, k3: 0.004, foul: 0.445, floor: 0.042, to: 0.135, orb: 0.262, ast2: 0.75, ast3: 0.92 };
  var SPOT3 = ["from the left corner", "from the right corner", "from the left wing", "from the right wing", "from the top of the key", "from well beyond the arc"];
  function txt2(r, big, pb) {
    if (pb) return r.pick(["putback", "tip-in", "second-chance layup"]);
    return big ? r.pick(["hook shot", "layup", "dunk", "short bank shot", "turnaround in the post", "layup"])
      : r.pick(["pull-up jumper", "driving layup", "floater", "mid-range jumper", "layup", "fadeaway", "baseline jumper"]);
  }

  /* best five by score with a position for everybody: slots are PG SG SF PF C */
  var bst = new Float64Array(32), who = new Int32Array(32), SRC = [];
  for (var mm = 31; mm > 0; mm--) for (var ss = 0; ss < 5; ss++) if (mm & (1 << ss)) SRC.push(mm, mm ^ (1 << ss), ss);
  function misfit(pn) { return [1, 2, 3, 4, 5].map(function (s) { var g = Math.abs(pn - s); return g <= 0.5 ? 0 : g <= 1 ? 1 : g <= 2 ? 3.5 : 9; }); }
  function lineup(c, lam) {
    c.sort(function (a, b) { return b.sc - a.sc; }); var i, k, n = Math.min(c.length, 10), v0 = [0, 0, 0, 0, 0];
    for (i = 0; i < 32; i++) { bst[i] = -1e9; who[i] = 0; } bst[0] = 0;
    for (i = 0; i < n; i++) {
      var sc = c[i].sc, mf = c[i].mf, bit = 1 << i;
      for (k = 0; k < 5; k++) v0[k] = sc - lam * mf[k];
      for (k = 0; k < 240; k += 3) { var x = bst[SRC[k + 1]] + v0[SRC[k + 2]]; if (x > bst[SRC[k]]) { bst[SRC[k]] = x; who[SRC[k]] = who[SRC[k + 1]] | bit; } }
    }
    return c.filter(function (p, j) { return who[31] & (1 << j); });
  }

  /* sides: [home, away], each {name, edge, list:[[id, eff],...]} */
  function simGame(seed, sides, opt) {
    opt = opt || {};
    var R = rng(seed), T = rng(seed + "|text"), X = rng(seed + "|blk"), rec = !!opt.events, ev = [], po = !!opt.playoff;
    var tuss = [], score = [0, 0], q = 0, clk = 0, tf = [0, 0], line = [[], []], pend = 0, run = [0, 0], tos = [6, 6];
    var t = sides.map(function (s, si) {
      var ps = s.list.map(function (x) {
        var e = x[1];
        return { id: x[0], e: e, big: isBig(e), mf: misfit(pos(e)), fx: e.fx || {}, si: si, on: false, sec: 0, st: null, tgt: M.pow(e.mpg, po ? 1.5 : 0.98),
          hot: R.g(0, 0.02), un: M.exp(R.g(0, 0.2)), b: { gs: 0, fg: 0, fga: 0, tp: 0, tpa: 0, ft: 0, fta: 0, drb: 0, orb: 0, ast: 0, pf: 0, pts: 0, stl: 0, blk: 0, tov: 0 } };
      });
      ps.sort(function (a, b) { return b.tgt - a.tgt || (a.id < b.id ? -1 : 1); });
      var n = po ? 10 : 11, tot = 0;
      ps.forEach(function (p, i) { if (i >= n) p.tgt *= p.fx.turn && !po ? 1.5 : 0.12; tot += p.tgt; });
      for (var k = 0; k < 4; k++) { // spread 240 minutes, nobody above the cap
        tot = 0; ps.forEach(function (p) { tot += p.tgt; });
        ps.forEach(function (p) { p.tgt = Math.min(p.tgt * 240 / tot, po ? 41 : 37); });
      }
      return { name: s.name, ps: ps, five: [], night: R.g((si === 0 ? 0.007 : -0.007) + (s.edge || 0), 0.005), last: 0 };
    });
    function other(s) { return 1 - s; }
    function gsec() { return q <= 4 ? (4 - q) * 720 + clk : clk; }
    function add(p, k, n, d) { p.b[k] += n; if (rec) d.push([p.id, k, n]); }
    function log(s, text, d, kind) {
      if (!rec) { pend = 0; return; }
      ev.push({ q: q, c: clk, s: s, t: text, h: score[0], a: score[1], d: d || [], sec: pend, k: kind || "" }); pend = 0;
    }
    function pass(dt) {
      clk -= dt; pend += dt;
      for (var s = 0; s < 2; s++) t[s].five.forEach(function (p) { p.sec += dt; });
    }
    function choose(s, mode) {
      var me = t[s], left = gsec(), mar = Math.abs(score[0] - score[1]);
      var c = me.ps.filter(function (p) { return p.b.pf < 6; }), lam = 0.06; if (c.length < 5) c = me.ps.slice();
      c.forEach(function (p) {
        var need = p.tgt * 60 - p.sec;
        if (mode === "start") { p.sc = p.tgt * (p.fx.bench ? 0.5 : p.fx.starts ? 1.7 : 1) * (p.fx.fresh ? 0.35 : 1); lam = 3; }
        else if (q >= 4 && clk < 330 && mar <= 16 && (lam = 3)) p.sc = p.tgt + (p.on ? 1 : 0);
        else if (q === 4 && clk < 400 && mar > 22 && (lam = 3)) p.sc = -p.tgt + (p.on ? 3 : 0);
        else p.sc = need / Math.max(60, left) + (p.on ? 0.16 : 0) + R() * 0.12;
        if (q < 4 && p.b.pf >= q + 2 && mode !== "start") p.sc -= 0.6;
      });
      c.sort(function (a, b) { return b.sc - a.sc; });
      return lineup(c, lam);
    }
    function subs(s, mode) {
      var me = t[s], g = gsec();
      if (!mode && me.last - g < 75 && !me.five.some(function (p) { return p.b.pf >= 6; })) return;
      var f = choose(s, mode), out = me.five.filter(function (p) { return f.indexOf(p) < 0; }), inn = f.filter(function (p) { return me.five.indexOf(p) < 0; });
      if (!inn.length) return;
      me.last = g; me.five.forEach(function (p) { p.on = false; }); me.five = f; f.forEach(function (p) { p.on = true; });
      if (rec) ev.push({ q: q, c: clk, s: s, t: out.length ? inn.map(function (p) { return p.id; }).join(", ") + " in for " + out.map(function (p) { return p.id; }).join(", ") : "", h: score[0], a: score[1], d: [], sec: pend, k: "sub", on: f.map(function (p) { return p.id; }) });
      pend = 0;
    }
    function pts(s, p, n, d) { score[s] += n; add(p, "pts", n, d); run[s] += n; run[other(s)] = 0; }
    function fouler(s, d) { var p = R.w(t[s].five, function (x) { return x.e.pf; }); add(p, "pf", 1, d); return p; }
    function board(o, putOK) { // returns {off:bool, p:player|null}
      var d = other(o), so = 0, sd = 0;
      t[o].five.forEach(function (p) { so += p.e.orb; }); t[d].five.forEach(function (p) { sd += p.e.drb; });
      if (R() < 0.045) return { off: R() < 0.25, p: null };
      var pr = K.orb * M.pow(so / 0.222, 0.6) * M.pow(0.655 / sd, 0.6);
      if (R() < pr) return { off: true, p: R.w(t[o].five, function (p) { return p.e.orb; }) };
      return { off: false, p: R.w(t[d].five, function (p) { return M.pow(p.e.drb, 1.18); }) };
    }
    function reb(o) {
      var b = board(o), d = [];
      if (b.p) { add(b.p, b.off ? "orb" : "drb", 1, d); log(b.off ? o : other(o), b.p.id + (b.off ? " grabs the offensive rebound" : T.pick([" with the rebound", " pulls down the rebound", " rebounds", " cleans the glass"])), d, "reb"); }
      else log(b.off ? o : other(o), "Off the rim and out of bounds, " + t[b.off ? o : other(o)].name + " ball", [], "reb");
      return b;
    }
    function shootFT(s, p, n, fp) { // returns true if last one missed
      var miss = false;
      for (var i = 1; i <= n; i++) {
        var d = [], ok = R() < p.e.ft; add(p, "fta", 1, d); if (ok) { add(p, "ft", 1, d); pts(s, p, 1, d); }
        miss = !ok;
        log(s, p.id + (ok ? " makes " : " misses ") + (n === 1 ? "the free throw" : "free throw " + i + " of " + n), d, ok ? "ft" : "miss");
      }
      return miss;
    }
    /* Bear and Huckle get under people's skin */
    function tussle(o) {
      var hot = t[0].five.concat(t[1].five).filter(function (p) { return p.fx.tussle; });
      for (var i = 0; i < hot.length; i++) {
        var a = hot[i]; if (X() > 0.075 * a.fx.tussle) continue;
        var os = other(a.si), foe = t[os].five.filter(function (p) { return p.fx.tussle; }), v = foe[0] || X.pick(t[os].five), tech = X() < 0.45;
        tuss.push([a.id, v.id, tech]);
        log(a.si, a.id + X.pick([" and " + v.id + " get into a tussle", " gets in " + v.id + "'s face and they have to be separated", " shoves " + v.id + " after the whistle", " and " + v.id + " are jawing at each other"]) + (tech ? ". Technical foul on " + a.id : t[0].five.concat(t[1].five).some(function (p) { return p.fx.enforcer && p.id !== a.id && p.id !== v.id && (p.si === a.si || p.si === os); }) ? ". " + t[0].five.concat(t[1].five).filter(function (p) { return p.fx.enforcer; })[0].id + " steps in and that is the end of it" : ". The referees calm them down"), [], "tussle");
        if (tech) { var sh = t[os].five.reduce(function (x, y) { return y.e.ft > x.e.ft ? y : x; }), d = [], ok = R() < sh.e.ft; add(sh, "fta", 1, d); if (ok) { add(sh, "ft", 1, d); pts(os, sh, 1, d); } log(os, sh.id + (ok ? " makes " : " misses ") + "the technical free throw", d, ok ? "ft" : "miss"); }
        return;
      }
    }
    function bothSubs() { subs(0); subs(1); }

    /* is there still time for a shot? A tip-in needs a moment, and after that it is only a heave now and then */
    function guard2nd(o, again) { return again ? clk > 0.8 && R() < 0.6 : R() < (clk > 3 ? 0.35 : 0.06); }
    /* one trip down the floor; returns side that gets the ball next */
    function trip(o, quick) {
      var d = other(o), again = false, putter = null, dl, hold = false, boxd, guard = 0;
      while (guard++ < 12) {
        var lead = score[o] - score[d], late = q >= 4, dt;
        if (late && clk < 38 && lead >= 1 && lead <= 3 + clk / 5 && !again) { // trailing team fouls on purpose
          dt = Math.min(clk, 1.5 + R() * 4); pass(dt);
          if (clk <= 0.05) { clk = 0; return -1; }
          boxd = []; tf[d]++; var g = fouler(d, boxd), sh = R.w(t[o].five, function (p) { return p.e.u * p.e.ft * p.e.ft; });
          log(d, g.id + " fouls " + sh.id + " to stop the clock", boxd, "foul");
          bothSubs(); if (t[o].five.indexOf(sh) < 0) sh = t[o].five[0];
          if (shootFT(o, sh, 2)) { var b0 = reb(o); if (b0.off) { again = true; continue; } }
          return d;
        }
        if (late && clk < 24 && lead > 0) { pass(clk); clk = 0; return -1; }
        if (opt.calm && clk < 5 && !guard2nd(o, again)) { pass(clk); clk = 0; return -1; } // no time to get down the floor for a real shot
        dt = again ? clamp(R.g(7.5, 3.5), 1.5, 14) : clamp(R.g(opt.calm ? K.pace - 0.75 : K.pace, K.sd), 3.5, 23.8);
        if (late && clk < 60 && lead < 0) dt = Math.min(dt, 3 + R() * (lead <= -3 ? 6 : 10));
        else if (clk <= 26) { hold = true; dt = Math.max(0.3, clk - 0.2 - R() * 3.2); }
        if (dt >= clk) { if (R() < 0.35) { pass(clk); clk = 0; return -1; } dt = Math.max(0, clk - 0.1 - R() * 0.8); }
        pass(dt);
        var bz = clk < 1.2;
        /* turnover */
        if (!bz && R() < K.to) {
          var h = R.w(t[o].five, function (p) { return (p.e.u * 0.7 + p.e.ast) * (p.e.tT || 1); }), DT = [];
          add(h, "tov", 1, DT);
          if (R() < 0.56) { var th = R.w(t[d].five, function (p) { return (p.big ? 0.65 : 1) * (0.5 + 4.5 * p.e.ast) * (p.e.tS || 1); }); add(th, "stl", 1, DT); log(d, th.id + T.pick([" steals it from ", " picks the pocket of ", " jumps the pass from "]) + h.id, DT, "to"); }
          else { log(o, h.id + (h.fx.bumbly && T() < 0.6 ? T.pick([" trips over his own feet and loses it", " bumbles the ball out of bounds", " drops the pass", " dribbles it off his own foot"]) : T.pick([" throws it away", " travels", " loses it out of bounds", " is called for an offensive violation", " steps out of bounds"])), DT, "to"); bothSubs(); }
          return d;
        }
        /* foul on the floor */
        if (!bz && R() < K.floor) {
          boxd = []; tf[d]++; var fp = fouler(d, boxd), vic = R.w(t[o].five, function (p) { return p.e.u; });
          log(d, "Foul on " + fp.id + ", " + (tf[d] > 4 ? vic.id + " goes to the line" : t[o].name + " ball on the side"), boxd, "foul");
          tussle(o);
          bothSubs();
          if (tf[d] > 4) {
            if (t[o].five.indexOf(vic) < 0) vic = t[o].five[0];
            if (shootFT(o, vic, 2)) { var b1 = reb(o); if (b1.off) { again = true; putter = b1.p; continue; } }
            return d;
          }
          again = true; putter = null; continue;
        }
        /* shot */
        var pb = again && putter && R() < 0.4;
        var s = pb ? putter : R.w(t[o].five, function (p) { return M.pow(p.e.u, 1.12) * p.un / (1 + 0.44 * p.e.ftr); });
        var need3 = late && clk < 30 && lead <= -3, p3 = need3 ? Math.max(0.6, Math.min(0.95, s.e.p3 * 2.5)) : s.e.p3;
        if (need3 && s.e.p3 < 0.1) p3 = 0.15;
        var gag = s.fx.joke && q >= 4 && clk < 150 && Math.abs(lead) >= 9; if (gag) p3 = 0.7; // Nico being Nico
        var three = !pb && R() < p3;
        var guard2 = 0; t[d].five.forEach(function (p) { guard2 += p.e.d || 0; });
        var mk = (gag && three ? -0.2 : 0) + guard2 * 0.5 + (s.fx.spark && q < 4 ? 0.02 : 0) + (three ? s.e.f3 + K.k3 : s.e.f2 + K.k2 + (pb ? 0.05 : 0)) + s.hot + t[o].night - (bz ? 0.13 : hold ? 0.03 : 0);
        var pfoul = three ? 0.02 : clamp(K.foul * s.e.ftr / Math.max(0.35, 1 - s.e.p3 * 0.95), 0.02, 0.42);
        var fouled = R() < pfoul, made = R() < (fouled ? mk * 0.42 : mk);
        var how = (s.fx.lefty && !pb && T() < 0.5 ? "left-handed " : "") + (three ? "3-pointer " + T.pick(SPOT3) : s.fx.mid && !pb && T() < 0.55 ? T.pick(["mid-range jumper", "15-foot jumper", "jumper from the elbow", "baseline jumper"]) : s.fx.energy && pb && T() < 0.6 ? T.pick(["putback dunk", "flying tip-in", "follow-up slam"]) : s.fx.fast && !pb && T() < 0.45 ? T.pick(["fast-break layup", "coast-to-coast layup", "layup at full speed"]) : txt2(T, s.big, pb)), D = [], fl = null;
        if (fouled) { tf[d]++; }
        if (made) {
          add(s, "fga", 1, D); add(s, "fg", 1, D); if (three) { add(s, "tpa", 1, D); add(s, "tp", 1, D); }
          pts(o, s, three ? 3 : 2, D);
          var as = null;
          if (!pb && R() < (three ? K.ast3 : K.ast2 * 1.05)) { as = R.w(t[o].five, function (p) { return p === s ? 0 : p.e.ast; }); add(as, "ast", 1, D); }
          if (fouled) fl = fouler(d, D);
          var ex = "";
          if (rec) {
            if (bz) ex = q >= 4 && clk < 1.2 && score[o] > score[d] && score[o] - (three ? 3 : 2) <= score[d] ? " AT THE BUZZER! " + t[o].name + " takes the lead!" : " just before the buzzer!";
            else if (run[o] >= 9 && T() < 0.6) ex = ". That's a " + run[o] + "-0 run";
            else if (score[0] === score[1]) ex = ". Tie game";
            else if (score[o] > score[d] && score[o] - (three ? 3 : 2) <= score[d]) ex = ". " + t[o].name + " takes the lead";
          }
          log(o, s.id + (three ? T.pick([" drills a ", " hits a ", " buries a ", " knocks down a "]) : T.pick([" scores on a ", " makes a ", " with the ", " finishes a "])) + how + (as ? " (" + as.id + " assists)" : "") + (fl ? ", and " + fl.id + " fouls on the shot" : "") + ex, D, three ? "three" : "make");
          if (fouled) { bothSubs(); if (t[o].five.indexOf(s) < 0) { /* shooter stays for the free throw */ } if (shootFT(o, s, 1)) { var b2 = reb(o); if (b2.off) { again = true; putter = b2.p; continue; } } return d; }
          if (run[o] >= 10 && tos[d] > 0 && clk > 20 && R() < 0.5) { tos[d]--; run[o] = 0; log(d, t[d].name + " calls timeout", [], "time"); bothSubs(); }
          return d;
        }
        if (fouled) {
          fl = fouler(d, D); log(d, fl.id + " fouls " + s.id + " on the " + (three ? "3-point shot" : "shot"), D, "foul");
          if (shootFT(o, s, three ? 3 : 2)) { var b3 = reb(o); bothSubs(); if (b3.off) { again = true; putter = b3.p; continue; } return d; }
          bothSubs(); return d;
        }
        add(s, "fga", 1, D); if (three) add(s, "tpa", 1, D);
        var br = three ? 1 : R(), blk = br < 0.21; // turnovers, steals and blocks were not in the original sheets, so rates are typical NBA ones
        if (blk) { var bk = (br < 0.1 ? R : X).w(t[d].five, function (p) { return p.e.drb * (p.big ? 1.5 : 1) * (p.e.tB || 1); }); add(bk, "blk", 1, D); log(d, bk.id + " blocks " + s.id + "'s " + how, D, "miss"); }
        else log(o, s.id + " misses " + (/^[aeiou]/.test(how) ? "an " : "a ") + how + (bz ? " as time runs out" : gag && three ? T.pick([" as a joke. The bench loves it", ". Not even close", " and laughs about it"]) : ""), D, "miss");
        if (clk < 0.6) { pass(clk); clk = 0; return -1; }
        var b = reb(o); if (!b.p) bothSubs();
        if (b.off) { again = true; putter = b.p; continue; }
        return d;
      }
      return d;
    }

    var tip = 0, ball, ot = 0;
    for (q = 1; q <= 4 || score[0] === score[1]; q++) {
      clk = q <= 4 ? 720 : 300; tf = [0, 0]; t[0].last = t[1].last = 1e9;
      if (q > 4) { ot++; tf = [1, 1]; }
      var st = [score[0], score[1]];
      if (q === 1 || q === 3 || q > 4) { subs(0, "start"); subs(1, "start"); if (q === 1) t.forEach(function (x) { x.five.forEach(function (p) { p.b.gs = 1; if (rec) p.gs1 = 1; }); }); }
      else bothSubs();
      if (q === 1 || q > 4) { tip = R() < 0.5 ? 0 : 1; ball = tip; }
      else ball = q === 4 ? tip : other(tip);
      if (rec) {
        var jb = q === 1 || q > 4;
        if (jb) { var c0 = t[ball].five.slice().sort(function (a, b) { return b.e.drb - a.e.drb; })[0], c1 = t[other(ball)].five.slice().sort(function (a, b) { return b.e.drb - a.e.drb; })[0]; log(ball, c0.id + " wins the tip over " + c1.id, [], "q"); }
        else log(ball, "Start of the " + (q === 2 ? "2nd" : q === 3 ? "3rd" : "4th") + " quarter", [], "q");
      }
      var g2 = 0;
      while (clk > 0.05 && g2++ < 400) { var nx = trip(ball); if (nx < 0) break; ball = nx; }
      if (clk > 0) pass(clk); clk = 0;
      line[0].push(score[0] - st[0]); line[1].push(score[1] - st[1]);
      if (rec) log(-1, q > 4 ? "End of overtime" : "End of the " + ["1st", "2nd", "3rd", "4th"][q - 1] + " quarter", [], "q");
    }
    var out = { tussles: tuss, hs: score[0], as: score[1], ot: ot, line: line, box: [{}, {}] };
    t.forEach(function (x, si) {
      x.ps.forEach(function (p) {
        if (p.sec <= 0) return; var b = p.b;
        out.box[si][p.id] = [1, b.gs, p.sec, b.fg, b.fga, b.tp, b.tpa, b.ft, b.fta, b.drb, b.orb, b.ast, b.pf, b.pts, b.stl, b.blk, b.tov];
      });
    });
    if (rec) { out.events = ev; out.starters = t.map(function (x) { return x.ps.filter(function (p) { return p.b.gs; }).map(function (p) { return p.id; }); }); }
    return out;
  }

  /* ---------- the game clock ----------
     How long a team holds the ball depends on how it got it, measured from real NBA play-by-play: quick after a steal or a
     rebound, slow after the other team scores. This only moves the plays around on the clock. Who did what, the score, and
     everybody's minutes stay the same, because substitutions keep their exact times. */
  var HELD = { // seconds from getting the ball to the shot: fastest, 10%, 25%, half, 75%, 90%, slowest
    make: [4, 9, 15, 18, 22, 23.6, 25], ftmade: [5, 11, 13, 16, 19, 22.5, 24], dreb: [2, 5, 8, 11, 16, 20, 23.8], steal: [1.5, 3, 5, 7, 12, 17, 23.5], dead: [4, 10, 12, 15, 18, 20, 23.8],
    side: [1, 4, 6, 9, 13, 17, 22], oreb: [0.8, 1, 2, 4.5, 9, 13, 22], tip: [0.4, 0.6, 0.9, 1, 1.5, 2, 3], start: [8, 13, 16, 18, 21, 23, 23.9], brk: [2.5, 3, 4, 5, 6, 7, 8], reb: [0.8, 1, 1, 1.2, 1.8, 2.2, 3]
  }, MARK = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
  function held(k, u) { var q = HELD[k], i = 0; while (i < 5 && u > MARK[i + 1]) i++; return q[i] + (q[i + 1] - q[i]) * (u - MARK[i]) / (MARK[i + 1] - MARK[i]); }
  function retime(E, seed, NM) {
    var R = rng(seed + "|clock"), old = E.map(function (e) { return e.c; }), how = "start", off = -1, lone = false, kind = [], i, j, k;
    function has(e, x) { return e.d.some(function (d) { return d[1] === x; }); }
    for (i = 0; i < E.length; i++) { // what each play is, and how the ball was won before it
      var e = E[i], t = e.t || "", w = null, fix = e.k === "sub" || e.k === "q" || e.fix, late = e.c <= 35; // late: the end of a quarter
      if (e.k === "q") { how = "start"; lone = false; }
      else if (has(e, "fga")) { w = /putback|tip-in|follow-up/.test(t) && how === "oreb" ? "tip" : /fast-break|coast-to-coast|full speed/.test(t) && how !== "make" && how !== "ftmade" ? "brk" : how; off = has(e, "blk") || / blocks /.test(t) ? 1 - e.s : e.s; lone = false; if (has(e, "fg")) how = "make"; }
      else if (has(e, "fta")) { if (!/technical/.test(t) && !lone) { off = e.s; if (e.k === "ft") how = "ftmade"; } }
      else if (e.k === "reb") { w = "reb"; how = e.d.length ? e.s === off ? "oreb" : "dreb" : e.s === off ? "side" : "dead"; }
      else if (e.k === "to") { w = /^Shot clock/.test(t) ? "clock" : how + "!"; how = /steals it|picks the pocket|jumps the pass/.test(t) ? "steal" : "dead"; lone = false; }
      else if (e.k === "foul") { if (/away from the ball/.test(t)) lone = true; else { lone = false; if (/on the (3-point )?shot|loose ball|the line|around the neck|gets no ball/.test(t)) w = how; else { w = how + "?"; how = "side"; } } }
      kind.push([w, fix, late && w && w !== "reb" ? Math.max(0, (i ? old[i - 1] : 0) - e.c) : -1, / to stop the clock/.test(t)]);
    }
    function want(w) { var u = R(); if (w === "clock") return 23.9; var l = w.charAt(w.length - 1); if (l === "!") return held(w.slice(0, -1), u) * 0.85; if (l === "?") return held(w.slice(0, -1), u) * (0.45 + 0.4 * R()); return held(w, u); }
    function most(w) { return w === "reb" ? 3.2 : /^make/.test(w) ? 25.5 : w === "tip" ? 4 : w === "brk" ? 9 : 24; } // nobody gets a real shot off right after a basket or a rebound, so the end of a quarter needs room between shots
    function room(x) { var w = kind[x][0]; return kind[x][3] ? 1.5 : kind[x][2] < 0 || w === "reb" ? least(w) : /^(make|ftmade)/.test(w) ? 5 : /^(dreb|steal)/.test(w) ? 3.2 : /^(dead|side|start)/.test(w) ? 2.2 : least(w); }
    function least(w) { return w === "reb" ? 0.7 : /^(make|ftmade|dead|start)/.test(w) ? 3.5 : w === "tip" ? 0.4 : 0.8; }
    for (i = 0; i < E.length; i = j) { // from one fixed time to the next
      if (E[i].k === "q" && E[i].s < 0) { j = i + 1; continue; }
      for (j = i + 1; j < E.length && !kind[j][1]; j++); if (j >= E.length || E[j].q !== E[i].q) { j = i + 1; continue; }
      var l = [], T = old[i] - old[j]; for (k = i + 1; k <= j; k++) if (kind[k][0]) l.push(k); if (!l.length) continue;
      // the last play before a whistle sub ends right at the sub; anything else left over is the next team bringing it up
      var tail = kind[j][0] ? 0 : old[j - 1] - old[j], best = null, n; T -= tail; if (T <= 0) continue;
      for (n = 0; n < 14; n++) { var c = l.map(function (x) { return kind[x][2] >= 0 ? Math.max(kind[x][2], room(x) + R() * (kind[x][3] ? 2 : 7)) : want(kind[x][0]); }), s = c.reduce(function (a, b) { return a + b; }, 0), d = Math.abs(M.log(s / T)); if (!best || d < best.d) best = { d: d, c: c }; }
      var fit = function (f) { return best.c.map(function (x, y) { var w = kind[l[y]][0]; return w === "reb" ? old[l[y]] < 3 ? Math.min(0.6, x) : x : Math.max(room(l[y]), Math.min(most(w), x * f)); }); }, sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, lo = 0, hi = 60; for (n = 0; n < 40; n++) { var mid = (lo + hi) / 2; if (sum(fit(mid)) < T) lo = mid; else hi = mid; }
      var g = fit(hi), z = T / sum(g), at = old[i], y = 0; for (k = i + 1; k < j; k++) { if (kind[k][0]) at -= g[y++] * z; E[k].c = Math.max(old[j], at); }
    }
    off = -1; E.forEach(function (x) { // say whose ball it is whenever it goes dead
      if (has(x, "fga")) off = has(x, "blk") || / blocks /.test(x.t) ? 1 - x.s : x.s; else if (has(x, "fta")) off = x.s;
      else if (x.k === "reb" && !x.d.length && x.s === off) x.t = "Knocked out of bounds by the defense, " + NM[x.s] + " keeps the ball";
      else if (x.k === "to" && !/steals it|picks the pocket|jumps the pass/.test(x.t)) x.t += ". " + NM[1 - x.s] + " ball";
    });
    /* timeouts: about as many, and about when, as in the NBA */
    var used = [0, 0], out = {}, near = function (q, c) { return E.some(function (x, y) { return x.q === q && Math.abs(x.c - c) < 70 && (x.k === "time" || out[y] !== undefined); }); }, run = [0, 0], RUN = [], H = [0, 0];
    E.forEach(function (x) { if (x.k === "time" && x.s >= 0) used[x.s]++; var a = x.h - H[0], b = x.a - H[1]; if (a > 0) { run[0] += a; run[1] = 0; } if (b > 0) { run[1] += b; run[0] = 0; } H = [x.h, x.a]; RUN.push(run.slice()); });
    function caller(y) { // who could call time right after play y: the team about to throw the ball in
      var x = E[y], n = y + 1; while (n < E.length && E[n].k === "sub") n++; var nx = E[n]; if (!nx || nx.q !== x.q || nx.k === "time" || nx.k === "tussle" || has(nx, "fta")) return -1;
      if ((x.k === "make" || x.k === "three") && !has(x, "pf")) return 1 - x.s; if (x.k === "ft" && !/technical|the free throw/.test(x.t)) return 1 - x.s; if (x.k === "to" && !/steals it|picks the pocket|jumps the pass/.test(x.t)) return 1 - x.s; if (x.k === "reb" && !x.d.length) return x.s; return -1;
    }
    function call(q, hi, lo, close) { var b = null; E.forEach(function (x, y) { if (x.q !== q || x.c > hi || x.c < lo) return; var s = caller(y); if (s < 0 || used[s] >= 6) return; var m = s ? x.a - x.h : x.h - x.a; if (close && (m > 0 || m < -9)) return; var v = RUN[y][1 - s] + R() * 4; if (!b || v > b.v) b = { y: y, s: s, v: v }; }); if (!b || near(q, E[b.y].c) && !close || out[b.y] !== undefined) return; out[b.y] = b.s; used[b.s]++; }
    var lastQ = E[E.length - 1].q; for (k = 1; k <= lastQ; k++) {
      if (k > 4) { call(k, 200, 60); call(k, 40, 4, true); continue; }
      if (k === 4) call(k, 570, 480); call(k, 430, 320); call(k, 250, 130); if (k === 2) { call(k, 590, 500); if (R() < 0.3) call(k, 90, 5); } if (k === 4) { call(k, 110, 50, true); call(k, 45, 12, true); call(k, 12, 2, true); }
    }
    var o = []; E.forEach(function (x, y) { o.push(x); if (out[y] !== undefined) o.push({ q: x.q, c: x.c, s: out[y], t: NM[out[y]] + " calls timeout", h: x.h, a: x.a, d: [], sec: 0, k: "time" }); });
    var pc = 720, pq = 0; o.forEach(function (x) { if (x.q !== pq) { pq = x.q; pc = x.q > 4 ? 300 : 720; } x.sec = Math.max(0, pc - x.c); pc = x.c; });
    /* when a late whistle leaves no time for the plays after it, show it a little earlier (minutes still count the exact time) */
    var gap = 0; for (i = o.length - 2; i >= 0; i--) {
      var a = o[i], b = o[i + 1]; if (a.q !== b.q || a.k === "q") { continue; } if (a.fix) continue;
      gap = b.c > 40 ? 0 : b.k === "reb" ? 0.5 : / to stop the clock/.test(b.t) ? 1.5 : has(b, "fga") || b.k === "foul" && / on the | goes to the line/.test(b.t) ? (a.k === "make" || a.k === "three" || a.k === "ft" || a.k === "time") ? 4 : a.k === "reb" ? /offensive|keeps the ball/.test(a.t) ? 0.8 : 3 : 2 : b.k === "to" ? 2 : 0;
      if (a.c < b.c + gap) a.c = b.c + gap;
    }
    for (i = 1; i < o.length; i++) if (o[i].q === o[i - 1].q) o[i].c = Math.min(o[i].c, o[i - 1].c);
    o.forEach(function (x) { // only the last shot beats the buzzer
      if (x.c > 1.6 && has(x, "fga")) x.t = x.t.replace(" just before the buzzer!", "").replace(/ AT THE BUZZER! (.*)!$/, ". $1").replace(" as time runs out", "");
    }); return o;
  }
  return { retime: retime, m: M, pos: pos, rng: rng, clamp: clamp, rate: rate, isBig: isBig, value: value, simGame: simGame, K: K };
})();
if (typeof module !== "undefined") module.exports = ABA;
