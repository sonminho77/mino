/* 개별 페이지 방문 집계 — 메인 페이지와 같은 익명 값을 써서 한 사람은 한 번만 센다 */
(function () {
  var SB = 'https://lrlhovxcdibmqgkpvozx.supabase.co', KEY = 'sb_publishable_hF10l1gBlWBaIyt3ef4gPA_swD6OUEU', VOL = 'basecamp.visitor', id = '';
  try { id = localStorage.getItem(VOL) || ''; } catch (e) { }
  if (!id) {
    id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    try { localStorage.setItem(VOL, id); } catch (e) { return; }
  }
  if (!window.fetch || navigator.webdriver) { return; }
  fetch(SB + '/rest/v1/rpc/record_visit', {
    method: 'POST', cache: 'no-store',
    headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_visitor_id: id })
  }).catch(function () { });
})();
