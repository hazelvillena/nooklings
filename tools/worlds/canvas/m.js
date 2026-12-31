const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:3440,height:1200}});
const map=JSON.parse(fs.readFileSync('/tmp/blob.json'));
await p.route('**/_blob/*',r=>r.fulfill({path:map[r.request().url().split('/').pop()]}));
for(const f of ['Year-map','World-mangrove','World-bananaLeaf']){const h=fs.readFileSync('/home/user/canvas/project/'+f+'.dc.html','utf8').replace(/<script[^]*?<\/script>/g,'').replace(/src="\/_blob/g,'src="http://x.local/_blob');
await p.setContent(h);await p.waitForTimeout(1200);console.log(f,await p.evaluate(()=>{const d=document.querySelector('x-dc > div');const wrap=[...document.querySelectorAll('li')].filter(l=>l.offsetHeight>50).map(l=>l.innerText);return [d.offsetWidth,d.offsetHeight,wrap.length,wrap.slice(0,20),document.querySelector('x-dc>div').lastElementChild.getBoundingClientRect().bottom]}));
await (await p.$('x-dc > div')).screenshot({path:'/tmp/'+f+'.png'});}
await b.close()})()
