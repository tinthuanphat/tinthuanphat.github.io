import os as os_, os.path as duong
# ảnh sản phẩm xoay 360 độ trong phòng chụp
import sys; sys.path.insert(0,'/tmp/w')
import dung as D, phong as P; from phong import *
GOC=68
def xoay(ma,out,n=24,res=720,spp=32,chi=None):
    P.lam_sach(); P.kho.clear(); sc=bpy.context.scene; col=bpy.data.collections.new('x'); sc.collection.children.link(col); P.SC=col
    d=sanpham(ma,0,0,0,'crom'); loai=d['loai']; da=D.mat('daxam')
    if loai=='dat': hop(max(.62,d['rong']+.16),.05,d['dai']+.20,0,-.025,-.03,da,bo=.004)
    elif loai=='am':
        lo=[(math.cos(i/64*6.2832)*(d['rong']/2-.03),math.sin(i/64*6.2832)*(d['dai']/2-.03)) for i in range(64)]; w,h=.36,.29; tamhinh([(-w,-h),(w,-h),(w,h),(-w,h)],.036,0,0,0,da,lo=lo,bo=.002,huong='tren'); g=D.go('oak',1); [hop(2*w-.02,.20,.02,0,-.14,k*(h-.02),g,bo=.002) for k in(-1,1)]; [hop(.02,.20,2*h-.04,k*(w-.02),-.14,0,g) for k in(-1,1)]
    TREO=loai in('treo','tieu') or ma=='CT04'   # hàng gắn tường: đứng trước 1 mảng tường, chỉ quay qua lại GOC độ mỗi bên để khách không thấy lưng tường
    sps=[o for o in col.objects]
    if TREO:
        bpy.context.view_layer.update(); c=[o.matrix_world@Vector(b) for o in sps for b in o.bound_box]; d0,d1=min(v.z for v in c),max(v.z for v in c); day=d0 if ma in('CT04','LT04-CD') else d0-.50; r_=max(v.x for v in c)-min(v.x for v in c)
        hop(max(.80,r_+.36),d1+.50-day,.05,0,(d1+.50+day)/2,-.026,gach(0x8a847b,0x6b655d,.4,.6,.4,.7),bo=.003)
    os=[o for o in col.objects]; bpy.context.view_layer.update(); c=[o.matrix_world@Vector(b) for o in os for b in o.bound_box]; lo_=Vector([min(v[i] for v in c) for i in range(3)]); hi=Vector([max(v[i] for v in c) for i in range(3)]); tam=(lo_+hi)/2; z0=lo_.z-.0005
    if TREO: c=[o.matrix_world@Vector(b) for o in sps for b in o.bound_box]; lo_=Vector([min(v[i] for v in c) for i in range(3)]); hi=Vector([max(v[i] for v in c) for i in range(3)]); tam=(lo_+hi)/2
    tr=bpy.data.objects.new('truc',None); col.objects.link(tr); tr.location=(tam.x,tam.y,0); bpy.context.view_layer.update()
    for o in os: o.parent=tr; o.matrix_parent_inverse=tr.matrix_world.inverted()
    nen=M('nen').set(mau=hexl(int(os_.environ.get('NEN','0x74716c'),16)),nham=.30).m; vs=[];fs=[]; pr=[(-3.5,z0),(1.6,z0)]+[(1.6+1.2*math.sin(a),z0+1.2-1.2*math.cos(a)) for a in [i/12*math.pi/2 for i in range(1,13)]]+[(2.8,z0+5)]
    for y,z in pr: vs+=[(-7+tam.x,y+tam.y,z),(7+tam.x,y+tam.y,z)]
    for i in range(len(pr)-1): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('n'); me.from_pydata(vs,[],fs); me.shade_smooth(); them(me,nen,'nen')
    S=max((hi-lo_).z,Vector((hi.x-lo_.x,hi.y-lo_.y)).length); k=S/.8
    def l(x,y,z,w,h,e,k_=5200,vet=False): o=den_o(w*k,h*k,0,0,0,(0,0,-1),e*k*k,k_); o.location=tam+Vector((x*k,y*k,z*k)); o.rotation_euler=(tam-o.location).to_track_quat('-Z','Y').to_euler(); o.visible_glossy=True; o.visible_diffuse=not vet
    l(-1.55,-.55,1.05,.45,1.5,40,5000); l(1.7,-.35,.75,.28,1.5,9,5600); l(-.1,.75,1.75,1.5,.45,30,5000)
    l(-1.15,-1.05,.55,.14,1.5,95,5400,True); l(1.25,-.95,.45,.12,1.4,75,5600,True); l(.1,-.6,1.55,1.1,.16,75,5200,True)  # vệt sáng dài trên men, không làm cháy nền
    if os_.environ.get('TAM','1')=='1':   # 2 tấm chắn sẫm chỉ hiện trong phản chiếu: viền men tối dần như ảnh chụp thật, khối nổi rõ
        td=M('tamden').set(mau=(.035,.033,.03),nham=.9).m
        for x,y,z,w_,h_ in((-1.9,.75,.35,1.5,2.4),(1.9,.75,.35,1.5,2.4),(0,-2.6,-.15,3.2,.55)):
            me=bpy.data.meshes.new('td'); me.from_pydata([(-w_*k/2,-h_*k/2,0),(w_*k/2,-h_*k/2,0),(w_*k/2,h_*k/2,0),(-w_*k/2,h_*k/2,0)],[],[(0,1,2,3)]); them(me,td,'tamden'); o=[q for q in col.objects if q.data==me][0]; o.location=tam+Vector((x*k,y*k,z*k)); o.rotation_euler=(tam-o.location).to_track_quat('-Z','Y').to_euler(); o.visible_camera=o.visible_diffuse=o.visible_shadow=False
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(1,.98,.95,1); b.inputs[1].default_value=.22
    if not w.node_tree.links: w.node_tree.links.new(b.outputs[0],(w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld')).inputs[0])
    D.canh((res,res),spp,phoi=0.66); sc.cycles.denoising_prefilter="FAST"; sc.cycles.adaptive_threshold=.05; sc.view_settings.use_white_balance=False; sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=2; R=S*2.1; cc=bpy.data.cameras.new('c'); cc.angle=math.radians(28); o=bpy.data.objects.new('c',cc); sc.collection.objects.link(o); e=math.radians(24 if loai in('dat','am') else 30 if ma in('UT01','CT04') else 15); o.location=tam+Vector((0,-R*math.cos(e),R*math.sin(e))); o.rotation_euler=(tam-o.location).to_track_quat('-Z','Y').to_euler(); sc.camera=o
    goc=lambda i: math.radians(-GOC+i*2*GOC/(n-1)) if TREO else math.radians(30)+i/n*2*math.pi
    if loai not in('dat','am'):   # bồn cầu: lùi máy vừa đủ để xoay góc nào cũng không bị cắt mép
        import numpy as np; dg=bpy.context.evaluated_depsgraph_get(); V=[]   # dùng đúng từng đỉnh khối, vì hộp bao rộng hơn sản phẩm nhiều
        for v in (sps if TREO else os):
            if v.type!='MESH': continue
            me_=v.evaluated_get(dg).to_mesh(); a=np.empty(len(me_.vertices)*3,np.float32); me_.vertices.foreach_get('co',a); V.append((np.c_[a.reshape(-1,3),np.ones(len(a)//3)]@np.array(v.matrix_world).T)[:,:3]-np.array(tam))
        V=np.concatenate(V); t=math.tan(math.radians(14))*(.86 if TREO else .985); R=0
        for i in range(n):
            q=goc(i); x=V[:,0]*math.cos(q)-V[:,1]*math.sin(q); y=V[:,0]*math.sin(q)+V[:,1]*math.cos(q); z=V[:,2]; R=max(R,float((-y*math.cos(e)+z*math.sin(e)+np.maximum(abs(x),abs(y*math.sin(e)+z*math.cos(e)))/t).max()))
        o.location=tam+Vector((0,-R*math.cos(e),R*math.sin(e))); print('xa',round(R/S,2))
    sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=95
    for i in range(n):
        if chi is not None and i not in chi: continue
        if duong.exists(out%i): continue  # chạy lại thì làm tiếp từ góc còn thiếu
        tr.rotation_euler=(0,0,goc(i)); D.chup(out%i)
if __name__=='__main__':
    import time; t=time.time(); xoay(sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else None); print('xong',time.time()-t)
