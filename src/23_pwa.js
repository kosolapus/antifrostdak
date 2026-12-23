
/* ================= PWA ================= */
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(reg=>{
    reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;
      nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)toast('Вышла новая версия — перезапусти игру','good')})});
  }).catch(()=>{})});
}
