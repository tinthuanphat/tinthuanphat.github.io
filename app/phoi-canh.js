/* Phối cảnh 360°: đặt bồn cầu, lavabo vào phòng tắm 3D, xoay xem, đổi 8 phong cách.
   Mở bằng phoi-canh.html?bc=CK30&lvb=LD01&pc=japandi&xem=bc . Hàng và phòng nằm ở phoi-canh-mau.js, phoi-canh-phong.js.
   Chỉ vẽ lại khi có thay đổi để đỡ tốn pin. Giá trên trang này luôn là giá bán lẻ. */
import * as T from "./thu-vien/three-ttp.min.js";
import { dungBonCau, dungLavabo, coMau3D } from "./phoi-canh-mau.js";
import { PHONG_CACH, RONG, SAU, CAO, dungPhong, dungKhuLavabo, bongChan } from "./phoi-canh-phong.js";

const $ = id => document.getElementById(id);
const doc = (k, m) => { try { const v = localStorage.getItem("ttb_" + k); return v ? JSON.parse(v) : m; } catch (e) { return m; } };
const ghi = (k, v) => { try { localStorage.setItem("ttb_" + k, JSON.stringify(v)); } catch (e) {} };
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tien = n => Number(n).toLocaleString("vi-VN") + " đ";

/* ---------- Dữ liệu: catalogue + giá lẻ mới nhất app đã lưu từ Google Sheets ---------- */
const moiNhat = {}; ((doc("cache", null) || {}).sp || []).forEach(r => { moiNhat[r.ma] = r; });
const sp = (window.SAN_PHAM || []).filter(p => coMau3D(p.ma) && !(moiNhat[p.ma] || {}).an).map(p => { const m = moiNhat[p.ma] || {}; return { ma: p.ma, ten: m.ten || p.ten, nhom: p.nhom, gia: m.gia !== undefined ? m.gia : p.gia, anh: p.anh[0] && p.anh[0][0], het: m.ton != null ? m.ton <= 0 : m.tinh === "het" }; });
const LOAI = { bc: sp.filter(p => p.nhom !== "LVB"), lvb: sp.filter(p => p.nhom === "LVB") };
const tim = ma => sp.find(p => p.ma === ma);
const q = new URLSearchParams(location.search), phoi = doc("phoi", {}) || {};
const hop = (k, ma) => LOAI[k].some(p => p.ma === ma) ? ma : null;
const chon = {
  bc: hop("bc", q.get("bc")) || hop("bc", phoi.bc) || "CK30",
  lvb: hop("lvb", q.get("lvb")) || hop("lvb", phoi.lvb) || "LD01",
  pc: Math.max(0, PHONG_CACH.findIndex(s => s.ma === (q.get("pc") || doc("phongcach", ""))))
};
let goc = ["bc", "lvb"].includes(q.get("xem")) ? q.get("xem") : "phong", the = goc === "phong" ? "pc" : goc;

// mở từ trang sản phẩm, catalogue thì nút quay lại về đúng trang đó
$("ve").onclick = e => { if (document.referrer.startsWith(location.origin) && history.length > 1 && !/phoi-canh/.test(document.referrer)) { e.preventDefault(); history.back(); } };

