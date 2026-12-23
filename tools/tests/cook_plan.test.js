/* 실행: node tools/tests/cook_plan.test.js */
const assert = require('assert');
const C = require('../../assets/cook/plan.js');
const t = (n, f) => { try { f(); console.log('ok  ' + n); } catch (e) { console.log('NG  ' + n + '\n    ' + e.message); process.exitCode = 1; } };
const R = (id, base, ings, x) => Object.assign({ id, name: id, base, ings, meals: ['dinner'], gear: ['burner'], main: 'pork', img: 1 }, x);
const one = (l, n) => l.find(i => i.n === n);
const ing = (n, q, u, g, x) => Object.assign({ n, q, u, g: g || '채소·과일' }, x);

t('인원 비례 뒤 g 은 50 단위로 올리고 1000 이상은 kg', () => {
  const l = C.merge([{ r: R('a', 2, [ing('삼겹살', 600, 'g', '정육·해산')]), serv: 4 }]);
  assert.equal(one(l, '삼겹살').text, '1.2kg');
  assert.equal(one(C.merge([{ r: R('a', 2.5, [ing('통삼겹', 800, 'g')]), serv: 1 }]), '통삼겹').text, '350g');
  assert.equal(one(C.merge([{ r: R('a', 2, [ing('고기', 200, 'g')]), serv: 2 }]), '고기').text, '200g');
});
t('요리별로 올리지 않고 합친 뒤에 올린다', () => {
  const a = R('a', 2, [ing('양파', .5, '개')]), b = R('b', 2, [ing('양파', .5, '개')]);
  assert.equal(one(C.merge([{ r: a, serv: 2 }, { r: b, serv: 2 }]), '양파').text, '1개');
  assert.equal(one(C.merge([{ r: a, serv: 3 }]), '양파').text, '1개');
});
t('소수 오차로 하나 더 사지 않는다', () => {
  const r = [1, 2, 3].map(i => ({ r: R('r' + i, 3, [ing('대파', 1, '대')]), serv: 1 }));
  assert.equal(one(C.merge(r), '대파').text, '1대');
});
t('양이 범위면 장보기는 큰 쪽', () => {
  assert.equal(one(C.merge([{ r: R('a', 2, [ing('소시지', 4, '개', '', { q2: 5 })]), serv: 2 }]), '소시지').text, '5개');
});
t('단위가 다르면 나란히, 작은술은 큰술로 바꿔 합친다', () => {
  const l = C.merge([{ r: R('a', 2, [ing('양파', 1, '개'), ing('설탕', 1, '큰술')]), serv: 2 }, { r: R('b', 2, [ing('양파', 200, 'g'), ing('설탕', 3, '작은술')]), serv: 2 }]);
  assert.equal(one(l, '양파').text, '1개 + 200g');
  assert.equal(one(l, '설탕').text, '2큰술');
  assert.equal(one(C.merge([{ r: R('c', 2, [ing('소금', 1, '작은술')]), serv: 2 }]), '소금').text, '1작은술');
});
t('큰술과 ml 가 섞이면 ml 로 합친다', () => {
  const a = R('a', 2, [ing('간장', 100, 'ml')]), b = R('b', 2, [ing('간장', 2, '큰술')]), c = R('c', 2, [ing('간장', 3, '작은술')]);
  assert.equal(one(C.merge([{ r: a, serv: 2 }, { r: b, serv: 2 }]), '간장').text, '150ml');
  assert.equal(one(C.merge([{ r: b, serv: 2 }, { r: c, serv: 2 }]), '간장').text, '3큰술');
});
t('모든 재료에 양이 있고 적당히·약간 같은 말이 없다', () => {
  const rs = JSON.parse(require('fs').readFileSync(__dirname + '/../../assets/cook/recipes.json', 'utf8'));
  rs.forEach(r => r.ings.forEach(i => { assert(i.q > 0 && i.u, r.name + ' ' + i.n); [1, 2, 3, 6].forEach(n => assert(/\d/.test(C.amount(i, n, r.base)) && !/NaN|undefined/.test(C.amount(i, n, r.base)), r.name + ' ' + i.n)); }));
  assert(!/적당히/.test(JSON.stringify(rs)));
  C.basket(rs, { people: 3 }, rs.map(r => ({ id: r.id }))).forEach(i => assert(/\d/.test(i.text) && !/NaN|undefined/.test(i.text), i.n));
});
t('저장한 식단: 이름이 겹치면 번호, 깨진 값은 버린다', () => {
  const at = Date.parse('2026-12-23T12:00:00'), o = { people: 3, trip: 2, meals: null, kid: false, have: ['소금'], shown: 2, slots: [{ d: 1, m: 'dinner', id: 'x', extra: 1 }] };
  assert.equal(C.named([], '', at), '내 식단 12/23'); assert.equal(C.named([{ name: '내 식단 12/23' }], ' ', at), '내 식단 12/23 (2)');
  assert.equal(C.named([{ name: 'a' }, { name: 'a (2)' }], 'a', at), 'a (3)');
  const v = C.snap(o, '겨울', at); o.slots[0].id = 'y'; o.have.push('물'); assert.equal(v.slots[0].id, 'x'); assert.deepEqual(v.have, ['소금']);
  assert.deepEqual(C.saves('{'), []); assert.deepEqual(C.saves('{"a":1}'), []); assert.deepEqual(C.saves(null), []);
  assert.equal(C.saves(JSON.stringify([v, null, { name: 1 }, { name: 'z' }])).length, 1);
  assert.equal(C.saves(JSON.stringify(Array(50).fill(v))).length, C.KEEP);
});
t('물과 만들어 둔 국물은 장보기에서 빠진다', () => {
  assert.equal(C.merge([{ r: R('a', 2, [ing('물', 500, 'ml', '', { nb: 1 })]), serv: 2 }]).length, 0);
});
t('선택 재료는 따로, 다른 요리에 꼭 필요하면 한 줄로 합친다', () => {
  const a = R('a', 2, [ing('레몬', 1, '개', '', { opt: 1 })]), b = R('b', 2, [ing('레몬', 1, '개')]);
  assert.equal(one(C.merge([{ r: a, serv: 2 }]), '레몬').opt, true);
  const l = C.merge([{ r: a, serv: 2 }, { r: b, serv: 2 }]);
  assert.equal(l.length, 1); assert.equal(l[0].opt, false); assert.equal(l[0].text, '2개');
});
t('묶음 순서', () => {
  const l = C.merge([{ r: R('a', 2, [ing('쌈장', 1, '큰술', '양념·기타'), ing('두부', 1, '모', '가공·유제품·면'), ing('대파', 1, '대'), ing('닭', 1, '마리', '정육·해산')]), serv: 2 }]);
  assert.deepEqual(l.map(x => x.n), ['닭', '대파', '두부', '쌈장']);
});
t('상세 표시는 분수', () => {
  const f = (i, s, b) => C.amount(i, s, b);
  assert.equal(f(ing('두부', .5, '모'), 2, 2), '1/2모');
  assert.equal(f(ing('두부', .5, '모'), 3, 2), '3/4모');
  assert.equal(f(ing('감자', 1, '개'), 3, 2), '1과 1/2개');
  assert.equal(f(ing('소시지', 4, '개', '', { q2: 5 }), 2, 2), '4~5개');
  assert.equal(f(ing('육수', 800, 'ml'), 4, 2), '1.6L');
  assert.equal(f(ing('고춧가루', 2, '큰술'), 1, 2), '1큰술');
  assert.equal(f(ing('소금', 1, '작은술'), 1, 6), '1/4작은술');
});

