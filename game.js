(()=>{
'use strict';
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();};
const {Engine,World,Bodies,Body,Events}=Matter;
const W=420,H=620,WL=24,WR=396,FLOOR=585,RIM=108,DANGER=140,SPAWN=72,COOLDOWN=500,PW_CD=15000;
const FONT='"Arial Rounded MT Bold","Trebuchet MS","Segoe UI",system-ui,sans-serif';
const TAU=Math.PI*2,OL='#2b1730';
const CHARS=[
 {n:'Chimpanzini Bananini',r:19,bg:['#fff2a8','#ffd24d'],j:'#ffd93b'},
 {n:'Trippi Troppi',r:24,bg:['#ffd1dc','#ff9fb8'],j:'#ff7a8f'},
 {n:'Ballerina Cappuccina',r:29,bg:['#ffe3ef','#ffb6d5'],j:'#ff8fc0'},
 {n:'Cappuccino Assassino',r:35,bg:['#b9a8ff','#6a54d6'],j:'#8a6cf0'},
 {n:'Boneca Ambalabu',r:41,bg:['#c8f5b4','#6fd05a'],j:'#58c75a'},
 {n:'Brr Brr Patapim',r:48,bg:['#c7e8b0','#7aa85a'],j:'#8a5a34'},
 {n:'Lirilì Larilà',r:56,bg:['#ffe9b0','#f2c06a'],j:'#8fb0d6'},
 {n:'Frigo Camelo',r:64,bg:['#d4f1ff','#8fd0ff'],j:'#9fdcff'},
 {n:'Bombardiro Crocodilo',r:73,bg:['#bfe7ff','#6fb4f0'],j:'#58b84a'},
 {n:'Tung Tung Tung Sahur',r:83,bg:['#ffb36b','#3b2a6e'],j:'#c28a4a'},
 {n:'Tralalero Tralala',r:93,bg:['#fff7b8','#ffc21a'],j:'#3a86d8'}];
const GAIN=[0,20,40,60,100,150,200,300,450,700,1000];
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const sr=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* ---------- Helper gambar (ruang satuan: jari-jari = 1) ---------- */
function ell(c,x,y,rx,ry,f,rot,lw){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);if(f){c.fillStyle=f;c.fill();}if(lw!==0){c.strokeStyle=OL;c.lineWidth=lw||.035;c.stroke();}}
function poly(c,p,f,lw){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill();}if(lw!==0){c.strokeStyle=OL;c.lineWidth=lw||.035;c.lineJoin='round';c.stroke();}}
function line(c,p,col,lw,ol){c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(ol){c.strokeStyle=OL;c.lineWidth=lw+.07;c.stroke();}c.strokeStyle=col;c.lineWidth=lw;c.stroke();}
function gr(c,x,y,r,a,b){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r*1.1);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function arcl(c,x,y,r,a0,a1,col,lw,ol){c.lineCap='round';if(ol){c.strokeStyle=OL;c.lineWidth=lw+.07;c.beginPath();c.arc(x,y,r,a0,a1);c.stroke();}c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(x,y,r,a0,a1);c.stroke();}
const both=f=>[-1,1].forEach(f);

