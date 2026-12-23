/* 실행: 저장소 폴더를 http 로 연 뒤  node tools/tests/cook_page.test.js http://localhost:8766  (Playwright 필요) */
const { chromium } = require('playwright'); const assert = require('assert'); const C = require('../../assets/cook/plan.js');
const BASE = process.argv[2] || 'http://localhost:8766';
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const t = async (n, opt, f) => {
    const c = await b.newContext(Object.assign({ viewport: { width: 1280, height: 900 } }, opt)); const p = await c.newPage(); const er = [];
    p.on('pageerror', e => er.push(e.message)); p.on('response', r => { if (r.status() >= 400 && /cook/.test(r.url())) er.push(r.status() + ' ' + r.url()); });
    await p.route('**/rpc/record_visit', r => r.abort()); if (opt.init) await p.addInitScript(opt.init);
    try { await f(p, c); assert.deepEqual(er, []); console.log('ok  ' + n); } catch (e) { bad++; console.log('NG  ' + n + '\n    ' + String(e.message).slice(0, 500)); }
    await c.close();
  };
  const go = async (p, h) => { await p.goto(BASE + '/index.html' + h, { waitUntil: 'load' }); await p.waitForSelector('#cookMeals .cplmeal, #cookMeals .cplnew', { state: 'attached' }); await p.waitForTimeout(300); };
  const count = p => p.evaluate(() => [...document.querySelectorAll('.cdish')].filter(e => e.offsetParent).length);
  const slots = p => p.$$eval('.cplmeal', a => a.map(e => (e.querySelector('.cpln') || {}).textContent || null));

  await t('일정·인원 조합에서 오류와 중복이 없다', {}, async p => {
    await go(p, '#c-cook');
    const r = await p.evaluate(() => {
      const box = document.getElementById('cookPlan'), q = s => box.querySelector(s), out = [];
      const rs = Object.fromEntries([...document.querySelectorAll('.cdish')].map(l => { const r = JSON.parse(l.dataset.r); return [r.name, r]; }));
      for (const trip of [1, 2, 3]) for (let g = 0; g < 4; g++) for (const kid of [0, 1]) for (let n = 1; n <= 6; n++) {
        while (+q('[data-people]').textContent[0] < n) q('[data-step="1"]').click(); while (+q('[data-people]').textContent[0] > n) q('[data-step="-1"]').click();
        q(`[data-trip="${trip}"]`).click();
        if ((q('[data-kid]').getAttribute('aria-pressed') === 'true') !== !!kid) q('[data-kid]').click(); q('[data-go]').click();
        const names = [...box.querySelectorAll('.cpln')].map(e => e.textContent);
        if (new Set(names).size !== names.length) out.push('중복 ' + names);
        names.forEach(x => { const r = rs[x]; if (kid && r.nokid) out.push('아이 ' + x); if (r.noauto) out.push('자동제외 ' + x); });
        const tx = document.getElementById('cookShop').textContent; if (/NaN|undefined|null/.test(tx)) out.push('글자 ' + tx.slice(0, 80));
        if (box.querySelectorAll('.cplmeal').length !== [0, 2, 3, 8][trip]) out.push('끼니 수');
      } return out.slice(0, 5);
    }); assert.deepEqual(r, []);
  });
  await t('인원을 바꾸면 메뉴는 그대로, 양만 바뀐다. 다른 메뉴·빼기·더하기', {}, async p => {
    await go(p, '#c-cook'); const a = await slots(p), s1 = await p.textContent('#cookShop');
    await p.click('[data-step="1"]'); await p.click('[data-step="1"]'); assert.deepEqual(await slots(p), a); assert.notEqual(await p.textContent('#cookShop'), s1);
    await p.click('[data-next="0"]'); const c = await slots(p); assert.notEqual(c[0], a[0]); assert.deepEqual(c.slice(1), a.slice(1));
    await p.click('[data-del="1"]'); assert.equal((await slots(p)).length, 2);
    await p.click('.cpladd summary'); await p.selectOption('.cpladd select >> nth=1', 'dessert'); await p.click('[data-add]'); assert.equal((await slots(p)).length, 3);
  });
  await t('복사: 체크한 것은 빠지고 링크가 없다', { permissions: ['clipboard-read', 'clipboard-write'] }, async p => {
    await go(p, '#c-cook'); const n = await p.getAttribute('#cookShop input', 'data-have'); await p.click('#cookShop label >> nth=0'); await p.click('[data-copy]'); await p.waitForTimeout(100);
    const x = await p.evaluate(() => navigator.clipboard.readText()); assert(x.startsWith('[캠핑 장보기] 1박2일 · 2명\n첫째 날 저녁: ')); assert(!x.includes('- ' + n + ' ')); assert(!/http|쿠팡/.test(x)); assert(x.endsWith('캠핑놀이터 campnol.com'));
    assert.equal(await p.textContent('[data-copy]'), '복사했어요'); console.log(x.split('\n').map(l => '      ' + l).join('\n'));
  });
  await t('복사가 막히면 글을 골라 보여 준다', { init: () => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } }); document.execCommand = () => false; } }, async p => {
    await go(p, '#c-cook'); await p.click('[data-copy]'); await p.waitForTimeout(100); assert((await p.inputValue('.cpltext')).startsWith('[캠핑 장보기]')); assert(await p.isVisible('.cpltext'));
    assert(await p.evaluate(() => { const a = document.querySelector('.cpltext'); return a.selectionEnd - a.selectionStart === a.value.length; }));
  });
  await t('파트너스 링크가 있을 때만 광고 문구가 목록 위에 있고, 일반 검색 링크에는 광고 표시가 없다', { init: () => localStorage.setItem('campnol.cook.v1', '{"gear":["brazier"],"slots":[{"d":1,"m":"dinner","id":"tomahawk"}]}') }, async p => {
    await go(p, '#c-cook'); assert.equal(await p.$$eval('#cookShop li a', a => a.length && a.every(x => /^https:\/\/link\.coupang\.com\//.test(x.href) ? /sponsored/.test(x.rel) : /^https:\/\/www\.coupang\.com\/np\/search\?q=./.test(x.href) && !/sponsored/.test(x.rel))), true); assert.equal(await p.$$eval('#cookShop li', a => a.filter(x => !x.querySelector('a')).length), 0); assert(await p.isVisible('.cplshop .cplad')); assert(await p.evaluate(() => { const s = document.getElementById('cookShop'); return !!(s.querySelector('.cplad').compareDocumentPosition(s.querySelector('ul')) & 4); }));
    await p.click('[data-del="0"]'); assert.equal(await p.$$eval('#cookShop li a, .cplad', a => a.length), 0);
  });
  await t('다시 열어도 식단과 체크가 남는다', {}, async p => {
    await go(p, '#c-cook'); await p.click('[data-step="1"]'); await p.click('#cookShop label >> nth=0'); const a = await slots(p); await go(p, '#c-cook'); await p.reload(); await p.waitForSelector('.cplmeal', { state: 'attached' });
    assert.deepEqual(await slots(p), a); assert.equal(await p.textContent('[data-people]'), '3명'); assert.equal(await p.$$eval('#cookShop li.have', x => x.length), 1);
  });
  await t('저장이 막히거나 깨져도 동작한다', { init: () => { Storage.prototype.getItem = Storage.prototype.setItem = () => { throw new Error('막힘'); }; } }, async p => { await p.goto(BASE + '/index.html#c-cook'); await p.waitForSelector('.cplmeal', { state: 'attached' }); await p.click('.cpgo'); assert.equal((await slots(p)).length, 3); });
  await t('저장값이 깨졌을 때', { init: () => localStorage.setItem('campnol.cook.v1', '{"people":99,"slots":[{"d":1,"m":"dinner","id":"없는요리"}],"gear":"x"}') }, async p => { await go(p, '#c-cook'); assert.equal((await slots(p)).length, 3); });
  await t('거르기: 끼니·조건·재료, 0개면 지우기', {}, async p => {
    await go(p, '#c-cook'); const all = await count(p); assert(all >= 90);
    await p.click('.cdc[data-v="dessert"]'); const d = await count(p); assert.equal(d, await p.evaluate(() => [...document.querySelectorAll('.cdish')].filter(e => JSON.parse(e.dataset.r).meals.includes('dessert')).length)); assert(d > 3 && d < all / 2); assert.equal(await p.textContent('#cookCount'), `요리 ${d}가지`);
    await p.click('.cdc[data-v="trend"]'); assert((await count(p)) <= d); await p.click('.cdc[data-k="have"] >> nth=0'); assert.equal(await count(p), 0); await p.click('#cookEmpty button'); assert.equal(await count(p), all);
    await p.click('.cdc[data-k="have"] >> nth=3'); await p.click('.cdc[data-k="have"] >> nth=0'); const top = await p.evaluate(() => { const g = [...document.querySelectorAll('.cdish')].filter(e => e.offsetParent).sort((a, b) => a.style.order - b.style.order)[0]; return JSON.parse(g.dataset.r).h; }); assert(top.includes(0) && top.includes(3));
  });
  await t('전체 검색과 함께: 없는 말이어도 식단은 남고, 지우기로 돌아온다', {}, async p => {
    await go(p, '#c-cook'); await p.fill('#q', '삼겹살'); await p.waitForTimeout(400); const n = await count(p); assert.equal(n, await p.evaluate(() => [...document.querySelectorAll('.cdish')].filter(e => e.dataset.text.includes('삼겹살')).length)); assert(n > 3); assert.equal(await p.textContent('#cookCount'), `요리 ${n}가지`);
    await p.fill('#q', '없는말없는말'); await p.waitForTimeout(400); assert.equal(await count(p), 0); assert(await p.isVisible('#cookPlan')); await p.click('#cookEmpty button'); await p.waitForTimeout(400); assert((await count(p)) >= 90);
  });
  await t('상세 창: 열기, 인원, 담기, 뒤로 가기', {}, async p => {
    await go(p, '#c-cook'); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); await p.click('.cdcard[href="#cook-budae-jjigae"]'); assert(await p.isVisible('#cookBox')); assert.equal(await p.evaluate(() => location.hash), '#cook-budae-jjigae');
    const y = await p.evaluate(() => scrollY); await p.click('[data-s="1"]'); assert.equal(await p.textContent('[data-serv]'), '3명'); await p.goBack(); await p.waitForTimeout(200); assert(!(await p.isVisible('#cookBox'))); assert.equal(await p.evaluate(() => scrollY), y);
    await p.click('.cdcard[href="#cook-budae-jjigae"]'); await p.click('[data-put]'); await p.waitForTimeout(900); assert(!(await p.isVisible('#cookBox'))); assert((await slots(p)).includes('부대찌개')); assert.equal((await slots(p)).length, 3); assert.equal(await p.evaluate(() => location.hash), '#c-cook');
    await p.click('.cdcard[href="#cook-gambas"]'); await p.keyboard.press('Escape'); await p.waitForTimeout(200); assert(!(await p.isVisible('#cookBox'))); assert(!(await p.evaluate(() => document.documentElement.classList.contains('cdlock'))));
  });
  await t('요리 주소로 바로 들어오면 열리고, 뒤로 가면 목록이 보인다', {}, async p => {
    await go(p, '#cook-vongole'); assert(await p.isVisible('#cookBox')); assert.equal(await p.textContent('#cookBoxT'), '봉골레 파스타'); await p.goBack(); await p.waitForTimeout(300); assert(!(await p.isVisible('#cookBox'))); assert(await p.isVisible('#cookPlan'));
    assert((await p.url()).startsWith(BASE)); await p.click('.tabs a[href="#c-camp"]'); await p.waitForTimeout(200); assert(!(await p.isVisible('#cookPlan')));
  });
  await t('옛 주소와 다른 메뉴가 그대로 열린다', {}, async p => {
    for (const [h, s] of [['#cook-all', '#cookGrid'], ['#cook-kits', '#cook-kits .kit'], ['#cook-tools', '#cook-tools'], ['#cook', '#cookPlan'], ['#c-news', '#today'], ['#cal', '#cal'], ['#c-gear', '#c-gear'], ['#c-camp', '#c-camp'], ['#c-home', '#setup'], ['#today', '#today'], ['', '#cookPlan'], ['#home', '#home'], ['#c-trend', '#crew']]) { await p.goto('about:blank'); await p.goto(BASE + '/index.html' + h); await p.waitForTimeout(500); assert(await p.isVisible(s), h); }
  });
  await t('모든 사진이 열리고 휴대폰에서 옆으로 넘치지 않는다', { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true }, async p => {
    await go(p, '#c-cook'); const r = await p.evaluate(async () => { const a = [...document.querySelectorAll('.cdpic img')]; a.forEach(i => { i.loading = 'eager'; }); await Promise.all(a.map(i => i.decode().catch(() => 0))); return [a.length, a.filter(i => !i.naturalWidth).map(i => i.src), document.documentElement.scrollWidth, innerWidth]; });
    assert(r[0] >= 90); assert.deepEqual(r[1], []); assert(r[2] <= r[3], r[2] + '>' + r[3]);
  });
  await t('검색을 초기화하거나 Esc 로 지워도 개수가 맞는다', {}, async p => {
    await go(p, '#c-cook'); const all = await count(p), n = () => p.textContent('#cookCount');
    await p.fill('#q', '삼겹살'); await p.waitForTimeout(400); assert.notEqual(await n(), `요리 ${all}가지`); await p.evaluate(() => document.querySelector('#resetAll').click()); await p.waitForTimeout(400); assert.equal(await count(p), all); assert.equal(await n(), `요리 ${all}가지`);
    await p.fill('#q', '삼겹살'); await p.waitForTimeout(400); await p.press('#q', 'Escape'); await p.waitForTimeout(400); assert.equal(await n(), `요리 ${await count(p)}가지`);
  });
  await t('달리 부르는 이름으로도 찾는다', {}, async p => {
    await go(p, '#c-cook'); for (const [w, id] of [['머랭롤케이크', 'meringue-roll'], ['딸기모찌', 'fruit-mochi'], ['두쫀쿠', 'dubai-cookie'], ['달걀', 'gyeran-ppang'], ['쭈꾸미', 'jukkumi-bokkeum']]) { await p.fill('#q', w); await p.waitForTimeout(400); assert(await p.isVisible('#cook-' + id), w); }
  });
  await t('담기를 두 번 눌러도 한 번만 담기고, 열네 끼가 넘으면 알린다', {}, async p => {
    await go(p, '#c-cook'); await p.click('.cdcard[href="#cook-gambas"]'); await p.selectOption('#cookBox select', 'new'); await p.evaluate(() => { const b = document.querySelector('[data-put]'); b.click(); b.click(); }); await p.waitForTimeout(900); assert.equal((await slots(p)).length, 4);
    await p.click('.cpladd summary'); for (let i = 4; i < 14; i++) { await p.evaluate(() => document.querySelector('[data-add]').click()); } assert.equal((await slots(p)).length, 14); assert(await p.isDisabled('[data-add]')); assert(/14개까지/.test(await p.textContent('.cpladd')));
    await p.click('.cdcard[href="#cook-paella"]'); assert.equal(await p.$$eval('#cookBox option[value="new"]', a => a.length), 0);
  });
  await t('일정만 바꾸고 다시 열면 복사 제목은 짜 둔 식단 그대로다', { permissions: ['clipboard-read', 'clipboard-write'] }, async p => {
    await go(p, '#c-cook'); await p.click('[data-trip="3"]'); await p.reload(); await p.waitForSelector('.cplmeal', { state: 'attached' }); assert(await p.evaluate(() => document.getElementById('cookPlan').classList.contains('stale')));
    await p.click('[data-copy]'); await p.waitForTimeout(100); assert((await p.evaluate(() => navigator.clipboard.readText())).startsWith('[캠핑 장보기] 1박2일'));
  });
  await t('클립보드가 없으면 예전 방식으로 복사한다', { init: () => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); document.execCommand = c => { window.__c = c + String(getSelection()).length; return true; }; } }, async p => {
    await go(p, '#c-cook'); await p.click('[data-copy]'); await p.waitForTimeout(100); assert(/^copy/.test(await p.evaluate(() => window.__c))); assert.equal(await p.textContent('[data-copy]'), '복사했어요'); assert(!(await p.isVisible('.cpltext')));
  });
  await t('돔베라면은 콜라 수육을 먼저 만들라고 알린다', { init: () => localStorage.setItem('campnol.cook.v1', '{"gear":["burner"],"slots":[{"d":1,"m":"snack","id":"dombe-ramyeon"}]}') }, async p => { await go(p, '#c-cook'); assert(/콜라 수육 국물로/.test(await p.textContent('.cplpre'))); });
  await t('창을 못 띄우는 브라우저에서는 만드는 법을 그 자리에서 편다', { init: () => { delete HTMLDialogElement.prototype.showModal; } }, async p => {
    await go(p, '#c-cook'); await p.click('.cdcard[href="#cook-gambas"]'); assert(await p.isVisible('#cook-gambas .cdsteps'));
  });
  await t('완제품 링크는 모든 요리의 빼기 옆에 있고, 파트너스 링크에만 광고 표시가 따라온다', { init: () => localStorage.setItem('campnol.cook.v1', '{"gear":["burner"],"slots":[{"d":1,"m":"dinner","id":"budae-jjigae"},{"d":2,"m":"morning","id":"nurungji"}]}') }, async p => {
    await go(p, '#c-cook'); const r = await p.$$eval('.cplmeal', a => a.map(e => { const k = e.querySelector('.cplkit'); return k && [k.previousElementSibling.textContent, k.href, k.rel, k.target]; }));
    assert.equal(r[0][0], '빼기'); assert(/^https:\/\/link\.coupang\.com\/a\//.test(r[0][1]) && /sponsored/.test(r[0][2]) && r[0][3] === '_blank'); assert(/^https:\/\/www\.coupang\.com\/np\/search\?q=/.test(r[1][1]) && !/sponsored/.test(r[1][2])); assert(await p.isVisible('.cplmeals .cplad'));
    await p.click('[data-del="0"]'); assert.equal(await p.$$eval('.cplmeals .cplad', a => a.length), 0);
    await p.click('.cdcard[href="#cook-budae-jjigae"]'); assert(await p.isVisible('#cookBox .cdkit a')); assert(/광고/.test(await p.textContent('#cookBox .cdkit')));
  });
  await t('장보기는 요리 순이 기본이고, 종류 순으로 바꿔도 재료 수가 같다', {}, async p => {
    await go(p, '#c-cook'); const heads = () => p.$$eval('#cookShop .cplcat', a => a.map(e => e.textContent)), n = () => p.$$eval('#cookShop li', a => a.length), names = (await slots(p)).map(C.short), h = await heads(), c = await n();
    assert.deepEqual(h, names.filter(x => h.includes(x))); assert(h.length > 1); await p.click('[data-sort="kind"]'); assert.equal(await n(), c); assert((await heads()).every(x => [...C.GROUPS, '있으면 좋은 것'].includes(x)));
    await p.reload(); await p.waitForSelector('.cplmeal', { state: 'attached' }); assert.equal(await p.getAttribute('[data-sort="kind"]', 'aria-pressed'), 'true');
  });
  await t('비슷한 완제품은 이름을 밝혀 잇는다', { init: () => localStorage.setItem('campnol.cook.v1', '{"slots":[{"d":1,"m":"dinner","id":"coal-steak"},{"d":1,"m":"snack","id":"gambas"}]}') }, async p => {
    await go(p, '#c-cook'); assert.deepEqual(await p.$$eval('.cplkit', a => a.map(e => e.textContent)), ['찹스테이크 키트', '밀키트']);
  });
  await t('식단을 이름 붙여 저장하고 불러오고 덮어쓰고 지운다', {}, async p => {
    await go(p, '#c-cook'); const bar = '#cookSaves', opts = () => p.$$eval(bar + ' option', a => a.map(e => e.textContent)), say = () => p.textContent(bar + ' [role=status]'); assert.equal((await opts()).length, 0);
    await p.click('[data-step="1"]'); await p.click('#cookShop label >> nth=0'); const a = await slots(p), have = await p.$$eval('#cookShop li.have', x => x.length);
    await p.click('[data-sv="new"]'); await p.fill(bar + ' input', '겨울 "가족" <캠핑>'); await p.keyboard.press('Enter'); assert.equal((await opts()).length, 1); assert(/^겨울 "가족" <캠핑> · /.test((await opts())[0])); assert(/저장했어요/.test(await say()));
    await p.click('[data-step="1"]'); await p.click('[data-trip="3"]'); await p.click('.cpgo'); const c = await slots(p); assert.notDeepEqual(c, a);
    await p.click('[data-sv="new"]'); await p.fill(bar + ' input', ''); await p.click(bar + ' button[type=submit]'); assert(/^내 식단 /.test((await opts())[0])); assert.equal((await opts()).length, 2);
    await p.selectOption(bar + ' select', '1'); await p.click('[data-sv="load"]'); assert.deepEqual(await slots(p), a); assert.equal(await p.textContent('[data-people]'), '3명'); assert.equal(await p.$$eval('#cookShop li.have', x => x.length), have); assert.equal(await p.inputValue(bar + ' select'), '1');
    await p.reload(); await p.waitForSelector('.cplmeal', { state: 'attached' }); assert.deepEqual(await slots(p), a); assert.equal((await opts()).length, 2);
    await p.click('[data-next="0"]'); const d = await slots(p); await p.selectOption(bar + ' select', '1'); await p.click('[data-sv="over"]'); assert.equal((await opts()).length, 2); assert(!/덮어썼/.test(await say())); await p.click('[data-sv="over"]'); assert(/덮어썼어요/.test(await say())); assert(/^겨울/.test((await opts())[0]));
    await p.click('[data-reset]'); await p.click('[data-sv="load"]'); assert.deepEqual(await slots(p), d);
    await p.click('[data-sv="del"]'); assert.equal((await opts()).length, 2); await p.click('[data-sv="del"]'); assert.equal((await opts()).length, 1); await p.click('[data-sv="del"]'); await p.click('[data-sv="del"]'); assert.equal((await opts()).length, 0); assert.deepEqual(await slots(p), d);
  });
  await t('저장이 막힌 브라우저에서는 막혔다고 알린다', { init: () => { Storage.prototype.setItem = () => { throw new Error('막힘'); }; } }, async p => {
    await go(p, '#c-cook'); await p.click('[data-sv="new"]'); await p.keyboard.press('Enter'); assert(/저장이 막혀/.test(await p.textContent('#cookSaves [role=status]'))); assert.equal(await p.$$eval('#cookSaves option', a => a.length), 1);
  });
  await t('요즘 뜨는 음식: 아홉 가지만 먼저, 모두 보기, 누르면 상세가 열린다', {}, async p => {
    await go(p, '#cook-hot'); const vis = () => p.$$eval('#cookHot li', a => a.filter(e => e.offsetParent).length), all = await p.$$eval('#cookHot li', a => a.length); assert.equal(await vis(), Math.min(9, all));
    if (all > 9) { await p.click('#cookHotMore'); assert.equal(await vis(), all); }
    const n = await p.textContent('#cookHot li:last-child b'); await p.click('#cookHot li:last-child a'); assert.equal(await p.textContent('#cookBoxT'), n); await p.goBack(); await p.waitForTimeout(300); assert(!(await p.isVisible('#cookBox')));
  });
  await t('확인한 지 60일이 지난 유행은 저절로 빠지고, 다 지나면 칸이 사라진다', {}, async p => {
    await p.clock.setFixedTime(new Date('2027-01-10T12:00:00+09:00')); await go(p, '#c-cook'); const d = await p.$$eval('#cookHot li', a => a.map(e => e.dataset.t)); assert(d.every(x => new Date('2027-01-10T12:00:00+09:00') - new Date(x) <= 60 * 864e5));
    await p.clock.setFixedTime(new Date('2028-01-01T00:00:00+09:00')); await p.reload(); await p.waitForTimeout(700); assert(!(await p.isVisible('#cook-hot'))); assert.equal(await p.$$eval('.cdhot', a => a.length), 0);
  });
  await t('끼니를 켜고 끄면 그 끼니만 더하고 빠지며, 줄에서도 바꿀 수 있다', {}, async p => {
    await go(p, '#c-cook'); const kinds = () => p.$$eval('.cplmeal select.cpls', a => a.map(e => e.selectedOptions[0].textContent)), a = await slots(p); assert.deepEqual(await kinds(), ['저녁', '안주', '아침']);
    await p.click('[data-meal="lunch"]'); assert.deepEqual(await kinds(), ['점심', '저녁', '안주', '아침']); assert.deepEqual((await slots(p)).slice(1), a);
    await p.click('[data-meal="dessert"]'); assert.deepEqual(await kinds(), ['점심', '저녁', '안주', '간식', '아침']); await p.click('[data-meal="snack"]'); assert.deepEqual(await kinds(), ['점심', '저녁', '간식', '아침']);
    await p.selectOption('.cplmeal select >> nth=0', 'snack'); assert.deepEqual(await kinds(), ['저녁', '안주', '간식', '아침']); await p.reload(); await p.waitForSelector('.cplmeal', { state: 'attached' });
    assert.deepEqual(await kinds(), ['저녁', '안주', '간식', '아침']); assert.equal(await p.getAttribute('[data-meal="lunch"]', 'aria-pressed'), 'true');
    const ok = await p.evaluate(() => { const rs = Object.fromEntries([...document.querySelectorAll('.cdish')].map(l => { const r = JSON.parse(l.dataset.r); return [r.name, r]; })); return [...document.querySelectorAll('.cplmeal')].every(e => rs[e.querySelector('.cpln').textContent].meals.includes(e.querySelector('select').value)); }); assert(ok);
    await p.click('.cpgo'); assert.deepEqual(await kinds(), ['점심', '저녁', '간식', '아침']);
  });
  await t('거르기 끼니는 아침·점심·저녁·안주·간식 순이다', {}, async p => { await go(p, '#c-cook'); assert.deepEqual(await p.$$eval('.cdc[data-k="meal"]', a => a.map(e => e.textContent)), ['전체', '아침·해장', '점심', '저녁', '안주', '간식·디저트']); });
  await t('장보기마다 어느 요리에 쓰는지 나온다(종류 순)', {}, async p => {
    await go(p, '#c-cook'); await p.click('[data-sort="kind"]'); const names = (await slots(p)).map(C.short), from = await p.$$eval('#cookShop li small', a => a.map(e => e.textContent)); assert.equal(from.length, await p.$$eval('#cookShop li', a => a.length)); assert(from.every(x => x.split(' · ').every(n => names.includes(n))));
  });
  await t('초기화하면 아무것도 고르지 않은 상태가 되고, 요리 하나만 골라 만드는 법을 볼 수 있다', {}, async p => {
    const on = () => p.$$eval('#cookPlan .cplset [aria-pressed="true"]', a => a.map(e => e.textContent)), empty = async () => { assert.deepEqual(await on(), []); assert.equal((await slots(p)).length, 0); assert(await p.isVisible('#cplFind')); assert(await p.isDisabled('[data-sv="new"]')); };
    await go(p, '#c-cook'); await p.click('[data-step="1"]'); await p.click('[data-kid]'); await p.click('#cookShop label >> nth=0'); await p.click('[data-reset]'); await empty(); await p.reload(); await p.waitForSelector('#cplFind', { state: 'attached' }); await empty();
    await p.fill('#cplFind', '떡국'); await p.click('[data-one="tteokguk"]'); assert.deepEqual(await slots(p), ['떡국']); assert(await p.isVisible('.cplone .cdsteps li')); assert.equal(await p.$$eval('.cplday', a => a.length), 0); assert(!(await p.isDisabled('[data-sv="new"]')));
    await p.click('[data-reset]'); await p.fill('#cplFind', '없는말'); assert(/맞는 요리가 없어요/.test(await p.textContent('.cplhits')));
    await p.click('[data-meal="dinner"]'); assert.equal((await slots(p)).length, 1); assert.deepEqual(await on(), ['저녁']); assert(await p.isVisible('.cplone')); await p.click('[data-meal="snack"]'); assert.equal((await slots(p)).length, 2); assert.equal(await p.$$eval('.cplone', a => a.length), 0);
    await p.click('[data-reset]'); await p.click('[data-trip="3"]'); assert.deepEqual(await on(), ['2박3일', '아침', '점심', '저녁', '안주']); await p.click('[data-meal="lunch"]'); assert.equal((await slots(p)).length, 0); await p.click('.cpgo'); assert.equal((await slots(p)).length, 6);
    await p.click('[data-reset]'); await p.click('.cpgo'); assert.deepEqual(await on(), ['1박2일', '아침', '저녁', '안주']); assert.equal((await slots(p)).length, 3);
    await p.click('[data-reset]'); await p.click('.cdcard[href="#cook-gambas"]'); await p.click('[data-put]'); await p.waitForTimeout(800); assert.deepEqual(await slots(p), ['감바스 알 아히요']); assert(await p.isVisible('.cplone'));
  });
  await t('주소 없이 들어오면 요리가 첫 화면이고, 메뉴는 요리·세팅 순이다', {}, async p => {
    let n = 0; p.on('response', r => { if (/assets\/cook\/d\//.test(r.url())) n++; }); await p.goto(BASE + '/index.html'); await p.waitForSelector('.cplmeal'); await p.waitForTimeout(800); assert(n < 60, '첫 화면에서 받은 요리 사진 ' + n);
    assert.deepEqual((await p.$$eval('.tabs a', a => a.map(e => e.textContent.trim()))).slice(0, 3), ['홈 · 요리', '세팅', '소식·할인']); assert.equal(await p.textContent('.tabs a.is-active'), ' 홈 · 요리');
    await p.click('.tabs a[href="#c-home"]'); await p.waitForTimeout(400); assert(await p.isVisible('#setup')); assert(!(await p.isVisible('#cookPlan'))); await p.goBack(); await p.waitForTimeout(400); assert(await p.isVisible('#cookPlan'));
    await p.click('.tabs a[href="#c-news"]'); await p.waitForTimeout(400); assert(await p.isVisible('#today .htiles')); assert(await p.isVisible('#today .item')); assert(!(await p.isVisible('#cal')));
  });
  await b.close(); process.exit(bad ? 1 : 0);
})();
