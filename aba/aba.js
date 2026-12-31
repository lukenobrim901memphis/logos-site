/* ABA PAGE - draws everything. */
(function () {
  "use strict";
  var L = ABALeague, T = ABA_TEAMS, OTN = ABA_SETTINGS.otherTeamName, DOG = L.DOG, S, el = document.getElementById("aba"), nav = document.getElementById("aba-nav");
  var PAGES = [["today", "Today"], ["scores", "Scores"], ["schedule", "Schedule"], ["standings", "Standings"], ["stats", "Stats"], ["playoffs", "Playoffs"], ["rosters", "Rosters"], ["players", "Players"], ["transactions", "Transactions"], ["awards", "Awards"], ["history", "History"]];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var where = "", seen = {}, stop = null, statMode = "game", statPO = false, playerPO = false, sortBy = "PPG", scoreDay = null;
  try { seen = JSON.parse(localStorage.getItem("aba-seen") || "{}") || {}; } catch (e) { seen = {}; }
  function markSeen(k) { seen = {}; seen[k] = 1; try { localStorage.setItem("aba-seen", JSON.stringify(seen)); } catch (e) { /* private browsing */ } }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function sd(d) { return MON[+d.slice(5, 7) - 1] + " " + +d.slice(8, 10); }
  function ld(d) { return DAY[new Date(d + "T12:00:00Z").getUTCDay()] + ", " + sd(d) + ", " + d.slice(0, 4); }
  function n1(x) { return isFinite(x) ? x.toFixed(1) : "0.0"; }
  function pc(a, b) { return b ? n1(100 * a / b) : "-"; }
  function mmss(s) { s = Math.max(0, Math.ceil(s - 0.001)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function plink(id) { return '<a href="#player/' + encodeURIComponent(id) + '">' + esc(id) + "</a>"; }
  function slug(n) { return ABA_PHOTO_NAME[n] || n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function pic(sl, cls, name) { // a photo, or initials when there is none
    if (ABA_PHOTOS.indexOf(sl) < 0) return '<span class="pic ' + cls + '" aria-hidden="true">' + esc((name || "?").split(" ").filter(function (w) { return /^[A-Z]/.test(w); }).map(function (w) { return w[0]; }).join("").slice(0, 2)) + "</span>";
    return '<img class="pic ' + cls + '" loading="lazy" alt="" src="' + (window.ABA_PHOTO_DATA ? ABA_PHOTO_DATA[sl] : "photos/" + sl + ".webp") + '">';
  }
  function face(id, cls) { return pic(slug(id), cls || "xs", id); }
  function awayText(id, y) { if (ABA_JOINED[id] && ABA_ARRIVED[id] === y) return "free agent"; var w = L.away(id, y); return w === "D-League" ? "D-League" : "played in " + w; }
  function nowText(id) { if (ABA_JOINED[id] && ABA_ARRIVED[id] === S.y) return "new to the league" + (ABA_JOINED[id].from ? " from " + ABA_JOINED[id].from : ""); var w = L.away(id, S.y); return w === "D-League" ? "in the D-League" : "playing in " + w; }
  /* ---------- team colors ---------- */
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function lum(c) { var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function ink(h) { return ratio(rgb(h), [255, 255, 255]) >= 4.5 ? "#FFFFFF" : "#111111"; }
  function cols(t) { return ABA_COLORS[T[t].nba] || ["#1C2D24", "#8EB897"]; }
  function near(a, b) { var x = rgb(a), y = rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]) < 150; }
  function gameCols(t, other) { var c = cols(t); var o = cols(other)[0]; if (t === DOG || !near(c[0], o)) return c; var k = c.slice(1).filter(function (x) { return !near(x, o); })[0]; return k ? [k, c[0]] : c; } // opponent flips when the two look alike
  function onPage(h) { // the same color, lightened or darkened until it shows up on the page
    var dark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches, bg = dark ? [28, 45, 36] : [253, 251, 247], c = rgb(h), k = 0;
    while (ratio(c, bg) < 3.2 && k++ < 12) c = c.map(function (x) { return Math.round(dark ? x + (255 - x) * 0.15 : x * 0.88); });
    return "rgb(" + c.join(",") + ")";
  }
  function dot(t) { var c = cols(t); return '<i class="dot" style="background:linear-gradient(90deg,' + c[0] + " 60%," + c[1] + ' 60%)"></i>'; }
  function tag(t, c) { return '<b class="tag" style="background:' + c[0] + ";color:" + ink(c[0]) + ";border-left-color:" + c[1] + '">' + esc(T[t].name) + "</b>"; }
  function posOf(id) { return ABA_POS[id] || ""; }
  function full(id) { return ABA_FULL[id] || id; }
  function todayStr() {
    var q = /[?&]date=(\d{4}-\d\d-\d\d)/.exec(location.search); if (q) return q[1];
    var p = {}; new Intl.DateTimeFormat("en-US", { timeZone: ABA_SETTINGS.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return p.year + "-" + p.month + "-" + p.day;
  }
  var REAL = Object.keys(ABA_REAL).map(Number).sort(function (a, b) { return b - a; });
  function realStand(y) { return ABA_REAL[y].standings || T.map(function (t) { return [t.name, t.w1819, t.l1819, t.streak]; }); }
  function seasons() { return S.seasons.concat([S.cur]); }
  function getSeason(y) { return seasons().filter(function (s) { return s.y === y; })[0]; }
  function picker(page, y, real) {
    var o = seasons().map(function (s) { return s.y; }).reverse(); if (real) o = o.concat(REAL).sort(function (a, b) { return b - a; });
    return '<select data-go="' + page + '" aria-label="Season">' + o.map(function (v) { return '<option value="' + v + '"' + (v === y ? " selected" : "") + ">" + L.label(v) + "</option>"; }).join("") + "</select>";
  }
  function hidden(g) { return S.todayGames.indexOf(g) >= 0 && g.box && !seen[g.key]; }
  function dogRes(g) { var h = g.h === DOG, d = h ? g.hs : g.as, o = h ? g.as : g.hs; return (d > o ? "W" : "L") + " " + d + "-" + o + (g.ot ? (g.ot > 1 ? " (" + g.ot + "OT)" : " (OT)") : ""); }
  function vs(g) { return g.h === DOG ? "vs. " + T[g.a].name : "at " + T[g.h].name; }
  function allDog(cur, today) {
    var a = cur.games.filter(function (g) { return g.h === DOG || g.a === DOG; });
    (cur.series || []).forEach(function (s) { s.games.forEach(function (g) { if (g.box) a.push(g); }); });
    if (today) { var t = S.todayGames.filter(function (g) { return g.box; })[0]; if (t) { a = a.filter(function (g) { return !(g.date === S.today && !g.box); }); a.push(t); a.sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; }); } }
    return a;
  }

  /* ---------- today ---------- */
  function scoresHTML(gs) {
    if (!gs.length) return '<p class="soft">No games on this day.</p>';
    return '<ul class="scores">' + gs.map(function (g) {
      var un = g.hs === undefined, hid = hidden(g), row = function (t, s, w) { return '<div class="' + (w && !hid ? "w" : "") + '"><span>' + dot(t) + esc(T[t].name) + "</span><span>" + (un || hid ? "" : s) + "</span></div>"; };
      return "<li>" + row(g.a, g.as, g.as > g.hs) + row(g.h, g.hs, g.hs > g.as) + "<small>" + (g.real && g.hs === undefined ? (g.hp !== undefined || g.ap !== undefined ? "Dogville scored " + (g.hp === undefined ? g.ap : g.hp) : "") : un ? "Upcoming" : g.box ? '<a href="#game/' + g.key + (hid ? "/watch" : "") + '">' + (hid ? "Watch game" : g.real ? "Box score" : "Play-by-play") + "</a>" + (g.real ? ' <a href="#game/' + g.key + '/watch">Watch game</a>' : "") : "Final" + (g.ot ? " (" + (g.ot > 1 ? g.ot : "") + "OT)" : "")) + "</small></li>";
    }).join("") + "</ul>";
  }
  function dayGames(d) {
    if (d === S.today) return S.todayGames.length ? S.todayGames : S.cur.games.filter(function (g) { return g.date === d; });
    var o = []; seasons().forEach(function (c) { c.games.forEach(function (g) { if (g.date === d) o.push(g); }); (c.series || []).forEach(function (s) { s.games.forEach(function (g) { if (g.date === d) o.push(g); }); }); }); return o;
  }
  function newsHTML(tx, n) {
    return tx.length ? '<ul class="news">' + tx.slice(-n).reverse().map(function (t) { return "<li><time>" + sd(t.date) + "</time><span>" + esc(t.text) + "</span></li>"; }).join("") + "</ul>" : '<p class="soft">Nothing yet.</p>';
  }
  function today() {
    var c = S.cur, r = c.rec[DOG], all = allDog(c, true), tg = S.todayGames.filter(function (g) { return g.box; })[0], done = all.filter(function (g) { return g.box && g.date < S.today; });
    var next = all.filter(function (g) { return !g.box && g.date > S.today; })[0], g = tg || next, h = '<div class="board">';
    if (g) {
      var hid = tg && hidden(tg), rc = function (t) { var x = c.rec[t]; return x.w + "-" + x.l; };
      h += '<p class="soft">' + (tg ? "Today, " + sd(S.today) + (tg.po ? ", playoffs game " + tg.gn : "") : "Next game, " + ld(next.date)) + '</p><div class="board-row">' + side(g.a, rc(g.a)) + '<div class="mid"><div class="sc">' + (tg && !hid ? tg.as + " - " + tg.hs : "at") + "</div></div>" + side(g.h, rc(g.h)) + '</div><div class="foot">';
      if (tg) h += '<a class="btn go" href="#game/' + tg.key + '/watch">' + (hid ? "Watch the game" : "Watch again") + "</a>" + (hid ? '<button data-act="reveal" data-k="' + tg.key + '">Just show the score</button>' : '<a class="btn" href="#game/' + tg.key + '">Box score</a>');
      else if (done.length) h += '<a class="btn go" href="#game/' + done[done.length - 1].key + '/watch">Watch the last game</a>';
      h += "</div>";
    } else {
      h += '<h2>' + (c.champ !== null ? esc(T[c.champ].name) + " won the " + (c.y + 1) + " title" : "Dogville's season is over") + '</h2><p class="soft">Dogville finished ' + r.w + "-" + r.l + ".</p>" + (done.length ? '<div class="foot"><a class="btn go" href="#game/' + done[done.length - 1].key + '/watch">Watch their last game</a></div>' : "");
    }
    h += "</div>";
    var d = scoreDay || S.today;
    h += '<section><div class="aba-bar"><h2>Scores, ' + ld(d) + '</h2><a class="btn" href="#scores">All scores</a><button data-act="day" data-n="-1">Previous</button><button data-act="day" data-n="1">Next</button></div>' + scoresHTML(dayGames(d)) + "</section>";
    h += '<div class="aba-two"><div><section><h2>Dogville\'s last five</h2>';
    h += done.length ? '<div class="scroll"><table class="t"><tr><th>Date</th><th class="l">Opponent</th><th>Result</th><th class="l">Top scorer</th></tr>' + done.slice(-5).reverse().map(function (g) { return "<tr><td>" + sd(g.date) + '</td><td class="l">' + esc(vs(g)) + '</td><td><a href="#game/' + g.key + '">' + dogRes(g) + '</a></td><td class="l">' + top(g.box[0]) + "</td></tr>"; }).join("") + "</table></div>" : '<p class="soft">The season has not started.</p>';
    h += "</section><section><h2>League news</h2>" + newsHTML(c.txns, 8) + '</section></div><div><section><h2>West</h2>' + standTable(c, "W", true) + '<p class="soft">Through yesterday. <a href="#standings">Full standings</a></p></section></div></div>';
    el.innerHTML = h;
  }
  function side(t, sub) { return '<div class="tm">' + (T[t].logo ? '<img src="' + esc(T[t].logo) + '" alt="">' : "") + esc(T[t].name) + '<i class="stripe" style="background:linear-gradient(90deg,' + cols(t)[0] + " 65%," + cols(t)[1] + ' 65%)"></i>' + "<small>" + sub + "</small></div>"; }
  function top(b) { var k = Object.keys(b).sort(function (x, y) { return b[y][13] - b[x][13]; })[0]; return plink(k) + " " + b[k][13]; }

  /* ---------- real games with full scores and box scores (aba-2018.js) ---------- */
  var REALG = {}, rgCache = {}; if (typeof ABA_GAMES !== "undefined") REALG = ABA_GAMES;
  function boxOf(rows) { var o = {}; rows.forEach(function (x, i) { o[x[0]] = [1, i < 5 ? 1 : 0, x[1] === null ? NaN : x[1] * 60, x[2], x[3], x[4], x[5], x[6], x[7], x[8], x[9], x[10] === null ? NaN : x[10], x[11] === null ? NaN : x[11], 2 * x[2] + x[4] + x[6], NaN, NaN, NaN]; }); return o; }
  function realGames(y) {
    if (rgCache[y] || !REALG[y]) return rgCache[y] || []; var o = [], B = {}, G = REALG[y];
    var full = function (g, b) { g.box = [boxOf(b.D), boxOf(b.O)]; g.key = "R" + y + "-" + b.d; g.raw = b; if (b.q && b.q[0].length > 4) g.ot = b.q[0].length - 4; return g; };
    G.box.forEach(function (b) { B[b.d] = b; });
    G.scores.split("|").forEach(function (day) { var k = day.slice(0, 4); day.slice(5).split(" ").forEach(function (t) {
      var v = t.split(",").map(Number), g = { date: logDate(y, k), a: v[0], as: v[1], h: v[2], hs: v[3], real: true }; if (v[4]) g.ot = v[4];
      if ((g.h === DOG || g.a === DOG) && B[k]) full(g, B[k]); o.push(g);
    }); });
    G.box.forEach(function (b) { if (!b.r) return; var pt = function (l) { return l.reduce(function (n, x) { return n + 2 * x[2] + x[4] + x[6]; }, 0); }, d = pt(b.D), t = pt(b.O);
      o.push(full({ date: logDate(y, b.d), a: b.home ? b.o : DOG, h: b.home ? DOG : b.o, as: b.home ? t : d, hs: b.home ? d : t, real: true, po: b.r, gn: b.n }, b)); });
    return rgCache[y] = o;
  }
  function opening(y) { // from the first box score when there is one
    var bs = realGames(y).filter(function (x) { return x.box; }), g = bs[0], o; if (!g) return ABA_OPENING[y]; o = { D: [], O: [], out: { D: [], O: [] } };
    if (!g.raw.xD.length && !g.raw.xO.length) { // nobody was listed as out that year, so use everyone from the first eight games
      bs.slice(0, 8).forEach(function (x) { ["D", "O"].forEach(function (k) { x.raw[k].forEach(function (z) { if (o[k].indexOf(z[0]) < 0) o[k].push(z[0]); }); }); }); return o;
    }
    ["D", "O"].forEach(function (k) { o[k] = g.raw[k].map(function (x) { return x[0]; }); g.raw["x" + k].forEach(function (z) { (/Coach/.test(z[1]) ? o[k] : o.out[k]).push(z[0]); }); }); return o;
  }
  function tally(y) { // does counting the scores give the official record?
    var t = realStand(y).filter(function (x) { return x[0] === "Dogville"; })[0], w = 0, l = 0;
    realGames(y).forEach(function (g) { if (!g.box || g.po) return; if ((g.h === DOG) === (g.hs > g.as)) w++; else l++; });
    return w === t[1] && l === t[2];
  }
  function finalRec(y) { var t = realStand(y).filter(function (x) { return x[0] === "Dogville"; })[0]; return t[1] + "-" + t[2]; }
  function realDog() { var o = []; Object.keys(REALG).forEach(function (y) { o = o.concat(realGames(+y).filter(function (g) { return g.box; })); }); return o; }

  /* ---------- scores from around the league ---------- */
  function tlink(t, y) { return '<a href="#scores/' + (y || S.y) + "/" + encodeURIComponent(T[t].name) + '">' + esc(T[t].name) + "</a>"; }
  var gcache = {};
  function parseMade(y) { // imagined scores for the games nobody wrote down
    var o = []; REALG[y].made.split("|").forEach(function (day) { day.slice(5).split(" ").forEach(function (t) { var v = t.split(",").map(Number), g = { date: logDate(y, day.slice(0, 4)), a: v[0], as: v[1], h: v[2], hs: v[3], real: true }; if (v[4]) g.ot = v[4]; o.push(g); }); }); return o;
  }
  function gamesOf(y) { // every game of a season, in order, playoffs included
    if (gcache[y]) return gcache[y]; var o = [];
    if (REALG[y]) { o = realGames(y); if (REALG[y].made) o = parseMade(y).concat(o).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); } else if (ABA_REAL[y]) {
      o = L.schedule(y).map(function (g) {
        var k = g.date.slice(5, 7) + g.date.slice(8, 10), z = { date: g.date, h: g.h, a: g.a, real: true };
        if (LOGS[y] && LOGS[y].games[k] && (g.h === DOG || g.a === DOG)) { var pt = 0; Object.keys(LOGS[y].players).forEach(function (n) { LOGS[y].players[n].forEach(function (r) { if (r[0] === k) pt += lpts(r); }); }); if (g.h === DOG) z.hp = pt; else z.ap = pt; }
        return z;
      });
    } else {
      var c = getSeason(y); o = c.games.slice(); (c.series || []).forEach(function (s) { o = o.concat(s.games); });
      if (c === S.cur && S.todayGames.length) o = o.filter(function (g) { return g.date !== S.today; }).concat(S.todayGames);
      o.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    }
    return gcache[y] = o;
  }
  function monday(d) { return L.plus(d, -((new Date(d + "T12:00:00Z").getUTCDay() + 6) % 7)); }
  function scoresPage(y, x) {
    var gs = gamesOf(y), real = !!ABA_REAL[y], team = x && L.TI[x] !== undefined ? L.TI[x] : -1, first = gs[0].date, last = gs[gs.length - 1].date;
    var h = '<div class="aba-bar"><h2>' + (team < 0 ? "Scores" : dot(team) + esc(T[team].name)) + '</h2><select data-act="steam" data-y="' + y + '" aria-label="Team"><option value="">All teams</option>' + T.map(function (t) { return t.name; }).sort().map(function (n) { return "<option" + (team >= 0 && n === T[team].name ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("") + "</select>" + picker("scores", y, true) + "</div>";
    if (REALG[y]) h += '<p class="soft">Copied from the original handwritten schedule. Dogville\'s games have box scores.' + (realGames(y).length < 1000 ? " The other scores that season were lost, so they are imagined to fit the final standings." : "") + "</p>"; else if (real) h += '<p class="soft">These are the real matchups and dates. ' + (LOGS[y] ? "Only Dogville\'s points were recorded." : "The scores have not been added yet.") + "</p>";
    if (team >= 0) {
      var norec = REALG[y] && (team !== DOG || !tally(y)), w = 0, l = 0, body = gs.filter(function (g) { return g.h === team || g.a === team; }).map(function (g) {
        var home = g.h === team, op = home ? g.a : g.h, hid = hidden(g), done = g.hs !== undefined && !hid, us = home ? g.hs : g.as, th = home ? g.as : g.hs, res = "", rec = "";
        if (done) { var won = us > th; if (!g.po) { if (won) w++; else l++; rec = REALG[y] && (team !== DOG || !tally(y)) ? "" : w + "-" + l; } res = (won ? "W " : "L ") + us + "-" + th + (g.ot ? " (OT)" : ""); if (won) res = "<strong>" + res + "</strong>"; if (g.box) res = '<a href="#game/' + g.key + '">' + res + "</a>"; }
        else if (hid) res = '<a href="#game/' + g.key + '/watch">Watch</a>';
        else if (real) { var pt = home ? g.hp : g.ap, ot = home ? g.ap : g.hp; if (pt !== undefined) res = pt + " points"; else if (ot !== undefined) res = "Dogville scored " + ot; }
        return "<tr" + (g.date === S.today ? ' class="me"' : "") + "><td>" + sd(g.date) + '</td><td class="l">' + (home ? "vs. " : "at ") + dot(op) + tlink(op, y) + (g.po ? ' <span class="soft">Playoffs</span>' : "") + '</td><td class="l">' + res + "</td>" + (norec ? "" : "<td>" + rec + "</td>") + "</tr>";
      }).join("");
      el.innerHTML = h + '<div class="scroll"><table class="t"><tr><th>Date</th><th class="l">Opponent</th><th class="l">Result</th>' + (norec ? "" : "<th>Record</th>") + "</tr>" + body + "</table></div>"; return;
    }
    var d = /^\d{4}-\d\d-\d\d$/.test(x || "") ? x : y === S.y ? S.today : first; if (d < first) d = first; if (d > last) d = last;
    var m = monday(d), e = L.plus(m, 6), btn = function (to, t, off) { return '<button data-act="week" data-to="' + y + "/" + to + '"' + (off ? " disabled" : "") + ">" + t + "</button>"; };
    h += '<div class="aba-bar">' + btn(L.plus(m, -7), "Previous week", m <= first) + btn(L.plus(m, 7), "Next week", e >= last) + '<label class="soft">Go to <input type="date" data-act="date" data-y="' + y + '" min="' + first + '" max="' + last + '" value="' + d + '"></label></div>';
    var days = []; for (var i = 0; i < 7; i++) days.push(L.plus(m, i));
    if (y === S.y && m <= S.today && e >= S.today) days = days.filter(function (q) { return q <= S.today; }).reverse().concat(days.filter(function (q) { return q > S.today; })); // this week: newest first
    h += days.map(function (q) { var g = gs.filter(function (z) { return z.date === q; }); return g.length ? "<section><h2>" + ld(q) + "</h2>" + scoresHTML(g) + "</section>" : ""; }).join("") || '<p class="soft">No games this week.</p>';
    el.innerHTML = h;
  }

  /* ---------- real game logs ---------- */
  var LOGS = typeof ABA_LOGS === "undefined" ? {} : ABA_LOGS, NBAT = {}; T.forEach(function (t, i) { NBAT[t.nba] = i; });
  function logDate(y, k) { return (+k.slice(0, 2) > 7 ? y : +y + 1) + "-" + k.slice(0, 2) + "-" + k.slice(2); }
  function logOpp(y, k) { var g = LOGS[y].games[k]; return (g[0] === "@" ? "at " : "vs. ") + T[NBAT[g[1]]].name; }
  function lpts(r) { return 2 * r[1] + r[3] + r[5]; }
  function realSchedule(y) {
    if (REALG[y]) { schedulePage(y); return; }
    var h = '<div class="aba-bar"><h2>Dogville schedule</h2>' + picker("schedule", y, true) + "</div>";
    if (!LOGS[y]) { el.innerHTML = h + '<p class="soft">Game by game results for this season have not been added yet.</p>'; return; }
    var P = LOGS[y].players, ks = Object.keys(LOGS[y].games).sort(function (a, b) { return logDate(y, a) < logDate(y, b) ? -1 : 1; });
    h += '<p class="soft">From the original game logs. The opponents\' scores were not in them.</p><div class="scroll"><table class="t"><tr><th>Date</th><th class="l">Opponent</th><th>Dogville points</th><th>3-pointers</th><th class="l">Top scorers</th></tr>';
    ks.forEach(function (k) {
      var pt = 0, tp = 0, all = []; Object.keys(P).forEach(function (n) { P[n].forEach(function (r) { if (r[0] === k) { pt += lpts(r); tp += r[3]; all.push([lpts(r), n]); } }); });
      all.sort(function (a, b) { return b[0] - a[0]; });
      h += "<tr><td>" + sd(logDate(y, k)) + '</td><td class="l">' + esc(logOpp(y, k)) + "</td><td><strong>" + pt + "</strong></td><td>" + tp + '</td><td class="l">' + all.slice(0, 3).map(function (x) { return plink(x[1]) + " " + x[0]; }).join(", ") + "</td></tr>";
    });
    el.innerHTML = h + "</table></div>";
  }
  /* ---------- schedule ---------- */
  function schedulePage(y) {
    var c = getSeason(y), cur = c === S.cur, a = REALG[y] ? realGames(y).filter(function (g) { return g.box; }) : allDog(c, cur), w = 0, l = 0, nt = !!REALG[y] && !tally(y);
    var h = '<div class="aba-bar"><h2>Dogville schedule</h2>' + picker("schedule", y, true) + '</div><p class="soft">' + (c ? "Uses the real " + c.src + " Golden State schedule." : "From the original handwritten box scores. Select a result to see one. <strong>Final record: " + finalRec(y) + "</strong>") + '</p><div class="scroll"><table class="t"><tr><th>Date</th><th class="l">Opponent</th><th class="l">Result</th>' + (nt ? "" : "<th>Record</th>") + '<th class="l">Dogville high</th><th class="l">' + esc(OTN) + " high</th></tr>";
    a.forEach(function (g) {
      var hid = g.box && hidden(g), k = g.box && !hid; if (k && !g.po) { if (dogRes(g)[0] === "W") w++; else l++; }
      h += '<tr' + (g.date === S.today ? ' class="me"' : "") + "><td>" + sd(g.date) + '</td><td class="l">' + esc(vs(g)) + (g.po ? ' <span class="soft">Playoffs</span>' : "") + '</td><td class="l">' + (hid ? '<a href="#game/' + g.key + '/watch">Watch</a>' : k ? '<a href="#game/' + g.key + '">' + dogRes(g) + "</a>" : "") + "</td>" + (nt ? "" : "<td>" + (k ? (g.po ? "" : w + "-" + l) : "") + "</td>") + '<td class="l">' + (k ? top(g.box[0]) : "") + '</td><td class="l">' + (k ? top(g.box[1]) : "") + "</td></tr>";
    });
    el.innerHTML = h + "</table></div>";
  }

  /* ---------- standings (same columns as the original sheet) ---------- */
  function realRows(conf, y) {
    var t = realStand(y).filter(function (x) { return T[L.TI[x[0]]].conf === conf; }).sort(function (a, b) { return b[1] - a[1]; });
    return t.map(function (x, n) { return { i: L.TI[x[0]], name: x[0], r: { w: x[1], l: x[2] }, gb: t[0][1] - x[1], stk: x[3] || "", me: "", pts: 2 * x[1] - x[2], mark: n < 8 ? "*" : "#" }; });
  }
  function wpct(r) { return r.w + r.l ? (r.w / (r.w + r.l)).toFixed(3).replace(/^0/, "") : ".000"; }
  function standTable(c, conf, small, y) {
    var t = c ? L.table(c, conf) : realRows(conf, y);
    return '<div class="scroll"><table class="t"><tr><th>' + (conf === "W" ? "West" : "East") + "</th><th>W</th><th>L</th><th>PCT</th><th>GB</th>" + (small ? "" : "<th>Streak</th><th>M/E#</th>" + (c ? "<th>Home</th><th>Away</th><th>Last 10</th><th>PPG</th><th>Opp</th>" : "")) + "</tr>" + t.map(function (x, n) {
      var r = x.r, g = Math.max(1, r.w + r.l), s = c ? (r.st ? (r.st > 0 ? "W" : "L") + Math.abs(r.st) : "") : x.stk;
      return '<tr class="' + (x.i === DOG ? "me " : "") + (n === 7 ? "cut" : "") + '"><td>' + dot(x.i) + tlink(x.i, c ? c.y : y) + x.mark + "</td><td>" + r.w + "</td><td>" + r.l + "</td><td>" + wpct(r) + "</td><td>" + (x.gb || "0") + "</td>" + (small ? "" : "<td>" + s + "</td><td>" + x.me + "</td>" + (c ? "<td>" + r.hw + "-" + r.hl + "</td><td>" + r.aw + "-" + r.al + "</td><td>" + (r.l10.length ? r.l10.filter(Boolean).length + "-" + r.l10.filter(function (v) { return !v; }).length : "") + "</td><td>" + n1(r.pf / g) + "</td><td>" + n1(r.pa / g) + "</td>" : "")) + "</tr>";
    }).join("") + "</table></div>";
  }
  function standings(y) {
    var c = ABA_REAL[y] ? null : getSeason(y);
    el.innerHTML = '<div class="aba-bar"><h2>Standings</h2>' + picker("standings", y, true) + "</div><section>" + standTable(c, "W", false, y) + "</section><section>" + standTable(c, "E", false, y) + '</section><p class="soft">* clinched a playoff spot. # eliminated. The line marks the top eight. M counts down to clinching: it drops with each win, or each loss by the ninth-place team. E counts down to elimination.' + (y >= 2026 ? " Teams with the same record are ranked by the NBA's tiebreakers, starting with their games against each other." : "") + '</p>';
  }

  /* ---------- stats ---------- */
  // t: 0 GP,1 GS,2 MIN(seconds),3 FG,4 FGA,5 3P,6 3PA,7 FT,8 FTA,9 DRB,10 ORB,11 AST,12 PF,13 PTS
  function realStats(k, po, y) { var o = {}, R = ABA_REAL[y][po ? "po" : "reg"]; if (R) R[k].forEach(function (r) { var a = r.slice(1); a[2] *= 60; while (a.length < 17) a.push(NaN); /* not recorded */ o[r[0]] = a; }); return o; }
  // Usg% follows the formula in the original spreadsheet, which uses fouls in the turnover slot.
  var COL = {
    GP: [0], GS: [1], MIN: [2, "min"], MPG: [2, "pmin"], FG: [3], FGA: [4], "FG%": [3, 4], FGPG: [3, "pg"], FGAPG: [4, "pg"], "3P": [5], "3PA": [6], "3PG": [5, "pg"], "3APG": [6, "pg"], "3P%": [5, 6], "% are 3s": [6, 4],
    FT: [7], FTA: [8], "FT%": [7, 8], FTPG: [7, "pg"], DRB: [9], DRBPG: [9, "pg"], ORB: [10], ORBPG: [10, "pg"], RPG: [0, "rpg"], AST: [11], APG: [11, "pg"], STL: [14], SPG: [14, "pg"], BLK: [15], BPG: [15, "pg"], TO: [16], TOPG: [16, "pg"], PF: [12], PFPG: [12, "pg"], "Usg%": [0, "usg"], PTS: [13], PPG: [13, "pg"]
  };
  COL.REB = [0, "reb"]; COL.FTAPG = [8, "pg"]; COL["eFG%"] = [0, "efg"]; COL["TS%"] = [0, "ts"]; COL["ORB%"] = [10, "rbp", 9]; COL["DRB%"] = [9, "rbp", 10]; COL["AST%"] = [0, "astp"]; COL["TO%"] = [0, "top"]; COL["AST/TO"] = [0, "a2t"]; COL.BPM = [0, "bpm"]; COL.WAR = [0, "war"];
  var MODES = {
    totals: ["Totals", ["GP", "GS", "MIN", "FG", "FGA", "FG%", "3P", "3PA", "3P%", "FT", "FTA", "FT%", "ORB", "DRB", "REB", "AST", "STL", "BLK", "TO", "PF", "PTS"], "PTS"],
    game: ["Per game", ["GP", "GS", "MPG", "FG%", "3P%", "FT%", "ORBPG", "DRBPG", "RPG", "APG", "SPG", "BPG", "TOPG", "PFPG", "PPG"], "PPG"],
    advanced: ["Advanced", ["GP", "MPG", "FGPG", "FGAPG", "3PG", "3APG", "FTPG", "FTAPG", "% are 3s", "eFG%", "TS%", "ORB%", "DRB%", "AST%", "TO%", "AST/TO", "Usg%", "BPM", "WAR"], "MPG"]
  };
  var SHORT = { ORBPG: "ORB", DRBPG: "DRB", TOPG: "TO", PFPG: "PF" };
  function modeTabs() { return Object.keys(MODES).map(function (m) { return '<button data-act="mode" data-m="' + m + '" aria-pressed="' + (statMode === m) + '">' + MODES[m][0] + "</button>"; }).join(""); }
  // tm = team totals, tm.opp = opponent totals; all = this is the team row
  function cell(t, k, tm, all) {
    if (k === "BPM" || k === "WAR") { var av = all ? null : t.adv; return av && av.b === av.b ? (k === "BPM" ? av.b : av.w) : all ? NaN : -99; }
    var c = COL[k], m = c[1], g = t[0] || 1, share = all || !tm ? 1 : t[2] / (tm[2] / 5 || 1); // share of the game spent on the floor
    if (t.rec && t[16] === t[16] && (m === "top" || m === "a2t" || (m === "pg" && c[0] > 13))) return cell(t.rec.slice(), k, tm, all);
    if (m === undefined) return t[c[0]]; if (m === "min") return Math.round(t[2] / 60); if (m === "pmin") return t[2] / 60 / g; if (m === "pg") return t[c[0]] / g; if (m === "rpg") return (t[9] + t[10]) / g; if (m === "reb") return t[9] + t[10];
    if (m === "usg") return all ? 20 : 100 * (t[4] + 0.44 * t[8] + t[12]) / (share * (tm[4] + 0.44 * tm[8] + tm[12]) || 1);
    if (m === "efg") return t[4] ? 100 * (t[3] + 0.5 * t[5]) / t[4] : -1; if (m === "ts") return t[4] + t[8] ? 50 * t[13] / (t[4] + 0.44 * t[8]) : -1;
    if (m === "rbp") return Math.min(100, 100 * t[c[0]] / (share * (tm[c[0]] + tm.opp[c[2]]) || 1));
    if (m === "astp") return all ? 100 * t[11] / t[3] : 100 * t[11] / Math.max(1, share * tm[3] - t[3]);
    if (m === "top") return t[16] !== t[16] ? NaN : t[4] + t[8] + t[16] ? 100 * t[16] / (t[4] + 0.44 * t[8] + t[16]) : -1;
    if (m === "a2t") return t[16] !== t[16] ? NaN : t[16] ? t[11] / t[16] : -1;
    return t[m] ? 100 * t[c[0]] / t[m] : -1;
  }
  /* add seasons together. Steals, blocks and turnovers only count seasons that recorded them. */
  /* ---------- BPM and WAR ----------
     BPM (box plus-minus): points his team gains for every 100 possessions with him on the floor instead of an average player.
     The weights are the ones Basketball Reference uses, a little different for guards and big men, and then every team's
     players are moved up or down together so they add up to how much the team really outscored people by.
     WAR (wins above replacement): BPM next to a replacement player's -2, for the time he played. About 2.7 wins for each point over a full season. */
  var SPOT = { PG: 1, G: 1.5, SG: 2, SF: 3, F: 3.5, PF: 4, "F/C": 4.5, C: 5 };
  function rateTeam(o, opp) { // puts .adv on every player's line
    var ids = Object.keys(o); if (!ids.length || ids.every(function (n) { return o[n].adv; })) return o; var t = sum(o), u = sum(opp), ps = function (x) { return x[4] + 0.44 * x[8] - x[10] + x[16]; }, pc = (ps(t) + ps(u)) / 2, net = 100 * (t[13] - u[13]) / pc, pt = t[13] / (t[4] + 0.44 * t[8]), g = t[1] / 5, all = 0, raw = {};
    ids.forEach(function (n) {
      var x = o[n], f = x[2] / (t[2] / 5 || 1), k = 100 / (f * pc), z = ((SPOT[posOf(n)] || 3) - 1) / 4, m = function (a, b) { return a + (b - a) * z; }, sa = x[4] + 0.44 * x[8]; if (!(f > 0)) return;
      raw[n] = k * (0.86 * (x[13] - (pt - 1) * sa) + 0.389 * x[5] + m(0.58, 1.034) * x[11] - 0.964 * x[16] + m(0.613, 0.181) * x[10] + m(0.116, 0.181) * x[9] + m(1.369, 1.008) * x[14] + m(0.327, 0.703) * x[15] - 0.367 * x[12] - m(0.56, 0.78) * x[4] - m(0.246, 0.343) * x[8]); all += raw[n] * f;
    });
    ids.forEach(function (n) { var x = o[n], f = x[2] / (t[2] / 5 || 1), b = raw[n] === undefined ? NaN : (raw[n] + (net - all) / 5) * Math.min(1, x[2] / 12000); x.adv = { b: b, w: b === b ? (b + 2) * f * g / 82 * 2.7 : NaN, m: x[2] }; }); return o; // under 200 minutes counts for less
  }
  function advOf(l) { // seasons or teams put together
    var b = 0, w = 0, m = 0; l.forEach(function (x) { var a = x.adv; if (a && a.b === a.b) { b += a.b * a.m; w += a.w; m += a.m; } }); return { b: m ? b / m : NaN, w: m ? w : NaN, m: m };
  }
  function career(list) {
    var z = function () { return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; }, t = z(), tm = z(), rec = z(), some = false; tm.opp = z();
    list.forEach(function (r) {
      var ok = r[2][16] === r[2][16]; some = some || ok;
      for (var i = 0; i < 17; i++) { if (i < 14 || ok) { t[i] += r[2][i]; tm[i] += r[4][i]; tm.opp[i] += r[4].opp[i]; } if (ok) rec[i] += r[2][i]; }
    });
    if (!some) t[14] = t[15] = t[16] = NaN; t.rec = rec; t.adv = advOf(list.map(function (r) { return r[2]; })); return [t, tm];
  }
  function show(v, k) { var m = COL[k][1]; if (m === "bpm" || m === "war") return v !== v || v === -99 ? "-" : fmt(v, m === "bpm" ? "s" : 1); return v !== v || v < 0 ? "-" : m === undefined || m === "min" || m === "reb" ? v : n1(v); }
  function sum(o) { var a = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; Object.keys(o).forEach(function (k) { o[k].forEach(function (v, i) { a[i] += v; }); }); return a; }
  function statTable(o, name, opp, none) {
    rateTeam(o, opp); var ids = Object.keys(o), cols = MODES[statMode][1], tm = sum(o); tm.opp = sum(opp); if (sortBy !== "name" && cols.indexOf(sortBy) < 0) sortBy = MODES[statMode][2]; if (!ids.length) return "<section><h2>" + esc(name) + '</h2><p class="soft">' + (none || "No games yet.") + "</p></section>";
    ids.sort(function (a, b) { return sortBy === "name" ? (a < b ? -1 : 1) : cell(o[b], sortBy, tm) - cell(o[a], sortBy, tm) || o[b][13] - o[a][13]; });
    var tot = tm.slice(); tot[0] = tot[1] = Math.round(tm[1] / 5);
    return "<section><h2>" + esc(name) + '</h2><div class="scroll"><table class="t stick"><tr><th><button data-sort="name">Player</button></th>' + cols.map(function (c) { return "<th" + (sortBy === c ? ' aria-sort="descending"' : "") + '><button data-sort="' + c + '">' + (SHORT[c] || c) + "</button></th>"; }).join("") + "</tr>" + ids.map(function (id) { return "<tr><td>" + plink(id) + "</td>" + cols.map(function (c) { return "<td>" + show(cell(o[id], c, tm), c) + "</td>"; }).join("") + "</tr>"; }).join("") + '<tr class="tot"><td>Totals</td>' + cols.map(function (c) { return "<td>" + show(cell(tot, c, tm, true), c) + "</td>"; }).join("") + "</tr></table></div></section>";
  }
  function stats(y) {
    var c = ABA_REAL[y] ? null : getSeason(y), g = function (k) { return c ? c[statPO ? "po" : "st"][k] : realStats(k, statPO, y); };
    el.innerHTML = '<div class="aba-bar"><h2>Stats</h2>' + modeTabs() + '<button data-act="po" aria-pressed="' + statPO + '">Playoffs</button>' + picker("stats", y, true) + "</div>" + statTable(g("D"), "Dogville", g("O"), c ? "" : "Playoff stats to be added.") + statTable(g("O"), OTN, g("D"), c ? "" : "Playoff stats to be added.") + (c ? c === S.cur ? '<p class="soft">Through yesterday. Select a column name to sort.</p>' : "" : "");
  }

  /* ---------- playoffs ---------- */
  function serBox(s) {
    if (!s) return '<div class="ser none">To be decided</div>';
    var last = s.games && s.games.length ? s.games.filter(function (g) { return g.box; }) : [], me = s.hi === DOG || s.lo === DOG;
    return '<div class="ser' + (me ? " me" : "") + '"><div class="' + (s.w[0] === 4 ? "w" : "") + '"><span>' + dot(s.hi) + (s.hs || "") + " " + esc(T[s.hi].name) + "</span><span>" + s.w[0] + '</span></div><div class="' + (s.w[1] === 4 ? "w" : "") + '"><span>' + dot(s.lo) + (s.ls || "") + " " + esc(T[s.lo].name) + "</span><span>" + s.w[1] + "</span></div>" + (last.length ? "<div><span>" + last.map(function (g) { return '<a href="#game/' + g.key + '">G' + g.gn + "</a>"; }).join(" ") + "</span></div>" : "") + "</div>";
  }
  function allScores(ss) {
    var o = [4, 3, 2, 1].map(function (rd) {
      var x = ss.filter(function (s) { return s.r === rd && ((s.sc && s.sc.length) || (s.games && s.games.length)); }); if (!x.length) return "";
      return "<section><h2>" + L.RN[rd] + '</h2><ul class="scores series">' + x.map(function (s) {
        var a = T[s.hi].name, b = T[s.lo].name, g = s.sc ? s.sc.map(function (v, i) { return [v[0], v[1], v[2], (s.games || [])[i]]; }) : s.games.map(function (z) { return z.h === s.hi ? [z.hs, z.as, z.ot, z] : [z.as, z.hs, z.ot, z]; });
        var up = s.w[0] >= s.w[1], done = s.w[0] === 4 || s.w[1] === 4;
        return "<li><strong>" + esc(up ? a : b) + (done ? " wins " : s.w[0] === s.w[1] ? " and " + esc(b) + " are tied " : " leads ") + Math.max(s.w[0], s.w[1]) + "-" + Math.min(s.w[0], s.w[1]) + "</strong>" + g.map(function (v, i) {
          var w = v[0] > v[1], t = esc(w ? a : b) + " " + Math.max(v[0], v[1]) + ", " + esc(w ? b : a) + " " + Math.min(v[0], v[1]) + (v[2] ? " OT" : "");
          return "<small>Game " + (i + 1) + ": " + (v[3] && v[3].box ? '<a href="#game/' + v[3].key + '">' + t + "</a>" : t) + "</small>";
        }).join("") + "</li>";
      }).join("") + "</ul></section>";
    }).join("");
    return o ? '<div class="allscores">' + o + "</div>" : "";
  }
  function playoffs(y) {
    var c = ABA_REAL[y] ? null : getSeason(y), ss, h = '<div class="aba-bar"><h2>' + (y + 1) + " ABA playoffs</h2>" + picker("playoffs", y, true) + "</div>", proj = false, champ = c ? c.champ : realChamp(y);
    if (c) ss = c.series; else { var sdn = {}; ["W", "E"].forEach(function (k) { realRows(k, y).forEach(function (x, i) { sdn[x.name] = i + 1; }); }); Object.keys(ABA_REAL[y].seeds || {}).forEach(function (n) { sdn[n] = ABA_REAL[y].seeds[n]; }); ss = (ABA_REAL[y].bracket || []).map(function (b) { return { conf: b[0], r: b[1], hi: L.TI[b[2]], w: [b[3], b[5]], lo: L.TI[b[4]], hs: sdn[b[2]], ls: sdn[b[4]], sc: b[6], games: b[2] === "Dogville" || b[4] === "Dogville" ? realGames(y).filter(function (g) { return g.po === b[1]; }) : [] }; }); }
    if (!c && !ss.length) { // real season with no bracket yet: the first round follows from the standings
      ["W", "E"].forEach(function (k) { var t = realRows(k, y); [[0, 7], [3, 4], [2, 5], [1, 6]].forEach(function (p) { ss.push({ conf: k, r: 1, hi: t[p[0]].i, lo: t[p[1]].i, hs: p[0] + 1, ls: p[1] + 1, w: ["", ""] }); }); });
      h += '<p class="soft">Playoff results to be added. These are the quarterfinal matchups from the final standings.</p>';
    }
    if (!ss) { proj = true; ss = []; ["W", "E"].forEach(function (k) { var t = L.table(c, k); [[0, 7], [3, 4], [2, 5], [1, 6]].forEach(function (p) { ss.push({ conf: k, r: 1, hi: t[p[0]].i, lo: t[p[1]].i, hs: p[0] + 1, ls: p[1] + 1, w: [0, 0] }); }); }); }
    if (champ !== null && champ !== undefined) h += "<p><strong>" + esc(T[champ].name) + "</strong> won the championship.</p>"; else if (proj) h += '<p class="soft">The playoffs have not started. This is how the quarterfinals would look if the season ended today.</p>';
    var col = function (k, r, n, t) { var x = ss.filter(function (s) { return s.conf === k && s.r === r; }), o = ""; for (var i = 0; i < n; i++) o += serBox(x[i]); return "<div class=\"rnd\"><h3>" + t + '</h3><div class="col">' + o + "</div></div>"; };
    el.innerHTML = h + '<div class="scroll"><div class="bracket">' + col("W", 1, 4, "West Quarterfinals") + col("W", 2, 2, "Semifinals") + col("W", 3, 1, "Conference Finals") + col("F", 4, 1, "ABA Finals") + col("E", 3, 1, "Conference Finals") + col("E", 2, 2, "Semifinals") + col("E", 1, 4, "East Quarterfinals") + "</div></div>" + allScores(ss);
  }

  /* ---------- rosters ---------- */
  function yearWord(s) { return s > 1.05 ? "Career year" : s > 0.4 ? "Good year" : s < -1.05 ? "Rough year" : s < -0.4 ? "Down year" : "Normal year"; }
  function coach(k) { var c = ABA_STAFF.coaches[k]; return '<div class="crew coach"><span>' + pic(c[1], "xs", c[0]) + "Head coach: " + esc(c[0]) + "</span></div>"; }
  function coaches(g) { // both coaches, visitors first
    var d = "<span>" + pic(ABA_STAFF.coaches.D[1], "xs") + "Dogville coach: " + esc(ABA_STAFF.coaches.D[0]) + "</span>", o = "<span>" + pic(ABA_STAFF.coaches.O[1], "xs") + esc(T[g.h === DOG ? g.a : g.h].name) + " coach: " + esc(ABA_STAFF.coaches.O[0]) + "</span>";
    return g.h === DOG ? o + d : d + o;
  }
  function openRosters(y) {
    var o = ABA_REAL[y] ? opening(y) : getSeason(y).open, h = '<div class="aba-bar"><h2>Opening night rosters</h2>' + picker("rosters", y, true) + "</div>";
    if (!o) { el.innerHTML = h + '<p class="soft">The season has not started.</p>'; return; }
    var one = function (k, n) { var out = (o.out || {})[k] || []; return "<section><h2>" + esc(n) + '</h2>' + coach(k) + '<ul class="cards">' + o[k].map(function (id) { return card(id, "No. " + numIn(y, k, id)); }).join("") + out.map(function (id) { return card(id, "No. " + numIn(y, k, id) + ". Out"); }).join("") + "</ul></section>"; };
    el.innerHTML = h + one("D", "Dogville") + one("O", OTN);
  }
  function rosters(y) {
    if (y !== S.y) { openRosters(y); return; }
    var c = S.cur, tab = function (k, name) {
      return "<section><h2>" + esc(name) + '</h2>' + coach(k) + '<div class="scroll"><table class="t"><tr><th>No.</th><th class="l">Player</th><th class="l">Pos</th><th>PPG</th><th>RPG</th><th>APG</th><th class="l">Form</th><th>Signed</th></tr>' + L.roster(S, k).map(function (p) {
        var t = c.st[k][p.id] || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], g = t[0] || 1;
        return "<tr><td>" + numIn(S.y, k, p.id) + "</td><td class=\"l\"><div class=\"who rost\">" + face(p.id) + "<span>" + plink(p.id) + (p.inj ? '<br><span class="soft">Out ' + (p.inj > 90 ? "for the season" : p.inj + (p.inj > 1 ? " games" : " game")) + ", " + p.why + "</span>" : "") + "</span></div></td><td class=\"l\">" + posOf(p.id) + "</td><td>" + n1(t[13] / g) + "</td><td>" + n1((t[9] + t[10]) / g) + "</td><td>" + n1(t[11] / g) + '</td><td class="l">' + yearWord(p.f.score) + "</td><td>" + (p.ten && p.ten < "9" ? "10-day" : p.end) + "</td></tr>";
      }).join("") + "</table></div></section>";
    };
    el.innerHTML = '<div class="aba-bar"><h2>Current rosters</h2>' + picker("rosters", y, true) + '</div><div class="aba-half">' + tab("D", "Dogville") + tab("O", OTN) + '</div><div class="aba-half"><section><h2>Free agents</h2><p>' + L.roster(S, "F").map(function (p) { return plink(p.id); }).join(", ") + "</p></section><section><h2>Moves and injuries, " + c.label + "</h2>" + newsHTML(c.txns, 200) + "</section></div>";
  }

  /* ---------- history ---------- */
  function goneIds() { return Object.keys(ABA_GONE).filter(function (n) { return !S.P[n] && !ABA_GONE[n].staff; }); }
  function goneCard(n) { return card(n, L.label(ABA_ARRIVED[n] || 2012) + " to " + L.label((ABA_GONE[n] || S.left[n]).last) + ". " + (ABA_GONE[n] || S.left[n]).why + "."); }
  function card(id, sub) { return '<li><a href="#player/' + encodeURIComponent(id) + '">' + face(id, "md") + "<strong>" + esc(full(id)) + "</strong></a><small>" + (posOf(id) ? posOf(id) + (sub ? ". " : "") : "") + esc(sub) + "</small></li>"; }
  function staffCard(a, sub) { return "<li>" + (ABA_GONE[a[0]] ? '<a href="#player/' + encodeURIComponent(a[0]) + '">' : "") + pic(a[1], "md", a[0]) + "<strong>" + esc(a[0]) + "</strong>" + (ABA_GONE[a[0]] ? "</a>" : "") + "<small>" + sub + "</small></li>"; }
  function playersPage() {
    var grp = function (k, name) { return "<section><h2>" + esc(name) + '</h2><ul class="cards">' + L.roster(S, k).map(function (p) { return card(p.id, k === "F" ? nowText(p.id).replace(/^./, function (x) { return x.toUpperCase(); }) : "No. " + numIn(S.y, k, p.id) + ". Since " + L.label(ABA_ARRIVED[p.id] || 2012)); }).join("") + "</ul></section>"; };
    el.innerHTML = grp("D", "Dogville") + grp("O", OTN) + grp("F", "Free agents") + '<section><h2>Gone but not forgotten</h2><ul class="cards">' + goneIds().map(goneCard).join("") + '</ul></section>' + (Object.keys(S.left).length ? '<section><h2>Former players</h2><ul class="cards">' + Object.keys(S.left).sort(function (a, b) { return S.left[b].last - S.left[a].last || (a < b ? -1 : 1); }).map(goneCard).join("") + "</ul></section>" : "") + '<section><h2>League staff</h2><ul class="cards">' + staffCard(ABA_STAFF.commissioner, "Commissioner") + staffCard(ABA_STAFF.announcer, "Announcer") + staffCard(ABA_STAFF.coaches.D, "Dogville head coach") + staffCard(ABA_STAFF.coaches.O, esc(OTN) + " head coach") + ABA_STAFF.referees.map(function (a) { return staffCard(a, "Referee"); }).join("") + "</ul></section>";
  }
  function realChamp(y) { var f = (ABA_REAL[y].bracket || []).filter(function (b) { return b[1] === 4; })[0]; return f ? L.TI[f[3] > f[5] ? f[2] : f[4]] : null; }
  function realHist(y) { // one row, worked out from the real sheets
    var st = realStand(y).filter(function (r) { return r[0] === "Dogville"; })[0], b = (ABA_REAL[y].bracket || []).filter(function (x) { return x[2] === "Dogville" || x[4] === "Dogville"; }).pop(), ch = realChamp(y), o = realStats("D", false, y);
    var res = !ABA_REAL[y].bracket ? "Playoff results to be added" : !b ? "" : (b[2] === "Dogville") === (b[3] > b[5]) ? "Won the title" : "Lost in the " + L.RN[b[1]] + " to " + (b[2] === "Dogville" ? b[4] : b[2]);
    var led = Object.keys(o).filter(function (id) { return o[id][0] >= 33; }).sort(function (a, c) { return o[c][13] / o[c][0] - o[a][13] / o[a][0]; })[0];
    return '<tr><td><a href="#standings/' + y + '">' + L.label(y) + '</a></td><td>' + st[1] + "-" + st[2] + '</td><td class="l">' + esc(res) + '</td><td class="l">' + (ch === null ? "" : esc(T[ch].name)) + '</td><td class="l">' + (led ? plink(led) + " " + n1(o[led][13] / o[led][0]) : "") + "</td></tr>";
  }
  function history() {
    var hi = [], rows = seasons().slice().reverse().map(function (c) {
      var r = c.rec[DOG], ser = (c.series || []).filter(function (s) { return s.hi === DOG || s.lo === DOG; }), l = ser[ser.length - 1], res;
      if (c === S.cur && c.champ === null) res = "In progress"; else if (!l) res = "Missed the playoffs"; else if (c.champ === DOG) res = "Won the title"; else res = "Lost in the " + L.RN[l.r] + " to " + T[l.hi === DOG ? l.lo : l.hi].name;
      allDog(c).forEach(function (g) { if (g.box && g.date < S.today) g.box.forEach(function (b, i) { Object.keys(b).forEach(function (id) { hi.push([b[id][13], id, i ? OTN : "Dogville", g, c]); }); }); });
      var led = Object.keys(c.st.D).filter(function (id) { return c.st.D[id][0] >= 0.4 * (r.w + r.l); }).sort(function (a, b) { return c.st.D[b][13] / c.st.D[b][0] - c.st.D[a][13] / c.st.D[a][0]; })[0];
      return [c.y, "<tr><td>" + '<a href="#standings/' + c.y + '">' + c.label + "</a></td><td>" + r.w + "-" + r.l + '</td><td class="l">' + esc(res) + '</td><td class="l">' + (c.champ !== null ? esc(T[c.champ].name) : "") + '</td><td class="l">' + (led ? plink(led) + " " + n1(c.st.D[led][13] / c.st.D[led][0]) : "") + "</td></tr>"];
    });
    REAL.forEach(function (y) { rows.push([y, realHist(y)]); });
    if (!ABA_REAL[2017]) rows.push([2017, '<tr><td>2017-18</td><td></td><td class="l soft">Stats to be added</td><td></td><td></td></tr>']);
    rows.sort(function (a, b) { return b[0] - a[0]; }); rows = rows.map(function (r) { return r[1]; });
    Object.keys(LOGS).forEach(function (y) { if (REALG[y]) return; Object.keys(LOGS[y].players).forEach(function (n) { LOGS[y].players[n].forEach(function (r) { hi.push([lpts(r), n, "Dogville", { date: logDate(y, r[0]), real: logOpp(y, r[0]), y: y }]); }); }); });
    realDog().forEach(function (g) { g.box.forEach(function (b, i) { Object.keys(b).forEach(function (id) { hi.push([b[id][13], id, i ? OTN : "Dogville", g]); }); }); });
    hi.sort(function (a, b) { return b[0] - a[0] || (a[3].date < b[3].date ? -1 : 1); });
    el.innerHTML = '<section><h2>Season by season</h2><div class="scroll"><table class="t"><tr><th>Season</th><th>Dogville</th><th class="l">Finish</th><th class="l">Champion</th><th class="l">Leading scorer</th></tr>' + rows.join("") + "</table></div></section>" + '<section><h2>Gone but not forgotten</h2><ul class="cards">' + goneIds().map(goneCard).join("") + "</ul></section>" + '<section><h2>Biggest scoring games</h2><div class="scroll"><table class="t"><tr><th>Player</th><th>PTS</th><th class="l">Team</th><th class="l">Game</th></tr>' + hi.slice(0, 15).map(function (x) { return "<tr><td>" + plink(x[1]) + "</td><td>" + x[0] + '</td><td class="l">' + esc(x[2]) + '</td><td class="l"><a href="#' + (typeof x[3].real === "string" ? "schedule/" + x[3].y : "game/" + x[3].key) + '">' + sd(x[3].date) + ", " + x[3].date.slice(0, 4) + "</a> (Dogville " + esc(typeof x[3].real === "string" ? x[3].real : vs(x[3])) + ")</td></tr>"; }).join("") + "</table></div></section>";
  }

  /* ---------- career highs, each one linked to its box score ---------- */
  var HI = [["Points", "PTS", 13], ["Rebounds", "TRB", function (b) { return b[9] + b[10]; }], ["Assists", "AST", 11], ["Steals", "STL", 14], ["Blocks", "BLK", 15], ["Minutes", "MP", 2], ["Field goals", "FG", 3], ["Field goal attempts", "FGA", 4], ["3-pointers", "3P", 5], ["3-point attempts", "3PA", 6], ["Free throws", "FT", 7], ["Free throw attempts", "FTA", 8], ["Offensive rebounds", "ORB", 10], ["Defensive rebounds", "DRB", 9], ["Turnovers", "TOV", 16], ["Personal fouls", "PF", 12]];
  function playerGames(id, po) { // every recorded game he played in, oldest first
    var o = [], add = function (y, g) { if (!g.box || !!g.po !== po) return; var i = g.box[0][id] ? 0 : g.box[1][id] ? 1 : -1; if (i < 0 || !(g.box[i][id][2] > 0 || g.real)) return;
      var tm = i ? (g.h === DOG ? g.a : g.h) : DOG, home = g.h === tm, us = home ? g.hs : g.as, th = home ? g.as : g.hs;
      o.push({ y: y, date: g.date, b: g.box[i][id], tm: T[tm].name, op: (home ? "vs. " : "at ") + T[home ? g.a : g.h].name, res: (us > th ? "W " : "L ") + us + "-" + th, to: "game/" + g.key }); };
    seasons().forEach(function (c) { allDog(c).forEach(function (g) { add(c.y, g); }); });
    Object.keys(REALG).forEach(function (y) { realGames(+y).forEach(function (g) { add(+y, g); }); });
    if (!po) Object.keys(LOGS).forEach(function (y) { if (REALG[y]) return; (LOGS[y].players[id] || []).forEach(function (r) { // only shooting was written down
      var b = [1]; for (var i = 1; i < 17; i++) b.push(NaN); b[3] = r[1]; b[4] = r[2]; b[5] = r[3]; b[6] = r[4]; b[7] = r[5]; b[8] = r[6]; b[13] = lpts(r);
      o.push({ y: +y, date: logDate(y, r[0]), b: b, tm: "Dogville", op: logOpp(y, r[0]), res: "", to: "schedule/" + y }); }); });
    return o.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function best(gs, f) { // his highest, the latest one if he did it more than once
    var x = null, n = 0; gs.forEach(function (g) { var v = typeof f === "function" ? f(g.b) : g.b[f]; if (v !== v) return; if (!x || v > x.v) { x = { v: v, g: g }; n = 1; } else if (v === x.v) { x.g = g; n++; } }); if (x) x.n = n; return x;
  }
  function highs(id) {
    var p = S.P[id], gone = !p && (ABA_GONE[id] || S.left[id]); if (!p && !gone) { el.innerHTML = "<p>No player by that name.</p>"; return; }
    var gs = playerGames(id, playerPO), val = function (v, k) { return k === "MP" ? mmss(v) : v; };
    var h = '<div class="bio">' + face(id, "lg") + "<div><h2>" + esc(full(id)) + ' career highs</h2><p><a href="#player/' + encodeURIComponent(id) + '">Back to stats</a></p></div></div><div class="aba-bar br-tabs"><button data-act="preg" aria-pressed="' + !playerPO + '">Regular Season</button><button data-act="ppost" aria-pressed="' + playerPO + '">Playoffs</button></div>';
    if (!gs.length) { el.innerHTML = h + '<p class="soft">No ' + (playerPO ? "playoff " : "") + "games with a box score yet.</p>"; return; }
    h += '<section><h2 class="br-h">Career Highs</h2><div class="scroll"><table class="br hi"><thead><tr><th class="l">Stat</th><th>High</th><th>Date</th><th class="l">Team</th><th class="l">Opponent</th><th class="l">Result</th><th>Times</th></tr></thead><tbody>' + HI.map(function (x) {
      var m = best(gs, x[2]); if (!m) return ""; if (!m.v) return '<tr><th scope="row">' + x[0] + '</th><td>0</td><td></td><td class="l"></td><td class="l"></td><td class="l"></td><td></td></tr>';
      return '<tr><th scope="row">' + x[0] + '</th><td><a href="#' + m.g.to + '"><strong>' + val(m.v, x[1]) + '</strong></a></td><td><a href="#' + m.g.to + '">' + full8(m.g.date) + '</a></td><td class="l">' + esc(m.g.tm) + '</td><td class="l">' + esc(m.g.op) + '</td><td class="l">' + m.g.res + "</td><td>" + m.n + "</td></tr>";
    }).join("") + "</tbody></table></div></section>";
    var ys = {}; gs.forEach(function (g) { (ys[g.y] = ys[g.y] || []).push(g); });
    h += '<section><h2 class="br-h">Highs by Season</h2><div class="scroll"><table class="br"><thead><tr><th>Season</th>' + HI.map(function (x) { return "<th>" + x[1] + "</th>"; }).join("") + "</tr></thead><tbody>" + Object.keys(ys).sort().map(function (y) {
      return '<tr><th scope="row"><a href="#stats/' + y + '">' + L.label(+y) + "</a></th>" + HI.map(function (x) { var m = best(ys[y], x[2]), all = best(gs, x[2]); if (!m) return "<td></td>"; var t = val(m.v, x[1]); return "<td>" + (m.v ? '<a href="#' + m.g.to + '" title="' + esc(full8(m.g.date) + ", " + m.g.op) + '">' + (m.v === all.v ? "<strong>" + t + "</strong>" : t) + "</a>" : t) + "</td>"; }).join("") + "</tr>";
    }).join("") + "</tbody></table></div></section>";
    var note = ["Select any number to open that game. Bold means a career high. If he reached it more than once, the link goes to the latest game."];
    if (REALG[2018] && ys[2018]) note.push("Steals, blocks and turnovers were not written down in the 2018-19 box scores.");
    if (REALG[2017] && ys[2017]) note.push("The 2017-18 box scores only have shooting, rebounds and points.");
    if (!REALG[2017] && ABA_REAL[2017] && (realStats("D", playerPO, 2017)[id] || realStats("O", playerPO, 2017)[id])) note.push(ys[2017] ? "2017-18 only has Dogville\'s shooting so far, so those links go to the schedule." : "There are no box scores for him in 2017-18 yet.");
    el.innerHTML = h + '<p class="soft notes">' + note.join(" ") + "</p>";
  }

  /* ---------- every transaction ---------- */
  var TEAMS2 = ["Dogville", OTN], KINDS = [["all", "All", function (t) { return ["injury", "tussle", "title"].indexOf(t.type) < 0; }], ["sign", "Signings", function (t) { return t.type !== "trade" && /sign/i.test(t.text) && !/not re-signed/.test(t.text); }], ["trade", "Trades", function (t) { return t.type === "trade"; }], ["cut", "Waived or left", function (t) { return t.type !== "trade" && /waive|not re-signed|leaves|retire|is up|ended|disappear/i.test(t.text) || t.type === "gone"; }], ["num", "Numbers", function (t) { return t.type === "num"; }], ["inj", "Injuries and suspensions", function (t) { return t.type === "injury" || t.type === "tussle"; }]];
  function yearName(y) { return L.label(y); }
  function moveYears() { return seasons().map(function (c) { return c.y; }).concat(Object.keys(REALG).map(Number)).sort(); }
  var mvc = {};
  function movesIn(y) { // oldest first
    if (mvc[y]) return mvc[y]; var c = REALG[y] ? null : getSeason(y), o = [], op = REALG[y] ? opening(y) : c && c === S.seasons[0] ? c.open : null;
    if (op) ["D", "O"].forEach(function (k) { var l = op[k].concat((op.out || {})[k] || []); o.push({ date: y + "-10-01", when: "Oct", type: "open", text: TEAMS2[k === "D" ? 0 : 1] + " opening night roster: " + l.join(", ") + ".", who: l }); });
    if (c) return mvc[y] = o.concat(c.txns.concat(numTx(y)).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }));
    o = o.concat(realTx(y), realOut(y), numTx(y)); Object.keys(ABA_GONE).forEach(function (n) { var G = ABA_GONE[n]; if (!G.staff && G.last === y) o.push({ date: y + 1 + "-06-30", type: "gone", text: n + ": " + G.why + ".", who: [n] }); });
    return mvc[y] = o.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  var MV = { kind: "all", team: "", who: "" };
  function linkWho(text, who) { // names in a move link to the player
    var x = esc(text), l = (who || []).slice().sort(function (a, b) { return b.length - a.length; }).map(function (n) { return esc(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }); if (!l.length) return x;
    return x.replace(new RegExp("(^|[^A-Za-z])(" + l.join("|") + ")(?![A-Za-z])", "g"), function (m, a, n) { return a + plink(n); });
  }
  function transactions(yy) {
    var every = yy === "all", y = every ? null : +yy, all = every ? moveYears().reduce(function (a, q) { return a.concat(movesIn(q)); }, []) : movesIn(y), K1 = KINDS.filter(function (k) { return k[0] === MV.kind; })[0] || KINDS[0], ids = {}, h, mon = "", n = 0;
    all.forEach(function (t) { t.who.forEach(function (w) { ids[w] = 1; }); }); if (MV.who && !ids[MV.who]) ids[MV.who] = 1;
    var l = all.filter(function (t) { return K1[2](t) && (!MV.team || t.type === "tussle" || t.text.indexOf(MV.team) >= 0) && (!MV.who || t.who.indexOf(MV.who) >= 0); }).slice().reverse(), opt = function (v, t, on) { return '<option value="' + esc(v) + '"' + (on ? " selected" : "") + ">" + esc(t) + "</option>"; };
    h = '<div class="aba-bar"><h2>Transactions</h2><select data-act="mvy" aria-label="Season">' + opt("all", "All seasons", every) + moveYears().slice().reverse().map(function (q) { return opt(q, yearName(q), q === y); }).join("") + '</select><select data-act="mvt" aria-label="Team">' + opt("", "Both teams", !MV.team) + TEAMS2.map(function (t) { return opt(t, t, t === MV.team); }).join("") + '</select><select data-act="mvp" aria-label="Player">' + opt("", "All players", !MV.who) + Object.keys(ids).sort().map(function (w) { return opt(w, w, w === MV.who); }).join("") + '</select></div><div class="aba-bar">' + KINDS.map(function (k) { return '<button data-act="mvk" data-k="' + k[0] + '" aria-pressed="' + (k === K1) + '">' + k[1] + "</button>"; }).join("") + "</div>";
    if (!l.length) { el.innerHTML = h + '<p class="soft">Nothing here' + (every ? "." : " for " + yearName(y) + ".") + "</p>"; return; }
    h += '<p class="soft">' + l.length + (l.length === 1 ? " move" : " moves") + ", newest first.</p>" + l.map(function (t) { var m = MONTH[+t.date.slice(5, 7) - 1] + " " + t.date.slice(0, 4), o = m === mon ? "" : (n++ ? "</ul></section>" : "") + '<section><h3>' + m + '</h3><ul class="news tx">'; mon = m; return o + "<li><time>" + (t.when || sd(t.date)) + "</time><span>" + linkWho(t.text, t.who) + "</span></li>"; }).join("") + "</ul></section>"; el.innerHTML = h;
  }
  var MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  /* ---------- a player's transactions ---------- */
  function moveText(id, t) { // the league note, told from this player's side
    var x = t.text, w = x.split(" and waives "), m; if (t.type === "trade") return x;
    if ((m = x.match(/^(.*?) sends .* to the D-League$/))) return "Sent to the D-League by " + m[1]; if ((m = x.match(/^(.*?) calls .* up from the D-League$/))) return "Called up from the D-League by " + m[1];
    if (t.who.length > 1 && (m = x.match(/^((?:(?! signs ).)*?) waives .* and /))) return "Waived by " + m[1];
    if (w[1] === id) return "Waived by " + w[0].split(" signs ")[0]; x = w[0];
    if (x.slice(-8 - id.length) === " waives " + id) return "Waived by " + x.slice(0, -8 - id.length);
    if (x.indexOf("Newcomer " + id) === 0) return x.indexOf("free agent") > 0 ? "Joined" + x.split(" joins")[1] : "Joined the league and signed with " + x.split(" signs with ")[1];
    if (x.indexOf(id + "'s 10-day") === 0) return "10-day contract with " + x.split(" with ")[1].replace(" is up", "") + " ended";
    if ((m = x.split(" signs " + id)).length === 2) { var r = m[1], from = ""; [" from a team in ", " from the "].forEach(function (f) { if (r.indexOf(f) === 0) { from = r.slice(f.length).split(/ to | for /)[0]; r = r.slice(f.length + from.length); from = (f === " from the " ? "the " : "") + from; } });
      if ((ABA_JOINED[id] || {}).date === t.date) return "Joined the league" + r + " and signed with " + m[0]; return (r.indexOf("10-day") > 0 ? "Signed a 10-day contract with " + m[0] : "Signed with " + m[0] + r) + (from ? " after playing in " + from : ""); }
    if (x.indexOf(id + " ") === 0 || x.indexOf(id + ": ") === 0) x = x.slice(id.length).replace(/^:? /, "");
    [["re-signs with", "Re-signed with"], ["is not re-signed by", "Not re-signed by"], ["leaves", "Left"], ["retires", "Retired"], ["had", "Had"]].forEach(function (p) { if (x.indexOf(p[0]) === 0) x = p[1] + x.slice(p[0].length); });
    return x.replace(" and becomes a free agent", " and became a free agent").replace(" and signs with", " and signed with");
  }
  function realTx(y) { return (ABA_TXNS[y] || []).map(function (r) { return { date: r[0], type: r[1], text: r[2].replace(/Other Team/g, OTN), who: r[3] }; }); }
  function realOut(y) { // long injuries and suspensions, from the lists of who was out
    var o = [], run = {}, end = function (n) { var r = run[n]; delete run[n]; if (r && r.n >= 3) o.push({ date: r.date, type: "injury", text: n + " (" + r.tm + ") misses " + r.n + " games (" + r.why.toLowerCase() + ")", who: [n] }); };
    realGames(y).forEach(function (g) { if (!g.box) return; ["D", "O"].forEach(function (k, i) { g.raw[k].forEach(function (z) { end(z[0]); }); g.raw["x" + k].forEach(function (z) {
      var n = z[0], w = z[1].split(" - ")[1] || ""; if (/Suspend/.test(w)) { o.push({ date: g.date, type: "tussle", text: "Commissioner Nicholas the Dog suspends " + n + " 1 game", who: [n] }); return; }
      if (!w || /Rest|Coach|Personal|Transaction|Dress/.test(w)) { end(n); return; } if (run[n]) run[n].n++; else run[n] = { n: 1, date: g.date, tm: TEAMS2[i], why: w }; }); }); });
    Object.keys(run).forEach(end); return o;
  }
  function moves(id) { // [sort key, date to show, text], oldest first
    var o = [], TM = { D: "Dogville", O: OTN }, first = S.seasons[0];
    ["D", "O"].forEach(function (k) { if (first.open && first.open[k].concat((first.open.out || {})[k] || []).indexOf(id) >= 0) o.push([first.y + "-10-01", first.label, "Started the season with " + TM[k]]); });
    seasons().forEach(function (c) { c.txns.forEach(function (t, i) { if (t.who.indexOf(id) >= 0 && t.type !== "injury" && t.type !== "tussle") o.push([t.date + "|" + (1000 + i), full8(t.date), moveText(id, t)]); }); });
    moveYears().forEach(function (y) { numTx(y).forEach(function (t) { if (t.who[0] === id) o.push([t.date + "|0", full8(t.date), t.text.replace(id + " switches", "Switched")]); }); });
    REAL.forEach(function (y) { realTx(y).forEach(function (t, i) { if (t.who.indexOf(id) >= 0) o.push([t.date + "|" + (1000 + i), full8(t.date), moveText(id, t)]); }); });
    var G = ABA_GONE[id]; if (G && !G.staff && !S.P[id] && !o.some(function (x) { return x[0] > G.last + 1 + "-04"; })) o.push([G.last + 1 + "-06-30", "After " + L.label(G.last), G.why]);
    return o.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
  }
  function movesHTML(id) { var m = moves(id); return m.length ? '<section><h2 class="br-h">Transactions</h2><ul class="news moves">' + m.map(function (x) { return "<li><time>" + esc(x[1]) + "</time><span>" + esc(x[2]) + "</span></li>"; }).join("") + "</ul></section>" : ""; }
  function full8(d) { return sd(d) + ", " + d.slice(0, 4); }

  /* ---------- player ---------- */
  /* laid out like a Basketball Reference player page */
  function possOf(x) { return x[4] + 0.44 * x[8] - x[10] + x[16]; }
  function onFloor(t, tm) { return t[2] / (tm[2] / 5 || 1); } // share of the game spent playing
  function rat(a, b) { return b ? a / b : NaN; }
  function per(i) { return function (t) { return t[i] / (t[0] || 1); }; }
  function tot(i) { return function (t) { return t[i]; }; }
  // label, value, format (p = .457, 1 = one decimal, 0 = whole number), title
  function shoot(f, d) {
    return [["G", tot(0), 0], ["GS", tot(1), 0], ["MP", function (t) { return t[2] / 60 / (d ? 1 : t[0] || 1); }, d ? 0 : 1, d ? "Minutes" : "Minutes per game"],
      ["FG", f(3), d ? 0 : 1], ["FGA", f(4), d ? 0 : 1], ["FG%", function (t) { return rat(t[3], t[4]); }, "p"], ["3P", f(5), d ? 0 : 1], ["3PA", f(6), d ? 0 : 1], ["3P%", function (t) { return rat(t[5], t[6]); }, "p"],
      ["2P", function (t) { return f(3)(t) - f(5)(t); }, d ? 0 : 1], ["2PA", function (t) { return f(4)(t) - f(6)(t); }, d ? 0 : 1], ["2P%", function (t) { return rat(t[3] - t[5], t[4] - t[6]); }, "p"], ["eFG%", function (t) { return rat(t[3] + 0.5 * t[5], t[4]); }, "p", "Shooting percentage that counts a 3 as worth more"],
      ["FT", f(7), d ? 0 : 1], ["FTA", f(8), d ? 0 : 1], ["FT%", function (t) { return rat(t[7], t[8]); }, "p"], ["ORB", f(10), d ? 0 : 1, "Offensive rebounds"], ["DRB", f(9), d ? 0 : 1, "Defensive rebounds"], ["TRB", function (t) { return f(9)(t) + f(10)(t); }, d ? 0 : 1, "Total rebounds"],
      ["AST", f(11), d ? 0 : 1], ["STL", f(14), d ? 0 : 1], ["BLK", f(15), d ? 0 : 1], ["TOV", f(16), d ? 0 : 1], ["PF", f(12), d ? 0 : 1], ["PTS", f(13), d ? 0 : 1]];
  }
  var BR = [["Per Game", shoot(per, false)], ["Totals", shoot(tot, true)], ["Advanced", [["G", tot(0), 0], ["GS", tot(1), 0], ["MP", function (t) { return t[2] / 60; }, 0, "Minutes"],
    ["TS%", function (t) { return rat(t[13], 2 * (t[4] + 0.44 * t[8])); }, "p", "True shooting percentage"], ["3PAr", function (t) { return rat(t[6], t[4]); }, "p", "Share of shots that are 3s"], ["FTr", function (t) { return rat(t[8], t[4]); }, "p", "Free throws per shot"],
    ["ORB%", function (t, m) { return Math.min(100, 100 * t[10] / (onFloor(t, m) * (m[10] + m.opp[9]) || 1)); }, 1], ["DRB%", function (t, m) { return Math.min(100, 100 * t[9] / (onFloor(t, m) * (m[9] + m.opp[10]) || 1)); }, 1],
    ["TRB%", function (t, m) { return Math.min(100, 100 * (t[9] + t[10]) / (onFloor(t, m) * (m[9] + m[10] + m.opp[9] + m.opp[10]) || 1)); }, 1], ["AST%", function (t, m) { return 100 * t[11] / Math.max(1, onFloor(t, m) * m[3] - t[3]); }, 1],
    ["STL%", function (t, m) { return 100 * t[14] / (onFloor(t, m) * possOf(m.opp) || 1); }, 1], ["BLK%", function (t, m) { return 100 * t[15] / (onFloor(t, m) * (m.opp[4] - m.opp[6]) || 1); }, 1], ["TOV%", function (t) { return 100 * rat(t[16], t[4] + 0.44 * t[8] + t[16]); }, 1],
    ["USG%", function (t, m) { return cell(t, "Usg%", m); }, 1, "Share of the team's plays used"], ["AST/TO", function (t) { return rat(t[11], t[16]); }, 1], ["BPM", function (t) { return t.adv ? t.adv.b : NaN; }, "s"], ["WAR", function (t) { return t.adv ? t.adv.w : NaN; }, 1]]]];
  function fmt(v, f) { if (v !== v) return ""; if (f === "p") return v.toFixed(3).replace(/^0/, ""); if (f === "s") return (v >= 0.05 ? "+" : "") + v.toFixed(1).replace(/^-0\.0$/, "0.0"); return f ? v.toFixed(1).replace(/^-0\.0$/, "0.0") : String(Math.round(v)); }
  /* everyone's season lines, both teams added together, for finding league leaders */
  var lines = {};
  function seasonLines(y) {
    if (lines[y]) return lines[y]; var c = ABA_REAL[y] ? null : getSeason(y), D = c ? c.st.D : realStats("D", false, y), O = c ? c.st.O : realStats("O", false, y), dt = sum(D), ot = sum(O), o = {};
    dt.opp = ot; ot.opp = dt; rateTeam(D, O); rateTeam(O, D);
    Object.keys(D).forEach(function (n) { o[n] = [[y, 0, D[n], "D", dt]]; }); Object.keys(O).forEach(function (n) { (o[n] = o[n] || []).push([y, 0, O[n], "O", ot]); });
    var g = Math.round(dt[1] / 5), res = {}; Object.keys(o).forEach(function (n) { res[n] = career(o[n]); }); return lines[y] = { p: res, g: g };
  }
  var LEAD = {};
  function leaders(y, b) { // best value in each column among players with enough games
    var k = y + "-" + b; if (LEAD[k]) return LEAD[k]; var S1 = seasonLines(y), ids = Object.keys(S1.p).filter(function (n) { return S1.p[n][0][0] >= 0.6 * S1.g && S1.p[n][0][2] / 60 >= 10 * S1.g; });
    return LEAD[k] = BR[b][1].map(function (c) {
      if (c[0] === "GS" || c[0] === "TOV" || c[0] === "TOV%" || c[0] === "PF" || c[0] === "G" || (c[2] === "p" && /3P%|2P%|FTr|3PAr/.test(c[0]))) return Infinity;
      return ids.reduce(function (m, n) { return Math.max(m, c[1](S1.p[n][0], S1.p[n][1])); }, -1);
    });
  }
  /* ---------- awards, picked from the numbers once a regular season is over ----------
     MVP and the All-ABA teams: wins above replacement plus a little for scoring. Defense: steals, blocks and rebounds, less fouls.
     Since 2023-24 a player needs 65 games for any of them, like the NBA. Before that, half the season. */
  var AW = {};
  function regOver(y) { var c = REALG[y] ? null : getSeason(y); return !c || c !== S.cur || c.champ !== null || !!(c.series && c.series.length); }
  function awards(y) {
    if (AW[y] !== undefined) return AW[y]; if (!regOver(y)) return AW[y] = null; var P1 = seasonLines(y).p, g = seasonLines(y).g, min = y >= 2023 ? 65 : g / 2;
    var l = Object.keys(P1).map(function (n) { var t = P1[n][0], a = t.adv || { w: NaN }, k = t[0] || 1; return { id: n, g: t[0], gs: t[1], mp: t[2] / 60 / k, v: a.w + 0.25 * t[13] / k, d: (1.5 * t[14] + 1.7 * t[15] + 0.22 * t[9] - 0.15 * t[12]) / k, t: t }; }).filter(function (x) { return x.v === x.v && x.mp >= 10; }), ok = l.filter(function (x) { return x.g >= min; });
    var top = function (a, k) { return a.slice().sort(function (p, q) { return q[k] - p[k]; }); }, six = top(ok.filter(function (x) { return x.gs < x.g / 2; }), "v")[0], left = top(ok, "v"), team = function () {
      var take = function (re, n) { var o = left.filter(function (x) { return re.test(posOf(x.id)); }).slice(0, n); left = left.filter(function (x) { return o.indexOf(x) < 0; }); return o; }, G = take(/^(PG|SG|G)$/, 2), C = take(/^C$/, 1), F = take(/^(SF|PF|F|F\/C)$/, 2); return G.concat(F, C).map(function (x) { return x.id; }); };
    return AW[y] = { mvp: top(ok, "v")[0].id, dpoy: top(ok, "d")[0].id, six: six ? six.id : null, t1: team(), t2: team() };
  }
  function awardYears() { return moveYears().filter(function (y) { return awards(y); }).reverse(); }
  function awLine(id, y, k) { var t = seasonLines(y).p[id][0], f = function (i) { return n1(t[i] / t[0]); }; return k === "d" ? f(14) + " STL, " + f(15) + " BLK, " + n1((t[9] + t[10]) / t[0]) + " REB" : f(13) + " PTS, " + n1((t[9] + t[10]) / t[0]) + " REB, " + f(11) + " AST"; }
  function awardsPage() {
    var ys = awardYears(), cellA = function (id, y, k) { return '<td class="l">' + (id ? plink(id) + '<br><span class="soft">' + awLine(id, y, k) + "</span>" : "") + "</td>"; };
    el.innerHTML = '<section><h2>Awards</h2><div class="scroll"><table class="t aw"><tr><th>Season</th><th class="l">Most Valuable Player</th><th class="l">Defensive Player of the Year</th><th class="l">Sixth Man of the Year</th></tr>' + ys.map(function (y) { var a = awards(y); return '<tr><td><a href="#stats/' + y + '">' + L.label(y) + "</a></td>" + cellA(a.mvp, y) + cellA(a.dpoy, y, "d") + cellA(a.six, y) + "</tr>"; }).join("") + '</table></div></section><section><h2>All-ABA teams</h2><div class="scroll"><table class="t aw"><tr><th>Season</th><th class="l">First team</th><th class="l">Second team</th></tr>' +
      ys.map(function (y) { var a = awards(y), li = function (l) { return '<td class="l wrap">' + l.map(function (n) { return plink(n) + ' <span class="soft">' + posOf(n) + "</span>"; }).join(", ") + "</td>"; }; return "<tr><td>" + L.label(y) + "</td>" + li(a.t1) + li(a.t2) + "</tr>"; }).join("") + '</table></div></section><p class="soft">Picked from the regular season numbers. ' + (awards(S.y) ? "" : "This season's awards come out when the regular season ends. ") + "Since 2023-24 a player needs 65 games to win one, like in the NBA.</p>";
  }
  function honors(id) {
    var h = [], add = function (l, name) { if (l.length) h.push((l.length > 1 ? l.length + "x " : "") + name + (l.length < 4 ? " (" + l.join(", ") + ")" : "")); };
    add(seasons().filter(function (c) { return c.champ === DOG && c.po.D[id]; }).map(function (c) { return c.y + 1; }), "ABA Champ");
    [["PTS", "Scoring Champ"], ["TRB", "Rebounding Champ"], ["AST", "Assist Champ"], ["STL", "Steals Champ"], ["BLK", "Blocks Champ"]].forEach(function (z) {
      var k = BR[0][1].map(function (c) { return c[0]; }).indexOf(z[0]), f = BR[0][1][k][1], ys = seasons().filter(function (c) { return c !== S.cur; }).map(function (c) { return c.y; }).concat(REAL).sort();
      add(ys.filter(function (y) { var x = seasonLines(y).p[id], m = leaders(y, 0)[k]; return x && x[0][0] >= 0.6 * seasonLines(y).g && f(x[0], x[1]) >= m; }).map(function (y) { return y + 1; }), z[1]);
    });
    [["mvp", "MVP"], ["dpoy", "Defensive Player of the Year"], ["six", "Sixth Man of the Year"], ["t1", "All-ABA First Team"], ["t2", "All-ABA Second Team"]].reverse().forEach(function (z) { var n = h.length; add(awardYears().slice().reverse().filter(function (y) { var a = awards(y)[z[0]]; return a === id || a && a.indexOf && typeof a !== "string" && a.indexOf(id) >= 0; }).map(function (y) { return y + 1; }), z[1]); if (h.length > n) h.unshift(h.pop()); });
    return h.length ? '<ul class="honors">' + h.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "";
  }
  /* ---------- jersey numbers, worked out season by season ---------- */
  var NUMS = null;
  function allNums() { // year -> { D: {id: number}, O: {...}, sw: [switches] }
    if (NUMS) return NUMS; NUMS = {}; var A = ABA, sd0 = ABA_SETTINGS.seed, prev = { D: {}, O: {} }, had = { D: {}, O: {} }, TM = { "Dogville": "D" }; TM[OTN] = "O";
    moveYears().forEach(function (y) {
      var c = REALG[y] ? null : getSeason(y), op = REALG[y] ? opening(y) : c.open, res = NUMS[y] = { D: {}, O: {}, sw: [] }, list = { D: [], O: [] }, add = function (k, id) { if (k && id && list[k].indexOf(id) < 0) list[k].push(id); };
      ["D", "O"].forEach(function (k) { if (op) op[k].concat((op.out || {})[k] || []).forEach(function (id) { add(k, id); }); });
      if (!op && c === S.cur) ["D", "O"].forEach(function (k) { L.roster(S, k).map(function (p) { return p.id; }).sort().forEach(function (id) { add(k, id); }); });
      var first = c ? (c.games[0] || {}).date || y + "-10-15" : y + "-10-20"; (c ? c.txns : realTx(y)).forEach(function (t) { // then everybody who came during the season, in order
        if (t.date < first) return; var m = /^(.*?) signs /.exec(t.text); if (t.type === "sign" && m && TM[m[1]]) add(TM[m[1]], t.who[0]); if (t.type === "trade") { m = t.text.split(" to " + OTN + " for "); t.who.forEach(function (id) { add(m[0].split(" trades ")[1].split(" and ").indexOf(id) >= 0 ? "O" : "D", id); }); } });
      (c ? c.games.concat((c.series || []).reduce(function (a, s) { return a.concat(s.games || []); }, [])) : realGames(y)).forEach(function (g) { if (g.box && !(S.todayGames || []).some(function (x) { return x.key === g.key; })) ["D", "O"].forEach(function (k, i) { Object.keys(g.box[i]).sort().forEach(function (id) { add(k, id); }); }); });
      ["D", "O"].forEach(function (k) {
        var N = res[k], used = {}, starts = op ? op[k].concat((op.out || {})[k] || []) : list[k], give = function (id, v) { N[id] = v; used[v] = 1; }, pick = function (id, not) { var R = A.rng(sd0 + "|jersey|" + y + k + id), v, n = 0; do { v = R() < 0.88 ? Math.floor(R() * 56) : 56 + Math.floor(R() * 44); } while ((used[v] || v === not || v === 69) && ++n < 500); return v; };
        var stay = list[k].filter(function (id) { return prev[k][id] !== undefined && starts.indexOf(id) >= 0; }), sw = stay.filter(function (id) { return A.rng(sd0 + "|switch|" + y + id)() < ((ABA_STORY[id] || {}).star ? 0 : 0.05); });
        stay.forEach(function (id) { if (sw.indexOf(id) < 0) give(id, prev[k][id]); }); sw.forEach(function (id) { var h = ABA_NUMBERS[id], v = h !== undefined && !used[h] && h !== prev[k][id] ? h : pick(id, prev[k][id]); give(id, v); res.sw.push([id, prev[k][id], v, k]); });
        list[k].forEach(function (id) { if (N[id] !== undefined) return; var o = had[k][id], h = ABA_NUMBERS[id]; give(id, o !== undefined && !used[o] ? o : h !== undefined && !used[h] ? h : pick(id)); });
        prev[k] = N; Object.keys(N).forEach(function (id) { had[k][id] = N[id]; });
      });
    }); return NUMS;
  }
  function numIn(y, k, id) { var n = allNums()[y]; return n && n[k][id] !== undefined ? n[k][id] : ""; }
  function numTx(y) { var n = allNums()[y], c = REALG[y] ? null : getSeason(y); return n ? n.sw.map(function (s) { return { date: y + "-09-25", type: "num", text: s[0] + " switches from No. " + s[1] + " to No. " + s[2] + " with " + (s[3] === "D" ? "Dogville" : OTN), who: [s[0]] }; }) : []; }
  function worn(id) { // [team, number, seasons]
    var o = [], n = allNums(); Object.keys(n).forEach(function (y) { ["D", "O"].forEach(function (k) { var v = n[y][k][id]; if (v === undefined) return; var h = o.filter(function (q) { return q[0] === k && q[1] === v; })[0]; if (!h) o.push(h = [k, v, []]); h[2].push(+y); }); }); return o;
  }
  function spans(l) { var o = [], a = l[0], b = a, i; for (i = 1; i <= l.length; i++) { if (l[i] === b + 1) { b = l[i]; continue; } o.push(a === b ? L.label(a) : L.label(a) + " to " + L.label(b)); a = b = l[i]; } return o.join(", "); }
  function jerseysHTML(id) { var w = worn(id); return w.length ? '<p class="jerseys"><strong>Numbers:</strong> ' + w.map(function (x) { return '<span class="jersey" title="' + esc((x[0] === "D" ? "Dogville" : OTN) + ", " + spans(x[2])) + '">' + x[1] + '</span> <span class="soft">' + (x[0] === "D" ? "Dogville" : esc(OTN)) + ", " + spans(x[2]) + "</span>"; }).join("; ") + "</p>" : ""; }
  function no(v) { return v === "" ? "" : '<span class="no">' + v + "</span> "; }

  /* ---------- game logs, every season ---------- */
  function logGames(id, po) { // every game he played in, oldest first
    return seasons().reduce(function (a, c) { return a.concat(allDog(c).map(function (g) { g.yr = c.y; return g; })); }, []).concat(Object.keys(REALG).reduce(function (a, y) { return a.concat(realGames(+y).map(function (g) { g.yr = +y; return g; })); }, [])).filter(function (g) { if (!g.box || !!g.po !== po) return false; var b = g.box[0][id] || g.box[1][id]; return b && (g.real || b[2] > 0); }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function logRow(id, g) {
      var i = g.box[0][id] ? 0 : 1, b = g.box[i][id], win = (dogRes(g)[0] === "W") === !i, D = T[DOG].name, home = (g.h === DOG) === !i;
      return '<tr><th scope="row"><a href="#game/' + g.key + '">' + g.date + '</a></th><td class="l">' + esc(i ? T[g.h === DOG ? g.a : g.h].name : D) + '</td><td class="l">' + (home ? "" : "@") + '</td><td class="l">' + esc(i ? D : T[g.h === DOG ? g.a : g.h].name) + '</td><td class="l">' + (win ? "W " : "L ") + Math.max(g.hs, g.as) + "-" + Math.min(g.hs, g.as) + "</td><td>" + b[1] + "</td><td>" + (b[2] === b[2] ? mmss(b[2]) : "") + "</td>" + [3, 4].map(function (k) { return "<td>" + b[k] + "</td>"; }).join("") + "<td>" + fmt(rat(b[3], b[4]), "p") + "</td><td>" + b[5] + "</td><td>" + b[6] + "</td><td>" + fmt(rat(b[5], b[6]), "p") + "</td><td>" + b[7] + "</td><td>" + b[8] + "</td><td>" + fmt(rat(b[7], b[8]), "p") + "</td><td>" + b[10] + "</td><td>" + b[9] + "</td><td>" + (b[9] + b[10]) + "</td>" + [11, 14, 15, 16, 12].map(function (k) { return "<td>" + (b[k] === b[k] ? b[k] : "") + "</td>"; }).join("") + "<td>" + b[13] + "</td></tr>";
  }
  function logWrap(rows, foot) { return '<div class="scroll"><table class="br"><thead><tr><th>Date</th><th class="l">Team</th><th></th><th class="l">Opp</th><th class="l">Result</th>' + ["GS", "MP", "FG", "FGA", "FG%", "3P", "3PA", "3P%", "FT", "FTA", "FT%", "ORB", "DRB", "TRB", "AST", "STL", "BLK", "TOV", "PF", "PTS"].map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody>" + (foot ? "<tfoot>" + foot + "</tfoot>" : "") + "</table></div>"; }
  function logAvg(id, l) { // per game line at the bottom
    var t = [], i, n = l.length, a = function (i) { return t[i] === t[i] ? n1(t[i] / n) : ""; }; for (i = 0; i < 17; i++) t.push(0); l.forEach(function (g) { var b = g.box[0][id] || g.box[1][id]; for (i = 0; i < 17; i++) t[i] += b[i]; });
    return '<tr class="career"><th scope="row">Average</th><td class="l"></td><td></td><td class="l"></td><td class="l">' + n + (n === 1 ? " game" : " games") + "</td><td>" + t[1] + "</td><td>" + (t[2] > 0 ? mmss(t[2] / n) : "") + "</td><td>" + a(3) + "</td><td>" + a(4) + "</td><td>" + fmt(rat(t[3], t[4]), "p") + "</td><td>" + a(5) + "</td><td>" + a(6) + "</td><td>" + fmt(rat(t[5], t[6]), "p") + "</td><td>" + a(7) + "</td><td>" + a(8) + "</td><td>" + fmt(rat(t[7], t[8]), "p") + "</td><td>" + a(10) + "</td><td>" + a(9) + "</td><td>" + (t[9] + t[10] === t[9] + t[10] ? n1((t[9] + t[10]) / n) : "") + "</td><td>" + [11, 14, 15, 16, 12, 13].map(a).join("</td><td>") + "</td></tr>";
  }
  function bySeason(l) { var o = {}; l.forEach(function (g) { (o[g.yr] = o[g.yr] || []).push(g); }); return o; }
  function logsHTML(id, l) {
    if (!l.length) return ""; var o = bySeason(l);
    return '<section><h2 class="br-h">Game Logs</h2>' + Object.keys(o).sort().reverse().map(function (y) { return '<details data-log="' + y + '"><summary>' + L.label(+y) + (playerPO ? " playoffs" : "") + ", " + o[y].length + (o[y].length === 1 ? " game" : " games") + "</summary><div></div></details>"; }).join("") + (REALG[2017] && o[2017] || REALG[2018] && o[2018] ? '<p class="soft notes">Blank boxes were not written down in the original box scores.</p>' : "") + "</section>";
  }
  function fillLogs(id, l) { // a season is drawn when you open it, so the page stays quick
    var o = bySeason(l); el.querySelectorAll("details[data-log]").forEach(function (d) { d.addEventListener("toggle", function () { var b = d.lastElementChild; if (d.open && !b.innerHTML) b.innerHTML = logWrap(o[d.dataset.log].map(function (g) { return logRow(id, g); }).join(""), logAvg(id, o[d.dataset.log])); }); });
  }
  function player(id) {
    var p = S.P[id], gone = !p && (ABA_GONE[id] || S.left[id]); if (!p && !gone) { el.innerHTML = "<p>No player by that name.</p>"; return; }
    var active = !!p && p.tm !== "F"; // on a team right now
    var all = [], from = ABA_ARRIVED[id] || 2012, to = gone ? gone.last : S.y;
    [false, true].forEach(function (po) { ["D", "O"].forEach(function (k) { REAL.forEach(function (y) { var o = realStats(k, po, y), tm; if (o[id]) { rateTeam(o, realStats(k === "D" ? "O" : "D", po, y)); tm = sum(o); tm.opp = sum(realStats(k === "D" ? "O" : "D", po, y)); all.push([y, po ? 1 : 0, o[id], k, tm]); } }); }); });
    seasons().forEach(function (c) { [["st", 0], ["po", 1]].forEach(function (z) { ["D", "O"].forEach(function (k) { var o = c[z[0]][k], tm; if (o[id]) { rateTeam(o, c[z[0]][k === "D" ? "O" : "D"]); tm = sum(o); tm.opp = sum(c[z[0]][k === "D" ? "O" : "D"]); all.push([c.y, z[1], o[id], k, tm]); } }); }); });
    all.sort(function (a, b) { return a[0] - b[0]; });
    var mine = all.filter(function (r) { return !!r[1] === playerPO; }), regs = all.filter(function (r) { return !r[1]; }), pos = posOf(id), TN = { D: "Dogville", O: esc(OTN) };
    var yrs = function (l) { var u = {}; l.forEach(function (r) { u[r[0]] = 1; }); var n = Object.keys(u).length; return n + (n === 1 ? " Yr" : " Yrs"); };
    var why = function (y) {
      var c = getSeason(y), f = c && c.final, now = c && c === S.cur, k = now ? p.tm : f ? (f.D.indexOf(id) >= 0 ? "D" : f.O.indexOf(id) >= 0 ? "O" : "F") : "F";
      return (now ? "Has not played yet - " : "Did not play - ") + (k === "F" ? (now ? nowText(id) : awayText(id, y)) : TN[k] + " bench");
    };
    var tables = BR.map(function (b, bi) {
      var C = b[1], cells = function (t, m, y) { var L1 = y !== undefined && !playerPO ? leaders(y, bi) : null; return C.map(function (c, k) { var v = c[1](t, m), x = fmt(v, c[2]); return "<td>" + (L1 && L1[k] > 0 && v >= L1[k] && seasonLines(y).p[id][0][0] >= 0.6 * seasonLines(y).g ? "<strong>" + x + "</strong>" : x) + "</td>"; }).join(""); };
      var row = function (cls, a, team, t, m, y) { return '<tr class="' + cls + '"><th scope="row">' + a + '</th><td class="l">' + team + '</td><td class="l">' + pos + "</td>" + cells(t, m, y) + "</tr>"; }, h = "";
      if (!mine.length && playerPO) return "";
      for (var y = from; y <= to; y++) {
        var x = mine.filter(function (r) { return r[0] === y; }), lab = '<a href="#stats/' + y + '">' + L.label(y) + "</a>";
        if (!x.length) { if (!playerPO) h += '<tr class="dnprow"><th scope="row">' + L.label(y) + '</th><td class="l dnp" colspan="' + (C.length + 2) + '">' + why(y) + "</td></tr>"; continue; }
        if (x.length > 1) { var z = career(x); h += row("", lab, "2 teams", z[0], z[1], y); x.forEach(function (r) { h += row("part", L.label(y), TN[r[3]], r[2], r[4]); }); }
        else h += row("", lab, TN[x[0][3]], x[0][2], x[0][4], y);
      }
      if (mine.length) {
        var a = career(mine), dl = mine.filter(function (r) { return r[3] === "D"; }), ol = mine.filter(function (r) { return r[3] === "O"; });
        h += row("career", yrs(mine), "Career", a[0], a[1]);
        if (dl.length && ol.length) { var d1 = career(dl), o1 = career(ol); h += row("split", yrs(dl), "Dogville", d1[0], d1[1]) + row("split", yrs(ol), TN.O, o1[0], o1[1]); }
      }
      return '<section><h2 class="br-h">' + b[0] + '</h2><div class="scroll"><table class="br"><thead><tr><th>Season</th><th class="l">Team</th><th class="l">Pos</th>' + C.map(function (c) { return "<th>" + c[0] + "</th>"; }).join("") + "</tr></thead><tbody>" + h + "</tbody></table></div></section>";
    }).join("");
    /* summary strip */
    var sm = "", cr = regs.length ? career(regs) : null, lastY = regs.length ? regs[regs.length - 1][0] : 0, ly = regs.length ? career(regs.filter(function (r) { return r[0] === lastY; })) : null;
    if (cr) {
      var pick = ["G", "PTS", "TRB", "AST", "FG%", "3P%", "FT%", "eFG%", "BPM", "WAR"], sc = function (z, n) { var c = BR[0][1].concat(BR[2][1]).filter(function (q) { return q[0] === n; })[0]; return fmt(c[1](z[0], z[1]), c[2]) || "-"; };
      sm = '<div class="scroll"><table class="summary"><tr><th>Summary</th>' + pick.map(function (n) { return "<th>" + n + "</th>"; }).join("") + "</tr>" + (active ? '<tr><th scope="row">' + L.label(lastY) + "</th>" + pick.map(function (n) { return "<td>" + sc(ly, n) + "</td>"; }).join("") + "</tr>" : "") + '<tr><th scope="row">Career</th>' + pick.map(function (n) { return "<td>" + sc(cr, n) + "</td>"; }).join("") + "</tr></table></div>";
    }
    /* last five games */
    var hist = logGames(id, playerPO), logs = hist.slice(-5).reverse().map(function (g) { return logRow(id, g); }).join("");
    var PNAME = { PG: "Point Guard", SG: "Shooting Guard", G: "Guard", SF: "Small Forward", PF: "Power Forward", F: "Forward", "F/C": "Forward and Center", C: "Center" };
    var info = "<p><strong>Position:</strong> " + (PNAME[pos] || pos) + "</p>";
    if (gone) info += "<p><strong>Last played:</strong> " + L.label(gone.last) + ". " + gone.why + ".</p>";
    else info += "<p><strong>Team:</strong> " + (p.tm === "F" ? "Free agent, " + nowText(id) : TN[p.tm] + (p.ten && p.ten < "9" ? ", 10-day contract" : ", signed through " + p.end)) + "</p>" + (p.inj ? "<p><strong>Injury:</strong> Out " + (p.inj > 90 ? "for the season" : p.inj + (p.inj > 1 ? " more games" : " more game")) + " with " + p.why + "</p>" : "") + (p.tm === "F" ? "" : "<p><strong>This season:</strong> " + (ABA_JOINED[id] && ABA_ARRIVED[id] === S.y ? "Rookie" : yearWord(p.f.score)) + "</p>");
    info += (active && numIn(S.y, p.tm, id) !== "" ? "<p><strong>Number:</strong> " + numIn(S.y, p.tm, id) + "</p>" : "") + ((ABA_JOINED[id] || {}).from ? "<p><strong>From:</strong> " + esc(ABA_JOINED[id].from) + "</p>" : "") + "<p><strong>Arrived:</strong> " + L.label(from) + "</p>" + (regs.length ? "<p><strong>Experience:</strong> " + yrs(regs).replace("Yr", "year") + "</p>" : "<p>Has never played in the ABA.</p>");
    el.innerHTML = '<div class="bio">' + face(id, "lg") + "<div><h2>" + esc(full(id)) + "</h2>" + info + jerseysHTML(id) + "</div></div>" + honors(id) + sm +
      '<div class="aba-bar br-tabs"><button data-act="preg" aria-pressed="' + !playerPO + '">Regular Season</button><button data-act="ppost" aria-pressed="' + playerPO + '">Playoffs</button><a class="btn" href="#highs/' + encodeURIComponent(id) + '">Career Highs</a></div>' +
      (active && logs ? '<section><h2 class="br-h">Last 5 Games</h2>' + logWrap(logs) + "</section>" : "") +
      (tables || '<p class="soft">No playoff games yet.</p>') + (playerPO || !mine.length ? "" : '<p class="soft">Bold means the player led the league that season.</p>') +
      logsHTML(id, hist) + (playerPO ? "" : movesHTML(id));
    fillLogs(id, hist);
  }
  var LH = "<th>MIN</th><th>FG</th><th>3P</th><th>FT</th><th>ORB</th><th>DRB</th><th>REB</th><th>AST</th><th>STL</th><th>BLK</th><th>TO</th><th>PF</th><th>PTS</th>";
  function line(b) { return "<td>" + Math.round(b[2] / 60) + "</td><td>" + b[3] + "-" + b[4] + "</td><td>" + b[5] + "-" + b[6] + "</td><td>" + b[7] + "-" + b[8] + "</td><td>" + b[10] + "</td><td>" + b[9] + "</td><td>" + (b[9] + b[10]) + "</td><td>" + b[11] + "</td><td>" + b[14] + "</td><td>" + b[15] + "</td><td>" + b[16] + "</td><td>" + b[12] + "</td><td><strong>" + b[13] + "</strong></td>"; }

  function notesHTML(l) { return l && l.length ? '<p class="notes">' + l.map(function (z) { var c = z.indexOf(":"); return "<strong>" + esc(z.slice(0, c + 1)) + "</strong>" + esc(z.slice(c + 1)); }).join("<br>") + "</p>" : ""; }

  /* ---------- game viewer ---------- */
  var IX = { fg: 3, fga: 4, tp: 5, tpa: 6, ft: 7, fta: 8, drb: 9, orb: 10, ast: 11, pf: 12, pts: 13, stl: 14, blk: 15, tov: 16 };
  function game(key, watch) {
    var real = key[0] === "R", r = real ? realReplay(key) : L.replay(S, key); if (!r) { if (real) realGame(key); else el.innerHTML = "<p>That game has not been played yet.</p>"; return; }
    var E = r.events, g = r.g, H = T[g.h].name, W = T[g.a].name, i, box, on, playing = false, speed = 1, timer = null, nm = [H, W], view = g.h === DOG ? 0 : 1;
    var tid = [g.h, g.a], gc = [gameCols(g.h, g.a), gameCols(g.a, g.h)], starters = r.starters, refs = L.referees(key), N = E.length, pt = [], secs = 0, lab = { q: 0 };
    E.forEach(function (e) { secs += e.sec; e.at = secs; pt.push(g.h === DOG ? e.h - e.a : e.a - e.h); });
    var gy = +key.replace("R", "").slice(0, 4), notes = real ? g.raw.notes : r.notes, live = r.today && !seen[key], gl = function (b) { if (!real) return line(b); if (r.lite) { b = b.slice(); b[2] = NaN; } return rline(b); }, GH = real ? rhead(g) : LH;
    function reset() { i = 0; box = [{}, {}]; on = [starters[0].slice(), starters[1].slice()]; r.sides.forEach(function (s, k) { s.list.forEach(function (x) { box[k][x[0]] = [1, starters[k].indexOf(x[0]) >= 0 ? 1 : 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; }); }); }
    function apply(e) { // clock first, then the stats, then any lineup change
      if (e.sec) for (var k = 0; k < 2; k++) on[k].forEach(function (id) { box[k][id][2] += e.sec; });
      e.d.forEach(function (d) { (box[0][d[0]] || box[1][d[0]])[IX[d[1]]] += d[2]; });
      if (e.on) on[e.s] = e.on;
    }
    function goTo(n) { if (n < i) reset(); while (i < n) apply(E[i++]); }
    function qn(q) { return q > 4 ? (q > 5 ? q - 4 + "OT" : "OT") : ["1st", "2nd", "3rd", "4th"][q - 1]; }
    el.innerHTML = '<div class="board"><p class="soft">' + ld(g.date) + (g.po ? (real ? ", " + L.RN[g.po] + ", game " : ", playoffs game ") + g.gn : "") + '</p><div class="board-row">' + side(g.a, "") + '<div class="mid"><div class="sc" id="g-sc"></div><div class="clock" id="g-ck"></div></div>' + side(g.h, "") + '</div><div class="scroll"><table class="lines" id="g-ln"></table></div><div class="foot" id="g-ctl"></div></div><div class="watch"><div><section class="stage"><svg id="g-ct" role="img" aria-label="The play on the court"></svg><div class="flash" id="g-fx" aria-hidden="true"></div></section><p class="now" id="g-nw"></p><p class="soft key">' + esc(nm[1]) + " shoots at the basket on the right, " + esc(nm[0]) + ' on the left. A dot is a shot that went in, and an x is a miss.</p></div><section><h2>Play-by-play</h2><ul class="feed" id="g-fd"></ul></section></div><section class="lead"><svg id="g-ld" role="img" aria-label="Lead by game time"></svg><div class="tip" id="g-tip" hidden></div></section><div class="crew">' + coaches(g) + '<span>' + pic(ABA_STAFF.announcer[1], "xs") + "On the call: " + esc(ABA_STAFF.announcer[0]) + "</span><span>" + refs.map(function (a) { return pic(a[1], "xs", a[0]); }).join("") + "Referees: " + esc(refs.map(function (a) { return a[0]; }).join(", ")) + '</span></div><section><div class="aba-bar" id="g-tb"></div><div class="scroll"><table class="t" id="g-bx"></table></div><div id="g-nt"></div></section>' + (real ? '<p class="soft">The original box score only has the totals, so the plays here are made up to match it. <a href="#game/' + key + '">Original box score</a></p>' : "");
    var $ = function (x) { return document.getElementById(x); };
    function controls() {
      $("g-ctl").innerHTML = i >= N && !playing ? '<button class="go" data-g="again">Watch from tip-off</button>' : '<button class="go" data-g="play">' + (playing ? "Pause" : i ? "Resume" : "Start") + "</button>" + [1, 3, 10].map(function (v) { return '<button data-g="sp" data-v="' + v + '" aria-pressed="' + (v === speed) + '">' + v + "x</button>"; }).join("") + '<button data-g="quarter">Next quarter</button><button data-g="end">Final</button>';
    }
    function tabs() { $("g-tb").innerHTML = "<h2>Box score</h2>" + [1, 0].map(function (k) { return '<button data-g="tab" data-v="' + k + '" aria-pressed="' + (view === k) + '">' + dot(tid[k]) + esc(nm[k]) + "</button>"; }).join(""); }
    function li(e) {
      if (!e.t) return ""; if (e.k === "q") return '<li class="q">' + esc(e.t) + (e.s < 0 ? ": " + esc(W) + " " + e.a + ", " + esc(H) + " " + e.h : "") + "</li>";
      var sc = e.k === "make" || e.k === "three" || e.k === "ft", by = sc ? e.d.filter(function (x) { return x[1] === "pts"; })[0] : null, call = e.k === "foul" && refs.length ? ' <span class="soft">Called by ' + esc(refs[Math.floor(e.at) % refs.length][0]) + "</span>" : "";
      return '<li class="' + (sc ? "score" : e.k) + '" style="border-left-color:' + (e.s < 0 ? "transparent" : gc[e.s][0]) + '"><time>' + mmss(e.c) + "</time><span" + (by ? ' class="who">' + face(by[0]) + "<span>" : ">") + (e.s < 0 ? "" : tag(tid[e.s], gc[e.s])) + esc(e.t) + call + (by ? "</span>" : "") + '</span><span class="s">' + (sc ? e.a + "-" + e.h : "") + "</span></li>";
    }
    function pnum(id) { return { PG: 1, G: 1.5, SG: 2, SF: 3, F: 3.5, PF: 4, "F/C": 4.5, C: 5 }[posOf(id)] || 3; }
    function boxes() {
      var outs = {}; E.slice(0, i).forEach(function (e) { (e.tk || []).forEach(function (x) { if (x[0] === "eject") outs[x[1]] = "ejected"; if (x[0] === "out") outs[x[1]] = "fouled out"; }); });
      var grp = function (name, l) { return '<tr class="grp"><th>' + name + "</th>" + GH + "</tr>" + l.map(function (id) { return '<tr><td><span class="' + (i < N && on[view].indexOf(id) >= 0 ? "on" : "off") + '"></span>' + no(numIn(gy, tid[view] === DOG ? "D" : "O", id)) + plink(id) + (posOf(id) ? ' <span class="soft">' + posOf(id) + "</span>" : "") + (outs[id] ? ' <span class="soft">(' + outs[id] + ")</span>" : "") + "</td>" + gl(b[id]) + "</tr>"; }).join(""); };
      var b = box[view], ids = Object.keys(b).filter(function (id) { return b[id][2] > 0 || on[view].indexOf(id) >= 0 || (real && i >= N); }).sort(function (x, y) { return b[y][1] - b[x][1] || (b[x][1] ? pnum(x) - pnum(y) : 0) || (real ? 0 : b[y][2] - b[x][2]); }), st = ids.filter(function (id) { return b[id][1]; }), bn = ids.filter(function (id) { return !b[id][1]; }), t = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      ids.forEach(function (id) { b[id].forEach(function (v, k) { t[k] += v; }); });
      $("g-nt").innerHTML = i >= N ? notesHTML(notes) : "";
      $("g-bx").innerHTML = grp("Starters", st) + (bn.length ? grp("Bench", bn) : "") + '<tr class="tot"><td><span class="off"></span>Total</td>' + gl(t) + "</tr>";
    }
    function head() {
      var e = E[Math.max(0, i - 1)], end = i >= N, q = [[], []];
      $("g-sc").textContent = (i ? e.a : 0) + " - " + (i ? e.h : 0);
      $("g-ck").textContent = end ? "Final" + (g.ot ? (g.ot > 1 ? ", " + g.ot + "OT" : ", OT") : "") : i ? qn(e.q) + " " + mmss(e.c) : "Tip-off";
      var last = [0, 0], cq = i ? e.q : 1; for (var n = 1; n <= cq; n++) { var x = null; for (var j = 0; j < i; j++) if (E[j].q === n) x = E[j]; var h = x ? x.h : last[0], a = x ? x.a : last[1]; q[0].push(h - last[0]); q[1].push(a - last[1]); last = [h, a]; }
      var tot = Math.max(4, cq), hd = "<tr><th></th>"; for (n = 1; n <= tot; n++) hd += "<th>" + (n > 5 ? n - 4 + "OT" : n > 4 ? "OT" : n) + "</th>"; hd += "<th>T</th></tr>";
      [1, 0].forEach(function (k) { hd += "<tr><td>" + esc(nm[k]) + "</td>"; for (n = 1; n <= tot; n++) hd += "<td>" + (q[k][n - 1] === undefined ? "" : q[k][n - 1]) + "</td>"; hd += "<td>" + last[k] + "</td></tr>"; }); $("g-ln").innerHTML = hd;
    }
    var PW, X, Y;
    function lead() {
      var s = $("g-ld"), w = s.clientWidth || 800, h = 150, full = 2880 + 300 * Math.max(0, (i ? E[i - 1].q : 1) - 4), mx = 10, k; PW = w; s.setAttribute("viewBox", "0 0 " + w + " " + h);
      for (k = 0; k < i; k++) mx = Math.max(mx, Math.abs(pt[k])); mx = Math.ceil(mx / 5) * 5;
      X = function (t) { return 34 + t / full * (w - 40); }; Y = function (v) { return 72 - v / mx * 56; };
      var d = "M" + X(0) + " " + Y(0), o = "";
      for (k = 0; k < i; k++) if (!k || pt[k] !== pt[k - 1]) d += "H" + X(E[k].at).toFixed(1) + "V" + Y(pt[k]).toFixed(1); if (i) d += "H" + X(E[i - 1].at).toFixed(1);
      [1, 2, 3, 4].forEach(function (q) { o += '<text x="' + X(720 * q - 360) + '" y="146" text-anchor="middle">Q' + q + "</text>" + (q < 4 ? '<line x1="' + X(720 * q) + '" x2="' + X(720 * q) + '" y1="16" y2="128" stroke="var(--aba-line)"/>' : ""); });
      s.innerHTML = o + '<line x1="34" x2="' + (w - 6) + '" y1="72" y2="72" stroke="var(--aba-soft)"/><text x="28" y="' + (Y(mx) + 5) + '" text-anchor="end">' + mx + '</text><text x="28" y="77" text-anchor="end">0</text><text x="28" y="' + (Y(-mx) + 5) + '" text-anchor="end">' + mx + '</text><text x="40" y="12">Dogville leads</text><text x="40" y="' + 134 + '">' + esc(nm[g.h === DOG ? 1 : 0]) + ' leads</text><clipPath id="g-up"><rect x="0" y="0" width="' + w + '" height="72"/></clipPath><clipPath id="g-dn"><rect x="0" y="72" width="' + w + '" height="78"/></clipPath>' + [["g-up", g.h === DOG ? 0 : 1], ["g-dn", g.h === DOG ? 1 : 0]].map(function (z) { var c = onPage(gc[z[1]][0]); return '<g clip-path="url(#' + z[0] + ')"><path d="' + d + (i ? "V72H34Z" : "") + '" fill="' + c + '" fill-opacity=".22" stroke="none"/><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linejoin="round"/></g>'; }).join("") + ' <line id="g-x" y1="16" y2="128" stroke="var(--aba-soft)" visibility="hidden"/>';
    }
    function hover(ev) {
      var s = $("g-ld"), b = s.getBoundingClientRect(), x = ev.clientX - b.left, k = 0, best = 1e9; if (!i) return;
      for (var j = 0; j < i; j++) { var z = Math.abs(X(E[j].at) - x); if (z <= best) { best = z; k = j; } }
      var e = E[k], cx = X(e.at), l = $("g-x"), t = $("g-tip"); l.setAttribute("x1", cx); l.setAttribute("x2", cx); l.setAttribute("visibility", "visible");
      t.hidden = false; t.textContent = qn(e.q) + " " + mmss(e.c) + "  " + W + " " + e.a + ", " + H + " " + e.h; t.style.left = Math.max(0, Math.min(PW - t.offsetWidth, cx - t.offsetWidth / 2)) + "px";
    }
    $("g-ld").addEventListener("pointermove", hover); $("g-ld").addEventListener("pointerdown", hover); $("g-ld").addEventListener("pointerleave", function () { $("g-tip").hidden = true; var l = $("g-x"); if (l) l.setAttribute("visibility", "hidden"); });
    var CT = ABACourt({ svg: $("g-ct"), box: $("g-fx"), cc: gc, nm: nm, ink: ink, num: pnum, src: function (n) { var z = slug(n); return ABA_PHOTOS.indexOf(z) < 0 ? null : window.ABA_PHOTO_DATA ? ABA_PHOTO_DATA[z] : "photos/" + z + ".webp"; } });
    function draw(all) {
      head(); boxes(); lead(); var f = $("g-fd"), le = i ? E[i - 1] : null; $("g-nw").className = "now"; $("g-nw").textContent = le && le.t && i < N ? le.t : ""; if (all) CT.still(E, i, on);
      if (all) f.innerHTML = E.slice(0, i).reverse().map(li).join(""); else f.insertAdjacentHTML("afterbegin", li(E[i - 1]));
      if (i >= N && live) { live = false; markSeen(key); }
    }
    function tick() {
      if (i >= N) { playing = false; controls(); return; }
      goTo(i + 1); while (i < N && !E[i - 1].t) goTo(i + 1);
      var e = E[i - 1], pv = null, from, z = i - 2; while (z >= 0 && E[z].q === e.q && !pv) { pv = E[z]; z--; } from = pv ? pv.c : e.c; $("g-nw").className = "now old";
      var wait = CT.play(E, i, on, speed, function () { draw(false); }, from > e.c ? function (p) { if (p < 1) $("g-ck").textContent = qn(e.q) + " " + mmss(from + (e.c - from) * p); } : null);
      if (i >= N) { playing = false; controls(); return; } timer = setTimeout(tick, wait / speed);
    }
    function play(v) { playing = v; clearTimeout(timer); if (v) tick(); controls(); }
    stop = function () { clearTimeout(timer); CT.stop(); window.removeEventListener("resize", lead); window.removeEventListener("resize", CT.size); }; window.addEventListener("resize", lead); window.addEventListener("resize", CT.size);
    el.onclick = function (ev) {
      var b = ev.target.closest("[data-g]"); if (!b) return; var a = b.dataset.g;
      if (a === "play") play(!playing); if (a === "sp") { speed = +b.dataset.v; controls(); if (playing) { clearTimeout(timer); timer = setTimeout(tick, 300 / speed); } }
      if (a === "again") { reset(); draw(true); play(true); } if (a === "end") { play(false); goTo(N); draw(true); controls(); }
      if (a === "quarter") { var q = i ? E[i - 1].q : 1, n = i; if (i && E[i - 1].s < 0 && E[i - 1].k === "q" && i < N) q++; while (n < N && !(E[n].q === q && E[n].s < 0 && E[n].k === "q")) n++; goTo(Math.min(N, n + 1)); draw(true); controls(); }
      if (a === "tab") { view = +b.dataset.v; tabs(); boxes(); }
    };
    reset(); tabs(); if (!watch && !live) goTo(N); draw(true); controls(); if (watch) play(true);
  }

  /* ---------- what a stat means, and what is poor, average and good ----------
     The marks come from the league itself: the bottom 30%, the middle 40% and the top 30%. */
  var ABOUT = { // name, meaning, and how to read it: 1 more is better, -1 less is better, 0 just low to high, nothing: no scale
    G: ["Games", "Games he played in."], GS: ["Games started", "Games he was in the first five."], MP: ["Minutes", "Time on the floor.", 0],
    FG: ["Field goals", "Shots made, not counting free throws.", 1], FGA: ["Field goal attempts", "Shots taken, not counting free throws.", 0], "FG%": ["Field goal percentage", "Share of his shots that went in.", 1],
    "3P": ["3-pointers", "Shots made from behind the 3-point line.", 1], "3PA": ["3-point attempts", "Shots taken from behind the 3-point line.", 0], "3P%": ["3-point percentage", "Share of his 3s that went in.", 1],
    "2P": ["2-pointers", "Shots made from inside the 3-point line.", 1], "2PA": ["2-point attempts", "Shots taken from inside the 3-point line.", 0], "2P%": ["2-point percentage", "Share of his 2s that went in.", 1],
    "eFG%": ["Effective field goal percentage", "Shooting percentage that counts a 3 as worth more than a 2.", 1], FT: ["Free throws", "Free throws made.", 1], FTA: ["Free throw attempts", "Free throws taken.", 0], "FT%": ["Free throw percentage", "Share of his free throws that went in.", 1],
    ORB: ["Offensive rebounds", "Rebounds of his own team's misses.", 1], DRB: ["Defensive rebounds", "Rebounds of the other team's misses.", 1], TRB: ["Rebounds", "Offensive and defensive rebounds together.", 1], AST: ["Assists", "Passes that led right to a basket.", 1],
    STL: ["Steals", "Times he took the ball away.", 1], BLK: ["Blocks", "Shots he blocked.", 1], TOV: ["Turnovers", "Times he lost the ball. Fewer is better.", -1], PF: ["Personal fouls", "Six and he is out. Fewer is better.", -1], PTS: ["Points", "Points he scored.", 1],
    "TS%": ["True shooting percentage", "Scoring for each shot, counting 2s, 3s and free throws.", 1], "3PAr": ["3-point attempt rate", "Share of his shots that are 3s.", 0], FTr: ["Free throw rate", "Free throws taken for each shot.", 0],
    "ORB%": ["Offensive rebound percentage", "Share of the rebounds he could have had off his own team's misses.", 1], "DRB%": ["Defensive rebound percentage", "Share of the rebounds he could have had off the other team's misses.", 1], "TRB%": ["Total rebound percentage", "Share of all the rebounds he could have had.", 1],
    "AST%": ["Assist percentage", "Share of his teammates' baskets he assisted while on the floor.", 1], "STL%": ["Steal percentage", "Share of the other team's plays he ended with a steal.", 1], "BLK%": ["Block percentage", "Share of the other team's 2-point shots he blocked.", 1],
    "TOV%": ["Turnover percentage", "Turnovers in every 100 plays he used. Lower is better.", -1], "USG%": ["Usage percentage", "Share of his team's plays he used while on the floor.", 0], "AST/TO": ["Assists for each turnover", "How many assists he gets for every time he loses the ball.", 1],
    BPM: ["Box plus-minus", "How many points better his team is with him than with an average player, for every 100 times down the floor. 0 is average, and +10 is about as good as it gets.", 1], WAR: ["Wins above replacement", "Wins he adds over somebody you could sign off the street. 0 is a replacement player.", 1]
  };
  var ALIAS = { GP: "G", MIN: "MP", MPG: "MP", REB: "TRB", RPG: "TRB", APG: "AST", SPG: "STL", BPG: "BLK", TO: "TOV", PPG: "PTS", FGPG: "FG", FGAPG: "FGA", "3PG": "3P", "3APG": "3PA", FTPG: "FT", FTAPG: "FTA", "% are 3s": "3PAr", "TO%": "TOV%", "Usg%": "USG%" };
  var ADV = { "TS%": 1, "3PAr": 1, FTr: 1, "ORB%": 1, "DRB%": 1, "TRB%": 1, "AST%": 1, "STL%": 1, "BLK%": 1, "TOV%": 1, "USG%": 1, "AST/TO": 1, BPM: 1, WAR: 1 }, scales = {}, tipEl = null, tipFor = null;
  function scaleOf(kind, k) { // kind: g per game, t season totals, x a single game. Returns [lowest, 30%, 70%, highest]
    if (scales[kind + k] !== undefined) return scales[kind + k]; var v = [], need = /%$/.test(k) ? { "FG%": 4, "eFG%": 4, "3P%": 6, "2P%": 4, "FT%": 8 }[k] : 0;
    if (kind === "x") { var f = byGame(k); seasons().map(function (c) { return allDog(c); }).concat(Object.keys(REALG).map(function (y) { return realGames(+y); })).forEach(function (l) { l.forEach(function (g) { if (g.box) g.box.forEach(function (b) { Object.keys(b).forEach(function (n) { var x = b[n], z; if (!(x[2] >= 720) || need && !(x[need] >= (k === "FG%" || k === "eFG%" ? 4 : 3))) return; z = f(x); if (z === z) v.push(z); }); }); }); }); }
    else { var C = BR[ADV[k] ? 2 : kind === "t" ? 1 : 0][1].filter(function (c) { return c[0] === k; })[0]; if (!C) return scales[kind + k] = null; moveYears().forEach(function (y) { if (y === S.y && (kind === "t" || k === "WAR")) return; var a = seasonLines(y); Object.keys(a.p).forEach(function (n) { var x = a.p[n], z; if (x[0][0] < 0.5 * a.g || x[0][2] / 60 < 10 * x[0][0] || need && x[0][need] < a.g) return; z = C[1](x[0], x[1]); if (z === z) v.push(z); }); }); }
    if (v.length < 20) return scales[kind + k] = null; v.sort(function (a, b) { return a - b; }); var q = function (p) { return v[Math.round(p * (v.length - 1))]; }; return scales[kind + k] = [q(0.01), q(0.3), q(0.7), q(0.99)];
  }
  function byGame(k) { return { MP: function (b) { return b[2] / 60; }, "FG%": function (b) { return rat(b[3], b[4]); }, "3P%": function (b) { return rat(b[5], b[6]); }, "2P%": function (b) { return rat(b[3] - b[5], b[4] - b[6]); }, "FT%": function (b) { return rat(b[7], b[8]); }, TRB: function (b) { return b[9] + b[10]; } }[k] || function (b) { return b[{ FG: 3, FGA: 4, "3P": 5, "3PA": 6, FT: 7, FTA: 8, DRB: 9, ORB: 10, AST: 11, PF: 12, PTS: 13, STL: 14, BLK: 15, TOV: 16, GS: 1 }[k]]; }; }
  function statAt(cell) { // which stat, and what the number in the cell is
    var tr = cell.parentNode, tb = cell.closest("table"), i = cell.cellIndex, h = null, rows, j; if (!tb || !i || cell.colSpan > 1) return null; rows = [].slice.call(tb.rows);
    for (j = rows.indexOf(tr); j >= 0 && !h; j--) { var c = rows[j].cells[i]; if (c && c.tagName === "TH") h = c; } if (!h) return null;
    var k = h.textContent.trim(); k = ALIAS[k] || k; if (!ABOUT[k] || !ADV[k] && k !== "eFG%") return null; // advanced stats only
    var p = where.split("/")[0], sec = cell.closest("section"), t = sec && sec.querySelector("h2") ? sec.querySelector("h2").textContent.trim() : "", box = p === "game" || cell.closest("details") || t === "Last 5 Games", kind = box ? "x" : p === "stats" ? (statMode === "totals" ? "t" : "g") : t === "Totals" || k === "WAR" ? "t" : "g"; if (k === "WAR") kind = "t";
    if (["game", "stats", "player", "rosters"].indexOf(p) < 0) return null;
    var o = { k: k, kind: kind, v: NaN, text: "", hund: p === "stats" }, x = cell === h ? "" : cell.textContent.trim(); o.text = x; if (cell === h || !x || x === "-") return o;
    if (box && tr.parentNode.tagName === "TFOOT") { o.kind = "g"; if (k === "GS") return o; } // the averages under a game log
    if (tr.classList.contains("tot")) { o.team = true; return o; } var m = /^(\d+)-(\d+)$/.exec(x); if (m) { o.pct = k + "%"; o.v = +m[2] ? m[1] / m[2] : NaN; o.few = +m[2] < 3; return o; }
    m = /^(\d+):(\d\d)$/.exec(x); o.v = m ? +m[1] + m[2] / 60 : parseFloat(x); if (p === "stats" && /%$|^3PAr$/.test(k) && !/^(ORB|DRB|AST|TOV|USG)%$/.test(k)) o.v /= 100;
    if (kind === "t") { if (/career|split/.test(tr.className) || (p === "stats" ? statPO : playerPO)) o.sum = true; var y = p === "stats" ? +where.split("/")[1] || S.y : S.y, lab = tr.cells[0].textContent.trim(); if (!o.sum && y === S.y && (p === "stats" || lab === L.label(S.y)) && !/%$/.test(k)) { var g = seasonLines(S.y).g; if (g && g < 82 && o.v === o.v) { o.v *= 82 / g; o.pace = true; } } }
    return o;
  }
  function statTip(o) {
    var a = ABOUT[o.k], k = o.pct || o.k, dir = o.pct ? 1 : a[2], one = /%$/.test(k) && !/^(ORB|DRB|TRB|AST|STL|BLK|TOV|USG)%$/.test(k) || k === "3PAr" || k === "FTr" ? "p" : k === "BPM" ? "s" : o.kind === "x" || o.kind === "t" && !ADV[k] ? 0 : 1, per = o.kind === "g" && !/%$/.test(o.k) && !ADV[o.k] && a[2] !== undefined ? " per game" : "";
    var h = "<strong>" + esc(a[0] + per) + (o.text ? ": " + esc(o.text) : "") + "</strong><span>" + esc(a[1]) + (o.pct ? " Shown as made-tried." : "") + "</span>", z = dir === undefined || o.team || o.sum ? null : scaleOf(ADV[k] ? "g" : o.kind, k); if (!z) return h;
    var F = function (v) { return one === "p" && o.hund ? (100 * v).toFixed(1) : fmt(v, one); }, lo = F(z[1]), hi = F(z[2]), W = dir ? ["Poor", "Average", "Good"] : ["Low", "Average", "High"], v = o.v, bad = !(v === v) || o.few, at = 0, zone = -1;
    if (lo === hi) { if (one === 0) { z = [z[0], z[1], z[1] + 1, Math.max(z[3], z[1] + 2)]; hi = F(z[2]); } else return h; }
    if (!bad) { v = +(one === "p" ? v.toFixed(3) : one ? v.toFixed(1) : v.toFixed(0)); var a1 = +(one === "p" ? z[1].toFixed(3) : one ? z[1].toFixed(1) : z[1].toFixed(0)), a2 = +(one === "p" ? z[2].toFixed(3) : one ? z[2].toFixed(1) : z[2].toFixed(0)); zone = dir < 0 ? (v >= a2 ? 0 : v > a1 ? 1 : 2) : v <= a1 ? 0 : v < a2 ? 1 : 2; if (dir >= 0 && a1 === 0 && v > 0 && v < a2) zone = 1;
      var part = function (x, l, r2) { return r2 === l ? 0.5 : Math.max(0.04, Math.min(0.96, (x - l) / (r2 - l))); }; at = dir < 0 ? (zone === 0 ? 1 - part(v, a2, Math.max(z[3], a2)) : zone === 1 ? 2 - part(v, a1, a2) : 3 - part(v, Math.min(z[0], a1), a1)) : zone === 0 ? part(v, Math.min(z[0], a1), a1) : zone === 1 ? 1 + part(v, a1, a2) : 2 + part(v, a2, Math.max(z[3], a2)); }
    var ends = dir < 0 ? [hi + " or more", "", lo + " or less"] : [lo + " or less", "", hi + " or more"]; if (lo === "0" || lo === "0.0") { if (dir > 0 || !dir) ends[0] = lo; else ends[2] = lo; }
    return h + (o.pace ? "<span>On pace for " + F(o.v) + " in a full season.</span>" : "") + '<div class="scale' + (dir ? "" : " plain") + '">' + (bad ? "" : '<b class="pin" style="left:' + (at / 3 * 100).toFixed(1) + '%"></b>') + W.map(function (w, i) { return '<div class="z' + i + (i === zone ? " me" : "") + '"><i></i><em>' + w + "</em><small>" + (ends[i] || "in between") + "</small></div>"; }).join("") + "</div>" + (o.pct ? "<small>" + ABOUT[k][0] + " in this game" + (o.few ? ". Too few tries to grade." : ": " + F(o.v)) + "</small>" : "") + "<small>" + (o.kind === "x" && !ADV[k] ? "Compared with everybody who played 12 minutes or more in a game." : "Compared with regular players in every ABA season.") + "</small>";
  }
  function hideTip() { if (tipEl) tipEl.hidden = true; tipFor = null; }
  function showTip(cell) {
    if (cell === tipFor) return; var o = cell && cell.closest("#" + el.id) ? statAt(cell) : null; if (!o) { hideTip(); return; } tipFor = cell;
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "stat-tip"; tipEl.setAttribute("role", "tooltip"); document.body.appendChild(tipEl); } tipEl.innerHTML = statTip(o); tipEl.hidden = false;
    var b = cell.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, b.left + b.width / 2 - w / 2)), y = b.top - h - 8; if (y < 8) y = b.bottom + 8; tipEl.style.left = x + "px"; tipEl.style.top = y + "px";
  }
  document.addEventListener("pointerover", function (e) { if (e.pointerType === "touch") return; var c = e.target.closest ? e.target.closest("td,th") : null; if (c) showTip(c); else hideTip(); });
  document.addEventListener("click", function (e) { var c = e.target.closest ? e.target.closest("td,th") : null; if (c && !e.target.closest("a,button")) { tipFor = null; showTip(c); } else hideTip(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hideTip(); }); document.addEventListener("focusin", function (e) { var c = e.target.closest ? e.target.closest("th") : null; if (c && e.target.matches(":focus-visible")) showTip(c); });
  window.addEventListener("scroll", hideTip, true);

  /* ---------- routing ---------- */
  /* a real game: the box score as it was written down (steals, blocks and turnovers were not) */
  function lite(b) { return b[2] !== b[2]; } // minutes, assists and fouls not recorded
  function rhead(g) { var b = g.box[0], l = lite(b[Object.keys(b)[0]]); return (l ? "" : "<th>MIN</th>") + "<th>FG</th><th>3P</th><th>FT</th><th>ORB</th><th>DRB</th><th>REB</th>" + (l ? "" : "<th>AST</th><th>PF</th>") + "<th>PTS</th>"; }
  function rline(b) { var l = lite(b); return (l ? "" : "<td>" + Math.round(b[2] / 60) + "</td>") + "<td>" + b[3] + "-" + b[4] + "</td><td>" + b[5] + "-" + b[6] + "</td><td>" + b[7] + "-" + b[8] + "</td><td>" + b[10] + "</td><td>" + b[9] + "</td><td>" + (b[9] + b[10]) + "</td>" + (l ? "" : "<td>" + b[11] + "</td><td>" + b[12] + "</td>") + "<td><strong>" + b[13] + "</strong></td>"; }
  var rpc = {};
  function realReplay(key) { // aba-replay.js makes up the plays; the totals are the original ones
    var y = +key.slice(1, 5), g = realGames(y).filter(function (x) { return x.key === key; })[0]; if (!g || !g.box || typeof ABAReplay === "undefined") return null;
    return rpc[key] || (rpc[key] = ABAReplay.build(y, g));
  }
  function realGame(key) {
    var y = +key.slice(1, 5), g = realGames(y).filter(function (x) { return x.key === key; })[0]; if (!g) { el.innerHTML = "<p>No game by that name.</p>"; return; }
    var R = g.raw, home = g.h === DOG, ot = home ? g.a : g.h, q = R.q, h = "";
    if (q) { var n = q[0].length, row = function (t, v, p) { var c = ""; for (var i = 0; i < n; i++) c += "<td>" + (v[i] === undefined ? "" : v[i]) + "</td>"; return "<tr><td>" + esc(T[t].name) + "</td>" + c + "<td>" + p + "</td></tr>"; };
      h = "<tr><th></th>"; for (var i = 1; i <= n; i++) h += "<th>" + (i > 4 ? (n > 5 && i > 5 ? i - 4 : "") + "OT" : i) + "</th>";
      h = '<div class="scroll"><table class="lines">' + h + "<th>T</th></tr>" + row(g.a, home ? q[1] : q[0], g.as) + row(g.h, home ? q[0] : q[1], g.hs) + "</table></div>"; }
    var tb = function (t, b, rows, x) {
      var line1 = function (r) { return "<tr><td>" + no(numIn(y, t === DOG ? "D" : "O", r[0])) + plink(r[0]) + (posOf(r[0]) ? ' <span class="soft">' + posOf(r[0]) + "</span>" : "") + "</td>" + rline(b[r[0]]) + "</tr>"; }, gr = function (nm) { return '<tr class="grp"><th>' + nm + "</th>" + rhead(g) + "</tr>"; };
      return "<section><h2>" + dot(t) + esc(T[t].name) + '</h2><div class="scroll"><table class="t bx">' + gr("Starters") + rows.slice(0, 5).map(line1).join("") + (rows.length > 5 ? gr("Bench") + rows.slice(5).map(line1).join("") : "") + '<tr class="tot"><td>Total</td>' + rline(sum(b)) + "</tr></table></div>" + (x.length ? '<p class="soft notes">' + why(x) + "</p>" : "") + "</section>";
    };
    function why(x) { var o = [], u = {}; x.forEach(function (z) { if (!u[z[1]]) { u[z[1]] = []; o.push(z[1]); } u[z[1]].push(z[0]); }); return o.map(function (k) { return esc(k) + ": " + esc(u[k].join(", ")); }).join("<br>"); }
    var two = [tb(DOG, g.box[0], R.D, R.xD), tb(ot, g.box[1], R.O, R.xO)]; if (home) two.reverse();
    var ks = realGames(y).filter(function (x) { return x.box; }), at = ks.indexOf(g), go = function (x, t) { return x ? '<a href="#game/' + x.key + '">' + t + "</a>" : ""; };
    el.innerHTML = '<div class="board"><p class="soft">' + ld(g.date) + (g.po ? ", " + L.RN[g.po] + ", game " + g.gn : "") + '</p><div class="board-row">' + side(g.a, "") + '<div class="mid"><div class="sc">' + g.as + " - " + g.hs + '</div><div class="clock">Final' + (g.ot ? ", " + (g.ot > 1 ? g.ot : "") + "OT" : "") + "</div></div>" + side(g.h, "") + "</div>" + h + '<div class="foot"><a class="btn go" href="#game/' + key + '/watch">Watch the game</a></div></div>' +
      '<div class="crew coach">' + coaches(g) + "</div>" + notesHTML(R.notes) + two.join("") + '<p class="soft">' + [go(ks[at - 1], "Previous game"), go(ks[at + 1], "Next game")].filter(Boolean).join(" | ") + "</p>";
  }
  function route() {
    if (stop) { stop(); stop = null; } el.onclick = null; hideTip();
    var h = decodeURIComponent(where || "today").split("/"), p = h[0], y = +h[1] || S.y; if (p !== "today") scoreDay = null;
    if (!ABA_REAL[y] && !getSeason(y)) y = S.y;
    nav.innerHTML = PAGES.map(function (x) { return '<a href="#' + x[0] + '"' + (x[0] === p ? ' aria-current="page"' : "") + ">" + x[1] + "</a>"; }).join("");
    if (p === "schedule") { if (ABA_REAL[y]) realSchedule(y); else schedulePage(y); } else if (p === "standings") standings(y); else if (p === "stats") { if (MODES[h[2]]) statMode = h[2]; stats(y); } else if (p === "playoffs") playoffs(y);
    else if (p === "scores") scoresPage(y, h[2]); else if (p === "rosters") rosters(y); else if (p === "transactions") transactions(h[1] === "all" ? "all" : moveYears().indexOf(+h[1]) >= 0 ? +h[1] : S.y); else if (p === "awards") awardsPage(); else if (p === "history") history(); else if (p === "players") playersPage(); else if (p === "player") player(h[1]); else if (p === "highs") highs(h[1]); else if (p === "game" && h[1] && h[1][0] === "R" && h[2] !== "watch") realGame(h[1]); else if (p === "game") game(h[1], h[2] === "watch"); else today();
  }
  el.addEventListener("change", function (e) {
    var da = e.target.dataset.act; if (da === "mvy") { open("transactions/" + e.target.value); return; } if (da === "mvt" || da === "mvp") { MV[da === "mvt" ? "team" : "who"] = e.target.value; route(); return; }
    if (e.target.dataset.act === "steam") { open("scores/" + e.target.dataset.y + (e.target.value ? "/" + e.target.value : "")); return; }
    if (e.target.dataset.act === "date") { if (e.target.value) open("scores/" + e.target.dataset.y + "/" + e.target.value); return; } if (e.target.dataset.go) open(e.target.dataset.go + "/" + e.target.value + (e.target.dataset.go === "stats" ? "/" + statMode : "")); });
  function open(h) { where = h; try { window.history.pushState(null, "", "#" + h.split("/").map(function (x) { return encodeURIComponent(decodeURIComponent(x)); }).join("/")); } catch (e) { try { location.hash = h; } catch (e2) { /* preview window */ } } route(); window.scrollTo(0, 0); }
  function back(ev) { var h = location.hash.slice(1); if (ev && h === where) return; where = h; route(); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || !S || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(a.getAttribute("href").slice(1));
  });
  el.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act],[data-sort]"); if (!b) return; var a = b.dataset.act;
    if (b.dataset.sort) sortBy = b.dataset.sort; if (a === "po") statPO = !statPO; if (a === "preg") playerPO = false; if (a === "ppost") playerPO = true; if (a === "mode") { statMode = b.dataset.m; sortBy = MODES[statMode][2]; if (where.indexOf("player") !== 0) { open("stats/" + (where.split("/")[1] || S.y) + "/" + statMode); return; } }
    if (a === "steam" || a === "date" || a === "mvy" || a === "mvt" || a === "mvp") return; if (a === "mvk") MV.kind = b.dataset.k; if (a === "week") { open("scores/" + b.dataset.to); return; } if (a === "reveal") markSeen(b.dataset.k);
    if (a === "day") { var d = L.plus(scoreDay || S.today, +b.dataset.n); if (d >= "2012-10-01") scoreDay = d; }
    route();
  });
  window.addEventListener("popstate", back);
  setTimeout(function () {
    S = L.run(todayStr()); back();
    setInterval(function () { if (todayStr() !== S.today) location.reload(); }, 60000); // new day, new games
  }, 30);
})();