const pool = [];
['dinner', 'snack', 'morning', 'lunch'].forEach((m, i) => { for (let k = 0; k < 6; k++) pool.push(R(m + k, 2, [], { meals: [m], main: ['pork', 'beef', 'chicken', 'sea', 'etc', 'pork'][k], gear: [['burner'], ['griddle'], ['brazier'], ['burner', 'griddle'], ['burner'], ['none']][k] })); });
const O = x => Object.assign({ people: 2, trip: 2, kid: false, month: 12 }, x);
t('일정별 끼니 수', () => {
  assert.deepEqual(C.pick(pool, O({ trip: 1 }), 1).map(s => s.d + s.m), ['1lunch', '1snack']);
  assert.deepEqual(C.pick(pool, O(), 1).map(s => s.d + s.m), ['1dinner', '1snack', '2morning']);
  assert.deepEqual(C.pick(pool, O({ trip: 3 }), 1).map(s => s.d + s.m), ['1lunch', '1dinner', '1snack', '2morning', '2lunch', '2dinner', '2snack', '3morning']);
  assert.deepEqual(C.pick(pool, O({ meals: ['lunch', 'snack'] }), 1).map(s => s.d + s.m), ['1lunch', '1snack']); assert.deepEqual(C.pick(pool, O({ meals: [] }), 1), []);
  assert.equal(C.slots(3, C.ORDER).length, 10); assert(C.slots(3, C.ORDER).length <= C.MAX);
});
t('겹치지 않고, 저녁 주재료가 다르다', () => {
  for (let seed = 1; seed < 300; seed++) {
    const p = C.pick(pool, O({ trip: 3 }), seed), ids = p.map(s => s.id).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length);
    const din = p.filter(s => s.m === 'dinner' && s.id).map(s => pool.find(x => x.id === s.id).main);
    if (din.length === 2) assert.notEqual(din[0], din[1]);
  }
});
t('맞는 요리가 없으면 비운다', () => {
  const p = C.pick([R('x', 2, [], { nokid: 1 })], O({ kid: true }), 1);
  assert.deepEqual(p.map(s => s.id), [null, null, null]);
});
t('아이·여름·자동 제외 표시를 지킨다', () => {
  const q = [R('hot', 2, [], { nokid: 1 }), R('ok', 2, [])];
  for (let i = 1; i < 40; i++) assert.equal(C.pick(q, O({ kid: true }), i)[0].id, 'ok');
  const s = [R('mul', 2, [], { summer: 1 })];
  assert.equal(C.pick(s, O({ month: 12 }), 1)[0].id, null); assert.equal(C.pick(s, O({ month: 7 }), 1)[0].id, 'mul');
  assert.equal(C.pick([R('tako', 2, [], { noauto: 1 })], O(), 1)[0].id, null);
});
t('사진 있는 요리를 먼저 쓴다', () => {
  const q = [R('np1', 2, [], { img: 0 }), R('np2', 2, [], { img: 0 }), R('ph', 2, [], { img: 1 })];
  for (let i = 1; i < 60; i++) assert.equal(C.pick(q, O(), i)[0].id, 'ph');
});
t('다른 메뉴는 한 바퀴 돌아 제자리로 온다', () => {
  let p = C.pick(pool, O(), 3); const first = p[0].id, seen = [first];
  for (let i = 0; i < 20; i++) { const id = C.next(pool, O(), p, 0); if (id === first) break; seen.push(id); p[0].id = id; }
  assert.equal(new Set(seen).size, seen.length); assert.equal(seen.length, 6);
  assert.equal(C.next([R('solo', 2, [])], O(), [{ d: 1, m: 'dinner', id: 'solo' }], 0), 'solo');
});
t('복사 글: 집에 있는 것 제외, 선택 따로, 링크 없음', () => {
  const rs = [R('솥뚜껑 삼겹살', 2, [ing('삼겹살', 600, 'g', '정육·해산'), ing('소금', null, null, '양념·기타'), ing('레몬', 1, '개', '', { opt: 1 })])];
  const x = C.text(rs, O({ people: 4 }), [{ d: 1, m: 'dinner', id: '솥뚜껑 삼겹살' }, { d: 1, m: 'snack', id: null }], ['소금']);
  assert.equal(x, '[캠핑 장보기] 1박2일 · 4명\n첫째 날 저녁: 솥뚜껑 삼겹살\n\n■ 솥뚜껑 삼겹살\n- 삼겹살 1.2kg\n- 레몬 2개 (선택)\n\n캠핑놀이터 campnol.com');
  assert.equal(C.text(rs, O({ people: 4, sort: 'kind' }), [{ d: 1, m: 'dinner', id: '솥뚜껑 삼겹살' }], ['소금']), '[캠핑 장보기] 1박2일 · 4명\n첫째 날 저녁: 솥뚜껑 삼겹살\n\n■ 정육·해산\n- 삼겹살 1.2kg\n\n■ 있으면 좋은 것\n- 레몬 2개\n\n캠핑놀이터 campnol.com');
});
t('요리 순: 식단 차례로 묶고, 재료는 한 번만 나온다', () => {
  const rs = [R('a', 2, [ing('소금', 1, '작은술', '양념·기타'), ing('치즈', 1, '장', '가공·유제품·면', { opt: 1 })]), R('b', 2, [ing('고기', 100, 'g', '정육·해산'), ing('소금', 1, '작은술', '양념·기타'), ing('치즈', 1, '장', '가공·유제품·면')])];
  const g = C.groups(C.basket(rs, { people: 2 }, [{ id: 'b' }, { id: 'a' }]), 'dish'); assert.deepEqual(g.map(x => [x[0], x[1].map(i => i.n + i.text)]), [['b', ['고기100g', '치즈2장', '소금2작은술']]]);
  const h = C.groups(C.basket(rs, { people: 2 }, [{ id: 'a' }, { id: 'b' }]), 'dish'); assert.deepEqual(h.map(x => x[0]), ['a', 'b']); assert.deepEqual(h.map(x => x[1].map(i => i.n)), [['치즈', '소금'], ['고기']]);
  assert.equal(C.restore('{"sort":"kind"}', []).sort, 'kind'); assert.equal(C.restore('{"sort":"x"}', []).sort, 'dish');
});
t('비운 식단은 비운 채로 기억하고, 하루뿐이면 날을 적지 않는다', () => {
  const s = C.restore('{"trip":0,"shown":0,"meals":[],"slots":[]}', pool); assert.deepEqual([s.trip, s.shown, s.meals, s.slots], [0, 0, [], []]); assert.equal(C.restore('{"slots":[{"d":1,"m":"dinner","id":"없음"}]}', pool).slots, null);
  const rs = [R('떡국', 2, [ing('떡', 300, 'g')])], x = C.text(rs, { people: 2, trip: 0 }, [{ d: 1, m: 'morning', id: '떡국' }], []); assert(x.startsWith('[캠핑 장보기] 2명\n아침: 떡국\n'), x);
});
t('저장값이 깨져도 처음 값으로 돌아온다', () => {
  for (const bad of [null, 'x', '{}', '{"people":99,"trip":"z","gear":5,"slots":[{"d":9,"m":"q","id":"nope"}]}', '[1]', '{"slots":3}']) {
    const s = C.restore(bad, pool); assert.equal(s.people >= 1 && s.people <= 6, true); assert([1, 2, 3].includes(s.trip)); assert(Array.isArray(s.have)); assert(s.slots === null || Array.isArray(s.slots));
  }
  const g = C.restore(JSON.stringify({ people: 4, trip: 3, gear: ['griddle'], kid: true, have: ['소금'], slots: [{ d: 1, m: 'dinner', id: 'dinner0' }] }), pool);
  assert.equal(g.people, 4); assert.equal(g.slots[0].id, 'dinner0'); assert.deepEqual(g.have, ['소금']);
});

