#!/usr/bin/env python3
"""
Jersey numbers page sync.

Watches the MLB Jersey Numbers folders in iCloud (read only - nothing there is
ever changed), puts a smaller copy of each jersey on the site, and writes the
data file the jerseys page reads.

  iCloud:  .../MLB Jersey numbers 2024/2024:09:04 rangers40 Sandro Fabian.jpg
  site:    images/jersey-numbers/mlb/2024/2024-09-04-rangers40-sandro-fabian.jpg
  data:    data/jersey-numbers-mlb.js     (season, date, team, number, player, image)

The site copies are an exact mirror of the folders: a jersey deleted or renamed
in iCloud is taken off the site on the next run. Only the folders listed in
FOLDERS (plus new ones from AUTO_INCLUDE_FROM on) are looked at.

Things it couldn't read (a name without a date, a team code it doesn't know)
are listed in tools/jersey-sync-report.txt.

Usage:
  python3 jersey_sync.py --dry-run     # what it would do, and roughly how much space it takes
  python3 jersey_sync.py               # do it (the launchd job runs this every minute)
"""

import errno
import fcntl
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import traceback
import unicodedata
from datetime import datetime

SITE_DIR = "/Users/luke/logos-site"
TOOL_DIR = os.path.dirname(os.path.abspath(__file__))
LOG_FILE = os.path.join(TOOL_DIR, "jersey-sync.log")
REPORT_FILE = os.path.join(TOOL_DIR, "jersey-sync-report.txt")
MANIFEST = os.path.join(TOOL_DIR, "jersey-import.json")

THUMB_WIDTH = 400       # the site only keeps a thumbnail of each jersey: 400 px wide (sharp on the
                        # 200 px cards, even on Retina screens)
JPEG_QUALITY = 80       # changing either of these makes the next run redo every thumbnail
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".heic", ".webp"}
SETTLE_SECONDS = 10     # leave a file alone until it has stopped changing (still copying in)
NOTIFY = True           # macOS notification when the page changes

ICLOUD = "/Users/luke/Library/Mobile Documents/com~apple~CloudDocs/Sports/Jerseys"

# ---------------------------------------------------------------------------
# Leagues. Each has a source folder, the season folders to use, and its teams.
# Folders are matched by name. A folder of the same pattern for a season from
# AUTO_INCLUDE_FROM on is picked up automatically when you make it (e.g.
# "MLB Jersey numbers Spring Training 2027", "MLB Jersey numbers 2027").
# Anything else in the folder is ignored.
# ---------------------------------------------------------------------------
MLB_FOLDERS = [
    "MLB Jersey numbers Spring Training 2012", "MLB Jersey numbers 2012", "MLB Jersey numbers offseason 2012-13",
    "MLB Jersey numbers Spring Training 2013", "MLB Jersey numbers 2013",
    "MLB Jersey numbers Spring Training 2014", "MLB Jersey numbers 2014",
    "MLB Jersey numbers Spring Training 2015", "MLB Jersey numbers 2015",
    "MLB Jersey numbers Spring Training 2016", "MLB Jersey numbers 2016",
    "MLB Jersey numbers Spring Training 2017", "MLB Jersey numbers 2017",
    "MLB Jersey numbers Spring Training 2018", "MLB Jersey numbers 2018",
    "MLB Jersey numbers Spring Training 2019(2)", "MLB Jersey numbers 2019",
    "MLB Jersey numbers Spring Training 2020", "MLB Jersey numbers 2020",
    "MLB Jersey numbers Spring Training 2021", "MLB Jersey numbers 2021",
    "MLB Jersey numbers Spring Training 2022", "MLB Jersey numbers 2022",
    "MLB Jersey numbers Spring Training 2023", "MLB Jersey numbers 2023", "MLB Jersey numbers offseason 2023-24",
    "MLB Jersey numbers Spring Training 2024", "MLB Jersey numbers 2024", "MLB Jersey numbers offseason 2024-25",
    "MLB Jersey numbers Spring Training 2025", "MLB Jersey numbers 2025", "MLB Jersey numbers offseason 2025-26",
    "MLB Jersey numbers Spring Training 2026", "MLB Jersey numbers 2026", "MLB Jersey numbers offseason 2026-27",
]

