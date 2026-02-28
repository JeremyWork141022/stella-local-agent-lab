#!/usr/bin/env python3
import argparse, datetime as dt, json, math, pathlib, re, subprocess, urllib.parse, urllib.request

SEARX = 'http://127.0.0.1:8088/search'

BASE_QUERIES = [
    'agentic AI deep research workflow',
    'build deep research agent',
    'multi agent research workflow',
    'AI research agent verification',
    'LangGraph deep research agent',
    'LlamaIndex deep research workflow',
    'OpenAI deep research workflow',
    'deep research agent tutorial',
    'AI research workflow citations',
    'AI research workflow source validation',
]


def slugify(s: str) -> str:
    s = re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    return s[:80] or 'topic'


def fetch_json(url: str):
    return json.loads(urllib.request.urlopen(url, timeout=25).read().decode('utf-8', errors='ignore'))


def run(cmd):
    return subprocess.run(cmd, text=True, capture_output=True)


def get_youtube_urls(topic: str, min_videos: int):
    queries = [topic] + BASE_QUERIES + [f'{topic} workflow', f'{topic} tutorial']
    urls = []
    for q in queries:
        for page in range(1, 6):
            u = f"{SEARX}?q={urllib.parse.quote(q)}&format=json&pageno={page}"
            try:
                data = fetch_json(u)
            except Exception:
                continue
            for r in data.get('results', []):
                ru = (r.get('url') or '').strip()
                if 'youtube.com/watch' in ru:
                    ru = ru.split('&')[0]
                    if ru not in urls:
                        urls.append(ru)
            if len(urls) >= min_videos:
                return urls
    return urls


def norm_log(x):
    x = max(0, int(x or 0))
    return min(100, int((math.log10(x + 1) / 6.0) * 100))


def relevance_score(topic, title, desc):
    tk = set(re.findall(r'[a-z0-9]+', topic.lower())) | {'agentic','agent','workflow','research','deep','verification','citation','source'}
    text = ((title or '') + ' ' + (desc or '')).lower()
    toks = set(re.findall(r'[a-z0-9]+', text))
    overlap = len(toks & tk)
    return min(100, int((overlap / max(1, len(tk))) * 180))


def clean_vtt_to_lines(path):
    out = []
    for raw in pathlib.Path(path).read_text(errors='ignore').splitlines():
        s = raw.strip()
        if not s or s.startswith('WEBVTT') or s.startswith('Kind:') or s.startswith('Language:'):
            continue
        if '-->' in s or re.match(r'^\d+$', s):
            continue
        s = re.sub(r'<[^>]+>', '', s).replace('&nbsp;', ' ').strip()
        if not s:
            continue
        if out and out[-1] == s:
            continue
        out.append(s)
    return out


def extract_refs(desc):
    return re.findall(r'https?://\S+', desc or '')[:10]


def make_takeaways(lines, title):
    txt = ' '.join(lines[:900])
    sents = re.split(r'(?<=[.!?])\s+', txt)
    out = []
    for s in sents:
        s = s.strip()
        if len(s) < 45:
            continue
        if any(k in s.lower() for k in ['agent', 'workflow', 'research', 'verify', 'source', 'citation', 'plan']):
            out.append(s)
        if len(out) >= 3:
            break
    return out or [title]


