/* Phòng tắm 3D theo 8 phong cách (Phối cảnh 360°). Mọi vân gạch, gỗ, đá đều vẽ bằng mã nên không phải tải ảnh.
   Phòng rộng 3,5 m, sâu 3,2 m, cao 2,6 m. Bồn cầu đặt giữa tường sau (x = 0, z = 0). */
import * as T from "./thu-vien/three-ttp.min.js";
export const RONG = 3.5, SAU = 3.2, CAO = 2.6;
const NR = RONG / 2;

/* ---------- 8 phong cách ----------
   lv: lavabo bên trái (-1) hay phải (1). giua: mảng tường sau bồn cầu. ben: hai mảng còn lại. */
export const PHONG_CACH = [
  { ma: "toi-gian", ten: "Hiện Đại Tối Giản", tuong: "gachXam", san: "gachSang", tran: 0xf1eee9, lv: 1, tam: "sau",
    trai: "vuon", phai: "kin", guong: { kieu: "tron", vien: 0xb9b2a6, led: 1 }, tu: { kieu: "treo", go: "goOcCho", mat: "daXam" }, kim: "den", khung: 0x2c2c2c, chau: ["la", "la"], cua: 0x8b8378, nang: 0xfff3e2 },
  { ma: "sang-trong", ten: "Sang Trọng (Luxury)", tuong: "gachBe", san: "cam", tran: 0xf6efe4, lv: -1, giua: { vl: "cam", r: .62, led: 1 }, ke: 1,
    trai: "cuakinh", phai: "kin", guong: { kieu: "vuong", vien: 0xb98d4a, led: 1 }, tu: { kieu: "treo", go: "goOcCho", mat: "cam" }, kim: "vang", khung: 0x5a4632, chau: ["la"], cay: ["la"], cua: 0x6b4c30, nang: 0xffe9cc },
  { ma: "thien-nhien", ten: "Gần Gũi Thiên Nhiên", tuong: "gachXanh", san: "gachReu", tran: 0xe9ebe2, lv: -1, giua: { vl: "gachXanh", r: .70, led: 1 }, ke: 2,
    trai: "vuon", phai: "kin", guong: { kieu: "vuong", vien: 0x2c2f2a, led: 1 }, tu: { kieu: "treo", go: "goSoi", mat: "goSoi" }, kim: "den", khung: 0x20241f, chau: ["la", "duong"], cay: ["co"], cua: 0x5b4934, nang: 0xf6ffe9 },
  { ma: "bac-au", ten: "Bắc Âu (Scandinavian)", tuong: "vuaBe", san: "gachSang", tran: 0xfaf6ef, lv: -1, nan: "phai", ru: 1,
    trai: "cuakinh", phai: "cuaso", guong: { kieu: "tron", vien: 0xa87c4c, led: 1 }, tu: { kieu: "treo", go: "goSoi", mat: "daSang" }, kim: "vang", khung: 0x9a7650, chau: ["la"], cay: ["co"], cua: 0xb58e62, nang: 0xfff4e4 },
  { ma: "dong-duong", ten: "Đông Dương (Indochine)", tuong: "vuaBe", san: "bong", tran: 0xf5efe3, lv: -1, chanTuong: 0x231c17, dam: 0x2a211a, tranh: 1,
    trai: "vuon", phai: "cuaden", guong: { kieu: "vom", vien: 0x241b15 }, tu: { kieu: "may", go: "goDen", mat: "goDen" }, den: "long", kim: "den", khung: 0x241b15, chau: ["la", "hoa"], cay: ["co"], cua: 0x2a1f18, nang: 0xffedd0 },
  { ma: "japandi", ten: "Japandi (Nhật – Bắc Âu)", tuong: "vuaBe", san: "gachSang", tran: 0xf6f0e6, lv: -1, giua: { vl: "beTong", r: .62, led: 1 }, nan: "hai",
    trai: "cuakinh", phai: "cuaso", hoc: 1, guong: { kieu: "oval", vien: 0xa9865a, led: 1 }, tu: { kieu: "nan", go: "goSoi", mat: "daSang" }, kim: "den", khung: 0x6e5a44, chau: ["hoa"], cay: [], cua: 0xb08a5e, nang: 0xfff0db },
  { ma: "cong-nghiep", ten: "Công Nghiệp (Industrial)", tuong: "beTong", san: "beTongSan", tran: 0xb7b5b1, lv: -1, dam: 0x1f1f1f, ru: 1,
    trai: "khungsat", phai: "khungsat", guong: { kieu: "vuong", vien: 0x161616 }, tu: { kieu: "sat", go: "goSoi", mat: "daDen" }, den: "bong", kim: "den", khung: 0x181818, chau: ["duong"], cay: ["co"], cua: 0x26282a, nang: 0xffeedb },
  { ma: "resort", ten: "Resort – Thư Giãn", tuong: "vuaBe", san: "gachSang", tran: "goTran", lv: -1, giua: { vl: "daHoc", r: .72, led: 1 }, vuonSau: 1,
    trai: "vuon", phai: "vuon", guong: { kieu: "tron", vien: 0x8c6239 }, tu: { kieu: "treo", go: "goSoi", mat: "daSang" }, kim: "den", khung: 0x5c432c, chau: ["la"], cay: ["co", "la"], cua: 0x7a5636, nang: 0xf9ffe9 }
];

