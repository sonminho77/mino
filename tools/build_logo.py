#!/usr/bin/env python3
"""상단 로고(마크 + 캠핑놀이터 글자)를 계절마다 한 장씩 그린다.  사용법: python3 tools/build_logo.py   (pip: fonttools brotli shapely)
나오는 것: assets/season/logo-{spring,summer,autumn,winter}.svg, 마크만 있는 assets/icon/logo.svg·icon.svg (png 아이콘은 icon.svg 를 크기별로 저장한 것)
글자는 주아체(OFL, assets/font/OFL.txt)의 윤곽을 그대로 쓴다. 눈은 글자와 텐트의 하늘을 보는 면을 따라 쌓는다."""
import math, os, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
D = '#16261D'
MARK = (f'<path d="M27 5l5 8 5-8" fill="none" stroke="{D}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path d="M32 13 56 52H8Z" fill="{D}" stroke="{D}" stroke-width="9" stroke-linejoin="round"/>'
        '<path d="M32 29c5 7 9 14 9 21a3 3 0 0 1-3 3H26a3 3 0 0 1-3-3c0-7 4-14 9-21Z" fill="#FFE3B3"/>'
        '<path d="M32 37c4 4 6 7 6 10a6 6 0 0 1-12 0c0-2 1-4 2.500-5.500.5 1.500 1.200 2 2 2 .4-2.500.4-4.500 1.500-6.500Z" fill="#F0642D"/>').replace('00-', '-').replace('.500', '.5').replace('.200', '.2')
POLES, TENT = LineString([(27, 5), (32, 13), (37, 5)]).buffer(2.5), Polygon([(32, 13), (56, 52), (8, 52)]).buffer(4.5)
MARK_AREA = unary_union([POLES, TENT])
SCALE, X0, Y0 = 1.28, 0, 16                     # 마크 크기와 자리
BASE, SIZE, TX = 87, 84, 94                      # 글자 밑줄, 크기, 시작


