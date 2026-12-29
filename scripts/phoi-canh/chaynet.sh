# chaynet.sh: sau khi xong hình xoay thì chụp từng phòng: cận cảnh 1800x1440 rồi mặt phòng + mảnh nét gấp đôi. Ảnh đã có thì bỏ qua.
cd /tmp/w; while pgrep -f chayxoay.sh >/dev/null; do sleep 5; done
for v in "da-xam .55" "toi-gian .45" "sang-trong .42" "thien-nhien .62" "bac-au .45" "dong-duong .45" "japandi .45" "cong-nghiep .55" "resort .45"; do set -- $v; export DIU=0; [ $1 = dong-duong ] && export DIU=.8
  for lan in $(seq 12); do CAN=/tmp/w/ra-can-net CO=1800,1440,12 bl/bin/python ketcan.py $1 $2 </dev/null >> log/cn-$1.log 2>&1 && break; done
  for lan in $(seq 12); do bl/bin/python ketnet.py $1 $2 </dev/null >> log/net-$1.log 2>&1 && break; done
done