t('도구와 즉석밥은 나누지 않고 올린다', () => {
  assert.equal(C.amount(ing('쇠꼬챙이', 2, '개', '', { w: 1 }), 2, 2.5), '2개');
  assert.equal(C.amount(ing('나무판', 1, '장', '', { w: 1 }), 1, 2.5), '1장');
  assert.equal(C.amount(ing('즉석밥', 2, '개', '', { w: 1 }), 3, 2), '3개');
});
t('화로대에 할 때만 드는 숯은 장보기에 넣지 않고, 화로대 요리의 숯은 넣는다', () => {
  const both = R('b', 2, [ing('감자', 1, '개'), ing('장작', null, null, '', { fuel: 1 })]), only = R('o', 2, [ing('숯')]), names = r => C.basket([r], { people: 2 }, [{ d: 1, m: 'dinner', id: r.id }]).map(i => i.n);
  assert.deepEqual(names(both), ['감자']); assert.deepEqual(names(only), ['숯']);
});
t('아이와 함께면 매운 선택 재료를 뺀다', () => {
  const r = R('a', 2, [ing('면', 1, '봉'), ing('청양고추', null, null, '', { opt: 1, hot: 1 })]), pl = [{ d: 1, m: 'dinner', id: 'a' }];
  assert.equal(C.basket([r], { people: 2, kid: false }, pl).length, 2); assert.equal(C.basket([r], { people: 2, kid: true }, pl).length, 1);
  assert.equal(C.mild([r], { kid: true }, pl), true); assert.equal(C.mild([r], { kid: false }, pl), false);
});
t('먼저 만들 요리가 앞 끼니에 없으면 알린다', () => {
  const rs = [R('suyuk', 2, []), R('ramen', 2, [], { need: 'suyuk' })], s = id => ({ d: 1, m: 'dinner', id });
  assert.equal(C.first(rs, [s('ramen')], 0), 'suyuk'); assert.equal(C.first(rs, [s('suyuk'), s('ramen')], 1), ''); assert.equal(C.first(rs, [s('ramen'), s('suyuk')], 0), 'suyuk'); assert.equal(C.first(rs, [s(null)], 0), '');
});
t('짜 둔 식단의 일정을 기억한다', () => {
  const rs = [R('a', 2, [])], sl = d => [{ d, m: 'dinner', id: 'a' }];
  assert.equal(C.restore(JSON.stringify({ trip: 3, shown: 2, slots: sl(1) }), rs).shown, 2);
  assert.equal(C.restore(JSON.stringify({ trip: 3, slots: sl(1) }), rs).shown, 1); assert.equal(C.restore(JSON.stringify({ trip: 2, slots: sl(3) }), rs).shown, 3);
});

