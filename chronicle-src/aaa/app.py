#!/usr/bin/env python3
"""
Triple-A Chronicle - Flask app

    python3 app.py                       # preview on http://localhost:5002
    http://localhost:5002/?date=2027-04-08   # the page for a given day (its box scores are the day before)

Box scores only (no recaps, Best of the Day or transactions). build.py renders this same
page to a static file on the website every morning.
"""

from collections import Counter
from datetime import date, datetime, timedelta

from flask import Flask, render_template, request

import aaa_data as D
import aaa_teams as T
from aaa_boxscore import parse_boxscore

app = Flask(__name__)
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0


def paper_date_today():
    """The page's date: today in Pacific time (its box scores are from yesterday)."""
    return datetime.now(D.PACIFIC).date()


def group_doubleheaders(boxscores):
    """Label doubleheaders (Game 1/Game 2), keep each pair together, postponed games last
    - the same rules as the MLB Chronicle."""
    pair_counts = Counter()
    played = [g for g in boxscores if not g.get("postponed")]
    for g in played:
        pair_counts["".join(sorted([g["away"]["name"], g["home"]["name"]]))] += 1
    seen = {}
    for g in played:
        pair = "".join(sorted([g["away"]["name"], g["home"]["name"]]))
        if pair_counts[pair] > 1 and "(Game " not in g["title"]:
            seen[pair] = seen.get(pair, 0) + 1
            g["title"] += f" (Game {seen[pair]})"
    result, positions = [], {}
    for g in played:
        pair = "".join(sorted([g["away"]["name"], g["home"]["name"]]))
        if pair in positions:
            at = positions[pair] + 1
            result.insert(at, g)
            for k in positions:
                if positions[k] >= at:
                    positions[k] += 1
            positions[pair] = at
        else:
            positions[pair] = len(result)
            result.append(g)
    return result + [g for g in boxscores if g.get("postponed")]


def build_context(paper_date):
    """Everything the page needs for one day. Raises if the box scores can't be fetched."""
    games_date = paper_date - timedelta(days=1)
    season = games_date.year

    boxscores = []
    for g in D.fetch_schedule(games_date):
        if g["status"] == "Postponed":
            boxscores.append({"postponed": True, "game_pk": g["game_pk"],
                              "title": f"{g['away_city']}-{g['home_city']}, ppd."})
            continue
        try:
            raw = D.fetch_boxscore(g["game_pk"])
            ls = D.fetch_linescore(g["game_pk"])
            boxscores.append(parse_boxscore(raw, g["game_pk"], away_city=g["away_city"],
                                            home_city=g["home_city"], linescore=ls,
                                            game_number=g.get("game_number", 1)))
        except Exception as e:
            print(f"  Error parsing gamePk {g['game_pk']}: {e}")
    boxscores = group_doubleheaders(boxscores)

    try:
        standings = D.fetch_standings(season, as_of=games_date)
    except Exception as e:
        print(f"  Standings error: {e}")
        standings = {lg: [] for lg in T.LEAGUES.values()}

    try:
        schedule = D.fetch_schedule_two_days(paper_date)
    except Exception as e:
        print(f"  Schedule error: {e}")
        schedule = {"today": {"label": f"{paper_date:%A}'s Games", "games": []},
                    "tomorrow": {"label": f"{paper_date + timedelta(days=1):%A}'s Games", "games": []}}

    try:
        leaders = D.fetch_leaders(season)
    except Exception as e:
        print(f"  Leaders error: {e}")
        leaders = {lg: {} for lg in T.LEAGUES.values()}

    return {
        "boxscores":    boxscores,
        "game_count":   len([g for g in boxscores if not g.get("postponed")]),
        "standings":    standings,
        "schedule":     schedule,
        "leaders":      leaders,
        "leagues":      list(T.LEAGUES.values()),
        "league_names": T.LEAGUE_NAMES,
        "league_letters": T.LEAGUE_LETTERS,
        "date_str":     f"{paper_date:%A, %B} {paper_date.day}, {paper_date.year}",
        "games_date_str": f"{games_date:%A, %B} {games_date.day}",
        "season":       season,
        "paper_date":   paper_date.isoformat(),
        "static":       "/static/",
        "published":    False,
    }


@app.route("/")
def index():
    d = request.args.get("date")
    paper = date.fromisoformat(d) if d else paper_date_today()
    return render_template("index.html", **build_context(paper))


if __name__ == "__main__":
    app.run(debug=True, port=5002)
