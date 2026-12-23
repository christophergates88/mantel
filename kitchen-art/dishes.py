from food import *
# extra things to eat
STEW=lambda i:BEEF(i)
CKS=lambda i:SHRED('#ddb77c','#f0d9ae','cks')(i); PNS=lambda i:SHRED('#b27a3a','#d6a565','pns')(i); FJS=lambda i:SHRED('#c4884a','#e0b27a','fjs')(i)
CRUMB=lambda i:blob(f'crumb{i}',mat('crumb','#93592e','#b98150',scale=7,rough=.45,coat=.35,sss=.06,bump=.7,bscale=16,sear='#5c3014',sear_at=.6),(.075,.062,.052),.3,2,i,3,sharp=.2)
def MEATBALL(i): return blob(f'mball{i}',mat('mball','#9a5a30','#b87643',scale=6,rough=.42,coat=.4,sss=.08,bump=.7,bscale=14,sear='#5a2c12',sear_at=.55),(.135,.135,.125),.12,2.2,i,4,sharp=.12)
def NUGGET(i): return blob(f'nug{i}',mat('nug','#cf8f3a','#e6b45c',scale=9,rough=.7,sss=.05,bump=1.,bscale=34,sear='#96551c',sear_at=.6),(.15,.12,.085),.2,1.6,i,4,2.6,sharp=.12)
def PATTY(i): return blob(f'patty{i}',mat('patty','#8a5129','#a9713f',scale=6,rough=.45,coat=.35,sss=.06,bump=.8,bscale=15,sear='#4e2610',sear_at=.55),(.31,.31,.085),.10,2.4,i,5,2.2,sharp=.10)
def CHOP(i): return blob(f'chop{i}',mat('chop','#d3a468','#e6c48f',scale=3.5,rough=.4,coat=.4,sss=.15,bump=.4,sear='#7d3f14',sear_at=.46),(.36,.27,.075),.16,1.3,i,5,2.4,sharp=.05)
def BREAST(i): return blob(f'breast{i}',mat('breast','#dcae66','#edcf96',scale=3.2,rough=.38,coat=.45,sss=.15,bump=.4,sear='#86450f',sear_at=.48),(.40,.23,.125),.18,1.2,i,5,2.1,sharp=.05,flat=.6)
def THIGH(i): return blob(f'thigh{i}',mat('chx','#d9a45f','#e8c48a',scale=4,rough=.42,coat=.3,sss=.15,bump=.4,bscale=12,sear='#7d3f14',sear_at=.5),(.33,.25,.105),.22,1.4,i,5,2.2,sharp=.07)
def SLICE(c,cr,n,d=(.33,.23)):
    """A carved slice: pale inside, dark crust all round."""
    def f(i):
        a=mat(n,c[0],c[1],scale=2.4,rough=.42,coat=.3,sss=.2,bump=.25,bscale=20,var=.05); b=mat(n+'c',cr,cr,scale=5,rough=.45,coat=.3,bump=.6)
        V=[];F=[];M=[];ns=64;rings=[(0,.03),(.5,.033),(.86,.031),(.95,.028),(1.,.012),(1.,-.012),(.95,-.028),(.5,-.033),(0,-.03)]
        for q,z in rings:
            for j in range(ns): t=6.2832*j/ns; w=1+.10*noise.noise(Vector((math.cos(t)*1.4+i,math.sin(t)*1.4,i))); V.append((q*d[0]*math.cos(t)*w,q*d[1]*math.sin(t)*w,z+.012*math.sin(q*math.cos(t)*3+i)))
        for k in range(len(rings)-1):
            for j in range(ns): F.append([k*ns+j,k*ns+(j+1)%ns,(k+1)*ns+(j+1)%ns,(k+1)*ns+j][::-1]); M.append(1 if 3<=k<=5 else 0)
        me=mesh(f'{n}{i}',V,F,a); me.materials.append(b); me.polygons.foreach_set('material_index',M); return me
    return f
APPLE=lambda i:_apple(i)
def _apple(i):
    sk=mat('apskin','#b22a1e','#cf4a2e',rough=.3,coat=.6,bump=.05); fl=mat('apflesh','#ecd08e','#f5e2b0',scale=5,rough=.4,coat=.35,sss=.25,bump=.2,sear='#b9742c',sear_at=.6); V=[];F=[];M=[];n=16;k=8
    for a in range(n+1):
        t=math.pi*(.08+.84*a/n); 
        for b in range(k+1): s=(b/k-.5)*.62; r=.2*(1); V.append((r*math.cos(t),r*math.sin(t)*math.cos(s)-.12,r*math.sin(t)*math.sin(s)))
        V.append((.19*math.cos(t),.05*math.sin(t)-.12,0))
    w=k+2
    for a in range(n):
        for b in range(k): F.append([a*w+b,a*w+b+1,(a+1)*w+b+1,(a+1)*w+b]); M.append(0)
        F.append([a*w+k,a*w+k+1,(a+1)*w+k+1,(a+1)*w+k]); M.append(1); F.append([a*w+k+1,a*w,(a+1)*w,(a+1)*w+k+1]); M.append(1)
    me=mesh(f'apple{i}',V,F,sk); me.materials.append(fl); me.polygons.foreach_set('material_index',M); return me
