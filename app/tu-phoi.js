/* Tự phối phòng tắm 360°: chọn 1 phòng trống, chọn bồn cầu, lavabo, bồn tiểu, gạch, món nào chọn thì tự gắn vô phòng.
   Khung nhìn 360°, ghép món vào phòng, bấm để phóng to: phoi-canh.js (window.PhoiCanh). Trang này lo các bước và danh sách. */
(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); }, P = window.PhoiCanh, chon = P.chon, KHONG = P.KHONG, esc = P.esc;
var BUOC = ["pc", "bc", "lvb", "ut", "gach", "xong"], TEN = { pc: "phòng", bc: "bồn cầu", lvb: "lavabo", ut: "bồn tiểu", gach: "gạch bông gió" }, HOA = { pc: "Phòng", bc: "Bồn cầu", lvb: "Lavabo", ut: "Bồn tiểu", gach: "Gạch ô thoáng", xong: "Cả bộ" };
var coPhong = !!new URLSearchParams(location.search).get("pc"), buoc = "bc";
function co(k) { return chon[k] && chon[k] !== KHONG; }
function nut(k) { return document.querySelector(".cac-buoc [data-t=" + k + "]"); }

function vePhong() {
  $("cp-luoi").innerHTML = P.PHONG.map(function (p, i) { return '<button class="cp" data-i="' + i + '" aria-pressed="' + (coPhong && i === chon.pc) + '"><img alt="" src="../img/phoi-canh/' + p.ma + '/nho-trong.webp" width="640" height="480"' + (i > 5 ? ' loading="lazy"' : "") + '><span>' + esc(p.ten) + "</span></button>"; }).join("");
}
function dong(k) {
  var p = co(k) && P.tim(chon[k]);
  if (k === "pc") return '<div class="dong"><img alt="" src="../img/phoi-canh/' + P.phong().ma + '/nho-trong.webp"><div><b>' + esc(P.phong().ten) + "</b><small>Phong cách phòng</small></div><button data-doi=\"pc\">Đổi</button></div>";
  if (!p) return '<div class="dong"><i>+</i><div><b>' + HOA[k] + "</b><small>" + (k === "gach" ? "Đang dùng mẫu có sẵn của phòng" : "Chưa chọn") + '</small></div><button data-doi="' + k + '">Chọn</button></div>';
  return '<div class="dong"><img alt="" src="../img/nho/' + esc(p.anh) + '.webp"><div><b>' + esc(p.ma + " " + p.ten) + "</b><em>" + P.giaChu(p) + "</em>" + (p.m2 ? " <small>· " + p.m2 + " viên/m²</small>" : "") + '</div><button data-doi="' + k + '">Đổi</button><button data-bo="' + k + '" aria-label="Bỏ ' + esc(p.ma) + '">Bỏ</button></div>';
}
function ve() {
  BUOC.forEach(function (k) {
    var n = nut(k), xong = k === "pc" ? coPhong : k !== "xong" && co(k); n.classList.toggle("co", xong); n.setAttribute("aria-selected", k === buoc); n.querySelector("i").textContent = xong ? "✓" : BUOC.indexOf(k) + 1; n.querySelector("small").textContent = k !== "pc" && xong ? chon[k] : "";
  });
  var ds = $("ds"), con = BUOC[BUOC.indexOf(buoc) + 1]; ds.classList.toggle("bo-chon", buoc === "xong");
  if (buoc === "xong") {
    var n = ["bc", "lvb", "ut", "gach"].filter(co).length; $("buoc").innerHTML = "<b>Phòng tắm của bạn</b>, " + (n ? n + " món" : "chưa có món nào"); $("n-tiep").textContent = "Xem lại phòng";
    ds.innerHTML = ["pc", "bc", "lvb", "ut", "gach"].map(dong).join("") + '<div class="bo-nut"><button class="zl rong" data-lam="gui">Gửi phòng này qua Zalo</button><button data-lam="moi">Phối phòng khác</button><button data-lam="xoa">Bỏ hết món</button></div>'; ds.scrollTop = 0; return;
  }
  $("buoc").innerHTML = co(buoc) ? "<b>" + esc(chon[buoc]) + "</b> đã gắn vô phòng. Bấm mẫu khác để đổi." : "<b>Bước " + (BUOC.indexOf(buoc) + 1) + ":</b> bấm mẫu " + TEN[buoc] + ", mẫu tự gắn vô phòng.";
  $("n-tiep").textContent = con === "xong" ? "Xem cả bộ" : (co(buoc) ? "Tiếp: " : "Bỏ qua, chọn ") + TEN[con];
  ds.innerHTML = P.LOAI()[buoc].map(function (p) { return '<button class="o" data-ma="' + esc(p.ma) + '" aria-pressed="' + (p.ma === chon[buoc]) + '"><img loading="lazy" alt="" src="../img/nho/' + esc(p.anh) + '.webp"><b>' + esc(p.ma) + "</b><small>" + P.giaChu(p) + "</small></button>"; }).join("") + (co(buoc) ? '<button class="o bo" data-ma="' + KHONG + '"><i>' + (buoc === "gach" ? "Mẫu sẵn" : "Để trống") + "</i><b>Bỏ " + TEN[buoc].split(" bông")[0] + "</b><small>&nbsp;</small></button>" : "");
  var c = ds.querySelector("[aria-pressed=true]"); if (c) { ds.scrollLeft = c.offsetLeft - ds.offsetLeft - (ds.clientWidth - c.offsetWidth) / 2; ds.scrollTop = c.offsetTop - ds.offsetTop - (ds.clientHeight - c.offsetHeight) / 2; } else ds.scrollLeft = ds.scrollTop = 0;
}
function moBuoc(k) {
  if (k === "pc") { document.body.classList.add("dang-chon-phong"); vePhong(); return; }
  document.body.classList.remove("dang-chon-phong"); buoc = k; ve(); P.nhinMon(k === "xong" ? null : k); taiSan(k);
}
/* tải trước mảnh ghép của vài mẫu đầu, để bấm là gắn vô ngay */
function taiSan(k) { if (!P.LOAI()[k] || k === "gach" || (navigator.connection && navigator.connection.saveData)) return; P.LOAI()[k].slice(0, 6).forEach(function (p) { if (["CK30", "LD01", "UT15"].indexOf(p.ma) < 0) P.anh("../img/phoi-canh/" + P.phong().ma + "/" + p.ma + ".webp").catch(function () {}); }); }
function chonPhong(i) {
  coPhong = true; document.body.classList.remove("dang-chon-phong"); buoc = ["bc", "lvb", "ut"].filter(function (k) { return !co(k); })[0] || "xong"; window.dispatchEvent(new Event("resize"));
  P.doiPhong(i).then(function () { taiSan(buoc); }); ve();
}
function dat(k, ma) { P.cham(); P.datMon(k, k === "gach" && ma === KHONG ? null : ma); ve(); }

