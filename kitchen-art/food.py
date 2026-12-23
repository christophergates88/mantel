from kit import *
V=lambda f,n=4:[f(i) for i in range(n)]
def bowl(color='#e9e0cf',spk='#7a6248'):
    m=mat('stone',color,color,scale=3,rough=.42,coat=.25,bump=.05,bscale=30,sear=spk,sear_at=.72,sear_soft=.015,var=0,spec=.4)
    nt=m.node_tree
    for n in nt.nodes:
        if n.type=='TEX_NOISE' and abs(n.inputs['Scale'].default_value-5.1)<.01: n.inputs['Scale'].default_value=26; n.inputs['Detail'].default_value=1
    prof=[(0,.02),(.42,.02),(.45,-.02),(.52,-.02),(.60,.03),(.84,.16),(1.0,.34),(1.06,.46),(1.075,.475),(1.06,.49),(1.03,.478),(.965,.36),(.80,.20),(.56,.095),(.3,.07),(0,.065)]
    o=obj(lathe('bowl',m,smooth(prof,3)),name='vessel')
    rim=mat('rim','#7b5638','#94694a',rough=.6,var=0,bump=.1); t=[(1.066*math.cos(a),1.066*math.sin(a),.481) for a in np.linspace(0,2*math.pi,129)]
    obj(tube('rimt',rim,t,.0135,8)); return [o]
def smooth(p,it):
    for _ in range(it):
        q=[p[0]]
        for a,b in zip(p,p[1:]): q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        p=q+[p[-1]]
    return p
def pan(sx=1.32,sy=.93):
    m=mat('enamel','#23292b','#2b3335',rough=.32,coat=.35,bump=.03,var=0,spec=.6); 
    prof=[(0,.0),(.86,.0),(.93,.02),(.97,.12),(.985,.2),(1.03,.215),(1.045,.225),(1.03,.237),(.975,.225),(.95,.14),(.905,.045),(.84,.03),(0,.03)]
    return [obj(lathe('pan',m,smooth(prof,2),seg=128,sx=sx,sy=sy,power=7.),name='vessel')]
def plate(color='#8fa08c',spk='#4a5648',r=1.02):
    m=mat('plate',color,color,scale=3,rough=.4,coat=.3,bump=.04,sear=spk,sear_at=.72,sear_soft=.015,var=0)
    for n in m.node_tree.nodes:
        if n.type=='TEX_NOISE' and abs(n.inputs['Scale'].default_value-5.1)<.01: n.inputs['Scale'].default_value=26; n.inputs['Detail'].default_value=1
    prof=[(0,.0),(.6,.0),(.68,.02),(.92,.09),(1.0,.14),(1.012,.152),(1.0,.163),(.9,.118),(.70,.055),(.6,.04),(0,.038)]
    return [obj(lathe('plate',m,smooth([(a*r,b) for a,b in prof],3)),name='vessel')]
def sauce(z,a,b,r=.93,rough=.16,coat=.7,amp=.018,seed=0,sss=.1,sink=.05,name='sauce',bump=.25):
    """The visible sauce, and a hidden floor a little lower so the food sits half in it."""
    m=mat(name,a,b,scale=2.2,rough=rough,coat=coat,sss=sss,bump=bump,bscale=9,var=0)
    P=[];F=[];nr,ns=46,120
    for i in range(nr+1):
        q=r*i/nr
        for j in range(ns): t=6.2832*j/ns; x,y=q*math.cos(t),q*math.sin(t); P.append((x,y,z+amp*noise.fractal(Vector((x*3.2+seed,y*3.2,seed)),1,2,4)-(.012 if i==nr else 0)+(.02 if i>nr-2 else 0)))
    for i in range(nr):
        for j in range(ns): F.append([i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j])
    s=obj(mesh(name,P,F,m)); fl=obj(mesh('floor',[(x,y,z-sink) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))],[[0,1,2,3]],None)); fl.hide_render=True; fl['floor']=1
    return s,fl