const ART=[
/* 0 Chimpanzini Bananini */
c=>{
 ell(c,0,.3,.8,.6,gr(c,0,.3,.8,'#ffe96b','#f0b800'));
 both(s=>ell(c,s*.52,.52,.2,.4,'#ffe14a',s*.45));
 line(c,[[-.36,.05],[-.4,.6]],'#d9a000',.03);line(c,[[.36,.05],[.4,.6]],'#d9a000',.03);
 ell(c,0,.92,.09,.06,'#5a3a14');
 both(s=>{ell(c,s*.5,-.14,.17,.17,'#7b4a2a');ell(c,s*.5,-.14,.09,.09,'#e8b08a',0,0);});
 ell(c,0,-.1,.5,.48,gr(c,0,-.1,.5,'#a2663a','#6b3c20'));
 ell(c,0,-.02,.36,.32,'#f5cfa6',0,.025);ell(c,0,.13,.2,.14,'#fbe3c6',0,0);
 ell(c,-.05,.08,.025,.03,'#7a4a2a',0,0);ell(c,.05,.08,.025,.03,'#7a4a2a',0,0);
 ell(c,0,-.52,.17,.1,'#5a3418',0,0);
},
/* 1 Trippi Troppi */
c=>{
 arcl(c,0,.18,.52,.05,2.95,'#ff7a8f',.52,true);
 arcl(c,0,.18,.64,.5,2.5,'#ffb3c0',.1);
 c.strokeStyle='#e0405f';c.lineWidth=.035;
 for(let a=.5;a<2.8;a+=.42){c.beginPath();c.moveTo(Math.cos(a)*.3,.18+Math.sin(a)*.3);c.lineTo(Math.cos(a)*.78,.18+Math.sin(a)*.78);c.stroke();}
 [-.5,0,.5].forEach(r=>ell(c,.7,.3,.2,.07,'#ff5f78',r+1.0));
 poly(c,[[-.52,-.4],[-.5,-.78],[-.25,-.58]],'#f08a30');poly(c,[[.28,-.4],[.26,-.78],[.0,-.58]],'#f08a30');
 ell(c,-.12,-.28,.42,.38,gr(c,-.12,-.28,.42,'#ffc07a','#f08a30'));
 ell(c,-.12,-.16,.2,.14,'#fff4e6',0,0);ell(c,-.12,-.22,.04,.03,'#ff6f91',0,0);
 both(s=>{line(c,[[-.12+s*.2,-.18],[-.12+s*.5,-.22]],OL,.02);line(c,[[-.12+s*.2,-.14],[-.12+s*.5,-.1]],OL,.02);});
},
/* 2 Ballerina Cappuccina */
c=>{
 both(s=>{line(c,[[s*.14,.5],[s*.17,.86]],'#ffe0d0',.09,true);ell(c,s*.18,.9,.1,.05,'#ff9ec7');});
 ell(c,0,.52,.88,.22,'#ff8fc0');ell(c,0,.46,.72,.17,'#ffb3d6');ell(c,0,.4,.5,.12,'#ffd1e6',0,.03);
 arcl(c,.6,-.02,.2,-1.3,1.3,'#fff',.1,true);
 ell(c,0,-.04,.58,.5,gr(c,0,-.04,.58,'#ffffff','#e3d3c6'));
 ell(c,0,-.4,.5,.14,'#8a5a3a');ell(c,0,-.4,.34,.08,'#f1d6b4',0,0);
 ell(c,-.42,-.64,.17,.1,'#ff5fa2',-.5);ell(c,-.2,-.68,.17,.1,'#ff5fa2',.5);ell(c,-.31,-.66,.06,.06,'#ff3d8e');
},
/* 3 Cappuccino Assassino */
c=>{
 line(c,[[.8,.8],[-.6,-.85]],'#cfd8e3',.07,true);line(c,[[.5,.5],[.82,.82]],'#5a3418',.1,true);line(c,[[.4,.64],[.68,.36]],'#c9a227',.07,true);
 arcl(c,-.62,.14,.17,1.9,4.4,'#fbf1e0',.1,true);
 ell(c,0,.14,.58,.52,gr(c,0,.14,.58,'#fbf1e0','#d9c7ae'));
 ell(c,0,-.26,.48,.13,'#5a3418');ell(c,0,-.26,.3,.07,'#c99a6a',0,0);
 poly(c,[[-.56,-.2],[.56,-.2],[.57,.04],[-.57,.04]],'#17101c',0);
 ell(c,.6,-.08,.1,.1,'#17101c',0,0);poly(c,[[.64,-.1],[.96,-.34],[.92,-.08]],'#17101c',0);poly(c,[[.64,-.05],[.98,.1],[.88,.18]],'#17101c',0);
 poly(c,[[-.1,-.16],[.1,-.16],[.1,0],[-.1,0]],'#9aa4b4',.02);
},
/* 4 Boneca Ambalabu */
c=>{
 both(s=>{line(c,[[s*.28,.6],[s*.3,.86]],'#f0c9a0',.1,true);ell(c,s*.33,.92,.18,.08,'#ff8a3d');});
 ell(c,0,.38,.74,.48,'#1c1c24');
 for(let i=0;i<14;i++){const a=i/14*TAU;line(c,[[Math.cos(a)*.64,.38+Math.sin(a)*.4],[Math.cos(a)*.74,.38+Math.sin(a)*.48]],'#3c3c4a',.04);}
 ell(c,0,.34,.44,.26,'#0c0c12',0,0);
 both(s=>{ell(c,s*.3,-.5,.2,.2,'#58c75a');ell(c,s*.3,-.5,.13,.13,'#fff',0,0);});
 ell(c,0,-.12,.58,.46,gr(c,0,-.12,.6,'#8ae87a','#3fae49'));ell(c,0,.0,.4,.25,'#b9f2a8',0,0);
 c.strokeStyle='#1c1c24';c.lineWidth=.22;c.lineCap='butt';c.beginPath();c.ellipse(0,.38,.6,.36,0,.15,Math.PI-.15);c.stroke();
},
/* 5 Brr Brr Patapim */
c=>{
 both(s=>ell(c,s*.32,.86,.28,.13,'#e2b27a'));
 ell(c,0,.12,.8,.78,'#7a4a28');
 for(let i=0;i<22;i++){const a=i/22*TAU;ell(c,Math.cos(a)*.78,.12+Math.sin(a)*.76,.12,.12,i%2?'#6a3c1e':'#8a5a34',0,0);}
 ell(c,0,.12,.76,.74,gr(c,0,.1,.8,'#9a6338','#6a3c1e'),0,.03);ell(c,0,.5,.45,.34,'#b8804a',0,0);
 ell(c,.22,-.76,.22,.09,'#4cb04a',-.6);ell(c,-.12,-.8,.2,.08,'#3fae49',.5);
 ell(c,0,.1,.21,.3,gr(c,0,.1,.3,'#f4c6a0','#d9946a'));ell(c,-.07,.3,.04,.05,'#9a5a3a',0,0);ell(c,.07,.3,.04,.05,'#9a5a3a',0,0);
},
/* 6 Lirilì Larilà */
c=>{
 both(s=>ell(c,s*.22,.95,.15,.06,'#c97a3d'));
 both(s=>ell(c,s*.52,.5,.14,.22,'#4fbf6a',s*.2));
 ell(c,0,.55,.4,.45,gr(c,0,.55,.45,'#7ae08a','#2f9a4a'));
 for(let i=0;i<10;i++){const x=(sr(i)-.5)*.6,y=.3+sr(i+9)*.55;line(c,[[x,y],[x+.03,y-.03]],'#e8ffd9',.025);}
 ell(c,.22,.64,.08,.08,'#ff6fae');ell(c,.22,.64,.03,.03,'#ffe14d',0,0);ell(c,-.24,.8,.07,.07,'#ff6fae');
 both(s=>{ell(c,s*.52,-.27,.28,.34,'#8fb0d6',s*.15);ell(c,s*.52,-.27,.17,.23,'#e1a7c0',s*.15,0);});
 ell(c,0,-.25,.43,.42,gr(c,0,-.25,.45,'#b5ceec','#7c9ec9'));
 line(c,[[0,-.12],[0,.12],[.1,.34]],'#9dbbe0',.2,true);
 both(s=>ell(c,s*.2,.02,.04,.1,'#fff',s*.3));
},
/* 7 Frigo Camelo */
c=>{
 both(s=>ell(c,s*.28,.92,.2,.1,'#7a4a28'));
 const g=c.createLinearGradient(-.5,0,.5,0);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d3e0ec');
 poly(c,[[-.46,-.12],[.46,-.12],[.5,.85],[-.5,.85]],g);
 line(c,[[-.48,.3],[.48,.3]],'#9fb0c0',.03);line(c,[[.34,0],[.34,.2]],'#9aa7b5',.07,true);line(c,[[.34,.4],[.34,.62]],'#9aa7b5',.07,true);
 ell(c,-.25,.56,.06,.06,'#ff5a5a',0,.02);ell(c,-.1,.64,.05,.05,'#ffd23f',0,.02);
 ell(c,0,-.2,.2,.28,'#d9a66b');
 both(s=>ell(c,s*.3,-.75,.08,.15,'#d9a66b',-s*.35));
 ell(c,0,-.45,.4,.34,gr(c,0,-.45,.4,'#f0c791','#d39a5a'));
 ell(c,0,-.32,.25,.17,'#f6dcb0',0,.03);ell(c,-.07,-.35,.022,.03,'#8a5a3a',0,0);ell(c,.07,-.35,.022,.03,'#8a5a3a',0,0);
},
/* 8 Bombardiro Crocodilo */
c=>{
 both(s=>{ell(c,s*.7,.42,.42,.13,gr(c,s*.7,.42,.4,'#b7c3cf','#7d8b99'),s*.18);ell(c,s*.78,.42,.07,.07,'#e03a3a',0,0);ell(c,s*.35,.8,.07,.13,'#2a2a30');});
 ell(c,0,.5,.3,.46,gr(c,0,.5,.45,'#b8c6b0','#7d8f7a'));
 ell(c,0,.64,.62,.07,'rgba(235,242,248,.65)',0,0);ell(c,0,.64,.09,.09,'#444');
 both(s=>{ell(c,s*.28,-.58,.16,.16,'#58b84a');ell(c,s*.28,-.58,.1,.1,'#fff',0,0);});
 ell(c,0,-.22,.5,.4,gr(c,0,-.22,.5,'#86dc6e','#3f9e3a'));ell(c,0,.0,.4,.2,'#a4ec8a',0,0);
 for(let i=-4;i<=4;i++)poly(c,[[i*.08-.04,.11],[i*.08+.04,.11],[i*.08,.2]],'#fff',.012);
 line(c,[[-.38,.11],[.38,.11]],OL,.03);
 ell(c,-.1,-.08,.03,.025,'#2b5a24',0,0);ell(c,.1,-.08,.03,.025,'#2b5a24',0,0);
},
/* 9 Tung Tung Tung Sahur */
c=>{
 line(c,[[.5,.34],[.88,-.52]],'#c28a4a',.17,true);ell(c,.9,-.58,.13,.22,'#c28a4a',.38);
 line(c,[[.36,.1],[.56,.34]],'#a8713a',.1,true);ell(c,.56,.34,.1,.1,'#a8713a');
 line(c,[[-.36,.14],[-.56,.4]],'#a8713a',.1,true);ell(c,-.56,.42,.09,.09,'#a8713a');
 both(s=>{line(c,[[s*.17,.7],[s*.2,.9]],'#8a5430',.12,true);ell(c,s*.24,.96,.15,.06,'#4a2a14');});
 const g=c.createLinearGradient(-.4,0,.4,0);g.addColorStop(0,'#e0b078');g.addColorStop(.5,'#b57f46');g.addColorStop(1,'#7a4a24');
 c.beginPath();c.roundRect(-.4,-.8,.8,1.6,.3);c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=.04;c.stroke();
 ell(c,0,-.78,.34,.09,'#e6b87c',0,.02);
 [-.5,.1,.45].forEach(y=>line(c,[[-.38,y],[.38,y+.03]],'#7a4a24',.025));
 line(c,[[-.22,-.66],[-.2,.7]],'rgba(90,50,20,.35)',.02);line(c,[[.26,-.66],[.28,.7]],'rgba(90,50,20,.35)',.02);
 ell(c,0,.6,.2,.05,'#3a1e0a',0,0);
},
/* 10 Tralalero Tralala */
c=>{
 [-.4,0,.4].forEach(x=>{const lx=x*1.1;line(c,[[x,.4],[lx,.78]],'#6f9fd6',.14,true);
   ell(c,lx-.02,.88,.19,.095,'#fff');ell(c,lx-.13,.88,.08,.075,'#2f6fd0',0,0);line(c,[[lx-.06,.84],[lx+.12,.88]],'#2f6fd0',.03);});
 poly(c,[[.78,-.05],[1.08,-.4],[1.0,.2]],'#2f6fc0');poly(c,[[-.65,.15],[-.98,.38],[-.55,.34]],'#2f6fc0');
 ell(c,0,-.02,.88,.52,gr(c,0,-.02,.9,'#6bb0f0','#2f6fc0'));ell(c,0,.12,.74,.32,'#d6ebfb',0,0);
 poly(c,[[-.18,-.46],[.08,-.95],[.3,-.42]],'#2a64b8');
 [0,1,2].forEach(i=>line(c,[[.5+i*.07,-.12],[.52+i*.07,.06]],'#2a64b8',.03));
}];
const FACE=[
 {e:[[-.16,-.06,.07],[.16,-.06,.07]],m:[0,.17,1]},
 {e:[[-.27,-.34,.07],[.03,-.34,.07]],m:[-.12,-.12,.6]},
 {e:[[-.2,-.14,.07],[.2,-.14,.07]],m:[0,.04,.8]},
 {st:'ninja',e:[[-.22,-.08,.09],[.22,-.08,.09]],m:[0,.3,.7]},
 {e:[[-.3,-.5,.075],[.3,-.5,.075]],m:[0,-.06,1.2]},
 {e:[[-.24,-.28,.065],[.24,-.28,.065]],m:[0,.5,.9]},
 {e:[[-.18,-.35,.06],[.18,-.35,.06]],m:null},
 {e:[[-.17,-.52,.065],[.17,-.52,.065]],m:[0,-.18,.7]},
 {e:[[-.28,-.58,.075],[.28,-.58,.075]],m:null},
 {st:'big',e:[[-.2,-.3,.17],[.2,-.3,.17]],m:[0,.14,1.5]},
 {e:[[-.3,-.16,.08],[.3,-.16,.08]],m:[0,.18,1.2]}];

