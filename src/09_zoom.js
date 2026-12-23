
/* ================= ZOOM / PAN ================= */
const ZM={z:1,min:1,max:3.2,pinch:null,drag:null,blockClick:0};
function zoomBaseW(){
  const w=$('housewrap'),h=$('house'),cw=getComputedStyle(w),ch=getComputedStyle(h);
  // margins of #house are in its own (zoomed) units
  const ml=parseFloat(ch.marginLeft)||0,mr=parseFloat(ch.marginRight)||0;
  return Math.max(200,w.clientWidth-parseFloat(cw.paddingLeft)-parseFloat(cw.paddingRight)-ml-mr);
}
function applyZoom(){
  const h=$('house'),w=$('housewrap');if(!h||!w)return;
  const z=ZM.z;
  if(z<=1.001){h.style.zoom='';h.style.width='';h.classList.remove('zx');w.classList.remove('zx')}
  else{
    h.style.zoom='';h.style.width='';
    const bw=zoomBaseW();
    h.style.width=bw+'px';h.style.zoom=z;h.classList.add('zx');w.classList.add('zx');
  }
  h.classList.toggle('zdeep',z>=1.6);
  const mi=$('zmOut'),pl=$('zmIn');if(mi)mi.disabled=z<=ZM.min+.001&&h.classList.contains('compact');if(pl)pl.disabled=z>=ZM.max-.001;
}
// zoom so that the content point under client (cx,cy) stays under it
function setZoom(nz,cx,cy){
  nz=Math.max(ZM.min,Math.min(ZM.max,nz));
  if(Math.abs(nz-ZM.z)<.001)return;
  const w=$('housewrap'),r=w.getBoundingClientRect();
  if(cx===undefined){cx=r.left+r.width/2;cy=r.top+r.height/2}
  const ox=cx-r.left,oy=cy-r.top;
  const px=w.scrollLeft+ox,py=w.scrollTop+oy,k=nz/ZM.z;
  // distance to bottom keeps short houses (anchored to the ground) stable
  const fromBottom=w.scrollHeight-py;
  ZM.z=nz;w.style.scrollBehavior='auto';applyZoom();
  w.scrollLeft=px*k-ox;
  if(w.scrollHeight<=w.clientHeight+1)w.scrollTop=0;
  else w.scrollTop=Math.max(0,w.scrollHeight-fromBottom*k-oy);
  if(!ZM.drag&&!ZM.pinch)w.style.scrollBehavior='';
}
/* дальше 1× — «весь дом»: низкие этажи, чтобы окинуть взглядом */
function setFar(v){META.far=v;saveMeta();$('house').classList.toggle('compact',v);applyZoom();showEl($('basementRow'),true)}
function zoomStep(dir){SND.click();const far=$('house').classList.contains('compact');
  if(dir<0&&ZM.z<=1.001){if(!far)setFar(true);return}
  if(dir>0&&far){setFar(false);return}
  setZoom(dir>0?ZM.z*1.3:ZM.z/1.3);saveZoom()}
function zoomReset(){SND.click();const w=$('housewrap');ZM.z=1;w.style.scrollBehavior='auto';applyZoom();w.scrollLeft=0;w.style.scrollBehavior='';saveZoom()}
let _zsT=0;function saveZoom(){clearTimeout(_zsT);_zsT=setTimeout(()=>{META.zoom=ZM.z;saveMeta()},400)}
function initZoom(){
  const w=$('housewrap');
  ZM.z=Math.max(1,Math.min(ZM.max,+META.zoom||1));
  $('zmIn').onclick=()=>zoomStep(1);
  $('zmOut').onclick=()=>zoomStep(-1);
  // trackpad pinch (ctrl+wheel) and ctrl+mouse wheel
  w.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();
    setZoom(ZM.z*Math.exp(-e.deltaY*(e.deltaMode?0.05:0.006)),e.clientX,e.clientY);saveZoom();
  },{passive:false});
  // two-finger pinch
  const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  const mid=t=>[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2];
  w.addEventListener('touchstart',e=>{
    if(e.touches.length===2&&!moveState.active){
      const m=mid(e.touches);w.style.scrollBehavior='auto';ZM.pinch={d:dist(e.touches),z:ZM.z,m,sl:w.scrollLeft,st:w.scrollTop};e.preventDefault();
    }
  },{passive:false});
  w.addEventListener('touchmove',e=>{
    if(!ZM.pinch||e.touches.length<2)return;e.preventDefault();
    const p=ZM.pinch,m=mid(e.touches);
    setZoom(p.z*dist(e.touches)/p.d,m[0],m[1]);
    // two-finger pan
    w.scrollLeft-=m[0]-p.m[0];w.scrollTop-=m[1]-p.m[1];p.m=m;
  },{passive:false});
  const endPinch=e=>{if(ZM.pinch&&e.touches.length<2){ZM.pinch=null;w.style.scrollBehavior='';ZM.blockClick=performance.now()+350;saveZoom()}};
  w.addEventListener('touchend',endPinch);w.addEventListener('touchcancel',endPinch);
  // mouse drag to pan
  w.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||moveState.active)return;
    if(w.scrollWidth<=w.clientWidth+1&&w.scrollHeight<=w.clientHeight+1)return;
    ZM.drag={x:e.clientX,y:e.clientY,sl:w.scrollLeft,st:w.scrollTop,moved:false,id:e.pointerId};
  });
  w.addEventListener('pointermove',e=>{
    const d=ZM.drag;if(!d||e.pointerId!==d.id)return;
    if(!(e.buttons&1)){ZM.drag=null;w.classList.remove('grab');return}
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.moved&&Math.hypot(dx,dy)>6){d.moved=true;w.classList.add('grab');w.style.scrollBehavior='auto'}
    if(d.moved){w.scrollLeft=d.sl-dx;w.scrollTop=d.st-dy}
  });
  const endDrag=()=>{const d=ZM.drag;if(!d)return;if(d.moved)ZM.blockClick=performance.now()+60;ZM.drag=null;w.classList.remove('grab');w.style.scrollBehavior=''};
  w.addEventListener('pointerup',endDrag);w.addEventListener('pointercancel',endDrag);
  // swallow the click that ends a drag or pinch
  w.addEventListener('click',e=>{if(performance.now()<ZM.blockClick){e.stopPropagation();e.preventDefault()}},true);
  // keyboard: + / - / 0
  document.addEventListener('keydown',e=>{
    if(screen!=='game'||!S||e.target.closest&&e.target.closest('input,textarea'))return;
    if(e.key==='+'||e.key==='='){zoomStep(1);e.preventDefault()}
    else if(e.key==='-'||e.key==='_'){zoomStep(-1);e.preventDefault()}
    else if(e.key==='0'){zoomReset()}
  });
  addEventListener('resize',applyZoom);
  applyZoom();
}
