/* ================= PAUSE / HELP ================= */
function openPause(){
  if(cardOpen)return;
  manualPause=true;
  showCard({emoji:'⏸',title:'Пауза',text:`${FM_().e} ${FM_().n} · ${S.daily?'Дом дня':'Зима №'+S.seed%100000} · ${DIFF[S.diff].label} · день ${S.day}/${S.N}${S.chal.length?'<br>'+S.chal.map(c=>CHAL[c].e+' '+CHAL[c].n).join(' · '):''}`,choices:[
    {l:'▶ Продолжить',hot:true,fx(){manualPause=false}},
    {l:(AU.muted?'🔇 Звук выключен':'🔊 Звук включён'),s:'Тап — переключить',fx(){setMute(!AU.muted);manualPause=false}},
    {l:'⏩ Скорость ×'+(META.speed===1?2:1),s:'Сейчас ×'+META.speed,fx(){META.speed=META.speed===1?2:1;saveMeta();$('btnSpeed').textContent='×'+META.speed;manualPause=false}},
    {l:'📊 Аналитика',fx(){manualPause=false;openAnalytics('heat')}},
    {l:'❓ Как играть',fx(){manualPause=false;openHelp()}},
    {l:'🔁 Начать зиму заново',s:'Текущий прогресс сгорит. Как диван.',fx(){manualPause=false;confirmRestart()}},
    {l:'🚪 Выйти в меню',s:S.phase==='wave'||S.phase==='visit'?'Продолжите с сегодняшнего вечера':'Прогресс сохранится',fx(){manualPause=false;if(S.phase==='wave'||S.phase==='visit'){VIS=null;document.body.classList.remove('visiting');const i=$('inspector');if(i)i.remove()}else saveRun();toTitle()}}]});
}
function confirmRestart(){
  showCard({emoji:'🔥',title:'Начать заново?',text:'Дом №13 замёрзнет в этой временной линии. Коллекция финалов сохранится.',choices:[
    {l:'Тот же дом, заново',s:'Тот же сид, те же соседи',hot:true,fx(){wipeSave();newRun({bg:S.bg,seed:S.seed,form:S.form,diff:S.diff,chal:S.chal,daily:S.daily})}},
    {l:'Выбрать другую зиму',fx(){const f=S.form;S.done=true;wipeSave();openSetup(f)}},
    {l:'Нет, продолжаем',fx(){}}]});
}
function openHelp(){
  showCard({emoji:'🦆',title:'Как играть',extra:`
  <div class="note"><b>День.</b> Откройте 👥 «Бригаду» и раздайте работу: вылазки, раскопки, мастерская, наука. Кнопка «✨ Расставить самому» справится за вас. Потом жмите ▶ ДЕНЬ.</div>
  <div class="note"><b>Вечер.</b> Скрафченное ставится тапом по квартире. Здесь же термостаты, ширмы и ковёр на люк. Если у подъезда комиссия — сначала она.</div>
  <div class="note"><b>Ночь.</b> Мороз идёт в реальном времени. «Поддуть» греет весь дом, но поднимает давление котла. Аварии чинятся тапом по значку ❗.</div>
  <div class="note"><b>Подполье.</b> Со второго дня под домом можно копать. Отметьте клетку с пунктиром, назначьте копателей. В пустых клетках строятся комнаты. В «тёплых местах» комнаты работают в полтора раза лучше.</div>
  <div class="note"><b>Комиссия.</b> Ищет печи без разрешения и люк. Прячьте, выключайте, отвлекайте уткой. Подозрение 👁 100 — последнее предупреждение.</div>
  <div class="note"><b>Люди.</b> У каждого навыки 🔧🥾🧠🗣, случайная черта, силы и личная история из трёх просьб. Кто дождался помощи — становится за дом горой 💛.</div>
  <div class="note"><b>Тепло.</b> У жильцов есть зона комфорта: ниже мёрзнут, выше распахивают окна. Тепло течёт сквозь стены и вверх. ❄45° · 🌿58° · 🏠70° — термостат на квартиру, этаж или дом. 🪟 «Проветрить» снимает 22° сразу.</div>
  <div class="note warn">Тайна дома в 📖 «Делах»: пять глав, три ключа и одна из трёх правд. Документы остаются в архиве навсегда. Финалов ${END_ORDER.length}.</div>`,
  choices:[{l:'Понятно, к делу',hot:true,fx(){}}]});
}
