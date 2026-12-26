#!/bin/bash
# preview.sh 01  -> contact sheets in $OUT
O=${OUT:-/tmp/claude-1000/s/884795884147/scratchpad}; cd "$(dirname "$0")/../PDF"
rm -f $O/pv_*; for f in $1*/*.pdf $1*.pdf; do [ -f "$f" ] || continue; b=$(basename "$f"); pdftoppm -r ${R:-40} -png "$f" "$O/pv_${b%% *}" 2>/dev/null; done
python3 - "$O" <<'E'
import sys,glob,re
from PIL import Image
O=sys.argv[1]; ks=sorted({re.match(r'.*/pv_(.+)-\d+\.png',f)[1] for f in glob.glob(O+'/pv_*.png')})
ims=[]
for k in ks: ims+= [Image.open(f) for f in sorted(glob.glob(f'{O}/pv_{k}-*.png'))]
w,h=ims[0].size; c=12; r=-(-len(ims)//c); s=Image.new('RGB',(c*(w+4),r*(h+4)),'#777')
for i,m in enumerate(ims): s.paste(m,(i%c*(w+4),i//c*(h+4)))
s.save(O+'/contact.png'); print(len(ims),'pages',s.size)
E
