#!/usr/bin/env python3
"""중고 시세 갱신 도구 (캠핑놀이터).

매일 '중고 시세 갱신' 작업이 브라우저로 당근·번개장터·N플리마켓(구글 검색 결과) 실매물을 모아
listings JSON을 만들면, 이 스크립트가 모델명과 맞는 판매중 매물만 걸러 시세를 계산해
assets/tent-details.json · assets/gear-details.json 의 'used' 칸에 넣는다.

사용:
  python3 tools/used_merge.py next 40            # 오늘 조사할 모델 40개(한 번도 안 한 것 → 오래된 순) JSON 출력
  python3 tools/used_merge.py merge listings.json # 모은 매물 반영

listings.json 형식:
  {"date": "2026-12-11",
   "items": {"tent:6": {"q": "스노우피크 어메니티돔 M",
                        "daangn": [{"t": "제목", "p": 350000}],
                        "bunjang": [...], "flea": [...], "chocam": [...]}}

시세 계산: 제목이 모델명 핵심어를 모두 포함하고 제외어(구성품·삽니다·일괄 등)가 없는 매물만,
같은 제목·같은 가격 중복 제거, 신품가의 15%~130% 밖은 버림, 사분위 밖(IQR 1.5배) 이상치 제거 후
3건 이상이면 중앙값을 시세, 25~75% 구간을 범위로 쓴다. 3건 미만이면 기존 값을 그대로 둔다.
"""
import json, re, sys, os, statistics, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = {'tent': os.path.join(ROOT, 'assets', 'tent-details.json'), 'gear': os.path.join(ROOT, 'assets', 'gear-details.json')}
STATE = os.path.join(ROOT, 'tools', 'used_state.json')
EXCLUDE = ['구성품', '부품', '삽니다', '구해요', '구합니다', '구매합니다', '매입', '렌탈', '대여', '교환', '일괄', '세트', '+', '포함', '폴대만', '스킨만',
           '이너만', '이너텐트', '그라운드시트', '풋프린트', '매트', '커버', '케이스', '스커트', '수선', '고장', '파손', '부속', '스트링', '가이라인', '팩']
SRC_KO = {'daangn': '당근', 'bunjang': '번개장터', 'flea': 'N플리마켓', 'chocam': '초캠장터'}


def norm(s):
    return re.sub(r'[\s\-_/·.,()\[\]]+', '', str(s or '')).lower()


def won(n):
    return '{:,}원'.format(int(round(n / 1000.0) * 1000))


def load(g):
    with open(FILES[g], encoding='utf8') as f:
        return json.load(f)


