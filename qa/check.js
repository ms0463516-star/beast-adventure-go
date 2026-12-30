'use strict';
// Framework-free regression tests against the same rules used on the device.
const f=require('../game/engine.js'),assert=require('node:assert/strict');
const copy=x=>JSON.parse(JSON.stringify(x));
let state=87652929;
const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
const freq=[0,0,0,0],exact=[0,0,0,0],events=new Set(),skills=new Set(),foes=new Set(),divine=new Set();
let days=0,total=0,battles=0,wins=0,losses=0,saves=0,skillWins=0,skillLevel=0,baseLevels=0,rerolls=0,casts=0;
for(let j=0;j<10000;j++)exact[f.tier(j/10000)]++;
assert.deepEqual(exact,[8000,1000,500,500]);
assert.deepEqual(f.routes.map(x=>x.days),[20,22,24,26,28,30,0,25,26,27,28,29,30]);
assert.equal(f.start(f.fresh(),1,20,1),undefined);
for(let route=0;route<=12;route++)for(let n=0;n<240;n++){
 let p=f.fresh();p.open=12;p.weapon=n%6;p.pal=Math.floor(n/6)%6;p.aid=(p.pal+1+Math.floor(n/36)%5)%6;
 p.arsenal[p.weapon]=1+(n%4);p.pets[p.pal]=1+Math.floor(n/3)%5;
 p.xp=n%5*300;
 const oldxp=p.xp;
 let seed=(rng()*4294967295)>>>0;
 assert(f.setStyle(p,p.weapon*2+Math.floor(n/6)%2));
 f.start(p,route,5,seed);
 let day=0,lastEncounter=0,steps=0,levels=0,chosen=0;
 assert.equal(p.run.days,f.routes[route].days);
 while(p.run){
  assert(++steps<5500,'run did not end');
  if(rng()<.05){const back=f.migrate(copy(p));assert.deepEqual(p,back);p=back;saves++}
  let r=p.run;
  assert(r.hp>0&&r.hp<=r.max&&r.def>=0&&r.atk>0);
  if(r.day!==day){
   days++;assert.equal(++day,r.day);
   freq[r.grade]++;events.add(r.scene);const sc=f.scenes[r.scene];
   assert.equal(sc.grade||0,r.grade);
   assert(sc.route===undefined||sc.route===route);
   if(r.grade===2)assert.equal(r.daily,'平安度過，沒有額外收穫');
   if(r.grade===1)assert.equal(r.source,'god');
  }
  if(r.mode==='event'){
   const possible=f.scenes[r.scene].opts.flatMap((o,i)=>f.permitted(r,o)?[i]:[]);
   assert(possible.length>0);assert(f.choose(p,possible[Math.floor(rng()*possible.length)]));
  }else if(r.mode==='fight'){
   if(r.day!==lastEncounter){
    assert([2,3].includes(r.day-lastEncounter));
    lastEncounter=r.day;battles++;foes.add(r.enemy.id);
    if(!r.days)assert.equal(r.enemy.boss,r.day%5===0);
    if(r.days===r.day)assert(r.enemy.boss);
   }
   const mana=r.mana,count=r.casts,attacks=r.attacks;
   if(r.hp<=r.max-35&&rng()<.45)f.eat(p);
   const a=f.hit(p);
   assert(r.mana>=0&&r.mana<=f.manaMax);
   assert.equal(r.attacks,attacks+Number(a.player));
   assert.equal(r.casts,count+(a.burst?1:0));
   assert.equal(r.mana,mana+Number(a.player)-(a.burst?f.manaMax:0));
   if(a.burst){assert(a.player&&mana>=2);casts++}
   if(a.player&&!a.burst&&mana>=2)assert.equal(a.hits.at(-1).hp,0);
   if(a.player){assert(a.hits.length>0);assert.equal(a.hits.reduce((sum,h)=>sum+h.value,0),a.damage)}
   if(a.outcome==='win'){
    if(p.run)assert.equal(r.source,'victory'); // 破關直接結算，不再選技能
    if(r.won===1&&r.weapon===0)assert.equal(r.drops.length,1);
   }
  }else if(r.mode==='skill'){
   if(r.source==='victory'){chosen++;skillWins++}
   if(r.source==='level'){levels++;skillLevel++}
   if(r.source==='god'){
    assert.deepEqual(r.cards,[f.styleOf(r).god,33,34]);
    assert.equal(f.reroll(p),false);divine.add(r.cards[0]);
   }else if(r.rerolls&&rng()<.15){
    const before=[...r.cards];assert(f.reroll(p));rerolls++;
    assert(r.cards.every(id=>!before.includes(id)));
   }
   assert.equal(new Set(r.cards).size,3);
   for(const i of r.cards){
    assert(f.skills[i]);skills.add(i);
    assert(i<15||i>=33);
    const m=f.styleMeta(i);
    if(m){assert.equal(m.flow,r.style);assert(!r.final);if(!m.god)assert(r.skills[i]<m.limit)}
    if(f.petCard.includes(i))assert.equal(i,f.petCard[r.pal]);
   }
   assert(f.choose(p,Math.floor(rng()*3)));
  }else{assert.equal(r.mode,'rest');f.next(p)}
 }
 total++;
 const r=p.last;baseLevels+=r.level-1;
 assert(levels<=r.level-1);assert(chosen<=r.won); // 破關後待選技能自動結算，不再手動選
 assert(p.xp>oldxp&&p.ore>0&&p.berry>0&&p.piece>0);
 assert(r.drops.every(i=>p.arsenal[i]===1));
 if(r.status==='win'){
  wins++;assert.equal(r.done,r.days);assert.equal(r.day,lastEncounter);
  assert(r.first);assert.equal(r.milestone,r.route%2===1);
  assert(p.legacy.length);
 }else{assert.equal(r.status,'loss');losses++}
 const before=copy(p);f.settle(p,'win');assert.deepEqual(before,p)
}
assert.equal(events.size,f.scenes.length);assert.equal(foes.size,12);assert.equal(divine.size,12);assert.equal(skills.size,f.skills.length-18);
assert(losses>0&&wins>0&&casts>0&&rerolls>0&&saves>0);assert(baseLevels>=skillLevel);
console.log('PASS',JSON.stringify({total,days,battles,wins,losses,saves,casts,skillWins,skillLevel,rerolls,freq,events:events.size,foes:foes.size,abilities:skills.size}));
