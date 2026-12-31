/* 今天去哪耍 ‧ V1.5 Alpha 02 */
(function(root){
'use strict';
const S=typeof module!=='undefined'&&module.exports?require('./styles.js'):root.ForestStyles;
const B=typeof module!=='undefined'&&module.exports?require('./battle02.js'):root.TripBattle;
const C=B.C,T=C.tune;
const D=C.data||(typeof module!=='undefined'&&module.exports?require('./tripData.js'):root.TripData);
const routes=JSON.parse(JSON.stringify(D.stages.routes));
const firstTour=[0,1,2,3,4,5,7,8,9,10],returnTour=firstTour.map((_,i)=>13+i),main=[...firstTour,...returnTour];
const tripID=23,stops=['九份老街','日月潭','阿里山','鵝鑾鼻'];
const stop=day=>Math.max(0,Math.min(3,Math.floor((day-1)/5)));
// V1.5 uses new IDs. 23 remains the 20-day trip for existing saves.
const taiwan=[24,25,26,27,28], chapters=[{country:'台灣',routes:taiwan,passport:'TW',ticket:'next',next:null}];
const locales=[
 ['北部・九份山城','芋圓滾下九份的階梯，紅燈籠也長出了角。快去追！',1.23,1.18,
 [['珍珠奶茶怪','珍珠二連發','double'],['測速照相機','上回合挨了三下就拍照加罰','speed'],['暴走小籠包','每三回合噴出高溫蒸氣','heavy'],['九份燈籠龍','半血後噴出兩團燈火','doubleLow']]],
 ['中部・日月潭','湖上的船突然逆風划行，水下還有一雙發亮的鹿角。',1.61,1.5,
 [['水社小船精','偶數回合乘浪突襲','even'],['芋圓三兄弟','每三回合彈跳三次','triple'],['集集小火車','第一回合全速衝撞','rush'],['日月潭白鹿王','擋下攻擊，偶數回合汲取湖水回復','regen']]],
 ['南部・府城','蝦捲攤前打成一團，醒獅一口吞下整桶糖漿。',1.97,1.78,
 [['安平蝦捲拳手','左右勾拳連打','double'],['玉井芒果冰','半血後果肉爆裂','low'],['甘蔗小霸王','厚皮抵擋攻擊','guard'],['府城糖霜獅','三回合一次的醒獅三連跳','triple']]],
 ['外島・澎金馬','海風把石獅吹醒了，連寄居蟹也在收過路費。',2.29,1.95,
 [['澎湖仙人掌','每三回合投出三根刺','triple'],['螺殼寄居蟹','硬殼抵擋攻擊','guard'],['飛魚特攻隊','第一回合突襲','rush'],['金門風獅爺','石甲護身，半血後颳起雙風','doubleLow']]],
 ['首都・台北','全台的異變能量都集中在台北上空。趁跨年煙火點燃前阻止它！',2.52,2.09,
 [['末班捷運怪','每三回合高速衝撞','heavy'],['暴走單車','偶數回合雙輪連擊','evenDouble'],['跳表小黃','挨三下就加收夜間費','speed'],['台北 101 巨神','國家級首領，鋼骨抵擋傷害，半血後煙火三連發','national']]]
];
const monsters={};
locales.forEach(([name,desc,hp,atk,cast],i)=>{
 const [a,b,c,king]=cast.map(([title,info,trait],j)=>{
  const id=12+i*4+j;monsters[id]={title,info,trait,boss:j===3};return id
 });
});
for(const z of C.zones){
 const t=routes[z.id];Object.assign(t,{name:z.name,desc:z.desc,days:z.days,foes:C.foes.slice(0,9).map(f=>f.id),bosses:[...z.minis,z.king].map(key=>C.byKey[key].id)})
}
const wonRegion=(p,i)=>Object.entries(p.records).some(([key,r])=>Number(key.split('-')[0])===i&&r.wins>0);
const twProgress=p=>taiwan.filter(id=>wonRegion(p,id)).length;
const travelIDs=[7,8,9,...(D.weapons.extraWeapons||[]).filter(w=>w.unlock).map(w=>w.id)], travelStyles=[6,1,0];
const alpha={comboStep:5,comboCap:999,comboReset:'round',comboOrder:'beforeArmor',shieldRatio:T.extras[2][2],strawDrain:C.weapons[9].leech,percentBasis:'departure'};
const catalog={skins:{7:[],8:[],9:[]},limited:[],evolution:null};
// The former item IDs are still stored in the inventory. Only these three tools are playable.
const toTravel=w=>travelIDs.includes(w)?w:w===2||w===4?8:w===1||w===5?9:7;
function travelCard(id,w){
 const f=S.book[travelStyles[w-7]],meta=S.index.get(id);
 if(meta){
  if(meta.god)return f.god;
  const slot=S.book[meta.flow].cards.indexOf(id);
  return f.cards[slot]??null
 }
 if(id>=15&&id<33)return divine(id)?f.god:f.cards[(id-15)%3];
 return skills[id]?id:null
}
function convertKit(r,w,origin){
 const cv=id=>travelCard(id,w);
 const mapped=ids=>[...new Set((ids||[]).map(cv).filter(id=>id!=null))];
 const previous=origin||r;
 const held=skills.map(()=>0);
 for(const [i,n] of previous.skills.entries()){
  if(!n)continue;
  const id=cv(i);
  if(id!=null)held[id]=unique(id)?1:n
 }
 r.skills=held;
 r.carry=(previous.carry||[]).map(cv).filter(i=>i!=null);
 r.obtained=mapped(previous.obtained);
 const sealed=previous.seal,seal=sealed?cv(sealed[0]):null;
 r.seal=seal==null?null:[seal,unique(seal)?1:sealed[1]];
 r.learned=[...new Set([...mapped(previous.learned),...r.obtained,...held.flatMap((n,i)=>n&&unique(i)?[i]:[]),...(seal!=null&&unique(seal)?[seal]:[])])];
 r.weapon=w;r.style=travelStyles[w-7]??6;r.wg=-1;r.alpha=true;
 r.entryAtk??=r.atk;r.entryHP??=r.max;r.drainCents??=0;r.mist??=0;
 r.rerolls??=2;r.pending??=[];r.weaponRev=1;
 if(r.mode==='skill'){
  // Draft on a private copy so conversion never spends a reroll, advances battle RNG
  // or eats a queued reward. Keep a valid previously offered triplet when possible.
  const f=S.active(r),cards=(previous.cards||[]).map(cv);
  const valid=id=>id!=null&&(numbers.has(id)||!r.final&&
   (f.cards.includes(id)||id===f.god||id===33||id===34||r.pal>=0&&petCard[r.pal]===id)&&
   !r.learned.includes(id)&&!r.carry.includes(id));
  if(cards.length===3&&new Set(cards).size===3&&cards.every(valid))r.cards=cards;
  else {
   const draft={...r,cards:[],pending:[r.source]};travelOffer(draft);
   r.cards=draft.cards
  }
 }
}
function upgradeTrip(p,r,active){
 if(!r||(r.weaponRev===1&&r.alpha&&travelIDs.includes(r.weapon)))return;
 const w=toTravel(r.weapon??p.weapon);
 // Store numeric slots only, so changing the suggested weapon can restore even a
 // fifth technique and never reapply permanent / numeric bonuses.
 const snapshot={};
 for(const key of ['weapon','style','skills','cards','learned','carry','obtained','seal','wg'])if(r[key]!==undefined)snapshot[key]=r[key];
 if(active){
  r.weaponChoice=snapshot;
  p.weapon=w
 }
 if(!travelIDs.includes(r.weapon))r.previousKit=snapshot;
 convertKit(r,w,snapshot);
 if(active){
  delete r.paper;
  if(!travelIDs.includes(snapshot.weapon)){
   r.previousKit.log=r.log;r.log=['接續第 '+r.day+' 天的旅程。']
  }
 }
}
function selectTravel(p,w){
 const r=p.run;
 if(!r?.weaponChoice||!travelIDs.includes(w))return false;
 const original=r.weaponChoice;
 convertKit(r,w,original);
 if(!travelIDs.includes(original.weapon))p.arsenal[w]=Math.max(p.arsenal[w],p.arsenal[original.weapon]||1);
 p.weapon=w;refreshMods(r);if(r.mode==='skill')redraft(r);delete r.weaponChoice;delete r.paper;
 note(r,'換上'+weapons[w].name+'，從第 '+r.day+' 天繼續。');
 return true
}
function travelSave(p){
 p.collection??={};p.skins??={owned:[],active:{}};p.evolution??={};
 if(!p.alpha01){
  p.oldWeapon=p.weapon;p.classicMounts=true;
  if(!p.run&&!p.last)p.route=24;
  p.alpha01=true
 }
 for(const [j,id] of travelIDs.entries()){
  p.arsenal[id]??=1;p.styles[id]=travelStyles[j]??p.styles[id]??6
 }
 if(!p.weaponRev){
  for(let i=0;i<7;i++){
   const w=toTravel(i);p.arsenal[w]=Math.max(p.arsenal[w],p.arsenal[i]||0)
  }
  p.weaponRev=1
 }
 if(!p.run&&p.route===23)p.route=24;
 p.weapon=toTravel(p.weapon);
 upgradeTrip(p,p.run,true);
 upgradeTrip(p,p.last,false);
 return p
}
function prize(p,r){
 if(r.route!==28)return;
 if(!p.collection.TW)r.passport=true;
 p.collection.TW=true;p.collection.next=true;p.collection.nextUnlocked=true
}
function armorOf(e){
 return ['guard','regen','national'].includes(monsters[e.id]?.trait)||e.id===27?Math.ceil(e.atk*.3):0
}
function counter(e){
 const m=monsters[e.id],t=e.round,low=e.hp*2<=e.max;
 let hits=1,power=1;
 switch(m?.trait){
 case 'double':hits=2;break;
 case 'doubleLow':if(low)hits=2;break;
 case 'evenDouble':if(!(t%2))hits=2;break;
 case 'speed':if(e.lastHits>=3)power=1.45;break;
 case 'heavy':if(t%3===0)power=1.6;break;
 case 'triple':if(t%3===0)hits=3;break;
 case 'low':if(low)power=1.4;break;
 case 'even':if(t%2===0)power=1.35;break;
 case 'rush':if(t===1)power=1.5;break;
 case 'national':if(low)hits=3;else if(t%3===0)power=1.6;break
 }
 return {hits,power:hits===3?.47:hits===2?.62:power}
}
const difficulty=(i)=>routes[i]?.lap===2?2:1;
// Save IDs 0–14 stay stable. IDs 21–22 are exclusive to the island draw.
const grades=['','B','A','S'],wKey=i=>i>=7?100+i:i===6?21:i,pKey=i=>i<0?-1:i===6?22:i+6;
const slots=['手套','郵包','護甲'];
const sets=[
 {name:'赤焰',ink:'#d9643e',two:'攻擊 +5',full:'暴擊率 +10%',bonus:{atk:5},extra:{crit:.1}},
 {name:'海潮',ink:'#2385b4',two:'生命 +40',full:'每場開戰獲得 24 護盾',bonus:{max:40},extra:{ward:24}},
 {name:'森語',ink:'#54964c',two:'防禦 +3',full:'每次獲勝回復 12 生命',bonus:{def:3},extra:{regen:12}}
];
const gearName=id=>sets[Math.floor((id-12)/3)].name+slots[(id-12)%3];
function wear(p,id){
 if(p.run||!Number.isInteger(id)||id<12||id>20||grade(p,id)<1)return false;
 const pos=(id-12)%3;p.loadout[pos]=p.loadout[pos]===id?-1:id;return true
}
const boost=(p,i)=>{const a=p.stars?.[i];return a?a[0]+1+2*a[1]:0};
const pieceValue=(p,id)=>[boost(p,id),5*boost(p,id),Math.max(0,grade(p,id))+(p.stars?.[id]?.[1]||0)][(id-12)%3];
function outfit(p){
 const kit={counts:[0,0,0],max:0,def:0,atk:0,crit:0,ward:0,regen:0};
 (p.loadout||[]).forEach((id,j)=>{
  if(!Number.isInteger(id)||id<12||id>20||(id-12)%3!==j||grade(p,id)<1)return;
  kit[['atk','max','def'][j]]+=pieceValue(p,id);kit.counts[Math.floor((id-12)/3)]++
 });
 kit.counts.forEach((n,j)=>{
  if(n>=2){const b=sets[j].bonus;for(const k of Object.keys(b))kit[k]+=b[k]}
  if(n===3)Object.assign(kit,sets[j].extra)
 });return kit
}
function cost(p){return {piece:1+Math.floor(p.drill/50),gold:50+2*p.drill}}
function drill(p){
 const a=cost(p);
 if(p.run||p.drill>=500||p.piece<a.piece||p.balance<a.gold)return false;
 p.drill++;p.piece-=a.piece;p.balance-=a.gold;return true
}
function grade(p,i){return p.stars?.[i]?.[0]??-1}
const gifts=[
 ['月牙三連','三道月刃，各造成 38% 攻擊傷害。','lunar'],
 ['潮汐之壁','海浪造成 65% 攻擊傷害，並獲得 28% 攻擊的護盾。','reef'],
 ['熔核墜擊','熔岩爆破造成 125% 攻擊傷害。','caldera'],
 ['翡翠箭雨','四支羽箭，各造成 29% 攻擊傷害。','rain'],
 ['赤龍穿心','穿刺造成 95% 攻擊傷害，敵人半血時提高至 155%。','comet'],
 ['星焰連射','連射兩彈各造成 42% 攻擊傷害，本場每回合燃燒額外增加 12 點。','sunshot']
];
const spirits=[
 ['雷鳴印','落雷追擊，暴擊時傷害加倍。','volt'],
 ['雙焰舞','追加兩道火羽。','fire'],
 ['甘霖','追加水彈並治療旅人。','aqua'],
 ['藤甲','追加藤刺並獲得護盾。','leaf'],
 ['極寒','冰晶追擊並削弱敵人下一擊。','ice'],
 ['星墜','落星追擊，敵人半血時傷害加倍。','star']
];
function progress(p){
 const before=p.open===11||p.open===12?10:Math.max(0,main.indexOf(p.open));
 return Math.max(before,twProgress(p),...Object.entries(p.records||{}).map(([k,v])=>v.wins?main.indexOf(Number(k.split('-')[0]))+1:0))
}
const mounts=D.heroes.mounts,riders=D.heroes.riders;
function normalize(p){
 p.drill??=0;p.loadout??=[-1,-1,-1];p.stars??={};
 p.arsenal[6]??=0;p.pets[6]??=0;p.styles[6]??=0;
 for(const w of weapons)if(w){p.arsenal[w.id]??=(travelIDs.includes(w.id)?1:0);p.styles[w.id]??=6}
 for(let i=0;i<pals.length;i++)p.pets[i]??=0;
 if(!p.rev14){
  for(const [id,a] of Object.entries(p.stars)){
   const excess=Math.max(0,a[0]-3);
   a[0]=Math.min(3,Math.max(1,a[0]));a[1]+=excess;
   if(a[1]>5){p.piece+=3*(a[1]-5);a[1]=5}
   if(id>=12&&id<=14)p.loadout[id-12]=+id
  }
  for(let i=0;i<6;i++){
   if(p.arsenal[i])p.stars[i]??=[1,0,0];
   if(grade(p,i+6)>0||i===p.pal||i===p.aid||p.pets[i]>1)p.stars[i+6]??=[1,0,0];
   else p.pets[i]=0
  }
  p.rev14=true
 }
 if(![0,1].includes(p.rider))p.rider=0;
 if(!Number.isInteger(p.mount)||p.mount< -1||p.mount>9)p.mount=-1;
 travelSave(p);migrate02(p);
 if(p.open===12)p.crown=true;
 if(p.open===11||p.open===12)p.open=13;
 return p
}
function quality(p){
 return {wg:-1,pg:-1,sg:-1}
}
const weapons=D.weapons.classicWeapons.map(w=>({...w}));
const bursts=['雙斬，偶數回合另發動追斬。','衝撞兩次，再獲得 15 點護盾。','重擊地面，第三回合威力更高。','連發三箭，逐箭結算。','穿甲兩次，這場之後的主攻 +8。','發射兩枚燃燒彈，這場灼燒 +12。'];
gifts.push(['萬家燈火','兩盞天燈各造成 65% 攻擊傷害，並獲得 10 護盾。','flare']);
spirits.push(['月牙守護','月光追擊，並回復傷害量一半的生命。','star']);
const luck=['一般','神運','沒事','災難'];
const pals=D.companions.companions.map(p=>[...p]);
const skills = [
 ['熱身操','攻擊力增加 6 點。',11,'攻擊'],
 ['行李箱盾','每場戰鬥多 13 點護盾。',7,'防守'],
 ['鮮榨果汁','生命上限增加 24，並回復 24 點。',8,'回復'],
 ['拍檔追擊','每次偶數回合攻擊多打 16 點。',9,'連擊'],
 ['開市頭香','每場首擊額外造成 21 點傷害。',3,'先手'],
 ['青草茶','每次打贏敵人，回復 10 點生命。',1,'回復'],
 ['刺蝟背包','敵人每次攻擊，反彈 8 點傷害。',6,'反擊'],
 ['幸運發票','暴擊率增加 24 個百分點。',0,'暴擊'],
 ['避雷傘','每 3 回合多打 36 點。',10,'雷擊'],
 ['加碼追擊','每回合有 50% 機率追加 12 點傷害。',4,'追擊'],
 ['隨身水壺','每次出手回復 3 點生命。',8,'吸血'],
 ['二次加碼','第 2 回合多打 28 點傷害。',9,'爆發'],
 ['雷雲共鳴','雷喵每次落雷多打 6 點，避雷傘也再加 12 點。',10,'雷喵專屬'],
 ['燎原火羽','焰啾再射一發，觸發追擊時每顆火球多打 2 點。',11,'焰啾專屬'],
 ['潮汐之心','泡泡多回復 2 點生命。每回合多 4 點護盾。',8,'泡泡專屬']
];

for(const w of weapons)w.cards.forEach(([name,desc],i)=>skills.push([name,desc,9,i===2?'神級':w.tag+'專屬']));
const divine=id=>id>=15&&id<33&&(id-15)%3===2||!!S.index.get(id)?.god;
const burstName=r=>{const f=S.active(r);return f&&r.skills[f.god]?f.ultimate:weapons[r.weapon].burst};
const burstDesc=r=>{const f=S.active(r);return f&&r.skills[f.god]?f.detail:weapons[r.weapon].action};
const bestiary=D.monsters.classicMonsters.map(m=>[m.name,m.info]);
for(const m of Object.values(monsters))bestiary.push([m.title,m.info+'。']);
for(const f of C.foes){bestiary[f.id]=[f.name,f.info];monsters[f.id]={title:f.name,info:f.info,trait:f.key,boss:f.id>=41}}
const equip=D.items.items.map(i=>[i.name,i.desc,i.pic,i.price,i.max]);
const scenes=[
 {title:'斷橋邊的渡船',line:'船伕在對岸招手，旁邊還有一條開滿野花的山徑。',pic:4,opts:[['幫忙搖槳','金幣 +18','gold',18,0],['走山徑採藥','生命 +24','heal',24,8]]},
 {title:'風裡的紅圍巾',line:'小松鼠的攤子被風吹亂了。牠願意把一件好東西送給你。',pic:2,opts:[['收下能量棒','攻擊力 +3','atk',3,11],['修補披肩','防禦力 +1','def',1,7]]},
 {title:'樹洞裡的寶箱',line:'箱蓋上刻著兩個鎖孔。一旦轉動鑰匙，另一格就會鎖住。',pic:5,opts:[['開金色鎖','金幣 +22','gold',22,0],['開綠色鎖','獲得 1 次技能三選一','skill',1,4]]},
 {title:'螢火蟲藥鋪',line:'小小藥瓶發出橘色的光。藥師也願意免費請你喝茶。',pic:8,opts:[['買蜂蜜藥水','花 8 金幣，生命 +46','buy',46,8],['喝一杯茶','生命 +16','heal',16,1]]},
 {title:'落下的信',line:'你在樹根旁發現一封被雨水打溼的信。',pic:3,opts:[['親自繞路送達','失去 9 點生命，攻擊力 +5','risk',5,9],['託鳥兒轉送','金幣 +12，生命 +12','pair',12,3]]},
 {title:'鈴聲岔路口',line:'路牌上停著一隻小鳥。牠知道兩條通往山頂的捷徑。',pic:9,opts:[['向山上走','生命上限與生命 +18','max',18,6],['追著鈴聲跑','每場首擊傷害 +21','first',21,9]]},
 {title:'偷吃的小烏鴉',line:'烏鴉叼走了你的便當，卻掉下一把金鑰匙。',pic:5,opts:[['把便當追回來','生命上限 +18','max',18,6],['尋找鑰匙的主人','金幣 +26','gold',26,0]]},
 {title:'風車下的訓練場',line:'老教練敲了敲木樁，邀旅人練一招。',pic:7,opts:[['練習進攻','攻擊力 +4','atk',4,11],['練習格擋','防禦力 +2','def',2,7]]},
 {title:'星星墜入池塘',line:'水面浮著一封信，信封藏著一顆星星。',pic:3,opts:[['收下星砂','額外經驗 +40','xp',40,10],['寄給好朋友','金幣 +20','gold',20,3]]},
 {title:'迷路的小鴨',line:'小鴨跟著你走了好遠，終於找到媽媽。鴨媽媽送了謝禮。',pic:0,auto:['gold',14]},
 {title:'順風的山坡',line:'披風被風吹得鼓鼓的。旅人一口氣跑過三座小土丘。',pic:11,auto:['atk',2]},
 {title:'發光的郵筒',line:'信箱裡躺著前輩的冒險筆記，趁著午休讀了兩頁。',pic:3,auto:['xp',30]},
 {title:'剛出爐的栗子派',line:'香味從風車後飄來，熱呼呼的栗子派分了你一大塊。',pic:6,auto:['max',9]},
 {title:'草叢裡的零錢',line:'一腳踩進鬆軟的草叢，腳下竟然傳出叮叮聲。',pic:0,auto:['gold',11]},
 {title:'溪畔的藥草',line:'旅人摘下幾片薄荷葉，泡了一杯清涼的茶。',pic:8,auto:['tea',22]},
 {title:'小刺蝟的護身符',line:'你替小刺蝟拔掉腳上的倒刺，牠送了一面迷你木盾。',pic:7,auto:['def',1]},
 {title:'樹上的風鈴',line:'鈴鐺響了三聲，你發現樹下有一條近路。',pic:9,auto:['xp',22]},
 {title:'落在武器的雷光',line:'烏雲散開了，武器還在劈啪作響。',pic:10,auto:['atk',3]},
 {title:'松鼠快遞',line:'你幫松鼠搬完了一冬天的松果，收到一小袋工錢。',pic:2,auto:['gold',18]},
 {title:'柚子溫泉',line:'柚子在水面轉圈，旅人舒舒服服地泡了十分鐘。',pic:8,auto:['tea',30]},
 {title:'送到天邊的信',line:'翻過一座山，終於找到住在雲朵上的收件人。',pic:4,auto:['xp',18]}
];

function addEvents(text,grade=0){
 for(const row of text.trim().split('\n')){
  const [title,line,key,n,route]=row.split('|');
  const pic=({ore:9,gold:0,atk:11,max:6,def:7,berry:8,piece:10,skill:4,xp:3,tea:8,god:5,quiet:3}[key]??10);
  scenes.push({title,line,pic,grade,auto:[key,+n||0],route:route?+route:undefined})
 }
}
addEvents(`
忘記關的鐵爐|把最後一塊燒紅的鐵敲成整齊的小片。|ore|2
果園採收日|一陣風吹過，草叢裡滾出兩顆甜果。|berry|2
修補匠的學徒|替師傅拉風箱，學會了控制力道。|atk|3
寄錯的包裹|跑了三條街才找到收件人，對方送你一塊星砂。|piece|2
會說話的地圖|舊地圖打了個哈欠，傳授一個旅行秘訣。|skill
飛魚的回禮|替飛魚解開風箏線，水面浮起一卷古書。|skill
剛出爐的護符|熱呼呼的銅片上印有自己的爪印。|def|1
帽子底下的紙條|借來的帽子裡縫著一張秘密招式。|skill
午後練習賽|和浣熊比賽劈木頭，直到太陽下山。|atk|4
山路飲料攤|郵包裡多了一瓶涼茶。|tea|32
一日站長|分揀了一百封信，拿到熟練旅人的印章。|xp|45
背包的暗袋|找到了以前藏起來的小零錢袋。|gold|25
神木年輪|一隻瓢蟲沿著樹輪帶你走完一圈。|max|16|0
森林音樂會|你用樹枝敲起節拍，松鼠送來一張樂譜。|skill|1|0
菇傘工坊|小蘑菇換掉舊傘，留下一整片防水布。|def|2|0
燈塔值夜|守到漁船全都平安靠岸，船長分了你一袋礦石。|ore|3|1
瓶中信|海浪捎來遠方旅人的練習筆記。|skill|1|1
沙灘尋寶|寄居蟹從沙裡挖出了失落的星砂。|piece|3|1
神社繪馬|寫下心願後，紅葉化成金光。|atk|5|2
鈴鐺大會|把小鈴掛上楓樹，樹神傳授了絕招。|skill|1|2
楓糖茶會|喝一口香甜的熱茶，渾身暖洋洋。|max|20|2
發光礦脈|循著晶石的共鳴聲，挖到純淨的強化礦。|ore|4|3
回音密室|聽見未來的自己大聲唸出招式名稱。|skill|1|3
藏在石頭裡的花|水晶花在指尖綻開，變成晶甲。|def|2|3
雪橇競速|和小熊滑過冰湖，贏得特訓碎片。|berry|4|4
爐邊家書|念完奶奶的信，在壁爐旁學到一招。|skill|1|4
雪人回禮|雪人捧出一杯加了蜂蜜的熱牛奶。|tea|55|4
鐘樓校時|把秒針撥回整點，得到發條師的贈禮。|atk|6|5
雲端書庫|爬上會飛的梯子，拿到最上層的祕笈。|skill|1|5
飛船靠岸|空艇商人買走了你收集的雲朵。|gold|52|5
流星留下的尾巴|收起一小撮發光的粉末。|piece|4|6
月亮的另一面|聽完星星悄悄說的祕密。|skill|1|6
北風試煉|迎著冷風走過無人的長橋。|max|25|6`);
const opt=(title,line,pic,a,b)=>scenes.push({title,line,pic,opts:[a,b]});
opt('打鐵鋪的謝禮','工具架上只剩一個空位，先帶走什麼？',9,['帶回礦石','強化礦 +3','ore',3,9],['現場淬鍊','本局攻擊 +4','atk',4,11]);
opt('陌生的腳印','大腳印走進草叢，小腳印通往果園。',4,['追尋大腳印','技能三選一','skill',1,4],['去果園幫忙','旅伴果 +3','berry',3,8]);
opt('星砂市集','今天用舊地圖就能交換貨物。',5,['一袋星砂','特訓碎片 +3','piece',3,10],['旅行便當','生命上限與生命 +22','max',22,6]);
opt('寫給明天的信','紙只有一張，該留下什麼？',3,['記下招式','技能三選一','skill',1,9],['畫下旅途','額外經驗 +55','xp',55,4]);
opt('兩條隧道','一邊有礦車聲，一邊有水滴聲。',5,['推動礦車','強化礦 +2','ore',2,7],['尋找泉水','生命上限與生命 +20','max',20,8]);
opt('修理郵車','車輪磨損了，一起來換新輪胎。',2,['留下練習','本局防禦 +2','def',2,7],['拿取酬勞','金幣 +36','gold',36,0]);
addEvents(`
金色的第七封信|信封裡掉出一枚會實現心願的金色郵戳。|god
流星許願池|銀河落入池塘，水面照出三種未來。|god
龍王的珍藏|巨龍推來一口金箱，讓旅人挑一件。|god
神匠的試煉|傳說中的工匠願意替你鍛造奇蹟。|god
彩虹盡頭|一道虹光照亮了三件寶物。|god
幸運列車|憑手上的車票，可以兌換一份頭獎。|god`,1);
addEvents(`
風停的午後|躺在郵包上打個盹，醒來一切如常。|quiet
貓咪排隊|等了好久，才發現是一群貓在曬太陽。|quiet
空空的罐子|裡面只有自己的回音。|quiet
倒著走的路牌|繞了一圈又回到原地。|quiet
雲的形狀|有朵雲長得特別像烤栗子。|quiet`,2);
addEvents(`
突來的暴雨|衣服都濕了，冷得直發抖。|hurt
陷阱落石|腳下突然一滑，撞上了岩石。|hurt
生鏽的雨水|武器的鋒芒黯淡了一些。|rust
裂開的護符|護符替你擋下落雷，卻裂了一角。|crack
健忘花粉|一個噴嚏打完，記憶變得模糊。|forget
調皮的怪盜|怪盜想偷走背包裡的一頁祕笈。|forget`,3);
const badges=[['第一封信','通過初心森林',3],['栗子守護者','保留烤栗子擊敗首領',6],['海風信使','通過晴浪港灣',4],['楓色迴音','通過楓鈴山道',9],['晶石之心','通過星晶洞窟',7],['雪國來客','通過白絨雪村',11],['百折不撓','無盡走完 20 天',10],['集郵家','累積 20 枚郵戳',1],['雷聲大作','一趟學會 3 種技能',5],['天空旅人','通過雲頂鐘城',3],['武器大師','分別帶筷子、鈔票和吸管冒險並結算',9],['神之眷顧','取得神級招式',10],['夥伴好感','旅伴達 5 級',8],['千里足跡','發現 40 個事件',4]];
// Only normal attacks add mana. Pulse effects, pets and attack speed never tick this counter.
const manaMax=T.energy,petCard=[12,13,14,35,36,37],petKind=['volt','fire','aqua','leaf','ice','star'];
function petText(id,level,assist=false){
 const n=Math.max(0,level-1);
 if(id===6)return assist?'熊掌 '+(14+2*n)+' 點，回復 '+(6+n)+' 點生命。':'熊掌 '+(8+2*n)+' 點，獲得 '+(3+Math.floor(n/3))+' 點護盾。';
 return (assist?[
  '落雷 '+(16+2*n)+' 點，普攻暴擊時加倍。',
  '連射 3 顆火球，每顆 '+(7+n)+' 點。',
  '回復 '+(10+n)+' 點生命。',
  '獲得 '+(14+n*2)+' 點護盾。',
  '冰晶 '+(10+2*n)+' 點，敵人下一擊減弱 10 點。',
  '星彈 '+(15+2*n)+' 點，敵人半血以下多打 16 點。'
 ]:[
  '落雷 '+(8+n*2)+' 點，旅人暴擊再追擊一次。',
  '連射兩顆火球，每顆 '+(5+n)+' 點。',
  '水彈 '+(4+2*n)+' 點，回復 '+(3+Math.floor(n/3))+' 點生命。',
  '藤球 '+(5+n*2)+' 點，獲得 '+(4+Math.floor(n/3))+' 點護盾。',
  '冰晶 '+(8+n*2)+' 點，偶數回合使敵人下一擊減弱 6 點。',
  '星彈 '+(7+n*2)+' 點，旅人放絕招時多打 15 點。'
 ])[id]
}
for(const [i,title,line,opts] of [
 [7,'無風的午後','為山丘的風車重新引風。',[['轉動葉片','攻擊力 +5','atk',5,9],['修補木軸','強化礦 +4','ore',4,2]]],
 [8,'漲潮前的岔路','快送到或先補給，旅人需要做個決定。',[['低潮捷徑','額外經驗 +75','xp',75,4],['繞往燈塔','恢復生命 65','heal',65,8]]],
 [9,'星軌車票','列車長願意交換最後一張座位票。',[['站著搭車','金幣 +60','gold',60,0],['靠窗休息','生命上限 +32','max',32,7]]],
 [10,'火山溫泉','熔岩縫隙冒出暖暖的水氣。',[['泡湯','恢復生命 80','heal',80,8],['採集礦石','強化礦 +5','ore',5,2]]],
 [11,'記憶石板','神殿的石板上留下兩種銘文。',[['研讀','技能三選一','skill',1,11],['拓印','防禦力 +3','def',3,7]]],
 [12,'王座前的約定','旅人拆開了寄給自己的信。',[['相信夥伴','攻擊力 +7','atk',7,9],['守護郵局','生命上限 +42','max',42,3]]]
])scenes.push({title,line,pic:3,route:i,opts});
const islandScene=scenes.length;
for(const [title,line,opts] of [
 ['山城的紅燈籠','九份的石階亮起一排燈籠，茶樓阿姨託你帶一封信下山。',[['走捷徑送信','攻擊力 +5','atk',5,9],['坐下喝杯茶','生命上限 +32','max',32,7]]],
 ['湖面上的明信片','日月潭的晨霧裡，船長撈到一袋沒貼郵票的明信片。',[['幫忙分信','技能三選一','skill',1,4],['划船上岸','防禦力 +3','def',3,7]]],
 ['森林小火車','阿里山的紅色列車進站了，車掌把最後一袋山郵遞給你。',[['跟車送信','額外經驗 +80','xp',80,10],['徒步穿林','攻擊力 +7','atk',7,9]]],
 ['海角的白燈塔','鵝鑾鼻的守燈人指著遠方的船帆，最後一封信得趕上出港。',[['補足行糧','回復生命 100','heal',100,6],['迎風奔跑','生命上限 +45','max',45,7]]]
])scenes.push({title,line,opts,pic:3,route:tripID});
const travelEvents=scenes.length;
for(const [title,line] of [
 ['九份芋圓大逃亡','一碗芋圓蹦下階梯，老闆追了三條街還沒追到。'],
 ['湖面上的早餐','魚在船邊排隊，原來牠們也要買紅茶蛋捲。'],
 ['甜度警報','你點了無糖。老闆點點頭，從三大匙糖改成兩大匙。'],
 ['逆風的旅人','海風吹走了地圖，風獅爺叼著它在前面等你。'],
 ['末班車進站','聽到關門音樂，整台捷運跳上月台追著你跑。']
])scenes.push({title,line,pic:3,route:taiwan[scenes.length-travelEvents],opts:[['跟上去看看','攻擊力 +5','atk',5,9],['先吃再說','生命上限 +32','max',32,7]]});
const sideTrips=[
 ['平溪許願','天燈升到一半又飛回來，說願望寫太小看不清楚。','改用粗麥克筆','加買一碗豆花'],
 ['淡水老街','阿婆的鐵蛋彈了三下，把攤位前的瓶子全打倒了。','挑戰打瓶子','請阿婆教一招'],
 ['野柳海風','女王頭打了個噴嚏，把你的帽子吹到海裡。','下水救帽子','買頂新帽子'],
 ['集集車站','站長說今天火車在鬧脾氣，只願意載香蕉。','扛香蕉上車','騎單車追火車'],
 ['彩虹眷村','牆上的小人跳下來，硬要替你畫一張肖像。','擺個帥姿勢','請它畫在盾上'],
 ['鹿港巷弄','巷子只夠一人通過，對面的麵線糊堅持自己先走。','側身閃過','坐下等它涼'],
 ['安平古堡','一塊會說話的磚頭，抱怨幾百年沒放過假。','陪它去散步','幫它擦防曬'],
 ['旗津渡輪','船長廣播說有烤魷魚逃票，請乘客注意腳邊。','抓住魷魚腳','在甲板吹風'],
 ['墾丁大街','洋蔥戴上墨鏡，問你敢不敢挑戰不流淚大賽。','正面對決','借一副墨鏡'],
 ['雙心石滬','退潮後，有條魚用尾巴在沙上畫了第三顆心。','幫牠補完','送牠回海裡'],
 ['金門老街','一顆貢糖叩叩作響，堅稱自己是世界上最硬的糖。','用力敲一下','先泡熱茶'],
 ['馬祖藍眼淚','浪花一閃一閃，原來是整片海在對你眨眼。','跟著節奏跑','坐下看星星'],
 ['夜市套圈圈','老闆說套中什麼就帶走什麼，你套中了老闆。','請老闆示範','換一份雞排'],
 ['北投溫泉','溫泉蛋請你看好時間，牠可不想再熟一點。','幫忙計時','泡個腳'],
 ['貓空纜車','車廂裡一隻貓都沒有，只有一壺茶在打呼。','叫醒茶壺','聽它打呼'],
 ['西門町','斑馬線開始跳街舞，綠燈只剩幾秒。','跟著跳','等下一輪'],
 ['跨年倒數','台北上空的煙火停在半空中，等你大喊最後一秒。','大聲倒數','深吸一口氣']
];
const excursionBase=scenes.length;
sideTrips.forEach(([title,line,a,b],j)=>scenes.push({title,line,pic:[4,6,8,10][j%4],route:24+Math.floor(j/3),opts:[
 [a,'攻擊力 +5','atk',5,9],[b,...(j%2?['生命上限 +32','max',32,7]:['技能三選一','skill',1,4])]
]}));
// Dialogue is resolved when a scene is displayed and when a choice is applied.
// The original option index, stat change and RNG stay identical across a reload.
const openings=[
 [['筷子夾住芋圓','甩鈔票攔住芋圓','用吸管吸住芋圓'],'吃碗熱芋圓'],
 [['快筷搶蛋捲','灑鈔包下整船','吸光湖畔紅茶'],'分魚一份早餐'],
 [['夾走多的糖','加錢買無糖','吸走多的糖漿'],'挑戰台南全糖'],
 [['用筷子夾回地圖','拿鈔票換回地圖','用吸管吸回地圖'],'請風獅爺吃貢糖'],
 [['用筷子夾住車票','甩鈔叫小黃','吸住月台欄杆'],'先吃車站便當']
];
const ways=[
 ['試試連環快戳','筷子夾夾樂','跟攤主學快筷','筷子連擊練習'],
 ['試試整疊甩鈔','鈔票打水漂','跟攤主學甩鈔','鈔票爆發練習'],
 ['試試吸管汲取','吸管撈珍珠','跟攤主學汲取','吸管回甘練習']
];
const tripTalk=new Map([
 ['斷橋邊的渡船',['渡輪末班船','站務員忙著數上船的機車，發現有一台沒人騎也會自己排隊。','幫忙驗票','去吃魚丸湯']],
 ['風裡的紅圍巾',['夜市套圈圈','老闆撿起你套中的圈圈，說圈圈本身也是獎品。',0,'換頂安全帽']],
 ['樹洞裡的寶箱',['彩券行的橘貓','店長在打瞌睡，橘貓推來兩張刮刮樂，示意只能選一張。','刮金色那張','刮武器教學券']],
 ['螢火蟲藥鋪',['巷口的青草茶','老闆說這壺有點苦，隔壁的苦瓜聽了都想報名。','買一瓶青草茶','喝試喝杯']],
 ['落下的信',['取餐號碼 87','你的號碼牌長出兩條腿，從夜市入口一路跑到出口。','衝刺抓回來','找跑腿小哥']],
 ['鈴聲岔路口',['便當店開門了','招牌寫著內用白飯無限，鍋裡的飯嚇得拔腿就跑。','再添一碗飯','搶先攔截']],
 ['偷吃的小烏鴉',['便當大盜','一隻台灣藍鵲搶走便當，掉下一把機車鑰匙。','追回雞腿','幫忙找失主']],
 ['風車下的訓練場',['夜市高手','攤主把九個杯子疊成塔，邀你挑戰他的獨門絕活。',1,'練習接招']],
 ['星星墜入池塘',['中獎發票','你對了三次號碼，確認這張發票真的會自己唱歌。','請它教一曲','換成零錢']],
 ['打鐵鋪的謝禮',['老街手工坊','師傅示範完，讓你在材料和現場練習之間選一樣。','帶回礦石',0]],
 ['陌生的腳印',['水果攤的小偷','一顆鳳梨偷了老闆的墨鏡，在攤位上開起演唱會。',2,'幫忙顧水果攤']],
 ['星砂市集',['伴手禮大街','行李箱已經坐在路邊抗議，只能再塞一包。','帶特訓碎片','買旅行便當']],
 ['寫給明天的信',['旅館留言簿','整本只剩最後一頁，昨天的旅人留下了半張招式圖。',3,'畫下今天的風景']],
 ['兩條隧道',['自行車隧道','隧道裡傳來鈴聲，是一台單車正在牽著另一台單車散步。','幫忙修車','找飲水機']],
 ['修理郵車',['機車行奇遇','小綿羊機車堅持自己是羊，老闆只好請你幫忙哄牠。','幫忙裝護具','領工錢']]
]);
function sceneFor(r){
 const s=scenes[r.scene],k=r.weapon-7;
 if(!s?.opts||!ways[k])return s;
 const opening=openings[r.scene-travelEvents],tw=taiwan.includes(r.route);
 const talk=tripTalk.get(s.title);
 const names=opening?[opening[0][k],opening[1]]:talk&&tw?talk.slice(2):null;
 const opts=s.opts.map(([name,desc,kind,...args],index)=>{
  let text=names?.[index]??name;
  if(!tw&&kind==='atk')text=ways[k][0];
  if(!tw&&kind==='skill')text=ways[k][3];
  if(tw&&r.scene>=excursionBase&&index===0&&r.scene%2)return [text,'生命 −9，攻擊 +8','risk',8,9];
  if(kind==='skill'&&!roomForCard(r))return [text,'金幣 +30','gold',30,0];
  if(kind==='berry')return ['帶走特訓碎片','特訓碎片 +'+args[0],'piece',...args];
  if(kind==='skill')desc=weapons[r.weapon].name+'技能／通用卡三選一';
  return [typeof text==='number'?ways[k][text]:text,desc,kind,...args]
 });
 return {...s,...(tw&&talk?{title:talk[0],line:talk[1]}:{}),opts}
}

function setPair(p,lead,aid){
 if(!p.run&&lead===-1&&aid===-1){p.pal=p.aid=-1;if(p.mount>=3)p.mount=-1;return true}
 if(p.run||!Number.isInteger(lead)||!pals[lead]||!Number.isInteger(aid)||(aid!==-1&&!pals[aid])||aid===lead||!p.pets[lead]||(aid>=0&&!p.pets[aid]))return false;
 p.pal=lead;p.aid=aid;if(p.mount>=3)p.mount=lead+3;return true
}
function fresh(){return {v:6,stars:{},loadout:[-1,-1,-1],drill:0,rev14:true,alpha01:true,collection:{},evolution:{},skins:{owned:[],active:{}},rider:0,mount:-1,styles:weapons.map(w=>w.id>=7?(travelStyles[w.id-7]??6):w.id===6?0:w.id*2),pal:-1,aid:-1,balance:0,stamps:0,gear:[0,0,0],records:{},wins:0,album:[],speed:1,mute:false,run:null,last:null,legacy:[],xp:0,open:0,route:24,weapon:7,arsenal:[0,0,0,0,0,0,0,1,1,1],pets:[0,0,0,0,0,0,0],ore:0,berry:0,piece:0,seen:[],found:[],divines:[],past:0}}
function migrate(old){
 if(old?.v===6)return normalize(old);
 if(old?.v===5){
  const p=JSON.parse(JSON.stringify(old));p.v=6;p.styles=weapons.map(w=>w.id>=7?travelStyles[w.id-7]:w.id===6?0:w.id*2);
  // Pad old slots before converting any held skills and pending choices.
  for(const r of [p.run,p.last].filter(Boolean)){
   delete r.style;r.skills=skills.map((_,i)=>r.skills[i]||0)
  }
  return normalize(p)
 }
 if(old?.v===4){
  // Do not mutate the source or change any choice, day, encounter or RNG state.
  const p=JSON.parse(JSON.stringify(old));p.v=5;p.aid=p.pal===2?3:2;
  p.pets=pals.map((_,i)=>i===6?0:p.pets[i]||1);
  for(const r of [p.run,p.last].filter(Boolean)){
   r.skills=skills.map((_,i)=>r.skills[i]||0);
   r.aid=r.pal===p.aid?-1:p.aid;r.aidLv=p.pets[r.aid]||1;
   r.mana=r.super?3:Math.min(2,r.charge||0);r.casts=0;r.attacks=0;
   delete r.charge;delete r.super;delete r.parries
  }
  return migrate(p)
 }
 const p=fresh();if(![1,2,3].includes(old?.v))return p;
 for(const k of ['pal','balance','stamps','gear','mute','speed','wins'])if(old[k]!=null)p[k]=old[k];
 if(p.pal===2)p.aid=3;
 p.balance+=old.run?.gold||0;p.stamps+=old.run?.stamps||0;
 p.past=old.album?.length||0;p.album=(old.album||[]).filter(x=>[1,7,8].includes(x));
 p.legacy=(old.legacy||[]).filter(id=>id>=0&&id<12);p.welcome=true;return p
}
const rank=x=>1+Math.floor(x/100),accessible=(p,i)=>taiwan.includes(i)?!!p.gmSafe||!!p.sandbox||i===24||wonRegion(p,i-1):!!routes[i]&&(i===tripID||i===6|| (i===12 ? !!p.crown||p.open===12||progress(p)>=20 : i===13?p.open>=11:i<=p.open));
function nextLevel(p,w=p.weapon){
 const n=rank(p.xp)-1,l=p.arsenal[w]-1;
 const t=p.drill||0;
 return {max:135+p.gear[1]*10+6*n+t*2,
 atk:22+p.gear[0]*2+n+3*l+boost(p,wKey(w))+Math.floor(t/3),
 def:2+p.gear[2]+Math.floor(n/4)+Math.floor(t/10)}
}
function train(p,kind,i){
 if(p.run||kind!=='ore')return false;
 const arr=kind==='ore'?p.arsenal:p.pets;
 if(kind==='ore'&&!travelIDs.includes(i))return false;
 if(!['ore','berry'].includes(kind)||!arr[i]||arr[i]>=30||p[kind]<arr[i]+1)return false;
 p[kind]-=arr[i]+1;arr[i]++;return true
}
function equipWeapon(p,i){
 if(p.run||!travelIDs.includes(i))return false;
 if(!p.arsenal[i])return false;
 p.weapon=i;return true
}
function price(p,i){return equip[i][3]*(p.gear[i]+1)}
function upgrade(p,i){
 if(p.run||!equip[i]||p.gear[i]>=equip[i][4]||p.balance<price(p,i))return false;
 p.balance-=price(p,i);p.gear[i]++;return true;
}
function rand(r){r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0;return r.seed/4294967296}
function pick(r,a){return a[Math.floor(rand(r)*a.length)]}
function healing(r,n){return n}
function heal(r,n){const v=Math.min(healing(r,n),r.max-r.hp);r.hp+=v;return v}
function eat(p){const r=p.run;if(!r||!r.nut||r.hp>=r.max||r.final||r.interlude)return 0;r.nut=false;return heal(r,35)}
function note(r,s){r.log.push(s);if(r.log.length>24)r.log.shift()}
function gain(p,n){const r=p.run;const gold=Math.round(n*routes[r.route].gold);r.gold+=gold;return gold}
function need(level){return Math.min(180,80+(level-1)*14)}
function roomForCard(r){return !r.plan02||r.drawCount+r.pending.length<T.cardLimit[+(r.days===60)]}
function exp(r,n){
 r.xp+=n;r.dayXP+=n;
 while(r.xp>=need(r.level)){
  r.xp-=need(r.level);r.level++;const card=!r.final&&roomForCard(r)&&(!r.plan02||r.level%T.levelCardEvery===0&&!r.pending.length);
  if(card)r.pending.push('level');
  note(r,'升到 Lv.'+r.level+'！'+(card?'獲得一次技能選擇。':''))
 }
}
// Split a route into stretches of five days. Six remaining days use 3 + 3.
// This guarantees one encounter every two or three days, including the last boss.
function plan(r,after){
 if(taiwan.includes(r.route)){
  if(!r.plan02)B.plan(r);
  r.bossDay=r.plan02.findIndex((k,i)=>i>after&&['boss','mini'].includes(k));
  r.fights=r.plan02.flatMap((v,i)=>['elite','fight'].includes(v)?[i]:[]);return
 }
 const left=r.days?r.days-after:Infinity;
 const span=left===6||left===12?6:left===8?4:Math.min(left,5);
 const last=after+span;
 let a=span===6?3:span===5?pick(r,[2,3]):span===4?2:span;
 r.fights=span>3?[after+a,last]:[last];r.bossDay=last
}
function dayType(r,d){if(r.plan02)return r.plan02[d]==='mini'?'boss':r.plan02[d]==='elite'?'fight':r.plan02[d];return d===r.bossDay?'boss':r.fights.includes(d)?'fight':'event'}
function learn(r,id){
 if(r.alpha&&unique(id)){
  if(r.learned.includes(id))return;
  r.learned.push(id)
 }
 r.skills[id]=(r.skills[id]||0)+1;
 applyNumber(r,id);refreshMods(r);
 if(S.index.get(id)?.key==='upsize'){const n=Math.round(r.entryHP*r.mods.upsize);r.max+=n;r.hp+=n}
 if(id===0)r.atk+=6;
 if(id===2){r.max+=24;heal(r,24)}
}
function start(p,route,len,seed){
 if(p.run||!accessible(p,route)||!p.arsenal[p.weapon])return;
 normalize(p);const t=routes[route],days=t.days;
 const {max,atk,def}=nextLevel(p);p.route=route;
 const r=p.run={weaponRev:1,alpha:true,entryAtk:atk,entryHP:max,learned:[],...quality(p),kit:{},lap:t.lap,theme:t.theme,difficulty:route===6?0:p.diff||0,style:S.current(p).id,drainCents:0,mist:0,pal:-1,aid:-1,aidLv:0,rerolls:2,casts:0,attacks:0,route,days,seed:seed>>>0||1,day:0,done:0,hp:max,max,atk,def,weapon:p.weapon,pet:0,ore:0,berry:0,piece:0,drops:[],rare:0,seen:[],found:[],obtained:[],earned:0,
  skills:skills.map(()=>0),gold:0,stamps:0,nut:true,preserved:false,bosses:0,prevEnemy:-1,
  mode:'begin',enemy:null,log:[],cards:[],scene:-1,notes:'',reward:'',shield:0,
  level:1,xp:0,dayXP:0,pending:[],source:'',final:false,history:[],daily:'',won:0,mana:0,foes:0,carry:[]};
 if(p.sandbox){r.labSafe=!!p.gmSafe;r.labKill=!!p.gmKill}
 B.init(r);refreshMods(r);
 for(const entry of p.legacy||[]){const id=travelCard(entry,p.weapon);if(id==null||petCard.includes(id)||divine(id)){
   p.archivedLegacy??=[];p.archivedLegacy.push(entry);
   if(divine(id))r.legacyOffer=true;
   continue
  }
  learn(r,id);note(r,'帶著「'+skills[id][0]+'」出發。')}
 p.legacy=[];p.last=null;plan(r,0);next(p);return r;
}

// All playable saves share one draw path, including an interrupted run.
const offer=travelOffer;
skills.push(['夜市大獎','本局攻擊力立刻增加 22 點。',11,'神運'],['元氣便當','本局生命上限 +90，回滿生命，防禦 +3。',8,'神運']);
skills.push(['翡翠盔甲','薄荷龜每回合多 4 點護盾、藤球多打 4 點。',7,'薄荷龜專屬'],
 ['冰花綻放','霜兔每回合多打 5 點，偶數回合再削弱敵人 3 點攻擊。',4,'霜兔專屬'],
 ['星夜迴響','星蝠每回合多打 4 點，旅人放絕招時再多打 10 點。',5,'星蝠專屬']);
S.install(skills);
// Append after style installation. Older characters and mid-run skill IDs remain intact.
weapons.push({...weapons[0],id:6,name:'天燈劍',burst:'流火雙斬'});
petKind.push('star');petCard.push(skills.length);skills.push(['暖月','月眉熊掌擊 +5、每回合額外獲得 3 護盾。',7,'月眉熊專屬']);
for(const w of travelIDs)weapons[w]={id:w,...C.weapons[w],base:C.weapons[w].base??15,passive:C.weapons[w].core||C.weapons[w].passive,cards:C.weapons[w].cards||[]};
const numbers=new Map(),variants=[];
for(const [key,name,values,unit,pic] of [...T.stat,...T.extras])for(const value of values){
 const desc={atk:'增加本次旅程的攻擊。',atkPct:'依出發時的攻擊力增加。',hp:'增加生命上限並回復相同數量。',hpPct:'依出發時生命上限增加並回復。',follow:'普攻有機會追擊，鈔票改為全體增傷。',leech:'依實際傷害回復，保留零頭。',crit:'提高暴擊機率。',critDmg:'提升每次暴擊的傷害。',guard:'依實際傷害產生護盾。',energyPlus:'有效普攻與追擊額外充能。',skillAmp:'強化主動技能與神技。'};
 numbers.set(skills.length,{key,value});skills.push([name+' +'+value+unit,desc[key],pic,'通用'])
}
// Expand only after the v1.5.1 numeric cards. Keep the old style and god slots.
for(const w of travelIDs.filter(id=>id<=9)){
 const f=S.book[travelStyles[w-7]],v=C.weapons[w];
 Object.assign(f,{weapon:w,base:v.base,name:v.tag,idea:v.idea,core:v.core,ultimate:v.god,detail:v.detail,deck:v.deck});
 v.deck.forEach(([name,text,key,value,mut],index)=>{
  const id=f.cards[index]??skills.length;f.cards[index]=id;
  S.index.set(id,{flow:f.id,key,value,limit:1,mutation:!!mut});
  skills[id]=[name,text,mut?5:9,v.name+' · '+(mut?'異變':'專屬')];if(mut)variants.push(id)
 });
 skills[f.god]=[v.god,v.detail,10,v.name+' · 神技']
}
function refreshMods(r){
 const f=S.active(r);r.mods={};r.skillGod=!!r.skills[f.god];
 for(const id of f.cards)if(r.skills[id]){const m=S.index.get(id);r.mods[m.key]=m.value}
}
function migrate02(p){
 const r=p.run;if(!r||r.rev02)return;
 r.archived02={kit:r.kit,pal:r.pal,aid:r.aid,pg:r.pg,sg:r.sg};
 const k=r.kit||{},loss=(k.max||0)+boost(p,pKey(r.pal))*6;
 r.entryHP=Math.max(1,r.entryHP-loss);r.max=Math.max(1,r.max-loss);r.hp=Math.min(r.max,r.hp);
 r.entryAtk=Math.max(1,r.entryAtk-(k.atk||0));r.atk=Math.max(1,r.atk-(k.atk||0));
 r.def=Math.max(0,r.def-(k.def||0)-(r.aid<0?0:Math.floor(boost(p,pKey(r.aid))/2)));
 Object.assign(r,{pal:-1,aid:-1,pet:0,pg:-1,sg:-1,kit:{}});
 r.skills=skills.map((_,i)=>r.skills[i]||0);B.migrate(r);refreshMods(r);
 if(r.final&&r.mode==='skill'){r.pending=[];r.cards=[];r.done=r.days;delete r.weaponChoice;settle(p,'win');return}
 if(r.plan02){r.bossDay=r.plan02.findIndex((kind,i)=>i>=r.day&&['mini','boss'].includes(kind))}
 if(r.mode==='skill'&&(new Set(r.cards.map(group)).size!==3||r.cards.some(i=>petCard.includes(i)||!S.index.has(i)&&!numbers.has(i)&&![33,34].includes(i))))redraft(r)
}
function redraft(r){
 const draft={...r,cards:[],pending:[r.source]};travelOffer(draft);r.cards=draft.cards
}
function group(i){
 const m=S.index.get(i),key=numbers.get(i)?.key||({quick:'follow',upsize:'hp',cashCrit:'critDmg',sip:'leech'})[m?.key];
 return key?.replace('Pct','')||({33:'atk',34:'hp'})[i]||i
}
function travelOffer(r,refresh=false){
 const f=S.active(r),old=refresh?r.cards:[],held=new Set([...(r.learned||[]),...r.carry]);
 const legal=id=>Number.isInteger(id)&&!old.includes(id)&&(!unique(id)||(!r.skills[id]&&!held.has(id)));
 const gift=!refresh?r.pending.shift():r.source;r.source=gift;
 const out=[],take=arr=>{
  if(out.length>=3)return;
  const pool=arr.filter(i=>legal(i)&&!out.some(j=>group(i)===group(j)));
  if(pool.length)out.push(pick(r,pool))
 };
 if(r.legacyOffer&&!refresh){take([f.god]);r.legacyOffer=false}
 if(gift==='god'){for(const id of [f.god,33,34])take([id])}
 if(!refresh&&gift==='victory'&&r.enemy?.boss&&r.bosses>=T.bossGift)take([f.god]);
 if(!out.length)take(f.cards);
 const all=[...numbers.keys()],fav=C.weapons[r.weapon]?.fav||{7:['follow','crit','energyPlus'],8:['follow','critDmg','skillAmp'],9:['hp','leech','guard']}[r.weapon]||['atk','hp','crit'];
 if(rand(r)<.65)take(all.filter(i=>fav.includes(group(i))));
 for(let i=0;i<3;i++)take(all);
 r.cards=out;r.mode='skill'
}

function applyNumber(r,id){
 const n=numbers.get(id);if(!n)return;
 const {key,value}=n;
 if(key==='atk')r.atk+=value;
 else if(key==='atkPct')r.atk+=Math.round((alpha.percentBasis==='departure'?r.entryAtk||r.atk:r.atk)*value/100);
 else if(key==='hp'||key==='hpPct'){
  const gain=key==='hp'?value:Math.round((alpha.percentBasis==='departure'?r.entryHP||r.max:r.max)*value/100);r.max+=gain;r.hp+=gain
 }else r[key]=(r[key]||0)+value
}
function unique(id){
 return (id>=12&&id<=37)||S.index.has(id)||petCard.includes(id)
}
function reroll(p){
 const r=p.run;if(!r||r.mode!=='skill'||!r.rerolls||r.source==='god')return false;
 r.rerolls--;offer(r,true);return true
}
const tier=x=>x<.8?0:x<.9?1:x<.95?2:3;
function next(p){
 const r=p.run;if(!r||!['begin','rest'].includes(r.mode))return;
 if(r.day>=r.bossDay)plan(r,r.day);
 r.day++;r.engaged=false;r.notes='';r.reward='';r.enemy=null;r.cards=[];r.dayXP=0;r.fought=false;r.source='';r.daily='';r.scene=-1;
 r.campDay=false;
 if(r.plan02){
  const kind=r.plan02[r.day];
  if(kind==='camp'){
   const hp=heal(r,Math.round(r.max*T.rest));r.mode='rest';r.campDay=true;r.done=r.day;r.pending=[];
   r.notes='決戰前夕・固定休息日';r.daily=r.reward='回復生命 +'+hp+'（上限的 50%）';note(r,r.notes+'　'+r.daily);return
  }
  if(kind!=='event'){fight(p);return}
 }
 const arrival=r.route===tripID&&r.day%5===1;
 const g=r.grade=(arrival||taiwan.includes(r.route)&&r.day%10===1)?0:tier(rand(r));
 const pool=scenes.map((_,i)=>i).filter(i=>i<islandScene&&(scenes[i].grade||0)===g&&(scenes[i].route===undefined||scenes[i].route===(r.theme??r.route)));
 let unseen=pool.filter(i=>!r.history.includes(i));
 if(!unseen.length)unseen=pool.filter(i=>i!==r.history.at(-1));
 const local=unseen.filter(i=>scenes[i].route===(r.theme??r.route));
 const district=taiwan.indexOf(r.route);
 const outing=district>=0&&r.day%10===1;
 r.scene=outing?(r.day===1?travelEvents+district:excursionBase+district*3+Math.floor(r.day/10)-1):arrival?islandScene+stop(r.day):pick(r,local.length&&((r.theme??r.route)>=7||rand(r)<.25)?local:unseen);
 r.history.push(r.scene);if(r.history.length>14)r.history.shift();
 if(!r.seen.includes(r.scene))r.seen.push(r.scene);
 const s=sceneFor(r);r.notes=s.title;r.mode='event';note(r,'第 '+r.day+' 天　'+luck[g]+' ‧ '+s.title+'。'+s.line);
 if(g===1&&roomForCard(r))r.pending.push('god');
 exp(r,25);
 if(s.auto)resolve(p,s.auto[0]==='berry'?'piece':s.auto[0],s.auto[1],s.title)
}
function proceed(p){
 const r=p.run;if(r.final){r.pending=[];r.cards=[];r.done=r.day;settle(p,'win');return}
 if(r.pending.length&&r.plan02&&r.drawCount>=T.cardLimit[+(r.days===60)])r.pending=[];
 if(r.pending.length){offer(r);return}
 if(!r.fought&&dayType(r,r.day)!=='event'){fight(p);return}
 r.done=r.day;r.mode='rest';r.cards=[];r.shield=0;
 if(r.day>=r.bossDay)plan(r,r.day)
}

function fight(p){
 const r=p.run,boss=dayType(r,r.day)==='boss',wave=r.bosses,t=routes[r.route];
 if(r.plan02){
  B.setup(r,r.plan02[r.day],p.threat||1);
  const names=r.squad.map(x=>bestiary[x.id][0]).join('、');r.notes=names;
  note(r,(boss?'首領出現！':'遇見了')+names+'。');return
 }
 const id=boss?t.bosses[r.day===r.days?t.bosses.length-1:wave%t.bosses.length]:pick(r,t.foes.filter(i=>i!==r.prevEnemy));
 if(!boss)r.prevEnemy=id;
 if(!r.found.includes(id))r.found.push(id);
 const extra=r.route===6?Math.max(0,wave-1):0;
 const hpBase=boss?173+wave*78+wave*wave*6:(87+wave*49);
 const atkBase=boss?13+4*wave:8+2.9*wave;
 const islandScale=r.route===tripID?[.74,.87,.96,1][stop(r.day)]:1;
 const hp=difficulty(r.route)*Math.round([1,1.48,2.12][r.difficulty||0]*(p.threat||1)*hpBase*t.hp*islandScale*(1+.081*extra*extra)*(boss?1:.95+.1*rand(r)));
 const atk=difficulty(r.route)*Math.round([1,1.25,1.56][r.difficulty||0]*(p.threat||1)*atkBase*t.atk*islandScale*(1+.055*extra*extra));
 r.enemy={id,boss,hp,max:hp,atk,round:1,playerTurn:true,wind:(r.theme??r.route)===7?5:0,phase:1};
 if(r.route===11){
  const ids=r.skills.flatMap((n,i)=>n&&i!==0&&i!==2?[i]:[]);
  if(ids.length){const id=pick(r,ids);r.seal=[id,r.skills[id]];r.skills[id]=0}
 }
 r.shield=13*r.skills[1];r.mode='fight';r.fought=true;r.foes++;B.legacy(r);refreshMods(r);note(r,(boss?'首領出現！':'遇見了')+bestiary[id][0]+'。')
}
function disaster(r,kind){
 if(kind==='forget'){
  const candidates=r.skills.flatMap((n,i)=>n&&!numbers.has(i)&&i!==33&&i!==34&&!divine(i)?[i]:[]);
  if(candidates.length){
   const i=pick(r,candidates);r.skills[i]--;refreshMods(r);
   if(i===0)r.atk=Math.max(1,r.atk-6);
   if(i===2){r.max-=24;r.hp=Math.min(r.hp,r.max)}
   return skills[i][0]+' −1 層'
  }
 }
 if(kind==='crack'&&r.def>0){r.def--;return '本局防禦 −1'}
 if(kind==='rust'||r.hp<=1){const d=Math.min(3,r.atk-1);r.atk-=d;return '本局攻擊 −'+d}
 const n=Math.min(r.hp-1,Math.ceil(r.max*.14));r.hp-=n;return '生命 −'+n
}
function resolve(p,k,n,title){
 const r=p.run;let res='';
 switch(k){
 case 'ore':case 'berry':case 'piece':r[k]+=n;res=({ore:'強化礦',berry:'旅伴果',piece:'特訓碎片'}[k])+' +'+n;break;
 case 'quiet':res='平安度過，沒有額外收穫';break;
 case 'god':res='獲得一次神運三選一';break;
 case 'hurt':case 'rust':case 'crack':case 'forget':res=disaster(r,k);break;
 case 'gold':r.gold+=n;res='金幣 +'+n;break;
 case 'tea':if(r.hp>=r.max){r.max+=5;r.hp+=5;res='生命上限 +5'}else res='生命 +'+heal(r,n);break;
 case 'heal':if(r.hp===r.max){r.max+=5;r.hp+=5;res='生命上限 +5'}else res='生命 +'+heal(r,n);break;
 case 'atk':r.atk+=n;res='攻擊 +'+n;break;
 case 'def':r.def+=n;res='防禦 +'+n;break;
 case 'skill':if(roomForCard(r)){r.pending.push('gift');res='發現技能卷軸'}else{r.gold+=30;res='金幣 +30'}break;
 case 'buy':r.gold-=8;res='金幣 -8　生命 +'+heal(r,n);break;
 case 'risk':r.hp-=9;r.atk+=n;res='生命 -9　攻擊 +'+n;break;
 case 'pair':r.gold+=n;res='金幣 +'+n+'　生命 +'+heal(r,n);break;
 case 'max':r.max+=n;res='生命上限 +'+n+'　生命 +'+heal(r,n);break;
 case 'first':r.skills[4]++;res='首擊傷害 +21';break;
 case 'xp':exp(r,n);res='額外經驗 +'+n;break
 }
 r.daily=res;r.notes=title;r.reward=res;note(r,title+'　'+res+'（今日事件經驗 +'+r.dayXP+'）');proceed(p)
}
function choose(p,i){
 const r=p.run;if(!r||!Number.isInteger(i))return;
 if(r.mode==='skill'){
  const id=r.cards[i];if(id===undefined)return;r.drawCount++;
  if(r.final)r.carry.push(id);else {
   learn(r,id);
   if(id===33)r.atk+=22;
   if(id===34){r.max+=90;r.hp=r.max;r.def+=3}
   if(divine(id)&&!r.obtained.includes(id))r.obtained.push(id)
  }
  const label=(r.final?'下趟帶上':'習得')+'「'+skills[id][0]+'」';
  note(r,label);r.cards=[];r.source='';r.notes=label;
  proceed(p);return true
 }
 if(r.mode!=='event')return;
 const o=sceneFor(r).opts[i];if(!o||!permitted(r,o))return;
 resolve(p,o[2],o[3],o[0]);return true
}
function permitted(r,o){return !(o[2]==='buy'&&(r.gold<8||r.hp===r.max)||o[2]==='risk'&&r.hp<=9)}
function optText(r,o){
 if(!permitted(r,o))return o[2]==='risk'?'生命不足':r.hp===r.max?'生命已滿':'金幣不足';
 let k=o[2],n=o[3];
 if(k==='max')return '生命上限 +'+n+'，回復 '+healing(r,n)+' 點';
 if(['heal','buy','pair'].includes(k))return (k==='buy'?'花 8 金幣，':k==='pair'?'金幣 +12，':'')+(r.hp===r.max?(k==='heal'?'滿血改為上限 +5':'生命已滿'):'生命 +'+Math.min(r.max-r.hp,healing(r,n)));
 return o[1]
}
function skillText(r,i){
 if(!r?.alpha&&S.index.get(i)?.god&&r?.skills?.[i])return skills[i][1]+' 每多一層，神技傷害再加 25%。';
 if(petCard.includes(i))return '舊版紀錄，暫停生效。';
 if(i===2)return '生命上限 +24，回復 '+healing(r,24)+' 點。';
 if(i===5)return '每次獲勝回復 '+healing(r,10)+' 點生命。';
 if(i===10)return '每次出手回復 '+healing(r,3)+' 點生命。';
 return skills[i][1]
}
function drop(p,r,boss){
 if(boss||rand(r)>=.28)return '';
 r.piece++;return '，特訓碎片 +1'
}
function critRate(r){return B.meter(r).crit/100}
function hit(p){
 const r=p.run;if(!r||r.mode!=='fight')return;
 const e=r.enemy,name=bestiary[e.id][0];let a;
 // Step the pending packet once. Persist its post-shield remainder across the
 // cutscene. Reload and fast-forward both commit it without rerolling a hit.
 if(r.interlude){
  const pending=r.interlude;delete r.interlude;
  Object.assign(r,pending.after);B.sync(r);
  a={player:true,round:e.round,tag:'轉場結束',hits:[],incoming:[],phases:[],summons:[],deaths:pending.deaths,wards:[],damage:0,taken:0,block:0,heal:0,ward:0,speed:1,combo:r.combo,total:r.damage02,resumed:true}
 }else{
  const mana=r.mana;
  a=B.step(r);
  if(a.phases.length){
   const first=a.phases[0];
   r.interlude={phases:a.phases,after:{squad:r.squad,mana:r.mana},deaths:a.deaths};
   r.squad=r.squad.map(x=>x.uid===first.uid?{...x,hp:first.hp,shield:first.shield,phase:first.key==='eclipse'?0:first.phase}:x);
   r.mana=mana;a.deaths=[];B.sync(r);
   for(const f of a.phases)note(r,'轉場・'+f.name);
   return a
  }
 }
 if(r.practice){
  if(!e.hp||!r.hp||e.round>6){a.outcome='trial';r.mode='trial'}return a
 }
 if((!e.hp||r.hp<=0)&&r.seal){r.skills[r.seal[0]]=r.seal[1];r.seal=null;refreshMods(r)}
 if(r.hp<=0){r.pending=[];r.cards=[];r.final=false;settle(p,'loss');a.outcome='loss'}
 else if(e.hp<=0){
  const pay=gain(p,e.boss?28+r.bosses*4:10+Math.floor(rand(r)*5));
  let delta=heal(r,r.skills[5]*10);
  let loot='金幣 +'+pay+drop(p,r,e.boss);
  if(e.boss){r.ore+=2;r.piece+=2;loot+='，礦、碎片各 +2'}
  else {r.ore++;loot+='，強化礦 +1'}
  if(e.boss){
   const marks=r.nut?2:1;r.preserved=r.preserved||r.nut;r.stamps+=marks;r.bosses++;
   loot+='，郵戳 +'+marks;
   if(r.days!==r.day){delta+=heal(r,44);r.nut=true;loot+='，補給烤栗子'}
  }
  if(delta)loot+='，生命 +'+delta;
  const xp=e.boss?65:45;
  r.won++;r.notes='擊敗'+name;r.reward=loot;r.shield=0;a.outcome='win';
  note(r,r.notes+'！'+loot+'，經驗 +'+xp);
  r.final=!!(e.boss&&r.day===r.days);
  if(!r.final&&roomForCard(r)&&(e.boss||!r.plan02||r.won===1||r.won%T.freeCardEvery===0))r.pending.push('victory');
  exp(r,xp);
  if(r.final)r.done=r.day;
  proceed(p)
 }
 return a
}

function practice(style,pal,aid,mode=2,rarity=null,w=S.book[style]?.weapon){
 if(!travelIDs.includes(w))return;
 const p=fresh();p.weapon=w;const r=start(p,24,0,3729),f=S.active(r);
 Object.assign(r,{day:8,practice:mode+1,grade:0,source:'',daily:'',cards:[],pending:[],follow:mode===3?45:10,log:[],engaged:true});
 if(mode>=1)for(const id of f.cards)learn(r,id);
 if(mode>=2)learn(r,f.god);
 B.setup(r,'fight');r.squad=[];
 for(const key of ['tea','egg','bike'])B.spawn(r,key,4400,7);
 B.sync(r);return p
}
function finishBattle(p){
 // Skipping omits presentation only. The same engine settles each turn once.
 let count=0;
 while(p.run?.mode==='fight'&&count++<50000)hit(p)
}
function settle(p,status){
 const r=p.run;if(!r)return;
 if(r.interlude&&status==='retire'){hit(p);if(p.run!==r)return}
 if(status==='win'&&(!r.days||r.done!==r.days||r.hp<=0))return;
 if(r.final){status='win';p.legacy=r.carry.slice()}
 const key=r.route+'-'+r.days+(r.difficulty?'-'+r.difficulty:''),old=p.records[key]||{best:0,wins:0,tries:0};
 const won=status==='win',first=won&&!old.wins;
 p.records[key]={best:Math.max(old.best,r.done),wins:old.wins+(won?1:0),tries:old.tries+1};
 const real=status!=='retire'||r.won>0;
 r.earned=(real?20:0)+r.done*3+r.won*6+r.bosses*8+(won?35:0);
 if(real){r.ore++;r.piece+=2}
 const milestone=first&&!taiwan.includes(r.route)&&r.route!==tripID&&routes[r.route].theme%2===1;
 if(first){r.ore+=4;r.piece+=4;r.gold+=50}
 if(milestone){r.ore+=6;r.piece+=6;r.earned+=100}
 if(won){
  normalize(p);
  if(r.route===11)p.crown=true;
  prize(p,r);
  const pos=main.indexOf(r.route),dest=taiwan.includes(r.route)?Math.min(28,r.route+1):r.route===tripID?24:pos<0?(r.route===11?12:13):main[Math.min(pos+1,main.length-1)];
  if(pos>=0)p.open=Math.max(p.open,dest);
  p.route=dest;
  r.destination=dest
 }
 if(real){
  const factor=difficulty(r.route);
  r.gold=factor*Math.round(r.gold*B.mode(r).gold*(p.goldBoost||1));
  r.earned*=factor;
  if(factor===2)for(const k of ['ore','berry','piece'])r[k]=Math.ceil(r[k]*1.5);
  if(first&&(factor===2||[11,12].includes(r.route))){
   r.bonusTicket=factor===2?2:r.route===11?5:10;p.ticket=(p.ticket||0)+r.bonusTicket
  }
 }
 for(const i of r.drops){if(i<6){p.arsenal[i]=Math.max(1,p.arsenal[i]);p.stars[i]??=[1,0,0]}} // Already awarded before upgrade.
 r.rankBefore=rank(p.xp);p.xp+=r.earned;r.rankAfter=rank(p.xp);
 for(const key of ['ore','berry','piece'])p[key]+=r[key];
 for(const [a,b] of [['found','found'],['seen','seen'],['divines','obtained']])p[a]=[...new Set(p[a].concat(r[b]))];
 p.wins+=won?1:0;p.balance+=r.gold;p.stamps+=r.stamps;
 p.tried??=[];if(!p.tried.includes(r.weapon))p.tried.push(r.weapon);
 const checks=[won&&r.route===0,r.preserved,...[1,2,3,4].map(x=>won&&r.route===x),r.route===6&&r.done>=20,p.stamps>=20,r.skills.filter(Boolean).length>=3,won&&r.route===5,travelIDs.every(w=>p.tried.includes(w)),p.divines.length>0,false,p.seen.length>=40];
 const unlocked=checks.flatMap((ok,i)=>ok&&!p.album.includes(i)?[i]:[]);
 p.album.push(...unlocked);p.last={...r,status,unlocked,first,milestone,record:r.done>old.best};p.run=null;travelSave(p)
}
const api={B,C,group,refreshMods,travelOffer,learn,toTravel,selectTravel,sceneFor,taiwan,chapters,alpha,variants,travelIDs,travelStyles,monsters,twProgress,wonRegion,numbers,unique,catalog,tripID,stops,stop,slots,sets,gearName,outfit,wear,drill,cost,wKey,pKey,pieceValue,riders,mounts,grades,gifts,spirits,grade,quality,progress,main,firstTour,returnTour,normalize,difficulty,styles:S.book,styleOf:S.active,current:S.current,setStyle:S.equip,styleMeta:id=>S.index.get(id),styleMeter:S.meter,burstName,burstDesc,practice, fresh,migrate,pals,reroll,manaMax,setPair,petCard,petKind,petText,need,routes,skills,scenes,bestiary,equip,badges,start,choose,next,hit,finishBattle,eat,upgrade,price,settle,dayType,healing,skillText,optText,permitted,rank,accessible,nextLevel,train,equipWeapon,divine,critRate,luck,weapons,tier};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Forest=api;
})(globalThis);

;
