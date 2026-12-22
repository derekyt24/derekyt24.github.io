#!/usr/bin/env python3
"""Generate the folder and file manifest included by assets/index.html."""

import json
import posixpath
import re
import struct
from pathlib import Path
from typing import Optional
from urllib.parse import quote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
OUTPUT = ROOT / "_includes" / "generated-asset-manifest.html"
SOURCE_SUFFIXES = {".css", ".html", ".js", ".json", ".md", ".xml"}
GENERATED_MANIFEST = Path("_includes/generated-asset-manifest.html")
ASSET_DIRECTORY_PAGE = Path("assets/index.html")
INCLUDE_PATTERN = re.compile(r"{%\s*(include|include_relative)\s+['\"]?([^\s%'\"]+)")
HTML_RESOURCE_PATTERN = re.compile(r"<(?:link|script)\b[^>]*(?:href|src)\s*=\s*['\"]([^'\"]+)['\"]", re.I)
CSS_IMPORT_PATTERN = re.compile(r"@import\s+(?:url\()?['\"]?([^'\")\s;]+)", re.I)
JS_MODULE_PATTERN = re.compile(r"(?:\bfrom\s*|\bimport\s*\(|\brequire\s*\()\s*['\"]([^'\"]+)", re.I)
JS_FETCH_PATTERN = re.compile(r"\bfetch\s*\(\s*['\"]([^'\"]+)", re.I)
BOUNDARY_CHARS = frozenset("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._~-")


def is_visible(path: Path) -> bool:
    return not any(part.startswith(".") for part in path.parts)


def source_reference_names(source: Path, target: Path) -> set[str]:
    target_name = target.relative_to(ROOT).as_posix()
    source_parent = source.parent.relative_to(ROOT).as_posix()
    relative_name = posixpath.relpath(target_name, source_parent or ".")
    names = {target_name, f"/{target_name}", relative_name}
    if target_name.startswith("assets/"):
        names.add(f"/{target_name}")

    names_to_check = set()
    for name in names:
        for candidate in {name, quote(name, safe="/:")}:
            names_to_check.add(candidate)
    return names_to_check


def references(source: Path, target: Path, content: str) -> bool:
    for name in source_reference_names(source, target):
        start = content.find(name)
        while start >= 0:
            end = start + len(name)
            before_ok = start == 0 or content[start - 1] not in BOUNDARY_CHARS
            after_ok = end == len(content) or content[end] not in BOUNDARY_CHARS
            if before_ok and after_ok:
                return True
            start = content.find(name, start + 1)
    return False


def source_dependency(source: Path, target: Path, content: str) -> bool:
    """Only follow actual resource/import links, never ordinary page navigation."""
    source_suffix = source.suffix.lower()
    target_suffix = target.suffix.lower()
    if source_suffix == ".html":
        if target_suffix == ".css":
            candidates = HTML_RESOURCE_PATTERN.findall(content)
        elif target_suffix == ".js":
            candidates = HTML_RESOURCE_PATTERN.findall(content)
        else:
            return False
    elif source_suffix == ".css" and target_suffix == ".css":
        candidates = CSS_IMPORT_PATTERN.findall(content)
    elif source_suffix == ".js" and target_suffix in {".js", ".json"}:
        candidates = JS_MODULE_PATTERN.findall(content) + JS_FETCH_PATTERN.findall(content)
    else:
        return False

    target_name = target.relative_to(ROOT).as_posix()
    relative_name = posixpath.relpath(target_name, source.parent.relative_to(ROOT).as_posix() or ".")
    for candidate in candidates:
        candidate_path = urlsplit(candidate).path
        if candidate_path.lstrip("/") in {target_name, relative_name}:
            return True
    return False


def page_url(path: Path) -> str:
    relative = path.relative_to(ROOT).as_posix()
    if relative == "index.html":
        return "/"
    if path.name == "index.html":
        return f"/{path.parent.relative_to(ROOT).as_posix()}/"
    return f"/{relative}"


