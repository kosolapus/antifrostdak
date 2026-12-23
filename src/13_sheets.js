/* ================= SHEETS ================= */
let sheetCtx=null;
function openSheet(html,ctx){const sb=$('sheetBody');const keep=sheetCtx&&sheetCtx.t===ctx.t&&sheetCtx.tab===ctx.tab&&sheetCtx.id===ctx.id&&sheetCtx.i===ctx.i?sb.scrollTop:0;sheetCtx=ctx;sb.innerHTML=html;sb.scrollTop=keep;$('sheet').classList.add('show');$('sheetScrim').classList.add('show')}
function closeSheet(){$('sheet').classList.remove('show');$('sheetScrim').classList.remove('show');sheetCtx=null}
function reopenSheet(){if(!sheetCtx)return;const c=sheetCtx;
  if(c.t==='crew')openCrew();else if(c.t==='shop')openShop(c.tab);else if(c.t==='town')openTown(c.tab);else if(c.t==='deals')openDeals(c.tab);else if(c.t==='ucell')openUcell(c.i);else if(c.t==='sus')openSus();else if(c.t==='apt')openApt(c.id);else if(c.t==='floor')openFloor(c.f);else if(c.t==='upg')openUpgrades(c.tab);else if(c.t==='trust')openTrustLog();else if(c.t==='mitya')openMitya();else if(c.t==='junk')openJunk();else if(c.t==='analytics')openAnalytics(c.tab)}
function bar(label,val,max,color,mark){return `<div class="sbar"><span class="sl">${label}</span><span class="st"><i style="width:${clamp(100*val/max,0,100)}%;background:${color}"></i>${mark!==undefined?`<span class="mark" style="left:${clamp(100*mark/max,0,100)}%"></span>`:''}</span><span class="sv">${f1(val)}${max!==100?' / '+fmt(max):''}</span></div>`}
function bandBar(a){const [lo,hi]=prefOf(a);const c='rgb('+wcol(a.warmth).join(',')+')';
  return `<div class="sbar"><span class="sl">Тепло сейчас</span><span class="st"><span class="band" style="left:${lo}%;width:${hi-lo}%"></span><i style="width:${clamp(a.warmth,0,100)}%;background:${c}"></i></span><span class="sv">${fmt(a.warmth)}°</span></div>`}
