#!/usr/bin/env python3
"""요리 칸(식단 짜기 + 요리 찾기)을 다시 그린다.  사용법: python3 tools/build_cook.py [--check]
원본: assets/cook/recipes.json   쿠팡 링크: tools/coupang_links.csv 의 food 줄(과 이름이 같은 need 줄), 요리별 밀키트는 dish 줄(키는 요리 id)
쓰는 곳: index.html 의 <!--COOK--> ~ <!--/COOK-->. 그 구간은 손으로 고치지 않는다.
원본에 빠진 것·모르는 단위·없는 사진·근거 없는 숫자가 있으면 멈춘다. 여러 번 실행해도 결과가 같다.
원본을 스크립트로 고칠 때는 json 으로 읽어 고친 뒤 build_cook.save(목록) 으로 적는다(줄 모양이 유지된다).

요리 한 개의 칸: id name alt(검색용 다른 이름) intro time min(분) level meals kind(음식 종류, KINDS 중 하나) gear main base(몇 인분 기준) tools flags rank trend
  ings steps pair video refs img warn(안전 안내) need(먼저 만들 요리)
재료: n 이름, g 묶음, q~q2 양, u 단위, by 숫자의 근거(video 영상 · ref 공개 레시피 두 곳 이상 · tool 물·도구·1인 1개 · std 근거마다 다르거나 양이 없어 보통 쓰는 양으로 적은 것),
  opt 선택, nb 사지 않는 것(물), fuel 화로대에 할 때만 드는 숯·장작, note 덧붙임. ‘적당히’는 쓰지 않는다(사장님 2026-12-23): 모든 재료에 양을 적고, 양념은 큰술·작은술·ml 로 적는다.
유행을 볼 곳(사장님 2026-12-23: 앞으로도 계속 참고): yzrecipe.com(인스타·유튜브·틱톡 숏폼 재생수, 음식별 페이지에 오늘 수치),
  recipe.omaru.kr(SNS 유행 음식), dessertradar.com(디저트 검색 순위), 만개의레시피(재료 양 대조), 최근 30일 기사.
유행(trend): asof 확인한 날, why 이유, u·t 출처. 확인한 지 60일이 지나면 화면에서 저절로 빠진다."""
import csv, hashlib, html, json, os, re, sys, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
E = lambda s: html.escape(str(s), quote=True)
GROUPS = ['정육·해산', '채소·과일', '가공·유제품·면', '양념·기타']
MEALS = {'morning': '아침·해장', 'lunch': '점심', 'dinner': '저녁', 'snack': '안주', 'dessert': '간식·디저트'}
KEYS = 'id name alt intro time min level meals kind gear main base tools flags rank trend ings steps pair video refs img warn need'.split()
KINDS = ['라면', '파스타', '국수', '떡볶이', '찌개·전골', '국·탕', '고기구이', '닭구이', '수육·찜', '볶음', '밥', '죽·국밥', '전', '빵', '계란', '해물', '회·무침', '두부', '치즈', '꼬치', '군것질', '떡·모찌', '케이크', '마시멜로', '음료']   # 식단에서 같은 종류가 겹치지 않게 한다
GEAR = {'burner': '버너', 'griddle': '그리들', 'brazier': '화로대', 'none': '불 없이'}
LEVELS = ['매우 쉬움', '쉬움', '보통']
UNITS = set('g ml 개 대 쪽 장 마리 토막 모 봉 캔 컵 큰술 작은술 줌 통 포기 줄 줄기 조각 알 병 팩 인분'.split())
ALIAS = {'참나무 장작': '장작'}
FLAGS = {'home', 'summer', 'noauto', 'fire', 'soup', 'raw', 'kid', 'nokid', 'winter'}
HOT = re.compile(r'고추장|고춧가루|불닭|짬뽕|똠양|스리라차|청양고추|홍고추|페페론치노|칠리|김치|묵은지|쫄면|와사비|떡볶이 소스')
ALCOHOL = re.compile(r'소주|와인|청주|맥주|브랜디|럼$')
HAVE = [('삼겹살', r'(?<!우)삼겹|오겹'), ('소고기', r'소고기|차돌|우삼겹|불고기용|소갈비|티본|스테이크용'), ('닭고기', r'^닭|닭다리|닭고기|삼계탕용'),
        ('김치', r'김치|묵은지'), ('두부', r'두부'), ('라면', r'라면|짜파게티|불닭볶음|너구리|안성탕면'), ('계란', r'계란'),
        ('해산물', r'새우(?!젓)|오징어|낙지|주꾸미|전복|조개|바지락|홍합|꽃게|장어|고등어|연어|골뱅이|문어|어묵|꽁치')]
