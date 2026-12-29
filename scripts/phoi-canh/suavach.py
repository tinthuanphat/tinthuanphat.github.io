# suavach.py: tô lại vạch xanh cỏ mảnh lộ ở khe ngưỡng cửa kính trong ảnh cận cảnh lavabo (chạy 1 lần sau ketcan.py)
import sys,cv2,glob,numpy as np
n=0
for f in sorted(glob.glob((sys.argv[1] if len(sys.argv)>1 else 'ra-can')+'/*/[LU]*.png')):
    a=cv2.imread(f); h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); m=cv2.inRange(h,(28,70,70),(48,255,255)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); k,lb,st,_=cv2.connectedComponentsWithStats(m); ms=np.zeros_like(m)
    for i in range(1,k):
        ys,xs=np.where(lb==i)
        if len(xs)<60: continue
        (_,(w,t),_)=cv2.minAreaRect(np.column_stack([xs,ys]).astype(np.float32))
        if max(w,t)>60 and min(w,t)<24 and max(w,t)/max(1,min(w,t))>9: ms[lb==i]=255
    if ms.any(): cv2.imwrite(f,cv2.inpaint(a,cv2.dilate(ms,np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA)); n+=1; print(f,int((ms>0).sum()))
print(n)
