
/* ================= СЮЖЕТ «ПОДПОЛЬЯ» ================= */
function chText(o){const b=o&&o.by&&o.by[S.truth];return {e:(b&&b.e)||o.e,title:(b&&b.title)||o.title,text:(b&&b.text)||o.text}}
/* i — номер главы, которая ЗАВЕРШЕНА; следом показываем начало следующей */
function chapterCard(i){
  if(S.ch>=i+0&&i>0&&S.flags['chd'+i])return null;S.flags['chd'+i]=true;S.ch=Math.max(S.ch,i+1);
  const D=CHAPTERS[i-1],N=CHAPTERS[i];const d=chText(Object.assign({by:D.by},D.done));
  return {emoji:d.e,kicker:'ГЛАВА '+i+' ПРОЙДЕНА',cls:'okc',title:d.title,text:d.text,choices:[{l:N?'Глава '+(i+1)+': «'+N.n+'»':'Дальше',hot:true,fx(){if(N){const s=chText(Object.assign({by:N.by},N.start));showCard({emoji:s.e,kicker:'ГЛАВА '+(i+1),title:s.title,text:s.text,extra:`<div class="fxline">🎯 ${N.goal}</div>`,choices:[{l:'Понятно',hot:true,fx(){checkChapter()}}]})}}}]};
}
function checkChapter(){
  if(S.ch===2&&S.flags.tunnel){S.dayQ.unshift({k:'chapter',arg:2})}
  if(S.flags.tunnel&&S.frags.length>=3&&!S.flags.chd3&&S.flags.chd2&&!S.dayQ.some(q=>q.k==='frag')){S.dayQ.unshift({k:'chapter',arg:3})}
}
function gateCell(){return S.under.cells.find(c=>c.t==='gate')}
function gateReach(){const g=gateCell();return g&&uneigh(g).some(isDug)}
function openGate(){
  if(S.gate||!gateReach()||S.frags.length<3||S.phase!=='planning')return;
  S.gate=true;S.flags.secret=true;S.flags.chd4=true;S.ch=5;closeSheet();gain('crystal',3);addTrust(4,'Дверь открыта');SND.bigalarm&&SND.steam();vib([40,80,120]);
  META.truths=META.truths||{};META.truths[S.truth]=1;saveMeta();
  S.dayQ.unshift({k:'gate'});nextDayCard();refreshAll();refreshUnder();
}
/* карточка идёт через очередь дня, поэтому переживает перезагрузку */
function gateCard(){
  const T0=TRUTHS[S.truth];
  const txt=Array.isArray(T0.reveal)?T0.reveal.join('<br><br>'):String(T0.reveal).replace(/\n\n+/g,'<br><br>');
  const cd=chText(Object.assign({by:CHAPTERS[3].by},CHAPTERS[3].done));const rev=()=>showCard({cls:'actcard',emoji:T0.e,kicker:'ЗА ДВЕРЬЮ',title:T0.n,text:txt,extra:'<div class="fxline">+3 💠 · в день Пика появятся два новых решения</div>',choices:[{l:'Закрыть дверь. Пока.',hot:true,fx(){const N=CHAPTERS[4];const s=chText(Object.assign({by:N.by},N.start));showCard({emoji:s.e,kicker:'ГЛАВА 5',title:s.title,text:s.text,choices:[{l:'Готовиться к Пику',hot:true,fx(){}}]})}}]});
  return {emoji:cd.e,kicker:'ГЛАВА 4 ПРОЙДЕНА',title:cd.title,text:cd.text,choices:[{l:'Войти',hot:true,fx:rev}]};
}
Object.assign(CARDS,{
w_back:()=>{const B=BACKSTORY[S.bg];return {art:portraitSVG(LOOKS[BGS[S.bg].look],'ok'),kicker:'ДЕНЬ 1 · НОВЫЙ ПРЕДСЕДАТЕЛЬ',title:B.n,text:B.t,extra:`<div class="fxline">${BGS[S.bg].d}</div>`,choices:[{l:'Принять ключи и утку',hot:true,fx(){}}]}},
w_hatch:()=>{const s=chText(Object.assign({by:CHAPTERS[0].by},CHAPTERS[0].start));const op=()=>{S.under.open=true;S.flags.chd1=true;S.ch=1;lookAround();const h=S.under.w*0+S.under.hx;if(!S.digQ.includes(h))S.digQ.push(h);refreshAll();refreshUnder();setTimeout(()=>{const u=$('underBox');if(u)u.scrollIntoView({block:'end',behavior:reduced?'auto':'smooth'})},250)};
  const nx=()=>{const c=(()=>{const D=CHAPTERS[0],d=chText(Object.assign({by:D.by},D.done)),N=CHAPTERS[1],n=chText(Object.assign({by:N.by},N.start));S.ch=2;return {emoji:d.e,kicker:'ГЛАВА 2 · «'+N.n+'»',title:n.title,text:d.text+'<br><br>'+n.text,extra:`<div class="fxline">🎯 ${N.goal}</div><div class="note">Под домом появилась земля. Отметьте клетку, назначьте копателей в «Бригаде» и жмите «День».</div>`,choices:[{l:'👥 Назначить копателя',s:'«Бригада» откроется после утренних дел',hot:true,fx(){afterCards=openCrew}},{l:'Позже',fx(){}}]}})();showCard(c)};
  return {emoji:s.e,kicker:'ГЛАВА 1 · «'+CHAPTERS[0].n+'»',title:s.title,text:s.text,choices:[
   {l:'Открыть тихо, ночью',s:'Никто не видел · +1 📐',hot:true,fx(){S.rp+=1;op();nx()}},
   {l:'Собрать весь дом',s:'+3 🤝 · +6 👁',fx(){addTrust(3,'Люк открыли вместе');addSus(6);op();nx()}},
   {l:'Попросить утку прожечь замок',s:'Котёл: давление +20 · ломик в подарок',fx(){S.boiler.pressure+=20;giveItem('crowbar');SND.quack();op();nx()}}]}},
w_raid:()=>{S.strikes=(S.strikes||0)+1;const fine=Math.round(40*Math.sqrt(S.N/10));
  if(S.strikes>=2)return {emoji:'🚧',kicker:'УПРАВА',cls:'danger',title:'Ленты и печати',text:'Второй раз они приехали без звонка и с сургучом. Подъезд опечатывают, жильцам раздают направления в общежитие при бане. Утку пытаются внести в опись, но не находят графу.',choices:[{l:'Сдать ключи',s:'Финал',hot:true,fx(){finishRun('sealed','Подозрение дошло до предела второй раз.')}}]};
  return {emoji:'🚨',kicker:'УПРАВА · ПОСЛЕДНЕЕ ПРЕДУПРЕЖДЕНИЕ',cls:'danger',title:'Дом на карандаше',text:'К подъезду приехали три машины. В бумаге написано «злостное самоотопление» и стоит подпись, похожая на сосульку. Второго раза не будет: дом опечатают.',choices:[
   {l:'Заплатить штраф',s:`−${fine} 🎫 · 👁 до 45`,dis:S.heat<fine,fx(){S.heat-=fine;S.sus=45}},
   {l:'Сдать все незаконные печи',s:'Печи увезут · 👁 до 30',fx(){let n=0;S.apts.forEach(a=>{if(a.heater&&CONTRA[a.heater.t]&&!H[a.heater.t].res&&!(a.res&&RES[a.res].ht===a.heater.t)){a.heater=null;n++}});S.sus=30;toast('Увезли печей: '+n,'bad')}},
   {l:'Выйти всем подъездом на лестницу',s:'−15 🤝 · 👁 до 50',fx(){addTrust(-15,'Стояли перед Управой');S.sus=50}}]}},
w_trader:()=>{const t=S.trader&&TRADERS.find(x=>x.id===S.trader.id);if(!t)return null;const fr=fragFrom('trader');
  return {emoji:t.e,art:portraitSVG(LOOKS.trader,'ok'),kicker:'У ПОДЪЕЗДА ТОРГОВЕЦ',title:t.n,text:pick(t.hi)+(t.quirk?`<br><br><small>${t.quirk}</small>`:''),choices:[
   {l:'Посмотреть товар',s:'Торговец стоит до вечера',hot:true,fx(){openTown('market')}},
   ...(fr?[{l:'«А это у вас что за железка?»',s:'−25 🎫 · похоже на фрагмент кода',dis:S.heat<25,fx(){S.heat-=25;giveFrag(fr.id);showCard({emoji:'🗝',cls:'okc',kicker:'ФРАГМЕНТ КОДА '+S.frags.length+'/3',title:fr.n,text:fr.t,choices:[{l:'Беру',hot:true,fx(){checkChapter();if(S.dayQ.length)nextDayCard()}}]})}}]:[]),
   {l:'Не сегодня',s:'Можно зайти позже через «Город»',fx(){}}]}},
w_quest:k=>S.quests[k]&&!S.quests[k].on&&!S.quests[k].done?questAsk(k):null,
w_bond:i=>{const b=BONDS[i];return b?declCard(b.ev,[],(b.k==='friend'?'💛 ДРУЖБА · ':'💢 ССОРА · ')+resName(b.a)+' и '+resName(b.b)):null},
w_house:id=>{const e=HOUSE_EV.find(x=>x.id===id);return e?declCard(e,[],kick('ДОМ')):null},
w_n15:id=>{const e=NEIGH15.find(x=>x.id===id);return e?declCard(Object.assign({art:portraitSVG(LOOKS.elvira,'ok')},e),[],'🏚 ДОМ №15'):null},
w_order:id=>{const o=ORDERS.find(x=>x.id===id);if(!o)return null;return {emoji:FRAC[o.who][0],kicker:'ЗАКАЗ · '+FRAC[o.who][1].toUpperCase(),title:o.n,text:o.t,extra:`<div class="fxline">Нужно: ${costTxt(o.need).replace(/−/g,'')}<br>Награда: ${fxTxt(o.fx)}<br>Срок: ${o.days} ${plurN(o.days,'день','дня','дней')}</div>`,choices:[
   {l:'Взяться',s:'Сдать можно в «Делах»',hot:true,fx(){S.orders.push({id:o.id,due:S.day+o.days})}},{l:'Отказаться',s:'Без последствий',fx(){}}]}}
});
/* ---------- радио ---------- */
function radioLine(){
  const o=[];const nx=nextVisit();
  if(nx&&visitKnown(nx)){const I=INSPECTORS[S.insp];o.push(`👁 Комиссия ${nx.day===S.day?'сегодня':nx.day===S.day+1?'завтра':'через '+(nx.day-S.day)+' дн.'}: ${I.n}`)}
  const r=RADIO.filter(x=>(!x.truth||(x.truth===S.truth&&S.docs.length>=3)));
  const l=r[Math.floor(mulberry(S.seed+S.day*31)()*r.length)];if(l)o.push('📻 '+l.t);
  return o;
}
/* ---------- финалы ---------- */
(function(){Object.keys(ENDINGS2).forEach(k=>{ENDINGS[k]=ENDINGS2[k];if(!END_ORDER.includes(k))END_ORDER.push(k)})})();
function truthEnds(){return {heart:['heart_free','heart_feed'],loop:['loop_break','loop_stay'],machine:['machine_off','machine_on']}[S.truth]}
const TEND={heart_free:{l:'Отпустить Сердце',c:{crystal:3}},heart_feed:{l:'Согреть Сердце домом',c:{coal:10,food:8}},loop_break:{l:'Разорвать Петлю',c:{crystal:3}},loop_stay:{l:'Остаться и запомнить',c:{}},machine_off:{l:'Остановить Машину',c:{parts:5,metal:5}},machine_on:{l:'Развернуть Машину к дому',c:{crystal:2,parts:4}}};
function worldFinals(){
  const o=[],ts=trustShift();
  if(S.gate)truthEnds().forEach(k=>{const T0=TEND[k];o.push({l:ENDINGS[k].e+' '+T0.l,s:(costTxt(T0.c)||'Бесплатно. Почти')+(S.trust<45-ts?' · нужно доверие 45+':''),hot:true,dis:!canAfford(T0.c)||S.trust<45-ts,fx(){payCost(T0.c);finishRun(k,null)}})});
  const rooms=S.under.cells.filter(c=>c.room).length,needR=S.F<=2?3:5;
  if(S.under.open&&rooms>=2)o.push({l:'🏘 Объявить дом коммуной',s:`Комнат под домом ${rooms}/${needR} · 🥫 ${S.inv.food}/12 · 🤝 65+`,dis:rooms<needR||S.inv.food<12||S.trust<65-ts,fx(){finishRun('commune',null)}});
  if(S.flags.tunnel)o.push({l:'🚇 Уйти ходом НИИТА',s:'−8 🥫 · никто не останется мёрзнуть',dis:S.inv.food<8,fx(){payCost({food:8});finishRun('tunnel',null)}});
  return o;
}
function fatesHtml(key){
  if(!S.crew||['sealed','tunnel','loop_stay','museum','evac','frozen','revolt'].includes(key))return '';const ks=Object.keys(S.quests).filter(k=>FATE[k]&&(S.crew[k]||k==='mitya')&&!(k==='director'&&key==='machine_on')&&(S.quests[k].done||(S.crew[k]&&(S.crew[k].love<0||S.crew[k].en<20||S.trust<35))));if(!ks.length)return '';
  return `<div class="fates"><h4>Что стало с людьми</h4>${ks.map(k=>`<div class="fate">${LOOKS[k]?portraitSVG(LOOKS[k],S.quests[k].done?'ok':'sad'):''}<p><b>${resName(k)}${S.quests[k].done?' 💛':''}</b>${FATE[k][S.quests[k].done?0:1]}</p></div>`).join('')}</div>`;
}
