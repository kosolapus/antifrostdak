/* ================= CHARTS ================= */
function sizeCanvas(cv){
  const w=cv.clientWidth||300,h=cv.clientHeight||100,d=Math.min(2,devicePixelRatio||1);
  if(cv.width!==w*d||cv.height!==h*d){cv.width=w*d;cv.height=h*d}
  const ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);return {ctx,w,h};
}
function chartFrame(ctx,w,h,pad){
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle='rgba(60,90,140,.25)';ctx.lineWidth=1;
  for(let i=1;i<4;i++){const y=pad.t+(h-pad.t-pad.b)*i/4;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke()}
}
function drawSeries(cv,samples,dur){
  const {ctx,w,h}=sizeCanvas(cv);const pad={l:8,r:8,t:8,b:18};
  chartFrame(ctx,w,h,pad);
  if(!samples.length)return;
  const maxV=Math.max(10,...samples.map(s=>Math.max(s.p,s.n)))*1.15;
  const X=t=>pad.l+(w-pad.l-pad.r)*clamp(t/dur,0,1);
  const Y=v=>h-pad.b-(h-pad.t-pad.b)*clamp(v/maxV,0,1);
  // gap fill
  for(let i=0;i<samples.length-1;i++){
    const a=samples[i],b=samples[i+1];
    ctx.beginPath();ctx.moveTo(X(a.t),Y(a.p));ctx.lineTo(X(b.t),Y(b.p));ctx.lineTo(X(b.t),Y(b.n));ctx.lineTo(X(a.t),Y(a.n));ctx.closePath();
    ctx.fillStyle=(a.p+a.n)/2>=(a.n+b.n)/2?'rgba(95,206,127,.20)':'rgba(255,93,93,.22)';ctx.fill();
  }
  const line=(key,col)=>{ctx.beginPath();samples.forEach((s,i)=>{const x=X(s.t),y=Y(s[key]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=col;ctx.lineWidth=2;ctx.lineJoin='round';ctx.stroke()};
  line('n','#6fb7ff');line('p','#ffb020');
  const last=samples[samples.length-1];
  ctx.fillStyle='#ffb020';ctx.beginPath();ctx.arc(X(last.t),Y(last.p),3,0,6.28);ctx.fill();
  ctx.fillStyle='#6fb7ff';ctx.beginPath();ctx.arc(X(last.t),Y(last.n),3,0,6.28);ctx.fill();
  ctx.fillStyle='rgba(147,168,198,.8)';ctx.font='13px Rubik';ctx.fillText('0с',pad.l,h-3);ctx.fillText(fmt(dur)+'с',w-pad.r-26,h-3);
}
function drawForecastBars(cv,P,D){
  const {ctx,w,h}=sizeCanvas(cv);ctx.clearRect(0,0,w,h);
  const max=Math.max(P,D,10);const bw=w-124;const y1=h*0.32,y2=h*0.68,bh=18;
  const bar=(y,val,col,label)=>{
    ctx.fillStyle='#101d33';ctx.fillRect(84,y-bh/2,bw,bh);
    const g=ctx.createLinearGradient(84,0,84+bw,0);g.addColorStop(0,col);g.addColorStop(1,col+'cc');
    ctx.fillStyle=g;ctx.fillRect(84,y-bh/2,bw*clamp(val/max,0,1),bh);
    ctx.fillStyle='#c8d4e8';ctx.font='14px Rubik';ctx.fillText(label,4,y+5);
    ctx.fillStyle='#fff';ctx.font='800 14px Rubik';ctx.fillText(fmt(val),Math.min(84+bw*clamp(val/max,0,1)+4,w-34),y+5);
  };
  bar(y1,P,'#ff9d3c','🔥 даём');bar(y2,D,'#6fb7ff','❄️ нужно');
}
function drawPulse(){
  const cv=$('pulseCv');if(!cv||!S||screen!=='game'||S.phase==='planning'||S.phase==='visit')return;
  const info=$('pulseInfo');
  if(S.phase==='wave'&&S.wave){
    drawSeries(cv,S.wave.samples,S.wave.dur);
    const last=S.wave.samples[S.wave.samples.length-1]||{p:0,n:0};
    const bal=last.p-last.n;
    let warm=0,cold=0;occupiedActive().forEach(a=>{if(a.warmth>=ECO.warmTh)warm++;else if(a.warmth<ECO.coldTh)cold++});
info.innerHTML=`<div id="pulseBal" class="${bal>=0?'plus':'minus'}">${bal>=0?'+':''}${fmt(bal)}🔥</div><div>😊 ${warm} · 🥶 ${cold}</div>`;
  }else{
    const f=forecast();drawForecastBars(cv,f.P,f.D);
    info.innerHTML=`<div id="pulseBal" class="${f.bal>=0?'plus':'minus'}">${f.bal>=0?'+':''}${f.bal}🔥</div>
    <div>прогноз ночи</div>
    <div>⚫ нужно ${f.coal} · ⚡ ${f.load}</div>
    <div class="pl"><span class="dot" style="background:#ffb020"></span>производство</div>
    <div class="pl"><span class="dot" style="background:#6fb7ff"></span>потребность</div>`;
  }
}
function drawHist(cv){
  const {ctx,w,h}=sizeCanvas(cv);const pad={l:34,r:8,t:10,b:20};chartFrame(ctx,w,h,pad);
  const hs=S.hist;if(!hs.length){ctx.fillStyle='#93a8c6';ctx.font='15px Rubik';ctx.fillText('История появится после первой ночи',pad.l,h/2);return}
  const maxV=Math.max(10,...hs.map(d=>Math.max(d.prod,d.need)))*1.15;
  const X=i=>pad.l+(w-pad.l-pad.r)*(hs.length===1?0.5:i/(hs.length-1));
  const Y=v=>h-pad.b-(h-pad.t-pad.b)*clamp(v/maxV,0,1);
  ctx.fillStyle='rgba(147,168,198,.8)';ctx.font='13px Rubik';
  [0,0.5,1].forEach(t=>ctx.fillText(fmt(maxV*t),2,Y(maxV*t)+3));
  const line=(key,col)=>{ctx.beginPath();hs.forEach((d,i)=>{const x=X(i),y=Y(d[key]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();
    hs.forEach((d,i)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(X(i),Y(d[key]),2.4,0,6.28);ctx.fill()})};
  line('need','#6fb7ff');line('prod','#ffb020');
  ctx.fillStyle='rgba(147,168,198,.8)';hs.forEach((d,i)=>{if(i%3===0||i===hs.length-1)ctx.fillText(d.day,X(i)-4,h-4)});
}
function drawTrust(cv){
  const {ctx,w,h}=sizeCanvas(cv);const pad={l:34,r:8,t:10,b:20};chartFrame(ctx,w,h,pad);
  const hs=S.hist;if(!hs.length){ctx.fillStyle='#93a8c6';ctx.font='15px Rubik';ctx.fillText('Доверие пока не менялось',pad.l,h/2);return}
  const X=i=>pad.l+(w-pad.l-pad.r)*(hs.length===1?0.5:i/(hs.length-1));
  const Y=v=>h-pad.b-(h-pad.t-pad.b)*clamp(v/100,0,1);
  [30,70].forEach(v=>{ctx.strokeStyle=v===30?'rgba(255,93,93,.4)':'rgba(95,206,127,.4)';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(pad.l,Y(v));ctx.lineTo(w-pad.r,Y(v));ctx.stroke();ctx.setLineDash([])});
  ctx.beginPath();hs.forEach((d,i)=>{const x=X(i),y=Y(d.trust);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
  ctx.lineTo(X(hs.length-1),h-pad.b);ctx.lineTo(X(0),h-pad.b);ctx.closePath();
  const g=ctx.createLinearGradient(0,pad.t,0,h-pad.b);g.addColorStop(0,'rgba(95,206,127,.4)');g.addColorStop(1,'rgba(95,206,127,.02)');ctx.fillStyle=g;ctx.fill();
  ctx.beginPath();hs.forEach((d,i)=>{const x=X(i),y=Y(d.trust);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#5fce7f';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(147,168,198,.8)';ctx.font='13px Rubik';[0,50,100].forEach(v=>ctx.fillText(v,4,Y(v)+3));
}
function drawRisk(cv){
  const {ctx,w,h}=sizeCanvas(cv);ctx.clearRect(0,0,w,h);
  const floors=activeFloors().slice().reverse();const rows=floors.length;
  const pad={l:30,r:8,t:18,b:8};const cw=(w-pad.l-pad.r)/3,ch=(h-pad.t-pad.b)/Math.max(1,rows);
  ctx.font='13px Rubik';ctx.fillStyle='#93a8c6';
  ['🚰','⚡','🔥'].forEach((e,i)=>ctx.fillText(e,pad.l+cw*i+cw/2-6,12));
  floors.forEach((f,ri)=>{
    ctx.fillStyle='#93a8c6';ctx.fillText(f,8,pad.t+ch*ri+ch/2+3);
    const fl=S.floors[f];[fl.pipe,fl.wire,fl.flue].forEach((v,ci)=>{
      const t=clamp(v/100,0,1);
      const col=t<0.5?`rgba(95,206,127,${0.25+t})`:t<0.75?`rgba(255,176,32,${0.3+t*0.6})`:`rgba(255,93,93,${0.35+t*0.6})`;
      ctx.fillStyle=col;
      const x=pad.l+cw*ci+2,y=pad.t+ch*ri+2;
      ctx.beginPath();ctx.roundRect(x,y,cw-4,ch-4,4);ctx.fill();
      ctx.fillStyle=t>0.5?'#1a1206':'#e8f0ff';ctx.font='800 9px Rubik';ctx.fillText(fmt(v),x+cw/2-8,y+ch/2+1);
    });
  });
}
function drawCoal(cv){
  const {ctx,w,h}=sizeCanvas(cv);const pad={l:34,r:8,t:10,b:20};chartFrame(ctx,w,h,pad);
  const hs=S.hist;if(!hs.length){ctx.fillStyle='#93a8c6';ctx.font='15px Rubik';ctx.fillText('Угольная ведомость пуста',pad.l,h/2);return}
  const maxV=Math.max(4,...hs.map(d=>Math.max(d.coalIn,d.coalOut)))*1.2;
  const mid=pad.t+(h-pad.t-pad.b)/2;const bw=Math.max(3,(w-pad.l-pad.r)/hs.length*0.36);
  const X=i=>pad.l+(w-pad.l-pad.r)*(hs.length===1?0.5:i/(hs.length-1));
  ctx.strokeStyle='rgba(147,168,198,.4)';ctx.beginPath();ctx.moveTo(pad.l,mid);ctx.lineTo(w-pad.r,mid);ctx.stroke();
  hs.forEach((d,i)=>{
    const x=X(i);
    const hi=(h-pad.t-pad.b)/2*clamp(d.coalIn/maxV,0,1);
    const ho=(h-pad.t-pad.b)/2*clamp(d.coalOut/maxV,0,1);
    ctx.fillStyle='#5fce7f';ctx.fillRect(x-bw-1,mid-hi,bw,hi);
    ctx.fillStyle='#ff7a2f';ctx.fillRect(x+1,mid,bw,ho);
  });
  ctx.fillStyle='rgba(147,168,198,.8)';ctx.font='13px Rubik';ctx.fillText('привоз',2,pad.t+8);ctx.fillText('расход',2,h-pad.b);
}
function openAnalytics(tab){
  tab=tab||'heat';
  let html=`<div class="sh-head"><div class="av">📊</div><div><h3>Аналитика ТСЖ</h3><p>Дом в цифрах, но красиво. Тап по вкладке.</p></div><button class="icobtn x" onclick="closeSheet()">✕</button></div>
  <div class="tabs">
    <button class="${tab==='heat'?'sel':''}" onclick="openAnalytics('heat')">🔥 Тепло</button>
    <button class="${tab==='trust'?'sel':''}" onclick="openAnalytics('trust')">🤝 Доверие</button>
    <button class="${tab==='risk'?'sel':''}" onclick="openAnalytics('risk')">🚰 Риски</button>
    <button class="${tab==='coal'?'sel':''}" onclick="openAnalytics('coal')">⚫ Уголь</button>
  </div>
  <canvas class="anchart" id="anCv"></canvas><div class="anlegend" id="anLeg"></div>
  <div class="note" id="anNote"></div>`;
  openSheet(html,{t:'analytics',tab});
  requestAnimationFrame(()=>{
    const cv=$('anCv');if(!cv)return;
    if(tab==='heat'){drawHist(cv);$('anLeg').innerHTML='<span><i style="background:#ffb020"></i>производство</span><span><i style="background:#6fb7ff"></i>потребность</span>';$('anNote').innerHTML='Если оранжевая линия выше синей — дом греется и копит тепло в банк. Ниже — остывает. Взносы жильцов начисляются каждый вечер отдельно.'}
    if(tab==='trust'){drawTrust(cv);$('anLeg').innerHTML='<span><i style="background:#5fce7f"></i>доверие</span><span><i style="background:rgba(255,93,93,.6)"></i>зона расселения (30)</span><span><i style="background:rgba(95,206,127,.6)"></i>зона памятника (70)</span>';$('anNote').innerHTML='Тёплые квартиры растят доверие, холодные и аварии — топят. Мебель даёт тепло один раз, а доверие забирает надолго.'}
    if(tab==='risk'){drawRisk(cv);$('anLeg').innerHTML='<span><i style="background:#5fce7f"></i>спокойно</span><span><i style="background:#ffb020"></i>предупреждение</span><span><i style="background:#ff5d5d"></i>авария близко</span>';$('anNote').innerHTML='Трубы растут от холода и перегрева, проводка от электроприборов, дымоход от печей. 70+ — предупреждение, 100 — авария.'}
    if(tab==='coal'){drawCoal(cv);$('anLeg').innerHTML='<span><i style="background:#5fce7f"></i>привоз</span><span><i style="background:#ff7a2f"></i>расход</span>';$('anNote').innerHTML='Котёл ест 1 уголь за ночь, на полном ходу — '+fullCoal()+'. Каждая ваша печь — 1. Жильцы топят своим. Уголь можно купить: 20 🎫 → 5 ⚫.'}
  });
}

