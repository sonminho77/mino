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
<meta name="copyright" content="캠핑놀이터(마이노샵)">
<meta name="tdm-reservation" content="1">
<meta property="og:type" content="article">
<meta property="og:site_name" content="캠핑놀이터">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:url" content="%s">
<meta property="og:image" content="%s">
<link rel="icon" type="image/svg+xml" href="/assets/icon/icon.svg?v=3">
<link rel="apple-touch-icon" href="/assets/icon/apple-touch-icon.png?v=3">
<link rel="stylesheet" href="/assets/page.css?v=3">
<script type="application/ld+json">%s</script>
</head>
<body>
<header class="top"><a class="logo" href="/"><img src="/assets/icon/logo.svg" alt="" width="28" height="28">캠핑놀이터</a>
<nav aria-label="주요 메뉴"><a href="/tent/">텐트</a><a href="/camp/">캠핑장</a><a href="/#c-news">소식·할인</a><a href="/#c-cook">요리</a></nav></header>
<main>
<p class="crumbs">%s</p>
%s
</main>
<footer><p class="flinks"><a href="/about/">사이트 소개</a><a href="/contact/">문의</a><a href="/privacy/">개인정보처리방침</a><a href="/sources/">출처·읽는 법</a><a href="https://www.instagram.com/camp_noliter/" target="_blank" rel="noopener noreferrer">인스타그램</a></p>%s
<p>가격·일정·운영 정보는 바뀔 수 있으니 구매·예약 전에 공식 페이지를 확인하세요.</p>
<p>© 2026 캠핑놀이터 · 글·코드·3D 모델 무단 복제와 AI 학습 이용 금지 · <a href="/sources/#copyright">이용 조건</a></p></footer>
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

# ---------------------------------------------------------------- 소개·문의·개인정보처리방침
EMAIL = ''   # 문의 이메일이 정해지면 여기에 넣는다
MAIL = ('이메일 <a href="mailto:%s">%s</a>' % (EMAIL, EMAIL)) if EMAIL else '<a href="/#c-request">게시판</a> 또는 우편(경기도 수원시 장안구 수성로327번길 12-8, 101호 마이노샵)'
NT = len(tents)
page('/about/', '사이트 소개 | 캠핑놀이터', '캠핑놀이터가 어떤 사이트인지, 정보를 어떻게 모으고 광고를 어떻게 표시하는지 안내합니다.', """<h1>캠핑놀이터 소개</h1>
<p class="lead">텐트를 사기 전에 크기를 맞춰 보고, 캠핑장 예약일을 놓치지 않으려고 만든 사이트입니다.</p>
<h2>여기서 할 수 있는 것</h2>
<ul class="plain"><li><a href="/#setup">세팅 시뮬레이터</a>에서 텐트와 장비를 실제 크기로 놓아 보고 3D로 확인합니다.</li>
<li><a href="/tent/">텐트 제원과 중고 시세</a>를 비교합니다. 가이라인까지 포함해 어떤 데크에 들어가는지도 적었습니다.</li>
<li><a href="/camp/">캠핑장 예약 방법과 자리 정보</a>를 확인합니다.</li>
<li><a href="/#c-news">예약 오픈일, 행사, 할인 소식</a>을 달력으로 봅니다.</li></ul>
<h2>정보를 모으는 방법</h2>
<p>텐트 %s종과 캠핑장 %s곳의 정보는 제조사, 판매처, 캠핑장과 예약처의 공개 자료를 바탕으로 정리합니다. 소식은 날마다 확인하고 출처 링크를 붙입니다. 조사와 정리에는 AI 도구도 사용합니다.</p>
<p>중고 시세는 중고 장터에 올라온 판매 글의 가격을 모아 계산한 값이며 실제 거래 가격이 아닙니다. 필요 공간은 텐트 크기로 추정한 값입니다.</p>
<h2>광고와 제휴 링크</h2>
<p>일부 쿠팡 링크는 쿠팡 파트너스 링크이며, 이를 통해 구매하면 일정액의 수수료를 받습니다. 제휴 링크가 있는 곳에는 ‘광고’라고 표시합니다. 비용을 받고 싣는 내용도 광고로 표시합니다.</p>
<h2>사진과 저작권</h2>
<p>제품, 캠핑장, 행사, 영상 사진의 권리는 각 권리자에게 있습니다. 본인의 사진이나 글이 허락 없이 쓰였다면 <a href="/contact/">문의</a>로 주소와 해당 내용을 알려 주세요. 확인하는 대로 내리겠습니다.</p>
<h2>운영</h2>
<p>마이노샵(대표 손민호)이 운영합니다. 틀린 정보나 문을 닫은 캠핑장을 알려 주시면 고치겠습니다.</p>""" % (format(NT, ','), len(camps)),
     [('캠핑놀이터', '/'), ('사이트 소개', '/about/')])
