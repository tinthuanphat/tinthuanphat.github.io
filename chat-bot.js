/* Bé TTP – trợ lý trò chuyện, dùng chung cho catalogue, trang sản phẩm và app.
   Bé trả lời theo dữ liệu có sẵn trong san-pham.js (sản phẩm, giá lẻ, tư vấn, chính sách) và tình trạng hàng từ Google Sheets.
   Không dùng AI trả phí. Câu nào bé không biết thì chuyển khách sang Zalo / để lại số.
   Bé luôn báo GIÁ LẺ, kể cả khi đang đăng nhập đại lý.
   Muốn thêm câu trả lời: thêm 1 dòng vào HOI_DAP ở dưới. */
(function(){
"use strict";
var GOC=(document.currentScript&&document.currentScript.src||"").replace(/chat-bot\.js.*$/,"");
var TEN="Bé TTP", KHOA="ttp-chat", CH=window.CAU_HINH||{}, CHG=window.CUA_HANG||{};
var HL=window.HOTLINE||"0788 696 819", ZL=String(window.ZALO||HL).replace(/\D/g,"");
var TRONG_APP=!!window.TTP_DU_LIEU;

/* ---------- Tiện ích ---------- */
function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function tien(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".")+" đ"; }
function chuan(s){ return String(s||"").toLowerCase().replace(/²/g,"2").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/\s+/g," ").trim(); }
function so(x){ return parseFloat(String(x).replace(",",".")); }
function dai(p){ var m=String(p.kt||"").match(/(\d{3,4})\s*×/); return m?+m[1]:0; }

/* ---------- Dữ liệu sản phẩm ---------- */
var tinhWeb=null, dangTai=null;     // {MÃ: "con"|"it"|"het"} lấy từ Google Sheets khi chạy trên web
function dsSp(){
  if(TRONG_APP) return window.TTP_DU_LIEU();
  return (window.SAN_PHAM||[]).filter(function(p){ return !(tinhWeb&&tinhWeb.__an&&tinhWeb.__an[p.ma]); }).map(function(p){
    return {ma:p.ma,ten:p.ten,nhom:p.nhom,gia:p.gia,giaPhu:p.giaPhu||"",mota:p.mota||"",kt:p.kt||"",anh:p.anh&&p.anh[0]?p.anh[0][0]:"",vienM2:p.vienM2||0,moi:!!p.moi,tinh:tinhWeb?tinhWeb[p.ma]||null:null}; });
}
function timMa(ma){ return dsSp().filter(function(p){return p.ma===ma;})[0]; }
function tenNhom(m){ return ((window.NHOM||[]).filter(function(n){return n.ma===m;})[0]||{}).ten||""; }
function goi(dl){
  if(!CH.API_URL) return Promise.reject(new Error("chưa nối máy chủ"));
  return fetch(CH.API_URL,{method:"POST",body:JSON.stringify(dl)}).then(function(r){return r.json();}).then(function(j){ if(j.loi) throw new Error(j.loi); return j; });
}
/* App đã có sẵn tình trạng hàng; web thì hỏi Google Sheets 1 lần khi khách mở chat (không kèm đăng nhập) */
function taiTon(){
  if(TRONG_APP||tinhWeb) return Promise.resolve();
  if(!dangTai) dangTai=goi({a:"sp"}).then(function(j){
    var t={__an:{}}; (j.sp||[]).forEach(function(r){ if(r.tinh) t[r.ma]=r.tinh; if(r.an===true) t.__an[r.ma]=1; }); tinhWeb=t;
  }).catch(function(){ dangTai=null; });
  return Promise.race([dangTai,new Promise(function(r){setTimeout(r,6000);})]);
}

/* ---------- Hiểu câu hỏi ---------- */
var LOAI=[
  {re:/\b(1|mot) khoi\b|lien khoi/, nhom:["1K"], ten:"bồn cầu 1 khối"},
  {re:/\b(2|hai) khoi\b/, nhom:["2K"], ten:"bồn cầu 2 khối"},
  {re:/\bxom\b|ket treo/, nhom:["XOM"], ten:"bồn cầu xổm"},
  {re:/tieu nam|bon tieu|\bbe tieu/, nhom:["TIEU"], ten:"bồn tiểu nam"},
  {re:/bon cau|bet\b|toilet|xi bet|bon ve sinh/, nhom:["1K","2K"], ten:"bồn cầu"},
  {re:/lavabo|lababo|la va bo|chau rua|bon rua/, nhom:["LVB"], ten:"lavabo"},
  {re:/bong gio|thong gio/, nhom:["BONG"], ten:"gạch bông gió"},
  {re:/gach kinh|kinh (lay )?sang|gach (lay )?sang|kim cuong|bot bien|soc dua/, nhom:["GKS"], ten:"gạch kính sáng"},
  {re:/\bgach\b/, nhom:["BONG","GKS"], ten:"gạch trang trí"},
  {re:/thanh ly|\bsale\b|giam gia|xa hang/, nhom:["SALE"], ten:"hàng sale – thanh lý"}
];
function timLoai(t){ for(var i=0;i<LOAI.length;i++) if(LOAI[i].re.test(t)) return LOAI[i]; return null; }
/* Tìm mã trong câu: "ck 30", "CK30", "lt04-cd"… Ưu tiên mã dài (LT04-CD trước LT04) */
function timCacMa(t){
  var con=" "+t+" ", ra=[];
  dsSp().slice().sort(function(a,b){return b.ma.length-a.ma.length;}).forEach(function(p){
    var mau=(p.ma.toLowerCase().match(/[a-z]+|\d+/g)||[]).join("[\\s-]*");
    var re=new RegExp("([^a-z0-9])"+mau+"(?![a-z0-9])"), m=con.match(re);
    if(m){ ra.push({p:p,o:m.index}); con=con.replace(re,"$1"+Array(m[0].length).join("·")); }
  });
  if(!ra.length) dsSp().forEach(function(p){   // tên mẫu bồn cầu: Vega, Galaxy…
    var n=chuan(p.ten); if(/^(1K|2K)$/.test(p.nhom)&&n.length>2&&new RegExp("(^|[^a-z0-9])"+n+"(?![a-z0-9])").test(t)) ra.push({p:p,o:t.indexOf(n)}); });
  return ra.sort(function(a,b){return a.o-b.o;}).map(function(x){return x.p;});
}
/* Khoảng giá: "dưới 3 triệu", "2tr5", "từ 3 đến 5 triệu", "tầm 4 triệu", "3.000.000" */
function timGia(t){
  var DV="(trieu|tr|cu|nghin|ngan|k)", c=t.replace(/(\d{1,3})((?:[.,]\d{3})+)(?!\d)/g,function(_,a,b){return a+b.replace(/[.,]/g,"");});
  function nhan(dv){ return /^(trieu|tr|cu)$/.test(dv)?1e6:1e3; }
  function tri(n,dv,le){ var v=so(n)*nhan(dv); if(le) v+=(+le)*nhan(dv)/10; return v; }
  var m=c.match(new RegExp("(\\d+(?:[.,]\\d+)?) ?"+DV+"? ?(?:-|–|den|toi) ?(\\d+(?:[.,]\\d+)?) ?"+DV+"(?: ?(\\d))?(?![a-z0-9])"));
  if(m) return {tu:tri(m[1],m[2]||m[4]), den:tri(m[3],m[4],m[5])};
  m=c.match(new RegExp("(\\d+(?:[.,]\\d+)?) ?"+DV+"(?: ?(\\d)(?!\\d))?(?![a-z0-9])")); var v=m?tri(m[1],m[2],m[3]):null;
  if(v==null){ m=c.match(/(?:^|\D)(\d{5,8})(?!\d)/); if(m&&!/^0/.test(m[1])) v=+m[1]; }
  if(!v) return null;
  if(/duoi|toi da|khong qua|re hon|nho hon|thap hon|<|tro xuong/.test(c)) return {tu:0,den:v};
  if(/tren|cao hon|lon hon|>|tro len|\btu \d|hon \d/.test(c)) return {tu:v,den:Infinity};
  return {tu:v*.8,den:v*1.2,gan:v};
}
function chuGia(g){ return g.gan?"khoảng "+tien(g.gan):g.den===Infinity?"từ "+tien(g.tu):g.tu?"từ "+tien(g.tu)+" đến "+tien(g.den):"dưới "+tien(g.den); }
function timM2(t){
  var m=t.match(/(\d+(?:[.,]\d+)?) ?m? ?[x×*] ?(\d+(?:[.,]\d+)?) ?(m\b|met)/); if(m) return so(m[1])*so(m[2]);
  m=t.match(/(\d+(?:[.,]\d+)?) ?(m2|met vuong|mv)\b/); return m?so(m[1]):0;
}