def MELT(c1='#f7e7bd',c2='#fff3d4',n='melt',sz=(.24,.2,.035)): return lambda i:blob(f'{n}{i}',mat(n,c1,c2,scale=5,rough=.3,coat=.5,sss=.35,bump=.12,sear='#d79a45',sear_at=.68),sz,.35,1.7,i,4,2)
CHED=MELT('#ef9f27','#f7b73f','ched',(.27,.25,.022))
def CHEESESQ(i):
    m=mat('chsq','#f2a02a','#f7b445',rough=.3,coat=.5,sss=.3,bump=.05); V=[];F=[];n=18
    for a in range(n+1):
        for b in range(n+1): x,y=(a/n-.5)*.56,(b/n-.5)*.56; r=math.hypot(x,y); V.append((x,y,-max(0,r-.25)**1.3*1.6+.01*noise.noise(Vector((x*6+i,y*6,0)))))
    for a in range(n):
        for b in range(n): F.append([a*(n+1)+b,a*(n+1)+b+1,(a+1)*(n+1)+b+1,(a+1)*(n+1)+b])
    return mesh(f'chsq{i}',V,F,m)
def LENTIL(i): return blob(f'len{i}',mat('lentil','#8a6a35','#a98448',rough=.4,coat=.35,bump=.1),(.034,.034,.016),.1,1,i,2)
def PENNE(i): return tube(f'penne{i}',mat('penne','#d9b06a','#e8c888',scale=6,rough=.4,coat=.35,sss=.2,bump=.1),[(t,0,0) for t in np.linspace(-.14,.14,6)],[.048]*6,12)
def BERRY(i): return blob(f'berry{i}',mat('berry','#2b2f5c','#454b80',scale=6,rough=.5,coat=.15,bump=.15),(.05,.05,.046),.06,2,i,3)
def OAT(i): return blob(f'oat{i}',mat('oat','#dcc08c','#ecd8ae',rough=.6,bump=.3),(.032,.022,.006),.2,2,i,2)
def disc(n,a,b,sear,rx,h,bev=.03,amp=.05,sa=.55,bump=.5):
    return lambda i:lathe(f'{n}{i}',mat(n,a,b,scale=4,rough=.55,coat=.12,sss=.12,bump=bump,bscale=16,sear=sear,sear_at=sa),smooth([(0,0),(rx-bev,0),(rx,bev*.5),(rx,h-bev*.6),(rx-bev,h),(0,h*1.02)],2),56,wob=amp,seed=i)
def muffin(n,a,b,sear,r=.2):
    return lambda i:lathe(f'{n}{i}',mat(n,a,b,scale=6,rough=.6,coat=.08,sss=.1,bump=.9,bscale=18,sear=sear,sear_at=.56),smooth([(0,0),(r*.72,0),(r*.95,r*.75),(r*1.12,r*.92),(r*1.05,r*1.2),(r*.6,r*1.5),(0,r*1.6)],3),48,wob=.09,seed=i)
def bar(n,a,b,sear,d=(.40,.30,.15),amp=.018,bump=.9): return lambda i:rbox(f'{n}{i}',mat(n,a,b,scale=8,rough=.6,coat=.06,sss=.08,bump=bump,bscale=18,sear=sear,sear_at=.57),d,.022,amp,4,i,cuts=16)
def TRI(i):
    a=mat('tort','#e2bd7c','#efd6a4',scale=5,rough=.6,sss=.1,bump=.3,sear='#8f5620',sear_at=.62); f=mat('tfill','#2f1d18','#5a3325',scale=9,rough=.4,coat=.3,bump=.6); c=mat('tch','#f0a62f','#f7bd50',rough=.35,coat=.4,sss=.3,bump=.2); V=[];F=[];M=[];n=14
    def layer(z,h,k,mi,L=.52):
        o=len(V)
        for s in (0,1):
            for a_ in range(n+1):
                for b in range(n+1): r=a_/n*L*k; t=(b/n-.5)*.78*k; V.append((r*math.cos(t)-.3,r*math.sin(t),z+(h if s else 0)+.022*noise.noise(Vector((r*6+i,t*4,mi)))+(.018*(a_/n)**6 if s else 0)))
        q=(n+1)**2
        for s in (0,1):
            for a_ in range(n):
                for b in range(n): e=o+s*q+a_*(n+1)+b; g=[e,e+1,e+n+2,e+n+1]; F.append(g if s==0 else g[::-1]); M.append(mi)
        for b in range(n): e=o+n*(n+1)+b; F.append([e,e+q,e+q+1,e+1]); M.append(mi)
        for a_ in range(n):
            for b in (0,n): e=o+a_*(n+1)+b; F.append([e,e+q,e+q+n+1,e+n+1]); M.append(mi)
    layer(0,.022,1,0); layer(.024,.04,.985,1); layer(.05,.02,1.0,2); layer(.075,.022,1,0)
    me=mesh(f'tri{i}',V,F,a); me.materials.append(f); me.materials.append(c); me.polygons.foreach_set('material_index',M); return me
