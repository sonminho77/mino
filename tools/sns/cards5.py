import os
D=os.path.dirname(os.path.abspath(__file__))+'/v5'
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

put(1,f'''<div class="bg" style="background-image:linear-gradient(#050b2a59 0,#050b2a00 45%,#050b2a00 80%,#050b2abf 100%),url(cover.jpg)"></div>
<div class="b" style="top:78px;{sh}"><p class="k" style="font-size:46px">헬스포츠 바랑에르 돔 4-6</p><p style="font-size:60px;font-weight:700;color:#AEB9E2;text-decoration:line-through;text-decoration-thickness:5px;margin-top:10px;letter-spacing:-.03em">1,950,000원</p><h1 style="font-size:186px;line-height:1.1;margin:-4px 0 0 -8px">801,000<small style="font-size:104px;margin-left:8px">원</small></h1><p style="font-size:48px;font-weight:700;margin-top:6px">오캠프 핫딜, 59% 할인</p></div>''','3D 연출 이미지 &nbsp; 1 / 5')
def sp(a,b): return f'<div style="width:50%;padding:30px 0 28px;{L}"><p class="s" style="font-size:34px">{a}</p><p style="font-size:56px;font-weight:900;letter-spacing:-.04em;line-height:1.2;margin-top:4px">{b}</p></div>'
put(2,f'''<div class="bg" style="bottom:auto;height:640px;background-image:linear-gradient(#0D153600 72%,#0D1536 100%),url(close.jpg);background-position:50% 40%"></div>
<div class="b" style="top:596px"><p class="k">노르웨이 브랜드의 사계절 돔텐트</p><h1 style="margin:6px 0 30px;font-size:88px">난로 연통구가 있어요</h1><div style="display:flex;flex-wrap:wrap">{sp("바닥 크기","3.45 × 3.7m")}{sp("높이","1.7m")}{sp("무게","6.8kg")}{sp("폴","알루미늄 4개")}</div><p class="n" style="{L};padding-top:20px;font-size:28px">제원: Aventure Nordique 상품 페이지</p></div>''')
def ch(n,a,b): return f'<div class="row" style="padding:32px 0 34px;align-items:flex-start"><p style="width:92px;font-size:64px;font-weight:900;color:#FFC978;line-height:1.05;letter-spacing:-.04em">{n}</p><div style="flex:1"><p style="font-size:50px;font-weight:800;line-height:1.25">{a}</p><p class="s" style="font-size:35px;margin-top:8px;line-height:1.45">{b}</p></div></div>'
put(3,f'''<div class="b" style="top:84px"><p class="k">사기 전에 확인하세요</p><h1 style="margin:6px 0 44px">이너텐트는<br>따로 사야 해요</h1>{ch(1,"제조사 구성은 바깥 텐트와 폴이에요","이너텐트는 다른 매장 정가가 47만 원이에요")}{ch(2,"재고를 먼저 물어보세요","목록에 재입고 예정으로 적혀 있어요")}{ch(3,"가격이 자주 바뀌어요","행사 종료일이 따로 적혀 있지 않아요")}{ch(4,"4×4m 데크에는 빠듯해요","본체는 올라가지만 가이라인은 데크 밖에 걸어요")}</div>''')
def dl(a,n,o,p,w): return f'<div style="{L};padding:27px 0 25px"><p class="s" style="font-size:32px">{a}</p><div style="display:flex;align-items:baseline;margin-top:2px"><p style="font-size:42px;font-weight:800;flex:1;line-height:1.3">{n}</p><p style="font-size:60px;font-weight:900;letter-spacing:-.045em;color:#FFC978;line-height:1.1">{p}<small style="font-size:34px;margin-left:3px">원</small></p></div><p style="text-align:right;font-size:32px;font-weight:600;color:#8F9BC8">{o} <b style="color:{R};margin-left:10px">{w}</b></p></div>'
put(4,f'''<div class="b" style="top:76px"><p class="k">같이 볼 세일</p><h1 style="margin:4px 0 32px">오늘 이것도 싸요</h1>{dl("콜맨 공식몰","웨더마스터 스퀘어 타프 L","정가 803,000원","199,000","75%")}{dl("콜맨 공식몰","터프 스크린 2룸 LDX+","정가 1,130,000원","460,000","59%")}{dl("코오롱몰, 12월 20일까지","루메나 랜턴 M4","","68,820","30%")}{dl("코오롱몰, 12월 20일까지","콜맨 패밀리 침낭 C10","","124,000","20%")}<p class="n" style="{L};padding-top:20px;font-size:28px">12월 18일에 확인한 가격이에요. 재고와 가격은 바뀔 수 있어요.</p></div>''')
put(5,f'''<div class="bg" style="background-image:linear-gradient(#050b2a59 0,#050b2a00 45%,#050b2a00 70%,#050b2ad9 100%),url(cover.jpg);background-position:50% 100%"></div>
<div class="b" style="top:84px;{sh}"><p class="k" style="font-size:46px">매일 오후 4시</p><h1 style="font-size:124px;line-height:1.14;margin-top:8px">오늘의 세일을<br>올려 드려요</h1></div>
<div class="b" style="bottom:124px;{sh}"><p style="font-size:42px;font-weight:800;line-height:1.45">협찬이나 제휴 링크 없이 고른 정보예요<br>@camp_noliter</p></div>''')
