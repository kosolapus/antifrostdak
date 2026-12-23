/* ================= FX ================= */
const bgC=$('bg'),fxC=$('fx');const bgX=bgC.getContext('2d'),fxX=fxC.getContext('2d');
let DPR=Math.min(2,devicePixelRatio||1),W=0,Hh=0;
function resize(){
  DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;Hh=innerHeight;
  [bgC,fxC].forEach(c=>{c.width=W*DPR;c.height=Hh*DPR;c.style.width=W+'px';c.style.height=Hh+'px';c.getContext('2d').setTransform(DPR,0,0,DPR,0,0)});
  initSnow();if(S&&screen==='game')drawPulse();
}
let snow=[];
function initSnow(){const n=reduced?24:Math.min(110,Math.floor(W*Hh/12000));snow=Array.from({length:n},()=>({x:R()*W,y:R()*Hh,r:0.8+R()*2.2,v:12+R()*26,sw:R()*6.28,amp:8+R()*18}))}
let parts=[];
function rectOf(el){const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,t:r.top,w:r.width,h:r.height}}
function spawnBreathFX(){
  const tip=$('duckBox').querySelector('.beak-tip'),boiler=$('boilerBox').querySelector('.fireglow');
  if(!tip||!boiler)return;const a=rectOf(tip),b=rectOf(boiler);
  const n=reduced?10:26;
  for(let i=0;i<n;i++)parts.push({kind:'flame',x:a.x,y:a.y,vx:(b.x-a.x)*(1.4+R()*0.8),vy:(b.y-a.y)*(1.4+R()*0.8)+(R()-0.5)*60,life:0.42+R()*0.25,age:0,r:3+R()*5});
  for(let i=0;i<6;i++)parts.push({kind:'steam',x:b.x+(R()-0.5)*20,y:b.y-14,vx:(R()-0.5)*20,vy:-30-R()*30,life:1+R()*0.6,age:0,r:4+R()*5});
}
function spawnSparksFX(){const r=rectOf($('house'));for(let i=0;i<(reduced?8:22);i++)parts.push({kind:'spark',x:r.l+R()*r.w,y:r.t+R()*r.h*0.7,vx:(R()-0.5)*160,vy:-40-R()*120,life:0.5+R()*0.5,age:0,r:1.5+R()*2})}
function confettiFX(){for(let i=0;i<(reduced?20:70);i++)parts.push({kind:'conf',x:R()*W,y:-10-R()*80,vx:(R()-0.5)*40,vy:60+R()*90,life:3+R()*2,age:0,r:3+R()*4,hue:pick([40,28,200,120,330])})}
let smokeAcc=0;
function ambientFX(dt){
  if(screen!=='game'||!S)return;
  smokeAcc+=dt;
  if(smokeAcc>0.5){
    smokeAcc=0;
    activeFloors().forEach(f=>{const fl=S.floors[f];if(fl.flue>=70&&R()<0.7){const lab=flabelEls[f];if(!lab)return;const r=rectOf(lab);parts.push({kind:'smoke',x:r.l+r.w+R()*60,y:r.t,vx:8+R()*10,vy:-16-R()*14,life:2+R(),age:0,r:3+R()*4})}});
    if(S.boiler.pressure>70&&R()<0.6){const r=rectOf($('boilerBox'));parts.push({kind:'steam',x:r.x+(R()-0.5)*24,y:r.t+6,vx:(R()-0.5)*14,vy:-26-R()*20,life:1.1,age:0,r:3+R()*4})}
    S.accidents.forEach(a=>{
      if(a.kind==='fire'&&a.apt&&cellEls[a.apt]&&R()<0.8){const r=rectOf(cellEls[a.apt]);parts.push({kind:'flame',x:r.l+R()*r.w,y:r.t+R()*r.h,vx:(R()-0.5)*30,vy:-50-R()*40,life:0.5,age:0,r:2.5+R()*3.5})}
      if(a.kind==='leak'&&a.apt&&cellEls[a.apt]&&R()<0.5){const r=rectOf(cellEls[a.apt]);parts.push({kind:'drop',x:r.l+R()*r.w,y:r.t+r.h,vx:0,vy:40+R()*40,life:0.7,age:0,r:1.6})}
    });
    if(S.phase==='wave'&&S.wave&&S.waveType==='window'&&R()<0.8){const id=pick(S.waveTargets);const el=id&&cellEls[id];if(el){const r=rectOf(el);parts.push({kind:'frost',x:r.l+R()*r.w,y:r.t+R()*r.h,vx:(R()-0.5)*10,vy:8+R()*10,life:0.9,age:0,r:1+R()*1.6})}}
  }
}
function drawFX(dt){
  fxX.clearRect(0,0,W,Hh);
  if(!parts.length)return;
  const alive=[];
  for(const p of parts){
    p.age+=dt;if(p.age>=p.life)continue;
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    const t=p.age/p.life;
    if(p.kind==='flame'){p.vy-=60*dt;fxX.globalCompositeOperation='lighter';fxX.globalAlpha=1-t;fxX.fillStyle=t<0.4?'#ffe27a':t<0.7?'#ff9d3c':'#ff4d2e';fxX.beginPath();fxX.arc(p.x,p.y,p.r*(1-t*0.6),0,6.28);fxX.fill()}
    else if(p.kind==='spark'){p.vy+=220*dt;fxX.globalCompositeOperation='lighter';fxX.globalAlpha=1-t;fxX.fillStyle='#ffd23f';fxX.fillRect(p.x,p.y,p.r,p.r)}
    else if(p.kind==='smoke'){fxX.globalCompositeOperation='source-over';fxX.globalAlpha=0.32*(1-t);fxX.fillStyle='#8a94a8';fxX.beginPath();fxX.arc(p.x,p.y,p.r*(1+t*1.6),0,6.28);fxX.fill()}
    else if(p.kind==='steam'){fxX.globalCompositeOperation='source-over';fxX.globalAlpha=0.4*(1-t);fxX.fillStyle='#cfe4ff';fxX.beginPath();fxX.arc(p.x,p.y,p.r*(1+t),0,6.28);fxX.fill()}
    else if(p.kind==='drop'){p.vy+=200*dt;fxX.globalCompositeOperation='source-over';fxX.globalAlpha=0.8*(1-t);fxX.fillStyle='#6fb7ff';fxX.beginPath();fxX.arc(p.x,p.y,p.r,0,6.28);fxX.fill()}
    else if(p.kind==='frost'){fxX.globalCompositeOperation='lighter';fxX.globalAlpha=0.7*(1-t);fxX.fillStyle='#bfe3ff';fxX.fillRect(p.x,p.y,p.r,p.r)}
    else if(p.kind==='conf'){p.vy+=30*dt;fxX.globalCompositeOperation='source-over';fxX.globalAlpha=1-t*t;fxX.fillStyle=`hsl(${p.hue} 90% 60%)`;fxX.save();fxX.translate(p.x,p.y);fxX.rotate(p.age*4);fxX.fillRect(-p.r/2,-p.r/2,p.r,p.r*0.6);fxX.restore()}
    alive.push(p);
  }
  fxX.globalAlpha=1;fxX.globalCompositeOperation='source-over';
  parts=alive.slice(-260);
}
function drawBG(dt){
  bgX.clearRect(0,0,W,Hh);
  const cold=screen==='game'&&S?(S.act===3?0.5:S.act===2?0.3:0.15):0.2;
  bgX.fillStyle='rgba(220,235,255,0.85)';
  for(const s of snow){
    s.y+=s.v*dt*(1+cold);s.sw+=dt;s.x+=Math.sin(s.sw)*s.amp*dt*0.4;
    if(s.y>Hh+4){s.y=-4;s.x=R()*W}
    if(s.x>W+4)s.x=-4;if(s.x<-4)s.x=W+4;
    bgX.globalAlpha=0.25+0.55*(s.r/3);
    bgX.beginPath();bgX.arc(s.x,s.y,s.r,0,6.28);bgX.fill();
  }
  bgX.globalAlpha=1;
}

