/* The scene is permanent. One frame clock drives travel, anticipation, contact, follow-through and effects. */
(function(root){
'use strict';
const {PI:pi,sin,cos,min,max}=Math,clamp=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
function ease(v){const t=clamp(v);return t*t*(3-2*t)}
const out=x=>1-(1-clamp(x))**3,arc=x=>sin(pi*clamp(x));
const colors={blade:'#8bffdd',flash:'#e791ff',atomic:'#64ffe9',thunder:'#ffd64c',quake:'#ffd34d',spirit:'#f6a1ff',briar:'#a1ff63',pierce:'#ff6597',shell:'#ffbe55',leaf:'#89ff71',star:'#ee96ff',ice:'#82eaff',bash:'#55eaff',crash:'#ffa945',arrow:'#aeff64',bullet:'#ffd259',stab:'#ff9a60',wind:'#4affdc',wave:'#58dfff',meteor:'#ff8055',volley:'#91ff61',dragon:'#ff3965',burn:'#ff8333',flare:'#ffb021',slash:'#40f9fd',crit:'#ffb01a',volt:'#ffed34',fire:'#ff773b',aqua:'#45effc',cross:'#a9f9ff',nova:'#ffb329',dash:'#ffe560',storm:'#a691ff',barrier:'#5dfafe',foe:'#ff6860',heal:'#75ffac'};
function newStage(canvas,bg,reduced){
 const orig=document.getElementById('realms'),nextAtlas=document.getElementById('newlands');
 const c=canvas.getContext('2d',{alpha:false}),{hero,foe,pal,flash,move,end,mail,path,dot}=PostArt.studio(c);
 let W=400,H=400,D=1,unit=1,time=0,road=.06,cycle=0,xhome=1,run=0,particles=[],summon=0,foot=0;
 function resize(){
  const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
  const scale=Math.min(1.5,devicePixelRatio||1,1200/Math.max(box.width,box.height));
  canvas.width=Math.round(box.width*scale);canvas.height=Math.round(box.height*scale);
  unit=min(box.width/395,box.height/332);W=box.width/unit;H=box.height/unit;D=canvas.width/W;
 }
 new ResizeObserver(resize).observe(canvas);resize();
 function roundRect(x,y,w,h,r,col){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
 }
 function say(txt,x,y,s,col='#fff',line=3.6){
  c.textAlign='center';c.textBaseline='middle';
  c.font='950 '+s+'px Forest,"PingFang TC",sans-serif';
  c.lineWidth=line;c.strokeStyle='#221629';c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y)
 }
 function bar(x,y,val,full,color,shield=0){
  const f=clamp(val/full);roundRect(x-39,y,78,9,4,'#19122b');
  if(f)roundRect(x-37,y+2,74*f,5,2,color);
  if(shield)roundRect(x-36,y+9,min(72,72*shield/full),3,1,'#83edff');
  say(val+(shield?'  +'+shield:''),x,y-6,13,'white',3)
 }
 function glow(x,y,r,color,intensity=.65){
  const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,color+'00');
  c.save();c.globalAlpha*=intensity;c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function lines(points,col,w){
  c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function forest(route=0){const atlas=route>6?nextAtlas:orig; if(route>6)route-=6;
  const w=max(H*2,W),start=road%2;
  if(bg.complete&&bg.naturalWidth){
   for(let i=Math.floor(start);i<=Math.floor(start)+1;i++){
    const x=(i-start)*w;if(x>W||x+w<0)continue;
    move(x+(i%2?w:0),0,0,i%2?-1:1,1);
    if(route&&atlas.complete&&atlas.naturalWidth){
     const n=route-1,cw=atlas.naturalWidth/2,ch=atlas.naturalHeight/3;
     c.drawImage(atlas,n%2*cw+3,Math.floor(n/2)*ch+3,cw-6,ch-6,-.5,0,w+1,H)
    }else c.drawImage(bg,-.5,0,w+1,H);end()
   }
  }else{c.fillStyle='#238170';c.fillRect(0,0,W,H)}
  c.fillStyle=route?'#24234614':'#063e441f';c.fillRect(0,0,W,H);
  // Passing lights, grasses and leaves scroll at different speeds.
  for(let i=0;i<22;i++){
   const x=(W+50)-((i*167+road*H*1.7-14*sin(time+i))%(W+100)),y=(.09+.48*((i*47)%100)/100)*H+7*sin(i*1.88+time);
   c.globalAlpha=.57+.35*cos(i*3+time*2);
   if(route===2||route===4)dot(x,y+((time*27+i*5)%(H*.35)),route===2?5:2,2,route===2?'#ff7723':'#fff',0,'',i+time);else if(i%3)dot(x,y,1.6,1.6,'#f8ffab');else flash(x,y,.42,'#ffffbe')
  }
  c.globalAlpha=1;
  if(!route)for(let i=0;i<15;i++){
   const x=W+33-((i*139+road*H*4.0)%(W+66)),y=H*(.638+((i*31)%100)*.0034);
   dot(x,y,3+i%5,1.1,'#133d3140');dot(x+5,y-2,1.4,.75,'#a4eb6065')
  }
  const fade=c.createLinearGradient(0,H*.83,0,H);
  fade.addColorStop(0,'#052c3000');fade.addColorStop(1,'#02293193');c.fillStyle=fade;c.fillRect(0,H*.83,W,H*.17);
  if(!route)for(let i=0;i<6;i++){
   const x=W+45-((i*193+road*H*5.2)%(W+90)),y=H+((i*41)%27);
   move(x,y,.05*sin(time*3+i),1.4);
   path('M-35 1Q-34 -15 -12 -8Q-28 -20 -18 -24Q-6 -26 -3 -7Q1 -38 9 -31Q16 -27 6 -11Q23 -28 26 -18Q28 -9 9 -4L38 -4L39 2Z','#074337',1.9,'#083b39');
   path('M0 -6Q1 -27 8 -29Q1 -16 0 -6M-4 -7Q-8 -22 -17 -22Q-6 -8 -4 -7','#197655',0);
   end()
  }
 }
 function hit(kind,number,idx,big,label){
  particles.push({kind,number,idx,big,label,age:0})
 }
 function drawHit(f,x,y,mx,my){
  const {age:a,kind:k,big,idx}=f,p=clamp(a/350),crit=k==='crit'||k==='nova',other=k==='foe'||k==='barrier'||k==='heal',dir=other?-1:1;
  const col=colors[k],z=big?1.28:1;
  if(other){x=mx;y=my}
  if(!reduced&&a<350&&k!=='heal'){
   move(x,y,0,z);c.globalAlpha=1-p;
   if(k==='atomic'){
    for(let i=0;i<3;i++){
     const v=clamp((a-29*i)/189),theta=(idx*1.82+i*1.18)%pi;
     if(v<=0||v>=1)continue;
     move(0,0,theta);c.globalAlpha=.86*(1-v);
     move(-41+77*out(v),0,.18*sin(idx),.64+v*.2);
     path('M-10 -96Q42 -6 -8 95L1 11L-10 -96Z',col,0);
     path('M-5 -89Q27 5 -6 82L4 8Z','#fffefa',0);end();end()
    }
    end()
   }else{
   if(k==='thunder'||k==='flash'||k==='pierce'){
    const beam=k==='thunder'?W:155;
    move(0,0,k==='pierce'?.12:-.19);
    const ln=[-beam,0,0,0,beam*.46,0];
    lines(ln,col,16*(1-p));lines(ln,'#fffef4',5*(1-p));
    if(k==='thunder'){
     lines([-beam*.55,2,-113,-21,-89,1,-62,3,-49,-17,-20,8,5,0,36,5,77,-20],col,3.2);
     lines([-19,-H,4,-103,-16,-73,2,-74,-8,-28,11,-31,0,0],'#fff1ac',7*(1-p));
    }
    end()
   }
   if(k==='quake'||k==='wave'||k==='shell'){
    const rad=25+47*out(p);
    dot(0,23,rad,rad*.29,'#ffffcc10',3*(1-p),col);
    lines([-64,19,-33,9,-28,19,4,11,30,19,50,5],col,3.1)
   }
   if(k==='briar'){
    for(let i=-2;i<=2;i++){
     move(17*i,36,.24*i,.7,.35+arc(p));
     path('M-9 0L0 -66L7 1Z',col,1.4,'#fff6ad');end()
    }
   }
   if(['leaf','ice','star','spirit'].includes(k)){
    for(let j=0;j<6;j++){
     const theta=j*pi/3+p*1.7;move(38*out(p)*cos(theta),34*out(p)*sin(theta),theta,.96-p*.49);
     if(k==='leaf')path('M-8 0Q-1 -10 10 0Q-1 10 -8 0Z',col,1.3,'#f0fff1');
     else if(k==='star'||k==='spirit')flash(0,0,1.2,col,theta);
     else path('M-12 0L1 -5L12 0L1 5Z',col,1.4,'white');end()
    }
   }
   if(k==='volt'||k==='storm'){
    const zig=[13,-H,4,-135,-16,-89,9,-92,-16,-43,6,-50,0,1];
    lines(zig,col,12*(1-p));lines(zig,'#fff',5*(1-p));
    lines([-2,-72,22,-76,35,-93,29,-74,55,-79],col,3);
    glow(0,-58,76,col,.64)
   }
   if(k==='meteor'||k==='crash'){
    const h=90*(1-p);lines([-65,-h,5,0],col,12*(1-p));lines([-56,0,-28,-9,0,1,27,-13,58,1],'#ffef71',4)
   }
   if(['arrow','stab','bullet','volley','dragon','wind'].includes(k)){
    move(0,0,(idx%3-1)*.26,.8+out(p)*.65);
    path('M-98 -1L2 -5L27 0L-9 6Z',col,0);path('M-75 0L-8 -2L16 0L-4 2Z','#fff',0);end()
   }
   if(['burn','flare'].includes(k)){
    for(let i=0;i<4;i++){move(14*i-22,-32*out(p)+9*sin(2*i),.22*sin(i+p),.78);path('M0 -46Q25 -19 7 1Q-21 1 -8 -25L-4 -11Q5 -19 0 -46',col,1.8,'#ffeb78');end()}
   }
   if(['slash','dash','crit','nova','cross','wind','wave','blade'].includes(k)){
    move(-25,4,-.83+1.95*out(p),1, k==='cross'?-1:1);
    path('M-65 -76Q27 -87 46 -40Q72 11 16 65Q54 -3 -65 -76Z',col,0);
    path('M-42 -72Q60 -63 37 27Q39 -29 -42 -72Z','#fffff4',0);
    path('M-32 -79Q21 -83 45 -50',null,2.4,'#fffbdc');end()
   }
   glow(0,0,68,col,.88);
   dot(0,0,10+42*out(p),10+42*out(p),'#fff0',max(.1,4-4*p),col);
   if(p<.53){
    move(0,0,.29,.5+arc(p*1.75)*.69);
    path('M0 -43L9 -11L32 -22L16 2L43 14L9 11L6 39L-8 12L-29 26L-17 5L-39 -8L-14 -10Z','#fffea8',2.1,col);
    flash(0,0,3.7,'#fff');end()
   }
   for(let i=0;i<10;i++){
    const angle=i*2.4+idx*.43,len=(48+(i*13)%33)*out(p);
    move(cos(angle)*len,sin(angle)*len,angle);
    dot(0,0,3+7*(1-p),2*(1-p),i%2?col:'#fff');end()
   }
   end()
   }
  }
  const n=clamp(a/(k==='atomic'?303:big?750:533));
  if(n>=1)return;
  if(k==='heal')y-=28;
  const off=idx%3===0?0:idx%3===1?-31:23;
  const tx=max(46,min(W-46,x+off+dir*n*6));
  const ty=y-40-62*out(n)+(idx%2)*14;
  move(tx,ty,0,reduced?1:.94+arc(a/198)*.35);c.globalAlpha=1-ease((n-.67)/.33);
  if(f.label&&k!=='atomic')say(f.label,0,-20,f.label.length>4?12:14,col,3.6);
  say((k==='heal'?'+':f.number?'−':'')+(f.number||'抵擋'),0,0,k==='atomic'?18:big||crit?29:22,k==='foe'?'#ff877d':k==='heal'?'#72ff86':big||crit?'#ffe557':'#fff',4.7);end()
 }
 function projectiles(b,cx,cy,tx,ty,mx,my,ax,ay){
  if(!b?.player)return;
  const bow=b.r.weapon===3,gun=b.r.weapon===5;
  if(!reduced&&b.r.style===0){
   const travel=b.a?b.a.hits.map((v,i)=>v.kind==='blade'||v.kind==='atomic'?b.cues[i]:-999):[b.at];
   travel.forEach((at,i)=>{
    const p=1-(at-b.t)/186;if(p<0||p>=1)return;
    const x=lerp(mx+26,tx,p),y=lerp(my-50,ty,p)+arc(p)*((i%3)-1)*17;
    move(x,y,(i%2?-1:1)*(.43-p*.85),.9);
    path('M-17 -50Q47 1 -13 49Q16 2 -17 -50Z','#4ffbd8',1.7,'#ffffef');
    end()
   })
  }
  if((bow||gun)&&!reduced){
   const times=b.a?.hits.map((v,i)=>!i||['bullet','volley','arrow','flare'].includes(v.kind)?b.cues[i]:-999)||[b.at];
   times.forEach((at,i)=>{
    const p=1-(at-b.t)/176;if(p<0||p>=1)return;
    const x=lerp(mx+50,tx,p),y=lerp(my-53,ty,p)-(bow?arc(p)*(17+8*(i%3)):0);
    move(x,y,bow?.42*(2*p-1):0);
    if(bow){path('M-30 0H9',null,3.4,'#272030');path('M0 -4L11 0L0 4Z','#90ffaf',1.4);path('M-35 -4L-24 0L-35 4',null,2.3,'#f9cf52')}
    else{glow(0,0,22,'#ffb43b');path('M-36 0L-3 -5Q10 0 -3 5Z','#fff299',2,'#ff7424')}
    end()
   })
  }
  if(!b.a)return;
  for(const [i,k] of b.a.hits.entries()){
   if(!(k.source>=0))continue;
   const p=1-(b.cues[i]-b.t)/188;if(p<0||p>=1)continue;
   const helper=k.source===b.r.aid;
   const col=colors[k.kind],x=lerp(helper?ax:cx,tx,p),y=lerp(helper?ay:cy,ty,p)-arc(p)*(i%2?42:13);
   glow(x,y,28,col);move(x,y,lerp(-.38,.79,p));
   path('M-33 0L-5 -8Q10 -9 9 0Q9 10 -6 7Z',col,1.5,'#fff8ad');dot(1,0,6,5,'white');end()
  }
 }

 function draw(dt,s){
  time+=dt*.001;const {home,walk,palId,b,r}=s;
  const T=reduced?.1:time,player=b?.player,A=b?.a;
  const advance=walk>0&&!reduced?arc(1-walk/610):0;
  const goal=reduced?0:home?.58:b||s.ready?0:.67+advance*.65;
  run+=min(dt*.009,1)*(goal-run);cycle+=dt*.014*(run*.5+.6);
  road+=(dt*run*(home?.033:.051)+dt*advance*.21)/H;
  xhome+=min(dt*.008,1)*((home?1:0)-xhome);
  summon=max(0,summon-dt);const jump=arc(summon/500);
  particles=particles.filter(f=>f.age<770);
  c.setTransform(D,0,0,D,0,0);c.lineCap=c.lineJoin='round';
  const contact=b?b.t-b.at:-9999,arrive=b?ease(b.t/240):0;
  const core=b&&!b.outcome?1:b?.outcome?1-ease((b.t-b.last-200)/300):0;
  const shake=particles.reduce((m,f)=>max(m,(f.big?4.7:1.8)*(1-clamp(f.age/155))),0);
  const fx=particles.findLast(f=>f.kind!=='foe'&&f.kind!=='barrier'&&f.kind!=='heal');
  const hurt=particles.findLast(f=>f.kind==='foe'||f.kind==='barrier');
  const push=q=>q?arc((q.age-28)/267)*(q.big?1.55:1):0;
  const B=push(fx),M=push(hurt);
  const dead=b?.outcome==='win'?clamp((b.t-b.last)/495):0,fallen=b?.outcome==='loss'?clamp((b.t-b.last)/540):0;
  const pre=b?ease((b.t-35)/(b.at-175))*(1-ease((contact+145)/131)):0;
  const bladeTime=b?.t-b?.apex,finTime=b?.t-b?.finish;
  const atomic=A?.godName&&r?.style===0,flashCut=A?.godName&&r?.style===1;
  const series=atomic&&bladeTime> -170&&finTime<189&&!reduced;
  const flashStep=flashCut&&!reduced?ease((bladeTime+86)/86)*(1-ease((bladeTime-125)/210)):0;
  const motion=ease((contact+165)/161)*(1-ease((contact-72)/273));
  const swing=series?.5+.48*sin(bladeTime*.028):flashStep||ease((contact+99)/104)*(1-ease((contact-40)/243));
  const leap=arc((contact+168)/166)*.7+.6*arc((contact-60)/281);
  const targetW=lerp(W*.26,W*.51,xhome),foeX=W*.766,dist=max(0,foeX-targetW-95);
  const ground=H*lerp(.76,.842,xhome),scale=1+min(.61,(H*.4/117)-1)*xhome;
  const wid=r?.weapon??s.wid??0,ranged=wid===3||wid===5||r?.style===0;
  const mx=targetW+(W*.86-targetW)*flashStep+(player?motion*(ranged?-7:wid===4?dist*.84:dist)-pre*10:0)-M*13-fallen*38;
  const my=ground-M*8-(player?leap*24:0)-max(0,sin(cycle*2+.41))*run*3-jump*12;
  const id=r?.enemy?.id||0;
  const tx=foeX+(s.ready&&walk>0?86*ease(walk/610):0)+(!player?pre*11-motion*(dist-1):0)+12*B+dead*59;
  const flying=id===2||id===5||id===10;
  const ty=ground-B*12-(!player?leap*([0,2,3,4].includes(id)?54:19):0)-arc(dead)*47-(flying?21+sin(T*5)*6:0);
  const cx=targetW+lerp(-59,-65,xhome)*scale+sin(T*3)*4,cy=ground-(home?88:104)*scale+sin(T*4)*5-jump*18;
  const ax=targetW+lerp(-65,75,xhome)*scale+sin(T*3.4+2)*3,ay=ground-(home?80:55)*scale+sin(T*4.6+1)*4-jump*12;
  const aidId=s.aidId,assist=!!(A?.burst&&aidId>=0&&contact>0&&contact<610),shielding=!!(b&&!player&&((!A&&r.shield>0)||A?.blocked>0));
  c.save();
  if(!reduced&&shake>.01){c.translate(W/2+shake*sin(time*107),H/2+shake*.61*cos(time*91));const near=1+2.5*shake/min(W,H);c.scale(near,near);c.translate(-W/2,-H/2)}
  forest(r?.route??s.route);
  if(b&&A?.burst&&(contact<620||series||flashStep)){
   c.fillStyle='#16103c47';c.fillRect(0,0,W,H)
  }
  if(series||flashStep){
   const hue=series?'#83ffff':'#ffe98b';
   const stop=flashStep?.86:1;
   glow(foeX,ground-54,108,hue,.33*stop);
   for(let j=0;j<16;j++){
    const y=ground-22-11*j,speed=series?.45:1;
    const x=(W+134)*((time*3*speed+.293*j)%1)-134;
    c.globalAlpha=.22*stop;lines([x,y,x+77,y-8],hue,1+j%3)
   }
   c.globalAlpha=1
  }
  if(run>.2&&!reduced)for(let i=0;i<6;i++){
   const p=(time*1.9+i/6)%1;dot(mx-28-p*56,ground-2-13*p*(i%2+.5),3.5*p,2*p,'#e6f68c72')
  }
  if(!home&&!b&&!s.ready&&s.item>=0&&s.icons.complete&&s.icons.naturalWidth){
   const x=W*.734+62*(1-ease(1-walk/610)),y=ground-41+4*sin(T*3);
   dot(x,ground,31,5,'#083c329c');glow(x,y,50,'#ffea77',.75);
   const col=s.icons.naturalWidth/4;
   c.drawImage(s.icons,s.item%4*col,Math.floor(s.item/4)*col,col,col,x-39,y-39,78,78);
   flash(x+23,y-17,.75+.23*sin(T*4),'#fff6c1');flash(x-24,y+7,.52-.2*sin(T*4),'#fff6c1')
  }
  if(b||s.ready){
   const show=s.ready?1:arrive;
   move(tx+(1-show)*44,ground);
   c.globalAlpha=show*(1-ease(dead));
   dot(0,0,r.enemy.boss?47:37,7,'#032d29a1');
   if(pre>.2&&!player)glow(-5,-21,64*pre,'#ff642d');
   if(b&&!player&&!A&&pre>.1){const rad=21+44*clamp(-contact/540);dot(0,-32,rad,rad,'#ff893411',2.6,'#ffec72')}
   const rot=id===1&&!player?-2*pi*ease((contact+180)/202):0;
   move(0,ty-ground-30,dead*1.96+rot+B*.24,r.enemy.boss?1.19:1.02);
   c.translate(0,30);foe(id,T,!player?pre:0,!player?swing:0,fx&&fx.age<206?1:0);end();
   if(!dead)bar(0,23,b?.hp??r.enemy.hp,r.enemy.max,'#ff556e');end()
  }
  move(mx,ground,0,scale);
  dot(1,0,53,7.2,'#062d2a9e');
  if(player&&(b.power||b.a?.burst)&&pre>0)glow(0,-64,90*pre,'#ffd94c');
  move(0,(my-ground)/scale,-fallen*.86);
  hero(T,{rider:s.rider??0,mount:s.mount??0,weapon:wid,run:run+(player?motion*.73:0),cycle,prep:player?pre:0,cut:player?swing:0,hit:M,hop:player?leap:0,guard:shielding?core:0,power:!!b?.power,cheer:jump>.38||dead>.6});
  end();end();
  if(aidId>=0){
   const v=assist?arc(contact/610):0;
   move(ax+v*9,ay-v*9,0,scale*((home?1.05:.88)+v*.21));
   if(assist){
    glow(0,0,41,'#ffdb68',.8);
    for(let j=0;j<4;j++)flash(26*cos(T*7+j*pi/2),26*sin(T*7+j*pi/2),.6+v*.2,'#fffac0')
   }
   pal(aidId,T+.61,v||jump);end()
  }
  move(cx,cy,0,scale*(home?1.16:1));pal(palId,T,A?.player?arc(contact/330):jump);end();
  if(b||s.ready){
   if(!fallen)bar(mx,ground+23,r.hp,r.max,'#88f259',r.shield);
   if(shielding&&contact>-230&&contact<240){
    glow(mx+28,ground-48,80,'#20f2ff',.54);dot(mx+21,ground-51,50,58,'#5adfff31',3.5,'#82ffff');
    flash(mx+70,ground-57,1.13)
   }
   projectiles(b,cx,cy,tx,ty-35,mx,my,ax,ay);
   if(player&&!ranged&&swing>.08&&contact<20&&!reduced){
    move(mx+4,my-62,-1.3+swing*1.77);c.globalAlpha=swing;
    path('M-31 -78Q84 -93 94 11Q63 -56 -31 -78',b.power?'#ffcf36':'#92ffff',0);
    path('M-22 -76Q65 -80 89 -2Q60 -62 -22 -76','#fff',0);end()
   }
  }
  for(const f of particles){drawHit(f,foeX,ground-48,targetW,ground-58);f.age+=dt}
  c.restore()
 }
 return {draw,hit,cheer:()=>{summon=500},clear(){particles=[];summon=0}}
}
root.newStage=newStage
})(globalThis);

