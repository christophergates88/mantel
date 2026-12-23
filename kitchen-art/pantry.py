from dishes import *
RAWC=('#e9b69c','#f4d2bf'); RAWB=('#7d1f1b','#a83a30'); RAWP=('#dd9688','#efbdaf'); FAT='#f3e2d2'
def raw(n,c,size,amp=.16,fr=1.3,sub=5,sear=FAT,at=.66,pw=2.2): return lambda i:blob(f'{n}{i}',mat(n,c[0],c[1],scale=3.4,rough=.3,coat=.5,sss=.3,bump=.25,bscale=12,sear=sear,sear_at=at,sear_soft=.05),size,amp,fr,i,sub,pw,sharp=.03)
def floor(z=0):
    f=obj(mesh('floor',[(-3,-3,z),(3,-3,z),(3,3,z),(-3,3,z)],[[0,1,2,3]],None)); f.hide_render=True; return f
def pile(protos,n,area=.42,s=(.9,1.1),fr=80,z0=.35,dz=.03,tilt=3):
    f=floor(); w=[]
    for k in range(14): # a hidden ring keeps the pile together
        a=k*6.2832/14; b=obj(rbox('w',mat('pinch','#000000'),(.5,.12,3),.02,0,1,1),((area+.17)*math.cos(a),(area+.17)*math.sin(a),1.4),(0,0,a+1.5708)); b.hide_render=True; w.append(b)
    settle([f]+w,drop(protos,n,area*.8,z0,dz,2,tilt,s),fr)
    for b in w: bpy.data.objects.remove(b)
def tray(f):
    m=mat('tray','#1f2a2c','#26343600'[:7],rough=.5,var=0); obj(lathe('tray',m,smooth([(0,0),(.7,0),(.8,.05),(.86,.13),(.9,.14),(.86,.15),(.76,.07),(.68,.03),(0,.03)],2),seg=80,sx=1.0,sy=.72,power=6)); return f
def metal(): return mat('metal','#c9cdd0','#dfe3e5',rough=.25,var=0,bump=.03,spec=.8)
def can(label,fill,r=.36,h=.86,top=None):
    m=metal(); obj(lathe('canb',m,[(0,0),(r,0),(r*1.03,.02),(r,.05),(r,h-.05),(r*1.03,h-.02),(r*1.03,h),(r*.97,h),(r*.96,h-.07),(0,h-.07)],64))
    obj(lathe('label',mat('label'+label,label,label,rough=.45,var=0,bump=.02),[(r*1.005,.09),(r*1.012,.1),(r*1.012,h-.1),(r*1.005,h-.09)],64)); band=lathe('band',mat('band','#f4ecdb','#f4ecdb',rough=.5,var=0,bump=0),[(r*1.016,h*.38),(r*1.018,h*.39),(r*1.018,h*.62),(r*1.016,h*.63)],64); obj(band)
    if fill:
        f=floor(h-.09); f.scale=(.001,)*3; bpy.data.objects.remove(f); bpy.context.view_layer.update(); r2=random.Random(3)
        for i in range(34 if top is None else top): a=r2.random()*6.28; q=(r*.84)*math.sqrt(r2.random()); obj(fill(i%5),(q*math.cos(a),q*math.sin(a),h-.045+.02*r2.random()),(r2.uniform(-.5,.5),r2.uniform(-.5,.5),r2.random()*6.3),.95)
def pool(c1,c2,r,z,n='pl'): obj(lathe('pool',mat(n+c1,c1,c2,scale=3,rough=.2,coat=.6,sss=.1,bump=.3,var=0),[(0,z),(r*.7,z),(r,z-.004)],48))
def jar(c1,c2,lid='#d8b45a',r=.34,h=.8):
    obj(lathe('jar',mat('jar'+c1,c1,c2,scale=4,rough=.12,coat=1.,sss=.1,bump=.12,var=0,spec=.7),smooth([(0,0),(r*.9,0),(r,.05),(r,h*.74),(r*.82,h*.84),(r*.82,h*.86),(0,h*.86)],2),64)); obj(lathe('lid',mat('lid'+lid,lid,lid,rough=.35,var=0,bump=.02,spec=.7),smooth([(0,h*.85),(r*.88,h*.85),(r*.88,h*1.0),(r*.82,h*1.02),(0,h*1.02)],1),64)); obj(lathe('band',mat('band','#f4ecdb','#f4ecdb',rough=.5,var=0,bump=0),[(r*1.004,h*.2),(r*1.01,h*.21),(r*1.01,h*.6),(r*1.004,h*.61)],64))
