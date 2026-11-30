#!/usr/bin/env python3
"""
Lay out a section by year, the way the Triple-A theme nights show their
year rows: the year(s) it was worn in smaller text, and under each logo just
the uniform element.

  Players Weekend
      2017:  Hat | Jersey
      2018:  Hat
      2019:  Batting helmet | Hat | Jersey

The section heading already says what it is, so the words in REMOVE are
taken out of each caption ("Players Weekend hat logo 2017" -> "Hat").
Add a line to SECTIONS to lay out another section the same way.
Needs the section to exist first (add_sections.py).

Safe to run more than once; sections already laid out are skipped. Every
file it changes is backed up to tools/backups/ first.

Usage:
  python3 group_by_year.py --dry-run
  python3 group_by_year.py
"""

import json
import os
import re
import shutil
import sys
from datetime import datetime

SITE_DIR = "/Users/luke/logos-site"
TOOL_DIR = os.path.dirname(os.path.abspath(__file__))
BACKUP_DIR = os.path.join(TOOL_DIR, "backups")

# (league folder in images/, section id, words removed from each caption,
#  optional: only files matching this go in year rows, and a title above those rows)
SECTIONS = [
    ("mlb-teams", "players-weekend", r"player['’]?s['’]? weekend"),
    # Championship: Gold Collection elements and World Series champions patches
    # go under a "Gold Collection" heading in year rows; anything else
    # (e.g. a World Series anniversary logo) stays above as regular cards.
    ("mlb-teams", "championship", r"gold collection", r"gold collection|world series champion", "Gold Collection"),
]

PATH_LINE = re.compile(r"""(const\s+path\s*=\s*["'][./]*images/([^/"']+)/[^"']*["'];?[ \t]*\n)""")

HELPERS = r"""// YEAR_ROW_GROUPS v2: some sections (or part of one) are laid out by the year worn
const yearRowFiles = {};
const yearRowRemove = {};
const yearRowTitle = {};
function queueYearRow(sectionId, fileName, remove, title) {
    (yearRowFiles[sectionId] = yearRowFiles[sectionId] || []).push(fileName);
    yearRowRemove[sectionId] = remove;
    if (title) yearRowTitle[sectionId] = title;
}
document.addEventListener('DOMContentLoaded', () => {
    for (const [sectionId, files] of Object.entries(yearRowFiles)) {
        const section = document.getElementById(sectionId);
        if (!section) continue;
        const others = section.innerHTML.trim();   // cards in this section that aren't laid out by year
        section.classList.remove('grid');
        const rows = new Map();
        for (const fileName of files) {
            const base = fileName.replace(/\.png$/i, '');
            const end = base.match(/\s(\d{4}(?:-(?:\d{4}|present))?(?:,\s*\d{4}(?:-(?:\d{4}|present))?)*)\s*$/i);
            const worn = end ? end[1] : '';
            let label = end ? base.slice(0, end.index) : base;
            if (yearRowRemove[sectionId]) label = label.replace(new RegExp(yearRowRemove[sectionId], 'ig'), '');
            label = label.replace(/logo\d*/gi, '').replace(/\s+/g, ' ').trim();
            label = label ? label[0].toUpperCase() + label.slice(1) : '';
            const card = `
        <div class="logo-card" onclick="openLightbox('${path}${fileName}')">
            <div class="logo-image-wrapper">
                <img src="${path}${fileName}" alt="${base}" loading="lazy">
            </div>
            <div class="logo-caption">
                <div class="logo-name">${label}</div>
            </div>
        </div>`;
            if (!rows.has(worn)) rows.set(worn, []);
            rows.get(worn).push(card);
        }
        const byYear = (a, b) => (a === '') - (b === '') || parseInt(a) - parseInt(b) || a.localeCompare(b);
        section.innerHTML = (others ? `<div class="grid">${others}</div>` : '') +
            (yearRowTitle[sectionId] ? `<h3 class="identity-header">${yearRowTitle[sectionId]}</h3>` : '') +
            [...rows.keys()].sort(byYear).map(w => `
    <div class="year-row-label">${w}</div>
    <div class="grid">${rows.get(w).join('')}</div>`).join('');
    }
});
"""

