// 전골 냄비와 휴대용 버너 — 직접 만든 모양(상표 없음). 좌표는 미터
window.__pot=function(x,y,z,k){k=k||1;const {T3:T,s:S}=__S;const G=new T.Object3D();let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const M=(c,r,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.6:r},o||{}));const add=(g,m,X,Y,Z,rx,ry,rz)=>{const q=new T.Mesh(g,m);q.position.set(X||0,Y||0,Z||0);q.rotation.set(rx||0,ry||0,rz||0);q.castShadow=q.receiveShadow=true;G.add(q);return q};
// 버너
const body=M(0x2b3038,.45,{metalness:.35}),steel=M(0xb9bec6,.3,{metalness:.8});
add(new T.BoxGeometry(.34,.05,.25),body,0,.035,0);add(new T.BoxGeometry(.35,.008,.26),steel,0,.063,0);
for(const s of[-1,1])for(const t of[-1,1])add(new T.CylinderGeometry(.01,.01,.012,12),body,s*.14,.006,t*.1);
add(new T.CylinderGeometry(.018,.02,.016,24),steel,.115,.036,.132,Math.PI/2);
for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;add(new T.BoxGeometry(.09,.016,.006),body,Math.cos(a)*.075,.074,Math.sin(a)*.075,0,-a)}
const fl=new T.MeshBasicMaterial({color:0x5aa2ff,transparent:true,opacity:.8,toneMapped:false});for(let i=0;i<22;i++){const a=i/22*6.283;const f=new T.Mesh(new T.ConeGeometry(.006,.022,8),fl);f.position.set(Math.cos(a)*.062,.079,Math.sin(a)*.062);G.add(f)}
// 냄비
const Y=.084,pot=M(0x1f2126,.42,{metalness:.25,side:T.DoubleSide});
add(new T.LatheGeometry([[0,0],[.115,0],[.13,.008],[.142,.06],[.146,.066],[.143,.069],[.137,.062],[.127,.014],[0,.01]].map(p=>new T.Vector2(...p)),64),pot,0,Y,0);
for(const s of[-1,1])add(new T.TorusGeometry(.032,.0065,12,28,Math.PI),pot,s*.142,Y+.052,0,Math.PI/2,0,s>0?-Math.PI/2:Math.PI/2);
const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const gr=g.createRadialGradient(256,256,20,256,256,256);gr.addColorStop(0,'#e2761f');gr.addColorStop(.7,'#c4500f');gr.addColorStop(1,'#8a2f08');g.fillStyle=gr;g.fillRect(0,0,512,512);for(let i=0;i<220;i++){g.beginPath();g.fillStyle=`rgba(255,${150+R()*50|0},60,${.12+R()*.28})`;g.arc(R()*512,R()*512,2+R()*9,0,7);g.fill()}
const bt=new T.CanvasTexture(c);bt.colorSpace=T.SRGBColorSpace;const L=Y+.05;add(new T.CircleGeometry(.1375,48),M(0xffc9a0,.75,{map:bt,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:.8}),0,L,0,-Math.PI/2);
// 건더기: 두부 · 대파 · 표고 · 배추 · 고기말이 · 어묵꼬치
const N=(c,r,e)=>M(c,r,{emissive:c,emissiveIntensity:e==null?.22:e});const tofu=N(0xfff3dc,.7),leek=N(0x7fb04a,.55),leekw=N(0xe9f2cf,.55),cap=N(0x7a4a2b,.75),stem=N(0xf1e2c4,.8),meat=N(0xa9543c,.7),nap=N(0xdfe8a8,.6),eo=N(0xc97a24,.55),stick=M(0xd9b57a,.8),egg=N(0xffb43a,.35),wht=N(0xfffdf4,.5),chil=N(0xd2331f,.4);
for(const[a,r]of[[.25,.082],[.62,.092],[.98,.083]])add(new T.BoxGeometry(.04,.018,.03),tofu,Math.cos(a)*r,L+.008,Math.sin(a)*r,(R()-.5)*.2,-a,(R()-.5)*.2);
for(const[a,r]of[[1.75,.088],[2.2,.096],[2.62,.086]]){const X=Math.cos(a)*r,Z=Math.sin(a)*r;const q=add(new T.SphereGeometry(.024,24,12,0,6.283,0,1.5),cap,X,L+.004,Z,.12,a,.1);q.scale.y=.62;for(const w of[.5,2.07])add(new T.BoxGeometry(.026,.002,.0035),stem,X,L+.0195,Z,.12,w,.1)}
for(let i=0;i<9;i++){const a=3.3+i*.13,r=.07+(i%3)*.017;add(new T.TorusGeometry(.0085,.0038,8,18),i%3?leek:leekw,Math.cos(a)*r,L+.007,Math.sin(a)*r,Math.PI/2+(R()-.5)*.5,(R()-.5)*.5)}
for(let i=0;i<5;i++){const a=4.7+i*.2,r=.095-(i%2)*.02;add(new T.SphereGeometry(.026,16,8,0,6.283,0,1.2),nap,Math.cos(a)*r,L-.004,Math.sin(a)*r,R()*.5,R()*3,.3).scale.set(1,.5,.7)}
for(let i=0;i<4;i++){const a=5.5+i*.17;add(new T.CylinderGeometry(.013,.013,.034,14),meat,Math.cos(a)*(.06+.03*(i%2)),L+.006,Math.sin(a)*(.06+.03*(i%2)),1.4,R()*3,0)}
{const q=add(new T.SphereGeometry(.027,24,12),wht,0,L-.002,.012);q.scale.y=.45;const y0=add(new T.SphereGeometry(.0155,20,12),egg,0,L+.007,.012);y0.scale.y=.6}
for(let i=0;i<6;i++){const a=R()*6.28,r=.03+R()*.08;add(new T.TorusGeometry(.006,.0022,8,14),chil,Math.cos(a)*r,L+.013,Math.sin(a)*r,1.3,R(),0)}
for(const[a,t]of[[-2.25,.5],[-1.8,.42],[-1.38,.5]]){const G2=new T.Object3D();const st=new T.Mesh(new T.CylinderGeometry(.0023,.0023,.2,8),stick);st.position.y=.075;G2.add(st);
for(let i=0;i<5;i++){const e=new T.Mesh(new T.CapsuleGeometry(.0058,.032,6,14),eo);e.scale.z=3;e.rotation.z=1.57+(i%2?.34:-.34);e.position.y=.006+i*.0135;e.castShadow=true;G2.add(e)}
G2.position.set(Math.cos(a)*.08,L-.004,Math.sin(a)*.08);G2.rotation.set(Math.sin(a)*t,0,-Math.cos(a)*t);G.add(G2)}
const l=new T.PointLight(0xffa95e,.2,1.1,2);l.position.set(0,L+.24,.14);G.add(l);
G.position.set(x,y,z);G.scale.setScalar(k);S.add(G);return L*k+y};
// 김: 냄비 위로 가볍게
window.__steam=function(x,y,z,n,h,o){const {T3:T,s:S}=__S;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,240,222,.5)');r.addColorStop(.5,'rgba(255,236,216,.16)');r.addColorStop(1,'rgba(255,236,216,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);for(let s=0;s<3;s++)for(let i=0;i<n;i++){const k=i/n;const m=new T.SpriteMaterial({map:t,transparent:true,opacity:(o||.32)*Math.sin(Math.PI*Math.min(1,k*1.15+.08))*(1-k*.6),depthWrite:false,fog:false});const p=new T.Sprite(m);const w=.05+k*.16;p.scale.set(w,w*1.25,1);p.position.set(x+(s-1)*.06*(1-k*.3)+Math.sin(k*6+s*2)*.03*(.3+k),y+k*h,z);S.add(p)}};
window.__bowl=function(x,y,z,col){const {T3:T,s:S}=__S;const G=new T.Object3D();const a=(g,m,Y)=>{const q=new T.Mesh(g,m);q.position.y=Y||0;q.castShadow=q.receiveShadow=true;G.add(q);return q};a(new T.LatheGeometry([[0,.003],[.028,.003],[.03,0],[.032,.006],[.052,.03],[.056,.044],[.054,.045],[.049,.03],[.028,.01],[0,.009]].map(p=>new T.Vector2(...p)),40),new T.MeshStandardMaterial({color:col||0xf3ead8,roughness:.35,side:T.DoubleSide}));const c=a(new T.CircleGeometry(.05,32),new T.MeshStandardMaterial({color:0xd98238,roughness:.2,emissive:0x5a2408,emissiveIntensity:.3}),.034);c.rotation.x=-Math.PI/2;G.position.set(x,y,z);S.add(G)};
