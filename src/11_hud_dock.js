/* ================= HUD / DOCK ================= */
let lastVals={};
function chipDelta(id,d){if(!d)return;const el=$(id);const s=document.createElement('span');s.className='delta';s.style.color=d>0?'var(--good)':'var(--bad)';s.textContent=(d>0?'+':'')+d;el.appendChild(s);setTimeout(()=>s.remove(),1400)}
function refreshHUD(){
  if(!S||screen!=='game')return;
  const set=(id,v)=>{const el=$(id);const n=fmt(v);if(lastVals[id]!==undefined&&lastVals[id]!==n)chipDelta(id==='vHeat'?'chHeat':id==='vCoal'?'chCoal':id==='vTrust'?'chTrust':'chLoad',n-lastVals[id]);lastVals[id]=n;el.textContent=n};
  set('vHeat',S.heat);set('vCoal',S.coal);set('vTrust',S.trust);
  const load=calcLoad();$('vLoad').textContent=load;
  $('chLoad').classList.toggle('warn',load>loadLimit()*0.85&&load<=loadLimit());
  $('chLoad').classList.toggle('crit',load>loadLimit());
  $('chTrust').classList.toggle('low',S.trust<30);
  {const h='ДЕНЬ '+S.day+'/'+S.N+'<small>'+(S.phase==='wave'?'🌙 НОЧЬ':S.phase==='visit'?'👁 ОБХОД':S.dayDone?'🌆 ВЕЧЕР':'☀️ УТРО')+'</small>';if(lastVals._db!==h){$('dayBadge').innerHTML=h;lastVals._db=h}}
  const wt=WT[S.waveType];
  {const h='<b>−'+fmt(curTemp())+'°</b><span class="wt">'+PROBLEMS[S.problem].e+' '+wt.e+' '+wt.n+(gridOn()?'':' · 🌃 '+(hasChal('nogrid')?'без сети':'нет сети'))+'</span>';if(lastVals._wc!==h){$('weatherChip').innerHTML=h;lastVals._wc=h}}
  const b=S.boiler,cap=100+20*(b.cap-1);
  const needle=$('boilerBox').querySelector('.needle');
  if(needle)needle.style.transform='rotate('+fmt(-75+150*clamp(b.pressure/cap,0,1))+'deg)';
  const pl=$('pressLabel');pl.textContent=fmt(b.pressure)+' / '+cap;
  pl.className=b.pressure>=cap*0.85?'crit':b.pressure>=cap*0.7?'warn':'';pl.id='pressLabel';
  if(S.phase==='wave'&&S.wave){
    $('waveFill').style.width=fmt(100*S.wave.t/S.wave.dur)+'%';
    $('waveTimer').textContent=Math.ceil(S.wave.dur-S.wave.t)+'с';
    const cd=$('btnBreath');
    if(cd){const max=ECO.breathCd-2*(S.boiler.spd-1);cd.querySelector('.cd').style.transform='scaleX('+clamp(S.breathCd/max,0,1)+')';cd.classList.toggle('ready',S.breathCd<=0)}
    $('pauseHint').style.display=(modalOpen()||manualPause)?'inline':'none';
  }
  refreshCells();refreshNav();drawPulse();
}
const hotSoon=()=>activeApts().filter(a=>isOcc(a)&&a._pred>prefOf(a)[1]).length;
const coldSoon=()=>activeApts().filter(a=>isOcc(a)&&a._pred<prefOf(a)[0]).length;
function fcLine(f){const h=hotSoon(),c=coldSoon();$('forecastLine').innerHTML=`ночью: <b class="${f.bal<0?'neg':''}">${f.bal>=0?'+':''}${f.bal}</b> · −${f.coal}⚫ · ${f.load}⚡${h?` · <b class="neg">🥵${h}</b>`:''}${c?` · <b class="neg">🥶${c}</b>`:''}`}
function refreshDock(){
  const d=$('dockBtns');
  if(S.phase==='planning'){
    const f=forecast();
    d.innerHTML=`<div class="dhint">${!S.dayDone?(!ableCrew().some(k=>S.crew[k].job)?'Раздайте работу в «Бригаде»':S.under.open&&S.digQ.length&&!ableCrew().some(k=>S.crew[k].job==='dig')?'⛏ Клетка отмечена, а копать некому':'Смена готова'):visitToday()?'Комиссия у подъезда':hotSoon()>=3?'🥵 Будет душно: убавьте термостат в ♨️ «Котле»':'Вечер: ставьте печи, прячьте лишнее'}</div>
    <button class="btn pri" id="btnWave" style="font-family:'Russo One',sans-serif;font-size:18px">${!S.dayDone?'▶ ДЕНЬ':visitToday()?'👁 КОМИССИЯ':'🌙 НОЧЬ'}</button>`;
    $('btnWave').onclick=()=>{SND.click();mainStep()};
    $('waveProgress').style.display='none';$('waveTimer').style.display='none';$('btnSpeed').style.display='none';
    $('forecastLine').style.display='inline';fcLine(f);
  }else if(S.phase==='visit'){refreshVisit();$('waveProgress').style.display='none';$('waveTimer').style.display='none';$('btnSpeed').style.display='none'
  }else{
    d.innerHTML=`<button class="btn pri" id="btnBreath"><div class="cd"></div><span>🔥 ПОДДУТЬ</span></button>
    ${roomsOf('tank').length?`<button class="btn sec" id="btnTank" ${S.tank>0?'':'disabled'} style="min-height:44px">♨️ Теплобак · ${S.tank}</button>`:''}
    <div class="dhint brh">+${ECO.breathWarm} тепла · +${ECO.breathPress} давления</div>`;
    $('btnBreath').onclick=duckBreath;if($('btnTank'))$('btnTank').onclick=useTank;
    $('waveProgress').style.display='block';$('waveTimer').style.display='inline';$('btnSpeed').style.display='inline';
    $('forecastLine').style.display='none';
    $('btnSpeed').textContent='×'+META.speed;
  }
}
function refreshAll(){refreshHUD();refreshDock();if(S.phase==='planning'){const f=forecast();fcLine(f)}}


/* главная кнопка: день → комиссия → ночь */
function mainStep(){
  if(cardOpen||S.phase!=='planning')return;
  if(S.dayQ&&S.dayQ.length){nextDayCard();return}
  if(!S.dayDone){
    if(!ableCrew().some(k=>S.crew[k].job)&&ableCrew().length&&!S.flags.idleTip){S.flags.idleTip=true;showCard({emoji:'👥',title:'Бригада без дела',text:'Никто не назначен. День пройдёт впустую, а он тут на вес угля. Раздать работу?',choices:[{l:'✨ Расставить самому',s:'Разумно, но не идеально',hot:true,fx(){autoAssign();openCrew()}},{l:'👥 Открыть «Бригаду»',fx(){openCrew()}},{l:'Пусть отдыхают',fx(){ableCrew().forEach(k=>S.crew[k].job='rest');runDay()}}]});return}
    runDay();return}
  if(visitToday()){visitIntro();return}
  tryStartWave();
}