def image_dimensions(path: Path) -> Optional[dict]:
    """Read pixel dimensions from common image headers (not CSS naturalWidth)."""
    try:
        with path.open("rb") as image:
            header = image.read(32)
            if header.startswith(b"\x89PNG\r\n\x1a\n") and len(header) >= 24:
                width, height = struct.unpack(">II", header[16:24])
            elif header[:6] in {b"GIF87a", b"GIF89a"} and len(header) >= 10:
                width, height = struct.unpack("<HH", header[6:10])
            elif header[:4] == b"RIFF" and header[8:12] == b"WEBP":
                chunk = header[12:16]
                if chunk == b"VP8X" and len(header) >= 30:
                    width = 1 + int.from_bytes(header[24:27], "little")
                    height = 1 + int.from_bytes(header[27:30], "little")
                elif chunk == b"VP8L" and len(header) >= 25 and header[20] == 0x2F:
                    width = 1 + header[21] + ((header[22] & 0x3F) << 8)
                    height = 1 + (header[22] >> 6) + (header[23] << 2) + ((header[24] & 0x0F) << 10)
                elif chunk == b"VP8 " and len(header) >= 30 and header[23:26] == b"\x9d\x01\x2a":
                    width = int.from_bytes(header[26:28], "little") & 0x3FFF
                    height = int.from_bytes(header[28:30], "little") & 0x3FFF
                else:
                    return None
            elif header[:2] == b"\xff\xd8":
                image.seek(2)
                while True:
                    marker_start = image.read(1)
                    if not marker_start:
                        return None
                    if marker_start != b"\xff":
                        continue
                    marker = image.read(1)
                    while marker == b"\xff":
                        marker = image.read(1)
                    if not marker or marker in {b"\xd8", b"\xd9"}:
                        continue
                    segment_length_bytes = image.read(2)
                    if len(segment_length_bytes) != 2:
                        return None
                    segment_length = int.from_bytes(segment_length_bytes, "big")
                    if marker[0] in {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}:
                        frame = image.read(5)
                        if len(frame) != 5:
                            return None
                        height, width = struct.unpack(">HH", frame[1:5])
                        break
                    image.seek(segment_length - 2, 1)
            else:
                return None
    except (OSError, struct.error):
        return None

    return {"width": width, "height": height} if width > 0 and height > 0 else None


def main() -> None:
    directories = []
    files = []
    for path in ASSETS.rglob("*"):
        relative_path = path.relative_to(ASSETS)
        if not is_visible(relative_path):
            continue
        if path.is_dir():
            directories.append(relative_path.as_posix())
        elif path.is_file() and path.relative_to(ROOT) != ASSET_DIRECTORY_PAGE:
            files.append(path)

    sources = []
    source_content = {}
    for path in ROOT.rglob("*"):
        relative_path = path.relative_to(ROOT)
        if (
            not path.is_file()
            or not is_visible(relative_path)
            or path.suffix.lower() not in SOURCE_SUFFIXES
            or relative_path.parts[0] in {"_site", ".jekyll-cache"}
            or relative_path in {ASSET_DIRECTORY_PAGE, GENERATED_MANIFEST}
        ):
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        sources.append(path)
        source_content[path] = content

    source_set = set(sources)
    dependency_graph = {source: set() for source in sources}
    direct_asset_sources = {asset: set() for asset in files}

    for source, content in source_content.items():
        for include_kind, include_name in INCLUDE_PATTERN.findall(content):
            include_path = (
                source.parent / include_name
                if include_kind == "include_relative"
                else ROOT / "_includes" / include_name
            )
            include_path = include_path.resolve()
            if include_path in source_set:
                dependency_graph[source].add(include_path)

        for target in sources:
            if target != source and source_dependency(source, target, content):
                dependency_graph[source].add(target)

        for asset in files:
            if references(source, asset, content):
                direct_asset_sources[asset].add(source)

    pages = [
        source for source in sources
        if source.suffix.lower() == ".html"
        and source.relative_to(ROOT).parts[0] not in {"_includes", "_layouts"}
    ]
    file_entries = []
    for asset in files:
        used_by_pages = set()
        for page in pages:
            reachable = set()
            pending = [page]
            while pending:
                current = pending.pop()
                if current in reachable:
                    continue
                reachable.add(current)
                pending.extend(dependency_graph.get(current, ()))
            if reachable.intersection(direct_asset_sources[asset]):
                used_by_pages.add(page)

        entry = {
            "path": asset.relative_to(ASSETS).as_posix(),
            "pages": [
                {"path": page.relative_to(ROOT).as_posix(), "url": page_url(page)}
                for page in sorted(used_by_pages, key=lambda item: item.as_posix().casefold())
            ],
            "sources": sorted(
                source.relative_to(ROOT).as_posix()
                for source in direct_asset_sources[asset]
            ),
        }
        dimensions = image_dimensions(asset)
        if dimensions:
            entry["dimensions"] = dimensions
        file_entries.append(entry)

    manifest = {
        "directories": sorted(directories, key=str.casefold),
        "files": file_entries,
    }
    serialized = json.dumps(manifest, ensure_ascii=False, separators=(",", ":"))
    serialized = serialized.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        "<!-- Generated by scripts/generate_asset_directory.py. Do not edit by hand. -->\n"
        f'<script type="application/json" id="asset-directory-manifest">{serialized}</script>\n',
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
