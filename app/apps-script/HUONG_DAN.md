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

## Bản nâng cấp 24/12/2026 (làm 1 lần)

1. Trong Google Sheets: bấm **Tệp → Tạo bản sao** để có bản dự phòng.
2. **Tiện ích mở rộng → Apps Script**: dán lại toàn bộ `Code.gs` mới, bấm **Lưu**.
3. Ô chọn hàm phía trên: chọn **nangCap**, bấm **Chạy**. Xem dòng nhật ký bên dưới, có chữ "CẦN LÀM" thì làm theo.
4. **Triển khai → Quản lý các bản triển khai → bút chì → Phiên bản mới → Triển khai** (giữ nguyên URL).

`nangCap` tự thêm 41 mẫu còn thiếu (gạch bông gió, gạch kính sáng, BK990), mã hóa mật khẩu, tạo trang NhapKho và TongHop. Chạy lại nhiều lần không bị trùng.

### Dùng hằng ngày
- **Nhập kho:** trang **NhapKho**, ghi Mã và Số lượng, cột Đã cộng tự hiện `x` và Tồn kho tự tăng. Ghi nhầm thì thêm dòng mới với số âm. Lần đầu nhập số tồn hiện có cũng làm ở đây.
- **Giao hàng:** trang **DonHang**, chọn Trạng thái **Đã giao** thì Tồn kho tự trừ. Đổi lại trạng thái khác thì tự trả lại. Mẫu chưa có số tồn thì không trừ.
- **Tổng hợp:** trang **TongHop** tự tính lại khi mở file hoặc khi đổi Trạng thái. Menu **TTP** có nút tính lại ngay.
- **Đổi mật khẩu:** trang **TaiKhoan**, gõ mật khẩu mới đè lên ô cũ. Lần đăng nhập đầu tiên máy tự mã hóa. Nhìn ô đã mã hóa không đọc lại được mật khẩu, quên thì gõ mật khẩu mới.
- Nhập sai mật khẩu 5 lần thì khóa 15 phút. Gõ lại mật khẩu trong Sheets là mở khóa ngay.
- Đơn có chữ **"Kiểm tra giá (Sheets chưa có)"**: mẫu đó chưa có giá trong trang SanPham, giá đang ghi theo web.

## Nhập hàng từ sổ bán hàng (thêm 25/12/2026)

Cài 1 lần: làm đủ 4 bước của mục "Bản nâng cấp 24/12/2026" ở trên với `Code.gs` mới nhất. Đã làm rồi thì dán lại `Code.gs`, chạy lại **nangCap** (tạo thêm trang NhapHang) rồi triển khai **Phiên bản mới**.
Muốn có nút mở sổ ngay trong app: trang **CaiDat** thêm 1 dòng, Khóa ghi `LINK_SO_BAN_HANG`, Giá trị dán link sổ.

Mỗi lần nhập:
1. Trong sổ bán hàng, tab **Nhập hàng**, bấm **Chép bảng sang Excel**.
2. Trong app, đăng nhập tài khoản ttp, mở **Nhập hàng**, bấm **Dán bảng vừa chép**.
3. Xem lại mã app và số cộng vào tồn, rồi bấm **Cộng vào tồn kho**.

- Chép lại cả bảng nhiều lần không sao: dòng đã nhập rồi thì app bỏ qua.
- Hàng tính theo thùng hoặc m²: app để trống số cộng vào tồn, tự ghi số viên hoặc số cái.
- Dòng ghi "chạy thử" trong sổ không được chọn sẵn.
- Sửa hoặc xóa dòng trong sổ sau khi đã nhập thì app không tự sửa theo. Chỉnh bằng 1 dòng trong trang **NhapKho** (số âm để trừ).
- Giá nhập nằm ở trang **NhapHang**, chỉ tài khoản trong `TK_GIA_SI` xem được trong app.

## Tồn kho tự lấy từ sổ bán hàng (thêm 25/12/2026)

Sổ tự ghi số tồn vào 1 file Google Sheets riêng (trang đầu có cột Mã, Tên, Đơn vị, Tồn, Cập nhật). App chỉ đọc file đó, không ghi gì vào sổ.

1. Người giữ sổ chia sẻ file đó, quyền **Người xem**, cho tài khoản Google đang giữ file Sheets này.
2. Dán `Code.gs` mới, chạy **nangCap**, triển khai **Phiên bản mới** (như mục "Bản nâng cấp 24/12/2026").
3. Trang **CaiDat**: thêm 1 dòng, Khóa ghi `LINK_TON_KHO`, Giá trị dán link file tồn kho.
4. Mở lại file Sheets, menu **TTP → Ghép mã với sổ bán hàng**. Trang **GhepMa** hiện ra với mã đoán sẵn: xem lại cột Mã app. Hàng tính theo thùng, m² thì điền **Số cái mỗi đơn vị**. Để trống Mã app là không lấy mặt hàng đó.

- App cập nhật sau khoảng 10 phút. Sổ có mặt hàng mới thì bấm lại menu ở bước 4.
- Mã có trong sổ thì app dùng số của sổ, bỏ qua cột Tồn kho trong SanPham. Mã không có trong sổ vẫn dùng cột đó.
- Không đọc được file thì app không hiện số tồn, và báo lỗi trong mục Tài khoản của ttp.
- Xóa dòng `LINK_TON_KHO` là về cách cũ.

## Bộ hàng tự tách thành từng món (thêm 26/12/2026)

Tồn kho chỉ đếm theo từng món. Bộ là công thức ở trang **BoHang**: Mã bộ | Tên bộ | Mã món | Số lượng, mỗi món 1 dòng.
Cài: dán `Code.gs` mới, chạy **nangCap**, triển khai **Phiên bản mới**. Lần đầu có sẵn 3 bộ mẫu:

| Mã bộ | Gồm |
|---|---|
| CD48 (King bán trên web, có nắp êm) | CD48-THAN + NAP-EM |
| CD48-NT (King đổi nắp thường) | CD48-THAN + NAP-THUONG |
| BO-KING (King + La + Nắp êm) | CD48-THAN + LT04 + NAP-EM |

- **Bắt đầu:** đếm kho thực tế từng món, ghi vào cột Tồn kho của CD48-THAN, NAP-EM, NAP-THUONG, LT04 trong trang SanPham. Không ghi tồn ở dòng CD48.
- **Nhập bộ:** trang NhapKho ghi mã bộ (vd `BO-KING`, số lượng 10), hoặc chọn mã bộ ở trang Nhập hàng trong app. Từng món tự cộng.
- **Giao hàng:** đơn chuyển "Đã giao" thì từng món tự trừ.
- **Khách đổi nắp:** trước khi chuyển "Đã giao", vào cột Chi tiết của đơn, sửa `CD48` thành `CD48-NT` (giữ nguyên phần "x số lượng @giá").
- **Số bộ còn bán được** = món còn ít nhất. Có món chưa có số tồn thì app chưa hiện tình trạng của bộ.
- **Thêm bộ mới:** thêm dòng trong BoHang. Món nào chưa có mã thì thêm vào SanPham, cột Ẩn ghi `x` nếu không bán riêng trên web.
- Giá nhập cả bộ được ghi nguyên ở trang NhapHang, app không chia ra từng món.
