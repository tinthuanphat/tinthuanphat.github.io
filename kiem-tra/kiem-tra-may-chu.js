/* Kiểm tra mã máy chủ app/apps-script/Code.gs với Google Sheets giả lập (không đụng Sheets thật).
   Chạy:  node kiem-tra/kiem-tra-may-chu.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const MA = fs.readFileSync(path.join(__dirname, '../app/apps-script/Code.gs'), 'utf8');

function mayGia() {
  const trang = {}, nho = {}, thu = []; let gio = Date.now(), email = true;
  class Trang {
    constructor(ten) { this.ten = ten; this.v = []; }
    getName() { return this.ten; }
    getLastRow() { return this.v.length; }
    getMaxRows() { return this.v.length + 100; }
    getLastColumn() { return Math.max(0, ...this.v.map(r => r.length)); }
    appendRow(r) { this.v.push(r.map(x => typeof x === 'string' && x[0] === "'" ? x.slice(1) : x)); this.tho = r; }
    setFrozenRows() {} clearContents() { this.v = []; }
    getDataRange() { return this.getRange(1, 1, this.v.length || 1, this.getLastColumn() || 1); }
    getRange(r, c, n = 1, m = 1) {
      const s = this; if (typeof r === 'string') return { setNumberFormat() {} };
      const o = { getSheet: () => s, getRow: () => r, getNumRows: () => n,
        getValues: () => Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => { const x = (s.v[r - 1 + i] || [])[c - 1 + j]; return x === undefined ? '' : x; })),
        getValue: () => o.getValues()[0][0],
        setValues(a) { a.forEach((d, i) => d.forEach((x, j) => { while (s.v.length < r + i) s.v.push([]); const h = s.v[r - 1 + i]; while (h.length < c + j) h.push(''); h[c - 1 + j] = x; })); return o; },
        setValue(x) { return o.setValues([[x]]); }, setFontWeight: () => o, setBackground: () => o, setFontColor: () => o, setNumberFormat: () => o, setDataValidation: () => o };
      return o;
    }
  }
  const ss = { getSheetByName: t => trang[t] || null, insertSheet: t => trang[t] = new Trang(t), getSheets: () => Object.values(trang), deleteSheet() {}, getUrl: () => 'https://sheets', toast() {} }, ngoai = { v: null };
  const dv = { requireValueInList: () => dv, setAllowInvalid: () => dv, build: () => 1 }, tt = {};
  const g = vm.createContext({ console: { log() {} }, JSON, SpreadsheetApp: { getActive: () => ss, openByUrl: () => { if (!ngoai.v) throw new Error('không có quyền'); const t = new Trang('x'); t.v = ngoai.v; return { getSheets: () => [t] }; }, newDataValidation: () => dv },
    CacheService: { getScriptCache: () => ({ get: k => nho[k] && nho[k].het > gio ? nho[k].v : null, put: (k, v, s) => { nho[k] = { v: String(v), het: gio + s * 1000 }; }, remove: k => delete nho[k], removeAll: ks => ks.forEach(k => delete nho[k]) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => tt[k] || null, setProperty: (k, v) => tt[k] = v }) },
    ContentService: { MimeType: {}, createTextOutput: t => ({ setMimeType: () => t }) }, MailApp: { sendEmail: (a, b, c) => { if (!email) throw new Error('hết lượt'); thu.push([a, b, c]); } },
    Utilities: { Charset: { UTF_8: 1 }, getUuid: () => crypto.randomUUID(), sleep() {}, computeHmacSha256Signature: (s, k) => crypto.createHmac('sha256', k).update(s).digest(), base64EncodeWebSafe: b => b.toString('base64url'),
      formatDate: (d, z, f) => { const x = new Date(+d + 7 * 36e5).toISOString(); return f === 'yyMMdd' ? x.slice(2, 10).replace(/-/g, '') : f === 'yyyy-MM' ? x.slice(0, 7) : x.slice(0, 10); } } });
  vm.runInContext('Date = this.__D || Date;' + MA, g);
  return { g, trang, thu, ngoai, qua: s => gio += s * 1000, tatMail: () => email = false,
    goi: d => JSON.parse(g.doPost({ postData: { contents: JSON.stringify(d) } })),
    sua(ten, r, c, x) { trang[ten].getRange(r, c).setValue(x); g.onEdit({ range: trang[ten].getRange(r, c) }); } };
}
/* Trong máy ảo, Date khác Date bên ngoài nhưng instanceof chỉ dùng bên trong nên không ảnh hưởng */
const kq = []; const muc = (ten, fn) => { try { fn(); kq.push(1); console.log('✓ ' + ten); } catch (e) { kq.push(0); console.log('✗ ' + ten + '\n    → ' + e.message); } };
const bang = (a, b, ghi) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((ghi || '') + ' nhận ' + JSON.stringify(a) + ', cần ' + JSON.stringify(b)); };
const KH = { ten: 'Anh Thử', sdt: '0901 234 567', dc: 'Cao Lãnh' };
function moi() { const m = mayGia(); m.g.khoiTao(); m.trang.TaiKhoan.v = [m.trang.TaiKhoan.v[0], ['ttp', 'mậtkhẩu1', 'TTP', true], ['dl', 1234, 'ĐL', true]]; m.g.nangCap(); return m; }
const cotTon = 5, dongMa = (m, ma) => m.trang.SanPham.v.findIndex(r => r[0] === ma);

