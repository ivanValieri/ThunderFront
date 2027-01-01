import pl0 from './assets/planes/comum.png'
import pl1 from './assets/planes/raro.png'
import pl2 from './assets/planes/epico.png'
import pl3 from './assets/planes/lendario.png'
import dr0 from './assets/drones/comum.png'
import dr1 from './assets/drones/raro.png'
import dr2 from './assets/drones/epico.png'
import dr3 from './assets/drones/lendario.png'
import boss1 from './assets/bosses/chefe1.png'
import boss2 from './assets/bosses/chefe2.png'
import boss3 from './assets/bosses/chefe3.png'
import boss4 from './assets/bosses/chefe4.png'
import boss5 from './assets/bosses/chefe5.png'
import boss6 from './assets/bosses/chefe6.png'
import boss7 from './assets/bosses/chefe7.png'
import bg1 from './assets/backgrounds/fase1.jpg'
import bg2 from './assets/backgrounds/fase2.jpg'
import bg3 from './assets/backgrounds/fase3.jpg'
import bg4 from './assets/backgrounds/fase4.jpg'
import bg5 from './assets/backgrounds/fase5.jpg'
import bg6 from './assets/backgrounds/fase6.jpg'
import bg7 from './assets/backgrounds/fase7.jpg'
import baseUrl from './assets/base/area-segura.jpg'
import fa1 from './assets/enemies/fighters/caca1.png'
import fa2 from './assets/enemies/fighters/caca2.png'
import fa3 from './assets/enemies/fighters/caca3.png'
import bo1 from './assets/enemies/bombers/bombardeiro1.png'
import bo2 from './assets/enemies/bombers/bombardeiro2.png'
import exUrl from './assets/fx/explosion-strip.png'
import dCoin from './assets/drops/moeda.png'
import dPile from './assets/drops/pilha-moedas.png'
import dRepair from './assets/drops/reparo.png'
import dPower from './assets/drops/power-up-tiro.png'
import dBomb from './assets/drops/bomba.png'
import dShield from './assets/drops/escudo.png'
import dChest from './assets/drops/bau-suprimentos.png'
import dCore from './assets/drops/nucleo-energia.png'
import dXp from './assets/drops/estrela-xp.png'
import { unlockAudio, syncAudio, playSfx, playVoice, toggleMute, isMuted } from './audio.js'
import { RADIO, WHO } from './radio.js'
import { XP_TABLE, xpForRun, levelFromXp, levelProgress, powerOf, dronePower, crystalPower, COIN } from './economy.js'
import { cloud, submitRun, chooseCloudPlane, buyCloudPlane, buyCloudDrone, chooseCloudDrone, claimCloudDaily, claimCloudWeekly, claimCloudDailyMission, claimCloudDailyBonus, claimCloudCrystalWelcome, fuseCloudCrystal, equipCloudCrystal, unequipCloudCrystal, saveStory as saveCloudStory } from './cloud.js'
import { CHAPTERS, CARDS, AMBIENT, AMBIENT_A_CADA, CARD_ORDER, MISSIONS } from './story.js'
const PL_URLS=[pl0,pl1,pl2,pl3],BOSS_URLS=[boss1,boss2,boss3,boss4,boss5,boss6,boss7],BG_URLS=[bg1,bg2,bg3,bg4,bg5,bg6,bg7]
const C=document.getElementById('c'),X=C.getContext('2d'),W=480,H=854;C.width=W*2;C.height=H*2;
let sc=1;function fit(){sc=Math.min(innerWidth/W,innerHeight/H);C.style.width=W*sc+'px';C.style.height=H*sc+'px'}
addEventListener('resize',fit);fit();
let hi=0;try{hi=+localStorage.getItem('tf_hi')||0}catch(e){}
const keys={};let mode='title',S,P,bgY=0,E=[],PB=[],EB=[],PU=[],PT=[],EX=[],FT=[];
const clouds=Array.from({length:7},()=>({x:Math.random()*W,y:Math.random()*H,s:30+Math.random()*50}));
const ld=s=>{const i=new Image();i.src=s;return i};
const PLIMG=PL_URLS.map(ld),BOSSIMG=BOSS_URLS.map(ld);
const BOSSDRAW=[[250,187],[185,300],[270,256],[262,283],[258,284],[265,275],[262,281]],bossIdx=st=>(st-1)%BOSSDRAW.length,bossHold=st=>Math.max(165,66+BOSSDRAW[bossIdx(st)][1]/2);
const PLANES=[{id:'comum',nome:'Comum',cor:'#9aa5b1',bc:'#ffe066',cost:0,lives:3,dmg:1,cd:.13,spd:300},{id:'raro',nome:'Raro',cor:'#3a8dff',bc:'#8fc8ff',cost:3000,lives:3,dmg:1.3,cd:.115,spd:310},{id:'epico',nome:'Épico',cor:'#e0453a',bc:'#ff9a8a',cost:15000,lives:4,dmg:1.7,cd:.105,spd:320},{id:'lendario',nome:'Lendário',cor:'#ffc400',bc:'#7fe6ff',cost:60000,lives:5,dmg:2.2,cd:.09,spd:330}];
let SAVE={coins:0,xp:0,owned:['comum'],sel:0,drones:['comum'],selDrone:'comum'};try{const s=JSON.parse(localStorage.getItem('tf_save'));if(s&&Array.isArray(s.owned))SAVE=Object.assign(SAVE,s)}catch(e){}
if(!(SAVE.sel>=0&&SAVE.sel<PLANES.length))SAVE.sel=0;
if(!Array.isArray(SAVE.drones)||!SAVE.drones.includes('comum'))SAVE.drones=['comum'];if(typeof SAVE.selDrone!='string'||!SAVE.drones.includes(SAVE.selDrone))SAVE.selDrone='comum';
function persist(){try{localStorage.setItem('tf_save',JSON.stringify(SAVE))}catch(e){}}
let bi=SAVE.sel,toast='',toastT=0;
let playIdx=SAVE.sel;
const DRONEIMG=[dr0,dr1,dr2,dr3].map(ld),DRONE_LV=7,BASE_IMG=ld(baseUrl),FIGHTERS=[fa1,fa2,fa3].map(ld),BOMBERS=[bo1,bo2].map(ld),EXIMG=ld(exUrl);
const DROPIMG={xp:ld(dXp),coin:ld(dCoin),pile:ld(dPile),repair:ld(dRepair),power:ld(dPower),bomb:ld(dBomb),shield:ld(dShield),chest:ld(dChest),core:ld(dCore)};
const CRYIMG={};for(const [p,u] of Object.entries(import.meta.glob('./assets/cristais/*.png',{eager:true,import:'default'})))CRYIMG[p.split('/').pop().replace('.png','')]=ld(u);
const LVL_IMGS=Object.entries(import.meta.glob('./assets/levels/nivel-*.png',{eager:true,import:'default'})).sort((a,b)=>a[0].localeCompare(b[0])).map(e=>ld(e[1]));
const DSZ={coin:30,pile:42,repair:38,power:38,bomb:38,shield:38,chest:60,core:38};
const CMD={bomb:{x:W-100,y:H-120,r:31},R:70,sr:22};
CMD.skills=[180,120,60,0].map(a=>({x:CMD.bomb.x+CMD.R*Math.cos(a*Math.PI/180),y:CMD.bomb.y-CMD.R*Math.sin(a*Math.PI/180),r:CMD.sr}));
const SKILLS=[{id:'laser',nome:'Laser concentrado',lv:2,cost:40,cd:2,impl:1},{id:'squad',nome:'Esquadrão de apoio',lv:5,cost:55,cd:3,dur:8,impl:1},{id:'emp',nome:'Pulso EMP',lv:10,cost:60,cd:3,impl:1},{id:'slow',nome:'Tempo focado',lv:15,cost:50,cd:3,dur:5,impl:1}];
// ===== Tabela de inimigos (vida, armadura, crescimento por fase) e de drops =====
const ENEMY_BASE={0:{hp:2,r:16,vx:70,armor:0,grow:.2},1:{hp:28,r:36,vx:0,armor:.3,grow:.3},2:{hp:450,r:75,vx:0,armor:.5,grow:.6}};
const DROPS={0:{coin:.10,power:.02,repair:.01,shield:.01,bomb:.02,core:.04},1:{coin:.27,pile:.18,power:.14,repair:.08,shield:.06,bomb:.07,core:.10}};
const enemyStats=k=>{const b=ENEMY_BASE[k];return{hp:b.hp*(1+(S.stage-1)*b.grow),r:b.r,vy:[90+S.stage*8,55,50][k],vx:b.vx,armor:b.armor}};

const logged=()=>!!(cloud.user&&cloud.state);
const coinsNow=()=>logged()?cloud.state.coins:SAVE.coins;
const ownsId=id=>logged()?cloud.state.owned.includes(id):SAVE.owned.includes(id);
const selId=()=>logged()?cloud.state.selected:PLANES[SAVE.sel].id;
const DRONES=[{id:'comum',nome:'Comum',cost:0,dmg:.5,cd:.34},{id:'raro',nome:'Raro',cost:2000,dmg:.6,cd:.3},{id:'epico',nome:'Épico',cost:10000,dmg:.75,cd:.26},{id:'lendario',nome:'Lendário',cost:40000,dmg:1,cd:.22}];
const ownsDrone=id=>id=='comum'||(logged()?(cloud.state.drones||[]).includes(id):SAVE.drones.includes(id));
const selDroneId=()=>{const id=logged()?(cloud.state.selected_drone||'comum'):SAVE.selDrone;return ownsDrone(id)?id:'comum'};
const totalPower=p=>{const fx=cryFx(),q=fx.life?{...p,lives:p.lives+1}:p;return crystalPower(powerOf(q)+(lvlNow()>=DRONE_LV?dronePower(DRONES[droneIdx()],p):0),fx.b)};
const cryBonus=c=>{if(!logged()||!crOpen())return 0;const s=crState(),r=s.slots[c];return r?(s.cfg.bonus[r]||0):0};
const cryFx=()=>{const b={vermelho:cryBonus('vermelho'),azul:cryBonus('azul'),amarelo:cryBonus('amarelo'),verde:cryBonus('verde')};
 return{b,dm:1+b.vermelho,sh:1+b.azul,en:1+b.amarelo,cd:1-b.amarelo,life:logged()&&crOpen()&&crState().slots.azul==='lendario'?1:0}};
const droneIdx=()=>Math.max(0,DRONES.findIndex(d=>d.id===selDroneId()));
const mt=()=>S&&S.mis?S.mis.tipo:null;
const xpNow=()=>logged()?cloud.state.xp:SAVE.xp;
// Modo teste (só abre com ?teste=1 na página): nível simulado e lutas direto contra um chefe; nada é salvo nem enviado
const TEST={on:(typeof location!='undefined'&&/[?&]teste=1/.test(location.search))||globalThis.__TESTE===1,lv:0,inf:false,god:false,ph:0};
const BOSS_PH={1:[],2:[.5],3:[.5],4:[.5],5:[.66,.33],6:[.5],7:[.7,.4,.25]};
const lvlNow=()=>TEST.on&&TEST.lv?TEST.lv:logged()?cloud.state.level:levelFromXp(SAVE.xp);
const selIdx=()=>Math.max(0,PLANES.findIndex(p=>p.id===selId()));
const fm=n=>n.toLocaleString('pt-BR');
let pendingLv=0,lvShow=1,Q=[],pendingCards=[],RAD=null,RADCD={};
const errMsg=e=>e&&e.includes('too_fast')?'Aguarde alguns segundos entre as partidas.':e&&e.includes('implausible')?'O servidor recusou esta pontuação.':'Verifique a conexão e tente de novo.';
addEventListener('tf-cloud',()=>{const i=PLANES.findIndex(p=>p.id===selId());bi=i>=0?i:0});
function reset(){paused=0;RAD=null;S={t:0,kills:{caca:0,bomb:0},bosses:0,lost:0,bombsUsed:0,leaks:0,coins:0,flash:0,stage:1,sp:1,sm:6,bt:40,boss:null,tr:{t:2.8,done:true},t0:performance.now(),sync:''};const pl=PLANES[playIdx],fx=cryFx();P={fx,maxL:pl.lives+fx.life,x:W/2,y:H-110,lives:pl.lives+fx.life,inv:2,cd:0,level:1,pl,bombs:1,shield:0,energy:50,laser:0,scd:[0,0,0,0]};P.drone=lvlNow()>=DRONE_LV?{x:P.x+52,y:P.y+14,cd:.3,t:droneIdx()}:null;E=[];PB=[];EB=[];PU=[];PT=[];EX=[];FT=[]}
function plane(x,y,s,c1,c2,down){X.save();X.translate(x,y);if(down)X.scale(1,-1);X.scale(s,s);
X.fillStyle=c2;X.beginPath();X.moveTo(0,-14);X.lineTo(22,6);X.lineTo(22,11);X.lineTo(0,5);X.lineTo(-22,11);X.lineTo(-22,6);X.closePath();X.fill();
X.fillRect(-9,12,18,3);X.fillStyle=c1;X.beginPath();X.ellipse(0,0,5,16,0,0,7);X.fill();
X.fillStyle='#bfe6ff';X.beginPath();X.ellipse(0,-3,2.5,4,0,0,7);X.fill();X.restore()}
function bomber(x,y,s,f){X.save();X.translate(x,y);X.scale(s,-s);
X.fillStyle=f?'#fff':'#7a8a4a';X.fillRect(-52,-8,104,22);
X.fillStyle=f?'#fff':'#5d6b38';X.beginPath();X.ellipse(0,0,10,42,0,0,7);X.fill();
X.fillRect(-18,30,36,6);
X.fillStyle=f?'#fff':'#c0392b';X.beginPath();X.arc(-38,3,5,0,7);X.arc(38,3,5,0,7);X.fill();
X.fillStyle=f?'#fff':'#333';X.fillRect(-30,-14,8,10);X.fillRect(22,-14,8,10);
X.fillStyle='#bfe6ff';X.beginPath();X.ellipse(0,-22,4,7,0,0,7);X.fill();X.restore()}
function boom(x,y,n,c){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=40+Math.random()*180;PT.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.4+Math.random()*.4,c:c||(Math.random()<.5?'#ffb000':'#ff4a1c')})}}
function shoot(){const o={1:[[0,0]],2:[[-8,0],[8,0]],3:[[0,0],[-10,-90],[10,90]],4:[[-8,0],[8,0],[-14,-110],[14,110]],5:[[0,0],[-10,-70],[10,70],[-16,-160],[16,160]]}[P.level];
o.forEach(a=>PB.push({x:P.x+a[0],y:P.y-18,vx:a[1],vy:-640,d:P.pl.dmg*P.fx.dm}))}
function addE(k,x,y,ph,v){const d=enemyStats(k);
const e={k,x,y,v:v??Math.floor(Math.random()*(k==0?3:2)),ph:ph||0,hp:d.hp,max:d.hp,armor:d.armor,r:d.r,vy:d.vy,vx:d.vx,cd:1+Math.random()*2,f:0};if(k==2)e.hy=bossHold(S.stage);E.push(e);return e}
const spdM=()=>S.inf?(1+Math.min(.4,Math.max(0,S.wave-9)*.015))*Math.min(1.15,Math.max(.85,S.adapt||1)):1;
function aim(e,sp){sp*=spdM();const a=Math.atan2(P.y-e.y,P.x-e.x);EB.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp})}
function ring(e,n,sp,off){for(let i=0;i<n;i++){const a=off+i*6.283/n;EB.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp})}}
function explode(e){if(e.k==2){for(let i=0;i<7;i++)EX.push({x:e.x+(Math.random()-.5)*160,y:e.y+(Math.random()-.5)*110,t:-i*.12,s:150+Math.random()*90})}else EX.push({x:e.x,y:e.y,t:0,s:e.k?140:72})}
function rollDrop(k){const t=DROPS[k];if(!t)return null;let r=Math.random();for(const id in t){r-=t[id];if(r<0)return id}return null}
function dropFrom(e){if(e.k==2){PU.push({x:e.x,y:e.y,t:'chest'},{x:e.x-52,y:e.y+10,t:'pile'},{x:e.x+52,y:e.y+10,t:'pile'});return}const t=rollDrop(e.k);if(t)PU.push({x:e.x,y:e.y,t})}
function ft(s,x,y,c){FT.push({s,x,y,c,t:0})}
function pickup(p){const x=P.x,y=P.y-34;
 if(p.t=='coin'){S.coins+=COIN.coin;ft('+'+COIN.coin,x,y,'#ffd23f')}
 else if(p.t=='pile'){S.coins+=COIN.pile;ft('+'+COIN.pile,x,y,'#ffd23f')}
 else if(p.t=='repair'){if(P.lives<P.maxL){P.lives++;ft('VIDA +1',x,y,'#7CFC9A')}else ft('VIDA CHEIA',x,y,'#7CFC9A')}
 else if(p.t=='power'){if(P.level<5){P.level++;ft('TIRO +1',x,y,'#ff9a8a')}else ft('TIRO MÁX',x,y,'#ff9a8a')}
 else if(p.t=='shield'){P.shield=6*P.fx.sh;ft('ESCUDO',x,y,'#8fc8ff')}
 else if(p.t=='bomb'){if(P.bombs<3){P.bombs++;ft('BOMBA +1',x,y,'#ffb36b')}else ft('BOMBAS CHEIAS',x,y,'#ffb36b')}
 else if(p.t=='core'){P.energy=Math.min(100,P.energy+25);ft('ENERGIA +25',x,y,'#7fe6ff')}
 else if(p.t=='chest'){S.coins+=COIN.chest;if(P.bombs<3)P.bombs++;if(P.lives<P.maxL)P.lives++;ft('BAÚ!  +'+COIN.chest,x,y,'#ffd23f')}}
function skillState(i){const s=SKILLS[i];if(!s.impl)return 'soon';if(lvlNow()<s.lv)return 'locked';if(P.scd[i]>0)return 'cd';if(P.energy<s.cost)return 'charging';return 'ready'}
function useSkill(i){if(mode!='play'||(S.tr&&S.tr.t>2))return;const s=SKILLS[i],st=skillState(i),x=P.x,y=P.y-40;
 if(st=='soon')ft('EM BREVE',x,y,'#9fb0c8');else if(st=='locked')ft('NÍVEL '+s.lv,x,y,'#9fb0c8');else if(st=='charging')ft('SEM ENERGIA',x,y,'#8fc8ff');
 else if(st=='ready'){P.energy-=s.cost;P.scd[i]=s.cd*P.fx.cd;if(s.id=='laser'){P.laser=2.5;ft('LASER!',x,y,'#7fe6ff')}else if(s.id=='squad'){P.scd[i]=s.cd*P.fx.cd+s.dur;P.squad={t:s.dur,w:[-90,90].map(o=>({o,x:Math.max(24,Math.min(W-24,P.x+o)),y:H+50,cd:.1}))};ft('ESQUADRÃO!',x,y,'#8fc8ff')}else if(s.id=='emp')usePulse();else if(s.id=='slow'){P.scd[i]=s.cd*P.fx.cd+s.dur;P.slow=s.dur;ft('TEMPO FOCADO!',x,y,'#b9a8ff')}}}
