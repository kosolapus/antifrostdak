
/* ================= МИР: ДВИЖОК ================= */
const plurN=(n,a,b,c)=>{n=Math.abs(n);const d=n%10,h=n%100;return d===1&&h!==11?a:d>=2&&d<=4&&(h<12||h>14)?b:c};
const sgn=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
function initWorld(cfg){
  const W=UNDER_W,D=UNDER_D[S.form];
  Object.assign(S,{v:4,bg:BGS[cfg.bg]?cfg.bg:'foreman',inv:{wood:5,metal:3,parts:2,cloth:3,food:8,crystal:0},items:{},sus:10,rp:0,tech:{},bps:{},
    crew:{},quests:{},bonds:[],rep:{uprava:0,market:0,nii:0,h15:0},map:{},under:{open:false,w:W,d:D,cells:[]},digQ:[],craftQ:[],
    visits:[],insp:null,visitDone:0,trader:null,market:null,orders:[],docs:[],frags:[],fragPlan:[],truth:null,ch:0,gate:false,
    dayDone:false,dayQ:[],dayLog:[],watch:0,distract:0,tank:0,encUsed:{},evUsed:{},duckL:0,hungry:0,strikes:0,dug:0,workedWith:{},apWarm:{},visitedLoc:{},tmr:null});
  S.truth=pick(['heart','loop','machine']);
  // грунт
  const cells=S.under.cells;
  const wt=y=>{const p=D>1?y/(D-1):0;return [['soil',5-3*p],['clay',2+p],['rock',.6+2.4*p],['water',.7],['void',.7+.3*p],['cache',.9],['anom',p>.45?.9:0]]};
  for(let y=0;y<D;y++)for(let x=0;x<W;x++){
    const T=wt(y);let r=rng()*T.reduce((s,q)=>s+q[1],0),t='soil';for(const q of T){r-=q[1];if(r<=0){t=q[0];break}}
    cells.push({x,y,t,p:0,room:null,lvl:0,hot:false,weak:false,seen:false});
  }
  const hx=ri(0,W-1);S.under.hx=hx;ucell(hx,0).t='soil';
  const tx=ri(0,W-1);ucell(tx,D-2).t='tunnel';const gx=ri(0,W-1);ucell(gx,D-1).t='gate';
  if(!cells.some(c=>c.t==='cache'&&c.y<D-1))for(let i=0;i<20;i++){const c=pick(cells);if(c.t!=='gate'&&c.t!=='tunnel'&&!(c.x===hx&&c.y===0)){c.t='cache';break}}
  if(!cells.some(c=>c.t==='anom'))for(let i=0;i<30;i++){const c=pick(cells);if(c.y>=D-2&&!['gate','tunnel','cache'].includes(c.t)){c.t='anom';break}}
  // город: у каждой зимы свой набор мест
  const ks=Object.keys(LOCS);const must=['market','dump','forest','railway'];
  const near=pickN(ks.filter(k=>!must.includes(k)),S.N<=9?3:S.N<=14?5:7);
  ks.forEach(k=>{const on=must.includes(k)||near.includes(k);S.map[k]={on,known:must.includes(k)||(on&&near.indexOf(k)<2),stock:LOCS[k].stock+ri(-1,1),vis:0}});
  // ключи двери
  const okF=f=>f.from==='dig'||f.from==='trader'||(f.from.startsWith('res:')?resIn(f.from.slice(4))||f.from==='res:mitya':S.map[f.from]&&S.map[f.from].on);
  const pool=shuffleR(FRAGS.filter(okF));const used={};
  pool.forEach(f=>{const g=f.from.split(':')[0];if(S.fragPlan.length<3&&!used[g]){used[g]=1;S.fragPlan.push(f.id)}});
  pool.forEach(f=>{if(S.fragPlan.length<3&&!S.fragPlan.includes(f.id))S.fragPlan.push(f.id)});
  // комиссии
  const every=S.problem==='generous'?3.4:4.6;let d=Math.max(3,Math.round(every*.8));
  S.insp=pick(Object.keys(INSPECTORS));
  while(d<S.N){S.visits.push({day:d,done:false});d+=Math.max(3,Math.round(every+rng()*1.6-.8))}
  // черты председателя
  if(S.bg==='foreman')S.inv.wood+=6;
  if(S.bg==='trader')S.heat+=25;
  if(S.bg==='engineer'){learnBp();learnBp()}
  // отношения
  const bp=BONDS.filter(b=>resIn(b.a)&&resIn(b.b));
  S.bonds=pickN(bp,Math.min(bp.length,S.N<=9?2:4)).map(b=>({a:b.a,b:b.b,k:b.k,i:BONDS.indexOf(b),day:ri(3,Math.max(3,S.N-1)),done:false}));
  if(RQ.mitya)S.quests.mitya={st:0,on:false,done:false,prog:0};
  S.trDay=ri(3,5);
}
const shuffleR=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pickN=(a,n)=>shuffleR(a).slice(0,n);
function addCrew(k){
  if(S.crew[k]||!STATS[k])return;
  const st=STATS[k].slice();const i=ri(0,3),j=ri(0,3);st[i]=clamp(st[i]+1,0,4);if(j!==i)st[j]=clamp(st[j]-1,0,4);
  S.crew[k]={st,tr:pick(Object.keys(TRAITS)),en:80,sick:0,job:null,loc:null,love:0,loyal:false,warmD:0};S.crew[k].cT=mods(k).cold||0;
  S.quests[k]={st:0,on:false,done:false,prog:0};
}
/* ---------- люди ---------- */
const crewKeys=()=>Object.keys(S.crew);
function ableCrew(){return crewKeys().filter(k=>S.crew[k].sick<=0)}
function mods(k){const c=S.crew[k],o={};const add=m=>{if(m)for(const q in m){if(q==='energy'||q==='food')o[q]=(o[q]===undefined?1:o[q])*m[q];else o[q]=(o[q]||0)+m[q]}};
  if(c){add(TRAITS[c.tr]&&TRAITS[c.tr].m);if(c.loyal&&RQ[k])add(RQ[k].perkm)}return o}
function skillOf(k,s){const c=S.crew[k];if(!c)return 0;let v=c.st[SK.indexOf(s)]+(mods(k)[s]||0);if(s==='hands'&&S.items.crowbar)v+=.3;return clamp(v,0,5)}
const coldMul=k=>clamp(1-(mods(k).cold||0)*.06,.3,1.6);
function luckOf(k){return (mods(k).luck||0)}
function resName(k){return k==='mitya'?'Дед Митя':RES[k]?RES[k].n:k}
function groupSkill(ks,s){if(!ks.length)return {v:0,k:null};let b=ks[0];ks.forEach(k=>{if(skillOf(k,s)>skillOf(b,s))b=k});let v=skillOf(b,s);ks.forEach(k=>{if(k!==b)v+=skillOf(k,s)*.25});return {v,k:b}}
function checkP(ks,ch){const g=groupSkill(ks,ch.skill);let l=0;ks.forEach(k=>l+=luckOf(k));
  let bond=0;S.bonds.forEach(b=>{if(ks.includes(b.a)&&ks.includes(b.b))bond+=b.k==='friend'?.1:-.1});
  let lv=0;ks.forEach(k=>lv+=clamp(S.crew[k]?S.crew[k].love:0,-2,3)*.02);
  return clamp(.52+lv+.2*(g.v-ch.v)+l+bond+.04*roomLvl('bunk'),.08,.95)}
