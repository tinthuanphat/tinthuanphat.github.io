/* Bảng "Gửi, tải 360°" của trang phối cảnh: link và mã QR cho khách, ảnh đang xem, ảnh toàn cảnh 360°, tệp 360° xem không cần mạng.
   Lấy phòng tắm đang chọn từ window.PhoiCanh (phoi-canh.js). */
(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); }, P = window.PhoiCanh, bang = $("b-gui"), anhDangXem = null, WEB = "https://tinthuanphat.github.io/";
function bao(t) { $("g-bao").textContent = t; }
function taiVe(b, ten) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = ten; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
function tenTep(duoi) { return "TTP-360-" + P.phong().ma + "-" + P.chon.bc + duoi; }
function chu() { return "Tín Thuận Phát – Phòng tắm " + P.phong().ten + ", xem 360°\n" + P.mon().map(function (m) { return m.ma + " " + m.ten + ": " + m.gia; }).join("\n"); }

/* ---------- Mã QR ---------- */
var tepQr = null;
function layQr() { return tepQr = tepQr || new Promise(function (ok, hong) { var s = document.createElement("script"); s.src = "qr.js"; s.onload = ok; s.onerror = function () { tepQr = null; hong(); }; document.head.appendChild(s); }); }
function veQr(link) {
  return layQr().then(function () {
    var m = window.qrcode(0, "M"); m.addData(link); m.make(); var n = m.getModuleCount(), le = 3, k = 6, c = $("g-qr"), x = c.getContext("2d"); c.width = c.height = (n + le * 2) * k; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#06305f";
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (m.isDark(i, j)) x.fillRect((j + le) * k, (i + le) * k, k, k);
    c.classList.remove("an");
  }).catch(function () { $("g-qr").classList.add("an"); });
}

$("n-gui").onclick = function () {
  P.dungXoay(); anhDangXem = P.anhGui(); var link = P.linkGui(); $("g-url").value = link; $("g-mo").textContent = P.phong().ten + " · " + P.mon().map(function (m) { return m.ma; }).join(", "); bao(""); veQr(link);
  if (bang.showModal) bang.showModal(); else bang.setAttribute("open", "");
};
function dong() { if (bang.close) bang.close(); else bang.removeAttribute("open"); }
$("g-dong").onclick = dong; bang.addEventListener("click", function (e) { if (e.target === bang) dong(); });
$("g-url").onclick = function () { this.select(); };
$("g-chep").onclick = function () {
  var o = $("g-url"), cu = function () { o.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} bao(ok ? "Đã chép link." : "Máy không cho chép tự động. Giữ vào ô link để chép."); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(o.value).then(function () { bao("Đã chép link."); }, cu); else cu();
};
$("g-zalo").onclick = function () { dong(); window.guiZalo({ tieuDe: "Phòng tắm " + P.phong().ten + " 360°", chu: chu(), link: $("g-url").value }); };
$("g-anh").onclick = function () { var a = anhDangXem; dong(); window.guiZalo({ tieuDe: a.tieuDe, chu: a.chu, link: $("g-url").value, tep: function () { return a.tep; } }); };

/* ---------- Ảnh toàn cảnh 360° (4096 × 2048), có thông tin để Facebook, Google Photos nhận là ảnh xoay ---------- */
function toanCanh(mat) {
  var c = document.createElement("canvas"), W = c.width = 4096, H = c.height = 2048, g = c.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!g) throw new Error("webgl");
  var fs = P.DAU + "float kd=v.x*3.14159265,vd=v.y*1.57079633;vec3 k=vec3(sin(kd)*cos(vd),sin(vd),-cos(kd)*cos(vd));" + P.LAY, ct = g.createProgram();
  [[g.VERTEX_SHADER, P.VS], [g.FRAGMENT_SHADER, fs]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[1]); g.compileShader(h); g.attachShader(ct, h); });
  g.linkProgram(ct); if (!g.getProgramParameter(ct, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(ct) || "shader"); g.useProgram(ct);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); var a = g.getAttribLocation(ct, "p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  ["f", "r", "b", "l", "u", "d"].forEach(function (k, i) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, mat[i]); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]].forEach(function (t) { g.texParameteri(g.TEXTURE_2D, t[0], t[1]); }); g.uniform1i(g.getUniformLocation(ct, k), i); });
  g.viewport(0, 0, W, H); g.drawArrays(g.TRIANGLES, 0, 3); var loi = g.getError(); if (loi) throw new Error("webgl " + loi);
  return new Promise(function (ok, hong) { c.toBlob(function (b) { var m = g.getExtension("WEBGL_lose_context"); if (m) m.loseContext(); if (b) ok(b); else hong(new Error("ảnh")); }, "image/jpeg", .92); }).then(function (b) { return b.arrayBuffer(); }).then(function (u) {
    var xmp = "http://ns.adobe.com/xap/1.0/\0" + '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:GPano="http://ns.google.com/photos/1.0/panorama/" GPano:UsePanoramaViewer="True" GPano:ProjectionType="equirectangular" GPano:FullPanoWidthPixels="' + W + '" GPano:FullPanoHeightPixels="' + H + '" GPano:CroppedAreaImageWidthPixels="' + W + '" GPano:CroppedAreaImageHeightPixels="' + H + '" GPano:CroppedAreaLeftPixels="0" GPano:CroppedAreaTopPixels="0" GPano:InitialViewHeadingDegrees="0"/></rdf:RDF></x:xmpmeta>';
    var d = new TextEncoder().encode(xmp), n = d.length + 2, dau = new Uint8Array([0xFF, 0xE1, n >> 8, n & 255]), v = new Uint8Array(u); return new Blob([v.subarray(0, 2), dau, d, v.subarray(2)], { type: "image/jpeg" });   // chèn ngay sau 2 byte mở đầu của JPEG
  });
}