function usePulse(){EB=[];S.beams=[];S.bq=[];S.emp={t:0,x:P.x,y:P.y};S.flash=.12;ft('PULSO EMP!',P.x,P.y-40,'#7fe6ff');for(const e of E){if(e.k==2){e.hp-=e.max*.02;e.f=.12;e.cd=Math.max(e.cd,0)+1.5;e.dash=null;if(e.hp<=0)kill(e)}else e.stun=2.5}}
function cmdTap(lx,ly){const b=CMD.bomb;if(Math.hypot(lx-b.x,ly-b.y)<b.r+8){useBomb();return true}
 for(let i=0;i<4;i++){const c=CMD.skills[i];if(Math.hypot(lx-c.x,ly-c.y)<c.r+8){useSkill(i);return true}}return false}
function useBomb(){if(mode!='play'||P.bombs<=0||(S.tr&&S.tr.t>2))return;P.bombs--;S.bombsUsed++;EB=[];S.flash=.4;playSfx('bomba');
 EX.push({x:W/2,y:H/2,t:0,s:460});for(let i=0;i<5;i++)EX.push({x:60+Math.random()*(W-120),y:80+Math.random()*(H-220),t:-i*.07,s:120+Math.random()*80});
 for(const e of E.slice()){if(e.y>-30){e.hp-=e.k==2?40:e.k==1?40:99;e.f=.1;if(e.hp<=0)kill(e)}}}
function kill(e){boom(e.x,e.y,e.k?14:6);explode(e);if(e.k==0){S.kills.caca++;P.energy=Math.min(100,P.energy+1)}else if(e.k==1){S.kills.bomb++;P.energy=Math.min(100,P.energy+6)}else{S.bosses++;P.energy=Math.min(100,P.energy+15)}
dropFrom(e);if(e.k==2){S.boss=null;S.bq=[];S.beams=[];if(S.story)winMission();else{S.tr={t:0,done:false};EB=[]}}
E.splice(E.indexOf(e),1)}
function hurt(){if(P.inv>0||P.shield>0)return;boom(P.x,P.y,40,'#9fd8ff');EX.push({x:P.x,y:P.y,t:0,s:96});P.lives--;S.lost++;if(S.inf){S.adapt=Math.max(.7,(S.adapt||1)-.15);S.hurtW=1;S.cleanW=0}P.inv=2*P.fx.sh;P.level=Math.max(1,P.level-1);EB=[];
if(P.lives==1)radio('G06');if(P.lives<=0)endRun(false)}
// ===== Chefes: biblioteca de padrões, fases por vida e comportamentos =====
const bsc=()=>1+Math.min(.5,(S.stage-1)*.06)+Math.floor((S.stage-1)/7)*.15;
function bq(t,fn){(S.bq||(S.bq=[])).push({t,fn})}
function bshot(x,y,a,sp){EB.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp})}
function pFan(e,n,spread,sp,ox=0,oy=0){const a0=Math.atan2(P.y-(e.y+oy),P.x-(e.x+ox));for(let i=0;i<n;i++)bshot(e.x+ox,e.y+oy,a0+(n>1?(i/(n-1)-.5)*spread:0),sp)}
function pBurst(e,n,iv,sp,ox){for(let i=0;i<n;i++)bq(i*iv,()=>{if(!E.includes(e))return;for(const o of ox)bshot(e.x+o,e.y+30,Math.atan2(P.y-(e.y+30),P.x-(e.x+o)),sp)})}
function pSpiral(e,n,iv,sp,step,arms=1){const o=S.t;for(let i=0;i<n;i++)bq(i*iv,()=>{if(!E.includes(e))return;for(let j=0;j<arms;j++)bshot(e.x,e.y,o+i*step+j*6.283/arms,sp)})}
function pWall(e,sp,gapX,gapW,step=30){for(let x=20;x<=W-20;x+=step)if(Math.abs(x-gapX)>gapW/2)EB.push({x,y:e.y+40,vx:0,vy:sp})}
function pBeam(x,warn,dur,w=34){(S.beams||(S.beams=[])).push({x,t:-warn,dur,w})}
function pRingGap(e,n,sp,gapA,gapW){for(let i=0;i<n;i++){const a=i*6.283/n;let d=Math.atan2(Math.sin(a-gapA),Math.cos(a-gapA));if(Math.abs(d)>gapW/2)bshot(e.x,e.y,a,sp)}}
function pMissile(e,ox,sp,hm){EB.push({x:e.x+ox,y:e.y+30,vx:0,vy:sp,hm,m:1})}
function bossPhase(e,th){const f=e.hp/e.max;let p=0;for(const t of th)if(f<=t)p++;if(p!=(e.ph0||0)){e.ph0=p;EB=[];S.bq=[];S.beams=[];S.flash=.25;e.cd=1.6;e.dash=null;ft(p==th.length&&e.lastLabel?e.lastLabel:'FASE '+(p+1),W/2,H/2-70,'#ff9a8a')}return p}
function bossClassic(e){e.x=W/2+Math.sin(S.t*.8)*80;
 if(e.cd<=0){if(Math.random()<.5)ring(e,14,150,S.t);else for(let i=-3;i<=3;i++){const a=Math.atan2(P.y-e.y,P.x-e.x)+i*.18;EB.push({x:e.x,y:e.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220})}e.cd=1.2}}
// Chefe 2 (Caçador): rajadas miradas dos dois canhões e, na fase 2, investidas avisadas
function bossHunter(e,dt){const ph=bossPhase(e,[.5]),k=bsc(),sp=Math.min(1.3,k);
 if(e.dash){const d=e.dash;d.t+=dt;if(d.t>=d.warn){const dx=d.x-e.x;e.x+=Math.sign(dx)*Math.min(Math.abs(dx),760*dt);if(Math.abs(d.x-e.x)<2){e.dash=null;pBurst(e,5,.09,250*sp,[-34,34]);e.cd=1.2}}return}
 e.x+=(W/2+Math.sin(S.t*.9)*110-e.x)*Math.min(1,2*dt);
 if(ph&&S.t>=(e.dn||0)){e.dn=S.t+6.5/k;e.dash={x:Math.max(70,Math.min(W-70,P.x)),t:0,warn:.9};return}
 if(e.cd<=0){e.alt=!e.alt;if(e.alt)pBurst(e,3+2*ph,.11,230*sp,[-34,34]);else pFan(e,5+2*ph,.9,200*sp,0,30);e.cd=(ph?1.25:1.7)/k}}
// Chefe 3 (Aranha): espirais giratórias, leques curtos das garras e pulsos em anel
function bossSpider(e,dt){const ph=bossPhase(e,[.5]),k=bsc(),sp=Math.min(1.3,k);
 e.x+=(W/2+Math.sin(S.t*.6)*130-e.x)*Math.min(1,1.5*dt);
 if(e.cd>0)return;
 e.st=((e.st||0)+1)%3;
 if(e.st==1){const n=ph?18:14,iv=ph?.08:.09;pSpiral(e,n,iv,140*sp,ph?.5:.45,ph?3:2);e.cd=Math.max(n*iv+.4,(ph?1.9:2.2)/k)}
 else if(e.st==2){for(const o of[-60,60])pFan(e,ph?5:3,.55,210*sp,o,20);e.cd=(ph?1.4:1.8)/k}
 else{ring(e,ph?18:12,130*sp,S.t);e.cd=(ph?1.3:1.7)/k}}
// Chefe 4 (Artilharia): cortinas de tiros com brecha, metralhadora e mísseis lentos que seguem o jogador
function bossGunship(e,dt){const ph=bossPhase(e,[.5]),k=bsc(),sp=Math.min(1.3,k);
 e.x+=(W/2+Math.sin(S.t*.5)*90-e.x)*Math.min(1,1.5*dt);
 if(e.cd>0)return;
 e.st=((e.st||0)+1)%3;
 if(e.st==1){const gw=ph?96:112,gx=70+Math.random()*(W-140);pWall(e,150*sp,gx,gw);if(ph)bq(.9,()=>{if(E.includes(e))pWall(e,150*sp,Math.max(70,Math.min(W-70,gx+(Math.random()<.5?-1:1)*110)),gw)});e.cd=2.6/k}
 else if(e.st==2){pBurst(e,ph?12:8,.08,250*sp,[-40,40]);e.cd=(ph?1.9:2.2)/k}
 else{const n=ph?4:2;for(let i=0;i<n;i++)bq(i*.45,()=>{if(E.includes(e))for(const o of[-70,70])pMissile(e,o,95,2.2)});e.cd=(ph?3:3.2)/k}}
// Chefe 5 (Orbital): anéis de tiros com brecha giratória e lasers com aviso (3 fases)
function bossOrbital(e,dt){const ph=bossPhase(e,[.66,.33]),k=bsc(),sp=Math.min(1.3,k);
 e.x+=(W/2+Math.sin(S.t*.7)*100-e.x)*Math.min(1,1.5*dt);
 if(e.cd>0)return;
 e.st=((e.st||0)+1)%2;
 if(e.st==1){const rings=3+ph,gw=[.8,.65,.5][ph],a0=Math.random()*6.283,dir=Math.random()<.5?1:-1;
  for(let i=0;i<rings;i++)bq(i*.5/Math.min(1.3,k),()=>{if(E.includes(e))pRingGap(e,36,125*sp,a0+dir*i*.6,gw)});
  e.cd=(rings*.5+1.3)/k}
 else{if(ph==0){pFan(e,5,.7,200*sp,0,20);e.cd=1.6/k}
  else{const x=Math.max(50,Math.min(W-50,P.x));pBeam(x,.9,.45);if(ph==2)bq(.5,()=>{if(E.includes(e)){const x2=Math.max(50,Math.min(W-50,P.x+(P.x<W/2?170:-170)));pBeam(x2,.9,.45)}});pFan(e,5+ph,.7,200*sp,0,20);e.cd=(ph==2?2.7:2.3)/k}}}
// Chefe 6 (Torres): três cúpulas atiram em sequência, pulsos em leque e caças de apoio
function bossTowers(e,dt){const ph=bossPhase(e,[.5]),k=bsc(),sp=Math.min(1.3,k);
 e.x+=(W/2+Math.sin(S.t*.55)*80-e.x)*Math.min(1,1.5*dt);
 if(e.cd>0)return;
 e.st=((e.st||0)+1)%3;
 if(e.st==1){[-90,0,90].forEach((o,i)=>bq(i*.35,()=>{if(E.includes(e))pBurst(e,ph?6:4,.08,240*sp,[o])}));e.cd=(ph?2.2:2.5)/k}
 else if(e.st==2){for(const o of[-90,0,90])pFan(e,ph?7:5,.9,190*sp,o,30);e.cd=(ph?1.5:1.9)/k}
 else{const n=ph?3:2,alive=E.filter(x=>x.k==0).length;for(let i=0;i<n&&alive+i<4;i++)addE(0,60+(i+.5)*(W-120)/n,-20,Math.random()*6);pBurst(e,3,.12,230*sp,[0]);e.cd=(ph?2.2:2.6)/k}}
// Chefe 7 (final): combina os padrões dos anteriores, tiros em curva e fúria abaixo de 25% de vida
function pCurve(e,sp){for(let i=0;i<5;i++)bq(i*.12,()=>{if(!E.includes(e))return;for(const s of[-1,1]){const a=1.571-s*.6;EB.push({x:e.x+s*110,y:e.y+20,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,w:s*1,cl:1.6})}})}
function bossFinal(e,dt){e.lastLabel='FÚRIA!';const ph=bossPhase(e,[.7,.4,.25]),k=bsc()*(ph==3?1.25:1),sp=Math.min(1.35,k);
 e.x+=(W/2+Math.sin(S.t*.8)*120-e.x)*Math.min(1,1.8*dt);
 if(e.cd>0)return;
 const A={curve:()=>{pCurve(e,170*sp);return 1.9},ring:()=>{const a0=Math.random()*6.283,d=Math.random()<.5?1:-1;for(let i=0;i<3;i++)bq(i*.5,()=>{if(E.includes(e))pRingGap(e,36,125*sp,a0+d*i*.6,.6)});return 2.6},
  wall:()=>{const gx=70+Math.random()*(W-140);pWall(e,150*sp,gx,92);return 2.4},burst:()=>{pBurst(e,6,.09,250*sp,[-34,34]);return 1.7},
  beam:()=>{pBeam(Math.max(50,Math.min(W-50,P.x)),.9,.45);if(ph==3)bq(.5,()=>{if(E.includes(e))pBeam(Math.max(50,Math.min(W-50,P.x+(P.x<W/2?170:-170))),.9,.45)});return 2.6},
  spiral:()=>{pSpiral(e,16,.08,140*sp,.5,3);return 2.0}};
 const L=[['curve','ring'],['curve','ring','wall','burst'],['curve','wall','beam','spiral','ring','burst'],['curve','beam','wall','spiral','ring','burst']][ph];
 e.st=((e.st||0)+1)%L.length;e.atk=L[e.st];e.cd=A[e.atk]()/k}
