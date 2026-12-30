# chupkhop.py MÃ…: chụp khối kd/<MÃ>.npz đúng góc máy của ảnh sản phẩm (khop/<MÃ>.json) để đặt cạnh ảnh thật
import sys,json,math,os,numpy as np; sys.path.insert(0,'/tmp/w'); import bpy
from mathutils import Matrix,Vector as Ve
src=open('/tmp/w/xemnan.py').read(); a=src.index("bpy.ops.wm.read_factory"); b=src.index("cam=bpy.data.cameras.new"); from napkhoi import nap
exec(src[a:b])
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; sc.cycles.samples=24
for m,i in [(m,i) for m in sys.argv[1:] for i in range(len(json.load(open(f'khop/{m}.json'))['cam']))]:
    J=json.load(open(f'khop/{m}.json')); K=2; c=J['cam'][i]; ya,pi,ro,d,f,cx,cy=c; b0=json.load(open(f'khop/{m}-wh{i}.json')); W,H=b0
    ca,sa,cp,sp=math.cos(ya),math.sin(ya),math.cos(pi),math.sin(pi); ax=np.array([cp*sa,sp,cp*ca]); ri=np.array([ca,0,-sa]); up=np.array([-sp*sa,cp,-sp*ca]); t=np.array([0,.33,.33]); p=t+d*ax
    cr,sr=math.cos(ro),math.sin(ro); r2=ri*cr+up*sr; u2=up*cr-ri*sr   # ảnh: u'=u cr - v sr, v xuống
    B=lambda v:Ve((v[0],-v[2],v[1])); M=Matrix.Identity(4)
    for i_,v in enumerate((B(r2),B(u2),B(ax),B(p))):
        for j in range(3): M[j][i_]=v[j]
    co.matrix_world=M; cam.sensor_fit='HORIZONTAL'; cam.angle=2*math.atan(W/2/f); cam.shift_x=-(cx-W/2)/W; cam.shift_y=(cy-H/2)/W; sc.render.resolution_x,sc.render.resolution_y=W*K,H*K
    obs,tt=nap(m,sc,ML); sc.render.filepath=f'/tmp/w/khop/{m}-r{i}.png'; bpy.ops.render.render(write_still=True)
    for o in obs: bpy.data.objects.remove(o)