def carton(c,gable=True):
    m=mat('ct'+c,c,c,rough=.45,var=0,bump=.02); w=mat('ctw','#f6f0e2','#f6f0e2',rough=.45,var=0,bump=.02); obj(rbox('c',w,(.5,.5,.86),.02,0,1,1),(0,0,.43)); obj(rbox('c2',m,(.51,.51,.4),.01,0,1,1),(0,0,.36))
    V=[(-.25,-.25,.86),(.25,-.25,.86),(.25,.25,.86),(-.25,.25,.86),(-.25,0,1.06),(.25,0,1.06),(-.25,0,1.14),(.25,0,1.14)]; obj(mesh('g',V,[[0,1,5,4],[2,3,4,5],[1,2,5],[3,0,4],[4,5,7,6],[5,4,6,7]],m,False))
def bottle(c,liq,h=1.1):
    obj(lathe('bot',mat('bot'+c,c,liq,scale=2,rough=.08,coat=1.,var=0,bump=.02,spec=.8),smooth([(0,0),(.22,0),(.25,.04),(.25,.62),(.2,.74),(.085,.84),(.08,1.0),(.0,1.0)],2),64)); obj(lathe('cap',mat('cap','#22302b','#22302b',rough=.4,var=0),smooth([(0,.97),(.1,.97),(.1,1.09),(0,1.1)],1),40)); obj(lathe('band',mat('band','#f4ecdb','#f4ecdb',rough=.5,var=0,bump=0),[(.253,.16),(.256,.17),(.256,.5),(.253,.51)],64))
def pinch(a,b,rough=.9,flake=None):
    m=mat('stone','#e9e0cf','#e9e0cf',rough=.42,coat=.25,var=0,sear='#7a6248',sear_at=.72,sear_soft=.015); obj(lathe('pb',m,smooth([(0,0),(.34,0),(.42,.05),(.54,.24),(.565,.32),(.545,.335),(.50,.25),(.38,.09),(0,.06)],3),72))
    obj(blob('pow',mat('pow'+a,a,b,scale=9,rough=rough,bump=.9,bscale=44,var=0),(.46,.46,.17),.09,2.2,3,6,flat=.2),(0,0,.24)); bpy.context.view_layer.update()
    if flake: scatter([blob(f'fl{i}',mat('fl'+a,a,flake,scale=9,rough=.8,var=.2),(.03,.011,.005),.3,2,i,1) for i in range(4)],420,.43,3,(.6,1.4),tilt=.6)
def fruit(n,c1,c2,size,nub=0,bump=.25,bs=40,rough=.32):
    return lambda i:blob(f'{n}{i}',mat(n,c1,c2,scale=3,rough=rough,coat=.35,sss=.15,bump=bump,bscale=bs,var=.04),size,.035,1.2,i,5)
def apple(i,x,y):
    obj(lathe(f'ap{i}',mat('aplr','#9e1f1a','#cf4a32',scale=2.4,rough=.25,coat=.7,bump=.04,sear='#e0a04a',sear_at=.68),smooth([(0,.05),(.12,.01),(.27,.10),(.355,.32),(.33,.50),(.2,.60),(.07,.565),(0,.50)],3),64,wob=.05,seed=i),(x,y,0)); obj(tube('st',mat('stemb','#4d3820','#6a5030',rough=.7),[(x,y,.49),(x+.01,y,.60),(x+.05,y,.68)],.014,8))
