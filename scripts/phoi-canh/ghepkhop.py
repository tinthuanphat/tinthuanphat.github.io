import sys,cv2,os
for m in sys.argv[1:]:
    R=[]
    for i in range(4):
        if not os.path.exists(f'/tmp/w/khop/{m}-a{i}.png') or not os.path.exists(f'/tmp/w/khop/{m}-r{i}.png'): continue
        a=cv2.imread(f'/tmp/w/khop/{m}-a{i}.png'); r=cv2.imread(f'/tmp/w/khop/{m}-r{i}.png'); a=cv2.resize(a,r.shape[1::-1],interpolation=cv2.INTER_CUBIC); q=cv2.hconcat([a,r,cv2.addWeighted(a,.5,r,.5,0)]); R.append(q)
    w=max(q.shape[1] for q in R); cv2.imwrite(f'/tmp/w/khop/{m}-ss.jpg',cv2.vconcat([cv2.copyMakeBorder(q,0,0,0,w-q.shape[1],0) for q in R]))
