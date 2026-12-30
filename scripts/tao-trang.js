/* Tạo trang riêng cho từng sản phẩm (sp/<MÃ>.html) và sitemap.xml từ san-pham.js.
   Chạy lại mỗi khi sửa san-pham.js:   node scripts/tao-trang.js
   Giá, tên, tình trạng hàng lấy thêm từ Google Sheets; không có mạng thì dùng san-pham.js.
   GitHub tự chạy mỗi ngày với --sheets (.github/workflows/cap-nhat-gia.yml): không đọc được Sheets thì dừng, không sửa gì. */
var fs = require("fs"), path = require("path"), vm = require("vm");
var GOC = path.join(__dirname, ".."), WEB = "https://tinthuanphat.github.io/";
var ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(GOC, "san-pham.js"), "utf8") +
  fs.readFileSync(path.join(GOC, "app/cau-hinh.js"), "utf8") + ";window=this;" + fs.readFileSync(path.join(GOC, "gia-moi.js"), "utf8") +
  "\n;this.API=CAU_HINH.API_URL;this.D={NHOM:NHOM,SAN_PHAM:SAN_PHAM,HOTLINE:HOTLINE,ZALO:ZALO,CUA_HANG:CUA_HANG,CO_MAU:CO_MAU,MAU_3D:MAU_3D};", ctx);
