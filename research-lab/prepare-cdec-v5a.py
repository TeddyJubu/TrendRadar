"""Prepare one author-provided CDEC-WN split; never persist raw text in repo."""
import argparse, collections, datetime as dt, hashlib, itertools, json, pathlib, re
SEED='CDEC-WN-CYCLE5A-20270101'

def digest(s): return hashlib.sha256(s.encode()).hexdigest()
def jsonwrite(p,obj): p.write_text(json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n')
def day(doc):
    # Release README specifies the explicit Date header follows the article title.
    m=re.search(r'^Date:\s*([A-Za-z]+ \d{1,2}, \d{4})\s*$',doc['text'][:500],re.M)
    if not m: return None
    try: return dt.datetime.strptime(m.group(1),'%B %d, %Y').date()
    except ValueError: return None

def clean(s): return ' '.join(re.sub(r'</?E>','',s).split())
def span(doc,mention): return str(doc),int(mention['begin']),int(mention['end'])
def pairkey(a,b): return tuple(sorted((a,b)))
def prepare(root,split,dest):
    splits=root/'dataset_splits'; groups=[line.split() for line in (splits/f'{split}_subtopics.txt').read_text().splitlines() if line.strip()]
    other='test' if split=='train' else 'train'; selected={i for g in groups for i in g}; other_ids=set((splits/f'{other}_subtopics.txt').read_text().split()); assert not selected & other_ids,'split overlap'
    docs={i:json.loads((root/'dataset_docs'/f'{i}.json').read_text()) for i in sorted(selected)}
    dates={i:day(d) for i,d in docs.items()}
    # Only consume labels for selected split documents. No other-split text, counts or outcomes are emitted.
    positives=set()
    for x in json.loads((root/'dataset_labels/coref_pairs.json').read_text()):
        a,b=x['mention_spans']; aa=(str(a[0]),int(a[1]),int(a[2]));bb=(str(b[0]),int(b[1]),int(b[2]))
        if aa[0] in selected and bb[0] in selected: positives.add(pairkey(aa,bb))
    for k,d in docs.items():
        if dates[k] is None: continue
        for m in d['mentions']:
            assert '<E>' in m['sentence'] and '</E>' in m['sentence'],'mention tags missing'
    pools=collections.defaultdict(list); record={}; within=0
    for n,g in enumerate(groups):
        theme=f'{split}-{n:02d}'
        for a,b in itertools.combinations(g,2):
            if dates[a] is None or dates[b] is None or abs((dates[a]-dates[b]).days)>7: continue
            within+=1
            apos=docs[a]['mentions']; bpos=docs[b]['mentions']
            positive_sentences={(clean(x['sentence']),clean(y['sentence'])) for x,y in itertools.product(apos,bpos) if pairkey(span(a,x),span(b,y)) in positives}
            for x,y in itertools.product(apos,bpos):
                sa,sb=span(a,x),span(b,y); key=pairkey(sa,sb); gold=key in positives
                s1,s2=clean(x['sentence']),clean(y['sentence']); stratum='positive' if gold else 'hard-negative' if (s1,s2) in positive_sentences else 'other-negative'
                pid=digest(SEED+'|'+json.dumps(key)); ra=digest(json.dumps(sa)); rb=digest(json.dumps(sb));
                for rid,doc,m,s in [(ra,a,x,s1),(rb,b,y,s2)]:
                    record[rid]={'id':rid,'theme':theme,'url':f'https://en.wikinews.org/wiki?curid={doc}','publishedDay':dates[doc].isoformat(),'title':s,'trigger':m['text']}
                pools[stratum].append((pid,ra,rb,theme,gold))
    choose=[]
    for st in ('positive','hard-negative','other-negative'):
        choose.extend((p,st) for p in sorted(pools[st])[:300])
    choose.sort(key=lambda x:x[0][0]); ids={r for p,_ in choose for r in p[1:3]}; recs=[record[r] for r in sorted(ids)];
    inputs={'split':split,'records':recs,'pairs':[{'id':p[0],'a':p[1],'b':p[2],'theme':p[3]} for p,_ in choose]}; labels={'split':split,'pairs':[{'id':p[0],'same':p[4],'stratum':st} for p,st in choose]}
    dest.mkdir(parents=True,exist_ok=True);jsonwrite(dest/'inputs.json',inputs);jsonwrite(dest/'labels.json',labels)
    manifest={'split':split,'authorSubtopics':len(groups),'documents':len(docs),'validDateMetadata':sum(d is not None for d in dates.values()),'docPairsWithin7Days':within,'selectedRecords':len(recs),'selectedDates':len({r['publishedDay'] for r in recs}),'selectedSubtopics':len({r['theme'] for r in recs}),'poolCounts':{k:len(v) for k,v in pools.items()},'sampleCounts':dict(collections.Counter(st for _,st in choose)),'inputSHA256':hashlib.sha256((dest/'inputs.json').read_bytes()).hexdigest(),'labelSHA256':hashlib.sha256((dest/'labels.json').read_bytes()).hexdigest()}
    jsonwrite(dest/'manifest.json',manifest); print(json.dumps(manifest,indent=2));return manifest
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('root',type=pathlib.Path);p.add_argument('split',choices=['train','test']);p.add_argument('destination',type=pathlib.Path);args=p.parse_args();prepare(args.root,args.split,args.destination)