function energyCost(k){return WB.energyJob*(mods(k).energy||1)*(S.tech.life3?.8:1)*(S.bg==='retired'?.95:1)}
function tireAll(ks,m){ks.forEach(k=>{const c=S.crew[k];if(c)c.en=clamp(c.en-energyCost(k)*m,0,100)})}
function hurt(k,days){const c=S.crew[k];if(!c)return;const med=roomLvl('medbay');c.sick=Math.max(c.sick,Math.max(1,days-med));c.job=null}
/* ---------- ресурсы ---------- */
const invCap=()=>WB.cap+WB.capPer*roomSum('storage');
const have=k=>k==='heat'?S.heat:k==='coal'?S.coal:k==='trust'?S.trust:k==='sus'?S.sus:k==='rp'?S.rp:(S.inv[k]||0);
function gain(k,n){
  if(!n)return 0;
  if(k==='heat'||k==='coal'||k==='rp'){S[k]=Math.max(0,S[k]+n);return n}
  if(INVK.includes(k)){const c=k==='crystal'?99:invCap(),b=S.inv[k];S.inv[k]=clamp(b+n,0,Math.max(c,b));return S.inv[k]-b}
  return 0;
}
function canAfford(c){if(!c)return true;for(const k in c){if(k==='item'){for(const i in c.item)if((S.items[i]||0)<c.item[i])return false}else if(have(k)<c[k])return false}return true}
function payCost(c){if(!c)return;for(const k in c){if(k==='item'){for(const i in c.item)takeItem(i,c.item[i])}else if(k==='trust')addTrust(-c[k],'Цена решения');else if(k==='sus')addSus(-c[k]);else gain(k,-c[k])}}
function giveItem(k,n){if(!ITEMS[k])return;S.items[k]=(S.items[k]||0)+(n||1)}
function takeItem(k,n){S.items[k]=(S.items[k]||0)-(n||1);if(S.items[k]<=0)delete S.items[k]}
function addSus(n){if(n>0)n*=(S.bg==='retired'?.75:1)*(S.tech.life2?.67:1)*(S.F<=2?.8:1);S.sus=clamp(S.sus+n,0,100)}
function costTxt(c){if(!c)return '';return Object.keys(c).map(k=>k==='item'?Object.keys(c.item).map(i=>'−'+(c.item[i]>1?c.item[i]+' ':'')+ITEMS[i].e+' '+ITEMS[i].n.toLowerCase()).join(' · '):`−${c[k]} ${RSC[k][0]}`).join(' · ')}
function fxTxt(fx){
  const o=[];if(!fx)return '';
  for(const k in fx){const v=fx[k];
    if(RSC[k])o.push(`${sgn(v)} ${RSC[k][0]}`);
    else if(k==='energy')o.push(`${sgn(v)} сил`);
    else if(k==='hurt')o.push('🤕 кто-то сляжет');
    else if(k==='item')Object.keys(v).forEach(i=>o.push(`${v[i]>0?'+':'−'}${ITEMS[i].e} ${ITEMS[i].n.toLowerCase()}`));
    else if(k==='doc')o.push('📄 документ');else if(k==='bp')o.push('📐 чертёж');else if(k==='frag')o.push('🗝 фрагмент кода');
    else if(k==='rep')Object.keys(v).forEach(f=>o.push(`${FRAC[f][0]} ${v[f]>0?'+':'−'}${Math.abs(v[f])}`));
    else if(k==='reveal')o.push('🗺 новое место');else if(k==='pipe'||k==='wire'||k==='flue')o.push(`${k==='pipe'?'🚰':k==='wire'?'⚡':'🔥'} износ ${sgn(v)}`);
    else if(k==='warm')o.push(`дом ${sgn(v)}°`);
    else if(k==='love')Object.keys(v).forEach(r=>{if(S.crew[r]||r==='mitya')o.push(`${v[r]>0?'💛':'💔'} ${resName(r)}`)});
  }
  return o.join(' · ');
}
function applyFx(fx,ks,why){
  if(!fx)return '';ks=ks||[];const real={};let full=false;
  for(const k in fx){const v=fx[k];
    if(k==='trust'){addTrust(v,why||'Решение председателя');real[k]=v}
    else if(k==='sus'){addSus(v);real[k]=v}
    else if(RSC[k]){const g=gain(k,v);if(v>0&&INVK.includes(k)){if(g)real[k]=g;if(g<v)full=true}else real[k]=v}
    else if(k==='energy'){(ks.length?ks:ableCrew()).forEach(r=>{if(S.crew[r])S.crew[r].en=clamp(S.crew[r].en+v,0,100)});real[k]=v}
    else if(k==='hurt'){const c=ks.length?ks:ableCrew();if(c.length){const r=pick(c);hurt(r,v);real.hurt=v;real._h=r}}
    else if(k==='item'){for(const i in v){if(v[i]>0)giveItem(i,v[i]);else if(S.items[i])takeItem(i,-v[i])}real.item=v}
    else if(k==='doc'){for(let i=0;i<v;i++)findDoc(v);real.doc=v}
    else if(k==='bp'){const b=learnBp();if(b)real.bp=1;else{S.rp+=3;real.rp=(real.rp||0)+3}}
    else if(k==='frag'){if(giveFrag()){real.frag=1;checkChapter()}else{gain('crystal',1);real.crystal=1}}
    else if(k==='rep'){for(const f in v)S.rep[f]=clamp((S.rep[f]||0)+v[f],-5,5);real.rep=v}
    else if(k==='reveal'){if(revealLoc())real.reveal=1;else{gain('food',2);real.food=(real.food||0)+2}}
    else if(k==='pipe'||k==='wire'||k==='flue'){const f=pick(activeFloors());S.floors[f][k]=clamp(S.floors[f][k]+v,0,99);real[k]=v}
    else if(k==='warm'){activeApts().forEach(a=>a.warmth=clamp(a.warmth+v,0,100));real[k]=v}
    else if(k==='love'){for(const r in v)if(S.crew[r])S.crew[r].love+=v[r];real.love=v}
    else if(k==='flag')S.flags['w_'+v]=true;
  }
  let s=fxTxt(real);if(real._h)s=s.replace('кто-то сляжет',resName(real._h)+(RES[real._h]&&['hockey','students'].includes(real._h)?' слегли':' — в постель')+' на '+S.crew[real._h].sick+' дн.');
  return s;
}
function learnBp(k){const l=Object.keys(ITEMS).filter(i=>!knownItem(i)&&(k?i===k:i!=='kit_anom'));if(!l.length)return null;const b=k||pick(l);S.bps[b]=true;toast('📐 Чертёж: '+ITEMS[b].n,'good');return b}
const knownItem=i=>!!(ITEMS[i].known||S.bps[i]);
function revealLoc(){const l=Object.keys(S.map).filter(k=>S.map[k].on&&!S.map[k].known);if(!l.length)return null;const k=pick(l);S.map[k].known=true;toast('🗺 На карте: '+LOCS[k].n,'good');return k}
function findDoc(){
  const mine=DOCS.filter(d=>(!d.truth||(d.truth===S.truth&&S.docs.length>=2))&&!S.docs.includes(d.id));if(!mine.length)return null;
  const own=mine.filter(d=>d.truth);const fresh=l=>{const n=l.filter(d=>!(META.docs||{})[d.id]);return n.length?n:l};
  let pool=fresh(own.length&&rng()<.55?own:mine);const nl=pool.filter(d=>!/_last$/.test(d.id));if(nl.length)pool=nl;const d=pick(pool);
  S.docs.push(d.id);META.docs=META.docs||{};META.docs[d.id]=1;saveMeta();S.dayLog.push({e:'📄',t:'Найден документ: «'+d.n+'»'});toast('📄 '+d.n,'good');return d;
}
function giveFrag(id){const left=S.fragPlan.filter(f=>!S.frags.includes(f));if(!left.length)return null;const f=id&&left.includes(id)?id:left[0];S.frags.push(f);toast('🗝 Фрагмент кода '+S.frags.length+'/3','good');SND.chime();return FRAGS.find(x=>x.id===f)}
function fragFrom(src){return S.ch>=1&&S.fragPlan.map(id=>FRAGS.find(f=>f.id===id)).find(f=>f&&f.from===src&&!S.frags.includes(f.id))}
/* ---------- подполье ---------- */
const ucell=(x,y)=>S.under.cells[y*S.under.w+x];
const uid=c=>c.y*S.under.w+c.x;
const isDug=c=>c.t==='open'||c.t==='room';
function uneigh(c){const o=[];if(c.x>0)o.push(ucell(c.x-1,c.y));if(c.x<S.under.w-1)o.push(ucell(c.x+1,c.y));if(c.y>0)o.push(ucell(c.x,c.y-1));if(c.y<S.under.d-1)o.push(ucell(c.x,c.y+1));return o}
function canDig(c){return S.under.open&&!isDug(c)&&c.t!=='gate'&&((c.y===0&&c.x===S.under.hx)||uneigh(c).some(isDug))}
function knowCell(c){return isDug(c)||c.seen||S.tech.dig2||c.t==='gate'&&uneigh(c).some(isDug)}
function lookAround(){S.under.cells.forEach(c=>{if(isDug(c))uneigh(c).forEach(n=>{n.seen=true;if(S.items.lantern)uneigh(n).forEach(m=>m.seen=true)})});const h=ucell(S.under.hx,0);if(S.under.open)h.seen=true}
function dugCells(){return S.under.cells.filter(isDug)}
function roomsOf(k){return S.under.cells.filter(c=>c.room===k&&c.ready<=S.day)}
function roomPow(c){return (c.hot?1.5:1)*c.lvl}
function roomSum(k){return S.under?Math.round(roomsOf(k).filter(roomOn).reduce((s,c)=>s+roomPow(c),0)*2)/2:0}
function roomLvl(k){return Math.floor(roomSum(k))}
function roomOn(c){const R0=ROOMS[c.room];return !R0.load||electricOk()||genOn()}
function roomLoad(){return S.under?S.under.cells.reduce((s,c)=>s+(c.room&&c.ready<=S.day?(ROOMS[c.room].load||0):0),0):0}
function roomCost(k,l){const o={};for(const r in ROOMS[k].c)o[r]=Math.round(ROOMS[k].c[r]*(l===0?1:l===1?1.3:1.8));if(l===2)o.crystal=1;return o}
function buildRoom(i,k){
  const c=S.under.cells[i],R0=ROOMS[k];if(!c||c.t!=='open'||S.phase!=='planning'||(R0.tech&&!S.tech[R0.tech]))return;
  const cost=roomCost(k,0);if(!canAfford(cost))return;payCost(cost);c.t='room';c.room=k;c.lvl=1;c.ready=S.day+1;c.weak=false;
  addSus(2);SND.place();toast(R0.e+' '+R0.n+': откроется завтра утром','good');afterWorld();
}
function upRoom(i){const c=S.under.cells[i];if(!c||!c.room||c.lvl>=(S.tech.dig3?3:2)||S.phase!=='planning')return;const cost=roomCost(c.room,c.lvl);if(!canAfford(cost))return;payCost(cost);c.lvl++;SND.place();toast(ROOMS[c.room].n+' — уровень '+c.lvl,'good');afterWorld()}
function razeRoom(i){const c=S.under.cells[i];if(!c||!c.room||S.phase!=='planning')return;const k=c.room;for(const r in ROOMS[k].c)if(r!=='crystal')gain(r,Math.floor(ROOMS[k].c[r]*.5));c.t='open';c.room=null;c.lvl=0;SND.thud();toast('Комната разобрана, половина материалов вернулась');afterWorld()}
function toggleDig(i){const c=S.under.cells[i];if(!c)return;if(S.digQ.includes(i))S.digQ=S.digQ.filter(q=>q!==i);else{if(!canDig(c))return;S.digQ.push(i)}SND.click();afterWorld()}
function afterWorld(){if(S.phase==='planning')forecast();refreshAll();refreshUnder();reopenSheet();saveSoon()}
function digLoot(c){
  const L={},g=(k,a,b)=>{const n=ri(a,b);if(n)L[k]=(L[k]||0)+n};
  if(c.t==='soil'){if(rng()<.4)g('wood',1,2)}
  else if(c.t==='clay'){g('metal',0,1);if(rng()<.3)g('cloth',1,2)}
  else if(c.t==='rock'){g('metal',1,3);g('coal',1,2)}
  else if(c.t==='void'){L.rp=1}
  else if(c.t==='cache'){const v=ri(0,3);if(v===0){g('metal',3,5);g('parts',2,3)}else if(v===1){g('food',4,6);g('cloth',2,3)}else if(v===2){g('heat',20,35);g('parts',1,2)}else{g('coal',4,6);g('wood',3,4)}L.doc=1}
  else if(c.t==='anom'){g('crystal',1,2);L.rp=2}
  else if(c.t==='tunnel'){L.doc=1;g('parts',2,3);g('metal',2,3)}
  return L;
}
function finishCell(c){
  const t=c.t,L=digLoot(c);c.p=0;c.hot=t==='anom';c.t='open';c.seen=true;S.dug++;S.digQ=S.digQ.filter(q=>q!==uid(c));
  if(!S.tech.dig1){if(S.inv.wood>0)S.inv.wood--;else c.weak=true}
  addSus(1.8);lookAround();
  const s=applyFx(L);S.dayLog.push({e:'⛏',t:`Прокопали: ${CELLN[t][0].toLowerCase()}${s?' · '+s:''}${c.weak?' · подпорок не хватило, свод держится на честном слове':''}`});
  if(t==='water'){S.floors[0].pipe=clamp(S.floors[0].pipe+25,0,99);S.dayQ.push({k:'flood'})}
  if(t==='tunnel'){S.flags.tunnel=true;if(S.ch<3)S.dayQ.push({k:'chapter',arg:2})}
  else if(!S.flags.tunnel&&gateReach()){S.flags.tunnel=true;if(S.ch<3)S.dayQ.push({k:'chapter',arg:2})}
  const fr=fragFrom('dig');if(fr&&(t==='cache'||t==='tunnel'||S.dug>=5)){giveFrag(fr.id);S.dayQ.push({k:'frag',arg:fr.id})}
  else if(rng()<.42){const ev=pickEv(DIG_EV,'dig',e=>(!e.t0||e.t0===t)&&(!e.truth||(e.truth===S.truth&&S.docs.length>=2)));if(ev)S.dayQ.push({k:'ev',src:'DIG_EV',id:ev.id,ks:crewKeys().filter(k=>S.crew[k].job==='dig')})}
  return t;
}
/* ---------- события ---------- */
const EVSRC=()=>({DIG_EV,HOUSE_EV,ENC,NEIGH15});
function evKeyNeedOk(e){return (!e.act||[].concat(e.act).includes(S.act))&&(!e.needRes||!!S.crew[e.needRes])&&(!e.needRoom||roomsOf(e.needRoom).length>0)}
function pickEv(list,ns,f){const l=list.filter(e=>!S.evUsed[ns+e.id]&&evKeyNeedOk(e)&&(!f||f(e)));if(!l.length)return null;const seen=META.ev=META.ev||{},fr=l.filter(e=>!(META.runs-seen[ns+e.id]<=4));const e=pick(fr.length?fr:l);S.evUsed[ns+e.id]=S.day;seen[ns+e.id]=META.runs;return e}
function houseCond(){const c=[];if(S.hungry>0||S.inv.food<3)c.push('hungry');if(S.sus>=50)c.push('sus');if(!electricOk())c.push('dark');const h=S.hist[S.hist.length-1];if(h){if(h.cold>h.warm*.5)c.push('cold');if(h.hot>1)c.push('hot')}if(S.heat>110)c.push('rich');return c}
/* карточка по декларативному событию */
function declCard(ev,ks,kicker,after){
  ks=(ks||[]).filter(k=>S.crew[k]);const team=ks.length?ks:ableCrew();
  return {emoji:ev.e,art:ev.art,kicker,title:ev.n,text:ev.t,choices:ev.ch.filter(c=>!(c.need&&c.need.res&&!S.crew[c.need.res])).map(c=>{
    const sub=[];let dis=false;
    if(c.need&&c.need.res&&!S.crew[c.need.res]){dis=true;sub.push('нужен жилец: '+resName(c.need.res))}
    if(c.cost){sub.push(costTxt(c.cost));if(!canAfford(c.cost))dis=true}
    if(c.check){const p=checkP(team,c.check),g=groupSkill(team,c.check.skill);sub.push(`${SKI[c.check.skill][0]} ${SKI[c.check.skill][1]} ${c.check.v} · ${Math.round(p*100)}%${g.k?' · '+resName(g.k):''}`)}
    else{const s=fxTxt(c.ok&&c.ok.fx);if(s)sub.push(s)}
    return {l:c.l,s:sub.join(' · '),dis,fx(){
      payCost(c.cost);const good=!c.check||rng()<checkP(team,c.check);const out=good?c.ok:c.fail;
      const s=applyFx(out&&out.fx,ks,ev.n);if(good)SND.chime();else SND.sad();
      showCard({emoji:good?ev.e:'💢',kicker:c.check?(good?'ПОЛУЧИЛОСЬ':'НЕ ВЫШЛО'):kicker,cls:c.check?(good?'okc':'danger'):'',title:ev.n,text:(out&&out.t)||'',extra:s?`<div class="fxline">${s}</div>`:'',choices:[{l:'Дальше',hot:true,fx(){if(after)after()}}]});
    }}})};
}
/* ---------- день ---------- */
function setJob(k,j,loc){const c=S.crew[k];if(!c||S.dayDone||S.phase!=='planning')return;if(c.sick>0){toast(resName(k)+': постельный режим','warn');return}
  if(j==='out'&&crewKeys().filter(q=>q!==k&&S.crew[q].job==='out'&&S.crew[q].loc===loc).length>=3){toast('В одну вылазку — не больше трёх','warn');return}
  c.job=c.job===j&&c.loc===(loc||null)?null:j;c.loc=c.job==='out'?loc:null;SND.click();afterWorld()}
