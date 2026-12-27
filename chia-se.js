/* Gửi qua Zalo – dùng chung cho catalogue, app, trang sản phẩm, bảng giá, báo giá.
   Điện thoại: mở bảng chia sẻ của máy để chọn Zalo (gửi được cả ảnh / file PDF).
   Máy tính: chép sẵn nội dung (và tải file về), rồi mở Zalo Web để dán. */
(function(){
  var GOC=(document.currentScript&&document.currentScript.src||"").replace(/chia-se\.js.*$/,"");
  var DT=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  var st=document.createElement("style");
  st.textContent=".cs-bao{position:fixed;left:50%;transform:translateX(-50%);bottom:150px;z-index:2000;background:#1b2a3a;color:#fff;padding:11px 14px;border-radius:12px;font:14px/1.4 'Segoe UI',Roboto,Arial,sans-serif;max-width:92vw;box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center}"+
    ".cs-bao button{border:0;border-radius:9px;background:#0068ff;color:#fff;font-weight:700;padding:8px 12px;cursor:pointer;font-family:inherit;white-space:nowrap;font-size:14px}"+
    ".nut-zl{background:#0068ff!important;color:#fff!important;border-color:#0068ff!important}";
  document.head.appendChild(st);
  function bao(t,nut,lam,giay){
    var c=document.querySelector(".cs-bao"); if(c) c.remove();
    var b=document.createElement("div"); b.className="cs-bao"; var s=document.createElement("span"); s.textContent=t; b.appendChild(s);
    if(nut){ var n=document.createElement("button"); n.type="button"; n.textContent=nut; n.onclick=function(){ b.remove(); lam(); }; b.appendChild(n); }
    document.body.appendChild(b); setTimeout(function(){ b.remove(); }, giay||(nut?8000:3500));
  }
  function chep(txt){
    if(navigator.clipboard&&window.isSecureContext) return navigator.clipboard.writeText(txt).then(function(){return true;},function(){return cu(txt);});
    return Promise.resolve(cu(txt));
    function cu(t){var a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy");}catch(e){}a.remove();return ok;}
  }
  function taiVe(tep){ var a=document.createElement("a"); a.href=URL.createObjectURL(tep); a.download=tep.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},4000); }

  /* o: {tieuDe, chu, link, tep: File | [File] | function trả về Promise của File hoặc [File]} */
  window.guiZalo=function(o){
    o=o||{};
    var noiDung=[o.chu,o.link].filter(Boolean).join("\n");
    function layTep(){ return (typeof o.tep==="function" ? Promise.resolve(o.tep()).catch(function(){return null;}) : Promise.resolve(o.tep||null)).then(function(t){ return [].concat(t||[]); }); }
    function chiaSe(du){
      return navigator.share(du).catch(function(e){
        if(e&&e.name==="NotAllowedError") bao("Sẵn sàng gửi.","Gửi qua Zalo",function(){ navigator.share(du).catch(function(){}); });
        else if(!(e&&e.name==="AbortError")) mayTinh(du.files||[]);
      });
    }
    function mayTinh(tep){
      chep(noiDung).then(function(ok){
        tep.forEach(function(t,i){ setTimeout(function(){ taiVe(t); },i*400); });   // cách nhau một chút để trình duyệt không bỏ bớt tệp
        bao((ok?"Đã chép nội dung":"Chưa chép được nội dung")+(tep.length?" và tải "+(/pdf$/i.test(tep[0].name)?"file PDF":(tep.length>1?tep.length+" ":"")+"ảnh")+" về máy":"")+". Mở Zalo, chọn người nhận, dán (Ctrl+V)"+(tep.length?" rồi kéo file vào":"")+".",
          "Mở Zalo",function(){ window.open("https://chat.zalo.me/","_blank","noopener"); },12000);
      });
    }
    if(DT&&navigator.share){
      if(o.tep) chep(noiDung);   // có máy Zalo chỉ nhận hình, bỏ chữ: chép sẵn để dán
      return layTep().then(function(tep){
        if(tep.length&&navigator.canShare&&navigator.canShare({files:tep})) return chiaSe({files:tep,title:o.tieuDe||"",text:noiDung});
        return chiaSe({title:o.tieuDe||"",text:o.chu||"",url:o.link||undefined});
      });
    }
    return layTep().then(mayTinh);
  };

  function tien(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".")+" đ"; }
  function taiAnh(src){ return new Promise(function(r){ if(!src) return r(null); var i=new Image(); i.onload=function(){r(i);}; i.onerror=function(){r(null);}; i.src=src; }); }
  function catDong(x,t,rong){ var tu=String(t).split(" "),d=[],h=""; tu.forEach(function(w){ var th=h?h+" "+w:w; if(x.measureText(th).width>rong&&h){d.push(h);h=w;} else h=th; }); if(h)d.push(h); return d; }

  /* Ảnh báo giá (JPEG) từ dữ liệu báo giá: {kh:{ten,sdt,dc,ghi}, dong:[{ma,ten,sl,gia,giaPhu,anh}], tong, luc, lienHe:{hotline}} */
  window.anhBaoGia=function(bg){
    var W=1080, P=48, HANG=112;
    return Promise.all([taiAnh(GOC+"app/1796831412069_image.png")].concat(bg.dong.map(function(r){return taiAnh(r.anh);}))).then(function(anh){
      var logo=anh[0], c=document.createElement("canvas"), x=c.getContext("2d");
      x.font="15px Arial";
      var ghi=bg.kh&&bg.kh.ghi?catDong(x,"Ghi chú: "+bg.kh.ghi,W-2*P):[];
      var H=250+120+56+bg.dong.length*HANG+90+ghi.length*26+150;
      c.width=W; c.height=H;
      x.fillStyle="#fff"; x.fillRect(0,0,W,H);
      x.fillStyle="#06305f"; x.fillRect(0,0,W,210);
      if(logo){ x.fillStyle="#fff"; x.beginPath(); x.arc(P+60,105,62,0,7); x.fill(); x.drawImage(logo,P+12,57,96,96); }
      x.fillStyle="#fff"; x.font="bold 40px Arial"; x.fillText("TÍN THUẬN PHÁT",P+150,82);
      x.font="20px Arial"; x.fillStyle="#cfe0f5";
      x.fillText("Công ty TNHH TM DV Xây Dựng Tín Thuận Phát · Chuyên Kinh Doanh TBVS",P+150,118);
      x.fillText("Số 576 Lê Văn Cử, Phường Cao Lãnh, Tỉnh Đồng Tháp",P+150,148);
      x.fillStyle="#ffd34d"; x.font="bold 22px Arial"; x.fillText("Hotline / Zalo: "+((bg.lienHe&&bg.lienHe.hotline)||"0788 696 819"),P+150,182);
      var d=new Date(bg.luc||Date.now()), ngay=("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear();
      var y=262; x.fillStyle="#06305f"; x.font="bold 34px Arial"; x.fillText("BẢNG BÁO GIÁ",P,y);
      x.textAlign="right"; x.font="20px Arial"; x.fillStyle="#5b6b7c"; x.fillText("Ngày "+ngay,W-P,y); x.textAlign="left";
      var kh=bg.kh||{}; y+=44; x.font="21px Arial"; x.fillStyle="#1b2a3a";
      x.fillText("Khách hàng: "+(kh.ten||"……………")+(kh.sdt?"  ·  ĐT: "+kh.sdt:""),P,y);
      if(kh.dc){ y+=32; x.fillText("Địa chỉ: "+kh.dc,P,y); }
      y+=34; x.fillStyle="#0b4f9c"; x.fillRect(P,y,W-2*P,46);
      x.fillStyle="#fff"; x.font="bold 19px Arial"; x.fillText("Sản phẩm",P+110,y+30);
      x.textAlign="right"; x.fillText("SL",W-P-330,y+30); x.fillText("Đơn giá",W-P-180,y+30); x.fillText("Thành tiền",W-P-12,y+30); x.textAlign="left";
      y+=46;
      bg.dong.forEach(function(r,i){
        var a=anh[i+1]; if(i%2){ x.fillStyle="#f5f8fc"; x.fillRect(P,y,W-2*P,HANG); }
        if(a){ var s=Math.min(a.naturalWidth,a.naturalHeight); x.drawImage(a,(a.naturalWidth-s)/2,(a.naturalHeight-s)/2,s,s,P+10,y+12,88,88); }
        x.fillStyle="#06305f"; x.font="bold 22px Arial"; x.fillText(r.ma,P+110,y+42);
        x.fillStyle="#1b2a3a"; x.font="19px Arial"; var ten=String(r.ten||""); if(ten.length>26) ten=ten.slice(0,25)+"…"; x.fillText(ten,P+110,y+70);
        if(r.giaPhu){ x.fillStyle="#5b6b7c"; x.font="16px Arial"; var gp=String(r.giaPhu); if(gp.length>40) gp=gp.slice(0,39)+"…"; x.fillText(gp,P+110,y+94); }
        x.textAlign="right"; x.fillStyle="#1b2a3a"; x.font="20px Arial"; x.fillText(String(r.sl),W-P-330,y+60);
        x.fillText(r.gia?tien(r.gia):"Liên hệ",W-P-180,y+60);
        x.fillStyle="#d6262e"; x.font="bold 20px Arial"; x.fillText(r.gia?tien(r.gia*r.sl):"Liên hệ",W-P-12,y+60); x.textAlign="left";
        y+=HANG; x.fillStyle="#d6e2f0"; x.fillRect(P,y-1,W-2*P,1);
      });
      y+=20; x.fillStyle="#e8f1fb"; x.fillRect(P,y,W-2*P,58);
      x.fillStyle="#06305f"; x.font="bold 24px Arial"; x.fillText("TỔNG CỘNG"+(bg.dong.some(function(r){return !r.gia;})?" (chưa gồm mẫu liên hệ)":""),P+16,y+38);
      x.textAlign="right"; x.fillStyle="#d6262e"; x.font="bold 30px Arial"; x.fillText(tien(bg.tong||0),W-P-12,y+40); x.textAlign="left";
      y+=90; x.fillStyle="#5b6b7c"; x.font="15px Arial";
      ghi.forEach(function(g){ x.fillText(g,P,y); y+=26; });
      catDong(x,"Báo giá có hiệu lực 7 ngày. Giá có thể thay đổi theo thời điểm, vui lòng liên hệ để xác nhận tồn kho và phí vận chuyển.",W-2*P).forEach(function(g){ x.fillText(g,P,y); y+=24; });
      y+=10; x.fillStyle="#0b4f9c"; x.font="bold 18px Arial"; x.fillText("tinthuanphat.github.io",P,y);
      return new Promise(function(r){ c.toBlob(function(b){ r(new File([b],"Bao-gia-TTP-"+ngay.replace(/\//g,"-")+".jpg",{type:"image/jpeg"})); },"image/jpeg",0.9); });
    });
  };
  window.chuBaoGia=function(bg){
    return "Tín Thuận Phát – Báo giá"+(bg.kh&&bg.kh.ten?" cho "+bg.kh.ten:"")+"\n"+
      bg.dong.map(function(r,i){return (i+1)+". "+r.ma+" "+(r.ten||"")+" × "+r.sl+": "+(r.gia?tien(r.gia*r.sl):"Liên hệ");}).join("\n")+
      "\nTổng: "+tien(bg.tong||0)+"\nHotline/Zalo: "+((bg.lienHe&&bg.lienHe.hotline)||"0788 696 819");
  };
})();
