import json,html,datetime
W={'kelp':'e7bd98bc4f8eebbe934bf078c1398982','clouds':'5fbbc0c517b6427105751e0abf9cf8c6','burrow':'fcceb0dea11d9f769cc3f7d6a08175e6','owlTree':'14302439f7c8d863e7027548e4482944','pond':'63fdd71d757f58c97e18239f7c1f5439','aurora':'c10ff695c2016f6c2096aca13e6a7058','volcano':'3b6e77e409e2b2a4778cd6a3b2503567','hive':'9f1cb6ff80160b49bb25de49ae2e3147','cave':'a3ad1e53a73978f5ee4e2da22538f4fd','canyon':'a2c1fcc109d2f431d71ea2dd7d9d8378','harvest':'d3bbf7734fca12cb9d07b3e4798d4dd1','falls':'a0ea96caac79f036cde31967e6fd96de','autumn':'75da3d9b1a7a37fcfd05ed028dfc59ee','night':'334909c5a0e53ae5140c0d2ea522123d','rain':'ce2e871afe4c9de007297c779796e011','meadow':'c3ec6aadeb253404e15b69cf29572a3e','ruins':'10e1ca3b74fb538c9bee81990c293849','birch':'7e54fdfa00415cd2d829a2c362a3aeef','crystal':'b6582b7798faf6d117d095301139be2c'}
A=dict(zip('kelp clouds burrow owlTree pond aurora volcano hive cave canyon harvest falls'.split(),'6a18bb2be772e8a502ab92c7cf4f966d c97d17233aab4921338fa2fae007446d d41b761ddf804b154df136fda8ceab54 358ebfafe8eeacbe900bb97fe0466c82 f3646662a7403b98fa95ac7b98f4191b 9a5a23170db55e8e4b79fd5dd93bb350 28646fb77e8b6f97847ad9dd70f3d735 b5f9ee0fa0dab71b17be02b8fe0bf5a3 a8ce009d159a0718139f2c1139dc25be b63d322c8b9bd1a47058542dae1fdac4 feca62d4750f0a52276a4065b13e6b4d 200472a9314147ad54ac605c648be64c'.split()))
worlds=[('kelp','Kelp forest','Ollopod, a sea otter','Holds hands while it sleeps.','#bfe6e2'),('clouds','Cloud island','Flurrit, a long-tailed tit','Weighs less than a wish.','#dcd6f7'),('burrow','Under the roots','Delvin, a star-nosed mole','Knows you by your footsteps.','#e6c9a4'),('owlTree','Moonlit oak','Hushwing, a little owl','Asks who, never why.','#c3c9ec'),('pond','Lotus pond','Ribbert, a tree frog','Sings to the rain.','#f9cfe0'),('aurora','Northern lights','Snowbell, a harp seal pup','Slides first, thinks later.','#cfe6f5'),('volcano','Ember springs','Cindle, a fire salamander','Sleeps on the warm side.','#f7b98a'),('hive','Inside the hive','Humbry, a honeybee','Dances directions.','#ffdc7a'),('cave','Geode cave','Flittle, a fruit bat','Reads the dark by ear.','#dcc4f5'),('canyon','Red canyon','Skittabo, a jerboa','Never walks if it can hop.','#f9c9a0'),('harvest','Pumpkin harvest','Wheatle, a harvest mouse','Counts every grain.','#fbd08a'),('falls','Behind the waterfall','Rumbun, a red panda','Stands tall when surprised.','#c4e8b0')]
N='coral swallows ants fallen lodge iceCave blackBeach web glowworm dunes lavender orchid'.split()
W.update(zip(N,'82e634250a3bd43420ff96bb937d5553 06c5f44b9a5b9f2efcff73cacc822596 cf2f2e491f91608d3bc60bb1453ffe35 627951e8ba1f2d02071132115a239c1c 2f60fc170ee6645b4e516de290871805 9f4cf8620538f51366adea42bc534daf a8860a979af4b3c124414d75ca43a618 e7e3afe56bb570ca64f6fd90f36281bb fb2f69bcb29df7ff0303e1f52070bdca 491bc3448dd704c060ecf44a059b306c 33ebceabd8997d3922915187bb2a9d85 e1b7a80284abf0db4c33becdd4e36d62'.split()))
A.update(zip(N,'1c36c6a7df1fac896fcd1d6c82155902 5d8d638e0cde7388ffd964ca8db2343a 9959189e0d6eed8f53841582f24df57d 5dd776bb27afb888c0fe6bd5891bfba5 0eb330e929e2e758c1da53f51ba8377a 1743891245faedd5366391378eaeb3f5 7947fb6910e94c6adf194854523e3e38 c1a225b1b78c59ea4b6ccf6ac4638d79 171cc0172d5f84f2e99a93b81a970345 73741492ccaf075950d26254b1e705ea 6b694c93c92d38284edbdc12c5aa62ea a332394545c0ed8a07f5c670bc3c11cd'.split()))
BATCHES=json.load(open('batches.json'))
for batch in BATCHES:
    for k,w,a in batch['assets']: W[k]=w; A[k]=a
