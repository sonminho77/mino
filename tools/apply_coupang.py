#!/usr/bin/env python3
"""tools/coupang_links.csv 의 '파트너스링크' 칸에 채운 링크를 사이트에 넣는다.  사용법: python3 tools/apply_coupang.py
- kit : 밀키트 '쿠팡에서 보기' 버튼 주소를 바꾼다
- need: 장비·브랜드 탭에 '캠핑 필수품' 목록을 만든다
- gear: 장비 상세 창과 텐트 개별 페이지의 쿠팡 버튼에 쓴다
- food: 요리 칸 장보기 목록의 '쿠팡' 버튼에 쓴다(키는 재료 이름, 여러 개면 / 로 나눔). tools/build_cook.py 가 넣는다
- dish: 식단의 ‘빼기’ 옆과 요리 상세의 '쿠팡 밀키트' 링크(키는 요리 id). 밀키트 줄과 같은 링크를 써도 된다.
        메모에 ‘비슷: 이름’을 적으면 그 이름으로, ‘같은 요리’면 ‘밀키트’로, 나머지(검색 화면)는 ‘밀키트·완제품’으로 보인다
빈칸을 공식 API 로 한꺼번에 채우려면 tools/coupang_api.py
빈칸은 건너뛴다. 여러 번 실행해도 결과가 같다."""
import csv, html, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(ROOT, 'index.html')
t = open(F, encoding='utf8', newline='').read()
rows = list(csv.DictReader(open(os.path.join(ROOT, 'tools', 'coupang_links.csv'), encoding='utf-8-sig')))
ok = []
for r in rows:
    u = (r['파트너스링크'] or '').strip()
    if not u:
        continue
    if not re.fullmatch(r'https://link\.coupang\.com/a/[A-Za-z0-9]+', u):
        sys.exit('%s번 링크 형식이 이상합니다: %s' % (r['번호'], u))
    r['u'] = u
    ok.append(r)
dup = {}
for r in ok:
    if r['종류'] in ('dish', 'food'):                  # 밀키트 줄의 상품을 다시 써도 된다
        continue
    if r['u'] in dup:
        sys.exit('%s번과 %s번 링크가 같습니다' % (dup[r['u']], r['번호']))
    dup[r['u']] = r['번호']
n = {'kit': 0, 'need': 0, 'gear': 0, 'food': 0, 'dish': 0}
for r in ok:
    if r['종류'] == 'kit':
        t, c = re.subn(r'(data-cp="%s" href=")[^"]*' % re.escape(r['키']), lambda m: m.group(1) + r['u'], t)
        if c != 1:
            sys.exit('밀키트 버튼을 찾지 못했습니다: ' + r['이름'])
    n[r['종류']] += 1
links = {r['키']: r['u'] for r in ok if r['종류'] == 'gear'}
t, c = re.subn(r'window\.CP_PARTNER = window\.CP_PARTNER \|\| \{ links: \{.*?\} \};',
               lambda m: 'window.CP_PARTNER = window.CP_PARTNER || { links: %s };' % json.dumps(links, ensure_ascii=False).replace('</', '<\\/'), t)
assert c == 1
need = [r for r in ok if r['종류'] == 'need']
block = ''
if need:
    li = ''
    for r in need:
        d = r['메모'].split(' | ')[0]
        li += ('<li class="item row" data-region="kr" data-tag="" data-text="%s 캠핑 필수품 소모품"><div class="body"><p class="ttl">%s</p><p class="meta">%s%s</p>'
               '<p class="coupang-row"><a class="coupang-btn" href="%s" target="_blank" rel="noopener noreferrer sponsored">쿠팡에서 보기</a></p></div></li>') % (
            html.escape(r['키']), html.escape(r['이름']), html.escape(d), ' · ' + html.escape(r['고른상품명']) if r['고른상품명'].strip() else '', r['u'])
    block = ('<div class="subsec" id="needs"><h2> 캠핑 필수품</h2><p class="aff-note"><b>광고</b> · 이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>'
             '<p class="secdesc">빠뜨리면 현장에서 곤란한 소모품과 안전용품입니다.</p><ul class="list">%s</ul></div>') % li
t, c = re.subn(r'<!--NEEDS-->.*?<!--/NEEDS-->', lambda m: '<!--NEEDS-->' + block + '<!--/NEEDS-->', t, flags=re.S)
assert c == 1
open(F, 'w', encoding='utf8', newline='').write(t)
print('밀키트 %d · 필수품 %d · 장비 %d · 장보기 %d · 요리별 밀키트 %d 반영, 남은 빈칸 %d' % (n['kit'], n['need'], n['gear'], n['food'], n['dish'], len(rows) - len(ok)))
subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools', 'build_cook.py')])
subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools', 'build_pages.py')])