muc('nangCap thêm đủ 41 mẫu thiếu, chạy lại không thêm trùng', () => { const m = moi(); bang(m.trang.SanPham.v.length, 72); m.g.nangCap(); bang(m.trang.SanPham.v.length, 72); bang(m.trang.Nhom.v.filter(r => r[0] === 'BONG').length, 1); });
muc('Danh sách công khai không có giá đại lý, số tồn', () => { const m = moi(); m.sua('SanPham', dongMa(m, 'CK30') + 1, 5, 3000000); m.sua('SanPham', dongMa(m, 'CK30') + 1, 6, 2); const t = JSON.stringify(m.goi({ a: 'sp' })); if (/giaDl|"ton"|3000000/.test(t)) throw new Error('lộ'); bang(m.goi({ a: 'sp' }).sp.find(p => p.ma === 'CK30').tinh, 'it'); });
muc('Sửa giá trong Sheets thì lần tải sau có giá mới ngay', () => { const m = moi(); m.goi({ a: 'sp' }); m.sua('SanPham', dongMa(m, 'BM005') + 1, 4, 31000); bang(m.goi({ a: 'sp' }).sp.find(p => p.ma === 'BM005').gia, 31000); });
muc('Mật khẩu được mã hóa, vẫn đăng nhập được (có dấu, toàn số)', () => { const m = moi(); m.trang.TaiKhoan.v.slice(1).forEach(r => { if (!/^mh1\$/.test(r[1])) throw new Error('chưa mã hóa ' + r[1]); }); bang(m.goi({ a: 'dangNhap', u: 'TTP', p: 'mậtkhẩu1' }).giaSi, true); bang(m.goi({ a: 'dangNhap', u: 'dl', p: '1234' }).giaSi, false); if (!m.goi({ a: 'dangNhap', u: 'dl', p: m.trang.TaiKhoan.v[2][1] }).loi) throw new Error('dùng mã trong ô để đăng nhập được'); });
muc('Sai 5 lần thì khóa, đổi mật khẩu trong Sheets thì mở lại', () => { const m = moi(); for (let i = 0; i < 5; i++) m.goi({ a: 'dangNhap', u: 'ttp', p: 'x' }); if (!/15 phút/.test(m.goi({ a: 'dangNhap', u: 'ttp', p: 'mậtkhẩu1' }).loi)) throw new Error('không khóa'); m.sua('TaiKhoan', 2, 2, 'moi-2'); bang(m.goi({ a: 'dangNhap', u: 'ttp', p: 'moi-2' }).ten, 'TTP'); if (!/^mh1/.test(m.trang.TaiKhoan.v[1][1])) throw new Error('mật khẩu mới chưa mã hóa'); });
muc('Khóa tự hết sau 15 phút', () => { const m = moi(); for (let i = 0; i < 5; i++) m.goi({ a: 'dangNhap', u: 'ttp', p: 'x' }); m.qua(901); bang(m.goi({ a: 'dangNhap', u: 'ttp', p: 'mậtkhẩu1' }).ten, 'TTP'); });
muc('Mật khẩu mẫu không đăng nhập được', () => { const m = mayGia(); m.g.khoiTao(); if (!/mật khẩu mẫu/.test(m.goi({ a: 'dangNhap', u: 'ttp', p: 'doi-mat-khau-nay' }).loi)) throw new Error('vào được'); });
muc('Đại lý thường thấy tồn, không thấy giá đại lý; ttp thấy', () => { const m = moi(); m.sua('SanPham', dongMa(m, 'CK30') + 1, 5, 3000000); m.sua('SanPham', dongMa(m, 'CK30') + 1, 6, 9); const x = u => m.goi({ a: 'sp', token: m.goi({ a: 'dangNhap', u, p: u === 'ttp' ? 'mậtkhẩu1' : '1234' }).token }).sp.find(p => p.ma === 'CK30'); bang([x('dl').ton, x('dl').giaDl, x('ttp').giaDl], [9, null, 3000000]); });
muc('Đơn: gửi lại cùng mã gửi chỉ có 1 đơn', () => { const m = moi(), d = { a: 'don', idd: 'abc-1', kh: KH, dong: [{ ma: 'BM001', sl: 10 }] }; const a = m.goi(d), b = m.goi(d); bang(a, b); bang(m.trang.DonHang.v.length, 2); bang(a.tong, 299000); });
muc('Đơn: mẫu Sheets chưa có giá thì ghi giá web và nhắc kiểm tra', () => { const m = moi(); m.goi({ a: 'don', idd: 'x', kh: KH, dong: [{ ma: 'CK30', sl: 2, gia: 4650000 }, { ma: 'BM001', sl: 1, gia: 1 }] }); const r = m.trang.DonHang.v[1]; bang(r[8], 9329900); if (!/CK30 x 2 @4650000 \(giá web\)/.test(r[7]) || !/Kiểm tra giá.*CK30/.test(r[9]) || /BM001/.test(r[9])) throw new Error(r[7] + r[9]); });
muc('Đơn: chữ bắt đầu bằng = không chạy thành công thức', () => { const m = moi(); m.goi({ a: 'don', kh: { ...KH, ten: '=IMPORTXML("x")' }, dong: [{ ma: 'BM001', sl: 1 }] }); bang(m.trang.DonHang.tho[4][0], "'"); });
muc('Đơn: quá 5 đơn trong 10 phút từ 1 số thì chặn, số khác vẫn đặt được', () => { const m = moi(), d = i => ({ a: 'don', idd: 'k' + i, kh: KH, dong: [{ ma: 'BM001', sl: 1 }] }); for (let i = 0; i < 5; i++) if (m.goi(d(i)).loi) throw new Error('chặn sớm'); if (!m.goi(d(9)).loi) throw new Error('không chặn'); if (m.goi({ ...d(10), kh: { ...KH, sdt: '0911111111' } }).loi) throw new Error('chặn nhầm'); });
muc('Đơn: chỉ báo "đã báo cửa hàng" khi email gửi được', () => { const m = moi(), d = { a: 'don', kh: KH, dong: [{ ma: 'BM001', sl: 1 }] }; bang(m.goi(d).daBao, false); m.sua('CaiDat', m.trang.CaiDat.v.findIndex(r => r[0] === 'EMAIL_BAO_DON') + 1, 2, 'a@b.vn'); bang(m.goi(d).daBao, true); m.tatMail(); bang(m.goi(d).daBao, false); });
muc('Tra đơn: đúng mã + số điện thoại mới thấy, không lộ tên, địa chỉ', () => { const m = moi(), { maDon } = m.goi({ a: 'don', kh: KH, dong: [{ ma: 'BM001', sl: 3 }] }); m.sua('DonHang', 2, 11, 'Đang giao'); const r = m.goi({ a: 'traDon', ds: [{ ma: maDon.toLowerCase(), sdt: '+84901234567' }] }); bang([r.don[0].tt, r.don[0].dong[0].sl], ['Đang giao', 3]); if (/Anh Thử|Cao Lãnh|0901/.test(JSON.stringify(r))) throw new Error('lộ'); bang(m.goi({ a: 'traDon', ds: [{ ma: maDon, sdt: '0900000000' }] }).don, []); });
muc('Tồn kho: nhập kho cộng, đã giao trừ 1 lần, đổi trạng thái thì trả lại', () => { const m = moi(), ton = ma => m.trang.SanPham.v[dongMa(m, ma)][cotTon];
  m.trang.NhapKho.v.push(['', 'BM001', 100]); m.g.onEdit({ range: m.trang.NhapKho.getRange(2, 3) }); bang(ton('BM001'), 100); m.g.onEdit({ range: m.trang.NhapKho.getRange(2, 4) }); bang(ton('BM001'), 100, 'cộng 2 lần');
  m.goi({ a: 'don', kh: KH, dong: [{ ma: 'BM001', sl: 30 }, { ma: 'BM002', sl: 5 }] }); m.sua('DonHang', 2, 11, 'Đang giao'); bang(ton('BM001'), 100); m.sua('DonHang', 2, 11, 'Đã giao'); m.sua('DonHang', 2, 11, 'Đã giao'); bang(ton('BM001'), 70); bang(ton('BM002') || '', '', 'mẫu chưa có số tồn');
  m.sua('SanPham', dongMa(m, 'BM002') + 1, 6, 50); m.sua('DonHang', 2, 11, 'Hủy'); bang([ton('BM001'), ton('BM002')], [100, 50]); });
