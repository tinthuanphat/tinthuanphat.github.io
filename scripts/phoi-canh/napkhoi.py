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
        # tem hiệu thật (thuyền buồm + chữ Thienthanh) lấy từ ảnh chụp sản phẩm, dán sát mặt sứ
        x,y,z,q,ng=tt['logo']; w=.050; h=w*360/1400; ml=bpy.data.materials.get('tem_tt')
        if not ml:
            ml=bpy.data.materials.new('tem_tt'); ml.use_nodes=True; b=ml.node_tree.nodes['Principled BSDF']; t=ml.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load('/tmp/w/logo-tt.png'); t.extension='CLIP'; ml.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color']); ml.node_tree.links.new(t.outputs['Alpha'],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.12
        from mathutils.bvhtree import BVHTree   # dán tem ôm theo mặt cong của két: bắn tia từ phía trước vào từng điểm
        F=[]; V=[]; n=0
        for i_,m in enumerate(d['vl']):
            if str(m)!='su': continue
            v=d['v%d'%i_]; t=d['t%d'%i_]; c=v[t[:,0]]; k=(abs(c[:,0]-x)<.05)&(abs(c[:,1]-y)<.03)&(c[:,2]>z-.05); t=t[k]; u,iv=np.unique(t,return_inverse=True); V+=v[u].tolist(); F+=(iv.reshape(-1,3)+n).tolist(); n+=len(u)
        bv=BVHTree.FromPolygons(V,F); nx,ny=24,6; P=[]; UV=[]
        for b_ in range(ny+1):
            for a_ in range(nx+1):
                X=x-.006+(a_/nx-.5)*w; Y=y+(b_/ny-.5)*h; h_=bv.ray_cast((X,Y,z+.3),(0,0,-1)); Z=h_[0].z if h_[0] else z; P.append((X,-(Z+.00045),Y)); UV.append((a_/nx,b_/ny))
        fc=[(r*(nx+1)+c,r*(nx+1)+c+1,(r+1)*(nx+1)+c+1,(r+1)*(nx+1)+c) for r in range(ny) for c in range(nx)]
        me=bpy.data.meshes.new('tem'); me.from_pydata(P,[],fc); uv=me.uv_layers.new(); me.shade_smooth()
        for q_,l_ in enumerate(me.loops): uv.data[q_].uv=UV[l_.vertex_index]
        me.materials.append(ml); o=bpy.data.objects.new('SP_'+ma+'_tem',me); sc.collection.objects.link(o); o.visible_shadow=False; os.append(o)
    return os,tt
