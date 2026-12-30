'use strict';
const f=require('../game/engine.js');
function simulate(level,chapter,seed,style,partner=0){
 const weapon=Math.floor(style/2);
 const p=f.fresh();p.open=12;p.pal=seed%6;p.aid=partner?(p.pal+1+Math.floor(seed/36)%5)%6:-1;p.weapon=weapon;p.arsenal[weapon]=1+Math.min(9,Math.floor(level/2));p.pets[p.pal]=p.arsenal[weapon];p.gear=p.gear.map((_,i)=>Math.min(i===2?4:5,Math.floor(level/3)));p.xp=level*100;
 f.setStyle(p,style); f.start(p,chapter,0,seed*73197823);let random=(seed*137)>>>0,rand=()=>((random=(Math.imul(1664525,random)+1013904223)>>>0)/4294967296);
 while(p.run){
 const r=p.run;
 if(r.mode==='rest')f.next(p);
 else if(r.mode==='fight'){
  if(r.hp<=r.max-35)f.eat(p);
  f.hit(p);
 }else if(r.mode==='event')f.choose(p,f.permitted(r,f.scenes[r.scene].opts[0])&&rand()<.5?0:1);
 else if(r.mode==='skill')f.choose(p,Math.floor(rand()*3));
 }
 return +(p.last.status==='win')
}
for(const partner of [false,true])for(const levels of [[0,0,0,0,0,0],[0,1,2,3,4,5].map(i=>i*3)]){
 let list=levels.map((l,i)=>{let n=0;for(let k=1;k<=300;k++)n+=simulate(l,i,k,Math.floor(k/6)%12,partner);return Math.round(n/3)});
 console.log('Permanent levels gained',levels,'With support',partner,'Wins (%)',list)
}
