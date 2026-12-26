// 学生手机页：从大屏的二维码打开，网址是 m.html#房间.部署编号
{
const $=i=>document.getElementById(i),s=$('scr');
const m=location.hash.match(/^#([A-Z0-9]{6})\.([\w-]{20,})(?:\.([\w.-]+))?$/);
const api=m&&`https://script.google.com/${m[3]?'a/macros/'+m[3]:'macros'}/s/${m[2]}/exec`,room=m&&m[1];
let mem={};try{mem=JSON.parse(localStorage.getItem('zx-phone')||'{}')}catch(e){}
const keep=()=>{try{localStorage.setItem('zx-phone',JSON.stringify(mem))}catch(e){}};
if(!mem.dev){mem.dev=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');keep()}
let R=null,style='hero',P={step:'load',name:null,h:0,line:0,g:null,m:null,sent:{},visits:0,msg:''},busy=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// 全班同时扫码时表格会排队，所以失败了隔一下再试
async function call(body){
 for(let k=0;;k++){try{const r=await fetch(body?api:api+'?room='+room,body?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({room,dev:mem.dev,...body})}:undefined);const j=await r.json();if(j.err!=='busy')return j}catch(e){}
  if(k>=3)return{ok:false,err:'net'};await wait(800+k*900+Math.random()*900)}}
const WHY={gone:'这个二维码已经过期，请再扫一次大屏上的二维码。',net:'连不上网络，请检查后再按一次。',closed:'老师已经关闭扫码，请跟老师说一声。',taken:'这个名字已经签到了。如果不是你签的，请跟老师说。',name:'找不到你的名字，请跟老师说。'};
const why=j=>j.err==='device'?`这部手机已经帮 ${j.name} 签到了。请跟老师说一声。`:WHY[j.err]||'出了点问题，请跟老师说。';
const bt=(id,at,t,on,off)=>`<button id="${id}" ${at} aria-pressed="${!!on}" ${off?'disabled':''}>${t}</button>`;
function stop(t,again){s.innerHTML=`<h3>${again?'打不开':'请扫二维码'}</h3><p>${esc(t)}</p>${again?'<button class="go" id="again">再试一次</button>':''}`;if(again)$('again').onclick=load}
function draw(){
 let h='';const err=P.msg?`<p class="err" role="alert">${esc(P.msg)}</p>`:'';
 if(P.step==='name')h=`<h3>你是哪一位？</h3><p>${esc(R.grade+' '+R.subject+' '+R.label)}。点自己的名字，下次会记得你。</p>${err}<div class="g">${R.names.map((n,i)=>bt('p'+i,`data-who="${i}"`,esc(n),0,R.done.includes(n))).join('')}</div>`;
 else if(P.step==='pick'&&style==='hero'){const x=HEROES[P.h];h=`<h3>${esc(P.name)}，选今天的英雄</h3><div class="g hs">${HEROES.map((q,j)=>bt('h'+j,`data-h="${j}"`,`<img src="img/${q.id}.jpg" alt="" width="300" height="300">${q.name}`,j===P.h)).join('')}</div><p style="margin:0">${x.role}，来自${x.from}</p><q>${x.lines[P.line]}</q><button class="plain" id="nl">换一句台词</button>${err}<button class="go" id="send" ${busy?'disabled':''}>${busy?'正在登场':'登场'}</button><button class="plain" id="back">不是我，返回</button>`}
 else if(P.step==='pick')h=`<h3>${esc(P.name)}，你好</h3><p>两个问题，选完就签到。</p><b>今天状态</b><div class="g" style="margin-top:8px">${MOODS.map((t,j)=>bt('m'+j,`data-m="${j}"`,t,j===P.m)).join('')}</div><b>今天想搞懂</b><div class="g two" style="margin-top:8px">${R.topics.map((t,j)=>bt('g'+j,`data-g="${j}"`,esc(t),j===P.g)).join('')}</div><p>大屏只显示各种状态有几个人，不会写你的名字。</p>${err}<button class="go" id="send" ${busy||P.g==null||P.m==null?'disabled':''}>${busy?'正在开灯':'开灯'}</button><button class="plain" id="back">不是我，返回</button>`;
 else if(P.step==='in'){const v=P.visits,to=v<5?5:v<10?10:null,x=HEROES[P.h],prize=style==='hero'?(to===5?'披风':'金冠'):(to===5?'窗边的植物':'一只猫');
  h=(style==='hero'?`<img class="hero" src="img/${x.id}.jpg" alt="${x.name}"><h3>${x.name} 已登场</h3><p>${esc(P.name)}，看大屏</p>`:`<div class="lamp" aria-hidden="true"></div><h3>你的灯亮了</h3><p>${esc(P.name)}${P.g!=null&&R.topics[P.g]?'，今天的目标是'+esc(R.topics[P.g]):''}</p>`)
  +`<b>第 ${v} 次上课</b><div class="bar"><i style="width:${to?v/to*100:100}%"></i></div><p>${to?`再来 ${to-v} 次，得到${prize}`:'全部奖励都拿到了'}</p><b>上课时用</b><div class="g" style="margin-top:8px">${MARKS.map(([k,t])=>bt('r-'+k,`data-re="${k}"`,t,P.sent[k])).join('')}</div><p>“再讲一次”只显示人数，不显示名字。“我要发言”会显示你的名字。</p>${err}`}
 const f=document.activeElement&&document.activeElement.id;s.innerHTML=h;if(f&&$(f))$(f).focus()}
async function load(){
 if(!m)return stop('这个页面要从老师大屏上的二维码打开。');
 s.innerHTML='<h3>正在打开</h3><p>第一次会慢几秒。</p>';const j=await call();if(!j.ok)return stop(why(j),j.err==='net');
 R=j;style=styleOf(R.grade);document.body.classList.toggle('night',style==='night');
 const o=mem.in;if(o&&o.room===room&&R.done.includes(o.name)){Object.assign(P,o,{step:'in',sent:o.sent||{}});return draw()}
 if(R.closed)return stop(WHY.closed);
 const n=mem.name;if(n&&R.names.includes(n)&&!R.done.includes(n))who(n);else P.step='name';draw()}
function who(n){P.name=n;P.step='pick';P.h=mem.h!=null?mem.h:Math.floor(Math.random()*6);P.line=Math.floor(Math.random()*3)}
const store=()=>{mem.in={room,name:P.name,h:P.h,g:P.g,visits:P.visits,sent:P.sent};keep()};
s.onclick=async e=>{const b=e.target.closest('button');if(!b||busy||!R)return;const d=b.dataset;P.msg='';
 if(d.who)who(R.names[+d.who]);
 else if(d.h){P.h=+d.h;P.line=Math.floor(Math.random()*3)}
 else if(b.id==='nl')P.line=(P.line+1)%3;
 else if(d.m)P.m=+d.m;else if(d.g)P.g=+d.g;
 else if(b.id==='back'){P.step='name';P.name=null}
 else if(b.id==='send'){busy=true;draw();const j=await call({a:'in',name:P.name,h:P.h,l:P.line,...(style==='night'?{g:P.g,m:P.m}:{})});busy=false;
  if(j.ok){P.step='in';P.visits=j.visits;mem.name=P.name;mem.h=P.h;store();try{navigator.vibrate&&navigator.vibrate([60,40,120])}catch(e){}scrollTo(0,0)}
  else{P.msg=why(j);if(j.err==='taken'){P.step='name';const r=await call();if(r.ok)R=r}}}
 else if(d.re){const k=d.re,on=!P.sent[k];P.sent[k]=on;busy=true;draw();const j=await call({a:'re',k,on});busy=false;if(j.ok)store();else{P.sent[k]=!on;P.msg=j.err==='name'?'老师撤销了你的签到，请再扫一次二维码。':why(j)}}
 else return;
 draw()};
load();
}
