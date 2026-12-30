/* Đầu trang sản phẩm nổi bật, dùng chung cho web và app: đổi mẫu là đổi màu nền, sản phẩm cũ bay lên,
   sản phẩm mới trồi từ dưới lên, tên mẫu chạy sau lưng, lá / giọt nước / cánh hoa bay có chiều sâu.
   Đổi bằng ảnh nhỏ, nút mũi tên, vuốt, hoặc tự chạy mỗi 6 giây. Kiểu nằm ở dau-trang.css.
   Thêm mẫu: ảnh tách nền img/dau-trang/<MÃ>.webp và <MÃ>-nho.webp, rồi thêm 1 dòng vào DS. anh: tên tệp ảnh nếu khác mã.
   mau: [nền ngoài, quầng sáng giữa] · bay: giot | la | hoa | vang | <MÃ> · rong: hàng nằm ngang (lavabo) · nghieng: hàng phẳng, xoay nhẹ */
(function(){
"use strict";
var DS=[
  {ma:"CK32", anh:"CK32-that", ten:"Bồn cầu Vega", phu:"Vành Rimless, xả xoáy kép", nd:"Vành không khe rãnh nên dễ lau chùi. Men Ultra Ceramic, nắp êm, xả 2 nút 3.5L/6L.", chu:"Vega", bay:"la", mau:["#062a1d","#1d7a50"]},
  {ma:"CK99", anh:"CK99-that", ten:"Bồn cầu Lux", phu:"1 khối dáng hiện đại", nd:"Thân liền khối gọn gàng, nắp êm mỏng, men Nano kháng khuẩn chống bám bẩn.", chu:"Lux", bay:"vang", mau:["#12171f","#566577"]},
  {ma:"LD01", ten:"Lavabo đặt bàn", phu:"Dáng chữ nhật", nd:"Đặt nổi trên mặt đá, men chống bám bẩn, hợp phòng tắm hiện đại.", chu:"Lavabo", bay:"giot", rong:1, mau:["#2e1408","#9a4d20"]},
  {ma:"CK79", anh:"CK79-that", ten:"Bồn cầu Everest", phu:"1 khối, nắp êm", nd:"Men Nano chống bám bẩn, bề mặt sứ bóng, dễ vệ sinh.", chu:"Everest", bay:"giot", mau:["#051f42","#1c66b8"]},
  {ma:"BM005", ten:"Gạch bông gió", phu:"37 mẫu lấy sáng, thông gió", nd:"Xây tường rào, vách ngăn, giếng trời. Gạch màu trắng, nhiều hoa văn để chọn.", chu:"Bông gió", bay:"BM005-nho", nghieng:1, mau:["#06292d","#1e7f86"]},
  {ma:"BK990", anh:"BK990-that", ten:"Sale thanh lý", phu:"Bồn cầu BK990", nd:"Giá thanh lý, số lượng có hạn.", chu:"Sale", bay:"vang", mau:["#2f1c02","#a36c0d"]}
];
/* Vật bay: trái %, trên %, cỡ px, độ mờ px, độ sâu (càng lớn càng gần), góc */
var BAY=[[7,12,62,0,1.5,-20],[40,7,26,3,.5,40],[63,16,34,2,.7,95],[93,9,54,1,1.3,15],[30,80,38,1.5,.9,150],[4,83,74,0,1.8,60],[66,84,58,0,1.6,-50],[70,40,28,3,.5,200]];
var CHO=6000, IT=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }

/* o: {goc:"../" nếu trang nằm trong thư mục con, tim(ma) -> sản phẩm, gia(sp) -> chữ giá hoặc "", mo(sp)} */
window.dauTrang=function(khung,o){
  var goc=(o.goc||"")+"img/dau-trang/", ds=DS.filter(function(d){return o.tim(d.ma);}), n=ds.length, nay=-1, hen, x0=null, y0=0, keo=0, vuaKeo=false, thay=true, giu=false;
  if(!n){ khung.classList.add("an"); return {capNhat:function(){}}; }
  khung.className="dt vao"; khung.setAttribute("role","region"); khung.setAttribute("aria-roledescription","carousel"); khung.setAttribute("aria-label","Sản phẩm nổi bật");
  khung.innerHTML=ds.map(function(d,i){
    var chay=new Array(5).join("<span>"+esc(d.chu)+"</span><span>"+esc(d.ma)+"</span>");
    return '<div class="dt-o" aria-hidden="true" style="--n1:'+d.mau[0]+';--n2:'+d.mau[1]+'">'+
      '<div class="dt-nen"></div><div class="dt-chu" aria-hidden="true"><div>'+chay+chay+'</div></div>'+
      '<div class="dt-bay" aria-hidden="true">'+BAY.map(function(b,k){return '<i style="left:'+b[0]+'%;top:'+b[1]+'%;--s:'+b[2]+'px;--sau:'+b[4]+';--k:'+k+'"><img data-src="'+goc+(/-nho$/.test(d.bay)?d.bay:"bay-"+d.bay)+'.webp" alt="" style="--g:'+b[5]+'deg;filter:blur('+b[3]+'px)"></i>';}).join("")+'</div>'+
      '<div class="dt-sp'+(d.rong?" rong":"")+(d.nghieng?" nghieng":"")+'"><div class="dt-trong"><img data-src="'+goc+(d.anh||d.ma)+'.webp" alt="'+esc(d.ten+" "+d.ma)+'" draggable="false"></div></div>'+
      '<div class="dt-loi"><b class="dt-ten"><span><em>'+esc(d.ten)+'</em></span><span><em>'+esc(d.phu)+'</em></span></b>'+
        '<p>'+d.nd.split(" ").map(function(t,k){return '<span style="--k:'+k+'">'+esc(t)+'</span>';}).join(" ")+'</p>'+
        '<div class="dt-mua"><button type="button" class="dt-xem">Xem sản phẩm</button><span class="dt-gia"></span></div></div></div>';
  }).join("")+
  '<div class="dt-chon"><div class="dt-hang"><div class="dt-dem" aria-hidden="true"></div><button type="button" class="dt-mt truoc" aria-label="Mẫu trước">‹</button><button type="button" class="dt-mt sau" aria-label="Mẫu sau">›</button></div><div class="dt-nho">'+ds.map(function(d){
    return '<button type="button" aria-label="'+esc(d.ten+" "+d.ma)+'"><img src="'+goc+(d.anh||d.ma)+'-nho.webp" alt=""></button>';}).join("")+
  '</div><div class="dt-tien"><i></i></div></div>';
  var O=[].slice.call(khung.querySelectorAll(".dt-o")), N=[].slice.call(khung.querySelectorAll(".dt-nho button")), tien=khung.querySelector(".dt-tien i"), dem=khung.querySelector(".dt-dem");

  function tai(i){ [].forEach.call(O[(i+n)%n].querySelectorAll("img[data-src]"),function(m){ m.src=m.getAttribute("data-src"); m.removeAttribute("data-src"); }); }
  function capNhat(){ O.forEach(function(e,i){ var g=o.gia(o.tim(ds[i].ma)); e.querySelector(".dt-gia").textContent=g||""; }); }
  function dat(i){
    i=(i+n)%n; if(i===nay) return;
    tai(i);
    O.forEach(function(e,k){
      e.classList.toggle("ra",k===nay); e.classList.toggle("hien",k===i);
      e.setAttribute("aria-hidden",k===i?"false":"true"); e.querySelector(".dt-xem").tabIndex=k===i?0:-1;
      N[k].classList.toggle("chon",k===i); if(k===i) N[k].setAttribute("aria-current","true"); else N[k].removeAttribute("aria-current");
    });
    khung.style.backgroundColor=ds[i].mau[0];
    dem.innerHTML="<b>0"+(i+1)+"</b> / 0"+n; nay=i; chay();
    setTimeout(function(){ tai(i+1); tai(i-1); },900);
  }
  /* Tự chạy: dừng khi khách rê chuột, đang bấm phím ở đây, cuộn qua chỗ khác, chuyển thẻ, hoặc đang mở khung chi tiết */
  function duoc(){ return thay&&!giu&&!document.hidden&&x0===null&&!document.querySelector(".lop-phu.mo,.lop.mo,.moi-bg.mo"); }
  function chay(){ clearTimeout(hen); tien.style.animation="none"; if(IT) return; void tien.offsetWidth; tien.style.animation="";
    khung.classList.toggle("dung",!duoc()); if(duoc()) hen=setTimeout(function(){ if(duoc()) dat(nay+1); else chay(); },CHO); }
  function mo(){ o.mo(o.tim(ds[nay].ma)); chay(); }

  khung.addEventListener("click",function(e){
    if(vuaKeo){ vuaKeo=false; return; }
    var b=e.target.closest("button"), k=N.indexOf(b);
    if(k>=0) dat(k); else if(b&&b.classList.contains("truoc")) dat(nay-1); else if(b&&b.classList.contains("sau")) dat(nay+1);
    else if(b||e.target.closest(".dt-sp")) mo();
  });
  khung.addEventListener("keydown",function(e){ if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ e.preventDefault(); dat(nay+(e.key==="ArrowRight"?1:-1)); } });
  khung.addEventListener("focusin",function(e){ if(e.target.matches(":focus-visible")){ giu=true; chay(); } });
  khung.addEventListener("focusout",function(){ if(giu){ giu=false; chay(); } });
  document.addEventListener("visibilitychange",chay);

  /* Vuốt: sản phẩm đi theo ngón tay */
  khung.addEventListener("touchstart",function(e){ x0=e.touches[0].clientX; y0=e.touches[0].clientY; keo=0; vuaKeo=false; clearTimeout(hen); khung.classList.add("keo","dung"); },{passive:true});
  khung.addEventListener("touchmove",function(e){ if(x0===null) return; var dx=e.touches[0].clientX-x0; keo=Math.abs(dx)>Math.abs(e.touches[0].clientY-y0)?dx:0; khung.style.setProperty("--keo",keo*.45+"px"); },{passive:true});
  function tha(){ if(x0===null) return; var dx=keo; x0=null; keo=0; khung.classList.remove("keo"); khung.style.setProperty("--keo","0px");
    if(Math.abs(dx)>45){ vuaKeo=true; setTimeout(function(){vuaKeo=false;},350); dat(nay+(dx<0?1:-1)); } else chay(); }
  khung.addEventListener("touchend",tha); khung.addEventListener("touchcancel",function(){ keo=0; tha(); });

  /* Chuột: sản phẩm nghiêng nhẹ, vật bay trôi theo độ sâu */
  if(!IT&&window.matchMedia&&matchMedia("(hover:hover) and (pointer:fine)").matches){
    var tx=0,ty=0,cx=0,cy=0,dang=false;
    var buoc=function(){ cx+=(tx-cx)*.08; cy+=(ty-cy)*.08; khung.style.setProperty("--mx",cx.toFixed(4)); khung.style.setProperty("--my",cy.toFixed(4));
      if(Math.abs(tx-cx)+Math.abs(ty-cy)>.002) requestAnimationFrame(buoc); else dang=false; };
    var di=function(x,y){ tx=x; ty=y; if(!dang){ dang=true; requestAnimationFrame(buoc); } };
    khung.addEventListener("mousemove",function(e){ var k=khung.getBoundingClientRect(); di((e.clientX-k.left)/k.width*2-1,(e.clientY-k.top)/k.height*2-1); });
    khung.addEventListener("mouseenter",function(){ giu=true; chay(); });
    khung.addEventListener("mouseleave",function(){ giu=false; di(0,0); chay(); });
  }
  if("IntersectionObserver" in window) new IntersectionObserver(function(v){ var t=v[v.length-1].isIntersecting; if(t===thay) return; thay=t; khung.classList.toggle("nghi",!t); chay(); },{threshold:.15}).observe(khung);

  capNhat(); tai(0);
  /* Chờ ảnh đầu tiên xong rồi mới mở màn, chậm quá thì mở luôn */
  var bat=false; function batDau(){ if(bat) return; bat=true; requestAnimationFrame(function(){ requestAnimationFrame(function(){ dat(0); setTimeout(function(){ khung.classList.remove("vao"); },2400); }); }); }
  var dau=O[0].querySelector(".dt-trong img"); if(dau.complete) batDau(); else { dau.onload=dau.onerror=batDau; setTimeout(batDau,1500); }
  return {capNhat:capNhat};
};
})();