FUEL = re.compile(r'^(참?숯|장작)$')
SPECIAL = ['타코야끼 팬', '쇠꼬챙이', '꼬챙이', '나무판', '오븐']          # 카드에 미리 알릴 도구
SYN = {'계란': '달걀', '소시지': '소세지', '주꾸미': '쭈꾸미', '낙지': '낚지', '떡볶이': '떡볶기 떡뽁이', '김치찌개': '김치찌게', '된장찌개': '된장찌게', '고추장찌개': '고추장찌게',
       '부대찌개': '부대찌게', '돈가스': '돈까스', '스파게티': '파스타', '빠에야': '파에야', '샤브샤브': '샤부샤부', '스키야키': '스끼야끼'}  # 달리 쓰는 말도 검색되게
COND = [('trend', '요즘 뜨는'), ('fast', '15분 이내'), ('easy', '매우 쉬움'), ('fire', '장작불·숯불'), ('kid', '아이와 함께'), ('winter', '겨울에 좋은')]


def stop(m):
    sys.exit('요리 원본 오류: ' + m)


def frac(x):
    n = int(x + 1e-6)
    t = {0: '', 1: '1/4', 2: '1/2', 3: '3/4'}.get(round((x - n) * 4))
    if t is None:
        return str(n + 1)
    return str(n) if not t else (str(n) + ('와 ' if n % 10 in (2, 4, 5, 9) else '과 ') if n else '') + t


def amount(i):
    f = (lambda x: ('%g' % x)) if i['u'] in ('g', 'ml') else frac
    if i['u'] in ('g', 'ml') and i.get('q2', i['q']) >= 1000:
        u = 'kg' if i['u'] == 'g' else 'L'
        one = lambda x: '%g%s' % (x / 1000, u) if x >= 1000 else '%g%s' % (x, i['u'])
        return one(i['q']) + ('~' + one(i['q2']) if i.get('q2') else '')
    return f(i['q']) + ('~' + f(i['q2']) if i.get('q2') else '') + i['u']


