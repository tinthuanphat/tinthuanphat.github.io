/**
 * Máy chủ cho app đặt hàng Thiên Thanh – Google Apps Script gắn với 1 file Google Sheets.
 * Cài: xem HUONG_DAN.md. Lần đầu chạy hàm khoiTao() để tạo các trang tính. Sau mỗi lần dán bản mới, chạy hàm nangCap() 1 lần.
 *
 * Trang tính:
 *  SanPham  : Mã | Tên | Nhóm | Giá lẻ | Giá đại lý | Tồn kho | Kèm theo | Mô tả | Kích thước | Ảnh Drive | Ẩn
 *             (ô trống = app giữ thông tin có sẵn trong catalogue)
 *  Nhom     : Mã nhóm | Tên nhóm
 *  TaiKhoan : Tên đăng nhập | Mật khẩu | Tên hiển thị | Hoạt động  (đổi mật khẩu: gõ mật khẩu mới vào ô, máy tự mã hóa)
 *  DonHang  : app tự ghi; sửa cột "Trạng thái" thì khách thấy trong app. Chọn "Đã giao" thì tự trừ Tồn kho
 *  NhapKho  : Ngày | Mã | Số lượng | Ghi chú | Đã cộng  (số dương = nhập, số âm = xuất / điều chỉnh, tự cộng vào Tồn kho)
 *  NhapHang : app tự ghi khi dán bảng Nhập hàng từ sổ bán hàng (có giá nhập, chỉ tài khoản trong TK_GIA_SI dùng được)
 *  BoHang   : Mã bộ | Tên bộ | Mã món | Số lượng  (mỗi món 1 dòng. Bộ không có tồn riêng: nhập / giao bộ thì cộng / trừ từng món)
 *  GhepMa   : Mã trong sổ | Tên trong sổ | Mã app | Số cái mỗi đơn vị | Đơn vị  (dùng khi CaiDat có LINK_TON_KHO; Mã app trống = không lấy)
 *  TongHop  : tự tính số đơn, doanh số theo tháng, mẫu đặt nhiều
 *  CaiDat   : Khóa | Giá trị  (ZALO_KHACH, ZALO_DAILY, HOTLINE, NGUONG_SAP_HET, EMAIL_BAO_DON, TK_GIA_SI, SO_BG_SI_BAT_DAU, LINK_SO_BAN_HANG, LINK_TON_KHO)
 *  GiaSi    : Mã | Tên | Mô tả | Thương hiệu | Chủng loại | ĐVT | Giá sỉ chưa thuế | Ẩn  (chỉ tài khoản trong TK_GIA_SI xem được)
 *  BaoGiaSi : app tự ghi mỗi báo giá sỉ đã in / gửi
 *
 * Khách lẻ chỉ nhận: giá lẻ + Còn hàng / Sắp hết / Hết hàng.
 * Số tồn chỉ trả về khi có mã đăng nhập hợp lệ; giá đại lý chỉ cho tài khoản trong TK_GIA_SI (mặc định ttp).
 */

var NGAY_PHIEN = 30;
var NHO_GIAY = 300;          // nhớ tạm dữ liệu 5 phút cho app mở nhanh; sửa trong Sheets thì xóa ngay
var SAI_TOI_DA = 5, KHOA_GIAY = 900;   // nhập sai mật khẩu 5 lần thì khóa 15 phút
var MK_MAU = 'doi-mat-khau-nay';

function doGet() { return traVe({ ok: true, ten: 'Thiên Thanh API' }); }

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.a === 'sp') return traVe(d.token ? layDanhSach(d.token) : nho('spCong', function () { return layDanhSach(null); }));
    if (d.a === 'dangNhap') return traVe(dangNhap(d.u, d.p));
    if (d.a === 'don') return traVe(ghiDon(d));
    if (d.a === 'donToi') return traVe(donCuaToi(d.token));
    if (d.a === 'yeuCau') return traVe(ghiYeuCau(d));
    if (d.a === 'traDon') return traVe(traDon(d));
    if (d.a === 'tin') return traVe(nho('tin', layTin));
    if (d.a === 'giaSi') return traVe(layGiaSi(d.token));
    if (d.a === 'luuBGSi') return traVe(luuBaoGiaSi(d));
    if (d.a === 'soNhap') return traVe(laySoNhap(d.token));
    if (d.a === 'nhapHang') return traVe(ghiNhapHang(d));
    return traVe({ loi: 'Yêu cầu không hợp lệ' });
  } catch (err) {
    return traVe({ loi: String(err.message || err) });
  }
}

