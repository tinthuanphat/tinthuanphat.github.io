# anhgui.py <web>: ảnh xem trước 1200x630 (JPEG) cho link gửi khách, cắt từ ảnh cận cảnh. Zalo, Facebook không đọc chắc WebP nên phải là JPEG.
import sys,os
from PIL import Image,ImageDraw,ImageFont
W=sys.argv[1]; F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=next((f for f in ['/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',F] if os.path.exists(f)))
TEN={"da-xam":"Đá Xám Hiện Đại","toi-gian":"Hiện Đại Tối Giản","sang-trong":"Sang Trọng","thien-nhien":"Gần Gũi Thiên Nhiên","bac-au":"Bắc Âu","dong-duong":"Đông Dương","japandi":"Japandi","cong-nghiep":"Công Nghiệp","resort":"Resort"}
os.makedirs(W+'/img/360',exist_ok=True); logo=Image.open(W+'/app/icon-192.png').convert('RGBA').resize((76,76),Image.LANCZOS); n=0
for p,ten in TEN.items():
    c=W+'/img/phoi-canh/'+p+'/can'
    for f in sorted(os.listdir(c)) if os.path.isdir(c) else []:
        m=f[:-5]; ra=W+'/img/360/%s-%s.jpg'%(p,m)
        if (os.path.exists(ra) and os.path.getmtime(ra)>=os.path.getmtime(c+'/'+f)): continue
        a=Image.open(c+'/'+f).convert('RGB').resize((788,630),Image.LANCZOS); o=Image.new('RGB',(1200,630),(6,48,95)); o.paste(a,(412,0)); d=ImageDraw.Draw(o); chu=lambda y,t,co,mau:d.text((40,y),t,font=ImageFont.truetype(F,co),fill=mau)
        o.paste(logo,(40,44),logo); chu(150,'TÍN THUẬN PHÁT',27,'white'); chu(186,'Chuyên Kinh Doanh TBVS',20,(207,224,245)); chu(276,'Lavabo' if m[0]=='L' else 'Bồn tiểu' if m[0]=='U' else 'Bồn cầu',30,(207,224,245)); chu(312,m,84 if len(m)<6 else 66,'white')
        t='Phòng tắm '+ten; chu(420,t,24 if len(t)<24 else 21,(207,224,245)); d.rounded_rectangle((40,508,290,574),33,fill=(255,211,77)); d.text((165,541),'Xem 360°',font=ImageFont.truetype(F,33),fill=(59,42,0),anchor='mm'); o.save(ra,quality=84,progressive=True); n+=1
print(n,'ảnh xem trước')