/* ---------- Khung trả lời ---------- */
function nut(chu,h,kieu){ return '<button type="button" class="cb-n'+(kieu?" "+kieu:"")+'" data-h="'+esc(h)+'">'+esc(chu)+'</button>'; }
function hangNut(ds){ return '<div class="cb-nut">'+ds.join("")+'</div>'; }
function nutZalo(noiDung){ return '<a class="cb-n zl" target="_blank" rel="noopener" href="https://zalo.me/'+ZL+'" data-chep="'+esc(noiDung||"")+'">Nhắn Zalo</a>'; }
function nutGoi(){ return '<a class="cb-n" href="tel:'+ZL+'">Gọi '+esc(HL)+'</a>'; }
function lienHe(nd){ return hangNut([nutZalo(nd),nutGoi(),nut("Để lại số, shop gọi lại","so:")]); }
function chuTon(p){ return p.tinh==="con"?"Còn hàng":p.tinh==="it"?"Sắp hết":p.tinh==="het"?"Hết hàng":""; }
function the(p){
  var t=chuTon(p);
  return '<div class="cb-the"><img loading="lazy" alt="'+esc(p.ma)+'" src="'+GOC+'img/nho/'+esc(p.anh)+'.webp" data-anh="'+esc(p.anh)+'"><div><b>'+esc(p.ma)+'</b> '+esc(p.ten)+
    '<div class="cb-gia">'+(p.gia?tien(p.gia)+(p.vienM2?' <small>/viên</small>':''):"Giá: Liên hệ")+(t?' <span class="cb-ton '+p.tinh+'">'+t+'</span>':'')+'</div>'+
    '<div class="cb-the-nut">'+nut("Xem","xem:"+p.ma)+(p.tinh==="het"?"":nut("Đặt mua","mua:"+p.ma,"dam"))+'</div></div></div>';
}
function dsThe(ds,them){   // hiện 4 mẫu, còn lại bấm xem thêm
  return ds.slice(0,4).map(the).join("")+(ds.length>4?hangNut([nut("Xem thêm "+(ds.length-4)+" mẫu","them:"+ds.slice(4).map(function(p){return p.ma;}).join(","))].concat(them||[])):(them&&them.length?hangNut(them):""));
}
function p_(s){ return "<p>"+s+"</p>"; }