function drawFace(c,lv,r,o){
  const f=FACE[lv],sur=o.sur||0,k=1+sur*.4;c.save();c.scale(r,r);c.lineCap='round';
  for(const [x,y,s] of f.e){
    if(o.blink){c.strokeStyle=OL;c.lineWidth=.035;c.beginPath();c.moveTo(x-s,y);c.quadraticCurveTo(x,y+s*.9,x+s,y);c.stroke();continue;}
    if(f.st==='big'){
      ell(c,x,y,s*k,s*k,'#fff',0,.025);c.strokeStyle='#e03a3a';c.lineWidth=.012;
      for(let i=0;i<6;i++){const a=i*1.05+.3;c.beginPath();c.moveTo(x+Math.cos(a)*s*.95,y+Math.sin(a)*s*.95);c.lineTo(x+Math.cos(a)*s*.55,y+Math.sin(a)*s*.55);c.stroke();}
      ell(c,x,y,s*.42,s*.42,'#111',0,0);ell(c,x-s*.12,y-s*.14,s*.12,s*.12,'#fff',0,0);
    }else if(f.st==='ninja'){
      ell(c,x,y,s*1.1*k,s*.75*k,'#fff',0,.02);ell(c,x,y,s*.5*k,s*.6*k,'#111',0,0);ell(c,x-s*.15,y-s*.2,s*.15,s*.15,'#fff',0,0);
      const sg=x<0?1:-1;line(c,[[x-sg*s*1.3,y-s*1.5],[x+sg*s*1.3,y-s*.9]],'#17101c',.04);
    }else{
      ell(c,x,y,s*.85*k,s*1.2*k,'#241014',0,0);ell(c,x-s*.25,y-s*.4,s*.33,s*.33,'#fff',0,0);ell(c,x+s*.25,y+s*.3,s*.15,s*.15,'#fff',0,0);
      ell(c,x*1.35,y+.15,.075,.045,'rgba(255,90,120,.4)',0,0);
    }
  }
  if(f.m){const [mx,my,ms]=f.m;
    if(f.st==='big'){ell(c,mx,my,.2,.09*(1+sur*.9),'#4a0f14',0,.03);poly(c,[[mx-.14,my-.08],[mx+.14,my-.08],[mx+.1,my-.02],[mx-.1,my-.02]],'#fff',0);}
    else if(sur>.05){ell(c,mx,my+.03*ms,.07*ms*(.8+sur*.4),.09*ms*(.8+sur*.7),'#7a1620',0,.02);}
    else{c.strokeStyle=OL;c.lineWidth=.035;c.beginPath();c.arc(mx,my,.12*ms,.15*Math.PI,.85*Math.PI);c.stroke();}
  }
  c.restore();
}
/* ---------- Sprite cache ---------- */
const E=1.5;let spr=[],sil=[],PX=1,dpr=1,SPX=2,T=performance.now();
function buildSprites(){
  SPX=Math.max(PX,2);
  spr=ART.map((art,lv)=>{
    const r=CHARS[lv].r,sz=Math.ceil(2*E*r*SPX),cv=document.createElement('canvas');cv.width=cv.height=sz;
    const c=cv.getContext('2d');c.translate(sz/2,sz/2);c.scale(SPX*r,SPX*r);
    const b=CHARS[lv].bg,g=c.createRadialGradient(-.35,-.4,.05,0,0,1.1);g.addColorStop(0,b[0]);g.addColorStop(1,b[1]);
    c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();
    art(c);
    c.save();c.beginPath();c.arc(0,0,1,0,TAU);c.clip();
    const s=c.createRadialGradient(0,0,.62,0,0,1);s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(0,0,0,.3)');c.fillStyle=s;c.fillRect(-1,-1,2,2);
    c.fillStyle='rgba(255,255,255,.32)';c.beginPath();c.ellipse(-.45,-.62,.3,.12,-.7,0,TAU);c.fill();c.restore();
    c.strokeStyle=OL;c.lineWidth=.09;c.beginPath();c.arc(0,0,1,0,TAU);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=.04;c.beginPath();c.arc(0,0,.96,0,TAU);c.stroke();
    return cv;});
  sil=spr.map(s=>{const cv=document.createElement('canvas');cv.width=s.width;cv.height=s.height;const c=cv.getContext('2d');
    c.drawImage(s,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#120a1c';c.fillRect(0,0,cv.width,cv.height);return cv;});
}
function drawFruit(c,lv,r,o){
  o=o||{};if(!spr[lv])return;
  if(lv===10&&!o.nf){c.save();c.rotate(T*.0007);const p=.85+.15*Math.sin(T*.005);
    for(let i=0;i<10;i++){c.rotate(TAU/10);c.fillStyle=`rgba(255,215,60,${.38*p})`;c.beginPath();c.moveTo(0,0);c.lineTo(-.13*r,-1.5*r);c.lineTo(.13*r,-1.5*r);c.fill();}
    c.restore();const g=c.createRadialGradient(0,0,r*.8,0,0,r*1.35);g.addColorStop(0,`rgba(255,220,80,${.6*p})`);g.addColorStop(1,'rgba(255,220,80,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r*1.35,0,TAU);c.fill();}
  c.drawImage(o.lock?sil[lv]:spr[lv],-E*r,-E*r,2*E*r,2*E*r);
  if(o.lock){c.save();c.fillStyle='#fff';c.font=`900 ${r*1.1}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,r*.05);c.restore();return;}
  if(!o.nf)drawFace(c,lv,r,o);
}

/* ---------- Elemen & state ---------- */
const cv=$('game'),cx=cv.getContext('2d'),nc=$('nextc'),nx=nc.getContext('2d'),evo=$('evo'),ex=evo.getContext('2d'),stage=$('stage');
let gt=0,last=T,acc=0;
let score=0,best=0,paused=false,over=false,started=false,dexPrev=false;
let unl=[true,true,false,false,false,false,false,false,false,false,false];
try{best=+localStorage.getItem('brm_best')||0;const u=JSON.parse(localStorage.getItem('brm_unl')||'null');if(Array.isArray(u))u.forEach((v,i)=>{if(v)unl[i]=true});}catch(e){}
const flash=[];
let fruits=[],mergeQ=[],parts=[],rings=[],texts=[],shake=0,dangerT=0,lastCd=-1;
let cur=0,nxt=0,px=W/2,lastDrop=-9999,pDown=false,combo=0,lastMerge=-9999,lastShockT=0;
const ready={shake:0,clear:0};
const engine=Engine.create();engine.gravity.y=1.25;engine.positionIterations=8;
const wopt={isStatic:true,friction:.25,restitution:.1};
World.add(engine.world,[Bodies.rectangle(WL-30,300,60,1800,wopt),Bodies.rectangle(WR+30,300,60,1800,wopt),Bodies.rectangle(W/2,FLOOR+30,W+200,60,wopt)]);
const pick=()=>[0,0,0,1,1][Math.random()*5|0];
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function makeFruit(lv,x,y){
  const b=Bodies.circle(x,y,CHARS[lv].r,{restitution:.3,friction:.3,frictionAir:.008,density:.0012});
  b.lv=lv;b.fr=true;b.born=T;b.dropAt=T;b.blinkAt=T+rnd(800,4000);b.surp=0;b.dead=false;
  World.add(engine.world,b);fruits.push(b);return b;
}
function setScore(n){
  score=n;const el=$('score');el.textContent=score;el.classList.add('pop');setTimeout(()=>el.classList.remove('pop'),140);
  if(score>best){best=score;try{localStorage.setItem('brm_best',best)}catch(e){}$('best').textContent=best;}
}
function addText(x,y,t,col,size){texts.push({x,y,t,col,size,age:0,max:1.1});}
function burst(x,y,lv,n,big,col){
  const cl=col||CHARS[lv].j;
  for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(80,big?420:260);
    parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,age:0,max:rnd(.5,1),col:Math.random()<.25?'#fff':cl,s:rnd(2.5,6)*(big?1.4:1)});}
  rings.push({x,y,r0:CHARS[lv].r*.8,r1:CHARS[lv].r*2.6+10,age:0,max:.5,col:cl});
}
function saveUnl(){try{localStorage.setItem('brm_unl',JSON.stringify(unl))}catch(e){}}
function unlock(lv,x,y){
  if(unl[lv])return;unl[lv]=true;saveUnl();flash[lv]=T;
  const t=$('toast');t.textContent='✨ UNLOCKED: '+CHARS[lv].n+'! ✨';t.classList.remove('show');void t.offsetWidth;t.classList.add('show');
  for(let i=0;i<40;i++){const a=rnd(0,TAU),v=rnd(100,500);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,age:0,max:rnd(.8,1.4),col:['#fff','#ffe14d','#fff3a0'][i%3],s:rnd(3,7)});}
  rings.push({x,y,r0:10,r1:CHARS[lv].r*4,age:0,max:.8,col:'#ffe14d'});
  AudioFX.unlock();
}

/* ---------- Gameplay ---------- */
function drop(){
  if(over||paused||T-lastDrop<COOLDOWN)return;
  const r=CHARS[cur].r,x=Math.max(WL+r+1,Math.min(WR-r-1,px));
  const b=makeFruit(cur,x,SPAWN);Body.setVelocity(b,{x:0,y:2});
  AudioFX.drop();lastDrop=T;cur=nxt;nxt=pick();$('hint').classList.add('gone');
}
function processMerges(){
  while(mergeQ.length){
    const [a,b]=mergeQ.shift(),lv=a.lv,x=(a.position.x+b.position.x)/2,y=(a.position.y+b.position.y)/2;
    World.remove(engine.world,a);World.remove(engine.world,b);
    combo=(T-lastMerge<1600)?combo+1:1;lastMerge=T;
    if(lv>=10){
      setScore(score+2000);burst(x,y,10,70,true);burst(x,y,9,40,true,'#ffe14d');shake=16;buzz([60,40,60,40,120]);
      addText(x,y-20,'+2000','#ffe14d',34);addText(x,y+24,'LEGENDARY!','#ff6a9a',28);AudioFX.merge(10);continue;
    }
    const nl=lv+1,nb=makeFruit(nl,x,y);
    Body.setVelocity(nb,{x:(a.velocity.x+b.velocity.x)/2,y:(a.velocity.y+b.velocity.y)/2});
    let g=GAIN[nl];if(combo>=2)g+=combo*20;setScore(score+g);
    burst(x,y,lv,14+lv*4,lv>=6);AudioFX.merge(nl);
    if(nl>=6)buzz(nl>=10?[60,40,60,40,120]:40);
    addText(x,y-CHARS[nl].r*.5,'+'+g,'#ffe14d',20+lv*1.4);
    addText(x,y+CHARS[nl].r*.55,CHARS[nl].n+'!','#fff',15);
    if(combo>=2)addText(x,y-CHARS[nl].r-18,'COMBO x'+combo+'!','#ff6a9a',22+Math.min(combo,6)*2);
    if(nl>=5)shake=Math.max(shake,3+nl*.9);
    unlock(nl,x,y);
  }
}
Events.on(engine,'collisionStart',e=>{
  for(const p of e.pairs){
    const a=p.bodyA,b=p.bodyB;
    if(a.fr&&b.fr){
      if(Math.hypot(a.velocity.x-b.velocity.x,a.velocity.y-b.velocity.y)>5)a.surp=b.surp=T+650;
      if(a.lv===b.lv&&!a.dead&&!b.dead){a.dead=b.dead=true;mergeQ.push([a,b]);}
    }else if(a.fr||b.fr){
      const f=a.fr?a:b,v=Math.hypot(f.velocity.x,f.velocity.y);
      if(v>6){f.surp=T+650;if(T-lastShockT>80){AudioFX.thud();lastShockT=T;}}
    }
  }
});
function doShake(){
  if(over||paused||gt<ready.shake)return;ready.shake=gt+PW_CD;AudioFX.shake();shake=Math.max(shake,8);buzz(30);
  for(const b of fruits){Body.setVelocity(b,{x:rnd(-6,6),y:-rnd(4,9)});Body.setAngularVelocity(b,rnd(-.2,.2));b.surp=T+900;}
}
function doClear(){
  if(over||paused||gt<ready.clear)return;ready.clear=gt+PW_CD;let n=0;
  for(const b of fruits){if(b.lv<=1&&!b.dead){b.dead=true;n++;World.remove(engine.world,b);burst(b.position.x,b.position.y,b.lv,26,true);}}
  if(n){AudioFX.pop(1);AudioFX.pop(3);setScore(score+n*5);shake=Math.max(shake,6);addText(W/2,300,'BOOM! +'+n*5,'#ffe14d',30);}
}
function updatePW(){
  for(const [id,k] of[['pShake','shake'],['pClear','clear']]){
    const el=$(id),rem=ready[k]-gt,cd=el.querySelector('.cd');
    if(rem>0){el.classList.add('off');cd.style.height=(rem/PW_CD*100)+'%';cd.dataset.t=Math.ceil(rem/1000);}
    else{el.classList.remove('off');cd.style.height='0';cd.dataset.t='';}
  }
}

/* ---------- Modal, Dex, state ---------- */
function showModal(title,body,btn,cb){
  $('mTitle').textContent=title;$('mBody').innerHTML=body;$('mBtn').textContent=btn;
  $('modal').classList.remove('hidden');$('mBtn').onclick=()=>{$('modal').classList.add('hidden');cb();};
}
function setPaused(p){
  if(over)return;paused=p;
  if(p)showModal('Jeda','<div class="sc">Skor<b>'+score+'</b></div>','▶ Lanjut',()=>{paused=false;last=performance.now();});
  else $('modal').classList.add('hidden');
}
function openDex(){
  if(!$('modal').classList.contains('hidden'))return;
  dexPrev=paused;paused=true;const g=$('dexgrid');g.innerHTML='';
  let n=0;
  CHARS.forEach((ch,lv)=>{
    const ok=unl[lv];if(ok)n++;
    const d=document.createElement('div');d.className='dcard'+(ok?'':' lock');
    const cvs=document.createElement('canvas');cvs.width=cvs.height=Math.round(64*dpr);
    const c=cvs.getContext('2d');c.scale(dpr,dpr);c.translate(32,32);drawFruit(c,lv,27,{lock:!ok,blink:false,sur:0});
    const nm=document.createElement('b');nm.textContent=ok?`#${lv+1} ${ch.n}`:`#${lv+1} ???`;
    d.append(cvs,nm);if(ok)d.onclick=()=>{AudioFX.say(lv);d.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:300});};
    g.appendChild(d);
  });
  $('dexsub').textContent=`Terbuka ${n}/11 — ketuk kartu untuk mendengar suaranya 🔊`;
  $('dexm').classList.remove('hidden');
}
function closeDex(){$('dexm').classList.add('hidden');if(!dexPrev){paused=false;last=performance.now();}try{speechSynthesis.cancel()}catch(e){}}
function gameOver(){
  over=true;AudioFX.over();shake=14;buzz([80,50,80]);
  const rec=score>0&&score>=best&&score>(+localStorage.getItem('brm_prev')||0);
  for(let i=0;i<8;i++)burst(rnd(60,360),rnd(150,500),Math.random()*11|0,18,true);
  setTimeout(()=>showModal('Game Over!','<div class="sc">Skor Akhir<b>'+score+'</b></div><div class="sc">Skor Terbaik<b>'+best+'</b></div>'+
    (rec?'<span class="badge">🏆 Rekor Baru!</span>':'')+'<div class="parade">🦈🐘🐊🪵🐸</div>','🔥 Main Lagi',restart),700);
}
function restart(){
  try{localStorage.setItem('brm_prev',best)}catch(e){}
  for(const b of fruits)World.remove(engine.world,b);
  fruits=[];mergeQ=[];parts=[];rings=[];texts=[];score=0;$('score').textContent=0;dangerT=0;over=false;paused=false;
  ready.shake=ready.clear=0;gt=0;combo=0;cur=pick();nxt=pick();lastDrop=T;last=performance.now();
}

/* ---------- Latar & toples ---------- */
let hills=null;
const clouds=[{x:40,y:50,s:1,v:5},{x:230,y:95,s:.75,v:3.5},{x:380,y:30,s:1.15,v:6.5},{x:120,y:175,s:.6,v:2.5},{x:330,y:210,s:.8,v:4}];
function buildHills(){
  hills=document.createElement('canvas');hills.width=cv.width;hills.height=cv.height;
  const c=hills.getContext('2d');c.scale(PX,PX);
  const layer=(base,amp,fq,ph,c1,c2)=>{
    c.beginPath();c.moveTo(0,H);
    for(let x=0;x<=W;x+=5)c.lineTo(x,base+Math.sin(x*fq+ph)*amp+Math.sin(x*fq*2.3+ph*1.7)*amp*.4);
    c.lineTo(W,H);c.closePath();const g=c.createLinearGradient(0,base-amp,0,H);g.addColorStop(0,c1);g.addColorStop(1,c2);c.fillStyle=g;c.fill();};
  layer(420,34,.011,1,'#9a7be0','#6a4fc0');layer(470,28,.017,3,'#8460d8','#5a3eb0');
  for(let i=0;i<8;i++){const x=i*58+22,y=470+Math.sin(x*.017+3)*28+Math.sin(x*.039+5.1)*11+4;
    c.fillStyle='#4a2a7a';c.fillRect(x-3,y-12,6,16);c.fillStyle='#6fd0a0';c.beginPath();c.arc(x,y-24,19,0,TAU);c.fill();
    c.fillStyle='#8be8b8';c.beginPath();c.arc(x-5,y-29,10,0,TAU);c.fill();
    for(let j=0;j<4;j++){c.fillStyle=['#ff5a64','#ffa726','#ffe14d','#ff7aa0'][(i+j)%4];c.beginPath();c.arc(x+(sr(i*9+j)-.5)*28,y-24+(sr(i*9+j+3)-.5)*26,3,0,TAU);c.fill();}}
  layer(530,20,.02,0,'#6a48c8','#3f2a94');
  c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<30;i++){c.beginPath();c.arc(sr(i)*W,545+sr(i+50)*70,2,0,TAU);c.fill();}
}
function bg(t){
  const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5a8cff');g.addColorStop(.5,'#c9a8ff');g.addColorStop(1,'#ffd1e8');
  cx.fillStyle=g;cx.fillRect(0,0,W,H);
  const sx=350,sy=62;cx.save();cx.translate(sx,sy);cx.rotate(t*.00006);
  for(let i=0;i<12;i++){cx.rotate(TAU/12);const bm=cx.createLinearGradient(0,0,0,-700);bm.addColorStop(0,'rgba(255,248,190,.34)');bm.addColorStop(1,'rgba(255,248,190,0)');
    cx.fillStyle=bm;cx.beginPath();cx.moveTo(0,0);cx.lineTo(-34,-700);cx.lineTo(34,-700);cx.closePath();cx.fill();}
  cx.restore();
  const sg=cx.createRadialGradient(sx,sy,4,sx,sy,60);sg.addColorStop(0,'#fffbe0');sg.addColorStop(.35,'#ffe66b');sg.addColorStop(1,'rgba(255,230,100,0)');
  cx.fillStyle=sg;cx.beginPath();cx.arc(sx,sy,60,0,TAU);cx.fill();
  for(const k of clouds){const x=((k.x+t*.001*k.v)%(W+160))-80;cx.save();cx.translate(x,k.y);cx.scale(k.s,k.s);
    cx.fillStyle='rgba(255,255,255,.93)';cx.shadowColor='rgba(120,100,200,.35)';cx.shadowBlur=10;cx.shadowOffsetY=4;
    cx.beginPath();cx.arc(0,0,20,0,TAU);cx.arc(22,-9,25,0,TAU);cx.arc(48,0,19,0,TAU);cx.arc(24,6,20,0,TAU);cx.fill();cx.restore();}
  if(hills)cx.drawImage(hills,0,0,W,H);
}
function wood(x,y,w,h,rad){
  const g=cx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#ffe69a');g.addColorStop(.35,'#e7a93c');g.addColorStop(.7,'#c0801f');g.addColorStop(1,'#8f5612');
  cx.fillStyle=g;cx.beginPath();cx.roundRect(x,y,w,h,rad);cx.fill();
  cx.save();cx.clip();cx.strokeStyle='rgba(120,60,0,.18)';cx.lineWidth=1;
  for(let i=0;i<14;i++){const o=sr(x+y+i)*Math.max(w,h);cx.beginPath();
    if(w>h){cx.moveTo(x+o,y);cx.lineTo(x+o+8,y+h);}else{cx.moveTo(x,y+o);cx.lineTo(x+w,y+o+6);}cx.stroke();}
  cx.restore();
  cx.strokeStyle='rgba(255,250,200,.7)';cx.lineWidth=1.5;cx.beginPath();cx.roundRect(x+1,y+1,w-2,h-2,rad);cx.stroke();
  cx.strokeStyle='#6b3a0c';cx.lineWidth=2;cx.beginPath();cx.roundRect(x,y,w,h,rad);cx.stroke();
}
function jarBack(){
  const g=cx.createLinearGradient(0,RIM,0,FLOOR);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(190,235,255,.34)');
  cx.fillStyle=g;cx.fillRect(WL,RIM,WR-WL,FLOOR-RIM);
  cx.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<6;i++)cx.fillRect(WL+10+i*62,RIM,2,FLOOR-RIM);
}
function jarFront(t){
  cx.save();cx.beginPath();cx.rect(WL,RIM,WR-WL,FLOOR-RIM);cx.clip();
  const s=(t*.02)%900-300;
  cx.fillStyle='rgba(255,255,255,.2)';cx.beginPath();cx.moveTo(WL+22,RIM);cx.lineTo(WL+70,RIM);cx.lineTo(WL+20,FLOOR);cx.lineTo(WL-28,FLOOR);cx.fill();
  cx.fillStyle='rgba(255,255,255,.1)';cx.beginPath();cx.moveTo(WL+84,RIM);cx.lineTo(WL+104,RIM);cx.lineTo(WL+54,FLOOR);cx.lineTo(WL+34,FLOOR);cx.fill();
  const sh=cx.createLinearGradient(s,0,s+80,0);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.5,'rgba(255,255,255,.12)');sh.addColorStop(1,'rgba(255,255,255,0)');
  cx.fillStyle=sh;cx.fillRect(WL,RIM,WR-WL,FLOOR-RIM);cx.restore();
  wood(2,RIM-14,22,FLOOR-RIM+44,8);wood(WR,RIM-14,22,FLOOR-RIM+44,8);wood(2,FLOOR,416,30,10);wood(-2,RIM-22,32,14,6);wood(WR-6,RIM-22,32,14,6);
  cx.fillStyle='#fff3b0';for(const [x,y] of[[13,FLOOR+15],[407,FLOOR+15],[13,RIM+10],[407,RIM+10]]){cx.beginPath();cx.arc(x,y,3,0,TAU);cx.fill();cx.strokeStyle='#6b3a0c';cx.lineWidth=1;cx.stroke();}
}
function dangerLine(t){
  const act=dangerT>0,p=.5+.5*Math.sin(t*(act?.025:.004));
  cx.save();cx.setLineDash([12,8]);cx.lineDashOffset=-t*.02;cx.lineCap='round';
  cx.strokeStyle=`rgba(255,40,50,${act?.55+.45*p:.3+.25*p})`;cx.lineWidth=act?4:2.5;
  if(act){cx.shadowColor='#ff2030';cx.shadowBlur=14;}
  cx.beginPath();cx.moveTo(WL+2,DANGER);cx.lineTo(WR-2,DANGER);cx.stroke();cx.restore();
  if(act){
    const n=Math.max(1,Math.ceil(3-dangerT));if(n!==lastCd){lastCd=n;AudioFX.tick();}
    cx.save();cx.textAlign='center';cx.textBaseline='middle';cx.font=`900 20px ${FONT}`;cx.lineWidth=6;cx.lineJoin='round';cx.strokeStyle='#5a0a12';cx.fillStyle='#fff';
    cx.strokeText('⚠ BAHAYA! ⚠',W/2,RIM+14);cx.fillText('⚠ BAHAYA! ⚠',W/2,RIM+14);
    const f=1+.25*(1-(dangerT%1));cx.font=`900 ${130*f}px ${FONT}`;cx.lineWidth=14;cx.globalAlpha=.9;
    cx.strokeStyle='#7a1010';cx.fillStyle='#ff5a5a';cx.strokeText(n,W/2,330);cx.fillText(n,W/2,330);cx.restore();
  }else lastCd=-1;
}

