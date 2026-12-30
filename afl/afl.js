/* AFL PAGE - draws everything. */
(function () {
  "use strict";
  var L = AFLLeague, A = AFL, P = AFL_PLAYERS, K = A.KI, NK = A.K.length, OTN = AFL_SETTINGS.otherTeamName, S, el = document.getElementById("afl"), nav = document.getElementById("afl-nav");
  var PAGES = [["today", "Today"], ["scores", "Scores"], ["schedule", "Schedule"], ["standings", "Standings"], ["stats", "Stats"], ["playoffs", "Playoffs"], ["rosters", "Rosters"], ["players", "Players"], ["transactions", "Transactions"], ["awards", "Awards"], ["history", "History"]];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ROUND = ["", "Wild Card", "Divisional Round", "Conference Championship", "Super Bowl"];
  var where = "", seen = {}, stop = null, statMode = "passing", statPO = false, playerPO = false, sortBy = null, sums = {}, scoreDay = null;
  try { seen = JSON.parse(localStorage.getItem("afl-seen") || "{}") || {}; } catch (e) { seen = {}; }
  function markSeen(k) { seen = {}; seen[k] = 1; sums = {}; try { localStorage.setItem("afl-seen", JSON.stringify(seen)); } catch (e) { /* private browsing */ } }

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function sd(d) { return MON[+d.slice(5, 7) - 1] + " " + +d.slice(8, 10); }
  function full8(d) { return sd(d) + ", " + d.slice(0, 4); }
  function ld(d) { return DAY[L.dow(d)] + ", " + full8(d); }
  function n1(x) { return isFinite(x) ? x.toFixed(1) : "0.0"; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function plink(id) { return '<a href="#player/' + encodeURIComponent(id) + '">' + esc(id) + "</a>"; }
  function full(id) { return AFL_FULL[id] || id; }
  function slug(n) { return AFL_PHOTO_NAME[n] || n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function pic(sl, cls, name) { // a photo, or initials when there is none
    if (AFL_PHOTOS.indexOf(sl) < 0) return '<span class="pic ' + cls + '" aria-hidden="true">' + esc((name || "?").split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2)) + "</span>";
    return '<img class="pic ' + cls + '" loading="lazy" alt="" src="' + (window.AFL_PHOTO_DATA ? AFL_PHOTO_DATA[sl] : "photos/" + sl + ".webp") + '">';
  }
  function face(id, cls) { return pic(slug(id), cls || "xs", id); }
  function pos(id) { return P[id].pos; }
  /* ---------- team colors ---------- */
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function lum(c) { var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function ink(h) { return ratio(rgb(h), [255, 255, 255]) >= 4.5 ? "#FFFFFF" : "#111111"; }
  function cols(t) { return AFL_TEAMS[t].slice(2, 4); }
  function near(a, b) { var x = rgb(a), y = rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]) < 150; }
  function oppCols(t, mt) { var c = cols(t), o = cols(mt)[0]; return near(c[0], o) && !near(c[1], o) ? [c[1], c[0]] : c; } // the opponent flips when the two look alike
  function dot(t) { var c = cols(t); return '<i class="dot" style="background:linear-gradient(90deg,' + c[0] + " 60%," + c[1] + ' 60%)"></i>'; }
  function tag(nm, c) { return '<b class="tag" style="background:' + c[0] + ";color:" + ink(c[0]) + ";border-left-color:" + c[1] + '">' + esc(nm) + "</b>"; }
  function todayStr() {
    var q = /[?&]date=(\d{4}-\d\d-\d\d)/.exec(location.search); if (q) return q[1];
    var p = {}; new Intl.DateTimeFormat("en-US", { timeZone: AFL_SETTINGS.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return p.year + "-" + p.month + "-" + p.day;
  }
  /* ---------- the league ---------- */
  function seasons() { return S.seasons.concat([S.cur]); }
  function getSeason(y) { return seasons().filter(function (s) { return s.y === y; })[0]; }
  function played(y) { var c = getSeason(y); return c.games.some(function (g) { return g.done; }); }
  function picker(page, y, all) { return '<select data-go="' + page + '" aria-label="Season">' + seasons().filter(function (s) { return all || played(s.y) || s.y === y; }).map(function (s) { return s.y; }).reverse().map(function (v) { return "<option" + (v === y ? " selected" : "") + ">" + v + "</option>"; }).join("") + "</select>"; }
  function isNew(g) { return g.dog && g.done && g.date === S.today; } // the 49ers played today
  /* until you watch today's 49ers game, nothing that depends on it is shown */
  function rounds(c) { if (c !== S.cur) return c.rounds; if (c.games.some(hidden)) return []; for (var i = 0; i < c.rounds.length; i++) if (c.rounds[i].some(hidden)) return c.rounds.slice(0, i + 1); return c.rounds; }
  function seedsOf(c) { return c === S.cur && c.games.some(hidden) ? null : c.seeds; }
  function allOf(c) { return c.games.concat([].concat.apply([], rounds(c))); }
  function hidden(g) { return isNew(g) && !seen[g.key]; }
  function dogs(c) { return allOf(c).filter(function (g) { return g.dog; }); }
  function known(c) { return dogs(c).filter(function (g) { return g.done && !hidden(g); }); } // games you may see the result of
  function mine(g) { return g.h === (g.mt || "SF"); }
  function res(g) { var u = mine(g) ? g.hs : g.as, t = mine(g) ? g.as : g.hs; return wl(u, t) + " " + u + "-" + t + (g.ot ? " (" + (g.ot > 1 ? g.ot : "") + "OT)" : ""); }
  function wl(u, t) { return u === t ? "T" : u > t ? "W" : "L"; }
  function tri(a) { return a[0] + "-" + a[1] + (a[2] ? "-" + a[2] : ""); } // wins, losses, and ties when there are any
  function vs(g, y) { return (g.neutral ? "vs. " : mine(g) ? "vs. " : "at ") + L.nick(g.op, y); }
  function wk(g) { return g.po ? ROUND[g.po] : "Week " + g.w; }
  function byKey(k) { var o = null; seasons().some(function (c) { return dogs(c).some(function (g) { if (g.key === k && g.done) { o = { g: g, y: c.y, c: c }; return true; } return false; }); }); return o; }
  function recs(c, upto) { return L.records(c.games.filter(function (g) { return !hidden(g); }), upto || null, c.y); }
  function rec(r) { return tri([r.w, r.l, r.t]); }
  function pct(r) { var p = L.pct(r); return r.w + r.l + r.t ? p.toFixed(3).replace(/^0/, "") : ".000"; }

  /* ---------- season totals ---------- */
  var MAXI = [K.rlg, K.clg, K.krl, K.fgl, K.pl, K.plg, K.iyl, K.prl];
  function addTo(t, b) { b.forEach(function (v, i) { if (i < NK) { if (MAXI.indexOf(i) >= 0) t[i] = Math.max(t[i], v); else t[i] += v; } }); t[NK] += b[NK] === undefined ? (snaps(b) > 0 ? 1 : 0) : b[NK]; return t; }
  function zero() { var a = []; for (var i = 0; i <= NK; i++) a.push(0); return a; }
  function totals(y, po) { // { M: { name: numbers }, A: ..., snaps: { M: [off, def, st], A } }
    var k = y + (po ? "p" : "r"); if (sums[k]) return sums[k]; var o = { M: {}, A: {}, sn: { M: [0, 0, 0], A: [0, 0, 0] }, g: 0 };
    known(getSeason(y)).forEach(function (g) { if (!!g.po !== !!po) return; o.g++; ["M", "A"].forEach(function (s) { Object.keys(g.box[s]).forEach(function (n) { addTo(o[s][n] = o[s][n] || zero(), g.box[s][n]); }); var q = g.box.ts[s]; o.sn[s][0] += q.off; o.sn[s][1] += q.def; o.sn[s][2] += q.st; }); });
    return sums[k] = o;
  }
  function v(k) { return function (b) { return b[K[k]]; }; }
  function rate(a, b, m) { return function (x) { return x[K[b]] ? (m || 1) * x[K[a]] / x[K[b]] : NaN; }; }
  function rtg(b) { var a = b[K.att]; if (!a) return NaN; var c = function (x) { return Math.max(0, Math.min(2.375, x)); }; return (c((b[K.cmp] / a - 0.3) * 5) + c((b[K.pyd] / a - 3) * 0.25) + c(b[K.ptd] / a * 20) + c(2.375 - b[K.int] / a * 25)) / 6 * 100; }
  function snaps(b) { return b[K.off] + b[K.def] + b[K.stn]; }
  function plus2() { var k = arguments; return function (b) { var t = 0; for (var i = 0; i < k.length; i++) t += b[K[k[i]]]; return t; }; }
  function div2(f, g, m) { return function (b) { var d = g(b); return d ? (m || 1) * f(b) / d : NaN; }; }
  function games(b) { return b[NK] === undefined ? 1 : b[NK]; }
  function perG(k) { return function (b) { return b[K[k]] / (games(b) || 1); }; }
  function share(k, i) { return function (b, x) { return x && x.tot && x.tot[i] ? 100 * b[K[k]] / x.tot[i] : NaN; }; }
  var drop = plus2("att", "sk"), touch = plus2("rat", "rec"), alltd = plus2("rtd", "ctd", "prt", "krt", "frt", "itd");
  /* Laid out like the tables at Pro Football Reference. Each column: label, value, digits, what it means, group.
     on: which numbers put a player in the table, by: the column to sort by, need: attempts needed to lead in an average */
  var T = {
    passing: { t: "Passing", on: ["att", "sk"], by: "Yds", need: v("att"), c: [["QBrec", function (b, x) { return x && x.rec ? x.rec : ""; }, "s", "Team record in games this quarterback started"], ["Cmp", v("cmp"), 0, "Passes completed"], ["Att", v("att"), 0, "Passes attempted"], ["Cmp%", rate("cmp", "att", 100), 1, "Percentage of passes completed"], ["Yds", v("pyd"), 0, "Yards gained by passing"], ["TD", v("ptd"), 0, "Passing touchdowns"], ["TD%", rate("ptd", "att", 100), 1, "Percentage of passes that were touchdowns"], ["Int", v("int"), 0, "Interceptions thrown", "", 1], ["Int%", rate("int", "att", 100), 1, "Percentage of passes intercepted", "", 1], ["1D", v("p1d"), 0, "First downs passing"], ["Succ%", rate("psu", "psn", 100), 1, "Successful passes: 40% of the yards needed on 1st down, 60% on 2nd, all of them on 3rd and 4th"], ["Lng", v("plg"), 0, "Longest completed pass"], ["Y/A", rate("pyd", "att"), 1, "Yards per attempt"], ["AY/A", div2(function (b) { return b[K.pyd] + 20 * b[K.ptd] - 45 * b[K.int]; }, v("att")), 1, "Adjusted yards per attempt: a touchdown adds 20 yards, an interception takes away 45"], ["Y/C", rate("pyd", "cmp"), 1, "Yards per completion"], ["Y/G", perG("pyd"), 1, "Passing yards per game"], ["Rate", rtg, 1, "Passer rating"], ["Sk", v("sk"), 0, "Times sacked", "", 1], ["Yds", v("sky"), 0, "Yards lost to sacks", "", 1], ["Sk%", div2(function (b) { return 100 * b[K.sk]; }, drop), 1, "Percentage of dropbacks that were sacks", "", 1], ["NY/A", div2(function (b) { return b[K.pyd] - b[K.sky]; }, drop), 1, "Net yards per attempt, counting sacks"], ["ANY/A", div2(function (b) { return b[K.pyd] - b[K.sky] + 20 * b[K.ptd] - 45 * b[K.int]; }, drop), 1, "Adjusted net yards per attempt"]] },
    rushing: { t: "Rushing & Receiving", on: ["rat", "tgt"], by: "Yds", need: v("rat"), c: [] },
    receiving: { t: "Receiving & Rushing", on: ["tgt", "rat"], by: "Yds", need: v("tgt"), c: [] },
    defense: { t: "Defense & Fumbles", on: ["tkl", "sck", "dint", "pd", "fr", "ff", "fum"], by: "Comb", need: v("tkl"), c: [["Int", v("dint"), 0, "Passes intercepted", "Def Interceptions"], ["Yds", v("iyd"), 0, "Yards interceptions were returned", "Def Interceptions"], ["IntTD", v("itd"), 0, "Interceptions returned for touchdowns", "Def Interceptions"], ["Lng", v("iyl"), 0, "Longest interception return", "Def Interceptions"], ["PD", v("pd"), 0, "Passes defended", "Def Interceptions"], ["FF", v("ff"), 0, "Forced fumbles", "Fumbles"], ["Fmb", v("fum"), 0, "Fumbles", "Fumbles", 1], ["FR", v("fr"), 0, "Fumbles recovered", "Fumbles"], ["Yds", v("fry"), 0, "Yards fumbles were returned", "Fumbles"], ["FRTD", v("frt"), 0, "Fumbles returned for touchdowns", "Fumbles"], ["Sk", v("sck"), "h", "Sacks", "Tackles"], ["Comb", v("tkl"), 0, "Tackles", "Tackles"], ["TFL", v("tfl"), 0, "Tackles for loss", "Tackles"], ["Sfty", v("sfty"), 0, "Safeties", "Tackles"]] },
    kicking: { t: "Kicking", on: ["fga", "xpa", "ko"], by: "FGM", need: v("fga"), c: [["FGA", v("fa1"), 0, "Field goals tried", "10-19"], ["FGM", v("fm1"), 0, "Field goals made", "10-19"], ["FGA", v("fa2"), 0, "Field goals tried", "20-29"], ["FGM", v("fm2"), 0, "Field goals made", "20-29"], ["FGA", v("fa3"), 0, "Field goals tried", "30-39"], ["FGM", v("fm3"), 0, "Field goals made", "30-39"], ["FGA", v("fa4"), 0, "Field goals tried", "40-49"], ["FGM", v("fm4"), 0, "Field goals made", "40-49"], ["FGA", v("fa5"), 0, "Field goals tried", "50+"], ["FGM", v("fm5"), 0, "Field goals made", "50+"], ["FGA", v("fga"), 0, "Field goals tried", "Scoring"], ["FGM", v("fgm"), 0, "Field goals made", "Scoring"], ["Lng", v("fgl"), 0, "Longest field goal", "Scoring"], ["FG%", rate("fgm", "fga", 100), 1, "Field goal percentage", "Scoring"], ["XPA", v("xpa"), 0, "Extra points tried", "Scoring"], ["XPM", v("xpm"), 0, "Extra points made", "Scoring"], ["XP%", rate("xpm", "xpa", 100), 1, "Extra point percentage", "Scoring"], ["KO", v("ko"), 0, "Kickoffs", "Kickoffs"], ["TB", v("kotb"), 0, "Touchbacks", "Kickoffs"], ["TB%", rate("kotb", "ko", 100), 1, "Touchback percentage", "Kickoffs"]] },
    punting: { t: "Punting", on: ["pn"], by: "Pnt", need: v("pn"), c: [["Pnt", v("pn"), 0, "Punts"], ["Yds", v("py"), 0, "Punting yards"], ["Y/P", rate("py", "pn"), 1, "Yards per punt"], ["RetYds", v("pyr"), 0, "Yards punts were returned", "", 1], ["Net", div2(function (b) { return b[K.py] - b[K.pyr] - 20 * b[K.ptb]; }, v("pn")), 1, "Net yards per punt, after returns and touchbacks"], ["Lng", v("pl"), 0, "Longest punt"], ["TB", v("ptb"), 0, "Touchbacks", "", 1], ["TB%", rate("ptb", "pn", 100), 1, "Touchback percentage", "", 1], ["Pnt20", v("p20"), 0, "Punts inside the 20"], ["In20%", rate("p20", "pn", 100), 1, "Percentage of punts inside the 20"], ["Blck", v("pblk"), 0, "Punts blocked", "", 1]] },
    returns: { t: "Kick & Punt Returns", on: ["krn", "prn"], by: "APYd", need: v("krn"), c: [["Ret", v("prn"), 0, "Punts returned", "Punt Returns"], ["Yds", v("pry"), 0, "Punt return yards", "Punt Returns"], ["PRTD", v("prt"), 0, "Punts returned for touchdowns", "Punt Returns"], ["Lng", v("prl"), 0, "Longest punt return", "Punt Returns"], ["Y/Ret", rate("pry", "prn"), 1, "Yards per punt return", "Punt Returns"], ["Ret", v("krn"), 0, "Kickoffs returned", "Kick Returns"], ["Yds", v("kry"), 0, "Kick return yards", "Kick Returns"], ["KRTD", v("krt"), 0, "Kickoffs returned for touchdowns", "Kick Returns"], ["Lng", v("krl"), 0, "Longest kick return", "Kick Returns"], ["Y/Ret", rate("kry", "krn"), 1, "Yards per kick return", "Kick Returns"], ["APYd", plus2("ryd", "cyd", "pry", "kry", "iyd", "fry"), 0, "All-purpose yards", ""]] },
    scoring: { t: "Scoring Summary", on: ["pts"], by: "Pts", need: v("pts"), c: [["RshTD", v("rtd"), 0, "Rushing touchdowns", "Touchdowns"], ["RecTD", v("ctd"), 0, "Receiving touchdowns", "Touchdowns"], ["PRTD", v("prt"), 0, "Punt return touchdowns", "Touchdowns"], ["KRTD", v("krt"), 0, "Kick return touchdowns", "Touchdowns"], ["FRTD", v("frt"), 0, "Fumble return touchdowns", "Touchdowns"], ["IntTD", v("itd"), 0, "Interception return touchdowns", "Touchdowns"], ["AllTD", alltd, 0, "All touchdowns", "Touchdowns"], ["2PM", v("two"), 0, "Two-point conversions", "PAT"], ["XPM", v("xpm"), 0, "Extra points made", "PAT"], ["XPA", v("xpa"), 0, "Extra points tried", "PAT"], ["FGM", v("fgm"), 0, "Field goals made", "FG"], ["FGA", v("fga"), 0, "Field goals tried", "FG"], ["Pts", v("pts"), 0, "Points scored", ""], ["Pts/G", perG("pts"), 1, "Points per game", ""]] },
    snaps: { t: "Snap Counts", on: ["off", "def", "stn"], by: "Num", need: snaps, c: [["Num", v("off"), 0, "Offensive snaps", "Off."], ["Pct", share("off", 0), "p", "Percentage of his team's offensive snaps", "Off."], ["Num", v("def"), 0, "Defensive snaps", "Def."], ["Pct", share("def", 1), "p", "Percentage of his team's defensive snaps", "Def."], ["Num", v("stn"), 0, "Special teams snaps", "ST"], ["Pct", share("stn", 2), "p", "Percentage of his team's special teams snaps", "ST"], ["Num", snaps, 0, "All snaps", "Total"], ["Pct", function (b, x) { var t = x && x.tot ? x.tot[0] + x.tot[1] + x.tot[2] : 0; return t ? 100 * snaps(b) / t : NaN; }, "p", "Percentage of all snaps", "Total"], ["No.", v("pen"), 0, "Penalties", "Penalties", 1], ["Yds", v("peny"), 0, "Penalty yards", "Penalties", 1]] }
  };
  var RU = [["Att", v("rat"), 0, "Rushing attempts"], ["Yds", v("ryd"), 0, "Rushing yards"], ["TD", v("rtd"), 0, "Rushing touchdowns"], ["1D", v("r1d"), 0, "First downs rushing"], ["Succ%", rate("rsu", "rsn", 100), 1, "Successful runs: 40% of the yards needed on 1st down, 60% on 2nd, all of them on 3rd and 4th"], ["Lng", v("rlg"), 0, "Longest run"], ["Y/A", rate("ryd", "rat"), 1, "Yards per attempt"], ["Y/G", perG("ryd"), 1, "Rushing yards per game"], ["A/G", perG("rat"), 1, "Attempts per game"]].map(function (c) { return c.concat("Rushing"); }),
    RE = [["Tgt", v("tgt"), 0, "Targets"], ["Rec", v("rec"), 0, "Catches"], ["Yds", v("cyd"), 0, "Receiving yards"], ["Y/R", rate("cyd", "rec"), 1, "Yards per catch"], ["TD", v("ctd"), 0, "Receiving touchdowns"], ["1D", v("c1d"), 0, "First downs receiving"], ["Succ%", rate("csu", "csn", 100), 1, "Successful targets"], ["Lng", v("clg"), 0, "Longest catch"], ["R/G", perG("rec"), 1, "Catches per game"], ["Y/G", perG("cyd"), 1, "Receiving yards per game"], ["Ctch%", rate("rec", "tgt", 100), 1, "Percentage of targets caught"], ["Y/Tgt", rate("cyd", "tgt"), 1, "Yards per target"]].map(function (c) { return c.concat("Receiving"); }),
    SY = [["Touch", touch, 0, "Carries and catches", "Scrimmage"], ["Y/Tch", div2(plus2("ryd", "cyd"), touch), 1, "Yards per touch", "Scrimmage"], ["YScm", plus2("ryd", "cyd"), 0, "Yards from scrimmage", "Scrimmage"], ["RRTD", plus2("rtd", "ctd"), 0, "Rushing and receiving touchdowns", "Scrimmage"], ["Fmb", v("fum"), 0, "Fumbles", "", 1]];
  T.rushing.c = RU.concat(RE, SY); T.receiving.c = RE.concat(RU, SY);
  /* ---------- RTG+ : how good he is for his position. 100 is average, and every 15 points is one step (standard deviation) away.
     Offense, defense and kicking are each measured per snap (or per kick) against everybody at his position from 2012 to 2025,
     then put together by how many snaps he played on each side, with the average snap in every season worth 100. Blocking is not written down, so linemen share how
     well their team ran and protected the passer. Broken-up passes are left out for 2018 to 2020, when they were not written down. */
  var POOL = null, FGX = [0.99, 0.97, 0.9, 0.78, 0.6], NOPD = function (y) { return y >= 2018 && y <= 2020; };
  function parts(n, b, y, tm) { // raw numbers for each side of the ball
    var g = A.grp(n), k = function (q) { return b[K[q]]; }, o = NaN, d = NaN, d0 = NaN, s = NaN, kicks = 0, D = k("def"), O = k("off"), i;
    if (g === "K") { kicks = k("fga") + k("xpa"); if (kicks) { s = 3 * k("fgm") + k("xpm") - 0.94 * k("xpa"); for (i = 1; i < 6; i++) s -= 3 * FGX[i - 1] * k("fa" + i); s /= kicks; } }
    else if (g === "P") { kicks = k("pn"); if (kicks) s = (k("py") - k("pyr") - 20 * k("ptb") + 5 * k("p20") - 30 * k("pblk")) / kicks; }
    else {
      if (O) { if (g === "QB") { var db = k("att") + k("sk") + k("rat"); if (db) o = (k("pyd") - k("sky") + 20 * k("ptd") - 45 * k("int") + k("ryd") + 20 * k("rtd") - 25 * k("fum")) / db; }
        else if (g === "OL") o = tm.ryd / (tm.rat || 1) - 0.5 * 100 * tm.sk / (tm.att + tm.sk || 1) - 60 * k("pen") / (O + D);
        else o = (k("ryd") + k("cyd") + k("pyd") + 20 * (k("rtd") + k("ctd") + k("ptd")) - 45 * k("int") - 25 * k("fum") - 2.5 * (k("rat") + k("tgt")) + 4 * (k("p1d") + k("r1d") + k("c1d"))) / O; }
      if (D) { d0 = (k("tkl") + 2 * k("tfl") + 6 * k("sck") + 20 * k("dint") + 10 * k("ff") + 8 * k("fr") + 20 * (k("itd") + k("frt")) + 20 * k("sfty")) / D; d = d0 + 4 * k("pd") / D; }
    }
    return { g: g, o: o, d: d, d0: d0, s: s, O: O, D: D, n: kicks };
  }
  function mean(l) { var m = l.reduce(function (a, x) { return a + x; }, 0) / (l.length || 1), v = l.reduce(function (a, x) { return a + (x - m) * (x - m); }, 0) / (l.length || 1); return [m, Math.sqrt(v) || 1]; }
  function mix(p, y, R) { // offense, defense and kicking against his position
    var z = function (x, q) { return R[q] && x === x ? (x - R[q][0]) / R[q][1] : NaN; }, np = NOPD(y), a = z(p.o, p.g + "o"), d = np ? z(p.d0, p.g + "d0") : z(p.d, p.g + "d");
    return { o: a, d: d, s: z(p.s, p.g + "s") };
  }
  function rateAll(y, po) { // puts .rt on every player's line for the season
    var tt = totals(y, po); if (tt.rated) return tt; tt.rated = true; if (!POOL) POOL = pool(); ["M", "A"].forEach(function (s) { var tm = teamLine(tt[s]); Object.keys(tt[s]).forEach(function (n) {
      var b = tt[s][n], p = parts(n, b, y, tm), m = mix(p, y, POOL), w = p.n || p.O + p.D, f = function (x, m2, full) { return 100 + 15 * Math.min(1, m2 / full) * Math.max(-3, Math.min(3, x)); }; // a few snaps count for less
      b.rt = (p.n ? w < 3 : p.O < 20 && p.D < 20) ? null : { t: f(m.s, w, 25), o: p.O < 20 ? NaN : f(m.o, p.O, 250), d: p.D < 20 ? NaN : f(m.d, p.D, 250), s: f(m.s, w, 25), w: w, O: p.O, D: p.D, n: p.n }; }); });
    var up = [0, 0], tot = [0, 0], on = function (fn) { ["M", "A"].forEach(function (s) { Object.keys(tt[s]).forEach(function (n) { var q = tt[s][n].rt; if (q && !q.n) fn(q); }); }); }; // the average snap in every season is worth exactly 100
    on(function (q) { [["o", q.O], ["d", q.D]].forEach(function (z, i) { if (q[z[0]] === q[z[0]]) { up[i] += q[z[0]] * z[1]; tot[i] += z[1]; } }); }); on(function (q) {
      ["o", "d"].forEach(function (z, i) { if (tot[i]) q[z] -= up[i] / tot[i] - 100; }); var a = q.o === q.o, d = q.d === q.d; // both sides together: being good at both is rarer than being good at one, so it is spread out by 1.3
      q.t = a && d ? 100 + 1.3 * ((q.o - 100) * q.O + (q.d - 100) * q.D) / (q.O + q.D) : a ? q.o : d ? q.d : NaN; }); return tt;
  }
  function teamLine(l) { var o = { ryd: 0, rat: 0, sk: 0, att: 0 }; Object.keys(l).forEach(function (n) { Object.keys(o).forEach(function (q) { o[q] += l[n][K[q]]; }); }); return o; }
  function pool() {
    var L0 = {}, R = {}, all = [], add = function (k, x) { if (x === x) (L0[k] = L0[k] || []).push(x); }; seasons().forEach(function (c) { if (c.y > 2025) return; var tt = totals(c.y, false); ["M", "A"].forEach(function (s) { var tm = teamLine(tt[s]); Object.keys(tt[s]).forEach(function (n) { var p = parts(n, tt[s][n], c.y, tm); if (p.n ? p.n >= 15 : p.O + p.D >= 150) all.push([p, c.y]); }); }); });
    all.forEach(function (x) { var p = x[0]; if (p.O >= 100) add(p.g + "o", p.o); if (p.D >= 100) { add(p.g + "d0", p.d0); if (!NOPD(x[1])) add(p.g + "d", p.d); } add(p.g + "s", p.s); }); Object.keys(L0).forEach(function (k) { R[k] = mean(L0[k]); });
    return R;
  }
  function rtOf(n, l, po) { // several games, teams or seasons: each season's rating, weighted by how much he played
    var seen = {}, t = 0, w = 0, o = 0, O = 0, d = 0, D = 0, s = 0, W = 0; l.forEach(function (x) { var k = x.y + x.s; if (seen[k]) return; seen[k] = 1; var b = rateAll(x.y, po)[x.s][n], q = b && b.rt; if (!q) return; if (q.t === q.t) { t += q.t * q.w; w += q.w; } if (q.o === q.o) { o += q.o * q.O; O += q.O; } if (q.d === q.d) { d += q.d * q.D; D += q.D; } if (q.s === q.s) { s += q.s * q.w; W += q.w; } });
    return w ? { t: t / w, o: O ? o / O : NaN, d: D ? d / D : NaN, s: W ? s / W : NaN, w: w } : null;
  }
  function rt(k) { return function (b) { return b.rt ? b.rt[k] : NaN; }; }
  T.rating = { t: "Ratings", on: ["off", "def", "fga", "xpa", "pn"], by: "RTG+", need: function (b) { return snaps(b); }, c: [["RTG+", rt("t"), 0, "How good he is for his position. 100 is average, 115 is good, 130 is great, 85 is poor"], ["Off+", rt("o"), 0, "The same for offense only"], ["Def+", rt("d"), 0, "The same for defense only"], ["Kick+", rt("s"), 0, "The same for kicking or punting"]] };
  function has(k, b) { return T[k].on.some(function (q) { return b[K[q]] > 0; }); }
  function fmt(x, d) { if (d === "s") return esc(x); if (x !== x) return ""; if (d === "p") return Math.round(x) + "%"; if (d === "h") return x % 1 ? x.toFixed(1) : String(x); return d ? x.toFixed(d) : String(Math.round(x)); }
  function thead(C, first, sort) { // two header rows when the columns come in groups
    var g = C.some(function (c) { return c[4]; }), h = "", i, n; if (g) { h = '<tr class="over"><th colspan="' + first.length + '"></th>'; for (i = 0; i < C.length; i += n) { n = 1; while (i + n < C.length && (C[i + n][4] || "") === (C[i][4] || "")) n++; h += '<th colspan="' + n + '">' + (C[i][4] || "") + "</th>"; } h += "</tr>"; }
    return "<thead>" + h + "<tr>" + first.map(function (f) { return "<th" + (f[1] ? ' class="l"' : "") + (f[2] ? ' title="' + f[2] + '"' : "") + ">" + f[0] + "</th>"; }).join("") + C.map(function (c, j) { return '<th title="' + esc(c[3]) + '"' + (sort === j ? ' aria-sort="descending"' : "") + ">" + (sort === undefined ? c[0] : '<button data-sort="' + j + '">' + c[0] + "</button>") + "</th>"; }).join("") + "</tr></thead>";
  }
  function edge(C, j) { return C[j][4] !== undefined && (j === 0 || C[j - 1][4] !== C[j][4]) ? ' class="gl"' : ""; }
  function cells(C, b, x, L1) { return C.map(function (c, j) { var z = c[1](b, x), t = fmt(z, c[2]); if (z === null) z = NaN; return "<td" + edge(C, j) + ">" + (L1 && L1[j] && z >= L1[j].v - 1e-9 && L1[j].f(b) >= L1[j].low ? "<strong>" + t + "</strong>" : t) + "</td>"; }).join(""); }
  function needs(k, c) { return c[4] === "Rushing" ? v("rat") : c[4] === "Receiving" ? v("tgt") : c[4] === "Scrimmage" ? touch : c[4] === "Punt Returns" ? v("prn") : T[k].need; }
  function best(k, y) { // the best number in the league in each column, for bold type. averages need 40% of the most attempts
    var key = k + y; if (sums[key]) return sums[key]; if (k === "rating") rateAll(y, false); var t = totals(y, false), all = []; ["M", "A"].forEach(function (s) { Object.keys(t[s]).forEach(function (n) { if (has(k, t[s][n])) all.push(t[s][n]); }); });
    return sums[key] = T[k].c.map(function (c) { if (c[5] || c[2] === "s" || k === "snaps") return null; var avg = c[2] === 1 && !/\/G$/.test(c[0]) || k === "rating", f = needs(k, c), low = avg ? 0.4 * all.reduce(function (m, b) { return Math.max(m, f(b)); }, 0) : 0, top = all.reduce(function (m, b) { if (f(b) < low) return m; var z = c[1](b, {}); return z > m ? z : m; }, 0); if (k === "rating" && c[0] === "Kick+") return null; return top > 0 ? { v: top, f: f, low: low } : null; });
  }

  /* ---------- scores ---------- */
  function scoresHTML(gs, y) {
    if (!gs.length) return '<p class="soft">No games.</p>';
    return '<ul class="scores">' + gs.map(function (g) {
      var hid = hidden(g), un = !g.done, row = function (t, s, w) { return '<div class="' + (w && !hid && !un ? "w" : "") + '"><span>' + dot(t) + esc(L.nick(t, y)) + "</span><span>" + (un || hid ? "" : s) + "</span></div>"; };
      return "<li>" + row(g.a, g.as, g.as > g.hs) + row(g.h, g.hs, g.hs > g.as) + "<small>" + (g.date === S.today ? "Today" : DAY[L.dow(g.date)] + ", " + sd(g.date)) + (un ? "" : g.dog ? " " + '<a href="#game/' + g.key + (hid ? "/watch" : "") + '">' + (hid ? "Watch game" : "Box score") + "</a>" + (hid ? "" : ' <a href="#game/' + g.key + '/watch">Watch game</a>') + (g.ot && !hid ? " (OT)" : "") : ", final" + (g.ot ? " (OT)" : "")) + "</small></li>";
    }).join("") + "</ul>";
  }
  function weekNow(c) { // the first week that is not over
    var R = rounds(c), i, w; for (i = 0; i < R.length; i++) if (R[i].some(function (g) { return g.date >= S.today; })) return "P" + (i + 1); if (R.length) return "P" + R.length;
    w = c.weeks; for (i = c.weeks; i > 0; i--) if (c.games.some(function (g) { return g.w === i && g.date >= S.today; })) w = i; return String(w);
  }
  function weekGames(c, w) { return (w[0] === "P" ? rounds(c)[+w.slice(1) - 1] || [] : c.games.filter(function (g) { return g.w === +w; })).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); }
  function wkTitle(W) { return W[0] === "P" ? ROUND[+W[1]] : "Week " + W; }
  function wkDates(gs) { if (!gs.length) return ""; var a = gs[0].date, b = gs[gs.length - 1].date; return a === b ? sd(a) : sd(a) + " to " + sd(b); }
  function weeksOf(c) { var o = []; for (var i = 1; i <= c.weeks; i++) o.push(String(i)); rounds(c).forEach(function (r, j) { o.push("P" + (j + 1)); }); return o; }
  function scoresPage(y, x) {
    var c = getSeason(y), team = x && L.TI[x] !== undefined ? x : null, h = '<div class="afl-bar"><h2>' + (team ? dot(team) + esc(L.name(team, y)) : "Scores") + '</h2><select data-act="steam" data-y="' + y + '" aria-label="Team"><option value="">All teams</option>' + AFL_ORDER.slice().sort(function (a, b) { return L.name(a, y) < L.name(b, y) ? -1 : 1; }).map(function (t) { return '<option value="' + t + '"' + (t === team ? " selected" : "") + ">" + esc(L.name(t, y)) + "</option>"; }).join("") + "</select>" + picker("scores", y, true) + "</div>";
    if (team) {
      var W0 = [0, 0, 0]; h += '<div class="scroll"><table class="t"><tr><th>Week</th><th>Date</th><th class="l">Opponent</th><th class="l">Result</th><th>Record</th></tr>' + allOf(c).filter(function (g) { return g.a === team || g.h === team; }).map(function (g) {
        var home = g.h === team, o = home ? g.a : g.h, u = home ? g.hs : g.as, t = home ? g.as : g.hs, r = "", rc = ""; if (g.done && !hidden(g)) { if (!g.po) { W0["WLT".indexOf(wl(u, t))]++; rc = tri(W0); } r = (u > t ? "<strong>" : "") + wl(u, t) + " " + u + "-" + t + (g.ot ? " (OT)" : "") + (u > t ? "</strong>" : ""); if (g.dog) r = '<a href="#game/' + g.key + '">' + r + "</a>"; } else if (hidden(g)) r = '<a href="#game/' + g.key + '/watch">Watch</a>';
        return "<tr" + (isNew(g) ? ' class="me"' : "") + "><td>" + (g.po ? ["", "WC", "DIV", "CONF", "SB"][g.po] : g.w) + "</td><td>" + sd(g.date) + '</td><td class="l">' + (g.neutral ? "vs. " : home ? "vs. " : "at ") + dot(o) + '<a href="#scores/' + y + "/" + o + '">' + esc(L.nick(o, y)) + '</a></td><td class="l">' + r + "</td><td>" + rc + "</td></tr>";
      }).join("") + "</table></div>"; el.innerHTML = h; return;
    }
    var ws = weeksOf(c); var W = ws.indexOf(x) >= 0 ? x : c === S.cur ? weekNow(c) : "1", at = ws.indexOf(W), btn = function (n, t) { return '<button data-act="week" data-to="' + y + "/" + (ws[n] || "") + '"' + (ws[n] ? "" : " disabled") + ">" + t + "</button>"; };
    h += '<div class="afl-bar">' + btn(at - 1, "Previous week") + btn(at + 1, "Next week") + '<select data-act="wk" data-y="' + y + '" aria-label="Week">' + ws.map(function (z) { return '<option value="' + z + '"' + (z === W ? " selected" : "") + ">" + (z[0] === "P" ? ROUND[+z[1]] : "Week " + z) + "</option>"; }).join("") + "</select></div>";
    var gs = weekGames(c, W);
    h += "<section><h2>" + wkTitle(W) + ' <span class="soft">' + wkDates(gs) + "</span></h2>" + scoresHTML(gs, y) + "</section>";
    if (W[0] !== "P") { var off = AFL_ORDER.filter(function (t) { return !gs.some(function (g) { return g.a === t || g.h === t; }); }); if (off.length) h += '<p class="soft">Bye week: ' + esc(off.map(function (t) { return L.nick(t, y); }).join(", ")) + ".</p>"; } el.innerHTML = h;
  }

  /* ---------- today ---------- */
  function newsHTML(tx, n) { return tx.length ? '<ul class="news">' + tx.slice(-n).reverse().map(function (t) { return "<li><time>" + sd(t.date) + "</time><span>" + esc(t.text) + "</span></li>"; }).join("") + "</ul>" : '<p class="soft">Nothing yet.</p>'; }
  function side(t, sub, y) { var c = cols(t); return '<div class="tm">' + esc(L.nick(t, y)) + '<i class="stripe" style="background:linear-gradient(90deg,' + c[0] + " 65%," + c[1] + ' 65%)"></i><small>' + sub + "</small></div>"; }
  function lead(g, s, k, unit) { var b = g.box[s], n = Object.keys(b).sort(function (x, y) { return b[y][K[k]] - b[x][K[k]]; })[0]; return n && b[n][K[k]] > 0 ? plink(n) + " " + b[n][K[k]] + (unit || "") : ""; }
  function today() {
    var c = S.cur, r = recs(c), all = dogs(c), tg = all.filter(isNew)[0], nx = all.filter(function (g) { return !g.done; })[0], g = tg || nx, h = '<div class="board">', done = known(c).filter(function (z) { return z !== tg; }), last = done[done.length - 1], y = c.y;
    if (!last && S.seasons.length) { last = known(S.seasons[S.seasons.length - 1]).slice(-1)[0]; }
    if (g) { var hid = tg && hidden(tg);
      h += '<p class="soft">' + (tg ? "Today, " : "Next game, ") + ld(g.date) + ", " + wk(g) + '</p><div class="board-row">' + side(g.a, rec(r[g.a]), y) + '<div class="mid"><div class="sc">' + (tg && !hid ? g.as + " - " + g.hs : g.neutral ? "vs." : "at") + "</div></div>" + side(g.h, rec(r[g.h]), y) + '</div><div class="foot">';
      if (tg) h += '<a class="btn go" href="#game/' + g.key + '/watch">' + (hid ? "Watch the game" : "Watch again") + "</a>" + (hid ? '<button data-act="reveal" data-k="' + g.key + '">Just show the score</button>' : '<a class="btn" href="#game/' + g.key + '">Box score</a>'); else if (last) h += '<a class="btn go" href="#game/' + last.key + '/watch">Watch the last game</a>'; h += "</div>"; h += '<p class="soft" style="margin-top:14px">' + (tg && !hid && nx ? "Next: " + esc(vs(nx, y)) + ", " + ld(nx.date) + ". " : "") + "</p>";
    } else {
      h += "<h2>" + (c.champ ? esc(L.nick(c.champ, y)) + " won the Super Bowl" : "The 49ers' season is over") + '</h2><p class="soft">The 49ers finished ' + rec(r.SF) + ".</p>" + (last ? '<div class="foot"><a class="btn go" href="#game/' + last.key + '/watch">Watch their last game</a></div>' : "");
    }
    h += "</div>"; var ws = weeksOf(c), W = ws.indexOf(scoreDay) >= 0 ? scoreDay : weekNow(c), at = ws.indexOf(W), wg = weekGames(c, W), dg = allOf(c).filter(function (z) { return z.date === S.today; }), after = allOf(c).filter(function (z) { return z.date > S.today; }).map(function (z) { return z.date; }).sort()[0], nav2 = function (n, t) { return '<button data-act="day" data-to="' + (ws[n] || "") + '"' + (ws[n] ? "" : " disabled") + ">" + t + "</button>"; };
    h += '<section><div class="afl-bar"><h2>' + wkTitle(W) + ' <span class="soft">' + wkDates(wg) + '</span></h2><a class="btn" href="#scores">All scores</a>' + nav2(at - 1, "Previous week") + nav2(at + 1, "Next week") + "</div>";
    if (!dg.length && after) h += "<p>No games today, " + ld(S.today) + ". Next games: " + ld(after) + ".</p>"; h += scoresHTML(wg, y) + "</section>";
    h += '<div class="afl-two"><div><section><h2>The 49ers\' last five</h2>' + (done.length ? '<div class="scroll"><table class="t"><tr><th>Date</th><th class="l">Opponent</th><th class="l">Result</th><th class="l">Passing</th><th class="l">Rushing</th></tr>' + done.slice(-5).reverse().map(function (z) { return "<tr><td>" + sd(z.date) + '</td><td class="l">' + esc(vs(z, y)) + '</td><td class="l"><a href="#game/' + z.key + '">' + res(z) + '</a></td><td class="l">' + lead(z, "M", "pyd") + '</td><td class="l">' + lead(z, "M", "ryd") + "</td></tr>"; }).join("") + "</table></div>" : '<p class="soft">The season has not started.</p>') + "</section><section><h2>League news</h2>" + newsHTML(c.txns, 10) + "</section></div><div><section><h2>NFC West</h2>" + divTable(c, "NFC West", r, true) + '<p class="soft"><a href="#standings">Full standings</a></p></section></div></div>'; el.innerHTML = h;
  }

  /* ---------- schedule ---------- */
  function schedulePage(y) {
    var c = getSeason(y), W0 = [0, 0, 0], gs = dogs(c), h = '<div class="afl-bar"><h2>49ers schedule</h2>' + picker("schedule", y, true) + '</div><div class="scroll"><table class="t"><tr><th>Week</th><th>Date</th><th class="l">Opponent</th><th class="l">Result</th><th>Record</th><th class="l">Passing</th><th class="l">Rushing</th><th class="l">Receiving</th></tr>', prev = 0;
    gs.forEach(function (g) {
      if (!g.po && g.w > prev + 1) h += "<tr><td>" + (prev + 1) + '</td><td></td><td class="l soft">Bye</td><td></td><td></td><td></td><td></td><td></td></tr>'; if (!g.po) prev = g.w;
      var ok = g.done && !hidden(g), r = ok ? res(g) : ""; if (ok && !g.po) W0["WLT".indexOf(r[0])]++;
      h += "<tr" + (isNew(g) ? ' class="me"' : "") + "><td>" + (g.po ? ["", "WC", "DIV", "CONF", "SB"][g.po] : g.w) + "</td><td>" + sd(g.date) + '</td><td class="l">' + dot(g.op) + esc(vs(g, y)) + (g.mt === "LAR" ? ' <span class="soft">as the Rams</span>' : "") + '</td><td class="l">' + (ok ? '<a href="#game/' + g.key + '">' + (r[0] === "W" ? "<strong>" + r + "</strong>" : r) + "</a>" : g.done ? '<a href="#game/' + g.key + '/watch">Watch</a>' : "") + "</td><td>" + (ok && !g.po ? tri(W0) : "") + "</td>" + ["pyd", "ryd", "cyd"].map(function (k) { return '<td class="l">' + (ok ? lead(g, "M", k) : "") + "</td>"; }).join("") + "</tr>";
    }); el.innerHTML = h + "</table></div>";
  }

  /* ---------- standings ---------- */
  var clinch = {};
  function marks(c, r) { // x playoff spot, y division, z best record in the conference: as soon as nobody can take it away
    var o = {}; if (!seedsOf(c)) { // go through the season day by day, since a letter is never taken back
      var got = c.games.filter(function (g) { return g.hs !== undefined && !hidden(g); }), ds = []; got.forEach(function (g) { if (g.w > 7 && ds.indexOf(g.date) < 0) ds.push(g.date); }); var ck = c.y + "|" + got.length; if (clinch.k === ck) return clinch.o;
      ds.sort().forEach(function (d) { var x = L.clinched(L.records(got, d, c.y), c.games.filter(function (g) { return got.indexOf(g) < 0 || g.date > d; }), c.y); Object.keys(x).forEach(function (t) { if (!o[t] || x[t] > o[t]) o[t] = x[t]; }); }); clinch = { k: ck, o: o }; return o;
    }
    ["NFC", "AFC"].forEach(function (k) { seedsOf(c)[k].forEach(function (t, i) { o[t] = i === 0 ? "z" : i < 4 ? "y" : "x"; }); }); return o;
  }
  function divTable(c, d, r, small) {
    var ts = AFL_ORDER.filter(function (t) { return L.div(t) === d; }), m = marks(c, r), l = L.order(ts, r, true, c.y); if (seedsOf(c)) { var s = seedsOf(c)[d.slice(0, 3)]; l.sort(function (a, b) { var x = s.indexOf(a), y = s.indexOf(b); return x >= 0 && x < 4 ? -1 : y >= 0 && y < 4 ? 1 : 0; }); }
    var head = "<th>W</th><th>L</th><th>T</th><th>PCT</th>" + (small ? "" : "<th>PF</th><th>PA</th>") + "<th>DIFF</th>" + (small ? "" : "<th>HOME</th><th>ROAD</th><th>NFC</th><th>AFC</th><th>DIV</th>") + "<th>STRK</th></tr>";
    var body = (small ? "<tr><th>Team</th>" : '<tr class="grp"><th>' + d + "</th>") + head + l.map(function (t) { var x = r[t], df = x.pf - x.pa; return "<tr" + (t === "SF" ? ' class="me"' : "") + "><td>" + dot(t) + '<a href="#scores/' + c.y + "/" + t + '">' + esc(L.nick(t, c.y)) + "</a>" + (m[t] ? ' <span class="mark">' + m[t] + "</span>" : "") + "</td><td>" + x.w + "</td><td>" + x.l + "</td><td>" + x.t + "</td><td>" + pct(x) + "</td>" + (small ? "" : "<td>" + x.pf + "</td><td>" + x.pa + "</td>") + "<td>" + (df > 0 ? "+" : "") + df + "</td>" + (small ? "" : "<td>" + [x.home, x.road, x.NFC, x.AFC, x.div].map(tri).join("</td><td>") + "</td>") + "<td>" + (x.sk || "-") + "</td></tr>"; }).join("");
    return small ? '<div class="scroll"><table class="t">' + body + "</table></div>" : body;
  }
  function standings(y) {
    var c = getSeason(y), r = recs(c), h = '<div class="afl-bar"><h2>Standings</h2>' + picker("standings", y) + "</div>";
    ["NFC", "AFC"].forEach(function (k) { h += "<section><h2>" + k + '</h2><div class="scroll"><table class="t stick std">' + ["East", "North", "South", "West"].map(function (d) { return divTable(c, k + " " + d, r); }).join("") + "</table></div></section>"; });
    el.innerHTML = h + '<p class="soft">' + (c.seeds && seedsOf(c) ? "z: best record in the conference. y: won the division. x: wild card. " : Object.keys(marks(c, r)).length ? "z: clinched the best record in the conference. y: clinched the division. x: clinched a playoff spot. " : "") + "A tie counts as half a win." + (y < 2026 ? "" : " Teams with the same record are ranked by the NFL's tiebreakers.") + "</p>";
  }

  /* ---------- stats ---------- */
  function statsPage(y) {
    if (statMode === "rating") rateAll(y, statPO); var c = getSeason(y), tt = totals(y, statPO), D = T[statMode], C = D.c, si = sortBy === null || sortBy >= C.length ? C.map(function (q) { return q[0]; }).indexOf(D.by) : sortBy, rows = []; if (statMode === "snaps" && sortBy === null) si = 6;
    ["M", "A"].forEach(function (s) { Object.keys(tt[s]).forEach(function (n) { if (has(statMode, tt[s][n]) && (statMode !== "rating" || tt[s][n].rt)) rows.push([n, s, tt[s][n], { tot: tt.sn[s], rec: qbRec(n, y, statPO, s) }]); }); });
    var f = C[si][1]; rows.sort(function (a, b) { var x = f(a[2], a[3]), z = f(b[2], b[3]); if (C[si][2] === "s") { x = parseInt(x, 10); z = parseInt(z, 10); } x = x === x ? x : -1; z = z === z ? z : -1; return z - x || snaps(b[2]) - snaps(a[2]); });
    var h = '<div class="afl-bar"><h2>' + y + " " + D.t + '</h2><button data-act="po" aria-pressed="' + statPO + '">Playoffs</button>' + picker("stats", y) + '</div><div class="afl-bar">' + Object.keys(T).map(function (k) { return '<button data-act="mode" data-m="' + k + '" aria-pressed="' + (k === statMode) + '">' + { passing: "Passing", rushing: "Rushing", receiving: "Receiving", defense: "Defense", kicking: "Kicking", punting: "Punting", returns: "Returns", scoring: "Scoring", snaps: "Snap Counts", rating: "Ratings" }[k] + "</button>"; }).join("") + "</div>";
    if (!rows.length) { el.innerHTML = h + '<p class="soft">No ' + (statPO ? "playoff games" : "stats") + " this season" + (c === S.cur ? " yet" : "") + ".</p>"; return; }
    var L1 = statPO ? null : best(statMode, y);
    h += '<div class="scroll"><table class="br rk">' + thead(C, [["Rk"], ["Player", 1], ["Team", 1], ["Pos", 1], ["G", 0, "Games played"], ["GS", 0, "Games started"]], si) + "<tbody>" + rows.map(function (q, i) { return "<tr><td>" + (i + 1) + '</td><th scope="row">' + plink(q[0]) + '</th><td class="l">' + (q[1] === "M" ? y === 2018 && statPO ? "LAR" : "SF" : esc(OTN)) + '</td><td class="l">' + pos(q[0]) + "</td><td>" + q[2][NK] + "</td><td>" + q[2][K.gs] + "</td>" + cells(C, q[2], q[3], L1) + "</tr>"; }).join("") + "</tbody></table></div>";
    h += '<p class="soft notes">Select a column to sort by it. Hold the pointer over a column to see what it means. Bold means the most in the league.' + (statMode === "rating" ? " RTG+ compares him with everybody who has played his position. 100 is average, 115 is good and 130 is great. Players on both sides get one for each, and blocking counts through how well the whole line did." : "") + (statMode === "snaps" ? " Percentages are out of every snap his team played all season, including games he missed." : "") + (statMode === "defense" && y >= 2018 && y <= 2020 ? " Broken-up passes were not written down in the original games, so PD is low in " + y + "." : "") + "</p>"; el.innerHTML = h;
  }
  function qbRec(id, y, po, side) { if (pos(id) !== "QB") return ""; var w = 0, l = 0, ti = 0; seasons().forEach(function (c) { if (y && c.y !== y) return; known(c).forEach(function (g) { if (!!g.po !== !!po) return; ["M", "A"].forEach(function (s) { if (side && s !== side || g.box.qb[s] !== id) return; var won = (s === "M") === mine(g) ? g.hs > g.as : g.as > g.hs; if (g.hs === g.as) ti++; else if (won) w++; else l++; }); }); }); return w + l + ti ? w + "-" + l + "-" + ti : ""; }

  /* ---------- playoffs ---------- */
  function poBox(g, y) {
    if (!g) return '<div class="ser"><div><span class="soft">To be decided</span></div><div>&nbsp;</div></div>'; var hid = hidden(g), dn = g.done && !hid, row = function (t, s, w) { return '<div class="' + (dn && w ? "w" : "") + '"><span>' + dot(t) + esc(L.nick(t, y)) + "</span><span>" + (dn ? s : "") + "</span></div>"; };
    return '<div class="ser' + (g.dog ? " me" : "") + '">' + row(g.a, g.as, g.as > g.hs) + row(g.h, g.hs, g.hs > g.as) + (g.dog && g.done ? '<small><a href="#game/' + g.key + (hid ? "/watch" : "") + '">' + (hid ? "Watch game" : "Box score") + "</a></small>" : "") + "</div>";
  }
  function playoffs(y) {
    var c = getSeason(y), h = '<div class="afl-bar"><h2>Playoffs</h2>' + picker("playoffs", y) + "</div>";
    if (!seedsOf(c)) {
      var r = recs(c), mk = marks(c, r); h += '<p class="soft">If the season ended today:</p><div class="afl-half">' + ["AFC", "NFC"].map(function (k) { var s = L.seeds(k, r, y); return "<section><h2>" + k + '</h2><table class="t"><tr><th>Seed</th><th class="l">Team</th><th>Record</th></tr>' + s.slice(0, L.spots(y) + 3).map(function (t, i) { return '<tr class="' + (t === "SF" ? "me" : "") + (i === L.spots(y) - 1 ? " cut" : "") + '"><td>' + (i < L.spots(y) ? i + 1 : "") + '</td><td class="l">' + dot(t) + esc(L.nick(t, y)) + (mk[t] ? ' <span class="mark">' + mk[t] + "</span>" : "") + "</td><td>" + rec(r[t]) + "</td></tr>"; }).join("") + "</table></section>"; }).join("") + "</div>"; el.innerHTML = h; return;
    }
    if (c.champ && !allOf(c).some(hidden)) { var sb = rounds(c)[3][0], w = L.win(sb); h += '<div class="board"><h2>' + esc(L.name(w, y)) + ' won the Super Bowl</h2><p class="soft">' + full8(sb.date) + ": " + esc(L.nick(sb.a, y)) + " " + sb.as + ", " + esc(L.nick(sb.h, y)) + " " + sb.hs + (sb.ot ? " (OT)" : "") + "</p></div>"; }
    var col = function (n, cf, ct) { var gs = (rounds(c)[n - 1] || []).filter(function (g) { return n === 4 || L.conf(g.h) === cf; }); while (gs.length < ct) gs.push(null); return '<div class="rnd"><h3>' + (n === 4 ? "Super Bowl" : cf + " " + ["", "Wild Card", "Divisional", "Championship"][n]) + '</h3><div class="col">' + gs.map(function (g) { return poBox(g, y); }).join("") + "</div></div>"; }, k = L.spots(y) === 7 ? 3 : 2;
    h += '<div class="scroll"><div class="bracket">' + col(1, "AFC", k) + col(2, "AFC", 2) + col(3, "AFC", 1) + col(4, "", 1) + col(3, "NFC", 1) + col(2, "NFC", 2) + col(1, "NFC", k) + '</div></div><section class="allscores"><div class="afl-half">' + ["AFC", "NFC"].map(function (cf) { return "<section><h2>" + cf + ' seeds</h2><table class="t">' + seedsOf(c)[cf].map(function (t, i) { return "<tr" + (t === "SF" ? ' class="me"' : "") + "><td>" + (i + 1) + '</td><td class="l">' + dot(t) + esc(L.nick(t, y)) + (i < (k === 3 ? 1 : 2) ? ' <span class="soft">bye</span>' : "") + "</td><td>" + rec(recs(c)[t]) + "</td></tr>"; }).join("") + "</table></section>"; }).join("") + "</div></section>"; el.innerHTML = h;
  }

  /* ---------- rosters ---------- */
  var PO = ["QB", "RB", "FB", "WR", "TE", "T", "C", "OL", "K", "P"];
  function ros(c) { return c === S.cur && !c.final ? S.ros : c.final; }
  function numbers(R, tm) { var o = {}; Object.keys(R).forEach(function (n) { if (R[n].tm === tm) o[n] = R[n].num || P[n].num; }); return o; }
  function jerseysOf(id) { // every number he has worn, oldest first: [team, number, seasons, past the practice squad?]
    var o = []; seasons().forEach(function (c) { ((c.nums || {})[id] || []).forEach(function (z) { var l = o.filter(function (q) { return q[0] === z[0] && q[1] === z[1]; })[0]; if (!l) o.push(l = [z[0], z[1], [], 0]); if (l[2].indexOf(c.y) < 0) l[2].push(c.y); if (z[2]) l[3] = 1; }); }); return o;
  }
  function spans(l) { var o = [], a = l[0], b = a; for (var i = 1; i <= l.length; i++) { if (l[i] === b + 1) { b = l[i]; continue; } o.push(a === b ? a : a + "-" + b); a = b = l[i]; } return o.join(", "); }
  function coach(s) { var c = AFL_STAFF.coaches[s]; return '<div class="crew coach"><span>' + pic(c[1], "xs", c[0]) + "Head coach: " + esc(c[0]) + "</span></div>"; }
  function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function injText(i) { return i ? i.what + (i.w > 17 ? ", out for the season" : i.w > 1 ? ", about " + i.w + " weeks" : ", out this week") : ""; }
  function rosterTable(R, tm, st, num) {
    var l = Object.keys(R).filter(function (n) { return R[n].tm === tm && R[n].st === st; }).sort(function (a, b) { return PO.indexOf(pos(a)) - PO.indexOf(pos(b)) || num[a] - num[b]; }); if (!l.length) return "";
    return "<h3>" + { A: "Active roster", P: "Practice squad", IR: "Injured reserve" }[st] + ' <span class="soft">' + l.length + '</span></h3><div class="scroll"><table class="t"><tr><th>No.</th><th class="l">Player</th><th class="l">Pos</th><th class="l">Status</th></tr>' + l.map(function (n) { return "<tr><td>" + num[n] + '</td><td class="l"><span class="who">' + face(n) + plink(n) + '</span></td><td class="l">' + pos(n) + '</td><td class="l wrap">' + (R[n].inj ? esc(cap(injText(R[n].inj))) : st === "IR" ? "Injured" : "") + "</td></tr>"; }).join("") + "</table></div>";
  }
  function rosters(y) {
    var c = getSeason(y), R = ros(c), h = '<div class="afl-bar"><h2>Rosters</h2>' + picker("rosters", y) + '</div><p class="soft">' + (c === S.cur && !c.final ? "As of today." : "At the end of the " + y + " season.") + '</p><div class="afl-half">';
    h += [["S", "49ers", "M"], ["O", OTN, "A"]].map(function (t) { var num = numbers(R, t[0]); return "<section><h2>" + esc(t[1]) + "</h2>" + coach(t[2]) + ["A", "P", "IR"].map(function (s) { return rosterTable(R, t[0], s, num); }).join("") + "</section>"; }).join("") + "</div>";
    var f = Object.keys(R).filter(function (n) { return R[n].tm === "F"; }).sort(); if (f.length) h += '<section><h2>Everyone else</h2><ul class="cards">' + f.map(function (n) { return card(n, pos(n) + ", " + (R[n].club ? L.nick(R[n].club, y) + (R[n].act ? "" : " practice squad") + (R[n].cnum ? ", No. " + R[n].cnum : "") : "free agent")); }).join("") + "</ul></section>"; el.innerHTML = h;
  }
  function card(id, sub) { return '<li><a href="#player/' + encodeURIComponent(id) + '">' + face(id, "md") + "<strong>" + esc(full(id)) + "</strong></a><small>" + esc(sub) + "</small></li>"; }
  function active(n) { return !!S.ros[n]; }
  function teamText(n) { var r = S.ros[n]; if (!r) return P[n].last < S.y ? "Played through " + P[n].last : ""; return r.tm === "F" ? r.club ? L.nick(r.club, S.y) + (r.act ? "" : " practice squad") : "Free agent" : (r.tm === "S" ? "49ers" : OTN) + (r.st === "P" ? " practice squad" : r.st === "IR" ? ", injured reserve" : ""); }
  function playersPage() {
    var R = S.ros, st = AFL_STAFF, sc = function (a, z) { return "<li>" + pic(a[1], "md", a[0]) + "<strong>" + esc(a[0]) + "</strong><small>" + z + "</small></li>"; }, all = Object.keys(R), gone = Object.keys(P).filter(function (n) { return !R[n] && P[n].first <= S.y && P[n].last < S.y; }).sort(), h = "";
    var srt = function (l, num) { return l.sort(function (a, b) { return PO.indexOf(pos(a)) - PO.indexOf(pos(b)) || (num ? num[a] - num[b] : 0) || (a < b ? -1 : 1); }); }, sec = function (t, l, f) { return l.length ? "<h3>" + t + ' <span class="soft">' + l.length + '</span></h3><ul class="cards">' + l.map(function (n) { return card(n, f(n)); }).join("") + "</ul>" : ""; };
    [["S", "49ers", "M"], ["O", OTN, "A"]].forEach(function (t) {
      var num = numbers(R, t[0]), of = function (z) { return srt(all.filter(function (n) { return R[n].tm === t[0] && R[n].st === z; }), num); }, f = function (n) { return pos(n) + ", No. " + num[n] + (R[n].inj ? ". " + cap(injText(R[n].inj)) : ""); };
      h += "<section><h2>" + esc(t[1]) + "</h2>" + coach(t[2]) + sec("Active roster", of("A"), f) + sec("Practice squad", of("P"), f) + sec("Injured reserve", of("IR"), f) + "</section>";
    });
    var fr = all.filter(function (n) { return R[n].tm === "F"; }); h += "<section><h2>Not on either team</h2>" + sec("On other teams", srt(fr.filter(function (n) { return R[n].club; })), function (n) { return pos(n) + ", " + L.nick(R[n].club, S.y) + (R[n].act ? "" : " practice squad") + (R[n].cnum ? ", No. " + R[n].cnum : ""); }) + sec("Free agents", srt(fr.filter(function (n) { return !R[n].club; })), function (n) { return pos(n); }) + "</section>";
    if (gone.length) h += "<section><h2>Former players</h2>" + '<ul class="cards">' + gone.map(function (n) { return card(n, pos(n) + ", " + P[n].first + " to " + P[n].last); }).join("") + "</ul></section>";
    el.innerHTML = h + '<section><h2>Staff</h2><ul class="cards">' + sc(st.commissioner, "Commissioner") + sc(st.announcer, "Announcer") + sc(st.coaches.M, "49ers head coach") + sc(st.coaches.A, OTN + " head coach") + st.refs.map(function (q) { return sc(q, "Referee"); }).join("") + "</ul></section>";
  }

  /* ---------- history ---------- */
  function finish(c) {
    var g = dogs(c).filter(function (x) { return x.po && x.mt !== "LAR"; }).slice(-1)[0]; if (!c.champ) return seedsOf(c) ? "" : "In progress"; if (!g) return "Missed the playoffs"; if (c.champ === "SF") return "Won the Super Bowl"; return "Lost in the " + ["", "Wild Card round", "Divisional Round", "NFC Championship", "Super Bowl"][g.po];
  }
  function history() {
    var h = '<section><h2>Season by season</h2><div class="scroll"><table class="t"><tr><th>Season</th><th class="l">Super Bowl</th><th>Score</th><th>49ers</th><th class="l">49ers finish</th></tr>' + seasons().filter(function (c) { return played(c.y); }).reverse().map(function (c) { var r = recs(c).SF, sb = c.champ ? rounds(c)[3][0] : null, w = sb && L.win(sb), l = sb && (w === sb.h ? sb.a : sb.h), hid = sb && hidden(sb); return "<tr" + (w === "SF" && !hid ? ' class="me"' : "") + '><td><a href="#standings/' + c.y + '">' + c.y + '</a></td><td class="l">' + (sb && !hid ? dot(w) + "<strong>" + esc(L.nick(w, c.y)) + "</strong> over " + esc(L.nick(l, c.y)) : "") + "</td><td>" + (sb && !hid ? Math.max(sb.as, sb.hs) + "-" + Math.min(sb.as, sb.hs) : "") + "</td><td>" + rec(r) + '</td><td class="l">' + (hid ? "" : finish(c)) + "</td></tr>"; }).join("") + "</table></div></section>";
    var TT = {}; seasons().forEach(function (c) { var t = totals(c.y, false); ["M", "A"].forEach(function (s) { Object.keys(t[s]).forEach(function (n) { addTo(TT[n] = TT[n] || zero(), t[s][n]); }); }); });
    h += '<section><h2>Career leaders</h2><div class="leaders">' + [["Passing yards", "pyd"], ["Passing touchdowns", "ptd"], ["Rushing yards", "ryd"], ["Rushing touchdowns", "rtd"], ["Catches", "rec"], ["Receiving yards", "cyd"], ["Receiving touchdowns", "ctd"], ["Tackles", "tkl"], ["Sacks", "sck"], ["Interceptions", "dint"], ["Field goals", "fgm"], ["Kick return yards", "kry"], ["Punt return yards", "pry"], ["Games played", NK], ["Points", "pts"]].map(function (x) { var i = typeof x[1] === "number" ? x[1] : K[x[1]], l = Object.keys(TT).sort(function (a, b) { return TT[b][i] - TT[a][i]; }).slice(0, 5); return "<div><h3>" + x[0] + "</h3><ol>" + l.map(function (n) { return '<li><span class="who">' + face(n) + plink(n) + "</span><strong>" + fmt(TT[n][i], "h") + "</strong></li>"; }).join("") + "</ol></div>"; }).join("") + '</div><p class="soft">Regular season only.</p></section>'; el.innerHTML = h;
  }

  /* ---------- awards, picked from the ratings once a regular season is over ----------
     How far a player is above a 90 at his position, times how much he played. Quarterbacks count for more in the MVP race. */
  var AW = {};
  function awards(y) {
    if (AW[y]) return AW[y]; var c = getSeason(y); if (!c || c.games.some(function (g) { return g.hs === undefined || hidden(g); })) return null; var t = rateAll(y, false), by = {}, W = { QB: 2.2, RB: 1, WR: 1, TE: 0.9, OL: 0.6 };
    ["M", "A"].forEach(function (s) { Object.keys(t[s]).forEach(function (n) { if (t[s][n].rt) (by[n] = by[n] || []).push({ y: y, s: s }); }); });
    var l = Object.keys(by).map(function (n) { var q = rtOf(n, by[n], false), g = A.grp(n), O = 0, D = 0, w = 0; by[n].forEach(function (x) { var z = t[x.s][n].rt; O += z.O; D += z.D; w += z.n || 0; }); return { id: n, g: g, o: q.o === q.o ? (q.o - 90) * O / 1000 : 0, d: q.d === q.d ? (q.d - 90) * D / 1000 : 0, k: w >= 25 ? q.s : 0, b: by[n].reduce(function (a, x) { return addTo(a, t[x.s][n]); }, zero()) }; });
    var top = function (f, a) { return (a || l).slice().sort(function (p, q) { return f(q) - f(p) || (p.id < q.id ? -1 : 1); }); }, at = function (f, g, n) { return top(f, l.filter(function (x) { return x.g === g; })).slice(0, n).map(function (x) { return x.id; }); }, fo = function (x) { return x.o; }, fd = function (x) { return x.d; }, fk = function (x) { return x.k; };
    var stat = {}; l.forEach(function (x) { stat[x.id] = x.b; });
    return AW[y] = { mvp: top(function (x) { return x.o * (W[x.g] || 0) + 0.9 * x.d; })[0].id, opoy: top(function (x) { return x.o * (x.g === "QB" ? 1.3 : W[x.g] || 0); })[0].id, dpoy: top(fd)[0].id, off: at(fo, "QB", 1).concat(at(fo, "RB", 1), at(fo, "WR", 2), at(fo, "TE", 1), at(fo, "OL", 2)), def: at(fd, "QB", 1).concat(at(fd, "RB", 1), at(fd, "WR", 2), at(fd, "TE", 1), at(fd, "OL", 2)), kick: at(fk, "K", 1).concat(at(fk, "P", 1)), stat: stat };
  }
  function awardYears() { return seasons().map(function (c) { return c.y; }).filter(function (y) { return awards(y); }).reverse(); }
  function awLine(id, y, d) {
    var b = awards(y).stat[id], g = A.grp(id), k = function (q) { return b[K[q]]; }, num = function (x) { return String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ","); }, td = k("rtd") + k("ctd");
    var de = [num(k("tkl")) + " tackles"].concat(k("sck") ? [(k("sck") % 1 ? k("sck").toFixed(1) : k("sck")) + (k("sck") === 1 ? " sack" : " sacks")] : [], k("dint") ? [k("dint") + (k("dint") === 1 ? " interception" : " interceptions")] : []).join(", ");
    if (d || g === "OL" || !k("off")) return de; if (g === "QB" && k("att")) return num(k("pyd")) + " yards, " + k("ptd") + " TD, " + k("int") + " INT"; return num(k("ryd") + k("cyd")) + " yards, " + td + " TD" + (d === false ? "" : "");
  }
  function awardsPage() {
    var ys = awardYears(), c1 = function (id, y, d) { return '<td class="l">' + plink(id) + ' <span class="soft">' + pos(id) + "<br>" + awLine(id, y, d) + "</span></td>"; }, li = function (l) { return '<td class="l wrap">' + l.map(function (n) { return plink(n) + ' <span class="soft">' + pos(n) + "</span>"; }).join(", ") + "</td>"; };
    el.innerHTML = '<section><h2>Awards</h2><div class="scroll"><table class="t aw"><tr><th>Season</th><th class="l">Most Valuable Player</th><th class="l">Offensive Player of the Year</th><th class="l">Defensive Player of the Year</th></tr>' + ys.map(function (y) { var a = awards(y); return '<tr><td><a href="#stats/' + y + '/rating">' + y + "</a></td>" + c1(a.mvp, y) + c1(a.opoy, y) + c1(a.dpoy, y, true) + "</tr>"; }).join("") + '</table></div></section><section><h2>All-AFL teams</h2><div class="scroll"><table class="t aw"><tr><th>Season</th><th class="l">Offense</th><th class="l">Defense</th><th class="l">Kicker and punter</th></tr>' + ys.map(function (y) { var a = awards(y); return "<tr><td>" + y + "</td>" + li(a.off) + li(a.def) + li(a.kick) + "</tr>"; }).join("") + '</table></div></section><p class="soft">Picked from the regular season ratings and how much each player was on the field.' + (awards(S.y) ? "" : " This season's awards come out when the regular season ends.") + "</p>";
  }
  function awardList(id) {
    var ys = awardYears().reverse(), h = []; [["mvp", "MVP"], ["opoy", "Offensive Player of the Year"], ["dpoy", "Defensive Player of the Year"], ["off", "All-AFL Offense"], ["def", "All-AFL Defense"], ["kick", A.grp(id) === "P" ? "All-AFL Punter" : "All-AFL Kicker"]].forEach(function (z) { var l = ys.filter(function (y) { var a = awards(y)[z[0]]; return typeof a === "string" ? a === id : a.indexOf(id) >= 0; }); if (l.length) h.push((l.length > 1 ? l.length + "x " : "") + z[1] + (l.length < 4 ? " (" + l.join(", ") + ")" : "")); }); return h;
  }

  /* ---------- every transaction ---------- */
  var IR = /injured reserve/, TEAMS2 = ["49ers", OTN], KINDS = [["all", "All", function (t) { return t.type !== "inj" || IR.test(t.text); }], ["sign", "Signings", function (t) { return t.type === "sign" && !/promoted/.test(t.text); }], ["trade", "Trades", function (t) { return t.type === "trade"; }], ["cut", "Released or left", function (t) { return t.type === "cut" && !/ moved /.test(t.text) || t.type === "gone"; }], ["ps", "Practice squad", function (t) { return t.type === "ps" || t.type === "elev" || /practice squad/.test(t.text); }], ["inj", "Injuries", function (t) { return t.type === "inj" || t.type === "ir"; }], ["num", "Numbers", function (t) { return t.type === "num"; }]];
  function yearName(y) { return String(y); }
  function moveYears() { return seasons().map(function (c) { return c.y; }); }
  function movesIn(y) { return getSeason(y).txns; }
  var MV = { kind: "all", team: "", who: "" };
  function linkWho(text, who) { // names in a move link to the player
    var x = esc(text), l = (who || []).slice().sort(function (a, b) { return b.length - a.length; }).map(function (n) { return esc(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }); if (!l.length) return x;
    return x.replace(new RegExp("(^|[^A-Za-z])(" + l.join("|") + ")(?![A-Za-z])", "g"), function (m, a, n) { return a + plink(n); });
  }
  function transactions(yy) {
    var every = yy === "all", y = every ? null : +yy, all = every ? moveYears().reduce(function (a, q) { return a.concat(movesIn(q)); }, []) : movesIn(y), K1 = KINDS.filter(function (k) { return k[0] === MV.kind; })[0] || KINDS[0], ids = {}, h, mon = "", n = 0;
    all.forEach(function (t) { t.who.forEach(function (w) { ids[w] = 1; }); }); if (MV.who && !ids[MV.who]) ids[MV.who] = 1;
    var l = all.filter(function (t) { return K1[2](t) && (!MV.team || (MV.team === "rest" ? !t.tm && TEAMS2.every(function (q) { return t.text.indexOf(q) < 0; }) : t.tm === MV.team || t.text.indexOf(MV.team) >= 0)) && (!MV.who || t.who.indexOf(MV.who) >= 0); }).slice().reverse(), opt = function (v, t, on) { return '<option value="' + esc(v) + '"' + (on ? " selected" : "") + ">" + esc(t) + "</option>"; };
    h = '<div class="afl-bar"><h2>Transactions</h2><select data-act="mvy" aria-label="Season">' + opt("all", "All seasons", every) + moveYears().slice().reverse().map(function (q) { return opt(q, yearName(q), q === y); }).join("") + '</select><select data-act="mvt" aria-label="Team">' + opt("", "All teams", !MV.team) + TEAMS2.map(function (t) { return opt(t, t, t === MV.team); }).join("") + opt("rest", "Rest of the league", MV.team === "rest") + '</select><select data-act="mvp" aria-label="Player">' + opt("", "All players", !MV.who) + Object.keys(ids).sort().map(function (w) { return opt(w, w, w === MV.who); }).join("") + '</select></div><div class="afl-bar">' + KINDS.map(function (k) { return '<button data-act="mvk" data-k="' + k[0] + '" aria-pressed="' + (k === K1) + '">' + k[1] + "</button>"; }).join("") + "</div>";
    if (!l.length) { el.innerHTML = h + '<p class="soft">Nothing here' + (every ? "." : " for " + yearName(y) + ".") + "</p>"; return; }
    h += '<p class="soft">' + l.length + (l.length === 1 ? " move" : " moves") + ", newest first.</p>" + l.map(function (t) { var m = MONTH[+t.date.slice(5, 7) - 1] + " " + t.date.slice(0, 4), o = m === mon ? "" : (n++ ? "</ul></section>" : "") + '<section><h3>' + m + '</h3><ul class="news tx">'; mon = m; return o + "<li><time>" + (t.when || sd(t.date)) + "</time><span>" + (t.tm && t.text.indexOf(t.tm) < 0 ? t.tm + ": " : "") + linkWho(t.text, t.who) + "</span></li>"; }).join("") + "</ul></section>"; el.innerHTML = h;
  }
  var MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  /* ---------- player pages ---------- */
  function playerGames(id, po) { var o = []; seasons().forEach(function (c) { known(c).forEach(function (g) { if (!!g.po !== !!po) return; ["M", "A"].forEach(function (s) { if (g.box[s][id] && snaps(g.box[s][id]) > 0) o.push({ g: g, y: c.y, s: s, b: g.box[s][id] }); }); }); }); return o; }
  function tmName(x) { return x.s === "M" ? L.nick(x.g.mt, x.y) : OTN; }
  function gOpp(x) { var g = x.g, home = x.s === "M" ? mine(g) : !mine(g), o = x.s === "M" ? g.op : g.mt; return (g.neutral || home ? "vs. " : "at ") + L.nick(o, x.y); }
  function gRes(x) { var g = x.g, h = (x.s === "M") === mine(g), u = h ? g.hs : g.as, t = h ? g.as : g.hs; return wl(u, t) + " " + u + "-" + t; }
  /* order of the tables on a player's page */
  var ORD = { QB: ["passing", "rushing", "defense"], RB: ["rushing", "defense", "returns"], WR: ["receiving", "defense", "returns"], TE: ["receiving", "defense"], OL: ["defense", "rushing"], K: ["kicking", "punting", "rushing"], P: ["punting", "kicking", "passing", "rushing"] };
  Object.keys(ORD).forEach(function (g) { ORD[g].splice(1, 0, "rating"); });
  function catsFor(id, list) { var t = zero(), g = A.grp(id), skip = g === "WR" || g === "TE" ? "rushing" : "receiving"; list.forEach(function (x) { addTo(t, x.b); }); return Object.keys(T).filter(function (k) { return k !== skip && has(k, t); }).sort(function (a, b) { var o = ORD[g], x = o.indexOf(a), y = o.indexOf(b); return (x < 0 ? 9 : x) - (y < 0 ? 9 : y); }); }
  /* his team's snaps, including games he missed, for the percentages */
  function denom(id, ys, po, side) {
    var o = {}; ys.forEach(function (y) {
      var gs = known(getSeason(y)).filter(function (g) { return !!g.po === !!po; }), at = null, i, sd = gs.map(function (g) { return g.box.M[id] ? "M" : g.box.A[id] ? "A" : null; }); for (i = 0; i < sd.length; i++) if (sd[i]) { at = sd[i]; break; } o[y] = [0, 0, 0];
      gs.forEach(function (g, j) { if (sd[j]) at = sd[j]; if (!at || side && at !== side) return; var q = g.box.ts[at]; o[y][0] += q.off; o[y][1] += q.def; o[y][2] += q.st; });
    }); return o;
  }
  function gameTot(x) { var q = x.g.box.ts[x.s]; return { tot: [q.off, q.def, q.st] }; }
  function why(id, y) { var c = getSeason(y), R = c && ros(c), r = R && R[id]; return r ? (c === S.cur && !c.final ? "Has not played yet" : "Did not play") + " - " + (r.tm === "F" ? r.club ? L.nick(r.club, y) + (r.act ? "" : " practice squad") : "free agent" : (r.tm === "S" ? "49ers" : OTN) + (r.st === "P" ? " practice squad" : r.st === "IR" ? " injured reserve" : " bench")) : "Did not play"; }
  function moveText(id, t) {
    var x = t.text, m; if (t.type === "trade" || t.type === "gone") return x; if (t.type === "elev") return "Elevated from the practice squad by the " + x.split(" elevated")[0]; if (t.type === "num") return x.replace(id + " switched", "Switched"); if (t.type === "ps") return x.split(" practice squad:")[0] + " put him on the practice squad"; if (t.type === "inj") return x.replace(id + " (", "Hurt (").replace(/^Hurt \((.*?)\) is out/, "Hurt ($1), out");
    x = x.replace(/\.$/, ""); if ((m = x.split(" signed " + id + " away from ")).length === 2) return "Signed with the " + m[0] + " after leaving " + m[1]; if ((m = x.split(" signed " + id)).length === 2) return "Signed with " + (m[0] === "49ers" ? "the 49ers" : m[0] === OTN ? "the " + OTN : "the " + m[0]) + m[1]; if ((m = x.split(" signed rookie " + id)).length === 2) return "Joined the league and signed with the " + m[0]; if ((m = x.split(" released " + id)).length === 2) return "Released by the " + m[0] + m[1];
    if ((m = x.split(" promoted " + id)).length === 2) return "Promoted by the " + m[0] + m[1]; if ((m = x.split(" moved " + id)).length === 2) return "Moved by the " + m[0] + m[1]; if ((m = x.split(" put " + id)).length === 2) return "Put" + m[1] + " by the " + m[0]; if ((m = x.split(" activated " + id)).length === 2) return "Activated" + m[1] + " by the " + m[0]; return x;
  }
  function moves(id) {
    var o = []; if (P[id].first === 2012 && P[id].side !== "F") o.push(["2012", "Started with the " + (P[id].side === "S" ? "49ers" : OTN)]);
    seasons().forEach(function (c) { c.txns.forEach(function (t) { if (t.who.indexOf(id) >= 0) o.push([full8(t.date), moveText(id, t)]); }); }); return o;
  }
  var SUM = { // the box at the top
    QB: [["passing", "QBrec"], ["passing", "Cmp%"], ["passing", "Yds"], ["passing", "Y/A"], ["passing", "TD"], ["passing", "Int"], ["passing", "Rate"], ["defense", "Comb"]], RB: [["rushing", "Att"], ["rushing", "Yds"], ["rushing", "Y/A"], ["rushing", "TD"], ["rushing", "Rec"], ["rushing", "YScm"], ["defense", "Comb"]],
    WR: [["receiving", "Rec"], ["receiving", "Yds"], ["receiving", "Y/R"], ["receiving", "TD"], ["defense", "Int"], ["defense", "Comb"]], OL: [["defense", "Comb"], ["defense", "Sk"], ["defense", "FR"]], K: [["kicking", "FGM", "Scoring"], ["kicking", "FGA", "Scoring"], ["kicking", "FG%"], ["kicking", "XPM"], ["scoring", "Pts"]], P: [["punting", "Pnt"], ["punting", "Yds"], ["punting", "Y/P"], ["punting", "Pnt20"], ["punting", "Lng"]] }; SUM.TE = SUM.WR; ["QB", "RB", "WR", "OL", "K", "P"].forEach(function (g) { SUM[g].push(["rating", "RTG+"]); });
  function col(q) { return T[q[0]].c.filter(function (c) { return c[0] === q[1] && (!q[2] || c[4] === q[2]); })[0]; }
  function jersey(num, c, t) { return '<span class="jersey" title="' + esc(t) + '" style="background:' + c[0] + ";color:" + ink(c[0]) + ";border-color:" + c[1] + '">' + num + "</span>"; }
  function player(id) {
    var p = P[id]; if (!p) { el.innerHTML = "<p>No player by that name.</p>"; return; } var q = S.ros[id], act = q && q.tm !== "F", reg = playerGames(id, false), po = playerGames(id, true), all = playerPO ? po : reg, by = {}, G = A.grp(id);
    var h = '<div class="bio pfr">' + face(id, "lg") + "<div><h2>" + esc(id) + "</h2>" + (full(id) !== id ? "<p><strong>" + esc(full(id)) + "</strong></p>" : "") + "<p><strong>Position</strong>: " + p.pos + (A.has("defOnly", id) ? " and linebacker" : "") + "</p>" + (act || q && q.cnum ? "<p><strong>Number</strong>: " + (act ? q.num || p.num : q.cnum) + "</p>" : "") + (act || !q ? "<p><strong>Team</strong>: " + esc(teamText(id)) + "</p>" : "<p><strong>Status</strong>: " + esc(teamText(id)) + "</p>") + (q && q.inj ? "<p><strong>Injury</strong>: " + esc(cap(injText(q.inj))) + "</p>" : "") + "<p><strong>First season</strong>: " + p.first + (p.last ? "</p><p><strong>Last season</strong>: " + p.last : "") + '</p><p><a href="#highs/' + encodeURIComponent(id) + '">Career highs</a></p></div><div class="jerseys">' + jerseysOf(id).map(function (z) { var t = z[0], nm = t === "S" ? "49ers" : t === "O" ? OTN : L.nick(t, z[2][z[2].length - 1]); return "<span>" + jersey(z[1], t === "S" ? cols("SF") : t === "O" ? ["#3d4a44", "#8EB897"] : cols(t), nm) + "<small>" + esc(nm) + (z[3] ? "" : "<br>practice squad") + "<br>" + spans(z[2]) + "</small></span>"; }).join("") + "</div></div>";
    var titles = seasons().filter(function (c) { return c.champ === "SF" && !allOf(c).some(hidden) && po.some(function (x) { return x.y === c.y && x.s === "M"; }); }); var won = titles.map(function (c) { return c.y + " Super Bowl Champion"; }).concat(awardList(id)); if (won.length) h += '<ul class="honors">' + won.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
    var sumOf = function (l) { var t0 = l.reduce(function (t, x) { return addTo(t, x.b); }, zero()); t0.rt = rtOf(id, l, !!(l[0] && l[0].g.po)); return t0; }, dy = denom(id, seasons().map(function (c) { return c.y; }), playerPO), add3 = function (l, D) { return l.reduce(function (t, y) { return [t[0] + D[y][0], t[1] + D[y][1], t[2] + D[y][2]]; }, [0, 0, 0]); };
    if (reg.length) {
      var C0 = SUM[G].map(col), cu = reg.filter(function (x) { return x.y === S.y; }), rows = []; if (cu.length && act) rows.push([S.y, sumOf(cu), { rec: qbRec(id, S.y, false) }]); rows.push(["Career", sumOf(reg), { rec: qbRec(id, null, false) }]);
      h += '<div class="scroll"><table class="summary"><tr><th>SUMMARY</th><th>G</th>' + C0.map(function (c) { return '<th title="' + esc(c[3]) + '">' + c[0] + "</th>"; }).join("") + "</tr>" + rows.map(function (x) { return "<tr><th>" + x[0] + "</th><td>" + x[1][NK] + "</td>" + C0.map(function (c) { return "<td>" + fmt(c[1](x[1], x[2]), c[2]) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div>";
      if (act) { var l5 = reg.concat(po).filter(function (x) { return x.y === S.y; }).sort(function (a, b) { return a.g.date < b.g.date ? 1 : -1; }).slice(0, 5); if (l5.length) h += '<section><h2 class="br-h">Last ' + (l5.length > 1 ? l5.length + " Games" : "Game") + "</h2>" + logTable(id, l5) + "</section>"; }
    }
    all.forEach(function (x) { (by[x.y] = by[x.y] || []).push(x); }); var ac = catsFor(id, all), tabs = po.length || playerPO ? '<span class="br-tabs"><button data-act="preg" aria-pressed="' + !playerPO + '">Regular Season</button><button data-act="ppost" aria-pressed="' + playerPO + '">Playoffs</button></span>' : "";
    if (!all.length) h += tabs + '<p class="soft">No ' + (playerPO ? "playoff " : "") + "games yet.</p>";
    ac.forEach(function (k, ki) {
      var C = T[k].c, end = Math.min(S.y, p.last || 9999), body = "", y, tms = []; for (y = p.first; y <= end; y++) {
        var l = by[y]; if (!l) { if (!playerPO && !ki) body += '<tr><th scope="row">' + y + '</th><td class="l dnp" colspan="' + (C.length + 4) + '">' + esc(why(id, y)) + "</td></tr>"; continue; }
        var tm = []; l.forEach(function (x) { if (tm.indexOf(x.s) < 0) tm.push(x.s); }); tm.forEach(function (z) { if (tms.indexOf(z) < 0) tms.push(z); }); var t = sumOf(l), nm = function (z) { return z === "A" ? OTN : y === 2018 && playerPO ? "LAR" : "SF"; }; if (ki && k !== "snaps" && !has(k, t) || k === "rating" && !t.rt) continue;
        var row = function (cls, lab, team, b, x, L1) { return "<tr" + (cls ? ' class="' + cls + '"' : "") + '><th scope="row">' + lab + '</th><td class="l">' + esc(team) + '</td><td class="l">' + p.pos + "</td><td>" + b[NK] + "</td><td>" + b[K.gs] + "</td>" + cells(C, b, x, L1) + "</tr>"; };
        body += row("", '<a href="#stats/' + y + "/" + k + '">' + y + "</a>" + (!playerPO && getSeason(y).champ === "SF" && tm.indexOf("M") >= 0 ? '<span class="ring" title="Won the Super Bowl">+</span>' : ""), tm.length > 1 ? "2TM" : nm(tm[0]), t, { tot: dy[y], rec: qbRec(id, y, playerPO) }, playerPO ? null : best(k, y));
        if (tm.length > 1) tm.forEach(function (n) { body += row("part", y, nm(n), sumOf(l.filter(function (x) { return x.s === n; })), { tot: denom(id, [y], playerPO, n)[y], rec: qbRec(id, y, playerPO, n) }); });
      }
      var tt = sumOf(all), yl = Object.keys(by).map(Number), fin = function (lab, b, x) { return '<tr class="career"><th scope="row">' + lab + '</th><td></td><td></td><td>' + Math.round(b[NK]) + "</td><td>" + Math.round(b[K.gs]) + "</td>" + cells(C, b, x) + "</tr>"; }, yr = function (n) { return n + (n === 1 ? " Yr" : " Yrs"); };
      var foot = fin(yr(yl.length), tt, { tot: add3(yl, dy), rec: qbRec(id, null, playerPO) }); if (!playerPO && tt[NK] >= 17 && k !== "snaps" && k !== "rating") { var av = tt.map(function (z, i) { return MAXI.indexOf(i) >= 0 ? NaN : z * 17 / tt[NK]; }); foot += fin("17 Game Avg", av, {}); }
      if (tms.length > 1) tms.forEach(function (n) { var l2 = all.filter(function (x) { return x.s === n; }), y2 = yl.filter(function (z) { return by[z].some(function (x) { return x.s === n; }); }); foot += fin((n === "M" ? "SF" : esc(OTN)) + " (" + yr(y2.length) + ")", sumOf(l2), { tot: add3(y2, denom(id, y2, playerPO, n)), rec: qbRec(id, null, playerPO, n) }); });
      h += '<section><div class="br-bar"><h2 class="br-h">' + T[k].t + "</h2>" + tabs + '</div><div class="scroll"><table class="br' + (C.length > 24 ? " wide" : "") + '">' + thead(C, [["Season", 1], ["Team", 1], ["Pos", 1], ["G", 0, "Games played"], ["GS", 0, "Games started"]]) + "<tbody>" + body + "</tbody><tfoot>" + foot + "</tfoot></table></div></section>";
    });
    if (all.length) h += '<p class="soft notes">Bold means he led the league.' + (ac.indexOf("snaps") >= 0 ? " Snap percentages are out of every snap his team played that season, including games he missed." : "") + (titles.length ? " + means his team won the Super Bowl." : "") + "</p>";
    if (all.length) h += '<section><h2 class="br-h">Game Logs</h2>' + Object.keys(by).sort().reverse().map(function (y) { return "<details><summary>" + y + (playerPO ? " playoffs" : "") + ", " + by[y].length + (by[y].length === 1 ? " game" : " games") + "</summary>" + logTable(id, by[y]) + "</details>"; }).join("") + "</section>";
    var m = moves(id); if (m.length) h += '<section><h2 class="br-h">Transactions</h2><ul class="news moves">' + m.map(function (x) { return "<li><time>" + esc(x[0]) + "</time><span>" + esc(x[1]) + "</span></li>"; }).join("") + "</ul></section>"; el.innerHTML = h;
  }
  /* game logs, with the short set of columns */
  var GL = { passing: ["Passing", ["Cmp", "Att", "Cmp%", "Yds", "TD", "Int", "Rate", "Sk"]], rushing: ["Rushing", ["Att", "Yds", "Y/A", "TD"]], receiving: ["Receiving", ["Tgt", "Rec", "Yds", "Y/R", "TD"]], defense: ["Defense", ["Int", "PD", "Sk", "Comb", "TFL"]], kicking: ["Scoring", ["XPM", "XPA", "FGM", "FGA", "Lng"]], punting: ["Punting", ["Pnt", "Yds", "Y/P", "Lng", "Pnt20"]], pr: ["Punt Returns", ["Ret", "Yds", "PRTD"]], kr: ["Kick Returns", ["Ret", "Yds", "KRTD"]] };
  function glCols(k) { var src = { rushing: RU, receiving: RE, pr: T.returns.c.slice(0, 5), kr: T.returns.c.slice(5, 10), kicking: T.kicking.c.slice(10) }[k] || T[k].c; return GL[k][1].map(function (n) { var c = src.filter(function (z) { return z[0] === n; })[0]; return [c[0], c[1], c[2], c[3], GL[k][0]]; }); }
  function logCols(id, l) {
    var t = zero(), g = A.grp(id), on = { passing: "att", rushing: "rat", receiving: "tgt", kicking: "xpa", punting: "pn", pr: "prn", kr: "krn" }; l.forEach(function (x) { addTo(t, x.b); });
    var o = { QB: ["passing", "rushing", "receiving"], RB: ["rushing", "receiving"], WR: ["receiving", "rushing"], TE: ["receiving", "rushing"], OL: [], K: ["kicking"], P: ["punting"] }[g].concat(["pr", "kr", "passing", "rushing", "receiving", "kicking", "punting"]), C = [], seenK = {};
    o.forEach(function (k) { if (!seenK[k] && (t[K[on[k]]] > 0 || k === "kicking" && t[K.fga] > 0)) C = C.concat(glCols(k)); seenK[k] = 1; }); if ("KP".indexOf(g) < 0 || t[K.tkl]) C = C.concat(glCols("defense")); return C.concat(T.snaps.c.slice(0, 6));
  }
  function logTable(id, l) {
    var C = logCols(id, l), t = l.reduce(function (z, x) { return addTo(z, x.b); }, zero()), tot = [0, 0, 0]; l.forEach(function (x) { gameTot(x).tot.forEach(function (n, i) { tot[i] += n; }); });
    return '<div class="scroll"><table class="br">' + thead(C, [["Date", 1], ["Team", 1], ["Opp", 1], ["Result", 1], ["GS", 0, "Started the game"]]) + "<tbody>" + l.map(function (x) { return '<tr><th scope="row">' + sd(x.g.date) + '</th><td class="l">' + (x.s === "M" ? L.abbr(x.g.mt, x.y) : esc(OTN)) + '</td><td class="l">' + esc(gOpp(x).replace("vs. ", "").replace("at ", "@ ")) + '</td><td class="l"><a href="#game/' + x.g.key + '">' + gRes(x) + "</a></td><td>" + (x.b[K.gs] ? "*" : "") + "</td>" + cells(C, x.b, gameTot(x)) + "</tr>"; }).join("") + '</tbody><tfoot><tr class="career"><th scope="row">Total</th><td></td><td></td><td></td><td></td>' + cells(C, t, { tot: tot }) + "</tr></tfoot></table></div>";
  }
  var HI = [["Passing yards", "pyd"], ["Completions", "cmp"], ["Passing touchdowns", "ptd"], ["Rushing yards", "ryd"], ["Carries", "rat"], ["Longest run", "rlg"], ["Rushing touchdowns", "rtd"], ["Catches", "rec"], ["Receiving yards", "cyd"], ["Longest catch", "clg"], ["Receiving touchdowns", "ctd"], ["Tackles", "tkl"], ["Sacks", "sck"], ["Interceptions", "dint"], ["Kick return yards", "kry"], ["Longest kick return", "krl"], ["Punt return yards", "pry"], ["Field goals", "fgm"], ["Longest field goal", "fgl"], ["Punts", "pn"], ["Longest punt", "pl"], ["Points", "pts"], ["Snaps", null]];
  function highs(id) {
    if (!P[id]) { el.innerHTML = "<p>No player by that name.</p>"; return; } var gs = playerGames(id, playerPO), val = function (x, k) { return k ? x.b[K[k]] : snaps(x.b); };
    var h = '<div class="bio">' + face(id, "lg") + "<div><h2>" + esc(full(id)) + ' career highs</h2><p><a href="#player/' + encodeURIComponent(id) + '">Back to stats</a></p></div></div><div class="afl-bar br-tabs"><button data-act="preg" aria-pressed="' + !playerPO + '">Regular Season</button><button data-act="ppost" aria-pressed="' + playerPO + '">Playoffs</button></div>';
    if (!gs.length) { el.innerHTML = h + '<p class="soft">No ' + (playerPO ? "playoff " : "") + "games yet.</p>"; return; }
    h += '<section><div class="scroll"><table class="br hi"><thead><tr><th class="l">Stat</th><th>High</th><th>Date</th><th class="l">Team</th><th class="l">Opponent</th><th class="l">Result</th><th>Times</th></tr></thead><tbody>' + HI.map(function (q) { var b = null, n = 0; gs.forEach(function (x) { var z = val(x, q[1]); if (!b || z > val(b, q[1])) { b = x; n = 1; } else if (z === val(b, q[1])) { b = x; n++; } }); var z = val(b, q[1]); if (!(z > 0)) return ""; return '<tr><th scope="row">' + q[0] + '</th><td><a href="#game/' + b.g.key + '"><strong>' + fmt(z, "h") + '</strong></a></td><td><a href="#game/' + b.g.key + '">' + full8(b.g.date) + '</a></td><td class="l">' + esc(tmName(b)) + '</td><td class="l">' + esc(gOpp(b)) + '</td><td class="l">' + gRes(b) + "</td><td>" + n + "</td></tr>"; }).join("") + "</tbody></table></div></section>";
    el.innerHTML = h + '<p class="soft notes">Select any number to open that game. If he reached it more than once, the link goes to the latest game.</p>';
  }

  /* ---------- a game ---------- */
  function ord(n) { return ["1st", "2nd", "3rd", "4th"][n - 1]; }
  function qn(q) { return q > 4 ? (q > 5 ? q - 4 : "") + "OT" : ord(q); }
  function ctx(x) { // everything the two game pages share
    var g = x.g, y = x.y, nm = { M: L.nick(g.mt, y), A: L.nick(g.op, y) }, ab = { M: L.abbr(g.mt, y), A: L.abbr(g.op, y) }, cc = { M: cols(g.mt), A: oppCols(g.op, g.mt) }, O = { M: "A", A: "M" };
    var spot = function (s) { return s.pos === 50 ? "50" : s.pos < 50 ? ab[s.t] + " " + s.pos : ab[O[s.t]] + " " + (100 - s.pos); }, f = function (n) { return n || "Someone"; };
    return { g: g, y: y, nm: nm, ab: ab, cc: cc, L: mine(g) ? "A" : "M", R: mine(g) ? "M" : "A", spot: spot, words: function (e) { return AFLReplay.words(e, f, spot, function (s) { return "the " + nm[s]; }).replace(/^./, function (z) { return z.toUpperCase(); }); }, down: function (s) { return ord(s.dn) + " and " + (s.pos + s.dist >= 100 ? "goal" : s.dist) + " at " + spot(s); } };
  }
  function crew(g) { var c = AFL_STAFF.coaches, m = [pic(c.M[1], "xs") + esc(c.M[0]), pic(c.A[1], "xs") + esc(c.A[0])]; if (mine(g)) m.reverse(); return '<div class="crew"><span>Coaches: ' + m.join(" ") + "</span><span>" + pic(AFL_STAFF.announcer[1], "xs") + "On the call: " + esc(AFL_STAFF.announcer[0]) + "</span><span>" + refs(g).map(function (a) { return pic(a[1], "xs", a[0]); }).join("") + "Referees: " + esc(refs(g).map(function (a) { return a[0]; }).join(", ")) + "</span></div>"; }
  function refs(g) { var r = A.rng("refs|" + g.key), l = AFL_STAFF.refs.slice(), o = []; while (o.length < 3 && l.length) o.push(l.splice(Math.floor(r() * l.length), 1)[0]); return o; }
  function sky(g) { var w = g.wx; return !w ? "" : w.dome ? ", indoors" : w.snow ? ", snow" : w.rain ? ", rain" : w.wind ? ", windy" : ""; }
  function lines(X, q, n) { var h = "<tr><th></th>", i; for (i = 1; i <= Math.max(4, n); i++) h += "<th>" + (i > 4 ? (i > 5 ? i - 4 : "") + "OT" : i) + "</th>"; h += "<th>T</th></tr>"; [X.L, X.R].forEach(function (s) { var k = s === "M" ? 0 : 1, t = 0; h += "<tr><td>" + esc(X.nm[s]) + "</td>"; for (i = 0; i < Math.max(4, n); i++) { h += "<td>" + (i < n && q[i] ? q[i][k] : "") + "</td>"; if (i < n && q[i]) t += q[i][k]; } h += "<td>" + t + "</td></tr>"; }); return h; }
  function pick2(src, names, grp) { return names.map(function (n) { var c = src.filter(function (z) { return z[0] === n; })[0]; return [c[0], c[1], c[2], c[3], grp]; }); }
  var BX = [ // the same tables as a Pro Football Reference box score
    ["Passing, Rushing, & Receiving", ["att", "sk", "rat", "tgt", "fum"], pick2(T.passing.c, ["Cmp", "Att", "Yds", "TD", "Int", "Sk"], "Passing").concat([["Lng", v("plg"), 0, "Longest pass", "Passing"], ["Rate", rtg, 1, "Passer rating", "Passing"]], pick2(RU, ["Att", "Yds", "TD", "Lng"], "Rushing"), pick2(RE, ["Tgt", "Rec", "Yds", "TD", "Lng"], "Receiving"), [["Fmb", v("fum"), 0, "Fumbles", "Fumbles"], ["FL", v("lost"), 0, "Fumbles lost", "Fumbles"]]), function (b) { return 1000 * b[K.att] + 100 * b[K.rat] + b[K.tgt] + b[K.cyd] / 100; }],
    ["Defense", ["tkl", "sck", "dint", "pd", "fr", "ff"], pick2(T.defense.c, ["Int", "Yds", "IntTD", "Lng", "PD"], "Def Interceptions").concat(pick2(T.defense.c, ["Sk", "Comb", "TFL"], "Tackles"), [["FR", v("fr"), 0, "Fumbles recovered", "Fumbles"], ["TD", v("frt"), 0, "Fumbles returned for touchdowns", "Fumbles"], ["FF", v("ff"), 0, "Forced fumbles", "Fumbles"]]), v("tkl")],
    ["Kick & Punt Returns", ["krn", "prn"], pick2(T.returns.c.slice(5, 10), ["Ret", "Yds", "Y/Ret", "KRTD", "Lng"], "Kick Returns").concat(pick2(T.returns.c.slice(0, 5), ["Ret", "Yds", "Y/Ret", "PRTD", "Lng"], "Punt Returns")), v("kry")],
    ["Kicking & Punting", ["xpa", "fga", "pn"], pick2(T.kicking.c.slice(10), ["XPM", "XPA", "FGM", "FGA"], "Scoring").concat([["Pts", function (b) { return 3 * b[K.fgm] + b[K.xpm]; }, 0, "Points kicking", "Scoring"]], pick2(T.punting.c, ["Pnt", "Yds", "Y/P", "Lng"], "Punting")), v("fgm")],
    ["Snap Counts", ["off", "def", "stn"], T.snaps.c, snaps]
  ];
  function boxTable(X, B, d, ss) { // ss: which teams, one after the other
    var body = ss.map(function (s) { var b = B[s], q = B.ts[s], l = Object.keys(b).filter(function (n) { return d[1].some(function (k) { return b[n][K[k]] > 0; }); }).sort(function (x, y) { return d[3](b[y]) - d[3](b[x]) || snaps(b[y]) - snaps(b[x]); }); return l.map(function (n) { return '<tr><th scope="row">' + plink(n) + '</th><td class="l">' + X.ab[s] + '</td><td class="l">' + pos(n) + "</td>" + cells(d[2], b[n], { tot: [q.off, q.def, q.st] }) + "</tr>"; }).join(""); }).filter(Boolean).join('<tr class="gap"><td colspan="' + (d[2].length + 3) + '"></td></tr>'); if (!body) return "";
    return '<section><h2 class="br-h">' + d[0] + (d[0] === "Snap Counts" ? ", " + esc(X.nm[ss[0]]) : "") + '</h2><div class="scroll"><table class="br">' + thead(d[2], [["Player", 1], ["Tm", 1], ["Pos", 1]]) + "<tbody>" + body + "</tbody></table></div></section>";
  }
  function boxTables(X, B, s) { return BX.map(function (d) { return boxTable(X, B, d, [s]); }).join(""); }
  function starters(X, B, s) { var o = Object.keys(B[s]).filter(function (n) { return B[s][n][K.gs]; }).sort(function (a, b) { return PO.indexOf(pos(a)) - PO.indexOf(pos(b)); }); return '<section><h2 class="br-h">' + esc(X.nm[s]) + ' Starters</h2><div class="scroll"><table class="br"><thead><tr><th class="l">Player</th><th class="l">Pos</th></tr></thead><tbody>' + o.map(function (n) { return '<tr><th scope="row"><span class="who">' + face(n) + plink(n) + '</span></th><td class="l">' + pos(n) + "</td></tr>"; }).join("") + "</tbody></table></div></section>"; }
  function plays(X, E) { // every play in one table
    var sc = { M: 0, A: 0 }, q = 0; return '<div class="scroll"><table class="br pbp"><thead><tr><th>Qtr</th><th>Time</th><th>Down</th><th>ToGo</th><th class="l">Location</th><th class="l">Detail</th><th>' + X.ab[X.L] + "</th><th>" + X.ab[X.R] + "</th></tr></thead><tbody>" + E.map(function (st) {
      var e = st.e, k = st.k, sp = k === "half" || k === "endq" || k === "final"; if (e.sc) sc = e.sc; var t = st.list.map(function (z) { return X.words(z); }).join(", ") + (k === "sub" || k === "start" || k === "drive" ? "." : ""); q = e.q;
      if (sp) return '<tr class="career"><td></td><td></td><td></td><td></td><td></td><td class="l">' + esc(t) + "</td><td>" + sc[X.L] + "</td><td>" + sc[X.R] + "</td></tr>";
      return "<tr" + (e.sc ? ' class="scored"' : k === "sub" || k === "drive" || k === "start" ? ' class="part"' : "") + "><td>" + (q > 4 ? "OT" : q) + "</td><td>" + mmss(e.c) + "</td><td>" + (e.at ? e.at.dn : "") + "</td><td>" + (e.at ? e.at.dist : "") + '</td><td class="l">' + (e.at ? X.spot(Object.assign({ t: e.t }, e.at)) : "") + '</td><td class="l">' + (k === "sub" ? X.ab[st.t] + ": " : "") + esc(t) + "</td><td>" + sc[X.L] + "</td><td>" + sc[X.R] + "</td></tr>";
    }).join("") + "</tbody></table></div>";
  }
  function sumK(b, k) { return Object.keys(b).reduce(function (t, n) { return t + b[n][K[k]]; }, 0); }
  function compare(X, B) {
    var t = B.ts, r = function (lab, f) { return "<tr><td>" + f("L") + "</td><td>" + lab + "</td><td>" + f("R") + "</td></tr>"; }, s = function (z) { return X[z]; }, sk = function (q) { return sumK(B[q], "k0"); };
    return '<table class="vs"><tr><th>' + esc(X.nm[X.L]) + "</th><th></th><th>" + esc(X.nm[X.R]) + "</th></tr>" + r("First downs", function (z) { return t[s(z)].fd; }) + r("Total yards", function (z) { return t[s(z)].yds; }) + r("Plays", function (z) { return t[s(z)].pl; }) + r("Passing yards", function (z) { return sumK(B[s(z)], "pyd"); }) + r("Rushing yards", function (z) { return sumK(B[s(z)], "ryd"); }) + r("3rd downs", function (z) { return t[s(z)].td3 + " of " + t[s(z)].at3; }) + r("Turnovers", function (z) { return t[s(z)].to; }) + r("Penalties", function (z) { return sumK(B[s(z)], "pen") + " for " + sumK(B[s(z)], "peny"); }) + r("Time of possession", function (z) { return mmss(t[s(z)].top); }) + "</table>";
  }
  function scorer(e) { return e.td ? e.k === "c" ? e.r : e.k === "r" ? e.p : e.k === "x" ? e.d : e.r : e.k === "fg" && e.good ? e.p : null; }
  function steps(E) { // several changes at once read better as one line
    var o = []; E.forEach(function (e) { var l = o[o.length - 1]; if (e.k === "sub" && l && l.k === "sub" && l.t === e.t) { l.list.push(e); return; } o.push(e.k === "sub" ? { k: "sub", t: e.t, list: [e], e: e } : { k: e.k, t: e.t, list: [e], e: e }); }); return o;
  }
  function li(X, st, sc) {
    var e = st.e, k = st.k, t = e.t, R = refs(X.g); if (k === "half" || k === "endq" || k === "final") return '<li class="q">' + X.words(e) + ": " + esc(X.nm[X.L]) + " " + sc[X.L] + ", " + esc(X.nm[X.R]) + " " + sc[X.R] + "</li>";
    var txt = k === "sub" ? st.list.map(function (z) { return X.words(z); }).join(", ") + "." : X.words(e) + (k === "start" || k === "drive" ? "." : ""), who = scorer(e), cls = e.sc ? "score" : k === "sub" || k === "start" ? "sub" : k === "drive" ? "drive" : k === "hurt" || k === "eject" ? k : k === "x" || k === "fumble" && e.lost ? "turn" : k;
    var own = k === "drive" || k === "start" ? txt.replace(/^The \S+ (drive|lineup)/, function (m, z) { return z.replace(/^./, function (q) { return q.toUpperCase(); }); }) : txt; if (k === "drive" || k === "start") own = own.replace(new RegExp("^The " + X.nm[t] + " "), "").replace(/^./, function (q) { return q.toUpperCase(); });
    return '<li class="' + cls + '" style="border-left-color:' + (t ? X.cc[t][0] : "transparent") + '"><time>' + mmss(e.c) + "</time><span" + (who ? ' class="who">' + face(who) + "<span>" : ">") + (t ? tag(X.nm[t], X.cc[t]) : "") + (e.at ? '<span class="soft">' + X.down(Object.assign({ t: t }, e.at)) + ".</span> " : "") + esc(own) + (k === "flag" && !X.g.nr ? ' <span class="soft">Called by ' + esc(R[(e.c + e.q) % R.length][0]) + ".</span>" : "") + (who ? "</span>" : "") + '</span><span class="s">' + (e.sc ? e.sc[X.L] + "-" + e.sc[X.R] : "") + "</span></li>";
  }
  function boardTop(X, mid) { var g = X.g; return '<div class="board"><p class="soft">' + ld(g.date) + ", " + wk(g) + sky(g) + '</p><div class="board-row">' + side(g.a, "", X.y) + '<div class="mid">' + mid + "</div>" + side(g.h, "", X.y) + "</div>"; }
  function gamePage(key) {
    var x = byKey(key); if (!x) { el.innerHTML = "<p>That game has not been played yet.</p>"; return; } if (hidden(x.g)) { watch(key, false); return; } var X = ctx(x), g = x.g, B = g.box, E = steps(L.events(g)), sc = { M: 0, A: 0 }, sum = [], dr = null;
    E.forEach(function (s) { if (s.e.sc) { sc = s.e.sc; } if (s.k === "xp" || s.k === "two") { if (sum.length) sum[sum.length - 1][2] += " " + X.words(s.e); if (s.e.sc && sum.length) sum[sum.length - 1][3] = s.e.sc; } else if (s.e.sc) sum.push([s.e, s.e.t, X.words(s.e), s.e.sc]); });
    var ks = dogs(x.c).filter(function (z) { return z.done && !hidden(z); }), at = ks.indexOf(g), go = function (z, t) { return z ? '<a href="#game/' + z.key + '">' + t + "</a>" : ""; }, pts = function (s) { var e = s[0]; return e.k === "fg" && e.good && !e.td || e.k === "c" || e.k === "r" && !e.sf ? e.t : e.k === "fumble" && !e.lost ? e.t : e.t === "M" ? "A" : "M"; };
    el.innerHTML = boardTop(X, '<div class="sc">' + g.as + " - " + g.hs + '</div><div class="clock">Final' + (g.ot ? ", " + (g.ot > 1 ? g.ot : "") + "OT" : "") + "</div>") + '<div class="scroll"><table class="lines">' + lines(X, B.q, B.q.length) + '</table></div><div class="foot"><a class="btn go" href="#game/' + key + '/watch">Watch the game</a></div></div>' + crew(g) +
      '<div class="afl-half"><section><h2>Scoring</h2><div class="scroll"><table class="t"><tr><th>Time</th><th class="l">Play</th><th>Score</th></tr>' + sum.map(function (s) { return "<tr><td>" + qn(s[0].q) + " " + mmss(s[0].c) + '</td><td class="l wrap">' + tag(X.nm[pts(s)], X.cc[pts(s)]) + esc(s[2]) + "</td><td>" + s[3][X.L] + "-" + s[3][X.R] + "</td></tr>"; }).join("") + "</table></div></section><section><h2>Team stats</h2>" + compare(X, B) + "</section></div>" +
      BX.slice(0, 4).map(function (d) { return boxTable(X, B, d, [X.L, X.R]); }).join("") + '<div class="afl-half">' + starters(X, B, X.L) + starters(X, B, X.R) + '</div><div class="afl-half">' + boxTable(X, B, BX[4], [X.L]) + boxTable(X, B, BX[4], [X.R]) + '</div><section><details><summary>Full Play-By-Play Table</summary>' + plays(X, E) + "</details></section>" + '<p class="soft">' + [go(ks[at - 1], "Previous game"), go(ks[at + 1], "Next game")].filter(Boolean).join(" | ") + "</p>";
  }
  function watch(key, auto) {
    var x = byKey(key); if (!x) { el.innerHTML = "<p>That game has not been played yet.</p>"; return; } var X = ctx(x), g = x.g, ST = steps(L.events(g)), N = ST.length, i = 0, playing = false, speed = 1, timer = null, live = hidden(g), view = "M", sc, st, on, E = [], $ = function (z) { return document.getElementById(z); };
    function reset() { i = 0; E = []; sc = { M: 0, A: 0 }; st = null; on = { M: [], A: [] }; }
    function apply(s) { s.list.forEach(function (e) { E.push(e); if (e.sc) sc = e.sc; if (e.k === "start") on[e.t] = e.on.slice(); if (e.k === "sub") { var z = on[e.t].indexOf(e.o); if (z >= 0) on[e.t][z] = e.i; else on[e.t].push(e.i); } if (e.n) st = e.n; else if (e.td || e.k === "half" || e.k === "fg" && e.good || e.sf || e.k === "final") st = null; }); }
    function goTo(n) { if (n < i) reset(); while (i < n) apply(ST[i++]); }
    el.innerHTML = boardTop(X, '<div class="sc" id="g-sc"></div><div class="clock" id="g-ck"></div><div class="down" id="g-dn"></div>') + '<div class="scroll"><table class="lines" id="g-ln"></table></div><div class="foot" id="g-ctl"></div></div><section><svg class="field" id="g-fl" role="img" aria-label="Where the ball is"></svg></section>' + crew(g) + '<div class="afl-half afl-game"><section><h2>Play-by-play</h2><ul class="feed" id="g-fd"></ul></section><section><div class="afl-bar" id="g-tb"></div><h3>On the field</h3><ul class="onf" id="g-on"></ul><div id="g-bx"></div></section></div>';
    function controls() { $("g-ctl").innerHTML = i >= N && !playing ? '<button class="go" data-g="again">Watch from kickoff</button><a class="btn" href="#game/' + key + '">Box score</a>' : '<button class="go" data-g="play">' + (playing ? "Pause" : i ? "Resume" : "Start") + "</button>" + [1, 3, 10].map(function (z) { return '<button data-g="sp" data-v="' + z + '" aria-pressed="' + (z === speed) + '">' + z + "x</button>"; }).join("") + '<button data-g="drive">Next drive</button><button data-g="quarter">Next quarter</button><button data-g="end">Final</button>'; }
    function tabs() { $("g-tb").innerHTML = "<h2>Box score</h2>" + [X.L, X.R].map(function (s) { return '<button data-g="tab" data-v="' + s + '" aria-pressed="' + (view === s) + '">' + dot(s === "M" ? g.mt : g.op) + esc(X.nm[s]) + "</button>"; }).join(""); }
    function field() {
      var s = $("g-fl"), w = s.clientWidth || 800, h = s.clientHeight || 118, ez = Math.max(34, w * 0.075), X0 = function (p) { return ez + p / 100 * (w - 2 * ez); }, o = '<rect width="' + w + '" height="' + h + '" rx="6" fill="#2e6b41"/>', k, abs = st ? (st.t === X.L ? st.pos : 100 - st.pos) : null, dir = st ? (st.t === X.L ? 1 : -1) : 0; s.setAttribute("viewBox", "0 0 " + w + " " + h);
      [[X.L, 0], [X.R, w - ez]].forEach(function (z) { var c = X.cc[z[0]]; o += '<rect x="' + z[1] + '" width="' + ez + '" height="' + h + '" rx="6" fill="' + c[0] + '"/><text x="' + (z[1] + ez / 2) + '" y="' + h / 2 + '" text-anchor="middle" dominant-baseline="central" transform="rotate(' + (z[1] ? 90 : -90) + " " + (z[1] + ez / 2) + " " + h / 2 + ')" style="fill:' + ink(c[0]) + '">' + esc(X.nm[z[0]]) + "</text>"; });
      for (k = 0; k <= 100; k += 10) { o += '<line x1="' + X0(k) + '" x2="' + X0(k) + '" y1="0" y2="' + h + '" stroke="#fff" stroke-opacity=".45"/>'; if (k && k < 100) o += '<text x="' + X0(k) + '" y="' + (h - 8) + '" text-anchor="middle">' + (k > 50 ? 100 - k : k) + "</text>"; }
      if (st) { var fd = abs + dir * st.dist, bx = X0(abs), cy = h / 2 - 6; if (st.pos + st.dist < 100) o += '<line x1="' + X0(fd) + '" x2="' + X0(fd) + '" y1="0" y2="' + h + '" stroke="#ffd84a" stroke-width="3"/>'; o += '<line x1="' + bx + '" x2="' + bx + '" y1="0" y2="' + h + '" stroke="#9cc9ff" stroke-width="3"/><ellipse cx="' + bx + '" cy="' + cy + '" rx="11" ry="7" fill="#7a3f1d" stroke="#fff" stroke-width="2"/><path d="M' + (bx + dir * 17) + " " + (cy - 6) + "l" + dir * 9 + " 6l" + -dir * 9 + ' 6z" fill="#fff"/>'; } s.innerHTML = o;
    }
    function draw(all) {
      var s = i ? ST[i - 1] : null, e = s && s.e, B = A.box(E), end = i >= N; $("g-sc").textContent = sc[X.L] + " - " + sc[X.R]; $("g-ck").textContent = end ? "Final" + (g.ot ? ", " + (g.ot > 1 ? g.ot : "") + "OT" : "") : e ? qn(e.q) + " " + mmss(e.c) : "Kickoff"; $("g-dn").textContent = st && !end ? X.nm[st.t] + ", " + X.down(st) : ""; $("g-ln").innerHTML = lines(X, B.q, e ? e.q : 1);
      field(); boxes(B); var f = $("g-fd"); if (all) { var z = { M: 0, A: 0 }; f.innerHTML = ST.slice(0, i).map(function (q) { if (q.e.sc) z = q.e.sc; return li(X, q, z); }).reverse().join(""); } else f.insertAdjacentHTML("afterbegin", li(X, s, sc)); if (end && live) { live = false; markSeen(key); }
    }
    function boxes(B) { B = B || A.box(E); $("g-on").innerHTML = i < N ? on[view].map(function (n) { return n ? "<li>" + face(n) + plink(n) + "</li>" : ""; }).join("") : '<li class="soft">The game is over.</li>'; $("g-bx").innerHTML = boxTables(X, B, view) || '<p class="soft">Nothing yet.</p>'; }
    function tick() { if (i >= N) { playing = false; controls(); return; } goTo(i + 1); draw(false); if (i >= N) { playing = false; controls(); return; } var s = ST[i - 1], k = s.k, w = s.e.sc ? 2300 : k === "sub" ? 750 : k === "start" ? 1200 : k === "half" || k === "endq" ? 1900 : k === "drive" ? 1200 : k === "x" || k === "fumble" || k === "hurt" || k === "eject" ? 2200 : 1600; timer = setTimeout(tick, w / speed); }
    function play(z) { playing = z; clearTimeout(timer); if (z) tick(); controls(); }
    stop = function () { clearTimeout(timer); window.removeEventListener("resize", field); }; window.addEventListener("resize", field);
    el.onclick = function (ev) {
      var b = ev.target.closest("[data-g]"); if (!b) return; var a = b.dataset.g, n = i; if (a === "play") play(!playing); if (a === "sp") { speed = +b.dataset.v; controls(); if (playing) { clearTimeout(timer); timer = setTimeout(tick, 300 / speed); } } if (a === "again") { reset(); draw(true); play(true); } if (a === "end") { play(false); goTo(N); draw(true); controls(); }
      if (a === "quarter" || a === "drive") { while (n < N && !(ST[n].k === "endq" || ST[n].k === "half" || ST[n].k === "final" || a === "drive" && ST[n].k === "drive")) n++; goTo(Math.min(N, n + 1)); draw(true); controls(); } if (a === "tab") { view = b.dataset.v; tabs(); boxes(); }
    };
    reset(); tabs(); if (!auto && !live) goTo(N); draw(true); controls(); if (auto) play(true);
  }

  /* ---------- moving between pages ---------- */
  function route() {
    if (stop) { stop(); stop = null; } el.onclick = null; var h = decodeURIComponent(where || "today").split("/"), p = h[0]; if (p !== "today") scoreDay = null; var y = +h[1] || S.y; if (!getSeason(y)) y = S.y; if ((p === "stats" || p === "standings" || p === "playoffs") && !h[1] && !played(y) && y > 2012) y--;
    nav.innerHTML = PAGES.map(function (x) { return '<a href="#' + x[0] + '"' + (x[0] === p ? ' aria-current="page"' : "") + ">" + x[1] + "</a>"; }).join("");
    if (p === "stats") { if (T[h[2]]) statMode = h[2]; statsPage(y); } else if (p === "scores") scoresPage(y, h[2]); else if (p === "schedule") schedulePage(y); else if (p === "standings") standings(y); else if (p === "playoffs") playoffs(y); else if (p === "rosters") rosters(y); else if (p === "players") playersPage(); else if (p === "transactions") transactions(h[1] === "all" ? "all" : y); else if (p === "awards") awardsPage(); else if (p === "history") history(); else if (p === "player") player(h[1]); else if (p === "highs") highs(h[1]); else if (p === "game") { if (h[2] === "watch") watch(h[1], true); else gamePage(h[1]); } else today();
  }
  function open(h) { where = h; try { window.history.pushState(null, "", "#" + h.split("/").map(function (x) { return encodeURIComponent(decodeURIComponent(x)); }).join("/")); } catch (e) { try { location.hash = h; } catch (e2) { /* preview window */ } } route(); window.scrollTo(0, 0); }
  function back(ev) { var h = location.hash.slice(1); if (ev && h === where) return; where = h; route(); }
  document.addEventListener("click", function (e) { var a = e.target.closest('a[href^="#"]'); if (!a || !S || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(a.getAttribute("href").slice(1)); });
  el.addEventListener("change", function (e) { var d = e.target.dataset; if (d.act === "mvy") open("transactions/" + e.target.value); else if (d.act === "mvt" || d.act === "mvp") { MV[d.act === "mvt" ? "team" : "who"] = e.target.value; route(); } else if (d.act === "steam") open("scores/" + d.y + (e.target.value ? "/" + e.target.value : "")); else if (d.act === "wk") open("scores/" + d.y + "/" + e.target.value); else if (d.go) open(d.go + "/" + e.target.value + (d.go === "stats" ? "/" + statMode : "")); });
  el.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act],[data-sort]"); if (!b) return; var a = b.dataset.act; if (b.dataset.sort) sortBy = +b.dataset.sort; if (a === "week") { open("scores/" + b.dataset.to); return; } if (a === "day") { scoreDay = b.dataset.to; var sy = window.scrollY; route(); window.scrollTo(0, sy); return; } if (a === "mode") { sortBy = null; open("stats/" + (+where.split("/")[1] || S.y) + "/" + b.dataset.m); return; }
    if (a === "mvk") MV.kind = b.dataset.k; if (a === "po") statPO = !statPO; if (a === "preg") playerPO = false; if (a === "ppost") playerPO = true; if (a === "reveal") markSeen(b.dataset.k); route();
  });
  window.addEventListener("popstate", back); window.addEventListener("hashchange", back);
  setTimeout(function () { S = L.build(todayStr()); S.y = S.cur.y; window.AFLState = S; back(); }, 30);
  setInterval(function () { if (S && todayStr() !== S.today && !/watch$/.test(where)) location.reload(); }, 60000); // a new day
})();