def pepper_(i,c,x,y,rz=0,tip=0):
    V=[];F=[];nu,nv=60,26; P=smooth([(.02,.02),(.16,.0),(.26,.09),(.30,.32),(.31,.50),(.24,.63),(.10,.62),(.02,.55)],2); m=mat('pp'+c,c,c,scale=3,rough=.18,coat=.9,sss=.1,bump=.03,var=.02)
    for r,z in P:
        for j in range(nu): t=6.2832*j/nu; k=1+.13*math.cos(4*t+i)*min(1,r/.2); V.append((r*k*math.cos(t),r*k*math.sin(t),z))
    for a in range(len(P)-1):
        for j in range(nu): F.append([a*nu+j,a*nu+(j+1)%nu,(a+1)*nu+(j+1)%nu,(a+1)*nu+j])
    obj(mesh(f'pp{i}',V,F,m),(x,y,.02),(tip,0,rz)); 
    if not tip: obj(tube('ps',mat('pstem','#4f7a2a','#6d9a3a',rough=.5),[(x,y,.55),(x,y,.66),(x+.03,y,.76)],[.05,.035,.04],10))
def eggs(): 
    for i,(x,y,a) in enumerate([(-.27,.12,.4),(.27,.14,-.5),(.02,-.22,1.4)]): obj(blob(f'egg{i}',mat('egg','#d9a878','#e6bd92',scale=2,rough=.42,sss=.2,bump=.05,var=.06),(.30,.225,.225),.01,1,i,5),(x,y,.22),(0,0,a))
def loaf():
    m=mat('crust','#8a5426','#b0763a',scale=4,rough=.6,bump=.6,bscale=18,sear='#6b3c17',sear_at=.62); c=mat('crumbb','#c79a62','#dcb683',scale=18,rough=.8,bump=1.,bscale=44,sear='#8a5c30',sear_at=.68)
    pts=[(.30*math.sin(t)*(1+.18*max(0,math.cos(t))),.27+.27*math.cos(t)*(1.12 if math.cos(t)>0 else .98)) for t in np.linspace(0,6.2832,61)[:-1]]; pts=[(y,max(0,z)) for y,z in pts]
    def slab(x0,x1,mi,lean=0,k=1.):
        V=[];F=[];M=[]; n=len(pts); xs=np.linspace(x0,x1,14 if mi==0 else 3)
        for x in xs:
            for y,z in pts: w=1+(.035*noise.noise(Vector((x*5,y*5,z*5))) if mi==0 else 0); V.append((x-lean*z,y*k*w,z*k*w))
        for a in range(len(xs)-1):
            for b in range(n): F.append([a*n+b,a*n+(b+1)%n,(a+1)*n+(b+1)%n,(a+1)*n+b]); M.append(0)
        o=len(V); r=[(y*.93*k,.27*k+(z-.27)*.93*k) for y,z in pts]; V+=[(x0-lean*z-.004,y,z) for y,z in r]; V+=[(x0-lean*.27-.004,0,.27*k)]
        for b in range(n): F.append([o+b,o+(b+1)%n,o+n]); M.append(1); F.append([b,(b+1)%n,o+(b+1)%n,o+b]); M.append(0)
        me=mesh('sl',V,F,m); me.materials.append(c); me.polygons.foreach_set('material_index',M); obj(me,rot=(0,0,.55))
    slab(-.10,.62,0); slab(-.24,-.18,1,.28); slab(-.42,-.36,1,.5,.99)
def tub():
    w=mat('tub','#f4efe4','#f4efe4',rough=.4,var=0,bump=.01); obj(lathe('tub',w,smooth([(0,0),(.34,0),(.36,.03),(.46,.58),(.48,.60),(.45,.61),(.43,.55),(0,.53)],1),72)); obj(lathe('tl',mat('label#6fa3b8','#6fa3b8','#6fa3b8',rough=.45,var=0,bump=.02),[(.385,.13),(.394,.14),(.436,.42),(.43,.43)],72)); obj(CREAM(2),(0,0,.56),(0,0,.4),(1.9,1.9,1.5))
