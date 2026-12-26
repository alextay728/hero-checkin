// 13–14 岁「英雄集结」的 3D 场景，和 15–17 岁「夜读大楼」的画面
// 用到 screen.js 的 ROOM（r：[名字, 之前来过几次]，log：今天的签到）和 queue（还没登场的）
let G3=null;
function make3D(){
 const R=new T.WebGLRenderer({canvas:$('gl'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1.6,.1,120);
 sc.add(new T.HemisphereLight(0xfff0e0,0x6a3a80,.62));
 const sun=new T.DirectionalLight(0xffe6c8,.62);sun.position.set(-5,8,9);sc.add(sun);
 const ramp=new T.DataTexture(new Uint8Array([120,195,255]),3,1,T.LuminanceFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
 const toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp});
 const ink=new T.ShaderMaterial({side:T.BackSide,vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*.02;gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.12,.04,.16,1.);}'});
 // 把很多小零件合并成一个模型，画起来才快
 function bucket(){const L=[];const o=new T.Object3D();
  const add=(g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{o.position.set(...p);o.rotation.set(...r);o.scale.set(...(Array.isArray(s)?s:[s,s,s]));o.updateMatrix();const n=g.index?g.toNonIndexed():g.clone();n.applyMatrix4(o.matrix);L.push([n,new T.Color(c)])};
  const geo=()=>{let n=0;L.forEach(([g])=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3);let k=0;
   L.forEach(([g,c])=>{P.set(g.attributes.position.array,k*3);N.set(g.attributes.normal.array,k*3);for(let j=0;j<g.attributes.position.count;j++)K.set([c.r,c.g,c.b],(k+j)*3);k+=g.attributes.position.count});
   const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('normal',new T.BufferAttribute(N,3));b.setAttribute('color',new T.BufferAttribute(K,3));return b};
  return{add,geo}}
 const ball=new T.SphereGeometry(1,20,14),cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),cone=(r,h,n=10)=>new T.ConeGeometry(r,h,n),box=new T.BoxGeometry(1,1,1),tor=(r,t,a=Math.PI*2)=>new T.TorusGeometry(r,t,8,24,a);
 const cap=new T.SphereGeometry(1,22,12,0,Math.PI*2,0,Math.PI*.56);
 const LOOK={
  tiger:{skin:'#e9b184',hair:'#ff8a3c',top:'#c23b22',trim:'#ffe3b0',leg:'#3a1d2b',boot:'#ff8a3c'},
  bird:{skin:'#c98d63',hair:'#1f1b2b',top:'#2a2540',trim:'#ffd447',leg:'#f6ecd8',boot:'#2a2540'},
  flower:{skin:'#f7cfae',hair:'#7a1f4b',top:'#e8425a',trim:'#fff0d6',leg:'#5a1840',boot:'#e8425a'},
  wau:{skin:'#dda277',hair:'#123c4a',top:'#159c94',trim:'#ffe27a',leg:'#123c4a',boot:'#ffe27a'},
  rock:{skin:'#b97c55',hair:'#e8eef5',top:'#6d89ab',trim:'#dce8f3',leg:'#39465c',boot:'#8fb4d9'},
  storm:{skin:'#f3c6a5',hair:'#5a3fd0',top:'#8468ef',trim:'#f8f06b',leg:'#2c2360',boot:'#f8f06b'}};
 const cache={};
 function parts(id,l){const key=id+l;if(cache[key])return cache[key];const k=LOOK[id],b=bucket(),h=bucket(),L=bucket(),A=bucket(),dark='#2a1430',big=id==='rock'?1.22:1;
  // 腿与身体
  [-1,1].forEach(s=>{b.add(cyl(.15,.12,.55),k.leg,[s*.19*big,.45,0]);b.add(ball,k.boot,[s*.2*big,.15,.06],[0,0,0],[.17,.15,.25]);b.add(cyl(.17,.15,.16),k.boot,[s*.2*big,.3,0])});
  b.add(cyl(.37*big,.25*big,.72),k.top,[0,1.03,0]);b.add(cyl(.3*big,.34*big,.2),dark,[0,.72,0]);b.add(tor(.29*big,.05),k.trim,[0,.76,0],[Math.PI/2,0,0]);
  b.add(ball,k.trim,[0,1.17,.24*big],[0,0,Math.PI/4],[.13,.13,.13]);b.add(cyl(.13,.15,.16),k.skin,[0,1.44,0]);
  // 手臂
  [L,A].forEach((a,q)=>{const s=q?1:-1;a.add(cyl(.1,.095,.5),k.top,[0,-.27,0]);a.add(cyl(.13,.11,.2),k.trim,[0,-.5,0]);a.add(ball,k.skin,[0,-.66,0],[0,0,0],.125);a.add(ball,k.trim,[s*.03,0,0],[0,0,0],[.21*big,.18*big,.21*big]);if(l)a.add(cone(.09,.3),'#ffd447',[s*.12,.18,0],[0,0,-s*.7])});
  // 头和脸
  h.add(ball,k.skin,[0,0,0],[0,0,0],[.47,.45,.45]);
  [-1,1].forEach(s=>{h.add(ball,'#fff',[s*.17,-.02,.385],[0,s*.35,0],[.105,.13,.05]);h.add(ball,dark,[s*.165,-.025,.42],[0,s*.35,0],[.07,.105,.04]);h.add(ball,'#fff',[s*.165+.03,.025,.457],[0,0,0],[.022,.028,.012]);h.add(box,k.hair==='#e8eef5'?'#8d99ab':k.hair,[s*.18,.155,.42],[0,s*.35,s*.22],[.17,.035,.04]);h.add(ball,k.skin,[s*.46,-.04,0],[0,0,0],[.07,.1,.07])});
  h.add(ball,'#a33a3a',[.03,-.21,.4],[0,0,.1],[.09,.028,.03]);
  if(id!=='bird'&&id!=='storm'){h.add(cap,k.hair,[0,.04,-.05],[-.42,0,0],[.52,.52,.52]);[-.3,-.1,.12,.32].forEach((x,j)=>h.add(cone(.13,.34),k.hair,[x,.3,.35-Math.abs(x)*.3],[2.75,0,x*.9+(j%2?.2:-.1)]))}
  if(id==='tiger'){[-1,1].forEach(s=>{h.add(ball,k.hair,[s*.33,.47,-.02],[0,0,0],[.16,.17,.08]);h.add(ball,'#ffe3b0',[s*.33,.46,.05],[0,0,0],[.09,.1,.05]);h.add(cone(.05,.3,6),dark,[s*.2,.52,.05],[.5,0,-s*.5]);[L,A][s>0?1:0].add(ball,k.hair,[0,-.68,.03],[0,0,0],[.27,.25,.27]);[-1,0,1].forEach(z=>[L,A][s>0?1:0].add(cone(.05,.24,8),'#fff6e4',[z*.12,-.82,.2],[2.3,0,0]))});
   h.add(cone(.05,.3,6),dark,[0,.57,.05],[.5,0,0]);for(let j=0;j<7;j++)b.add(ball,j%2?dark:k.hair,[.1+j*.07,.75+j*j*.022,-.35-j*.06],[0,0,0],.1)}
  if(id==='bird'){h.add(cap,k.hair,[0,.03,-.05],[-.32,0,0],[.55,.56,.55]);h.add(cone(.17,.62),'#ffd447',[0,.42,.44],[1.75,0,0],[1,1,.8]);h.add(cone(.13,.42),'#ff7d3c',[0,.6,.24],[1.2,0,0]);[-1,1].forEach(s=>h.add(ball,'#fff',[s*.3,.3,.32],[0,0,0],.07));
   for(let j=-2;j<=2;j++)b.add(ball,Math.abs(j)===2?'#fff':k.hair,[j*.17,.85,-.36],[.22,0,j*.16],[.13,.62,.05]);
   L.add(tor(.72,.045,Math.PI*1.1),'#ffd447',[0,-.66,.12],[0,Math.PI/2,1.4]);L.add(cyl(.01,.01,1.4,5),'#fff',[0,-.66,-.0],[.0,0,0]);b.add(cyl(.13,.1,.7),'#8a4a2a',[.24,1.2,-.42],[0,0,-.4]);[0,1,2].forEach(j=>b.add(cone(.05,.2,5),'#ff7d3c',[.34+j*.07,1.62-j*.03,-.42],[0,0,-.4]))}
  if(id==='flower'){for(let j=0;j<5;j++){const a=j/5*Math.PI*2+.3;h.add(ball,'#e8425a',[Math.sin(a)*.5,.44,Math.cos(a)*.42],[Math.cos(a)*.25,a,0],[.34,.09,.36]);[[0,0],[.14,.1],[-.13,.12],[.02,.22]].forEach(([x,z])=>h.add(ball,'#fff0d6',[Math.sin(a)*(.46+z)+Math.cos(a)*x,.525-z*.12,Math.cos(a)*(.4+z)-Math.sin(a)*x],[0,0,0],[.05,.03,.05]))}
   h.add(cyl(.25,.3,.2),'#b8243f',[0,.55,0]);h.add(tor(.24,.05),'#ffd9b0',[0,.65,0],[Math.PI/2,0,0]);b.add(cyl(.26,.62,.55),k.top,[0,.55,0]);b.add(tor(.6,.045),k.trim,[0,.29,0],[Math.PI/2,0,0]);
   [-1,1].forEach(s=>h.add(ball,k.hair,[s*.44,-.28,-.06],[0,0,s*.2],[.13,.34,.13]));A.add(cyl(.035,.045,2),'#6b3a2a',[.13,-.4,.12],[0,0,-.42]);A.add(ball,'#4fe3cf',[.6,.6,.12],[0,0,0],.17);for(let j=0;j<5;j++){const a=j/5*6.283;A.add(ball,'#ff8fa0',[.56+Math.cos(a)*.2,.52+Math.sin(a)*.02,.12+Math.sin(a)*.2],[0,0,0],[.12,.05,.12])}}
  if(id==='wau'){b.add(ball,'#ffe27a',[0,1.72,-.42],[0,0,0],[1.05,.36,.05]);b.add(ball,'#ff5d6c',[0,1.72,-.37],[0,0,0],[.75,.2,.05]);[-1,1].forEach(s=>b.add(ball,'#fff',[s*.5,1.72,-.33],[0,0,0],[.12,.08,.04]));b.add(tor(.42,.13,Math.PI),'#ffe27a',[0,1.02,-.44],[0,0,Math.PI]);b.add(tor(.42,.06,Math.PI),'#159c94',[0,1.02,-.36],[0,0,Math.PI]);b.add(cyl(.03,.03,1.9),'#6b3a2a',[0,1.35,-.42]);b.add(cone(.1,.32),'#ff5d6c',[0,2.4,-.42]);
   h.add(tor(.49,.05),'#ff5d6c',[0,.14,-.02],[Math.PI/2-.12,0,0]);h.add(ball,k.hair,[0,.34,-.5],[0,0,0],[.17,.17,.17]);A.add(cyl(.045,.045,.3),dark,[0,-.68,.1],[Math.PI/2,0,0]);A.add(box,'#ffe27a',[0,-.68,.26],[0,0,0],[.26,.08,.05]);A.add(cone(.09,1.25,4),'#eafffb',[0,-.6,.9],[Math.PI/2-.08,0,0],[1,1,.4])}
  if(id==='rock'){[[-.5,.5],[-.36,.62],[.5,.5],[.36,.62]].forEach(([x,y],j)=>b.add(cone(.2,y,5),j%2?'#8fb4d9':'#56708f',[x*1.05,1.42+y*.28,-.05],[0,j,-x*.3]));[[-.5,.76],[.5,.76]].forEach(([x])=>b.add(cone(.08,.17,5),'#fff',[x*1.05,1.73,-.05],[0,0,-x*.3]));h.add(ball,'#e8eef5',[0,-.33,.22],[0,0,0],[.27,.19,.2]);
   L.add(cyl(.62,.62,.12,6),'#56708f',[0,-.5,.3],[Math.PI/2,0,0]);L.add(cyl(.52,.52,.14,6),'#b9d2ea',[0,-.5,.31],[Math.PI/2,0,0]);[[-.17,.44],[.03,.62],[.22,.4]].forEach(([x,y])=>{L.add(cone(.19,y,4),'#39465c',[x,-.72+y/2,.4],[0,Math.PI/4,0],[1,1,.35]);L.add(cone(.07,y*.35,4),'#fff',[x,-.72+y*.84,.42],[0,Math.PI/4,0],[1,1,.35])})}
  if(id==='storm'){h.add(new T.SphereGeometry(1,22,14,0,Math.PI*2,0,Math.PI*.62),k.top,[0,.03,-.08],[-.62,0,0],[.57,.58,.57]);h.add(cone(.2,.42),k.top,[0,.5,-.3],[-.8,0,0]);[-.25,-.02,.22].forEach(x=>h.add(cone(.12,.32),k.hair,[x,.27,.37-Math.abs(x)*.3],[2.8,0,x*1.2]));b.add(cyl(.33,.52,.5),k.top,[0,.68,0]);b.add(tor(.5,.04),k.trim,[0,.44,0],[Math.PI/2,0,0]);
   A.add(cyl(.03,.03,1.9),'#e8e4ff',[.12,-.4,.14],[0,0,-.5]);A.add(cone(.5,.32,8),'#f8f06b',[.6,.48,.14],[0,0,-.5]);A.add(cone(.05,.24,6),'#fff',[.73,.72,.14],[0,0,-.5]);A.add(tor(.1,.03,Math.PI),'#e8e4ff',[-.24,-1.24,.14],[0,0,Math.PI-.5]);[[0,0],[.1,-.16],[.0,-.32]].forEach(([x,y])=>b.add(box,k.trim,[x-.04,1.2+y*.6,.36],[0,0,-.7],[.2,.055,.05]))}
  if(l>1){const cy=id==='flower'?.9:.76;h.add(tor(.36,.035),'#ffd447',[0,cy,-.05],[Math.PI/2-.25,0,0]);for(let j=0;j<6;j++){const a=j/6*6.283;h.add(cone(.05,.16,5),'#ffd447',[Math.cos(a)*.36,cy+.1+Math.sin(a)*.08,-.05+Math.sin(a)*.34])}}
  return cache[key]={b:b.geo(),h:h.geo(),L:L.geo(),A:A.geo(),big}}
 function hero(id,l){const p=parts(id,l),g=new T.Group(),m=(q,par)=>{const o=new T.Group();o.add(new T.Mesh(q,toon),new T.Mesh(q,ink));par.add(o);return o};
  const body=new T.Group();g.add(body);m(p.b,body);const h=m(p.h,body);h.position.y=1.92;const L=m(p.L,body),A=m(p.A,body);L.position.set(-.45*p.big,1.3,0);A.position.set(.45*p.big,1.3,0);L.rotation.z=-.22;A.rotation.z=.22;
  if(l>0){const cape=new T.Mesh(new T.CylinderGeometry(.42,.72,1.15,14,1,true,Math.PI*.62,Math.PI*.76),new T.MeshToonMaterial({color:l>1?'#ffd447':HEROES.find(x=>x.id===id).c,side:T.DoubleSide,gradientMap:ramp}));cape.position.set(0,.86,-.06);body.add(cape)}
  g.userData={body,h,L,A,ph:Math.random()*6,jump:0};return g}
 function idle(g,t){const u=g.userData,s=Math.sin(t*2+u.ph);u.body.scale.y=1+s*.012;u.h.rotation.y=Math.sin(t*.7+u.ph)*.16;u.L.rotation.x=s*.07;u.A.rotation.x=-s*.07;if(u.jump>0){u.jump=Math.max(0,u.jump-.02);const q=u.jump*Math.PI*3;u.body.position.y=Math.abs(Math.sin(q))*.5;u.L.rotation.z=-.22-u.jump*1.6;u.A.rotation.z=.22+u.jump*1.6}else{u.body.position.y=0;u.L.rotation.z=-.22;u.A.rotation.z=.22}}

 // 手机上的英雄头像：用同一批 3D 模型拍照
 const pics=[];{const s2=new T.Scene();s2.add(new T.HemisphereLight(0xffffff,0x8a5aa0,.66));const d=new T.DirectionalLight(0xffffff,.6);d.position.set(-3,5,6);s2.add(d);const c2=new T.PerspectiveCamera(28,1,.1,50);c2.position.set(0,1.75,6.7);c2.lookAt(0,1.42,0);R.setPixelRatio(1);R.setSize(420,420,false);
  HEROES.forEach(h=>{s2.background=new T.Color(h.c).lerp(new T.Color('#2b0f38'),.55);const m=hero(h.id,0);m.rotation.y=-.3;s2.add(m);R.render(s2,c2);pics.push($('gl').toDataURL('image/jpeg',.88));s2.remove(m)});R.setPixelRatio(Math.min(devicePixelRatio,2))}

 // 场景：黄昏的雨林神殿
 {const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');let g=x.createLinearGradient(0,0,0,1024);[[0,'#4a1a6b'],[.38,'#c2407a'],[.62,'#ff8a5c'],[.78,'#ffd08a']].forEach(([p,k])=>g.addColorStop(p,k));x.fillStyle=g;x.fillRect(0,0,2048,1024);
  g=x.createRadialGradient(1330,600,60,1330,600,420);g.addColorStop(0,'#fff3c4');g.addColorStop(.24,'#ffe39aee');g.addColorStop(1,'#ffb36a00');x.fillStyle=g;x.fillRect(800,100,1200,924);
  x.fillStyle='#ffd9c055';[[300,240,260],[760,170,190],[1650,260,280],[1180,330,170]].forEach(([a,b,w])=>{for(let j=0;j<6;j++){x.beginPath();x.ellipse(a+(j-2.5)*w*.3,b+(j%2)*12,w*.26,20+(j%3)*9,0,0,7);x.fill()}});
  const ridge=(col,pts)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,1024);pts.forEach(([a,b])=>x.lineTo(a,b));x.lineTo(2048,1024);x.fill()};
  ridge('#b0487f',[[0,690],[260,610],[420,560],[520,470],[560,500],[600,430],[650,470],[690,415],[740,480],[790,455],[850,540],[1000,620],[1300,680],[1700,610],[2048,680]]);
  ridge('#7d2f72',[[0,730],[300,690],[640,730],[980,690],[1400,740],[1760,680],[2048,720]]);
  x.fillStyle='#4d1c57';for(let a=0;a<2100;a+=46){const y=770+Math.sin(a*.013)*26+Math.sin(a*.05)*16;x.beginPath();x.arc(a,y,44+(a*7%23),0,7);x.fill()}x.fillRect(0,780,2048,260);
  x.strokeStyle='#4d1c57';x.lineCap='round';[[210,560],[330,620],[1820,570],[1930,640],[1010,650]].forEach(([a,b])=>{x.lineWidth=11;x.beginPath();x.moveTo(a+20,820);x.quadraticCurveTo(a-10,700,a,b);x.stroke();x.lineWidth=9;for(let j=0;j<8;j++){const q=Math.PI*(j/7);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(q)*50,b-Math.sin(q)*50,a+Math.cos(q)*96,b-Math.sin(q)*36+30);x.stroke()}});
  const p=new T.Mesh(new T.PlaneGeometry(76,38),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));p.position.set(0,7.5,-26);sc.add(p)}
 const stone=(c)=>new T.MeshToonMaterial({color:c,gradientMap:ramp});
 const steps=new T.Group();sc.add(steps);
 const gate=new T.Group();sc.add(gate);
 const ring=new T.Mesh(new T.TorusGeometry(3.1,.34,10,48),stone('#7c4a86'));gate.add(ring);
 for(let j=0;j<12;j++){const a=j/12*6.283,m=new T.Mesh(new T.BoxGeometry(.5,.9,.62),stone(j%2?'#ffd08a':'#4fe3cf'));m.position.set(Math.cos(a)*3.1,Math.sin(a)*3.1,.05);m.rotation.z=a+Math.PI/2;m.scale.set(.6,.6,1);gate.add(m)}
 const portal=new T.Mesh(new T.CircleGeometry(2.95,48),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},k:{value:.4}},vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t,k;void main(){float r=length(v)*2.,a=atan(v.y,v.x);float s=sin(a*5.+r*14.-t*2.4)*.5+.5;vec3 c=mix(vec3(.16,.05,.24),vec3(.31,.89,.81),s*k+pow(1.-r,2.)*k);gl_FragColor=vec4(c,.55+.4*k);}'}));gate.add(portal);
 const leaves=new T.Group();sc.add(leaves);
 const leaf=new T.SphereGeometry(1,10,6);[-1,1].forEach(s=>{for(let j=0;j<9;j++){const m=new T.Mesh(leaf,stone(['#2a6b5c','#1d4f4c','#3c8a68'][j%3]));m.scale.set(.34,1.5+(j%3)*.35,.08);m.position.set(s*(6.9+(j%4)*.45),.7+(j%3)*.2,2.2-j*.75);m.rotation.set((j%2)*.4-.2,j,s*(-.75+j%5*.28));leaves.add(m)}});
 const RISE=1.3;let slots=[],units=new Map(),key='';
 const tex=new Map();
 function label(txt,on,c){const k=txt+on+c;let m=tex.get(k);if(!m){const cv=document.createElement('canvas');cv.width=256;cv.height=72;const x=cv.getContext('2d');x.font='700 40px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';const w=Math.min(250,x.measureText(txt).width+36);x.fillStyle=on?'rgba(29,8,39,.88)':'rgba(29,8,39,.45)';x.beginPath();x.moveTo(128-w/2+12,6);x.lineTo(128+w/2,6);x.lineTo(128+w/2-12,66);x.lineTo(128-w/2,66);x.fill();if(on){x.fillStyle=c;x.fillRect(128-w/2+6,60,w-20,6)}x.fillStyle=on?'#fff4ea':'#dcbfdcaa';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,35,230);m=new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false,transparent:true});tex.set(k,m)}const s=new T.Sprite(m);s.scale.set(1.5,.42,1);s.renderOrder=5;return s}
 let narrow=false,view={p:new T.Vector3(),l:new T.Vector3()},home={p:new T.Vector3(),l:new T.Vector3()};
 function layout(){const n=ROOM.r.length,st=$('stage'),w=st.clientWidth,h=st.clientHeight;if(!w||!h)return;narrow=w/h<1.35;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  const per=narrow?4:Math.ceil(n/(n>14?3:2)),rows=Math.ceil(n/per),gap=1.62;slots=[];while(steps.children.length)steps.remove(steps.children[0]);
  for(let r=0;r<rows;r++){const y=r*RISE,z=1.4-r*2.1,wd=per*gap+1.3;const m=new T.Mesh(new T.BoxGeometry(wd+(r?0:1.2),1.2,2.1+(r?0:5.4)),stone(['#8a5490','#7c4a86','#6b3d78','#5b326a'][r%4]));m.position.set(0,y-.6,z+(r?0:2.7));steps.add(m);const e=new T.Mesh(new T.BoxGeometry(wd+(r?0:1.2),.1,.12),stone('#ffb27a'));e.position.set(0,y-.03,z+1.05+(r?0:5.4));steps.add(e);
   const c=Math.min(per,n-r*per);for(let j=0;j<c;j++)slots.push(new T.Vector3((j-(c-1)/2+(r%2?.25:-.25)*(rows>1))*gap,y,z))}
  slots.forEach(s=>{const d=new T.Mesh(new T.RingGeometry(.48,.58,6),new T.MeshBasicMaterial({color:'#4fe3cf',transparent:true,opacity:.75}));d.rotation.x=-Math.PI/2;d.position.copy(s);d.position.y+=.02;steps.add(d)});
  gate.position.set(0,rows*RISE+1.7,1.4-rows*2.1-1);gate.scale.setScalar(narrow?.85:1);
  const half=per*gap/2+.55,tan=Math.tan(35*Math.PI/360),dist=Math.max(half/(tan*cam.aspect),(rows*RISE+3.7)/2/tan)+1.6;
  home.p.set(0,3.2+rows*.62,dist+.6);home.l.set(0,1+rows*.58,0);leaves.scale.x=narrow?.62:Math.max(1,(per*gap/2+1.6)/6.9);
  if(!key||!act)view.p.copy(home.p),view.l.copy(home.l);key='';sync()}
 function sync(){const L=ROOM.log,k=L.map(r=>r.i+':'+r.h).join()+slots.length;if(k===key)return;key=k;
  units.forEach(u=>{sc.remove(u.g);sc.remove(u.tag)});units.clear();
  ROOM.r.forEach((r,i)=>{if(!slots[i])return;const e=L.find(x=>x.i===i),wait=queue.some(q=>q.i===i);const u={slot:slots[i]};
   u.g=e&&!wait?hero(HEROES[e.h].id,lv(r[1]+1)):new T.Group();u.on=!!(e&&!wait);u.g.position.copy(slots[i]);u.tag=label(r[0],u.on,u.on?HEROES[e.h].c:'');u.tag.position.copy(slots[i]).add(new T.Vector3(0,u.on?-.06:.35,.78));sc.add(u.g,u.tag);units.set(i,u)})}
 // 登场演出
 let act=null,sparks=[];
 const sg=new T.OctahedronGeometry(.09,0);
 function burst(p,c,n=40,v=4){if(still)return;for(let j=0;j<n;j++){const m=new T.Mesh(sg,new T.MeshBasicMaterial({color:j%3?c:'#fff4c0'}));m.position.copy(p);const a=Math.random()*6.283,b=Math.random()*1.4;m.userData={v:new T.Vector3(Math.cos(a)*Math.cos(b)*v,Math.sin(b)*v*1.3+1,Math.sin(a)*Math.cos(b)*v),l:1.2};sc.add(m);sparks.push(m)}}
 const beam=new T.Mesh(new T.CylinderGeometry(.75,.95,16,20,1,true),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));beam.visible=false;sc.add(beam);
 function play(e,quick,done){const h=HEROES[e.h],u=units.get(e.i);const g=hero(h.id,lv(ROOM.r[e.i][1]+1));sc.remove(u.g);u.g=g;u.on=true;sc.add(g);const spot=new T.Vector3(narrow?.62:1.35,0,5.2);g.position.copy(spot);
  act={t:0,g,u,e,h,spot,quick,done,land:false,len:quick?1.3:4.3};beam.material.color.set(h.c);if(!quick){beam.visible=true;beam.position.set(spot.x,8,spot.z)}g.visible=false}
 let zoom=null;
 function frame(dt,t){
  if(act){const a=act;a.t+=dt;const g=a.g,u=g.userData;
   if(a.quick){g.visible=true;const q=Math.min(1,a.t/.7);g.position.lerpVectors(new T.Vector3(a.u.slot.x*.4,9,4),a.u.slot,q*q);if(q===1&&!a.land){a.land=true;burst(a.u.slot,a.h.c,18,3);tagOn(a)}}
   else{beam.material.opacity=Math.max(0,.55*(1-Math.abs(a.t-.45)/.6));
    if(a.t>.3){g.visible=true;const q=Math.min(1,(a.t-.3)/.35);if(a.t<3.4){g.position.set(a.spot.x,7*(1-q*q),a.spot.z);g.rotation.y=q<1?q*6.283-.35:-.32+Math.sin(a.t)*.08;if(q===1&&!a.land){a.land=true;a.shake=.35;burst(new T.Vector3(a.spot.x,.2,a.spot.z),a.h.c,46,4)}
     const w=Math.max(0,Math.min(1,(a.t-.9)*4))*Math.max(0,Math.min(1,(3-a.t)*4));u.pose=w}
     else{const q2=Math.min(1,(a.t-3.4)/.7);u.pose=0;g.position.lerpVectors(a.spot,a.u.slot,q2);g.position.y+=Math.sin(q2*Math.PI)*2.4;g.rotation.y=-.32*(1-q2);if(q2===1&&!a.tagged){a.tagged=true;tagOn(a)}}}}
   if(a.t>=a.len){beam.visible=false;g.position.copy(a.u.slot);g.rotation.y=0;act=null;a.done()}}
  units.forEach(u=>{if(!u.on)return;idle(u.g,t);const p=u.g.userData.pose||0;if(p){u.g.userData.A.rotation.z=.22+p*.5;u.g.userData.A.rotation.x=-p*.75;u.g.userData.body.position.y=0}});
  const close=act&&!act.quick&&act.t<3.35;units.forEach(u=>u.tag.visible=!close);let P=home.p,Q=home.l;const v=new T.Vector3(),q=new T.Vector3();
  if(close){v.set(narrow?0:.1,1.75,narrow?11.6:10.6);q.set(narrow?0:.1,1.4,5.2);P=v;Q=q}else if(zoom){const s=zoom.slot;v.set(s.x*.75,s.y+2.2,s.z+7);q.set(s.x,s.y+1.2,s.z);P=v;Q=q}
  const k=still?1:1-Math.exp(-dt*(close?7:4));view.p.lerp(P,k);view.l.lerp(Q,k);cam.position.copy(view.p);if(!still&&!close)cam.position.x+=Math.sin(t*.25)*.5;if(act&&act.shake>0){act.shake-=dt;cam.position.y+=Math.sin(t*70)*act.shake*.14}cam.lookAt(view.l);
  portal.material.uniforms.t.value=still?0:t;const full=ROOM.log.length/ROOM.r.length;portal.material.uniforms.k.value+=((.2+full*.8)-portal.material.uniforms.k.value)*.05;ring.rotation.z=t*.05;
  sparks=sparks.filter(m=>{const d=m.userData;d.l-=dt;d.v.y-=7*dt;m.position.addScaledVector(d.v,dt);m.scale.setScalar(Math.max(.01,d.l));m.rotation.x+=dt*5;if(d.l<=0){sc.remove(m);return false}return true});
  R.render(sc,cam)}
 function tagOn(a){sc.remove(a.u.tag);a.u.tag=label(ROOM.r[a.e.i][0],true,a.h.c);a.u.tag.position.copy(a.u.slot).add(new T.Vector3(0,-.06,.78));sc.add(a.u.tag)}
 return{layout,sync,play,frame,pics,busy:()=>!!act,cancel(){act=null;beam.visible=false;key='';sync()},focus(i){zoom=i==null?null:units.get(i)},jump(i){const u=units.get(i);if(u&&u.on)u.g.userData.jump=1},party(){units.forEach(u=>{if(u.on)u.g.userData.jump=1});[-4,-1.5,1.5,4].forEach((x,j)=>setTimeout(()=>burst(new T.Vector3(x,4.5+(j%2),-1),any(HEROES).c,40,5),j*260))}}
}


