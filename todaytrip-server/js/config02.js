/* Alpha 02 設定資料庫載入器：數值來自 data/*.json（經 js/tripData.js），不再在程式裡寫死。
   改數值請改 data/monsters.json、bosses.json、weapons.json、stages.json、tuning.json，
   然後執行 node scripts/build-data.mjs。 */
(function(root){
'use strict';
const D=typeof module!=='undefined'&&module.exports?require('./tripData.js'):root.TripData;
if(!D)throw new Error('TripData 未載入：請先載入 js/tripData.js（或執行 node scripts/build-data.mjs）');
const weapons={};
for(const [id,w] of Object.entries(D.weapons.weapons))weapons[id]={...w};
for(const w of D.weapons.extraWeapons||[]){
  weapons[w.id]={deck:[],normal:[1],power:[3],core:w.passive||'',idea:w.tag||'',god:w.god||w.burst,...w};
}
const foes=[...D.monsters.monsters,...D.bosses.bosses];
const byKey=Object.fromEntries(foes.map(f=>[f.key,f]));
const zones=D.stages.taiwanZones;
const modes=D.tuning.modes;
const tune=D.tuning.tune;
const classic=D.weapons.classic;
const api={classic,weapons,foes,byKey,zones,modes,tune,data:D};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TripConfig=api
})(globalThis);