def bananas():
    m=mat('ban','#e9bd2c','#f5d55a',scale=3,rough=.42,coat=.2,sss=.15,bump=.1,sear='#8a6420',sear_at=.74,sear_soft=.03)
    for i in range(3): obj(tube(f'ban{i}',m,[(.62*math.cos(t),.62*math.sin(t)-.42,.03*math.sin(t*3)) for t in np.linspace(.55,2.45,22)],[.02,.05]+[.095,.115,.125]+[.13]*10+[.125,.115,.10,.075,.05,.04,.035],14,.03,i),(0,-.17*i+.12,.12+.03*i),(-.35+.12*i,0,.05*i))
def onion():
    m=mat('onsk','#b9732c','#d79a4c',rough=.3,coat=.4,sss=.1,bump=.25,bscale=20,stripe=('#8f5220',5,1.2,'X',.7)); obj(lathe('oni',m,smooth([(0,.0),(.12,.02),(.36,.18),(.42,.36),(.34,.56),(.14,.68),(.055,.78),(.03,.92),(0,.94)],3),64,wob=.06))
def garlic():
    V=[];F=[];nu=80; P=smooth([(0,0),(.2,.0),(.36,.12),(.38,.26),(.26,.44),(.10,.56),(.06,.7),(.05,.82),(0,.83)],2); m=mat('gar','#eadfcf','#f6efe4',rough=.5,sss=.25,bump=.15,sear='#cbb0b8',sear_at=.66)
    for r,z in P:
        for j in range(nu): t=6.2832*j/nu; k=1+.10*abs(math.sin(t*4))*min(1,r/.2); V.append((r*k*math.cos(t),r*k*math.sin(t),z))
    for a in range(len(P)-1):
        for j in range(nu): F.append([a*nu+j,a*nu+(j+1)%nu,(a+1)*nu+(j+1)%nu,(a+1)*nu+j])
    obj(mesh('gar',V,F,m)); obj(blob('clv',m,(.17,.11,.10),.08,1.3,3,4),(.5,-.3,.09),(0,.1,.6))
def cooker():
    b=mat('ckb','#2a3133','#333c3e',rough=.28,coat=.4,var=0,bump=.02,spec=.7); s=mat('crock','#1b1f20','#232829',rough=.18,coat=.8,var=0,bump=.02)
    obj(lathe('ck',b,smooth([(0,.03),(.72,.03),(.80,.08),(.86,.55),(.90,.62),(.90,.66),(0,.66)],2),110,sx=1.12,sy=.84,power=2.5)); obj(lathe('cr',s,smooth([(.84,.64),(.92,.66),(.94,.71),(.90,.74),(.84,.73),(.80,.66)],2),110,sx=1.12,sy=.84,power=2.5))
    g=mat('glass','#dfe9e6','#dfe9e6',rough=.03,coat=.6,var=0,bump=0,trans=.93,spec=.6); obj(lathe('ld',g,smooth([(.86,.74),(.84,.77),(.6,.90),(.3,.97),(0,.985)],3),110,sx=1.12,sy=.84,power=2.4)); obj(lathe('rimm',metal(),smooth([(.84,.745),(.875,.75),(.88,.77),(.85,.782),(.835,.765)],2),110,sx=1.12,sy=.84,power=2.4)); obj(lathe('kn',b,smooth([(0,.97),(.07,.97),(.07,1.03),(.14,1.07),(.14,1.12),(0,1.14)],2),48))
    sauce(.70,'#7a2410','#98381a',.70); [obj(BEEF(i%4),(.7*math.sqrt(R.random())*math.cos(i*2.4),.5*math.sqrt(R.random())*math.sin(i*2.4),.72),(i,i*2,i*3),1.1) for i in range(16)]
    for x in (-1,1): obj(tube('hd',b,[(x*(.98+.13*math.sin(t)),.24*math.cos(t),.52) for t in np.linspace(0,3.1416,14)],.05,12))
    obj(lathe('dl',metal(),smooth([(0,0),(.105,0),(.105,.05),(.09,.06),(0,.06)],2),48),(0,-.70,.33),(1.5708-.08,0,0)); e=mat('ledy','#f0b84a','#f0b84a',var=0); e.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=hexc('#f0b84a'); e.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5; obj(rbox('mk',e,(.02,.02,.07),.006,0,1,1),(0,-.772,.375))