t('아침·점심·저녁 순으로 놓고 안주와 간식은 넣은 순서대로 뒤에 둔다', () => {
  const x = (d, m) => ({ d, m }); const got = C.order([x(2, 'morning'), x(1, 'dessert'), x(1, 'dinner'), x(1, 'snack'), x(1, 'lunch'), x(2, 'dessert'), x(1, 'dessert')]).map(s => s.d + s.m);
  assert.deepEqual(got, ['1lunch', '1dinner', '1dessert', '1snack', '1dessert', '2morning', '2dessert']);
});
t('고른 끼니를 기억하고, 없던 값은 버린다', () => {
  assert.deepEqual(C.restore('{"meals":["snack","morning","x"]}', []).meals, ['morning', 'snack']); assert.equal(C.restore('{}', []).meals, null);
});

t('요리가 둘 이상이면 복사 글에 어디에 쓰는지 적고, 하나면 적지 않는다', () => {
  const rs = [R('부대찌개', 2, [ing('양파', 1, '개')]), R('카레(매운맛)', 2, [ing('양파', 1, '개'), ing('감자', 2, '개')])], s = id => ({ d: 1, m: 'dinner', id });
  const one = C.text(rs, { people: 2, trip: 1 }, [s('부대찌개'), s('카레(매운맛)')], []); assert(one.includes('■ 부대찌개\n- 양파 2개 (카레에도)\n\n■ 카레\n- 감자 2개\n'), one);
  const two = C.text(rs, { people: 2, trip: 1, sort: 'kind' }, [s('부대찌개'), s('카레(매운맛)')], []); assert(two.includes('- 양파 2개 (부대찌개, 카레)')); assert(two.includes('- 감자 2개 (카레)'));
  assert(C.text(rs, { people: 2, trip: 1 }, [s('부대찌개')], []).includes('- 양파 1개\n'));
});

