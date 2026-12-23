/* 실행: node tools/tests/support.test.js http://localhost:8766 [그림 폴더] */
const { chromium } = require('playwright'); const assert = require('assert'); const BASE = process.argv[2] || 'http://localhost:8766', DIR = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const t = async (n, cfg, f, vp) => { const p = await b.newPage({ viewport: vp || { width: 1280, height: 900 } }); await p.route('**/rpc/record_visit', r => r.abort()); if (cfg) await p.addInitScript(c => { window.SUPPORT = c; }, cfg); await p.goto(BASE + '/index.html'); await p.waitForTimeout(500); try { await f(p); console.log('ok  ' + n); } catch (e) { bad++; console.log('NG  ' + n + '\n    ' + e.message.slice(0, 300)); } await p.close(); };
  const btn = p => p.$$eval('footer .fnav button', a => a.length);
  await t('주소가 없으면 나오지 않는다', { kakao: '', coffee: '', people: ['가'] }, async p => assert.equal(await btn(p), 0));
  await t('모르는 주소는 쓰지 않는다', { kakao: 'javascript:alert(1)', coffee: 'https://buymeacoffee.com.evil.kr/x' }, async p => assert.equal(await btn(p), 0));
  await t('있는 것만 나오고, 명단이 비면 숫자도 없다', { kakao: 'https://qr.kakaopay.com/test', coffee: '' }, async p => { await p.click('footer .fnav button'); assert.equal(await p.$$eval('.sprow', a => a.length), 1); assert(!/후원해 주신/.test(await p.textContent('.spbox'))); await p.keyboard.press('Escape'); assert(!(await p.isVisible('.spbox'))); });
  await t('창이 열리고 닫힌다', { kakao: 'https://qr.kakaopay.com/test', coffee: 'https://buymeacoffee.com/test', people: ['예시 1', '<b>예시 2</b>'] }, async p => { await p.click('footer .fnav button'); assert.equal(await p.$$eval('.sprow', a => a.length), 2); assert(/후원해 주신 분들 · 2/.test(await p.textContent('.spbox'))); assert.equal(await p.$$eval('.sppl b', a => a.length), 0); if (DIR) await p.screenshot({ path: DIR + '/support.png' }); await p.click('.spbox > button'); assert(!(await p.isVisible('.spbox'))); }, { width: 390, height: 800 });
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