$("cp-luoi").onclick = function (e) { var b = e.target.closest("[data-i]"); if (b) chonPhong(+b.dataset.i); };
$("cp-luoi").addEventListener("pointerdown", function (e) { var b = e.target.closest("[data-i]"); if (b) ["f", "r", "KHONG-BC", "KHONG-LVB", "KHONG", "KHONG-UT", "KHONG-HET"].forEach(function (m) { var p = P.PHONG[+b.dataset.i].ma; if (/^KHONG/.test(m) && !KHUNG_PHOI_CANH[p].khung[m]) return; P.anh("../img/phoi-canh/" + P.PHONG[+b.dataset.i].ma + "/" + m + ".webp").catch(function () {}); }); });
BUOC.forEach(function (k) { nut(k).onclick = function () { moBuoc(k); }; });
$("n-tiep").onclick = function () { if (buoc === "xong") { P.nhinMon(null); return; } moBuoc(BUOC[BUOC.indexOf(buoc) + 1]); };
$("ds").onclick = function (e) {
  var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
  if (d.ma) { if (d.ma === chon[buoc]) P.phongTo(buoc); else dat(buoc, d.ma); }   // bấm lại mẫu đang đặt thì phóng to mẫu đó
  else if (d.doi) moBuoc(d.doi); else if (d.bo) dat(d.bo, KHONG);
  else if (d.lam === "gui") $("n-gui").click(); else if (d.lam === "moi") moBuoc("pc"); else if (d.lam === "xoa") ["bc", "lvb", "ut", "gach"].forEach(function (k) { if (co(k)) dat(k, KHONG); });
};
window.TuPhoi = { moBuoc: moBuoc, ve: ve, get buoc() { return buoc; } };
vePhong(); if (coPhong) { document.body.classList.remove("dang-chon-phong"); buoc = ["bc", "lvb", "ut"].filter(function (k) { return !co(k); })[0] || "xong"; ve(); }
})();
