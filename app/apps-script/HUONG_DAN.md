# Nối app Thiên Thanh với Google Sheets (làm 1 lần, khoảng 10 phút)

1. Vào sheets.new, đặt tên file **"App Thiên Thanh – dữ liệu"**.
2. Trong file đó: **Tiện ích mở rộng → Apps Script**. Xóa hết chữ có sẵn, dán toàn bộ nội dung file `Code.gs`, bấm **Lưu**.
3. Ở ô chọn hàm phía trên, chọn **khoiTao** rồi bấm **Chạy**. Google hỏi quyền thì bấm Cho phép. Quay lại Sheets sẽ thấy 5 trang: SanPham, Nhom, TaiKhoan, DonHang, CaiDat.
4. Trang **TaiKhoan**: đổi mật khẩu của tài khoản `ttp` (đang là `doi-mat-khau-nay`).
5. Trang **CaiDat**: điền số Zalo nhận đơn, hotline.
6. Trong Apps Script: **Triển khai → Tùy chọn triển khai mới → Ứng dụng web**.
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   Bấm Triển khai, chép **URL ứng dụng web** (dạng https://script.google.com/macros/s/.../exec) gửi cho Claude, hoặc tự dán vào `API_URL` trong file `cau-hinh.js`.

## Sửa hằng ngày (trang SanPham)

| Cột | Ý nghĩa |
|---|---|
| Giá lẻ | giá khách lẻ thấy |
| Giá đại lý | chỉ TTP thấy sau khi đăng nhập |
| Tồn kho | TTP thấy số; khách lẻ chỉ thấy Còn hàng / Sắp hết / Hết hàng |
| Kèm theo | dòng phụ, ví dụ "Chân treo PT03: 470.000 đ" |
| Ảnh Drive | link hoặc ID ảnh trên Drive (ảnh phải chia sẻ "Bất kỳ ai có đường liên kết"), nhiều ảnh cách nhau dấu phẩy |
| Ẩn | ghi `x` để tạm ẩn mẫu |

- **Thêm mẫu mới:** thêm 1 dòng, điền Mã, Tên, Nhóm (1K, 2K, XOM, LVB, TIEU, BONG, GKS, SALE), giá, ảnh.
- Ô Tên, Mô tả, Kích thước, Ảnh để trống thì app dùng thông tin có sẵn trong catalogue.
- Sửa xong là app tự đổi theo khi mở lại, không cần triển khai lại.

## Đơn hàng (trang DonHang)

Mỗi đơn đặt trên app tự ghi 1 dòng. Chị sửa cột **Trạng thái** (Mới, Đã xác nhận, Đang giao, Đã giao, Hủy) thì TTP thấy trạng thái mới trong mục Đơn hàng của app.

## Chỉ khi sửa file Code.gs
Triển khai → Quản lý các bản triển khai → bút chì → Phiên bản: **Phiên bản mới** → Triển khai. (Giữ nguyên URL.)

## Email báo đơn mới (thêm 12/2026)

1. Trang **CaiDat**: thêm 1 dòng, cột Khóa ghi `EMAIL_BAO_DON`, cột Giá trị ghi email nhận tin (nhiều email cách nhau dấu phẩy).
2. Mở Apps Script, dán lại toàn bộ `Code.gs` mới, bấm **Lưu**.
3. Chọn hàm **baoDonMoi** rồi bấm **Chạy** một lần để Google hỏi quyền gửi email, bấm Cho phép (chạy thử báo lỗi cũng không sao).
4. **Triển khai → Quản lý các bản triển khai → bút chì → Phiên bản mới → Triển khai** (giữ nguyên URL).

Từ đó mỗi đơn mới sẽ gửi 1 email có đủ nội dung đơn và link mở Sheets. Xoá ô Giá trị là tắt.

## Khách để lại số nhận báo giá (thêm 12/2026)

Catalogue và app có ô "Nhận báo giá miễn phí". Khách điền tên, số điện thoại, cần tư vấn gì rồi bấm Gửi.

1. Dán lại toàn bộ **Code.gs** mới vào Apps Script, bấm Lưu.
2. **Triển khai > Quản lý bản triển khai**, bấm cây bút, chọn **Phiên bản mới**, bấm **Triển khai** (giữ nguyên link cũ).
3. Lần đầu có khách gửi, Sheets tự tạo trang **YeuCau** (Thời gian, Tên, SĐT, Cần tư vấn, Nguồn, Trạng thái) và gửi email tới địa chỉ ở `EMAIL_BAO_DON`.

Chưa làm 2 bước trên thì ô vẫn chạy được: app chép nội dung và mở Zalo để khách gửi trực tiếp.

## Tin tức & khuyến mãi (thêm 12/2026)

Sau khi dán Code.gs mới và triển khai **Phiên bản mới**, lần đầu có người mở web, Sheets tự tạo trang **TinTuc** với các cột:
Ngày · Loại (Khuyến mãi / Tin tức) · Tiêu đề · Tóm tắt · Nội dung · Ảnh (link ảnh Google Drive, chia sẻ "Bất kỳ ai có đường liên kết") · Mã SP · Ẩn.

- Thêm bài: thêm 1 dòng mới ở cuối. Bài mới nhất (dòng dưới cùng) hiện đầu tiên.
- Nội dung nhiều đoạn: xuống dòng trong ô bằng Ctrl+Enter.
- Mã SP: ghi mã sản phẩm (ví dụ BK990) để bài có nút "Xem sản phẩm".
- Ẩn bài: ghi x vào cột Ẩn.
- Khi trang TinTuc chưa có bài nào, web hiện các bài mặc định có sẵn.
