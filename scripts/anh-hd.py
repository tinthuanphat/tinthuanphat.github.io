"""Tạo img/hd/<id>.jpg: bản nét nhất của ảnh sản phẩm, dùng cho nút "Gửi hình" qua Zalo trong app.
Chạy:  python3 scripts/anh-hd.py        (cần Pillow; chạy lại sau khi thêm mẫu mới vào san-pham.js)
Tải ảnh gốc trên Google Drive, chỉ giữ ảnh rộng hơn bản trong img/ từ 10%, rồi ghi danh sách ANH_HD vào san-pham.js."""
import io, json, os, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageCms, ImageOps

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SP = os.path.join(GOC, "san-pham.js")


def tao(ma):
    dich = os.path.join(GOC, "img/hd", ma + ".jpg")
    if os.path.exists(dich):
        return ma
    with Image.open(os.path.join(GOC, "img", ma + ".jpg")) as cu:
        rong = cu.width
    with urllib.request.urlopen("https://lh3.googleusercontent.com/d/" + ma + "=s0", timeout=90) as r:
        anh = Image.open(io.BytesIO(r.read()))
    if anh.width < rong * 1.1:
        return None
    icc = anh.info.get("icc_profile")
    anh = ImageOps.exif_transpose(anh).convert("RGB")
    if icc:
        anh = ImageCms.profileToProfile(anh, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"))
    if max(anh.size) > 2048:
        anh.thumbnail((2048, 2048), Image.LANCZOS)
    anh.save(dich, quality=93, subsampling=0, optimize=True, progressive=True)
    return ma


chu = open(SP, encoding="utf8").read()
os.makedirs(os.path.join(GOC, "img/hd"), exist_ok=True)
ds = sorted(set(re.findall(r'\["(1[\w-]{32})"', chu)))
with ThreadPoolExecutor(6) as p:
    co = [m for m in p.map(tao, ds) if m]
dong = "var ANH_HD = " + json.dumps(co) + ";   // ảnh có bản nét trong img/hd, tự ghi bởi scripts/anh-hd.py"
if "var ANH_HD" in chu:
    chu = re.sub(r"var ANH_HD = .*", lambda _: dong, chu)
else:
    chu = chu.rstrip("\n") + "\n\n" + dong + "\n"
open(SP, "w", encoding="utf8").write(chu)
print(len(co), "/", len(ds), "ảnh có bản nét")
