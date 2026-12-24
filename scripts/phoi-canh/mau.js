/* Khối 3D của bồn cầu và lavabo cho trang Phối cảnh 360°.
   Mỗi mẫu dựng theo kích thước thật (mm) và dáng nhìn từ ảnh sản phẩm: các mặt cắt ngang xếp chồng từ dưới lên rồi nối mượt.
   Thêm mẫu mới: thêm 1 dòng vào BON_CAU hoặc LAVABO với đúng mã trong san-pham.js. Mẫu chưa có dòng riêng thì dùng dáng mặc định của nhóm.
   Trục toạ độ: x ngang, y cao, z = 0 là mặt tường, z dương ra phía trước. Đơn vị mét. */
import * as T from "/__t/xp/three.js";

/* ---------- Dựng khối từ mặt cắt: [y, sau, trước, nửa rộng, mũ trước, mũ sau, nghiêng] ----------
   Mũ 2 = bầu dục, càng lớn càng vuông. */
function vong(m, N, nhan) {
  const [y, b, f, w, nF, nB, ng = 0] = m, zc = b + (f - b) * nhan, kq = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = s >= 0 ? nF : nB, d = s >= 0 ? f - zc : zc - b;
    const r = Math.pow(Math.pow(Math.abs(c) / w, n) + Math.pow(Math.abs(s) / Math.max(d, 1e-5), n), -1 / n);
    kq.push(r * c, y + ng * (r * c) / w, zc + r * s);
  }
  return kq;
}
function muot(khoa, chia) {
  const kq = [], n = khoa.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = khoa[Math.max(0, i - 1)], p1 = khoa[i], p2 = khoa[i + 1], p3 = khoa[Math.min(n - 1, i + 2)];
    for (let k = 0; k < chia; k++) {
      const t = k / chia, t2 = t * t, t3 = t2 * t;
      kq.push(p1.map((_, j) => {
        const a = p0[j] ?? 0, b = p1[j], c = p2[j] ?? 0, d = p3[j] ?? 0;
        const v = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
        return Math.min(Math.max(v, Math.min(b, c) - .004), Math.max(b, c) + .004);
      }));
    }
  }
  kq.push(khoa[n - 1]); return kq;
}
export function khoi(khoa, { N = 200, chia: chia0 = 6, nhan = .55, kin = [true, true] } = {}) {
  const chia = chia0 * 2, ds = muot(khoa, chia), vt = [], ix = [];
  ds.forEach(m => vt.push(...vong(m, N, nhan)));
  for (let r = 0; r < ds.length - 1; r++) for (let i = 0; i < N; i++) {
    const a = r * N + i, b = r * N + (i + 1) % N, c = a + N, d = b + N;
    ix.push(a, c, b, b, c, d);
  }
  const nap = (r, len) => {
    const m = ds[r], tam = vt.length / 3; vt.push(0, m[0], m[1] + (m[2] - m[1]) * nhan);
    for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N; len ? ix.push(a, tam, b) : ix.push(a, b, tam); }
  };
  if (kin[0]) nap(0, false);
  if (kin[1]) nap(ds.length - 1, true);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(vt), 3)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
function luoi(g, v, bong = true) { const m = new T.Mesh(g, v); m.castShadow = bong; m.receiveShadow = true; return m; }
/* tấm bo cạnh: nắp két, nắp bồn, bệ ngồi */
function tam(y0, day, b, f, w, nF, nB, bo = .006, vom = 0) {
  const o = (y, l) => [y, b + l, f - l, w - l, nF, nB];
  const ds = [o(y0, bo * .9), o(y0 + bo * .4, bo * .25), o(y0 + bo, 0), o(y0 + day - bo, 0), o(y0 + day - bo * .35, bo * .3), o(y0 + day, bo * 1.3)];
  if (vom) ds.push(o(y0 + day + vom * .6, w * .4), o(y0 + day + vom, w * .8));
  return ds;
}
function ong(diem, r, v) { return luoi(new T.TubeGeometry(new T.CatmullRomCurve3(diem.map(d => new T.Vector3(...d))), 80, r, 28), v); }
function tru(r1, r2, h, v, x, y, z) { const m = luoi(new T.CylinderGeometry(r1, r2, h, 72), v); m.position.set(x, y, z); return m; }
function hop(x, y, z, r, v) { return luoi(new T.RoundedBoxGeometry(x, y, z, 6, r), v); }

