/* ABA REPLAY - turns an original box score into a game you can watch.
   The plays are made up, but everybody finishes with exactly what was written down that night:
   shots, free throws, rebounds, minutes, assists, fouls, quarter scores, and the technicals and
   ejections at their written times. Always the same plays for the same game. */
var ABAReplay = (function () {
  "use strict";
  var A = typeof ABA !== "undefined" ? ABA : require("./aba-engine.js"), PN = { PG: 1, G: 1.5, SG: 2, SF: 3, F: 3.5, PF: 4, "F/C": 4.5, C: 5 };
  var ORD = ["1st", "2nd", "3rd", "4th"], KEY = ["", "", "fg", "fga", "tp", "tpa", "ft", "fta", "drb", "orb", "ast", "pf"];
  function other(s) { return 1 - s; }
  function shuffle(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function join(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  /* give every unit its own slot if at all possible; adj[u] = slots it could use */
  function match(adj, nSlots) {
    var own = [], got = adj.map(function () { return -1; }), i; for (i = 0; i < nSlots; i++) own[i] = -1;
    function go(u, seen) { for (var k = 0; k < adj[u].length; k++) { var s = adj[u][k]; if (seen[s]) continue; seen[s] = 1; if (own[s] < 0 || go(own[s], seen)) { own[s] = u; got[u] = s; return true; } } return false; }
    adj.map(function (a, u) { return u; }).sort(function (a, b) { return adj[a].length - adj[b].length || a - b; }).forEach(function (u) { go(u, {}); });
    return { got: got, own: own };
  }
  /* "Mad Bear 4:06 3rd" -> who and when */
  function notes(b, nq) {
    var o = []; (b.notes || []).forEach(function (z) {
      var c = z.indexOf(":"), kind = z.slice(0, c), k = /^Tech/.test(kind) ? "tech" : /^Flag/.test(kind) ? "flag" : /^Eject/.test(kind) ? "eject" : /^Fouled/.test(kind) ? "out" : ""; if (!k) return;
      z.slice(c + 1).split(",").forEach(function (t) {
        var m = /^\s*(.*?),?(?:\s+(\d+):(\d\d)\s+(\w+))?\s*$/.exec(t), e = { k: k, who: m[1], q: 0 };
        if (m[2]) { e.q = /OT/.test(m[4]) ? 4 + (parseInt(m[4], 10) || 1) : parseInt(m[4], 10); e.c = +m[2] * 60 + +m[3]; if (!(e.q <= nq)) e.q = 0; } o.push(e);
      });
    }); return o;
  }

  function attempt(y, g, seed, info, go) {
    var R = A.rng(seed), T = A.rng(seed + "|text"), b = g.raw, nq = 4 + (g.ot || 0), N = 48 + 5 * (nq - 4), L = [], qs = [0], i, k, q, s;
    for (q = 0; q < nq; q++) { L[q] = q < 4 ? 720 : 300; qs[q + 1] = qs[q] + L[q] / 60; }
    function qOf(m) { for (var x = 0; x < nq - 1; x++) if (m < qs[x + 1]) return x; return nq - 1; }
    var hd = g.h === ABALeague.DOG, rows = hd ? [b.D, b.O] : [b.O, b.D], lite = rows[0][0][1] === null, NM = [ABA_TEAMS[g.h].name, ABA_TEAMS[g.a].name], fin = [g.hs, g.as];
    var nt = notes(b, nq), incs = {}, elog = [];
    nt.forEach(function (e) { if (!e.q) return; var key = (e.q - 1) + "|" + e.c; (incs[key] = incs[key] || { q: e.q - 1, c: Math.min(e.c, L[e.q - 1]), l: [] }).l.push(e); });
    var incl = Object.keys(incs).map(function (z) { return incs[z]; });

    /* ---- players ---- */
    var P = rows.map(function (l, si) {
      return l.map(function (r, n) {
        var st = ABA_STORY[r[0]] || {}, p = { id: r[0], n: n, si: si, r: r, fx: st, big: (PN[ABA_POS[r[0]]] || 3) >= 4, win: N, pf: r[11] || 0, gone: null };
        nt.forEach(function (e) { if (e.who === p.id && (e.k === "eject" || e.k === "out") && e.q) { p.win = Math.min(p.win, Math.max(1, Math.round(qs[e.q - 1] + (L[e.q - 1] - e.c) / 60))); p.gone = incs[(e.q - 1) + "|" + e.c]; } });
        var se = ABA_REAL[y].reg[(si === 0) === hd ? "D" : "O"].filter(function (x) { return x[0] === p.id; })[0];
        p.mpg = se ? se[3] / Math.max(1, se[1]) : 8; p.ar = se ? (se[12] + 3) / (se[3] + 30) : 0.08; p.fr = se ? (se[13] + 3) / (se[3] + 30) : 0.08;
        return p;
      });
    });
    P.forEach(function (ps) { // minutes: as written, or a sensible guess for 2017-18 when nobody wrote them down
      var act = 0; ps.forEach(function (p) { var r = p.r; p.load = r[3] + 0.5 * r[7]; act += r[2] + r[3] + r[7] + r[8] + r[9]; });
      if (!lite) { ps.forEach(function (p, n) { p.min = p.r[1]; if (p.gone && p.min > p.win - (n < 5 ? 0 : 1)) { p.win = N; p.gone = null; info.stay = (info.stay || "") + p.id + p.min + " "; nt.forEach(function (e) { if (e.who === p.id && e.k !== "tech" && e.k !== "flag") e.k = ""; }); } }); return; }
      var left = 5 * N; ps.forEach(function (p, n) { var r = p.r; p.w = p.mpg * (0.55 + 0.45 * ps.length * (r[2] + r[3] + r[7] + r[8] + r[9]) / Math.max(1, act)) * (n < 5 ? 1.15 : 1); p.min = Math.min(p.win, Math.max(n < 5 ? 5 : 2, Math.ceil(p.load * 0.9 + (r[8] + r[9]) * 0.35) + (r[8] + r[9] ? Math.min(7, go >> 1) : 0))); left -= p.min; });
      while (left > 0) { var best = null; ps.forEach(function (p) { if (p.min < Math.min(p.win, N - 4) && (!best || p.w / (p.min + 1) > best.w / (best.min + 1))) best = p; }); if (!best) break; best.min++; left--; }
      while (left < 0) { var wo = null; ps.forEach(function (p, n) { if (p.min > 2 && (!wo || p.min / p.w > wo.min / wo.w)) wo = p; }); wo.min--; left++; }
    });

    /* ---- who is on the floor each minute ---- */
    var margin = Math.abs(fin[0] - fin[1]);
    var rot = P.map(function (ps) {
      var on, ok, tries = 0;
      do {
        on = ps.map(function () { return new Uint8Array(N + 1); }); ok = true;
        var need = ps.map(function (p, n) { if (n < 5) { on[n][0] = 1; return p.min - 1; } return p.min; });
        for (var m = N - 1; m > 0; m--) { // fill from the end so anybody thrown out is covered for
          var c = ps.filter(function (p) { return need[p.n] > 0 && p.win > m; }).sort(function (a, z) { return need[z.n] - need[a.n] || a.n - z.n; }).slice(0, 5); if (c.length < 5) ok = false;
          c.forEach(function (p) { on[p.n][m] = 1; need[p.n]--; });
        }
        if (need.some(function (x) { return x !== 0; })) ok = false;
        if (!ok) { info.relaxed = 1; ps.forEach(function (p) { p.win = N; p.gone = null; }); }
      } while (!ok && ++tries < 2);
      if (!ok) return null;
      var pr = ps.map(function (p, n) { var o = []; for (var m = 0; m < N; m++) { var z = 0, small = p.min <= 9;
        if (n < 5 && (m < 7 || (m >= 24 && m < 30))) z += 1.6; if (n >= 5 && (m < 5 || (m >= 24 && m < 28))) z -= 0.8;
        if (m >= N - 5) z += margin > 17 ? (small ? 1.5 : -0.9) : (p.min - 22) * 0.07; if (small && margin > 17 && m >= N - 9) z += 0.5; if (n < 5 && m >= 11 && m < 15) z -= 0.5; o.push(z); } return o; });
      function gain(n, m, v) { // cost of player n being v at minute m
        var a = m > 0 ? on[n][m - 1] : v, z = m < N - 1 ? on[n][m + 1] : v, brk = 1.7; return (a !== v ? brk : 0) + (z !== v ? brk : 0) - (v ? pr[n][m] : 0);
      }
      for (var it = 0; it < 22000; it++) {
        var tmp = 0.9 * (1 - it / 22000) + 0.02, a = Math.floor(R() * ps.length), z = Math.floor(R() * ps.length), m1 = 1 + Math.floor(R() * (N - 1)), m2 = 1 + Math.floor(R() * (N - 1)); if (R() < 0.5) m2 = Math.max(1, Math.min(N - 1, m1 + (R() < 0.5 ? -1 : 1) * (1 + Math.floor(R() * 6))));
        if (a === z || m1 === m2 || !on[a][m1] || on[a][m2] || on[z][m1] || !on[z][m2] || ps[a].win <= m2 || ps[z].win <= m1) continue;
        var c0 = gain(a, m1, 1) + gain(z, m1, 0) + gain(a, m2, 0) + gain(z, m2, 1); on[a][m1] = 0; on[z][m1] = 1; on[a][m2] = 1; on[z][m2] = 0;
        var d = gain(a, m1, 0) + gain(z, m1, 1) + gain(a, m2, 1) + gain(z, m2, 0) - c0;
        if (d > 0 && R() > A.m.exp(-d / tmp)) { on[a][m1] = 1; on[z][m1] = 0; on[a][m2] = 0; on[z][m2] = 1; }
      }
      return on;
    });
    if (!rot[0] || !rot[1]) return "rotation";
    function minsIn(p, q) { var n = 0; for (var m = qs[q]; m < qs[q + 1]; m++) n += rot[p.si][p.n][m]; return n; }

    /* ---- quarter scores: as written, or made up when they were not ---- */
    var box = rows.map(function (l) { return l.reduce(function (n, r) { return n + 2 * r[2] + r[4] + r[6]; }, 0); }), fix = [box[0] - fin[0], box[1] - fin[1]], tgt;
    if (b.q) tgt = hd ? b.q : [b.q[1], b.q[0]];
    else {
      tgt = [[], []]; var reg = fin.slice(), ots = [];
      if (nq > 4) { var each = [], sum = 0; for (q = 4; q < nq - 1; q++) { each.push(4 + Math.floor(R() * 7)); sum += each[each.length - 1]; } var lo = Math.min(fin[0], fin[1]), last = 5 + Math.floor(R() * 5); reg = [lo - sum - last, lo - sum - last]; ots = each; }
      for (s = 0; s < 2; s++) { var lft = reg[s], w = [0, 1, 2, 3].map(function () { return 1 + R.g(0, 0.13); }), W = w[0] + w[1] + w[2] + w[3]; for (q = 0; q < 3; q++) { tgt[s][q] = Math.max(8, Math.round(reg[s] * w[q] / W)); lft -= tgt[s][q]; } tgt[s][2] += fix[s]; tgt[s][3] = lft; for (q = 4; q < nq; q++) tgt[s][q] = q < nq - 1 ? ots[q - 4] : fin[s] - reg[s] - ots.reduce(function (a, z) { return a + z; }, 0); }
    }

    /* ---- turn each line of the box score into shots and trips to the line ---- */
    var items = [[], []], bad = false;
    P.forEach(function (ps, s) {
      var mine = items[s];
      ps.forEach(function (p) {
        var r = p.r, m3 = r[4], m2 = r[2] - r[4], x3 = r[5] - r[4], x2 = r[3] - r[2] - x3, n, mk = [], ftm = r[6], fta = r[7], tr = []; p.extra3 = 0; if (x2 < 0) { p.extra3 = -x2; x3 += x2; x2 = 0; }
        for (n = 0; n < m3; n++) mk.push({ p: p, t: "make", three: 1, v: 3 }); for (n = 0; n < m2; n++) mk.push({ p: p, t: "make", three: 0, v: 2 });
        var ones = fta % 2; if (fta > 3 && r[2] > 1 && R() < 0.18) ones += 2;
        if (ones % 2 && fta >= 3 && r[5] > 0 && (!mk.length || R() < 0.15)) { tr.push({ p: p, t: "ft", n: 3, m: 0, v: 0 }); fta -= 3; ones--; }
        var sh = shuffle(mk.slice(), R).sort(function (a, z) { return a.three - z.three; });
        while (ones-- > 0) { fta--; if (sh.length) { n = sh.shift(); n.one = 1; n.n = 1; n.m = 0; tr.push(n); } else tr.push({ p: p, t: "lone", n: 1, m: 0, v: 0 }); }
        for (; fta > 1; fta -= 2) tr.push({ p: p, t: "ft", n: 2, m: 0, v: 0 });
        while (ftm-- > 0) { var c = tr.filter(function (z) { return z.m < z.n; }), z = c[Math.floor(R() * c.length)]; z.m++; z.v++; }
        tr.forEach(function (z) { if (z.t !== "make") mine.push(z); }); mk.forEach(function (z) { mine.push(z); });
        for (n = 0; n < x3; n++) mine.push({ p: p, t: "miss", three: 1, v: 0 }); for (n = 0; n < x2; n++) mine.push({ p: p, t: "miss", three: 0, v: 0 });
      });
      /* spread them over the quarters so that every quarter adds up */
      var pt = tgt[s].map(function () { return 0; }), ct = pt.slice(), goal = L.map(function (x) { return mine.length * x / (60 * N); }), pc = {};
      ps.forEach(function (p) { p.mq = L.map(function (x, q) { return minsIn(p, q); }); pc[p.n] = pt.slice(); });
      mine.forEach(function (z) { z.q = R.w([0, 1, 2, 3, 4, 5, 6].slice(0, nq), function (q) { return z.p.mq[q]; }); if (!z.p.mq[z.q]) bad = true; pt[z.q] += z.v; ct[z.q]++; pc[z.p.n][z.q]++; });
      if (bad) return;
      function over(p, q) { var x = pc[p.n][q] - (0.75 * p.mq[q] + 1); return x > 0 ? x * x * 0.8 : 0; }
      function cq(q) { return 4 * Math.abs(pt[q] - tgt[s][q]) + 0.12 * (ct[q] - goal[q]) * (ct[q] - goal[q]); }
      for (var it = 0; it < 30000; it++) {
        var tmp = it < 20000 ? 2.2 * (1 - it / 20000) + 0.05 : 0.05, z = mine[Math.floor(R() * mine.length)], q1 = z.q, z2 = null, q2;
        if (R() < 0.45) { z2 = mine[Math.floor(R() * mine.length)]; q2 = z2.q; if (q1 === q2) continue; if (R() < 0.25 && z.p === z2.p && z.n && z2.n && z.m < z.n && z2.m > 0) { // move a made free throw instead
          var c0 = cq(q1) + cq(q2); pt[q1]++; pt[q2]--; var d0 = cq(q1) + cq(q2) - c0; if (d0 <= 0 || R() < A.m.exp(-d0 / tmp)) { z.m++; z.v++; z2.m--; z2.v--; } else { pt[q1]--; pt[q2]++; } continue; } }
        else q2 = Math.floor(R() * nq);
        if (q1 === q2 || !z.p.mq[q2] || (z2 && !z2.p.mq[q1])) continue;
        var ps2 = z2 && z2.p !== z.p, cc = function () { return cq(q1) + cq(q2) + over(z.p, q1) + over(z.p, q2) + (ps2 ? over(z2.p, q1) + over(z2.p, q2) : 0); }, c1 = cc();
        var mv = function (x, f, t) { x.q = t; pt[f] -= x.v; pt[t] += x.v; ct[f]--; ct[t]++; pc[x.p.n][f]--; pc[x.p.n][t]++; }; mv(z, q1, q2); if (z2) mv(z2, q2, q1);
        var d = cc() - c1; if (d > 0 && R() > A.m.exp(-d / tmp)) { mv(z, q2, q1); if (z2) mv(z2, q1, q2); }
      }
      if (pt.some(function (x, q) { return x !== tgt[s][q]; })) bad = true;
    });
    if (bad) return "quarters";

    /* ---- free throw order, then how many misses there are to rebound ---- */
    var orb = P.map(function (ps) { return ps.reduce(function (n, p) { return n + p.r[9]; }, 0); }), drb = P.map(function (ps) { return ps.reduce(function (n, p) { return n + p.r[8]; }, 0); }), K = [0, 0];
    for (s = 0; s < 2; s++) {
      var M = items[s].filter(function (z) { return z.t === "miss"; }).length, cr = orb[s] + drb[1 - s];
      items[s].forEach(function (z) { z.end = z.t === "miss"; if (!z.n) return; z.seq = []; for (k = 0; k < z.n; k++) z.seq.push(k < z.m ? 1 : 0); if (z.t === "lone") return;
        if (z.m < z.n) { var lm = z.m === 0 || M < cr || R() < 0.45; shuffle(z.seq, R); if (lm !== !z.seq[z.n - 1]) { var j = z.seq.indexOf(lm ? 0 : 1); if (j >= 0) { z.seq[j] = z.seq[z.n - 1]; z.seq[z.n - 1] = lm ? 0 : 1; } } if (!z.seq[z.n - 1]) { z.end = true; M++; } } });
      var spare = M - cr; K[s] = spare >= 0 ? orb[s] + Math.round(spare * 0.3) : Math.round(M * orb[s] / Math.max(1, cr)); if (orb[s] && !K[s]) K[s] = 1; if (drb[1 - s]) K[s] = Math.min(K[s], M - 1); if (go > 4 && orb[s]) K[s] = Math.min(Math.max(1, M - 1), K[s] + Math.floor(R() * 3)); K[s] = Math.max(0, K[s]);
      var ms = shuffle(items[s].filter(function (z) { return z.end; }), R); for (k = 0; k < K[s]; k++) if (ms[k]) ms[k].orbQ = 1; // which quarters the second chances fall in
    }

    /* ---- lay out every trip down the floor ---- */
    var tip = R() < 0.5 ? 0 : 1, Q = [], all = [];
    for (q = 0; q < nq; q++) {
      var ch = [0, 1].map(function (s) { return items[s].filter(function (z) { return z.q === q && z.t !== "lone"; }); }), ks = ch.map(function (l) { return l.filter(function (z) { return z.orbQ; }).length; });
      var nd = [ch[0].length - ks[0], ch[1].length - ks[1]], n = Math.max(Math.round(L[q] / 720 * (22 + R() * 3)), Math.max(nd[0], nd[1]) + (q < 4 ? 1 + Math.floor(R() * 2) : 0)), st = q === 0 ? tip : q < 4 ? (q === 3 ? tip : 1 - tip) : R() < 0.5 ? 0 : 1, gr = [], cont = [0, 1].map(function (s) { var o = []; for (var x = 0; x < n; x++) o.push(0); for (x = 0; x < ks[s]; x++) o[Math.floor(R() * n)]++; return o; });
      for (k = 0; k < 2 * n; k++) { s = k % 2 ? 1 - st : st; var c2 = cont[s][k >> 1]; for (i = 0; i <= c2; i++) gr.push({ s: s, first: i === 0, must: i < c2, dur: i ? A.clamp(R.g(5, 1.8), 2.6, 10) : A.clamp(R.g(14.5, 4), 6, 22.5), q: q }); }
      var tail = 1.6 + R() * 1.2, tot = gr.reduce(function (n, x) { return n + x.dur; }, 0), f = (L[q] - tail) / tot, cl = L[q]; gr.forEach(function (x) { x.dur *= f; cl -= x.dur; x.c = cl; x.e = cl - 1.3; });
      incl.filter(function (z) { return z.q === q; }).sort(function (a, z) { return z.c - a.c; }).forEach(function (z) { // written incidents go in at their written time
        for (var j = 0; j < gr.length && gr[j].c >= z.c; j++) if (gr[j].e < z.c) gr[j].e = z.c; gr.splice(j, 0, { inc: z, c: z.c, e: z.c, s: -1, first: true, q: q, dur: 0 }); });
      gr.forEach(function (x, j) { x.i = j; x.u = all.length; all.push(x); }); Q.push(gr);
    }
    /* ---- substitutions at the nearest break ---- */
    var five = [[], []], subs = [{}, {}];
    for (s = 0; s < 2; s++) {
      var on = rot[s], ps = P[s], err = ps.map(function () { return 0; }), cur = ps.filter(function (p) { return on[p.n][0]; }), forced = {};
      ps.forEach(function (p) { if (!p.gone) return; var l = -1, m; for (m = 0; m < N; m++) if (on[p.n][m]) l = m; if (l + 1 !== p.win || p.win >= N) return; if (qs.indexOf(p.win) >= 0 || qOf(p.win) !== p.gone.q || forced[p.win]) return; forced[p.win] = p.gone; });
      function shift(m, el) { ps.forEach(function (p) { var d = on[p.n][m - 1] - on[p.n][m]; if (d) err[p.n] += d * (el - m * 60); }); }
      Object.keys(forced).forEach(function (m) { shift(+m, qs[forced[m].q] * 60 + L[forced[m].q] - forced[m].c); });
      for (q = 0; q < nq; q++) {
        var gq = Q[q], prev = 0, m; if (q) { cur = ps.filter(function (p) { return on[p.n][qs[q]]; }); subs[s][gq[0].u] = { on: cur, c: L[q] }; }
        for (var gi = 0; gi < gq.length; gi++) gq[gi]["f" + s] = cur;
        for (m = qs[q] + 1; m < qs[q + 1]; m++) {
          var nx = ps.filter(function (p) { return on[p.n][m]; }); if (nx.every(function (p) { return on[p.n][m - 1]; })) continue;
          var at = -1, bs = 1e9, t0 = qs[q] * 60 + L[q];
          if (forced[m]) { at = gq.filter(function (x) { return x.inc === forced[m]; })[0].i + 1; if (at <= prev || at >= gq.length) return "sub order"; }
          else {
            for (k = prev + 1; k < gq.length; k++) { if (!gq[k].first) continue; var el = t0 - gq[k - 1].e, dd = el - m * 60; if (dd < -29 || dd > 29) continue; var wm = 0; ps.forEach(function (p) { var d = on[p.n][m - 1] - on[p.n][m]; if (d) wm = Math.max(wm, Math.abs(err[p.n] + d * dd)); }); wm += R() * 7; if (wm < bs) { bs = wm; at = k; } }
            if (at < 0) return "no break"; shift(m, t0 - gq[at - 1].e);
          }
          subs[s][gq[at].u] = { on: nx, c: gq[at - 1].e }; cur = nx; prev = at; for (k = at; k < gq.length; k++) gq[k]["f" + s] = nx;
        }
        /* thrown out in the last few seconds of a quarter: somebody else finishes it */
        var lt = cur.filter(function (p) { return p.gone && p.gone.q === q && p.win === qs[q + 1]; });
        for (i = 0; i < lt.length; i++) {
          var gx = lt[i].gone; at = gq.filter(function (x) { return x.inc === gx; })[0].i + 1; if (at >= gq.length) continue; if (at < prev) return "late sub";
          var rp = ps.filter(function (p) { return cur.indexOf(p) < 0 && !p.gone && p.min > 0 && err[p.n] + gx.c < 29; }).sort(function (a, z) { return err[a.n] - err[z.n] || a.n - z.n; })[0]; if (!rp || err[lt[i].n] - gx.c < -29) return "late sub";
          err[rp.n] += gx.c; err[lt[i].n] -= gx.c; cur = cur.map(function (p) { return p === lt[i] ? rp : p; }); subs[s][gq[at].u] = { on: cur, c: gx.c }; prev = at; for (k = at; k < gq.length; k++) gq[k]["f" + s] = cur;
        }
      }
      if (err.some(function (x) { return x > 29 || x < -29; })) return "minutes";
    }
    function isOn(p, x) { return x["f" + p.si].indexOf(p) >= 0; }

    /* ---- every shot gets a trip while its shooter is on the floor ---- */
    for (q = 0; q < nq; q++) for (s = 0; s < 2; s++) {
      var sl = Q[q].filter(function (x) { return x.s === s; }), it2 = shuffle(items[s].filter(function (z) { return z.q === q && z.t !== "lone"; }), R), must = [], mu = sl.filter(function (x) { return x.must; });
      /* first make sure every second chance follows a miss */
      var ends = it2.filter(function (z) { return z.end; }), a1 = match(mu.map(function (x) { var o = []; ends.forEach(function (z, j) { if (isOn(z.p, x)) o.push(j); }); return shuffle(o, R); }), ends.length);
      if (a1.got.some(function (x) { return x < 0; })) return "second chance"; mu.forEach(function (x, j) { x.item = ends[a1.got[j]]; x.item.slot = x; });
      var rest = it2.filter(function (z) { return !z.slot; }), fr = sl.filter(function (x) { return !x.item; }), a2 = match(rest.map(function (z) { var o = []; fr.forEach(function (x, j) { if (isOn(z.p, x)) o.push(j); }); return shuffle(o, R); }), fr.length);
      if (a2.got.some(function (x) { return x < 0; })) return "shots"; rest.forEach(function (z, j) { z.slot = fr[a2.got[j]]; z.slot.item = z; });
      items[s].forEach(function (z) { if (z.q !== q || z.t !== "lone") return; var c = Q[q].filter(function (x) { return x.first && x.i && isOn(z.p, x) && !x.lone; }); if (!c.length) { bad = true; return; }
        var tq = c.filter(function (x) { var y2 = Q[q][x.i - 1]; return y2.inc && y2.inc.l.some(function (e) { return e.k === "tech" && (/^(Def|Coach|Bench|Delay|Too)/.test(e.who) || P[1 - s].some(function (p) { return p.id === e.who; })); }); })[0], x = tq || R.pick(c); x.lone = z; z.tech = !!tq; });
    }
    if (bad) return "lone";
    /* trade places between shots in the same quarter until every assist and rebound has somewhere to go */
    function lack(s) {
      var n = 0; [[P[s], 9, s, true], [P[1 - s], 8, s, false]].forEach(function (v) { v[0].forEach(function (p) { if (p.r[v[1]] && !all.some(function (x) { return x.s === v[2] && x.item && x.item.end && x.must === v[3] && isOn(p, x); })) n += 2; }); });
      if (!lite) { var mk = all.filter(function (x) { return x.s === s && x.item && x.item.t === "make"; }), ad = []; P[s].forEach(function (p) { var o = []; mk.forEach(function (x, j) { if (p !== x.item.p && isOn(p, x)) o.push(j); }); for (var k = 0; k < p.r[10]; k++) ad.push(o); }); n += match(ad, mk.length).got.filter(function (v) { return v < 0; }).length; }
      return n;
    }
    for (s = 0; s < 2; s++) {
      var bd = lack(s), sls = all.filter(function (x) { return x.s === s; });
      for (var sw = 0; bd && sw < 1500; sw++) {
        var xa = sls[Math.floor(R() * sls.length)], xb = sls[Math.floor(R() * sls.length)], ia = xa.item, ib = xb.item; if (xa === xb || xa.q !== xb.q || (!ia && !ib)) continue;
        if ((ia && !isOn(ia.p, xb)) || (ib && !isOn(ib.p, xa)) || (xa.must && !(ib && ib.end)) || (xb.must && !(ia && ia.end))) continue;
        xa.item = ib; xb.item = ia; var b2 = lack(s); if (b2 <= bd) bd = b2; else { xa.item = ia; xb.item = ib; }
      }
      if (bd) return "credits";
    }
    /* hands out credits (one unit per rebound, assist or foul) to slots; the leftovers come back */
    function hand(units, slots, can) { shuffle(units, R); var a = match(units.map(function (p) { var o = []; slots.forEach(function (x, j) { if (can(p, x)) o.push(j); }); return shuffle(o, R); }), slots.length); var l = []; units.forEach(function (p, j) { if (a.got[j] < 0) l.push(p); }); return { own: a.own.map(function (u) { return u < 0 ? null : units[u]; }), left: l }; }
    function units(ps, c) { var o = []; ps.forEach(function (p) { for (var n = 0; n < (typeof c === "number" ? p.r[c] : c(p)); n++) o.push(p); }); return o; }
    for (s = 0; s < 2; s++) {
      var o = 1 - s, S1 = all.filter(function (x) { return x.s === s && x.item && x.item.end; });
      var sets = [[S1.filter(function (x) { return x.must; }), units(P[s], 9)], [S1.filter(function (x) { return !x.must; }), units(P[o], 8)]];
      for (k = 0; k < 2; k++) { var sx = sets[k][0], h = hand(sets[k][1], sx, isOn); sx.forEach(function (x, j) { x.reb = h.own[j] ? [h.own[j]] : []; });
        for (i = 0; i < h.left.length; i++) { var pl = h.left[i], c3 = sx.filter(function (x) { return isOn(pl, x); }).sort(function (a, z) { return a.reb.length - z.reb.length || a.u - z.u; }); if (!c3.length) return "rebounds"; c3 = c3.filter(function (x) { return x.reb.length === c3[0].reb.length; }); R.pick(c3).reb.push(pl); } }
      /* assists */
      var mk2 = all.filter(function (x) { return x.s === s && x.item && x.item.t === "make"; });
      if (lite) mk2.forEach(function (x) { if (R() < 0.6) x.ast = R.w(x["f" + s].filter(function (p) { return p !== x.item.p; }), function (p) { return p.ar; }); });
      else { h = hand(units(P[s], 10), mk2, function (p, x) { return p !== x.item.p && isOn(p, x); }); if (h.left.length) return "assists"; mk2.forEach(function (x, j) { x.ast = h.own[j]; }); }
    }
    /* fouls: written incidents first, then free throws, then the rest on the floor */
    for (s = 0; s < 2; s++) {
      var pf = P[s], op = 1 - s, tr2 = all.filter(function (x) { return x.s === op && x.item && x.item.n; }), used = {}, fl = all.filter(function (x) { return x.s === op && x.first && x.dur > 5; });
      pf.forEach(function (p) { p.left = lite ? 5 : p.pf; p.lastF = 1e9; });
      all.forEach(function (x) { if (!x.inc) return; x.pf = x.pf || []; x.inc.l.forEach(function (e) { if (e.k !== "flag" && e.k !== "out") return; var p = pf.filter(function (z) { return z.id === e.who; })[0]; if (!p) return; if (p.left > 0 || lite) { x.pf.push(p); if (e.k === "out") p.lastF = x.u; if (!lite) p.left--; else if (e.k !== "out") p.left--; } }); });
      pf.forEach(function (p) { if (lite || p.pf < 6 || p.lastF < 1e9 || p.left < 1) return; var c = fl.filter(function (x) { return isOn(p, x) && !x.foul; }); if (!c.length) { bad = true; return; } var x = c[c.length - 1]; x.foul = p; p.left--; p.lastF = x.u; });
      if (bad) return "sixth foul";
      if (lite) { var cnt = {}; shuffle(tr2.slice(), R).concat(shuffle(fl.slice(), R).slice(0, 7 + Math.floor(R() * 5))).forEach(function (x, j) { var c = x["f" + s].filter(function (p) { return (cnt[p.n] || 0) < p.left && x.u < p.lastF; }); if (!c.length) return; var p = R.w(c, function (z) { return z.fr; }); cnt[p.n] = (cnt[p.n] || 0) + 1; if (j < tr2.length) x.by = p; else x.foul = p; }); continue; }
      h = hand(units(pf, function (p) { return p.left; }), tr2, function (p, x) { return isOn(p, x) && x.u < p.lastF; }); tr2.forEach(function (x, j) { x.by = h.own[j]; });
      var tos = all.filter(function (x) { return x.s === s && !x.item && x.first; });
      for (i = 0; i < h.left.length; i++) { pl = h.left[i]; var can = function (x) { return isOn(pl, x) && x.u < pl.lastF && !x.foul && !x.off; }, ca = fl.filter(can), cb = tos.filter(can); if (cb.length && (!ca.length || R() < 0.3)) R.pick(cb).off = pl; else if (ca.length) R.pick(ca).foul = pl; else return "fouls"; }
    }

    /* ---- write it all out ---- */
    var ev = [], score = [0, 0], run = [0, 0], tl = [6, 6], qi = 0, ck = 720, fouls = {}, lastS = -1;
    function log(s, c, t, d, kind, on) { ev.push({ q: qi + 1, c: c, s: s, t: t, h: score[0], a: score[1], d: d || [], sec: Math.max(0, ck - c), k: kind || "", on: on }); ck = Math.min(ck, c); }
    function pts(s, n) { score[s] += n; run[s] += n; run[1 - s] = 0; }
    function names(l) { return l.map(function (p) { return p.id; }); }
    function how(x, z) {
      var p = z.p, f = p.fx, put = !x.first && T() < 0.4;
      if (z.three) return "3-pointer " + T.pick(["from the left corner", "from the right corner", "from the left wing", "from the right wing", "from the top of the key", "from well beyond the arc"]);
      if (put) return f.energy ? T.pick(["putback dunk", "flying tip-in", "follow-up slam"]) : T.pick(["putback", "tip-in", "second-chance layup"]);
      return (f.lefty && T() < 0.5 ? "left-handed " : "") + (f.mid && T() < 0.55 ? T.pick(["mid-range jumper", "15-foot jumper", "jumper from the elbow", "baseline jumper"]) : f.fast && T() < 0.45 ? T.pick(["fast-break layup", "coast-to-coast layup", "layup at full speed"]) : p.big ? T.pick(["hook shot", "layup", "dunk", "short bank shot", "turnaround in the post", "layup"]) : T.pick(["pull-up jumper", "driving layup", "floater", "mid-range jumper", "layup", "fadeaway", "baseline jumper"]));
    }
    function sixth(p) { fouls[p.id] = (fouls[p.id] || 0) + 1; return fouls[p.id] === 6 ? ". That's six, and " + p.id + " has fouled out" : ""; }
    function foulText(p) { return sixth(p); }
    function fts(s, c, z, word) { z.seq.forEach(function (ok, j) { var d = [[z.p.id, "fta", 1]]; if (ok) { d.push([z.p.id, "ft", 1], [z.p.id, "pts", 1]); pts(s, 1); } log(s, c, z.p.id + (ok ? " makes " : " misses ") + (word || (z.n === 1 ? "the free throw" : "free throw " + (j + 1) + " of " + z.n)), d, ok ? "ft" : "miss"); }); }
    function rebound(x, c) {
      var ws = x.must ? x.s : 1 - x.s, l = x.reb, d = l.map(function (p) { return [p.id, x.must ? "orb" : "drb", 1]; }), u = names(l).filter(function (n, j, a) { return a.indexOf(n) === j; });
      log(ws, c, !l.length ? "Off the rim and out of bounds, " + NM[ws] + " ball" : u.length > 1 ? join(u) + T.pick([" come down with the rebound together", " go up together and both get credit for the rebound", " wrestle the rebound away"]).replace("both get", u.length > 2 ? "all get" : "both get") : u[0] + (l.length > 1 ? T.pick([" tips it to himself and gets the rebound", " taps it off the glass twice and pulls it in"]) : x.must ? " grabs the offensive rebound" : T.pick([" with the rebound", " pulls down the rebound", " rebounds", " cleans the glass"])), d, "reb");
    }
    function coach(n) { return /Star/.test(n) ? "Coach Star" : /Octo/.test(n) ? "Coach Octo" : n; }
    function incident(x) {
      var l = x.inc.l, D = x.pf.map(function (p) { sixth(p); return lite ? null : [p.id, "pf", 1]; }).filter(Boolean), by = {}, ord = [], out = [], tx = [], sd = -1, sides = {};
      function sideOf(n) { for (var s = 0; s < 2; s++) if (P[s].some(function (p) { return p.id === n; })) return s; var h = /Star/.test(n) ? "D" : /Octo/.test(n) ? "O" : ""; return h ? ((h === "D") === hd ? 0 : 1) : -1; }
      l.forEach(function (e) { var w = coach(e.who), s = sideOf(e.who); sides[s] = 1; if (e.k === "flag") tx.push("Flagrant foul on " + w); if (e.k === "tech") { if (!by[w]) { by[w] = 0; ord.push(w); } by[w]++; } if (e.k === "eject") out.push(w); if (e.k === "out") tx.push(w + " picks up his last foul and has fouled out"); });
      var ks = Object.keys(sides); if (ks.length === 1) sd = +ks[0];
      var called = ord.filter(function (w) { return /^(Def|Delay|Too)/.test(w); }), ppl = ord.filter(function (w) { return called.indexOf(w) < 0; }).map(function (w) { return (w === "Bench" ? "the bench" : w) + (by[w] > 1 ? " (" + by[w] + ")" : ""); });
      called.forEach(function (w) { tx.push((/^Def/.test(w) ? "Defensive 3 seconds" : /^Delay/.test(w) ? "Delay of game" : "Too many players on the floor") + ", technical foul"); });
      if (ppl.length) tx.push(ppl.length > 2 ? T.pick(["Tempers flare and everybody runs in! ", "They have to be pulled apart! ", "A scuffle breaks out! "]) + "Technical fouls on " + join(ppl) : ppl.length === 1 && /\(2\)$/.test(ppl[0]) ? "Two technical fouls on " + ppl[0].slice(0, -4) : "Technical foul" + (ppl.length > 1 ? "s" : "") + " on " + join(ppl));
      if (out.length) tx.push(join(out) + (out.length > 1 ? " are" : " is") + " ejected");
      log(sd, x.c, tx.join(". "), D, "tussle"); ev[ev.length - 1].fix = 1;
    }
    var xt = {}; P.forEach(function (ps) { ps.forEach(function (p) { xt[p.id] = p.extra3; }); });
    for (q = 0; q < nq; q++) {
      qi = q; ck = L[q]; var qg = Q[q], f0 = qg.filter(function (x) { return x.s >= 0; })[0]; if (q >= 4 || !q) { var big = function (l) { return l.slice().sort(function (a, z) { return (PN[ABA_POS[z.id]] || 3) - (PN[ABA_POS[a.id]] || 3) || a.n - z.n; })[0].id; }; }
      function sub(x) { for (var s = 0; s < 2; s++) { var u = subs[s][x.u]; if (!u) continue; var was = x.i ? qg[x.i - 1]["f" + s] : Q[q - 1][Q[q - 1].length - 1]["f" + s], inn = u.on.filter(function (p) { return was.indexOf(p) < 0; }), out = was.filter(function (p) { return u.on.indexOf(p) < 0; }); if (inn.length) log(s, u.c, names(inn).join(", ") + " in for " + names(out).join(", "), [], "sub", names(u.on)); } }
      if (q) sub(qg[0]);
      if (!q || q >= 4) log(f0.s, L[q], big(qg[0]["f" + f0.s]) + " wins the tip over " + big(qg[0]["f" + (1 - f0.s)]), [], "q"); else log(f0.s, L[q], "Start of the " + ORD[q] + " quarter", [], "q");
      for (i = 0; i < qg.length; i++) {
        var x = qg[i], z = x.item, d, c = x.c; s = x.s; if (i) sub(x);
        if (x.lone) { var lc = Math.min(ck, i ? qg[i - 1].e : L[q]); if (!x.lone.tech) log(1 - x.lone.p.si, lc, "Foul away from the ball. " + x.lone.p.id + " shoots one", [], "foul"); fts(x.lone.p.si, lc, x.lone, x.lone.tech ? "the technical free throw" : ""); }
        if (x.inc) { incident(x); continue; }
        if (x.foul) { var six = sixth(x.foul); log(1 - s, Math.min(ck, c + x.dur * (0.25 + T() * 0.3)), "Foul on " + x.foul.id + (six || ", " + NM[s] + " ball on the side"), lite ? [] : [[x.foul.id, "pf", 1]], "foul"); }
        c = Math.min(c, ck);
        if (!z) { // nobody wrote down turnovers, so these are only here to move the ball
          var h5 = R.w(x["f" + s], function (p) { return (0.4 + p.load / Math.max(1, p.min)) * (p.fx.bumbly ? 1.8 : 1); });
          if (x.off) { six = sixth(x.off); log(s, c, x.off.id + T.pick([" is called for a charge", " is called for an illegal screen", " pushes off and is called for the offensive foul"]) + six, [[x.off.id, "pf", 1]], "to"); }
          else if (T() < 0.55) log(1 - s, c, T.pick(x["f" + (1 - s)]).id + T.pick([" steals it from ", " picks the pocket of ", " jumps the pass from "]) + h5.id, [], "to");
          else log(s, c, T() < 0.12 ? "Shot clock violation" : h5.id + (h5.fx.bumbly ? T.pick([" trips over his own feet and loses it", " bumbles the ball out of bounds", " drops the pass"]) : T.pick([" throws it away", " travels", " loses it out of bounds", " steps out of bounds", " is called for 3 seconds"])), [], "to");
          continue;
        }
        var p = z.p, w = how(x, z), bz = i === qg.length - 1 && c < 1.5, rc = Math.max(0.1, Math.max(x.e, c - 0.7 - T() * 0.6)); d = [];
        if (rc > c) rc = c;
        if (z.t === "make") {
          var bef = score[s] - score[1 - s]; d.push([p.id, "fga", 1], [p.id, "fg", 1]); if (z.three) d.push([p.id, "tpa", 1], [p.id, "tp", 1]); d.push([p.id, "pts", z.three ? 3 : 2]); while (z.three && xt[p.id] > 0) { d.push([p.id, "tpa", 1]); xt[p.id]--; } if (x.ast && !lite) d.push([x.ast.id, "ast", 1]); if (z.one && x.by && !lite) d.push([x.by.id, "pf", 1]);
          pts(s, z.three ? 3 : 2); var ex = "", aft = score[s] - score[1 - s];
          if (bz) ex = q >= 3 && aft > 0 && bef <= 0 ? " AT THE BUZZER! " + NM[s] + " takes the lead!" : " just before the buzzer!"; else if (run[s] >= 9 && T() < 0.6) ex = ". That's a " + run[s] + "-0 run"; else if (aft === 0) ex = ". Tie game"; else if (aft > 0 && bef <= 0) ex = ". " + NM[s] + " takes the lead";
          if (z.one && x.by) six = sixth(x.by); else six = "";
          log(s, c, p.id + (z.three ? T.pick([" drills a ", " hits a ", " buries a ", " knocks down a "]) : T.pick([" scores on a ", " makes a ", " with the ", " finishes a "])) + w + (x.ast ? " (" + x.ast.id + " assists)" : "") + (z.one ? (x.by ? ", and " + x.by.id + " fouls on the shot" : ", and gets fouled") : "") + (six || ex), d, z.three ? "three" : "make");
          if (z.one) fts(s, c, z);
          if (run[s] >= 10 && tl[1 - s] > 0 && c > 20 && T() < 0.5) { tl[1 - s]--; run[s] = 0; log(1 - s, Math.min(ck, x.e), NM[1 - s] + " calls timeout", [], "time"); }
        } else if (z.t === "ft") {
          six = x.by ? sixth(x.by) : ""; w = z.n === 3 ? "3-point shot" : "shot";
          log(1 - s, c, (x.by ? x.by.id + " fouls " + p.id + (z.n === 3 || T() < 0.8 ? " on the " + w : " going for the loose ball") : p.id + " is fouled" + (z.n === 3 ? " on the 3-point shot" : "") + " and goes to the line") + six, x.by && !lite ? [[x.by.id, "pf", 1]] : [], "foul"); fts(s, c, z);
        } else {
          d.push([p.id, "fga", 1]); if (z.three) d.push([p.id, "tpa", 1]); while (z.three && xt[p.id] > 0) { d.push([p.id, "tpa", 1]); xt[p.id]--; }
          if (!z.three && T() < 0.12) { var bl = T.w(x["f" + (1 - s)], function (v) { return v.big ? 3 : 1; }); log(1 - s, c, bl.id + " blocks " + p.id + "'s " + w, d, "miss"); }
          else log(s, c, p.id + " misses a " + w + (bz ? " as time runs out" : ""), d, "miss");
        }
        if (z.end) rebound(x, rc);
      }
      for (s = 0; s < 2; s++) if (q === 2 && fix[s]) { score[s] -= fix[s]; log(s, 0, "The scorer's table looks it over and takes " + fix[s] + (fix[s] > 1 ? " points" : " point") + " off " + NM[s] + "'s score", [], "time"); }
      log(-1, 0, q > 3 ? "End of overtime" : "End of the " + ORD[q] + " quarter", [], "q"); ev[ev.length - 1].end = 1;
    }
    /* ---- check it against the original before showing anything ---- */
    var got = {}, sec = {}, on2 = [names(P[0].slice(0, 5)), names(P[1].slice(0, 5))], IX = { fg: 2, fga: 3, tp: 4, tpa: 5, ft: 6, fta: 7, drb: 8, orb: 9, ast: 10, pf: 11 };
    ev.forEach(function (e) { on2.forEach(function (l) { l.forEach(function (n) { sec[n] = (sec[n] || 0) + e.sec; }); }); e.d.forEach(function (v) { if (v[1] === "pts") return; got[v[0]] = got[v[0]] || {}; got[v[0]][v[1]] = (got[v[0]][v[1]] || 0) + v[2]; }); if (e.on) on2[e.s] = e.on; });
    var miss = ""; P.forEach(function (ps) { ps.forEach(function (p) { Object.keys(IX).forEach(function (n) { var v = p.r[IX[n]]; if (v !== null && v !== ((got[p.id] || {})[n] || 0)) miss = "check " + p.id + " " + n + " " + v + " " + ((got[p.id] || {})[n] || 0); }); if (!lite && Math.round((sec[p.id] || 0) / 60) !== p.r[1]) miss = "check minutes"; }); });
    if (miss) return miss; if (score[0] !== fin[0] || score[1] !== fin[1]) return "check score";
    info.tos = all.filter(function (x) { return x.s >= 0 && !x.item; }).length; info.unnamed = all.filter(function (x) { return x.item && x.item.n && !x.by; }).length; info.subs = ev.filter(function (e) { return e.k === "sub"; }).length; info.max = Math.max.apply(null, all.map(function (x) { return x.reb ? x.reb.length : 0; }));
    return { events: A.retime(ev, seed, NM), starters: [names(P[0].slice(0, 5)), names(P[1].slice(0, 5))], g: g, lite: lite, sides: P.map(function (ps) { return { list: ps.map(function (p) { return [p.id]; }) }; }) };
  }
  function build(y, g, info) {
    info = info || {}; info.why = [];
    for (var n = 0; n < 80; n++) { var r = attempt(y, g, ABA_SETTINGS.seed + "|replay|" + g.key + "|" + n, info, n); if (typeof r !== "string") { info.n = n; return r; } info.why.push(r); }
    return null;
  }
  return { build: build };
})();
if (typeof module !== "undefined") module.exports = ABAReplay;
