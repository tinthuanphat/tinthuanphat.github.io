/* Dùng chung cho các trang sp/<MÃ>.html */
function dp(img,id){ if(/\.webp/.test(img.src)){ img.src="../img/"+id+".jpg"; return; } img.onerror=null; img.src="https://lh3.googleusercontent.com/d/"+id+"=w1200"; }
(function(){
  var lon=document.getElementById("lon");
  document.querySelectorAll(".nho img").forEach(function(t){ t.onclick=function(){
    var id=t.getAttribute("data-id"); lon.onerror=function(){dp(lon,id);}; lon.src="../img/webp/"+id+".webp"; lon.alt=t.alt;
    document.querySelectorAll(".nho img").forEach(function(x){x.classList.toggle("chon",x===t);}); }; });
  // Giá và tình trạng hàng mới nhất từ Google Sheets (trang được tạo sẵn, giá có thể vừa đổi)
  var g=document.getElementById("gia"), ma=g&&g.getAttribute("data-ma"), tt=document.getElementById("tinh");
  function tien(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".")+" đ";}
  function veGia(){
    var p=(window.SAN_PHAM||[]).filter(function(x){return x.ma===ma;})[0]; if(!p) return;
    g.innerHTML=p.gia?"Giá lẻ: "+tien(p.gia)+(p.giaGoc&&p.giaGoc>p.gia?" <s>"+tien(p.giaGoc)+"</s>":""):"Giá: Liên hệ";
    if(tt) tt.textContent={con:"Còn hàng",it:"Sắp hết hàng",het:"Tạm hết hàng, liên hệ để hỏi ngày về"}[p.tinh]||"";
  }
  var sp=(window.SAN_PHAM||[]).filter(function(x){return x.ma===ma;})[0]; if(sp&&window.gan360) gan360(document.querySelector(".sp .anh"),sp,"../");
  veGia(); if(window.layGiaMoi) layGiaMoi(veGia);
  var c=document.getElementById("chia");
  if(c) c.onclick=function(){
    var h=document.querySelector("h1").textContent;
    guiZalo({tieuDe:h, chu:"Tín Thuận Phát – "+h+" – "+g.textContent.replace("Giá lẻ: ",""), link:location.href.split("#")[0]});
  };
})();
