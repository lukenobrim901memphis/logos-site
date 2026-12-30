/* AFL REPLAY - turns the original handwritten games in afl-games.js into the same kind of
   play-by-play the engine makes, and writes every play out in words. */
var AFLReplay = (function () {
  "use strict";
  var C = AFL_CODES, O = { M: "A", A: "M" }, cache = {};
  function nm(x) { x = (x || "").replace("?", ""); return C[x] || null; }
  function parse(key) {
    if (cache[key]) return cache[key]; var txt = AFL_GAMES[key]; if (!txt) return null;
    var ev = [], on = { M: [], A: [] }, sc = { M: 0, A: 0 }, q = 1, w = 0, anchors = [{ q: 1, w: 0, c: 900 }], pend = null, top = { M: 0, A: 0 }, side = {}, meta = {}, last = null, half = false;
    // which side everyone was on that day
    txt.split("\n").forEach(function (l) { var b = l.split(" "); if (b[0] === "start") b.slice(2).forEach(function (x) { side[x] = b[1]; }); if (b[0] === ">" && b[1].length === 1) side[b[2]] = b[1]; if (b[0] === "game") { meta.a = b[2].split("@")[0]; meta.h = b[2].split("@")[1]; meta.M = b[3].slice(2); meta.A = b[4].slice(2); } });
    var M0 = { Bn: "M", Ja: "M", Dg: "M", Ed: key.slice(0, 4) === "2019" ? "A" : "M", Tw: "A", Hm: "A", Be: "A", JJ: "A" }; Object.keys(M0).forEach(function (x) { if (!side[x]) side[x] = M0[x]; }); // kickers who never lined up
    function sd(x) { x = x.replace("?", ""); return side[x]; }
    function add(e, wt) { if (wt) w += wt; e.q = q; e.w = w; if (pend !== null && wt) { anchors.push({ q: q, w: w, c: pend }); pend = null; } ev.push(e); last = e; return e; }
    txt.split("\n").forEach(function (l) {
      var m, cut = l.split("|"), h = cut[0], note = "", s = /;(\d+)-(\d+)/.exec(l), b, num, k, e = null, t, p, td;
      if (l[0] === "@") { m = l.slice(1).split(":"); pend = +m[0] * 60 + +m[1]; return; }
      if (/^(game|final)/.test(l)) { if (l[0] === "f") add({ k: "final" }); return; }
      m = / ; (.*)$/.exec(h); if (m) { note = m[1].trim(); h = h.slice(0, m.index); } h = h.replace(/;\d+-\d+/, ""); b = h.trim().split(/\s+/); td = b.indexOf("td") >= 0;
      if (b[0] === "start") { on[b[1]] = b.slice(2); add({ k: "start", t: b[1], on: b.slice(2).map(nm) }); return; }
      if (b[0] === ">") { t = b[1]; m = b[3].replace("?", ""); if (m === "-") { on[t].push(b[2]); add({ k: "sub", t: t, i: nm(b[2]), o: null }); } else { on[t][on[t].indexOf(m)] = b[2]; add({ k: "sub", t: t, i: nm(b[2]), o: nm(m) }); } return; }
      if (b[0] === "drive") { m = b[4].split(":"); top[b[1]] += +m[0] * 60 + +m[1]; add({ k: "drive", t: b[1], pl: +b[2], y: +b[3], top: +m[0] * 60 + +m[1] }); return; }
      if (b[0] === "endq") { add({ k: "endq" }); anchors.push({ q: q, w: w, c: 0 }); if (+b[1] < 4 || /OT/.test(txt.slice(-12)) && q === 4) { q++; anchors.push({ q: q, w: w, c: q > 4 ? 600 : 900 }); } return; }
      if (b[0] === "half") { add({ k: "half" }); anchors.push({ q: q, w: w, c: 0 }); q = 3; anchors.push({ q: 3, w: w, c: 900 }); return; }
      if (b[0] === "timeout") { add({ k: "timeout", t: b[1] }); return; }
      if (b[0] === "eject") { add({ k: "eject", t: b[1], p: nm(b[2]) }); return; }
      if (b[0] === "flag") { e = add({ k: "flag", t: b[1], p: nm(b[2]), y: +b[3], what: b.slice(4).join(" ").replace(/ fd$/, "") }); if (/ fd$/.test(h.trim())) e.fd = 1; }
      else if (b[0] === "fumble") { t = sd(b[1]); e = add({ k: "fumble", t: t, p: nm(b[1]), r: nm(b[3]), lost: sd(b[3]) ? sd(b[3]) !== t : /recovered by/.test(note) || b[3].length === 3 }); if (td) { e.td = 1; sc[e.lost ? O[t] : t] += 6; } if ((m = b.indexOf("ret")) > 0) { e.ry = +b[m + 1]; p = b[m + 2]; } else p = b[b.indexOf("tackle") + 1]; if ((m > 0 || b.indexOf("tackle") > 0) && C[p] && sd(p) === (e.lost ? t : O[t])) e.d = nm(p); if (last && ev.length > 1) { m = ev[ev.length - 2]; if (m.d) e.ff = m.d; } }
      else {
        num = /^\d+$/.test(b[0]); if (num || b[0] === "-") b.shift(); k = b[0];
        if (k === "ko") {
          t = b[1]; e = { k: "ko", t: t, p: nm(b[2]), r: nm(b[3]) }; m = b.indexOf("ret");
          if (b.indexOf("onside") >= 0) { e.res = "onside"; e.n0 = 1; }
          else if (m > 0) { e.res = "ret"; e.y = parseInt(b[m + 1], 10); if (b[m + 1] === "-") e.y = +b[m + 2]; e.spot = +b[m + 2] || e.y; p = b[b.length - 1]; if (C[p] && sd(p) === t) e.d = nm(p); if (td) { e.td = 1; sc[O[t]] += 6; } }
          else { e.res = b.indexOf("tb") > 0 ? "tb" : b.indexOf("kneel") > 0 ? "kneel" : b.indexOf("fc") > 0 ? "fc" : b.indexOf("out") > 0 ? "out" : "downed"; e.spot = +b[b.length - 1] || 0; }
          add(e, 0.25);
        } else {
          p = b[1]; t = sd(p); e = { k: k, t: t, p: nm(p) }; if (!num) e.un = 1;
          if (k === "r" || k === "fake") { e.k = "r"; if (k === "fake") e.fake = 1; e.y = +b[2]; if (C[(b[3] || "").replace("?", "")] && sd(b[3]) !== t) e.d = nm(b[3]); if (td) { e.td = 1; sc[t] += 6; } add(e, 1); }
          else if (k === "c") { e.r = nm(b[2]); e.y = +b[3]; if (nm(b[4]) && sd(b[4]) !== t) e.d = nm(b[4]); if (td) { e.td = 1; sc[t] += 6; } add(e, 1); }
          else if (k === "i") { e.r = nm(b[2]); add(e, 0.35); }
          else if (k === "x") { e.r = nm(b[2]); e.d = nm(b[3]); e.y = +b[4] || 0; if (nm(b[5])) e.d2 = nm(b[5]); if (td) { e.td = 1; sc[O[t]] += 6; } add(e, 0.6); }
          else if (k === "s") { e.y = -b[2]; m = b[3].split("+"); e.d = nm(m[0]); if (m[1]) e.d2 = nm(m[1]); if (/safety/.test(h)) { e.sf = 1; sc[O[t]] += 2; } add(e, 1); }
          else if (k === "k") { e.y = 0; add(e, 1); }
          else if (k === "two") { e.run = b[2] === "run"; if (!e.run) e.r = nm(b[2]); e.good = b[b.length - 1] === "good"; if (e.good) sc[t] += 2; add(e, 0); }
          else if (k === "xp") { e.good = b[2] === "good"; e.res = b[2] === "blocked" ? "blocked" : ""; if (e.good) sc[t]++; add(e, 0); }
          else if (k === "fg") { e.y = +b[2]; e.good = b[3] === "good"; e.res = b[3] === "blocked" ? "blocked" : b.slice(4).join(" "); if (e.good) sc[t] += 3; if (e.res === "blocked" && nm(b[4])) { e.d = nm(b[4]); if (td) { e.td = 1; e.r = nm(b[6]); e.ry = +b[7]; sc[O[t]] += 6; } } add(e, 0.25); }
          else if (k === "punt") {
            e.y = +b[2] || 0; if (b[2] === "?") e.y = 0; m = b.indexOf("ret");
            if (b[2] === "blocked") { e.res = "blocked"; e.d = nm(b[3]); if (/safety/.test(h)) { e.sf = 1; sc[O[t]] += 2; } }
            else if (m > 0) { e.res = "ret"; e.r = nm(b[m + 1]); e.ry = +b[m + 2] || 0; if (nm(b[m + 3])) e.d = nm(b[m + 3]); if (td) { e.td = 1; sc[O[t]] += 6; } }
            else { e.res = /fair/.test(note) ? "fc" : /downed/.test(note) ? "downed" : /out/.test(note) ? "out" : b.indexOf("tb") > 0 ? "tb" : "downed"; if ((m = /by ([A-Z][^\d|]*?)( at \d+)?$/.exec(note))) e.r2 = m[1].trim(); }
            if (b[2] === "?") e.noY = 1; add(e, 0.4);
          }
          if (b.indexOf("fd") > 0) e.fd = 1; if (k !== "xp" && k !== "two" && td && "rcs".indexOf(k) >= 0) e.fd = 1;
        }
      }
      if (e && k === "xp" && / ret /.test(h) && s && e.res === "blocked" && Math.abs(+s[1] + +s[2] - sc.M - sc.A) === 2) { sc[O[e.t]] += 2; e.ret2 = 1; } // scores are counted from the plays, since the pages do not always list the same team first
      if (e && (s && (e.good || e.ret2) || td || e.sf)) e.sc = { M: sc.M, A: sc.A };
      if (e && cut[1] && (m = /^(\d+)-(\d+) (\d+)/.exec(cut[1]))) e.raw = [+m[1], +m[2], +m[3]];
    });
    /* who had the ball after each play, and where */
    var next = null, i, e, off = "r c i x s k punt fg".split(" "); for (i = ev.length - 1; i >= 0; i--) { e = ev[i]; e._t = next; if (e.k === "fumble") { if (!e.r && next) e.lost = next !== e.t; next = e.t; } else if (off.indexOf(e.k) >= 0) next = e.t; else if (e.k === "ko" || e.k === "half" || e.k === "final") next = null; }
    var st = null, loose = 0; ev.forEach(function (e, at) {
      if (e.k !== "fumble" && e.k !== "drive" && e.k !== "sub") loose = !e.raw && st && "rcs".indexOf(e.k) >= 0 ? e.y : 0; // yards on a play whose yard line was left blank
      var was = st && e.k === "fumble" && e.lost && !e.td ? (st.t === e.t ? 100 - st.pos - loose : st.pos) : null, begin = null, nx, j; // where the other team picked it up
      var g, abs, o; if (off.indexOf(e.k) >= 0 && st) e.at = { dn: st.dn, dist: st.dist, pos: st.pos };
      if (e.k === "ko") { st = null; o = O[e.t]; if (e.res === "onside") { st = null; } else if (e.spot && !e.td) st = { t: o, dn: 1, dist: 10, pos: Math.min(99, e.spot) }; e.n = st; }
      if (e.raw) {
        o = e._t || (st ? st.t : e.t); abs = st ? st.pos : null;
        if (st) { if ("rcs".indexOf(e.k) >= 0) abs += e.y; if (e.k === "punt") { abs += e.noY ? 38 : e.y; abs -= e.res === "ret" ? e.ry : 0; } if (e.k === "x") abs += 12 - e.y; if (st.t !== o) abs = 100 - abs; if (was !== null) abs = was + (e.ry || 0); }
        g = e.raw[2]; if (abs === null) abs = 30; g = Math.abs(g - abs) <= Math.abs(100 - g - abs) ? g : 100 - g; if (e.raw[0] === 1 && e.raw[1] < 10 && e.raw[2] === e.raw[1]) g = 100 - e.raw[2];
        st = { t: o, dn: e.raw[0], dist: e.raw[1], pos: g }; e.n = st; if (was !== null) begin = g;
      } else if (was !== null) { // not written down, so work back from the next play
        for (j = at + 1; j < ev.length && !nx; j++) { if (off.indexOf(ev[j].k) >= 0) nx = ev[j]; else if (/^(ko|half|endq|final|flag|fumble)$/.test(ev[j].k)) break; }
        if (nx && nx.raw && "rcis".indexOf(nx.k) >= 0) { g = nx.raw[2]; abs = was + (e.ry || 0) + (nx.y || 0); begin = (Math.abs(g - abs) <= Math.abs(100 - g - abs) ? g : 100 - g) - (nx.y || 0); st = { t: O[e.t], dn: 1, dist: Math.min(10, 100 - begin), pos: begin }; } else st = { t: O[e.t], dn: 1, dist: 10, pos: was + (e.ry || 0) }; e.n = st;
      } else if (e.td || e.sf || e.k === "fg" && e.good || e.k === "half") st = null;
      if (begin !== null && e.ry === undefined) e.ry = Math.max(0, begin - was); // how far he took it
      delete e.raw; delete e._t;
    });
    /* fill in the clock between the times that were written down */
    if (pend !== null) anchors.push({ q: q, w: w, c: pend }); anchors.push({ q: q, w: w + 0.001, c: 0 });
    ev.forEach(function (e) { var a = null, b = null; anchors.forEach(function (x) { if (x.q !== e.q) return; if (x.w <= e.w) a = x; else if (!b) b = x; }); if (!a) { e.c = 900; } else if (!b || b.w === a.w) e.c = a.c; else e.c = Math.round(a.c + (b.c - a.c) * (e.w - a.w) / (b.w - a.w)); });
    ev.forEach(function (e) { delete e.w; });
    var f = { ev: ev, M: sc.M, A: sc.A, ot: q > 4 ? q - 4 : 0, meta: meta, top: top, real: true }; return cache[key] = f;
  }

  /* ---------- every play in words. f(name) makes the name, spot(state) makes a place such as SF 24 ---------- */
  function yd(n) { return Math.abs(n) === 1 ? n + " yard" : n + " yards"; }
  function words(e, f, spot, team) {
    var p = e.p ? f(e.p) : "Someone", r = e.r ? f(e.r) : null, d = e.d ? f(e.d) : null, by = d ? " Tackled by " + d + "." : "", fd = e.fd && !e.td ? " First down." : "", tail = (e.down ? " Turnover on downs." : fd), td = e.td ? " Touchdown!" : "", x;
    if (e.from) p = "Trick play! " + ({ WR: p + " takes the reverse from " + f(e.from) + ", stops and", TE: p + " takes a lateral from " + f(e.from) + " and" }[AFL.grp(e.p)] || p + " takes the handoff from " + f(e.from) + ", pulls up and");
    var where = e.n && spot(e.n) ? " at the " + spot(e.n) : "";
    switch (e.k) {
      case "start": return team(e.t) + " lineup: " + e.on.map(f).join(", ");
      case "sub": return e.o ? f(e.i) + " in for " + f(e.o) : f(e.i) + " comes in";
      case "ko": if (e.res === "onside") return p + " tries an onside kick."; x = p === "Someone" ? "Kickoff" : p + " kicks off"; return e.res === "ret" ? x + ". " + (r || "It") + " returns it " + yd(e.y) + (e.td ? "." + td : (e.n ? " to the " + spot(e.n) : "") + "." + by) : e.res === "tb" ? x + ". Touchback." : e.res === "kneel" ? x + ". " + (r || "He") + " kneels for a touchback." : e.res === "fc" ? x + ". " + (r ? r + " calls for a fair catch." : "Fair catch.") : e.res === "out" ? x + " out of bounds." : x + ". It is downed.";
      case "r": x = e.fake ? "Fake punt! " + p : p; return (e.y > 0 ? x + " runs for " + yd(e.y) : e.y === 0 ? x + " runs for no gain" : x + " is stopped for a loss of " + -e.y) + "." + td + (e.sf ? " Safety!" : "") + (e.td ? "" : by) + tail;
      case "k": return p + " takes a knee.";
      case "c": x = (e.fake ? "Fake punt! " : "") + p + " passes to " + r; return (e.y > 0 ? x + " for " + yd(e.y) : e.y === 0 ? x + " for no gain" : x + " for a loss of " + -e.y) + "." + td + (e.td ? "" : by) + tail;
      case "i": return (e.fake ? "Fake punt! " : "") + p + (e.from ? " throws" : "") + " incomplete to " + (r || "nobody") + (d ? ", broken up by " + d : "") + "." + tail;
      case "x": return p + (e.from ? " throws, and it is intercepted by " : " is intercepted by ") + (d || "the defense") + (e.y > 0 ? ", returned " + yd(e.y) : "") + "." + td + (e.d2 ? " Tackled by " + f(e.d2) + "." : "");
      case "s": return p + " is sacked by " + (d || "the defense") + (e.d2 ? " and " + f(e.d2) : "") + " for a loss of " + -e.y + "." + (e.sf ? " Safety!" : "") + tail;
      case "punt": if (e.res === "blocked") return p + "'s punt is blocked" + (d ? " by " + d : "") + "!" + (e.sf ? " Safety!" : ""); x = p + (e.noY ? " punts." : " punts " + yd(e.y) + "."); return x + (e.res === "ret" ? " " + r + " returns it " + (e.ry ? yd(e.ry) : "for no gain") + "." + td + by : e.res === "tb" ? " Touchback." : e.res === "fc" ? " Fair catch" + (e.r2 || r ? " by " + (e.r2 ? f(e.r2) : r) : "") + where + "." : e.res === "out" ? " Out of bounds" + where + "." : " Downed" + (e.r2 ? " by " + f(e.r2) : "") + where + ".");
      case "fg": return p + " " + e.y + "-yard field goal is " + (e.good ? "good!" : e.res === "blocked" ? "blocked" + (d ? " by " + d : "") + "!" + (e.td ? " " + r + " returns it " + yd(e.ry) + ". Touchdown!" : "") : "no good" + (e.res ? ", " + e.res : "") + ".");
      case "xp": return p + " extra point is " + (e.good ? "good." : e.res === "blocked" ? "blocked" + (e.ret2 ? " and returned for 2 points!" : "!") : "no good" + (e.res ? ", " + e.res : "") + ".");
      case "two": return "Two-point try: " + (e.run ? p + " runs, " : p + " to " + r + ", ") + (e.good ? "good!" : "no good.");
      case "fumble": return p + " fumbles! " + (e.r ? f(e.r) + (e.lost ? " recovers it for " + team(e.t === "M" ? "A" : "M") + (e.ry ? " and returns it " + yd(e.ry) + "." : e.ry === 0 ? " with no return." : ".") : e.r === e.p ? " gets it back." : " recovers it for " + team(e.t) + ".") : e.lost ? team(e.t === "M" ? "A" : "M") + " recover it." : " " + team(e.t).replace(/^t/, "T") + " keep the ball.") + td + by;
      case "flag": return "Flag: " + e.what.toLowerCase() + ", " + (e.p ? f(e.p) : team(e.t)) + (e.y ? ", " + yd(e.y) : "") + (e.off ? ", offsetting" : "") + "." + (e.fd ? " First down." : "");
      case "eject": return p + " is thrown out of the game!";
      case "timeout": return "Timeout, " + team(e.t) + ".";
      case "hurt": return p + " is hurt (" + e.what + ") and will not return.";
      case "drive": return team(e.t) + " drive: " + e.pl + (e.pl === 1 ? " play, " : " plays, ") + yd(e.y) + ", " + Math.floor(e.top / 60) + ":" + ("0" + e.top % 60).slice(-2);
      case "half": return "Halftime"; case "endq": return e.q > 4 ? "End of overtime" : "End of the " + ["1st", "2nd", "3rd", "4th"][e.q - 1] + " quarter"; case "final": return "Final";
    } return "";
  }
  return { parse: parse, words: words };
})();
