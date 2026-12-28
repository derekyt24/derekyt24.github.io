#!/usr/bin/env python3
"""Build blog metadata from numbered posts and their first Git commits."""
import datetime
import html
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def generate():
    posts = []
    for path in sorted((ROOT / 'blog').iterdir()):
        if not path.is_file() or path.suffix not in {'.html', '.md'} or not re.fullmatch(r'\d+', path.stem):
            continue
        text = path.read_text(encoding='utf-8')
        title = (re.search(r'<p\s+class=["\']welcome-font["\'][^>]*>(.*?)</p>', text, re.I | re.S)
                 if path.suffix == '.html' else re.search(r'^title:\s*["\']?(.+?)["\']?\s*$', text, re.M))
        if not title:
            continue
        title_text = html.unescape(re.sub(r'<[^>]+>', '', title.group(1))).strip()
        relative = path.relative_to(ROOT).as_posix()
        result = subprocess.run(['git', 'log', '--diff-filter=A', '--format=%cI', '--', relative], cwd=ROOT, capture_output=True, text=True, check=True)
        dates = result.stdout.strip().splitlines()
        preview = ROOT / 'assets' / 'blog' / (path.stem + '-preview.png')
        posts.append({'file': path.name, 'url': '/blog/' + path.stem, 'title': title_text, 'committed_at': dates[-1] if dates else None, 'preview': '/assets/blog/' + preview.name if preview.exists() else None})
    posts.sort(key=lambda p: (p['committed_at'] or datetime.datetime.now(datetime.timezone.utc).isoformat(), int(Path(p['file']).stem)), reverse=True)
    out = ROOT / '_data' / 'blog_posts.json'
    out.write_text(json.dumps(posts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Generated metadata for {len(posts)} posts')


def watch():
    previous = None
    while True:
        head = subprocess.run(['git', 'rev-parse', '--verify', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        files = sorted((p.name, p.stat().st_mtime_ns, p.stat().st_size) for p in (ROOT / 'blog').iterdir() if p.is_file() and p.suffix in {'.html', '.md'} and p.stem.isdigit())
        state = (head, tuple(files))
        if state != previous:
            generate()
            previous = state
        time.sleep(1)


if __name__ == '__main__':
    if '--watch' in sys.argv:
        watch()
    else:
        generate()