function jobOpen(j){return j==='dig'?S.under.open:j==='green'?roomsOf('greenhouse').length+roomsOf('mushroom').length>0:true}
function workOf(k,s){return WB.digBase+skillOf(k,s)*.8}
function autoAssign(all){
  if(all)crewKeys().forEach(k=>{S.crew[k].job=null;S.crew[k].loc=null});
  const free=ableCrew().filter(k=>!S.crew[k].job);const ks=free.sort((a,b)=>S.crew[b].en-S.crew[a].en);
  const n=ks.length;let digN=S.under.open?Math.max(1,Math.round(n*.3)):0,outN=Math.max(1,Math.round(n*.35)),fixed=0,ag=S.sus>40?1:0,lab=roomsOf('lab').length?1:0;
  if(S.under.open&&!S.digQ.length){const c=S.under.cells.filter(canDig).sort((a,b)=>CELLH[a.t]-CELLH[b.t]);if(c[0])S.digQ.push(uid(c[0]));else digN=0}
  const best=s=>ks.filter(k=>!S.crew[k].job&&S.crew[k].en>=30).sort((a,b)=>skillOf(b,s)-skillOf(a,s))[0];
  const put=(j,s,loc)=>{const k=best(s);if(k){S.crew[k].job=j;S.crew[k].loc=loc||null}};
  ks.forEach(k=>{if(S.crew[k].en<30)S.crew[k].job='rest'});
  const low=INVK.filter(r=>r!=='crystal').sort((a,b)=>S.inv[a]-S.inv[b])[0];
  const locs=Object.keys(S.map).filter(k=>S.map[k].known&&S.map[k].stock>0);
  const loc=locs.sort((a,b)=>lootScore(b,low)-lootScore(a,low))[0];
  if(loc)for(let i=0;i<Math.min(3,outN);i++)put('out',i?LOCS[loc].skill:'legs',loc);
  for(let i=0;i<digN;i++)put('dig','hands');
  if(S.craftQ.length)put('craft','hands');
  if(ag)put('agit','tongue');if(lab)put('lab','head');
  if(jobOpen('green'))put('green','head');
  if(best('hands'))put('fix','hands');
  ks.filter(k=>!S.crew[k].job).forEach(k=>S.crew[k].job='rest');
  SND.click();afterWorld();
}
function lootScore(l,low){const L=LOCS[l].loot;let s=0;for(const k in L)s+=(L[k][0]+L[k][1])/2*(PRICE[k]||1)*(k===low?2.5:1)*(INVK.includes(k)&&S.inv[k]>=invCap()?0:1);return s/(1+LOCS[l].risk*.3)}
function runDay(){
  if(S.dayDone||S.phase!=='planning'||cardOpen)return;
  closeSheet();S.dayLog=[];S.dayQ=[];S.watch=0;S.distract=(S.bg==='retired'?1:0)+(S.tech.life4?1:0)+1;S.dayDone=true;
  const by=j=>crewKeys().filter(k=>S.crew[k].job===j&&S.crew[k].sick<=0);
  crewKeys().forEach(k=>{const c=S.crew[k];if(c.job&&c.job!=='rest'&&c.en<15){c.job='rest';S.dayLog.push({e:'😮‍💨',t:resName(k)+': сил нет, сегодня отдых дома'})}});
  const log=(e,t)=>S.dayLog.push({e,t});
  // вылазки
  const locs=[...new Set(by('out').map(k=>S.crew[k].loc))];
  if(locs.length)spawnWalkers(by('out'),1);
  locs.forEach(l=>goOut(l,by('out').filter(k=>S.crew[k].loc===l)));
  // копать
  const dg=by('dig');
  if(dg.length){
    let w=dg.reduce((s,k)=>s+workOf(k,'hands'),0)*(S.bg==='foreman'?1.3:1)*(S.items.crowbar?1.2:1)*(S.tech.dig1?1.2:1)*(S.tech.dig2?1.2:1);
    if(!S.digQ.length)log('⛏','Копать нечего: отметьте клетку под домом. Бригада подмела подвал');
    const n0=S.digQ.length;
    while(w>0&&S.digQ.length){const c=S.under.cells[S.digQ[0]];if(!canDig(c)){S.digQ.shift();continue}const need=CELLH[c.t]-c.p;if(w>=need){w-=need;finishCell(c)}else{c.p+=w;w=0;log('⛏',`Копают: ${knowCell(c)?CELLN[c.t][0].toLowerCase():'неизвестность'} — ${Math.round(c.p/CELLH[c.t]*100)}%`)}}
    if(n0)tireAll(dg,1);
  }
  // мастерская
  const cr=by('craft');
  if(cr.length){
    let w=cr.reduce((s,k)=>s+1+skillOf(k,'hands')*.7+skillOf(k,'head')*.25,0)*(1+.4*roomSum('workshop'))*(S.bg==='engineer'?1.25:1);
    if(!S.craftQ.length)log('🔨','В мастерской точили карандаши: очередь пуста');else tireAll(cr,.8);
    while(w>0&&S.craftQ.length){const q=S.craftQ[0],need=ITEMS[q.k].w-q.p;if(w>=need){w-=need;S.craftQ.shift();giveItem(q.k);log(ITEMS[q.k].e,'Готово: '+ITEMS[q.k].n)}else{q.p+=w;w=0}}
  }
  // обход
  by('fix').forEach(k=>{let best=null;activeFloors().concat(0).forEach(f=>['pipe','wire','flue'].forEach(t=>{const v=S.floors[f][t];if(!best||v>best.v)best={f,t,v}}));
    const d=8+4*skillOf(k,'hands');S.floors[best.f][best.t]=Math.max(0,best.v-d);if(best.t==='pipe')S.floors[best.f].frozen=false;tireAll([k],.8);
    log('🔧',`${resName(k)}: ${best.t==='pipe'?'трубы':best.t==='wire'?'проводка':'дымоход'}, ${best.f?'этаж '+best.f:'подвал'}, −${Math.round(Math.min(best.v,d))}`)});
  // наука
  let rp=0;by('lab').forEach(k=>{rp+=(1+skillOf(k,'head'))*(roomLvl('lab')?1+.5*roomSum('lab'):.55);tireAll([k],.6)});
  if(S.bg==='librarian')rp+=2;if(rp){rp=Math.round(rp*10)/10;S.rp+=rp;if(by('lab').length)log('📐','Наука: +'+String(rp).replace('.',','))}
  // огород
  const gb=by('green');let fd=0;roomsOf('greenhouse').filter(roomOn).forEach(c=>fd+=(1+c.lvl)*(c.hot?1.5:1)+(S.tech.life1?1:0));roomsOf('mushroom').forEach(c=>fd+=c.lvl*(c.hot?1.5:1)+(S.tech.life1?1:0));
  if(fd){gb.forEach(k=>{fd+=1+skillOf(k,'head')*.5;tireAll([k],.6)});fd=gain('food',Math.round(fd));log('🥬','Подпольный урожай: +'+fd+' 🥫')}
  // агитация
  by('agit').forEach((k,i)=>{const d=(1+skillOf(k,'tongue'))/(i+1);S.sus=clamp(S.sus-d,0,100);S.distract++;if(skillOf(k,'tongue')>=2)addTrust(1,'Разговор по душам: '+resName(k));tireAll([k],.6);log('🗣',`${resName(k)}: подозрение −${Math.round(d)}`)});
  // дежурство
  by('watch').forEach(k=>{S.watch++;tireAll([k],.7)});if(S.watch)log('🧯','На ночь дежурят: '+by('watch').map(resName).join(', '));
  by('rest').forEach(k=>{S.crew[k].en=clamp(S.crew[k].en+WB.restE,0,100)});
  // ссоры и дружбы
  S.bonds.forEach(b=>{const A=S.crew[b.a],B=S.crew[b.b];if(A&&B&&A.job&&A.job===B.job&&A.job!=='rest'&&A.loc===B.loc){if(b.k==='feud'){A.en-=8;B.en-=8;A.en=Math.max(0,A.en);B.en=Math.max(0,B.en);log('💢',resName(b.a)+' и '+resName(b.b)+' ругались весь день')}else log('🤝',resName(b.a)+' и '+resName(b.b)+' сработались')}});
  const team=by('dig').concat(cr);if(team.length>=2&&rng()<.5)log('💬',pick(CLUB_LINES));
  S.dayQ.push({k:'report'});
  SND.whoosh();refreshAll();refreshUnder();saveRun();
  setTimeout(()=>{if(S&&!cardOpen)nextDayCard()},locs.length&&!reduced?900:60);
}
function goOut(l,ks){
  const L=LOCS[l],M=S.map[l];M.vis++;S.visitedLoc[l]=1;
  tireAll(ks,.75+.2*L.dist);const eat=Math.min(S.inv.food,Math.ceil(ks.length*.5));S.inv.food-=eat;if(eat<Math.ceil(ks.length*.5))ks.forEach(k=>S.crew[k].en=Math.max(0,S.crew[k].en-12));
  const g=groupSkill(ks,L.skill);let m=(.55+.17*g.v+.14*(ks.length-1))*(S.items.sled?1.3:1)*(M.stock>0?1:.25)*(L.skill==='tongue'&&S.rep.market>0?1.1:1);
  const fx={};for(const r in L.loot){const [a,b]=L.loot[r];const n=Math.round((a+rng()*(b-a))*m);if(n>0)fx[r]=n}
  if(M.stock>0){M.stock--;if(L.items&&L.items.length&&rng()<.22)fx.item={[pick(L.items)]:1}}
  if(rng()<(S.bg==='librarian'?.34:.2)+(l==='nii'||l==='library'?.25:0))fx.doc=1;
  if(rng()<.22)fx.reveal=1;
  const s=applyFx(fx,ks);
  // мороз
  let cold=(curTemp()-14)*.009+L.risk*.035;if(S.items.coat)cold*=.5;if(S.tech.life3)cold*=.5;if(S.items.lantern)cold*=.8;
  let ill='';ks.forEach(k=>{if(rng()<cold*coldMul(k)){hurt(k,2);ill+=` ${resName(k)}: простуда.`}});
  S.dayLog.push({e:L.e,t:`${L.n} (${ks.map(resName).join(', ')}): ${M.stock<=0&&M.vis>1?L.empty+' ':''}${s||'пусто'}${ill?' ·'+ill:''}`});
  if(l==='market')S.market={day:S.day,pr:rollPrices(null)};
  ks.forEach(k=>{const q=S.quests[k];if(q&&q.on){const n=RQ[k].steps[q.st].need;if(n.visit===l)q.prog=1}});if(S.quests.mitya&&S.quests.mitya.on){const n=RQ.mitya.steps[S.quests.mitya.st].need;if(n.visit===l)S.quests.mitya.prog=1}
  const fr=fragFrom(l);
  if(fr&&(M.vis>=2||rng()<.6)){giveFrag(fr.id);S.dayQ.push({k:'frag',arg:fr.id})}
  else{const pool=ENC.filter(e=>e.loc&&e.loc.includes(l)),gen=ENC.filter(e=>!e.loc);
    const f=e=>!e.truth||(e.truth===S.truth&&S.docs.length>=2);
    let ev=pickEv(rng()<.75?pool:gen,'enc',f)||pickEv(gen,'enc',f)||pickEv(pool,'enc',f);if(ev&&S.dayQ.filter(q=>q.src==='ENC').length<2)S.dayQ.push({k:'ev',src:'ENC',id:ev.id,ks:ks.slice(),loc:l})}
}
function nextDayCard(){
  while(S.dayQ&&S.dayQ.length){
    saveRun();const q=S.dayQ.shift();let c=null;
    if(q.k==='ev'){const e=EVSRC()[q.src].find(x=>x.id===q.id);if(e)c=declCard(e,q.ks,q.loc?LOCS[q.loc].e+' '+LOCS[q.loc].n.toUpperCase()+' · '+(q.ks||[]).map(resName).join(', '):q.src==='DIG_EV'?'⛏ ПОД ДОМОМ':kick())}
    else if(q.k==='frag'){const f=FRAGS.find(x=>x.id===q.arg);c={emoji:'🗝',kicker:'ФРАГМЕНТ КОДА '+(S.frags.indexOf(q.arg)+1)+'/3',cls:'okc',title:f.n,text:f.t,choices:[{l:'Спрятать за подкладку',hot:true,fx(){checkChapter()}}]}}
    else if(q.k==='chapter')c=chapterCard(q.arg);
    else if(q.k==='flood')c={emoji:'🌊',kicker:'⛏ ПОД ДОМОМ',title:'Пошла вода',text:'Лопата звякнула, стена вздохнула, и подвал познакомился с подземной речкой. Вода не ледяная. Это странно — и об этом потом.',choices:[
      {l:'Забить пробку',s:'−2 🪵 −1 🔩',dis:!canAfford({wood:2,metal:1}),hot:true,fx(){payCost({wood:2,metal:1});S.floors[0].pipe=Math.max(0,S.floors[0].pipe-25);toast('Вода ушла в стену, стена не возражает','good')}},
      {l:'Вычерпать вёдрами',s:'Бригада устанет: −15 сил всем',fx(){ableCrew().forEach(k=>S.crew[k].en=Math.max(0,S.crew[k].en-15));S.floors[0].pipe=Math.max(0,S.floors[0].pipe-20)}},
      {l:'Пусть течёт в котельную',s:'Котёл нельзя улучшать, пока не осушите подвал',fx(){S.flags.flood=true}}]};
    else if(q.k==='gate')c=gateCard();
    else if(q.k==='report')c=reportCard();
    if(c){showCard(c);saveRun();return true}
  }
  refreshAll();refreshUnder();saveRun();return false;
}
function reportCard(){
  if(!S.dayLog.length)return null;
  return {kicker:kick('ИТОГИ СМЕНЫ'),emoji:'📋',title:'Бригада вернулась',extra:`<div class="dlog">${S.dayLog.map(l=>`<div><i>${l.e}</i><span>${l.t}</span></div>`).join('')}</div>`,choices:[{l:visitToday()?'👁 Скоро комиссия':'К вечеру',s:visitToday()?'Спрячьте лишнее, пока есть время':'Поставьте готовое, проверьте термостаты — и в ночь',hot:true,fx(){}}]};
}
/* ---------- крафт и наука ---------- */
function queueCraft(k){if(!knownItem(k)||!canAfford(ITEMS[k].c)||S.craftQ.length>=5)return;payCost(ITEMS[k].c);S.craftQ.push({k,p:0});SND.click();toast(ITEMS[k].e+' В очереди. Назначьте мастера в «Бригаде»');afterWorld()}
function unqueue(i){const q=S.craftQ[i];if(!q)return;for(const r in ITEMS[q.k].c)gain(r,ITEMS[q.k].c[r]);S.craftQ.splice(i,1);SND.thud();afterWorld()}
function buyTech(id){const t=TECH.find(x=>x.id===id);if(!t||S.tech[id]||S.rp<t.rp||(t.req&&!S.tech[t.req]))return;S.rp-=t.rp;S.tech[id]=true;(t.bp||[]).forEach(b=>S.bps[b]=true);lookAround();SND.chime();toast('📐 '+t.n+' — изучено','good');afterWorld()}
/* ---------- установка предметов ---------- */
function installKit(id,k){const a=aptById(id);if(!a||!S.items[k]||a.heater||S.phase!=='planning')return;const t=ITEMS[k].kit;if(a.res==='slava'&&H[t].flue)return;if(hasChal('oneboiler')){toast('Испытание «Один котёл»: новые печи под запретом','warn');return}takeItem(k);a.heater={t,lvl:1,on:true,kit:k,readyDay:S.day+(H[t].delay||0)};SND.place();toast(H[t].e+' '+H[t].n+' — кв. '+aptLabel(a),'good');afterWorld()}
function useOnApt(id,k){const a=aptById(id);if(!a||!S.items[k])return;
  if(k==='winkit'){if(a.wk)return;a.wk=true}else if(k==='decoy'){if(a.decoy)return;a.decoy=true}else if(k==='battery')a.warmth=clamp(a.warmth+25,0,100);else return;
  takeItem(k);SND.place();toast(ITEMS[k].e+' '+ITEMS[k].n+' — кв. '+aptLabel(a),'good');afterWorld()}