function traVe(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Nhớ tạm, đếm lượt gửi, làm sạch chữ khách nhập ---------- */
function nho(khoa, lay) {
  var c = CacheService.getScriptCache(), v = c.get('n_' + khoa);
  if (v) return JSON.parse(v);
  var kq = lay();
  try { c.put('n_' + khoa, JSON.stringify(kq), NHO_GIAY); } catch (e) { console.log('Không nhớ tạm được ' + khoa + ': ' + e); }
  return kq;
}
function xoaNho() { CacheService.getScriptCache().removeAll(['n_spCong', 'n_tonSo', 'n_BoHang', 'n_tin', 'n_SanPham', 'n_Nhom', 'n_CaiDat']); }
function docNho(ten) { return nho(ten, function () { return docBang(ten); }); }
/* true nếu đã vượt số lượt cho phép trong khoảng thời gian (giây) */
function quaNhieu(khoa, toiDa, giay) {
  var c = CacheService.getScriptCache(), n = Number(c.get('d_' + khoa) || 0) + 1;
  c.put('d_' + khoa, String(n), giay);
  return n > toiDa;
}
/* Chữ khách nhập: cắt ngắn, và không cho chạy như công thức trong Sheets */
function chu(v, dai) {
  var s = String(v === null || v === undefined ? '' : v).trim().slice(0, dai);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function soCuoi(v) { return String(v || '').replace(/\D/g, '').slice(-9); }   // so số điện thoại, bỏ qua 0 / +84

/* ---------- Đọc trang tính ---------- */
function bang(ten) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh) throw new Error('Thiếu trang tính ' + ten + '. Chạy hàm khoiTao().');
  return sh;
}
function docBang(ten) {
  var v = bang(ten).getDataRange().getValues();
  var dau = v.shift().map(function (h) { return String(h).trim(); });
  return v.filter(function (r) { return String(r[0]).trim() !== ''; }).map(function (r) {
    var o = {}; dau.forEach(function (h, i) { o[h] = r[i]; }); return o;
  });
}
function caiDat() {
  var o = {};
  docNho('CaiDat').forEach(function (r) { o[String(r['Khóa']).trim()] = String(r['Giá trị']).trim(); });
  return o;
}
function so(v) {
  if (v === '' || v === null || v === undefined) return null;
  var n = Number(String(v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? null : n;
}
function cot(sh, ten) {   // số thứ tự cột theo tên ở dòng đầu, 0 nếu không có
  return sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(function (h) { return String(h).trim(); }).indexOf(ten) + 1;
}
function co(v) { return v === true || /^(x|có|co|true|1)$/i.test(String(v).trim()); }

/* ---------- Đăng nhập ---------- */
function biMat() {
  var p = PropertiesService.getScriptProperties();
  var k = p.getProperty('BI_MAT');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('BI_MAT', k); }
  return k;
}
function ky(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, biMat()));
}
function taoToken(u) {
  var het = Date.now() + NGAY_PHIEN * 864e5;
  return u + '|' + het + '|' + ky(u + '|' + het);
}
function kiemToken(t) {
  if (!t) return null;
  var p = String(t).split('|');
  if (p.length !== 3 || Number(p[1]) < Date.now() || ky(p[0] + '|' + p[1]) !== p[2]) return null;
  var tk = docBang('TaiKhoan').filter(function (r) { return String(r['Tên đăng nhập']).trim().toLowerCase() === p[0]; })[0];
  if (!tk || !co(tk['Hoạt động'])) return null;
  return { u: p[0], ten: String(tk['Tên hiển thị'] || tk['Tên đăng nhập']) };
}
/* Mật khẩu lưu dạng mh1$muối$mã, trộn với khóa bí mật của script nên nhìn vào Sheets không đoán ra */
function bamMK(pw, muoi) {
  return 'mh1$' + muoi + '$' + Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(muoi + '|' + pw, biMat(), Utilities.Charset.UTF_8));
}
function daBam(v) { return /^mh1\$/.test(String(v)); }
function dungMK(luu, pw) {
  luu = String(luu);
  return daBam(luu) ? bamMK(String(pw), luu.split('$')[1]) === luu : luu !== '' && luu === String(pw);
}
function maHoaMatKhau() {   // mã hóa mọi mật khẩu còn ở dạng chữ thường
  var sh = bang('TaiKhoan'), v = sh.getDataRange().getValues(), cMK = cot(sh, 'Mật khẩu'), n = 0;
  for (var i = 1; i < v.length; i++) {
    var mk = String(v[i][cMK - 1]);
    if (String(v[i][0]).trim() === '' || mk === '' || mk === MK_MAU || daBam(mk)) continue;
    sh.getRange(i + 1, cMK).setValue(bamMK(mk, Utilities.getUuid().slice(0, 8))); n++;
  }
  return n;
}
function dangNhap(u, pw) {
  u = String(u || '').trim().toLowerCase().slice(0, 60);
  var c = CacheService.getScriptCache(), kSai = 'sai_' + u, sai = Number(c.get(kSai) || 0);
  if (sai >= SAI_TOI_DA) return { loi: 'Nhập sai quá ' + SAI_TOI_DA + ' lần. Chờ 15 phút rồi thử lại, hoặc gọi cửa hàng.' };
  var tk = docBang('TaiKhoan').filter(function (r) { return String(r['Tên đăng nhập']).trim().toLowerCase() === u; })[0];
  if (!tk || !dungMK(tk['Mật khẩu'], pw) || !co(tk['Hoạt động'])) {
    c.put(kSai, String(sai + 1), KHOA_GIAY);
    Utilities.sleep(800);
    return { loi: 'Sai tên đăng nhập hoặc mật khẩu.' };
  }
  if (String(tk['Mật khẩu']) === MK_MAU) return { loi: 'Tài khoản còn dùng mật khẩu mẫu. Mở trang TaiKhoan trong Sheets, gõ mật khẩu mới rồi đăng nhập lại.' };
  c.remove(kSai);
  if (!daBam(tk['Mật khẩu'])) maHoaMatKhau();
  return { ten: String(tk['Tên hiển thị'] || tk['Tên đăng nhập']), token: taoToken(u), giaSi: duocXemGiaSi(u) };
}

/* ---------- Danh sách sản phẩm ---------- */
function layDanhSach(token) {
  var dl = kiemToken(token);
  var xemGiaDl = !!dl && duocXemGiaSi(dl.u);
  var cd = caiDat();
  var nguong = so(cd.NGUONG_SAP_HET) || 3;
  var tuSo = cd.LINK_TON_KHO ? nho('tonSo', layTonSo) : null;
  var ct = congThucBo(), tonMon = {};
  docNho('SanPham').forEach(function (r) {
    var ma = String(r['Mã']).trim();
    tonMon[ma] = !tuSo ? so(r['Tồn kho']) : tuSo.loi ? null : ma in tuSo.ton ? tuSo.ton[ma] : so(r['Tồn kho']);
  });
  var sp = docNho('SanPham').map(function (r) {
    var o = { ma: String(r['Mã']).trim() };
    if (r['Tên'] !== '') o.ten = String(r['Tên']);
    if (r['Nhóm'] !== '') o.nhom = String(r['Nhóm']).trim();
    var g = so(r['Giá lẻ']); if (g !== null) o.gia = g;
    if (r['Kèm theo'] !== '') o.giaPhu = String(r['Kèm theo']);
    if (r['Mô tả'] !== '') o.mota = String(r['Mô tả']);
    if (r['Kích thước'] !== '') o.kt = String(r['Kích thước']);
    if (r['Ảnh Drive'] !== '') o.anh = String(r['Ảnh Drive']).split(/[\s,;]+/).map(idDrive).filter(String);
    if (co(r['Ẩn'])) o.an = true;
    var ton = tonBo(o.ma, ct, tonMon);
    if (ton !== null) o.tinh = ton <= 0 ? 'het' : (ton <= nguong ? 'it' : 'con');
    if (dl) {
      o.ton = ton;
      if (xemGiaDl) o.giaDl = so(r['Giá đại lý']);   // giá đại lý: chỉ tài khoản trong TK_GIA_SI (ttp)
    }
    return o;
  });
  var nhom = docNho('Nhom').map(function (r) { return { ma: String(r['Mã nhóm']).trim(), ten: String(r['Tên nhóm']) }; });
  return {
    sp: sp, nhom: nhom,
    lienHe: { zaloKhach: cd.ZALO_KHACH || '', zaloDaiLy: cd.ZALO_DAILY || '', hotline: cd.HOTLINE || '' },
    tonSo: xemGiaDl && tuSo ? { luc: tuSo.luc, so: Object.keys(tuSo.ton).length, loi: tuSo.loi } : undefined,
    hetPhien: !!token && !dl
  };
}
function idDrive(s) {
  var m = String(s).match(/[-\w]{25,}/);
  return m ? m[0] : '';
}

/* ---------- Tin tức & khuyến mãi (trang TinTuc, tự tạo nếu chưa có) ---------- */
function layTin() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('TinTuc');
  if (!sh) {
    sh = ss.insertSheet('TinTuc');
    sh.appendRow(['Ngày', 'Loại', 'Tiêu đề', 'Tóm tắt', 'Nội dung', 'Ảnh', 'Mã SP', 'Ẩn']);
    sh.setFrozenRows(1);
    return { tin: [] };
  }
  var tin = docBang('TinTuc').filter(function (r) { return String(r['Tiêu đề']).trim() && !co(r['Ẩn']); }).map(function (r) {
    var ngay = r['Ngày'] instanceof Date ? Utilities.formatDate(r['Ngày'], 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy') : String(r['Ngày'] || '');
    return {
      ngay: ngay, loai: String(r['Loại'] || 'Tin tức'), tieuDe: String(r['Tiêu đề']), tomTat: String(r['Tóm tắt'] || ''),
      noiDung: String(r['Nội dung'] || '').split(/\n+/).filter(String), anhDrive: idDrive(r['Ảnh'] || ''), ma: String(r['Mã SP'] || '').trim()
    };
  });
  return { tin: tin.reverse().slice(0, 30) };
}
/* ---------- Khách để lại số nhận báo giá (trang YeuCau, tự tạo nếu chưa có) ---------- */
function ghiYeuCau(d) {
  var ten = chu(d.ten, 80);
  var sdt = String(d.sdt || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20);
  var nd = chu(d.nd, 500);
  var nguon = chu(d.nguon, 30);
  if (sdt.replace(/\D/g, '').length < 9) return { loi: 'Số điện thoại chưa đúng.' };
  if (quaNhieu('yc_' + soCuoi(sdt), 5, 600) || quaNhieu('yc', 60, 600)) return { loi: 'Đã nhận quá nhiều yêu cầu. Gọi hotline giúp cửa hàng.' };
  var khoa = LockService.getScriptLock(); khoa.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('YeuCau');
    if (!sh) {
      sh = ss.insertSheet('YeuCau');
      sh.appendRow(['Thời gian', 'Tên', 'SĐT', 'Cần tư vấn', 'Nguồn', 'Trạng thái']);
      sh.setFrozenRows(1);
    }
    sh.appendRow([new Date(), ten, "'" + sdt, nd, nguon, 'Mới']);
  } finally { khoa.releaseLock(); }
  try {
    var den = String(caiDat().EMAIL_BAO_DON || '').trim();
    if (den) MailApp.sendEmail(den, 'Khách cần báo giá – ' + (ten || sdt),
      'Tên: ' + ten + '\nSĐT: ' + sdt + '\nCần tư vấn: ' + nd + '\nTừ: ' + nguon +
      '\n\nXem trang YeuCau trong Google Sheets:\n' + SpreadsheetApp.getActive().getUrl());
  } catch (e) { console.log('Không gửi được email yêu cầu: ' + e); }
  return { ok: true };
}

