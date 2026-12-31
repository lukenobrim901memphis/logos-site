/* AFL FIELD - draws the plays on the "watch the game" page. It only draws what the play-by-play already says:
   nothing in here can change a score, a stat, or a play. */
var AFLField = (function () {
  "use strict";
  /* ---------- the moving picture: faces, a ball, and a view that follows it on a phone ---------- */
  var NS = "http://www.w3.org/2000/svg", CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mk(tag, at, up) { var n = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(function (k) { n.setAttribute(k, at[k]); }); if (up) up.appendChild(n); return n; }
  function dice(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); } // only for where to draw things, never for the game
  function initials(n) { return n.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2); }
  function Stage(svg, o) { // o: W and H of the picture, r the size of a face, near how much shows on a phone, src(name), color(side)
    var lay = {}, men = {}, ball = { x: o.W / 2, y: o.H / 2, z: 0 }, cam = { x: 0, w: o.W }, job = null, raf = 0, dead = false, stars = [], last = 0, me = {};
    svg.innerHTML = '<defs><clipPath id="fc" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath></defs>';
    ["back", "marks", "trail", "men", "top"].forEach(function (k) { lay[k] = mk("g", {}, svg); });
    var shade = mk("ellipse", { rx: o.r * 0.42, ry: o.r * 0.25, fill: "#000", "fill-opacity": 0.35 }, lay.top), bg = mk("g", {}, lay.top); o.ball(bg);
    function man(id, side) {
      var g = mk("g", { "class": "man" }, lay.men), c = o.color(side), u = o.src(id), m = { g: g, side: side, x: o.W / 2, y: o.H + o.r };
      mk("title", {}, g).textContent = id; mk("circle", { r: o.r * 1.17, fill: "#fff" }, g); mk("circle", { r: o.r * 1.08, fill: c[0] }, g);
      if (u) mk("image", { href: u, x: -o.r * 0.86, y: -o.r * 0.86, width: o.r * 1.72, height: o.r * 1.72, "clip-path": "url(#fc)", preserveAspectRatio: "xMidYMid slice" }, g);
      else mk("text", { "text-anchor": "middle", "dominant-baseline": "central", "class": "ini", "font-size": o.r, fill: o.ink(c[0]) }, g).textContent = initials(id);
      m.name = mk("text", { "text-anchor": "middle", "class": "nm" }, g); m.name.setAttribute("y", o.r * 1.2 + 0.2); m.name.setAttribute("dy", "0.85em"); m.name.textContent = id; return m;
    }
    function put() {
      Object.keys(men).forEach(function (id) { var m = men[id]; m.g.setAttribute("transform", "translate(" + m.x.toFixed(2) + " " + m.y.toFixed(2) + ")"); });
      var seen = []; stars.forEach(function (n) { // names that would land on each other: the second goes on top, a third waits
        var m = men[n]; if (!m) return; var wd = (cam.w / (svg.clientWidth || 800)) * 7, hit = function (y) { return seen.some(function (z) { return Math.abs(z[0] - m.x) < wd * (n.length + z[2]) / 2 + 0.4 && Math.abs(z[1] - y) < wd * 1.9; }); }, lo = m.y + o.r * 1.2 + wd, hi = m.y - o.r * 1.2 - wd * 0.6, up = hit(lo) && !hit(hi); m.name.style.visibility = hit(lo) && !up ? "hidden" : ""; m.name.setAttribute("y", up ? -(o.r * 1.2 + 0.4) : o.r * 1.2 + 0.2); m.name.setAttribute("dy", up ? 0 : "0.85em"); if (!hit(lo) || up) seen.push([m.x, up ? hi : lo, n.length]);
      });
      shade.setAttribute("cx", ball.x); shade.setAttribute("cy", ball.y + o.r * 0.35); bg.setAttribute("transform", "translate(" + ball.x.toFixed(2) + " " + (ball.y - ball.z).toFixed(2) + ")" + (ball.a ? " rotate(" + ball.a.toFixed(0) + ")" : ""));
    }
    function want() { return Math.max(0, Math.min(o.W - cam.w, ball.x - cam.w / 2)); }
    function look() { svg.setAttribute("viewBox", cam.x.toFixed(2) + " 0 " + cam.w + " " + o.H); }
    function at(k, t) { // where something is at time t, from its list of [time, x, y, height]
      var i = 0; while (i < k.length - 1 && k[i + 1][0] <= t) i++; var a = k[i], b = k[i + 1]; if (!b || t <= a[0]) return { x: a[1], y: a[2], z: 0 };
      var p = (t - a[0]) / (b[0] - a[0]), e = b[4] ? p : p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); return { x: a[1] + (b[1] - a[1]) * e, y: a[2] + (b[2] - a[2]) * e, z: (b[3] || 0) * 4 * p * (1 - p), a: b[3] && o.tilt ? Math.atan2(b[2] - a[2] - b[3] * 4 * (1 - 2 * p), b[1] - a[1]) * 57.3 : 0 };
    }
    function frame(now) {
      raf = 0; if (dead || !svg.isConnected) return; var dt = Math.min(60, now - last || 16); last = now;
      if (job) {
        var t = Math.min(1, (now - job.t0) / job.ms); Object.keys(job.m).forEach(function (id) { if (men[id]) { var z = at(job.m[id], t); men[id].x = z.x; men[id].y = z.y; } });
        if (job.b) { var q = at(job.b, t); ball = q; if (job.hold) for (var i = 0; i < job.hold.length; i++) { var h = job.hold[i]; if (t >= h[0] && t < h[1] && men[h[2]]) { ball = { x: men[h[2]].x + o.r * (h[3] || 0.8), y: men[h[2]].y + o.r * 0.7, z: 0 }; } } }
        if (job.fly) ball = job.fly(t);
        if (job.on) job.on(t, ball, men); while (job.cue.length && job.cue[0][0] <= t) job.cue.shift()[1](); if (t >= 1) { job = null; }
      }
      put(); var w = want(), d = w - cam.x; cam.x += d * (1 - Math.exp(-dt / 130)); if (Math.abs(d) < 0.05) cam.x = w; look(); if (job || Math.abs(d) >= 0.05) raf = requestAnimationFrame(frame);
    }
    me.at = at; me.lay = lay; me.men = men;
    me.ballAt = function () { return { x: ball.x, y: ball.y }; };
    me.size = function () { var w = svg.clientWidth || 800; cam.w = w < 640 ? o.near : o.W; svg.style.aspectRatio = cam.w + " / " + o.H; svg.style.setProperty("--px", cam.w / w); cam.x = want(); look(); };
    me.cast = function (list) { // list of [name, side]
      var keep = {}; list.forEach(function (z) { keep[z[0]] = 1; if (men[z[0]] && men[z[0]].side !== z[1]) { men[z[0]].g.remove(); delete men[z[0]]; } if (!men[z[0]]) men[z[0]] = man(z[0], z[1]); });
      Object.keys(men).forEach(function (n) { if (!keep[n]) { men[n].g.remove(); delete men[n]; } });
    };
    me.stars = function (l) { stars.forEach(function (n) { if (men[n]) men[n].g.classList.remove("star"); }); stars = l.filter(function (n) { return men[n]; }); stars.forEach(function (n) { men[n].g.classList.add("star"); lay.men.appendChild(men[n].g); }); };
    /* m: {name: [[t, x, y]...]}, b: the ball's own list, hold: [[from, to, name, side]] while someone has it, on(t, ball, men) every frame, cue: [[t, fn]] */
    me.spread = function (m, fixed, gap) { // nobody ends up standing on top of somebody else
      var l = Object.keys(m).filter(function (n) { return m[n].length; }).map(function (n) { var k = m[n][m[n].length - 1]; return { k: k, f: fixed[n] }; });
      for (var t = 0; t < 14; t++) for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) { var a = l[i], b = l[j], x = b.k[1] - a.k[1], y = b.k[2] - a.k[2], d = Math.sqrt(x * x + y * y); if (d >= gap || a.f && b.f) continue; if (d < 0.01) { x = 0.3; y = i % 2 ? 1 : -1; d = 1; } var p = (gap - d) / d * (a.f || b.f ? 1 : 0.5); if (!a.f) { a.k[1] -= x * p; a.k[2] -= y * p; } if (!b.f) { b.k[1] += x * p; b.k[2] += y * p; } }
      l.forEach(function (z) { if (!z.f) { z.k[1] = Math.max(o.r, Math.min(o.W - o.r, z.k[1])); z.k[2] = Math.max(o.r, Math.min(o.H - o.r * 1.4, z.k[2])); } });
    };
    me.flush = function () {
      if (job) { job.cue.forEach(function (c) { c[1](); }); var od = job; job = null; Object.keys(od.m).forEach(function (n) { if (men[n]) { var k = od.m[n][od.m[n].length - 1]; men[n].x = k[1]; men[n].y = k[2]; } }); if (od.fly) { ball = od.fly(1); ball.z = 0; } else if (od.end) ball = od.end; }
    };
    me.run = function (ms, z) {
      me.flush();
      Object.keys(z.m).forEach(function (n) { if (men[n]) z.m[n].unshift([0, men[n].x, men[n].y]); }); if (z.b) z.b.unshift([0, ball.x, ball.y]);
      job = { t0: performance.now(), ms: CALM ? 1 : Math.max(1, ms), m: z.m, b: z.b, hold: z.hold, on: z.on, fly: z.fly, cue: (z.cue || []).slice().sort(function (a, b) { return a[0] - b[0]; }), end: z.b ? { x: z.b[z.b.length - 1][1], y: z.b[z.b.length - 1][2], z: 0 } : null };
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    me.jump = function (pos, b) { job = null; Object.keys(pos).forEach(function (n) { if (men[n]) { men[n].x = pos[n][0]; men[n].y = pos[n][1]; } }); if (b) ball = { x: b[0], y: b[1], z: 0 }; cam.x = want(); put(); look(); };
    me.hideBall = function (h) { bg.style.display = shade.style.display = h ? "none" : ""; };
    me.stop = function () { dead = true; if (raf) cancelAnimationFrame(raf); }; return me;
  }
  function Flash(box, ink) { // the big words over the picture
    var t = 0, n = box; return { show: function (txt, c, ms) { clearTimeout(t); n.innerHTML = "<b></b>"; n.firstChild.textContent = txt; n.firstChild.style.cssText = c ? "background:" + c[0] + ";color:" + ink(c[0]) + ";border-color:" + (c[1] || c[0]) : ""; if (ms) t = setTimeout(function () { n.innerHTML = ""; }, ms); }, clear: function () { clearTimeout(t); n.innerHTML = ""; } };
  }
  var MID = 17, O = { M: "A", A: "M" };
  /* o: svg, box (for the big words), L and R (which team is on which side), cc colors, nm names, src, ink, grp */
  return function (o) {
    var S = Stage(o.svg, { W: 120, H: 34, r: 1.55, near: 54, tilt: true, src: o.src, ink: o.ink, color: function (s) { return o.cc[s]; }, ball: function (g) { mk("ellipse", { rx: 1.05, ry: 0.66, fill: "#7a3f1d", stroke: "#fff", "stroke-width": 0.18 }, g); mk("path", { d: "M-.45 0H.45M-.2 -.2V.2M.2 -.2V.2", stroke: "#fff", "stroke-width": 0.14 }, g); } }), F = Flash(o.box, o.ink), me = {}, from = null;
    function ax(t, p) { return 10 + (t === o.L ? p : 100 - p); } function dir(t) { return t === o.L ? 1 : -1; }
    (function () { // the grass
      var b = S.lay.back, k, h = ""; for (k = 0; k < 10; k++) h += '<rect x="' + (10 + k * 10) + '" width="10.05" height="34" fill="' + (k % 2 ? "#2f7044" : "#2a653d") + '"/>';
      [[o.L, 0, -90], [o.R, 110, 90]].forEach(function (z) { var c = o.cc[z[0]], n = o.nm[z[0]].toUpperCase(); h += '<rect x="' + z[1] + '" width="10" height="34" fill="' + c[0] + '"/><rect x="' + (z[1] ? 119 : 0) + '" width="1" height="34" fill="' + c[1] + '"/><text class="ez" x="' + (z[1] + 5) + '" y="17" transform="rotate(' + z[2] + " " + (z[1] + 5) + ' 17)" text-anchor="middle" dominant-baseline="central" font-size="4.6"' + (n.length > 9 ? ' textLength="30" lengthAdjust="spacingAndGlyphs"' : "") + ' fill="' + o.ink(c[0]) + '">' + n.replace(/&/g, "&amp;") + "</text>"; });
      for (k = 0; k <= 100; k += 5) h += '<line x1="' + (10 + k) + '" x2="' + (10 + k) + '" y1="0" y2="34" stroke="#fff" stroke-opacity="' + (k % 100 ? k % 10 ? 0.28 : 0.6 : 1) + '" stroke-width="' + (k % 100 ? 0.16 : 0.34) + '"/>';
      var d = ""; for (k = 1; k < 100; k++) if (k % 5) d += "M" + (10 + k) + " .4v1M" + (10 + k) + " 11.6v.9M" + (10 + k) + " 21.5v.9M" + (10 + k) + " 32.6v1"; h += '<path d="' + d + '" stroke="#fff" stroke-opacity=".45" stroke-width=".13"/>';
      for (k = 10; k < 100; k += 10) { var n = String(k > 50 ? 100 - k : k), f = k === 50 ? "" : k < 50 ? -1 : 1; [[30.2, 0], [3.8, 180]].forEach(function (z) { h += '<g transform="translate(' + (10 + k) + " " + z[0] + ") rotate(" + z[1] + ')" fill="#fff" fill-opacity=".8"><text class="yd" text-anchor="middle" dominant-baseline="central" font-size="2.6" x="0" textLength="3.4">' + n + "</text>" + (f ? '<path d="M' + f * (z[1] ? -1 : 1) * 2.5 + " -.55l" + f * (z[1] ? -1 : 1) * 0.9 + " .55l" + -f * (z[1] ? -1 : 1) * 0.9 + ' .55z"/>' : "") + "</g>"; }); }
      [0.45, 119.55].forEach(function (x) { h += '<path d="M' + x + ' 13.4v7.2" stroke="#ffd84a" stroke-width=".5" stroke-linecap="round"/><circle cx="' + x + '" cy="13.4" r=".6" fill="#ffd84a"/><circle cx="' + x + '" cy="20.6" r=".6" fill="#ffd84a"/>'; });
      b.innerHTML = h;
    })();
    function lines(st) { // where the drive started, the line of scrimmage, and the line to gain
      var g = S.lay.marks, h = ""; if (!st) { g.innerHTML = ""; from = null; return; } var x = ax(st.t, st.pos), d = dir(st.t); if (!from || from.t !== st.t) from = { t: st.t, x: x }; var a = Math.min(from.x, x), w = Math.abs(x - from.x);
      if (w > 0.5 && (x - from.x) * d > 0) h += '<rect x="' + a + '" width="' + w + '" height="34" fill="#fff" fill-opacity=".09"/><path d="M' + from.x + " 33.3H" + (x - d * 0.6) + '" stroke="#fff" stroke-width=".5"/><path d="M' + (x - d) + " 32.5l" + d + " .8l" + -d + ' .8z" fill="#fff"/>';
      if (st.pos + st.dist < 100) h += '<line x1="' + (x + d * st.dist) + '" x2="' + (x + d * st.dist) + '" y1="0" y2="34" stroke="#ffd84a" stroke-width=".34"/>'; h += '<line x1="' + x + '" x2="' + x + '" y1="0" y2="34" stroke="#9cc9ff" stroke-width=".34"/>'; g.innerHTML = h;
    }
    function form(t, x, on, who) { // both teams lined up: x is the ball, t has it
      var p = {}, d = dir(t), G = { QB: [], RB: [], WR: [], TE: [], OL: [] }, D = { big: [], mid: [], out: [] }, put = function (n, a, b) { p[n] = [Math.max(1.6, Math.min(118.4, a)), Math.max(1.8, Math.min(32.2, b))]; };
      on[t].forEach(function (n) { var g = o.grp(n); (G[g] || G.WR).push(n); }); if (!G.QB.length) { var q = who && on[t].indexOf(who) >= 0 ? who : (G.RB[0] || G.WR[0] || on[t][0]); Object.keys(G).forEach(function (k) { G[k] = G[k].filter(function (n) { return n !== q; }); }); if (q) G.QB = [q]; }
      var ln = G.OL.slice(), wr = G.WR.slice(), k; while (ln.length > 5) wr.push(ln.pop()); G.TE.forEach(function (n, i) { if (i < 2 && ln.length < 5) { if (i % 2) ln.unshift(n); else ln.push(n); } else wr.push(n); }); while (ln.length < 1 && wr.length) ln.push(wr.pop());
      ln.forEach(function (n, i) { put(n, x - d * 2, MID + (i - (ln.length - 1) / 2) * 3.6); }); G.QB.forEach(function (n, i) { put(n, x - d * (6.2 + i * 1), MID + i * 4); }); G.RB.forEach(function (n, i) { put(n, x - d * (8.4 - i % 2), MID + [4, -4, 8][i % 3]); });
      var wy = [4, 30, 8.6, 25.4, 12]; wr.forEach(function (n, i) { put(n, x - d * (i < 2 ? 2 : 3), wy[i % 5]); });
      on[O[t]].forEach(function (n) { var g = o.grp(n); (g === "OL" || g === "TE" && D.big.length < 3 ? D.big : g === "WR" ? D.out : D.mid).push(n); }); while (D.big.length > 4) D.mid.push(D.big.pop()); while (D.big.length < 1 && D.mid.length) D.big.push(D.mid.pop());
      D.big.forEach(function (n, i) { put(n, x + d * 2, MID + (i - (D.big.length - 1) / 2) * 4); }); D.mid.forEach(function (n, i) { put(n, x + d * 7, MID + (i - (D.mid.length - 1) / 2) * 6.5); }); D.out.forEach(function (n, i) { var y = i < Math.max(1, Math.min(2, wr.length)) ? wy[i] : [13, 21, 9][(i - 2 + 3) % 3]; put(n, x + d * (i < 2 ? 5 : 13), y); });
      return p;
    }
    function kickoff(t, x, on, who, back) { // spread across the field
      var p = {}, d = dir(t), a = on[t].filter(function (n) { return n !== who; }), b = on[O[t]].filter(function (n) { return n !== back; }); a.forEach(function (n, i) { p[n] = [x - d * 1.6, 3.2 + i * 27.6 / Math.max(1, a.length - 1)]; }); if (who) p[who] = [x - d * 6, MID + 1];
      b.forEach(function (n, i) { p[n] = [x + d * (14 + (i % 2) * 9), 4 + i * 26 / Math.max(1, b.length - 1)]; }); if (back) p[back] = [Math.max(3, Math.min(117, x + d * 60)), MID]; return p;
    }
    function cast(on, need) { // the seven on each side, plus anyone the play names
      var r = { M: on.M.filter(Boolean).slice(0, 7), A: on.A.filter(Boolean).slice(0, 7) }, all = need.map(function (z) { return z[0]; }); need.forEach(function (z) { var l = r[z[1]]; if (!z[0] || l.indexOf(z[0]) >= 0 || r[O[z[1]]].indexOf(z[0]) >= 0) return; if (l.length >= 7) for (var i = l.length - 1; i >= 0; i--) if (all.indexOf(l[i]) < 0) { l.splice(i, 1); break; } l.push(z[0]); });
      S.cast(r.M.map(function (n) { return [n, "M"]; }).concat(r.A.map(function (n) { return [n, "A"]; }))); return r;
    }
    function words(e) { // the big words, and whose colors they wear
      var T = function (t) { return o.cc[t]; }, up = e.t && O[e.t]; if (e.td) { var w = e.k === "c" || e.k === "r" || e.k === "fumble" && !e.lost ? e.t : e.k === "ko" || e.k === "punt" || e.k === "x" || e.k === "fumble" || e.k === "fg" ? up : e.t; return ["Touchdown, " + o.nm[w] + "!", T(w)]; }
      if (e.sf) return ["Safety!", T(up)]; if (e.k === "x") return ["Intercepted!", T(up)]; if (e.k === "fumble") return e.lost ? [o.nm[up] + " ball!", T(up)] : ["Fumble!", T(e.t)]; if (e.k === "fg") return e.good ? [e.y + " yards, good!", T(e.t)] : [e.res === "blocked" ? "Blocked!" : "No good" + (/wide|short|left|right/.test(e.res) ? ", " + e.res : ""), T(up)];
      if (e.k === "xp") return e.good ? null : ["Extra point no good", T(up)]; if (e.k === "two") return e.good ? ["Two points!", T(e.t)] : ["No good", T(up)]; if (e.down) return ["Turnover on downs", T(up)]; if (e.k === "s") return ["Sacked!", T(up)]; if (e.k === "punt" && e.res === "blocked") return ["Blocked punt!", T(up)];
      if (e.k === "eject") return ["Ejected!", T(e.t)]; if (e.k === "hurt") return [e.p + " is hurt", T(e.t)]; if (e.k === "timeout") return ["Timeout", T(e.t)]; if (e.k === "flag") return ["Flag", ["#ffd84a", "#111111"]]; if (e.k === "half") return ["Halftime", null]; if (e.k === "endq") return [e.q > 4 ? "End of overtime" : "End of the " + ["1st", "2nd", "3rd", "4th"][e.q - 1] + " quarter", null]; if (e.k === "final") return ["Final", null];
      if (e.from) return ["Trick play!", T(e.t)]; if (e.fake) return ["Fake punt!", T(e.t)]; return null;
    }
    /* everybody in place for the next play, with nothing moving */
    me.still = function (st, on) {
      S.lay.trail.innerHTML = ""; F.clear(); from = null; if (!st) { S.cast([]); S.stars([]); lines(null); S.jump({}, [60, MID]); S.hideBall(true); return; }
      S.hideBall(false); lines(st); var r = cast(on, []), x = ax(st.t, st.pos); S.jump(form(st.t, x, r), [x, MID]);
    };
    /* one step of the play-by-play. b4 is the down before it, st the down after it, id a number for the dice */
    me.play = function (e, b4, st, on, id, ms, done) { // done: update the score and the play-by-play, once the play is over
      var k = e.k, W = words(e), w8 = Math.max(700, ms * 1.15), say = function (t) { return W ? [[t, function () { F.show(W[0], W[1], 0); }]] : []; }; S.flush(); F.clear(); S.hideBall(false);
      if (!/^(ko|r|c|i|x|s|k|punt|fg|xp|two|fumble)$/.test(k)) { done(); if (W) F.show(W[0], W[1], k === "final" ? 0 : w8); if (k === "sub" || k === "start") { if (!st) return; var sr = cast(on, []), sp = form(st.t, ax(st.t, st.pos), sr), sm = {}; Object.keys(sp).forEach(function (n) { sm[n] = [[1, sp[n][0], sp[n][1]]]; }); S.lay.trail.innerHTML = ""; S.stars([]); S.run(ms * 0.8, { m: sm, b: [[1, ax(st.t, st.pos), MID]] }); } if (k === "flag") lines(st); return; }
      var t = e.t, u = O[t], d = dir(t), at = e.at || (b4 && b4.t === t ? b4 : null), rnd = function (z) { return dice(id * 7 + z); }, need = [[e.p, t], [e.d, k === "ko" || k === "punt" ? t : u], [e.d2, k === "x" ? t : u], [e.from, t], [e.r, k === "ko" || k === "punt" || k === "fumble" && e.lost || k === "fg" ? u : t], [e.r2, e.res === "fc" ? u : t]].filter(function (z) { return z[0]; });
      if (k === "fumble") { need = [[e.p, t], [e.r, e.lost ? u : t], [e.d, e.lost ? t : u], [e.ff, u]].filter(function (z) { return z[0]; }); }
      var R = cast(on, need), P = { m: {}, b: [], hold: [], cue: [] }, x, end, fin = {}, tr = null, set, A = 0.26, nx = e.n ? ax(e.n.t, e.n.pos) : null, seg = [], y0, L2 = function (n, l) { if (n) P.m[n] = P.m[n].concat(l); };
      if (k === "xp" || k === "two") x = ax(t, k === "two" ? 98 : 85); else if (k === "ko") x = ax(t, 35); else if (k === "fumble") x = S.ballAt().x; else x = at ? ax(t, at.pos) : S.ballAt().x; x = Math.max(0, Math.min(120, x));
      if (k === "fumble") { set = {}; } else set = k === "ko" ? kickoff(t, x, R, e.p, e.r) : form(t, x, R, e.p);
      if (k === "punt" || k === "fg" || k === "xp") { var hd = R[t].filter(function (n) { return n !== e.p; }), sp0 = k === "punt" ? 13 : 7; hd.forEach(function (n, i) { set[n] = k !== "punt" && i === hd.length - 1 ? [x - d * 6.6, MID + 1.6] : [x - d * 2, MID + (i - (hd.length - (k === "punt" ? 1 : 2)) / 2) * 3.8]; }); set[e.p] = [x - d * (sp0 + 2.5), MID - 2.2]; if (k === "punt" && e.r && set[e.r]) set[e.r] = [Math.max(3, Math.min(117, x + d * ((e.y || 40) + 1))), MID + (rnd(3) - 0.5) * 14]; if (k === "punt" && e.res === "fc" && e.r2 && set[e.r2]) set[e.r2] = [Math.max(3, Math.min(117, x + d * (e.y || 40))), MID + 3]; }
      Object.keys(set).forEach(function (n) { set[n] = [Math.max(1.6, Math.min(118.4, set[n][0])), set[n][1]]; P.m[n] = [[A * 0.8, set[n][0], set[n][1]], [A, set[n][0], set[n][1]]]; }); if (k === "fumble") Object.keys(S.men).forEach(function (n) { P.m[n] = []; if (S.men[n].y > 34) { S.men[n].x = x + (rnd(n.length) - 0.5) * 20; S.men[n].y = 4 + rnd(n.length + 9) * 26; } set[n] = [S.men[n].x, S.men[n].y]; });
      lines(k === "ko" || k === "xp" || k === "two" ? null : k === "fumble" ? b4 : at ? { t: t, pos: at.pos, dist: at.dist } : null); S.lay.trail.innerHTML = "";
      var qb = R[t].filter(function (n) { return o.grp(n) === "QB"; })[0], T = 0.86, ez = function (z, t2) { return dir(t2) > 0 ? 114 : 6; }, cl = function (z) { return Math.max(2, Math.min(118, z)); };
      if (k === "r" || k === "k" || k === "s" || k === "two" && e.run) {
        end = e.td || k === "two" && e.good ? ez(0, t) : k === "two" ? x + d * 1 : x + d * (e.y || 0); if (e.sf) end = d > 0 ? 7 : 113; y0 = k === "r" || k === "two" ? Math.max(3, Math.min(31, MID + (rnd(1) - 0.5) * (Math.abs(e.y || 2) > 8 ? 26 : 14))) : MID; var qs = qb && set[qb] || set[e.p], me1 = set[e.p];
        P.b = [[A * 0.8, x, MID], [A, x, MID], [A + 0.08, qs[0], qs[1], 0.6, 1]]; seg = [[A + 0.08, qs[0], qs[1]]]; if (qb && qb !== e.p && k !== "s") { P.b.push([A + 0.18, me1[0] + d * 1.5, (me1[1] + MID) / 2]); L2(e.p, [[A + 0.18, me1[0] + d * 1.5, (me1[1] + MID) / 2]]); seg = [[A + 0.18, me1[0] + d * 1.5, (me1[1] + MID) / 2]]; }
        if (k === "r" || k === "two") { L2(e.p, [[A + 0.32, x + d * 0.4, MID + (y0 - MID) * 0.6], [T, end, y0]]); P.b.push([A + 0.32, x + d * 0.4, MID + (y0 - MID) * 0.6], [T, end, y0]); seg.push([A + 0.32, x + d * 0.4, MID + (y0 - MID) * 0.6], [T, end, y0]); } else { L2(e.p, [[T, end, y0]]); P.b.push([T, end, y0]); seg.push([T, end, y0]); }
        P.hold.push([A + (qb && qb !== e.p && k !== "s" ? 0.18 : 0.08), 1.01, e.p, d * 0.7]); fin = { p: e.p, x: end, y: y0, d: e.d, d2: e.d2, side: t };
      } else if (k === "c" || k === "i" || k === "x" || k === "two") {
        var q = set[e.p] || [x - d * 6, MID], rs = set[e.r] || [x, 6], cy = Math.max(3, Math.min(31, rs[1] + (rnd(1) - 0.5) * 12)), cat, C = 0.6; end = null;
        if (k === "c" || k === "two") { end = e.td || k === "two" && e.good ? ez(0, t) : k === "two" ? ez(0, t) : x + d * e.y; var tot = Math.abs(end - x); cat = e.td || tot > 3 ? x + (end - x) * (e.td && tot < 12 ? 1 : 0.45 + 0.5 * rnd(2)) : end; }
        else if (k === "i") cat = x + d * Math.min(8 + rnd(2) * 20, d > 0 ? 116 - x : x - 4); else { end = e.td ? ez(0, u) : nx !== null ? nx : x + d * 12; cat = cl(end + d * (e.td ? e.y || 20 : Math.max(0, e.y))); }
        P.b = [[A * 0.8, x, MID], [A, x, MID], [A + 0.06, q[0], q[1], 0.6, 1], [A + 0.16, q[0] - d * 0.8, q[1]], [C, cat, cy, 1.5 + Math.min(9, Math.abs(cat - q[0]) * 0.22), 1]]; P.hold.push([A + 0.06, A + 0.16, e.p, d * 0.7]); L2(e.p, [[A + 0.16, q[0] - d * 0.8, q[1]]]); seg = [[A + 0.16, q[0] - d * 0.8, q[1]], [C, cat, cy, 1.5 + Math.min(9, Math.abs(cat - q[0]) * 0.22), 1]];
        if (e.r) L2(e.r, [[A + 0.05, rs[0] + d * 1, rs[1]], [C, cat + (k === "x" ? d * 2 : 0), cy + (k === "x" ? 2 : 0)]]); var good = k === "c" || k === "two" && e.good;
        if (good) { y0 = Math.max(3, Math.min(31, cy + (MID - cy) * rnd(4) * 0.6)); if (Math.abs(end - cat) > 0.6) { L2(e.r, [[T, end, y0]]); P.b.push([T, end, y0]); seg.push([T, end, y0]); } else y0 = cy; P.hold.push([C, 1.01, e.r, d * 0.7]); fin = { p: e.r, x: end, y: y0, d: e.d, side: t }; }
        else if (k === "i" || k === "two") { P.b.push([C + 0.12, cat + d * 2.4, cy + 1.6, 0.7, 1]); if (e.d) L2(e.d, [[C, cat - d * 0.2, cy + 2.4]]); fin = { x: cat, y: cy, side: t, loose: 1, keep: [e.r, e.d] }; }
        else { y0 = Math.max(3, Math.min(31, cy + (rnd(5) - 0.5) * 12)); L2(e.d, [[C, cat, cy], [T, end, y0]]); P.b.push([T, end, y0]); seg.push([T, end, y0]); P.hold.push([C, 1.01, e.d, -d * 0.7]); fin = { p: e.d, x: end, y: y0, d: e.d2, side: u, keep: [e.r] }; }
      } else if (k === "ko" || k === "punt") {
        var kx = k === "ko" ? x : x - d * 12, C2 = 0.6, blk = e.res === "blocked", land, ry2 = e.r && set[e.r] ? set[e.r][1] : MID + (rnd(2) - 0.5) * 16; if (k === "ko") { P.b = [[A * 0.8, x, MID], [A + 0.08, x, MID]]; L2(e.p, [[A + 0.08, x - d * 0.6, MID]]); } else { P.b = [[A * 0.8, x, MID], [A, x, MID], [A + 0.07, kx, MID - 1, 0.8, 1]]; L2(e.p, [[A + 0.09, kx, MID - 1]]); }
        end = e.td ? ez(0, u) : nx !== null ? nx : k === "ko" ? x + d * 45 : x + d * (e.y || 38); if (k === "ko") land = e.res === "ret" ? (e.td ? x + d * Math.min(68, e.y - 35) : end + d * e.y) : e.res === "onside" ? end : e.res === "tb" || e.res === "kneel" ? (d > 0 ? 115 : 5) : e.res === "out" ? end : end; else land = blk ? x - d * 4 : e.res === "tb" ? (d > 0 ? 114 : 6) : e.res === "ret" ? (e.td ? x + d * (e.y || 40) : end + d * (e.ry || 0)) : end; land = cl(land); if (e.res === "out") ry2 = rnd(6) < 0.5 ? 0.6 : 33.4;
        if (e.res === "onside") C2 = 0.5; var hi = blk || e.res === "onside" ? 1.5 : 10, bt = P.b[P.b.length - 1][0]; seg = [[bt, P.b[P.b.length - 1][1], P.b[P.b.length - 1][2]], [C2, land, ry2, hi, 1]]; P.b.push([C2, land, ry2, hi, 1]); var who = e.res === "fc" && e.r2 ? e.r2 : e.res === "ret" || e.res === "fc" || e.res === "tb" && k === "punt" || e.res === "kneel" ? e.r : e.res === "downed" ? e.r2 : null;
        if (blk && e.d) who = null; if (who) { L2(who, [[C2, land - d * (e.res === "tb" ? 5 : 0), ry2]]); if (e.res !== "tb") P.hold.push([C2, 1.01, who, -d * 0.7]); }
        if (e.res === "ret") { y0 = Math.max(3, Math.min(31, ry2 + (rnd(7) - 0.5) * 18)); L2(e.r, [[T + 0.04, end, y0]]); P.b.push([T + 0.04, end, y0]); seg.push([T + 0.04, end, y0]); fin = { p: e.r, x: end, y: y0, d: e.d, side: u }; } else fin = { p: who, x: land, y: ry2, side: u, loose: !who, far: 1 };
      } else if (k === "fg" || k === "xp") {
        var hx = x - d * 7, gx = d > 0 ? 119.5 : 0.5, ok = e.good, bl = e.res === "blocked", gy = ok ? MID + (rnd(1) - 0.5) * 3 : /left/.test(e.res) ? MID - d * 6.2 : /right/.test(e.res) ? MID + d * 6.2 : MID + (rnd(1) < 0.5 ? -6 : 6), sh = /short/.test(e.res) ? 6 : 0, up2 = Math.min(11, 4 + Math.abs(gx - hx) * 0.16);
        P.b = [[A * 0.8, x, MID], [A, x, MID], [A + 0.07, hx, MID, 0.6, 1], [A + 0.13, hx, MID]]; L2(e.p, [[A + 0.13, hx - d * 0.8, MID - 0.6]]); seg = [[A + 0.13, hx, MID]]; if (bl) { P.b.push([A + 0.2, x + d, MID, 1, 1], [0.7, x - d * 5, MID + 6, 1, 1]); seg = []; } else { P.b.push([0.8, gx - d * sh, gy, up2, 1]); seg.push([0.8, gx - d * sh, gy, up2, 1]); } fin = { stay: 1 }; T = 0.8;
        if (e.td && e.r) { L2(e.r, [[0.7, x - d * 5, MID + 6], [0.9, ez(0, u), MID + 8]]); P.b.push([0.9, ez(0, u), MID + 8]); P.hold.push([0.7, 1.01, e.r]); }
      } else if (k === "fumble") {
        var f0 = S.ballAt(), sx = Math.max(4, Math.min(116, f0.x + (rnd(1) - 0.5) * 6)), sy = Math.max(3, Math.min(31, f0.y + (rnd(2) - 0.5) * 12)); end = e.td ? ez(0, e.lost ? u : t) : nx !== null ? nx : sx; if (!e.ry && !e.td) end = nx !== null ? nx : sx; if (!e.ry && !e.td && nx !== null) sx = cl(nx); y0 = Math.max(3, Math.min(31, sy + (rnd(3) - 0.5) * 8)); if (!e.ry && !e.td) y0 = sy;
        P.b = [[0.3, sx, sy, 1.6, 1], [0.45, sx, sy]]; seg = [[0.45, sx, sy]]; if (e.r) { L2(e.r, [[0.45, sx, sy], [T, end, y0]]); P.b.push([T, end, y0]); P.hold.push([0.45, 1.01, e.r, 0.7]); if (e.ry || e.td) seg.push([T, end, y0]); } fin = { p: e.r, x: end, y: y0, d: e.d, side: e.lost ? u : t, keep: [e.p] };
      }
      // everyone else: chase the ball, or block for it
      var used = {}; [fin.p, fin.d, fin.d2].concat(fin.keep || []).forEach(function (n) { if (n) used[n] = 1; }); if (k !== "r" && k !== "k" && k !== "s") used[e.p] = 1;
      if (!fin.stay) { var fd = dir(fin.side || t); if (fin.d && fin.p && P.m[fin.d]) L2(fin.d, [[T, cl(fin.x + fd * 1.9), fin.y + 1.3]]); if (fin.d2 && P.m[fin.d2]) L2(fin.d2, [[T, cl(fin.x + fd * 0.6), fin.y - 2.7]]);
        var i = 0; Object.keys(P.m).forEach(function (n) { if (used[n]) return; var a = set[n], mine = S.men[n].side === fin.side, far = Math.abs(fin.x - a[0]), z = 4.6 + (i % 4) * 1.9, an = i * 2.4 + rnd(8) * 6, tx = fin.x + Math.cos(an) * z + (mine ? -fd * 2 : fd * 2), ty = fin.y + Math.sin(an) * z, w = e.td ? 0.55 : far > 28 ? 0.62 : far > 12 ? 0.72 : 0.6; i++; if (mine && o.grp(n) === "OL" && !fin.far && k !== "fumble") w *= 0.55; if (n === qb && !fin.far) w = 0.12; L2(n, [[A + 0.12, a[0] + (S.men[n].side === t ? d : -d) * 0.5, a[1]], [T + 0.05, cl(a[0] + (tx - a[0]) * w), Math.max(2, Math.min(32, a[1] + (ty - a[1]) * w))]]); }); }
      if (!fin.stay) S.spread(P.m, used, 3.3);
      Object.keys(P.m).forEach(function (n) { var l = P.m[n]; if (!l.length) { l.push([1, set[n][0], set[n][1]]); return; } var z = l[l.length - 1]; if (z[0] < 1) l.push([1, z[1], z[2]]); });
      var lb = P.b[P.b.length - 1]; if (lb[0] < 1) P.b.push([1, lb[1], lb[2]]);
      // the line the ball took: dotted in the air, solid on the ground
      if (seg.length > 1) { var pts = [], c = o.cc[fin.side || t], ln = ["#fff", 0.34], g = S.lay.trail; seg.slice(1).forEach(function (b, j) { var a = seg[j], air = !!b[3], ds = [], n; for (n = 0; n <= 16; n++) { var p = n / 16; ds.push([a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p - (b[3] || 0) * 4 * p * (1 - p)]); } pts.push({ d: ds, n: mk("path", { fill: "none", stroke: ln[0], "stroke-width": ln[1], "stroke-opacity": 0.85, "stroke-linecap": "round", "stroke-dasharray": air ? ".1 .9" : "none" }, g) }); });
        P.on = function (t) { pts.forEach(function (z) { var s = ""; z.d.forEach(function (q, j) { if (q[0] <= t) s += (j ? "L" : "M") + q[1].toFixed(2) + " " + q[2].toFixed(2); }); z.n.setAttribute("d", s); }); }; }
      S.stars([e.p, e.from, k === "ko" && e.res === "tb" ? null : e.r, k === "x" || k === "s" ? e.d : null, e.res === "fc" || e.res === "downed" ? e.r2 : null, e.d].filter(Boolean).slice(0, 4)); P.cue = say(e.from || e.fake ? A + 0.05 : k === "x" ? 0.6 : k === "fumble" ? 0.2 : 0.8); P.cue.push([k === "fg" || k === "xp" ? 0.8 : T, done]); S.run(ms, P);
    };
    me.size = S.size; me.stop = function () { S.stop(); F.clear(); }; S.size(); return me;
  };
})();
