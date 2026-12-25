cd /tmp/w
printf "%s\n" "da-xam .55" "bac-au .45" "toi-gian .45" "resort .45" "dong-duong .45" "japandi .45" "sang-trong .42" "thien-nhien .62" "cong-nghiep .55" | xargs -P 4 -L1 sh -c 'bl/bin/python ket.py $0 $1 > log/$0.log 2>&1'
