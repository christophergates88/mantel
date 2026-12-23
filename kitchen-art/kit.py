import bpy, math, random, sys, os, time
import numpy as np
from mathutils import Vector, noise, Matrix, Euler
R = random.Random(1)
def hexc(h, a=1.0):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple([(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c]+[a])
_m={}
ANIM=[]; SETTLED=set()
def mat(name, a, b=None, scale=3.0, rough=.45, coat=0., sss=0., bump=.15, bscale=14., sear=None, sear_at=.58, sear_soft=.12, var=.08, rad=(1,.35,.15), spec=.5, trans=0., detail=6, stripe=None, sheen=0.):
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); oi=N.new('ShaderNodeObjectInfo')
    mp=N.new('ShaderNodeVectorMath'); mp.operation='ADD'; L.new(tc.outputs['Object'],mp.inputs[0])
    cx=N.new('ShaderNodeCombineXYZ'); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=37; L.new(oi.outputs['Random'],mu.inputs[0])
    for i in range(3): L.new(mu.outputs[0],cx.inputs[i])
    L.new(cx.outputs[0],mp.inputs[1]); co=mp.outputs[0]
    n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=scale; n1.inputs['Detail'].default_value=detail; L.new(co,n1.inputs['Vector'])
    r1=N.new('ShaderNodeValToRGB'); r1.color_ramp.elements[0].position=.32; r1.color_ramp.elements[1].position=.68
    r1.color_ramp.elements[0].color=hexc(a); r1.color_ramp.elements[1].color=hexc(b or a); L.new(n1.outputs[0],r1.inputs[0]); col=r1.outputs[0]
    def mix(fac,c1,c2,mode='MIX'):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode
        if isinstance(fac,(int,float)): x.inputs[0].default_value=fac
        else: L.new(fac,x.inputs[0])
        for sock,v in ((6,c1),(7,c2)):
            if isinstance(v,tuple): x.inputs[sock].default_value=v
            else: L.new(v,x.inputs[sock])
        return x.outputs[2]
    if stripe:
        w=N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=stripe[1]; w.inputs['Distortion'].default_value=stripe[2]; w.inputs['Detail'].default_value=2; w.bands_direction=stripe[3]; L.new(tc.outputs['Object'],w.inputs['Vector'])
        rr=N.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=stripe[4]; rr.color_ramp.elements[1].position=min(1,stripe[4]+.12); L.new(w.outputs[1],rr.inputs[0]); col=mix(rr.outputs[0],col,hexc(stripe[0]))
    if sear:
        n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=scale*1.7; n2.inputs['Detail'].default_value=8; L.new(co,n2.inputs['Vector'])
        r2=N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=sear_at-sear_soft; r2.color_ramp.elements[1].position=sear_at+sear_soft; L.new(n2.outputs[0],r2.inputs[0]); col=mix(r2.outputs[0],col,hexc(sear))
    hsv=N.new('ShaderNodeHueSaturation'); mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=1-var*2; mr.inputs[4].default_value=1+var*2; L.new(oi.outputs['Random'],mr.inputs[0]); L.new(mr.outputs[0],hsv.inputs['Value']); L.new(col,hsv.inputs['Color']); L.new(hsv.outputs[0],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.12; p.inputs['Specular IOR Level'].default_value=spec
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=rad; p.inputs['Subsurface Scale'].default_value=.05
    if trans: p.inputs['Transmission Weight'].default_value=trans
    if sheen: p.inputs['Sheen Weight'].default_value=sheen
    if bump:
        nb=N.new('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value=bscale; nb.inputs['Detail'].default_value=8; L.new(co,nb.inputs['Vector']); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.05; L.new(nb.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal']); L.new(bp.outputs[0],p.inputs['Coat Normal'])
    _m[name]=m; return m

def mesh(name, V, F, m, smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],F); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if m: me.materials.append(m)
    return me
def ico(sub):
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); V=np.array([v.co[:] for v in bm.verts]); F=[[v.index for v in f.verts] for f in bm.faces]; bm.free(); return V,F
_ico={}
def fbm(p,s): return noise.fractal(Vector(p)+Vector((s*3.1,s*1.7,s*2.3)),1.,2.,4)
def blob(name, m, size=(1,1,1), amp=.12, freq=1.6, seed=0, sub=4, power=1., flat=0., sharp=0.):
    if sub not in _ico: _ico[sub]=ico(sub)
    V,F=_ico[sub]; V=V.copy()
    if power!=1: # superellipsoid: boxier
        k=(np.abs(V)**power).sum(1)**(1/power); V=V/k[:,None]
    out=[]
    for v in V:
        n=fbm(v*freq,seed); 
        if sharp: n+=sharp*noise.fractal(Vector(v*freq*4)+Vector((seed,)*3),1.,2.,3)
        w=v*(1+amp*n)
        if flat and w[2]<-flat: w[2]=-flat+(w[2]+flat)*.12
        out.append((w[0]*size[0],w[1]*size[1],w[2]*size[2]))
    return mesh(name,out,F,m)