# team code in the file name -> [(first season, name that season), ...], franchise (today's name)
MLB_TEAMS = {
    "angels":       ([(0, "Los Angeles Angels")], "Los Angeles Angels"),
    "astros":       ([(0, "Houston Astros")], "Houston Astros"),
    "athletics":    ([(0, "Oakland Athletics"), (2025, "Athletics")], "Athletics"),
    "as":           ([(0, "Oakland Athletics"), (2025, "Athletics")], "Athletics"),
    "bluejays":     ([(0, "Toronto Blue Jays")], "Toronto Blue Jays"),
    "jays":         ([(0, "Toronto Blue Jays")], "Toronto Blue Jays"),
    "braves":       ([(0, "Atlanta Braves")], "Atlanta Braves"),
    "brewers":      ([(0, "Milwaukee Brewers")], "Milwaukee Brewers"),
    "cardinals":    ([(0, "St. Louis Cardinals")], "St. Louis Cardinals"),
    "cubs":         ([(0, "Chicago Cubs")], "Chicago Cubs"),
    "diamondbacks": ([(0, "Arizona Diamondbacks")], "Arizona Diamondbacks"),
    "dbacks":       ([(0, "Arizona Diamondbacks")], "Arizona Diamondbacks"),
    "dodgers":      ([(0, "Los Angeles Dodgers")], "Los Angeles Dodgers"),
    "giants":       ([(0, "San Francisco Giants")], "San Francisco Giants"),
    "indians":      ([(0, "Cleveland Indians")], "Cleveland Guardians"),
    "guardians":    ([(0, "Cleveland Guardians")], "Cleveland Guardians"),
    "mariners":     ([(0, "Seattle Mariners")], "Seattle Mariners"),
    "marlins":      ([(0, "Miami Marlins")], "Miami Marlins"),
    "mets":         ([(0, "New York Mets")], "New York Mets"),
    "nationals":    ([(0, "Washington Nationals")], "Washington Nationals"),
    "nats":         ([(0, "Washington Nationals")], "Washington Nationals"),
    "orioles":      ([(0, "Baltimore Orioles")], "Baltimore Orioles"),
    "padres":       ([(0, "San Diego Padres")], "San Diego Padres"),
    "phillies":     ([(0, "Philadelphia Phillies")], "Philadelphia Phillies"),
    "pirates":      ([(0, "Pittsburgh Pirates")], "Pittsburgh Pirates"),
    "rangers":      ([(0, "Texas Rangers")], "Texas Rangers"),
    "rays":         ([(0, "Tampa Bay Rays")], "Tampa Bay Rays"),
    "redsox":       ([(0, "Boston Red Sox")], "Boston Red Sox"),
    "reds":         ([(0, "Cincinnati Reds")], "Cincinnati Reds"),
    "rockies":      ([(0, "Colorado Rockies")], "Colorado Rockies"),
    "royals":       ([(0, "Kansas City Royals")], "Kansas City Royals"),
    "tigers":       ([(0, "Detroit Tigers")], "Detroit Tigers"),
    "twins":        ([(0, "Minnesota Twins")], "Minnesota Twins"),
    "whitesox":     ([(0, "Chicago White Sox")], "Chicago White Sox"),
    "yankees":      ([(0, "New York Yankees")], "New York Yankees"),
}

LEAGUES = {
    "mlb": {
        "name": "MLB",
        "source": os.path.join(ICLOUD, "MLB", "MLB Jersey Numbers"),
        "prefix": "MLB",                  # folder names start "MLB Jersey numbers ..."
        "folders": MLB_FOLDERS,
        "auto_include_from": 2027,
        "teams": MLB_TEAMS,
    },
    # Triple-A, once you start making them. Fill in where the folders are and the
    # team codes you use in the file names (e.g. "worcester": ([(0, "Worcester Red Sox")], "Worcester Red Sox")).
    # "aaa": {
    #     "name": "Triple-A",
    #     "source": os.path.join(ICLOUD, "Triple-A", "Triple-A Jersey Numbers"),
    #     "prefix": "Triple-A",
    #     "folders": [],
    #     "auto_include_from": 2027,
    #     "teams": {},
    # },
}

# ---------------------------------------------------------------------------

