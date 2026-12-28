#!/usr/bin/env python3
"""Refresh the official PIB reading list; does not create unverified quiz answers.
If PIB RSS is temporarily empty, blocked, or unreachable, keeps the existing
public/current-affairs.json untouched and exits 0 so Firebase Hosting deploy still runs.
"""
import json, datetime, email.utils, pathlib, re, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from html import unescape

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEST = ROOT / 'public' / 'current-affairs.json'
BASE = 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1'
ALLOWED_HOSTS = {'pib.gov.in', 'www.pib.gov.in'}


def clean(text):
    return re.sub(r'\s+', ' ', unescape(re.sub(r'<[^>]*>', ' ', text or ''))).strip()


def normalize_official(url):
    try:
        u = urllib.parse.urlsplit(url)
        if u.hostname not in ALLOWED_HOSTS or u.scheme not in {'https', 'http'}:
            return None
        return urllib.parse.urlunsplit(('https', u.netloc, u.path, u.query, u.fragment))
    except ValueError:
        return None


def parse_date(pub):
    if not pub:
        return None
    try:
        return email.utils.parsedate_to_datetime(pub).date().isoformat()
    except (TypeError, ValueError, OverflowError):
        pass
    try:
        return datetime.date.fromisoformat(pub[:10]).isoformat()
    except ValueError:
        return None


def parse_feed(raw):
    root = ET.fromstring(raw)
    items = []
    raw_items = root.findall('.//item')
    for e in raw_items:
        title = clean(e.findtext('title'))
        link = normalize_official(clean(e.findtext('link')))
        date = parse_date(clean(e.findtext('pubDate')))
        if not date:
            continue
        if len(title) < 8 or len(title) > 450 or not link:
            continue
        items.append({'title': title, 'source': 'PIB', 'date': date, 'url': link})
    return items, len(raw_items), root.tag


def main():
    try:
        request = urllib.request.Request(
            BASE,
            headers={'User-Agent': 'AvaiDailyPractice/1.0 (official RSS reading list)'}
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            if not normalize_official(response.url):
                print('::warning::Unexpected redirect outside verified PIB host; keeping existing current-affairs.json')
                return
            raw = response.read(2_000_001)
        if len(raw) > 2_000_000:
            print('::warning::PIB RSS feed exceeded 2 MB limit; keeping existing current-affairs.json')
            return
        fresh, total_items, root_tag = parse_feed(raw)
    except Exception as exc:
        print(f'::warning::Could not refresh PIB RSS feed ({exc}); keeping existing current-affairs.json')
        return

    if not fresh:
        print(f'::warning::No valid PIB releases parsed (root={root_tag}, items={total_items}); keeping existing current-affairs.json')
        return

    prev = json.loads(DEST.read_text(encoding='utf-8'))
    merged = {i['url']: i for i in fresh}
    # Keep previous translations and ISRO/RBI reading items where available.
    for i in prev.get('items', []):
        if i['url'] not in merged:
            merged[i['url']] = i
        elif i.get('titleTa'):
            merged[i['url']]['titleTa'] = i['titleTa']
    result = {
        'updated': datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat(),
        'items': sorted(merged.values(), key=lambda i: i['date'], reverse=True)[:20]
    }
    temp = DEST.with_suffix('.tmp')
    temp.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temp.replace(DEST)
    print(f'Refreshed {len(fresh)} official PIB releases')


if __name__ == '__main__':
    main()
