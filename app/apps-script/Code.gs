/**
 * Máy chủ cho app đặt hàng Thiên Thanh – Google Apps Script gắn với 1 file Google Sheets.
 * Cài: xem HUONG_DAN.md. Lần đầu chạy hàm khoiTao() để tạo các trang tính.
 *
 * Trang tính:
 *  SanPham  : Mã | Tên | Nhóm | Giá lẻ | Giá đại lý | Tồn kho | Kèm theo | Mô tả | Kích thước | Ảnh Drive | Ẩn
 *             (ô trống = app giữ thông tin có sẵn trong catalogue)
 *  Nhom     : Mã nhóm | Tên nhóm
 *  TaiKhoan : Tên đăng nhập | Mật khẩu | Tên hiển thị | Hoạt động
 *  DonHang  : app tự ghi; chị sửa cột "Trạng thái" thì đại lý thấy trong mục Đơn hàng
 *  CaiDat   : Khóa | Giá trị  (ZALO_KHACH, ZALO_DAILY, HOTLINE, NGUONG_SAP_HET, EMAIL_BAO_DON, TK_GIA_SI, SO_BG_SI_BAT_DAU)
 *  GiaSi    : Mã | Tên | Mô tả | Thương hiệu | Chủng loại | ĐVT | Giá sỉ chưa thuế | Ẩn  (chỉ tài khoản trong TK_GIA_SI xem được)
 *  BaoGiaSi : app tự ghi mỗi báo giá sỉ đã in / gửi
 *
 * Khách lẻ chỉ nhận: giá lẻ + Còn hàng / Sắp hết / Hết hàng.
 * Số tồn chỉ trả về khi có mã đăng nhập hợp lệ; giá đại lý chỉ cho tài khoản trong TK_GIA_SI (mặc định ttp).
 */

var NGAY_PHIEN = 30;

function doGet() { return traVe({ ok: true, ten: 'Thiên Thanh API' }); }

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.a === 'sp') return traVe(layDanhSach(d.token));
    if (d.a === 'dangNhap') return traVe(dangNhap(d.u, d.p));
    if (d.a === 'don') return traVe(ghiDon(d));
    if (d.a === 'donToi') return traVe(donCuaToi(d.token));
    if (d.a === 'yeuCau') return traVe(ghiYeuCau(d));
    if (d.a === 'tin') return traVe(layTin());
    if (d.a === 'giaSi') return traVe(layGiaSi(d.token));
    if (d.a === 'luuBGSi') return traVe(luuBaoGiaSi(d));
    return traVe({ loi: 'Yêu cầu không hợp lệ' });
  } catch (err) {
    return traVe({ loi: String(err.message || err) });
  }
}

