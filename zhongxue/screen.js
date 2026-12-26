// 老师大屏：选班、二维码、同步、代点
const $=i=>document.getElementById(i),T=window.THREE;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const any=a=>a[Math.floor(Math.random()*a.length)];
const lv=n=>n>=10?2:n>=5?1:0;
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const EXAMS=[['2027-01-11','SPM 补考 数学 卷二'],['2027-01-12','SPM 补考 科学、物理'],['2027-01-13','SPM 补考 历史 卷一'],['2027-01-18','SPM 补考 生物']];
const DEMO=[['数学','中二','示范班','子轩 欣怡 浩然 诗琪 俊杰 佳慧 伟杰 美琳 文博 嘉欣 志豪 雨彤'],['数学','中五','示范班','凯文 慧敏 家豪 思颖 永康 淑仪 俊贤 晓雯 明辉 佩珊 子杰 可欣']].flatMap(([a,b,c,n])=>n.split(' ').map(x=>[a,b,c,x]));

let D={api:'',cur:'',topics:{},ex:{},rooms:{},out:[],snd:true};
try{Object.assign(D,JSON.parse(localStorage.getItem('zhongxue-v1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('zhongxue-v1',JSON.stringify(D))}catch(e){}};
{const m=location.hash.match(/^#api=(.+)$/);if(m){let v='';try{v=decodeURIComponent(m[1])}catch(e){}if(API_OK.test(v)&&v.includes('?key=')){D.api=v;save()}history.replaceState(null,'',location.pathname)}}

let ROOM={r:[],log:[]},CLASS=null,SRV=null,LIST=[],mode='hero',snd=D.snd,re={ok:0,re:0,up:[]},moods=[0,0,0];
let queue=[],timers=[],playing=false,celebrated=false,picking=false;
const has=i=>ROOM.log.find(r=>r.i===i);
const visits=i=>ROOM.r[i][1]+(has(i)?1:0);
const cid=c=>c.slice(0,3).join('|');
const demo=()=>!D.api;

/* ---------- 音效（全部现场合成，没有人声） ---------- */
let ac;
function tone(f,t,d,type='triangle',v=.12,to){if(!snd||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.015);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.05)}
const sfx={
 enter(h){tone(90,0,.5,'sawtooth',.12,420);tone(70,.42,.5,'sine',.4,38);[0,4,7,12].forEach((s,k)=>tone(262*2**((s+h)/12),.5+k*.09,.5,'square',.05))},
 light(){tone(1900,0,.04,'square',.05);[523,659,988].forEach((f,k)=>tone(f,.12+k*.1,.9,'sine',.09))},
 full(){[0,0,0,5,9,12,9,12].forEach((s,k)=>tone(330*2**(s/12),[0,.14,.28,.42,.6,.78,1,1.15][k],k>6?1.4:.3,mode==='hero'?'square':'sine',mode==='hero'?.07:.12))},
 tick(){tone(900,0,.05,'square',.05)},pick(){tone(660,0,.2);tone(990,.14,.6)},up(){[523,659,784,1047].forEach((f,k)=>tone(f,k*.08,.3,'triangle',.12))}
};
addEventListener('pointerdown',()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}},true);

/* ---------- 同步 ---------- */
async function call(body,query){
 const u=D.api+(query||'');
 const r=await fetch(u,body?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}:undefined);
 return r.json()}
function status(k,t){$('sync').className=k;$('syncT').textContent=t}
let sending=false,ver=0; // ver：老师刚改过东西时，丢掉改之前读到的旧资料
// 老师代点和撤销先记在这台电脑，写进表格后才拿掉，断网也不会丢
async function flush(){
 if(demo()||sending||!D.out.length)return;sending=true;
 try{while(D.out.length){const j=await call(D.out[0]);if(!j.ok&&j.err!=='class')throw 0;D.out.shift();ver++;save()}}catch(e){status('err','还有 '+D.out.length+' 条没写进表格，会自动再试')}
 sending=false}
function send(a,name,x){if(demo())return;ver++;const [subject,grade,label]=CLASS;D.out.push({a,name,subject,grade,label,date:SRV?SRV.date:today(),room:SRV?SRV.code:'',...x});save();flush()}
const waiting=(a,n)=>D.out.some(o=>o.a===a&&o.name===n&&o.label===CLASS[2]&&o.subject===CLASS[0]&&o.grade===CLASS[1]);
const local=x=>({i:ROOM.r.findIndex(r=>r[0]===x.n),h:x.h,line:x.l,goal:SRV.topics[x.g]||null});
function merge(room,first){
 SRV=room;moods=room.mood;const L=room.log.map(local).filter(x=>x.i>=0);
 if(first){ROOM={r:room.names,log:L};celebrated=L.length===ROOM.r.length}
 else{
  L.forEach(x=>{if(!has(x.i)&&!waiting('undo',ROOM.r[x.i][0]))join(x)});
  const gone=ROOM.log.filter(x=>!L.some(y=>y.i===x.i)&&!waiting('tap',ROOM.r[x.i][0]));
  if(gone.length&&!sending){stop();ROOM.log=ROOM.log.filter(x=>!gone.includes(x));redraw()}}
 const newUp=room.re.up.filter(n=>!re.up.includes(n));re=room.re;if(!first&&newUp.length&&!playing){shout(newUp[0]+' 要发言',1800);sfx.pick()}
 goals();render()}
let busy=false,started=0;
async function poll(){
 if(demo()||!SRV||busy||document.hidden)return;busy=true;const code=SRV.code,v=ver;
 try{const j=await call(null,'&room='+code);if(!SRV||SRV.code!==code||v!==ver){busy=false;return}
  if(j.ok){merge(j.room);if(!D.out.length)status('ok','已连接表格')}else if(j.err==='gone')await openRoom(code);else throw 0}
 catch(e){status('err','连不上表格，正在重试')}
 busy=false;flush()}
// 刚上课时每 3 秒看一次，半小时后放慢，省下 Google 的用量
let beat=0;setInterval(()=>{beat++;if(Date.now()-started<18e5||beat%3===0)poll()},3000);
document.addEventListener('visibilitychange',()=>poll());
async function openRoom(code){
 const [subject,grade,label]=CLASS,c=CLASS,j=await call({a:'open',subject,grade,label,room:code||'',topics:topics()});
 if(c!==CLASS)return;if(!j.ok)throw j.err;
 const same=ROOM.r.length&&SRV;D.rooms[cid(c)]={code:j.room.code,date:j.room.date};save();merge(j.room,!same);return !same}
const topics=()=>D.topics[cid(CLASS)]||topicsFor(CLASS[0]);

async function loadList(){
 if(demo()){LIST=DEMO;status('','示范班：还没连接表格，记录不会保存');picker();return go()}
 status('','正在读取名单');
 try{const j=await call(null,'&app=zx');if(!j.ok)throw j.err;LIST=j.roster;picker();
  if(!LIST.length){status('err','表格的“名单”页还没有中学生');return}
  status('ok','读到 '+LIST.length+' 位中学生');go()}
 catch(e){status('err',e==='key'?'网址的钥匙不对，请从表格的「签到系统」菜单重新打开':'连不上表格，请检查网络后按“重新读取”')}}
const uniq=a=>[...new Set(a)];
function picker(){
 const c=LIST.find(r=>cid(r)===D.cur)||LIST[0]||['','',''];const S=(id,a,v)=>{$(id).innerHTML=a.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')};
 const a=c[0],b=c[1];S('sub',uniq(LIST.map(r=>r[0])),a);S('gra',uniq(LIST.filter(r=>r[0]===a).map(r=>r[1])),b);S('lab',uniq(LIST.filter(r=>r[0]===a&&r[1]===b).map(r=>r[2])),c[2])}
async function go(){
 const c=LIST.find(r=>r[0]===$('sub').value&&r[1]===$('gra').value&&r[2]===$('lab').value);if(!c)return;
 stop();CLASS=c.slice(0,3);SRV=null;re={ok:0,re:0,up:[]};moods=[0,0,0];celebrated=false;D.cur=cid(c);save();
 ROOM={r:uniq(LIST.filter(r=>cid(r)===D.cur).map(r=>r[3])).map((n,i)=>[n,demo()?(i*7+4)%12:0]),log:[]};mode=styleOf(c[1]);
 document.body.classList.toggle('night',mode==='night');$('gl').style.visibility=mode==='hero'?'visible':'hidden';$('nv').hidden=mode==='hero';$('exset').hidden=mode==='hero';
 const e=D.ex[D.cur]||{};$('exname').value=e.n||'';$('exdate').value=e.d||'';$('tops').value=topics().join('、');
 redraw();render();qr();
 if(demo())return;started=Date.now();status('','正在开始点名');
 try{const k=D.rooms[D.cur];ROOM.r.length&&await openRoom(k&&k.date===today()?k.code:'');redraw();render();qr();status('ok','已连接表格');if(!ROOM.log.length)$('qrbig').hidden=false}
 catch(x){status('err','这个班开始不了，按“重新读取”再试')}}

/* ---------- 二维码 ---------- */
function link(){const m=D.api.match(/macros\/(?:([\w.-]+)\/)?s\/([\w-]+)\/exec/);return new URL('m.html',location.href).href.replace(/[?#].*/,'')+'#'+SRV.code+'.'+m[2]+(m[1]?'.'+m[1]:'')}
function qr(){
 const off=SRV&&SRV.closed;let h='';
 try{qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];const q=qrcode(0,'L');q.addData(SRV?link():'这是示范二维码，连接表格后才能签到');q.make();h=q.createSvgTag({cellSize:4,margin:0,scalable:true})}catch(e){}
 $('qr').innerHTML=off?'':h;$('qrL').textContent=off?'扫码已关闭':SRV?'扫码签到':'示范码';$('qrB').innerHTML=h;
 $('qrT').textContent=CLASS[1]+' '+CLASS[0]+' '+CLASS[2];$('close').textContent=off?'重新开放扫码':'关闭扫码';$('close').disabled=$('zoom').disabled=!SRV;if(off)$('qrbig').hidden=true}

/* ---------- 考试倒数和目标 ---------- */
const midnight=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
function exam(){const now=midnight(new Date()),left=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round((new Date(y,m-1,d)-now)/864e5)};
 const x=D.ex[D.cur];let e=x&&x.d?[x.d,x.n||'考试']:level(CLASS[1])===5?EXAMS.find(x=>left(x[0])>=0):null;
 $('days').parentNode.hidden=!e;$('exam').textContent=e?e[1]:'';if(e)$('days').textContent=Math.max(0,left(e[0]))}
function goals(){const L=ROOM.log,m=uniq(L.map(r=>r.goal).filter(Boolean)).map(g=>[g,L.filter(r=>r.goal===g).length]).sort((a,b)=>b[1]-a[1]).slice(0,4),mx=m[0]?m[0][1]:1;
 $('goals').innerHTML=(m.length?'<p class="e">今天想搞懂</p>':'')+m.map(([g,n])=>`<div><span>${esc(g)}</span><i style="width:${n/mx*100}%"></i><span>${n}</span></div>`).join('')+(moods[2]?`<p style="margin-top:.8em">有 ${moods[2]} 位今天有点累</p>`:'')}

/* ---------- 登场 ---------- */
const later=(f,ms)=>{timers.push(setTimeout(f,ms))};
function join(r){if(has(r.i))return;$('qrbig').hidden=true;ROOM.log.push(r);queue.push(r);render();pump()}
function pump(){
 if(playing)return;if(!queue.length){if(ROOM.r.length&&ROOM.log.length===ROOM.r.length&&!celebrated){celebrated=true;later(full,300)}return}
 playing=true;const r=queue[0],quick=queue.length>2,[nm]=ROOM.r[r.i],v=visits(r.i),up=v===5||v===10,next=()=>{queue.shift();playing=false;pump()};
 if(mode==='hero'){const h=HEROES[r.h],c=$('card');
  if(!quick){c.style.setProperty('--c',h.c);c.children[0].textContent=nm;c.children[1].textContent=h.name;c.children[2].textContent='“'+h.lines[r.line]+'”';c.children[3].textContent=up?(v===5?'第 5 次上课，披风解锁':'第 10 次上课，金冠解锁'):'第 '+v+' 次上课';later(()=>c.classList.add('on'),650);later(()=>c.classList.remove('on'),3300);sfx.enter(r.h);if(up)later(sfx.up,1500)}else sfx.light();
  if(G3)G3.play(r,quick,next);else later(next,quick?900:3600)}
 else{const w=document.querySelector(`#tower .win[data-i="${r.i}"]`);if(w)w.classList.add('on');sfx.light();const s=$('say');s.textContent=nm+(r.goal?'，今天想搞懂'+r.goal:' 到了')+(up?(v===5?'。窗边多了一盆植物':'。窗边来了一只猫'):'');s.classList.add('on');later(()=>s.classList.remove('on'),quick?600:2300);later(next,quick?750:2600);goals()}}
function shout(t,ms){const b=$('big');b.textContent=t;b.classList.add('on');later(()=>b.classList.remove('on'),ms)}
function full(){sfx.full();if(mode==='hero'){shout('全员集结',3000);G3&&G3.party()}else{shout('整栋楼都亮了',4200);const t=$('train');t.classList.remove('go');t.getBoundingClientRect();t.classList.add('go')}}
function stop(){timers.forEach(clearTimeout);timers=[];queue=[];playing=false;picking=false;['card','big','say'].forEach(i=>$(i).classList.remove('on'));$('tower').classList.remove('dim');if(G3){G3.focus(null);G3.cancel()}}
function redraw(){if(mode==='night'){drawTower();goals();exam()}else if(G3){G3.cancel();G3.layout()}}
function lucky(){const L=ROOM.log;if(!L.length||picking||playing)return;picking=true;const w=any(L).i;let k=0;
 const show=i=>{document.querySelectorAll('#tower .win').forEach(e=>e.classList.toggle('pick',+e.dataset.i===i))};if(mode==='night')$('tower').classList.add('dim');
 const step=()=>{if(k++<14){const i=any(L).i;sfx.tick();mode==='night'?show(i):G3&&G3.jump(i);later(step,60+k*k*1.3);return}
  sfx.pick();if(mode==='night')show(w);else if(G3){G3.focus(w);G3.jump(w)}shout(ROOM.r[w][0],2600);later(()=>{picking=false;$('tower').classList.remove('dim');show(-1);G3&&G3.focus(null)},3000)};step()}

function render(){
 $('cnt').textContent=ROOM.log.length+'/'+ROOM.r.length;$('cls').textContent=CLASS?CLASS[1]+' '+CLASS[0]+' 已签到':'';
 $('names').innerHTML=ROOM.r.map(([nm],i)=>`<button id="n${i}" data-i="${i}" class="${has(i)?'done':''}" ${has(i)?'aria-label="'+esc(nm)+' 已签到，按一下撤销"':''}>${esc(nm)}</button>`).join('');
 const n={ok:re.ok,re:re.re,up:re.up.length};$('react').innerHTML=MARKS.filter(([k])=>n[k]).map(([k,t])=>`<span class="${k==='re'&&n.re>1?'hot':''}">${t} ${k==='up'?esc(re.up.slice(0,3).join('、'))+(n.up>3?' 等 '+n.up+' 位':''):n[k]}</span>`).join('');
 $('wipe').hidden=!(n.ok||n.re||n.up);$('all').hidden=!demo()}

/* ---------- 按钮 ---------- */
let ask=null;
$('names').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,nm=ROOM.r[i][0];
 if(!has(i)){const r={i,h:Math.floor(Math.random()*6),line:Math.floor(Math.random()*3),goal:null};send('tap',nm,{h:r.h,l:r.line});join(r);return}
 ask=i;$('askT').textContent='撤销 '+nm+' 的签到？';$('ask').hidden=false;$('askY').focus()};
$('askN').onclick=()=>{$('ask').hidden=true};
$('askY').onclick=()=>{$('ask').hidden=true;if(ask==null||!has(ask))return;stop();send('undo',ROOM.r[ask][0]);ROOM.log=ROOM.log.filter(r=>r.i!==ask);celebrated=false;redraw();render()};
$('all').onclick=()=>{const L=ROOM.r.map((_,i)=>i).filter(i=>!has(i));if(!L.length){full();return}const t=topics();L.forEach(i=>{const r={i,h:Math.floor(Math.random()*6),line:Math.floor(Math.random()*3),goal:any(t)};ROOM.log.push(r);queue.push(r)});render();pump()};
$('rand').onclick=lucky;
['sub','gra','lab'].forEach((id,k)=>{$(id).onchange=()=>{const v=['sub','gra','lab'].map(x=>$(x).value);const m=LIST.find(r=>r.slice(0,k+1).join()===v.slice(0,k+1).join());D.cur=k===2?v.join('|'):cid(m);picker();go()}});
$('reload').onclick=loadList;
async function setRoom(x){if(!SRV)return;try{const j=await call({a:'set',room:SRV.code,...x});if(j.ok){merge(j.room);qr()}}catch(e){status('err','没有改到，请再按一次')}}
$('close').onclick=()=>setRoom({closed:!SRV.closed});$('wipe').onclick=()=>setRoom({wipe:1});
$('zoom').onclick=()=>{$('qrbig').hidden=false};$('qrbig').onclick=()=>{$('qrbig').hidden=true};
$('tops').onchange=()=>{const t=$('tops').value.split(/[、,，\n]/).map(x=>x.trim().slice(0,14)).filter(Boolean).slice(0,6);if(t.length)D.topics[D.cur]=t;else delete D.topics[D.cur];save();$('tops').value=topics().join('、');setRoom({topics:topics()})};
$('exname').onchange=$('exdate').onchange=()=>{D.ex[D.cur]={n:$('exname').value.trim(),d:$('exdate').value};save();exam()};
$('snd').onclick=()=>{D.snd=snd=!snd;save();sndT()};const sndT=()=>{$('snd').textContent='声音：'+(snd?'开':'关');$('snd').setAttribute('aria-pressed',snd)};
$('fs').onclick=()=>{const s=$('stage');if(document.fullscreenElement){document.exitFullscreen();return}const f=()=>s.classList.add('full');try{const p=s.requestFullscreen&&s.requestFullscreen();p?p.catch(f):f()}catch(e){f()}};
$('stage').addEventListener('click',()=>$('stage').classList.remove('full'));
addEventListener('keydown',e=>{if(e.key==='Escape'){$('stage').classList.remove('full');$('ask').hidden=true;$('qrbig').hidden=true}});
$('apif').onsubmit=e=>{e.preventDefault();const v=$('api').value.trim();if(v&&!(API_OK.test(v)&&v.includes('?key='))){$('apiM').textContent='网址不对。请在表格上方的「签到系统」菜单点“打开老师的网址”，从那里打开这一页。';return}D.api=v;D.cur='';save();$('apiM').textContent='';loadList()};

$('api').value=D.api;sndT();drawSky();
try{G3=T?make3D():null}catch(e){console.error(e);G3=null}
loadList();
new ResizeObserver(()=>{G3&&G3.layout();if(mode==='night')drawTower()}).observe($('stage'));
document.fonts&&document.fonts.ready.then(()=>G3&&G3.layout());
let last=performance.now();
const frame=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(G3&&mode==='hero')G3.frame(dt,t/1000);requestAnimationFrame(frame)};requestAnimationFrame(frame);