def PEPHALF(col,i):
    m=mat('phalf'+col,col,col,scale=4,rough=.28,coat=.7,sss=.12,bump=.1,sear='#4a1a0a',sear_at=.7); V=[];F=[];nu,nv=36,16
    for a in range(nu):
        t=6.2832*a/nu; lob=1+.07*math.cos(3*t+i)
        for b in range(nv+1): p=b/nv*1.5; V.append((.40*math.cos(t)*math.sin(p+.07)*lob,.27*math.sin(t)*math.sin(p+.07)*lob,-.22*math.cos(p)))
        V.append((.37*math.cos(t)*lob,.245*math.sin(t)*lob,-.02))
    w=nv+2
    for a in range(nu):
        for b in range(w-1): F.append([a*w+b,((a+1)%nu)*w+b,((a+1)%nu)*w+b+1,a*w+b+1])
    return mesh(f'ph{col}{i}',V,F,m)
def stuffed(i,x,y,col):
    z=.27; r=Euler((0,0,R.uniform(-.2,.2))); obj(PEPHALF(col,i),(x,y,z),r); fm=mat('tacofill','#8a4a26','#a9653a',scale=8,rough=.42,coat=.35,bump=1.,bscale=18,sear='#4a2210',sear_at=.6)
    obj(blob(f'tf{i}',fm,(.35,.225,.11),.16,3.2,i,5,2.2,sharp=.3),(x,y,z),r); obj(CHED(i),(x,y,z+.105),r,(.95,.62,1.1)); bpy.context.view_layer.update()
    scatter(V(BLACK,3),5,.2,i,(.7,.8),center=(x,y)); scatter(V(PARS,4),4,.2,i+9,(.6,.9),center=(x,y))
def garnish(n=14,kind=PARS,area=.62,rect=None,s=(.75,1.15),seed=4): scatter(V(kind,6),n,area,seed,s,rect=rect)
def pepper(n=110,rect=(1.1,.72),area=None): scatter(V(PINCH),n,area or 1,5,rect=None if area else rect)
def lay(f,spots,z=.12,s=1,tilt=.06,rz=.25): return [obj(f(i),(x,y,z),(R.uniform(-tilt,tilt),R.uniform(-tilt,tilt),(a if a is not None else 0)+R.uniform(-rz,rz)),s) for i,(x,y,a) in enumerate(spots)]
def fill(protos,n,rect=(1.08,.70),z0=.5,seed=2,tilt=1.2,dz=.02,s=(.9,1.1)): return drop(protos,n,.7,z0,dz,seed,tilt,s,rect)
def bowlfood(items,z=.31,sc=None,fr=90,sink=.062,**k):
    v=bowl(); f=[]
    if sc: s,fl=sauce(z,*sc,sink=sink,**k); f=[fl]
    settle(v+f,items(),fr)
def fan(f,n,x0=-.42,y=.0,dx=.2,z=.17,lean=.62,rz=1.5,s=1):
    """Carved slices leaning on each other."""
    return [obj(f(i),(x0+i*dx,y+.02*math.sin(i*2),z),Euler((0,-lean,0)).to_matrix().to_4x4().to_euler() if 0 else (0,-lean,R.uniform(-.08,.08)),s) for i in range(n)]
T=lambda c=('#b5301a','#cf4a2a'),n='tom',s=.09:DICE(c,n,s)
SP=DICE(('#e07a1f','#ec9538','#a34a12'),'spc',.15)
def D_chili(beans=(KIDNEY,),meat=BEEF,sc=('#6e1d0e','#8c2d14'),extra=(),cream=True,nm=21,herb=PARS,z=.33):
    def it():
        o=drop(V(meat),int(nm*1.35),.62,.5,.05,1)
        for q,b in enumerate(beans): o+=drop(V(b),44 if len(beans)==1 else 30,.62,.9+q*.3,.04,2+q)
        for q,(e,n) in enumerate(extra): o+=drop(V(e),int(n*1.5),.62,1.5+q*.3,.05,7+q)
        return o
    bowlfood(it,z,sc)
    if cream: obj(CREAM(1),(.1,.06,z+.12)); bpy.context.view_layer.update()
    garnish(13,herb)
def D_shred(a,b,c,d,sc,top=(),herb=PARS,wedge=None,extra=()):
    def it():
        o=drop(V(SHRED(a,b,'sa'),7),120,.56,.35,.02,1,.6)+drop(V(SHRED(c,d,'sb'),4),40,.52,1.6,.03,2,.6)
        for q,(e,n) in enumerate(extra): o+=drop(V(e),n,.6,2.2+q*.4,.05,7+q,1.2)
        return o
    bowlfood(it,.2,sc,95,.02)
    if wedge: scatter([wedge(0)],2,.38,9,(.9,1),mind=.42,lift=.06,tilt=.45)
    garnish(18,herb)
def D_ricebowl(items,herb=PARS,wedge=None,seed=2):
    v=bowl(); b=rice(); fl=obj(blob('col',None,(.86,.86,.16),.05,2,3,4),(0,0,.2)); fl.hide_render=True; settle(v+[fl],items(),95); bpy.data.objects.remove(fl)
    if wedge: scatter([wedge(0)],2,.5,9,(.9,1),mind=.5,lift=.06,tilt=.4)
    garnish(14,herb)
