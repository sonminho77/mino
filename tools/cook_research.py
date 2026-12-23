#!/usr/bin/env python3
"""새 요리를 쓸 때 근거를 모으는 도구(사이트에는 쓰이지 않는다). 받은 것은 /tmp/cook_research 에 둔다.
  python3 tools/cook_research.py recipes 닭볶음탕                       공개 레시피 10개의 인분·재료
  python3 tools/cook_research.py check 닭볶음탕 간장 5 큰술 2           '간장 5큰술(2인분)'이 1인당 절반~두 배 안에 드는 레시피 번호. 두 곳 이상이면 by:"ref"
  python3 tools/cook_research.py youtube 캠핑 닭볶음탕                  영상 id · 제목 · 채널 · 조회수
  python3 tools/cook_research.py frames <영상id> [...]                  영상의 공개 이미지(t 1 2 3)를 받아 한 장(frames.png)으로 붙인다
  python3 tools/cook_research.py photo <영상id>.<t|1|2|3> <요리id> [x0,y0,x1,y1]   잘라서 assets/cook/d/<요리id>.webp 로 저장(비율 0~1)
재료 칸은 정규식이다. 한 글자 재료는 '^물' 처럼 적는다. 레시피가 진짜 그 음식인지는 이름을 보고 직접 가린다."""
import json, os, re, subprocess, sys, time, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = '/tmp/cook_research/'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36'
SPOON3 = r'(?:T큰술|큰술|테이블스푼|Tbsp|TS|Ts|T|스푼|숟가락|숟갈|숟|술|밥숟가락)'
SPOON1 = r'(?:작은술|티스푼|tsp|ts|t)'


def get(u):
    return subprocess.run(['curl', '-sL', '-m', '25', '-H', 'Accept-Language: ko-KR', '-A', UA, u], capture_output=True).stdout.decode('utf8', 'ignore')


def recipes(q, n=10):
    f = W + 'r_' + re.sub(r'\W+', '_', q) + '.json'
    if os.path.exists(f):
        return json.load(open(f, encoding='utf8'))
    out = []
    for i in list(dict.fromkeys(re.findall(r'/recipe/(\d{5,8})', get('https://www.10000recipe.com/recipe/list.html?q=' + urllib.parse.quote(q)))))[:n]:
        time.sleep(.35)
        for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', get('https://www.10000recipe.com/recipe/' + i), re.S):
            try:
                d = json.loads(m, strict=False)
            except ValueError:
                continue
            if isinstance(d, dict) and d.get('@type') == 'Recipe':
                out.append({'id': i, 'name': d.get('name'), 'y': d.get('recipeYield'), 'ing': d.get('recipeIngredient') or []})
    json.dump(out, open(f, 'w', encoding='utf8'), ensure_ascii=False)
    return out


def conv(q, u):
    """단위 묶음과 값: g · ml(컵 200) · 작은술(sp) · 줌 · 나머지 개수(n)"""
    for rx, fam, k in ((r'[kK][gG]', 'g', 1000), (r'g|그램', 'g', 1), (r'근', 'g', 600), (r'L|리터', 'ml', 1000), (r'ml|mL|ML|cc', 'ml', 1), (r'종이컵', 'ml', 180), (r'컵', 'ml', 200),
                       (SPOON1 + r'(?![가-힣A-Za-z])', 'sp', 1), (SPOON3, 'sp', 3), (r'줌|주먹|움큼', '줌', 1)):
        if re.match(rx, u):
            return fam, q * k
    return 'n', q


def num(s):
    a, _, b = s.partition('/')
    return float(a) / float(b) if b else float(a)


def amount(s):
    m = re.search(r'(\d+(?:\.\d+)?(?:/\d+)?)\s*(?:[~\-]\s*(\d+(?:\.\d+)?(?:/\d+)?))?\s*([가-힣A-Za-z]*)', s)
    return conv((num(m[1]) + num(m[2] or m[1])) / 2, m[3]) if m else None


