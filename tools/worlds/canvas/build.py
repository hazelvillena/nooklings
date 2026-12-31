import json,html,datetime
W={'kelp':'e7bd98bc4f8eebbe934bf078c1398982','clouds':'5fbbc0c517b6427105751e0abf9cf8c6','burrow':'fcceb0dea11d9f769cc3f7d6a08175e6','owlTree':'14302439f7c8d863e7027548e4482944','pond':'63fdd71d757f58c97e18239f7c1f5439','aurora':'c10ff695c2016f6c2096aca13e6a7058','volcano':'3b6e77e409e2b2a4778cd6a3b2503567','hive':'9f1cb6ff80160b49bb25de49ae2e3147','cave':'a3ad1e53a73978f5ee4e2da22538f4fd','canyon':'a2c1fcc109d2f431d71ea2dd7d9d8378','harvest':'d3bbf7734fca12cb9d07b3e4798d4dd1','falls':'a0ea96caac79f036cde31967e6fd96de','autumn':'75da3d9b1a7a37fcfd05ed028dfc59ee','night':'334909c5a0e53ae5140c0d2ea522123d','rain':'ce2e871afe4c9de007297c779796e011','meadow':'c3ec6aadeb253404e15b69cf29572a3e','ruins':'10e1ca3b74fb538c9bee81990c293849','birch':'7e54fdfa00415cd2d829a2c362a3aeef','crystal':'b6582b7798faf6d117d095301139be2c'}
A=dict(zip('kelp clouds burrow owlTree pond aurora volcano hive cave canyon harvest falls'.split(),'6a18bb2be772e8a502ab92c7cf4f966d c97d17233aab4921338fa2fae007446d d41b761ddf804b154df136fda8ceab54 358ebfafe8eeacbe900bb97fe0466c82 f3646662a7403b98fa95ac7b98f4191b 9a5a23170db55e8e4b79fd5dd93bb350 28646fb77e8b6f97847ad9dd70f3d735 b5f9ee0fa0dab71b17be02b8fe0bf5a3 a8ce009d159a0718139f2c1139dc25be b63d322c8b9bd1a47058542dae1fdac4 feca62d4750f0a52276a4065b13e6b4d 200472a9314147ad54ac605c648be64c'.split()))
worlds=[('kelp','Kelp forest','Ollopod, a sea otter','Holds hands while it sleeps.','#bfe6e2'),('clouds','Cloud island','Flurrit, a long-tailed tit','Weighs less than a wish.','#dcd6f7'),('burrow','Under the roots','Delvin, a star-nosed mole','Knows you by your footsteps.','#e6c9a4'),('owlTree','Moonlit oak','Hushwing, a little owl','Asks who, never why.','#c3c9ec'),('pond','Lotus pond','Ribbert, a tree frog','Sings to the rain.','#f9cfe0'),('aurora','Northern lights','Snowbell, a harp seal pup','Slides first, thinks later.','#cfe6f5'),('volcano','Ember springs','Cindle, a fire salamander','Sleeps on the warm side.','#f7b98a'),('hive','Inside the hive','Humbry, a honeybee','Dances directions.','#ffdc7a'),('cave','Geode cave','Flittle, a fruit bat','Reads the dark by ear.','#dcc4f5'),('canyon','Red canyon','Skittabo, a jerboa','Never walks if it can hop.','#f9c9a0'),('harvest','Pumpkin harvest','Wheatle, a harvest mouse','Counts every grain.','#fbd08a'),('falls','Behind the waterfall','Rumbun, a red panda','Stands tall when surprised.','#c4e8b0')]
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
y2=3*824+240
strip('Pond-looks','One pond, four looks','The same drawing with new colors, weather and light.',[('pond','Summer day'),('autumn','Falling leaves'),('night','Starlight'),('rain','Soft rain')],0,y2,'#f9cfe0','#1d1a24')
strip('Places-today','Places in the game today','One meadow layout and five hiding spots, in different colors.',[('meadow','Meadow'),('ruins','Mossy ruins'),('birch','Birch wood'),('crystal','Crystal hollow')],1760,y2,'#fbf3dc','#1d1a24')
realms=[('Sea','#bfe6e2',['*Kelp forest, sea otter','Coral garden, seahorse','Tide pool, hermit crab','Moon jelly drift, baby octopus','Mangrove roots, mudskipper','Sea cave, puffin']),
('Sky','#dcd6f7',['*Cloud island, long-tailed tit','Swallow nest cliff, swallow','Dandelion drift, ladybird','Storm cloud, swift','Kite-high treetops, flying squirrel','Star field, luna moth']),
('Underground','#e6c9a4',['*Under the roots, star-nosed mole','Ant city, leafcutter ant','Rabbit warren, rabbit','Badger sett, badger cub','Truffle hollow, hedgehog','Fossil bed, pill bug']),
('Old forest','#c3c9ec',['*Moonlit oak, little owl','Fallen giant, chipmunk','Fern gully, shrew','Fairy ring, dormouse','Woodpecker wall, woodpecker','Misty pines, pine marten']),
('Still water','#f9cfe0',['*Lotus pond, tree frog','Beaver lodge, beaver kit','Reed maze, water vole','Duckweed cove, duckling','Bog of sundews, newt','Foggy marsh, heron chick']),
('Snow and ice','#cfe6f5',['*Northern lights, harp seal pup','Ice cave, arctic fox','Penguin beach, penguin chick','Frozen river, ermine','Alpine peak, pika','Snowy birches, snowshoe hare']),
('Fire and stone','#f7b98a',['*Ember springs, fire salamander','Black sand beach, turtle hatchling','Geyser field, bison calf','Basalt steps, rock hyrax','Obsidian lake, dragonfly','Ash garden, sunbird']),
('Tiny world','#ffdc7a',['*Inside the hive, honeybee','Dewdrop web, jumping spider','Sunflower face, bumblebee','Inside a tulip, hoverfly','Moss jungle, snail','Strawberry patch, field cricket']),
('Caves and crystals','#dcc4f5',['*Geode cave, fruit bat','Glow-worm tunnel, cave cricket','Salt cavern, olm','Amber vault, gecko','Underground falls, blind fish','Echo chamber, swiftlet']),
('Dry lands','#f9c9a0',['*Red canyon, jerboa','Dune sea, sand cat','Oasis, chameleon','Baobab plain, meerkat','Salt flat, flamingo chick','Night desert, elf owl']),
('Fields and gardens','#fbd08a',['*Pumpkin harvest, harvest mouse','Lavender rows, hummingbird','Tea terraces, wren','Orchard in bloom, robin','Rice paddies, rice frog','Windmill hill, lamb']),
('Jungle','#c4e8b0',['*Behind the waterfall, red panda','Orchid canopy, dart frog','Bamboo grove, panda cub','Sunken temple, gecko','Banana leaf tent, white bat','Vine bridge, baby sloth'])]
cols=''
for n,bg,items in realms:
    li=''
    for t in items:
        done=t[0]=='*'; a,b=t.lstrip('*').split(', ')
        li+=f'<li style="display: flex; justify-content: space-between; gap: 16px; padding: 9px 0; border-top: 2px solid rgba(29,26,36,0.16); font-size: 22px; line-height: 1.3"><span style="font-weight: 700">{a}{" (drawn)" if done else ""}</span><span style="font-weight: 500; text-align: right">{b}</span></li>\n'
    cols+=f'<div style="background: {bg}; padding: 26px 28px 20px; display: flex; flex-direction: column; gap: 12px">\n<h2 style="margin: 0; {D}; font-weight: 600; font-size: 32px; line-height: 1.1">{n}</h2>\n<ul style="margin: 0; padding: 0; list-style: none">\n{li}</ul>\n</div>\n'