def oven():
    b=mat('ovb','#7fb7c9','#8cc3d4',rough=.38,coat=.35,var=0,bump=.02); d=mat('ovd','#14191a','#1a2022',rough=.2,coat=.6,var=0,bump=0); s=mat('knb','#f1ead9','#f1ead9',rough=.4,coat=.3,var=0,bump=.01)
    W,D,H=1.9,1.05,1.12
    def slab(x,y,z,dx,dy,dz,m,bv=.04): obj(rbox('sl',m,(dx,dy,dz),bv,0,1,1,seg=5),(x,y,z))
    slab(0,D/2-.03,H/2+.07,W,.06,H,b,.028); slab(0,0,H+.04,W,D,.09,b,.04); slab(0,0,.10,W,D,.09,b,.04); slab(-W/2+.045,0,H/2+.07,.09,D,H,b,.04); slab(W/2-.25,0,H/2+.07,.50,D,H,b,.05); slab(-.23,.3,H/2+.07,1.3,.02,.95,d,.005)
    fr=-D/2-.005; slab(-.23,fr,.97+.12,1.28,.05,.09,b,.02); slab(-.23,fr,.19,1.28,.05,.10,b,.02); slab(-.83,fr,.64,.09,.05,.92,b,.02); slab(.37,fr,.64,.09,.05,.92,b,.02)
    obj(tube('hn',metal(),[(-.75,fr-.10,1.03),(-.72,fr-.13,1.03),(.26,fr-.13,1.03),(.29,fr-.10,1.03)],.028,12)); [obj(tube('hp',metal(),[(x,fr,1.03),(x,fr-.12,1.03)],.02,10)) for x in (-.70,.24)]
    el=mat('elem','#ff7a2a','#ff9a4a',var=0,bump=0); q=el.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=hexc('#ff6a1e'); q.inputs['Emission Strength'].default_value=14
    for z,y in ((1.04,-.1),(1.04,.15),(.20,-.1),(.20,.15)): obj(tube('el',el,[(-.8,y,z),(.33,y,z)],.018,10))
    l=bpy.data.lights.new('in','AREA'); l.size=.9; l.size_y=.4; l.shape='RECTANGLE'; l.energy=14; l.color=hexc('#ffb070')[:3]; o=bpy.data.objects.new('in',l); o.location=(-.23,0,1.0); bpy.context.scene.collection.objects.link(o)
    p=pan(); 
    for o in p: o.scale=(.44,.42,.55); o.location=(-.23,0,.42)
    for i in range(3): obj(DRUM(i),(-.60+i*.36,-.04,.55),(0,0,1.5+.2*i),.62)
    for i in range(12): obj(GB(i%6),(-.65+R.random()*.85,-.3+R.random()*.25,.49),(0,0,R.random()*3),.6)
    for i,z in enumerate((.98,.66,.34)):
        obj(lathe('kn',s,smooth([(0,0),(.135,0),(.135,.02),(.115,.09),(.10,.10),(0,.10)],2),56),(W/2-.25,fr+.0,z),(1.5708,0,0)); a=(-.6,.5,1.1)[i]; obj(rbox('ix',d,(.018,.02,.075),.004,0,1,1),(W/2-.25+.05*math.sin(a),fr-.105,z+.05*math.cos(a)),(0,a,0))
    for x in (-.8,.8):
        for y in (-.4,.4): obj(lathe('ft',d,[(0,0),(.05,0),(.05,.06),(0,.06)],24),(x,y,0))
