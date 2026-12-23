/* ================= AUDIO ================= */
const AU={ctx:null,master:null,muted:false,nextNote:0,nextCrackle:0};
function auInit(){
  if(AU.ctx)return;
  try{
    AU.ctx=new (window.AudioContext||window.webkitAudioContext)();
    AU.master=AU.ctx.createGain();AU.master.gain.value=AU.muted?0:0.55;AU.master.connect(AU.ctx.destination);
    const len=AU.ctx.sampleRate*2,buf=AU.ctx.createBuffer(1,len,AU.ctx.sampleRate),d=buf.getChannelData(0);
    let l=0;for(let i=0;i<len;i++){l=(l+(R()*2-1)*0.02)*0.985;d[i]=l*3.2}
    const src=AU.ctx.createBufferSource();src.buffer=buf;src.loop=true;
    const f=AU.ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=140;
    const g=AU.ctx.createGain();g.gain.value=0.16;
    src.connect(f);f.connect(g);g.connect(AU.master);src.start();
    const hum=AU.ctx.createOscillator();hum.type='sine';hum.frequency.value=55;
    const hg=AU.ctx.createGain();hg.gain.value=0.02;hum.connect(hg);hg.connect(AU.master);hum.start();
  }catch(e){}
}
function tone(f,dur,type,vol,glide,delay){
  if(!AU.ctx||AU.muted)return;
  const t=AU.ctx.currentTime+(delay||0);
  const o=AU.ctx.createOscillator(),g=AU.ctx.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);
  if(glide)o.frequency.exponentialRampToValueAtTime(Math.max(30,glide),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.1,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+dur+0.05);
}
function noiseBurst(dur,freq,vol,type,delay){
  if(!AU.ctx||AU.muted)return;
  const t=AU.ctx.currentTime+(delay||0),len=Math.max(1,AU.ctx.sampleRate*dur|0);
  const buf=AU.ctx.createBuffer(1,len,AU.ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(R()*2-1)*(1-i/len);
  const s=AU.ctx.createBufferSource();s.buffer=buf;
  const f=AU.ctx.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=0.8;
  const g=AU.ctx.createGain();g.gain.value=vol||0.12;
  s.connect(f);f.connect(g);g.connect(AU.master);s.start(t);
}
const SND={
  click(){tone(660,0.06,'triangle',0.05,440)},
  place(){tone(330,0.1,'triangle',0.09,520);tone(520,0.12,'sine',0.07,660,0.07)},
  coin(){tone(880,0.08,'square',0.04);tone(1320,0.12,'square',0.035,undefined,0.06)},
  quack(){tone(540,0.09,'sawtooth',0.09,300);tone(500,0.1,'sawtooth',0.08,260,0.1)},
  breath(){noiseBurst(0.55,900,0.22,'bandpass');tone(180,0.4,'sawtooth',0.06,60);tone(560,0.08,'sawtooth',0.08,280)},
  meow(){tone(720,0.16,'sine',0.07,520);tone(560,0.22,'sine',0.06,680,0.14)},
  alarm(){tone(880,0.1,'square',0.06);tone(880,0.1,'square',0.06,undefined,0.16)},
  bigalarm(){tone(660,0.14,'square',0.08);tone(520,0.16,'square',0.08,undefined,0.18);tone(660,0.14,'square',0.08,undefined,0.38)},
  zap(){noiseBurst(0.25,2400,0.2,'highpass');tone(300,0.3,'sawtooth',0.1,40)},
  chime(){[523,659,784].forEach((f,i)=>tone(f,0.35,'triangle',0.06,undefined,i*0.09))},
  sad(){tone(392,0.3,'triangle',0.07,330);tone(330,0.4,'triangle',0.06,262,0.25)},
  whoosh(){noiseBurst(0.5,500,0.14,'bandpass')},
  steam(){noiseBurst(0.4,3000,0.08,'highpass')},
  drip(){tone(1200,0.05,'sine',0.06,300)},
  thud(){tone(90,0.18,'sine',0.14,45);noiseBurst(0.12,200,0.1,'lowpass')}
};
function setMute(m){AU.muted=m;META.muted=m;saveMeta();if(AU.master)AU.master.gain.value=m?0:0.55;const ic=m?'🔇':'🔊';$('btnMuteT').textContent=ic}
const SCALE1=[220,261.6,329.6,392,440],SCALE3=[220,246.9,261.6,311.1,349.2];
function musicTick(T){
  if(!AU.ctx||AU.muted)return;
  if(T>AU.nextNote){AU.nextNote=T+2.2+R()*2.6;const sc=(S&&S.act===3)?SCALE3:SCALE1;const f=pick(sc)*(R()<0.3?2:1);tone(f,1.4,'sine',0.035);tone(f*2.005,1.1,'sine',0.012)}
  if(S&&screen==='game'&&T>AU.nextCrackle){AU.nextCrackle=T+0.3+R()*1.2;if(countFireHeaters()>0&&R()<0.6)noiseBurst(0.04+R()*0.05,1800+R()*1500,0.028,'bandpass')}
}