/* ---------- Câu hỏi thường gặp: [mẫu câu (không dấu), hàm trả lời] ---------- */
function chinhSach(ten,them){
  var c=(window.CHINH_SACH||[]).filter(function(x){return x.ten===ten;})[0], co=c&&c.nd&&!/đang cập nhật/i.test(c.nd);
  return p_(them||(co?esc(c.nd):"Phần này shop đang cập nhật trên web."))+(them&&co?p_(esc(c.nd)):"")+(co?"":p_("Anh/chị nhắn shop để được báo chính xác nhé."))+lienHe("Cho mình hỏi về "+ten.toLowerCase());
}
function baiTuVan(i){ var t=(window.TU_VAN||[])[i]; return t?"<p><b>"+esc(t.tieuDe)+"</b></p>"+t.doan.map(function(d){return p_(esc(d));}).join(""):p_("Phần này shop đang cập nhật."); }
var HOI_DAP=[
  [/bao hanh/, function(){ return chinhSach("Bảo hành","Hàng chính hãng: phần sứ bảo hành 10 năm, phụ kiện 2 năm ạ."); }],
  [/doi tra|tra hang|doi hang|hoan tien/, function(){ return chinhSach("Đổi trả"); }],
  [/\bship\b|giao hang|giao tan noi|van chuyen|phi giao|giao toi|giao ve|giao den|co giao/, function(){ return chinhSach("Giao hàng","Shop giao tận nơi trong tỉnh Đồng Tháp. Phí và ngày giao shop báo khi xác nhận đơn ạ."); }],
  [/thanh toan|chuyen khoan|tra gop|tien mat|dat coc|\bcod\b/, function(){ return chinhSach("Thanh toán"); }],
  [/hoa don|\bvat\b|xuat hd/, function(){ return p_("Shop có xuất hóa đơn VAT theo yêu cầu ạ.")+lienHe("Mình cần xuất hóa đơn VAT"); }],
  [/lap dat|\btho\b|sua chua|ro ri|\bnghet\b|thay phu kien|bao tri/, function(){ return p_("Shop có nhận lắp đặt thiết bị vệ sinh, sửa rò rỉ, nghẹt và thay phụ kiện. Khảo sát và báo giá miễn phí ạ.")+lienHe("Mình cần lắp đặt / sửa chữa"); }],
  [/\bapp\b|ung dung/, function(){ return p_(TRONG_APP?"Anh/chị đang dùng app rồi ạ. Bấm nút dưới để đưa biểu tượng ra màn hình.":"App đặt hàng dùng miễn phí, khách lẻ không cần đăng nhập.")+hangNut([nut(TRONG_APP?"Cài ra màn hình":"Mở app","mo:app/?cai=1","dam")]); }],
  [/dia chi|o dau|cho nao|chi duong|ban do|cua hang nam|toi shop/, function(){ return p_("Cửa hàng ở <b>"+esc(CHG.diaChi||"")+"</b> ạ.")+hangNut(['<a class="cb-n dam" target="_blank" rel="noopener" href="'+esc(CHG.banDo||"#")+'">Chỉ đường</a>',nutGoi()]); }],
  [/may gio|mo cua|dong cua|gio lam|chu nhat/, function(){ return p_("Giờ mở cửa bé chưa có thông tin chắc chắn. Anh/chị gọi trước khi ghé để shop đón mình nhé.")+hangNut([nutGoi(),nutZalo("Hôm nay shop mở cửa tới mấy giờ ạ?")]); }],
  [/gia (dai ly|si)|dai ly|mua si|ban si|cong trinh|so luong lon|chiet khau/, function(){ return p_("Giá đại lý và giá công trình shop báo riêng theo số lượng. Anh/chị cho shop biết mẫu và số lượng nhé.")+lienHe("Mình cần báo giá đại lý / công trình"); }],
  [/bang gia|bao gia|file pdf/, function(){ return p_("Bảng giá lẻ đầy đủ các mẫu ở đây ạ. Muốn có báo giá riêng thì anh/chị để lại số.")+hangNut([nut("Mở bảng giá","mo:bang-gia.html","dam"),nut("Để lại số, shop gọi lại","so:")]); }],
  [/don (hang )?cua (toi|minh|em|anh|chi)|kiem tra don|tra don|theo doi don/, function(){ return p_("Đơn đã đặt nằm ở mục Đơn hàng trong app, trên máy anh/chị đã dùng để đặt.")+hangNut([nut("Xem đơn hàng","don:","dam"),nutZalo("Cho mình hỏi tình trạng đơn hàng")]); }],
  [/dat hang|dat mua|mua hang|cach mua|len don|gio hang/, function(){ return datHang(); }],
  [/trung bay|xem truc tiep|xem mau that|showroom|xem tan mat/, function(){ var ds=(window.CO_MAU||[]).map(timMa).filter(Boolean);
    return p_("Các mẫu này có trưng bày tại cửa hàng, "+esc(CHG.diaChi||"")+":")+dsThe(ds); }],
  [/ban la ai|em la ai|be la ai|ten gi|gioi thieu|cong ty|uy tin|ma so thue|\bmst\b/, function(){ var g=window.GIOI_THIEU||{};
    return p_("Em là <b>"+TEN+"</b>, trợ lý tự động của Tín Thuận Phát.")+p_(esc(g.mo||""))+hangNut([nut("Xem giới thiệu","mo:gioi-thieu.html")]); }],
  [/tin tuc|khuyen mai|uu dai/, function(){ var t=(window.TIN_TUC||[]).filter(function(x){return /khuy/i.test(x.loai);})[0], p=t&&t.ma&&timMa(t.ma);
    return p_(t?"Khuyến mãi đang đăng trên web: <b>"+esc(t.tieuDe)+"</b>.":"Hiện web chưa đăng khuyến mãi nào ạ.")+(p?the(p):"")+hangNut([nutZalo("Shop đang có khuyến mãi gì ạ?")]); }],
  [/so dien thoai|\bsdt\b|hotline|\bzalo\b|lien he|gap nhan vien|gap nguoi|nhan vien|tu van vien|goi lai/, function(){ return tuVan(); }],
  [/\bvoi\b|sen tam|voi sen|voi xit|\bguong\b|bon tam|may nuoc nong|gach op|gach lat|gach nen|ngoi\b|xi mang|son nuoc/, function(){ var l=timLoai(chuan(cauVuaHoi)), lvb=l&&l.nhom[0]==="LVB";
    return p_(lvb?"Giá lavabo trên catalogue chưa gồm vòi nước và mặt đá ạ. Vòi thì anh/chị nhắn shop báo giá thêm nhé.":l?"Phụ kiện kèm theo bé chưa có thông tin chắc chắn. Anh/chị nhắn shop để hỏi cho đúng nhé.":"Món này chưa có trên catalogue. Anh/chị nhắn shop để hỏi hàng và giá nhé.")+lienHe(cauVuaHoi); }]
];

/* ---------- 5 việc chính (theo hình bé) ---------- */
var VIEC=[
  ["tim","Tra cứu sản phẩm",'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'],
  ["cat","Xem Catalogue",'<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>'],
  ["dat","Đặt hàng",'<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.5 12h11.5l2-8H6"/>'],
  ["ton","Kiểm tra tồn kho",'<path d="m12 2.5 4 2.2v4.6l-4 2.2-4-2.2V4.7zM7 11.5l4 2.2v4.6l-4 2.2-4-2.2v-4.6zM17 11.5l4 2.2v4.6l-4 2.2-4-2.2v-4.6z"/>'],
  ["tuvan","Hỗ trợ tư vấn",'<path d="M4 14v-2a8 8 0 0 1 16 0v2M20 17c0 2.5-2.5 4-6 4"/><rect x="2.5" y="13" width="4" height="6" rx="1.5"/><rect x="17.5" y="13" width="4" height="6" rx="1.5"/>']
];
function viecNut(){ return '<div class="cb-viec">'+VIEC.map(function(v){return '<button type="button" data-h="viec:'+v[0]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+v[2]+'</svg>'+v[1]+'</button>';}).join("")+'</div>'; }
function chonNhom(){ return hangNut((window.NHOM||[]).map(function(n){return nut(n.ten,"nhom:"+n.ma);})); }
function datHang(){ return p_("Đặt hàng 3 bước: chọn mẫu, thêm vào giỏ, điền tên và số điện thoại rồi bấm <b>Đặt hàng và gửi Zalo</b>. Shop gọi lại xác nhận giá và phí giao.")+
  hangNut([nut(TRONG_APP?"Chọn sản phẩm":"Mở app đặt hàng","sp:","dam"),nut("Xem giỏ hàng","gio:"),nutZalo("Mình muốn đặt hàng")]); }
