/* ================= TOAST / TRUST ================= */
function toast(msg,cls){const t=document.createElement('div');t.className='toast '+(cls||'');t.textContent=msg;const box=$('toasts');box.appendChild(t);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>t.remove(),3300)}
function addTrust(d,why){if(d<0)d=Math.round(d*DIFF[S.diff].trustD);else if(d>0&&S.trust>=60){/* чем выше доверие, тем дороже каждый шаг */const k=S.trust>=80?.4:.7,x=d*k;d=Math.floor(x)+((hstr(S.day+why+S.trustLog.length)%100)/100<x%1?1:0);if(!d)return}S.trust=clamp(S.trust+d,0,hasChal('notrust')?50:100);S.trustLog.unshift({d,why,day:S.day});if(S.trustLog.length>16)S.trustLog.pop()}

