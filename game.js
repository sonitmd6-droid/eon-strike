'use strict';
/* NEON STRIKE: LAST STAND - isometric cyberpunk survival shooter. Original art, drawn in code. */
const $=i=>document.getElementById(i),cv=$('c');let cx=cv.getContext('2d');
const S=1600,KX=.7,KY=.35;
let W,H,Z,dpr;
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;Z=Math.max(.7,Math.min(1.5,Math.min(W,H)/520))}
addEventListener('resize',resize);resize();
const iso=(x,y,z=0)=>[(x-y)*KX,(x+y)*KY-z];

/* ---------- save data ---------- */
let sv={coins:0,hi:0,own:[1,0,0],cur:0,wown:[1,0,0,0],wl:[0,0,0,0],eq:0,last:'',streak:0,snd:1,shk:1,aa:1};
try{Object.assign(sv,JSON.parse(localStorage.getItem('nsls')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('nsls',JSON.stringify(sv))}catch(e){}};

/* ---------- sound (synth, no assets) ---------- */
let AC;
function snd(f,d=.1,t='square',v=.05,sl=0){if(!sv.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(e){}}

/* ---------- glow sprites ---------- */
const glows={};
function glow(c){return glows[c]||(glows[c]=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c);r.addColorStop(.4,c+'66');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return k})())}
function gl(x,y,s,c,a=1){cx.globalAlpha=a;cx.drawImage(glow(c),x-s,y-s,s*2,s*2);cx.globalAlpha=1}

/* ---------- data ---------- */
const WP=[
{n:'PISTOL',d:24,r:.27,m:12,rl:1,sp:.03,p:1,v:760,pr:0,c:'#38e8ff'},
{n:'SMG',d:12,r:.075,m:32,rl:1.3,sp:.1,p:1,v:780,pr:700,c:'#ffa63a'},
{n:'ASSAULT RIFLE',d:22,r:.115,m:30,rl:1.5,sp:.05,p:1,v:860,pr:1500,c:'#d46bff'},
{n:'SHOTGUN',d:15,r:.65,m:6,rl:1.8,sp:.2,p:6,v:700,pr:2500,c:'#ff5577'}];
const CH=[
{n:'KAI',hair:'#e6e6ff',col:'#1b1b33',acc:'#ff3355',hp:100,sp:1,pr:0,perk:'Balanced'},
{n:'RYU',hair:'#10142a',col:'#1f4fa8',acc:'#38e8ff',hp:90,sp:1.14,pr:800,perk:'+14% speed'},
{n:'MIKA',hair:'#2a0f22',col:'#8a1040',acc:'#ff6bd0',hp:130,sp:1,pr:1500,perk:'+30% health'}];
const EN={
grunt:{hp:40,sp:85,r:13,col:'#6a35e8',hair:'#222222',acc:'#ff4466',dmg:10,pts:100,cn:3,sc:1},
gunner:{hp:34,sp:70,r:13,col:'#e8782a',hair:'#441111',acc:'#ffd24a',dmg:9,rng:250,fr:1.4,pts:150,cn:5,sc:1},
tank:{hp:150,sp:52,r:18,col:'#2a6fe0',hair:'#112233',acc:'#38e8ff',dmg:20,pts:300,cn:10,sc:1.4},
boss:{hp:1000,sp:58,r:34,col:'#a01830',hair:'#330000',acc:'#ff2244',dmg:28,fr:2.2,pts:2500,cn:120,sc:2.6}};

/* ---------- map ---------- */
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const obs=[],lamps=[],blocks=[];
const NEON=['#00e5ff','#b04bff','#ff3df2','#ff9a2e','#3d7bff'],LABELS=['ARCADE','RAMEN','HOTEL','NEON BAR','24H','CYBER','TECH','PIZZA'];
function box(x,y,w,h,hz,o){const b=Object.assign({k:'b',x,y,w,h,hz,cx:x+w/2,cy:y+h/2,top:'#2b2a52',neon:'#00e5ff',seed:rnd()*99|0},o);obs.push(b);return b}
function face(q,f){cx.beginPath();cx.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)cx.lineTo(q[i][0],q[i][1]);cx.closePath();cx.fillStyle=f;cx.fill()}
function wins(a,b,hz,o,f,col){const n=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/24),m=Math.floor(hz/22);cx.fillStyle=col;cx.beginPath();
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){if(((i*7+j*13+o.seed*3+f)*2654435761>>>0)%10>4)continue;
  const u0=(i+.2)/n,u1=(i+.8)/n,v0=(j+.25)*hz/m,v1=(j+.7)*hz/m,X=u=>a[0]+(b[0]-a[0])*u,Y=u=>a[1]+(b[1]-a[1])*u;
  cx.moveTo(X(u0),Y(u0)+v0);cx.lineTo(X(u1),Y(u1)+v0);cx.lineTo(X(u1),Y(u1)+v1);cx.lineTo(X(u0),Y(u0)+v1);cx.closePath()}
 cx.fill()}
