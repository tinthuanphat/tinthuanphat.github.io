# chayxoay3.sh MÃ…: hình xoay 1600 điểm
cd /tmp/w; for m in "$@"; do mkdir -p ra-xoay3/$m; for i in 1 2 3; do [ $(ls ra-xoay3/$m/*.jpg 2>/dev/null|wc -l) -ge 24 ] && break; bl/bin/python xoay.py $m ra-xoay3/$m/%02d.jpg 24 1600 10 </dev/null >> log/x3-$m.log 2>&1; done; done
