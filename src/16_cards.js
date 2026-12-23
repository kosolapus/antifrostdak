/* ================= CARDS ================= */
let cardOpen=false,cardChoices=[],afterCards=null;
function modalOpen(){return cardOpen||$('sheet').classList.contains('show')}
function showCard(o){
  cardOpen=true;cardChoices=o.choices||[];
  const box=$('cardBox');box.className=o.cls||'';
  let html='';
  if(o.pause)html+=`<div class="c-pausehint">⏸ НОЧЬ НА ПАУЗЕ</div>`;
  if(o.kicker)html+=`<div class="c-kicker">${o.kicker}</div>`;
  if(o.art)html+=`<div class="c-art">${o.art}</div>`;else if(o.emoji)html+=`<div class="c-emoji">${o.emoji}</div>`;
  if(o.title)html+=`<div class="c-title">${o.title}</div>`;
  if(o.text)html+=`<div class="c-text">${o.text}</div>`;
  if(o.extra)html+=o.extra;
  if(cardChoices.length){html+=`<div class="c-choices">`;cardChoices.forEach((c,i)=>{html+=`<button class="choice ${c.hot?'hot':''}" ${c.dis?'disabled':''} onclick="pickChoice(${i})"><b>${c.l}</b>${c.s?`<span>${c.s}</span>`:''}</button>`});html+=`</div>`}
  box.innerHTML=html;$('cardModal').classList.add('show');box.scrollTop=0;
  const mk=()=>box.classList.toggle('more',box.scrollHeight-box.clientHeight-box.scrollTop>14);box.onscroll=mk;mk();
}
function pickChoice(i){
  const c=cardChoices[i];if(!c||c.dis)return;SND.click();
  if(c.cost){if(!canAfford(c.cost))return;payCost(c.cost)}
  closeCard();if(c.fx)c.fx();
  if(!cardOpen&&S&&!S.done&&S.phase==='planning'&&screen==='game'&&S.morningQ&&S.morningQ.length)nextMorning();
  else if(!cardOpen&&S&&!S.done&&S.phase==='planning'&&screen==='game'&&S.dayQ&&S.dayQ.length&&!$('sheet').classList.contains('show'))nextDayCard();
  if(afterCards&&!cardOpen&&S&&!S.done&&S.phase==='planning'&&screen==='game'){const f=afterCards;afterCards=null;f()}
  if(S&&!S.done){if(S.phase==='planning')forecast();refreshAll();saveSoon()}
}
function closeCard(){cardOpen=false;cardChoices=[];$('cardModal').classList.remove('show')}
function canPay(c){return canAfford(c)}