function drawBox(o){const{x,y,w,h,hz}=o,A=iso(x,y,hz),B=iso(x+w,y,hz),C=iso(x+w,y+h,hz),D=iso(x,y+h,hz),B0=iso(x+w,y,0),C0=iso(x+w,y+h,0),D0=iso(x,y+h,0);
 face([B,C,C0,B0],'#14113a');face([D,C,C0,D0],'#1e1b4d');face([A,B,C,D],o.top);
 if(o.win){wins(B,C,hz,o,1,o.neon);wins(D,C,hz,o,2,'#ffd27a')}
 cx.lineWidth=2;cx.strokeStyle=o.neon;cx.beginPath();cx.moveTo(D[0],D[1]);cx.lineTo(C[0],C[1]);cx.lineTo(B[0],B[1]);cx.moveTo(C[0],C[1]);cx.lineTo(C0[0],C0[1]);cx.stroke();
 cx.globalAlpha=.3;cx.lineWidth=6;cx.stroke();cx.globalAlpha=1;
 if(o.lab){cx.save();cx.transform(KX,KY,0,1,D0[0],D0[1]-hz*.45);cx.fillStyle='#000a';cx.fillRect(w/2-72,-18,144,34);cx.font='bold 24px Impact,Arial';cx.textAlign='center';cx.textBaseline='middle';cx.shadowColor=o.neon;cx.shadowBlur=14;cx.fillStyle=o.neon;cx.fillText(o.lab,w/2,0);cx.fillText(o.lab,w/2,0);cx.restore()}
 if(o.car)drawBox({x:x+w*.22,y:y+h*.2,w:w*.56,h:h*.6,hz:hz+11,top:'#0c0b22',neon:o.neon})}
function sprite(o){const hz=o.hz+(o.car?11:0),A=iso(o.x,o.y,hz),D=iso(o.x,o.y+o.h,0),B=iso(o.x+o.w,o.y,0),C0=iso(o.x+o.w,o.y+o.h,0);
 o.ox=D[0]-6;o.oy=A[1]-6;const k=document.createElement('canvas');k.width=Math.ceil(B[0]-D[0]+12);k.height=Math.ceil(C0[1]-A[1]+12);
 const old=cx;cx=k.getContext('2d');cx.translate(-o.ox,-o.oy);drawBox(o);cx=old;o.spr=k}
function buildMap(){sd=7;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=60+i*400,y=60+j*400;blocks.push({x,y});
  if(rnd()<.7&&!(i==1&&j==1)){box(x+14,y+14,252,252,90+rnd()*90|0,{neon:NEON[rnd()*5|0],win:1,lab:LABELS[rnd()*8|0],top:'#241f4a'})}
  else for(let q=0;q<4;q++){const px=x+30+rnd()*190,py=y+30+rnd()*190;
   if(rnd()<.5)box(px,py,36,36,26,{top:'#7a5430',neon:'#ff9a2e'});else box(px,py,70,16,20,{top:'#3a3a5a',neon:'#ff3df2'})}
  [[x-14,y-14],[x+294,y-14],[x-14,y+294],[x+294,y+294]].forEach(p=>lamps.push({k:'l',x:p[0],y:p[1],c:rnd()<.5?'#ffa63a':'#38e8ff'}))}
 let n=0;while(n<12){const st=(1+(rnd()*3|0))*400,al=100+rnd()*1400,v=rnd()<.5,s=rnd()<.5?-26:26;
  const x=v?st+s-17:al,y=v?al:st+s-17;if(Math.hypot(x-800,y-800)<230)continue;
  const c=NEON[rnd()*5|0];box(x,y,v?34:70,v?70:34,22,{top:n==0?'#e8e8ff':'#1a1840',neon:c,car:1,pol:n==0,carc:c});n++}
 obs.forEach(sprite)}
const ground=document.createElement('canvas');ground.width=S*KX*2;ground.height=S*KY*2+10;
function poly(pts,f,s,lw=1){cx.beginPath();pts.forEach((p,i)=>{const q=iso(p[0],p[1]);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])});cx.closePath();if(f){cx.fillStyle=f;cx.fill()}if(s){cx.strokeStyle=s;cx.lineWidth=lw;cx.stroke()}}
const rc=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function buildGround(){const old=cx;cx=ground.getContext('2d');cx.translate(S*KX,0);sd=99;
 poly(rc(0,0,S,S),'#0b0a24');
 blocks.forEach(b=>{poly(rc(b.x-16,b.y-16,312,312),'#25224f','#4a44a8',2);poly(rc(b.x,b.y,280,280),'#17153a')});
 for(const st of[400,800,1200])for(let t=0;t<S;t+=64){poly(rc(st-2.5,t,5,32),'#ffd24a');poly(rc(t,st-2.5,32,5),'#38e8ff')}
 cx.globalCompositeOperation='lighter';for(let i=0;i<50;i++){const q=iso(60+rnd()*1480,60+rnd()*1480);gl(q[0],q[1],20+rnd()*40,NEON[rnd()*5|0],.18)}
 cx.globalCompositeOperation='source-over';poly(rc(0,0,S,S),null,'#b04bff',4);cx=old}

/* ---------- collision ---------- */
function hitObs(x,y,r){for(const o of obs){if(x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r){const nx=Math.max(o.x,Math.min(x,o.x+o.w)),ny=Math.max(o.y,Math.min(y,o.y+o.h));if((x-nx)**2+(y-ny)**2<r*r)return o}}return null}
function mv(e,dx,dy){if(!hitObs(e.x+dx,e.y,e.r))e.x+=dx;if(!hitObs(e.x,e.y+dy,e.r))e.y+=dy;e.x=Math.max(e.r,Math.min(S-e.r,e.x));e.y=Math.max(e.r,Math.min(S-e.r,e.y))}

/* ---------- input ---------- */
const K={},I={jx:0,jy:0,fire:0,mx:0,my:0,mouse:0};
addEventListener('keydown',e=>{K[e.code]=1;if(e.code=='Space')e.preventDefault();if(!G||G.st!='play')return;
 if(e.code=='KeyR')reload();if(e.code=='KeyQ'||e.code=='KeyE')sw();if(e.code=='KeyG')gren();if(e.code=='Escape'||e.code=='KeyP')pause()});