muc('nangCap không trừ kho lại đơn đã giao từ trước', () => { const m = moi(); m.goi({ a: 'don', kh: KH, dong: [{ ma: 'BM001', sl: 1 }] }); const d = m.trang.DonHang; d.v[1][10] = 'Đã giao'; d.v.forEach(r => r.length = 11); m.sua('SanPham', dongMa(m, 'BM001') + 1, 6, 10); m.g.nangCap(); m.sua('DonHang', 2, 11, 'Đã giao'); bang(m.trang.SanPham.v[dongMa(m, 'BM001')][cotTon], 10); });
muc('Tổng hợp: không tính đơn hủy', () => { const m = moi(); m.goi({ a: 'don', kh: KH, dong: [{ ma: 'BM001', sl: 10 }] }); m.goi({ a: 'don', kh: KH, dong: [{ ma: 'BM001', sl: 1 }] }); m.sua('DonHang', 3, 11, 'Hủy'); m.sua('DonHang', 2, 11, 'Đã giao'); const t = m.trang.TongHop.v; bang(t[2].slice(1), [1, 1, 299000, 299000]); });
const NHAP = { ngay: '2027-01-05', ncc: 'Đồng Tâm', hd: '123', maSo: 'MH0001', ten: 'Bồn cầu CK30', dvt: 'cái', sl: 10, gia: 3000000, tien: 30000000, ma: 'CK30', slTon: 10, lan: 1 };
muc('Nhập hàng từ sổ: cộng tồn, gửi lại không cộng 2 lần, 2 dòng giống hệt vẫn đủ, nhớ mã đã ghép', () => { const m = moi(), token = m.goi({ a: 'dangNhap', u: 'ttp', p: 'mậtkhẩu1' }).token, gui = dong => m.goi({ a: 'nhapHang', token, dong });
  bang(gui([NHAP]), { them: 1, trung: 0, ton: { CK30: 10 } }); bang(gui([NHAP]), { them: 0, trung: 1, ton: {} }); bang(gui([NHAP, { ...NHAP, lan: 2 }]), { them: 1, trung: 1, ton: { CK30: 20 } });
  m.g.onEdit({ range: m.trang.NhapKho.getRange(2, 1, 2) }); bang(m.trang.SanPham.v[dongMa(m, 'CK30')][cotTon], 20, 'NhapKho cộng lại'); const s = m.goi({ a: 'soNhap', token }); bang(s.ghep, { MH0001: 'CK30' }); bang(Object.values(s.da), [2]); });