const BOSS_AI=[bossClassic,bossHunter,bossSpider,bossGunship,bossOrbital,bossTowers,bossFinal];
function update(dt){if(S.test){if(TEST.inf)P.energy=100;if(TEST.god)P.inv=Math.max(P.inv,1)}const edt=dt*(P.slow>0?.4:1);if(P.slow>0)P.slow-=dt;S.t+=dt;bgY+=60*edt;
if(S.tr){const T=S.tr;T.t+=dt;if(T.t>=2.8&&!T.done){T.done=true;S.stage++;S.bt=40;S.bq=[];S.beams=[];E=[];PB=[];EB=[];PU=[];PT=[];EX=[];FT=[];P.x=W/2;P.y=H-110}if(T.t>=4.2)S.tr=null}
const dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);
P.x=Math.max(20,Math.min(W-20,P.x+dx*P.pl.spd*dt));P.y=Math.max(40,Math.min(H-30,P.y+dy*P.pl.spd*dt));
if(!S.r1&&!S.tr){S.r1=1;radio(S.mis&&S.mis.r.inicio||'G01')}
if(S.r8t&&S.t>=S.r8t){S.r8t=0;if(S.boss)radio('G08')}
if(S.boss&&S.boss.hp>0){const f=S.boss.hp/S.boss.max;if(f<=.5&&!S.r9){S.r9=1;radio('G09')}if(f<=.15&&!S.r10){S.r10=1;radio('G10')}}
if(S.mis&&S.mis.tipo=='abates'&&!S.victory&&mode=='play'){const k=S.kills.caca,a=S.mis.alvo.caca;if(k>=a/2&&!S.rh){S.rh=1;radio(S.mis.r.meio)}if(k>=a-5&&!S.rf){S.rf=1;radio(S.mis.r.falta)}if(k>=a)winMission()}
if(S.mis&&S.mis.tipo=='defesa'&&!S.victory&&mode=='play'){const k=S.kills.bomb,a=S.mis.alvo.bombardeiro;if(k>=a/2&&!S.rh){S.rh=1;radio(S.mis.r.meio)}if(k>=a-1&&!S.rf){S.rf=1;radio(S.mis.r.falta)}if(k>=a)winMission()}
if(S.inf&&mode=='play')waves(edt);
if(S.victory){S.vt+=dt;if(S.vt>1.9){S.victory=false;endRun(true);return}}
if(P.drone){const D=P.drone,tx=P.x<W-80?P.x+52:P.x-52;D.x+=(tx-D.x)*Math.min(1,8*dt);D.y+=(P.y+14+Math.sin(S.t*3)*3-D.y)*Math.min(1,8*dt);D.cd-=dt;if(D.cd<=0&&!(S.tr&&S.tr.t>2)&&mode=='play'){PB.push({x:D.x,y:D.y-14,vx:0,vy:-640,d:P.pl.dmg*DRONES[D.t].dmg*P.fx.dm});D.cd=DRONES[D.t].cd}}
if(S.emp){S.emp.t+=dt;if(S.emp.t>.6)S.emp=null}
if(P.squad){const q=P.squad;q.t-=dt;for(const a of q.w){const tx=Math.max(24,Math.min(W-24,P.x+a.o)),ty=q.t>.8?P.y+30:H+90;a.x+=(tx-a.x)*Math.min(1,6*dt);a.y+=(ty-a.y)*Math.min(1,(q.t>.8?5:3)*dt);a.cd-=dt;if(a.cd<=0&&q.t>.8&&a.y<H-10&&!(S.tr&&S.tr.t>2)&&mode=='play'){PB.push({x:a.x,y:a.y-18,vx:0,vy:-640,d:P.pl.dmg*.6*P.fx.dm});a.cd=.22}}if(q.t<=0)P.squad=null}
P.inv-=dt;P.cd-=dt;if(S.tr)P.inv=Math.max(P.inv,.1);if(P.cd<=0&&!(S.tr&&S.tr.t>2)){shoot();P.cd=P.pl.cd}
S.sp-=edt;if(S.sp<=0&&!S.boss&&!S.tr&&!S.inf&&mt()!='defesa'){S.sp=Math.max(1.3,3-S.stage*.25);const x0=70+Math.random()*(W-140),n=5,ph=Math.random()*6,fv=Math.floor(Math.random()*3);
for(let i=0;i<n;i++)addE(0,x0+(i-2)*38,-20-Math.abs(i-2)*34,ph,fv)}
S.sm-=edt;if(S.sm<=0&&!S.boss&&!S.tr&&!S.inf&&mt()!='abates'){S.sm=mt()=='defesa'?4.2:Math.max(4,8-S.stage);const eb=addE(1,70+Math.random()*(W-140),-50);if(mt()=='defesa')eb.press=1}
S.bt-=edt;if(S.bt<=0&&!S.boss&&!S.tr&&!S.inf){S.boss=addE(2,W/2,-120);S.bossT0=S.t;radio('G07');S.r8t=S.t+3.6;S.r9=0;S.r10=0}
for(const e of E.slice()){e.f-=edt;e.cd-=edt;if(e.stun>0){e.stun-=edt;continue}
if(e.k==0){if(e.zig){e.y+=e.vy*1.15*edt;e.x=Math.max(20,Math.min(W-20,e.x+Math.sin(S.t*4.5+e.ph)*e.vx*2.4*edt))}else{e.y+=e.vy*edt;e.x+=Math.sin(S.t*2+e.ph)*e.vx*edt}if(e.cd<=0&&e.y>0&&e.y<H*.6){aim(e,170);e.cd=3+Math.random()*3}}
else if(e.k==1){if(e.press){e.y+=38*edt;e.x=Math.max(40,Math.min(W-40,e.x+Math.sin(S.t+e.ph)*40*edt))}else if(e.y<150)e.y+=e.vy*edt;else{e.x+=Math.sin(S.t+e.ph)*50*edt;e.y+=12*edt}
if(e.cd<=0&&e.y>0){for(let i=-1;i<=1;i++){const a=Math.atan2(P.y-e.y,P.x-e.x)+i*.25;EB.push({x:e.x,y:e.y,vx:Math.cos(a)*190*spdM(),vy:Math.sin(a)*190*spdM()})}e.cd=1.7}}
else{if(e.y<e.hy)e.y+=e.vy*edt;else(BOSS_AI[bossIdx(S.stage)]||bossClassic)(e,edt)}
if(e.press&&e.y>H+10){S.leaks++;E.splice(E.indexOf(e),1);leak()}else if(e.y>H+90)E.splice(E.indexOf(e),1)}
P.energy=Math.min(100,P.energy+1.5*P.fx.en*dt);for(let i=0;i<4;i++)P.scd[i]=Math.max(0,P.scd[i]-dt);
if(P.laser>0){P.laser-=dt;const dps=50*P.pl.dmg*P.fx.dm;for(const e of E.slice()){if(e.y<P.y&&e.y>-40&&Math.abs(e.x-P.x)<e.r+16){e.hp-=dps*(1-(e.armor||0)*.5)*dt;e.f=.06;if(e.hp<=0)kill(e)}}EB=EB.filter(b=>!(b.y<P.y&&Math.abs(b.x-P.x)<16))}
if(S.bq&&S.bq.length){for(const q of S.bq)q.t-=edt;const due=S.bq.filter(q=>q.t<=0);S.bq=S.bq.filter(q=>q.t>0);for(const q of due)q.fn()}
if(S.beams&&S.beams.length){for(const b of S.beams){b.t+=edt;if(b.t>=0&&b.t<b.dur&&Math.abs(P.x-b.x)<b.w/2+6)hurt()}S.beams=S.beams.filter(b=>b.t<b.dur)}
for(const b of PB){b.x+=b.vx*dt;b.y+=b.vy*dt}PB=PB.filter(b=>b.y>-20&&b.x>-20&&b.x<W+20);
for(const b of PB.slice()){for(const e of E){if(Math.hypot(b.x-e.x,b.y-e.y)<e.r+4){e.hp-=Math.max((b.d||1)*.25,(b.d||1)-(e.armor||0));e.f=.06;PB.splice(PB.indexOf(b),1);if(e.hp<=0)kill(e);break}}}
for(const b of EB){if(b.cl>0){b.cl-=edt;const c=Math.cos(b.w*edt),s=Math.sin(b.w*edt),vx=b.vx*c-b.vy*s;b.vy=b.vx*s+b.vy*c;b.vx=vx}if(b.hm>0){b.hm-=edt;const s=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx);let d=Math.atan2(P.y-b.y,P.x-b.x)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const na=a+Math.max(-1.4*edt,Math.min(1.4*edt,d));b.vx=Math.cos(na)*s;b.vy=Math.sin(na)*s}b.x+=b.vx*edt;b.y+=b.vy*edt}EB=EB.filter(b=>b.y>-20&&b.y<H+20&&b.x>-20&&b.x<W+20);
for(const b of EB.slice())if(Math.hypot(b.x-P.x,b.y-P.y)<(P.shield>0?34:9)){if(P.shield>0)EB.splice(EB.indexOf(b),1);else{hurt();break}}
for(const e of E)if(Math.hypot(e.x-P.x,e.y-P.y)<e.r*.8+8){hurt();break}
for(const p of PU){p.y+=75*dt;if(Math.hypot(p.x-P.x,p.y-P.y)<(p.t=='chest'?36:26)){p.y=H+99;pickup(p)}}
PU=PU.filter(p=>p.y<H+30);
for(const p of PT){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}PT=PT.filter(p=>p.l>0);for(const x of EX)x.t+=dt;EX=EX.filter(x=>x.t<.6);for(const f of FT){f.t+=dt;f.y-=36*dt}FT=FT.filter(f=>f.t<1);P.shield=Math.max(0,P.shield-dt);S.flash=Math.max(0,S.flash-dt)}
function txt(t,x,y,s,c,a){X.font='bold '+s+'px system-ui,sans-serif';X.textAlign=a||'center';X.fillStyle=c||'#fff';X.fillText(t,x,y)}
const BGS=BG_URLS.map(s=>{const i=new Image();i.src=s;return i});
function drawBG(){const im=BGS[(S.stage-1)%BGS.length];if(im.complete&&im.naturalWidth){const Th=W*im.naturalHeight/im.naturalWidth,y0=bgY%Th;for(let i=-1;i<=1;i++)X.drawImage(im,0,y0+i*Th,W,Th+1);X.fillStyle='rgba(0,0,0,.12)';X.fillRect(0,0,W,H)}else{X.fillStyle='#0d4fa8';X.fillRect(0,0,W,H)}}
function sprite(im,x,y,w,flash,rot){if(!im||!im.naturalWidth)return false;const h=w*im.naturalHeight/im.naturalWidth;X.save();X.translate(x,y);if(rot)X.rotate(Math.PI);X.drawImage(im,-w/2,-h/2,w,h);if(flash>0){X.globalCompositeOperation='lighter';X.globalAlpha=.55;X.drawImage(im,-w/2,-h/2,w,h)}X.restore();return true}
function skillIcon(id,x,y,col){X.save();X.translate(x,y);X.strokeStyle=col;X.fillStyle=col;X.lineWidth=2;
 if(id=='laser'){X.beginPath();X.moveTo(3,-11);X.lineTo(-6,2);X.lineTo(-1,2);X.lineTo(-3,11);X.lineTo(6,-3);X.lineTo(1,-3);X.closePath();X.fill()}
 else if(id=='squad'){plane(0,0,.5,col,col,false)}
 else if(id=='emp'){for(const r of [4,8,12]){X.beginPath();X.arc(0,0,r,0,7);X.stroke()}}
 else{X.beginPath();X.moveTo(-7,-10);X.lineTo(7,-10);X.lineTo(0,0);X.lineTo(7,10);X.lineTo(-7,10);X.lineTo(0,0);X.closePath();X.stroke()}
 X.restore()}
function drawCmd(){const t=performance.now()/1000,en=P.energy;
 X.globalAlpha=.9;txt('ENERGIA  '+Math.floor(en),14,H-34,11,'#9fc4ff','left');X.fillStyle='rgba(255,255,255,.18)';X.fillRect(14,H-26,250,10);X.fillStyle=en>=100?'#7fe6ff':'#3a8dff';X.fillRect(14,H-26,250*en/100,10);X.globalAlpha=1;
 for(let i=0;i<4;i++){const s=SKILLS[i],c=CMD.skills[i],st=skillState(i),ok=st=='ready',off=st=='locked'||st=='soon';
  X.beginPath();X.arc(c.x,c.y,c.r,0,7);X.fillStyle='rgba(5,14,34,.82)';X.fill();
  if(st=='charging'||st=='cd'){X.save();X.beginPath();X.arc(c.x,c.y,c.r-1,0,7);X.clip();X.fillStyle='rgba(58,141,255,.45)';const f=st=='cd'?Math.max(0,1-P.scd[i]/(s.cd+(s.dur||0))):Math.min(1,P.energy/s.cost);X.fillRect(c.x-c.r,c.y+c.r-2*c.r*f,2*c.r,2*c.r*f);X.restore()}
  X.lineWidth=ok?3:2;X.strokeStyle=ok?'rgba(255,196,0,'+(.7+.3*Math.sin(t*6))+')':off?'#4a5568':'#4a6a9a';if(off)X.setLineDash([4,3]);X.beginPath();X.arc(c.x,c.y,c.r,0,7);X.stroke();X.setLineDash([]);
  skillIcon(s.id,c.x,c.y,ok?'#ffc400':off?'#6b7a90':'#9fc4ff');
  if(st=='locked')txt('Nv '+s.lv,c.x,c.y+c.r+13,11,'#9fb0c8');else if(st=='soon')txt('em breve',c.x,c.y+c.r+13,11,'#9fb0c8')}
 const b=CMD.bomb,bm=DROPIMG.bomb;X.beginPath();X.arc(b.x,b.y,b.r+4,0,7);X.fillStyle='rgba(5,14,34,.7)';X.fill();X.strokeStyle='rgba(255,154,138,'+(P.bombs>0?.5+.3*Math.sin(t*4):.2)+')';X.lineWidth=3;X.stroke();
 X.globalAlpha=P.bombs>0?1:.35;if(bm.naturalWidth)X.drawImage(bm,b.x-b.r,b.y-b.r,2*b.r,2*b.r*bm.naturalHeight/bm.naturalWidth);X.globalAlpha=1;txt('x'+P.bombs,b.x+b.r-4,b.y+b.r+4,15,'#fff')}
// ===== Pausa e abortar (presentes em qualquer partida) =====
let paused=0;// 0 jogando, 1 menu de pausa, 2 confirmar abortar
const PBT={p:[W/2+42,24,18],a:[W/2+82,24,18]},PM={go:[W/2-110,380,220,52],ab:[W/2-110,450,220,52],yes:[W/2-110,400,220,52],no:[W/2-110,470,220,52]};
const canPause=()=>mode=='play'&&S&&!S.victory&&!(S.tr&&S.tr.t>2&&S.tr.t<3.3);
function setPause(v){if(v&&!paused)S.pauseAt=performance.now();else if(!v&&paused){S.pz=(S.pz||0)+(performance.now()-(S.pauseAt||performance.now()))/1000;S.pauseAt=0;drag=null}paused=v}
function abortRun(){if(mode!='play')return;setPause(0);S.abort=true;endRun(false)}
function drawPauseBtns(){if(!canPause())return;for(const k of ['p','a']){const [x,y,r]=PBT[k];X.globalAlpha=.88;X.fillStyle='rgba(5,14,34,.72)';X.beginPath();X.arc(x,y,r,0,7);X.fill();const c=k=='a'?'#ff9a8a':'#9fe3ff';X.strokeStyle=c;X.fillStyle=c;X.lineWidth=2;X.stroke();
 if(k=='p'){X.fillRect(x-5,y-6,3.5,12);X.fillRect(x+1.5,y-6,3.5,12)}else{X.beginPath();X.moveTo(x-5,y-5);X.lineTo(x+5,y+5);X.moveTo(x+5,y-5);X.lineTo(x-5,y+5);X.stroke()}X.globalAlpha=1}}
function drawPauseMenu(){X.fillStyle='rgba(2,8,22,.78)';X.fillRect(0,0,W,H);
 if(paused==1){txt('PAUSADO',W/2,300,40,'#fff');txt('O jogo está parado.',W/2,334,14,'#cfe3ff');btn('CONTINUAR',...PM.go,'#ffc400');btn('ABORTAR PARTIDA',...PM.ab,'#ff9a8a')}
 else{txt('ABORTAR PARTIDA?',W/2,270,30,'#ff9a8a');txt('A partida termina agora como derrota.',W/2,310,14,'#cfe3ff');txt('Moedas e abates já feitos são contados.',W/2,332,14,'#cfe3ff');btn('SIM, ABORTAR',...PM.yes,'#ff9a8a');btn('VOLTAR AO JOGO',...PM.no,'#9fc4ff')}}
function pauseTap(lx,ly){if(paused==1){if(inR(lx,ly,...PM.go))setPause(0);else if(inR(lx,ly,...PM.ab))paused=2}else if(paused==2){if(inR(lx,ly,...PM.yes))abortRun();else if(inR(lx,ly,...PM.no))setPause(0)}}
function drawSnd(){const m=isMuted(),x=W/2,y=24;X.globalAlpha=.88;X.fillStyle='rgba(5,14,34,.72)';X.beginPath();X.arc(x,y,16,0,7);X.fill();const c=m?'#8a99b0':'#9fe3ff';X.strokeStyle=c;X.fillStyle=c;X.lineWidth=2;
 X.beginPath();X.moveTo(x-7,y-3);X.lineTo(x-3,y-3);X.lineTo(x+2,y-8);X.lineTo(x+2,y+8);X.lineTo(x-3,y+3);X.lineTo(x-7,y+3);X.closePath();X.fill();
 if(m){X.beginPath();X.moveTo(x+6,y-5);X.lineTo(x+13,y+5);X.moveTo(x+13,y-5);X.lineTo(x+6,y+5);X.stroke()}else{X.beginPath();X.arc(x+3,y,6,-.9,.9);X.stroke();X.beginPath();X.arc(x+3,y,10,-.9,.9);X.stroke()}
 X.globalAlpha=1}
