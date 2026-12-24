/* Chụp ảnh nhỏ 8 phong cách cho trang Phối cảnh 360° -> img/phoi-canh/<mã>.webp
   Chạy web tại máy (python3 -m http.server 8766) rồi: node scripts/chup-phoi-canh.js   (cần Playwright) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const GOC = process.env.GOC || "http://localhost:8766/", RA = path.join(__dirname, "../img/phoi-canh");
const BO = { "toi-gian": "CK99", "sang-trong": "CK30", "thien-nhien": "CK66", "bac-au": "CKA300", "dong-duong": "CK69", "japandi": "CK79", "cong-nghiep": "CD70", "resort": "CK32" };
const LVB = { "toi-gian": "LD01", "sang-trong": "LD01", "thien-nhien": "LD05", "bac-au": "LD02", "dong-duong": "LD01", "japandi": "LD03", "cong-nghiep": "LD05", "resort": "LD02" };
(async () => {
  fs.mkdirSync(RA, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1170, height: 690 } });
  for (const ma of Object.keys(BO)) {
    await p.goto(GOC + "app/phoi-canh.html?pc=" + ma + "&bc=" + BO[ma] + "&lvb=" + LVB[ma]); await p.waitForSelector("#cho.mo", { state: "attached", timeout: 90000 }); await p.waitForTimeout(400);
    const d = await p.evaluate(() => { __pc.R.render(__pc.S, __pc.cam); const v = document.querySelector("#canh canvas"), c = document.createElement("canvas"); c.width = 800; c.height = Math.round(800 * v.height / v.width); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); return c.toDataURL("image/webp", .8); });
    fs.writeFileSync(path.join(RA, ma + ".webp"), Buffer.from(d.split(",")[1], "base64")); console.log(ma);
  }
  await b.close();
})();
