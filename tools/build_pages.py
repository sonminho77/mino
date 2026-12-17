#!/usr/bin/env python3
"""텐트·캠핑장 개별 페이지와 sitemap.xml 을 만든다.  사용법: python3 tools/build_pages.py
읽는 것: assets/tent-details.json, index.html 의 캠핑장 카드
쓰는 것: tent/, camp/, sitemap.xml, robots.txt, tools/pages_state.json(내용이 바뀐 날짜 기록)
한 번 만든 페이지는 목록에 계속 남긴다(주소가 사라지지 않게)."""
import datetime, hashlib, html, json, os, re
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://campnol.com'
N_TENT, N_CAMP, PER_BRAND = 50, 50, 8
TODAY = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date().isoformat()
P = lambda *a: os.path.join(ROOT, *a)
E = lambda s: html.escape(str(s), quote=True)
STATE_F = P('tools', 'pages_state.json')
state = json.load(open(STATE_F, encoding='utf8')) if os.path.exists(STATE_F) else {}
index = open(P('index.html'), encoding='utf8').read()
BIZ = re.search(r'<p class="biz">.*?</p>', index, re.S).group(0)
urls = []
CP = json.loads(re.search(r'window\.CP_PARTNER \|\| \{ links: (\{.*?\}) \};', index).group(1))   # 쿠팡 파트너스 링크
AD = '<p class="ad"><b>광고</b> · 이 글의 쿠팡 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>'


def clean(s):
    """태그를 떼고, 두 번 이스케이프된 글자와 '1, 000원' 같은 띄어쓰기를 바로잡는다."""
    s = re.sub(r'<[^>]+>', '', s)
    for _ in range(3):
        s = html.unescape(s)
    return re.sub(r'(\d), (\d{3})(?=\D|$)', r'\1,\2', re.sub(r'\s+', ' ', s)).strip()


def unurl(u):
    for _ in range(3):
        u = html.unescape(u)
    return u


def cut(s, n):
    return s if len(s) <= n else s[:n - 1].rstrip(' ,·') + '…'


def ext(u, label, cls='btn'):
    return '<a%s href="%s" target="_blank" rel="noopener noreferrer">%s</a>' % (' class="%s"' % cls if cls else '', E(u), E(label))


def page(path, title, desc, body, crumbs, image=None, extra_ld=None):
    url = SITE + path
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(crumbs)]}]
    if extra_ld:
        ld.append(extra_ld)
    img = image or SITE + '/assets/og/night.jpg'
    doc = '''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<link rel="canonical" href="%s">
<meta property="og:type" content="article">
<meta property="og:site_name" content="캠핑놀이터">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:url" content="%s">
<meta property="og:image" content="%s">
<link rel="icon" type="image/svg+xml" href="/assets/icon/icon.svg?v=2">
<link rel="apple-touch-icon" href="/assets/icon/apple-touch-icon.png?v=2">
<link rel="stylesheet" href="/assets/page.css?v=2">
<script type="application/ld+json">%s</script>
</head>
<body>
<header class="top"><a class="logo" href="/"><img src="/assets/icon/logo.svg" alt="" width="28" height="28">캠핑놀이터</a>
<nav aria-label="주요 메뉴"><a href="/tent/">텐트</a><a href="/camp/">캠핑장</a><a href="/#c-news">소식·할인</a><a href="/#c-cook">요리</a></nav></header>
<main>
<p class="crumbs">%s</p>
%s
</main>
<footer>%s
<p>가격·일정·운영 정보는 바뀔 수 있으니 구매·예약 전에 공식 페이지를 확인하세요.</p></footer>
<script src="/assets/page.js?v=1" defer></script>
</body>
</html>
''' % (E(title), E(desc), E(url), E(title), E(desc), E(url), E(img),
       json.dumps(ld, ensure_ascii=False).replace('</', '<\\/'),
       ' › '.join('<a href="%s">%s</a>' % (u, E(n)) if i < len(crumbs) - 1 else '<span>%s</span>' % E(n)
                  for i, (n, u) in enumerate(crumbs)), body, BIZ)
    h = hashlib.sha1(doc.encode()).hexdigest()[:16]
    old = state.get(path)
    if not old or old['h'] != h:
        state[path] = {'h': h, 'mod': TODAY}
    d = P(*path.strip('/').split('/'))
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'index.html'), 'w', encoding='utf8') as f:
        f.write(doc)
    urls.append(path)


