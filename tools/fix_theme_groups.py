#!/usr/bin/env python3
"""Theme night / Copa sections: every logo with the same name goes under one heading,
even when it was worn in different years (e.g. Toledo Mud Crawlers 2019 and 2025-present).
Before, a later year's row was added wherever the page happened to be, often under another
team's heading. Patches every team page under ~/logos-site/images. Safe to run again.

  python3 fix_theme_groups.py           # patch the pages (keeps a .bak of each)
  python3 fix_theme_groups.py --check   # only list what would change
"""
import glob, os, re, shutil, sys

SITE = os.path.expanduser("~/logos-site")
MARK = "// THEME_GROUPS v1"
HELPER = MARK + r""": theme night / Copa logos grouped by name, then by the years worn
const themeGroups = {};          // section id -> Map(name key -> {title, rows: Map(years -> [cards])})
function queueThemeGroup(sectionId, identity, years, card) {
    const groups = themeGroups[sectionId] = themeGroups[sectionId] || new Map();
    const key = identity.toLowerCase().replace(/\s+/g, ' ').trim();   // "Toledo Mud Crawlers" = "Toledo mud  Crawlers"
    if (!groups.has(key)) groups.set(key, { title: identity.replace(/\s+/g, ' ').trim(), rows: new Map() });
    const rows = groups.get(key).rows;
    if (!rows.has(years)) rows.set(years, []);
    rows.get(years).push(card);
}
document.addEventListener('DOMContentLoaded', () => {
    const byYear = (a, b) => (a === '') - (b === '') || parseInt(a) - parseInt(b) || a.localeCompare(b);
    for (const [sectionId, groups] of Object.entries(themeGroups)) {
        const section = document.getElementById(sectionId);
        if (!section) continue;
        // Names are listed by the first year they were worn, then alphabetically
        const firstWorn = g => Math.min(...[...g.rows.keys()].map(y => parseInt(y) || Infinity));
        const names = [...groups.values()].sort((a, b) => firstWorn(a) - firstWorn(b) || a.title.localeCompare(b.title));
        section.innerHTML = names.map(g =>
            `\n    <h3 class="identity-header">${g.title}</h3>` +
            [...g.rows.keys()].sort(byYear).map(y => `
    <div class="year-row-label">${y}</div>
    <div class="grid">${g.rows.get(y).join('')}</div>`).join('')
        ).join('');
    }
});
"""
BRANCH = re.compile(
    r'(\n[ \t]*if \(lowerName\.includes\("theme night"\) \|\| lowerName\.includes\("copa"\)\) \{\n)'
    r'(.*?)'
    r'(\n[ \t]*\} else \{)', re.S)
NEW_BODY = ('        const targetId = lowerName.includes("theme night") ? \'theme-night\' : \'copa\';\n'
            '        // grouped and drawn by THEME_GROUPS once the page has loaded\n'
            '        queueThemeGroup(targetId, identity, yearText, cleanCardHtml);')
PATH_LINE = re.compile(r'(\n[ \t]*const path = "[^"]*";[^\n]*\n)')

def patch(text):
    if MARK in text:
        return None, "already done"
    m = BRANCH.search(text)
    if not m or "cleanCardHtml" not in m.group(2):
        return None, None
    text = text[:m.start(2)] + NEW_BODY + text[m.end(2):]
    p = PATH_LINE.search(text)
    if not p:
        return None, "no 'const path' line, skipped"
    return text[:p.end()] + HELPER + text[p.end():], "patched"

def main():
    check = "--check" in sys.argv
    pages = sorted(glob.glob(os.path.join(SITE, "images", "**", "*.html"), recursive=True))
    done = 0
    for page in pages:
        text = open(page, encoding="utf-8").read()
        new, what = patch(text)
        if what is None:
            continue
        rel = os.path.relpath(page, SITE)
        if new is None:
            print(f"  {rel}: {what}"); continue
        if not check:
            shutil.copy2(page, page + ".bak")
            with open(page, "w", encoding="utf-8") as f:
                f.write(new)
        done += 1
        print(f"  {rel}: {'would patch' if check else 'patched'}")
    print(f"{done} page(s) {'to patch' if check else 'patched'}")

if __name__ == "__main__":
    main()