SHC=lambda i:SHRED('#f3e6c4','#fbf3dc','mzs')(i); SHO=lambda i:SHRED('#e8942a','#f4b04a','chs')(i); SPW=lambda i:blob(f'spw{i}',mat('spw','#c99a4c','#ddb468',scale=4,rough=.55,bump=.3,sear='#8f6128',sear_at=.7),(.25,.2,.19),.07,1.3,i,5)
SWP=lambda i:blob(f'swp{i}',mat('swp','#a8512c','#c2683c',scale=4,rough=.55,bump=.5,sear='#7a3418',sear_at=.66),(.46,.19,.18),.14,1.5,i,5)
g1=lambda f,spots:[obj(f(i),(x,y,z),(0,0,a),s) for i,(x,y,z,a,s) in enumerate(spots)]
P={
 'chickenThighs':lambda:(tray(0),g1(raw('rwc',RAWC,(.36,.27,.12)),[(-.3,.16,.15,.3,1),(.32,.18,.15,-.4,1),(.02,-.2,.18,.1,1)])),
 'chickenBreast':lambda:(tray(0),g1(raw('rwc',RAWC,(.46,.24,.15),.14),[(-.02,.2,.17,.2,1),(.05,-.22,.17,-.15,1)])),
 'chuckRoast':lambda:(tray(0),g1(raw('rwb',RAWB,(.60,.42,.22),.16,1.4,5,FAT,.66,2.6),[(0,0,.22,.1,1)])),
 'porkShoulder':lambda:(tray(0),g1(raw('rwp',RAWP,(.60,.43,.29),.15,1.3,5,FAT,.58,2.5),[(0,0,.27,.1,1)])),
 'stewMeat':lambda:(tray(0),g1(raw('rws',RAWB,(.155,.135,.125),.14,1.4,4,FAT,.66,3),[(-.42,.2,.14,.3,1),(-.12,.24,.14,1,1.05),(.18,.2,.14,.2,1),(.46,.16,.14,2,1),(-.44,-.12,.14,1.2,1),(-.14,-.1,.14,.5,1),(.16,-.14,.14,1.6,1.05),(.44,-.16,.14,.8,1),(-.28,.06,.34,.4,1),(.02,.06,.35,1.3,1),(.3,.02,.34,.2,1)])),
 'groundTurkey':lambda:(tray(0),g1(lambda i:blob('gtk',mat('gtr','#dd9c88','#eebda9',scale=9,rough=.4,coat=.3,sss=.2,bump=1.,bscale=15),(.60,.40,.20),.05,2,1,5,4,sharp=.3),[(0,0,.2,0,1)])),
 'porkTenderloin':lambda:(tray(0),g1(raw('rwp',RAWP,(.72,.16,.15),.08,1.4,5,FAT,.64),[(0,.17,.17,.05,1),(0,-.19,.17,-.05,1)])),
 'turkeyBreast':lambda:(tray(0),g1(raw('rwc',RAWC,(.55,.42,.34),.10,1.2,5,'#f8e9dc',.62),[(0,0,.3,.2,1)])),
 'porkLoin':lambda:(tray(0),g1(raw('rwp',RAWP,(.70,.27,.23),.08,1.3,5,FAT,.56,2.6),[(0,0,.23,.06,1)])),
 'salmon':lambda:(tray(0),g1(SALMON,[(0,.2,.12,.04,1.35),(0,-.24,.12,-.04,1.35)])),
 'drumsticks':lambda:(tray(0),drums_raw()),
 'potatoes':lambda:g1(SPW,[(-.34,.2,.19,.3,1.05),(.2,.26,.19,1.9,1),(-.08,-.2,.19,-.5,1.1),(.46,-.12,.19,.8,1)]),'carrots':lambda:g1(CARROT,[(-.02,.24,.09,.15,3.2),(.05,0,.09,-.1,3.4),(-.04,-.25,.09,.05,3.2)]),
 'onion':onion,'garlic':garlic,'lemon':lambda:(g1(fruit('lmn','#efc21c','#f7d84a',(.40,.29,.28)),[(-.16,.14,.28,.4,1)]),scatter_cut(LEMON,.42)),'lime':lambda:(g1(fruit('lim','#3f7a1c','#5f9c2c',(.36,.29,.28)),[(-.16,.14,.28,.4,1)]),scatter_cut(LIME,.42)),
 'orange':lambda:(g1(fruit('org','#e8801a','#f39a34',(.38,.38,.36)),[(-.16,.14,.35,.4,1)]),scatter_cut(lambda i:citrus('orangs','#ee8a20','#f7a83e'),.42)),
 'sweetPotatoes':lambda:g1(SWP,[(-.02,.22,.18,.1,1.15),(.04,-.2,.18,-.2,1.15)]),'apples':lambda:(apple(0,-.33,.1),apple(1,.34,.05)),'spinach':lambda:pile([SPIN(i) for i in range(6)],34,.42,(1.1,1.5),dz=.03),
 'bananas':bananas,'bellPeppers':lambda:(pepper_(0,'#c62a1a',-.34,.14),pepper_(1,'#e2a11e',.33,.16),pepper_(2,'#4f8a26',.02,-.34)),
 'blackBeans':lambda:can('#3a3f5c',BLACK),'kidneyBeans':lambda:can('#9c2f22',KIDNEY),'whiteBeans':lambda:can('#7a9a86',WHITE),'dicedTomatoes':lambda:(can('#c23b22',T()),pool('#a82a12','#c2441e',.345,.80)),
 'tomatoPaste':lambda:(can('#c23b22',None,.27,.46),pool('#8f1f0e','#a82e16',.26,.40)),'greenChiles':lambda:(can('#5f8a34',DICE(('#7d9a34','#9cb84c'),'chil',.06),.34,.40),pool('#6f8a2c','#8ca540',.32,.345)),'coconutMilk':lambda:(can('#4f8f8a',None),pool('#f6f0e2','#fffaf0',.345,.81)),
 'salsa':lambda:jar('#a82a16','#c8472a','#2f6a4a'),'salsaVerde':lambda:jar('#6f8a2c','#8fa844','#c0392b'),'marinara':lambda:jar('#a3240f','#bf3a1c'),'dijon':lambda:jar('#c99a2e','#dbb24e','#e9e0cf',.30,.6),'peanutButter':lambda:jar('#a4662a','#bd8040','#c0392b'),
 'chickenBroth':lambda:carton('#d9a52e'),'beefBroth':lambda:carton('#8a3a26'),'milk':lambda:carton('#c0392b'),'balsamic':lambda:bottle('#2a1512','#3c1e18'),'oliveOil':lambda:bottle('#8c9a2e','#aab53e'),
 'greekYogurt':tub,'mozzarella':lambda:pile([SHC(i) for i in range(6)],70,.40,(.6,.8),dz=.012),'cheddar':lambda:pile([SHO(i) for i in range(6)],70,.40,(.6,.8),dz=.012),
 'frozenCorn':lambda:pile([CORN(i) for i in range(5)],230,.34,(1.2,1.5),dz=.008),'greenBeans':lambda:pile([GB(i) for i in range(6)],34,.34,(1.1,1.3),tilt=.4),'eggs':eggs,'blueberries':lambda:pile([BERRY(i) for i in range(5)],80,.34,(1.4,1.8),dz=.02),
 'broccoli':lambda:[obj(FLORET(i),(x,y,z),(a,b,i),s) for i,(x,y,z,a,b,s) in enumerate([(-.3,.18,.40,.15,-.25,2.5),(.32,.16,.38,.1,.3,2.4),(.02,-.22,.33,-.45,.05,2.3)])],'parmesan':lambda:(obj(lathe('shk',mat('label#e9d9a0','#e9d9a0','#e9d9a0',rough=.45,var=0,bump=.02),smooth([(0,0),(.3,0),(.31,.03),(.31,.7),(0,.7)],1),64)),obj(lathe('shl',mat('lid#2f7a4a','#2f7a4a','#2f7a4a',rough=.4,var=0),smooth([(0,.69),(.32,.69),(.32,.86),(.29,.9),(0,.9)],1),64)),obj(lathe('band',mat('band','#f4ecdb','#f4ecdb',rough=.5,var=0,bump=0),[(.312,.2),(.316,.21),(.316,.52),(.312,.53)],64))),
 'brownRice':lambda:pinchgrain('#c9a06a',lambda i:blob(f'grain{i}',mat('grain','#c39a62','#dcc08e',rough=.45,coat=.2,bump=.05,var=.1),(.034,.0125,.0125),.1,2,i,2),1500),'pasta':lambda:pile([PENNE(i) for i in range(4)],46,.36,(1,1.1),tilt=1),
 'lentils':lambda:pinchgrain('#7a5c2c',LENTIL,900),'oats':lambda:pinchgrain('#d8bd8a',OAT,900),'bread':loaf,'tortillas':lambda:g1(disc('tortd','#e6c48a','#f2dcb0','#a8712e',.62,.03,.012,.03,.64,.2),[(.01*math.sin(i*3),.01*math.cos(i*2),i*.032,i*1.1,1) for i in range(8)]),
 'salt':lambda:pinch('#f6f3ec','#ffffff',.7),'pepper':lambda:pinch('#3a2f27','#5a4a3c',.9,'#1f1812'),'cumin':lambda:pinch('#9a6a2c','#b5843e'),'chiliPowder':lambda:pinch('#a5321a','#bf4a26'),'oregano':lambda:pinch('#5e6e34','#76884a',.9,'#8a9a58'),'italian':lambda:pinch('#66743c','#84925a',.9,'#b05a34'),
 'garlicPowder':lambda:pinch('#e6d3a2','#f1e3bd'),'curry':lambda:pinch('#cf9a1e','#e2b23a'),'cinnamon':lambda:pinch('#84451c','#9e5a2a'),'bakingPowder':lambda:pinch('#f1efe9','#fbfaf6'),
 'x-Meat':lambda:(tray(0),g1(raw('rwp',RAWP,(.5,.34,.16)),[(0,0,.17,.2,1)])),'x-Produce':lambda:(apple(0,-.3,.12),pepper_(1,'#4f8a26',.33,.1)),'x-Cans-and-jars':lambda:can('#c98a3a',None),'x-Dairy-and-frozen':lambda:carton('#6fa3b8'),'x-Grains':loaf,'x-Staples':lambda:pinch('#c98a3a','#dba75a'),
 '@pot':cooker,'@oven':oven,
}
def pinchgrain(base,g,n):
    m=mat('stone','#e9e0cf','#e9e0cf',rough=.42,coat=.25,var=0,sear='#7a6248',sear_at=.72,sear_soft=.015); obj(lathe('pb',m,smooth([(0,0),(.42,0),(.52,.05),(.66,.26),(.69,.36),(.67,.375),(.62,.28),(.46,.10),(0,.06)],3),72)); obj(blob('hp',mat('hb'+base,base,base,rough=.8,var=0,bump=.6),(.58,.58,.2),.05,2,3,5,flat=.2),(0,0,.27)); bpy.context.view_layer.update(); scatter([g(i) for i in range(3)],n,.58,3,(1.1,1.4),tilt=.5)
