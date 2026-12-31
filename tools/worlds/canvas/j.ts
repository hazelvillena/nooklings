import {YEAR} from '/home/user/nooklings/tools/worlds/catalog';
import {ANIMALS5} from '/home/user/nooklings/tools/worlds/animals5';
import {writeFileSync} from 'node:fs';
writeFileSync('/home/user/canvas/year.json',JSON.stringify(YEAR));
writeFileSync('/home/user/canvas/a5.json',JSON.stringify(Object.entries(ANIMALS5).map(([k,a])=>[k,a.name,a.kind,a.nature])));
