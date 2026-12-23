/* 홈 배너의 계절 풍경 네 장을 그린다.  실행: node tools/build_season.js  →  assets/season/{spring,summer,autumn,winter}.svg
   언제 어떤 계절을 보일지는 index.html <head> 의 data-season 스크립트가, 색은 같은 파일의 '계절 배너' CSS 가 정한다. */
const fs = require('fs'), path = require('path');
const P={
 spring:{far:'#DCE6D2',mid:'#BDD0AC',near:'#8FAE7E',tent:'#F7F1E4',tentS:'#DDD2BC',sun:'#F6E3C8'},
 summer:{far:'#B4D3CB',mid:'#76AB98',near:'#3E7A60',tent:'#F6F0E2',tentS:'#D8CDB6',sun:'#FBE7A9'},
 autumn:{far:'#E8D2B2',mid:'#CF9C62',near:'#96582F',tent:'#FBF3E3',tentS:'#E1CDAE',sun:'#F3B872'},
 winter:{far:'#CBD7E1',mid:'#A9BBC9',near:'#FFFFFF',tent:'#E9B45F',tentS:'#C98F3E',sun:'#FFFFFF'}};
function rng(s){return()=>{s=s*16807%2147483647;return s/2147483647}}
const X0=-800,X1=2400;   /* 넓은 화면에서 언덕이 잘리지 않게 좌우로 더 그린다 */
function hill(pts,h){let d=`M${X0} ${h}L${X0} ${pts[0][1]}`;for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,e]=pts[i+1],m=(a+c)/2;d+=`C${m} ${b} ${m} ${e} ${c} ${e}`}return d+`L${X1} ${h}Z`}
const FAR=[[-800,70],[-560,94],[-300,50],[0,96],[210,60],[430,92],[640,52],[860,88],[1090,44],[1330,84],[1600,56],[1860,92],[2130,48],[2400,80]],MID=[[-800,104],[-520,122],[-240,98],[0,112],[260,122],[520,96],[800,124],[1120,98],[1380,120],[1600,100],[1880,124],[2160,102],[2400,116]],NEAR=[[-800,142],[-400,154],[0,150],[300,136],[700,154],[1000,142],[1300,152],[1600,138],[2000,153],[2400,144]];
function at(pts,x){for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,e]=pts[i+1];if(x>=a&&x<=c){const t=(x-a)/(c-a),u=t*t*(3-2*t);return b+(e-b)*u}}return 150}
function pine(x,y,h,c,snow){let s='';for(let k=0;k<3;k++){const w=h*(.2+.1*k),t=y-h+k*h*.24,b=t+h*.42;s+=`<path d="M${x} ${t}L${x+w} ${b}Q${x} ${b+h*.05} ${x-w} ${b}Z" fill="${c}"/>`;if(snow)s+=`<path d="M${x} ${t}L${x+w*.62} ${t+h*.26}Q${x+w*.25} ${t+h*.2} ${x} ${t+h*.25}Q${x-w*.3} ${t+h*.19} ${x-w*.62} ${t+h*.26}Z" fill="#fff"/>`}return `<rect x="${x-h*.025}" y="${y-h*.14}" width="${h*.05}" height="${h*.16}" fill="#5B4A3C"/>`+s}
function round(x,y,h,c,c2){return `<path d="M${x-h*.03} ${y}L${x-h*.015} ${y-h*.5}h${h*.03}L${x+h*.03} ${y}Z" fill="#6B5646"/><ellipse cx="${x}" cy="${y-h*.62}" rx="${h*.3}" ry="${h*.36}" fill="${c}"/><ellipse cx="${x-h*.1}" cy="${y-h*.72}" rx="${h*.15}" ry="${h*.18}" fill="${c2}" opacity=".65"/>`}
function svg(n){const p=P[n],r=rng(41),H=170;let s='';
 s+=`<circle cx="1180" cy="40" r="26" fill="${p.sun}" opacity="${n==='winter'?.9:.85}"/>`;
 s+=`<path d="${hill(FAR,H)}" fill="${p.far}"/>`;
 if(n==='winter')s+=`<path d="M560 66C600 54 615 52 640 52S690 58 730 68C705 66 690 74 668 68S610 74 560 66ZM1010 58C1050 46 1068 44 1090 44S1140 50 1180 60C1150 58 1130 68 1105 61S1050 66 1010 58Z" fill="#fff" opacity=".85"/>`;
 if(n==='winter')s+=[[-940,-2],[960,4],[1490,-4]].map(t=>`<path transform="translate(${t})" d="M560 66C600 54 615 52 640 52S690 58 730 68C705 66 690 74 668 68S610 74 560 66Z" fill="#fff" opacity=".85"/>`).join('');
 s+=`<path d="${hill(MID,H)}" fill="${p.mid}"/>`;
 for(let x=X0+20;x<X1;x+=34+r()*46){if(x>560&&x<1010&&r()<.55)continue;const y=at(MID,x)+3,h=20+r()*14;
  if(n==='winter')s+=pine(x,y,h,'#6F8A92',0);else if(n==='summer')s+=pine(x,y,h,'#4F8A74',0);else if(n==='spring')s+=r()<.45?round(x,y,h,'#EDC3C8','#F8DFE1'):round(x,y,h,'#9DBB8B','#B9CFA6');else s+=r()<.5?round(x,y,h,'#D98A3C','#EDB262'):round(x,y,h,'#B9562A','#D27B45')}
 if(n==='summer')s+=`<path d="M430 170C520 140 640 146 760 141S980 146 1080 170Z" fill="#CFE7EA"/><path d="M600 157h70M720 151h46M820 159h60" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
 s+=`<path d="${hill(NEAR,H)}" fill="${p.near}" ${n==='summer'?'opacity="1"':''}/>`;
 const big=[-740,-610,-520,-370,-250,-120,70,120,205,330,1240,1335,1420,1530,1690,1780,1960,2090,2200,2330];big.forEach((x,i)=>{const y=at(NEAR,x)+4,h=[58,44,64,48,60,42,62,44,56,40,46,66,48,60,42,58,64,46,60,50][i];
  if(n==='winter')s+=pine(x,y,h,'#3F5F5C',1);else if(n==='summer')s+=i%3===1?round(x,y,h,'#2F6A50','#4C8C6D'):pine(x,y,h,'#28594A',0);else if(n==='spring')s+=i%3===2?round(x,y,h,'#7FA36E','#A4C08E'):round(x,y,h,'#E7AEB7','#F6D5D8');else s+=i%3===1?pine(x,y,h,'#5E6B3E',0):round(x,y,h,i%2?'#C4592A':'#D9913B',i%2?'#DE8347':'#EDB765')});
 // 텐트와 모닥불
 const X=960,Y=at(NEAR,960)+3;
 s+=`<path d="M${X-44} ${Y}L${X} ${Y-40}L${X+44} ${Y}Z" fill="${p.tent}"/><path d="M${X} ${Y-40}L${X+44} ${Y}H${X+16}Z" fill="${p.tentS}"/><path d="M${X-9} ${Y}L${X} ${Y-22}L${X+9} ${Y}Z" fill="#2B2B2B"/><path d="M${X-5} ${Y-45}L${X} ${Y-39}L${X+5} ${Y-45}" stroke="#2B2B2B" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
 s+=`<circle cx="${X-74}" cy="${Y-6}" r="6" fill="#F0642D"/><path d="M${X-84} ${Y+1}l20 -4M${X-84} ${Y-3}l20 4" stroke="#6B4A34" stroke-width="2.6" stroke-linecap="round"/>`;
 if(n==='winter')for(let i=0;i<92;i++)s+=`<circle cx="${(X0+r()*(X1-X0)).toFixed(0)}" cy="${(r()*110).toFixed(0)}" r="${(1+r()*1.5).toFixed(1)}" fill="#fff"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} 0 ${X1-X0} ${H}" width="${X1-X0}" height="${H}">${s}</svg>`.replace(/-?\d+\.\d+/g,v=>String(Math.round(v*10)/10))}
for (const n of Object.keys(P)) { fs.writeFileSync(path.join(__dirname, '..', 'assets', 'season', n + '.svg'), svg(n) + '\n'); }