# --- things to eat
BEEF=lambda i:blob(f'beef{i}',mat('beef','#6b3720','#8c4c2c',scale=4,rough=.38,coat=.45,sss=.08,bump=.5,bscale=11,sear='#3a1a0e',sear_at=.55),(.15,.12,.105),.22,1.5,i,4,2.6,sharp=.10)
CHX=lambda i:blob(f'chx{i}',mat('chx','#d9a45f','#e8c48a',scale=4,rough=.42,coat=.3,sss=.15,bump=.4,bscale=12,sear='#7d3f14',sear_at=.5),(.17,.125,.09),.22,1.4,i,4,2.4,sharp=.07)
CHXW=lambda i:blob(f'chxw{i}',mat('chxw','#ecd3a6','#f3e2bf',scale=4,rough=.45,coat=.25,sss=.2,bump=.35,sear='#c48a4a',sear_at=.62),(.15,.115,.085),.2,1.4,i,4,2.4,sharp=.07)
KIDNEY=lambda i:_bean(i,mat('kidney','#5a1712','#74231a',rough=.25,coat=.8,bump=.06,sss=.05))
BLACK=lambda i:_bean(i,mat('black','#1d1412','#2c1f1b',rough=.25,coat=.8,bump=.06),.85)
WHITE=lambda i:_bean(i,mat('white','#efe2c4','#f7eed8',rough=.35,coat=.4,bump=.08,sss=.2),.95)
def _bean(i,m,s=1): return tube(f'{m.name}{i}',m,[(.075*s*math.cos(t)*1.05,.045*s*math.sin(t)*1.0-.03,0) for t in np.linspace(.35,math.pi-.35,9)],[s*x for x in (.012,.032,.041,.044,.045,.044,.041,.032,.012)],12)
CORN=lambda i:blob(f'corn{i}',mat('corn','#f0b323','#f8cf52',rough=.28,coat=.6,sss=.2,bump=.05),(.036,.03,.028),.12,1.3,i,3,2.6)
DICE=lambda c,n,s=.1:(lambda i:rbox(f'{n}{i}',mat(n,c[0],c[1],scale=5,rough=.42,coat=.35,sss=.15,bump=.3,sear=c[2] if len(c)>2 else None,sear_at=.62),(s*R.uniform(.9,1.15),s,s*.92),s*.16,s*.10,4,i))
SPUD=lambda i:blob(f'spud{i}',mat('spud','#e6c069','#f0d68e',scale=5,rough=.42,coat=.35,sss=.15,bump=.3,sear='#a8642a',sear_at=.6),(.15,.12,.11),.08,1.4,i,4,2.2,flat=.35)
COIN=lambda i:lathe(f'coin{i}',mat('coin','#e0711c','#ee9034',scale=6,rough=.36,coat=.45,sss=.15,bump=.15),smooth([(0,-.026),(.075,-.026),(.088,-.016),(.088,.016),(.075,.026),(0,.026)],2),28,wob=.1,seed=i)
CARROT=lambda i:tube(f'car{i}',mat('coin','#e0711c','#ee9034',scale=6,rough=.36,coat=.45,sss=.15,bump=.15,sear='#8e3f10',sear_at=.66),[(t,.02*math.sin(t*9+i),0) for t in np.linspace(-.2,.2,9)],[.02,.034,.038,.04,.04,.038,.036,.032,.018],10,.12,i)
FRY=lambda i:rbox(f'fry{i}',mat('fry','#d9641a','#e98a35',scale=6,rough=.45,coat=.25,sss=.12,bump=.35,sear='#7c2f0c',sear_at=.6),(.44*R.uniform(.7,1.1),.058,.055),.014,.012,5,i,cuts=8)
def GB(i):
    k=R.uniform(-.5,.5); return tube(f'gb{i}',mat('gb','#4d7a2c','#6f9d3f',scale=6,rough=.36,coat=.4,sss=.1,bump=.2,sear='#33501d',sear_at=.64),[(t,k*t*t*1.4+.008*math.sin(t*22+i),.05*math.sin(t*4+i)) for t in np.linspace(-.24,.24,14)],[.006,.017,.022,.024,.022,.025,.023,.025,.023,.025,.022,.021,.015,.005],8)
