/* Phối cảnh 360°: đứng trong phòng tắm nhìn quanh, đổi 9 phong cách, đổi bồn cầu, lavabo, bồn tiểu, gạch ô thoáng, xoay riêng từng mẫu, bấm nhãn mã để mở trang sản phẩm.
   Mở bằng phoi-canh.html?bc=CK30&lvb=LD01&pc=japandi&xem=bc
   Hình đã kết xuất sẵn (cách làm: scripts/phoi-canh/README.md):
     img/phoi-canh/<phòng>/f,r,b,l,u,d.webp   sáu mặt quanh người đứng, có sẵn CK30, LD01, UT15
     img/phoi-canh/<phòng>/<MÃ>.webp          mảnh thay cho từng mẫu, dán vào mặt trước hoặc mặt phải theo khung trong phoi-canh-khung.js (KHONG: không đặt bồn tiểu). Gạch ở tường phải có thêm <MÃ>_f.webp cho phần nằm ở mặt trước
     img/phoi-canh/<phòng>/can/<MÃ>.webp      ảnh cận cảnh sản phẩm trong phòng: hiện trước cho khách nhìn rõ, rồi lùi dần ra cả phòng
     img/xoay/<MÃ>/00…23.webp                 24 góc của từng mẫu
   Giá trên trang này luôn là giá bán lẻ. */