var D = ctx.D;
function esc(x){ return String(x == null ? "" : x).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function tien(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " đ"; }
function tenNhom(m){ return (D.NHOM.filter(function(n){ return n.ma === m; })[0] || {}).ten || ""; }
function tieuDe(p){ return p.ma + (p.ten ? " " + p.ten : ""); }
function file(ma){ return encodeURIComponent(ma) + ".html"; }
var css = fs.readFileSync(path.join(__dirname, "trang-sp.css"), "utf8");
var TAT_CA = D.SAN_PHAM.slice();   // giữ cả mẫu bị ẩn trong Sheets để link cũ gửi khách không hỏng
var homNay = new Date().toISOString().slice(0, 10);
fetch(ctx.API, {method: "POST", body: JSON.stringify({a: "sp"}), signal: AbortSignal.timeout(60000)}).then(function(r){ return r.json(); }).then(function(j){
  if (!j.sp || !j.sp.length) throw new Error(j.loi || "Sheets không trả về mẫu nào");
  ctx.apGiaMoi(j); console.log("Đã lấy " + j.sp.length + " mẫu từ Google Sheets.");
}).catch(function(e){
  console.log("Không đọc được Google Sheets (" + e.message + ").");
  if (process.argv.indexOf("--sheets") >= 0) process.exit(1);
}).then(tao);

function tao(){
fs.mkdirSync(path.join(GOC, "sp"), {recursive: true});
var conTrang = {}; TAT_CA.forEach(function(p){ conTrang[p.ma + ".html"] = 1; });
fs.readdirSync(path.join(GOC, "sp")).forEach(function(f){ if (/\.html$/.test(f) && !conTrang[f]) fs.unlinkSync(path.join(GOC, "sp", f)); });
// Trang không đổi thì giữ ngày cũ trong sitemap
var ngayCu = {}, ngay = {}, soDoi = 0;
try { fs.readFileSync(path.join(GOC, "sitemap.xml"), "utf8").replace(/<loc>([^<]*)<\/loc><lastmod>([^<]*)</g, function(_, l, n){ ngayCu[l] = n; }); } catch (e) {}

TAT_CA.forEach(function(p){
  var k360 = p.nhom === "LVB" ? "lvb" : p.nhom === "TIEU" ? "ut" : p.nhom === "BONG" || p.nhom === "GKS" ? "gach" : "bc";   // món nào trong Phối cảnh 360°
  var anDi = D.SAN_PHAM.indexOf(p) < 0;
  var nhom = tenNhom(p.nhom), url = WEB + "sp/" + file(p.ma), anh0 = p.anh[0][0];
  var moTa = tieuDe(p) + " – " + nhom + ". " + (p.gia ? "Giá bán lẻ " + tien(p.gia) + ". " : "") + (p.mota || "") + (p.kt ? " Kích thước " + p.kt + "." : "");
  var ld = {"@context":"https://schema.org","@type":"Product","name":tieuDe(p),"sku":p.ma,"category":nhom,
    "description":p.mota || nhom,"image":p.anh.map(function(a){ return WEB + "img/" + a[0] + ".jpg"; }),
    "brand":{"@type":"Brand","name":"Tín Thuận Phát"},"url":url};
  if (p.gia) ld.offers = {"@type":"Offer","price":p.gia,"priceCurrency":"VND","availability":"https://schema.org/" + (anDi || p.tinh === "het" ? "OutOfStock" : "InStock"),"url":url,
    "seller":{"@type":"Organization","name":"Tín Thuận Phát"}};
  var cung = D.SAN_PHAM.filter(function(x){ return x.nhom === p.nhom && x.ma !== p.ma && !x.chiSheets; }).slice(0, 4);
  var html = '<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(tieuDe(p)) + ' – ' + esc(nhom) + (p.gia ? ' giá ' + esc(tien(p.gia)) : '') + ' | Tín Thuận Phát</title>\n' +
    '<meta name="description" content="' + esc(moTa) + '">\n<link rel="canonical" href="' + url + '">\n' +
    '<link rel="icon" href="../app/favicon.png">\n<link rel="apple-touch-icon" href="../app/apple-touch-icon.png">\n' +
    '<meta property="og:type" content="product">\n<meta property="og:site_name" content="Tín Thuận Phát">\n' +
    '<meta property="og:title" content="' + esc(tieuDe(p) + (p.gia ? " – " + tien(p.gia) : " – Giá liên hệ")) + '">\n' +
    '<meta property="og:description" content="' + esc(nhom + ". " + (p.mota || "") + " Hotline/Zalo " + D.HOTLINE) + '">\n' +
    '<meta property="og:image" content="' + WEB + 'img/' + anh0 + '.jpg">\n<meta property="og:url" content="' + url + '">\n<meta property="og:locale" content="vi_VN">\n' +
    (p.gia ? '<meta property="product:price:amount" content="' + p.gia + '">\n<meta property="product:price:currency" content="VND">\n' : '') +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<script type="application/ld+json">' + JSON.stringify(ld) + '</script>\n<style>' + css + '</style>\n<link rel="stylesheet" href="../hieu-ung.css">\n</head>\n<body>\n' +
    '<header class="dau"><a class="ve" href="../">← Catalogue</a><a class="hieu" href="../"><img src="../app/1796831412069_image.png" alt="Logo"><span><b>TÍN THUẬN PHÁT</b><small>Chuyên Kinh Doanh TBVS</small></span></a></header>\n' +
    '<main class="khung">\n<nav class="duong"><a href="../">Trang chủ</a> › <a href="../#nhom=' + esc(p.nhom) + '">' + esc(nhom) + '</a> › ' + esc(p.ma) + '</nav>\n' +
    '<div class="sp">\n<div class="anh"><div class="anh-lon"><img id="lon" src="../img/webp/' + anh0 + '.webp" onerror="dp(this,\'' + anh0 + '\')" alt="' + esc(tieuDe(p) + " – " + p.anh[0][1]) + '"></div>' +
    (p.anh.length > 1 ? '<div class="nho">' + p.anh.map(function(a, i){ return '<img loading="lazy" src="../img/nho/' + a[0] + '.webp" onerror="dp(this,\'' + a[0] + '\')" data-id="' + a[0] + '" alt="' + esc(a[1]) + '" title="' + esc(a[1]) + '"' + (i ? '' : ' class="chon"') + '>'; }).join("") + '</div>' : '') + '</div>\n' +
    '<div class="tt"><div class="nhom">' + esc(nhom) + '</div><h1>' + esc(p.ma) + (p.ten ? ' <small>' + esc(p.ten) + '</small>' : '') + '</h1>' +
    '<div class="gia" id="gia" data-ma="' + esc(p.ma) + '">' + (p.gia ? 'Giá lẻ: ' + tien(p.gia) + (p.giaGoc && p.giaGoc > p.gia ? ' <s>' + tien(p.giaGoc) + '</s>' : '') : 'Giá: Liên hệ') + '</div>' +
    '<div class="phu" id="tinh"></div>' +
    (p.giaPhu ? '<div class="phu">' + esc(p.giaPhu) + '</div>' : '') +
    (p.vienM2 ? '<div class="phu">Khoảng ' + p.vienM2 + ' viên/m²' + (p.gia ? ' ≈ ' + tien(p.gia * p.vienM2) + '/m²' : '') + '</div>' : '') +
    (p.mota ? '<p>' + esc(p.mota) + '</p>' : '') + (p.kt ? '<p><b>Kích thước:</b> ' + esc(p.kt) + '</p>' : '') +
    (D.CO_MAU.indexOf(p.ma) >= 0 ? '<p class="mau">✓ Có mẫu trưng bày tại cửa hàng</p>' : '') +
    '<div class="nut-hang"><a class="nut zalo" href="https://zalo.me/' + D.ZALO + '" target="_blank" rel="noopener">Hỏi shop qua Zalo</a>' +
    '<a class="nut goi" href="tel:' + D.ZALO + '">Gọi ' + esc(D.HOTLINE) + '</a>' +
    (D.MAU_3D.indexOf(p.ma) >= 0 ? '<a class="nut" style="background:#ffd34d;color:#3b2a00" href="../app/phoi-canh.html?' + k360 + '=' + encodeURIComponent(p.ma) + '">Mở 360° toàn màn hình</a>' : '') +
    '<a class="nut xanh" href="../app/#xem=' + encodeURIComponent(p.ma) + '">Đặt hàng trong app</a>' +
    '<button class="nut zalo" type="button" id="chia">Gửi link qua Zalo</button>' +
    '<button class="nut trang" type="button" onclick="themSoSanh(\'' + esc(p.ma) + '\')">+ So sánh</button></div>' +
    '<p class="phu">Giá bán lẻ tham khảo, chưa gồm vận chuyển và lắp đặt. Liên hệ để có giá tốt cho công trình.</p></div>\n</div>\n' +
    (cung.length ? '<h2>Cùng nhóm ' + esc(nhom) + '</h2><div class="luoi">' + cung.map(function(x){ var a = x.anh[0][0];
      return '<a class="the" href="' + file(x.ma) + '"><img loading="lazy" src="../img/nho/' + a + '.webp" onerror="dp(this,\'' + a + '\')" alt="' + esc(tieuDe(x)) + '"><b>' + esc(tieuDe(x)) + '</b><span>' + (x.gia ? tien(x.gia) : 'Liên hệ') + '</span></a>'; }).join("") + '</div>' : '') +
    '\n</main>\n<footer class="chan"><b>' + esc(D.CUA_HANG.tenDayDu) + '</b> · MST: ' + esc(D.CUA_HANG.mst) + '<br>' + esc(D.CUA_HANG.diaChi) + '<br>Hotline / Zalo: ' + esc(D.HOTLINE) +
    '<br><a href="../">Xem toàn bộ catalogue</a> · <a href="../gioi-thieu.html">Giới thiệu</a> · <a href="../bang-gia.html">Bảng giá</a> · <a href="../chinh-sach-bao-mat.html">Chính sách bảo mật</a></footer>\n' +
    '<script src="../san-pham.js"></script>\n<script src="../so-sanh.js"></script>\n<script src="../chia-se.js"></script>\n<script src="../xem-360.js"></script>\n<script src="../app/cau-hinh.js"></script>\n<script src="../gia-moi.js"></script>\n<script src="../hieu-ung.js"></script>\n<script src="trang-sp.js"></script>\n<script src="../hoi-dap.js"></script>\n<script src="../chat-bot.js"></script>\n</body>\n</html>\n';
  var noi = path.join(GOC, "sp", p.ma + ".html"), cu = fs.existsSync(noi) ? fs.readFileSync(noi, "utf8") : "";
  ngay[url] = cu === html && ngayCu[url] ? ngayCu[url] : homNay;
  if (cu !== html) { fs.writeFileSync(noi, html); soDoi++; }
});

/* Trang gửi khách 360/<phòng>-<MÃ>.html: có ảnh xem trước cho Zalo, Facebook rồi mở phòng tắm đó. Không ghi giá ở đây để khỏi phải tạo lại khi giá đổi. */
var PHONG = {"da-xam": "Đá Xám Hiện Đại", "toi-gian": "Hiện Đại Tối Giản", "sang-trong": "Sang Trọng", "thien-nhien": "Gần Gũi Thiên Nhiên", "bac-au": "Bắc Âu", "dong-duong": "Đông Dương", "japandi": "Japandi", "cong-nghiep": "Công Nghiệp", "resort": "Resort"};
fs.mkdirSync(path.join(GOC, "360"), {recursive: true});
var so360 = 0, con360 = {};
TAT_CA.filter(function(p){ return D.MAU_3D.indexOf(p.ma) >= 0 && p.nhom !== "BONG" && p.nhom !== "GKS"; }).forEach(function(p){ var m = p.ma, loai = p.nhom === "LVB" ? "lvb" : p.nhom === "TIEU" ? "ut" : "bc", goi = {lvb: "Lavabo ", ut: "Bồn tiểu ", bc: "Bồn cầu "}[loai]; Object.keys(PHONG).forEach(function(k){
  var ten = k + "-" + m + ".html", url = WEB + "360/" + encodeURIComponent(ten), anh = "img/360/" + k + "-" + m + ".jpg"; con360[ten] = 1;
  if (!fs.existsSync(path.join(GOC, anh))) anh = "img/phoi-canh/" + k + "/nho.webp";
  var t = goi + m + " trong phòng tắm " + PHONG[k] + " – xem 360°", mo = "Chạm để đứng trong phòng tắm, xoay nhìn quanh, xem giá từng món. Tín Thuận Phát, hotline/Zalo " + D.HOTLINE + ".", app = "../app/phoi-canh.html?khach=1&pc=" + k + "&" + loai + "=" + encodeURIComponent(m) + (loai === "bc" ? "" : "&can=" + loai);
  fs.writeFileSync(path.join(GOC, "360", ten), '<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(t) + ' | Tín Thuận Phát</title>\n<meta name="description" content="' + esc(mo) + '">\n<meta name="robots" content="noindex">\n' +
    '<meta property="og:type" content="website">\n<meta property="og:site_name" content="Tín Thuận Phát">\n<meta property="og:title" content="' + esc(t) + '">\n<meta property="og:description" content="' + esc(mo) + '">\n<meta property="og:image" content="' + WEB + anh + '">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:url" content="' + url + '">\n<meta property="og:locale" content="vi_VN">\n<meta name="twitter:card" content="summary_large_image">\n' +
    '<link rel="icon" href="../app/favicon.png">\n<style>body{margin:0;min-height:100vh;display:grid;place-items:center;text-align:center;background:#e9e3d8;color:#06305f;font:700 16px/1.5 "Segoe UI",Roboto,Arial,sans-serif}img{border-radius:20px}a{color:#0b4f9c}</style>\n</head>\n<body>\n<p><img src="../app/icon-192.png" width="84" height="84" alt=""><br><a href="' + esc(app) + '">Mở phòng tắm 360°</a></p>\n' +
    '<script>location.replace("' + app + '"+location.search.replace(/^\\?/,"&"));</script>\n</body>\n</html>\n'); so360++;
}); });
fs.readdirSync(path.join(GOC, "360")).forEach(function(f){ if (/\.html$/.test(f) && !con360[f]) fs.unlinkSync(path.join(GOC, "360", f)); });

var them = ["", "app/", "app/tu-phoi.html", "app/phoi-canh.html", "app/trai-nghiem.html", "gioi-thieu.html", "bang-gia.html", "chinh-sach-bao-mat.html"];
var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  them.map(function(u){ return '  <url><loc>' + WEB + u + '</loc><lastmod>' + (soDoi ? homNay : ngayCu[WEB + u] || homNay) + '</lastmod></url>'; }).join("\n") + "\n" +
  D.SAN_PHAM.filter(function(p){ return !p.chiSheets; }).map(function(p){ var u = WEB + 'sp/' + file(p.ma); return '  <url><loc>' + u + '</loc><lastmod>' + ngay[u] + '</lastmod></url>'; }).join("\n") + '\n</urlset>\n';
fs.writeFileSync(path.join(GOC, "sitemap.xml"), xml);
fs.writeFileSync(path.join(GOC, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + WEB + "sitemap.xml\n");
console.log("Đã tạo " + TAT_CA.length + " trang sản phẩm, " + so360 + " trang gửi khách 360° + sitemap.xml, " + soDoi + " trang thay đổi.");
}