/* ---------- Bồn cầu ----------
   kt: [dài, rộng, cao] mm. hr: cao vành (mm). td: sâu két. than: mặt cắt thân [y/hr, sau/dài, trước/dài, rộng/rộng, mũ trước, mũ sau].
   ket: {rong, duoi (tỉ lệ rộng đáy két), vuong, vom, day}. nut: tron | vuong | gat. */
const LOE   = [[0, .02, .80, .66, 2.3, 7], [.12, .02, .80, .66, 2.3, 7], [.5, .02, .845, .74, 2.3, 7], [.8, .02, .94, .90, 2.25, 7], [.95, .02, .99, .985, 2.2, 7]];
const LOE_CONG = [[0, .02, .76, .62, 2.4, 7], [.15, .02, .755, .62, 2.4, 7], [.45, .02, .79, .68, 2.3, 7], [.75, .02, .91, .88, 2.2, 7], [.93, .02, .985, .98, 2.2, 7]];
const THANG = [[0, .02, .84, .80, 2.7, 8], [.12, .02, .845, .80, 2.7, 8], [.5, .02, .90, .87, 2.6, 8], [.85, .02, .97, .96, 2.5, 8], [.96, .02, .99, .985, 2.5, 8]];
const TRON  = [[0, .02, .88, .84, 2.5, 8], [.1, .02, .885, .84, 2.5, 8], [.5, .02, .93, .90, 2.4, 8], [.85, .02, .98, .97, 2.35, 8], [.96, .02, .99, .985, 2.3, 8]];
const BAU   = [[0, .02, .72, .60, 2.5, 7], [.3, .02, .72, .60, 2.5, 7], [.5, .02, .76, .66, 2.3, 7], [.7, .02, .92, .90, 2.15, 7], [.92, .02, .99, 1, 2.15, 7]];
const CO_TRU = [[0, .02, .70, .56, 2.6, 8], [.35, .02, .70, .56, 2.6, 8], [.55, .02, .75, .66, 2.3, 8], [.78, .02, .93, .93, 2.15, 8], [.93, .02, .985, .99, 2.15, 8]];
const CHAN  = [[0, .16, .72, .62, 2.3, 3], [.1, .16, .715, .60, 2.3, 3], [.38, .18, .69, .52, 2.3, 3], [.6, .22, .82, .76, 2.1, 2.6], [.8, .24, .95, .95, 2.1, 2.4], [.95, .25, .99, 1, 2.1, 2.4]];
const CHAN_KIN = [[0, .10, .74, .60, 2.4, 4], [.12, .10, .735, .60, 2.4, 4], [.45, .12, .75, .60, 2.3, 4], [.72, .18, .90, .84, 2.15, 3], [.94, .22, .99, .99, 2.1, 2.5]];
const BON_CAU = {
  CK30:  { kt: [690, 373, 765], hr: 385, td: 185, than: LOE, ket: { rong: .90, vuong: 9 }, nut: "vuong" },
  CK32:  { kt: [725, 392, 680], hr: 370, td: 195, than: BAU, ket: { rong: .92, vuong: 5, vom: .012 }, nut: "vuong" },
  CK66:  { kt: [690, 376, 696], hr: 375, td: 190, than: LOE_CONG, ket: { rong: .94, duoi: .90, vuong: 5, vom: .010 }, nut: "tron" },
  CK67:  { kt: [648, 368, 710], hr: 390, td: 175, than: CO_TRU, ket: { rong: .92, vuong: 10, day: .045 }, nut: "vuong" },
  CK69:  { kt: [644, 367, 745], hr: 385, td: 180, than: LOE_CONG, ket: { rong: .92, vuong: 4.5, vom: .022, day: .034 }, nut: "tron" },
  CK79:  { kt: [693, 382, 692], hr: 385, td: 185, than: LOE_CONG, ket: { rong: .95, vuong: 10 }, nut: "vuong" },
  CK99:  { kt: [684, 373, 637], hr: 365, td: 180, than: THANG, ket: { rong: .92, vuong: 10, day: .022 }, nut: "tron", nap: 2.6 },
  CKA300:{ kt: [610, 384, 706], hr: 385, td: 170, than: TRON, ket: { rong: .88, vuong: 9, day: .022 }, nut: "tron", nap: 2.35 },
  BK990: { kt: [690, 375, 720], hr: 380, td: 190, than: LOE_CONG, ket: { rong: .93, vuong: 7 }, nut: "tron" },
  CD48:  { kt: [715, 360, 755], hr: 385, td: 195, than: CHAN, ket: { rong: 1.04, duoi: .86, vuong: 5, vom: .010, day: .038 }, nut: "tron", hai: true },
  CD44:  { kt: [710, 365, 760], hr: 385, td: 195, than: CHAN, ket: { rong: 1.04, duoi: .86, vuong: 6, vom: .008, day: .036 }, nut: "tron", hai: true },
  CD70:  { kt: [718, 376, 792], hr: 395, td: 190, than: CHAN_KIN, ket: { rong: 1.02, duoi: .72, vuong: 8, vom: .010, day: .040 }, nut: "tron", hai: true },
  CD07G: { kt: [720, 393, 765], hr: 385, td: 195, than: CHAN, ket: { rong: 1.02, duoi: .78, vuong: 4.5, vom: .016, day: .036 }, nut: "gat", hai: true },
  CE01:  { kt: [560, 345, 635], hr: 320, td: 170, than: CHAN, ket: { rong: .98, duoi: .84, vuong: 4, vom: .020, day: .034 }, nut: "gat", hai: true },
  CT04:  { kt: [515, 425, 252], xom: true }
};
function nutXa(kieu, v) {
  if (kieu === "vuong") { const g = new T.Group(); const a = hop(.075, .008, .042, .003, v.crom), b = hop(.002, .0085, .036, .0005, v.den); g.add(a, b); return g; }
  const g = new T.Group(); g.add(tru(.031, .033, .008, v.crom, 0, 0, 0)); g.add(tru(.024, .025, .012, v.crom, 0, .001, 0));
  const k = hop(.0015, .0125, .046, .0004, v.den); g.add(k); return g;
}
function xiTay(v) { // tay gạt mặt trước két
  const g = new T.Group(), c = tru(.014, .016, .018, v.crom, 0, 0, .009); c.rotation.x = Math.PI / 2; g.add(c);
  const t = hop(.085, .014, .010, .004, v.crom); t.position.set(.035, -.004, .022); t.rotation.z = -.08; g.add(t); return g;
}
export function dungBonCau(ma, v) {
  const s = BON_CAU[ma] || BON_CAU.CK30, G = new T.Group(); G.name = ma;
  if (s.xom) return bonXom(s, v, G);
  const L = s.kt[0] / 1000, W = s.kt[1] / 1000, H = s.kt[2] / 1000, hr = s.hr / 1000, td = s.td / 1000, w = W / 2, k = s.ket;
  // thân: ngoài đi lên, qua vành rồi vòng xuống lòng bồn
  const ng = s.than.map(m => [m[0] * hr, m[1] * L, m[2] * L, m[3] * w, m[4], m[5]]), bz = ng[ng.length - 1][1], nF = s.nap || 2.15;
  const lb = td + .075;
  const than = [...ng, [hr - .005, bz + .002, L - .004, w - .003, nF, s.hai ? 2.4 : 7], [hr, bz + .012, L - .014, w - .012, nF, s.hai ? 2.4 : 6],
    [hr, lb, L - .050, w - .045, 2.1, 2.3], [hr - .012, lb + .006, L - .058, w - .053, 2.1, 2.3], [hr - .08, lb + .02, L - .085, w - .075, 2.1, 2.2],
    [hr * .52, lb + .05, L - .19, w * .42, 2, 2], [hr * .42, lb + .07, L - .23, w * .30, 2, 2]];
  G.add(luoi(khoi(than, { nhan: .6 }), v.su));
  const nuoc = new T.Mesh(new T.CircleGeometry(1, 40), v.nuoc); nuoc.rotation.x = -Math.PI / 2; nuoc.scale.set(w * .36, (L - .21 - lb - .06) / 2, 1);
  nuoc.position.set(0, hr * .48, (lb + .06 + L - .21) / 2); G.add(nuoc);
  // két nước
  const tw = w * k.rong, dw = tw * (k.duoi || .985), vu = k.vuong, dayNap = k.day || .028, tren = H - dayNap - (k.vom || 0) - .008;
  let ket;
  if (s.hai) {
    ket = [[hr + .012, .035, td - .03, dw - .012, vu, vu], [hr + .02, .026, td - .02, dw, vu, vu], [hr + .10, .02, td - .008, dw + (tw - dw) * .3, vu, vu], [tren - .02, .012, td, tw - .008, vu, vu], [tren, .012, td, tw - .007, vu, vu]];
    // bệ đỡ két nối ra sau
    G.add(luoi(khoi([[hr * .55, .13 * L, td + .055, w * .34, 3, 4], [hr * .8, .07 * L, td + .06, w * .46, 3, 4], [hr - .012, .035, td + .065, w * .62, 3, 5], [hr + .004, .032, td + .06, w * .64, 3, 5], [hr + .014, .04, td + .05, w * .6, 3, 5]], { nhan: .4 }), v.su));
    if (s.than === CHAN) [-1, 1].forEach(d => { // đường ống xả lộ hai bên chân
      G.add(ong([[d * w * .30, hr * .62, L * .60], [d * w * .43, hr * .42, L * .44], [d * w * .40, hr * .58, L * .28], [d * w * .30, hr * .40, L * .17], [d * w * .26, .001, L * .16]], w * .24, v.su)); });
  } else ket = [[hr - .05, .03, td + .02, tw * .86, vu, vu], [hr - .012, .014, td + .045, dw * .99, vu, vu], [hr + .035, .012, td + .018, dw, vu, vu], [hr + .09, .012, td + .002, dw + (tw - dw) * .3, vu, vu], [tren - .02, .012, td, tw, vu, vu], [tren, .012, td, tw, vu, vu]];
  G.add(luoi(khoi(ket, { nhan: .5 }), v.su));
  G.add(luoi(khoi(tam(tren + .0015, dayNap, .006, td + .008, tw + .007, vu, vu, .006, k.vom || 0), { nhan: .5 }), v.su));
  if (s.nut === "gat") { const t = xiTay(v); t.position.set(-tw * .62, tren - .055, td - .004); G.add(t); }
  else { const n = nutXa(s.nut, v); n.position.set(0, H - .008 + .001, td * .5); G.add(n); }
  // bệ ngồi + nắp
  const b0 = td + (s.hai ? .035 : .03), be = new T.Group(), nap = new T.Group(), yB = hr + .003;
  const vanh = tam(yB, .017, b0, L - .002, w - .001, nF, 4.5, .005);
  vanh.push([yB + .017, b0 + .06, L - .062, w - .058, 2.1, 2.4], [yB + .012, b0 + .066, L - .068, w - .064, 2.1, 2.4], [yB + .001, b0 + .066, L - .068, w - .064, 2.1, 2.4]);
  be.add(luoi(khoi(vanh, { nhan: .6, kin: [false, false] }), v.nhua));
  const ban = khoi(tam(yB + .0195, .019, b0, L, w, nF, 4.5, .006, .003), { nhan: .6 }); ban.translate(0, -(yB + .012), -b0);
  nap.add(luoi(ban, v.nhua)); nap.position.set(0, yB + .012, b0);
  [-1, 1].forEach(d => { const c = tru(.011, .011, .05, v.nhua, d * w * .42, yB + .012, b0 - .004); c.rotation.z = Math.PI / 2; G.add(c); });
  G.add(be, nap); G.userData = { nap, cao: H, dai: L, rong: W };
  return G;
}
function bonXom(s, v, G) {
  const L = s.kt[0] / 1000, w = s.kt[1] / 2000, y = .05, z0 = .22;
  const o = (yy, l, n = 3.4) => [yy, z0 + l, z0 + L - l, w - l, n, n];
  G.add(luoi(khoi([o(0, .012), o(.01, .002), o(y - .012, 0), o(y - .003, .003), o(y, .012), [y, z0 + .055, z0 + L - .06, .098, 2.4, 2.4], [y - .012, z0 + .062, z0 + L - .066, .09, 2.4, 2.4],
    [y - .03, z0 + .07, z0 + L - .075, .082, 2.4, 2.4], [.004, z0 + .10, z0 + L - .10, .06, 2.3, 2.3]], { nhan: .5 }), v.su));
  const lo = new T.Mesh(new T.CircleGeometry(.036, 32), v.den); lo.rotation.x = -Math.PI / 2; lo.position.set(0, .0065, z0 + L * .64); G.add(lo);
  [-1, 1].forEach(d => { for (let i = 0; i < 11; i++) { const g = hop(.075, .006, .010, .0025, v.su); g.position.set(d * .152, y + .001, z0 + .13 + i * .024); G.add(g); } });
  const yk = 1.45, vu = 7, k = khoi([[yk, .02, .15, .165, vu, vu], [yk + .012, .012, .165, .178, vu, vu], [yk + .30, .01, .18, .20, vu, vu]], { nhan: .5 });
  G.add(luoi(k, v.su), luoi(khoi(tam(yk + .302, .035, .004, .188, .207, vu, vu, .008, .008), { nhan: .5 }), v.su));
  G.add(tru(.017, .017, yk - .05, v.nhua, 0, yk / 2 + .02, .09), tru(.026, .026, .05, v.nhua, 0, yk - .02, .09));
  G.add(ong([[0, .10, .09], [0, .045, .10], [0, .04, .16], [0, .035, z0 + .03]], .017, v.nhua));
  const t = xiTay(v); t.position.set(-.11, yk + .24, .176); G.add(t);
  G.userData = { cao: yk + .35, dai: z0 + L, rong: w * 2 }; return G;
}

