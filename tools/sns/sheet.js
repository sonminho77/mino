// usage: node mk.js cfg.json
const {chromium}=require('playwright'),fs=require('fs');const C=JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.route('**/rpc/record_visit',r=>r.abort());p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(/^no|THREE|rror/.test(m.text()))console.log(m.text().slice(0,300))});
let h=fs.readFileSync('/home/claude/mino/index.html','utf8');const a=h.indexOf('  function sample() {'),z=h.indexOf('  /* ---------------- 3D ---------------- */',a);const W=C.site||400;
h=h.slice(0,a)+`function sample(){st.w=${W};st.d=${W};wIn.value=${W};dIn.value=${W};st.seq=1;st.items=[];st.sel=[];(window.__items||[]).forEach(d=>{var def=CAT[d[0]];if(!def){console.log('no '+d[0]);return;}st.items.push({id:'i'+(st.seq++),key:d[0],x:d[1],y:d[2],rot:d[3]||0,tcol:d[5],h:d[4]!=null?d[4]:(def.legs?st.legH/10:null)})});render();}\n`+h.slice(z);
h=h.replace('ENG.init(scene3d);','ENG.init(scene3d);window.__S={T3:T3,s:scene3d,c:cam3d,r:rend3d};');
await p.route('**/index.html',r=>r.fulfill({body:h,contentType:'text/html; charset=utf-8'}));
await p.goto('http://localhost:8767/index.html#c-home');await p.waitForTimeout(2500);
await p.selectOption('#simWxMode','clear');await p.selectOption('#simGround',C.ground||'deck');
await p.addScriptTag({path:__dirname+'/winter.js'});
await p.evaluate(()=>{window.__items=[['t93',10,10,0]];document.getElementById('simSample').click();document.getElementById('sim3d').click()});await p.waitForTimeout(5000);
for(const t of C.tents){const [id,w,d,h,col]=t;const x=(900-w)/2,y=(900-d)/2;await p.evaluate(a=>{window.__items=[a];document.getElementById('simSample').click()},['t'+id,x,y,0,null,col||undefined]);await p.waitForTimeout(1800);
const R=Math.max(w,d*.9,h*1.5)/100;const u=await p.evaluate(s=>__shot(s),{w:640,h:480,pr:1,fov:30,pos:[R*.95,h/100*.5+R*.55,R*1.75],look:[0,h/100*.42,0],exp:.95});fs.writeFileSync(__dirname+'/sheet/'+id+'.png',Buffer.from(u.split(',')[1],'base64'))}
await b.close()})()