/* ---------- Bảng chọn ---------- */
const anhNho = p => '<img loading="lazy" alt="" src="../img/nho/' + esc(p.anh) + '.webp">';
function veDs() {
  document.querySelectorAll("[data-t]").forEach(b => b.setAttribute("aria-selected", b.dataset.t === the));
  $("ds").innerHTML = the === "pc"
    ? PHONG_CACH.map((s, i) => '<button class="o pc" data-i="' + i + '" aria-pressed="' + (i === chon.pc) + '"><img loading="lazy" alt="" src="../img/phoi-canh/' + s.ma + '.webp"><b>' + esc(s.ten) + "</b></button>").join("")
    : LOAI[the].map(p => '<button class="o" data-ma="' + esc(p.ma) + '" aria-pressed="' + (p.ma === chon[the]) + '">' + anhNho(p) + "<b>" + esc(p.ma) + "</b><small>" + (p.gia ? tien(p.gia) : "Liên hệ") + "</small></button>").join("");
  const c = $("ds").querySelector("[aria-pressed=true]"); if (c) { const d = $("ds"); d.scrollLeft = c.offsetLeft - d.offsetLeft - (d.clientWidth - c.offsetWidth) / 2; }
}
function dangChon() { return ["bc", "lvb"].map(k => tim(chon[k])).filter(Boolean); }
function veChot() {
  const ds = dangChon(), tong = ds.reduce((s, p) => s + (p.gia || 0), 0), thieu = ds.some(p => !p.gia), het = ds.filter(p => p.het);
  $("chot-ten").textContent = ds.length ? ds.map(p => p.ma + (p.het ? " (hết hàng)" : "")).join(" + ") : "Chưa chọn mẫu nào";
  $("chot-gia").textContent = !ds.length ? "" : tong ? tien(tong) + (thieu ? " + liên hệ" : "") : "Liên hệ";
  $("n-gio").disabled = !ds.length || het.length === ds.length;
  $("ten-pc").textContent = PHONG_CACH[chon.pc].ten;
  $("n-nap").classList.toggle("an", !(hang.bc && hang.bc.userData.nap));
  document.querySelector('[data-g="bc"]').classList.toggle("an", !chon.bc); document.querySelector('[data-g="lvb"]').classList.toggle("an", !chon.lvb);
}
function luu() {
  phoi.bc = chon.bc; phoi.lvb = chon.lvb; ghi("phoi", Object.assign(doc("phoi", {}) || {}, { bc: chon.bc, lvb: chon.lvb })); ghi("phongcach", PHONG_CACH[chon.pc].ma);
  history.replaceState(null, "", duongDan(location.pathname));
}
function duongDan(goc0) { const u = new URLSearchParams(); if (chon.bc) u.set("bc", chon.bc); if (chon.lvb) u.set("lvb", chon.lvb); u.set("pc", PHONG_CACH[chon.pc].ma); if (goc !== "phong") u.set("xem", goc); return goc0 + "?" + u; }

/* ---------- Khung vẽ ---------- */
const canh = $("canh"); let R;
try { R = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch (e) { R = null; }
const hang = { bc: null, lvb: null };
if (!R) {
  $("cho").innerHTML = '<div>Máy này chưa mở được hình 3D.<p>Thử cập nhật trình duyệt, hoặc <a href="index.html">về app xem ảnh sản phẩm</a>.</p></div>';
  document.querySelectorAll(".goc-nhin,.nut-ben,.goi-y").forEach(e => e.classList.add("an")); veDs(); veChot();
  $("ds").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) chon.pc = +b.dataset.i; else chon[the] = b.dataset.ma; luu(); veDs(); veChot(); };
} else batDau();

