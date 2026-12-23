
/* ================= ПОДПОЛЬЕ И ЛЮДИ: DOM ================= */
let ucEls=[];
function buildUnder(){
  let box=$('underBox');if(!box){box=document.createElement('div');box.id='underBox';$('basementRow').after(box)}
  box.style.setProperty('--uw',S.under.w);box.innerHTML='';ucEls=[];
  S.under.cells.forEach((c,i)=>{
    const b=document.createElement('button');b.className='ucell';b.dataset.i=i;b.style.setProperty('--pd','-'+(i*.37%2).toFixed(2)+'s');
    b.innerHTML='<span class="uart"></span><span class="uppl"></span><span class="ubar"><i></i></span><span class="utag"></span>';
    b._a=b.querySelector('.uart');b._p=b.querySelector('.uppl');b._b=b.querySelector('.ubar');b._t=b.querySelector('.utag');
    b.onclick=()=>{if(moveState.active)return;SND.click();openUcell(i)};
    box.appendChild(b);ucEls.push(b);
  });
  refreshUnder(true);
}
function workersIn(c){
  if(S.phase!=='planning'&&S.phase!=='wave')return [];
  const i=uid(c);if(c.room){const j=ROOMS[c.room].job;if(j){const l=crewKeys().filter(k=>S.crew[k].job===j&&S.crew[k].sick<=0);const rs=S.under.cells.filter(x=>x.room&&ROOMS[x.room].job===j);const my=rs.indexOf(c);return l.filter((k,n)=>n%rs.length===my).slice(0,2).map(k=>[k,'work'])}
    if(c.room==='bunk')return crewKeys().filter(k=>S.crew[k].job==='rest').slice(0,1).map(k=>[k,'sleep']);
    if(c.room==='medbay')return crewKeys().filter(k=>S.crew[k].sick>0).slice(0,1).map(k=>[k,'sleep'])}
  return [];
}
/* копатели стоят в уже выкопанной клетке рядом с целью */
function diggersAt(c){
  const q=S.digQ[0];if(q===undefined)return [];const t=S.under.cells[q];if(!t)return [];
  const st=uneigh(t).filter(isDug).sort((a,b)=>(a.room?1:0)-(b.room?1:0))[0]||null;
  if(st!==c)return [];return crewKeys().filter(k=>S.crew[k].job==='dig'&&S.crew[k].sick<=0).slice(0,2).map(k=>[k,'dig']);
}
function unb(c){const g=(x,y)=>{const q=S.under.cells.find(k=>k.x===x&&k.y===y);return !!(q&&(isDug(c)||c.t==='gate'?isDug(q):isDug(q)?false:q.t===c.t))};return {u:c.y===0?c.x===S.under.hx&&isDug(c):g(c.x,c.y-1),d:g(c.x,c.y+1),l:g(c.x-1,c.y),r:g(c.x+1,c.y)}}
const ukey=c=>{const n=unb(c);return [n.u,n.d,n.l,n.r].map(Number).join('')};
function refreshUnder(force){
  const box=$('underBox');if(!box||!S.under)return;
  box.classList.toggle('closed',!S.under.open);
  box.classList.toggle('night',S.phase==='wave');
  S.under.cells.forEach((c,i)=>{
    const b=ucEls[i];if(!b)return;const kn=knowCell(c),dug=isDug(c),lit=dug&&electricOk();
    const key=[c.t,c.room,c.lvl,kn,lit,c.t==='gate'&&S.gate,c.hot,c.ready>S.day,ukey(c),c.t==='gate'?S.frags.length:0].join();
    if(force||b._k!==key){b._k=key;b._a.innerHTML=underCellSVG({t:c.room&&c.ready>S.day?'open':c.t,room:c.room&&c.ready<=S.day?c.room:null,lvl:c.lvl,x:c.x,y:c.y},{seed:S.seed%9973,known:kn,lit,open:S.gate,keys:S.frags.length,nb:unb(c)})}
    const q=S.digQ.indexOf(i),can=canDig(c);
    b.className='ucell t-'+(kn?c.t:'unk')+(dug?' dug':'')+(can?' can':'')+(q>=0?' queued':'')+(c.hot&&dug?' hotc':'')+(c.weak?' weak':'')+(c.t==='gate'&&gateReach()?' reach':'');
    const ppl=c.room?workersIn(c):dug?diggersAt(c):[];const pk=ppl.map(p=>p.join()).join(';');
    if(b._pk!==pk){b._pk=pk;b._p.innerHTML=ppl.map(([k,p])=>LOOKS[k]?personSVG(LOOKS[k],{pose:p,mood:'ok'}):'').join('')}
    const pr=c.p&&!dug?Math.round(100*c.p/CELLH[c.t]):0;b._b.style.display=pr||q>=0?'block':'none';b._b.firstChild.style.width=pr+'%';
    const tg=q>=0?'⛏'+(S.digQ.length>1?q+1:''):c.room?(c.ready>S.day?'🏗':ROOMS[c.room].e+(c.lvl>1?'·'+c.lvl:'')):c.t==='gate'&&gateReach()?(S.gate?'':'🗝 '+S.frags.length+'/3'):c.weak?'⚠️':can&&!dug?'＋':'';
    if(b._tx!==tg){b._tx=tg;b._t.textContent=tg}
  });
}
/* жильцы в квартирах */
function occHTML(a,mood){
  if(a.kind!=='flat')return a.kind==='store'?'':'';
  let look=null,pose='idle';
  if(a.res){look=LOOKS[a.res];const c=S.crew[a.res];if(c){if(c.sick>0)pose='sleep';else if(S.phase==='planning'&&c.job&&c.job!=='rest'&&!S.dayDone)pose='idle';if(c.job==='out'&&S.dayDone&&S.phase==='planning'&&S.dayQ.length)return ''}}
  else if(a.fill)look=fillLook(a.fill);
  if(!look)return '';
  if(pose==='idle')pose=mood==='cold'?'cold':mood==='hot'?'hot':S.phase==='wave'&&!a.res&&hstr(a.id)%3===0?'sleep':hstr(a.id)%4===0?'sit':'idle';
  return personSVG(look,{pose,mood});
}
/* силуэт города за домом */
function refreshSky(){
  let s=$('skyline');if(!s){s=document.createElement('div');s.id='skyline';$('housebox').prepend(s)}
  const ph=S.phase==='wave'||S.phase==='debrief'?'night':S.dayDone?'eve':'day';const key=[S.form,S.act,ph,S.weather].join();
  if(s._k!==key){s._k=key;s.innerHTML=skyScene({form:S.form,act:S.act,phase:ph,weather:S.weather,truth:S.gate?S.truth:null,seed:S.seed%997});document.body.dataset.ph=ph}
}
/* бригада уходит по снегу */
function spawnWalkers(ks,dir){
  if(reduced||!ks.length)return;const h=$('house'),b=$('basementRow');if(!h||!b)return;
  ks.slice(0,5).forEach((k,i)=>{const e=document.createElement('div');e.className='walker';e.innerHTML=personSVG(LOOKS[k],{pose:'walk',mood:'ok'});e.style.top=(b.offsetTop-40)+'px';e.style.animationDelay=(i*.16)+'s';h.appendChild(e);setTimeout(()=>e.remove(),2600)});
}
const WORLD_CSS=`
#skyline{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
#skyline .sky{position:absolute;left:0;right:0;top:0;width:100%;height:100%}
#housebox>#housewrap{z-index:1;position:relative}
body[data-ph="night"] #housewrap::before{content:none}
#house{background-clip:padding-box}
.cell .occ .psn{position:absolute;left:50%;bottom:6px;height:78%;width:auto;margin-left:-20%;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.5))}
#house .cell .occ{position:absolute;inset:0;transform:none;display:block;pointer-events:none;font-size:0;opacity:1;filter:none}
#house .cell.locked .occ{opacity:.6}
#house .cell .occ .lk{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:16px}
#house.compact .cell .occ .psn{height:88%;bottom:3px}
#house[data-layer="people"] .cell .occ .psn{height:92%}
.cell .jb{position:absolute;left:3px;bottom:8px;font-size:14px;line-height:1;background:#0d1524d0;border-radius:5px;padding:2px 3px;z-index:3}
.cell .badges{z-index:4}
#underBox{display:grid;grid-template-columns:repeat(var(--uw,4),1fr);gap:0;position:relative;margin:0 9px;border-left:5px solid #2a1f18;border-right:5px solid #2a1f18;border-bottom:7px solid #1a120d;border-radius:0 0 12px 12px;overflow:hidden;background:#2a1d14}
#underBox.closed{display:none}
.ucell{position:relative;aspect-ratio:120/80;overflow:hidden;display:block;min-width:0}
.ucell .uart,.ucell .uart svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.ucell .uppl{position:absolute;left:16%;bottom:7%;height:60%;display:flex;gap:2px;pointer-events:none}
.ucell .uppl .psn{height:100%;width:auto}
.ucell .utag{position:absolute;right:3px;top:3px;font-size:14px;font-weight:800;line-height:1;background:#0d1524c8;color:var(--cream);border-radius:6px;padding:3px 4px}
.ucell .utag:empty{display:none}
.ucell .ubar{position:absolute;left:8%;right:8%;bottom:4px;height:5px;background:#000a;border-radius:3px;overflow:hidden;display:none}
.ucell .ubar i{display:block;height:100%;background:linear-gradient(90deg,#ffb020,#ffe08a)}
.ucell.can:not(.dug)::after{content:'';position:absolute;inset:2px;border:1.5px dashed rgba(255,210,120,.42);border-radius:7px;pointer-events:none}
.ucell.can:not(.dug) .utag{background:#5a3a10d0;color:#ffe08a}
.ucell.queued::after{border-color:var(--amber)!important;border-style:solid!important;box-shadow:inset 0 0 14px rgba(255,176,32,.35)}
.ucell.reach::after{content:'';position:absolute;inset:2px;border:2px solid #7ff0e0;border-radius:7px;animation:pulse 1.6s infinite;pointer-events:none}
.ucell.hotc{box-shadow:inset 0 0 26px rgba(255,140,60,.55)}
.ucell.weak{filter:saturate(.7) brightness(.9)}
#underBox.night .ucell.dug .uart{filter:brightness(.82)}
.walker{position:absolute;left:60%;width:27px;height:40px;z-index:9;animation:goaway 2.3s linear forwards;pointer-events:none}
.walker .psn{width:100%;height:100%}
@keyframes goaway{to{left:112%}}
#inspector{position:absolute;width:30px;height:45px;z-index:12;transition:left 1.4s linear,top 1.4s linear;pointer-events:none;filter:drop-shadow(0 0 5px rgba(255,255,255,.65))}
#inspector .psn{width:100%;height:100%}#inspector.flip .psn{transform:scaleX(-1)}
#inspector b{position:absolute;left:70%;top:-16px;background:#fff;color:#111;border-radius:9px;padding:1px 6px;font-size:16px;display:none}
.foundout{outline:3px solid var(--bad)!important;outline-offset:-3px;animation:pulse .5s 3}
.vbar{position:relative;height:30px;border-radius:10px;background:#0a1426;border:1px solid var(--line);overflow:hidden;font-size:14px;display:flex;align-items:center;padding:0 10px}
.vbar i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#5a2a2a,#c8553a);opacity:.8}.vbar{font-size:14px;padding:0 7px}.vbar span{position:relative;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#basementRow{box-shadow:-60px 0 0 #2f2219,60px 0 0 #2f2219,0 40px 0 #2f2219,-60px 40px 0 #2f2219,60px 40px 0 #2f2219}
#basementRow::after{display:none}
#house.zx #basementRow::before{left:-16px;right:-8px}
#underBox{box-shadow:0 0 0 70px #241912;clip-path:inset(0 -70px -70px -70px)}
/* HUD */
#chSus{color:#c9b8ff}#chSus.warn{color:var(--amber)}#chSus.crit{color:var(--bad);border-color:#8a2a2a;animation:pulse .8s infinite}
#navbar{display:flex;background:#0d1830;border-top:1px solid #22355a;padding:4px 6px 0;gap:4px}
#navbar button{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:14px;font-weight:700;color:var(--dim);padding:5px 0 4px;border-radius:10px;position:relative;min-height:44px;justify-content:center}
#navbar button i{font-style:normal;font-size:22px;line-height:1.1}
#navbar button:active{background:var(--panel2)}
#navbar button .nb{position:absolute;top:1px;right:18%;min-width:15px;height:15px;border-radius:8px;background:var(--ember);color:#fff;font-size:12px;line-height:15px;padding:0 3px}
#navbar button .nb:empty{display:none}
#navbar button.att{color:var(--amber)}
body[data-gp="plan"] #pulse{display:none}
body[data-gp="wave"] #navbar{display:none}
/* карточки и листы */
.c-art{width:92px;height:92px;margin:0 auto 6px}.c-art .ptr{width:100%;height:100%;display:block}
.su-bgs::-webkit-scrollbar{display:none}
.fxline{margin:10px 0 10px;padding:9px 11px;border-radius:11px;background:#0d1830;border:1px solid var(--line);font-size:15px;line-height:1.5;color:var(--cream);text-align:center}
#cardBox.okc{border-color:#3f8a5a}
.dlog{display:flex;flex-direction:column;gap:6px;text-align:left;font-size:15px;line-height:1.4;margin-top:8px}
.dlog div{display:flex;gap:8px;background:#0d1830;border-radius:9px;padding:7px 9px}.dlog i{font-style:normal;flex:0 0 18px;text-align:center}
.crew{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:9px;margin-top:8px}
.crew.sick{opacity:.65}
.crew .ch{display:flex;gap:9px;align-items:center}
.crew .ch .ptr{width:50px;height:50px;flex:0 0 auto}
.crew .ch>div{flex:1;min-width:0}
.crew b{font-size:17px}.crew .tr{font-size:14px;color:var(--dim);line-height:1.35}
.crew .st{display:flex;gap:9px;font-size:14px;margin-top:3px;color:var(--cream)}.crew .st em{font-style:normal;opacity:.35}.crew .st .hi{color:var(--amber);font-weight:800;opacity:1}
.enbar{height:6px;border-radius:4px;background:#0a1426;overflow:hidden;margin-top:5px}.enbar i{display:block;height:100%;border-radius:4px}
.jobs{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:5px;margin-top:8px}
.jobs button{font-size:14px;font-weight:700;padding:7px 2px;border-radius:9px;background:#0f1b30;border:1px solid var(--line);color:var(--dim);min-height:36px}
.jobs button.sel{background:linear-gradient(135deg,#ffb020,#ff7a2f);color:#241203;border-color:transparent}
.jobs button:disabled{opacity:.3}
.cmap{position:relative;width:100%;border-radius:14px;overflow:hidden;margin-top:8px;border:1px solid var(--line)}
.cmap>svg{display:block;width:100%;height:auto}
.cmap button{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:#fff8e6;border:2px solid #6a4a2a;box-shadow:0 2px 6px rgba(0,0,0,.35);padding:4px}
.cmap button svg{width:100%;height:100%;display:block}
.cmap button.unk{background:#cfc6b0;filter:grayscale(1);opacity:.75;font-size:22px;color:#6a5a4a;font-weight:800}
.cmap button.empty{opacity:.6;filter:grayscale(.8)}
.cmap button.sel{border-color:#ff5a2e;box-shadow:0 0 0 4px rgba(255,120,50,.45)}
.cmap button .n{position:absolute;right:-5px;top:-5px;background:var(--ember);color:#fff;border-radius:9px;font-size:14px;line-height:17px;min-width:17px;font-weight:800}
.cmap button .qm{position:absolute;left:-6px;top:-6px;font-size:17px}
.igrid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px}
.icard{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:9px;text-align:left;display:flex;flex-direction:column;gap:3px;min-height:74px}
.icard b{font-size:15px;line-height:1.25}.icard span{font-size:14px;color:var(--dim);line-height:1.35}.icard .ic{color:var(--cream);font-weight:700;margin-top:auto}
.icard:disabled{opacity:.45}.icard.lock{border-style:dashed}
.icard .own{color:var(--good)}
.cost .no{color:var(--bad)}
.mrow{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:11px;padding:7px 9px;margin-top:6px;font-size:16px}
.mrow>span{flex:1;min-width:0}.mrow small{color:var(--dim)}
.mrow .btn{min-height:36px;padding:5px 11px;font-size:15px;border-radius:10px}
.ttree{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;align-items:start}
.ttree h4{font-size:14px;color:var(--dim);text-align:center;font-weight:700}
.tnode{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:11px;padding:8px 5px;font-size:14px;line-height:1.3;margin-top:6px;text-align:center}
.tnode b{display:block;font-size:14px;margin:2px 0}.tnode span{color:var(--dim);font-size:14px;display:block}.tnode .rp{color:var(--amber);font-weight:800;margin-top:3px}
.tnode.got{border-color:#3f8a5a;background:#15302a}.tnode.lock{opacity:.45}
.qrow{display:flex;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:13px;padding:9px;margin-top:8px;align-items:center}
.qrow .ptr{width:46px;height:46px;flex:0 0 auto}.qrow>div{flex:1;min-width:0;font-size:15px;line-height:1.4;color:var(--dim)}.qrow b{color:var(--cream);font-size:16px;display:block}
.qrow .btn{min-height:38px;padding:6px 12px;font-size:15px}
.chap{background:linear-gradient(150deg,#2a2114,#16263f);border:1px solid #6a4f22;border-radius:14px;padding:12px;margin-top:8px;font-size:16px;line-height:1.45}
.chap b{color:var(--amber);display:block;margin-bottom:3px}.chap .fr{display:flex;gap:7px;margin-top:8px}.chap .fr i{flex:1;font-style:normal;text-align:center;border:1px dashed #6a4f22;border-radius:9px;padding:7px 3px;font-size:14px;color:var(--dim)}.chap .fr i.got{border-style:solid;color:var(--cream);background:#3a2c12}
.docb{display:block;width:100%;text-align:left;background:#efe4c8;color:#2e2415;border-radius:9px;padding:10px 12px;margin-top:7px;font-size:15px;line-height:1.5}
.docb b{display:block;font-size:16px}.docb small{color:#7a6646}.docb p{margin-top:6px;white-space:pre-line}
.docb.lock{background:#1a2740;color:#5b6f8f;text-align:center}
.fates{text-align:left;margin-top:16px;width:100%}.fates h4{text-align:center;color:var(--amber);margin-bottom:8px;font-size:17px}
.fate{display:flex;gap:10px;align-items:center;margin-top:8px;font-size:15px;line-height:1.4;color:var(--text)}.fate .ptr{width:44px;height:44px;flex:0 0 auto}.fate b{display:block;color:var(--cream)}
.tools{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.tools .btn{flex:1 1 44%;min-height:40px;font-size:15px;padding:6px 8px}
.su-bgs{flex:0 0 auto;scrollbar-width:none;display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px}
.su-bg{flex:0 0 132px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:9px;text-align:center;font-size:14px;color:var(--dim);line-height:1.35}
.su-bg .ptr{width:58px;height:58px;display:block;margin:0 auto 5px}.su-bg b{display:block;color:var(--cream);font-size:16px;margin-bottom:2px}
.su-bg.sel{border-color:var(--amber);box-shadow:0 0 0 1px var(--amber)}
.tabs button{position:relative}
.medal small{display:block;font-weight:400;font-size:14px;line-height:1.3;color:var(--dim);margin-top:3px}
@media(prefers-reduced-motion:reduce){#inspector{transition:none}.walker{display:none}}
`;
function injectWorldCSS(){const s=document.createElement('style');s.textContent=WORLD_CSS+PEOPLE_CSS+UNDER_CSS+PHONE_CSS;document.head.appendChild(s)}
