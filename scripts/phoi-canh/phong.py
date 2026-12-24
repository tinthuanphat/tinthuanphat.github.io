# Dựng phòng tắm trong Blender/Cycles. Toạ độ dùng như bản web: x ngang, y cao, z ra trước (tường sau z=0) -> Blender (x,-z,y)
import bpy, bmesh, json, math, random, sys, os
from mathutils import Vector, Matrix, noise
A='/tmp/w/as/'; NR=1.75; SAU=3.2; CAO=2.6
V=lambda x,y,z:Vector((x,-z,y))
def lam_sach():
    bpy.ops.wm.read_factory_settings(use_empty=True)
# ---------- vật liệu ----------
class M:
    def __init__(s,ten):
        s.m=bpy.data.materials.new(ten); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear()
        s.out=s.n('ShaderNodeOutputMaterial'); s.b=s.n('ShaderNodeBsdfPrincipled'); s.l(s.b,0,s.out,0)
    def n(s,k,**kw):
        x=s.t.nodes.new(k)
        for a,b in kw.items(): setattr(x,a,b)
        return x
    def l(s,a,i,b,j): s.t.links.new(a.outputs[i],b.inputs[j])
    def set(s,**kw):
        for k,v in kw.items():
            k={'mau':'Base Color','nham':'Roughness','kl':'Metallic','ior':'IOR','coat':'Coat Weight','coatr':'Coat Roughness','tr':'Transmission Weight','sheen':'Sheen Weight','ss':'Subsurface Weight'}[k]
            s.b.inputs[k].default_value=(*v,1) if isinstance(v,(tuple,list)) and len(v)==3 else v
        return s
    def uv(s,sx=1,sy=None,rot=0,ox=0,oy=0):
        c=s.n('ShaderNodeTexCoord'); m=s.n('ShaderNodeMapping'); m.inputs['Scale'].default_value=(sx,sy or sx,1); m.inputs['Rotation'].default_value=(0,0,rot); m.inputs['Location'].default_value=(ox,oy,0); s.l(c,'UV',m,'Vector'); return m
    def noise(s,src,sc,det=6,ro=.55,dis=0,w=None,dim='3D'):
        n=s.n('ShaderNodeTexNoise',noise_dimensions=dim if w is None else '4D'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=ro; n.inputs['Distortion'].default_value=dis
        s.t.links.new(src,n.inputs['Vector']); 
        if w is not None: s.t.links.new(w,n.inputs['W'])
        return n
    def ramp(s,src,ds,che='LINEAR'):
        r=s.n('ShaderNodeValToRGB'); e=r.color_ramp; e.interpolation=che
        while len(e.elements)<len(ds): e.elements.new(.5)
        for el,(p,c) in zip(e.elements,ds): el.position=p; el.color=(*c,1) if len(c)==3 else c
        s.t.links.new(src,r.inputs[0]); return r
    def mix(s,f,a,b,kieu='MIX'):
        m=s.n('ShaderNodeMix',data_type='RGBA',blend_type=kieu)
        for i,v in ((0,f),(6,a),(7,b)):
            if hasattr(v,'is_output'): s.t.links.new(v,m.inputs[i])
            else: m.inputs[i].default_value=v if i==0 else (*v,1)
        return m.outputs[2]
    def math(s,op,a,b=0,c=0):
        m=s.n('ShaderNodeMath',operation=op)
        for i,v in enumerate((a,b,c)):
            if hasattr(v,'is_output'): s.t.links.new(v,m.inputs[i])
            else: m.inputs[i].default_value=v
        return m.outputs[0]
    def bump(s,h,manh,xa=.001,truoc=None):
        b=s.n('ShaderNodeBump'); b.inputs['Strength'].default_value=manh; b.inputs['Distance'].default_value=xa; s.t.links.new(h,b.inputs['Height'])
        if truoc: s.t.links.new(truoc,b.inputs['Normal'])
        s.t.links.new(b.outputs[0],s.b.inputs['Normal']); return b.outputs[0]
    def vao(s,o,k): s.t.links.new(o,s.b.inputs[k])
kho={}
def hexl(h):
    f=lambda c:((c/255+.055)/1.055)**2.4 if c/255>.04045 else c/255/12.92
    return (f(h>>16&255),f(h>>8&255),f(h&255))
def nho(f):
    def g(*a,**k):
        key=(f.__name__,a,tuple(k.items()))
        if key not in kho: kho[key]=f(*a,**k)
        return kho[key]
    return g
@nho
def tron(h,nham=.5,kl=0,coat=0):
    return M('tron').set(mau=hexl(h),nham=nham,kl=kl,coat=coat).m
@nho
def kimloai(k):
    if k=='den': 
        m=M('kimden').set(mau=(.012,.012,.012),nham=.34,kl=0,coat=.15); return m.m
    m=M('kim'+k); u=m.n('ShaderNodeTexCoord'); n=m.noise(u.outputs['Object'],60,3)
    m.set(mau={'crom':(.86,.87,.88),'vang':(.83,.60,.31)}[k],kl=1); m.vao(m.math('MULTIPLY_ADD',n.outputs[0],.08,.05 if k=='crom' else .20),'Roughness'); return m.m
@nho
def su():
    m=M('su').set(mau=(.83,.83,.82),nham=.045,ior=1.52,coat=.35,coatr=.02); u=m.n('ShaderNodeTexCoord'); n=m.noise(u.outputs['Object'],14,2); m.bump(n.outputs[0],.05,.002); return m.m
@nho
def nhua(): return M('nhua').set(mau=(.84,.84,.83),nham=.13,ior=1.49).m
@nho
def kinh():
    m=M('kinh'); m.set(mau=(.93,.97,.96),nham=0,ior=1.45,tr=1); lp=m.n('ShaderNodeLightPath'); tr=m.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.93,.96,.95,1); mx=m.n('ShaderNodeMixShader')
    s=m.math('MAXIMUM',lp.outputs['Is Shadow Ray'],lp.outputs['Is Diffuse Ray']); m.t.links.new(s,mx.inputs[0]); m.l(m.b,0,mx,1); m.l(tr,0,mx,2); m.l(mx,0,m.out,0); return m.m
