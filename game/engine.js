/* 萌獸冒險團・橡果郵局 V1.2 — 騎士與坐騎 */
const mounts=['萊恩','咪菇','茶茶'],riders=['男生','女生'];
(function(root){
'use strict';
const S=typeof module!=='undefined'&&module.exports?require('./styles.js'):root.ForestStyles;
const routes=[
 ['初心森林',20,'穿過螢光樹洞，交給菇王第一封信。',[0,1,2],[3,4,3,3],1.23,1.18],
 ['晴浪港灣',22,'趕在漲潮前，帶去燈塔的點燈密令。',[6,0,2],[3,6,4,6],1.61,1.5],
 ['楓鈴山道',24,'循著風鈴聲，送一封寄給秋天的信。',[7,1,6],[7,4,6,7,4],1.97,1.78],
 ['星晶洞窟',26,'在晶礦深處找出微弱的求救訊號。',[8,2,7],[4,8,5,6,8],2.29,1.95],
 ['白絨雪村',28,'在雪停之前，替小熊送回家書。',[9,8,6],[9,5,7,8,4,9],2.52,2.09],
 ['雲頂鐘城',30,'午夜鐘響前，送達最後一封信。',[10,9,7],[10,4,8,9,5,11],2.84,2.28],
 ['極光無盡',0,'每五天一位首領，直到倒下或主動結算。',[0,1,2,6,7,8,9,10],[3,6,7,8,9,11],1.1,1.12],
 ['風車丘陵',25,'風盾擋下前五段攻擊的七成傷害，連擊能迅速破盾。',[1,2,6],[3,7,4,5,7],2.96,2.31],
 ['霧潮群島',26,'漲潮時可選擇低潮捷徑或燈塔補給。',[6,8,9],[6,4,8,9,6],3.12,2.42],
 ['星軌車站',27,'末班車的守衛在戰敗後會重整裝甲，再戰一次。',[7,8,10],[8,4,9,5,11],3.27,2.52],
 ['熔岩火山',28,'熔岩每次反擊額外灼燒 5 點生命。',[6,7,10],[7,10,3,6,10],3.44,2.6],
 ['遺忘神殿',29,'每場戰鬥有一項隨機技能暫時失效。',[2,8,9],[8,4,10,9,5,8],3.61,2.7],
 ['深淵王座',30,'末座之王有三階段。每次重生都會提升攻擊。',[5,9,10],[5,8,9,10,4,11],3.81,2.81]
].map(([name,days,desc,foes,bosses,hp,atk],i)=>({name,days,desc,foes,bosses,hp,atk,gold:1+.12*i}));
const weapons=[
 ['疾風劍','連擊','偶數回合追斬 10 點。','疾風斬','環刃','追斬再加 14 點。','劍氣','每次出手追加 7 點。','風神亂舞','每回合追加三道風刃，各打 15 點。'],
 ['潮汐盾','反傷','開場有 20 護盾，受擊反彈 6 點。','震海盾','浪甲','每場再加 24 護盾。','尖刺','受擊再反彈 14 點。','海神壁壘','每回合加 12 護盾，追加 26 點盾擊。'],
 ['熔岩錘','重擊','每 3 回合震地，多打 32 點。','裂地錘','碎岩','首回合多打 32 點。','餘震','出手追加 8 點餘震。','天崩地裂','奇數回合落下隕石，追加 74 點。'],
 ['森羽弓','連射','每回合多射一支 8 點的箭。','流星雨','雙羽','多射一支 10 點的箭。','鷹眼','暴擊率 +12%，暴擊再加 16 點。','萬箭齊發','每回合追加四箭，每箭 11 點。'],
 ['赤纓槍','穿刺','首回合突刺，多打 25 點。','穿雲槍','回馬槍','偶數回合追刺 22 點。','破陣','敵人半血以下，多打 22 點。','龍魂貫日','每回合追刺 28 點，首回合再加 55 點。'],
 ['星火銃','爆燃','每回合點燃敵人，灼燒 8 點。','爆裂彈','火藥','每次灼燒再加 9 點。','跳彈','每 3 回合多射 38 點。','星火燎原','每回合灼燒 26 點，偶數回合再爆炸 40 點。']
].map(([name,tag,passive,burst,a,b,c,d,g,h],id)=>({id,name,tag,passive,burst,cards:[[a,b],[c,d],[g,h]],base:15+id*3}));
const bursts=['雙斬，偶數回合另發動追斬。','衝撞兩次，再獲得 15 點護盾。','重擊地面，第三回合威力更高。','連發三箭，逐箭結算。','穿甲兩次，這場之後的主攻 +8。','發射兩枚燃燒彈，這場灼燒 +12。'];
weapons.forEach((w,i)=>w.action=bursts[i]);
const luck=['一般','神運','沒事','災難'];
const pals=[
 ['雷喵','落雷','每回合落雷打 8 點。騎士暴擊時再電一次。',10,'#ffd454'],
 ['焰啾','連發','每回合連射兩顆火球，各打 5 點。',11,'#ff875b'],
 ['泡泡','治癒','水彈打 4 點，並為騎士回復 3 點生命。',8,'#63ebdd'],
 ['薄荷龜','護盾','藤球打 5 點，並給騎士 4 點護盾。',7,'#9de775'],
 ['霜兔','冰霜','冰晶打 8 點，偶數回合削弱敵人下一擊。',4,'#c3caff'],
 ['星蝠','共鳴','星彈打 7 點，施放絕招時額外打 15 點。',5,'#eba5ff']
];
const skills = [
 ['疾風羽','攻擊力增加 6 點。',11,'攻擊'],
 ['葉片盾','每場戰鬥多 13 點護盾。',7,'防守'],
 ['莓果汁','生命上限增加 24，並回復 24 點。',8,'回復'],
 ['雙刃斬','每次偶數回合攻擊多打 16 點。',9,'連擊'],
 ['破曉信','每場首擊額外造成 21 點傷害。',3,'先手'],
 ['花露蜜','每次打贏敵人，回復 10 點生命。',1,'回復'],
 ['刺栗甲','敵人每次攻擊，反彈 8 點傷害。',6,'反擊'],
 ['幸運星','暴擊率增加 24%，暴擊傷害加倍。',0,'暴擊'],
 ['引雷針','每 3 回合多打 36 點。',10,'雷擊'],
 ['流星斬','每回合有五成機會追加 12 點。',4,'連斬'],
 ['溪水刃','每次出手回復 3 點生命。',8,'吸血'],
 ['重劈','第 2 回合多打 28 點傷害。',9,'爆發'],
 ['雷雲共鳴','雷喵每次落雷多打 6 點，引雷針也再加 12 點。',10,'雷喵專屬'],
 ['燎原火羽','焰啾再射一發，觸發連斬時每顆火球多打 2 點。',11,'焰啾專屬'],
 ['潮汐之心','泡泡多回復 2 點生命。每回合多 4 點護盾。',8,'泡泡專屬']
];

for(const w of weapons)w.cards.forEach(([name,desc],i)=>skills.push([name,desc,9,i===2?'神級':w.tag+'專屬']));
const divine=id=>id>=15&&id<33&&(id-15)%3===2||!!S.index.get(id)?.god;
const burstName=r=>{const f=S.active(r);return f&&r.skills[f.god]?f.ultimate:weapons[r.weapon].burst};
const burstDesc=r=>{const f=S.active(r);return f&&r.skills[f.god]?f.detail:weapons[r.weapon].action};
const bestiary=[
 ['露珠凍','偶數回合出手後，回復 5 點生命。'],
 ['刺栗球','每次受到主攻，少受 2 點傷害。'],
 ['紫絨蛾','每次偶數回合多打 5 點傷害。'],
 ['紅傘菇王','蓄力蓋擊！每 3 回合重擊一次。'],
 ['古樹石鴞','首擊抵擋 12 點傷害，偶數回合反攻。'],
 ['月影守衛','生命剩下一半時，攻擊力提高 40%。']
,['鐵鉗船長','每回合擋 4 點主攻傷害，每 3 回合多打 8 點。'],
 ['楓火狸','首回合突襲，多打 8 點。'],['晶角龍','偶數回合抵擋 10 點主攻，攻擊增加 8 點。'],
 ['雪帽熊','每 3 回合擲雪球，造成 1.6 倍傷害。'],['發條蜂','偶數回合連刺，傷害增加 35%。'],
 ['日輪騎士','首回合擋 24 點，半血以下增加 45% 攻擊。']
];
const equip=[
 ['訓練手套','每級增加 2 點攻擊力',9,42,5],
 ['旅行郵包','每級增加 10 點生命上限',2,32,5],
 ['旅人護甲','每級增加 1 點防禦力',7,65,4]
];
const scenes=[
 {title:'斷橋邊的渡船',line:'船伕在對岸招手，旁邊還有一條開滿野花的山徑。',pic:4,opts:[['幫忙搖槳','金幣 +18','gold',18,0],['走山徑採藥','生命 +24','heal',24,8]]},
 {title:'風裡的紅圍巾',line:'小松鼠的攤子被風吹亂了。牠願意把一件好東西送給你。',pic:2,opts:[['收下磨刀石','攻擊力 +3','atk',3,11],['修補披肩','防禦力 +1','def',1,7]]},
 {title:'樹洞裡的寶箱',line:'箱蓋上刻著兩個鎖孔。一旦轉動鑰匙，另一格就會鎖住。',pic:5,opts:[['開金色鎖','金幣 +22','gold',22,0],['開綠色鎖','獲得 1 次技能三選一','skill',1,4]]},
 {title:'螢火蟲藥鋪',line:'小小藥瓶發出橘色的光。藥師也願意免費請你喝茶。',pic:8,opts:[['買蜂蜜藥水','花 8 金幣，生命 +46','buy',46,8],['喝一杯茶','生命 +16','heal',16,1]]},
 {title:'落下的信',line:'你在樹根旁發現一封被雨水打溼的信。',pic:3,opts:[['親自繞路送達','失去 9 點生命，攻擊力 +5','risk',5,9],['託鳥兒轉送','金幣 +12，生命 +12','pair',12,3]]},
 {title:'鈴聲岔路口',line:'路牌上停著一隻小鳥。牠知道兩條通往山頂的捷徑。',pic:9,opts:[['向山上走','生命上限與生命 +18','max',18,6],['追著鈴聲跑','每場首擊傷害 +21','first',21,9]]},
 {title:'偷吃的小烏鴉',line:'烏鴉叼走了你的便當，卻掉下一把金鑰匙。',pic:5,opts:[['把便當追回來','生命上限 +18','max',18,6],['尋找鑰匙的主人','金幣 +26','gold',26,0]]},
 {title:'風車下的訓練場',line:'老劍士敲了敲木樁，邀騎士練一招。',pic:7,opts:[['練習進攻','攻擊力 +4','atk',4,11],['練習格擋','防禦力 +2','def',2,7]]},
 {title:'星星墜入池塘',line:'水面浮著一封信，信封藏著一顆星星。',pic:3,opts:[['收下星砂','額外經驗 +40','xp',40,10],['寄給好朋友','金幣 +20','gold',20,3]]},
 {title:'迷路的小鴨',line:'小鴨跟著你走了好遠，終於找到媽媽。鴨媽媽送了謝禮。',pic:0,auto:['gold',14]},
 {title:'順風的山坡',line:'披風被風吹得鼓鼓的。騎士一口氣跑過三座小土丘。',pic:11,auto:['atk',2]},
 {title:'發光的郵筒',line:'信箱裡躺著前輩的冒險筆記，趁著午休讀了兩頁。',pic:3,auto:['xp',30]},
 {title:'剛出爐的栗子派',line:'香味從風車後飄來，熱呼呼的栗子派分了你一大塊。',pic:6,auto:['max',9]},
 {title:'草叢裡的零錢',line:'一腳踩進鬆軟的草叢，腳下竟然傳出叮叮聲。',pic:0,auto:['gold',11]},
 {title:'溪畔的藥草',line:'騎士摘下幾片薄荷葉，泡了一杯清涼的茶。',pic:8,auto:['tea',22]},
 {title:'小刺蝟的護身符',line:'你替小刺蝟拔掉腳上的倒刺，牠送了一面迷你木盾。',pic:7,auto:['def',1]},
 {title:'樹上的風鈴',line:'鈴鐺響了三聲，你發現樹下有一條近路。',pic:9,auto:['xp',22]},
 {title:'落在武器的雷光',line:'烏雲散開了，武器還在劈啪作響。',pic:10,auto:['atk',3]},
 {title:'松鼠快遞',line:'你幫松鼠搬完了一冬天的松果，收到一小袋工錢。',pic:2,auto:['gold',18]},
 {title:'柚子溫泉',line:'柚子在水面轉圈，騎士舒舒服服地泡了十分鐘。',pic:8,auto:['tea',30]},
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
小小休息站|郵包裡多了一瓶涼茶。|tea|32
一日站長|分揀了一百封信，拿到熟練郵差的印章。|xp|45
背包的暗袋|找到了以前藏起來的小零錢袋。|gold|25
神木年輪|一隻瓢蟲沿著樹輪帶你走完一圈。|max|16|0
森林音樂會|你用樹枝敲起節拍，松鼠送來一張樂譜。|skill|1|0
菇傘工坊|小蘑菇換掉舊傘，留下一整片防水布。|def|2|0
燈塔值夜|守到漁船全都平安靠岸，船長分了你一袋礦石。|ore|3|1
瓶中信|海浪捎來遠方弓手的練習筆記。|skill|1|1
沙灘尋寶|寄居蟹從沙裡挖出了失落的星砂。|piece|3|1
神社繪馬|寫下心願後，紅葉化成金光。|atk|5|2
鈴鐺大會|把小鈴掛上楓樹，樹神傳授了絕招。|skill|1|2
楓糖茶會|喝一口香甜的熱茶，渾身暖洋洋。|max|20|2
發光礦脈|循著晶石的共鳴聲，挖到純淨的強化礦。|ore|4|3
回音密室|聽見未來的自己大聲唸出招式名稱。|skill|1|3
藏在石頭裡的花|水晶花在指尖綻開，變成晶甲。|def|2|3
雪橇競速|和小熊滑過冰湖，贏得一籃寵物果。|berry|4|4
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
opt('陌生的腳印','大腳印走進草叢，小腳印通往果園。',4,['追尋大腳印','技能三選一','skill',1,4],['去果園幫忙','寵物果 +3','berry',3,8]);
opt('星砂市集','今天用舊地圖就能交換貨物。',5,['一袋星砂','武器碎片 +3','piece',3,10],['旅行便當','生命上限與生命 +22','max',22,6]);
opt('寫給明天的信','紙只有一張，該留下什麼？',3,['記下招式','技能三選一','skill',1,9],['畫下旅途','額外經驗 +55','xp',55,4]);
opt('兩條隧道','一邊有礦車聲，一邊有水滴聲。',5,['推動礦車','強化礦 +2','ore',2,7],['尋找泉水','生命上限與生命 +20','max',20,8]);
opt('修理郵車','車輪磨損了，一起來換新輪胎。',2,['留下練習','本局防禦 +2','def',2,7],['拿取酬勞','金幣 +36','gold',36,0]);
addEvents(`
金色的第七封信|信封裡掉出一枚會實現心願的金色郵戳。|god
流星許願池|銀河落入池塘，水面照出三種未來。|god
龍王的珍藏|巨龍推來一口金箱，讓騎士挑一件。|god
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
const badges=[['第一封信','通過初心森林',3],['栗子守護者','保留烤栗子擊敗首領',6],['海風信使','通過晴浪港灣',4],['楓色迴音','通過楓鈴山道',9],['晶石之心','通過星晶洞窟',7],['雪國來客','通過白絨雪村',11],['百折不撓','無盡走完 20 天',10],['集郵家','累積 20 枚郵戳',1],['雷聲大作','一趟學會 3 種技能',5],['天空郵差','通過雲頂鐘城',3],['武器大師','收集 6 件武器',9],['神之眷顧','取得神級招式',10],['夥伴好感','寵物達 5 級',8],['千里足跡','發現 40 個事件',4]];
// Only normal attacks add mana. Pulse effects, pets and attack speed never tick this counter.
const manaMax=3,petCard=[12,13,14,35,36,37],petKind=['volt','fire','aqua','leaf','ice','star'];
function petText(id,level,assist=false){
 const n=level-1;
 return (assist?[
  '落雷 '+(16+2*n)+' 點，普攻暴擊時加倍。',
  '連射 3 顆火球，每顆 '+(7+n)+' 點。',
  '回復 '+(10+n)+' 點生命。',
  '獲得 '+(14+n*2)+' 點護盾。',
  '冰晶 '+(10+2*n)+' 點，敵人下一擊減弱 10 點。',
  '星彈 '+(15+2*n)+' 點，敵人半血以下多打 16 點。'
 ]:[
  '落雷 '+(8+n*2)+' 點，騎士暴擊再追擊一次。',
  '連射兩顆火球，每顆 '+(5+n)+' 點。',
  '水彈 '+(4+2*n)+' 點，回復 '+(3+Math.floor(n/3))+' 點生命。',
  '藤球 '+(5+n*2)+' 點，獲得 '+(4+Math.floor(n/3))+' 點護盾。',
  '冰晶 '+(8+n*2)+' 點，偶數回合使敵人下一擊減弱 6 點。',
  '星彈 '+(7+n*2)+' 點，騎士放絕招時多打 15 點。'
 ])[id]
}
for(const [i,title,line,opts] of [
 [7,'無風的午後','為山丘的風車重新引風。',[['轉動葉片','攻擊力 +5','atk',5,9],['修補木軸','強化礦 +4','ore',4,2]]],
 [8,'漲潮前的岔路','快送到或先補給，騎士需要做個決定。',[['低潮捷徑','額外經驗 +75','xp',75,4],['繞往燈塔','恢復生命 65','heal',65,8]]],
 [9,'星軌車票','列車長願意交換最後一張座位票。',[['站著搭車','金幣 +60','gold',60,0],['靠窗休息','生命上限 +32','max',32,7]]],
 [10,'火山溫泉','熔岩縫隙冒出暖暖的水氣。',[['泡湯','恢復生命 80','heal',80,8],['採集礦石','強化礦 +5','ore',5,2]]],
 [11,'記憶石板','神殿的石板上留下兩種銘文。',[['研讀','技能三選一','skill',1,11],['拓印','防禦力 +3','def',3,7]]],
 [12,'王座前的約定','騎士拆開了寄給自己的信。',[['相信夥伴','攻擊力 +7','atk',7,9],['守護郵局','生命上限 +42','max',42,3]]]
])scenes.push({title,line,pic:3,route:i,opts});
function setPair(p,lead,aid){
 if(p.run||!Number.isInteger(lead)||!pals[lead]||!Number.isInteger(aid)||(aid!==-1&&!pals[aid])||aid===lead)return false;
 p.pal=lead;p.aid=aid;return true
}
function fresh(){return {v:6,rider:0,mount:0,styles:weapons.map(w=>w.id*2),pal:0,aid:2,balance:0,stamps:0,gear:[0,0,0],records:{},wins:0,album:[],speed:1,mute:false,run:null,last:null,legacy:[],xp:0,open:0,route:0,weapon:0,arsenal:[1,0,0,0,0,0],pets:[1,1,1,1,1,1],ore:0,berry:0,piece:0,seen:[],found:[],divines:[],past:0}}
function migrate(old){
 if(old?.v===6)return old;
 if(old?.v===5){
  const p=JSON.parse(JSON.stringify(old));p.v=6;p.styles=weapons.map(w=>w.id*2);
  // A pending choice or battle stays on its original legal deck until settlement.
  for(const r of [p.run,p.last].filter(Boolean)){
   delete r.style;r.skills=skills.map((_,i)=>r.skills[i]||0)
  }
  return p
 }
 if(old?.v===4){
  // Do not mutate the source or change any choice, day, encounter or RNG state.
  const p=JSON.parse(JSON.stringify(old));p.v=5;p.aid=p.pal===2?3:2;
  p.pets=pals.map((_,i)=>p.pets[i]||1);
  for(const r of [p.run,p.last].filter(Boolean)){
   r.skills=skills.map((_,i)=>r.skills[i]||0);
   r.aid=r.pal===p.aid?-1:p.aid;r.aidLv=p.pets[r.aid]||1;
   r.mana=r.super?manaMax:Math.min(2,r.charge||0);r.casts=0;r.attacks=0;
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
const rank=x=>1+Math.floor(x/100),accessible=(p,i)=>!!routes[i]&&(i===6||i<=p.open);
function nextLevel(p,w=p.weapon){
 const n=rank(p.xp)-1,l=p.arsenal[w]-1;
 const boost=(k)=>{const a=p.stars?.[k];return a?a[0]+1+2*a[1]:0};
 return {max:135+p.gear[1]*10+6*n+boost(p.pal+6)*6+boost(13)*5,atk:22+p.gear[0]*2+n+3*l+boost(w)+boost(12),def:2+p.gear[2]+Math.floor(n/4)+Math.floor((boost(14)+boost(p.aid<0?15:p.aid+6))/2)}
}
function train(p,kind,i){
 if(p.run)return false;
 const arr=kind==='ore'?p.arsenal:p.pets;
 if(!['ore','berry'].includes(kind)||!arr[i]||arr[i]>=10||p[kind]<arr[i]+1)return false;
 p[kind]-=arr[i]+1;arr[i]++;return true
}
function equipWeapon(p,i){
 if(p.run||!weapons[i])return false;
 if(!p.arsenal[i]){if(p.piece<10)return false;p.piece-=10;p.arsenal[i]=1}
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
function eat(p){const r=p.run;if(!r||!r.nut||r.hp>=r.max||r.final)return 0;r.nut=false;return heal(r,35)}
function note(r,s){r.log.push(s);if(r.log.length>24)r.log.shift()}
function gain(p,n){const r=p.run;const gold=Math.round(n*routes[r.route].gold);r.gold+=gold;return gold}
function need(level){return Math.min(180,80+(level-1)*14)}
function exp(r,n){
 r.xp+=n;r.dayXP+=n;
 while(r.xp>=need(r.level)){
  r.xp-=need(r.level);r.level++;r.pending.push('level');
  note(r,'升到 Lv.'+r.level+'！獲得一次技能選擇。')
 }
}
// Split a route into stretches of five days. Six remaining days use 3 + 3.
// This guarantees one encounter every two or three days, including the last boss.
function plan(r,after){
 const left=r.days?r.days-after:Infinity;
 const span=left===6||left===12?6:left===8?4:Math.min(left,5);
 const last=after+span;
 let a=span===6?3:span===5?pick(r,[2,3]):span===4?2:span;
 r.fights=span>3?[after+a,last]:[last];r.bossDay=last
}
function dayType(r,d){return d===r.bossDay?'boss':r.fights.includes(d)?'fight':'event'}
function learn(r,id){
 r.skills[id]++;
 if(id===0)r.atk+=6;
 if(id===2){r.max+=24;heal(r,24)}
}
function start(p,route,len,seed){
 if(p.run||!accessible(p,route))return;
 const t=routes[route],days=t.days;
 const {max,atk,def}=nextLevel(p);p.route=route;
 const aid=p.aid===p.pal?-1:p.aid;
 const r=p.run={difficulty:route===6?0:p.diff||0,style:S.current(p).id,drainCents:0,mist:0,pal:p.pal||0,aid,aidLv:p.pets[aid]||1,rerolls:2,casts:0,attacks:0,route,days,seed:seed>>>0||1,day:0,done:0,hp:max,max,atk,def,weapon:p.weapon,pet:p.pets[p.pal],ore:0,berry:0,piece:0,drops:[],rare:0,seen:[],found:[],obtained:[],earned:0,
  skills:skills.map(()=>0),gold:0,stamps:0,nut:true,preserved:false,bosses:0,prevEnemy:-1,
  mode:'begin',enemy:null,log:[],cards:[],scene:-1,notes:'',reward:'',shield:0,
  level:1,xp:0,dayXP:0,pending:[],source:'',final:false,history:[],daily:'',won:0,mana:0,foes:0,carry:[]};
 for(const id of p.legacy||[]){learn(r,id);note(r,'帶著「'+skills[id][0]+'」出發。')}
 p.legacy=[];p.last=null;plan(r,0);next(p);return r;
}

function offer(r,refresh=false){
 if(!refresh)r.cards=[];
 const w=weapons[r.weapon],base=w.base,f=S.active(r);
 if(!refresh)r.source=r.pending.shift();
 if(r.source==='god'){
  r.cards=[f?f.god:base+2,33,34];r.mode='skill';return
 }
 const pool=Array.from({length:12},(_,i)=>i).filter(i=>(i!==7||r.skills[7]<3)&&(!refresh||!r.cards.includes(i)));
 let exclusive=(f?f.cards.filter(id=>r.skills[id]<S.index.get(id).limit):[base,base+1]).filter(i=>!r.cards.includes(i));
 // With the first two bosses down even an unlucky run can choose its keystone.
 if(f&&!refresh&&!r.final&&r.source==='victory'&&r.enemy.boss&&r.bosses>=2&&!r.skills[f.god])exclusive=[f.god];
 else if(f){
  const newOnes=exclusive.filter(i=>!r.skills[i]);
  if(newOnes.length&&rand(r)<.72)exclusive=newOnes
 }
 const special=petCard[r.pal];
 if(!r.final&&!r.cards.includes(special))pool.push(special);
 const cards=[];
 if(!r.final&&exclusive.length)cards.push(pick(r,exclusive));
 if(r.source==='victory'&&r.won===1&&!r.final&&!refresh){cards.push(special);if(pool.includes(special))pool.splice(pool.indexOf(special),1)}
 while(cards.length<3)cards.push(pool.splice(Math.floor(rand(r)*pool.length),1)[0]);
 r.cards=cards;r.mode='skill'
}
skills.push(['群星祝福','本局攻擊力立刻增加 22 點。',11,'神運'],['神木之心','本局生命上限 +90，回滿生命，防禦 +3。',8,'神運']);
skills.push(['翡翠盔甲','薄荷龜每回合多 4 點護盾、藤球多打 4 點。',7,'薄荷龜專屬'],
 ['冰花綻放','霜兔每回合多打 5 點，偶數回合再削弱敵人 3 點攻擊。',4,'霜兔專屬'],
 ['星夜迴響','星蝠每回合多打 4 點，騎士放絕招時再多打 10 點。',5,'星蝠專屬']);
S.install(skills);
function reroll(p){
 const r=p.run;if(!r||r.mode!=='skill'||!r.rerolls||r.source==='god')return false;
 r.rerolls--;offer(r,true);return true
}
const tier=x=>x<.8?0:x<.9?1:x<.95?2:3;
function next(p){
 const r=p.run;if(!r||!['begin','rest'].includes(r.mode))return;
 if(r.day>=r.bossDay)plan(r,r.day);
 r.day++;r.engaged=false;r.notes='';r.reward='';r.enemy=null;r.cards=[];r.dayXP=0;r.fought=false;r.source='';r.daily='';r.scene=-1;
 const g=r.grade=tier(rand(r));
 const pool=scenes.map((_,i)=>i).filter(i=>(scenes[i].grade||0)===g&&(scenes[i].route===undefined||scenes[i].route===r.route));
 let unseen=pool.filter(i=>!r.history.includes(i));
 if(!unseen.length)unseen=pool.filter(i=>i!==r.history.at(-1));
 const local=unseen.filter(i=>scenes[i].route===r.route);
 r.scene=pick(r,local.length&&(r.route>=7||rand(r)<.25)?local:unseen);
 r.history.push(r.scene);if(r.history.length>14)r.history.shift();
 if(!r.seen.includes(r.scene))r.seen.push(r.scene);
 const s=scenes[r.scene];r.notes=s.title;r.mode='event';note(r,'第 '+r.day+' 天　'+luck[g]+' ‧ '+s.title+'。'+s.line);
 if(g===1)r.pending.push('god');
 exp(r,25);
 if(s.auto)resolve(p,s.auto[0],s.auto[1],s.title)
}
function proceed(p){
 const r=p.run;
 if(r.final){
  // 破關後不再跳選技能：待選獎勵自動帶一個技能到下趟，直接結算。
  while(r.pending.length){offer(r);const id=r.cards[0];if(id!==undefined)r.carry.push(id);r.cards=[];r.source=''}
  r.done=r.day;settle(p,'win');return
 }
 if(r.pending.length){offer(r);return}
 if(!r.fought&&dayType(r,r.day)!=='event'){fight(p);return}
 r.done=r.day;r.mode='rest';r.cards=[];r.shield=0;
 if(r.day>=r.bossDay)plan(r,r.day)
}

function fight(p){
 const r=p.run,boss=dayType(r,r.day)==='boss',wave=r.bosses,t=routes[r.route];
 const id=boss?t.bosses[r.day===r.days?t.bosses.length-1:wave%t.bosses.length]:pick(r,t.foes.filter(i=>i!==r.prevEnemy));
 if(!boss)r.prevEnemy=id;
 if(!r.found.includes(id))r.found.push(id);
 const extra=r.route===6?Math.max(0,wave-1):0;
 const hpBase=boss?173+wave*78+wave*wave*6:(87+wave*49);
 const atkBase=boss?13+4*wave:8+2.9*wave;
 const hp=Math.round([1,1.48,2.12][r.difficulty||0]*(p.threat||1)*hpBase*t.hp*(1+.081*extra*extra)*(boss?1:.95+.1*rand(r)));
 const atk=Math.round([1,1.25,1.56][r.difficulty||0]*(p.threat||1)*atkBase*t.atk*(1+.055*extra*extra));
 r.enemy={id,boss,hp,max:hp,atk,round:1,playerTurn:true,wind:r.route===7?5:0,phase:1};
 if(r.route===11){
  const ids=r.skills.flatMap((n,i)=>n&&i!==0&&i!==2?[i]:[]);
  if(ids.length){const id=pick(r,ids);r.seal=[id,r.skills[id]];r.skills[id]=0}
 }
 r.shield=13*r.skills[1]+(r.weapon===1?20+24*r.skills[18]:0);
 S.start(r);r.mode='fight';r.fought=true;r.foes++;note(r,(boss?'首領出現！':'遇見了')+bestiary[id][0]+'。')
}
function disaster(r,kind){
 if(kind==='forget'){
  const candidates=r.skills.flatMap((n,i)=>n&&i!==33&&i!==34&&!divine(i)?[i]:[]);
  if(candidates.length){
   const i=pick(r,candidates);r.skills[i]--;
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
 case 'ore':case 'berry':case 'piece':r[k]+=n;res=({ore:'強化礦',berry:'寵物果',piece:'武器碎片'}[k])+' +'+n;break;
 case 'quiet':res='平安度過，沒有額外收穫';break;
 case 'god':res='獲得一次神運三選一';break;
 case 'hurt':case 'rust':case 'crack':case 'forget':res=disaster(r,k);break;
 case 'gold':r.gold+=n;res='金幣 +'+n;break;
 case 'tea':if(r.hp>=r.max){r.max+=5;r.hp+=5;res='生命上限 +5'}else res='生命 +'+heal(r,n);break;
 case 'heal':if(r.hp===r.max){r.max+=5;r.hp+=5;res='生命上限 +5'}else res='生命 +'+heal(r,n);break;
 case 'atk':r.atk+=n;res='攻擊 +'+n;break;
 case 'def':r.def+=n;res='防禦 +'+n;break;
 case 'skill':r.pending.push('gift');res='發現技能卷軸';break;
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
  const id=r.cards[i];if(id===undefined)return;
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
 const o=scenes[r.scene].opts[i];if(!o||!permitted(r,o))return;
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
 if(S.index.get(i)?.god&&r?.skills?.[i])return skills[i][1]+' 每多一層，神技傷害再加 25%。';
 if(i===14)return '泡泡每回合多治療 2 點並加 4 點護盾。';
 if(i===2)return '生命上限 +24，回復 '+healing(r,24)+' 點。';
 if(i===5)return '每次獲勝回復 '+healing(r,10)+' 點生命。';
 if(i===10)return '每次出手回復 '+healing(r,3)+' 點生命。';
 return skills[i][1]
}
function drop(p,r,boss){
 const newIds=weapons.filter(w=>!p.arsenal[w.id]&&!r.drops.includes(w.id)).map(w=>w.id);
 const first=r.won===0&&p.arsenal.filter(Boolean).length===1;
 if(!first&&rand(r)>=(boss?.72:.23))return '';
 const id=newIds.length&&(first||rand(r)<.57)?pick(r,newIds):pick(r,weapons).id;
 const old=!!p.arsenal[id]||r.drops.includes(id);
 if(old)r.piece+=3;else r.drops.push(id);
 return '，'+weapons[id].name+(old?'轉為碎片 ×3':'入手')
}
function critRate(r){return Math.min(1,.1+.24*r.skills[7]+.12*r.skills[25]+S.rate(r))}
function hit(p){
 const r=p.run;if(!r||r.mode!=='fight')return;
 const e=r.enemy,k=r.skills,t=e.round,name=bestiary[e.id][0];
 const w=weapons[r.weapon],base=w.base,u=k[base],v=k[base+1],g=k[base+2],pet=r.pet-1;
 const a={player:e.playerTurn,damage:0,crit:false,reflect:0,blocked:0,info:'',heal:0};
 if(e.playerTurn){
  a.crit=rand(r)<critRate(r);r.attacks++;a.burst=false;
  // Full mana from a finishing blow is banked until the next enemy.
  const banked=r.mana===manaMax;
  r.mana=Math.min(manaMax,r.mana+1);
  // A separate trial stream keeps base crits and echoes identical when testing on-hit cards.
  const triggerRoll=()=>rand(r.effectRng||r);
  a.chain=k[9]>0&&triggerRoll()<.5;a.lightning=t%3===0&&k[8]>0;
  a.bonus=(a.chain?12*k[9]:0)+(t%2===0?16*k[3]:0);
  // Record each impact in order. HP is committed once, then presented at the cue for that hit.
  a.hits=[];
  const flow=S.active(r);
  const strike=(kind,value,source=-1,extra={})=>{
   if(value<=0||e.hp<=0&&!a.commit)return 0;
   if(a.commit)value=Math.max(1,Math.round(value*(1+.25*(k[flow.god]-1))));
   if(e.wind>0){e.wind--;value=Math.max(1,Math.floor(value*.3))}
   if(p.gmKill)value=e.hp;
   const actual=Math.min(value,e.hp);e.hp-=actual;a.damage+=value;
   a.hits.push({kind,value,hp:e.hp,source,...extra});
   return actual
  };
  const style=S.action(r,a,strike,()=>rand(r),critRate(r),triggerRoll);
  let d=r.atk+Math.floor(rand(r)*5)-2;
  if(a.crit)d*=2;
  if(e.pierced)d+=8;
  if(t===1)d+=k[4]*21;
  if(t===2)d+=k[11]*28;
  d-=e.id===1?2:e.id===4&&t===1?12:0;
  if(e.id===6)d-=4;
  if(e.id===8&&t%2===0)d-=10;
  if(e.id===11&&t===1)d-=24;
  if(a.crit&&r.weapon===3)d+=v*16;
  if(r.weapon===2&&t===1)d+=u*32;
  if(style)style.normal(Math.max(1,d));
  else strike(a.crit?'crit':['slash','bash','crash','arrow','stab','bullet'][w.id],Math.max(1,d));
  // Resolve the basic attack's on-hit proc before a lethal finisher. Timed bonuses stay once per turn.
  if(style&&a.chain&&e.hp>0){
   a.primaryProc=12*k[9];strike('cross',a.primaryProc,-1,{label:'流星斬'})
  }
  if(r.mana===manaMax&&e.hp>0){
   a.burst=true;r.casts++;r.mana=banked?1:0;
   const power=Math.ceil(r.atk*1.45)+12;
   const half=Math.floor(power/2);
   if(style?.god)style.awaken();
   else if(w.id===0){strike('cross',power-half);strike('nova',half);if(t%2===0)strike('cross',10+14*u)}
   else if(w.id===1){strike('bash',power-half);strike('wave',half)}
   else if(w.id===2){strike('crash',power-half);strike('meteor',half+(t%3===0?30:0))}
   else if(w.id===3){for(let i=0;i<3;i++)strike('arrow',Math.ceil(power*.36))}
   else if(w.id===4){strike('stab',power-half);strike('dragon',half);e.pierced=true}
   else if(w.id===5){strike('bullet',power-half);strike('flare',half);e.flaming=true}
  }
  if(w.id===0){
   if(t%2===0)strike('cross',10+14*u);
   strike('slash',7*v);
   if(g)for(let i=0;i<3;i++)strike('wind',15*g)
  }else if(w.id===1){
   r.shield+=12*g;strike('wave',26*g);
   if(a.burst&&!style?.god)r.shield+=15
  }else if(w.id===2){
   if(t%3===0)strike('crash',32);
   strike('crash',8*v);
   if(t%2===1)strike('meteor',74*g)
  }else if(w.id===3){
   strike('arrow',8);if(u)strike('arrow',10*u);
   if(g)for(let i=0;i<4;i++)strike('volley',11*g)
  }else if(w.id===4){
   if(t===1)strike('stab',25);
   if(t%2===0)strike('stab',22*u);
   if(e.hp<=e.max/2)strike('stab',22*v);
   strike('dragon',g*(t===1?83:28))
  }else{
   strike('burn',8+9*u+(e.flaming?12:0));
   if(t%3===0)strike('bullet',38*v);
   strike('flare',g*(t%2===0?66:26))
  }
  if(style)style.follow(Math.max(1,d));
  if(a.bonus)strike('cross',a.bonus-(a.primaryProc||0));
  if(a.lightning)strike('storm',36*k[8]+12*k[12]);
  let recovery=k[10]*3+(a.extraHeal||0)+(a.drain||0),petSum=0;
  const petStrike=(d)=>{const n=style?style.pet(d):d;petSum+=n;strike(petKind[r.pal],n,r.pal)};
  if(r.pal===0){
   petStrike(8+6*k[12]+2*pet);if(a.crit)petStrike(8+6*k[12]+2*pet);
   for(let i=0;i<(a.petShocks||0)&&e.hp>0;i++)petStrike(8+6*k[12]+2*pet)
  }else if(r.pal===1){
   for(let i=0;i<2+k[13]&&e.hp>0;i++)petStrike(5+pet+(a.bonus?2*k[13]:0))
  }else if(r.pal===2){
   petStrike(4+2*pet);r.shield+=4*k[14];recovery+=3+2*k[14]+Math.floor(pet/3)
  }else if(r.pal===3){
   petStrike(5+pet*2+4*k[35]);r.shield+=4+Math.floor(pet/3)+4*k[35]
  }else if(r.pal===4){
   petStrike(8+pet*2+5*k[36]);if(t%2===0)e.chill=6+3*k[36]
  }else{
   petStrike(7+pet*2+4*k[37]+(a.burst?15+10*k[37]:0))
  }
  if(style)style.spirit(petSum);
  if(a.burst&&r.aid>=0){
   const id=r.aid,n=r.aidLv-1;
   const help=value=>strike(petKind[id],value,id);
   a.assist=id;
   if(id===0)help((16+2*n)*(a.crit?2:1));
   if(id===1)for(let j=0;j<3;j++)help(7+n);
   if(id===2){a.aidHeal=heal(r,10+n)}
   if(id===3){a.aidShield=14+2*n;r.shield+=a.aidShield}
   if(id===4){help(10+2*n);e.chill=10}
   if(id===5)help(15+2*n+(e.hp<=e.max/2?16:0))
  }
  a.heal=(a.aidHeal||0)+heal(r,recovery);
  a.tag=a.burst?burstName(r):a.lightning?'雷擊':a.bonus?'連斬':t===2&&k[11]?'重劈':t===1&&k[4]?'破曉一擊':['揮劍','盾擊','重錘','射擊','突刺','開火'][r.weapon];
  if(flow&&!a.burst)a.tag=flow.base;
  a.info='騎士'+a.tag+(a.crit?'暴擊！':'，')+name+' 共 -'+a.damage+(a.heal?'，回復 +'+a.heal:'');
  e.playerTurn=false;
 }else{
  let d=e.atk;
  if(e.id===2&&t%2===0)d+=5;
  if(e.id===3&&t%3===0)d=Math.ceil(d*1.5);
  if(e.id===4&&t%2===0)d+=6;
  if(e.id===5&&e.hp*2<=e.max)d=Math.ceil(d*1.4);
  if(e.id===6&&t%3===0)d+=8;
  if(e.id===7&&t===1)d+=8;
  if(e.id===8&&t%2===0)d+=8;
  if(e.id===9&&t%3===0)d=Math.ceil(d*1.6);
  if(e.id===10&&t%2===0)d=Math.ceil(d*1.35);
  if(e.id===11&&e.hp*2<=e.max)d=Math.ceil(d*1.45);
  const raw=d;
  a.heavy=d>e.atk;d=Math.max(1,d-r.def);
  a.chill=Math.min(d,(e.chill||0)+(e.weaken||0));e.chill=0;e.weaken=0;
  a.shield=Math.min(r.shield,d-a.chill);r.shield-=a.shield;
  a.blocked=a.shield+a.chill;
  a.damage=p.gmSafe?0:d-a.blocked+(r.route===10?5:0);r.hp=Math.max(0,r.hp-a.damage);
  a.reflect=8*k[6]+(r.weapon===1?6+14*v:0)+S.thorns(r,a,raw);
  if(r.style===3){e.returned=(e.returned||0)+a.reflect;if(r.hp>0)a.heal=heal(r,a.thornHeal)}
  e.hp=Math.max(0,e.hp-a.reflect);
  if(e.id===0&&t%2===0&&e.hp>0)e.hp=Math.min(e.max,e.hp+5);
  a.info=name+(a.heavy?'重擊':'反擊')+'，'+(a.blocked?'擋下 '+a.blocked+'，':'')+'生命 -'+a.damage+(a.reflect?'，反彈 '+a.reflect:'');
  e.playerTurn=true;e.round++;
 }
 note(r,a.info);
 if(r.practice!=null){
  if(r.hp<=0||e.hp<=0||!a.player&&e.round>3){
   a.outcome=r.hp<=0?'loss':e.hp<=0?'win':'end';r.mode='practiceEnd'
  }
  return a
 }
 if(e.hp<=0&&r.hp>0&&r.day===r.days&&e.boss&&e.phase<(r.route===9?2:r.route===12?3:1)){
  e.phase++;e.hp=Math.ceil(e.max*.55);e.atk=Math.ceil(e.atk*1.18);note(r,'首領進入第 '+e.phase+' 階段！')
 }
 if((!e.hp||r.hp<=0)&&r.seal){r.skills[r.seal[0]]=r.seal[1];r.seal=null}
 if(r.hp<=0){settle(p,'loss');a.outcome='loss'}
 else if(e.hp<=0){
  const pay=gain(p,e.boss?28+r.bosses*4:10+Math.floor(rand(r)*5));
  let delta=heal(r,k[5]*10);
  let loot='金幣 +'+pay+drop(p,r,e.boss);
  if(e.boss){r.ore+=2;r.berry+=2;r.piece+=2;loot+='，礦、果、碎片各 +2'}
  else {const ore=rand(r)<.5;r[ore?'ore':'berry']++;loot+=ore?'，強化礦 +1':'，寵物果 +1'}
  if(e.boss){
   const marks=r.nut?2:1;r.preserved=r.preserved||r.nut;r.stamps+=marks;r.bosses++;
   loot+='，郵戳 +'+marks;
   if(r.days!==r.day){delta+=heal(r,44);r.nut=true;loot+='，補給烤栗子'}
  }
  if(delta)loot+='，生命 +'+delta;
  const xp=e.boss?65:45;
  r.won++;r.notes='擊敗'+name;r.reward=loot;r.shield=0;a.outcome='win';
  note(r,r.notes+'！'+loot+'，經驗 +'+xp);
  r.pending.push('victory');exp(r,xp);r.final=r.day===r.days;
  if(r.final)r.done=r.day;
  proceed(p)
 }
 return a
}

// Build the same three-round encounter for every trial. All state belongs to this disposable profile.
function practice(style,pal,aid,mode=2){
 const f=S.book[style];if(!f||![0,1,2,3].includes(mode))return;
 const p=fresh();if(!setPair(p,pal,aid))return;
 p.arsenal[f.weapon]=1;S.equip(p,style);
 const r=start(p,0,20,3729);
 r.skills.fill(0);
 if(mode>=1)for(const id of f.cards)r.skills[id]=1;
 if(mode>=2)r.skills[f.god]=1;
 if(mode===3){r.skills[9]=r.skills[10]=1;r.effectRng={seed:3729}}
 Object.assign(r,{seed:273884,mode:'fight',practice:mode,day:2,scene:0,grade:0,source:'',daily:'',cards:[],pending:[],atk:22,hp:175,max:210,def:2,gold:0,shield:f.weapon===1?20:0,log:[],paper:[],engaged:true,fought:true,
   enemy:{id:3,hp:700,max:700,atk:24,boss:true,round:1,playerTurn:true}});
 S.start(r);
 return p
}
function finishBattle(p){
 // Skipping omits presentation only. The same engine settles each turn once.
 let count=0;
 while(p.run?.mode==='fight'&&count++<600)hit(p)
}
function settle(p,status){
 const r=p.run;if(!r)return;
 if(status==='win'&&(!r.days||r.done!==r.days||r.hp<=0))return;
 if(r.final){status='win';p.legacy=r.carry.slice()}
 const key=r.route+'-'+r.days+(r.difficulty?'-'+r.difficulty:''),old=p.records[key]||{best:0,wins:0,tries:0};
 const won=status==='win',first=won&&!old.wins;
 p.records[key]={best:Math.max(old.best,r.done),wins:old.wins+(won?1:0),tries:old.tries+1};
 const real=status!=='retire'||r.won>0;
 r.earned=(real?20:0)+r.done*3+r.won*6+r.bosses*8+(won?35:0);
 if(real){r.ore++;r.berry++;r.piece+=2}
 const milestone=first&&r.route%2===1;
 if(first){r.ore+=4;r.berry+=4;r.piece+=4;r.gold+=50}
 if(milestone){r.ore+=6;r.berry+=6;r.piece+=6;r.earned+=100}
 if(won){const dest=r.route===5?7:Math.min(12,r.route+1);p.open=Math.max(p.open,dest);p.route=dest}
 if(real)r.gold=Math.round(r.gold*[1,1.5,2][r.difficulty||0]*(p.goldBoost||1));
 for(const i of r.drops)p.arsenal[i]=1;
 r.rankBefore=rank(p.xp);p.xp+=r.earned;r.rankAfter=rank(p.xp);
 for(const key of ['ore','berry','piece'])p[key]+=r[key];
 for(const [a,b] of [['found','found'],['seen','seen'],['divines','obtained']])p[a]=[...new Set(p[a].concat(r[b]))];
 p.wins+=won?1:0;p.balance+=r.gold;p.stamps+=r.stamps;
 const checks=[won&&r.route===0,r.preserved,...[1,2,3,4].map(x=>won&&r.route===x),r.route===6&&r.done>=20,p.stamps>=20,r.skills.filter(Boolean).length>=3,won&&r.route===5,p.arsenal.every(Boolean),p.divines.length>0,p.pets.some(n=>n>=5),p.seen.length>=40];
 const unlocked=checks.flatMap((ok,i)=>ok&&!p.album.includes(i)?[i]:[]);
 p.album.push(...unlocked);p.last={...r,status,unlocked,first,milestone,record:r.done>old.best};p.run=null
}
const api={mounts,riders,styles:S.book,styleOf:S.active,current:S.current,setStyle:S.equip,styleMeta:id=>S.index.get(id),styleMeter:S.meter,burstName,burstDesc,practice, fresh,migrate,pals,reroll,manaMax,setPair,petCard,petKind,petText,need,routes,skills,scenes,bestiary,equip,badges,start,choose,next,hit,finishBattle,eat,upgrade,price,settle,dayType,healing,skillText,optText,permitted,rank,accessible,nextLevel,train,equipWeapon,divine,critRate,luck,weapons,tier};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Forest=api;
})(globalThis);
