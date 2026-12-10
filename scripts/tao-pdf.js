/* Tạo bang-gia-ttp.pdf từ bang-gia.html. Cần web chạy tại http://localhost:8766 (python3 -m http.server 8766)
   và Playwright. Chạy: node scripts/tao-pdf.js */
var pw; try { pw = require("playwright"); } catch (e) { pw = require(process.env.PW || "playwright"); }
(async function(){
  var b = await pw.chromium.launch(), pg = await b.newPage();
  await pg.goto("http://localhost:8766/bang-gia.html", {waitUntil: "networkidle"});
  await pg.evaluate(function(){ return Promise.all([].map.call(document.images, function(i){ return i.complete ? 0 : new Promise(function(r){ i.onload = i.onerror = r; }); })); });
  // thu nhỏ ảnh thành JPEG 120px để file PDF nhẹ
  await pg.evaluate(function(){ return Promise.all([].map.call(document.querySelectorAll("td.a img"), function(i){
    var c = document.createElement("canvas"), k = 120; c.width = c.height = k; var x = c.getContext("2d");
    var s = Math.min(i.naturalWidth, i.naturalHeight); if (!s) return 0;
    x.drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, 0, 0, k, k);
    return new Promise(function(r){ i.onload = r; i.src = c.toDataURL("image/jpeg", 0.72); }); })); });
  await pg.pdf({path: require("path").join(__dirname, "..", "bang-gia-ttp.pdf"), format: "A4", printBackground: true,
    margin: {top: "12mm", bottom: "14mm", left: "12mm", right: "12mm"}, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#5b6b7c">Tín Thuận Phát · Hotline/Zalo 0788 696 819 · Trang <span class="pageNumber"></span>/<span class="totalPages"></span></div>'});
  await b.close(); console.log("Đã tạo bang-gia-ttp.pdf");
})();
