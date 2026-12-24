import sys; sys.path.insert(0,'/tmp/w'); import dung as D; from phong import *
ma,yaw,res,spp,out=sys.argv[1:6]; bc,lv,ut=(sys.argv[6] if len(sys.argv)>6 else 'CK30:LD01:UT15').split(':')
D.dung(ma,bc,lv,ut or None); D.canh((int(res),int(res)*3//4),int(spp),phoi=.45); D.may(*D.MAT,math.radians(float(yaw)),-.13,85); D.chup(out)
