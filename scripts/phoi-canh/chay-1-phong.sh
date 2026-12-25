[ -n "$1" ] && mkdir /tmp/w/log/khoa-$1 2>/dev/null || exit 0
# kết xuất trọn 1 phòng: chaymoi.sh <phòng> <phơi sáng>. Blender thỉnh thoảng tự thoát nên chạy lại tới khi đủ.
cd /tmp/w; for f in ket ketcan2 ketgach; do for lan in 1 2 3 4 5 6 7 8 9 10 11 12; do bl/bin/python $f.py $1 $2 </dev/null >> log/moi-$1-$f.log 2>&1 && break; echo "$1 $f thoát lần $lan" >> log/moi-loi.log; done; done; touch log/moi-$1.xong