function tuVan(){ return p_("Anh/chị muốn tư vấn cách nào ạ? Zalo / Hotline: <b>"+esc(HL)+"</b>")+lienHe("Mình cần tư vấn chọn hàng")+
  hangNut((window.TU_VAN||[]).map(function(t,i){return nut(t.tieuDe,"bai:"+i);})); }

/* ---------- Bộ não: nhận câu, trả về HTML ---------- */
var nho=null, cho="", cauVuaHoi="";    // nho = mã vừa nói tới; cho = "ton" khi bé đang đợi mã để tra tồn
function traTon(ds){
  if(!ds.some(function(p){return p.tinh;})) return p_((ds.length===1?"Mẫu <b>"+esc(ds[0].ma)+"</b>":"Các mẫu này")+" chưa có số tồn cập nhật trên hệ thống. Anh/chị nhắn shop kiểm kho giúp nhé.")+ds.slice(0,4).map(the).join("")+lienHe("Mẫu "+ds.slice(0,4).map(function(p){return p.ma;}).join(", ")+" còn hàng không ạ?");
  var thieu=ds.filter(function(p){return !p.tinh;});
  return p_(ds.length===1?"Mẫu <b>"+esc(ds[0].ma)+"</b>: <b>"+chuTon(ds[0]).toLowerCase()+"</b> ạ.":"Tình trạng hàng hiện tại"+(thieu.length?" (mẫu không ghi nhãn là chưa cập nhật)":"")+":")+dsThe(ds)+
    (ds[0].tinh==="con"&&ds.length===1?"":hangNut([nutZalo("Mẫu "+ds.slice(0,4).map(function(p){return p.ma;}).join(", ")+" còn hàng không ạ?")]));
}
function traM2(m2,ds,loai){
  var p=ds[0]; if(!p) return "";
  var n=Math.ceil(m2*p.vienM2*1.05), cung=ds.every(function(x){return x.gia===p.gia;});
  return p_(esc(String(m2).replace(".",","))+" m² "+(ds.length===1?"mẫu <b>"+esc(p.ma)+"</b>":esc(loai||"gạch"))+" cần khoảng <b>"+n+" viên</b> (đã cộng 5% hao hụt)"+(p.gia&&cung?", tạm tính <b>"+tien(n*p.gia)+"</b>":"")+".")+
    p_("Giá chưa gồm vận chuyển.")+dsThe(ds);
}
function traMau(p){
  nho=p.ma;
  return the(p)+p_(esc(p.mota))+(p.kt?p_("Kích thước: "+esc(p.kt)):"")+(p.giaPhu&&!p.vienM2?p_(esc(p.giaPhu)):"")+
    ((window.CO_MAU||[]).indexOf(p.ma)>=0?p_("Có mẫu trưng bày tại cửa hàng."):"")+
    hangNut([nut("Còn hàng không?","ton:"+p.ma)].concat(p.vienM2?[nut("Tính cho 10 m²","m2:"+p.ma)]:[],[nutZalo("Cho mình hỏi mẫu "+p.ma+" "+p.ten)]));
}
function traLoi(cau){
  var t=chuan(cau), ma=timCacMa(t), hoiTon=/con hang|het hang|ton kho|co san|san hang|con khong|con ko|\bcon k\b|con hong/.test(t), m2=timM2(t), loai=timLoai(t), gia=timGia(t.replace(/\d+(?:[.,]\d+)? ?(m2|met vuong|mv)\b/g," "));
  cauVuaHoi=cau.slice(0,200);
  var doiTon=cho==="ton"; cho="";
  // Khách gõ số điện thoại
  var sdt=cau.replace(/[ .-]/g,"").match(/(?:\+?84|0)\d{9}(?!\d)/);
  if(sdt) return formSo(sdt[0]);
  if(/^(xin )?(chao|hello|hi|alo|helo|hey)\b/.test(t)&&t.length<22) return p_("Dạ chào anh/chị! Bé giúp gì được ạ?")+viecNut();
  if(/cam on|thank|\btks\b/.test(t)&&t.length<40) return p_("Dạ không có gì ạ. Cần gì anh/chị cứ nhắn bé nhé!");
  // Hỏi kèm mã sản phẩm
  if(ma.length){
    nho=ma[0].ma;
    if(m2&&ma[0].vienM2) return traM2(m2,[ma[0]]);
    if(hoiTon||doiTon) return traTon(ma);
    for(var i=0;i<4;i++) if(HOI_DAP[i][0].test(t)) return HOI_DAP[i][1]();
    if(ma.length>1) return p_("Đây là "+ma.length+" mẫu anh/chị hỏi:")+dsThe(ma,window.themSoSanh&&ma.length<4?[nut("So sánh các mẫu","ss:"+ma.map(function(p){return p.ma;}).join(","))]:[]);
    return traMau(ma[0]);
  }
  var maLa=t.match(/\b(ck|cka|cd|ce|ct|ld|lb|lt|lv|ut|bm|bk|gks)[ -]?\d{2,3}[a-z]?\b/);
  if(maLa) return p_("Bé không thấy mã <b>"+esc(maLa[0].toUpperCase())+"</b> trên catalogue. Anh/chị xem lại mã hoặc hỏi shop giúp bé nhé.")+chonNhom()+lienHe("Shop có mẫu "+maLa[0].toUpperCase()+" không ạ?");
  // So sánh, tư vấn chọn hàng
  if(/\b(1|mot) khoi\b/.test(t)&&/\b(2|hai) khoi\b/.test(t)) return baiTuVan(0)+hangNut([nut("Xem 1 khối","nhom:1K"),nut("Xem 2 khối","nhom:2K")]);
  if(/dat ban/.test(t)&&/treo/.test(t)) return baiTuVan(2)+hangNut([nut("Xem lavabo","nhom:LVB")]);
  var gach=loai&&/^(BONG|GKS)$/.test(loai.nhom[0]);
  if(m2&&(gach||!loai)){
    if(!loai&&nho&&(timMa(nho)||{}).vienM2) return traM2(m2,[timMa(nho)]);
    if(!loai||loai.nhom.length>1) return traM2(m2,nhomSp(["BONG"]),"gạch bông gió")+traM2(m2,nhomSp(["GKS"]),"gạch kính sáng");
    return traM2(m2,nhomSp(loai.nhom),loai.ten);
  }
  if(gach&&/cach tinh|tinh so|bao nhieu vien|may vien/.test(t)) return baiTuVan(1)+p_("Anh/chị nhắn số m², ví dụ <b>10 m2 bông gió</b>, bé tính giúp ạ.");
  // Câu hỏi thường gặp (trừ khi khách đang hỏi loại hàng kèm mức giá)
  if(!gia) for(var k=0;k<HOI_DAP.length;k++) if(HOI_DAP[k][0].test(t)) return HOI_DAP[k][1]();
  if(/combo|tron bo|ca bo/.test(t)) return traCombo();
  // Hỏi tiếp về mẫu vừa xem
  var cu=nho&&timMa(nho);
  if(cu&&!loai&&!gia){
    if(hoiTon) return traTon([cu]);
    if(/bao nhieu|gia sao|gia the nao|may tien|kich thuoc|kich co|size|mau nay|cai nay|cai do|mau do/.test(t)) return traMau(cu);
  }
  // Tìm theo loại, giá, đặc điểm
  var re=/re nhat|re thoi|gia re|tiet kiem|thap nhat|binh dan/.test(t), dat=/dat nhat|cao cap|sang trong|xin nhat|cao nhat/.test(t), chay=/ban chay|nhieu nguoi mua|pho bien/.test(t), moi=/hang moi|moi ve|mau moi/.test(t);
  if(loai||gia||re||dat||chay||moi){
    var ds=loai?nhomSp(loai.nhom):dsSp(), ten=loai?loai.ten:"mẫu", dk=[];
    if(loai&&loai.nhom[0]==="LVB"){ var kl=/dat ban|dat tren ban/.test(t)?["lvb-dat","đặt bàn"]:/am ban/.test(t)?["lvb-am","âm bàn"]:/treo/.test(t)?["lvb-treo","treo tường"]:null; if(kl){ ds=ds.filter(kieu(kl[0])); ten+=" "+kl[1]; } }
    if(loai&&/^[12]K$/.test(loai.nhom[0])){
      if(/tre em|mam non|mau giao|cho be/.test(t)){ ds=ds.filter(function(p){return /trẻ em/i.test(p.mota);}); dk.push("cho trẻ em"); }
      else if(/nho|gon|hep/.test(t)){ ds=ds.filter(kieu("bc-gon")); dk.push("dài dưới 700 mm"); }
    }
    if(chay) { ds=ds.filter(function(p){return (window.BAN_CHAY||[]).indexOf(p.ma)>=0;}); dk.push("bán chạy"); }
    if(moi) { ds=ds.filter(function(p){return p.moi;}); dk.push("mới về"); }
    if(gia){ ds=ds.filter(function(p){return p.gia&&p.gia>=gia.tu&&p.gia<=gia.den;}); dk.push("giá "+chuGia(gia)); }
    if(re||dat||gia) ds=ds.filter(function(p){return p.gia;}).sort(function(a,b){ return gia&&gia.gan?Math.abs(a.gia-gia.gan)-Math.abs(b.gia-gia.gan):dat?b.gia-a.gia:a.gia-b.gia; });
    if(re) dk.push("giá thấp trước"); if(dat) dk.push("giá cao trước");
    if(hoiTon&&ds.length) return traTon(ds);
    if(ds.length){ nho=ds.length===1?ds[0].ma:nho; return p_("Bé tìm được <b>"+ds.length+" "+(ten==="mẫu"?"mẫu":"mẫu "+esc(ten))+"</b>"+(dk.length?" "+esc(dk.join(", ")):"")+":")+dsThe(ds); }
    return p_("Chưa có "+esc(ten)+" "+esc(dk.join(", "))+" trên catalogue. Anh/chị thử mức giá khác hoặc hỏi shop nhé.")+(loai?hangNut(loai.nhom.map(function(n){return nut("Xem "+tenNhom(n),"nhom:"+n);})):"")+lienHe(cau);
  }
  if(hoiTon) return hoiMaTon();
  if(/khac nhau|nen chon|nen mua|tu van/.test(t)) return tuVan();
  // Tìm chữ trong mô tả: "rimless", "nắp êm"…
  var tu=t.split(/[^a-z0-9]+/).filter(function(x){return x.length>2&&!/^(cho|minh|hoi|mau|nao|khong|shop|voi|muon|mua|can|cai|loai|san|pham|nay|gia|bao|nhieu|duoc|the|roi|anh|chi|xem|tim|giup)$/.test(x);});
  var kq=tu.length?dsSp().filter(function(p){ var x=" "+chuan(p.ma+" "+p.ten+" "+tenNhom(p.nhom)+" "+p.mota)+" "; return tu.every(function(w){return x.indexOf(w)>=0;}); }):[];
  if(kq.length) return p_("Bé tìm được <b>"+kq.length+" mẫu</b> khớp với câu của anh/chị:")+dsThe(kq);
  return p_("Câu này bé chưa trả lời được. Bé chuyển cho nhân viên shop nhé? Bấm <b>Nhắn Zalo</b>, câu hỏi được chép sẵn, anh/chị chỉ cần dán vào.")+lienHe(cau)+p_("Hoặc hỏi bé kiểu: <i>bồn cầu dưới 3 triệu</i>, <i>CK30 còn hàng không</i>, <i>10 m2 bông gió</i>.");
}
function nhomSp(ds){ return dsSp().filter(function(p){return ds.indexOf(p.nhom)>=0;}); }
function kieu(ma){ var k=(window.KIEU_LOC||[]).filter(function(x){return x.ma===ma;})[0]; return function(p){return !k||k.hop(p);}; }
function traCombo(){
  return p_("Các combo đang có:")+(window.COMBO||[]).map(function(c){ var ds=c.ma.map(timMa).filter(Boolean), le=ds.reduce(function(s,p){return s+(p.gia||0);},0);
    return p_("<b>"+esc(c.ten)+"</b> ("+esc(c.ma.join(" + "))+")<br>Mua lẻ: "+tien(le)+"<br>Giá combo: "+(c.giaCombo?"<b>"+tien(c.giaCombo)+"</b>":"liên hệ shop")); }).join("")+lienHe("Cho mình hỏi giá combo");
}
function hoiMaTon(){ cho="ton"; return p_("Anh/chị cho bé xin <b>mã sản phẩm</b> cần kiểm tra, ví dụ CK30. Hoặc chọn mẫu hay được hỏi:")+hangNut((window.BAN_CHAY||[]).slice(0,6).map(function(m){return nut(m,"ton:"+m);})); }
function formSo(sdt){
  return p_("Anh/chị điền giúp bé, shop sẽ gọi lại tư vấn trong ngày.")+'<form class="cb-form"><input name="ten" placeholder="Tên anh/chị" autocomplete="name" maxlength="80" aria-label="Tên">'+
    '<input name="sdt" type="tel" placeholder="Số điện thoại / Zalo *" autocomplete="tel" maxlength="20" aria-label="Số điện thoại" value="'+esc(sdt||"")+'">'+
    '<textarea name="nd" rows="2" maxlength="450" placeholder="Cần tư vấn gì?" aria-label="Nội dung cần tư vấn">'+esc(nho?"Quan tâm mẫu "+nho:"")+'</textarea>'+
    '<button type="submit" class="cb-n dam">Gửi cho shop</button><div class="cb-tb" role="status"></div><small>Thông tin chỉ dùng để liên hệ tư vấn. <a href="'+GOC+'chinh-sach-bao-mat.html">Chính sách bảo mật</a></small></form>';
}

