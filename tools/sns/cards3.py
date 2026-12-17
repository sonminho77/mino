import os
D=os.path.dirname(os.path.abspath(__file__))+'/v3'
W='../node_modules/pretendard/dist/web/static/woff2/Pretendard-'
FF=''.join(f'@font-face{{font-family:P;font-weight:{w};src:url({W}{n}.woff2)}}' for w,n in((400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold'),(800,'ExtraBold'),(900,'Black')))
CSS=FF+'''*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:P;background:#0D1536;color:#FFF7EA;word-break:keep-all;letter-spacing:-.025em;line-height:1.4}
.bg{position:absolute;inset:0;background-size:cover;background-position:50% 50%}.b{position:absolute;left:76px;right:76px}
h1{font-weight:900;font-size:96px;line-height:1.16;letter-spacing:-.045em}.k{color:#FFC978;font-weight:700;font-size:40px}.s{font-size:38px;font-weight:500;color:#C9D1EE}.n{font-size:30px;line-height:1.5;color:#A9B4DA;font-weight:500}
.f{position:absolute;left:76px;right:76px;bottom:58px;display:flex;align-items:center;gap:12px;font-weight:800;font-size:32px}.f svg{display:block}.f span{margin-left:auto;font-weight:600;font-size:30px;opacity:.85}
.row{display:flex;align-items:center;border-top:2px solid rgba(255,255,255,.16)}'''
logo=open('/home/claude/mino/assets/icon/logo.svg').read().replace('<svg ','<svg width="46" height="46" ').replace('#16261D','#FFF7EA')
N=5
def put(n,b,r=None):
    open(f'{D}/{n}.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style><body>{b}<div class="f">{logo}캠핑놀이터<span>{r or f"{n} / {N}"}</span></div>')
sh='text-shadow:0 2px 24px rgba(8,14,44,.55)'

R='#FF8A66'
put(1,f'''<div class="bg" style="background-image:linear-gradient(#050b2a66 0,#050b2a00 45%,#050b2a00 80%,#050b2abf 100%),url(cover.jpg)"></div>
<div class="b" style="top:84px;{sh}"><p class="k" style="font-size:48px">텐트 안에서 장작 화로를 켜면</p><h1 style="font-size:300px;line-height:1.04;margin:0 0 0 -12px">45초</h1><p style="font-size:50px;font-weight:700;margin-top:6px;line-height:1.35">일산화탄소가 측정 한계까지<br>차는 데 걸린 시간이에요</p></div>''','3D 연출 이미지 &nbsp; 1 / 5')
def tb(a,v,u,w): return f'<div style="padding:34px 0 38px;border-top:2px solid rgba(255,255,255,.16)"><div style="display:flex;align-items:baseline"><p style="font-size:44px;font-weight:700">{a}</p><p style="margin-left:auto;font-size:76px;font-weight:900;letter-spacing:-.045em;line-height:1.05;color:{R}">{v}<small style="font-size:42px;margin-left:4px">{u}</small></p></div><div style="height:26px;margin-top:20px;border-radius:5px;background:rgba(255,255,255,.07)"><i style="display:block;height:26px;width:{w}px;border-radius:5px;background:{R}"></i></div></div>'
put(2,f'''<div class="b" style="top:92px"><p class="k">일산화탄소 500ppm까지 걸린 시간</p><h1 style="margin:6px 0 52px">전실에 둬도<br>안전하지 않아요</h1>{tb("돔 텐트 안","45","초",928*45//510)}{tb("거실형 텐트 전실","90","초",928*90//510)}{tb("거실형 텐트의 이너텐트","8분 30","초",928)}
<p class="n" style="border-top:2px solid rgba(255,255,255,.16);padding-top:24px">장작·조개탄 화로 실험. 거실형은 화로를 전실에 뒀어요.<br>500ppm은 실험 장비의 측정 최대치예요.<br>자료: 국립소방연구원, 2024년 1월</p></div>''')
put(3,f'''<div class="bg" style="top:0;bottom:auto;height:840px;background-image:linear-gradient(#0D153600 72%,#0D1536 100%),url(cover.jpg);background-position:50% 92%"></div>
<svg style="position:absolute;inset:0" width="1080" height="1350" fill="none"><circle cx="528" cy="279" r="34" fill="#FFC978" opacity=".3"/><circle cx="528" cy="279" r="15" fill="#FFC978"/><path d="M528 279V150H620" stroke="#FFC978" stroke-width="5"/></svg>
<p style="position:absolute;left:640px;top:112px;font-size:52px;font-weight:800;color:#FFC978;{sh}">경보기는 여기</p>
<div class="b" style="top:800px"><h1>경보기는<br>천장 쪽에 다세요</h1><p class="s" style="margin-top:26px;font-size:40px;line-height:1.5">실험에서 텐트 위쪽 경보기가 가장 먼저 울렸어요.<br>가스·등유 난방기를 쓸 때도 자주 환기하세요.</p></div>''')
def sg(v,t,a,c): return f'<div class="row" style="padding:40px 0"><div style="width:400px"><p style="font-size:84px;font-weight:900;letter-spacing:-.045em;line-height:1.05;color:{c}">{v}<small style="font-size:38px;margin-left:6px">ppm</small></p><p class="s" style="font-size:36px;margin-top:8px">{t}</p></div><p style="flex:1;font-size:50px;font-weight:800;line-height:1.28">{a}</p></div>'
put(4,f'''<div class="b" style="top:92px"><p class="k">몸이 보내는 신호</p><h1 style="margin:6px 0 52px">머리가 아프면<br>바로 밖으로 나가세요</h1>{sg("400","1~2시간 노출","두통이 생겨요","#FFC978")}{sg("1,600","2시간 노출","목숨을 잃을 수 있어요",R)}
<div style="border-top:2px solid rgba(255,255,255,.16);padding-top:40px"><p style="font-size:50px;font-weight:800;line-height:1.35">일행을 깨워 함께 나온 뒤<br>119에 신고하세요</p><p class="s" style="margin-top:14px;font-size:36px;line-height:1.5">냄새도 색도 없어서 스스로 알아채기 어려워요.</p></div></div>''')
ck=lambda a:f'<div style="display:flex;align-items:center;padding:17px 0"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#FFC978" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" style="margin-right:26px;flex:none"><rect x="2.500" y="2.500" width="19" height="19" rx="4"/><path d="m7.500 12.300 3.200 3.200 6-6.500"/></svg><p style="font-size:48px;font-weight:700;line-height:1.25">{a}</p></div>'
put(5,f'''<div class="bg" style="background-image:linear-gradient(#0a1236 0,#0a1236e6 45%,#0a123600 66%,#0a123600 84%,#0a1236cc 100%),url(far.jpg);background-position:50% 100%"></div>
<div class="b" style="top:84px"><p class="k">저장해 두고 캠핑 때 꺼내 보세요</p><h1 style="margin:4px 0 22px;font-size:104px">자기 전 1분</h1>{ck("화로와 숯은 텐트 밖에")}{ck("경보기 켜서 천장 쪽에")}{ck("환기구 열어 두기")}{ck("불씨와 전원 끄기")}{ck("사이트 번호 외워 두기")}</div>''')