/* ---------- 夜读大楼 ---------- */
function drawSky(){
 const far=[[0,250],[110,330],[190,210],[290,390],[370,280],[470,460],[540,300],[650,230],[760,360],[860,260],[960,420],[1040,300],[1150,240],[1260,370],[1360,290],[1480,420]];
 let s='<defs><linearGradient id="ng" x2="0" y2="1"><stop offset="0" stop-color="#071c24"/><stop offset=".6" stop-color="#14474f"/><stop offset="1" stop-color="#3a7a78"/></linearGradient></defs><rect width="1600" height="960" fill="url(#ng)"/><circle cx="560" cy="150" r="46" fill="#fbeecb"/><circle cx="580" cy="138" r="42" fill="#0b2a32"/>';
 for(let j=0;j<46;j++)s+=`<circle cx="${j*353%1600}" cy="${j*97%420}" r="${1+j%3*.6}" fill="#f3f3e8" opacity="${.3+j%4*.15}"/>`;
 s+=far.map(([x,h],j)=>`<rect x="${x}" y="${900-h}" width="${84+j%3*20}" height="${h+60}" fill="#1d565c"/>`).join('');
 s+='<path d="M430 960V420l24-60 8-90 8 90 24 60v540z" fill="#1d565c"/>';
 for(let j=0;j<150;j++){const b=far[j%16],x=b[0]+12+(j*31%60),y=900-b[1]+24+(j*47%Math.max(60,b[1]-60));s+=`<rect x="${x}" y="${y}" width="7" height="10" fill="#ffdf9a" opacity="${.25+j%3*.2}"/>`}
 s+='<path d="M0 960V850q90-60 180-20 60-60 150-10 80-50 170 0 100-50 200 10 120-50 230 0 110-40 210 0 120-50 230 0 110-40 230 10v110z" fill="#0d343a"/><rect y="838" width="1600" height="16" fill="#0a272c"/>'+[80,330,580,830,1080,1330,1560].map(x=>`<rect x="${x}" y="850" width="26" height="110" fill="#0a272c"/>`).join('');
 s+='<g id="train">'+[0,1,2].map(k=>`<g transform="translate(${k*262})"><rect y="776" width="254" height="62" rx="12" fill="#ff8a7a"/><rect y="814" width="254" height="9" fill="#fff6dc"/>${[0,1,2,3,4].map(w=>`<rect x="${14+w*47}" y="786" width="38" height="23" rx="4" fill="#fff0b8"/>`).join('')}</g>`).join('')+'</g>';
 $('sky').innerHTML=s}
