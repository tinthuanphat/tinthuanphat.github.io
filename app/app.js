/* App đặt hàng Tín Thuận Phát (mẫu từ Thiên Thanh) – chạy trên trình duyệt, cài ra màn hình điện thoại (PWA).
   Dữ liệu gốc: SAN_PHAM, NHOM trong ../san-pham.js (dùng chung với catalogue).
   Khi có CAU_HINH.API_URL: giá lẻ, tồn kho, sản phẩm mới lấy từ Google Sheets (apps-script/Code.gs).
   Giá đại lý + số tồn chỉ trả về sau khi đại lý đăng nhập (không nằm trong mã nguồn trang). */
(function(){
"use strict";
var CH = window.CAU_HINH || {};
var THU = !CH.API_URL;                 // bản thử khi chưa nối Google Sheets
var $ = function(id){return document.getElementById(id);};
var LS = {
  doc:function(k,mac){try{var v=localStorage.getItem("ttb_"+k);return v?JSON.parse(v):mac;}catch(e){return mac;}},
  ghi:function(k,v){try{localStorage.setItem("ttb_"+k,JSON.stringify(v));}catch(e){}}
};

/* ---------- Dữ liệu ---------- */
var nhom = (window.NHOM||[]).slice();
var sp = (window.SAN_PHAM||[]).map(function(p){
  return {ma:p.ma, ten:p.ten, nhom:p.nhom, gia:p.gia, giaPhu:p.giaPhu||"", mota:p.mota||"", kt:p.kt||"",
          anh:(p.anh||[]).map(function(a){return {id:a[0], nhan:a[1]};}), tinh:null, ton:null, giaDl:null,
          vienM2:p.vienM2||0, moi:!!p.moi, giaGoc:p.giaGoc||null};
});
var phien = LS.doc("phien", null);     // {ten, token, het}
if(phien && phien.het && phien.het < Date.now()){ phien = null; LS.ghi("phien",null); LS.ghi("cache",null); LS.ghi("baogia",null); }   // hết phiên: xoá luôn giá ĐL / tồn đã lưu
var gio = LS.doc("gio", []);            // [{ma, sl}]
var ganDay = LS.doc("ganday", []);
var donLuu = LS.doc("don", []);
var zalo = {khach:CH.ZALO_KHACH||"", daily:CH.ZALO_DAILY||"", hotline:CH.HOTLINE||""};
var dangNhom = "", dangXem = null;

function laDL(){return !!phien;}
function timSp(ma){for(var i=0;i<sp.length;i++) if(sp[i].ma===ma) return sp[i]; return null;}
function tien(n){return (n==null||n==="")?"":Number(n).toLocaleString("vi-VN")+" đ";}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function boDau(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d");}
function soDt(s){return String(s||"").replace(/\D/g,"");}
function xemGiaDl(){ return laDL() && !!phien.giaSi; }   // giá đại lý: chỉ tài khoản ttp (TK_GIA_SI)
function giaBan(p){ return xemGiaDl() && p.giaDl ? p.giaDl : p.gia; }
function bieuTuong(k){ return '<svg class="bt" aria-hidden="true"><use href="../bieu-tuong.svg#'+k+'"/></svg>'; }
function anhUrl(a){ return (CH.THU_MUC_ANH||"") + "webp/" + a.id + ".webp"; }
function anhJpg(a){ return (CH.THU_MUC_ANH||"") + a.id + ".jpg"; }
function anhDrive(id){ return "https://lh3.googleusercontent.com/d/"+id+"=w1000"; }
window.anhLoi = function(img,id){ if(/\.webp/.test(img.src)){ img.src=(CH.THU_MUC_ANH||"")+id+".jpg"; return; } if(!img.dataset.d){img.dataset.d=1; img.src=anhDrive(id);} };
function imgTag(p,i,cls){
  var a=p.anh[i||0]; if(!a) return '<div class="'+(cls||"")+'"></div>';
  return '<img loading="lazy" src="'+esc((CH.THU_MUC_ANH||"")+"nho/"+a.id+".webp")+'" onerror="anhLoi(this,\''+esc(a.id)+'\')" alt="'+esc(p.ma)+'">';
}

/* Tình trạng tồn kho: đại lý thấy số, khách lẻ thấy Còn hàng / Sắp hết / Hết hàng */
function tinhTrang(p){
  var t = p.ton!=null ? (p.ton<=0?"het":(p.ton<=3?"it":"con")) : p.tinh;
  if(!t) return null;
  var chu = {con:"Còn hàng", it:"Sắp hết", het:"Hết hàng"}[t];
  if(laDL() && p.ton!=null) chu = p.ton<=0 ? "Hết hàng" : "Tồn: "+p.ton;
  return {k:t, chu:chu};
}

/* ---------- Gọi Google Apps Script ---------- */
function api(dl){
  return fetch(CH.API_URL,{method:"POST",body:JSON.stringify(dl)})
    .then(function(r){return r.json();})
    .then(function(j){ if(j.loi) throw new Error(j.loi); return j; });
}
function apDuLieu(j){
  if(window.apGiaMoi) apGiaMoi(j);   // cập nhật giá lẻ cho phần dùng chung (so sánh)
  if(j.nhom && j.nhom.length){   // nhóm trong Sheets trước, thêm nhóm catalogue mà Sheets chưa có
    var coSan={}; j.nhom.forEach(function(n){coSan[n.ma]=1;});
    nhom = j.nhom.concat((window.NHOM||[]).filter(function(n){return !coSan[n.ma];}));
  }
  if(j.lienHe){ zalo.khach=j.lienHe.zaloKhach||zalo.khach; zalo.daily=j.lienHe.zaloDaiLy||zalo.daily; zalo.hotline=j.lienHe.hotline||zalo.hotline; }
  (j.sp||[]).forEach(function(r){
    var p = timSp(r.ma);
    if(!p){ p={ma:r.ma,ten:"",nhom:"",gia:null,giaPhu:"",mota:"",kt:"",anh:[],tinh:null,ton:null,giaDl:null}; sp.push(p); }
    if(r.ten) p.ten=r.ten; if(r.nhom) p.nhom=r.nhom;
    if(r.gia!==undefined) p.gia=r.gia; if(r.giaPhu!==undefined) p.giaPhu=r.giaPhu;
    if(r.mota) p.mota=r.mota; if(r.kt) p.kt=r.kt;
    if(r.anh && r.anh.length) p.anh=r.anh.map(function(id,i){return {id:id,nhan:"Ảnh "+(i+1)};});
    if(r.tinh!==undefined) p.tinh=r.tinh;
    if(r.ton!==undefined) p.ton=r.ton;
    if(r.giaDl!==undefined) p.giaDl=r.giaDl;
    p.an = r.an===true;
  });
  sp = sp.filter(function(p){return !p.an;});
}
function taiDuLieu(){
  if(THU){ duLieuThu(); veLai(); return; }
  var luu = LS.doc("cache", null);
  if(luu){ apDuLieu(luu); veLai(); }
  api({a:"sp", token:phien&&phien.token}).then(function(j){
    if(j.hetPhien){ phien=null; LS.ghi("phien",null); }
    var ts=j.tonSo, luc=ts&&(typeof ts.luc==="number"?new Date(ts.luc).toLocaleString("vi-VN"):ts.luc);
    $("ton-so").classList.toggle("an", !ts);
    if(ts) $("ton-so").textContent = ts.loi || "Tồn kho lấy từ sổ bán hàng: "+ts.so+" mã"+(luc?", sổ cập nhật "+luc:"")+".";
    LS.ghi("cache", {sp:j.sp, nhom:j.nhom, lienHe:j.lienHe});
    apDuLieu(j); veLai();
  }).catch(function(e){ bao("Không tải được giá mới ("+e.message+"). Đang dùng bản lưu trên máy."); });
}
/* Bản thử: tồn kho và giá đại lý giả lập để xem trước giao diện */
function duLieuThu(){
  $("thu").classList.remove("an");
  sp.forEach(function(p,i){
    var n = (i*7+3)%15;
    p.tinh = n===0?"het":(n<=3?"it":"con");
    p.ton = laDL()? n : null;
    p.giaDl = xemGiaDl() && p.gia ? Math.round(p.gia*0.7/1000)*1000 : null;
  });
}

/* ---------- Vẽ giao diện ---------- */
function theSp(p){
  var tt = tinhTrang(p), g = giaBan(p);
  var gHtml = g ? '<div class="gia">'+tien(g)+'</div>'+(xemGiaDl()&&p.giaDl&&p.gia?'<div class="gia-cu">Lẻ '+tien(p.gia)+'</div>':(!laDL()&&p.giaGoc&&p.giaGoc>g?'<div class="gia-cu">'+tien(p.giaGoc)+'</div>':''))
                : '<div class="gia lh">Liên hệ</div>';
  return '<div class="the"><div class="the-anh" role="button" tabindex="0" aria-label="Xem '+esc(p.ma)+'" onclick="xem(\''+esc(p.ma)+'\')">'+imgTag(p,0)+
    (tt?'<span class="ton '+(tt.k==="con"?"":tt.k)+'">'+esc(tt.chu)+'</span>':'')+nhanThe(p)+nhan360(p)+(p.anh.length?'<button type="button" class="gui-anh" aria-label="Gửi hình '+esc(p.ma)+' qua Zalo" onclick="event.stopPropagation();anhGuiKhach(\''+esc(p.ma)+'\')">Gửi hình</button>':'')+'</div>'+
    '<div class="the-noi"><div class="ma" onclick="xem(\''+esc(p.ma)+'\')">'+esc(p.ma)+'</div><div class="ten">'+esc(p.ten)+'</div>'+gHtml+
    '<button class="them" '+(tt&&tt.k==="het"?"disabled":"")+' onclick="themGio(\''+esc(p.ma)+'\',this)">'+(tt&&tt.k==="het"?"Hết hàng":"+ Thêm vào giỏ")+'</button></div></div>';
}
function coMau(p){ return (window.CO_MAU||[]).indexOf(p.ma)>=0; }
function linkPhoiCanh(p){   // trang Phối cảnh 360°, mở sẵn mẫu đang xem
  if((window.MAU_3D||[]).indexOf(p.ma)<0) return "";
  var k=p.nhom==="LVB"?"lvb":p.nhom==="TIEU"?"ut":p.nhom==="BONG"||p.nhom==="GKS"?"gach":"bc"; return "phoi-canh.html?"+k+"="+encodeURIComponent(p.ma);
}
function banChay(p){ return (window.BAN_CHAY||[]).indexOf(p.ma)>=0; }
function nhanThe(p){
  var m = coMau(p) ? '<span class="nhan-mau">Có mẫu tại cửa hàng</span>' : '';
  if(p.nhom==="SALE") return '<span class="nhan-the sale">SALE</span>'+m;
  if(p.moi) return '<span class="nhan-the moi">MỚI</span>'+m;
  if(banChay(p)) return '<span class="nhan-the ban">BÁN CHẠY</span>'+m;
  return m;
}
function veNhom(){
  var h='<button class="tab'+(dangNhom?"":" chon")+'" onclick="chonNhom(\'\')">Tất cả</button>';
  nhom.forEach(function(n){h+='<button class="tab'+(dangNhom===n.ma?" chon":"")+'" onclick="chonNhom(\''+esc(n.ma)+'\')">'+esc(n.ten)+'</button>';});
  $("nhom").innerHTML=h;
  $("o-nhom").innerHTML = nhom.map(function(n){
    var ds=sp.filter(function(p){return p.nhom===n.ma;}); var p0=ds[0];
    return '<button onclick="chonNhom(\''+esc(n.ma)+'\');moTab(\'sp\')">'+(p0?imgTag(p0,0):"")+esc(n.ten)+'<small>'+ds.length+' mẫu</small></button>';
  }).join("");
}
function veDs(){
  var q=boDau($("tim").value.trim()), chiCon=$("chi-con-hang").checked, xep=$("sap-xep").value, kg=$("khoang-gia").value, ki=$("kieu-loc").value;
  var ds=sp.filter(function(p){
    if(dangNhom && p.nhom!==dangNhom) return false;
    if(chiCon){var t=tinhTrang(p); if(t&&t.k==="het") return false;}
    if(ki){ var kl=(window.KIEU_LOC||[]).filter(function(x){return x.ma===ki;})[0]; if(kl && !kl.hop(p)) return false; }
    if(kg){ var g=giaBan(p), b=kg.split("-"); if(!g || g<+b[0] || (b[1] && g>=+b[1])) return false; }
    return !q || boDau(p.ma+" "+p.ten+" "+p.mota).indexOf(q)>=0;
  });
  if(xep==="tang"||xep==="giam") ds.sort(function(a,b){var x=giaBan(a)||9e12,y=giaBan(b)||9e12; if(xep==="giam"){x=giaBan(a)||-1;y=giaBan(b)||-1;return y-x;} return x-y;});
  if(xep==="ton") ds.sort(function(a,b){return (b.ton!=null?b.ton:(b.tinh==="het"?-1:0))-(a.ton!=null?a.ton:(a.tinh==="het"?-1:0));});
  $("luoi").innerHTML=ds.map(theSp).join("");
  $("khong-thay").classList.toggle("an", ds.length>0);
}
function veTrangChu(){
  var gd = ganDay.map(timSp).filter(Boolean);
  $("muc-gan-day").classList.toggle("an", !gd.length);
  $("gan-day").innerHTML = gd.map(theSp).join("");
  $("noi-bat").innerHTML = sp.filter(function(p){return giaBan(p);}).slice(0,10).map(theSp).join("");
  var moi = sp.filter(function(p){return p.moi;}).slice(0,12), sale = sp.filter(function(p){return p.nhom==="SALE";});
  $("muc-moi").classList.toggle("an", !moi.length); $("moi-ve").innerHTML = moi.map(theSp).join("");
  $("muc-sale").classList.toggle("an", !sale.length); $("hang-sale").innerHTML = sale.map(theSp).join("");
  var bc = (window.BAN_CHAY||[]).map(timSp).filter(Boolean);
  $("muc-ban-chay").classList.toggle("an", !bc.length); $("ban-chay").innerHTML = bc.map(theSp).join("");
  var ct = window.CONG_TRINH || [];
  $("muc-ct").classList.toggle("an", !ct.length);
  $("cong-trinh").innerHTML = ct.map(function(c){ var a=(c.anh||[])[0];
    return '<div class="the ct">'+(a?'<img loading="lazy" src="../img/cong-trinh/'+esc(a)+'.jpg" alt="'+esc(c.ten)+'">':'')+
      '<div class="the-noi"><b>'+esc(c.ten)+'</b><div class="ten">'+esc(c.diaChi||"")+(c.mau?'<br>Mẫu: '+esc(c.mau):'')+'</div></div></div>'; }).join("");
  var so = zalo.hotline || zalo.khach;
  $("lh-so").textContent = so ? "Tín Thuận Phát · "+so : "Tín Thuận Phát";
  $("lk-goi").href = so ? "tel:"+soDt(so) : "#";
  $("khung-goi-dn").classList.toggle("an", laDL());
}
function veTaiKhoan(){
  $("vai").textContent = laDL() ? "Đại lý "+(phien.ten||"") : "Khách lẻ";
  $("vai").classList.toggle("dl", laDL());
  $("khung-dn").classList.toggle("an", laDL());
  $("khung-dl").classList.toggle("an", !laDL());
  if(laDL()) $("dl-ten").textContent = phien.ten||"";
  ["nut-bgsi","o-bgsi","nut-nhap","o-nhap"].forEach(function(i){ $(i).classList.toggle("an", !(laDL() && phien.giaSi)); });
  var dsLh=[]; if(zalo.hotline) dsLh.push("Hotline: <b>"+esc(zalo.hotline)+"</b>");
  if(zalo.khach) dsLh.push("Zalo đặt hàng: <b>"+esc(zalo.khach)+"</b>");
  if(laDL() && zalo.daily && zalo.daily!==zalo.khach) dsLh.push("Zalo đơn đại lý: <b>"+esc(zalo.daily)+"</b>");
  $("lien-he").innerHTML = dsLh.join("<br>") || "Chưa có số liên hệ.";
}
function veLai(){ veNhom(); veDs(); veTrangChu(); veCombo(); veGio(); veTaiKhoan(); if(dangXem) xem(dangXem,true); }

/* ---------- Trang chủ: banner, báo giá miễn phí, chính sách, tư vấn, cửa hàng ---------- */
function khoiTaoTrangChu(){
  var CHG = window.CUA_HANG || {};
  $("lk-bd").href = CHG.banDo || "#";
  $("ch-ten").textContent = CHG.tenDayDu || "Tín Thuận Phát";
  $("ch-dc").textContent = CHG.diaChi || "";
  $("ch-bd").href = CHG.banDo || "#";
  var bt = {"Bảo hành":"baove","Đổi trả":"doi","Giao hàng":"xe","Thanh toán":"vi"};
  var GT=window.GIOI_THIEU;
  if(GT){ var g=$("gioi-thieu"); g.classList.remove("an");
    g.innerHTML='<h2>'+esc(GT.tieuDe)+'</h2><p>'+esc(GT.mo)+'</p><div class="gt-so">'+GT.so.map(function(s){return '<div><b>'+esc(s[0])+'</b>'+esc(s[1])+'</div>';}).join("")+'</div>'+
      '<a class="nut nut-xanh nut-rong" href="../gioi-thieu.html" style="display:block;text-align:center;text-decoration:none">Xem giới thiệu đầy đủ</a>'; }
  $("cs-luoi").innerHTML = (window.CHINH_SACH||[]).map(function(c){
    return '<div class="cs"><i>'+bieuTuong(bt[c.ten]||"dung")+'</i><div><b>'+esc(c.ten)+'</b><span>'+esc(c.nd)+'</span></div></div>'; }).join("");
  $("tv-ds").innerHTML = (window.TU_VAN||[]).map(function(t){
    return '<details class="tv"><summary><span>'+esc(t.tieuDe)+'<small>'+esc(t.tomTat)+'</small></span></summary><div class="tv-noi">'+
      t.doan.map(function(d){return '<p>'+esc(d)+'</p>';}).join("")+'</div></details>'; }).join("");
  $("muc-tv").classList.toggle("an", !(window.TU_VAN||[]).length);
  // Banner trượt
  var BN=[["CK99","Bồn cầu 1 khối dáng hiện đại"],["LD01","Lavabo đặt bàn"],["BK990","Sale thanh lý, số lượng có hạn"],["BM005","Gạch bông gió 37 mẫu"],["CK32","Bồn cầu Vega vành Rimless"]];
  var bn=$("banner"), bo=[], bv=0, hen;
  BN.forEach(function(b){ var p=timSp(b[0]); if(!p||!p.anh[0]) return;
    var d=document.createElement("div"); d.className="bn-o";
    d.innerHTML=imgTag(p,0)+'<div class="bn-chu"><b>'+esc(b[1])+'</b>'+(giaBan(p)?'<span>Từ '+tien(giaBan(p))+'</span>':'')+'</div>';
    d.onclick=function(){ xem(p.ma); }; bn.appendChild(d); bo.push(d); });
  var ch=document.createElement("div"); ch.className="bn-cham"; bn.appendChild(ch);
  bo.forEach(function(o,i){ var c=document.createElement("button"); c.setAttribute("aria-label","Ảnh "+(i+1));
    c.onclick=function(e){ e.stopPropagation(); dat(i); chay(); }; ch.appendChild(c); });
  function dat(i){ bv=(i+bo.length)%bo.length; bo.forEach(function(o,k){o.classList.toggle("hien",k===bv);});
    ch.querySelectorAll("button").forEach(function(c,k){c.classList.toggle("chon",k===bv);}); }
  function chay(){ clearInterval(hen); hen=setInterval(function(){ dat(bv+1); },5000); }
  if(bo.length){ dat(0); chay(); var x0=null;
    bn.addEventListener("touchstart",function(e){x0=e.touches[0].clientX;},{passive:true});
    bn.addEventListener("touchend",function(e){ if(x0===null) return; var dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>40){ dat(bv+(dx<0?1:-1)); chay(); } x0=null; });
  } else bn.classList.add("an");
}
window.guiYeuCau = function(){
  var ten=$("yc-ten").value.trim(), sdt=$("yc-sdt").value.trim(), nd=$("yc-nd").value.trim(), tb=$("yc-tb"), nut=$("yc-nut");
  if(soDt(sdt).length<9){ tb.textContent="Vui lòng nhập số điện thoại đúng."; return; }
  function quaZalo(){ moZalo("Nhận báo giá – "+(ten||"Khách")+" – "+sdt+(nd?"\n"+nd:"")); tb.textContent=""; nut.disabled=false; }
  if(THU){ quaZalo(); return; }
  nut.disabled=true; tb.textContent="Đang gửi…";
  api({a:"yeuCau", ten:ten, sdt:sdt, nd:nd, nguon:"app"}).then(function(j){
    if(!j.ok) throw new Error("x");
    tb.textContent="Đã gửi. Tín Thuận Phát sẽ gọi lại cho anh/chị sớm nhất."; nut.disabled=false;
    $("yc-nd").value="";
  }).catch(quaZalo);
};

/* ---------- Tin tức & khuyến mãi ---------- */
var tinDs = window.TIN_TUC || [];
function anhTin(t){ return t.anhDrive ? anhDrive(t.anhDrive) : (t.anh ? (CH.THU_MUC_ANH||"")+t.anh+".jpg" : ""); }
function dauTin(t){ var a=anhTin(t), km=/khuy/i.test(t.loai||"");
  return '<div class="tin-anh">'+(a?'<img loading="lazy" alt="'+esc(t.tieuDe||"Tin tức")+'" src="'+esc(a)+'"'+(t.anh&&!t.anhDrive?' onerror="anhLoi(this,\''+esc(t.anh)+'\')"':'')+'>':'<div class="chu-to">'+esc(t.tieuDe)+'</div>')+
    '<span class="tin-loai'+(km?' km':'')+'">'+esc(t.loai||"Tin tức")+'</span></div>'; }
function veTin(){
  $("muc-tin").classList.toggle("an", !tinDs.length);
  $("ds-tin").innerHTML = tinDs.map(function(t,i){ return '<div class="tin" onclick="xemTin('+i+')">'+dauTin(t)+'<div class="tin-noi"><small>'+esc(t.ngay)+'</small><b>'+esc(t.tieuDe)+'</b><span>'+esc(t.tomTat)+'</span></div></div>'; }).join("");
}
window.xemTin = function(i){
  var t=tinDs[i]; if(!t) return; var p=t.ma&&timSp(t.ma);
  $("chi-tiet").innerHTML = dauTin(t)+'<div class="tam-noi"><small class="ghi">'+esc(t.ngay)+'</small><h3 style="margin:4px 0 8px">'+esc(t.tieuDe)+'</h3>'+
    (t.noiDung||[]).map(function(d){return '<p style="margin:0 0 8px;font-size:14.5px">'+esc(d)+'</p>';}).join("")+
    '<div class="tam-nut">'+(p?'<button class="nut nut-xanh" onclick="xem(\''+esc(p.ma)+'\')">Xem sản phẩm '+esc(p.ma)+'</button>':'')+
    '<button class="nut nut-zalo" onclick="moZalo(\'\')">Hỏi qua Zalo</button></div></div>';
  $("lop").classList.add("mo");
};
function taiTin(){ if(THU) return; api({a:"tin"}).then(function(j){ if(j.tin && j.tin.length){ tinDs=j.tin; veTin(); } }).catch(function(){}); }

/* ---------- Combo giá tốt ---------- */
function veCombo(){
  var ds=(window.COMBO||[]).map(function(c,i){
    var dsp=c.ma.map(timSp).filter(Boolean); if(dsp.length!==c.ma.length) return "";
    var le=dsp.reduce(function(s,p){return s+(giaBan(p)||0);},0), duGia=dsp.every(function(p){return giaBan(p);});
    var gc=c.giaCombo && !laDL() ? c.giaCombo : null;
    return '<div class="combo"><div class="cb-anh">'+dsp.map(function(p){return '<div onclick="xem(\''+esc(p.ma)+'\')">'+imgTag(p,0)+'<span>'+esc(p.ma)+'</span></div>';}).join('<b>+</b>')+'</div>'+
      '<div class="cb-chu"><b>'+esc(c.ten)+'</b>'+
      (duGia?'<div class="ghi" style="margin:2px 0">Mua lẻ: '+(gc?'<s>'+tien(le)+'</s>':tien(le))+'</div>':'')+
      (gc?'<div class="gia">'+tien(gc)+' <small class="cb-tk">Tiết kiệm '+tien(le-gc)+'</small></div>':'<div class="gia lh">Giá combo: Liên hệ</div>')+
      '<button class="nut nut-xanh nut-rong" style="margin-top:6px;padding:9px" onclick="themCombo('+i+')">+ Thêm cả combo vào giỏ</button></div></div>';
  }).join("");
  $("muc-combo").classList.toggle("an", !ds); $("ds-combo").innerHTML=ds;
}
window.themCombo=function(i){
  var c=(window.COMBO||[])[i]; if(!c) return;
  c.ma.forEach(function(ma){ var d=gio.filter(function(g){return g.ma===ma;})[0]; if(d) d.sl++; else gio.push({ma:ma,sl:1}); });
  var ghi=$("kh-ghi"), them="Mua "+c.ten+(c.giaCombo?" (giá combo "+tien(c.giaCombo)+")":"");
  if(ghi.value.indexOf(them)<0) ghi.value = ghi.value ? ghi.value+"; "+them : them;
  luuGio(); bao(c.giaCombo?"Đã thêm combo. Cửa hàng áp giá combo khi xác nhận đơn.":"Đã thêm combo vào giỏ. Cửa hàng báo giá combo khi xác nhận.");
};

/* ---------- Chi tiết ---------- */
window.xem = function(ma, giuNguyen){
  var p=timSp(ma); if(!p) return; dangXem=ma;
  if(!giuNguyen){ ganDay=[ma].concat(ganDay.filter(function(m){return m!==ma;})).slice(0,12); LS.ghi("ganday",ganDay); }
  var anh=p.anh.map(function(a){return '<img src="'+esc(anhUrl(a))+'" onerror="anhLoi(this,\''+esc(a.id)+'\')" alt="'+esc(a.nhan)+'">';}).join("");
  var tt=tinhTrang(p), nhomTen=(nhom.filter(function(n){return n.ma===p.nhom;})[0]||{}).ten||"";
  var gia='<div class="gia-bang"><div><span>Giá bán lẻ</span><b>'+(p.gia?tien(p.gia):"Liên hệ")+'</b></div>'+
    (p.giaPhu?'<div><span>Kèm theo</span><span>'+esc(p.giaPhu)+'</span></div>':'')+
    (xemGiaDl()?'<div class="dl"><span>Giá đại lý</span><b>'+(p.giaDl?tien(p.giaDl):"Chưa có")+'</b></div>':'')+'</div>';
  var ton = tt ? '<div class="ton-hop '+(tt.k==="con"?"":tt.k)+'">'+(tt.k==="het"?"<b>Hết hàng</b> · liên hệ để hỏi ngày về":(laDL()&&p.ton!=null?"Kho còn <b>"+p.ton+"</b> cái":"<b>"+tt.chu+"</b>"))+'</div>'
             : (laDL()?'':'<div class="ghi">Đại lý đăng nhập để xem giá đại lý và số tồn.</div>');
  var cu=giuNguyen&&$("ct-hinh")&&$("ct-hinh").dataset.ma===ma, dau=cu?"":'<div id="ct-hinh" data-ma="'+esc(ma)+'"><div class="truot" id="truot">'+anh+'</div>'+(p.anh.length>1?'<div class="cham">Vuốt ngang để xem '+p.anh.length+' ảnh</div>':'')+'</div>';
  var noi='<div class="tam-noi"><h3>'+esc(p.ma)+' <small style="color:var(--chu);font-size:16px">'+esc(p.ten)+'</small></h3>'+
    '<div class="ghi" style="margin:2px 0 0">'+esc(nhomTen)+'</div>'+gia+ton+
    (p.vienM2?'<div class="m2"><b>Tính theo m²</b><div class="m2-hang"><input class="o" id="m2-so" type="number" inputmode="decimal" min="0" step="0.5" placeholder="Số m²" oninput="tinhM2(\''+esc(p.ma)+'\')"><span>m²</span></div>'+
      '<div class="ghi" id="m2-kq">Khoảng '+p.vienM2+' viên / m²'+(giaBan(p)?' · ≈ '+tien(giaBan(p)*p.vienM2)+' / m²':'')+'. Nên mua dư 3–5% để bù hao hụt.</div>'+
      '<button class="nut nut-trang nut-rong an" id="m2-them" onclick="themM2(\''+esc(p.ma)+'\')"></button></div>':'')+
    (coMau(p)?'<div class="ton-hop">✓ Có mẫu trưng bày tại cửa hàng</div>':'')+
    (p.mota?'<p style="margin:8px 0;font-size:14px">'+esc(p.mota)+'</p>':'')+(p.kt?'<div style="font-size:14px"><b>Kích thước:</b> '+esc(p.kt)+'</div>':'')+
    (linkPhoiCanh(p)?'<a class="nut nut-360" href="'+esc(linkPhoiCanh(p))+'">Mở phòng tắm 360° toàn màn hình</a>':'')+
    '<div class="tam-nut">'+
      '<button class="nut nut-xanh" '+(tt&&tt.k==="het"?"disabled":"")+' onclick="themGio(\''+esc(p.ma)+'\',this)">+ Thêm vào giỏ</button>'+
      '<button class="nut nut-zalo" onclick="hoiZalo(\''+esc(p.ma)+'\')">Hỏi Zalo</button>'+
      '<button class="nut nut-trang nut-zl" onclick="baoGiaZalo(\''+esc(p.ma)+'\')">Báo giá qua Zalo</button>'+
      '<button class="nut nut-trang nut-zl" onclick="anhGuiKhach(\''+esc(p.ma)+'\')">Gửi hình qua Zalo</button>'+
      '<button class="nut nut-trang" onclick="themSoSanh(\''+esc(p.ma)+'\')">'+bieuTuong("can")+' So sánh</button>'+
      '<button class="nut nut-trang nut-zl" onclick="chiaSeSp(\''+esc(p.ma)+'\')">'+bieuTuong("chia")+' Gửi link Zalo</button>'+
    '</div></div>';
  if(cu) $("chi-tiet").querySelector(".tam-noi").outerHTML=noi;   // chỉ cập nhật giá, tồn: không mở lại hình 360° đang xem
  else { $("chi-tiet").innerHTML=dau+noi; gan360($("ct-hinh"),p,"../"); }
  $("lop").classList.add("mo");
  if(!giuNguyen){ $("truot").scrollLeft=0; if(location.hash!=="#xem="+ma) history.pushState(null,"","#xem="+ma); }
  veTrangChu();
};
function linkSp(ma){ return new URL("../sp/"+encodeURIComponent(ma)+".html", location.href).href; }
window.chiaSeSp = function(ma){
  var p=timSp(ma)||{ma:ma,ten:""};
  guiZalo({tieuDe:p.ma+" "+p.ten, chu:"Tín Thuận Phát – "+p.ma+" "+p.ten+(p.gia?" – "+tien(p.gia):""), link:linkSp(ma)});   // gửi khách: luôn giá lẻ
};
window.baoGiaZalo = function(ma){
  var p=timSp(ma);
  guiZalo({tieuDe:"Báo giá "+p.ma, chu:"Tín Thuận Phát – Chuyên Kinh Doanh TBVS\n"+dongBaoGia(p), link:linkSp(ma)});
};
window.dongChiTiet = function(){ dong360(); $("lop").classList.remove("mo"); dangXem=null; if(location.hash.indexOf("#xem=")===0) history.back(); };
window.addEventListener("popstate",function(){ if(location.hash.indexOf("#xem=")!==0){ dong360(); $("lop").classList.remove("mo"); dangXem=null; } });

function dongBaoGia(p){ // báo giá cho khách lẻ: luôn dùng giá lẻ
  return p.ma+" "+p.ten+"\nGiá bán lẻ: "+(p.gia?tien(p.gia):"Liên hệ")+(p.giaPhu?"\n"+p.giaPhu:"")+(p.kt?"\nKích thước: "+p.kt:"");
}
function chep(txt){
  if(navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(txt).then(function(){return true;},function(){return chepCu(txt);});
  return Promise.resolve(chepCu(txt));
}
function chepCu(txt){var t=document.createElement("textarea");t.value=txt;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand("copy");}catch(e){}document.body.removeChild(t);return ok;}
window.chepBaoGia=function(ma){var p=timSp(ma); chep("Tín Thuận Phát – Chuyên Kinh Doanh TBVS\n"+dongBaoGia(p)).then(function(){bao("Đã chép báo giá. Dán vào Zalo để gửi khách.");});};
function soZalo(){ return (laDL()&&zalo.daily) ? zalo.daily : (zalo.khach||zalo.hotline); }
window.moZalo=function(txt){
  var so=soDt(soZalo());
  if(!so){ bao("Chưa cài số Zalo nhận đơn."); return; }
  var mo=function(){ window.location.href="https://zalo.me/"+so; };
  if(txt) chep(txt).then(function(ok){
    if(ok===false){ bao("Chưa chép được nội dung. Bấm \"Gửi lại Zalo\" ở đơn vừa đặt để chép và mở Zalo."); return; }
    bao("Đã chép nội dung. Mở Zalo xong, dán vào ô chat rồi gửi."); setTimeout(mo,900); });
  else mo();
};
window.hoiZalo=function(ma){ moZalo("Cho mình hỏi mẫu "+ma+" ("+(timSp(ma).ten||"")+") còn hàng không ạ?"); };

/* Gửi hình sản phẩm qua Zalo: chọn hình, tên mẫu in ở dải dưới hình (không che sản phẩm), gửi được nhiều hình một lần.
   Hình lấy từ bản nét nhất đang có: img/hd (mã trong ANH_HD) rồi tới img. Luôn ghi giá lẻ. */
var gh = null;   // {p, chon:[mã ảnh], xem: mã ảnh đang xem, tep:{khoá: Promise<File>}}
function taiHinh(ds){ return new Promise(function(ok,hong){
  var i=0, m=new Image(); m.crossOrigin="anonymous"; m.onload=function(){ok(m);}; m.onerror=function(){ if(++i<ds.length) m.src=ds[i]; else hong(new Error("anh")); }; m.src=ds[0]; }); }
function taoHinhGui(p,id,so,coGia){
  var tm=CH.THU_MUC_ANH||"", ds=[tm+id+".jpg", "https://lh3.googleusercontent.com/d/"+id+"=w2048"];
  if((window.ANH_HD||[]).indexOf(id)>=0) ds.unshift(tm+"hd/"+id+".jpg");
  var phong=document.fonts&&document.fonts.load ? Promise.all(["400","800"].map(function(d){return document.fonts.load(d+" 40px 'Be Vietnam Pro'","Tên đ");})).catch(function(){}) : null;
  return Promise.all([taiHinh(ds),phong]).then(function(kq){
    var m=kq[0], w=m.naturalWidth, h=m.naturalHeight, W=Math.min(2048,Math.max(1440,w)), H=Math.round(h*W/w);
    if(H>2560){ W=Math.round(W*2560/H); H=2560; }
    var le=Math.round(W*.035), dai=Math.round(W*.125), c=document.createElement("canvas"), x=c.getContext("2d"), F="'Be Vietnam Pro',Arial,sans-serif";
    c.width=W; c.height=H+dai; x.imageSmoothingEnabled=true; x.imageSmoothingQuality="high";
    x.fillStyle="#fff"; x.fillRect(0,0,W,H); x.drawImage(m,0,0,W,H);
    x.fillStyle="#06305f"; x.fillRect(0,H,W,dai); x.fillStyle="#ffd34d"; x.fillRect(0,H,W,Math.max(3,Math.round(W*.003)));
    function chu(t,cx,cy,co,dam,mau,rong,phai){ do{ x.font=dam+" "+co+"px "+F; }while(x.measureText(t).width>rong && (co-=1)>12); x.fillStyle=mau; x.textAlign=phai?"right":"left"; x.fillText(t,cx,cy); }
    var co=Math.round(dai*.32), nho=Math.round(dai*.19), trai=W*.56, phai=W-2*le-trai-le;
    chu(p.ma+(p.ten?"  "+p.ten:""), le, H+dai*.47, co, 800, "#fff", trai);
    chu(coGia ? (p.gia?"Giá lẻ: "+tien(p.gia):"Giá: Liên hệ") : ((nhom.filter(function(n){return n.ma===p.nhom;})[0]||{}).ten||p.kt||""), le, H+dai*.8, Math.round(dai*.23), 800, "#ffd34d", trai);
    chu("Tín Thuận Phát", W-le, H+dai*.44, Math.round(dai*.22), 800, "#fff", phai, true);
    chu("Hotline / Zalo: "+(zalo.hotline||"0788 696 819"), W-le, H+dai*.76, nho, 400, "#cfe0f5", phai, true);
    return new Promise(function(ok,hong){ c.toBlob(function(b){ if(!b) return hong(new Error("anh"));
      ok(new File([b],"TTP-"+(p.ma+(p.ten?"-"+boDau(p.ten).replace(/[^a-z0-9]+/g,"-"):"")).replace(/-+$/,"")+"-"+so+".jpg",{type:"image/jpeg"})); },"image/jpeg",.95); });
  });
}
function chuHinh(p,coGia){ return "Tín Thuận Phát – "+p.ma+(p.ten?" "+p.ten:"")+(coGia?" – "+(p.gia?"Giá lẻ: "+tien(p.gia):"Giá liên hệ"):""); }
function layHinhGui(id){
  var coGia=$("gh-gia").checked, k=id+coGia, g=gh;
  if(!g.tep[k]){ g.tep[k]=taoHinhGui(g.p,id,g.p.anh.map(function(a){return a.id;}).indexOf(id)+1,coGia); g.tep[k].catch(function(){ delete g.tep[k]; }); }
  return g.tep[k];
}
function veHinhGui(){
  var g=gh, n=g.chon.length, nut=$("gh-gui"), lan=g.lan=(g.lan||0)+1;
  $("gh-ds").querySelectorAll("button").forEach(function(b){ var vt=g.chon.indexOf(b.dataset.id); b.setAttribute("aria-pressed",vt>=0); });
  nut.disabled=true; nut.textContent=n?"Đang tạo hình…":"Chọn ít nhất 1 hình"; $("gh-bao").textContent="";
  g.san=null; layHinhGui(g.xem).then(function(t){ if(gh!==g||g.lan!==lan) return; if(g.url) URL.revokeObjectURL(g.url); $("gh-xem").src=g.url=URL.createObjectURL(t); },function(){});
  if(!n) return;
  // tạo sẵn trước khi bấm: iPhone chỉ cho mở bảng chia sẻ ngay lúc chạm nút
  Promise.all(g.chon.map(layHinhGui)).then(function(ds){ if(gh!==g||g.lan!==lan) return; g.san=ds; nut.disabled=false; nut.textContent="Gửi "+n+" hình qua Zalo"; },
    function(){ if(gh!==g||g.lan!==lan) return; nut.textContent="Chưa tạo được hình"; $("gh-bao").textContent="Có hình không tải được. Kiểm tra mạng, hoặc bỏ chọn hình đó rồi thử lại."; });
}
window.anhGuiKhach=function(ma){
  var p=timSp(ma); if(!p||!p.anh.length){ bao("Mẫu này chưa có ảnh."); return; }
  gh={p:p, chon:[p.anh[0].id], xem:p.anh[0].id, tep:{}};
  $("gh-ten").textContent="Gửi hình "+p.ma+(p.ten?" "+p.ten:""); $("gh-xem").removeAttribute("src"); $("gh-xem").alt="Hình sẽ gửi: "+p.ma+" "+p.ten;
  $("gh-gia").checked=LS.doc("hinhgia",true);
  $("gh-ds").innerHTML=p.anh.map(function(a,i){ return '<button type="button" data-id="'+esc(a.id)+'" aria-label="Hình '+(i+1)+': '+esc(a.nhan)+'">'+imgTag(p,i)+'<span>'+esc(a.nhan)+'</span></button>'; }).join("");
  veHinhGui(); var d=$("gui-hinh"); if(!d.open){ if(d.showModal) d.showModal(); else d.setAttribute("open",""); }
};
window.dongGuiHinh=function(){ var d=$("gui-hinh"); if(d.close) d.close(); else d.removeAttribute("open"); };
$("gh-ds").onclick=function(e){ var b=e.target.closest("button"); if(!b) return; var id=b.dataset.id, vt=gh.chon.indexOf(id);
  if(vt>=0) gh.chon.splice(vt,1); else gh.chon.push(id);
  gh.xem = vt<0 ? id : (gh.chon[gh.chon.length-1]||id); veHinhGui(); };
$("gh-gia").onchange=function(){ LS.ghi("hinhgia",this.checked); veHinhGui(); };
$("gui-hinh").addEventListener("click",function(e){ if(e.target===this) dongGuiHinh(); });
$("gh-gui").onclick=function(){ if(!gh.san) return; var p=gh.p, tep=gh.san; dongGuiHinh(); guiZalo({tieuDe:p.ma+" "+p.ten, chu:chuHinh(p,$("gh-gia").checked), tep:tep}); };

/* Gạch tính theo m²: đổi ra số viên, cộng 5% hao hụt, làm tròn lên */
function vienTuM2(p){ var m=parseFloat(String($("m2-so").value).replace(",",".")); return m>0 ? Math.ceil(m*p.vienM2*1.05) : 0; }
window.tinhM2=function(ma){
  var p=timSp(ma), n=vienTuM2(p), g=giaBan(p), b=$("m2-them");
  if(!n){ b.classList.add("an"); return; }
  $("m2-kq").innerHTML = "Cần khoảng <b>"+n+" viên</b> (đã cộng 5% hao hụt)"+(g?" · ≈ <b>"+tien(n*g)+"</b>":"");
  b.textContent="+ Thêm "+n+" viên vào giỏ"; b.classList.remove("an");
};
window.themM2=function(ma){
  var n=vienTuM2(timSp(ma)); if(!n) return;
  var d=gio.filter(function(g){return g.ma===ma;})[0];
  if(d) d.sl+=n; else gio.push({ma:ma,sl:n});
  luuGio(); bao("Đã thêm "+n+" viên "+ma+" vào giỏ");
};

/* ---------- Phối bộ phòng tắm: chọn mỗi loại 1 mẫu, xem chung, cộng tổng ---------- */
var O_PHOI = [
  {k:"bc",  ten:"Bồn cầu",  nhom:["1K","2K","XOM"], batBuoc:true},
  {k:"lvb", ten:"Lavabo",   nhom:["LVB"]},
  {k:"tieu",ten:"Bồn tiểu nam", nhom:["TIEU"]},
  {k:"gach",ten:"Gạch trang trí (bông gió, kính sáng)", nhom:["BONG","GKS"], m2:true}
];
var phoi = LS.doc("phoi", {});   // {bc:"CK30", lvb:"LD01", gach:"BM005", m2:4}
function slPhoi(o,p){ return o.m2 ? (p.vienM2 && phoi.m2>0 ? Math.ceil(phoi.m2*p.vienM2*1.05) : 0) : 1; }
function dongPhoi(){
  return O_PHOI.map(function(o){ var p=phoi[o.k]&&timSp(phoi[o.k]); if(!p) return null; var sl=slPhoi(o,p); return sl?{o:o,p:p,sl:sl}:null; }).filter(Boolean);
}
window.moPhoi=function(){
  dangXem=null;
  var dong=dongPhoi(), tong=dong.reduce(function(s,d){return s+(giaBan(d.p)||0)*d.sl;},0), thieuGia=dong.some(function(d){return !giaBan(d.p);});
  var h='<div class="tam-noi"><h3>Phối bộ phòng tắm</h3><p class="ghi" style="margin-top:4px">Chọn mỗi loại một mẫu, app ghép lại và cộng tổng tiền. Bấm lại mẫu đã chọn để bỏ.</p>'+
    '<div class="phoi-xem">'+(dong.length?dong.map(function(d){return '<div>'+imgTag(d.p,0)+'<span>'+esc(d.p.ma)+'</span></div>';}).join(""):'<p class="ghi">Chưa chọn mẫu nào.</p>')+'</div>';
  h+='<a class="nut nut-360" href="phoi-canh.html">Xem bộ này trong phòng tắm 360°</a>';
  h+='<a class="nut nut-360" href="tu-phoi.html">Tự phối phòng của bạn, chọn từng món</a>';
  O_PHOI.forEach(function(o){
    var ds=sp.filter(function(p){return o.nhom.indexOf(p.nhom)>=0;});
    h+='<div class="phoi-o"><b>'+esc(o.ten)+'</b>'+(o.m2?' <span class="ghi">· <input class="o-nho" style="width:70px" type="number" min="0" step="0.5" value="'+(phoi.m2||"")+'" placeholder="m²" onchange="phoiM2(this.value)"> m²</span>':'')+
      '<div class="phoi-hang">'+ds.map(function(p){var c=phoi[o.k]===p.ma;
        return '<button class="phoi-mau'+(c?' chon':'')+'" onclick="chonPhoi(\''+o.k+'\',\''+esc(p.ma)+'\')">'+imgTag(p,0)+'<b>'+esc(p.ma)+'</b><small>'+(giaBan(p)?tien(giaBan(p)):"Liên hệ")+'</small></button>';}).join("")+'</div></div>';
  });
  h+='<div class="gia-bang">'+dong.map(function(d){return '<div><span>'+esc(d.p.ma)+' '+esc(d.p.ten)+' × '+d.sl+'</span><b>'+(giaBan(d.p)?tien(giaBan(d.p)*d.sl):"Liên hệ")+'</b></div>';}).join("")+
    '<div class="dl"><span>Tổng cả bộ</span><b>'+tien(tong)+(thieuGia?" + mẫu liên hệ":"")+'</b></div></div>'+
    (phoi.gach&&!(phoi.m2>0)?'<p class="ghi">Nhập số m² gạch trang trí để tính số viên.</p>':'')+
    '<div class="tam-nut"><button class="nut nut-xanh" '+(dong.length?'':'disabled')+' onclick="themBoPhoi()">+ Thêm cả bộ vào giỏ</button>'+
    '<button class="nut nut-trang nut-zl" '+(dong.length?'':'disabled')+' onclick="chepBoPhoi()">Gửi báo giá bộ qua Zalo</button>'+
    '<button class="nut nut-trang" '+(dong.length?'':'disabled')+' onclick="baoGiaPhoi()">'+bieuTuong("phieu")+' Báo giá PDF</button></div></div>';
  $("chi-tiet").innerHTML=h; $("lop").classList.add("mo");
};
window.chonPhoi=function(k,ma){ phoi[k] = phoi[k]===ma ? null : ma; LS.ghi("phoi",phoi); var y=document.querySelector(".tam").scrollTop; moPhoi(); document.querySelector(".tam").scrollTop=y; };
window.phoiM2=function(v){ phoi.m2=parseFloat(String(v).replace(",","."))||0; LS.ghi("phoi",phoi); var y=document.querySelector(".tam").scrollTop; moPhoi(); document.querySelector(".tam").scrollTop=y; };
window.themBoPhoi=function(){
  dongPhoi().forEach(function(d){ var g=gio.filter(function(x){return x.ma===d.p.ma;})[0]; if(g) g.sl+=d.sl; else gio.push({ma:d.p.ma,sl:d.sl}); });
  luuGio(); dongChiTiet(); moTab("gio"); bao("Đã thêm cả bộ vào giỏ");
};
window.chepBoPhoi=function(){
  var dong=dongPhoi(), tong=dong.reduce(function(s,d){return s+(giaBan(d.p)||0)*d.sl;},0);
  var bg=duLieuBaoGia(dong.map(function(d){return {ma:d.p.ma,sl:d.sl};}));
  guiZalo({tieuDe:"Báo giá bộ phòng tắm", chu:chuBaoGia(bg).replace("Báo giá","Bộ phòng tắm"), tep:function(){return anhBaoGia(bg);}});
};
window.baoGiaPhoi=function(){
  var dong=dongPhoi(); if(!dong.length){ bao("Chọn ít nhất 1 mẫu trong Phối bộ."); return; }
  LS.ghi("baogia",duLieuBaoGia(dong.map(function(d){return {ma:d.p.ma,sl:d.sl};}))); window.open("bao-gia.html","_blank");
};

/* ---------- Báo giá PDF: lưu ảnh chụp giỏ rồi mở trang in ---------- */
function duLieuBaoGia(ds){
  var kh={ten:$("kh-ten").value.trim(), sdt:$("kh-sdt").value.trim(), dc:$("kh-dc").value.trim(), ghi:$("kh-ghi").value.trim()};
  var dong=ds.map(function(g){var p=timSp(g.ma)||{ma:g.ma,ten:"",anh:[]};
    return {ma:p.ma, ten:p.ten||"", sl:g.sl, gia:giaBan(p)||null, giaPhu:p.giaPhu||"", kt:p.kt||"", anh:p.anh&&p.anh[0]?anhJpg(p.anh[0]):""};});
  var tong=dong.reduce(function(s,r){return s+(r.gia?r.gia*r.sl:0);},0);
  return {kh:kh, dong:dong, tong:tong, loai:xemGiaDl()?"Giá sỉ ("+(phien.ten||"")+")":"Giá bán lẻ", luc:Date.now(),   // ttp: in giá sỉ (giá đại lý); tài khoản khác: giá lẻ
    lienHe:{hotline:zalo.hotline||zalo.khach, zalo:zalo.khach}};
}
window.moBaoGia=function(){
  if(!gio.length){ bao("Giỏ hàng trống."); return; }
  LS.ghi("baogia",duLieuBaoGia(gio)); window.open("bao-gia.html","_blank");
};
window.guiBaoGiaGio=function(){
  if(!gio.length){ bao("Giỏ hàng trống."); return; }
  var bg=duLieuBaoGia(gio); LS.ghi("baogia",bg);
  guiZalo({tieuDe:"Báo giá Tín Thuận Phát", chu:chuBaoGia(bg), tep:function(){return anhBaoGia(bg);}});
};
window.baoGiaNhanh=function(){
  if(gio.length) return moBaoGia();
  if(dongPhoi().length) return baoGiaPhoi();
  bao("Chọn sản phẩm vào giỏ (hoặc Phối bộ phòng tắm) trước, rồi bấm Báo giá PDF."); moTab("sp");
};

/* ---------- Giỏ hàng ---------- */
function luuGio(){ LS.ghi("gio",gio); veGio(); }
window.themGio=function(ma,nut){
  var d=gio.filter(function(g){return g.ma===ma;})[0];
  if(d) d.sl++; else gio.push({ma:ma,sl:1});
  luuGio(); bao("Đã thêm "+ma+" vào giỏ");
  var khung=nut&&nut.closest&&nut.closest(".the,.tam");
  if(window.bayVaoGio) bayVaoGio(khung&&khung.querySelector("img"),$("dem"));
};
window.doiSl=function(ma,v,tuyetDoi){
  var d=gio.filter(function(g){return g.ma===ma;})[0]; if(!d) return;
  d.sl = tuyetDoi ? (parseInt(v,10)||0) : d.sl+v;
  if(d.sl<=0) gio=gio.filter(function(g){return g.ma!==ma;});
  luuGio();
};
function tongGio(){ return gio.reduce(function(s,g){var p=timSp(g.ma);return s+(p&&giaBan(p)?giaBan(p)*g.sl:0);},0); }
function veGio(){
  var n=gio.reduce(function(s,g){return s+g.sl;},0);
  $("dem").textContent=n; $("dem").classList.toggle("an",!n);
  if(!gio.length){ $("ds-gio").innerHTML='<div class="trong">Giỏ hàng trống.<br><button class="nut nut-xanh" style="margin-top:10px" onclick="moTab(\'sp\')">Xem sản phẩm</button></div>'; $("tong-gio").classList.add("an"); $("khung-tt").classList.add("an"); return; }
  $("tong-gio").classList.remove("an"); $("khung-tt").classList.remove("an");
  $("ds-gio").innerHTML=gio.map(function(g){
    var p=timSp(g.ma)||{ma:g.ma,ten:"",anh:[]}; var gb=giaBan(p);
    return '<div class="dong-gio">'+imgTag(p,0)+'<div class="dg-chu"><b>'+esc(p.ma)+'</b> '+esc(p.ten)+'<div>'+(gb?tien(gb)+(xemGiaDl()&&p.giaDl?" (giá ĐL)":""):"Liên hệ")+'</div></div>'+
      '<div class="sl"><button onclick="doiSl(\''+esc(g.ma)+'\',-1)">−</button><input inputmode="numeric" value="'+g.sl+'" onchange="doiSl(\''+esc(g.ma)+'\',this.value,1)"><button onclick="doiSl(\''+esc(g.ma)+'\',1)">+</button></div></div>';
  }).join("");
  var co=gio.some(function(g){var p=timSp(g.ma);return !p||!giaBan(p);});
  $("tien-gio").textContent=tien(tongGio())+(co?" + mẫu liên hệ":"");
  var kh=LS.doc("khach",{}); ["ten","sdt","dc"].forEach(function(k){ if(!$("kh-"+k).value && kh[k]) $("kh-"+k).value=kh[k]; });
}

function maDonThu(){var d=new Date();return "TT"+String(d.getFullYear()).slice(2)+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2)+"-"+String(Date.now()).slice(-4);}
/* Mã gửi của lần đặt này: bấm lại hoặc gửi lại khi mạng lỗi vẫn là một đơn. Đổi giỏ / thông tin thì có mã mới. */
function maGui(kh){
  var nd=JSON.stringify([kh,gio]), c=LS.doc("magui",null);
  if(!c || c.nd!==nd){ c={nd:nd, id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10)}; LS.ghi("magui",c); }
  return c.id;
}
var dangDat=false;
window.datHang=function(){
  if(dangDat || !gio.length) return;
  var kh={ten:$("kh-ten").value.trim(), sdt:$("kh-sdt").value.trim(), dc:$("kh-dc").value.trim(), ghi:$("kh-ghi").value.trim()};
  if(!kh.ten||soDt(kh.sdt).length<9){ bao("Nhập tên và số điện thoại giúp em."); $(kh.ten?"kh-sdt":"kh-ten").focus(); return; }
  if(!soZalo()){ bao("Chưa cài số Zalo nhận đơn."); return; }
  LS.ghi("khach",{ten:kh.ten,sdt:kh.sdt,dc:kh.dc});
  var dong=gio.map(function(g){var p=timSp(g.ma)||{};return {ma:g.ma,ten:p.ten||"",sl:g.sl,gia:giaBan(p)||null};});
  var nut=$("nut-dat"); dangDat=true; nut.disabled=true; nut.textContent="Đang gửi đơn…";
  function mo(){ dangDat=false; nut.disabled=false; nut.textContent="Đặt hàng"; }
  var guiDi = THU ? Promise.resolve({maDon:maDonThu(), tong:tongGio(), dong:dong})
                  : api({a:"don", idd:maGui(kh), token:phien&&phien.token, kh:kh, dong:dong});
  guiDi.then(function(kq){
    var dongDon=(kq.dong||dong).map(function(r,i){ var dd=dong[i]||{}; return {ma:r.ma, ten:r.ten||dd.ten||"", sl:r.sl, gia:r.gia||dd.gia||null}; });
    var tongDon=dongDon.reduce(function(s,r){return s+(r.gia?r.gia*r.sl:0);},0);
    var d={ma:kq.maDon, luc:Date.now(), loai:laDL()?"Đại lý":"Khách lẻ", kh:kh, dong:dongDon, tong:tongDon, tt:"Mới"};
    donLuu=[d].concat(donLuu.filter(function(x){return x.ma!==d.ma;})).slice(0,50); LS.ghi("don",donLuu);
    gio=[]; LS.ghi("magui",null); luuGio(); $("kh-ghi").value=""; mo();
    moTab("don"); moXongDon(d, !!kq.daBao);
  }).catch(function(e){ mo(); bao("Chưa gửi được đơn: "+e.message+". Bấm Đặt hàng để gửi lại, không bị trùng đơn."); });
};
/* Đặt xong: cửa hàng đã nhận được email báo đơn thì Zalo là bước thêm; chưa có email thì mở Zalo luôn để chắc chắn đơn tới nơi */
function moXongDon(d, daBao){
  dangXem=null;
  $("chi-tiet").innerHTML='<div class="xong-don"><svg class="vong" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="40"/><path d="M25 43l12 12 23-25"/></svg>'+
    '<h3>'+(daBao?"Cửa hàng đã nhận đơn":"Đơn đã được lưu")+'</h3><div class="ma-don">'+esc(d.ma)+'</div>'+
    '<p class="ghi">'+(daBao?"Tín Thuận Phát sẽ gọi lại để xác nhận mẫu, giá và phí giao.":"Còn một bước: gửi đơn qua Zalo để cửa hàng xác nhận nhanh. Nội dung đã chép sẵn, chỉ cần dán rồi gửi.")+
    (d.tong?'<br>Tạm tính: <b>'+tien(d.tong)+'</b>':'')+'</p>'+
    '<div class="tam-nut"><button class="nut nut-zalo" id="xd-zalo">'+(daBao?"Gửi thêm qua Zalo":"Gửi đơn qua Zalo")+'</button><button class="nut nut-trang" onclick="dongChiTiet()">Xem đơn của tôi</button></div></div>';
  $("xd-zalo").onclick=function(){ moZalo(noiDungDon(d)); };
  $("lop").classList.add("mo");
  if(!daBao) moZalo(noiDungDon(d));
}
function noiDungDon(d){
  var t="ĐƠN HÀNG TÍN THUẬN PHÁT – "+d.ma+"\n"+(d.loai==="Đại lý"?"Đại lý: "+(phien&&phien.ten||"")+"\n":"")+
    "Người nhận: "+d.kh.ten+"\nSĐT: "+d.kh.sdt+(d.kh.dc?"\nĐịa chỉ: "+d.kh.dc:"")+"\n----\n";
  d.dong.forEach(function(r,i){ t+=(i+1)+". "+r.ma+" "+(r.ten||"")+" x "+r.sl+(r.gia?" = "+tien(r.gia*r.sl):" (liên hệ giá)")+"\n"; });
  t+="----\nTạm tính: "+tien(d.tong)+(d.kh.ghi?"\nGhi chú: "+d.kh.ghi:"");
  return t;
}

