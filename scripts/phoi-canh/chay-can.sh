# Chụp cận cảnh cả 8 phòng. Blender thỉnh thoảng tự thoát giữa chừng nên chạy lại tới khi đủ (ảnh đã có thì bỏ qua).
cd /tmp/w
for v in "da-xam .55" "japandi .45" "toi-gian .45" "sang-trong .42" "resort .45" "bac-au .45" "dong-duong .45" "thien-nhien .62" "cong-nghiep .55"; do set -- $v
  for lan in 1 2 3 4 5 6 7 8 9 10 11 12; do bl/bin/python ketcan.py $1 $2 $DS </dev/null >> log/can-$1.log 2>&1 && break; echo "$1 thoát lần $lan" >> log/can-loi.log; done
done