# ---------------------------------------------------------------- 텐트
tents = json.load(open(P('assets', 'tent-details.json'), encoding='utf8'))
body_desc = lambda v: [p for p in v['desc'] if '중고' not in p]
full = lambda v: '%s %s' % (v['b'], v['n'])


def pick_tents():
    keep = [i for i in state.get('_tents', []) if i in tents]
    cand = [v for v in tents.values() if v.get('used') and v['img'] and v.get('priceNum')
            and len(body_desc(v)) >= 3 and v.get('size') and v.get('weight')]
    cand.sort(key=lambda v: (not v['used'].get('at'), -v['used']['count'], int(v['id'])))   # 조사일이 있는 것부터
    per = {}
    for i in keep:
        per[tents[i]['b']] = per.get(tents[i]['b'], 0) + 1
    for v in cand:
        if len(keep) >= N_TENT:
            break
        if v['id'] in keep or per.get(v['b'], 0) >= PER_BRAND:
            continue
        keep.append(v['id'])
        per[v['b']] = per.get(v['b'], 0) + 1
    state['_tents'] = keep
    return keep


def area(v):
    m = re.match(r'([\d.]+) × ([\d.]+)', v.get('size') or '')
    return float(m.group(1)) * float(m.group(2)) / 10000 if m else 0