function audioTick(){syncAudio({music:mode=='play'?(S.boss?'chefe':'combate'):mode=='over'?null:'safe',gun:(mode=='play'&&!paused&&!(S.tr&&S.tr.t>2))?((P.level>=3||P.pl.cd<.11)?'tiro-rapido':'tiro-comum'):null})}
function draw(){X.setTransform(2,0,0,2,0,0);drawBG();
for(const p of PU){const im=DROPIMG[p.t];if(!im||!im.naturalWidth)continue;const w=DSZ[p.t]*(1+.06*Math.sin(S.t*6+p.x)),h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,p.x-w/2,p.y-h/2,w,h)}
for(const e of E){if(e.k==0){if(!sprite(FIGHTERS[e.v],e.x,e.y,56,e.f,1))plane(e.x,e.y,.9,e.f>0?'#fff':'#2e8b57',e.f>0?'#fff':'#1d6a40',true)}
else if(e.k==2&&BOSSIMG[bossIdx(S.stage)]&&sprite(BOSSIMG[bossIdx(S.stage)],e.x,e.y,BOSSDRAW[bossIdx(S.stage)][0],e.f,1)){}
else if(e.k==1&&sprite(BOMBERS[e.v],e.x,e.y,104,e.f,1)){}
else bomber(e.x,e.y,e.k==2?1.7:.75,e.f>0);
if(e.k==2){X.fillStyle='#0008';X.fillRect(60,54,W-120,8);X.fillStyle='#ff4a1c';X.fillRect(60,54,(W-120)*e.hp/e.max,8);if(e.dash&&e.dash.t<e.dash.warn){X.strokeStyle='rgba(255,90,70,'+(.45+.3*Math.sin(S.t*25))+')';X.lineWidth=3;X.setLineDash([10,8]);X.beginPath();X.moveTo(e.dash.x,e.y);X.lineTo(e.dash.x,H);X.stroke();X.setLineDash([])}}}
if(P.slow>0){X.fillStyle='rgba(80,110,255,'+(.1+.03*Math.sin(S.t*6))+')';X.fillRect(0,0,W,H);X.fillStyle='rgba(185,168,255,.9)';X.fillRect(14,H-14,250*Math.min(1,P.slow/5),4)}
if(S.emp){const f=S.emp.t/.6;X.strokeStyle='rgba(127,230,255,'+(1-f)*.9+')';X.lineWidth=10*(1-f)+2;X.beginPath();X.arc(S.emp.x,S.emp.y,40+480*f,0,7);X.stroke();X.strokeStyle='rgba(255,255,255,'+(1-f)*.6+')';X.lineWidth=3;X.beginPath();X.arc(S.emp.x,S.emp.y,30+450*f,0,7);X.stroke()}
for(const e of E)if(e.stun>0){X.strokeStyle='rgba(127,230,255,'+(.55+.35*Math.sin(S.t*30))+')';X.lineWidth=2;X.beginPath();X.arc(e.x,e.y,e.r+4,0,7);X.stroke()}
for(const b of S.beams||[]){if(b.t<0){X.fillStyle='rgba(255,60,40,'+(.12+.1*Math.sin(S.t*30))+')';X.fillRect(b.x-b.w/2,0,b.w,H);X.strokeStyle='rgba(255,90,70,.7)';X.lineWidth=1.5;X.strokeRect(b.x-b.w/2,0,b.w,H)}else{X.fillStyle='rgba(255,70,40,.65)';X.fillRect(b.x-b.w/2,0,b.w,H);X.fillStyle='rgba(255,235,210,.95)';X.fillRect(b.x-b.w/4,0,b.w/2,H)}}
X.fillStyle=P.pl.bc;for(const b of PB)X.fillRect(b.x-2,b.y-9,4,16);
for(const b of EB){const m=b.m;X.fillStyle=m?'#ffb000':'#ff5a36';X.beginPath();X.arc(b.x,b.y,m?7:5,0,7);X.fill();X.fillStyle=m?'#ff3b1c':'#fff';X.beginPath();X.arc(b.x,b.y,m?3.5:2,0,7);X.fill()}
if(mode!='over'&&P.squad){const im=PLIMG[playIdx];if(im.naturalWidth)for(const a of P.squad.w){X.globalAlpha=P.squad.t<1.6&&Math.floor(S.t*10)%2?.45:.92;const w=46,h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,a.x-w/2,a.y-h/2,w,h)}X.globalAlpha=1}
if(mode!='over'&&P.drone){const im=DRONEIMG[P.drone.t];if(im.naturalWidth){const w=40,h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,P.drone.x-w/2,P.drone.y-h/2,w,h)}}
if(mode!='over'&&(P.inv<=0||Math.floor(S.t*12)%2)){const im=PLIMG[playIdx];if(im.naturalWidth){const w=68,h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,P.x-w/2,P.y-h/2,w,h)}}
if(mode=='play'&&P.laser>0){const a=Math.min(1,P.laser*3),w=22+4*Math.sin(S.t*40);X.globalAlpha=.35*a;X.fillStyle='#4fd8ff';X.fillRect(P.x-w,0,w*2,P.y-20);X.globalAlpha=.9*a;X.fillStyle='#bff4ff';X.fillRect(P.x-w*.45,0,w*.9,P.y-20);X.globalAlpha=a;X.fillStyle='#fff';X.fillRect(P.x-2.5,0,5,P.y-20);X.globalAlpha=1}
if(mode=='play'&&P.shield>0&&(P.shield>1.5||Math.floor(S.t*10)%2)){X.beginPath();X.arc(P.x,P.y,38,0,7);X.fillStyle='rgba(80,170,255,.18)';X.fill();X.strokeStyle='rgba(140,210,255,.9)';X.lineWidth=2.5;X.stroke()}
for(const x of EX){if(x.t<0)continue;const f=Math.min(7,Math.floor(x.t/.07));if(EXIMG.naturalWidth)X.drawImage(EXIMG,f*256,0,256,256,x.x-x.s/2,x.y-x.s/2,x.s,x.s)}
for(const p of PT){X.globalAlpha=Math.min(1,p.l*2.5);X.fillStyle=p.c;X.fillRect(p.x-2,p.y-2,4,4)}X.globalAlpha=1;
if(S.flash>0){X.fillStyle='rgba(255,240,200,'+Math.min(.8,S.flash*2)+')';X.fillRect(0,0,W,H)}
for(const f of FT){X.globalAlpha=Math.max(0,1-f.t);txt(f.s,f.x,f.y,15,f.c);X.globalAlpha=1}
{const ci=DROPIMG.coin;if(ci.naturalWidth)X.drawImage(ci,170,38,16,16*ci.naturalHeight/ci.naturalWidth);txt(String(S.coins),192,52,13,'#ffd23f','left')}
if(mode=='play')drawCmd();drawPauseBtns();
drawSnd();drawRadio();drawMis();drawInf();txt('XP  +'+xpForRun(S.kills.caca,S.kills.bomb,S.bosses),14,30,20,'#fff','left');txt('NÍVEL '+lvlNow(),W-14,30,14,'#cfe3ff','right');
txt('FASE '+S.stage+'   ARMA '+P.level,14,52,13,'#cfe3ff','left');for(let i=0;i<P.lives;i++){const im=PLIMG[playIdx];if(im.naturalWidth)X.drawImage(im,W-32-i*26,44,22,22*im.naturalHeight/im.naturalWidth)}
if(S.tr&&mode=='play'){const T=S.tr.t;let r=490;if(T>2&&T<2.8)r=490*(1-(T-2)/.8);else if(T>=2.8&&T<3.3)r=0;else if(T>=3.3)r=490*Math.min(1,(T-3.3)/.9);
if(r<490){X.fillStyle='#000';X.beginPath();X.rect(0,0,W,H);X.arc(W/2,H/2,Math.max(r,0),0,7);X.fill('evenodd')}
if(T>.2&&T<2)txt(S.story?'MISSÃO CUMPRIDA!':'FASE CONCLUÍDA!',W/2,H/2,34,'#ffe066');
if(T>=2.8&&T<4.0){X.globalAlpha=T<3.6?1:(4-T)/.4;txt('FASE '+S.stage,W/2,H/2,48,'#fff');X.globalAlpha=1}}}
function screen(a,b,c){X.fillStyle='#000a';X.fillRect(0,0,W,H);txt(a,W/2,H/2-60,44);txt(b,W/2,H/2-10,20,'#ffe066');txt(c,W/2,H/2+40,15,'#cfe3ff')}
let last=0;function loop(t){audioTick();if(!crWelcomeAsked&&logged()&&cloud.state.level>=CRY_LV&&cloud.state.crystals&&cloud.state.crystals.welcome===false){crWelcomeAsked=true;crWelcome()}if(mode=='title'&&!dailyAsked&&!CARD&&dailyReady()){dailyAsked=true;mode='daily'}if(document.body.dataset.mode!==mode)document.body.dataset.mode=mode;const dt=Math.min(.033,(t-last)/1000||0);last=t;
if(mode=='over')S.ot+=dt;if(mode=='puzzle')pzUpdate(dt);if(mode=='play'&&!paused)update(dt);else if(S&&!paused){bgY+=40*dt}
if(SCENES.includes(mode))drawScene();else draw();if(mode=='play'&&paused)drawPauseMenu();if(mode=='over')drawOver();
requestAnimationFrame(loop)}
const COND={lost0:()=>!S.lost,dur90:()=>S.dur<=90,dur100:()=>S.dur<=100,dur110:()=>S.dur<=110,dur120:()=>S.dur<=120,dur130:()=>S.dur<=130,dur140:()=>S.dur<=140,dur150:()=>S.dur<=150,leak0:()=>!S.leaks,nobomb:()=>!S.bombsUsed,boss60:()=>(S.bossDur||999)<60};
function starsOf(){if(!S.won||!S.mis)return 0;let n=1;for(const c of S.mis.est)if(COND[c[0]]())n++;return n}
function leak(){const m=S.mis,d=m&&m.def||{atingida:'A VILA FOI ATINGIDA!',lk:['C1-02','C1-03'],fim:'C1-05'};ft(d.atingida,W/2,H-150,'#ff8a7a');S.flash=.18;if(d.lk[S.leaks-1])radio(d.lk[S.leaks-1]);if(m&&S.leaks>=m.vida){S.vilaCaiu=true;endRun(false)}}
function winMission(){if(S.victory)return;S.victory=true;S.vt=0;S.tr={t:0,done:true};EB=[];if(S.mis&&S.mis.tipo=='chefe')S.bossDur=S.t-(S.bossT0||S.t);radio(S.mis?S.mis.r.vitoria:(S.story==1?'C1-06':'G11'))}
function endRun(victory){if(mode=='over')return;mode='over';if(!victory&&!S.abort)radio(S.vilaCaiu&&S.mis.def&&S.mis.def.fim||'G05');S.won=!!victory;S.ot=0;S.dur=Math.max((performance.now()-S.t0)/1000-(S.pz||0),S.t);S.xpRun=xpForRun(S.kills.caca,S.kills.bomb,S.bosses);const stg=Math.min(S.stage,S.bosses+1),mid=victory&&S.mid?S.mid:null;S.stars=starsOf();const st=story();
 if(S.test){S.sync='ok';S.res={xp_earned:0,coins_earned:0,level_before:0,level_after:0,level_up:false,mission_reward:null};return}
 if(logged()){S.sync='saving';S.res=null;S.dm0=cloud.dm&&cloud.dm.slots?cloud.dm.slots.map(x=>x.prog>=x.alvo):null;submitRun(S.inf?'infinito':'historia',stg,S.dur,{caca:S.kills.caca,bombardeiro:S.kills.bomb},S.bosses,S.coins,mid,S.inf?S.wave:null).then(r=>{if(r&&!r.error){S.res=r;if(S.inf&&r.new_best)S.newBest=true;S.sync='ok';if(r.level_up)pendingLv=r.level_after}else{S.sync='err';S.err=(r&&r.error)||''}})}
 else{const a=levelFromXp(SAVE.xp);let mr=null;if(mid&&!st.claimed.includes(mid)){const rc=MISSIONS[mid].rec;mr={xp:rc.xp,moedas:rc.moedas,first:true};st.claimed.push(mid)}
  SAVE.xp+=S.xpRun+(mr?mr.xp:0);SAVE.coins+=S.coins+(mr?mr.moedas:0);persist();const b=levelFromXp(SAVE.xp);S.res={xp_earned:S.xpRun,level_before:a,level_after:b,level_up:b>a,coins_earned:S.coins,mission_reward:mr};if(b>a)pendingLv=b}
 if(S.inf&&!logged()&&S.wave>(SAVE.bestWave||0)){SAVE.bestWave=S.wave;persist();S.newBest=true}
 st.since=(st.since||0)+1;
 if(victory&&S.mid)st.stars[S.mid]=Math.max(st.stars[S.mid]||0,S.stars);
 if(victory&&S.story&&(!S.mid||S.mis.ultima)){if(!st.done.includes(S.story))st.done.push(S.story);for(const c of CHAPTERS[S.story-1].encerramento)if(!st.seen.includes(c)&&!pendingCards.includes(c))pendingCards.push(c);if(pendingCards.length)st.since=0}
 if(!pendingCards.length&&st.since>=AMBIENT_A_CADA){const nx=AMBIENT.find(c=>!st.seen.includes(c));if(nx){pendingCards.push(nx);st.since=0}}
 saveStory()}
function start(story,mid){reset();mode='play';if(story){S.story=story;S.stage=CHAPTERS[story-1].cenario;if(mid){S.mid=mid;S.mis=MISSIONS[mid];S.bt=S.mis.tipo=='chefe'?20:1e9;S.sm=S.mis.tipo=='defesa'?1.5:6}}}
function goTitle(){reset();Q=[];if(pendingLv){Q.push({t:'lv',lv:pendingLv});pendingLv=0}for(const c of pendingCards)Q.push({t:'card',id:c});pendingCards=[];showNext()}
function showNext(){const n=Q.shift();if(!n){mode='title';return}if(n.t=='lv'){lvShow=n.lv;mode='levelup';radio(n.lv==2?'G13':'G12')}else openCard(n.id,showNext)}
function drawOver(){X.fillStyle='#000b';X.fillRect(0,0,W,H);const M=!!S.mis,r=S.res;if(S.test)txt('MODO TESTE: nada foi salvo',W/2,H/2-176,14,'#ffb36b');
 txt(S.won?'MISSÃO CUMPRIDA!':S.abort?'PARTIDA ABORTADA':(S.vilaCaiu?(S.mis.def?S.mis.def.caiu:'A VILA CAIU'):'FIM DE JOGO'),W/2,H/2-(M?136:110),S.won?36:42,S.won?'#ffd23f':'#fff');
 if(M){txt(S.mis.nome,W/2,H/2-112,14,'#9fc4ff');for(let i=0;i<3;i++)txt('★',W/2-36+i*36,H/2-80,30,i<(S.stars||0)?'#ffd23f':'#3a4558')}
 if(S.inf){txt('ONDA ALCANÇADA: '+S.wave,W/2,H/2-82,20,'#ffe066');if(S.newBest)txt('NOVO RECORDE!',W/2,H/2-60,14,'#7CFC9A')}
 const yX=H/2-(M?40:50),yC=yX+36,yR=yC+26,yL=M?yR+30:yC+44,yB=yL+12,yN=yB+34,yT=yN+44;
 if(logged()&&S.sync=='saving')txt('Salvando na conta...',W/2,yX,18,'#9fc4ff');
 else if(logged()&&S.sync!='ok'){txt('Não foi possível salvar esta partida.',W/2,yX,16,'#ff8a7a');txt(errMsg(S.err),W/2,yX+26,13,'#cfe3ff')}
 else if(r){txt('+'+r.xp_earned+' XP',W/2,yX,26,'#9fe3ff');txt('+'+r.coins_earned+' moedas',W/2,yC,22,'#ffd23f');
  if(M&&S.won){const mr=r.mission_reward;if(mr&&mr.first)txt('Recompensa da missão: +'+mr.xp+' XP · +'+mr.moedas+' moedas',W/2,yR,14,'#7CFC9A');else txt('Recompensa já recebida nesta missão',W/2,yR,12,'#8a99b0')}
  if(S.inf){const mk=r.marcos||[];if(mk.length){txt('MARCO '+mk.map(m=>'onda '+m.onda).join(' + ')+': +'+mk.reduce((a,m)=>a+m.xp,0)+' XP · +'+mk.reduce((a,m)=>a+m.moedas,0)+' moedas',W/2,yR,13,'#7CFC9A')}else if(r.marcos_hoje&&r.marcos_hoje.length>=3)txt('Marcos de hoje: limite de 3 atingido',W/2,yR,12,'#8a99b0')}
  const pr=levelProgress(xpNow());txt('NÍVEL '+pr.level,W/2,yL,20,'#fff');X.fillStyle='#fff3';X.fillRect(W/2-120,yB-10,240,10);X.fillStyle='#9fe3ff';X.fillRect(W/2-120,yB-10,240*pr.pct,10);
  if(r.cap_hit)txt('Teto diário de ganhos atingido: ganhos reduzidos',W/2,yN,13,'#ffb36b');else if(r.level_up)txt('SUBIU DE NÍVEL!',W/2,yN,16,'#7CFC9A')}
 if(S.ot>.8&&S.sync!='saving')txt('Toque para continuar',W/2,yT,16,'#9fc4ff')
 if(S.sync=='ok'&&S.dm0&&cloud.dm&&cloud.dm.slots){const n=cloud.dm.slots.filter((x,i)=>x.prog>=x.alvo&&!S.dm0[i]).length;if(n)txt(n==1?'Missão diária concluída! Colete na base.':n+' missões diárias concluídas! Colete na base.',W/2,yT+28,14,'#ffc400')}}
// ===== Área segura (base) e telas internas =====
const SX=W/941,SY=H/1672,SCENES=['title','hangar','shop','drones','daily','mech','cristais','dmis','puzzle','teste','missions','levelup','chapters','archive','card','cap'];
const HOT=[
 {id:'hangar',nome:'HANGAR',x:260,y:45,w:430,h:375,ok:1,ly:432},
 {id:'shop',nome:'LOJA',x:55,y:820,w:255,h:210,ok:1,ly:1042},
 {id:'missions',nome:'MISSÕES',x:635,y:495,w:265,h:265,ok:1,ly:772},
 {id:'mech',nome:'MECÂNICA',x:45,y:495,w:275,h:265,ok:1,ly:772},
 {id:'medals',nome:'CONQUISTAS',x:675,y:820,w:225,h:170,ok:0,ly:1002},
 {id:'comms',nome:'COMUNICAÇÕES',x:680,y:1030,w:220,h:230,ok:0,ly:1272}];
let shopConfirm=-1,shopConfirmT=0,busyBuy=false;
const flash=(t,ms=2200)=>{toast=t;toastT=performance.now()+ms};
const inR=(lx,ly,x,y,w,h)=>lx>=x&&lx<=x+w&&ly>=y&&ly<=y+h;
const buyErr=e=>!e?'Erro na compra.':e.includes('insufficient')?'Moedas insuficientes.':e.includes('level_too_low')?'O drone libera no nível 7.':e.includes('already')?'Você já possui este item.':'Não foi possível comprar. Tente de novo.';
function bgScene(a){const im=BASE_IMG;if(im.complete&&im.naturalWidth)X.drawImage(im,0,0,W,H);else{X.fillStyle='#0b1d3a';X.fillRect(0,0,W,H)}if(a){X.fillStyle='rgba(2,10,30,'+a+')';X.fillRect(0,0,W,H)}}
function chip(t,cx,cy,col){const w=t.length*7.6+20;X.fillStyle='rgba(5,14,34,.88)';X.fillRect(cx-w/2,cy-12,w,24);X.strokeStyle=col;X.lineWidth=1.5;X.strokeRect(cx-w/2,cy-12,w,24);txt(t,cx,cy+4,12,col)}
function btn(t,x,y,w,h,col,dim){X.fillStyle=dim?'#4a5568':col;X.fillRect(x,y,w,h);txt(t,x+w/2,y+h/2+7,18,dim?'#cbd5e0':'#111')}
function head(t){txt(t,W/2,66,30);txt('MOEDAS  '+fm(coinsNow()),W/2,98,18,'#ffd23f')}
function backBtn(t){btn(t||'← BASE',W/2-80,792,160,44,'#9fc4ff')}
const dailyInfo=()=>logged()&&cloud.state.daily?cloud.state.daily:null;
const dailyReady=()=>{const d=dailyInfo();return !!(d&&d.can_claim)};
let dailyAsked=false,busyDaily=false,busyWeekly=false;
const weekInfo=()=>logged()&&cloud.state.weekly?cloud.state.weekly:null;
const weekReady=()=>{const w=weekInfo();return !!(w&&!w.claimed&&w.count>=w.need)};
const WCH=[20,684,440,92],WBT=[318,716,132,48];
const rwItems=r=>{const o=[];if(r.moedas)o.push({im:r.moedas>=500?'pile':'coin',t:fm(r.moedas)+' moedas',c:'#ffd23f'});if(r.xp)o.push({im:'xp',t:r.xp+' XP',c:'#9fe3ff'});return o};
const icon=(k,cx,cy,s)=>{const im=DROPIMG[k];if(im&&im.naturalWidth)X.drawImage(im,cx-s/2,cy-s*im.naturalHeight/im.naturalWidth/2,s,s*im.naturalHeight/im.naturalWidth)};
function drawDaily(){const d=dailyInfo()||{next_day:1,can_claim:false,dias:[]},t=performance.now()/1000;
 bgScene(.84);head('RECOMPENSA DIÁRIA');
 const cell=(r,x,y,w,h)=>{const st=r.dia<d.next_day?'done':r.dia==d.next_day?'now':'later',now=st=='now',col=now?'#ffc400':st=='done'?'#7CFC9A':'#4a5568';
  X.fillStyle=now?'rgba(60,44,8,.94)':'rgba(11,29,58,.92)';X.fillRect(x,y,w,h);X.strokeStyle=col;X.lineWidth=now?3+Math.sin(t*4):2;X.strokeRect(x,y,w,h);
  txt('DIA '+r.dia,x+w/2,y+26,16,col);const its=rwItems(r),big=r.dia==7,sz=big?64:46,cw=w/its.length;
  X.globalAlpha=st=='later'?.5:1;its.forEach((l,i)=>{const cx=x+cw*(i+.5),bob=now&&d.can_claim?Math.sin(t*4+i)*3:0;icon(l.im,cx,y+(big?72:66)+bob,sz);txt(l.t,cx,y+h-(big?18:16),big?17:13,st=='later'?'#b8c4d6':l.c)});X.globalAlpha=1;
  if(st=='done')txt('✓',x+w-18,y+22,20,'#7CFC9A');else if(now&&!d.can_claim)txt('AMANHÃ',x+w/2,y+h-12,12,'#ffb36b')};
 const D=d.dias||[];D.slice(0,6).forEach((r,i)=>cell(r,20+(i%3)*150,126+Math.floor(i/3)*134,140,124));
 if(D[6])cell(D[6],20,396,440,132);
 const can=d.can_claim,cur=D.find(r=>r.dia==d.next_day);
 btn(can?'COLETAR DIA '+d.next_day:'VOLTE AMANHÃ',W/2-140,556,280,56,'#ffc400',!can||busyDaily);
 txt('Se faltar um dia, a sequência continua de onde parou.',W/2,646,13,'#9fc4ff');
 txt('O novo prêmio libera à meia-noite (horário de Brasília).',W/2,668,12,'#8a99b0');
 {const w=weekInfo()||{count:0,need:5,claimed:false,moedas:0,xp:0},rd=weekReady(),[x,y,ww,hh]=WCH;
  X.fillStyle=rd?'rgba(60,44,8,.94)':'rgba(11,29,58,.92)';X.fillRect(x,y,ww,hh);X.strokeStyle=rd?'#ffc400':w.claimed?'#7CFC9A':'#4a5568';X.lineWidth=rd?3+Math.sin(t*4):2;X.strokeRect(x,y,ww,hh);
  txt('BAÚ DA SEMANA',x+14,y+26,16,rd?'#ffc400':'#fff','left');
  for(let i=0;i<w.need;i++){X.beginPath();X.arc(x+26+i*34,y+50,11,0,7);X.fillStyle=i<w.count?'#ffc400':'#1b2f52';X.fill();X.strokeStyle='#4a6a9a';X.lineWidth=1.5;X.stroke()}
  txt(Math.min(w.count,w.need)+'/'+w.need+' dias coletados',x+14,y+80,12,'#9fc4ff','left');
  if(w.claimed)txt('✓ ABERTO',x+ww-60,y+54,18,'#7CFC9A');else btn('ABRIR',...WBT,'#ffc400',!rd||busyWeekly);
  if(!w.claimed&&!rd)txt(fm(w.moedas)+' moedas + '+w.xp+' XP',x+ww-70,y+30,12,'#ffd23f')}
 backBtn();drawToast()}