page('/contact/', '문의 | 캠핑놀이터', '정보 수정, 사진 삭제 요청, 광고와 제휴 문의 방법을 안내합니다.', """<h1>문의</h1>
<p class="lead">%s로 연락해 주세요.</p>
<h2>정보가 틀렸을 때</h2><p>텐트나 캠핑장 이름, 틀린 내용, 맞는 내용을 확인할 수 있는 주소를 함께 적어 주시면 빨리 고칠 수 있습니다.</p>
<h2>사진이나 글을 내려 달라는 요청</h2><p>해당 페이지 주소와 본인이 권리자임을 알 수 있는 원본 주소를 적어 주세요.</p>
<h2>광고와 제휴</h2><p>시뮬레이터에 제품을 넣고 싶은 브랜드, 정보를 직접 관리하고 싶은 캠핑장의 문의를 받습니다. 광고로 싣는 내용에는 광고 표시를 합니다.</p>
<p class="note">게시판 글은 누구나 볼 수 있습니다. 전화번호, 주소 같은 개인정보는 적지 마세요.</p>""" % MAIL,
     [('캠핑놀이터', '/'), ('문의', '/contact/')])
page('/privacy/', '개인정보처리방침 | 캠핑놀이터', '캠핑놀이터가 처리하는 정보와 이용 목적, 쿠키와 광고, 이용자의 권리를 안내합니다.', """<h1>개인정보처리방침</h1>
<p class="lead">캠핑놀이터(운영: 마이노샵)는 회원가입을 받지 않으며 이름, 전화번호, 이메일을 요구하지 않습니다. 시행일: 2026년 12월 17일</p>
<h2>1. 처리하는 정보와 목적</h2>
<div class="scroll"><table class="cmp wrap"><thead><tr><th>언제</th><th>항목</th><th>목적</th><th>보관</th></tr></thead><tbody>
<tr><th scope="row">사이트 방문</th><td>브라우저에 만든 임의의 방문자 값, 방문 날짜</td><td>중복을 뺀 방문자 수 집계</td><td>집계를 그만두거나 삭제를 요청할 때까지</td></tr>
<tr><th scope="row">게시판 이용</th><td>제목, 내용, 작성 시각, 브라우저 구분값, 삭제 비밀번호(선택)</td><td>글 표시와 본인 글 삭제</td><td>글을 삭제할 때까지</td></tr>
<tr><th scope="row">현재 위치 날씨</th><td>위치 좌표(소수점 셋째 자리까지)</td><td>시뮬레이터에 날씨 적용</td><td>저장하지 않음</td></tr>
<tr><th scope="row">접속 과정</th><td>IP 주소, 브라우저 정보</td><td>페이지 전송과 보안</td><td>아래 업체의 정책에 따름</td></tr></tbody></table></div>
<p>방문자 값은 이름이나 계정과 연결하지 않습니다. 위치는 브라우저에서 허용했을 때만 사용합니다. 구매·예약 링크가 눌린 횟수를 셀 수 있으나, 이때 방문자 값은 함께 보내지 않습니다.</p>
<h2>2. 브라우저에 저장하는 정보</h2>
<p>저장한 배치, 고른 날씨 지역, 방문자 값, 게시판 구분값을 이용자의 브라우저(로컬 저장소)에 보관합니다. 브라우저 설정에서 사이트 데이터를 지우면 삭제됩니다. 지우면 저장한 배치도 함께 사라집니다.</p>
<h2>3. 광고와 쿠키</h2>
<p>이 사이트는 Google 애드센스 광고를 게재할 수 있습니다. 광고가 실리면 Google을 포함한 제3자 업체가 쿠키를 사용해, 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 보여 줄 수 있습니다.</p>
<ul class="plain"><li>맞춤 광고는 <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google 광고 설정</a>에서 끌 수 있습니다.</li>
<li>다른 업체의 맞춤 광고 쿠키는 <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>에서 거부할 수 있습니다.</li>
<li>Google이 정보를 쓰는 방법은 <a href="https://policies.google.com/technologies/partner-sites?hl=ko" target="_blank" rel="noopener noreferrer">Google 안내</a>에서 볼 수 있습니다.</li>
<li>브라우저 설정에서 쿠키를 막아도 사이트를 이용할 수 있습니다.</li></ul>
<p>쿠팡 등 외부 사이트로 이동하면 그 사이트의 개인정보처리방침이 적용됩니다.</p>
<h2>4. 이용하는 외부 업체와 국외 이전</h2>
<p>아래 업체의 서비스를 이용하면서 정보가 국외로 전송될 수 있습니다. 사이트를 이용하는 시점에 네트워크로 전송됩니다.</p>
<div class="scroll"><table class="cmp wrap"><thead><tr><th>업체(소재 국가)</th><th>맡기는 일</th><th>전송 항목</th></tr></thead><tbody>
<tr><th scope="row">Cloudflare(미국)</th><td>사이트 전송과 보안</td><td>IP 주소, 브라우저 정보</td></tr>
<tr><th scope="row">Supabase(미국)</th><td>방문자 수·게시판 저장, 사진 전송</td><td>방문자 값, 게시판 내용, IP 주소</td></tr>
<tr><th scope="row">Open-Meteo(스위스)</th><td>날씨 정보 제공</td><td>고른 지역 또는 허용한 위치의 좌표, IP 주소</td></tr>
<tr><th scope="row">Google(미국)</th><td>광고 게재(광고가 실릴 때)</td><td>쿠키, IP 주소, 브라우저 정보</td></tr></tbody></table></div>
<p>전송을 원하지 않으면 게시판과 위치 기능을 쓰지 않거나, 브라우저에서 저장소와 쿠키를 막을 수 있습니다. 이 경우 해당 기능을 쓸 수 없습니다. 이 밖에 개인정보를 제3자에게 제공하거나 팔지 않습니다. 법령에 따라 요구받은 경우는 예외입니다.</p>
<h2>5. 파기</h2><p>목적을 이루었거나 이용자가 삭제를 요청하면 지체 없이 데이터베이스에서 지웁니다.</p>
<h2>6. 이용자의 권리</h2><p>이용자와 법정대리인은 본인 정보의 열람, 정정, 삭제, 처리 정지를 요청할 수 있습니다. 방문자 값은 이름과 연결돼 있지 않아, 본인 확인을 위해 브라우저에 저장된 값을 여쭤볼 수 있습니다. 게시판 글은 직접 삭제할 수 있습니다.</p>
<h2>7. 안전 조치</h2><p>사이트와 데이터베이스 사이의 통신을 암호화(HTTPS)하고, 관리 권한은 운영자에게만 둡니다. 꼭 필요한 정보 외에는 받지 않습니다.</p>
<h2>8. 개인정보 보호책임자</h2><p>손민호(마이노샵 대표). 연락: %s</p>
<p>침해 신고나 상담은 개인정보침해 신고센터(국번 없이 118), 개인정보 분쟁조정위원회(1833-6972)에서도 받을 수 있습니다.</p>
<h2>9. 변경</h2><p>내용이 바뀌면 이 페이지에 시행일과 함께 알립니다.</p>""" % MAIL,
     [('캠핑놀이터', '/'), ('개인정보처리방침', '/privacy/')])

