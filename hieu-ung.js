/* Hiệu ứng dùng chung cho web và app: gợn khi bấm, ảnh hiện dần, ảnh bay vào giỏ. Kiểu nằm ở hieu-ung.css. */
(function(){
"use strict";
var IT = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Ảnh tải xong (hoặc lỗi) thì tắt vệt chờ và hiện dần */
function xongAnh(e){ var i=e.target; if(i.tagName!=="IMG") return; var k=i.parentNode; if(k && k.matches && k.matches(".the-anh,.on-anh,.anh-lon") && k.querySelector("img")===i) k.classList.add("xong-anh"); }
document.addEventListener("load",xongAnh,true);
document.addEventListener("error",function(e){ var i=e.target; setTimeout(function(){ if(i.complete) xongAnh({target:i}); },4000); },true);
[].forEach.call(document.images,function(i){ if(i.complete&&i.naturalWidth) xongAnh({target:i}); });

/* Bấm Enter / phím cách trên ô ảnh, mã sản phẩm như bấm chuột */
document.addEventListener("keydown",function(e){ if((e.key==="Enter"||e.key===" ")&&e.target.getAttribute&&e.target.getAttribute("role")==="button"&&!/^(BUTTON|A)$/.test(e.target.tagName)){ e.preventDefault(); e.target.click(); } });

if(!IT) document.addEventListener("pointerdown",function(e){
  var n=e.target.closest&&e.target.closest(".nut,.them,.xem-them,.cai-the,.phoi-mo"); if(!n||n.disabled) return;
  var k=n.getBoundingClientRect(), d=Math.max(k.width,k.height)*2, g=document.createElement("span");
  g.className="gon"; g.style.cssText="width:"+d+"px;height:"+d+"px;left:"+(e.clientX-k.left-d/2)+"px;top:"+(e.clientY-k.top-d/2)+"px";
  n.appendChild(g); setTimeout(function(){g.remove();},650);
});

/* Ảnh sản phẩm bay từ chỗ bấm tới giỏ, rồi số trên giỏ nảy lên */
window.bayVaoGio=function(tu,gio){
  function nay(){ gio.classList.remove("nay"); void gio.offsetWidth; gio.classList.add("nay"); }
  if(!gio) return;
  var a=tu&&tu.getBoundingClientRect(), b=gio.getBoundingClientRect();
  if(IT||!a||!a.width||!tu.animate||!b.width){ nay(); return; }
  var c=document.createElement("img"), s=Math.min(a.width,150); c.src=tu.currentSrc||tu.src; c.className="bay"; c.alt="";
  var x=a.left+(a.width-s)/2, y=Math.max(8,Math.min(innerHeight-s-8,a.top+(a.height-s)/2));
  c.style.cssText="left:"+x+"px;top:"+y+"px;width:"+s+"px;height:"+s+"px"; document.body.appendChild(c);
  var dx=b.left+b.width/2-x-s/2, dy=b.top+b.height/2-y-s/2;
  c.animate([{transform:"none",opacity:1},{transform:"translate("+dx*.45+"px,"+(dy*.45-60)+"px) scale(.6)",opacity:.95,offset:.5},{transform:"translate("+dx+"px,"+dy+"px) scale(.08)",opacity:.4}],{duration:650,easing:"cubic-bezier(.4,.1,.5,1)"})
    .onfinish=function(){ c.remove(); nay(); };
};
})();
