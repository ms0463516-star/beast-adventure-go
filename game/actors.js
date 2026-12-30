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
 function fox(t,cycle,run,duck,hit){
  const step=sin(cycle)*run,sw=sin(t*5)*.07;
  move(-31,-24,.08+sw*.9+sin(cycle-.95)*.18*run-duck*.18);
  path('M5 2Q-7 -2 -12 -18Q-15 -32 -35 -30Q-31 -29 -30 -24Q-49 -21 -37 -1Q-24 18 -4 10Z','#ee7532');
  path('M-19 -28Q-27 -32 -35 -30Q-31 -29 -30 -24Q-49 -21 -37 -1L-32 -10L-26 -6L-25 -18L-19 -17Z',cream,1.9);
  path('M-35 -1Q-19 12 -7 6Q-19 18 -35 -1','#bc3a26',0);end();
  for(let i=0;i<2;i++)paw(i?23:-21,-15-Math.max(0,-cos(cycle+i*pi))*run*5,(i?1:-1)*step*.76,'#bd5933','#744034');
  move(0,duck*4);
  path('M-37 -24Q-37 -43 -12 -44L26 -39Q42 -35 36 -15Q34 -6 4 -6L-19 -7Q-37 -9 -37 -24Z','#f58a34');
  path('M-31 -17Q8 -21 34 -25L31 -10Q7 -2 -21 -8Z',cream,0);
  path('M-25 -42Q-10 -51 20 -42L14 -16Q-6 -11 -24 -20Z','#3b5672',2.4);
  path('M-21 -39L-20 -23Q-7 -16 11 -19L15 -38',null,2.7,'#fbc451');
  path('M-15 -42L-9 -13L-3 -13L-7 -43Z','#754031',2);end();
  for(let i=0;i<2;i++)paw(i?21:-25,-15-Math.max(0,cos(cycle+i*pi))*run*6,(i?-1:1)*step*.85,'#f88937',cream);
  move(30,-29+duck*4+sw*9+sin(cycle*2-.6)*run*1.4,sw*.35+.11*duck+hit*.15);
  move(13,-15,.13+sw+run*.13*sin(cycle));
  path('M-8 0Q-1 -17 8 -18Q11 -8 6 5Z',rust);end();
  path('M-23 -9Q-15 -28 5 -20Q19 -19 23 -4L32 1Q32 17 12 19Q-10 24 -22 15L-27 12L-24 8L-29 5L-23 2Z','#fb9633');
  path('M-25 6Q-14 0 -5 5Q3 9 13 0Q20 -6 31 1Q31 16 14 18Q-2 23 -20 14L-25 12L-21 9Z',cream,0);
  move(-15,-13,.01+sw-sin(cycle-.7)*run*.13);
  path('M-8 8Q-15 -6 -11 -18Q-2 -19 9 -5','#ff9c3c',2.5);
  path('M-6 1L-8 -11Q-2 -10 3 -5Z','#a54333',0);end();
  dot(27,1,5,3.8,ink);dot(26,0,2,1,'#805468');
  eye(8,-4,1,hit>.4||cos(t*1.9)>.991?.95:0,.06);
  dot(0,3,4,2.2,'#f38e60');dot(10,-12,4,1.6,snow,0,ink,-.3);
  path('M13 7Q18 12 22 6',null,1.8);path('M13 8Q13 17 17 15Q20 14 20 8Q17 10 13 8Z','#ff6473',1.6);end()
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
 function hero(t,m){
  const {cycle,run,prep,cut,hit,hop,power,guard}=m;
  const ride=sin(cycle*2-.26)*2.6*run,breath=sin(t*4.3)*1.4,duck=prep*.8+cut*.72+guard*.6;
  move(0,0,hop*-.06+hit*-.09);fox(t,cycle,run,duck,hit);
  move(-7+3*cut,-40+ride+breath+duck*4,cut*.24-prep*.18-.18*hit);
  move(-6,-21,-.15+.15*sin(t*6.3)+.35*prep-.33*cut);
  path('M1 -5C-20 -8 -21 11 -48 4Q-31 30 -11 11L5 3Z','#af2334');
  move(-8,0,.24*sin(t*6.3-.8));
  path('M4 -3C-16 -18 -26 2 -45 -7Q-37 12 -17 5Q-7 2 0 6Z','#ff4b39');
  path('M-37 -2Q-24 4 -12 -5Q-24 6 -37 -2','#ff9464',0);end();end();
  dot(0,-8,16,19,'#1a918b',2.8);
  path('M-12 -21L9 1L14 -5L-4 -25Z','#8b4433',2);
  move(-22,-12,.04+sin(cycle*2-.9)*.12*run+.23*cut);
  path('M-13 8V-9Q-13 -13 -8 -13H7Q13 -13 13 -9V7Q13 13 7 13H-7Q-13 13 -13 8Z','#a14b30',2.6);
  path('M-14 -11L12 -11L13 -1L-1 5L-14 0Z','#ee9036',2);
  mail(0,-3,.56);end();
  move(-3,2,.12*run*sin(cycle));
  dot(0,1,7,10,'#373247',2.4);path('M-6 5L7 5Q16 10 7 13L-5 13Z','#7e4030',2.2);end();
  move(1,-38+sin(t*4.3-.6)-prep*3,hit*-.23+guard*.16+sin(t*3)*.03+run*.045*sin(cycle-.4));

  // 黑柴：可動的三角耳、兩點眉、白頰與奶油色下巴。
  const coal='#262839',fur='#35374a',tan='#f9a654';
  move(0,-4,.012*sin(t*5),1.06);
  for(let i of [-1,1]){
   move(17*i,-14,i*(.16+sin(cycle-.38*i)*run*.09+sin(t*4.2)*.04)-.21*prep+.19*cut,i,1);
   path('M-15 0Q-7 -19 4 -22Q9 -22 10 -15Q14 4 7 10Z',coal,2.75);
   path('M-8 -2Q-1 -15 5 -16Q8 -6 6 1Z','#d87c76',1.6);
   path('M-5 -2L2 -8L2 -5L6 -9L5 1Z','#ffd0a0',0);end()
  }
  path('M-30 -3Q-26 -24 0 -23Q27 -23 31 -4L34 6L32 7Q31 24 5 26Q-19 27 -30 16L-34 9L-31 9L-35 4L-31 4Z',coal,2.9);
  path('M-25 -7Q-16 -23 4 -20Q16 -19 23 -12Q0 -17 -8 -7L-9 -11Q-19 -8 -23 -2Z','#45475e',0);
  path('M-29 7Q-22 -4 -10 2L3 11L16 10Q28 -6 31 3L32 9L27 17Q18 25 4 25Q-20 26 -29 11L-31 8Z',tan,0);
  path('M-30 9Q-17 5 -8 12C6 4 6 1 16 4Q29 8 31 9Q29 20 12 24Q-18 27 -29 12Z','#fff1d3',0);
  for(let i of [-1,1]){
   const x=i<0?-4:21;
   dot(x-.5,-9,i<0?4.7:3.65,2.6,tan,0,ink,.3*i);
   if(hit>.4||cos(t*1.9)>.992||m.cheer){move(x,0,0,i,1);path('M-4 2Q0 -4 4 1',null,2.5);end()}
   else {
    dot(x,.3,i<0?5.6:4.25,6.3,'#151320',1.1,'#100c15');
    dot(x,3.1,3.3,2.2,'#8c4e32');
    dot(x-1,-2,1.95,2.1,'white');dot(x+1.45,1,.96,.91,'#ffd775');
    if(prep||cut){move(x,-5,0,i,1);path('M-5 3L6 -2',null,2.9,'#151321');end()}
   }
  }
  dot(-13,8,4.7,2.2,'#ff917a');dot(27,7,3,1.85,'#ff917a');
  if(!hit&&!prep&&!cut){path('M6 14L18 13Q17 22 12 22Q7 22 6 14Z','#f36a74',1.7);path('M12 15L12 18',null,1.1,'#ad384e')}
  path('M4 13Q9 17 12 12Q16 16 20 12M12 11V13',null,1.85);
  path('M7 7Q11 4 17 6Q20 8 13 11Q8 11 7 7','#141222',1.4);
  dot(11,7,1.8,.85,'#9b99ac');
  move(-21,-14,-.39+.055*sin(t*4));mail(0,0,.52);end();end();end();
  path('M-18 -23Q-3 -16 14 -20L15 -14Q-3 -6 -20 -16Z','#ff4638',2.2);
  dot(-14,-16,4.8,4.4,'#fa6347',2);
  const a=.69+sin(t*4.3-.9)*.07+run*.2*sin(cycle)-prep*1.33+cut*1.28+hit*.4-guard*.59;
  move(8,-11);
  const x=18+cut*13+guard*5-prep*17,y=-2-prep*25-cut*3-guard*4;
  c.beginPath();c.moveTo(0,0);c.lineTo(x,y);c.lineWidth=13;c.strokeStyle=ink;c.stroke();c.lineWidth=8.2;c.strokeStyle='#313246';c.stroke();
  move(x+(m.weapon===3||m.weapon===5?6:0),y, m.weapon===3||m.weapon===5?-.14+cut*.15: m.weapon===1?-.1+cut*.21:m.weapon===4?1.02+.51*cut-.31*prep:a);tool(m.weapon||0,power,prep);dot(-2,0,6.4,6,hit>.3?'#ffac83':'#fce2b9',2.2);end();end();
  end();end()
 }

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