page('/sources/', '출처와 읽는 법 | 캠핑놀이터', '캠핑놀이터 소식·할인·제원 정보의 출처와 갱신 기준을 안내합니다.', """<h1>출처와 읽는 법</h1>
<p class="lead">캠핑놀이터의 소식·할인·제원·시세가 어디에서 왔고 어떻게 고치는지 안내합니다. 기준일: 2026년 12월 17일</p>
<h2>1. 읽는 법</h2>
<p>소식과 할인은 매일 확인해 고칩니다. 지난 일정·할인·경품은 본문에서 지우고 ‘참고 · 지난 소식’에만 남겼습니다. 날짜·장소·가격은 공식 채널이나 보도로 확인된 것만 실었고, 확인되지 않은 항목은 그대로 밝혀 두었습니다.</p><p>크리에이터 구독자·조회수는 유튜브 공개 통계를 모은 3자 집계(2026-12-01)이고, 인스타그램 수치는 12/1 직접 확인한 게시 시점 값입니다. 이후 달라질 수 있습니다.</p>
<h2>2. 확인한 출처</h2>
<p>공식 채널과 보도, 판매 페이지에서 직접 확인한 곳입니다. 개별 항목에는 가능한 한 원문 링크를 함께 달았습니다.</p>
<ul class="plain src-list" style="columns:13rem;column-gap:1.5rem;font-size:.92em"><li>res.knps.or.kr</li><li>gocaf.kr</li><li>campingfair.co.kr</li><li>thecampingshow.co.kr</li><li>musinsa.com</li><li>kolonmall.com</li><li>snowpeak.co.kr</li><li>snowpeak.co.jp</li><li>gooutcamp.jp</li><li>hinata.me</li><li>kolonfnc.com</li><li>koreacamping.tv</li><li>rootinnews.com</li><li>mt.co.kr</li><li>newspim.com</li><li>slist.kr</li><li>newsflix.co.kr</li><li>etnews.com</li><li>wowtoday.co.kr</li><li>hypebeast.kr</li><li>campoutdoor.jp</li><li>prtimes.jp</li><li>uuc.or.kr</li><li>dcb.or.kr</li><li>popply.co.kr</li><li>gopamir.com</li><li>groundcover.kr</li><li>38explore.com</li><li>nerudesignworks.com</li><li>asimocrafts.store</li><li>oldmountain.jp</li><li>dwcamp.com</li><li>sanzokumountain-takibi.com</li><li>zulu-gear.jp</li><li>nmmonkeys.com</li><li>ballistics.jp</li><li>shimcraft.base.ec</li><li>store.maagz.jp</li><li>thearth.design</li><li>inavance.jp</li><li>5050workshop.com</li><li>woodandburn.com</li><li>brennholzmall.com</li><li>abenaki.co.kr</li><li>ccolore.com</li><li>minimalworks.co.kr</li><li>campingkan.com</li><li>hellos-factory.co.kr</li><li>ikamperground.com</li><li>jhoutdoor.co.kr</li><li>onceweeklife.com</li><li>youtube.com (RYUCAMP·리랑온에어·조조캠핑·캠핑한끼·반반한캠핑·은하캠핑·무카캠핑·티니위미)</li><li>kurve.gg</li><li>allsnsrank.com</li><li>ranktube.co.kr</li><li>vidiq.com</li><li>creatorafterwork.com</li><li>instagram.com</li></ul>
<h2>3. 틀린 정보를 발견했다면</h2>
<p><a href="/contact/">문의</a> 페이지의 방법으로 알려 주시면 확인 후 고칩니다.</p>
<h2 id="copyright">4. 저작권과 이용 조건</h2>
<p>캠핑놀이터가 직접 만든 글, 화면 디자인, 프로그램 코드, 텐트·장비 3D 모델과 평면도, 영상의 저작권은 캠핑놀이터(마이노샵)에 있습니다.</p>
<ul class="plain"><li><b>해도 되는 것</b>: 사이트를 자유롭게 이용하기, 세팅 화면을 캡처해 개인 SNS·카페·블로그에 올리기(출처 표시), 링크 걸기, 출처를 밝힌 짧은 인용</li>
<li><b>허락이 필요한 것</b>: 코드·3D 모델·평면도 데이터를 복제·추출·변형해 다른 서비스에 쓰기, 화면이나 글을 통째로 옮기기, 프로그램으로 대량 수집하기, AI 모델 학습에 쓰기</li>
<li><b>우리 것이 아닌 것</b>: 제품 이름·상표·제품 사진의 권리는 각 브랜드와 촬영자에게 있습니다. 게시판 글과 사진은 올린 분의 것입니다. 3D 모델은 공개된 치수와 사진을 보고 직접 만든 것으로 제조사의 3D 파일이 아닙니다.</li></ul>
<p>제휴나 이용 허락, 권리 침해 신고는 <a href="/contact/">문의</a> 페이지로 알려 주세요.</p>""",
     [('캠핑놀이터', '/'), ('출처와 읽는 법', '/sources/')])