def check(q, rx, x, u, base):
    fam, v = conv(float(x), u)
    pp, seen, ok = v / float(base), [], []
    for r in recipes(q):
        y = re.search(r'\d+', str(r['y'] or ''))
        tot = 0
        for s in r['ing']:
            nm = re.split(r'\s\d|\s\(', s)[0]
            if y and re.search(rx, nm if len(nm) > 1 else s):
                a = amount(s[len(nm):] or s)
                tot += a[1] if a and a[0] == fam else 0
        if tot:
            p = tot / int(y[0])
            seen.append('%s %s → %s인분 %.4g%s' % (r['id'], r['name'][:20], base, p * float(base), {'sp': '작은술', 'n': '개'}.get(fam, fam)))
            if .5 <= pp / p <= 2:
                ok.append(r['id'])
    print('\n'.join(seen) or '그 단위로 적은 레시피가 없습니다')
    print('맞는 곳 %d / %d: %s  → by:"%s"' % (len(ok), len(seen), ' '.join(ok), 'ref' if len(ok) > 1 else 'std'))


def youtube(q):
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', get('https://www.youtube.com/results?search_query=' + urllib.parse.quote(q)), re.S)

    def walk(o):
        if isinstance(o, dict):
            v = o.get('videoRenderer')
            if v:
                print(v['videoId'], ''.join(t['text'] for t in v['title']['runs'])[:60], v.get('ownerText', {}).get('runs', [{}])[0].get('text', ''), v.get('viewCountText', {}).get('simpleText', ''), sep=' | ')
            for c in o.values():
                walk(c)
        elif isinstance(o, list):
            for c in o:
                walk(c)
    walk(json.loads(m[1])) if m else print('검색 결과를 읽지 못했습니다')


def frames(ids):
    from PIL import Image, ImageDraw
    sh = Image.new('RGB', (4 * 400, len(ids) * 240), 'white')
    d = ImageDraw.Draw(sh)
    for r, v in enumerate(ids):
        for c, (n, big, small) in enumerate((('t', 'maxresdefault', 'hqdefault'), ('1', 'maxres1', 'hq1'), ('2', 'maxres2', 'hq2'), ('3', 'maxres3', 'hq3'))):
            f = W + '%s.%s.jpg' % (v, n)
            for k in (big, small):
                if not (os.path.exists(f) and os.path.getsize(f)):
                    subprocess.run(['curl', '-sfL', '-m', '15', 'https://i.ytimg.com/vi/%s/%s.jpg' % (v, k), '-o', f])
            if os.path.exists(f) and os.path.getsize(f):
                im = Image.open(f).convert('RGB')
                sh.paste(im.resize((396, 223)), (c * 400, r * 240 + 14))
                d.text((c * 400, r * 240 + 1), '%s.%s %dx%d' % ((v, n) + im.size), fill='red')
    sh.save(W + 'frames.png')
    print(W + 'frames.png')


def photo(src, rid, box='0,0,1,1'):
    from PIL import Image
    im = Image.open(W + src + '.jpg').convert('RGB')
    x0, y0, x1, y1 = map(float, box.split(','))
    im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    im.thumbnail((880, 880), Image.LANCZOS)
    out = os.path.join(ROOT, 'assets', 'cook', 'd', rid + '.webp')
    im.save(out, 'WEBP', quality=80, method=6)
    print(out, im.size, os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    os.makedirs(W, exist_ok=True)
    a = sys.argv[1:]
    if not a or a[0] not in ('recipes', 'check', 'youtube', 'frames', 'photo') or len(a) < 2:
        sys.exit(__doc__)
    if a[0] == 'recipes':
        for r in recipes(' '.join(a[1:])):
            print(r['id'], r['name'], '|', r['y'], '|', ', '.join(r['ing']))
    elif a[0] == 'check':
        check(*a[1:6])
    elif a[0] == 'youtube':
        youtube(' '.join(a[1:]))
    elif a[0] == 'frames':
        frames(a[1:])
    else:
        photo(*a[1:])