addEventListener('keyup',e=>K[e.code]=0);
cv.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){I.mouse=1;I.fire=1;I.mx=e.clientX;I.my=e.clientY}});
addEventListener('pointerup',e=>{if(e.pointerType=='mouse')I.fire=0});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){I.mouse=1;I.mx=e.clientX;I.my=e.clientY}});
if('ontouchstart' in window||navigator.maxTouchPoints>0)document.body.classList.add('touch');
document.addEventListener('touchmove',e=>{if(!e.target.closest('.screen'))e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
const jz=$('joy'),jb=$('jb'),kn=$('knob');let jid=null,jo=null;
jz.addEventListener('pointerdown',e=>{if(jid!==null)return;jid=e.pointerId;jz.setPointerCapture(jid);jo=[e.clientX,e.clientY];jb.style.left=e.clientX+'px';jb.style.top=e.clientY+'px';jb.classList.add('on');I.mouse=0});
jz.addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;let dx=e.clientX-jo[0],dy=e.clientY-jo[1];const m=Math.hypot(dx,dy),R=50;if(m>R){dx*=R/m;dy*=R/m}kn.style.transform=`translate(${dx}px,${dy}px)`;I.jx=dx/R;I.jy=dy/R});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;I.jx=I.jy=0;kn.style.transform='';jb.classList.remove('on');jb.style.left=jb.style.top=''};
jz.addEventListener('pointerup',jend);jz.addEventListener('pointercancel',jend);
function hold(id,on,off){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('dn');I.mouse=0;on()});['pointerup','pointercancel'].forEach(t=>b.addEventListener(t,()=>{b.classList.remove('dn');off&&off()}))}
hold('bF',()=>I.fire=1,()=>I.fire=0);hold('bR',()=>reload());hold('bW',()=>sw());hold('bG',()=>gren());

/* ---------- game state ---------- */
let G=null,last=0;
function newGame(){const c=CH[sv.cur],i=iso(800,800);
 G={st:'play',t:0,wave:0,score:0,kills:0,coins:0,e:[],b:[],eb:[],pk:[],pt:[],tx:[],gr:[],q:[],qt:0,wt:1.5,clr:0,shk:0,cx:i[0],cy:i[1],
 P:{k:'p',x:800,y:800,r:12,hp:c.hp,mhp:c.hp,sp:150*c.sp,ax:.7,ay:.7,dx:.7,dy:.7,ph:0,w:sv.eq,mag:WP.map(w=>w.m),rl:0,cd:0,gn:3,inv:0,fl:0,hit:0,ch:c}};
 $('pf').style.background=`radial-gradient(circle at 50% 35%,${c.hair} 0 32%,#e8c7a6 33% 45%,${c.col} 46%)`}
function startGame(){newGame();show('');$('hud').classList.remove('hidden');hud()}
function toMenu(){newGame();G.st='menu';show('menu');$('hud').classList.add('hidden');menuInfo()}
function pause(){if(G&&G.st=='play'){G.st='pause';I.fire=0;show('pscr')}}
function nextWave(){const w=++G.wave,q=[],n=Math.min(5+w*2,34),tp=w>=3?Math.min(.05*w,.22):0,gp=w>=2?Math.min(.1+.04*w,.4):0;
 for(let i=0;i<n;i++){const r=Math.random();q.push(r<tp?'tank':r<tp+gp?'gunner':'grunt')}
 if(w%5==0){q.unshift('boss');for(let i=0;i<4;i++)q.push('grunt')}
 G.q=q;G.qt=0;banner(w%5==0?'WAVE '+w+' · BOSS':'WAVE '+w);snd(220,.4,'sawtooth',.06,200)}
function spawn(t){const d=EN[t],p=G.P;
 for(let i=0;i<50;i++){const x=60+Math.random()*(S-120),y=60+Math.random()*(S-120);if(Math.hypot(x-p.x,y-p.y)<(i<35?420:250)||hitObs(x,y,d.r+8))continue;
  const m=1+(G.wave-1)*.14;G.e.push({k:'e',t,d,x,y,r:d.r,hp:d.hp*m,mhp:d.hp*m,sp:d.sp*(1+Math.min(G.wave*.015,.4)),ph:Math.random()*6,ax:0,ay:0,cd:1+Math.random(),atk:0,hit:0,stk:0,sg:Math.random()<.5?1:-1});
  spark(x,y,'#b04bff',10,6);return}}

/* ---------- player actions ---------- */
function reload(){if(!G||G.st!='play')return;const p=G.P;if(p.rl>0||p.mag[p.w]>=WP[p.w].m)return;p.rl=WP[p.w].rl;snd(300,.1,'square',.04)}
function sw(){if(!G||G.st!='play')return;const p=G.P;for(let i=1;i<=WP.length;i++){const n=(p.w+i)%WP.length;if(sv.wown[n]){if(n!=p.w){p.w=n;p.rl=0;p.cd=.2;snd(600,.06,'square',.04)}return}}}
function gren(){if(!G||G.st!='play')return;const p=G.P;if(p.gn<=0)return;p.gn--;G.gr.push({k:'g',x:p.x,y:p.y,vx:p.ax*300,vy:p.ay*300,t:.9,r:5});snd(400,.1,'square',.04)}
function shoot(){const p=G.P,w=WP[p.w],dm=w.d*(1+.2*sv.wl[p.w]),b=Math.atan2(p.ay,p.ax);p.cd=w.r;p.mag[p.w]--;p.fl=.06;
 for(let i=0;i<w.p;i++){const a=b+(Math.random()-.5)*2*w.sp;G.b.push({x:p.x+p.ax*16,y:p.y+p.ay*16,vx:Math.cos(a)*w.v,vy:Math.sin(a)*w.v,l:w.p>1?.4:.85,d:dm,c:w.c})}
 snd(w.p>1?110:250+Math.random()*50,.09,'sawtooth',.05,-120);G.shk=Math.max(G.shk,w.p>1?5:1.5);if(p.mag[p.w]<=0)reload()}