function useOnFloor(f,k){const fl=S.floors[f];if(!S.items[k]||fl['i_'+k])return;fl['i_'+k]=true;takeItem(k);SND.place();toast(ITEMS[k].e+' Этаж '+f+': '+ITEMS[k].n.toLowerCase(),'good');afterWorld()}
function useOnCrew(k,i){const c=S.crew[k];if(!c||!S.items[i])return;if(i==='tonic')c.en=clamp(c.en+45,0,100);else if(i==='medkit'){if(c.sick<=0)return;c.sick=0}else return;takeItem(i);SND.chime();toast(ITEMS[i].e+' '+resName(k)+(i==='tonic'?': бодрость разливается по дому':': снова на ногах'),'good');afterWorld()}
/* ---------- рынок ---------- */
function rollPrices(tr){const T0=tr?TRADERS.find(t=>t.id===tr):null;const o={buy:{},sell:{}};const pm=(S.bg==='trader'?.8:1)*(1-.03*(S.rep.market||0));
  const val=k=>PRICE[k]||Math.round(Object.keys(ITEMS[k].c).reduce((s,r)=>s+ITEMS[k].c[r]*PRICE[r],0)*1.25+4);
  const sells=T0?T0.sells:{coal:1,wood:1,metal:1,parts:1,cloth:1,food:1},buys=T0?T0.buys:{wood:1,metal:1,parts:1,cloth:1,food:1,crystal:1};
  for(const k in sells)if(PRICE[k]||ITEMS[k])o.buy[k]={p:Math.max(1,Math.round(val(k)*sells[k]*(1+(rng()-.5)*2*WB.priceVar)*pm)),n:PRICE[k]?ri(4,9):1};
  for(const k in buys)if(PRICE[k]||ITEMS[k])o.sell[k]={p:Math.max(1,Math.round(val(k)*buys[k]*.55*(1+(rng()-.5)*WB.priceVar)/Math.sqrt(pm))),n:9};
  for(const k in o.sell)if(o.buy[k])o.sell[k].p=Math.max(1,Math.min(o.sell[k].p,o.buy[k].p-1));
  if(!T0){const it=pick(Object.keys(ITEMS).filter(i=>!ITEMS[i].kit));o.buy[it]={p:Math.round(val(it)*pm*1.1),n:1}}
  if(rng()<.35){const l=Object.keys(ITEMS).filter(i=>!knownItem(i)&&i!=='kit_anom');if(l.length)o.bp={k:pick(l),p:Math.round(32*pm)}}
  return o}
