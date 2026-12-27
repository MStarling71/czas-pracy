from PIL import Image,ImageDraw
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
OUT='../dist' if os.path.isdir('../dist') else '..'  # składa ../index.html z trzech plików źródłowych i rysuje ikony
s=open('page.html').read().replace('/*CORE*/',open('core.js').read()).replace('/*SYNC*/',open('sync.js').read());open(OUT+'/index.html','w').write(s)
S=2048;im=Image.new('RGB',(S,S),'#14363a');d=ImageDraw.Draw(im)
for i,(a,b,o) in enumerate([(.24,.62,.62),(.24,.62,.76),(.24,.55,.55)]):
    y=int(S*(.33+.145*i));h=int(S*.09);d.rectangle([a*S,y,b*S,y+h],fill='#8fd3d8')
    if o>b:d.rectangle([b*S,y,o*S,y+h],fill='#ff8a45')
for n in(192,512):im.resize((n,n),Image.LANCZOS).save(f'{OUT}/icon-{n}.png')
