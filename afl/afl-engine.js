/* AFL ENGINE - plays one football game, play by play.
   Everything comes from a seed, so every visitor sees the same league and no server is needed. */
var AFL = (function () {
  "use strict";
  /* ---------- exact math ----------
     Browsers round Math.exp, log and cos slightly differently, which would give
     visitors different leagues. These use only + - * / so they always agree. */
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


  var P = AFL_PLAYERS, TAG = AFL_TAGS;
  function has(k, n) { return TAG[k].indexOf(n) >= 0; }
  function grp(n) { var p = P[n].pos; return p === "FB" ? "RB" : p === "T" || p === "C" ? "OL" : p; }
  /* how many yards the plays in the original 2018 to 2020 games went, shortest to longest */
  var YD = {"run": [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 8, 9, 10, 12, 14, 19, 25, 42], "cT": [1, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 8, 8, 8, 8, 9, 9, 10, 10, 11, 12, 12, 13, 14, 16, 18, 21, 22, 24, 26, 31, 34, 36, 42, 53], "cW": [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 16, 17, 18, 20, 22, 24, 26, 28, 31, 33, 35, 40, 47, 57], "cR": [1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 9, 9, 9, 11, 12, 13, 14, 14, 14, 15, 16, 18, 19, 22, 28, 46]};
  var KR = [7, 11, 14, 16, 18, 19, 19, 21, 22, 22, 22, 23, 24, 25, 26, 26, 27, 28, 28, 29, 29, 30, 32, 32, 34, 34, 36, 39, 44, 58], PR = [0, 2, 2, 4, 5, 6, 8, 8, 9, 10, 11, 12, 13, 16, 17, 19, 21, 22, 24, 50], PU = [29, 31, 35, 37, 38, 39, 42, 43, 43, 44, 45, 47, 48, 49, 49, 51, 53, 56, 59, 66];
  function draw(R, tab, tilt) { // tilt above 0 makes long gains more likely
    var u = M.pow(R(), M.exp(-tilt)), x = u * (tab.length - 1), i = Math.floor(x); return Math.round(tab[i] + ((tab[i + 1] === undefined ? tab[i] : tab[i + 1]) - tab[i]) * (x - i) * 0.999);
  }
  function overall(n, r) { // one number, for choosing who starts
    var g = grp(n); if (g === "QB") return r[0]; if (g === "K" || g === "P") return r[0];
    if (g === "OL") return 0.55 * r[2] + 0.45 * r[3]; if (g === "RB") return P[n].pos === "FB" ? 0.35 * r[0] + 0.35 * r[2] + 0.2 * r[3] : 0.6 * r[0] + 0.15 * r[1] + 0.25 * r[3];
    if (g === "WR") return has("teamsOnly", n) ? 40 : 0.65 * r[0] + 0.1 * r[1] + 0.25 * r[3]; return 0.5 * r[0] + 0.25 * r[2] + 0.25 * r[3];
  }
  /* ---------- depth chart ---------- */
  var BACK = { RB: ["TE", "WR", "OL"], WR: ["RB", "TE"], TE: ["WR", "OL", "RB"], OL: ["TE", "RB", "WR"], QB: ["WR", "RB"], LB: ["TE", "RB", "WR", "OL"], K: ["P", "QB"], P: ["K", "QB"] };
  function depth(ids, R) { // ids: everyone dressed for the game. R: this season's ratings
    var by = { QB: [], RB: [], WR: [], TE: [], OL: [], K: [], P: [] }, ov = function (n) { return overall(n, R[n]); }, used = {};
    ids.forEach(function (n) { by[grp(n)].push(n); });
    Object.keys(by).forEach(function (k) { by[k].sort(function (a, b) { return ov(b) - ov(a) || (a < b ? -1 : 1); }); });
    var take = function (k, not) { // the best man left at a spot, or somebody from another spot when there is nobody
      var l = [k].concat(BACK[k]), i, c; for (i = 0; i < l.length; i++) { c = (by[l[i]] || []).filter(function (n) { return !used[n] && !(not && not(n)); }); if (i && l[i] !== "QB" && l[i] !== "K" && l[i] !== "P") c = c.slice().reverse(); c = c.filter(function (n) { return !has("teamsOnly", n); }); if (c.length) { used[c[0]] = 1; return c[0]; } } c = ids.filter(function (n) { return !used[n] && "KP".indexOf(P[n].pos) < 0; }).sort(function (a, b) { return (has("teamsOnly", a) ? 1 : 0) - (has("teamsOnly", b) ? 1 : 0) || (a < b ? -1 : 1); })[0]; if (c) used[c] = 1; return c || null;
    };
    var d = {}, qbs = by.QB, off = qbs.filter(function (n) { return !has("defOnly", n); });
    d.qb = off[0] || qbs[0] || take("QB"); used[d.qb] = 1;
    d.lb = qbs.filter(function (n) { return has("defOnly", n) && n !== d.qb; })[0] || (has("offOnly", d.qb) ? null : d.qb);
    d.rb = take("RB"); d.w1 = take("WR"); d.w2 = take("WR"); d.te = take("TE"); d.o1 = take("OL"); d.o2 = take("OL");
    if (!d.lb) d.lb = qbs.filter(function (n) { return n !== d.qb; })[0] || take("LB") || d.qb; used[d.lb] = 1;
    d.k = by.K[0] || by.P.filter(function (n) { return has("dual", n); })[0] || by.P[0] || d.qb; if (by.P.length > 1 && by.P[0] === d.k) by.P.push(by.P.shift()); d.p = by.P[0] || by.K[0] || d.qb;
    var rest = function (g) { return by[g].filter(function (n) { return !used[n]; }); };
    d.rb2 = rest("RB"); d.wr2 = rest("WR").filter(function (n) { return !has("teamsOnly", n); }); d.ace = rest("WR").filter(function (n) { return has("teamsOnly", n); }); d.te2 = rest("TE"); d.ol2 = rest("OL"); d.qb2 = off.filter(function (n) { return n !== d.qb; });
    var sk = ids.filter(function (n) { return "KP".indexOf(P[n].pos) < 0; });
    var rv = function (n) { return R[n][4] - ([d.rb, d.w1, d.w2, d.te].indexOf(n) >= 0 ? 9 : 0); }; // a starter only returns kicks when he is much better at it
    d.ret = sk.slice().sort(function (a, b) { return rv(b) - rv(a) || (a < b ? -1 : 1); })[0];
    d.gun = sk.filter(function (n) { return !used[n] && grp(n) !== "QB"; }).sort(function (a, b) { return (has("teamsOnly", b) ? 1 : 0) - (has("teamsOnly", a) ? 1 : 0) || R[b][5] - R[a][5] || (a < b ? -1 : 1); }).slice(0, 2);
    return d;
  }
  /* ---------- injuries that fit each animal ---------- */
  var KIND = {}, LIST = {}, BASIC = ["football", "legs", "feet", "ribs", "hands"]; Object.keys(AFL_ANIMALS).forEach(function (k) { AFL_ANIMALS[k].split("|").forEach(function (n) { KIND[n] = k; }); });
  function injuries(n) { // [football injuries, stuffed animal injuries]
    var k = KIND[n] || "unknown"; if (LIST[k]) return LIST[k]; var o = [AFL_INJURIES.football.slice(), AFL_INJURIES.stuffed.slice()]; AFL_BODIES[k].split(" ").forEach(function (b) { var z = BASIC.indexOf(b) >= 0 ? 0 : 1; o[z] = o[z].concat(AFL_INJURIES[b]); }); return LIST[k] = o;
  }
  function injury(R, n, most) { // most: the longest it may last, when a real game is coming up
    var l = injuries(n)[R() < 0.7 ? 0 : 1]; if (most) { l = l.filter(function (x) { return x[1] <= most; }); } var x = R.w(l, function (z) { return z[3]; }); return { what: x[0], w: Math.min(most || 99, x[1] + Math.floor(R() * (x[2] - x[1] + 1))) };
  }

  /* penalties: name, chance on each snap, on the defense?, yards, who, seconds, automatic first down. About as many as the NFL calls */
  var FLAGS = [["False start", 0.0215, 0, 5, "line", 0], ["Delay of game", 0.0045, 0, 5, "qb", 0], ["Illegal formation", 0.003, 0, 5, "line", 0], ["Illegal shift", 0.003, 0, 5, "wr", 0], ["Offsides", 0.006, 1, 5, "line", 0], ["Neutral zone infraction", 0.0035, 1, 5, "line", 0], ["Encroachment", 0.002, 1, 5, "line", 0], ["Holding", 0.0215, 0, 10, "line", 6], ["Pass interference", 0.0035, 0, 10, "wr", 6], ["Holding", 0.0075, 1, 5, "wr", 6, 1], ["Illegal contact", 0.003, 1, 5, "wr", 6, 1], ["Illegal hands to the face", 0.004, 1, 5, "line", 6, 1], ["Pass interference", 0.0085, 1, 0, "wr", 6, 1]];

  /* ---------- one game ----------
     c: seed, y (season), home ("M" or "A"), M and A: { ids, R }, adv (points the 49ers are favored by on a neutral field), po, wx */
  /* Before December 30, 2026 an opening field goal in overtime ended the game before the other team had a turn. Those games get the
     missing drive added at the end, with its own dice, and it always comes up empty so the result is the one that was already played. */
  function play(c) { var p = base(c); tricks(p.ev, rng(c.seed + "|trick plays")); downed(p.ev, rng(c.seed + "|downed")); return p; }
  function downed(ev, R) { // who gets to a punt first: somebody on the punting team, most often the special teams ace or a fast man
    var on = { M: [], A: [] };
    ev.forEach(function (e) {
      if (e.k === "start") on[e.t] = e.on.slice(); if (e.k === "sub") { var z = on[e.t].indexOf(e.o); if (z >= 0) on[e.t][z] = e.i; }
      if (e.k !== "punt" || e.res !== "downed" || e.r2) return; var l = on[e.t].filter(function (n) { return n !== e.p; }); if (l.length) e.r2 = R.w(l, function (n) { return has("teamsOnly", n) ? 6 : { WR: 3, RB: 2.5, TE: 1.5 }[grp(n)] || 0.6; });
    });
  }
  /* Very rarely a back, a receiver or a tight end throws the pass: about once a season for each team, and since they are
     not quarterbacks fewer than half are caught. It has its own dice and only changes who threw it, so the play and the score come out
     the same. The same goes for fake punts before December 30, 2026: about half of the passes are runs instead. */
  function tricks(ev, R) {
    var on = { M: [], A: [] }, thrown = { M: 0, A: 0 }, used = {}, W = { WR: 3, RB: 3, TE: 0.8 };
    ev.forEach(function (e) {
      if (e.k === "start") on[e.t] = e.on.slice(); if (e.k === "sub") { var z = on[e.t].indexOf(e.o); if (z >= 0) on[e.t][z] = e.i; }
      if (e.fake && (e.k === "c" || e.k === "i")) { // a fake punt that is run, by the punter or somebody in front of him
        if (R() > 0.55) return; var run = on[e.t].filter(function (n) { return grp(n) === "RB" || grp(n) === "WR"; }), them = on[e.t === "M" ? "A" : "M"]; if (R() < 0.6 && run.length) e.p = R.pick(run); if (e.k === "i") { e.y = 0; e.d = R.pick(them); } e.k = "r"; delete e.r; return;
      }
      if ("cix".indexOf(e.k) < 0 || e.fake) return; var x = R(), late = e.q > 4 || e.q === 4 && e.c < 150;
      if (!thrown[e.t]++ || used[e.t] || late || !e.at || e.at.dn > 2 || e.at.pos < 25 || !e.r || P[e.p].pos !== "QB") return;
      if (x > (e.k === "c" ? e.y >= 12 ? 0.002 : 0.0012 : e.k === "i" ? 0.0045 : 0.012)) return; var l = on[e.t].filter(function (n) { return n !== e.p && n !== e.r && W[grp(n)]; }); if (!l.length) return;
      e.from = e.p; e.p = R.w(l, function (n) { return W[grp(n)]; }); used[e.t] = 1;
    });
  }
  function base(c) {
    var p = game(c), n, x, plays; if (!p.cut) return p;
    for (n = 0; n < 400; n++) { x = game(c, n); plays = x.ev.length - p.ev.length; if (x.M === p.M && x.A === p.A && x.ot === p.ot && plays > 5 && JSON.stringify(x.inj) === JSON.stringify(p.inj)) return x; } return p;
  }
  function game(c, tail) {
    var R = rng(c.seed), R2 = rng(c.seed + "|fumble returns"), T = { M: c.M, A: c.A }, D = { M: depth(c.M.ids, c.M.R), A: depth(c.A.ids, c.A.R) }, ev = [], hurt = {}, inj = [], on = { M: null, A: null }, sc = { M: 0, A: 0 }, q = 1, clk = 900, t, pos, dn, dist, over = false, mode = { M: {}, A: {} }, form = {}, wx = c.wx || {}, tb = c.y < 2019 ? 20 : 25, tussle = false, snapped = { M: 0, A: 0 }, hot = 0, ot = 0, first = null, had = {}, thrown = {};
    var O = function (s) { return s === "M" ? "A" : "M"; };
    ["M", "A"].forEach(function (s) { form[s] = (s === "M" ? 1 : -1) * c.adv / 2 + (s === c.home ? 1 : -1) + R.g(0, 3.2); T[s].ids.forEach(function (n) { form[n] = R.g(0, 3); }); });
    function r(s, n, i) { var x = T[s].R[n]; return (x ? x[i] : 50) + (form[n] || 0); }
    function add(e) { e.q = q; e.c = Math.max(0, Math.round(clk)); ev.push(e); return e; }
    function state(e) { e.n = over ? null : { t: t, dn: dn, dist: dist, pos: pos }; return e; }
    function ok(n) { return n && !hurt[n]; }
    /* ---------- who is on the field ---------- */
    function put(s, want) { // want: seven names in slot order
      var cur = on[s], seenN = {}, pool;
      want = want.slice(); want.forEach(function (n, i) { if (!ok(n) || seenN[n]) want[i] = null; else seenN[n] = 1; });
      if (want.some(function (n) { return !n; })) { // short handed: anybody healthy fills in
        pool = [T[s].ids.filter(function (n) { return P[n].pos === "QB" && !has("defOnly", n); }), T[s].ids.filter(function (n) { return P[n].pos === "QB"; }), D[s].rb2, D[s].wr2, D[s].te2, D[s].ol2, [D[s].qb, D[s].rb, D[s].w1, D[s].w2, D[s].te, D[s].o1, D[s].o2, D[s].lb, D[s].p, D[s].k], D[s].ace].reduce(function (a, b) { return a.concat(b); }, []);
        var like = ["QB", "RB", "WR", "WR", "TE", "OL", "OL"];
        want = want.map(function (n, i) { if (n) return n; var z = pool.filter(function (m) { return ok(m) && !seenN[m]; }), g = z.filter(function (m) { return grp(m) === like[i] && !has("teamsOnly", m); })[0] || z.filter(function (m) { return grp(m) !== "QB" && !has("teamsOnly", m); })[0] || z.filter(function (m) { return grp(m) !== "QB"; })[0] || z[0]; if (!g) g = T[s].ids.filter(function (m) { return ok(m) && !seenN[m]; })[0]; if (!g) g = T[s].ids.filter(function (m) { return !seenN[m]; })[0]; seenN[g] = 1; return g; });
      }
      if (!cur) { on[s] = want; add({ k: "start", t: s, on: want.slice() }); return; }
      var out = cur.filter(function (n) { return want.indexOf(n) < 0; }), inn = want.filter(function (n) { return cur.indexOf(n) < 0; });
      // match each man coming in with the one whose spot he takes when possible
      inn.forEach(function (n) { var o = cur[want.indexOf(n)], j = out.indexOf(o); if (j < 0) j = 0; add({ k: "sub", t: s, i: n, o: out[j] }); out.splice(j, 1); });
      on[s] = want;
    }
    function rotate(s) { // a new series: who takes a turn
      var d = D[s], m = mode[s], opening = !m.n || !snapped[s]; m.n = 1; var pick = function (n, l, p) { if (has("iron", n) && ok(n)) return n; l = l.filter(ok); if (!l.length) return n; if (!ok(n)) return l[0]; var u = R(); return !opening && u < p ? R.w(l, function (x) { return M.exp((overall(x, T[s].R[x]) - 60) / 7); }) : n; };
      m.rb = pick(d.rb, d.rb2, 0.17); m.w1 = pick(d.w1, d.wr2, 0.13); m.w2 = pick(d.w2, d.wr2.filter(function (n) { return n !== m.w1; }), 0.22); m.te = pick(d.te, d.te2, 0.2);
      if (d.ace.length && ok(d.ace[0]) && !opening && R() < 0.02) m.w2 = d.ace[0]; // a rare turn on offense or defense
      m.o1 = pick(d.o1, d.ol2, 0.06); m.o2 = pick(d.o2, d.ol2.filter(function (n) { return n !== m.o1; }), 0.17); if (!ok(d.qb)) { d.qb = d.qb2.filter(ok)[0] || T[s].ids.filter(function (m) { return P[m].pos === "QB" && ok(m); })[0] || d.lb; } if (!ok(d.lb)) d.lb = has("offOnly", d.qb) ? d.qb2.filter(ok)[0] || d.qb : d.qb;
    }
    function unit(s, kind) {
      var m = mode[s], d = D[s], off = kind === "off", rb = m.rb, te = m.te, w1 = m.w1, w2 = m.w2, x = null;
      if (off && dn === 3 && dist > 3) { x = d.rb2.filter(function (n) { return ok(n) && has("thirdDown", n); })[0]; if (x && m.third === undefined) m.third = R() < 0.55; if (x && m.third) rb = x; } else m.third = undefined;
      if (off && pos > 95) { x = d.te2.filter(function (n) { return ok(n) && has("blocker", n); })[0]; if (x && R() < 0.35) te = x; }
      put(s, [off ? d.qb : d.lb, rb, w1, w2, te, m.o1, m.o2]);
    }
    /* kicks: most of the starters come out and the backups play. An injury or a thin roster can keep a starter in */
    var FIT = { ko: [["RB", "WR"], ["WR"], ["WR", "RB"], ["TE"], ["OL"], ["TE", "OL"]], kr: [["RB", "WR"], ["WR"], ["WR", "RB"], ["TE"], ["OL"], ["OL", "TE"]], fg: [["TE"], ["OL"], ["OL"], ["TE"], ["OL"], ["OL", "TE"]] }, stc = { M: { n: 0 }, A: { n: 0 } }; FIT.punt = FIT.pr = FIT.ko; FIT.block = [["RB", "TE"], ["OL"], ["OL"], ["TE", "WR"], ["OL"], ["OL", "TE"]];
    function special(s, kind) {
      var m = mode[s], d = D[s], first = { ko: d.k, fg: d.k, punt: d.p }[kind], start = [d.lb, m.rb, m.w1, m.w2, m.te, m.o1, m.o2], one = {}, l = [null], ret = kind === "kr" || kind === "pr", bench, cnt = stc[s], big = function (n) { return ["TE", "OL"].indexOf(grp(n)) >= 0; };
      [d.qb, d.lb, d.rb, d.w1, d.w2, d.te, d.o1, d.o2, d.k, d.p].forEach(function (n) { one[n] = 1; });
      bench = T[s].ids.filter(function (n) { return ok(n) && !one[n] && ["QB", "K", "P"].indexOf(grp(n)) < 0; }).map(function (n) { return [n, has("teamsOnly", n) ? 200 : T[s].R[n][5] + R.g(0, 6)]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).map(function (x) { return x[0]; });
      // nobody plays every kick: an ace is out there for about 3 in 4
      var thin = bench.length < 8; bench = bench.filter(function (n) { var z = cnt.n > 3 ? (cnt[n] || 0) / cnt.n : 0, most = has("teamsOnly", n) || T[s].R[n][5] >= 85 || thin ? 0.77 : 0.68; return !(z > most ? R() < 0.85 : R() < (thin ? 0.03 : 0.1)); });
      if (kind === "fg") { // blocking for a kick is a job for tight ends and linemen, then a fullback
        bench = bench.filter(big).concat([m.te, m.o1, m.o2, d.te, d.o1, d.o2].filter(function (n, i, l) { return ok(n) && big(n) && l.indexOf(n) === i; }), bench.filter(function (n) { return P[n].pos === "FB"; }), bench.filter(function (n) { return !big(n) && P[n].pos !== "FB" && !has("teamsOnly", n); }));
      }
      var take = function (g) { var c = bench.filter(function (n) { return kind !== "fg" && has("teamsOnly", n) || g.indexOf(grp(n)) >= 0; })[0] || bench[0]; if (c) bench.splice(bench.indexOf(c), 1); return c || null; };
      if (ret) { m.rt = ok(d.ret) ? d.ret : bench[0] || m.w2; l[0] = m.rt; bench = bench.filter(function (n) { return n !== m.rt; }); } else if (kind === "block") l[0] = take(["OL", "TE"]); else l[0] = ok(first) ? first : d.qb;
      FIT[kind].forEach(function (g, i) { var stay = start[i + 1], n = kind !== "fg" && R() < 0.09 && ok(stay) && l.indexOf(stay) < 0 ? stay : take(g); l.push(n); if (n) bench = bench.filter(function (z) { return z !== n; }); });
      start.slice(1).sort(function (a, b) { return (cnt[a] || 0) - (cnt[b] || 0) || (a < b ? -1 : 1); }).concat(start[0]).forEach(function (n) { var z = l.indexOf(null); if (z >= 0 && ok(n) && l.indexOf(n) < 0) l[z] = n; }); // not enough backups
      var out = l.slice(); if (kind === "fg") { // the punter holds. He takes the last lineman's place, or the backup quarterback does it when the punter is hurt or kicking
        var h = [d.p].concat(d.qb2, [d.qb]).filter(function (n) { return ok(n) && l.indexOf(n) < 0; })[0]; if (h) out[6] = h; }
      put(s, out); cnt.n++; var here = on[s].slice(); if (out[6] !== l[6] && l[6]) here[6] = l[6]; here.forEach(function (n) { cnt[n] = (cnt[n] || 0) + 1; }); return l[0];
    }
    /* ---------- small helpers ---------- */
    function tick(sec) { clk -= sec; if (clk < 0) clk = 0; }
    function tackler(s, kind, cover) {
      var W = { run: [1.25, 1.7, 1.0, 1.0, 1.25, 1.7, 1.7], pass: [0.95, 1.0, 1.15, 1.15, 1.35, 0.75, 0.75], ret: [0.4, 1.0, 1.2, 1.2, 1.2, 0.7, 0.7] }[kind];
      return R.w(on[s], function (n) { var i = on[s].indexOf(n), w = W[i] * M.exp((r(s, n, kind === "ret" ? 5 : 3) - 70) / 22); if (P[n].pos === "K" || P[n].pos === "P") w *= 0.35; if (n === cover) w *= 4.2; return w; });
    }
    function hit(a, sa, b, sb) { // somebody may get hurt
      var p = R(), n, s; if (p > 0.007) return; p /= 0.007; if (p < 0.4 && a) { n = a; s = sa; } else if (p < 0.6 && b) { n = b; s = sb; } else { s = R() < 0.5 ? sa : sb; n = R.pick(on[s]); }
      if (has("iron", n) || hurt[n] || P[n].pos === "QB" && T[s].ids.filter(function (m) { return P[m].pos === "QB" && !hurt[m]; }).length < 2 || (("KP".indexOf(P[n].pos) >= 0) && R() < 0.6)) return;
      var h = injury(R, n); hurt[n] = 1; inj.push({ id: n, t: s, what: h.what, w: h.w }); add({ k: "hurt", t: s, p: n, what: h.what });
    }
    function flag(s, n, yds, what, e) { var f = add({ k: "flag", t: s, p: n, y: yds, what: what }); if (e) for (var k in e) f[k] = e[k]; return f; }
    function score(s, n) { sc[s] += n; }
    function heated() { // Nico and Mr. Dog have a history
      if (tussle || on.M.indexOf("Nico") < 0 && on.A.indexOf("Nico") < 0 || on.M.indexOf("Mr. Dog") < 0 && on.A.indexOf("Mr. Dog") < 0) return;
      var nm = on.M.indexOf("Nico") >= 0 ? "M" : "A", dm = on.M.indexOf("Mr. Dog") >= 0 ? "M" : "A"; if (nm === dm || R() > 0.0042) return; tussle = true;
      flag(nm, "Nico", 15, R() < 0.5 ? "Unsportsmanlike conduct" : "Fighting", { off: 1 }); flag(dm, "Mr. Dog", 15, "Unsportsmanlike conduct", { off: 1 });
      if (R() < 0.16) { var w = R() < 0.6 ? "Mr. Dog" : "Nico", s = w === "Nico" ? nm : dm; hurt[w] = 1; thrown[w] = 1; add({ k: "eject", t: s, p: w }); }
    }
    /* ---------- kicks ---------- */
    function kickoff(s) { // s kicks
      var u = O(s), k = special(s, "ko"), rt; special(u, "kr"); rt = mode[u].rt; t = u; dn = 1; dist = 10;
      if (R() < 0.42 + (r(s, k, P[k].pos === "K" ? 1 : 0) - 76) * 0.008) { pos = tb; state(add({ k: "ko", t: s, p: k, r: rt, res: "tb", spot: pos })); begin(u); return; }
      var y = draw(R, KR, (r(u, rt, 4) - 72) / 90 - (r(s, on[s][1], 5) - 65) / 260), from = 1 + Math.floor(R() * 7), td = R() < 0.0035 * M.exp((r(u, rt, 4) - 72) / 20);
      if (td || from + y >= 100) { y = 100 - from; tick(13); add({ k: "ko", t: s, p: k, r: rt, res: "ret", y: y, spot: 100, td: 1 }); touchdown(u); return; }
      var tk = tackler(s, "ret"); tick(5 + Math.round(y / 6)); pos = from + y; state(add({ k: "ko", t: s, p: k, r: rt, res: "ret", y: y, spot: pos, d: tk })); hit(rt, u, tk, s); blockBack(u); begin(u);
    }
    var rest = { M: null, A: null }; // the starting quarterback while he rests, "no" when the coach leaves him in
    function blowout(s) { // late in a lopsided game the backup quarterback often comes in
      var d = D[s], gap = Math.abs(sc.M - sc.A), b; if (rest[s] && rest[s] !== "no") { if (gap < 15 && ok(rest[s])) { if (d.lb === d.qb) d.lb = rest[s]; d.qb = rest[s]; rest[s] = null; } return; }
      if (q !== 4 || rest[s] || !(gap >= 24 || gap >= 17 && clk < 420)) return; b = d.qb2.filter(function (n) { return ok(n) && P[n].pos === "QB" && !has("defOnly", n); })[0]; if (!b || R() > 0.65) { rest[s] = "no"; return; }
      rest[s] = d.qb; if (d.lb === d.qb) d.lb = b; d.qb = b;
    }
    function begin(s) { blowout("M"); blowout("A"); t = s; dn = 1; dist = Math.min(10, 100 - pos); rotate(s); rotate(O(s)); had[s] = 1; otTurn(s); }
    function fgOdds(s, k, yd) { var a = P[k].pos === "K" || has("dual", k) ? r(s, k, 0) : 55, w = (wx.rain ? 0.35 : 0) + (wx.snow ? 0.7 : 0) + (wx.wind ? 0.6 : 0); if (has("weather", k)) w *= 3; var z = 3.05 - 0.105 * (yd - 30) + (a - 80) * 0.045 - w; return 1 / (1 + M.exp(-z)); }
    function range(s) { var k = D[s].k; return 53 + (r(s, k, 1) - 76) * 0.35 - (wx.wind || wx.snow ? 4 : 0); }
    function touchdown(s) {
      var lead = sc[s] - sc[O(s)], answer = false; score(s, 6); ev[ev.length - 1].sc = { M: sc.M, A: sc.A };
      if (q > 4) {
        if (!both || ph === 2) { finish(); return; }
        if (s === first) { if (ph === 1) { finish(); return; } } // taken away from the second team
        else { if (ph === 0 && lead === 0 || lead + 6 > 0) { finish(); return; } answer = true; } }
      if (q === 4 && clk <= 0 && sc[s] > sc[O(s)]) return; 
      var df = sc[s] - sc[O(s)], two = q === 4 && clk < 600 && (df === -2 || df === -5 || df === 1 || df === 5 || df === -10 || df === -8 && clk < 420) || answer && (df === -2 || df === -1 && R() < 0.4);
      if (two) {
        t = s; pos = 98; dn = 1; dist = 2; unit(s, "off"); unit(O(s), "def"); var run = R() < 0.4, w = R.w([on[s][1], on[s][2], on[s][3], on[s][4]], function (n) { return r(s, n, 0); }), good = R() < 0.47;
        if (run) add({ k: "two", t: s, p: on[s][1], run: 1, good: good }); else add({ k: "two", t: s, p: on[s][0], r: w, good: good }); if (good) score(s, 2);
      } else { t = s; var k = special(s, "fg"); special(O(s), "block"); var g = R() < (c.y < 2015 ? 0.99 : Math.min(0.975, fgOdds(s, k, 33) + 0.03)), bl = !g && R() < 0.2; add({ k: "xp", t: s, p: k, good: g, res: g ? "" : bl ? "blocked" : R() < 0.5 ? "wide left" : "wide right" }); if (g) score(s, 1); }
      ev[ev.length - 1].sc = { M: sc.M, A: sc.A }; if (answer) { ph = 2; if (sc.M !== sc.A) { finish(); return; } } kickoffNext = s;
    }
    var kickoffNext = null;
    /* Overtime by the NFL's rules since 2025, for games on or after AFL_SETTINGS.newOvertime. ph: 0 the first team's turn, 1 the
       second team's turn, 2 the next score wins. Older games keep the rules they were played with, where any score won. */
    var both = !!c.bothTurns, ph = 0, cut = false;
    function otTurn(s) { // somebody new has the ball
      if (!both || q < 5) return; if (ph === 0 && s !== first) ph = 1; else if (ph === 1 && s === first) { ph = 2; if (sc.M !== sc.A) finish(); }
    }
    function finish() { over = true; }
    function turnover(s) { pos = 100 - pos; pos = Math.max(1, Math.min(99, pos)); begin(O(s)); }
    function returnTD(s, n, k) { ev[ev.length - 1].dtd = n; touchdown(s); }
    /* ---------- one snap from scrimmage ---------- */
    function gain(s, y, e, fd) { // move the ball, then set the next down. true when it is a touchdown
      pos += y; if (pos >= 100) { e.td = 1; e.fd = 1; touchdown(s); return true; }
      if (pos <= 0) { pos = 0; e.sf = 1; score(O(s), 2); e.sc = { M: sc.M, A: sc.A }; if (q > 4) { finish(); return true; } kickoffNext = s; return true; }
      dist -= y; if (dist <= 0) { e.fd = 1; dn = 1; dist = Math.min(10, 100 - pos); } else dn++;
      if (dn > 4) { e.down = 1; pos = 100 - pos; begin(O(s)); } state(e); return false;
    }
    function burn(kind) { // seconds between snaps
      var df = sc[t] - sc[O(t)], hurry = clk < 150 && (q === 2 || q === 4 && df <= 0 || both && q > 4 && !c.po && df <= 0) || q === 4 && df < -8 && clk < 420, slow = q === 4 && df > 0 && clk < 330;
      if (kind === "inc") return 6 + R() * 4; if (hurry) return 13 + R() * 9; if (slow) return 40 + R() * 5; return 32.5 + R() * 14;
    }
    function fumble(s, n, tk, more) { // after a play. true when the ball is lost
      if (R() > 0.0105 * (more || 1) * (wx.rain || wx.snow ? 1.5 : 1)) return false; var u = O(s), lost = R() < 0.48, f = { k: "fumble", t: s, p: n };
      f.r = lost ? R.w(on[u], function (x) { return 1; }) : R.pick(on[s]); f.lost = lost; add(f); if (tk) f.ff = tk;
      if (!lost) { state(f); return false; } var td = R() < 0.05; if (td) { f.td = 1; f.ry = pos; touchdown(u); return true; }
      // how far he took it. This uses its own dice and ends where the next drive starts, so it never changes a score
      f.ry = R2() < 0.4 ? 0 : Math.min(1 + Math.floor(R2() * R2() * 30), Math.max(0, 99 - pos)); if (f.ry) f.d = R2.w(on[s], function (m) { return m === n ? 0.3 : M.exp((r(s, m, 5) - 70) / 22); });
      turnover(s); state(f); return true;
    }
    function snap() {
      var s = t, u = O(s), d = D[s], df = sc[s] - sc[u], e, y, n, tk, fgd = 100 - pos + 17, late = q === 4 && clk < 240 || q > 4, x;
      /* kneel it out */
      if ((q === 4 && df > 0 && clk < 42 * (5 - dn) - 25 && dn < 4) || (q === 2 && clk < 25 && pos < 45 && dn < 4)) { unit(s, "off"); unit(u, "def"); tick(q === 2 ? 25 : 41); pos = Math.max(1, pos - 1); dist++; dn++; state(add({ k: "k", t: s, p: on[s][0], y: 0 })); return; }
      /* last kick of the half */
      if (clk < 12 && (q === 2 || q === 4 && df <= 0 && df >= -3) && fgd <= range(s) + 6) { fieldGoal(s, u, fgd); return; }
      var chase = both && q > 4 && ph === 1 && df < 0; // score now or lose
      if (both && q > 4 && !c.po && df <= 0 && df >= -3 && clk < 34 && fgd <= range(s) + 2) { fieldGoal(s, u, fgd); return; } // time is running out
      if (q > 4 && !(chase && (df < -3 || clk >= 16 || c.po)) && fgd <= range(s) + 4 && clk < 16) { fieldGoal(s, u, fgd); return; }
      if (q > 4 && fgd < 36 && dn >= 3 && !(chase && (df < -3 || dn < 4))) { fieldGoal(s, u, fgd); return; }
      if (dn === 4) {
        var need = late && df < 0 && (df < -3 || fgd > range(s)), go = need || dist <= 1 && pos > 45 && R() < 0.62 || dist <= 3 && pos > 58 && fgd > range(s) - 4 && R() < 0.75 || dist <= 2 && pos > 90 && R() < 0.35 || dist <= 6 && pos > 60 && fgd > range(s) && R() < 0.5;
        if (need && df >= -3 && clk > 150) go = false; if (q === 4 && df > 0 && df < 4 && clk < 120 && fgd < range(s)) go = false;
        if (chase) go = df < -3 || fgd > range(s) + 2;
        if (!go) { if (chase || fgd <= range(s) + R.g(0, 1.5)) { fieldGoal(s, u, fgd); return; } punt(s, u); return; }
      }
      unit(s, "off"); unit(u, "def"); snapped[s] = 1; var qb = on[s][0], rb = on[s][1];
      /* flags before or during the play */
      x = R(); var back = function (n, y, what, t0) { y = Math.min(y, Math.floor(pos / 2)); if (y < 1) return false; pos -= y; dist += y; tick(t0); state(flag(s, n, y, what)); return true; }, ahead = function (n, y, what, t0, auto) { y = Math.min(y, Math.floor((100 - pos) / 2)); if (y < 1) return false; pos += y; dist -= y; tick(t0); var f = flag(u, n, y, what); if (auto || dist <= 0) { dn = 1; dist = Math.min(10, 100 - pos); f.fd = 1; } state(f); return true; },
        line5 = function (side) { return R.w(on[side], function (m) { return on[side].indexOf(m) > 4 ? 3 : 1; }); }, cover3 = function (side) { return R.pick([on[side][2], on[side][3], on[side][4]]); }, PF = 0;
      for (var pi = 0; pi < FLAGS.length; pi++) { PF += FLAGS[pi][1]; if (x < PF) { var fl = FLAGS[pi]; n = fl[4] === "qb" ? qb : fl[4] === "line" ? line5(fl[2] ? u : s) : cover3(fl[2] ? u : s); if (fl[0] === "Pass interference" && fl[2]) { y = Math.min(6 + Math.floor(R() * 24), 99 - pos); if (y < 1) break; pos += y; dn = 1; dist = Math.min(10, 100 - pos); tick(6); state(flag(u, n, y, fl[0], { fd: 1 })); return; } if (fl[2] ? ahead(n, fl[3], fl[0], fl[5], fl[6]) : back(n, fl[3], fl[0], fl[5])) return; break; } }
      /* run or pass */
      var pp = 0.645 + (dn === 3 ? dist > 4 ? 0.24 : dist < 3 ? -0.2 : 0.06 : dn === 2 && dist > 8 ? 0.08 : 0) + (r(s, qb, 0) - r(s, rb, 0) - 6) * 0.005 + (wx.rain || wx.snow ? -0.05 : 0); if (pos > 96) pp = 0.45;
      if (q === 4 && df > 0 && clk < 360) pp -= 0.3; if ((q === 4 && df < 0 && clk < 420) || q === 2 && clk < 120) pp += 0.2; if (dn === 4) pp = dist < 3 ? 0.5 : 0.95;
      var line = (r(s, on[s][5], 2) + r(s, on[s][6], 2)) / 2 * 0.6 + r(s, on[s][4], 2) * 0.25 + (r(s, on[s][2], 2) + r(s, on[s][3], 2)) * 0.075, front = (r(u, on[u][5], 3) + r(u, on[u][6], 3)) * 0.25 + r(u, on[u][0], 3) * 0.3 + r(u, on[u][1], 3) * 0.2, ed = form[s] - form[u];
      if (R() > pp) {
        n = rb; x = R(); if (x < 0.055) n = qb; else if (x < 0.075) n = R.w([on[s][2], on[s][3]], function (m) { return r(s, m, 1); });
        var sk = n === qb ? 62 + (r(s, qb, 2) - 60) * 0.5 : r(s, n, 0) * (n === rb ? 1 : 0.85), tilt = (sk - 72) * 0.011 + (line - front) * 0.011 + ed * 0.0105 - 0.05;
        y = R() < 0.05 - tilt * 0.05 ? -1 - Math.floor(R() * R() * 4) : draw(R, YD.run, tilt); if (pos > 90 && y > 0) y = Math.max(1, Math.round(y * 0.85));
        if (pos + y < 1 && R() < 0.75) y = 1 - pos; tk = pos + y >= 100 ? null : tackler(u, "run"); tick(burn("run")); e = add({ k: "r", t: s, p: n, y: Math.min(y, 100 - pos), d: tk, at: { dn: dn, dist: dist, pos: pos } }); if (y < 0) e.tfl = 1;
        if (gain(s, e.y, e)) return; if (e.down) return; hit(n, s, tk, u); if (!fumble(s, n, tk)) { heated(); afterPlay(s, u, 0); } return;
      }
      /* pass */
      var A = r(s, qb, 0) - (wx.rain ? 2 : 0) - (wx.snow ? 3 : 0) - (wx.wind ? 3 : 0), rush = front - line, at = { dn: dn, dist: dist, pos: pos };
      if (R() < 0.063 + rush * 0.0016 - ed * 0.0014) { tk = R.w(on[u], function (m) { return [1.5, 2.3, 0.15, 0.15, 0.4, 2.2, 2.2][on[u].indexOf(m)] * M.exp((r(u, m, 3) - 70) / 15); }); y = -(3 + Math.floor(R() * 8)); if (pos + y < 1 && R() < 0.8) y = 1 - pos; tick(burn("run")); e = add({ k: "s", t: s, p: qb, y: y, d: tk, at: at }); if (R() < 0.12) { var tk2 = R.pick(on[u]); if (tk2 !== tk) e.d2 = tk2; } if (gain(s, y, e)) return; if (e.down) return; hit(qb, s, null, u); fumble(s, qb, tk, 7); return; }
      var tg = R.w([rb, on[s][2], on[s][3], on[s][4]], function (m) { var g = grp(m), i = on[s].indexOf(m), v = i === 1 ? 0.5 * M.exp((r(s, m, 1) - 70) / 22) : i === 4 ? 0.95 * M.exp((r(s, m, 0) - 74) / 15) : 1.35 * M.exp((r(s, m, 0) - 80) / 24); return v; });
      var i = on[s].indexOf(tg), hands = i === 1 ? r(s, tg, 1) : r(s, tg, 0), cv = i === 1 ? on[u][0] : i === 4 ? on[u][4] : on[u][i === 2 ? 3 : 2], cover = r(u, cv, 3), edge = (A - 78) * 0.0045 + (hands - 78) * 0.004 - (cover - 72) * 0.0045 - rush * 0.002 + ed * 0.0058;
      if (R() < 0.019 + (74 - r(s, qb, 1)) * 0.0005 + (cover - 72) * 0.0004 - ed * 0.0005) { // intercepted
        tk = R() < 0.6 ? cv : R.w(on[u], function (m) { return [1.5, 0.4, 1, 1, 1.5, 0.1, 0.1][on[u].indexOf(m)]; }); var dp = Math.min(100 - pos, 3 + Math.floor(R() * 22)), rt = Math.floor(R() * R() * 32), td = R() < 0.09; tick(8);
        e = add({ k: "x", t: s, p: qb, r: tg, d: tk, y: td ? pos + dp : rt, at: at }); pos += dp; if (td) { e.td = 1; touchdown(u); return; } pos -= rt; if (pos >= 100) { pos = 80; e.tb = 1; } if (pos < 1) { pos = 1; e.y = Math.max(0, rt - 1); } e.d2 = rt > 0 ? tackler(s, "ret") : null; turnover(s); state(e); return;
      }
      var cp = 0.652 + edge + (i === 1 ? 0.07 : i === 4 ? 0.015 : -0.02) - (pos > 92 ? 0.12 : 0);
      if (R() > cp) { tick(burn("inc")); e = add({ k: "i", t: s, p: qb, r: tg, at: at }); if (R() < 0.42) e.d = R() < 0.7 ? cv : R.w(on[u], function (m) { return [1.5, 0.6, 1, 1, 1.3, 0.8, 0.8][on[u].indexOf(m)]; }); gain(s, 0, e); if (!e.down) afterPlay(s, u, 1); return; }
      y = draw(R, i === 1 ? YD.cR : i === 4 ? YD.cT : YD.cW, (r(s, tg, 1) - 76) * 0.008 + (A - 78) * 0.007 - (cover - 72) * 0.008 + ed * 0.0125 + 0.0); if (R() < 0.02) y = -Math.floor(R() * 4); if (dn >= 3 && y < dist && R() < 0.22) y = dist + Math.floor(R() * 4);
      if (pos + y < 1) y = 1; tk = pos + y >= 100 ? null : tackler(u, "pass", cv); tick(burn("run")); e = add({ k: "c", t: s, p: qb, r: tg, y: Math.min(y, 100 - pos), d: tk, at: at }); if (gain(s, e.y, e)) return; if (e.down) return;
      hit(tg, s, tk, u); if (fumble(s, tg, tk)) return; heated();
      afterPlay(s, u, 0.6);
    }
    function afterPlay(s, u, passer) { // fouls after the play: hitting the passer, face masks, late hits, taunting
      var z = R(), a = passer * 0.007, d, n, y, w, mad = function (side) { return R.w(on[side], function (m) { return has("hot", m) ? 3 : 1; }); }; if (t !== s || over || kickoffNext) return;
      if (z < a) { n = R.w(on[u], function (m) { return [2, 2, 0.3, 0.3, 0.5, 2, 2][on[u].indexOf(m)]; }); w = "Roughing the passer"; d = 1; } else if (z < a + 0.0045) { n = R.pick(on[u]); w = "Face mask"; d = 1; } else if (z < a + 0.0095) { n = mad(u); w = R() < 0.6 ? "Unnecessary roughness" : "Late hit"; d = 1; } else if (z < a + 0.012) { n = mad(u); w = "Unsportsmanlike conduct"; d = 1; } else if (z < a + 0.0145) { n = mad(s); w = R() < 0.5 ? "Unsportsmanlike conduct" : "Unnecessary roughness"; d = 0; } else return;
      if (d) { y = Math.min(15, Math.floor((100 - pos) / 2)); if (y < 1) return; pos += y; dn = 1; dist = Math.min(10, 100 - pos); state(flag(u, n, y, w, { fd: 1 })); } else { y = Math.min(15, Math.floor(pos / 2)); if (y < 1) return; pos -= y; dist += y; state(flag(s, n, y, w)); }
    }
    function blockBack(u) { // on a return
      if (R() > 0.075 || pos < 12) return false; var n = R.pick(on[u]), y = Math.min(10, Math.floor(pos / 2)); pos -= y; dn = 1; dist = 10; state(flag(u, n, y, R() < 0.75 ? "Illegal block in the back" : "Holding")); return true;
    }
    function fieldGoal(s, u, yd) {
      var k = special(s, "fg"); special(u, "block"); var g = R() < fgOdds(s, k, yd), e; tick(5);
      e = add({ k: "fg", t: s, p: k, y: yd, good: g, res: g ? "" : R.pick(["wide left", "wide right", "wide left", "wide right", yd > 48 ? "short" : "blocked"]), at: { dn: dn, dist: dist, pos: pos } });
      if (g) { score(s, 3); e.sc = { M: sc.M, A: sc.A }; if (q > 4 && (both ? ph === 2 || sc[s] > sc[u] && s !== first : had[u] || first !== s)) { finish(); return; } if (q > 4 && both && s !== first) ph = 2; kickoffNext = s; return; } pos = Math.min(pos, 93) - 7; if (pos < 1) pos = 1; if (pos > 80) pos = 80; turnover(s); state(e);
    }
    function punt(s, u) {
      var k = special(s, "punt"), at = { dn: dn, dist: dist, pos: pos }; special(u, "pr"); var rt = mode[u].rt, e;
      if (c.bothTurns) { // since December 30, 2026 either team can fake it, but it is rare and works about half the time
        if (dist <= 5 && pos >= 30 && pos < 75 && !(q > 3 && sc[s] > sc[u]) && R() < (has("fake", k) ? 0.03 : 0.012)) {
          tick(8); if (R() < 0.65) { var who = [on[s][1], on[s][2], on[s][3]].filter(function (n) { return grp(n) === "RB" || grp(n) === "WR"; }), b = R() < 0.4 || !who.length ? k : R.pick(who), ok2 = R() < 0.62 - dist * 0.045, yy = ok2 ? dist + Math.floor(R() * R() * 14) : Math.floor(R() * (dist + 1)) - 1; yy = Math.min(yy, 100 - pos); e = add({ k: "r", t: s, p: b, y: yy, fake: 1, at: at, d: pos + yy >= 100 ? null : tackler(u, "ret") }); gain(s, yy, e); return; }
          var w2 = R.pick([on[s][2], on[s][3], on[s][4]].filter(function (n) { return !has("teamsOnly", n); })), g2 = w2 && R() < 0.42, y3 = g2 ? Math.min(100 - pos, dist + Math.floor(R() * 9)) : 0; e = add({ k: g2 ? "c" : "i", t: s, p: k, r: w2 || on[s][4], y: y3, fake: 1, at: at, d: g2 && pos + y3 < 100 ? tackler(u, "ret") : null }); gain(s, y3, e); return;
        }
      } else if (has("fake", k) && R() < 0.03 && dist < 9) { var w = R.pick([on[s][2], on[s][3], on[s][4]].filter(function (n) { return !has("teamsOnly", n); })), good = R() < 0.62, y = good ? dist + Math.floor(R() * 9) : 0; tick(9); e = add({ k: good ? "c" : "i", t: s, p: k, r: w, y: y, fake: 1, at: at, d: good ? tackler(u, "ret") : null }); gain(s, Math.min(y, 100 - pos), e); return; }
      var y2 = draw(R, PU, (r(s, k, 0) - 78) / 40 - (wx.wind || wx.snow ? 0.25 : 0)); if (pos + y2 >= 100) y2 = R() < 0.3 + r(s, k, 1) * 0.006 ? Math.max(18, 99 - pos - Math.floor(R() * 12)) : 100 - pos;
      tick(9); if (pos + y2 >= 100) { pos = 80; e = add({ k: "punt", t: s, p: k, y: y2, res: "tb", at: at }); turnover(s); state(e); return; }
      var land = pos + y2; if (R() < 0.46 || land > 90) { pos = land; e = add({ k: "punt", t: s, p: k, y: y2, res: land > 88 || R() < 0.4 ? "downed" : R() < 0.5 ? "fc" : "out", r: rt, at: at }); turnover(s); state(e); return; }
      var ry = draw(R, PR, (r(u, rt, 4) - 72) / 60 - (r(s, on[s][1], 5) - 65) / 200), td = R() < 0.008 * M.exp((r(u, rt, 4) - 72) / 20); if (td) ry = land; if (ry >= land) { ry = land; td = true; }
      e = add({ k: "punt", t: s, p: k, y: y2, res: "ret", r: rt, ry: ry, at: at }); if (td) { e.td = 1; touchdown(u); return; } e.d = tackler(s, "ret"); pos = land - ry; turnover(s); state(e); hit(rt, u, e.d, s); if (blockBack(u)) dist = Math.min(10, 100 - pos);
    }
    /* ---------- the four quarters ---------- */
    rotate("M"); rotate("A"); var kick = R() < 0.5 ? "M" : "A", guard = 0; kickoffNext = kick;
    ["M", "A"].forEach(function (s) { var d = D[s], ds = s === kick; put(s, [ds ? d.lb : d.qb, d.rb, d.w1, d.w2, d.te, d.o1, d.o2]); });
    while (!over && guard++ < 900) {
      if (clk <= 0) {
        if (q === 1 || q === 3) { add({ k: "endq" }); q++; clk = 900; continue; }
        if (q === 2) { add({ k: "half" }); q = 3; clk = 900; kickoffNext = O(kick); continue; }
        if (sc.M !== sc.A && !(both && c.po && q > 4 && ph < 2)) { add({ k: "endq" }); break; } // a playoff overtime goes on until both have had the ball
        if (q > 4 && !c.po) { add({ k: "endq" }); break; } // a tie: only one overtime in the regular season
        add({ k: "endq" }); q++; clk = c.po || c.y < 2017 ? 900 : 600; if (q === 5) { kickoffNext = R() < 0.5 ? "M" : "A"; first = O(kickoffNext); had = {}; ph = 0; } continue;
      }
      if (kickoffNext) { var s0 = kickoffNext; kickoffNext = null; kickoff(s0); continue; }
      if (!both && q > 4 && sc.M !== sc.A && had.M && had.A && t !== first) { cut = true; if (tail === undefined) { finish(); break; } R = rng(c.seed + "|last chance|" + tail); both = true; ph = 1; }
      var before = t, wasQ = q, l0 = sc.M + "-" + sc.A; snap();
      if (!both && q > 4 && !over && sc.M !== sc.A && before !== first && (t !== before || kickoffNext)) finish();
    }
    add({ k: "final" }); ev = drives(ev); return { ev: ev, M: sc.M, A: sc.A, ot: q - 4 > 0 ? q - 4 : 0, inj: inj, cut: cut };
  }

  function drives(ev) { // a summary line after every possession
    var o = [], d = null, close = function (c, q) { if (!d) return; var z = (q === d.q ? d.c - c : d.c + (q - d.q > 1 ? 900 : 0) + ((q > 4 ? 900 : 900) - c)); if (d.pl) o.push({ k: "drive", t: d.t, pl: d.pl, y: d.y, top: Math.max(1, Math.min(z, 900)), q: q, c: o.length && o[o.length - 1].q === q ? Math.min(c, o[o.length - 1].c) : c }); d = null; }, play = "r c i x s k punt fg".split(" ");
    ev.forEach(function (e, i) {
      if (play.indexOf(e.k) >= 0) { if (d && d.t !== e.t) close(e.at ? d.lc : e.c, d.lq); if (!d) { d = { t: e.t, c: e.c, q: e.q, pl: 0, y: 0 }; for (var j = i - 1; j >= 0; j--) if (ev[j].n || ev[j].k === "half") { d.c = ev[j].k === "half" ? 900 : ev[j].c; d.q = ev[j].k === "half" ? 3 : ev[j].q; break; } } if ("rcixsk".indexOf(e.k) >= 0) { d.pl++; if ("rcs".indexOf(e.k) >= 0) d.y += e.y; } d.lc = e.c; d.lq = e.q; }
      if (e.k === "ko" || e.k === "half" || e.k === "final" || e.k === "endq" && e.q > 3) close(d ? d.lc : 0, d ? d.lq : 1);
      else if (e.k === "start" || e.k === "sub") { for (var k = i + 1; k < ev.length && (ev[k].k === "sub"); k++); if (d && ev[k] && (ev[k].k === "ko" || play.indexOf(ev[k].k) >= 0 && ev[k].t !== d.t || ev[k].k === "flag" && ev[k].n && ev[k].n.t !== d.t)) close(d.lc, d.lq); }
      else if (e.k === "flag" && d && e.n && e.n.t !== d.t) close(d.lc, d.lq);
      o.push(e);
    }); return o;
  }

  /* ---------- box score, counted from the plays (real games and made-up games alike) ---------- */
  var K = "gs off def stn cmp att pyd ptd int rat ryd rtd rlg rec tgt cyd ctd clg tkl sck tfl dint iyd itd pd ff fum lost fr frt krn kry krt krl prn pry prt fgm fga fgl xpm xpa pn py pl p20 pen peny two pts sk p1d psu psn plg sky r1d rsu rsn c1d csu csn iyl fry sfty fa1 fa2 fa3 fa4 fa5 fm1 fm2 fm3 fm4 fm5 ko kotb prl ptb pblk pyr".split(" "), KI = {};
  K.forEach(function (k, i) { KI[k] = i; });
  function box(ev) {
    var B = { M: {}, A: {} }, on = { M: [], A: [] }, side = {}, TS = { M: { top: 0, fd: 0, pl: 0, yds: 0, td3: 0, at3: 0, to: 0 }, A: { top: 0, fd: 0, pl: 0, yds: 0, td3: 0, at3: 0, to: 0 } }, O = { M: "A", A: "M" }, Q = [], last = null, drives = [], dr = null;
    function g(s, n) { if (!n || n === "?") return []; if (!P[n]) return []; side[n] = s; return B[s][n] || (B[s][n] = K.map(function () { return 0; })); }
    function a(s, n, k, v) { g(s, n)[KI[k]] += v; } function mx(s, n, k, v) { var b = g(s, n); if (v > b[KI[k]]) b[KI[k]] = v; }
    var holder = null, was = null, otl = ev.reduce(function (m, e) { return e.q > 4 ? Math.max(m, e.c) : m; }, 0) > 600 ? 900 : 600, seenO = {}, seenD = {}, qb = {}; TS.M.off = TS.M.def = TS.M.st = TS.A.off = TS.A.def = TS.A.st = 0;
    function worked(e) { return !e.at ? -1 : e.td || e.y >= e.at.dist * (e.at.dn === 1 ? 0.4 : e.at.dn === 2 ? 0.6 : 1) ? 1 : 0; } // the usual definition of a successful play
    function suc(t, n, e, k) { var w = e.k === "i" || e.k === "x" ? (e.at ? 0 : -1) : worked(e); if (w >= 0) { a(t, n, k + "sn", 1); a(t, n, k + "su", w); } }
    ev.forEach(function (e, idx) {
      var t = e.t, u = O[t], isSnap = false, st = false; while (Q.length < e.q) Q.push([0, 0]);
      if (e.n) holder = e.n.t; var used = (last && last.q === e.q ? last.c : e.q > 4 ? otl : 900) - e.c, own = "r c i x s k punt fg".split(" ").indexOf(e.k) >= 0 ? t : e.k === "ko" ? u : was; if (used > 0 && own && e.k !== "drive") TS[own].top += used; was = holder;
      if (e.sc) { var p = [0, 0]; for (var j = 0; j < e.q - 1; j++) { p[0] += Q[j][0]; p[1] += Q[j][1]; } Q[e.q - 1] = [e.sc.M - p[0], e.sc.A - p[1]]; }
      if (e.k === "start") { on[t] = e.on.slice();  }
      if (e.k === "sub") { var z = on[t].indexOf(e.o); if (z >= 0) on[t][z] = e.i; else on[t].push(e.i); }
      if ("ko punt fg xp".split(" ").indexOf(e.k) >= 0 || e.fake) { isSnap = true; st = true; } else if ("r c i x s k two".split(" ").indexOf(e.k) >= 0) isSnap = true;
      if (isSnap && !st && "rcixs".indexOf(e.k) >= 0) { // starters: the first offense, plus a quarterback who only plays defense
        if (!seenO[t]) { seenO[t] = 1; on[t].forEach(function (n) { if (P[n]) g(t, n)[0] = 1; }); } if (!seenD[u]) { seenD[u] = 1; on[u].forEach(function (n) { if (P[n] && has("defOnly", n)) g(u, n)[0] = 1; }); }
        if (!qb[t] && "cixs".indexOf(e.k) >= 0) qb[t] = e.p; }
      if (isSnap && !e.un) { TS[t][st ? "st" : "off"]++; TS[u][st ? "st" : "def"]++; }
      if (isSnap && !e.un) ["M", "A"].forEach(function (s) { on[s].forEach(function (n) { a(s, n, st || e.st ? "stn" : s === t ? "off" : "def", 1); }); });
      if (st && e.p && on[t].indexOf(e.p) < 0) a(t, e.p, "stn", 1); // a kicker nobody wrote in as a substitute was still on the field for the kick
      if (e.fd && (e.k !== "flag" || true)) TS[e.k === "flag" ? (e.n ? e.n.t : u) : t].fd++;
      if ("rcixsk".indexOf(e.k) >= 0) { TS[t].pl++; if (e.at && e.at.dn === 3) { TS[t].at3++; if (e.fd || e.td && e.k !== "x") TS[t].td3++; } }
      switch (e.k) {
        case "r": if (!e.fake) suc(t, e.p, e, "r"); if (e.fd || e.td) a(t, e.p, "r1d", 1); if (e.sf && e.d) a(u, e.d, "sfty", 1); a(t, e.p, "rat", 1); a(t, e.p, "ryd", e.y); mx(t, e.p, "rlg", e.y); if (e.td) { a(t, e.p, "rtd", 1); a(t, e.p, "pts", 6); } if (e.d) { a(u, e.d, "tkl", 1); if (e.y < 0) a(u, e.d, "tfl", 1); } TS[t].yds += e.y; break;
        case "k": a(t, e.p, "rat", 1); a(t, e.p, "ryd", e.y || 0); break;
        case "c": suc(t, e.p, e, "p"); suc(t, e.r, e, "c"); if (e.fd || e.td) { a(t, e.p, "p1d", 1); a(t, e.r, "c1d", 1); } mx(t, e.p, "plg", e.y); a(t, e.p, "att", 1); a(t, e.p, "cmp", 1); a(t, e.p, "pyd", e.y); a(t, e.r, "tgt", 1); a(t, e.r, "rec", 1); a(t, e.r, "cyd", e.y); mx(t, e.r, "clg", e.y); if (e.td) { a(t, e.p, "ptd", 1); a(t, e.r, "ctd", 1); a(t, e.r, "pts", 6); } if (e.d) { a(u, e.d, "tkl", 1); if (e.y < 0) a(u, e.d, "tfl", 1); } TS[t].yds += e.y; break;
        case "i": suc(t, e.p, e, "p"); suc(t, e.r, e, "c"); a(t, e.p, "att", 1); a(t, e.r, "tgt", 1); if (e.d) a(u, e.d, "pd", 1); break;
        case "x": suc(t, e.p, e, "p"); suc(t, e.r, e, "c"); mx(u, e.d, "iyl", e.y || 0); a(t, e.p, "att", 1); a(t, e.p, "int", 1); a(t, e.r, "tgt", 1); a(u, e.d, "dint", 1); a(u, e.d, "pd", 1); a(u, e.d, "iyd", e.y || 0); if (e.td) { a(u, e.d, "itd", 1); a(u, e.d, "pts", 6); } if (e.d2) a(t, e.d2, "tkl", 1); TS[t].to++; break;
        case "s": suc(t, e.p, e, "p"); a(t, e.p, "sky", -e.y); if (e.sf && e.d) a(u, e.d, "sfty", 1); a(t, e.p, "sk", 1); a(u, e.d, "sck", e.d2 ? 0.5 : 1); if (e.d2) a(u, e.d2, "sck", 0.5); TS[t].yds += e.y; if (e.d) a(u, e.d, "tfl", 1); break;
        case "ko": if (e.p) { a(t, e.p, "ko", 1); if (e.res === "tb" || e.res === "kneel") a(t, e.p, "kotb", 1); } if (e.res === "ret") { a(u, e.r, "krn", 1); a(u, e.r, "kry", e.y); mx(u, e.r, "krl", e.y); if (e.td) { a(u, e.r, "krt", 1); a(u, e.r, "pts", 6); } if (e.d) a(t, e.d, "tkl", 1); } break;
        case "punt": if (e.res === "blocked") a(t, e.p, "pblk", 1); if (e.res === "tb") a(t, e.p, "ptb", 1); if (e.res === "ret") { a(t, e.p, "pyr", e.ry); mx(u, e.r, "prl", e.ry); } a(t, e.p, "pn", 1); a(t, e.p, "py", e.y); mx(t, e.p, "pl", e.y); if (e.n && e.n.t === u && e.n.pos <= 20 && e.res !== "tb") a(t, e.p, "p20", 1); if (e.res === "ret") { a(u, e.r, "prn", 1); a(u, e.r, "pry", e.ry); if (e.td) { a(u, e.r, "prt", 1); a(u, e.r, "pts", 6); } if (e.d) a(t, e.d, "tkl", 1); } break;
        case "fg": var bk = Math.max(1, Math.min(5, Math.floor(e.y / 10))); a(t, e.p, "fa" + bk, 1); if (e.good) a(t, e.p, "fm" + bk, 1); a(t, e.p, "fga", 1); if (e.good) { a(t, e.p, "fgm", 1); a(t, e.p, "pts", 3); mx(t, e.p, "fgl", e.y); } break;
        case "xp": a(t, e.p, "xpa", 1); if (e.good) { a(t, e.p, "xpm", 1); a(t, e.p, "pts", 1); } break;
        case "two": if (e.good) { a(t, e.run ? e.p : e.r, "two", 1); a(t, e.run ? e.p : e.r, "pts", 2); } break;
        case "fumble": if (e.d) a(e.lost ? t : u, e.d, "tkl", 1); a(t, e.p, "fum", 1); if (e.ff) a(u, e.ff, "ff", 1); if (e.lost) { a(t, e.p, "lost", 1); a(u, e.r, "fr", 1); if (e.ry) a(u, e.r, "fry", e.ry); TS[t].to++; if (e.td) { a(u, e.r, "frt", 1); a(u, e.r, "pts", 6); } } else a(t, e.r, "fr", 1); break;
        case "flag": a(t, e.p, "pen", 1); a(t, e.p, "peny", e.y); break;
      }
      if (e.k !== "drive") last = e; // drive summaries are written afterwards
    });
    var f = ev[ev.length - 1]; while (Q.length < 4) Q.push([0, 0]); return { M: B.M, A: B.A, q: Q, ts: TS, qb: qb };
  }
  return { m: M, rng: rng, clamp: clamp, play: play, box: box, depth: depth, overall: overall, grp: grp, has: has, K: K, KI: KI, injury: injury, injuries: injuries };
})();
if (typeof module !== "undefined") module.exports = AFL;