def tube(name,m,pts,rad,seg=10,amp=0,seed=0,ell=1.):
    P=[Vector(p) for p in pts]; V=[];F=[]; n=len(P); up=Vector((0,0,1))
    for i,p in enumerate(P):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized(); s=t.cross(up)
        s=s.normalized() if s.length>1e-4 else Vector((1,0,0)); u=s.cross(t).normalized(); r=rad[i] if hasattr(rad,'__len__') else rad
        for j in range(seg):
            a=2*math.pi*j/seg; k=r*(1+amp*noise.noise(Vector((p.x*9+seed,p.y*9+math.cos(a),p.z*9+math.sin(a))))); V.append(p+s*math.cos(a)*k*ell+u*math.sin(a)*k)
    for i in range(n-1):
        for j in range(seg): F.append([i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j])
    V+= [P[0],P[-1]]; a,b=n*seg,n*seg+1
    for j in range(seg): F.append([a,(j+1)%seg,j]); F.append([b,(n-1)*seg+j,(n-1)*seg+(j+1)%seg])
    return mesh(name,V,F,m)
def lathe(name,m,prof,seg=96,wob=0,seed=0,sx=1,sy=1,power=2.,mats=None):
    V=[];F=[]
    for r,z in prof:
        for j in range(seg):
            a=2*math.pi*j/seg; c,s=math.cos(a),math.sin(a); k=(abs(c)**power+abs(s)**power)**(-1/power); w=1+wob*noise.noise(Vector((c*2+seed,s*2,z*3))); V.append((r*c*k*w*sx,r*s*k*w*sy,z))
    n=len(prof)
    for i in range(n-1):
        for j in range(seg): F.append([i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j])
    me=mesh(name,V,F,m)
    return me
def leaf(name,m,L=.12,W=.07,curl=.5,seed=0,lobes=0,nu=12,nv=7):
    V=[];F=[]
    for i in range(nu+1):
        t=i/nu; w=W*math.sin(math.pi*t**.75)**.9*(1+(.45*abs(math.sin(lobes*math.pi*t)) if lobes else 0))
        for j in range(nv+1):
            s=j/nv*2-1; x=(t-.5)*L; y=s*w; z=curl*(.35*abs(s)*w+.9*L*(t-.5)**2)+.012*noise.noise(Vector((x*40+seed,y*40,seed))); V.append((x,y,z))
    for i in range(nu):
        for j in range(nv): a=i*(nv+1)+j; F.append([a,a+1,a+nv+2,a+nv+1])
    return mesh(name,V,F,m)
def rbox(name,m,d,bev=.03,amp=.02,freq=3,seed=0,seg=3,cuts=5):
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*d[0],v.co.y*d[1],v.co.z*d[2]))
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.6,affect='EDGES'); bmesh.ops.triangulate(bm,faces=bm.faces[:])
    for _ in range(cuts and 3): bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>max(d)/cuts],cuts=1,use_grid_fill=True)
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    for v in bm.verts: n=noise.fractal(v.co*freq+Vector((seed,)*3),1.,2.,4); v.co+=v.co.normalized()*n*amp
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); return me
def obj(me,loc=(0,0,0),rot=(0,0,0),s=1,name=None):
    o=bpy.data.objects.new(name or me.name,me); o.location=loc; o.rotation_euler=rot; o.scale=(s,)*3 if not hasattr(s,'__len__') else s; bpy.context.scene.collection.objects.link(o); return o

# ---------------------------------------------------------------- scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); ANIM.clear(); SETTLED.clear(); sc=bpy.context.scene
    sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=48; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.threads_mode='AUTO'; sc.render.use_persistent_data=True
    sc.view_settings.view_transform='AgX'; 
    try: sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.62
    except Exception as e: print(e)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc('#b9ae9e'); bg.inputs[1].default_value=.55
    def area(loc,size,power,col,target=(0,0,.1),sy=None):
        l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=size; l.size_y=sy or size; l.energy=power; l.color=hexc(col)[:3]; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
    area((-2.6,2.9,3.0),2.4,430,'#fff1dc',sy=1.6)   # window, behind left
    area((3.2,.6,2.2),1.8,95,'#ffe2c0')              # warm bounce, right
    area((.2,-3.4,2.6),2.6,75,'#e6eeff')             # soft front fill
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.lens=85; cam.sensor_width=36
    return sc
