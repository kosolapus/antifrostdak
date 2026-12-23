
/* ================= ЛИСТЫ МИРА ================= */
const n1=v=>String(Math.round(v*10)/10).replace('.',',');
const shHead=(e,t,s)=>`<div class="sh-head"><div class="av">${e}</div><div><h3>${t}</h3><p>${s}</p></div><button class="icobtn x" onclick="closeSheet()" aria-label="Закрыть">✕</button></div>`;
const costHtml=c=>'<span class="cost">'+Object.keys(c).map(k=>k==='item'?Object.keys(c.item).map(i=>`<span class="${(S.items[i]||0)<c.item[i]?'no':''}">${ITEMS[i].e}${c.item[i]}</span>`).join(' '):`<span class="${have(k)<c[k]?'no':''}">${RSC[k][0]}${c[k]}</span>`).join(' ')+'</span>';
const planDay=()=>S.phase==='planning'&&!S.dayDone;
/* ---- бригада ---- */
let crewLocPick=null;
function openCrew(){
  const ks=crewKeys(),n=ks.filter(k=>S.crew[k].job&&S.crew[k].job!=='rest').length;
  let h=shHead('👥','Бригада',`${planDay()?'Раздайте работу и жмите «День»':S.phase==='wave'?'Ночь: все по квартирам':'Смена закончена, завтра новая'} · занято ${n} из ${ks.length}`);
  if(!ks.length)h+='<div class="note">Пока в доме только вы и утка. Жильцы подтянутся, когда откроются этажи.</div>';
  if(planDay())h+=`<div class="tools"><button class="btn pri" onclick="autoAssign(true)">✨ Расставить самому</button><button class="btn ghost" onclick="crewKeys().forEach(k=>{S.crew[k].job=null;S.crew[k].loc=null});afterWorld()">Снять всех</button></div>`;
  h+=`<button class="note radiob" onclick="radioAll()">${radioLine()[0]}</button>`;
  const eat=dinner();
  h+=`<div class="note ${S.inv.food<eat?'bad':''}">🥫 На складе ${S.inv.food}, за ужином съедят ${eat}. Голодные теряют силы, дом — доверие.</div>`;
  ks.forEach(k=>{const c=S.crew[k],T0=TRAITS[c.tr],a=resApt(k);
    const st=SK.map(s=>{const v=Math.round(skillOf(k,s)*10)/10;return `<span class="${v>=3?'hi':''}">${v<1?'<em>':''}${SKI[s][0]}${n1(v)}${v<1?'</em>':''}</span>`}).join('');
    const ec=c.en>=60?'#5fce7f':c.en>=30?'#ffb020':'#ff5d5d';
    h+=`<div class="crew ${c.sick>0?'sick':''}"><div class="ch">${portraitSVG(LOOKS[k],c.sick>0?'cold':c.en<25?'sad':'ok')}<div><b>${resName(k)}${c.loyal?' 💛':''}</b> <small style="color:var(--dim)">${a?'кв. '+aptLabel(a):''}${c.sick>0?' · 🤒 ещё '+c.sick+' дн.':''}</small><div class="tr">${T0.e} ${T0.n}: ${T0.d}</div><div class="st">${st}</div><div class="enbar" title="Силы"><i style="width:${c.en}%;background:${ec}"></i></div></div></div>`;
    if(planDay()&&c.sick<=0){h+=`<div class="jobs">${Object.keys(JOBS).filter(jobOpen).map(j=>`<button class="${c.job===j?'sel':''}" onclick="${j==='out'?`crewLocPick=crewLocPick==='${k}'?null:'${k}';openCrew()`:`setJob('${k}','${j}')`}">${JOBS[j].e} ${j==='out'&&c.job==='out'&&c.loc?LOCS[c.loc].n.split(' ')[0]:JOBS[j].n}</button>`).join('')}</div>`;
      if(crewLocPick===k)h+=`<div class="jobs" style="grid-template-columns:repeat(2,1fr)">${Object.keys(S.map).filter(l=>S.map[l].known).map(l=>`<button class="${c.loc===l?'sel':''}" onclick="crewLocPick=null;setJob('${k}','out','${l}')">${LOCS[l].e} ${LOCS[l].n} ${SKI[LOCS[l].skill][0]}${S.map[l].stock<=0?' · пусто':''}</button>`).join('')}</div>`}
    else if(c.job)h+=`<div class="tr" style="margin-top:6px">${JOBS[c.job].e} ${JOBS[c.job].n}${c.loc?': '+LOCS[c.loc].n:''}</div>`;
    h+=`${(S.items.tonic&&c.en<80)||(S.items.medkit&&c.sick>0)?`<div class="tools">${S.items.tonic&&c.en<80?`<button class="btn ghost" onclick="useOnCrew('${k}','tonic')">🍵 Сбитень · +45 сил</button>`:''}${S.items.medkit&&c.sick>0?`<button class="btn ghost" onclick="useOnCrew('${k}','medkit')">🩹 Аптечка</button>`:''}</div>`:''}</div>`});
  if(S.bonds.length){const b=S.bonds.filter(b=>S.crew[b.a]&&S.crew[b.b]);if(b.length)h+=`<div class="sect">Отношения</div><div class="note">${b.map(x=>`${x.k==='friend'?'💛':'💢'} <b>${resName(x.a)} и ${resName(x.b)}</b>: ${BONDS[x.i].t}`).join('<br>')}<br><small>Друзья в паре удачливее, враги за общей работой теряют ещё по 8 сил.</small></div>`}
  h+=`<div class="sect">Кто чем занят</div><div class="note">${Object.keys(JOBS).filter(jobOpen).map(j=>`${JOBS[j].e} <b>${JOBS[j].n}</b>${JOBS[j].sk?' '+SKI[JOBS[j].sk][0]:''} — ${JOBS[j].d.toLowerCase()}`).join('<br>')}</div>`;
  openSheet(h,{t:'crew'});
}
/* ---- мастерская ---- */
function openShop(tab){
  tab=tab||'craft';let h=shHead('🔨','Мастерская',roomsOf('workshop').length?`Подпольная, +${Math.round(40*roomSum('workshop'))}% к скорости`:'Верстак в подвале. Настоящую можно построить под домом')+`<div class="tabs">${[['craft','🔨 Крафт'],['tech','📐 Наука'],['stock','📦 Склад']].map(([k,n])=>`<button class="${tab===k?'sel':''}" onclick="openShop('${k}')">${n}</button>`).join('')}</div>`;
  if(tab==='craft'){h+=invHTML();
    if(S.craftQ.length)h+=`<div class="sect">Очередь</div>`+S.craftQ.map((q,i)=>`<div class="mrow"><span>${ITEMS[q.k].e} ${ITEMS[q.k].n}<br><small>${Math.round(q.p/ITEMS[q.k].w*100)}% готово</small></span><button class="btn ghost" onclick="unqueue(${i})">Отменить</button></div>`).join('')+(crewKeys().some(k=>S.crew[k].job==='craft')?'':'<div class="note warn">Некому мастерить: назначьте 🔨 в «Бригаде».</div>');
    const card=k=>{const I=ITEMS[k],kn=knownItem(k),ok=kn&&canAfford(I.c)&&S.craftQ.length<5;const d=I.kit?H[I.kit].heat+' тепла'+(H[I.kit].load?' · '+H[I.kit].load+'⚡':'')+(H[I.kit].coal?' · '+H[I.kit].coal+'⚫/ночь':'')+(CONTRA[I.kit]?' · 👁 запрещено':''):I.d;return `<button class="icard ${kn?'':'lock'}" ${ok?'':'disabled'} onclick="queueCraft('${k}')"><b>${I.e} ${kn?I.n:'Неизвестный чертёж'}</b><span>${kn?d:'Наука, рынок или находка'}</span><span class="ic">${kn?costHtml(I.c)+' · ⏱'+I.w:'🔒'}${S.items[k]?` <span class="own">есть ${S.items[k]}</span>`:''}</span></button>`};
    const ks=Object.keys(ITEMS);h+=`<div class="sect">Снаряжение и припасы</div><div class="igrid">${ks.filter(k=>!ITEMS[k].kit&&knownItem(k)).map(card).join('')}</div><div class="sect">Обогреватели</div><div class="igrid">${ks.filter(k=>ITEMS[k].kit&&knownItem(k)).map(card).join('')}</div>`;
    const lk=ks.filter(k=>!knownItem(k));if(lk.length)h+=`<div class="note">🔒 Неизвестных чертежей: ${lk.length}. Их открывает наука, рынок и находки в городе.</div>`;
  }else if(tab==='tech'){
    h+=`<div class="note">📐 Накоплено <b>${n1(S.rp)}</b>. ${roomsOf('lab').length?'Лаборатория работает.':'Без лаборатории наука идёт вполсилы: формулы сохнут на обоях.'} Ставьте на 📐 умных.</div><div class="ttree">${[0,1,2].map(b=>`<div><h4>${TECH_B[b]}</h4>${TECH.filter(t=>t.b===b).map(t=>{const g=S.tech[t.id],l=t.req&&!S.tech[t.req];return `<button class="tnode ${g?'got':l?'lock':''}" ${g||l||S.rp<t.rp?'disabled':''} onclick="buyTech('${t.id}')">${t.e}<b>${t.n}</b><span>${t.d}</span><div class="rp">${g?'✓':t.rp+' 📐'}</div></button>`}).join('')}</div>`).join('')}</div>`;
  }else{
    const cap=invCap();h+=`<div class="statbars">${INVK.map(k=>bar(RSC[k][0]+' '+RSC[k][1],S.inv[k],k==='crystal'?10:cap,S.inv[k]>=cap?'var(--ember)':'var(--amber)')).join('')}</div><div class="note">Вместимость ${cap} каждого. Больше — комната «Склад» под домом.</div><div class="sect">Готовые вещи</div>`;
    const ik=Object.keys(S.items);h+=ik.length?ik.map(k=>`<div class="mrow"><span>${ITEMS[k].e} <b>${ITEMS[k].n}</b> ×${S.items[k]}<br><small>${ITEMS[k].kit?'Ставится в квартиру без обогревателя: тапните по ней':ITEMS[k].d}</small></span></div>`).join(''):'<div class="note">Пусто. Даже эхо куда-то вынесли.</div>';
  }
  openSheet(h,{t:'shop',tab});
}
/* ---- город ---- */
let townSel=null;
function openTown(tab){
  tab=tab||'map';const m=curMarket();
  let h=shHead('🗺','Город',`${curTemp()>=25?'Мороз кусается: берегите людей':'Можно ходить'} · −${Math.round(curTemp())}°`)+`<div class="tabs">${[['map','🗺 Карта'],['market',(m?'🟢 ':'')+'Торговля'],['rep','Знакомства']].map(([k,n])=>`<button class="${tab===k?'sel':''}" onclick="openTown('${k}')">${n}</button>`).join('')}</div>`;
  if(tab==='map'){
    const qv={};Object.keys(S.quests).forEach(k=>{const q=S.quests[k];if(q&&q.on){const n=RQ[k].steps[q.st].need;if(n.visit)qv[n.visit]=1}});
    const wn={};crewKeys().forEach(k=>{const c=S.crew[k];if(c.job==='out'&&c.loc)wn[c.loc]=(wn[c.loc]||0)+1});
    h+=`<div class="cmap">${cityMapSVG({seed:S.seed%997})}${Object.keys(S.map).filter(l=>S.map[l].on).map(l=>{const M=S.map[l],p=LOC_POS[l];return `<button class="${M.known?(M.stock<=0?'empty':''):'unk'} ${townSel===l?'sel':''}" style="left:${p[0]/4}%;top:${p[1]/4.6}%" title="${M.known?LOCS[l].n:'Неизвестное место'}" onclick="townSel='${M.known?l:''}'||null;openTown('map');const li=$('locInfo');if(li)li.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'})">${M.known?locIconSVG(l):'?'}${wn[l]?`<span class="n">${wn[l]}</span>`:''}${qv[l]?'<span class="qm">❗</span>':''}${M.known?`<span class="ln${p[0]>310?' r':''}">${LOCS[l].n}</span>`:''}</button>`}).join('')}</div>`;
    const l=townSel;
    if(l&&S.map[l]&&S.map[l].known){const L=LOCS[l],M=S.map[l];
      h+=`<div class="sect" id="locInfo">${L.n}</div><div class="note"><b>${L.e} ${L.n}</b> — ${L.d}<br>Нужнее всего ${SKI[L.skill][0]} ${SKI[L.skill][1]} · путь ${'🥾'.repeat(L.dist)} · опасность ${L.risk?'❄️'.repeat(L.risk):'нет'}<br>Добыча: ${Object.keys(L.loot).map(r=>RSC[r]?RSC[r][0]:'').join(' ')} · ${M.stock>0?'хватит ещё на '+M.stock+' '+plurN(M.stock,'поход','похода','походов'):'обобрано дочиста'}</div>`;
      if(planDay())h+=`<div class="jobs" style="grid-template-columns:repeat(2,1fr)">${ableCrew().sort((a,b)=>skillOf(b,L.skill)-skillOf(a,L.skill)).map(k=>`<button class="${S.crew[k].job==='out'&&S.crew[k].loc===l?'sel':''}" ${S.crew[k].en<15?'disabled':''} onclick="setJob('${k}','out','${l}')">${RES[k].e} ${resName(k)} ${SKI[L.skill][0]}${n1(skillOf(k,L.skill))} · ${Math.round(S.crew[k].en)}%</button>`).join('')}</div>`;
    }else h+='<div class="note">Тапните по месту на карте. Знаки вопроса открываются в вылазках.</div>';
  }else if(tab==='market'){h+=invHTML();
    if(!m)h+='<div class="note">Сегодня торговать не с кем. Отправьте кого-нибудь на <b>рынок</b> — цены увидите после «Дня». Или дождитесь бродячего торговца.</div>';
    else{const nm=k=>RSC[k]?RSC[k][0]+' '+RSC[k][1]:ITEMS[k].e+' '+ITEMS[k].n;
      h+=`<div class="note">${S.trader&&S.trader.day===S.day&&!(S.market&&S.market.day===S.day)?'🎒 '+TRADERS.find(t=>t.id===S.trader.id).n+' у подъезда.':'🧺 Рынок. Знакомство делает цены мягче.'} В кассе <b>${fmt(S.heat)} 🎫</b></div><div class="sect">Купить</div>`;
      h+=Object.keys(m.buy).map(k=>`<div class="mrow"><span>${nm(k)}<br><small>у вас ${ITEMS[k]?S.items[k]||0:have(k)} · осталось ${m.buy[k].n}</small></span><button class="btn sec" ${S.heat>=m.buy[k].p&&m.buy[k].n>0?'':'disabled'} onclick="mBuy('${k}')">${m.buy[k].p} 🎫</button></div>`).join('');
      if(m.bp)h+=`<div class="mrow"><span>📐 Чертёж: <b>${ITEMS[m.bp.k].n}</b></span><button class="btn pri" ${S.heat>=m.bp.p?'':'disabled'} onclick="mBp()">${m.bp.p} 🎫</button></div>`;
      const sl=Object.keys(m.sell).filter(k=>(ITEMS[k]?S.items[k]||0:have(k))>0);
      h+='<div class="sect">Продать</div>'+(sl.length?sl.map(k=>`<div class="mrow"><span>${nm(k)}<br><small>у вас ${ITEMS[k]?S.items[k]:have(k)}</small></span><button class="btn sec" onclick="mSell('${k}')">+${m.sell[k].p} 🎫</button></div>`).join(''):'<div class="note">Продать нечего.</div>')}
  }else h+=Object.keys(FRAC).map(f=>`<div class="mrow"><span>${FRAC[f][0]} <b>${FRAC[f][1]}</b><br><small>${{uprava:'Дружба гасит подозрение каждую ночь',market:'Дружба снижает цены',nii:'Дружба приносит документы и чертежи',h15:'Дружба — взаимопомощь, вражда — пропажи'}[f]}</small></span><b style="color:${S.rep[f]>0?'var(--good)':S.rep[f]<0?'var(--bad)':'var(--dim)'}">${S.rep[f]>0?'+':''}${S.rep[f]}</b></div>`).join('');
  openSheet(h,{t:'town',tab});
}
/* ---- дела ---- */
let docOpen=null;
function dealsBadge(){return Object.keys(S.quests).filter(questReady).length+S.orders.filter(o=>canAfford(ORDERS.find(x=>x.id===o.id).need)).length+(gateReach()&&S.frags.length>=3&&!S.gate?1:0)}
function openDeals(tab){
  tab=tab||'now';let h=shHead('📖','Дела дома','Тайна, просьбы, заказы и архив')+`<div class="tabs">${[['now','🎯 Сейчас'],['arch','📄 Архив']].map(([k,n])=>`<button class="${tab===k?'sel':''}" onclick="openDeals('${k}')">${n}</button>`).join('')}</div>`;
  if(tab==='now'){
    const i=clamp(S.ch||1,1,5)-1,C=CHAPTERS[i];
    h+=`<div class="chap"><b>Глава ${i+1}. ${C.n}</b>${S.under.open?C.goal:'В подвале за хламом что-то звенит под ногами. Доживите до завтра.'}${S.ch>=2?`<div class="fr">${[0,1,2].map(n=>{const f=S.frags[n]&&FRAGS.find(x=>x.id===S.frags[n]);const pl=S.fragPlan.filter(x=>!S.frags.includes(x)).map(x=>FRAGS.find(q=>q.id===x))[n-S.frags.length];return f?`<i class="got">🗝<br>${f.n}</i>`:`<i>?<br>${pl?fragHint(pl.from):''}</i>`}).join('')}</div>`:''}${gateReach()&&!S.gate?`<div class="rowbtns"><button class="btn pri" ${S.frags.length>=3&&S.phase==='planning'?'':'disabled'} onclick="openGate()">🗝 Открыть гермодверь · ${S.frags.length}/3</button></div>`:''}</div>`;
    const v=nextVisit();h+=`<div class="note ${visitKnown(v)?'warn':''}">👁 ${visitKnown(v)?`Комиссия ${v.day===S.day?'<b>сегодня</b>':v.day===S.day+1?'<b>завтра</b>':'через '+(v.day-S.day)+' дн.'}: ${INSPECTORS[S.insp].n}. ${INSPECTORS[S.insp].d}`:'Когда придёт следующая комиссия — неизвестно. Радиорубка слышит их раньше.'}</div>`;
    const qs=Object.keys(S.quests).filter(k=>S.quests[k].on);h+='<div class="sect">Просьбы жильцов</div>'+(qs.length?qs.map(k=>`<div class="qrow">${LOOKS[k]?portraitSVG(LOOKS[k],'ok'):''}<div><b>${resName(k)}: ${RQ[k].steps[S.quests[k].st].ask.title}</b>🎯 ${questNeedTxt(k)}</div><button class="btn ${questReady(k)?'pri':'sec'}" ${questReady(k)?'':'disabled'} onclick="questDone('${k}')">Готово</button></div>`).join(''):'<div class="note">Никто ничего не просит. Наслаждайтесь.</div>');
    h+='<div class="sect">Заказы</div>'+(S.orders.length?S.orders.map(o=>{const O=ORDERS.find(x=>x.id===o.id),ok=canAfford(O.need);return `<div class="qrow"><div><b>${FRAC[O.who][0]} ${O.n}</b>${costHtml(O.need)} → ${fxTxt(O.fx)}<br>${o.due-S.day<=0?'срок сегодня':'осталось дней: '+(o.due-S.day)}</div><button class="btn ${ok?'pri':'sec'}" ${ok?'':'disabled'} onclick="doOrder('${O.id}')">Сдать</button></div>`}).join(''):'<div class="note">Заказов нет.</div>');
    const dn=Object.keys(S.quests).filter(k=>S.quests[k].done);if(dn.length)h+=`<div class="note good">💛 За дом горой: ${dn.map(resName).join(', ')}</div>`;
    if(S.docs.length>=4&&!S.gate)h+=`<div class="note">🔎 <b>Догадка.</b> ${TRUTHS[S.truth].hint}</div>`;
    h+=`<div class="sect">Утка</div><div class="note">${DUCK_LORE.slice(0,Math.max(1,Math.min(DUCK_LORE.length,1+Math.floor((S.docs.length+S.frags.length)/2)))).join('<br>')}</div>`;
  }else{
    const own=S.docs.map(id=>DOCS.find(d=>d.id===id)).filter(Boolean).reverse(),old=DOCS.filter(d=>(META.docs||{})[d.id]&&!S.docs.includes(d.id));const all=DOCS.length,got=DOCS.filter(d=>(META.docs||{})[d.id]).length;
    const dc=d=>`<button class="docb" onclick="docOpen=docOpen==='${d.id}'?null:'${d.id}';openDeals('arch')"><b>${d.e} ${d.n}</b><small>${d.src}</small>${docOpen===d.id?`<p>${d.t}</p>`:''}</button>`;
    h+=`<div class="note">Собрано за все зимы: <b>${got}/${all}</b>. Этой зимой: ${own.length}. Документы есть под землёй, в городе и у людей. Правд о доме — три, каждой зиме достаётся одна.</div>`+own.map(dc).join('')+(old.length?'<div class="sect">Из прошлых зим</div>'+old.map(dc).join(''):'')+(got<all?`<div class="docb lock">ещё ${all-got} где-то лежит</div>`:'');
  }
  openSheet(h,{t:'deals',tab});
}
function fragHint(f){return f==='dig'?'под домом':f==='trader'?'у торговца':f.startsWith('res:')?'у жильца: '+resName(f.slice(4)):S.map[f]&&S.map[f].known?LOCS[f].n:'где-то в городе'}
/* ---- клетка подполья ---- */
function openUcell(i){
  const c=S.under.cells[i],kn=knowCell(c);
  if(c.t==='gate'&&gateReach()){openDeals('now');return}
  if(!isDug(c)){
    const N=kn?CELLN[c.t]:['Неизвестность','Пока не подкопаетесь ближе — не узнаете'],can=canDig(c),q=S.digQ.includes(i);
    let h=shHead(kn?'⛏':'❔',N[0],N[1]);
    if(c.t==='gate')h+='<div class="note">До двери ещё надо докопаться: откройте соседнюю клетку.</div>';
    else h+=`<div class="statbars">${bar('Работа',c.p,CELLH[c.t],'var(--amber)')}</div><div class="note">Землекоп с 🔧2 делает около 4 за день. Каждая клетка тратит 1 🪵 на подпорки и чуть растит подозрение.${c.t==='water'?' <b>Внимание: хлынет вода.</b>':''}</div><div class="rowbtns"><button class="btn ${q?'sec':'pri'}" ${can||q?'':'disabled'} onclick="toggleDig(${i});closeSheet()">${q?'Снять отметку':can?'⛏ Копать здесь':'Не дотянуться: копают от соседней клетки'}</button></div>`;
    if(can&&!crewKeys().some(k=>S.crew[k].job==='dig'))h+='<div class="note warn">Копателей нет. Назначьте ⛏ в «Бригаде».</div>';
    openSheet(h,{t:'ucell',i});return;
  }
  if(c.room){const R0=ROOMS[c.room],mx=S.tech.dig3?3:2;let h=shHead(R0.e,R0.n+' · ур. '+c.lvl,c.ready>S.day?'Достраивается, откроется утром':(roomOn(c)?'Работает':'⛔ Нет света'));
    h+=`<div class="note good">${R0.d(c.lvl)}${c.hot?' · 🌡 тёплое место: ×1,5':''}${R0.load?' · '+R0.load+'⚡':''}</div>`;
    if(c.lvl<3)h+=c.lvl<mx?`<div class="upg"><span class="ue">⬆</span><div class="ui"><b>Уровень ${c.lvl+1}</b><span>${R0.d(c.lvl+1)}</span><span>${costHtml(roomCost(c.room,c.lvl))}</span></div><button class="btn pri" ${canAfford(roomCost(c.room,c.lvl))&&S.phase==='planning'?'':'disabled'} onclick="upRoom(${i})">Расширить</button></div>`:'<div class="note">Третий уровень откроет наука «Большие своды».</div>';
    h+=`<div class="rowbtns"><button class="btn ghost" ${S.phase==='planning'?'':'disabled'} onclick="razeRoom(${i})">🗑 Разобрать · вернётся половина</button></div>`;openSheet(h,{t:'ucell',i});return}
  let h=shHead('🕳','Выкопано',c.hot?'🌡 Тёплое место: комната здесь работает в полтора раза лучше':'Пустая полость. Что построим?');
  if(c.weak)h+=`<div class="note bad">Свод без подпорок может осесть этой ночью.</div><div class="rowbtns"><button class="btn sec" ${S.inv.wood>0?'':'disabled'} onclick="S.inv.wood--;S.under.cells[${i}].weak=false;afterWorld()">🪵 Подпереть · 1</button></div>`;
  h+=Object.keys(ROOMS).map(k=>{const R0=ROOMS[k],lock=R0.tech&&!S.tech[R0.tech],cs=roomCost(k,0),ok=!lock&&canAfford(cs)&&S.phase==='planning';const n=S.under.cells.filter(x=>x.room===k).length;return `<div class="upg"><span class="ue">${R0.e}</span><div class="ui"><b>${R0.n}${n?' · уже есть '+n:''}</b><span>${lock?'🔒 Наука: «'+TECH.find(t=>t.id===R0.tech).n+'»':R0.d(1)+(R0.load?' · '+R0.load+'⚡':'')}</span><span>${costHtml(cs)}</span></div><button class="btn ${ok?'pri':'sec'}" ${ok?'':'disabled'} onclick="buildRoom(${i},'${k}')">Строить</button></div>`}).join('');
  openSheet(h,{t:'ucell',i});
}
/* ---- вставки в листы квартиры и этажа ---- */
function aptWorldHtml(a){
  let h='';const id=a.id,occ=isOcc(a);
  const kits=Object.keys(S.items).filter(k=>ITEMS[k].kit);
  if(!a.heater&&kits.length&&S.phase==='planning')h+=`<div class="sect">Со склада</div><div class="tools">${kits.map(k=>`<button class="btn pri" ${a.res==='slava'&&H[ITEMS[k].kit].flue?'disabled':''} onclick="installKit('${id}','${k}')">${ITEMS[k].e} ${ITEMS[k].n} · ${H[ITEMS[k].kit].heat} тепла</button>`).join('')}</div>`;
  const b=[];if(S.items.winkit&&!a.wk)b.push(['winkit','Утеплить окно']);if(S.items.decoy&&!a.decoy&&a.heater&&CONTRA[a.heater.t])b.push(['decoy','Спрятать за ширмой']);if(S.items.battery)b.push(['battery','Грелка · +25°']);
  if(b.length)h+=`<div class="tools">${b.map(([k,n])=>`<button class="btn sec" onclick="useOnApt('${id}','${k}')">${ITEMS[k].e} ${n}</button>`).join('')}</div>`;
  const t=[];if(a.wk)t.push('🪟 окно утеплено');if(a.decoy)t.push('🪭 печь за ширмой');if(a.heater&&CONTRA[a.heater.t]&&!a.decoy&&!(a.res&&RES[a.res].ht===a.heater.t))t.push('👁 запрещено: комиссия заберёт, если найдёт');if(t.length)h+=`<div class="tsub">${t.join(' · ')}</div>`;
  if(a.res&&S.crew[a.res]){const c=S.crew[a.res],q=S.quests[a.res];h+=`<div class="qrow">${portraitSVG(LOOKS[a.res],a.warmth<prefOf(a)[0]-15?'cold':a.warmth>prefOf(a)[1]?'hot':'ok')}<div><b>${TRAITS[c.tr].e} ${TRAITS[c.tr].n}${c.loyal?' · 💛 за дом горой':''}</b>${SK.map(s=>SKI[s][0]+n1(skillOf(a.res,s))).join(' ')} · сил ${Math.round(c.en)}%${q&&q.on?'<br>🎯 '+questNeedTxt(a.res):''}</div><button class="btn sec" onclick="openCrew()">Работа</button></div>`}
  return h;
}
function floorWorldHtml(f){const fl=S.floors[f],b=[];if(S.items.pipewrap&&!fl.i_pipewrap)b.push('pipewrap');if(S.items.smoketrap&&!fl.i_smoketrap)b.push('smoketrap');
  const t=[];if(fl.i_pipewrap)t.push('🧣 трубы обмотаны');if(fl.i_smoketrap)t.push('🌫 стоит дымоуловитель');
  return (b.length?`<div class="tools">${b.map(k=>`<button class="btn sec" onclick="useOnFloor(${f},'${k}')">${ITEMS[k].e} ${ITEMS[k].n}</button>`).join('')}</div>`:'')+(t.length?`<div class="tsub">${t.join(' · ')}</div>`:'')}
