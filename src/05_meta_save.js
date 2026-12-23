/* ================= META / SAVE ================= */
let META={runs:0,best:0,breaths:0,endings:{},muted:false,diff:'norm',speed:1,forms:{},chals:{},daily:{},finished:0,lastForm:'barrack',compact:null,bg:'foreman',docs:{},truths:{}};
try{const old=JSON.parse(localStorage.getItem('afdk_meta_v2'));if(old)META.endings=Object.assign({},old.endings||{}),META.muted=!!old.muted}catch(e){}
try{const m=JSON.parse(localStorage.getItem('afdk_meta_v3'));if(m)META=Object.assign(META,m)}catch(e){}
function saveMeta(){try{localStorage.setItem('afdk_meta_v3',JSON.stringify(META))}catch(e){}}
function formUnlocked(k){const i=FORM_ORDER.indexOf(k);return i<=1||!!META.forms[FORM_ORDER[i-1]]}
function chalUnlocked(){return META.finished>0}
let S=null,screen='title',saveTimer=null;
function saveSoon(){clearTimeout(saveTimer);saveTimer=setTimeout(saveRun,350)}
function saveRun(){
  if(!S||S.phase==='wave'||S.phase==='visit'||S.done||(cardOpen&&S.phase==='planning'))return;
  try{localStorage.setItem('afdk_save_v4',JSON.stringify(S));const d=$('saveDot');d.style.opacity=1;setTimeout(()=>d.style.opacity=0,900)}catch(e){}
}
function loadSave(){try{const s=JSON.parse(localStorage.getItem('afdk_save_v4'));if(s&&s.v===4&&!s.done)return s}catch(e){}return null}
function wipeSave(){try{localStorage.removeItem('afdk_save_v4')}catch(e){}}
function todayKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
