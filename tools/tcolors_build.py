"""tools/tent_colors.json → index.html 의 window.SIM_TCOLORS 한 줄로 넣는다.
항목: [키, 이름, 원단색(#hex, 없으면 빌더가 키로 처리), 한정판(1)] — 첫 항목은 3D 모델이 기본으로 보여 주는 색."""
import json,re,sys
p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
d=json.load(open('tools/tent_colors.json'))['colors']
s=open(p).read()
line='window.SIM_TCOLORS='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n'
s2,n=re.subn(r'window\.SIM_TCOLORS=\{.*?\};\n',lambda m:line,s,count=1)
assert n==1
open(p,'w').write(s2); print('entries',len(d))