/* ---------- Render ---------- */
function render(t){
  cx.setTransform(PX,0,0,PX,0,0);cx.save();
  if(shake>.2)cx.translate(rnd(-shake,shake),rnd(-shake,shake));
  bg(t);jarBack();
  if(!over){
    const r=CHARS[cur].r,x=Math.max(WL+r+1,Math.min(WR-r-1,px)),p=Math.min(1,(T-lastDrop)/COOLDOWN);
    cx.save();cx.setLineDash([7,8]);cx.lineDashOffset=-t*.03;cx.strokeStyle=`rgba(255,255,255,${.75*p})`;cx.lineWidth=2.5;cx.lineCap='round';
    cx.beginPath();cx.moveTo(x,SPAWN+r*p);cx.lineTo(x,FLOOR);cx.stroke();cx.restore();
    cx.save();cx.translate(x,SPAWN);const e=1-Math.pow(1-p,3);cx.scale(e,e);cx.globalAlpha=.55+.3*p;drawFruit(cx,cur,r,{blink:false,sur:0});cx.restore();
  }
  for(const b of fruits){
    if(b.dead)continue;
    if(T>b.blinkAt+140)b.blinkAt=T+rnd(1800,5000);
    const o={blink:T>b.blinkAt&&T<b.blinkAt+140,sur:Math.max(0,(b.surp-T)/650)};
    const a=(T-b.born)/1000,sc=a<1?1-.38*Math.exp(-5*a)*Math.cos(a*17):1;
    cx.save();cx.translate(b.position.x,b.position.y);cx.rotate(b.angle*.25);cx.scale(sc,sc);drawFruit(cx,b.lv,CHARS[b.lv].r,o);cx.restore();
  }
  for(const r of rings){const p=r.age/r.max,rr=r.r0+(r.r1-r.r0)*(1-Math.pow(1-p,3));
    cx.strokeStyle=r.col;cx.globalAlpha=(1-p)*.9;cx.lineWidth=7*(1-p)+1;cx.beginPath();cx.arc(r.x,r.y,rr,0,TAU);cx.stroke();
    cx.strokeStyle='#fff';cx.lineWidth=2*(1-p);cx.beginPath();cx.arc(r.x,r.y,rr*.9,0,TAU);cx.stroke();cx.globalAlpha=1;}
  for(const p of parts){const k=1-p.age/p.max;cx.globalAlpha=Math.max(0,k);cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.s*(.4+.6*k),0,TAU);cx.fill();}
  cx.globalAlpha=1;dangerLine(t);jarFront(t);
  cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
  for(const f of texts){const p=f.age/f.max;
    cx.save();cx.translate(Math.max(60,Math.min(W-60,f.x)),f.y-p*46);const s=p<.18?.5+p/.18*.7:1.2-(p-.18)*.25;cx.scale(s,s);cx.globalAlpha=p>.7?(1-p)/.3:1;
    cx.font=`900 ${f.size}px ${FONT}`;cx.lineWidth=f.size*.3;cx.strokeStyle='#3a1250';cx.strokeText(f.t,0,0);cx.fillStyle=f.col;cx.fillText(f.t,0,0);cx.restore();}
  cx.restore();
  nx.setTransform(nc.width/50,0,0,nc.height/42,0,0);nx.clearRect(0,0,50,42);
  const sc=Math.min(1,17/CHARS[nxt].r);nx.save();nx.translate(25,21);nx.scale(sc,sc);drawFruit(nx,nxt,CHARS[nxt].r,{blink:(t%3200)<130,sur:0});nx.restore();
  drawEvo(t);
}
function drawEvo(t){
  const w=evo.clientWidth,h=evo.clientHeight;if(!w)return;
  if(evo.width!==Math.round(w*dpr)){evo.width=Math.round(w*dpr);evo.height=Math.round(h*dpr);}
  ex.setTransform(dpr,0,0,dpr,0,0);ex.clearRect(0,0,w,h);const cell=w/11;
  for(let i=0;i<11;i++){
    const rr=Math.min(h*.44,cell*(.2+.24*i/10)),X=cell*(i+.5);
    const fl=flash[i]&&t-flash[i]<2500?(1-(t-flash[i])/2500):0;
    if(fl>0){const g=ex.createRadialGradient(X,h/2,0,X,h/2,cell*.8);g.addColorStop(0,`rgba(255,235,120,${.8*fl})`);g.addColorStop(1,'rgba(255,235,120,0)');ex.fillStyle=g;ex.fillRect(X-cell,0,cell*2,h);}
    ex.save();ex.translate(X,h/2);if(fl>0){const s=1+.25*fl*Math.abs(Math.sin(t*.012));ex.scale(s,s);}
    drawFruit(ex,i,rr,{nf:true,lock:!unl[i]});ex.restore();
    if(fl>0)for(let k=0;k<4;k++){const a=t*.006+k*1.57,sx=X+Math.cos(a)*cell*.45,sy=h/2+Math.sin(a)*h*.4;ex.fillStyle=`rgba(255,255,255,${fl})`;ex.beginPath();ex.arc(sx,sy,2,0,TAU);ex.fill();}
    if(i<10){ex.fillStyle='rgba(255,217,107,.8)';ex.font=`900 ${Math.max(9,cell*.3)}px ${FONT}`;ex.textAlign='center';ex.textBaseline='middle';ex.fillText('›',cell*(i+1),h/2);}
  }
}

