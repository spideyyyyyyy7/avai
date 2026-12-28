#!/usr/bin/env python3
"""Refresh the official PIB reading list; does not create unverified quiz answers."""
import json, datetime, email.utils, pathlib, re, sys, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from html import unescape
ROOT=pathlib.Path(__file__).resolve().parent.parent
DEST=ROOT/'public'/'current-affairs.json'
BASE='https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1'
def clean(text):
    return re.sub(r'\s+', ' ', unescape(re.sub(r'<[^>]*>',' ', text or ''))).strip()
def official(url):
    try:
        u=urllib.parse.urlsplit(url)
        return u.scheme=='https' and u.hostname in {'pib.gov.in','www.pib.gov.in'}
    except ValueError:
        return False
def parse_feed(raw):
    root=ET.fromstring(raw)
    items=[]
    for e in root.findall('.//item'):
        title=clean(e.findtext('title'))
        link=clean(e.findtext('link'))
        pub=clean(e.findtext('pubDate'))
        try: date=email.utils.parsedate_to_datetime(pub).date().isoformat()
        except (TypeError, ValueError, OverflowError): continue
        if len(title)<8 or len(title)>450 or not official(link): continue
        items.append({'title':title,'source':'PIB','date':date,'url':link})
    return items
def main():
    request=urllib.request.Request(BASE,headers={'User-Agent':'AvaiDailyPractice/1.0 (official RSS reading list)'})
    with urllib.request.urlopen(request,timeout=30) as response:
        if not official(response.url): raise RuntimeError('Unexpected redirect outside the verified PIB host')
        raw=response.read(2_000_001)
    if len(raw)>2_000_000: raise RuntimeError('Feed is too large')
    fresh=parse_feed(raw)
    if not fresh: raise RuntimeError('No valid releases; existing data left unchanged')
    prev=json.loads(DEST.read_text(encoding='utf-8'))
    merged={i['url']:i for i in fresh}
    # Keep previous translations and ISRO/RBI reading items where available.
    for i in prev.get('items',[]):
        if i['url'] not in merged: merged[i['url']]=i
        elif i.get('titleTa'): merged[i['url']]['titleTa']=i['titleTa']
    result={'updated':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5,minutes=30))).date().isoformat(),'items':sorted(merged.values(),key=lambda i:i['date'],reverse=True)[:20]}
    temp=DEST.with_suffix('.tmp')
    temp.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    temp.replace(DEST)
    print(f'Refreshed {len(fresh)} official PIB releases')
if __name__=='__main__':
    main()
