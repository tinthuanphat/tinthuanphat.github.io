# matna.py: tách bồn cầu trắng khỏi nền tối trong ảnh phối cảnh -> mặt nạ
import cv2,numpy as np,json,sys
exec(open('/tmp/w/ss.py').read().split("S=640")[0].replace('sys.argv','[0,0,0]'))
def lay(m,k):
    a=np.array(anh(A[m][k][0]))[:,:,::-1].copy(); h,w=a.shape[:2]; s=900/w; a=cv2.resize(a,(900,round(h*s)),interpolation=3); hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); g=((hsv[...,2]>120)&(hsv[...,1]<75)).astype(np.uint8)
    g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,lb,st,_=cv2.connectedComponentsWithStats(g); st[0,4]=0
    i=max(range(1,n),key=lambda i:st[i,4]*(st[i,3]>st[i,2]*.8)); x,y,bw,bh=st[i,:4]
    x0,y0,x1,y1=max(0,x-25),max(0,y-25),min(a.shape[1],x+bw+25),min(a.shape[0],y+bh+25); gm=np.full(a.shape[:2],cv2.GC_BGD,np.uint8); gm[y0:y1,x0:x1]=cv2.GC_PR_BGD; q=(lb==i).astype(np.uint8); gm[cv2.dilate(q,np.ones((9,9)))>0]=cv2.GC_PR_FGD; gm[cv2.erode(q,np.ones((9,9)))>0]=cv2.GC_FGD
    cv2.grabCut(a,gm,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); r=((gm==1)|(gm==3)).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(r); st[0,4]=0; r=(lb==st[:,4].argmax()).astype(np.uint8); c,_=cv2.findContours(r,0,1); r[:]=0; cv2.drawContours(r,[max(c,key=cv2.contourArea)],-1,1,-1); return a,r
if __name__=='__main__':
    B="CK30 CK32 CK66 CK67 CK69 CK79 CK99 CKA300 CD48 CD44 CD70 CD07G CE01 BK990".split(); T=[]
    for m in B:
        for k in((0,1) if m!='BK990' else (0,)):
            a,r=lay(m,k); cv2.imwrite(f'mn/{m}-{k}.jpg',a); cv2.imwrite(f'mn/{m}-{k}.png',r*255); c,_=cv2.findContours(r,0,1); b=a.copy(); cv2.drawContours(b,c,-1,(0,0,255),2); y,x=np.where(r); q=b[max(0,y.min()-15):y.max()+15,max(0,x.min()-15):x.max()+15]; f=300/max(q.shape[:2]); q=cv2.resize(q,None,fx=f,fy=f); o=np.zeros((300,300,3),np.uint8); o[:q.shape[0],:q.shape[1]]=q; cv2.putText(o,m,(5,290),0,.7,(0,255,255),2); T.append(o)
    while len(T)%7: T.append(T[0]*0)
    cv2.imwrite('mn/tat.jpg',cv2.vconcat([cv2.hconcat(T[i:i+7]) for i in range(0,len(T),7)]))
