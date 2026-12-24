/* Giá, tên, tình trạng hàng mới nhất từ Google Sheets cho web catalogue, trang sản phẩm, bảng giá (và phần dùng chung trong app).
   Trang hiện ngay dữ liệu trong san-pham.js, rồi sửa tại chỗ SAN_PHAM khi Sheets trả lời. Chỉ lấy giá bán lẻ, không đụng tới giá đại lý.
   Dùng:  layGiaMoi(function(){ ...vẽ lại... })   – chỉ gọi lại khi có thay đổi. */
(function(){
"use strict";
var KHOA="ttp_gia", MOI=2*60*1000;
function tim(ma){ return SAN_PHAM.filter(function(p){return p.ma===ma;})[0]; }
window.apGiaMoi=function(j){
  var doi=false;
  function dat(p,k,v){ if(v!==undefined && v!=="" && p[k]!==v){ p[k]=v; doi=true; } }
  (j&&j.nhom||[]).forEach(function(n){ if(n.ma && !NHOM.some(function(x){return x.ma===n.ma;})){ NHOM.push({ma:n.ma,ten:n.ten}); doi=true; } });
  (j&&j.sp||[]).forEach(function(r){
    var p=tim(r.ma);
    if(r.an){ if(p){ SAN_PHAM.splice(SAN_PHAM.indexOf(p),1); doi=true; } return; }
    if(!p){   // mẫu chỉ có trong Sheets: cần có ảnh và nhóm mới hiện được
      if(!r.anh||!r.anh.length||!r.nhom) return;
      p={ma:r.ma,ten:"",nhom:r.nhom,gia:null,mota:"",kt:"",anh:[],chiSheets:true}; SAN_PHAM.push(p); doi=true;
    }
    ["ten","nhom","gia","giaPhu","mota","kt","tinh"].forEach(function(k){ dat(p,k,r[k]); });
    if(r.anh&&r.anh.length&&p.anh.map(function(a){return a[0];}).join()!==r.anh.join()){ p.anh=r.anh.map(function(id,i){return [id,"Ảnh "+(i+1)];}); doi=true; }
  });
  return doi;
};
window.layGiaMoi=function(veLai){
  var api=(window.CAU_HINH||{}).API_URL, luu=null;
  try{ luu=JSON.parse(localStorage.getItem(KHOA)); }catch(e){}
  if(luu && luu.j && apGiaMoi(luu.j)) veLai();
  if(!api || (luu && Date.now()-luu.luc<MOI)) return;
  fetch(api,{method:"POST",body:JSON.stringify({a:"sp"})}).then(function(r){return r.json();}).then(function(j){
    if(!j.sp) return;
    try{ localStorage.setItem(KHOA,JSON.stringify({luc:Date.now(),j:{sp:j.sp,nhom:j.nhom}})); }catch(e){}
    if(apGiaMoi(j)) veLai();
  }).catch(function(){});   // mất mạng: giữ giá đang có
};
})();
