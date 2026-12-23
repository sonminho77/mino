/* 요리 칸 화면: 식단 짜기, 장보기 복사, 요리 찾기, 상세 창. 계산은 plan.js(COOK) 가 한다. */
(function () {
  var C = window.COOK, grid = document.getElementById('cookGrid'), box = document.getElementById('cookPlan');
  if (!C || !grid || !box) { return; }
  var KEY = 'campnol.cook.v1', links = window.COOK_LINKS || {}, kits = window.COOK_KITS || {};
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var all = function (s, e) { return Array.prototype.slice.call((e || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var LI = {}, RS = [], BY = {};
  function old(day) { return Date.now() - Date.parse(day) > 60 * 864e5; }
  all('.cdish', grid).forEach(function (li, k) {
    var r = JSON.parse(li.getAttribute('data-r'));
    r.ings.forEach(function (i) { i.g = C.GROUPS[i.g]; });
    /* 유행 표시는 확인한 지 60일이 지나면 저절로 뗀다 */
    if (r.trend && old(r.trend)) { r.c = r.c.filter(function (c) { return c !== 'trend'; }); var h = $('.cdhot', li); if (h) { h.remove(); } }
    r.k = k; RS.push(r); BY[r.id] = r; LI[r.id] = li;
  });

  /* ── 상태: 이 브라우저에만 기억하고, 저장이 막혀도 그대로 동작한다 ── */
  var raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { }
  var S = C.restore(raw, RS); S.month = new Date().getMonth() + 1;
  var seed = Date.now() % 1e9;
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ people: S.people, trip: S.trip, kid: S.kid, have: S.have, slots: S.slots, shown: S.shown, meals: S.meals, sort: S.sort })); } catch (e) { }
    all('[data-sv="new"],[data-sv="over"]', bar).forEach(function (b) { b.disabled = !S.slots.some(function (s) { return BY[s.id]; }); }); }
  function make() { seed += 7919; S.slots = C.pick(RS, S, seed); S.shown = S.trip; }
  if (!S.slots) { make(); }

  var meals = $('#cookMeals'), shop = $('#cookShop'), ORDER = C.ORDER;
  function want() { return S.meals || C.USUAL[S.trip] || []; }
  var AD = '<p class="cplad"><b>광고</b> · 쿠팡 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>';
  /* 쿠팡 주소: 파트너스 링크면 그대로, 검색어면 일반 검색으로. 수수료가 있는 것에만 광고 표시를 붙인다 */
  function paid(v) { return /^https:\/\/link\.coupang\.com\//.test(v); }
  function cpa(v) { return 'href="' + esc(paid(v) ? v : 'https://www.coupang.com/np/search?q=' + encodeURIComponent(v)) + '" target="_blank" rel="noopener noreferrer ' + (paid(v) ? 'sponsored' : 'nofollow') + '"'; }
  function pic(r) {
    var i = $('.cdpic img', LI[r.id]);
    return i ? '<img src="' + esc(i.getAttribute('src')) + '" alt="" loading="lazy"' + (i.getAttribute('style') ? ' style="' + esc(i.getAttribute('style')) + '"' : '') + '>' : '<span class="cplnp" aria-hidden="true"></span>';
  }
  function drawSet() {
    $('[data-people]', box).textContent = S.people + '명';
    all('[data-step]', box).forEach(function (b) { b.disabled = b.dataset.step < 0 ? S.people <= 1 : S.people >= 6; });
    all('[data-trip]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.trip === S.trip)); });
    all('[data-meal]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(want().indexOf(b.dataset.meal) > -1)); });
    $('[data-kid]', box).setAttribute('aria-pressed', String(S.kid));
  }
  function drawMeals() {
    var h = '', day = 0, ad = false, days = C.manyDays(S.shown, S.slots), solo = S.slots.length === 1 && BY[S.slots[0].id];
    S.slots.forEach(function (s, k) {
      if (s.d !== day && days) { day = s.d; h += '<p class="cplday">' + C.DAYS[day] + '</p>'; }
      var r = BY[s.id], pre = C.first(RS, S.slots, k);
      h += '<div class="cplmeal' + (r ? '' : ' empty') + '">' + (r ? '<button type="button" class="cplpic" data-open="' + r.id + '" tabindex="-1" aria-hidden="true">' + pic(r) + '</button>' : '') +
        '<div><select class="cpls" data-slot="' + k + '" aria-label="' + C.DAYS[s.d] + ' ' + C.MEALS[s.m] + ' 끼니 바꾸기">' + ORDER.map(function (m) { return '<option value="' + m + '"' + (m === s.m ? ' selected' : '') + '>' + C.MEALS[m] + '</option>'; }).join('') + '</select>' +
        (r ? '<p class="cpln">' + esc(r.name) + '</p><p class="cplm">' + esc(r.sub) + '</p>' + (pre ? '<p class="cplpre">' + esc(pre) + ' 국물로 끓여요. 먼저 만들어 두세요.</p>' : '') : '<p class="cplm">맞는 요리가 더 없어요.</p>') +
        '<p class="cplact">' + (r ? '<button type="button" data-next="' + k + '" aria-label="' + esc(r.name) + ' 대신 다른 메뉴">다른 메뉴</button><button type="button" data-open="' + r.id + '" aria-label="' + esc(r.name) + ' 만드는 법">만드는 법</button>' : '') +
        '<button type="button" data-del="' + k + '" aria-label="' + C.DAYS[s.d] + ' ' + C.MEALS[s.m] + ' 빼기">빼기</button>' +
        (r && kits[r.id] ? '<a class="cplkit" ' + cpa(kits[r.id][0]) + ' aria-label="' + esc(r.name) + ' 대신 쿠팡에서 ' + esc(kits[r.id][1]) + ' 보기">' + esc(kits[r.id][1]) + '</a>' : '') + '</p></div></div>';
      if (r && kits[r.id] && paid(kits[r.id][0])) { ad = true; }
    });
    /* 요리가 하나뿐이면 만드는 법까지 바로 편다 */
    if (solo) { h += '<div class="cplone">' + all('.cdsteps,.cdwarn,.cdvid:not(.cdkit)', $('.cdbody', LI[solo.id])).map(function (x) { return x.outerHTML; }).join('') + '</div>'; }
    if (ad) { h = AD.replace('쿠팡 링크는', '밀키트·완제품 링크는') + h; }
    if (!S.slots.length) {
      h = '<div class="cplnew"><p class="cpln">무엇을 해 먹을까요?</p><p class="cplm">일정과 끼니를 고르고 ‘식단 짜기’를 누르세요. 요리 하나만 보려면 아래에서 찾아 고르세요.</p>' +
        '<input type="search" id="cplFind" placeholder="요리나 재료 이름" aria-label="담을 요리 찾기" autocomplete="off"><ul class="cplhits"></ul></div>';
    }
    var last = Math.max(S.shown, 1, S.slots.length ? S.slots[S.slots.length - 1].d : 1), d = '';
    for (var i = 1; i <= last; i++) { d += '<option value="' + i + '"' + '>' + C.DAYS[i] + '</option>'; }
    h += '<details class="cpladd"><summary>끼니 더하기</summary><div><select aria-label="날">' + d + '</select><select aria-label="끼니">' +
      ORDER.map(function (m) { return '<option value="' + m + '">' + C.MEALS[m] + '</option>'; }).join('') + '</select><button type="button" data-add' + (S.slots.length >= C.MAX ? ' disabled' : '') + '>더하기</button></div>' + (S.slots.length >= C.MAX ? '<p class="cplhint">끼니는 ' + C.MAX + '개까지 담을 수 있어요.</p>' : '') + '</details>';
    meals.innerHTML = h; hits('');
  }
  /* 빈 식단에서 요리 하나를 찾아 담는다. 처음에는 요즘 뜨는 요리를 보여 준다 */
  function hits(t) {
    var ul = $('.cplhits', meals); if (!ul) { return; }
    var k = t.toLowerCase().split(/\s+/).filter(Boolean), got = RS.filter(function (r) { var x = LI[r.id].getAttribute('data-text').toLowerCase(); return k.length ? k.every(function (w) { return x.indexOf(w) > -1; }) : r.c.indexOf('trend') > -1; });
    if (k.length) { got.sort(function (a, b) { return (b.name.toLowerCase().indexOf(k[0]) > -1) - (a.name.toLowerCase().indexOf(k[0]) > -1); }); }
    ul.innerHTML = got.slice(0, 6).map(function (r) { return '<li><button type="button" data-one="' + r.id + '">' + pic(r) + '<span><b>' + esc(r.name) + '</b><small>' + esc(r.sub) + '</small></span></button></li>'; }).join('') || '<li class="cplm">맞는 요리가 없어요.</li>';
  }
  meals.addEventListener('input', function (e) { if (e.target.id === 'cplFind') { hits(e.target.value.trim()); } });
  function drawShop() {
    var list = C.basket(RS, S, S.slots), ad = false, h, many = S.slots.filter(function (s) { return BY[s.id]; }).length > 1;   /* 요리가 둘 이상이면 어느 요리에 쓰는지 함께 적는다 */
    h = '<div class="cplsh"><h3>장보기 · ' + S.people + '명</h3><button type="button" class="cplcopy" data-copy' + (list.length ? '' : ' disabled') + '>재료 복사</button></div>' +
      (many ? '<div class="cplsort" role="group" aria-label="장보기 정렬"><button type="button" data-sort="dish" aria-pressed="' + (S.sort === 'dish') + '">요리 순</button><button type="button" data-sort="kind" aria-pressed="' + (S.sort === 'kind') + '">종류 순</button></div>' : '') +
      '<!--ad--><p class="cplhint">집에 있는 것은 눌러서 빼세요. 복사할 때도 빠집니다.' + (C.mild(RS, S, S.slots) ? ' 매운 선택 재료는 목록에서 뺐어요.' : '') + '</p>';
    var kind = S.sort === 'kind';
    C.groups(list, S.sort).forEach(function (x) {
      var t = x[0], a = x[1];
      h += '<p class="cplcat' + (kind ? '' : ' dish') + '">' + esc(kind ? t : C.short(t)) + '</p><ul>' + a.map(function (i) {
        var on = S.have.indexOf(i.n) > -1, u = links[i.n];
        if (u && paid(u)) { ad = true; }
        return '<li' + (on ? ' class="have"' : '') + '><label><input type="checkbox" data-have="' + esc(i.n) + '"' + (on ? ' checked' : '') + '><span>' + esc(i.n) + (!kind && i.opt ? ' <em>선택</em>' : '') + (kind ? (many ? '<small>' + esc(i.from.map(C.short).join(' · ')) + '</small>' : '') : i.from.length > 1 ? '<small>' + esc(i.from.slice(1).map(C.short).join(' · ')) + '에도 써요</small>' : '') + '</span><b>' + esc(i.text) + '</b></label>' +
          (u ? '<a ' + cpa(u) + ' aria-label="' + esc(i.n) + ' 쿠팡에서 보기">쿠팡</a>' : '') + '</li>';
      }).join('') + '</ul>';
    });
    if (!list.length) { h += '<p class="cplno">식단에 요리를 담으면 장볼 것이 여기에 모입니다.</p>'; }
    h = h.replace('<!--ad-->', ad ? AD : '');
    h += '<textarea class="cpltext" readonly hidden aria-label="장보기 목록 글"></textarea><p class="cplsay" role="status"></p>';
    shop.innerHTML = h;
  }
  /* ── 식단 저장·불러오기: 세팅 저장처럼 이 브라우저에 이름을 붙여 둔다 ── */
  var BOX = 'campnol.cook.saves.v1', bar = $('#cookSaves'), at = -1, naming = false, memo = null;
  function kept() { if (memo) { return memo; } var v = null; try { v = localStorage.getItem(BOX); } catch (e) { } return C.saves(v); }
  function keep(a) { a = a.slice(0, C.KEEP); try { localStorage.setItem(BOX, JSON.stringify(a)); memo = null; return true; } catch (e) { memo = a; return false; } }
  function drawSaves(say, q) {
    var a = kept(), full = S.slots.some(function (s) { return BY[s.id]; }), day = function (v) { var d = new Date(v.at), t = (d.getMonth() + 1) + '/' + d.getDate(); return isNaN(d) || v.name.indexOf(t) > -1 ? '' : ' · ' + t; };
    if (at >= a.length) { at = a.length - 1; }
    bar.innerHTML = naming ? '<form class="cplsf"><input type="text" maxlength="30" aria-label="식단 이름" value="' + esc(C.named(a, '', Date.now())) + '"><button type="submit" class="on">저장</button><button type="button" data-sv="cancel">취소</button></form>' :
      '<button type="button" class="on" data-sv="new"' + (full ? '' : ' disabled') + '>식단 저장</button>' + (a.length ? '<select aria-label="저장한 식단">' + a.map(function (v, k) { return '<option value="' + k + '"' + (k === at ? ' selected' : '') + '>' + esc(v.name + day(v)) + '</option>'; }).join('') + '</select>' +
      '<button type="button" data-sv="load">불러오기</button><button type="button" data-sv="over"' + (full ? '' : ' disabled') + '>덮어쓰기</button><button type="button" data-sv="del">삭제</button>' : '');
    bar.insertAdjacentHTML('beforeend', '<p role="status">' + esc(say || (a.length || naming ? '' : '지금 식단과 집에 있는 재료를 저장해 두고 다시 불러올 수 있어요.')) + '</p>');
    if (q) { var x = $(q, bar); if (x) { x.focus({ preventScroll: true }); if (x.select && x.type === 'text') { x.select(); } } }
  }
  var BLOCK = ' 이 브라우저는 저장이 막혀 있어 창을 닫으면 사라져요.';
  /* 지우기·덮어쓰기는 한 번 더 눌러야 한다 */
  function sure(b, t) {
    if (b.dataset.sure) { return true; }
    var o = b.textContent; b.dataset.sure = 1; b.textContent = t; b.classList.add('ask');
    setTimeout(function () { if (b.isConnected) { delete b.dataset.sure; b.textContent = o; b.classList.remove('ask'); } }, 4000);
    return false;
  }
  bar.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = kept(), n = C.named(a, $('input', bar).value, Date.now()), lost = a.length >= C.KEEP ? a[C.KEEP - 1].name : '';
    a.unshift(C.snap(S, n, Date.now())); naming = false; at = 0;
    var ok = keep(a); drawSaves('‘' + n + '’으로 저장했어요.' + (lost ? ' ' + C.KEEP + '개가 넘어 가장 오래된 ‘' + lost + '’은 지웠어요.' : '') + (ok ? '' : BLOCK), '[data-sv="new"]');
  });
  bar.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') { at = +e.target.value; } });
  bar.addEventListener('keydown', function (e) { if (e.key === 'Escape' && naming) { naming = false; drawSaves('', '[data-sv="new"]'); } });
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sv]'); if (!b) { return; }
    var a = kept(), v = b.dataset.sv, k = $('select', bar) ? +$('select', bar).value : -1, one = a[k];
    if (v === 'new') { naming = true; drawSaves('', 'input'); return; }
    if (v === 'cancel') { naming = false; drawSaves('', '[data-sv="new"]'); return; }
    if (!one) { drawSaves('다른 창에서 지운 식단이에요.'); return; }
    if (v === 'load') {
      var r = C.restore(JSON.stringify(one), RS); if (!r.slots) { drawSaves('저장한 요리가 지금은 없어 불러올 수 없어요.'); return; }
      ['people', 'trip', 'meals', 'kid', 'have', 'slots', 'shown'].forEach(function (x) { S[x] = r[x]; });
      at = k; box.classList.remove('stale'); draw(); if (S.trip !== S.shown) { hint(); }
      drawSaves('‘' + one.name + '’을 불러왔어요.', '[data-sv="load"]');
    } else if (v === 'over' && sure(b, '한 번 더 누르면 덮어써요')) {
      a.splice(k, 1); a.unshift(C.snap(S, one.name, Date.now())); at = 0;
      var ok = keep(a); drawSaves('‘' + one.name + '’을 지금 식단으로 덮어썼어요.' + (ok ? '' : BLOCK), '[data-sv="over"]');
    } else if (v === 'del' && sure(b, '한 번 더 누르면 지워요')) {
      a.splice(k, 1); at = Math.min(k, a.length - 1); keep(a); drawSaves('‘' + one.name + '’을 지웠어요.', a.length ? '[data-sv="del"]' : '[data-sv="new"]');
    }
  });
  window.addEventListener('storage', function (e) { if (e.key === BOX && !naming) { drawSaves(); } });

  function draw() { drawSet(); drawMeals(); drawShop(); save(); drawSaves(); }

  function toggle(a, v) { var k = a.indexOf(v); if (k < 0) { a.push(v); } else { a.splice(k, 1); } }
  function sorted() { S.slots = C.order(S.slots); }
  /* 끼니를 켜면 그 끼니만 더하고, 끄면 그 끼니만 뺀다. 나머지 메뉴는 그대로 둔다 */
  function meal(m) {
    var on = want().slice(), k = on.indexOf(m); if (k < 0) { on.push(m); } else { on.splice(k, 1); }
    S.meals = ORDER.filter(function (x) { return on.indexOf(x) > -1; });
    if (k > -1) { S.slots = S.slots.filter(function (s) { return s.m !== m; }); return; }
    if (S.trip && !S.shown) { hint(); return; }              /* 비운 뒤 일정만 고른 때: ‘식단 짜기’를 누를 때 한꺼번에 채운다 */
    C.slots(S.shown || 1, [m]).forEach(function (t) {
      if (S.slots.length >= C.MAX || S.slots.some(function (s) { return s.d === t[0] && s.m === m; })) { return; }
      var n = { d: t[0], m: m, id: null }; S.slots.push(n); n.id = C.next(RS, S, S.slots, S.slots.length - 1) || null;
    });
    sorted();
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) { return; }
    var d = b.dataset;
    if (d.step) { S.people = Math.min(6, Math.max(1, S.people + (+d.step))); drawSet(); drawShop(); save(); }
    else if (d.trip) { S.trip = +d.trip; if (S.meals && !S.meals.length) { S.meals = null; } drawSet(); save(); hint(); }
    else if (d.meal) { meal(d.meal); drawSet(); drawMeals(); drawShop(); save(); }
    else if (d.kid !== undefined) { S.kid = !S.kid; drawSet(); drawShop(); save(); hint(); }
    else if (d.go !== undefined) {
      /* 새로 짜면 양념 체크만 남긴다(지난 식단의 고기·채소까지 빠지지 않게) */
      var keep = {}; RS.forEach(function (r) { r.ings.forEach(function (i) { if (i.g === C.GROUPS[3]) { keep[i.n] = 1; } }); });
      S.have = S.have.filter(function (n) { return keep[n]; });
      if (!want().length) { S.meals = null; }              /* 아무것도 고르지 않고 누르면 흔한 1박2일로 */
      if (!S.trip) { S.trip = S.meals ? 1 : 2; }
      make(); box.classList.remove('stale'); draw();
    }
    else if (d.reset !== undefined) {        /* 모두 비운다: 일정·끼니·메뉴·체크가 없는 상태 */
      S.people = 2; S.trip = 0; S.shown = 0; S.meals = []; S.kid = false; S.have = []; S.slots = []; at = -1;
      box.classList.remove('stale'); draw();
    }
    else if (d.one) { S.slots = [{ d: 1, m: BY[d.one].meals[0], id: d.one }]; drawMeals(); drawShop(); save(); drawSaves(); focus('.cplact button'); }
    else if (d.next) { var k = +d.next; S.slots[k].id = C.next(RS, S, S.slots, k); drawMeals(); drawShop(); save(); focus('[data-next="' + k + '"]'); }
    else if (d.del) { S.slots.splice(+d.del, 1); drawMeals(); drawShop(); save(); focus('.cpladd summary'); }
    else if (d.open) { open(d.open, true); }
    else if (d.add !== undefined) {
      var s = all('.cpladd select', box), n = { d: +s[0].value, m: s[1].value, id: null };
      if (S.slots.length >= C.MAX) { return; }
      S.slots.push(n); n.id = C.next(RS, S, S.slots, S.slots.length - 1) || null; sorted(); drawMeals(); drawShop(); save();
    }
    else if (d.sort) { S.sort = d.sort; drawShop(); save(); var f = $('[data-sort="' + d.sort + '"]', shop); if (f) { f.focus({ preventScroll: true }); } }
    else if (d.copy !== undefined) { copy(b); }
  });
  function focus(q) { var x = $(q, meals); if (x) { x.focus({ preventScroll: true }); } }
  function hint() { box.classList.add('stale'); }
  box.addEventListener('change', function (e) {
    var at = e.target.getAttribute('data-slot');
    if (at !== null) {                       /* 끼니를 바꾸면 메뉴는 두고, 그 끼니에 안 맞을 때만 새로 고른다 */
      var s = S.slots[+at]; s.m = e.target.value;
      if (!BY[s.id] || BY[s.id].meals.indexOf(s.m) < 0) { s.id = null; s.id = C.next(RS, S, S.slots, +at) || null; }
      sorted(); drawMeals(); drawShop(); save(); focus('[data-slot="' + S.slots.indexOf(s) + '"]'); return;
    }
    var n = e.target.getAttribute('data-have'); if (!n) { return; }
    toggle(S.have, n); e.target.closest('li').classList.toggle('have', e.target.checked); save();
  });
  function copy(b) {
    var t = C.text(RS, { people: S.people, trip: S.shown, kid: S.kid, sort: S.sort }, S.slots, S.have), say = $('.cplsay', shop);
    function ok() { b.textContent = '복사했어요'; say.textContent = '장보기 목록을 복사했습니다.'; setTimeout(function () { b.textContent = '재료 복사'; say.textContent = ''; }, 1800); }
    function no() {                      /* 앱 안 브라우저처럼 클립보드가 막힌 곳: 예전 방식으로 한 번 더 */
      var a = $('.cpltext', shop), done = false; a.hidden = false; a.value = t; a.focus({ preventScroll: true }); a.select();
      try { a.setSelectionRange(0, t.length); done = document.execCommand('copy'); } catch (e) { }
      if (done) { a.hidden = true; b.focus({ preventScroll: true }); ok(); } else { say.textContent = '복사가 막혀 있어요. 아래 글을 길게 눌러 복사해 주세요.'; }
    }
    try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); }
  }
  draw(); if (S.trip !== S.shown) { hint(); }

  /* ── 요리 찾기: 끼니·조건은 모두, 있는 재료는 하나라도 맞으면 ── */
  var F = { meal: 'all', cond: [], have: [] }, find = $('#cookFind'), count = $('#cookCount'), empty = $('#cookEmpty'), q = $('#q');
  function apply() {
    RS.forEach(function (r) {
      var hit = F.have.filter(function (k) { return r.h.indexOf(+k) > -1; }).length;
      var on = (F.meal === 'all' || r.meals.indexOf(F.meal) > -1) && F.cond.every(function (c) { return r.c.indexOf(c) > -1; }) && (!F.have.length || hit > 0);
      LI[r.id].classList.toggle('off', !on);
      LI[r.id].style.order = F.have.length ? (F.have.length - hit) * 1000 + r.k : '';
    });
    tally();
  }
  function tally() {
    var n = RS.filter(function (r) { var c = LI[r.id].classList; return !c.contains('off') && !c.contains('is-hidden'); }).length;
    count.textContent = '요리 ' + n + '가지'; empty.hidden = n > 0;
  }
  find.addEventListener('click', function (e) {
    var b = e.target.closest('.cdc'); if (!b) { return; }
    var k = b.dataset.k, v = b.dataset.v;
    if (k === 'meal') { F.meal = v; } else { toggle(F[k], v); }
    all('.cdc', find).forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.k === 'meal' ? F.meal === x.dataset.v : F[x.dataset.k].indexOf(x.dataset.v) > -1)); });
    apply();
  });
  $('button', empty).addEventListener('click', function () {
    F = { meal: 'all', cond: [], have: [] };
    all('.cdc', find).forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.k === 'meal' && x.dataset.v === 'all')); });
    if (q && q.value) { q.value = ''; q.dispatchEvent(new Event('input')); }
    apply();
  });
  /* 위쪽 검색이 무엇으로 바뀌든(입력·지우기·초기화·Esc) 보이는 요리를 다시 센다 */
  if (window.MutationObserver) { new MutationObserver(tally).observe(grid, { subtree: true, attributes: true, attributeFilter: ['class'] }); }
  tally();

  /* ── 상세 창: 요리마다 주소(#cook-이름)가 있고 뒤로 가기로 닫힌다 ── */
  var dlg = document.getElementById('cookBox'), cur = null, serv = 2, pushed = false, top = 0;
  function fill() {
    var r = BY[cur];
    all('.cdings li', dlg).forEach(function (li, k) { $('b', li).textContent = C.amount(r.ings[k], serv, r.base); });
    $('[data-serv]', dlg).textContent = serv + '명';
    all('[data-s]', dlg).forEach(function (b) { b.disabled = b.dataset.s < 0 ? serv <= 1 : serv >= 6; });
  }
  function open(id, push) {
    var r = BY[id]; if (!r || !dlg.showModal) { return; }
    if (!cur) { top = window.pageYOffset; }
    cur = id; serv = S.people;
    if (push) {
      history.replaceState(null, '', '#c-cook'); history.pushState(null, '', '#cook-' + id); pushed = true;
    }
    var p = $('.cdpic img', LI[id]);
    dlg.innerHTML = '<div class="cdin"><button type="button" class="cdx" data-x aria-label="닫기">×</button>' + (p ? '<div class="cdhero">' + p.outerHTML.replace(' loading="lazy"', '') + '</div>' : '') +
      '<div class="cdpad"><h2 id="cookBoxT" tabindex="-1">' + esc(r.name) + '</h2>' + $('.cdbody', LI[id]).innerHTML + '</div></div>' +
      '<div class="cdbar"><select aria-label="담을 끼니">' + S.slots.map(function (s, k) { return '<option value="' + k + '"' + (r.meals.indexOf(s.m) > -1 ? ' data-fit' : '') + '>' + C.DAYS[s.d] + ' ' + C.MEALS[s.m] + (BY[s.id] ? ' (' + esc(BY[s.id].name) + ' 대신)' : '') + '</option>'; }).join('') +
      (S.slots.length < C.MAX ? '<option value="new">새 끼니로 더하기</option>' : '') + '</select><button type="button" data-put>식단에 담기</button></div>';
    $('.cdings .cdh small', dlg).outerHTML = '<span class="cpstep" role="group" aria-label="인원"><button type="button" data-s="-1" aria-label="한 명 줄이기">−</button><b data-serv aria-live="polite"></b><button type="button" data-s="1" aria-label="한 명 늘리기">+</button></span>';
    var fit = $('option[data-fit]', dlg); $('select', dlg).value = fit ? fit.value : S.slots.length < C.MAX ? 'new' : '0';
    fill();
    if (!dlg.open) { dlg.showModal(); }
    document.documentElement.classList.add('cdlock');
    $('.cdin', dlg).scrollTop = 0; $('#cookBoxT', dlg).focus({ preventScroll: true });
  }
  function shut() {
    if (!dlg.open) { return; }
    dlg.close(); document.documentElement.classList.remove('cdlock'); cur = null;
    var y = top;                                    /* 보던 자리로 */
    setTimeout(function () { if (location.hash === '#c-cook') { window.scrollTo({ top: y, behavior: 'instant' }); } }, 0);
  }
  function leave() {                       /* 닫기 단추·바깥·Esc: 넣어 둔 주소도 함께 되돌린다 */
    var back = pushed; pushed = false; shut();
    if (back) { history.back(); } else if (/^#cook-/.test(location.hash)) { history.replaceState(null, '', '#c-cook'); }
  }
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); leave(); });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('[data-x]')) { leave(); return; }
    var b = e.target.closest('button'); if (!b) { return; }
    if (b.dataset.s) { serv = Math.min(6, Math.max(1, serv + (+b.dataset.s))); fill(); }
    if (b.dataset.put !== undefined) {
      b.disabled = true;                   /* 두 번 눌러도 한 번만 담는다 */
      var v = $('select', dlg).value, r = BY[cur], k = S.slots.map(function (s) { return s.id; }).indexOf(r.id);
      if (v === 'new') {
        if (S.slots.length < C.MAX) { S.slots.push({ d: S.slots.length ? S.slots[S.slots.length - 1].d : 1, m: r.meals[0], id: r.id }); sorted(); }
      } else { if (k > -1 && k !== +v) { S.slots[k].id = S.slots[+v].id; } S.slots[+v].id = r.id; }
      drawMeals(); drawShop(); save(); b.textContent = '담았어요'; setTimeout(leave, 550);
    }
  });
  /* 요즘 뜨는 음식: 확인한 지 60일이 지난 것은 빼고, 처음에는 아홉 가지만 보인다 */
  var hot = document.getElementById('cookHot'), more = document.getElementById('cookHotMore');
  if (hot && more) {
    all('li', hot).forEach(function (li) { if (old(li.getAttribute('data-t'))) { li.remove(); } });
    all('li', hot).forEach(function (li, k) { li.classList.toggle('more', k > 8); });
    more.hidden = hot.children.length < 10; if (!hot.children.length) { hot.parentNode.hidden = true; }
    more.addEventListener('click', function () { hot.classList.add('all'); more.hidden = true; var a = $('.more a', hot); if (a) { a.focus({ preventScroll: true }); } });
    hot.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || !dlg.showModal) { return; }
      e.preventDefault(); open(a.getAttribute('href').slice(6), true);
    });
  }
  grid.addEventListener('click', function (e) {
    var a = e.target.closest('.cdcard'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; }
    e.preventDefault(); if (!dlg.showModal) { var c = $('.cdbody', a.parentNode); c.hidden = !c.hidden; return; }   /* 창을 못 띄우는 브라우저는 그 자리에서 편다 */
    open(a.getAttribute('href').slice(6), true);
  });
  /* 사진은 가까워질 때 부른다. 첫 화면이라 한꺼번에 받지 않게 하고, 숨은 화면에서 lazy 가 멈추는 브라우저도 이걸로 풀린다 */
  var far = all('img[data-near]', document.getElementById('c-cook') || document);
  function near(i) { i.loading = 'eager'; if (!i.complete) { i.src = i.getAttribute('src'); } }
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (a) { a.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); near(e.target); } }); }, { rootMargin: '700px 0px' });
    far.forEach(function (i) { io.observe(i); });
  } else { far.forEach(near); }
  function route(first) {
    var id = (/^#cook-([a-z0-9-]+)$/.exec(location.hash) || [])[1];
    if (BY[id]) { if (cur !== id) { open(id, first); } } else { pushed = false; if (dlg.open) { shut(); } }
  }
  window.addEventListener('popstate', function () { pushed = false; route(false); if (cur) { pushed = false; } });
  window.addEventListener('hashchange', function () { route(false); });
  route(true);
})();