muc('Nhập hàng từ sổ: có dòng sai thì không ghi dòng nào', () => { const m = moi(), token = m.goi({ a: 'dangNhap', u: 'ttp', p: 'mậtkhẩu1' }).token; for (const x of [{ ma: 'KHONGCO' }, { slTon: -1 }, { slTon: 1.5 }, { ngay: 'x' }]) if (!m.goi({ a: 'nhapHang', token, dong: [NHAP, { ...NHAP, ...x }] }).loi) throw new Error('nhận dòng sai ' + JSON.stringify(x)); bang(m.trang.NhapHang.v.length, 1); bang(m.trang.SanPham.v[dongMa(m, 'CK30')][cotTon], ''); });
muc('Nhập hàng: chỉ ttp xem và ghi được, giá nhập không lộ ra danh sách công khai', () => { const m = moi(), ttp = m.goi({ a: 'dangNhap', u: 'ttp', p: 'mậtkhẩu1' }).token, dl = m.goi({ a: 'dangNhap', u: 'dl', p: '1234' }).token; m.goi({ a: 'nhapHang', token: ttp, dong: [NHAP] });
  for (const token of [undefined, 'x|9999999999999|y', dl]) for (const a of ['soNhap', 'nhapHang']) { const r = m.goi({ a, token, dong: [{ ...NHAP, hd: '9' }] }); if (!r.loi || r.da) throw new Error('lọt ' + a); } bang(m.trang.NhapHang.v.length, 2); for (const token of [undefined, dl]) if (/3000000|Đồng Tâm/.test(JSON.stringify(m.goi({ a: 'sp', token })))) throw new Error('lộ giá nhập'); });