const HAIR=['M-23-6Q-24-32 0-33 24-32 23-6 15-20 0-20-15-20-23-6Z','M-24 24Q-30-34 0-34 30-34 24 24L16 24Q22-16 0-18-22-16-16 24Z','M-23-4Q-26-34 4-34 30-30 22-4 18-22 0-16-14-18-23-4Z','M-22-6Q-22-32 0-32 22-32 22-6 0-22-22-6ZM-9-38a9 9 0 1 0 18 0 9 9 0 1 0-18 0Z'];
const SHIRT=['#ff8a7a','#2f8f8a','#f3f3e8','#5b7fb5','#c95f7e'];
function drawTower(){
 const r=ROOM.r,n=r.length,st=$('stage'),nar=st.clientWidth<620,per=n>20?6:n>12?5:4,rows=Math.ceil(n/per),W=per*200+80,H=rows*190+200;
 const el=$('tower');el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.setAttribute('preserveAspectRatio',nar?'xMaxYMax meet':'xMidYMax meet');
 let s=`<defs><linearGradient id="wl" x2="0" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset="1" stop-color="#ffc977"/></linearGradient><clipPath id="wc"><rect width="164" height="118" rx="6"/></clipPath></defs>
 <rect x="20" y="62" width="${W-40}" height="${H}" rx="10" fill="#0a2429"/><rect x="20" y="62" width="${W*.12}" height="${H}" fill="#103139"/><rect x="6" y="50" width="${W-12}" height="20" rx="6" fill="#1a4a50"/>
 <rect x="${W-190}" y="14" width="70" height="40" rx="6" fill="#103139"/><path d="M90 50V12M90 20l-22 -10M90 20l22 -10" stroke="#1a4a50" stroke-width="6"/>`;
 r.forEach(([nm,v],i)=>{const e=ROOM.log.find(x=>x.i===i),x=40+(i%per)*200+18,y=92+Math.floor(i/per)*190,l=lv(v+(e?1:0));
  s+=`<g class="win${e?' on':''}" data-i="${i}" transform="translate(${x} ${y})"><rect class="fr" x="-7" y="-7" width="178" height="132" rx="10" fill="#1a4a50"/><rect width="164" height="118" rx="6" fill="#0e3037"/><path d="M12 118L70 0h26L38 118z" fill="#16424a"/>
  <g class="lit" clip-path="url(#wc)"><rect width="164" height="118" fill="url(#wl)"/><rect x="104" y="14" width="48" height="6" fill="#b5763d"/>${[0,1,2,3].map(k=>`<rect x="${108+k*10}" y="${-6+k%2*4}" width="8" height="${20-k%2*4}" fill="${SHIRT[(i+k)%5]}"/>`).join('')}
   <g transform="translate(66 62)"><path d="M-36 60Q-34 24 0 24 34 24 36 60z" fill="${SHIRT[i%5]}"/><rect x="-8" y="12" width="16" height="16" fill="#c98d63"/><ellipse rx="21" ry="23" fill="#e8b48c"/><path d="${HAIR[i%4]}" fill="#2b2027"/><path d="M-11 2q3 3 6 0M5 2q3 3 6 0M-4 12q4 3 8 0" stroke="#2b2027" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
   <rect y="104" width="164" height="16" fill="#8a5230"/><rect x="42" y="92" width="48" height="12" rx="2" fill="#fff"/><path d="M66 92v12" stroke="#b9c9c9" stroke-width="2"/><path d="M142 104V72l-18-14" stroke="#17343a" stroke-width="5" fill="none"/><path d="M108 66l20-20 10 12z" fill="#17343a"/>
   ${l>0?'<path d="M10 104l3-16h16l3 16z" fill="#ff8a7a"/><path d="M21 90Q4 80 8 62 22 68 21 90 22 66 36 60 38 82 21 90" fill="#2f8f6a"/>':''}
   ${l>1?'<path d="M96 104q-2-26 14-26l2-9 7 6h6l7-6 1 14q-3 6-9 7l2 14z" fill="#3a2b33"/><circle cx="118" cy="80" r="2" fill="#ffdf9a"/><circle cx="126" cy="80" r="2" fill="#ffdf9a"/>':''}</g>
  <text x="82" y="156" text-anchor="middle" font-size="${nm.length>10?15:nm.length>5?19:27}">${esc(nm)}</text></g>`});
 el.innerHTML=s+`<rect x="${W/2-60}" y="${H-32}" width="120" height="40" fill="#ffdf9a"/><path d="M${W/2} ${H-32}v40" stroke="#0a2429" stroke-width="5"/>`}
