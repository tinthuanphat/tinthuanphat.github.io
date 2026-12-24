/* Tạo trang riêng cho từng sản phẩm (sp/<MÃ>.html) và sitemap.xml từ san-pham.js.
   Chạy lại mỗi khi sửa san-pham.js:   node scripts/tao-trang.js */
var fs = require("fs"), path = require("path"), vm = require("vm");
var GOC = path.join(__dirname, ".."), WEB = "https://tinthuanphat.github.io/";
var ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(GOC, "san-pham.js"), "utf8") +
  "\n;this.D={NHOM:NHOM,SAN_PHAM:SAN_PHAM,HOTLINE:HOTLINE,ZALO:ZALO,CUA_HANG:CUA_HANG,CO_MAU:CO_MAU,MAU_3D:MAU_3D};", ctx);
var D = ctx.D;
function esc(x){ return String(x == null ? "" : x).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function tien(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " đ"; }
function tenNhom(m){ return (D.NHOM.filter(function(n){ return n.ma === m; })[0] || {}).ten || ""; }
function tieuDe(p){ return p.ma + (p.ten ? " " + p.ten : ""); }
function file(ma){ return encodeURIComponent(ma) + ".html"; }
var css = fs.readFileSync(path.join(__dirname, "trang-sp.css"), "utf8");
var homNay = new Date().toISOString().slice(0, 10);
fs.mkdirSync(path.join(GOC, "sp"), {recursive: true});
fs.readdirSync(path.join(GOC, "sp")).forEach(function(f){ if (/\.html$/.test(f)) fs.unlinkSync(path.join(GOC, "sp", f)); });

D.SAN_PHAM.forEach(function(p){
  var nhom = tenNhom(p.nhom), url = WEB + "sp/" + file(p.ma), anh0 = p.anh[0][0];
  var moTa = tieuDe(p) + " – " + nhom + ". " + (p.gia ? "Giá bán lẻ " + tien(p.gia) + ". " : "") + (p.mota || "") + (p.kt ? " Kích thước " + p.kt + "." : "");
  var ld = {"@context":"https://schema.org","@type":"Product","name":tieuDe(p),"sku":p.ma,"category":nhom,
    "description":p.mota || nhom,"image":p.anh.map(function(a){ return WEB + "img/" + a[0] + ".jpg"; }),
    "brand":{"@type":"Brand","name":"Tín Thuận Phát"},"url":url};
  if (p.gia) ld.offers = {"@type":"Offer","price":p.gia,"priceCurrency":"VND","availability":"https://schema.org/InStock","url":url,
    "seller":{"@type":"Organization","name":"Tín Thuận Phát"}};
  var cung = D.SAN_PHAM.filter(function(x){ return x.nhom === p.nhom && x.ma !== p.ma; }).slice(0, 4);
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
    '<script type="application/ld+json">' + JSON.stringify(ld) + '</script>\n<style>' + css + '</style>\n</head>\n<body>\n' +
    '<header class="dau"><a class="ve" href="../">← Catalogue</a><a class="hieu" href="../"><img src="../app/1796831412069_image.png" alt="Logo"><span><b>TÍN THUẬN PHÁT</b><small>Chuyên Kinh Doanh TBVS</small></span></a></header>\n' +
    '<main class="khung">\n<nav class="duong"><a href="../">Trang chủ</a> › <a href="../#nhom=' + esc(p.nhom) + '">' + esc(nhom) + '</a> › ' + esc(p.ma) + '</nav>\n' +
    '<div class="sp">\n<div class="anh"><div class="anh-lon"><img id="lon" src="../img/webp/' + anh0 + '.webp" onerror="dp(this,\'' + anh0 + '\')" alt="' + esc(tieuDe(p) + " – " + p.anh[0][1]) + '"></div>' +
    (p.anh.length > 1 ? '<div class="nho">' + p.anh.map(function(a, i){ return '<img loading="lazy" src="../img/nho/' + a[0] + '.webp" onerror="dp(this,\'' + a[0] + '\')" data-id="' + a[0] + '" alt="' + esc(a[1]) + '" title="' + esc(a[1]) + '"' + (i ? '' : ' class="chon"') + '>'; }).join("") + '</div>' : '') + '</div>\n' +
    '<div class="tt"><div class="nhom">' + esc(nhom) + '</div><h1>' + esc(p.ma) + (p.ten ? ' <small>' + esc(p.ten) + '</small>' : '') + '</h1>' +
    '<div class="gia" id="gia" data-ma="' + esc(p.ma) + '">' + (p.gia ? 'Giá lẻ: ' + tien(p.gia) + (p.giaGoc && p.giaGoc > p.gia ? ' <s>' + tien(p.giaGoc) + '</s>' : '') : 'Giá: Liên hệ') + '</div>' +
    (p.giaPhu ? '<div class="phu">' + esc(p.giaPhu) + '</div>' : '') +
    (p.vienM2 ? '<div class="phu">Khoảng ' + p.vienM2 + ' viên/m²' + (p.gia ? ' ≈ ' + tien(p.gia * p.vienM2) + '/m²' : '') + '</div>' : '') +
    (p.mota ? '<p>' + esc(p.mota) + '</p>' : '') + (p.kt ? '<p><b>Kích thước:</b> ' + esc(p.kt) + '</p>' : '') +
    (D.CO_MAU.indexOf(p.ma) >= 0 ? '<p class="mau">✓ Có mẫu trưng bày tại cửa hàng</p>' : '') +
    '<div class="nut-hang"><a class="nut zalo" href="https://zalo.me/' + D.ZALO + '" target="_blank" rel="noopener">Hỏi shop qua Zalo</a>' +
    '<a class="nut goi" href="tel:' + D.ZALO + '">Gọi ' + esc(D.HOTLINE) + '</a>' +
    (D.MAU_3D.indexOf(p.ma) >= 0 ? '<a class="nut" style="background:#ffd34d;color:#3b2a00" href="../app/phoi-canh.html?' + (p.nhom === "LVB" ? "lvb" : "bc") + '=' + encodeURIComponent(p.ma) + '&amp;xem=' + (p.nhom === "LVB" ? "lvb" : "bc") + '">Xem trong phòng tắm 360°</a>' : '') +
    '<a class="nut xanh" href="../app/#xem=' + encodeURIComponent(p.ma) + '">Đặt hàng trong app</a>' +
    '<button class="nut zalo" type="button" id="chia">Gửi link qua Zalo</button>' +
    '<button class="nut trang" type="button" onclick="themSoSanh(\'' + esc(p.ma) + '\')">+ So sánh</button></div>' +
    '<p class="phu">Giá bán lẻ tham khảo, chưa gồm vận chuyển và lắp đặt. Liên hệ để có giá tốt cho công trình.</p></div>\n</div>\n' +
    (cung.length ? '<h2>Cùng nhóm ' + esc(nhom) + '</h2><div class="luoi">' + cung.map(function(x){ var a = x.anh[0][0];
      return '<a class="the" href="' + file(x.ma) + '"><img loading="lazy" src="../img/nho/' + a + '.webp" onerror="dp(this,\'' + a + '\')" alt="' + esc(tieuDe(x)) + '"><b>' + esc(tieuDe(x)) + '</b><span>' + (x.gia ? tien(x.gia) : 'Liên hệ') + '</span></a>'; }).join("") + '</div>' : '') +
    '\n</main>\n<footer class="chan"><b>' + esc(D.CUA_HANG.tenDayDu) + '</b> · MST: ' + esc(D.CUA_HANG.mst) + '<br>' + esc(D.CUA_HANG.diaChi) + '<br>Hotline / Zalo: ' + esc(D.HOTLINE) +
    '<br><a href="../">Xem toàn bộ catalogue</a> · <a href="../gioi-thieu.html">Giới thiệu</a> · <a href="../bang-gia.html">Bảng giá</a> · <a href="../chinh-sach-bao-mat.html">Chính sách bảo mật</a></footer>\n' +
    '<script src="../san-pham.js"></script>\n<script src="../so-sanh.js"></script>\n<script src="../chia-se.js"></script>\n<script src="trang-sp.js"></script>\n<script src="../app/cau-hinh.js"></script>\n<script src="../hoi-dap.js"></script>\n<script src="../chat-bot.js"></script>\n</body>\n</html>\n';
  fs.writeFileSync(path.join(GOC, "sp", p.ma + ".html"), html);
});

var them = ["", "app/", "app/phoi-canh.html", "gioi-thieu.html", "bang-gia.html", "chinh-sach-bao-mat.html"];
var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  them.map(function(u){ return '  <url><loc>' + WEB + u + '</loc><lastmod>' + homNay + '</lastmod></url>'; }).join("\n") + "\n" +
  D.SAN_PHAM.map(function(p){ return '  <url><loc>' + WEB + 'sp/' + file(p.ma) + '</loc><lastmod>' + homNay + '</lastmod></url>'; }).join("\n") + '\n</urlset>\n';
fs.writeFileSync(path.join(GOC, "sitemap.xml"), xml);
fs.writeFileSync(path.join(GOC, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + WEB + "sitemap.xml\n");
console.log("Đã tạo " + D.SAN_PHAM.length + " trang sản phẩm + sitemap.xml");
