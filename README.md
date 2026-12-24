# Tín Thuận Phát – Chuyên Kinh Doanh TBVS

- Catalogue: https://tinthuanphat.github.io/
- App đặt hàng: https://tinthuanphat.github.io/app/

Dữ liệu sản phẩm dùng chung: `san-pham.js`. Giá, tên, tồn kho mới nhất lấy từ Google Sheets qua `gia-moi.js` (web, trang sản phẩm, bảng giá) và `app/app.js` (app). Ảnh: `img/`. App: `app/` (cấu hình Apps Script trong `app/cau-hinh.js`, mã máy chủ trong `app/apps-script/`).

## Giá tự cập nhật
Sửa giá trong Google Sheets thì web và app đổi theo ngay khi khách mở lại. Trang `sp/` (Google đọc) và `bang-gia-ttp.pdf` được GitHub tạo lại lúc 1 giờ 17 sáng mỗi ngày nếu giá có đổi (`.github/workflows/cap-nhat-gia.yml`, chạy ngay ở tab Actions).

## Hiệu ứng, biểu tượng, chữ
`hieu-ung.css` + `hieu-ung.js` dùng chung cho mọi trang. Biểu tượng ở `bieu-tuong.svg` (Lucide, ISC). Chữ Be Vietnam Pro ở `phong-chu/` (OFL). Khách bật "giảm chuyển động" thì hiệu ứng tự tắt.

## Khi sửa `san-pham.js` (giá, mẫu mới)
1. `node scripts/tao-trang.js` – tạo lại trang riêng từng sản phẩm `sp/<MÃ>.html`, `sitemap.xml`, `robots.txt`.
2. Chạy web tại máy (`python3 -m http.server 8766`) rồi `node scripts/tao-pdf.js` – tạo lại `bang-gia-ttp.pdf`.
3. Ảnh mới: thêm `img/<id>.jpg`, rồi tạo `img/webp/<id>.webp` (chất lượng 72) và `img/nho/<id>.webp` (rộng 480px). Thiếu bản WebP thì web tự dùng ảnh jpg.

## Phối cảnh 360° (`app/phoi-canh.html`)
- `app/phoi-canh-mau.js`: khối 3D từng bồn cầu, lavabo, dựng theo kích thước thật. Thêm mẫu: thêm 1 dòng vào `BON_CAU` hoặc `LAVABO`, rồi thêm mã vào `MAU_3D` trong `san-pham.js`.
- `app/phoi-canh-phong.js`: 8 phong cách phòng tắm (`PHONG_CACH`). Sửa phòng xong thì chụp lại ảnh nhỏ trong `img/phoi-canh/<mã>.webp`: `node scripts/chup-phoi-canh.js`.
- `app/thu-vien/three-ttp.min.js`: thư viện three.js đã gói gọn, cách tạo lại ghi trong `scripts/three-ttp.js`.

Trang khác: `bang-gia.html` (bảng giá, in/lưu PDF), `chinh-sach-bao-mat.html`, `so-sanh.js` (so sánh 2–3 mẫu, dùng chung).

## Bé TTP (chatbot)
`chat-bot.js` chạy trên catalogue, giới thiệu, bảng giá, trang sản phẩm và app. Bé trả lời theo `san-pham.js`, không dùng AI trả phí, luôn báo giá lẻ. 50 câu hỏi thường gặp nằm ở `hoi-dap.js`: sửa câu trả lời thì sửa phần `dap`, thêm câu mới thì thêm 1 mục. Hình bé: `img/be-ttp*.webp`. Tình trạng hàng lấy từ cột Tồn kho trong Google Sheets.