/* ---------- Tệp 360° xem không cần mạng: một trang web gói sẵn sáu mặt phòng, nhãn mã, giá ---------- */
function xemRieng(D) {   // hàm này được chép nguyên văn vào tệp tải về nên không dùng biến bên ngoài
  var c = document.getElementById("c"), g = c.getContext("webgl2", { antialias: false, alpha: false }), n = D.nhin, v = { x: 0, y: 0 }, keo = {}, xa = 0, cham = false, tu = performance.now(), truoc = 0;
  if (!g) { document.getElementById("cho").textContent = "Trình duyệt này không xem được 360°. Mở bằng Chrome hoặc Safari mới."; return; }
  var ct = g.createProgram(); [[g.VERTEX_SHADER, D.VS], [g.FRAGMENT_SHADER, D.FS]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[1]); g.compileShader(h); g.attachShader(ct, h); }); g.linkProgram(ct); g.useProgram(ct);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); var a = g.getAttribLocation(ct, "p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  var con = 6; D.mat.forEach(function (u, i) { var h = new Image(); h.onload = function () { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, h); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]].forEach(function (t) { g.texParameteri(g.TEXTURE_2D, t[0], t[1]); }); g.uniform1i(g.getUniformLocation(ct, "frblud"[i]), i); if (!--con) { document.getElementById("cho").className = "mo"; tu = performance.now(); requestAnimationFrame(ve); } }; h.src = u; });
  function rong() { var t = innerWidth / innerHeight; return Math.min(1.45, t >= 1 ? 2 * Math.atan(Math.tan(.66) / Math.max(1, t / 1.35)) : 2 * Math.atan(Math.tan(.42) / t)) * n.z; }
  var nhan = [].slice.call(document.querySelectorAll("#nhan a"));
  function ve(t) {
    var dt = Math.min(.05, (t - truoc) / 1000); truoc = t; var d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, w = Math.round(W * d), k = Math.round(H * d); if (c.width !== w || c.height !== k) { c.width = w; c.height = k; }
    if (!cham && t - tu > 3500) n.x += dt * .11; if (!Object.keys(keo).length) { n.x += v.x; n.y += v.y; v.x *= .92; v.y *= .92; } n.y = Math.max(-1.3, Math.min(1.2, n.y)); n.z = Math.max(.3, Math.min(1.25, n.z));
    var h = Math.tan(rong() / 2); g.viewport(0, 0, w, k); g.uniform2f(g.getUniformLocation(ct, "g"), n.x, n.y); g.uniform2f(g.getUniformLocation(ct, "s"), h * w / k, h); g.drawArrays(g.TRIANGLES, 0, 3);
    var cx = Math.cos(n.x), sx = Math.sin(n.x), cy = Math.cos(n.y), sy = Math.sin(n.y); D.nhan.forEach(function (o, i) { var x = o.v[0] * cx + o.v[2] * sx, z = -o.v[0] * sx + o.v[2] * cx, y = o.v[1] * cy + z * sy, s = -(z * cy - o.v[1] * sy), px = (x / s / (h * W / H) + 1) * W / 2, py = (1 - y / s / h) * H / 2, co = s > .2 && px > 0 && px < W && py > 0 && py < H; nhan[i].style.visibility = co ? "visible" : "hidden"; if (co) nhan[i].style.transform = "translate(" + px + "px," + py + "px)"; });
    requestAnimationFrame(ve);
  }
  c.onpointerdown = function (e) { cham = true; keo[e.pointerId] = [e.clientX, e.clientY]; xa = 0; v = { x: 0, y: 0 }; try { c.setPointerCapture(e.pointerId); } catch (x) {} };
  c.onpointermove = function (e) { var k = keo[e.pointerId]; if (!k) return; var r = rong() / innerHeight, dx = e.clientX - k[0], dy = e.clientY - k[1]; keo[e.pointerId] = [e.clientX, e.clientY]; var ds = Object.keys(keo); if (ds.length > 1) { var p = keo[ds[0]], q = keo[ds[1]], m = Math.hypot(p[0] - q[0], p[1] - q[1]); if (xa) n.z *= xa / m; xa = m; return; } v = { x: -dx * r, y: dy * r }; n.x += v.x; n.y += v.y; };
  c.onpointerup = c.onpointercancel = function (e) { delete keo[e.pointerId]; xa = 0; };
  c.addEventListener("wheel", function (e) { e.preventDefault(); cham = true; n.z *= Math.exp(e.deltaY * .0011); }, { passive: false });
  addEventListener("keydown", function (e) { var m = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (m) { cham = true; n.x += m[0]; n.y += m[1]; } });
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function thanhJpeg(h) { var c = h; if (!h.getContext) { c = document.createElement("canvas"); c.width = h.naturalWidth; c.height = h.naturalHeight; c.getContext("2d").drawImage(h, 0, 0); } return c.toDataURL("image/jpeg", .94); }
function logo() { return fetch("icon-192.png").then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.readAsDataURL(b); }); }).catch(function () { return ""; }); }
function goiTep(mat, hinhLogo) {
  var mon = P.mon(), nhan = P.nhan(), ten = "Phòng tắm " + P.phong().ten, D = { VS: P.VS, FS: P.FS, mat: mat.map(thanhJpeg), nhin: P.nhinDau(), nhan: nhan }, link = P.linkGui();
  var css = "*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;font-family:'Segoe UI',Roboto,Arial,sans-serif;background:#d9d2c6}canvas{position:fixed;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}a{text-decoration:none;color:inherit}#nhan a{position:fixed;left:-16px;top:-16px;height:32px;padding:0 13px;display:flex;align-items:center;border-radius:16px;background:rgba(22,22,24,.78);border:2px solid #b89a5e;color:#fff;font-weight:700;font-size:13px;visibility:hidden}" +
    ".hieu{position:fixed;left:12px;top:12px;display:flex;gap:8px;align-items:center;background:rgba(3,20,40,.66);color:#fff;border-radius:24px;padding:4px 16px 4px 4px}.hieu img{width:40px;height:40px;border-radius:50%;background:#fff}.hieu b,.hieu small{display:block;line-height:1.25}.hieu b{font-size:13px}.hieu small{font-size:11.5px}" +
    ".chan{position:fixed;left:10px;right:10px;bottom:10px;max-width:760px;margin:auto;background:rgba(255,255,255,.94);border-radius:14px;padding:10px 14px;display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;font-size:13.5px;color:#1b2a3a}.chan b{color:#06305f}.chan i{font-style:normal;color:#d6262e;font-weight:700}.chan .nut{background:#0068ff;color:#fff;border-radius:10px;padding:10px 15px;font-weight:700;margin-left:auto}#cho{position:fixed;inset:0;display:grid;place-items:center;background:#e9e3d8;color:#06305f;font-weight:700;transition:opacity .5s;padding:20px;text-align:center}#cho.mo{opacity:0;pointer-events:none}";
  var html = '<!DOCTYPE html>\n<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(ten) + " 360° – Tín Thuận Phát</title><style>" + css + '</style></head><body><canvas id="c" aria-label="Phòng tắm 360 độ, kéo để nhìn quanh"></canvas><div id="nhan">' +
    nhan.map(function (n) { return '<a target="_blank" rel="noopener" href="' + WEB + "sp/" + encodeURIComponent(n.ma) + '.html">' + esc(n.ma) + "</a>"; }).join("") + '</div><a class="hieu" target="_blank" rel="noopener" href="' + esc(link) + '">' + (hinhLogo ? '<img alt="" src="' + hinhLogo + '">' : "") + "<span><b>TÍN THUẬN PHÁT</b><small>" + esc(ten) + '</small></span></a><div class="chan">' +
    mon.map(function (m) { return "<span><b>" + esc(m.ma) + "</b> <i>" + esc(m.gia) + "</i></span>"; }).join("") + '<a class="nut" target="_blank" rel="noopener" href="https://zalo.me/0788696819">Hỏi shop 0788 696 819</a></div><div id="cho">Đang mở phòng tắm…</div><script>(' + xemRieng.toString() + ")(" + JSON.stringify(D).replace(/</g, "\\u003c") + ");</" + "script></body></html>";
  return new Blob([html], { type: "text/html" });
}
function lam(nut, chuCho, viec, ten) {
  nut.onclick = function () {
    nut.disabled = true; bao(chuCho); setTimeout(function () {
      P.sauMat().then(viec).then(function (b) { taiVe(b, ten()); bao("Đã tải " + ten() + " (" + (b.size / 1048576).toFixed(1).replace(".", ",") + " MB)."); }).catch(function (e) { if (window.console) console.warn(e); bao("Chưa tải được. Kiểm tra mạng rồi bấm lại."); }).then(function () { nut.disabled = false; });
    }, 30);
  };
}
lam($("g-tron"), "Đang ghép ảnh toàn cảnh…", toanCanh, function () { return tenTep(".jpg"); });
lam($("g-tep"), "Đang gói phòng tắm vào tệp…", function (mat) { return logo().then(function (l) { return goiTep(mat, l); }); }, function () { return tenTep(".html"); });
})();