/* ---- нижняя навигация ---- */
function invHTML(){const cap=invCap();return '<div class="invline">'+INVK.filter(k=>k!=='crystal'||S.inv.crystal>0||S.dug>3).map(k=>`<span class="${k!=='crystal'&&S.inv[k]>=cap?'full':k==='food'&&S.inv[k]<4?'low':''}">${RSC[k][0]}${S.inv[k]}</span>`).join('')+'</div>'}
function refreshNav(){
  const n=$('navbar');if(!n||!S.crew)return;document.body.dataset.gp=S.phase==='wave'||S.phase==='debrief'?'wave':'plan';
  const idle=planDay()?ableCrew().filter(k=>!S.crew[k].job).length:0;
  const st={crew:idle||'',shop:(TECH.some(t=>!S.tech[t.id]&&S.rp>=t.rp&&(!t.req||S.tech[t.req]))?'!':''),town:curMarket()?'🧺':'',deals:dealsBadge()||'',home:''};
  n.querySelectorAll('button').forEach(b=>{const v=String(st[b.dataset.n]||'');const e=b.querySelector('.nb');if(e.textContent!==v)e.textContent=v;b.classList.toggle('att',!!v)});
  $('vSus').textContent=Math.round(S.sus);$('chSus').classList.toggle('warn',S.sus>=50&&S.sus<80);$('chSus').classList.toggle('crit',S.sus>=80);
}
function openSus(){const v=nextVisit();openSheet(shHead('👁','Подозрение: '+Math.round(S.sus),'Управа не любит, когда дом греется сам')+`<div class="statbars">${bar('Подозрение',S.sus,100,'#a58bff',65)}</div><div class="note">Растёт от копания, запрещённых печей, нижнего котла и неудачных решений. Спадает само, от агитации и от чистых проверок.<br><b>65+</b> — внеплановые комиссии. <b>100</b> — последнее предупреждение, второй раз дом опечатают.</div><div class="note">Прятать: 🟥 ковёр на люк (${S.items.rug?'лежит':'нет'}), 🪭 ширмы на печи, выключенная печь заметна чуть меньше. Отвлекать комиссию помогают агитаторы 🗣.</div>${visitKnown(v)?`<div class="note warn">${radioLine()[0]}. ${INSPECTORS[S.insp].d}</div>`:''}`,{t:'sus'})}
function radioAll(){const P=PROBLEMS[S.problem],W=WEATHERS[S.weather],w=WT[S.waveType];openSheet(shHead('📻','Погода и эфир','Ловит на батарею')+`<div class="note"><b>Ночью: ${w.e} ${w.n}</b><br>${W.e} ${W.n} · ${P.e} ${P.n}: ${P.d}${S.chal.length?'<br>'+S.chal.map(c=>CHAL[c].e+' '+CHAL[c].n).join(' · '):''}</div>`+radioLine().map(l=>`<div class="note" style="font-size:16px">${l}</div>`).join('')+`<div class="note">${NIGHT_LINES[(S.seed+S.day)%NIGHT_LINES.length]}</div>`,{t:'radio'})}