function hurt(d){const p=G.P;if(p.inv>0||G.st!='play')return;p.hp-=d;p.inv=.25;p.hit=.1;G.shk=Math.max(G.shk,8);snd(130,.2,'sawtooth',.08,-60);
 const v=$('vig');v.classList.remove('hit');void v.offsetWidth;v.classList.add('hit');if(p.hp<=0){p.hp=0;over()}}
function over(){G.st='over';I.fire=0;boom(G.P.x,G.P.y);sv.coins+=G.coins;const nb=G.score>sv.hi;if(nb)sv.hi=G.score;save();hud();
 $('ostat').innerHTML=`Score: ${G.score}${nb?' 🏆 NEW BEST':''}<br>Best: ${sv.hi}<br>Wave ${G.wave} · ${G.kills} kills<br>🪙 +${G.coins}`;setTimeout(()=>{if(G&&G.st=='over')show('over')},900)}

/* ---------- effects ---------- */
function spark(x,y,c,n,z=8,sp=160){if(G.pt.length>260)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=Math.random()*sp;G.pt.push({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:Math.random()*200,l:.3+Math.random()*.4,m:.7,c,s:6})}}
function boom(x,y,big){spark(x,y,'#ff9a2e',22,10,260);spark(x,y,'#ffe08a',12,10,200);spark(x,y,'#ff3355',10,10,300);G.shk=Math.max(G.shk,big?16:10);snd(90,.4,'sawtooth',.12,-50)}
function txt(x,y,t,c='#ffffff'){G.tx.push({x,y,z:26,l:.7,t,c})}
function fx(dt){const g=G;
 for(let i=g.pt.length-1;i>=0;i--){const q=g.pt[i];q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vz-=500*dt;if(q.z<0){q.z=0;q.vz*=-.3;q.vx*=.7;q.vy*=.7}if(q.l<=0)g.pt.splice(i,1)}
 for(let i=g.tx.length-1;i>=0;i--){const t=g.tx[i];t.l-=dt;t.z+=30*dt;if(t.l<=0)g.tx.splice(i,1)}
 g.shk=Math.max(0,g.shk-dt*25);const c=iso(g.P.x,g.P.y);g.cx+=(c[0]-g.cx)*Math.min(1,dt*7);g.cy+=(c[1]-g.cy)*Math.min(1,dt*7)}

/* ---------- combat ---------- */
function dmgE(e,d){if(e.dead)return;e.hp-=d;e.hit=.08;txt(e.x,e.y,Math.round(d));snd(180,.05,'square',.03);if(e.hp<=0)killE(e)}
function killE(e){e.dead=1;const d=e.d;G.kills++;G.score+=d.pts;boom(e.x,e.y,e.t=='boss');
 const n=e.t=='boss'?10:Math.min(3,Math.ceil(d.cn/4));for(let i=0;i<n;i++)G.pk.push({k:'k',t:'c',v:Math.ceil(d.cn/n),x:e.x+(Math.random()-.5)*40,y:e.y+(Math.random()-.5)*40,l:18});
 if(e.t=='boss'||Math.random()<.12)G.pk.push({k:'k',t:'h',x:e.x,y:e.y,l:25});if(Math.random()<.06)G.P.gn=Math.min(5,G.P.gn+1)}
function fireE(e){const d=e.d,sp=240,a=Math.atan2(e.ay,e.ax);
 const add=an=>G.eb.push({x:e.x,y:e.y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,l:2.5,d:d.dmg*(e.t=='boss'?.5:1),c:'#ff4466'});
 if(e.t=='boss'){for(let i=0;i<14;i++)add(i/14*6.283);for(let i=-1;i<2;i++)add(a+i*.18)}else add(a+(Math.random()-.5)*.15);snd(500,.08,'square',.03,-200)}

