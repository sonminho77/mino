/* 요리 식단·장보기 계산. 화면과 무관한 함수만 둔다.
   시험: node tools/tests/cook_plan.test.js */
(function (root, make) {
  var api = make();
  if (typeof module === 'object' && module.exports) { module.exports = api; } else { root.COOK = api; }
})(this, function () {
  var GROUPS = ['정육·해산', '채소·과일', '가공·유제품·면', '양념·기타'];
  var MEALS = { morning: '아침', lunch: '점심', dinner: '저녁', snack: '안주', dessert: '간식' };
  var ORDER = ['morning', 'lunch', 'dinner', 'snack', 'dessert'];
  var DAYS = ['', '첫째 날', '둘째 날', '셋째 날'];
  var TRIPS = { 1: '당일', 2: '1박2일', 3: '2박3일' };
  /* 고르지 않았을 때의 끼니 */
  var USUAL = { 1: ['lunch', 'snack'], 2: ['morning', 'dinner', 'snack'], 3: ['morning', 'lunch', 'dinner', 'snack'] };
  /* 첫날은 점심부터, 마지막 날은 아침만, 가운데 날은 고른 끼니 모두. 당일은 모두 하루에 */
  function slots(trip, meals) {
    var out = [];
    for (var d = 1; d <= trip; d++) {
      ORDER.forEach(function (m) {
        if (meals.indexOf(m) < 0) { return; }
        if (trip > 1 && ((d === 1 && m === 'morning') || (d === +trip && m !== 'morning'))) { return; }
        out.push([d, m]);
      });
    }
    return out;
  }
  /* 하루 안에서 아침·점심·저녁 순으로 놓고, 안주와 간식은 넣은 순서 그대로 뒤에 둔다 */
  function order(list) {
    var out = [];
    [1, 2, 3].forEach(function (d) {
      var day = list.filter(function (s) { return s.d === d; });
      ORDER.slice(0, 3).forEach(function (m) { day.forEach(function (s) { if (s.m === m) { out.push(s); } }); });
      day.forEach(function (s) { if (ORDER.indexOf(s.m) > 2) { out.push(s); } });
    });
    return out;
  }
  var EPS = 1e-6, MAX = 14;

  function trim(x) { return String(Math.round(x * 100) / 100); }
  function big(x, u) { return x >= 1000 ? trim(x / 1000) + (u === 'g' ? 'kg' : 'L') : trim(x) + u; }
  function weight(u) { return u === 'g' || u === 'ml'; }
  function spoon(u) { return u === '큰술' || u === '작은술' || u === '컵'; }
  function frac(x) {                                   /* 1.5 → 1과 1/2 */
    var n = Math.floor(x + EPS), f = Math.round((x - n) * 4);
    if (f === 4) { n += 1; f = 0; }
    if (!f) { return String(n); }
    var t = ['', '1/4', '1/2', '3/4'][f];
    return n ? n + ('2459'.indexOf(String(n % 10)) > -1 ? '와 ' : '과 ') + t : t;
  }

  /* 상세 화면: 올리지 않고 분수로 */
  function amount(i, serv, base) {
    function one(q) {
      var x = q * serv / base;
      if (i.w) { return Math.max(1, Math.ceil(x - EPS)); }   /* 도구·즉석밥처럼 나눌 수 없는 것 */
      if (weight(i.u)) { return Math.max(5, Math.round(x / 5) * 5); }
      return Math.max(.25, Math.round(x * 4) / 4);
    }
    var a = one(i.q), b = i.q2 ? one(i.q2) : a;
    if (weight(i.u)) { return a === b ? big(a, i.u) : (b >= 1000 ? big(a, i.u) + '~' + big(b, i.u) : a + '~' + b + i.u); }
    return (a === b ? frac(a) : frac(a) + '~' + frac(b)) + i.u;
  }

  /* 장보기: 합친 뒤 살 수 있는 단위로 올린다 */
  function buy(x, u) {
    if (weight(u)) { return big(Math.ceil(x / 50 - EPS) * 50, u); }
    if (spoon(u)) { return frac(Math.ceil(x * 2 - EPS) / 2) + u; }
    return Math.ceil(x - EPS) + u;
  }
  function merge(items) {
    var map = {}, out = [];
    items.forEach(function (it, k) {
      it.r.ings.forEach(function (i) {
        if (i.nb || i.fuel || (i.hot && it.kid)) { return; }   /* 물, 화로대에 할 때만 드는 숯, 아이와 갈 때의 매운 선택 재료 */
        var o = map[i.n];
        if (!o) { o = map[i.n] = { n: i.n, g: i.g, k: k, opt: true, sum: {}, order: [], from: [] }; out.push(o); }
        if (!i.opt) { o.opt = false; }                 /* 한 요리라도 꼭 필요하면 필수 줄에 합친다 */
        if (o.from.indexOf(it.r.name) < 0) { o.from.push(it.r.name); }
        var u = i.u, x = (i.q2 || i.q) * it.serv / it.r.base;
        if (o.sum[u] == null) { o.sum[u] = 0; o.order.push(u); }
        o.sum[u] += x;
      });
    });
    out.forEach(function (o) {
      if (o.sum['큰술'] != null && o.sum['작은술'] != null) {
        o.sum['큰술'] += o.sum['작은술'] / 3; delete o.sum['작은술'];
        o.order = o.order.filter(function (u) { return u !== '작은술'; });
      }
      if (o.sum.ml != null && o.sum['큰술'] != null) {     /* 간장 100ml + 2큰술 → 130ml */
        o.sum.ml += o.sum['큰술'] * 15; delete o.sum['큰술'];
        o.order = o.order.filter(function (u) { return u !== '큰술'; });
      }
      var p = o.order.map(function (u) { return buy(o.sum[u], u); });
      o.text = p.join(' + ');
    });
    var at = {}; out.forEach(function (o, k) { at[o.n] = k; });
    return out.sort(function (a, b) { return (GROUPS.indexOf(a.g) - GROUPS.indexOf(b.g)) || (at[a.n] - at[b.n]); });
  }

  function fits(r, m, o) {
    if (r.noauto || r.meals.indexOf(m) < 0) { return false; }
    if (o.kid && r.nokid) { return false; }
    if (r.summer && (o.month >= 11 || o.month <= 3)) { return false; }
    return true;
  }
  function rng(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  /* 비슷한 음식끼리 묶는다. 라면과 수제비, 찌개와 탕처럼 이어 먹으면 겹치는 것들 */
  var KIN = { '라면': '면', '파스타': '면', '국수': '면', '떡볶이': '면', '찌개·전골': '국물', '국·탕': '국물', '고기구이': '구이', '닭구이': '구이', '떡·모찌': '단것', '케이크': '단것', '마시멜로': '단것' };
  /* 0 안 겹침 · 1 비슷한 음식 · 2 같은 종류 */
  function clash(a, b) {
    if (!a || !b || !a.kind || !b.kind) { return 0; }
    return a.kind === b.kind ? 2 : KIN[a.kind] && KIN[a.kind] === KIN[b.kind] ? 1 : 0;
  }
  function pick(rs, o, seed) {
    var rand = rng(seed || 1), got = [];
    return slots(o.trip, o.meals || USUAL[o.trip]).map(function (s) {
      var best = null, low = 1e9, meal = ORDER.indexOf(s[1]) < 3;
      rs.forEach(function (r) {
        var x = rand() * 10;
        if (!fits(r, s[1], o) || got.some(function (g) { return g.r.id === r.id; })) { return; }
        x += r.img ? 0 : 100;
        got.forEach(function (g) {
          x += [0, 25, 60][clash(g.r, r)];                                /* 종류가 겹치면 뒤로 */
          if (meal && g.m !== 'morning' && s[1] !== 'morning' && ORDER.indexOf(g.m) < 3 && g.r.main === r.main) { x += 20; }   /* 점심·저녁은 주재료도 다르게 */
        });
        if (x < low) { low = x; best = r; }
      });
      if (best) { got.push({ r: best, m: s[1] }); }
      return { d: s[0], m: s[1], id: best ? best.id : null };
    });
  }
  /* 다른 메뉴: 나머지 끼니와 안 겹치는 것만 돌려 보여 준다. 그런 것이 없을 때만 겹치는 것도 쓴다 */
  function next(rs, o, plan, k) {
    var by = byId(rs), rest = plan.filter(function (s, j) { return j !== k && by[s.id]; }).map(function (s) { return by[s.id]; }), cur = plan[k].id;
    function worst(r) { return (r.img ? 0 : 10) + rest.reduce(function (w, x) { return Math.max(w, clash(x, r)); }, 0); }
    var list = rs.filter(function (r) { return fits(r, plan[k].m, o) && rest.indexOf(r) < 0; })
      .map(function (r, i) { return [worst(r), i, r.id]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
    var clean = list.filter(function (id) { return worst(by[id]) % 10 === 0; }); if (clean.length > 1) { list = clean; }
    return list.length ? list[(list.indexOf(cur) + 1) % list.length] : cur;
  }

  /* 요리 이름에서 괄호 설명을 뗀다 */
  function short(n) { return n.replace(/\s*\([^)]*\)/g, ''); }
  function byId(rs) { var by = {}; rs.forEach(function (r) { by[r.id] = r; }); return by; }
  function basket(rs, o, plan) {
    var by = byId(rs);
    return merge(plan.filter(function (s) { return by[s.id]; }).map(function (s) { return { r: by[s.id], serv: o.people, kid: o.kid }; }));
  }
  /* 장보기를 묶는 두 가지: 요리 순(식단에 놓인 차례, 기본)과 종류 순. [제목, 재료들] 로 돌려준다.
     여러 요리에 쓰는 재료는 합친 양으로 처음 나오는 요리에 한 번만 적는다 */
  function groups(list, sort) {
    if (sort === 'kind') {
      return GROUPS.map(function (g) { return [g, list.filter(function (i) { return i.g === g && !i.opt; })]; })
        .concat([['있으면 좋은 것', list.filter(function (i) { return i.opt; })]]).filter(function (x) { return x[1].length; });
    }
    var out = [], at = {};
    list.slice().sort(function (a, b) { return (a.k - b.k) || (a.opt - b.opt); }).forEach(function (i) {
      var n = i.from[0]; if (at[n] == null) { at[n] = out.length; out.push([n, []]); } out[at[n]][1].push(i);
    });
    return out;
  }
  /* 식단에서 미리 알릴 것: 먼저 만들 요리가 빠졌거나, 매운 선택 재료를 뺐을 때 */
  function first(rs, plan, k) {
    var by = byId(rs), r = by[plan[k].id], n = r && r.need;
    return n && by[n] && !plan.slice(0, k).some(function (s) { return s.id === n; }) ? by[n].name : '';
  }
  function mild(rs, o, plan) {
    var by = byId(rs);
    return !!o.kid && plan.some(function (s) { return by[s.id] && by[s.id].ings.some(function (i) { return i.hot; }); });
  }
  /* 하루뿐이면 ‘첫째 날’을 적지 않는다 */
  function manyDays(trip, plan) { return trip > 1 || plan.some(function (s) { return s.d > 1; }); }
  function text(rs, o, plan, have) {
    var by = byId(rs);
    var L = ['[캠핑 장보기] ' + (TRIPS[o.trip] ? TRIPS[o.trip] + ' · ' : '') + o.people + '명'], days = manyDays(o.trip, plan);
    plan.forEach(function (s) { if (by[s.id]) { L.push((days ? DAYS[s.d] + ' ' : '') + MEALS[s.m] + ': ' + by[s.id].name); } });
    var list = basket(rs, o, plan).filter(function (i) { return have.indexOf(i.n) < 0; }), many = plan.filter(function (s) { return by[s.id]; }).length > 1;   /* 요리가 둘 이상이면 어디에 쓰는지 적는다 */
    groups(list, o.sort).forEach(function (x) {
      L.push('', '■ ' + (o.sort === 'kind' ? x[0] : short(x[0])));
      x[1].forEach(function (i) { var f = o.sort === 'kind' ? i.from : i.from.slice(1); L.push('- ' + i.n + ' ' + i.text + (o.sort !== 'kind' && i.opt ? ' (선택)' : '') + (many && f.length ? ' (' + f.map(short).join(', ') + (o.sort === 'kind' ? '' : '에도') + ')' : '')); });
    });
    return L.concat('', '캠핑놀이터 campnol.com').join('\n');
  }

  function restore(raw, rs) {
    var v = {}; try { v = JSON.parse(raw) || {}; } catch (e) { }
    if (typeof v !== 'object') { v = {}; }
    var ids = {}; rs.forEach(function (r) { ids[r.id] = 1; });
    var bare = Array.isArray(v.slots) && !v.slots.length;                /* 일부러 비운 식단은 비운 채로 둔다 */
    var slots = Array.isArray(v.slots) ? v.slots.filter(function (s) { return s && s.d >= 1 && s.d <= 3 && MEALS[s.m] && (s.id === null || ids[s.id]); }).slice(0, MAX) : null;
    var last = (slots || []).reduce(function (m, s) { return Math.max(m, s.d); }, 1), trip = v.trip === 0 ? 0 : TRIPS[v.trip] ? +v.trip : 2;   /* 0 은 아직 고르지 않음 */
    return {
      shown: v.shown === 0 && last === 1 ? 0 : TRIPS[v.shown] ? +v.shown : (last === 1 ? 1 : Math.max(trip, last)),   /* 지금 보이는 식단을 짤 때의 일정 */
      people: v.people >= 1 && v.people <= 6 ? Math.round(v.people) : 2,
      trip: trip,
      meals: Array.isArray(v.meals) ? ORDER.filter(function (m) { return v.meals.indexOf(m) > -1; }) : null,   /* null 이면 일정에 맞는 끼니 */
      kid: v.kid === true,
      sort: v.sort === 'kind' ? 'kind' : 'dish',
      have: Array.isArray(v.have) ? v.have.filter(function (x) { return typeof x === 'string'; }) : [],
      slots: slots && slots.length || bare ? slots : null
    };
  }

  /* ── 저장한 식단: 이름을 붙여 서른 개까지. 새것이 앞에 온다 ── */
  var KEEP = 30;
  function saves(raw) {
    var a = null; try { a = JSON.parse(raw); } catch (e) { }
    return Array.isArray(a) ? a.filter(function (v) { return v && typeof v.name === 'string' && Array.isArray(v.slots); }).slice(0, KEEP) : [];
  }
  function named(list, name, at) {                     /* 같은 이름이 있으면 뒤에 번호를 붙인다 */
    var d = new Date(at), base = String(name || '').trim().slice(0, 30) || '내 식단 ' + (d.getMonth() + 1) + '/' + d.getDate(), n = base, k = 2;
    while (list.some(function (v) { return v.name === n; })) { n = base + ' (' + k++ + ')'; }
    return n;
  }
  function snap(o, name, at) {
    return { name: name, at: at, people: o.people, trip: o.trip, meals: o.meals, kid: o.kid, have: o.have.slice(), shown: o.shown, slots: o.slots.map(function (s) { return { d: s.d, m: s.m, id: s.id }; }) };
  }

  return { KEEP: KEEP, saves: saves, named: named, snap: snap, GROUPS: GROUPS, MEALS: MEALS, ORDER: ORDER, USUAL: USUAL, slots: slots, order: order, DAYS: DAYS, TRIPS: TRIPS, amount: amount, merge: merge, fits: fits, pick: pick, next: next, manyDays: manyDays, basket: basket, groups: groups, first: first, mild: mild, MAX: MAX, clash: clash, short: short, text: text, restore: restore };
});