/* ---------- Loop ---------- */
const STEP=1000/120;
function frame(now){
  requestAnimationFrame(frame);
  T=now;const dt=Math.min(50,now-last);last=now;
  if(!paused){
    gt+=dt;
    if(!over){
      acc+=dt;let n=0;while(acc>=STEP&&n<6){Engine.update(engine,STEP);acc-=STEP;n++;}if(n>=6)acc=0;
      processMerges();fruits=fruits.filter(b=>!b.dead);
      // Anti false game over: hanya karakter yang SUDAH DIAM menumpuk di atas garis
      let danger=false;
      for(const b of fruits)if(T-b.dropAt>1500&&Math.hypot(b.velocity.x,b.velocity.y)<1&&b.position.y-b.circleRadius<DANGER){danger=true;break;}
      dangerT=danger?dangerT+dt/1000:Math.max(0,dangerT-dt/1000*1.5);
      if(dangerT>=3)gameOver();
    }
    for(const p of parts){p.age+=dt/1000;p.x+=p.vx*dt/1000;p.y+=p.vy*dt/1000;p.vy+=700*dt/1000;p.vx*=.99;}
    parts=parts.filter(p=>p.age<p.max);
    for(const r of rings)r.age+=dt/1000;rings=rings.filter(r=>r.age<r.max);
    for(const f of texts)f.age+=dt/1000;texts=texts.filter(f=>f.age<f.max);
    shake*=.9;updatePW();
  }
  render(now);
}