function update(dt){const g=G,p=g.P;g.t+=dt;
 let mx=I.jx,my=I.jy;if(K.KeyA||K.ArrowLeft)mx--;if(K.KeyD||K.ArrowRight)mx++;if(K.KeyW||K.ArrowUp)my--;if(K.KeyS||K.ArrowDown)my++;
 let ml=Math.hypot(mx,my);const moving=ml>.12;
 if(moving){if(ml>1){mx/=ml;my/=ml;ml=1}let wx=(mx/KX+my/KY)/2,wy=(my/KY-mx/KX)/2;const wl=Math.hypot(wx,wy)||1;wx/=wl;wy/=wl;p.dx=wx;p.dy=wy;mv(p,wx*p.sp*ml*dt,wy*p.sp*ml*dt);p.ph+=dt*11}
 let tg=null,bd=520;for(const e of g.e){const d=Math.hypot(e.x-p.x,e.y-p.y)-e.r;if(d<bd){bd=d;tg=e}}
 if(I.mouse){const dx=I.mx-W/2,dy=I.my-H/2,wx=(dx/KX+dy/KY)/2,wy=(dy/KY-dx/KX)/2,l=Math.hypot(wx,wy)||1;p.ax=wx/l;p.ay=wy/l}
 else if(tg&&sv.aa){const l=Math.hypot(tg.x-p.x,tg.y-p.y)||1;p.ax=(tg.x-p.x)/l;p.ay=(tg.y-p.y)/l}
 else if(moving){p.ax=p.dx;p.ay=p.dy}
 p.cd-=dt;p.fl-=dt;p.inv-=dt;p.hit-=dt;const w=WP[p.w];
 if(p.rl>0){p.rl-=dt;if(p.rl<=0){p.mag[p.w]=w.m;snd(520,.12,'sine',.06,300)}}
 else if((I.fire||K.Space||K.KeyJ)&&p.cd<=0){if(p.mag[p.w]>0)shoot();else reload()}
 /* waves */
 if(!g.q.length&&!g.e.length){if(!g.clr){g.clr=1;g.wt=2.5;if(g.wave>0){const b=10*g.wave;g.coins+=b;g.score+=50*g.wave;toast('WAVE CLEARED  +'+b+' 🪙');p.hp=Math.min(p.mhp,p.hp+15)}}
  g.wt-=dt;if(g.wt<=0){g.clr=0;nextWave()}}
 else{g.qt-=dt;if(g.q.length&&g.qt<=0&&g.e.length<16){g.qt=.5;spawn(g.q.shift())}}
 /* enemies */
 for(const e of g.e){const d=e.d;e.hit-=dt;e.atk-=dt;e.cd-=dt;
  const dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy)||1,ux=dx/dist,uy=dy/dist;e.ax=ux;e.ay=uy;let mvx=ux,mvy=uy,spd=e.sp;
  if(e.t=='boss'){if(e.cd<=0){e.cd=d.fr;fireE(e)}}
  else if(d.rng){const keep=d.rng*.7;if(dist<keep*.8){mvx=-ux;mvy=-uy}else if(dist<keep*1.15){mvx=-uy*e.sg;mvy=ux*e.sg;spd*=.7}if(e.cd<=0&&dist<d.rng+60){e.cd=d.fr*(.8+Math.random()*.4);fireE(e)}}
  if(e.stk>0){e.stk-=dt;const a=1.2*e.sg,c=Math.cos(a),s=Math.sin(a),rx=mvx*c-mvy*s,ry=mvx*s+mvy*c;mvx=rx;mvy=ry}
  for(const o of g.e){if(o===e)continue;const ox=e.x-o.x,oy=e.y-o.y,od=ox*ox+oy*oy;if(od<(e.r+o.r)**2&&od>.01){const l=Math.sqrt(od);mvx+=ox/l*.7;mvy+=oy/l*.7}}
  const ml2=Math.hypot(mvx,mvy)||1,sx=e.x,sy=e.y;mv(e,mvx/ml2*spd*dt,mvy/ml2*spd*dt);
  const mo=Math.hypot(e.x-sx,e.y-sy);if(mo<spd*dt*.35&&e.stk<=0&&dist>e.r+30){e.stk=.6;if(Math.random()<.5)e.sg*=-1}e.ph+=mo*.2;
  if(dist<e.r+p.r+3&&e.atk<=0){e.atk=.7;hurt(d.dmg)}}
 /* player bullets */
 for(let i=g.b.length-1;i>=0;i--){const b=g.b[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;let dead=b.l<=0||b.x<0||b.y<0||b.x>S||b.y>S;
  if(!dead&&hitObs(b.x,b.y,2)){dead=1;spark(b.x,b.y,b.c,5)}
  if(!dead)for(const e of g.e){if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<e.r+3){dmgE(e,b.d);dead=1;spark(b.x,b.y,'#ffffff',4);break}}
  if(dead)g.b.splice(i,1)}
 for(let i=g.eb.length-1;i>=0;i--){const b=g.eb[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;let dead=b.l<=0||hitObs(b.x,b.y,3);
  if(!dead&&Math.hypot(p.x-b.x,p.y-b.y)<p.r+4){hurt(b.d);dead=1}if(dead){if(b.l>0)spark(b.x,b.y,b.c,3);g.eb.splice(i,1)}}
 /* grenades */
 for(let i=g.gr.length-1;i>=0;i--){const q=g.gr[i];q.t-=dt;q.vx*=1-dt*1.5;q.vy*=1-dt*1.5;
  if(hitObs(q.x+q.vx*dt,q.y,5))q.vx*=-.4;if(hitObs(q.x,q.y+q.vy*dt,5))q.vy*=-.4;q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(q.t<=0){boom(q.x,q.y,1);for(const e of g.e)if(!e.dead){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d<130)dmgE(e,140*(1-d/260))}g.gr.splice(i,1)}}
 /* pickups */
 for(let i=g.pk.length-1;i>=0;i--){const k=g.pk[i];k.l-=dt;const dx=p.x-k.x,dy=p.y-k.y,d=Math.hypot(dx,dy)||1;
  if(d<95){k.x+=dx/d*320*dt;k.y+=dy/d*320*dt}
  if(d<p.r+8){if(k.t=='c'){g.coins+=k.v;snd(900,.06,'sine',.05,400)}else{p.hp=Math.min(p.mhp,p.hp+35);txt(p.x,p.y,'+HP','#22ff88');snd(500,.15,'sine',.06,300)}g.pk.splice(i,1)}else if(k.l<=0)g.pk.splice(i,1)}
 g.e=g.e.filter(e=>!e.dead);fx(dt);hud()}