/* ---------- Đơn hàng ---------- */
function ghiDon(d) {
  var kh = d.kh || {};
  kh = { ten: chu(kh.ten, 120), sdt: String(kh.sdt || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20), dc: chu(kh.dc, 300), ghi: chu(kh.ghi, 500) };
  if (!kh.ten || kh.sdt.replace(/\D/g, '').length < 9) return { loi: 'Thiếu tên hoặc số điện thoại.' };
  if (!d.dong || !d.dong.length) return { loi: 'Giỏ hàng trống.' };
  var c = CacheService.getScriptCache();
  var maGui = String(d.idd || '').replace(/[^\w-]/g, '').slice(0, 60);   // mỗi lần đặt có 1 mã gửi riêng, gửi lại không tạo đơn mới
  var cu = maGui && c.get('g_' + maGui);
  if (cu) return JSON.parse(cu);
  if (quaNhieu('don_' + soCuoi(kh.sdt), 5, 600) || quaNhieu('don', 60, 600)) return { loi: 'Đã nhận quá nhiều đơn trong ít phút. Gọi hotline giúp cửa hàng.' };
  var dl = kiemToken(d.token);
  var xemGiaDl = !!dl && duocXemGiaSi(dl.u);   // tài khoản khác ttp: đơn tính giá lẻ
  var bangGia = {};
  docNho('SanPham').forEach(function (r) { bangGia[String(r['Mã']).trim()] = r; });
  var tong = 0, thieu = [];
  var dong = d.dong.slice(0, 100).map(function (x) {
    var ma = String(x.ma || '').replace(/[^\w.-]/g, '').slice(0, 30), r = bangGia[ma] || {};
    var sl = Math.max(1, Math.min(9999, parseInt(x.sl, 10) || 1));
    var gia = (xemGiaDl && so(r['Giá đại lý'])) || so(r['Giá lẻ']) || null, giaWeb = false;
    if (!gia && Number(x.gia) > 0 && Number(x.gia) < 1e9) {   // Sheets chưa có giá mẫu này: ghi giá khách thấy trên app và đánh dấu để kiểm tra
      gia = Math.round(Number(x.gia)); giaWeb = true; thieu.push(ma);
    }
    if (gia) tong += gia * sl;
    return { ma: ma, ten: String(r['Tên'] || chu(x.ten, 80)), sl: sl, gia: gia, giaWeb: giaWeb };
  });
  var nhac = thieu.length ? 'Kiểm tra giá (Sheets chưa có): ' + thieu.join(', ') : '';
  var khoa = LockService.getScriptLock(), maDon, kq; khoa.waitLock(10000);
  try {
    cu = maGui && c.get('g_' + maGui);   // lần gửi trước vừa ghi xong trong lúc chờ
    if (cu) return JSON.parse(cu);
    var sh = bang('DonHang');
    var ngay = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMdd');
    var thu = sh.getLastRow(); // số thứ tự tăng dần
    maDon = 'TT' + ngay + '-' + ('000' + thu).slice(-4);
    sh.appendRow([
      new Date(), maDon, dl ? 'Đại lý' : 'Khách lẻ', dl ? dl.u : '',
      kh.ten, "'" + kh.sdt, kh.dc,
      dong.map(function (r) { return r.ma + ' x ' + r.sl + (r.gia ? ' @' + r.gia : '') + (r.giaWeb ? ' (giá web)' : ''); }).join('\n'),
      tong, [kh.ghi, nhac].filter(String).join(' | '), 'Mới'
    ]);
    kq = { maDon: maDon, tong: tong, dong: dong, daBao: false };
    if (maGui) c.put('g_' + maGui, JSON.stringify(kq), 21600);
  } finally { khoa.releaseLock(); }
  kq.daBao = baoDonMoi(maDon, dl, kh, dong, tong, nhac);
  if (maGui) c.put('g_' + maGui, JSON.stringify(kq), 21600);
  return kq;
}
/* Khách tra tình trạng đơn: phải đúng cả mã đơn và số điện thoại. Không trả về tên, địa chỉ. */
function traDon(d) {
  if (quaNhieu('tra', 120, 60)) return { loi: 'Đang có nhiều người tra đơn. Thử lại sau 1 phút.' };
  var hoi = {};
  (d.ds || []).slice(0, 10).forEach(function (x) { var s = soCuoi(x.sdt); if (s.length === 9) hoi[String(x.ma || '').trim().toUpperCase()] = s; });
  if (!Object.keys(hoi).length) return { loi: 'Nhập mã đơn và số điện thoại.' };
  var don = docBang('DonHang').filter(function (r) { var s = hoi[String(r['Mã đơn']).trim().toUpperCase()]; return s && s === soCuoi(r['SĐT']); });
  return { don: don.map(function (r) { return { ma: r['Mã đơn'], luc: new Date(r['Thời gian']).getTime(), loai: r['Loại'], tt: r['Trạng thái'], tong: r['Tạm tính'], dong: tachDong(r['Chi tiết']) }; }) };
}
function tachDong(ct) {
  return String(ct).split('\n').filter(String).map(function (s) {
    var m = s.match(/^(.+?) x (\d+)(?: @(\d+))?/);
    return m ? { ma: m[1], sl: Number(m[2]), gia: m[3] ? Number(m[3]) : null } : { ma: s, sl: 1 };
  });
}
/* Gửi email báo đơn mới tới địa chỉ ở CaiDat > EMAIL_BAO_DON (nhiều email cách nhau dấu phẩy).
   Ô trống thì không gửi. Lỗi gửi mail không làm hỏng đơn. Trả về true khi đã gửi email. */
