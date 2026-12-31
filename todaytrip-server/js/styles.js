/* Each attack style has a built-in conversion, a pool of upgrades and a full-mana finisher.
   IDs 0..37 in engine.js are stable, including the V0.5 deck for runs already in progress. */
(function(root){
'use strict';
const book=[];
function add(name,idea,tint,base,core,ultimate,detail,deck){
 book.push({id:book.length,weapon:Math.floor(book.length/2),name,idea,tint,base,core,ultimate,detail,deck})
}
add('劍氣流','多段追斬','#007f79','飛刃','普攻化為劍氣。每道劍氣都能觸發普攻特效。','原子劍氣斬','連發 33 道劍氣，每道 45% 攻擊，逐道判定暴擊、追擊與吸血。',[
 ['迴風','每道劍氣有 15% 機率追加一次普攻。追擊不會再追擊。',3],
 ['鋒芒','劍氣傷害 +25%。',3],
 ['劍勢','每命中 5 道劍氣，這場戰鬥攻擊力 +5%，可累加。',1],
 ['飲露','吸取劍氣實際傷害的 6% 回復生命。',3],
 ['凝氣成盾','劍氣實際傷害的 0.1% 轉為護盾，零頭留到下場。',1]
]);
add('一閃流','鎖定單體','#7d469e','拔刀','普攻化為一閃，集中力量斬出 115% 傷害。','雷鳴一閃','一刀打出普攻的 1500%。可暴擊，享有一閃增傷、連擊與吸血。',[
 ['汲血','吸取一閃實際傷害的 10% 回復生命。',3],
 ['斷空','一閃傷害 +25%。',3],
 ['鎖心','連續命中同一敵人，每刀再加 30% 傷害。換敵人歸零。',1],
 ['見切','一閃暴擊時，獲得 8 點護盾。',3]
]);
add('堡壘流','存盾猛撞','#116f9e','築牆','普攻變盾撞，攻擊前加 5 點護盾，再附加現有護盾 20% 的傷害。','潮汐要塞','加 30 點護盾，再打出 500% 攻擊加現有護盾的 4 倍傷害。保留護盾。',[
 ['疊甲','每次盾撞多加 5 點護盾。',3],
 ['堅壁','開場多 15 點護盾。',3],
 ['重壓','盾撞額外附加現有護盾 25% 的傷害。',3],
 ['修補','每次放絕招時，回復生命上限的 8%。',3]
]);
add('荊棘流','受擊反攻','#307449','刺盾','普攻長出荊棘。本場每次普攻使反彈傷害再加 3 點。','萬棘回潮','打出 700% 攻擊，再把本場累積反彈傷害的 4 倍打回去。',[
 ['倒刺','每次反彈多打 8 點。',3],
 ['借力','反彈附加敵人這一擊防禦前傷害的 40%。',3],
 ['回春','每次反彈回復 4 點生命。',3],
 ['硬殼','護盾吸收傷害時，該次反彈再加 12 點。',3]
]);
add('震波流','層層餘震','#a84126','地鳴','普攻引發一道 35% 攻擊的震波。每 3 回合再加一道。','地心裂變','連打 8 道震波，每道 110% 攻擊，並觸發震波特效。',[
 ['雙震','每回合多一道普通震波。',2],
 ['餘威','所有震波傷害 +30%。',3],
 ['岩衣','每道震波獲得 2 點護盾。',3],
 ['斷層','每 3 道震波追加 80% 攻擊的碎岩。',2]
]);
add('蓄力流','第三錘爆發','#8a4789','熔爐','每次普攻蓄 1 層熱力。第 3 錘消耗 3 層，傷害變為 250%。','落日熔星','落下一顆 800% 攻擊的隕石。與第三錘同回合時提高至 1600%。',[
 ['淬火','第三錘額外造成 100% 攻擊的傷害。',3],
 ['爐甲','前兩錘各給 7 點護盾。',3],
 ['引爆','第三錘暴擊率 +25 個百分點。',3],
 ['回火','第三錘回復生命上限的 10%。',2]
]);
add('連射流','箭數疊加','#127857','速射','每次普攻追加 2 支短箭，每支 20% 攻擊，各自判定暴擊。','萬羽穿雲','連射 18 支短箭，每支 50% 攻擊，逐箭判定暴擊。',[
 ['加弦','每次普攻多 1 支短箭。',3],
 ['銳羽','短箭傷害 +30%。',3],
 ['流矢','短箭暴擊可追加一箭，傷害為攻擊的 25%。',2],
 ['箭幕','每射出 5 支短箭獲得 6 點護盾。',3]
]);
add('靈獸流','主寵協擊','#804d94','獸印','普攻留下 1 枚獸印。每枚獸印讓主寵每段攻擊多打 4 點。','群星獸巡','主寵發動 4 次協擊，每次造成 200% 攻擊加本回合主寵招式傷害。',[
 ['夥伴之絆','主寵每段攻擊傷害 +35%。',3],
 ['獸爪','每枚獸印讓主寵每段再多打 2 點。',3],
 ['護主','主寵每回合獲得 5 點護盾。',3],
 ['合拍','每次放絕招，追加一發 120% 攻擊的獸箭。',3]
]);
add('破甲流','破防追刺','#a9422f','鑿甲','普攻疊 1 層破甲，每層使本次與之後的主刺增傷 10%，最多 5 層。','蒼龍破城','貫穿 5 次，每次 130% 攻擊，每層破甲再提升 20%。',[
 ['穿透','第一刺額外疊 1 層破甲。',3],
 ['裂隙','每層破甲再使主刺增傷 8%。',3],
 ['龍爪','達 3 層起，每回合追加 60% 攻擊的追刺。',3],
 ['卸甲','每層破甲使敵人下次攻擊降低 1 點。',2]
]);
add('處決流','殘血收割','#902c50','獵心','普攻依敵人已損生命比例增傷，最多 +80%。','赤月終刺','一刺造成 800% 攻擊。敵方半血以下時提高至 1800%。',[
 ['追獵','敵人每損失 10% 生命，主刺再增傷 6%。',3],
 ['奪命','敵人半血以下時，普攻暴擊率 +25 個百分點。',3],
 ['血契','敵人半血以下時，主刺吸取實際傷害的 15%。',3],
 ['補刀','普攻後敵人剩 35% 生命以下，追刺 90% 攻擊。',3]
]);
add('灼燒流','引燃疊火','#ac3f20','火種','普攻疊 1 層火種，最多 8 層。每回合額外灼燒每層 12% 攻擊。','紅蓮引爆','引爆全部火種，造成 500% 攻擊加每層 180% 攻擊，之後清空。',[
 ['添柴','每次普攻多疊 1 層火種。',2],
 ['烈焰','每層灼燒多 10% 攻擊。',3],
 ['不滅','放基本絕招時加 2 層火種，學會神技後改成引爆時保留 2 層。',3],
 ['熱浪','至少 3 層火種時，敵人下一擊降低 5 點。',3]
]);
add('彈匣流','尾彈爆破','#6c4a9d','輪轉','每次普攻射 2 發，各 55% 傷害。每逢第 6 發為 220% 傷害的尾彈。','星軌掃射','掃射 12 發，每發 60% 攻擊，照常觸發尾彈。',[
 ['快裝','每次普攻再射 1 發。',2],
 ['燃芯','尾彈傷害多 100% 攻擊。',3],
 ['裝甲彈','每次尾彈獲得 7 點護盾。',3],
 ['濺射','每次尾彈再引爆 60% 攻擊的火花。',3]
]);
// The slots stay stable for saved cards. These descriptions match action() below.
Object.assign(book[6],{
 weapon:7,name:'連擊暴擊',idea:'一戳兩夾，逐次判定暴擊',tint:'#a24324',
 base:'快筷連戳',core:'戳一下再夾兩下。每次夾擊造成 20% 攻擊傷害，分別判定暴擊。',
 ultimate:'萬筷齊發',detail:'一口氣夾擊 18 次，每次造成 50% 攻擊傷害，可分別暴擊。',
 deck:[
  ['多夾一口','每次普攻再多夾一下，這一下也能暴擊。',1],
  ['筷尖特訓','每一下夾擊的傷害提高 30%，神技也有效。',1],
  ['暴擊加菜','夾擊暴擊時，再補戳一下，造成 25% 攻擊傷害。',1],
  ['五筷護身','每累積 5 次夾擊，獲得 6 點護盾。',1]
 ]
});
Object.assign(book[1],{
 weapon:8,name:'一擊爆發',idea:'把整疊現金砸在同一擊',tint:'#97600b',
 base:'整疊甩出',core:'把鈔票一次甩出，單擊造成 115% 傷害。滿魔力時把絕招併入這一擊。',
 ultimate:'鈔能力全開',detail:'滿魔力時改用整箱鈔票砸一次，造成 1500% 攻擊傷害，可暴擊。',
 deck:[
  ['現金回饋','每次甩鈔，回復實際傷害的 10%。',1],
  ['面額升級','每次甩鈔的傷害提高 25%，神技也有效。',1],
  ['加碼再押','同一場戰鬥中，每甩過一次鈔票，下一擊就多 30% 傷害。',1],
  ['金庫保全','甩鈔打出暴擊時，獲得 8 點護盾。',1]
 ]
});
Object.assign(book[0],{
 weapon:9,name:'吸血續戰',idea:'把敵人的能量吸回來',tint:'#12665b',
 base:'一口回甘',core:'吸取敵人能量，將實際傷害的 6% 轉成生命，未滿 1 點的部分會累積。',
 ultimate:'漩渦暢飲',detail:'連續汲取 33 次，每次造成 45% 攻擊傷害，可暴擊。只吸收敵人實際失去的生命。',
 deck:[
  ['免費續杯','每次汲取有 15% 機率再吸一口，追加的這口不會再觸發續杯。',1],
  ['加粗吸管','每次汲取傷害提高 25%，神技也有效。',1],
  ['越喝越順','每累積 5 口，這場戰鬥後續的汲取威力提高 5%。',1],
  ['加倍回甘','每次汲取額外回復實際傷害的 6%。',1],
  ['杯膜護盾','每汲取 1,000 點實際傷害，獲得 1 點護盾。',1]
 ]
});
const index=new Map();
function install(skills){
 for(const f of book){
  f.cards=f.deck.map(([name,desc,limit])=>{
   const id=skills.length;skills.push([name,desc,9,f.name]);index.set(id,{flow:f.id,limit});return id
  });
  f.god=skills.length;skills.push([f.ultimate,f.detail,10,'神級 ‧ '+f.name]);index.set(f.god,{flow:f.id,god:true})
 }
}
const active=r=>book[r?.style];
const current=(p,w=p.weapon)=>book[[6,1,0][w-7]]||book[p.styles?.[w]]||book[w===6?0:w*2];
const data=r=>active(r)?.cards.map(id=>r.skills[id])||[];
function equip(p,id,w=book[id]?.weapon){
 const f=book[id];if(p.run||!f||!Number.isInteger(id)||!(w>=7&&[6,1,0][w-7]===id)||!p.arsenal[w])return false;
 p.weapon=w;p.styles[w]=id;return true
}
function start(r){
 const e=r.enemy;
 if(r.style===2)r.shield+=15*data(r)[1];
 if(r.style===5)e.heat=0;
 if(r.style===11)e.shots=0
}
function rate(r){
 if(!r.enemy)return 0;
 if(r.style===5&&(r.enemy.heat||0)===2)return .25*data(r)[2];
 if(r.style===9&&r.enemy.hp*2<=r.enemy.max)return .25*data(r)[1];
 return 0
}
function thorns(r,a,raw){
 if(r.style!==3)return 0;
 const e=r.enemy,[spike,force,heal,shell]=data(r);
 const n=(e.thorn||0)+8*spike+Math.floor(.4*force*raw)+(a.shield?12*shell:0);
 a.thornHeal=4*heal;
 return n
}
function meter(r){
 const e=r.enemy;if(!e||!active(r))return '';
 if(r.alpha)return ['戳擊','甩鈔','汲取'][r.weapon-7]+'　'+(e.chain||0)+' 連擊 · 盾 '+r.shield;
 return [
 '劍氣 '+(e.waves||0)+' 道 ‧ 攻擊 +'+(e.edge||0)*5+'%',
 '一閃 '+(e.flashes||0)+' 刀 ‧ 下刀 +'+(data(r)[2]&&e.flashes?e.flashes*30:0)+'%',
 '護盾 '+r.shield+' 點','已反彈 '+(e.returned||0)+' 點','累計 '+(e.quakes||0)+' 道震波',
 '熱力 '+(e.heat||0)+' / 3','累計 '+(e.arrows||0)+' 支短箭','獸印 '+(e.seals||0)+' 枚',
 '破甲 '+(e.armor||0)+' / 5',e.hp*2<=e.max?'進入處決範圍':'敵人半血時強化',
 '火種 '+(e.fire||0)+' / 8','距尾彈 '+(6-(e.shots||0)%6)+' 發'
 ][r.style]
}

// Only the engine advances mana and takes a turn. All hits here are part of that same action.
function action(r,a,hit,roll,crit,triggerRoll){
 const f=active(r);if(!f)return null;
 const e=r.enemy,k=r.skills,t=e.round,j=f.id,[x,y,z,u,v]=data(r);
 const power=()=>r.atk*(1+.05*(e.edge||0));
 const pct=amount=>Math.max(1,Math.round(power()*amount/100));
 const god=!!k[f.god];
 let heat=false;
 function drain(actual,percent){
  const cents=(r.drainCents||0)+actual*percent;
  r.drainCents=cents%100;a.drain=(a.drain||0)+Math.floor(cents/100)
 }
 function mist(amount){
  const dust=(r.mist||0)+amount;
  r.shield+=Math.floor(dust/1000);r.mist=dust%1000
 }
 function slash(value,isCrit,echo=false,first=false){
  const actual=hit('blade',Math.max(1,Math.round(value*(1+y*.25))),-1,
   {blade:true,critical:isCrit,echo,label:echo?'續杯':first?'汲取':''});
  e.waves=(e.waves||0)+1;
  if(z&&e.waves%5===0)e.edge=(e.edge||0)+1;
  if(u)drain(actual,6*u);
  if(v)mist(actual);
  // The initial attack's on-hit effects are handled in engine.js. Round effects stay once per turn.
  if(!first){
   a.procRolls=(a.procRolls||0)+1;
   if(k[9]&&triggerRoll()<.5){hit('cross',12*k[9],-1,{proc:true});a.extraProcs=(a.extraProcs||0)+1}
   if(k[10])a.extraHeal=(a.extraHeal||0)+3*k[10];
   if(isCrit&&r.pal===0)a.petShocks=(a.petShocks||0)+1
  }
  if(x&&!echo&&(e.hp>0||a.commit)&&roll()<.15*x){
   a.echoes=(a.echoes||0)+1;
   const c=roll()<crit;
   slash(pct(c?200:100),c,true)
  }
 }
 function flash(value,c){
  const amount=hit('flash',Math.max(1,Math.round(value*(1+.25*y)*(1+.30*(e.flashes||0)*z))),-1,
   {critical:c,label:'甩鈔'});
  e.flashes=(e.flashes||0)+1;
  if(c)r.shield+=u*8;
  if(x)drain(amount,10*x)
 }
 function quake(n){
  hit('quake',pct(n*(1+.30*y)));e.quakes=(e.quakes||0)+1;r.shield+=2*z;
  if(u&&e.quakes%3===0)hit('crash',pct(80*u))
 }
 function arrow(n){
  const c=roll()<crit;
  hit('volley',pct(n*(1+.30*y)*(c?2:1)),-1,{critical:c});
  e.arrows=(e.arrows||0)+1;
  if(c&&z)hit('arrow',pct(25*z));
  if(e.arrows%5===0)r.shield+=6*u
 }
 function shot(n,c=false){
  e.shots=(e.shots||0)+1;
  if(e.shots%6){hit('bullet',Math.max(1,Math.round(n)),-1,{critical:c});return}
  hit('shell',pct(220+100*y)*(c?2:1),-1,{critical:c,label:'尾彈'});
  r.shield+=7*z;if(u)hit('flare',pct(60*u))
 }
 function normal(d){
  const strike=(kind,amount)=>hit(kind,Math.max(1,Math.round(amount)),-1,{critical:a.crit,label:f.base});
  switch(j){
   case 0:slash(d*(1+.05*(e.edge||0)),a.crit,false,true);break;
   case 1:flash(d*1.15,a.crit);break;
   case 2:r.shield+=5+5*x;strike('bash',d+r.shield*(.2+.25*z));break;
   case 3:e.thorn=(e.thorn||0)+3;strike('briar',d);break;
   case 4:strike('crash',d);break;
   case 5:
    e.heat=((e.heat||0)+1)%3;heat=!e.heat;
    if(heat)a.drain=Math.floor(r.max*.1*u);else r.shield+=7*y;
    strike(heat?'meteor':'crash',heat?d*(2.5+x):d);break;
   case 6:strike('arrow',d);break;
   case 7:e.seals=(e.seals||0)+1;r.shield+=z*5;strike('spirit',d);break;
   case 8:
    e.armor=Math.min(5,(e.armor||0)+1+(t===1?x:0));
    e.weaken=e.armor*u;strike('stab',d*(1+(.1+.08*y)*e.armor));break;
   case 9:{
    const h=1-e.hp/e.max;
    const actual=strike('pierce',d*(1+.8*h+.06*x*Math.floor(10*h+1e-8)));
    if(h>=.5&&z)drain(actual,15*z);
    break
   }
   case 10:
    e.fire=Math.min(8,(e.fire||0)+1+x);e.weaken=e.fire>=3?5*u:0;
    strike('burn',d);break;
   case 11:shot(d*.55,a.crit);break
  }
 }
 function awaken(){
  a.godIndex=a.hits.length;a.godName=f.ultimate;
  const before=a.damage;
  // A committed volley resolves as one move. Overkill cannot produce lifesteal or a second reward.
  a.commit=true;
  switch(j){
   case 0:
    for(let i=0;i<33;i++){
     const c=roll()<crit;
     slash(pct(c?90:45),c)
    }
    break;
   case 1:{const c=roll()<crit;flash(pct(c?3000:1500),c);break}
   case 2:r.shield+=30;hit('wave',pct(500)+4*r.shield);break;
   case 3:hit('briar',pct(700)+(e.returned||0)*4);break;
   case 4:for(let i=0;i<8;i++)quake(110);break;
   case 5:hit('meteor',pct(heat?1600:800));break;
   case 6:for(let i=0;i<18;i++)arrow(50);break;
   case 7:break; // The spirit volley follows this round's actual pet attacks.
   case 8:for(let i=0;i<5;i++)hit('dragon',pct(130*(1+.2*e.armor)));break;
   case 9:hit('pierce',pct(e.hp*2<=e.max?1800:800));break;
   case 10:
    hit('flare',pct(500+180*e.fire));e.burnt=e.fire;e.fire=2*z;break;
   case 11:for(let i=0;i<12;i++)shot(pct(60));break
  }
  a.commit=false;
  if(j!==7){
   a.godEnd=a.hits.length;a.godDamage=a.damage-before;
   a.hits[a.godIndex].label=f.ultimate
  }
 }
 function follow(d){
  switch(j){
   case 2:if(a.burst)a.drain=Math.floor(r.max*.08*u);break;
   case 4:for(let i=0;i<1+x+Number(t%3===0)&&e.hp>0;i++)quake(35);break;
   case 6:for(let i=0;i<2+x&&e.hp>0;i++)arrow(20);break;
   case 8:if(z&&e.armor>=3)hit('stab',pct(60*z));break;
   case 9:if(u&&e.hp<=e.max*.35)hit('stab',pct(90*u));break;
   case 10:if(a.burst&&!god)e.fire=Math.min(8,e.fire+2*z);if(e.fire)hit('burn',pct((12+10*y)*e.fire));break;
   case 11:for(let i=0;i<1+x&&e.hp>0;i++)shot(d*.55,a.crit);break
  }
 }
 function spirit(sum){
  if(j!==7||!a.burst)return;
  if(god){
   a.godIndex=a.hits.length;
   const before=a.damage;a.commit=true;
   for(let i=0;i<4;i++)hit('spirit',pct(200)+sum,r.pal);
   a.commit=false;a.godDamage=a.damage-before;a.godEnd=a.hits.length;
   a.hits[a.godIndex].label=f.ultimate
  }
  if(u)hit('spirit',pct(120*u),r.pal)
 }
 return {normal,follow,awaken,spirit,god,pet:n=>j===7?Math.round(n*(1+.35*x)+e.seals*(4+2*y)):n}
}
const api={book,install,index,active,current,equip,start,action,thorns,rate,meter};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ForestStyles=api
})(globalThis);

;