/* ---------- rendering ---------- */
const dp=o=>o.k=='b'?o.cx+o.cy:o.x+o.y;
function drawCh(x,y,o){const[q0,q1]=iso(x,y),s=o.sc||1;cx.globalAlpha=o.al||1;
 cx.fillStyle='rgba(0,0,0,.45)';cx.beginPath();cx.ellipse(q0,q1+2,14*s,6*s,0,0,6.3);cx.fill();
 const sw=Math.sin(o.ph)*5*s,by=q1-12*s-Math.abs(Math.cos(o.ph))*1.5*s;
 cx.lineCap='round';cx.strokeStyle='#12102a';cx.lineWidth=5*s;cx.beginPath();cx.moveTo(q0-4*s,by);cx.lineTo(q0-4*s+sw,q1);cx.moveTo(q0+4*s,by);cx.lineTo(q0+4*s-sw,q1);cx.stroke();
 const bc=o.hit>0?'#ffffff':o.col;cx.fillStyle=bc;cx.beginPath();cx.ellipse(q0,by-8*s,8*s,11*s,0,0,6.3);cx.fill();
 cx.fillStyle=o.acc;cx.fillRect(q0-6*s,by-9*s,12*s,2*s);
 cx.fillStyle='#e8c7a6';cx.beginPath();cx.arc(q0,by-24*s,6*s,0,6.3);cx.fill();
 cx.fillStyle='#14122a';cx.beginPath();cx.arc(q0,by-23*s,6*s,0,3.14);cx.fill();
 cx.fillStyle=o.hair;cx.beginPath();cx.arc(q0,by-25*s,7*s,3.14,6.3);cx.fill();
 cx.beginPath();cx.moveTo(q0-7*s,by-25*s);cx.lineTo(q0-10*s,by-32*s);cx.lineTo(q0-2*s,by-30*s);cx.lineTo(q0+3*s,by-34*s);cx.lineTo(q0+7*s,by-26*s);cx.fill();
 cx.fillStyle=o.acc;cx.fillRect(q0-4*s,by-25*s,8*s,1.6*s);
 let ax=(o.ax-o.ay)*KX,ay=(o.ax+o.ay)*KY;const al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;
 const hx=q0+ax*7*s,hy=by-9*s+ay*4*s,gx=q0+ax*22*s,gy=by-9*s+ay*13*s;
 cx.strokeStyle=bc;cx.lineWidth=4*s;cx.beginPath();cx.moveTo(q0,by-12*s);cx.lineTo(hx,hy);cx.stroke();
 cx.strokeStyle='#0a0a14';cx.lineWidth=4*s;cx.beginPath();cx.moveTo(hx,hy);cx.lineTo(gx,gy);cx.stroke();
 cx.strokeStyle=o.acc;cx.lineWidth=1.5*s;cx.beginPath();cx.moveTo(hx,hy-1);cx.lineTo(gx,gy-1);cx.stroke();
 if(o.fl>0){cx.globalCompositeOperation='lighter';gl(gx,gy,30,'#ffd27a',1);cx.globalCompositeOperation='source-over'}
 cx.globalAlpha=1}
function drw(o,p,pi){switch(o.k){
 case 'b':{const occ=o.hz>40&&o.cx+o.cy>p.x+p.y&&pi[0]>o.ox&&pi[0]<o.ox+o.spr.width&&pi[1]>o.oy&&pi[1]<o.oy+o.spr.height;cx.globalAlpha=occ?.4:1;cx.drawImage(o.spr,o.ox,o.oy);cx.globalAlpha=1;break}
 case 'l':{const q=iso(o.x,o.y);cx.strokeStyle='#5a6090';cx.lineWidth=3;cx.beginPath();cx.moveTo(q[0],q[1]);cx.lineTo(q[0],q[1]-48);cx.stroke();cx.globalCompositeOperation='lighter';gl(q[0],q[1]-48,24,o.c,.9);cx.globalCompositeOperation='source-over';break}
 case 'p':{const c=o.ch;drawCh(o.x,o.y,{col:c.col,hair:c.hair,acc:c.acc,ax:o.ax,ay:o.ay,ph:o.ph,sc:1,fl:o.fl,hit:o.hit,al:o.inv>0&&((G.t*30|0)%2)?.5:1});
  if(o.rl>0){const q=iso(o.x,o.y),f=1-o.rl/WP[o.w].rl;cx.fillStyle='#000a';cx.fillRect(q[0]-14,q[1]-52,28,4);cx.fillStyle='#ffd27a';cx.fillRect(q[0]-14,q[1]-52,28*f,4)}break}
 case 'e':{const d=o.d,q=iso(o.x,o.y);cx.globalCompositeOperation='lighter';gl(q[0],q[1],30*d.sc,d.acc,.3);cx.globalCompositeOperation='source-over';
  drawCh(o.x,o.y,{col:d.col,hair:d.hair,acc:d.acc,ax:o.ax,ay:o.ay,ph:o.ph,sc:d.sc,fl:0,hit:o.hit});
  if(o.hp<o.mhp||o.t=='boss'){const w=Math.max(30,22*d.sc),y=q[1]-42*d.sc-8;cx.fillStyle='#000a';cx.fillRect(q[0]-w/2,y,w,5);cx.fillStyle=o.t=='boss'?'#ff2244':'#ff6b8a';cx.fillRect(q[0]-w/2,y,w*Math.max(0,o.hp/o.mhp),5)}break}
 case 'k':{const q=iso(o.x,o.y),z=10+Math.sin(G.t*5+o.x)*3,c=o.t=='c'?'#ffc233':'#22ff88';cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(q[0],q[1],6,3,0,0,6.3);cx.fill();
  if(o.t=='c'){cx.fillStyle=c;cx.beginPath();cx.ellipse(q[0],q[1]-z,5,6,0,0,6.3);cx.fill();cx.fillStyle='#fff3b0';cx.fillRect(q[0]-1,q[1]-z-3,2,6)}else{cx.fillStyle=c;cx.fillRect(q[0]-7,q[1]-z-2,14,4);cx.fillRect(q[0]-2,q[1]-z-7,4,14)}
  cx.globalCompositeOperation='lighter';gl(q[0],q[1]-z,16,c,.6);cx.globalCompositeOperation='source-over';break}
 case 'g':{const z=4+Math.sin(Math.min(1,(.9-o.t)/.9)*3.14)*26,q=iso(o.x,o.y,z),b=iso(o.x,o.y);cx.fillStyle='rgba(0,0,0,.4)';cx.beginPath();cx.ellipse(b[0],b[1],6,3,0,0,6.3);cx.fill();
  cx.fillStyle='#2a3a2a';cx.beginPath();cx.arc(q[0],q[1],5,0,6.3);cx.fill();cx.globalCompositeOperation='lighter';gl(q[0],q[1],14,'#ff3355',(G.t*14|0)%2?1:.3);cx.globalCompositeOperation='source-over'}}}