def check(rs):
    seen, names = set(), set()
    group_of = {}
    for r in rs:
        w = r.get('name') or r.get('id') or '?'
        for k in ('id', 'name', 'intro', 'time', 'min', 'level', 'meals', 'gear', 'main', 'base', 'tools', 'ings', 'steps', 'pair', 'flags'):
            if k not in r:
                stop('%s 에 %s 가 없습니다' % (w, k))
        if not re.fullmatch(r'[a-z0-9-]+', r['id']) or r['id'] in ('all', 'plan', 'kits', 'tools', 'hot') or r['id'] in seen:
            stop('%s 의 주소용 이름이 잘못됐거나 겹칩니다: %s' % (w, r['id']))
        if r['name'] in names:
            stop('이름이 겹칩니다: ' + r['name'])
        seen.add(r['id']); names.add(r['name'])
        if r['level'] not in LEVELS or not r['meals'] or set(r['meals']) - set(MEALS) or not r['gear'] or set(r['gear']) - set(GEAR) or set(r['flags']) - FLAGS:
            stop('%s 의 난이도·끼니·장비·표시 값이 잘못됐습니다' % w)
        if r.get('kind') not in KINDS:
            stop('%s 의 음식 종류(kind)가 없거나 잘못됐습니다: %s' % (w, r.get('kind')))
        if not r['base'] > 0 or not r['steps'] or not r['ings']:
            stop('%s 의 인분·순서·재료가 비었습니다' % w)
        dup = set()
        for i in r['ings']:
            if i['n'] in dup:
                stop('%s 에 %s 가 두 번 있습니다' % (w, i['n']))
            dup.add(i['n'])
            if i['g'] not in GROUPS:
                stop('%s · %s 의 묶음이 잘못됐습니다' % (w, i['n']))
            if group_of.setdefault(i['n'], i['g']) != i['g']:
                stop('%s 의 묶음이 요리마다 다릅니다' % i['n'])
            if i.get('q') is None:
                stop('%s · %s 의 양이 비었습니다' % (w, i['n']))
            else:
                if i.get('u') not in UNITS or i['q'] <= 0 or i.get('q2', i['q'] + 1) <= i['q']:
                    stop('%s · %s 의 양이나 단위가 잘못됐습니다' % (w, i['n']))
                if i.get('by') not in ('video', 'ref', 'tool', 'std'):
                    stop('%s · %s 의 숫자에 근거 표시(by)가 없습니다' % (w, i['n']))
                if i['by'] == 'ref' and len(r.get('refs', [])) < 2:
                    stop('%s 의 참고 레시피가 두 곳보다 적습니다' % w)
                if i['by'] == 'video' and not (r.get('video') and r['video']['kind'] == 'recipe'):
                    stop('%s · %s 는 영상 근거인데 조리 영상이 없습니다' % (w, i['n']))
        vague = re.search(r'적당|약간|취향껏|넉넉', json.dumps([r['steps'], [i.get('note') for i in r['ings']]], ensure_ascii=False))
        if vague:
            stop('%s 에 ‘%s’ 같은 말이 있습니다. 큰술·ml·반 컵처럼 잴 수 있게 적으세요' % (w, vague.group()))
        fire = [i for i in r['ings'] if FUEL.match(i['n'])]
        if 'brazier' in r['gear'] and (len(fire) != 1 or bool(fire[0].get('fuel')) != (len(r['gear']) > 1)):
            stop('%s 는 화로대 요리라 숯이나 장작이 한 줄 있어야 합니다(다른 장비로도 되면 fuel 표시)' % w)
        if r.get('need') and r['need'] not in {x['id'] for x in rs}:
            stop('%s 가 먼저 만들라는 요리가 없습니다: %s' % (w, r['need']))
        if r.get('trend') and not (re.fullmatch(r'20\d\d-\d\d-\d\d', r['trend'].get('asof', '')) and r['trend'].get('why') and r['trend'].get('u')):
            stop('%s 의 유행 표시에 확인한 날짜·이유·출처가 없습니다' % w)
        if r.get('video') and r['video']['kind'] not in ('recipe', 'ref', 'mood', 'shop'):
            stop('%s 의 영상 구분이 잘못됐습니다' % w)
        if r.get('img'):
            if not os.path.exists(P(r['img']['src'])):
                stop('%s 의 사진 파일이 없습니다: %s' % (w, r['img']['src']))
            if not r['img'].get('credit'):
                stop('%s 의 사진 출처가 없습니다' % w)


def save(rs):
    """원본을 정해진 줄 모양으로 적는다."""
    for r in rs:
        if set(r) - set(KEYS):
            stop('%s 에 모르는 칸이 있습니다: %s' % (r.get('name'), set(r) - set(KEYS)))
    J = lambda x: json.dumps(x, ensure_ascii=False)
    L = [' {\n' + ',\n'.join('  "%s": %s' % (k, '[\n   ' + ',\n   '.join(J(x) for x in r[k]) + '\n  ]' if k in ('ings', 'steps') else J(r[k])) for k in KEYS if k in r) + '\n }' for r in rs]
    with open(P('assets', 'cook', 'recipes.json'), 'w', encoding='utf8', newline='') as f:
        f.write('[\n' + ',\n'.join(L) + '\n]\n')


def hot(i):
    return bool(HOT.search(i['n']) or ALCOHOL.search(i['n']))


def kid_ok(r):
    if 'raw' in r['flags'] or 'nokid' in r['flags']:
        return False
    return not any(hot(i) for i in r['ings'] if not i.get('opt'))


def facts(r, short=False):
    """카드의 한 줄: 시간 · 난이도, 집에서 준비할 것과 특별한 도구만 더한다"""
    sp = '' if short else next((t for t in SPECIAL if t in r['tools']), '')
    return [r['time'], r['level']] + (['집에서 준비'] if 'home' in r['flags'] else []) + ([sp + ' 필요'] if sp else [])


def tags(r):
    c = ['trend'] if r.get('trend') else []
    if r['min'] <= 15: c.append('fast')
    if r['level'] == '매우 쉬움': c.append('easy')
    if 'brazier' in r['gear']: c.append('fire')
    if kid_ok(r): c.append('kid')
    if {'soup', 'fire', 'winter'} & set(r['flags']) and 'summer' not in r['flags']: c.append('winter')
    need = [i['n'] for i in r['ings'] if not i.get('opt')]
    return c, [k for k, (_, rx) in enumerate(HAVE) if any(re.search(rx, n) and not re.search(r'소스|양갈비|떡갈비', n) for n in need)]