function curMarket(){return S.market&&S.market.day===S.day?S.market.pr:S.trader&&S.trader.day===S.day?S.trader.pr:null}
function mBuy(k){const m=curMarket(),q=m&&m.buy[k];if(!q||q.n<=0||S.heat<q.p)return;if(ITEMS[k])giveItem(k);else{if(!gain(k,1)){toast('Склад полон','warn');return}}S.heat-=q.p;q.n--;SND.coin();afterWorld()}
function mSell(k){const m=curMarket(),q=m&&m.sell[k];if(!q||q.n<=0)return;if(ITEMS[k]){if(!S.items[k])return;takeItem(k)}else{if(have(k)<1)return;gain(k,-1)}S.heat+=q.p;q.n--;q.p=Math.max(1,Math.round(q.p*.94));SND.coin();afterWorld()}
function mBp(){const m=curMarket();if(!m||!m.bp||S.heat<m.bp.p)return;S.heat-=m.bp.p;learnBp(m.bp.k);m.bp=null;SND.coin();afterWorld()}
/* ---------- заказы ---------- */
function offerOrder(){const l=ORDERS.filter(o=>!S.evUsed['ord'+o.id]&&!S.orders.some(x=>x.id===o.id));if(!l.length||S.orders.length>=2)return null;const o=pick(l);S.evUsed['ord'+o.id]=1;return o}
function doOrder(id){const i=S.orders.findIndex(o=>o.id===id);if(i<0)return;const o=ORDERS.find(x=>x.id===id);if(!canAfford(o.need))return;payCost(o.need);S.orders.splice(i,1);const s=applyFx(o.fx,[],o.n);SND.coin();toast('📦 Заказ сдан: '+s,'good');S.stats.orders=(S.stats.orders||0)+1;afterWorld()}
/* ---------- личные истории ---------- */
function questNeedTxt(k){const q=S.quests[k],n=RQ[k].steps[q.st].need;
  if(n.cost)return costTxt(n.cost).replace(/−/g,'')+' на складе';if(n.item)return Object.keys(n.item).map(i=>ITEMS[i].e+' '+ITEMS[i].n+(n.item[i]>1?' ×'+n.item[i]:'')).join(', ');
  if(n.room)return 'Комната: '+ROOMS[n.room].e+' '+ROOMS[n.room].n;if(n.doc)return `Документов найдено: ${S.docs.length}/${n.doc}`;if(n.warm)return `Дней в комфорте: ${Math.min(n.warm,q.prog)}/${n.warm}`;
  if(n.visit){const M=S.map[n.visit];return 'Вылазка: '+LOCS[n.visit].e+' '+LOCS[n.visit].n+(k==='mitya'?'':' (вместе)')+(M&&M.known?'':' — ещё не на карте')}if(n.dig)return `Выкопать клеток: ${Math.min(n.dig,S.dug-(q.d0||0))}/${n.dig}`;return ''}