/* ---------- Giao diện ---------- */
var st=document.createElement("style");
st.textContent=
".cb-mo{position:fixed;right:var(--cb-p,14px);bottom:calc(var(--cb-d,14px) + env(safe-area-inset-bottom));z-index:15;width:84px;height:76px;border:0;padding:0;background:none;cursor:pointer;filter:drop-shadow(0 6px 12px rgba(6,48,95,.35));animation:cbNhun 3.6s ease-in-out infinite;transition:transform .2s}"+
".cb-mo img{width:100%;height:100%;display:block}.cb-mo:hover{transform:scale(1.06)}.cb-mo:focus-visible,.cb-hop button:focus-visible,.cb-hop a:focus-visible{outline:3px solid #ffb800;outline-offset:2px;border-radius:12px}"+
"@keyframes cbNhun{0%,70%,100%{translate:0 0}78%{translate:0 -7px}86%{translate:0 0}91%{translate:0 -3px}}"+
".cb-moi{position:fixed;right:calc(var(--cb-p,14px) + 4px);bottom:calc(var(--cb-d,14px) + 84px + env(safe-area-inset-bottom));z-index:15;background:#fff;color:#06305f;border:2px solid #4a9df0;border-radius:18px 18px 4px 18px;padding:9px 34px 9px 14px;font:700 14.5px/1.35 'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 8px 22px rgba(6,48,95,.2);cursor:pointer;animation:cbLen .35s ease both}"+
".cb-moi button{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:28px;height:28px;border:0;background:none;color:#5b6b7c;font-size:18px;cursor:pointer}"+
"@keyframes cbLen{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}"+
".cb-hop{position:fixed;right:14px;bottom:14px;z-index:950;width:390px;max-width:calc(100vw - 28px);height:min(660px,calc(100vh - 28px));background:#f3f8fe;border-radius:20px;box-shadow:0 20px 50px rgba(3,20,40,.35);display:flex;flex-direction:column;overflow:hidden;font:15px/1.45 'Segoe UI',Roboto,Arial,sans-serif;color:#1b2a3a;text-align:left;animation:cbLen .25s ease both}"+
".cb-hop *{box-sizing:border-box}.cb-hop[hidden],.cb-mo[hidden],.cb-moi[hidden]{display:none}"+
".cb-dau{display:flex;align-items:center;gap:10px;padding:10px 12px;background:linear-gradient(135deg,#06305f,#0b4f9c 60%,#1f7ae0);color:#fff;flex:none}"+
".cb-dau img{width:44px;height:44px;border-radius:50%;border:2px solid #fff}.cb-dau b{display:block;font-size:17px;line-height:1.2}.cb-dau span{font-size:12.5px;color:#dbe8f7}"+
".cb-dau button{border:0;background:rgba(255,255,255,.16);color:#fff;border-radius:50%;width:38px;height:38px;font-size:20px;line-height:1;cursor:pointer;flex:none}.cb-dau div{flex:1}"+
".cb-ds{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:12px;display:flex;flex-direction:column;gap:10px}"+
".cb-chao{flex:none;display:grid;grid-template-columns:44% 1fr;align-items:center;background:linear-gradient(160deg,#dcecfd,#eef6ff);border-radius:16px;overflow:hidden;padding-right:10px}.cb-chao img{width:100%;height:auto;display:block}"+
".cb-chao div{background:#fff;border:2px solid #4a9df0;border-radius:16px 16px 16px 4px;padding:9px 12px;font-weight:700;color:#06305f;font-size:16px;line-height:1.35}.cb-chao small{display:block;font-weight:500;font-size:13px;color:#41556b;margin-top:3px}"+
".cb-viec{display:grid;gap:7px}.cb-viec button{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:8px 16px;border:1.5px solid #6db1f3;border-radius:24px;background:linear-gradient(#fff,#eef6ff);color:#0b3f80;font:700 15px/1.2 'Segoe UI',Roboto,Arial,sans-serif;cursor:pointer}.cb-viec button:hover{background:#e0effe}.cb-viec svg{width:24px;height:24px;flex:none;color:#0b4f9c}"+
".cb-t{max-width:92%;border-radius:16px;padding:9px 12px;overflow-wrap:anywhere;animation:cbLen .2s ease both}.cb-t p{margin:0 0 7px}.cb-t>:last-child{margin-bottom:0}"+
".cb-t.be{align-self:flex-start;background:#fff;border:1px solid #d6e2f0;border-bottom-left-radius:4px;width:fit-content}.cb-t.be:has(.cb-the),.cb-t.be:has(.cb-viec),.cb-t.be:has(.cb-form){width:92%}.cb-t.khach{align-self:flex-end;background:#0b4f9c;color:#fff;border-bottom-right-radius:4px}"+
".cb-nut{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 7px}.cb-n{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:7px 13px;border-radius:20px;border:1.5px solid #9cc8f5;background:#fff;color:#0b4f9c;font:700 13.5px/1.25 'Segoe UI',Roboto,Arial,sans-serif;text-decoration:none;cursor:pointer;text-align:left}.cb-n:hover{background:#e8f1fb}"+
".cb-n.dam{background:#0b4f9c;border-color:#0b4f9c;color:#fff}.cb-n.zl{background:#0068ff;border-color:#0068ff;color:#fff}.cb-n.dam:hover,.cb-n.zl:hover{filter:brightness(1.08)}"+
".cb-the{display:grid;grid-template-columns:84px 1fr;gap:10px;padding:8px 0;border-top:1px solid #e3ecf6}.cb-t>.cb-the:first-child{border-top:0;padding-top:2px}.cb-the img{width:84px;height:84px;object-fit:cover;border-radius:10px;background:#e8f1fb}.cb-the b{color:#0b4f9c}"+
".cb-gia{color:#c81e26;font-weight:800}.cb-gia small{font-weight:600}.cb-ton{font-size:11.5px;color:#fff;background:#15803d;border-radius:10px;padding:2px 8px;white-space:nowrap}.cb-ton.it{background:#b45309}.cb-ton.het{background:#6b7280}.cb-the-nut{display:flex;gap:6px;margin-top:5px}.cb-the-nut .cb-n{min-height:36px;padding:5px 14px}"+
".cb-form{display:grid;gap:7px}.cb-form input,.cb-form textarea,.cb-go input{width:100%;font:16px/1.35 'Segoe UI',Roboto,Arial,sans-serif;padding:9px 12px;border:1px solid #b9cde4;border-radius:10px;color:#1b2a3a;background:#fff}.cb-form small{color:#5b6b7c}.cb-tb{font-weight:700;color:#0b4f9c}.cb-tb:empty{display:none}"+
".cb-cho{display:flex;gap:5px;padding:4px 2px}.cb-cho i{width:8px;height:8px;border-radius:50%;background:#4a9df0;animation:cbCham 1s infinite}.cb-cho i:nth-child(2){animation-delay:.15s}.cb-cho i:nth-child(3){animation-delay:.3s}@keyframes cbCham{0%,60%,100%{opacity:.3}30%{opacity:1}}"+
".cb-go{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #d6e2f0;flex:none}.cb-go input{border-radius:22px;flex:1;min-width:0}.cb-go button{border:0;border-radius:50%;width:44px;height:44px;background:#0b4f9c;color:#fff;cursor:pointer;flex:none;display:grid;place-items:center}.cb-go svg{width:21px;height:21px}"+
"body:has(#lop.mo) .cb-mo,body:has(#lop.mo) .cb-moi,body:has(.moi-bg.mo) .cb-mo,body:has(.moi-bg.mo) .cb-moi{display:none}"+
"@media (max-width:600px){.cb-mo{width:73px;height:66px}.cb-moi{bottom:calc(var(--cb-d,14px) + 72px + env(safe-area-inset-bottom))}.cb-hop{right:0;left:0;bottom:0;width:auto;max-width:none;height:92vh;height:92dvh;border-radius:20px 20px 0 0}}"+
"@media print{.cb-mo,.cb-moi,.cb-hop{display:none!important}}@media (prefers-reduced-motion:reduce){.cb-mo,.cb-moi,.cb-hop,.cb-t,.cb-cho i{animation:none!important}}";
document.head.appendChild(st);