OLD_HELPERS = r"""// YEAR_ROW_GROUPS v1: some sections are laid out by the year worn
const yearRowFiles = {};
const yearRowRemove = {};
function queueYearRow(sectionId, fileName, remove) {
    (yearRowFiles[sectionId] = yearRowFiles[sectionId] || []).push(fileName);
    yearRowRemove[sectionId] = remove;
}
document.addEventListener('DOMContentLoaded', () => {
    for (const [sectionId, files] of Object.entries(yearRowFiles)) {
        const section = document.getElementById(sectionId);
        if (!section) continue;
        section.classList.remove('grid');
        const rows = new Map();
        for (const fileName of files) {
            const base = fileName.replace(/\.png$/i, '');
            const end = base.match(/\s(\d{4}(?:-(?:\d{4}|present))?(?:,\s*\d{4}(?:-(?:\d{4}|present))?)*)\s*$/i);
            const worn = end ? end[1] : '';
            let label = end ? base.slice(0, end.index) : base;
            if (yearRowRemove[sectionId]) label = label.replace(new RegExp(yearRowRemove[sectionId], 'ig'), '');
            label = label.replace(/logo\d*/gi, '').replace(/\s+/g, ' ').trim();
            label = label ? label[0].toUpperCase() + label.slice(1) : '';
            const card = `
        <div class="logo-card" onclick="openLightbox('${path}${fileName}')">
            <div class="logo-image-wrapper">
                <img src="${path}${fileName}" alt="${base}" loading="lazy">
            </div>
            <div class="logo-caption">
                <div class="logo-name">${label}</div>
            </div>
        </div>`;
            if (!rows.has(worn)) rows.set(worn, []);
            rows.get(worn).push(card);
        }
        const byYear = (a, b) => (a === '') - (b === '') || parseInt(a) - parseInt(b) || a.localeCompare(b);
        section.innerHTML = [...rows.keys()].sort(byYear).map(w => `
    <div class="year-row-label">${w}</div>
    <div class="grid">${rows.get(w).join('')}</div>`).join('');
    }
});
"""


def lay_out(text, section_id, remove, only=None, title=None):
    rule = f"document.getElementById('{section_id}').innerHTML += cardHtml;"
    args = f"{json.dumps(remove)}" + (f", {json.dumps(title)}" if title else "")
    call = f"queueYearRow('{section_id}', fileName, {args});"
    status = None
    if OLD_HELPERS.strip() in text:                       # older pages: upgrade the helper
        text = text.replace(OLD_HELPERS.strip(), HELPERS.strip(), 1)
        status = "helper updated"
    if f"queueYearRow('{section_id}'" in text:
        # already laid out: keep the call current
        new = re.sub(r"queueYearRow\('%s', fileName, [^;]*\);" % re.escape(section_id),
                     lambda m: call, text)
        if only:
            new = re.sub(r"if \(new RegExp\(\"[^\n]*?\", 'i'\)\.test\(fileName\)\) (?=queueYearRow\('%s')" % re.escape(section_id),
                         lambda m: f"if (new RegExp({json.dumps(only)}, 'i').test(fileName)) ", new)
        if new != text:
            return new, "updated"
        return (text, status) if status else (None, "already laid out")
    if f'id="{section_id}"' not in text:
        return None, "doesn't have this section (run add_sections.py first)"
    if rule not in text:
        return None, "couldn't find the section's rule"
    if only:
        repl = f"if (new RegExp({json.dumps(only)}, 'i').test(fileName)) {call} else {rule}"
    else:
        repl = call
    text = text.replace(rule, repl, 1)
    if "YEAR_ROW_GROUPS" not in text:
        m = PATH_LINE.search(text)
        text = text[:m.end()] + HELPERS + text[m.end():]
    return text, "laid out by year"


def main():
    dry_run = "--dry-run" in sys.argv
    done, problems = 0, []
    for root, dirs, files in os.walk(SITE_DIR):
        dirs[:] = [d for d in dirs if not d.startswith(".") and os.path.join(root, d) != TOOL_DIR]
        for name in sorted(files):
            if not name.endswith(".html"):
                continue
            page = os.path.join(root, name)
            text = open(page, encoding="utf-8").read()
            m = PATH_LINE.search(text)
            if not m:
                continue
            rel = os.path.relpath(page, SITE_DIR)
            changed = []
            for folder, section_id, remove, *extra in SECTIONS:
                if folder != m.group(2):
                    continue
                new, status = lay_out(text, section_id, remove, *extra)
                if new is None:
                    if not status.startswith("already"):
                        problems.append(f"{rel} ({section_id}): {status} — not changed")
                    continue
                text = new
                changed.append(f"{section_id} ({status})")
            if not changed:
                continue
            done += 1
            print(f"{'(dry run) ' if dry_run else ''}{rel}: {', '.join(changed)}")
            if not dry_run:
                os.makedirs(BACKUP_DIR, exist_ok=True)
                shutil.copy2(page, os.path.join(BACKUP_DIR, f"{datetime.now():%Y%m%d-%H%M%S}__{rel.replace(os.sep, '__')}"))
                with open(page, "w", encoding="utf-8") as f:
                    f.write(text)
    print(f"\n{'Would change' if dry_run else 'Changed'} {done} page(s).")
    for p in problems:
        print("  ! " + p)


if __name__ == "__main__":
    main()