const mmc=$('mm').getContext('2d');let mmf=0;
function minimap(){if(mmf++%3)return;const m=mmc,k=90/S,p=G.P;m.clearRect(0,0,90,90);m.fillStyle='#3a3a7a';obs.forEach(o=>{if(o.hz>40)m.fillRect(o.x*k,o.y*k,o.w*k,o.h*k)});
 m.fillStyle='#ffd24a';G.pk.forEach(q=>m.fillRect(q.x*k-1,q.y*k-1,2,2));G.e.forEach(e=>{m.fillStyle=e.t=='boss'?'#ff9a2e':'#ff3355';const s=e.t=='boss'?5:3;m.fillRect(e.x*k-s/2,e.y*k-s/2,s,s)});
 m.fillStyle='#38e8ff';m.fillRect(p.x*k-2,p.y*k-2,4,4)}
function render(){const g=G,p=g.P;cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#07051a';cx.fillRect(0,0,cv.width,cv.height);
 const sh=sv.shk?g.shk:0,camx=g.cx+(Math.random()-.5)*sh,camy=g.cy+(Math.random()-.5)*sh;
 cx.setTransform(dpr*Z,0,0,dpr*Z,dpr*(W/2-camx*Z),dpr*(H/2-camy*Z));
 const x0=camx-W/2/Z-160,x1=camx+W/2/Z+160,y0=camy-H/2/Z-160,y1=camy+H/2/Z+280,pi=iso(p.x,p.y),t=performance.now()/1000;
 cx.drawImage(ground,-S*KX,0);
 cx.globalCompositeOperation='lighter';
 for(const l of lamps){const q=iso(l.x,l.y);if(q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1)gl(q[0],q[1],90,l.c,.3)}
 for(const o of obs){if(o.ox+o.spr.width<x0||o.ox>x1||o.oy+o.spr.height<y0||o.oy>y1)continue;
  if(o.car){if(o.pol){const q=iso(o.cx,o.cy,26);gl(q[0],q[1],46,(t*5|0)%2?'#ff2244':'#2266ff',.9)}}
  else if(o.win){const q=iso(o.cx+o.w/2+10,o.cy+o.h/2+34);gl(q[0],q[1],140,o.neon,.2)}}
 gl(pi[0],pi[1],100,CH_LIGHT(p),.14);
 cx.globalCompositeOperation='source-over';
 const L=[];for(const o of obs)if(o.ox+o.spr.width>x0&&o.ox<x1&&o.oy+o.spr.height>y0&&o.oy<y1)L.push(o);
 for(const l of lamps){const q=iso(l.x,l.y);if(q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1+60)L.push(l)}
 L.push(...g.e,p,...g.pk,...g.gr);L.sort((a,b)=>dp(a)-dp(b));for(const o of L)drw(o,p,pi);
 cx.globalCompositeOperation='lighter';
 for(const b of g.b){const a=iso(b.x,b.y,12),c=iso(b.x-b.vx*.035,b.y-b.vy*.035,12);cx.strokeStyle=b.c;cx.lineWidth=3;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(c[0],c[1]);cx.stroke();gl(a[0],a[1],10,b.c,.8)}
 for(const b of g.eb){const a=iso(b.x,b.y,12);gl(a[0],a[1],12,b.c,1);gl(a[0],a[1],5,'#ffffff',1)}
 for(const q of g.pt){const a=iso(q.x,q.y,q.z);gl(a[0],a[1],q.s*Math.max(.3,q.l/q.m),q.c,Math.min(1,q.l/.3))}
 cx.globalCompositeOperation='source-over';
 cx.font='bold 14px Arial';cx.textAlign='center';for(const q of g.tx){const a=iso(q.x,q.y,q.z);cx.globalAlpha=Math.min(1,q.l*3);cx.fillStyle=q.c;cx.strokeStyle='#000';cx.lineWidth=3;cx.strokeText(q.t,a[0],a[1]);cx.fillText(q.t,a[0],a[1])}cx.globalAlpha=1;
 if(g.st!='menu')minimap()}
