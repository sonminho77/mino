/* 후원 창. 아래 네 칸만 채우면 된다.
   주소가 하나도 없으면 바닥글의 ‘후원하기’가 아예 나오지 않고, 하나만 있으면 그 줄만 나온다.
   kakao  카카오페이 송금 주소(https://qr.kakaopay.com/…)   kakaoQr  PC 에서 보여 줄 그 주소의 QR 그림 파일(없으면 비움)
   coffee Buy Me a Coffee 주소(https://buymeacoffee.com/…)
   people 이름을 올려도 좋다고 한 분만 적는다. 비우면 ‘후원해 주신 분들’이 나오지 않는다. 숫자는 이 목록의 수 그대로다 */
(function () {
  var S = window.SUPPORT || {
    kakao: '',
    kakaoQr: '',
    coffee: '',
    people: []
  };
  var ok = function (u, h) { return typeof u === 'string' && u.indexOf('https://' + h + '/') === 0 ? u : ''; };
  var kakao = ok(S.kakao, 'qr.kakaopay.com'), coffee = ok(S.coffee, 'buymeacoffee.com') || ok(S.coffee, 'www.buymeacoffee.com'), people = (S.people || []).filter(Boolean);
  var nav = document.querySelector('footer .fnav'), d = document.createElement('dialog');
  if ((!kakao && !coffee) || !nav || !d.showModal) { return; }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent), qr = !phone && kakao && S.kakaoQr;
  function row(u, ic, t, s, cls) { return '<a class="sprow ' + cls + '" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"><span class="spic" aria-hidden="true">' + ic + '</span><span><b>' + t + '</b><small>' + s + '</small></span></a>'; }
  var WON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 12 4-10 4 10 4-12M3 11h18"/></svg>';
  var CUP = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c-.8 1 .8 1.6 0 2.8M12.5 3.5c-.8 1 .8 1.6 0 2.8"/></svg>';
  d.className = 'spbox'; d.setAttribute('aria-labelledby', 'spT');
  d.innerHTML = '<h2 id="spT" tabindex="-1">후원하기</h2><p>보내 주신 후원금은 서버를 돌리고 캠핑놀이터를 고치고 넓히는 데 씁니다. 고맙습니다.</p>' +
    (kakao ? row(kakao, WON, '카카오페이', qr ? '아래 QR을 휴대폰으로 비추면 송금 화면이 열려요' : '한국에서 송금', 'won') : '') + (qr ? '<img class="spqr" src="' + esc(S.kakaoQr) + '" alt="카카오페이 송금 QR" width="180" height="180">' : '') +
    (coffee ? row(coffee, CUP, '카드 결제', 'Buy Me a Coffee · 해외에서도 가능', 'cup') : '') +
    (people.length ? '<details><summary>후원해 주신 분들 · ' + people.length + '</summary><p class="sppl">' + people.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</p></details>' : '') +
    '<button type="button">닫기</button>';
  var st = document.createElement('style');
  st.textContent = '.spbox{width:min(420px,calc(100% - 32px));margin:auto;padding:1.4rem 1.3rem 1.2rem;border:0;border-radius:18px;background:#fff;color:#111}.spbox::backdrop{background:rgba(0,0,0,.5)}.spbox h2{margin:0;font-size:1.2rem;outline:none}.spbox p{margin:.5rem 0 1rem;font-size:.92rem;line-height:1.6;color:#444}' +
    '.sprow{display:flex;align-items:center;gap:.85rem;min-height:64px;margin:.55rem 0;padding:.6rem .9rem;border:1px solid #DDD;border-radius:12px;color:#111;text-decoration:none}.sprow:hover{border-color:#111;color:#111}.sprow b,.sprow small{display:block}.sprow b{font-size:1rem}.sprow small{font-size:.8rem;color:#666}.spic{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:50%}.won .spic{background:#FFE27A;color:#3A2A00}.cup .spic{background:#F3E3D3;color:#5A3416}' +
    '.spqr{display:block;margin:.4rem auto .8rem}.spbox summary{cursor:pointer;padding:.6rem 0;font-size:.9rem;font-weight:700}.sppl{display:flex;flex-wrap:wrap;gap:.35rem;max-height:180px;overflow:auto}.sppl span{padding:.2rem .6rem;border-radius:8px;background:#F4F4F4;font-size:.84rem;color:#333}.spbox>button{display:block;width:100%;min-height:46px;margin-top:.8rem;border:0;border-radius:10px;background:#111;color:#fff;font:inherit;font-weight:700;cursor:pointer}footer .fnav button{padding:.5rem 1rem .5rem 0;border:0;background:none;color:#fff;font:inherit;font-size:.9rem;text-decoration:underline;text-underline-offset:2px;cursor:pointer}';
  document.head.appendChild(st); document.body.appendChild(d);
  var b = document.createElement('button'); b.type = 'button'; b.textContent = '후원하기'; nav.appendChild(b);
  b.addEventListener('click', function () { d.showModal(); document.getElementById('spT').focus(); });
  d.addEventListener('click', function (e) { if (e.target === d || e.target === d.lastElementChild) { d.close(); } });
})();