/* ---------- Đơn hàng ---------- */
/* Vạch 4 bước; đơn hủy thì không vẽ */
function buocDon(tt){
  if(/h[ủu][ỷy]/i.test(tt)) return "";
  var b=/xong|đã giao|hoàn/i.test(tt)?4:/đang giao/i.test(tt)?3:/xác nhận/i.test(tt)?2:1;
  return '<div class="buoc">'+["Đã gửi","Đã xác nhận","Đang giao","Đã giao"].map(function(t,i){return '<span'+(i<b?' class="qua"':'')+'>'+t+'</span>';}).join("")+'</div>';
}
function theDon(d,nut){
  var cls = /xong|đã giao|hoàn/i.test(d.tt)?"xong":(/h[ủu][ỷy]/i.test(d.tt)?"huy":"");
  return '<div class="don"><div class="don-dau"><span>'+esc(d.ma)+'</span><span class="tt '+cls+'">'+esc(d.tt||"")+'</span></div>'+buocDon(d.tt||"")+
    '<div class="don-ct">'+new Date(d.luc).toLocaleString("vi-VN")+" · "+esc(d.loai||"")+"\n"+
    d.dong.map(function(r){return esc(r.ma)+" x "+r.sl;}).join(", ")+"\nTạm tính: "+tien(d.tong)+'</div>'+nut+'</div>';
}
function veDon(dsMay){
  var ds = dsMay || donLuu;
  $("ds-don").innerHTML = ds.length ? ds.map(function(d,i){ return theDon(d,
      '<button class="nut nut-trang" style="margin-top:8px;padding:8px 12px" onclick="guiLai('+i+')">Gửi lại Zalo</button>'+
      ' <button class="nut nut-trang" style="margin-top:8px;padding:8px 12px" onclick="datLai('+i+')">Đặt lại</button>');
  }).join("") : '<div class="trong">Chưa có đơn hàng nào.</div>';
  window._dsDon = ds;
}
/* Khách lẻ: hỏi Sheets tình trạng các đơn đã đặt trên máy này */
function capNhatDonLe(){
  var ds=donLuu.filter(function(d){return d.kh&&d.kh.sdt&&!/đã giao|hoàn|h[ủu][ỷy]/i.test(d.tt);}).slice(0,10);
  if(!ds.length) return;
  api({a:"traDon", ds:ds.map(function(d){return {ma:d.ma,sdt:d.kh.sdt};})}).then(function(j){
    var tt={}; (j.don||[]).forEach(function(d){tt[d.ma]=d.tt;});
    donLuu.forEach(function(d){ if(tt[d.ma]) d.tt=tt[d.ma]; }); LS.ghi("don",donLuu); if(!laDL()) veDon();
  }).catch(function(){});   // không hỏi được thì giữ tình trạng đã lưu
}
window.traDon=function(){
  var ma=$("tra-ma").value.trim(), sdt=$("tra-sdt").value.trim(), kq=$("kq-tra");
  if(!ma||soDt(sdt).length<9){ kq.innerHTML='<p class="ghi">Nhập mã đơn và số điện thoại lúc đặt.</p>'; return; }
  kq.innerHTML='<p class="ghi">Đang tra…</p>';
  api({a:"traDon", ds:[{ma:ma,sdt:sdt}]}).then(function(j){
    kq.innerHTML = j.don&&j.don.length ? theDon(j.don[0],"") : '<p class="ghi">Không thấy đơn khớp mã và số điện thoại này. Kiểm tra lại hoặc gọi '+esc(zalo.hotline||zalo.khach)+'.</p>';
  }).catch(function(){ kq.innerHTML='<p class="ghi">Chưa tra được đơn. Gọi '+esc(zalo.hotline||zalo.khach)+' để cửa hàng kiểm tra giúp.</p>'; });
};
window.guiLai=function(i){ moZalo(noiDungDon(window._dsDon[i])); };
window.datLai=function(i){ window._dsDon[i].dong.forEach(function(r){ var d=gio.filter(function(g){return g.ma===r.ma;})[0]; if(d) d.sl+=r.sl; else gio.push({ma:r.ma,sl:r.sl}); }); luuGio(); moTab("gio"); };
function taiDonMay(){
  if(THU||!laDL()) { veDon(); if(!THU) capNhatDonLe(); return; }
  veDon();
  api({a:"donToi", token:phien.token}).then(function(j){ veDon(j.don); }).catch(function(){});
}

