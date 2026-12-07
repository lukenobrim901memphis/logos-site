"""
Triple-A box score parsing - the MLB Chronicle's parse_boxscore and its helpers
(app.py), with the recap pieces taken out and Triple-A team names.
"""

import re

import aaa_teams as T
from aaa_data import normalize_name


def city_name(full_name):
    return T.city(full_name)


# ── Innings pitched format ────────────────────────────────────────────────────
def fmt_ip(raw):
    s = str(raw)
    if s.endswith(".1"):
        whole = int(float(s))
        return f"{whole}⅓" if whole > 0 else "⅓"
    if s.endswith(".2"):
        whole = int(float(s))
        return f"{whole}⅔" if whole > 0 else "⅔"
    return str(int(float(s)))

def strip_to_last_name(boxscore_name):
    """
    Always extract just the surname, discarding any initial the API
    may have already appended — we rebuild disambiguation ourselves
    since the API's comma format isn't reliably tied to actual
    in-game collisions. Also strips accented characters here so every
    caller of format_player_name() gets clean ASCII automatically.
    """
    clean = normalize_name(boxscore_name)
    return clean.split(",")[0].strip()


def build_last_name_counts(away_raw, home_raw):
    """
    Count how many times each last name appears across BOTH teams'
    full rosters (every player object present in 'players', batters
    and pitchers alike) for this specific game.
    """
    counts = {}
    for team_raw in (away_raw, home_raw):
        for key, player in team_raw.get("players", {}).items():
            last = strip_to_last_name(player["person"]["boxscoreName"])
            counts[last] = counts.get(last, 0) + 1
    return counts


def format_player_name(player_person, last_name_counts):
    """
    Show just the last name unless another player in this same game
    (either team, batter or pitcher) shares that last name — in which
    case prefix with the first initial pulled from fullName.
    """
    last = strip_to_last_name(player_person["boxscoreName"])
    if last_name_counts.get(last, 0) > 1:
        full_name = normalize_name(player_person.get("fullName", "")).strip()
        initial = full_name[0] if full_name else ""
        return f"{initial}. {last}" if initial else last
    return last

def get_team_info_field(team_raw, label):
    """
    Look up a label (e.g. 'HR', 'DP', '2B') inside a team's OWN grouped
    info block: team_raw['info'] = [{'title': 'BATTING', 'fieldList': [...]}].
    Each team's info block already only contains that team's own stats,
    so no name-matching against rosters is needed.
    """
    for group in team_raw.get("info", []):
        for item in group.get("fieldList", []):
            if item.get("label") == label:
                return item.get("value", "")
    return ""


def build_name_lookup(team_raw):
    """
    Map every raw boxscoreName fragment (full 'Lastname, X' form, and
    the plain last-name-only form) to that player's actual person
    object, so freeform DP/other parsers can resolve names properly
    through format_player_name() instead of using raw API text as-is.
    """
    lookup = {}
    for key, player in team_raw.get("players", {}).items():
        person = player["person"]
        bn = person["boxscoreName"]
        lookup[bn] = person
        last_only = bn.split(",")[0].strip()
        lookup.setdefault(last_only, person)
    return lookup

def parse_hr_detail_single_team(info_value):
    """
    Parse one team's HR info value into 'Name (total) off Pitcher'
    entries, one per home run, with the season total incrementing
    correctly for players who hit multiple home runs in the game.
    Handles 'Lastname, X' format for both batter and pitcher names,
    multi-word names like 'De Los Santos', and accented characters.
    """
    entries = [e.strip().rstrip(".") for e in info_value.split(";") if e.strip()]
    results = []
    for entry in entries:
        m = re.match(
            r'^([A-Za-z.\',\u00C0-\u017F\- ]+?)(?:\s+(\d+))?\s*\((\d+),\s*(.+)\)$',
            entry,
        )
        if not m:
            continue
        raw_name     = m.group(1).strip()
        name         = strip_to_last_name(raw_name)
        game_count   = int(m.group(2)) if m.group(2) else 1
        season_total = int(m.group(3))
        details      = m.group(4)
        pitcher_matches = re.findall(
            r'off\s+((?:[A-Za-z.\u00C0-\u017F\-]+)(?:\s+[A-Za-z.\u00C0-\u017F\-]+)*(?:,\s*[A-Za-z]+)?)',
            details,
        )
        pitchers = [strip_to_last_name(p) for p in pitcher_matches]
        start = season_total - game_count + 1
        for i, pitcher in enumerate(pitchers):
            results.append(f"{name} ({start+i}) off {pitcher}")
    return ", ".join(results)