function questReady(k){const q=S.quests[k];if(!q||!q.on||q.done)return false;const n=RQ[k].steps[q.st].need;
  if(n.cost)return canAfford(n.cost);if(n.item)return canAfford({item:n.item});if(n.room)return roomsOf(n.room).length>0;if(n.doc)return S.docs.length>=n.doc;if(n.warm)return q.prog>=n.warm;if(n.visit)return q.prog>=1;if(n.dig)return S.dug-(q.d0||0)>=n.dig;return true}
function fixQuestNeed(k){/* место может не выпасть этой зимой — открываем его */const q=S.quests[k],n=RQ[k].steps[q.st].need;if(n.visit&&S.map[n.visit]){S.map[n.visit].on=true;S.map[n.visit].known=true;if(S.map[n.visit].stock<1)S.map[n.visit].stock=1}}
function questAsk(k){const q=S.quests[k],st=RQ[k].steps[q.st];q.on=true;q.prog=0;q.d0=S.dug;fixQuestNeed(k);
  return {emoji:st.ask.e,art:LOOKS[k]?portraitSVG(LOOKS[k],'ok'):'',kicker:'ЛИЧНОЕ · '+resName(k).toUpperCase()+' · '+(q.st+1)+'/3',title:st.ask.title,text:st.ask.text,extra:`<div class="fxline">🎯 ${questNeedTxt(k)}</div>`,choices:[{l:'Помогу',s:'Записано в «Дела»',hot:true,fx(){}}]}}