function baoDonMoi(maDon, dl, kh, dong, tong, nhac) {
  try {
    var den = String(caiDat().EMAIL_BAO_DON || '').trim();
    if (!den) return false;
    var tien = function (n) { return Number(n).toLocaleString('vi-VN') + ' đ'; };
    var nd = 'Mã đơn: ' + maDon + '\nLoại: ' + (dl ? 'Đại lý (' + dl.ten + ')' : 'Khách lẻ') +
      '\nNgười nhận: ' + kh.ten + '\nSĐT: ' + kh.sdt + (kh.dc ? '\nĐịa chỉ: ' + kh.dc : '') + '\n----\n' +
      dong.map(function (r, i) { return (i + 1) + '. ' + r.ma + ' ' + r.ten + ' x ' + r.sl + (r.gia ? ' = ' + tien(r.gia * r.sl) : ' (liên hệ giá)'); }).join('\n') +
      '\n----\nTạm tính: ' + tien(tong) + (kh.ghi ? '\nGhi chú: ' + kh.ghi : '') + (nhac ? '\n' + nhac : '') +
      '\n\nMở Google Sheets, trang DonHang để đổi Trạng thái:\n' + SpreadsheetApp.getActive().getUrl();
    MailApp.sendEmail(den, 'Đơn mới ' + maDon + ' – ' + kh.ten + (tong ? ' – ' + tien(tong) : ''), nd);
    return true;
  } catch (e) { console.log('Không gửi được email báo đơn: ' + e); return false; }
}

function donCuaToi(token) {
  var dl = kiemToken(token);
  if (!dl) return { loi: 'Phiên đăng nhập đã hết, đăng nhập lại giúp em.' };
  var ds = docBang('DonHang').filter(function (r) { return String(r['Tài khoản']) === dl.u; }).reverse().slice(0, 50);
  return {
    don: ds.map(function (r) {
      return {
        ma: r['Mã đơn'], luc: new Date(r['Thời gian']).getTime(), loai: r['Loại'], tt: r['Trạng thái'], tong: r['Tạm tính'],
        kh: { ten: r['Người nhận'], sdt: String(r['SĐT']), dc: r['Địa chỉ'], ghi: r['Ghi chú'] },
        dong: tachDong(r['Chi tiết'])
      };
    })
  };
}

/* ---------- Báo giá sỉ: chỉ tài khoản trong CaiDat TK_GIA_SI (mặc định: ttp) ---------- */
function duocXemGiaSi(u) {
  var ds = (caiDat()['TK_GIA_SI'] || 'ttp').toLowerCase().split(/[,;\s]+/).filter(String);
  return ds.indexOf(String(u).toLowerCase()) >= 0;
}
function soBGSi(sh) {
  var bd = Number(caiDat()['SO_BG_SI_BAT_DAU']) || 1;
  return bd + Math.max(0, sh.getLastRow() - 1);
}
function layGiaSi(token) {
  var tk = kiemToken(token);
  if (!tk) return { hetPhien: true, loi: 'Phiên đăng nhập hết hạn, đăng nhập lại.' };
  if (!duocXemGiaSi(tk.u)) return { loi: 'Tài khoản này không xem được giá sỉ.' };
  var ds = docBang('GiaSi').filter(function (r) { return !co(r['Ẩn']); }).map(function (r) {
    return { ma: String(r['Mã']).trim(), ten: String(r['Tên'] || ''), mota: String(r['Mô tả'] || ''), hieu: String(r['Thương hiệu'] || ''),
      loai: String(r['Chủng loại'] || 'TBVS'), dvt: String(r['ĐVT'] || 'Cái'), gia: so(r['Giá sỉ chưa thuế']) };
  });
  var cd = caiDat(), sh = SpreadsheetApp.getActive().getSheetByName('BaoGiaSi');
  return { ds: ds, nguoiGui: tk.ten, vat: Number(cd['THUE_VAT']) || 8, soTiep: sh ? soBGSi(sh) : (Number(cd['SO_BG_SI_BAT_DAU']) || 1) };
}
function luuBaoGiaSi(d) {
  var tk = kiemToken(d.token);
  if (!tk || !duocXemGiaSi(tk.u)) return { loi: 'Không có quyền.' };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('BaoGiaSi');
    if (!sh) { sh = ss.insertSheet('BaoGiaSi'); sh.appendRow(['Thời gian', 'Số', 'Người gửi', 'Kính gửi', 'Công ty', 'SĐT', 'Công trình', 'Chi tiết', 'Trước thuế', 'Tổng có VAT']); sh.setFrozenRows(1); }
    var b = d.bg || {}, kh = b.kh || {};
    var so_ = d.so || (soBGSi(sh) + '/BG/TM-ĐT/' + new Date().getFullYear());
    sh.appendRow([new Date(), so_, chu(b.nguoiGui || tk.ten, 80), chu(kh.ten, 120), chu(kh.cty, 200),
      chu(kh.sdt, 30), chu(kh.ct, 200),
      (b.dong || []).slice(0, 100).map(function (r) { return r.ten + ' x ' + r.sl + ' @' + r.gia; }).join('\n'), Number(b.truocThue) || 0, Number(b.tong) || 0]);
    return { so: so_ };
  } finally { lock.releaseLock(); }
}

/* ---------- Bộ hàng: công thức ở trang BoHang, tồn chỉ đếm theo từng món ---------- */
var BO_HANG_COT = ['Mã bộ', 'Tên bộ', 'Mã món', 'Số lượng'];
/* {mã bộ: {ten, mon: {mã món: số lượng trong 1 bộ}}} */
function congThucBo() {
  if (!SpreadsheetApp.getActive().getSheetByName('BoHang')) return {};
  var ct = {};
  docNho('BoHang').forEach(function (r) {
    var bo = String(r['Mã bộ']).trim(), mon = String(r['Mã món']).trim();
    if (!mon || mon === bo) return;
    var b = ct[bo] = ct[bo] || { ten: '', mon: {} };
    b.ten = b.ten || String(r['Tên bộ']).trim();
    b.mon[mon] = (b.mon[mon] || 0) + (so(r['Số lượng']) || 1);
  });
  return ct;
}
/* {mã: số} có cả mã bộ -> {mã món: số}. Bộ nằm trong bộ cũng tách, tối đa 5 lớp. */
function tachBo(doi, ct, lop) {
  var kq = {};
  Object.keys(doi).forEach(function (ma) {
    var con = {};
    if (ct[ma] && (lop || 0) < 5) { Object.keys(ct[ma].mon).forEach(function (m) { con[m] = ct[ma].mon[m] * doi[ma]; }); con = tachBo(con, ct, (lop || 0) + 1); }
    else con[ma] = doi[ma];
    Object.keys(con).forEach(function (m) { kq[m] = (kq[m] || 0) + con[m]; });
  });
  return kq;
}
/* Số bộ còn bán được = món còn ít nhất. Có món chưa có số tồn thì chưa biết (null). */
function tonBo(ma, ct, tonMon) {
  var mot = {}, it = null; mot[ma] = 1; mot = tachBo(mot, ct);
  var ds = Object.keys(mot);
  for (var i = 0; i < ds.length; i++) {
    var t = tonMon[ds[i]];
    if (t === null || t === undefined) return null;
    t = ct[ma] ? Math.floor(t / mot[ds[i]]) : t;
    if (it === null || t < it) it = t;
  }
  return it;
}

/* ---------- Tồn kho đọc từ sổ bán hàng ----------
 * CaiDat LINK_TON_KHO = link 1 file Google Sheets do sổ tự ghi, trang đầu có cột: Mã | Tên | Đơn vị | Tồn | Cập nhật.
 * Chỉ đọc. Mã nào thấy trong sổ thì app dùng số tồn của sổ, mã khác vẫn dùng cột Tồn kho trong SanPham. */
