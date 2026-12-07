"""
Triple-A data from the MLB Stats API: yesterday's games, box scores, standings,
today's and tomorrow's schedules, and league leaders.

Same API and same shapes as the MLB Chronicle's modules (mlb_yesterday, mlb_standings,
mlb_schedule, mlb_leaders) - the differences are sportId=11, the IL/PCL leagues, the
East/West divisions, and asking for Triple-A stats (sportId=11) when looking up a player.
"""

import json
import time
import unicodedata
import urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

import aaa_teams as T

API = "https://statsapi.mlb.com/api/v1"
PACIFIC = ZoneInfo("America/Los_Angeles")


def normalize_name(name):
    """Strip accents (same as mlb_boxscore.normalize_name)."""
    return "".join(c for c in unicodedata.normalize("NFD", name or "") if unicodedata.category(c) != "Mn")


def fetch_json(url, timeout=20, tries=3):
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=timeout) as resp:
                return json.loads(resp.read().decode())
        except Exception:
            if attempt == tries - 1:
                raise
            time.sleep(2 * (attempt + 1))


# ── Yesterday's games ─────────────────────────────────────────────────────────

def fetch_schedule(target_date):
    """Finished and postponed Triple-A games on target_date (same shape as mlb_yesterday.fetch_schedule)."""
    data = fetch_json(f"{API}/schedule?sportId={T.SPORT_ID}&date={target_date:%Y-%m-%d}&hydrate=team")
    games = []
    for day in data.get("dates", []):
        for g in day.get("games", []):
            if g.get("gameType", "R") not in ("R", "F", "D", "L", "W", "P"):   # skip exhibitions
                continue
            state = g.get("status", {}).get("abstractGameState", "")
            detailed = g.get("status", {}).get("detailedState", "")
            away_full = g["teams"]["away"]["team"]["name"]
            home_full = g["teams"]["home"]["team"]["name"]
            entry = {
                "game_pk":     g["gamePk"],
                "away_city":   T.city(away_full),
                "home_city":   T.city(home_full),
                "game_number": g.get("gameNumber", 1),
            }
            if any(w in detailed for w in ("Postponed", "Suspended", "Cancelled")):
                games.append({**entry, "status": "Postponed"})
            elif state == "Final":
                games.append({**entry, "status": "Final"})
    # a game postponed and made up the same day shows up twice - keep the played one
    finals = {(g["away_city"], g["home_city"], g["game_number"]) for g in games if g["status"] == "Final"}
    return [g for g in games if g["status"] == "Final"
            or (g["away_city"], g["home_city"], g["game_number"]) not in finals]


def fetch_boxscore(game_pk):
    return fetch_json(f"{API}/game/{game_pk}/boxscore")


def fetch_linescore(game_pk):
    return fetch_json(f"{API}/game/{game_pk}/linescore")


# ── Standings ─────────────────────────────────────────────────────────────────

def _gb(gb):
    if gb in ("-", None, ""):
        return "—"
    try:
        f = float(gb)
    except (TypeError, ValueError):
        return gb
    whole, half = int(f), f - int(f)
    if half == 0.5:
        return f"{whole}½" if whole else "½"
    return str(whole)


def fetch_standings(season, as_of=None):
    """
    {"IL":  [{"id": .., "name": "West", "teams": [...]}, {"name": "East", ...}],
     "PCL": [...]}
    Divisions come back from the API, so a realignment needs no code change.
    as_of (a date) gives the standings after that day's games.
    """
    url = (f"{API}/standings?leagueId={','.join(str(i) for i in T.LEAGUES)}&season={season}"
           f"&standingsTypes=regularSeason"
           f"&hydrate=team,league,division,record(splits(team,division))")
    if as_of:
        url += f"&date={as_of:%Y-%m-%d}"
    data = fetch_json(url)

    out = {lg: [] for lg in T.LEAGUES.values()}
    for rec in data.get("records", []):
        lg = T.LEAGUES.get(rec.get("league", {}).get("id"))
        if not lg:
            continue
        div = rec.get("division") or {}
        dname = div.get("nameShort") or div.get("name") or ""
        label = next((w for w in ("West", "Central", "East", "North", "South") if w in dname), dname or T.LEAGUE_NAMES[lg])

        teams = []
        for t in rec.get("teamRecords", []):
            splits = t.get("records", {}).get("splitRecords", [])

            def split(kind):
                s = next((x for x in splits if x.get("type") == kind), None)
                return f"{s['wins']}-{s['losses']}" if s else "-"

            code = (t.get("streak") or {}).get("streakCode", "")
            streak = f"{'Won' if code.startswith('W') else 'Lost'} {code[1:]}" if code else "-"
            lr = t.get("leagueRecord", {})
            teams.append({
                "name":   T.city(t["team"]["name"]),
                "wins":   lr.get("wins", t.get("wins", 0)),
                "losses": lr.get("losses", t.get("losses", 0)),
                "pct":    lr.get("pct", ".000"),
                "gb":     _gb(t.get("gamesBack")),
                "streak": streak,
                "l10":    split("lastTen"),
                "home":   split("home"),
                "away":   split("away"),
            })
        out[lg].append({"id": div.get("id"), "name": label, "teams": teams})

    order = {"West": 0, "Central": 1, "East": 2}
    for lg in out:
        out[lg].sort(key=lambda d: order.get(d["name"], 9))
    return out