def parse_dp_detail_single_team(dp_value, team_city, name_lookup, last_name_counts):
    """
    Parse one team's DP info value into a count-prefixed note.

    Raw format: an optional leading count, then one or more parenthetical
    groups, where each group may itself contain multiple double plays
    separated by semicolons (e.g. when a strikeout-throw-out and a
    lined-into DP both happen), and each double play's fielders are
    dash-joined. Fielder names may themselves contain a comma+initial
    (e.g. "Perez, S"), which must NOT be treated as a separator.

    Input:  "2 (Witt Jr.-Massey-Caglianone; Perez, S-Witt Jr.)."
    Output: "Kansas City 2 (Witt Jr., Massey, Caglianone), (Perez, Witt Jr.)"
    """
    dp_value = dp_value.strip()

    leading_count = 1
    m = re.match(r'^(\d+)\s*\(', dp_value)
    if m:
        leading_count = int(m.group(1))

    paren_groups = re.findall(r'\(([^)]+)\)', dp_value)
    all_dp_groups = []

    for g in paren_groups:
        g = g.strip()
        inner_m = re.match(r'^(\d+)\s+(.+)$', g)
        if inner_m:
            inner_count = int(inner_m.group(1))
            g_body = inner_m.group(2)
        else:
            inner_count = 1
            g_body = g

        sub_dps = [s.strip() for s in g_body.split(";") if s.strip()]
        for sub in sub_dps:
            raw_names = [n.strip() for n in sub.split("-")]
            for _ in range(inner_count):
                all_dp_groups.append(raw_names)

    if leading_count > len(all_dp_groups) and len(all_dp_groups) == 1:
        all_dp_groups = all_dp_groups * leading_count

    formatted_groups = []
    for raw_names in all_dp_groups:
        formatted_names = []
        for raw in raw_names:
            person = name_lookup.get(raw)
            if person:
                formatted_names.append(format_player_name(person, last_name_counts))
            else:
                formatted_names.append(raw.split(",")[0].strip())
        formatted_groups.append("(" + ", ".join(formatted_names) + ")")

    if not formatted_groups:
        return ""
    return f"{team_city} {len(formatted_groups)} " + ", ".join(formatted_groups)

def fix_names_in_freeform_text(text, away_raw, home_raw, last_name_counts):
    name_map = {}
    for team_raw in (away_raw, home_raw):
        for key, player in team_raw.get("players", {}).items():
            person = player["person"]
            raw_bn = person["boxscoreName"]
            full_name = person.get("fullName", "")
            correct = format_player_name(person, last_name_counts)

            for form in (raw_bn, normalize_name(raw_bn), full_name, normalize_name(full_name)):
                if form:
                    name_map[form] = correct

    for raw_form in sorted(name_map.keys(), key=len, reverse=True):
        if raw_form in text:
            text = text.replace(raw_form, name_map[raw_form])

    # Catch-all: strip any remaining accented characters in the text
    # that weren't part of a matched player name (e.g. names spelled
    # slightly differently than boxscoreName/fullName).
    text = normalize_name(text)
    return text
    
def parse_umpires_detail(value):
    """
    Parse the Umpires info value from positional abbreviations into
    full position names.

    Input:  "HP: Tripp Gibson. 1B: Marvin Hudson. 2B: Nick Mahrley. 3B: Ryan Blakney. "
    Output: "Home, Tripp Gibson; First, Marvin Hudson; Second, Nick Mahrley; Third, Ryan Blakney"
    """
    position_map = {
        "HP": "Home",
        "1B": "First",
        "2B": "Second",
        "3B": "Third",
        "LF": "Left field",
        "RF": "Right field",
    }
    entries = re.findall(r'([A-Z0-9]+):\s*([^.]+)\.', value)
    parts = []
    for code, name in entries:
        position = position_map.get(code, code)
        parts.append(f"{position}, {name.strip()}")
    return "; ".join(parts)