PEP=lambda c,n:(lambda i:tube(f'{n}{i}',mat(n,c,c,rough=.28,coat=.7,sss=.12,bump=.08,sear='#3b140a',sear_at=.72),[(.23*math.cos(t),.23*math.sin(t)-.18,.02*math.sin(t*5+i)) for t in np.linspace(.75,2.4,12)],[.012]+[.024]*10+[.01],8,.1,i,ell=.55))
ONION=lambda i:tube(f'on{i}',mat('onion','#e8d3a4','#f3e6c8',rough=.3,coat=.5,sss=.3,bump=.08,sear='#a9692c',sear_at=.64),[(.2*math.cos(t),.2*math.sin(t)-.15,.03*math.sin(t*4+i)) for t in np.linspace(.6,2.5,12)],[.006]+[.016]*10+[.006],8,.1,i,ell=.5)
def SHRED(a,b,n):
    m=mat(n,a,b,scale=9,rough=.4,coat=.35,sss=.1,bump=.5,bscale=26)
    def f(i):
        r=random.Random(i*7+3); V=[];F=[]; k=r.uniform(-.8,.8); L=r.uniform(.14,.25)
        for s in range(r.randint(3,6)):
            oy,oz=r.uniform(-.035,.035),r.uniform(-.022,.022); ph=r.random()*6; pts=[(t*L,k*t*t*L*.6+oy+.012*math.sin(t*4+ph),oz+.018*math.sin(t*3+ph)) for t in np.linspace(-1,1,10)]
            rr=r.uniform(.010,.019); me=tube('t',None,pts,[rr*.25]+[rr*r.uniform(.75,1.15) for _ in range(8)]+[rr*.2],7); o=len(V); V+=[v.co[:] for v in me.vertices]; F+=[[x+o for x in p.vertices] for p in me.polygons]; bpy.data.meshes.remove(me)
        return mesh(f'{n}{i}',V,F,m)
    return f
def PARS(i): return leaf(f'pars{i}',mat('pars','#3f7a24','#5f9c36',scale=9,rough=.5,sss=.15,bump=.15,var=.14),.12,.032,.7,i,lobes=3)
def SPIN(i): return leaf(f'spin{i}',mat('spin','#28521d','#3b6e29',scale=7,rough=.34,coat=.4,sss=.1,bump=.3,var=.12),.3,.10,1.5,i)
def FLORET(i):
    r=random.Random(i+50); g=mat('floret','#3f6b22','#5e8f36',scale=9,rough=.62,sss=.08,bump=1.,bscale=48,sear='#4d3a16',sear_at=.68,var=.1); st=mat('stem','#9dbb63','#b8cf80',rough=.42,coat=.2,sss=.15,bump=.1)
    V=[];F=[];M=[]
    def add(me,k):
        o=len(V); V.extend(v.co[:] for v in me.vertices); F.extend([x+o for x in p.vertices] for p in me.polygons); M.extend([k]*len(me.polygons)); bpy.data.meshes.remove(me)
    add(tube('t',None,[(0,0,-.17),(0,0,-.08),(.01,0,0)],[.034,.036,.045],10),1)
    for q in range(13):
        a=r.random()*6.28; e=r.uniform(.0,1.35); d=.095; c=(d*math.cos(a)*math.cos(e),d*math.sin(a)*math.cos(e),.02+d*math.sin(e)*.75); me=blob('t',None,(.062,)*3,.34,3.6,r.randint(0,99),3); 
        for v in me.vertices: v.co+=Vector(c)
        add(me,0)
    me=mesh(f'floret{i}',V,F,g); me.materials.append(st); me.polygons.foreach_set('material_index',M); return me