FOLDER_NAME = r"^{prefix} Jersey numbers (?:(spring training|offseason) )?(\d{{4}})(?:-(\d{{2,4}}))?\s*(?:\(\d+\))?$"
FILE_NAME = re.compile(
    r"^(?:(\d{4})[:\-._ ](\d{1,2})[:\-._ ](\d{1,2})\s+)?"  # 2024:09:04 (offseason names have no date)
    r"([a-z][a-z.&'\-]*?)\s*(\d{1,2})?\s+"                   # rangers40
    r"(.+?)$", re.IGNORECASE)                                # Sandro Fabian
COPY_MARK = re.compile(r"\s*(\(\d+\)|\bcopy\b(\s*\d+)?)\s*$", re.IGNORECASE)
PHASES = {None: ("season", "Season", 2), "spring training": ("st", "Spring Training", 1), "offseason": ("off", "Offseason", 3)}
DATA_VERSION = 1


def log(msg):
    line = f"[{datetime.now():%Y-%m-%d %H:%M:%S}] {msg}"
    print(line)
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def notify(title, text):
    if not NOTIFY or sys.platform != "darwin":
        return
    safe = lambda s: s.replace("\\", "\\\\").replace('"', '\\"')
    subprocess.run(["osascript", "-e", f'display notification "{safe(text)}" with title "{safe(title)}"'],
                   capture_output=True)


def find_tool(name):
    return shutil.which(name) or next((p for p in (f"/opt/homebrew/bin/{name}", f"/usr/local/bin/{name}")
                                       if os.path.exists(p)), None)


