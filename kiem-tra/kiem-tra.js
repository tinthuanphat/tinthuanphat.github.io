/* Kiểm tra tự động web catalogue + app đặt hàng Tín Thuận Phát.
   Chạy:  node kiem-tra/kiem-tra.js          (cần Node và Playwright: npm i -g playwright && npx playwright install chromium)
   Tự mở máy chủ tạm trên máy, giả lập Google Apps Script (không gửi gì lên Sheets, không mở Zalo thật),
   bấm thử các luồng chính trên điện thoại và máy tính, báo ĐẠT / LỖI cho từng mục. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const GOC = path.resolve(__dirname, '..');
const CO_GACH = /var MAU_3D = \[[^\]]*"BM\d/.test(fs.readFileSync(path.join(GOC, 'san-pham.js'), 'utf8'));   // gạch đã có trong Phối cảnh 360° chưa
const LOAI = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css', '.png':'image/png', '.jpg':'image/jpeg',
  '.webp':'image/webp', '.svg':'image/svg+xml', '.json':'application/json', '.webmanifest':'application/manifest+json', '.pdf':'application/pdf', '.xml':'text/xml', '.txt':'text/plain' };

function mayChu() {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(GOC, p);
      if (!f.startsWith(GOC) || !fs.existsSync(f)) { r.writeHead(404); return r.end('404'); }
      r.writeHead(200, { 'Content-Type': LOAI[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(0, () => ok(s));
  });
}

/* Apps Script giả: "dl"/"dung" là đại lý thường (chỉ thấy tồn, giá lẻ); "ttp"/"dung" là cửa hàng (thấy giá đại lý + báo giá sỉ) */
const daGui = [];
function apiGia(route) {
  const d = JSON.parse(route.request().postData() || '{}'); daGui.push(d); let r;
  const dl = /^tk-/.test(d.token || ''), ttp = d.token === 'tk-ttp';
  if (d.a === 'sp') r = { sp: [{ ma: 'CK30', tinh: 'con', ton: dl ? 7 : undefined, giaDl: ttp ? 3255000 : undefined }, { ma: 'CK32', tinh: 'het' }], nhom: [], lienHe: { zaloKhach: '0788696819', hotline: '0788 696 819' }, tonSo: ttp ? { luc: '05/01/2027 08:00', so: 12 } : undefined };
  else if (d.a === 'dangNhap') r = (d.u === 'dl' && d.p === 'dung') ? { ten: 'ĐL Thử', token: 'tk-dl', giaSi: false } : (d.u === 'ttp' && d.p === 'dung') ? { ten: 'TTP', token: 'tk-ttp', giaSi: true } : { loi: 'Sai tên đăng nhập hoặc mật khẩu' };
  else if (d.a === 'don') r = { maDon: 'TT-THU-1', daBao: /daBao/.test(d.kh.ghi), dong: d.dong.map(g => ({ ma: g.ma, sl: g.sl })) };
  else if (d.a === 'traDon') r = { don: d.ds.filter(x => /901234567$/.test(x.sdt.replace(/\D/g, ''))).map(x => ({ ma: x.ma, luc: Date.now(), loai: 'Khách lẻ', tt: 'Đang giao', tong: 9300000, dong: [{ ma: 'CK30', sl: 2 }] })) };
  else if (d.a === 'donToi') r = { don: [] };
  else if (d.a === 'tin') r = { tin: [] };
  else if (d.a === 'yeuCau') r = { ok: true };
  else if (d.a === 'giaSi') r = { loi: 'Không có quyền' };
  else if (d.a === 'soNhap') r = ttp ? { da: { '2027-01-02|MH0002|Đồng Tâm|55|3|700000': 1, '2027-01-03|MH0001|Đồng Tâm|56|4|3000000': 1 }, ghep: { MH0009: 'BM001' }, link: '', sp: ['CK30', 'LT04', 'LT04-CD', 'BM001'].map(ma => ({ ma, ten: 'Mẫu ' + ma, ton: null })).concat({ ma: 'BO-KING', ten: 'King + La + Nắp êm', tenBo: 'King + La + Nắp êm', ton: null, mon: { 'CD48-THAN': 1, LT04: 1, 'NAP-EM': 1 } }) } : { loi: 'Tài khoản này không có quyền nhập hàng.' };
  else if (d.a === 'nhapHang') r = { them: d.dong.length, trung: 0, ton: { CK30: 10 } };
  else r = { ok: true };
  route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(r) });
}

const kq = []; let loiTrang = [];
async function muc(ten, fn) {
  if (process.argv[3] && !ten.includes(process.argv[3])) return;   // thêm chữ có trong tên mục để chỉ chạy mục đó: node kiem-tra/kiem-tra.js "Máy tính" "360°"
  loiTrang = [];
  try { await fn(); if (loiTrang.length) throw new Error('Lỗi trên trang: ' + loiTrang.join(' | ')); kq.push(['ĐẠT', ten]); }
  catch (e) { kq.push(['LỖI', ten, String(e.message || e).split('\n')[0]]); }
}
function phai(dk, ghi) { if (!dk) throw new Error(ghi); }