/* ---------- Đăng nhập ---------- */
window.dangNhap=function(){
  var u=$("dn-sdt").value.trim(), pw=$("dn-pin").value;
  $("dn-loi").textContent="";
  if(!u||!pw){ $("dn-loi").textContent="Nhập tên đăng nhập và mật khẩu."; return; }
  var xong=function(ten,token,giaSi){
    phien={ten:ten,token:token,het:Date.now()+30*864e5,giaSi:!!giaSi}; LS.ghi("phien",phien);
    $("dn-pin").value=""; bao("Đã đăng nhập: "+ten); taiDuLieu(); veLai();
  };
  if(THU){ if(u.toLowerCase()==="ttp"&&pw==="1234") xong("TTP","thu",true); else $("dn-loi").textContent="Sai tên hoặc mật khẩu (bản thử: ttp / 1234)."; return; }
  api({a:"dangNhap", u:u, p:pw}).then(function(j){ xong(j.ten,j.token,j.giaSi); })
    .catch(function(e){ $("dn-loi").textContent=e.message; });
};
window.dangXuat=function(){
  phien=null; LS.ghi("phien",null); LS.ghi("cache",null); LS.ghi("baogia",null);
  sp.forEach(function(p){p.ton=null;p.giaDl=null;});
  bao("Đã đăng xuất"); taiDuLieu(); veLai();
};

