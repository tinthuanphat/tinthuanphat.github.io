# xemnan.py <out> <yaw> <cao> MA… : chụp thử nhanh khối mới trong phòng xám để so với ảnh app
import sys,math,numpy as np; sys.path.insert(0,'/tmp/w'); import bpy
out,yaw,cao=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); ms=sys.argv[4:]
from napkhoi import nap
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=40; sc.cycles.use_denoising=True; sc.render.resolution_x=sc.render.resolution_y=620; sc.cycles.max_bounces=5; sc.view_settings.view_transform='AgX' if 0 else 'Standard'
def mat(n,c,r,me=0,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=me; b.inputs['Coat Weight'].default_value=coat; return m
ML={'su':mat('su',(.86,.86,.85),.05,0,1),'nhua':mat('nhua',(.87,.87,.87),.10),'crom':mat('crom',(.75,.75,.76),.06,1),'kim':mat('kim',(.75,.75,.76),.15,1),'den':mat('den',(.01,.01,.01),.3),'nuoc':mat('nuoc',(.6,.75,.8),.02),'logo':mat('logo',(.03,.16,.42),.3)}
def tam(p,s,ml,rot=(0,0,0)):
    bpy.ops.mesh.primitive_plane_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=(*s,1); o.data.materials.append(ml); return o
xam=mat('xam',(.16,.15,.14),.35); tam((0,-2,0),(8,8),mat('san',(.13,.12,.12),.25)); tam((0,0.006,1.5),(8,3),xam,(math.pi/2,0,0))
def den(p,to,s,e):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=s; l.energy=e; o=bpy.data.objects.new('l',l); o.location=p; sc.collection.objects.link(o); from mathutils import Vector as Ve; o.rotation_euler=(Ve(to)-Ve(p)).to_track_quat('-Z','Y').to_euler()
den((1.9,-1.6,1.6),(0,-.3,.4),(.5,1.6),26); den((-1.5,-1.2,2.4),(0,-.3,.3),(1.2,1.2),30); den((0,-3.2,1.9),(0,0,.4),(1.6,.4),12)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
from mathutils import Vector as Ve
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
import os; os.makedirs(out,exist_ok=True)
for m in ms:
    obs,tt=nap(m,sc,ML); D,H,W,lo=tt['dai'],tt['cao'],tt['rong'],tt['loai']; dz={'treo':.86,'am':.86,'tieu':.40}.get(lo,0); dy=-.35 if lo in('dat','am') else 0
    for o in obs: o.location.z+=dz; o.location.y+=dy
    cl=[(o.matrix_basis@Ve(c)) for o in obs if o.type=='MESH' for c in o.bound_box]; mn=Ve([min(c[i] for c in cl) for i in range(3)]); mx=Ve([max(c[i] for c in cl) for i in range(3)]); tam_=(mn+mx)/2; R=max(mx-mn)*(2.6 if not lo else 2.75); a=math.radians(yaw); b=math.radians(cao); co.location=tam_+Ve((math.sin(a)*math.cos(b),-math.cos(a)*math.cos(b),math.sin(b)))*R; co.rotation_euler=(tam_-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=70; sc.render.filepath='%s/%s.png'%(out,m); bpy.ops.render.render(write_still=True)
    for o in obs: bpy.data.objects.remove(o)
