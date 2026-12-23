/* ================= WAVE ================= */
let manualPause=false;
function tryStartWave(){
  if(S.phase!=='planning')return;
  const f=forecast();
  if(S.coal<f.coal){
    showCard({emoji:'⚫',title:'Угля не хватает',text:`На ночь нужно ${f.coal} ⚫, в подвале ${S.coal} ⚫. Котёл приоритетнее буржуек — часть печей останется холодной. Уголь можно купить в улучшениях (20🎫→5⚫).`,choices:[
      {l:'🪑 Разобрать хлам на дрова',s:'+4 ⚫ · −2 🤝',fx(){S.coal+=4;addTrust(-2,'Разобрали хлам на дрова');startWave()}},
      {l:'🙏 Попросить у соседей',s:'+4 ⚫ · −3 🤝',fx(){S.coal+=4;addTrust(-3,'Просили уголь у соседей');startWave()}},
      {l:'🔥 Купить уголь',s:'−20 🎫 · +5 ⚫',cost:{heat:20},dis:S.heat<20,fx(){S.coal+=5;startWave()}},
      {l:'Топить чем есть',s:'Печи без топлива не работают',fx(){startWave()}}]});
    return;
  }
  startWave();
}
function startWave(){
  closeSheet();endMove();saveRun();
  const low=S.boiler.mode==='full'&&S.coal>=1&&S.coal<fullCoal();if(low)toast('Угля на полный ход не хватило: котёл ночует на Эко','warn');
  const boilerCost=S.boiler.mode==='full'&&!low?fullCoal():1;
  let coalLeft=S.coal;let boilerCoal=true;
  if(coalLeft>=boilerCost){coalLeft-=boilerCost;S.stats.coalBurned+=boilerCost}else boilerCoal=false;
  const order=activeApts().filter(a=>a.heater&&a.heater.on&&H[a.heater.t].coal&&!H[a.heater.t].res&&heaterReady(a)).sort((x,y)=>x.f-y.f);
  order.forEach(a=>{if(coalLeft>=1){coalLeft--;a._fuel=true;S.stats.coalBurned++}else a._fuel=false});
  S.coal=coalLeft;
  if(!boilerCoal)toast('Котлу не хватило угля — работает на углях воспоминаний (25%)','bad');
  else if(order.some(a=>!a._fuel))toast('Часть печей осталась без топлива','warn');
  const dur=waveDur();
  const evts=[];
  if(S.day>1){
    const pr=prog();const pool=EVENTS.filter(e=>pr>=e.min&&!(false)&&(!e.form||e.form===S.form)&&(!e.needRes||resApt(e.needRes))&&!(e.need==='grid'&&!gridOn())&&!(e.id==='realtor'&&!activeApts().some(a=>a.kind==='empty'))&&!(e.once&&S.fired['ev_'+e.id]));
    if(S.problem==='generous')pool.push(EVENTS.find(e=>e.id==='coaltruck'));
    const n=1+(S.act>=2&&rng()<0.45?1:0);
    const used=[];
    for(let i=0;i<n&&pool.length;i++){let e=pick(pool);let guard=0;while(used.includes(e.id)&&guard++<8)e=pick(pool);used.push(e.id);evts.push({at:dur*(0.25+0.5*rng()),id:e.id,done:false})}
  }
  S.wave={t:0,dur,type:S.waveType,band:1,events:evts,frost:false,sun:false,stoveBan:S.flags.inspectBan,boilerCoal,eco:low,easyMul:S.easyStreak>=3?1.08:1,samples:[{t:0,p:0,n:0}],sumSup:0,sumNeed:0,sampleAcc:0};
  if(S.wave.easyMul>1)toast('Мороз крепчает: дом слишком легко справляется 🥶','warn');
  S.phase='wave';S.overload=0;
  if(S.leakApt){const la=aptById(S.leakApt);S.leakApt=null;if(la)spawnAccident(la.f,'leak',la.id)}
  if(S.waveType==='plug')S.floors[S.wavePlugFloor].frozen=true;
  computeCentral();
  SND.whoosh();refreshAll();
  showEl($('basementRow'),true);
}
const wearMul=()=>(S.F<=2?5.5:S.F<=5?2.6:S.F<12?2:1.3)*(S.diff==='cozy'?.8:1);
function simTick(dt){
  const w=S.wave;w.t+=dt;
  const maxF=Math.max(...activeFloors());
  if(w.type==='draft')w.band=clamp(1+Math.floor(w.t/w.dur*maxF),1,maxF);
  computeCentral();
  let sup=0,need=0;
  const coldByFloor={},hotByFloor={},wireByFloor={},flueByFloor={};
  const winByFloor={};const hotTh=[];
  activeApts().forEach(a=>{
    const s=supplyFor(a),n=needFor(a);
    sup+=s;need+=n;a._rate=s-n;
    a.warmth=clamp(a.warmth+(s-n)*ECO.k*dt,0,100);
    const f=a.f;const occ=isOcc(a);const [lo,hi]=prefOf(a);
    if(a.warmth<ECO.coldTh&&a.kind!=='empty')coldByFloor[f]=(coldByFloor[f]||0)+1;
    if(a.kind==='empty'&&a.warmth<20)coldByFloor[f]=(coldByFloor[f]||0)+0.6;
    if(a.warmth>ECO.overTh)hotByFloor[f]=(hotByFloor[f]||0)+1;
    // перегрев: жильцы открывают окна
    if(occ){
      const openT=hi>=ECO.overTh?hi:hi+4,closeT=Math.min(60,hi-10);
      if(!a.win){if(a.warmth>openT){a.hotT=(a.hotT||0)+dt;if(a.hotT>5){a.win=true;a.hotT=0;S.stats.hotApts++;hotTh.push(a);if(!S.flags.hotTip){S.flags.hotTip=true;later(1,'hotTip')}}}else a.hotT=Math.max(0,(a.hotT||0)-dt)}
      else if(a.warmth<closeT)a.win=false;
      if(a.win)winByFloor[f]=(winByFloor[f]||0)+1;
    }
    const h=a.heater;
    if(h&&heaterActive(a)){
      const over=a.warmth>ECO.overTh?1.5:1,thr=H[h.t].own?1:(0.4+0.6*(a._thr??1));
      if(H[h.t].wire)wireByFloor[f]=(wireByFloor[f]||0)+H[h.t].wire*over*thr;
      if(H[h.t].flue)flueByFloor[f]=(flueByFloor[f]||0)+H[h.t].flue*over*thr;
      if(a.res&&RES[a.res].smoke&&S.floors[f+1]&&S.floors[f+1].unlocked)flueByFloor[f+1]=(flueByFloor[f+1]||0)+0.03;
    }
    if(a._cent>0)hotByFloor[f]=(hotByFloor[f]||0)+0.15;
  });
  diffuse(dt);
  hotTh.forEach(a=>toast('🪟 Кв. '+aptLabel(a)+': душно, открыли окно в мороз!','warn'));
  if(S.problem==='transformer')wireByFloor[S.F]=(wireByFloor[S.F]||0)+0.03;
  w.sumSup+=sup*dt;w.sumNeed+=need*dt;
  w.sampleAcc+=dt;
  if(w.sampleAcc>=1){w.sampleAcc=0;w.samples.push({t:w.t,p:sup,n:need});if(w.samples.length>120)w.samples.shift()}
  const quietMul=w.type==='quiet'?1.5:1;
  const insulMul=1-0.2*S.upg.insul;
  const load0=calcLoad();
  activeFloors().forEach(f=>{
    const fl=S.floors[f];
    fl.pipe=clamp(fl.pipe+((coldByFloor[f]||0)*0.07*insulMul+(hotByFloor[f]||0)*0.05+(winByFloor[f]||0)*0.06+(fl.frozen?0.1:0)+(fl.central?0.02:0))*quietMul*(fl.i_pipewrap?.55:1)*wearMul()*dt,0,100);
    fl.wire=clamp(fl.wire+(wireByFloor[f]||0)*(load0>loadLimit()*0.85?1.4:1)*quietMul*wearMul()*dt,0,100);
    fl.flue=clamp(fl.flue+(flueByFloor[f]||0)*(1-0.3*S.upg.flue)*S.flags.flueMul*quietMul*(fl.i_smoketrap?.5:1)*wearMul()*dt,0,100);
    checkAccident(f);
  });
  S.floors[0].pipe=clamp(S.floors[0].pipe+0.015*quietMul*dt,0,100);
  const b=S.boiler,cap=100+20*(b.cap-1);
  b.pressure=clamp(b.pressure-(0.6+0.3*(b.spd-1))*b.decayMul*dt,0,cap);
  if(b.pressure>=cap&&!S.accidents.some(a=>a.kind==='boiler'))spawnAccident(0,'boiler',null);
  if(S.breathCd>0)S.breathCd=Math.max(0,S.breathCd-dt);
  if(S.loadModT>0){S.loadModT-=dt;if(S.loadModT<=0)S.loadMod=0}
  const load=calcLoad();
  if(load>loadLimit()){S.overload+=dt;if(S.overload>=5)tripBlackout()}else S.overload=Math.max(0,S.overload-dt*2);
  if(S.watch>0){const wa=S.accidents.find(a=>a.stage===2&&a.t>4&&a.kind!=='boiler');if(wa){S.watch--;const fl=S.floors[wa.f];fl[wa.kind==='leak'?'pipe':wa.kind==='wire'?'wire':'flue']=30;S.accidents=S.accidents.filter(x=>x!==wa);SND.place();toast('🧯 Дежурный справился: '+accName(wa).toLowerCase(),'good')}}
  S.accidents.forEach(a=>{a.t+=dt;if(a.stage===2&&a.t>18)escalate(a);else if(a.stage===3&&a.t>22)spread(a)});
  for(const ev of w.events){if(!ev.done&&w.t>=ev.at&&!modalOpen()){ev.done=true;fireEvent(ev.id);break}}
  if(w.t>=w.dur)endWave();
}
function tripBlackout(){
  if(!gridOn()||S.blackout>0){S.overload=0;S.genTrip=true;SND.zap();toast('🔌 Генератор заглох от перегруза. До утра темно: в следующий раз выключите часть электропечей','bad');return}
  if(S.items.fuse){takeItem('fuse');S.overload=0;S.loadMod=0;SND.zap();toast('🪲 Жук-предохранитель сгорел вместо щитка','warn');return}
  S.overload=0;S.blackout=2;S.loadMod=0;
  addTrust(-5,'Выбило пробки');SND.zap();vib([50,60,50]);
  toast('⚡ ПРОБКИ! Электрические источники молчат две ночи','bad');
  $('app').classList.add('shake');setTimeout(()=>$('app').classList.remove('shake'),450);
  if(resApt('vera')&&!S.fired['vera'+S.act]){S.fired['vera'+S.act]=true;later(1,'fish')}
  spawnSparksFX();
}
function checkAccident(f){
  const fl=S.floors[f];
  if(S.accidents.length>=3)return;
  if(fl.pipe>=100)spawnAccident(f,'leak',null);
  else if(fl.wire>=100)spawnAccident(f,'wire',null);
  else if(fl.flue>=100)spawnAccident(f,'fire',null);
}
function spawnAccident(f,kind,aptId){
  if(S.accidents.some(a=>a.f===f&&a.kind===kind))return;
  if(S.accidents.length>=3){if(!S.accQueue.some(q=>q.f===f&&q.kind===kind))S.accQueue.push({f,kind});return}
  const fl=S.floors[f];
  if(!aptId&&f>0){
    const cands=activeApts().filter(a=>a.f===f);
    if(cands.length){const src=cands.filter(a=>a.heater&&(kind==='fire'?H[a.heater.t].flue:kind==='wire'?H[a.heater.t].wire:true));aptId=(src.length?pick(src):pick(cands)).id}
  }
  if(kind==='leak')fl.pipe=85;if(kind==='wire')fl.wire=85;if(kind==='fire')fl.flue=85;
  const a={id:S.nextAccId++,f,kind,apt:aptId,stage:2,t:0};
  S.accidents.push(a);S.stats.accidents++;
  addTrust(-5,'Авария: '+accName(a));
  SND.alarm();vib([40,60,40]);
  toast('❗ '+accName(a)+(f?' · этаж '+f:'')+' — тапни по значку!','bad');
  refreshCells();
  showEl(a.apt?cellEls[a.apt]:f>0?flabelEls[f]:$('basementRow'));
}
function accName(a){return a.kind==='leak'?'Протечка':a.kind==='wire'?'Искрит проводка':a.kind==='fire'?'Возгорание':'Котёл перегрет'}
function accEmoji(a){return a.kind==='leak'?'💧':a.kind==='wire'?'⚡':a.kind==='fire'?'🔥':'🧨'}
function openAccident(id){
  const a=S.accidents.find(x=>x.id===id);if(!a)return;
  const where=a.f===0?'подвал':'этаж '+a.f+(a.apt?' · кв. '+aptLabel(aptById(a.apt)):'');
  const st3=a.stage===3;const duckDis=a.kind==='boiler';
  const choices=[];
  if(!st3)choices.push({l:'🩹 Быстрый ремонт',s:'−15 🎫 · проблема вернётся через 3 дня',cost:{heat:15},dis:S.heat<15,fx(){resolveAcc(a,'fast')}});
  choices.push({l:'🔧 Нормальный ремонт',s:st3?'−80 🎫 −2 ⚫ · износ падает до 25, без рецидива':'−45 🎫 −1 ⚫ · износ падает до 25, без рецидива',cost:st3?{heat:80,coal:2}:{heat:45,coal:1},dis:!canPay(st3?{heat:80,coal:2}:{heat:45,coal:1}),fx(){resolveAcc(a,'normal')}});
  choices.push({l:'🦆 Утка дышит огнём в трубу',s:duckDis?'Утка виновато смотрит: перегрев — это её работа и есть':(st3?'Бесплатно · давление котла +25':'Бесплатно · давление котла +15'),hot:!duckDis,dis:duckDis,fx(){resolveAcc(a,'duck')}});
  if(duckDis){choices.pop();choices.push({l:'❄️ Закидать котёл снегом',s:'Бесплатно · всему дому −'+(st3?14:9)+'°',fx(){activeApts().forEach(x=>x.warmth=clamp(x.warmth-(st3?14:9),0,100));SND.steam();resolveAcc(a,'snow')}})}
  choices.push({l:'⏳ Не сейчас',s:'Авария останется и будет расти',fx(){}});
  showCard({emoji:accEmoji(a),kicker:st3?'КРУПНАЯ АВАРИЯ':'АВАРИЯ',title:accName(a),text:where.charAt(0).toUpperCase()+where.slice(1)+'. '+(st3?'Масштаб растёт: если тянуть, последствия расползутся по дому.':'Пока локально. Три способа решить — дешёвый, надёжный и утиный.'),pause:S.phase==='wave',cls:'danger',choices});
}
function resolveAcc(a,how){
  const fl=S.floors[a.f];
  if(how==='fast'){fl[a.kind==='leak'?'pipe':a.kind==='wire'?'wire':'flue']=65;later(Math.min(3,Math.max(1,S.N-S.day)),'relapse',{f:a.f,kind:a.kind})}
  if(how==='normal'){if(a.kind==='boiler'){S.boiler.pressure=Math.max(0,S.boiler.pressure-80);S.boiler.broken=0}else fl[a.kind==='leak'?'pipe':a.kind==='wire'?'wire':'flue']=25;SND.place()}
  if(how==='duck'){
    if(a.kind==='boiler')return;
    fl[a.kind==='leak'?'pipe':a.kind==='wire'?'wire':'flue']=35;
    S.boiler.pressure+=a.stage===3?25:15;
    const dk=$('duckBox');dk.classList.add('breathing');setTimeout(()=>dk.classList.remove('breathing'),900);
    SND.quack();SND.breath();spawnBreathFX();S.stats.breaths++;
    toast('Утка решила вопрос. Профессионально. Огненно','good');
  }
  if(a.kind==='boiler'&&how!=='normal')S.boiler.pressure=Math.max(0,S.boiler.pressure-45);
  S.accidents=S.accidents.filter(x=>x.id!==a.id);
  if(S.accQueue.length&&S.accidents.length<3){const q=S.accQueue.shift();spawnAccident(q.f,q.kind,null)}
  refreshAll();
}
function escalate(a){
  a.stage=3;a.t=0;S.stats.major++;
  addTrust(-5,'Авария разрослась: '+accName(a));
  SND.bigalarm();vib([80,80,80]);
  toast('🚨 '+accName(a)+' переросла в крупную! '+(a.f?'Этаж '+a.f:'Подвал'),'bad');
  $('app').classList.add('shake');setTimeout(()=>$('app').classList.remove('shake'),450);
  refreshCells();
}
function spread(a){
  a.t=-999;
  const fl=S.floors[a.f];
  if(a.kind==='leak'&&a.f>1){const below=S.floors[a.f-1];below.pipe=clamp(below.pipe+30,0,100);activeApts().forEach(x=>{if(x.f===a.f-1)x.warmth=clamp(x.warmth-15,0,100)});toast('🌊 Вода залила этаж ниже!','bad');const n=resApt('nina');if(n&&n.f===a.f-1)S.flags.catsSaved=false}
  if(a.kind==='fire'){
    {const n=resApt('nina');if(n&&n.f===a.f)S.flags.catsSaved=false}
    const tgt=a.f<S.F?a.f+1:a.f-1;
    if(S.floors[tgt]&&S.floors[tgt].unlocked){S.floors[tgt].flue=clamp(S.floors[tgt].flue+(S.junk?35:20),0,100);toast('🔥 Огонь перекинулся на этаж '+tgt+(S.junk?' — хлам раздул пожар!':''),'bad')}
    const apt=a.apt&&aptById(a.apt);if(apt&&apt.heater&&!H[apt.heater.t].res){apt.heater=null;toast('Обогреватель в кв. '+aptLabel(apt)+' сгорел','bad')}
  }
  if(a.kind==='wire'){S.blackout=Math.max(S.blackout,2);toast('⚡ Пробки на весь подъезд! Две ночи без электричества','bad');SND.zap()}
  if(a.kind==='boiler'){S.boiler.broken=2;S.boiler.pressure=40;toast('🧨 Котёл повреждён: 40% мощности на два дня','bad')}
  addTrust(-8,'Крупная авария: '+accName(a));
  const cost=a.kind==='boiler'?0:Math.round(60*Math.sqrt(FM_().boiler/60));
  if(S.heat>=cost){S.heat-=cost;toast('Аварийная бригада закрыла вопрос за '+cost+'🎫','warn')}
  else{addTrust(-5,'Бригада работала в долг');toast('Бригада работала в долг. Дом запомнил','bad')}
  if(a.kind==='boiler')S.boiler.pressure=30;else fl[a.kind==='leak'?'pipe':a.kind==='wire'?'wire':'flue']=40;
  S.accidents=S.accidents.filter(x=>x.id!==a.id);
  refreshAll();
}
function fireEvent(id){
  const e=EVENTS.find(x=>x.id===id);if(!e)return;if(e.once)S.fired['ev_'+e.id]=true;
  SND.drip();
  showCard({emoji:e.e,kicker:'НОЧНОЕ ПРОИСШЕСТВИЕ',title:e.n,text:e.t,pause:true,choices:e.ch.map(c=>({l:c.l,s:c.s,cost:c.cost,dis:!canPay(c.cost),fx:c.fx}))});
}
function endWave(){
  if(S.phase!=='wave')return;
  S.phase='debrief';closeSheet();endMove();
  const w=S.wave,FM=FM_();
  const occ=occupiedActive();
  let warm=0,cold=0,hot=0;
  occ.forEach(a=>{const [lo,hi]=prefOf(a);
    if(a.warmth>hi){hot++;a.cold=0}else if(a.warmth>=lo){warm++;a.cold=0}else if(a.warmth<lo-15){cold++;a.cold++}else a.cold=0;a.guest=false});
  const n0=Math.max(1,occ.length),warmF=occ.length?warm/n0:1,coldF=cold/n0,hotF=hot/n0;
  addTrust(Math.round(4*warmF-2-(S.act-1)*.7-11*coldF-4*hotF),'Итог дня: тепло '+warm+', холодно '+cold+(hot?', душно '+hot:''));
  if(hotF>=0.3)S.flags.hotDays++;
  let passiveTrust=0,passiveHeat=0,passiveCoal=0;
  const trig=[];
  const fire=(k,fn)=>{const key=k+S.act;if(!S.fired[key]&&resApt(k)){S.fired[key]=true;fn();return true}return false};
  const R=k=>resApt(k);
  const nina=R('nina');if(nina&&nina.warmth>=ECO.warmTh&&nina.warmth<=92)passiveTrust+=2;
  if(nina&&nina.warmth>92&&nina.heater&&nina.heater.t==='cats')fire('ninahot',()=>{addTrust(-3,'Кошкам душно');trig.push('🐈 Кошкам Нины душно: сорок котов лежат на подоконнике. −3 🤝')});
  if(nina&&nina.cold>=2&&S.flags.catsSaved&&!S.flags.catsHoused)fire('nina',()=>{S.flags.catsSaved=false;nina.heater=null;addTrust(-3,'Кошки переехали к соседу');trig.push('🐈 Кошки Нины переехали к соседу — в её квартире два дня было холодно')});
  const grisha=R('grisha');if(grisha)passiveCoal+=1;
  if(grisha&&S.floors[grisha.f].pipe>60)fire('grisha',()=>{spawnAccident(grisha.f,'leak',grisha.id);trig.push('🧺 Котёл-стиралка Гриши дал взрыв: трубы этажа '+grisha.f+' выше 60')});
  const oleg=R('oleg');if(oleg&&curTemp()<12)passiveTrust+=1;
  if(oleg&&curTemp()<10)fire('oleg',()=>{addTrust(-4,'Пчёлы полетели по дому');trig.push('🐝 Оттепель разбудила пчёл Олега — они летят по дому')});
  const vera=R('vera');if(vera&&S.blackout<=0&&vera.warmth<=92)passiveTrust+=1;
  if(vera&&vera.warmth>92&&vera.heater&&vera.heater.t==='aqua')fire('verahot',()=>{addTrust(-3,'Рыбы сварились');trig.push('🐠 Аквариум Веры перегрелся. Рыбы живы, но обижены. −3 🤝')});
  const timur=R('timur');if(timur)passiveHeat+=2;
  if(timur&&S.floors[timur.f].flue>70)fire('timur',()=>{S.floors[timur.f].flue=clamp(S.floors[timur.f].flue+15,0,100);trig.push('⚒️ Дым от печи Тимура пошёл по этажу '+timur.f)});
  const slava=R('slava');if(slava&&slava.warmth<=60)passiveTrust+=1;
  if(slava&&curTemp()>=20&&slava.warmth<40)fire('slava',()=>{S.floors[slava.f].pipe=clamp(S.floors[slava.f].pipe+10,0,100);trig.push('🧘 Ледяной мост Славы: трубы '+slava.f+' этажа +10')});
  const kostya=R('kostya');if(kostya&&S.day%2===0)passiveCoal+=1;
  if(kostya&&activeFloors().some(f=>S.floors[f].flue>70))fire('kostya',()=>{addTrust(-5,'Костя запаниковал из-за дыма');trig.push('🎒 Костя увидел дым и объявил эвакуацию бункера. −5 🤝')});
  const anya=R('anya');if(anya)passiveHeat+=2;
  if(anya&&S.floors[anya.f].pipe>70)fire('anya',()=>{S.floors[anya.f].pipe=clamp(S.floors[anya.f].pipe+15,0,100);trig.push('⚗️ Пена реакции Ани полезла в стояк: трубы '+anya.f+' этажа +15')});
  const roza=R('roza');if(roza)passiveTrust+=1;
  if(roza&&S.floors[roza.f].flue>60)fire('roza',()=>{spawnAccident(roza.f,'fire',roza.id);trig.push('🕯 Свечи Розы упали. Дымоход '+roza.f+' этажа был выше 60')});
  const petr=R('petr');if(petr)passiveHeat+=2;
  const mark=R('mark');
  if(mark&&mark.heater&&mark.heater.t==='farm'){passiveHeat+=2;if(calcLoad()>80)fire('mark',()=>{mark.heater.on=false;addTrust(-3,'Ферма Марка упала при нагрузке >80');trig.push('🖥 Ферма Марка отключилась: нагрузка выше 80. −3 🤝')})}
  const ark=R('arkady');if(ark){if(ark.warmth<70){addTrust(-2,'Аркадий недоволен');if(fire('arkady',()=>later(1,'arkadyC')))trig.push('💼 Аркадию холодно (ниже 70°). Он пишет жалобу')}}
  const lida=R('lida');if(lida){const [lo,hi]=prefOf(lida);if(lida.warmth>=lo&&lida.warmth<=hi){passiveHeat+=2}}
  const zina=R('zina');if(zina&&zina.heater&&heaterActive(zina))passiveTrust+=1;
  const kira=R('kira');if(kira){if(warmF>=0.7&&!hot){addTrust(2,'Кира хвалит дом в эфире');trig.push('🤳 Кира похвалила дом в эфире: +2 🤝')}else if(coldF>=0.3||hotF>=0.3){addTrust(-3,'Кира разнесла дом в эфире');trig.push('🤳 Кира вела эфир «'+(coldF>=hotF?'Ледяной дом':'Баня №13')+'»: −3 🤝')}}
  // шум соседей
  let noise=0;const noisy=[];
  activeApts().forEach(a=>{
    let nz=(a.res&&RES[a.res].noise)||0;
    if(a.heater&&H[a.heater.t].noise&&a.heater.on&&!(a.res&&RES[a.res].ht===a.heater.t))nz+=H[a.heater.t].noise;
    if(!nz)return;const cnt=neighborsOf(a).filter(isOcc).length;if(!cnt)return;
    noise+=nz*cnt*(FM.noise||1)*0.2*(1-0.25*S.upg.insul);noisy.push(a.res?RES[a.res].e:H[a.heater.t].e);
  });
  if(noise>=0.5){const d=Math.min(2,Math.round(noise));addTrust(-d,'Шум соседей');trig.push('🔊 Соседи жалуются на шум ('+noisy.slice(0,4).join('')+'): −'+d+' 🤝')}
  if(S.day%2===0)passiveCoal+=1;
  if(passiveTrust)addTrust(Math.min(2,passiveTrust),'Тёплый быт жильцов');
  const avgP=w.sumSup/w.dur,avgD=w.sumNeed/w.dur;
  const surplus=avgP-avgD;
  const bankDelta=surplus>0?Math.min(Math.round(6+2*Math.sqrt(occ.length)),fmt(surplus*0.3)):fmt(surplus*ECO.deficitKeep);
  const rentMul=FM.rent*(hasChal('stingy')?0.8:1);
  const rent=fmt(occ.reduce((s,a)=>s+ECO.rentPer[S.act-1]*rentMul*((a.res&&RES[a.res].rent)||1),0));
  let delivery=Math.round((ECO.coalDel[S.act-1]+DIFF[S.diff].coalB)*FM.coal*(hasChal('stingy')?0.6:1)*(S.problem==='generous'?1.3:1)*(hasChal('nogrid')?1.5:1));
  if(!gridOn()&&S.flags.blackoutAid)delivery+=3;
  if((S.trust<25||S.heat<20)&&!S.flags.aidUsed){S.flags.aidUsed=true;delivery+=3;trig.push('🚚 Управа прислала аварийный уголь: дом на грани')}
  const coalIn=delivery+passiveCoal;
  S.heat=Math.max(0,S.heat+bankDelta+rent+passiveHeat);
  S.coal+=coalIn;
  S.stats.heatEarned+=Math.max(0,bankDelta)+rent;
  if(warmF>=0.7)S.stats.warmDays++;
  S.easyStreak=(warmF>=0.85&&S.accidents.length===0)?S.easyStreak+1:0;
  activeFloors().forEach(f=>{const fl=S.floors[f];fl.pipe=Math.max(0,fl.pipe-6);fl.wire=Math.max(0,fl.wire-6);fl.flue=Math.max(0,fl.flue-6)});
  if(S.blackout>0)S.blackout--;
  if(S.boiler.broken>0)S.boiler.broken--;
  S.boiler.dayBonus=0;S.dayCentral=0;S.tempMod=0;S.flags.inspectBan=false;S.loadMod=0;
  S.genTrip=false;nightWorld(trig,surplus);
  S.lastSamples=w.samples.slice();
  const prevOut=S.hist.reduce((s,d)=>s+d.coalOut,0);
  S.hist.push({day:S.day,prod:fmt(avgP),need:fmt(avgD),bank:S.heat,trust:S.trust,coalIn,coalOut:S.stats.coalBurned-prevOut,warm,cold,hot});
  S.wave=null;
  const quotePool=S.stats.accidents>0&&rng()<0.3?QUOTES_ACC:hot>cold&&hot>0?QUOTES_HOT:cold>warm?QUOTES_COLD:QUOTES_WARM;
  const q=pick(quotePool);
  S.debrief={warm,cold,hot,total:occ.length,bankDelta,rent,delivery:coalIn,dTrust:S.trustLog.filter(l=>l.day===S.day).reduce((s,l)=>s+l.d,0),quote:q,trig,avgP:fmt(avgP),avgD:fmt(avgD),eve:eveLine()};
  if(S.trust>=60&&warmF>=0.7)SND.chime();else if(coldF>0.4)SND.sad();else SND.chime();
  saveRun();showDebrief();
}
function eveLine(){
  const res=Object.keys(EVE_RES).filter(k=>resApt(k)&&!S.eveUsed.includes(k));
  const gen=EVE_GEN[S.act-1].map((t,i)=>'g'+(S.act-1)+i).filter(k=>!S.eveUsed.includes(k)&&!(S.day>=S.N&&k==='g23'));
  let k;
  if(res.length&&(rng()<0.55||!gen.length))k=pick(res);else if(gen.length)k=pick(gen);else k='g'+(S.act-1)+ri(0,S.day>=S.N?2:3);
  S.eveUsed.push(k);
  return k[0]==='g'&&k.length<=3?EVE_GEN[+k[1]][+k[2]]:EVE_RES[k];
}
function showDebrief(){
  const d=S.debrief;const last=S.day===S.N;
  showCard({kicker:'УТРО ПОСЛЕ ДНЯ '+S.day+' / '+S.N,emoji:d.cold>d.warm?'🥶':d.hot>d.warm?'🥵':'🏠',title:last?'Последняя ночь позади':'День '+S.day+' пережит',
    text:`Грели в среднем на ${d.avgP}, нужно было ${d.avgD}`,
    extra:`<canvas class="debchart" id="debCv"></canvas>
    <div class="c-stats">
      <div class="c-stat">В комфорте<b class="${d.warm>=d.cold+d.hot?'plus':'minus'}">${d.warm} / ${d.total}</b></div>
      <div class="c-stat">Холодно / душно<b class="${d.cold||d.hot?'minus':'plus'}">${d.cold} / ${d.hot||0}</b></div>
      <div class="c-stat">Талоны<b class="${d.bankDelta+d.rent>=0?'plus':'minus'}">${d.bankDelta+d.rent>=0?'+':''}${d.bankDelta+d.rent}🎫</b></div>
      <div class="c-stat">Уголь привезли<b class="amber">+${d.delivery}⚫</b></div>
      <div class="c-stat">Доверие за день<b class="${d.dTrust>=0?'plus':'minus'}">${d.dTrust>=0?'+':''}${d.dTrust}</b></div>
      <div class="c-stat">Аварий всего<b class="${S.stats.accidents>3?'minus':'amber'}">${S.stats.accidents}</b></div>
    </div>
    ${d.trig.length?`<div class="note warn">${d.trig.join('<br>')}</div>`:''}
    <div class="c-quote">${d.quote[0]} «${d.quote[1]}»</div>
    <div class="storyline"><b>Вечер дома:</b> ${d.eve||''}</div>`,
    choices:[{l:last?'⚖️ К финальному выбору':'🌙 День '+(S.day+1)+' →',hot:true,fx(){afterDebrief()}}]});
  requestAnimationFrame(()=>{const cv=$('debCv');if(cv)drawSeries(cv,S.lastSamples,waveDur())});
}
function afterDebrief(){
  S.wdelta=null;
  if(S.trust<=0){finishRun('museum','Доверие упало до нуля. Жильцы проголосовали ногами.');return}
  if(S.day>=S.N){finalChoice();return}
  const oldAct=S.act;
  S.day++;S.act=actOf(S.day);
  S.phase='planning';S.morningDone=false;
  if(S.gridOff>0&&S.gridOff<900){S.gridOff--;if(S.gridOff===0)toast('🌃 Городская сеть вернулась!','good')}
  if(S.flags.noteHidden&&S.day>=S.flags.noteHidden&&S.act>=2){addTrust(-10,'Жильцы узнали про скрытую записку');toast('Жильцы узнали про записку. Молчание стоило −10 🤝','bad');S.flags.noteHidden=false}
  activeApts().forEach(a=>{a.warmth=clamp(a.warmth*0.5+31,28,78);a.win=false;a.hotT=0});
  const newly=[];
  for(let f=1;f<=S.F;f++)if(!S.floors[f].unlocked&&S.floors[f].uday<=S.day){S.floors[f].unlocked=true;newly.push(f)}
  if(newly.length){
    toast('🏢 Открыт этаж '+newly.join(', ')+' — квартиры ждут тепла','good');
    newly.forEach(f=>{arriveFloor(f,false);activeApts().forEach(a=>{if(a.f===f){a.warmth=40;const el=cellEls[a.id];if(el){el.classList.add('justunlocked');setTimeout(()=>el.classList.remove('justunlocked'),800)}}})});
    buildPairs();
  }
  S.temp=tempFor(S.day);
  rollWave();
  document.body.dataset.act=S.act;
  refreshAll();
  if(S.act!==oldAct){saveRun();actCard();return}
  morningCard(S.day);
  saveRun();
}
function actCard(){
  showCard({cls:'actcard',kicker:FM_().e+' '+FM_().n.toUpperCase()+' · '+S.N+' '+plurN(S.N,'ДЕНЬ','ДНЯ','ДНЕЙ')+' ЗИМЫ',
    extra:`<div class="actnum">АКТ ${ROMAN[S.act-1]}</div><div class="c-title" style="margin-top:6px">${ACT_NAMES[S.act-1]}</div><div class="c-text">${ACT_SUB[S.act-1]}</div><div class="mechchips">${ACT_MECH[S.act-1].map(m=>`<span>${m}</span>`).join('')}</div>`,
    choices:[{l:'Начать день '+S.day,hot:true,fx(){morningCard(S.day)}}]});
}
function accScale(){return clamp(Math.sqrt(S.N*S.F*S.C/(21*36)),0.7,1.6)}
function trustShift(){return hasChal('notrust')?25:0}
function finalChoice(){
  const ts=trustShift();
  const secretOk=!S.gate&&S.flags.secret&&S.trust>=60-ts&&!S.flags.directorClosed;
  const sc=accScale();
  const ch=[
    {l:'🔥 Запустить котёл на полную',s:'Спасти дом теплом. При '+Math.round(7*sc)+'+ авариях верхние этажи могут подпалиться',hot:true,fx(){resolveFinal('full')}},
    {l:'🧊 Перекрыть вентиль и верхние стояки',s:'−8 🤝 (часть дома без тепла) · последствия аварий мягче (−2 к счётчику)',fx(){resolveFinal('cut')}},
    {l:'🚌 Вывести жильцов',s:'Дом остынет, но никто не пострадает. Финал «Эвакуация»',fx(){resolveFinal('evac')}}
  ];
  if(secretOk)ch.push({l:'🌀 Открыть вентиль вслепую',s:'За дверь так никто и не заглянул. Зимой будет тепло, летом — как получится',hot:true,fx(){resolveFinal('secret')}});
  worldFinals().reverse().forEach(c=>ch.unshift(c));
  const d=S.apts.find(a=>a.res==='director');
  showCard({kicker:'ДЕНЬ '+S.N+' · РЕШЕНИЕ',emoji:'⚖️',title:'Судьба дома №13',text:`Доверие: <em>${fmt(S.trust)}</em> · аварий: <em>${S.stats.accidents}</em>${resIn('nina')?` · кошек спасено: <em>${S.flags.catsSaved?'да':'нет'}</em>`:''}. ${d?'Директор смотрит с '+d.f+' этажа. ':''}Утка смотрит из подвала. Все смотрят на вас, председатель.`,choices:ch});
}
function resolveFinal(choice){
  let key;const sc=accScale(),ts=trustShift();
  if(choice==='evac')key='evac';
  else if(choice==='secret')key='secret';
  else{
    let a=S.stats.accidents,t=S.trust;
    if(choice==='cut'){t=Math.max(0,t-8);a=Math.max(0,a-2);addTrust(-8,'Перекрыли стояки')}
    const A=x=>Math.max(1,Math.round(x*sc));
    if(a>=A(7)&&choice==='full')key='firecouncil';
    else if(t<30-ts||a>=A(8))key='museum';
    else if(choice==='full'&&S.flags.hotDays>=Math.max(2,Math.round(S.N*0.35)))key='sauna';
    else if(S.form==='elite'&&t>=75-ts&&a<=A(3))key='back';
    else if(t>=80-ts&&a<=A(2)&&S.flags.catsSaved)key='duckexodus';
    else if(t>=70-ts&&a<=A(3))key='warmhome';
    else if(t>=42-ts)key='repair';
    else key='museum';
  }
  finishRun(key,null);
}
function finishRun(key,extraText){
  S.done=true;wipeSave();closeSheet();closeCard();
  const isNew=!META.endings[key];
  META.endings[key]=true;META.best=Math.max(META.best,S.day);
  const reached=S.day>=S.N&&!extraText;
  if(reached){META.forms[S.form]=Math.max(META.forms[S.form]||0,1);META.finished=(META.finished||0)+1;S.chal.forEach(c=>META.chals[c]=true)}
  if(S.daily&&!META.daily[S.daily]){META.daily[S.daily]={end:key,trust:fmt(S.trust),acc:S.stats.accidents,day:S.day}}
  saveMeta();
  const E=ENDINGS[key];
  $('toasts').innerHTML='';screen='end';showScreen();
  const total=END_ORDER.length,got=Object.keys(META.endings).filter(k=>ENDINGS[k]).length;
  $('endBadge').textContent=isNew?'✦ НОВЫЙ ФИНАЛ ОТКРЫТ · '+got+'/'+total:'ФИНАЛ · '+got+'/'+total;
  $('endTitle').textContent=E.n;
  let unlockMsg='';
  if(reached){const i=FORM_ORDER.indexOf(S.form);const nx=FORM_ORDER[i+1];if(nx&&i>=1)unlockMsg=`<br><br><b style="color:var(--good)">${FORMS[nx].e} Открыт новый дом: ${FORMS[nx].n}</b>`;if(META.finished===1)unlockMsg+=`<br><b style="color:var(--amber)">🏅 Открыты испытания зимы</b>`}
  $('endText').innerHTML=(extraText?`<em style="color:var(--amber)">${extraText}</em><br><br>`:'')+String(E.t).replace(/\n+/g,'<br><br>')+unlockMsg+fatesHtml(key);
  $('endStats').innerHTML=`<span>${FM_().e} <b>${FM_().n}</b></span><span>Дней: <b>${S.day}/${S.N}</b></span><span>Доверие: <b>${fmt(S.trust)}</b></span><span>Аварий: <b>${S.stats.accidents}</b></span><span>Поддувов: <b>${S.stats.breaths}</b></span><span>Проветриваний: <b>${S.stats.vents}</b></span><span>Выкопано: <b>${S.dug}</b></span><span>Документов: <b>${S.docs.length}</b></span><span>Историй: <b>${S.stats.quests||0}</b></span><span>Правда: <b>${S.gate?TRUTHS[S.truth].n:'не найдена'}</b></span><span>Угля сожжено: <b>${S.stats.coalBurned}</b></span>${resIn('nina')?`<span>Кошки: <b>${S.flags.catsSaved?'🐈 спасены':'💔'}</b></span>`:''}<span>${S.daily?'📅 Дом дня':'Зима №'}<b>${S.daily||S.seed%100000}</b></span>`;
  const sc=$('endScene');sc.className=key;
  let props='';
  if(key==='warmhome')props='<div class="es-prop" style="left:24px;bottom:22px">🧊</div>';
  if(key==='repair')props='<div class="es-prop" style="right:30px;bottom:24px">🧳</div>';
  if(key==='evac')props='<div class="es-prop" style="left:26px;bottom:24px">🚌</div>';
  if(key==='firecouncil')props='<div class="es-prop" style="left:50%;top:14px;transform:translateX(-50%)">🚒</div>';
  if(key==='secret')props='<div class="es-prop" style="left:24px;bottom:26px">🌀</div>';
  if(key==='duckexodus')props='<div class="es-prop" style="right:36px;top:18px">☀️</div>';
  if(key==='sauna')props='<div class="es-prop" style="left:24px;bottom:24px">🌴</div><div class="es-prop" style="right:30px;top:16px">♨️</div>';
  if(key==='back')props='<div class="es-prop" style="left:22px;bottom:22px">🛖</div>';
  const duckPos=key==='duckexodus'||key==='back'?'left:50%;bottom:26px;transform:translateX(-50%)':key==='evac'||key==='firecouncil'?'left:50%;top:2px;transform:translateX(-50%);width:64px':key==='museum'?'left:50%;bottom:2px;transform:translateX(-50%);width:60px':'right:20px;bottom:16px';
  sc.innerHTML=`<div class="es-sky"></div><div class="es-house">${'<i></i>'.repeat(12)}</div><div class="es-ground"></div>${props}<div class="es-duck" style="${duckPos}">${duckSVG()}</div>`;
  if(['warmhome','duckexodus','secret','back','sauna','heart_free','heart_feed','loop_break','machine_on','commune','tunnel'].includes(key))SND.chime();else SND.sad();
  if(key==='warmhome'||key==='duckexodus'||key==='back')confettiFX();
}
