#!/usr/bin/env python3
"""
Publishes the Triple-A Chronicle to the website.

    python3 build.py                     # today's page (yesterday's box scores)
    python3 build.py --date 2027-04-08   # a particular day
    python3 build.py --push              # ...then run logos-autopush.sh so it goes live now

Writes, in ~/logos-site/chronicle/aaa/:
    2027-04-08.html   one page per day (kept as an archive)
    index.html        the newest day
    archive.json      the list of days, for the previous/next links
    static/           style.css (with the font paths fixed), aaa.css, fonts

A day with no Triple-A games (the offseason, the All-Star break) is skipped, so the
daily job can stay on all year.
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from flask import render_template  # noqa: E402

import app as chronicle  # noqa: E402

SITE_DIR = os.path.expanduser("~/logos-site")
OUT_DIR = os.path.join(SITE_DIR, "chronicle", "aaa")
# The MLB Chronicle's fonts - the Triple-A page uses the same ones
FONTS_DIR = os.path.join(SITE_DIR, "chronicle-src", "mlb", "static", "fonts")
AUTOPUSH = os.path.expanduser("~/logos-autopush.sh")

ARCHIVE_JS = r"""// Previous / next day links for the Triple-A Chronicle
(async () => {
  const nav = document.getElementById('daynav');
  if (!nav) return;
  const day = nav.dataset.date;
  let days = [];
  try { days = await (await fetch('archive.json', { cache: 'no-cache' })).json(); } catch (e) { return; }
  const i = days.indexOf(day);
  const label = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const prev = i > 0 ? days[i - 1] : null, next = i >= 0 && i < days.length - 1 ? days[i + 1] : null;
  nav.innerHTML =
    (prev ? `<a href="${prev}.html">← ${label(prev)}</a>` : '') +
    `<select aria-label="Choose a day">${[...days].reverse().map(d =>
      `<option value="${d}"${d === day ? ' selected' : ''}>${label(d)}, ${d.slice(0, 4)}</option>`).join('')}</select>` +
    (next ? `<a href="${next}.html">${label(next)} →</a>` : '');
  nav.querySelector('select').onchange = e => { location.href = e.target.value + '.html'; };
})();
"""


def write_if_changed(path, data, binary=False):
    mode = "rb" if binary else "r"
    try:
        with open(path, mode, **({} if binary else {"encoding": "utf-8"})) as f:
            if f.read() == data:
                return False
    except OSError:
        pass
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "wb" if binary else "w", **({} if binary else {"encoding": "utf-8"})) as f:
        f.write(data)
    os.replace(tmp, path)
    return True


def copy_assets():
    """style.css (font paths made relative), aaa.css and the fonts it uses."""
    static_out = os.path.join(OUT_DIR, "static")
    css = open(os.path.join(HERE, "static", "style.css"), encoding="utf-8").read()
    fonts = sorted(set(re.findall(r"url\('/static/fonts/([^']+)'\)", css)))
    css = css.replace("url('/static/fonts/", "url('fonts/")
    write_if_changed(os.path.join(static_out, "style.css"), css)
    write_if_changed(os.path.join(static_out, "aaa.css"),
                     open(os.path.join(HERE, "static", "aaa.css"), encoding="utf-8").read())
    write_if_changed(os.path.join(OUT_DIR, "archive.js"), ARCHIVE_JS)
    missing = []
    for name in fonts:
        src, dest = os.path.join(FONTS_DIR, name), os.path.join(static_out, "fonts", name)
        if os.path.exists(dest):
            continue
        if os.path.exists(src):
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            shutil.copy2(src, dest)
        else:
            missing.append(name)
    if missing:
        print(f"  ! fonts not found in {FONTS_DIR} (the page falls back to Georgia/sans-serif): {', '.join(missing)}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", help="the page's date, YYYY-MM-DD (default: today, Pacific time)")
    ap.add_argument("--push", action="store_true", help="run logos-autopush.sh afterwards")
    ap.add_argument("--force", action="store_true", help="publish even if there were no games")
    args = ap.parse_args()

    paper = date.fromisoformat(args.date) if args.date else chronicle.paper_date_today()
    print(f"Triple-A Chronicle for {paper} (box scores from the day before)")
    try:
        ctx = chronicle.build_context(paper)
    except Exception as e:
        print(f"  ! couldn't get the box scores: {e}")
        return 1
    if not ctx["boxscores"] and not args.force:
        print("  No Triple-A games that day - nothing published.")
        return 0

    ctx.update(static="static/", published=True)
    with chronicle.app.test_request_context():
        html = render_template("index.html", **ctx)

    os.makedirs(OUT_DIR, exist_ok=True)
    copy_assets()
    day_file = os.path.join(OUT_DIR, f"{paper.isoformat()}.html")
    write_if_changed(day_file, html)
    days = sorted(f[:-5] for f in os.listdir(OUT_DIR) if re.fullmatch(r"\d{4}-\d{2}-\d{2}\.html", f))
    latest = days[-1]
    shutil.copyfile(os.path.join(OUT_DIR, f"{latest}.html"), os.path.join(OUT_DIR, "index.html"))
    write_if_changed(os.path.join(OUT_DIR, "archive.json"), json.dumps(days))
    print(f"  Wrote {os.path.relpath(day_file, SITE_DIR)} ({ctx['game_count']} games)"
          + ("" if latest != paper.isoformat() else " and index.html"))

    if args.push:
        if os.path.exists(AUTOPUSH):
            subprocess.run(["/bin/bash", AUTOPUSH])
        else:
            print(f"  ! {AUTOPUSH} not found - not pushed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