muc('Tồn kho từ sổ: ghép mã, đổi thùng ra viên, bỏ phụ kiện, không lộ số tồn, lỗi đọc thì không hiện số cũ', () => { const m = moi(), tk = u => m.goi({ a: 'dangNhap', u, p: u === 'ttp' ? 'mậtkhẩu1' : '1234' }).token, ttp = tk('ttp'), dl = tk('dl');
  m.sua('SanPham', dongMa(m, 'CK32') + 1, 6, 77); m.sua('SanPham', dongMa(m, 'CK30') + 1, 6, 99);
  m.ngoai.v = [['Mã', 'Tên', 'Đơn vị', 'Tồn', 'Cập nhật'], ['MH0001', 'Bồn cầu CK 30 trắng', 'Cái', 12, '05/01/2027 08:00'], ['MH0002', 'Nắp bồn cầu CK30', 'Cái', 50, ''], ['MH0003', 'Gạch bông BM001', 'Thùng', 2.5, ''], ['MH0004', 'Chậu LT04-CD', 'Bộ', 0, ''], ['MH0005', 'Bồn cầu CK66 A', 'Cái', 1, ''], ['MH0006', 'Bồn cầu CK66 B', 'Cái', 2, '']];
  m.trang.CaiDat.v.push(['LINK_TON_KHO', 'https://docs']); m.g.xoaNho(); const ton = (token, ma) => m.goi({ a: 'sp', token }).sp.find(p => p.ma === ma);
  bang(['CK30', 'CK32', 'BM001', 'LT04-CD', 'CK66', 'LT04'].map(x => ton(ttp, x).ton), [12, 77, null, 0, null, null]); bang(ton(undefined, 'LT04-CD').tinh, 'het'); const cong = JSON.stringify(m.goi({ a: 'sp' })); if (/"ton"|tonSo|MH000/.test(cong)) throw new Error('lộ'); bang(m.goi({ a: 'sp', token: dl }).tonSo, undefined); bang(m.goi({ a: 'sp', token: ttp }).tonSo, { luc: '05/01/2027 08:00', so: 2 });
  bang(m.g.capNhatGhepMa(), 6); bang(m.g.capNhatGhepMa(), 0); const g = m.trang.GhepMa.v; bang(g.slice(1).map(r => r[2] + r[3]), ['CK301', '1', 'BM001', 'LT04-CD1', 'CK661', 'CK661']); m.sua('GhepMa', 4, 4, 25); bang([ton(ttp, 'BM001').ton, ton(ttp, 'CK66').ton, ton(ttp, 'CK30').ton], [62, 3, 12]);
  if (!/không cần dán/.test(m.goi({ a: 'nhapHang', token: ttp, dong: [NHAP] }).loi)) throw new Error('vẫn cho dán'); m.ngoai.v = null; m.g.xoaNho(); bang(ton(ttp, 'CK30').ton, null); if (!/Không đọc được/.test(m.goi({ a: 'sp', token: ttp }).tonSo.loi)) throw new Error('không báo lỗi'); });
