/* So sánh 2–3 sản phẩm. Dùng chung cho catalogue, app và trang sản phẩm.
   Gọi themSoSanh("CK30") để thêm; danh sách lưu trong máy khách. */
(function(){
  var GOC=(document.currentScript&&document.currentScript.src||"").replace(/so-sanh\.js.*$/,"");
  var KHOA="ttp-so-sanh", TOI_DA=3, ds=[];
  try{ ds=JSON.parse(localStorage.getItem(KHOA)||"[]")||[]; }catch(e){}
  function luu(){ try{localStorage.setItem(KHOA,JSON.stringify(ds));}catch(e){} ve(); }
  function sp(ma){ return (window.SAN_PHAM||[]).filter(function(p){return p.ma===ma;})[0]; }
  function nhom(m){ return ((window.NHOM||[]).filter(function(n){return n.ma===m;})[0]||{}).ten||""; }
  function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function tien(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".")+" đ"; }
  function anh(id){ return GOC+"img/nho/"+id+".webp"; }
  window.__ssLoi=function(img,id){ if(/\.webp/.test(img.src)){img.src=GOC+"img/"+id+".jpg";return;} img.onerror=null; };
  ds=ds.filter(sp);

  var st=document.createElement("style");
  st.textContent=".ss-thanh{position:fixed;left:12px;bottom:84px;z-index:900;background:#06305f;color:#fff;border-radius:999px;padding:5px 4px 5px 6px;display:flex;align-items:center;gap:4px;box-shadow:0 8px 24px rgba(0,0,0,.25);font-family:'Segoe UI',Roboto,Arial,sans-serif;max-width:94vw}"+
    ".ss-thanh.an,.ss-lop.an,body:has(#lop.mo) .ss-thanh{display:none}.ss-bao button{margin-left:10px;border:0;border-radius:8px;background:#ffd34d;color:#06305f;font-weight:700;padding:5px 10px;cursor:pointer;font-family:inherit}.ss-thanh img{width:26px;height:26px;border-radius:50%;object-fit:cover;background:#fff;border:2px solid #06305f;margin-right:-10px}.ss-thanh img:last-of-type{margin-right:2px}.ss-thanh button{border:0;border-radius:999px;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer;font-family:inherit;white-space:nowrap}"+
    ".ss-mo{background:#ffd34d;color:#06305f}.ss-xoa{background:transparent;color:#cfe0f5;padding:6px 8px!important}"+
    ".ss-lop{position:fixed;inset:0;background:rgba(6,20,40,.6);z-index:1000;display:flex;align-items:flex-start;justify-content:center;padding:4vh 10px;overflow:auto;font-family:'Segoe UI',Roboto,Arial,sans-serif}"+
    ".ss-hop{background:#fff;border-radius:16px;max-width:980px;width:100%;padding:16px;position:relative;color:#1b2a3a}.ss-hop h3{margin:0 0 12px;color:#06305f;font-size:20px}"+
    ".ss-dong{position:absolute;right:10px;top:8px;border:0;background:#e8f1fb;border-radius:50%;width:36px;height:36px;font-size:22px;cursor:pointer}"+
    ".ss-cuon{overflow-x:auto}.ss-bang{border-collapse:collapse;width:100%;min-width:520px;table-layout:fixed;font-size:14px}.ss-bang th,.ss-bang td{border-bottom:1px solid #d6e2f0;padding:8px;vertical-align:top;text-align:left}"+
    ".ss-bang th{width:110px;color:#5b6b7c;font-weight:600;background:#f5f8fc}.ss-bang td img{width:100%;max-width:180px;aspect-ratio:1/1;object-fit:cover;border-radius:10px;background:#e8f1fb}"+
    ".ss-gia{color:#d6262e;font-weight:800;font-size:16px}.ss-bo{border:1px solid #d6e2f0;background:#fff;color:#0b4f9c;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:600;margin-top:6px}"+
    ".ss-bang a{color:#0b4f9c;font-weight:700}@media (max-width:600px){.ss-lop{padding:2vh 6px}.ss-hop{padding:12px 8px}.ss-bang{min-width:0;font-size:12.5px}.ss-bang th{width:64px;font-size:11.5px;padding:6px 4px}.ss-bang td{padding:6px 4px}.ss-gia{font-size:14px}}.ss-bao{position:fixed;left:50%;transform:translateX(-50%);bottom:140px;z-index:1001;background:#1b2a3a;color:#fff;padding:9px 16px;border-radius:10px;font:14px 'Segoe UI',Arial,sans-serif}";
  document.head.appendChild(st);
  var thanh=document.createElement("div"); thanh.className="ss-thanh an";
  var lop=document.createElement("div"); lop.className="ss-lop an";
  lop.onclick=function(e){ if(e.target===lop) lop.classList.add("an"); };
  function gan(){ document.body.appendChild(thanh); document.body.appendChild(lop); ve(); }
  if(document.body) gan(); else document.addEventListener("DOMContentLoaded",gan);

  function bao(t,xem){ var c=document.querySelector(".ss-bao"); if(c) c.remove(); var b=document.createElement("div"); b.className="ss-bao"; b.textContent=t;
    if(xem){ var n=document.createElement("button"); n.type="button"; n.textContent="Xem so sánh"; n.onclick=function(){b.remove();moBang();}; b.appendChild(n); }
    document.body.appendChild(b); setTimeout(function(){b.remove();},xem?4000:2200); }
  function ve(){
    thanh.classList.toggle("an",!ds.length);
    thanh.innerHTML=ds.map(function(m){var p=sp(m);return '<img src="'+anh(p.anh[0][0])+'" onerror="__ssLoi(this,\''+p.anh[0][0]+'\')" alt="'+esc(m)+'" title="'+esc(m)+'">';}).join("")+
      '<button class="ss-mo" type="button">⚖ So sánh ('+ds.length+')</button><button class="ss-xoa" type="button" aria-label="Xoá so sánh">✕</button>';
    thanh.querySelector(".ss-mo").onclick=moBang;
    thanh.querySelector(".ss-xoa").onclick=function(){ds=[];luu();};
    if(!lop.classList.contains("an")) moBang();
  }
  window.themSoSanh=function(ma){
    if(!sp(ma)) return;
    if(ds.indexOf(ma)>=0){ bao(ma+" đã có trong so sánh", ds.length>1); return; }
    if(ds.length>=TOI_DA){ bao("So sánh tối đa "+TOI_DA+" mẫu. Bỏ bớt 1 mẫu trước nhé."); moBang(); return; }
    ds.push(ma); luu(); bao(ds.length<2?"Đã thêm "+ma+". Chọn thêm 1–2 mẫu để so sánh.":"Đã thêm "+ma+".", ds.length>1);
  };
  window.boSoSanh=function(ma){ ds=ds.filter(function(m){return m!==ma;}); luu(); if(!ds.length) lop.classList.add("an"); };
  function moBang(){
    if(!ds.length) return;
    var ps=ds.map(sp), coMau=window.CO_MAU||[];
    function hang(ten,f){ return '<tr><th>'+ten+'</th>'+ps.map(function(p){return '<td>'+f(p)+'</td>';}).join("")+'</tr>'; }
    lop.innerHTML='<div class="ss-hop"><button class="ss-dong" type="button" aria-label="Đóng">×</button><h3>So sánh sản phẩm</h3><div class="ss-cuon"><table class="ss-bang">'+
      hang("",function(p){var a=p.anh[0][0];return '<img src="'+anh(a)+'" onerror="__ssLoi(this,\''+a+'\')" alt="'+esc(p.ma)+'">';})+
      hang("Mẫu",function(p){return '<a href="'+GOC+'sp/'+encodeURIComponent(p.ma)+'.html">'+esc(p.ma)+(p.ten?' '+esc(p.ten):'')+'</a>';})+
      hang("Nhóm",function(p){return esc(nhom(p.nhom));})+
      hang("Giá lẻ",function(p){return '<span class="ss-gia">'+(p.gia?tien(p.gia):"Liên hệ")+'</span>'+(p.giaPhu?'<div style="color:#5b6b7c;font-size:13px">'+esc(p.giaPhu)+'</div>':'');})+
      hang("Kích thước",function(p){return esc(p.kt||"–");})+
      hang("Đặc điểm",function(p){return esc(p.mota||"–");})+
      hang("Mẫu tại cửa hàng",function(p){return coMau.indexOf(p.ma)>=0?'<b style="color:#16a34a">Có</b>':'–';})+
      hang("",function(p){return '<button class="ss-bo" type="button" onclick="boSoSanh(\''+esc(p.ma)+'\')">Bỏ</button>';})+
      '</table></div>'+(ds.length<2?'<p style="color:#5b6b7c;font-size:14px">Thêm 1–2 mẫu nữa để so sánh.</p>':'')+'</div>';
    lop.querySelector(".ss-dong").onclick=function(){lop.classList.add("an");};
    lop.classList.remove("an");
  }
})();