/* ---------- Vẽ vân bề mặt ---------- */
let hat = 7; const ng = () => { if (hat <= 0) hat = 1 - hat; hat = (hat * 16807) % 2147483647; return hat / 2147483647; };
const kh = (a, b) => a + (b - a) * ng();
function nen(S, mau) { const c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"); x.fillStyle = mau; x.fillRect(0, 0, S, S); return [c, x]; }
function nhieu(x, X, Y, W, H, dam, ds = [4, 9, 22, 60, 150], tone = 0) {
  ds.forEach((n, i) => {
    const c = document.createElement("canvas"); c.width = n; c.height = Math.max(2, Math.round(n * H / W)); const g = c.getContext("2d"), d = g.createImageData(c.width, c.height);
    for (let k = 0; k < d.data.length; k += 4) { const v = ng() < .5 + tone ? 0 : 255; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255 * ng(); }
    g.putImageData(d, 0, 0); x.save(); x.globalAlpha = dam / (1 + i * .35); x.globalCompositeOperation = "soft-light"; x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, c.width, c.height, X, Y, W, H); x.restore();
  });
}
function gan(x, X, Y, W, H, so, mau, day, mo) { // vân đá
  for (let i = 0; i < so; i++) {
    let px = X + kh(-.2, 1) * W, py = Y + kh(-.2, .3) * H, g = kh(.5, 1.1), rong = kh(.4, 1) * day; const net = [[px, py]];
    for (let k = 0; k < 60; k++) { g += kh(-.28, .28); g = Math.min(1.5, Math.max(.15, g)); px += Math.cos(g) * W * .03; py += Math.sin(g) * H * .03; net.push([px, py]); }
    [[rong * 7, mo * .16], [rong * 2.2, mo * .4], [rong * .8, mo]].forEach(([w, a]) => { x.strokeStyle = mau; x.globalAlpha = a; x.lineWidth = w; x.lineJoin = "round"; x.beginPath(); net.forEach((p, k) => k ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); });
    if (ng() < .7) { const s = net[Math.floor(kh(8, 40))]; let a = g + kh(-.9, .9), qx = s[0], qy = s[1]; x.globalAlpha = mo * .7; x.lineWidth = rong * .5; x.beginPath(); x.moveTo(qx, qy); for (let k = 0; k < 18; k++) { a += kh(-.3, .3); qx += Math.cos(a) * W * .02; qy += Math.sin(a) * H * .02; x.lineTo(qx, qy); } x.stroke(); }
  }
  x.globalAlpha = 1;
}
function o(x, X, Y, W, H, ve) { x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); ve(X, Y, W, H); x.restore(); }
function gach(mau, cot, hang, mach, them) { // ô gạch lớn, mỗi viên lệch màu nhẹ
  const S = 1024, [c, x] = nen(S, mau), w = S / cot, h = S / hang;
  for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) o(x, i * w, j * h, w, h, (X, Y, W, H) => {
    x.fillStyle = mau; x.fillRect(X, Y, W, H); x.fillStyle = ng() < .5 ? "#000" : "#fff"; x.globalAlpha = kh(0, .035); x.fillRect(X, Y, W, H); x.globalAlpha = 1;
    nhieu(x, X, Y, W, H, .13); them && them(x, X, Y, W, H);
  });
  x.strokeStyle = mach; x.lineWidth = 2.4; x.globalAlpha = .75;
  for (let i = 0; i <= cot; i++) { x.beginPath(); x.moveTo(i * w, 0); x.lineTo(i * w, S); x.stroke(); }
  for (let j = 0; j <= hang; j++) { x.beginPath(); x.moveTo(0, j * h); x.lineTo(S, j * h); x.stroke(); }
  x.globalAlpha = 1; return c;
}
function go(mau, dam, tam) {
  const S = 1024, [c, x] = nen(S, mau), w = S / tam;
  for (let i = 0; i < tam; i++) o(x, i * w, 0, w, S, (X, Y, W, H) => {
    x.fillStyle = mau; x.fillRect(X, Y, W, H); x.fillStyle = dam; x.globalAlpha = kh(0, .22); x.fillRect(X, Y, W, H);
    for (let k = 0; k < W / 2.6; k++) { let px = X + ng() * W; const b = kh(2, 9), f = kh(.002, .007), p = ng() * 9; x.strokeStyle = ng() < .75 ? dam : "#fff"; x.globalAlpha = kh(.04, .20); x.lineWidth = kh(.6, 2.4); x.beginPath(); for (let y = 0; y <= H; y += 32) { const q = px + Math.sin(y * f + p) * b; y ? x.lineTo(q, y) : x.moveTo(q, y); } x.stroke(); }
    x.globalAlpha = .5; x.fillStyle = "#000"; x.fillRect(X, Y, 1.6, H); x.globalAlpha = 1;
  });
  return c;
}
const VE = {
  gachXam: () => gach("#bdb5aa", 4, 2, "#938b80"), gachBe: () => gach("#d6cab8", 4, 2, "#a5957d"), gachSang: () => gach("#d8d2c8", 4, 4, "#b1a99d"),
  gachXanh: () => gach("#7d8b71", 4, 2, "#5a6652", (x, X, Y, W, H) => gan(x, X, Y, W, H, 2, "#c9d3b8", 1.1, .16)), gachReu: () => gach("#8e9782", 4, 4, "#6b7460"),
  cam: () => gach("#f3eee6", 2, 1, "#c9bda9", (x, X, Y, W, H) => { gan(x, X, Y, W, H, 5, "#a79c8e", 5, .16); gan(x, X, Y, W, H, 4, "#b8873c", 2.4, .62); }),
  vuaBe: () => gach("#d3c8b7", 2, 2, "#bbb09f"), beTong: () => { const c = gach("#94918c", 2, 2, "#6d6a66"), x = c.getContext("2d"); x.fillStyle = "#4b4946"; [0, 512].forEach(a => [0, 512].forEach(b => [[50, 50], [462, 50], [50, 462], [462, 462]].forEach(p => { x.globalAlpha = .55; x.beginPath(); x.arc(a + p[0], b + p[1], 5, 0, 7); x.fill(); }))); return c; },
  beTongSan: () => gach("#a09d98", 3, 3, "#66635f"),
  goSoi: () => go("#b8956f", "#6b4a2c", 6), goOcCho: () => go("#7d5d45", "#36210f", 6), goDen: () => go("#33271f", "#0c0705", 5), goTran: () => go("#8f623c", "#3f2411", 9),
  daXam: () => { const [c, x] = nen(512, "#a39b90"); nhieu(x, 0, 0, 512, 512, .5); return c; }, daSang: () => { const [c, x] = nen(512, "#ddd4c6"); nhieu(x, 0, 0, 512, 512, .35); gan(x, 0, 0, 512, 512, 3, "#a5998a", 2, .2); return c; },
  daDen: () => { const [c, x] = nen(512, "#3a3a3a"); nhieu(x, 0, 0, 512, 512, .6); return c; },
  daHoc: () => { // tường đá tự nhiên ghép
    const S = 1024, [c, x] = nen(S, "#57514a"), n = 7, d = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d.push([(i + kh(.15, .85)) / n * S, (j + kh(.15, .85)) / n * S, kh(-26, 30)]);
    const im = x.getImageData(0, 0, S, S), D = im.data;
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { let a = 1e9, b = 1e9, k = 0; const gx = Math.floor(X / S * n), gy = Math.floor(y / S * n);
      for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) { const p = d[((gx + u + n) % n) * n + (gy + v + n) % n]; let ex = Math.abs(p[0] - X), ey = Math.abs(p[1] - y); ex = Math.min(ex, S - ex); ey = Math.min(ey, S - ey); const r = Math.hypot(ex, ey); if (r < a) { b = a; a = r; k = p[2]; } else if (r < b) b = r; }
      const e = Math.min(1, (b - a) / 16), q = (y * S + X) * 4, l = 52 + (76 + k) * e + Math.min(16, (b - a) * .15); D[q] = l * 1.05; D[q + 1] = l; D[q + 2] = l * .92; }
    x.putImageData(im, 0, 0); nhieu(x, 0, 0, S, S, .5, [6, 16, 48, 130, 300]); return c; },
  bong: () => { // gạch bông đen trắng
    const S = 1024, [c, x] = nen(S, "#e6dfd1"), n = 8, w = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.save(); x.translate((i + .5) * w, (j + .5) * w); x.rotate(((i % 2) + (j % 2 ? 2 : 0) + (i % 2 && j % 2 ? 0 : 0)) * Math.PI / 2 * (i % 2 ^ j % 2 ? 1 : 1)); x.strokeStyle = x.fillStyle = "#2b2724"; x.lineWidth = w * .085; const h = w / 2;
      x.beginPath(); x.arc(-h, -h, w * .32, 0, Math.PI / 2); x.stroke(); x.beginPath(); x.arc(h, h, w * .32, Math.PI, Math.PI * 1.5); x.stroke(); x.lineWidth = w * .045; x.beginPath(); x.arc(-h, -h, w * .52, 0, Math.PI / 2); x.stroke(); x.beginPath(); x.arc(h, h, w * .52, Math.PI, Math.PI * 1.5); x.stroke();
      [0, 1].forEach(k => { x.save(); x.rotate(k * Math.PI); x.beginPath(); x.moveTo(h * .95, -h * .95); x.quadraticCurveTo(h * .15, -h * .75, h * .12, -h * .12); x.quadraticCurveTo(h * .75, -h * .15, h * .95, -h * .95); x.fill(); x.restore(); }); x.fillStyle = "#e6dfd1"; x.beginPath(); x.arc(0, 0, w * .05, 0, 7); x.fill(); x.restore(); }
    x.strokeStyle = "#b9b0a0"; x.lineWidth = 1.5; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * w, 0); x.lineTo(i * w, S); x.moveTo(0, i * w); x.lineTo(S, i * w); x.stroke(); } nhieu(x, 0, 0, S, S, .22); return c; },
  may: () => { // đan mây
    const S = 256, [c, x] = nen(S, "#7a5630"), n = 8, w = S / n; for (let i = 0; i <= n; i++) { x.strokeStyle = "#dcb983"; x.lineWidth = w * .22; [-.16, .16].forEach(d => { x.beginPath(); x.moveTo((i + d) * w, 0); x.lineTo((i + d) * w, S); x.moveTo(0, (i + d) * w); x.lineTo(S, (i + d) * w); x.stroke(); }); x.strokeStyle = "#c79f66"; x.lineWidth = w * .15; x.beginPath(); x.moveTo(i * w - S, 0); x.lineTo(i * w, S); x.moveTo(i * w, 0); x.lineTo(i * w + S, S); x.moveTo(i * w, 0); x.lineTo(i * w - S, S); x.moveTo(i * w + S, 0); x.lineTo(i * w, S); x.stroke(); } return c; },
  vuon: () => { // cảnh vườn mờ phía xa
    const W = 1024, [c, x] = nen(W, "#5d7f3a"), g = x.createLinearGradient(0, 0, 0, W); g.addColorStop(0, "#eef6df"); g.addColorStop(.35, "#a9c77e"); g.addColorStop(.75, "#4b6d2d"); g.addColorStop(1, "#2a401b"); x.fillStyle = g; x.fillRect(0, 0, W, W); const mau = ["#2f5220", "#4e7a2c", "#6f9c3a", "#93b957", "#bcd685", "#234019"];
    for (let i = 0; i < 620; i++) { const y = kh(.05, 1) * W, a = kh(-3.4, .3), l = kh(50, 230), w = l * kh(.14, .32); x.save(); x.translate(ng() * W, y); x.rotate(a); x.globalAlpha = kh(.25, .85); x.fillStyle = mau[Math.floor(ng() * 6)]; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -w, l, 0); x.quadraticCurveTo(l * .5, w, 0, 0); x.fill(); x.restore(); }
    const [d, y] = nen(W, "#000"); y.filter = "blur(5px)"; y.drawImage(c, 0, 0); return d; },
  tranh: () => { const c = document.createElement("canvas"); c.width = 384; c.height = 560; const x = c.getContext("2d"); x.fillStyle = "#efe6d3"; x.fillRect(0, 0, 384, 560); x.lineCap = "round";
    const canh = (px, py, a, l, w) => { if (l < 14) return; const qx = px + Math.cos(a) * l, qy = py + Math.sin(a) * l; x.strokeStyle = "#5a4632"; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke();
      if (l < 60) { if (ng() < .75) { x.fillStyle = ng() < .5 ? "#c8553d" : "#de8a6b"; const r = kh(7, 14); for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(qx + Math.cos(k * 1.257) * r * .7, qy + Math.sin(k * 1.257) * r * .7, r * .62, r * .42, k * 1.257, 0, 7); x.fill(); } x.fillStyle = "#f3d27a"; x.beginPath(); x.arc(qx, qy, r * .25, 0, 7); x.fill(); } else { x.fillStyle = "#6d7f4a"; x.beginPath(); x.ellipse(qx, qy, 15, 6, a, 0, 7); x.fill(); } }
      canh(qx, qy, a + kh(-.6, -.12), l * kh(.68, .85), w * .7); if (ng() < .8) canh(qx, qy, a + kh(.15, .7), l * kh(.6, .8), w * .65); };
    canh(190, 540, -1.65, 125, 8); canh(188, 480, -2.05, 105, 6); canh(186, 430, -1.1, 105, 5); canh(180, 420, -1.7, 100, 5); return c; },
  toi: () => { const [c, x] = nen(256, "#000"); x.clearRect(0, 0, 256, 256); [[0, 0, 60, 0], [256, 0, 196, 0], [0, 0, 0, 60], [0, 256, 0, 170]].forEach(p => { const g = x.createLinearGradient(...p); g.addColorStop(0, "rgba(0,0,0,.42)"); g.addColorStop(.35, "rgba(0,0,0,.14)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }); return c; },
  dom: () => { const [c, x] = nen(128, "#000"); x.clearRect(0, 0, 128, 128); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(.45, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; },
  quang: () => { const [c, x] = nen(256, "#000"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "#fff"); g.addColorStop(.62, "#fff"); g.addColorStop(.72, "#8a8a8a"); g.addColorStop(.85, "#2b2b2b"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c; },
  sang: () => { const [c, x] = nen(128, "#000"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(.25, "#777"); g.addColorStop(.55, "#222"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; },
  hat: () => { const [c, x] = nen(256, "#000"), g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, "#fff"); g.addColorStop(.12, "#777"); g.addColorStop(.45, "#1c1c1c"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c; }
};
/* cỡ thật (mét) mà 1 tấm vân phủ */
const CO = { gachXam: 2.4, gachBe: 2.4, gachSang: 2.4, gachXanh: 2.4, gachReu: 2.4, cam: 2.4, vuaBe: 2.4, beTong: 2.4, beTongSan: 2.7, goSoi: .9, goOcCho: .9, goDen: .9, goTran: 1.2, daXam: 1, daSang: 1, daDen: 1, daHoc: 2.1, bong: 1.6, may: .16 };
const BONG = { gachXam: .42, gachBe: .30, gachSang: .28, gachXanh: .30, gachReu: .30, cam: .12, vuaBe: .55, beTong: .62, beTongSan: .38, daHoc: .9, bong: .32, goTran: .5 };
const kho = {};
function anh(k) { if (!kho[k]) { hat = 7 + k.length * 131 + k.charCodeAt(0) * 17; const t = new T.CanvasTexture(VE[k]()); t.colorSpace = T.SRGBColorSpace; if (CO[k]) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (k === "daHoc") t.offset.x = .5; kho[k] = t; } return kho[k]; }
const khoVl = {};
export function vl(k) {
  if (khoVl[k]) return khoVl[k];
  if (typeof k === "number") return khoVl[k] = new T.MeshStandardMaterial({ color: k, roughness: .6 });
  const m = new T.MeshStandardMaterial({ map: anh(k), roughness: BONG[k] ?? .5 });
  if (k === "daHoc") { m.bumpMap = anh(k); m.bumpScale = 6; }
  m.userData.co = CO[k] || 1; return khoVl[k] = m;
}
/* vân tính theo mét thật, đúng tỉ lệ trên mọi khối */
function theoMet(g, v, xoay) {
  const s = v.userData && v.userData.co; if (!s) return g;
  const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let a, b; if (ay > ax && ay > az) { a = X; b = -Z; } else if (ax > az) { a = Z; b = Y; } else { a = X; b = Y; } if (xoay) [a, b] = [b, a]; u[i * 2] = a / s; u[i * 2 + 1] = b / s; }
  g.setAttribute("uv", new T.BufferAttribute(u, 2)); return g;
}
function hop(cha, w, h, d, x, y, z, v, { bo = 0, xoay = false, bong = true } = {}) {
  const g = bo ? new T.RoundedBoxGeometry(w, h, d, 3, bo) : new T.BoxGeometry(w, h, d); g.translate(x, y, z); const m = new T.Mesh(theoMet(g, v, xoay), v); m.castShadow = bong; m.receiveShadow = true; cha.add(m); return m;
}
function mang(cha, x0, x1, y0, y1, z, v, xoay) { const g = new T.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); const m = new T.Mesh(theoMet(g, v, xoay), v); m.receiveShadow = true; cha.add(m); return m; }
function tru(cha, r1, r2, h, x, y, z, v, n = 32) { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), v); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; cha.add(m); return m; }
function ong(cha, ds, r, v) { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ds.map(d => new T.Vector3(...d))), 32, r, 10), v); m.castShadow = true; cha.add(m); return m; }
const phatSang = (mau, d) => { const m = new T.MeshBasicMaterial({ color: mau }); m.color.multiplyScalar(d); return m; };
function quang(cha, k, x, y, z, w, h, mau, d) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: anh(k), color: new T.Color(mau).multiplyScalar(d), blending: 2, transparent: true, depthWrite: false })); m.position.set(x, y, z); m.renderOrder = 2; cha.add(m); return m; }
function toi(cha, w, h, x, y, z) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: anh("toi"), transparent: true, depthWrite: false })); m.position.set(x, y, z); m.renderOrder = 1; cha.add(m); return m; }
export function bongChan(cha, w, d, x, z, y = .004) { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: anh("dom"), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; cha.add(m); return m; }