function batDau() {
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.0; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const cv = R.domElement; cv.tabIndex = 0; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Phòng tắm 3D. Dùng phím mũi tên để xoay, + và − để phóng to thu nhỏ."); canh.prepend(cv);
  const S = new T.Scene(); S.background = new T.Color(0xe4ded3);
  const cam = new T.PerspectiveCamera(60, 1, .05, 30);
  const den = new T.HemisphereLight(0xffffff, 0xcfc6ba, 1.0); S.add(den);
  const rot = (x, z, tx, ty, tz, i, g, bong) => { const l = new T.SpotLight(0xffffff, i, 0, g, .75, 1.6); l.position.set(x, CAO - .06, z); l.target.position.set(tx, ty, tz); if (bong) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.bias = -.0006; l.shadow.normalBias = .022; l.shadow.camera.near = .2; l.shadow.camera.far = 5; } S.add(l, l.target); return l; };
  const d1 = rot(.35, 1.15, 0, .2, .32, 7.5, .72, true), d2 = rot(0, 1.05, 0, .8, .25, 7, .68, true), d3 = rot(0, 2.2, 0, 0, 1.9, 9, 1.1, false);
  // men sứ, nhựa nắp, crôm
  const v = { su: new T.MeshPhysicalMaterial({ color: 0xe8e8e6, roughness: .10, clearcoat: .6, clearcoatRoughness: .05, envMapIntensity: 1.0 }), nhua: new T.MeshPhysicalMaterial({ color: 0xebebe9, roughness: .20, clearcoat: .3, clearcoatRoughness: .15 }),
    crom: new T.MeshStandardMaterial({ color: 0xe6e6e6, metalness: 1, roughness: .12 }), den: new T.MeshStandardMaterial({ color: 0x2a2a2a, roughness: .5 }), nuoc: new T.MeshStandardMaterial({ color: 0xb9d0d6, roughness: .04 }), kim: null };
  let phong = null, khu = null, bonG = new T.Group(), bong = null, moNap = false; S.add(bonG);

  const boHinh = (g, giu) => g.traverse(o => { if (o.name === "guong") o.dispose(); if (o.geometry && !giu) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
  const pm = new T.PMREMGenerator(R), rt = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: false }), cb = new T.CubeCamera(.05, 20, rt); let mtr = null;
  function chupMoiTruong() { // ảnh phản chiếu trên men sứ, kim loại lấy từ chính căn phòng
    const guong = []; S.traverse(o => { if (o.name === "guong") { guong.push(o); o.visible = false; } }); bonG.visible = false; hienTuong(true);
    const tm = R.toneMapping; R.toneMapping = 0; S.environment = null; den.intensity = 2.4; cb.position.set(0, 1.25, 1.35); cb.update(R, S);
    const m = pm.fromCubemap(rt.texture); if (mtr) mtr.dispose(); mtr = m; S.environment = m.texture; S.environmentIntensity = .80; den.intensity = 1.2; R.toneMapping = tm; bonG.visible = true; guong.forEach(g => g.visible = true);
  }
  function hienTuong(het) {
    const u = phong.userData.nhom, p = cam.position; u.sau.visible = het || p.z > -phong.userData.lui; u.truoc.visible = het || p.z < SAU - .02; u.trai.visible = het || p.x > -RONG / 2 + .02; u.phai.visible = het || p.x < RONG / 2 - .02; u.tran.visible = het || p.y < CAO;
    phong.userData.tam.visible = het || goc === "phong" || (u.phai.visible && u.trai.visible && u.truoc.visible); if (khu) khu.traverse(o => { if (o.name === "guong") o.visible = het || p.z > .05; });
  }
  function datKhu() {
    if (khu) { phong.remove(khu); boHinh(khu); } const s = PHONG_CACH[chon.pc]; v.kim = phong.userData.kim;
    hang.lvb = chon.lvb ? dungLavabo(chon.lvb, v) : null; khu = dungKhuLavabo(s, hang.lvb, phong); phong.add(khu); d2.position.x = s.lv * .85; d2.target.position.x = s.lv * 1.17;
  }
  function datBon() {
    boHinh(bonG); bonG.clear(); hang.bc = chon.bc ? dungBonCau(chon.bc, v) : null;
    if (hang.bc) { bonG.add(hang.bc); const u = hang.bc.userData; bong = bongChan(bonG, u.rong * 1.75, u.dai * 1.5, 0, u.dai * .5, .005); if (u.nap && moNap) u.nap.rotation.x = -1.62; }
    const t = phong && phong.getObjectByName("tranh"); if (t) t.visible = chon.bc !== "CT04";
  }
  function dungLai() { if (phong) { S.remove(phong); boHinh(phong); khu = null; } const s = PHONG_CACH[chon.pc]; phong = dungPhong(s); S.add(phong); [d1, d2, d3].forEach(l => l.color.set(s.nang).lerp(new T.Color(0xffffff), .35)); datKhu(); datBon(); }
  function xong() { R.shadowMap.needsUpdate = true; chupMoiTruong(); R.shadowMap.needsUpdate = true; hienTuong(); veLai(); }

  /* ---------- Góc nhìn ---------- */
  const dk = new T.OrbitControls(cam, cv); dk.enablePan = false; dk.enableDamping = true; dk.dampingFactor = .09; dk.rotateSpeed = .75; dk.maxPolarAngle = 1.54; dk.minPolarAngle = .25; dk.autoRotateSpeed = 1.6; dk.enabled = false; dk.addEventListener("change", () => veLai());
  let nhin = { x: 0, y: 0 }, vt = { x: 0, y: 0 }, phongTo = 1, tuXoay = false, mat = [0, 1.42, 2.5];
  const gioiHan = () => { nhin.y = Math.max(-1.15, Math.min(.9, nhin.y)); phongTo = Math.max(.42, Math.min(1.25, phongTo)); };
  function gocMay() { // màn dọc cần góc rộng hơn để thấy cả bồn lẫn lavabo
    const a = cam.aspect, ng = goc === "phong" ? 1.30 : .62, d = 2 * Math.atan(Math.tan(ng / 2) / a), t = goc === "phong" ? Math.min(1.36, Math.max(.95, d)) : Math.min(.95, Math.max(.60, d));
    cam.fov = t * (goc === "phong" ? phongTo : 1) * 180 / Math.PI; cam.updateProjectionMatrix();
  }
  function datGoc(g, giu) {
    goc = g; if (goc !== "phong" && !chon[goc]) goc = "phong"; document.querySelectorAll("[data-g]").forEach(b => b.setAttribute("aria-pressed", b.dataset.g === goc)); dk.enabled = goc !== "phong"; cv.style.touchAction = "none";
    if (goc === "phong") { cam.position.set(...mat); if (!giu) { nhin = { x: canh.clientWidth < canh.clientHeight * .8 ? -PHONG_CACH[chon.pc].lv * .20 : 0, y: -.12 }; phongTo = 1; } cam.rotation.order = "YXZ"; }
    else {
      const s = PHONG_CACH[chon.pc], u = hang[goc].userData; let c, k, h;
      if (goc === "bc") { c = [0, Math.min(.42, u.cao * .5) + (u.cao > 1 ? .42 : 0), u.dai * .5]; k = u.cao > 1 ? 3.1 : 1.75; h = [-s.lv * .55, .42, 1]; }
      else { const y = khu.userData.ban; c = [s.lv * 1.17, u.loai === "treo" ? y - (chon.lvb === "LT04-CD" ? .30 : .10) : y + .05, .25]; k = chon.lvb === "LT04-CD" ? 1.9 : 1.35; h = [-s.lv * .55, .55, 1]; }
      dk.target.set(...c); dk.minDistance = .45; dk.maxDistance = 3.2; const n = Math.hypot(...h); if (!giu) cam.position.set(c[0] + h[0] / n * k, c[1] + h[1] / n * k, c[2] + h[2] / n * k); dk.autoRotate = tuXoay; dk.update();
    }
    gocMay(); veLai();
  }
  let can = false, truoc = 0;
  function veLai() { if (!can) { can = true; requestAnimationFrame(ve); } }
  function ve(t) {
    can = false; const dt = Math.min(.05, (t - truoc) / 1000 || .016); truoc = t; let tiep = false;
    if (goc === "phong") {
      if (tuXoay && !keo.size) { nhin.x -= dt * .22; tiep = true; }
      if (!keo.size && Math.hypot(vt.x, vt.y) > .00015) { nhin.x += vt.x; nhin.y += vt.y; vt.x *= .92; vt.y *= .92; tiep = true; }
      gioiHan(); cam.rotation.set(nhin.y, nhin.x, 0); gocMay();
    } else { dk.update(dt); if (dk.autoRotate) tiep = true; }
    const n = hang.bc && hang.bc.userData.nap; if (n) { const d = (moNap ? -1.62 : 0) - n.rotation.x; if (Math.abs(d) > .002) { n.rotation.x += d * Math.min(1, dt * 7); R.shadowMap.needsUpdate = true; tiep = true; } }
    hienTuong(); R.render(S, cam); if (tiep) veLai();
  }
  const keo = new Map(); let xa = 0;
  cv.addEventListener("pointerdown", e => { anGoiY(); if (goc !== "phong") return; keo.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); vt = { x: 0, y: 0 }; xa = 0; });
  cv.addEventListener("pointermove", e => {
    if (!keo.has(e.pointerId)) return; const c = keo.get(e.pointerId), dx = e.clientX - c[0], dy = e.clientY - c[1]; keo.set(e.pointerId, [e.clientX, e.clientY]);
    if (keo.size === 2) { const [a, b] = [...keo.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (xa) phongTo *= xa / d; xa = d; } else { const k = cam.fov * Math.PI / 180 / canh.clientHeight; vt = { x: dx * k, y: dy * k }; nhin.x += vt.x; nhin.y += vt.y; }
    veLai();
  });
  const tha = e => { keo.delete(e.pointerId); xa = 0; veLai(); }; cv.addEventListener("pointerup", tha); cv.addEventListener("pointercancel", tha);
  cv.addEventListener("wheel", e => { anGoiY(); if (goc !== "phong") return; e.preventDefault(); phongTo *= Math.exp(e.deltaY * .0011); veLai(); }, { passive: false });
  cv.addEventListener("keydown", e => {
    const m = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key], z = { "+": .9, "=": .9, "-": 1.11 }[e.key]; if (!m && !z) return; e.preventDefault(); anGoiY();
    if (goc === "phong") { if (m) { nhin.x += m[0]; nhin.y += m[1]; } else phongTo *= z; }
    else { const o = cam.position.clone().sub(dk.target); if (m) { o.applyAxisAngle(new T.Vector3(0, 1, 0), -m[0]); o.y = Math.max(.03, o.y + m[1]); } else o.setLength(Math.max(dk.minDistance, Math.min(dk.maxDistance, o.length() * z))); cam.position.copy(dk.target).add(o); }
    veLai();
  });
  const anGoiY = () => { $("goi-y").style.opacity = 0; };
  function co() { const w = canh.clientWidth, h = canh.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; gocMay(); veLai(); }
  new ResizeObserver(co).observe(canh);

  /* ---------- Nút ---------- */
  document.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { if (b.dataset.g !== "phong") { the = b.dataset.g; veDs(); } datGoc(b.dataset.g); luu(); });
  document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { the = b.dataset.t; veDs(); });
  $("ds").onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const lan = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
    if (b.dataset.i !== undefined) { if (+b.dataset.i === chon.pc) return; const cu = PHONG_CACH[chon.pc].lv; chon.pc = +b.dataset.i; $("cho").classList.remove("mo"); veDs(); lan().then(() => { dungLai(); xong(); datGoc(goc, goc !== "lvb" && !(goc === "phong" && cu !== PHONG_CACH[chon.pc].lv)); $("cho").classList.add("mo"); luu(); veChot(); }); return; }
    const k = the; chon[k] = chon[k] === b.dataset.ma ? null : b.dataset.ma; if (k === "bc") datBon(); else datKhu(); xong(); datGoc(goc === "phong" ? "phong" : chon[k] ? k : "phong", goc === "phong"); veDs(); veChot(); luu();
  };
  const nutXoay = b => { tuXoay = b; $("n-xoay").setAttribute("aria-pressed", b); dk.autoRotate = b; anGoiY(); veLai(); };
  $("n-xoay").onclick = () => nutXoay(!tuXoay);
  $("n-nap").onclick = () => { moNap = !moNap; $("n-nap").setAttribute("aria-pressed", moNap); $("n-nap").lastElementChild.textContent = moNap ? "Đóng nắp" : "Mở nắp"; veLai(); };
  $("n-gui").onclick = () => {
    const ds = dangChon(), s = PHONG_CACH[chon.pc]; R.render(S, cam); // vẽ ngay trước khi chép vì khung hình không giữ lại
    const W = 1200, tl = Math.min(1.4, Math.max(.62, cv.height / cv.width)), H = Math.round(W * tl), c = document.createElement("canvas"); c.width = W; c.height = H + 150; const x = c.getContext("2d");
    const k = Math.max(W / cv.width, H / cv.height), w = cv.width * k, h = cv.height * k; x.drawImage(cv, (W - w) / 2, (H - h) / 2, w, h);
    x.fillStyle = "#06305f"; x.fillRect(0, H, W, 150); x.fillStyle = "#fff"; x.font = "bold 38px Arial"; x.fillText(ds.map(p => p.ma + (p.gia ? "  " + tien(p.gia) : "  Liên hệ")).join("   +   ") || s.ten, 36, H + 62);
    x.font = "26px Arial"; x.fillStyle = "#cfe0f5"; x.fillText("Phối cảnh " + s.ten + ", hình 3D tham khảo", 36, H + 112); x.textAlign = "right"; x.fillStyle = "#ffd34d"; x.font = "bold 26px Arial"; x.fillText("Tín Thuận Phát · 0788 696 819", W - 36, H + 112);
    const tep = new Promise(r => c.toBlob(b => r(new File([b], "TTP-phoi-canh-" + s.ma + ".jpg", { type: "image/jpeg" })), "image/jpeg", .9));
    window.guiZalo({ tieuDe: "Phối cảnh " + s.ten, chu: "Tín Thuận Phát – Phối cảnh phòng tắm " + s.ten + "\n" + ds.map(p => p.ma + " " + p.ten + ": " + (p.gia ? tien(p.gia) : "Liên hệ")).join("\n"), link: duongDan(new URL("phoi-canh.html", location.href).href.split("?")[0]), tep: () => tep });
  };

  dungLai(); co(); xong(); datGoc(goc); veDs(); veChot(); luu(); $("cho").classList.add("mo"); setTimeout(anGoiY, 7000);
  window.__pc = { R, S, cam, chon, datGoc, get nhin() { return nhin; }, dat(o) { Object.assign(nhin, o); veLai(); } };
}
$("n-gio").onclick = () => {
  const gio = doc("gio", []) || [], ds = dangChon().filter(p => !p.het); ds.forEach(p => { const g = gio.find(x => x.ma === p.ma); if (g) g.sl++; else gio.push({ ma: p.ma, sl: 1 }); });
  ghi("gio", gio); location.href = "index.html#tab=gio";
};
if (!R) document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { the = b.dataset.t; veDs(); });