const BO = m => ({ ton: ma => m.trang.SanPham.v[dongMa(m, ma)][cotTon], dat: (ma, n) => m.sua('SanPham', dongMa(m, ma) + 1, 6, n), nhap: (ma, n) => { m.trang.NhapKho.v.push(['', ma, n]); const i = m.trang.NhapKho.v.length; m.g.onEdit({ range: m.trang.NhapKho.getRange(i, 3) }); return m.trang.NhapKho.v[i - 1][4]; } });
muc('Bộ hàng: nhập bộ cộng từng món, bán King, đổi nắp thường, hủy đơn trả đúng món', () => { const m = moi(), b = BO(m), bon = () => ['CD48-THAN', 'LT04', 'NAP-EM', 'NAP-THUONG'].map(b.ton); b.dat('NAP-THUONG', 5);
  bang(b.nhap('BO-KING', 10), 'x: CD48-THAN +10, LT04 +10, NAP-EM +10'); bang(bon(), [10, 10, 10, 5]); bang(b.ton('CD48') || '', '', 'bộ có tồn riêng');
  m.goi({ a: 'don', kh: KH, dong: [{ ma: 'CD48', sl: 2, gia: 2590000 }, { ma: 'LT04', sl: 1, gia: 590000 }] }); m.sua('DonHang', 2, 11, 'Đã giao'); bang(bon(), [8, 9, 8, 5]);
  m.goi({ a: 'don', kh: KH, dong: [{ ma: 'CD48', sl: 1, gia: 2590000 }] }); m.sua('DonHang', 3, 8, m.trang.DonHang.v[2][7].replace('CD48', 'CD48-NT')); m.sua('DonHang', 3, 11, 'Đã giao'); bang(bon(), [7, 9, 8, 4]);
  m.sua('DonHang', 3, 11, 'Hủy'); m.sua('DonHang', 2, 11, 'Hủy'); bang(bon(), [10, 10, 10, 5]);
  b.dat('NAP-EM', 2); const sp = m.goi({ a: 'sp' }).sp; bang(sp.find(p => p.ma === 'CD48').tinh, 'it'); bang(sp.find(p => p.ma === 'NAP-EM').an, true); b.dat('NAP-EM', 0); bang(m.goi({ a: 'sp' }).sp.find(p => p.ma === 'CD48').tinh, 'het'); });
muc('Bộ hàng: thiếu mã món thì không cộng gì, bộ lồng nhau và số lượng khác 1 vẫn đúng, nangCap không ghi đè công thức', () => { const m = moi(), b = BO(m); m.trang.BoHang.v.push(['BO-SAI', '', 'LT04', 1], ['BO-SAI', '', 'KHONGCO', 1], ['BO-DOI', 'Hai King', 'CD48', 2], ['VONG', '', 'VONG2', 1], ['VONG2', '', 'VONG', 1]); m.g.xoaNho();
  if (!/KHONGCO/.test(b.nhap('BO-SAI', 3))) throw new Error('không báo'); bang(b.ton('LT04') || '', ''); b.nhap('BO-DOI', 3); bang([b.ton('CD48-THAN'), b.ton('NAP-EM')], [6, 6]); if (!/VONG/.test(b.nhap('VONG', 1))) throw new Error('vòng lặp'); const n = m.trang.BoHang.v.length; m.g.nangCap(); bang(m.trang.BoHang.v.length, n); });
muc('Bộ hàng: trang Nhập hàng và tồn kho từ sổ cũng tách bộ', () => { const m = moi(), b = BO(m), token = m.goi({ a: 'dangNhap', u: 'ttp', p: 'mậtkhẩu1' }).token; const s = m.goi({ a: 'soNhap', token }).sp.find(p => p.ma === 'BO-KING'); bang(s.mon, { 'CD48-THAN': 1, LT04: 1, 'NAP-EM': 1 });
  bang(m.goi({ a: 'nhapHang', token, dong: [{ ...NHAP, ma: 'BO-KING', slTon: 4 }] }).ton, { LT04: 4, 'CD48-THAN': 4, 'NAP-EM': 4 }); bang(m.trang.NhapHang.v[1][5], 'BO-KING');
  m.ngoai.v = [['Mã', 'Tên', 'Đơn vị', 'Tồn'], ['MH1', 'King + La + nắp êm', 'Bộ', 3], ['MH2', 'Bồn cầu CD48', 'Cái', 9], ['NAP-EM', 'Nắp êm', 'Cái', 2]]; m.trang.CaiDat.v.push(['LINK_TON_KHO', 'x']); m.g.xoaNho();
  const t = m.goi({ a: 'sp', token }).sp, ton = ma => t.find(p => p.ma === ma).ton; bang(['CD48-THAN', 'LT04', 'NAP-EM', 'CD48'].map(ton), [3, 3, 5, 3]); });
const dat = kq.filter(Boolean).length; console.log(`\n${dat}/${kq.length} mục đạt.`); process.exit(dat === kq.length ? 0 : 1);
