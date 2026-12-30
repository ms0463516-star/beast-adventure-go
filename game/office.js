/* 橡果郵局 — shared server rules. All dates use 04:00 Asia/Taipei. */
(function(root){
'use strict';
const F=root.Forest||require('./engine.js');
const DAY=86400000,dayAt=t=>Math.floor((t+14400000)/DAY),weekAt=d=>Math.floor((d+3)/7);
const copy=x=>JSON.parse(JSON.stringify(x));
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const rand=()=>seed()/4294967296;
function check(test,message='請重新整理後再操作'){if(!test)throw new Error(message)}
const names=['普通','精良','稀有','史詩','傳說','神話'],pools=['武器','夥伴','裝備'],rates=[45,30,15,7,2.5,.5];
const milestones=[75,50,25,0],goals=[5,15,30],tasks=[['今日簽到','login',1,1,100],['走完 5 天郵路','walk',5,2,120],['打贏 2 場戰鬥','won',2,2,150],['挑戰每週首領','raid',1,1,100],['抽取一次寶箱','draw',1,1,80]];
const events=['風鈴快遞週','星光巡遊週','蜂蜜採集週','山海探勘週'];
const title=i=>i<6?F.weapons[i].name:i<12?F.pals[i-6][0]:F.equip[i-12][0];
const freshDay=d=>({day:d,login:1,walk:0,won:0,raid:0,draw:0,free:false,duel:0,top:0,claimed:[]});
function stamp(p){
 p.ticket??=0;p.stars??={};p.diff??=0;
 if(![0,1].includes(p.rider))p.rider=0;
 if(![0,1,2].includes(p.mount))p.mount=0;
 if(p.open===5&&p.records['5-30']?.wins)p.open=7;
 return p
}
function stats(p){
 let z=F.nextLevel(p);
 return {weapon:p.weapon,pal:p.pal,aid:p.aid,style:F.current(p).id,hp:z.max,atk:z.atk+2*p.pets[p.pal]+(p.aid>=0?p.pets[p.aid]:0),def:z.def}
}
const power=a=>a.hp+9*a.atk+6*a.def;
const mail=(u,text,ticket,balance)=>{u.mail.unshift({id:token(),text,ticket,balance});if(u.mail.length>30){const back=u.mail.pop();u.mail[29].ticket+=back.ticket;u.mail[29].balance+=back.balance}};
function create(r,id,name,d,p=F.fresh()){
 const u={id,no:++r.serial,name,p:stamp(p),seq:0,seed:seed(),streak:1,day:freshDay(d),mail:[],pity:pools.map(()=>[0,0,0]),count:0,weekly:0,score:1000,logs:[],claim:[],event:0,loot:[],defense:null,banned:false};
 mail(u,'歡迎加入橡果郵局',10,500);r.users.push(u);return u
}
function fresh(t=Date.now()){
 const w=weekAt(dayAt(t));
 return {serial:0,users:[],admin:{invites:[],history:[]},week:{w,boss:[9,10,11,4][w%4],max:0,damage:0},notice:'',boost:1,threat:1}
}
function reset(r,t){
 const d=dayAt(t),w=weekAt(d);
 if(w!==r.week.w){
  const top=r.users.filter(x=>!x.banned&&x.weekly>0).sort((a,b)=>b.weekly-a.weekly);
  top.forEach((v,i)=>mail(v,'上週共鬥 • 第 '+(i+1)+' 名',i===0?5:i<3?4:3,300));
  r.week=fresh(t).week;
  for(const u of r.users){u.weekly=0;u.claim=[];u.loot=[];u.event=0}
 }
 for(const u of r.users){
  if(u.day.day!==d)u.day=freshDay(d);
  if(!u.p.run){u.p.goldBoost=r.boost;u.p.threat=r.threat}
 }
 r.admin.invites=r.admin.invites.filter(v=>v.until>t);
}
function take(u,ticket,balance){u.p.ticket+=ticket;u.p.balance+=balance;return {ticket,balance}}
function visible(v){
 const p=v.p,a=stats(p),entries=Object.entries(p.records);
 const cleared=entries.filter(([k,v])=>v.wins>0&&+k.split('-')[0]!==6).map(([k])=>{const i=Number(k.split('-')[0]);return i<6?i+1:i});
 return {no:v.no,name:v.name,pal:p.pal,weapon:p.weapon,lv:F.rank(p.xp),power:power(a),cleared:Math.max(0,...cleared),endless:p.records['6-0']?.best||0,weekly:v.weekly,score:v.score,defense:v.defense||a}
}
function view(r,u,res){
 const {id,lastTx,receipt,...me}=u,gm=u.no===1;
 return {me,gm,week:r.week,boost:r.boost,threat:r.threat,notice:r.notice,crew:r.users.filter(v=>!v.banned).map(visible),res,
 admin:gm?{...r.admin,users:r.users.map(v=>({no:v.no,name:v.name,banned:v.banned,backup:!!v.backup}))}:undefined}
}
function roll(u,pool,roll=rand()){
 const a=u.pity[pool];let grade=0,sum=rates[0];
 while(grade<5&&roll*100>=sum)sum+=rates[++grade];
 if(++a[0]>=10)grade=Math.max(grade,2);
 if(++a[1]>=50)grade=Math.max(grade,4);
 if(++a[2]>=100)grade=5;
 [2,4,5].forEach((g,i)=>{if(grade>=g)a[i]=0});
 const id=pool*6+Math.floor(rand()*(pool===2?3:6)),p=u.p,old=p.stars[id],dup=!!old;
 let [best,star,frags]=old||[-1,0,0];
 if(best>=0)frags++;
 if(frags>=3&&star<5){star++;frags-=3}
 if(star>=5&&frags){p.piece+=frags;frags=0}
 p.stars[id]=[Math.max(grade,best),star,frags];
 if(id<6){if(!p.arsenal[id])p.arsenal[id]=1;else p.ore++}
 else if(id<12)p.berry++;else p.balance+=50;
 u.day.draw++;u.count++;return {id,grade,dup,star}
}
function duel(a,b,raid=false){
 const hp=[a.hp,b.hp],steps=[];let total=0;
 for(let i=0;i<(raid?10:24)&&Math.min(...hp)>0;i++){
  const who=i%2,att=who?b:a,def=who?a:b,burst=i%6>=4;
  let dmg=Math.max(2,Math.round(att.atk*(.85+rand()*.3)*(burst?1.75:1)*(rand()<.16?1.6:1)-def.def*.65));
  hp[1-who]=Math.max(0,hp[1-who]-dmg);if(who===0)total+=dmg;
  steps.push({who,dmg,hp:[...hp],burst})
 }
 return {a,b,raid,steps,total,win:hp[0]/a.hp>hp[1]/b.hp}
}
const log=(u,l)=>{u.logs.unshift(l);u.logs=u.logs.slice(0,8)};
function advance(u,moves){
 check(Array.isArray(moves)&&moves.length<=120);
 const p=u.p;
 for(const move of moves){
  check(Array.isArray(move));const [k,a,b]=move,r=p.run;
  const ok=(n,max=12,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
  switch(k){
   case 'start':check(ok(a)&&ok(b,2)&&!r&&F.accessible(p,a));p.diff=b;F.start(p,a,0,u.seed);u.seed=seed();break;
   case 'next':check(r?.mode==='rest');F.next(p);break;
   case 'choose':check(ok(a,2)&&F.choose(p,a));break;
   case 'hit':case 'finishBattle':check(r?.mode==='fight');F[k](p);break;
   case 'eat':check(r&&F.eat(p));break;
   case 'settle':check(r&&a==='retire');F.settle(p,'retire');break;
   case 'setPair':check(ok(a,5)&&ok(b,5,-1)&&F.setPair(p,a,b));break;
   case 'train':check(ok(b,5)&&(a==='ore'||a==='berry')&&F.train(p,a,b));break;
   case 'setStyle':case 'upgrade':case 'equipWeapon':check(ok(a,11)&&F[k](p,a));break;
   case 'reroll':check(F.reroll(p));break;
   case 'prefs':check(ok(a,3,1));p.speed=a;p.mute=!!b;break;
   case 'look':check(ok(a,1)&&ok(b,2));p.rider=a;p.mount=b;break;
   case 'grant':{
    // Live-ops reward from config.json; each id can be claimed once.
    check(typeof a==='string'&&a.length<=64&&Array.isArray(b)&&b.length===3&&b.every(v=>Number.isInteger(v)&&v>=0&&v<=100000));
    p.liveOps??=[];check(!p.liveOps.includes(a));
    p.liveOps.push(a);p.ticket=(p.ticket||0)+b[0];p.balance+=b[1];p.stamps+=b[2];break
   }
   case 'dismiss':p.last=null;break;
   default:throw Error('無效的操作')
  }
  if(k==='next'||k==='start'){u.day.walk++;u.event++}
  if((k==='hit'||k==='finishBattle')&&r.enemy?.hp===0&&r.hp>0)u.day.won++
 }
}
function clean(x,n=10){let s=String(x??'').trim();check(s.length>0&&s.length<=n&&/^[\p{L}\p{N}\p{M} !！?？。．，、_-]+$/u.test(s),'請輸入 1～'+n+' 字的文字或數字');return s}
function manage(r,u,x,now){
 check(u.no===1,'限管理員使用');const cmd=x.cmd,v=r.users.find(t=>t.no===x.to);
 let desc='',res={};
 if(cmd==='invite'){
  check(r.users.length<10&&r.admin.invites.length<10,'名額或邀請碼已滿');
  const code=token().slice(0,12).toUpperCase();r.admin.invites.unshift({code,until:now+DAY});desc='建立邀請碼';res={code}
 }else if(cmd==='revoke'){r.admin.invites=r.admin.invites.filter(i=>i.code!==x.code);desc='撤回邀請碼'}
 else if(cmd==='notice'){r.notice=x.text?clean(x.text,50):'';desc='更新公告'}
 else if(cmd==='boost'){check([1,1.5,2].includes(x.value));r.boost=x.value;desc='金幣倍率 × '+x.value}
 else if(cmd==='threat'){check([.8,1,1.2].includes(x.value));r.threat=x.value;desc='怪物強度 × '+x.value}
 else if(cmd==='mail'){
  const list=x.to===0?r.users.filter(j=>!j.banned):[v];check(list[0]&&[1,5,10].includes(x.value));
  list.forEach(j=>mail(j,'團長的補給包',x.value,100*x.value));desc='寄送 '+x.value+' 張抽獎券給'+(v?.name||'全團')
 }else{
  check(v);
  if(cmd==='ban'){check(v.no!==1);v.banned=!v.banned;desc=(v.banned?'停權 ':'解除停權 ')+v.name}
  else if(cmd==='backup'){v.backup=copy(v.p);desc='備份 '+v.name+' 冒險進度'}
  else if(cmd==='restore'){check(v.backup);const {balance,stamps,ore,berry,piece,ticket,stars}=v.p;v.p={...copy(v.backup),balance,stamps,ore,berry,piece,ticket,stars};if(v.no!==u.no){v.seq++;v.lastTx=null};desc='還原 '+v.name+' 冒險進度'}
  else throw Error('無效的管理指令')
 }
 r.admin.history.unshift({at:now,desc});r.admin.history=r.admin.history.slice(0,25);return res
}
function operate(r,id,x,now=Date.now(),initial){
 check(id&&typeof id==='string'&&typeof x?.kind==='string');reset(r,now);
 const d=dayAt(now);let u=r.users.find(v=>v.id===id);
 if(!u){
  if(!r.users.length&&x.kind==='init')u=create(r,id,'郵差',d,initial);
  else if(x.kind==='join'){
   const i=r.admin.invites.findIndex(v=>v.code===String(x.code).trim().toUpperCase());
   check(i>=0&&r.users.length<10,'邀請碼無效、已使用或郵局已滿');const nick=clean(x.name);
   check(!r.users.some(v=>v.name===nick),'這個暱稱有人使用了');r.admin.invites.splice(i,1);u=create(r,id,nick,d)
  }else return {join:true}
 }
 check(!u.banned,'帳號已停權，請聯絡團長');
 if(u.lastDay!==d){u.streak=u.lastDay===d-1?u.streak+1:1;u.lastDay=d}
 stamp(u.p);const p=u.p,a=u.day,w=r.week,i=x.index;
 if(x.kind==='init'||x.kind==='join')return view(r,u);
 if(x.tx&&u.lastTx===x.tx)return view(r,u,u.receipt);
 check(x.seq===u.seq&&typeof x.tx==='string'&&/^[a-f0-9]{32}$/.test(x.tx),'進度已在其他裝置變更，請重新載入');
 let res={};
 switch(x.kind){
 case 'moves':advance(u,x.moves);break;
 case 'rename':{const name=clean(x.name);check(!r.users.some(v=>v!==u&&v.name===name),'暱稱已有人使用');u.name=name;break}
 case 'mail':{
  const j=u.mail.findIndex(m=>m.id===x.mid);check(j>=0,'這封信已領取');
  const [m]=u.mail.splice(j,1);res=take(u,m.ticket,m.balance);break
 }
 case 'task':{
  check(Number.isInteger(i)&&tasks[i]);const [,k,target,t,g]=tasks[i];check(a[k]>=target&&!a.claimed.includes(i),'任務尚未完成或已領取');
  a.claimed.push(i);res=take(u,t+(i===0&&u.streak%7===0?10:0),g);break
 }
 case 'draw':{
  const n=x.count;check([0,1,2].includes(i)&&[1,10].includes(n));
  const cost=n===1&&!a.free?0:n;check(p.ticket>=cost,'抽獎券不足，先領信箱和任務獎勵吧');
  if(!cost)a.free=true;p.ticket-=cost;res.cards=Array.from({length:n},()=>roll(u,i));break
 }
 case 'event':check(Number.isInteger(i)&&goals[i]&&u.event>=goals[i]&&!u.loot.includes(i),'尚未達標或已領取');u.loot.push(i);res=take(u,[1,3,5][i],100*(i+1));break;
 case 'raid':{
  check(a.raid<3,'今天已挑戰 3 次');
  if(!w.max)w.max=Math.max(700,r.users.filter(v=>!v.banned).length*700);
  const run=duel(stats(p),{hp:99999,def:3,atk:23+w.boss%4,boss:w.boss},true);
  const best=Math.max(a.top,run.total),add=best-a.top;a.top=best;a.raid++;u.weekly+=add;w.damage+=add;
  res={...run,title:F.bestiary[w.boss][0],left:u.name,add};log(u,res);break
 }
 case 'chest':{
  check(Number.isInteger(i)&&milestones[i]!=null&&w.max&&w.damage*100>=w.max*(100-milestones[i])&&!u.claim.includes(i),'尚未達標或已領取');
  u.claim.push(i);res=take(u,i+1,(i+1)*100);break
 }
 case 'defense':u.defense=stats(p);break;
 case 'duel':{
  const v=r.users.find(t=>t.no===x.to&&!t.banned);check(v&&v!==u&&a.duel<3,'無法挑戰或今日次數已用完');
  res={...duel(stats(p),v.defense||stats(v.p)),title:v.name,left:u.name};
  const delta=res.win?15:-8;u.score+=delta;v.score-=delta;a.duel++;res.delta=delta;log(u,res);log(v,res);break
 }
 case 'gm':res=manage(r,u,x,now);reset(r,now);break;
 default:throw Error('沒有這個操作')
 }
 u.seq++;u.lastTx=x.tx;u.receipt=res;return view(r,u,res)
}
const api={dayAt,weekAt,copy,seed,token,fresh,operate,stats,power,events,goals,names,pools,title,rates,tasks,milestones,roll};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Office=api;
})(globalThis);