var GHEP_MA_COT = ['Mã trong sổ', 'Tên trong sổ', 'Mã app', 'Số cái mỗi đơn vị', 'Đơn vị'];
function docSoTon() {
  var v = SpreadsheetApp.openByUrl(caiDat().LINK_TON_KHO).getSheets()[0].getDataRange().getValues();
  var dau = v.shift().map(function (h) { return String(h).trim(); });
  var cot_ = ['Mã', 'Tên', 'Đơn vị', 'Tồn'].map(function (t) { var i = dau.indexOf(t); if (i < 0) throw new Error('bảng tồn kho thiếu cột ' + t); return i; });
  var cLuc = dau.indexOf('Cập nhật');
  return v.filter(function (r) { return String(r[cot_[0]]).trim() !== ''; }).map(function (r) {
    return { ma: String(r[cot_[0]]).trim(), ten: String(r[cot_[1]]).trim(), dvt: String(r[cot_[2]]).trim().toLowerCase(), ton: r[cot_[3]] === '' ? NaN : Number(r[cot_[3]]), luc: cLuc < 0 ? '' : r[cLuc] };
  });
}
function boDauHoa(x) { return String(x || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Đ/g, 'D'); }
/* Đoán mã app khi tên hàng trong sổ có đúng 1 mã. Tên bắt đầu bằng phụ kiện (nắp, chân, két...) thì không đoán. */
function doanMa(h, dsMa, ct) {
  if (dsMa.indexOf(h.ma) >= 0 || ct[h.ma]) return h.ma;
  var bo = Object.keys(ct).filter(function (b) { return ct[b].ten && boDauHoa(ct[b].ten) === boDauHoa(h.ten); });
  if (bo.length === 1) return bo[0];
  if (/^(NAP|CHAN|KET|VAN|RON|GIOANG|VOI|XIT|XA|DAY|BO XA|PHU KIEN|PK)([^A-Z0-9]|$)/.test(boDauHoa(h.ten))) return '';
  var hop = dsMa.filter(function (m) {
    var mau = boDauHoa(m).split(/[^A-Z0-9]+/).map(function (k) { return k.replace(/([A-Z])(\d)/g, '$1[ -]?$2'); }).join('[ -]?');
    return new RegExp('(^|[^A-Z0-9])' + mau + '(?![A-Z0-9])').test(boDauHoa(h.ten));
  });
  hop = hop.filter(function (m) { return !hop.some(function (k) { return k !== m && k.indexOf(m) === 0; }); });
  return hop.length === 1 && !ct[hop[0]] ? hop[0] : '';   // mẫu bán kèm món khác (vd CD48 kèm nắp): không rõ sổ tính cả bộ hay riêng món, để người chọn
}
function heSo(dvt) { return /^(cái|bộ|viên|chiếc)$/.test(dvt) ? 1 : ''; }
function layTonSo() {
  try {
    var dsMa = docBang('SanPham').map(function (r) { return String(r['Mã']).trim(); }), ghep = {}, demDoan = {}, ton = {}, luc = '', ct = congThucBo();
    var sh = SpreadsheetApp.getActive().getSheetByName('GhepMa');
    if (sh) docBang('GhepMa').forEach(function (r) { ghep[String(r['Mã trong sổ']).trim()] = { ma: String(r['Mã app']).trim(), hs: so(r['Số cái mỗi đơn vị']) }; });
    var ds = docSoTon().map(function (h) {
      var g = ghep[h.ma];
      if (!g) { g = { ma: doanMa(h, dsMa, ct), hs: heSo(h.dvt), doan: true }; if (g.ma) demDoan[g.ma] = (demDoan[g.ma] || 0) + 1; }
      if (h.luc) luc = h.luc instanceof Date ? h.luc.getTime() : String(h.luc);
      return { ma: g.ma, sl: h.ton * g.hs, dung: !!g.ma && g.hs > 0 && !isNaN(h.ton), doan: g.doan };
    });
    ds.forEach(function (x) {
      if (!x.dung || (x.doan && demDoan[x.ma] > 1)) return;   // 2 mặt hàng cùng đoán ra 1 mã: chờ chọn ở trang GhepMa
      ton[x.ma] = (ton[x.ma] || 0) + x.sl;
    });
    ton = tachBo(ton, ct);
    Object.keys(ton).forEach(function (m) { ton[m] = Math.floor(ton[m] + 1e-6); });
    return { ton: ton, luc: luc };
  } catch (e) {
    console.log('Không đọc được tồn kho từ sổ: ' + e);
    return { ton: {}, loi: 'Không đọc được bảng tồn kho của sổ: ' + String(e.message || e) };
  }
}
/* Menu TTP: ghi các mặt hàng của sổ chưa có vào trang GhepMa kèm mã đoán sẵn, để xem lại và sửa. */
function capNhatGhepMa() {
  if (!caiDat().LINK_TON_KHO) throw new Error('Trang CaiDat chưa có LINK_TON_KHO.');
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('GhepMa'), co_ = {}, ct = congThucBo(), dsMa = docBang('SanPham').map(function (r) { return String(r['Mã']).trim(); });
  if (!sh) { sh = ss.insertSheet('GhepMa'); sh.getRange(1, 1, 1, GHEP_MA_COT.length).setValues([GHEP_MA_COT]).setFontWeight('bold'); sh.setFrozenRows(1); }
  docBang('GhepMa').forEach(function (r) { co_[String(r['Mã trong sổ']).trim()] = 1; });
  var them = docSoTon().filter(function (h) { return !co_[h.ma]; }).map(function (h) { return [chu(h.ma, 60), chu(h.ten, 200), doanMa(h, dsMa, ct), heSo(h.dvt), chu(h.dvt, 20)]; });
  if (them.length) sh.getRange(sh.getLastRow() + 1, 1, them.length, GHEP_MA_COT.length).setValues(them);
  xoaNho();
  var trong = them.filter(function (r) { return !r[2] || !r[3]; }).length;
  ss.toast('Thêm ' + them.length + ' mặt hàng vào trang GhepMa, ' + trong + ' dòng cần điền Mã app hoặc Số cái mỗi đơn vị.', 'Ghép mã', 20);
  return them.length;
}

