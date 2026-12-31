"""add.py <animals.json> <24 asset ids: 12 worlds then 12 animals, in animal order> -- appends a batch."""
import json,sys
an=json.load(open(sys.argv[1])); ids=sys.argv[2:]; n=len(an); assert len(ids)==2*n
import os; tint=os.environ['TINT'].split()
b=json.load(open('batches.json')); b.append(dict(assets=[[a[0],ids[i],ids[n+i]] for i,a in enumerate(an)],animals=an,tint=tint[:n])); json.dump(b,open('batches.json','w'))
