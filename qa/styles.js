'use strict';
const f=require('../game/engine.js'),assert=require('node:assert/strict');
const copy=x=>JSON.parse(JSON.stringify(x));
const active=f.styles;
assert.equal(active.length,12);
assert.equal(new Set(active.map(q=>q.ultimate)).size,12);
const own=new Set();
active.forEach((s,i)=>{
 assert.equal(s.weapon,Math.floor(i/2));
 for(const id of [...s.cards,s.god]){
  assert(!own.has(id));own.add(id);assert.equal(f.styleMeta(id).flow,i);
  assert.equal(f.divine(id),id===s.god)
 }
});
assert.equal(own.size,61);
let groups=0,trials=0,comparisons=0;
for(const s of active)for(let pet=0;pet<6;pet++)for(let aid=-1;aid<6;aid++){
 if(aid===pet)continue;
 groups++;
 for(const mode of [0,1,2,3]){
  const p=f.practice(s.id,pet,aid,mode),r=p.run;
  assert.equal(f.styleOf(r),s);
  assert.equal(r.weapon,s.weapon);assert(!f.setStyle(p,s.id^1));
  assert.equal(f.burstName(r),mode>=2?s.ultimate:f.weapons[s.weapon].burst);
  let turns=0,casts=0;
  while(r.mode==='fight'){
   const a=f.hit(p);
   if(a.player){
    turns++;assert(a.hits.length);assert.equal(r.mana,turns%3);
    assert(a.hits.every(h=>Number.isInteger(h.value)&&h.value>0&&h.hp>=0));
    assert.equal(a.damage,a.hits.reduce((a,h)=>a+h.value,0));
    if(a.burst){
     casts++;assert.equal(turns,3);
     if(mode>=2){
      assert.equal(a.godName,s.ultimate);
      const hits=a.hits.slice(a.godIndex,a.godEnd);
      assert(hits.length>0);assert.equal(hits.reduce((a,h)=>a+h.value,0),a.godDamage);
      if(s.id===0)assert.equal(hits.filter(h=>h.blade&&!h.echo).length,33);
      if(mode===3&&s.id===0){assert(a.procRolls>=33);assert(a.extraHeal>=99);assert(a.extraProcs>0)}
      if(s.id===1)assert.equal(hits.length,1)
     }else assert.equal(a.godName,undefined)
    }
   }
   assert(turns<=3)
  }
  assert.equal(casts,1);assert.equal(turns,3);assert.equal(p.xp,0);
  assert.equal(r.mode,'practiceEnd');trials++
 }
 const live=f.practice(s.id,pet,aid,2),r=live.run;
 delete r.practice;
 r.skills[7]=2;r.skills[9]=1;r.skills[10]=1;r.skills[f.petCard[pet]]=1;
 r.enemy.max=r.enemy.hp=2400;r.enemy.atk=36;r.day=5;
 r.mana=2;
 const cast=f.hit(live);
 assert(cast.burst);assert.equal(r.mana,0);
 if(s.id===0)assert(cast.procRolls>=33);
 const ref=copy(live);
 while(ref.run?.mode==='fight')f.hit(ref);
 for(let mult=1;mult<=3;mult++){
  const saved=f.migrate(copy(live));saved.speed=mult;f.finishBattle(saved);saved.speed=ref.speed;
  assert.deepEqual(saved,ref);comparisons++
 }
}
function boss(id){
 const p=f.practice(id,2,-1,0),r=p.run;r.mana=2;r.atk=100;
 r.max=r.hp=4000;r.enemy.max=r.enemy.hp=1000000;
 r.skills[active[id].god]=1;r.seed=5921;
 return p
}
const a=boss(0),r=a.run;
r.skills[9]=1;r.skills[10]=1;r.skills[active[0].cards[2]]=1;r.skills[active[0].cards[4]]=1;
r.hp=10;r.mist=900;
const s=f.hit(a),blades=s.hits.slice(s.godIndex,s.godEnd).filter(h=>h.blade);
assert.equal(s.procRolls,33);assert.equal(blades.length,33);
assert(s.extraProcs>0&&s.extraProcs<33);assert.equal(s.extraHeal,99);
assert.equal(r.attacks,1);assert.equal(r.casts,1);assert.equal(r.mana,0);
assert.equal(r.enemy.edge,6);assert.equal(r.enemy.waves,34);
const total=s.hits.filter(h=>h.blade).reduce((a,h)=>a+h.value,0);
assert.equal(r.shield,Math.floor((900+total)/1000));assert.equal(r.mist,(900+total)%1000);
const z=boss(1),sh=f.hit(z);
assert.equal(sh.godEnd-sh.godIndex,1);assert.equal(sh.godDamage,1500);
const w=boss(1);w.run.skills[active[1].cards[2]]=1;
const flash=f.hit(w);assert.equal(flash.godDamage,1950);assert.equal(w.run.enemy.flashes,2);
w.run.enemy={id:3,hp:3000,max:3000,round:1,playerTurn:true,atk:20};
w.run.mana=2;w.run.seed=5921;assert.equal(f.hit(w).godDamage,1950);
const below=boss(9);below.run.enemy.hp=10000;assert.equal(f.hit(below).godDamage,1800);
const first=f.fresh();assert(!f.setStyle(first,2));assert(!f.setStyle(first,12));assert(f.setStyle(first,1));
assert.equal(f.current(first).id,1);assert.equal(f.start(first,0,0,25).style,1);
const old=copy(first);
old.v=5;delete old.styles;delete old.run.style;
old.run.skills.length=38;old.run.skills[17]=1;old.run.cards=[15,12,5];old.run.mode='skill';old.run.source='victory';
const older=copy(old),converted=f.migrate(old);
assert.deepEqual(old,older);assert.deepEqual(converted.run.cards,older.run.cards);assert.equal(converted.run.skills[17],1);
assert.equal(f.styleOf(converted.run),undefined);assert(f.choose(converted,0));
assert.equal(converted.run.skills[15],1);f.settle(converted,'retire');
assert(f.setStyle(converted,1));assert.equal(f.start(converted,0,0,2).style,1);
for(const spec of active){
 const q=f.fresh();q.arsenal[spec.weapon]=1;
 f.setStyle(q,spec.id);
 const r=f.start(q,0,0,2281);r.hp=r.max=2000;r.atk=120;
 let pity=false;
 for(let i=0;i<150&&q.run&&r.day<=12;i++){
  if(r.mode==='fight')f.finishBattle(q);
  else if(r.mode==='rest')f.next(q);
  else if(r.mode==='event')f.choose(q,0);
  else{
   if(r.source==='victory'&&r.bosses===2&&r.enemy.boss){
    assert.equal(r.cards[0],spec.god);assert(f.choose(q,0));assert(r.obtained.includes(spec.god));
    pity=true;break
   }
   f.choose(q,r.source==='god'?1:0)
  }
 }
 assert(pity)
}
console.log('PASS',groups,'party builds,',trials,'three-round tests,',comparisons,'saved / skipped comparisons, 33 independent procs, 0.1% shield carry, 1500% one-hit, 30% same-target chain, all 12 boss offers and V0.5 pending cards.');
// Reproduce the example in the player guide using the same two pets and initial stats.
for(const [id,mode,damage,count,peak,procs] of [[0,2,800,43,38,0],[1,2,940,7,784,0],[0,3,956,56,38,13],[1,3,952,8,784,1]]){
 const p=f.practice(id,0,2,mode),r=p.run;
 let result=0,hits=0,star=0,high=0;
 while(r.mode==='fight'){
  const a=f.hit(p);
  if(a.player){result+=a.damage;hits+=a.hits.length;high=Math.max(high,...a.hits.map(h=>h.value));star+=(a.extraProcs||0)+Number(!!a.primaryProc)}
 }
 assert.deepEqual([result,hits,high,star],[damage,count,peak,procs])
}
console.log('PASS trial results in the field guide for both sword styles and on-hit cards.');
