#!/usr/bin/env python3
"""Build the self-contained itch.io HTML file from the editable source.

Usage:
    python3 tools/build_single_file.py

Reads index.html, css/styles.css, vendor/three.min.js, and js/*.js in the
order index.html loads them. Writes dist/crane-tower-builder.html.
No third-party Python packages are required.
"""

from __future__ import annotations

import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist" / "crane-tower-builder.html"


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    html, replacements = re.subn(
        r'<link rel="stylesheet" href="css/styles\.css" />',
        "<style>\n" + css.rstrip() + "\n</style>",
        html,
        count=1,
    )
    if replacements != 1:
        raise SystemExit("Could not find the stylesheet link in index.html")

    def inline_script(match: re.Match[str]) -> str:
        relative_path = match.group(1)
        path = ROOT / relative_path
        if relative_path.startswith("vendor/"):
            encoded = base64.b64encode(path.read_bytes()).decode("ascii")
            return f'<script src="data:application/javascript;base64,{encoded}"></script>'
        code = path.read_text(encoding="utf-8")
        if "</script" in code.lower():
            raise SystemExit(f"{relative_path} contains a closing script tag and cannot be inlined safely")
        return "<script>\n" + code.rstrip() + "\n</script>"

    html, replacements = re.subn(
        r'<script src="((?:vendor|js)/[^"]+\.js)"></script>',
        inline_script,
        html,
    )
    if replacements == 0:
        raise SystemExit("No local script tags found in index.html")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(html, encoding="utf-8")
    print(f"Wrote {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
