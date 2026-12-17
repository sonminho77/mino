import os
D=os.path.dirname(os.path.abspath(__file__))+'/v2'
W='../node_modules/pretendard/dist/web/static/woff2/Pretendard-'
FF=''.join(f'@font-face{{font-family:P;font-weight:{w};src:url({W}{n}.woff2)}}' for w,n in((400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold'),(800,'ExtraBold'),(900,'Black')))
CSS=FF+'''*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:P;background:#0D1536;color:#FFF7EA;word-break:keep-all;letter-spacing:-.025em;line-height:1.4}
.bg{position:absolute;inset:0;background-size:cover;background-position:50% 50%}.b{position:absolute;left:76px;right:76px}
h1{font-weight:900;font-size:96px;line-height:1.16;letter-spacing:-.045em}.k{color:#FFC978;font-weight:700;font-size:40px}.s{font-size:38px;font-weight:500;color:#C9D1EE}.n{font-size:30px;line-height:1.5;color:#A9B4DA;font-weight:500}
.f{position:absolute;left:76px;right:76px;bottom:58px;display:flex;align-items:center;gap:12px;font-weight:800;font-size:32px}.f svg{display:block}.f span{margin-left:auto;font-weight:600;font-size:30px;opacity:.85}
.row{display:flex;align-items:center;border-top:2px solid rgba(255,255,255,.16)}'''
logo=open('/home/claude/mino/assets/icon/logo.svg').read().replace('<svg ','<svg width="46" height="46" ').replace('#16261D','#FFF7EA')
N=7
def put(n,b,r=None):
    open(f'{D}/{n}.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style><body>{b}<div class="f">{logo}캠핑놀이터<span>{r or f"{n} / {N}"}</span></div>')
sh='text-shadow:0 2px 24px rgba(8,14,44,.55)'
put(1,f'''<div class="bg" style="background-image:linear-gradient(#0a123a66 0,#0a123a00 38%,#0a123a00 80%,#0a123abf 100%),url(cover.jpg)"></div>
<div class="b" style="top:70px;{sh}"><p class="k" style="font-size:46px">서울 근교 캠핑장, 평일 데크</p><h1 style="font-size:220px;line-height:1.08;margin:0 0 0 -8px">1박 만 원</h1><p style="font-size:50px;font-weight:700;margin-top:8px">22일(화) 아침 9시 오픈</p></div>''','3D 연출 이미지 &nbsp; 1 / 7')
def price(a,o,p): return f'<div class="row" style="padding:30px 0 28px"><p style="font-size:44px;font-weight:700;flex:1">{a}</p><p style="text-align:right"><span style="font-size:36px;color:#8F9BC8;text-decoration:line-through;margin-right:22px;font-weight:500">{o}</span><b style="font-size:84px;font-weight:900;letter-spacing:-.045em;line-height:1.1;color:#FFC978">{p}<small style="font-size:44px;margin-left:4px">원</small></b></p></div>'
put(2,f'''<div class="bg" style="bottom:auto;height:640px;background-image:linear-gradient(#0D153600 55%,#0D1536 100%),url(close.jpg);background-position:50% 62%"></div>
<div class="b" style="top:578px"><p class="k">경기 의왕 왕송호수캠핑장</p><h1 style="margin:6px 0 26px">월~목은 반값이에요</h1>{price('데크','20,000','10,000')}{price('카라반 · 글램핑','70,000','35,000')}
<p class="n" style="border-top:2px solid rgba(255,255,255,.16);padding-top:22px">1박, 4명 기준. 2027년 2월 28일까지.<br>금~일요일, 공휴일과 그 전날 입실은 할인되지 않아요.</p></div>''')
def step(t,a,b,hot=0): return f'<div class="row" style="align-items:flex-start;padding:34px 0 36px"><p style="width:236px;font-size:58px;font-weight:900;letter-spacing:-.04em;line-height:1.15;color:{"#FFC978" if hot else "#FFF7EA"}">{t}</p><div style="flex:1"><p style="font-size:{50 if hot else 44}px;font-weight:800;line-height:1.28;{"color:#FFC978" if hot else ""}">{a}</p><p class="s" style="font-size:34px;margin-top:8px">{b}</p></div></div>'
put(3,f'''<div class="b" style="top:92px"><p class="k">1월 남은 자리 선착순</p><h1 style="margin:6px 0 48px">22일 아침,<br>이렇게 잡으세요</h1>
{step('전날','회원가입, 로그인 확인','네이버에서 "왕송호수캠핑장"을 검색해<br>의왕도시공사 홈페이지로 들어가세요')}{step('08:50','"예약하기" 메뉴 열어 두기','원하는 날짜를 두 개쯤 정해 두세요')}{step('09:00','예약 시작','접속이 몰리면 느려질 수 있어요',1)}{step('직후','"예약확인/취소"에서 확인','완료 문자가 오지 않으니 직접 보세요')}</div>''')
I=lambda s:f'<svg width="104" height="104" viewBox="0 0 48 48" fill="none" stroke="#FFC978" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none;margin-right:40px">{s}</svg>'
no='<circle cx="37" cy="37" r="11" fill="#0D1536" stroke="none"/><circle cx="37" cy="37" r="8.500" fill="#FF7F62" stroke="none"/><path d="M33.800 33.800l6.400 6.400M40.200 33.800l-6.400 6.400" stroke="#0D1536" stroke-width="2.600"/>'
ic=[I('<rect x="8" y="12" width="26" height="26" rx="4"/><path d="M14 12V7h14v5M12 38v4M21 18c5 5 6 7 6 10a6 6 0 0 1-12 0c0-4 4-5 6-10Z"/>'+no),I('<path d="M21 5c7 7 10 11 10 16a10 10 0 0 1-20 0c0-5 3-7 5-10 1 3 2 4 4 4 2-4 2-7 1-10ZM6 36h28M9 43h22"/>'+no),I('<path d="M17 6v9M31 6v9M12 15h24v7a12 12 0 0 1-24 0ZM24 34v9"/>'),I('<g fill="#FFC978" stroke="none"><ellipse cx="21" cy="30" rx="10" ry="8.500"/><circle cx="7" cy="20" r="4.200"/><circle cx="15.500" cy="11" r="4.500"/><circle cx="27" cy="11" r="4.500"/><circle cx="35" cy="20" r="4.200"/></g>'+no)]
rule=lambda i,a,b:f'<div class="row" style="padding:33px 0">{ic[i]}<div><p style="font-size:52px;font-weight:800;line-height:1.25">{a}</p><p class="s" style="font-size:34px;margin-top:4px">{b}</p></div></div>'
put(4,f'''<div class="b" style="top:92px"><p class="k">가기 전에 꼭 확인</p><h1 style="margin:6px 0 48px">난로는<br>두고 가세요</h1>
{rule(0,'등유난로, 기름 팬히터 금지','동계용 침낭과 전기요를 챙기세요')}{rule(1,'장작 금지','숯은 지정된 곳에서만 쓸 수 있어요')}{rule(2,'전기는 600W까지','뭘 쓸 수 있는지 다음 장에 정리했어요')}{rule(3,'반려동물 동반 불가','시각장애인 보조견은 함께 갈 수 있어요')}</div>''')
X=lambda w:w/2000*928
def bar(a,lo,hi,ok):
    c='#FFC978' if ok else '#FF7F62'
    return f'<div style="margin-bottom:34px"><div style="display:flex;align-items:baseline"><p style="font-size:46px;font-weight:800">{a}</p><p style="margin-left:auto;font-size:40px;font-weight:700;color:{c}">{lo:,}~{hi:,}W</p></div><div style="position:relative;height:40px;margin-top:12px;background:rgba(255,255,255,.07);border-radius:6px"><i style="position:absolute;left:0;top:0;height:40px;width:{X(hi):.0f}px;background:{c};opacity:.45;border-radius:6px"></i><i style="position:absolute;left:0;top:0;height:40px;width:{X(lo):.0f}px;background:{c};border-radius:6px"></i></div></div>'
put(5,f'''<div class="b" style="top:92px"><p class="k">데크 전기 600W</p><h1 style="margin:6px 0 0">전기요는 되고<br>전기포트는 안 돼요</h1></div>
<div class="b" style="top:430px"><p style="position:absolute;left:{X(600)+18:.0f}px;top:-8px;font-size:34px;font-weight:800">600W</p><div style="padding-top:60px">{bar('2인용 전기요',120,180,1)}{bar('미니 전기히터',300,400,1)}{bar('전기포트',800,1000,0)}{bar('헤어드라이어',1000,2000,0)}</div><div style="position:absolute;left:{X(600):.0f}px;top:0;height:640px;border-left:4px dashed #FFF7EA"></div></div>
<div class="b" style="top:1106px"><p class="n" style="font-size:32px">여러 개를 같이 쓰면 합쳐서 계산하세요.<br>저전력 제품도 있으니 뒷면의 소비전력을 확인하세요.</p></div>''')
t=lambda k,a,b,c,z:f'<div class="row" style="padding:20px 0"><div style="width:372px;height:248px;border-radius:16px;margin-right:38px;flex:none;background:url({k}.jpg) 50% 60%/118%"></div><div><p class="s" style="font-size:32px">{a}</p><p style="font-size:44px;font-weight:700;line-height:1.2">{b}</p><p style="font-size:54px;font-weight:900;letter-spacing:-.04em;line-height:1.2;margin-top:12px;color:{z}">{c}</p></div></div>'
put(6,f'''<div class="b" style="top:66px"><p class="k">왕송호수 데크는 4×4m</p><h1 style="margin:2px 0 24px;font-size:88px">내 텐트, 올라갈까요?</h1>{t('top135','헬리녹스','알파인돔 1.5P','여유 있어요','#FFC978')}{t('top113','힐레베르그','알락3','딱 맞아요','#FFC978')}{t('top180','노르디스크','아스가르드 12.6','본체만 올라가요','#FF9A80')}<p class="n" style="border-top:2px solid rgba(255,255,255,.16);padding-top:16px;font-size:28px">가이라인까지 친 크기(추정)로 비교했어요.</p></div>''')
put(7,f'''<div class="bg" style="background-image:linear-gradient(#0a123a66 0,#0a123a00 38%,#0a123a00 72%,#0a123ad9 100%),url(back.jpg)"></div>
<div class="b" style="top:84px;{sh}"><p class="k" style="font-size:44px">저장하고 알람 맞춰 두세요</p><h1 style="font-size:132px;line-height:1.1;margin-top:8px">12월 22일 화<br>오전 9시</h1></div>
<div class="b" style="bottom:128px;{sh}"><p style="font-size:42px;font-weight:800">다음 예약일도 놓치지 않게, @camp_noliter</p></div>''')
