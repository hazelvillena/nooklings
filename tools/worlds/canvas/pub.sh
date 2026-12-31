# TINT=... pub.sh <n> <first> <last> <24 ids> : append batch, rebuild boards, check two, commit
n=$1; a=$2; b=$3; shift 3; cd /home/user/canvas; python3 add.py a$n.json "$@"
rm -f project/*; python3 -W ignore build.py | tail -c 5; ls project | wc -l
python3 - $n <<'P'
import json,sys,re
K=[x[0] for x in json.load(open(f'a{sys.argv[1]}.json'))]
s=open('/tmp/m.js').read(); s=re.sub(r"'World-\w+','World-\w+'",f"'World-{K[0]}','World-{K[-1]}'",s); open('/tmp/m.js','w').write(s)
ns={};exec(open('build.py').read().split("YEAR=")[0],ns)
m={v:f'/home/user/canvas/img/{k}.png' for k,v in ns['W'].items()}; m.update({v:f'/home/user/canvas/img/a-{k}.png' for k,v in ns['A'].items()}); json.dump(m,open('/tmp/blob.json','w'))
P
cd /tmp; node m.js
python3 - $n <<'P'
import json,sys
from PIL import Image
K=[x[0] for x in json.load(open(f'/home/user/canvas/a{sys.argv[1]}.json'))]
s=Image.new('RGB',(1640,704))
for i,k in enumerate((K[0],K[-1])): s.paste(Image.open(f'/tmp/World-{k}.png').convert('RGB'),(i*840,0))
s.save('/tmp/chk.png')
P
cp /home/user/canvas/{build.py,add.py,batches.json} /home/user/nooklings/tools/worlds/canvas/; cd /home/user/nooklings; git add tools/worlds; git commit -qm "Add worlds $a to $b to the canvas builder

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FocjrS4CM6D98Z1PXnFuwB"; git push 2>&1 | tail -1