/* ---------- Nhập hàng: nhận bảng chép từ sổ bán hàng, cộng Tồn kho ---------- */
var TON_TU_SO = 'Tồn kho đang tự lấy từ sổ bán hàng, không cần dán bảng nữa.';
var NHAP_HANG_COT = ['Ngày', 'Nhà cung cấp', 'Số hóa đơn', 'Mã trong sổ', 'Tên hàng', 'Mã app', 'Số lượng', 'Đơn vị', 'Giá nhập', 'Thành tiền', 'Cộng vào tồn', 'Khóa', 'Ghi lúc'];
/* Khóa nhận ra 1 dòng của sổ. app/nhap-hang.html ghép y hệt để biết dòng nào đã nhập. */
function khoaNhap(r) {
  return [r.ngay, r.maSo, r.ncc, r.hd, r.sl, r.gia].map(function (x) { return String(x === undefined || x === null ? '' : x).replace(/\|/g, '/').trim(); }).join('|');
}
function laySoNhap(token) {
  var tk = kiemToken(token);
  if (!tk) return { hetPhien: true, loi: 'Phiên đăng nhập hết hạn, đăng nhập lại.' };
  if (!duocXemGiaSi(tk.u)) return { loi: 'Tài khoản này không có quyền nhập hàng.' };
  if (caiDat().LINK_TON_KHO) return { loi: TON_TU_SO };
  var da = {}, ghep = {};
  docBang('NhapHang').forEach(function (r) { var k = String(r['Khóa']); da[k] = (da[k] || 0) + 1; ghep[k.split('|')[1]] = String(r['Mã app']);   /* lấy từ Khóa: ô Mã trong sổ có thể bị Sheets đổi 007 thành 7 */ });
  var ct = congThucBo(), tonMon = {}, ten = {}, dsSp = docBang('SanPham');
  dsSp.forEach(function (r) { var m = String(r['Mã']).trim(); tonMon[m] = so(r['Tồn kho']); ten[m] = String(r['Tên']); });
  Object.keys(ct).forEach(function (m) { if (!(m in ten)) ten[m] = ct[m].ten; });
  return { da: da, ghep: ghep, link: caiDat().LINK_SO_BAN_HANG || '',
    sp: Object.keys(ten).map(function (m) {
      var o = { ma: m, ten: ten[m], ton: tonBo(m, ct, tonMon) }, mot = {};
      if (ct[m]) { mot[m] = 1; o.mon = tachBo(mot, ct); o.tenBo = ct[m].ten; }
      return o;
    }) };
}
/* d.dong = [{ngay, ncc, hd, maSo, ten, dvt, sl, gia, tien, ma, slTon, lan}]. lan = dòng giống hệt thứ mấy trong bảng dán; đã ghi đủ số lần đó thì bỏ qua. */
function ghiNhapHang(d) {
  var tk = kiemToken(d.token);
  if (!tk) return { hetPhien: true, loi: 'Phiên đăng nhập hết hạn, đăng nhập lại.' };
  if (!duocXemGiaSi(tk.u)) return { loi: 'Tài khoản này không có quyền nhập hàng.' };
  if (caiDat().LINK_TON_KHO) return { loi: TON_TU_SO };
  var dong = d.dong || [];
  if (!dong.length || dong.length > 500) return { loi: 'Mỗi lần nhập từ 1 đến 500 dòng.' };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var coMa = {}, da = {}, doi = {}, ghi = [], kho = [], trung = 0, luc = new Date(), ct = congThucBo();
    docBang('SanPham').forEach(function (r) { coMa[String(r['Mã']).trim()] = 1; });
    var sh = bang('NhapHang'), shKho = bang('NhapKho');
    docBang('NhapHang').forEach(function (r) { var k = String(r['Khóa']); da[k] = (da[k] || 0) + 1; });
    for (var i = 0; i < dong.length; i++) {
      var r = dong[i], sl = Number(r.slTon), k = khoaNhap(r);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(r.ngay))) return { loi: 'Dòng ' + (i + 1) + ': ngày không đúng.' };
      var mot = {}; mot[r.ma] = 1;
      var la = Object.keys(tachBo(mot, ct)).filter(function (m) { return !coMa[m]; });
      if (la.length) return { loi: 'Không thấy mã ' + chu(la.join(', '), 100) + ' trong trang SanPham.' };
      if (!(sl > 0) || sl !== Math.floor(sl)) return { loi: 'Mã ' + r.ma + ': số cộng vào tồn phải là số nguyên lớn hơn 0.' };
      if ((da[k] || 0) >= (Number(r.lan) || 1)) { trung++; continue; }
      da[k] = (da[k] || 0) + 1; doi[r.ma] = (doi[r.ma] || 0) + sl;
      var p = r.ngay.split('-'), ngay = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
      ghi.push([ngay, chu(r.ncc, 120), chu(r.hd, 60), chu(r.maSo, 60), chu(r.ten, 200), r.ma, Number(r.sl) || 0, chu(r.dvt, 20), Number(r.gia) || 0, Number(r.tien) || 0, sl, k, luc]);
      kho.push([ngay, r.ma, sl, chu('Sổ bán hàng: ' + (r.ncc || '') + (r.hd ? ', HĐ ' + r.hd : ''), 200), 'x']);
    }
    if (ghi.length) {
      sh.getRange(sh.getLastRow() + 1, 1, ghi.length, NHAP_HANG_COT.length).setValues(ghi);
      shKho.getRange(shKho.getLastRow() + 1, 1, kho.length, 5).setValues(kho);
      doi = tachBo(doi, ct); doiTon(doi, true);
    }
    var ton = {};
    docBang('SanPham').forEach(function (r) { var m = String(r['Mã']).trim(); if (doi[m]) ton[m] = so(r['Tồn kho']); });
    return { them: ghi.length, trung: trung, ton: ton };
  } finally { lock.releaseLock(); }
}