/* ---------- Input & setup ---------- */
function setPx(e){const rc=cv.getBoundingClientRect();px=(e.clientX-rc.left)/rc.width*W;}
cv.addEventListener('pointermove',setPx);
cv.addEventListener('pointerdown',e=>{setPx(e);pDown=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointerup',e=>{setPx(e);if(pDown)drop();pDown=false;});
cv.addEventListener('pointercancel',()=>{pDown=false;});
document.addEventListener('pointerdown',()=>{if(!started){started=true;AudioFX.start();}},{passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());
['gesturestart','gesturechange'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));
document.addEventListener('keydown',e=>{
  if(e.code==='ArrowLeft')px-=14;else if(e.code==='ArrowRight')px+=14;else if(e.code==='Space'){e.preventDefault();drop();}else if(e.code==='KeyP')setPaused(!paused);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){AudioFX.suspend();if(!paused&&!over)setPaused(true);}else AudioFX.resume();});
$('pShake').onclick=doShake;$('pClear').onclick=doClear;$('pause').onclick=()=>setPaused(!paused);
$('dex').onclick=openDex;$('dexClose').onclick=closeDex;
const mb=$('mute'),syncMute=()=>{mb.textContent=AudioFX.isMuted()?'🔇':'🔊';};
mb.onclick=()=>{AudioFX.toggleMute();syncMute();if(!AudioFX.isMuted()){started=true;AudioFX.start();}};syncMute();
function resize(){
  const cw=stage.clientWidth,ch=stage.clientHeight,sc=Math.min(cw/W,ch/H),w=Math.floor(W*sc),h=Math.floor(H*sc);
  dpr=Math.min(window.devicePixelRatio||1,3);
  cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);PX=cv.width/W;
  nc.width=Math.round(50*dpr);nc.height=Math.round(42*dpr);
  buildSprites();buildHills();
}
if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
window.addEventListener('resize',resize);
$('best').textContent=best;cur=pick();nxt=pick();
resize();requestAnimationFrame(t=>{last=t;frame(t);});
})();
