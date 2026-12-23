/* 실행: 저장소 폴더를 http 로 연 뒤  node tools/tests/season_page.test.js http://localhost:8766 [화면을 저장할 폴더]  (Playwright 필요) */
const { chromium } = require('playwright'); const assert = require('assert');
const BASE = process.argv[2] || 'http://localhost:8766', OUT = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const open = async (iso, w, h) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'Asia/Seoul' }), p = await c.newPage(), got = [], er = [];
    p.on('response', r => { if (/assets\/season\//.test(r.url())) got.push(r.status() + r.url().match(/season\/([\w-]+)\.svg/)[1]); }); p.on('pageerror', e => er.push(e.message));
    await p.route('**/rpc/record_visit', r => r.abort()); await p.clock.setFixedTime(new Date(iso)); await p.goto(BASE + '/index.html'); await p.waitForTimeout(900);
    return { c, p, got, er };
  };
  const t = async (n, f) => { try { await f(); console.log('ok  ' + n); } catch (e) { bad++; console.log('NG  ' + n + '\n    ' + e.message); } };
  await t('3·6·9·12월 1일에 바뀌고 그 계절 그림만 받는다', async () => {
    for (const [d, s] of [['2027-02-28T23:59', 'winter'], ['2027-03-01T00:00', 'spring'], ['2027-05-31T23:59', 'spring'], ['2027-06-01T00:00', 'summer'], ['2027-08-31T23:59', 'summer'], ['2027-09-01T00:00', 'autumn'], ['2027-11-30T23:59', 'autumn'], ['2026-12-01T00:00', 'winter'], ['2027-01-15T12:00', 'winter']]) {
      const { c, p, got, er } = await open(d + ':00+09:00', 1280, 800); assert.equal(await p.evaluate(() => document.documentElement.dataset.season), s, d); assert.deepEqual(got.sort(), ['200' + s, '200logo-' + s].sort(), d); assert.deepEqual(er, []); await c.close();
    }
  });
  await t('글씨와 풍경이 겹치지 않고 옆으로 넘치지 않으며 선택된 메뉴 글씨가 잘 보인다', async () => {
    for (const [s, d] of [['spring', '2027-04-10'], ['summer', '2027-07-10'], ['autumn', '2027-10-10'], ['winter', '2027-01-10']]) for (const [w, h] of [[360, 740], [390, 820], [768, 900], [1280, 800], [1920, 1000], [2560, 1200]]) {
      const { c, p } = await open(d + 'T12:00:00+09:00', w, h);
      const r = await p.evaluate(() => {
        const H = document.querySelector('.hero').getBoundingClientRect(), k = document.querySelector('.heroinfo').getBoundingClientRect(), a = document.querySelector('.tabs a.is-active'), m = getComputedStyle(a).backgroundColor.match(/\d+/g).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
        return { gap: H.bottom - parseFloat(getComputedStyle(document.querySelector('.hero'), '::before').height) - k.bottom, over: document.documentElement.scrollWidth - innerWidth, con: 1.05 / (.2126 * m[0] + .7152 * m[1] + .0722 * m[2] + .05) };
      });
      assert(r.gap > -2 && r.over <= 0 && r.con > 4.5, s + w + JSON.stringify(r));
      if (OUT) await p.screenshot({ path: `${OUT}/t_${s}_${w}.png` });
      await c.close();
    }
  });
  await b.close(); process.exit(bad ? 1 : 0);
})();