@nho
def guong(): return M('guong').set(mau=(.93,.94,.94),nham=.0,kl=1).m
@nho
def phat(h,d,cam=1):
    m=M('phat'); e=m.n('ShaderNodeEmission'); e.inputs[0].default_value=(*hexl(h),1); e.inputs[1].default_value=d; m.l(e,0,m.out,0); return m.m
@nho
def gach(mau,mach,w,h,nham=.35,dam=.5,van=None,mr=.0022,lech=0.,sangtoi=.10):
    # gạch porcelain vân đá mờ: mỗi viên lấy một vùng vân khác nhau
    m=M('gach'); u=m.uv(1); br=m.n('ShaderNodeTexBrick',offset=lech); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=w; br.inputs['Row Height'].default_value=h; br.inputs['Mortar Size'].default_value=mr/2; br.inputs['Mortar Smooth'].default_value=.3; br.inputs['Bias'].default_value=0
    br.inputs['Color1'].default_value=(0,0,0,1); br.inputs['Color2'].default_value=(1,1,1,1); br.inputs['Mortar'].default_value=(.5,.5,.5,1); m.l(u,0,br,'Vector'); W=m.math('MULTIPLY',br.outputs['Color'],37.)
    c=hexl(mau); n1=m.noise(u.outputs[0],1.6,7,.62,.6,W); n2=m.noise(u.outputs[0],9,8,.7,.2,W); n3=m.noise(u.outputs[0],140,3,.6)
    a=m.ramp(n1.outputs[0],[(.30,tuple(x*(1-.30*dam) for x in c)),(.55,c),(.75,tuple(min(1,x*(1+.20*dam)) for x in c))]).outputs[0]
    a=m.mix(.35*dam,a,m.ramp(n2.outputs[0],[(.32,(.25,.25,.25)),(.68,(.75,.75,.75))]).outputs[0],'SOFT_LIGHT'); a=m.mix(.18,a,n3.outputs[0],'SOFT_LIGHT')
    a=m.mix(1,a,m.ramp(br.outputs['Color'],[(0,(1-sangtoi,)*3),(1,(1,1,1))]).outputs[0],'MULTIPLY')
    if van: # vân chỉ mảnh
        nv=m.noise(u.outputs[0],1.1,8,.58,1.3,W); r=m.math('ABSOLUTE',m.math('SUBTRACT',nv.outputs[0],.5)); a=m.mix(m.ramp(r,[(0,(van[1],)*3),(.012,(0,0,0))]).outputs[0],a,hexl(van[0]))
    a=m.mix(br.outputs['Fac'],a,hexl(mach)); m.vao(a,'Base Color')
    r=m.math('MULTIPLY_ADD',n2.outputs[0],.16,nham-.08); r=m.mix(br.outputs['Fac'],r,(.85,.85,.85)); m.vao(r,'Roughness')
    hh=m.math('SUBTRACT',m.math('MULTIPLY',n3.outputs[0],.06),br.outputs['Fac']); m.bump(hh,.55,.0016); return m.m
