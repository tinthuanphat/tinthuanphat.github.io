/* Trang chuyển động khi cuộn. Mỗi cảnh ghim màn hình, tiến độ cuộn 0..1 điều khiển toàn bộ chuyển động. */
(function(){
"use strict";
var $=function(s){return document.querySelector(s);}, $$=function(s){return [].slice.call(document.querySelectorAll(s));};
var YEN=matchMedia("(prefers-reduced-motion:reduce)").matches, doc=document.documentElement;
function kep(x){return x<0?0:x>1?1:x;}
function doan(p,a,b){return kep((p-a)/(b-a));}              // tiến độ con trong đoạn a..b
function hep(){return innerWidth<=820||innerWidth<innerHeight;}
function em(x){return 1-Math.pow(1-x,3);}
function em2(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}
function tien(x){return x.toLocaleString("vi-VN")+" đ";}
var APP=/[?&]tu=app/.test(location.search);   // mở từ app thì các nút quay về app, mở từ web thì về web
function sp(ma){return SAN_PHAM.filter(function(p){return p.ma===ma;})[0];}
function lienKet(ma){return APP?"./#xem="+ma:"../#"+ma;}

/* ----- Cảnh 1 ----- */
var cv=$("#xoay"), chuL=$("#c1 .chu-lon"), moD=$(".mo-dau"), keo=$(".keo"), gia1=$(".gia1");
/* Máy quay: [tiến độ, độ phóng, điểm nhìn ngang, điểm nhìn dọc] (điểm nhìn tính theo phần của ảnh) */
var MAY=[[.05,.94,.5,.5],[.2,1.5,.32,.2],[.36,1.5,.34,.24],[.5,1.5,.7,.42],[.64,1.5,.68,.46],[.82,.72,.5,.64],[1,.72,.5,.64]];
function may(p){ for(var i=1;i<MAY.length-1&&p>MAY[i][0];i++); var a=MAY[i-1],b=MAY[i],t=em2(doan(p,a[0],b[0])),v=[1,2,3].map(function(k){return a[k]+(b[k]-a[k])*t;}); if(hep()&&v[0]>1) v[0]=1+(v[0]-1)*.6; return v; }
var Y=$$("#c1 .y"), moc=[[.17,.4],[.46,.68],[2,3]];
function canh1(p){
  var m=may(p); cv.style.transform="translate(-50%,-50%) scale("+m[0].toFixed(4)+") translate("+((.5-m[1])*100).toFixed(2)+"%,"+((.5-m[2])*100).toFixed(2)+"%)";
  chuL.style.transform="translate("+(12-24*p)+"%,-50%)";
  var r=doan(p,.06,.16); moD.style.opacity=1-r; moD.style.transform="translateY("+(-60*r)+"px)"; keo.style.opacity=1-doan(p,.01,.05);
  Y.forEach(function(e,i){ var v=em(doan(p,moc[i][0],moc[i][0]+.06)), x=doan(p,moc[i][1]-.05,moc[i][1]); e.style.opacity=v*(1-x); e.style.transform="translateY("+((1-v)*50-x*50)+"px)"; });
  var c=em(doan(p,.82,.92)); gia1.style.opacity=c; gia1.style.transform="translateY("+(1-c)*40+"px)"; gia1.style.pointerEvents=c>.5?"auto":"none";
}

/* ----- Cảnh 2: mỗi mẫu trong ảnh phối cảnh có sẵn trên app, quét đổi từ trên xuống / ngang ----- */
var P=[["CK32","#26301f",46],["CK99","#26282b",42],["CK79","#1c2a3d",45],["CK30","#3b2f26",42],["CK69","#0f4a48",43],["CK67","#3a2a22",42]].filter(function(x){return sp(x[0]);});
$(".anh2").innerHTML=P.map(function(x,i){return '<img src="../img/trai-nghiem/mau/'+x[0]+'.webp" alt="Bồn cầu '+sp(x[0]).ten+' '+x[0]+'"'+(i?' loading="lazy"':'')+' decoding="async" style="z-index:'+i+';object-position:'+x[2]+'% 100%">';}).join("");
$(".ds").innerHTML=P.map(function(x){return '<li><button type="button">'+sp(x[0]).ten+' <small>'+x[0]+'</small></button></li>';}).join("");
var A=$$(".anh2 img"), L=$$(".ds li"), phong=-1;
L.forEach(function(l,i){ l.firstChild.onclick=function(){ if(YEN){ canh2(i/(P.length-1)); return; } var c=$("#c2"), d=c.offsetHeight-innerHeight; scrollTo({top:c.offsetTop+d*((i+.1)/(P.length-1)*.9+.05),behavior:"smooth"}); }; });
function canh2(p){
  var q=YEN?p*(P.length-1):doan(p,.05,.95)*(P.length-1);
  A.forEach(function(e,i){ if(!i) return;
    var t=em2(kep((q-(i-1)-.25)/.6)), h=(100-100*t).toFixed(2)+"%";
    e.style.visibility=t?"visible":"hidden";
    e.style.clipPath=i%2?"inset(0 0 0 "+h+")":"inset("+h+" 0 0 0)"; });
  var k=Math.min(P.length-1,Math.floor(q+.45)); if(k!==phong){ phong=k; $("#xem-mau").href=lienKet(P[k][0]); $("#xem-mau").textContent="Xem "+sp(P[k][0]).ten+" "+P[k][0]; doiSoi(); L.forEach(function(l,i){ l.classList.toggle("chon",i===k); }); $("#c2 .dinh").style.backgroundColor=P[k][1]; }
}

/* Vòng soi: thấy trước mẫu kế tiếp qua một vòng tròn. Máy tính theo chuột, điện thoại tự trôi chậm.
   Vòng soi, câu chữ sáng dần, tiêu đề mờ rõ dần và nút hút theo chuột dựa theo công thức trong MotionSites claude-skill (MIT, Copyright (c) 2026 MotionSites). */
var soi=new Image(), O2=$(".anh2"), CHUOT=matchMedia("(hover:hover) and (pointer:fine)").matches, sx=0, sy=0, tx=0, ty=0, dang=0, thay2=false;
soi.className="soi"; soi.alt=""; O2.appendChild(soi); O2.insertAdjacentHTML("beforeend",'<i class="vong-soi" aria-hidden="true"></i>');
function doiSoi(){ var x=P[(phong+1)%P.length]; soi.src="../img/trai-nghiem/mau/"+x[0]+".webp"; soi.style.objectPosition=x[2]+"% 100%"; }
function datSoi(){ O2.style.setProperty("--x",sx.toFixed(1)+"px"); O2.style.setProperty("--y",sy.toFixed(1)+"px"); }
function duoiSoi(){ sx+=(tx-sx)*.12; sy+=(ty-sy)*.12; datSoi(); dang=Math.abs(tx-sx)+Math.abs(ty-sy)>.3?requestAnimationFrame(duoiSoi):0; }
if(!YEN&&CHUOT){
  O2.addEventListener("pointermove",function(e){ var k=O2.getBoundingClientRect(), moi=!O2.classList.contains("sang"); tx=e.clientX-k.left; ty=e.clientY-k.top; if(moi){ sx=tx; sy=ty; } O2.classList.add("sang"); if(!dang) dang=requestAnimationFrame(duoiSoi); });
  O2.addEventListener("pointerleave",function(){ O2.classList.remove("sang"); });
} else if(!YEN&&"IntersectionObserver" in window){
  var troi=function(t){ if(!thay2) return; sx=O2.clientWidth*(.5+.42*Math.sin(t/2600)); sy=O2.clientHeight*(.5+.36*Math.cos(t/1900)); datSoi(); requestAnimationFrame(troi); };
  new IntersectionObserver(function(v){ var t=v[v.length-1].isIntersecting; O2.classList.toggle("sang",t); if(t&&!thay2){ thay2=true; requestAnimationFrame(troi); } else thay2=t; },{threshold:.6}).observe(O2);
}
$("#c2 .dinh").style.transition="background-color .6s";

/* ----- Cảnh 3: 25 viên bay vô ghép thành 1 m² ----- */
var T=$(".tuong"), V=[]; function ngau(i,k){ var x=Math.sin(i*127.1+k*311.7)*43758.5453; return (x-Math.floor(x))*2-1; }
for(var i=0;i<25;i++){ var m=document.createElement("img"); m.src="../img/trai-nghiem/BM005.webp"; m.alt=""; T.appendChild(m); var c=i%5, r=4-Math.floor(i/5); m.style.gridArea=(r+1)+"/"+(c+1);
  V.push({e:m,x:ngau(i,1)*230-120*(c<2?1:0),y:-160-Math.abs(ngau(i,2))*330,z:300+ngau(i,3)*420,a:ngau(i,4)*200,b:ngau(i,5)*220,d:i/25}); }
function canh3(p){
  var n=0, w=em2(doan(p,.74,.92));
  V.forEach(function(v){ var t=doan(p,.05+v.d*.5,.05+v.d*.5+.17), u=em(t), k=1-u; if(t>.86) n++;
    v.e.style.opacity=kep(t*5); v.e.style.transform=k?"translate3d("+v.x*k+"%,"+v.y*k+"%,"+v.z*k+"px) rotateX("+v.a*k+"deg) rotateY("+v.b*k+"deg)":"none"; });
  $(".dem").textContent=n; T.style.transform="translateY(-50%) rotateY("+(-22+22*em2(doan(p,.05,.85)))+"deg) rotateX("+(8-8*doan(p,.05,.85))+"deg)";
  if(hep()) T.style.transform=T.style.transform.replace("translateY(-50%)","");
  $(".troi").style.transform="translate(-50%,-50%) translate("+(46-34*p)+"vw,"+(46-(hep()?24:62)*em(p))+"vh)";
  $(".kq").style.opacity=w; $(".kq").style.transform="translateY("+(1-w)*30+"px)"; $(".kq").style.pointerEvents=w>.5?"auto":"none";
}

/* ----- Cảnh 4: ảnh tách nền dùng chung với đầu trang (img/dau-trang) ----- */
$(".cuoi").insertAdjacentHTML("beforebegin",[["CK99","Bồn cầu Lux, dáng liền khối","#12171f","#566577"],["LD01","Lavabo đặt bàn chữ nhật","#2e1408","#9a4d20"],["CK79","Bồn cầu Everest, nắp êm","#0a3d3f","#1f8a8c"],["BK990","Bồn cầu thanh lý, số lượng có hạn","#3a2302","#a36c0d"]]
  .filter(function(x){return sp(x[0]);}).map(function(x){ return '<a class="the" href="'+lienKet(x[0])+'" style="--n:'+x[2]+';--s:'+x[3]+'"><img src="../img/dau-trang/'+x[0]+(x[0]==="LD01"?"":"-that")+'.webp" alt="'+x[1]+' '+x[0]+'"><div><b>'+x[1]+'</b><span data-gia="'+x[0]+'"></span></div></a>'; }).join(""));
var R=$(".ray"), RA=$$(".the img"), rong=0, GIUA=[];
function doRay(){ rong=R.scrollWidth-innerWidth; GIUA=RA.map(function(e){ var t=e.parentNode; return t.offsetLeft+t.offsetWidth/2; }); }
function canh4(p){ var x=rong*doan(p,.04,.96); R.style.transform="translate3d("+(-x)+"px,0,0)";
  RA.forEach(function(e,i){ var s=(GIUA[i]-x-innerWidth/2)/innerWidth; e.style.transform="translateX("+s*-16+"%) rotate("+s*9+"deg) scale("+(1-Math.min(.18,Math.abs(s)*.2))+")"; }); }

/* ----- Câu giới thiệu sáng dần từng chữ theo tay cuộn ----- */
var CAU=$("#c5 p"), TU=[], cauH=0;
[].slice.call(CAU.childNodes).forEach(function(n){ var dam=n.nodeType===1, f=document.createDocumentFragment();
  n.textContent.split(/(\s+)/).forEach(function(t){ if(!t.trim()){ f.appendChild(document.createTextNode(t)); return; } var e=document.createElement(dam?"b":"span"); e.textContent=t; TU.push(e); f.appendChild(e); });
  CAU.replaceChild(f,n); });
function cau(tren,h){ var q=kep((.85*h-tren)/(.32*h+cauH*.55)); TU.forEach(function(e,i){ e.style.opacity=(.16+.84*kep((q-i/TU.length*.9)/.12)).toFixed(3); }); }

/* ----- Nút hút nhẹ theo chuột ----- */
if(!YEN&&CHUOT) $$(".nut").forEach(function(b){ var o=b.parentNode, gan=false, X=0, Y1=0;
  o.addEventListener("mousemove",function(e){ var k=b.getBoundingClientRect(), dx=e.clientX-(k.left-X+k.width/2), dy=e.clientY-(k.top-Y1+k.height/2), t=Math.abs(dx)<k.width/2+60&&Math.abs(dy)<k.height/2+50;
    if(t){ gan=true; X=dx/5; Y1=dy/4; b.style.transition="transform .3s ease-out"; b.style.transform="translate("+X+"px,"+Y1+"px)"; } else if(gan) tha(); });
  function tha(){ gan=false; X=Y1=0; b.style.transition="transform .6s ease-in-out"; b.style.transform=""; }
  o.addEventListener("mouseleave",tha); });

var C=[["#c1",canh1],["#c2",canh2],["#c3",canh3],["#c4",canh4]].map(function(c){return {e:$(c[0]),f:c[1],p:-1};});

/* Nút và giá: hiện giá có sẵn trước, Google Sheets trả lời thì sửa lại */
$("#ve").href=$("#ve").getAttribute(APP?"data-app":"href"); $("#xem-ck").href=lienKet("CK32"); $("#xem-gach").href=APP?"./#nhom=BONG":"../#nhom=BONG";
$("#so-gach").textContent=SAN_PHAM.filter(function(p){return p.nhom==="BONG";}).length;
function veGia(){
  $$("[data-gia]").forEach(function(e){ var m=e.getAttribute("data-gia"), p=sp(m); e.textContent=(e.tagName==="SPAN"?m+(p&&p.gia?" · ":""):"")+(p&&p.gia?"Từ "+tien(p.gia):""); });
  var g=sp("BM005"); $("#gia-m2").textContent=g&&g.gia?"1 m² từ "+tien(g.gia*(g.vienM2||25)):"";
}
veGia(); if(window.layGiaMoi) layGiaMoi(veGia);
if(YEN){ doc.classList.add("yen"); canh2(0); canh3(1); cv.style.transform="translate(-50%,-60%) scale(.72)"; return; }

/* Trễ nhẹ cho mượt: tiến độ đuổi theo vị trí cuộn */
var ys=scrollY, chay=false, truoc=0;
function ho(t){ var dt=Math.min(50,t-truoc||16); truoc=t; ys+=(scrollY-ys)*(1-Math.exp(-dt/35)); if(Math.abs(scrollY-ys)<.4) ys=scrollY; hien();
  if(ys!==scrollY) requestAnimationFrame(ho); else chay=false; }
/* Đo kích thước một lần, chỉ đo lại khi trang đổi cỡ: hỏi kích thước giữa lúc cuộn làm trang giật */
var H=0, CAO=0, K5=$("#c5"), k5a=0, k5b=0, cauT=0, VACH=$(".vach");
function doTrang(){ H=$("#c1 .dinh").offsetHeight; CAO=doc.scrollHeight-H; C.forEach(function(c){ c.o=c.e.offsetTop; c.d=c.e.offsetHeight-H; c.p=-1; }); k5a=K5.offsetTop; k5b=k5a+K5.offsetHeight; cauT=k5a+CAU.offsetTop; cauH=CAU.offsetHeight; doRay(); }
function hien(){ var h=H;
  C.forEach(function(c){ var o=c.o, d=c.d; if(ys<o-h*1.2&&c.p===0||ys>o+d+h*1.2&&c.p===1) return; var p=kep((ys-o)/d); if(p===c.p) return; c.p=p; c.f(p); });
  if(ys>k5a-h*1.1&&ys<k5b+h*.1) cau(cauT-ys,h);
  VACH.style.transform="scaleX("+kep(ys/CAO)+")"; }
function goi(){ if(!chay){ chay=true; truoc=performance.now(); requestAnimationFrame(ho); } }
addEventListener("scroll",goi,{passive:true}); function doLai(){ doTrang(); hien(); }
addEventListener("resize",doLai); if(window.ResizeObserver){ var RO=new ResizeObserver(doLai); RO.observe(document.body); RO.observe(R); }
doTrang(); C.forEach(function(c){ c.f(0); }); hien();
})();
