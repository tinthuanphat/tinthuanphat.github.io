# Dựng hình Phối cảnh 360°

Trang `app/phoi-canh.html` chỉ hiện ảnh đã kết xuất sẵn. Ảnh làm bằng Blender Cycles (chạy qua `bpy`, không cần cài Blender).

| Tệp | Việc |
|---|---|
| `nan.py` | Nặn khối men sứ liền mạch (bo góc, chỗ nối trơn) rồi xuất lưới `kd/<MÃ>.npz` |
| `maubc.py` | Dáng 14 bồn cầu, nặn theo ảnh sản phẩm trong app: mỗi mã 1 bảng thông số |
| `dang-chot.json` | Số đo đã chồng khớp lên ảnh sản phẩm, đè lên `maubc.py`. Thêm mẫu mới: `matna.py` tách nền ảnh, ghi điểm neo vào `neo.json`, `khop.py <MÃ> <ảnh> 22` tự canh, `apkhop.py` + `chupkhop.py` + `ghepkhop.py` để so ảnh thật với khối |
| `mauchau.py` | Dáng lavabo, bồn tiểu, bồn xổm, nặn theo ảnh sản phẩm trong app |
| `napkhoi.py` | Đưa khối đã nặn vào phòng, gắn vật liệu men, inox, tem hiệu |
| `xemnan.py` | Chụp thử 1 mã trên nền xám để so với ảnh trong app |
| `mau.js` | Kích thước từng sản phẩm và khối vòi nước (dáng sứ cũ, không còn dùng để kết xuất) |
| `phong.py` | Vật liệu, hình khối; `hoavan()` là hoa văn gạch bông gió, `luoikinh()` là gạch kính |
| `dung.py` | 9 phòng (bảng `S`): màu, tủ, gương, `lam` = ô thoáng dùng mã gạch nào, `ut` = chỗ treo bồn tiểu |
| `veda.py` | Vẽ vân đá xám, đá be, đá trắng (`as/da-*.png`) cho phòng `da-xam` |
| `ket.py` | Kết xuất 1 phòng: 6 mặt, mảnh ghép từng mẫu, chỗ gắn nhãn mã |
| `ketgach.py` | Mảnh ghép 40 mẫu gạch bông gió, gạch kính ở ô thoáng của 1 phòng |
| `ketcan.py` | Ảnh cận cảnh từng sản phẩm trong phòng (hiện trước khi lùi ra cả phòng), chạy cả 9 phòng: `chay-can.sh` |
| `anhgui.py` | Ảnh xem trước cho link gửi khách `360/<phòng>-<MÃ>.html`, cắt từ ảnh cận cảnh |
| `suavach.py` | Xoá vạch xanh mảnh ở khe ngưỡng cửa trong ảnh cận cảnh lavabo, chạy sau `ketcan.py` |
| `xoay.py` | 24 góc xoay của 1 mẫu. Hàng gắn tường (LT, LV, UT, CT) chỉ quay qua lại 68 độ mỗi bên; mã gắn tường có đầu mã khác thì thêm vào `ganTuong()` trong `app/phoi-canh.js` |
| `ketnet.py`, `chaynet.sh` | Mặt trước, mặt phải và mảnh từng mẫu nét gấp đôi (`ra-net/`), thêm vệt bóng trên men. Trang mở ảnh thường trước rồi thay bằng ảnh trong `img/phoi-canh/<phòng>/hd/` |
| `dai.py`, `ghepdai.py` | Chạy sau `ketnet.py` cho phòng Đông Dương: nới mảnh lavabo treo để không còn cành hoa lơ lửng. Phòng này chụp với `DIU=.8` cho vân gạch bông in lên men nhạt bớt |
| `tem-thien-thanh.png` | Tem hiệu trên két, tách từ ảnh chụp thật, `napkhoi.py` dán ôm theo mặt cong |
| `xuatweb.py` | Đổi sang WebP, ghi `app/phoi-canh-khung.js`. Hình xoay ra 2 cỡ: 1120 để xoay, `hd/` 1600 hiện khi khách dừng lại |