/* ---------- Cây ---------- */
const LA = [0x3f6b28, 0x4f8033, 0x2f5a24, 0x6a9a3f].map(c => new T.MeshStandardMaterial({ color: c, roughness: .5, side: T.DoubleSide }));
function hinhLa(dai, rong, cong, n = 8) { // lá: gập theo gân giữa và cong xuống
  const v = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, w = rong * Math.pow(Math.sin(Math.PI * Math.min(1, t * .92 + .06)), .8), y = Math.sin(t * cong) / cong * dai, z = (1 - Math.cos(t * cong)) / cong * dai; v.push(-w, y, z - w * .25, 0, y, z, w, y, z - w * .25); }
  for (let i = 0; i < n; i++) { const a = i * 3; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const gLa = hinhLa(1, .17, 1.25), gLaNho = hinhLa(1, .30, .7, 5), gHoa = new T.SphereGeometry(1, 8, 6);
function rac(cha, g, ds, m) { const im = new T.InstancedMesh(g, m, ds.length); ds.forEach((d, i) => im.setMatrixAt(i, d)); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; cha.add(im); }
const mt = (x, y, z, e, s) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...e, "YXZ")), new T.Vector3(s, s, s));
export function cay(cha, kieu, x, y, z, co = 1, chauMau = 0x4a4743) { // la: lá bản; co: cau; duong: dương xỉ; ru: rủ; hoa: cành hoa
  const G = new T.Group(); G.position.set(x, y, z); cha.add(G); hat = 11 + Math.round(Math.abs(x * 97 + z * 53 + y * 31)) + kieu.length;
  let h = 0; if (chauMau && kieu !== "ru") { h = .30 * co; const r = .13 * co; if (kieu === "hoa") { tru(G, r * .55, r * .75, h * .8, 0, h * .4, 0, vl(chauMau)); tru(G, r * .35, r * .55, h * .2, 0, h * .9, 0, vl(chauMau)); } else { tru(G, r, r * .74, h, 0, h / 2, 0, vl(chauMau)); tru(G, r * .9, r * .9, .004, 0, h, 0, vl(0x2b2119)); } }
  const ds = LA.map(() => []), them = m => ds[Math.floor(ng() * 4)].push(m);
  if (kieu === "la") for (let i = 0; i < 26; i++) { const t = i / 26; them(mt(0, h, 0, [.12 + t * .95 + kh(-.1, .1), i * 2.4 + kh(-.2, .2), 0], co * kh(.55, .85) * (1.05 - t * .3))); }
  else if (kieu === "co" || kieu === "duong") { const n = kieu === "co" ? 13 : 20, d = kieu === "co" ? 1 : .55;
    for (let i = 0; i < n; i++) { const a = i * 2.4 + kh(-.2, .2), t = i / n, len = co * d * kh(.85, 1.15), c0 = .15 + t * .5, truc = []; let px = 0, py = h, r = c0; for (let k = 0; k < 20; k++) { truc.push([px, py, r]); px += Math.sin(r) * len / 20; py += Math.cos(r) * len / 20; r += .062 + t * .02; }
      ong(G, truc.map(q => [Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]]), .004 * co, LA[1]);
      truc.forEach((q, k) => { if (k < 3) return; [-1, 1].forEach(s => them(new T.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]).multiply(mt(0, 0, 0, [q[2] + .1, 0, 0], 1)).multiply(new T.Matrix4().makeRotationZ(s * -.95)).multiply(new T.Matrix4().makeScale(.30 * len * .36, len * .36 * Math.sin(k / 20 * 2.6 + .3), len * .3)))); }); } }
  else if (kieu === "ru") for (let i = 0; i < 24; i++) { const a = i * 2.4, r0 = kh(.02, .16) * co, l = kh(.25, .75) * co; let px = Math.cos(a) * r0, pz = Math.abs(Math.sin(a) * r0) + .03; for (let y0 = .05; y0 > -l; y0 -= .035 * co) { px += kh(-.012, .012); them(mt(px, y0, pz + kh(0, .03), [kh(1.9, 2.8), kh(-1.2, 1.2), kh(-.5, .5)], co * kh(.06, .10))); } }
  else { const hoa = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, l = co * kh(.5, .85), ng0 = kh(.12, .55), p = []; for (let k = 0; k < 7; k++) { const t = k / 6; p.push([Math.sin(a) * Math.sin(ng0) * l * t + kh(-.012, .012), h + Math.cos(ng0) * l * t, Math.cos(a) * Math.sin(ng0) * l * t + kh(-.012, .012)]); if (k > 1) for (let q = 0; q < 4; q++) hoa.push(mt(p[k][0] + kh(-.03, .03), p[k][1] + kh(-.03, .03), p[k][2] + kh(-.03, .03), [0, 0, 0], co * kh(.008, .017))); } ong(G, p, .003 * co, vl(0x5a4030)); } rac(G, gHoa, hoa, vl(0xf0c6bd)); }
  ds.forEach((d, i) => { if (d.length) rac(G, kieu === "ru" ? gLaNho : gLa, d, LA[i]); }); return G;
}

