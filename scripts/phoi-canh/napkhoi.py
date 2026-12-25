# napkhoi.py: đưa khối đã nặn (kd/<MÃ>.npz) vào cảnh Blender, kèm chữ hiệu xanh nhỏ trên két như ảnh app
import bpy,math,numpy as np
def nap(ma,sc,ML,bo=()):
    d=np.load('/tmp/w/kd/%s.npz'%ma,allow_pickle=False); tt=eval(str(d['tt'][0])); os=[]
    def them(P,t,m):
        me=bpy.data.meshes.new(ma); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.ravel()); me.loops.add(t.size); me.loops.foreach_set('vertex_index',t.ravel()); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start',np.arange(0,t.size,3)); me.polygons.foreach_set('use_smooth',np.ones(len(t),bool)); me.update(calc_edges=True); me.materials.append(ML[m]); o=bpy.data.objects.new('SP_'+ma,me); sc.collection.objects.link(o); os.append(o)
    for i,m in enumerate(d['vl']):
        if str(m) in bo: continue
        v=d['v%d'%i]; them(np.stack([v[:,0],-v[:,2],v[:,1]],1),d['t%d'%i],str(m))
    if tt.get('logo'):
        x,y,z,q,ng=tt['logo']; c=bpy.data.curves.new('logo','FONT'); c.body='Thienthanh'; c.size=.0125; c.align_x='CENTER'; c.shear=.18; c.offset=-.00005; o=bpy.data.objects.new('SP_'+ma+'_logo',c); sc.collection.objects.link(o); c.materials.append(ML['logo']); o.location=(x+.004,-(z+.0009),y); o.rotation_euler=(math.pi/2+ng*0,0,q); os.append(o)
        k=bpy.data.curves.new('dau','CURVE'); k.dimensions='2D'; k.fill_mode='BOTH'
        for p in([(0,.0055),(.0035,.0025),(.0035,-.002),(0,-.0045),(-.0035,-.002),(-.0035,.0025)],):
            s=k.splines.new('POLY'); s.points.add(len(p)-1); s.use_cyclic_u=True
            for a,b in zip(s.points,p): a.co=(b[0],b[1],0,1)
        k.materials.append(ML['logo']); o2=bpy.data.objects.new('SP_'+ma+'_dau',k); sc.collection.objects.link(o2); dx=-.037; o2.location=(x+.004+dx*math.cos(q),-(z+.0009)-dx*math.sin(q)*-1*-1,y+.0045); o2.rotation_euler=(math.pi/2,0,q); os.append(o2)
    return os,tt
