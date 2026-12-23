/* ================= MOVE ================= */
const moveState={active:false,src:null,dragging:false};
function startMove(id){
  if(S.phase!=='planning'){toast('Переносить можно днём и вечером','warn');return}
  closeSheet();moveState.active=true;moveState.src=id;
  $('moveBanner').classList.add('show');cellEls[id].classList.add('mvsrc');
  S.apts.forEach(a=>{const el=cellEls[a.id];if(a.id===id)return;
    if(S.floors[a.f].unlocked&&(!a.heater||!H[a.heater.t].res)&&!(a.res==='slava'&&H[aptById(id).heater.t].flue))el.classList.add('mvok');else el.classList.add('mvbad')});
  $('housewrap').style.overflow='hidden';
}
function endMove(){moveState.active=false;moveState.src=null;moveState.dragging=false;$('moveBanner').classList.remove('show');$('moveGhost').style.display='none';$('housewrap').style.overflow='';Object.values(cellEls).forEach(el=>el.classList.remove('mvsrc','mvok','mvbad'))}
function initMoveEvents(){
  const wrap=$('housewrap');
  wrap.addEventListener('pointerdown',e=>{
    if(!moveState.active)return;const cell=e.target.closest('.cell');if(!cell||cell.dataset.id!==moveState.src)return;
    moveState.dragging=true;wrap.setPointerCapture(e.pointerId);
    const g=$('moveGhost');g.textContent=H[aptById(moveState.src).heater.t].e;g.style.display='block';g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';e.preventDefault();
  });
  wrap.addEventListener('pointermove',e=>{if(!moveState.dragging)return;const g=$('moveGhost');g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';e.preventDefault()});
  wrap.addEventListener('pointerup',e=>{
    if(!moveState.dragging)return;moveState.dragging=false;
    const el=document.elementFromPoint(e.clientX,e.clientY);const cell=el&&el.closest('.cell');
    if(cell&&cell.classList.contains('mvok')){
      const src=aptById(moveState.src),dst=aptById(cell.dataset.id);
      const tmp=dst.heater;dst.heater=src.heater;src.heater=tmp;
      SND.place();toast('Обогреватель перенесён в кв. '+dst.f+'-'+(dst.c+1),'good');
      endMove();refreshAll();saveSoon();
    }else{endMove();refreshCells()}
  });
  $('btnMoveCancel').onclick=()=>{endMove();refreshCells()};
}