@nho
def cam(w,h,nham=.06):  # đá cẩm thạch Calacatta vân vàng
    m=M('cam'); u=m.uv(1); br=m.n('ShaderNodeTexBrick',offset=0); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=w; br.inputs['Row Height'].default_value=h; br.inputs['Mortar Size'].default_value=.0008; br.inputs['Color1'].default_value=(0,0,0,1); br.inputs['Color2'].default_value=(1,1,1,1); m.l(u,0,br,'Vector'); W=m.math('MULTIPLY',br.outputs['Color'],23.)
    mp=m.n('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,.75); mp.inputs['Scale'].default_value=(1.0,.42,1); m.l(u,0,mp,0); p=mp.outputs[0]
    base=m.noise(p,1.1,6,.6,.8,W); a=m.ramp(base.outputs[0],[(.3,hexl(0xd9d3ca)),(.5,hexl(0xefebe4)),(.7,hexl(0xf6f3ee))]).outputs[0]
    def gan(sc,dis,w0,che,mau,man,W2):
        n=m.noise(p,sc,9,.52,dis,W2); r=m.math('ABSOLUTE',m.math('SUBTRACT',n.outputs[0],.5)); g=m.ramp(r,[(0,(1,1,1)),(w0*.25,(.55,)*3),(w0,(0,0,0))]).outputs[0]
        k=m.noise(p,che,3,.5); k=m.ramp(k.outputs[0],[(.42,(0,0,0)),(.62,(1,1,1))]).outputs[0]; return m.math('MULTIPLY',m.math('MULTIPLY',g,k),man),mau
    W3=m.math('ADD',W,5.3); W4=m.math('ADD',W,11.7)
    for f,c in (gan(.75,1.2,.055,1.0,0x9c958c,.55,W),gan(.9,1.0,.016,1.3,0xa9772f,.85,W3),gan(2.1,1.4,.010,1.8,0xb9925a,.5,W4)): a=m.mix(f,a,hexl(c))
    a=m.mix(br.outputs['Fac'],a,hexl(0xcfc6b8)); m.vao(a,'Base Color'); m.set(nham=nham,ior=1.5); m.bump(m.math('SUBTRACT',0,br.outputs['Fac']),.4,.0008); return m.m
def anh(m,ten,k,u,srgb=True):
    p=A+'tex/%s.%s.webp'%(ten,k)
    if not os.path.exists(p): return None
    i=m.n('ShaderNodeTexImage',interpolation='Cubic'); i.image=bpy.data.images.load(p,check_existing=True); i.image.colorspace_settings.name='sRGB' if srgb else 'Non-Color'; m.l(u,0,i,0); return i
@nho
def anhvl(ten,co,rot=0,nham=None,sang=1.,nm=.8,tint=None,tuong=0,sat=1.,coat=0):  # vật liệu chụp thật (Poly Haven, CC0)
    m=M(ten); u=m.uv(1/co,1/co,rot); c=anh(m,ten,'c',u); a=c.outputs[0]
    n=m.noise(m.uv(1).outputs[0],180,4,.6); a=m.mix(.16,a,n.outputs[0],'SOFT_LIGHT'); g=m.noise(m.uv(1).outputs[0],.9,4,.6,.4); a=m.mix(.25,a,g.outputs[0],'SOFT_LIGHT')
    h=m.n('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=sang; m.t.links.new(a,h.inputs['Color']); a=h.outputs[0]
    if tint: a=m.mix(1,a,hexl(tint),'MULTIPLY')
    m.vao(a,'Base Color'); r=anh(m,ten,'r',u,False)
    if nham is not None: m.vao(m.math('MULTIPLY_ADD',n.outputs[0],.12,nham-.06),'Roughness')
    elif r: sp=m.n('ShaderNodeSeparateColor'); m.l(r,0,sp,0); m.vao(sp.outputs[1],'Roughness')
    t=anh(m,ten,'n',u,False)
    if t: nn=m.n('ShaderNodeNormalMap'); nn.inputs[0].default_value=nm; m.l(t,0,nn,1); m.vao(nn.outputs[0],'Normal')
    if coat: m.set(coat=coat,coatr=.15)
    return m.m
@nho
def dahoc():  # tường đá tự nhiên xếp
    m=M('dahoc'); u=m.uv(1); d=m.noise(u.outputs[0],3.2,3,.5); uu=m.mix(.055,u.outputs[0],d.outputs[1])
    def vor(f): v=m.n('ShaderNodeTexVoronoi',feature=f,voronoi_dimensions='2D'); v.inputs['Scale'].default_value=3.6; v.inputs['Randomness'].default_value=.9; m.t.links.new(uu,v.inputs['Vector']); return v
    v=vor('F1'); e=vor('DISTANCE_TO_EDGE'); r=m.n('ShaderNodeSeparateColor'); m.l(v,'Color',r,0); n1=m.noise(u.outputs[0],7,9,.68,.3,m.math('MULTIPLY',r.outputs[0],20)); n2=m.noise(u.outputs[0],55,6,.7)
    a=m.ramp(r.outputs[1],[(0,hexl(0x77706a)),(.35,hexl(0x958c80)),(.65,hexl(0xa79c8d)),(1,hexl(0x847d76))]).outputs[0]; a=m.mix(.75,a,m.ramp(n1.outputs[0],[(.3,(.2,.2,.2)),(.7,(.8,.8,.8))]).outputs[0],'SOFT_LIGHT'); a=m.mix(.4,a,n2.outputs[0],'SOFT_LIGHT')
    k=m.ramp(e.outputs[0],[(.012,(0,0,0)),(.05,(1,1,1))]).outputs[0]; a=m.mix(k,hexl(0x58534c),a); m.vao(a,'Base Color'); m.set(nham=.82)
    m.vao(u.outputs[0],'Normal') if 0 else None; h=m.math('ADD',m.math('MULTIPLY',m.ramp(e.outputs[0],[(.008,(0,0,0)),(.06,(.8,)*3),(.16,(1,1,1))]).outputs[0],1.),m.math('ADD',m.math('MULTIPLY',n1.outputs[0],.55),m.math('MULTIPLY',n2.outputs[0],.10))); h=m.math('ADD',h,m.math('MULTIPLY',r.outputs[2],.4)); m.bump(h,1,.022); return m.m
@nho
def bong():  # gạch bông xi măng đen trắng
    p='/tmp/w/as/bong.png'; m=M('bong'); u=m.uv(1/1.6); i=m.n('ShaderNodeTexImage',interpolation='Cubic'); i.image=bpy.data.images.load(p); m.l(u,0,i,0); q=m.uv(1).outputs[0]; n=m.noise(q,5,8,.65,.4); n2=m.noise(q,120,3)
    a=m.mix(.35,i.outputs[0],n.outputs[0],'SOFT_LIGHT'); a=m.mix(.25,a,n2.outputs[0],'SOFT_LIGHT'); br=m.n('ShaderNodeTexBrick',offset=0); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.2; br.inputs['Row Height'].default_value=.2; br.inputs['Mortar Size'].default_value=.0011; m.t.links.new(q,br.inputs['Vector']); a=m.mix(br.outputs['Fac'],a,hexl(0x9d9484)); m.vao(a,'Base Color'); m.vao(m.math('MULTIPLY_ADD',n.outputs[0],.3,.22),'Roughness'); m.bump(m.math('SUBTRACT',m.math('MULTIPLY',n.outputs[0],.15),br.outputs['Fac']),.4,.001); return m.m
@nho
def sonnuoc(h,nh=.75):
    m=M('son').set(mau=hexl(h),nham=nh); n=m.noise(m.uv(1).outputs[0],260,3,.6); m.bump(n.outputs[0],.12,.0006); return m.m
@nho
def vai(h): 
    m=M('vai').set(mau=hexl(h),nham=.95,sheen=.4); q=m.uv(1).outputs[0]; v=m.n('ShaderNodeTexWave',wave_type='BANDS'); v.inputs['Scale'].default_value=130; m.t.links.new(q,v.inputs['Vector']); n=m.noise(q,420,2); m.bump(m.math('ADD',n.outputs[0],m.math('MULTIPLY',v.outputs[1],.5)),.7,.0016); return m.m
@nho
def datmau(): return M('dat').set(mau=(.035,.024,.016),nham=.95).m
# ---------- hình khối ----------
SC=None
def them(me,mat,ten='o',mn=True,cha=None):
    o=bpy.data.objects.new(ten,me); me.materials.append(mat); SC.objects.link(o)
    return o
def uvmet(me,xoay=False):  # vân theo mét thật theo hướng mặt
    ul=me.uv_layers.new(name='UV').data
    for p in me.polygons:
        n=p.normal
        for li in p.loop_indices:
            c=me.vertices[me.loops[li].vertex_index].co; x,y,z=c.x,c.z,-c.y
            if abs(n.z)>max(abs(n.x),abs(n.y)): a,b=x,-z
            elif abs(n.x)>abs(n.y): a,b=z,y
            else: a,b=x,y
            ul[li].uv=(b,a) if xoay else (a,b)
def hop(w,h,d,x,y,z,mat,bo=0.,xoay=False,ten='hop'):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for v in bm.verts: v.co=Vector((v.co.x*w,v.co.y*d,v.co.z*h))
    if bo: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bo,segments=3,profile=.7,affect='EDGES',clamp_overlap=True)
    bmesh.ops.translate(bm,verts=bm.verts,vec=V(x,y,z)); me=bpy.data.meshes.new(ten); bm.normal_update(); bm.to_mesh(me); bm.free(); uvmet(me,xoay)
    if bo: me.shade_auto_smooth(angle=.6) if hasattr(me,'shade_auto_smooth') else me.shade_smooth()
    return them(me,mat,ten)
def tru(r1,r2,h,x,y,z,mat,truc='y',n=64,bo=0.):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r2,radius2=r1,depth=h)
    if bo: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.is_boundary or len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)],offset=bo,segments=3,profile=.7,affect='EDGES')
    R={'y':Matrix(),'x':Matrix.Rotation(math.pi/2,4,'Y'),'z':Matrix.Rotation(math.pi/2,4,'X')}[truc]; bmesh.ops.transform(bm,matrix=Matrix.Translation(V(x,y,z))@R,verts=bm.verts); me=bpy.data.meshes.new('tru'); bm.normal_update(); bm.to_mesh(me); bm.free(); uvmet(me)
    for p in me.polygons: p.use_smooth=len(p.vertices)<=4
    return them(me,mat,'tru')
