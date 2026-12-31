# go.sh <n> keys... : type-check, render, contact sheets
cd /home/user/nooklings; n=$1; shift
npx tsc --ignoreConfig --noEmit --strict --noUncheckedIndexedAccess --target es2022 --lib es2023,dom --module esnext --moduleResolution bundler --skipLibCheck --types node tools/worlds/render.ts
node tools/worlds/render.mjs /tmp/w$n "$@" && python3 /tmp/sheet.py /tmp/w$n "$@"
