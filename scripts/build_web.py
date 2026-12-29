#!/usr/bin/env python3
"""Build root index.html (GitHub Pages) from web/template.html.

Injects core.js verbatim + bundled sample CSVs, so the web app can never
silently drift from the tested core. Run after any core/template change:

    python3 scripts/build_web.py

Then run: node tests/test_gate.mjs
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main() -> int:
    template = (ROOT / "web" / "template.html").read_text(encoding="utf-8")
    core = (ROOT / "core.js").read_text(encoding="utf-8")
    meta = (ROOT / "samples" / "dataset1-real-estate-meta.csv").read_text(encoding="utf-8")
    crm = (ROOT / "samples" / "dataset1-real-estate-crm.csv").read_text(encoding="utf-8")
    for marker in ("/*__CORE_JS__*/", "__SAMPLE_META__", "__SAMPLE_CRM__"):
        if marker not in template:
            print(f"marker {marker} not found in template", file=sys.stderr)
            return 1
    html = (template.replace("/*__CORE_JS__*/", core)
                    .replace("__SAMPLE_META__", json.dumps(meta))
                    .replace("__SAMPLE_CRM__", json.dumps(crm)))
    # Self-contained guarantee: no external resources are loaded, except the
    # Inter font stylesheet (Google Fonts; system-ui fallback keeps the tool
    # fully usable offline). No lead data is ever sent anywhere.
    # (wa.me / GitHub links and the URL placeholder are user-initiated, not loads.)
    scrubbed = (html.replace('href="https://wa.me', 'href="wa-me')
                    .replace('href="https://github.com', 'href="github')
                    .replace('href="https://fonts.googleapis.com', 'href="fonts-css')
                    .replace('href="https://fonts.gstatic.com', 'href="fonts-files'))
    for bad in ('src="http', "src='http", 'href="http', "href='http",
                "@import", "url(http"):
        if bad in scrubbed:
            print(f"external resource reference found: {bad}", file=sys.stderr)
            return 1
    out = ROOT / "index.html"
    out.write_text(html, encoding="utf-8")
    print(f"built {out} ({len(html):,} bytes, core {len(core):,} bytes embedded)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