function startTest(n){playIdx=selIdx();start();S.inf=true;S.test=true;S.bt=1e9;S.wave=0;S.adapt=1;S.cleanW=0;S.hurtW=0;
 if(n){S.stage=n;S.wave=5*n;S.wq={f:0,b:0,boss:0,pair:0};const b=addE(2,W/2,-40);S.boss=b;S.bossT0=S.t;const th=BOSS_PH[n];if(TEST.ph>0&&th.length){const p=Math.min(TEST.ph,th.length);b.hp=b.max*(th[p-1]-.01)}}
 P.inv=Math.max(P.inv,2)}
const TG={lvm:[230,116,50,40],lvp:[360,116,50,40],tin:[20,226,210,46],tgo:[250,226,210,46],tph:[20,286,440,46],free:[20,510,440,56]},TQ=[0,7,10,15],tbx=i=>[20+(i%4)*110,i<4?372:430,100,48];
function drawTest(){bgScene(.88);txt('MODO TESTE',W/2,62,28,'#ffb36b');txt('Nada daqui é salvo nem enviado ao servidor.',W/2,88,13,'#cfe3ff');
 txt('Nível simulado',20,142,15,'#fff','left');btn('−',...TG.lvm,'#9fc4ff');txt(TEST.lv?String(TEST.lv):'real',330,144,20,'#ffd23f');btn('+',...TG.lvp,'#9fc4ff');
 TQ.forEach((v,i)=>btn(v?String(v):'REAL',20+i*110,170,100,40,TEST.lv==v?'#ffc400':'#4a6a9a'));
 btn('ENERGIA ∞: '+(TEST.inf?'SIM':'NÃO'),...TG.tin,TEST.inf?'#7CFC9A':'#4a6a9a');btn('INVENCÍVEL: '+(TEST.god?'SIM':'NÃO'),...TG.tgo,TEST.god?'#7CFC9A':'#4a6a9a');
 btn('FASE INICIAL DO CHEFE: '+(TEST.ph+1)+'ª',...TG.tph,'#9fc4ff');
 txt('LUTAR CONTRA',20,358,15,'#fff','left');for(let i=0;i<7;i++)btn('Chefe '+(i+1),...tbx(i),'#ff9a8a');
 btn('COMBATE LIVRE (ondas)',...TG.free,'#ffc400');
 txt('O nível simulado libera habilidades e drone só neste aparelho.',W/2,600,12,'#8a99b0');
 backBtn();drawToast()}
function testTap(lx,ly){const hit=(r)=>inR(lx,ly,r[0],r[1],r[2],r[3]);
 if(hit(TG.lvm))TEST.lv=Math.max(0,TEST.lv-1);else if(hit(TG.lvp))TEST.lv=Math.min(40,TEST.lv+1);
 else if(inR(lx,ly,20,170,440,40)){const i=Math.floor((lx-20)/110);if(i>=0&&i<4&&lx-20-i*110<=100)TEST.lv=TQ[i]}
 else if(hit(TG.tin))TEST.inf=!TEST.inf;else if(hit(TG.tgo))TEST.god=!TEST.god;else if(hit(TG.tph))TEST.ph=(TEST.ph+1)%4;
 else if(hit(TG.free))startTest(0);
 else for(let i=0;i<7;i++)if(hit(tbx(i)))startTest(i+1)}
// ===== Cristais: roleta de 4 espaços (um por cor) + fusão 4 por 1 =====
const CCOL=['vermelho','azul','amarelo','verde'],CRAR=['incomum','raro','epico','lendario'],CNAME={vermelho:'FORÇA',azul:'RESISTÊNCIA',amarelo:'HABILIDADES',verde:'COLHEITA'},
 CHEX={vermelho:'#ff7a68',azul:'#62b8ff',amarelo:'#ffd23f',verde:'#6dff8a'},RNAME={incomum:'Comum',raro:'Raro',epico:'Épico',lendario:'Lendário'},
 CEFF={vermelho:'dano dos tiros',azul:'escudo e proteção',amarelo:'energia e recarga',verde:'moedas e XP (em breve)'},
 CRY_DEF={bonus:{incomum:.02,raro:.04,epico:.07,lendario:.12},fusao:{incomum:{chance:.5,garantido:4},raro:{chance:.35,garantido:6},epico:{chance:.2,garantido:10}}},
 CSL=[[240,152],[310,222],[240,292],[170,222]],CWC=[240,222],pct=v=>Math.round(v*100)+'%';
let crC=0,crR=0,busyCry=false,crFx=null,crWelcomeAsked=false;
const CRY_LV=10,crOpen=()=>lvlNow()>=CRY_LV;
const crState=()=>{const s=logged()&&cloud.state.crystals;return s?{inv:s.inv||[],slots:s.slots||{},pity:s.pity||{},cfg:s.cfg||CRY_DEF}:{inv:[],slots:{},pity:{},cfg:CRY_DEF}};
const crQty=(c,r)=>{const e=crState().inv.find(i=>i.c===c&&i.r===r);return e?e.q:0};
const crCanFuse=()=>CCOL.some(c=>CRAR.slice(0,3).some(r=>crQty(c,r)>=4));
const cim=(c,r)=>CRYIMG[c+'-'+r];
function crySprite(c,r,cx,cy,s,a){const im=cim(c,r);if(im&&im.naturalWidth){X.globalAlpha=a==null?1:a;X.drawImage(im,cx-s/2,cy-s/2,s,s);X.globalAlpha=1}}
function drawCrystals(){const st=crState(),cfg=st.cfg,t=performance.now()/1000,c=CCOL[crC],r=CRAR[crR],eq=st.slots[c],q=crQty(c,r);
 bgScene(.84);head('CRISTAIS');
 X.save();X.strokeStyle='#4a6a9a';X.lineWidth=2;X.setLineDash([7,9]);X.lineDashOffset=-t*14;X.beginPath();X.arc(CWC[0],CWC[1],70,0,7);X.stroke();X.restore();
 CCOL.forEach((k,i)=>{const [sx,sy]=CSL[i],e=st.slots[k],sel=i==crC;
  X.fillStyle='rgba(11,29,58,.94)';X.beginPath();X.arc(sx,sy,35,0,7);X.fill();X.strokeStyle=sel?CHEX[k]:'#4a5568';X.lineWidth=sel?4:2;X.stroke();
  if(e)crySprite(k,e,sx,sy+Math.sin(t*2+i)*2,60);else txt('+',sx,sy+10,30,CHEX[k]+'88')});
 const fx=crFx&&performance.now()-crFx.t0<1900?crFx:null;
 if(fx){const k=(performance.now()-fx.t0)/1900;if(fx.ok){X.fillStyle='rgba(255,230,120,'+(.5*(1-k))+')';X.beginPath();X.arc(CWC[0],CWC[1],30+k*60,0,7);X.fill();crySprite(fx.c,fx.r,CWC[0],CWC[1],90+Math.sin(k*12)*8)}else txt('FALHOU',CWC[0],CWC[1]+8,20,'#ff7a68')}
 else txt(CNAME[c],CWC[0],CWC[1]+5,12,CHEX[c]);
 txt('CRISTAL '+c.toUpperCase()+'  •  '+CNAME[c],W/2,352,17,CHEX[c]);
 txt(eq?'Equipado: '+RNAME[eq]+'  (+'+pct(cfg.bonus[eq])+' '+CEFF[c]+(c=='azul'&&eq=='lendario'?'  •  +1 vida':'')+')':'Nenhum equipado  •  melhora '+CEFF[c],W/2,374,12,'#cfe3ff');
 CRAR.forEach((k,j)=>{const x=20+j*110,n=crQty(c,k),sel=j==crR;
  X.fillStyle=sel?'rgba(40,52,84,.96)':'rgba(11,29,58,.92)';X.fillRect(x,392,100,180);X.strokeStyle=sel?CHEX[c]:'#4a5568';X.lineWidth=sel?3:2;X.strokeRect(x,392,100,180);
  crySprite(c,k,x+50,454,78+(sel?Math.sin(t*3)*3:0),n?1:.3);
  txt(RNAME[k],x+50,522,13,sel?'#fff':'#b8c4d6');txt('x'+n,x+50,544,17,n?'#fff':'#6b7a90');txt('+'+pct(cfg.bonus[k]),x+50,564,12,'#ffb36b');
  if(st.slots[c]===k){X.fillStyle=CHEX[c];X.fillRect(x+6,398,34,14);txt('EQUIP.',x+23,409,9,'#111')}});
 const isEq=eq===r,last=crR>=3;
 btn(isEq?'RETIRAR':'EQUIPAR',20,590,215,52,CHEX[c],busyCry||(!isEq&&q<1));
 btn(last?'MÁXIMO':'FUNDIR 4 → 1',245,590,215,52,'#ffc400',busyCry||last||q<4);
 if(!last){const f=cfg.fusao[r],nx=RNAME[CRAR[crR+1]];
  txt(pct(f.chance)+' de chance de virar '+nx+'  •  se falhar, perde só 1',W/2,670,13,'#cfe3ff');
  txt('Garantido após '+f.garantido+' falhas seguidas  ('+Math.min(f.garantido,st.pity[r]||0)+'/'+f.garantido+' em '+RNAME[r]+')',W/2,692,13,'#9fc4ff')}
 else txt('Lendário é a raridade máxima.',W/2,670,13,'#cfe3ff');
 txt(c=='azul'&&r=='lendario'?'Azul lendário: também dá +1 vida em cada partida.':'Equipar usa 1 cristal. A roleta tem um espaço por cor.',W/2,722,12,c=='azul'&&r=='lendario'?'#9fc4ff':'#8a99b0');
 {const p0=PLANES[selIdx()],fx=cryFx(),base=powerOf(fx.life?{...p0,lives:p0.lives+1}:p0)+(lvlNow()>=DRONE_LV?dronePower(DRONES[droneIdx()],p0):0),tot=totalPower(p0);txt('POWER '+tot+(tot>base?'   (+'+(tot-base)+' dos cristais)':''),W/2,752,15,'#ffb36b')}
 backBtn();drawToast()}
function crTap(lx,ly){
 CSL.forEach((p,i)=>{if((lx-p[0])**2+(ly-p[1])**2<=38*38)crC=i});
 CRAR.forEach((k,j)=>{if(inR(lx,ly,20+j*110,392,100,180))crR=j});
 if(inR(lx,ly,20,590,215,52))crEquip();else if(inR(lx,ly,245,590,215,52))crFuse()}
async function crEquip(){if(busyCry)return;const c=CCOL[crC],r=CRAR[crR],st=crState();
 if(st.slots[c]===r){busyCry=true;const x=await unequipCloudCrystal(c);busyCry=false;flash(x&&!x.error?'Cristal retirado da roleta.':'Não foi possível retirar.');return}
 if(crQty(c,r)<1){flash('Você não tem esse cristal.');return}
 busyCry=true;const x=await equipCloudCrystal(c,r);busyCry=false;flash(x&&!x.error?'Equipado: '+RNAME[r]+' '+c+'.':'Não foi possível equipar.')}
async function crFuse(){if(busyCry)return;const c=CCOL[crC],r=CRAR[crR];
 if(crR>=3){flash('Lendário já é o máximo.');return}
 if(crQty(c,r)<4){flash('Você precisa de 4 cristais iguais.');return}
 busyCry=true;const x=await fuseCloudCrystal(c,r);busyCry=false;
 if(x&&!x.error){crFx={t0:performance.now(),ok:x.sucesso,c,r:x.para||r};if(x.sucesso){crR=CRAR.indexOf(x.para);flash('Fusão perfeita! Você ganhou 1 '+RNAME[x.para]+' '+c+'.',3400)}else flash('A fusão falhou: você perdeu 1 cristal.',3200)}
 else flash('Não foi possível fundir. Tente de novo.')}
function drawMech(){const t=performance.now()/1000,ok=logged()&&crOpen(),cf=crCanFuse()&&ok;bgScene(.84);head('MECÂNICA');
 X.fillStyle='rgba(11,29,58,.94)';X.fillRect(20,132,440,130);X.strokeStyle=cf?'rgba(98,184,255,'+(.65+.35*Math.sin(t*5))+')':ok?'#62b8ff':'#4a5568';X.lineWidth=cf?3:2;X.strokeRect(20,132,440,130);
 crySprite('vermelho','lendario',80,197,84,ok?1:.4);crySprite('azul','epico',140,197,60,ok?1:.4);
 txt('CRISTAIS',320,172,24,ok?'#62b8ff':'#8a99b0');txt('Roleta de 4 espaços e fusão 4 → 1',320,198,13,'#cfe3ff');
 txt(!logged()?'Entre na conta para usar':!crOpen()?'Libera no nível '+CRY_LV:cf?'Você tem cristais para fundir!':'Toque para abrir',320,228,13,cf?'#62b8ff':'#9fc4ff');
 X.fillStyle='rgba(11,29,58,.7)';X.fillRect(20,282,440,110);X.strokeStyle='#4a5568';X.lineWidth=2;X.setLineDash([6,5]);X.strokeRect(20,282,440,110);X.setLineDash([]);
 txt('MELHORIA DE HABILIDADES',240,328,18,'#6b7a90');txt('em breve',240,356,13,'#6b7a90');
 backBtn();drawToast()}
function openCrystals(){if(!logged()){flash('Entre na sua conta para usar os cristais.',3200);return}if(!crOpen()){flash('Os cristais liberam no nível '+CRY_LV+' (você está no '+lvlNow()+').',3400);return}mode='cristais'}
async function crWelcome(){const x=await claimCloudCrystalWelcome();if(x&&!x.error)flash('Nível '+CRY_LV+'! Você ganhou seus primeiros cristais: '+x.por_cor+' de cada cor.',4200)}
function leaveDaily(){if(Q.length)showNext();else mode='title'}
async function claimDaily(){if(busyDaily||!dailyReady())return;busyDaily=true;const r=await claimCloudDaily();busyDaily=false;
 if(r&&!r.error){flash('Dia '+r.dia+': '+(r.moedas?'+'+fm(r.moedas)+' moedas ':'')+(r.xp?'+'+r.xp+' XP':''),3400);if(r.level_up)Q.push({t:'lv',lv:r.level_after})}
 else flash(r&&r.error&&r.error.includes('already')?'Você já coletou hoje.':'Não foi possível coletar. Tente de novo.')}
async function claimWeekly(){if(busyWeekly||!weekReady())return;busyWeekly=true;const r=await claimCloudWeekly();busyWeekly=false;
 if(r&&!r.error){flash('Baú da semana: +'+fm(r.moedas)+' moedas +'+r.xp+' XP',3600);if(r.level_up)Q.push({t:'lv',lv:r.level_after})}
 else flash('Não foi possível abrir o baú. Tente de novo.')}
function openDaily(){if(!logged()){flash('Entre na sua conta para receber a recompensa diária.',3200);return}mode='daily'}
function dronesBtn(){btn('DRONES',W-112,14,100,34,'#ffc400')}
function drawToast(){if(performance.now()<toastT){const w=Math.min(W-30,toast.length*9+30);X.fillStyle='rgba(5,14,34,.94)';X.fillRect(W/2-w/2,H-132,w,34);txt(toast,W/2,H-110,15,'#7CFC9A')}}
function badge(lv,cx,cy,h){const im=lv<=20?LVL_IMGS[lv-1]:null;if(im&&im.naturalWidth){const w=h*im.naturalWidth/im.naturalHeight;X.drawImage(im,cx-w/2,cy-h/2,w,h)}else{X.beginPath();X.arc(cx,cy,h/2,0,7);X.fillStyle='#0b1d3a';X.fill();X.strokeStyle='#ffc400';X.lineWidth=Math.max(2,h/16);X.stroke();txt(String(lv),cx,cy+h*.13,h*.42,'#ffc400')}}
function levelPanel(x,y){const pr=levelProgress(xpNow());X.fillStyle='rgba(5,14,34,.86)';X.fillRect(x,y,236,58);badge(pr.level,x+44,y+29,48);
 txt('NÍVEL '+pr.level,x+86,y+22,14,'#fff','left');txt('POWER '+totalPower(PLANES[selIdx()]),x+228,y+22,12,'#ffb36b','right');
 X.fillStyle='#fff3';X.fillRect(x+86,y+30,140,8);X.fillStyle='#9fe3ff';X.fillRect(x+86,y+30,140*pr.pct,8);
 txt(pr.need?fm(pr.cur)+' / '+fm(pr.need)+' XP':'NÍVEL MÁXIMO',x+86,y+53,11,'#cfe3ff','left')}
function drawLevelUp(){bgScene(.86);const t=performance.now()/1000;badge(lvShow,W/2,H/2-60,300*(1+.04*Math.sin(t*3)));
 txt('NÍVEL '+lvShow,W/2,H/2+120,30,'#fff');
 const nota=lvShow==2?'Skill liberada: Laser concentrado':lvShow==5?'Em breve: skill Esquadrão de apoio':lvShow==7?'Drone liberado! Escolha no Hangar':lvShow==10?'Em breve: skill Pulso EMP':lvShow==15?'Em breve: skill Tempo focado e clãs':'Continue evoluindo!';txt(nota,W/2,H/2+152,16,'#ffd23f');txt('Toque para continuar',W/2,H/2+200,14,'#9fc4ff')}
