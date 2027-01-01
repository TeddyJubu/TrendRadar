"""Offline CPU-only embedding of one frozen split; no raw text/weights published."""
import argparse, hashlib, json, pathlib, time
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

def main():
    p=argparse.ArgumentParser();p.add_argument('inputs',type=pathlib.Path);p.add_argument('model',type=pathlib.Path);p.add_argument('out',type=pathlib.Path);args=p.parse_args()
    data=json.loads(args.inputs.read_text()); tok=Tokenizer.from_file(str(args.model/'tokenizer.json'));tok.enable_truncation(max_length=256);tok.enable_padding(pad_id=0,pad_token='[PAD]')
    opts=ort.SessionOptions();opts.intra_op_num_threads=2;opts.inter_op_num_threads=1;opts.log_severity_level=3
    model=args.model/'model.onnx'; start=time.perf_counter();session=ort.InferenceSession(str(model),sess_options=opts,providers=['CPUExecutionProvider']);load=(time.perf_counter()-start)*1000
    names={i.name for i in session.get_inputs()}; out={}; batches=[];start=time.perf_counter()
    for i in range(0,len(data['records']),32):
        batch=data['records'][i:i+32]; t=time.perf_counter(); enc=tok.encode_batch([f"event: {r['trigger']}. {r['title']}" for r in batch]); feed={'input_ids':np.asarray([x.ids for x in enc],dtype=np.int64),'attention_mask':np.asarray([x.attention_mask for x in enc],dtype=np.int64),'token_type_ids':np.asarray([x.type_ids for x in enc],dtype=np.int64)}
        hidden=session.run(None,{k:v for k,v in feed.items() if k in names})[0]; mask=feed['attention_mask'][...,None]; vec=(hidden*mask).sum(axis=1)/np.maximum(mask.sum(axis=1),1); vec=vec/np.maximum(np.linalg.norm(vec,axis=1,keepdims=True),1e-12)
        assert vec.shape==(len(batch),384) and np.isfinite(vec).all(),'invalid embeddings';out.update({r['id']:v.tolist() for r,v in zip(batch,vec)});batches.append((time.perf_counter()-t)*1000)
    stats={'modelSHA256':hashlib.sha256(model.read_bytes()).hexdigest(),'tokenizerSHA256':hashlib.sha256((args.model/'tokenizer.json').read_bytes()).hexdigest(),'modelBytes':model.stat().st_size,'onnxruntime':ort.__version__,'cpuThreads':2,'vectors':len(out),'loadMillis':load,'embedMillis':(time.perf_counter()-start)*1000,'batchP50Millis':float(np.percentile(batches,50)),'batchP95Millis':float(np.percentile(batches,95)),'paidInferenceCalls':0}
    args.out.write_text(json.dumps({'stats':stats,'vectors':out},separators=(',',':'))+'\n'); print(json.dumps(stats,indent=2))
if __name__=='__main__':main()