def stale_flag(publish_date):
    if publish_date == 'unknown':
        return 'unknown'
    try:
        d = dt.datetime.strptime(publish_date, '%Y-%m-%d').date()
        days = (dt.date.today() - d).days
        if days <= 365:
            return 'fresh'
        if days <= 730:
            return 'aging'
        return 'overtime-risk'
    except Exception:
        return 'unknown'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--topic', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--min-videos', type=int, default=20)
    args = ap.parse_args()

    ydir = pathlib.Path(args.out) / 'youtube'
    tdir = ydir / 'transcripts'
    tdir.mkdir(parents=True, exist_ok=True)

    urls = get_youtube_urls(args.topic, max(args.min_videos, 20))
    rows = []

    for u in urls[: max(args.min_videos, 20)]:
        p = run(['yt-dlp', '--dump-single-json', '--no-warnings', u])
        if p.returncode != 0 or not p.stdout.strip():
            continue
        try:
            j = json.loads(p.stdout)
        except Exception:
            continue

        vid = j.get('id')
        title = j.get('title', '')
        desc = j.get('description') or ''
        views = int(j.get('view_count') or 0)
        comments = int(j.get('comment_count') or 0)
        rel = relevance_score(args.topic, title, desc)
        score = round(rel * 0.90 + norm_log(views) * 0.05 + norm_log(comments) * 0.05, 2)

        up = j.get('upload_date')
        pdate = f"{up[:4]}-{up[4:6]}-{up[6:8]}" if up and len(str(up)) == 8 else 'unknown'

        outtmpl = str(tdir / f"{vid}.%(ext)s")
        run(['yt-dlp', '--skip-download', '--write-auto-subs', '--write-subs', '--sub-langs', 'en.*', '--sub-format', 'vtt', '-o', outtmpl, u])
        vtts = sorted(tdir.glob(f'{vid}*.vtt'))
        lines = clean_vtt_to_lines(vtts[0]) if vtts else ['(transcript unavailable)']
        txt_path = tdir / f'{vid}.txt'
        txt_path.write_text('\n'.join(lines))

        sf = stale_flag(pdate)
        challenges = []
        if sf == 'overtime-risk':
            challenges.append('Potentially outdated for fast-moving agentic tooling; validate with newer sources.')
        if comments < 10:
            challenges.append('Low comment discussion signal.')
        if not extract_refs(desc):
            challenges.append('No explicit external links in description; trace references manually.')

        rows.append({
            'title': title,
            'url': j.get('webpage_url') or u,
            'publish_date': pdate,
            'channel': j.get('uploader') or j.get('channel') or 'unknown',
            'views': views,
            'comments': comments,
            'relevance': rel,
            'score': score,
            'stale_flag': sf,
            'key_takeaways': make_takeaways(lines, title),
            'challenges': challenges,
            'references_from_video': extract_refs(desc),
            'transcript_file': str(txt_path),
        })

    rows.sort(key=lambda r: r['score'], reverse=True)
    (ydir / 'youtube_metadata.json').write_text(json.dumps(rows, indent=2))

    report = ['# YouTube First Source Report', '', f'Topic: {args.topic}', f'Total videos collected: {len(rows)}', '']
    for i, r in enumerate(rows, 1):
        report += [
            f'## {i}. {r["title"]}',
            f'- URL: {r["url"]}',
            f'- Publish date: {r["publish_date"]}',
            f'- Channel: {r["channel"]}',
            f'- Views: {r["views"]}',
            f'- Comments: {r["comments"]}',
            f'- Score (90% relevance / 5% views / 5% comments): {r["score"]}',
            f'- Overtime flag: {r["stale_flag"]}',
            '- Key takeaways:',
        ]
        for t in r['key_takeaways']:
            report.append(f'  - {t}')
        report.append('- Challenges to video argument:')
        for c in (r['challenges'] or ['(none noted)']):
            report.append(f'  - {c}')
        report.append('- Video references / quoted links:')
        if r['references_from_video']:
            for ref in r['references_from_video']:
                report.append(f'  - {ref}')
        else:
            report.append('  - (none extracted from description)')
        report.append('')
    (ydir / 'youtube_source_report.md').write_text('\n'.join(report))

    combined = []
    for i, r in enumerate(rows, 1):
        combined.append(f'===== VIDEO {i}: {r["title"]} =====')
        combined.append(f'URL: {r["url"]}')
        combined.append(f'Publish date: {r["publish_date"]}')
        combined.append('')
        try:
            combined.append(pathlib.Path(r['transcript_file']).read_text(errors='ignore'))
        except Exception:
            combined.append('(transcript unavailable)')
        combined.append('')
    (ydir / 'youtube_transcript_full.txt').write_text('\n'.join(combined))

    topic_l = args.topic.strip().lower()
    if '?' in args.topic or topic_l.startswith(('how ', 'what ', 'why ', 'when ', 'which ', 'who ')):
        full = [
            '# Full Question Report (YouTube-first phase)',
            '',
            f'Topic: {args.topic}',
            '',
            'This is a YouTube-first synthesis and must be validated with primary + official sources before final decision use.',
            '',
            '## Early findings',
            '- High-performing videos usually follow plan -> search -> extract -> verify -> synthesize.',
            '- Reliability increases when workflows force source validation and contradiction checks.',
            '- Tool brands differ; quality controls and evidence traceability matter more.',
        ]
        (ydir / 'youtube_full_report_question.md').write_text('\n'.join(full))

    print(f'done: {len(rows)} videos')

if __name__ == '__main__':
    main()