## Trang Tự phối phòng tắm (`app/tu-phoi.html`)
Khách chọn 1 phòng trống rồi chọn từng món, món tự gắn vô phòng. Trang dùng chung khung nhìn với `phoi-canh.html` (`app/phoi-canh.js`, `app/phoi-canh.css`), phần các bước nằm ở `app/tu-phoi.js`.

- Phòng trống ghép từ các mảnh `KHONG-BC` (chưa có bồn cầu), `KHONG-LVB` (chưa có lavabo), `KHONG` hoặc `KHONG-UT` (chưa có bồn tiểu, treo tường bên hoặc tường sau), `KHONG-HET` (chưa có cả bồn cầu lẫn lavabo, xoá nốt bóng đổ). `ket.py` tự kết xuất hết.
- `nho-trong.webp` là ảnh chọn phòng, `xuatweb.py` tự ghép.
- Thêm phòng hay thêm mẫu theo các bước dưới đây thì trang này tự có theo.

## App bán thêm mẫu mới thì làm gì
Quy ước của cửa hàng: thiết bị trong phòng đều là hàng app đang bán. Vòi nước, gương, tủ, đèn, cây chỉ để trang trí, không gắn mã.

1. `sh scripts/phoi-canh/chuan-bi.sh` tạo chỗ làm việc `/tmp/w`.
2. Mẫu trong 360° phải giống ảnh sản phẩm trong app. Mở ảnh của mã đó trong `img/`, thêm thông số dáng vào `maubc.py` (bồn cầu) hoặc `mauchau.py` (lavabo, bồn tiểu, bồn xổm), chạy `python3 maubc.py <MÃ>` hoặc `python3 mauchau.py <MÃ>`, chụp thử bằng `xemnan.py` rồi chỉnh tới khi giống ảnh. Thêm 1 dòng kích thước vào `mau.js`. Thêm mã vào danh sách trong `xuat-khoi.js`, `ket.py` (`BC`, `LV`, `UT`) và `MAU_3D` trong `san-pham.js`. Bông gió: thêm hoa văn trong `hoavan()` (gạch có gờ, bậc: trong `luoibong()`), thêm mã vào `GACH` trong `ketgach.py` và `MAU_3D`, rồi `bash chaygach.sh` (khoảng 25 giây mỗi mẫu mỗi phòng, ảnh đã có thì bỏ qua).
3. Loại thiết bị mới (vòi, sen, gương…): dựng khối, thêm vào `dung()`, thêm chỗ gắn nhãn vào `NH` trong `ket.py`.
4. Thử nhanh: `bl/bin/python nhin.py japandi 0 560 20 /tmp/w/thu.png CK30:LD01:UT15` (góc quay tính bằng độ).
5. Phòng mới hoặc làm lại 1 phòng: `bash chay-1-phong.sh <phòng> <phơi sáng>` (khoảng 1 tiếng). Phòng mới còn phải thêm tên vào `PHONG` trong `app/phoi-canh.js`, `scripts/tao-trang.js` và `TEN` trong `anhgui.py`. Chỉ thêm mẫu cho loại đã có: chép `img/phoi-canh/<phòng>/*.webp` sang `/tmp/w/ra/<phòng>/` dạng PNG, `ket.py` bỏ qua ảnh đã có. Đổi phòng thì kết xuất lại cả phòng: `bash chay.sh` (9 phòng khoảng 3–4 giờ trên máy 4 nhân), rồi `bash chayxoay.sh <MÃ…>` (hình xoay 1600 điểm, khoảng 25 giây mỗi góc) và `bash chaynet.sh` (cận cảnh lớn và phòng nét gấp đôi).
6. `CAN=ra-can-net NET=ra-net python3 xuatweb.py ra ra-xoay3 <thư mục web>` (chỉ đổi hình xoay: `python3 xuatweb.py khongco ra-xoay3 <thư mục web>`), `python3 anhgui.py <thư mục web>` (ảnh xem trước cho link gửi khách), tăng `BAN` trong `app/sw.js`, chạy `node scripts/tao-trang.js` và `node kiem-tra/kiem-tra.js`. Ảnh đổi nội dung mà giữ tên thì đổi `ANH` trong `app/sw.js` để máy khách tải lại.

Nguồn ảnh vật liệu, cây, bầu trời: gói npm `fitout-assets` (Poly Haven) và `@pmndrs/assets`, giấy phép CC0.
