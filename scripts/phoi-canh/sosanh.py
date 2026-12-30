import cv2,sys
R=[]
for a in sys.argv[2:]:
    m,i=a.split(':'); P=cv2.imread(f'khop/{m}-a0.png'); P=cv2.imread(f'khop/{m}-a.png') if P is None else P; P=cv2.resize(P,(int(P.shape[1]*560/P.shape[0]),560)); R.append(cv2.hconcat([P,cv2.resize(cv2.imread(f'ra-xoay3/{m}/{int(i):02d}.jpg'),(560,560),interpolation=3)]))
w=max(r.shape[1] for r in R); R=[cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],0) for r in R]
if len(R)%2: R.append(R[0]*0)
cv2.imwrite(sys.argv[1],cv2.vconcat([cv2.hconcat(R[i:i+2]) for i in range(0,len(R),2)]))