/* ---------- Điều hướng ---------- */
window.moTab=function(t){
  ["home","sp","gio","don","tk"].forEach(function(k){ $("tab-"+k).classList.toggle("an",k!==t); });
  document.querySelectorAll(".day button").forEach(function(b){b.classList.toggle("chon",b.dataset.tab===t);});
  $("hang-tim").classList.toggle("an", t!=="home" && t!=="sp");
  if(t==="don") taiDonMay();
  window.scrollTo(0,0);
  var the=$("tab-"+t); if(the.animate && !matchMedia("(prefers-reduced-motion:reduce)").matches) the.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:280,easing:"cubic-bezier(.22,.8,.28,1)"});
};
window.chonNhom=function(m){ dangNhom=m; veNhom(); veDs(); };
$("tim").addEventListener("input",function(){ if($("tab-sp").classList.contains("an")) moTab("sp"); veDs(); });
$("chi-con-hang").addEventListener("change",veDs);
$("sap-xep").addEventListener("change",veDs);
$("khoang-gia").addEventListener("change",veDs);
$("kieu-loc").addEventListener("change",veDs);

var tb; function bao(s){ var e=$("bao"); e.textContent=s; e.classList.add("hien"); clearTimeout(tb); tb=setTimeout(function(){e.classList.remove("hien");},2600); }
window.bao=bao;

