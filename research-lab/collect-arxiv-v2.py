"""Small reproducible arXiv metadata collector. Sequential, no raw abstracts retained."""
import datetime as dt, hashlib, json, pathlib, re, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
ROOT=pathlib.Path(__file__).resolve().parent
protocol=json.loads((ROOT/'protocol.json').read_text())
freeze=json.loads((ROOT/'protocol-v2.json').read_text())
protocol['id']=freeze['id']
file=ROOT/'arxiv-snapshot-v2.json'
snapshot=json.loads(file.read_text()) if file.exists() else {'protocolId':protocol['id'],'series':{}}
assert snapshot['protocolId']==protocol['id']
ns={'a':'http://www.w3.org/2005/Atom','o':'http://a9.com/-/spec/opensearch/1.1/'}
months=[f'2026-{m:02d}' for m in range(1,11)]
for series, query in protocol['series'].items():
    if series in snapshot['series']: continue
    query=f'({query}) AND submittedDate:[202601010000 TO 202610312359]'
    articles={}; pages=[]; expected=None; start=0; page_size=500
    while expected is None or start<expected:
        url=protocol['source']+'?'+urllib.parse.urlencode(dict(search_query=query,start=start,max_results=page_size,sortBy='submittedDate',sortOrder='ascending'))
        time.sleep(3.2)
        request=urllib.request.Request(url,headers={'User-Agent':'TrendRadarResearch/1.0'} )
        with urllib.request.urlopen(request,timeout=90) as response: raw=response.read()
        root=ET.fromstring(raw); total=int(root.findtext('o:totalResults',namespaces=ns)); entries=root.findall('a:entry',ns)
        if expected is None: expected=total
        if total!=expected: raise RuntimeError('Index changed during pagination; re-run series')
        if len(entries)!=min(page_size,expected-start): raise RuntimeError(f'Incomplete page: {len(entries)} at {start} of {expected}')
        for entry in entries:
            id=re.sub(r'v\d+$','',entry.findtext('a:id',namespaces=ns).split('/abs/')[-1]); published=entry.findtext('a:published',namespaces=ns); month=published[:7]
            if month not in months or id in articles: raise RuntimeError(f'Unexpected record: {id} {published}')
            articles[id]=published
        pages.append({'url':url,'sha256':hashlib.sha256(raw).hexdigest(),'entries':len(entries),'observedAt':dt.datetime.now(dt.timezone.utc).isoformat()}); start+=len(entries)
        print(series,start,expected,flush=True)
        if expected==0: break
    if len(articles)!=expected: raise RuntimeError('Incomplete distinct ID coverage')
    counts={m:0 for m in months}
    for published in articles.values(): counts[published[:7]]+=1
    snapshot['series'][series]={'query':query,'total':expected,'counts':counts,'pages':pages,'records':[{'id':k,'firstSubmitted':v} for k,v in sorted(articles.items())]}
    tmp=file.with_suffix('.tmp');tmp.write_text(json.dumps(snapshot,indent=2)+'\n');tmp.replace(file)
print('Complete',sum(v['total'] for v in snapshot['series'].values()),'distinct per-theme records',flush=True)