def scatter_cut(f,x): obj(f(0),(x,-.18,.17),(.95,0,.35),1.45)
def drums_raw():
    for i,(x,y,a) in enumerate([(-.1,.26,.1),(.05,-.02,3.2),(-.05,-.3,.05)]):
        o=obj(DRUM(i),(x,y,.2),(0,0,a),1.05); m=mat('skr','#ecc6ac','#f5dccb',scale=4,rough=.3,coat=.5,sss=.3,bump=.4,bscale=20,sear='#e7a79a',sear_at=.66); o.data.materials[0]=m
if __name__=='__main__':
    out,w,h,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); os.makedirs(out,exist_ok=True)
    for n in sys.argv[5:] or list(P):
        reset(); R.seed(3); t=time.time()
        try: P[n]()
        except Exception: import traceback; traceback.print_exc(); print('FAIL',n,flush=True); continue
        big=n[0]=='@'; tall=n in ('blackBeans','kidneyBeans','whiteBeans','dicedTomatoes','coconutMilk','salsa','salsaVerde','marinara','peanutButter','chickenBroth','beefBroth','milk','balsamic','oliveOil','parmesan','x-Cans-and-jars','x-Dairy-and-frozen')
        if n=='@oven': camera(17,8.2,(0,0,.60),-14)
        elif n=='@pot': camera(27,8.0,(0,0,.5),0)
        else: camera(30 if tall else 40,5.6,(0,0,.45 if tall else .2),28 if tall else 0)
        k=2.2 if big else 1; render(f'{out}/{n}.png',int(w*k),int(h*k*(.8 if big else 1)),spp*(3 if big else 1))
