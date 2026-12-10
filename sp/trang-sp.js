/* Dùng chung cho các trang sp/<MÃ>.html */
function dp(img,id){ if(/\.webp/.test(img.src)){ img.src="../img/"+id+".jpg"; return; } img.onerror=null; img.src="https://lh3.googleusercontent.com/d/"+id+"=w1200"; }
(function(){
  var lon=document.getElementById("lon");
  document.querySelectorAll(".nho img").forEach(function(t){ t.onclick=function(){
    var id=t.getAttribute("data-id"); lon.onerror=function(){dp(lon,id);}; lon.src="../img/webp/"+id+".webp"; lon.alt=t.alt;
    document.querySelectorAll(".nho img").forEach(function(x){x.classList.toggle("chon",x===t);}); }; });
  // Giá mới nhất từ san-pham.js (trang được tạo sẵn, giá có thể vừa đổi)
  var g=document.getElementById("gia"), ma=g&&g.getAttribute("data-ma");
  var p=(window.SAN_PHAM||[]).filter(function(x){return x.ma===ma;})[0];
  function tien(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".")+" đ";}
  if(p) g.innerHTML=p.gia?"Giá lẻ: "+tien(p.gia)+(p.giaGoc&&p.giaGoc>p.gia?" <s>"+tien(p.giaGoc)+"</s>":""):"Giá: Liên hệ";
  var c=document.getElementById("chia");
  if(c) c.onclick=function(){
    var u=location.href.split("#")[0], t=document.title;
    if(navigator.share) navigator.share({title:t,url:u}).catch(function(){});
    else if(navigator.clipboard) navigator.clipboard.writeText(u).then(function(){c.textContent="Đã chép link ✓";setTimeout(function(){c.textContent="Chia sẻ";},2000);});
    else prompt("Chép link:",u);
  };
})();
