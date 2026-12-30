# apkhop.py: đọc khop/<MÃ>.json rồi ghi khối mịn (LUOI thật)
import sys,json; sys.path.insert(0,'/tmp/w')
from maubc import *
for m in sys.argv[1:]:
    s=dict(S[m]); s.update(json.load(open('/tmp/w/khop/%s.json'%m))['s']); luu(m,*boncau(s))
