# ve.py: mặt nạ vẽ tay cho ảnh chụp thật -> mn/<MÃ>-<k>. Toạ độ theo ảnh thu về rộng 1400
import cv2,numpy as np,glob,json,sys
F=sorted(glob.glob('/mnt/project-files/ttp/anh-that-2026-12-29/*.jpg'))
D={('CK32',2):(8,(705,10,1400,703),[(1010,65),(1090,47),(1150,45),(1200,50),(1258,60),(1262,90),(1265,290),(1262,310),(1248,345),(1235,400),(1228,460),(1224,522),(1180,575),(1120,630),(1060,665),(1000,682),(950,686),(905,676),(878,655),(872,635),(876,560),(882,470),(865,455),(830,425),(805,395),(797,375),(790,330),(797,305),(830,270),(900,238),(1003,222),(1005,150)])}
if __name__=='__main__':
    for (m,k),(i,(x0,y0,x1,y1),P) in D.items():
        a=cv2.imread(F[i]); a=cv2.resize(a,(1400,1400*a.shape[0]//a.shape[1])); r=np.zeros(a.shape[:2],np.uint8); cv2.fillPoly(r,[np.array(P)],255); cv2.imwrite(f'mn/{m}-{k}.png',r[y0:y1,x0:x1]); cv2.imwrite(f'mn/{m}-{k}.jpg',a[y0:y1,x0:x1])