function questDone(k){
  if(!questReady(k))return;const q=S.quests[k],st=RQ[k].steps[q.st];if(st.need.cost)payCost(st.need.cost);if(st.need.item)payCost({item:st.need.item});
  const s=applyFx(st.done.fx,[],'Личная история: '+resName(k));q.on=false;q.st++;q.next=S.day+1;if(S.crew[k])S.crew[k].love+=1+(mods(k).love||0)*.5;
  let ex=`<div class="fxline">${s}</div>`;if(q.st>=3){q.done=true;S.stats.quests=(S.stats.quests||0)+1;if(S.crew[k]){S.crew[k].loyal=true;S.crew[k].cT=mods(k).cold||0}ex+=`<div class="note good">💛 ${resName(k)} теперь за дом горой: ${RQ[k].perk}</div>`}
  const fr=fragFrom('res:'+k);let nx=()=>{};if(fr&&q.st>=1){giveFrag(fr.id);S.dayQ.unshift({k:'frag',arg:fr.id})}
  closeSheet();SND.chime();showCard({art:LOOKS[k]?portraitSVG(LOOKS[k],'ok'):'',emoji:'💛',kicker:'ЛИЧНОЕ · '+resName(k).toUpperCase(),cls:'okc',title:st.ask.title,text:st.done.text,extra:ex,choices:[{l:'Хорошо',hot:true,fx:nx}]});refreshAll();saveSoon();
}
/* ---------- вечер и ночь: вызывается из endWave ---------- */
const dinner=()=>Math.max(1,Math.round(crewKeys().reduce((s,k)=>s+WB.foodPer*(mods(k).food||1),0)))+(hasChal('allcats')?Math.min(4,Math.round(activeApts().filter(a=>a.fill&&a.fill[0]==='🐈').length*.25)):0);
function nightWorld(trig,surplusF){
  const n=crewKeys().length;
  // еда
  const eat=dinner();
  if(S.inv.food>=eat){S.inv.food-=eat;S.hungry=0}else{S.inv.food=0;S.hungry++;addTrust(-3,'Пустые кастрюли');crewKeys().forEach(k=>S.crew[k].en=Math.max(0,S.crew[k].en-12));trig.push('🥫 Еды не хватило: бригада легла спать голодной. −3 🤝')}
  // силы и здоровье
  const bunk=6*roomSum('bunk');
  crewKeys().forEach(k=>{const c=S.crew[k],a=resApt(k);let e=WB.nightE+bunk+clamp(c.love*2,-6,8);
    if(a){const [lo,hi]=prefOf(a);if(a.warmth>=lo&&a.warmth<=hi){e+=8;c.warmD++}else{c.warmD=0;if(a.warmth<lo-15){e-=10;if(rng()<.14*coldMul(k)){hurt(k,2);trig.push(`🤒 ${resName(k)}: простуда в собственной кровати`)}}}
      const q=S.quests[k];if(q&&q.on&&RQ[k].steps[q.st].need.warm)q.prog=a.warmth>=lo&&a.warmth<=hi?q.prog+1:0}
    c.en=clamp(c.en+e,0,100);if(c.sick>0)c.sick--});
  if(S.quests.mitya&&S.quests.mitya.on&&RQ.mitya.steps[S.quests.mitya.st].need.warm)S.quests.mitya.prog++;
  // подозрение
  let ds=-WB.susDecay-(S.rep.uprava||0)*.4;let cn=0;activeApts().forEach(a=>{if(a.heater&&a.heater.on&&CONTRA[a.heater.t])cn+=CONTRA[a.heater.t]});
  ds+=Math.min(6,cn*.65)*(S.F>10?.6:1);roomsOf('stove2').forEach(c=>ds+=1.2);ds+=clamp(crewKeys().reduce((s,k)=>s+(mods(k).noise||0),0)*.3,-1,1.5);if(roomsOf('generator').length)ds+=.4;ds+=dugCells().length*.05;
  if(ds>0)addSus(ds);else S.sus=clamp(S.sus+ds,0,100);
  // комнаты
  const cl=roomLvl('club');if(cl)addTrust(cl+1,'Красный уголок');if(S.tech.life4)addTrust(1,'Устав дома');
  if(roomsOf('generator').length&&S.coal>0)S.coal--;
  const s2=roomsOf('stove2').reduce((s,c)=>s+c.lvl,0);if(s2)S.coal=Math.max(0,S.coal-s2);
  S.tank=0;const tk=roomLvl('tank');if(tk)S.tank=surplusF>0?tk+1:Math.ceil((tk+1)/2);
  // обвалы
  S.under.cells.forEach(c=>{if(c.weak&&c.t==='open'&&rng()<.16){c.t='clay';c.weak=false;c.p=2;c.hot=false;trig.push('⛏ Свод без подпорок осел: одна клетка под домом завалена')}});
  // просроченные заказы
  S.orders=S.orders.filter(o=>{if(o.due>S.day)return true;const O=ORDERS.find(x=>x.id===o.id);const s=applyFx(O.late&&O.late.fx?O.late.fx:O.late,[],'Сорван заказ');trig.push(`📦 Заказ «${O.n}» сорван${s?': '+s:''}`);return false});
}
/* ночные силы */
function useTank(){if(S.phase!=='wave'||S.tank<=0||modalOpen())return;S.tank--;activeApts().forEach(a=>{const hi=prefOf(a)[1];a.warmth=clamp(a.warmth+Math.max(2,Math.min(9,hi-4-a.warmth)),0,100)});SND.steam();vib(20);toast('♨️ Теплобак открыт: солёное тепло пошло по дому','good');refreshDock();refreshHUD()}
/* ---------- утро ---------- */
const visitToday=()=>S.visits.find(v=>v.day===S.day&&!v.done);
function nextVisit(){return S.visits.find(v=>!v.done&&v.day>=S.day)}
function visitKnown(v){return v&&(v.day-S.day<=1+roomLvl('radio'))}
function morningWorld(q){
  // q — очередь карточек утра
  S.dayDone=false;S.dayLog=[];S.dayQ=(S.dayQ||[]).filter(q=>q.k==='frag'||q.k==='chapter'||q.k==='gate');S.trader=S.trader&&S.trader.day===S.day?S.trader:null;
  const push=(k,arg)=>q.push({k,arg});
  if(S.day===1&&BACKSTORY[S.bg])q.unshift({k:'w_back'});
  if(S.day%3===0){if(S.rep.nii>=1){if(S.rep.nii>=3&&learnBp());else findDoc()}
    if(S.rep.h15>=2){gain('food',2);gain('wood',1);toast('🏚 Дом №15 прислал: +2 🥫 +1 🪵','good')}else if(S.rep.h15<=-2){const r=['wood','metal','food'].sort((a,b)=>S.inv[b]-S.inv[a])[0],n=Math.min(2,S.inv[r]);if(n){gain(r,-n);toast('🏚 Со склада пропало '+n+' '+RSC[r][0]+'. Следы ведут к дому №15','warn')}}}
  if(S.day>=2&&!S.under.open)push('w_hatch');
  if(S.sus>=100){push('w_raid');}
  if(S.day<S.N){
    const v=visitToday();if(!v&&S.sus>=65&&rng()<.35&&!S.visits.some(x=>x.day===S.day||x.day===S.day-1)){S.visits.push({day:S.day,done:false,extra:true});S.visits.sort((a,b)=>a.day-b.day)}
    if(S.day>=S.trDay){S.trDay=S.day+ri(3,5)-(roomLvl('radio')?1:0);const t=pick(TRADERS);S.trader={day:S.day,id:t.id,pr:rollPrices(t.id)};push('w_trader')}
    if(S.day>=2&&S.day%2===0||S.day>4&&rng()<.4){const c=Object.keys(S.quests).filter(k=>{const x=S.quests[k];return x&&!x.on&&!x.done&&(!x.next||x.next<=S.day)&&(k==='mitya'?S.under.open:S.crew[k]&&(k!=='nina'||x.st>0||S.flags.catsSaved||S.fragPlan.includes('f_nina')))}).sort((a,b)=>S.quests[b].st-S.quests[a].st);
      if(c.length&&Object.values(S.quests).filter(x=>x.on).length<4){const key=c.find(k=>fragFrom('res:'+k)),adv=c.filter(k=>S.quests[k].st>0);push('w_quest',key?key:adv.length&&rng()<.65?adv[0]:pick(c))}}
    const b=S.bonds.find(b=>!b.done&&b.day<=S.day&&S.crew[b.a]&&S.crew[b.b]);
    if(b&&q.length<3){b.done=true;push('w_bond',b.i)}
    if(S.day>=2&&q.length<3&&rng()<.72){const co=houseCond();const ev=pickEv(HOUSE_EV,'hs',e=>!e.cond||co.includes(e.cond));if(ev)push('w_house',ev.id)}
    else if(S.day>=4&&q.length<3&&rng()<.5&&S.map.h15.on){const ev=pickEv(NEIGH15,'n15',null);if(ev)push('w_n15',ev.id)}
    if(S.day>=3&&q.length<3&&rng()<.4){const o=offerOrder();if(o)push('w_order',o.id)}
  }
}
