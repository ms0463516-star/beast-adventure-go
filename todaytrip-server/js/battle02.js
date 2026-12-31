/* Deterministic combat, shared with the room verifier. Only JSON data lives in a run.
 * A step ends at a presentation boundary. Pending hits are never timers or callbacks. */
(function(root){
'use strict';
const C=typeof module!=='undefined'&&module.exports?require('./config02.js'):root.TripConfig;
const {tune:T,byKey:F,weapons:W}=C;
const rand=r=>(r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0)/4294967296;
const R=Math.round, mode=r=>C.modes[r.difficulty||0], cfg=e=>F[e.key]?.rules||{};
const live=e=>e.hp>0||e.key==='eclipse'&&e.shield>0;
const living=r=>r.squad.filter(live), get=(r,k)=>r.squad?.find(e=>e.key===k&&live(e));
const pct=e=>e.hp/e.max, weak=list=>list.reduce((a,b)=>pct(a)<=pct(b)?a:b);
const poolOf=kind=>{const list=C.foes.filter(f=>f.pool===kind);return list.length?list:C.foes.slice(kind==='normal'?0:6,kind==='normal'?6:9)};
const pickFrom=(r,list)=>list[Math.floor(rand(r)*list.length)].key;
const normal=r=>pickFrom(r,poolOf('normal')), elite=r=>pickFrom(r,poolOf('elite'));
function init(r){
 r.rev02=true;r.mods??={};r.skillGod??=false;r.combo=0;r.high=0;r.bestCombo??=0;
 r.moneyRate??=0;r.moneyDmg??=0;r.sipA??=0;r.sipB??=0;r.grown??=0;r.growXP??=0;
 r.energyPart??=0;r.mana??=0;r.phaseSeq??=0;r.uid??=0;r.drawCount??=0;r.drainCents??=0;
}
function plan(r){
 const m=mode(r),a=['start'];
 for(let i=1;i<=r.days;i++){
  a[i]=i===r.days?'boss':i===r.days-1?'camp':i%10===0?'mini':i%10===1||rand(r)>=T.fights[r.difficulty||0]?'event':rand(r)<m.elite?'elite':'fight'
 }
 r.plan02=a;
}
function spawn(r,key,hp,atk,role='mob',id=F[key]?.id){
 const f=F[key],max=Math.max(1,R(hp*(f?.hp||1))),a=Math.max(1,R(atk*(f?.atk||1)));
 const e={key,id,uid:++r.uid,role,max,hp:max,atk:a,shield:0,def:Math.floor(a*.2),phase:0,age:0,hits:0,ret:0,bar:0,extra:0,ref:0,low:false};
 if(mode(r).guard&&(role==='elite'||role==='mini'||role==='king'))e.shield=R(max*mode(r).guard);
 r.squad.push(e);if(!r.found.includes(id))r.found.push(id);
 return e
}
function sync(r){
 const a=living(r),main=a.find(x=>x.role==='king'||x.role==='mini')||a[0];
 r.enemy.hp=a.reduce((s,e)=>s+e.hp+e.shield,0);
 if(main)Object.assign(r.enemy,{id:main.id,max:a.reduce((s,e)=>s+e.max,0),atk:main.atk,phase:main.phase+1})
}
function begin(r,boss){
 Object.assign(r,{squad:[],chain:null,combo:0,high:0,roundDamage:0,damage02:0,shield:13*(r.skills[1]||0),enemy:{round:1,playerTurn:true,boss},dots:{},weak:0,slow:0,field:0,syrup:0,drained:0,stage02:0,thorns:0,mode:'fight',fought:true});
 r.foes++
}
function setup(r,kind,threat=1){
 const z=r.route-24,t=C.zones[z],d=r.day,m=mode(r),boss=kind==='boss',mini=kind==='mini';
 begin(r,boss||mini);
 const hp=(T.mobHP+T.mobSlope*d)*T.hp[z]*m.hp*threat,atk=(T.mobAtk+T.mobAtkSlope*d)*T.atk[z]*m.atk*threat;
 r.minion=[hp*.44,atk*.5];
 if(boss){
  const H=T.kingHP[z]*m.hp*threat,A=T.kingAtk[z]*m.atk*threat;
  if(z===0)for(let i=0;i<2;i++)spawn(r,normal(r),...r.minion);
  if(z===1)spawn(r,'moon',H,A,'king');
  if(z===2)for(const k of ['left','right'])spawn(r,k,H,A);
  spawn(r,t.king,H,A,'king')
 }else if(mini){
  spawn(r,t.minis[Math.max(0,Math.floor(d/10)-1)%2],(T.miniHP+T.miniSlope*d)*T.hp[z]*m.hp*threat,(T.miniAtk+T.miniAtkSlope*d)*T.atk[z]*m.atk*threat,'mini')
 }else{
  const n=rand(r),size=n<m.trio?3:n<m.trio+m.duo?2:1;
  for(let i=0;i<size;i++){
   const strong=kind==='elite'&&(!i||rand(r)<T.eliteChance);
   spawn(r,strong?elite(r):normal(r),hp*T.groupHP[size-1],atk*T.groupAtk[size-1],strong?'elite':'mob')
  }
 }
 sync(r)
}
function legacy(r){
 const old=r.enemy,shield=r.shield;begin(r,old.boss);r.foes--;r.shield=shield;
 const e=spawn(r,'classic',old.max,old.atk,old.boss?'mini':'mob',old.id);e.hp=old.hp;e.shield=old.shield||0;e.age=old.round-1;e.wind=old.wind||0;e.def=C.classic[e.id]?.armor||0;e.phase=(old.phase||1)-1;
 Object.assign(r.enemy,old);sync(r)
}
function migrate(r){
 if(!r||r.rev02)return;
 init(r);r.mana=R(r.mana*T.energy/3);
 if(C.zones[r.route-24])plan(r);
 if(r.mode==='fight'){
  const old=r.enemy,shield=r.shield;
  if(!r.plan02)return legacy(r);
  setup(r,old.boss?r.day===r.days?'boss':'mini':'fight');r.foes--;r.shield=shield;
  r.enemy.round=old.round;r.enemy.playerTurn=old.playerTurn;
  for(const e of r.squad){e.hp=Math.max(1,R(e.max*old.hp/old.max));e.age=old.round-1}
  sync(r)
 }else if(r.mode==='event'&&r.plan02&&r.day<r.days)r.plan02[r.day]='event'
}
const comboPct=n=>Math.floor(Math.min(W[7].cap,n)/W[7].step)*W[7].step;
const speed=n=>1+Math.floor(Math.min(W[7].cap,n)/W[7].speedStep)*W[7].speedAdd;
const env=e=>!e?-1:e.phase<4?e.phase:e.age%4;
const island=e=>e.phase?3:Math.floor(e.age/2)%3;
const night=r=>Math.floor((r.enemy.round-1)/3)%2;
function meter(r){
 const w=W[r.weapon],m=r.mods||{},cash=r.weapon===8,sip=r.weapon===9;
 const follow=(r.follow||0)+(w.follow||0)+(m.quick||0);
 const bonus=cash?follow*((m.compound||w.rate)+(m.inflate||0)):0;
 const rate=T.crit+(r.crit||0)+24*(r.skills[7]||0)+(m.focus||0)*Math.floor(r.combo/10);
 const cd=T.critDmg+(r.critDmg||0)+(m.cashCrit||0);
 const last=sip?w.last[Math.min(3,Math.max(0,Math.ceil(pct(r)*4)-1))]:1;
 const factor=last*(m.superSip||1)*(sip&&r.boostTurns?w.boost:1)*(r.field?1-F.eclipse.rules.field:1);
 return {follow,bonus,rate,cd,crit:r.forceTurns?100:Math.min(100,rate+(cash?r.moneyRate:0)),critDmg:cd+(cash?r.moneyDmg:0),factor,leech:factor*((w.leech||0)+(r.leech||0)/100+(m.sip||0)),combo:comboPct(r.combo),speed:speed(r.combo)}
}
function describe(e,r){
 const k=e.key,c=cfg(e),t=e.age+1;
 if(k==='peak')return c.names[e.phase]+' · '+['硫磺 −15% 攻','森林回復','冰雪 −20% 充能','岩峰增傷'][env(e)]+' · '+(['地熱 '+e.bar+'/100','樹盾 '+(3-e.age%3)+' 回合','寒冷 '+e.bar+' 層','山崩 '+(3-e.age%3)+' 回合','審判 '+(5-e.age%5)+'／震撼 '+(3-e.age%3)+' 回合'][e.phase]);
 if(k==='island')return ['金門季風','澎湖岩石','馬祖深海','群島共鳴'][island(e)];
 if(k==='sun'||k==='moon')return night(r)?'黑夜':'白晝';
 if(k==='light')return ['綠燈・攻擊','黃燈・減傷','紅燈・反擊'][e.age%3];
 if(k==='train'||k==='shrine')return (k==='train'?'車速 ':'巡遊 ')+e.bar+' 層';
 return c.names?c.names[e.phase]+(k==='dome'?' '+e.bar+'/100':''):k==='eclipse'?'日蝕 '+(3-e.age%3)+' 回合':e.low?'狂暴':e.role==='elite'?'精英':''
}
function restore(r,n,a){
 if(r.hp<=0||n<=0)return;
 const actual=Math.min(r.max-r.hp,n),extra=n-actual;
 r.hp+=actual;a.heal+=actual;
 if(r.weapon!==9)return;
 const c=W[9],m=r.mods,b=extra*(1+(m.essence||0));
 r.sipA+=b*c.split;r.sipB+=b*(1-c.split);
 r.growXP+=actual+(m.endless?extra:0);
 if(r.growXP>=r.max){
  // Sum of arithmetic series, including the accumulated max HP each time.
  const h=r.entryHP*c.growth[0],q=r.max-h/2;
  let n=Math.max(1,Math.floor(2*r.growXP/(q+Math.sqrt(q*q+2*h*r.growXP))));
  // For ordinary heals use exact, rounded per-level thresholds. Batch extreme inputs.
  if(n<500){
   const base=r.max-R(r.grown*h);n=0;
   while(r.growXP>=base+R((r.grown+n)*h))r.growXP-=base+R((r.grown+n++)*h)
  }else r.growXP=Math.max(0,r.growXP-R(n*r.max+h*n*(n-1)/2));
  const growth=(base,s)=>R((r.grown+n)*base*s)-R(r.grown*base*s);
  r.max+=growth(r.entryHP,c.growth[0]);r.atk+=growth(r.entryAtk,c.growth[1]);r.grown+=n
 }
}
function ward(e,x){const prev=e.shield;e.shield=Math.min(e.max,e.shield+R(e.max*x));return e.shield-prev}
function recover(e,x){if(live(e))e.hp=Math.min(e.max,e.hp+R(e.max*x))}
function hurt(r,a,n,tag,uid,raw=false){
 if(r.hp<=0||r.labSafe)return 0;
 const amt=raw?R(n):Math.max(1,R(n-Math.min(n*.72,r.def))),block=Math.min(r.shield,amt),loss=Math.min(r.hp,amt-block);
 r.shield-=block;r.hp-=loss;a.taken+=loss;a.block+=block;a.incoming.push({uid,loss,block,tag});
 return loss
}
function transition(r,e,a){
 const k=e.key,c=cfg(e);
 e.phase++;e.age=0;e.bar=0;e.extra=0;e.ret=0;
 const d=k==='peak'?[0,0,0,c.rock,c.finalShield][e.phase]:k==='shrine'||k==='tower'||k==='island'||k==='dome'&&e.phase===2?c.shield:0;
 if(d)ward(e,d);
 a.phases.push({key:k,uid:e.uid,phase:e.phase,hp:e.hp,shield:e.shield,name:c.names[e.phase],serial:++r.phaseSeq})
}
// The packet has already rolled attack, armour, dodge and critical once. Subsequent
// layers use integer subtraction only, even when one hit crosses several boundaries.
function absorb(r,e,n,a){
 const c=cfg(e),given=n;
 for(let pass=0;pass<8&&n>0&&live(e);pass++){
  const block=Math.min(n,e.shield);n-=block;e.shield-=block;
  const cut=c.cuts?.[e.phase],floor=cut==null?0:Math.floor(e.max*cut);
  const loss=Math.min(n,Math.max(0,e.hp-floor));e.hp-=loss;n-=loss;
  if(cut!=null&&e.hp<=floor){transition(r,e,a);continue}
  if(c.low&&!e.low&&e.hp>0&&pct(e)<c.low){
   e.low=true;
   if(e.key==='shrine'&&!e.phase)ward(e,c.shield);
   if(e.key==='sugar'){e.sugarBurst=r.syrup;r.syrup=0}
  }
  if(e.key==='classic'&&e.hp===0&&r.day===r.days&&e.phase<(r.route===12?2:r.theme===9?1:0)){
   e.hp=Math.ceil(e.max*.55);e.atk=Math.ceil(e.atk*1.18);e.phase++;continue
  }
  break
 }
 return given-n
}
function merge(r,a,spill){
 const pair=r.squad.filter(e=>['sun','moon'].includes(e.key));
 if(pair.length!==2||pair.every(live))return 0;
 const h=pair.reduce((s,e)=>s+e.max,0),hp=pair.reduce((s,e)=>s+e.hp,0),atk=Math.max(...pair.map(e=>e.atk));
 r.squad=[];const king=spawn(r,'eclipse',h,atk,'king');king.hp=hp;king.shield=R(h*cfg(king).shield);
 a.phases.push({key:'eclipse',uid:king.uid,phase:1,hp,shield:king.shield,name:'日月合一・日月神王',serial:++r.phaseSeq});
 const used=absorb(r,king,spill,a);
 if(used)a.hits.push({uid:king.uid,amount:used,tag:'餘傷',combo:r.combo});
 return used
}
function dodge(e){
 const c=cfg(e);
 switch(e.key){
 case 'wind':return Math.min(c.cap,c.dodge+c.step*e.bar);
 case 'island':return [c.dodge,0,0,c.dodge/2][island(e)];
 default:return c.dodge||0
 }
}
function reduction(r,e){
 const c=cfg(e);
 switch(e.key){
 case 'egg':return e.hits<c.shell?c.reduce:0;
 case 'light':return e.age%3===1?c.yellow:0;
 case 'lion':return e.age%2?c.reduce:0;
 case 'cake':return Math.max(0,c.reduce-e.hits*c.crack);
 case 'sentry':return c.reduce;
 case 'island':return island(e)===1?c.reduce:0;
 case 'tower':return e.phase?0:(living(r).length-1)*c.ally;
 case 'peak':return env(e)===2?c.reduce:0;
 default:return 0
 }
}
function react(r,e,a,hit,miss){
 const c=cfg(e),k=e.key;
 if(k==='cactus'&&!miss){
  const n=Math.min(Math.floor(r.max*mode(r).reflect)-e.ref,R(hit*c.reflect*(e.low?2:1)));
  if(n>0){e.ref+=n;hurt(r,a,n,'反刺',e.uid,true)}
 }
 if(!live(e)||e.ret>=(c.limit||3))return;
 if(miss?['wind','island'].includes(k):
   k==='camera'&&e.hits%c.every===0||k==='fish'&&rand(r)<c.chance*mode(r).proc||k==='light'&&e.age%3===2||k==='moon'){
  e.ret++;hurt(r,a,e.atk*c.counter,k==='camera'?'閃光反擊':'反擊',e.uid)
 }
}
function gain(r){
 const mountain=get(r,'peak');
 const debuff=(r.slow||0)+r.syrup*F.sugar.rules.jam+(mountain&&env(mountain)===2?cfg(mountain).jam:0);
 const n=r.energyPart+(T.gain+(r.energyPlus||0))*Math.max(T.minimumGain,1-debuff);
 r.mana+=Math.floor(n);r.energyPart=n-Math.floor(n)
}
function queueSkill(r){
 const w=W[r.weapon],god=+r.skillGod;
 if(r.mana<T.energy||r.chain.casts>=T.maxProc)return;
 r.mana-=T.energy;r.casts++;r.chain.casts++;
 const jobs=Array.from({length:w.count?.[god]||1},(_,i)=>({kind:'skill',first:i===0,k:w.power[god],god}));
 r.chain.jobs.unshift(...jobs)
}


function strike(r,j,a){
 const m=r.mods,w=W[r.weapon],v=meter(r),chop=r.weapon===7,cash=r.weapon===8,sip=r.weapon===9,skill=j.kind==='skill',follow=j.kind==='follow',god=skill&&j.god;
 const list=living(r),targets=cash||sip&&god?list:list.slice(0,1);
 if(!targets.length)return;
 if(skill&&j.first){a.cast=god?w.god:w.burst;a.god=!!god;a.tag=a.cast}
 const crit=!!r.forceTurns||rand(r)*100<(skill?v.rate:v.crit);
 const peak=get(r,'peak'),fog=peak&&env(peak)===0?cfg(peak).mist:0;
 const atk=r.atk*(1-Math.min(.45,r.weak+fog));
 let mul=j.k,add=0;
 if(chop&&j.clamp)mul*=1+(m.sharp||0);
 if(cash){
  if(skill&&!god&&list.length===1)mul=w.solo;
  if(!skill)mul*=1+(m.rich||0);
  mul*=(1+v.bonus/100*(god?w.triple:1))*(1+Math.max(0,3-list.length)*(m.concentrate||0))
 }
 if(sip)add=r.max*(skill?w.hpPower[j.god]:follow?0:(m.hpHit||0)+(m.giant||0));
 if(j.opening){
  const t=r.enemy.round,k=r.skills;
  if(k[9]&&rand(r)<.5)add+=12*k[9];add+=t===1?21*k[4]:0;add+=t===2?28*k[11]:0;add+=t%3?0:36*k[8];add+=t%2?0:16*k[3]
 }
 const raw=(atk*mul+add)*(skill?1+(r.skillAmp||0)/100:1)*(crit?(skill?v.cd:v.critDmg)/100:1);
 let eligible=0,damage=0,ok=0,spill=0,spillHeal=0;
 const pool=sip&&!follow?Math.floor(skill?r.sipB:r.sipA):0;
 for(const e of targets){
  const chance=r.labKill?0:dodge(e),oldPhase=e.phase;
  if(chance&&rand(r)<chance){a.hits.push({uid:e.uid,tag:'閃避',amount:0});react(r,e,a,0,true);continue}
  ok++;r.attacks++;
  if(chop){r.combo=Math.min(w.cap,r.combo+1);r.high=Math.max(r.high,r.combo);r.bestCombo=Math.max(r.bestCombo,r.combo)}
  const base=raw*(1+comboPct(r.combo)/100),arm=e.def*(1-(!skill&&cash?m.pierce||0:0));
  let n=r.labKill?Math.ceil(e.max*10):Math.max(1,R((base-Math.min(base*.65,arm))*(1-reduction(r,e))));
  if(e.key==='classic'&&!r.labKill){
   if(!e.hits)n=Math.max(1,n-(C.classic[e.id]?.first||0));
   if(e.wind){e.wind--;n=Math.max(1,Math.floor(n*.3))}
  }
  const extra=pool?Math.floor(pool/targets.length)+(ok<=pool%targets.length?1:0):0;
  const spent=absorb(r,e,n+extra,a);
  if(e.key==='sun'||e.key==='moon'){spill+=n+extra-spent;spillHeal+=Math.max(0,n-spent)}
  e.hits++;eligible+=Math.min(spent,n);damage+=spent;
  if(e.key==='dome'&&oldPhase===1&&e.phase===1&&e.extra<cfg(e).cap){e.extra++;e.bar=Math.min(100,e.bar+cfg(e).perHit)}
  const tag=skill?god?w.god:w.burst:follow?'追擊':j.clamp?'夾擊':w.name;
  a.hits.push({uid:e.uid,amount:spent,tag,crit,combo:r.combo,hp:e.hp,shield:e.shield,extra:Math.max(0,spent-n),kind:j.kind});
  if(!live(e)){
   a.deaths.push({uid:e.uid,key:e.key,text:cfg(e).death});
   const boss=get(r,'sentry');if(boss)ward(boss,cfg(boss).shield)
  }
  react(r,e,a,spent,false)
 }
 const merged=merge(r,a,spill);damage+=merged;eligible+=Math.min(merged,spillHeal);
 if(!ok)return;
 if(r.enemy.boss&&!living(r).some(e=>e.role==='king'||e.role==='mini')){
  for(const e of living(r)){e.hp=e.shield=0;a.deaths.push({uid:e.uid,key:e.key})}
 }
 a.damage+=damage;r.damage02+=damage;r.roundDamage+=damage;
 const queue=r.chain.jobs;
 if(cash&&!skill){
  if(crit){r.moneyRate=0;r.moneyDmg*=m.retain||0}
  else{r.moneyRate+=w.miss;r.moneyDmg+=w.bonus+(m.save||0)}
 }
 if(god&&cash)r.nextForce=w.turns;
 if(god&&sip)r.nextBoost=w.turns;
 if(sip&&!follow){if(skill)r.sipB-=pool;else r.sipA-=pool}
 const shield=Math.floor(((r.guard||0)*eligible/100+(m.five&&r.combo%5===0?m.five:0))*(r.field?1-F.eclipse.rules.field:1));
 r.shield+=shield;a.ward+=shield;
 const ratio=sip&&skill?w.drain[j.god]*v.factor:v.leech;
 if(eligible&&ratio>0){
  const cents=r.drainCents+R(100*eligible*ratio*(m.refill&&rand(r)<m.refill?2:1));
  r.drainCents=cents%100;restore(r,Math.floor(cents/100),a)
 }
 if(!skill)gain(r);
 if(cash||follow||skill&&!god||r.combo>=W[7].cap||r.chain.procs>=T.maxProc||!living(r).length)return;
 // Only a normal or a direct divine hit can enqueue a follow-up. No recursion.
 const chase=k=>{if(r.chain.procs<T.maxProc){queue.push({kind:'follow',k:k*(1+(m.chase||0))});r.chain.procs++}};
 if(rand(r)*100<v.follow){chase(1);if(m.double&&rand(r)<m.double)chase(1)}
 if(chop&&j.clamp&&crit&&m.side)chase(m.side)
}
function player(r,a){
 const w=W[r.weapon];
 if(!r.chain){
  const swings=[...w.normal];if(r.mods.extra)swings.push(w.normal.at(-1));
  r.chain={jobs:swings.map((k,i)=>({kind:'normal',k,clamp:i>0,opening:!i})),procs:0,casts:0};
  r.high=r.combo=r.roundDamage=0;
  if(r.skills[10])restore(r,3*r.skills[10],a);
  queueSkill(r)
 }
 const jobs=r.chain.jobs;
 // Limit frames, never the number of damage rolls. Stop before the first hit of a cast.
 const batch=Math.max(3,Math.ceil(.55*speed(r.combo)));
 for(let i=0;i<batch&&jobs.length&&r.hp>0&&living(r).length;i++){
  if(i&&r.combo<30&&(jobs[0].first||jobs[0].kind!==a.kind))break;
  const j=jobs.shift();a.kind=j.kind;strike(r,j,a);
  if(r.hp>0&&living(r).length&&(j.kind!=='skill'||jobs[0]?.kind!=='skill'))queueSkill(r);
  if(a.phases.length)break
 }
 if(!jobs.length||!living(r).length||r.hp<=0){r.chain=null;r.enemy.playerTurn=false}
}
function mob(r,e,a){
 const k=e.key,c=cfg(e),t=e.age+1,l=e.low?1:0,third=t%3===0,phase=e.phase;
 const extra=r.difficulty===2?Math.max(0,r.enemy.round-T.hardAfter)*T.hardEnrage:0;
 let base=e.atk*(1+extra),name=F[k]?.name||'反攻';
 function attack(mult=1,count=1,label=name){
  for(let i=0;i<count&&r.hp>0&&live(e);i++)hurt(r,a,base*mult,label,e.uid);
  a.tag=label
 }
 function summon(strong){
  if(living(r).length>=3)return;
  r.squad=living(r);
  const ally=spawn(r,strong?elite(r):normal(r),...r.minion,strong?'elite':'mob');
  r.squad.unshift(r.squad.pop());a.summons.push(ally.uid)
 }
 const block=(target,n)=>{const value=ward(target,n);if(value)a.wards.push({uid:target.uid,value})};
 const disrupt=x=>{r.slow=Math.max(r.slow,x)};
 switch(k){
 case 'tea':case 'slipper':attack(c.power,c.hits,k==='tea'?'珍珠連發':'拖鞋快打');break;
 case 'tofu':attack();r.weak=c.weaken;break;
 case 'bag':{const list=living(r).filter(x=>x!==e);block(list.length?weak(list):e,c.shield);attack();break}
 case 'bike':base*=1+Math.min(10,e.age)*c.grow;attack(1,rand(r)<Math.min(c.cap,t*c.follow*mode(r).proc)?2:1,'油門催落去');break;
 case 'claw':r.mana=Math.max(0,r.mana-Math.min(12-r.drained,R(c.steal*mode(r).proc)));r.drained=12;attack(1,1,'夾走能量');break;
 case 'lion':if(t%2)block(e,c.shield);attack();break;
 case 'worker':attack();block(e,(c.shield+(third?c.stack:0))*(l?c.mult:1));break;
 case 'light':attack(e.age%3?1:c.green,1,describe(e,r));break;
 case 'shrine':attack(c.power,1,'巡遊');if(++e.bar>=3){e.bar=0;attack(c.burst,1,'神轎衝撞')}if(third)summon(false);break;
 case 'cake':if(third)disrupt(c.jam);attack((l?c.rage:1)*(l&&third?c.burst:1),1,third?'酥皮風暴':'爆漿');break;
 case 'sugar':
  recover(e,c.heal);base*=1+Math.floor(t/3)*c.grow;attack();if(e.sugarBurst){attack(e.sugarBurst*c.extra,1,'糖漿引爆');e.sugarBurst=0}
  r.syrup=Math.min(c.limit,r.syrup+1);break;
 case 'fish':attack(c.power,c.hits[l],'魚刺連打');r.dots.bleed=[3,base*c.bleed,'流血'];break;
 case 'wind':attack(third?c.burst:1,1,'落山風');e.bar=third?0:e.bar+1;break;
 case 'cactus':recover(e,c.heal);if(third)block(e,c.shield);attack();break;
 case 'train':base*=1+(++e.bar)*c.step;if(third)block(e,c.shield);attack(e.bar===c.limit?c.burst:1,1,'列車進站');if(e.bar>=c.limit)e.bar=0;break;
 case 'sentry':attack(l?c.rage:1);if(third)summon(true);break;
 case 'tower':
  if(!phase){attack(c.power,1,'高樓震擊');if(third)for(const x of living(r))if(x!==e)block(x,c.aid)}
  else{base*=c.rage+e.age*c.grow;attack(c.fire,c.hits,'煙火連射');if(third)attack(c.burst,1,'跨年大爆發')}
  break;
 case 'sun':base*=(night(r)?c.night:c.day)*(1+c.grow*e.age);attack(third?c.burst:1,1,'太陽耀斑');r.dots.burn=[2,base*c.burn,'灼燒'];break;
 case 'moon':block(weak(living(r)),c.shield*(night(r)?c.night:1));if(third)for(const x of living(r))recover(x,c.heal*(night(r)?c.night:c.day));attack(.65,1,'月光');break;
 case 'eclipse':{
  base*=c.rage+c.grow*e.age;attack(c.power,1,'日月雙擊');const before=r.hp;attack(c.power,1,'月之汲取');
  recover(e,(before-r.hp)*c.siphon/e.max);
  if(third){attack(c.burst,1,'日蝕');r.field=2;recover(e,c.heal)}break
 }
 case 'dome':{
  if(get(r,'left'))base*=1+F.left.rules.amp;
  if(get(r,'right'))block(e,F.right.rules.shield);
  e.bar=Math.min(100,e.bar+c.charge[phase]);base*=1+e.bar*c.amp;
  if(phase===2)base*=c.rage+e.age*c.grow;
  if(e.bar>=100){attack(c.burst[phase],1,'音浪爆發');e.bar=0}
  else if(!phase)attack(c.power,1,'暖場');else attack(c.pulse,c.hits,'全場嗨起來');break
 }
 case 'island':{
  const f=island(e);
  if(f===3){recover(e,c.regen);if(t%2)disrupt(c.jam/2);attack(c.rage*(third?c.burst:1),1,third?'群島共鳴':'群島浪潮')}
  else{if(f===1)block(e,c.rock);if(f===2){recover(e,c.heal);disrupt(c.jam)}attack(c.power[f],1,['季風','岩石碎裂','藍眼淚'][f])}break
 }
 case 'peak':{
  if(phase===0){
   hurt(r,a,r.max*c.heat,'硫磺迷霧',e.uid,true);e.bar+=c.charge;attack(e.bar>=100?c.vent:1,1,e.bar>=100?'地熱噴發':'火山岩');if(e.bar>=100)e.bar=0
  }else if(phase===1){
   recover(e,c.heal);if(third)block(e,c.trees);base*=1+Math.floor(t/4)*c.root;attack(c.power,c.petals,'櫻花飛舞')
  }else if(phase===2){
   e.bar++;attack(third?c.storm+e.bar*c.cold:1,1,third?'暴風雪':'寒冷');if(third)e.bar=0
  }else if(phase===3){
   base*=c.rage+e.age*c.grow;attack(third?c.slide:1,1,third?'山崩地裂':'巔峰重擊')
  }else{
   const f=env(e);if(f===0)hurt(r,a,r.max*c.heat,'硫磺',e.uid,true);
   if(f===1)recover(e,c.heal);
   base*=c.finalRage+e.age*c.finalGrow+(f===3?c.grow:0);
   if(third)attack(c.quake,1,'山河震撼');
   if(t%5===0)attack(c.blast,c.judgment,'萬山審判');
   if(!third&&t%5)attack(1,1,'萬山歸一')
  }break
 }
 case 'classic':{
  const z=C.classic[e.id]||{};
  if(t%2===0){base=(base+(z.even||0))*(z.evenMult||1);if(z.regen)recover(e,z.regen/e.max)}
  if(t===1)base+=z.rush||0;
  if(third)base=(base+(z.third||0))*(z.burst||1);
  if(pct(e)<=.5)base*=z.low||1;
  attack();if(r.theme===10)hurt(r,a,5,'餘震',e.uid,true);
  if(r.skills[6])absorb(r,e,8*r.skills[6],a);
  break
 }
 default:attack()
 }
 if(r.difficulty===2&&e.role==='elite'&&third)attack(.6,1,'精英突襲');
 e.age++;e.ret=e.ref=e.extra=0
}
function enemy(r,a){
 r.weak=r.slow=r.drained=0;r.field=Math.max(0,r.field-1);
 for(const dot of Object.values(r.dots))if(dot[0]>0){hurt(r,a,dot[1],dot[2],0,true);dot[0]--}
 for(const e of living(r)){
  if(r.hp<=0)break;
  mob(r,e,a)
 }
 if(r.enemy.round>=T.turnLimit&&r.hp>0)hurt(r,a,r.hp+r.shield,'鏖戰超時',0,true);
 endTurn(r);r.enemy.round++;r.enemy.playerTurn=true
}
function endTurn(r){
 r.forceTurns=Math.max(r.nextForce||0,(r.forceTurns||0)-1);r.nextForce=0;
 r.boostTurns=Math.max(r.nextBoost||0,(r.boostTurns||0)-1);r.nextBoost=0;
 r.combo=0
}
function step(r){
 const a={player:r.enemy.playerTurn,round:r.enemy.round,tag:'',hits:[],incoming:[],phases:[],summons:[],deaths:[],wards:[],damage:0,taken:0,heal:0,ward:0,block:0};
 if(a.player)player(r,a);else enemy(r,a);
 sync(r);a.combo=r.combo;a.high=r.high;a.speed=speed(r.combo);a.total=r.damage02;
 if(!r.enemy.hp||r.hp<=0){r.chain=null;if(a.player)endTurn(r)}
 return a
}
const api={C,mode,plan,init,setup,spawn,legacy,migrate,sync,step,living,live,dodge,restore,absorb,merge,meter,describe,speed,comboPct,night,env,island};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TripBattle=api
})(globalThis);


;