YEAR=json.load(open('year.json'))
place={e['name']:e['place'] for e in YEAR}
tint=['#c4f0ea','#d4e8f8','#f7c8a0','#d4ecb0','#e4c4e4','#cfeaf6','#d8d0ec','#d0f0b8','#b8e4dc','#ffe0a8','#dccff8','#fbcfe6']
for (k,name,kind,line),bg in zip(json.load(open('a2.json')),tint):
    worlds.append((k,place[name],f"{name}, {'an' if kind[0] in 'aeiou' else 'a'} {kind}",line[0].upper()+line[1:]+'.',bg))
for batch in BATCHES:
    for (k,name,kind,line),bg in zip(batch['animals'],batch['tint']):
        worlds.append((k,place[name],f"{name}, {'an' if kind[0] in 'aeiou' else 'a'} {kind}",line[0].upper()+line[1:]+'.',bg))
def page(title,w,h,body):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;700&family=Pixelify+Sans:wght@500;600&display=swap">
<style>
body{{margin:0}}
a{{color:#1d1a24}}a:hover{{color:#5a4a8a}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
D="font-family: 'Pixelify Sans', monospace"; B="font-family: Nunito, system-ui, sans-serif"
def img(k,w,h,alt,src=W): return f'<img src="/_blob/{src[k]}" alt="{html.escape(alt)}" width="{w}" height="{h}" style="display: block; width: {w}px; height: {h}px; image-rendering: pixelated">'
boards={};order=[]
def add(name,title,x,y,w,h,body):
    f=name+'.dc.html'; open('project/'+f,'w').write(page(title,w,h,body)); boards[f]=dict(x=x,y=y,w=w,h=h,title=title); order.append(f)
for i,(k,name,who,line,bg) in enumerate(worlds):
    body=f'''<div style="width: 800px; height: 704px; box-sizing: border-box; background: {bg}; color: #1d1a24; {B}">
{img(k,800,512,name+' world with its nookling peeking out')}
<div style="display: flex; align-items: center; gap: 20px; height: 192px; box-sizing: border-box; padding: 0 32px 0 20px">
{img(k,168,168,who,A)}
<div style="display: flex; flex-direction: column; gap: 6px">
<h1 style="margin: 0; {D}; font-weight: 600; font-size: 40px; line-height: 1.1">{name}</h1>
<p style="margin: 0; font-size: 24px; font-weight: 700; line-height: 1.3">{who}</p>
<p style="margin: 0; font-size: 22px; font-weight: 500; line-height: 1.3">{line}</p>
</div>
</div>
</div>'''
    add('Main' if i==0 else 'World-'+k,name,(i%4)*880,(i//4)*824,800,704,body)
def strip(name,title,lead,items,x,y,bg,ink):
    cells='\n'.join(f'<div style="display: flex; flex-direction: column; gap: 12px">\n{img(k,400,256,cap)}\n<p style="margin: 0; font-size: 22px; font-weight: 700">{cap}</p>\n</div>' for k,cap in items)
    add(name,title,x,y,1680,488,f'''<div style="width: 1680px; height: 488px; box-sizing: border-box; background: {bg}; color: {ink}; {B}; padding: 36px 16px 24px; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; align-items: baseline; gap: 24px; padding: 0 8px">
<h1 style="margin: 0; {D}; font-weight: 600; font-size: 40px; line-height: 1.1; white-space: nowrap">{title}</h1>
<p style="margin: 0; font-size: 22px; font-weight: 500; line-height: 1.35">{lead}</p>
</div>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px">
{cells}
</div>
</div>''')
y2=-(-len(worlds)//4)*824+240
strip('Places-today','Places in the game today','One meadow layout and five hiding spots, in different colors.',[('meadow','Meadow'),('ruins','Mossy ruins'),('birch','Birch wood'),('crystal','Crystal hollow')],0,y2,'#fbf3dc','#1d1a24')
drawn={w[1] for w in worlds}
rbg={'Sea':'#bfe6e2','Sky':'#dcd6f7','Underground':'#e6c9a4','Old forest':'#c3c9ec','Still water':'#f9cfe0','Snow and ice':'#cfe6f5','Fire and stone':'#f7b98a','Tiny world':'#ffdc7a','Caves and crystals':'#dcc4f5','Dry lands':'#f9c9a0','Fields and gardens':'#fbd08a','Jungle':'#c4e8b0','Special days':'#ffffff'}
def rows(items):
    return ''.join(f'<li style="display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; border-top: 2px solid rgba(29,26,36,0.16); font-size: 22px; line-height: 1.3"><span style="font-weight: 700">{html.escape(e["place"])}{" (drawn)" if e["place"] in drawn else ""}</span><span style="font-weight: 500; text-align: right">{html.escape(e["name"])}, {html.escape(e["animal"])}</span></li>\n' for e in items)
cols=''
for n,bg in rbg.items():
    items=[e for e in YEAR if e['realm']==n]
    extra='grid-column: 1 / -1; ' if n=='Special days' else ''
    cols+=f'<div style="{extra}background: {bg}; padding: 26px 28px 20px; display: flex; flex-direction: column; gap: 12px">\n<h2 style="margin: 0; {D}; font-weight: 600; font-size: 32px; line-height: 1.1">{n}</h2>\n<ul style="margin: 0; padding: 0; list-style: none">\n{rows(items)}</ul>\n</div>\n'
y3=y2+488+320
HY=5070
add('Year-map','A year of places and nooklings',0,y3,3440,HY,f'''<div style="width: 3440px; min-height: {HY}px; box-sizing: border-box; background: #fbf3dc; color: #1d1a24; {B}; padding: 48px; display: flex; flex-direction: column; gap: 36px">
<div style="display: flex; align-items: baseline; gap: 36px">
<h1 style="margin: 0; {D}; font-weight: 600; font-size: 60px; line-height: 1.1; white-space: nowrap">A year of places and nooklings</h1>
<p style="margin: 0; font-size: 26px; font-weight: 500; line-height: 1.4; max-width: 2000px">There are 365 in all: twelve kinds of world with thirty places each, plus five special days. Every place gets its own drawing and its own nookling. {len(drawn)} are drawn so far.</p>
</div>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px">
{cols}</div>
</div>''')
notes={'t1':dict(x=0,y=-300,text=f'{len(worlds)} new worlds, each with its own nookling',kind='title1',maxW=3440),'t2':dict(x=0,y=y2-248,text='',kind='title1')}
del notes['t2']
json.dump(dict(v=3,createdOnFiles=dict(v=1,at=datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')),title='Nooklings: a year of worlds',launch=dict(view='canvas'),pages=[],boards=boards,order=order,notes=notes,designSystems=[]),open('project/canvas.json','w'),indent=1)
assert drawn<=set(e['place'] for e in YEAR), drawn-set(e['place'] for e in YEAR)
print(order,len(YEAR))
