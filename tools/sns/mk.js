// usage: node mk.js cfg.json
const {chromium}=require('playwright'),fs=require('fs');const C=JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.route('**/rpc/record_visit',r=>r.abort());p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(/^no|THREE|rror/.test(m.text()))console.log(m.text().slice(0,300))});
let h=fs.readFileSync('/home/claude/mino/index.html','utf8');const a=h.indexOf('  function sample() {'),z=h.indexOf('  /* ---------------- 3D ---------------- */',a);const W=C.site||400;
h=h.slice(0,a)+`function sample(){st.w=${W};st.d=${W};wIn.value=${W};dIn.value=${W};st.seq=1;st.items=[];st.sel=[];${JSON.stringify(C.items)}.forEach(d=>{var def=CAT[d[0]];if(!def){console.log('no '+d[0]);return;}st.items.push({id:'i'+(st.seq++),key:d[0],x:d[1],y:d[2],rot:d[3]||0,tcol:d[5],h:d[4]!=null?d[4]:(def.legs?st.legH/10:null)})});render();}\n`+h.slice(z);
h=h.replace("DOOR = (st && st.door) || 'skin'","DOOR = window.__door||(st && st.door) || 'skin'");h=h.replace('ENG.init(scene3d);','ENG.init(scene3d);window.__S={T3:T3,s:scene3d,c:cam3d,r:rend3d};');
await p.route('**/index.html',r=>r.fulfill({body:h,contentType:'text/html; charset=utf-8'}));
if(C.door)await p.addInitScript(d=>{window.__door=d},C.door);
await p.goto('http://localhost:8767/index.html#c-home');await p.waitForTimeout(2500);
await p.selectOption('#simWxMode','clear');await p.selectOption('#simGround',C.ground||'deck');
await p.evaluate(()=>{document.getElementById('simSample').click();document.getElementById('sim3d').click()});await p.waitForTimeout(5000);
// 겨울 장면: 시뮬레이터의 풀밭·숲 배경(넓거나 멀리 있는 것)을 숨긴다
if(C.winter!==false)await p.evaluate(()=>{const {T3:T,s:S}=__S;let n=0;const L=[];S.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh||o.isSprite||o.isPoints||o.isLine)||!o.visible)return;const b=new T.Box3().setFromObject(o),z=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());if(Math.max(z.x,z.z)>7||Math.hypot(c.x,c.z)>5||o.isInstancedMesh){o.visible=false;n++;}});});
await p.addScriptTag({path:__dirname+'/'+(C.env||'winter.js')});await p.addScriptTag({path:__dirname+'/props.js'});await p.addScriptTag({path:__dirname+'/food.js'});
if(C.winter!==false){await p.evaluate(y=>{if(y!=null)window.__snowY=y;__winter()},C.snowY??null);console.log(JSON.stringify(await p.evaluate(o=>__glow(o),C.glow||{})));for(const s of C.bulbs||[])await p.evaluate(s=>__bulbs(...s),s);}
for(const s of C.lamps||[])await p.evaluate(s=>__lamp(...s),s);
if(C.pre)await p.evaluate(C.pre);
if(C.blow)await p.evaluate(([c,n])=>__blow(c,n),[C.shots[0].pos,C.blow]);
if(C.flakes)await p.evaluate(([c,n])=>__flakes(c,n),[C.shots[0].pos,C.flakes]);
for(const s of C.shots){const u=await p.evaluate(s=>__shot(s),s);fs.writeFileSync(__dirname+'/'+s.out,Buffer.from(u.split(',')[1],'base64'));console.log('APEX',s.out,JSON.stringify(await p.evaluate(()=>{const {T3:T,s:S}=__S;let best=null;S.traverse(m=>{if(m.isMesh&&m.visible&&m.material&&m.material.isMeshPhysicalMaterial&&m.material.map){const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){const v=new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);if(!best||v.y>best.y)best=v}}});const q=best.clone().project(__cam);return [(q.x+1)/2,(1-q.y)/2,best.toArray()]})))}
await b.close()})()