def word(text):
    f = TTFont(P('assets', 'font', 'jua-campnol.woff2')); gs, cm, k = f.getGlyphSet(), f.getBestCmap(), SIZE / f['head'].unitsPerEm
    x, paths, areas = TX, [], []
    for ch in text:
        g = gs[cm[ord(ch)]]; t = (k, 0, 0, -k, x, BASE); s = SVGPathPen(gs, lambda v: ('%.1f' % v).rstrip('0').rstrip('.')); g.draw(TransformPen(s, t)); paths.append(s.getCommands())
        r = DecomposingRecordingPen(gs); g.draw(TransformPen(r, t)); rings, cur = [], []
        for op, a in r.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op in ('qCurveTo', 'curveTo'):
                if op == 'qCurveTo':
                    pts = list(a); on = []
                    for i in range(len(pts) - 1):
                        e = pts[-1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                        on.append((pts[i], e))
                    for c, e in on:
                        s0 = cur[-1]
                        for n in range(1, 9):
                            u = n / 8; cur.append(tuple((1 - u) ** 2 * s0[q] + 2 * u * (1 - u) * c[q] + u * u * e[q] for q in (0, 1)))
                else:
                    s0, (c1, c2, e) = cur[-1], a
                    for n in range(1, 9):
                        u = n / 8; cur.append(tuple((1 - u) ** 3 * s0[q] + 3 * u * (1 - u) ** 2 * c1[q] + 3 * u * u * (1 - u) * c2[q] + u ** 3 * e[q] for q in (0, 1)))
            elif op in ('closePath', 'endPath'): rings.append(cur)
        area = Polygon()
        for ring in rings:
            if len(ring) > 3: area = area.symmetric_difference(Polygon(ring).buffer(0))
        areas.append(area); x += g.width * k
    return ' '.join(paths), areas, x


def tops(area, step=.5, least=5):
    """하늘에서 내려다봤을 때 처음 닿는 면. 높이가 갑자기 달라지면 끊는다."""
    x0, y0, x1, y1 = area.bounds; run, out, x = [], [], x0 + .25
    while x < x1:
        hit = area.intersection(LineString([(x, y0 - 5), (x, y1 + 5)]))
        y = None if hit.is_empty else hit.bounds[1]
        if run and (y is None or abs(y - run[-1][1]) > 2.6):
            out.append(run); run = []
        if y is not None: run.append((x, y))
        x += step
    return [r for r in out + [run] if len(r) * step > least]


def snow(area, thick, seed):
    rnd, caps = random.Random(seed), []
    for r in tops(area, least=8.5):
        a, b = r[0][0], r[-1][0]; w = b - a
        if w < 11 and min(y for _, y in r) > area.bounds[1] + (area.bounds[3] - area.bounds[1]) * .45: continue   # 아래쪽 좁은 모서리는 건너뛴다
        ph, up, low = rnd.random() * 6, [], []
        t = min(thick, w * .5)
        for i, (x, y) in enumerate(r):
            e = min(x - a, b - x) / min(w / 2, 7.5); round_ = math.sqrt(max(0, 1 - (1 - min(1, e)) ** 2))
            j, k = max(0, i - 3), min(len(r) - 1, i + 3); slope = abs(r[k][1] - r[j][1]) / max(.5, r[k][0] - r[j][0]); thin = 1 if w < 16 else max(.34, 1 - slope / 2)   # 좁은 획은 둥글게
            up.append((x, y - t * round_ * thin * (.93 + .07 * math.sin(x / 5 + ph))))
            low.append((x, y + (2.4 + 1.9 * (1 + math.sin(x / 3.1 + ph)) * round_) * thin))
        body = Polygon(up + low[::-1]).buffer(0)
        body = body.buffer(1.1).buffer(-1.1)
        caps.append(body)
    return unary_union(caps)


def roof(area, poles):
    """텐트 지붕에 덮인 눈: 위쪽만 덮고 아랫단은 흘러내린 모양"""
    x0, y0, x1, y1 = area.bounds; cut = y0 + (y1 - y0) * .5
    edge = [(x0 - 9 + i, cut + 3.4 * math.sin(i / 4.1 + 1) + 1.6 * math.sin(i / 2.3)) for i in range(int(x1 - x0) + 19)]
    return area.buffer(2.6).intersection(Polygon([(x0 - 9, y0 - 20), (x1 + 9, y0 - 20)] + edge[::-1])).buffer(-1).buffer(1).difference(poles.buffer(.6))


def d_of(g):
    out = ''
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if p.is_empty: continue
        c = list(p.simplify(.12).exterior.coords)[:-1]; n = len(c); mid = lambda i: ((c[i % n][0] + c[(i + 1) % n][0]) / 2, (c[i % n][1] + c[(i + 1) % n][1]) / 2)
        out += 'M%.1f %.1f' % mid(0) + ''.join('Q%.1f %.1f %.1f %.1f' % (*c[i % n], *mid(i)) for i in range(1, n + 1)) + 'Z'
    return out


def deco(kind, area, seed):
    """봄꽃·잎·단풍: 윗면 몇 곳에 얹는다."""
    rnd, s = random.Random(seed), ''; runs = [r for r in tops(area) if r[-1][0] - r[0][0] > 9]
    for n, r in enumerate(runs):
        if n % 2: continue
        x, y = r[int(len(r) * rnd.uniform(.3, .7))]; a = rnd.uniform(-30, 30); k = rnd.uniform(.85, 1.15)
        if kind == 'spring':
            pet = ''.join(f'<ellipse cx="0" cy="-4" rx="2.6" ry="3.6" transform="rotate({i * 72})"/>' for i in range(5)); g = f'<g fill="{rnd.choice(["#EFA9B6", "#F5C3CB"])}">{pet}</g><circle r="1.7" fill="#F6D77A"/>'
        elif kind == 'summer':
            g = '<path d="M0 0C-9-1-12-8-11-13-4-12 0-7 0 0Z" fill="#4E9A72"/><path d="M0 0C8-1 11-6 11-11 4-11 0-6 0 0Z" fill="#7DBB92"/>'
        else:
            c = rnd.choice(['#D8792E', '#C4532A', '#E3A53C']); g = f'<path d="M0 1C-7-2-8-8-6-14-2-13 5-8 0 1ZM0 1C1-6 6-10 11-10 11-5 7 0 0 1Z" fill="{c}"/>'
        s += f'<g transform="translate({x:.1f} {y - 1.5:.1f}) rotate({a:.0f}) scale({k:.2f})">{g}</g>'
    return s


def main():
    from shapely.affinity import affine_transform
    path, letters, end = word('캠핑놀이터'); at = lambda g: affine_transform(g, [SCALE, 0, 0, SCALE, X0, Y0]); mark = at(MARK_AREA); H = 104; W = round(end + 6)
    head = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 {W + 4} {H}">'
    base = f'<g transform="translate({X0} {Y0}) scale({SCALE})">{MARK}</g><path d="{path}" fill="{D}"/>'
    for k in ('spring', 'summer', 'autumn', 'winter'):
        if k == 'winter':
            caps = unary_union([roof(at(TENT), at(POLES))] + [snow(a, 8.5, 11 + n) for n, a in enumerate(letters)])
            top = f'<path d="{d_of(caps)}" fill="#fff" stroke="#A9BFD0" stroke-width="1.5" stroke-linejoin="round"/>'
        else:
            top = deco(k, unary_union([mark] + letters), {'spring': 3, 'summer': 8, 'autumn': 5}[k])
        open(P('assets', 'season', f'logo-{k}.svg'), 'w', encoding='utf8').write(head + base + top + '</svg>\n')
    open(P('assets', 'icon', 'logo.svg'), 'w', encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{MARK}</svg>\n')
    open(P('assets', 'icon', 'icon.svg'), 'w', encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FFF7EA"/><g transform="translate(8 9.5) scale(.75)">{MARK}</g></svg>\n')
    print('로고 폭', W + 4, '높이', H)


if __name__ == '__main__':
    main()
