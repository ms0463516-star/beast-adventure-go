'use strict';
const assert=require('node:assert/strict'),f=require('../game/engine.js');
const copy=x=>JSON.parse(JSON.stringify(x));
function prep(id,pet,support=-1){
 const p=f.fresh();p.weapon=id;p.arsenal[id]=1;assert(f.setPair(p,pet,support));
 f.start(p,0,null,3729);
 const r=p.run;
 while(r.mode!=='fight'){
  if(r.mode==='rest')f.next(p);
  else f.choose(p,r.mode==='event'&&!f.permitted(r,f.scenes[r.scene].opts[0])?1:0)
 }
 // This suite keeps the V0.5 deck to check in-progress adventures.
 delete r.style;r.skills.fill(0);r.hp=900;r.atk=22;r.max=1200;
 r.enemy={id:3,hp:4000,max:4000,atk:30,boss:true,round:1,playerTurn:true};
 return p
}
const kinds=['wind','wave','meteor','volley','dragon','flare'];

let pairs=0;
for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(let support=-1;support<6;support++){
 if(j===support)continue;
 const p=prep(i,j,support),r=p.run,base=f.weapons[i].base;
 assert(!f.equipWeapon(p,i));assert(!f.setPair(p,j,support));assert(!f.train(p,'ore',i));
 r.skills[base+2]=1;r.skills[base]=1;r.skills[base+1]=1;r.skills[f.petCard[j]]=1;
 const start=copy(p);
 for(let n=1;n<=6;n++){
  const a=f.hit(p);assert(a.player);assert.equal(!!a.burst,n%3===0);
  assert(a.hits.some(h=>h.source===j&&h.kind===f.petKind[j]));
  if(n===1)assert(a.hits.some(h=>h.kind===kinds[i]));
  assert.equal(r.mana,n%3);
  if(a.burst&&support>=0){
   assert.equal(a.assist,support);
   if(support===2)assert(a.aidHeal>0);
   else if(support===3)assert.equal(a.aidShield,14);
   else assert(a.hits.some(h=>h.source===support));
  }else assert.equal(a.assist,undefined);
  const enemy=f.hit(p);
  assert.equal(r.mana,n%3);assert(!enemy.player&&!enemy.guard);
  if(i===1)assert.equal(enemy.reflect,20);
  if(support===4&&n%3===0)assert.equal(enemy.chill,10);
 }
 assert.equal(r.casts,2);assert.equal(r.attacks,6);
 for(let n=0;n<12;n++)f.hit(start);
 assert.deepEqual(p,start);
 pairs++
}
assert.equal(pairs,216);
const q1=prep(0,0,1),e=q1.run.enemy,r1=q1.run;
e.hp=1;r1.mana=2;
assert.equal(f.hit(q1).burst,false);assert.equal(r1.mana,3);
while(q1.run.mode!=='fight'){
 const r=q1.run;
 if(r.mode==='rest')f.next(q1);
 else f.choose(q1,r.mode==='event'&&!f.permitted(r,f.scenes[r.scene].opts[0])?1:0)
}
assert.equal(r1.mana,3);const first=f.hit(q1);assert(first.burst);assert.equal(r1.mana,1);
const from4=prep(1,1);from4.v=4;from4.pets=[4,5,6];from4.run.charge=2;from4.run.skills.length=35;
from4.run.super=false;from4.run.engaged=true;
for(const obj of [from4,from4.run]){delete obj.aid;delete obj.mana;delete obj.attacks;delete obj.casts}
const original=copy(from4),converted=f.migrate(from4);
assert.deepEqual(original,from4);assert.equal(converted.run.mana,2);assert.deepEqual(converted.pets,[4,5,6,1,1,1]);
assert.equal(converted.run.day,from4.run.day);assert.deepEqual(converted.run.enemy,from4.run.enemy);assert(converted.run.engaged);assert(f.hit(converted).burst);
from4.run.super=true;assert.equal(f.migrate(from4).run.mana,3);
assert(!f.setPair(f.fresh(),4,4));assert(!f.setPair(f.fresh(),-1,2));assert(!f.setPair(f.fresh(),1,7));
const p=f.fresh();assert(!f.equipWeapon(p,1));p.piece=10;assert(f.equipWeapon(p,1));assert.equal(p.piece,0);
const old=f.nextLevel(p);p.ore=60;p.berry=60;
for(let i=1;i<10;i++){assert(f.train(p,'ore',1));assert(f.train(p,'berry',2))}
assert.equal(p.ore,6);assert.equal(p.berry,6);assert.equal(f.nextLevel(p).atk,old.atk+27);
assert(!f.train(p,'ore',1));assert(!f.train(p,'berry',2));
const legacy={v:3,gear:[2,3,1],balance:32,stamps:5,pal:1,album:[1,3],run:{gold:54,stamps:2}};
const keep=copy(legacy),m=f.migrate(legacy);
assert.deepEqual(keep,legacy);assert.deepEqual(m.gear,[2,3,1]);assert.equal(m.balance,86);assert.equal(m.stamps,7);
assert(!m.run&&m.open===0&&m.v===6);
const q=f.fresh();
for(let route=0;route<6;route++){
 assert(f.accessible(q,route));if(route<5)assert(!f.accessible(q,route+1));
 const r=f.start(q,route,0,123*route+1);
 r.max=r.hp=10000;r.atk=500;
 while(q.run){
  if(r.mode==='fight')f.hit(q);else if(r.mode==='rest')f.next(q);
  else f.choose(q,r.mode==='event'&&!f.permitted(r,f.scenes[r.scene].opts[0])?1:0)
 }
 assert.equal(q.last.status,'win');assert.equal(q.open,route===5?7:route+1);
 assert.equal(q.last.milestone,route%2===1)
}
assert(q.legacy.length);const r=f.start(q,1,0,356);r.atk=500;r.hp=r.max=10000;
while(q.run){if(r.mode==='fight')f.hit(q);else if(r.mode==='rest')f.next(q);else f.choose(q,r.mode==='event'&&!f.permitted(r,f.scenes[r.scene].opts[0])?1:0)}
assert(!q.last.milestone&&!q.last.first);
console.log('PASS 216 party builds, full mana rollover, V0.4 live battle migration, 6 ultimate effects, crafting, upgrade limits, V0.3 migration, 6 sequential clears and replay rewards.');
// Joining an in-progress fight, changing speed and skipping must agree on every roll.
let comparisons=0;
for(let w=0;w<6;w++)for(let j=0;j<6;j++)for(let help=-1;help<6;help++){
 if(j===help)continue;
 const p=prep(w,j,help),r=p.run;
 r.mana=(w+j)%3;r.skills[f.weapons[w].base+2]=1;
 r.skills[f.petCard[j]]=1;r.enemy.max=r.enemy.hp=650;r.enemy.atk=16;
 const until=(w+j+help+1)%5;
 for(let x=0;x<until&&p.run?.mode==='fight';x++)f.hit(p);
 const reference=copy(p);
 for(let x=0;x<600&&reference.run?.mode==='fight';x++)f.hit(reference);
 assert.notEqual(reference.run?.mode,'fight');
 for(let s=1;s<=3;s++){
  const saved=f.migrate(copy(p));saved.speed=s;
  f.finishBattle(saved);saved.speed=p.speed;assert.deepEqual(saved,reference);
  f.finishBattle(saved);assert.deepEqual(saved,reference);
  comparisons++;
 }
}
console.log('PASS',comparisons,'skip / resume / speed state comparisons.');