# ── Parse boxscore ────────────────────────────────────────────────────────────
def parse_boxscore(data, game_pk, away_city=None, home_city=None, linescore=None, game_number=1):
    teams    = data.get("teams", {})
    away_raw = teams.get("away", {})
    home_raw = teams.get("home", {})

    last_name_counts = build_last_name_counts(away_raw, home_raw)

    away_full = away_raw.get("team", {}).get("name", "")
    home_full = home_raw.get("team", {}).get("name", "")
    away_city = away_city or city_name(away_full)
    home_city = home_city or city_name(home_full)

    def parse_team(team_data, team_city):
        players     = team_data.get("players", {})
        bat_order   = team_data.get("battingOrder", [])
        pitcher_ids = team_data.get("pitchers", [])

        batter_records = []
        for key, player in players.items():
            order = player.get("battingOrder")
            if not order:
                continue
            bat = player["stats"].get("batting", {})
            pid = int(key.replace("ID", ""))
            if bat.get("plateAppearances", 0) > 0 or pid in bat_order:
                batter_records.append((int(order), player))
        batter_records.sort(key=lambda x: x[0])

        batters = []
        for order_num, player in batter_records:
            all_pos  = player.get("allPositions", [])
            pos      = "-".join(p.get("abbreviation", "?").lower() for p in all_pos) if all_pos else "?"
            bat      = player["stats"].get("batting", {})
            avg      = player.get("seasonStats", {}).get("batting", {}).get("avg", ".---")
            season_ab = player.get("seasonStats", {}).get("batting", {}).get("atBats", 0)
            label    = f"{format_player_name(player['person'], last_name_counts)} {pos}"
            batters.append({
                "name": label,
                "ab":   bat.get("atBats", 0),
                "r":    bat.get("runs", 0),
                "h":    bat.get("hits", 0),
                "bi":   bat.get("rbi", 0),
                "bb":   bat.get("baseOnBalls", 0),
                "so":   bat.get("strikeOuts", 0),
                "avg":  avg,
                "season_ab": season_ab,
            })

        ts = team_data.get("teamStats", {}).get("batting", {})
        tot = {
            "ab": ts.get("atBats", 0),
            "r":  ts.get("runs", 0),
            "h":  ts.get("hits", 0),
            "bi": ts.get("rbi", 0),
            "bb": ts.get("baseOnBalls", 0),
            "so": ts.get("strikeOuts", 0),
        }

        pitchers = []
        for pid in pitcher_ids:
            player = players.get(f"ID{pid}")
            if not player:
                continue
            last_name = format_player_name(player["person"], last_name_counts)
            p   = player["stats"].get("pitching", {})
            if not p:
                continue
            era  = player.get("seasonStats", {}).get("pitching", {}).get("era", "-.--")
            sp   = player.get("seasonStats", {}).get("pitching", {})
            note = p.get("note", "")

            wins   = p.get("wins", 0)
            losses = p.get("losses", 0)
            saves  = p.get("saves", 0)
            holds  = p.get("holds", 0)

            decision = ""
            if wins > 0:
                decision = f"W, {sp.get('wins',0)}-{sp.get('losses',0)}"
            elif losses > 0:
                decision = f"L, {sp.get('wins',0)}-{sp.get('losses',0)}"
            elif saves > 0:
                decision = f"S, {sp.get('saves',0)}-{sp.get('saveOpportunities',0)}"
            elif holds > 0:
                decision = f"H, {sp.get('holds',0)}"

            display = f"{last_name} {decision}".strip() if decision else last_name
            pitchers.append({
                "name": display,
                "ip":   fmt_ip(p.get("inningsPitched", "0.0")),
                "h":    p.get("hits", 0),
                "r":    p.get("runs", 0),
                "er":   p.get("earnedRuns", 0),
                "bb":   p.get("baseOnBalls", 0),
                "so":   p.get("strikeOuts", 0),
                "np":   p.get("pitchesThrown", 0),
                "era":  era,
                "note": note,
            })

        return {
            "name":     team_city,
            "abbr":     team_data.get("team", {}).get("abbreviation", ""),
            "batters":  batters,
            "totals":   tot,
            "pitchers": pitchers,
        }

    away = parse_team(away_raw, away_city)
    home = parse_team(home_raw, home_city)

    away_runs   = away_raw.get("teamStats", {}).get("batting", {}).get("runs", 0)
    home_runs   = home_raw.get("teamStats", {}).get("batting", {}).get("runs", 0)
    away_hits   = away_raw.get("teamStats", {}).get("batting", {}).get("hits", 0)
    home_hits   = home_raw.get("teamStats", {}).get("batting", {}).get("hits", 0)
    away_errors = away_raw.get("teamStats", {}).get("fielding", {}).get("errors", 0)
    home_errors = home_raw.get("teamStats", {}).get("fielding", {}).get("errors", 0)

    away_lob = sum(inn.get("away", {}).get("leftOnBase", 0) for inn in (linescore or {}).get("innings", []))
    home_lob = sum(inn.get("home", {}).get("leftOnBase", 0) for inn in (linescore or {}).get("innings", []))

    innings      = (linescore or {}).get("innings", [])
    away_innings = []
    home_innings = []
    for inn in innings:
        away_innings.append(str(inn.get("away", {}).get("runs", 0)))
        h_runs = inn.get("home", {}).get("runs")
        home_innings.append("x" if h_runs is None else str(h_runs))

    def group_innings(lst):
        groups = []
        for i in range(0, len(lst), 3):
            groups.append("".join(lst[i:i+3]))
        return " ".join(groups)

    away_line = group_innings(away_innings)
    home_line = group_innings(home_innings)

    # ── Batting notes ─────────────────────────────────────────────────────────
    # data["info"] is a FLAT list (Umpires, T, Att, WP, Balk, HBP, etc.)
    # Each team's away_raw["info"]/home_raw["info"] is GROUPED by title
    # (BATTING/BASERUNNING/FIELDING), each with a nested fieldList. HR
    # and DP both come from the per-team grouped info, not the flat one.
    info = data.get("info", [])

    def build_bat_notes(away_raw, home_raw, away_city, home_city, away_lob=0, home_lob=0, last_name_counts=None):
        notes = {}

        def process_team(team_data, team_city, game_lob):
            players       = team_data.get("players", {})
            batting_order = team_data.get("battingOrder", [])
            doubles, triples = [], []
            sb, cs, sf, sac, gidp, ibb, errors = [], [], [], [], [], [], []

            for pid in batting_order:
                player = players.get(f"ID{pid}")
                if not player:
                    continue
                last = format_player_name(player["person"], last_name_counts)
                bat  = player["stats"].get("batting", {})
                sbat = player.get("seasonStats", {}).get("batting", {})
                if not bat:
                    continue
                if bat.get("doubles", 0):             doubles.append(f"{last} ({sbat.get('doubles', bat['doubles'])})")
                if bat.get("triples", 0):             triples.append(f"{last} ({sbat.get('triples', bat['triples'])})")
                if bat.get("stolenBases", 0):         sb.append(f"{last} ({sbat.get('stolenBases', bat['stolenBases'])})")
                if bat.get("caughtStealing", 0):      cs.append(f"{last} ({sbat.get('caughtStealing', bat['caughtStealing'])})")
                if bat.get("sacFlies", 0):            sf.append(last)
                if bat.get("sacBunts", 0):            sac.append(last)
                if bat.get("groundIntoDoublePlay", 0):gidp.append(last)
                if bat.get("intentionalWalks", 0):    ibb.append(last)

            for key, player in players.items():
                field  = player["stats"].get("fielding", {})
                sfield = player.get("seasonStats", {}).get("fielding", {})
                if field.get("errors", 0):
                    last = format_player_name(player["person"], last_name_counts)
                    errors.append(f"{last} ({sfield.get('errors', field['errors'])})")

            if errors:   notes.setdefault("E",    []).extend(errors)
            if doubles:  notes.setdefault("2B",   []).extend(doubles)
            if triples:  notes.setdefault("3B",   []).extend(triples)
            if sb:       notes.setdefault("SB",   []).extend(sb)
            if cs:       notes.setdefault("CS",   []).extend(cs)
            if sf:       notes.setdefault("SF",   []).extend(sf)
            if sac:      notes.setdefault("SAC",  []).extend(sac)
            if gidp:     notes.setdefault("GIDP", []).extend(gidp)
            if ibb:      notes.setdefault("IBB",  []).extend(ibb)
            notes.setdefault("_lob", []).append(f"{team_city} {game_lob}")

        process_team(away_raw, away_city, away_lob)
        process_team(home_raw, home_city, home_lob)

        # HR — per-team lookup from each team's own grouped info block
        away_hr_raw = get_team_info_field(away_raw, "HR")
        home_hr_raw = get_team_info_field(home_raw, "HR")
        away_hr = parse_hr_detail_single_team(away_hr_raw) if away_hr_raw else ""
        home_hr = parse_hr_detail_single_team(home_hr_raw) if home_hr_raw else ""
        hr_combined = "; ".join(p for p in [away_hr, home_hr] if p)
        if hr_combined:
            notes["HR"] = [hr_combined]

        # DP — per-team lookup, count-prefixed with team city
        away_name_lookup = build_name_lookup(away_raw)
        home_name_lookup = build_name_lookup(home_raw)
        away_dp_raw = get_team_info_field(away_raw, "DP")
        home_dp_raw = get_team_info_field(home_raw, "DP")
        away_dp = parse_dp_detail_single_team(away_dp_raw, away_city, away_name_lookup, last_name_counts) if away_dp_raw else ""
        home_dp = parse_dp_detail_single_team(home_dp_raw, home_city, home_name_lookup, last_name_counts) if home_dp_raw else ""
        dp_combined = "; ".join(p for p in [away_dp, home_dp] if p)
        if dp_combined:
            notes["DP"] = [dp_combined]

        order = ["E", "LOB", "2B", "3B", "HR", "SB", "CS", "SF", "SAC", "GIDP", "DP", "IBB"]
        parts = []
        ls_note = (linescore or {}).get("note", "")
        if ls_note:
            fixed_ls_note = fix_names_in_freeform_text(ls_note, away_raw, home_raw, last_name_counts)
            parts.append(f"<span class='nt-val'>{fixed_ls_note}</span>.")
        for label in order:
            if label == "LOB":
                lob_parts = notes.get("_lob", [])
                if lob_parts:
                    val = ", ".join(lob_parts)
                    parts.append(f"<b>LOB</b>\u2014<span class='nt-val'>{val.rstrip('.')}</span>.")
            elif label in ("HR", "DP") and label in notes:
                val = notes[label][0]
                parts.append(f"<b>{label}</b>\u2014<span class='nt-val'>{val.rstrip('.')}</span>.")
            elif label in notes:
                val = "; ".join(notes[label])
                parts.append(f"<b>{label}</b>\u2014<span class='nt-val'>{val.rstrip('.')}</span>.")
        return " ".join(parts)

    bat_notes = build_bat_notes(away_raw, home_raw, away_city, home_city, away_lob, home_lob, last_name_counts)

    # Pitching notes — pitchingNotes strings first, then the FLAT data["info"]
    pitching_notes_raw = data.get("pitchingNotes", [])
    pit_notes = []
    for note in pitching_notes_raw:
        if note.strip():
            fixed_note = fix_names_in_freeform_text(note.strip(), away_raw, home_raw, last_name_counts)
            pit_notes.append(f"<span class='nt-val'>{fixed_note.rstrip('.')}</span>.")
    pit_keys  = {"Inherited runners-scored", "WP", "Balk", "PB", "HBP", "Delay"}
    info_keys = {"Umpires", "T", "Att"}
    for item in info:
        label = item.get("label", "")
        value = item.get("value", "")
        if not label or not value:
            continue
        if label == "Umpires":
            umpire_text = parse_umpires_detail(value)
            if umpire_text:
                pit_notes.append(f"<b>Umpires</b>\u2014<span class='nt-val'>{umpire_text}</span>.")
        elif label in pit_keys or label in info_keys:
            fixed_value = fix_names_in_freeform_text(value, away_raw, home_raw, last_name_counts)
            pit_notes.append(f"<b>{label}</b>\u2014<span class='nt-val'>{fixed_value.rstrip('.')}</span>.")

    extra_innings_suffix = f" ({len(away_innings)})" if len(away_innings) > 9 else ""

    if away_runs > home_runs:
        winner, winner_runs, loser, loser_runs = away_city, away_runs, home_city, home_runs
    else:
        winner, winner_runs, loser, loser_runs = home_city, home_runs, away_city, away_runs

    title = f"{winner} {winner_runs}, {loser} {loser_runs}{extra_innings_suffix}"

    if len(title) > 28:
        winner_s = T.short(winner)
        loser_s  = T.short(loser)
        title = f"{winner_s} {winner_runs}, {loser_s} {loser_runs}{extra_innings_suffix}"

    return {
        "game_pk":      game_pk,
        "title":        title,
        "away":         away,
        "home":         home,
        "away_runs":    away_runs,
        "home_runs":    home_runs,
        "away_hits":    away_hits,
        "home_hits":    home_hits,
        "away_errors":  away_errors,
        "home_errors":  home_errors,
        "away_line":    away_line,
        "home_line":    home_line,
        "away_innings": away_innings,
        "home_innings": home_innings,
        "bat_notes":    bat_notes,
        "pit_notes":    " ".join(pit_notes),
        "postponed":    False,
        "game_number":  game_number,
    }