def ong(ds,r,mat,kin=False):
    c=bpy.data.curves.new('ong','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.resolution_u=16; c.use_fill_caps=True; s=c.splines.new('NURBS' if len(ds)>2 else 'POLY'); s.points.add(len(ds)-1)
    for p,d in zip(s.points,ds): p.co=(*V(*d),1)
    if len(ds)>2: s.use_endpoint_u=True; s.order_u=3
    c.materials.append(mat); o=bpy.data.objects.new('ong',c); SC.objects.link(o); return o
def tamhinh(ds,day,x,y,z,mat,lo=None,bo=.0,huong='truoc'): # đùn hình phẳng 2D
    c=bpy.data.curves.new('h','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=day/2; c.bevel_depth=bo; c.bevel_resolution=3
    for pts in [ds]+([lo] if lo else []):
        s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for p,d in zip(s.points,pts): p.co=(d[0],d[1],0,1)
    c.materials.append(mat); o=bpy.data.objects.new('tamhinh',c); SC.objects.link(o)
    o.matrix_world=(Matrix.Translation(V(x,y,z+day/2))@Matrix.Rotation(math.pi/2,4,'X')) if huong=='truoc' else Matrix.Translation(V(x,y-day/2,z))
    if huong!='truoc':
        dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bpy.data.objects.remove(o); me.materials.clear(); uvmet(me); o=them(me,mat,'mat')
    return o
mau={}
def xamchau(ds,ten): # chậu đất nung cam -> chậu xi măng xám, lá giữ nguyên màu chụp
    for d,_ in ds:
        for m in d.materials:
            t=m.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); lk=b.inputs['Base Color'].links
            if not lk or m.get('xam'): continue
            m['xam']=1; src=lk[0].from_socket; N=t.nodes.new; L=t.links.new; sp=N('ShaderNodeSeparateColor'); L(src,sp.inputs[0]); su=N('ShaderNodeMath'); su.operation='SUBTRACT'; L(sp.outputs[0],su.inputs[0]); L(sp.outputs[1],su.inputs[1]); mr=N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.012; mr.inputs['From Max'].default_value=.05; L(su.outputs[0],mr.inputs['Value'])
            hs=N('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.12; hs.inputs['Value'].default_value=.62; L(src,hs.inputs['Color']); mx=N('ShaderNodeMix'); mx.data_type='RGBA'; L(mr.outputs[0],mx.inputs[0]); L(src,mx.inputs[6]); L(hs.outputs[0],mx.inputs[7]); L(mx.outputs[2],b.inputs['Base Color'])
CHAU={'plant.floor-tall':(.225,.165,.500),'plant.floor-02':(.225,.170,.325)}
def chaumat(k): return gach({0:0x8b867f,1:0xe3ddd2,2:0x3a3937}[k],0,9.,9.,.62,1.1)
def nhap(ten,x,y,z,co=1,quay=0,cha=None,nghieng=0,chau=0):
    if ten not in mau:
        truoc=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=A+ten+'.glb'); moi=[o for o in bpy.data.objects if o not in truoc]; bpy.context.view_layer.update(); [setattr(o.data,'name',o.name) for o in moi if o.type=='MESH']; mau[ten]=[(o.data,o.matrix_world.copy()) for o in moi if o.type=='MESH']
        for o in moi: bpy.data.objects.remove(o)
        if ten.startswith('plant'): xamchau(mau[ten],ten)
    R=Matrix.Translation(V(x,y,z))@Matrix.Rotation(quay,4,'Z')@Matrix.Rotation(nghieng,4,'X')@Matrix.Scale(co,4)
    for d,m in mau[ten]:
        if ten in CHAU and '_pot' in d.name: continue
        o=bpy.data.objects.new(ten,d); SC.objects.link(o); o.matrix_world=R@m
    if ten in CHAU:
        a,b,h=CHAU[ten]; ds=[m@Vector(c) for d,m in mau[ten] if '_pot' in d.name for c in [v.co for v in d.vertices]]; c=R@Vector(((min(v.x for v in ds)+max(v.x for v in ds))/2,(min(v.y for v in ds)+max(v.y for v in ds))/2,0)); tru(a*co,b*co,h*co,c.x,y+h*co/2,-c.y,chaumat(chau),n=96,bo=.006*co)
def den_o(w,h,x,y,z,huong,wat,k=2900,cam=False):  # đèn mảng ẩn
    l=bpy.data.lights.new('den','AREA'); l.shape='RECTANGLE'; l.size=w; l.size_y=h; l.energy=wat; l.color=nhiet(k); o=bpy.data.objects.new('den',l); SC.objects.link(o); o.location=V(*(x,y,z)); o.rotation_euler=(V(*huong)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=cam; o.visible_glossy=False; return o
def nhiet(k):
    t=k/100; r=1. if t<=66 else 1.292936*((t-60)**-.1332047); g=(.3900816*math.log(t)-.6318414) if t<=66 else 1.1298909*((t-60)**-.0755148); b=1. if t>=66 else max(0,.5432068*math.log(t-10)-1.1962540); f=lambda c:min(1,max(0,c))**2.2; q=(f(r),f(g),f(b)); s0=.34; return tuple(s0*a+(1-s0) for a in q)
def rac(x,z,tx,ty,tz,wat,goc=62,k=3200,y=CAO-.03):
    l=bpy.data.lights.new('spot','SPOT'); l.energy=wat; l.spot_size=math.radians(goc); l.spot_blend=.85; l.shadow_soft_size=.028; l.color=nhiet(k); o=bpy.data.objects.new('spot',l); SC.objects.link(o); o.location=V(x,y,z); o.rotation_euler=(V(tx,ty,tz)-V(x,y,z)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
# ---------- sản phẩm ----------
VOI=1  # 1: hiện vòi minh hoạ trên lavabo
def sanpham(ma,x,y,z,kim,phai=0): # phai=1: treo trên tường phải, x là vị trí mặt tường
    d=json.load(open('/tmp/w/xp/%s.json'%ma)); vl={'su':su(),'nhua':nhua(),'crom':kimloai('crom'),'den':tron(0x141414,.4),'nuoc':nuoc(),'kim':kimloai(kim)}
    for i,q in enumerate(d['mesh']):
        if q['m']=='kim' and not VOI: continue
        P=q['p']; vs=[V(x-P[k+2],P[k+1]+y,z+P[k]) if phai else V(P[k]+x,P[k+1]+y,P[k+2]+z) for k in range(0,len(P),3)]; I=q['i']; me=bpy.data.meshes.new(ma); me.from_pydata(vs,[],[I[k:k+3] for k in range(0,len(I),3)]); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces) if q['m'] in('crom','kim','den') else None; bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth=True
        try: me.set_sharp_from_angle(angle=math.radians(50))
        except Exception as e: print(e)
        o=them(me,vl[q['m']],'SP_'+ma)
    return d
@nho
def nuoc(): return M('nuoc').set(mau=(.75,.86,.88),nham=.0,ior=1.33,tr=.9).m

# ---------- gạch bông gió, gạch kính ----------
def hoavan(ma):  # hình đặc bên trong khung vuông 144 mm, trả về các lỗ (shapely)
    from shapely.geometry import Point,LineString,box
    from shapely.ops import unary_union as gop
    a=.0640; vg=lambda x,y,R,w:Point(x,y).buffer(R+w/2,64).difference(Point(x,y).buffer(R-w/2,64)); th=lambda p,w:LineString(p).buffer(w/2,cap_style='flat'); K=[(i,j) for i in(-1,1) for j in(-1,1)]
    if ma=='BM009': R=.0575; q=gop([vg(0,0,R,.0145)]+[vg(i*R,j*R,R,.0145).intersection(Point(0,0).buffer(R)) for i,j in K])
    if ma=='BM004': q=gop([vg(i,j,a*1.03,.0135) for i,j in((a,0),(-a,0),(0,a),(0,-a))])
    if ma=='BM025': q=gop([vg(i*a*1.02,j*a*1.02,.0555,.0155) for i,j in K]+[vg(0,0,.0275,.0165)])
    if ma=='BM031': q=gop([th([(-a,0),(a,0)],.022),th([(0,-a),(0,a)],.022)])
    if ma=='BM008': b,c=.034,.018; q=gop([th([(-b,a),(-b,-b)],c),th([(-b,b),(a,b)],c),th([(b,b),(b,-a)],c),th([(-a,-b),(b,-b)],c)])
    o=box(-a,-a,a,a).difference(q); return [g for g in getattr(o,'geoms',[o]) if g.area>4e-6]
def luoibong(ma):  # 1 viên 190 x 190 x 65, vành ngoài vát dày hơn phần hoa văn
    m=M('ximang').set(mau=hexl(0xdedbd3),nham=.88); u=m.n('ShaderNodeTexCoord'); n=m.noise(u.outputs['Object'],240,3,.7); n2=m.noise(u.outputs['Object'],18,5,.6); m.vao(m.mix(.28,hexl(0xdedbd3),n2.outputs[0],'SOFT_LIGHT'),'Base Color'); m.bump(n.outputs[0],.35,.0009)
    def dun(vong,day,bo):
        c=bpy.data.curves.new('h','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=day/2-bo; c.bevel_depth=bo; c.bevel_resolution=2; c.offset=-bo
        for pts in vong:
            s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
            for p,d in zip(s.points,pts): p.co=(d[0],d[1],0,1)
        o=bpy.data.objects.new('t',c); SC.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(m.m); return me
    v=lambda r:[(-r,-r),(r,-r),(r,r),(-r,r)]; return [dun([v(.095),v(.0795)],.065,.0065), dun([v(.086)]+[list(r.coords)[:-1] for g in hoavan(ma) for r in [g.exterior,*g.interiors]],.049,.0012)]
def luoikinh(ma):
    m=M('gachkinh'); m.set(mau=(.90,.965,.945),nham=.015,ior=1.45,tr=1); c=m.n('ShaderNodeTexCoord'); sp=m.n('ShaderNodeSeparateXYZ'); m.l(c,'Object',sp,0); X,Y=sp.outputs[0],sp.outputs[1]; F=m.math
    tam=lambda q,b:F('DIVIDE',F('PINGPONG',F('ADD',q,b*20),b),b)
    if ma=='GKS-KC': h=F('MULTIPLY',F('MINIMUM',tam(X,.0375),tam(Y,.0375)),1.); h=F('ADD',h,F('MULTIPLY',F('MAXIMUM',tam(F('ADD',X,Y),.0375),tam(F('SUBTRACT',X,Y),.0375)),.55)); xa=.016
    elif ma=='GKS-SD': h=F('ADD',F('POWER',tam(X,.0068),2.),F('POWER',tam(Y,.0068),2.)); xa=.0035
    else:
        d=F('ADD',Y,F('MULTIPLY',F('SINE',F('MULTIPLY',X,30.)),.034)); v=m.n('ShaderNodeTexVoronoi',voronoi_dimensions='2D'); v.inputs['Scale'].default_value=48; m.l(c,'Object',v,'Vector')
        bot=F('SQRT',F('MAXIMUM',F('SUBTRACT',.16,F('MULTIPLY',v.outputs['Distance'],v.outputs['Distance'])),0.)); h=m.mix(F('LESS_THAN',F('ABSOLUTE',d),.040),bot,F('SINE',F('MULTIPLY',tam(d,.0062),1.57)),'MIX'); xa=.0045
    ra=F('MULTIPLY',F('LESS_THAN',F('ABSOLUTE',X),.082),F('LESS_THAN',F('ABSOLUTE',Y),.082)); m.bump(F('MULTIPLY',h,ra),1,xa)
    lp=m.n('ShaderNodeLightPath'); tr=m.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.80,.90,.87,1); mx=m.n('ShaderNodeMixShader'); m.t.links.new(F('MAXIMUM',lp.outputs['Is Shadow Ray'],lp.outputs['Is Diffuse Ray']),mx.inputs[0]); m.l(m.b,0,mx,1); m.l(tr,0,mx,2); m.l(mx,0,m.out,0)
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); [setattr(q,'co',Vector((q.co.x*.19,q.co.y*.19,q.co.z*.08))) for q in bm.verts]; bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.007,segments=4,profile=.6,affect='EDGES'); me=bpy.data.meshes.new('gk'); bm.normal_update(); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=.6); [setattr(p,'use_smooth',True) for p in me.polygons]; me.materials.append(m.m); return [me]
def manggach(ma,goc,n,k):  # mảng gạch n cột x k hàng, bước 200 mm. goc(u,v,w)->(x,y,z): u ngang, v cao, w ra trong phòng
    ds=luoikinh(ma) if ma[:3]=='GKS' else luoibong(ma); a,b,c=[Vector(V(*goc(*q)))-Vector(V(*goc(0,0,0))) for q in((1,0,0),(0,1,0),(0,0,1))]; R=Matrix((a,b,c)).transposed().to_4x4(); vua=tron(0xd3cec4 if ma[:3]!='GKS' else 0xe9e6df,.9)
    for i in range(n):
        for j in range(k):
            for me in ds: o=bpy.data.objects.new('gach',me); SC.objects.link(o); o.matrix_world=Matrix.Translation(V(*goc((i+.5)*.2,(j+.5)*.2,0)))@R
    def thanh(u0,u1,v0,v1,d=.022): p,q=goc(u0,v0,-d),goc(u1,v1,d); hop(abs(p[0]-q[0]),abs(p[1]-q[1]),abs(p[2]-q[2]),(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,vua)
    [thanh(i*.2-.0052,i*.2+.0052,-.0052,k*.2+.0052,.0212) for i in range(n+1)]; [thanh(0,n*.2,j*.2-.0052,j*.2+.0052) for j in range(k+1)]