function drawBase(){bgScene(0);const t=performance.now()/1000;
 HOT.forEach(h=>{const x=h.x*SX,y=h.y*SY,w=h.w*SX,hh=h.h*SY;
  if(h.ok){X.strokeStyle='rgba(255,196,0,'+(.45+.3*Math.sin(t*3))+')';X.lineWidth=3;X.strokeRect(x,y,w,hh)}
  chip(h.nome,x+w/2,h.ly*SY,h.ok?'#ffc400':'#9fb0c8');if((h.id=='mech'&&crCanFuse()&&crOpen())||(h.id=='missions'&&dmReady())){X.fillStyle=h.id=='missions'?'#ffc400':'#62b8ff';X.beginPath();X.arc(x+w/2+(h.nome.length*7.6+20)/2,h.ly*SY-12,6,0,7);X.fill()}});
 X.fillStyle='rgba(5,14,34,.86)';X.fillRect(W-152,8,144,28);txt('MOEDAS  '+fm(coinsNow()),W-80,27,14,'#ffd23f');levelPanel(8,48);
 if(TEST.on){X.fillStyle='rgba(5,14,34,.86)';X.fillRect(8,8,70,28);X.strokeStyle='#ffb36b';X.lineWidth=1.5;X.strokeRect(8,8,70,28);txt('TESTE',43,27,14,'#ffb36b')}
 {const rd=dailyReady();X.fillStyle='rgba(5,14,34,.86)';X.fillRect(W-152,48,144,30);X.strokeStyle=rd?'rgba(255,196,0,'+(.6+.4*Math.sin(t*5))+')':'#4a5568';X.lineWidth=2;X.strokeRect(W-152,48,144,30);txt('DIÁRIA',W-92,68,14,rd?'#ffc400':'#8a99b0');if(rd){X.fillStyle='#ff4a1c';X.beginPath();X.arc(W-24,56,6,0,7);X.fill()}}
 drawToast()}
function drawHangar(){const p=PLANES[bi],own=ownsId(p.id),inUse=selId()==p.id,t=performance.now()/1000;
 bgScene(.8);head('HANGAR');
 const im=PLIMG[bi];if(im.naturalWidth){const w=230,h=w*im.naturalHeight/im.naturalWidth;X.globalAlpha=own?1:.35;X.drawImage(im,W/2-w/2,330-h/2+Math.sin(t*2)*6,w,h);X.globalAlpha=1}
 if(!own)txt('BLOQUEADO',W/2,340,26,'#fff');
 txt('◀',44,340,40,'#9fc4ff');txt('▶',W-44,340,40,'#9fc4ff');
 txt(p.nome.toUpperCase(),W/2,470,32,p.cor);txt((bi+1)+' / '+PLANES.length+(inUse&&own?'  •  EM USO':''),W/2,494,13,'#cfe3ff');txt('POWER '+totalPower(p),W/2,514,15,'#ffb36b');
 [['VIDAS',p.lives/5],['DANO',p.dmg/2.2],['CADÊNCIA',.13/p.cd/1.5]].forEach((r,i)=>{const y=530+i*28;txt(r[0],70,y+9,13,'#cfe3ff','left');X.fillStyle='#fff3';X.fillRect(180,y,230,10);X.fillStyle=p.cor;X.fillRect(180,y,230*Math.min(1,r[1]),10)});
 btn(own?(inUse?'EM USO':'USAR ESTE AVIÃO'):'DISPONÍVEL NA LOJA',W/2-140,640,280,56,p.cor,own&&inUse);
 txt('Toque nas laterais ou use ← → para trocar de avião',W/2,740,13,'#9fc4ff');
 dronesBtn();backBtn();drawToast()}
function drawShop(){bgScene(.82);head('LOJA');dronesBtn();
 PLANES.forEach((p,i)=>{const y=124+i*164,own=ownsId(p.id),can=coinsNow()>=p.cost,conf=shopConfirm==i&&performance.now()<shopConfirmT;
  X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,y,440,152);X.strokeStyle=p.cor;X.lineWidth=2;X.strokeRect(20,y,440,152);
  const im=PLIMG[i];if(im.naturalWidth){const w=104,h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,32,y+76-h/2,w,h)}
  txt(p.nome.toUpperCase(),150,y+34,22,p.cor,'left');
  txt('Vidas '+p.lives+'   Dano '+p.dmg+'   Cadência '+(p.cd<.13?'+'+Math.round((.13/p.cd-1)*100)+'%':'normal'),150,y+60,13,'#cfe3ff','left');
  txt(own?'Já está no seu hangar':fm(p.cost)+' moedas',150,y+86,15,own?'#7CFC9A':'#ffd23f','left');
  btn(own?'POSSUI':conf?'CONFIRMAR':can?'COMPRAR':'FALTAM '+fm(p.cost-coinsNow()),150,y+98,170,40,conf?'#7CFC9A':p.cor,own||!can)});
 backBtn();drawToast()}
let di=0,dConf=-1,dConfT=0,busyD=false;
function drawDrones(){const d=DRONES[di],pl=PLANES[di],own=ownsDrone(d.id),inUse=selDroneId()==d.id,lv=lvlNow(),open=lv>=DRONE_LV,t=performance.now()/1000;
 bgScene(.8);head('DRONES');
 const im=DRONEIMG[di];if(im.naturalWidth){const w=190,h=w*im.naturalHeight/im.naturalWidth;X.globalAlpha=own?1:.4;X.drawImage(im,W/2-w/2,330-h/2+Math.sin(t*2.4)*7,w,h);X.globalAlpha=1}
 if(!own)txt('BLOQUEADO',W/2,340,24,'#fff');
 txt('◀',44,340,40,'#9fc4ff');txt('▶',W-44,340,40,'#9fc4ff');
 txt(('DRONE '+d.nome).toUpperCase(),W/2,470,30,pl.cor);txt((di+1)+' / '+DRONES.length+(inUse?'  •  EM USO':''),W/2,494,13,'#cfe3ff');
 txt('POWER +'+dronePower(d,PLANES[Math.max(0,PLANES.findIndex(q=>q.id===selId()))]),W/2,516,15,'#ffb36b');
 [['DANO',d.dmg],['CADÊNCIA',.22/d.cd/1.55]].forEach((r,i)=>{const y=528+i*0+i*24;txt(r[0],70,y+9,13,'#cfe3ff','left');X.fillStyle='#fff3';X.fillRect(180,y,230,10);X.fillStyle=pl.cor;X.fillRect(180,y,230*Math.min(1,r[1]),10)});
 txt(own?(d.cost?'Já está na sua base':'Incluso de graça'):fm(d.cost)+' moedas',W/2,584,18,own?'#7CFC9A':'#ffd23f');
 if(!open)txt('O drone libera no nível '+DRONE_LV+' (você está no '+lv+')',W/2,612,13,'#ffb36b');
 const can=coinsNow()>=d.cost,conf=dConf==di&&performance.now()<dConfT;
 btn(!own?(!open?'NÍVEL '+DRONE_LV:conf?'CONFIRMAR':can?'COMPRAR':'FALTAM '+fm(d.cost-coinsNow())):(inUse?'EM USO':'USAR ESTE DRONE'),W/2-140,640,280,56,conf?'#7CFC9A':pl.cor,!own?(!open||!can):inUse);
 txt('Toque nas laterais ou use ← → para trocar de drone',W/2,740,13,'#9fc4ff');
 backBtn('← HANGAR');drawToast()}
function droneAction(){const d=DRONES[di];if(busyD)return;
 if(ownsDrone(d.id)){if(selDroneId()==d.id)return;
  if(logged()){const prev=cloud.state.selected_drone;cloud.state.selected_drone=d.id;chooseCloudDrone(d.id).then(ok=>{if(!ok){cloud.state.selected_drone=prev;flash('Não foi possível trocar de drone.')}})}else{SAVE.selDrone=d.id;persist()}
  flash('Drone em uso: '+d.nome);return}
 if(lvlNow()<DRONE_LV){flash('O drone libera no nível '+DRONE_LV+'.');return}
 if(coinsNow()<d.cost){flash('Moedas insuficientes.');return}
 if(dConf!=di||performance.now()>dConfT){dConf=di;dConfT=performance.now()+3000;return}
 dConf=-1;
 if(logged()){busyD=true;chooseDroneAfter(d)}else{SAVE.coins-=d.cost;SAVE.drones.push(d.id);SAVE.selDrone=d.id;persist();flash('Drone desbloqueado: '+d.nome)}}
async function chooseDroneAfter(d){const r=await buyCloudDrone(d.id);if(r&&!r.error){await chooseCloudDrone(d.id);if(cloud.state)cloud.state.selected_drone=d.id;flash('Drone desbloqueado: '+d.nome)}else flash(buyErr(r&&r.error));busyD=false}
// ===== Puzzle: junte 3 ou mais peças iguais =====
const PZN=7,PZC=58,PZX=(W-PZN*PZC)/2,PZY=196,PZK=['vermelho','azul','amarelo','verde','coin','xp'];
const PZL=[
 {n:'Primeiros cristais',moves:20,kinds:4,goals:[{k:0,n:15}]},
 {n:'Azul em dobro',moves:18,kinds:4,goals:[{k:1,n:18}]},
 {n:'Hora das moedas',moves:20,kinds:5,goals:[{k:4,n:20}]},
 {n:'Dois tipos',moves:24,kinds:5,goals:[{k:0,n:14},{k:2,n:14}]},
 {n:'Moedas e XP',moves:26,kinds:6,goals:[{k:4,n:18},{k:5,n:18}]}];
let PZ=null;// null = lista de fases
const pzRnd=n=>Math.floor(Math.random()*n);
function pzSprite(k,cx,cy,sz){if(k<4)crySprite(PZK[k],'incomum',cx,cy,sz*1.14);else icon(PZK[k],cx,cy,sz*.86)}
function pzStart(li){const L=PZL[li];PZ={li,L,moves:L.moves,got:L.goals.map(()=>0),g:[],ph:'fall',sel:null,t:0,combo:0,score:0,fl:[],res:null,drag:null};
 for(let r=0;r<PZN;r++){PZ.g.push([]);for(let c=0;c<PZN;c++){let k,g=PZ.g;do{k=pzRnd(L.kinds)}while((c>=2&&g[r][c-1].k==k&&g[r][c-2].k==k)||(r>=2&&g[r-1][c].k==k&&g[r-2][c].k==k));g[r].push({k,x:c,y:r-PZN,vy:0,s:1,clr:0})}}
 if(!pzHasMove())pzShuffle()}
function pzFind(){const m=new Set(),g=PZ.g;for(let r=0;r<PZN;r++)for(let c=0;c<PZN;c++){const t=g[r][c];if(!t||t.clr)continue;
 if(c<=PZN-3&&g[r][c+1]&&g[r][c+2]&&g[r][c+1].k==t.k&&g[r][c+2].k==t.k){m.add(t);m.add(g[r][c+1]);m.add(g[r][c+2])}
 if(r<=PZN-3&&g[r+1][c]&&g[r+2][c]&&g[r+1][c].k==t.k&&g[r+2][c].k==t.k){m.add(t);m.add(g[r+1][c]);m.add(g[r+2][c])}}return m}
function pzSwapCells(a,b){const g=PZ.g,t=g[a[0]][a[1]];g[a[0]][a[1]]=g[b[0]][b[1]];g[b[0]][b[1]]=t}
function pzHasMove(){for(let r=0;r<PZN;r++)for(let c=0;c<PZN;c++)for(const [dr,dc] of [[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(r2>=PZN||c2>=PZN)continue;pzSwapCells([r,c],[r2,c2]);const ok=pzFind().size>0;pzSwapCells([r,c],[r2,c2]);if(ok)return true}return false}
function pzShuffle(){const g=PZ.g,K=PZ.L.kinds;for(let n=0;n<200;n++){for(let r=0;r<PZN;r++)for(let c=0;c<PZN;c++){let k;do{k=pzRnd(K)}while((c>=2&&g[r][c-1].k==k&&g[r][c-2].k==k)||(r>=2&&g[r-1][c].k==k&&g[r-2][c].k==k));g[r][c].k=k}if(pzHasMove())return}}
function pzTry(a,b){if(PZ.ph!='idle')return;PZ.sel=null;PZ.a=a;PZ.b=b;pzSwapCells(a,b);PZ.ph='swap';PZ.combo=0}
function pzClear(m){let n=0;for(const t of m){t.clr=1;PZ.L.goals.forEach((g,i)=>{if(g.k==t.k)PZ.got[i]++});n++}PZ.score+=Math.round(n*10*(1+PZ.combo*.5));
 let sx=0,sy=0;for(const t of m){sx+=t.x;sy+=t.y}const cx=PZX+(sx/m.size+.5)*PZC,cy=PZY+(sy/m.size+.5)*PZC;PZ.fl.push({s:PZ.combo?'COMBO x'+(PZ.combo+1):'+'+n,x:cx,y:cy,t:0,big:PZ.combo>0});PZ.ph='clearing'}
function pzGravity(){const L=PZ.L;for(let c=0;c<PZN;c++){const col=[];for(let r=PZN-1;r>=0;r--){const t=PZ.g[r][c];if(t&&!t.clr)col.push(t)}const m=PZN-col.length;for(let r=PZN-1;r>=0;r--){if(col.length)PZ.g[r][c]=col.shift();else PZ.g[r][c]={k:pzRnd(L.kinds),x:c,y:r-m,vy:0,s:1,clr:0}}}}
function pzAfter(){PZ.combo=0;if(PZ.L.goals.every((g,i)=>PZ.got[i]>=g.n)){PZ.ph='end';PZ.res='win';return}if(PZ.moves<=0){PZ.ph='end';PZ.res='lose';return}
 if(!pzHasMove()){pzShuffle();PZ.fl.push({s:'Sem jogadas: embaralhando!',x:W/2,y:PZY+PZN*PZC/2,t:0,big:1})}PZ.ph='idle'}
function pzUpdate(dt){if(!PZ)return;PZ.t+=dt;for(const f of PZ.fl)f.t+=dt;PZ.fl=PZ.fl.filter(f=>f.t<1.1);if(PZ.ph=='end'||PZ.ph=='idle')return;
 let settled=true;const g=PZ.g,lin=PZ.ph=='swap'||PZ.ph=='back';
 for(let r=0;r<PZN;r++)for(let c=0;c<PZN;c++){const t=g[r][c];if(!t)continue;
  if(t.clr){t.s=Math.max(0,t.s-dt/.2);if(t.s>0)settled=false;continue}
  const dx=c-t.x,dy=r-t.y;
  if(Math.abs(dx)>.001){t.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*9);settled=false}else t.x=c;
  if(Math.abs(dy)>.001){if(lin)t.y+=Math.sign(dy)*Math.min(Math.abs(dy),dt*9);else{t.vy=Math.min(18,(t.vy||0)+55*dt);t.y=Math.min(r,t.y+t.vy*dt)}settled=false}else{t.y=r;t.vy=0}}
 if(!settled)return;const ph=PZ.ph;
 if(ph=='swap'){const m=pzFind();if(!m.size){pzSwapCells(PZ.a,PZ.b);PZ.ph='back';return}PZ.moves--;pzClear(m)}
 else if(ph=='back')PZ.ph='idle';
 else if(ph=='clearing'){pzGravity();PZ.ph='fall'}
 else if(ph=='fall'){const m=pzFind();if(m.size){PZ.combo++;pzClear(m)}else pzAfter()}}
const pzCellAt=(lx,ly)=>{const c=Math.floor((lx-PZX)/PZC),r=Math.floor((ly-PZY)/PZC);return c>=0&&c<PZN&&r>=0&&r<PZN?[r,c]:null};
const PZB={next:[W/2-110,470,220,52],again:[W/2-110,536,220,52],exit:[W/2-110,602,220,52]},pzCard=i=>[20,124+i*104,440,92];
function pzTap(lx,ly){
 if(!PZ){if(inR(lx,ly,W/2-80,792,160,44)){mode='missions';return}PZL.forEach((L,i)=>{if(inR(lx,ly,...pzCard(i)))pzStart(i)});return}
 if(inR(lx,ly,W/2-80,792,160,44)){PZ=null;return}
 if(PZ.ph=='end'){const win=PZ.res=='win',nx=PZ.li+1<PZL.length;
  if(win&&nx&&inR(lx,ly,...PZB.next))pzStart(PZ.li+1);else if(inR(lx,ly,...(win&&nx?PZB.again:PZB.next)))pzStart(PZ.li);else if(inR(lx,ly,...(win&&nx?PZB.exit:PZB.again)))PZ=null;return}
 if(PZ.ph!='idle')return;const cell=pzCellAt(lx,ly);if(!cell){PZ.sel=null;return}
 const s=PZ.sel;if(s&&Math.abs(s[0]-cell[0])+Math.abs(s[1]-cell[1])==1){pzTry(s,cell);PZ.drag=null;return}
 PZ.sel=cell;PZ.drag={x:lx,y:ly,cell}}
function pzMove(e){if(!PZ||!PZ.drag||PZ.ph!='idle')return;const r=C.getBoundingClientRect(),lx=(e.clientX-r.left)/r.width*W,ly=(e.clientY-r.top)/r.height*H,dx=lx-PZ.drag.x,dy=ly-PZ.drag.y;
 if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;const [r0,c0]=PZ.drag.cell,h=Math.abs(dx)>Math.abs(dy),r1=r0+(h?0:Math.sign(dy)),c1=c0+(h?Math.sign(dx):0);PZ.drag=null;
 if(r1>=0&&r1<PZN&&c1>=0&&c1<PZN)pzTry([r0,c0],[r1,c1])}
function drawPuzzle(){const t=performance.now()/1000;bgScene(.84);head('PUZZLE');
 if(!PZ){txt('Escolha uma fase',W/2,118,14,'#cfe3ff');
  PZL.forEach((L,i)=>{const [x,y,w,h]=pzCard(i);X.fillStyle='rgba(11,29,58,.92)';X.fillRect(x,y,w,h);X.strokeStyle='#62b8ff';X.lineWidth=2;X.strokeRect(x,y,w,h);
   txt('FASE '+(i+1),x+14,y+26,13,'#9fc4ff','left');txt(L.n,x+14,y+54,19,'#fff','left');txt(L.moves+' jogadas',x+14,y+78,12,'#ffb36b','left');
   L.goals.forEach((g,j)=>{pzSprite(g.k,x+w-150+j*76,y+38,34);txt('×'+g.n,x+w-150+j*76+22,y+44,15,'#ffd23f','left')})});
  backBtn();drawToast();return}
 const L=PZ.L;X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,112,120,74);X.strokeStyle=PZ.moves<=3&&PZ.ph!='end'?'#ff8a7a':'#4a6a9a';X.lineWidth=2;X.strokeRect(20,112,120,74);
 txt('JOGADAS',80,134,12,'#9fc4ff');txt(String(PZ.moves),80,172,34,PZ.moves<=3?'#ff8a7a':'#fff');
 X.fillStyle='rgba(11,29,58,.92)';X.fillRect(150,112,310,74);X.strokeStyle='#4a6a9a';X.strokeRect(150,112,310,74);txt('FASE '+(PZ.li+1)+' · '+L.n,305,132,12,'#9fc4ff');
 L.goals.forEach((g,i)=>{const n=L.goals.length,cx=150+310*(i+.5)/n,done=PZ.got[i]>=g.n;pzSprite(g.k,cx-34,160,34);txt(done?'✓':Math.min(PZ.got[i],g.n)+'/'+g.n,cx+14,168,18,done?'#7CFC9A':'#ffd23f')});
 const bw=PZN*PZC;X.fillStyle='rgba(8,20,44,.94)';X.fillRect(PZX-6,PZY-6,bw+12,bw+12);X.strokeStyle='#62b8ff';X.lineWidth=2;X.strokeRect(PZX-6,PZY-6,bw+12,bw+12);
 for(let r=0;r<PZN;r++)for(let c=0;c<PZN;c++){X.fillStyle=(r+c)%2?'rgba(40,70,120,.55)':'rgba(24,48,92,.55)';X.fillRect(PZX+c*PZC,PZY+r*PZC,PZC,PZC)}
 X.save();X.beginPath();X.rect(PZX,PZY,bw,bw);X.clip();
 for(let r=0;r<PZN;r++)for(let c=0;c<PZN;c++){const k=PZ.g[r][c];if(!k)continue;const cx=PZX+(k.x+.5)*PZC,cy=PZY+(k.y+.5)*PZC,s=PZC*.9*k.s;
  if(PZ.sel&&PZ.sel[0]==r&&PZ.sel[1]==c&&PZ.ph=='idle'){X.fillStyle='rgba(255,230,120,'+(.35+.15*Math.sin(t*8))+')';X.fillRect(PZX+c*PZC+2,PZY+r*PZC+2,PZC-4,PZC-4)}
  pzSprite(k.k,cx,cy,s*(PZ.sel&&PZ.sel[0]==r&&PZ.sel[1]==c?1.08:1))}
 X.restore();
 for(const f of PZ.fl){X.globalAlpha=Math.max(0,1-f.t/1.1);txt(f.s,f.x,f.y-f.t*40,f.big?22:18,f.big?'#ffc400':'#fff');X.globalAlpha=1}
 txt('Troque duas peças vizinhas (toque ou deslize) para juntar 3 ou mais.',W/2,PZY+bw+34,12,'#9fc4ff');txt('Fase de teste: os prêmios chegam na próxima etapa.',W/2,PZY+bw+54,12,'#8a99b0');
 if(PZ.ph=='end'){X.fillStyle='rgba(2,8,22,.8)';X.fillRect(0,0,W,H);const win=PZ.res=='win',nx=PZ.li+1<PZL.length;
  txt(win?'FASE CONCLUÍDA!':'SEM JOGADAS',W/2,330,38,win?'#ffd23f':'#ff8a7a');txt('Pontos: '+PZ.score+(win?'   ·   Jogadas que sobraram: '+PZ.moves:''),W/2,366,14,'#cfe3ff');
  if(win&&nx){btn('PRÓXIMA FASE',...PZB.next,'#ffc400');btn('JOGAR DE NOVO',...PZB.again,'#9fc4ff');btn('FASES',...PZB.exit,'#62b8ff')}else{btn('TENTAR DE NOVO',...PZB.next,'#ffc400');btn('FASES',...PZB.again,'#9fc4ff')}}
 backBtn('← FASES');drawToast()}