# ---------------------------------------------------------------- 사이트맵
hh = hashlib.sha1(index.encode()).hexdigest()[:16]
if state.get('/', {}).get('h') != hh:
    state['/'] = {'h': hh, 'mod': TODAY}
with open(P('sitemap.xml'), 'w', encoding='utf8') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        '<url><loc>%s%s</loc><lastmod>%s</lastmod></url>\n' % (SITE, u, state[u]['mod']) for u in ['/'] + sorted(urls)) + '</urlset>\n')
# AI 학습용 수집 로봇은 막고 검색 로봇은 그대로 둔다(사장님 2026-12-26 승인). 검색용(OAI-SearchBot·PerplexityBot·Claude-SearchBot 등)은 막지 않는다
AI_BOTS = ['GPTBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider', 'meta-externalagent', 'Amazonbot', 'cohere-ai', 'cohere-training-data-crawler', 'AI2Bot', 'Diffbot', 'omgili', 'omgilibot', 'ImagesiftBot', 'img2dataset', 'PanguBot', 'Timpibot', 'webzio-extended']
with open(P('robots.txt'), 'w', encoding='utf8') as f:
    f.write('# 캠핑놀이터 · 검색은 환영, AI 학습용 수집은 거절합니다 (이용 조건: %s/sources/#copyright)\n# AI 학습용 수집 로봇\n' % SITE + ''.join('User-agent: %s\n' % b for b in AI_BOTS)
            + 'Disallow: /\n\n# 검색 로봇과 그 밖의 방문자\nUser-agent: *\nAllow: /\nDisallow: /assets/vendor/cn3d.dat\n\nSitemap: %s/sitemap.xml\n' % SITE)
json.dump(state, open(STATE_F, 'w', encoding='utf8'), ensure_ascii=False, indent=0, sort_keys=True)
print('텐트 %d · 캠핑장 %d · 사이트맵 %d' % (len(TL), len(keep), len(urls) + 1))
