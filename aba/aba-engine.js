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
        dt = again ? clamp(R.g(7.5, 3.5), 1.5, 14) : clamp(R.g(K.pace, K.sd), 3.5, 23.8);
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
  return { m: M, pos: pos, rng: rng, clamp: clamp, rate: rate, isBig: isBig, value: value, simGame: simGame, K: K };
})();
if (typeof module !== "undefined") module.exports = ABA;
