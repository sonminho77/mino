# 인스타 카드 제작 도구
1. `mk.js 설정.json` 시뮬레이터 3D 장면에 눈·숲·호수·조명을 더해 1080×1350 이미지로 뽑음 (저장소 폴더를 8767 포트로 띄운 뒤 실행, `winter.js` 저녁 / `winter_n.js` 밤)
2. `post.py 입력.png 출력.png 1` 빛 번짐 보정
3. `cards2.py`(왕송호수), `cards3.py`(일산화탄소) 글자 얹기 → `s2.js` 로 PNG 저장
필요: `npm i pretendard@1.3.9`, Playwright, Pillow, numpy. 작업 폴더에 복사해서 씀.
