/* ================= SCREENS ================= */
function showScreen(){
  ['title','setup','game','end'].forEach(k=>$('scr'+k[0].toUpperCase()+k.slice(1)).classList.toggle('on',screen===k));
  document.body.dataset.act=S&&screen==='game'?S.act:1;
}
function toTitle(){closeSheet();screen='title';showScreen();renderTitle()}
function dailySeed(){return hstr('afdk-day-'+todayKey())>>>0}
function dailyCfg(){const s=dailySeed();return {seed:s,form:FORM_ORDER[s%5],diff:'norm',chal:s%3===0?[Object.keys(CHAL)[(s>>>3)%Object.keys(CHAL).length]]:[],daily:todayKey(),bg:Object.keys(BGS)[(s>>>7)%5]}}
function renderTitle(){
  $('titleDuck').innerHTML=duckSVG();
  const sv=loadSave();const bc=$('btnContinue');
  if(sv){bc.style.display='flex';bc.innerHTML='↻ Продолжить · '+FORMS[sv.form].e+' день '+sv.day+'/'+sv.N+' <small style="color:var(--dim);font-weight:400">('+DIFF[sv.diff].label+')</small>'}
  else bc.style.display='none';
  const dk=todayKey(),dr=META.daily[dk],dc=dailyCfg();
  $('btnDaily').innerHTML=dr?`📅 Дом дня · ${ENDINGS[dr.end].e} ${ENDINGS[dr.end].n}`:`📅 Дом дня · ${FORMS[dc.form].e} ${FORMS[dc.form].n}${dc.chal.length?' + '+CHAL[dc.chal[0]].e:''}`;
  $('formProg').innerHTML=FORM_ORDER.map(k=>{const F=FORMS[k],d=META.forms[k],u=formUnlocked(k);return `<span class="${d?'done':u?'':'lock'}">${u?F.e:'🔒'} ${F.n}${d?' ✓':''}</span>`}).join('');
  $('medals').innerHTML=END_ORDER.map(k=>{const got=META.endings[k];return `<div class="medal ${got?'got':''}"><span class="me">${got?ENDINGS[k].e:'🔒'}</span>${got?ENDINGS[k].n:'???'}${!got&&ENDINGS[k].cond?`<small>${ENDINGS[k].cond}</small>`:''}</div>`}).join('');
  const got=END_ORDER.filter(k=>META.endings[k]).length;
  $('metaStats').innerHTML=`Зим: <b>${META.runs}</b> · Пройдено: <b>${META.finished||0}</b> · Поддувов: <b>${META.breaths}</b> · Финалов: <b>${got}/${END_ORDER.length}</b>`;
  $('seedLbl').textContent=sv?sv.seed%100000:(Date.now()%100000);
}
/* ---- экран настройки зимы ---- */
let SU=null;
function openSetup(form){
  const lf=form||META.lastForm;
  SU={bg:META.bg||'foreman',form:lf&&(lf==='random'||formUnlocked(lf))?lf:'barrack',diff:META.diff||'norm',chal:[],seed:(Date.now()^(R()*1e9))>>>0};
  screen='setup';showScreen();renderSetup();$('scrSetup').scrollTop=0;
}
function renderSetup(){
  const cards=FORM_ORDER.map(k=>{const F=FORMS[k],u=formUnlocked(k),d=META.forms[k];
    const w=F.cols*7,h=Math.min(46,F.floors*3);
    const prev=FORM_ORDER[FORM_ORDER.indexOf(k)-1];
    return `<button class="su-form ${SU.form===k?'sel':''} ${u?'':'lock'}" data-f="${k}">${d?'<span class="done">✓</span>':''}<b>${u?F.e:'🔒'} ${F.n}</b><small>${u?F.floors+' эт. · '+F.days+' дн.':'Пройдите: '+FORMS[prev].n}</small><span class="sil ${k}" style="width:${w}px;height:${h}px"></span></button>`}).join('')
   +`<button class="su-form ${SU.form==='random'?'sel':''}" data-f="random"><b>🎲 Случайный</b><small>из открытых</small><span class="sil random">❔</span></button>`;
  $('suForms').innerHTML=cards;
  $('suForms').querySelectorAll('.su-form').forEach(b=>b.onclick=()=>{const k=b.dataset.f;if(k!=='random'&&!formUnlocked(k)){toast('Сначала переживите зиму в доме «'+FORMS[FORM_ORDER[FORM_ORDER.indexOf(k)-1]].n+'»','warn');return}SND.click();SU.form=k;renderSetup()});
  document.querySelectorAll('#diffSeg button').forEach(b=>b.classList.toggle('sel',b.dataset.d===SU.diff));
  const cu=chalUnlocked();
  $('chalNote').textContent=cu?'по желанию, можно несколько':'🔒 откроются после первой пройденной зимы';
  $('suChals').innerHTML=Object.keys(CHAL).map(k=>{const C=CHAL[k];return `<button class="su-chal ${SU.chal.includes(k)?'on':''}" data-c="${k}" ${cu?'':'disabled'}><span class="ce">${C.e}</span><div><b>${C.n}${META.chals[k]?' ✓':''}</b><span>${C.d}</span></div></button>`}).join('');
  $('suChals').querySelectorAll('.su-chal').forEach(b=>b.onclick=()=>{const k=b.dataset.c;SND.click();SU.chal=SU.chal.includes(k)?SU.chal.filter(x=>x!==k):SU.chal.concat(k);renderSetup()});
  $('suBgs').innerHTML=Object.keys(BGS).map(k=>`<button class="su-bg ${SU.bg===k?'sel':''}" data-b="${k}">${portraitSVG(LOOKS[BGS[k].look],'ok')}<b>${BGS[k].n}</b>${BGS[k].d}</button>`).join('');
  $('suBgs').querySelectorAll('button').forEach(b=>b.onclick=()=>{SND.click();SU.bg=b.dataset.b;const x=$('suBgs').scrollLeft;renderSetup();$('suBgs').scrollLeft=x});
  renderPreview();
}
function renderPreview(){
  const W=genWorld({seed:SU.seed,form:SU.form});const F=FORMS[W.form];
  const P=PROBLEMS[W.problem],Wt=WEATHERS[W.weather];
  const res=W.residents.map(k=>`<i>${RES[k].e} ${RES[k].n}</i>`).join('');
  const empty=W.apts.filter(a=>a.kind==='empty').length,flats=W.apts.filter(a=>a.kind==='flat').length;
  $('suPreview').innerHTML=`
   <div class="pv-row"><span class="pe">${F.e}</span><div><b>${F.n}</b> · ${F.floors}×${F.cols}, ${F.days} ${plurN(F.days,'день','дня','дней')}<br><span>${F.sub}</span><div class="pv-mech">${F.mech.map(m=>`<i>${m}</i>`).join('')}</div></div></div>
   <div class="pv-row"><span class="pe">${Wt.e}</span><div><b>${Wt.n}</b><br><span>${Wt.d}</span></div></div>
   <div class="pv-row"><span class="pe">${P.e}</span><div><b>${P.n}</b><br><span>${P.d}</span></div></div>
   <div class="pv-row"><span class="pe">👥</span><div><b>Жильцы: ${flats} ${plurN(flats,'квартира','квартиры','квартир')}${empty?', пустует '+empty:''}</b><div class="pv-res">${res}</div></div></div>
   <div style="font-size:14px;color:var(--dim);text-align:right">зима №${SU.seed%100000}</div>`;
}
function guardNew(go){const sv=loadSave();if(!sv||sv.day<2){go();return}
  showCard({emoji:'🧊',title:'Есть незаконченная зима',text:FORMS[sv.form].n+', день '+sv.day+' из '+sv.N+'. Новая зима займёт её место.',choices:[{l:'↻ Продолжить старую',hot:true,fx(){continueRun()}},{l:'Начать новую',s:'Старая зима пропадёт',fx(){wipeSave();S=null;go()}},{l:'Назад',fx(){}}]})}
function startSetupRun(){auInit();SND.click();META.diff=SU.diff;META.bg=SU.bg;saveMeta();guardNew(()=>newRun({bg:SU.bg,seed:SU.seed,form:SU.form,diff:SU.diff,chal:SU.chal.slice()}))}
function continueRun(){
  const sv=loadSave();if(!sv)return;manualPause=false;afterCards=null;
  S=sv;rng=mulberry(S.seed+S.day*7919);
  if(S.phase==='wave'||S.phase==='visit'){S.phase='planning';S.wave=null}
  VIS=null;document.body.classList.remove('visiting');
  screen='game';showScreen();buildHouse();refreshAll();
  showEl($('basementRow'),true);
  if(S.phase==='debrief'&&S.debrief)showDebrief();
  else if(!S.morningDone)morningCard(S.day);
  else if(S.morningQ&&S.morningQ.length)nextMorning();
  else if(S.dayQ&&S.dayQ.length)nextDayCard();
  toast('Зима продолжается. Утка на посту','good');
}
