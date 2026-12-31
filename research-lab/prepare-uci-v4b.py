"""Prepare preregistered pairs. Raw third-party titles and URLs stay local."""
import csv, datetime as dt, hashlib, heapq, io, json, re, sys, unicodedata, urllib.parse, zipfile
from collections import defaultdict, Counter
from pathlib import Path
STOP=set('the and for with from this that into over under after before about when where what how why are was were been being will would could should has have had its their your our announces announced announcement news report reports says said new latest today week month december nov dec 2026'.split())
DAYS={f'2014-08-{i:02}' for i in range(1,8)}
def digest(x): return hashlib.sha256(x.encode()).hexdigest()
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def tokens(s):
    # Matches Cycle 4 lexical tokenization approximately for hard-negative sampling.
    return {x for x in re.findall(r'[^\W_]+',unicodedata.normalize('NFKC',s).lower(),re.UNICODE) if x not in STOP and (len(x)>=3 or x.isdecimal())}
def choose(pool,n):return sorted(pool,key=lambda z:z[0])[:n]
def main(archive,out):
    counts=Counter(); groups=defaultdict(list); eligible=Counter(); ids=set()
    with zipfile.ZipFile(archive) as z:
        names=[n for n in z.namelist() if n.split('/')[-1]=='newsCorpora.csv']
        if len(names)!=1:raise ValueError('expected unique newsCorpora.csv')
        with z.open(names[0]) as f:
            for row in csv.reader(io.TextIOWrapper(f,encoding='utf-8-sig',errors='strict'),delimiter='\t',quoting=csv.QUOTE_NONE):
                counts['rows']+=1
                if len(row)!=8:counts['bad_fields']+=1;continue
                rid,title,url,publisher,cat,story,host,ts=row
                try:day=dt.datetime.fromtimestamp(int(ts)/1000,dt.timezone.utc).date().isoformat()
                except (ValueError,OverflowError,OSError):counts['bad_date']+=1;continue
                if cat not in ('b','t') or day not in DAYS:continue
                counts['target_rows']+=1
                try:u=urllib.parse.urlsplit(url);valid=u.scheme in ('http','https') and bool(u.hostname) and not u.username and not u.password
                except ValueError:valid=False
                if not valid or not title or not story or not publisher or not rid or rid in ids:counts['target_excluded']+=1;continue
                ids.add(rid);eligible[(cat,day)]+=1
                groups[(cat,day)].append((digest('trendradar-v4b-row|'+rid),rid,title,url,story))
    if counts['rows']<400000 or counts['bad_fields']>100 or counts['bad_date']>1:raise ValueError('unexpected corpus format or missing rows')
    inp=[];lab=[];report={}
    for cat,day in sorted(groups):
        rows=choose(groups[(cat,day)],400); pairs=defaultdict(list); tot=Counter()
        ts=[tokens(r[2]) for r in rows]
        for i,a in enumerate(rows):
            for j in range(i+1,len(rows)):
                b=rows[j];same=a[4]==b[4];s='positive' if same else ('hard-negative' if ts[i]&ts[j] else 'easy-negative')
                tot[s]+=1;pid=digest('trendradar-v4b-pair|'+'|'.join(sorted([a[1],b[1]])))
                pairs[s].append((pid,i,j))
        sampled=Counter()
        for s in ('positive','hard-negative','easy-negative'):
            for pid,i,j in choose(pairs[s],100):
                a,b=rows[i],rows[j]
                def public(r):return dict(theme=cat,publishedDay=day,title=r[2],url=r[3])
                inp.append(dict(id=pid,a=public(a),b=public(b)));lab.append(dict(id=pid,same=s=='positive',stratum=s));sampled[s]+=1
        report[cat+'/'+day]=dict(eligible=eligible[(cat,day)],selected=len(rows),possible=dict(tot),sampled=dict(sampled))
    out=Path(out);out.mkdir(parents=True,exist_ok=True)
    for name,body in [('inputs.json',dict(pairs=inp)),('labels.json',dict(pairs=lab))]:
        (out/name).write_text(json.dumps(body,ensure_ascii=False,sort_keys=True,separators=(',',':')),encoding='utf-8')
    manifest=dict(archiveSHA256=sha(archive),inputSHA256=sha(out/'inputs.json'),labelSHA256=sha(out/'labels.json'),counts=dict(counts),groups=report,pairs=len(inp))
    (out/'manifest.json').write_text(json.dumps(manifest,sort_keys=True,indent=2)+'\n')
    print('Prepared fixed manifest; no predictions run.')
if __name__=='__main__':main(*sys.argv[1:])