def camera(elev=48,dist=6.6,target=(0,0,.12),az=0,lens=85):
    sc=bpy.context.scene; o=sc.camera; e=math.radians(elev); a=math.radians(az); t=Vector(target); o.data.lens=lens
    o.location=t+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist; o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler()
def render(path,w=800,h=640,spp=48):
    sc=bpy.context.scene; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100; sc.cycles.samples=spp; sc.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',os.path.basename(path),round(time.time()-t,1),flush=True)

# ---------------------------------------------------------------- physics: drop things and let them settle
def settle(vessel, items, frames=70, floor=None):
    sc=bpy.context.scene; bpy.ops.rigidbody.world_add(); rw=sc.rigidbody_world; rw.substeps_per_frame=8; rw.solver_iterations=12
    col=bpy.data.collections.new('rb'); rw.collection=col
    rw.point_cache.frame_start=1; rw.point_cache.frame_end=frames+2; sc.gravity=(0,0,-6)
    def add(o,typ,shape):
        col.objects.link(o); o.rigid_body.type=typ; o.rigid_body.collision_shape=shape; o.rigid_body.friction=.85; o.rigid_body.restitution=0.; o.rigid_body.use_margin=True; o.rigid_body.collision_margin=.004
        if typ=='ACTIVE': o.rigid_body.linear_damping=.25; o.rigid_body.angular_damping=.45; o.rigid_body.mass=.2
    for v in vessel: add(v,'PASSIVE','MESH')
    for o in items: add(o,'ACTIVE','CONVEX_HULL')
    traj=[]
    for f in range(1,frames+1):
        sc.frame_set(f)
        if f%2==0: traj.append([o.matrix_world.copy() for o in items])
    fin=[o.matrix_world.copy() for o in items]
    ANIM.append((list(items),traj+[fin]))
    bpy.ops.rigidbody.world_remove()
    for o,mw in zip(items,fin): o.matrix_world=mw
    sc.frame_set(1); SETTLED.update(o.name for o in sc.objects)
    return traj
def drop(protos,n,area=.7,z0=.5,dz=.06,seed=0,tilt=3.1,s=(.9,1.1),rect=None):
    r=random.Random(seed); out=[]
    for i in range(n):
        if rect: x,y=r.uniform(-rect[0],rect[0]),r.uniform(-rect[1],rect[1])
        else: a=r.random()*6.283; q=area*math.sqrt(r.random()); x,y=q*math.cos(a),q*math.sin(a)
        out.append(obj(r.choice(protos),(x,y,z0+i*dz),(r.uniform(-tilt,tilt),r.uniform(-tilt,tilt),r.uniform(0,6.28)),r.uniform(*s)))
    return out
def scatter(protos,n,area=.6,seed=0,s=(.8,1.2),rect=None,lift=.004,tilt=.25,mind=0,center=(0,0)):
    """Lay flat garnish on whatever is on top, by looking straight down."""
    sc=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get(); dg.update(); r=random.Random(seed); out=[]; pts=[]; tries=0
    while len(out)<n and tries<n*12:
        tries+=1
        if rect: x,y=r.uniform(-rect[0],rect[0]),r.uniform(-rect[1],rect[1])
        else: a=r.random()*6.283; q=area*math.sqrt(r.random()); x,y=q*math.cos(a),q*math.sin(a)
        x+=center[0]; y+=center[1]
        if mind and any((x-a)**2+(y-b)**2<mind*mind for a,b in pts): continue
        hit,loc,nor,_,_,_=sc.ray_cast(dg,Vector((x,y,5)),Vector((0,0,-1)))
        if not hit: continue
        q=nor.to_track_quat('Z','Y').to_matrix().to_4x4(); m=Matrix.Translation(loc+nor*lift)@q@Euler((r.uniform(-tilt,tilt),r.uniform(-tilt,tilt),r.uniform(0,6.28))).to_matrix().to_4x4()@Matrix.Scale(r.uniform(*s),4)
        o=obj(r.choice(protos)); o.matrix_world=m; out.append(o); pts.append((x,y))
    return out
