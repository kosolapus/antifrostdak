/* ================= STATE ================= */
const FM_=()=>FORMS[S.form];
function hasChal(k){return S&&S.chal&&S.chal.includes(k)}
/* мир генерируется только из сида: превью в меню и игра совпадают */
function genWorld(cfg){
  const r=mulberry((cfg.seed^0x2545F491)>>>0);
  const rp=a=>a[Math.floor(r()*a.length)];
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const rf=mulberry((cfg.seed^0x9E3779B9)>>>0),fo=FORM_ORDER.filter(formUnlocked);const form=cfg.form==='random'?fo[Math.floor(rf()*fo.length)]:cfg.form;
  const FM=FORMS[form],F=FM.floors,C=FM.cols;
  const probs=Object.keys(PROBLEMS).filter(k=>!PROBLEMS[k].min||F>=PROBLEMS[k].min);
  const problem=rp(probs),weather=rp(['mild','normal','normal','spiky','anomaly']);
  const apts=[];
  for(let f=1;f<=F;f++)for(let c=0;c<C;c++){
    const x=r();const kind=x<FM.store?'store':x<FM.store+FM.empty?'empty':'flat';
    apts.push({f,c,kind,res:null,fill:null,quirk:r()<0.14?1:0});
  }
  // жильцы
  let pool=shuffle(Object.keys(RES).filter(k=>!RES[k].basement&&RES[k].forms.includes(form)&&k!=='director'&&k!=='nina'));
  let n=FM.res;const chosen=[];
  if(r()<0.7)chosen.push('nina');
  if(F>=5&&r()<0.55)chosen.push('director');
  while(chosen.length<n&&pool.length)chosen.push(pool.shift());
  const startF=Math.min(F,FM.start);
  const flats=apts.filter(a=>a.kind==='flat');
  const freeOn=pred=>shuffle(flats.filter(a=>!a.res&&pred(a)));
  chosen.forEach((k,i)=>{
    let cand;
    if(RES[k].top)cand=freeOn(a=>a.f===F);
    else if(i<2||k==='nina')cand=freeOn(a=>a.f<=startF);
    else cand=freeOn(a=>a.f<F||F<=2);
    if(!cand.length)cand=freeOn(()=>true);
    if(cand.length)cand[0].res=k;
  });
  const fillPool=shuffle(FILL);
  apts.forEach(a=>{if(a.kind==='flat'&&!a.res){a.fill=fillPool.length?fillPool.shift():rp(FILL)}});
  // расписание этажей
  const unlock=[1];const rem=F-startF,lastU=Math.max(2,Math.round(FM.days*0.6));
  for(let f=1;f<=F;f++){if(f<=startF)unlock[f]=1;else{const i=f-startF-1;unlock[f]=rem<=1?2:2+Math.round(i*(lastU-2)/(rem-1))}}
  return {form,problem,weather,apts,unlock,residents:apts.filter(a=>a.res).map(a=>a.res)};
}
function newRun(cfg){
  manualPause=false;afterCards=null;
  const seed=(cfg.seed>>>0)||((Date.now()^(R()*1e9))>>>0);cfg.seed=seed;
  const W=genWorld(cfg);rng=mulberry((seed^0x5bd1e995)>>>0);
  const FM=FORMS[W.form];
  S={v:3,seed,form:W.form,F:FM.floors,C:FM.cols,N:FM.days,problem:W.problem,weather:W.weather,chal:(cfg.chal||[]).slice(),daily:cfg.daily||null,
    diff:cfg.diff,day:1,act:1,phase:'planning',heat:FM.heat+DIFF[cfg.diff].heatB,coal:Math.round(8+6*FM.coal),trust:ECO.startTrust,
    boiler:{fire:1,spd:1,cap:1,mode:'eco',pressure:20,broken:0,bonus:0,dayBonus:0,decayMul:1},
    upg:{insul:0,stab:0,flue:0},floors:[],apts:[],roof:false,junk:true,set:FM.auto?70:0,
    flags:{valve:false,secret:false,director:false,directorClosed:false,catsSaved:true,catsHoused:false,noteHidden:false,council:false,helpUsed:0,aidUsed:false,markLimited:false,flueMul:1,loadBase:0,inspectBan:false,furnitureLeft:ECO.furnitureStock,furnitureUsedDay:0,furnitureBurned:0,blackoutAid:false,aquaOffgrid:false,centralGrant:false,flood:W.problem==='flood',hotDays:0},
    accidents:[],accQueue:[],nextAccId:1,gridOff:0,blackout:0,loadMod:0,loadModT:0,overload:0,
    wave:null,breathCd:0,temp:10,tempMod:0,waveType:'draft',waveTargets:[],waveSide:0,wavePlugFloor:1,
    stats:{accidents:0,major:0,breaths:0,coalBurned:0,warmDays:0,heatEarned:0,hotApts:0,vents:0},
    trustLog:[],pending:[],fired:{},morningDone:false,debrief:null,done:false,slavaWarnDay:0,dayCentral:0,easyStreak:0,
    hist:[],lastSamples:[],stabPrice:150,leakDay:0,beats:{},eveUsed:[],arrived:{},mityaHeater:{t:'myc',lvl:1,on:true,readyDay:1}
  };
  for(let f=0;f<=S.F;f++)S.floors.push({pipe:8+ri(0,8),wire:10+ri(0,8),flue:5+ri(0,6),frozen:false,central:false,set:0,unlocked:f===0||W.unlock[f]<=1,uday:f===0?1:W.unlock[f]});
  W.apts.forEach(w=>{
    const a={f:w.f,c:w.c,id:w.f+'-'+w.c,res:w.res,fill:w.fill,kind:w.kind,heater:null,warmth:ECO.warmStart,cold:0,quirk:w.quirk,guest:false,set:0,hotT:0,win:false,_cent:0,_rate:0,_pred:0,_thr:1,_share:0};
    if(hasChal('allcats')&&a.kind==='flat'&&!a.res)a.fill=['🐈','кошатница'];
    S.apts.push(a);
  });
  if(S.problem==='frozen'){const f=S.F<=2?2:Math.min(S.F,2+Math.floor(rng()*Math.min(S.F-1,FM.start)));S.floors[f].frozen=true;S.floors[f].pipe=58;S.flags.frozenF=f}
  if(hasChal('nogrid'))S.gridOff=999;
  initWorld(cfg);
  scheduleBeats();
  for(let f=1;f<=S.F;f++)if(S.floors[f].unlocked)arriveFloor(f,true);
  S.temp=tempFor(1);rollWave();
  META.runs++;META.diff=cfg.diff;META.lastForm=cfg.form;saveMeta();
  screen='game';showScreen();buildHouse();refreshAll();
  showEl($('basementRow'),true);
  setTimeout(()=>morningCard(1),450);
  saveRun();
}
/* жилец въезжает, когда открывается его этаж */
function arriveFloor(f,initial){
  let k=0;
  S.apts.filter(a=>a.f===f).forEach(a=>{
    if(a.fill&&a.fill[0]==='🐈'&&!a.heater)a.heater={t:'cats',lvl:1,on:true,readyDay:1};
    if(!a.res||S.arrived[a.res])return;
    const R0=RES[a.res];S.arrived[a.res]=true;addCrew(a.res);
    if(R0.ht)a.heater={t:R0.ht,lvl:R0.htLvl||1,on:true,readyDay:1};
    if(R0.ask)S.pending.push({day:initial?Math.min(S.N-1,2+k++):S.day,k:R0.ask});
  });
}
function placeResHeater(resKey,ht){const a=S.apts.find(x=>x.res===resKey);if(a)a.heater={t:ht,lvl:1,on:true,readyDay:1}}
function aptById(id){return S.apts.find(a=>a.id===id)}
function aptLabel(a){return a.f+'-'+(a.c+1)}
function resApt(k){const a=S.apts.find(x=>x.res===k);return a&&S.floors[a.f].unlocked?a:null}
function activeApts(){return S.apts.filter(a=>S.floors[a.f].unlocked)}
function activeFloors(){const s=[];for(let f=1;f<=S.F;f++)if(S.floors[f].unlocked)s.push(f);return s}
function isOcc(a){return a.kind==='flat'&&!!(a.res||a.fill)}
function occupiedActive(){return activeApts().filter(isOcc)}
function gridOn(){return S.gridOff<=0}
const genOn=()=>!!(S.under&&!S.genTrip&&(S.coal>0||S.phase==='wave')&&S.under.cells.some(c=>c.room==='generator'&&c.ready<=S.day));
function electricOk(){return (gridOn()&&S.blackout<=0)||genOn()}
function loadLimit(){const gl=genOn()?Math.round(30*roomsOf('generator').reduce((s,c)=>s+roomPow(c),0)):0;if(!gridOn()||S.blackout>0)return Math.max(30,20+gl*1.5);return gl+FM_().grid+S.upg.stab*30+(S.problem==='transformer'?40:0)}
function curTemp(){return Math.max(4,S.temp+(S.tempMod||0))}
function prog(d){d=d||S.day;return S.N>1?(d-1)/(S.N-1):1}
function actOf(d){const n=S.N;return d<=Math.max(1,Math.round(n/3))?1:d<=Math.round(2*n/3)?2:3}
function dayScale(d){return Math.max(1,Math.round(1+(d-1)*(S.N-1)/20))}
function unlockDay(t){return dayScale(H[t].unlock)}
function tempFor(d){
  const p=prog(d);let t;const tm=(FM_().tmax||40)-10;
  if(S.weather==='mild')t=8+(tm-4)*p;else if(S.weather==='anomaly')t=15+(tm-3)*Math.sqrt(p);else t=10+tm*p;
  if(S.weather==='spiky'&&d<S.N)t+=ri(-6,6);else t+=ri(-1,1);
  if(hasChal('frost40'))t+=4;
  return Math.round(t);
}
function heaterReady(a){return a.heater&&a.heater.readyDay<=S.day}
function countFireHeaters(){let n=0;if(S)activeApts().forEach(a=>{if(a.heater&&a.heater.on&&H[a.heater.t].flue)n++});return n}
function playerCoalCount(){let n=0;activeApts().forEach(a=>{const h=a.heater;if(h&&h.on&&H[h.t].coal&&!H[h.t].res&&heaterReady(a))n++});return n}
function buildableList(){return hasChal('oneboiler')?[]:BUILDABLE.filter(t=>!(hasChal('nogrid')&&H[t].load))}
/* ---- термостаты: 0 = без ограничения ---- */
const TSTAT=[[45,'❄️','45°'],[58,'🌿','58°'],[70,'🏠','70°'],[0,'🔥','макс']];
const TSTAT_L=[[0,'↺','общий'],[45,'❄️','45°'],[58,'🌿','58°'],[70,'🏠','70°'],[100,'🔥','макс']];
function tstat(a){
  if(S.wave&&S.wave.autoFail===a.f)return 0;
  let t=a.set||S.floors[a.f].set||S.set||0;
  if(S.wave&&S.wave.cap)t=t?Math.min(t,S.wave.cap):S.wave.cap;
  return t;
}
function prefOf(a){
  const c=a.res&&S&&S.crew&&S.crew[a.res];if(c&&c.cT){const p=prefBase(a);return [Math.round(clamp(p[0]-c.cT*.7,30,p[1]-12)),p[1]]}
  return prefBase(a);
}
function prefBase(a){
  if(a.res&&RES[a.res].pref)return RES[a.res].pref;
  const FM=FM_();
  if(FM.strict&&a.fill)return [50,80];
  return [FM.lo||ECO.warmTh,ECO.overTh];
}
const hLoad=a=>a.heater.t==='aqua'&&S.flags.aquaOffgrid?0:(H[a.heater.t].load||0);
function calcLoad(){
  if(!electricOk())return 0;
  let l=20+S.flags.loadBase+(S.loadMod||0)+roomLoad();
  activeApts().forEach(a=>{const h=a.heater;if(h&&h.on&&heaterReady(a)&&hLoad(a)&&electricOk()){const own=H[h.t].own;l+=hLoad(a)*(h.t==='farm'&&S.flags.markLimited&&a.res==='mark'?0.4:1)*(own?1:0.35+0.65*(a._thr??1))}});
  l+=S.floors.filter(f=>f.central&&f.unlocked).length*ECO.centralLoad;
  return fmt(l);
}
const fullCoal=()=>Math.max(3,Math.round(FM_().boiler/24));
function boilerOut(){
  const b=S.boiler,FM=FM_();
  let o=(FM.boiler*(S.problem==='oldboiler'?0.75:1)+FM.perFire*(b.fire-1)+b.bonus+(b.dayBonus||0))*(b.mode==='full'&&!(S.wave&&S.wave.eco)?ECO.fullMul:1);
  o+=FM.perFire*1.1*roomSum('stove2')*(S.coal>0||S.phase==='wave'?1:0);
  if(hasChal('oneboiler'))o*=1.15;if(hasChal('nogrid'))o*=1.35;
  if(b.broken>0)o*=0.4;
  if(S.wave&&!S.wave.boilerCoal)o*=0.25;
  return o;
}
function heaterActive(a){
  const h=a.heater;if(!h||!h.on||!heaterReady(a))return false;
  const d=H[h.t];
  if(hLoad(a)&&!electricOk())return false;
  if(d.coal&&!d.res&&S.wave&&!a._fuel)return false;
  if(S.wave&&S.wave.stoveBan&&(h.t==='stove'||h.t==='kero'))return false;
  return true;
}
function heaterOut(a){
  const h=a.heater,d=H[h.t];let o=d.heat*(1+0.3*(h.lvl-1));
  if(h.t==='farm'&&S.flags.markLimited&&a.res==='mark')o*=0.5;
  if(d.coldPen&&curTemp()>=25)o*=0.5;
  if(h.t==='cats'&&!a.res&&hasChal('allcats'))o*=.35;
  return o;
}
function floorEff(fl){return fl.frozen?0:fl.pipe>=70?0.65:1}
function neighborsOf(a){
  const r=[];const g=(f,c)=>{if(f<1||f>S.F||c<0||c>=S.C||!S.floors[f].unlocked)return;const x=aptById(f+'-'+c);if(x)r.push(x)};
  g(a.f,a.c-1);g(a.f,a.c+1);g(a.f+1,a.c);g(a.f-1,a.c);return r;
}
/* общий расчёт потоков: термостаты, перераспределение котла, центральное, тепло соседей-жильцов */
function computeCentral(){
  const act=activeApts();let sum=0;
  act.forEach(a=>{const t=tstat(a);a._thr=t?clamp((t+3-a.warmth)/6,0,1):1;a._share=0;sum+=a._thr});
  S._redis=act.length?Math.min(2,act.length/Math.max(0.01,sum)):1;
  for(let f=1;f<=S.F;f++){
    const fl=S.floors[f];const on=(fl.central&&fl.unlocked)||(S.dayCentral===f);
    act.forEach(a=>{if(a.f===f)a._cent=0});
    if(!on)continue;
    if(fl.central&&!electricOk())continue;
    const heat=FM_().centralHeat||ECO.centralHeat;
    const list=act.filter(a=>a.f===f).sort((x,y)=>x.warmth-y.warmth).slice(0,3);
    list.forEach(a=>a._cent=heat/3*floorEff(fl));
  }
  act.forEach(a=>{
    if(!a.res||!a.heater||!heaterActive(a))return;const R0=RES[a.res];
    if(R0.share)neighborsOf(a).forEach(n=>n._share+=R0.share);
    if(R0.upShare){const up=aptById((a.f+1)+'-'+a.c);if(up&&S.floors[up.f].unlocked)up._share+=R0.upShare}
  });
}
function supplyFor(a){
  const fl=S.floors[a.f];const N=Math.max(1,activeApts().length);
  const thr=a._thr??1;
  let s=boilerOut()/N*floorEff(fl)*thr*(S._redis||1)+(a._cent||0)*thr+(a._share||0);
  if(heaterActive(a))s+=heaterOut(a)*(H[a.heater.t].own?1:thr);
  if(S.wave&&S.wave.sun&&a.c>=S.C/2)s+=4;
  return s;
}
function baseNeed(){
  const t=curTemp();
  let n=t<=10?4:t<=20?4+(t-10)*0.2:t<=30?6+(t-20)*0.3:9+(t-30)*0.3;
  return n*DIFF[S.diff].need*(S.diff==='hard'?(S.F<=2?1.2:S.F<=5?1.07:1):1)*FM_().need*(hasChal('frost40')?1.05:1);
}
function needFor(a){
  let n=baseNeed();
  if(a.kind==='store')n*=0.6;if(a.kind==='empty')n*=0.5;
  if(a.res&&RES[a.res].needMul)n*=RES[a.res].needMul;
  if(FM_().wind&&a.f>6)n*=1+0.03*(a.f-6);
  n-=S.upg.insul+(a.wk?1.4:0);if(a.quirk)n+=1.5;
  if(a.res==='slava'&&curTemp()>=20)n+=2;
  if(a.guest)n+=3;
  if(a.win)n+=ECO.winNeed;
  n=Math.max(1.5,n);
  if(S.phase==='wave'&&S.wave){const w=S.wave;
    if(w.type==='quiet')n*=0.85;
    if(w.type==='window'&&S.waveTargets.includes(a.id))n*=1.6;
    if(w.type==='facade'&&((S.waveSide===0&&a.c<S.C/2)||(S.waveSide===1&&a.c>=S.C/2)))n*=1.4;
    if(w.type==='draft'&&a.f===w.band)n*=1.4;
    if(w.type==='plug'&&a.f===S.wavePlugFloor)n*=1.15;
    if(w.type==='peak')n*=1.12;
    if(w.frost)n*=1.25;
    n*=w.easyMul||1;
  }
  return n;
}
function waveDur(){return 48+20*prog()}
function forecast(){
  computeCentral();
  /* ночь считается по шагам: термостаты закрываются и открываются, тепло течёт к соседям */
  let P=0,D=0;const aa=activeApts();aa.forEach(a=>{const s=supplyFor(a),n=needFor(a);P+=s;D+=n;a._rate=s-n});
  const w0=S.apts.map(a=>a.warmth),st=waveDur()/24;
  for(let i=0;i<24;i++){computeCentral();const r=aa.map(a=>supplyFor(a)-needFor(a));aa.forEach((a,j)=>a.warmth=clamp(a.warmth+r[j]*ECO.k*st,0,100));diffuse(st)}
  aa.forEach(a=>a._pred=a.warmth);S.apts.forEach((a,j)=>a.warmth=w0[j]);computeCentral();
  const coal=playerCoalCount()+(S.boiler.mode==='full'?fullCoal():1);
  return {P:fmt(P),D:fmt(D),bal:fmt(P-D),coal,load:calcLoad()};
}
function rollWave(){
  const act=S.act;let pool;
  if(S.day===S.N)pool=['peak'];
  else if(act===1)pool=['draft','window','quiet','draft','window'];
  else if(act===2)pool=['draft','window','plug','facade','quiet'];
  else pool=['draft','window','plug','facade','window','plug'];
  S.waveType=pick(pool);
  S.waveTargets=[];S.waveSide=rng()<0.5?0:1;
  const aa=activeApts();
  if(S.waveType==='window'){const n=Math.round((2+act)*Math.max(1,Math.sqrt(aa.length/20)));for(let i=0;i<n&&aa.length;i++){const a=pick(aa);if(!S.waveTargets.includes(a.id))S.waveTargets.push(a.id)}}
  if(S.waveType==='plug')S.wavePlugFloor=pick(activeFloors());
}
/* теплообмен через стены и перекрытия: тепло поднимается */
let PAIRS=[];
function buildPairs(){
  PAIRS=[];if(!S)return;
  S.apts.forEach(a=>{if(!S.floors[a.f].unlocked)return;
    const r=aptById(a.f+'-'+(a.c+1));if(r&&S.floors[r.f].unlocked)PAIRS.push([a,r,0]);
    const u=aptById((a.f+1)+'-'+a.c);if(u&&S.floors[u.f].unlocked)PAIRS.push([a,u,1]);
  });
}
function diffuse(dt){
  const k=FM_().diffK;
  for(const [a,b,v] of PAIRS){
    let d=a.warmth-b.warmth;let w=v?(d>0?1.25:0.7):1;
    const fl=k*w*d*dt;a.warmth=clamp(a.warmth-fl,0,100);b.warmth=clamp(b.warmth+fl,0,100);
  }
}
function neighborFlow(a){
  const k=FM_().diffK;let s=0;
  neighborsOf(a).forEach(n=>{const d=n.warmth-a.warmth;let w=1;if(n.f<a.f)w=d>0?1.25:0.7;else if(n.f>a.f)w=d>0?0.7:1.25;s+=k*w*d});
  return s;
}