def save(g, d):
    with open(FILES[g], 'w', encoding='utf8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))


def tokens(rec):
    """모델 핵심어: 모델명을 띄어쓰기로 나눈 조각(1글자 숫자/영문 사이즈도 유지). 브랜드는 한글·영문 중 하나만 있으면 된다."""
    name = rec.get('n') or ''
    toks = [norm(t) for t in re.split(r'\s+', name) if norm(t)]
    brands = [norm(rec.get('b')), norm(rec.get('be'))]
    return toks, [b for b in brands if b]


def match(title, toks, brands, must_brand):
    t = norm(title)
    if any(norm(x) in t for x in EXCLUDE if norm(x) and norm(x) not in ''.join(toks)):
        return False
    if not all(k in t for k in toks):
        return False
    if must_brand and brands and not any(b in t for b in brands):
        return False
    return True


def glued_siblings(toks, sib_toks):
    """띄어쓰기 없이 붙은 형제 모델(예: '로로' ↔ '로로M', '미드1' ↔ '울타미드1')을 거르는 규칙.
    (형제 모델 전체 이름들, 따로 떨어져 적힐 수 있는 영문 접미사들)을 돌려준다."""
    me = ''.join(toks)
    names, sufs = set(), set()
    for ot in sib_toks:
        other = ''.join(ot)
        if not me or other == me or me not in other:
            continue
        names.add(other)
        for a in toks:
            for b in ot:
                suf = b[len(a):] if b.startswith(a) else ''
                if re.fullmatch(r'[a-z0-9+]*[a-z][a-z0-9+]*', suf) and suf not in toks:
                    sufs.add(suf)      # '로로 텐트 M'처럼 떨어져 적힌 경우
    return names, sufs


def is_glued_sibling(title, names, sufs):
    t = norm(title)
    if any(n in t for n in names):
        return True
    low = str(title or '').lower()
    return any(re.search(r'(?<![a-z0-9])' + re.escape(x) + r'(?![a-z0-9])', low) for x in sufs)


def stats(prices, new):
    ps = sorted(prices)
    if new:
        ps = [p for p in ps if new * 0.15 <= p <= new * 1.3]
    if len(ps) >= 4:
        q1, q3 = statistics.quantiles(ps, n=4)[0], statistics.quantiles(ps, n=4)[2]
        iqr = q3 - q1
        ps = [p for p in ps if q1 - 1.5 * iqr <= p <= q3 + 1.5 * iqr]
    if len(ps) < 3:
        return None
    med = statistics.median(ps)
    q = statistics.quantiles(ps, n=4) if len(ps) >= 4 else [ps[0], med, ps[-1]]
    return med, q[0], q[2], len(ps)


def cmd_next(n):
    st = json.load(open(STATE)) if os.path.exists(STATE) else {}
    cand = []
    for g in ('tent', 'gear'):
        for k, r in load(g).items():
            key = g + ':' + k
            last = st.get(key, '')
            # 우선순위: 한 번도 안 한 것(텐트 먼저) → 오래된 순. 가격(신품가) 없는 것은 뒤로
            cand.append((last, 0 if r.get('priceNum') else 1, 0 if g == 'tent' else 1, key, (r.get('b') or '') + ' ' + (r.get('n') or '')))
    cand.sort()
    print(json.dumps([{'key': c[3], 'q': c[4].strip()} for c in cand[:n]], ensure_ascii=False))


def cmd_merge(path):
    data = json.load(open(path, encoding='utf8'))
    date = data.get('date') or datetime.date.today().isoformat()
    st = json.load(open(STATE)) if os.path.exists(STATE) else {}
    D = {'tent': load('tent'), 'gear': load('gear')}
    upd, kept = 0, 0
    # 같은 브랜드에서 이름이 더 긴 형제 모델(예: '카이텀2' ↔ '카이텀2 GT')의 추가 단어는 제외어로 쓴다
    sib = {}
    for g0 in D:
        for k0, r0 in D[g0].items():
            sib.setdefault(norm(r0.get('b')), []).append(tokens(r0)[0])
    for key, it in data.get('items', {}).items():
        g, k = key.split(':', 1)
        rec = D[g].get(k)
        if not rec:
            continue
        toks, brands = tokens(rec)
        extra = set()
        for ot in sib.get(norm(rec.get('b')), []):
            if len(ot) > len(toks) and all(t in ot for t in toks):
                extra.update(t for t in ot if t not in toks)
        sib_names, sib_sufs = glued_siblings(toks, sib.get(norm(rec.get('b')), []))
        must_brand = len(''.join(toks)) <= 4      # 모델명이 짧으면(예: '미드1') 브랜드도 제목에 있어야 인정
        prices, seen, cnt = [], set(), {}
        for src in ('daangn', 'bunjang', 'flea', 'chocam'):
            for L in it.get(src, []) or []:
                try:
                    p = int(L.get('p') or 0)
                except Exception:
                    continue
                if p <= 0 or not match(L.get('t', ''), toks, brands, must_brand):
                    continue
                if extra and any(e in norm(L.get('t')) for e in extra):
                    continue
                if is_glued_sibling(L.get('t'), sib_names, sib_sufs):
                    continue
                sig = (norm(L.get('t'))[:40], p)
                if sig in seen:
                    continue
                seen.add(sig)
                prices.append(p)
                cnt[src] = cnt.get(src, 0) + 1
        new = 0
        try:
            new = int(rec.get('priceNum') or 0)
        except Exception:
            new = 0
        s = stats(prices, new)
        st[key] = date
        if not s:
            kept += 1
            continue
        med, lo, hi, n = s
        rec['used'] = {'price': won(med), 'range': won(lo) + ' ~ ' + won(hi), 'count': n,
                       'vsNew': (str(int(round(med / new * 100))) + '%') if new else '',
                       'src': ' · '.join(SRC_KO[k2] + ' ' + str(v) for k2, v in cnt.items()), 'at': date}
        upd += 1
    for g in D:
        save(g, D[g])
    with open(STATE, 'w', encoding='utf8') as f:
        json.dump(st, f, ensure_ascii=False, indent=0)
    print('updated', upd, 'unchanged(<3건)', kept)


if __name__ == '__main__':
    if len(sys.argv) >= 2 and sys.argv[1] == 'next':
        cmd_next(int(sys.argv[2]) if len(sys.argv) > 2 else 40)
    elif len(sys.argv) >= 3 and sys.argv[1] == 'merge':
        cmd_merge(sys.argv[2])
    else:
        print(__doc__)