/* ---------- Lavabo ----------
   loai: dat (đặt bàn) | am (âm bàn) | treo (treo tường, chan: "" | lung | dai | vuong) */
const LAVABO = {
  LD01: { kt: [375, 491, 133], loai: "dat", voi: "chau", n: 7, day: .84 },   // theo bảng thông số: 491 × 375 × 133
  LD02: { kt: [400, 400, 170], loai: "dat", voi: "cao", n: 2, day: .42, chen: true },
  LD03: { kt: [425, 510, 180], loai: "dat", voi: "cao", n: 2, day: .44, chen: true, ng: .022 },
  LD05: { kt: [415, 415, 150], loai: "dat", voi: "cao", n: 2, day: .985 },
  LB01: { kt: [440, 535, 195], loai: "am", voi: "chau", n: 2.2 },
  LT03: { kt: [427, 487, 190], loai: "treo", voi: "chau", chan: "lung", kc: [215, 285, 368], nF: 2.1 },
  LT04: { kt: [425, 490, 190], loai: "treo", voi: "chau", chan: "", nF: 2.0 },
  "LT04-CD": { kt: [425, 490, 190], loai: "treo", voi: "chau", chan: "dai", kc: [200, 255, 699], nF: 2.0 },
  "LT04-CT": { kt: [425, 490, 190], loai: "treo", voi: "chau", chan: "lung", kc: [210, 280, 365], nF: 2.0 },
  LV02: { kt: [410, 535, 115], loai: "treo", voi: "chau", chan: "vuong", kc: [245, 290, 347], nF: 9 }
};
function voi(cao, tam, v) { // vòi 1 cần: cao = độ cao miệng vòi, tam = tầm vươn
  const g = new T.Group(), r = cao > .2 ? .017 : .021;
  g.add(tru(r * 1.45, r * 1.5, .008, v.kim, 0, .004, 0), tru(r, r * 1.05, cao, v.kim, 0, cao / 2, 0));
  const c = hop(r * 1.5, .016, tam, .006, v.kim); c.position.set(0, cao - .014, tam / 2); c.rotation.x = .07; g.add(c);
  const m = tru(.009, .009, .012, v.kim, 0, cao - .031, tam - .016); g.add(m);
  const can = tru(.0045, .0055, .075, v.kim, 0, cao + .044, -.004); can.rotation.x = .28; g.add(can, tru(r, r, .014, v.kim, 0, cao + .006, 0));
  return g;
}
function loVoi(v, x, y, z) { const m = luoi(new T.CylinderGeometry(.0165, .0165, .0012, 48), v.den); m.position.set(x, y + .0002, z); return m; }   // lỗ chờ vòi trên chậu
function xaDay(v, x, y, z) { const g = new T.Group(); g.add(tru(.028, .028, .004, v.crom, 0, 0, 0), tru(.019, .02, .006, v.crom, 0, .003, 0)); g.position.set(x, y, z); return g; }
export function dungLavabo(ma, v) {
  const s = LAVABO[ma] || LAVABO.LT04, G = new T.Group(); G.name = ma;
  const D = s.kt[0] / 1000, W = s.kt[1] / 1000, H = s.kt[2] / 1000, w = W / 2;
  const u = { loai: s.loai, cao: H, dai: D, rong: W };
  if (s.loai === "dat") { // gốc toạ độ: tâm đáy chậu, trên mặt bàn
    const h = D / 2, n = s.n, q = s.day, ng = s.ng || 0, t = .011;
    const o = (y, tl, l = 0, g = ng, le = 0) => [y, -h * tl + l + le, h * tl - l, w * tl - l, n, n, g];
    let ds;
    if (s.chen) ds = [o(0, q), o(.004, q + .015, 0, 0), o(.022, q - .01, 0, 0), o(.03, q + .06, 0, ng * .1), o(H * .4, .74, 0, ng * .35), o(H * .72, .93, 0, ng * .7), o(H - .008, .995), o(H - .001, .995, .003), o(H, .99, .009),
      o(H - .008, .985, .016), o(H * .7, .90, .018, ng * .7), o(H * .38, .66, .016, ng * .3), o(.040, .30, .01, 0), o(.036, .10, 0, 0)];
    else { const le = s.voi === "chau" ? .085 : 0;
      ds = [o(0, q, .01), o(.003, q, .003), o(.012, q + (1 - q) * .15), o(H * .5, q + (1 - q) * .62), o(H - .006, 1), o(H - .001, 1, .002), o(H, 1, .006), o(H, 1, t, 0, le), o(H - .006, 1, t + .004, 0, le + .002),
        o(H * .5, .98, t + .006, 0, le + .008), o(.045, .92, t + .012, 0, le + .012), o(.030, .86, t + .03, 0, le + .02), o(.024, .3, 0, 0, s.voi === "chau" ? .03 : 0), o(.022, .14, 0, 0, 0)]; }
    G.add(luoi(khoi(ds, { nhan: .5, chia: 8 }), v.su), xaDay(v, 0, s.chen ? .040 : .026, s.voi === "chau" ? .02 : 0));
    if (s.voi === "chau") { const f = voi(.135, .125, v); f.position.set(0, H, -h + .050); G.add(f, loVoi(v, 0, H, -h + .050)); }
    else { const f = voi(H + .13, .15, v); f.position.set(0, 0, -h - .045); G.add(f); }
    G.userData = Object.assign(u, { mat: 0 }); return G;
  }
  if (s.loai === "am") { // gốc: mặt bàn; lòng chậu chìm xuống dưới
    const h = D / 2, n = s.n, o = (y, l, le = 0, m = n) => [y, -h + l + le, h - l, w - l, m, m];
    const ds = [o(.001, .004), o(.008, 0), o(.017, .004), o(.021, .014), o(.020, .034, .05), o(.010, .046, .062), o(-.03, .062, .062), o(-.09, .10, .05), o(-.135, .16, .02), o(-.145, .19, 0)];
    G.add(luoi(khoi(ds, { nhan: .55, chia: 8, kin: [false, true] }), v.su), xaDay(v, 0, -.142, .012));
    const f = voi(.125, .125, v); f.position.set(0, .020, -h + .052); G.add(f, loVoi(v, 0, .021, -h + .052));
    const r = tru(.011, .011, .003, v.crom, 0, -.018, h * -.62); r.rotation.x = Math.PI / 2 - .5; G.add(r);
    G.userData = Object.assign(u, { mat: 0 }); return G;
  }
  // treo tường: gốc ở mặt tường, y = 0 là mép trên chậu
  const nF = s.nF, vg = nF > 4, nB = vg ? 9 : 7, k = vg ? .20 : .40;
  const ds = vg
    ? [[-H, .01, D * .80, w * .80, nF, nB], [-H + .004, .006, D * .83, w * .83, nF, nB], [-H * .55, .004, D * .95, w * .95, nF, nB], [-.012, .002, D, w, nF, nB], [-.003, .002, D - .001, w - .001, nF, nB], [0, .004, D - .008, w - .008, nF, nB],
       [0, .115, D - .028, w - .030, 8, 8], [-.008, .120, D - .034, w - .036, 7, 7], [-H * .5, .130, D - .050, w - .055, 6, 6], [-H + .022, .155, D - .085, w - .10, 5, 5], [-H + .014, .20, D - .15, .05, 3, 3]]
    : [[-H, .03, D * .50, w * .30, 2.2, 3], [-H + .008, .015, D * .56, w * .38, 2.2, 3.5], [-H * .7, .004, D * .74, w * .64, nF, 5], [-H * .35, .002, D * .92, w * .90, nF, nB], [-.03, .002, D * .99, w * .99, nF, nB], [-.010, .002, D, w, nF, nB], [-.002, .002, D - .003, w - .003, nF, nB], [.001, .004, D - .012, w - .012, nF, nB],
       [-.002, .118, D - .034, w - .040, 2, 2.6], [-.012, .124, D - .044, w - .050, 2, 2.6], [-H * .38, .135, D - .07, w - .085, 2, 2.4], [-H * .68, .165, D - .13, w * .42, 2, 2.2], [-H * .76, .20, D - .19, .04, 2, 2]];
  G.add(luoi(khoi(ds, { nhan: k, chia: 8 }), v.su), xaDay(v, 0, vg ? -H + .018 : -H * .74, vg ? .225 : .218));
  const f = voi(.125, .125, v); f.position.set(0, 0, .058); G.add(f, loVoi(v, 0, .001, .058));
  const rn = tru(.011, .011, .004, v.crom, 0, vg ? -.028 : -.032, vg ? .128 : .132); rn.rotation.x = Math.PI / 2 - .12; G.add(rn);
  if (s.chan) {
    const d = s.kc[0] / 1000, cw = s.kc[1] / 2000, ch = s.kc[2] / 1000, y0 = -H + .03;
    const c = s.chan === "dai"
      ? [[y0 - ch, .05, .05 + d, cw * .92, 2.6, 5], [y0 - ch + .03, .052, .048 + d, cw * .90, 2.6, 5], [y0 - ch * .72, .06, .02 + d, cw * .70, 2.5, 5], [y0 - ch * .35, .06, .02 + d, cw * .66, 2.4, 5], [y0 - .06, .05, .06 + d, cw * .95, 2.3, 5], [y0 + .01, .04, .07 + d, cw, 2.3, 5]]
      : s.chan === "vuong"
      ? [[y0 - ch, .003, d * .66, cw * .66, 8, 9], [y0 - ch + .006, .002, d * .70, cw * .70, 8, 9], [y0 - ch * .5, .002, d * .86, cw * .86, 8, 9], [y0, .002, d, cw, 8, 9]]
      : [[y0 - ch, .02, d * .30, cw * .16, 2, 3], [y0 - ch + .008, .006, d * .42, cw * .30, 2, 4], [y0 - ch * .75, .002, d * .62, cw * .58, 2.1, 6], [y0 - ch * .35, .002, d * .84, cw * .84, 2.2, 7], [y0, .002, d * 1.05, cw, 2.2, 7]];
    G.add(luoi(khoi(c, { nhan: .4 }), v.su));
  }
  G.userData = u; return G;
}