TL = pick_tents()
for tid in TL:
    v = tents[tid]
    name, u = full(v), v.get('used')
    en = (' (%s)' % v['be']) if v['be'] and v['be'] != v['b'] else ''
    b = [(AD if name in CP else '') + '<h1>%s <small>제원과 중고 시세</small></h1>' % E(name)]
    b.append('<p class="lead">%s%s의 %s 텐트입니다. 정가는 %s%s.</p>' % (
        E(v['b']), E(en), E(v['k']), E(v['price']),
        ', 중고는 %s 안팎에 나와 있습니다' % E(u['price']) if u else '입니다'))
    b.append('<div class="intro"><img src="%s" alt="%s" width="480" height="360" decoding="async"><dl class="facts">%s</dl></div>' % (
        E(v['img']), E(name), ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (E(a), E(c)) for a, c in v['stats'])))
    if u:
        b.append('<h2>중고 시세</h2><p class="price"><b>%s</b> <span>정가의 %s</span></p>' % (E(u['price']), E(u.get('vsNew', ''))))
        b.append('<p>판매 글 %d건을 모아 본 값이고, 보통 %s 사이에 올라옵니다.%s 실제 거래 가격은 상태와 구성품에 따라 달라집니다.</p>' % (
            u['count'], E(u['range'].replace(' ~ ', '~')),
            ' %s 조사%s 기준입니다.' % (E(u['at']), '(%s)' % E(u['src']) if u.get('src') else '') if u.get('at') else ' 조사일이 남아 있지 않은 이전 값이라 참고만 하세요.'))
    b.append('<h2>어떤 자리에 칠 수 있나</h2>' + ''.join('<p>%s</p>' % E(p) for p in body_desc(v)))
    b.append('<p class="acts"><a class="btn main" href="/#setup">3D로 미리 배치해 보기</a>%s%s%s</p>' % (
        '<a class="btn" href="%s" target="_blank" rel="noopener noreferrer sponsored">쿠팡에서 보기</a>' % E(CP[name]) if name in CP else '',
        ext('https://search.shopping.naver.com/search/all?query=' + quote(name), '네이버쇼핑 가격비교'),
        ext('https://www.youtube.com/results?search_query=' + quote(name + ' 피칭'), '피칭 영상')))
    b.append('<h2>상세 제원</h2>')
    for s in v['specs']:
        b.append('<h3>%s</h3><table>%s</table>' % (E(s['t']), ''.join(
            '<tr><th scope="row">%s</th><td>%s</td></tr>' % (E(a), E(c)) for a, c in s['rows'])))
    sim = [w for w in tents.values() if w['k'] == v['k'] and w['id'] != tid and w.get('priceNum') and area(w) and w.get('weight')]
    sim.sort(key=lambda w: abs(area(w) - area(v)) / max(area(v), 1) + abs(w['priceNum'] - (v.get('priceNum') or 0)) / max(v.get('priceNum') or 1, 1)
             - (0.25 if w['id'] in TL else 0))
    b.append('<h2>비슷한 %s 텐트와 비교</h2><div class="scroll"><table class="cmp"><thead><tr><th>텐트</th><th>설치 크기</th><th>무게</th><th>정가</th><th>중고</th></tr></thead><tbody>' % E(v['k']))
    for w in [v] + sim[:5]:
        nm = E(full(w))
        if w['id'] in TL and w['id'] != tid:
            nm = '<a href="/tent/%s/">%s</a>' % (w['id'], nm)
        b.append('<tr%s><th scope="row">%s</th><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (
            ' class="me"' if w['id'] == tid else '', nm, E(w['size']), E(w['weight']), E(w['price']), E(w['used']['price']) if w.get('used') else '-'))
    b.append('</tbody></table></div><p class="more"><a href="/tent/">다른 텐트 보기</a></p>')
    page('/tent/%s/' % tid, '%s 제원·가격·중고 시세 | 캠핑놀이터' % name,
         cut('%s 설치 크기 %s, 무게 %s, 정가 %s%s. 필요한 데크 크기와 비슷한 텐트 비교까지 한 번에 보세요.' % (
             name, v['size'].replace(' ', ''), v['weight'], v['price'], ', 중고 시세 %s' % u['price'] if u else ''), 155),
         '\n'.join(b), [('캠핑놀이터', '/'), ('텐트', '/tent/'), (name, '/tent/%s/' % tid)], v['img'])

by = {}
for tid in TL:
    by.setdefault(tents[tid]['k'], []).append(tents[tid])
b = ['<h1>텐트 제원과 중고 시세</h1><p class="lead">중고 매물이 자주 올라오는 텐트 %d종의 크기, 무게, 정가와 중고 시세입니다. 다른 텐트는 <a href="/#c-gear">장비 제원</a>에서 찾을 수 있습니다.</p>' % len(TL)]
for k, L in sorted(by.items(), key=lambda x: -len(x[1])):
    b.append('<h2>%s</h2><ul class="cards">%s</ul>' % (E(k), ''.join(
        '<li><a href="/tent/%s/"><img src="%s" alt="" width="120" height="90" loading="lazy" decoding="async"><span><b>%s</b><i>%s · %s</i><i>중고 %s</i></span></a></li>' % (
            v['id'], E(v['img']), E(full(v)), E(v['size'].replace(' ', '')), E(v['weight']), E(v['used']['price']) if v.get('used') else '시세 없음') for v in L)))
page('/tent/', '텐트 제원·중고 시세 비교 %d종 | 캠핑놀이터' % len(TL), '힐레베르그, 노르디스크, 헬리녹스, 스노우피크 등 텐트 %d종의 설치 크기, 무게, 정가와 중고 시세를 비교해 보세요.' % len(TL),
     '\n'.join(b), [('캠핑놀이터', '/'), ('텐트', '/tent/')])