def D_pan(items,herbs=12,wedge=None,fr=90,nw=4,pre=()):
    v=pan(); settle(v,items(),fr)
    if wedge: scatter([wedge(0)],nw,1,9,(.85,1.),rect=(.95,.55),mind=.55,lift=.03)
    garnish(herbs,rect=(1.1,.7),s=(.55,.9)); pepper()
g2=lambda n,m,x,y:[((i%n-(n-1)/2)*x,((i//n)-(m-1)/2)*-y,None) for i in range(n*m)]
def on_plate(f,spots,z=.06,s=1,color='#ece4d4',tilt=.05,rz=.4): 
    v=plate(color); it=lay(f,spots,z,s,tilt,rz); settle(v,it,60); return it
def stack(f,rows,dx,dy,dz,s=1,color='#ece4d4',z=.07):
    v=plate(color); it=[]
    for lv,(n,m) in enumerate(rows):
        for i in range(n*m): it.append(obj(f(len(it)),((i%n-(n-1)/2)*dx+R.uniform(-.02,.02),((i//n)-(m-1)/2)*dy+R.uniform(-.02,.02),z+lv*dz),(0,0,R.uniform(-.14,.14)),s))
    settle(v,it,70); return it
def pot_roast():
    def it(): return drop(V(lambda i:blob(f'roast{i}',mat('beef','#6b3720','#8c4c2c',scale=4,rough=.38,coat=.45,sss=.08,bump=.5,bscale=11,sear='#3a1a0e',sear_at=.55),(.30,.22,.15),.24,1.4,i,5,2.4,sharp=.14)),4,.4,.5,.2,1,.5)+drop(V(SPUD),12,.72,1.4,.06,2)+drop(V(COIN),20,.72,2.1,.04,3)+drop(V(ONION),8,.66,2.8,.05,4)
    bowlfood(it,.24,('#4a2412','#64351c'),95,.04); garnish(16)
def beef_stew():
    def it(): return drop(V(BEEF),18,.6,.5,.06,1)+drop(V(SPUD),13,.62,1.4,.06,2)+drop(V(COIN),30,.66,2.1,.04,3)
    bowlfood(it,.33,('#5a2d14','#77401f')); garnish(14)
def lentil():
    v=bowl(); s,fl=sauce(.34,'#7a4c1e','#9a672c',sink=.03); it=drop(V(LENTIL),150,.78,.45,.008,1)+drop(V(COIN),16,.7,1.6,.04,2)+drop(V(T()),12,.7,2.2,.05,3); settle(v+[fl],it,80); obj(CREAM(1),(.12,.04,.43)); bpy.context.view_layer.update(); scatter(V(SPIN,5),9,.62,4,(.6,.85))
D={
 'pot-roast':pot_roast,'beef-stew':beef_stew,'lentil-stew':lentil,
 'carnitas':lambda:D_shred('#a8642c','#d29a58','#6e3a18','#8f5426',('#7a4218','#9a5a26'),wedge=LIME),
 'barbacoa':lambda:D_shred('#6b3a1c','#8c5228','#3f1f0e','#5a3016',('#4a2410','#6a3518'),wedge=LIME,extra=[(DICE(('#7d9a34','#9cb84c'),'chil',.06),14)]),
 'verde-pork':lambda:D_shred('#b98a4a','#d8b071','#8a5f2c','#a87a3c',('#6f7a22','#8c983a'),wedge=LIME,extra=[(DICE(('#7d9a34','#9cb84c'),'chil',.06),18)]),
 'italian-beef':lambda:D_shred('#74401f','#94592e','#472310','#633619',('#5a2a10','#7a3e18'),extra=[(PEP('#c9281a','pr'),7),(PEP('#e0a01c','py'),6)]),
 'beef-chili':lambda:D_chili(),
 'turkey-chili':lambda:D_chili((KIDNEY,BLACK),CRUMB,('#7a2410','#98381a'),[(T(),12)],nm=62),
 'sweet-potato-chili':lambda:D_chili((),BEEF,('#6e1d0e','#8c2d14'),[(SP,18),(T(),10)],nm=11),
 'chicken-sp-chili':lambda:D_chili((BLACK,),CKS,('#8a3212','#a8481c'),[(SP,14)],nm=26),
 'white-chili':lambda:D_chili((WHITE,),CKS,('#d3b06f','#e6cd98'),[(DICE(('#7d9a34','#9cb84c'),'chil',.06),18)],nm=30),
 'coconut-chicken':lambda:D_chili((),CKS,('#d08a22','#e6a83c'),[(SP,20)],cream=False,nm=30,herb=SPIN),
 'peanut-chicken':lambda:(D_ricebowl(lambda:drop(V(PNS,6),58,.44,.6,.03,1,.6)+drop(V(PEP('#c9281a','pr')),5,.5,2.6,.05,2,.7),wedge=LIME),scatter(V(SPIN,5),10,.5,11,(.5,.75))),
 'tuscan-chicken':lambda:D_chili((WHITE,),CHX,('#c4622e','#d98448'),[(T(),12)],cream=False,nm=14,herb=SPIN),
 'cacciatore':lambda:(bowlfood(lambda:drop(V(PENNE),40,.7,.42,.02,5)+[obj(THIGH(i),(x,y,1.5+i*.3),(0,0,i*1.3),.92) for i,(x,y) in enumerate([(-.27,.12),(.25,.2),(.02,-.24)])]+drop(V(PEP('#c9281a','pr')),9,.5,2.6,.05,2,.7)+drop(V(PEP('#5b8a26','pg')),7,.5,3.1,.05,3,.7),.26,('#8f2410','#ac3a1a'),110,.05),garnish(12)),
 'burrito-bowl':lambda:D_ricebowl(lambda:drop(V(SHRED('#c98a4a','#e0ae72','sa'),6),44,.42,.6,.03,1,.6)+drop(V(BLACK),26,.62,1.4,.03,2)+drop(V(CORN),44,.64,1.9,.015,3)+drop(V(T()),16,.6,2.4,.04,4),wedge=LIME),
 'fajita-bowls':lambda:D_ricebowl(lambda:drop(V(FJS,6),40,.36,.6,.03,1,.6)+drop(V(PEP('#c9281a','pr')),12,.6,1.8,.04,2,.8)+drop(V(PEP('#e0a01c','py')),10,.6,2.3,.04,3,.8)+drop(V(PEP('#5b8a26','pg')),8,.6,2.7,.04,4,.8)+drop(V(ONION),8,.6,3.0,.04,5,.8),wedge=LIME),
 'turkey-taco':lambda:(bowlfood(lambda:drop(V(CRUMB,6),120,.62,.4,.012,1)+drop(V(BLACK),30,.62,1.9,.03,2)+drop(V(CORN),46,.64,2.8,.015,3)+drop(V(T()),14,.6,3.5,.04,4),.2,('#6e2410','#8a3518'),100,.03),garnish(16)),
 'chicken-marinara':lambda:(bowlfood(lambda:drop(V(PENNE),46,.7,.42,.02,5)+drop(V(CHX),15,.45,1.6,.06,1),.27,('#9a2210','#b83a1c'),110,.05),scatter(V(MELT(sz=(.2,.17,.03))),8,.5,3,(.7,1),mind=.22,lift=0,tilt=.1),garnish(9,SPIN,s=(.28,.42),seed=8)),
 'balsamic-chicken':lambda:D_pan0(lambda:lay(lambda i:blob(f'bth{i}',mat('bals','#6b341a','#8a4c26',scale=4,rough=.28,coat=.8,sss=.08,bump=.4,sear='#2f140a',sear_at=.52),(.30,.23,.105),.22,1.4,i,5,2.2,sharp=.07),[(-.3,.18,.4),(.26,.22,-.5),(.0,-.2,.1)],.5)+drop(V(SPUD),11,.7,1.2,.05,2)+drop(V(GB,6),18,.62,1.8,.04,3,.6)),
 'greek-chicken':lambda:D_pan0(lambda:lay(THIGH,[(-.3,.18,.4),(.26,.22,-.5),(.0,-.2,.1)],.5)+drop(V(SPUD),16,.72,1.2,.05,2),LEMON),
 'turkey-breast':lambda:D_pan0(lambda:fan(SLICE(('#f0dcb4','#f8ebcf'),'#8a4c1c','tb',(.34,.25)),6,-.46,.1,.17,.42)+drop(V(CARROT),16,.7,1.4,.05,2,.5)),
 'pork-loin':lambda:D_pan0(lambda:fan(SLICE(('#ecd2ae','#f5e4c8'),'#7a4018','pl',(.31,.25)),6,-.46,.12,.17,.42)+drop(V(SPUD),9,.72,1.4,.05,2)+drop(V(COIN),14,.72,1.9,.05,3)),
 'pork-apples':lambda:D_pan0(lambda:fan(SLICE(('#ecd2ae','#f5e4c8'),'#7a4018','pl',(.31,.25)),6,-.46,.12,.17,.42)+drop(V(APPLE),13,.7,1.4,.05,2,.7)+drop(V(SP),8,.7,2.0,.05,3)),
 'applesauce':lambda:(bowl('#9fb0a0','#4e5b4e'),sauce(.36,'#c4873a','#d9a656',rough=.34,coat=.4,amp=.04,sss=.15,bump=.9,name='asauce'),bpy.context.view_layer.update(),scatter(V(lambda i:blob(f'cin{i}',mat('cin','#7a3d14','#9a5520',rough=.9,bump=0),(.016,.013,.007),.3,2,i,1)),520,.42,5,(.5,1.5),lift=.008),scatter(V(APPLE),3,.25,3,(.75,.85),mind=.2,lift=.03,tilt=.5)),
 # Wonder Oven dinners
 'wo-lemon-chicken':lambda:D_pan(lambda:lay(THIGH,[(-.62,.3,.3),(.05,.33,-.2),(.68,.28,.5),(-.34,-.3,-.3),(.4,-.3,.2)],.14,1.08)+fill(V(SPUD),26),wedge=LEMON),
 'wo-salmon':lambda:D_pan(lambda:lay(SALMON,[(-.42,.27,0),(.42,.27,0),(-.42,-.27,0),(.42,-.27,0)],.12,1.08,.02,.1)+fill(V(FLORET,6),54,tilt=.9),wedge=LEMON,nw=3),
 'wo-meatballs':lambda:meatballs(),
 'wo-fajitas':lambda:D_pan(lambda:fill(V(CHX),30)+fill(V(PEP('#c9281a','pr')),24,z0=.9,seed=3,tilt=.6)+fill(V(PEP('#e0a01c','py')),20,z0=1.3,seed=4,tilt=.6)+fill(V(PEP('#5b8a26','pg')),18,z0=1.7,seed=5,tilt=.6)+fill(V(ONION),18,z0=2.1,seed=6,tilt=.6),wedge=LIME,nw=3),
 'wo-pork-tenderloin':lambda:D_pan(lambda:fan(SLICE(('#edcdb0','#f6e2cb'),'#6e3a16','pt',(.27,.23)),8,-.62,.2,.17,.2)+fill(V(SP),46,(1.08,.70))),
 'wo-drumsticks':lambda:D_pan(lambda:[obj(DRUM(i),(-.74+(i%4)*.46,.30-(i//4)*.56,.24),(0,0,(1.5 if i%2 else -1.5)+R.uniform(-.2,.2)),.98) for i in range(8)]+fill(V(GB,6),58,z0=.7,tilt=.4)),
 'wo-stuffed-peppers':lambda:(pan(),[stuffed(i,(-.76+(i%3)*.76),(.3-(i//3)*.6),['#c62a1a','#e2a11e','#c62a1a','#e2a11e','#c62a1a','#e2a11e'][i]) for i in range(6)]),
 'wo-dijon-chicken':lambda:D_pan(lambda:lay(BREAST,[(-.55,.24,.2),(.15,.26,-.15),(.8,.12,1.3)],.16,1.08)+fill(V(CARROT),48,tilt=.4)),
 'wo-pork-chops':lambda:D_pan(lambda:lay(CHOP,[(-.55,.28,.2),(.3,.3,-.25),(-.3,-.32,-.2),(.55,-.28,.3)],.14,1.05)+fill(V(APPLE),26,tilt=.6)),
 'wo-turkey-burgers':lambda:burgers(),
 'wo-chili-lime-bowls':lambda:D_ricebowl(lambda:drop(V(CHX),17,.5,.6,.05,1)+drop(V(FLORET,6),13,.62,1.5,.07,2,.9),wedge=LIME),
 # Cason's food
 'banana-pancakes':lambda:(stack(disc('pcake','#e3b567','#f0cf90','#a9652a',.29,.055,.03,.06,.5,.2),[(3,1),(2,1),(1,1)],.52,.4,.09),scatter(V(BERRY),10,.7,3,(.9,1.1),mind=.14,lift=.03)),
 'egg-cups':lambda:(stack(muffin('eggc','#f0c94a','#f8de80','#c08328'),[(3,2),(2,1)],.46,.44,.36),scatter(V(SPIN,4),12,.6,3,(.28,.42))),
 'oat-cups':lambda:(stack(muffin('oatc','#c08d4c','#d9ae6e','#8a5220'),[(3,2),(2,1)],.46,.44,.36),scatter(V(BERRY),12,.55,3,(.6,.8),mind=.1,lift=.01),scatter(V(OAT),40,.6,6)),
 'french-toast':lambda:stack(bar('frt','#d9973e','#ecb866','#8a4a16',(.66,.17,.13),.012,.6),[(1,4),(1,3),(1,2)],.6,.22,.15),
 'yogurt-muffins':lambda:(stack(muffin('ymf','#dcae62','#ecca8c','#a5692a',.15),[(4,3),(3,2)],.35,.34,.27),scatter(V(OAT),30,.6,6)),
 'oat-cookies':lambda:(stack(disc('cook','#c9985a','#dfb67c','#8d5a28',.23,.09,.05,.10,.55,1.),[(3,2),(2,1)],.48,.44,.11),scatter(V(OAT),70,.62,6)),
 'pb-bars':lambda:(stack(bar('pbb','#b47a36','#cf9a54','#7c4818'),[(2,2),(1,2)],.46,.38,.17),scatter(V(OAT),60,.5,6)),
 'turkey-meatballs':lambda:(stack(MEATBALL,[(4,3),(3,2),(1,1)],.29,.28,.22,.95),garnish(12,area=.5)),
 'broccoli-bites':lambda:(stack(lambda i:NUGG2(i),[(4,3),(3,2)],.33,.32,.2),garnish(10,area=.5)),
 'sweet-potato-sticks':lambda:settle(plate('#ece4d4'),drop(V(FRY,7),44,.5,.3,.03,2,.3),90),
 'yogurt-drops':lambda:stack(lambda i:blob(f'drop{i}',mat('dropa' if i%2 else 'dropb',*(('#c9a0cf','#dcbbe0') if i%2 else ('#f2e9ee','#fbf6f8')),rough=.45,sss=.3,bump=.15,var=.03),(.085,.085,.06),.10,2,i,3,2,flat=.4),[(6,5),(4,3)],.2,.2,.1),
 'apple-oat-squares':lambda:(stack(bar('aos','#c9965a','#e0b67e','#95602a',(.40,.36,.15)),[(2,2),(1,1)],.46,.42,.17),scatter(V(APPLE),4,.75,4,(.7,.8),mind=.5,lift=.03,tilt=.3),scatter(V(OAT),50,.5,6)),
 'turkey-patties':lambda:(stack(lambda i:PATTY(i),[(3,2),(2,1)],.46,.42,.12,.68),garnish(10,area=.5)),
 'blueberry-bars':lambda:(stack(bar('bbb','#b98a58','#d3aa7a','#8a5a30'),[(2,2),(1,2)],.46,.38,.17),scatter(V(BERRY),16,.5,3,(.55,.75),mind=.1,lift=-.01),scatter(V(OAT),40,.5,6)),
 'bean-quesadillas':lambda:(quesa(),garnish(8,area=.5)),
 'wo-egg-squares':lambda:(stack(bar('esq','#f0cb52','#f8e08a','#c8892c',(.40,.36,.12),.02,.5),[(2,2),(1,2)],.46,.42,.14),scatter(V(T(('#c9281a','#dc4a30'),'pd',.045)),34,.55,3,mind=.05,lift=0.),scatter(V(SPIN,4),12,.5,7,(.2,.32))),
 'wo-nuggets':lambda:(settle(plate('#ece4d4'),drop(V(NUGGET,6),26,.42,.3,.07,2),90),garnish(8,area=.5)),
 'wo-pizza-strips':lambda:(stack(lambda i:strip(i),[(1,4),(1,2)],.6,.25,.1),scatter(V(SPIN,4),12,.5,7,(.25,.4))),
 # Wonder Oven sides
 'side-broccoli':lambda:D_pan(lambda:fill(V(FLORET,6),58,tilt=.9),wedge=LEMON,nw=2),
 'side-green-beans':lambda:D_pan(lambda:fill(V(GB,8),110,tilt=.4,dz=.012)),
 'side-sweet-potato':lambda:D_pan(lambda:fill(V(FRY,8),80,tilt=.35,dz=.015)),
 'side-carrots':lambda:D_pan(lambda:fill(V(CARROT,8),84,tilt=.4,dz=.015)),
 'side-potatoes':lambda:D_pan(lambda:fill(V(SPUD,8),46)),
 'side-peppers':lambda:D_pan(lambda:fill(V(PEP('#c9281a','pr')),42,tilt=.6)+fill(V(PEP('#e0a01c','py')),36,z0=1.2,seed=3,tilt=.6)+fill(V(ONION),30,z0=1.8,seed=4,tilt=.6)),
 'side-apples':lambda:D_pan(lambda:fill(V(APPLE,8),48,tilt=.7),herbs=0),
}
def D_pan0(items,wedge=None):
    """A slow cooker dinner that is served on a plate instead of in a bowl."""
    v=plate('#e9e0cf','#7a6248',1.06); settle(v,items(),95)
    if wedge: scatter([wedge(0)],3,.6,9,(.85,1.),mind=.5,lift=.03)
    garnish(14); pepper(70,area=.6)
def meatballs():
    v=pan(); m=mat('marin','#9a2210','#b83a1c',scale=3,rough=.2,coat=.7,sss=.1,bump=.5,bscale=10,var=0); V_=[];F=[];n=90
    for a in range(n+1):
        for b in range(n+1): x,y=(a/n-.5)*2.2,(b/n-.5)*1.48; V_.append((x,y,.115+.03*noise.fractal(Vector((x*3,y*3,1)),1,2,4)-.09*max(0,(abs(x)/1.1)**14+(abs(y)/.74)**14)))
    for a in range(n):
        for b in range(n): F.append([a*(n+1)+b,(a+1)*(n+1)+b,(a+1)*(n+1)+b+1,a*(n+1)+b+1])
    obj(mesh('ms',V_,F,m)); it=[obj(MEATBALL(i%8),(-.9+(i%6)*.36+R.uniform(-.03,.03),.52-(i//6)*.345+R.uniform(-.03,.03),.2),(R.random()*3,R.random()*3,0),1.12) for i in range(24)]; bpy.context.view_layer.update()
    scatter(V(MELT(sz=(.2,.17,.03)),6),17,1,3,(.7,1.1),rect=(.95,.58),mind=.2,lift=-.004,tilt=.1); garnish(16,SPIN,rect=(1.0,.6),s=(.22,.36)); pepper()
def burgers():
    v=pan(); it=lay(PATTY,[(-.78,.32,0),(-.08,.34,0),(-.46,-.32,0),(.24,-.3,0),(.62,.32,0)],.14,1.05); f=fill(V(FRY,7),46,(1.05,.68),.8,3,.3)
    settle(v,it+f,90); bpy.context.view_layer.update()
    for i,o in enumerate(it): obj(CHEESESQ(i),(o.matrix_world.translation.x,o.matrix_world.translation.y,o.matrix_world.translation.z+.098),(0,0,R.uniform(0,1.5)),1.0)
    garnish(10,rect=(1.0,.6),s=(.5,.8)); pepper(60)
def NUGG2(i): return blob(f'bb{i}',mat('bb','#8aa048','#b4b860',scale=8,rough=.6,sss=.08,bump=1.,bscale=26,sear='#b9802c',sear_at=.55),(.15,.15,.10),.16,2,i,4,2.3,sharp=.14)
def quesa():
    v=plate('#ece4d4')
    for i in range(7): a=i*6.2832/7; obj(TRI(i),(.34*math.cos(a),.34*math.sin(a),.09+.05*(i%2)),(0,-.06,a+3.1416+.25),1.12)
def strip(i):
    m=mat('pzc','#e2bd7c','#efd6a4',scale=5,rough=.6,bump=.3,sear='#8f5620',sear_at=.62); s=mat('pzs','#a82a12','#c2441e',rough=.3,coat=.5,bump=.5); c=mat('pzm','#f7e7bd','#fff3d4',scale=5,rough=.3,coat=.5,sss=.3,bump=.2,sear='#d08a35',sear_at=.6); V_=[];F=[];M=[]
    for k,(me,z) in enumerate(((rbox('t',m,(.95,.21,.03),.01,.008,3,i,cuts=20),0),(rbox('t',s,(.90,.18,.02),.008,.014,4,i+3,cuts=20),.02),(rbox('t',c,(.84,.15,.022),.01,.03,5,i+7,cuts=22),.034))):
        o=len(V_); V_.extend((v.co[0],v.co[1],v.co[2]+z) for v in me.vertices); F.extend([x+o for x in p.vertices] for p in me.polygons); M.extend([k]*len(me.polygons)); bpy.data.meshes.remove(me)
    me=mesh(f'strip{i}',V_,F,m); me.materials.append(s); me.materials.append(c); me.polygons.foreach_set('material_index',M); return me

def plate_scale():
    """Cason's food sits on a smaller plate, so it fills the picture."""
KID={'banana-pancakes','egg-cups','oat-cups','french-toast','yogurt-muffins','oat-cookies','pb-bars','turkey-meatballs','broccoli-bites','sweet-potato-sticks','yogurt-drops','apple-oat-squares','turkey-patties','blueberry-bars','bean-quesadillas','wo-egg-squares','wo-nuggets','wo-pizza-strips'}
def aim(n): camera(48,5.95 if n in KID else 7.9 if n.startswith(('wo-','side-')) and n!='wo-chili-lime-bowls' else 7.15)
FIX=('vessel','rimt','sauce','floor','ms','asauce','mound','grain','col','c','a')
def animate(n,out,K=10):
    sc=bpy.context.scene; objs=[o for o in sc.objects if o.type=='MESH' and not o.hide_render]
    moving={o.name for it,_ in ANIM for o in it}; fixed=lambda o:any(o.name==f or o.name.startswith(f+'.') or (f=='grain' and o.name.startswith('grain')) for f in FIX)
    late=[o for o in objs if o.name not in moving and not fixed(o) and (SETTLED and o.name not in SETTLED)]
    free=[o for o in objs if o.name not in moving and not fixed(o)] if not ANIM else []
    home={o.name:o.matrix_world.copy() for o in late+free}; r=random.Random(5); lag={o.name:r.random()*.45 for o in free}
    fr=[]
    for k in range(K):
        u=k/(K-1)
        for it,tr in ANIM:
            m=tr[min(len(tr)-1,int(round((.04+.96*u)*(len(tr)-1))))]
            for o,mw in zip(it,m): o.matrix_world=mw
        for o in late: o.hide_render=u<.86
        for o in free: q=min(1,max(0,(u-lag[o.name])/.45)); o.matrix_world=Matrix.Translation((0,0,3.2*(1-q)**2))@home[o.name]
        p=f'{out}/a/{n}-{k:02d}.png'; render(p,270,216,7); fr.append(p)
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out+'/a',exist_ok=True); part,of=int(sys.argv[2]),int(sys.argv[3]); names=sys.argv[4:] or (list(D) if part==0 else list(D)[::-1])
    for n in names:
        if os.path.exists(f'{out}/{n}.done') or os.path.exists(f'{out}/{n}.busy'): continue
        open(f'{out}/{n}.busy','w').write('1'); import glob; [os.remove(f) for f in glob.glob(f'{out}/a/{n}-*.png')]
        t=time.time(); reset(); R.seed(3)
        try: D[n]()
        except Exception as e: import traceback; traceback.print_exc(); print('FAIL',n,e,flush=True); continue
        aim(n); render(f'{out}/{n}.png',720,576,30)
        if n not in KID and not n.startswith('side-') and n!='applesauce':
            try: animate(n,out)
            except Exception as e: import traceback; traceback.print_exc(); print('AFAIL',n,e,flush=True)
        open(f'{out}/{n}.done','w').write('1'); print('DONE',n,round(time.time()-t,1),flush=True)