/* Cài app */
var hoiCai=null;
window.addEventListener("beforeinstallprompt",function(e){ e.preventDefault(); hoiCai=e; $("nut-cai").classList.remove("an"); });
$("nut-cai").addEventListener("click",function(){ moCai(); });
/* Cài app ra màn hình: Android/Chrome dùng hộp cài của trình duyệt, iPhone hiện hướng dẫn */
function daCai(){ return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
if(!daCai()){ $("cai-the").classList.remove("an"); $("nut-cai").classList.remove("an"); }
window.addEventListener("appinstalled",function(){ $("cai-the").classList.add("an"); $("nut-cai").classList.add("an"); bao("Đã cài app. Mở bằng biểu tượng Tín Thuận Phát trên màn hình."); });
window.chepLinkApp=function(){ var u=location.origin+location.pathname.replace(/[^/]*$/,""); var x=chep(u); if(x&&x.then) x.then(function(){bao("Đã chép link app");},function(){bao(u);}); };
window.moCai=function(){
  if(hoiCai){ hoiCai.prompt(); hoiCai.userChoice.then(function(){ hoiCai=null; }); return; }
  var ua=navigator.userAgent, ios=/iphone|ipad|ipod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),
      trongApp=/zalo|fban|fbav|instagram|line\//i.test(ua), url=location.origin+location.pathname.replace(/[^/]*$/,"");
  var mayTinh = !/android|iphone|ipad|ipod|mobile/i.test(ua) && !(navigator.maxTouchPoints>1 && /Macintosh/.test(ua)), edge=/Edg\//.test(ua);
  var nd = trongApp
    ? '<p>Anh/chị đang mở trong Zalo hoặc Facebook nên chưa cài được. Bấm nút <b>⋯</b> ở góc trên, chọn <b>Mở bằng trình duyệt</b> (Safari trên iPhone, Chrome trên Android), rồi bấm lại nút <b>Cài app</b>.</p>'
    : mayTinh
    ? '<ol class="cai-buoc"><li>Mở trang này bằng <b>Chrome</b> hoặc <b>Edge</b>.</li>'+
      (edge?'<li>Bấm nút <b>⋯</b> góc trên bên phải, chọn <b>Ứng dụng</b> rồi <b>Cài đặt trang web này dưới dạng ứng dụng</b>.</li>'
           :'<li>Bấm biểu tượng <b>màn hình có mũi tên ⬇</b> ở cuối thanh địa chỉ, hoặc nút <b>⋮</b> rồi <b>Truyền, lưu và chia sẻ</b> → <b>Cài đặt trang dưới dạng ứng dụng</b>.</li>')+
      '<li>Bấm <b>Cài đặt</b>. Nếu được hỏi, tick <b>Tạo lối tắt trên màn hình nền (Desktop)</b>.</li><li>Biểu tượng Tín Thuận Phát sẽ có trên màn hình máy tính và trong menu Start, bấm đúp là mở.</li></ol>'
    : ios
    ? '<ol class="cai-buoc"><li>Mở trang này bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> (hình vuông có mũi tên ↑) ở thanh dưới.</li><li>Kéo xuống, chọn <b>Thêm vào MH chính</b>.</li><li>Bấm <b>Thêm</b>. Biểu tượng Tín Thuận Phát sẽ hiện trên màn hình.</li></ol>'
    : '<ol class="cai-buoc"><li>Mở trang này bằng <b>Chrome</b>.</li><li>Bấm nút <b>⋮</b> ở góc trên bên phải.</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li><li>Bấm <b>Cài đặt</b>. Biểu tượng Tín Thuận Phát sẽ hiện trên màn hình.</li></ol>';
  $("chi-tiet").innerHTML='<div class="tam-noi" style="padding-top:22px"><h3>Cài app Tín Thuận Phát</h3><p class="ghi" style="margin:4px 0 0">Miễn phí, không cần đăng nhập. Khách lẻ xem giá và đặt hàng ngay.</p>'+nd+
    '<p class="ghi">Gửi link cho người khác: <b>'+esc(url)+'</b></p><div class="tam-nut"><button class="nut nut-trang" onclick="chepLinkApp()">Chép link app</button><button class="nut nut-xanh" onclick="dongChiTiet()">Đã hiểu</button></div></div>';
  $("lop").classList.add("mo");
};
if(/[?&]cai=1/.test(location.search) && !daCai()) setTimeout(moCai, 600);
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function(){});

