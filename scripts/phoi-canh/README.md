# Dựng hình Phối cảnh 360°

Trang `app/phoi-canh.html` chỉ hiện ảnh đã kết xuất sẵn. Ảnh làm bằng Blender Cycles (chạy qua `bpy`, không cần cài Blender).

| Tệp | Việc |
|---|---|
| `mau.js` | Khối 3D từng sản phẩm theo kích thước thật: `BON_CAU`, `LAVABO`, `BON_TIEU` |
| `phong.py` | Vật liệu, hình khối; `hoavan()` là hoa văn gạch bông gió, `luoikinh()` là gạch kính |
| `dung.py` | 8 phòng (bảng `S`): màu, tủ, gương, `lam` = ô thoáng dùng mã gạch nào, `ut` = chỗ treo bồn tiểu |
| `ket.py` | Kết xuất 1 phòng: 6 mặt, mảnh ghép từng mẫu, chỗ gắn nhãn mã |
| `xoay.py` | 24 góc xoay của 1 mẫu |
| `xuatweb.py` | Đổi sang WebP, ghi `app/phoi-canh-khung.js` |

## App bán thêm mẫu mới thì làm gì
Quy ước của cửa hàng: thiết bị trong phòng đều là hàng app đang bán. Vòi nước, gương, tủ, đèn, cây chỉ để trang trí, không gắn mã.

1. `sh scripts/phoi-canh/chuan-bi.sh` tạo chỗ làm việc `/tmp/w`.
2. Thêm 1 dòng dáng khối vào `mau.js`. Thêm mã vào danh sách trong `xuat-khoi.js`, `ket.py` (`BC`, `LV`, `UT`) và `MAU_3D` trong `san-pham.js`. Bông gió: thêm hoa văn trong `hoavan()` rồi đổi mã ở `lam` của phòng.
3. Loại thiết bị mới (vòi, sen, gương…): dựng khối, thêm vào `dung()`, thêm chỗ gắn nhãn vào `NH` trong `ket.py`.
4. Thử nhanh: `bl/bin/python nhin.py japandi 0 560 20 /tmp/w/thu.png CK30:LD01:UT15` (góc quay tính bằng độ).
5. Chỉ thêm mẫu cho loại đã có: chép `img/phoi-canh/<phòng>/*.webp` sang `/tmp/w/ra/<phòng>/` dạng PNG, `ket.py` bỏ qua ảnh đã có. Đổi phòng thì kết xuất lại cả phòng: `bash chay.sh` (8 phòng khoảng 3–4 giờ trên máy 4 nhân), rồi `bash chayxoay.sh`.
6. `python3 xuatweb.py ra ra-xoay <thư mục web>`, tăng `BAN` trong `app/sw.js`, chạy `node scripts/tao-trang.js` và `node kiem-tra/kiem-tra.js`. Ảnh đổi nội dung mà giữ tên thì đổi `ANH` trong `app/sw.js` để máy khách tải lại.

Nguồn ảnh vật liệu, cây, bầu trời: gói npm `fitout-assets` (Poly Haven) và `@pmndrs/assets`, giấy phép CC0.