(async () => {
  const s = await mayChu(); const BASE = 'http://localhost:' + s.address().port + '/';
  const b = await chromium.launch();
  const chiMay = process.argv[2];   // node kiem-tra/kiem-tra.js "Máy tính" để chạy riêng một loại máy
  for (const may of [{ ten: 'Điện thoại', vp: { width: 390, height: 844 }, mobile: true }, { ten: 'Máy tính', vp: { width: 1366, height: 800 } }].filter(m => !chiMay || m.ten === chiMay)) {
    const ctx = await b.newContext({ viewport: may.vp, isMobile: !!may.mobile, hasTouch: !!may.mobile, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
    await ctx.route(/script\.google\.com/, apiGia);
    await ctx.route(/zalo\.me|googleusercontent|google\.com\/maps|fonts\.g/, r => r.fulfill({ status: 204, body: '' }));
    await ctx.addInitScript(() => { navigator.share = undefined; window.open = (u) => { (window.__moRa = window.__moRa || []).push(String(u)); return null; }; });
    const p = await ctx.newPage();
    p.on('pageerror', e => loiTrang.push('JS: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) loiTrang.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BASE)) loiTrang.push(r.status() + ' ' + r.url().replace(BASE, '/')); });
    const T = may.ten + ' · ';
    const tai = async (u) => { if (u.includes('#')) await p.goto('about:blank'); await p.goto(BASE + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(300); };
    const tran = async () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

    await muc(T + 'Trang cuộn: đổi phòng, đủ 25 viên, giá và nút đúng', async () => {
      await tai('app/trai-nghiem.html');
      const den = async (id, t) => { await p.evaluate(([id, t]) => { const e = document.getElementById(id); scrollTo({ top: e.offsetTop + (e.offsetHeight - innerHeight) * t, behavior: 'instant' }); }, [id, t]); await p.waitForTimeout(900); };
      await den('c2', .98); phai(/pc=japandi/.test(await p.locator('#xem-phong').getAttribute('href')), 'Cuộn hết cảnh 2 mà chưa tới phòng cuối');
      await den('c3', 1); phai(await p.locator('.dem').textContent() === '25' && /747\.500/.test(await p.locator('#gia-m2').textContent()), 'Sai số viên hoặc giá 1 m²');
      await den('c1', 1); await p.click('#xem-ck'); await p.waitForTimeout(600); phai(/#CK32$/.test(p.url()) && await p.locator('.lop-phu.mo').count() === 1, 'Nút Xem sản phẩm không mở CK32');
    });

    /* ----- Các trang mở được, không tràn ngang, ảnh không hỏng ----- */
    for (const u of ['', 'gioi-thieu.html', 'bang-gia.html', 'chinh-sach-bao-mat.html', 'app/', 'app/trai-nghiem.html', 'app/bao-gia-si.html', 'app/nhap-hang.html', 'sp/CK30.html', 'sp/BM002.html', 'sp/GKS-KC.html']) {
      await muc(T + 'Mở trang /' + u, async () => {
        await tai(u);
        phai(await tran() <= 2, 'Trang bị tràn ngang ' + (await tran()) + 'px');
        const hong = await p.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.src.startsWith(location.origin)).map(i => i.src));
        phai(!hong.length, 'Ảnh hỏng: ' + hong.slice(0, 3).join(', '));
      });
    }

    /* ----- Catalogue ----- */
    await muc(T + 'Catalogue: tìm "lavabo" không dấu ra đúng mẫu', async () => {
      await tai(''); phai(await p.locator('#on-luoi .on').count() >= 8 && await p.locator('#danh-sach .the').count() === 0, 'Trang chủ không hiện ô nhóm hàng'); await p.fill('#tim', 'lavabo');
      const n = await p.locator('#danh-sach .the').count(); phai(n > 0, 'Không ra mẫu nào');
      const ma = await p.locator('#danh-sach .the').allInnerTexts(); phai(ma.every(t => /lavabo|LT|LD|LB|LV/i.test(t)), 'Có mẫu không phải lavabo');
      await p.fill('#tim', 'xyzkhongco'); phai(await p.locator('#danh-sach .the').count() === 0, 'Tìm bậy vẫn ra mẫu');
      await p.fill('#tim', ''); phai(await p.locator('#o-nhom').isVisible(), 'Xóa ô tìm không về trang chủ');
    });
    await muc(T + 'Catalogue: bấm ô nhóm hàng, nút Quay lại về trang chủ, menu cuộn tới mục', async () => {
      await tai(''); await p.locator('.on', { hasText: 'Lavabo' }).click(); await p.waitForTimeout(200);
      phai(/nhom=LVB/.test(p.url()) && await p.locator('#danh-sach .the').count() === 10 && await p.locator('#banner').isHidden(), 'Không mở đúng nhóm Lavabo');
      await p.locator('#danh-sach .the-anh').first().click(); await p.goBack(); await p.waitForTimeout(300);
      phai(await p.locator('#lop.mo').count() === 0 && /nhom=LVB/.test(p.url()), 'Quay lại từ mẫu không về nhóm');
      await p.locator('.menu a', { hasText: 'Tin tức' }).click(); await p.waitForTimeout(900);
      phai(await p.locator('#tin-tuc').isVisible(), 'Menu Tin tức không mở được khi đang xem nhóm');
      await p.goBack(); await p.waitForTimeout(300); phai(/nhom=LVB/.test(p.url()) && await p.locator('#danh-sach .the').count() === 10, 'Quay lại không về nhóm');
    });
    await muc(T + 'Giá sửa trong Google Sheets hiện trên web, trang sản phẩm, bảng giá', async () => {
      await p.evaluate(() => localStorage.removeItem('ttp_gia')); await p.route(/script\.google\.com/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ sp: [{ ma: 'CK30', gia: 4111000, tinh: 'het' }, { ma: 'CK66', an: true }, { ma: 'MOI1', ten: '<b>Mới</b>', nhom: 'LVB', gia: 5000, anh: ['x'.repeat(30)] }], nhom: [] }) }));
      try {
      await tai('#sp'); const t = await p.textContent('#danh-sach'); phai(/4\.111\.000/.test(t) && !/CK66/.test(t), 'Web chưa theo Sheets'); phai(/<b>Mới<\/b>/.test((await p.locator('#tim').fill('MOI1'), await p.textContent('#danh-sach'))), 'Mẫu mới từ Sheets không hiện');
      await tai('sp/CK30.html'); phai(/4\.111\.000/.test(await p.textContent('#gia')) && /hết hàng/.test(await p.textContent('#tinh')), 'Trang sản phẩm chưa theo Sheets');
      await tai('bang-gia.html'); phai(/4\.111\.000/.test(await p.textContent('#trang')), 'Bảng giá chưa theo Sheets');
      } finally { await p.unroute(/script\.google\.com/); await p.evaluate(() => localStorage.removeItem('ttp_gia')); }
      loiTrang = loiTrang.filter(l => !/x{30}/.test(l));   // ảnh của mẫu thử không có thật
    });
    await muc(T + 'Catalogue: lọc theo khoảng giá', async () => {
      await tai('#sp'); const tong = await p.locator('#danh-sach .the').count();
      await p.locator('#loc-gia .tab', { hasText: 'Trên 5 triệu' }).click();
      const n = await p.locator('#danh-sach .the').count(); phai(n > 0 && n < tong, 'Lọc "Trên 5 triệu" ra ' + n + '/' + tong + ' mẫu');
      phai(/CK99/.test(await p.textContent('#danh-sach')), 'Thiếu CK99 (5.880.000)');
      await p.locator('#loc-gia .tab', { hasText: 'Mọi mức giá' }).click();
    });
    await muc(T + 'Catalogue: mở xem nhanh, chuyển ảnh, đóng bằng Esc', async () => {
      await tai('#sp'); await p.locator('#danh-sach .the .the-anh').first().click();
      phai(await p.locator('#lop.mo').count() === 1, 'Không mở được xem nhanh');
      const ma = await p.textContent('#ct-ma'); phai(ma && ma.trim(), 'Thiếu mã sản phẩm');
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
      phai(await p.locator('#lop.mo').count() === 0, 'Esc không đóng');
    });
    await muc(T + 'Catalogue: link chia sẻ #CK30 mở đúng mẫu', async () => {
      await p.goto('about:blank'); await p.goto(BASE + '#CK30', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
      const mo = await p.locator('#lop.mo').count(); const ma = mo ? (await p.textContent('#ct-ma')) : '';
      phai(mo && /CK30/.test(ma), 'Không mở mẫu CK30 từ link');
    });
    await muc(T + 'Catalogue: form "Nhận báo giá" gửi lên Sheets', async () => {
      await tai(''); const f = p.locator('form.bg-form[data-nguon="catalogue"]');
      await f.locator('[name=sdt]').fill('12'); await f.locator('button').click(); await p.waitForTimeout(200);
      phai(/số điện thoại đúng/.test(await f.locator('.bg-tb').textContent()), 'Không chặn SĐT sai');
      await f.locator('[name=ten]').fill('Anh Thử'); await f.locator('[name=sdt]').fill('0901234567'); await f.locator('button').click(); await p.waitForTimeout(800);
      const yc = daGui.filter(d => d.a === 'yeuCau').pop(); phai(yc && yc.sdt === '0901234567' && yc.nguon === 'catalogue', 'Không gửi yêu cầu lên Sheets');
      phai(/Đã gửi/.test(await f.locator('.bg-tb').textContent()), 'Không báo đã gửi');
    });
    await muc(T + 'Trang sản phẩm: có giá, nút Zalo, dữ liệu Google', async () => {
      await tai('sp/CK30.html'); const t = await p.textContent('body');
      phai(/4\.650\.000/.test(t), 'Không thấy giá 4.650.000'); phai(/Zalo/i.test(t), 'Thiếu nút Zalo');
      const ld = await p.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { JSON.parse(s.textContent); return 'ok'; } catch (e) { return 'hong'; } }));
      phai(ld.length && ld.every(x => x === 'ok'), 'JSON-LD hỏng hoặc thiếu');
    });

    /* ----- Bé chatbot trên web ----- */
    const hoiBe = async (cau) => { await p.fill('.cb-go input', cau); await p.keyboard.press('Enter'); await p.waitForTimeout(650); return p.locator('.cb-t.be').last().innerText(); };
    await muc(T + 'Bé TTP (web): mở khung, có đủ 5 nút, đóng bằng Esc', async () => {
      await tai(''); await p.evaluate(() => sessionStorage.clear()); await tai('');
      phai(await p.locator('.cb-mo').isVisible(), 'Không thấy bé'); await p.click('.cb-mo');
      phai(await p.locator('.cb-ds > .cb-viec button').count() === 5, 'Không đủ 5 nút');
      phai(await tran() <= 2, 'Khung chat làm trang tràn ngang');
      await p.focus('.cb-go input'); await p.keyboard.press('Escape'); phai(await p.locator('.cb-hop').isHidden(), 'Esc không đóng'); await p.click('.cb-mo');
    });
    await muc(T + 'Bé TTP (web): tìm theo giá, tra mã, tính m², tồn kho', async () => {
      let t = await hoiBe('bon cau duoi 3 trieu'); phai(/4 mẫu/.test(t) && /CE01/.test(t) && !/CK30/.test(t), 'Tìm dưới 3 triệu sai: ' + t);
      t = await hoiBe('ck 30'); phai(/4\.650\.000/.test(t) && /690/.test(t), 'Tra CK30 sai: ' + t);
      t = await hoiBe('còn hàng không'); phai(/CK30.*còn hàng/s.test(t), 'Hỏi tiếp tồn CK30 sai: ' + t);
      t = await hoiBe('CK32 còn không'); phai(/hết hàng/.test(t) && !/Đặt mua/.test(t), 'CK32 hết hàng sai: ' + t);
      t = await hoiBe('CK66 còn hàng không'); phai(/chưa có số tồn/.test(t), 'Mẫu chưa có số tồn mà vẫn trả lời: ' + t);
      t = await hoiBe('4 m2 BM002'); phai(/105 viên/.test(t) && /3\.139\.500/.test(t), 'Tính m² sai: ' + t);
      t = await hoiBe('thời tiết hôm nay'); phai(/chưa trả lời được/.test(t) && /Nhắn Zalo/.test(t), 'Câu lạ không chuyển sang Zalo');
      t = await hoiBe('<img src=x onerror=alert(1)>'); phai(await p.locator('.cb-t.khach img').count() === 0, 'Câu khách gõ bị chạy thành HTML');
    });
    await muc(T + 'Bé TTP (web): 50 câu hỏi thường gặp, hiểu đúng câu có dấu và không dấu', async () => {
      const r = await p.evaluate(() => { const bd = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
        return { so: BE_TTP.so, sai: HOI_DAP_BE.filter(h => BE_TTP.tim(h.hoi) !== h.hoi || BE_TTP.tim(bd(h.hoi)) !== h.hoi || !h.dap.length || !h.khoa.test(bd(h.hoi).toLowerCase().replace('²', '2'))).map(h => h.hoi) }; });
      phai(r.so >= 50, 'Chỉ có ' + r.so + ' câu'); phai(!r.sai.length, 'Hiểu sai: ' + r.sai.join(' | '));
      for (const [cau, dung] of [['phi ship bao nhieu', /tùy quãng đường/], ['tâm xả là gì', /30 cm/], ['bông gió giá bao nhiêu 1m2', /747\.500/], ['mua gạch bông gió', /37 mẫu/], ['lavabo chữ nhật', /LD01/]]) { const t = await hoiBe(cau); phai(dung.test(t), cau + ' → ' + t.slice(0, 90)); }
      await p.click('[data-h="chude:"]'); await p.waitForTimeout(600); await p.locator('[data-h="chude:Bồn cầu"]').last().click(); await p.waitForTimeout(600);
      phai(await p.locator('.cb-t.be').last().locator('[data-h^="hd:"]').count() === 12, 'Danh sách câu hỏi nhóm Bồn cầu sai');
    });
    await muc(T + 'Bé TTP (web): để lại số gửi lên Sheets, qua trang khác vẫn còn chat', async () => {
      await hoiBe('0901234567'); const f = p.locator('.cb-form').last(); await f.locator('[name=ten]').fill('Khách Chat'); await f.locator('button').click(); await p.waitForTimeout(500);
      const yc = daGui.filter(d => d.a === 'yeuCau').pop(); phai(yc && yc.sdt === '0901234567' && yc.nguon === 'chatbot', 'Không gửi yêu cầu từ bé');
      phai(/đã gửi cho shop/.test(await p.locator('.cb-t.be').last().innerText()), 'Không báo đã gửi');
      await tai('sp/BM002.html'); await p.click('.cb-mo'); phai(/0901234567/.test(await p.textContent('.cb-ds')), 'Qua trang khác mất cuộc trò chuyện');
      const t = await hoiBe('10 m2'); phai(/BM002/.test(t) && /263 viên/.test(t), 'Trang sản phẩm: bé không hiểu mẫu đang xem: ' + t);
      await p.evaluate(() => sessionStorage.clear());
    });

    /* ----- App: khách lẻ ----- */
    await muc(T + 'App: khách lẻ thêm vào giỏ, đổi số lượng, tổng tiền đúng', async () => {
      await tai('app/'); await p.evaluate(() => localStorage.clear()); await tai('app/');
      await p.evaluate(() => { themGio('CK30'); themGio('CK30'); themGio('LD01'); });
      await p.evaluate(() => moTab('gio'));
      const tien = await p.textContent('#tien-gio'); phai(/10\.530\.000/.test(tien), 'Tổng sai: ' + tien + ' (đúng: 2×4.650.000 + 1.230.000 = 10.530.000)');
      await p.locator('.dong-gio').nth(1).locator('button', { hasText: '−' }).click();
      phai(await p.locator('.dong-gio').count() === 1, 'Giảm về 0 không bỏ khỏi giỏ');
      phai(await p.textContent('#dem') === '2', 'Số trên giỏ sai');
    });
    await muc(T + 'App: không cho đặt khi thiếu tên / SĐT', async () => {
      await p.fill('#kh-ten', ''); await p.fill('#kh-sdt', '');
      const truoc = daGui.filter(d => d.a === 'don').length; await p.evaluate(() => datHang()); await p.waitForTimeout(300);
      phai(daGui.filter(d => d.a === 'don').length === truoc, 'Vẫn gửi đơn khi thiếu thông tin');
      phai(/tên và số điện thoại/i.test(await p.textContent('#bao')), 'Không nhắc nhập tên/SĐT');
    });
    await muc(T + 'App: đặt hàng gửi lên Sheets, lưu đơn, mở Zalo', async () => {
      await p.fill('#kh-ten', 'Khách Thử'); await p.fill('#kh-sdt', '0901 234 567'); await p.fill('#kh-dc', 'Cao Lãnh');
      const truoc = daGui.filter(d => d.a === 'don').length; await p.evaluate(() => { datHang(); datHang(); }); await p.waitForTimeout(700);
      phai(await p.locator('.xong-don').isVisible(), 'Không hiện khung đặt xong'); await p.waitForTimeout(800);
      phai(daGui.filter(d => d.a === 'don').length === truoc + 1, 'Bấm 2 lần tạo 2 đơn');
      const don = daGui.filter(d => d.a === 'don').pop(); phai(don.idd && don.dong[0].gia === 4650000, 'Đơn thiếu mã gửi / giá'); phai(don && don.kh.ten === 'Khách Thử' && !don.token, 'Đơn gửi lên sai: ' + JSON.stringify(don));
      phai(!(await p.locator('#tab-don').getAttribute('class')).includes('an'), 'Không chuyển sang tab Đơn hàng');
      phai(/TT-THU-1/.test(await p.textContent('#ds-don')), 'Không thấy đơn vừa đặt');
      phai(await p.textContent('#dem') === '0' || await p.locator('#dem.an').count() === 1, 'Giỏ chưa được làm trống');
      const chep = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
      phai(/ĐƠN HÀNG TÍN THUẬN PHÁT/.test(chep) && /9\.300\.000/.test(chep), 'Nội dung chép sang Zalo sai: ' + chep.slice(0, 80));
    });
    await muc(T + 'App: đã có email báo đơn thì không tự mở Zalo; mạng lỗi gửi lại vẫn cùng mã gửi', async () => {
      await tai('app/'); await p.evaluate(() => { themGio('CK30'); moTab('gio'); }); await p.fill('#kh-ghi', 'daBao');
      let chan = 1; const ma = []; await p.route(/script\.google\.com/, r => { const d = JSON.parse(r.request().postData()); if (d.a === 'don') { ma.push(d.idd); if (chan) { chan = 0; return r.abort(); } } return r.fallback(); });
      await p.click('#nut-dat'); await p.waitForTimeout(400); phai(/không bị trùng/.test(await p.textContent('#bao')) && await p.isEnabled('#nut-dat'), 'Lỗi mạng mà không báo gửi lại');
      await p.click('#nut-dat'); await p.waitForTimeout(500); phai(ma.length === 2 && ma[0] === ma[1], 'Mã gửi khác nhau: ' + ma);
      phai(/Cửa hàng đã nhận đơn/.test(await p.textContent('.xong-don')), 'Không báo cửa hàng đã nhận'); await p.waitForTimeout(1200); phai(/\/app\//.test(p.url()), 'Tự rời trang sang Zalo');
      await p.unroute(/script\.google\.com/); await p.evaluate(() => dongChiTiet());
    });
    await muc(T + 'App: khách lẻ thấy tình trạng đơn, tra đơn bằng mã + số điện thoại', async () => {
      await tai('app/'); await p.evaluate(() => moTab('don')); await p.waitForTimeout(500);
      phai(/Đang giao/.test(await p.textContent('#ds-don .tt')) && await p.locator('#ds-don .don').first().locator('.buoc .qua').count() === 3, 'Đơn trên máy chưa cập nhật tình trạng');
      await p.fill('#tra-ma', 'TT-9'); await p.fill('#tra-sdt', '0901234567'); await p.locator('#khung-tra button').click(); await p.waitForTimeout(400); phai(/TT-9[\s\S]*Đang giao/.test(await p.textContent('#kq-tra')), 'Tra đúng không ra đơn');
      await p.fill('#tra-sdt', '0900000000'); await p.locator('#khung-tra button').click(); await p.waitForTimeout(400); phai(/Không thấy đơn/.test(await p.textContent('#kq-tra')), 'Sai số vẫn ra đơn');
    });
    await muc(T + 'App: form "Nhận báo giá" gửi lên Sheets', async () => {
      await p.evaluate(() => moTab('home')); await p.fill('#yc-ten', 'Chị Thử'); await p.fill('#yc-sdt', '0907654321');
      await p.evaluate(() => guiYeuCau()); await p.waitForTimeout(800);
      const yc = daGui.filter(d => d.a === 'yeuCau').pop(); phai(yc && yc.sdt === '0907654321' && yc.nguon === 'app', 'Không gửi yêu cầu từ app');
      phai(/Đã gửi/.test(await p.textContent('#yc-tb')), 'Không báo đã gửi');
    });
    await muc(T + 'App: hết hàng thì nút thêm bị khoá', async () => {
      await tai('app/'); await p.evaluate(() => moTab('sp'));
      const nut = p.locator('#luoi .the', { has: p.locator('.ma', { hasText: /^CK32$/ }) }).locator('button.them');
      phai(await nut.isDisabled(), 'CK32 hết hàng nhưng vẫn bấm thêm được');
    });
    await muc(T + 'App: tìm kiếm + lọc giá trong app', async () => {
      await p.fill('#tim', 'tieu'); await p.waitForTimeout(200);
      const n = await p.locator('#luoi .the').count(); phai(n >= 3, 'Tìm "tieu" ra ' + n + ' mẫu');
      await p.fill('#tim', '');
    });
    await muc(T + 'App: tính m² gạch bông gió', async () => {
      await p.evaluate(() => xem('BM002')); await p.fill('#m2-so', '4'); await p.waitForTimeout(100);
      const t = await p.textContent('#m2-kq'); phai(/105 viên/.test(t), 'Sai số viên (4 m² × 25 × 1,05 = 105): ' + t);
      await p.evaluate(() => dongChiTiet());
    });
    await muc(T + 'App: phối bộ phòng tắm cộng tổng', async () => {
      await p.evaluate(() => { localStorage.removeItem('ttb_phoi'); moPhoi(); chonPhoi('bc', 'CK30'); chonPhoi('lvb', 'LD01'); });
      const t = await p.textContent('#chi-tiet'); phai(/5\.880\.000/.test(t), 'Tổng bộ sai (đúng 5.880.000)');
      await p.evaluate(() => { chonPhoi('bc', 'CK30'); chonPhoi('lvb', 'LD01'); dongChiTiet(); });
    });
    await muc(T + 'App: báo giá PDF mở với đúng dòng hàng', async () => {
      await p.evaluate(() => { themGio('CK30'); moBaoGia(); });
      const mo = await p.evaluate(() => window.__moRa || []); phai(mo.some(u => /bao-gia\.html/.test(u)), 'Không mở trang báo giá');
      await tai('app/bao-gia.html'); const t = await p.textContent('body');
      phai(/CK30/.test(t) && /4\.650\.000/.test(t), 'Báo giá thiếu CK30 / giá');
      await tai('app/'); await p.evaluate(() => doiSl('CK30', 0, 1));
    });

    /* ----- App: đại lý ----- */
    await muc(T + 'App: sai mật khẩu báo lỗi, không đăng nhập', async () => {
      await p.evaluate(() => moTab('tk')); await p.fill('#dn-sdt', 'dl'); await p.fill('#dn-pin', 'sai');
      await p.evaluate(() => dangNhap()); await p.waitForTimeout(400);
      phai(/Sai/.test(await p.textContent('#dn-loi')), 'Không báo sai mật khẩu');
      phai(/Khách lẻ/.test(await p.textContent('#vai')), 'Vẫn vào chế độ đại lý');
    });
    await muc(T + 'App: đại lý thường thấy số tồn nhưng CHỈ giá lẻ', async () => {
      await p.fill('#dn-pin', 'dung'); await p.evaluate(() => dangNhap()); await p.waitForTimeout(800);
      phai(/Đại lý/.test(await p.textContent('#vai')), 'Không vào chế độ đại lý');
      await p.evaluate(() => xem('CK30')); const t = await p.textContent('#chi-tiet'); await p.evaluate(() => dongChiTiet());
      phai(/Kho còn\s*7/.test(t), 'Không thấy tồn 7');
      phai(!/Giá đại lý|3\.255\.000/.test(t), 'Đại lý thường lại thấy giá đại lý');
      phai(await p.locator('#nut-bgsi.an').count() === 1, 'Đại lý thường lại thấy nút Báo giá sỉ');
      phai(await p.locator('#ton-so.an').count() === 1, 'Đại lý thấy dòng sổ bán hàng'); phai(await p.locator('#nut-nhap.an').count() === 1 && await p.locator('#o-nhap.an').count() === 1, 'Đại lý thường lại thấy nút Nhập hàng');
      await p.evaluate(() => { themGio('CK30'); moBaoGia(); doiSl('CK30', 0, 1); });
      const bg = await p.evaluate(() => JSON.parse(localStorage.getItem('ttb_baogia')));
      phai(bg.dong[0].gia === 4650000, 'Báo giá của đại lý thường không phải giá lẻ: ' + bg.dong[0].gia);
      await p.evaluate(() => dangXuat()); await p.waitForTimeout(600);
    });
    await muc(T + 'App: tài khoản ttp thấy giá đại lý + báo giá sỉ', async () => {
      await p.evaluate(() => moTab('tk')); await p.fill('#dn-sdt', 'ttp'); await p.fill('#dn-pin', 'dung');
      await p.evaluate(() => dangNhap()); await p.waitForTimeout(800);
      await p.evaluate(() => xem('CK30')); const t = await p.textContent('#chi-tiet'); await p.evaluate(() => dongChiTiet());
      phai(/3\.255\.000/.test(t) && /Kho còn\s*7/.test(t), 'ttp không thấy giá ĐL 3.255.000 / tồn 7');
      phai(await p.locator('#nut-bgsi.an').count() === 0, 'ttp không thấy nút Báo giá sỉ');
    });
    await muc(T + 'App: nhập hàng từ sổ: ghép mã, bỏ dòng đã nhập và chạy thử, gửi đúng số, tách bộ', async () => {
      phai(await p.locator('#nut-nhap.an').count() === 0, 'ttp không thấy nút Nhập hàng'); phai(/12 mã, sổ cập nhật 05\/01\/2027/.test(await p.textContent('#ton-so')), 'Không báo tồn kho lấy từ sổ');
      await tai('app/nhap-hang.html');
      await p.fill('#o-dan', ['Ngày\tNhà cung cấp\tMặt hàng\tSố lượng\tGiá nhập (đã VAT)\tThành tiền',
        '05/01/2027\tĐồng Tâm · HĐ 123\tBồn cầu CK 30 trắng · MH0001\t10 cái\t3.000.000\t30.000.000', '05/01/2027\tĐồng Tâm\tChậu LT04-CD · MH0003\t2 bộ\t500.000\t1.000.000',
        '05/01/2027\tĐồng Tâm\tGạch bông · MH0009\t1,5 thùng\t400.000\t600.000', '05/01/2027\tĐồng Tâm\tKeo dán <b>x</b> · MH0007\t5 cái\t90.000\t450.000',
        '20/12/2026 · chạy thử\tĐồng Tâm\tBồn cầu CK30 · MH0001\t1 cái\t3.000.000\t3.000.000', '03/01/2027\tĐồng Tâm · HĐ 56\tBồn cầu CK30 · MH0001\t6 cái\t3.000.000\t18.000.000',
        '02/01/2027\tĐồng Tâm · HĐ 55\tChậu LT04 · MH0002\t3 cái\t700.000\t2.100.000'].join('\n'));
      phai(/6 dòng mới, 1 dòng đã nhập/.test(await p.textContent('#t-ds')), 'Đếm dòng sai: ' + await p.textContent('#t-ds')); phai(await tran() <= 2, 'Trang tràn ngang');
      const o = await p.$$eval('#ds [data-i]', d => d.map(x => [x.querySelector('[data-k=chon]').checked, x.querySelector('select').value, x.querySelector('[data-k=slTon]').value].join()));
      phai(o.join(' ') === 'true,CK30,10 true,LT04-CD,2 false,BM001, false,,5 false,CK30,1 false,CK30,6', 'Ghép sai: ' + o.join(' '));
      await p.locator('[data-k=slTon]').nth(2).fill('38'); await p.click('#n-luu'); await p.waitForTimeout(500);
      const g = daGui.filter(d => d.a === 'nhapHang').pop(); phai(g.dong.map(x => x.ma + x.slTon).join() === 'CK3010,LT04-CD2,BM00138' && g.dong[0].gia === 3000000 && g.dong[0].hd === '123' && g.dong[2].sl === 1.5, 'Gửi sai: ' + JSON.stringify(g));
      await p.fill('#o-dan', '06/01/2027\tĐồng Tâm\tKing + LA + nắp êm · MH0011\t10 bộ\t3.000.000\t30.000.000'); phai(/\+10 CD48-THAN, \+10 LT04, \+10 NAP-EM/.test(await p.textContent('[data-tach]')), 'Không báo tách bộ');
      await p.locator('[data-k=slTon]').fill('4'); phai(/\+4 NAP-EM/.test(await p.textContent('[data-tach]')), 'Đổi số không tính lại món'); await p.click('#n-luu'); await p.waitForTimeout(500);
      const b2 = daGui.filter(d => d.a === 'nhapHang').pop(); phai(b2.dong[0].ma === 'BO-KING' && b2.dong[0].slTon === 4, 'Gửi bộ sai');
      phai(/Đã nhập 1 dòng/.test(await p.textContent('#bao')) && !/3000000/.test(await p.evaluate(() => JSON.stringify(localStorage))), 'Không báo xong, hoặc giá nhập bị lưu trong máy');
      await tai('app/');
    });
    await muc(T + 'Bé TTP (app): đặt mua vào giỏ, KHÔNG lộ giá đại lý khi đăng nhập ttp', async () => {
      await p.click('.cb-mo'); const t = await hoiBe('CK30'); phai(/4\.650\.000/.test(t) && !/3\.255\.000/.test(t), 'Bé báo sai giá: ' + t);
      await p.locator('.cb-the [data-h="mua:CK30"]').last().click(); phai(await p.textContent('#dem') === '1', 'Bé không thêm được vào giỏ');
      await p.locator('[data-h="gio:"]').last().click(); phai(await p.locator('.cb-hop').isHidden() && await p.locator('#tab-gio').isVisible(), 'Không mở giỏ hàng');
      phai(!/3255000|3\.255\.000/.test(await p.evaluate(() => JSON.stringify(sessionStorage) + JSON.stringify(TTP_DU_LIEU()))), 'Dữ liệu của bé có giá đại lý');
      await p.evaluate(() => { doiSl('CK30', 0, -1); sessionStorage.clear(); }); await tai('app/');
    });
    await muc(T + 'App: báo giá PDF của tài khoản ttp in giá sỉ', async () => {
      await p.evaluate(() => { themGio('CK30'); moBaoGia(); });
      const bg = await p.evaluate(() => JSON.parse(localStorage.getItem('ttb_baogia')));
      phai(bg.dong[0].gia === 3255000 && /Giá sỉ/.test(bg.loai), 'Báo giá ttp không in giá sỉ: ' + bg.dong[0].gia + ' · ' + bg.loai);
      await p.evaluate(() => doiSl('CK30', 0, 1));
    });
    await muc(T + 'App: đại lý gửi link / ảnh cho khách KHÔNG lộ giá đại lý', async () => {
      await p.evaluate(() => { window.__gui = []; const g = window.guiZalo; window.guiZalo = o => window.__gui.push(o.chu || ''); chiaSeSp('CK30'); baoGiaZalo('CK30'); window.guiZalo = g; });
      const gui = await p.evaluate(() => window.__gui);
      phai(!gui.some(t => /3\.255\.000/.test(t)), 'Nội dung gửi khách có giá đại lý: ' + gui.find(t => /3\.255\.000/.test(t)));
    });
    await muc(T + 'App: gửi hình sản phẩm qua Zalo kèm tên, chọn nhiều hình, chỉ ghi giá lẻ', async () => {
      await p.evaluate(() => moTab('sp')); await p.locator('.the:visible .gui-anh').first().click(); phai(await p.isVisible('#gui-hinh') && !await p.evaluate(() => document.getElementById('lop').classList.contains('mo')), 'Nút Gửi hình trên thẻ không mở đúng bảng');
      await p.evaluate(() => { dongGuiHinh(); anhGuiKhach('CK30'); }); const san = n => p.waitForFunction(n => { const b = document.getElementById('gh-gui'); return !b.disabled && b.textContent === 'Gửi ' + n + ' hình qua Zalo'; }, n);
      await san(1); await p.locator('#gh-ds button').nth(1).click(); await san(2); phai(await tran() <= 1, 'Bảng gửi hình tràn ngang');
      const g = await p.evaluate(async () => { let r; const cu = window.guiZalo; window.guiZalo = o => { r = o; }; document.getElementById('gh-gui').click(); window.guiZalo = cu; const m = await createImageBitmap(r.tep[0]); return { chu: r.chu, ten: r.tep.map(t => t.name), rong: m.width }; });
      phai(/CK30 Slim/.test(g.chu) && /4\.650\.000/.test(g.chu) && !/3\.255\.000/.test(g.chu) && g.ten.join() === 'TTP-CK30-slim-1.jpg,TTP-CK30-slim-2.jpg' && g.rong >= 1440, 'Hình gửi sai: ' + JSON.stringify(g)); phai(await p.isHidden('#gui-hinh'), 'Bảng không đóng');
      await p.evaluate(() => { anhGuiKhach('CK30'); document.getElementById('gh-gia').click(); }); await san(1); await p.locator('#gh-ds button').first().click(); phai(await p.isDisabled('#gh-gui'), 'Không chọn hình nào mà vẫn gửi được');
      await p.evaluate(() => { dongGuiHinh(); localStorage.removeItem('ttb_hinhgia'); });
      const d = await p.evaluate(async () => { const f = [1, 2].map(i => new File(['x'], i + '.jpg', { type: 'image/jpeg' })); await guiZalo({ chu: 'x', tep: f }); await new Promise(o => setTimeout(o, 200)); return document.querySelector('.cs-bao').textContent; }); phai(/tải 2 ảnh/.test(d), 'Máy tính không tải đủ hình: ' + d);
    });
    await muc(T + 'Web: có đường vào Phối cảnh 360° ở trang chủ, khung xem nhanh, trang sản phẩm', async () => {
      await tai(''); phai(await p.$('main .mo-360, .mo-360'), 'Trang chủ thiếu ô 360°'); phai(await tran() <= 1, 'Trang chủ tràn ngang');
      await tai('sp/LT04.html'); phai(await p.$('a[href="../app/phoi-canh.html?lvb=LT04"]'), 'Trang LT04 thiếu nút 360°');
      if (CO_GACH) await tai('sp/BM001.html'); phai(!CO_GACH || await p.$('a[href="../app/phoi-canh.html?gach=BM001"]'), 'Trang gạch BM001 thiếu nút 360°');
    });
    await muc(T + 'Phối cảnh 360°: bấm hình từng mã là hiện 360° ngay ở app, catalogue, trang sản phẩm', async () => {
      const khung = async (ma, k) => { const f = await (await p.waitForSelector('.k360 iframe')).contentFrame(); await f.waitForFunction(() => window.__pc && __pc.san, null, { timeout: 60000 }); phai(await f.evaluate(k => __pc.chon[k], k) === ma, 'Khung 360° không đúng mã ' + ma); phai(await f.$$eval('#ds .pc', e => e.length) === 9, 'Khung 360° thiếu 9 phong cách'); phai(await f.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, 'Khung 360° tràn ngang'); };
      await tai('app/'); await p.evaluate(() => { moTab('sp'); }); await p.locator('.the-anh:visible:has(.nhan-360)').first().click(); const ma = await p.$eval('#ct-hinh', e => e.dataset.ma), k = await p.evaluate(m => { const n = SAN_PHAM.find(p => p.ma === m).nhom; return n === 'LVB' ? 'lvb' : n === 'TIEU' ? 'ut' : n === 'BONG' || n === 'GKS' ? 'gach' : 'bc'; }, ma);
      await khung(ma, k); await p.$eval('.k360 iframe', f => { f.cu = 1; }); await p.evaluate(m => xem(m, true), ma); phai(await p.$eval('.k360 iframe', f => f.cu) === 1, 'Cập nhật giá làm mở lại hình 360°');
      await p.click('.k360 [data-k=anh]'); phai(await p.isVisible('#truot') && !await p.$('.k360 iframe'), 'Không đổi sang ảnh chụp được'); await p.click('.k360 [data-k=phong]'); await p.click('.tam .dong-x'); await p.waitForTimeout(300); phai(!await p.$('.k360') && !/xem=/.test(p.url()), 'Đóng khung mà hình 360° còn chạy');
      await tai('#LD02'); await khung('LD02', 'lvb'); phai(await tran() <= 1, 'Catalogue tràn ngang'); await p.click('#dong'); phai(!await p.$('.k360'), 'Đóng catalogue mà hình 360° còn chạy');
      await tai('sp/CK32.html'); await khung('CK32', 'bc'); phai(await tran() <= 1, 'Trang sản phẩm tràn ngang');
    });
    await muc(T + 'Phối cảnh 360°: đủ 9 phong cách, mọi mẫu dựng được, xoay và đổi góc nhìn', async () => {
      await tai('app/'); await p.evaluate(() => { localStorage.removeItem('ttb_phoi'); xem('CK32'); });
      phai(await p.getAttribute('#chi-tiet .nut-360', 'href') === 'phoi-canh.html?bc=CK32', 'Chi tiết CK32 thiếu nút 360°');
      await p.evaluate(() => xem('BM001')); phai(!CO_GACH || await p.getAttribute('#chi-tiet .nut-360', 'href') === 'phoi-canh.html?gach=BM001', 'Chi tiết gạch BM001 thiếu nút 360°');
      const xongPC = async () => { await p.waitForFunction(() => window.__pc && __pc.san, null, { timeout: 60000 }); await p.evaluate(() => __pc.lui(true)); };
      await p.goto(BASE + 'app/phoi-canh.html?bc=CK32'); await xongPC(); phai(await p.getAttribute('[data-t=pc]', 'aria-selected') === 'true' && await p.evaluate(() => __pc.chon.bc) === 'CK32', 'Bấm từ mã không mở danh sách phong cách');
      await p.goto(BASE + 'app/phoi-canh.html?bc=CK32&xem=bc'); await xongPC();
      phai(await p.evaluate(() => __pc.chon.bc) === 'CK32' && await p.getAttribute('[data-g=bc]', 'aria-pressed') === 'true', 'Không mở đúng mẫu CK32');
      phai(await tran() <= 1, 'Trang bị tràn ngang');
      // mọi mẫu: đủ 24 góc xoay, đủ mảnh ghép và nhãn mã trong cả 9 phòng
      const thieu = await p.evaluate(async () => {
        const P = Object.keys(KHUNG_PHOI_CANH), nen = ['CK30', 'LD01', 'UT15'], gach = m => /^(BM|GKS)/.test(m), t = [], co = async u => { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok) t.push(u); }, viec = [];
        if (P.length !== 9) t.push('có ' + P.length + ' phòng');
        P.forEach(k => { const K = KHUNG_PHOI_CANH[k]; if (MAU_3D.some(gach) && (!K.khungach || !K.nhangach || !K.tamgach)) t.push(k + ' thiếu khung gạch'); else MAU_3D.filter(m => gach(m) && m !== K.gach).forEach(m => K.khungach.forEach(o => viec.push(('../img/phoi-canh/' + k + '/' + m + o[0] + '.webp')))); 'f r b l u d nho'.split(' ').concat(MAU_3D.filter(m => !nen.includes(m) && !gach(m)), 'KHONG').forEach(m => viec.push(('../img/phoi-canh/' + k + '/' + m + '.webp'))); MAU_3D.filter(m => !gach(m)).forEach(m => { if (!KHUNG_PHOI_CANH[k].nhan[m]) t.push(k + ' thiếu nhãn ' + m); }); });
        MAU_3D.filter(m => !gach(m)).forEach(m => { for (let i = 0; i < 24; i++) viec.push('../img/xoay/' + m + '/' + ('0' + i).slice(-2) + '.webp', '../img/xoay/' + m + '/hd/' + ('0' + i).slice(-2) + '.webp'); });
        P.filter(k => KHUNG_PHOI_CANH[k].net).forEach(k => ['f', 'r'].concat(MAU_3D.filter(m => !nen.includes(m) && !gach(m)), 'KHONG-BC').forEach(m => viec.push('../img/phoi-canh/' + k + '/hd/' + m + '.webp'))); await Promise.all(Array.from({ length: 40 }, async () => { while (viec.length) await co(viec.pop()); })); return t; });
      phai(!thieu.length, 'Thiếu hình phối cảnh: ' + thieu.slice(0, 5).join(', '));
      const ma = await p.evaluate(() => MAU_3D.slice());
      for (const k of ['bc', 'lvb', 'ut'].concat(CO_GACH ? 'gach' : [])) { await p.click('[data-t=' + k + ']'); const ds = (await p.$$eval('#ds .o', e => e.map(x => x.dataset.ma))).filter(m => m !== 'KHONG'); ds.forEach(m => ma.splice(ma.indexOf(m), 1)); }
      phai(!ma.length, 'Mẫu trong MAU_3D không hiện: ' + ma);
      await p.waitForFunction(() => __pc.khung === 24, null, { timeout: 30000 }); await p.waitForFunction(() => __pc.gocNet, null, { timeout: 30000 }).catch(() => phai(false, 'Dừng lại không thay ảnh nét')); const g0 = await p.evaluate(() => __pc.goc), o0 = await p.locator('#canh canvas:not(.an)').boundingBox();
      await p.mouse.move(o0.x + o0.width * .5, o0.y + o0.height * .5); await p.mouse.down(); await p.mouse.move(o0.x + o0.width * .8, o0.y + o0.height * .5, { steps: 4 }); await p.mouse.up();
      phai(Math.abs(await p.evaluate(() => __pc.goc) - g0) > 1, 'Kéo không xoay được sản phẩm');
      await p.click('[data-t=pc]'); phai(await p.$$eval('#ds .o', e => e.length) === 9, 'Không đủ 9 phong cách');
      await p.click('[data-i="6"]'); await xongPC(); await p.waitForTimeout(300); phai(/Japandi/.test(await p.textContent('#ten-pc')), 'Không đổi được phong cách');
      if (await p.evaluate(() => KHUNG_PHOI_CANH.japandi.net && __pc.coGl)) await p.waitForFunction(() => __pc.net, null, { timeout: 40000 }).catch(() => phai(false, 'Phòng không thay ảnh nét'));
      await p.click('[data-g=phong]'); const x0 = await p.evaluate(() => __pc.nhin.x), o = await p.locator('#canh canvas:not(.an)').boundingBox();
      await p.mouse.move(o.x + o.width * .5, o.y + o.height * .5); await p.mouse.down(); await p.mouse.move(o.x + o.width * .2, o.y + o.height * .5, { steps: 4 }); await p.mouse.up();
      phai(Math.abs(await p.evaluate(() => __pc.nhin.x) - x0) > .1, 'Kéo không xoay');
      const nhan = await p.$$eval('#nhan a', e => e.map(a => a.dataset.nhan + ' ' + a.getAttribute('href'))); phai(nhan.length === 4 && nhan.includes('CK32 ../sp/CK32.html') && nhan.includes('BM008 ../sp/BM008.html'), 'Nhãn mã sai: ' + nhan);
      phai((await p.$$eval('#nhan a', e => e.map(a => a.getAttribute('href')))).every(h => fs.existsSync(path.join(__dirname, '../app', h))), 'Nhãn mã mở trang không có');
      await p.click('[data-t=ut]'); await p.click('[data-ma=KHONG]'); await p.waitForFunction(() => document.querySelectorAll('#nhan a').length === 3, null, { timeout: 15000 }); await p.click('[data-ma=UT01]'); await p.waitForFunction(() => document.querySelector('[data-nhan=UT01]'), null, { timeout: 15000 });
    });
    await muc(T + 'Phối cảnh 360°: hiện cận cảnh bồn cầu trước rồi lùi ra cả phòng', async () => {
      const cu = p.url(); await p.goto(BASE + 'app/phoi-canh.html?bc=CK79&pc=bac-au'); await p.waitForFunction(() => window.__pc && __pc.can, null, { timeout: 60000 });
      phai(await p.getAttribute('#can img', 'src').then(u => /bac-au\/can\/CK79\.webp$/.test(u)) && await p.getAttribute('#can-nhan a', 'href') === '../sp/CK79.html', 'Cận cảnh không đúng mẫu CK79');
      await p.waitForFunction(() => !__pc.can && !__pc.dangLui, null, { timeout: 30000 }); phai(await p.$$eval('#nhan a', e => e.length) >= 3, 'Lùi ra phòng mà không có nhãn mã');
      const t0 = Date.now(); await p.click('[data-i="0"]'); await p.waitForFunction(() => __pc.chon.pc === 0 && __pc.san, null, { timeout: 20000 }); phai(!await p.evaluate(() => __pc.can || __pc.dangLui), 'Đổi phong cách phải ra thẳng cả phòng'); if (Date.now() - t0 > 4000) phai(false, 'Đổi phong cách chậm: ' + (Date.now() - t0) + ' ms');
      await p.click('#n-can'); await p.waitForTimeout(3500); phai(await p.evaluate(() => __pc.can), 'Bấm Cận cảnh phải giữ nguyên hình'); await p.click('#n-can'); await p.waitForFunction(() => !__pc.can);
      const thieu = await p.evaluate(async () => { const t = [], bc = MAU_3D.filter(m => !/^(BM|GKS)/.test(m)); await Promise.all(Object.keys(KHUNG_PHOI_CANH).flatMap(k => bc.map(async m => { if (!KHUNG_PHOI_CANH[k].can.includes(m) || !(await fetch('../img/phoi-canh/' + k + '/can/' + m + '.webp', { method: 'HEAD' })).ok) t.push(k + '/' + m); }))); return t; });
      phai(!thieu.length, 'Thiếu ảnh cận cảnh: ' + thieu.slice(0, 6)); await p.goto(cu); await p.waitForFunction(() => window.__pc && __pc.san); await p.evaluate(() => __pc.lui(true));
    });
    if (CO_GACH) await muc(T + 'Phối cảnh 360°: đổi mẫu gạch bông gió, giá theo viên, thêm 1 m²', async () => {
      const cu = p.url(), xongPC = () => p.waitForFunction(() => window.__pc && __pc.san, null, { timeout: 60000 }), nhanGach = () => p.$$eval('#nhan a', e => e.map(a => a.dataset.nhan).filter(m => /^(BM|GKS)/.test(m)).join());
      await p.goto(BASE + 'app/phoi-canh.html?gach=BM012&pc=bac-au'); await xongPC();
      phai(await nhanGach() === 'BM012' && await p.$$eval('#ds .o', e => e.length) === 9, 'Mở từ mã gạch không ra đúng mẫu kèm danh sách phong cách: ' + await nhanGach());
      phai(/29\.900 đ\/viên/.test(await p.textContent('#chot-gia')), 'Giá gạch sai: ' + await p.textContent('#chot-gia')); phai(await tran() <= 1, 'Trang bị tràn ngang');
      const x = await p.evaluate(() => __pc.nhin.x); phai(x > .5, 'Không nhìn vào ô gạch');
      await p.click('[data-i="1"]'); await p.waitForFunction(() => __pc.nhin.x < 0, null, { timeout: 20000 }); phai(await nhanGach() === 'BM012', 'Đổi phong cách bị mất mẫu gạch');
      await p.click('[data-t=gach]'); phai(await p.$$eval('#ds .o', e => e.length) === 40, 'Không đủ 40 mẫu gạch'); await p.click('[data-ma="GKS-KC"]'); await p.waitForFunction(() => document.querySelector('[data-nhan="GKS-KC"]'), null, { timeout: 20000 });
      await p.evaluate(() => localStorage.setItem('ttb_gio', '[]')); await p.click('#n-gio'); await p.waitForSelector('#tab-gio:not(.an)'); const g = await p.evaluate(() => JSON.parse(localStorage.getItem('ttb_gio'))); phai(g.length === 1 && g[0].ma === 'GKS-KC' && g[0].sl === 25, 'Thêm 1 m² sai: ' + JSON.stringify(g));
      await p.evaluate(() => { localStorage.setItem('ttb_gio', '[]'); const f = JSON.parse(localStorage.getItem('ttb_phoi')); delete f.gach; localStorage.setItem('ttb_phoi', JSON.stringify(f)); }); await p.goto(cu); await xongPC();
    });
    await muc(T + 'Phối cảnh 360°: gửi Zalo có ảnh và giá lẻ, thêm vào giỏ', async () => {
      const g = await p.evaluate(async () => { let r; const cu = window.guiZalo; window.guiZalo = o => { r = o; }; document.getElementById('n-gui').click(); document.getElementById('g-anh').click(); window.guiZalo = cu; const t = await r.tep(); return { chu: r.chu, link: r.link, co: t.size, loai: t.type }; });
      phai(g.co > 20000 && g.loai === 'image/jpeg' && /\/360\/japandi-\w+\.html\?lvb=/.test(g.link), 'Ảnh gửi Zalo không đúng: ' + JSON.stringify(g)); phai(!/3\.255\.000/.test(g.chu), 'Lộ giá đại lý');
      const ma = await p.evaluate(() => { localStorage.setItem('ttb_gio', '[]'); return [__pc.chon.bc, __pc.chon.lvb, __pc.chon.ut]; });
      await p.click('#n-gio'); await p.waitForSelector('#tab-gio:not(.an)'); const t = await p.textContent('#ds-gio'); phai(ma.filter(m => m !== 'CK32').every(m => t.includes(m)), 'Giỏ thiếu mẫu'); phai(!t.includes('CK32'), 'CK32 hết hàng mà vẫn vào giỏ'); await p.evaluate(() => localStorage.setItem('ttb_gio', '[]'));
    });
    await muc(T + 'Phối cảnh 360°: bấm món nào phóng to món đó, bấm lại thì trở ra', async () => {
      await p.goto(BASE + 'app/phoi-canh.html?bc=CK66&lvb=LD01&pc=da-xam'); await p.waitForFunction(() => window.__pc && __pc.san, null, { timeout: 60000 }); await p.evaluate(() => __pc.lui(true)); await p.waitForTimeout(300);
      const o = await p.$eval('#canh', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; });
      await p.mouse.click(o.x, o.y + o.h * .1); await p.waitForFunction(() => __pc.can, null, { timeout: 20000 }); phai(/CK66/.test(await p.textContent('#can-nhan')), 'Bấm bồn cầu không ra cận cảnh CK66');
      await p.mouse.click(o.x, o.y); await p.waitForFunction(() => !__pc.can && !__pc.dangLui, null, { timeout: 20000 });
      const z = await p.evaluate(() => __pc.nhin.z); await p.mouse.click(o.x, o.y - o.h * .28); await p.waitForFunction(() => __pc.gan && !__pc.dangLui, null, { timeout: 20000 }); phai(await p.evaluate(() => __pc.nhin.z) < z, 'Bấm tường không phóng to');
      await p.click('#n-thu'); await p.waitForFunction(() => !__pc.gan && !__pc.dangLui, null, { timeout: 20000 });
    });
    await muc(T + 'Tự phối phòng 360°: chọn phòng, chọn món tự gắn vô phòng, xem cả bộ, gửi Zalo, vào giỏ', async () => {
      await tai(''); phai(await p.$('a.tu-phoi[href="app/tu-phoi.html"]') && await p.$('nav a[href="app/tu-phoi.html"], header a[href="app/tu-phoi.html"]'), 'Trang chủ web thiếu lối vào Tự phối'); await tai('app/'); phai(await p.$('a.tu-phoi[href="tu-phoi.html"]'), 'Trang chủ app thiếu lối vào Tự phối');
      await p.goto(BASE + 'app/tu-phoi.html'); phai((await p.$$('.cp')).length === 9, 'Không đủ 9 phòng');
      const thieu = await p.evaluate(async () => { const t = []; await Promise.all(Object.keys(KHUNG_PHOI_CANH).flatMap(k => ['nho-trong', 'KHONG-BC', 'KHONG-LVB'].map(async m => { if ((m !== 'nho-trong' && !KHUNG_PHOI_CANH[k].khung[m]) || !(await fetch('../img/phoi-canh/' + k + '/' + m + '.webp', { method: 'HEAD' })).ok) t.push(k + '/' + m); }))); return t; }); phai(!thieu.length, 'Thiếu ảnh phòng trống: ' + thieu.slice(0, 6));
      await p.click('.cp[data-i="0"]'); await p.waitForFunction(() => __pc.san, null, { timeout: 60000 }); phai(await p.evaluate(() => ['bc', 'lvb', 'ut'].every(k => __pc.chon[k] === 'KHONG')), 'Phòng mới mở phải trống'); phai(await p.isDisabled('#n-gio'), 'Chưa chọn món mà bấm được Thêm cả bộ');
      const dat = async (k, ma) => { if (await p.evaluate(() => TuPhoi.buoc) !== k) await p.click('.cac-buoc [data-t=' + k + ']'); await p.click('#ds [data-ma="' + ma + '"]'); await p.waitForFunction(() => __pc.san && !__pc.dangLui && !__pc.dangHien, null, { timeout: 60000 }); phai(await p.evaluate(k => __pc.chon[k], k) === ma, 'Không gắn được ' + ma); };
      await dat('bc', 'CK66'); await p.click('#n-tiep'); phai(await p.evaluate(() => TuPhoi.buoc) === 'lvb', 'Nút Tiếp không qua lavabo'); await dat('lvb', 'LD01'); await dat('ut', 'UT15');
      await p.click('.cac-buoc [data-t=xong]'); const t = await p.textContent('#ds'); phai(['CK66', 'LD01', 'UT15'].every(m => t.includes(m)), 'Cả bộ thiếu món'); phai(!/3\.255\.000/.test(t), 'Lộ giá đại lý'); phai(await tran() <= 1, 'Trang bị tràn ngang');
      const tong = await p.evaluate(() => new Intl.NumberFormat('vi-VN').format(['bc', 'lvb', 'ut'].reduce((s, k) => s + PhoiCanh.tim(__pc.chon[k]).gia, 0))); phai((await p.textContent('#chot-gia')).includes(tong), 'Cộng tiền cả bộ sai');
      const link = await p.evaluate(() => { let r; const cu = window.guiZalo; window.guiZalo = o => { r = o.link; }; document.querySelector('[data-lam=gui]').click(); document.getElementById('g-anh').click(); window.guiZalo = cu; return r; }); phai(/\/360\/da-xam-\w+\.html\?/.test(link) && ['CK66', 'LD01', 'UT15'].every(m => link.includes(m)), 'Link gửi khách sai: ' + link);
      await p.reload(); await p.waitForFunction(() => window.__pc && __pc.san, null, { timeout: 60000 }); phai(await p.evaluate(() => __pc.chon.bc + __pc.chon.lvb + __pc.chon.ut) === 'CK66LD01UT15', 'Tải lại trang bị mất bộ đang phối');
      await p.click('.cac-buoc [data-t=xong]'); await p.click('[data-bo=ut]'); phai(!(await p.textContent('#chot-ten')).includes('UT15'), 'Bỏ món không được');
      await p.evaluate(() => localStorage.setItem('ttb_gio', '[]')); await p.click('#n-gio'); await p.waitForSelector('#tab-gio:not(.an)'); const gio = await p.textContent('#ds-gio'); phai(gio.includes('CK66') && gio.includes('LD01') && !gio.includes('UT15'), 'Giỏ sai món'); await p.evaluate(() => localStorage.setItem('ttb_gio', '[]'));
    });
    await muc(T + 'Phối cảnh 360°: link gửi khách mở đúng phòng, có ảnh xem trước, QR, tải được ảnh và tệp 360°', async () => {
      const thieu = await p.evaluate(async base => {
        const t = [], bc = MAU_3D.filter(m => !/^(BM|GKS)/.test(m)); if (bc.length < 28) t.push('chỉ có ' + bc.length + ' mẫu');
        await Promise.all(['da-xam', 'toi-gian', 'sang-trong', 'thien-nhien', 'bac-au', 'dong-duong', 'japandi', 'cong-nghiep', 'resort'].flatMap(k => bc.map(async m => {
          const ten = k + '-' + m, r = await fetch(base + '360/' + ten + '.html'), h = r.ok ? await r.text() : '';
          if (!h.includes('img/360/' + ten + '.jpg') || !(await fetch(base + 'img/360/' + ten + '.jpg', { method: 'HEAD' })).ok) t.push(ten); }))); return t; }, BASE);
      phai(!thieu.length, 'Thiếu trang gửi khách: ' + thieu.slice(0, 5));
      await tai('app/'); const luu = () => p.evaluate(() => localStorage.getItem('ttb_phoi')), truoc = await luu();
      await p.goto(BASE + '360/resort-CK79.html?lvb=LT04&ut=KHONG'); await p.waitForFunction(() => window.__pc && __pc.san, null, { timeout: 60000 }); await p.evaluate(() => __pc.lui(true));
      phai(await p.evaluate(() => [__pc.chon.bc, __pc.chon.lvb, __pc.chon.ut].join()) === 'CK79,LT04,KHONG' && /pc=resort/.test(p.url()), 'Link mở sai phòng');
      phai(await p.isVisible('.hieu-khach') && await p.isVisible('#n-hoi') && await tran() <= 1, 'Trang khách thiếu logo, nút hỏi shop hoặc tràn ngang'); phai(await p.$$eval('#ds .pc', e => e.length) === 9, 'Trang khách thiếu 9 phong cách');
      phai(await luu() === truoc, 'Mở link khách làm đổi bộ đang chọn trong app'); await p.click('#n-doi'); phai(await p.isVisible('[data-t=lvb]'), 'Không đổi mẫu được'); await p.click('#n-doi');
      await p.click('#n-gui'); await p.waitForFunction(() => document.getElementById('g-qr').width > 100); phai(/\/360\/resort-CK79\.html\?lvb=LT04&ut=KHONG$/.test(await p.inputValue('#g-url')), 'Link sai: ' + await p.inputValue('#g-url'));
      for (const [nut, dau, chua] of [['#g-tron', '\xff\xd8\xff\xe1', 'equirectangular'], ['#g-tep', '<!DOCTYPE html>', 'zalo.me/0788696819']]) {
        const [d] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click(nut)]), noi = fs.readFileSync(await d.path(), 'latin1');
        phai(noi.startsWith(dau) && noi.includes(chua) && noi.length > 150000 && !/3\.255\.000/.test(noi), 'Tệp tải về không đúng: ' + d.suggestedFilename()); }
      await p.click('#g-dong');
      await p.goto(BASE + '360/japandi-LT04-CT.html?bc=CK30&ut=UT15'); await p.waitForFunction(() => window.__pc && __pc.can, null, { timeout: 60000 }); phai(/LT04-CT/.test(await p.textContent('#can-nhan')), 'Link lavabo không mở cận cảnh lavabo');
      await p.waitForFunction(() => __pc.san, null, { timeout: 60000 }); await p.click('#n-gui'); phai(/\/360\/japandi-LT04-CT\.html\?bc=CK30&ut=UT15$/.test(await p.inputValue('#g-url')), 'Link lavabo sai: ' + await p.inputValue('#g-url')); await p.click('#g-dong');
    });
    await muc(T + 'App: đăng xuất xoá giá đại lý khỏi máy', async () => {
      await tai('app/'); await p.evaluate(() => dangXuat()); await p.waitForTimeout(800);
      phai(/Khách lẻ/.test(await p.textContent('#vai')), 'Chưa về Khách lẻ');
      await p.evaluate(() => xem('CK30')); const t = await p.textContent('#chi-tiet'); await p.evaluate(() => dongChiTiet());
      phai(!/3\.255\.000|Kho còn/.test(t), 'Vẫn thấy giá ĐL/tồn sau khi đăng xuất');
      const luu = await p.evaluate(() => JSON.stringify(localStorage)); phai(!/3255000/.test(luu), 'Giá ĐL còn lưu trong máy');
    });
    await muc(T + 'App: phiên đại lý hết hạn thì không còn giá đại lý trong bộ nhớ', async () => {
      await p.evaluate(() => { moTab('tk'); }); await p.fill('#dn-sdt', 'ttp'); await p.fill('#dn-pin', 'dung');
      await p.evaluate(() => dangNhap()); await p.waitForTimeout(800);
      await p.evaluate(() => { const ph = JSON.parse(localStorage.getItem('ttb_phien')); ph.het = Date.now() - 1000; localStorage.setItem('ttb_phien', JSON.stringify(ph)); });
      await p.route(/script\.google\.com/, r => r.abort()); await tai('app/');
      await p.evaluate(() => xem('CK30')); const t = await p.textContent('#chi-tiet'); await p.evaluate(() => dongChiTiet());
      await p.unroute(/script\.google\.com/);
      phai(!/Kho còn/.test(t), 'Phiên hết hạn vẫn thấy số tồn');
      phai(!/3255000/.test(await p.evaluate(() => JSON.stringify(localStorage))), 'Phiên hết hạn nhưng giá ĐL vẫn lưu trong máy');
      await p.evaluate(() => localStorage.clear());
    });
    await ctx.close();
  }
  await b.close(); s.close();
  const loi = kq.filter(r => r[0] === 'LỖI');
  kq.forEach(r => console.log((r[0] === 'ĐẠT' ? '✓ ' : '✗ ') + r[1] + (r[2] ? '\n    → ' + r[2] : '')));
  console.log(`\n${kq.length - loi.length}/${kq.length} mục đạt.`);
  process.exit(loi.length ? 1 : 0);
})();
