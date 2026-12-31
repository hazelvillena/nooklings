import sys
from PIL import Image
d,*K=sys.argv[1:]
for n in range(0,len(K),6):
    s=Image.new('RGB',(1610,1551),'#222')
    for i,k in enumerate(K[n:n+6]): s.paste(Image.open(f'{d}/{k}.png').convert('RGB'),((i%2)*805,(i//2)*517))
    s.save(f'{d}/s{n}.png')
s=Image.new('RGB',(len(K)*130,270),'#cfd8cf')
for i,k in enumerate(K):
    for j,p in enumerate('ab'):
        im=Image.open(f'{d}/{p}-{k}.png').convert('RGBA').resize((128,128),0); s.paste(im,(i*130,j*134),im)
s.save(f'{d}/an.png')