/* ---------- Dựng phòng ---------- */
export function dungPhong(s) {
  const P = new T.Group(), kim = { crom: 0xdadada, vang: 0xdcbf86, den: 0x1c1c1c }[s.kim];
  const vKim = new T.MeshStandardMaterial({ color: kim, metalness: s.kim === "den" ? .5 : 1, roughness: s.kim === "den" ? .42 : .22 }), vKhung = new T.MeshStandardMaterial({ color: s.khung, roughness: .5, metalness: .2 });
  const kinh = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, transparent: true, opacity: .13, depthWrite: false, envMapIntensity: 1.6 }), ledMau = 0xffc98a;
  const nhom = {}; ["sau", "truoc", "trai", "phai", "tran", "san"].forEach(k => { nhom[k] = new T.Group(); P.add(nhom[k]); });
  // tường: mặt trong là +z của mỗi nhóm
  nhom.trai.position.set(-NR, 0, SAU / 2); nhom.trai.rotation.y = Math.PI / 2; nhom.phai.position.set(NR, 0, SAU / 2); nhom.phai.rotation.y = -Math.PI / 2; nhom.truoc.position.set(0, 0, SAU); nhom.truoc.rotation.y = Math.PI;
  const vt = vl(s.tuong), lui = s.giua ? .10 : 0, B = nhom.sau;
  // sàn, trần
  const sg = new T.PlaneGeometry(RONG, SAU + lui); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, (SAU - lui) / 2); const san = new T.Mesh(theoMet(sg, vl(s.san)), vl(s.san)); san.receiveShadow = true; nhom.san.add(san);
  const toS = toi(nhom.san, RONG, SAU + lui, 0, .0015, (SAU - lui) / 2); toS.rotation.x = -Math.PI / 2; toS.material.opacity = .8;
  const tg = new T.PlaneGeometry(RONG, SAU + lui); tg.rotateX(Math.PI / 2); tg.translate(0, CAO, (SAU - lui) / 2); nhom.tran.add(new T.Mesh(theoMet(tg, vl(s.tran), true), vl(s.tran)));
  const toT = toi(nhom.tran, RONG, SAU + lui, 0, CAO - .0015, (SAU - lui) / 2); toT.rotation.x = Math.PI / 2; toT.material.opacity = .45;
  [[-1.1, .7], [0, .75], [1.1, .7], [-1.1, 2.2], [0, 2.2], [1.1, 2.2]].forEach(([x, z]) => { tru(nhom.tran, .042, .042, .006, x, CAO - .003, z, vl(0xf4f4f4)).castShadow = false; tru(nhom.tran, .032, .032, .004, x, CAO - .008, z, phatSang(0xfff0d8, 5)).castShadow = false; });
  if (s.dam) [-1.0, .0, 1.0].forEach((x, i) => s.ma === "cong-nghiep" ? ong(nhom.tran, [[x * .6 - .3, CAO - .09, 0], [x * .6 - .3, CAO - .09, SAU / 2], [x * .6 - .3, CAO - .09, SAU]], i === 1 ? .045 : .022, vl(0x2b2b2b)) : hop(nhom.tran, .10, .10, SAU, x * 1.15, CAO - .05, SAU / 2, vl(s.dam), { bong: false }));

  // tường sau
  if (s.giua) {
    const r = s.giua.r, v = vl(s.giua.vl), g = hop(B, r * 2, CAO, lui, 0, CAO / 2, -lui / 2, v); g.castShadow = false; toi(B, r * 2, CAO, 0, CAO / 2, .002).material.opacity = .5;
    [-1, 1].forEach(d => { const den = s.vuonSau && d > 0; if (!den) mang(B, d < 0 ? -NR : r, d < 0 ? -r : NR, 0, CAO, -lui, vt);
      if (s.giua.led && !den) { hop(B, .012, CAO, .02, d * (r + .008), CAO / 2, -lui * .55, phatSang(ledMau, 3.2), { bong: false }); const q = quang(B, "hat", d * (r + .30), CAO / 2, -lui + (s.nan ? .032 : .004), .60, CAO, ledMau, s.nan ? .35 : .6); if (d < 0) q.scale.x = -1, q.material.side = T.DoubleSide; } });
  } else mang(B, -NR, NR, 0, CAO, 0, vt);
  toi(B, RONG, CAO, 0, CAO / 2, .003 - lui).material.opacity = .55;
  const nan = (x0, x1, y0 = 0, y1 = CAO) => { const v = vl("goSoi"), n = Math.floor((x1 - x0) / .045); mang(B, x0, x1, y0, y1, .004 - lui, vl(0x3a2a1c)); const g = theoMet(new T.BoxGeometry(.030, y1 - y0, .024), v), ds = []; for (let i = 0; i < n; i++) ds.push(new T.Matrix4().makeTranslation(x0 + (i + .5) * (x1 - x0) / n, (y0 + y1) / 2, .016 - lui)); const im = new T.InstancedMesh(g, v, n); ds.forEach((d, i) => im.setMatrixAt(i, d)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; B.add(im); };
  if (s.nan === "phai") nan(.62, NR); if (s.nan === "hai") { nan(-NR, -s.giua.r - .02); nan(s.giua.r + .02, NR); }
  const kehoc = (x, y0, y1, w, tang) => { // hộc kệ gỗ có đèn
    const v = vl("goOcCho"), z = -lui + .005, d = .13; mang(B, x - w / 2, x + w / 2, y0, y1, z, v, true); [-1, 1].forEach(k => hop(B, .018, y1 - y0, d, x + k * w / 2, (y0 + y1) / 2, z + d / 2, v)); for (let i = 0; i <= tang; i++) { const y = y0 + (y1 - y0) * i / tang; hop(B, w, .02, d, x, y, z + d / 2, v); if (i) { hop(B, w * .85, .005, .008, x, y - .014, z + .02, phatSang(ledMau, 3), { bong: false }); const q = quang(B, "hat", x, y - .10, z + .004, .20, w * .95, ledMau, .75); q.rotation.z = -Math.PI / 2; } }
    for (let i = 0; i < tang; i++) { const y = y0 + (y1 - y0) * i / tang + .01, zz = z + .075; hat = 5 + i * 77 + Math.round(x * 100); if (i % 3 === 1) cay(B, "duong", x, y, zz, .26, 0xb9ab95); else for (let k = 0; k < 3; k++) { const h = kh(.07, .17); tru(B, .016, .020, h, x + (k - 1) * w * .27, y + h / 2, zz, vl([0xe8dcc6, 0x7b5a36, 0x3c4a35, 0xc8a46a][Math.floor(ng() * 4)])); tru(B, .008, .010, .03, x + (k - 1) * w * .27, y + h + .015, zz, vl(0x2c2620)); } } };
  if (s.ke === 1) { kehoc(.98, .25, 2.35, .50, 6); }
  if (s.ke === 2) kehoc(1.12, .30, 2.3, .52, 4);
  if (s.hoc) kehoc(1.12, .75, 2.1, .30, 3);
  if (s.chanTuong) { mang(B, -NR, NR, 0, .13, .006, vl(s.chanTuong)); [["trai", SAU], ["phai", SAU], ["truoc", RONG]].forEach(([k, w]) => mang(nhom[k], -w / 2, k === "trai" ? -1.2 : w / 2, 0, .13, .006, vl(s.chanTuong))); }
  if (s.tranh) { const t = new T.Group(); t.name = "tranh"; hop(t, .46, .66, .025, 0, 1.60, .014, vl(0x1f1813)); const m = new T.Mesh(new T.PlaneGeometry(.41, .61), new T.MeshStandardMaterial({ map: anh("tranh"), roughness: .7 })); m.position.set(0, 1.60, .028); t.add(m); B.add(t); }
  if (s.ru) { const x = s.nan ? 1.2 : 1.15; tru(B, .09, .07, .11, x, 1.98, .13, vl(s.nan ? 0xd9d2c5 : 0x2a2a2a)); if (!s.nan) ong(B, [[x, 2.04, .13], [x, 2.3, .13], [x, CAO, .13]], .003, vl(0x222222)); cay(B, "ru", x, 2.03, .10, 1.05); }
  if (s.vuonSau) { vuonNgoai(B, 2.3, CAO, 1.75, -1.5, 0); hop(B, 1.04, .10, .06, 1.23, .05, -.02, vl("daXam")); }

  // cửa kính, cửa sổ hai bên
  const lo = (g, rong, a0, a1, y0, y1) => { const w = rong / 2; if (a0 > -w) mang(g, -w, a0, 0, CAO, 0, vt); if (a1 < w) mang(g, a1, w, 0, CAO, 0, vt); if (y0 > 0) mang(g, a0, a1, 0, y0, 0, vt); if (y1 < CAO) mang(g, a0, a1, y1, CAO, 0, vt);
    const v = vl(s.tuong), d = .14; [[a0, a0 + .005], [a1 - .005, a1]].forEach(([p, q]) => hop(g, .005, y1 - y0, d, (p + q) / 2, (y0 + y1) / 2, -d / 2, v, { bong: false })); if (y0 > 0) hop(g, a1 - a0, .02, d + .03, (a0 + a1) / 2, y0, -d / 2 + .015, vl("daSang"), { bong: false }); hop(g, a1 - a0, .005, d, (a0 + a1) / 2, y1, -d / 2, v, { bong: false }); };
  const khung = (g, a0, a1, y0, y1, cot, hang, day, z = -.05) => { for (let i = 0; i <= cot; i++) hop(g, day, y1 - y0, .045, a0 + (a1 - a0) * i / cot, (y0 + y1) / 2, z, vKhung, { bong: false }); for (let j = 0; j <= hang; j++) hop(g, a1 - a0 + day, day, .045, (a0 + a1) / 2, y0 + (y1 - y0) * j / hang, z, vKhung, { bong: false }); const k = new T.Mesh(new T.PlaneGeometry(a1 - a0, y1 - y0), kinh); k.position.set((a0 + a1) / 2, (y0 + y1) / 2, z); g.add(k); };
  [["trai", 1], ["phai", -1]].forEach(([k, h]) => { const g = nhom[k], kieu = s[k], u = z => h * (SAU / 2 - z); // u: vị trí dọc tường theo z thật
    const tu = (z0, z1) => [u(z0), u(z1)].sort((a, b) => a - b);
    if (kieu === "vuon") { const [a, b] = tu(.10, 1.70); lo(g, SAU, a, b, .02, 2.42); khung(g, a, b, .02, 2.42, 2, 1, .04); vuonNgoai(g, 3.2, CAO, (a + b) / 2, -1.3, h); }
    else if (kieu === "cuaso") { const [a, b] = tu(.45, 1.25); lo(g, SAU, a, b, 1.15, 2.05); khung(g, a, b, 1.15, 2.05, 2, 1, .035); vuonNgoai(g, 2.4, CAO, (a + b) / 2, -1.2, h); }
    else if (kieu === "khungsat") { const [a, b] = tu(.25, 1.55); lo(g, SAU, a, b, .95, 2.25); khung(g, a, b, .95, 2.25, 4, 3, .024); vuonNgoai(g, 2.8, CAO, (a + b) / 2, -1.2, h); }
    else if (kieu === "cuaden") { const [a, b] = tu(.35, 1.75); lo(g, SAU, a, b, 0, 2.3); khung(g, a, b, .02, 2.3, 4, 5, .03); khung(g, a, b, .02, 2.3, 2, 1, .07); [0, 1].forEach(i => hop(g, .60, .44, .03, a + (b - a) * (i * .5 + .25), .25, -.05, vl(s.khung), { bong: false })); vuonNgoai(g, 2.8, CAO, (a + b) / 2, -1.2, h); }
    else if (kieu === "cuakinh") { const [a, b] = tu(.85, 1.65); lo(g, SAU, a, b, 0, 2.15); khung(g, a, b, .02, 2.15, 1, 1, .05); hop(g, .02, .35, .04, (h > 0 ? b : a) - h * .12, 1.05, -.01, vKim); vuonNgoai(g, 2.2, CAO, (a + b) / 2, -1.2, h); }
    else mang(g, -SAU / 2, SAU / 2, 0, CAO, 0, vt);
    if (lui) mang(g, ...tu(-lui, 0), 0, CAO, 0, vt); // phần tường bên trong khe lõm
    toi(g, SAU, CAO, 0, CAO / 2, .002).material.opacity = .5; });

  // tường trước: cửa ra vào, khăn
  const F = nhom.truoc; mang(F, -NR, NR, 0, CAO, 0, vt); toi(F, RONG, CAO, 0, CAO / 2, .002).material.opacity = .5;
  const vC = vl(s.cua); hop(F, .96, 2.18, .05, 1.0, 1.09, .01, vl(s.khung)); hop(F, .84, 2.10, .05, 1.0, 1.05, .025, vC); [[1.55, .85], [.55, .75]].forEach(([y, h]) => hop(F, .62, h, .012, 1.0, y, .052, vC, { bo: .004 })); tru(F, .012, .012, .12, .68, 1.02, .095, vKim).rotation.z = Math.PI / 2; tru(F, .010, .010, .05, .64, 1.02, .07, vKim).rotation.x = Math.PI / 2;
  const kx = .12; tru(F, .009, .009, .62, kx, 1.35, .08, vKim).rotation.z = Math.PI / 2; [-1, 1].forEach(d => { tru(F, .009, .009, .08, kx + d * .29, 1.35, .04, vKim).rotation.x = Math.PI / 2; });
  hop(F, .34, .62, .030, kx - .06, 1.06, .082, vl(0xe9e2d6), { bo: .012 }); hop(F, .345, .05, .034, kx - .06, .86, .082, vl(0xb9a88e), { bo: .012 });

  // khu tắm đứng
  const tamG = new T.Group();
  const senCay = (x, z, q) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = q; ong(g, [[0, 1.0, .06], [0, 1.5, .06], [0, 2.08, .06]], .011, vKim); ong(g, [[0, 2.07, .06], [0, 2.14, .09], [0, 2.14, .22], [0, 2.14, .38]], .011, vKim); tru(g, .12, .12, .012, 0, 2.115, .38, vKim); hop(g, .26, .045, .05, 0, 1.02, .06, vKim, { bo: .01 }); const t = tru(g, .035, .02, .03, .06, 1.62, .10, vKim); t.rotation.x = 1.1; ong(g, [[.06, 1.60, .09], [.14, 1.2, .10], [.10, .80, .09], [.02, .98, .07]], .006, vKim); return g; };
  const vachKinh = (x, z, w, q) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = q; const k = new T.Mesh(new T.PlaneGeometry(w, 2.1), kinh.clone()); k.material.side = T.DoubleSide; k.position.y = 1.06; g.add(k); [-1, 1].forEach(d => hop(g, .022, 2.12, .022, d * w / 2, 1.06, 0, vKhung)); hop(g, w, .022, .022, 0, 2.12, 0, vKhung); hop(g, w, .018, .022, 0, .009, 0, vKhung); return g; };
  if (s.tam === "sau") { B.add(senCay(-1.30, 0, 0)); tamG.add(vachKinh(-.80, .75, 1.5, Math.PI / 2)); }
  else { nhom.phai.add(senCay(SAU / 2 - .65, 0, 0)); tamG.add(vachKinh(1.18, 1.98, 1.14, 0)); }
  const lt = s.tam === "sau" ? [-1.3, .75] : [1.2, 2.6]; hop(tamG, .5, .004, .07, lt[0], .003, lt[1], vl(0x55524d), { bong: false }); P.add(tamG);

  // cây đặt sàn
  const px = -s.lv; (s.cay || []).forEach((k, i) => cay(s.vuonSau && i ? B : P, k, px * (i ? 1.05 : 1.30), 0, i ? .30 : (s.vuonSau ? .75 : .34), k === "co" ? .92 : .85, s.ma === "bac-au" ? 0x6b665d : 0x46423d));

  P.userData = { nhom, kim: vKim, lui, tam: tamG, vKhung, kinh }; return P;
}
function vuonNgoai(g, w, h, x, z, huong) { // cảnh cây ngoài cửa
  const m = new T.Mesh(new T.PlaneGeometry(w * 1.9, h * 1.35), khoVl.vuonNen || (khoVl.vuonNen = new T.MeshBasicMaterial({ map: anh("vuon") }))); m.position.set(x, h * .52, z); g.add(m);
  hop(g, w * 1.7, .02, 1.4, x, -.02, z / 2 - .02, vl(0x6d6656), { bong: false });
  [[-.36, "la", 1.15], [.02, "co", 1.15], [.36, "la", 1.25], [-.14, "duong", 1.0], [.22, "la", .8]].forEach(([a, k, c], i) => { const y = cay(g, k, x + a * w, 0, z * (i > 2 ? .62 : .84), c, 0); y.traverse(o => { if (o.isMesh) o.castShadow = false; }); });
  const da = []; hat = 33; for (let i = 0; i < 40; i++) da.push(mt(x + kh(-.5, .5) * w, .0, z * kh(.12, .30), [0, kh(0, 3), 0], kh(.03, .075))); rac(g, gHoa, da, vl(0xd8d2c4)); return m;
}