/* ---------- Tồn kho, tổng hợp: tự chạy khi sửa trong Sheets ---------- */
function onEdit(e) {
  var r = e && e.range; if (!r) return;
  var sh = r.getSheet(), ten = sh.getName(), dau = r.getRow(), so_ = r.getNumRows();
  xoaNho();
  if (ten === 'TaiKhoan') {   // vừa đổi mật khẩu thì mở khóa tài khoản đó
    var c = CacheService.getScriptCache();
    sh.getRange(dau, 1, so_, 1).getValues().forEach(function (v) { if (v[0]) c.remove('sai_' + String(v[0]).trim().toLowerCase()); });
  }
  if (ten !== 'DonHang' && ten !== 'NhapKho') return;
  var khoa = LockService.getScriptLock(); khoa.waitLock(10000);
  try {
    if (ten === 'DonHang') { truKhoTheoDon(sh, dau, so_); tinhTongHop(); }
    else congNhapKho(sh, dau, so_);
  } finally { khoa.releaseLock(); }
}
function onOpen() {
  SpreadsheetApp.getUi().createMenu('TTP')
    .addItem('Cập nhật bảng tổng hợp', 'tinhTongHop')
    .addItem('Ghép mã với sổ bán hàng', 'capNhatGhepMa')
    .addItem('Thêm mẫu còn thiếu, kiểm tra cài đặt', 'nangCap').addToUi();
  try { tinhTongHop(); } catch (e) { console.log('Chưa tính được tổng hợp: ' + e); }
}
/* doi = {mã: số cộng thêm (âm là trừ)}. taoMoi: ô tồn đang trống thì coi là 0. Trả về {mã: số đã đổi thật}. */
function doiTon(doi, taoMoi, khongTach) {   // mã bộ thì tự tách ra từng món; khongTach: doi đã là từng món
  if (!khongTach) doi = tachBo(doi, congThucBo());
  var sh = bang('SanPham'), v = sh.getDataRange().getValues(), cTon = cot(sh, 'Tồn kho'), lam = {};
  for (var i = 1; i < v.length; i++) {
    var ma = String(v[i][0]).trim(), ton = so(v[i][cTon - 1]);
    if (!doi[ma] || lam[ma] || (ton === null && !taoMoi)) continue;
    sh.getRange(i + 1, cTon).setValue((ton || 0) + doi[ma]); lam[ma] = doi[ma];
  }
  xoaNho();
  return lam;
}
/* Trạng thái "Đã giao": trừ tồn. Đổi sang trạng thái khác: trả lại đúng số đã trừ. Cột "Đã trừ kho" ghi lại để không trừ 2 lần. */
function truKhoTheoDon(sh, dau, soDong) {
  var cTT = cot(sh, 'Trạng thái'), cCT = cot(sh, 'Chi tiết'), cTru = cot(sh, 'Đã trừ kho');
  if (!cTT || !cCT) return;
  if (!cTru) { cTru = sh.getLastColumn() + 1; sh.getRange(1, cTru).setValue('Đã trừ kho'); }
  for (var i = Math.max(2, dau); i < dau + soDong && i <= sh.getLastRow(); i++) {
    var giao = /đã giao|hoàn/i.test(String(sh.getRange(i, cTT).getValue())), oTru = sh.getRange(i, cTru), da = String(oTru.getValue()), doi = {}, lam;
    if (giao && !da) {
      tachDong(sh.getRange(i, cCT).getValue()).forEach(function (d) { doi[d.ma] = (doi[d.ma] || 0) - d.sl; });
      lam = doiTon(doi, false);
      oTru.setValue(Object.keys(lam).map(function (m) { return m + ': ' + (-lam[m]); }).join(', ') || 'Không có số tồn');
    } else if (!giao && da) {
      da.split(', ').forEach(function (x) { var m = x.match(/^(.+): (\d+)$/); if (m) doi[m[1]] = Number(m[2]); });
      doiTon(doi, false, true); oTru.setValue('');
    }
  }
}
function congNhapKho(sh, dau, soDong) {
  var coMa = {}; docBang('SanPham').forEach(function (r) { coMa[String(r['Mã']).trim()] = 1; });
  for (var i = Math.max(2, dau); i < dau + soDong && i <= sh.getLastRow(); i++) {
    var v = sh.getRange(i, 1, 1, 5).getValues()[0], ma = String(v[1]).trim(), sl = so(v[2]);
    if (!ma || !sl || String(v[4]) !== '') continue;
    var doi = {}; doi[ma] = sl; doi = tachBo(doi, congThucBo());
    var la = Object.keys(doi).filter(function (m) { return !coMa[m]; });
    if (la.length) { sh.getRange(i, 5).setValue('Không thấy mã ' + la.join(', ') + ' trong SanPham'); continue; }
    doiTon(doi, true, true);
    sh.getRange(i, 5).setValue(doi[ma] ? 'x' : 'x: ' + Object.keys(doi).map(function (m) { return m + ' ' + (doi[m] > 0 ? '+' : '') + doi[m]; }).join(', '));
    if (v[0] === '') sh.getRange(i, 1).setValue(new Date());
  }
}
function tinhTongHop() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('TongHop') || ss.insertSheet('TongHop');
  var thang = {}, mau = {}, tt = {};
  docBang('DonHang').forEach(function (r) {
    var t = String(r['Trạng thái'] || 'Mới').trim(), huy = /h[ủu][ỷy]/i.test(t);
    tt[t] = (tt[t] || 0) + 1;
    if (!(r['Thời gian'] instanceof Date)) return;
    var k = Utilities.formatDate(r['Thời gian'], 'Asia/Ho_Chi_Minh', 'yyyy-MM');
    var o = thang[k] = thang[k] || { don: 0, huy: 0, tien: 0, giao: 0 };
    if (huy) { o.huy++; return; }
    o.don++; o.tien += so(r['Tạm tính']) || 0;
    if (/đã giao|hoàn/i.test(t)) o.giao += so(r['Tạm tính']) || 0;
    tachDong(r['Chi tiết']).forEach(function (d) { var m = mau[d.ma] = mau[d.ma] || { sl: 0, tien: 0 }; m.sl += d.sl; m.tien += (d.gia || 0) * d.sl; });
  });
  var dong = [['Trang này tự tính từ trang DonHang, không cần sửa tay.', '', '', '', ''],
    ['Tháng', 'Số đơn', 'Đơn hủy', 'Tạm tính (trừ đơn hủy)', 'Đã giao']];
  Object.keys(thang).sort().reverse().slice(0, 12).forEach(function (k) { var o = thang[k]; dong.push(['Tháng ' + k.slice(5) + '/' + k.slice(0, 4), o.don, o.huy, o.tien, o.giao]); });
  dong.push(['', '', '', '', ''], ['Trạng thái', 'Số đơn', '', '', '']);
  Object.keys(tt).forEach(function (k) { dong.push([k, tt[k], '', '', '']); });
  dong.push(['', '', '', '', ''], ['Mẫu đặt nhiều', 'Số lượng', '', 'Thành tiền', '']);
  Object.keys(mau).sort(function (a, b) { return mau[b].tien - mau[a].tien; }).slice(0, 20).forEach(function (m) { dong.push([m, mau[m].sl, '', mau[m].tien, '']); });
  sh.clearContents();
  sh.getRange(1, 1, dong.length, 5).setValues(dong);
  sh.getRange('D:E').setNumberFormat('#,##0');
}

/* ---------- Nâng cấp: chạy 1 lần sau khi dán bản Code.gs mới (chạy lại nhiều lần cũng không sao) ---------- */
var MAU_THEM = (function () {
  var ds = [], BM = '001 002 003 004 005 006 007 008 009 010 011 012 013 014 015 016 017 018 019 020 021 022 024 025 026 027 028 029 030 031 032 033 034 035 036 038 039'.split(' ');
  BM.forEach(function (n) { ds.push(['BM' + n, "Bông gió", 'BONG', 29900, "Giá 1 viên"]); });
  return ds.concat([["GKS-KC", "Gạch kính Kim Cương", "GKS", 55000, "Giá 1 viên"], ["GKS-BB", "Gạch kính Bọt biển", "GKS", 55000, "Giá 1 viên"], ["GKS-SD", "Gạch kính Sọc đũa", "GKS", 55000, "Giá 1 viên"], ["BK990", "Bồn cầu (thanh lý)", "SALE", 2199000, ""]]);
})();
/* Món lẻ không bán riêng trên web: thêm vào SanPham ở dạng Ẩn để có chỗ ghi tồn */
var MON_LE = [['CD48-THAN', 'Thân cầu King CD48 (chưa nắp)'], ['NAP-EM', 'Nắp êm'], ['NAP-THUONG', 'Nắp thường']];
var BO_MAU = [['CD48', 'King CD48 kèm nắp êm', 'CD48-THAN', 1], ['CD48', '', 'NAP-EM', 1],
  ['CD48-NT', 'King CD48 đổi nắp thường', 'CD48-THAN', 1], ['CD48-NT', '', 'NAP-THUONG', 1],
  ['BO-KING', 'King + La + Nắp êm', 'CD48-THAN', 1], ['BO-KING', '', 'LT04', 1], ['BO-KING', '', 'NAP-EM', 1]];