# ── Schedules (today, tomorrow) ───────────────────────────────────────────────

def last_name(full_name):
    if not full_name or full_name == "TBD":
        return "TBD"
    parts = normalize_name(full_name).split()
    if len(parts) > 1 and parts[-1].lower().rstrip(".") in {"jr", "sr", "ii", "iii", "iv"}:
        return parts[-2]
    return parts[-1] if parts else "TBD"


def fmt_time(utc_str):
    """'2027-04-06T23:05:00Z' -> '4:05 p.m.' (Pacific time, like the MLB page)."""
    dt = datetime.fromisoformat(utc_str.replace("Z", "+00:00")).astimezone(PACIFIC)
    hour = dt.hour % 12 or 12
    ampm = "a.m." if dt.hour < 12 else "p.m."
    return f"{hour} {ampm}" if dt.minute == 0 else f"{hour}:{dt.minute:02d} {ampm}"


_record_cache = {}


def fetch_pitcher_record(person_id, season):
    """Triple-A W-L this season ('0-0' if none yet)."""
    if person_id in _record_cache:
        return _record_cache[person_id]
    rec = "0-0"
    try:
        data = fetch_json(f"{API}/people/{person_id}?hydrate=stats(group=pitching,type=season,"
                          f"season={season},sportId={T.SPORT_ID})", timeout=8, tries=2)
        for group in data.get("people", [{}])[0].get("stats", []):
            splits = group.get("splits", [])
            if splits:
                s = splits[0].get("stat", {})
                rec = f"{s.get('wins', 0)}-{s.get('losses', 0)}"
                break
    except Exception:
        pass
    _record_cache[person_id] = rec
    return rec


def fetch_day(target_date):
    data = fetch_json(f"{API}/schedule?sportId={T.SPORT_ID}&date={target_date:%Y-%m-%d}"
                      f"&hydrate=probablePitcher,team")
    games = []
    for day in data.get("dates", []):
        for g in day.get("games", []):
            if g.get("gameType", "R") not in ("R", "F", "D", "L", "W", "P"):
                continue
            row = {"time": fmt_time(g["gameDate"]), "game_date": g["gameDate"], "game_pk": g["gamePk"]}
            for side in ("away", "home"):
                t = g["teams"][side]
                prob = t.get("probablePitcher") or {}
                name = last_name(prob.get("fullName", "TBD"))
                if prob.get("id"):
                    name += f" {fetch_pitcher_record(prob['id'], target_date.year)}"
                row[side] = T.city(t["team"]["name"])
                row[f"{side}_pitcher"] = name
            games.append(row)
    games.sort(key=lambda g: g["game_date"])
    return games


def fetch_schedule_two_days(today):
    tomorrow = today + timedelta(days=1)
    return {
        "today":    {"label": f"{today:%A}'s Games",    "games": fetch_day(today)},
        "tomorrow": {"label": f"{tomorrow:%A}'s Games", "games": fetch_day(tomorrow)},
    }


# ── Leaders ───────────────────────────────────────────────────────────────────

BATTING = [("battingAverage", "BATTING AVG", "hitting"), ("runs", "RUNS", "hitting"),
           ("hits", "HITS", "hitting"), ("homeRuns", "HOME RUNS", "hitting"), ("rbi", "RBI", "hitting")]
PITCHING = [("wins", "WINS", "pitching"), ("era", "ERA", "pitching"), ("strikeOuts", "STRIKEOUTS", "pitching")]
LIMIT = 5


def _player_hitting(person_id, season):
    try:
        data = fetch_json(f"{API}/people/{person_id}?hydrate=stats(group=hitting,type=season,"
                          f"season={season},sportId={T.SPORT_ID})", timeout=8, tries=2)
        for group in data.get("people", [{}])[0].get("stats", []):
            splits = group.get("splits", [])
            if splits:
                s = splits[0].get("stat", {})
                return {"g": s.get("gamesPlayed", ""), "ab": s.get("atBats", ""),
                        "r": s.get("runs", ""), "h": s.get("hits", "")}
    except Exception:
        pass
    return {}


def fetch_leaders(season):
    """{"IL": {"BATTING AVG": [{"name", "team", "value", (g, ab, r, h)}], ...}, "PCL": {...}}"""
    out = {lg: {} for lg in T.LEAGUES.values()}
    for league_id, lg in T.LEAGUES.items():
        for api_name, label, group in BATTING + PITCHING:
            rows = []
            try:
                data = fetch_json(f"{API}/stats/leaders?leaderCategories={api_name}&sportId={T.SPORT_ID}"
                                  f"&leagueId={league_id}&season={season}&statGroup={group}"
                                  f"&limit={LIMIT}&hydrate=person,team", timeout=15)
                for block in data.get("leagueLeaders", []):
                    for leader in block.get("leaders", [])[:LIMIT]:
                        person = leader.get("person", {})
                        entry = {"name": last_name(person.get("fullName", "")),
                                 "team": T.abbr(leader.get("team", {}).get("name", "")),
                                 "value": leader.get("value", "")}
                        if api_name == "battingAverage" and person.get("id"):
                            entry.update(_player_hitting(person["id"], season))
                        rows.append(entry)
            except Exception as e:
                print(f"  Leaders: couldn't fetch {lg} {label}: {e}")
            out[lg][label] = rows
    return out