(window.KIEU_LOC||[]).forEach(function(k){ var o=document.createElement("option"); o.value=k.ma; o.textContent=k.ten; $("kieu-loc").appendChild(o); });
/* Các khối trang chủ hiện dần khi cuộn tới */
if("IntersectionObserver" in window){ var quan=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("da-hien"); quan.unobserve(e.target); } }); },{rootMargin:"0px 0px -30px 0px"});
  document.querySelectorAll("#tab-home main > *").forEach(function(e){ if(e.id!=="banner"&&e.id!=="cai-the"){ e.classList.add("cho-hien"); quan.observe(e); } }); }
khoiTaoTrangChu(); veTin(); taiTin(); taiDuLieu(); veLai(); veDon();
/* Dữ liệu cho bé chatbot (chat-bot.js): chỉ giá lẻ và tình trạng hàng, không kèm giá đại lý */
window.TTP_DU_LIEU=function(){ return sp.map(function(p){ var t=tinhTrang(p); return {ma:p.ma,ten:p.ten,nhom:p.nhom,gia:p.gia,giaPhu:p.giaPhu,mota:p.mota,kt:p.kt,anh:p.anh[0]?p.anh[0].id:"",vienM2:p.vienM2,moi:p.moi,tinh:t?t.k:null}; }); };
var mt=location.hash.match(/^#tab=(sp|gio|don|tk)$/); if(mt) moTab(mt[1]); if(location.hash==="#phoi") moPhoi();
var m=location.hash.match(/^#xem=(.+)$/); if(m) xem(decodeURIComponent(m[1]));
})();
