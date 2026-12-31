/* AFL LEAGUE - runs every season from 2012 to today: rosters, injuries, practice squads, trades, scores and playoffs. */
var AFLLeague = (function () {
  "use strict";
  var A = AFL, P = AFL_PLAYERS, T = AFL_ORDER, SEED = AFL_SETTINGS.seed, OTN = AFL_SETTINGS.otherTeamName, TI = {}, grp = A.grp, has = A.has, TN = { S: "49ers", O: OTN };
  T.forEach(function (t, i) { TI[t] = i; });
  var IDS = Object.keys(P), CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef";
  function plus(d, n) { var x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  function lastUpdate(d) { return plus(d, -((dow(d) + 5) % 7)); } // the Tuesday a new week was last added
  function dow(d) { return new Date(d + "T12:00:00Z").getUTCDay(); }
  function gap(a, b) { return Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 864e5); }
  function old(t, y) { var l = AFL_OLD_NAMES[t] || [], i; for (i = 0; i < l.length; i++) if (y <= l[i][0]) return l[i]; return null; }
  function abbr(t, y) { var o = old(t, y); return o ? o[1] : t; }
  function name(t, y) { var o = old(t, y); return o ? o[2] : AFL_TEAMS[t][0]; }
  function nick(t, y) { var n = name(t, y); return n === "Washington Football Team" ? "Washington" : n.split(" ").pop(); }
  function indoor(t, y) { var o = old(t, y); return o ? !!o[3] : !!AFL_TEAMS[t][4]; }
  function conf(t) { return AFL_TEAMS[t][1].slice(0, 3); } function div(t) { return AFL_TEAMS[t][1]; }

  /* ---------- schedules ---------- */
  function schedule(y) { // [{ w, date, a, h }]
    if (y === 2020) return AFL_2020.filter(function (l) { return /^\d/.test(l); }).reduce(function (o, l) { return o.concat(sched20(l)); }, []);
    var src = y, shift = 0, o = []; if (!AFL_SCHEDULES[y]) { src = 2021 + (y - 2021) % 6; }
    AFL_SCHEDULES[src].split("|").forEach(function (wk, i) {
      wk.split(" ").forEach(function (d) { var mo = +d.slice(0, 2), yy = mo < 6 ? src + 1 : src, date = yy + "-" + d.slice(0, 2) + "-" + d.slice(2, 4); for (var k = 4; k < d.length; k += 2) o.push({ w: i + 1, date: date, a: T[CH.indexOf(d[k])], h: T[CH.indexOf(d[k + 1])] }); });
    });
    if (src !== y) { var s0 = o.filter(function (g) { return g.w === 1 && dow(g.date) === 0; })[0].date, lab = y + "-09-01"; while (dow(lab) !== 1) lab = plus(lab, 1); shift = gap(s0, plus(lab, 6)); o.forEach(function (g) { g.date = plus(g.date, shift); }); }
    return o;
  }
  var SF20 = { 1: "09-13", 2: "09-20", 3: "09-27", 4: "10-04", 5: "10-11", 6: "10-18", 7: "10-25", 8: "11-01", 10: "11-12", 11: "11-22", 12: "11-30", 13: "12-06", 14: "12-13", 15: "12-20", 16: "12-24", 17: "01-03" };
  function sched20(l) {
    var c = l.split("|"), w = +c[0], sun = plus("2020-09-13", 7 * (w - 1));
    return c.slice(1).map(function (s) { var m = /^(\w+) (\d+) (\w+) (\d+)/.exec(s), g = { w: w, date: sun, a: m[1], h: m[3], as: +m[2], hs: +m[4], ot: / OT/.test(s) ? 1 : 0, real: true }; if (g.a === "SF" || g.h === "SF") g.date = (SF20[w][0] === "0" && SF20[w][1] === "1" ? "2021-" : "2020-") + SF20[w]; return g; });
  }

  /* ---------- how good everybody is ---------- */
  function ratings(y) { // good years and bad years
    var o = {}, R = A.rng(SEED + "|form|" + y); IDS.forEach(function (n) {
      var f = R.g(0, 2.6), r = P[n].r.map(function (v) { return v ? Math.max(20, Math.min(99, v + f + R.g(0, 1.2))) : v; });
      if (n === "Doogey" && y > 2018) { r[0] -= Math.min(16, 3.2 * (y - 2018)) + Math.min(18, 6 * Math.max(0, y - 2023)); r[1] -= Math.min(9, 1.5 * (y - 2018)); }
      if (n === "Roscoe") { var g = Math.min(11, 2.8 * (y - 2020)); r[2] += g; r[3] += g; } o[n] = r;
    }); return o;
  }
  var strC = {};
  function strength(y) { // points better or worse than an average team
    if (strC[y]) return strC[y]; var R = A.rng(SEED + "|clubs|" + y), o = {}, p = y > 2026 ? strength(y - 1) : null; T.forEach(function (t, i) { o[t] = p ? 0.55 * p[t] + R.g(0, 3) : 0.62 * AFL_REALITY[y][i] + R.g(0, 1.8); }); o.SF = edge(y); return strC[y] = o;
  }
  function edge(y) { return AFL_EDGE[y] !== undefined ? AFL_EDGE[y] : -7 + A.rng(SEED + "|edge|" + y).g(0, 2.4); }
  function otherScore(R, g, st, po) {
    var df = (st[g.h] + (g.neutral ? 0 : 2) - st[g.a]) / 2 + R.g(0, 1.6), pts = function (m) { var s = 0, i, p = A.clamp(0.222 + m * 0.0112, 0.05, 0.5), f = A.clamp(0.155 + m * 0.002, 0.05, 0.25), u; for (i = 0; i < 11; i++) { u = R(); if (u < p) { u = R(); s += u < 0.93 ? 7 : u < 0.965 ? 6 : 8; } else if (u < p + f) s += 3; else if (u > 0.996) s += 2; } return s; };
    g.hs = pts(df); g.as = pts(-df); g.ot = 0; if (g.hs === g.as) { g.ot = 1; if (!po && R() < 0.07) return; var x = R() < 0.68 ? 3 : 6; if (R() < 0.5 + df * 0.02) g.hs += x; else g.as += x; }
  }
  function weather(y, h, date, R) {
    if (indoor(h, y)) return { dome: 1 }; var m = +date.slice(5, 7), cold = "BUF CHI CLE DEN GB NE NYG NYJ PIT PHI KC CIN BAL WSH".split(" ").indexOf(h) >= 0, u = R(), dry = "MIA TB JAX".split(" ").indexOf(h) >= 0;
    if (cold && (m === 12 || m === 1) && u < 0.24) return { snow: 1 }; if (u > 0.87 && (h !== "LAC" && h !== "ARI" || u > 0.97)) return { rain: 1 }; if (u > 0.77 && u <= 0.87 && !dry) return { wind: 1 }; return {};
  }

  /* ---------- standings ---------- */
  function blank() { return { w: 0, l: 0, t: 0, home: [0, 0, 0], road: [0, 0, 0], NFC: [0, 0, 0], AFC: [0, 0, 0], div: [0, 0, 0], pf: 0, pa: 0, dw: 0, dl: 0, cw: 0, cl: 0, sk: "", h2h: {}, g: [] }; }
  function records(games, upto, y) {
    var r = {}; T.forEach(function (t) { r[t] = blank(); });
    games.forEach(function (g) {
      if (g.po || g.hs === undefined || upto && g.date > upto) return; var hw = g.hs > g.as;
      [[g.h, g.a, g.hs, g.as, hw, 1], [g.a, g.h, g.as, g.hs, !hw, 0]].forEach(function (x) {
        var z = r[x[0]], tie = x[2] === x[3], w = x[4] && !tie, i = tie ? 2 : w ? 0 : 1, half = tie ? 0.5 : 0; z[["w", "l", "t"][i]]++; z.pf += x[2]; z.pa += x[3]; z.g.push([x[1], x[2], x[3]]); z[x[5] ? "home" : "road"][i]++; z[conf(x[1])][i]++; if (div(x[0]) === div(x[1])) z.div[i]++;
        if (conf(x[0]) === conf(x[1])) { z.cw += w ? 1 : half; z.cl += w ? 0 : half || 1; if (div(x[0]) === div(x[1])) { z.dw += w ? 1 : half; z.dl += w ? 0 : half || 1; } } z.h2h[x[1]] = (z.h2h[x[1]] || 0) + (tie ? 0 : w ? 1 : -1); var sk = tie ? "T" : w ? "W" : "L"; z.sk = z.sk && z.sk[0] === sk ? sk + (+z.sk.slice(1) + 1) : sk + 1;
      });
    });
    if (y === 2020 && r.MIN.w + r.MIN.l === 16) { r.MIN.w = 9; r.MIN.l = 7; } // as written on the original standings sheet
    return r;
  }
  function pct(z) { var n = z.w + z.l + z.t; return n ? (z.w + z.t / 2) / n : 0; }
  /* ---------- ties, by the NFL's own rules ----------
     Division: head to head, division record, common games, conference record, strength of victory, strength of schedule,
     points rankings in the conference and the league, net points in common games, net points, coin toss.
     Everybody else: the best of each division first, then head to head (a sweep when three or more are tied), conference
     record, common games (at least four), and so on. Whenever somebody drops out it starts over from the top. */
  function wp(l) { var n = 0; l.forEach(function (g) { n += g[1] > g[2] ? 1 : g[1] === g[2] ? 0.5 : 0; }); return l.length ? n / l.length : 0; }
  function combined(l, r) { var w = 0, n = 0; l.forEach(function (t) { w += r[t].w + r[t].t / 2; n += r[t].w + r[t].l + r[t].t; }); return n ? w / n : 0; }
  function ranking(t, ts, r) { var a = 1, b = 1; ts.forEach(function (u) { if (r[u].pf > r[t].pf) a++; if (r[u].pa < r[t].pa) b++; }); return -(a + b); }
  function net(l) { return l.reduce(function (n, g) { return n + g[1] - g[2]; }, 0); }
  function steps(G, r, inDiv) { // each step gives every tied team a number, highest is best. null: the step does not apply
    var vs = function (t, f) { return r[t].g.filter(function (g) { return f(g[0]); }); }, among = function (o) { return G.indexOf(o) >= 0; }, both = null, common = function (t) { both = both || T.filter(function (o) { return G.every(function (u) { return r[u].g.some(function (g) { return g[0] === o; }); }); }); return vs(t, function (o) { return both.indexOf(o) >= 0; }); };
    var c = conf(G[0]), cts = T.filter(function (t) { return conf(t) === c; }), inC = function (t) { return vs(t, function (o) { return conf(o) === c; }); }, enough = function () { return G.every(function (t) { return common(t).length >= 4; }); };
    var h2h = function (t) { return wp(vs(t, among)); }, sov = function (t) { return combined(r[t].g.filter(function (g) { return g[1] > g[2]; }).map(function (g) { return g[0]; }), r); }, sos = function (t) { return combined(r[t].g.map(function (g) { return g[0]; }), r); };
    var end = [sov, sos, function (t) { return ranking(t, cts, r); }, function (t) { return ranking(t, T, r); }];
    if (inDiv) return [h2h, function (t) { return wp(vs(t, function (o) { return div(o) === div(t); })); }, function (t) { return wp(common(t)); }, function (t) { return wp(inC(t)); }].concat(end, [function (t) { return net(common(t)); }, function (t) { return net(r[t].g); }]);
    var sweep = function (t) { var won = 0, lost = 0; G.forEach(function (u) { if (u === t) return; var l = vs(t, function (o) { return o === u; }), p = wp(l); if (l.length && p === 1) won++; if (l.length && p === 0) lost++; }); return won === G.length - 1 ? 1 : lost === G.length - 1 ? -1 : 0; };
    return [G.length > 2 ? sweep : G.every(function (t) { return vs(t, among).length; }) ? h2h : null, function (t) { return wp(inC(t)); }, enough() ? function (t) { return wp(common(t)); } : null].concat(end, [function (t) { return net(inC(t)); }, function (t) { return net(r[t].g); }]);
  }
  function bestOf(G, r, inDiv, stop) { // stop: give up (null) once a step depends on games nobody has played yet
    while (G.length > 1) {
      var st = steps(G, r, inDiv), n = G.length; for (var i = 0; i < st.length && G.length === n; i++) { if (stop && i >= stop - (inDiv ? 0 : 1)) return null; if (!st[i]) continue; var v = G.map(st[i]), m = Math.max.apply(null, v); G = G.filter(function (t, k) { return m - v[k] < 1e-9; }); }
      if (G.length === n) return G.slice().sort(function (a, b) { return toss(a) - toss(b); })[0];
    }
    return G[0];
  }
  function toss(t) { return A.rng(SEED + "|coin toss|" + t)(); }
  function breakTie(G, r, inDiv, stop) { // tied teams, best first
    var o = [], b, left = G.slice(), rank = {};
    if (!inDiv) G.forEach(function (t) { var d = div(t); if (!rank[d]) { rank[d] = breakTie(G.filter(function (u) { return div(u) === d; }), r, true, stop); } });
    while (left.length) {
      var up = inDiv ? left : Object.keys(rank).map(function (d) { return rank[d].filter(function (t) { return left.indexOf(t) >= 0; })[0]; }).filter(Boolean); if (up.length === 1 && !inDiv) b = up[0]; else b = bestOf(up, r, inDiv, stop);
      if (!b) return o; o.push(b); left = left.filter(function (t) { return t !== b; });
    } return o;
  }
  function order(list, r, inDiv, stop) {
    var by = {}; list.forEach(function (t) { var k = pct(r[t]).toFixed(6); (by[k] = by[k] || []).push(t); });
    return [].concat.apply([], Object.keys(by).sort(function (a, b) { return b - a; }).map(function (k) { return breakTie(by[k], r, inDiv, stop); }));
  }
  function seeds(c, r, y) { // conference teams in playoff order
    var ts = T.filter(function (t) { return conf(t) === c; }), D = {}, win = []; ts.forEach(function (t) { (D[div(t)] = D[div(t)] || []).push(t); });
    Object.keys(D).forEach(function (d) { D[d] = order(D[d], r, true); win.push(D[d][0]); }); win = order(win, r); return win.concat(order(ts.filter(function (t) { return win.indexOf(t) < 0; }), r));
  }
  function order1(list, r, inDiv) { // the simpler rules that decided every season through 2025, kept so those playoffs stay as they were played: head to head among the tied teams, division (inside a division), conference, point difference
    var key = {}, sh = function (w, l) { return w + l ? w / (w + l) : 0; };
    list.forEach(function (t) { var z = r[t], same = list.filter(function (u) { return u !== t && Math.abs(pct(r[u]) - pct(z)) < 1e-9; }); key[t] = [pct(z), same.reduce(function (n, u) { return n + (z.h2h[u] || 0); }, 0), inDiv ? sh(z.dw, z.dl) : 0, sh(z.cw, z.cl), z.pf - z.pa]; });
    return list.slice().sort(function (a, b) { for (var i = 0; i < 5; i++) { var d = key[b][i] - key[a][i]; if (Math.abs(d) > 1e-9) return d; } return a < b ? -1 : 1; });
  }
  function seeds1(c, r, y) { // conference teams in playoff order
    var ts = T.filter(function (t) { return conf(t) === c; }), D = {}, win = []; ts.forEach(function (t) { (D[div(t)] = D[div(t)] || []).push(t); });
    Object.keys(D).forEach(function (d) { D[d] = order1(D[d], r, true); win.push(D[d][0]); }); win = order1(win, r); return win.concat(order1(ts.filter(function (t) { return win.indexOf(t) < 0; }), r));
  }
  function spots(y) { return y >= 2020 ? 7 : 6; }
  /* ---------- clinching: who is safe even after losing every game left ----------
     left: games still to play, as { h, a }. Returns { team: "z", "y" or "x" }. */
  function clinched(r, left, y) {
    var out = {}, by = {}, W = spots(y) - 4; T.forEach(function (t) { by[t] = []; }); left.forEach(function (g) { by[g.h].push(g); by[g.a].push(g); });
    var now = function (t) { return 2 * r[t].w + r[t].t; }, top = function (t) { return now(t) + 2 * by[t].length; }, sh = function (w, l) { return w + l ? w / (w + l) : 0; };
    /* t loses out and everybody in G wins out, so they all finish level: how many are ahead of t? Steps that need everybody's games count against him until the season is over */
    function above(t, G, inDiv) {
      var q = r; if (left.length) { q = {}; Object.keys(r).forEach(function (u) { q[u] = r[u]; }); [t].concat(G).forEach(function (u) { var z = r[u], o = { w: z.w, l: z.l, t: z.t, pf: z.pf, pa: z.pa, g: z.g.slice() }; by[u].forEach(function (g) { var v = g.h === u ? g.a : g.h, won = u !== t; o[won ? "w" : "l"]++; o.g.push([v, won ? 1 : 0, won ? 0 : 1]); }); q[u] = o; }); }
      var l = breakTie([t].concat(G), q, inDiv, left.length ? 4 : 0).indexOf(t); return l < 0 ? G.length : l;
    }
    function first(t, G, inDiv) { return !above(t, G, inDiv); }
    function low(u, t) { return now(u) + 2 * by[u].filter(function (g) { return g.h === t || g.a === t; }).length; } // the least he can finish with if t loses out
    function pickOne(G) { var o = [[]]; ds0(G).forEach(function (d) { o = [].concat.apply([], o.map(function (x) { return G.filter(function (u) { return div(u) === d; }).map(function (u) { return x.concat([u]); }); })); }); return o; }
    function ds0(l) { return l.map(div).filter(function (d, i, a) { return a.indexOf(d) === i; }); }
    function subsets(t, l, f) { var lo = now(t); for (var m = 1; m < 1 << l.length; m++) { var G = l.filter(function (x, i) { return m & (1 << i); }); if (l.some(function (u) { return G.indexOf(u) < 0 && low(u, t) >= lo; }) || G.some(function (u) { return by[u].some(function (g) { return G.indexOf(g.h === u ? g.a : g.h) >= 0; }); })) continue; if (!f(G)) return false; } return true; }
    function canAll(A, need) { // can every team in A get to this many half wins? A game between two of them has two half wins to share
      var want = A.map(function (u) { return Math.max(0, need - now(u)); }), gs = []; A.forEach(function (u, i) { by[u].forEach(function (g) { var j = A.indexOf(g.h === u ? g.a : g.h); if (j < 0) want[i] -= 2; else if (i < j) gs.push([i, j]); }); });
      var un = []; gs.forEach(function (g) { un.push([g[0], g[1]], [g[0], g[1]]); }); var own = un.map(function () { return -1; });
      function give(i, seenU) { for (var k = 0; k < un.length; k++) { if (seenU[k] || un[k].indexOf(i) < 0) continue; seenU[k] = 1; if (own[k] < 0 || own[k] !== i && give(own[k], seenU)) { own[k] = i; return true; } } return false; }
      return want.every(function (w, i) { for (; w > 0; w--) if (!give(i, {})) return false; return true; });
    }
    ["NFC", "AFC"].forEach(function (c) {
      var ts = T.filter(function (t) { return conf(t) === c; }), ds = ts.map(div).filter(function (d, i, a) { return a.indexOf(d) === i; });
      ts.forEach(function (t) {
        var lo = now(t), rest = ts.filter(function (u) { return u !== t; }), over = rest.filter(function (u) { return top(u) > lo; }), tie = rest.filter(function (u) { return top(u) === lo; }), mine = function (u) { return div(u) === div(t); };
        var y1 = !over.some(mine) && subsets(t, tie.filter(mine), function (G) { return first(t, G, true); });
        if (y1) { out[t] = "y"; if (!over.length && tie.length < 11 && subsets(t, tie.filter(function (u) { return !mine(u); }), function (G) { return pickOne(G).every(function (X) { return first(t, X, false); }); })) out[t] = "z"; return; }
        // out of the playoffs when enough teams that do not win their division can finish ahead of him
        var md = ds.indexOf(div(t)), groups = ds.map(function (d) { return over.filter(function (u) { return div(u) === d; }); });
        function level(X, V) { return V.length ? X.length : X.length ? above(t, X, false) : 0; } // V: somebody ahead who might be level instead, which could change the tie
        function out1(A, G) { // A finish ahead, G finish level
          var n = 0, sets = [[]], mate = false; ds.forEach(function (d, i) {
            var a = A.filter(function (u) { return div(u) === d; }).length, g = G.filter(function (u) { return div(u) === d; }); n += Math.max(0, a - 1);
            if (a) { if (i === md) mate = true; sets = sets.map(function (x) { return x.concat(g); }); } else if (g.length) { if (i === md) { if (first(t, g, true)) return; mate = true; }
              sets = [].concat.apply([], sets.map(function (x) { return (g.some(function (u) { return by[u].length; }) ? g : order(g, r, true).slice(0, 1)).map(function (u) { return x.concat(g.filter(function (v) { return v !== u; })); }); })); } });
          return mate && n + G.length >= W && sets.some(function (X) { return n >= W || n + level(X, A.filter(function (u) { return low(u, t) <= lo; })) >= W; }) && canAll(A.concat(G), lo);
        }
        function go(i, A, G) { // every way the others could finish ahead, a few at a time
          if (i === ds.length) return out1(A, G); var l = groups[i];
          for (var m = 0; m < 1 << l.length; m++) { var a = l.filter(function (x, k) { return m & (1 << k); }); if (!l.some(function (u) { return a.indexOf(u) < 0 && low(u, t) > lo; }) && go(i + 1, A.concat(a), G)) return true; } return false;
        }
        if (over.length > 9) return; if (!tie.some(function (u) { return low(u, t) >= lo; }) && go(0, [], [])) return; // nobody clinches with that many still able to pass him
        if (tie.length < 9 && subsets(t, tie, function (G) { return !go(0, [], G); })) out[t] = "x";
      });
    }); return out;
  }

  /* ---------- rosters ---------- */
  function lim(S, y) { // 23 men plus 10 on the practice squad, fewer in the early years when there were not enough players
    var n = IDS.filter(function (i) { return alive(i, y) && !(P[i].joined && P[i].first === y); }).length, N = Math.min(33, Math.floor(0.93 * n / 2)), ps = Math.max(0, Math.min(10, Math.round((N - 12) * 0.48))); return { act: Math.min(23, N - ps), ps: ps };
  }
  function alive(n, y) { return P[n].first <= y && !(P[n].last < y); }
  function team(S, tm, st) { return IDS.filter(function (n) { var r = S.ros[n]; return r && r.tm === tm && (!st || r.st === st); }); }
  function free(S) { return IDS.filter(function (n) { return S.ros[n] && S.ros[n].tm === "F" && !S.ros[n].inj && !S.ros[n].act; }); } // men on another club's active roster are not available
  function unsigned(S) { return free(S).filter(function (n) { return !S.ros[n].club; }); } // only these can join a practice squad: a man on another practice squad has to be signed to the active roster
  function core(tm, n) { return AFL_TAGS.core[tm] && AFL_TAGS.core[tm].indexOf(n) >= 0 || tm === "S" && ["Bruno", "Boopsy", "Templeton", "Scratch", "Oswald"].indexOf(n) >= 0; }
  function val(S, n) { var g = grp(n), r = S.R[n]; if (n === "Huckle") return 88; return g === "K" || g === "P" ? r[0] : A.overall(n, r) + (has("teamsOnly", n) ? 26 : 0) + Math.max(0, r[4] - 80) * 0.5 + Math.max(0, r[5] - 85) * 0.5; }
  function list(l) { return l.slice(0, -1).join(", ") + (l.length > 1 ? " and " : "") + l[l.length - 1]; }
  function note(S, d, type, text, who, tm) { var t = { date: d, type: type, text: text, who: who }; if (tm) t.tm = TN[tm]; S.cur.txns.push(t); }
  function move(S, n, tm, st, club) { var r = S.ros[n]; r.tm = tm; r.st = tm === "F" ? "" : st; r.club = club || null; r.act = false; if (tm === "F") { r.st = ""; } }
  function from(S, n) { var c = S.ros[n].club; return c ? " from the " + nick(c, S.cur.y) + " practice squad" : ""; }
  function sign(S, n, tm, st, d, why) {
    var r = S.ros[n], c = r.club; if (c && (st === "P" || r.act)) { note(S, d, "cut", nick(c, S.cur.y) + " released " + n + (r.act ? "." : " from the practice squad."), [n]); r.club = c = null; }
    var f = from(S, n); move(S, n, tm, st); note(S, d, "sign", TN[tm] + " signed " + n + f + (st === "P" ? " to the practice squad" : c ? " to the active roster" : "") + (why || "") + ".", [n]);
  }
  function cut(S, n, d) { var tm = S.ros[n].tm, st = S.ros[n].st; move(S, n, "F"); note(S, d, "cut", TN[tm] + " released " + n + (st === "P" ? " from the practice squad" : "") + ".", [n]); }
  var MIN = { QB: 1, RB: 2, WR: 3, TE: 2, OL: 3, K: 1, P: 1 };
  function least(g, tm, y) { return MIN[g] + (g === "QB" ? (tm === "S" ? 1 : 0) + (y >= 2016 ? 1 : 0) : 0); } // a backup quarterback too, once there are enough of them
  function well(S, n) { return !S.ros[n].inj; }
  function room(S, tm, d, keep) { // make space on the active roster
    var L = S.lim; while (team(S, tm, "A").length > L.act) {
      var c = team(S, tm, "A").filter(function (n) { return (keep || []).indexOf(n) < 0 && !core(tm, n) && !S.ros[n].inj; }), k = c.filter(function (n) { var g = grp(n); return team(S, tm, "A").filter(function (m) { return grp(m) === g && well(S, m) && !has("teamsOnly", m); }).length > least(g, tm, S.cur.y); });
      if (!k.length && S.cur.y < 2018) return; if (!k.length) { k = c.filter(function (n) { return !(keep || []).some(function (m) { return grp(m) === grp(n); }); }); if (!k.length) k = c; } if (!k.length) return; var w = k.sort(function (a, b) { return val(S, a) - val(S, b) || (a < b ? -1 : 1); })[0];
      if (team(S, tm, "P").length < L.ps) { move(S, w, tm, "P"); note(S, d, "cut", TN[tm] + " moved " + w + " to the practice squad.", [w]); } else cut(S, w, d);
    }
  }
  function need(S, tm, d) { // sign or call up players where a position is short
    Object.keys(MIN).forEach(function (g) {
      var min = least(g, tm, S.cur.y), guard = 0; if (g === "K" && team(S, tm, "A").filter(function (n) { return has("dual", n) && well(S, n); }).length && team(S, tm, "A").filter(function (n) { return grp(n) === "P" && well(S, n); }).length > 1) return; if (S.cur.y < 2016 && (g === "RB" || g === "QB")) min = Math.min(min, g === "QB" && tm === "S" && team(S, "S", "A").filter(function (n) { return grp(n) === "QB"; }).length < 3 && !free(S).some(function (n) { return grp(n) === "QB"; }) ? 1 : g === "QB" && tm === "S" ? 2 : 1);
      while (team(S, tm, "A").filter(function (n) { return grp(n) === g && well(S, n) && !has("teamsOnly", n); }).length < min && guard++ < 4) {
        var by = function (a, b) { return val(S, b) - val(S, a) || (a < b ? -1 : 1); }, c = team(S, tm, "P").filter(function (n) { return grp(n) === g && well(S, n); }).sort(by), n = c[0], f = free(S).filter(function (m) { return grp(m) === g; }).sort(by);
        if (g === "K" && !f.length) f = free(S).filter(function (m) { return grp(m) === "P"; }); if (g === "P" && !f.length) f = free(S).filter(function (m) { return grp(m) === "K"; });
        if ((g === "P") && f.indexOf("Bee Bear") >= 0) f = ["Bee Bear"]; if (g === "K" && S.cur.y >= 2018 && f.indexOf("Eduardo") >= 0 && f[0] !== "Doogey") f = ["Eduardo"];
        if (n) { move(S, n, tm, "A"); note(S, d, "sign", TN[tm] + " promoted " + n + " from the practice squad.", [n]); } else if (f[0]) { n = f[0]; var hurt = team(S, tm).filter(function (m) { return grp(m) === g && S.ros[m].inj; })[0]; sign(S, n, tm, "A", d, hurt && (g === "K" || g === "P") ? " while " + hurt + " is hurt" : ""); if (g === "K" || g === "P") { S.ros[n].fill = hurt || null; if (grp(n) !== g) return; } } else { // nobody is available, so take one off the other team's practice squad, or its spare
          var ot = tm === "S" ? "O" : "S", sp = team(S, ot, "P").filter(function (m) { return grp(m) === g && well(S, m); }).sort(by); var none = !team(S, tm, "A").some(function (m) { return grp(m) === g && well(S, m); }); if (!sp.length && (g === "QB" || none)) { sp = team(S, ot, "A").filter(function (m) { return grp(m) === g && well(S, m) && !core(ot, m); }).sort(by); if (sp.length && team(S, ot, "A").filter(function (m) { return grp(m) === g && well(S, m); }).length <= (ot === "S" ? 2 : 1)) sp = []; }
          if (g === "QB" && team(S, tm, "A").filter(function (m) { return grp(m) === g && well(S, m); }).length >= (tm === "S" ? 2 : 1)) return; if (!sp.length || g !== "QB" && g !== "K" && g !== "P" && !none) return; n = sp[0]; var fp = S.ros[n].st === "P"; move(S, n, tm, "A"); if (fp) note(S, d, "sign", TN[tm] + " signed " + n + " from the " + TN[ot] + " practice squad to the active roster.", [n]); else note(S, d, "trade", TN[tm] + " got " + n + " from the " + (ot === "S" ? "49ers" : OTN) + " in a trade.", [n]); }
        room(S, tm, d, [n]);
      }
    });
  }
  function balance(S, tm, d, quiet) { // cut down to the final roster before the season
    var L = S.lim, a = team(S, tm).filter(function (n) { return S.ros[n].st !== "IR"; }), pick = [], by = function (x, y) { return val(S, y) - val(S, x) || (x < y ? -1 : 1); }, cnt = {}, MAX = { QB: tm === "S" ? 3 : 2, RB: 5, WR: 6, TE: 4, OL: 6, K: 1, P: 1 };
    a.sort(by); Object.keys(MIN).forEach(function (g) { cnt[g] = 0; a.filter(function (n) { return grp(n) === g; }).slice(0, least(g, tm, S.cur.y)).forEach(function (n) { pick.push(n); cnt[g]++; }); });
    a.filter(function (n) { return core(tm, n) && pick.indexOf(n) < 0 && grp(n) !== "K" && grp(n) !== "P"; }).forEach(function (n) { pick.push(n); cnt[grp(n)]++; });
    a.forEach(function (n) { var g = grp(n); if (pick.indexOf(n) < 0 && pick.length < L.act && cnt[g] < MAX[g]) { pick.push(n); cnt[g]++; } });
    var rest = a.filter(function (n) { return pick.indexOf(n) < 0; }), ps = rest.filter(function (n) { return grp(n) !== "K" && grp(n) !== "P"; }).slice(0, L.ps), out = rest.filter(function (n) { return ps.indexOf(n) < 0; });
    pick.forEach(function (n) { S.ros[n].st = "A"; }); ps.forEach(function (n) { S.ros[n].st = "P"; });
    out.forEach(function (n) { if (quiet) move(S, n, "F"); else cut(S, n, d); });
    var f = free(S).filter(function (n) { return grp(n) !== "K" && grp(n) !== "P"; }).sort(by), g;
    while (team(S, tm, "A").length < L.act && f.length) { g = f.shift(); if (quiet) move(S, g, tm, "A"); else sign(S, g, tm, "A", d); }
    while (team(S, tm, "P").length < L.ps && f.length) { g = f.splice(Math.floor(S.r() * f.length), 1)[0]; if (quiet) move(S, g, tm, "P"); else sign(S, g, tm, "P", d); }
    if (!quiet) { var pn = team(S, tm, "P"); if (pn.length) note(S, plus(d, 1), "ps", TN[tm] + " practice squad: " + pn.join(", ") + ".", pn); }
  }
  /* put everybody where the original sheets say they were */
  function force(S, d, spec, quiet) { // spec: id -> [team, status]
    IDS.forEach(function (n) {
      var r = S.ros[n], s = spec[n]; if (!r) return; if (!s) s = ["F", ""]; if (r.tm === s[0] && r.st === s[1]) return; var a = r.tm, b = r.st, t = TN[s[0]];
      if (s[0] === "F") { if (quiet) move(S, n, "F"); else cut(S, n, d); return; }
      if (quiet) { move(S, n, s[0], s[1]); return; }
      if (a === s[0]) { move(S, n, s[0], s[1]); if (s[1] === "IR") note(S, d, "ir", t + " put " + n + " on injured reserve.", [n]); else if (b === "IR") note(S, d, "ir", t + " activated " + n + " from injured reserve.", [n]); else note(S, d, s[1] === "A" ? "sign" : "cut", t + (s[1] === "A" ? " promoted " + n + " from the practice squad." : " moved " + n + " to the practice squad."), [n]); return; }
      if (a !== "F" && /-0[3-8]-/.test(d)) { move(S, n, s[0], s[1]); var od = P[n].first === S.cur.y ? plus(S.cur.y + "-05-12", Math.floor(S.r() * 90)) : plus(S.cur.y + "-03-14", Math.floor(S.r() * S.r() * 120)); if (P[n].first < S.cur.y && S.r() < 0.72) note(S, od, "sign", t + " signed " + n + " away from the " + (a === "S" ? "49ers" : OTN) + ".", [n]); else note(S, od, "trade", t + " got " + n + " from the " + (a === "S" ? "49ers" : OTN) + " in a trade.", [n]); return; }
      if (a !== "F") { note(S, d, "cut", TN[a] + " released " + n + ".", [n]); move(S, n, "F"); } sign(S, n, s[0], s[1], d);
    });
  }
  var R18 = { S: "Ruff|Huckle|Poo Poo Panda|Piddles|Toots|Pedro|Kanga|Bubbles|Leo|White Doggey|Easter Bunny|Boing|Epimenio|Ponzoe|Nico|Fuzz Bear|Elephant|Milky|Janchi|Doogey", O: "Boots|Carmel|Cloudy|Little Bear|Tommy|Hoot|Maynard|Silly Monkey|Bruno|Beep Bear|Husky|Lob Ster|Puffson|Mr. Dog|Stinky|Sniffles|Bee Bear|Hamster" },
    R19 = { S: "Janchi|Poo Poo Panda|Doogey|Ruff|Huckle|Bubbles|Boing|Toots|Scratch|Piddles|Pedro|Elephant|Nico|Buttons|Fuzz Bear|Epimenio|Leo|Lambey|White Doggey|Flopsy|Kanga|Easter Bunny|Milky", O: "Carmel|Hamster|Eduardo|Mad Bear|Nounours Bear|Boots|Bruno|Silly Monkey|Hoot|Cloudy|Little Bear|Tommy|Puffson|Mr. Dog|Maynard|Lob Ster|Husky|Bradley|Bunny Hop|Asterix|Otto|Beep Bear|Boopsy|Stinky", SP: "Ponzoe|Yellow Doggey|Wilbur", OP: "Bear|Nibbles|Sally" };
  function opening(S, d, X) { // the real opening rosters, with the rest of the league filling the practice squads
    var sp = {}, k; for (k in X) X[k].split("|").forEach(function (n) { sp[n] = [k[0], k[1] || "A"]; }); var L = S.lim;
    ["S", "O"].forEach(function (tm) { var l = IDS.filter(function (n) { return sp[n] && sp[n][0] === tm && sp[n][1] === "A"; }); while (l.length > L.act) { var w = l.filter(function (n) { return !core(tm, n); }).sort(function (a, b) { return val(S, a) - val(S, b); }).filter(function (n) { return "KP".indexOf(P[n].pos) < 0; })[0]; sp[w] = [tm, "P"]; l.splice(l.indexOf(w), 1); } });
    IDS.filter(function (n) { return S.ros[n] && !sp[n] && "KP".indexOf(P[n].pos) < 0; }).sort(function (a, b) { return val(S, b) - val(S, a); }).forEach(function (n) {
      var t = S.ros[n].tm, c = function (x, s) { return Object.keys(sp).filter(function (m) { return sp[m][0] === x && sp[m][1] === s; }).length; }; (t === "O" ? ["O", "S"] : ["S", "O"]).some(function (x) { if (c(x, "A") < L.act) { sp[n] = [x, "A"]; return true; } if (c(x, "P") < L.ps) { sp[n] = [x, "P"]; return true; } return false; });
    });
    force(S, d, sp);
  }
  /* ---------- the offseason, in three parts ---------- */
  function spring(S, y) {
    var c = S.cur, d = y + "-03-1" + (3 + Math.floor(S.r() * 5));
    IDS.forEach(function (n) { if (S.ros[n] && !alive(n, y)) { note(S, y + "-03-0" + (2 + Math.floor(S.r() * 6)), "gone", n === "Elephant" ? "Elephant retired because of his eye injury." : P[n].last === 2016 && /Knot|Otto/.test(n) ? n + " disappeared. Nobody has seen him since." : n + " retired.", [n]); delete S.ros[n]; } });
    IDS.forEach(function (n) { var r = S.ros[n]; if (!r) return; if (r.inj) { r.inj = null; } if (r.st === "IR") r.st = "A"; r.fill = null; });
    if (y >= 2018 && y <= 2020) return; // those rosters are known
    var gone = {}, k = 1 + Math.floor(S.r() * 3), i, mv = function (tm) { return team(S, tm).filter(function (n) { return !core(tm, n) && "KP".indexOf(P[n].pos) < 0 && !(y === 2017 && n === "Tommy"); }); };
    for (i = 0; i < k; i++) { // free agents change teams, or there is a trade
      var a = mv("S").filter(function (n) { return !gone[n]; }), b = mv("O").filter(function (n) { return !gone[n]; }); if (!a.length || !b.length) break; var x = S.r.pick(a), z = b.filter(function (n) { return grp(n) === grp(x) || S.r() < 0.15; }), w = z.length ? S.r.pick(z) : null, dd = plus(d, Math.floor(S.r() * 9)); if (w && (grp(x) === "QB") !== (grp(w) === "QB") || !w && grp(x) === "QB") continue; // quarterbacks are only traded for quarterbacks
      gone[x] = 1; if (w) { gone[w] = 1; trade(S, x, w, dd); } else sign2(S, x, "O", dd);
    }
    if (y === 2017 && S.ros.Tommy.tm === "S") sign2(S, "Tommy", "O", d);
    IDS.forEach(function (n) { if (S.ros[n] && S.ros[n].tm === "F") { S.ros[n].club = null; S.ros[n].act = false; } });
  }
  function sign2(S, n, tm, d) { move(S, n, tm, "A"); note(S, d, "sign", TN[tm] + " signed " + n + " in free agency.", [n]); }
  function trade(S, x, w, d) { var a = S.ros[x].tm, sx = S.ros[x].st, sw = S.ros[w].st; move(S, x, a === "S" ? "O" : "S", sw); move(S, w, a, sx); note(S, d, "trade", "Trade: 49ers sent " + (a === "S" ? x : w) + " to the " + OTN + " for " + (a === "S" ? w : x) + ".", [x, w]); }
  function rookies(S, y) {
    IDS.filter(function (n) { return P[n].first === y && !P[n].joined; }).forEach(function (n) {
      var tm = P[n].side, d = y + "-0" + (S.r() < 0.6 ? "4-2" + (5 + Math.floor(S.r() * 5)) : "5-0" + (1 + Math.floor(S.r() * 8))); S.ros[n] = { tm: "F", st: "" };
      if (tm === "F" && "KP".indexOf(P[n].pos) < 0) tm = team(S, "S").length <= team(S, "O").length ? "S" : "O"; if (tm === "F" || y === 2020 && !AFL_STATUS_2020[n]) return;
      move(S, n, tm, "A"); note(S, d, "sign", TN[tm] + " signed rookie " + n + ".", [n]);
    });
  }
  function arrive(S, from, to) { // somebody new signs in the middle of the season, between these two days
    IDS.forEach(function (n) {
      var J = P[n].joined, tm = P[n].side; if (!J || S.ros[n] || J < from || J > to) return; S.ros[n] = { tm: "F", st: "" }; if (tm === "F") { note(S, J, "sign", "Newcomer " + n + " joined the league" + (P[n].from ? " from " + P[n].from : "") + " as a free agent.", [n]); return; } // any team can sign him
      move(S, n, tm, "A"); note(S, J, "sign", TN[tm] + " signed rookie " + n + (P[n].from ? " from " + P[n].from : "") + ".", [n]); room(S, tm, J, [n]); jerseys(S, J);
    });
  }
  function camp(S, y) {
    var d = y + "-08-31"; S.lim = lim(S, y);
    if (y === 2018) { opening(S, d, R18); return; } if (y === 2019) { opening(S, d, R19); return; } if (y === 2020) { force(S, d, status20(1)); return; }
    var k = team(S, "S").filter(function (n) { return P[n].pos === "K"; }); if (!k.length) { var f = free(S).filter(function (n) { return P[n].pos === "K"; }).sort(function (a, b) { return val(S, b) - val(S, a); }); if (f[0]) sign(S, f[0], "S", "A", plus(d, -20)); }
    ["O", "S"].forEach(function (tm) { balance(S, tm, d); need(S, tm, plus(d, 1)); });
  }
  function status20(w) {
    var i = w < 9 ? w - 1 : w === 9 ? 7 : w - 2, o = {}; if (i > 15) i = 15; Object.keys(AFL_STATUS_2020).forEach(function (n) { var x = AFL_STATUS_2020[n], s = x[1].split(" "), v = s[i], j; if (v === "NR") return; if (v === "P" && (s[i - 1] === "PS" || s[i - 1] === undefined || true) && s.indexOf("PS") >= 0) { for (j = i; j < 16 && s[j] !== "PS"; j++); for (var k = i; k >= 0 && s[k] !== "PS"; k--); if (k >= 0 && j < 16) { o[n] = [x[0], "P"]; return; } } o[n] = [x[0], v === "PS" ? "P" : v === "IR" ? "IR" : "A"]; }); return o;
  }
  /* ---------- jersey numbers. These use their own dice, so they never change a game ---------- */
  var RANGE = { QB: [[1, 19]], K: [[1, 19]], P: [[1, 19]], RB: [[20, 49]], WR: [[10, 19], [80, 89]], TE: [[40, 49], [80, 89]], OL: [[50, 79]] }; // the same every season
  function legal(n, k) { return RANGE[grp(n)].some(function (z) { return k >= z[0] && k <= z[1]; }); }
  function pickNumber(R, n, y, used, old) {
    var g = grp(n), l = [], rg = RANGE[g], i, k; rg.forEach(function (z) { for (k = z[0]; k <= z[1]; k++) if (!used[k] && k !== old) l.push(k); }); if (!l.length) for (i = 1; i < 100; i++) if (!used[i]) l.push(i); return R.pick(l);
  }
  function early(n) { // some players wore another number before the one on the original rosters: [first number, the year he switched]
    var home = AFL_NUMBERS[2019][n] || AFL_NUMBERS[2020][n]; if (!home || P[n].first > 2016) return null; var R = A.rng(SEED + "|first jersey|" + n); if (R() > (core("S", n) || core("O", n) ? 0.12 : 0.3)) return null;
    return [pickNumber(R, n, 2012, {}, home), P[n].first + 1 + Math.floor(R() * (2018 - P[n].first)), home];
  }
  function jerseys(S, d, summer) { // summer: the one time a year players may switch
    var c = S.cur, y = c.y, known = AFL_NUMBERS[y] || {}, log = c.nums = c.nums || {};
    ["S", "O"].forEach(function (tm) {
      var l = team(S, tm), used = {}, was = {}; l.forEach(function (n) { var r = S.ros[n]; if (!r.num) { var e0 = y < 2019 && early(n); r.num = e0 ? e0[0] : AFL_NUMBERS[2019][n] || P[n].num; } was[n] = r.nt === tm ? r.num : 0; });
      // the original rosters first, then everybody already here, stars before the rest, then the newcomers
      var rank = function (n) { return (known[n] ? 0 : was[n] ? 2 : 4) + (core(tm, n) ? 0 : 1); }; l.sort(function (a, b) { return rank(a) - rank(b) || P[a].first - P[b].first || (a < b ? -1 : 1); });
      l.forEach(function (n) { if (known[n] && !used[known[n]]) { S.ros[n].num = known[n]; used[known[n]] = n; } });
      l.forEach(function (n) {
        var r = S.ros[n], R = A.rng(SEED + "|jersey|" + y + "|" + tm + "|" + n + "|" + d); if (used[r.num] === n) return;
        var sw = summer && was[n] && !known[n] && !known.Ruff && !(y < 2019 && (AFL_NUMBERS[2019][n] || AFL_NUMBERS[2020][n])) && R() < (core(tm, n) ? 0.02 : 0.07), old = r.num, e1 = summer && y < 2019 && early(n); if (e1 && e1[1] <= y && r.num !== e1[2] && !l.some(function (m) { return m !== n && (S.ros[m].num === e1[2]); })) r.num = e1[2]; if (sw) { l.forEach(function (m) { if (m !== n && was[m] && !used[was[m]]) used[was[m]] = m; }); r.num = pickNumber(R, n, y, used, old); }
        if (used[r.num] && used[r.num] !== n) { l.forEach(function (m) { if (m !== n && was[m] && !used[was[m]]) used[was[m]] = m; }); r.num = pickNumber(R, n, y, used, 0); } used[r.num] = n;
      });
      l.forEach(function (n) { var r = S.ros[n]; if (was[n] && was[n] !== r.num) note(S, d, "num", n + " switched from No. " + was[n] + " to No. " + r.num + ".", [n], tm); r.nt = tm; var o = log[n] = log[n] || []; var h = o.filter(function (z) { return z[0] === tm && z[1] === r.num; })[0]; if (!h) o.push(h = [tm, r.num, 0]); if (r.st !== "P") h[2] = 1; }); // the last number: 1 once he is more than a practice squad player
    });
    var give = function (n, club, act) { // a number on one of the other teams
      var r = S.ros[n], o = log[n] = log[n] || [], h = o.filter(function (z) { return z[0] === club; })[0], used = {}, R, own;
      if (!h) { IDS.forEach(function (m) { (log[m] || []).forEach(function (z) { if (m !== n && z[0] === club) used[z[1]] = 1; }); }); R = A.rng(SEED + "|club jersey|" + y + "|" + club + "|" + n); own = r.num || P[n].num; h = [club, R() < 0.4 && !used[own] && legal(n, own) ? own : pickNumber(R, n, y, used, own), 0]; o.push(h); }
      if (act) h[2] = 1; return h[1];
    };
    (S.brief || []).forEach(function (z) { give(z[0], z[1], true); }); S.brief = []; // signed and released in the same week
    IDS.forEach(function (n) { var r = S.ros[n]; if (r) r.cnum = r.tm === "F" && r.club ? give(n, r.club, r.act) : null; });
  }
  /* ---------- the week before a game ---------- */
  function hurtNow(S, inj, d, cap) { // injuries from the last game
    inj.forEach(function (h) { var r = S.ros[h.id], tm = h.t === "M" ? "S" : "O"; if (!r || r.tm !== tm) return; var w = h.w, what = h.what; if (cap !== undefined && w > cap) { if (cap < 1) return; var o = A.injury(S.r, h.id, cap); w = o.w; what = o.what; } r.inj = { what: what, w: w + 1, from: d }; });
  }
  function week(S, w, d, playing, eve) { // d: the Tuesday
    var y = S.cur.y, L = S.lim, R = S.r, elev = { S: [], O: [] };
    IDS.forEach(function (n) { var r = S.ros[n]; if (r && r.inj && --r.inj.w <= 0) { var was = r.inj; r.inj = null; if (r.st === "IR" && r.tm !== "F") { r.st = "A"; note(S, d, "ir", TN[r.tm] + " activated " + n + " from injured reserve.", [n]); room(S, r.tm, d, [n]); } } });
    if (y === 2020) { force(S, d, status20(w)); return elev; }
    ["S", "O"].forEach(function (tm) {
      team(S, tm).forEach(function (n) { var r = S.ros[n], i = r.inj; if (i && !i.said) { i.said = 1; var ir = i.w >= 5 && r.st === "A"; if (ir) { r.st = "IR"; i.w = Math.max(i.w, y < 2020 ? 8 : 4); } note(S, d, "inj", n + " (" + i.what + ") " + (i.w > 17 ? "is out for the season" : i.w >= 5 ? "is out about " + i.w + " weeks" : i.w === 1 ? "is out this week" : "is out " + i.w + " weeks") + (ir ? ". " + TN[tm] + " put him on injured reserve." : "."), [n], tm); } });
      if (has("fragile", tm === "O" ? "Cloudy" : "") && S.ros.Cloudy && S.ros.Cloudy.tm === tm && !S.ros.Cloudy.inj && R() < 0.045 && !S.cap) { var ch = A.injury(R, "Cloudy", 4); S.ros.Cloudy.inj = { what: ch.what, w: ch.w, said: 1 }; note(S, d, "inj", "Cloudy (" + S.ros.Cloudy.inj.what + ") is out.", ["Cloudy"], tm); }
      // the regular kicker is back
      ["K", "P"].forEach(function (p) { var l = team(S, tm, "A").filter(function (n) { return grp(n) === p && well(S, n); }); if (l.length > 1 || l.length === 1 && team(S, tm, "A").some(function (n) { return S.ros[n].fill && well(S, S.ros[n].fill) && S.ros[S.ros[n].fill].tm === tm; })) { var x = team(S, tm, "A").filter(function (n) { return "KP".indexOf(P[n].pos) >= 0 && S.ros[n].fill !== undefined && S.ros[n].fill && S.ros[S.ros[n].fill] && well(S, S.ros[n].fill); })[0]; if (x) { S.ros[x].fill = null; cut(S, x, d); } } });
      // a struggling kicker loses his job
      if (tm === "S" && y > 2020 && S.ros.Doogey && S.ros.Doogey.tm === "S" && w > 4) { var fg = [0, 0]; S.cur.games.filter(function (g) { return g.box && g.box.M.Doogey && g.date < d; }).slice(-5).forEach(function (g) { fg[0] += g.box.M.Doogey[A.KI.fgm]; fg[1] += g.box.M.Doogey[A.KI.fga]; }); if (fg[1] >= 5 && fg[0] / fg[1] < 0.68) { cut(S, "Doogey", d); } }
      need(S, tm, d); room(S, tm, d);
      while (team(S, tm, "A").length < L.act) { var cu = team(S, tm, "P").filter(function (m) { return well(S, m) && "KPQB".indexOf(grp(m)) < 0; }).sort(function (x, z) { return val(S, z) - val(S, x) || (x < z ? -1 : 1); })[0]; if (!cu) break; move(S, cu, tm, "A"); note(S, d, "sign", TN[tm] + " promoted " + cu + " from the practice squad.", [cu]); }
      // practice squad comings and goings
      var ps = team(S, tm, "P"), f = unsigned(S).filter(function (n) { return "KP".indexOf(P[n].pos) < 0; }), n;
      if (ps.length && f.length > 1 && R() < 0.48) { n = R.w(ps, function (m) { return m === "Geathers" ? 2.5 : 1; }); cut(S, n, d); f = f.filter(function (m) { return m !== n; }); sign(S, R.w(f, function (m) { return m === "Geathers" ? 3 : 1; }), tm, "P", plus(d, 1)); }
      if (ps.length > 4 && R() < 0.1) { n = R.pick(team(S, tm, "P")); var cl = R.pick(T.filter(function (t) { return t !== "SF"; })); move(S, n, "F", "", cl); S.ros[n].act = true; S.ros[n].just = d; note(S, plus(d, 1), "sign", nick(cl, y) + " signed " + n + " from the " + TN[tm] + " practice squad to the active roster.", [n]); }
      var bench = team(S, tm, "A").filter(function (m) { return !core(tm, m) && "KPQB".indexOf(grp(m)) < 0 && well(S, m); }).sort(function (a, b) { return val(S, a) - val(S, b); }), up = team(S, tm, "P").filter(function (m) { return well(S, m) && "KPQB".indexOf(grp(m)) < 0; });
      if (bench.length > 8 && up.length && R() < 0.13 && !S.cap) { n = R.pick(bench.slice(0, 4)); var u = R.pick(up); cut(S, n, d); move(S, u, tm, "A"); note(S, d, "sign", TN[tm] + " promoted " + u + " from the practice squad.", [u]); need(S, tm, d); }
      f = unsigned(S).filter(function (m) { return "KP".indexOf(P[m].pos) < 0; }); while (team(S, tm, "P").length < L.ps && f.length) sign(S, f.splice(Math.floor(R() * f.length), 1)[0], tm, "P", plus(d, 1));
      if (y > 2020 && playing) { var pool = team(S, tm, "P").filter(function (m) { return well(S, m); }); while (elev[tm].length < 3 && pool.length) { var e = R.w(pool, function (m) { return A.m.exp((val(S, m) - 62) / 6); }); pool.splice(pool.indexOf(e), 1); elev[tm].push(e); } if (elev[tm].length) note(S, eve, "elev", TN[tm] + " elevated " + list(elev[tm]) + " from the practice squad.", elev[tm].slice()); }
    });
    if (w > 1 && w < 10 && R() < 0.045 && !S.cap) { var a = team(S, "S", "A").filter(function (n) { return !core("S", n) && well(S, n) && "KP".indexOf(P[n].pos) < 0; }), x = a.length ? R.pick(a) : null, b = x ? team(S, "O", "A").filter(function (n) { return !core("O", n) && well(S, n) && grp(n) === grp(x); }) : []; if (b.length) trade(S, x, R.pick(b), d); }
    IDS.filter(function (n) { return S.ros[n] && S.ros[n].tm === "F" && !S.ros[n].inj; }).forEach(function (n) { var r = S.ros[n]; if (!r.club && R() < (n === "Geathers" || n === "Bee Bear" ? 0.16 : 0.05)) { r.club = R.pick(T.filter(function (t) { return t !== "SF"; })); note(S, d, "sign", nick(r.club, y) + " signed " + n + " to the practice squad.", [n]); } else if (r.club && R() < 0.12) { if (r.just === d) (S.brief = S.brief || []).push([n, r.club]); note(S, r.just === d ? plus(d, 3) : d, "cut", nick(r.club, y) + " released " + n + (r.act ? "." : " from the practice squad."), [n]); r.club = null; r.act = false; } });
    return elev;
  }
  function ensure(S, box, d) { // in a real game: anyone who played was on the team
    ["M", "A"].forEach(function (k) { var tm = k === "M" ? "S" : "O", up = []; Object.keys(box[k]).forEach(function (n) {
      var r = S.ros[n]; if (!r) return; if (r.inj) r.inj = null; if (r.tm === tm && r.st === "A") return;
      if (r.tm === tm && r.st === "P" && S.cur.y >= 2020) { if (box[k][n][A.KI.off] + box[k][n][A.KI.def] + box[k][n][A.KI.stn] > 0) up.push(n); return; } // called up for the day
      if (r.tm === tm) { r.st = "A"; note(S, d, "sign", TN[tm] + " promoted " + n + " from the practice squad.", [n]); } else { if (r.tm !== "F") { note(S, d, "cut", TN[r.tm] + " released " + n + ".", [n]); move(S, n, "F"); } sign(S, n, tm, "A", d); if ("KP".indexOf(P[n].pos) >= 0) team(S, tm, "A").forEach(function (m) { if (m !== n && P[m].pos === P[n].pos && !box[k][m]) cut(S, m, d); }); }
      room(S, tm, d, Object.keys(box[k]));
    }); if (up.length) note(S, d, "elev", TN[tm] + " elevated " + list(up) + " from the practice squad.", up); });
  }

  /* ---------- playing the 49ers' games ---------- */
  function dogGame(S, g, elev, st) {
    var c = S.cur, y = c.y, home = g.h === (g.mt || "SF"), k = y + "-" + (g.po ? "P" + g.po : g.w); g.key = k; g.mt = g.mt || "SF"; g.op = home ? g.a : g.h; g.dog = true;
    if (AFL_GAMES[k] && !(g.po && y === 2020)) {
      var z = AFLReplay.parse(k); g.real = true; g.box = A.box(z.ev); g.box.ts.M.top = z.top.M; g.box.ts.A.top = z.top.A; g.ot = z.ot; g.hs = home ? z.M : z.A; g.as = home ? z.A : z.M; if (g.mt === "SF") ensure(S, g.box, plus(g.date, -1)); if (y === 2020) starts20(g); return [];
    }
    var R = A.rng(SEED + "|" + k + "|wx" + c.salt), wx = weather(y, g.h, g.date, R), ids = function (tm) { return team(S, tm, "A").concat(elev[tm] || []).filter(function (n) { return well(S, n); }); };
    g.cfg = { seed: SEED + "|" + k + "|" + c.salt + (g.po && y === 2020 ? "|" + (AFL_SALT.wsh || 0) : ""), y: y, home: g.neutral ? "" : home ? "M" : "A", M: { ids: ids("S"), R: S.R }, A: { ids: ids("O"), R: S.R }, adv: st[g.mt] - st[g.op], po: !!g.po, wx: wx, bothTurns: g.date >= AFL_SETTINGS.newOvertime };
    var p = A.play(g.cfg); g.box = A.box(p.ev); g.ot = p.ot; g.wx = wx; g.hs = home ? p.M : p.A; g.as = home ? p.A : p.M; return p.inj;
  }
  function starts20(g) { var i = g.w < 9 ? g.w - 1 : g.w - 2; ["M", "A"].forEach(function (k) { Object.keys(g.box[k]).forEach(function (n) { var x = AFL_STATUS_2020[n]; g.box[k][n][A.KI.gs] = x && x[1].split(" ")[i] === "S" ? 1 : 0; }); }); }
  function events(g) { return !g.cfg ? AFLReplay.parse(g.key).ev : A.play(g.cfg).ev; }

  /* ---------- a whole season ---------- */
  function newSeason(S, y) {
    S.cur = { y: y, salt: S.salts[y] || 0, games: schedule(y), txns: [], rounds: [], champ: null, seeds: null, weeks: 0, inactive: {} }; S.cur.games.forEach(function (g) { S.cur.weeks = Math.max(S.cur.weeks, g.w); if (g.a === "SF" || g.h === "SF") { g.dog = true; g.op = g.a === "SF" ? g.h : g.a; } });
    S.r = A.rng(SEED + "|moves|" + y + "|" + S.cur.salt); S.R = ratings(y); S.stage = 0; S.w = 1; S.inj = []; S.cap = false; S.seasonOver = false;
  }
  function sunday(gs) { var c = {}, b = null; gs.forEach(function (g) { c[g.date] = (c[g.date] || 0) + 1; }); Object.keys(c).sort().forEach(function (d) { if (!b || c[d] > c[b]) b = d; }); while (dow(b) !== 0) b = plus(b, 1); return b; }
  var REALW = { 2018: [12, 13], 2019: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17] };
  function runTo(S, today) { // moves the league forward to a date. false when the season has nothing left to do
    var c = S.cur, y = c.y, st = strength(y), guard = 0;
    while (guard++ < 60) {
      if (S.stage === 0) { if (today < y + "-03-02") return; spring(S, y); S.stage = 1; }
      if (S.stage === 1) { if (today < y + "-04-25") return; rookies(S, y); S.stage = 2; }
      if (S.stage === 2) { if (today < y + "-08-31") return; camp(S, y); jerseys(S, y + "-09-01", true); S.stage = 3; }
      if (S.stage === 3) { // regular season, one week at a time
        if (S.w > c.weeks) { S.stage = 4; S.round = 1; keep(S); continue; }
        var gs = c.games.filter(function (g) { return g.w === S.w; }), sun = sunday(gs), tue = plus(sun, -5), dg = gs.filter(function (g) { return g.dog; })[0], rw = (REALW[y] || []).filter(function (x) { return x >= S.w; })[0];
        if (!S.prep) { if (today < tue) return; hurtNow(S, S.inj, tue, rw ? rw - S.w : undefined); S.inj = []; S.cap = !!rw; if (y === 2019 && S.w === 12 && S.ros["Beep Bear"]) { S.ros["Beep Bear"].inj = { what: "torn ACL", w: 40 }; } S.elev = week(S, S.w, tue, !!dg, dg ? plus(dg.date, -1) : tue); jerseys(S, tue); S.prep = true; }
        arrive(S, "2012", [today, plus(tue, 6), dg && dg.date <= today ? plus(dg.date, -1) : today].sort()[0]); // in time for this week's game
        gs.forEach(function (g) { if (g.date > today || g.done) return; g.done = true; if (g.dog && !(g.as !== undefined && y !== 2020)) { S.inj = dogGame(S, g, S.elev || {}, st); if (g.real) jerseys(S, g.date); } else if (g.as === undefined) otherScore(A.rng(SEED + "|" + y + "|" + g.w + g.a + g.h + "|" + c.salt), g, st); });
        if (gs.some(function (g) { return !g.done; })) return; S.w++; S.prep = false; S.elev = null; continue;
      }
      if (S.stage === 4) { // playoffs
        if (!c.seeds) { var r = records(c.games, null, y); c.lastSun = sunday(c.games.filter(function (g) { return g.w === c.weeks; })); var sf = y < 2026 ? seeds1 : seeds; c.seeds = { NFC: sf("NFC", r, y).slice(0, spots(y)), AFC: sf("AFC", r, y).slice(0, spots(y)) }; if (y === 2020) c.seeds = { NFC: ["SEA", "GB", "NO", "WSH", "SF", "DAL", "MIN"], AFC: ["NE", "KC", "HOU", "PIT", "DEN", "JAX", "LAC"] }; }
        if (S.round > 4) { S.stage = 5; keep(S); return; }
        if (!c.rounds[S.round - 1]) makeRound(S, S.round);
        var pg = c.rounds[S.round - 1], sd = plus(c.lastSun, S.round === 4 ? 35 : 7 * S.round), mine = pg.filter(function (g) { return g.dog; })[0];
        if (!S.prep) { if (today < plus(sd, -5)) return; if (mine) { hurtNow(S, S.inj, plus(sd, -5)); S.elev = week(S, c.weeks + S.round, plus(sd, -5), true, plus(mine.date, -1)); jerseys(S, plus(sd, -5)); } S.inj = []; S.prep = true; }
        pg.forEach(function (g) { if (g.date > today || g.done) return; g.done = true; if (g.dog) S.inj = dogGame(S, g, S.elev || {}, st); else if (g.as === undefined) otherScore(A.rng(SEED + "|" + y + "|P" + S.round + g.a + g.h + "|" + c.salt), g, st, true); });
        if (pg.some(function (g) { return !g.done; })) return; if (S.round === 4) { c.champ = pg[0].hs > pg[0].as ? pg[0].h : pg[0].a; } S.round++; S.prep = false; continue;
      }
      return;
    }
  }
  function keep(S) { var f = {}; Object.keys(S.ros).forEach(function (n) { var r = S.ros[n]; f[n] = { tm: r.tm, st: r.st, num: r.num, club: r.club, act: r.act, cnum: r.cnum, inj: r.inj ? { what: r.inj.what, w: r.inj.w } : null }; }); S.cur.final = f; }
  function makeRound(S, n) {
    var c = S.cur, y = c.y, out = [], sat = plus(c.lastSun, n === 4 ? 35 : 7 * n);
    if (y === 2020) { AFL_2020.filter(function (l) { return l.slice(0, 2) === "P" + n; }).forEach(function (l) { l.split("|").slice(1).forEach(function (s, i) { var m = /^(\w+) (\d+) (\w+) (\d+)/.exec(s), g = { po: n, date: n < 3 && i % 2 === 0 ? plus(sat, -1) : sat, a: m[1], h: m[3], as: +m[2], hs: +m[4], real: true, neutral: n === 4 }; if (g.a === "SF" || g.h === "SF") { g.dog = true; g.op = "WSH"; } out.push(g); }); }); }
    else if (n === 4) { var p = c.rounds[2], w = p.map(win), nf = w.filter(function (t) { return conf(t) === "NFC"; })[0], af = w.filter(function (t) { return conf(t) === "AFC"; })[0]; out.push({ po: 4, date: sat, a: y % 2 ? nf : af, h: y % 2 ? af : nf, neutral: true }); }
    else ["AFC", "NFC"].forEach(function (cf, ci) {
      var s = c.seeds[cf], left; if (n === 1) left = s.slice(spots(y) === 7 ? 1 : 2); else { var won = c.rounds[n - 2].filter(function (g) { return conf(g.h) === cf; }).map(win); left = s.filter(function (t) { return won.indexOf(t) >= 0 || n === 2 && s.indexOf(t) < (spots(y) === 7 ? 1 : 2); }); }
      while (left.length > 1) { var h = left.shift(), a = left.pop(); out.push({ po: n, date: n < 3 && (out.length + ci) % 2 === 0 ? plus(sat, -1) : sat, a: a, h: h }); }
    });
    out.forEach(function (g) { if (g.a === "SF" || g.h === "SF") { g.dog = true; g.op = g.a === "SF" ? g.h : g.a; } if (y === 2018 && n === 1 && g.a === "MIN" && g.h === "LAR") { g.dog = true; g.mt = "LAR"; g.op = "MIN"; } });
    c.rounds[n - 1] = out;
  }
  function win(g) { return g.hs > g.as ? g.h : g.a; }
  /* ---------- the whole history ---------- */
  function start(salts) {
    var S = { ros: {}, seasons: [], salts: salts || AFL_SALT, cur: null }; newSeason(S, 2012); S.lim = lim(S, 2012);
    IDS.forEach(function (n) { if (P[n].first === 2012) S.ros[n] = { tm: P[n].side, st: P[n].side === "F" ? "" : "A" }; }); ["S", "O"].forEach(function (tm) { balance(S, tm, "2012-08-31", true); }); jerseys(S, "2012-09-01", false); S.stage = 3; return S;
  }
  function next(S) { S.seasons.push(S.cur); newSeason(S, S.cur.y + 1); }
  function build(today) {
    if (today < "2012-09-05") today = "2012-09-05"; var S = start(); S.today = today;
    while (true) { runTo(S, today); if (S.stage === 5 && today >= (S.cur.y + 1) + "-03-02") next(S); else break; }
    S.seasons.concat([S.cur]).forEach(function (c) { c.txns = c.txns.filter(function (t) { return t.date <= today; }).map(function (t, i) { return [t, i]; }).sort(function (a, b) { return a[0].date < b[0].date ? -1 : a[0].date > b[0].date ? 1 : a[1] - b[1]; }).map(function (x) { return x[0]; }); }); return S;
  }
  function allGames(c) { return c.games.concat([].concat.apply([], c.rounds)); }
  return { lastUpdate: lastUpdate, newSeason: newSeason, clear: function () { strC = {}; }, build: build, start: start, next: next, runTo: runTo, events: events, schedule: schedule, records: records, order: function (l, r, d, y) { return y < 2026 ? order1(l, r, d) : order(l, r, d); }, seeds: seeds, clinched: clinched, spots: spots, pct: pct, plus: plus, dow: dow, abbr: abbr, name: name, nick: nick, conf: conf, div: div, allGames: allGames, win: win, team: team, core: core, val: val, TI: TI, strength: strength, IDS: IDS, alive: alive, indoor: indoor };
})();