/* Chừa chỗ cho thanh dưới của app / catalogue và cụm nút Zalo–Gọi trên máy tính */
function datCho(){
  var r=document.documentElement.style, thanh=document.querySelector(".thanh-duoi,.day"), noi=document.querySelector(".noi");
  var cao=thanh&&getComputedStyle(thanh).display!=="none"?thanh.offsetHeight:0, coNoi=noi&&getComputedStyle(noi).display!=="none";
  r.setProperty("--cb-d",(cao?cao+10:14)+"px"); r.setProperty("--cb-p",coNoi?"80px":cao?"8px":"14px");
  var ld=document.getElementById("len-dau"); if(ld) ld.style.bottom=cao?(cao+90)+"px":"";
}
function el(h){ var d=document.createElement("div"); d.innerHTML=h; return d.firstChild; }
var mo=el('<button type="button" class="cb-mo" aria-label="Mở trò chuyện với '+TEN+'"><img src="'+GOC+'img/be-ttp.webp" alt="" width="84" height="76"></button>');
var hop=el('<section class="cb-hop" role="dialog" aria-label="Trò chuyện với '+TEN+'" hidden><header class="cb-dau"><img src="'+GOC+'img/be-ttp-mat.webp" alt="" width="44" height="44"><div><b>'+TEN+'</b><span>Trợ lý tự động của Tín Thuận Phát</span></div>'+
  '<button type="button" data-h="lai:" aria-label="Trò chuyện lại từ đầu" title="Trò chuyện lại từ đầu">↻</button><button type="button" data-h="dong:" aria-label="Đóng trò chuyện">×</button></header>'+
  '<div class="cb-ds" role="log" aria-live="polite"></div><form class="cb-go"><input type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Nhắn cho bé: bồn cầu dưới 3 triệu…" aria-label="Nhập câu hỏi"><button aria-label="Gửi"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21.5 12 3 3.5v6.700l11 1.800-11 1.800z"/></svg></button></form></section>');
