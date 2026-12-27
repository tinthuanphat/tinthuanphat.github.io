# Kiểm tra tự động web + app Tín Thuận Phát

Bộ này bấm thử các luồng chính trên **điện thoại (390 px)** và **máy tính (1366 px)**, theo cách làm của bộ kỹ năng replica-test.
Nó chạy trên máy và giả lập Google Apps Script, nên **không ghi gì vào Google Sheets và không mở Zalo thật**.

## Cách chạy

```bash
npm i -g playwright && npx playwright install chromium   # cài một lần
node kiem-tra/kiem-tra.js
```

Mỗi mục in ra ✓ (đạt) hoặc ✗ (lỗi, kèm lý do). Nên chạy lại sau mỗi lần sửa `san-pham.js`, `app/app.js` hoặc `index.html`.

## Các mục được kiểm tra (37 mục × 2 cỡ màn hình)

| Khu vực | Nội dung |
| --- | --- |
| Mọi trang | Trang chủ, Giới thiệu, Bảng giá, Chính sách, App, Báo giá sỉ, trang sản phẩm: mở được, không lỗi JS, không tràn ngang, không ảnh hỏng |
| Catalogue | Tìm không dấu, lọc theo khoảng giá, xem nhanh và đóng bằng Esc, link `#MÃ` mở đúng mẫu, form "Nhận báo giá" gửi lên Sheets |
| Trang sản phẩm | Có giá, nút Zalo, dữ liệu cho Google (JSON-LD) hợp lệ |
| Bé TTP (chatbot) | Mở/đóng, 5 nút, 50 câu hỏi thường gặp, tìm theo giá, tra mã, tính m², tồn kho, để lại số, giữ cuộc trò chuyện, thêm vào giỏ, không lộ giá đại lý |
| App (khách lẻ) | Thêm vào giỏ, đổi số lượng, tổng tiền; chặn đơn thiếu tên/SĐT; đặt hàng (gửi Sheets, lưu đơn, chép nội dung Zalo); khoá nút khi hết hàng; tìm kiếm; tính m² gạch; phối bộ; báo giá PDF; form "Nhận báo giá" |
| App (đăng nhập) | Sai mật khẩu; đại lý thường thấy số tồn nhưng chỉ giá lẻ, không có Báo giá sỉ; tài khoản ttp thấy giá ĐL và Báo giá sỉ; gửi khách không lộ giá ĐL; gửi hình kèm tên mẫu, chọn nhiều hình; báo giá PDF: ttp in giá sỉ, đại lý thường in giá lẻ; đăng xuất xoá giá ĐL; phiên hết hạn xoá giá ĐL |

## Lỗi tìm thấy (12/12/2026)

| Mã | Mức | Lỗi | Trạng thái |
| --- | --- | --- | --- |
| B1 | S2 | Đại lý bấm **"Gửi link Zalo"** hoặc **"Ảnh gửi Zalo"** cho khách thì dòng chữ kèm theo ghi **giá đại lý** thay vì giá lẻ (ảnh thì vẫn ghi giá lẻ). | Đã sửa: luôn ghi giá lẻ |
| B2 | S2 | Phiên đăng nhập đại lý hết hạn (30 ngày) nhưng **giá đại lý và số tồn vẫn nằm trong bộ nhớ máy**; ai cầm máy đó vẫn có thể đọc được. | Đã sửa: hết phiên thì xoá luôn |

Mức: S1 chặn luồng chính hoặc mất dữ liệu · S2 tính năng sai, không có cách khác · S3 sai nhưng có cách khác · S4 hình thức.

| B3 | S2 | Mọi tài khoản đăng nhập đều thấy cột **Giá đại lý**, trong khi chị muốn chỉ tài khoản **ttp** thấy (các tài khoản khác chỉ giá lẻ). | Đã sửa trong app và `Code.gs` (theo danh sách `TK_GIA_SI`) |

> Sau khi gộp: dán lại `app/apps-script/Code.gs` vào Apps Script rồi **Triển khai → Quản lý triển khai → sửa → Phiên bản mới**, để máy chủ cũng ngừng gửi giá đại lý cho tài khoản khác.

## Ghi chú

- Báo giá PDF và ảnh báo giá gửi Zalo: tài khoản **ttp** in **giá sỉ** (cột Giá đại lý), mọi tài khoản khác in giá lẻ (chị chốt ngày 12/12/2026).
- Bộ kiểm tra dùng Apps Script giả. Phần chạy thật với Google Sheets (đơn vào sheet DonHang, email báo đơn) vẫn cần thử tay một lần trên điện thoại.

## Kiểm tra mã máy chủ
`node kiem-tra/kiem-tra-may-chu.js` chạy `app/apps-script/Code.gs` với Google Sheets giả lập: giá, đăng nhập, khóa khi sai mật khẩu, trùng đơn, tra đơn, tồn kho, tổng hợp. Chạy sau mỗi lần sửa `Code.gs`.

Chạy riêng một loại máy: `node kiem-tra/kiem-tra.js "Điện thoại"` hoặc `"Máy tính"`.
