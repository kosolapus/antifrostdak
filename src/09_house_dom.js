/* ================= HOUSE DOM ================= */
let cellEls={},flabelEls={};let spineSegs=[];
function buildHouse(){
  cellEls={};flabelEls={};
  $('duckBox').innerHTML=duckSVG()+'<div id="duckSay">КРЯ!</div>';
  $('boilerBox').innerHTML=boilerSVG()+'<div id="pressLabel">20 / 100</div>';
  const house=$('house');house.dataset.form=S.form;house.style.setProperty('--cols',S.C);
  house.classList.toggle('compact',!!META.far);
  if(typeof applyZoom==='function')applyZoom();
  $('roofLabel').textContent=FM_().n.toUpperCase()+' · №13';
  const box=$('floorsBox');box.innerHTML='';spineSegs=[];
  const spine=$('spine');spine.innerHTML='';
  for(let f=1;f<=S.F;f++){const seg=document.createElement('div');seg.className='seg';spine.appendChild(seg);spineSegs.push(seg)}
  for(let f=S.F;f>=1;f--){
    const row=document.createElement('div');row.className='frow';row.dataset.f=f;
    const lab=document.createElement('button');lab.className='flabel';lab.dataset.f=f;
    lab.innerHTML=`<span class="fn">${f} этаж</span><span class="ftst"></span><span class="rbars">🚰<span class="rb pipe"><i></i></span>⚡<span class="rb wire"><i></i></span>💨<span class="rb flue"><i></i></span></span><span class="accbadge" style="display:none">❗</span>`;
    lab.onclick=()=>{SND.click();openFloor(f)};
    row.appendChild(lab);flabelEls[f]=lab;
    for(let c=0;c<S.C;c++){
      const a=aptById(f+'-'+c);
      const cell=document.createElement('button');const deco=roomArt(a);cell.className='cell '+deco.cls;cell.dataset.id=a.id;
      cell.innerHTML=`<span class="rm rm-wp"></span>${deco.svg}<span class="rm rm-light"></span><span class="rm rm-riser"></span><span class="rm rm-flue"></span><span class="rm rm-glow"></span><span class="rm rm-ice"></span><span class="rm rm-lamp"></span><span class="rm rm-acc"></span><span class="rm rm-boards"></span><span class="occ"></span><span class="hico"></span><span class="mood"></span><span class="trend"></span><span class="badges"></span><span class="wbar"><i></i><span class="th"></span><span class="ghost"></span></span>`;
      cell._q={occ:cell.querySelector('.occ'),hico:cell.querySelector('.hico'),badges:cell.querySelector('.badges'),bar:cell.querySelector('.wbar i'),mood:cell.querySelector('.mood'),trend:cell.querySelector('.trend'),ghost:cell.querySelector('.ghost'),th:cell.querySelector('.th')};
      cell.onclick=()=>{if(moveState.active)return;const fl=S.floors[a.f];if(!fl.unlocked){toast('Этаж законсервирован. Откроется в день '+fl.uday,'warn');return}SND.click();openApt(a.id)};
      row.appendChild(cell);cellEls[a.id]=cell;
    }
    box.appendChild(row);
  }
  const b=$('basementRow');b.innerHTML='';
  const mk=(cls,html,fn)=>{const el=document.createElement('button');el.className='bcell '+cls;el.innerHTML=html;el.onclick=fn;b.appendChild(el);return el};
  window.bBoiler=mk('boiler','<span class="bdeco">'+BDECO.boiler+'</span><span class="be">♨️</span>'+(S.form==='barrack'?'ПЕЧЬ':'КОТЁЛ'),()=>{SND.click();const x=S.accidents.find(a=>a.f===0);x?openAccident(x.id):openUpgrades('boiler')});
  window.bMitya=mk('','<span class="bdeco">'+BDECO.mitya+'</span><span class="be">🍄</span>ДЕД МИТЯ',()=>{SND.click();openMitya()});
  window.bContour=mk('contour locked','<span class="bdeco">'+BDECO.contour+'</span><span class="be">🌀</span>ЛЮК',()=>{SND.click();openDeals('now')});
  window.bJunk=mk('','<span class="bdeco">'+BDECO.junk+'</span><span class="be">📦</span>ХЛАМ',()=>{SND.click();openJunk()});
  $('antenna').style.display=S.roof?'inline':'none';
  buildPairs();
  buildUnder();refreshCells();refreshSpine();refreshSky();
}
const WSTOPS=[[0,[26,52,92]],[30,[56,88,132]],[45,[226,214,190]],[70,[255,180,90]],[88,[255,120,58]],[100,[255,74,44]]];
function wcol(w){
  w=clamp(w,0,100);
  for(let i=0;i<WSTOPS.length-1;i++){
    const a=WSTOPS[i],b=WSTOPS[i+1];
    if(w<=b[0]){const t=(w-a[0])/(b[0]-a[0]);return a[1].map((v,k)=>Math.round(v+(b[1][k]-v)*t))}
  }
  return WSTOPS[WSTOPS.length-1][1];
}
const CLS_OFF=['lit','dark','cold','hot','winopen','hon','flueh','acc-fire','acc-leak','acc-wire','targeted'];
function refreshCells(){
  if(!S)return;
  const accByApt={};S.accidents.forEach(a=>{if(a.apt)accByApt[a.apt]=a});
  const eok=electricOk();
  for(const a of S.apts){
    const el=cellEls[a.id];if(!el)continue;
    const fl=S.floors[a.f],q=el._q;
    el.classList.toggle('locked',!fl.unlocked);
    el.parentElement.classList.toggle('lockedrow',!fl.unlocked);
    if(!fl.unlocked){CLS_OFF.forEach(k=>el.classList.remove(k));if(q._ok!=='L'){q._ok='L';q.occ.innerHTML='<span class="lk">🔒</span>'}q.hico.textContent='';q.badges.innerHTML='';q.bar.style.width='0%';q.trend.textContent='';q.ghost.style.display='none';el.style.background='';el.style.boxShadow='';continue}
    {const [l0,h0]=prefOf(a);const md=a.warmth>h0?'hot':a.warmth<l0-15?'cold':'ok';const c=a.res&&S.crew&&S.crew[a.res];const ok=[md,S.phase==='wave',a.res||a.fill&&a.fill[1]||a.kind,c&&c.sick>0,c&&c.job==='out'&&S.dayDone&&S.dayQ.length>0].join();if(q._ok!==ok){q._ok=ok;q.occ.innerHTML=occHTML(a,md)}
     const jb=c&&S.phase==='planning'?(c.sick>0?'🤒':c.job?JOBS[c.job].e:'💬'):'';if(q._jb!==jb){q._jb=jb;let j=el.querySelector('.jb');if(jb){if(!j){j=document.createElement('span');j.className='jb';el.appendChild(j)}j.textContent=jb}else if(j)j.remove()}}
    const h=a.heater;
    if(h){q.hico.textContent=H[h.t].e;q.hico.className='hico'+(H[h.t].flue&&h.on?' fire':'');el.classList.toggle('off',!heaterActive(a)&&S.phase==='wave'||!h.on)}
    else{q.hico.textContent='';q.hico.className='hico';el.classList.remove('off')}
    const [lo,hi]=prefOf(a),occ=isOcc(a);
    el.classList.toggle('lit',a.kind!=='empty'&&eok);el.classList.toggle('dark',!eok);
    el.classList.toggle('cold',a.warmth<Math.min(30,lo));
    el.classList.toggle('hot',occ&&a.warmth>hi);
    el.classList.toggle('winopen',!!a.win);
    el.classList.toggle('hon',!!(h&&heaterActive(a)));el.classList.toggle('flueh',!!(h&&H[h.t].flue));
    {const ak=accByApt[a.id]?accByApt[a.id].kind:'';el.classList.toggle('acc-fire',ak==='fire');el.classList.toggle('acc-leak',ak==='leak');el.classList.toggle('acc-wire',ak==='wire')}
    const c=wcol(a.warmth).map(v=>Math.round(v*.86)),c2=c.map(v=>Math.max(0,v-26));
    el.style.background=`linear-gradient(160deg,rgb(${c.join(',')}),rgb(${c2.join(',')}))`;
    const glow=a.warmth>55?(a.warmth-55)/45:0;
    el.style.boxShadow=a.warmth>88?`0 0 16px rgba(255,80,45,.75),inset 0 0 10px rgba(255,200,150,.5)`:glow>0?`0 0 ${fmt(12*glow)}px rgba(255,150,60,${(0.45*glow).toFixed(2)}),inset 0 0 8px rgba(255,220,160,${(0.4*glow).toFixed(2)})`:'inset 0 0 10px rgba(110,180,255,.25)';
    q.bar.style.width=fmt(a.warmth)+'%';q.bar.style.background=`rgb(${c.join(',')})`;
    q.th.style.left=lo+'%';
    if(S.phase==='planning'){q.ghost.style.display='block';q.ghost.style.left=clamp(a._pred,0,100)+'%'}else q.ghost.style.display='none';
    const rate=a._rate||0;
    q.trend.textContent=rate>0.3?'▲':rate<-0.3?'▼':'▬';
    q.trend.style.color=rate>0.3?'#7dff9f':rate<-0.3?'#9fd0ff':'#c8d4e8';
    let bd='';
    if(accByApt[a.id])bd+='<span class="b">❗</span>';
    if(a.win)bd+='<span>💨</span>';
    if(a.set)bd+=`<span class="tsb">${a.set}°</span>`;
    if(S.phase==='wave'&&S.waveTargets.includes(a.id)&&S.waveType==='window')bd+='<span>❄️</span>';
    if(S.phase==='wave'&&S.waveType==='plug'&&a.f===S.wavePlugFloor&&fl.frozen)bd+='<span>🧊</span>';
    if(h&&hLoad(a)&&!eok)bd+='<span>⚡</span>';
    if(h&&H[h.t].delay&&h.readyDay>S.day)bd+='<span>⏳</span>';
    if(q._bd!==bd){q.badges.innerHTML=bd;q._bd=bd}
    el.classList.toggle('targeted',!!(S.phase==='wave'&&S.wave&&(S.waveType==='window'&&S.waveTargets.includes(a.id)||S.waveType==='draft'&&a.f===S.wave.band||S.waveType==='facade'&&((S.waveSide===0&&a.c<S.C/2)||(S.waveSide===1&&a.c>=S.C/2)))));
    q.mood.textContent=!occ?'':a.warmth>hi?'🥵':a.warmth>=lo?'😊':a.warmth>=lo-15?'😐':'🥶';
  }
  for(let f=1;f<=S.F;f++){
    const lab=flabelEls[f],fl=S.floors[f];if(!lab)continue;
    const rp=lab.querySelector('.rb.pipe'),rw=lab.querySelector('.rb.wire'),rf=lab.querySelector('.rb.flue');
    rp.querySelector('i').style.width=fmt(fl.pipe)+'%';rw.querySelector('i').style.width=fmt(fl.wire)+'%';rf.querySelector('i').style.width=fmt(fl.flue)+'%';
    rp.classList.toggle('warn',fl.pipe>=70);rw.classList.toggle('warn',fl.wire>=80);rf.classList.toggle('warn',fl.flue>=70);
    const acc=S.accidents.find(a=>a.f===f&&!a.apt);
    lab.querySelector('.accbadge').style.display=acc?'block':'none';
    const ft=fl.set||(S.wave&&S.wave.autoFail===f?'!!':'');lab.querySelector('.ftst').textContent=ft?(ft==='!!'?'🤖!':ft+'°'):'';
    lab.style.opacity=fl.unlocked?1:.45;
    lab.parentElement.style.setProperty('--pc',fl.frozen?'#bfe3ff':fl.pipe>=70?'#ff6a3c':fl.pipe>=45?'#ffb020':'#5aa9e6');
  }
  {const n=countFireHeaters(),rr=$('roofRow'),v=String(n>=4?3:n>=2?2:n>=1?1:0);if(rr.dataset.smoke!==v)rr.dataset.smoke=v;
   const H0=$('house'),F0=$('floorsBox'),bh=H0.offsetHeight-F0.offsetTop-F0.offsetHeight;if(bh>0&&bh!==window._bsm){window._bsm=bh;$('house').style.setProperty('--bsm',bh+'px')}}
  const bAcc=S.accidents.find(a=>a.f===0);
  let bb=bBoiler.querySelector('.accbadge');
  if(bAcc&&!bb){bb=document.createElement('span');bb.className='accbadge';bb.textContent='❗';bBoiler.appendChild(bb)}
  if(!bAcc&&bb)bb.remove();
  const cOpen=S.under.open;
  window.bContour.classList.toggle('locked',!cOpen);
  window.bContour.classList.toggle('open',cOpen);
  window.bJunk.style.opacity=S.junk?1:.4;
  window.bBoiler.classList.toggle('flooded',!!S.flags.flood);
  refreshSpine();refreshFront();refreshUnder();refreshSky();
}
function showEl(e,bottom){const w=$('housewrap');if(!e||!w)return;const r=e.getBoundingClientRect(),q=w.getBoundingClientRect();if(bottom||r.top<q.top+8||r.bottom>q.bottom-60)w.scrollTo({top:w.scrollTop+(bottom?r.bottom-q.bottom+54:r.top-q.top-q.height*.4),behavior:reduced||bottom?'auto':'smooth'})}
function refreshSpine(){for(let f=1;f<=S.F;f++){const seg=spineSegs[f-1],fl=S.floors[f];if(seg)seg.className='seg'+(!fl.unlocked?' off':fl.frozen?' frozen':fl.pipe>=85?' hot':'')}}
function refreshFront(){
  const band=$('frontband'),fac=$('facadeFx'),fog=$('fogFx');
  band.style.display='none';fac.style.display='none';fog.style.display='none';fac.className='';
  if(S.phase!=='wave'||!S.wave)return;
  const t=S.wave.type;
  if(t==='draft'){const row=document.querySelector('.frow[data-f="'+S.wave.band+'"]');if(row){band.style.display='block';band.style.top=(row.offsetTop-4)+'px'}}
  if(t==='facade'){fac.style.display='block';fac.classList.add(S.waveSide===0?'left':'right')}
  if(t==='quiet')fog.style.display='block';
}