document.body.appendChild(mo); document.body.appendChild(hop); datCho(); window.addEventListener("resize",datCho);
var ds=hop.querySelector(".cb-ds"), go=hop.querySelector(".cb-go"), o=go.querySelector("input"), moi=null;

/* Nhớ cuộc trò chuyện trong lượt ghé này (đóng trình duyệt là mất), để qua trang khác vẫn còn */
var lich=[]; try{ lich=JSON.parse(sessionStorage.getItem(KHOA)||"[]")||[]; }catch(e){}
function luu(){ try{ sessionStorage.setItem(KHOA,JSON.stringify(lich.slice(-24))); }catch(e){} }
function veTin(ai,html){ var d=document.createElement("div"); d.className="cb-t "+ai; d.innerHTML=html; ds.appendChild(d);
  d.querySelectorAll("img[data-anh]").forEach(function(i){ i.onerror=function(){ i.onerror=null; i.src=GOC+"img/"+i.getAttribute("data-anh")+".jpg"; }; }); return d; }
function them(ai,html){ var d=veTin(ai,html); lich.push([ai,html]); luu(); cuon(ai==="be"?d:null); return d; }
function cuon(d){ ds.scrollTop=d?Math.max(0,d.offsetTop-ds.offsetTop-54):ds.scrollHeight; }
function chao(){ ds.innerHTML='<div class="cb-chao"><img src="'+GOC+'img/be-ttp-chao.webp" alt="'+TEN+' đội nón TTP đang chào" width="560" height="563"><div>Bạn cần hỗ trợ gì hôm nay? 😊<small>Bé tìm mẫu, báo giá lẻ và tính số gạch giúp ạ.</small></div></div>'+viecNut(); }
function moKhung(){
  if(moi){ moi.remove(); moi=null; }
  if(!ds.children.length){ chao(); lich.forEach(function(x){ veTin(x[0],x[1]); }); }
  hop.hidden=false; mo.hidden=true; taiTon();
  if(lich.length) cuon(); if(innerWidth>600) o.focus();
}
function dongKhung(){ hop.hidden=true; mo.hidden=false; mo.focus({preventScroll:true}); }
var luot=0;
function hoi(chu,lam,canTon){   // hiện câu của khách, dấu đang gõ, rồi câu trả lời
  var l=++luot; ds.querySelectorAll(".cb-dang").forEach(function(x){x.remove();});
  them("khach",esc(chu)); var g=veTin("be cb-dang",'<div class="cb-cho" aria-label="Bé đang trả lời"><i></i><i></i><i></i></div>'); cuon();
  var c=new Promise(function(r){setTimeout(r,350);});
  Promise.all([c,canTon?taiTon():null]).then(function(){ g.remove(); if(l!==luot) return;
    var h; try{ h=lam(); }catch(e){ console.error(e); h=p_("Bé bị lỗi nhỏ. Anh/chị nhắn shop giúp bé nhé.")+lienHe(chu); } them("be",h); });
}
function di(u){ location.href=GOC+u; }
var LAM={
  dong:dongKhung,
  lai:function(){ luot++; lich=[]; nho=null; cho=""; luu(); chao(); ds.scrollTop=0; },
  viec:function(v,chu){ hoi(chu,{tim:function(){return p_("Anh/chị chọn nhóm hàng, hoặc gõ mã, loại, mức giá đều được. Ví dụ: <i>lavabo treo tường dưới 1 triệu</i>.")+chonNhom();},
    cat:function(){return p_("Catalogue có <b>"+dsSp().length+" mẫu</b> kèm hình và giá lẻ. Anh/chị xem nhóm nào ạ?")+chonNhom()+hangNut([nut("Mở catalogue đầy đủ","mo:index.html#danh-sach","dam"),nut("Bảng giá PDF","mo:bang-gia.html")]);},
    dat:datHang, ton:hoiMaTon, tuvan:tuVan}[v]); },
  nhom:function(m,chu){ hoi(chu,function(){ var d=nhomSp([m]); return p_("<b>"+esc(tenNhom(m))+"</b> có "+d.length+" mẫu:")+dsThe(d); }); },
  them:function(v,chu,b){ var d=v.split(",").map(timMa).filter(Boolean); hoi(chu,function(){ return dsThe(d); }); },
  ton:function(m){ hoi(m+" còn hàng không?",function(){ cho=""; nho=m; var p=timMa(m); return p?traTon([p]):p_("Mẫu này không còn trên catalogue ạ."); },true); },
  m2:function(m){ hoi("Tính 10 m² mẫu "+m,function(){ nho=m; return traM2(10,[timMa(m)])+p_("Cần diện tích khác thì nhắn bé, ví dụ <b>15 m2</b>."); }); },
  bai:function(i,chu){ hoi(chu,function(){return baiTuVan(+i);}); },
  so:function(v,chu){ hoi(chu,function(){return formSo("");}); },
  xem:function(m){ if(TRONG_APP&&window.xem){ dongKhung(); window.xem(m); } else di("sp/"+encodeURIComponent(m)+".html"); },
  mua:function(m){ if(TRONG_APP&&window.themGio){ window.themGio(m); them("be",p_("Bé đã thêm <b>"+esc(m)+"</b> vào giỏ.")+hangNut([nut("Xem giỏ hàng","gio:","dam"),nut("Chọn thêm","viec:tim")])); } else di("app/#xem="+encodeURIComponent(m)); },
  ss:function(v){ dongKhung(); v.split(",").forEach(function(m){window.themSoSanh(m);}); },
  sp:function(){ tab("sp"); }, gio:function(){ tab("gio"); }, don:function(){ tab("don"); },
  mo:function(u){ if(TRONG_APP&&u==="app/?cai=1"){ dongKhung(); window.moCai(); } else { if(/#/.test(u)&&!TRONG_APP) dongKhung(); di(u.replace(/^index\.html/,"")); } }
};
function tab(t){ if(TRONG_APP&&window.moTab){ dongKhung(); window.moTab(t); } else di("app/#tab="+t); }
function chep(t){ var a=document.createElement("textarea"), ok=false; a.value=t; a.style.cssText="position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try{ ok=document.execCommand("copy"); }catch(e){} a.remove(); return ok; }

mo.onclick=moKhung;
hop.addEventListener("click",function(e){
  var a=e.target.closest("[data-chep]"); if(a){ var nd=a.getAttribute("data-chep"); if(nd&&chep(nd)) them("be",p_("Bé đã chép sẵn câu hỏi: <i>"+esc(nd)+"</i>. Sang Zalo, anh/chị dán vào ô chat rồi gửi nhé.")); return; }
  var b=e.target.closest("[data-h]"); if(!b) return;
  var h=b.getAttribute("data-h"), k=h.indexOf(":"); LAM[h.slice(0,k)](h.slice(k+1),b.textContent.trim(),b);
});
hop.addEventListener("keydown",function(e){ e.stopPropagation(); if(e.key==="Escape") dongKhung(); });
hop.addEventListener("submit",function(e){
  e.preventDefault(); var f=e.target;
  if(f===go){ var c=o.value.trim(); if(!c) return; o.value=""; hoi(c,function(){return traLoi(c);},true); return; }
  var tb=f.querySelector(".cb-tb"), nutG=f.querySelector("button"), ten=f.ten.value.trim(), sdt=f.sdt.value.trim(), nd=f.nd.value.trim();
  if(sdt.replace(/\D/g,"").length<9){ tb.textContent="Anh/chị nhập lại số điện thoại giúp bé."; f.sdt.focus(); return; }
  nutG.disabled=true; tb.textContent="Đang gửi…";
  goi({a:"yeuCau",ten:ten,sdt:sdt,nd:nd,nguon:"chatbot"}).then(function(j){ if(!j.ok) throw new Error("x");
    f.remove(); them("be",p_("Bé đã gửi cho shop. Shop sẽ gọi lại cho anh/chị sớm nhất ạ!"));
  }).catch(function(){ nutG.disabled=false; tb.textContent="";
    them("be",p_("Chưa gửi được yêu cầu. Anh/chị nhắn Zalo hoặc gọi shop giúp bé nhé.")+hangNut([nutZalo("Nhờ shop gọi lại: "+(ten||"Khách")+" – "+sdt+(nd?" – "+nd:"")),nutGoi()])); });
});
/* Lời mời hiện 1 lần mỗi lượt ghé */
var daMoi=false; try{ daMoi=!!sessionStorage.getItem(KHOA+"-moi"); }catch(e){}
if(!daMoi) setTimeout(function(){
  if(!hop.hidden) return; try{ sessionStorage.setItem(KHOA+"-moi","1"); }catch(e){}
  moi=el('<div class="cb-moi">Bạn cần hỗ trợ gì hôm nay? 😊<button type="button" aria-label="Ẩn lời mời">×</button></div>');
  moi.onclick=function(e){ if(e.target.tagName==="BUTTON"){ moi.remove(); moi=null; } else moKhung(); };
  document.body.appendChild(moi); setTimeout(function(){ if(moi){ moi.remove(); moi=null; } },9000);
},4000);
/* Đang ở trang 1 sản phẩm: "còn hàng không?" hiểu là hỏi mẫu đó */
var trang=document.querySelector("#gia[data-ma]"); if(trang) nho=trang.getAttribute("data-ma");
})();