def citrus(n,rind,flesh,pith='#fbf4dc'):
    """A round slice: rind, pith and segments worked out from the angle and distance."""
    m=bpy.data.materials.get(n)
    if not m:
        m=bpy.data.materials.new(n); m.use_nodes=True; at=m.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name='c'; p=m.node_tree.nodes['Principled BSDF']; m.node_tree.links.new(at.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.25; p.inputs['Coat Weight'].default_value=.6; p.inputs['Subsurface Weight'].default_value=.35; p.inputs['Subsurface Scale'].default_value=.05
    V=[];F=[];C=[]; nr,ns=20,108; Rr=.2
    cr,cf,cp=hexc(rind),hexc(flesh),hexc(pith)
    for side in (1,-1):
        for i in range(nr+1):
            q=i/nr
            for j in range(ns):
                t=6.2832*j/ns; seg=abs(((t/6.2832*9)%1)-.5)*2; isp=q>.86 or q<.09 or seg>(1-.055/max(q,.12)); V.append((Rr*q*math.cos(t),Rr*q*math.sin(t),side*(.028+(0 if isp else .004)-(.012 if q>.97 else 0)))); C.append(cr if q>.955 else cp if isp else tuple(x*(.86+.25*noise.noise(Vector((q*9,t*7,1)))) for x in cf[:3])+(1,))
    n1=(nr+1)*ns
    for s in range(2):
        o=s*n1
        for i in range(nr):
            for j in range(ns): f=[o+i*ns+j,o+i*ns+(j+1)%ns,o+(i+1)*ns+(j+1)%ns,o+(i+1)*ns+j]; F.append(f if s==0 else f[::-1])
    for j in range(ns): F.append([nr*ns+(j+1)%ns,nr*ns+j,n1+nr*ns+j,n1+nr*ns+(j+1)%ns])
    me=mesh(n+'s',V,F,m); ca=me.color_attributes.new('c','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.array(C,dtype=np.float32).ravel()); return me
LEMON=lambda i:citrus('lemon','#f0c220','#f6dc6a'); LIME=lambda i:citrus('lime','#4f8a1f','#b9d568')
def DRUM(i):
    sk=mat('skin','#b5641f','#d58c36',scale=5,rough=.34,coat=.55,sss=.1,bump=.6,bscale=16,sear='#6d2c0c',sear_at=.54,var=.05); bn=mat('bone','#e9d9b8','#d3b58a',rough=.5,sss=.2)
    prof=[(-.40,.0),(-.39,.06),(-.34,.13),(-.25,.175),(-.13,.185),(.0,.16),(.12,.115),(.22,.075),(.30,.056),(.34,.052)]; V=[];F=[];M=[];s=28
    P=smooth(prof,2)
    for x,r in P:
        for j in range(s):
            a=6.2832*j/s; n=1+.10*fbm((x*6,math.cos(a)*1.4,math.sin(a)*1.4),i); V.append((x,r*math.cos(a)*n,r*math.sin(a)*n*.92+.05*math.sin((x+.4)*3)))
    for a in range(len(P)-1):
        for j in range(s): F.append([a*s+j,(a+1)*s+j,(a+1)*s+(j+1)%s,a*s+(j+1)%s]); M.append(0)
    z=.05*math.sin(.74*3)
    for me in (tube('t',None,[(.32,0,z),(.40,0,z),(.46,0,z)],[.034,.03,.034],12),blob('t',None,(.045,.05,.042),.15,2,i,3),):
        o=len(V); sh=Vector((0,0,0)) if len(me.vertices)<60 else Vector((.48,.018,z)); V.extend((v.co+sh)[:] for v in me.vertices); F.extend([x+o for x in p.vertices] for p in me.polygons); M.extend([1]*len(me.polygons)); bpy.data.meshes.remove(me)
    me=mesh(f'drum{i}',V,F,sk); me.materials.append(bn); me.polygons.foreach_set('material_index',M); return me
def SALMON(i):
    m=mat('salmon','#ee7f4f','#f59a6b',scale=3,rough=.36,coat=.4,sss=.3,bump=.2,sear='#b5522a',sear_at=.66,stripe=('#fbc7a4',2.1,2.4,'X',.72),var=.05); return rbox(f'salmon{i}',m,(.62,.30,.13),.055,.035,2.4,i,4,cuts=22)
PINCH=lambda i:blob(f'pep{i}',mat('pinch','#2b211a','#4a3a2a',rough=.8,bump=0,var=.2),(.006,.005,.004),.3,2,i,1)
CREAM=lambda i:blob(f'cream{i}',mat('cream','#fbf6ea','#fffdf5',rough=.35,coat=.3,sss=.35,bump=.05,var=0),(.2,.18,.085),.22,1.5,i,5,2,flat=.3)
def rice(z=.2,h=.16,r=.86,n=2600,seed=2):
    b=obj(blob('mound',mat('ricebase','#c9ab7c','#d8bd92',rough=.7,bump=.6,bscale=40,var=0),(r,r,h),.05,2,3,5),(0,0,z)); bpy.context.view_layer.update()
    g=[blob(f'grain{i}',mat('grain','#d8b985','#ead6ad',rough=.42,coat=.2,sss=.2,bump=.05,var=.1),(.034,.0125,.0125),.1,2,i,2) for i in range(3)]
    scatter(g,n,r*.97,seed,(.85,1.15),tilt=.5,lift=.003); return b