def slug(s):
    s = unicodedata.normalize("NFKD", s)                          # Loáisiga -> loaisiga
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.lower().replace("'", "").replace("’", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def season_of(folder, league):
    """'MLB Jersey numbers offseason 2026-27' -> season info, or None if it isn't a season folder."""
    m = re.match(FOLDER_NAME.format(prefix=re.escape(league["prefix"])), folder, re.IGNORECASE)
    if not m:
        return None
    phase = m.group(1).lower() if m.group(1) else None
    code, label, order = PHASES[phase]
    year = int(m.group(2))
    if phase == "offseason":
        end = m.group(3) or str(year + 1)
        end = end[-2:]
        key, text = f"off-{year}-{end}", f"{year}-{end} Offseason"
    elif phase == "spring training":
        key, text = f"st-{year}", f"{year} Spring Training"
    else:
        key, text = f"{year}", f"{year} Season"
    return {"key": key, "label": text, "year": year, "phase": code, "order": year * 10 + order}


def season_folders(league):
    """[(folder path, season)] for the folders this league uses."""
    src = league["source"]
    if not os.path.isdir(src):
        return None
    wanted = {f.lower() for f in league["folders"]}
    out, seen = [], set()
    for name in sorted(os.listdir(src)):
        path = os.path.join(src, name)
        if name.startswith(".") or not os.path.isdir(path):
            continue
        season = season_of(name, league)
        if not season:
            continue
        if name.lower() not in wanted and season["year"] < league["auto_include_from"]:
            continue
        if season["key"] in seen:
            log(f"  ! two folders for {season['label']} — using the first one, skipping '{name}'")
            continue
        seen.add(season["key"])
        out.append((path, season))
    return out


def team_name(teams, code, year):
    names, _ = teams[code]
    return [n for start, n in names if year >= start][-1]


# Offseason and Spring Training names have no date, so the day the file was made is
# used instead - but only from these years on (older files weren't made on the day of
# the move), and only if that day falls in that part of the year. Anything else just
# has no date on the page.
FILE_DATES_FROM = {"off": 2023,   # offseason 2023-24 and later
                   "st": 2023}    # Spring Training 2023 and later
#   phase: (first month, first day, last month, last day, last day is in the next year)
DATE_WINDOWS = {"off": (9, 1, 4, 15, True), "st": (1, 15, 4, 15, False), "season": (3, 1, 11, 30, False)}


def file_date(path, season):
    """The day a file was made, if it fits the season's part of the year, else ''."""
    if season["year"] < FILE_DATES_FROM.get(season["phase"], 9999):
        return ""
    try:
        st = os.stat(path)
    except OSError:
        return ""
    made = datetime.fromtimestamp(getattr(st, "st_birthtime", st.st_mtime))
    m1, d1, m2, d2, next_year = DATE_WINDOWS[season["phase"]]
    y = season["year"]
    start, end = datetime(y, m1, d1), datetime(y + (1 if next_year else 0), m2, d2, 23, 59)
    return made.strftime("%Y-%m-%d") if start <= made <= end else ""


def parse(file_name, league, problems, season=None):
    """'2024:09:04 rangers40 Sandro Fabian.jpg' -> (date, code, number, player) or None.
    date is None when the name doesn't have one (offseason jerseys)."""
    base = unicodedata.normalize("NFC", os.path.splitext(file_name)[0]).strip()   # Mac file names store é as e + accent
    base = COPY_MARK.sub("", base)
    m = FILE_NAME.match(base)
    if not m:
        problems.append(f"name not understood (expected 'YYYY:MM:DD team## Player' or 'team## Player'): {file_name}")
        return None
    y, mo, d, code, number, player = m.groups()
    date = None
    if y:
        try:
            date = datetime(int(y), int(mo), int(d)).strftime("%Y-%m-%d")
        except ValueError:
            problems.append(f"not a real date: {file_name}")
            return None
    elif season and season["phase"] == "season":
        problems.append(f"no date in the name (it won't have a date on the page): {file_name}")
    code = code.lower().replace(".", "").replace("-", "").replace("'", "")
    if code not in league["teams"]:
        problems.append(f"unknown team code '{code}' (add it to the teams list): {file_name}")
    if number is None:
        problems.append(f"no number after the team code: {file_name}")
    return date, code, number or "", re.sub(r"\s+", " ", player).strip()


def make_thumb(src, dest):
    """Writes a thumbnail of src (read only). Returns (w, h)."""
    from PIL import Image, ImageOps
    try:
        import pillow_heif  # only needed for .heic files
        pillow_heif.register_heif_opener()
    except ImportError:
        pass
    Image.MAX_IMAGE_PIXELS = 1000 * 1_000_000
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    # Work in the system temp folder, so nothing half-finished ever sits in the site folder
    fd, tmp = tempfile.mkstemp(suffix=".jpg", prefix="jersey-sync-")
    os.close(fd)
    try:
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)      # photos taken sideways come out the right way up
            if im.mode != "RGB":
                bg = Image.new("RGB", im.size, (255, 255, 255))
                im = im.convert("RGBA")
                bg.paste(im, mask=im.split()[-1])
                im = bg
            w = min(THUMB_WIDTH, im.width)
            h = max(1, round(im.height * w / im.width))
            step = int(im.width / w)
            if step >= 2:
                im = im.reduce(step)      # big reductions: halve etc. first (fast), then the fine resize
            im.resize((w, h), Image.LANCZOS).save(tmp, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
        shutil.move(tmp, dest)
        return w, h
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def plan(league_id, league, problems):
    """Everything that should be on the site for one league: {dest: info}."""
    folders = season_folders(league)
    if folders is None:
        return None, [], 0
    out_dir = os.path.join(SITE_DIR, "images", "jersey-numbers", league_id)   # its own folder: images/jerseys holds your uniform templates
    desired, seasons, placeholders = {}, [], 0
    for folder, season in folders:
        seasons.append(season)
        names = os.listdir(folder)
        for name in sorted(names):
            path = os.path.join(folder, name)
            real = name
            if name.startswith(".") and name.endswith(".icloud"):
                real = name[1:-len(".icloud")]       # not downloaded to this Mac right now
            elif name.startswith("."):
                continue
            if os.path.splitext(real)[1].lower() not in IMAGE_EXTENSIONS:
                continue
            parsed = parse(real, league, problems, season)
            if not parsed:
                continue
            date, code, number, player = parsed
            approx = 0
            if date is None:                       # no date in the name: use the day the file was made
                date = file_date(path, season)
                approx = 1 if date else 0
            stem = f"{date or season['key']}-{code}{number}-{slug(player) or 'unknown'}"
            dest = os.path.join(out_dir, season["key"], stem + ".jpg")
            n = 2
            while dest in desired:
                dest = os.path.join(out_dir, season["key"], f"{stem}-{n}.jpg")
                n += 1
            desired[dest] = {
                "src": os.path.join(folder, real), "placeholder": real != name,
                "season": season["key"], "date": date, "approx": approx,
                "code": code, "number": number, "player": player,
            }
            placeholders += real != name
    return desired, seasons, placeholders


def write_if_changed(path, text):
    try:
        if open(path, encoding="utf-8").read() == text:
            return False
    except OSError:
        pass
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(text)
    os.replace(tmp, path)
    return True


def data_file(league_id, league, desired, seasons, manifest):
    rel = lambda p: os.path.relpath(p, SITE_DIR).replace(os.sep, "/")
    items = []
    for dest, d in desired.items():
        rec = manifest.get(dest)
        if not rec or rec.get("status") != "ok" or not os.path.exists(dest):
            continue
        items.append([d["season"], d["date"], d["code"], d["number"], d["player"], rel(dest),
                      rec["w"], rec["h"], rec["added"], d["approx"]])
    items.sort(key=lambda i: (i[1] or datetime.fromtimestamp(i[8]).strftime("%Y-%m-%d"), i[8], i[5]))
    used = {i[2] for i in items}
    teams = {c: {"names": league["teams"][c][0], "franchise": league["teams"][c][1]} if c in league["teams"]
             else {"names": [[0, c.title()]], "franchise": c.title()} for c in sorted(used)}
    seasons = sorted((s for s in seasons if any(i[0] == s["key"] for i in items)), key=lambda s: s["order"])
    data = {"version": DATA_VERSION, "league": league_id, "name": league["name"],
            "seasons": seasons, "teams": teams,
            "fields": ["season", "date", "team", "number", "player", "img", "w", "h", "added", "date_from_file"],
            "items": items}
    body = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    return f"window.JERSEYS = window.JERSEYS || {{}};\nwindow.JERSEYS[{json.dumps(league_id)}] = {body};\n", len(items)


def estimate(desired):
    """Copies a sample to the temp folder to guess how much space the whole set takes."""
    sample = [d for d in desired.values() if not d["placeholder"]][:: max(1, len(desired) // 15)][:15]
    if not sample:
        return None
    total = 0
    tmpdir = tempfile.mkdtemp(prefix="jersey-estimate-")
    try:
        for i, d in enumerate(sample):
            try:
                make_thumb(d["src"], os.path.join(tmpdir, f"{i}.jpg"))
                total += os.path.getsize(os.path.join(tmpdir, f"{i}.jpg"))
            except Exception:
                pass
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)
    return total / len(sample) * len(desired)


def save_manifest(manifest):
    tmp = MANIFEST + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(manifest, f, separators=(",", ":"))
    os.replace(tmp, MANIFEST)


def adopt_thumb(dest, src_stat):
    """(w, h) if dest is already a finished thumbnail of the current iCloud file, else None.
    Only reads the small site copy, never the iCloud original."""
    try:
        if os.path.getmtime(dest) < src_stat.st_mtime:
            return None                     # the jersey was changed after this thumbnail was made
        from PIL import Image
        with Image.open(dest) as im:
            if im.format == "JPEG" and im.width == THUMB_WIDTH:
                return im.size
    except OSError:
        pass
    return None


CHECKPOINT_EVERY = 200   # during a big run, save progress and update the page every this many jerseys


def sync_league(league_id, league, manifest, dry_run, report):
    prefix = "(dry run) " if dry_run else ""
    problems = []
    desired, seasons, placeholders = plan(league_id, league, problems)
    if desired is None:
        log(f"! Can't read {league['source']} — skipping {league['name']} (see the Full Disk Access note)")
        return False, None
    settings = f"thumb{THUMB_WIDTH}|q{JPEG_QUALITY}"
    out_dir = os.path.join(SITE_DIR, "images", "jersey-numbers", league_id)   # its own folder: images/jerseys holds your uniform templates

    to_copy, waiting, adopted_count = [], 0, 0
    for dest, d in desired.items():
        rec = manifest.get(dest) or {}
        if d["placeholder"]:
            if not (rec.get("status") == "ok" and os.path.exists(dest)):
                waiting += 1      # new and not downloaded: ask iCloud for it, copy it next run
                if not dry_run and find_tool("brctl"):
                    subprocess.run([find_tool("brctl"), "download", d["src"]], capture_output=True)
            continue
        try:
            st = os.stat(d["src"])
        except OSError:
            continue
        if 0 <= time.time() - st.st_mtime < SETTLE_SECONDS:   # (a date in the future counts as settled)
            waiting += 1
            continue
        sig = [d["src"], st.st_mtime, st.st_size, settings]
        if rec.get("sig") == sig and (rec.get("status") == "failed" or
                                      os.path.exists(dest)):
            continue
        adopted = adopt_thumb(dest, st)
        if adopted:
            # A thumbnail made by an earlier run that stopped before saving its records:
            # keep it - no need to download the jersey from iCloud again
            w, h = adopted
            added = rec.get("added") or int(getattr(st, "st_birthtime", st.st_mtime))
            manifest[dest] = {"sig": sig, "status": "ok", "w": w, "h": h, "added": added}
            adopted_count += 1
            continue
        to_copy.append((dest, d, sig, st))

    # Mirror: anything in images/jersey-numbers/<league>/ that isn't wanted any more goes
    wanted = set(desired)       # anything else there (e.g. the old full-size copies and thumbs/ folders) goes
    to_remove = []
    if os.path.isdir(out_dir):
        for root, dirs, files in os.walk(out_dir):
            for n in files:
                p = os.path.join(root, n)
                if p not in wanted and not n.startswith("."):
                    to_remove.append(p)

    changed = bool(adopted_count)
    if adopted_count and not dry_run:
        log(f"Kept {adopted_count} thumbnail(s) already made by an earlier run (nothing downloaded for those)")
    copied = 0
    data_path = os.path.join(SITE_DIR, "data", f"jersey-numbers-{league_id}.js")

    def checkpoint():
        """Saves what's done so far, so a run that's stopped (Mac asleep, Terminal closed,
        a crash) loses nothing, and the page already shows the jerseys finished so far."""
        save_manifest(manifest)
        text, n = data_file(league_id, league, desired, seasons, manifest)
        write_if_changed(data_path, text)
        return n

    # Newest jerseys first, so today's are on the page within a minute even while a big run
    # is still working through older seasons
    def newest_first(x):
        dest, d, sig, st = x
        return (d["date"] or datetime.fromtimestamp(getattr(st, "st_birthtime", st.st_mtime)).strftime("%Y-%m-%d"), dest)
    for dest, d, sig, st in sorted(to_copy, key=newest_first, reverse=True):
        if dry_run:
            copied += 1
            continue
        try:
            w, h = make_thumb(d["src"], dest)
        except Exception as e:
            if isinstance(e, OSError) and e.errno in (errno.EDEADLK, errno.EAGAIN, errno.EBUSY,
                                                      errno.ETIMEDOUT, errno.EINTR, errno.EPERM):
                if find_tool("brctl"):
                    subprocess.run([find_tool("brctl"), "download", d["src"]], capture_output=True)
                log(f"  {os.path.basename(d['src'])} is still downloading from iCloud — will copy it on the next run")
                manifest.pop(dest, None)
            else:
                log(f"  ! couldn't copy {os.path.basename(d['src'])}: {e} — will try again when the file changes")
                manifest[dest] = {"sig": sig, "status": "failed"}
            changed = True
            continue
        old = manifest.get(dest) or {}
        added = old.get("added") or int(getattr(st, "st_birthtime", st.st_mtime))
        manifest[dest] = {"sig": sig, "status": "ok", "w": w, "h": h, "added": added}
        copied += 1
        changed = True
        if len(to_copy) <= 40:
            log(f"{prefix}iCloud -> {os.path.relpath(dest, SITE_DIR)}")
        elif copied % CHECKPOINT_EVERY == 0:
            n = checkpoint()
            log(f"  ... {copied} of {len(to_copy)} done; page updated ({n} jersey(s) on it so far)")
    if len(to_copy) > 40:
        per = {}
        for dest, d, _, _ in to_copy:
            per[d["season"]] = per.get(d["season"], 0) + 1
        for s, n in sorted(per.items()):
            log(f"{prefix}{league['name']} {s}: {n} jersey(s) {'to copy' if dry_run else 'copied'}")
    for p in sorted(to_remove):
        if not dry_run:
            try:
                os.remove(p)
            except OSError as e:
                log(f"  ! couldn't remove {os.path.relpath(p, SITE_DIR)}: {e}")
            manifest.pop(p, None)
            changed = True
        if len(to_remove) <= 40:
            log(f"{prefix}Removed: {os.path.relpath(p, SITE_DIR)}")
    if len(to_remove) > 40:
        log(f"{prefix}Removed {len(to_remove)} file(s) that aren't needed any more (old copies, renamed or deleted jerseys)")
    if not dry_run:
        # empty season folders left behind
        for root, dirs, files in os.walk(out_dir, topdown=False):
            try:
                if root != out_dir and not os.listdir(root):
                    os.rmdir(root)
            except OSError:
                pass

    report.append(f"== {league['name']}")
    report.extend(f"  {p}" for p in problems) if problems else report.append("  nothing to look at")
    if placeholders:
        report.append(f"  ({placeholders} file(s) aren't downloaded to this Mac right now; their site copies are kept)")

    count = None
    if not dry_run:
        text, count = data_file(league_id, league, desired, seasons, manifest)
        if write_if_changed(data_path, text):
            changed = True
            log(f"Updated {os.path.relpath(data_path, SITE_DIR)}: {count} jersey(s)")
    if dry_run:
        per = {}
        for d in desired.values():
            per[d["season"]] = per.get(d["season"], 0) + 1
        for s in sorted(seasons, key=lambda s: s["order"]):
            log(f"(dry run) {s['label']:<24} {per.get(s['key'], 0):>6} jersey(s)")
        log(f"(dry run) {league['name']}: {len(desired)} jersey(s) in all; {copied} to copy, "
            f"{len(to_remove)} to remove, {waiting} waiting")
        if problems:
            log(f"(dry run) {len(problems)} name(s) to look at — listed in {os.path.basename(REPORT_FILE)}")
        size = estimate(desired)
        if size:
            amount = f"{size / 1e9:.2f} GB" if size >= 1e9 else f"{size / 1e6:.0f} MB"
            log(f"(dry run) The site copies would take about {amount} "
                f"({size / max(1, len(desired)) / 1e3:.0f} KB a jersey)")
    if changed and not dry_run and (copied or to_remove):
        notify(f"{league['name']} jerseys updated", ", ".join(filter(None, [
            f"{copied} added" if copied else "",
            f"{len(to_remove)} removed" if to_remove else ""])))
    return changed, count


def main():
    dry_run = "--dry-run" in sys.argv
    lock = open(os.path.join(TOOL_DIR, ".jersey-sync.lock"), "w")
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        print("Another jersey sync run is still going — leaving it to finish.")
        return 0
    if not os.path.isdir(SITE_DIR):
        log(f"! Site folder not found: {SITE_DIR}")
        return 1
    try:
        import PIL  # noqa: F401
    except ImportError:
        log("! Pillow isn't installed — install it with:  python3 -m pip install pillow")
        return 1
    try:
        manifest = json.load(open(MANIFEST, encoding="utf-8"))
    except (OSError, ValueError):
        manifest = {}

    report, leagues, any_change = [], [], False
    for league_id, league in LEAGUES.items():
        try:
            changed, count = sync_league(league_id, league, manifest, dry_run, report)
        except Exception:
            log(f"! {league['name']}: the run stopped with an error:\n{traceback.format_exc()}")
            changed, count = True, None
            if not dry_run:
                save_manifest(manifest)       # keep what was finished before the error
            continue
        any_change |= changed
        if count or os.path.exists(os.path.join(SITE_DIR, "data", f"jersey-numbers-{league_id}.js")):
            leagues.append({"id": league_id, "name": league["name"], "file": f"data/jersey-numbers-{league_id}.js"})
    if dry_run:
        write_if_changed(REPORT_FILE, "\n".join(report) + "\n")
        return 0
    if any_change:
        save_manifest(manifest)
    write_if_changed(REPORT_FILE, "\n".join(report) + "\n")
    write_if_changed(os.path.join(SITE_DIR, "data", "jersey-numbers-leagues.js"),
                     "window.JERSEY_LEAGUES = " + json.dumps(leagues) + ";\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
