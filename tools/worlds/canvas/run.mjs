import { createRequire } from 'node:module';
const { rolldown } = await import(createRequire('/home/user/nooklings/package.json').resolve('rolldown'));
const b=await rolldown({input:process.argv[2],platform:'node',logLevel:'silent'});const {output}=await b.generate({format:'esm'});
await import('data:text/javascript;base64,'+Buffer.from(output[0].code).toString('base64'));
