'use strict';
(() => {
const F={...window.Forest}, game=document.querySelector('#world'), ui=document.querySelector('#desk');
const modal=document.querySelector('#modal'),msg=document.querySelector('#bubble');
const $=q=>document.querySelector(q);
const O=window.Office,mode=window.PostMode||'offline',net=mode!=='offline',portable=mode==='portable';
const localKey='acorn12-solo',keyName='acorn12-key',legacy='chestnutpost-solo-v06';
let auth='',room=null,state=null,ready=false,busy=false,lab=null,moves=[],queue=[],sending=null,stamp='',actor='',synced=true,posting=false,seedNow=0;
let p=F.fresh(),storageOK=true;
const readLocal=k=>{try{return localStorage.getItem(k)}catch{storageOK=false;return null}};
const writeLocal=(k,v)=>{try{localStorage.setItem(k,v)}catch{storageOK=false}};
if(portable)auth=readLocal(keyName)||'';
const syncMark=()=>{const t=$('#sync');if(t)t.textContent=lab?'試驗中':!storageOK?'未存檔':!net?'單機版':!synced?'重試同步':queue.length?'同步中':'已同步'};
const setStatus=(s,bad=false)=>{
 if(modal.open){
  const old=$('#pStatus');old?.remove();let el=document.createElement('div');el.id='pStatus';el.className=bad?'pStatus error':'pStatus';el.setAttribute('role','status');el.textContent=s;modal.append(el);setTimeout(()=>el.remove(),2900)
 }else say(s)
};
async function remote(op){
 if(!net){
  const next=O.copy(room),data=O.operate(next,'solo',op);room=next;writeLocal(localKey,JSON.stringify(room));return O.copy(data)
 }
 const cont=new AbortController(),abort=setTimeout(()=>cont.abort(),12000);
 try{
  const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',...(portable&&auth?{'X-Post-Key':auth}:{})},body:JSON.stringify(op),signal:cont.signal,keepalive:true});
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('登入逾時，請重新載入');
  const data=await r.json();if(data.error)throw Object.assign(Error(data.error),{status:r.status});
  if(data.key&&portable){auth=data.key;writeLocal(keyName,auth)}
  if(data.join&&ready)throw Error('請重新登入郵局');return data
 }finally{clearTimeout(abort)}
}
const prefs=()=>[p.speed,p.mute,!!p.last].join('/');
function useState(data){
 let trail=p.run&&data.me.p.run?.seed===p.run.seed?p.run.paper:null;
 state=data;p=data.me.p;seedNow=data.me.seed;stamp=prefs();
 if(trail)p.run.paper=trail;
 actor='post12-pending-'+mode+'-'+data.me.no;syncMark()
}
function joinForm(message=''){
 popup('login','加入橡果郵局','<div class="welcome">'+sprite(3)+'<h3>好友專屬郵路</h3><p>向團長索取一次性邀請碼</p></div><label>郵差暱稱<input id="nick" maxlength="10" placeholder="輸入 1～10 個字"></label><label>邀請碼<input id="code" autocapitalize="characters" autocomplete="off" placeholder="12 碼"></label>'+btn('join','加入冒險團','raised wide')+(portable?'<details><summary>已有個人登入碼／GM 登入</summary><input id="key" type="password" placeholder="貼上主機配發的個人登入碼">'+btn('login','登入','plain wide')+'</details>':'')+(message?'<p class="hint">請確認輸入的登入資訊</p>':''),false);
 if(message)setStatus(message,true)
}
function readable(e){return /[\u3400-\u9fff]/.test(e.message)?e.message:'連線中斷，請稍後再試'}
async function boot(op={kind:'init'}){
 if(busy)return;busy=true;
 try{
  if(!net){
   room=JSON.parse(readLocal(localKey)||'null')||O.fresh();
   if(!room.users.length){
    let old;try{old=JSON.parse(readLocal(legacy)||'null')}catch{}
    const use=old?.v===6&&Array.isArray(old.gear)&&Array.isArray(old.album)&&old.gear.length===3;
    O.operate(room,'solo',{kind:'init'},Date.now(),use?F.migrate(old):F.fresh());
    if(use)say('已複製 V0.6 進度，原存檔保留')
   }
  }
  let data=await remote(op);
  if(data.join){joinForm();return}
  useState(data);
  if(net){
   const old=JSON.parse(readLocal(actor)||'[]');let dropped=false;
   for(const item of old){
    if(item.seq<state.me.seq)continue;
    if(item.seq!==state.me.seq){dropped=true;break}
    try{useState(await remote(item))}catch(e){if(e.status===400||e.status===409){dropped=true;break}throw e}
   }
   writeLocal(actor,'[]');if(dropped)say('以伺服器最新進度為準，已停止過期的操作')
  }
  ready=true;shut();tab=p.route;inspect=p.weapon;viewStyle=F.current(p).id;petView=p.pal;
  screen=p.last?'result':'home';drawScreen();wake();
  if(!storageOK)setStatus('此瀏覽器無法存檔，請留意',true)
 }catch(e){
  if(portable){auth='';joinForm(readable(e))}
  else if(op.kind==='join')joinForm(readable(e));
  else {popup('login','連線暫停','<p>無法開啟郵局，進度尚未變更。</p>'+btn('boot','重新連線','raised wide'),false);setStatus(readable(e),true)}
 }finally{busy=false}
}
for(const k of ['setPair','setStyle','upgrade','train','equipWeapon','reroll','start','hit','finishBattle','next','eat','settle','choose']){
 const fn=F[k];
 F[k]=(q,...args)=>{
  if(q!==p||demo||lab)return fn(q,...args);
  if(k==='start')args=[args[0],0,seedNow];
  const ret=fn(q,...args);
  if(ret||['next','settle','finishBattle'].includes(k))moves.push(k==='start'?['start',args[0],q.diff||0]:[k,...args]);
  return ret
 }
}
function persist(){if(net)writeLocal(actor,JSON.stringify(queue));syncMark()}
function drain(){
 if(sending)return sending;
 if(!queue.length)return Promise.resolve(true);
 sending=(async()=>{
  while(queue.length){
   const data=await remote(queue[0]);
   queue.shift();seedNow=data.me.seed;state={...data,me:{...data.me,p}};
   synced=true;persist()
  }
  return true
 })().catch(e=>{synced=false;syncMark();setStatus(readable(e),true);return false}).finally(()=>{sending=null;if(synced&&queue.length)drain()});
 return sending
}
function save(){
 if(demo||lab||!ready)return;
 const now=prefs();
 if(stamp!==now){moves.push(['prefs',p.speed,p.mute]);if(!p.last)moves.push(['dismiss']);stamp=now}
 if(moves.length){queue.push({kind:'moves',seq:state.me.seq+queue.length,tx:O.token(),moves});moves=[];persist();drain()}
}
async function runPost(kind,args={},done){
 if(lab||busy||!ready)return;
 busy=true;const el=document.activeElement;
 if(el?.tagName==='BUTTON')el.classList.add('waiting');
 try{
  if(!await drain()||queue.length)return;
  const op={kind,...args,seq:state.me.seq,tx:O.token()};
  let data;
  try{data=await remote(op)}catch(e){if(e.status||!net)throw e;data=await remote(op)}
  useState(data);synced=true;
  if(screen==='home')home();
  if(done)done(data.res||{})
 }catch(e){
  if(e.status===409){const data=await remote({kind:'init'}).catch(()=>null);if(data?.me){useState(data);shut();drawScreen()}}
  setStatus(readable(e),true)
 }finally{busy=false;el?.classList.remove('waiting')}
}
setInterval(()=>{
 if(!ready||busy||sliding||document.hidden||lab||demo||page||screen!=='home')return;
 if(!synced){drain();return}
 if(queue.length||posting||(!net&&O.dayAt(Date.now())===state.me.day.day))return;
 const before=state;posting=true;
 remote({kind:'init'}).then(data=>{
  if(data.me&&before===state&&!queue.length&&!busy&&!sliding&&!demo&&!lab&&!page&&screen==='home'){
   const changed=before.me.seq!==data.me.seq||before.me.day.day!==data.me.day.day||before.me.mail.length!==data.me.mail.length||before.week.damage!==data.week.damage||before.crew.length!==data.crew.length;
   useState(data);if(changed)home()
  }
 }).catch(()=>{}).finally(()=>{posting=false})
},45000);

let slow=0,demo=null,b=null,walk=0,restTime=0,frame=0,prev=0,combo=0;
let screen=p.last?'result':'home',page='',timer,toastTimer,auto=false,tab=p.route,inspect=p.weapon,viewStyle=F.current(p).id,albumTab=0,equipTab=0,lineup=null,petView=p.pal,audioCtx=null;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage=newStage($('#forest'),$('#field'),reduce),hud=$('#hud'),pick=$('#pick'),icons=$('#sprites');

function sfx(type='tap'){
 if(p.mute||!audioCtx||audioCtx.state!=='running')return;
 const ctx=audioCtx,t=ctx.currentTime;
 function noise(duration,hz,to,volume,delay=0){
  const a=t+delay,buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=buf;f.type='bandpass';
  f.frequency.setValueAtTime(hz,a);f.frequency.exponentialRampToValueAtTime(to,a+duration);f.Q.value=.93;
  g.gain.setValueAtTime(.001,a);g.gain.linearRampToValueAtTime(volume,a+duration*.14);g.gain.exponentialRampToValueAtTime(.001,a+duration);
  n.connect(f).connect(g).connect(ctx.destination);n.start(a)
 }
 function punch(hz,to,duration,vol,delay=0){
  const a=t+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(to,a+duration);
  g.gain.setValueAtTime(.001,a);g.gain.linearRampToValueAtTime(vol,a+.004);g.gain.exponentialRampToValueAtTime(.0001,a+duration);
  o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+duration+.01)
 }
 if(type==='swing'){noise(.17,550,6000,.23);return}
 if(type==='smash'||type==='hit'||type==='hurt'){
  const big=type==='smash';punch(big?225:285,big?41:65,big?.32:.21,big?.66:.45);
  noise(.11,3200,260,big?.81:.52);if(type!=='hurt')punch(2050,640,.1,.14);
  if(big){noise(.3,970,120,.7,.035);punch(430,77,.16,.37,.09)}return
 }
 if(type==='zip'){noise(.154,6400,1460,.19);punch(1270,225,.12,.2);return}
 if(type==='barrier'){noise(.15,3400,7600,.36);punch(890,2100,.17,.13);punch(367,65,.14,.28);return}
 if(type==='fire'){punch(470,130,.097,.3);noise(.12,1420,190,.24);return}
 if(type==='win'){noise(.3,1900,7200,.16);punch(900,1880,.21,.13);return}
 punch(650,245,.064,.14)
}
const iconPaths={
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 info:'<path d="M12 6C8 3 4 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-6-2-10 1v14M5 9l4 .5M5 13l4 .5M15 9.5l4-.5M15 13.5l4-.5"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4.4"/>',check:'<path d="M4 12l5 5L20 6"/>'
};
const ico=id=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+iconPaths[id]+'</svg>';
function sprite(id,beast=false,more='',size=0){
 const cols=beast?3:4;const rows=beast?2:3;
 return '<i aria-hidden="true" data-id="'+id+'" class="'+(beast?'beast':'item')+' '+more+'" style="background-position:'+(id%cols*100/(cols-1))+'% '+(Math.floor(id/cols)*100/(rows-1))+'%;'+(size?'--size:'+size+'px':'')+'"></i>'
}
const btn=(act,title,cls='',label='',disabled=false)=>'<button type="button" data-act="'+act+'" class="'+cls+'"'+(label?' aria-label="'+label+'" title="'+label+'"':'')+(disabled?' disabled':'')+'>'+title+'</button>';
const circle=(a,id,l)=>btn(a,ico(id),'round',l);
const wallet=(id,val)=>'<div class="purse" aria-label="'+(id?'郵戳':'金幣')+val+'">'+sprite(id,false,'',49)+'<span>'+val.toLocaleString('zh-TW')+'</span></div>';
const name=r=>F.routes[r.route].name;
const label=r=>name(r)+(r.days?' · '+r.days+' 天':'');
const day=r=>'第 '+r.day+(r.days?' / '+r.days:'')+' 天';
const tip=(i,t,s)=>'<div class="tip">'+sprite(i)+'<div><b>'+t+'</b><p>'+s+'</p></div></div>';
const line=(t,s)=>'<div class="trail"><span>'+t+'</span><b>'+s+'</b></div>';
const money=(gold,marks)=>'<div class="totals"><b>'+sprite(0)+' 金幣 '+gold+'</b><b>'+sprite(1)+' 郵戳 '+marks+'</b></div>';
const say=t=>{clearTimeout(toastTimer);msg.textContent=t;msg.classList.add('visible');toastTimer=setTimeout(()=>msg.classList.remove('visible'),2400)};
function popup(kind,title,body,closable=true){
 const old=page;page=kind;
 const lastScroll=old===kind&&$('.sheet')?$('.sheet').scrollTop:0;
 modal.innerHTML='<div class="sheet"><header><h2 id="heading">'+title+'</h2>'+(closable?circle('back','close','關閉'):'')+'</header>'+body+'</div>';
 PostArt.portraits(modal);if(!modal.open)modal.showModal();
 $('.sheet').scrollTop=lastScroll;
 if(old!==kind){
  const dx=point?Math.round((point.x-innerWidth*.5)*.12):0,dy=point?Math.round((point.y-innerHeight*.5)*.1):22;
  motion($('.sheet'),[{opacity:.14,transform:'translate('+dx+'px,'+dy+'px) scale(.885)'},{offset:.73,opacity:1,transform:'translateY(-3px) scale(1.012)'},{opacity:1,transform:'translateY(0) scale(1)'}],275);
  [...modal.querySelectorAll('.prows,.maprow')].slice(0,6).forEach((r,i)=>motion(r,[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],194,i*26));
  if(point&&!old)burst(point,8)
 }
 else motion($('.sheet .chosen,.sheet .ptabs .on'),[{scale:'.94'},{scale:'1.036'},{scale:'1'}],235);
}
function shut(){page='';modal.close();modal.innerHTML='';prev=0}
function back(){
 if(page==='result'||page==='login')return;
 if(page==='retire'){pause();return}
 if(page==='guide'&&screen==='play'){pause();return}
 if(!reduce&&modal.open&&$('.sheet')?.animate){
  sliding=true;const e=$('.sheet');motion(e,[{opacity:1,scale:'1'},{opacity:0,scale:'.94',translate:'0 16px'}],140).finished.catch(()=>{}).then(()=>{sliding=false;if(e.isConnected)shut()})
 }else shut()
}
const arm=i=>'<canvas class="arm" aria-hidden="true" width="116" height="116" data-weapon="'+i+'"></canvas>';
const portrait=i=>'<canvas class="arm" aria-hidden="true" width="116" height="116" data-foe="'+i+'"></canvas>';
const itemBar=q=>'<div class="bagline"><span>'+sprite(9)+' 強化礦 '+q.ore+'</span><span>'+sprite(8)+' 寵物果 '+q.berry+'</span><span>'+sprite(10)+' 碎片 '+q.piece+'</span></div>';
const weapon=r=>F.weapons[r.weapon];
const tag=(text,c='')=>'<b class="tag '+c+'">'+text+'</b>';
const infoRank=()=>{
 const v=F.nextLevel(p);
 return '<div class="rankbar"><div><b>'+mountName()+'　Lv.'+F.rank(p.xp)+'</b><span>永久經驗　'+p.xp%100+' / 100</span></div><i><b style="width:'+p.xp%100+'%"></b></i><div><span>生命 '+v.max+'</span><span>攻擊 '+v.atk+'</span><span>防禦 '+v.def+'</span></div></div>'
};
const previewMap=j=>{let i=j>6?j-6:j;return '<i class="photo '+(j>6?'newlands ':'')+'route'+j+'" style="background-position:'+(i?((i-1)%2*100)+'% '+(Math.floor((i-1)/2)*50)+'%' :'center')+'"></i>'};
const petText=F.petText;
const petName=i=>F.pals[i]?.[0]||'留空';
const mountNames=F.mounts||['萊恩','咪菇','茶茶'],riderNames=F.riders||['男生','女生'];
const mountName=()=>mountNames[p.mount]||mountNames[0];
const petIcon=i=>i===-1?'<span class="emptyPet">＋</span>':face(i);
function roles(person,index,action,disabled=false){
 const ids=[person.weapon,person.pal,person.aid];
 return '<div class="party">'+ids.map((id,position)=>{
  const role=position?['','主寵','支援'][position]:F.styleOf(person)?.name||(person.styles?F.current(person).name:'武器'),name=position?petName(id):F.weapons[id].name;
  const icon=position?petIcon(id):arm(id);
  return btn(action+':'+position,icon+'<span><small>'+role+'</small><b>'+name+'</b></span>','member '+(position===index?'chosen':''),role+'　'+name,disabled)
 }).join('')+'</div>'
}

function weaponList(selected,act,all=false){
 return '<div class="ars">'+F.weapons.map((w,i)=>btn(act+':'+i,arm(i)+'<b>'+w.name+'</b>'+(all?'':'<small>'+(p.weapon===i?'裝備中':p.arsenal[i]?'Lv.'+p.arsenal[i]:'未取得')+'</small>'),'slot '+(i===selected?'chosen ':'')+(!all&&!p.arsenal[i]?'locked':''),w.name)).join('')+'</div>'
}
const paths=[
 'M2 15Q10 14 16 4M4 19Q14 16 19 6M10 20Q19 16 22 10',
 'M14 2 4 14h7l-1 8 10-13h-7z',
 'M3 20V5h4v4h3V5h4v4h3V5h4v15H3zM10 20v-4q2-4 4 0v4',
 'M5 5Q13 8 19 5V12Q18 18 12 21Q6 18 5 12zM5 8 2 5M19 8l3-3M5 13 2 12M19 13l3-1M12 3v9',
 'M2 12h5l2-8 4 16 3-12 2 4h4',
 'M8 5a9 9 0 1 0 8 0M12 2v10M6 9l6 6 6-6',
 'M3 12 13 2M7 17 19 5M11 21l10-10M12 5h7v7',
 'M8 13q4-6 8 0c6 6 1 9-4 6-5 3-10 0-4-6zM4 8v2M9 4v2M15 4v2M20 8v2',
 'M10 4 4 6v6l4 5M15 4l5 2v6l-5 7M15 3l-5 8h4L9 21',
 'M12 2v5M12 17v5M2 12h5M17 12h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 12h.1',
 'M13 2q1 6-3 9L7 7c-10 16 15 19 12 5Q18 8 13 2zM12 14l-2 3 2 4 2-4z',
 'M4 18V9l2-4 2 4v9H4zM10 18V6l2-4 2 4v12h-4zM16 18V9l2-4 2 4v9h-4zM4 21h16'
];
const crest=f=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[f.id]+'"/></svg>';
const methods=['只看起手','加專屬卡','加上神技','加特效'];
const innate=f=>'<section class="tech"><b>'+f.base+'<small>起手自帶</small></b><span>'+f.core+'</span></section>';
function describe(i,party=false){
 const w=F.weapons[i],q=party?lineup:null,f=party?F.current(q,i):F.styles[viewStyle]||F.current(p,i);
 const options=F.styles.slice(2*i,2*i+2).map(h=>'<button data-act="'+(party?'stance':'review')+':'+h.id+'" style="--tone:'+h.tint+'" aria-pressed="'+(f===h)+'">'+crest(h)+'<span>'+h.name+'<small>'+h.idea+'</small></span></button>').join('');
 const list=f.deck.map(([name,desc,cap])=>'<div><b>'+name+'</b><span>'+desc+'<small>上限 '+cap+' 層</small></span></div>').join('');
 const demo=q?.trial,m=demo?q.mode:2;
 return '<div class="specialty" style="--tone:'+f.tint+'"><div class="pathPair">'+options+'</div>'+
  (demo?'<div class="tabset pract">'+methods.map((n,num)=>btn('method:'+num,n,num===m?'on':'')).join('')+'</div>':'')+
  '<div class="styleNote">'+innate(f)+
  '<section class="tech awake"><b>'+(demo&&m<2?w.burst:f.ultimate)+'<small>'+(demo&&m<2?'基本絕招':'神技')+'</small></b><span>'+(demo&&m<2?w.action:f.detail)+'</span></section></div>'+
  '<details class="techList"><summary>'+f.name+' ‧ '+f.cards.length+' 張專屬卡與武器效果</summary><div><b>固有</b><span>'+w.passive+'</span></div>'+
  '<div><b>'+w.burst+'</b><span>'+w.action+' 習得神技後取代本招。</span></div>'+list+'</details></div>'
}
function styleTip(r){
 const f=F.styleOf(r);
 if(!f)return tip(9,weapon(r).name,weapon(r).passive+weapon(r).burst+' ‧ '+weapon(r).action);
 const shield=r.style===0&&r.skills[f.cards[4]]?'　凝氣 '+r.mist+' / 1000':'';
 return tip(9,weapon(r).name+' ‧ '+f.name,f.core+weapon(r).passive+shield)+
 tip(10,F.burstName(r),F.burstDesc(r))+(r.skills[f.god]?'':tip(11,'尚未習得 ‧ '+f.ultimate,'神運或打贏第二位首領後可選。'+f.detail))
}
function petList(q,slot,act,trial=false){
 const focus=slot===0?petView:slot===1?q.pal:q.aid;
 return '<div class="ars menagerie">'+F.pals.map(([name,tag],i)=>{
  const badge=(i===q.pal?'主寵':i===q.aid?'支援':tag);
  return btn(act+':'+i,face(i)+'<b>'+name+'</b><small>'+badge+(trial?'':' Lv.'+p.pets[i])+'</small>','slot '+(i===focus?'chosen':''),name)
 }).join('')+'</div>'
}
function petDetails(i,lv,slot){
 if(i===-1)return '<p class="hint">這一格留空。選一隻寵物，讓牠在絕招發動時支援。</p>';
 const card=F.skills[F.petCard[i]];
 const info=['主寵','支援'].map((label,k)=>'<div>'+tag(label,slot===k+1?'gold':'')+'<span>'+(k?'施放絕招時，':'每回合，')+petText(i,lv,!!k)+'</span></div>');
 return '<div class="profile petinfo">'+(slot===2?info.reverse():info).join('')+'<div>'+tag('主寵卡','god')+'<span><b>'+card[0]+'</b>　'+card[1]+'</span></div></div>'
}
function setup(trial,index=0){
 if(p.run&&!trial)return;
 lineup={trial,index,styles:p.styles.slice(),mode:2,weapon:p.weapon,pal:p.pal,aid:p.aid};
 partyPanel()
}
function partyPanel(){
 const q=lineup,{index,trial,weapon:wid,pal,aid}=q,id=index===1?pal:aid;
 const valid=trial||!!p.arsenal[wid];
 const pick=index?petList(q,index,'selectPart',trial):weaponList(wid,'selectPart',trial);
 const details=index?petDetails(id,trial?1:p.pets[id],index):describe(wid,true);
 let tools='';
 if(index){
  tools='<div class="switcher">'+btn('swap','主寵與支援互換','plain','',aid===-1)+btn('empty','支援留空','plain','',aid===-1)+'</div>'
 }
 const tip=trial?(index?'自由選寵物，主寵與支援可互換。':q.mode===3?'神技與專屬卡全開，加上流星斬、溪水刃。':q.mode===2?'全武器開放 ‧ 已帶齊 1 級專屬卡與神技。':q.mode?'全套 1 級專屬卡，保留基本絕招。':'只帶流派起手技、武器固有與基本絕招。'):valid?'點一把武器，再選下方流派。點主寵或支援可換夥伴。':'這把武器還沒取得。可到工坊合成或先試招。';
 popup('party',trial?'自由試招':'出發隊伍','<div class="formation">'+roles(q,index,'switchPart')+'<p class="partyHint">'+tip+'</p>'+pick+tools+details+
  '<div class="confirm">'+btn(trial?'trainFight':'applyParty',trial?'開始試招':valid?'儲存搭配':'尚未取得武器','raised wide','',!valid)+'</div></div>')
}
function assign(q,k,id){
 if(k===0){if(F.weapons[id])q.weapon=id;return}
 if(!F.pals[id])return;
 if(k===1){if(q.aid===id)q.aid=q.pal;q.pal=id}
 else if(q.pal===id){if(q.aid!==-1)[q.pal,q.aid]=[q.aid,q.pal]}
 else q.aid=id
}
function petEquip(slot){
 const team={pal:p.pal,aid:p.aid};assign(team,slot,petView);
 if(F.setPair(p,team.pal,team.aid)){save();home();equipment();sfx('win')}
}
function equipment(){
 const locked=!!p.run,wp=inspect,w=F.weapons[wp],lv=p.arsenal[wp];
 const equipped=p.weapon===wp&&F.current(p,wp).id===viewStyle;
 const tabs='<div class="tabset">'+['武器','寵物','裝備'].map((t,i)=>btn('gearTab:'+i,t,equipTab===i?'on':'')).join('')+'</div>';
 let html=infoRank()+tabs+itemBar(p);
 if(equipTab===0){
  html+=weaponList(wp,'inspect')+describe(wp);
  if(lv){
   html+='<div class="duo">'+btn('equip:'+wp,equipped?'已裝備':'裝備'+F.styles[viewStyle].name,'plain','',locked||equipped)+btn('forge:'+wp,lv>=10?'已滿級':'升級 ‧ 礦 ×'+(lv+1),'raised sm','升級'+w.name,locked||lv>=10||p.ore<lv+1)+'</div>';
   html+='<p class="ambient">'+(lv===10?'已達最高等級':'每級攻擊 +3。'+(p.ore<lv+1?'還需要 '+(lv+1-p.ore)+' 個強化礦。':''))+'</p>'
  }else html+=btn('equip:'+wp,'合成並裝備 ‧ 碎片 ×10','raised wide','合成'+w.name,locked||p.piece<10)+'<p class="ambient">戰勝有機會掉武器，重複時自動換 3 枚碎片。</p>';

 }else if(equipTab===1){
  const id=petView,lv=p.pets[id];
  html+=petList(p,0,'inspectPet')+
   '<div class="pairText">主寵　'+petName(p.pal)+'　｜　支援　'+petName(p.aid)+'</div>'+
   petDetails(id,lv,0)+'<div class="duo">'+btn('pickMain',p.pal===id?'主寵出戰中':'設為主寵','plain','',locked||p.pal===id)+
   btn('pickAid',p.aid===id?'支援中':p.pal===id&&p.aid>=0?'與支援互換':'設為支援','plain','',locked||id===p.aid||id===p.pal&&p.aid<0)+'</div>'+
   btn('feed:'+id,lv===10?'已滿級':'升級'+petName(id)+'　寵物果 ×'+(lv+1),'raised sm wide','',locked||lv===10||p.berry<lv+1)+
   (lv<10?'<p class="hint">下級主寵　'+petText(id,lv+1)+'<br>下級支援　'+petText(id,lv+1,true)+'</p>':'');
 }else{
  html+=money(p.balance,p.stamps)+F.equip.map(([n,e,pic,,max],i)=>{const full=p.gear[i]>=max;return '<div class="parts">'+sprite(pic)+'<div><b>'+n+' Lv.'+p.gear[i]+'</b><small>'+e+'</small></div>'+btn('upgrade:'+i,full?'已滿級':sprite(0)+F.price(p,i),'minor','強化'+n,locked||full||p.balance<F.price(p,i))+'</div>'}).join('')+
  '<p class="hint">每 100 點永久經驗升一級。生命 +6、攻擊 +1，每升四級再加 1 點防禦。</p>'
 }
 popup('gear','騎士的工坊',html+(locked?'<p class="hint">結算後就能換裝和升級。</p>':''))
}
function album(){
 const history=Object.keys(p.records).map(k=>{let [route,days]=k.split('-').map(Number);return line(label({route,days}),'最遠 '+p.records[k].best+' 天'+(days?' · 送達 '+p.records[k].wins+' 次':''))}).join('');
 const tabs='<div class="tabset">'+['郵戳','怪物','事件','神技'].map((t,i)=>btn('albumTab:'+i,t,albumTab===i?'on':'')).join('')+'</div>';
 let html='<p class="hint">旅途結算後，新發現就會記進圖鑑。</p>';
 if(albumTab===0)html+='<div class="album">'+F.badges.map(([n,d,i],id)=>'<div class="seal '+(p.album.includes(id)?'':'lost')+'">'+sprite(i)+'<b>'+n+'</b><span>'+d+'</span></div>').join('')+'</div><h3>郵路紀錄</h3>'+(history||'<p>完成一趟冒險，就能看到第一筆紀錄。</p>')+'<p class="ambient">送達 '+p.wins+' 次　累積 '+p.stamps+' 枚郵戳'+(p.past?'　舊版徽章 '+p.past+' 枚':'')+'</p>';
 if(albumTab===1)html+='<div class="album best">'+F.bestiary.map(([nm,story],i)=>'<div class="seal '+(p.found.includes(i)?'':'lost')+'">'+portrait(i)+'<b>'+(p.found.includes(i)?nm:'？？？')+'</b><span>'+(p.found.includes(i)?story:'尚未遇見')+'</span></div>').join('')+'</div>';
 if(albumTab===2)html+=F.luck.map((n,k)=>'<h3 class="groupName">'+n+'　'+[80,10,5,5][k]+'%</h3>'+F.scenes.map((s,i)=>((s.grade||0)===k&&p.seen.includes(i)?'<details><summary>'+s.title+'</summary><p>'+s.line+'</p></details>':'')).join('')+'<p class="ambient">已發現 '+p.seen.filter(i=>(F.scenes[i].grade||0)===k).length+' / '+F.scenes.filter(s=>(s.grade||0)===k).length+'</p>').join('');
 const old=p.divines.filter(id=>id<33),found=F.styles.filter(f=>p.divines.includes(f.god)).length;
 if(albumTab===3)html+=F.styles.map(f=>'<div class="parts">'+arm(f.weapon)+'<div><b>'+f.ultimate+'</b><small>'+F.weapons[f.weapon].name+' ‧ '+f.name+'　'+(p.divines.includes(f.god)?'已收集':'尚未取得')+'</small><small>'+f.detail+'</small></div></div>').join('')+(old.length?'<h3>舊版收藏</h3>'+old.map(id=>line(F.skills[id][0],'已收集')).join(''):'');
 const count=[p.album.length,p.found.length,p.seen.length,found][albumTab],total=[F.badges.length,F.bestiary.length,F.scenes.length,F.styles.length][albumTab];
 popup('book','旅途圖鑑　'+count+' / '+total,tabs+html)
}
function guide(){
 popup('guide','郵差手冊',
 tip(3,'換角色與坐騎','主畫面左下「換角色」可切換男生／女生騎士與坐騎萊恩、咪菇、茶茶。武器由騎士拿，坐騎不拿武器；選擇會存進個人存檔。')+
 tip(3,'點郵局的三格配隊','選一把武器和一隻主寵。支援可以選不同的寵物，也能留空。儲存後再出發。換隊伍要等這趟結算，試招可隨時體驗不同搭配。')+
 tip(9,'一把武器，兩種流派','點武器格選流派。起手技自帶，平時能選流派專屬卡。神運可學神技，若還沒學到，打贏第二位和之後的非最終首領也會出現。選神技後它會取代原絕招，重複學習每層讓神技傷害再加 25%。')+
 tip(10,'想試完再選？','點郵局的試招，切換只看起手、加專屬卡、加上神技或加特效。加特效還會帶流星斬與溪水刃。打完可換另一流派比較傷害。試招固定打到第 3 回合或首領倒下。')+
 tip(8,'主寵與支援','主寵每回合行動，第一場戰勝會提供牠的專屬卡。支援寵跟著絕招出手。工坊升級同一隻寵物，兩種位置的效果都會變強。')+
 tip(4,'從初心森林出發','第一關共 20 天。通過後解鎖下一關。點郵路名稱可以重玩或挑戰極光無盡。')+
 tip(11,'每天一件隨機事件','80% 一般、10% 神運、5% 沒事、5% 災難。神運可選當前武器的神技或大量能力。災難只扣本局生命、能力或一層普通技能。每天固定有 25 點經驗。')+
 tip(4,'每隔 2～3 天遇敵','打贏和升級都能選一張卡，專屬卡隨武器變化。最後一戰取得的卡帶到下一趟。自動前進遇到選項或敵人會停下。')+
 tip(7,'普攻集魔力，滿格自動放絕招','騎士每次普攻加 1 格，滿 3 格自動施放。多段連擊、寵物和敵人出手不集魔。魔力會帶到下一場，若集滿時剛好打贏，下場開局就能發動。1、2、3 倍速和略過都套用同一規則。')+
 tip(9,'第一件新武器','只有初始劍時，第一次戰勝保證掉一把新武器。回到工坊再裝備，重複武器變成 3 枚碎片。湊滿 10 枚可合成指定武器。')+
 tip(6,'每一場都能變強','正式過關或戰敗都可拿到永久經驗、強化礦、寵物果與碎片。里程碑關卡首通再送額外獎勵。吃烤栗子可補 35 生命，留著打贏首領會多 1 枚郵戳。')+
 tip(5,'橡果郵局','領取信箱中的歡迎禮。每天有一次免費單抽，也可以解任務收集抽獎券。活動與共鬥每週一清晨四點更新。')+tip(1,'下次繼續',net?'每個操作自動同步。建議在看見左上角的「已同步」後再換裝置。':'進度存在目前的瀏覽器和網站。暫停可以保留進度回郵局。私密瀏覽、換網址或清除網站資料，可能找不到存檔。')+
 '<p class="ambient">'+(storageOK?(net?'橡果郵局 V1.2 · 私人冒險團':'橡果郵局 V1.2 · 僅本機存檔'):'此瀏覽器無法儲存進度，關閉前請留意。')+'</p>'+btn('back','我知道了','raised wide'))
}

function pause(){
 const r=p.run;
 if(demo){popup('pause','試招暫停',btn('back','繼續試招','raised wide')+btn('exit','結束試招','plain wide'));return}
 popup('pause','冒險暫停','<h3>'+name(r)+'　'+day(r)+'</h3>'+money(r.gold,r.stamps)+
 btn('back','回到冒險','raised wide')+
 '<div class="duo">'+btn('guide','玩法說明','plain')+btn('sound',p.mute?'開啟音效':'關閉音效','plain')+'</div>'+
 btn('home','保留進度，回郵局','plain wide')+(r.final?'':btn('retire','結算並結束這趟旅程','quiet')))
}
function backpack(){
 const r=p.run;
 const log=r.log.slice(-24).reverse().map(t=>'<p>'+t+'</p>').join('');
 popup('stats','郵差背包',tip(F.pals[r.pal][3],F.pals[r.pal][0]+' Lv.'+r.pet,petText(r.pal,r.pet))+(r.aid>=0?tip(F.pals[r.aid][3],'支援 ‧ '+petName(r.aid)+' Lv.'+r.aidLv,'絕招時，'+petText(r.aid,r.aidLv,true)):'')+line('魔力　'+r.mana+' / 3','已放絕招 '+r.casts+' 次')+styleTip(r)+itemBar(r)+(r.drops.length?'<p>本趟掉落　'+r.drops.map(i=>F.weapons[i].name).join('、')+'</p>':'')+money(r.gold,r.stamps)+line('等級 '+r.level+'　經驗 '+r.xp+' / '+F.need(r.level),'戰勝 '+r.won+' 次')+line('生命 '+r.hp+' / '+r.max,'護盾 '+r.shield)+
 line('攻擊 '+r.atk+'　防禦 '+r.def,'暴擊率 '+Math.round(F.critRate(r)*100)+'%')+
 line('烤栗子 '+(r.nut?'1 包':'已用完'),'擊敗 '+r.bosses+' 位首領')+
 '<h3 style="margin-top:15px">本局技能</h3>'+
 (r.skills.map((n,i)=>n?tip(F.skills[i][2],F.skills[i][0]+' × '+n,F.skillText(r,i)):'').join('')||'<p>每次升級、擊敗敵人時，都可選一次技能。</p>')+
 (log?'<hr class="cut"><h3>最近的冒險日誌</h3>'+log:'')+btn('back','回到冒險','raised wide'))
}
function result(){
 const r=p.last;if(!r)return;
 const win=r.status==='win';const title=win?'信送到了！':r.status==='loss'?'騎士需要休息':'平安回到郵局';
 const detail=win?'森林郵局蓋上了最後一枚郵戳。':r.status==='loss'?'第 '+r.day+' 天遇上'+F.bestiary[r.enemy.id][0]+'。已取得的獎勵都帶回來了。':'這趟郵路到此告一段落，獎勵已放進郵包。';
 popup('result',title,'<div class="endpic">'+sprite(win?3:2)+'<div><h3>'+name(r)+'</h3><p>走完 '+r.done+' 天　打贏 '+r.bosses+' 位首領</p></div></div>'+
 '<p class="endtext">'+detail+'</p>'+(r.carry?.length?'<p class="endtext">下趟帶上　'+r.carry.map(i=>F.skills[i][0]).join('、')+'</p>':'')+money('+'+r.gold,'+'+r.stamps)+
 (F.styleOf(r)?line(weapon(r).name+' ‧ '+F.styleOf(r).name,F.burstName(r)):'')+line('普攻 '+r.attacks+' 次','自動絕招 '+r.casts+' 次')+itemBar(r)+line('永久經驗 +'+r.earned,'騎士 Lv.'+r.rankBefore+(r.rankAfter>r.rankBefore?' → Lv.'+r.rankAfter:''))+
 (r.rankAfter>r.rankBefore?line('永久提升','攻擊 +'+(r.rankAfter-r.rankBefore)+'　生命 +'+6*(r.rankAfter-r.rankBefore)):'')+
 (r.drops.length?'<div class="rewards">'+r.drops.map(i=>'<b>'+arm(i)+F.weapons[i].name+'</b>').join('')+'</div>':'')+
 (r.first?'<p class="endtext">'+(r.milestone?'里程碑寶箱！已含 100 點額外永久經驗。':'首通寶箱！已含 50 金幣和三種素材各 4。')+(r.route<12?' 已解鎖'+F.routes[r.route===5?7:r.route+1].name+'。':' 十二封信都送到了！')+'</p>':'')+
 (r.record?'<p class="endtext" style="color:#206953">刷新這條郵路的最遠紀錄！</p>':'')+
 (r.unlocked.length?'<p class="hint">新郵戳　'+r.unlocked.map(i=>F.badges[i][0]).join('、')+'</p>':'')+
 btn('home','回到郵局','raised wide')+btn('workshop',r.drops.length?'去工坊看新武器':'去工坊強化','plain wide')+
 '<div class="duo">'+btn('again','再玩一次','plain')+btn('new','更換郵路','plain')+'</div>',false)
}
const face=id=>'<canvas width="116" height="116" data-pal="'+id+'" aria-hidden="true"></canvas>';
const scene=r=>F.scenes[r.scene]||{title:'林間郵路',line:'騎士帶著上一趟的回憶繼續出發。',pic:3};
const tile=(a,i,title,cl='',l='',dis=false)=>btn(a,sprite(i)+'<b>'+title+'</b>','tile '+cl,l,dis);
const types={boss:'首領',fight:'遇敵',event:'奇遇'};
let pool=0,ranking=0,chosenUser=0,gmStage=0,gmMode=0,gmSection=0,point=null,sliding=false,chosenDiff=0;
const numberOf=i=>i===6?'∞':i<6?i+1:i;
const diffs=['普通','困難','夢魘'],timeOf=t=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const eventTitle=()=>O.events[state.week.w%4];
const bar=(n,max=100)=>'<div class="progress"><i style="--n:'+Math.max(0,Math.min(100,100*n/max))+'%"></i></div>';
const dot=on=>on?'<i class="ping"></i>':'';
const symbol=(id)=>'<svg class="badgeArt" viewBox="0 0 48 48" aria-hidden="true">'+({
 cup:'<path fill="#ffbe31" d="M13 9H3Q3 28 18 26M35 9H45Q45 28 30 26M20 27H28V38H20zM13 38H35L38 44H10z"/><path fill="#ffdc55" d="M10 5H38L35 20Q33 30 24 30Q15 30 13 20Z"/><path fill="#f08224" stroke="none" d="M24 8 26.5 14 33 14.4 28 19 30 25 24 21.5 18 25 20 19 15 14.4 21.5 14Z"/>',
 tasks:'<rect x="8" y="7" width="32" height="37" rx="5" fill="#d58143"/><path fill="#fff3cd" d="M13 12H35V39H13Z"/><rect x="16" y="3" width="16" height="10" rx="3" fill="#ffc730"/><path stroke="#159778" stroke-width="4.7" d="m17 25 5 5 9-11"/>',
 flags:'<path fill="#eaba59" d="M8 5H13V44H8z"/><path fill="#fc5655" d="M13 7Q21 3 29 7T45 7L38 16 43 26Q36 31 28 27T13 27Z"/><path fill="#ffea8c" stroke="none" d="m26 10 2 5 5 1-4 3 1 5-4-3-5 3 1-5-3-3 5-1z"/>',
 seal:'<path fill="#ffc648" d="M4 9H44V18Q36 24 44 30V38H4V30Q12 24 4 18Z"/><path stroke="none" fill="#e96933" d="M24 12 27 20 35 20 29 26 31 34 24 29 17 34 19 26 13 20 21 20Z"/>',
 book:'<path fill="#63c4cf" d="M6 5H38Q42 5 42 9V41H7Q4 41 4 37V9Z"/><path fill="#fff3c8" d="M10 34H42V43H10Q3 43 4 38Q4 34 10 34Z"/><path d="M12 6V33"/><path fill="#ffe66a" d="M26 10 29 16 35 17 31 22 31 28 26 25 20 28 21 22 17 17 23 16Z"/>'
})[id]+'</svg>';
const art=i=>i<6?arm(i):i<12?face(i-6):sprite([9,2,7][i-12]);
const footer=(act,pic,title,alert)=>btn(act,pic+'<b>'+title+'</b>'+dot(alert),'shortcut',title);
const bossHealth=()=>state.week.max?Math.max(0,Math.ceil(100*(1-state.week.damage/state.week.max))):100;
const got=(i)=>state.me.day.claimed.includes(i);
function lookPanel(){
 const art=id=>{const el=document.getElementById(id);return el?'<img class="lookArt" alt="" src="'+el.src+'">':''};
 const riders=riderNames.map((n,i)=>btn('rider:'+i,art('rider'+i)+'<b>'+n+'騎士</b><small>'+(i?'高馬尾':'短髮')+' ‧ 同款郵差裝</small>','pick'+(p.rider===i?' chosen':''),n+'騎士')).join('');
 const mounts=[['萊恩','黑柴 ‧ 深藍鞍墊'],['咪菇','虎斑貓 ‧ 紅領巾'],['茶茶','金漸層圓貓 ‧ 綠眼睛']].map(([n,d],i)=>btn('mount:'+i,art('mount'+i)+'<b>'+n+'</b><small>'+d+'</small>','pick'+(p.mount===i?' chosen':''),n)).join('');
 popup('look','換角色','<p class="tiny">武器由騎士拿，坐騎不拿武器。選擇會存進你的個人存檔，之後出發、戰鬥都會用這個造型。</p><div class="partyCap"><b>騎士</b><span>'+riderNames[p.rider]+'</span></div><div class="lookGrid two">'+riders+'</div><div class="partyCap"><b>坐騎</b><span>'+mountName()+'</span></div><div class="lookGrid">'+mounts+'</div>'+btn('back','就用這個造型','raised wide'))
}
function home(){
 screen='home';hud.inert=false;ui.inert=false;game.className='home';walk=0;b=null;slow=0;pick.hidden=true;stage.clear();auto=false;
 const active=p.run,t=active||p,route=F.routes[t.route],me=state.me,d=me.day;
 const hp=bossHealth(),boss=F.bestiary[state.week.boss][0];
 const hasTask=O.tasks.some(([,k,n],i)=>d[k]>=n&&!got(i));
 hud.innerHTML='<div class="headbar">'+btn(lab?'leaveLab':'me',face(p.pal)+'<span><b>'+(lab?'退出試驗':me.name)+'</b><small>Lv.'+F.rank(p.xp)+' · <span id="sync"></span></small></span>','badgeMe',lab?'退出 GM 試驗':state.gm?'個人資料與 GM 管理室':'個人資料')+
 '<div class="space"></div><div class="counter" id="coin">'+sprite(0)+'<span>'+p.balance.toLocaleString()+'</span></div>'+btn('shop',symbol('seal')+p.ticket,'counter','抽獎券 '+p.ticket)+btn('mail',sprite(3)+dot(me.mail.length),'envelope','信箱')+'</div>'+
 '<div class="brand"><h1 aria-label="萌獸冒險團">'+[...'萌獸冒險團'].map((v,i)=>'<b data-letter="'+v+'" style="--n:'+(i-2)+'">'+v+'</b>').join('')+'</h1><div><span>橡果郵局　V1.2</span></div></div>'+
 '<div class="tools left">'+footer('tasks',symbol('tasks'),'任務',hasTask)+footer('event',symbol('flags'),'活動',O.goals.some((n,i)=>me.event>=n&&!me.loot.includes(i)))+'</div>'+
 '<div class="tools right">'+footer('rank',symbol('cup'),'排行')+footer('arena',sprite(7),'競技')+'</div>'+
 btn('pat','','pat','摸摸'+mountName())+
 (lab?btn('leaveLab','GM 試驗中　離開試驗','bossbar'):btn('boss',portrait(state.week.boss)+'<span><b>每週共鬥 <em>'+boss+'</em></b>'+bar(hp)+'</span><strong>'+hp+'%</strong>'+dot(O.milestones.some((n,i)=>hp<=n&&!me.claim.includes(i))),'bossbar','每週共鬥 '+boss+'，剩下 '+hp+'%'))+
 (lab?'':btn('look','換角色<small>'+riderNames[p.rider]+' ‧ '+mountName()+'</small>','lookbtn','換角色，目前'+riderNames[p.rider]+'騎士騎'+mountName()))+
 btn('sound',ico(p.mute?'mute':'sound'),'soundbtn',p.mute?'開啟音效':'關閉音效');
 ui.innerHTML='<div class="lobby"><div class="deskTitle"><span>'+(lab?'試驗場':net?'好友郵局　'+state.crew.length+' / 10':'單機郵局')+'</span><b>今日郵路</b>'+btn('guide',ico('info')+'手冊','manual')+'</div>'+
 btn(active?'resume':'map',previewMap(t.route)+'<span><small>'+(active?'送信途中　'+day(t):t.route===6?'極光挑戰':'第 '+numberOf(p.route)+' 關　·　'+diffs[p.diff||0])+'</small><b>'+route.name+'</b></span><strong>'+(active?'繼續': '換郵路')+'</strong>','postroute')+
 '<div class="partyCap"><b>出發隊伍</b><span>'+(active?'結算後可更換':'戰力 '+O.power(O.stats(p)))+'</span></div>'+roles(t,-1,'custom',!!active)+
 btn(active?'resume':'quick',sprite(3)+'<span>'+(active?'繼續冒險':'出發送信')+'</span><i class="shine"></i>','raised go launch')+
 '<nav>'+footer('gear',sprite(2),'工坊')+footer('practice',sprite(9),'試招')+footer('shop',sprite(5),'寶箱',!d.free)+footer('collection',sprite(1),'收藏')+footer('book',symbol('book'),'圖鑑')+'</nav></div>';
 PostArt.portraits(ui);PostArt.portraits(hud);syncMark()
}
function routePanel(){
 const list=[0,1,2,3,4,5,7,8,9,10,11,12,6].map(i=>{
  const r=F.routes[i],ready=F.accessible(p,i),record=p.records[i+'-'+r.days+(i!==6&&chosenDiff?'-'+chosenDiff:'')];
  return btn('route:'+i,previewMap(i)+'<div><strong>'+numberOf(i)+'　'+r.name+'</strong><small>'+(r.days?r.days+' 天　'+(record?.wins?'通關 '+record.wins+' 次':!ready?'先通過'+F.routes[i===7?5:i-1].name:'首通寶箱'):'無盡模式　紀錄 '+(record?.best||0)+' 天')+'</small></div>'+(i===tab?'<i class="check">'+ico('check')+'</i>':''),'pick maprow '+(i===tab?'chosen':''),r.name,!ready)
 }).join('');
 const r=F.routes[tab];
 popup('map','選擇郵路',tabs('diff',diffs,chosenDiff)+'<p class="tiny">普通、困難、夢魘金幣倍率各為 1、1.5、2 倍，無盡固定普通。</p><div class="maplist">'+list+'</div><div class="mapAction"><p>'+r.desc+'</p>'+btn('start',sprite(3)+'前往'+r.name,'raised wide')+'</div>')
}
function tabs(k,labels,n){return '<div class="ptabs">'+labels.map((s,i)=>btn(k+':'+i,s,i===n?'on':'')).join('')+'</div>'}
const row=(img,label,desc,action='',extra='')=>'<div class="prows '+extra+'">'+img+'<span><b>'+label+'</b><small>'+desc+'</small></span>'+action+'</div>';
const mini=(k,name,dis=false)=>btn(k,name,'pmini','',dis);
const empty=(title,img=3)=>'<div class="welcome">'+sprite(img)+'<h3>'+title+'</h3></div>';
const footnote=s=>'<p class="tiny">'+s+'</p>';
const resetInfo=()=>footnote('每日 04:00 更新 • 台灣時間');
const input=(k,val,n=10)=>'<input id="'+k+'" value="'+val+'" maxlength="'+n+'" autocomplete="off">';
const resource=(t,g)=>'抽獎券 × '+t+'　金幣 × '+g;
const boards=[['cleared','關卡','關'],['power','戰力',''],['weekly','共鬥','傷害'],['score','競技','分'],['endless','無盡','天']];
function menu(key){
 const m=state.me,d=m.day,w=state.week,all=state.crew;
 if(lab&&key!=='leaveLab'){setStatus('試驗資料獨立，點左上角返回正式郵局');return}
 switch(key){
 case 'mail':popup('mail','信箱',(state.notice?tip(3,'團長公告',state.notice):'')+(m.mail.length?m.mail.map((v,i)=>row(sprite(3),v.text,resource(v.ticket,v.balance),mini('claim:'+i,'領取'))).join(''):empty('信件都收完了'))+footnote('已領取的獎勵會直接放進郵包。'));break;
 case 'me':popup('me','我的郵差證',row(face(p.pal),m.name+'　'+(state.gm?'GM':'團員'),'Lv.'+F.rank(p.xp)+'　戰力 '+O.power(O.stats(p))+'　郵戳 '+p.stamps)+
  '<div class="inline">'+input('nickname',m.name)+mini('rename','改名')+'</div>'+
  line(net?'私人冒險團':'單機存檔',net?all.length+' / 10 人':'此瀏覽器')+itemBar(p)+
  btn('look','換角色 ‧ '+riderNames[p.rider]+'騎士騎'+mountName(),'raised wide')+
  (state.gm?btn('gm','GM 管理室','raised wide'):'')+
  (portable?'<details><summary>個人登入碼 • 請勿分享</summary><input readonly value="'+auth+'" onclick="this.select()">'+footnote('換裝置時可用此碼登入。任何人持有此碼都能以你的身分操作。')+'</details>':'')+
  '<div class="duo">'+btn('guide','遊戲手冊','plain')+btn('refresh',net?'重新同步':'更新紀錄','plain')+'</div>'+
  (net?footnote('以伺服器的最新進度為準。請避免同時在兩台裝置遊玩。'):footnote('單機版和私人連線版分開存檔。要和朋友玩，請用同一個連線版網址。')));break;
 case 'tasks':popup('tasks','每日任務','<div class="ptop"><b>連續簽到 '+m.streak+' 天</b><span>每 7 天加送 10 券</span></div>'+bar((m.streak-1)%7+1,7)+O.tasks.map(([s,k,t,tix,g],i)=>{
  const done=got(i),ready=d[k]>=t;
  return row(sprite([1,4,9,7,5][i]),s+'　'+Math.min(d[k],t)+' / '+t,resource(tix+(i===0&&m.streak%7===0?10:0),g),mini('task:'+i,done?'已領':ready?'領取':'未完成',done||!ready))
 }).join('')+resetInfo());break;
 case 'event':popup('event',eventTitle(),'<div class="sceneTop">'+previewMap(7+w.w%6)+'<strong>這週已走 '+m.event+' 天</strong></div>'+O.goals.map((n,i)=>row(sprite(5),'累積走 '+n+' 天',resource([1,3,5][i],(i+1)*100),mini('prize:'+i,m.loot.includes(i)?'已領':'領取',m.loot.includes(i)||m.event<n))).join('')+footnote('每週一 04:00 更換活動，未領獎勵會重置。'));break;
 case 'shop':{
  const a=m.pity[pool];popup('shop','橡果寶箱',tabs('pool',O.pools,pool)+
  '<div class="gacha">'+sprite(5)+'<h3>'+O.pools[pool]+'寶箱</h3><div>持有 '+p.ticket+' 張抽獎券</div></div>'+
  '<div class="ptop"><b>稀有 '+a[0]+'/10</b><b>傳說 '+a[1]+'/50</b><b>神話 '+a[2]+'/100</b></div>'+bar(a[0],10)+
  '<div class="duo">'+btn('draw:1',d.free?'單抽 • 1 券':'今日免費 1 抽','plain','',d.free&&p.ticket<1)+btn('draw:10','十連 • 10 券','raised','',p.ticket<10)+'</div>'+
  footnote('每天三池共用一次免費單抽，十連固定使用 10 券。')+
  '<details><summary>機率和保底規則</summary>'+O.names.map((n,i)=>line(n,O.rates[i]+'%')).join('')+footnote('各池分開累計。第 10、50、100 抽保證至少稀有、傳說、神話。提早抽中會重設該級及下級計數。僅使用遊戲內獎勵，無付費。')+'</details>'+
  btn('collection','查看收藏與星級','plain wide'));break
 }
 case 'collection':popup('collection','星級收藏',tabs('pool',O.pools,pool)+footnote('每 3 個重複升 1 星，上限 5 星。保留最高品質，武器與夥伴出戰生效，裝備永久加成。')+
 Array.from({length:pool===2?3:6},(_,j)=>{
  const i=j+pool*6,x=p.stars[i],boost=x?x[0]+1+2*x[1]:0;
  const buff=i<6||i===12?'攻擊 +'+boost:i===13?'生命 +'+5*boost:i===14?'防禦 +'+boost/2:'主寵生命 +'+boost*6+'／支援防禦 +'+boost/2;
  return row(art(i),O.title(i)+(x?' · '+O.names[x[0]]:''),x?buff+'　'+(x[1]===5?'滿星':x[2]+'/3'):'未抽到',tag(x?'★ '+x[1]:'—'))
 }).join('')+footnote('防禦加成相加後無條件捨去小數。')+btn('shop','前往寶箱','raised wide'));break;
 case 'rank':{
  const [k,,unit]=boards[ranking];const a=[...all].sort((a,b)=>b[k]-a[k]||a.no-b.no);
  popup('rank','好友排行榜',tabs('ranks',boards.map(j=>j[1]),ranking)+a.map((v,i)=>row('<strong class="medal">'+(i+1)+'</strong>'+face(v.pal),v.name+(v.no===m.no?' • 我':''),'Lv.'+v.lv+'　'+F.weapons[v.weapon].name,'<b>'+v[k]+' '+unit+'</b>',v.no===m.no?'self':'')).join('')+
  footnote('同分依入團順序。每週共鬥參戰者可得 300 金幣與 3～5 券。其他榜單記錄長期成績。')+btn('sync:rank','更新排行','plain wide'));break
 }
 case 'boss':{
  const hp=bossHealth();popup('boss','每週共鬥','<div class="raidArt">'+portrait(w.boss)+'<span>'+F.bestiary[w.boss][0]+'　'+hp+'%</span></div>'+bar(hp)+line('今日最高 '+d.top,'本週貢獻 '+m.weekly)+
  btn('raid','挑戰首領　'+(3-d.raid)+'/3','raised wide','',d.raid>=3)+footnote('每天採計最高傷害。週一 04:00 結算，擊倒後可以繼續挑戰排名。')+
  O.milestones.map((n,i)=>row(sprite(5),n?'剩餘血量 '+n+'%':'擊倒首領',resource(i+1,100*(i+1)),mini('chest:'+i,m.claim.includes(i)?'已領':'領取',m.claim.includes(i)||hp>n))).join('')+
  '<div class="duo">'+btn('ranks:2','共鬥排行','plain')+btn('sync:boss','更新血量','plain')+'</div>');break
 }
 case 'arena':{
  const foes=all.filter(v=>v.no!==m.no);
  popup('arena','好友競技場',line('積分 '+m.score,'今日剩餘 '+(3-d.duel)+' 次')+
  (m.defense?row(arm(m.defense.weapon),'防守隊伍 • '+F.weapons[m.defense.weapon].name,petName(m.defense.pal)+'　戰力 '+O.power(m.defense),mini('defend','更新')):btn('defend','用目前隊伍設定防守','plain wide'))+
  footnote('挑戰朋友的防守快照，對方不用同時在線。勝利 +15，落敗 −8，防守方反向計分。')+
  (foes.length?foes.map(v=>row(face(v.defense.pal),v.name+'　'+v.score+' 分','防守戰力 '+O.power(v.defense),mini('duel:'+v.no,'切磋',d.duel>=3))).join(''):empty(net?'等朋友加入後就能切磋':'連線版可與好友切磋',7))+
  '<div class="duo">'+btn('sync:arena','更新對手','plain')+btn('logs','戰鬥回放','plain')+'</div>'+resetInfo());break
 }
 case 'logs':popup('logs','最近戰鬥',m.logs.map((z,i)=>row(z.raid?portrait(z.b.boss):face(z.b.pal),z.left+' 對 '+z.title,z.raid?'傷害 '+z.total:(z.win?z.left:z.title)+' 勝利',mini('replay:'+i,'回放'))).join('')||empty('還沒有戰鬥紀錄',7));break;
 case 'gm':gmPanel();break
 }
}

function gmPanel(){
 if(!state.gm)return;const a=state.admin;
 let h=tabs('gmTab',['團員','補給','試驗','紀錄'],gmSection);
 const names=['全體團員',...a.users.map(v=>v.name)];
 if(gmSection===0){
  h+=line('團員 '+a.users.length+' / 10 人',net?'私人郵局':'單機模式');
  if(net){
   h+=btn('invite','產生一次性邀請碼','raised wide','',a.users.length>=10||a.invites.length>=10)+footnote(portable?'邀請碼限一人使用，24 小時內有效。':'先授予朋友私人網站的瀏覽權限，再提供一次性邀請碼。24 小時內有效。')+
   a.invites.map((v,i)=>row('','<code>'+v.code+'</code>','到期 '+timeOf(v.until),mini('revoke:'+i,'撤回'))).join('')
  }else h+=footnote('單機模式供你試玩。好友邀請請開連線版。');
  h+=a.users.map(v=>row('',v.name+(v.no===1?'　GM':''),v.banned?'已停權':v.backup?'已有備份':'團員',
    '<div class="gmOps">'+mini('backup:'+v.no,'備份')+(v.backup?mini('restore:'+v.no,'還原'):'')+(v.no===1?'':mini('ban:'+v.no,v.banned?'解除':'停權'))+'</div>')).join('')+
   footnote('還原冒險備份會覆蓋角色、裝備與關卡，保留當前貨幣、素材、星級、任務和抽獎紀錄。');
 }else if(gmSection===1){
  h+='<label>收件人<select id="recipient">'+names.map((name,i)=>'<option value="'+i+'" '+(i===chosenUser?'selected':'')+'>'+name+'</option>').join('')+'</select></label><div class="duo">'+[1,5,10].map(v=>mini('gift:'+v,v+' 券')).join('')+'</div>'+footnote('每張抽獎券搭配 100 金幣，送至信箱。')+
  '<label>金幣倍率</label>'+tabs('boost',[1,1.5,2].map(n=>n+' 倍'),[1,1.5,2].indexOf(state.boost))+
  '<label>怪物強度</label>'+tabs('threat',['80%','100%','120%'],[.8,1,1.2].indexOf(state.threat))+
  footnote('設定套用於下一次同步後出發的冒險。')+'<label>信箱公告'+input('notice',state.notice,50)+'</label>'+btn('notice','更新公告','plain wide')
 }else if(gmSection===2){
  h+=tip(4,'GM 獨立試驗','全武器、全關卡和升級素材。離開時自動還原正式資料，試驗不列入排行與任務。')+
   '<label>起始郵路<select id="labRoute">'+F.routes.map((s,i)=>'<option value="'+i+'" '+(gmStage===i?'selected':'')+'>'+numberOf(i)+'　'+s.name+'</option>').join('')+'</select></label>'+
   tabs('gmMode',['一般','無敵','一擊必殺'],gmMode)+btn('test','進入試驗場','raised wide')
 }else h+=a.history.map(v=>row('',v.desc,timeOf(v.at))).join('')||empty('尚無管理操作',1);
 popup('gm','GM 管理室',h)
}
function startLab(){
 if(!state.gm||lab||queue.length)return;
 gmStage=+$('#labRoute').value;lab=p;p=O.copy(p);Object.assign(p,{run:null,last:null,open:12,route:gmStage,gmSafe:gmMode>0,gmKill:gmMode===2,ore:999,berry:999,piece:999,balance:999999});
 p.arsenal=p.arsenal.map(s=>Math.max(1,s));shut();home();stage.cheer();say('進入試驗場，左上角可返回')
}
function administer(cmd,extra={}){
 if(!state.gm)return;
 runPost('gm',{cmd,...extra},res=>{gmPanel();setStatus(res.code?'邀請碼已建立':'已完成　'+state.admin.history[0].desc);burst(point,9)})
}
function replay(z,existing=false){
 let i=0;const right=z.raid?portrait(z.b.boss):face(z.b.pal),left=face(z.a.pal);
 popup('replay',existing?'戰鬥回放':z.raid?'每週共鬥':'好友切磋','<div class="skirmish"><div>'+left+'<b>'+z.left+'</b>'+bar(z.a.hp,z.a.hp)+'</div><em>VS</em><div>'+right+'<b>'+z.title+'</b>'+bar(z.b.hp,z.b.hp)+'</div></div><div id="plays"></div><div id="outcome"></div>'+btn('skipReplay','直接看結果','plain wide'));
 const box=$('#plays'),out=$('#outcome'),sides=Array.from(document.querySelectorAll('.skirmish>div'));
 function step(all){
  if(!out.isConnected||page!=='replay')return;
  do{
   const v=z.steps[i++],j=v.who;
   sides.forEach((s,k)=>{s.querySelector('.progress i').style.setProperty('--n',v.hp[k]/(k?z.b.hp:z.a.hp)*100+'%')});
   box.innerHTML+=line((j?z.title:z.left)+(v.burst?' 施放絕招':' 攻擊'),'−'+v.dmg);box.scrollTop=box.scrollHeight;
   if(!all){
    motion(sides[j].querySelector('canvas'),[{transform:'translateX(0)'},{transform:'translateX('+(j?-16:16)+'px) scale(1.08)'},{transform:'translateX(0)'}],300);
    motion(sides[1-j],[{translate:'0'},{translate:'5px',filter:'brightness(1.5)'},{translate:'-4px'},{translate:'0'}],230);sfx('hurt')
   }
  }while(all&&i<z.steps.length);
  if(i<z.steps.length){timer=setTimeout(()=>step(false),360);return}
  $('[data-act="skipReplay"]').remove();out.innerHTML='<h3>'+(z.raid?'造成 '+z.total+' 傷害，本日貢獻 +'+z.add:(z.win?z.left:z.title)+' 勝利')+'</h3>'+btn(existing?'logs':z.raid?'boss':'arena',existing?'其他回放':z.raid?'查看共鬥獎勵':'返回競技場','raised wide');
  burst(null,13);sfx('win')
 }
 step(reduce);const skip=$('[data-act="skipReplay"]');if(skip)skip.onclick=()=>{clearTimeout(timer);step(true)}
}
function motion(el,frames,ms,delay=0,curve='ease-out'){
 if(!reduce&&el?.animate)return el.animate(frames,{duration:ms,delay,easing:curve,fill:'none'})
}
const center=el=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}};
function sparkle(x,y,html,cls=''){const e=document.createElement('i');e.className='sparkfx '+cls;e.style.left=x+'px';e.style.top=y+'px';e.innerHTML=html;(modal.open?modal:document.body).append(e);return e}
function burst(pos,count=6){
 if(reduce)return;
 const {x,y}=pos||{x:innerWidth/2,y:innerHeight/2};
 for(let i=0;i<count;i++){
  const a=2*Math.PI*(i+.22)/count,len=(22+Math.random()*25)*(count>10?2:1);
  let e=sparkle(x,y,'',i%2?'star':'orb'),tx=Math.cos(a)*len,ty=Math.sin(a)*len;
  motion(e,[{translate:'0px 0px',opacity:0,scale:'.45'},{offset:.22,opacity:1,scale:'1.18'},{translate:tx+'px '+ty+'px',opacity:0,rotate:'105deg',scale:'.3'}],410+i*9);
  setTimeout(()=>e.remove(),410+i*9)
 }
}
function fly(res){
 const start=point||{x:innerWidth*.5,y:innerHeight*.55};
 sfx('win');burst(start,14);
 const stamp=$('.pmini:disabled,.welcome .item');
 if(stamp)motion(stamp,[{scale:'1.35',rotate:'-8deg'},{scale:'.91'},{scale:'1'}],250);
 if(!reduce)for(let i=0;i<8;i++){
  const coin=i%2===1,to=coin?$('#coin'):$('[data-act="shop"].counter');if(!to)continue;
  const target=center(to),dx=target.x-start.x,dy=target.y-start.y;
  const e=sparkle(start.x,start.y,coin?sprite(0):symbol('seal'),'flying');
  motion(e,[{transform:'scale(0)',opacity:0},{offset:.26,transform:'translate('+((i-4)*15)+'px,-40px) rotate(-20deg) scale(1.2)',opacity:1},{offset:.84,opacity:1},{transform:'translate('+dx+'px,'+dy+'px) rotate(30deg) scale(.65)',opacity:0}],680,i*45,'cubic-bezier(.32,.08,.7,.99)');
  setTimeout(()=>{e.remove();motion(to,[{scale:'1'},{scale:'1.23'},{scale:'1'}],240)},680+i*45)
 }
 setStatus('已入袋　'+resource(res.ticket,res.balance));stage.cheer()
}
function reveal(cards){
 popup('reveal','拆開郵包','<div class="revealStage"><div class="chestSpin">'+sprite(5)+'</div><div class="cardsPull '+(cards.length===1?'one':'')+'">'+cards.map(({id,grade,dup,star},i)=>'<div style="--wait:'+(400+65*i)+'ms" class="prize g'+grade+'">'+art(id)+'<small>'+O.names[grade]+'</small><b>'+O.title(id)+'</b><small>'+(dup?'重複':'新獲得')+' ★'+star+'</small></div>').join('')+'</div></div>'+btn('shop','回到寶箱　剩 '+p.ticket+' 券','raised wide'));
 const shell=$('.revealStage');setTimeout(()=>{if(shell?.isConnected){sfx('win');burst(center(shell),18)}},reduce?0:390)
}
function press(ev){
 const el=ev.target.closest('button[data-act]');if(!el||el.disabled||busy||sliding)return;
 point=ev.type==='pointerdown'?{x:ev.clientX,y:ev.clientY}:center(el);
 motion(el,[{scale:'1'},{offset:.29,scale:'.9'},{offset:.68,scale:'1.065'},{scale:'1'}],255);
 motion(el.querySelector('canvas,svg,.item,.photo'),[{rotate:'0deg'},{rotate:'-11deg',scale:'1.17'},{rotate:'6deg'},{rotate:'0deg'}],295);
 burst(point)
}
document.addEventListener('pointerdown',press);
function extra(cmd,x,n){
 if(cmd==='boot'){boot();return true}
 if(cmd==='join'){auth='';boot({kind:'join',code:$('#code').value,name:$('#nick').value});return true}
 if(cmd==='login'){auth=$('#key').value.trim();boot();return true}
 if(!ready||busy)return true;
 switch(cmd){
 case 'look':lookPanel();break;
 case 'me':case 'mail':case 'tasks':case 'shop':case 'rank':case 'event':case 'arena':case 'logs':case 'boss':case 'collection':case 'gm':
  if(!lab&&(queue.length||O.dayAt(Date.now())!==state.me.day.day))runPost('init',{},()=>menu(cmd));else menu(cmd);break;
 case 'pat':if(!reduce)stage.cheer();sfx('win');burst(point,14);break;
 case 'sync':case 'refresh':runPost('init',{},()=>{menu(x||'me');setStatus('進度已更新')});break;
 case 'rename':runPost('rename',{name:$('#nickname').value},()=>{menu('me');setStatus('暱稱已更新')});break;
 case 'diff':chosenDiff=n;routePanel();break;
 case 'pool':pool=n;menu(page);break;
 case 'ranks':ranking=n;menu('rank');break;
 case 'claim':case 'task':case 'prize':case 'chest':{
  const dest=page;runPost({claim:'mail',task:'task',prize:'event',chest:'chest'}[cmd],{index:n,mid:state.me.mail[n]?.id},r=>{menu(dest);fly(r)});break
 }
 case 'draw':runPost('draw',{index:pool,count:n},r=>reveal(r.cards));break;
 case 'raid':case 'duel':runPost(cmd,{to:n},r=>replay(r));break;
 case 'replay':replay(state.me.logs[n],true);break;
 case 'defend':runPost('defense',{},()=>{menu('arena');setStatus('已更新防守隊伍')});break;
 case 'gmTab':gmSection=n;gmPanel();break;
 case 'gmMode':gmStage=+$('#labRoute').value;gmMode=n;gmPanel();break;
 case 'test':startLab();break;
 case 'leaveLab':if(lab){p=lab;lab=null;shut();home();say('已返回正式郵局')}break;
 case 'invite':administer(cmd);break;
 case 'revoke':administer(cmd,{code:state.admin.invites[n].code});break;
 case 'boost':case 'threat':administer(cmd,{value:(cmd==='boost'?[1,1.5,2]:[.8,1,1.2])[n]});break;
 case 'notice':administer(cmd,{text:$('#notice').value});break;
 case 'gift':chosenUser=+$('#recipient').value;promptGM('mail',chosenUser,n);break;
 case 'backup':case 'restore':case 'ban':promptGM(cmd,n);break;
 case 'gmAccept':if(confirming){const act=confirming;confirming=null;administer(act.cmd,{to:act.to,value:act.value})}break;
 default:return false
 }
 return true
}
let confirming;
function promptGM(cmd,to,value){
 confirming={cmd,to,value};const name=state.admin.users.find(v=>v.no===to)?.name||'全體團員';
 popup('confirmGM','確認管理操作','<p>'+name+'　'+({mail:'寄送 '+value+' 券和 '+(100*value)+' 金幣',backup:'建立新備份並取代舊備份',restore:'還原冒險進度，覆蓋目前角色與關卡',ban:'切換停權狀態'}[cmd])+'</p><div class="duo">'+btn('gm','取消','plain')+btn('gmAccept','確認執行','raised')+'</div>')
}


