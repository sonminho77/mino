// 테이블 소품과 러그 — 좌표는 미터, 데크 가운데가 (0,0,0)
window.__rug=function(x,z,w,d){const {T3:T,s:S}=__S;const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*d/w);const g=c.getContext('2d'),W=c.width,H=c.height;
g.fillStyle='#e9dcc3';g.fillRect(0,0,W,H);const band=(y,h,col)=>{g.fillStyle=col;g.fillRect(0,y,W,h)};
const B=H*.035;for(const k of[.1,.86]){band(H*k,B,'#8c3b2a');band(H*k+B*1.5,B*.35,'#24324f')}
for(const k of[.36,.64]){g.fillStyle='#24324f';for(let x0=0;x0<W;x0+=64){g.beginPath();g.moveTo(x0,H*k);g.lineTo(x0+32,H*k-22);g.lineTo(x0+64,H*k);g.lineTo(x0+32,H*k+22);g.fill()}g.fillStyle='#c9743a';for(let x0=0;x0<W;x0+=64){g.beginPath();g.moveTo(x0+18,H*k);g.lineTo(x0+32,H*k-9);g.lineTo(x0+46,H*k);g.lineTo(x0+32,H*k+9);g.fill()}}
for(let i=0;i<H;i+=3){g.fillStyle='rgba(60,40,20,.07)';g.fillRect(0,i,W,1)}for(let i=0;i<W;i+=4){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(i,0,1,H)}
const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.BoxGeometry(w,.012,d),new T.MeshStandardMaterial({map:t,color:0xb5a78f,roughness:1}));m.position.set(x,.007,z);m.receiveShadow=true;S.add(m);
const f=new T.MeshStandardMaterial({color:0xa8997d,roughness:1});for(const s of[-1,1])for(let i=0;i<46;i++){const q=new T.Mesh(new T.BoxGeometry(.05,.004,.008),f);q.position.set(x+s*(w/2+.022),.004,z-d/2+.02+i*(d-.04)/45);S.add(q)}};
window.__mug=function(x,y,z,r,col){const {T3:T,s:S}=__S;const G=new T.Object3D();const m=new T.MeshStandardMaterial({color:col||0xf3ead8,roughness:.35,side:T.DoubleSide});
G.add(new T.Mesh(new T.LatheGeometry([[0,.002],[.034,.002],[.038,.008],[.04,.075],[.0425,.08]].map(p=>new T.Vector2(...p)),36),m));
const rim=new T.Mesh(new T.TorusGeometry(.0415,.0022,8,36),new T.MeshStandardMaterial({color:0x24324f,roughness:.4}));rim.rotation.x=Math.PI/2;rim.position.y=.08;G.add(rim);
const co=new T.Mesh(new T.CircleGeometry(.038,28),new T.MeshStandardMaterial({color:0x3a2114,roughness:.25}));co.rotation.x=-Math.PI/2;co.position.y=.066;G.add(co);
const h=new T.Mesh(new T.TorusGeometry(.024,.0045,10,24,Math.PI),m);h.rotation.z=-Math.PI/2;h.position.set(.04,.042,0);G.add(h);
G.position.set(x,y,z);G.rotation.y=r||0;G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});S.add(G)};
window.__kettle=function(x,y,z,r){const {T3:T,s:S}=__S;const G=new T.Object3D();const m=new T.MeshStandardMaterial({color:0x8c2f24,roughness:.32,metalness:.1}),k=new T.MeshStandardMaterial({color:0x22262c,roughness:.5});
G.add(new T.Mesh(new T.LatheGeometry([[0,.002],[.066,.002],[.074,.012],[.076,.04],[.064,.085],[.045,.104],[.044,.108],[0,.118]].map(p=>new T.Vector2(...p)),40),m));
const n=new T.Mesh(new T.SphereGeometry(.009,14,10),k);n.position.y=.125;G.add(n);
G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.06,.04,0],[.09,.06,0],[.104,.092,0],[.118,.104,0]].map(p=>new T.Vector3(...p))),24,.0095,10),m));
const h=new T.Mesh(new T.TorusGeometry(.064,.0045,10,36,Math.PI),k);h.position.y=.094;G.add(h);
G.position.set(x,y,z);G.rotation.y=r||0;G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});S.add(G)};

// 연통 연기
window.__smoke=function(x,y,z,n){const {T3:T,s:S}=__S;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(205,214,235,.55)');r.addColorStop(.5,'rgba(190,202,228,.2)');r.addColorStop(1,'rgba(190,202,228,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);for(let i=0;i<n;i++){const k=i/n;const m=new T.SpriteMaterial({map:t,transparent:true,opacity:.5*(1-k)*(1-k*.3),depthWrite:false,fog:false});const p=new T.Sprite(m);const s=.1+k*.85;p.scale.set(s,s,1);p.position.set(x+k*k*1.5+Math.sin(k*9)*.09*k,y+k*1.9,z-k*.3);S.add(p)}};
// 낮은 스툴 테이블 옆 장작 선반 대신 정돈된 우드박스
window.__crate=function(x,z,ry){const {T3:T,s:S}=__S;const G=new T.Object3D();const m=new T.MeshStandardMaterial({color:0x9a6a3c,roughness:.8}),b=new T.MeshStandardMaterial({color:0x2b2f36,roughness:.5,metalness:.4});const bx=(w,h,d,X,Y,Z,M)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),M||m);q.position.set(X,Y,Z);q.castShadow=q.receiveShadow=true;G.add(q)};for(let i=0;i<3;i++){for(const s of[-1,1]){bx(.5,.075,.014,0,.06+i*.092,s*.16);bx(.014,.075,.32,s*.25,.06+i*.092,0)}}bx(.52,.018,.35,0,.315,0);for(const X of[-.24,.24])for(const Z of[-.15,.15])bx(.02,.31,.02,X,.155,Z,b);G.position.set(x,0,z);G.rotation.y=ry||0;S.add(G)};