# ---------------------------------------------------------------- 캠핑장
camps = {}
for s in re.findall(r'<details class="camp".*?</details>', index, re.S):
    g = lambda p, d='': (re.search(p, s, re.S) or [0, d])[1]
    c = {'n': clean(g(r'<b>(.*?)</b>')), 'a': clean(g(r'class="caddr">(.*?)</span>')), 'img': g(r'<img src="([^"]+)"'),
         'book': unurl(g(r'class="cbook" href="([^"]+)"')), 'plat': clean(g(r'class="cbookbar">.*?<b>(.*?)</b>')),
         'how': clean(g(r'class="cbhow">(.*?)</p>')), 'txt': clean(g(r'</div><p>(.*?)</p><table')),
         'sites': [clean(x) for x in re.findall(r'class="csite">(.*?)</span>', s)], 'note': clean(g(r'class="cnote">(.*?)</p>')),
         'src': [(unurl(u), clean(n)) for u, n in re.findall(r'<a href="([^"]+)"[^>]*>(.*?)</a>', g(r'class="csrc">(.*?)</span></td>'))],
         'rows': [(clean(a), clean(x)) for a, x in re.findall(r'<tr><th>(.*?)</th><td>(.*?)</td></tr>', s, re.S) if clean(a) in ('유형', '운영', '1박', '비고')]}
    c['id'] = hashlib.sha1((c['n'] + '|' + c['a']).encode()).hexdigest()[:8]
    c['len'] = len(c['txt']) + len(c['note']) + len(c['how']) + sum(len(x) for _, x in c['rows'])
    camps[c['id']] = c
SIDO = {'경기': '경기', '강원': '강원', '서울': '서울', '인천': '인천', '충청북': '충북', '충북': '충북', '충청남': '충남', '충남': '충남', '대전': '대전', '세종': '세종',
        '전라북': '전북', '전북': '전북', '전라남': '전남', '전남': '전남', '광주': '광주', '경상북': '경북', '경북': '경북', '경상남': '경남', '경남': '경남',
        '대구': '대구', '울산': '울산', '부산': '부산', '제주': '제주'}


def region(a):
    w = a.split()
    sd = next((r for k, r in SIDO.items() if w and w[0].startswith(k)), w[0] if w else '')
    return sd, (w[1] if len(w) > 1 and re.search('[시군구]$', w[1]) else '')


keep = [i for i in state.get('_camps', []) if i in camps]
for c in sorted(camps.values(), key=lambda c: -c['len']):
    if len(keep) >= N_CAMP:
        break
    if c['id'] not in keep and c['a'] and c['txt']:
        keep.append(c['id'])