// ===== Missões diárias (o servidor sorteia, conta o progresso e paga) =====
let busyDm=false;
const dmInfo=()=>logged()&&cloud.dm&&cloud.dm.slots?cloud.dm:null;
const dmDone=s=>s.prog>=s.alvo,dmAll=d=>!!d&&d.slots.length>0&&d.slots.every(s=>s.claimed);
const dmReady=()=>{const d=dmInfo();return !!d&&(d.slots.some(s=>dmDone(s)&&!s.claimed)||(dmAll(d)&&!d.bonus_claimed))};
const DMC=['#7CFC9A','#ffc400','#ff7b5c'],DMN={facil:'FÁCIL',media:'MÉDIA',dificil:'DIFÍCIL'};
const dmCard=i=>[20,124+i*132,440,122],dmBtn=i=>[340,124+i*132+64,110,44],DMB=[20,524,440,132],DMBT=[150,598,180,46];
function drawDm(){const d=dmInfo(),t=performance.now()/1000;bgScene(.84);head('MISSÕES DIÁRIAS');
 if(!d){txt(logged()?'Carregando as missões...':'Entre na conta para ver as missões.',W/2,300,16,'#9fc4ff');backBtn();drawToast();return}
 d.slots.forEach((s,i)=>{const [x,y,w,h]=dmCard(i),done=dmDone(s),col=s.claimed?'#7CFC9A':DMC[i],rd=done&&!s.claimed;
  X.fillStyle=rd?'rgba(60,44,8,.94)':'rgba(11,29,58,.92)';X.fillRect(x,y,w,h);X.strokeStyle=s.claimed?'#4a7a5a':rd?'#ffc400':'#4a5568';X.lineWidth=rd?3+Math.sin(t*4):2;X.strokeRect(x,y,w,h);
  txt(DMN[s.dif]||'',x+14,y+24,13,col,'left');txt(s.texto,x+14,y+52,17,s.claimed?'#8a99b0':'#fff','left');
  const pr=Math.min(1,s.prog/s.alvo);X.fillStyle='#1b2f52';X.fillRect(x+14,y+66,300,16);X.fillStyle=s.claimed?'#4a7a5a':col;X.fillRect(x+14,y+66,300*pr,16);X.strokeStyle='#4a6a9a';X.lineWidth=1.5;X.strokeRect(x+14,y+66,300,16);
  txt(Math.min(s.prog,s.alvo)+'/'+s.alvo,x+164,y+79,12,'#fff');
  const rw=[];if(s.rec&&s.rec.moedas)rw.push(fm(s.rec.moedas)+' moedas');if(s.rec&&s.rec.xp)rw.push(s.rec.xp+' XP');
  txt('Prêmio: '+rw.join(' + '),x+14,y+104,13,s.claimed?'#8a99b0':'#ffd23f','left');
  if(s.claimed)txt('✓ FEITA',x+w-62,y+88,16,'#7CFC9A');else if(done)btn('COLETAR',...dmBtn(i),'#ffc400',busyDm);else btn('JOGAR',...dmBtn(i),'#62b8ff')});
 {const [x,y,w,h]=DMB,all=dmAll(d),rd=all&&!d.bonus_claimed,b=d.bonus||{};
  X.fillStyle=rd?'rgba(60,44,8,.94)':'rgba(11,29,58,.92)';X.fillRect(x,y,w,h);X.strokeStyle=d.bonus_claimed?'#4a7a5a':rd?'#ffc400':'#4a5568';X.lineWidth=rd?3+Math.sin(t*4):2;X.strokeRect(x,y,w,h);
  txt('BÔNUS DAS 3 MISSÕES',W/2,y+28,17,rd?'#ffc400':'#fff');
  txt('+'+fm(b.moedas||0)+' moedas  +  1 cristal comum (cor sorteada)',W/2,y+52,13,'#ffd23f');
  const n=d.slots.filter(s=>s.claimed).length;txt(n+'/3 coletadas',W/2,y+74,12,'#9fc4ff');
  if(d.bonus_claimed)txt('✓ BÔNUS COLETADO',W/2,y+116,17,'#7CFC9A');else btn('COLETAR BÔNUS',...DMBT,'#ffc400',!rd||busyDm)}
 txt('Escolha quantas quiser fazer. Novas missões à meia-noite (Brasília).',W/2,688,12,'#8a99b0');
 backBtn();drawToast()}
async function dmClaim(i){const d=dmInfo();if(busyDm||!d||!d.slots[i]||d.slots[i].claimed||!dmDone(d.slots[i]))return;busyDm=true;const r=await claimCloudDailyMission(i);busyDm=false;
 if(r&&!r.error){flash('Missão: '+(r.moedas?'+'+fm(r.moedas)+' moedas ':'')+(r.xp?'+'+r.xp+' XP':''),3000);if(r.level_up)Q.push({t:'lv',lv:r.level_after})}
 else flash('Não foi possível coletar. Tente de novo.')}
async function dmBonus(){const d=dmInfo();if(busyDm||!d||!dmAll(d)||d.bonus_claimed)return;busyDm=true;const r=await claimCloudDailyBonus();busyDm=false;
 if(r&&!r.error){const c=r.cristal||{};flash('Bônus: +'+fm(r.moedas)+' moedas + cristal '+(c.cor||'')+' comum',3600)}else flash('Não foi possível coletar o bônus.')}
function dmGo(s){if(s.tipo=='historia')mode='chapters';else if(s.tipo=='fusao')openCrystals();else startInfinite()}
function dmTap(lx,ly){const d=dmInfo();if(!d)return;for(let i=0;i<d.slots.length;i++){const s=d.slots[i];if(s.claimed||!inR(lx,ly,...dmBtn(i)))continue;if(dmDone(s))dmClaim(i);else dmGo(s);return}if(inR(lx,ly,...DMBT))dmBonus()}
function lockedCard(t,y){X.fillStyle='rgba(11,29,58,.7)';X.fillRect(20,y,440,64);X.strokeStyle='#4a5568';X.lineWidth=1.5;X.strokeRect(20,y,440,64);txt(t,40,y+28,18,'#8a99b0','left');txt('EM BREVE',40,y+50,12,'#6b7a90','left')}
function drawMissions(){bgScene(.82);head('QUADRO DE MISSÕES');
 const idx=Math.max(0,PLANES.findIndex(p=>p.id===selId())),p=PLANES[idx];
 X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,140,440,250);X.strokeStyle='#ffc400';X.lineWidth=2;X.strokeRect(20,140,440,250);
 txt('MODO HISTÓRIA',W/2,180,24,'#ffc400');txt('Capítulos com cartões e legendas da história.',W/2,208,14,'#cfe3ff');
 const im=PLIMG[idx];if(im.naturalWidth){const w=84,h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,36,232,w,h)}
 txt('Avião: '+p.nome,130,262,16,p.cor,'left');txt('Power '+totalPower(p)+'   •   troque no hangar',130,284,13,'#ffb36b','left');
 btn('CAPÍTULOS',40,320,190,52,'#ffc400');btn('ARQUIVO',250,320,190,52,'#9fc4ff');
 infCard();{const rd=dmReady(),t=performance.now()/1000;X.fillStyle=rd?'rgba(60,44,8,.94)':'rgba(11,29,58,.92)';X.fillRect(20,490,440,64);X.strokeStyle=rd?'#ffc400':'#62b8ff';X.lineWidth=rd?3+Math.sin(t*4):2;X.strokeRect(20,490,440,64);
  txt('MISSÕES DIÁRIAS',40,518,18,'#fff','left');const d=dmInfo();txt(!logged()?'Entre na conta':!d?'Carregando...':rd?'Tem prêmio para coletar!':d.slots.filter(s=>s.claimed).length+'/3 coletadas hoje',40,542,12,rd?'#ffc400':'#9fc4ff','left');txt('›',432,530,30,'#9fc4ff')}
 {X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,574,440,64);X.strokeStyle='#62b8ff';X.lineWidth=2;X.strokeRect(20,574,440,64);txt('PUZZLE',40,602,18,'#fff','left');txt('Combine cristais, moedas e XP',40,626,12,'#9fc4ff','left');txt('›',432,614,30,'#9fc4ff')}
 backBtn();drawToast()}
// ===== Modo história: cartões, capítulos e arquivo =====
const CARDURL={},CARDIMG={};for(const [p,u] of Object.entries(import.meta.glob('./assets/story/cards/*.{jpg,jpeg,png,webp}',{eager:true,import:'default'})))CARDURL[p.split('/').pop().replace(/\.[^.]+$/,'')]=u;
// as artes dos cartões só são baixadas quando vão aparecer (e a próxima já é pré-carregada)
const cardImg=id=>{if(CARDIMG[id])return CARDIMG[id];if(!CARDURL[id])return null;const im=CARDIMG[id]=ld(CARDURL[id]);im.onerror=()=>{im.failed=true};return im};
const normStory=s=>{s=s||{};if(!Array.isArray(s.seen))s.seen=[];if(!Array.isArray(s.done))s.done=[];if(typeof s.since!='number')s.since=0;if(!s.stars||typeof s.stars!='object'||Array.isArray(s.stars))s.stars={};if(!Array.isArray(s.claimed))s.claimed=[];return s};
function story(){if(logged()){cloud.state.story=normStory(cloud.state.story);return cloud.state.story}SAVE.story=normStory(SAVE.story);return SAVE.story}
function saveStory(){if(logged()){const s=cloud.state.story;saveCloudStory({seen:s.seen,done:s.done,since:s.since,stars:s.stars})}else persist()}
let CARD=null;
function txtn(t,x,y,s,c,a){X.font=s+'px system-ui,sans-serif';X.textAlign=a||'center';X.fillStyle=c||'#fff';X.fillText(t,x,y)}
function wrapLines(s,maxW,fs=16){X.font=fs+'px system-ui,sans-serif';const mw=t=>{const m=X.measureText(t);return m&&m.width!=null?m.width:t.length*fs*.5};const out=[];let cur='';for(const w of s.split(' ')){const t=cur?cur+' '+w:w;if(mw(t)>maxW&&cur){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);return out}
function cardPage(){const c=CARD;c.lines=wrapLines(c.def.paginas[c.page],W-28-32);c.total=c.lines.reduce((a,l)=>a+l.length,0);c.t0=performance.now()}
function openCard(id,done){const def=CARDS[id];if(!def){if(done)done();return}cardImg(id);CARD={id,def,page:0,done:done||(()=>{mode='title'}),canSkip:story().seen.includes(id)};mode='card';cardPage()}
const cardRev=()=>Math.min(CARD.total,Math.floor((performance.now()-CARD.t0)/1000*40));
function finishCard(){const c=CARD,st=story();if(!st.seen.includes(c.id)){st.seen.push(c.id);saveStory()}CARD=null;c.done()}
function cardTap(lx,ly,fromKey){const c=CARD;if(!c)return;if(!fromKey&&c.canSkip&&inR(lx,ly,W-100,12,88,32)){finishCard();return}
 if(cardRev()<c.total){c.t0=performance.now()-c.total/40*1000-50;return}
 if(c.page<c.def.paginas.length-1){c.page++;cardPage()}else finishCard()}
function cover(im){if(!im||!im.naturalWidth)return false;const r=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;X.drawImage(im,(W-w)/2,(H-h)/2,w,h);return true}
function drawCard(){const c=CARD;if(!c)return;const d=c.def,art=cardImg(c.id);
 if(art&&!art.failed&&!art.naturalWidth){X.fillStyle='#050e22';X.fillRect(0,0,W,H)}
 else if(!cover(art)){cover(BGS[((d.cenario||1)-1)%BGS.length]);X.fillStyle='rgba(2,10,30,'+(d.ambiente?.62:.4)+')';X.fillRect(0,0,W,H)}
 for(let i=0;i<14;i++){X.fillStyle='rgba(2,8,24,'+(.07*i/1.2)+')';X.fillRect(0,H-380+i*27,W,27)}
 X.fillStyle='rgba(5,14,34,.9)';X.fillRect(14,H-250,W-28,234);X.strokeStyle='rgba(159,196,255,.35)';X.lineWidth=1.5;X.strokeRect(14,H-250,W-28,234);
 txt(d.titulo,30,H-224,12,'#ffc400','left');
 let left=cardRev();for(let i=0;i<c.lines.length&&left>0;i++){txtn(c.lines[i].slice(0,left),30,H-192+i*24,16,'#fff','left');left-=c.lines[i].length}
 if(cardRev()>=c.total&&Math.floor(performance.now()/450)%2==0)txt(c.page<d.paginas.length-1?'▶':'▼',W-34,H-28,16,'#ffc400');
 if(c.canSkip){X.fillStyle='rgba(5,14,34,.8)';X.fillRect(W-100,12,88,32);txt('PULAR ▸',W-56,33,13,'#9fc4ff')}
 if(d.paginas.length>1)txt((c.page+1)+' / '+d.paginas.length,30,H-30,11,'#8a99b0','left')}
function drawChapters(){bgScene(.84);head('MODO HISTÓRIA');const st=story(),lv=lvlNow();
 CHAPTERS.forEach((c,i)=>{const y=124+i*92,done=st.done.includes(c.id),open=c.pronto&&lv>=c.nivel;
  X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,y,440,84);X.strokeStyle=done?'#7CFC9A':open?'#ffc400':'#3a4558';X.lineWidth=2;X.strokeRect(20,y,440,84);
  const im=BGS[(c.cenario-1)%BGS.length];if(im&&im.naturalWidth){X.save();X.beginPath();X.rect(30,y+10,64,64);X.clip();const r=Math.max(64/im.naturalWidth,64/im.naturalHeight);X.drawImage(im,62-im.naturalWidth*r/2,y+42-im.naturalHeight*r/2,im.naturalWidth*r,im.naturalHeight*r);if(!open){X.fillStyle='rgba(2,10,30,.6)';X.fillRect(30,y+10,64,64)}X.restore()}
  txt('CAPÍTULO '+c.id,108,y+30,12,open?'#ffc400':'#6b7a90','left');txt(c.nome,108,y+52,18,open?'#fff':'#8a99b0','left');
  txt((done?'✓ concluído':!c.pronto?'em breve':lv<c.nivel?'libera no nível '+c.nivel:'disponível')+(c.pronto&&c.missoes.length?'  ·  ★ '+c.missoes.reduce((a,m)=>a+(st.stars[m]||0),0)+'/'+c.missoes.length*3:''),108,y+72,12,done?'#7CFC9A':'#9fb0c8','left');
  if(open)btn('ABRIR',W-140,y+24,120,40,'#ffc400')});
 backBtn();drawToast()}