/* ---------- Khu lavabo: tủ, gương, đèn; đổi theo kiểu lavabo ---------- */
export function dungKhuLavabo(s, lv, phong) {
  const G = new T.Group(), u = lv ? lv.userData : { loai: "treo", cao: .19, dai: .42, rong: .49 }, x = s.lv * 1.17, z0 = -phong.userData.lui, kim = phong.userData.kim; G.position.set(x, 0, z0);
  const W = 1.02, D = .54, ban = u.loai === "treo" ? 0 : (u.loai === "am" ? .82 : .86 - u.cao); let ym = .84;
  if (ban) {
    const vm = vl(s.tu.mat), vg = vl(s.tu.go), day = .045; ym = ban;
    const zc = u.loai === "am" ? D / 2 + .015 : D - u.dai / 2 - .035;
    if (u.loai === "am") { // mặt bàn khoét lỗ cho chậu âm
      const sh = new T.Shape(); sh.moveTo(-W / 2, -D); sh.lineTo(W / 2, -D); sh.lineTo(W / 2, 0); sh.lineTo(-W / 2, 0); const l = new T.Shape(); l.absellipse(0, -zc, u.rong / 2 - .03, u.dai / 2 - .03, 0, Math.PI * 2); sh.holes.push(l); const g = new T.ExtrudeGeometry(sh, { depth: day, bevelEnabled: false, curveSegments: 48 }); g.rotateX(-Math.PI / 2); g.translate(0, ban - day, 0); const m = new T.Mesh(theoMet(g, vm), vm); m.castShadow = m.receiveShadow = true; G.add(m);
    } else hop(G, W, day, D, 0, ban - day / 2, D / 2, vm, { bo: .003, xoay: s.tu.mat.startsWith("go") });
    const t = s.tu.kieu, h = t === "may" ? ban - day - .10 : .30, yc = ban - day - h / 2, d2 = D - .03;
    const am = u.loai === "am", than = (w, hh, y) => { if (!am) return hop(G, w, hh, d2, 0, y, d2 / 2, vg, { xoay: false }); hop(G, w, hh, .02, 0, y, d2 - .01, vg); [-1, 1].forEach(k => hop(G, .02, hh, d2, k * (w / 2 - .01), y, d2 / 2, vg)); hop(G, w, .02, d2, 0, y - hh / 2 + .01, d2 / 2, vg); };
    than(W - .03, h, yc);
    if (t === "nan") for (let i = 0; i < 24; i++) hop(G, .022, h - .01, .014, -W / 2 + .03 + i * (W - .06) / 23, yc, d2 + .006, vg);
    else [-1, 1].forEach(k => { const cw = (W - .05) / 2, cx = k * (cw / 2 + .003); hop(G, cw - .006, h - .012, .018, cx, yc, d2 + .008, vg, { bo: .003 }); if (t === "may") hop(G, cw - .13, h - .15, .006, cx, yc, d2 + .017, vl("may")); const n = tru(G, .005, .005, t === "may" ? .03 : .12, cx - k * (t === "may" ? cw / 2 - .035 : 0), t === "may" ? yc : yc + h * .22, d2 + .03, kim, 12); if (t !== "may") n.rotation.z = Math.PI / 2; });
    if (t === "may") [-1, 1].forEach(k => [.06, d2 - .05].forEach(z => hop(G, .045, .11, .045, k * (W / 2 - .05), .055, z, vg)));
    else { hop(G, W * .9, .006, .012, 0, yc - h / 2 - .005, .05, phatSang(0xffc98a, 2.6), { bong: false }); const q = quang(G, "hat", 0, yc - h / 2 - .19, .006 + (s.nan === "hai" ? .03 : 0), .38, W, 0xffc98a, .6); q.rotation.z = -Math.PI / 2; }
    if (t === "sat") [-1, 1].forEach(k => { hop(G, .025, ban - day, .025, k * (W / 2 - .013), (ban - day) / 2, D - .015, phong.userData.vKhung); hop(G, .025, ban - day, .025, k * (W / 2 - .013), (ban - day) / 2, .015, phong.userData.vKhung); hop(G, .02, .02, D - .04, k * (W / 2 - .013), .16, D / 2, phong.userData.vKhung); if (k > 0) hop(G, W - .04, .02, D - .04, 0, .17, D / 2, vg); });
    bongChan(G, W * 1.25, D * 1.5, 0, D * .55);
    // đồ trên bàn
    const xs = [-.40, .41]; s.chau.forEach((k, i) => cay(G, k, xs[(i + (s.lv > 0 ? 1 : 0)) % 2], ban, .15, k === "hoa" ? .52 : k === "duong" ? .42 : .40, k === "hoa" ? 0x8c8273 : 0x5a554d));
    const kx = xs[s.chau.length > 1 ? 1 : (s.lv > 0 ? 0 : 1)]; if (s.chau.length < 2) { tru(G, .026, .026, .13, kx, ban + .065, .16, vl(0x3c342b)); tru(G, .008, .008, .035, kx, ban + .145, .16, kim); hop(G, .10, .022, .07, kx - .01, ban + .011, .30, vl(0xe7dfd0), { bo: .008 }); }
    if (lv) { lv.position.set(0, ban, zc); G.add(lv); if (u.loai === "dat") bongChan(G, u.rong * 1.15, u.dai * 1.15, 0, zc, ban + .0015); }
  } else { // lavabo treo: không tủ, thêm khăn và kệ nhỏ
    if (lv) { lv.position.set(0, ym, s.nan === "hai" ? .03 : .001); G.add(lv); if (lv.name === "LT04-CD") bongChan(G, .42, .42, 0, .15); }
    tru(G, .008, .008, .26, s.lv * -.42, 1.12, .07, kim).rotation.z = Math.PI / 2; hop(G, .20, .42, .024, s.lv * -.42, .93, .07, vl(0xe9e2d6), { bo: .010 });
    hop(G, .62, .022, .12, 0, 1.12, .065, vl(s.tu.go)); cay(G, s.chau[0], .23, 1.13, .065, .24, 0x5a554d); tru(G, .02, .02, .10, -.22, 1.18, .065, vl(0x3c342b));
  }
  // gương
  const g = s.guong, gy = ban ? 1.52 : 1.60, zg = s.nan === "hai" ? .05 : .022; let hinh, w2, h2; const sh = new T.Shape();
  if (g.kieu === "tron") { w2 = h2 = .37; sh.absarc(0, 0, .37, 0, Math.PI * 2); } else if (g.kieu === "oval") { w2 = .27; h2 = .42; sh.moveTo(w2, -h2 + w2); sh.lineTo(w2, h2 - w2); sh.absarc(0, h2 - w2, w2, 0, Math.PI); sh.lineTo(-w2, -h2 + w2); sh.absarc(0, -h2 + w2, w2, Math.PI, Math.PI * 2); }
  else if (g.kieu === "vom") { w2 = .31; h2 = .46; sh.moveTo(-w2, -h2); sh.lineTo(w2, -h2); sh.lineTo(w2, h2 - .22); sh.lineTo(w2 - .05, h2 - .22); sh.absarc(0, h2 - .26, .26, .15, Math.PI - .15); sh.lineTo(-w2 + .05, h2 - .22); sh.lineTo(-w2, h2 - .22); } else { w2 = ban ? .38 : .33; h2 = .37; sh.moveTo(-w2, -h2); sh.lineTo(w2, -h2); sh.lineTo(w2, h2); sh.lineTo(-w2, h2); }
  if (g.led) { const q = quang(G, "quang", 0, gy, zg - .012, w2 * 2.75, h2 * 2.75, 0xffd29c, 1.05); if (g.kieu === "vuong") q.scale.set(1.12, 1.12, 1); }
  hinh = new T.ExtrudeGeometry(sh, { depth: .018, bevelEnabled: false, curveSegments: 48 }); const vien = new T.Mesh(hinh, new T.MeshStandardMaterial({ color: g.vien, roughness: .4, metalness: s.kim === "vang" ? .7 : .1 })); vien.position.set(0, gy, zg - .010); vien.castShadow = true; G.add(vien);
  const pg = new T.ShapeGeometry(sh, 48), mg = new T.Reflector(pg, { textureWidth: 768, textureHeight: 768, color: 0xc4c8c8, multisample: 4 }); mg.scale.set(1 - .018 / w2, 1 - .018 / h2, 1); mg.position.set(0, gy, zg + .0095); mg.name = "guong"; G.add(mg);
  // đèn
  if (s.den === "long") [-1, 1].forEach(k => { const lx = k * (w2 + .11), ly = gy + .02; hop(G, .02, .16, .02, lx, ly + .06, .012, vl(0x1c1512)); hop(G, .015, .015, .09, lx, ly + .13, .05, vl(0x1c1512)); tru(G, .034, .034, .17, lx, ly + .01, .09, phatSang(0xffcf8c, 1.7), 16).castShadow = false; tru(G, .012, .046, .035, lx, ly + .115, .09, vl(0x1c1512), 8); tru(G, .040, .034, .02, lx, ly - .085, .09, vl(0x1c1512), 8); for (let i = 0; i < 6; i++) hop(G, .004, .17, .004, lx + Math.cos(i * 1.047) * .037, ly + .01, .09 + Math.sin(i * 1.047) * .037, vl(0x1c1512)); quang(G, "sang", lx, ly, .006, .7, .9, 0xffc27a, .5); });
  if (s.den === "bong") [[-.28, 1.98], [.30, 2.12]].forEach(([lx, ly]) => { ong(G, [[lx, ly + .07, .22], [lx, 2.3, .22], [lx, CAO, .22]], .003, vl(0x151515)); tru(G, .016, .016, .06, lx, ly + .06, .22, vl(0x151515)); const b = new T.Mesh(new T.SphereGeometry(.045, 20, 16), phatSang(0xffb868, 2.4)); b.position.set(lx, ly, .22); b.scale.y = 1.2; G.add(b); quang(G, "sang", lx, ly, .01, 1.0, 1.0, 0xffb060, .5); });
  G.userData = { ban: ym, loai: u.loai }; return G;
}