def tip(r):
    """재료 아래 한 줄: 근거에 양이 없던 것을 밝히고, 숟가락 크기를 알린다"""
    std = [i['n'] for i in r['ings'] if i['by'] == 'std' and not FUEL.match(i['n'])]
    us, out = {i['u'] for i in r['ings']}, []
    if std:
        c = ord(std[min(len(std), 4) - 1][-1]) - 0xAC00
        out.append(('%s 등은' % '·'.join(std[:3]) if len(std) > 4 else '·'.join(std) + ('은' if 0 <= c < 11172 and c % 28 else '는')) + ' 보통 쓰는 양이에요.')
    out.append('간은 맛을 보며 맞추세요.')
    sp = [t for t, u in (('1큰술 15ml', '큰술'), ('1작은술 5ml', '작은술'), ('1컵 200ml', '컵')) if u in us]
    return ' '.join(out + ([', '.join(sp) + ' 기준입니다.'] if sp else []))


def card(r, kit=None):
    c, h = tags(r)
    d = {'id': r['id'], 'name': r['name'], 'base': r['base'], 'meals': r['meals'], 'kind': r['kind'], 'main': r['main'], 'img': 1 if r.get('img') else 0,
         'sub': ' · '.join(facts(r)), 'c': c, 'h': h,
         'ings': [{k: v for k, v in (('n', i['n']), ('q', i.get('q')), ('q2', i.get('q2')), ('u', i.get('u')), ('g', GROUPS.index(i['g'])), ('opt', i.get('opt')), ('nb', i.get('nb')),
                   ('w', 1 if i.get('by') == 'tool' and i['u'] not in ('g', 'ml') else None), ('fuel', i.get('fuel')), ('hot', 1 if i.get('opt') and hot(i) else None)) if v is not None} for i in r['ings']]}
    if not kid_ok(r): d['nokid'] = 1
    if r.get('trend'): d['trend'] = r['trend']['asof']
    if r.get('need'): d['need'] = r['need']
    for f in ('summer', 'noauto'):
        if f in r['flags']: d[f] = 1
    text = ' '.join([r['name'], r['intro'], ' '.join(i['n'] for i in r['ings']), ' '.join(MEALS[m] for m in r['meals']), ' '.join(GEAR[g] for g in r['gear']), r['pair']['b'], (r.get('video') or {}).get('who', ''), r.get('alt', '')])
    text += ''.join(' ' + b for a, b in SYN.items() if a in text)
    pic = ('<span class="cdpic"><img src="%s" alt="" width="640" height="480" loading="lazy" decoding="async" data-near%s></span>' % (E(r['img']['src']), ' style="object-position:%s"' % E(r['img']['pos']) if r['img'].get('pos') else '')
           if r.get('img') else '<span class="cdpic none" aria-hidden="true"><i>%s</i></span>' % E(r['name']))
    if r.get('trend'):
        pic = pic[:-len('</span>')] + '<em class="cdhot">요즘 뜨는</em></span>'
    b = ['<p class="cdintro">%s</p>' % E(r['intro']), '<p class="cdfact">%s</p>' % E(' · '.join(facts(r, True) + ['도구 ' + r['tools']]))]
    warn = []
    if 'fire' in r['flags'] or 'brazier' in r['gear']:
        warn.append('불은 허용된 야영장에서 화로대로만 피우고, 텐트 안에서는 숯과 장작을 쓰지 마세요.')
    if r.get('warn'):
        warn.append(r['warn'])
    b.append('<div class="cdings"><p class="cdh">재료 <small>%s인분</small></p><ul>%s</ul></div>' % ('%g' % r['base'], ''.join(
        '<li><span>%s%s%s</span><b>%s</b></li>' % (E(i['n']), ' <em>선택</em>' if i.get('opt') else ' <em>화로대에 할 때</em>' if i.get('fuel') else '', ' <small>%s</small>' % E(i['note']) if i.get('note') else '', E(amount(i))) for i in r['ings'])))
    b.append('<p class="cdtip">%s</p>' % E(tip(r)))
    b.append('<div class="cdsteps"><p class="cdh">만드는 순서</p><ol>%s</ol></div>' % ''.join('<li>%s</li>' % E(s) for s in r['steps']))
    if warn:
        b.append('<p class="cdwarn">%s</p>' % E(' '.join(warn)))
    b.append('<p class="cdpair"><b>어울리는 술·음료</b> %s%s</p>' % (E(r['pair']['b']), ' — ' + E(r['pair']['t']) if r['pair'].get('t') else ''))
    src = []
    v = r.get('video')
    if v and v['kind'] == 'recipe':
        src.append('조리법은 %s 영상 기준입니다.' % E(v['who']))
    if len(r.get('refs', [])) == 1:
        src.append('만드는 방법은 공개 레시피를 참고했습니다: <a href="%s" target="_blank" rel="noopener noreferrer">%s</a>' % (E(r['refs'][0]['u']), E(r['refs'][0]['t'])))
    elif r.get('refs'):
        src.append('%s 공개 레시피를 대조해 적었습니다: %s' % ('빈 양은' if v and v['kind'] == 'recipe' else '재료와 양은', ', '.join('<a href="%s" target="_blank" rel="noopener noreferrer">%s</a>' % (E(x['u']), E(x['t'])) for x in r['refs'])))
    if v and v['kind'] != 'recipe':
        src.append({'mood': '영상은 분위기 참고용이고 재료와 순서가 다를 수 있어요.', 'shop': '영상은 파는 제품을 먹어 보는 후기입니다.'}.get(v['kind'], '영상은 같은 음식을 만드는 다른 영상이라 재료와 순서가 다를 수 있어요.'))
    if r.get('trend'):
        src.append('유행 근거 <a href="%s" target="_blank" rel="noopener noreferrer">%s</a> · %s (%s 기준).' % (E(r['trend']['u']), E(r['trend']['t']), E(r['trend']['why']), E(r['trend']['asof'])))
    if r.get('img'):
        cr = r['img']
        src.append('사진 ' + ('<a href="%s" target="_blank" rel="noopener noreferrer">%s</a>' % (E(cr['url']), E(cr['credit'])) if cr.get('url') else E(cr['credit'])))
    b.append('<p class="cdsrc">%s</p>' % '<br>'.join(src))
    if kit:
        ad = kit[0].startswith('https://link.coupang.com/')
        b.append('<p class="cdvid cdkit">%s<a href="%s" target="_blank" rel="noopener noreferrer %s">쿠팡에서 %s 보기</a></p>' % (
            '<small><b>광고</b> · 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</small>' if ad else '', E(cpurl(kit[0])), 'sponsored' if ad else 'nofollow', E(kit[1])))
    if v:
        b.append('<p class="cdvid"><a href="https://www.youtube.com/watch?v=%s" target="_blank" rel="noopener noreferrer">%s</a></p>' % (E(v['id']), {'recipe': '영상 보기', 'ref': '참고 영상 보기', 'mood': '분위기 영상 보기', 'shop': '제품 후기 영상 보기'}[v['kind']]))
    return ('<li class="item cdish" id="cook-%s" data-region="kr" data-tag="cook" data-text="%s" data-r="%s">'
            '<a class="cdcard" href="#cook-%s">%s<b class="cdname">%s</b><span class="cdmeta">%s</span></a><div class="cdbody" hidden>%s</div></li>') % (
        r['id'], E(text), E(json.dumps(d, ensure_ascii=False, separators=(',', ':'))), r['id'], pic, E(r['name']), E(d['sub']), ''.join(b))


