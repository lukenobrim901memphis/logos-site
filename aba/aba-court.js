/* ABA COURT - draws the plays on the "watch the game" page, on the living room rug with the lines in tape.
   The shots, passes that led to baskets, rebounds, steals and fouls are the ones in the play-by-play. The passes in between and
   where everybody stands are made up. Nothing in here can change a score, a stat, or a play. */
var ABACourt = (function () {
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
  var X0 = 3, MY = 27; // the floor is 94 by 50 feet with 3 feet or so around it
  /* ---------- the rug ---------- */
  var RED = "#b8452f", NAVY = "#1b2033", CREAM = "#cfc2a2", TAN = "#8c5f49", GOLD = "#b08a3c", WINE = "#7d2730", TEAL = "#2f5f78", ROSE = "#c77a68", GRAY = "#8f8b80", DARK = "#2c211d";
  function poly(p, f, x) { return '<path d="M' + p.map(function (q) { return q[0].toFixed(2) + " " + q[1].toFixed(2); }).join("L") + 'Z" fill="' + f + '"' + (x || "") + "/>"; }
  function put(x, y, s, a, g) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ") rotate(" + (a || 0) + ')">' + g + "</g>"; }
  function bloom(c, m, n) { var h = "", k; for (k = 0; k < (n || 8); k++) h += '<path transform="rotate(' + k * 360 / (n || 8) + ')" d="M0 -.35L.42 -.95L.3 -1.45H-.3L-.42 -.95Z" fill="' + c + '"/>'; return h + '<path d="M-.4 0L0 -.4L.4 0L0 .4Z" fill="' + m + '"/>'; }
  function tile(b, i, c, m) { var h = "", k; for (k = -4; k <= 4; k++) h += '<path d="M' + (k * 0.6 - 0.3) + " -2.6l.3 -.4l.3 .4zM" + (k * 0.6 - 0.3) + ' 2.6l.3 .4l.3 -.4z" fill="' + b + '"/><path d="M-2.6 ' + (k * 0.6 - 0.3) + "l-.4 .3l.4 .3zM2.6 " + (k * 0.6 - 0.3) + 'l.4 .3l-.4 .3z" fill="' + b + '"/>'; return h + '<rect x="-2.7" y="-2.7" width="5.4" height="5.4" fill="' + b + '"/><rect x="-2.2" y="-2.2" width="4.4" height="4.4" fill="' + i + '"/>' + poly([[-2.1, -0.9], [-0.9, -2.1], [0.9, -2.1], [2.1, -0.9], [2.1, 0.9], [0.9, 2.1], [-0.9, 2.1], [-2.1, 0.9]], CREAM) + poly([[-1.8, -0.75], [-0.75, -1.8], [0.75, -1.8], [1.8, -0.75], [1.8, 0.75], [0.75, 1.8], [-0.75, 1.8], [-1.8, 0.75]], DARK) + '<g transform="scale(1.08)">' + bloom(c, m) + "</g>"; }
  function bird(c) { return '<path d="M-1.6 -.9H-.6V-.4H.2V-1H1.5V-.4H.9V.1H1.5V.9H.3V.4H-.5V1H-1.6V.4H-1V-.3H-1.6Z" fill="' + c + '"/>'; }
  function branch(c) { return '<path d="M-.2 1.7V-1.7H.2V1.7ZM-1.7 -1.5H-1.3L-.2 -.3V.2ZM1.7 -1.5H1.3L.2 -.3V.2ZM-1.7 -.3H-1.3L-.2 .9V1.4ZM1.7 -.3H1.3L.2 .9V1.4Z" fill="' + c + '"/>'; }
  function star(c) { return '<path d="M0 -1.5L.4 -.6L1.2 -1.1L.8 -.3L1.6 0L.8 .3L1.2 1.1L.4 .6L0 1.5L-.4 .6L-1.2 1.1L-.8 .3L-1.6 0L-.8 -.3L-1.2 -1.1L-.4 -.6Z" fill="' + c + '"/><circle r=".35" fill="' + WINE + '"/>'; }
  function medal() {
    var Q = [[13.4, 0], [8.6, 3.2], [7.6, 3.2], [7.6, 6.4], [3.7, 6.4], [3.7, 7.6], [0, 11.2]], P = Q.concat(Q.slice(0, -1).reverse().map(function (q) { return [-q[0], q[1]]; })), a = P.concat(P.slice(1, -1).reverse().map(function (q) { return [q[0], -q[1]]; })), sc = function (k, d) { return a.map(function (q) { return [q[0] * k - (q[0] > 0 ? d : q[0] < 0 ? -d : 0), q[1] * k - (q[1] > 0 ? d : q[1] < 0 ? -d : 0)]; }); }, k;
    var h = poly(a, TAN) + poly(sc(0.98, 0.35), CREAM) + poly(sc(0.96, 0.85), DARK) + poly(sc(0.95, 1.05), RED); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (z) { h += put(z[0] * 4.9, z[1] * 4.1, 0.72, 0, bloom(GRAY, DARK)); });
    [[8.6, 0, 90], [-8.6, 0, -90], [0, -7.6, 0], [0, 7.6, 180]].forEach(function (z, i) { h += put(z[0], z[1], 1, z[2], '<path d="M0 -2.2L1.5 -.6L1 .1L1.5 .6L1 1.6H-1L-1.5 .6L-1 .1L-1.5 -.6Z" fill="' + (i < 2 ? TAN : GOLD) + '"/><path d="M0 -1.7L.55 -1V1.3H-.55V-1Z" fill="' + CREAM + '"/><path d="M0 -1.2L.3 -.8V1H-.3V-.8Z" fill="' + (i < 2 ? "#35478a" : GRAY) + '"/>'); });
    var o = function (x, y, c) { return poly([[-x, -y * 0.5], [-x * 0.75, -y * 0.5], [-x * 0.75, -y * 0.8], [-x * 0.45, -y * 0.8], [-x * 0.45, -y], [x * 0.45, -y], [x * 0.45, -y * 0.8], [x * 0.75, -y * 0.8], [x * 0.75, -y * 0.5], [x, -y * 0.5], [x, y * 0.5], [x * 0.75, y * 0.5], [x * 0.75, y * 0.8], [x * 0.45, y * 0.8], [x * 0.45, y], [-x * 0.45, y], [-x * 0.45, y * 0.8], [-x * 0.75, y * 0.8], [-x * 0.75, y * 0.5], [-x, y * 0.5]], c); };
    h += o(6.1, 5.3, GOLD) + o(5.7, 4.9, DARK); for (k = 0; k < 8; k++) { var an = k * Math.PI / 4; h += put((Math.cos(an) * 3.9).toFixed(2), (Math.sin(an) * 3.3).toFixed(2), 1, k * 45 + 90, '<path d="M-1.2 .5L-1.3 -.3L-.7 -.2L-.6 -.8H.6L.7 -.2L1.3 -.3L1.2 .5L.5 .9H-.5Z" fill="' + CREAM + '"/>'); }
    return h + put(0, 0, 1.55, 0, bloom(WINE, WINE)) + put(0, 0, 1.55, 22.5, bloom("#9b3a3f", WINE)) + '<rect x="-.12" y="-2" width=".24" height="4" fill="' + CREAM + '"/><rect x="-2" y="-.12" width="4" height=".24" fill="' + CREAM + '"/><rect x="-.95" y="-.95" width="1.9" height="1.9" fill="#35478a"/><rect x="-.5" y="-.5" width="1" height="1" fill="' + CREAM + '"/><rect x="-.25" y="-.25" width=".5" height=".5" fill="#35478a"/>';
  }
  function rug() {
    var h = '<rect width="100" height="54" fill="#5b3524"/>', k, j; for (k = 0; k < 90; k++) h += '<path d="M1.4 ' + (0.3 + k * 0.6) + "L" + (0.1 + dice(k) * 0.5) + " " + (0.2 + k * 0.6 + dice(k + 200) * 0.4) + "M98.6 " + (0.3 + k * 0.6) + "L" + (99.9 - dice(k + 400) * 0.5) + " " + (0.2 + k * 0.6 + dice(k + 600) * 0.4) + '" stroke="#d8ccb0" stroke-width=".28"/>'; // the fringe
    var band = function (i, w, c) { h += '<rect x="' + (1.2 + i) + '" y="' + i * 0.9 + '" width="' + (97.6 - 2 * i) + '" height="' + (54 - 1.8 * i) + '" fill="' + c + '"/>'; }; band(0, 0, RED); band(2.5, 0, DARK); band(2.7, 0, "#21364a"); band(5, 0, DARK); band(5.2, 0, RED); band(7.5, 0, CREAM); band(7.75, 0, DARK); band(8.05, 0, NAVY);
    h += '<rect x="8.85" y="6.9" width="82.3" height="40.2" fill="none" stroke="' + DARK + '" stroke-width=".3" stroke-dasharray=".35 .35"/>';
    var cs = [CREAM, GOLD, WINE, ROSE, NAVY, GOLD, CREAM, TEAL], ring = function (i, n, m, s, fn) { var x0 = 1.2 + i, y0 = i * 0.9; for (k = 0; k < n; k++) { var x = x0 + (k + 0.5) * (100 - 2 * x0) / n; h += put(x.toFixed(2), y0.toFixed(2), s, 180, fn(k)) + put(x.toFixed(2), (54 - y0).toFixed(2), s, 0, fn(k + 3)); } for (k = 1; k < m; k++) { var y = y0 + k * (54 - 2 * y0) / m; h += put(x0.toFixed(2), y.toFixed(2), s, 90, fn(k + 1)) + put((100 - x0).toFixed(2), y.toFixed(2), s, -90, fn(k + 5)); } };
    ring(1.25, 34, 18, 0.6, function (k) { return branch(cs[(k * 3) % 8]); }); ring(3.85, 27, 14, 0.66, function (k) { return k % 2 ? star([CREAM, GOLD, GRAY][k % 3]) : bloom([TEAL, WINE, GRAY][k % 3], CREAM, 6); }); ring(6.35, 32, 16, 0.6, function (k) { return branch(cs[(k * 5 + 2) % 8]); });
    [22.5, 50, 77.5].forEach(function (x) { h += put(x, 27, 1, 0, medal()); });
    [9.7 + 3, 36.2, 63.8, 87.3].forEach(function (x, i) { [[12, 0], [42, 1]].forEach(function (z) { h += put(x, z[0], 0.98, 0, tile([TAN, GOLD, ROSE, TAN][(i + z[1]) % 4], [TEAL, CREAM, WINE, TEAL][(i + 2 * z[1]) % 4], [RED, CREAM, GOLD, WINE][(i + z[1]) % 4], z[1] ? CREAM : RED)); }); });
    [[36.2, 27], [63.8, 27]].forEach(function (z, i) { h += put(z[0], 21, 0.62, 0, tile(ROSE, NAVY, CREAM, RED)) + put(z[0], 33, 0.62, 0, tile(TAN, TEAL, GOLD, RED)) + put(z[0], 27, 0.8, 0, branch(i ? GRAY : TAN)); });
    var sp = [], bad = function (x, y) { return [22.5, 50, 77.5].some(function (m) { return Math.abs(x - m) / 15 + Math.abs(y - 27) / 13.4 < 1.12 || Math.abs(x - m) < 9.4 && Math.abs(y - 27) < 8; }) || [12.7, 36.2, 63.8, 87.3].some(function (m) { return Math.abs(x - m) < 4.6 && (Math.abs(Math.abs(y - 27) - 15) < 4.4 || Math.abs(m - 50) < 20 && Math.abs(m - x) < 3 && Math.abs(y - 27) < 9); }); };
    for (j = 0; j < 11; j++) for (k = 0; k < 24; k++) { var x = 11 + k * 3.4 + (j % 2) * 1.5, y = 9 + j * 3.6; if (x < 89.5 && !bad(x, y)) sp.push([x, y]); } sp.forEach(function (q, i) { var d = Math.floor(dice(i + 3) * 9), x = q[0] + (dice(i + 50) - 0.5) * 0.8, y = q[1] + (dice(i + 90) - 0.5) * 0.8; h += put(x.toFixed(2), y.toFixed(2), d < 5 ? 0.72 : 0.62, d < 4 ? (d % 2) * 90 : 0, d < 4 ? bird([RED, ROSE, RED, TEAL][d]) : d < 8 ? bloom([CREAM, ROSE, GRAY, GOLD][d - 4], DARK) : branch(TAN)); });
    return h;
  }
  /* ---------- the tape ---------- */
  function strip(x1, y1, x2, y2, n) { // one piece of tape, never quite straight, with torn ends
    var L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), ux = (x2 - x1) / L, uy = (y2 - y1) / L, w = 0.36, a = 0.3 + dice(n) * 0.35, b = 0.3 + dice(n + 70) * 0.35, of = (dice(n + 30) - 0.5) * 0.22, of2 = (dice(n + 40) - 0.5) * 0.22, P = function (t, s) { var o = of + (of2 - of) * t / L; return [x1 + ux * t - uy * (s + o), y1 + uy * t + ux * (s + o)]; };
    var p = [P(-a, -w), P(L + b, -w), P(L + b + 0.12, -w * 0.4), P(L + b - 0.05, 0.05), P(L + b + 0.1, w), P(-a - 0.08, w), P(-a + 0.1, w * 0.3), P(-a - 0.1, -w * 0.3)]; return poly(p.map(function (q) { return [q[0] + 0.06, q[1] + 0.14]; }), "#000", ' fill-opacity=".35"') + poly(p, n % 3 ? "#efe7d3" : "#f5eedd");
  }
  function tape() {
    var h = "", n = 1, go = function (l) { for (var i = 1; i < l.length; i++) h += strip(l[i - 1][0], l[i - 1][1], l[i][0], l[i][1], n++); };
    go([[3, 2], [34, 2]]); go([[34, 2], [66, 2]]); go([[66, 2], [97, 2]]); go([[97, 2], [97, 52]]); go([[97, 52], [60, 52]]); go([[60, 52], [28, 52]]); go([[28, 52], [3, 52]]); go([[3, 52], [3, 2]]); go([[50, 2], [50, 52]]); go([[45.4, 23.4], [48.2, 21], [51.8, 21], [54.6, 23.4], [54.6, 30.6], [51.8, 33], [48.2, 33], [45.4, 30.6], [45.4, 23.4]]);
    [[3, 1], [97, -1]].forEach(function (z) { var a = z[0], d = z[1], H = a + d * 5.25; go([[a, 5], [H + d * 9, 5], [H + d * 23.4, 18], [H + d * 23.4, 36], [H + d * 9, 49], [a, 49]]); go([[a, 19], [a + d * 19, 19], [a + d * 19, 35], [a, 35]]); h += strip(a + d * 4, 24, a + d * 4, 30, n++).replace(/#f\w+|#e\w+/, "#2f6fb5"); h += '<circle cx="' + (H + 0.1) + '" cy="27.2" r="1.05" fill="none" stroke="#000" stroke-opacity=".4" stroke-width=".4"/><circle cx="' + H + '" cy="27" r="1.05" fill="none" stroke="#ff6a2b" stroke-width=".42"/>'; });
    return h;
  }
  var floor = null; // drawn once into a picture, so a phone can slide it around easily
  function lay(done) {
    if (floor) { done(floor); return; } var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 54" width="2000" height="1080">' + rug() + "</svg>", i = new Image();
    i.onload = function () { try { var c = document.createElement("canvas"), g = c.getContext("2d"), y, x; c.width = 2000; c.height = 1080; g.drawImage(i, 0, 0, 2000, 1080); for (y = 0; y < 1080; y += 4) { g.fillStyle = "rgba(0,0,0," + (0.1 + dice(y) * 0.1).toFixed(3) + ")"; g.fillRect(0, y, 2000, 1); g.fillStyle = "rgba(255,240,215," + (dice(y + 5) * 0.06).toFixed(3) + ")"; g.fillRect(0, y + 2, 2000, 1); } for (x = 0; x < 2000; x += 5) { g.fillStyle = "rgba(0,0,0,.07)"; g.fillRect(x, 0, 1, 1080); } g.fillStyle = "rgba(14,14,24,.2)"; g.fillRect(28, 0, 1944, 1080); var t = new Image(); t.onload = function () { g.drawImage(t, 0, 0, 2000, 1080); floor = c.toDataURL("image/jpeg", 0.9); done(floor); }; t.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 54" width="2000" height="1080">' + tape() + "</svg>"); } catch (e) { done(null); } }; i.onerror = function () { done(null); };
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }
  /* o: svg, box (for the big words), cc colors [home, away], nm names, src, ink, num(name) 1 for a point guard to 5 for a center */
  return function (o) {
    var S = Stage(o.svg, { W: 100, H: 54, r: 2, near: 58, src: o.src, ink: o.ink, color: function (s) { return o.cc[s]; }, ball: function (g) { mk("circle", { r: 1.05, fill: "#c9e03c", stroke: "#5d6b12", "stroke-width": 0.16 }, g); mk("path", { d: "M-.75 -.7Q.1 0 -.75 .7M.75 -.7Q-.1 0 .75 .7", stroke: "#fff", "stroke-width": 0.2, fill: "none" }, g); } }), F = Flash(o.box, o.ink), me = {}, on = [[], []], gone = [];
    function hoop(s) { return s ? 97 - 5.25 : X0 + 5.25; } function dir(s) { return s ? 1 : -1; } // the away team shoots at the right, like the scoreboard; the home team at the left
    function fx(s, a, b) { return [hoop(s) - dir(s) * a, MY + dir(s) * b]; } // a feet out from the basket, b feet to the side
    mk("rect", { width: 100, height: 54, fill: NAVY }, S.lay.back); lay(function (u) { if (u) mk("image", { href: u, width: 100, height: 54, preserveAspectRatio: "none" }, S.lay.back); else S.lay.back.innerHTML = rug() + tape(); });
    var K = { corL: [0.5, -23.3], corR: [0.5, 23.3], wL: [18, -18.4], wR: [18, 18.4], top: [26, 0], deep: [31, 0] };
    function spot(t, id) { // where a shot came from, going by its words
      var j = function (z, n) { return (dice(id * 5 + z) - 0.5) * 2 * n; }, sd = dice(id * 5 + 4) < 0.5 ? -1 : 1, q;
      if (/3-point/.test(t)) { q = /left corner/.test(t) ? K.corL : /right corner/.test(t) ? K.corR : /left wing/.test(t) ? K.wL : /right wing/.test(t) ? K.wR : /well beyond/.test(t) ? K.deep : K.top; return /corner/.test(t) ? [q[0] + j(1, 2), q[1]] : [q[0] + Math.abs(j(1, 1.6)), q[1] + j(2, q === K.deep ? 8 : 2.2)]; }
      if (/putback|tip|dunk|slam|layup/.test(t)) return [1.6 + j(1, 1.4), 2.6 * sd + j(2, 1)]; if (/hook|turnaround|post/.test(t)) return [3 + j(1, 2), (6 + j(2, 1.5)) * sd]; if (/bank/.test(t)) return [5 + j(1, 1.5), (5 + j(2, 1.5)) * sd];
      if (/floater/.test(t)) return [8 + j(1, 1.5), j(2, 4)]; if (/baseline/.test(t)) return [0.5 + j(1, 2), (14 + j(2, 2)) * sd]; if (/elbow/.test(t)) return [13.8 + j(1, 1), (7.5 + j(2, 1)) * sd]; if (/15-foot/.test(t)) return [12 + j(1, 2), 8 * sd + j(2, 3)]; if (/fouls/.test(t)) return [3.5 + j(1, 1.5), 3.5 * sd + j(2, 1.5)]; return [11 + j(1, 3.5), (10 + j(2, 4)) * sd];
    }
    function shot(e) { return (e.k === "make" || e.k === "three" || e.k === "miss") && e.d.some(function (z) { return z[1] === "fga"; }); }
    function who(e, k) { // from the box score, or from the words when nobody kept that stat (the original games have no steals, blocks or turnovers)
      var z = e.d.filter(function (x) { return x[1] === k; })[0], m; if (z) return z[0]; if (k === "blk") return e.k === "miss" && (m = /^(.+?) blocks .+?'s /.exec(e.t)) ? m[1] : null; if (e.k !== "to") return null;
      m = /^(.+?) (?:steals it from|picks the pocket of|jumps the pass from) (.+)$/.exec(e.t); if (k === "stl") return m ? m[1] : null; if (k === "tov") return m ? m[2] : on[0].concat(on[1]).filter(function (n) { return e.t.indexOf(n + " ") === 0; }).sort(function (a, b) { return b.length - a.length; })[0] || null; return null;
    }
    function side(e) { return e.k === "miss" && who(e, "blk") || e.k === "to" && who(e, "stl") || e.k === "foul" ? 1 - e.s : e.s; } // blocks, steals and fouls are written from the other side
    function mark(e, id) { // the shot stays on the floor: filled in when it went in, an x when it did not
      var s = side(e), q = spot(e.t, id), p = fx(s, q[0], q[1]), good = e.k !== "miss", c = o.cc[s][0], g = mk("g", { "class": "shot", transform: "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")" }, S.lay.marks); mk("title", {}, g).textContent = e.t; mk("circle", { r: 1.3, fill: "transparent" }, g);
      if (good) { mk("circle", { r: 0.95, fill: "#fff" }, g); mk("circle", { r: 0.66, fill: c }, g); } else { mk("path", { d: "M-.6 -.6L.6 .6M.6 -.6L-.6 .6", stroke: "#fff", "stroke-width": 0.85, "stroke-linecap": "round" }, g); mk("path", { d: "M-.6 -.6L.6 .6M.6 -.6L-.6 .6", stroke: c, "stroke-width": 0.4, "stroke-linecap": "round" }, g); }
    }
    function byNum(s) { return on[s].slice().sort(function (x, y) { return o.num(x) - o.num(y); }); }
    var SET = [[27, 1], [19, 18], [18, -18], [5, 12], [3, -8]], ALT = [[24, -9], [3, 22.5], [22, -12], [13, 7], [12, -7]];
    function guard(s, p, tight) { var H = [hoop(s), MY], x = H[0] - p[0], y = H[1] - p[1], d = Math.sqrt(x * x + y * y) || 1, g = Math.min(d < 7 ? 3.6 : tight ? 4 : 4 + d * 0.1, 7); return d < 3.5 ? [p[0] - x / d * 3.8, p[1] - y / d * 3.8 + 1] : [p[0] + x / d * g, p[1] + y / d * g]; } // between his man and the basket
    function places(s, id) { var p = {}, a = byNum(s), b = byNum(1 - s), fl = dice(id * 3 + 1) < 0.5 ? -1 : 1; a.forEach(function (n, i) { var z = SET[i % 5]; p[n] = fx(s, z[0] + (dice(id * 11 + i) - 0.5) * 3, (z[1] + (dice(id * 13 + i) - 0.5) * 3) * fl); if (b[i]) p[b[i]] = guard(s, p[n]); }); return p; }
    function line(s, sh) { // lined up for a free throw
      var p = {}, a = byNum(s).reverse().filter(function (n) { return n !== sh; }), b = byNum(1 - s).reverse(); p[sh] = fx(s, 14.8, 0); [[b[0], 2.6, 10], [b[1], 2.6, -10], [a[0], 7, 10], [a[1], 7, -10], [b[2], 11.4, 10], [b[3], 11.4, -10], [a[2], 25, 8], [a[3], 25, -8], [b[4], 21, 0]].forEach(function (z) { if (z[0]) p[z[0]] = fx(s, z[1], z[2]); }); return p;
    }
    function tip() { var p = {}; [0, 1].forEach(function (s) { var d = dir(s); byNum(s).reverse().forEach(function (n, i) { var z = [[2, 0], [8, 7], [8, -7], [4.5, 11], [15, 0]][i]; if (z) p[n] = [50 - d * z[0], MY + z[1]]; }); }); return p; }
    function has(n) { return !!n && (on[0].indexOf(n) >= 0 || on[1].indexOf(n) >= 0); } function sideOf(n) { return on[0].indexOf(n) >= 0 ? 0 : 1; }
    function cast(l) { on = [l[0].filter(Boolean), l[1].filter(Boolean)]; S.cast(on[0].map(function (n) { return [n, 0]; }).concat(on[1].map(function (n) { return [n, 1]; }))); }
    function victim(e) { var m = / fouls (.+?) (?:on the|to stop|going)/.exec(e.t) || /, (.+?) goes to the line/.exec(e.t) || /^(.+?) is fouled/.exec(e.t) || /ball\. (.+?) shoots/.exec(e.t); return m && has(m[1]) ? m[1] : null; }
    function words(e) {
      var c = function (s) { return o.cc[s]; }, tk = (e.tk || []).filter(function (z) { return z[0] === "eject"; })[0]; if (tk) return [tk[1] + " is ejected!", c(e.s)]; if (/ejected|thrown out/.test(e.t || "")) return ["Ejected!", c(e.s)]; if (/flagrant/i.test(e.t || "")) return ["Flagrant foul", c(e.s)]; if (/technical/i.test(e.t || "") && e.k === "tussle") return ["Technical foul", c(e.s)]; if (e.k === "q") return e.s < 0 ? [e.t, null] : /^Start/.test(e.t) ? null : ["Tip-off", null];
      if (e.k === "foul") return [/3-point shot/.test(e.t) ? "Fouled on a three!" : /on the shot|around the neck|gets no ball/.test(e.t) ? "Shooting foul" : "Foul", c(e.s)]; if (e.k === "three") return ["Three!", c(e.s)]; if (e.k === "make" && who(e, "pf")) return ["And one!", c(e.s)]; if (e.k === "make" && /dunk|slam/.test(e.t)) return ["Dunk!", c(e.s)]; if (who(e, "blk")) return ["Blocked!", c(e.s)]; if (who(e, "stl")) return ["Stolen!", c(e.s)]; if (e.k === "to") return [(/travel/.test(e.t) ? "Travel" : /violation/.test(e.t) ? "Violation" : "Turnover") + ", " + o.nm[1 - e.s] + " ball", c(1 - e.s)]; if (e.k === "reb" && !e.d.length) return ["Out of bounds, " + o.nm[e.s] + " ball", c(e.s)]; if (e.k === "time" && / calls timeout/.test(e.t)) return ["Timeout", c(e.s)]; return null;
    }
    function before(E, i, s) { // how the team with the ball got it: [made] a basket, [live] from this player, [side] from out of bounds
      for (var j = i - 2; j >= 0; j--) { var e = E[j], k = e.k; if (k === "sub" || k === "time" || !k) continue; if (k === "make" || k === "three" || k === "ft") return [side(e) === s ? "side" : "made"]; if (k === "reb") { var r = who(e, "orb") || who(e, "drb"); return has(r) && sideOf(r) === s ? ["live", r] : ["side"]; } if (k === "to") { var st = who(e, "stl"); return has(st) && sideOf(st) === s ? ["live", st] : ["side"]; } if (k === "q" && !/^Start/.test(e.t) && e.s >= 0) return ["live", byNum(s)[0]]; return ["side"]; } return ["side"];
    }
    /* the floor as it stands after i steps, with every shot so far */
    me.still = function (E, i, l) {
      F.clear(); S.lay.trail.innerHTML = ""; S.lay.marks.innerHTML = ""; cast(l); E.slice(0, i).forEach(function (e, n) { if (shot(e)) mark(e, n + 1); }); S.stars([]); if (i >= E.length) { S.cast([]); S.hideBall(true); S.jump({}, [50, MY]); return; } S.hideBall(false);
      if (!i) { S.jump(tip(), [50, MY]); return; } var e = E[i - 1], s = e.s < 0 ? 0 : side(e), p = places(s, i); if (e.k === "q") { Object.keys(p).forEach(function (n) { p[n] = [50 + (p[n][0] - hoop(s)) * 0.5, p[n][1]]; }); S.jump(p, [50, 27]); } else S.jump(p, fx(s, 26, 3));
    };
    /* draws step i of E (E[i - 1]) and says how long it took: l who is on the floor, done(): put it on the scoreboard, clock(part): run the clock */
    me.play = function (E, i, l, speed, done, clock) {
      var e = E[i - 1], k = e.k, last = i >= E.length, id = i, was = {}, out; S.flush(); Object.keys(S.men).forEach(function (n) { was[n] = [S.men[n].x, S.men[n].y, S.men[n].side]; }); out = on; F.clear(); S.hideBall(false); cast(l); S.lay.trail.innerHTML = "";
      var W = words(e), M = {}, legs = [], cues = [], star = [], b0 = S.ballAt(), D = 0, end, V = 1000 / 27; // V: about how long a foot takes to run
      function say(t) { if (W) cues.push([t, function () { F.show(W[0], W[1], 0); }]); }
      if (last) { done(); F.show("Final", null, 0); return 0; }
      if (k === "sub") { // the new ones come off the bench and the others go sit down
        var off = [[], []], inn = [[], []]; [0, 1].forEach(function (s) { off[s] = out[s].filter(function (n) { return l[s].indexOf(n) < 0 && was[n]; }); inn[s] = on[s].filter(function (n) { return out[s].indexOf(n) < 0; }); });
        S.cast(on[0].concat(off[0]).map(function (n) { return [n, 0]; }).concat(on[1].concat(off[1]).map(function (n) { return [n, 1]; }))); [0, 1].forEach(function (s) { var bx = s ? 62 : 38; inn[s].forEach(function (n, j) { var z = off[s][j], q = z ? was[z] : [50, MY]; S.men[n].x = bx + j * 4.5; S.men[n].y = 53.5; M[n] = [[0, bx + j * 4.5, 53.5], [1, q[0], q[1]]]; star.push(n); }); off[s].forEach(function (n, j) { S.men[n].x = was[n][0]; S.men[n].y = was[n][1]; M[n] = [[0, was[n][0], was[n][1]], [1, bx + 9 + j * 4.5, 56.5]]; }); });
        S.stars(star.slice(0, 5)); S.run(1200 / speed, { m: M, cue: [[0.3, done]] }); return 1300;
      }
      if (k === "q" && (e.s < 0 || /^Start/.test(e.t)) || k === "tussle" || k === "time") { done(); if (W) F.show(W[0], W[1], 0); if (k === "q" && e.s >= 0) { var nx = E.slice(i).filter(function (z) { return shot(z) || z.k === "to" || z.k === "foul"; })[0], ps = places(nx ? side(nx) : 0, i); S.run(900 / speed, { m: ps && Object.keys(ps).reduce(function (m, n) { m[n] = [[1, 50 + (ps[n][0] - hoop(nx ? side(nx) : 0)) * 0.45, ps[n][1]]]; return m; }, {}), b: [[1, 50, MY]] }); return 1000; } return 2000; }
      var all = on[0].concat(on[1]), P = {}; all.forEach(function (n) { if (S.men[n].y > 52.5 && !was[n]) { S.men[n].x = 50; S.men[n].y = 50; } M[n] = [[0, S.men[n].x, S.men[n].y]]; });
      function at(n, t) { return S.at(M[n], t); } function lastT(n) { return M[n][M[n].length - 1][0]; }
      function run(n, p, t0, ms, even) { // sends a player to a spot, starting at t0
        var z = at(n, t0), d = Math.sqrt(Math.pow(p[0] - z.x, 2) + Math.pow(p[1] - z.y, 2)), t1 = t0 + Math.max(120, ms || d * V); while (M[n].length > 1 && lastT(n) > t0) M[n].pop(); if (lastT(n) < t0) M[n].push([t0, z.x, z.y]); else { M[n][M[n].length - 1] = [M[n][M[n].length - 1][0], z.x, z.y]; } M[n].push([t1, p[0], p[1], 0, even ? 1 : 0]); return t1;
      }
      function hold(n, t, dr) { legs.push({ t: t, n: n, dr: dr }); }
      function pass(a, b, t, bounce) { var p = at(a, t), g0 = at(b, t + 250), d = Math.sqrt(Math.pow(p.x - g0.x, 2) + Math.pow(p.y - g0.y, 2)), t1 = t + 170 + d * 13; legs.push({ t: t, t1: t1, a: a, b: b, z: 1 + d * 0.06, tr: 1 }); hold(b, t1, 0); return t1; }
      function fly(t, t1, p, z, a) { legs.push({ t: t, t1: t1, a: a, p: p, z: z }); }
      function handAt(n, t) { var z = at(n, t); return { x: z.x + 1.5, y: z.y + 1.4 }; }
      function ballAt(t) {
        var g = null, j; for (j = 0; j < legs.length && legs[j].t <= t; j++) g = legs[j]; if (!g) return { x: b0.x, y: b0.y, z: 0 }; if (g.n) { var h = handAt(g.n, t); h.z = g.dr ? Math.abs(Math.cos((t - g.t) / 95)) * 1.5 : 0.5; return h; }
        var q = Math.min(1, (t - g.t) / Math.max(1, g.t1 - g.t)); if (!g.from) g.from = g.a ? handAt(g.a, g.t) : j > 1 ? ballAt(g.t - 0.01) : { x: b0.x, y: b0.y }; var to = g.b ? handAt(g.b, g.t1) : { x: g.p[0], y: g.p[1] }; return { x: g.from.x + (to.x - g.from.x) * q, y: g.from.y + (to.y - g.from.y) * q, z: (g.z || 0) * 4 * q * (1 - q) };
      }
      /* getting the ball up the floor and moving it around until it reaches fin, who takes it to spot p. as: who has to throw the last pass. Returns when the shot goes up */
      function build(s, fin, as, p, txt) {
        var how = before(E, i, s), A = byNum(s), B = byNum(1 - s), pg = A[0], d = dir(s), H = hoop(s), t = 0, h, sec = e.sec || 0, brk = /fast-break|coast-to-coast|full speed/.test(txt) || how[0] === "live" && sec > 0 && sec < 7 && Math.abs(b0.x - H) > 45, tipIn = /putback|tip-in|follow-up|second-chance/.test(txt), pl = places(s, id), man = {}; A.forEach(function (n, j) { if (B[j]) man[n] = B[j]; });
        if (as && (!has(as) || as === fin)) as = null; P = pl; if (!has(fin)) fin = pg;
        if (tipIn && how[0] === "live") { h = how[1]; hold(h, 0, 0); if (h !== fin) t = pass(h, fin, 150); t = Math.max(t, run(fin, p, 60, 420)); if (man[fin]) run(man[fin], guard(s, p), 80, 450); return t + 80; }
        if (how[0] === "live") { h = how[1]; hold(h, 0, 1); }
        else { // someone has to throw it in first
          var iq = how[0] === "made" ? [H - d * 0 - d * 83.2, MY + 5] : [Math.max(6, Math.min(94, Math.abs(b0.x - 50) < 5 ? 50 : b0.x)), b0.y < MY ? 1.4 : 52.2], cand = A.filter(function (n) { return n !== pg; }).sort(function (x, y) { return Math.abs(M[x][0][1] - iq[0]) + Math.abs(M[x][0][2] - iq[1]) - Math.abs(M[y][0][1] - iq[0]) - Math.abs(M[y][0][2] - iq[1]); }), ib = cand[0] || pg, t2 = Math.min(1100, 300 + run(ib, iq, 0, 0)); while (M[ib].length > 1) M[ib].pop(); run(ib, iq, 0, t2);
          fly(0, Math.min(t2, 420), iq, 0.6); var rec = how[0] === "made" ? [iq[0] + d * 13, MY + (dice(id + 2) - 0.5) * 14] : [iq[0] + ((H - iq[0]) * d > 34 ? d * 7 : -d * 2), iq[1] < MY ? 11 : 43]; if ((rec[0] - H) * d > -6) rec[0] = H - d * 20; if (ib !== pg) run(pg, rec, 0, t2); all.forEach(function (n) { if (n !== ib && n !== pg) { var c = at(n, 0), z = pl[n]; if (Math.abs(z[0] - c.x) > 22) run(n, [c.x + (z[0] - c.x) * 0.3, c.y + (z[1] - c.y) * 0.3], 0, t2 + 350); } });
          hold(ib, t2, 0); t = pass(ib, pg, t2 + 160); h = pg;
        }
        // up the floor
        var c = at(h, t), far = (H - c.x) * d, first = brk ? (as || fin) : h; if (how[0] === "live" && !brk && far > 45 && h !== pg) { run(pg, [c.x + d * 8, Math.max(8, Math.min(46, c.y + (c.y < MY ? 11 : -11)))], t, 420); t = pass(h, pg, t + 330); h = pg; } if (brk && h !== first) { run(first, [c.x + d * 14, 16 + dice(id) * 22], t, 420); t = pass(h, first, t + 300); h = first; }
        c = at(h, t); far = (H - c.x) * d; var t0 = t, up; hold(h, t, 1);
        if (brk) { var stop = as ? fx(s, 15, dice(id + 1) < 0.5 ? -5 : 5) : p; up = t + Math.max(500, Math.sqrt(Math.pow(stop[0] - c.x, 2) + Math.pow(stop[1] - c.y, 2)) * 27); run(h, stop, t, up - t, as); if (fin !== h) run(fin, p, t, up - t + 330, 1); A.forEach(function (n) { if (n !== h && n !== fin) run(n, [pl[n][0] - d * 9, pl[n][1]], t + 100, up - t + 500); if (man[n]) run(man[n], n === fin ? guard(s, [p[0] - d * 7, p[1]]) : [pl[n][0] - d * 7, (pl[n][1] + MY) / 2], t + 120, up - t + 400); }); if (as && fin !== h) return pass(h, fin, up) + 90; return up; }
        up = t + Math.max(far > 40 ? 900 : 350, Math.sqrt(Math.pow(pl[h][0] - c.x, 2) + Math.pow(pl[h][1] - c.y, 2)) * V * 0.86);
        A.forEach(function (n, j) { var z = at(n, t), q = pl[n], w = up - t; if (n === h) run(n, q, t, w); else run(n, q, t, Math.max(w * 0.9 + j * 40, Math.sqrt(Math.pow(q[0] - z.x, 2) + Math.pow(q[1] - z.y, 2)) * 30)); if (man[n]) run(man[n], guard(s, q, n === h), t, Math.max(w * (0.84 + j * 0.03), 300)); }); t = up;
        // around the horn: more passes when the possession ran longer
        var n = Math.max(0, Math.min(4, Math.round((sec - 5) / 4.2))), goal = as || fin, seq = [], cur = h, j; for (j = 0; j < n; j++) { var opts = A.filter(function (z) { return z !== cur && (j < n - 1 || z !== goal); }), pk = opts[Math.floor(dice(id * 17 + j) * opts.length)]; if (pk) { seq.push(pk); cur = pk; } } if (cur !== goal) seq.push(goal); cur = h;
        seq.forEach(function (z, y) { // while one man looks around, somebody else cuts to a new spot and his man goes with him
          var free = A.filter(function (q) { return q !== cur && q !== z && !(q === fin && y >= seq.length - 2); }), mv = free[Math.floor(dice(id * 19 + y) * free.length)]; if (mv) { var a = ALT[(A.indexOf(mv) + y) % 5], q = fx(s, a[0], a[1] * (dice(id + y) < 0.5 ? -1 : 1)); if (A.every(function (w) { var g = at(w, t + 700); return w === mv || Math.abs(g.x - q[0]) + Math.abs(g.y - q[1]) > 7; })) { run(mv, q, t, 700); if (man[mv]) run(man[mv], guard(s, q), t + 70, 740); } }
          var cz = at(cur, t), dz = [cz.x + (dice(id * 23 + y) - 0.5) * 5, cz.y + (dice(id * 29 + y) - 0.5) * 5]; hold(cur, t, 1); run(cur, dz, t, 420); if (man[cur]) run(man[cur], guard(s, dz, 1), t + 60, 430); t = pass(cur, z, t + 430); if (man[z]) { var zz = at(z, t); run(man[z], guard(s, [zz.x, zz.y], 1), t - 200, 300); } cur = z;
        });
        if (!as) { // nobody gets an assist: he makes his own shot
          var f0 = at(fin, t), ln = Math.sqrt(Math.pow(p[0] - f0.x, 2) + Math.pow(p[1] - f0.y, 2)), j1 = [f0.x + (dice(id * 31) - 0.5) * 4, f0.y + (f0.y < MY ? -1.5 : 1.5)]; hold(fin, t, 1); run(fin, j1, t, 330); if (man[fin]) run(man[fin], guard(s, j1, 1), t + 70, 330); t += 340; var t3 = t + Math.max(260, ln * 40); run(fin, p, t, t3 - t); if (man[fin]) run(man[fin], guard(s, p, 1), t + 90, t3 - t + 40); return t3 + 60;
        }
        hold(as, t, 1); var fr = at(fin, t), cut = Math.max(420, Math.sqrt(Math.pow(p[0] - fr.x, 2) + Math.pow(p[1] - fr.y, 2)) * 36), late = /layup|dunk|slam|hook|post/.test(txt) ? 90 : 60; run(fin, p, t, cut); if (man[fin]) run(man[fin], guard(s, p, 1), t + 170, cut + 40); var go = at(as, t); if (man[as]) run(man[as], guard(s, [go.x, go.y], 1), t, 250);
        if (cut > 480) t += cut - 330; else t += 130; return Math.max(pass(as, fin, t), lastT(fin)) + late;
      }
      function crash(t, H, ex) { all.forEach(function (n) { if (ex[n]) return; var z = at(n, t), d = Math.sqrt(Math.pow(z.x - H[0], 2) + Math.pow(z.y - H[1], 2)); if (d < 22 && d > 5) run(n, [z.x + (H[0] - z.x) * 0.32, z.y + (H[1] - z.y) * 0.32], t, 600); }); }
      function finish(ms) { // everybody's list in parts of the whole, nobody standing on anybody
        var fr = {}; star.forEach(function (n) { if (n) fr[n] = 1; }); all.forEach(function (n) { var z = M[n], y = z[z.length - 1]; if (y[0] < ms) z.push([ms, y[1], y[2]]); }); var fin2 = {}; all.forEach(function (n) { if (M[n].length > 2) M[n][M[n].length - 2] = M[n][M[n].length - 2].slice(); fin2[n] = M[n]; }); S.spread(fin2, fr, 4.1);
        all.forEach(function (n) { var z = M[n], y = z[z.length - 1], w = z[z.length - 2]; if (w && y[0] - w[0] > 1 && Math.abs(w[1] - y[1]) + Math.abs(w[2] - y[2]) > 0.05 && z.length > 2 && w[0] > ms * 0.5) { w[1] = y[1]; w[2] = y[2]; } }); // move him where he was going instead of sliding there late
        var m = {}; all.forEach(function (n) { m[n] = M[n].map(function (z) { return [z[0] / ms, z[1], z[2], 0, z[4]]; }); m[n].shift(); if (!m[n].length) m[n].push([1, M[n][0][1], M[n][0][2]]); }); var dots = null, cur = null, had = null, full = star.filter(has).slice(0, 4);
        S.stars([]); cues.push([D, function () { had = 1; S.stars(full); done(); }]); S.run(ms / speed, { m: m, fly: function (q) { return ballAt(q * ms); }, cue: cues.map(function (c) { return [Math.min(1, c[0] / ms), c[1]]; }), on: function (q) {
          var t = q * ms, g = null, j; if (clock) clock(D ? Math.min(1, t / D) : 1); for (j = 0; j < legs.length && legs[j].t <= t; j++) if (legs[j].tr) g = legs[j]; if (had !== 1 && j && legs[j - 1].n && legs[j - 1].n !== had) { had = legs[j - 1].n; S.stars([had]); } if (g && g !== cur && g.from) { cur = g; if (dots) dots.remove(); var to = handAt(g.b, g.t1), a = "", y; for (y = 0; y <= 14; y++) { var f = y / 14; a += (y ? "L" : "M") + (g.from.x + (to.x - g.from.x) * f).toFixed(2) + " " + (g.from.y + (to.y - g.from.y) * f - g.z * 4 * f * (1 - f)).toFixed(2); } dots = mk("path", { d: a, fill: "none", stroke: "#fff", "stroke-width": 0.42, "stroke-dasharray": ".1 1", "stroke-linecap": "round" }, S.lay.trail); }
        } }); return ms;
      }
      function shoot(s, sh, p, t, good, soft) { var H = [hoop(s), MY], d = Math.sqrt(Math.pow(p[0] - H[0], 2) + Math.pow(p[1] - H[1], 2)), t1 = t + 260 + d * 19; fly(t, t1, H, soft || 1.6 + Math.min(8, d * 0.3), has(sh) ? sh : null); if (good) { fly(t1, t1 + 260, [H[0] - dir(s) * 0.5, MY + 1.1], 0); cues.push([t1, function () { mk("circle", { cx: H[0], cy: H[1], r: 1.1, "class": "net", stroke: "#fff" }, S.lay.trail); }]); } else fly(t1, t1 + 330, [H[0] - dir(s) * (2 + dice(id) * 2.5), MY + (dice(id + 0.5) - 0.5) * 7], 2.4); return t1; }
      var s = side(e), p, q, t, t1, sh, ex = {};
      if (k === "q") { var tp = tip(), w0 = byNum(e.s)[0]; all.forEach(function (n) { run(n, tp[n], 0, 600); }); fly(0, 600, [50, MY], 0); fly(600, 1250, [50, MY], 7); fly(1250, 1600, [tp[w0][0] + 1.5, tp[w0][1] + 1.4], 1.5); hold(w0, 1600, 0); cues.push([600, function () { F.show("Tip-off", null, 0); }]); D = 1400; return finish(1900) + 100; }
      if (shot(e)) {
        sh = who(e, "fga"); var as = who(e, "ast"), bl = who(e, "blk"), pf = who(e, "pf"); q = spot(e.t, id); p = fx(s, q[0], q[1]); t = build(s, sh, as, p, e.t); star = [sh, bl || pf, as];
        if (has(bl)) run(bl, guard(s, p, 1), Math.max(0, t - 420), 420); if (has(pf) && pf !== bl) { run(pf, [p[0] + dir(s) * 2.4, p[1] - 2], Math.max(0, t - 380), 420); cues.push([t + 60, function () { mk("circle", { cx: p[0] + 1, cy: p[1], r: 1.4, "class": "hit" }, S.lay.trail); }]); }
        if (bl) { fly(t, t + 130, [p[0] + (hoop(s) - p[0]) * 0.25, p[1] + (MY - p[1]) * 0.25 - 1], 0.8, has(sh) ? sh : null); fly(t + 130, t + 650, [p[0] - dir(s) * 8, Math.max(5, Math.min(48, p[1] + 6))], 2); D = t + 130; t1 = t + 420; } else { t1 = shoot(s, sh, p, t, k !== "miss", /dunk|slam/.test(e.t) ? 1 : 0); D = t1; if (k === "miss") { ex[sh] = 1; crash(t + 150, [hoop(s), MY], ex); } }
        cues.push([D, function () { mark(e, id); }]); say(D); return finish(t1 + (k === "miss" ? 330 : 700)) + (k === "miss" ? 0 : 350);
      }
      if ((k === "ft" || k === "miss") && who(e, "fta")) {
        sh = who(e, "fta"); var ln = line(s, sh), w = 0; all.forEach(function (n) { if (ln[n]) w = Math.max(w, Math.min(1500, run(n, ln[n], 0, 0))); }); all.forEach(function (n) { if (ln[n]) { while (M[n].length > 1) M[n].pop(); run(n, ln[n], 0, Math.max(300, w)); } }); w = Math.max(300, w); star = [sh]; if (has(sh)) { fly(0, w, [ln[sh][0] + 1.5, ln[sh][1] + 1.4], 1.5); hold(sh, w, 1); } t = w + 480; t1 = shoot(s, sh, fx(s, 14.8, 0), t, k === "ft"); D = t1; return finish(t1 + 330) + 150;
      }
      if (k === "reb") {
        var rb = who(e, "orb") || who(e, "drb"); if (!has(rb)) { fly(0, 500, [Math.max(5, Math.min(95, b0.x - dir(e.s) * 4)), b0.y < MY ? 0.8 : 53.2], 2); D = 450; say(450); return finish(900) + 700; } var c = [Math.max(5, Math.min(95, b0.x)), Math.max(4, Math.min(48, b0.y))], z = at(rb, 0), dd = Math.sqrt(Math.pow(z.x - c[0], 2) + Math.pow(z.y - c[1], 2)), tt = Math.max(380, Math.min(800, dd * 38)); star = [rb]; run(rb, [c[0] - 0.6, c[1] - 0.6], 0, tt); fly(0, tt, [c[0] + 0.9, c[1] + 0.8], 2.6); hold(rb, tt, 0); D = tt;
        all.forEach(function (n) { if (n === rb) return; var a = at(n, 0), d = Math.sqrt(Math.pow(a.x - c[0], 2) + Math.pow(a.y - c[1], 2)); if (d < 16 && d > 5) run(n, [a.x + (c[0] - a.x) * 0.25, a.y + (c[1] - a.y) * 0.25], 0, tt + 80); }); return finish(tt + 260) + 40;
      }
      if (k === "to") {
        var tv = who(e, "tov"), st = who(e, "stl"); if (!has(tv)) tv = byNum(s)[0]; var pc = places(s, id)[tv], pd = [pc[0] + dir(s) * 3, pc[1] * 0.8 + MY * 0.2]; t = build(s, tv, null, pd, ""); star = [tv, st];
        if (has(st)) { var jump = /jumps the pass/.test(e.t), g = [pd[0] - dir(s) * (jump ? 6 : 1.6), pd[1] + (pd[1] < MY ? 3.4 : -3.4)]; run(st, g, Math.max(0, t - 420), 560); if (jump) { fly(t, t + 230, [g[0] + 1.5, g[1] + 1.4], 1, tv); hold(st, t + 230, 1); D = t + 230; } else { D = t + 150; fly(D, D + 90, [g[0] + 1.5, g[1] + 1.4], 0.5, tv); hold(st, D + 90, 1); } run(st, [g[0] - dir(s) * 14, g[1]], D + 100, 620); if (D + 100 > 0) run(tv, [pd[0] - dir(s) * 7, pd[1]], D + 220, 520); say(D); return finish(D + 740); }
        if (/throws it away|out of bounds|drops|own foot|loses it/.test(e.t)) { fly(t, t + 560, [pd[0] + dir(s) * 7, pd[1] < MY ? 0.6 : 53.4], 1.4, tv); D = t + 480; } else { D = t + 100; hold(tv, t, 0); } say(D); return finish(D + 600) + 300;
      }
      if (k === "foul") {
        var fo = who(e, "pf"), vi = victim(e), three = /3-point shot/.test(e.t), onShot = three || /on the shot|around the neck|gets no ball/.test(e.t); if (!onShot && !vi) vi = byNum(s)[Math.floor(dice(id) * 3)]; q = onShot ? spot(three ? "3-pointer " + ["left wing", "right wing", "top"][Math.floor(dice(id) * 3)] : e.t.replace(/^/, "fouls "), id) : null; p = onShot ? fx(s, q[0], q[1]) : null; if (!p) { var pv = places(s, id)[vi] || fx(s, 22, 6); p = [pv[0] + dir(s) * 3, pv[1]]; }
        var near = /ball|line|clock/.test(e.t) && !onShot && e.sec < 3; t = near ? 0 : build(s, vi, null, p, onShot ? "" : ""); star = [vi, fo]; if (near) { var z1 = at(vi, 0); p = [z1.x, z1.y]; if (Math.abs(b0.x - p[0]) + Math.abs(b0.y - p[1]) < 14) hold(vi, 0, 1); t = 500; } if (!has(fo)) fo = byNum(1 - s)[byNum(s).indexOf(vi)];
        if (has(fo)) run(fo, [p[0] + dir(s) * 2.3, p[1] + (p[1] < MY ? 2 : -2)], Math.max(0, t - 420), 450); cues.push([t + 70, function () { mk("circle", { cx: p[0] + dir(s) * 1.2, cy: p[1], r: 1.4, "class": "hit" }, S.lay.trail); }]); D = t + 90; say(D);
        if (onShot) { t1 = shoot(s, vi, p, t + 40, false); if (has(vi)) run(vi, [p[0] - dir(s) * 1.6, p[1] + 1], t + 120, 260); return finish(t1 + 500) + 700; } hold(vi, t + 60, 0); return finish(t + 700) + 500;
      }
      done(); if (W) F.show(W[0], W[1], 0); return 1400;
    };
    S.lay.marks.setAttribute("opacity", 0.7); me.size = S.size; me.stop = function () { S.stop(); F.clear(); }; S.size(); return me;
  };
})();
