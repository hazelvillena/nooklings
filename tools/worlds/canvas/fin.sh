# fin.sh <n> <first> <last> keys... : export the animal list, copy images, commit, push
n=$1; a=$2; b=$3; shift 3
sed -i -E "s/ANIMALS[0-9]+/ANIMALS$n/g; s/animals[0-9]+/animals$n/; s/a[0-9]+\.json/a$n.json/" /tmp/j.ts; node /tmp/run.mjs /tmp/j.ts
for k in "$@"; do cp /tmp/w$n/$k.png /tmp/w$n/a-$k.png /home/user/canvas/img/; done
python3 -c "import json;print([a[0] for a in json.load(open('/home/user/canvas/a$n.json'))]=='$*'.split())"
cd /home/user/nooklings; git add tools/worlds; git commit -qm "Draw worlds $a to $b of the year study

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FocjrS4CM6D98Z1PXnFuwB"; git push 2>&1 | tail -1
