// 선자령 능선: 눈 덮인 언덕, 풍력발전기, 눈보라
window.__winter=function(){const {T3:T,s:S}=__S;let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
S.traverse(o=>{if(o.isMesh&&new T.Box3().setFromObject(o).getSize(new T.Vector3()).x>6)o.visible=false;if(o.isHemisphereLight)o.intensity*=.35;if(o.isAmbientLight)o.intensity=.08;if(o.isDirectionalLight)o.intensity=0;if(o.isPoints)o.visible=false});
if('environmentIntensity' in S)S.environmentIntensity=.14;S.fog=new T.FogExp2(0xa9b9cc,.0135);
S.add(new T.Mesh(new T.SphereGeometry(190,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 p;vec3 h(vec3 c){return pow(c/255.,vec3(2.2));}float n(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(n(i),n(i+vec2(1,0)),f.x),mix(n(i+vec2(0,1)),n(i+vec2(1,1)),f.x),f.y);}
void main(){float y=p.y;vec3 o=mix(h(vec3(176.,192.,212.)),h(vec3(104.,126.,158.)),smoothstep(.0,.22,y));o=mix(o,h(vec3(44.,62.,96.)),smoothstep(.18,.62,y));float c=ns(vec2(p.x*5.+y*3.,y*16.))*.6+ns(vec2(p.x*11.,y*34.))*.4;o=mix(o,h(vec3(150.,168.,192.)),smoothstep(.45,.9,c)*.35*smoothstep(.6,.05,y));gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`})));
const hgt=(x,z)=>{const r=Math.hypot(x,z),k=Math.min(1,Math.max(0,(r-3)/9));let y=(Math.sin(x*.16+1)*Math.cos(z*.13)*.9+Math.sin(x*.42+z*.3)*.22+Math.sin(x*1.1-z*.8)*.06)*k-.012;if(z<-8)y+=Math.pow((-8-z)/30,1.35)*4.2*(.72+.28*Math.sin(x*.045+.8));if(z<-62)y-=(-62-z)*.35;return y};window.__hgt=hgt;
{const g=new T.PlaneGeometry(240,200,380,320);g.rotateX(-Math.PI/2);g.translate(0,0,-40);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hgt(p.getX(i),p.getZ(i))+(rnd()-.5)*.02+Math.sin(p.getX(i)*1.7+p.getZ(i)*.9+Math.sin(p.getZ(i)*.7)*1.5)*.035*Math.min(1,Math.max(0,(Math.hypot(p.getX(i),p.getZ(i))-2.2)/2)));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb4c2dc,roughness:.96}));m.receiveShadow=true;S.add(m)}
const w=new T.MeshStandardMaterial({color:0xe6ebf2,roughness:.6});
const turb=(x,z,H,a)=>{const G=new T.Object3D(),y=hgt(x,z)-.3;const t=new T.Mesh(new T.CylinderGeometry(H*.012,H*.024,H,20),w);t.position.y=H/2;G.add(t);const nc=new T.Mesh(new T.BoxGeometry(H*.04,H*.04,H*.12),w);nc.position.set(0,H,0);G.add(nc);const hub=new T.Mesh(new T.SphereGeometry(H*.026,16,12),w);hub.position.set(0,H,H*.07);G.add(hub);
const sh=new T.Shape();sh.moveTo(-H*.010,0);sh.quadraticCurveTo(-H*.030,H*.10,-H*.016,H*.26);sh.lineTo(-H*.003,H*.52);sh.lineTo(H*.004,H*.52);sh.quadraticCurveTo(H*.014,H*.2,H*.010,0);const bg=new T.ExtrudeGeometry(sh,{depth:H*.006,bevelEnabled:false});
for(let i=0;i<3;i++){const b=new T.Mesh(bg,w);b.position.set(0,H,H*.075);b.rotation.z=a+i*Math.PI*2/3;G.add(b)}G.position.set(x,y,z);G.rotation.y=.35;S.add(G)};
turb(10.5,-30,8.2,.35);turb(-1.5,-44,8.2,1.1);turb(-13,-40,8.2,.75);turb(24,-50,8.2,.1);turb(-27,-54,8.2,1.7);turb(8,-60,8.2,.5);
const k=new T.DirectionalLight(0xdfe8ff,1.25);k.position.set(-8,9,8);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});k.shadow.bias=-.0006;S.add(k);S.add(new T.HemisphereLight(0xc6d5ee,0x8ea0c0,.75));
};
// 바람에 날리는 눈줄기
window.__blow=function(cam,n){const {T3:T,s:S}=__S;const c=document.createElement('canvas');c.width=128;c.height=32;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(64,16,62,5,0,0,7);x.fill();const t=new T.CanvasTexture(c);const M=new T.SpriteMaterial({map:t,transparent:true,opacity:.62,depthWrite:false,fog:false,rotation:-.28});
for(let i=0;i<n;i++){const s=new T.Sprite(M);const d=Math.random();s.position.set(cam[0]*(1-d)+(Math.random()-.5)*(4+16*d),Math.random()*(1.6+6*d),cam[2]*(1-d)*.86-12*d);const L=.05+.16*d+Math.random()*.05;s.scale.set(L*2.4,L*.5,1);S.add(s)}};
window.__glow=function(o){const {T3:T,s:S}=__S;o=o||{};
// tent = group containing MeshPhysicalMaterial fabric
let box=new T.Box3(),found=false;S.traverse(m=>{if(m.isMesh&&m.material&&m.material.isMeshPhysicalMaterial&&m.geometry.type==='BufferGeometry'&&m.material.map){let gp=m;while(gp.parent&&gp.parent!==S)gp=gp.parent;
 const b=new T.Box3().setFromObject(m);if(b.max.y-b.min.y>.5){box.union(b);found=true;m.material=m.material.clone();m.material.emissive=new T.Color(o.em||0xff9a45);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=o.ei??.75}}});
const c=box.getCenter(new T.Vector3());const L=(x,y,z,i,dist,col)=>{const l=new T.PointLight(col||0xffa45c,i,dist||9,2);l.position.set(x,y,z);S.add(l);return l};
L(c.x,.6,c.z,o.in??5,7);return {c:c.toArray(),min:box.min.toArray(),max:box.max.toArray(),found}};
window.__bulbs=function(a,b,n,sag,I){const {T3:T,s:S}=__S;const A=new T.Vector3(...a),B=new T.Vector3(...b);const P=[];for(let i=0;i<=40;i++){const t=i/40;const v=A.clone().lerp(B,t);v.y-=sag*4*t*(1-t);P.push(v)}
S.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),80,.006,5),new T.MeshStandardMaterial({color:0x20242c})));
for(let i=1;i<n;i++){const v=P[Math.round(i/n*40)];const m=new T.Mesh(new T.SphereGeometry(.032,14,10),new T.MeshBasicMaterial({color:0xffdf9e,toneMapped:false,fog:false}));m.position.copy(v);m.position.y-=.06;S.add(m);if(i%2){const l=new T.PointLight(0xffb066,I||.7,5,2);l.position.copy(m.position);S.add(l)}}
[A,B].forEach(v=>{const p=new T.Mesh(new T.CylinderGeometry(.018,.022,v.y+.2,8),new T.MeshStandardMaterial({color:0x2b2f36,metalness:.5,roughness:.5}));p.position.set(v.x,v.y/2-.1,v.z);p.castShadow=true;S.add(p)})};
window.__flakes=function(cam,n){const {T3:T,s:S}=__S;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);
[[n,.035,.75,16],[Math.round(n*.06),.06,.45,5]].forEach(([k,sz,op,R])=>{const a=[];for(let i=0;i<k;i++){a.push(cam[0]*.3+(Math.random()-.5)*R*1.6,Math.random()*7,cam[2]*.5+(Math.random()-.5)*R)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));S.add(new T.Points(g,new T.PointsMaterial({map:t,size:sz,transparent:true,opacity:op,depthWrite:false,fog:false})))})};
window.__shot=function(o){const {T3:T,s:S,r:R}=__S;const W=o.w||1080,H=o.h||1350;const cam=new T.PerspectiveCamera(o.fov||34,W/H,.05,400);cam.position.set(...o.pos);cam.lookAt(...o.look);R.setPixelRatio(o.pr||2);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.needsUpdate=true;R.toneMappingExposure=o.exp||1.05;R.render(S,cam);window.__cam=cam;return R.domElement.toDataURL('image/png')};

window.__lamp=function(x,y,z,I,r){const {T3:T,s:S}=__S;const m=new T.Mesh(new T.SphereGeometry(r||.035,16,12),new T.MeshBasicMaterial({color:0xffe2a0,toneMapped:false,fog:false}));m.position.set(x,y,z);m.scale.y=1.35;S.add(m);const l=new T.PointLight(0xffa04e,I,8,1.9);l.position.set(x,y+.12,z);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.002;l.shadow.camera.near=.16;S.add(l)};

// 열린 문 안쪽: 가운데 폴, 줄조명, 침구가 보이는 따뜻한 실내 (월드 좌표로 그림)
window.__inside=function(o){o=Object.assign({pole:1,span:.14,top:1.5,drop:.45,bw:.47},o||{});const {T3:T,s:S}=__S;let c=0;const mat=new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
fragmentShader:`varying vec3 w;vec3 h(vec3 c){return pow(c/255.,vec3(2.2));}float n(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){float t=(-.62-cameraPosition.z)/(w.z-cameraPosition.z);vec3 P=cameraPosition+(w-cameraPosition)*t;float x=P.x,y=P.y;float d=length(vec2(x*1.15,(y-1.12)*.8));
vec3 c=mix(h(vec3(255.,226.,160.)),h(vec3(236.,158.,78.)),smoothstep(.05,.75,d));c=mix(c,h(vec3(168.,92.,44.)),smoothstep(.6,1.35,d));
c*=1.-.10*smoothstep(.0,1.,abs(sin(x*9.)))*smoothstep(.5,1.4,y);
// 바닥
c=mix(h(vec3(150.,88.,50.)),c,smoothstep(.10,.13,y));
// 침구
float bx=smoothstep(${o.bw.toFixed(3)},${(o.bw-.005).toFixed(3)},abs(x));float top=.40-.018*sin(x*13.)-.02*abs(x);
float m=bx*smoothstep(.10,.105,y)*smoothstep(top+.006,top,y);
vec3 bl=h(vec3(188.,66.,48.));bl=mix(bl,h(vec3(243.,228.,200.)),step(.62,fract(y*15.)));bl=mix(bl,h(vec3(44.,56.,92.)),step(.86,fract(y*15.+.35)));
bl=mix(bl,h(vec3(250.,238.,214.)),smoothstep(.315,.32,y));bl*=.72+.28*smoothstep(.1,.4,y);c=mix(c,bl,m);
// 베개
for(int i=0;i<2;i++){float px=i==0?-${(o.bw*.45).toFixed(3)}:${(o.bw*.45).toFixed(3)};float e=length(vec2((x-px)/.155,(y-.435)/.062));c=mix(c,h(vec3(255.,246.,226.))*(.8+.2*smoothstep(.38,.48,y)),smoothstep(1.,.93,e));}
// 가운데 폴
c=mix(c,h(vec3(112.,66.,36.)),smoothstep(.017,.013,abs(x))*step(.46,y)*${o.pole.toFixed(1)});
// 줄조명
for(int i=0;i<9;i++){float q=(float(i)-4.)*${o.span.toFixed(3)};float yy=${o.top.toFixed(3)}-${o.drop.toFixed(3)}*abs(q)+.04*sin(float(i)*2.4);float e=length(vec2(x-q,y-yy));c+=h(vec3(255.,220.,150.))*smoothstep(.10,.0,e)*.35;c=mix(c,h(vec3(255.,250.,230.)),smoothstep(.021,.015,e));}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
S.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color)return;const k=m.material.color,b=new T.Box3().setFromObject(m),h=b.max.y-b.min.y;if(h>1&&h<2.3&&b.max.x-b.min.x<2.8&&k.r<.06&&k.g<.06&&k.b<.06){if(c===0||!m.material.transparent){m.material=mat;c++}else m.visible=false}});return c};
