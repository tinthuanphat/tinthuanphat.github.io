/* Hình 360° ngay trong khung sản phẩm – dùng chung cho catalogue, app, trang sản phẩm.
   gan360(khungAnh, p, goc): thêm vào đầu khungAnh phòng tắm 360° có mẫu p, kèm nút đổi qua xoay riêng sản phẩm hoặc ảnh chụp.
   goc: đường dẫn về thư mục gốc của web ("" hoặc "../"). Mẫu không có trong MAU_3D thì giữ nguyên ảnh chụp. */
(function(){
  var st=document.createElement("style");
  st.textContent=".dang-360>:not(.k360){display:none!important}.k360{background:#0d1b2a}"+
    ".k360-the{display:flex;gap:6px;padding:9px 54px 9px 10px;overflow-x:auto}.k360-the button{flex:none;border:1px solid rgba(255,255,255,.35);background:none;color:#fff;border-radius:20px;min-height:38px;padding:0 12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}"+
    ".k360-the button[aria-pressed=true]{background:#ffd34d;border-color:#ffd34d;color:#3b2a00}.k360-the button:focus-visible{outline:3px solid #7db8ff;outline-offset:2px}"+
    ".k360-hinh{position:relative;height:min(58vh,480px);min-height:320px;background:#d9d2c6 center/cover}.k360-hinh iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}"+
    "@media (max-width:430px){.k360-the{gap:5px;padding:9px 50px 9px 8px}.k360-the button{padding:0 9px;font-size:13px}}"+
    ".nhan-360{position:absolute;left:8px;bottom:8px;z-index:1;background:#ffd34d;color:#3b2a00;font-size:12px;font-weight:800;border-radius:12px;padding:2px 9px;pointer-events:none}";
  document.head.appendChild(st);
  function loai(p){ return p.nhom==="LVB"?"lvb":p.nhom==="TIEU"?"ut":p.nhom==="BONG"||p.nhom==="GKS"?"gach":"bc"; }
  window.co360=function(p){ return (window.MAU_3D||[]).indexOf(p.ma)>=0; };
  window.nhan360=function(p){ return co360(p)?'<span class="nhan-360">360°</span>':""; };
  window.dong360=function(){ Array.prototype.forEach.call(document.querySelectorAll(".k360"),function(k){ k.parentNode.classList.remove("dang-360"); k.remove(); }); };   // gỡ hẳn để máy khỏi vẽ ngầm
  window.gan360=function(khung,p,goc){
    dong360(); if(!khung||!co360(p)) return;
    var k=loai(p), ma=encodeURIComponent(p.ma), d=document.createElement("div"); d.className="k360";
    var the=[["phong","Phòng tắm 360°"]].concat(k==="gach"?[]:[["xoay","Xoay mẫu"]],[["anh","Ảnh ("+p.anh.length+")"]]);
    d.innerHTML='<div class="k360-the" role="group" aria-label="Cách xem">'+the.map(function(t){ return '<button type="button" data-k="'+t[0]+'">'+t[1]+"</button>"; }).join("")+'</div><div class="k360-hinh"></div>';
    var hinh=d.lastChild;
    function mo(cach){
      Array.prototype.forEach.call(d.querySelectorAll("button"),function(b){ b.setAttribute("aria-pressed",b.dataset.k===cach); });
      khung.classList.toggle("dang-360",cach!=="anh"); hinh.innerHTML=""; hinh.style.display=cach==="anh"?"none":""; if(cach==="anh") return;
      var pc="japandi"; try{ pc=JSON.parse(localStorage.getItem("ttb_phongcach"))||pc; }catch(e){}
      hinh.style.backgroundImage=cach==="phong"&&k!=="gach"&&/^[a-z-]+$/.test(pc)?'url("'+goc+"img/phoi-canh/"+pc+"/can/"+ma+'.webp")':"";   // hiện ngay ảnh cận cảnh trong lúc phòng 360° đang mở
      var f=document.createElement("iframe"); f.title=p.ma+" xem 360°"; f.allow="fullscreen"; f.src=goc+"app/phoi-canh.html?nhung=1&"+k+"="+ma+"&pc="+encodeURIComponent(pc)+(cach==="xoay"?"&xem="+k:k==="lvb"||k==="ut"?"&can="+k:"");
      f.style.opacity=0; f.onload=function(){ f.style.opacity=1; }; hinh.appendChild(f);   // mỗi lần đổi là khung mới, để nút Quay lại của máy không bị thêm bước
    }
    d.firstChild.onclick=function(e){ var b=e.target.closest("button"); if(b) mo(b.dataset.k); };
    khung.insertBefore(d,khung.firstChild); mo("phong");
  };
})();
