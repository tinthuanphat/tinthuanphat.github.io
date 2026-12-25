cd /tmp/w
printf "%s\n" "da-xam .55" "toi-gian .45" "dong-duong .45" "japandi .45" "sang-trong .42" "thien-nhien .62" "bac-au .45" "resort .45" "cong-nghiep .55" | xargs -P 2 -L1 sh -c 'bl/bin/python ketgach.py $0 $1 > log/gach-$0.log 2>&1'