state['_camps'] = keep
for cid in keep:
    c = camps[cid]
    sd, sg = region(c['a'])
    loc = ' '.join(x for x in (sd, sg) if x)
    fee = dict(c['rows']).get('1박', '')
    b = ['<h1>%s <small>예약과 자리 정보</small></h1><p class="lead">%s</p>' % (E(c['n']), E(c['a']))]
    if c['img']:
        b.append('<img class="hero" src="/%s" alt="%s 전경" decoding="async">' % (E(c['img']), E(c['n'])))
    b.append('<table>%s</table>' % ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (E({'1박': '1박 요금'}.get(a, a)), E(x)) for a, x in c['rows']))
    b.append('<h2>예약 방법</h2><p>%s</p>' % E(c['how'] or ('%s에서 예약합니다.' % c['plat'] if c['plat'] else '캠핑장에 직접 문의해 예약합니다.')))
    b.append('<p class="acts">%s%s</p>' % (ext(c['book'], (c['plat'] or '') + ' 예약 페이지 열기', 'btn main') if c['book'] else '',
                                          ext('https://map.naver.com/p/search/' + quote(c['n'].split('(')[0] + ' ' + loc), '지도 보기')))
    b.append('<h2>시설과 이용 안내</h2><p>%s</p>' % E(c['txt']))
    if c['sites'] or c['note']:
        b.append('<h2>후기에서 추천이 많은 자리</h2>')
        if c['sites']:
            b.append('<p class="sites">%s</p>' % ''.join('<span>%s</span>' % E(x) for x in c['sites']))
        if c['note']:
            b.append('<p>%s</p>' % E(c['note']))
        if c['src']:
            b.append('<p class="src">출처: %s</p>' % ' · '.join(ext(u, n, '') for u, n in c['src']))
    near = [w for w in camps.values() if w['id'] != cid and region(w['a'])[0] == sd]
    near.sort(key=lambda w: (region(w['a'])[1] != sg, w['id'] not in keep, -w['len']))
    if near:
        b.append('<h2>%s 다른 캠핑장</h2><ul class="near">%s</ul>' % (E(loc if region(near[0]['a'])[1] == sg and sg else sd), ''.join(
            '<li>%s<span>%s%s</span></li>' % ('<a href="/camp/%s/">%s</a>' % (w['id'], E(w['n'])) if w['id'] in keep else '<b>%s</b>' % E(w['n']),
                                             E(' '.join(x for x in region(w['a']) if x)), ' · ' + E(dict(w['rows'])['1박']) if dict(w['rows']).get('1박') else '') for w in near[:6])))
    b.append('<p class="more"><a href="/camp/">캠핑장 모음 보기</a></p>')
    page('/camp/%s/' % cid, '%s 예약 방법·요금·추천 자리 | 캠핑놀이터' % c['n'],
         cut('%s%s %s. %s' % (loc + ' ' if loc else '', c['n'], '1박 %s' % fee if fee else '이용 안내', c['how'] or c['txt']), 155),
         '\n'.join(b), [('캠핑놀이터', '/'), ('캠핑장', '/camp/'), (c['n'], '/camp/%s/' % cid)], SITE + '/' + c['img'] if c['img'] else None,
         {'@context': 'https://schema.org', '@type': 'Campground', 'name': c['n'], 'address': c['a'], 'url': SITE + '/camp/%s/' % cid})
by = {}
for cid in keep:
    by.setdefault(region(camps[cid]['a'])[0], []).append(camps[cid])
b = ['<h1>캠핑장 예약과 추천 자리</h1><p class="lead">예약 방법과 시설, 자리 정보를 자세히 정리한 캠핑장 %d곳입니다. 전국 %d곳은 <a href="/#c-camp">캠핑장 목록</a>에서 볼 수 있습니다.</p>' % (len(keep), len(camps))]
for k, L in sorted(by.items(), key=lambda x: -len(x[1])):
    b.append('<h2>%s</h2><ul class="near">%s</ul>' % (E(k), ''.join('<li><a href="/camp/%s/">%s</a><span>%s%s</span></li>' % (
        c['id'], E(c['n']), E(' '.join(x for x in region(c['a']) if x)), ' · ' + E(dict(c['rows'])['1박']) if dict(c['rows']).get('1박') else '') for c in L)))
page('/camp/', '캠핑장 예약 방법·추천 자리 %d곳 | 캠핑놀이터' % len(keep), '국립공원 야영장과 자라섬 등 인기 캠핑장 %d곳의 예약 방법, 요금, 시설, 추천 자리를 정리했습니다.' % len(keep),
     '\n'.join(b), [('캠핑놀이터', '/'), ('캠핑장', '/camp/')])

# ---------------------------------------------------------------- 사이트맵
hh = hashlib.sha1(index.encode()).hexdigest()[:16]
if state.get('/', {}).get('h') != hh:
    state['/'] = {'h': hh, 'mod': TODAY}
with open(P('sitemap.xml'), 'w', encoding='utf8') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        '<url><loc>%s%s</loc><lastmod>%s</lastmod></url>\n' % (SITE, u, state[u]['mod']) for u in ['/'] + sorted(urls)) + '</urlset>\n')
with open(P('robots.txt'), 'w') as f:
    f.write('User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' % SITE)
json.dump(state, open(STATE_F, 'w', encoding='utf8'), ensure_ascii=False, indent=0, sort_keys=True)
print('텐트 %d · 캠핑장 %d · 사이트맵 %d' % (len(TL), len(keep), len(urls) + 1))
