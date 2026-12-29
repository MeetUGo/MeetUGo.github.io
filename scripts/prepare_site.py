#!/usr/bin/env python3
"""Assemble the public GitHub Pages artifact without publishing source/archive files."""
from __future__ import annotations

import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def copy_file(source: Path, output: Path) -> None:
    if not source.is_file():
        raise SystemExit(f"Required site file is missing: {source.relative_to(ROOT)}")
    destination = output / source.relative_to(ROOT)
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, destination)


def assemble(output: Path) -> None:
    output = output.resolve()
    build_dir = (ROOT / "_site").resolve()
    if output == ROOT or output in ROOT.parents:
        raise SystemExit("Output directory cannot be the repository root or one of its parents")
    if ROOT in output.parents and output != build_dir:
        raise SystemExit("When writing inside the checkout, output must be the generated _site directory")
    if output.exists():
        if output != build_dir:
            raise SystemExit(f"Refusing to replace an existing directory: {output}")
        shutil.rmtree(output)
    output.mkdir(parents=True, exist_ok=True)

    required = [
        ROOT / "index.html",
        ROOT / ".nojekyll",
        ROOT / "app/meetugo-mark.png",
        ROOT / "app/icon.svg",
        ROOT / "app/favicon.ico",
        ROOT / "app/favicon-16x16.png",
        ROOT / "app/favicon-32x32.png",
        ROOT / "app/apple-touch-icon.png",
        ROOT / "assets/site.css",
        ROOT / "assets/site.js",
        ROOT / "assets/contact-telegram.jpg",
        ROOT / "prototype/index.html",
        ROOT / "prototype/prototype.css",
        ROOT / "prototype/prototype.js",
        ROOT / "prototype/flows.html",
        ROOT / "prototype/flows.css",
        ROOT / "docs/doc.css",
    ]
    required.extend(sorted((ROOT / "prototype/wireframes").glob("*.svg")))
    required.extend(sorted((ROOT / "docs").rglob("*.html")))

    if len(list((ROOT / "docs").rglob("*.html"))) < 1:
        raise SystemExit("No generated HTML documents found under docs/")
    if len(list((ROOT / "prototype/wireframes").glob("*.svg"))) != 10:
        raise SystemExit("Expected five bilingual SVG wireframes under prototype/wireframes/")

    for source in required:
        copy_file(source, output)

    print(f"Assembled {len(required)} public site files in {output}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "_site", help="artifact output directory")
    args = parser.parse_args()
    assemble(args.output)


if __name__ == "__main__":
    main()