function startChapter(id){const c=CHAPTERS[id-1];if(!c||!c.pronto||lvlNow()<c.nivel)return;openChapter(id)}
const archiveRows=()=>CARD_ORDER.filter(id=>story().seen.includes(id));
function drawArchive(){bgScene(.84);head('ARQUIVO');const rows=archiveRows();
 if(!rows.length)txt('Nenhum registro ainda. Jogue a história para desbloquear.',W/2,200,14,'#9fb0c8');
 rows.forEach((id,i)=>{const y=124+i*58;X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,y,440,50);X.strokeStyle='#3a8dff';X.lineWidth=1.5;X.strokeRect(20,y,440,50);txt(CARDS[id].titulo,36,y+30,15,'#fff','left');txt('ver ▸',444,y+30,13,'#9fc4ff','right')});
 backBtn();drawToast()}
function radio(id){const r=RADIO[id];if(!r)return;const now=performance.now();if(r.cd&&RADCD[id]&&now<RADCD[id])return;if(RAD&&now<RAD.until&&RAD.pr>r.pr)return;RADCD[id]=now+(r.cd||0)*1000;playVoice(id);RAD={id,pr:r.pr,t0:now,until:now+r.dur*1000+400}}
function drawRadio(){if(!RAD)return;const now=performance.now();if(now>RAD.until){RAD=null;return}const r=RADIO[RAD.id],w=WHO[r.who],lines=wrapLines(r.txt,W-48,14),h=30+lines.length*19;
 X.globalAlpha=Math.max(0,Math.min(1,(RAD.until-now)/300,(now-RAD.t0)/120+.2));X.fillStyle='rgba(5,14,34,.86)';X.fillRect(12,92,W-24,h);X.strokeStyle=w.cor;X.lineWidth=1.5;X.strokeRect(12,92,W-24,h);
 txt(w.nome,24,109,11,w.cor,'left');lines.forEach((l,i)=>txtn(l,24,129+i*19,14,'#fff','left'));X.globalAlpha=1}
function drawMis(){if(!S.mis||mode!='play')return;const m=S.mis,t=m.tipo=='abates'?'ABATES  '+Math.min(S.kills.caca,m.alvo.caca)+' / '+m.alvo.caca:m.tipo=='defesa'?'BOMBARDEIROS  '+Math.min(S.kills.bomb,m.alvo.bombardeiro)+' / '+m.alvo.bombardeiro+'     '+(m.def?m.def.nome:'VILA')+'  '+'♥'.repeat(Math.max(0,m.vida-S.leaks))+'♡'.repeat(Math.min(m.vida,S.leaks)):'DERROTE O CHEFE';
 const w=t.length*7.2+26;X.fillStyle='rgba(5,14,34,.78)';X.fillRect(W/2-w/2,46,w,22);txt(t,W/2,62,12,'#ffe066')}
function startMission(mid){const m=MISSIONS[mid],c=CHAPTERS[m.cap-1];const seq=(c.missoes[0]==mid?c.abertura:[]).filter(k=>!story().seen.includes(k));seq.forEach(cardImg);c.encerramento.forEach(cardImg);
 const chain=i=>{if(i>=seq.length){playIdx=selIdx();start(m.cap,mid);return}openCard(seq[i],()=>chain(i+1))};chain(0)}
let capSel=1;
const misOpen=mid=>{const c=CHAPTERS[MISSIONS[mid].cap-1],i=c.missoes.indexOf(mid);return i<=0||(story().stars[c.missoes[i-1]]||0)>=1};
function openChapter(id){capSel=id;mode='cap'}
function drawCap(){const c=CHAPTERS[capSel-1],st=story();bgScene(.84);head('CAPÍTULO '+c.id);txt(c.nome,W/2,120,14,'#9fc4ff');
 c.missoes.forEach((mid,i)=>{const m=MISSIONS[mid],y=140+i*168,open=misOpen(mid),got=st.stars[mid]||0,claimed=st.claimed.includes(mid);
  X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,y,440,160);X.strokeStyle=got==3?'#ffd23f':open?'#ffc400':'#3a4558';X.lineWidth=2;X.strokeRect(20,y,440,160);
  txt(mid+'  '+m.nome,34,y+26,17,open?'#fff':'#8a99b0','left');for(let k=0;k<3;k++)txt('★',W-98+k*26,y+30,22,k<got?'#ffd23f':'#3a4558');
  txt(m.obj,34,y+48,13,'#cfe3ff','left');
  [['','Cumprir a missão'],...m.est].forEach((e,k)=>txt('★ '+e[1],34,y+72+k*18,12,got>k?'#ffd23f':'#8a99b0','left'));
  txt('Recompensa: '+m.rec.xp+' XP · '+m.rec.moedas+' moedas'+(claimed?'  ✓ recebida':''),34,y+146,12,claimed?'#7CFC9A':'#ffd23f','left');
  if(open)btn(got?'REJOGAR':'JOGAR',W-130,y+84,100,44,'#ffc400');else txt('conclua a anterior',W-80,y+112,11,'#6b7a90')});
 backBtn();drawToast()}
// ===== Modo infinito: ondas sem fim, chefe a cada 5 =====
function waveComp(n){const c=Math.min(n,30),m=(n>1&&(n-1)%5==0)?.7:1;if(n%5==0)return{f:6,b:0,boss:1,pair:0};return{f:Math.round((6+1.5*c)*m),b:Math.min(6,Math.floor(c/3)),boss:0,pair:(n>=7&&n%5==2)?1:0}}
const zigP=n=>n<8?0:Math.min(.4,.04*(n-6));
function startWave(n){S.wave=n;S.wq=waveComp(n);S.hurtW=0;if(!S.wq.boss)S.wq.f=Math.max(3,Math.round(S.wq.f*(S.adapt||1)));S.wt=0;S.wt0=S.t;S.wbreak=0}
function spawnForm(n,zig){const x0=70+Math.random()*(W-140),ph=Math.random()*6,fv=Math.floor(Math.random()*3);for(let i=0;i<n;i++){const e=addE(0,x0+(i-(n-1)/2)*38,-20-Math.abs(i-(n-1)/2)*34,ph+(zig?i*.9:0),fv);if(zig)e.zig=1}}
function waves(dt){if(S.tr)return;if(!S.wave){startWave(1);return}
 if(S.wbreak>0){S.wbreak-=dt;if(S.wbreak<=0)startWave(S.wave+1);return}
 const q=S.wq;S.wt-=dt;
 if(S.wt<=0){
  if(q.boss&&!S.boss){S.boss=addE(2,W/2,-120);S.bossT0=S.t;radio('G07');S.r8t=S.t+3.6;S.r9=0;S.r10=0;q.boss=0;S.wt=1.5}
  else if(q.pair&&!S.boss){q.pair=0;for(const x of[W*.3,W*.7]){const e=addE(1,x,-50);e.armor=Math.min(.6,(e.armor||0)+.15);e.elite=1}S.wt=3.5}
  else if(q.f>0&&(q.b<=0||Math.random()>.25)){const n=Math.min(5,q.f),z=n>=3&&Math.random()<zigP(S.wave);if(z){spawnForm(3,true);q.f-=3}else{spawnForm(n);q.f-=n}S.wt=Math.max(1.2,2.6-.03*S.wave)/(S.adapt||1)}
  else if(q.b>0){addE(1,70+Math.random()*(W-140),-50);q.b--;S.wt=3.2}}
 if(q.f<=0&&q.b<=0&&!q.pair&&!q.boss&&!S.boss&&!E.length){if(!S.hurtW){S.cleanW=(S.cleanW||0)+1;if(S.cleanW>=2){S.adapt=Math.min(1.3,(S.adapt||1)+.1);S.cleanW=0}}else S.cleanW=0;ft('ONDA '+S.wave+' COMPLETA',W/2,H/2,'#7CFC9A');PU.push({x:W/2,y:110,t:P.lives<P.pl.lives?'repair':'pile'});S.wbreak=3}}
function startInfinite(){playIdx=selIdx();start();S.inf=true;S.bt=1e9;S.wave=0;S.adapt=1;S.cleanW=0;S.hurtW=0}
function bestWave(){return logged()&&cloud.state&&cloud.state.best&&cloud.state.best.infinito!=null?cloud.state.best.infinito:(SAVE.bestWave||0)}
function infCard(){X.fillStyle='rgba(11,29,58,.92)';X.fillRect(20,410,440,64);X.strokeStyle='#ffc400';X.lineWidth=2;X.strokeRect(20,410,440,64);txt('MODO INFINITO',36,436,18,'#fff','left');txt('Ondas sem fim · chefe a cada 5 ondas · melhor onda: '+bestWave(),36,458,12,'#9fc4ff','left');btn('JOGAR',W-130,418,100,48,'#ffc400')}
function drawInf(){if(!S.inf||mode!='play')return;const t='ONDA  '+S.wave+(S.wq&&!S.wbreak?'     RESTAM  '+(S.wq.f+S.wq.b+E.length):''),w=t.length*7.2+26;X.fillStyle='rgba(5,14,34,.78)';X.fillRect(W/2-w/2,46,w,22);txt(t,W/2,62,12,'#ffe066');
 if(S.wave&&S.wt0!=null&&S.t-S.wt0<2.2){X.globalAlpha=Math.min(1,(2.2-(S.t-S.wt0))/.6);txt('ONDA '+S.wave,W/2,H/2-70,44,'#ffe066');if(S.wq&&(S.wq.boss||S.boss))txt('CHEFE!',W/2,H/2-30,26,'#ff8a7a');X.globalAlpha=1}}
function drawScene(){X.setTransform(2,0,0,2,0,0);({title:drawBase,hangar:drawHangar,shop:drawShop,drones:drawDrones,daily:drawDaily,mech:drawMech,cristais:drawCrystals,dmis:drawDm,puzzle:drawPuzzle,teste:drawTest,missions:drawMissions,levelup:drawLevelUp,chapters:drawChapters,archive:drawArchive,card:drawCard,cap:drawCap})[mode]();drawSnd();drawRadio()}
function useBi(){const p=PLANES[bi];if(!ownsId(p.id)){mode='shop';return}if(selId()==p.id)return;
 if(logged()){const prev=cloud.state.selected;cloud.state.selected=p.id;chooseCloudPlane(p.id).then(ok=>{if(!ok){cloud.state.selected=prev;flash('Não foi possível trocar de avião.')}})}else{SAVE.sel=bi;persist()}
 playIdx=bi;flash('Avião em uso: '+p.nome)}
async function buy(i){const p=PLANES[i];if(busyBuy||ownsId(p.id))return;
 if(coinsNow()<p.cost){flash('Moedas insuficientes.');return}
 if(shopConfirm!=i||performance.now()>shopConfirmT){shopConfirm=i;shopConfirmT=performance.now()+3000;return}
 shopConfirm=-1;
 if(logged()){busyBuy=true;const r=await buyCloudPlane(p.id);busyBuy=false;flash(r&&!r.error?'Avião desbloqueado: '+p.nome:buyErr(r&&r.error))}
 else{SAVE.coins-=p.cost;SAVE.owned.push(p.id);persist();flash('Avião desbloqueado: '+p.nome)}}
function tap(lx,ly){
 if(Math.hypot(lx-W/2,ly-24)<24){toggleMute();return}
 if(mode=='card'){cardTap(lx,ly);return}
 if(mode=='levelup'){showNext();return}
 if((mode=='hangar'||mode=='shop')&&inR(lx,ly,W-112,14,100,34)){mode='drones';di=droneIdx();dConf=-1;return}
 if(mode=='teste'&&!inR(lx,ly,W/2-80,792,160,44)){testTap(lx,ly);return}
 if(mode=='title'&&TEST.on&&inR(lx,ly,8,8,70,28)){mode='teste';return}
 if(mode=='daily'){if(inR(lx,ly,W/2-140,556,280,56))claimDaily();else if(inR(lx,ly,...WBT))claimWeekly();else if(inR(lx,ly,W/2-80,792,160,44))leaveDaily();return}
 if(mode=='title'&&inR(lx,ly,W-152,48,144,30)){openDaily();return}
 if(mode=='mech'&&inR(lx,ly,20,132,440,130)){openCrystals();return}
 if(mode=='cristais'&&!inR(lx,ly,W/2-80,792,160,44)){crTap(lx,ly);return}
 if(mode=='puzzle'){pzTap(lx,ly);return}
 if(mode=='title'){const h=HOT.find(h=>inR(lx,ly,h.x*SX,h.y*SY,h.w*SX,h.h*SY));if(!h)return;
  if(h.ok){mode=h.id;if(h.id=='hangar')bi=Math.max(0,PLANES.findIndex(p=>p.id===selId()))}else flash(h.nome+': em breve!');return}
 if(inR(lx,ly,W/2-80,792,160,44)){mode=mode=='drones'?'hangar':mode=='cristais'?'mech':mode=='dmis'?'missions':mode=='cap'?'chapters':(mode=='chapters'||mode=='archive')?'missions':'title';shopConfirm=-1;return}
 if(mode=='hangar'){if(inR(lx,ly,W/2-140,640,280,56))useBi();else if(ly>180&&ly<600)act(lx<W/2?'ArrowLeft':'ArrowRight')}
 else if(mode=='drones'){if(inR(lx,ly,W/2-140,640,280,56))droneAction();else if(ly>180&&ly<600)act(lx<W/2?'ArrowLeft':'ArrowRight')}
 else if(mode=='shop'){PLANES.forEach((p,i)=>{if(inR(lx,ly,150,124+i*164+98,170,40))buy(i)})}
 else if(mode=='dmis'){dmTap(lx,ly)}
 else if(mode=='missions'){if(inR(lx,ly,20,574,440,64)){PZ=null;mode='puzzle'}else if(inR(lx,ly,20,490,440,64)){if(!logged())flash('Entre na sua conta para ver as missões diárias.',3200);else mode='dmis'}else if(inR(lx,ly,40,320,190,52))mode='chapters';else if(inR(lx,ly,250,320,190,52))mode='archive';else if(inR(lx,ly,W-130,418,100,48))startInfinite()}
 else if(mode=='cap'){CHAPTERS[capSel-1].missoes.forEach((mid,i)=>{if(misOpen(mid)&&inR(lx,ly,W-130,140+i*168+84,100,44))startMission(mid)})}
 else if(mode=='chapters'){CHAPTERS.forEach((c,i)=>{if(inR(lx,ly,W-140,124+i*92+24,120,40))startChapter(c.id)})}
 else if(mode=='archive'){archiveRows().forEach((id,i)=>{if(inR(lx,ly,20,124+i*58,440,50))openCard(id,()=>{mode='archive'})})}}
function act(k){
 if(mode=='card'){if(k=='Enter'||k==' ')cardTap(0,0,true);else if(k=='Escape'&&CARD&&CARD.canSkip)finishCard();return}
 if(mode=='levelup'){if(k=='Enter'||k==' '||k=='Escape')showNext();return}
 if(mode=='cap'){if(k=='Escape')mode='chapters';return}
 if(mode=='chapters'||mode=='archive'){if(k=='Escape')mode='missions';return}
 if(mode=='daily'){if(k=='Enter'||k==' ')claimDaily();else if(k=='Escape')leaveDaily();return}
 if(mode=='dmis'){if(k=='Escape')mode='missions';return}
 if(mode=='puzzle'){if(k=='Escape'){if(PZ)PZ=null;else mode='missions'}return}
 if(mode=='cristais'){if(k=='ArrowLeft')crR=(crR+3)%4;else if(k=='ArrowRight')crR=(crR+1)%4;else if(k=='ArrowUp')crC=(crC+3)%4;else if(k=='ArrowDown')crC=(crC+1)%4;else if(k=='Enter')crEquip();else if(k=='f'||k=='F')crFuse();else if(k=='Escape')mode='mech';return}
 if(mode=='drones'){if(k=='ArrowLeft'){di=(di+DRONES.length-1)%DRONES.length;dConf=-1}else if(k=='ArrowRight'){di=(di+1)%DRONES.length;dConf=-1}else if(k=='Enter'||k==' ')droneAction();else if(k=='Escape')mode='hangar';return}
 if(mode=='hangar'){if(k=='ArrowLeft')bi=(bi+PLANES.length-1)%PLANES.length;else if(k=='ArrowRight')bi=(bi+1)%PLANES.length;else if(k=='Enter'||k==' ')useBi();else if(k=='Escape')mode='title'}
 else if(mode=='missions'){if(k=='Enter'||k==' ')mode='chapters';else if(k=='Escape')mode='title'}
 else if(mode=='shop'){if(k=='Escape'){mode='title';shopConfirm=-1}}
 else if(mode=='over'&&S.ot>.8&&S.sync!='saving'&&(k=='Enter'||k==' '))goTitle()}

reset();requestAnimationFrame(loop);
addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('#auth'))return;keys[e.key]=1;if(mode=='play'&&paused){if(e.key=='p'||e.key=='P'||e.key=='Escape')setPause(paused==2?1:0);e.preventDefault();return}if(mode=='play'&&canPause()&&(e.key=='p'||e.key=='P'||e.key=='Escape')){setPause(1);return}act(e.key);if(mode=='play'&&(e.key=='b'||e.key=='B'||e.key==' ')){useBomb();e.preventDefault()}if(mode=='play'&&e.key.length==1&&'1234'.includes(e.key))useSkill(+e.key-1);if(e.key=='m'||e.key=='M')toggleMute();if(e.key.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.key]=0);
let drag=null;C.addEventListener('pointerdown',e=>{const r=C.getBoundingClientRect(),lx=(e.clientX-r.left)/r.width*W,ly=(e.clientY-r.top)/r.height*H;
if(mode=='play'){if(paused){pauseTap(lx,ly);return}if(Math.hypot(lx-PBT.p[0],ly-24)<22&&canPause()){setPause(1);return}if(Math.hypot(lx-PBT.a[0],ly-24)<22&&canPause()){setPause(2);return}if(Math.hypot(lx-W/2,ly-24)<20){toggleMute();return}if(cmdTap(lx,ly))return;drag={x:e.clientX,y:e.clientY};C.setPointerCapture(e.pointerId)}
else if(mode=='over'){if(S.ot>.8&&S.sync!='saving')goTitle()}
else tap(lx,ly)});
C.addEventListener('pointermove',e=>{if(mode=='puzzle'){pzMove(e);return}if(!drag||mode!='play')return;P.x=Math.max(20,Math.min(W-20,P.x+(e.clientX-drag.x)/sc*1.3));P.y=Math.max(40,Math.min(H-30,P.y+(e.clientY-drag.y)/sc*1.3));drag={x:e.clientX,y:e.clientY}});
C.addEventListener('pointerup',()=>{drag=null;if(PZ)PZ.drag=null});C.addEventListener('pointercancel',()=>drag=null);

document.addEventListener('visibilitychange',()=>{if(document.hidden&&canPause()&&!paused)setPause(1)});