(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
function doc(k, m) { try { var v = localStorage.getItem("ttb_" + k); return v ? JSON.parse(v) : m; } catch (e) { return m; } }
function ghi(k, v) { try { localStorage.setItem("ttb_" + k, JSON.stringify(v)); } catch (e) {} }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function tien(n) { return Number(n).toLocaleString("vi-VN") + " đ"; }
var PHONG = [["da-xam", "Đá Xám Hiện Đại", 1], ["toi-gian", "Hiện Đại Tối Giản", 1], ["sang-trong", "Sang Trọng (Luxury)", -1], ["thien-nhien", "Gần Gũi Thiên Nhiên", -1], ["bac-au", "Bắc Âu (Scandinavian)", -1],
  ["dong-duong", "Đông Dương (Indochine)", -1], ["japandi", "Japandi (Nhật – Bắc Âu)", -1], ["cong-nghiep", "Công Nghiệp (Industrial)", -1], ["resort", "Resort – Thư Giãn", -1]]
  .map(function (p) { return { ma: p[0], ten: p[1], lv: p[2] }; });   // lv: lavabo bên trái (-1) hay phải (1)
var GOC = "../img/phoi-canh/", XOAY = "../img/xoay/", SO_GOC = 24, NEN = { bc: "CK30", lvb: "LD01", ut: "UT15" }, KHONG = "KHONG", KHUNG = window.KHUNG_PHOI_CANH || {};

/* ---------- Dữ liệu: catalogue + giá lẻ mới nhất từ Google Sheets (gia-moi.js) ---------- */
var sp = [], LOAI = {};
function docSp() {
  sp = (window.SAN_PHAM || []).filter(function (p) { return (window.MAU_3D || []).indexOf(p.ma) >= 0; }).map(function (p) { return { ma: p.ma, ten: p.ten, nhom: p.nhom, gia: p.gia, m2: p.vienM2, anh: p.anh[0] && p.anh[0][0], het: p.tinh === "het" }; });
  LOAI = { bc: [], lvb: [], ut: [], gach: [] }; sp.forEach(function (p) { LOAI[p.nhom === "LVB" ? "lvb" : p.nhom === "TIEU" ? "ut" : p.nhom === "BONG" || p.nhom === "GKS" ? "gach" : "bc"].push(p); });
}
docSp();
function tim(ma) { return sp.filter(function (p) { return p.ma === ma; })[0]; }
function co(k, ma) { return LOAI[k].some(function (p) { return p.ma === ma; }) ? ma : null; }
var q = new URLSearchParams(location.search), phoi = doc("phoi", {}) || {};
var NHUNG = q.get("nhung") === "1";   // nằm trong khung sản phẩm (xem-360.js): chỉ có phòng và 9 phong cách
var KHACH = q.get("khach") === "1";   // mở từ link shop gửi: phòng tắm to hết màn hình, có logo, giá, nút hỏi shop
var chon = { bc: co("bc", q.get("bc")) || co("bc", phoi.bc) || "CK30", lvb: co("lvb", q.get("lvb")) || co("lvb", phoi.lvb) || "LD01", ut: q.get("ut") === KHONG || (!q.get("ut") && phoi.ut === KHONG) ? KHONG : co("ut", q.get("ut")) || co("ut", phoi.ut) || "UT15", gach: co("gach", q.get("gach")) || co("gach", phoi.gach), pc: 0 };   // gach: null là dùng gạch riêng của từng phong cách
PHONG.forEach(function (p, i) { if (p.ma === (q.get("pc") || doc("phongcach", ""))) chon.pc = i; });
var goc = ["bc", "lvb", "ut", "gach"].indexOf(q.get("xem")) >= 0 && chon[q.get("xem")] !== KHONG ? q.get("xem") : "phong", the = goc === "phong" ? "pc" : goc;
if (goc === "phong" && co("gach", q.get("gach")) && !q.get("bc")) goc = "gach";   // mở từ một mã gạch: nhìn vào ô gạch, danh sách vẫn là 9 phong cách
function trongPhong() { return goc === "phong" || goc === "gach"; }   // còn lại là xoay riêng 1 mẫu
function gachNay() { return chon.gach || (KHUNG[PHONG[chon.pc].ma] || {}).gach; }
function giaChu(p) { return p.gia ? tien(p.gia) + (p.m2 ? "/viên" : "") : "Liên hệ"; }

// mở từ trang sản phẩm, catalogue thì nút quay lại về đúng trang đó
$("ve").onclick = function (e) { if (document.referrer.indexOf(location.origin) === 0 && history.length > 1 && !/phoi-canh/.test(document.referrer)) { e.preventDefault(); history.back(); } };

/* ---------- Bảng chọn ---------- */
function moi(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
function veDs() {
  moi("[data-g=gach],[data-t=gach]", function (b) { b.classList.toggle("an", !LOAI.gach.length); });
  moi("[data-t]", function (b) { b.setAttribute("aria-selected", b.dataset.t === the); });
  $("ds").innerHTML = the === "pc"
    ? PHONG.map(function (s, i) { return '<button class="o pc" data-i="' + i + '" aria-pressed="' + (i === chon.pc) + '"><img loading="lazy" alt="" src="' + GOC + s.ma + '/nho.webp"><b>' + esc(s.ten) + "</b></button>"; }).join("")
    : LOAI[the].map(function (p) { return '<button class="o" data-ma="' + esc(p.ma) + '" aria-pressed="' + (p.ma === (the === "gach" ? gachNay() : chon[the])) + '"><img loading="lazy" alt="" src="../img/nho/' + esc(p.anh) + '.webp"><b>' + esc(p.ma) + "</b><small>" + giaChu(p) + "</small></button>"; }).join("") + (the === "ut" ? '<button class="o khong" data-ma="' + KHONG + '" aria-pressed="' + (chon.ut === KHONG) + '"><i>Không đặt</i><b>Bỏ bồn tiểu</b><small>&nbsp;</small></button>' : "");
  var d = $("ds"), c = d.querySelector("[aria-pressed=true]"); if (c) { d.scrollLeft = c.offsetLeft - d.offsetLeft - (d.clientWidth - c.offsetWidth) / 2; d.scrollTop = c.offsetTop - d.offsetTop - (d.clientHeight - c.offsetHeight) / 2; }
}
function dangChon() { return goc === "phong" ? [tim(chon.bc), tim(chon.lvb), tim(chon.ut)].filter(Boolean) : [tim(goc === "gach" ? gachNay() : chon[goc])]; }
function veChot() {
  var ds = dangChon(), tong = ds.reduce(function (s, p) { return s + (p.gia || 0); }, 0), thieu = ds.some(function (p) { return !p.gia; });
  $("chot-ten").textContent = ds.map(function (p) { return p.ma + (ds.length === 1 && p.ten ? " " + p.ten : "") + (p.het ? " (hết hàng)" : "") + (goc === "gach" && p.m2 ? " · " + p.m2 + " viên/m²" : ""); }).join(" + ");
  $("n-gio").textContent = goc === "gach" && ds[0].m2 ? "+ Thêm 1 m²" : "+ Thêm vào giỏ";
  $("chot-gia").textContent = goc === "gach" ? giaChu(ds[0]) : tong ? tien(tong) + (thieu ? " + liên hệ" : "") : "Liên hệ";
  $("n-gio").disabled = ds.every(function (p) { return p.het; });
  $("ten-pc").textContent = trongPhong() ? PHONG[chon.pc].ten : dangChon()[0].ma + " " + dangChon()[0].ten;
  moi("[data-g]", function (b) { b.setAttribute("aria-pressed", b.dataset.g === goc); });
}
function duongDan(g) { return g + "?bc=" + chon.bc + "&lvb=" + chon.lvb + "&ut=" + chon.ut + (chon.gach ? "&gach=" + chon.gach : "") + "&pc=" + PHONG[chon.pc].ma + (goc === "phong" ? "" : "&xem=" + goc) + (KHACH ? "&khach=1" : ""); }
function luu() {
  if (NHUNG) { ghi("phongcach", PHONG[chon.pc].ma); return; }
  if (KHACH) { history.replaceState(null, "", duongDan(location.pathname)); return; }   // không đè lên bộ mà người xem đang chọn trong app
  var p = doc("phoi", {}) || {}; p.bc = chon.bc; p.lvb = chon.lvb; p.ut = chon.ut; if (chon.gach) p.gach = chon.gach; ghi("phoi", p); ghi("phongcach", PHONG[chon.pc].ma); history.replaceState(null, "", duongDan(location.pathname));
}

/* ---------- Tải ảnh ---------- */
var khoAnh = {};
function anh(u) {
  if (!khoAnh[u]) khoAnh[u] = new Promise(function (ok, hong) { var i = new Image(); i.onload = function () { (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { ok(i); }); }; i.onerror = function () { delete khoAnh[u]; hong(new Error(u)); }; i.src = u; });
  return khoAnh[u];
}
function loiTai() { $("cho").innerHTML = '<div>Chưa tải được hình.<p>Kiểm tra mạng rồi <a href="">thử lại</a>.</p></div>'; $("cho").classList.remove("mo"); }

/* ---------- Khung vẽ: sáu mặt quanh người đứng (WebGL), ảnh xoay sản phẩm (vẽ 2D) ---------- */
var canh = $("canh"), cv = document.createElement("canvas"), cv2 = document.createElement("canvas"), x2 = cv2.getContext("2d"), gl = null, ct, tex = {}, truoc = document.createElement("canvas");
cv.tabIndex = cv2.tabIndex = 0; [cv, cv2].forEach(function (c) { c.setAttribute("role", "img"); });
cv.setAttribute("aria-label", "Phòng tắm. Dùng phím mũi tên để nhìn quanh, + và − để phóng to thu nhỏ."); cv2.setAttribute("aria-label", "Sản phẩm. Dùng phím mũi tên trái phải để xoay.");
canh.insertBefore(cv2, canh.firstChild); canh.insertBefore(cv, canh.firstChild);
var MAT = ["f", "r", "b", "l", "u", "d"];
var VS = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}",
  LAY = "vec3 m=abs(k);vec2 t;int i;if(m.z>=m.x&&m.z>=m.y){if(k.z<0.){t=vec2(k.x,-k.y)/m.z;i=0;}else{t=vec2(-k.x,-k.y)/m.z;i=2;}}else if(m.x>=m.y){if(k.x>0.){t=vec2(k.z,-k.y)/m.x;i=1;}else{t=vec2(-k.z,-k.y)/m.x;i=3;}}else if(k.y>0.){t=vec2(k.x,-k.z)/m.y;i=4;}else{t=vec2(k.x,k.z)/m.y;i=5;}" +
    "t=t*.5+.5;if(i==0)o=textureLod(f,t,0.);else if(i==1)o=textureLod(r,t,0.);else if(i==2)o=textureLod(b,t,0.);else if(i==3)o=textureLod(l,t,0.);else if(i==4)o=textureLod(u,t,0.);else o=textureLod(d,t,0.);o.a=1.;}",
  DAU = "#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec2 g,s;uniform sampler2D f,r,b,l,u,d;void main(){",
  FS = DAU + "vec3 k=vec3(v.x*s.x,v.y*s.y,-1.);float a=cos(g.y),c=sin(g.y);k=vec3(k.x,k.y*a-k.z*c,k.y*c+k.z*a);a=cos(g.x);c=sin(g.x);k=vec3(k.x*a-k.z*c,k.y,k.x*c+k.z*a);" + LAY;   // LAY: lấy màu theo hướng k từ sáu mặt
function moGl() {
  gl = cv.getContext("webgl2", { antialias: false, alpha: false }); if (!gl) return;
  ct = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (a) { var h = gl.createShader(a[0]); gl.shaderSource(h, a[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(ct, h); });
  gl.linkProgram(ct); gl.useProgram(ct); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(ct, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  MAT.forEach(function (k, i) { tex[k] = gl.createTexture(); gl.uniform1i(gl.getUniformLocation(ct, k), i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 192, 180, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
}
try { moGl(); } catch (e) { gl = null; if (window.console) console.warn(e); }
cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); });
cv.addEventListener("webglcontextrestored", function () { try { moGl(); } catch (e) { gl = null; } veTruoc().then(taiQuanh); });
function dua(k, h) { if (!gl) return; gl.activeTexture(gl.TEXTURE0 + MAT.indexOf(k)); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, h); }

/* dán mảnh sản phẩm lên mặt trước, mép tan dần để không lộ đường ghép */
function manh(h, o, L) {   // cạnh nằm sát mép mặt khối thì giữ nguyên, để liền với mặt bên cạnh
  var c = document.createElement("canvas"), x = c.getContext("2d"), w = c.width = h.naturalWidth, t = c.height = h.naturalHeight, m = 22; x.drawImage(h, 0, 0); x.globalCompositeOperation = "destination-in";
  [[0, 0, w, 0], [0, 0, 0, t]].forEach(function (d, i) { var g = x.createLinearGradient(d[0], d[1], d[2], d[3]), l = d[2] || d[3]; g.addColorStop(0, o[i] <= 0 ? "#000" : "rgba(0,0,0,0)"); g.addColorStop(m / l, "#000"); g.addColorStop(1 - m / l, "#000"); g.addColorStop(1, o[i + 2] >= L ? "#000" : "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, t); }); return c;
}
var luot = 0, phai = document.createElement("canvas");
function matUt() { return (KHUNG[PHONG[chon.pc].ma] || {}).matut || "r"; }
/* ghép 1 mặt: ảnh nền rồi dán các mẫu khác mẫu nền */
function ghep(mat, cv, k) {
  var p = PHONG[chon.pc].ma, can = k.filter(function (n) { return chon[n] !== NEN[n]; }).map(function (n) { return [chon[n], KHUNG[p].khung[chon[n]]]; });
  if (chon.gach && chon.gach !== KHUNG[p].gach) (KHUNG[p].khungach || []).forEach(function (o) { if (o[1] === mat) can.push([chon.gach + o[0], o.slice(2)]); });
  return Promise.all([anh(GOC + p + "/" + mat + ".webp")].concat(can.map(function (m) { return anh(GOC + p + "/" + m[0] + ".webp"); }))).then(function (a) {
    return function () { cv.width = a[0].naturalWidth; cv.height = a[0].naturalHeight; var x = cv.getContext("2d"); x.drawImage(a[0], 0, 0); can.forEach(function (m, i) { x.drawImage(manh(a[i + 1], m[1], cv.width), m[1][0], m[1][1]); }); dua(mat, cv); };
  });
}
function veTruoc() {
  var l = ++luot, viec = [ghep("f", truoc, matUt() === "f" ? ["lvb", "ut", "bc"] : ["lvb", "bc"]), ghep("r", phai, matUt() === "r" ? ["ut"] : [])];
  return Promise.all(viec).then(function (v) { if (l !== luot) return false; v.forEach(function (f) { f(); }); veNhan(); veLai(); return true; });
}
function taiQuanh() { var pc = chon.pc, p = PHONG[pc].ma; return Promise.all(["l", "d", "u", "b"].map(function (k) { return anh(GOC + p + "/" + k + ".webp").then(function (h) { if (pc === chon.pc) { dua(k, h); veLai(); } }).catch(function () {}); })); }
/* ---------- Cận cảnh: sản phẩm rõ nét trước, rồi lùi dần ra cả phòng ---------- */
var can_ = $("can"), canNhan = $("can-nhan"), canAnh = null, canTu = 0, ghim = false, loaiCan = q.get("can") === "lvb" || (q.get("can") === "ut" && chon.ut !== KHONG) ? q.get("can") : goc === "phong" && q.get("lvb") && !q.get("bc") ? "lvb" : goc === "phong" && q.get("ut") && !q.get("bc") ? "ut" : "bc", dc = null, hen = 0, lanCan = 0, sanSang = false;
var IT_DONG = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
function coCan() { return goc === "phong" && ((KHUNG[PHONG[chon.pc].ma] || {}).can || []).indexOf(chon[loaiCan]) >= 0; }
function huong(ma) { var v = ((KHUNG[PHONG[chon.pc].ma] || { nhan: {} }).nhan || {})[ma]; return v ? { x: Math.atan2(v[0], -v[2]) - (loaiCan === "bc" ? .09 : 0), y: Math.atan2(v[1], Math.hypot(v[0], v[2])) - .06, z: .42 } : nhinDau(); }
function hienCan() {   // trả về false nếu chưa có ảnh cận cảnh của mẫu này
  var l = ++lanCan, ma = chon[loaiCan]; clearTimeout(hen); dc = null; canh.classList.toggle("co-can", coCan()); if (!coCan()) { tatCan(); return Promise.resolve(false); }
  return anh(GOC + PHONG[chon.pc].ma + "/can/" + ma + ".webp").then(function (h) {
    if (l !== lanCan || !coCan()) return true;
    canAnh = h; can_.querySelector("img").src = h.src; can_.querySelector("img").alt = ma + " trong phòng tắm " + PHONG[chon.pc].ten; can_.classList.remove("chay"); void can_.offsetWidth; can_.classList.add("hien", "chay"); khoNhan.classList.add("cho-can"); $("n-can").setAttribute("aria-pressed", true); $("cho").classList.add("mo"); canTu = Date.now();
    canNhan.innerHTML = nhanHtml(ma); datCanNhan(); return true;
  }, function () { tatCan(); return false; });
}
function tatCan() { can_.classList.remove("hien"); khoNhan.classList.remove("cho-can"); $("n-can").setAttribute("aria-pressed", false); canAnh = null; }
function dangCan() { return can_.classList.contains("hien"); }
function datCanNhan() {   // nhãn mã ở mép trên bên phải sản phẩm, tính theo phần ảnh đang thấy
  if (!canAnh) return; var W = canh.clientWidth, H = canh.clientHeight, w = canAnh.naturalWidth, h = canAnh.naturalHeight, k = Math.max(W / w, H / h), a = canNhan.firstChild, d = PHONG[chon.pc].lv < 0 ? .77 : .21;
  var x = Math.min(W - 26, Math.max(26, (W - w * k) / 2 + d * w * k)), y = Math.min(H - 80, Math.max(90, (H - h * k) / 2 + .37 * h * k)); a.classList.toggle("trai", x > W - 100); a.style.transform = "translate(" + x + "px," + y + "px)";
}
function lui(nhanh) {   // từ cận cảnh lùi dần ra cả phòng
  clearTimeout(hen); ghim = false; if (!dangCan()) return; var den = nhinDau(); tatCan();
  if (nhanh || IT_DONG) { nhin = den; veLai(); return; } nhin = huong(chon[loaiCan]); dc = { luc: performance.now(), ms: 1200, tu: { x: nhin.x, y: nhin.y, z: nhin.z }, den: den }; veLai();
}
var henX = 0, daCham = false;
function henXoay() { clearTimeout(henX); if ((KHACH || NHUNG) && !daCham && !IT_DONG) henX = setTimeout(function () { if (!daCham && goc === "phong" && !dangCan()) { tuXoay = "nhe"; pha = 0; veLai(); } }, 2500); }   // link gửi khách: nhìn bồn cầu xong thì phòng tự đưa qua đưa lại nhẹ quanh bồn cầu, lavabo, không quay ra tường trống; chạm vào là dừng
function cham() { daCham = true; clearTimeout(henX); if (tuXoay === "nhe") tuXoay = false; }
function henLui() { clearTimeout(hen); if (!ghim && dangCan() && sanSang) hen = setTimeout(function () { if (!ghim) lui(); }, Math.max(0, 1200 - (Date.now() - canTu))); }
function moPhong(giu, thang) {   // thang: ra thẳng cả phòng, không chiếu lại cận cảnh (khi đổi phong cách)
  sanSang = false; if (thang && !ghim && goc === "phong") { lanCan++; clearTimeout(hen); dc = null; canh.classList.toggle("co-can", coCan()); var l1 = luot + 1; return moPhong2(giu).then(function () { if (l1 === luot) { tatCan(); sanSang = true; henXoay(); } }); }
  if (goc === "phong") { var l0 = luot + 1; return Promise.all([hienCan(), moPhong2(giu)]).then(function () { if (l0 === luot) { sanSang = true; henLui(); } }); }
  return moPhong2(giu).then(function () { sanSang = true; });
}
function moPhong2(giu) {
  if (!giu) nhin = goc === "gach" ? nhinGach() : nhinDau();
  return veTruoc().then(function (ok) { if (ok) { $("cho").classList.add("mo"); taiQuanh().then(taiKe); } }).catch(loiTai);
}

/* ---------- Xoay riêng từng mẫu ---------- */
var khungXoay = [], gocXoay = 0, maXoay = "", chieu = 1;
// hàng gắn tường (lavabo treo, bồn tiểu, bồn xổm két treo): ảnh chỉ quay qua lại trước tường, không vòng ra lưng tường
function ganTuong(ma) { return /^(LT|LV|UT|CT)/.test(ma); }
function gocDau(ma) { return ganTuong(ma) ? 8 : 0; }
function moXoay() {
  var ma = chon[goc]; if (ma === maXoay) { veLai(); return Promise.resolve(); } maXoay = ma; khungXoay = []; gocXoay = gocDau(ma); chieu = 1; var xong = 0, dau = gocDau(ma);
  function tai(i) { return anh(XOAY + ma + "/" + ("0" + i).slice(-2) + ".webp").then(function (h) { if (ma !== maXoay) return; khungXoay[i] = h; xong++; $("dang").style.width = xong === SO_GOC ? "0" : xong / SO_GOC * 100 + "%"; veLai(); }); }
  return tai(dau).then(function () { $("cho").classList.add("mo"); sanSang = true; var thu = []; [2, 3].forEach(function (b) { for (var i = 0; i < SO_GOC; i++) if (i !== dau && thu.indexOf(i) < 0 && (b === 3 || i % 4 === 0)) thu.push(i); }); return Promise.all(thu.map(tai)).catch(function () { $("dang").style.width = "0"; }); }, function () { maXoay = ""; loiTai(); });
}

/* ---------- Nhãn mã trên từng sản phẩm trong phòng ---------- */
var nhan = [], khoNhan = $("nhan");
function veNhan() {
  var k = KHUNG[PHONG[chon.pc].ma] || { nhan: {} }; khoNhan.innerHTML = "";
  nhan = [chon.bc, chon.lvb, chon.ut, gachNay()].map(function (m, i) { return [m, i === 3 ? k.nhangach || k.nhan[m] : k.nhan[m]]; }).filter(function (m) { return m[1]; }).map(function (n) {
    var m = n[0];
    var t = document.createElement("div"); t.innerHTML = nhanHtml(m); var a = t.firstChild; a.dataset.nhan = m;
    khoNhan.appendChild(a); return { a: a, v: n[1] };
  });
}
function nhanHtml(m) {
  var p = (window.SAN_PHAM || []).filter(function (x) { return x.ma === m; })[0] || {};
  return '<a' + (NHUNG ? ' target="_top"' : "") + ' href="../sp/' + encodeURIComponent(m) + '.html" aria-label="' + esc(m + " " + (p.ten || "") + (p.gia ? ", " + tien(p.gia) : "") + ". Xem sản phẩm") + '"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.600l-1.200 1.200M14 10a4.500 4.500 0 0 0-6.400 0l-3 3A4.500 4.500 0 0 0 11 19.400l1.200-1.200"/></svg></i><span>' + esc(m) + "</span></a>";
}
function datNhan() {   // chiếu điểm 3D ra màn hình theo hướng đang nhìn
  var W = canh.clientWidth, H = canh.clientHeight, h = Math.tan(rong() / 2), cx = Math.cos(nhin.x), sx = Math.sin(nhin.x), cy = Math.cos(nhin.y), sy = Math.sin(nhin.y);
  nhan.forEach(function (n) {
    var x = n.v[0] * cx + n.v[2] * sx, z = -n.v[0] * sx + n.v[2] * cx, y = n.v[1] * cy + z * sy, s = -(z * cy - n.v[1] * sy), px = (x / s / (h * W / H) + 1) * W / 2, py = (1 - y / s / h) * H / 2;
    var hien = s > .2 && px > -10 && px < W + 10 && py > 0 && py < H; n.a.style.visibility = hien ? "visible" : "hidden"; if (!hien) return;
    var du = px - 17 + (n.w = n.w || n.a.offsetWidth) - (W - 4); n.a.classList.toggle("trai", du > 34); if (du > 0 && du <= 34) px -= du;   // sát mép phải: nhích nhãn vào một chút, chỉ lật sang trái khi hết chỗ, để không che bồn cầu
    n.a.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px)";
  });
}

/* ---------- Vẽ ---------- */
var nhin = nhinDau(), vt = { x: 0, y: 0 }, tuXoay = false, pha = 0, can = false, luc = 0, keo = {}, soNgon = 0, xa = 0;
function nhinGach() { var v = (KHUNG[PHONG[chon.pc].ma] || {}).tamgach; return v ? { x: Math.atan2(v[0], -v[2]), y: Math.atan2(v[1], Math.hypot(v[0], v[2])), z: canh.clientWidth < canh.clientHeight * .85 ? .58 : .48 } : nhinDau(); }   // nhìn thẳng vào ô gạch
function nhinDau() { var doc = canh.clientWidth < canh.clientHeight * .85; if (canh.clientWidth > canh.clientHeight * 1.9) return { x: PHONG[chon.pc].lv * .07, y: -.335, z: .72 }; return { x: PHONG[chon.pc].lv * (doc ? .10 : .07), y: doc ? -.32 : canh.clientHeight < 420 ? -.30 : -.28, z: doc ? .80 : .70 }; }
function rong() { var a = canh.clientWidth / Math.max(1, canh.clientHeight); return Math.min(1.45, a >= 1 ? 2 * Math.atan(Math.tan(.66) / Math.max(1, a / 1.35)) : 2 * Math.atan(Math.tan(.42) / a)) * nhin.z; }   // góc nhìn dọc
function veLai() { if (!can) { can = true; requestAnimationFrame(ve); } }
function ve(t) {
  can = false; var dt = Math.min(.05, (t - luc) / 1000 || .016), tiep = false; luc = t;
  if (trongPhong()) {
    if (dc) { var u = Math.min(1, (t - dc.luc) / dc.ms); u = u < 0 ? 0 : u; var e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; ["x", "y", "z"].forEach(function (k) { nhin[k] = dc.tu[k] + (dc.den[k] - dc.tu[k]) * e; }); if (u >= 1) { dc = null; henXoay(); } tiep = true; }
    if (tuXoay && !soNgon && !dc && !dangCan()) { if (tuXoay === "nhe") { pha += dt * .25; nhin.x += dt * .11 * Math.cos(pha); } else nhin.x += dt * .2; tiep = true; }
    if (!soNgon && Math.hypot(vt.x, vt.y) > .0002) { nhin.x += vt.x; nhin.y += vt.y; vt.x *= .92; vt.y *= .92; tiep = true; }
    nhin.z = Math.max(.3, Math.min(1.25, nhin.z)); nhin.y = Math.max(-1.3, Math.min(1.2, nhin.y));
    if (gl) { var h = Math.tan(rong() / 2); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(gl.getUniformLocation(ct, "g"), nhin.x, nhin.y); gl.uniform2f(gl.getUniformLocation(ct, "s"), h * cv.width / cv.height, h); gl.drawArrays(gl.TRIANGLES, 0, 3); datNhan(); }
    else vePhang();
  } else {
    if (tuXoay && !soNgon) { gocXoay += dt * (ganTuong(maXoay) ? 6 * chieu : 4.5); tiep = true; }
    if (!soNgon && Math.abs(vt.x) > .004) { gocXoay += vt.x; vt.x *= .93; tiep = true; }
    if (ganTuong(maXoay)) { if (gocXoay >= SO_GOC - 1) { gocXoay = SO_GOC - 1; chieu = -1; vt.x = 0; } else if (gocXoay <= 0) { gocXoay = 0; chieu = 1; vt.x = 0; } }
    var n = ((Math.round(gocXoay) % SO_GOC) + SO_GOC) % SO_GOC, k = null; for (var d = 0; d < SO_GOC && !k; d++) k = khungXoay[(n + d) % SO_GOC] || khungXoay[(n - d + SO_GOC) % SO_GOC];
    if (k) {   // ảnh vuông nằm giữa, nền phòng chụp kéo dài ra bốn phía cho kín khung (chừa chỗ cho hàng nút trên dưới)
      var W = cv2.width, H = cv2.height, n0 = ganTuong(maXoay) ? 320 : 40, m = k.nen, le = (canh.clientWidth < 860 ? 50 : 24) * W / canh.clientWidth, s = Math.min(W, H - 2 * le) * nhinSp.z, X = (W - s) / 2, Y = (H - s) / 2, a = Math.max(0, X), b = Math.max(0, Y);
      if (!m) { m = k.nen = document.createElement("canvas"); m.width = m.height = n0; var xm = m.getContext("2d"); xm.imageSmoothingQuality = "high"; xm.drawImage(k, 0, 0, n0, n0); }
      x2.imageSmoothingQuality = "high"; [[0, 1, 0, a + 1], [0, n0, X, s], [n0 - 1, 1, X + s - 1, a + 1]].forEach(function (u) { [[0, 1, 0, b + 1], [0, n0, Y, s], [n0 - 1, 1, Y + s - 1, b + 1]].forEach(function (v) { if (u[3] > 1 && v[3] > 1 && !(u[1] > 1 && v[1] > 1)) x2.drawImage(m, u[0], v[0], u[1], v[1], u[2], v[2], u[3], v[3]); }); });
      x2.drawImage(k, X, Y, s, s);
    }
  }
  if (tiep) veLai();
}
var nhinSp = { z: 1 };
function vePhang() { x2.drawImage(truoc, 0, 0, 1, 1); var W = cv2.width, H = cv2.height, s = Math.max(W, H) * 1.05 / nhin.z; x2.drawImage(truoc, (W - s) / 2 + Math.max(-1, Math.min(1, -nhin.x)) * (s - W) / 2, (H - s) / 2, s, s); }   // máy không có WebGL: vẫn xem được mặt trước
function doiCo() { var d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canh.clientWidth * d), h = Math.round(canh.clientHeight * d); if (!w || !h) return; [cv, cv2].forEach(function (c) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }); datCanNhan(); veLai(); }
if (window.ResizeObserver) new ResizeObserver(doiCo).observe(canh); else addEventListener("resize", doiCo);

/* ---------- Kéo, chụm, lăn chuột, bàn phím ---------- */
function phong(k) { dc = null; if (trongPhong()) nhin.z *= k; else nhinSp.z = Math.max(1, Math.min(2.4, nhinSp.z / k)); veLai(); }
function anGoiY() { cham(); $("goi-y").style.opacity = 0; }
[cv, cv2].forEach(function (c) {
  c.addEventListener("pointerdown", function (e) { anGoiY(); dc = null; keo[e.pointerId] = [e.clientX, e.clientY]; soNgon = Object.keys(keo).length; try { c.setPointerCapture(e.pointerId); } catch (x) {} vt = { x: 0, y: 0 }; xa = 0; });
  c.addEventListener("pointermove", function (e) {
    var k = keo[e.pointerId]; if (!k) return; var dx = e.clientX - k[0], dy = e.clientY - k[1]; keo[e.pointerId] = [e.clientX, e.clientY];
    if (soNgon === 2) { var a = Object.keys(keo).map(function (i) { return keo[i]; }), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (xa) phong(xa / d); xa = d; return; }
    if (trongPhong()) { var r = rong() / canh.clientHeight; vt = { x: -dx * r, y: dy * r }; nhin.x += vt.x; nhin.y += vt.y; } else { vt = { x: dx / Math.min(canh.clientWidth, 700) * SO_GOC * .9, y: 0 }; gocXoay += vt.x; }
    veLai();
  });
  function tha(e) { delete keo[e.pointerId]; soNgon = Object.keys(keo).length; xa = 0; veLai(); }
  c.addEventListener("pointerup", tha); c.addEventListener("pointercancel", tha);
  c.addEventListener("wheel", function (e) { if (NHUNG) return;   // để lăn chuột cuộn khung sản phẩm
    e.preventDefault(); anGoiY(); phong(Math.exp(e.deltaY * .0011)); }, { passive: false });
  c.addEventListener("dblclick", function () { if (trongPhong()) { nhin.z = nhin.z > .8 ? .5 : 1; } else nhinSp.z = nhinSp.z > 1.2 ? 1 : 1.8; veLai(); });
  c.addEventListener("keydown", function (e) {
    var m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], z = { "+": .9, "=": .9, "-": 1.11 }[e.key]; if (!m && !z) return; e.preventDefault(); anGoiY(); dc = null;
    if (z) phong(z); else { if (trongPhong()) { nhin.x += m[0] * .12; nhin.y += m[1] * .1; } else gocXoay += m[0]; veLai(); }
  });
});

/* ---------- Nút ---------- */
function datGoc(g) {
  goc = g; dc = null; if (g !== "phong") { clearTimeout(hen); ghim = false; lanCan++; tatCan(); canh.classList.remove("co-can"); } else canh.classList.toggle("co-can", coCan()); vt = { x: 0, y: 0 }; nhinSp.z = 1; canh.classList.toggle("sp-xoay", !trongPhong()); cv.classList.toggle("an", !trongPhong() || !gl); cv2.classList.toggle("an", trongPhong() && !!gl); khoNhan.classList.toggle("an", !trongPhong() || !gl); document.querySelector("[data-g=ut]").disabled = chon.ut === KHONG;
  $("goi-y").textContent = trongPhong() ? NHUNG ? "Kéo ngang để nhìn quanh phòng" : "Kéo để nhìn quanh phòng, chụm hai ngón để phóng to" : "Kéo ngang để xoay sản phẩm 360°"; veChot(); if (trongPhong()) veLai(); else moXoay();
}
moi("[data-g]", function (b) { b.onclick = function () { if (b.dataset.g !== "phong") the = b.dataset.g; else if (goc !== "phong") the = "pc"; datGoc(b.dataset.g); if (trongPhong()) { if (!truoc.dataset.co) moLanDau(); else if (dangCan()) lui(); else { nhin = goc === "gach" ? nhinGach() : nhinDau(); veLai(); } } veDs(); luu(); }; });
moi("[data-t]", function (b) { b.onclick = function () { the = b.dataset.t; veDs(); }; });
$("ds").onclick = function (e) {
  var b = e.target.closest("button"); if (!b) return;
  if (b.dataset.i !== undefined) { var cu = PHONG[chon.pc].lv; chon.pc = +b.dataset.i; if (!trongPhong()) datGoc("phong"); var t = setTimeout(function () { $("cho").classList.remove("mo"); }, 700); moPhong(goc !== "gach" && cu === PHONG[chon.pc].lv, true).then(function () { clearTimeout(t); }); truoc.dataset.co = 1; }
  else { var cuGoc = goc; chon[the] = b.dataset.ma; if (the === "ut" && chon.ut === KHONG && goc !== "phong") { datGoc("phong"); moLanDau(); } else if (the === "gach") { var xoay = goc !== "gach"; datGoc("gach"); if (xoay) moLanDau(); else moPhong(true); } else if (trongPhong()) { if (b.dataset.ma !== KHONG) loaiCan = the; else if (loaiCan === "ut") loaiCan = "bc"; datGoc("phong"); moPhong(cuGoc === "phong"); } else { delete truoc.dataset.co; datGoc(the); } }
  veDs(); veChot(); luu();
};
/* tải trước phòng khách sắp bấm (rê chuột, chạm ngón tay) và phòng kế bên, để bấm là ra ngay */
function taiTruoc(i) { var s = PHONG[i]; if (s && i !== chon.pc) ["f", "r"].forEach(function (k) { anh(GOC + s.ma + "/" + k + ".webp").catch(function () {}); }); }
["pointerover", "pointerdown"].forEach(function (k) { $("ds").addEventListener(k, function (e) { var b = e.target.closest("[data-i]"); if (b) taiTruoc(+b.dataset.i); }); });
function taiKe() { if (!trongPhong() || (navigator.connection && navigator.connection.saveData)) return; taiTruoc((chon.pc + 1) % PHONG.length); taiTruoc((chon.pc + PHONG.length - 1) % PHONG.length); }
$("n-can").onclick = function () { anGoiY(); if (dangCan()) lui(); else { ghim = true; hienCan(); } };
can_.addEventListener("pointerdown", function (e) { if (!e.target.closest("a")) lui(); });
$("n-xoay").onclick = function () { if (dangCan()) lui(true); tuXoay = !tuXoay; this.setAttribute("aria-pressed", tuXoay); anGoiY(); veLai(); };
/* ảnh đang xem, kèm mã, giá, tên shop ở chân ảnh */
function anhGui() {
  var ds = dangChon(), s = PHONG[chon.pc], trong = trongPhong(), v = trong && canAnh ? canAnh : trong && gl ? cv : cv2; ve(performance.now());   // vẽ ngay trước khi chép vì khung WebGL không giữ lại
  var W = 1200, H = Math.round(W * Math.min(1.35, Math.max(.62, v.height / v.width))), c = document.createElement("canvas"); c.width = W; c.height = H + 150; var x = c.getContext("2d"), k = Math.max(W / v.width, H / v.height), w = v.width * k, h = v.height * k; x.imageSmoothingQuality = "high"; x.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
  x.fillStyle = "#06305f"; x.fillRect(0, H, W, 150); x.fillStyle = "#fff"; x.font = "bold 38px Arial"; x.fillText(ds.map(function (p) { return p.ma + "  " + giaChu(p); }).join("   +   "), 36, H + 62);
  x.font = "26px Arial"; x.fillStyle = "#cfe0f5"; x.fillText(trong ? "Phối cảnh " + s.ten + " (tham khảo)" : ds[0].ten, 36, H + 112); x.textAlign = "right"; x.fillStyle = "#ffd34d"; x.font = "bold 26px Arial"; x.fillText("Tín Thuận Phát · 0788 696 819", W - 36, H + 112);
  var tep = new Promise(function (r) { c.toBlob(function (b) { r(new File([b], "TTP-" + (trong ? "phoi-canh-" + s.ma : ds[0].ma) + ".jpg", { type: "image/jpeg" })); }, "image/jpeg", .92); });
  return { tep: tep, tieuDe: trong ? "Phối cảnh " + s.ten : ds[0].ma, chu: "Tín Thuận Phát" + (trong ? " – Phối cảnh phòng tắm " + s.ten : "") + "\n" + ds.map(function (p) { return p.ma + " " + p.ten + ": " + giaChu(p); }).join("\n") };
}
/* link gửi khách: trang 360/<phòng>-<MÃ>.html có sẵn ảnh xem trước cho Zalo, Facebook, rồi mở đúng phòng tắm này */
function linkGui() {
  var chinh = goc === "phong" ? loaiCan : goc === "gach" ? "bc" : goc; if (chon[chinh] === KHONG) chinh = "bc";   // món đang được nhìn rõ nhất thì đứng tên link
  var them = ["bc", "lvb", "ut"].filter(function (k) { return k !== chinh; }).map(function (k) { return k + "=" + chon[k]; }).join("&") + (chon.gach ? "&gach=" + chon.gach : "") + (goc === "phong" ? "" : "&xem=" + goc);
  return new URL("../360/" + PHONG[chon.pc].ma + "-" + encodeURIComponent(chon[chinh]) + ".html?" + them, location.href).href;
}
/* sáu mặt của phòng đang chọn, theo thứ tự f r b l u d */
function sauMat() {
  var p = PHONG[chon.pc].ma; return veTruoc().then(function () { return Promise.all(["b", "l", "u", "d"].map(function (k) { return anh(GOC + p + "/" + k + ".webp"); })); }).then(function (a) { return [truoc, phai].concat(a); });
}
function toanManHinh() { var d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { var e = d.documentElement; (e.requestFullscreen || e.webkitRequestFullscreen).call(e); } }
if (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) { $("n-to").classList.remove("an"); $("n-to").onclick = toanManHinh; }
if (NHUNG) { document.body.classList.add("nhung"); if (goc === "phong" || goc === "gach") the = "pc"; else document.body.classList.add("nhung-don"); }
if (KHACH) { document.body.classList.add("khach"); the = goc === "phong" ? "pc" : the; $("n-doi").onclick = function () { cham(); document.body.classList.toggle("doi-mau"); if (!document.body.classList.contains("doi-mau")) the = "pc"; else the = "bc"; this.textContent = the === "pc" ? "Đổi mẫu" : "Xong"; veDs(); }; }
/* dùng cho phoi-canh-gui.js */
window.PhoiCanh = { VS: VS, DAU: DAU, FS: FS, LAY: LAY, chon: chon, anhGui: anhGui, linkGui: linkGui, sauMat: sauMat, nhinDau: nhinDau, dungXoay: cham,
  phong: function () { return PHONG[chon.pc]; }, mon: function () { return [chon.bc, chon.lvb, chon.ut].map(tim).filter(Boolean).map(function (p) { return { ma: p.ma, ten: p.ten, gia: giaChu(p) }; }); },
  nhan: function () { return nhan.map(function (n) { return { ma: n.a.dataset.nhan, v: n.v }; }); } };
$("n-gio").onclick = function () {
  var gio = doc("gio", []) || []; dangChon().filter(function (p) { return !p.het; }).forEach(function (p) { var g = gio.filter(function (x) { return x.ma === p.ma; })[0]; var n = p.m2 || 1; if (g) g.sl += n; else gio.push({ ma: p.ma, sl: n }); });
  ghi("gio", gio); location.href = "index.html#tab=gio";
};
function moLanDau() { truoc.dataset.co = 1; return moPhong(false); }
veDs(); datGoc(goc); luu(); doiCo(); if (trongPhong()) moLanDau(); setTimeout(function () { $("goi-y").style.opacity = 0; }, 7000);
if (window.layGiaMoi) layGiaMoi(function () { docSp(); ["bc", "lvb", "ut", "gach"].forEach(function (k) { if (chon[k] && chon[k] !== KHONG && !co(k, chon[k])) { chon[k] = k === "gach" ? null : (LOAI[k][0] || {}).ma; if (trongPhong()) moPhong(true); } }); veDs(); veChot(); });
window.__pc = { chon: chon, lui: lui, get can() { return dangCan(); }, get san() { return sanSang; }, get dangLui() { return !!dc; }, get nhin() { return nhin; }, get goc() { return gocXoay; }, get khung() { return khungXoay.filter(Boolean).length; }, dat: function (o) { for (var k in o) nhin[k] = o[k]; veLai(); }, coGl: !!gl };
})();
