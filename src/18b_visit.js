
/* ================= КОМИССИЯ ================= */
/* инспектор обходит разрез дома; игрок отвлекает его в реальном времени */
let VIS=null;
function visitTargets(){
  const t=[];
  activeApts().forEach(a=>{const h=a.heater;const ow=a.res&&RES[a.res].ht===(h&&h.t);
    if(h&&CONTRA[h.t]&&!ow)t.push({k:'apt',id:a.id,w:2.2*CONTRA[h.t],bad:true,hide:(a.decoy?.15:1)*(h.on?1:.8)});
    else if(isOcc(a))t.push({k:'apt',id:a.id,w:.35,bad:false,hide:1})});
  if(S.under.open&&S.dug>0){t.push({k:'hatch',w:1.4+S.dug*.16,bad:true,hide:S.items.rug?.16:1})}
  else t.push({k:'hatch',w:.5,bad:false,hide:1});
  return t;
}
function visitIntro(){
  const I=INSPECTORS[S.insp],v=visitToday();if(!v||S.phase!=='planning')return;closeSheet();saveRun();
  const n=visitTargets().filter(t=>t.bad).length;const br=Math.round(18+S.sus*.25);
  const go=m=>startVisit(m);
  showCard({emoji:I.e,art:portraitSVG(LOOKS['insp_'+S.insp],'ok'),kicker:'КОМИССИЯ ИЗ УПРАВЫ'+(v.extra?' · ВНЕПЛАНОВАЯ':''),title:I.n,text:pick(I.hi)+`<br><br><small>${I.d}</small>`,
    extra:`<div class="fxline">👁 Подозрение ${Math.round(S.sus)} · незаконного в доме: ${n} ${plurN(n,'место','места','мест')} · отвлечений в запасе: ${S.distract}</div>`,choices:[
    {l:'🚪 Пусть смотрит',s:'Отвлекайте, когда подойдёт к опасному месту',hot:true,fx(){go({})}},
    {l:'🫖 Сначала чай',s:'−2 🥫 · '+(I.weak==='tea'?'похоже, это сработает отлично':'внимание чуть притупится'),dis:S.inv.food<2,fx(){gain('food',-2);go({eye:I.weak==='tea'?.45:.85})}},
    {l:'🎁 Вручить праздничный набор',s:S.items.bribe?(I.weak==='bribe'?'Глаза у комиссии теплеют':'Может и обидеться'):'нужен набор из мастерской',dis:!S.items.bribe,fx(){takeItem('bribe');if(S.insp==='honest'){addSus(8);go({eye:1.15})}else{S.sus=clamp(S.sus-8,0,100);go({eye:I.weak==='bribe'?.35:.7})}}},
    {l:'💼 «Решить вопрос»',s:`−${br} 🎫 · `+(I.weak==='bribe'?'почти наверняка уйдёт':S.insp==='honest'?'честный возмутится':'сократит обход вдвое'),dis:S.heat<br,fx(){S.heat-=br;if(S.insp==='honest'){addSus(15);toast(I.n+': «Это вы сейчас серьёзно?»','bad');go({eye:1.2})}else go({eye:.8,stops:I.weak==='bribe'?1:.5})}}]});
}
function startVisit(m){
  const I=INSPECTORS[S.insp];let n=Math.round((I.stops+(S.sus>=50?1:0)+(S.F>=12?1:0))*(m.stops===1?.34:m.stops||1));n=Math.max(1,n);
  let T0=visitTargets();const path=[];
  while(path.length<n&&T0.length){let r=rng()*T0.reduce((s,t)=>s+t.w,0),c=T0[0];for(const t of T0){r-=t.w;if(r<=0){c=t;break}}path.push(c);T0=T0.filter(t=>t!==c)}
  VIS={I,path,i:-1,t:0,state:'walk',eye:I.eye*(m.eye||1),found:[],log:[],n};
  document.body.classList.add('visiting');S.phase='visit';
  const el=document.createElement('div');el.id='inspector';el.innerHTML=personSVG(LOOKS['insp_'+S.insp],{pose:'walk',mood:'ok'})+'<b></b>';$('house').appendChild(el);
  posInspector({k:'door'},true);refreshDock();visitNext();
}
function visEl(t){return t.k==='apt'?cellEls[t.id]:t.k==='hatch'?window.bContour:$('basementRow')}
function posInspector(t,now){
  const el=$('inspector');if(!el)return;const T1=visEl(t);if(!T1)return;let x=0,y=0,e=T1;while(e&&e!==$('house')){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}
  if(t.k==='door'){y-=4;x=6}
  const nx=x+T1.offsetWidth*.5-14;if(now)el.style.transition='none';el.classList.toggle('flip',parseFloat(el.style.left||0)>nx);
  el.style.left=(t.k==='door'?x:nx)+'px';el.style.top=(y+(t.k==='door'?-46:T1.offsetHeight-46))+'px';if(now){void el.offsetWidth;el.style.transition=''}
  if(!now){const w=$('housewrap'),r=el.getBoundingClientRect(),q=w.getBoundingClientRect();const T2=T1.getBoundingClientRect();if(T2.top<q.top+40||T2.bottom>q.bottom-40)w.scrollTop+=T2.top-q.top-q.height*.45}
}
function visitNext(){
  if(!VIS)return;VIS.i++;if(VIS.i>=VIS.path.length){endVisit();return}
  VIS.state='walk';VIS.t=0;posInspector(VIS.path[VIS.i]);visSay('');refreshVisit();SND.click();
}
function visSay(t){const el=$('inspector');if(el){const b=el.querySelector('b');b.textContent=t;b.style.display=t?'block':'none'}}
function visitTick(dt){
  if(!VIS||modalOpen()||manualPause)return;VIS.t+=dt;
  const t=VIS.path[VIS.i];if(!t)return;
  if(VIS.state==='walk'&&VIS.t>1.5){VIS.state='look';VIS.t=0;visSay('🔍');refreshVisit()}
  else if(VIS.state==='look'&&VIS.t>2.1){
    const p=clamp(.8*VIS.eye*t.hide*(.75+S.sus/200),.03,.96);
    if(t.bad&&rng()<p){VIS.found.push(t);VIS.log.push(pick(VIS.I.find));visSay('❗');SND.alarm();vib(60);const e=visEl(t);if(e){e.classList.add('foundout');setTimeout(()=>e.classList.remove('foundout'),1800)}toast(VIS.I.n.split(' ')[0]+': «'+stripQ(pick(VIS.I.find))+'»','bad')}
    else{visSay('…');if(t.bad)toast('Прошли мимо: «'+stripQ(pick(VIS.I.miss))+'»','good')}
    VIS.state='done';VIS.t=0;refreshVisit();
  }
  else if(VIS.state==='done'&&VIS.t>1)visitNext();
  const f=$('visFill');if(f)f.style.width=Math.round(100*(VIS.state==='look'?VIS.t/2.1:0))+'%';
}
const stripQ=s=>String(s).replace(/^[«"]|[»"]$/g,'');
function visitDistract(){
  if(!VIS||modalOpen()||manualPause||VIS.state==='done'||S.distract<=0)return;S.distract--;const t=VIS.path[VIS.i];
  toast(stripQ(pick(VIS.I.distract)),'good');SND.quack();visSay('💭');VIS.state='done';VIS.t=0;VIS.skipped=(VIS.skipped||0)+1;refreshVisit();
}
function refreshVisit(){
  const d=$('dockBtns');if(!VIS)return;const t=VIS.path[VIS.i]||{};const danger=t.bad&&VIS.state!=='done';
  $('forecastLine').style.display='inline';$('forecastLine').innerHTML=`Осмотр <b>${Math.min(VIS.i+1,VIS.n)}/${VIS.path.length}</b> · найдено ${VIS.found.length}`;
  d.innerHTML=`<div class="vbar"><i id="visFill"></i><span>${VIS.state==='walk'?'Идёт: ':VIS.state==='look'?'Осматривает: ':'Записывает: '}${t.k==='apt'?'кв. '+aptLabel(aptById(t.id)):'подвал'}${danger?' ⚠️':''}</span></div>
  <button class="btn ${danger?'pri':'sec'}" id="btnDistract" ${S.distract>0&&VIS.state!=='done'?'':'disabled'}>🦆 Отвлечь · осталось ${S.distract}</button>`;
  $('btnDistract').onclick=visitDistract;
}
function endVisit(){
  const F0=VIS.found,I=VIS.I;const v=S.visits.find(x=>x.day===S.day&&!x.done);if(v)v.done=true;
  const el=$('inspector');if(el)el.remove();document.body.classList.remove('visiting');VIS=null;S.phase='planning';S.visitDone++;
  const lines=[];let fine=0;
  F0.forEach(t=>{if(t.k==='apt'){const a=aptById(t.id);if(a.heater){lines.push(`${H[a.heater.t].e} Кв. ${aptLabel(a)}: ${H[a.heater.t].n.toLowerCase()} — увезли`);a.heater=null;a.decoy=false}fine+=12;addSus(12)}
    else{lines.push('🕳 Нашли люк. Записали «незаконное углубление»');fine+=22;addSus(20);if(S.items.rug){takeItem('rug');lines.push('🟥 Ковёр изъят как вещественное доказательство')}}});
  if(!F0.length){S.sus=clamp(S.sus-14,0,100);addTrust(3,'Комиссия ничего не нашла');S.rep.uprava=clamp(S.rep.uprava+1,-5,5)}
  else{fine=Math.round(fine*(S.F<=2?.7:1)*Math.sqrt(S.N/12));const paid=Math.min(S.heat,fine);S.heat-=paid;if(paid<fine)addSus(5);addTrust(-2*F0.length,'Комиссия нашла лишнее');S.stats.found=(S.stats.found||0)+F0.length}
  saveRun();
  showCard({emoji:F0.length?'📋':'🎉',art:portraitSVG(LOOKS['insp_'+S.insp],F0.length?'ok':'sad'),kicker:'АКТ ОСМОТРА',cls:F0.length?'danger':'okc',title:F0.length?'Нашли: '+F0.length:'Чисто. Почти стерильно',text:pick(I.bye),
    extra:(lines.length?`<div class="dlog">${lines.map(l=>`<div><span>${l}</span></div>`).join('')}</div>`:'')+`<div class="fxline">${F0.length?`Штраф −${fine} 🎫 · 👁 ${Math.round(S.sus)} · −${2*F0.length} 🤝`:'👁 −14 · +3 🤝 · 🏛 Управа +1'}</div>`,choices:[{l:'Выдохнуть',hot:true,fx(){}}]});
  refreshAll();refreshUnder();saveRun();
}
