# Grades the renders (a little more color and light), centers each dish, and writes the web sizes.
import cv2,numpy as np,glob,os,sys
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); SRC=HERE+'/final'; OUT=HERE+'/../kitchen'; W,H=720,540
def grade(i,sat=1.30,gain=1.10):
    a=i[...,3:].astype(np.float32)/255; c=i[...,:3].astype(np.float32)/255
    c=np.clip(c*gain,0,1); c=c+(c-c*c*(3-2*c))*-.38   # a gentle S curve
    l=(c*[.114,.587,.299]).sum(-1,keepdims=True); c=np.clip(l+(c-l)*sat,0,1)
    return np.dstack([(c*255).astype(np.uint8),i[...,3]])
def tidy(i):
    # A piece that bounced out of the bowl is not part of the dish: keep the biggest connected shape.
    n,lab,st,_=cv2.connectedComponentsWithStats((i[...,3]>30).astype(np.uint8)); k=1+int(np.argmax(st[1:,4])); m=cv2.dilate((lab==k).astype(np.uint8),np.ones((3,3))); i=i.copy(); i[m==0]=0; return i
def fit(i,frac,W,H,box=None):
    if box is None: ys,xs=np.where(i[...,3]>40); box=(xs.min()/i.shape[1],ys.min()/i.shape[0],xs.max()/i.shape[1],ys.max()/i.shape[0])
    x0,y0,x1,y1=[v*s for v,s in zip(box,(i.shape[1],i.shape[0])*2)]; k=min(W*frac/(x1-x0),H*.95/(y1-y0)); M=np.float32([[k,0,W/2-k*(x0+x1)/2],[0,k,H/2-k*(y0+y1)/2]])
    p=i.astype(np.float32); p[...,:3]*=p[...,3:]/255
    q=cv2.warpAffine(p,M,(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); a=np.clip(q[...,3:],1,255); q[...,:3]=np.where(q[...,3:]>0,q[...,:3]*255/a,0); return np.clip(q,0,255).astype(np.uint8),box
def save(i,p,q): Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGRA2RGBA)).save(p,quality=q,method=6,alpha_quality=88)
def one(n,src=SRC):
    p=f'{src}/{n}.png'; i=tidy(grade(cv2.imread(p,-1))); pan=n.startswith(('wo-','side-')) and n not in('wo-chili-lime-bowls','wo-egg-squares','wo-nuggets','wo-pizza-strips')
    # the vessel sets the size, so anything sticking up does not shrink the dish
    big,box=fit(i,.97 if pan else .84,W,H); save(big,f'{OUT}/dishes/{n}.webp',80); save(cv2.resize(big,(320,240),interpolation=cv2.INTER_AREA),f'{OUT}/dishes/{n}-s.webp',78)
    fr=sorted(glob.glob(f'{src}/a/{n}-*.png'))
    if len(fr) in (10,12):
        im=[Image.fromarray(cv2.cvtColor(fit(grade(cv2.imread(f,-1)),0.97 if pan else .84,480,360,box)[0],cv2.COLOR_BGRA2RGBA)) for f in fr]
        im[0].save(f'{OUT}/dishes/{n}-a.webp',save_all=True,append_images=im[1:],duration=[int(900/len(fr))]*(len(fr)-1)+[4000],loop=1,quality=62,alpha_quality=70,method=4)
if __name__=='__main__':
    os.makedirs(OUT+'/dishes',exist_ok=True); done=[os.path.basename(f)[:-5] for f in glob.glob(SRC+"/*.done")]
    for n in done:
        if '--all' in sys.argv or not os.path.exists(f'{OUT}/dishes/{n}.webp') or os.path.getmtime(f'{OUT}/dishes/{n}.webp')<os.path.getmtime(f'{SRC}/{n}.png'): one(n)
    print(len(done),'dishes', sum(os.path.getsize(f) for f in glob.glob(OUT+'/dishes/*'))//1024,'KB')
def foods():
    src=HERE+'/food'; os.makedirs(OUT+'/food',exist_ok=True); t=0
    for f in glob.glob(OUT+'/food/*'): os.remove(f)
    for p in glob.glob(src+'/*.png'):
        n=os.path.basename(p)[:-4]; i=grade(cv2.imread(p,-1),1.28,1.12); ys,xs=np.where(i[...,3]>16); i=i[ys.min():ys.max()+1,xs.min():xs.max()+1]
        W_,H_=(640,480) if n[0]=='@' else (216,216); k=min(W_*.96/i.shape[1],H_*.96/i.shape[0]); i=Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGRA2RGBA)).resize((int(i.shape[1]*k),int(i.shape[0]*k)),Image.LANCZOS)
        c=Image.new('RGBA',(W_,H_)); c.paste(i,((W_-i.width)//2,(H_-i.height)//(2 if n[0]=='@' else 1))); q=f"{OUT}/food/{n.lstrip('@')}.webp"; c.save(q,quality=80,method=6,alpha_quality=88); t+=os.path.getsize(q)
    print(len(os.listdir(OUT+'/food')),'food pictures',t//1024,'KB')
if __name__=='__main__': foods()
