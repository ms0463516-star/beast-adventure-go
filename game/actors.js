/* Articulated illustration. Ground plane at (0,0), forward = right. */
(function(root){
'use strict';
const ink='#24172b',cream='#fff3c7',snow='#fffcee',gold='#ffcb3e',honey='#e99128',rust='#ac512f',red='#f1553c';
const pi=Math.PI,sin=Math.sin,cos=Math.cos,paths=new Map();
function studio(c){
 function path(s,f,w=2.6,k=ink){
  let a=paths.get(s);if(!a){a=new Path2D(s);paths.set(s,a)}
  if(f){c.fillStyle=f;c.fill(a)}
  if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke(a)}
 }
 function dot(x,y,a,b,f,w=0,k=ink,rot=0){
  c.beginPath();c.ellipse(x,y,a,b,rot,0,2*pi);c.fillStyle=f;c.fill();
  if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
 }
 function move(x,y,rot=0,s=1,h=s){c.save();c.translate(x,y);if(rot)c.rotate(rot);if(s!==1||h!==1)c.scale(s,h)}
 function end(){c.restore()}
 function flash(x,y,s,f=snow,r=0){move(x,y,r,s);path('M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10',f,0);end()}
 function eye(x,y,s,blink=0,ang=0){
  move(x,y,ang,s);if(blink>.65)path('M-4 0Q0 -3 4 0',null,2.3);
  else{dot(0,0,2.7,4.6,ink);dot(-.7,-2,1,1.2,snow)}end()
 }
 function mail(x,y,s,rot=0){
  move(x,y,rot,s);path('M-13 -9H13Q16 -9 16 -6V7Q16 10 13 10H-13Q-16 10 -16 7V-6Q-16 -9 -13 -9Z',cream,2);
  path('M-15 -7L0 3L15 -7',null,1.6,'#864323');dot(0,2,3.8,3.8,red,1.3);dot(-.7,1,1,1,snow);end()
 }
 function paw(x,y,rot,col,boot){
  move(x,y,rot);
  path('M-6 -2Q-9 8 -4 13L6 13Q10 9 6 6L6 -3',col,2.3);
  path('M-5 8Q-7 15 -3 15H7Q12 14 9 10Q7 6 2 7Z',boot,2.2);end()
 }
 function mount(t,cycle,run,duck,hit,kind=0){
  // 坐騎：萊恩（黑柴）／咪菇（紅領巾虎斑貓）／茶茶（金漸層圓貓）。四隻腳、不拿武器。
  const step=sin(cycle)*run,sw=sin(t*5)*.07;
  const skin=[
   {body:'#2e3042',dark:'#20222f',belly:'#fff1d3',leg:'#2e3042',paw:'#f2c184',saddle:'#244279',trim:'#fbc451'},
   {body:'#968374',dark:'#5d4f47',belly:'#fff6ea',leg:'#857262',paw:'#fff6ea',saddle:'#a62b2b',trim:'#ffd98a'},
   {body:'#c99f6d',dark:'#9a7a52',belly:'#ffe9c4',leg:'#bd9463',paw:'#f4d7a8',saddle:'#e8d9ae',trim:'#b98a4a'}
  ][kind]||{};
  move(-34,-26,.1+sw*.9+sin(cycle-.95)*.16*run-duck*.15);
  if(kind===0){
   dot(0,-6,13,12,skin.body,2.6);dot(3,-9,8,7,skin.belly);dot(1,-7,4.5,4,skin.body);
   path('M-9 2Q-2 8 7 4',null,2.2,skin.dark);
  }else{
   path('M4 0Q-16 2 -24 16Q-28 26 -18 28Q-6 28 2 14Q7 6 4 0Z',skin.body,2.6);
   path('M-20 12Q-14 18 -7 16M-22 21Q-15 25 -8 23',null,3.4,skin.dark);
   dot(-17,25,6,5,skin.dark,1.8);
  }
  end();
  for(let i=0;i<2;i++)paw(i?23:-21,-15-Math.max(0,-cos(cycle+i*pi))*run*5,(i?1:-1)*step*.76,skin.leg,skin.paw);
  move(0,duck*4);
  if(kind===2)path('M-39 -22Q-38 -45 -10 -46L24 -41Q44 -36 38 -14Q35 -4 4 -5L-20 -6Q-39 -8 -39 -22Z',skin.body);
  else path('M-37 -24Q-37 -43 -12 -44L26 -39Q42 -35 36 -15Q34 -6 4 -6L-19 -7Q-37 -9 -37 -24Z',skin.body);
  path('M-31 -16Q8 -20 34 -24L31 -10Q7 -2 -21 -8Z',skin.belly,0);
  if(kind===1)path('M-28 -38Q-24 -28 -27 -18M-16 -42Q-13 -32 -16 -22M24 -38Q27 -29 24 -20',null,3,skin.dark);
  if(kind===2)path('M-30 -34Q-24 -24 -28 -14',null,3,skin.dark);
  path('M-25 -42Q-10 -51 20 -42L14 -16Q-6 -11 -24 -20Z',skin.saddle,2.4);
  path('M-21 -39L-20 -23Q-7 -16 11 -19L15 -38',null,2.7,skin.trim);
  if(kind===0)mail(-4,-30,.62);
  end();
  for(let i=0;i<2;i++)paw(i?21:-25,-15-Math.max(0,cos(cycle+i*pi))*run*6,(i?-1:1)*step*.85,skin.body,skin.paw);
  move(37,-38+duck*4+sw*7+sin(cycle*2-.6)*run*1.4,sw*.3+.1*duck+hit*.14);
  const blink=hit>.4||cos(t*1.9)>.991?.95:0;
  if(kind===0){
   for(let i of [-1,1]){move(10*i-4,-14,i*.18,1,1);path('M-8 6Q-7 -12 3 -18Q9 -8 7 7Z',skin.body,2.6);path('M-3 1Q-2 -9 3 -12Q6 -5 4 2Z','#e8a37c',1.4);end()}
   path('M-20 -8Q-18 -24 2 -24Q20 -23 24 -8L30 0Q29 14 12 17Q-8 19 -18 10L-22 2Z',skin.body,2.8);
   path('M-18 4Q-8 -3 2 3Q14 8 24 1Q28 10 16 16Q-4 20 -16 11Z',skin.belly,0);
   dot(4,-13,4.4,2.5,'#f2c184',0,ink,-.25);dot(18,-12,3.4,2.1,'#f2c184',0,ink,.25);
   eye(10,-4,1.05,blink,.05);
   dot(26,3,5,3.8,ink);dot(24.8,1.8,1.7,.9,'#9b99ac');
   path('M14 9Q19 13 24 8',null,1.8);
   if(!hit)path('M16 10Q22 10 22 16Q21 22 16 20Q13 16 16 10Z','#f36a74',1.6);
   dot(-8,6,4.2,2.1,'#ff9a7a');
  }else if(kind===1){
   for(let i of [-1,1]){move(11*i-3,-15,i*.22,1,1);path('M-8 7Q-8 -10 2 -17Q9 -7 7 7Z',skin.body,2.6);path('M-3 2Q-2 -8 2 -11Q5 -4 3 3Z','#e8b4a0',1.4);end()}
   dot(1,-3,23,20,skin.body,2.8);
   path('M-14 -19Q-10 -12 -13 -6M-4 -22Q-2 -15 -4 -9M7 -21Q9 -14 7 -8',null,2.8,skin.dark);
   path('M-16 5Q-4 -2 6 4Q18 9 22 2Q22 14 8 17Q-10 18 -17 10Z',skin.belly,0);
   dot(11,-5,6.4,7.4,'#f7b731',1.6);dot(12,-5,2.7,5.2,ink);dot(9.5,-8.5,1.7,1.7,snow);
   if(blink>.65)path('M5 -5Q11 -8 17 -5',null,2.4);
   dot(21,5,3.4,2.6,'#c96a5e',1.3);path('M14 10Q18 13 21 9Q23 12 26 10',null,1.7);
   dot(-10,7,4,2,'#ff9a7a');
   path('M-24 12Q0 24 24 10L20 24Q0 34 -20 25Z','#c1272d',2.5);
   path('M-22 20Q0 31 21 18',null,3.4,'#fff6ea');
   dot(-12,20,3,3,snow,1.3);dot(13,18,3,3,snow,1.3);dot(1,24,4.2,4.2,gold,1.7);
   for(const x of [-17,1,18])path('M'+x+' 25l-3 9h7Z','#c1272d',1.6);
  }else{
   for(let i of [-1,1]){move(11*i-3,-15,i*.2,1,1);path('M-8 7Q-8 -10 2 -16Q9 -6 7 7Z',skin.body,2.6);path('M-3 2Q-2 -7 2 -10Q5 -3 3 3Z','#f2b8a0',1.4);end()}
   dot(1,-3,24,21,skin.body,2.8);
   path('M-12 -20Q-8 -13 -11 -7M0 -23Q2 -16 0 -10',null,2.6,skin.dark);
   path('M-17 6Q-4 -1 7 5Q19 10 23 3Q23 15 8 18Q-11 19 -18 11Z',skin.belly,0);
   dot(11,-5,6.6,7.6,'#2fae72',1.6);dot(12,-5,3,5.4,ink);dot(9.5,-8.5,1.8,1.8,snow);
   if(blink>.65)path('M5 -5Q11 -8 17 -5',null,2.4);
   dot(21,5,3.2,2.5,'#c96a5e',1.3);path('M15 10Q18 13 21 9',null,1.7);
   dot(-11,7,4.4,2.2,'#ffab8a');
  }
  end()
 }
 function sword(power){
  path('M-3 11L-3 -13L3 -13L3 11Z','#88473e',2);
  dot(0,12,4.1,3.1,gold,2.2);
  path('M-6 -12L-6 -33L0 -48L6 -34L6 -12Z',snow,2.7);
  path('M0 -45L4.8 -33L4.8 -12L0 -14Z',power?'#ffed62':'#78efe6',0);
  path('M-12 -17L-2 -14L12 -17L9 -10Q0 -7 -9 -10Z',gold,2.2);
  dot(0,-12,4.7,4.7,honey,1.6);dot(0,-12,2.6,2.6,'#3cd1ba');
  if(power)flash(0,-45,.92,'#fffdb5')
 }

 function tool(i,power,prep=0){
  if(!i){sword(power);return}
  const aqua='#68efea',sun='#ffcf4c',light=power?'#ffef82':'#e1faff';
  if(i===1){
   path('M0 -26L20 -19L19 4Q16 19 0 24Q-18 18 -19 5L-20 -19Z',sun,3);
   path('M0 -21L15 -15L14 4Q13 13 0 19Q-13 11 -14 4L-15 -15Z','#1b789e',2.25);
   path('M0 -18L14 -14L13 3Q11 12 0 17Z','#244279',0);
   path('M0 -15L5 -7L12 -3L5 2L0 11L-5 2L-12 -3L-5 -7Z',light,1.7);dot(0,-3,3.7,4.1,aqua,1.7)
  }else if(i===2){
   path('M-4 12V-31H4V12Z','#923c2c');dot(0,12,5.4,3.4,sun,2);
   path('M-22 -45L-14 -47L-10 -43H10L15 -47L22 -45V-23L14 -20L9 -23H-10L-15 -20L-22 -23Z','#565277',3);
   path('M-16 -43V-26M15 -42V-26M-6 -41L-10 -33L-5 -32L-8 -26M6 -41L10 -36L6 -32L9 -26',null,3.2,'#ff8b36');
   path('M-6 -34L0 -42L6 -34L0 -26Z','#ffcc48',1.5)
  }else if(i===3){
   path('M7 -30Q5 -24 12 -22Q29 0 11 22L7 30L1 28Q30 0 0 -28Z','#65d78d',2.25);
   c.beginPath();c.moveTo(4,-29);c.lineTo(-12-15*prep,0);c.lineTo(4,29);c.strokeStyle=cream;c.lineWidth=1.6;c.stroke();
   move(-prep*12,0);path('M-21 -4L-12 0L-21 4L-11 3L-7 0L-11 -4Z','#fd8655',1.6);
   path('M-15 0H30',null,3);path('M22 -6L36 0L22 6Z',light,2.2);end();dot(14,0,4,5,sun,2)
  }else if(i===4){
   path('M-2.6 26L-2.6 -41H2.6V26Z','#ce5437',2);
   path('M0 -41Q12 -39 12 -24L6 -27L6 -19L0 -29L-5 -24L-6 -36Z','#fb4747',1.9);
   path('M0 -66L7 -46L0 -38L-7 -46Z',light,2.5);
   path('M0 -61L4 -46L0 -41Z','#65badf',0);dot(0,-39,5,3,sun,1.8);dot(0,26,3,4,sun,2)
  }else{
   path('M-15 -15L9 -18H33V-2H10L3 4L-2 16H-12L-10 -1L-16 -3Z','#6a5976',2.8);
   path('M26 -20H35V1H26ZM-9 -14H16V-5H-9Z',sun,2);
   path('M-7 -9L1 -17L8 -9L1 -2Z','#ee5041',1.6);dot(1,-9,2.7,2.7,'#fff697');
   if(power)flash(39,-9,1.4)
  }
 }
 function heroVector(t,m){
  const {cycle,run,prep,cut,hit,hop,power,guard}=m;
  const female=m.rider===1;
  const ride=sin(cycle*2-.26)*2.6*run,breath=sin(t*4.3)*1.4,duck=prep*.8+cut*.72+guard*.6;
  move(0,0,hop*-.06+hit*-.09);mount(t,cycle,run,duck,hit,m.mount??0);
  move(-7+3*cut,-40+ride+breath+duck*4,cut*.24-prep*.18-.18*hit);
  move(-6,-24,-.12+.15*sin(t*6.3)+.3*prep-.3*cut);
  path('M2 -4C-18 -10 -24 6 -46 0Q-32 22 -12 8L6 2Z','#177e89',2.2);
  path('M0 -1C-14 -6 -22 4 -38 1Q-26 12 -12 5Z','#25a7ad',0);end();
  move(-19,-10,.05+sin(cycle*2-.9)*.1*run+.2*cut);
  path('M-12 8V-8Q-12 -12 -7 -12H7Q12 -12 12 -8V7Q12 12 7 12H-7Q-12 12 -12 8Z','#a14b30',2.6);
  path('M-13 -10H12L13 -1L-1 5L-13 0Z','#ee9036',2);
  mail(0,-3,.52);end();
  dot(0,-10,15,18,'#fff3d6',2.8);
  path('M-13 -24Q0 -29 13 -23L11 4Q0 9 -11 4Z','#8b5a34',2.3);
  path('M-5 -26L2 -8L9 -24L12 3Q2 8 -9 3Z','#a9713f',0);
  path('M-11 3Q0 8 11 3L11 8Q0 13 -11 8Z','#5d3b26',2);
  dot(1,6,3,2.4,gold,1.4);
  move(2,4,.1*run*sin(cycle));
  path('M-7 -2Q4 -5 10 1L8 9Q0 12 -6 8Z','#2c3e63',2.3);
  path('M2 7Q8 10 7 17L13 20Q16 25 9 25L0 24Q-3 15 2 7Z','#7e4030',2.2);
  dot(3,14,4.6,5.4,'#ffd9b3',2);end();
  c.beginPath();c.moveTo(9,-18);c.lineTo(27,-6);c.lineWidth=10.5;c.strokeStyle=ink;c.stroke();
  c.lineWidth=6.4;c.strokeStyle='#fff3d6';c.stroke();
  c.beginPath();c.moveTo(27,-6);c.lineTo(33,14);c.lineWidth=2.2;c.strokeStyle='#7a4a2b';c.stroke();
  dot(28,-5,5,4.6,'#ffd9b3',2);
  move(2,-38+sin(t*4.3-.6)-prep*2,hit*-.2+guard*.14+sin(t*3)*.03+run*.04*sin(cycle-.4));
  if(female){
   move(-13,-8,.25+.18*sin(t*5.4)+run*.22*sin(cycle));
   path('M4 -9Q-12 -16 -20 -2Q-27 14 -18 28Q-10 14 -5 2Q0 -5 6 -1Z','#4a2e22',2.5);
   path('M-8 -4Q-16 6 -14 20',null,2.4,'#6b4630');end();
   dot(-12,-10,4.4,4,'#e8873a',1.8);
  }
  dot(0,0,16.5,17.5,'#ffd9b3',2.8);
  dot(-15,2,3.6,4.6,'#ffd9b3',2);
  path('M-16 -4Q-17 -18 -2 -19Q13 -19 16 -7Q10 -13 3 -11Q-4 -15 -9 -10Q-14 -13 -16 -4Z','#4a2e22',2.2);
  if(!female)path('M-16 -2Q-18 6 -13 9L-12 -4Z','#4a2e22',1.8);
  const blink=m.cheer||hit>.4||cos(t*1.9)>.992;
  if(blink)path('M5 -1Q9 -4 13 -1',null,2.4);
  else{dot(9,0,3.1,4.6,'#2a1c22');dot(8,-1.8,1.1,1.3,snow)}
  path('M4 -7Q9 -9 13 -7',null,2,'#4a2e22');
  path('M14 4Q16 6 14 8',null,1.6,'#c98a63');
  if(hit)path('M6 11Q10 9 13 11',null,2);
  else path('M5 10Q9 14 13 10',null,2.1);
  dot(-4,7,4.4,2.4,'#ffab8a');dot(13,8,2.8,1.8,'#ffab8a');
  path('M-17 -10Q-14 -26 2 -27Q17 -26 18 -13L19 -9Q2 -14 -17 -10Z','#244279',2.7);
  path('M8 -12Q24 -13 27 -7Q18 -3 7 -6Z','#1a3260',2.4);
  mail(1,-19,.5);
  end();
  path('M-11 -25Q1 -19 12 -24L10 -17Q0 -12 -9 -18Z','#1b8a94',2.2);
  dot(-8,-19,4,3.6,'#25a7ad',1.8);
  const a=.69+sin(t*4.3-.9)*.07+run*.2*sin(cycle)-prep*1.33+cut*1.28+hit*.4-guard*.59;
  move(7,-16);
  const x=17+cut*13+guard*5-prep*17,y=-4-prep*25-cut*3-guard*4;
  c.beginPath();c.moveTo(0,0);c.lineTo(x,y);c.lineWidth=12;c.strokeStyle=ink;c.stroke();
  c.lineWidth=7.6;c.strokeStyle='#fff3d6';c.stroke();
  move(x+(m.weapon===3||m.weapon===5?6:0),y, m.weapon===3||m.weapon===5?-.14+cut*.15: m.weapon===1?-.1+cut*.21:m.weapon===4?1.02+.51*cut-.31*prep:a);tool(m.weapon||0,power,prep);dot(-2,0,6,5.6,'#ffd9b3',2.2);end();end();
  end();end()
 }
 function heroSprite(t,m){
  // 卡皮巴拉 Go 式骨骼小跑：身體頭部穩定，四隻腳各自繞關節連續轉動，無補間殘影。
  const doc=typeof document!=='undefined'?document:null;
  if(!doc)return false;
  const mi=m.mount??0,ri=m.rider===1?1:0;
  const body=doc.getElementById('mount'+mi+'body'),riderImg=doc.getElementById('rider'+ri);
  const legImgs=[0,1,2,3].map(i=>doc.getElementById('mount'+mi+'leg'+i));
  if(!body?.complete||!body.naturalWidth||!riderImg?.complete||!riderImg.naturalWidth||legImgs.some(i=>!i?.complete||!i.naturalWidth))return false;
  const {cycle,run,prep,cut,hit,hop,power,guard}=m;
  const trot=cycle*.8,amp=Math.min(1,run*1.5);
  const bob=-Math.abs(sin(trot))*2.6*amp+sin(t*3.2)*.6;
  const saddleX=-4,saddleY=-64+bob;
  move(hit*-4,0,hop*-.04+hit*-.06+sin(trot)*.012*amp);
  const dims=[[448, 356], [471, 352], [514, 349]][mi];
  const saddleFrac=[[.46,.34],[.42,.32],[.44,.32]][mi];
  const mountW=[132,140,136][mi],mountH=mountW*dims[1]/dims[0],scale=mountW/dims[0];
  const mx=saddleX-saddleFrac[0]*mountW,my=saddleY-saddleFrac[1]*mountH;
  const legMeta=[[{"x": 5, "y": 248, "w": 109, "h": 131, "px": 70, "py": 265}, {"x": 94, "y": 268, "w": 86, "h": 97, "px": 135, "py": 280}, {"x": 213, "y": 243, "w": 98, "h": 152, "px": 260, "py": 260}, {"x": 347, "y": 285, "w": 68, "h": 80, "px": 385, "py": 300}], [{"x": 72, "y": 238, "w": 116, "h": 126, "px": 130, "py": 255}, {"x": 162, "y": 258, "w": 87, "h": 90, "px": 205, "py": 270}, {"x": 263, "y": 233, "w": 106, "h": 144, "px": 315, "py": 250}, {"x": 362, "y": 248, "w": 88, "h": 114, "px": 405, "py": 265}], [{"x": 78, "y": 238, "w": 120, "h": 129, "px": 140, "py": 255}, {"x": 172, "y": 263, "w": 101, "h": 88, "px": 225, "py": 275}, {"x": 297, "y": 238, "w": 112, "h": 140, "px": 355, "py": 255}, {"x": 415, "y": 274, "w": 32, "h": 83, "px": 448, "py": 288}]][mi];
  const drawLeg=i=>{
   const info=legMeta[i],phase=[Math.PI,0,0,Math.PI][i];
   const ang=sin(trot+phase)*.3*amp;
   const lift=-Math.max(0,sin(trot+phase+.6))*4.5*amp;
   move(mx+info.px*scale,my+info.py*scale+lift,ang);
   c.drawImage(legImgs[i],(info.x-info.px)*scale,(info.y-info.py)*scale,info.w*scale,info.h*scale);
   end();
  };
  drawLeg(1);drawLeg(3);drawLeg(0);drawLeg(2);
  c.drawImage(body,mx,my,mountW,mountH);
  const riderBob=-Math.abs(sin(trot-.4))*2.8*amp+sin(t*3.2-.5)*.7+prep*2-cut*1.5;
  const riderH=107,riderW=riderH*riderImg.naturalWidth/riderImg.naturalHeight;
  const hip=[.46,.70],fist=ri?[.90,.31]:[.88,.30],rein=[.72,.55];
  c.beginPath();
  c.moveTo(saddleX+(rein[0]-hip[0])*riderW,saddleY+riderBob+(rein[1]-hip[1])*riderH);
  c.quadraticCurveTo(saddleX+34,saddleY+16,saddleX+46,saddleY+10);
  c.lineWidth=2;c.strokeStyle='#7a4a2b';c.stroke();
  move(saddleX,saddleY+riderBob,cut*.22-prep*.16-hit*.12+guard*.08+sin(trot-.3)*.01*amp);
  c.drawImage(riderImg,-hip[0]*riderW,-hip[1]*riderH,riderW,riderH);
  const swing=prep*-.85+cut*1.45;
  move((fist[0]-hip[0])*riderW,(fist[1]-hip[1])*riderH,(m.weapon===3||m.weapon===5?-.1:m.weapon===1?-.05:m.weapon===4?.95:.52)+swing,.82);
  tool(m.weapon||0,power,prep);end();
  end();end();
  return true
 }
 function hero(t,m){if(!heroSprite(t,m))heroVector(t,m)}

 function pal(id,t,pulse=0){
  const beat=sin(t*14),sway=sin(t*5);
  move(0,0,.09*sway-pulse*.34);
  if(id===0){
   move(-9,4,sway*.29);path('M2 1L-11 3L-9 -5L-22 -3L-14 -15L-15 -10L-3 -11L-5 -3L2 -5Z',gold,2.4);end();
   path('M-15 -4L-14 -19L-4 -13Q2 -14 7 -11L15 -17L15 -3Q21 15 1 16Q-20 16 -15 -4Z','#ffce36',2.7);
   path('M-12 -16L-11 -9L-6 -12ZM12 -13L8 -9L13 -8Z','#8b4c36',0);
   dot(3,8,10,6,cream);path('M0 -14L-3 -6L2 -6L0 -2L8 -10L4 -10L5 -13','#87432c',0)
  }else if(id===1){
   path('M-13 1L-24 -8L-20 5L-28 9Q-16 14 -9 9M-10 -8Q-19 -19 0 -22L-1 -16Q9 -21 10 -10',red,2.4);
   dot(0,1,16,15,'#ff6548',2.7);dot(5,7,10,7,cream);
   move(-11,3,beat*.89);path('M0 -2Q-10 -13 -17 -9Q-16 0 -9 5Q-7 9 2 5Z',honey,2.3);end()
  }else if(id===2){
   for(let i=-1;i<=1;i++){move(i*9,8,sin(t*6+i)*.31);path('M-4 0Q-6 12 0 12Q5 11 4 1Z','#73cdff',2);end()}
   path('M-17 1Q-15 -18 0 -18Q17 -17 18 3Q18 14 10 11Q5 15 1 11Q-4 15 -9 11Q-22 13 -17 1Z','#68eae1',2.4);
   dot(-6,-10,5,2.5,snow);dot(1,-12,1.5,1.5,snow);path('M2 -14L5 -11L10 -14L8 -8L4 -8Z','#008ba6',0)
  }else if(id===3){
   // Sprout turtle, shell turns and the two front flippers paddle independently.
   move(-10,2,-.11+.13*sway);
   path('M-13 4Q-13 -13 1 -14Q13 -14 13 3Q2 10 -13 4Z','#2aaa74',2.4);
   path('M-12 3L-4 -3L-5 -12M-4 -3L8 1',null,1.6,'#176754');
   path('M-13 3Q0 8 12 2L10 8Q-6 15 -13 3Z','#ffdb70',1.8);end();
   for(const n of [-1,1]){
    move(1+n*9,10,n*(.38+.36*beat));dot(0,2,4.4,5.4,'#68cd85',2.15);end()
   }
   path('M-10 -4Q-8 -15 5 -14Q17 -13 18 0Q23 14 3 14Q-14 13 -10 -4Z','#9bea7a',2.5);
   dot(5,7,10.2,5.3,'#fff2bc');
   move(2,-12,.22*sway);
   path('M0 0Q-11 1 -12 -8Q-1 -9 0 -3Q4 -13 14 -10Q12 -1 0 0Z','#26c980',1.95);
   path('M0 0Q5 -4 8 -5',null,1.7,'#dcffc0');end()
  }else if(id===4){
   for(const n of [-1,1]){
    move(n*7,-10,n*(.47+.1*sway-.21*pulse));
    dot(0,-5,5.5,11.1,'#fcf9ff',2.35);dot(0,-6,2.2,6.6,'#c1acff');end()
   }
   dot(-15,8,6.2,5.6,'#e5ddff',2);
   path('M-15 -3Q-12 -13 2 -13Q17 -13 18 1Q21 14 3 15Q-17 15 -15 -3Z','#f7fcff',2.5);
   path('M-11 11Q0 18 14 11L12 16Q2 21 -9 15Z','#8caaff',2);
   move(-9,9,.1*sway);
   path('M-1 1Q-10 -3 -13 0L-8 2L-11 6Q1 8 2 1Z','#59defa',1.9);end()
   path('M3 -12L8 -7L3 -3L-2 -7Z','#4bd9ff',1.4,'#46589b');flash(3,-8,.35)
  }else{
   for(const n of [-1,1]){
    move(n*10,2,n*(.45*beat-.21*pulse),n,1);
    path('M0 -3Q4 -13 15 -15Q10 -8 16 -3Q11 -5 9 2Q5 -1 1 6Z','#844fc0',2);
    path('M1 0Q5 -10 10 -10',null,1.3,'#e698f7');end()
   }
   path('M-14 -4L-16 -18Q-6 -17 -3 -10Q2 -12 6 -10Q10 -17 15 -17L14 -5Q18 1 16 8Q10 18 -3 15Q-22 13 -14 -4Z','#9857db',2.55);
   path('M-12 -12L-6 -9L-11 -6ZM9 -9L13 -13L12 -6Z','#ff9fc9',0);
   dot(3,4,13,8.6,'#e8cbff');
   move(1,-10,.08*sway,.72);
   path('M0 -9L3 -3L10 -2L5 3L6 9L0 6L-6 9L-5 3L-10 -2L-3 -3Z',gold,2.3);end()
  }
  for(const x of [-3,10])eye(x,0,.72,pulse>.5||cos(t*1.7+.4)>.985?1:0,0);
  dot(-8,4,2.8,1.6,'#ff9984');dot(14,4,2.4,1.6,'#ff9984');
  if(id===1)path('M-1 3L8 3L4 8Z',gold,1.6);else path('M0 4Q2 6 4 4Q6 6 8 4',null,1.6);
  end()
 }
 function foe(id,t,prep,cut,hit){
  const boss=id>=3,phase=sin(t*4+id),wake=phase*1.45,b=prep*6,ow=hit>.26;
  const bl=ow||cos(t*1.43+.7)>.992?1:0;
  function angry(x,y,d,col=ink){
   move(x,y);
   if(ow){path('M-15 -5L-6 0L-14 4M14 -5L6 0L14 5',null,3,col)}
   else for(let i of [-1,1]){
    move(d*i,0,i*.08,1.02);eye(0,0,1,bl);
    move(0,-4,0,i,1);path('M-4 1L6 -4',null,3.6);end();end()
   }
   if(!ow)path('M-3 7Q0 4 3 7',null,2.4);end()
  }

  if(id>=6){
   const a=id-6, col=['#f95a43','#ed783b','#a090ee','#e4f6ff','#ffbe3c','#ffcf4b'][a];
   move(0,-31+wake+b,cut*-.14);
   for(const d of [-1,1]){
    move(15*d,23+phase*d*1.3,0,d,1);
    dot(0,0,10,6.5,a===5?'#4671a2':col,2.55);
    end()
   }
   if(a===0){
    for(let i of [-1,1]){
     move(26*i,-1,i*(phase*.13-prep*.72+cut*.65),i,1);
     path('M-6 4L8 2L11 -8L15 -2L19 -14Q35 4 13 11L-6 11Z',col,2.7);
     path('M4 15L13 17L15 23',null,4);end()
    }
    dot(0,3,31,22,col,2.85);dot(-3,12,20,10,'#ffd697');
    path('M-19 -14L-24 -30L1 -36L22 -26L16 -13Z','#3a4066',2.7);mail(-2,-24,.56);
    dot(-15,-1,8,9,cream);dot(5,-1,8,9,cream);angry(-5,1,10);
   }else if(a===1){
    move(18,5,-.3+phase*.35);
    path('M-4 7Q15 -5 11 -21Q33 -9 29 15Q17 26 -4 12Z',col,2.5);
    path('M10 -11Q20 -8 25 -4M12 2L29 10',null,5,'#793634');end();
    dot(0,8,23,17,col,2.3);
    for(let d of [-1,1])dot(d*20-5,-21,10,10,'#67313a',2.6);
    dot(-6,-5,30,24,col,3);dot(-9,3,23,14,'#ffe1ae');
    path('M-33 -9Q-21 -18 -8 -7Q6 -19 18 -7Q10 8 -9 3Q-24 8 -33 -9','#a96041',1.6);
    angry(-9,-5,10);dot(-9,0,4,2.6,ink);
    move(3,-25,phase*.25);path('M0 3L-13 -5L-8 -8L-14 -17L-2 -11L1 -22L6 -12L15 -15L9 -4Z','#ff6541',2.2);end()
   }else if(a===2){
    move(15,10,.13*phase);path('M-3 14Q17 16 27 -15L35 -8Q35 26 2 19Z',col,2.6);end();
    for(const i of [-1,1]){move(13*i,-15,phase*.13,i,1);path('M-9 1L10 -32L16 -10L9 6Z','#7de7ff',2.8);path('M9 -25L8 -9L0 -3Z',snow,0);end()}
    path('M-33 -4L-17 -23L3 -26L27 -12L29 9L15 24L-18 21L-31 10Z',col,3);
    path('M10 -21L26 -11L24 8L16 17L10 5Z','#684ab9',0);
    dot(-14,11,21,10,'#efdfff',2.3);angry(-10,-3,10);flash(10,-12,.72)
   }else if(a===3){
    dot(0,9,27,18,'#73aed1',3);
    for(const i of [-1,1]){
     dot(i*22-3,-25,10,10,col,2.6);dot(i*22-3,-24,5,5,'#ffabac');
     move(i*25,8,prep*.65+phase*.17);dot(0,0,9,11,col,2.4);if(i===-1)dot(-7,-7,10,10,snow,2);end()
    }
    path('M-22 9Q0 18 23 9L22 17Q2 26 -23 17Z',red,2);
    dot(-4,-7,29,23,col,2.6);dot(-9,1,13,9,cream);angry(-8,-8,10);dot(-8,-2,4,3,ink);
    move(-3,-27,phase*.12);path('M-19 4Q-13 -18 12 -17L18 5Z','#4e85eb',2.4);dot(10,-18,6,6,snow,2.4);end()
   }else if(a===4){
    for(let i of [-1,1]){move(9,-11,i*.48+sin(t*17)*.24);dot(18,-9,20,10,'#d8faff',2);end()}
    path('M-2 -19Q27 -18 32 6L45 10L28 15Q19 26 -3 20Z',col,3);
    path('M11 -12L16 17M22 -5L25 14',null,6,ink);
    dot(-10,-1,24,23,col,2.7);angry(-14,-3,9);dot(-12,9,4,3,'#f38c6a');
    move(-10,-23,t);for(let i=0;i<4;i++){c.rotate(.7854);path('M0 -9V9',null,5,'#935233')}dot(0,0,5,5,gold,2);end()
   }else{
    move(0,1,.14*phase);
    for(let i=0;i<10;i++){c.rotate(pi/5);path('M-6 -29L0 -47L7 -28Z',gold,2)}end();
    dot(0,0,34,34,'#fff1a8',3);dot(0,0,27,27,'#a64a42',2);
    path('M-29 -17L-34 6L-20 22L-8 25L18 15L23 -18L2 -34L-14 -30Z',gold,2.9);
    path('M-31 -8L-12 -3L18 -13L12 6L-12 14L-29 7Z',ink,2.1);
    for(let i of [-1,1])dot(-10+11*i,-1,4.6,5,ow?red:'#82fff8');
    flash(-8,-19,1.32);move(-23-8*cut,14-16*prep,-.5+prep*1.4-cut*.83,.88);sword(true);dot(0,0,6,6,gold,2);end()
   }
   end();return
  }
  if(boss)for(let i of [-1,1]){
   move(16*i,-8,-.15*i+.26*cut);
   dot(0,0,10.1,6.5,id===3?'#f5984b':'#637089',2.8);end()
  }
  move(0,(boss?-34:-27)+wake+b,cut*-.13);
  if(id===0){
   move(0,-23,.22*phase-prep*.54+cut*.7);
   path('M0 1C-33 2 -21 -24 -9 -14L0 -5Q12 -28 20 -15Q24 -1 3 -2L3 4Z','#aadf36',2.7);
   path('M0 -1L-11 -9M4 -4L13 -10',null,1.5,'#377744');end();
   path('M-31 5Q-29 -28 0 -28Q31 -28 31 5Q47 22 26 23Q18 20 12 24Q-3 29 -17 23Q-48 28 -31 5Z','#52d4f7',3.1);
   path('M-32 16Q-19 23 -3 16Q19 15 27 1Q41 22 24 21Q17 17 11 22Q-3 27 -17 21Q-37 25 -32 16','#2189db',0);
   dot(-13,-18,9,4.2,snow,0,ink,-.41);dot(1,-21,3,3,snow);
   dot(21,-5,4,6,'#98f9ff');angry(-5,2,10);dot(10,7,4,2,'#ff92a6')
  }else if(id===1){
   move(8,-5,-.13*phase-prep*.17);
   path('M-20 -12L-8 -29L-4 -22L12 -35L13 -24L32 -29L29 -17L40 -13L34 -6L44 1L35 7L41 19L30 20L32 28L-10 26Z','#a85934',3);
   path('M-2 -16L8 -24L6 -15M16 -5L29 -13L24 -3M23 11L33 7L31 14','#f4ad5c',0);end();
   dot(-5,4,29,20,cream,2.8);
   dot(-15,-12,7.1,7,'#ebac6e',2.6);dot(-14,-12,3.1,3.6,'#c57052');
   dot(-33,7,5.5,3.7,ink);angry(-9,4,9);
   for(let i of [-1,1])dot(-1+18*i,21-2*phase*i,8,5.6,'#eeb176',2.3)
  }else if(id===2){
   for(const i of [-1,1]){
    move(i===1?3:-11,-5,0,i===1?1:-.61,1);
    for(let j of [0,1]){
     move(1,j*9,j?.5+sin(t*19)*.28:-.84+sin(t*19)*.37);
     dot(21,0,23,12,'#fa88ba',2.9);dot(29,-1,8,5,'#9e428b');end()
    }end()
   }
   dot(-8,0,25,21,'#d299ff',2.9);dot(-11,6,18,13,'#fbe1ff');
   for(let i of [-1,1]){move(-10+i*7,-18,i*.38+.12*phase);dot(0,-5,4.6,11,gold,2.3);end()}
   angry(-13,0,9);dot(4,4,3,1.8,'#ff9ac3')
  }else if(id===3){
   path('M-16 -11Q-14 -24 1 -20Q28 -21 29 14Q27 29 1 29Q-29 27 -27 12Z','#ffda8b',2.8);
   dot(0,11,22,15,'#fff3c4');angry(-5,3,11);
   for(let i of [-1,1])dot(i*26-7*cut,11+sin(t*5)*3*i-19*prep,8,9,'#ffc575',2.6);
   move(0,-16+phase*2,.054*phase+.18*prep);
   path('M-47 7Q-45 -26 -10 -32C25 -38 50 -12 49 7Q49 23 29 19Q-2 -1 -36 16Q-43 18 -47 7Z','#ef4735',3.3);
   path('M-45 10Q-5 -3 38 11L43 -1Q55 25 27 16Q-2 -1 -36 15Z','#a42339',0);
   dot(-29,-13,10.2,6.4,cream,0,ink,-.65);dot(2,-21,12,7,snow);dot(32,-5,10,6,cream,0,ink,.68);dot(13,-4,4,4,cream);
   move(4,-28,sin(t*4-.8)*.09+.16);
   path('M-14 0L-20 -17L-7 -11L0 -23L8 -11L20 -17L14 0Z',gold,2.7);
   dot(1,-7,3.4,3.5,'#ff4c3c',1.5);end();end()
  }else if(id===4){
   dot(0,1,32,29,'#677790',3);
   for(const i of [-1,1]){
    move(i*26,-9,i*(-.51*phase-1.5*prep),i,1);
    path('M0 -8Q23 -1 17 30L9 23L-2 28L-5 4Z','#8eafc1',3);end()
   }
   path('M-34 -30L-30 -5L-21 6L-5 18L15 10L28 -6L32 -33L12 -25L-14 -24Z','#a2b6bd',3);
   path('M-29 -18L-7 -6L25 -21L18 -4L-6 7L-22 0Z',ink,2.4);
   if(!ow)for(const i of [-1,1])dot(-6+13*i,-6,5.6,5.3,gold);
   path('M-14 -3L-7 -8L0 -2L-8 7Z',honey,2.4);
   path('M-10 -22L-26 -36L-13 -35L-10 -44L0 -34L12 -37L1 -22Z','#89c644',2.5)
  }else{
   move(17,-7,sin(t*6)*.17);path('M-9 10Q20 -8 36 15L27 15L40 30L-1 19Z','#a255bb',2.8);end();
   dot(0,4,24,23,'#3d3e61',3);
   move(0,-13);
   path('M-29 18L-34 -3Q-34 -30 -2 -31Q29 -29 30 -7L27 14L-6 27Z','#585d8f',3.2);
   path('M-32 -7L-11 2L22 -10L18 7L-8 14L-31 8Z',ink,2);
   if(!ow){dot(-21,3,4.3,5,gold);dot(3,4,5,5,gold)}
   path('M-4 -25A9 9 0 1 0 1 -15Q-9 -12 -4 -25Z',gold,0);
   move(4,-28,phase*.15);path('M0 -1Q4 -25 38 -12Q25 -11 31 -5Q15 -9 12 0Z','#d365cc',2.6);end();end();
   move(-21-12*cut,6-16*prep,-.32+prep*1.7-cut*1.33);
   sword(prep>.5);dot(0,0,7,7,'#7892b6',2.8);end()
  }
  end()
 }
 return {hero,tool,foe,pal,flash,move,end,mail,path,dot}
}
function portraits(root){

 for(const el of root.querySelectorAll('canvas[data-pal],canvas[data-weapon],canvas[data-foe]')){
  const c=el.getContext('2d');c.lineCap=c.lineJoin='round';const a=studio(c);
  if(el.dataset.weapon!==undefined){
   const w=+el.dataset.weapon;
   c.setTransform(1,0,0,1,58,58);const scale=[1.79,1.91,1.62,1.65,1.15,1.81][w];
   c.rotate([.68,-.14,.64,.2,.73,-.48][w]);c.scale(scale,scale);
   c.translate([0,0,0,-6,0,-8][w],[18,1,17,0,19,4][w]);a.tool(w,false)
  }else if(el.dataset.foe!==undefined){c.setTransform(1,0,0,1,58,99);a.foe(+el.dataset.foe,.1,0,0,0)}
  else{const n=+el.dataset.pal,scale=n>=3?1.98:2.15;c.setTransform(scale,0,0,scale,n===1?67:60,n===4?66:60);a.pal(n,.1)}
 }
}
root.PostArt={studio,portraits}
})(globalThis);
