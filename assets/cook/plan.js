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
  var GEAR = ['burner', 'griddle', 'brazier'];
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
    if (i.q == null) { return '적당히'; }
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
    items.forEach(function (it) {
      it.r.ings.forEach(function (i) {
        if (i.nb || (i.fuel && !it.fire) || (i.hot && it.kid)) { return; }   /* 물, 화로대에 안 할 때의 숯, 아이와 갈 때의 매운 선택 재료 */
        var o = map[i.n];
        if (!o) { o = map[i.n] = { n: i.n, g: i.g, opt: true, loose: false, sum: {}, order: [], from: [] }; out.push(o); }
        if (!i.opt) { o.opt = false; }                 /* 한 요리라도 꼭 필요하면 필수 줄에 합친다 */
        if (o.from.indexOf(it.r.name) < 0) { o.from.push(it.r.name); }
        if (i.q == null) { o.loose = true; return; }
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
      var p = o.order.map(function (u) { return buy(o.sum[u], u); });
      o.text = !p.length ? '적당히' : p.join(' + ') + (o.loose ? ' + 조금' : '');
    });
    var at = {}; out.forEach(function (o, k) { at[o.n] = k; });
    return out.sort(function (a, b) { return (GROUPS.indexOf(a.g) - GROUPS.indexOf(b.g)) || (at[a.n] - at[b.n]); });
  }

  function fits(r, m, o) {
    if (r.noauto || r.meals.indexOf(m) < 0) { return false; }
    if (o.kid && r.nokid) { return false; }
    if (r.summer && (o.month >= 11 || o.month <= 3)) { return false; }
    return r.gear.some(function (g) { return g === 'none' || o.gear.indexOf(g) > -1; });
  }
  function rng(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function pick(rs, o, seed) {
    var rand = rng(seed || 1), used = {}, mains = {};
    return slots(o.trip, o.meals || USUAL[o.trip]).map(function (s) {
      var best = null, low = 1e9;
      rs.forEach(function (r) {
        var x = rand() * 10;
        if (used[r.id] || !fits(r, s[1], o)) { return; }
        x += (r.img ? 0 : 100) + (s[1] === 'dinner' && mains[r.main] ? 20 : 0);
        if (x < low) { low = x; best = r; }
      });
      if (best) { used[best.id] = 1; if (s[1] === 'dinner') { mains[best.main] = 1; } }
      return { d: s[0], m: s[1], id: best ? best.id : null };
    });
  }
  function next(rs, o, plan, k) {
    var cur = plan[k].id, list = rs.filter(function (r) {
      return fits(r, plan[k].m, o) && !plan.some(function (s, j) { return j !== k && s.id === r.id; });
    }).map(function (r) { return r.id; });
    var img = {}; rs.forEach(function (r) { img[r.id] = r.img ? 0 : 1; });
    list = list.filter(function (i) { return !img[i]; }).concat(list.filter(function (i) { return img[i]; }));
    return list.length ? list[(list.indexOf(cur) + 1) % list.length] : cur;
  }

  function byId(rs) { var by = {}; rs.forEach(function (r) { by[r.id] = r; }); return by; }
  /* 고른 장비 가운데 화로대로만 할 수 있으면 숯·장작도 산다 */
  function fire(r, gear) {
    return r.gear.indexOf('brazier') > -1 && (r.gear.length === 1 ||
      (gear.indexOf('brazier') > -1 && !r.gear.some(function (g) { return g !== 'brazier' && (g === 'none' || gear.indexOf(g) > -1); })));
  }
  function basket(rs, o, plan) {
    var by = byId(rs);
    return merge(plan.filter(function (s) { return by[s.id]; }).map(function (s) { return { r: by[s.id], serv: o.people, fire: fire(by[s.id], o.gear || []), kid: o.kid }; }));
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
  function text(rs, o, plan, have) {
    var by = byId(rs);
    var L = ['[캠핑 장보기] ' + TRIPS[o.trip] + ' · ' + o.people + '명'];
    plan.forEach(function (s) { if (by[s.id]) { L.push(DAYS[s.d] + ' ' + MEALS[s.m] + ': ' + by[s.id].name); } });
    var list = basket(rs, o, plan).filter(function (i) { return have.indexOf(i.n) < 0; });
    function block(t, a) { if (a.length) { L.push('', '■ ' + t); a.forEach(function (i) { L.push('- ' + i.n + ' ' + i.text); }); } }
    GROUPS.forEach(function (g) { block(g, list.filter(function (i) { return i.g === g && !i.opt; })); });
    block('있으면 좋은 것', list.filter(function (i) { return i.opt; }));
    return L.concat('', '캠핑놀이터 campnol.com').join('\n');
  }

  function restore(raw, rs) {
    var v = {}; try { v = JSON.parse(raw) || {}; } catch (e) { }
    if (typeof v !== 'object') { v = {}; }
    var ids = {}; rs.forEach(function (r) { ids[r.id] = 1; });
    var slots = Array.isArray(v.slots) ? v.slots.filter(function (s) { return s && s.d >= 1 && s.d <= 3 && MEALS[s.m] && (s.id === null || ids[s.id]); }).slice(0, MAX) : null;
    var last = (slots || []).reduce(function (m, s) { return Math.max(m, s.d); }, 1), trip = TRIPS[v.trip] ? +v.trip : 2;
    return {
      shown: TRIPS[v.shown] ? +v.shown : (last === 1 ? 1 : Math.max(trip, last)),   /* 지금 보이는 식단을 짤 때의 일정 */
      people: v.people >= 1 && v.people <= 6 ? Math.round(v.people) : 2,
      trip: trip,
      meals: Array.isArray(v.meals) ? ORDER.filter(function (m) { return v.meals.indexOf(m) > -1; }) : null,   /* null 이면 일정에 맞는 끼니 */
      gear: Array.isArray(v.gear) ? v.gear.filter(function (g) { return GEAR.indexOf(g) > -1; }) : ['burner'],
      kid: v.kid === true,
      have: Array.isArray(v.have) ? v.have.filter(function (x) { return typeof x === 'string'; }) : [],
      slots: slots && slots.length ? slots : null
    };
  }

  return { GROUPS: GROUPS, MEALS: MEALS, ORDER: ORDER, USUAL: USUAL, slots: slots, order: order, DAYS: DAYS, TRIPS: TRIPS, amount: amount, merge: merge, fits: fits, pick: pick, next: next, basket: basket, fire: fire, first: first, mild: mild, MAX: MAX, text: text, restore: restore };
});
