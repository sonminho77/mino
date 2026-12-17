/* 중고 시세 갱신 — 브라우저 탭에서 실행하는 매물 추출 스크립트(javascript_tool로 이 파일 내용을 그대로 실행).
   당근(daangn.com/kr/search/buy-sell), 번개장터(m.bunjang.co.kr/search/products), 구글 검색(site:fleamarket.naver.com) 결과에서
   광고를 빼고 [{t: 제목, p: 가격(원)}] 배열을 돌려준다. 거래완료·예약중은 목록에 기본으로 안 나온다(당근·번개 기본 = 판매중). */
(function () {
  var host = location.hostname, out = [];
  function num(s) { var m = String(s || '').replace(/,/g, '').match(/(\d{3,})\s*원/); return m ? +m[1] : 0; }
  if (/daangn\.com/.test(host)) {
    document.querySelectorAll('a[href*="/buy-sell/"]').forEach(function (a) {
      var tx = (a.innerText || '').trim(); if (!tx || /광고/.test(tx)) { return; }
      if (/거래완료|판매완료/.test(tx)) { return; }
      var lines = tx.split('\n').map(function (s) { return s.trim(); }).filter(function (s) { return s && !/^(예약중|거래완료|바로구매|광고)$/.test(s); }), p = 0, t = lines[0];
      for (var i = 0; i < lines.length; i++) { if (/원$/.test(lines[i])) { p = num(lines[i]); break; } }
      if (p && t) { out.push({ t: t, p: p }); }
    });
  } else if (/bunjang\.co\.kr/.test(host)) {
    document.querySelectorAll('a[href*="/products/"]').forEach(function (a) {
      var tx = (a.innerText || '').trim(); if (!tx || /AD|광고|판매완료|예약중/.test(tx)) { return; }
      var lines = tx.split('\n').map(function (s) { return s.trim(); }).filter(Boolean), p = 0, t = '';
      lines.forEach(function (l) { if (!p && /^[\d,]+\s*원$/.test(l)) { p = num(l); } else if (!t && !/^\d+$/.test(l) && !/전$/.test(l) && !/원$/.test(l)) { t = l; } });
      if (p && t) { out.push({ t: t, p: p }); }
    });
  } else if (/google\./.test(host)) {
    // 매물 하나 = h3(제목) 하나. 구글이 여러 결과를 한 덩어리로 묶어도 제목과 가격이 엇갈리지 않게, 제목이 하나뿐인 가장 큰 상자까지만 올라가 읽는다.
    document.querySelectorAll('h3').forEach(function (h) {
      var b = h; while (b.parentElement && b.parentElement !== document.body && b.parentElement.querySelectorAll('h3').length === 1) { b = b.parentElement; }
      var tx = (b.innerText || ''); if (!/fleamarket\.naver\.com|N플리마켓/.test(tx) || /판매완료|예약중/.test(tx)) { return; }
      var m = tx.match(/₩\s?([\d,]+)\s*·\s*\d~\d일 배송/) || tx.match(/상품 금액,?\s*([\d,]{4,})원/);   // 구글 리치 스니펫의 판매가만(수수료 등 다른 금액 제외)
      if (m) { out.push({ t: h.innerText.trim(), p: +m[1].replace(/,/g, '') }); }
    });
  }
  var seen = {}; return out.filter(function (o) { var k = o.t + '|' + o.p; if (seen[k]) { return false; } seen[k] = 1; return true; });
})();
