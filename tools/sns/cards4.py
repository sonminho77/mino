import os
D=os.path.dirname(os.path.abspath(__file__))+'/v4'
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
L='border-top:2px solid rgba(255,255,255,.16)'
put(1,f'''<div class="bg" style="background-image:linear-gradient(#0c1a36b3 0,#0c1a3659 34%,#0c1a3600 52%,#0c1a3600 78%,#0c1a36d9 100%),url(cover.jpg)"></div>
<div class="b" style="top:80px;{sh}"><p class="k" style="font-size:46px">12월 17일, 눈 덮인 선자령</p><h1 style="font-size:196px;line-height:1.1;margin:2px 0 0 -8px">19명 고립</h1><p style="font-size:50px;font-weight:700;margin-top:10px">그날 새로 온 눈은 1.5cm였어요</p></div>''','3D 연출 이미지 &nbsp; 1 / 5')
def ev(t,n,d): return f'<div class="row" style="padding:21px 0 22px"><p style="width:210px;font-size:46px;font-weight:800;letter-spacing:-.03em">{t}</p><p style="width:150px;font-size:54px;font-weight:900;color:#FFC978;letter-spacing:-.04em">{n}<small style="font-size:32px;margin-left:3px">명</small></p><p class="s" style="flex:1;font-size:33px;line-height:1.35">{d}</p></div>'
put(2,f'''<div class="b" style="top:84px"><p class="k">12월 17일 119 신고</p><h1 style="margin:6px 0 34px">아침부터 오후까지<br>신고가 이어졌어요</h1>{ev("06:34",2,"눈이 쌓여 하산이 어려움")}{ev("07:02",3,"백패커 일행, 구조용 사륜 오토바이로 하산")}{ev("11:25",4,"바람이 세고 길이 보이지 않음")}{ev("11:33",6,"스스로 하산")}{ev("13:29",1,"하산 중 신고")}{ev("13:45",3,"5km 떨어진 양떼목장")}<p style="{L};padding-top:26px;font-size:42px;font-weight:800">모두 무사히 돌아왔어요</p></div>''')
def bb(a,v,w,c): return f'<div style="{L};padding:36px 0 42px"><div style="display:flex;align-items:baseline"><p style="font-size:44px;font-weight:700">{a}</p><p style="margin-left:auto;font-size:92px;font-weight:900;letter-spacing:-.045em;line-height:1.05;color:{c}">{v}<small style="font-size:44px;margin-left:4px">cm</small></p></div><div style="height:40px;margin-top:20px;border-radius:6px;background:rgba(255,255,255,.07)"><i style="display:block;height:40px;width:{w}px;border-radius:6px;background:{c}"></i></div></div>'
put(3,f'''<div class="b" style="top:84px"><p class="k">대관령에 내린 눈</p><h1 style="margin:6px 0 46px">문제는<br>쌓여 있던 눈이에요</h1>{bb("12월 8~11일","37.5",928,"#FFC978")}{bb("12월 16~17일 아침","1.5",928*1.5/37.5,R)}<p style="{L};padding-top:34px;font-size:44px;font-weight:700;line-height:1.4">지난주 눈이 녹지 않은 채 남았고,<br>바람까지 불어 길이 보이지 않았어요.</p><p class="n" style="margin-top:22px">자료: 강원지방기상청, 언론 보도</p></div>''')
def wd(d,w,a,b,c): return f'<div class="row" style="padding:34px 0 36px;align-items:flex-start"><p style="width:236px;font-size:78px;font-weight:900;letter-spacing:-.045em;line-height:1.05">{d}<small style="font-size:40px;margin-left:10px;font-weight:700;letter-spacing:0">{w}</small></p><div style="flex:1"><p style="font-size:50px;font-weight:800;line-height:1.25;color:{c}">{a}</p><p class="s" style="font-size:34px;margin-top:8px;line-height:1.45">{b}</p></div></div>'
put(4,f'''<div class="b" style="top:84px"><p class="k">이번 주말 날씨</p><h1 style="margin:6px 0 44px">더 춥고,<br>눈이 또 와요</h1>{wd("19","토","아침 최저 영하 8도","전국 대부분이 영하권이에요","#9CC3FF")}{wd("20","일","전국에 비나 눈","새벽 남부와 강원에서 시작해 오후에 전국으로 넓어져요. 강원 산지는 쌓인 눈 위에 젖은 눈이 더 올 수 있어요",R)}{wd("21","월","동쪽은 오전까지","강원 영동과 경상권을 중심으로 이어질 수 있어요","#FFF7EA")}<p class="n" style="{L};padding-top:22px">12월 17일 기상청 예보 기준. 출발 전에 다시 확인하세요.</p></div>''')
ck=lambda a:f'<div style="display:flex;align-items:center;padding:15px 0"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#FFC978" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" style="margin-right:24px;flex:none"><rect x="2.500" y="2.500" width="19" height="19" rx="4"/><path d="m7.500 12.300 3.200 3.200 6-6.500"/></svg><p style="font-size:46px;font-weight:700;line-height:1.25">{a}</p></div>'
put(5,f'''<div class="bg" style="background-image:linear-gradient(#0D1536 0,#0D1536f2 50%,#0D153600 74%,#0D153600 84%,#0D1536d9 100%),url(wide.jpg);background-position:50% 100%"></div>
<div class="b" style="top:80px"><p class="k">눈꽃 보러 간다면</p><h1 style="margin:4px 0 20px;font-size:100px">출발 전 5가지</h1>{ck("기상특보와 탐방로 통제 확인")}{ck("해 지기 전에 내려올 시간 정하기")}{ck("아이젠, 스패츠, 보조배터리")}{ck("국가지점번호판 보이면 찍어 두기")}{ck("길이 안 보이면 멈추고 119")}</div>''')