def rows():
    with open(P('tools', 'coupang_links.csv'), encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def partner(x):
    u = (x['파트너스링크'] or '').strip()
    if u and not re.fullmatch(r'https://link\.coupang\.com/a/[A-Za-z0-9]+', u):
        stop('%s번 쿠팡 링크 형식이 이상합니다: %s' % (x['번호'], u))
    return u


def cp(x):
    """파트너스 링크가 있으면 그 주소, 없으면 일반 쿠팡 검색어(화면에서 검색 주소로 바꾼다). 검색어 링크는 수수료가 없다."""
    return partner(x) or urllib.parse.unquote(x['쿠팡주소'].split('/np/search?q=')[1])


def cpurl(v):
    return v if v.startswith('https://') else 'https://www.coupang.com/np/search?q=' + urllib.parse.quote(v)


def kits(ids):
    """요리 id → [밀키트·완제품 파트너스 링크나 쿠팡 검색어, 보일 이름]. 모든 요리에 한 줄씩 있어야 한다."""
    out = {}
    for x in rows():
        if x['종류'] != 'dish':
            continue
        if x['키'] not in ids or x['키'] in out:
            stop('%s번 쿠팡 줄의 요리 id 가 원본에 없거나 겹칩니다: %s' % (x['번호'], x['키']))
        m = re.search(r'(?:비슷|표시): (.+)$', x['메모'])
        out[x['키']] = [cp(x), m.group(1).strip() if m else '밀키트']
    if set(ids) - set(out):
        stop('쿠팡 dish 줄이 없는 요리: %s' % ', '.join(sorted(set(ids) - set(out))))
    return out


def links(names):
    """재료 이름 → 파트너스 링크나 쿠팡 검색어"""
    out = {}
    for x in rows():
        if x['종류'] == 'food' and not set(x['키'].split('/')) <= names:
            stop('%s번 쿠팡 줄의 재료 이름이 요리 원본에 없습니다: %s' % (x['번호'], x['키']))
        if x['종류'] not in ('food', 'need') or (x['종류'] == 'need' and not partner(x)):
            continue
        for n in [ALIAS.get(k, k) for k in x['키'].split('/')]:
            if n in names and (x['종류'] == 'food' or n not in out):
                out[n] = cp(x)
    if '참숯' in names and '숯' in out:
        out['참숯'] = out['숯']
    return out


def ver(p):
    return hashlib.md5(open(P(p), 'rb').read()).hexdigest()[:8]


def chips(kind, items, first=None):
    a = [(first[0], first[1], True)] if first else []
    a += [(k, t, False) for k, t in items]
    return ''.join('<button type="button" class="cdc" data-k="%s" data-v="%s" aria-pressed="%s">%s</button>' % (kind, k, 'true' if on else 'false', t) for k, t, on in a)


def hotlist(rs):
    """요즘 뜨는 음식: 유행 표시가 있는 요리만. 60일이 지난 것은 cook.js 가 화면에서 뺀다."""
    li = ''.join('<li data-t="%s"%s><a href="#cook-%s">%s<span><b>%s</b><small>%s · %s</small></span></a></li>' % (
        r['trend']['asof'], ' class="more"' if k >= 9 else '', r['id'],
        '<img src="%s" alt="" width="72" height="54" loading="lazy" decoding="async" data-near>' % E(r['img']['src']) if r.get('img') else '<i aria-hidden="true"></i>',
        E(r['name']), E(r['trend']['why']), E(r['trend']['t'])) for k, r in enumerate(rs))
    return f'''<div class="subsec" id="cook-hot"><h2>요즘 뜨는 음식</h2>
<p class="secdesc">숏폼 재생수와 검색량, 기사에서 유행이 확인된 것만 모았습니다. 누르면 캠핑장에서 만드는 법이 나옵니다.</p>
<ul class="hotl" id="cookHot">{li}</ul>
<button type="button" class="hotmore" id="cookHotMore"{'' if len(rs) > 9 else ' hidden'}>모두 보기</button></div>'''


def block(rs):
    n = len(rs)
    rs = sorted(rs, key=lambda r: (0 if r.get('img') else 1, r.get('rank', 50)))
    cp = links({i['n'] for r in rs for i in r['ings']})
    kt = kits({r['id'] for r in rs})
    return f'''<!--COOK--><nav class="subtabs" aria-label="캠핑 요리 안의 목록"><a href="#cook-plan">식단 짜기</a><a href="#cook-hot">요즘 뜨는</a><a href="#cook-all">요리 찾기</a><a href="#cook-kits">밀키트</a><a href="#cook-tools">도구·안전</a></nav>
<div class="subsec" id="cook-plan"><h2>이번 캠핑 뭐 해 먹지</h2>
<p class="secdesc">인원과 일정, 끼니를 고르면 메뉴를 채우고 장볼 것을 모아 드립니다.</p>
<div class="cpl" id="cookPlan">
<div class="cplset">
<div><p class="cpll" id="cplP">인원</p><div class="cpstep" role="group" aria-labelledby="cplP"><button type="button" data-step="-1" aria-label="한 명 줄이기">−</button><b data-people aria-live="polite">2명</b><button type="button" data-step="1" aria-label="한 명 늘리기">+</button></div></div>
<div><p class="cpll" id="cplT">일정</p><div class="cpseg" role="group" aria-labelledby="cplT"><button type="button" data-trip="1" aria-pressed="false">당일</button><button type="button" data-trip="2" aria-pressed="true">1박2일</button><button type="button" data-trip="3" aria-pressed="false">2박3일</button></div></div>
<div><p class="cpll" id="cplM">끼니</p><div class="cpseg" role="group" aria-labelledby="cplM"><button type="button" data-meal="morning" aria-pressed="true">아침</button><button type="button" data-meal="lunch" aria-pressed="false">점심</button><button type="button" data-meal="dinner" aria-pressed="true">저녁</button><button type="button" data-meal="snack" aria-pressed="true">안주</button><button type="button" data-meal="dessert" aria-pressed="false">간식</button></div></div>
<div><p class="cpll" id="cplK">함께 가는 사람</p><div class="cpseg" role="group" aria-labelledby="cplK"><button type="button" data-kid aria-pressed="false">아이와 함께</button></div></div>
<div class="cpdo"><button type="button" class="cpreset" data-reset>초기화</button><button type="button" class="cpgo" data-go>식단 짜기</button></div>
</div>
<div class="cplsv" id="cookSaves"></div>
<div class="cplbody"><div class="cplmeals" id="cookMeals"></div><div class="cplshop" id="cookShop"></div></div>
</div></div>
{hotlist([r for r in rs if r.get('trend')])}
<div class="subsec" id="cook-all"><h2>요리 찾기</h2>
<div class="cdf" id="cookFind">
<div class="cdfr" role="group" aria-label="끼니"><span>끼니</span>{chips('meal', [(k, MEALS[k]) for k in MEALS], ('all', '전체'))}</div>
<div class="cdfr" role="group" aria-label="조건"><span>조건</span>{chips('cond', COND)}</div>
<div class="cdfr" role="group" aria-label="있는 재료"><span>있는 재료</span>{chips('have', [(k, t) for k, (t, _) in enumerate(HAVE)])}</div>
</div>
<p class="cdcount" id="cookCount" aria-live="polite">요리 {n}가지</p>
<ul class="cdgrid" id="cookGrid">
{chr(10).join(card(r, kt.get(r['id'])) for r in rs)}
</ul>
<div class="cdempty" id="cookEmpty" hidden><p>조건에 맞는 요리가 없어요.</p><button type="button">조건 지우기</button></div>
<p class="note-line">재료 양은 영상에서 확인했거나 공개 레시피 두 곳 이상을 대조했습니다. 소금·후추·기름처럼 레시피에 양이 없거나 저마다 다른 것은 보통 쓰는 양으로 적고 요리마다 밝혔습니다. 1큰술은 15ml, 1작은술은 5ml, 1컵은 200ml입니다. 사진은 유튜브 공개 이미지와 이용이 허락된 사진이고 출처는 요리마다 적었습니다. 불은 허용된 야영장에서 화로대로만 피우고, 텐트 안에서는 숯과 장작을 쓰지 마세요.</p></div>
<dialog class="cdbox" id="cookBox" aria-labelledby="cookBoxT"></dialog>
<script>window.COOK_LINKS={json.dumps(cp, ensure_ascii=False, sort_keys=True).replace('</', '<' + chr(92) + '/')};window.COOK_KITS={json.dumps(kt, ensure_ascii=False, sort_keys=True)};</script>
<script src="assets/cook/plan.js?v={ver('assets/cook/plan.js')}" defer></script>
<script src="assets/cook/cook.js?v={ver('assets/cook/cook.js')}" defer></script>
<!--/COOK-->'''


def main():
    rs = json.load(open(P('assets', 'cook', 'recipes.json'), encoding='utf8'))
    check(rs)
    f = P('index.html')
    s = open(f, encoding='utf8', newline='').read()
    t, c = re.subn(r'<!--COOK-->.*?<!--/COOK-->', lambda m: block(rs), s, flags=re.S)
    if c != 1:
        stop('index.html 에서 요리 구간 표시를 찾지 못했습니다')
    if '--check' in sys.argv:
        print('같음' if t == s else '다름: python3 tools/build_cook.py 를 실행하세요')
        sys.exit(0 if t == s else 1)
    if t != s:
        open(f, 'w', encoding='utf8', newline='').write(t)
    print('요리 %d가지 · 사진 %d · 아이와 함께 %d' % (len(rs), sum(1 for r in rs if r.get('img')), sum(kid_ok(r) for r in rs)))


if __name__ == '__main__':
    main()