t('같은 종류나 비슷한 음식이 한 식단에 겹치지 않는다', () => {
  const all = require('../../assets/cook/recipes.json').map(r => Object.assign({}, r, { noauto: r.flags.includes('noauto'), nokid: r.flags.includes('nokid'), summer: r.flags.includes('summer'), img: r.img ? 1 : 0 }));
  const by = Object.fromEntries(all.map(r => [r.id, r])); assert.equal(C.clash(by['gamja-sujebi'], by['deulkkae-sujebi']), 2); assert.equal(C.clash(by['deulkkae-sujebi'], by['bokkeum-neoguri']), 1); assert.equal(C.clash(by['gyudon'], by['budae-jjigae']), 0);
  let near = 0, n = 0;
  for (let seed = 1; seed <= 400; seed++) for (const o of [O(), O({ meals: ['lunch', 'dinner'] }), O({ meals: C.ORDER }), O({ kid: true, meals: ['morning', 'lunch', 'dinner', 'snack'] }), O({ trip: 3 })]) {
    const p = C.pick(all, o, seed).map(s => by[s.id]).filter(Boolean); p.forEach((a, i) => p.slice(i + 1).forEach(b => { n++; assert.notEqual(C.clash(a, b), 2, a.name + ' / ' + b.name); if (C.clash(a, b)) near++; }));
  }
  assert(near / n < .02, '비슷한 음식 ' + near + '/' + n);
  const p = [{ d: 1, m: 'lunch', id: 'deulkkae-sujebi' }, { d: 1, m: 'dinner', id: 'gyudon' }]; for (let i = 0; i < 8; i++) { p[1].id = C.next(all, O(), p, 1); assert.equal(C.clash(by[p[1].id], by['deulkkae-sujebi']), 0); }
});