const CH_LIGHT=p=>p.ch.acc;

/* ---------- HUD & UI ---------- */
function sT(id,v){const e=$(id);if(e._v!==v){e._v=v;e.textContent=v}}
function hud(){const p=G.P,w=WP[p.w];sT('lv','Lv. '+Math.max(1,G.wave));$('hp').style.width=Math.max(0,p.hp/p.mhp*100)+'%';sT('hpt',Math.ceil(p.hp)+'/'+p.mhp);
 sT('coins','🪙 '+(sv.coins+G.coins));sT('kills','💀 '+G.kills);sT('score','★ '+G.score);sT('ammo',w.n+'  '+(p.rl>0?'RELOADING…':p.mag[p.w]+'/'+w.m));sT('gn','×'+p.gn)}
function banner(t){const b=$('banner');b.textContent=t;b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('hidden',s.id!=id))}
function menuInfo(){$('mstat').textContent=`🪙 ${sv.coins}   ·   🏆 Best ${sv.hi}`}
let tab=0;
function shop(){let h='';$('sc').textContent='🪙 '+sv.coins;
 if(tab==0)CH.forEach((c,i)=>{const o=sv.own[i],cu=sv.cur==i;h+=`<div class="card ${cu?'sel':''}"><div class="av" style="background:radial-gradient(circle at 50% 35%,${c.hair} 0 32%,#e8c7a6 33% 45%,${c.col} 46%)"></div><b>${c.n}</b><small>${c.perk}</small><button data-a="${o?'eq':'buy'}c" data-i="${i}">${cu?'EQUIPPED':o?'EQUIP':'🪙 '+c.pr}</button></div>`});
 else WP.forEach((w,i)=>{const o=sv.wown[i],l=sv.wl[i];h+=`<div class="card ${sv.eq==i&&o?'sel':''}"><b style="color:${w.c}">${w.n}</b><small>DMG ${Math.round(w.d*(1+.2*l))}${w.p>1?'×'+w.p:''} · ${(1/w.r).toFixed(1)}/s · MAG ${w.m}</small><small>LEVEL ${l}/5</small>`+
  (o?`<button data-a="eqw" data-i="${i}">${sv.eq==i?'EQUIPPED':'EQUIP'}</button>`+(l<5?`<button data-a="upw" data-i="${i}">⬆ UPGRADE 🪙 ${300*(l+1)}</button>`:''):`<button data-a="buyw" data-i="${i}">🪙 ${w.pr}</button>`)+'</div>'});
 $('items').innerHTML=h}
$('items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,a=b.dataset.a;
 if(a=='buyc'&&sv.coins>=CH[i].pr){sv.coins-=CH[i].pr;sv.own[i]=1;sv.cur=i}else if(a=='eqc')sv.cur=i;
 else if(a=='buyw'&&sv.coins>=WP[i].pr){sv.coins-=WP[i].pr;sv.wown[i]=1;sv.eq=i}else if(a=='eqw')sv.eq=i;
 else if(a=='upw'&&sv.coins>=300*(sv.wl[i]+1)){sv.coins-=300*(sv.wl[i]+1);sv.wl[i]++}
 else{toast('Not enough coins');return}
 save();shop();menuInfo();snd(700,.1,'sine',.06,300)});
function setUI(){$('s1').textContent='Sound: '+(sv.snd?'ON':'OFF');$('s2').textContent='Screen shake: '+(sv.shk?'ON':'OFF');$('s3').textContent='Auto-aim: '+(sv.aa?'ON':'OFF')}
const on=(id,f)=>$(id).addEventListener('click',f);
on('play',startGame);on('shopb',()=>{tab=0;shop();show('shop')});on('t1',()=>{tab=0;shop()});on('t2',()=>{tab=1;shop()});on('sback',()=>show('menu'));
on('setb',()=>{setUI();show('set')});on('sbk',()=>show('menu'));
on('s1',()=>{sv.snd^=1;save();setUI()});on('s2',()=>{sv.shk^=1;save();setUI()});on('s3',()=>{sv.aa^=1;save();setUI()});
on('s4',()=>{if(confirm('Reset all progress?')){try{localStorage.removeItem('nsls')}catch(e){}location.reload()}});
on('dailyb',()=>{const t=new Date().toDateString();if(sv.last===t){toast('Already claimed — come back tomorrow!');return}
 const y=new Date(Date.now()-864e5).toDateString();sv.streak=sv.last===y?sv.streak+1:1;const r=100*Math.min(sv.streak,7);sv.coins+=r;sv.last=t;save();menuInfo();toast(`🎁 Day ${sv.streak} reward: +${r} coins`)});
on('pause',pause);on('resume',()=>{G.st='play';show('')});on('prest',startGame);on('pmenu',toMenu);on('orest',startGame);on('omenu',toMenu);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

/* ---------- main loop ---------- */
function loop(ts){requestAnimationFrame(loop);const dt=Math.min((ts-last)/1000||0,.033);last=ts;if(!G)return;
 if(G.st=='play')update(dt);
 else if(G.st=='menu'){G.t+=dt;const a=G.t*.15,c=iso(800+Math.cos(a)*250,800+Math.sin(a)*250);G.cx+=(c[0]-G.cx)*dt;G.cy+=(c[1]-G.cy)*dt}
 else if(G.st=='over')fx(dt);
 render()}
buildMap();buildGround();toMenu();requestAnimationFrame(loop);
