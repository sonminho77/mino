window.__winter=function(){
const B0=window.__snowY??-.16;
const {T3:T,s:S,r:R}=__S;let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const n2=(x,z)=>Math.sin(x*.31+1.3)*Math.cos(z*.27+.4)*.5+Math.sin(x*.83+z*.51)*.22+Math.sin(x*1.9-z*1.3)*.07;
// hide old ground, dim old lights
S.traverse(o=>{if(o.isMesh&&((o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width>20)||(window.__snowY!=null&&new T.Box3().setFromObject(o).getSize(new T.Vector3()).x>6)))o.visible=false;
 if(o.isHemisphereLight)o.intensity*=.16;if(o.isAmbientLight)o.intensity=.03;if(o.isDirectionalLight)o.intensity=0;if(o.isPoints)o.visible=false});
if('environmentIntensity' in S)S.environmentIntensity=.05;
S.fog=new T.FogExp2(0x6d7fa8,.0105);
// sky
const sky=new T.Mesh(new T.SphereGeometry(180,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 p;vec3 h(vec3 c){return pow(c/255.,vec3(2.2));}void main(){float y=p.y;vec3 a=h(vec3(255.,186.,140.)),b=h(vec3(214.,140.,158.)),c=h(vec3(84.,92.,158.)),d=h(vec3(26.,38.,92.)),e=h(vec3(10.,18.,46.));
vec3 o=mix(a,b,smoothstep(.0,.07,y));o=mix(o,c,smoothstep(.05,.19,y));o=mix(o,d,smoothstep(.16,.42,y));o=mix(o,e,smoothstep(.38,.8,y));gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`}));S.add(sky);
// stars
{const g=new T.BufferGeometry(),a=[];for(let i=0;i<420;i++){const t=rnd()*6.283,y=.24+rnd()*.7,q=Math.sqrt(1-y*y);a.push(q*Math.cos(t)*170,y*170,q*Math.sin(t)*170)}g.setAttribute('position',new T.Float32BufferAttribute(a,3));S.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:.75,fog:false})))}
// snow terrain with lake basin behind (z<-9)
const lakeZ=-30;const hgt=(x,z)=>{const r=Math.hypot(x,z);let k=Math.min(1,Math.max(0,(r-3.2)/6));let y=B0+n2(x,z)*.42*k+.0*k;const L=Math.hypot(x/34,(z-lakeZ)/15);if(L<1.25)y=Math.min(y,-.16-1.2*Math.min(1,(1.25-L)*2.4));if(z<-46)y+=(-46-z)*.05;return y};
{const g=new T.PlaneGeometry(220,220,330,330);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hgt(p.getX(i),p.getZ(i))+(rnd()-.5)*.03);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x93a6dc,roughness:.95}));m.receiveShadow=true;S.add(m)}
// lake
{const g=new T.CircleGeometry(40,72);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,new T.ShaderMaterial({toneMapped:false,uniforms:{},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 w;vec3 h(vec3 c){return pow(c/255.,vec3(2.2));}void main(){float t=smoothstep(-46.,-16.,w.z);float r=sin(w.z*5.+sin(w.x*.7)*1.4)*.5+.5;r*=.07;vec3 c=mix(h(vec3(246.,180.,150.)),h(vec3(96.,112.,170.)),smoothstep(.0,.6,t));c=mix(c,h(vec3(52.,68.,122.)),smoothstep(.55,1.,t));gl_FragColor=vec4(c*(1.-r),1.);
#include <colorspace_fragment>
}`}));m.scale.set(1,1,.45);m.position.set(0,-.62,lakeZ);S.add(m)}
// far hills
[[-86,9,0x55649a],[-70,6,0x3d4c80]].forEach(([z,h,c],k)=>{const sh=new T.Shape();sh.moveTo(-140,-4);for(let x=-140;x<=140;x+=2)sh.lineTo(x,h*(.55+.35*Math.sin(x*.045+k*2)+.18*Math.sin(x*.13+k)+.04*Math.sin(x*.9)));sh.lineTo(140,-4);const m=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:c,fog:false,toneMapped:false}));m.position.z=z;S.add(m)});
// snowy conifers
const cone=(r,h,jag)=>{const g=new T.ConeGeometry(r,h,14,3,true);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);const f=(h/2-y)/h;const a=Math.atan2(p.getZ(i),p.getX(i));const q=1+jag*f*(Math.sin(a*7)*.6+Math.sin(a*11+1)*.4);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q);p.setY(i,y-f*f*.12*h*(.5+.5*Math.sin(a*7)))}g.computeVertexNormals();return g};
const gG=cone(1,1.15,.2),gS=cone(.9,1.0,.22);const pts=[];
const put=(x,z,h)=>pts.push([x,z,h]);
for(let i=0;i<46;i++){const s=i%2?1:-1;{const zz=-13+rnd()*13;put(s*(7.5+rnd()*16+Math.max(0,zz+6)*.9),zz,3.4+rnd()*3.4)}}
for(let i=0;i<150;i++)put(-70+rnd()*140,-50-rnd()*14,3.5+rnd()*4);
const LY=6,mG=new T.InstancedMesh(gG,new T.MeshStandardMaterial({color:0x1d3a3a,roughness:1,side:T.DoubleSide}),pts.length*LY),mS=new T.InstancedMesh(gS,new T.MeshStandardMaterial({color:0xb9c8ee,roughness:.95,side:T.DoubleSide}),pts.length*LY),mT=new T.InstancedMesh(new T.CylinderGeometry(.07,.11,1,7),new T.MeshStandardMaterial({color:0x33261f,roughness:1}),pts.length);
const d=new T.Object3D();let q=0;pts.forEach(([x,z,h],i)=>{const y=hgt(x,z);const rot=rnd()*6;for(let k=0;k<LY;k++){const t=k/(LY-1),r=h*(.25*(1-t*.86)),lh=h*.3*(1-t*.35);const yy=y+h*.17+t*h*.72;d.position.set(x,yy,z);d.rotation.set((rnd()-.5)*.08,rot+k*1.1,(rnd()-.5)*.08);d.scale.set(r,lh,r);d.updateMatrix();mG.setMatrixAt(q,d.matrix);d.position.y=yy+lh*.13;d.scale.set(r*.97,lh*.8,r*.97);d.updateMatrix();mS.setMatrixAt(q,d.matrix);q++}d.position.set(x,y+h*.1,z);d.rotation.set(0,0,0);d.scale.set(h*.22,h*.3,h*.22);d.updateMatrix();mT.setMatrixAt(i,d.matrix)});
[mG,mS,mT].forEach(m=>{m.castShadow=true;m.receiveShadow=true;S.add(m)});
// light
const moon=new T.DirectionalLight(0x8ea6ff,.62);moon.position.set(-9,12,7);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:50});moon.shadow.bias=-.0006;S.add(moon);
const rim=new T.DirectionalLight(0xff9f86,.55);rim.position.set(2,3,-20);S.add(rim);
S.add(new T.HemisphereLight(0x7f94dc,0x4a5c9c,.42));
};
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
S.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color)return;const k=m.material.color,b=new T.Box3().setFromObject(m),h=b.max.y-b.min.y;if(!o.pole&&h>1.2&&b.max.x-b.min.x<.05&&Math.abs(b.max.x+b.min.x)<.04&&b.max.z>0&&b.max.z<.9){m.visible=false;return}if(h>1&&h<2.3&&b.max.x-b.min.x<2.2&&Math.abs(b.max.x+b.min.x)<.6&&m.geometry.type!=='TubeGeometry'&&k.r<.06&&k.g<.06&&k.b<.06){if(c===0||!m.material.transparent){m.material=mat;c++}else m.visible=false}});return c};