/* ---------- Bồn tiểu nam ----------
   kt: [sâu, rộng, cao] mm. sauTren: phần nhô ở mép trên. nT, nD: độ vuông trên, dưới. tam: chỗ rộng nhất (0 trên, 1 dưới). thon: đầu trên hẹp lại. tai: rộng tai bắt vít.
   Gốc: mặt tường, y = 0 là đáy sứ. */
const BON_TIEU = {
  UT14: { kt: [262, 322, 730], sauTren: .74, nT: 9, nD: 2.0, tam: .70, thon: .04, tai: .17, vien: .026, mep: .030 },
  UT15: { kt: [267, 335, 580], sauTren: .60, nT: 7, nD: 2.7, tam: .62, thon: .10, tai: .19, vien: .030, mep: .055 },
  UT01: { kt: [245, 270, 390], sauTren: .52, nT: 2.1, nD: 2.1, tam: .60, thon: .10, tai: .115, vien: .022, mep: .030 }
};
export function dungBonTieu(ma, v) {
  const s = BON_TIEU[ma] || BON_TIEU.UT15, G = new T.Group(); G.name = ma;
  const D = s.kt[0] / 1000, W = s.kt[1] / 1000, C = s.kt[2] / 1000, tc = .036, H = C - tc, w = W / 2, bo = s.nT < 3;
  const muot3 = t => t * t * (3 - 2 * t), sau = t => D * (s.sauTren + (1 - s.sauTren) * muot3(Math.min(1, Math.max(0, t))));
  // mặt cắt song song với tường: đi từ tường ra mép trước rồi lõm vào lòng bồn
  const o = (d, l, tr = 0) => [d, l + tr, H - l, w - l, s.nD, s.nT], m = s.mep, e = s.vien;
  const ds = [bo ? o(.0, .050) : o(0, .010), bo ? o(.10, .034) : o(.05, .004), bo ? o(.45, .010) : o(.5, 0), o(.86, 0), o(.955, .001), o(.985, .004), o(1, .011), o(1, e * .75, m * .5), o(.985, e, m * .8), o(.94, e + .005, m), o(.6, e + .014, m + .004), o(.34, e + .028, m + .010), o(.235, e + .052, m + .024), o(.21, w * .75, H * .3)];
  const g = khoi(ds, { nhan: s.tam, chia: 8, kin: [true, true] }), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), d = p.getY(i), t = p.getZ(i) / H; p.setXYZ(i, x * (1 - s.thon * Math.pow(Math.max(0, 1 - t), 1.5)), H - p.getZ(i), d * sau(t)); }
  g.computeVertexNormals(); G.add(luoi(g, v.su));
  // tai bắt vít, lỗ cấp nước, lỗ thoát
  const tw = s.tai / 2, ta = khoi([[bo ? -.075 : -.02, .002, .030, tw, 5, 9], [tc - .010, .002, .030, tw, 5, 9], [tc - .003, .003, .028, tw - .002, 5, 9], [tc, .006, .024, tw - .007, 5, 9]], { nhan: .5 }); ta.translate(0, H, 0); G.add(luoi(ta, v.su));
  [-1, 1].forEach(d => { const k = tru(.0055, .0055, .002, v.den, d * (tw - .022), H + tc * .55, .0302); k.rotation.x = Math.PI / 2; G.add(k); });
  G.add(tru(.016, .016, .0012, v.den, 0, H + (bo ? -.006 : .0008), sau(0) * .45));
  const yl = H * (bo ? .34 : .27), zl = sau(1 - yl / H) * .212; for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3, r = i ? .015 : 0, k = tru(.0042, .0042, .003, v.den, r * Math.cos(a), yl + r * Math.sin(a), zl + .001); k.rotation.x = Math.PI / 2; G.add(k); }
  G.add(luoi(khoi([[-.030, .035, .085, .025, 2, 2], [-.028, .034, .086, .026, 2, 2], [.012, .030, .092, .031, 2, 2], [.03, .025, .10, .04, 2, 2]], { nhan: .5 }), v.su));
  G.userData = { loai: "tieu", cao: C, dai: D, rong: W }; return G;
}
export const coMau3D = ma => !!(BON_CAU[ma] || LAVABO[ma] || BON_TIEU[ma]);
