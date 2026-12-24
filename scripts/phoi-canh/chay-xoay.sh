cd /tmp/w
while pgrep -f "^bl/bin/python ket.py" >/dev/null || pgrep -f chay.sh >/dev/null; do sleep 5; done
printf "%s\n" CK30 LD01 UT15 UT14 UT01 CK32 CK66 CK67 CK69 CK79 CK99 CKA300 BK990 CD48 CD44 CD70 CD07G CE01 CT04 LD02 LD03 LD05 LB01 LT03 LT04 LT04-CD LT04-CT LV02 | xargs -P 4 -I{} sh -c 'mkdir -p ra-xoay/{}; [ -e ra-xoay/{}/23.jpg ] || bl/bin/python xoay.py {} "ra-xoay/{}/%02d.jpg" 24 640 20 > log/x-{}.log 2>&1'
