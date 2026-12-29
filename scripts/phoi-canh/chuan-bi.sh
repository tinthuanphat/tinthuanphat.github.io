#!/bin/sh
# Tạo chỗ làm việc /tmp/w (cần: node, uv, playwright). Chạy 1 lần: sh scripts/phoi-canh/chuan-bi.sh
set -e
N=$(cd "$(dirname "$0")" && pwd); WEB=$(cd "$N/../.." && pwd)
mkdir -p /tmp/w/xp /tmp/w/as/tex /tmp/w/npmt /tmp/w/log /tmp/w/ra /tmp/w/ra-xoay; cd /tmp/w
cp "$N"/*.py .; cp "$N/chay-phong.sh" chay.sh; cp "$N/chay-xoay.sh" chayxoay.sh; cp "$N/chay-gach.sh" chaygach.sh; cp "$N/chay-can.sh" chaycan.sh; cp "$N/chaynet.sh" chaynet.sh; cp "$N/tem-thien-thanh.png" logo-tt.png; cp "$N/may-chu.js" serve.js; sed -i "s#/home/user/tinthuanphat.github.io#$WEB#" serve.js
cp "$N/mau.js" xp/mau2.js; cp "$N/xuat-khoi.js" xp/xuat.js; cp "$N/xuat-khoi.html" xp/xuat.html; cp "$N"/anh/*.png as/
uv venv -q --python 3.13 bl; VIRTUAL_ENV=/tmp/w/bl uv pip install -q bpy==5.2.6 shapely numpy
cd npmt; cp "$N/doi-anh.mjs" conv.mjs; npm init -y >/dev/null; npm i --silent three@0.188 esbuild @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
for g in fitout-assets@1.2.0 @pmndrs/assets@1.7.0; do npm pack --silent $g; done; for t in *.tgz; do mkdir -p "x_${t%.tgz}"; tar xzf $t -C "x_${t%.tgz}"; done
(cd /tmp/w && python3 veda.py)  # cần numpy, opencv-python
node conv.mjs
echo 'export * from "three"; export {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";' > t.js; npx esbuild t.js --bundle --format=esm --minify --outfile=/tmp/w/xp/three.js
cd ..; NODE_PATH=$(npm root -g) node xp/xuat.js; mkdir -p kd; python3 maubc.py; python3 mauchau.py  # nặn khối: cần numpy, scipy, scikit-image
echo "Xong, làm tiếp theo README."
