/* Phối cảnh 360°: đứng trong phòng tắm nhìn quanh, đổi 8 phong cách, đổi bồn cầu và lavabo, xoay riêng từng mẫu.
   Mở bằng phoi-canh.html?bc=CK30&lvb=LD01&pc=japandi&xem=bc
   Hình đã kết xuất sẵn (cách làm: scripts/phoi-canh/README.md):
     img/phoi-canh/<phòng>/f,r,b,l,u,d.webp   sáu mặt quanh người đứng, mặt trước (f) có sẵn CK30 + LD01
     img/phoi-canh/<phòng>/<MÃ>.webp          mảnh thay cho từng mẫu, dán vào mặt trước theo khung trong phoi-canh-khung.js
     img/xoay/<MÃ>/00…23.webp                 24 góc của từng mẫu
   Giá trên trang này luôn là giá bán lẻ. */
(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
function doc(k, m) { try { var v = localStorage.getItem("ttb_" + k); return v ? JSON.parse(v) : m; } catch (e) { return m; } }
function ghi(k, v) { try { localStorage.setItem("ttb_" + k, JSON.stringify(v)); } catch (e) {} }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function tien(n) { return Number(n).toLocaleString("vi-VN") + " đ"; }
var PHONG = [["toi-gian", "Hiện Đại Tối Giản", 1], ["sang-trong", "Sang Trọng (Luxury)", -1], ["thien-nhien", "Gần Gũi Thiên Nhiên", -1], ["bac-au", "Bắc Âu (Scandinavian)", -1],
  ["dong-duong", "Đông Dương (Indochine)", -1], ["japandi", "Japandi (Nhật – Bắc Âu)", -1], ["cong-nghiep", "Công Nghiệp (Industrial)", -1], ["resort", "Resort – Thư Giãn", -1]]
  .map(function (p) { return { ma: p[0], ten: p[1], lv: p[2] }; });   // lv: lavabo bên trái (-1) hay phải (1)
var GOC = "../img/phoi-canh/", XOAY = "../img/xoay/", SO_GOC = 24, NEN = { bc: "CK30", lvb: "LD01" }, KHUNG = window.KHUNG_PHOI_CANH || {};

/* ---------- Dữ liệu: catalogue + giá lẻ mới nhất app đã lưu từ Google Sheets ---------- */
var moiNhat = {}; ((doc("cache", null) || {}).sp || []).forEach(function (r) { moiNhat[r.ma] = r; });
var sp = (window.SAN_PHAM || []).filter(function (p) { return (window.MAU_3D || []).indexOf(p.ma) >= 0 && !(moiNhat[p.ma] || {}).an; }).map(function (p) {
  var m = moiNhat[p.ma] || {}; return { ma: p.ma, ten: m.ten || p.ten, nhom: p.nhom, gia: m.gia !== undefined ? m.gia : p.gia, anh: p.anh[0] && p.anh[0][0], het: m.ton != null ? m.ton <= 0 : m.tinh === "het" }; });
var LOAI = { bc: sp.filter(function (p) { return p.nhom !== "LVB"; }), lvb: sp.filter(function (p) { return p.nhom === "LVB"; }) };
function tim(ma) { return sp.filter(function (p) { return p.ma === ma; })[0]; }
function co(k, ma) { return LOAI[k].some(function (p) { return p.ma === ma; }) ? ma : null; }
var q = new URLSearchParams(location.search), phoi = doc("phoi", {}) || {};
var chon = { bc: co("bc", q.get("bc")) || co("bc", phoi.bc) || "CK30", lvb: co("lvb", q.get("lvb")) || co("lvb", phoi.lvb) || "LD01", pc: 0 };
PHONG.forEach(function (p, i) { if (p.ma === (q.get("pc") || doc("phongcach", ""))) chon.pc = i; });
var goc = q.get("xem") === "bc" || q.get("xem") === "lvb" ? q.get("xem") : "phong", the = goc === "phong" ? "pc" : goc;

// mở từ trang sản phẩm, catalogue thì nút quay lại về đúng trang đó
$("ve").onclick = function (e) { if (document.referrer.indexOf(location.origin) === 0 && history.length > 1 && !/phoi-canh/.test(document.referrer)) { e.preventDefault(); history.back(); } };

/* ---------- Bảng chọn ---------- */
function moi(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
function veDs() {
  moi("[data-t]", function (b) { b.setAttribute("aria-selected", b.dataset.t === the); });
  $("ds").innerHTML = the === "pc"
    ? PHONG.map(function (s, i) { return '<button class="o pc" data-i="' + i + '" aria-pressed="' + (i === chon.pc) + '"><img loading="lazy" alt="" src="' + GOC + s.ma + '/nho.webp"><b>' + esc(s.ten) + "</b></button>"; }).join("")
    : LOAI[the].map(function (p) { return '<button class="o" data-ma="' + esc(p.ma) + '" aria-pressed="' + (p.ma === chon[the]) + '"><img loading="lazy" alt="" src="../img/nho/' + esc(p.anh) + '.webp"><b>' + esc(p.ma) + "</b><small>" + (p.gia ? tien(p.gia) : "Liên hệ") + "</small></button>"; }).join("");
  var d = $("ds"), c = d.querySelector("[aria-pressed=true]"); if (c) d.scrollLeft = c.offsetLeft - d.offsetLeft - (d.clientWidth - c.offsetWidth) / 2;
}
function dangChon() { return goc === "phong" ? [tim(chon.bc), tim(chon.lvb)].filter(Boolean) : [tim(chon[goc])]; }
function veChot() {
  var ds = dangChon(), tong = ds.reduce(function (s, p) { return s + (p.gia || 0); }, 0), thieu = ds.some(function (p) { return !p.gia; });
  $("chot-ten").textContent = ds.map(function (p) { return p.ma + (ds.length === 1 && p.ten ? " " + p.ten : "") + (p.het ? " (hết hàng)" : ""); }).join(" + ");
  $("chot-gia").textContent = tong ? tien(tong) + (thieu ? " + liên hệ" : "") : "Liên hệ";
  $("n-gio").disabled = ds.every(function (p) { return p.het; });
  $("ten-pc").textContent = goc === "phong" ? PHONG[chon.pc].ten : dangChon()[0].ma + " " + dangChon()[0].ten;
  moi("[data-g]", function (b) { b.setAttribute("aria-pressed", b.dataset.g === goc); });
}
function duongDan(g) { return g + "?bc=" + chon.bc + "&lvb=" + chon.lvb + "&pc=" + PHONG[chon.pc].ma + (goc === "phong" ? "" : "&xem=" + goc); }
function luu() {
  var p = doc("phoi", {}) || {}; p.bc = chon.bc; p.lvb = chon.lvb; ghi("phoi", p); ghi("phongcach", PHONG[chon.pc].ma); history.replaceState(null, "", duongDan(location.pathname));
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
function moGl() {
  gl = cv.getContext("webgl2", { antialias: false, alpha: false }); if (!gl) return;
  var vs = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}";
  var fs = "#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec2 g,s;uniform sampler2D f,r,b,l,u,d;" +
    "void main(){vec3 k=vec3(v.x*s.x,v.y*s.y,-1.);float a=cos(g.y),c=sin(g.y);k=vec3(k.x,k.y*a-k.z*c,k.y*c+k.z*a);a=cos(g.x);c=sin(g.x);k=vec3(k.x*a-k.z*c,k.y,k.x*c+k.z*a);vec3 m=abs(k);vec2 t;" +
    "vec2 e1,e2;int i;if(m.z>=m.x&&m.z>=m.y){if(k.z<0.){t=vec2(k.x,-k.y)/m.z;i=0;}else{t=vec2(-k.x,-k.y)/m.z;i=2;}}else if(m.x>=m.y){if(k.x>0.){t=vec2(k.z,-k.y)/m.x;i=1;}else{t=vec2(-k.z,-k.y)/m.x;i=3;}}else if(k.y>0.){t=vec2(k.x,-k.z)/m.y;i=4;}else{t=vec2(k.x,k.z)/m.y;i=5;}" +
    "t=t*.5+.5;if(i==0)o=textureLod(f,t,0.);else if(i==1)o=textureLod(r,t,0.);else if(i==2)o=textureLod(b,t,0.);else if(i==3)o=textureLod(l,t,0.);else if(i==4)o=textureLod(u,t,0.);else o=textureLod(d,t,0.);o.a=1.;}";
  ct = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (a) { var h = gl.createShader(a[0]); gl.shaderSource(h, a[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(ct, h); });
  gl.linkProgram(ct); gl.useProgram(ct); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(ct, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  MAT.forEach(function (k, i) { tex[k] = gl.createTexture(); gl.uniform1i(gl.getUniformLocation(ct, k), i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 192, 180, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
}
try { moGl(); } catch (e) { gl = null; if (window.console) console.warn(e); }
cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); });
cv.addEventListener("webglcontextrestored", function () { try { moGl(); } catch (e) { gl = null; } veTruoc().then(taiQuanh); });
function dua(k, h) { if (!gl) return; gl.activeTexture(gl.TEXTURE0 + MAT.indexOf(k)); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, h); }

/* dán mảnh sản phẩm lên mặt trước, mép tan dần để không lộ đường ghép */
function manh(h) {
  var c = document.createElement("canvas"), x = c.getContext("2d"), w = c.width = h.naturalWidth, t = c.height = h.naturalHeight, m = 22; x.drawImage(h, 0, 0); x.globalCompositeOperation = "destination-in";
  [[0, 0, w, 0], [0, 0, 0, t]].forEach(function (d) { var g = x.createLinearGradient(d[0], d[1], d[2], d[3]), l = d[2] || d[3]; g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(m / l, "#000"); g.addColorStop(1 - m / l, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, t); }); return c;
}
var luot = 0;
function veTruoc() {
  var l = ++luot, p = PHONG[chon.pc].ma, can = ["lvb", "bc"].filter(function (k) { return chon[k] !== NEN[k]; }).map(function (k) { return chon[k]; });
  return Promise.all([anh(GOC + p + "/f.webp")].concat(can.map(function (m) { return anh(GOC + p + "/" + m + ".webp"); }))).then(function (a) {
    if (l !== luot) return false; truoc.width = a[0].naturalWidth; truoc.height = a[0].naturalHeight; var x = truoc.getContext("2d"); x.drawImage(a[0], 0, 0);
    can.forEach(function (m, i) { var k = KHUNG[p][m]; x.drawImage(manh(a[i + 1]), k[0], k[1]); }); dua("f", truoc); veLai(); return true;
  });
}
function taiQuanh() { var pc = chon.pc, p = PHONG[pc].ma; return Promise.all(["l", "r", "d", "u", "b"].map(function (k) { return anh(GOC + p + "/" + k + ".webp").then(function (h) { if (pc === chon.pc) { dua(k, h); veLai(); } }).catch(function () {}); })); }
function moPhong(giu) {
  if (!giu) nhin = nhinDau();
  return veTruoc().then(function (ok) { if (ok) { $("cho").classList.add("mo"); taiQuanh(); } }).catch(loiTai);
}

/* ---------- Xoay riêng từng mẫu ---------- */
var khungXoay = [], gocXoay = 0, maXoay = "";
function moXoay() {
  var ma = chon[goc]; if (ma === maXoay) { veLai(); return Promise.resolve(); } maXoay = ma; khungXoay = []; gocXoay = 0; var xong = 0;
  function tai(i) { return anh(XOAY + ma + "/" + ("0" + i).slice(-2) + ".webp").then(function (h) { if (ma !== maXoay) return; khungXoay[i] = h; xong++; $("dang").style.width = xong === SO_GOC ? "0" : xong / SO_GOC * 100 + "%"; veLai(); }); }
  return tai(0).then(function () { $("cho").classList.add("mo"); var thu = []; [2, 3].forEach(function (b) { for (var i = 0; i < SO_GOC; i++) if (i && thu.indexOf(i) < 0 && (b === 3 || i % 4 === 0)) thu.push(i); }); return Promise.all(thu.map(tai)).catch(function () { $("dang").style.width = "0"; }); }, function () { maXoay = ""; loiTai(); });
}

/* ---------- Vẽ ---------- */
var nhin = nhinDau(), vt = { x: 0, y: 0 }, tuXoay = false, can = false, luc = 0, keo = {}, soNgon = 0, xa = 0;
function nhinDau() { return { x: canh.clientWidth < canh.clientHeight * .85 ? PHONG[chon.pc].lv * .23 : 0, y: canh.clientWidth < canh.clientHeight * .85 ? -.16 : -.13, z: 1 }; }
function rong() { var a = canh.clientWidth / Math.max(1, canh.clientHeight); return Math.min(1.45, a >= 1 ? 2 * Math.atan(Math.tan(.66) / Math.max(1, a / 1.35)) : 2 * Math.atan(Math.tan(.42) / a)) * nhin.z; }   // góc nhìn dọc
function veLai() { if (!can) { can = true; requestAnimationFrame(ve); } }
function ve(t) {
  can = false; var dt = Math.min(.05, (t - luc) / 1000 || .016), tiep = false; luc = t;
  if (goc === "phong") {
    if (tuXoay && !soNgon) { nhin.x += dt * .2; tiep = true; }
    if (!soNgon && Math.hypot(vt.x, vt.y) > .0002) { nhin.x += vt.x; nhin.y += vt.y; vt.x *= .92; vt.y *= .92; tiep = true; }
    nhin.z = Math.max(.3, Math.min(1.25, nhin.z)); nhin.y = Math.max(-1.3, Math.min(1.2, nhin.y));
    if (gl) { var h = Math.tan(rong() / 2); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(gl.getUniformLocation(ct, "g"), nhin.x, nhin.y); gl.uniform2f(gl.getUniformLocation(ct, "s"), h * cv.width / cv.height, h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    else vePhang();
  } else {
    if (tuXoay && !soNgon) { gocXoay += dt * 4.5; tiep = true; }
    if (!soNgon && Math.abs(vt.x) > .004) { gocXoay += vt.x; vt.x *= .93; tiep = true; }
    var n = ((Math.round(gocXoay) % SO_GOC) + SO_GOC) % SO_GOC, k = null; for (var d = 0; d < SO_GOC && !k; d++) k = khungXoay[(n + d) % SO_GOC] || khungXoay[(n - d + SO_GOC) % SO_GOC];
    if (k) { var W = cv2.width, H = cv2.height, s = Math.min(W, H) * nhinSp.z, c = Math.max(W, H, s); x2.imageSmoothingQuality = "high"; x2.drawImage(k, 0, 0, 6, k.naturalHeight, 0, (H - s) / 2, (W - s) / 2 + 2, s); x2.drawImage(k, k.naturalWidth - 6, 0, 6, k.naturalHeight, (W + s) / 2 - 2, (H - s) / 2, (W - s) / 2 + 2, s);
      if (H > s) { x2.drawImage(k, 0, 0, k.naturalWidth, 4, 0, 0, W, (H - s) / 2 + 2); x2.drawImage(k, 0, k.naturalHeight - 4, k.naturalWidth, 4, 0, (H + s) / 2 - 2, W, (H - s) / 2 + 2); } x2.drawImage(k, (W - s) / 2, (H - s) / 2, s, s); }
  }
  if (tiep) veLai();
}
var nhinSp = { z: 1 };
function vePhang() { x2.drawImage(truoc, 0, 0, 1, 1); var W = cv2.width, H = cv2.height, s = Math.max(W, H) * 1.05 / nhin.z; x2.drawImage(truoc, (W - s) / 2 + Math.max(-1, Math.min(1, -nhin.x)) * (s - W) / 2, (H - s) / 2, s, s); }   // máy không có WebGL: vẫn xem được mặt trước
function doiCo() { var d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canh.clientWidth * d), h = Math.round(canh.clientHeight * d); if (!w || !h) return; [cv, cv2].forEach(function (c) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }); veLai(); }
if (window.ResizeObserver) new ResizeObserver(doiCo).observe(canh); else addEventListener("resize", doiCo);

/* ---------- Kéo, chụm, lăn chuột, bàn phím ---------- */
function phong(k) { if (goc === "phong") nhin.z *= k; else nhinSp.z = Math.max(1, Math.min(2.4, nhinSp.z / k)); veLai(); }
function anGoiY() { $("goi-y").style.opacity = 0; }
[cv, cv2].forEach(function (c) {
  c.addEventListener("pointerdown", function (e) { anGoiY(); keo[e.pointerId] = [e.clientX, e.clientY]; soNgon = Object.keys(keo).length; try { c.setPointerCapture(e.pointerId); } catch (x) {} vt = { x: 0, y: 0 }; xa = 0; });
  c.addEventListener("pointermove", function (e) {
    var k = keo[e.pointerId]; if (!k) return; var dx = e.clientX - k[0], dy = e.clientY - k[1]; keo[e.pointerId] = [e.clientX, e.clientY];
    if (soNgon === 2) { var a = Object.keys(keo).map(function (i) { return keo[i]; }), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (xa) phong(xa / d); xa = d; return; }
    if (goc === "phong") { var r = rong() / canh.clientHeight; vt = { x: -dx * r, y: dy * r }; nhin.x += vt.x; nhin.y += vt.y; } else { vt = { x: dx / Math.min(canh.clientWidth, 700) * SO_GOC * .9, y: 0 }; gocXoay += vt.x; }
    veLai();
  });
  function tha(e) { delete keo[e.pointerId]; soNgon = Object.keys(keo).length; xa = 0; veLai(); }
  c.addEventListener("pointerup", tha); c.addEventListener("pointercancel", tha);
  c.addEventListener("wheel", function (e) { e.preventDefault(); anGoiY(); phong(Math.exp(e.deltaY * .0011)); }, { passive: false });
  c.addEventListener("dblclick", function () { if (goc === "phong") { nhin.z = nhin.z > .8 ? .5 : 1; } else nhinSp.z = nhinSp.z > 1.2 ? 1 : 1.8; veLai(); });
  c.addEventListener("keydown", function (e) {
    var m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], z = { "+": .9, "=": .9, "-": 1.11 }[e.key]; if (!m && !z) return; e.preventDefault(); anGoiY();
    if (z) phong(z); else { if (goc === "phong") { nhin.x += m[0] * .12; nhin.y += m[1] * .1; } else gocXoay += m[0]; veLai(); }
  });
});

/* ---------- Nút ---------- */
function datGoc(g) {
  goc = g; vt = { x: 0, y: 0 }; nhinSp.z = 1; canh.classList.toggle("sp-xoay", g !== "phong"); cv.classList.toggle("an", g !== "phong" || !gl); cv2.classList.toggle("an", g === "phong" && !!gl);
  $("goi-y").textContent = g === "phong" ? "Kéo để nhìn quanh phòng, chụm hai ngón để phóng to" : "Kéo ngang để xoay sản phẩm 360°"; veChot(); if (g === "phong") veLai(); else moXoay();
}
moi("[data-g]", function (b) { b.onclick = function () { if (b.dataset.g !== "phong") the = b.dataset.g; else if (goc !== "phong") the = "pc"; datGoc(b.dataset.g); if (goc === "phong" && !truoc.dataset.co) moLanDau(); veDs(); luu(); }; });
moi("[data-t]", function (b) { b.onclick = function () { the = b.dataset.t; veDs(); }; });
$("ds").onclick = function (e) {
  var b = e.target.closest("button"); if (!b) return;
  if (b.dataset.i !== undefined) { var cu = PHONG[chon.pc].lv; chon.pc = +b.dataset.i; if (goc !== "phong") datGoc("phong"); var t = setTimeout(function () { $("cho").classList.remove("mo"); }, 250); moPhong(cu === PHONG[chon.pc].lv).then(function () { clearTimeout(t); }); truoc.dataset.co = 1; }
  else { chon[the] = b.dataset.ma; if (goc === "phong") moPhong(true); else { delete truoc.dataset.co; datGoc(the); } }
  veDs(); veChot(); luu();
};
$("n-xoay").onclick = function () { tuXoay = !tuXoay; this.setAttribute("aria-pressed", tuXoay); anGoiY(); veLai(); };
$("n-gui").onclick = function () {
  var ds = dangChon(), s = PHONG[chon.pc], trong = goc === "phong", v = trong && gl ? cv : cv2; ve(performance.now());   // vẽ ngay trước khi chép vì khung WebGL không giữ lại
  var W = 1200, H = Math.round(W * Math.min(1.35, Math.max(.62, v.height / v.width))), c = document.createElement("canvas"); c.width = W; c.height = H + 150; var x = c.getContext("2d"), k = Math.max(W / v.width, H / v.height), w = v.width * k, h = v.height * k; x.imageSmoothingQuality = "high"; x.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
  x.fillStyle = "#06305f"; x.fillRect(0, H, W, 150); x.fillStyle = "#fff"; x.font = "bold 38px Arial"; x.fillText(ds.map(function (p) { return p.ma + "  " + (p.gia ? tien(p.gia) : "Liên hệ"); }).join("   +   "), 36, H + 62);
  x.font = "26px Arial"; x.fillStyle = "#cfe0f5"; x.fillText(trong ? "Phối cảnh " + s.ten + " (tham khảo)" : ds[0].ten, 36, H + 112); x.textAlign = "right"; x.fillStyle = "#ffd34d"; x.font = "bold 26px Arial"; x.fillText("Tín Thuận Phát · 0788 696 819", W - 36, H + 112);
  var tep = new Promise(function (r) { c.toBlob(function (b) { r(new File([b], "TTP-" + (trong ? "phoi-canh-" + s.ma : ds[0].ma) + ".jpg", { type: "image/jpeg" })); }, "image/jpeg", .92); });
  window.guiZalo({ tieuDe: trong ? "Phối cảnh " + s.ten : ds[0].ma, chu: "Tín Thuận Phát" + (trong ? " – Phối cảnh phòng tắm " + s.ten : "") + "\n" + ds.map(function (p) { return p.ma + " " + p.ten + ": " + (p.gia ? tien(p.gia) : "Liên hệ"); }).join("\n"), link: duongDan(location.href.split("?")[0]), tep: function () { return tep; } });
};
$("n-gio").onclick = function () {
  var gio = doc("gio", []) || []; dangChon().filter(function (p) { return !p.het; }).forEach(function (p) { var g = gio.filter(function (x) { return x.ma === p.ma; })[0]; if (g) g.sl++; else gio.push({ ma: p.ma, sl: 1 }); });
  ghi("gio", gio); location.href = "index.html#tab=gio";
};
function moLanDau() { truoc.dataset.co = 1; return moPhong(false); }
veDs(); datGoc(goc); luu(); doiCo(); if (goc === "phong") moLanDau(); setTimeout(anGoiY, 7000);
window.__pc = { chon: chon, get nhin() { return nhin; }, get goc() { return gocXoay; }, get khung() { return khungXoay.filter(Boolean).length; }, dat: function (o) { for (var k in o) nhin[k] = o[k]; veLai(); }, coGl: !!gl };
})();