y3=y2+488+320
add('Year-map','73 scenes for the year',0,y3,3440,1560,f'''<div style="width: 3440px; min-height: 1560px; box-sizing: border-box; background: #fbf3dc; color: #1d1a24; {B}; padding: 48px; display: flex; flex-direction: column; gap: 36px">
<div style="display: flex; align-items: baseline; gap: 36px">
<h1 style="margin: 0; {D}; font-weight: 600; font-size: 60px; line-height: 1.1; white-space: nowrap">73 scenes for the year</h1>
<p style="margin: 0; font-size: 26px; font-weight: 500; line-height: 1.4; max-width: 2200px">Twelve kinds of world with six scenes each, plus New Year fireworks over the snow. Five looks of every scene makes 365. Two days in a row never share a kind of world, and every day brings its own nookling. The animals below are the first one for each scene.</p>
</div>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px">
{cols}</div>
</div>''')
notes={'t1':dict(x=0,y=-300,text='Twelve new worlds, each with its own nookling',kind='title1',maxW=3440),'t2':dict(x=0,y=y2-248,text='',kind='title1')}
del notes['t2']
json.dump(dict(v=3,createdOnFiles=dict(v=1,at=datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')),title='Nooklings: a year of worlds',launch=dict(view='canvas'),pages=[],boards=boards,order=order,notes=notes,designSystems=[]),open('project/canvas.json','w'),indent=1)
print(order, sum(len(i[2]) for i in realms))
