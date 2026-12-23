/* ================= ACTIONS ================= */
function placeHeater(id,t){
  const a=aptById(id),d=H[t];
  if(S.phase!=='planning'||S.heat<d.cost||S.day<unlockDay(t)||!buildableList().includes(t))return;
  S.heat-=d.cost;a.heater={t,lvl:1,on:true,readyDay:S.day+(d.delay||0)};
  SND.place();toast(d.e+' '+d.n+' — кв. '+aptLabel(a),'good');
  if(a.res==='slava'&&!d.flue&&S.slavaWarnDay!==S.day){S.slavaWarnDay=S.day;addTrust(-1,'Слава ворчит на обогреватель');toast('Слава: «Это нарушает мою практику»','warn')}
  refreshAll();reopenSheet();saveSoon();
}
function upgradeHeater(id){const a=aptById(id),h=a.heater;if(!h||h.lvl>=3)return;const cost=40*h.lvl;if(S.heat<cost)return;S.heat-=cost;h.lvl++;SND.place();toast('Улучшено до ур. '+h.lvl,'good');refreshAll();reopenSheet();saveSoon()}
function toggleHeater(id){const a=aptById(id),h=a.heater;if(!h)return;h.on=!h.on;SND.click();if(!h.on&&H[h.t].res&&a.res){addTrust(-2,RES[a.res].n+': выключили его отопление');toast(RES[a.res].n+': «Верните, как было!» −2 🤝','warn')}refreshAll();reopenSheet();saveSoon()}
function removeHeater(id){const a=aptById(id),h=a.heater;if(!h||H[h.t].res)return;if(S.phase==='visit'){toast('Комиссия в подъезде: выносить печь поздно','warn');return}if(h.kit){const c=ITEMS[h.kit].c;for(const r in c)if(r!=='crystal')gain(r,Math.floor(c[r]*.5))}else S.heat+=fmt((H[h.t].cost||0)*0.5);a.heater=null;SND.thud();toast(h.kit?'Печь разобрана, половина материалов вернулась':'Обогреватель убран, половина стоимости возвращена');refreshAll();reopenSheet();saveSoon()}
function installCentral(f){const cc=FM_().centralCost||ECO.centralCost;if(S.phase!=='planning'||S.heat<cc)return;S.heat-=cc;S.floors[f].central=true;SND.place();toast('🚿 Центральное отопление на этаже '+f,'good');refreshAll();reopenSheet();saveSoon()}
function floorAct(f,kind){
  const fl=S.floors[f];
  const cp=floorCost(f,12),cw=floorCost(f,30);
  if(kind==='pipe'){if(S.heat<cp)return;S.heat-=cp;fl.pipe=clamp(fl.pipe-30,0,100);fl.frozen=false;SND.steam();toast('Трубы этажа '+f+' прогреты','good')}
  if(kind==='wire'){if(S.heat<cw)return;S.heat-=cw;fl.wire=clamp(fl.wire-50,0,100);SND.place();toast('Проводка этажа '+f+' заменена','good')}
  if(kind==='flue'){if(S.coal<1)return;S.coal--;fl.flue=clamp(fl.flue-40,0,100);SND.whoosh();toast('Дымоход этажа '+f+' прочищен','good')}
  refreshAll();reopenSheet();saveSoon();
}
function buyUpg(k){
  const b=S.boiler;let cost=0;const disc=S.problem==='oldboiler'?0.75:hasChal('oneboiler')?0.7:1;
  if((k==='fire'||k==='spd'||k==='cap')&&S.flags.flood){toast('Сначала осушите подвал','warn');return}
  if(k==='fire'){cost=Math.round(70*b.fire*disc*Math.sqrt(FM_().boiler/60));if(S.heat<cost||b.fire>=3)return;S.heat-=cost;b.fire++}
  else if(k==='spd'){cost=Math.round(60*b.spd*disc);if(S.heat<cost||b.spd>=3)return;S.heat-=cost;b.spd++}
  else if(k==='cap'){cost=Math.round(80*b.cap*disc);if(S.heat<cost||b.cap>=3)return;S.heat-=cost;b.cap++}
  else if(k==='insul'){cost=Math.round(100*(S.upg.insul+1)*Math.sqrt(activeApts().length/20));if(S.heat<cost||S.upg.insul>=3)return;S.heat-=cost;S.upg.insul++}
  else if(k==='stab'){cost=S.stabPrice||150;if(S.heat<cost||S.upg.stab>=2)return;S.heat-=cost;S.upg.stab++;S.stabPrice=150}
  else if(k==='flue'){cost=90*(S.upg.flue+1);if(S.heat<cost||S.upg.flue>=2)return;S.heat-=cost;S.upg.flue++}
  SND.chime();toast('Улучшение установлено','good');refreshAll();reopenSheet();saveSoon();
}
/* ---- термостаты и сброс температуры ---- */
function afterT(){SND.click();if(S.phase==='planning')forecast();refreshAll();reopenSheet();saveSoon()}
function setAptT(id,v){const a=aptById(id);if(!a)return;a.set=v;if(v&&a.warmth>v+8&&S.phase==='wave')toast('Термостат закрыл радиатор. Остынет само или проветрите','warn');afterT()}
function setFloorT(f,v){S.floors[f].set=v;toast(v>=100?'Узел этажа '+f+': жарим на максимум':v?'Узел этажа '+f+': держим '+v+'°':'Узел этажа '+f+': как весь дом');afterT()}
function setHouseT(v){S.set=v;toast(v?'Уставка дома: '+v+'°':'Уставка дома снята');afterT()}
function clearFloorT(f){activeApts().forEach(a=>{if(a.f===f)a.set=0});toast('Квартирные уставки этажа '+f+' сброшены');afterT()}
function ventOne(a){if(a.warmth<40)return false;a.warmth=Math.max(30,a.warmth-ECO.ventDrop);a.win=false;a.hotT=0;return true}
function ventApt(id){const a=aptById(id);if(!a||!ventOne(a))return;S.stats.vents++;SND.whoosh();toast('🪟 Кв. '+aptLabel(a)+' проветрена','good');refreshAll();reopenSheet();saveSoon()}
function ventFloor(f){let n=0;activeApts().forEach(a=>{if(a.f===f&&a.warmth>60&&ventOne(a))n++});if(!n){toast('На этаже нечего проветривать — нигде нет 60°');return}S.stats.vents+=n;SND.whoosh();toast('🪟 Проветрено квартир: '+n,'good');refreshAll();reopenSheet();saveSoon()}
function rentOut(id,free){
  const a=aptById(id);if(!a||a.kind!=='empty')return;
  if(!free){if(S.phase!=='planning'||S.heat<ECO.rentOutCost)return;S.heat-=ECO.rentOutCost}
  a.kind='flat';a.fill=hasChal('allcats')?['🐈','кошатница']:pick(FILL);if(a.fill[0]==='🐈')a.heater={t:'cats',lvl:1,on:true,readyDay:1};
  a.warmth=Math.min(a.warmth,40);
  const el=cellEls[a.id];if(el){const deco=roomArt(a);const old=el.querySelector('.rm-svg');const tmp=document.createElement('div');tmp.innerHTML=deco.svg;old.replaceWith(tmp.firstChild);el.className='cell '+deco.cls}
  SND.coin();toast('🔑 Кв. '+aptLabel(a)+' сдана: '+a.fill[1],'good');refreshAll();reopenSheet();saveSoon();
}
function drainBasement(){if(S.heat<50||!S.flags.flood)return;S.heat-=50;S.flags.flood=false;SND.steam();toast('🌊 Подвал осушен. Котёл снова можно улучшать','good');refreshAll();reopenSheet();saveSoon()}
function setBoilerMode(m){S.boiler.mode=m;SND.click();refreshAll();reopenSheet();saveSoon()}
function buyCoal(){if(S.heat<ECO.coalBuyCost)return;S.heat-=ECO.coalBuyCost;S.coal+=ECO.coalBuyAmt;SND.coin();toast('+'+ECO.coalBuyAmt+'⚫ куплено. Уголь теперь не дефицит','good');refreshAll();reopenSheet();saveSoon()}
function emergency(kind){
  if(kind==='furniture'){
    if(S.flags.furnitureLeft<=0||S.flags.furnitureUsedDay===S.day)return;
    const cost=6+3*S.flags.furnitureBurned;
    S.heat+=ECO.furnitureHeat;addTrust(-cost,'Сожгли мебель');S.flags.furnitureLeft--;S.flags.furnitureBurned++;S.flags.furnitureUsedDay=S.day;
    S.floors[0].flue=clamp(S.floors[0].flue+8,0,100);SND.breath();
    toast('🪑 +'+ECO.furnitureHeat+'🎫, но −'+cost+'🤝. Осталось '+S.flags.furnitureLeft+' шт','warn');
  }
  if(kind==='help'){if(S.flags.helpUsed>=S.act)return;S.flags.helpUsed=S.act;S.coal+=8;addTrust(-4,'Просили уголь у города');SND.coin();toast('Город дал уголь. И осуждающий взгляд. +8⚫','warn')}
  if(kind==='junk'){if(!S.junk)return;S.junk=false;S.coal+=6;SND.coin();toast('Хлам продан антиквару. +6⚫','good')}
  refreshAll();reopenSheet();saveSoon();
}
function duckBreath(){
  if(!S||S.phase!=='wave'||S.breathCd>0||modalOpen()||manualPause)return;
  if(S.accidents.some(a=>a.kind==='boiler')){toast('Котёл гудит! Сначала стравить давление','bad');return}
  S.breathCd=ECO.breathCd-2*(S.boiler.spd-1);
  S.boiler.pressure+=ECO.breathPress;S.stats.breaths++;META.breaths++;saveMeta();
  activeApts().forEach(a=>a.warmth=clamp(a.warmth+ECO.breathWarm,0,100));
  if(S.waveType==='plug'){S.floors[S.wavePlugFloor].frozen=false;toast('Утка растопила ледяную пробку! 🧊→💨','good')}
  const dk=$('duckBox');dk.classList.add('breathing');setTimeout(()=>dk.classList.remove('breathing'),900);
  const say=$('duckSay');say.classList.remove('pop');void say.offsetWidth;say.classList.add('pop');
  SND.quack();SND.breath();vib(25);spawnBreathFX();refreshHUD();
}