function tstatSeg(cur,fn,inherit,local){
  return `<div class="tseg${local?' five':''}">${(local?TSTAT_L:TSTAT).map(([v,e,l])=>`<button class="${cur===v?'sel':''}" onclick="${fn}(${v})">${e}<small>${l}</small></button>`).join('')}</div>${inherit?`<div class="tsub">${inherit}</div>`:''}`;
}
function neighborNotes(a){
  const out=[];const k=FM_().diffK;
  const flow=neighborFlow(a)/ECO.k;
  if(Math.abs(flow)>0.4)out.push(`${flow>0?'🔥':'❄️'} Через стены ${flow>0?'приходит':'уходит'} <b>${flow>0?'+':''}${f1(flow)}</b> тепла`);
  neighborsOf(a).forEach(n=>{
    if(!n.res)return;const R0=RES[n.res];const dir=n.f>a.f?'сверху':n.f<a.f?'снизу':n.c<a.c?'слева':'справа';
    if(R0.noise)out.push(`🔊 Шум ${dir} (${R0.e} ${R0.n}): −${R0.noise} 🤝 в день`);
    if(R0.share&&n.heater&&heaterActive(n))out.push(`♨️ Пар ${dir} (${R0.e} ${R0.n}): +${R0.share} тепла`);
    if(R0.upShare&&n.f===a.f-1&&n.heater&&heaterActive(n))out.push(`🥖 Тепло снизу (${R0.e} ${R0.n}): +${R0.upShare} тепла`);
    if(R0.smoke&&n.f===a.f-1)out.push(`🏭 Копоть снизу (${R0.e} ${R0.n}): страдает дымоход этажа`);
    if(n.res==='nina'&&n.f===a.f+1&&isOcc(a))out.push(`🤧 Кошки Нины сверху: аллергия соседей`);
  });
  if(a.res){const R0=RES[a.res];if(R0.noise)out.push(`🔊 Шумит на соседей: −${R0.noise} 🤝 за каждого жильца рядом`);if(R0.share)out.push(`♨️ Греет соседей через стены: +${R0.share}`);if(R0.upShare)out.push(`🥖 Греет квартиру сверху: +${R0.upShare}`)}
  return out;
}
function openApt(id){
  const a=aptById(id);if(!a)return;const fl=S.floors[a.f];if(!fl.unlocked)return;
  computeCentral();
  const r=a.res?RES[a.res]:null;
  const name=r?r.n:a.kind==='store'?'Кладовка':a.kind==='empty'?'Пустует':a.fill?a.fill[1]:'Тихие жильцы';
  const av=r?r.e:a.kind==='store'?'📦':a.kind==='empty'?'▫️':a.fill?a.fill[0]:'👤';
  const sub=r?r.q+' · '+r.v:a.kind==='store'?'Хлам греется плохо, но горит хорошо':a.kind==='empty'?(FM_().strict?'Пустует. Ниже 20° морозит стояк':'Никого нет. Трубы всё равно мёрзнут'):a.quirk?'Окно со сквозняком (+1.5 потребности)':'Обычная квартира. Почти.';
  const sup=supplyFor(a),need=needFor(a),rate=sup-need;
  const pred=S.phase==='wave'?clamp(a.warmth+rate*ECO.k*(S.wave.dur-S.wave.t),0,100):(forecast(),a._pred);
  const [lo,hi]=prefOf(a),occ=isOcc(a);
  let html=`<div class="sh-head"><div class="av">${av}</div><div><h3>Кв. ${aptLabel(a)} · ${name}</h3><p>${sub}</p></div><button class="icobtn x" onclick="closeSheet()">✕</button></div>`;
  html+=`<div class="note ${rate>=0?'good':'warn'}" style="font-size:15px">${rate>=0?'▲ Греется':'▼ Остывает'} <b>${rate>=0?'+':''}${f1(rate*ECO.k)}/сек</b> · к утру ~<b>${fmt(pred)}°</b> ${!occ?'':pred>hi?'🥵':pred>=lo?'😊':'🥶'}</div>`;
  html+=`<div class="statbars">${bandBar(a)}${bar('Поступает',sup,30,'var(--heat)')}${bar('Нужно',need,30,'var(--ice)')}</div>`;
  if(occ)html+=`<div class="tsub">Комфорт жильцов: <b>${lo}–${hi}°</b>${a.warmth>hi?' · <span style="color:var(--bad)">душно: откроют окно и заморозят стояк</span>':''}</div>`;
  if(a.win)html+=`<div class="note bad">💨 Окно нараспашку: тепло вылетает на улицу (+${ECO.winNeed} потребности), стояк этажа мёрзнет. Закроют, когда остынет до 60°.</div>`;
  const acc=S.accidents.find(x=>x.apt===id);
  if(acc)html+=`<div class="rowbtns"><button class="btn pri" onclick="closeSheet();openAccident(${acc.id})">❗ Разобраться с аварией</button></div>`;
  html+=aptWorldHtml(a);
  // термостат
  const inh=a.set?(a.set>=100?'Своя уставка: без ограничений, даже если дом экономит':''):(fl.set?'Сейчас действует термостат этажа: '+fl.set+'°':S.set?'Сейчас действует уставка дома: '+S.set+'°':'Без ограничений: радиатор и обогреватель жарят на максимум');
  if(r&&RES[a.res].ht&&H[RES[a.res].ht].own)html+='';
  html+=`<div class="sect">Термостат квартиры</div>${tstatSeg(a.set,`setAptT.bind(null,'${id}')`,inh,1)}`;
  html+=`<div class="rowbtns"><button class="btn ghost" onclick="ventApt('${id}')" ${a.warmth<40?'disabled':''}>🪟 Проветрить · −${ECO.ventDrop}° сразу</button></div>`;
  const nn=neighborNotes(a);
  if(nn.length)html+=`<div class="sect">Соседи</div><div class="note">${nn.join('<br>')}</div>`;
  const h=a.heater;
  if(h){
    const d=H[h.t];const active=heaterActive(a);
    html+=`<div class="sect">Источник тепла</div>
    <div class="upg"><span class="ue">${d.e}</span><div class="ui"><b>${d.n} · ур. ${h.lvl}</b><span>${f1(heaterOut(a))} тепла${hLoad(a)?' · '+hLoad(a)+'⚡':''}${d.coal&&!d.res?' · '+d.coal+'⚫/ночь':''}${d.res&&d.coal?' · своё топливо':''}${d.own?' · свой климат, термостат не слушает':''}${!active?' · ⛔ не работает':''}${d.delay&&h.readyDay>S.day?' · ⏳ готов в день '+h.readyDay:''}</span><div class="pips">${[1,2,3].map(i=>`<i class="${i<=h.lvl?'on':''}"></i>`).join('')}</div></div></div>
    <div class="rowbtns">
      <button class="btn sec" onclick="toggleHeater('${id}')">${h.on?'⏻ Выключить':'⏻ Включить'}</button>
      ${h.lvl<3?`<button class="btn sec" onclick="upgradeHeater('${id}')" ${S.heat<40*h.lvl?'disabled':''}>⬆ +30% · ${40*h.lvl}🎫</button>`:''}
    </div>
    <div class="rowbtns">
      ${!d.res?`<button class="btn ghost" onclick="removeHeater('${id}')">${h.kit?'🗑 Разобрать · вернётся половина материалов':`🗑 Убрать (+${fmt((d.cost||0)*0.5)}🎫)`}</button>
      <button class="btn ghost" onclick="startMove('${id}')">🔁 Перенести</button>`:`<button class="btn ghost" onclick="toast('Это личное отопление жильца. Можно только выключить — и получить обиду.','warn')">🔒 Личное имущество</button>`}
    </div>`;
    if(d.res&&r)html+=`<div class="note">${d.d}. <b>${r.hint}</b></div>`;
  }else{
    const list=buildableList();
    if(r)html+=`<div class="note"><b>${r.hint}</b></div>`;
    if(list.length){
      html+=`<div class="sect">Поставить обогреватель ${S.phase==='wave'?'<small style="color:var(--amber)">(ставить можно днём и вечером)</small>':''}</div><div class="hgrid">`;
      list.forEach(t=>{
        const d=H[t];const ud=unlockDay(t);const locked=S.day<ud;const no=S.heat<d.cost;
        const slava=a.res==='slava'&&d.flue;
        html+=`<button class="hcard ${locked?'lock':''}" ${locked||no||S.phase==='wave'||slava?'disabled':''} onclick="placeHeater('${id}','${t}')">
          <span class="hn">${d.e} ${d.n}</span><span class="hd">${locked?'откроется в день '+ud:slava?'Слава против открытого огня':d.heat+' тепла'+(d.load?' · '+d.load+'⚡':'')+(d.coal?' · '+d.coal+'⚫/ночь':'')}</span>
          <span class="hc ${no&&!locked?'no':''}">${locked?'🔒':d.cost+' 🎫'}</span></button>`;
      });
      html+=`</div>`;
    }else html+=`<div class="note warn">${hasChal('oneboiler')?'Испытание «Один котёл»: новые обогреватели запрещены.':'Нет доступных обогревателей.'}</div>`;
    if(FM_().central)html+=`<div class="note">🚿 Центральное отопление на 3 квартиры ставится <b>тапом по номеру этажа</b> слева.</div>`;
  }
  if(a.kind==='empty')html+=`<div class="sect">Пустая квартира</div><div class="upg"><span class="ue">🔑</span><div class="ui"><b>Заселить через риэлтора</b><span>Новые жильцы платят взносы ×${FM_().rent}, но квартиру надо греть всерьёз</span></div><button class="btn ${S.heat>=ECO.rentOutCost&&S.phase==='planning'?'pri':'sec'}" ${S.heat>=ECO.rentOutCost&&S.phase==='planning'?'':'disabled'} onclick="rentOut('${id}')">${ECO.rentOutCost}🎫</button></div>`;
  html+=`<div class="sect">Риски этажа ${a.f}</div><div class="statbars">${bar('🚰 Трубы',fl.pipe,100,'var(--ice)',70)}${bar('⚡ Проводка',fl.wire,100,'var(--volt)',80)}${bar('🔥 Дымоход',fl.flue,100,'var(--orange)',70)}</div>
  <div class="rowbtns"><button class="btn ghost" onclick="closeSheet();openFloor(${a.f})">🔧 Этаж ${a.f}: узел и обслуживание</button></div>`;
  openSheet(html,{t:'apt',id});
}
function floorCost(f,base){return Math.round(base*(S.problem==='lift'&&f>5?1.5:1))}
function openFloor(f){
  const fl=S.floors[f];
  if(!fl.unlocked){toast('Этаж '+f+' законсервирован до дня '+fl.uday,'warn');return}
  computeCentral();
  const wave=S.phase==='wave';
  const apts=activeApts().filter(a=>a.f===f);
  const cold=apts.filter(a=>a.warmth<ECO.coldTh).length,hot=apts.filter(a=>isOcc(a)&&a.warmth>prefOf(a)[1]).length;
  const wire=apts.filter(a=>a.heater&&heaterActive(a)).reduce((s,a)=>s+(H[a.heater.t].wire||0),0);
  const flue=apts.filter(a=>a.heater&&heaterActive(a)).reduce((s,a)=>s+(H[a.heater.t].flue||0),0);
  const avg=apts.length?apts.reduce((s,a)=>s+a.warmth,0)/apts.length:0;
  let html=`<div class="sh-head"><div class="av">🏢</div><div><h3>Этаж ${f} · тепловой узел</h3><p>Средняя ${fmt(avg)}° · холодных ${cold} · душных ${hot}</p></div><button class="icobtn x" onclick="closeSheet()">✕</button></div>`;
  html+=`<div class="fmini">${apts.map(a=>`<span style="background:rgb(${wcol(a.warmth).join(',')})" onclick="openApt('${a.id}')">${a.res?RES[a.res].e:a.kind==='store'?'📦':a.kind==='empty'?'▫️':a.fill?a.fill[0]:'👤'}<b>${fmt(a.warmth)}</b></span>`).join('')}</div>`;
  html+=`<div class="sect">Термостат этажа</div>${tstatSeg(fl.set,`setFloorT.bind(null,${f})`,fl.set?'Квартиры со своей уставкой её сохраняют':(S.set?'Сейчас действует уставка дома: '+S.set+'°':'Сэкономленное тепло котёл отдаёт холодным этажам'),1)}`;
  html+=`<div class="rowbtns"><button class="btn ghost" onclick="ventFloor(${f})">🪟 Проветрить этаж · −${ECO.ventDrop}° где выше 60°</button><button class="btn ghost" onclick="clearFloorT(${f})">↺ Сбросить квартирные уставки</button></div>`;
  html+=`<div class="sect">Риски</div><div class="statbars">${bar('🚰 Трубы',fl.pipe,100,'var(--ice)',70)}${bar('⚡ Проводка',fl.wire,100,'var(--volt)',80)}${bar('🔥 Дымоход',fl.flue,100,'var(--orange)',70)}</div>`;
  html+=`<div class="note">Рост за ночь: трубы ~+${fmt((cold*0.07+hot*0.05+(fl.frozen?0.1:0))*waveDur()*wearMul())} · проводка ~+${fmt(wire*waveDur()*wearMul())} · дымоход ~+${fmt(flue*waveDur()*wearMul()*(1-0.3*S.upg.flue))}. Ночью все шкалы спадают на 6.</div>`;
  if(fl.frozen)html+=`<div class="note bad">🧊 Стояк промёрз! Тепло с котла не проходит. Прогрей трубы или поддуй уткой.</div>`;
  const acc=S.accidents.find(x=>x.f===f&&!x.apt);
  if(acc)html+=`<div class="rowbtns"><button class="btn pri" onclick="closeSheet();openAccident(${acc.id})">❗ Авария на этаже!</button></div>`;
  const cp=floorCost(f,12),cw=floorCost(f,30);
  html+=`<div class="rowbtns">
    <button class="btn sec" onclick="floorAct(${f},'pipe')" ${S.heat<cp?'disabled':''}>🚰 Прогреть трубы · ${cp}🎫<br><small>−30 риска, снимает лёд</small></button>
    <button class="btn sec" onclick="floorAct(${f},'wire')" ${S.heat<cw?'disabled':''}>⚡ Заменить проводку · ${cw}🎫<br><small>−50 риска</small></button>
    <button class="btn sec" onclick="floorAct(${f},'flue')" ${S.coal<1?'disabled':''}>🔥 Прочистить дымоход · 1⚫<br><small>−40 риска</small></button>
  </div>`;
  html+=floorWorldHtml(f);
  if(S.problem==='lift'&&f>5)html+=`<div class="note warn">🛗 Лифт болеет: обслуживание выше 5-го этажа в полтора раза дороже.</div>`;
  if(FM_().central){
    const cc=FM_().centralCost||ECO.centralCost,ch=FM_().centralHeat||ECO.centralHeat;
    if(!fl.central){
      const ud=unlockDay('central');const can=S.day>=ud&&!wave&&S.heat>=cc;
      html+=`<div class="sect">Центральное отопление</div><div class="upg"><span class="ue">🚿</span><div class="ui"><b>${ch} тепла на 3 квартиры</b><span>${S.day<ud?'Откроется в день '+ud:ECO.centralLoad+'⚡ · греет 3 самые холодные квартиры. В промёрзшем стояке бесполезно'}</span></div><button class="btn ${can?'pri':'sec'}" ${can?'':'disabled'} onclick="installCentral(${f})">${cc}🎫</button></div>`;
    }else html+=`<div class="note good">🚿 Центральное отопление подключено: 3 холодные квартиры получают по ${fmt(ch/3)} тепла.</div>`;
  }
  openSheet(html,{t:'floor',f});
}
function openUpgrades(tab){
  const b=S.boiler;const disc=S.problem==='oldboiler'?0.75:hasChal('oneboiler')?0.7:1;
  let html=`<div class="sh-head"><div class="av">🛠</div><div><h3>Котёл и дом</h3><p>Талоны — деньги. Уголь — тепло. Доверие не продаётся.</p></div><button class="icobtn x" onclick="closeSheet()">✕</button></div>
  <div class="tabs"><button class="${tab==='boiler'?'sel':''}" onclick="openUpgrades('boiler')">♨️ Котёл</button><button class="${tab==='house'?'sel':''}" onclick="openUpgrades('house')">🏠 Дом</button><button class="${tab==='emergency'?'sel':''}" onclick="openUpgrades('emergency')">🆘 Аварийное</button></div>`;
  const upgCard=(e,n,d,lvl,max,cost,fn,dis)=>`<div class="upg"><span class="ue">${e}</span><div class="ui"><b>${n}</b><span>${d}</span><div class="pips">${Array.from({length:max},(_,i)=>`<i class="${i<lvl?'on':''}"></i>`).join('')}</div></div>${lvl<max?`<button class="btn ${S.heat>=cost&&!dis?'pri':'sec'}" ${S.heat>=cost&&!dis?'':'disabled'} onclick="${fn}">${cost}🎫</button>`:'<span style="font-size:14px;color:var(--good)">МАКС</span>'}</div>`;
  if(tab==='boiler'){
    if(S.flags.flood)html+=`<div class="upg"><span class="ue">🌊</span><div class="ui"><b>Осушить подвал</b><span>Пока вода стоит, котёл не улучшить</span></div><button class="btn ${S.heat>=50?'pri':'sec'}" ${S.heat>=50?'':'disabled'} onclick="drainBasement()">50🎫</button></div>`;
    const fd=!!S.flags.flood;
    html+=upgCard('🔥','Сила огня','+'+FM_().perFire+' тепла котла каждый уровень',b.fire,3,Math.round(70*b.fire*disc*Math.sqrt(FM_().boiler/60)),"buyUpg('fire')",fd);
    html+=upgCard('⏱','Скорость нагрева','Давление спадает быстрее, утка остывает на 2с раньше',b.spd,3,Math.round(60*b.spd*disc),"buyUpg('spd')",fd);
    html+=upgCard('🎛','Запас давления','+20 к пределу давления до аварии котла',b.cap,3,Math.round(80*b.cap*disc),"buyUpg('cap')",fd);
    html+=`<div class="sect">Режим котла</div><div class="tabs">
      <button class="${b.mode==='eco'?'sel':''}" onclick="setBoilerMode('eco')">🌿 Эко · 1⚫/ночь</button>
      <button class="${b.mode==='full'?'sel':''}" onclick="setBoilerMode('full')">🔥 Полный · ×1.5 · ${fullCoal()}⚫/ночь</button></div>
      <div class="note">Котёл раздаёт тепло через стояк: <b>${fmt(boilerOut())} тепла</b> на ${activeApts().length} квартир. Квартиры, упёршиеся в термостат, отдают свою долю остальным (до ×2).</div>
    <div class="sect">Уставка всего дома</div>${tstatSeg(S.set,'setHouseT',FM_().auto?'🤖 В башне автоматика держит 70° по умолчанию':'Этажи и квартиры со своей уставкой её сохраняют')}`;
  }else if(tab==='house'){
    html+=upgCard('🪟','Утепление окон','−1 потребность каждой квартиры',S.upg.insul,3,Math.round(100*(S.upg.insul+1)*Math.sqrt(activeApts().length/20)),"buyUpg('insul')");
    html+=upgCard('🔋','Стабилизатор','+30 к лимиту электросети',S.upg.stab,2,S.stabPrice||150,"buyUpg('stab')");
    html+=upgCard('🌬','Тяга дымоходов','−30% роста риска дымоходов',S.upg.flue,2,90*(S.upg.flue+1),"buyUpg('flue')");
    html+=`<div class="note">Лимит сети: <b>${loadLimit()}⚡</b>. Превышение держится 5 секунд — выбивает пробки на две ночи, доверие −5. Термостаты снижают нагрузку электроприборов.</div>`;
  }else{
    html+=`<div class="note warn">Аварийные меры — крайний случай. Мебель кончается, доверие не возвращается.</div>`;
    html+=`<div class="upg"><span class="ue">⚫</span><div class="ui"><b>Купить уголь</b><span>${ECO.coalBuyCost}🎫 → ${ECO.coalBuyAmt}⚫ · без ограничений</span></div><button class="btn ${S.heat>=ECO.coalBuyCost?'pri':'sec'}" ${S.heat>=ECO.coalBuyCost?'':'disabled'} onclick="buyCoal()">Купить</button></div>`;
    const fLeft=S.flags.furnitureLeft,fUsed=S.flags.furnitureUsedDay===S.day;
    const fCost=6+3*S.flags.furnitureBurned;
    html+=`<div class="upg"><span class="ue">🪑</span><div class="ui"><b>Сжечь мебель</b><span>+${ECO.furnitureHeat}🎫 · −${fCost}🤝 · осталось ${fLeft} шт · ${fUsed?'сегодня уже жгли':'не чаще раза в день'}</span></div><button class="btn ${fLeft>0&&!fUsed?'pri':'sec'}" ${fLeft>0&&!fUsed?'':'disabled'} onclick="emergency('furniture')">Жечь</button></div>`;
    const helpLeft=S.flags.helpUsed<S.act;
    html+=`<div class="upg"><span class="ue">🙏</span><div class="ui"><b>Попросить уголь у города</b><span>+8⚫ · −4🤝 · раз в акт ${helpLeft?'':'(использовано)'}</span></div><button class="btn ${helpLeft?'pri':'sec'}" ${helpLeft?'':'disabled'} onclick="emergency('help')">Просить</button></div>`;
    html+=`<div class="upg"><span class="ue">📦</span><div class="ui"><b>Продать хлам из подвала</b><span>+6⚫ · хлам больше не раздувает пожары ${S.junk?'':'(продано)'}</span></div><button class="btn ${S.junk?'pri':'sec'}" ${S.junk?'':'disabled'} onclick="emergency('junk')">Продать</button></div>`;
  }
  openSheet(html,{t:'upg',tab});
}
function openTrustLog(){
  let html=`<div class="sh-head"><div class="av">🤝</div><div><h3>Доверие: ${fmt(S.trust)}${hasChal('notrust')?' / 50':''}</h3><p>Жильцы всё помнят. Особенно холод. И духоту.</p></div><button class="icobtn x" onclick="closeSheet()">✕</button></div>`;
  if(!S.trustLog.length)html+=`<div class="note">Пока тихо. Это подозрительно.</div>`;
  S.trustLog.forEach(l=>{html+=`<div class="logrow"><span style="color:var(--dim)">Д${l.day}</span><span>${l.why}</span><span class="lv ${l.d>0?'plus':'minus'}">${l.d>0?'+':''}${l.d}</span></div>`});
  openSheet(html,{t:'trust'});
}
function openMitya(){
  openSheet(`<div class="sh-head"><div class="av">🍄</div><div><h3>Дед Митя · подвал</h3><p>Грибница в подвале. Споры в вентиляции. Уголь по расписанию.</p></div><button class="icobtn x" onclick="closeSheet()">✕</button></div>
  <div class="note">Грибница даёт <b>+1 ⚫</b> каждые два дня. «Грибы — это тоже отопление, просто медленное», — говорит Митя.</div>
  <div class="note">${S.flags.flood?'🌊 Подвал затоплен. Митя в резиновых сапогах и доволен: грибам влажно.':'При риске труб выше 80 в подвале споры лезут в вентиляцию. Митя не виноват. Виноваты трубы.'}</div>`,{t:'mitya'});
}
function openJunk(){
  openSheet(`<div class="sh-head"><div class="av">📦</div><div><h3>Хлам подвала</h3><p>Диван 1974 года, стопка «Огоньков», чей-то мольберт.</p></div><button class="icobtn x" onclick="closeSheet()">✕</button></div>
  <div class="note warn">Хлам рядом с дымоходом — пожар перебрасывается на соседний этаж быстрее.</div>
  <div class="rowbtns"><button class="btn pri" ${S.junk?'':'disabled'} onclick="emergency('junk')">Продать · +6⚫</button><button class="btn sec" onclick="closeSheet();openUpgrades('emergency')">🪑 Мебель…</button></div>`,{t:'junk'});
}

