#!/usr/bin/env python3
"""tools/coupang_links.csv 의 빈 '파트너스링크' 칸을 쿠팡 파트너스 공식 API(딥링크)로 채운다.
사용법: COUPANG_ACCESS_KEY=… COUPANG_SECRET_KEY=… python3 tools/coupang_api.py [종류 …]   예) … coupang_api.py dish food
  --list 를 붙이면 부르지 않고 채울 줄만 보여 준다. 채운 뒤에는 python3 tools/apply_coupang.py 로 사이트에 넣는다.
키는 쿠팡 파트너스 → 추가기능 → 파트너스 API 에서 받는다. 환경 변수로만 읽고 어디에도 적지 않는다(저장소에 올리지 말 것).
한 번 부를 때 주소 20개씩 보내고, 한 번 실행에 최대 40번만 부른다(공식 안내: 딥링크는 1시간 100번까지, 넘기면 24시간 막힌다).
API 키는 파트너스 최종 승인(누적 판매 15만 원 이상 뒤 심사)이 나야 발급된다. 그 전에는 파트너스 사이트의 ‘간편 링크 만들기’로 하나씩 만들어 CSV 에 넣는다."""
import csv, hashlib, hmac, json, os, re, sys, time, urllib.error, urllib.request
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coupang_links.csv')
HOST, PATH = 'https://api-gateway.coupang.com', '/v2/providers/affiliate_open_api/apis/openapi/v1/deeplink'
SIZE, CALLS = 20, 40


def sign(method, path, access, secret, now=None):
    d = time.strftime('%y%m%dT%H%M%SZ', now or time.gmtime())
    p, _, q = path.partition('?')
    s = hmac.new(secret.encode(), (d + method + p + q).encode(), hashlib.sha256).hexdigest()
    return 'CEA algorithm=HmacSHA256, access-key=%s, signed-date=%s, signature=%s' % (access, d, s)


def deeplink(urls, access, secret):
    r = urllib.request.Request(HOST + PATH, json.dumps({'coupangUrls': urls}).encode(), {'Content-Type': 'application/json;charset=UTF-8', 'Authorization': sign('POST', PATH, access, secret)})
    try:
        with urllib.request.urlopen(r, timeout=30) as f:
            d = json.load(f)
    except urllib.error.HTTPError as e:
        sys.exit('쿠팡이 거절했습니다(%d). 401 이면 키나 시계, 403 이면 API 사용 승인을 확인하세요.' % e.code)
    if str(d.get('rCode')) != '0':
        print('  실패: %s' % d.get('rMessage')); return {}
    return {x['originalUrl']: x['shortenUrl'] for x in d.get('data') or [] if re.fullmatch(r'https://link\.coupang\.com/a/[A-Za-z0-9]+', x.get('shortenUrl') or '')}


def main():
    kinds = [a for a in sys.argv[1:] if not a.startswith('-')]
    with open(F, encoding='utf-8-sig', newline='') as f:
        rd = csv.DictReader(f); head, rows = rd.fieldnames, list(rd)
    todo = [r for r in rows if not r['파트너스링크'].strip() and r['쿠팡주소'].startswith('https://www.coupang.com/') and (not kinds or r['종류'] in kinds)]
    if '--list' in sys.argv:
        for r in todo: print(r['번호'], r['종류'], r['이름'])
        print('채울 줄', len(todo)); return
    access, secret = os.environ.get('COUPANG_ACCESS_KEY', ''), os.environ.get('COUPANG_SECRET_KEY', '')
    if not access or not secret:
        sys.exit('환경 변수 COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY 가 없습니다.')
    done = 0
    for k in range(0, min(len(todo), SIZE * CALLS), SIZE):
        part = todo[k:k + SIZE]
        got = deeplink([r['쿠팡주소'] for r in part], access, secret)
        for r in part:
            if r['쿠팡주소'] in got:
                r['파트너스링크'] = got[r['쿠팡주소']]; done += 1
        with open(F, 'w', encoding='utf-8-sig', newline='') as f:      # 중간에 멈춰도 받은 것은 남긴다
            w = csv.DictWriter(f, head, lineterminator='\r\n'); w.writeheader(); w.writerows(rows)
        time.sleep(2)
    print('채움 %d · 남음 %d' % (done, len(todo) - done))


if __name__ == '__main__':
    main()