function paper(r,title,body,pic,loot=''){
 if(!r.paper)r.paper=[];
 r.paper.push({day:r.day,title,body,pic,loot});
 if(r.paper.length>6)r.paper.shift()
}
function writeDay(r){
 const s=scene(r);
 if(!r.paper?.length&&r.day===1)paper(r,name(r)+'的委託',F.routes[r.route].desc,3,weapon(r).name+' × '+(F.styleOf(r)?.name||'')+' ‧ '+petName(r.pal)+(r.aid>=0?' × '+petName(r.aid):''));
 paper(r,F.luck[r.grade]+' ‧ '+s.title,s.line,s.pic,r.daily?r.daily+'　經驗 +'+r.dayXP:'選擇你的行動');
 r.paper.at(-1).grade=r.grade;if(r.enemy&&r.enemy.hp>0)encounter(r);if(r.grade===3){say('災難！'+r.daily);sfx('hurt')}if(r.grade===1)sfx('win')
}
function encounter(r){
 if(r.paper?.at(-1)?.enemy)return;
 const [nm,d]=F.bestiary[r.enemy.id];paper(r,(r.enemy.boss?'首領出現！':'攔路的')+nm,d+(r.seal?' 暫時封印'+F.skills[r.seal[0]][0]+'。':r.enemy.wind?' 風盾抵擋前五擊。':''),9);
 r.paper.at(-1).enemy=true
}
function road(r){
 const slots=[],from=Math.max(1,Math.min(r.day,r.bossDay-4));
 for(let i=from;i<=r.bossDay;i++){
  const kind=F.dayType(r,i);
  slots.push('<i class="'+kind+' '+(i<r.day?'past':i===r.day?'now':'')+'" aria-label="第 '+i+' 天 '+types[kind]+'">'+(i<r.day?ico('check'):kind==='boss'?sprite(1):kind==='fight'?sprite(9):'?')+'</i>')
 }
 return '<div class="road">'+slots.join('')+'</div>'
}
function stats(r){
 const xp=F.need(r.level);
 return '<div id="stats"><div class="level"><span>Lv.'+r.level+'</span><i><b style="width:'+100*r.xp/xp+'%"></b></i></div>'+
 '<div class="life"><b style="width:'+r.hp*100/r.max+'%"></b><span>'+r.hp+' / '+r.max+'</span></div>'+
 '<strong>'+sprite(9)+r.atk+'</strong><strong>'+sprite(7)+r.def+'</strong><strong>'+sprite(0)+r.gold+'</strong></div>'
}
function logView(r){
 return '<div class="log" aria-live="polite">'+(r.paper||[]).slice(-5).map((v,i,list)=>{
  const heading=!demo&&(!i||list[i-1].day!==v.day);
  return (heading?'<div class="date">第 '+v.day+' 天</div>':'')+
   '<div class="note grade'+(v.grade||0)+'">'+sprite(v.pic)+'<div><b>'+v.title+'</b><span>'+v.body+'</span>'+(v.loot?'<strong>'+v.loot+'</strong>':'')+'</div></div>'
 }).join('')+'</div>'
}
function controls(r){
 const battle=r.mode==='fight',food=r.nut&&!r.final&&r.hp<r.max;
 return '<div class="controls">'+tile('eat',6,r.nut?'補 '+F.healing(r,35):'已用完','','吃烤栗子',!food)+
 (battle?btn('fight',r.enemy.boss?'挑戰首領':'迎戰','raised go danger'):btn('next','下一天','raised go green'))+tile('stats',2,'背包')+'</div>'
}
function choices(r){
 const isSkill=r.mode==='skill',s=scene(r);
 pick.hidden=false;
 let cards='',text='',heading='';
 if(isSkill){
  heading=r.source==='god'?'神運降臨！':r.source==='level'?'升到 Lv.'+r.level:r.source==='victory'?'戰勝獎勵':'神祕卷軸';
  text=(r.final?'這項技能會帶到下一趟。':'選一項技能，本趟旅程都有效。')+(r.pending.length?' 還可再選 '+r.pending.length+' 次。':'');
  if(r.source==='god')text=s.title+'　'+s.line;
  else if(r.source==='victory')text=r.reward+'。'+(r.final?'選一招帶到下趟。':'選一招加入本局。');
  if(r.source==='victory'&&F.divine(r.cards[0]))text='打贏首領！可以把基本絕招升為流派神技，或選其他卡。';
  cards=r.cards.map((id,i)=>{
   const [nm,,pic,cat]=F.skills[id],n=!r.final?r.skills[id]:0;
   return btn('choose:'+i,'<i>'+(F.petCard.includes(id)?face(F.petCard.indexOf(id)):F.styleMeta(id)?crest(F.styleOf(r)):id<12||id>=33?sprite(pic):arm(r.weapon))+'</i><div><b>'+nm+(n?(F.styleMeta(id)?' Lv.'+(n+1):' ＋'+n):'')+'</b><small>'+cat+'</small><p>'+F.skillText(r.final?{route:0}:r,id)+'</p></div>','card '+(F.divine(id)?'godcard':F.styleMeta(id)?'branch':id>=12?'rare':''),nm)
  }).join('')
 }else{
  heading=s.title;text=s.line;
  cards=s.opts.map(([nm,,,,pic],i)=>btn('choose:'+i,'<i>'+sprite(pic)+'</i><div><b>'+nm+'</b><p>'+F.optText(r,s.opts[i])+'</p></div>','card',nm,!F.permitted(r,s.opts[i]))).join('')
 }
 pick.classList.toggle('fortune',isSkill&&r.source==='god');pick.innerHTML='<div class="selection"><div class="medallion">'+(isSkill?r.source==='god'?arm(r.weapon):face(r.pal):sprite(s.pic))+'</div><h2>'+heading+'</h2><p>'+text+'</p><div class="list">'+cards+'</div><div class="row">'+(isSkill&&r.source!=='god'?btn('reroll','換一組 ‧ 剩 '+r.rerolls+' 次','blue','',!r.rerolls):'')+btn('stats',sprite(2)+'背包','blue')+circle('pause','pause','暫停')+'</div></div>';
 PostArt.portraits(pick)
}
function drawScreen(moving=false){
 b=null;slow=0;pick.hidden=true;pick.innerHTML='';restTime=0;stage.clear();
 if(!p.run||screen!=='play'){
  home();if(p.last){screen='result';result()}return
 }
 const r=p.run,ask=['skill','event'].includes(r.mode),bt=r.mode==='fight';
 hud.inert=ask;ui.inert=ask;
 if(!r.paper?.length)writeDay(r);
 if(bt)encounter(r);
 if(moving)walk=610;
 game.className='play'+(bt?' fight':'');
 hud.innerHTML='<div class="top">'+circle('pause','pause','暫停')+'<div class="route-label"><span>'+(demo?F.styleOf(r).name+' ‧ 試招':name(r))+'</span>'+(demo?'紅傘菇王':day(r))+'</div>'+btn('speed',p.speed+'×','round','切換戰鬥速度')+'</div>'+
 '<div id="path">'+road(r)+'</div><div id="notice"></div><div id="hits"></div><div id="turnDamage"></div><div class="options">'+(demo?btn('exit','結束試招','chip'):btn('auto',auto?'前進中':'自動前進','chip '+(auto?'on':''),'切換自動前進'))+'</div>';
 ui.innerHTML=stats(r)+logView(r)+controls(r);
 $('.log').scrollTop=$('.log').scrollHeight;
 if(ask)choices(r);
 else if(bt&&r.engaged)startBattle()
}
function next(){
 const r=p.run;if(!r||r.mode!=='rest')return;
 F.next(p);r.engaged=false;writeDay(r);save();drawScreen(true)
}
function choose(i){
 const r=p.run,skill=r.mode==='skill',card=r.cards[i],wait=skill?r.source:'';
 if(!F.choose(p,i))return;
 if(skill){
  paper(r,(wait==='level'?'升級':'研習')+' ‧ '+F.skills[card][0],F.skillText(r,card),F.skills[card][2]);
 }else{
  const v=r.paper.at(-1);
  v.title+=' ‧ '+scene(r).opts[i][0];v.loot=r.daily+'　經驗 +'+r.dayXP
 }
 save();sfx('win');drawScreen();stage.cheer()
}
function begin(route,len){
 if(!lab&&queue.length){busy=true;drain().then(ok=>{busy=false;if(ok)begin(route,len)});return}
 if(!F.accessible(p,route)||p.run)return;auto=false;screen='play';p.last=null;
 F.start(p,route,len,Math.floor(Math.random()*4294967295));writeDay(p.run);save();shut();drawScreen(true)
}
let scores=null,turnDamage=0,turnDamageRound=0;
function showTurnDamage(pop){
 const el=$('#turnDamage');if(!el)return;
 el.innerHTML='<span>本回合傷害</span><b>'+turnDamage+'</b>';
 el.classList.toggle('on',turnDamage>0);
 if(pop&&!reduce)el.animate?.([{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'})
}
function practice(){
 if(demo||!lineup?.trial)return;
 const q=lineup,f=F.current(q);
 const trial=F.practice(f.id,q.pal,q.aid,q.mode);
 if(!trial)return;
 shut();demo=p;p=trial;p.mute=demo.mute;p.speed=q.speed||demo.speed;
 const r=p.run;
 scores={style:r.style,damage:0,heal:0,guard:0,retaliate:0,biggest:0,divine:0,echoes:0,blades:0,chains:0,streams:0};
 paper(r,'試招 ‧ '+f.name+' ‧ '+methods[q.mode],q.mode===3?'流星斬有五成機會追加傷害，溪水刃每次回復 3 點。':f.core,9,'打 3 回合，集滿魔力自動施放「'+F.burstName(r)+'」。');
 r.paper[0].enemy=true;screen='play';drawScreen()
}
function exit(){if(!demo)return;lineup.speed=p.speed;p=demo;demo=null;shut();home()}
function record(a){
 scores.damage+=a.player?a.damage:a.reflect;
 scores.heal+=a.heal;scores.guard+=a.blocked;scores.retaliate+=a.reflect;
 scores.divine+=a.godDamage||0;scores.echoes+=a.echoes||0;
 if(a.player&&lineup.mode===3){
  scores.chains+=Number(!!a.primaryProc)+(a.extraProcs||0);
  scores.streams+=1+(a.procRolls||0)
 }
 if(a.player){
  for(const h of a.hits)scores.biggest=Math.max(h.value,scores.biggest);
  if(a.godName&&scores.style===0)scores.blades+=a.hits.slice(a.godIndex,a.godEnd).filter(h=>h.blade&&!h.echo).length
 }
}
function summary(){
 const r=p.run,f=F.styleOf(r),s=scores,prev=lineup.vs,other=F.styles[f.id^1];
 const bar=(title,n,max,col)=>'<div class="duel"><b>'+title+'</b><div><i style="background:'+col+';width:'+Math.round(100*n/Math.max(1,max))+'%"></i></div><strong>'+n+'</strong></div>';
 s.count=combo;
 const best=Math.max(s.damage,prev?.damage||0);
 const before=prev?F.styles[prev.style]:null;
 popup('demo',f.name+' ‧ 試招完成',roles(r,-1,'none',true)+
 '<div class="report"><div><small>總傷害</small><b>'+s.damage+'</b></div><div><small>最高單擊</small><b>'+s.biggest+'</b></div><div><small>攻擊段數</small><b>'+combo+'</b></div></div>'+
 (prev?'<h3 class="duelTitle">相同配隊 ‧ 總傷害比較</h3>'+bar(f.name,s.damage,best,f.tint)+bar(before.name,prev.damage,best,before.tint)+
 '<div class="compareGrid"><span></span><b>'+f.name+'</b><b>'+before.name+'</b>'+['單擊最高','攻擊段數','減傷','回復','反彈'].map((label,i)=>{const key=['biggest','count','guard','heal','retaliate'][i];return '<span>'+label+'</span><b>'+s[key]+'</b><b>'+prev[key]+'</b>'}).join('')+'</div>':'')+
 line('普攻 '+r.attacks+' 次',F.burstName(r)+' × '+r.casts)+
 (s.divine?line((s.blades?s.blades+' 道劍氣':f.ultimate)+' 傷害',s.divine+' 點'):'')+
 (f.id===0?line('額外普攻 '+s.echoes+' 次','劍勢 +'+(r.enemy.edge||0)*5+'%'):'')+
 (lineup.mode===3?line('流星斬觸發 '+s.chains+' 次','溪水刃觸發 '+s.streams+' 次'):'')+
 (prev?'':line('吸收與減傷 '+s.guard+' 點','回復 '+s.heal+' 點'))+
 (!prev&&s.retaliate?line('反彈傷害',s.retaliate+' 點'):'')+
 '<p class="ambient">固定配隊與開局，最多 3 回合。總傷害含反彈與溢傷，試招不影響進度。</p>'+
 btn('compare','換'+other.name+'比一場','raised wide')+
 '<div class="duo">'+btn('resample','換搭配','plain')+btn('retry','再試一次','plain')+btn('exit','回郵局','plain')+'</div>',false)
}
function startBattle(){
 const r=p.run;if(b||r?.mode!=='fight')return;
 walk=0;combo=0;r.engaged=true;save();
 $('#path').innerHTML='<div id="round"></div>';
 if(!demo)$('.options').innerHTML=btn('skip','略過','chip');
 $('.controls').outerHTML='<div class="controls war">'+(demo?'':tile('eat',6,r.nut?'補 '+F.healing(r,35):'用完','','吃烤栗子',!r.nut||r.hp===r.max))+
  '<div class="spell">'+arm(r.weapon)+'<div class="meter"><div class="spellHead"><b>'+F.burstName(r)+'</b><span id="mpLabel"></span></div>'+
  '<div id="mana" role="meter" aria-label="魔力" aria-valuemin="0" aria-valuemax="3"><i></i><i></i><i></i></div>'+
  '<div id="castLabel"></div></div>'+(r.aid>=0?face(r.aid):'')+'</div></div>';
 PostArt.portraits($('.spell'));
 $('.log').insertAdjacentHTML('beforeend','<div class="ticker"></div>');
 $('.log').scrollTop=$('.log').scrollHeight;turn(true)
}
function turn(first){
 const r=p.run,e=r.enemy;
 b={r,player:e.playerTurn,t:0,at:(e.playerTurn?435:550)+(first?260:0),round:e.round,hp:e.hp,power:e.playerTurn&&r.mana>=F.manaMax-1,a:null,cues:[],cursor:0,last:Infinity};
 if(e.playerTurn&&turnDamageRound!==e.round){turnDamage=0;turnDamageRound=e.round;showTurnDamage(false)}
 $('#round').textContent=(e.boss?'首領戰':'交戰')+(e.phase>1?' 第'+e.phase+'階段':'')+'　回合 '+e.round+(demo?' / 3':'');
 battleControls()
}
function battleControls(){
 const r=b.r,casting=!!b.a?.burst,banked=r.mana===F.manaMax;
 const meter=$('#mana'),n=casting?F.manaMax:r.mana;
 meter.setAttribute('aria-valuenow',n);
 Array.from(meter.children).forEach((el,i)=>el.classList.toggle('on',i<n));
 $('.spell').classList.toggle('casting',casting);
 $('#mpLabel').textContent='魔力 '+n+' / '+F.manaMax;
 const pet=r.aid>=0?petName(r.aid)+'支援':'';
 $('#castLabel').textContent=casting?'絕招發動'+(pet?' ‧ '+pet:''):banked?'魔力已滿 ‧ 下次攻擊自動施放':F.styleMeter(r)||'普攻集魔力 ‧ 滿格自動施放';
 const eat=$('[data-act="eat"]');
 if(eat)eat.disabled=!!b.outcome||!r.nut||r.hp>=r.max;
 $('#notice').textContent=casting?F.burstName(r)+'！':b.outcome?b.outcome==='win'?'勝利！':b.outcome==='end'?'試招結束':'再接再厲':b.a?.chill?'攻擊減弱':b.a?.shield?'護盾吸收':''
}
function updateStats(){
 const r=p.run||p.last;
 $('#stats').outerHTML=stats(r);
 if(b)battleControls()
}
function logImpact(actor,value,cls){
 const row=document.createElement('div');row.className='record '+cls;
 const label=document.createElement('b'),score=document.createElement('span');
 label.textContent=actor;score.textContent=value;row.append(label,score);
 const feed=$('.ticker');feed.append(row);
 while(feed.children.length>6)feed.firstElementChild.remove();
 const log=$('.log');log.scrollTop=log.scrollHeight
}
function resolveTurn(){
 const r=b.r,a=b.a=F.hit(p);
 if(!a)return;
 if(r.enemy.phase>1&&r.enemy.hp===Math.ceil(r.enemy.max*.55))say('進入第 '+r.enemy.phase+' 階段！');
 b.outcome=a.outcome;if(demo)record(a);
 if(a.player){
  choreography(a)
 }else{
  b.last=b.at;
  stage.hit(a.blocked?'barrier':'foe',a.damage,0,a.heavy||!!a.blocked,a.chill?'減傷':a.shield?'護盾':a.heavy?'重擊':'');
  if(a.reflect){stage.hit('cross',a.reflect,1,false,'反擊');turnDamage+=a.reflect;showTurnDamage(true)}
  sfx(a.blocked?'barrier':a.heavy?'smash':'hurt');b.hp=r.enemy.hp
 }
 if(!demo&&a.outcome==='win')paper(r,'擊敗'+F.bestiary[r.enemy.id][0],r.reward,5,'經驗 +'+(r.enemy.boss?65:45));
 if(!a.player){
  logImpact(F.bestiary[r.enemy.id][0]+(a.heavy?' ‧ 重擊':' ‧ 反擊'),(a.blocked?'擋下 '+a.blocked+'　':'')+'−'+a.damage,'theirs');
  if(a.reflect)logImpact('騎士 ‧ 反彈','−'+a.reflect+(a.heal?'　回復 +'+a.heal:''),'mine');
  if(a.heal)stage.hit('heal',a.heal,0,false,'');
  if(a.heavy&&p.speed===1&&!reduce)slow=54
 }
 if(a.outcome){
  for(const el of game.querySelectorAll('button'))el.disabled=true
 }
 updateStats();save()
}
// Rules and multipliers run for every hit. Batch only the floating damage numbers.
function choreography(a){
 const input=a.hits,out=[];
 const emit=(arr,style)=>{
  const h=arr[0],n=arr.length,last=arr[n-1];
  out.push({...h,value:arr.reduce((total,k)=>total+k.value,0),hp:last.hp,count:n,...style})
 };
 let i=0;
 while(i<input.length){
  const start=i,h=input[i];
  if(i===a.godIndex){
   const blades=b.r.style===0;
   const sequence=input.slice(i,a.godEnd);
   const cuts=[];
   if(blades){
    let count=0;
    for(let p=0;p<sequence.length;p++)if(sequence[p].blade&&!sequence[p].echo&&count++%3===0)cuts.push(p)
   }else{
    const stride=Math.ceil(sequence.length/7);
    for(let p=0;p<sequence.length;p+=stride)cuts.push(p)
   }
   cuts.forEach((at,n)=>{
    const sub=sequence.slice(at,cuts[n+1]);
    const props={divine:true,open:!n,close:n===cuts.length-1,label:!n?a.godName:'',wave:blades?3*(n+1):0};
    if(blades)props.kind='atomic';
    if(b.r.style===1)props.kind='thunder';
    emit(sub,props)
   });
   i=a.godEnd;continue
  }
  i++;
  const limit=h.source>=0?5:input.length>12?2:1;
  while(i<input.length&&i!==a.godIndex&&i-start<limit&&input[i].kind===h.kind&&input[i].source===h.source&&!input[i].label)i++;
  emit(input.slice(start,i),{})
 }
 a.hits=out;
 let when=b.at;
 b.cues=out.map((h,i)=>{
  if(i)when+=h.open?(h.kind==='thunder'?570:372):h.divine?(h.wave?112:153):i===1&&a.burst?290:input.length>9?121:160;
  return when
 });
 b.last=b.cues.at(-1);
 b.apex=b.cues[out.findIndex(x=>x.open)]??b.at;
 b.finish=b.cues[out.findIndex(x=>x.close)]??b.at
}
function impact(){
 const i=b.cursor++,v=b.a.hits[i],a=b.a,last=i===b.cues.length-1;
 const big=v.divine?v.open||v.close:!i&&(a.burst||a.crit)||last&&v.hp===0||!a.godName&&['storm','nova','meteor','dragon','wind','wave','flare'].includes(v.kind);
 const title=(v.label||(!a.godName&&a.burst&&i===1?F.burstName(b.r):'')||
  (v.critical||(!i&&a.crit)?'暴擊':v.kind==='storm'?'雷擊':v.kind==='volt'?'落雷':v.kind==='aqua'?'水彈':v.kind==='fire'&&i===1?'火羽':''));
 const names={bash:'盾擊',crash:'重錘',arrow:'射擊',stab:'穿刺',bullet:'開火',burn:'灼燒',slash:'揮劍',dash:'突進',cross:'追擊',fire:'火球',star:'星彈',ice:'冰晶',leaf:'藤球',blade:'劍氣',flash:'一閃',briar:'荊棘',quake:'震波',volley:'短箭',spirit:'獸箭',pierce:'處決',shell:'尾彈',dragon:'破甲'};
 stage.hit(v.kind,v.value,i,big,v.divine&&!v.open?'':title);
 if(!reduce&&big&&p.speed===1)slow=v.kind==='thunder'?115:48;
 const who=v.source>=0?petName(v.source)+(v.source===b.r.aid?'支援':''):'騎士';
 const action=title||names[v.kind]||'追擊';
 if(v.wave)$('#notice').textContent='原子劍氣斬　'+v.wave+' / 33';
 if(!v.divine||v.close){
  const score=v.close?a.godDamage:v.value;
  logImpact(who+' ‧ '+(v.close?a.godName+(v.wave?' ×33':''):action+(v.count>1?' ×'+v.count:'')),'−'+score+(last&&a.heal>(a.aidHeal||0)?'　回復 +'+(a.heal-(a.aidHeal||0)):''),'mine')
 }
 b.hp=v.hp;
 if(last){
  if(a.heal)stage.hit('heal',a.heal,0,false,a.aidHeal?petName(b.r.aid):'');
  if(a.aidShield)logImpact(petName(b.r.aid)+'支援','護盾 +'+a.aidShield,'mine');
  if(a.aidHeal)logImpact(petName(b.r.aid)+'支援','回復 +'+a.aidHeal,'mine')
 }
 if(big||!v.divine||i%2===0)sfx(big?'smash':v.kind==='fire'?'fire':v.kind==='volt'||v.wave?'zip':'hit');
 combo+=v.count;$('#hits').innerHTML='<b>'+combo+'</b><span>連擊</span>';
 turnDamage+=v.value;showTurnDamage(big||!v.divine);
 if(!reduce&&(!v.divine||big))$('#hits').animate?.([{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:164})
}
function battleStep(dt){
 const old=b.t;b.t+=dt;
 if(b.a?.godName&&old<b.apex-155&&b.t>=b.apex-155)sfx('zip');
 if(b.player&&b.power&&old<b.at-214&&b.t>=b.at-214)sfx('zip');
 if(old<b.at-132&&b.t>=b.at-132)sfx('swing');
 if(!b.a&&b.t>=b.at)resolveTurn();
 if(b.a?.player)while(b.cursor<b.cues.length&&b.t>=b.cues[b.cursor])impact();
 if(b.outcome&&b.t-b.last>550&&!b.resolved){
  b.resolved=true;if(b.outcome==='win')sfx('win')
 }
 if(b.t>=b.last+(b.outcome?930:b.player?353:442)){
  if(b.outcome){
   if(demo){summary();return}
   drawScreen();stage.cheer()
  }else turn(false)
 }
}
function skip(){
 if(!b||b.outcome||demo)return;
 F.finishBattle(p);
 if(p.run?.mode==='skill')paper(p.run,'擊敗'+F.bestiary[p.run.enemy.id][0],p.run.reward,5,'經驗 +'+(p.run.enemy.boss?65:45));
 save();drawScreen()
}
let lastFrame=0;
function tick(t){
 frame=0;if(document.hidden)return;
 // Cap frame rate to keep phones cool: 60fps in battle, 30fps elsewhere.
 if(t-lastFrame<(b?16:33)){frame=requestAnimationFrame(tick);return}
 lastFrame=t;
 // Keep combat on elapsed time even when a browser throttles canvas rendering.
 const delta=Math.min(b?360:54,Math.max(0,t-(prev||t)));prev=t;
 let dt=delta*(b?p.speed:1);
 if(!page&&slow>0){const amount=Math.min(slow,dt);dt-=amount*.74;slow-=amount}
 if(!page){
  walk=Math.max(0,walk-delta);
  if(b){
   // Small steps preserve the impact order at 3x. Hidden tabs and open menus remain paused.
   let pending=dt;
   while(b&&!page&&pending>0){const step=Math.min(48,pending);battleStep(step);pending-=step}
  }
  else if(screen==='play'&&auto&&p.run?.mode==='rest'&&(restTime+=delta)>1740)next()
 }
 const home=screen!=='play',r=home?null:b?.r||p.run;
 if(!page||!delta){
  stage.draw(!page?dt:0,{home,r,b,rider:p.rider,mount:p.mount,wid:p.weapon,route:p.route,ready:r?.mode==='fight',palId:r?.pal??p.run?.pal??p.pal,aidId:r?.aid??p.run?.aid??p.aid,walk,item:r&&r.mode==='rest'?scene(r).pic:-1,icons})
 }
 frame=requestAnimationFrame(tick)
}
function handle(action){
 const [cmd,x]=action.split(':'),n=Number(x);if(extra(cmd,x,n))return;
 switch(cmd){
 case 'rider':case 'mount':
  if(!lab&&!demo){if(cmd==='rider'&&[0,1].includes(n))p.rider=n;if(cmd==='mount'&&[0,1,2].includes(n))p.mount=n;moves.push(['look',p.rider,p.mount]);save();home();lookPanel();stage.cheer()}break;
 case 'stance':lineup.styles[lineup.weapon]=n;partyPanel();break;
 case 'review':viewStyle=n;equipment();break;
 case 'method':lineup.mode=n;partyPanel();break;
 case 'compare':lineup.vs=scores;exit();lineup.styles[lineup.weapon]^=1;practice();break;
 case 'practice':setup(true);break;
 case 'custom':setup(false,n);break;
 case 'switchPart':lineup.index=n;partyPanel();break;
 case 'selectPart':assign(lineup,lineup.index,n);partyPanel();break;
 case 'empty':lineup.aid=-1;lineup.index=2;partyPanel();break;
 case 'swap':if(lineup.aid>=0){[lineup.pal,lineup.aid]=[lineup.aid,lineup.pal];partyPanel()}break;
 case 'applyParty':
  if(!lineup.trial&&p.arsenal[lineup.weapon]&&F.setPair(p,lineup.pal,lineup.aid)){
   F.setStyle(p,F.current(lineup).id);save();shut();home();stage.cheer();say('已儲存 ‧ '+F.current(p).name)
  }break;
 case 'trainFight':practice();break;
 case 'resample':exit();lineup.vs=null;lineup.index=0;partyPanel();break;
 case 'exit':exit();break;
 case 'retry':exit();practice();break;
 case 'inspectPet':petView=n;equipment();break;
 case 'pickMain':petEquip(1);break;
 case 'pickAid':petEquip(2);break;
 case 'map':chosenDiff=p.diff||0;tab=p.route;routePanel();break;
 case 'route':if(F.accessible(p,n)){tab=n;routePanel()}break;
 case 'start':p.diff=chosenDiff;begin(tab);break;
 case 'quick':begin(p.route);break;
 case 'again':if(p.last)begin(p.last.route,p.last.days);break;
 case 'new':chosenDiff=p.diff||0;p.last=null;screen='home';save();shut();drawScreen();tab=p.route;routePanel();break;
 case 'resume':screen='play';drawScreen();break;
 case 'gear':petView=p.pal;inspect=p.weapon;viewStyle=F.current(p).id;equipTab=0;equipment();break;
 case 'workshop':petView=p.pal;inspect=p.last?.drops?.[0]??p.weapon;viewStyle=F.current(p,inspect).id;p.last=null;screen='home';auto=false;save();shut();home();equipTab=0;equipment();break;
 case 'gearTab':equipTab=n;equipment();break;
 case 'inspect':inspect=n;viewStyle=F.current(p,n).id;equipment();break;
 case 'equip':if(F.equipWeapon(p,n)){F.setStyle(p,viewStyle);save();home();equipment();sfx('win')}break;
 case 'forge':case 'feed':if(F.train(p,cmd==='feed'?'berry':'ore',n)){save();home();equipment();sfx('win')}break;
 case 'albumTab':albumTab=n;album();break;
 case 'upgrade':if(F.upgrade(p,n)){save();equipment();home();sfx('win')}break;
 case 'book':albumTab=0;album();break;
 case 'guide':guide();break;
 case 'back':if(page==='demo')exit();else back();break;
 case 'stats':backpack();break;
 case 'pause':pause();break;
 case 'retire':popup('retire','提前結算？','<p>結算後帶回手上的獎勵。至少打贏一場才發額外素材。這趟旅程會結束，技能也會重置。</p><div class="duo">'+btn('back','取消','plain')+btn('finish','確定結算','warning')+'</div>');break;
 case 'finish':F.settle(p,'retire');screen='result';auto=false;save();shut();drawScreen();break;
 case 'home':screen='home';p.last=null;auto=false;save();shut();drawScreen();break;
 case 'sound':p.mute=!p.mute;save();if(page==='pause')pause();else{home();say(p.mute?'已關閉音效':'已開啟音效')}break;
 case 'speed':p.speed=p.speed%3+1;save();$('[data-act="speed"]').textContent=p.speed+'×';break;
 case 'auto':auto=!auto;restTime=0;$('.chip').classList.toggle('on',auto);$('.chip').textContent=auto?'前進中':'自動前進';say(auto?'自動前進，遇敵或要選擇時會停下':'改為手動前進');break;
 case 'choose':choose(n);break;
 case 'reroll':if(F.reroll(p)){save();choices(p.run)}break;
 case 'next':next();break;
 case 'fight':startBattle();break;
 case 'eat':{const hp=F.eat(p);if(hp){save();updateStats();if(!b)drawScreen();else $('[data-act="eat"] b').textContent='用完了';stage.hit('heal',hp,0,false,'')}break}
 case 'skip':skip();break
 }
}
let lastChoice=-999;
function tap(ev){
 const el=ev.target.closest('[data-act]');if(!el||el.disabled||!el.isConnected)return;
 if((modal.open&&!modal.contains(el))||sliding||busy)return;
 if(!ev.detail)press(ev);
 const now=performance.now();if(el.dataset.act.startsWith('choose:')||el.dataset.act==='reroll'){if(now-lastChoice<330)return;lastChoice=now}
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!audioCtx&&Context)audioCtx=new Context();
  if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{});
  sfx()
 }catch{}
 const action=el.dataset.act;
 if(!reduce&&!modal.open&&screen==='home'&&el.animate&&/^(me|mail|shop|book|collection|tasks|rank|arena|boss|event|guide)$/.test(action)){
  sliding=true;const origin=point;const e=el.querySelector('canvas,.badgeArt,.item,svg')||el;
  motion(e,[{scale:'1'},{scale:'1.2',rotate:action==='mail'?'-11deg':'7deg'},{scale:'1'}],138).finished.catch(()=>{}).then(()=>{sliding=false;point=origin;if(el.isConnected)handle(action)});return
 }
 if(!reduce&&el.animate&&/^(quick|resume|start|choose:|fight$|next$|again$|practice$|custom:|gear$|map$)/.test(action)){
  sliding=true;
  if(action==='quick'||action==='resume'){stage.cheer();motion($('#forest'),[{scale:'1'},{scale:'1.06'}],185)}
  motion(el,[{scale:'.94'},{offset:.68,scale:'1.055',filter:'brightness(1.25)'},{scale:'1'}],155).finished.catch(()=>{}).then(()=>{sliding=false;if(el.isConnected)handle(action)})
 }else handle(action)
}
document.addEventListener('click',tap);
modal.addEventListener('cancel',ev=>{ev.preventDefault();handle('back')});
modal.addEventListener('click',ev=>{if(ev.target===modal)handle('back')});
function wake(){
 if(!ready)return;if(frame)cancelAnimationFrame(frame);prev=0;
 if(!document.hidden)frame=requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',wake);window.addEventListener('pagehide',save);window.addEventListener('pageshow',wake);
async function checkLiveOps(){
 // 公告／維修／發獎勵：讀取同目錄 config.json，改那個檔案就能營運，不用重新打包。
 try{
  const res=await fetch('config.json?t='+Date.now(),{cache:'no-store'});
  if(!res.ok)return;
  const cfg=await res.json();
  if(cfg.maintenance){
   const el=document.createElement('div');
   el.style.cssText='position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#18162df2;color:#ffecad;text-align:center;padding:2rem;font-size:1.3rem;line-height:1.7';
   el.innerHTML='<div><div style="font-size:3rem">🔧</div><b>維修中</b><p></p></div>';
   el.querySelector('p').textContent=cfg.maintenanceText||'郵局維修中，稍後再來送信吧。';
   document.body.append(el);return
  }
  let granted=[];
  for(const reward of cfg.rewards||[]){
   if(!reward?.id||(p.liveOps||[]).includes(reward.id))continue;
   const ticket=reward.ticket|0,balance=reward.balance|0,stamps=reward.stamps|0;
   moves.push(['grant',String(reward.id),[ticket,balance,stamps]]);
   p.liveOps=[...(p.liveOps||[]),reward.id];p.ticket=(p.ticket||0)+ticket;p.balance+=balance;p.stamps+=stamps;
   granted.push(reward.text||('獎勵：抽獎券 +'+ticket+'、金幣 +'+balance+(stamps?'、郵戳 +'+stamps:'')))
  }
  if(granted.length)save();
  const ann=cfg.announcement;
  const seen=readLocal('acorn12-announcement');
  if(ann?.id&&seen!==ann.id){
   writeLocal('acorn12-announcement',ann.id);
   popup('notice',ann.title||'團長公告','<p class="ambient"></p>'+(granted.length?'<p class="ambient">'+granted.join('<br>')+'</p>':'')+btn('close','知道了','raised wide'));
   modal.querySelector('.ambient').textContent=ann.text||''
  }else if(granted.length)say(granted[0])
 }catch{}
}

boot().then(checkLiveOps);
})();
