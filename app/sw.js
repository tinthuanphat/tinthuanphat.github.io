/* Bộ nhớ đệm để app mở nhanh và xem được khi mạng yếu. Đổi BAN khi sửa file. */
var BAN = "ttp-app-v43";
var ANH = "ttp-anh-12";   // ảnh giữ qua các lần cập nhật app
var VO = ["./", "index.html", "bao-gia.html", "bao-gia-si.html", "nhap-hang.html", "app.js", "trai-nghiem.html", "trai-nghiem.css", "trai-nghiem.js", "cau-hinh.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "favicon.png", "../san-pham.js", "../gia-moi.js", "../hieu-ung.css", "../hieu-ung.js", "../dau-trang.css", "../dau-trang.js", "../bieu-tuong.svg", "../phong-chu/be-vietnam-pro-latin-400-normal.woff2", "../phong-chu/be-vietnam-pro-latin-600-normal.woff2", "../phong-chu/be-vietnam-pro-latin-800-normal.woff2", "../phong-chu/be-vietnam-pro-vietnamese-400-normal.woff2", "../phong-chu/be-vietnam-pro-vietnamese-600-normal.woff2", "../phong-chu/be-vietnam-pro-vietnamese-800-normal.woff2", "../so-sanh.js", "../chia-se.js", "../xem-360.js", "../hoi-dap.js", "../chat-bot.js", "../img/be-ttp.webp", "../img/be-ttp-mat.webp", "../img/be-ttp-chao.webp"];
self.addEventListener("install", function(e){ e.waitUntil(caches.open(BAN).then(function(c){ return c.addAll(VO); })); self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){return k!==BAN && k!==ANH;}).map(function(k){return caches.delete(k);})); })); self.clients.claim(); });
self.addEventListener("fetch", function(e){
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // Apps Script, Zalo: luôn đi mạng
  if (/\/img\/.+\.(jpg|webp)$/.test(u.pathname)) {   // ảnh: lấy bộ đệm trước
    e.respondWith(caches.open(ANH).then(function(c){ return c.match(e.request).then(function(r){ return r || fetch(e.request).then(function(n){ if(n.ok) c.put(e.request, n.clone()); return n; }); }); }));
    return;
  }
  // trang và mã: lấy mạng trước, mất mạng thì dùng bản lưu
  e.respondWith(fetch(e.request).then(function(n){ var k=n.clone(); caches.open(BAN).then(function(c){ c.put(e.request, k); }); return n; }).catch(function(){ return caches.match(e.request).then(function(r){ return r || caches.match(e.request, {ignoreSearch:true}); }); }));
});