function nangCap() {
  var ss = SpreadsheetApp.getActive(), bao = [];
  khoiTao();
  var shSp = bang('SanPham'), coMa = {}, them;
  docBang('SanPham').forEach(function (r) { coMa[String(r['Mã']).trim()] = 1; });
  them = MAU_THEM.filter(function (p) { return !coMa[p[0]]; });
  them.forEach(function (p) { shSp.appendRow([p[0], p[1], p[2], p[3], '', '', p[4]]); });
  bao.push('Đã thêm ' + them.length + ' mẫu còn thiếu vào trang SanPham.');
  var ct = congThucBo(), dungMon = {};
  Object.keys(ct).forEach(function (b) { Object.keys(ct[b].mon).forEach(function (m) { dungMon[m] = 1; }); });
  var monMoi = MON_LE.filter(function (m) { return dungMon[m[0]] && !coMa[m[0]]; });
  monMoi.forEach(function (m) { shSp.appendRow([m[0], m[1], '', '', '', '', '', '', '', '', 'x']); });
  if (monMoi.length) bao.push('Đã thêm món lẻ ' + monMoi.map(function (m) { return m[0]; }).join(', ') + '. Xem lại công thức ở trang BoHang, nhất là mã lavabo trong BO-KING.');
  docBang('SanPham').forEach(function (r) {
    var ma = String(r['Mã']).trim();
    if (ct[ma] && so(r['Tồn kho']) !== null) bao.push('CẦN LÀM: tồn của ' + ma + ' nay tính từ ' + Object.keys(ct[ma].mon).join(', ') + '. Ghi số đếm thực tế vào các mã đó rồi xóa số ' + r['Tồn kho'] + ' ở dòng ' + ma + '.');
  });
  var shN = bang('Nhom'), coN = {}; docBang('Nhom').forEach(function (r) { coN[String(r['Mã nhóm']).trim()] = 1; });
  [['BONG', 'Gạch bông gió'], ['GKS', 'Gạch kính sáng'], ['SALE', 'Sale – Thanh lý']].forEach(function (n) { if (!coN[n[0]]) shN.appendRow(n); });
  var shD = bang('DonHang'), cTT = cot(shD, 'Trạng thái');
  if (!cot(shD, 'Đã trừ kho')) {   // đơn đã giao từ trước: đánh dấu để không bị trừ kho lại
    var cTru = shD.getLastColumn() + 1; shD.getRange(1, cTru).setValue('Đã trừ kho');
    for (var i = 2; i <= shD.getLastRow(); i++) if (/đã giao|hoàn/i.test(String(shD.getRange(i, cTT).getValue()))) shD.getRange(i, cTru).setValue('Giao trước khi nâng cấp');
  }
  shD.getRange(2, cTT, Math.max(1, shD.getMaxRows() - 1), 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Mới', 'Đã xác nhận', 'Đang giao', 'Đã giao', 'Hủy'], true).setAllowInvalid(true).build());
  bao.push('Đã mã hóa ' + maHoaMatKhau() + ' mật khẩu.');
  if (docBang('TaiKhoan').some(function (r) { return String(r['Mật khẩu']) === MK_MAU; })) bao.push('CẦN LÀM: có tài khoản còn dùng mật khẩu mẫu, đổi ở trang TaiKhoan.');
  xoaNho();
  if (!String(caiDat().EMAIL_BAO_DON || '').trim()) bao.push('CẦN LÀM: ô EMAIL_BAO_DON trong trang CaiDat đang trống nên chưa có email báo đơn mới.');
  tinhTongHop();
  ss.toast(bao.join('\n'), 'Nâng cấp xong', 30);
  console.log(bao.join('\n'));
  return bao;
}

/* ---------- Tạo trang tính lần đầu (chạy 1 lần trong trình soạn Apps Script) ---------- */
function khoiTao() {
  var ss = SpreadsheetApp.getActive();
  function tao(ten, dau, dong) {
    var sh = ss.getSheetByName(ten);
    if (sh) return sh;
    sh = ss.insertSheet(ten);
    sh.getRange(1, 1, 1, dau.length).setValues([dau]).setFontWeight('bold').setBackground('#0b4f9c').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    if (dong && dong.length) sh.getRange(2, 1, dong.length, dau.length).setValues(dong);
    return sh;
  }
  var sp = [["CK30","Slim","1K"],["CK32","Vege","1K"],["CK66","Galaxy","1K"],["CK67","Water","1K"],["CK69","River","1K"],["CK79","Everest","1K"],["CK99","Lux","1K"],["CKA300","","1K"],["CD48","King","2K"],["CD44","Queen","2K"],["CD70","Sand","2K"],["CD07G","Ruby","2K"],["CE01","Era","2K"],["CT04","Xổm + két treo","XOM"],["LD01","Lavabo đặt bàn","LVB",1230000],["LD02","Lavabo đặt bàn","LVB",1230000],["LD03","Lavabo đặt bàn","LVB",1230000],["LD05","Lavabo đặt bàn","LVB",1590000],["LB01","Lavabo âm bàn","LVB"],["LT03","Lavabo treo + chân treo","LVB",680000],["LT04","Lavabo treo tường","LVB"],["LT04-CD","Lavabo LT04 + chân dài","LVB"],["LT04-CT","Lavabo LT04 + chân treo","LVB"],["LV02","Lavabo vuông + chân","LVB"],["UT14","Bồn tiểu nam","TIEU",1180000],["UT15","Bồn tiểu nam","TIEU"],["UT01","Bồn tiểu nam","TIEU"]];
  var shSp = tao('SanPham', ['Mã', 'Tên', 'Nhóm', 'Giá lẻ', 'Giá đại lý', 'Tồn kho', 'Kèm theo', 'Mô tả', 'Kích thước', 'Ảnh Drive', 'Ẩn'],
    sp.map(function (r) { return [r[0], r[1], r[2], r[3] || '', '', '', '', '', '', '', '']; }));
  shSp.getRange('D:E').setNumberFormat('#,##0');
  tao('Nhom', ['Mã nhóm', 'Tên nhóm'], [['1K', 'Bồn cầu 1 khối'], ['2K', 'Bồn cầu 2 khối'], ['XOM', 'Bồn cầu xổm & két treo'], ['LVB', 'Lavabo'], ['TIEU', 'Bồn tiểu nam'], ['BONG', 'Gạch bông gió'], ['GKS', 'Gạch kính sáng'], ['SALE', 'Sale – Thanh lý']]);
  tao('TaiKhoan', ['Tên đăng nhập', 'Mật khẩu', 'Tên hiển thị', 'Hoạt động'], [['ttp', 'doi-mat-khau-nay', 'TTP', true]]);
  tao('DonHang', ['Thời gian', 'Mã đơn', 'Loại', 'Tài khoản', 'Người nhận', 'SĐT', 'Địa chỉ', 'Chi tiết', 'Tạm tính', 'Ghi chú', 'Trạng thái', 'Đã trừ kho']).getRange('I:I').setNumberFormat('#,##0');
  tao('NhapKho', ['Ngày', 'Mã', 'Số lượng', 'Ghi chú', 'Đã cộng']);
  tao('BoHang', BO_HANG_COT, BO_MAU);
  tao('NhapHang', NHAP_HANG_COT).getRange('I:J').setNumberFormat('#,##0');
  tao('CaiDat', ['Khóa', 'Giá trị', 'Ghi chú'], [
    ['ZALO_KHACH', '', 'Số Zalo nhận đơn khách lẻ'],
    ['ZALO_DAILY', '', 'Số Zalo nhận đơn đại lý (trống = dùng ZALO_KHACH)'],
    ['HOTLINE', '', 'Số gọi điện'],
    ['NGUONG_SAP_HET', 3, 'Tồn từ 1 đến số này thì khách thấy "Sắp hết"'],
    ['EMAIL_BAO_DON', '', 'Email nhận tin báo khi có đơn mới (trống = không gửi)'],
    ['TK_GIA_SI', 'ttp', 'Tài khoản được làm báo giá sỉ, cách nhau dấu phẩy'],
    ['SO_BG_SI_BAT_DAU', 99, 'Số báo giá sỉ đầu tiên trong app'],
    ['THUE_VAT', 8, 'Thuế GTGT mặc định (%) cho báo giá sỉ']
  ]);
  tao('GiaSi', ['Mã', 'Tên', 'Mô tả', 'Thương hiệu', 'Chủng loại', 'ĐVT', 'Giá sỉ chưa thuế', 'Ẩn']).getRange('G:G').setNumberFormat('#,##0');
  tao('BaoGiaSi', ['Thời gian', 'Số', 'Người gửi', 'Kính gửi', 'Công ty', 'SĐT', 'Công trình', 'Chi tiết', 'Trước thuế', 'Tổng có VAT']);
  var mac = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (mac && ss.getSheets().length > 1 && mac.getLastRow() === 0) ss.deleteSheet(mac);
}