function traVe(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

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
  docBang('CaiDat').forEach(function (r) { o[String(r['Khóa']).trim()] = String(r['Giá trị']).trim(); });
  return o;
}
function so(v) {
  if (v === '' || v === null || v === undefined) return null;
  var n = Number(String(v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? null : n;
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
function dangNhap(u, pw) {
  u = String(u || '').trim().toLowerCase();
  var tk = docBang('TaiKhoan').filter(function (r) { return String(r['Tên đăng nhập']).trim().toLowerCase() === u; })[0];
  if (!tk || String(tk['Mật khẩu']) !== String(pw) || !co(tk['Hoạt động'])) {
    Utilities.sleep(800);
    return { loi: 'Sai tên đăng nhập hoặc mật khẩu.' };
  }
  return { ten: String(tk['Tên hiển thị'] || tk['Tên đăng nhập']), token: taoToken(u), giaSi: duocXemGiaSi(u) };
}

/* ---------- Danh sách sản phẩm ---------- */
function layDanhSach(token) {
  var dl = kiemToken(token);
  var xemGiaDl = !!dl && duocXemGiaSi(dl.u);
  var cd = caiDat();
  var nguong = so(cd.NGUONG_SAP_HET) || 3;
  var sp = docBang('SanPham').map(function (r) {
    var o = { ma: String(r['Mã']).trim() };
    if (r['Tên'] !== '') o.ten = String(r['Tên']);
    if (r['Nhóm'] !== '') o.nhom = String(r['Nhóm']).trim();
    var g = so(r['Giá lẻ']); if (g !== null) o.gia = g;
    if (r['Kèm theo'] !== '') o.giaPhu = String(r['Kèm theo']);
    if (r['Mô tả'] !== '') o.mota = String(r['Mô tả']);
    if (r['Kích thước'] !== '') o.kt = String(r['Kích thước']);
    if (r['Ảnh Drive'] !== '') o.anh = String(r['Ảnh Drive']).split(/[\s,;]+/).map(idDrive).filter(String);
    if (co(r['Ẩn'])) o.an = true;
    var ton = so(r['Tồn kho']);
    if (ton !== null) o.tinh = ton <= 0 ? 'het' : (ton <= nguong ? 'it' : 'con');
    if (dl) {
      o.ton = ton;
      if (xemGiaDl) o.giaDl = so(r['Giá đại lý']);   // giá đại lý: chỉ tài khoản trong TK_GIA_SI (ttp)
    }
    return o;
  });
  var nhom = docBang('Nhom').map(function (r) { return { ma: String(r['Mã nhóm']).trim(), ten: String(r['Tên nhóm']) }; });
  return {
    sp: sp, nhom: nhom,
    lienHe: { zaloKhach: cd.ZALO_KHACH || '', zaloDaiLy: cd.ZALO_DAILY || '', hotline: cd.HOTLINE || '' },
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
  var ten = String(d.ten || '').trim().slice(0, 80);
  var sdt = String(d.sdt || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20);
  var nd = String(d.nd || '').trim().slice(0, 500);
  var nguon = String(d.nguon || '').slice(0, 30);
  if (sdt.replace(/\D/g, '').length < 9) return { loi: 'Số điện thoại chưa đúng.' };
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
  var dl = kiemToken(d.token);
  var xemGiaDl = !!dl && duocXemGiaSi(dl.u);   // tài khoản khác ttp: đơn tính giá lẻ
  var kh = d.kh || {};
  if (!kh.ten || String(kh.sdt || '').replace(/\D/g, '').length < 9) return { loi: 'Thiếu tên hoặc số điện thoại.' };
  if (!d.dong || !d.dong.length) return { loi: 'Giỏ hàng trống.' };
  var bangGia = {};
  docBang('SanPham').forEach(function (r) { bangGia[String(r['Mã']).trim()] = r; });
  var tong = 0;
  var dong = d.dong.slice(0, 100).map(function (x) {
    var r = bangGia[x.ma] || {};
    var sl = Math.max(1, Math.min(9999, parseInt(x.sl, 10) || 1));
    var gia = (xemGiaDl && so(r['Giá đại lý'])) || so(r['Giá lẻ']) || null;
    if (gia) tong += gia * sl;
    return { ma: String(x.ma).slice(0, 30), ten: String(r['Tên'] || ''), sl: sl, gia: gia };
  });
  var khoa = LockService.getScriptLock(); khoa.waitLock(10000);
  try {
    var sh = bang('DonHang');
    var ngay = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMdd');
    var thu = sh.getLastRow(); // số thứ tự tăng dần
    var maDon = 'TT' + ngay + '-' + ('000' + thu).slice(-4);
    sh.appendRow([
      new Date(), maDon, dl ? 'Đại lý' : 'Khách lẻ', dl ? dl.u : '',
      kh.ten, "'" + kh.sdt, kh.dc || '',
      dong.map(function (r) { return r.ma + ' x ' + r.sl + (r.gia ? ' @' + r.gia : ''); }).join('\n'),
      tong, kh.ghi || '', 'Mới'
    ]);
  } finally { khoa.releaseLock(); }
  baoDonMoi(maDon, dl, kh, dong, tong);
  return { maDon: maDon, tong: tong, dong: dong };
}
/* Gửi email báo đơn mới tới địa chỉ ở CaiDat > EMAIL_BAO_DON (nhiều email cách nhau dấu phẩy).
   Ô trống thì không gửi. Lỗi gửi mail không làm hỏng đơn. */
function baoDonMoi(maDon, dl, kh, dong, tong) {
  try {
    var den = String(caiDat().EMAIL_BAO_DON || '').trim();
    if (!den) return;
    var tien = function (n) { return Number(n).toLocaleString('vi-VN') + ' đ'; };
    var nd = 'Mã đơn: ' + maDon + '\nLoại: ' + (dl ? 'Đại lý (' + dl.ten + ')' : 'Khách lẻ') +
      '\nNgười nhận: ' + kh.ten + '\nSĐT: ' + kh.sdt + (kh.dc ? '\nĐịa chỉ: ' + kh.dc : '') + '\n----\n' +
      dong.map(function (r, i) { return (i + 1) + '. ' + r.ma + ' ' + r.ten + ' x ' + r.sl + (r.gia ? ' = ' + tien(r.gia * r.sl) : ' (liên hệ giá)'); }).join('\n') +
      '\n----\nTạm tính: ' + tien(tong) + (kh.ghi ? '\nGhi chú: ' + kh.ghi : '') +
      '\n\nMở Google Sheets, trang DonHang để đổi Trạng thái:\n' + SpreadsheetApp.getActive().getUrl();
    MailApp.sendEmail(den, 'Đơn mới ' + maDon + ' – ' + kh.ten + (tong ? ' – ' + tien(tong) : ''), nd);
  } catch (e) { console.log('Không gửi được email báo đơn: ' + e); }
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
        dong: String(r['Chi tiết']).split('\n').filter(String).map(function (s) {
          var m = s.match(/^(.+?) x (\d+)(?: @(\d+))?$/);
          return m ? { ma: m[1], sl: Number(m[2]), gia: m[3] ? Number(m[3]) : null } : { ma: s, sl: 1 };
        })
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
    sh.appendRow([new Date(), so_, String(b.nguoiGui || tk.ten).slice(0, 80), String(kh.ten || '').slice(0, 120), String(kh.cty || '').slice(0, 200),
      String(kh.sdt || '').slice(0, 30), String(kh.ct || '').slice(0, 200),
      (b.dong || []).slice(0, 100).map(function (r) { return r.ten + ' x ' + r.sl + ' @' + r.gia; }).join('\n'), Number(b.truocThue) || 0, Number(b.tong) || 0]);
    return { so: so_ };
  } finally { lock.releaseLock(); }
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
  tao('DonHang', ['Thời gian', 'Mã đơn', 'Loại', 'Tài khoản', 'Người nhận', 'SĐT', 'Địa chỉ', 'Chi tiết', 'Tạm tính', 'Ghi chú', 'Trạng thái']).getRange('I:I').setNumberFormat('#,##0');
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
