#!/usr/bin/env python3
"""Triple-A pages: every logo with "throwback" in its name goes to the Throwback section,
not just ones with a design year like "1942 ... throwback". (MLB pages aren't touched.)
Headings: the design year ("1942 throwback", "'93" counts as 1993), else the name before
"throwback" ("Diablos throwback", "Powder blue throwback"), else just "Throwback".
Theme night throwbacks (Tacoma Giants) stay in Theme Night. "Throwback weekend" stays out.
Keeps a .bak of each page it changes. Safe to run again.

  python3 fix_aaa_throwbacks.py --check   # list what would change
  python3 fix_aaa_throwbacks.py           # change the pages
"""
import glob, os, re, shutil, sys

SITE = os.path.expanduser("~/logos-site")
MARK = "// THROWBACK_GROUPS v3"
NEW_BLOCK = MARK + r""": grouped by design year (or the name before "throwback"), then by the year worn
const throwbackFiles = [];
function queueThrowback(fileName) { throwbackFiles.push(fileName); }
document.addEventListener('DOMContentLoaded', () => {
    const section = document.getElementById('throwback');
    if (!section || !throwbackFiles.length) return;
    section.classList.remove('grid');
    const tidy = t => t.replace(/logo\d*/gi, '').replace(/\s+/g, ' ').trim();
    const cap = t => t ? t[0].toUpperCase() + t.slice(1) : '';
    const groups = new Map();          // heading -> {year, rows: Map(years worn -> [cards])}
    for (const fileName of throwbackFiles) {
        const base = fileName.replace(/\.png$/i, '');
        const end = base.match(/\s(\d{4}(?:-(?:\d{4}|present))?(?:,\s*\d{4}(?:-(?:\d{4}|present))?)*)\s*$/i);
        let namePart = end ? base.slice(0, end.index) : base;
        const worn = end ? end[1] : '';
        // Design year: "1942" / "1990s", or "'93" = 1993
        let year = '', m = namePart.match(/\b(\d{4}s?)\b/);
        if (m) { year = m[1]; namePart = namePart.replace(m[0], ' '); }
        else if ((m = namePart.match(/['‘’](\d{2})\b/))) {
            const yy = parseInt(m[1]); year = String(yy > 30 ? 1900 + yy : 2000 + yy);
            namePart = namePart.replace(m[0], ' ');
        }
        const tb = namePart.match(/throwback/i);
        const before = tb ? tidy(namePart.slice(0, tb.index)) : '';
        const after = tidy(tb ? namePart.slice(tb.index + tb[0].length) : namePart);
        let heading, label;
        if (year) { heading = year + ' throwback'; label = tidy(before + ' ' + after); }
        else if (before) { heading = cap(before) + ' throwback'; label = after; }
        else { heading = 'Throwback'; label = after; }
        label = cap(label);
        const card = `
        <div class="logo-card" onclick="openLightbox('${path}${fileName}')">
            <div class="logo-image-wrapper">
                <img src="${path}${fileName}" alt="${base}" loading="lazy">
            </div>
            <div class="logo-caption">
                <div class="logo-name">${label}</div>
            </div>
        </div>`;
        if (!groups.has(heading)) groups.set(heading, { year: parseInt(year) || Infinity, rows: new Map() });
        const rows = groups.get(heading).rows;
        if (!rows.has(worn)) rows.set(worn, []);
        rows.get(worn).push(card);
    }
    const byYear = (a, b) => (a === '') - (b === '') || parseInt(a) - parseInt(b) || a.localeCompare(b);
    const firstWorn = h => Math.min(...[...groups.get(h).rows.keys()].map(w => parseInt(w) || Infinity));
    // Design-year headings first (oldest design first), then the rest by when they were first worn
    const order = [...groups.keys()].sort((a, b) => groups.get(a).year - groups.get(b).year
        || firstWorn(a) - firstWorn(b) || a.localeCompare(b));
    section.innerHTML = order.map(h =>
        `\n    <h3 class="identity-header">${h}</h3>` +
        [...groups.get(h).rows.keys()].sort(byYear).map(w => `
    <div class="year-row-label">${w}</div>
    <div class="grid">${groups.get(h).rows.get(w).join('')}</div>`).join('')
    ).join('');
});
"""
OLD_BLOCK = re.compile(r"// THROWBACK_GROUPS v\d.*?\n\}\);\n", re.S)
ROUTE_OLD = '(lowerName.includes("throwback") && throwbackHasYear(fileName) && !lowerName.includes("throwback weekend"))'
ROUTE_NEW = '(lowerName.includes("throwback") && !lowerName.includes("throwback weekend"))'

def patch(text):
    if MARK in text:
        return None, "already done"
    if ROUTE_OLD not in text or not OLD_BLOCK.search(text):
        return None, "doesn't have the usual throwback code, skipped" if "throwback" in text.lower() else None
    text = text.replace(ROUTE_OLD, ROUTE_NEW)
    return OLD_BLOCK.sub(lambda _: NEW_BLOCK, text, count=1), "patched"

def main():
    check = "--check" in sys.argv
    n = 0
    for page in sorted(glob.glob(os.path.join(SITE, "images", "triple-a", "*.html"))):
        new, what = patch(open(page, encoding="utf-8").read())
        if what is None:
            continue
        name = os.path.basename(page)
        if new is None:
            print(f"  {name}: {what}"); continue
        if not check:
            shutil.copy2(page, page + ".bak")
            open(page, "w", encoding="utf-8").write(new)
        n += 1
        print(f"  {name}: {'would patch' if check else 'patched'}")
    print(f"{n} page(s) {'to patch' if check else 'patched'}")

if __name__ == "__main__":
    main()
