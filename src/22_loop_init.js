/* ================= LOOP / INIT ================= */
let last=0,T=0,uiAcc=0,titleBreathT=0;
function loop(ts){
  requestAnimationFrame(loop);
  const dt=Math.min(0.05,(ts-last)/1000||0.016);last=ts;T+=dt;
  if(screen==='game'&&S&&S.phase==='wave'&&!manualPause&&!modalOpen()&&!document.hidden)simTick(dt*META.speed);
  if(screen==='game'&&S&&S.phase==='visit'&&!document.hidden)visitTick(dt*META.speed);
  ambientFX(dt);drawBG(dt);drawFX(dt);musicTick(T);
  uiAcc+=dt;
  if(uiAcc>0.12){uiAcc=0;if(screen==='game')refreshHUD()}
  if(screen==='title'){
    titleBreathT+=dt;
    if(titleBreathT>6){
      titleBreathT=0;
      const td=$('titleDuck');td.classList.add('breathing');setTimeout(()=>td.classList.remove('breathing'),900);
      if(AU.ctx&&!AU.muted){SND.quack();noiseBurst(0.4,900,0.1,'bandpass')}
      const tip=td.querySelector('.beak-tip');
      if(tip&&!reduced){const a=rectOf(tip);for(let i=0;i<14;i++)parts.push({kind:'flame',x:a.x,y:a.y,vx:120+R()*160,vy:(R()-0.5)*90-20,life:0.4+R()*0.25,age:0,r:3+R()*4})}
    }
  }
}
function init(){
  injectWorldCSS();
  $('navbar').querySelectorAll('button').forEach(b=>b.onclick=()=>{SND.click();({crew:openCrew,shop:()=>openShop('craft'),town:()=>openTown('map'),deals:()=>openDeals('now'),home:()=>openUpgrades('boiler')})[b.dataset.n]()});
  $('chSus').onclick=()=>{SND.click();openSus()};
  resize();addEventListener('resize',resize);
  setMute(META.muted);renderTitle();
  $('btnNew').onclick=()=>{auInit();SND.click();openSetup()};
  $('btnDaily').onclick=()=>{auInit();SND.click();const c=dailyCfg();guardNew(()=>{if(META.daily[c.daily])toast('Дом дня уже пройден. Можно ещё раз — результат не перезапишется','warn');newRun(c)})};
  $('btnSetupBack').onclick=()=>{SND.click();toTitle()};
  $('btnHelpS').onclick=()=>{SND.click();openHelp()};
  $('btnReroll').onclick=()=>{SND.click();SU.seed=(Date.now()^(R()*1e9))>>>0;renderPreview()};
  $('btnStart').onclick=startSetupRun;
  $('btnContinue').onclick=()=>{auInit();SND.click();continueRun()};
  $('btnHelpT').onclick=()=>{auInit();SND.click();openHelp()};
  $('btnMuteT').onclick=()=>{auInit();setMute(!AU.muted)};
  $('btnPause').onclick=()=>{SND.click();openPause()};
  $('btnSpeed').onclick=()=>{META.speed=META.speed===1?2:1;saveMeta();$('btnSpeed').textContent='×'+META.speed;SND.click()};
  $('btnAgain').onclick=()=>{SND.click();openSetup(S&&S.form)};
  $('btnMenu').onclick=()=>{SND.click();toTitle()};
  $('sheetScrim').onclick=closeSheet;
  $('chHeat').onclick=()=>toast('🎫 Талоны: взносы жильцов каждый вечер, торговля, заказы и излишек тепла');
  $('chCoal').onclick=()=>toast('⚫ Уголь: котёл берёт 1 за ночь, на полном ходу '+(S?fullCoal():3)+', каждая печь — 1. Копают, возят со станции, покупают');
  $('weatherChip').onclick=()=>{if(!S)return;SND.click();radioAll()};
  $('chTrust').onclick=()=>{SND.click();openTrustLog()};
  $('chLoad').onclick=()=>{SND.click();openUpgrades('house')};
  $('titleDuck').addEventListener('pointerdown',()=>{auInit();SND.quack();const td=$('titleDuck');td.classList.add('breathing');setTimeout(()=>td.classList.remove('breathing'),800)});
  $('duckBox').addEventListener('pointerdown',e=>{
    if(e.target.closest('#btnBreath'))return;
    SND.quack();const say=$('duckSay');say.textContent=pick(['КРЯ!','кря.','КРЯ-КРЯ','…кря?']);say.classList.remove('pop');void say.offsetWidth;say.classList.add('pop');
    if(R()<0.3)toast('Утка крякает. По-деловому.');
  });
  document.querySelectorAll('#diffSeg button').forEach(b=>b.onclick=()=>{SU.diff=b.dataset.d;SND.click();renderSetup()});
  $('layerBtn').onclick=()=>{SND.click();const L=[['heat','🔥','Тепло в квартирах'],['pipes','🚰','Трубы: синие целы, красные вот-вот лопнут'],['people','👥','Люди и настроение']];const h=$('house'),n=L[(L.findIndex(x=>x[0]===h.dataset.layer)+1)%3];h.dataset.layer=n[0];$('layerBtn').textContent=n[1];toast(n[1]+' '+n[2]);refreshCells()};
  initMoveEvents();initZoom();
  document.addEventListener('pointerdown',()=>auInit(),{once:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(AU.ctx)AU.ctx.suspend();if(S&&screen==='game'&&S.phase==='wave'&&!cardOpen)manualPause=true}
    else{if(AU.ctx)AU.ctx.resume();if(manualPause&&screen==='game'&&!cardOpen)openPause()}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){if($('sheet').classList.contains('show'))closeSheet();else if(screen==='game'&&!cardOpen)openPause()}
    if(screen!=='game'||!S)return;
    if(e.code==='Space'){e.preventDefault();if(S.phase==='planning'&&!modalOpen())mainStep();else if(S.phase==='visit')visitDistract();else if(S.phase==='wave')duckBreath()}
    if(e.key==='m'||e.key==='M'||e.key==='ь')setMute(!AU.muted);
    if(e.key==='2'){META.speed=META.speed===1?2:1;saveMeta();$('btnSpeed').textContent='×'+META.speed}
  });
  requestAnimationFrame(loop);
}
init();
