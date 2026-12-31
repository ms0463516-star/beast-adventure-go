/* 旅行團 — shared server rules. All dates use 04:00 Asia/Taipei. */
(function(root){
'use strict';
const F=root.Forest||require('./engine.js');
const DAY=86400000,dayAt=t=>Math.floor((t+14400000)/DAY),weekAt=d=>Math.floor((d+3)/7);
const copy=x=>JSON.parse(JSON.stringify(x));
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const rand=()=>seed()/4294967296;
function check(test,message='請重新整理後再操作'){if(!test)throw new Error(message)}
const names=['','普通','稀有','史詩'],pools=['外觀','旅伴','套裝','環島'],rates=[0,70,25,5];
const groups=[[0,1,2,3,4,5],[6,7,8,9,10,11],[12,13,14,15,16,17,18,19,20],[21,22]],limits=[40,40,40,10];
const isArm=i=>i<6||i===21,isPal=i=>i>=6&&i<12||i===22,local=i=>i===21||i===22?6:i<6?i:i-6;
const milestones=[75,50,25,0],goals=[5,15,30],tasks=[['今日簽到','login',1,1,100],['走完 5 天旅程','walk',5,2,120],['打贏 2 場戰鬥','won',2,2,150],['挑戰每週首領','raid',1,1,100],['打贏 4 場戰鬥','won',4,1,80]];
const events=['風鈴快遞週','星光巡遊週','蜂蜜採集週','山海探勘週'];
const title=i=>i===21?'平溪天燈紀念章':isArm(i)?'經典收藏 '+(i+1):isPal(i)?F.pals[local(i)][0]:F.gearName(i);
const freshDay=d=>({day:d,login:1,walk:0,won:0,raid:0,draw:0,free:false,duel:0,top:0,claimed:[]});
function stamp(p){
 p.ticket??=0;p.stars??={};p.diff??=0;
 if(p.open===5&&p.records['5-30']?.wins)p.open=7;
 return F.normalize(p)
}
function stats(p){
 let z=F.nextLevel(p);
 return {...F.quality(p),rev02:true,kit:{},weapon:p.weapon,pal:-1,aid:-1,style:F.current(p).id,hp:z.max,atk:z.atk,def:z.def}
}
const power=a=>a.hp+9*a.atk+6*a.def+Math.max(0,(a.wg??0)-2)*43+Math.max(0,(a.pg??0)-1)*17+Math.max(0,(a.sg??0)-1)*11;
const HOUR=3600000,capacity=12*HOUR,minimum=300000;
const newCamp=now=>({at:now,elapsed:0,study:true,exp:0,gold:0,gather:0});
// Use integer point-milliseconds so switching jobs, polling or early collection never rounds away earnings.
function accrue(camp,p,now){
 const elapsed=Math.min(capacity-camp.elapsed,Math.max(0,now-camp.at)),level=F.progress(p);
 const xpRate=(3+level)*(camp.study?5:4),coinRate=60+level*10;
 camp.elapsed+=elapsed;camp.at=Math.max(now,camp.at);
 camp.exp+=elapsed*xpRate;camp.gold+=elapsed*coinRate;
 if(!camp.study)camp.gather+=elapsed;
 return {time:camp.elapsed,ready:camp.elapsed>=minimum,study:camp.study,level,xpRate,coinRate,
 xp:Math.floor(camp.exp/HOUR),gold:Math.floor(camp.gold/HOUR),materials:Math.floor(camp.gather/HOUR),gathered:camp.gather%HOUR}
}
const estimate=(c,p,t)=>accrue({...c},p,t);
function campAction(u,x,now){
 const c=u.camp,z=accrue(c,u.p,now);
 if(x.kind==='job'){check(typeof x.study==='boolean');c.study=x.study;return {study:c.study}}
 check(z.ready,'累積 5 分鐘後即可領取');
 const before=F.rank(u.p.xp);
 u.p.xp+=z.xp;u.p.balance+=z.gold;u.p.ore+=z.materials;u.p.piece+=z.materials;
 c.exp%=HOUR;c.gold%=HOUR;c.gather%=HOUR;c.elapsed=0;
 return {...z,before,after:F.rank(u.p.xp)}
}
const parcels={ticket:['一般券',100],balance:['金幣',100000],ore:['強化礦',1000],piece:['特訓碎片',1000],pass:['環島券',100]};
const mail=(u,text,ticket,balance,items={})=>{
 u.mail.unshift({id:token(),text,ticket,balance,items});
 if(u.mail.length>30){
  const back=u.mail.pop(),m=u.mail[29];m.ticket+=back.ticket;m.balance+=back.balance;
  m.items??={};for(const [k,n] of Object.entries(back.items||{}))m.items[k]=(m.items[k]||0)+n;
  m.text='合併補給包'
 }
};
function create(r,id,name,d,initial){
 const p=initial||F.fresh();
 const u={id,no:++r.serial,name,p:stamp(p),seq:0,seed:seed(),streak:1,day:freshDay(d),mail:[],targets:groups.map(g=>g[0]),pity:pools.map(()=>[0,0,0]),pass:0,count:0,weekly:0,score:1000,logs:[],claim:[],event:0,loot:[],defense:null,banned:false};
 mail(u,'歡迎加入旅行團',10,500);r.users.push(u);return u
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
  stamp(u.p);
  if(u.defense&&!u.defense.rev02)u.defense=stats(u.p);
  if(u.day.day!==d)u.day=freshDay(d);
  if(!u.targets){
   u.pity=groups.map((g,i)=>{
    const a=u.pity[i]||[];
    return [Math.min(9,a[0]||0),Math.min(19,a[3]||0),Math.min(39,Math.max(a[1]||0,a[2]||0,a[3]||0))]
   });
   u.targets=groups.map(g=>g[0]);
   if(u.defense)for(const k of ['wg','pg','sg'])if(u.defense[k]>=0)u.defense[k]=Math.min(3,Math.max(1,u.defense[k]))
  }
  if(!u.p.run){u.p.goldBoost=r.boost;u.p.threat=r.threat}
 }
 r.admin.invites=r.admin.invites.filter(v=>v.until>t);
}
function take(u,ticket,balance){u.p.ticket+=ticket;u.p.balance+=balance;return {ticket,balance}}
function visible(v){
 const p=v.p,a=stats(p);
 return {tw:F.twProgress(p),no:v.no,name:v.name,rider:p.rider??0,mount:-1,pal:-1,weapon:p.weapon,lv:F.rank(p.xp),power:power(a),cleared:F.progress(p),pg:a.pg,wg:a.wg,endless:p.records['6-0']?.best||0,weekly:v.weekly,score:v.score,defense:v.defense||a}
}
function view(r,u,now,res){
 const {id,lastTx,receipt,backup,...me}=u,gm=u.no===1;
 return {me,gm,clock:now,week:r.week,boost:r.boost,threat:r.threat,notice:r.notice,crew:r.users.filter(v=>!v.banned).map(visible),res,
 admin:gm?{...r.admin,users:r.users.map(v=>({no:v.no,name:v.name,banned:v.banned,backup:!!v.backup}))}:undefined}
}
// Each pool tracks A+, S and the selected S independently. Draws within a batch are ordered.
function roll(u,pool,roll=rand(),exclude=-1){
 const a=u.pity[pool],special=pool===3;
 let grade=roll*100<rates[1]?1:roll*100<100-rates[3]?2:3;
 if(++a[0]>=10)grade=Math.max(grade,2);
 if(++a[1]>=20)grade=3;
 const forced=++a[2]>=limits[pool];
 if(forced)grade=3;
 const source=groups[special&&grade!==3?2:pool].filter(id=>id!==exclude);
 const id=forced?u.targets[pool]:source[Math.floor(rand()*source.length)];
 if(grade>=2)a[0]=0;
 if(grade===3){a[1]=0;if(id===u.targets[pool])a[2]=0}
 const p=u.p,old=p.stars[id],dup=!!old;
 let [best,star,frags]=old||[-1,0,0];
 if(dup&&isPal(id))p.evolution[id]=(p.evolution[id]||0)+1;
 else if(dup)frags++;
 if(frags>=3&&star<5){star++;frags-=3}
 if(star>=5&&frags){p.piece+=frags;frags=0}
 p.stars[id]=[Math.max(grade,best),star,frags];
 const i=local(id);
 if(isArm(id)){if(!p.skins.owned.includes(id))p.skins.owned.push(id);else p.ore++}
 else if(isPal(id)){if(!p.pets[i])p.pets[i]=1;else p.berry++}
 else p.balance+=50;
 u.day.draw++;u.count++;return {id,grade,dup,star,forced}
}
function duel(a,b,raid=false){
 const hp=[a.hp,b.hp],steps=[],ward=[0,0];let total=0;
 for(let i=0;i<(raid?10:24)&&Math.min(...hp)>0;i++){
  const who=i%2,att=who?b:a,def=who?a:b,burst=i%6>=4;
  let dmg=Math.max(2,Math.round(att.atk*(.85+rand()*.3)*(burst?1.75:1)*(rand()<.16?1.6:1)-def.def*.65));
  // The asynchronous mode has short rounds. Resolve rank attacks, ward and recovery in the same step.
  const labels=[],turn=1+Math.floor(i/2),target=1-who;
  if(att.weapon===7){dmg+=2*Math.max(1,Math.round(att.atk*.2));labels.push('筷子三連')}
  if(att.weapon===8){dmg=Math.round(dmg*1.15);if(burst)labels.push('千金重炮')}
  if(att.weapon===9){hp[who]=Math.min(att.hp,hp[who]+Math.floor(Math.min(hp[target],dmg)*F.alpha.strawDrain));labels.push('汲取')}
  const blocked=Math.min(ward[target],dmg);ward[target]-=blocked;dmg-=blocked;
  hp[target]=Math.max(0,hp[target]-dmg);if(who===0)total+=dmg;
  steps.push({who,dmg,hp:[...hp],burst,labels,blocked})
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
  if(r?.weaponChoice)check(['selectTravel','prefs','dismiss'].includes(k),'武器已更新，請重新整理並選一把武器');
  switch(k){
   case 'selectTravel':check(F.selectTravel(p,a),'這趟已選好武器');break;
   case 'start':check(ok(a,F.routes.length-1)&&ok(b,2)&&!r&&F.accessible(p,a));p.diff=b;check(F.start(p,a,0,u.seed));u.seed=seed();break;
   case 'next':check(r?.mode==='rest');F.next(p);break;
   case 'choose':check(ok(a,2)&&F.choose(p,a));break;
   case 'hit':case 'finishBattle':check(r?.mode==='fight');F[k](p);break;
   case 'eat':check(r&&F.eat(p));break;
   case 'settle':check(r&&a==='retire');F.settle(p,'retire');break;
   case 'train':check(ok(b,9)&&a==='ore'&&F.train(p,a,b));break;
   case 'drill':check(F.drill(p));break;
   case 'setStyle':check(ok(a,11)&&(b===undefined||ok(b,9))&&F.setStyle(p,a,b));break;
   case 'upgrade':case 'equipWeapon':check(ok(a,11)&&F[k](p,a));break;
   case 'reroll':check(F.reroll(p));break;
   case 'prefs':check(ok(a,3,1));p.speed=a;p.mute=!!b;break;
   case 'dismiss':p.last=null;break;
   default:throw Error('無效的操作')
  }
  if(k==='next'||k==='start'){u.day.walk++;u.event++}
  if((k==='hit'||k==='finishBattle')&&r.enemy?.hp===0&&r.hp>0){
   u.day.won++;
   if(F.taiwan.includes(r.route)&&r.route!==28&&r.day===r.days&&r.enemy.boss){
    const j=F.taiwan.indexOf(r.route);if(!u.trip.stamps.includes(j))u.trip.stamps.push(j)
   }
   if(r.route===F.tripID&&r.enemy.boss&&r.day%5===0){
    const i=F.stop(r.day);if(!u.trip.stamps.includes(i))u.trip.stamps.push(i)
   }
  }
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
 else if(cmd==='parcel'){
  const list=x.to===0?r.users.filter(j=>!j.banned):[v];
  check(Number.isInteger(x.to)&&list[0]&&!list[0].banned&&typeof x.item==='string'&&Object.hasOwn(parcels,x.item),'收件人或道具無效');
  const [label,limit]=parcels[x.item];
  check(Number.isInteger(x.value)&&x.value>=1&&x.value<=limit,'數量超出可發放範圍');
  const bag={};if(!['balance','ticket'].includes(x.item))bag[x.item]=x.value;
  list.forEach(j=>mail(j,'團長的旅行補給',x.item==='ticket'?x.value:0,x.item==='balance'?x.value:0,{...bag}));
  desc='寄給'+(v?.name||'全團')+'　'+label+' × '+x.value+'（'+list.length+' 人）';res={count:list.length,qty:x.value,item:x.item}
 }else if(cmd==='mail'){
  const list=x.to===0?r.users.filter(j=>!j.banned):[v];check(list[0]&&[1,5,10].includes(x.value));
  list.forEach(j=>mail(j,'團長的補給包',x.value,100*x.value));desc='寄送 '+x.value+' 張抽獎券給'+(v?.name||'全團')
 }else{
  check(v);
  if(cmd==='ban'){check(v.no!==1);v.banned=!v.banned;desc=(v.banned?'停權 ':'解除停權 ')+v.name}
  else if(cmd==='backup'){v.backup=copy(v.p);desc='備份 '+v.name+' 冒險進度'}
  else if(cmd==='restore'){check(v.backup);if(v.camp)accrue(v.camp,v.p,now);
  const {balance,stamps,ore,berry,piece,ticket,stars,rider,mount,drill,arsenal,pets,gear,skins,evolution,collection}=v.p;
  v.p={...stamp(copy(v.backup)),balance,stamps,ore,berry,piece,ticket,stars,rider,mount,drill,arsenal,pets,gear,skins,evolution,collection};if(v.no!==u.no){v.seq++;v.lastTx=null};desc='還原 '+v.name+' 冒險進度'}
  else throw Error('無效的管理指令')
 }
 r.admin.history.unshift({at:now,desc,by:u.no,to:x.to,cmd,item:x.item,value:x.value,count:res.count});r.admin.history=r.admin.history.slice(0,120);return res
}
function operate(r,id,x,now=Date.now(),initial){
 check(id&&typeof id==='string'&&typeof x?.kind==='string');reset(r,now);
 const d=dayAt(now);let u=r.users.find(v=>v.id===id);
 if(!u){
  if(!r.users.length&&x.kind==='init')u=create(r,id,'黑糖',d,initial);
  else if(x.kind==='join'){
   const i=r.admin.invites.findIndex(v=>v.code===String(x.code).trim().toUpperCase());
   check(i>=0&&r.users.length<10,'邀請碼無效、已使用或旅行團已滿');const nick=clean(x.name);
   check(!r.users.some(v=>v.name===nick),'這個暱稱有人使用了');r.admin.invites.splice(i,1);u=create(r,id,nick,d)
  }else return {join:true}
 }
 check(!u.banned,'帳號已停權，請聯絡團長');
 stamp(u.p);u.camp??=newCamp(now);
 u.pass??=0;
 if(u.trip?.week!==r.week.w)u.trip={week:r.week.w,stamps:[],claimed:[]};
 if(u.giftDay!==d){u.p.ticket+=5;u.giftDay=d}
 if(u.lastDay!==d){u.streak=u.lastDay===d-1?u.streak+1:1;u.lastDay=d}
 const p=u.p,a=u.day,w=r.week,i=x.index;
 if(x.kind==='init'||x.kind==='join')return view(r,u,now);
 if(x.tx&&u.lastTx===x.tx)return view(r,u,now,u.receipt);
 check(x.seq===u.seq&&typeof x.tx==='string'&&/^[a-f0-9]{32}$/.test(x.tx),'進度已在其他裝置變更，請重新載入');
 let res={};
 switch(x.kind){
 case 'moves':accrue(u.camp,p,now);advance(u,x.moves);break;
 case 'camp':case 'job':res=campAction(u,x,now);break;
 case 'look':{
  check([0,1].includes(x.rider),'請選擇旅人');p.rider=x.rider;break
 }
 case 'rename':{const name=clean(x.name);check(!r.users.some(v=>v!==u&&v.name===name),'暱稱已有人使用');u.name=name;break}
 case 'mail':{
  const j=u.mail.findIndex(m=>m.id===x.mid);check(j>=0,'這封信已領取');
  const [m]=u.mail.splice(j,1);res=take(u,m.ticket,m.balance);res.items=m.items||{};
  for(const [k,n] of Object.entries(res.items)){
   if(k==='pass')u.pass+=n;else if(['ore','piece','berry'].includes(k))p[k]+=n
  }break
 }
 case 'task':{
  check(Number.isInteger(i)&&tasks[i]);const [,k,target,t,g]=tasks[i];check(a[k]>=target&&!a.claimed.includes(i),'任務尚未完成或已領取');
  a.claimed.push(i);res=take(u,t+(i===0&&u.streak%7===0?10:0),g);break
 }
 case 'souvenir':{
  check(Number.isInteger(i)&&u.trip.stamps.includes(i)&&!u.trip.claimed.includes(i),'尚未抵達或已領取');
  u.trip.claimed.push(i);u.pass+=3;res={...take(u,i===3?2:0,100*(i+1)),pass:3};break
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
 u.seq++;u.lastTx=x.tx;u.receipt=res;return view(r,u,now,res)
}
const api={parcels,groups,limits,isArm,isPal,local,HOUR,capacity,minimum,estimate,dayAt,weekAt,copy,seed,token,fresh,operate,stats,power,events,goals,names,pools,title,rates,tasks,milestones,roll};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Office=api;
})(globalThis);


;
