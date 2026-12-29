#!/usr/bin/env python3
"""Render the Markdown decision pack as self-contained static GitHub Pages documents.

Build locally with:
    python3 -m pip install -r requirements-docs.txt
    python3 scripts/build_docs.py
"""
from __future__ import annotations

import html
import re
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

import markdown

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
EXTENSIONS = ["tables", "fenced_code", "sane_lists", "toc"]


def relative_url(target: Path, from_dir: Path) -> str:
    return Path(__import__("os").path.relpath(target, from_dir)).as_posix()


def local_markdown_link(match: re.Match[str]) -> str:
    quote, raw_url = match.group(1), match.group(2)
    parts = urlsplit(raw_url)
    if parts.scheme or parts.netloc or parts.path.startswith(("/", "#")):
        return match.group(0)
    if not parts.path.lower().endswith(".md"):
        return match.group(0)
    new_path = parts.path[:-3] + ".html"
    return f"href={quote}{urlunsplit((parts.scheme, parts.netloc, new_path, parts.query, parts.fragment))}{quote}"


def document_language(path: Path) -> tuple[str, str]:
    name = path.name
    if ".en." in name:
        return "en", "English"
    if ".zh-TW." in name:
        return "zh-Hant", "繁體中文"
    return "zh-Hant", "繁中 / English"


def language_pair(path: Path) -> Path | None:
    name = path.name
    if name.endswith(".zh-TW.md"):
        candidate = path.with_name(name[:-len(".zh-TW.md")] + ".en.md")
    elif name.endswith(".en.md"):
        candidate = path.with_name(name[:-len(".en.md")] + ".zh-TW.md")
    else:
        return None
    return candidate if candidate.exists() else None


def choose_index(source: Path) -> Path:
    local_index = source.parent / "README.md"
    if local_index.exists() and local_index != source:
        return local_index.with_suffix(".html")
    return DOCS / "README.html"


def render(source: Path) -> Path:
    relative = source.relative_to(DOCS)
    destination = source.with_suffix(".html")
    source_text = source.read_text(encoding="utf-8")
    title_match = re.search(r"^#\s+(.+?)\s*$", source_text, re.MULTILINE)
    title = title_match.group(1) if title_match else source.stem.replace("-", " ")
    lang, lang_label = document_language(source)
    is_status_document = source.stem.startswith("current-status.")
    is_document_index = source == DOCS / "README.md"
    if is_status_document:
        page_description = (
            f"MeetUGo current product status, roadmap, security notes, and AI-agent handoff — {title}"
            if lang == "en"
            else f"MeetUGo 目前產品狀況、未來規劃、安全說明與 AI agent 交接 — {title}"
        )
        page_kicker = "CURRENT PRODUCT STATUS · AI-AGENT HANDOFF" if lang == "en" else "目前產品狀況 · AI agent 交接"
        page_endnote = (
            "This is a maintained status record, not a delivery commitment. Verify the current repository and deployment before acting."
            if lang == "en"
            else "本頁是持續維護的狀況紀錄，不是交付承諾。採取行動前請先核對目前 repository 與部署狀態。"
        )
    elif is_document_index:
        page_description = "MeetUGo documentation index, current product status, and proposal archive"
        page_kicker = "DOCUMENTATION INDEX · 文件索引"
        page_endnote = "Use the current-status pages for implemented features and next steps; proposal documents are hypotheses unless verified. / 已實作功能與下一步請以產品現況文件為準；提案內容未經驗證前皆是假設。"
    else:
        page_description = f"MeetUGo 2.0 project proposal document — {title}"
        page_kicker = (
            "PROJECT PROPOSAL · " + lang_label.upper()
            if lang == "en"
            else "項目提案 · " + lang_label
        )
        page_endnote = (
            "MeetUGo 2.0 is a proposal. Market and business claims are hypotheses unless independently verified."
            if lang == "en"
            else "MeetUGo 2.0 仍是提案；市場與商業主張除非另有核實，皆應視為假設。"
        )

    converter = markdown.Markdown(extensions=EXTENSIONS, output_format="html5")
    body = converter.convert(source_text)
    body = re.sub(r"href=([\"'])([^\"']+)\1", local_markdown_link, body)

    root_url = relative_url(ROOT / "index.html", destination.parent)
    index_url = relative_url(choose_index(source), destination.parent)
    counterpart = language_pair(source)
    pair_link = ""
    if counterpart:
        counterpart_url = relative_url(counterpart.with_suffix(".html"), destination.parent)
        pair_label = "繁體中文" if lang == "en" else "English"
        pair_link = f'<a class="doc-language" href="{html.escape(counterpart_url, quote=True)}">{pair_label}</a>'
    css_url = relative_url(DOCS / "doc.css", destination.parent)
    app_assets_url = relative_url(ROOT / "app", destination.parent)

    page = f'''<!doctype html>
<html lang="{html.escape(lang, quote=True)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fbf8f2">
  <meta name="description" content="{html.escape(page_description, quote=True)}">
  <title>{html.escape(title)} · MeetUGo 2.0</title>
  <link rel="icon" type="image/svg+xml" href="{html.escape(app_assets_url + '/icon.svg', quote=True)}">
  <link rel="icon" type="image/png" sizes="32x32" href="{html.escape(app_assets_url + '/favicon-32x32.png', quote=True)}">
  <link rel="icon" type="image/png" sizes="16x16" href="{html.escape(app_assets_url + '/favicon-16x16.png', quote=True)}">
  <link rel="shortcut icon" href="{html.escape(app_assets_url + '/favicon.ico', quote=True)}">
  <link rel="apple-touch-icon" sizes="180x180" href="{html.escape(app_assets_url + '/apple-touch-icon.png', quote=True)}">
  <link rel="stylesheet" href="{html.escape(css_url, quote=True)}">
</head>
<body>
  <header class="doc-header">
    <a class="doc-brand" href="{html.escape(root_url, quote=True)}"><img class="doc-brand-mark" src="{html.escape(app_assets_url + '/meetugo-mark.png', quote=True)}" width="29" height="29" alt=""><span>MeetUGo 2.0</span></a>
    <nav aria-label="Document navigation">
      <a href="{html.escape(root_url, quote=True)}">{'Project overview' if lang == 'en' else '項目介紹'}</a>
      <a href="{html.escape(index_url, quote=True)}">{'Documents' if lang == 'en' else '文件索引'}</a>
      {pair_link}
    </nav>
  </header>
  <main class="doc-main">
    <div class="doc-kicker">{page_kicker}</div>
    <article class="markdown-body">{body}</article>
    <div class="doc-endnote">{html.escape(page_endnote)}</div>
  </main>
</body>
</html>
'''
    clean_page = "\n".join(line.rstrip() for line in page.splitlines()) + "\n"
    destination.write_text(clean_page, encoding="utf-8")
    print(f"{relative} -> {destination.relative_to(ROOT)}")
    return destination


def main() -> None:
    sources = sorted(DOCS.rglob("*.md"))
    if not sources:
        raise SystemExit("No Markdown documents found under docs/")
    for source in sources:
        render(source)


if __name__ == "__main__":
    main()
