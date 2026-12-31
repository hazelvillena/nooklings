"""add.py <animals.json> <24 asset ids: 12 worlds then 12 animals, in animal order> -- appends a batch."""
import json,sys
an=json.load(open(sys.argv[1])); ids=sys.argv[2:]; n=len(an); assert len(ids)==2*n
tint=['#c4ccf4','#d0d8e8','#dcc8e0','#d4ecd4','#d4f0d8','#d4ecfc','#ccd8e0','#ffd0d4','#ffdc9c','#fcc8a0','#fcd8e4','#d4e8c4']
b=json.load(open('batches.json')); b.append(dict(assets=[[a[0],ids[i],ids[n+i]] for i,a in enumerate(an)],animals=an,tint=tint[:n])); json.dump(b,open('batches.json','w'))
