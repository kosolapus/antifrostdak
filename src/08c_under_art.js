/* ================= UNDER ART (подполье, небо, карта) ================= */
/* короткие помощники: прямоугольник, эллипс, заливка, линия */
let uaUID=0;
const uaN=v=>+v.toFixed(1);
const uaR=(x,y,w,h,f,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx?` rx="${rx}"`:''} fill="${f}"/>`;
const uaE=(x,y,a,b,f,k)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${k||''}/>`;
const uaP=(d,f,k)=>`<path d="${d}" fill="${f}"${k||''}/>`;
const uaL=(d,c,w,k)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${k||''}/>`;
const uaT=(x,y,s,t,f,k)=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" fill="${f}"${k||''}>${t}</text>`;
const uaDly=v=>` style="animation-delay:-${v}s"`;
const uaRad=(id,c,o,k)=>`<radialGradient id="${id}"${k||''}><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
/* сжимает разметку клетки: прямоугольники в короткие пути, соседние одного цвета — в один */
function uaPack(s){
  s=s.replace(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="([^"]+)"/g,'<path d="M$1 $2h$3v$4h-$3z" fill="$5"').replace(/<ellipse cx="(-?[\d.]+)" cy="(-?[\d.]+)" rx="([\d.]+)" ry="\3"/g,'<circle cx="$1" cy="$2" r="$3"');
  s=s.replace(/(?:<path d="(?:M-?[\d.]+ -?[\d.]+h[\d.]+v[\d.]+h-[\d.]+z)" fill="(#\w+)"\/>)(?:<path d="(?:M-?[\d.]+ -?[\d.]+h[\d.]+v[\d.]+h-[\d.]+z)" fill="\1"\/>)+/g,(m,c)=>`<path d="${m.replace(/<path d="|" fill="#\w+"\/>/g,'')}" fill="${c}"/>`);
  let p;do{p=s;s=s.replace(/(<path d="[^"]+)(" fill="none" stroke="#\w+" stroke-width="[\d.]+"(?: stroke-linecap="round")?\/>)<path d="([^"]+)\2/g,'$1$3$2')}while(p!==s);
  return s.replace(/ fill="none"/g,'');
}
/* сглаженный контур через середины отрезков */
function uaSmooth(p,closed){
  const m=(a,b)=>uaN((a[0]+b[0])/2)+' '+uaN((a[1]+b[1])/2),q=a=>uaN(a[0])+' '+uaN(a[1]);
  if(closed){let d='M'+m(p[p.length-1],p[0]);p.forEach((a,i)=>d+='Q'+q(a)+' '+m(a,p[(i+1)%p.length]));return d+'z'}
  let d='M'+q(p[0]);for(let i=1;i<p.length-1;i++)d+='Q'+q(p[i])+' '+(i===p.length-2?q(p[i+1]):m(p[i],p[i+1]));return p.length===2?d+'L'+q(p[1]):d;
}
/* неровное пятно в клетке; к соседу того же типа дотягивается вплотную */
function uaBlob(r,nb,m,T0){
  const n=nb||{},L=n.l?-60:m,Rr=n.r?180:120-m,T=T0!=null?T0:n.u?-8:m-1,B=n.d?88:81-m,j=k=>(r()-.5)*k,p=[];
  // у стыка точки стоят ровно, без дрожи, — иначе между клетками будет ступенька
  const lf=(y,e)=>n.l?[[14,y],[0,y],[L,y]]:[[L+7,y+e]],rt=(y,e)=>n.r?[[106,y],[120,y],[Rr,y]]:[[Rr-7,y+e]];
  if(T0!=null)p.push([L,T],[L,T],[Rr,T],[Rr,T]);
  else p.push(...lf(T,3).reverse(),[36,T+j(n.u?0:7)],[62,T+j(n.u?0:7)],[86,T+j(n.u?0:7)],...rt(T,3));
  if(!n.r)p.push(...(T0!=null?[]:[[Rr+j(5),32]]),[Rr+j(5),52]);
  p.push(...rt(B,-3).reverse(),[86,B+j(n.d?0:6)],[60,B+j(n.d?0:6)],[34,B+j(n.d?0:6)],...lf(B,-3));
  if(!n.l)p.push([L+j(5),52],...(T0!=null?[]:[[L+j(5),32]]));
  return uaSmooth(p,true);
}
const UA_SOIL=['#5a4d43','#544437','#4c392b','#442e21','#3c2419','#361b12','#30130c'];
/* цвет грунта по глубине — чтобы подложить под клетки и не видеть щелей */
function underSoilBG(y){const i=clamp(y|0,0,5);return `linear-gradient(${UA_SOIL[i]},${UA_SOIL[i+1]})`}
/* находки в толще: рисуются около нуля, ±12 */
const UA_BURIED=[
  ()=>`<path d="M-8-3a2.6 2.6 0 1 1 3 3L5 4.6a2.6 2.6 0 1 1-1.6 3.6A2.6 2.6 0 1 1 3 5L-7 1A2.6 2.6 0 1 1-8-3z" fill="#c9b899"/>`,
  ()=>uaE(0,0,7.5,7,'#8d7a62')+uaL('M0 0q2-2 3 1t-4 3-5-5 7-4 5 8','#5b4a39',1.1)+uaL('M-7-1l3 .5M-3-6l1.4 3M4-5.6l-1.6 2.4M7 1l-3 .4','#5b4a39',.7),
  ()=>uaL('M-11 0H8M-7-4l2 4-2 4M-3-5l2 5-2 5M1-4l2 4-2 4','#c4b496',1.1)+uaP('M8-4l6 4-6 4q-2-4 0-8z','#c4b496')+uaE(10.4,-1,.7,.7,'#3a2a1e'),
  ()=>uaP('M-5-9h7v11q7 0 8 4v2H-6q0-9 1-17z','#7d7870')+uaP('M-6 6h16v2.6H-6z','#4a453f')+uaL('M-5-6h7','#5f5a53',1),
  ()=>uaP('M-5-5q-1-2 1-2h8q2 0 1 2 1 2 1 4v8q0 2-2 2h-8q-2 0-2-2v-8q0-2 1-4z','#8fae9f',' opacity=".75"')+uaR(-4.4,-9,8.8,2.4,'#a8a292',.8)+uaP('M-5 1H6v6q0 1.6-1.6 1.6h-7.8Q-5 8.6-5 7z','#8a3f33',' opacity=".85"'),
  ()=>uaP('M-14-4h22l3 2-3 1.5 2 2-3 2.5h-21z','#75665a')+uaL('M-12-2.4h20','#97877a',1)+uaR(-6,-5.5,4,11,'#5f5248',.6)+uaP('M8 1l4 3-1 5-3-3z','#7a452c',' opacity=".7"'),
  ()=>uaL('M-14 3q5-8 10-2t8 0 6-6','#23262b',2.2)+uaL('M10-5l4-3M10-5l5 0M10-5l3 3','#c8803e',.9),
  ()=>`<g fill="#7b6a59"><path d="M-2-9h4v18h-4zM-9-2h18v4H-9z"/><path d="M-2-9h4v18h-4zM-9-2h18v4H-9z" transform="rotate(45)"/><circle r="6.5"/></g>`+uaE(0,0,2.4,2.4,'#2e2018'),
  ()=>uaP('M-7-2q0-5 6-5t6 5v5q0 5-6 5t-6-5z','#5d7f8c')+uaP('M5-2l7-4v3L5 3z','#5d7f8c')+uaL('M-6-4q5-10 10-1','#3d3a38',1.1)+uaE(-3,1,1.3,2.4,'#d9e2dc',' opacity=".5"')+uaR(-2.2,-9,2.6,2,'#3d3a38'),
  ()=>`<circle r="8.5" fill="none" stroke="#6d6862" stroke-width="1.5"/>`+uaL('M-8.5 0h17M0-8.5v17M-6-6l12 12M6-6l-12 12','#6d6862',.6)+uaE(0,0,1.5,1.5,'#8d867d'),
  ()=>uaE(0,0,4,4,'#b98d3c')+uaE(0,0,2.9,2.9,'#d2a850')+uaT(0,1.8,4.6,'13','#8a6420'),
  ()=>uaL('M-6-5q8 3 13 1M-8 2q6-1 9 3M-2-3l1 8','#8a6a48',1.2),
  /* отпечаток утки — большая редкость */
  ()=>uaE(0,0,11,8,'#6d5a48')+uaL('M-7 2q-1-5 4-4 3 0 4-1 0-4 3.5-4t3.5 3l2.5.7-2.7 1.3q0 4-4 5t-8 .5-2.8-1.5z','#a48e70',1)
];
function uaDirt(y,x,r,u,known,bed){
  const c=UA_SOIL[y],lt=sh(c,20),dk=sh(c,-18),X=x*120;
  const wv=(k,a,ph)=>{let d='';for(let i=0;i<=8;i++){const q=X+i*15;d+=(i?'L':'')+(i*15)+' '+uaN(a+3.4*Math.sin(q/41+ph)+2.2*Math.sin(q/17+ph*2.3))}return d};
  let s=`<linearGradient id="${u}s" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${UA_SOIL[y+1]}"/></linearGradient>`+uaR(0,0,120,80,`url(#${u}s)`)+(bed||'');
  const a=16+y*7%13,b=50+y*5%11;
  s+=uaP(`M${wv(0,a,y*1.7)}V${a+16}H0z`,lt,' opacity=".22"')+uaP(`M${wv(0,a+16,y*2.1+1)}V${a+9}H0z`,dk,' opacity=".3"')+uaL('M'+wv(0,b,y*1.3+2),dk,1.6,' opacity=".6"')+uaL('M'+wv(0,b+9,y*1.3+2.3),lt,1.1,' opacity=".45"');
  // комья и камешки
  let p1='',p2='';for(let i=0;i<(known==='busy'?4:9);i++){const px=uaN(4+r()*110),py=uaN(4+r()*72);if(i%2)p1+=`M${px} ${py}h${uaN(2+r()*4)}`;else p2+=`M${px} ${py}h${uaN(1+r()*3)}`}
  s+=uaL(p1,dk,2.6,' stroke-linecap="round"')+uaL(p2,lt,1.8,' stroke-linecap="round" opacity=".7"');
  for(let i=0;i<(known==='busy'?1:3);i++){const px=uaN(8+r()*104),py=uaN(8+r()*62),q=uaN(2+r()*3);s+=uaE(px,py,uaN(q*1.4),q,sh(c,34))+uaL(`M${uaN(px-q*.8)} ${uaN(py-q*.4)}q${uaN(q*.7)}-${uaN(q*.5)} ${uaN(q*1.3)}-.1`,sh(c,62),.8)}
  if(y===0){ // мерзлота и корни сверху
    let f='M0 0V4';for(let i=0;i<10;i++)f+=`L${i*12+6} ${uaN(i%3?6+r()*9:4)} ${i*12+12} ${i===9?4:uaN(2+r()*2.5)}`;s+=uaP(f+'V0z','#a9cbe2',' opacity=".3"')+uaR(0,0,120,1.6,'#dcecf6" opacity=".35');
    const q=uaN(20+r()*76),z=r()<.5?-1:1;s+=uaL(`M${q} 0q${4*z} 12 ${-3*z} 22t${5*z} 20M${uaN(q+z*.8)} 15q${8*z} 4 ${11*z} 12M${uaN(q-z*2.5)} 24q${-9*z} 3 ${-12*z} 13`,'#8a6a48',1.5,' stroke-linecap="round"');
  }
  const deep=y>3,n=UA_BURIED.length;
  [[30,.5],[90,.45]].forEach(([bx,pr])=>{const go=r()<pr,fx=uaN(bx-10+r()*20),fy=uaN(22+r()*36),ro=Math.round(r()*70-35);let k=Math.floor(r()*(n-1));const rare=r()<.04;if(deep&&(k===3||k===4||k===8||k===9||k===11))k=[0,1,2,7,10][k%5];if(rare)k=n-1;
    if(go&&known!=='busy')s+=`<g transform="translate(${fx} ${fy}) rotate(${ro})" opacity=".88">${UA_BURIED[k]()}</g>`});
  if(y>2){ // снизу тянет теплом
    const q=uaN(10+r()*70),v=uaN(56+r()*14);
    s+=uaL(`M${q} ${v}l9-4 7 3 10-6 6 2`,'#ff8a3c',y>3?1.1:.7,` opacity="${uaN(.1+(y-2)*.15)}" stroke-linejoin="round"`);
    if(y>3)s+=`<g fill="#ffb45e" class="ua-glow" opacity=".7">${[0,1,2].map(()=>`<circle cx="${uaN(8+r()*104)}" cy="${uaN(10+r()*62)}" r="${uaN(.6+r()*.7)}"/>`).join('')}</g>`;
  }
  return s;
}
const uaCrystal=(x,y,h,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">${uaP(`M-3 0l-1-${uaN(h*.7)} 3.6-${uaN(h*.3)} 3.6 ${uaN(h*.35)}-.8 ${uaN(h*.65)}z`,'#ff9d4a')}${uaP(`M-1 0l-.4-${uaN(h*.66)} 1.6-${uaN(h*.2)}V0z`,'#ffe6b0')}</g>`;
const UA_CACHE=[
  ()=>uaR(40,44,40,20,'#8c5b34',2)+uaR(40,44,40,5,'#a5703f',2)+uaR(46,44,3,20,'#5e3a20')+uaR(71,44,3,20,'#5e3a20')+uaL('M54 44v-4h12v4','#5e3a20',2)+uaR(57,50,6,4,'#e0b04a',.6),
  ()=>uaR(43,34,34,30,'#5d6a72',2)+uaR(46,37,28,24,'#73828b',1.5)+`<circle cx="60" cy="49" r="6" fill="#4b565d" stroke="#c7d2d6" stroke-width="1.2"/>`+uaL('M60 45v8M56 49h8','#c7d2d6',1)+uaR(69,45,2,8,'#c7d2d6')+uaR(46,64,5,2,'#3a4349')+uaR(69,64,5,2,'#3a4349'),
  ()=>uaR(42,40,36,24,'#a97c48')+uaL('M42 48h36M42 56h36M48 40v24M72 40v24','#7a5529',1.4)+uaT(60,54.5,7,'НИИТА','#4a3015')+uaL('M44 64l32-24','#7a5529',0),
  ()=>uaP('M48 64V46q0-4 4-6v-5h16v5q4 2 4 6v18z','#9aa7ab')+uaR(50,31,20,5,'#b9c5c8',2)+uaR(48,51,24,2,'#76848a')+uaR(51,46,3,16,'#d3dde0')+uaL('M48 46q-6 3 0 8M72 46q6 3 0 8','#76848a',1.5)
];
/* рамка комнаты: бревенчатые стойки, балка, пол, проходы и лестницы к соседям */
function uaLadder(nb){let s='';if(nb&&nb.u)s+=uaR(8,0,10,9,'#1d1410')+uaL('M9.5 0v74M16.5 0v74','#a87a48',1.8)+uaL('M13 5v69','#c4945a',7,' stroke-dasharray="1.6 6.4"');if(nb&&nb.d)s+=uaR(7,74,12,6,'#1d1410')+uaL('M9.5 68v12M16.5 68v12','#a87a48',1.8)+uaL('M9 71h8M9 77.5h8','#c4945a',1.6);return s}
function uaFrame(nb){
  const n=nb||{};
  let s=uaR(0,74,120,3,'#8a6238')+uaR(0,76.5,120,1.5,'#4d331c')+uaL('M22 74v2.5M47 74v2.5M70 74v2.5M96 74v2.5','#4d331c',.7);
  [[0,n.l],[114,n.r]].forEach(([x,o])=>{s+=o?uaR(x,8,6,28,'#6d4a2a')+uaR(x,34,6,2.4,'#a5753f')+uaR(x,36.4,6,37.6,'rgba(30,18,12,.82)'):uaR(x,8,6,66,'#7a5330')+uaR(x+1.2,8,1.4,66,'#9c7044')+uaL(`M${x} 26h6M${x} 50h6`,'#4d331c',1)});
  s+=uaR(0,2,120,6,'#80582f')+uaR(0,2,120,1.6,'#a5753f')+uaL('M18 6h22M60 5.5h30','#5a3b1e',.7);
  return s;
}
const uaBulb=(x,y,on)=>uaL(`M${x} 6v${y-6}`,'#1c1814',.9)+uaR(x-1.2,y-1,2.4,2.4,'#3a332c')+uaE(x,y+3.6,2.3,2.8,on?'#ffe9a8':'#8b8674');
/* стены */
const UA_WALL={
  board:c=>uaR(5,7,110,67,c)+uaL('M17 7v67M29 7v67M41 7v67M53 7v67M65 7v67M77 7v67M89 7v67M101 7v67',sh(c,-20),1.1)+uaL('M20 20v9M44 40v12M83 14v8M96 48v10M32 58v8',sh(c,-14),.8),
  brick:c=>uaR(5,7,110,67,c)+uaL('M5 15h110M5 23h110M5 31h110M5 39h110M5 47h110M5 55h110M5 63h110M5 71h110M20 7v8M44 7v8M68 7v8M92 7v8M32 15v8M56 15v8M80 15v8M104 15v8M20 23v8M44 23v8M68 23v8M92 23v8M32 31v8M56 31v8M80 31v8M104 31v8M20 39v8M44 39v8M68 39v8M92 39v8M32 47v8M56 47v8M80 47v8M20 55v8M44 55v8M68 55v8M32 63v8M56 63v8',sh(c,-18),1),
  tile:c=>uaR(5,7,110,67,c)+uaL('M5 17h110M5 27h110M5 37h110M5 47h110M5 57h110M5 67h110M15 7v67M25 7v67M35 7v67M45 7v67M55 7v67M65 7v67M75 7v67M85 7v67M95 7v67M105 7v67',sh(c,-14),.7),
  slab:c=>uaR(5,7,110,67,c)+uaL('M5 30h110M5 53h110M42 7v23M80 7v23M24 30v23M62 30v23M100 30v23M42 53v21M80 53v21',sh(c,-14),1)+uaP('M28 7q2 14 5 0zM88 30q3 16 6 0z',sh(c,-10)),
  paint:(a,b)=>uaR(5,7,110,67,a)+uaR(5,42,110,32,b)+uaR(5,41,110,1.2,sh(b,-34)),
  earth:c=>uaR(5,7,110,67,c)+uaL('M12 18q8 3 15 0M44 12q9 4 18 0M30 36q10 4 20 1M10 52q9-4 17 0M84 14q8 3 14 0M58 60q10-3 18 1',sh(c,-16),1.8)+uaL('M20 28h4M50 24h5M70 40h4M14 64h5M100 34h5',sh(c,20),1.8)
};
const uaGear=(x,y,q,c,k,n)=>{n=n||8;const a=[];for(let i=0;i<n/2;i++)a.push(`<path d="M${-q*.18} ${-q}h${q*.36}v${q*2}h${-q*.36}z" transform="rotate(${360/n*i})"/>`);return `<g transform="translate(${x} ${y})"><g class="ua-gear" fill="${c}"${k||''}>${a.join('')}<circle r="${uaN(q*.76)}"/><circle r="${uaN(q*.3)}" fill="${sh(c,-60)}"/><circle cy="${uaN(-q*.52)}" r="${uaN(q*.11)}" fill="${sh(c,-60)}"/><circle cy="${uaN(q*.52)}" r="${uaN(q*.11)}" fill="${sh(c,-60)}"/></g></g>`};
const uaFire=(x,y,w,h,k)=>`<g class="ua-fire"${k||''}>`+uaP(`M${uaN(x-w/2)} ${y}q-1-${uaN(h*.45)} ${uaN(w*.22)}-${uaN(h*.7)} ${uaN(w*.08)} ${uaN(h*.2)} ${uaN(w*.18)} ${uaN(h*.2)}-.5-${uaN(h*.35)} ${uaN(w*.16)}-${uaN(h*.5)} 0 ${uaN(h*.35)} ${uaN(w*.2)} ${uaN(h*.42)} ${uaN(w*.1)}-.5 ${uaN(w*.1)}-${uaN(h*.2)} ${uaN(w*.25)} ${uaN(h*.3)} ${uaN(w*.14)} ${uaN(h*.78)}z`,'#ff8a2e')+uaP(`M${uaN(x-w*.28)} ${y}q0-${uaN(h*.35)} ${uaN(w*.24)}-${uaN(h*.6)} ${uaN(w*.36)} ${uaN(h*.25)} ${uaN(w*.32)} ${uaN(h*.6)}z`,'#ffe08a')+'</g>';
const uaGauge=(x,y,q,a)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="#efe6cf" stroke="#2c2a2a" stroke-width="1.1"/>`+uaL(`M${x} ${y}l${uaN(q*.62*Math.cos(a))} ${uaN(q*.62*Math.sin(a))}`,'#c93a2a',.9);
const uaJars=(x,y,n,st)=>{let s='';const c=['#b5452f','#5f8f45','#d49a3a','#8a4a7a','#c9b27a'];for(let i=0;i<n;i++){const q=x+i*st;s+=uaR(q,y-7,5,7,c[(i*3+x)%5],1)+uaR(q+.3,y-8.6,4.4,1.9,'#d8d2c2',.5)+uaR(q+1,y-6,1,4.5,'rgba(255,255,255,.4)')}return s};
const uaBox=(x,y,w,h,c)=>uaR(x,y,w,h,c)+uaL(`M${x} ${y+h/2}h${w}M${x+2} ${y}v${h}M${x+w-2} ${y}v${h}`,sh(c,-34),1);
const uaShroom=(x,y,q,c,st)=>uaP(`M${x-q*.22} ${y}l.3-${uaN(q*.9)}h${uaN(q*.36)}l.3 ${uaN(q*.9)}z`,st||'#eadfc6')+uaP(`M${uaN(x-q*.75)} ${uaN(y-q*.75)}q${uaN(q*.05)}-${uaN(q*.85)} ${uaN(q*.75)}-${uaN(q*.85)}t${uaN(q*.75)} ${uaN(q*.85)}q-${uaN(q*.75)} ${uaN(q*.3)}-${uaN(q*1.5)} 0z`,c);
/* грядка грибов разом: ножки одним путём, шляпки — по цветам */
const uaBed=(L,M,st)=>{const c={};let a='';L.forEach(([x,y,q,m])=>{const d=uaShroom(x,y,q,'').match(/d="[^"]+/g).map(v=>v.slice(3));a+=d[0];c[M[m]]=(c[M[m]]||'')+d[1]});return uaP(a,st||'#eadfc6')+Object.keys(c).map(k=>uaP(c[k],k)).join('')};
const uaDrop=(x,y,d,c,dl)=>`<path class="ua-drip" d="M${x} ${y}q1.7 2.7 0 3.7-1.7-1 0-3.7z" fill="${c||'#a8d8f0'}" style="--d:${d}px;animation-delay:-${dl||0}s"/>`;
/* ---- 12 комнат: (l — уровень 1..3, u — префикс id, on — свет) ----
   человек стоит в полосе x 20..52, пол y=74; ниже головы там ничего важного */
const UA_ROOM={
  workshop:(l,u)=>{
    let s=UA_WALL.board('#6f4b2b')+'~';
    s+=uaR(56,12,42,24,'#a87b48',1)+uaL('M57 13.5h40','#c79a62',1);
    s+=uaR(60,15,2.4,14,'#d9b483')+uaR(57.6,15,7.4,4,'#59636b',.8)+uaP('M69 16h15l-1 5-14 3z','#c3ccd0')+uaL('M69 24.5l14-3','#7b878d',.9,' stroke-dasharray="1 1"')+uaP('M66 15h4v9h-4z','#9a3f2c')+uaL('M90 16v14','#8c989e',2.4)+`<circle cx="90" cy="16.5" r="2.7" fill="none" stroke="#8c989e" stroke-width="1.8"/>`+uaL('M72 28h12','#c3ccd0',1.6)+uaR(84,26.8,5,2.4,'#d2632f',1)+uaL('M94 15v8M94 23l-2 8M94 23l2 8','#59636b',1.3);
    if(l<3)s+=uaL('M16 12v3M22 12v3','#4d331c',1.2)+uaR(12,11,34,1.6,'#a5753f')+`<circle cx="19" cy="20" r="5" fill="none" stroke="#c9b58c" stroke-width="1.9"/>`+uaR(29,13,13,12,'#efe4c4')+uaR(29,13,13,3.5,'#c93a2a')+uaL('M31 19h9M31 21.5h9M31 24h5','#8a7a62',.8,' stroke-dasharray="1.2 1"');
    s+=uaR(54,50,60,4.5,'#c08a50')+uaR(54,53.5,60,1.4,'#80552c')+uaR(57,55,4,19,'#8a5f35')+uaR(107,55,4,19,'#8a5f35')+uaR(61,66,46,2.4,'#8a5f35')+uaR(86,55,18,8,'#a4733f')+uaR(93,58,4,1.6,'#e3c07a')+uaBox(64,57,12,9,'#b48c58');
    s+=uaR(56,44,9,3,'#4d6b85')+uaR(57,41,3,6,'#5f83a2')+uaR(65,41,3,6,'#5f83a2')+uaR(59,47,5,3,'#3d566b')+uaL('M68 44h5','#c3ccd0',1.2)+uaR(76,48,20,2,'#e0b980')+uaP('M62 74q3-3 6-1t6-1 5 2z','#e3c08a');
    if(l>1){s+=uaR(100,46,11,4,'#4b565d',.8)+uaR(106,20,3.6,26,'#6b7a83')+uaR(97,20,14,9,'#4f8a78',1.5)+uaR(100,29,3,7,'#c3ccd0')+uaL('M101.5 36v8','#e4ecef',1.1)+uaR(98.5,22.5,3,3,'#e6d9a8')+uaL('M97 24l-6 5','#2c2a2a',1.4)+uaE(90.6,29.4,1.4,1.4,'#c93a2a')+uaGear(86,43,6,'#b98d3c')+uaR(84.8,43,2.4,7,'#5e4a2a')+uaR(77,68,12,6,'#5d7f4e',1)+uaL('M80 68v-2.5h6v2.5','#3e5735',1.3)}
    if(l>2){s+=uaL('M10 15h46','#59636b',2.2)+uaGear(18,16,7,'#8c989e')+uaGear(31.5,16,6,'#b98d3c',' style="animation-direction:reverse"')+uaR(42,11,3,9,'#80552c')+uaR(70,37,9,11,'#d2632f',1)+uaR(71.5,39,6,5,'#ffcf6a',.8)+`<path class="ua-glow" d="M71.5 39h6v5h-6z" fill="#fff1b8"/>`+uaL('M73 37v-3h3v3','#59636b',1.3)+uaP('M8 74V52l3-3 3 3v22z','#d9b483')+uaL('M11 50v24','#a87b48',.8)}
    return s},
  storage:(l,u)=>{
    let s=UA_WALL.brick('#6b4f44')+'~';
    const rack=(x,w)=>uaR(x,14,2,60,'#5d7f8c')+uaR(x+w-2,14,2,60,'#5d7f8c')+[30,46,62].map(y=>uaR(x-.5,y,w+1,2,'#7fa3b0')).join('');
    s+=rack(84,29)+uaJars(87,30,4,6)+uaBox(87,36,10,10,'#b98a52')+uaBox(99,33,11,13,'#a3753f')+uaR(87,54,9,8,'#7c8c4e',1)+uaE(91.5,54,4.5,1.3,'#a3b36c')+uaR(98,53,9,9,'#9b4f3a',1)+uaE(102.5,53,4.5,1.3,'#c77560')+uaBox(88,65,20,9,'#8f6a3c');
    if(l<3)s+=uaR(24,12,15,14,'#a5753f',.8)+uaR(25.5,13.5,12,11.5,'#f4ecd6')+uaR(28.5,11,6,2.5,'#8c989e',.8)+uaL('M27.5 17h2M27.5 20h2M27.5 23h2','#5f8f45',1.3)+uaL('M31 17h5M31 20h4M31 23h5','#7d7058',.8);
    if(l<2)s+=uaBox(58,60,18,14,'#b98a52')+uaT(67,70,5,'ВЕРХ','#5c3d1c')+uaP('M60 60q-2-9 5-9l1-2h3l1 2q6 0 4 9z','#c9b58c');
    if(l>1)s+=rack(54,27)+uaJars(57,30,3,7)+uaR(57,37,20,9,'#c9b58c',4)+uaL('M57 41.5h20','#a18c60',.9)+uaP('M57 62q-1-9 3-10l1-2h3l1 2q5 1 4 10z','#d6c59c')+uaBox(70,53,8,9,'#8f6a3c')+uaBox(57,65,10,9,'#a3753f')+uaR(69,66,8,8,'#4d6b85',1)+uaE(73,66,4,1.2,'#7fa0bd')+uaR(86,9,12,5,'#b98a52')+uaR(57,8.5,9,5.5,'#8f6a3c');
    if(l>2)s+=uaL('M14 9h38','#3c332e',1.6)+uaL('M20 9v5M31 9v3M42 9v5','#c9b58c',.8)+`<g fill="#d08a3c"><circle cx="18.5" cy="16" r="2.7"/><circle cx="21.7" cy="17" r="2.7"/><circle cx="20" cy="20" r="2.7"/><circle cx="20.5" cy="23.5" r="2.4"/></g><g fill="#e9e0d0"><circle cx="41" cy="16" r="2.2"/><circle cx="43.3" cy="18" r="2.2"/><circle cx="41.5" cy="20.5" r="2.2"/></g>`+uaP('M28 12q3-1.5 6 0 2.5 8-1 13h-4q-3.5-5-1-13z','#a8493a')+uaL('M28 15l6 3M28 20l5 2','#e8c9a0',.8)+uaR(6,56,13,18,'#8a5f35',3)+uaL('M6 61h13M6 69h13','#59636b',1.6)+uaL('M12.5 56v18','#6d4826',.8)+uaL('M109 74V44M112 74l-3-6','#c93a2a',1.5)+uaE(110,72.5,1.9,1.9,'#23262b')+uaR(104,71,6,1.6,'#c93a2a');
    return s},
  greenhouse:(l,u)=>{
    let s=UA_WALL.earth('#2b4739')+uaR(5,7,110,67,'#c060d8" opacity=".13');
    s+=uaR(56,9,56,3,'#d7dde0',1)+uaR(57,12,54,1.8,'#ff9cf0')+uaP('M57 14h54l5 48H52z',`url(#${u}v)`,' class="ua-glow"');
    s+=uaR(54,62,59,12,'#8a5f35')+uaL('M54 68h59M68 62v12M84 62v12M99 62v12','#5f3f20',1.1)+uaR(55,60,57,3,'#3a2418');
    [61,75,89,103].forEach((x,i)=>{s+=l>1&&(i%3===0||l>2&&i===2)?'':uaE(x,57.5,6.3,4,'#4e9a45')+uaE(x,56,4.2,3,'#7cc462')+uaL(`M${x} 60v-5M${x-3} 57l3 2 3-2`,'#d5f0b4',.7)});
    s+=l<3?uaR(24,11,5,15,'#e9e2d2',2)+uaR(26,13,1,8,'#c93a2a')+uaE(26.5,22,1.6,1.6,'#c93a2a')+uaR(6.5,66,9,8,'#5d7f8c',1)+uaL('M15 72l5-6M7 66q-1-6 6-5','#5d7f8c',1.7):'';
    if(l>1){[63,106].forEach(x=>{s+=uaL(`M${x} 61V18`,'#d9c9a0',.7)+uaL(`M${x} 61q-4-9 1-16t-1-15 1-11`,'#5fae4e',1.7)+[[-4,50],[4,44],[-4,37],[4,30],[-3,24]].map(([a,b])=>uaE(x+a,b,3.3,1.9,'#5fae4e')).join('')+`<g fill="#e8503a"><circle cx="${x-3}" cy="54" r="2.1"/><circle cx="${x+3}" cy="50" r="2.3"/><circle cx="${x+2}" cy="37" r="1.9"/></g>`});s+=uaR(7,42,11,2,'#a5753f')+uaP('M9 42l-1-6h8l-1 6z','#c8643a')+uaL('M12 36v-6M12 33l-4-3M12 33l4-4','#7cc462',1.3)}
    if(l>2){s+=uaL('M20 15h34','#8fb4c2',1.7)+[24,36,48].map((x,i)=>uaL(`M${x} 15v2`,'#8fb4c2',1.2)+uaL(`M${x-4} 21l4-5 4 5`,'#d9c9a0',.6)+uaP(`M${x-5} 21h10l-1.5 4h-7z`,'#a5753f')+uaE(x-3,21,3,1.9,'#5fae4e')+uaE(x+3,20.5,3,1.9,'#7cc462')+`<circle cx="${x}" cy="22" r="1.3" fill="#e8503a"/>`+uaDrop(x+2,25,44,'#a8d8f0',i*.7)).join('')+uaR(83,50,12,11,'#b5563a',1)+uaR(82,49,14,2.5,'#cf7050',.6)+uaL('M89 49V33','#6d4826',1.8)+uaE(89,31,8.5,8,'#3f8a46')+uaE(87,28.5,5.5,4.5,'#5fae4e')+`<g fill="#ffd84a"><ellipse cx="84.5" cy="33" rx="1.9" ry="2.4"/><ellipse cx="92" cy="30" rx="1.9" ry="2.4"/><ellipse cx="89.5" cy="36" rx="1.9" ry="2.4"/></g>`}
    return s},
  generator:(l,u)=>{
    let s=UA_WALL.slab('#46535f')+'~';
    s+=uaL('M103 46V22h-14V8','#8b6a4e',4)+uaL('M101.5 46V20.5h-14V8','#b28c68',1.1);
    s+=uaR(66,68,47,6,'#2f353b')+uaR(66,68,47,1.5,'#e0b03a')+uaR(76,46,36,22,'#c06a2e',2)+uaR(76,46,36,4,'#e08a44',2)+uaL('M96 53v12M100 53v12M104 53v12M108 53v12','#7d3f18',1.8)+uaR(97,41,12,5,'#7d8a94',1);
    s+=`<circle cx="77" cy="57" r="11.5" fill="#262b31"/>`+uaGear(77,57,10,'#8c99a3','',10);
    s+=uaR(90,51,4,3,'#ffdf80')+uaR(84,32,13,12,'#6e7d73',1)+uaGauge(90.5,38,4,-2.2)+uaR(89,44,3,3,'#2f353b');
    s+=uaR(56,62,8,12,'#4e7a4a',1)+uaR(58,59.5,4,3,'#35552f')+uaL('M56.5 65h7','#7fae78',1);
    if(l<2)s+=uaR(22,13,24,11,'#d9b23a',1)+uaR(23.2,14.2,21.6,8.6,'#23262b',.6)+uaT(34,20,3.9,'НЕ СПАТЬ','#ffd84a')+uaL('M8 34v12M12 34v9','#1d2024',1.4)+uaR(6.5,30,8,5,'#6e7d73',.8);
    if(l>1){s+=uaR(17,24,36,2,'#8b6a4e')+[18,27,36,45].map((x,i)=>uaR(x,14,7.5,10,i%2?'#3f6f9a':'#37577a',.8)+uaR(x+1,12.5,1.6,1.8,'#c93a2a')+uaR(x+5,12.5,1.6,1.8,'#23262b')+uaR(x+1.2,17,5,3,'#dfe6ea')).join('')+uaL('M23.5 12.5q3-3 6 0M32.5 12.5q3-3 6 0M41.5 12.5q3-3 6 0M52 13q12-3 14 9t18 14','#1d2024',1.2)+`<circle class="ua-blink" cx="87" cy="47.8" r="1.2" fill="#7be08a"/>`}
    if(l>2){s+=uaR(54,30,14,24,'#39434c',1)+uaR(55.5,32,11,20,'#22282e')+[35,40,45,50].map(y=>uaR(56.5,y-1.5,9,2.4,'#c8803e',1)).join('')+uaR(56,26,2.5,4,'#e9e2d2')+uaR(63,26,2.5,4,'#e9e2d2')+`<path class="ua-blink" d="M57.5 26l2-3 1.5 2 3-3.5" stroke="#9fe4ff" stroke-width="1.3" fill="none"/>`+uaE(61,42,12,16,`url(#${u}w)`,' class="ua-glow"')+uaP('M103 25l7 0-3.5-7z','#ffcf3a',' transform="translate(1 3)"')+uaL('M108 22l-1.5 2.5h2l-1.5 2.5','#23262b',.9)+uaR(6,50,12,24,'#5d6872',1)+uaL('M8 54h8M8 58h8','#39434c',1.3)+uaGauge(12,66,3.5,-.7)+`<circle class="ua-blink" cx="9" cy="71.5" r="1" fill="#ffcf3a"/>`}
    return s},
  lab:(l,u)=>{
    let s=UA_WALL.tile('#6f9494')+'~';
    s+=uaR(54,52,60,3.5,'#e4e9e6')+uaR(54,55,60,1.2,'#9aa8a8')+uaR(57,56,22,18,'#c9d3d0')+uaR(96,56,15,18,'#c9d3d0')+uaL('M68 57v16M58 65h20M97 65h13','#8b9a9a',1)+uaR(63,60,3,1.2,'#59696b')+uaR(70,60,3,1.2,'#59696b');
    s+=uaP('M58 52l4.5-9v-6h4v6l4.5 9z','#d6f0ea',' opacity=".75"')+uaP('M59.8 49l2-4h5.4l2 4 1.2 3H58.4z','#4fc79a')+uaR(61.7,35.5,5.6,1.8,'#d6f0ea')+`<g fill="#c8ffe0"><circle class="ua-bub" cx="63" cy="48" r="1.1"/><circle class="ua-bub" cx="66" cy="49" r=".9"${uaDly(.9)}/><circle class="ua-bub" cx="64.5" cy="46" r=".8"${uaDly(1.5)}/></g>`;
    s+=uaL('M76 52v-9h12v9','#59696b',1.2)+uaE(82,37.5,5.5,5.5,'#d6f0ea',' opacity=".75"')+uaP('M76.7 38.5h10.6q-1 4.5-5.3 4.5t-5.3-4.5z','#d26ac0')+uaR(80.5,28,3,5,'#d6f0ea')+uaR(81,49,2,3,'#59696b')+uaFire(82,49,4,5)+uaL('M83.5 29.5q9-2 9 8t5 8','#d6f0ea',1.4);
    if(l<2)s+=uaR(20,11,24,16,'#efe9d4')+uaR(20,11,24,3,'#3f6f9a')+['#4fc79a','#d49a3a','#d26ac0','#c93a2a','#3f6f9a','#d49a3a','#4fc79a','#8a4a7a'].map((c,i)=>uaR(22+i%4*5.2,16+(i>>2)*5,4,4,c)).join('');
    if(l<3)s+=uaP('M100 52v-2h11v2zM107 50q4-7-1-11l-2 2q3 4 0 9z','#3a464c')+uaR(100,33,4,9,'#59696b',1,)+uaR(99,31,6,2.5,'#23292d')+uaR(99,45,8,1.6,'#23292d');
    if(l>1){s+=uaR(12,10,40,18,'#8a5f35')+uaR(13.5,11.5,37,15,'#2c4f45')+uaL('M17 16h9M17 19.5h6M17 23h11','#dfeee4',.8)+uaL('M31 25V14M31 25h16M31 22q5 1 7-3t8-5','#dfeee4',.9)+uaL('M40 23.5q-1.5-2.5 1-2.5h1q0-2.5 1.7-2.2t1.3 1.7l1.3.4-1.3.5q0 2.2-4 2.1z','#ffd84a',.7);
      s+=uaR(57,24,38,1.8,'#e4e9e6')+uaR(59,17,4,7,'#8a5a2c',1)+uaR(65,18,4,6,'#4fc79a',1)+uaR(71,16,5,8,'#d9e4e4',1)+uaR(72,19,3,2.4,'#c93a2a')+uaR(78,18,4,6,'#3f6f9a',1)+uaR(84,17,4,7,'#d49a3a',1)+uaR(90,19,3.5,5,'#8a4a7a',1)}
    if(l>2){s+=uaR(98,9,14,19,'#4a565b',1.5)+uaR(100,11,10,8,'#0f2a22',1)+`<path class="ua-blink" d="M100.5 15h2l1.2-3 1.6 5.5 1.3-2.5h3" stroke="#7bf0a8" stroke-width=".9" fill="none"/>`+uaE(102.5,23,1.3,1.3,'#e4e9e6')+uaE(107.5,23,1.3,1.3,'#c93a2a');
      s+=uaE(104,43,15,17,`url(#${u}w)`,' class="ua-glow"')+uaR(96,49.5,16,2.5,'#8a5f35')+uaCrystal(104,49.5,12,0)+uaCrystal(100.5,49.5,7,-18)+uaCrystal(107.5,49.5,8,16)+uaP('M97.5 49.5v-10q0-6.5 6.5-6.5t6.5 6.5v10z','rgba(220,244,250,.25)')+uaL('M99.5 47v-7q0-3 2-4.5','#fff',1,' opacity=".8"')+uaR(103,31,2,2.5,'#c9d3d0',1);
      s+=uaR(6,44,12,30,'#c9d3d0',1)+uaR(7.5,46,9,12,'#e8f4f2')+uaR(7.5,60,9,12,'#aebcba')+uaR(9,49,2.5,5,'#4fc79a')+uaR(12.5,50,2.5,4,'#d26ac0')+uaL('M8 54.5h8','#8b9a9a',.8)}
    return s},
  radio:(l,u)=>{
    let s=UA_WALL.board('#573c33')+'~';
    if(l<2)s+=uaE(32,18,6.5,6.5,'#8a5530')+uaE(32,18,5,5,'#efe4c4')+uaL('M32 18v-3.5M32 18l2.5 1.5','#23262b',.9);
    if(l<3)s+=uaR(60,12,50,22,'#7d2f38',1)+uaR(62,14,46,18,'#a34848')+uaL('M85 15l9 8-9 8-9-8zM68 17l5 6-5 6M102 17l-5 6 5 6','#f0cf88',1.2)+uaL('M60 34v2M66 34v2M72 34v2M78 34v2M84 34v2M90 34v2M96 34v2M102 34v2M109 34v2','#f0cf88',.8);
    if(l>2)s+=uaL('M71 30v24M60 21h22','#a87b48',1.6)+`<circle cx="71" cy="21" r="10.5" fill="none" stroke="#d9b483" stroke-width="2"/><circle cx="71" cy="21" r="7.5" fill="none" stroke="#c8803e" stroke-width="1"/>`;
    s+=uaR(56,54,57,3.5,'#a06a3c')+uaR(59,57.5,3.5,16.5,'#6d4526')+uaR(107,57.5,3.5,16.5,'#6d4526')+uaR(90,57.5,17,9,'#7d5230')+uaR(97,61,3,1.5,'#e3c07a');
    s+=uaR(78,36,33,18,'#8a5530',2)+uaR(80,38,29,14,'#3a2a22',1)+uaR(81.5,39.5,18,6,'#ffd98a',.8)+uaL('M84 41v3M87 41v2M90 41v3M93 41v2M96 41v3','#8a5530',.7)+uaR(91.3,39.5,1,6,'#c93a2a')+`<path class="ua-glow" d="M81.5 39.5h18v6h-18z" fill="#fff4c8"/>`+uaL('M82 47.5h16M82 49.5h16','#8a6a50',.9)+uaE(104.5,42.5,2.9,2.9,'#d9b483')+uaE(104.5,49,1.9,1.9,'#d9b483')+uaL('M104.5 42.5l1.5-2','#3a2a22',.9);
    s+=uaL('M66 54v-8','#8c989e',1.3)+uaE(66,43.5,2.9,3.8,'#c3ccd0')+uaL('M63.5 42.5h5M63.5 44.5h5','#59636b',.6)+uaR(63,52.6,6,1.5,'#59636b')+uaL('M71 53q-1-7 3-7t3 7','#23262b',1.5)+uaR(69.7,49.5,2.6,4.5,'#c93a2a',1)+uaR(75.5,49.5,2.6,4.5,'#c93a2a',1);
    if(l>1){s+=uaR(12,10,38,17,'#e6dcc0')+uaP('M12 10h38v17H12z','#cdd9c4',' opacity=".6"')+uaL('M13 21q8-6 15-2t21-5','#6fa3c4',1.7)+uaL('M24 15l13 7-3-9','#c93a2a',.8)+`<g fill="#c93a2a"><circle cx="24" cy="15" r="1.4"/><circle cx="37" cy="22" r="1.4"/><circle cx="34" cy="13" r="1.4"/></g>`;
      s+=uaR(57,60,29,12,'#6b7780',1)+uaGear(65,66,4.6,'#d9d2c0','',6)+uaGear(78,66,4.6,'#d9d2c0',uaDly(.5),6)+uaL('M69 69.5h5','#23262b',1.2)+uaR(56,72,31,2,'#4d331c')}
    if(l>2){s+=uaR(6,34,12,40,'#4a565b',1)+[39,50,61].map((y,i)=>uaR(7.5,y,9,8,'#2c363b')+`<circle class="ua-blink" cx="9.5" cy="${y+4}" r="1.2" fill="${['#7be08a','#ffcf3a','#ff6a4a'][i]}"${uaDly(i*.4)}/>`+uaL(`M12 ${y+3}h3.5M12 ${y+5}h3.5`,'#8c989e',.8)).join('');
      s+=uaR(86,12,24,8.5,'#2a1512',1.5)+`<g class="ua-glow">${uaT(98,18.4,6,'ЭФИР','#ff6a4a')}</g>`+uaR(86,24,24,8,'#e6dcc0')+uaL('M89 28h18','#7d7058',2,' stroke-dasharray="6 2"')}
    return s},
  bunk:(l,u)=>{
    let s=UA_WALL.board('#7a6148')+uaR(5,46,110,28,'#5f4934" opacity=".55')+'~';
    const bunk=(x,w,a,b)=>uaR(x,20,2.8,54,'#a5753f')+uaR(x+w-2.8,20,2.8,54,'#a5753f')+uaR(x,36,w,3,'#8a5f35')+uaR(x,60,w,3,'#8a5f35')+uaR(x+2.8,32,w-5.6,4.5,'#e9e2d2')+uaR(x+2.8,56,w-5.6,4.5,'#e9e2d2')+uaP(`M${x+12} 30.5h${w-15}v7q-3 2-6 0t-6 0-6 0-${w-33} 0z`,a)+uaP(`M${x+12} 54.5h${w-15}v7q-3 2-6 0t-6 0-6 0-${w-33} 0z`,b)+uaR(x+3.5,29,8,4,'#fff7e6',2)+uaR(x+3.5,53,8,4,'#fff7e6',2);
    s+=bunk(75,39,'#b5452f','#3f6f9a')+uaL('M97 31v7M103 31v7M91 31v7','#e8b25a',1.3)+uaL('M91 57h20M91 59.5h20','#cfe0ea',.9)+uaP('M104 63h9v3h-9z','#8a5f35')+uaR(82,69.5,11,4.5,'#6d4a35',1)+uaR(95,70.5,7,3.5,'#4a3a48',1.5);
    if(l<2)s+=uaR(24,12,18,13,'#a5753f')+uaR(25.5,13.5,15,10,'#8fc0d8')+uaP('M25.5 23.5l5-6 3 3 3-4.5 4 7.5z','#5f8f55')+uaE(37,16,1.3,1.3,'#fff3b8')+uaR(58,60,12,14,'#a5753f')+uaL('M58 66h12','#6d4826',1)+uaR(61,54,5,6,'#c3ccd0',.8)+uaL('M66 55.5q2.5 1 0 3','#c3ccd0',.9)+candle(67,60,4).replace('class="fl"','class="ua-fire"');
    if(l>1)s+=uaR(12,11,40,16,'#4e2f6b',1)+uaR(14,13,36,12,'#7d4f9a')+uaL('M32 14l7 5-7 5-7-5zM18 15l4 4-4 4M46 15l-4 4 4 4','#f0cf88',1.1)+uaL('M12 27v1.8M18 27v1.8M24 27v1.8M30 27v1.8M36 27v1.8M42 27v1.8M48 27v1.8M52 27v1.8','#f0cf88',.8)+uaR(56,58,15,16,'#a5753f')+uaL('M56 65.5h15','#6d4826',1)+uaE(63.5,62,1,1,'#f0cf88')+uaE(63.5,70,1,1,'#f0cf88')+uaR(61.8,50,1.5,8,'#59636b')+uaP('M57.5 50h10l-2-7h-6z','#ffb75a')+`<path class="ua-glow" d="M57.5 50h10l5 24h-20z" fill="rgba(255,205,120,.22)"/>`+uaE(68.5,55.5,2.4,2.4,'#e9e2d2')+uaL('M68.5 55.5v-1.5M68.5 55.5h1.2','#23262b',.6)+uaR(20,73,34,1.6,'#b5452f');
    if(l>2)s+=uaR(57,31,15,1.7,'#a5753f')+uaR(58,24,2,7,'#b5452f')+uaR(60.5,25,2,6,'#3f6f9a')+uaR(63,23.5,2.5,7.5,'#5f8f45')+uaR(66,25.5,4.5,5.5,'#d49a3a')+uaL('M8 12q12 8 22 0t22 0 22 0 22 0 18 0','#3a2a1c',.7)+[14,30,46,62,78,94,108].map((x,i)=>`<circle class="ua-blink" cx="${x}" cy="${i%2?12.5:15}" r="1.7" fill="${['#ff6a4a','#ffcf3a','#7be08a','#7fc4ff'][i%4]}"${uaDly(i*.35)}/>`).join('')+uaP('M9 74q-3-7 0-10t2-6h2q-1 3 2 6t0 10z','#c8803e')+uaR(11,42,2,16,'#6d4826')+uaE(12,67,1.6,1.6,'#3a2015')+uaR(10.3,40,3.4,3,'#3a2015')+cat(86,51.5,'#d08a3c',0);
    return s},
  tank:(l,u)=>{
    let s=UA_WALL.slab('#544b48')+'~';
    const tank=(x,w,t,c)=>{const m=x+w/2;return uaR(x+2,70,4,4,'#2c2a2a')+uaR(x+w-6,70,4,4,'#2c2a2a')+uaR(x,t+4,w,67-t,c,5)+uaE(m,t+6,w/2,4.5,sh(c,26))+uaR(x+2.5,t+9,2.6,56-t,sh(c,44),1.3)+uaR(x+w-5,t+8,5,58-t,sh(c,-26),2)+uaL(`M${x} ${t+18}h${w}M${x} 58h${w}`,sh(c,-36),1.8)+uaR(m-3.5,t+21,7,31-t+4,'#2a1a12',2)+uaR(m-2,t+28,4,26.5-t+3,'#ff9d3c',1.5)+`<path class="ua-glow" d="M${m-2} ${t+28}h4v${29.5-t}h-4z" fill="#ffe6b0"/>`};
    s+=uaL('M96 18V8M84 14H54V8','#a5552f',3.6)+uaL('M83 13H53','#cf7c4c',1);
    s+=tank(80,32,14,'#a8763c')+uaGauge(106,30,3.9,-1)+uaE(88.5,13.5,3.4,1.8,'#c93a2a')+uaL('M88.5 14v5','#59636b',1.6)+uaT(96,67.5,5.6,'БАК 1','#3a2412');
    if(l<3)s+=uaR(18,14,22,11,'#e9e2d2',.8)+uaL('M20 22q4-6 8-3t10-5','#c93a2a',1.1)+uaL('M20 16v7h18','#59636b',.8);
    if(l<2)s+=uaP('M56 74q0-12 5-13l1-2h4l1 2q5 1 5 13z','#d9cdb4')+uaT(64,70,4.4,'СОЛЬ','#7d6a48')+uaP('M70 74q2-3 5 0z','#f4eee0')+uaDrop(60,16,40,'#9fd0e6',.4);
    if(l>1)s+=tank(55,23,24,'#8d6a4c')+uaL('M66 28V14','#a5552f',3)+uaL('M78 62h3','#a5552f',3.6)+uaR(63.5,17,5,3,'#c93a2a',1)+uaDrop(72,16,52,'#9fd0e6',.4);
    if(l>2)s+=uaL('M10 13h40q3 0 3 2.5t-3 2.5H16q-3 0-3 2.5t3 2.5h37','#d2763c',2.4)+`<path class="ua-glow" d="M10 13h40q3 0 3 2.5t-3 2.5H16q-3 0-3 2.5t3 2.5h37" fill="none" stroke="#ffd08a" stroke-width="1.2"/>`+uaE(96,42,26,34,`url(#${u}w)`,' class="ua-glow"')+uaR(6,54,12,20,'#6b7780',1)+uaR(8,57,8,5,'#1d2a22')+`<path class="ua-blink" d="M9 60h2v1H9zM12 59h2v2h-2z" fill="#7be08a"/>`+uaE(9.5,67,1.3,1.3,'#c93a2a')+uaE(14.5,67,1.3,1.3,'#7be08a');
    return s},
  stove2:(l,u)=>{
    let s=UA_WALL.brick('#59362b')+'~';
    s+=uaL('M99 30V7','#3b3a3e',8)+uaL('M96.5 30V7','#5d5c62',1.6)+uaR(93.5,17,11,2.4,'#5d5c62');
    s+=uaR(77,30,37,44,'#a04e34',2)+uaR(75,28,41,4,'#c06a48',1)+uaL('M77 40h37M77 49h37M77 58h37M77 67h37M86 32v8M99 32v8M91 40v9M106 40v9M82 58v9M110 58v9','#743420',1.1)+uaP('M83 69V54q0-11 12-11t12 11v15z','#2a120c')+uaL('M83 69V54q0-11 12-11t12 11v15','#5d5c62',2)+uaE(95,60,17,17,`url(#${u}w)`,' class="ua-glow"')+uaFire(95,69,19,19)+uaL('M84 66h22M87 66v4M92 66v4M98 66v4M103 66v4','#1d1a1a',1.6)+uaR(82,70,26,4,'#5d5c62');
    if(l<3)s+=uaR(14,25,26,1.8,'#a5753f')+uaP('M18 25v-4q0-3 4-3t4 3v4z','#4d7a8c')+uaL('M18.5 20q3.5-6 7 0M26 21l3-2','#2c2a2a',1)+uaR(30.5,20.5,4,4.5,'#e9e2d2',.6)+uaR(35.5,19,3,6,'#b5452f',.6);
    if(l<3)s+=uaP('M54 74q3-9 9-9 4-4 8 1 5 1 6 8z','#1c1b20')+uaL('M58 70l3-2M65 68l3 1M69 72h3M62 73l2-2','#45444d',1.5)+uaL('M57 74l6-30','#b98a52',1.9)+uaP('M54 68h7l-1.5 7h-6z','#7d8a94')+uaL('M61 44h5','#b98a52',1.9);
    if(l>1)s+=uaR(80,13,16,15,'#6b7780',5)+uaR(80,18,16,2,'#4b565d')+uaL('M80 17H54V8','#a5552f',3.4)+uaL('M80 16H55','#cf7c4c',1)+uaGauge(88,23.5,3.6,-.6)+uaE(69,17,3.2,3.2,'none" stroke="#c93a2a" stroke-width="1.6')+uaL('M69 14v6M66 17h6','#c93a2a',.8)+uaR(106,12,6,16,'#4b565d',1)+`<circle class="ua-blink" cx="109" cy="16" r="1.4" fill="#ff6a4a"/>`;
    if(l>2)s+=uaL('M8 11h46','#59636b',2.4)+uaL('M30 11v5M26 18l4-3 4 3','#23262b',1.2)+uaP('M22 18h16l-3 9H25z','#7d6a4c')+uaP('M23 18q3-4 7-3t7 3z','#1c1b20')+uaL('M22 18h16','#a89468',1.4)+uaR(54,50,18,24,'#7d8a94',2)+uaR(54,50,18,3.5,'#a3b0b8',2)+uaR(57,57,12,10,'#1d1412',2)+uaFire(63,66.5,10,8,uaDly(.2))+uaL('M58.5 60h9M58.5 63h9','#4b565d',.9)+uaL('M63 50V32h-9V8','#59636b',3)+uaE(63,62,14,13,`url(#${u}w)`,' class="ua-glow"')+uaP('M6 74v-9h12v9z','#6d4826')+uaL('M6 65h12','#a5753f',1.8)+uaP('M7 65q3-5 6-3t4 3z','#1c1b20');
    return s},
  mushroom:(l,u)=>{
    let s=UA_WALL.earth('#34393f')+uaR(5,7,110,67,`url(#${u}m)`);
    const M=['#c98a5a','#d9b98c','#b5603f'];
    s+=uaR(80,20,2.4,54,'#7a5a3a')+uaR(110,20,2.4,54,'#7a5a3a')+[34,51,68].map(y=>uaR(79,y,34.5,3,'#94704a')).join('')+[34,51,68].map(y=>uaR(82.5,y-2.6,27.5,2.8,'#2a1d16')).join('')+uaBed([34,51,68].flatMap((y,j)=>[86,93,100,107].map((x,i)=>[x,y-2,5.5+(i*7+j*5)%4,(i+j)%3])),M);
    s+=uaP('M57 74q-1-9 3-9h12q4 0 3 9z','#6d5036')+uaBed([[62,66,7,2],[70,66,5,1]],M);
    if(l<3)s+=uaL('M36 7v5','#1c1814',1)+uaP('M30 16l3-5h6l3 5z','#4a565b')+uaE(36,16.5,3.5,1.6,'#a8ffe8')+uaP('M31 17h10l9 28H22z','rgba(140,240,220,.1)');
    if(l>1)s+=uaL('M58 7v10M71 7v10','#8f7a5a',1)+uaR(55,16,19,34,'#c9bfa4',5)+uaL('M58 22q6 3 13 0M57 32q8 3 15 0M58 42q6 3 13 0','#9a8f74',.9)+[[56,24],[72,28],[60,31],[68,41]].map(([x,y],i)=>uaE(x,y,4.5,2.3,i%2?'#d9d2c4':'#b9b0a8')+uaE(x,y+1.2,3.3,1.1,'#f4eee0')).join('')+uaR(6,58,12,16,'#7a5a3a')+uaR(5,57,14,2.4,'#94704a')+uaBed([[15,57,4.5,0],[10.5,57,6,2]],M)+uaDrop(77,9,60,'#bfe8f4',1);
    if(l>2)s+=uaE(35,18,20,13,`url(#${u}t)`,' class="ua-glow"')+uaR(12,25,42,2,'#94704a')+uaBed([[22,25,9,0],[44,25,8,0],[33,25,10.5,1]],['#4fd0b8','#6fe8cc'],'#c8fff0')+`<g fill="#d8fff4"><circle cx="29.5" cy="15.5" r="1.1"/><circle cx="33.5" cy="12" r="1.2"/><circle cx="37" cy="15.5" r=".9"/><circle cx="21" cy="17.5" r=".9"/><circle cx="45" cy="18.5" r=".9"/></g><g fill="#a8ffe8">${[[25,38],[42,46],[68,60]].map(([x,y],i)=>`<circle class="ua-bub" cx="${x}" cy="${y}" r=".9"${uaDly(i*.5)}/>`).join('')}</g>`+uaR(98,9,13,8,'#e6dcc0')+uaT(104.5,14.9,5,'+14°','#8a3f2a');
    return s},
  medbay:(l,u)=>{
    let s=UA_WALL.paint('#c3cdc4','#5f9888')+'~';
    s+=uaR(90,12,20,20,'#f4f6f2',1)+uaL('M100 12v20','#b4c0bc',.9)+uaP('M97.8 16h4.4v3.8h3.8v4.4h-3.8V28h-4.4v-3.8H94v-4.4h3.8z','#d8402f')+uaR(90,32,20,1.2,'#9aa8a4');
    s+=uaR(72,56,41,6,'#e8ecea',2)+uaR(72,60,41,2.4,'#8a5a3a')+uaR(75,62,2,12,'#8b9a9e')+uaR(108,62,2,12,'#8b9a9e')+uaL('M76 70h33','#8b9a9e',1.2)+uaR(102,51,10,5.5,'#fff',2.4)+uaP('M74 55h26v4q-5 2.5-9 0t-9 0-8 0z','#7fb0d0')+uaL('M74 57h26','#cfe4f0',1);
    s+=uaR(56,62,11,12,'#e8ecea')+uaL('M56 68h11','#9aa8a4',1)+uaR(57,57,4,5,'#8a5a2c',1)+uaR(62,58.5,3.5,3.5,'#e9e2d2',.6)+uaR(57.8,55.6,2.4,1.6,'#23262b');
    if(l<2)s+=uaR(22,12,22,14,'#fbfaf2')+uaR(22,12,22,3.5,'#5f9888')+uaL('M25 18.5h9M25 21h7M25 23.5h8','#8b9a9e',.9)+uaE(39,20.5,2.6,2.6,'#e8b25a')+uaL('M37 25q2-3 4 0','#d8402f',1.2);
    if(l>1)s+=uaR(24,10,17,17,'#fbfaf2')+uaR(24,10,17,1.4,'#8a5f35')+uaT(32.5,17.5,6.5,'К','#23262b')+uaT(32.5,22,4,'Р Я','#23262b')+uaT(32.5,25.5,2.6,'к р я','#23262b')+uaL('M69 73V32M66 33.5h6M65 74h8','#a9b6ba',1.5)+uaR(64.5,34,5,8,'#e8f6fa',1.5)+uaR(64.5,37.5,5,4.5,'#e88a7a',1.2)+uaL('M67 42q-1 9 5 13','#d8a8a0',.8)+uaDrop(67,42,4,'#e88a7a',0)+uaR(6,34,12,40,'#e9efe9')+uaL('M6 34h12v40H6zM12 34v40','#8b9a9e',1.1)+uaL('M8 40q2 3 0 6t0 8 0 8M15 38q-2 4 0 8t0 9 0 8','#b9cbc6',1);
    if(l>2)s+=uaL('M80 8v8l8 6','#8b9a9e',1.8)+uaP('M76 20l12-1 5 8-20 2z','#8fa3a8',' transform="rotate(-6 84 24)"')+uaP('M74 28l18-2 14 28H72z',`url(#${u}q)`,' class="ua-glow"')+uaR(44,14,11,11,'#e8f0f2',5.5)+uaR(45.5,15.5,8,8,'#6a7ae8',4)+`<circle class="ua-glow" cx="49.5" cy="19.5" r="4" fill="#c8b0ff"/>`+uaR(56,49,11,7,'#b9c6ca',1)+uaR(55.5,47.6,12,1.8,'#8b9a9e',.8)+`<g fill="#fff"><circle class="ua-bub" cx="59" cy="47" r="1"/><circle class="ua-bub" cx="63" cy="47" r="1.2"${uaDly(.8)}/></g>`+uaL('M57 52.5h5','#d8402f',1)+uaR(56,55.7,11,6,'#e8ecea')+uaL('M56 58.5h11','#9aa8a4',.8);
    return s},
  club:(l,u)=>{
    let s=UA_WALL.paint('#8f2f35','#6d4326')+uaL('M16 43v31M28 43v31M40 43v31M52 43v31M64 43v31M76 43v31M88 43v31M100 43v31','#54321b',1.2)+'~';
    s+=uaR(58,10,52,10,'#d9443a',1)+uaL('M59.5 11.5h49v7h-49z','#ffd98a',.7)+uaT(84,17.4,6.6,'НАШ УГОЛОК','#ffe9b8')+uaP('M58 20l3 4 3-4zM104 20l3 4 3-4z','#d9443a');
    s+=uaR(80,56,30,3,'#b98048')+uaR(94,59,3,13,'#80552c')+uaR(88,72,15,2,'#80552c')+uaP('M91 55v-1.5h8V55zM90 45q0-4 5-4t5 4-1.5 6.5h-7Q90 49 90 45z','#e0a93a')+uaP('M91.5 45q0-2.6 2.5-3','none',' stroke="#fff3c8" stroke-width="1"')+uaR(93,38,4,3,'#b98028')+uaP('M92 38q0-4 3-4t3 4z','#e9e2d2')+uaL('M100 47h3v2','#b98028',1.3)+uaR(92,53,6,2.6,'#b98028')+uaR(82,52.5,4,3.5,'#e9e2d2',1)+uaR(103,53,4.5,3,'#c8643a',1)+`<path class="ua-bub" d="M95 33q-1.5-2 0-4" stroke="#fff" stroke-width="1" fill="none"/>`;
    if(l<2)s+=uaP('M14 12h24l-5 6 5 6H14z','#e0a93a')+uaT(24,20.5,6,'№13','#7d2c1c');
    s+=uaL('M82 74V60h-7V47M75 60v14M109 74V62h5V48','#c4945a',1.9);
    if(l>1)s+=uaR(54,46,18,28,'#4a2a1c',1)+uaR(53,44,20,3,'#6b3f28')+uaR(52,57,8,3,'#6b3f28')+uaR(54,55,18,3,'#fbf6e6')+uaL('M56.5 55v2M58.5 55v2M61.5 55v2M63.5 55v2M65.5 55v2M68.5 55v2','#1d1412',1)+uaR(57,48,12,5,'#e9e2d2')+uaL('M58 49.5h10M58 51.5h10','#8a7a6a',.5)+uaR(16,11,34,16,'#efe4c4')+uaT(33,16,4.4,'СКВОЗНЯК','#c93a2a')+uaR(18,18,9,7,'#8fa9a0')+uaL('M29.5 19h8M29.5 21h8M29.5 23h6M40 19h8M40 21h6M40 23h8','#7d7058',.7);
    if(l>2)s+=uaR(56,40.5,9,3.5,'#80552c')+uaL('M63 41v-2.5q0-3 3-4.5','#a8741f',1.7)+uaP('M65 35.5q3.5-1 4-8.5l6.5 8q-5 2-9.5 2z','#e0a93a')+`<ellipse cx="72.2" cy="31" rx="5.2" ry="2.5" transform="rotate(51 72.2 31)" fill="#8a5a18"/><ellipse cx="72.2" cy="31" rx="5.2" ry="2.5" transform="rotate(51 72.2 31)" fill="none" stroke="#ffd27a" stroke-width=".9"/>`+uaR(55.5,43.2,10,.9,'#1d1412')+uaR(7,52,11,22,'#d8d2c4')+uaR(5.5,50.5,14,2.5,'#efeade')+uaP('M7.5 50.5q-2-6 2.5-6h2q-.5-5 3-5t3 4l2.5 1-2.5 1.2q0 4.8-3 4.8z','#f7f3ea')+uaE(15.7,42.7,.6,.6,'#59636b')+uaT(12.5,64,5,'13','#8a8272')+uaL('M78 20v3','#c3ccd0',.8)+`<circle cx="78" cy="27" r="4.6" fill="#aebfca"/>`+uaL('M73.6 25.5h8.8M73.6 28.5h8.8M76.5 22.7v8.6M79.5 22.7v8.6','#6b7c88',.6)+`<g fill="#fff3b8">${[[66,30],[88,28],[100,30],[112,38],[56,30],[46,34],[90,36]].map(([x,y],i)=>`<circle class="ua-blink" cx="${x}" cy="${y}" r="1.2"${uaDly(i*.3)}/>`).join('')}</g>`;
    return s}
};
const UA_LAMP={workshop:[46,17],storage:[46,20],greenhouse:0,generator:[60,14],lab:[54,14],radio:[54,16],bunk:[62,13],tank:[46,26],stove2:[46,20],mushroom:0,medbay:[60,14],club:[53,15]};
/* cell={t,room,lvl,x,y}; o={seed,known,lit,open,keys:0..3,nb:{l,r,u,d}} — nb: сосед того же рода (вода к воде, комната к комнате) */
function underCellSVG(cell,o){
  o=o||{};const x=cell.x|0,y=clamp(cell.y|0,0,5),t=cell.t||'soil',r=mulberry(hstr((o.seed||1)+':'+x+':'+y)),u='ua'+(++uaUID),nb=o.nb||null,hid=o.known===false,on=o.lit!==false;
  const big=t==='room'||t==='open'||t==='gate',busy=!hid&&t!=='soil'&&t!=='clay';
  let s=big&&!hid?`<linearGradient id="${u}s" x2="0" y2="1"><stop stop-color="${UA_SOIL[y]}"/><stop offset="1" stop-color="${UA_SOIL[y+1]}"/></linearGradient>`+uaR(0,0,120,80,`url(#${u}s)`):uaDirt(y,x,r,u,busy?'busy':'',!hid&&t==='clay'?uaP(uaBlob(r,nb,1),sh('#66442f',-y*7))+uaP(uaBlob(r,nb,4),sh('#7a4e33',-y*8)):''),c=UA_SOIL[y],ar=big&&!hid?'xMidYMid slice':'none';
  if(hid)s+=uaHint(t,r,u,c);
  else if(t==='clay'){
    // глина: рыжая толща под теми же слоями, усадочные трещины и комки посветлее
    const k=sh('#7a4e33',-y*8);
    s+=uaL('M20 14l5 6-3 7 6 5M25 20l7-1M64 30l-4 7 5 6-3 8M65 43l8 2M98 12l-3 7 5 5M92 52l6 5-2 8M40 58l4 5-3 6M44 63l6-1',sh(k,-34),1.3,' stroke-linejoin="round"')+uaL('M36 18h9M78 22h7M48 47h8M82 40h9M24 44h7M66 66h8M104 36h5',sh(k,30),2.4,' stroke-linecap="round" opacity=".8"')+uaP('M48 28l6-3 5 3-2 5-7 1zM100 68l5-4 5 3-2 4zM10 60l5-3 4 3-3 4z',sh(k,-18));
  }else if(t==='rock'){
    // плита трещиноватой породы: глыбы впритык, швы забиты тёмной крошкой
    const b=['#77736d','#6a6662','#827d74','#625f5d'],J=()=>uaN(r()*2.4),m=[36+r()*14,30+r()*20,44+r()*12],h=38+Math.floor(r()*8)-4;
    s+=uaP(uaBlob(r,nb,-1),sh('#38312c',-y*3));
    [[0,m[0],0,h],[m[0],82+r()*6-3,0,h-5],[0,m[1],h,80],[m[1],m[1]+m[2],h-4,80]].concat([[0,0,0,0]]).forEach(([A,Z,T,B],i,L)=>{
      if(i===4){A=Math.max(L[1][1],L[3][1])-4;Z=120;T=0;B=80}
      A=uaN(A+1);Z=uaN(Z-1);T+=2;B-=2;const f=sh(b[Math.floor(r()*4)],-y*6),q=uaN(4+r()*7),e=uaN(4+r()*7),c1=uaN(3+r()*6);
      s+=uaP(`M${uaN(A+q)} ${T+J()}L${uaN(Z-e)} ${T+J()} ${uaN(Z-J())} ${uaN(T+e)} ${uaN(Z-J())} ${uaN(B-c1)} ${uaN(Z-c1)} ${uaN(B-J())} ${uaN(A+e)} ${uaN(B-J())} ${uaN(A+J())} ${uaN(B-e)} ${uaN(A+J())} ${uaN(T+q)}z`,f)+uaP(`M${uaN(A+q+1)} ${T+4}L${uaN(Z-e-2)} ${T+4.5} ${uaN(Z-e-7)} ${T+9} ${uaN(A+q-1)} ${T+11}z`,sh(f,22))+uaP(`M${uaN(Z-3)} ${uaN(T+e+4)}v${uaN(B-T-e-c1-8)}l-${uaN(c1+3)} 6-2-7z`,sh(f,-16))+uaL(`M${uaN(A+(Z-A)*(.25+r()*.3))} ${uaN(T+15+r()*6)}l5 4-2 6 5 4`,sh(f,-34),1.2)});
    if(r()<.5){const q=uaN(24+r()*66);s+=uaL(`M${q} 34l6 4 3-2 7 5`,'#e4d6b4',1.6)+uaL(`M${q+3} 40l5 2`,'#e4d6b4',1.1)}
  }else if(t==='water'){
    s+=uaP(uaBlob(r,nb,6),sh(c,-24))+uaP(uaBlob(r,nb,9),'#0d1b26')+`<linearGradient id="${u}w" x2="0" y2="1"><stop stop-color="#4fa6c4"/><stop offset="1" stop-color="#17425f"/></linearGradient>`+uaP(uaBlob(r,nb,10,37),`url(#${u}w)`);
    const l=nb&&nb.l?0:11,q=nb&&nb.r?120:109;
    s+=uaL(`M${l} 37.5H${q}`,'#c4ecf6',1.5)+uaL('M26 45q5-2.5 10 0t10 0M62 51q5-2.5 10 0t10 0M36 60q4-2 8 0t8 0M82 43h10','#a8dcec',1.2,' opacity=".6" stroke-linecap="round"');
    s+=uaP('M30 9l3 11 3-10zM52 8l2 8 3-8zM84 8l3 13 4-12z',sh(c,-14))+uaDrop(33,20,17,'#a8dcf0',r())+uaDrop(87,21,16,'#a8dcf0',1+r())+`<g fill="#d8f4fa"><circle class="ua-bub" cx="46" cy="62" r="1.3"/><circle class="ua-bub" cx="76" cy="60" r="1"${uaDly(1.1)}/></g>`;
    if(r()<.4)s+=`<g transform="translate(70 57)">`+uaP('M-7 0q6-5 12 0l4-3v6l-4-3q-6 5-12 0z','#e8b25a')+uaE(-4,-.6,.7,.7,'#23262b')+'</g>';
  }else if(t==='void'){
    s+=uaP(uaBlob(r,nb,5),sh(c,-22))+uaP(uaBlob(r,nb,9),'#120d14')+uaP('M18 71q9-28 21-17t16-9 15 8 16-8 14 26z','#1f1722')+uaP('M22 11l5 17 5-17zM44 9l3 10 4-10zM70 9l5 21 6-21zM92 10l3 11 4-10z',sh(c,-12))+uaP('M22 11l5 17-1.5-17zM70 9l5 21-1.5-21z',sh(c,14))+uaP('M30 72l4-11 5 11zM56 73l5-17 6 17zM86 72l3-9 4 9z',sh(c,-8));
    s+=uaL('M16 58q10-4 18 0M80 56q10-3 22 1','#2e2430',2.2,' stroke-linecap="round"');
    if(r()<.55)s+=`<g class="ua-blink" fill="#ffe27a"><ellipse cx="47" cy="50" rx="1.5" ry="2"/><ellipse cx="53" cy="50" rx="1.5" ry="2"/></g>`;
    else s+=uaE(92,60,14,10,`url(#${u}t)`)+uaBed([[90,66,7,0],[97,66,4.5,1]],['#4fd0b8','#6fe8cc'],'#c8fff0')+uaRad(u+'t','#5fe8cc',.5);
  }else if(t==='cache'){
    s+=uaP(uaBlob(r,null,17),sh(c,-22))+uaP(uaBlob(r,null,20),'#1b1210')+uaRad(u+'w','#ffcf7a',.55)+uaE(60,46,42,27,`url(#${u}w)`,' class="ua-glow"')+uaR(34,64,52,2.5,'#6d4826')+UA_CACHE[Math.floor(r()*UA_CACHE.length)]()+`<g class="ua-blink" fill="#fff6d0"><path d="M84 30l1.2 3.3 3.3 1.2-3.3 1.2L84 39l-1.2-3.3-3.3-1.2 3.3-1.2z"/></g>`+uaL('M30 24q6 5 4 12M92 22q-3 5 0 9','#8a6a48',1.2);
  }else if(t==='tunnel'){
    // обжатая бетоном труба: стыкуется с соседним ходом по горизонтали
    s+=uaR(0,13,120,57,'#4b5052')+uaR(0,13,120,3,'#7b8284')+uaR(0,16,120,51,'#262a2e')+uaR(0,18,120,40,'#33393d')+uaL('M20 16v51M60 16v51M100 16v51','#565e62',4)+uaL('M18 16v51M58 16v51M98 16v51','#7b8284',1);
    s+=uaR(0,22,120,6,'#8a4a2e')+uaR(0,22.8,120,1.5,'#c47a50')+uaR(0,31,120,4,'#5d7f8c')+uaR(0,31.5,120,1,'#93b5c0')+uaR(36,20.5,4,9,'#6d3820')+uaR(84,20.5,4,9,'#6d3820')+uaR(72,29.5,3.5,7,'#3f5a66')+uaL('M0 40q30 6 60 0t60 0','#14171a',1.5);
    s+=uaR(0,58,120,9,'#3d4447')+uaR(0,61,120,1.6,'#9aa3a6')+uaL('M8 64h6M28 64h6M48 64h6M68 64h6M88 64h6M108 64h6','#6d4826',3)+uaT(40,54.5,8,'НИИТА','#7b8a90')+uaL('M74 52h14M85 49l4 3-4 3','#c9a13a',1.7);
    s+=uaRad(u+'w','#ffb866',.5)+uaE(60,30,36,26,`url(#${u}w)`,' class="ua-glow"')+uaR(56,16,8,3,'#7b8284')+uaE(60,20.5,3.4,2.4,'#ffe0a0')+uaDrop(94,35,22,'#a8d8f0',r()*2);
  }else if(t==='anom'){
    s+=uaRad(u+'w','#ff9a3c',.85)+uaR(0,0,120,80,`url(#${u}w)`)+`<g class="ua-glow">${uaE(60,42,34,22,`url(#${u}w)`)}</g>`+uaP('M34 52q-6-14 8-22t30-3 14 20-14 16-28 1z','#2a0f08')+uaP('M38 51q-4-11 7-17t24-2 11 15-11 12-22 2z','#7d2a10')+uaL('M24 24q-8 14-2 30M98 26q8 14 1 28M44 15q14-5 30 0M42 70q16 5 34 0','#ffb45e',1.6,' opacity=".55" stroke-linecap="round"');
    s+=uaCrystal(50,58,17,-20)+uaCrystal(71,58,15,18)+uaCrystal(60,60,25,2)+uaCrystal(43,55,9,-40)+uaCrystal(78,55,9,40)+`<g fill="#fff0c0">${[[50,32],[66,28],[74,38],[58,24]].map(([a,b],i)=>`<circle class="ua-bub" cx="${a}" cy="${b}" r="1.1"${uaDly(i*.6)}/>`).join('')}</g>`;
  }else if(t==='gate')s+=uaGate(u,o,nb);
  else if(t==='open')s+=uaOpen(r,u,y,nb,on);
  else if(t==='room'){
    const k=cell.room,l=clamp(cell.lvl||1,1,3),lamp=UA_LAMP[k],f=UA_ROOM[k];
    s+=uaRad(u+'l',k==='lab'||k==='medbay'?'#fff0c4':'#ffd07a',k==='lab'||k==='medbay'?.36:.5)+uaRad(u+'w','#ffa040',.6);
    if(k==='greenhouse')s+=`<linearGradient id="${u}v" x2="0" y2="1"><stop stop-color="#ff8cf0" stop-opacity=".42"/><stop offset="1" stop-color="#ff8cf0" stop-opacity="0"/></linearGradient>`;
    if(k==='mushroom')s+=uaRad(u+'m','#7ae0d0',.3)+uaRad(u+'t','#7affe0',.6);
    if(k==='medbay')s+=`<linearGradient id="${u}q" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    s+=(f?f(l,u):UA_WALL.board('#6b4a2e')+'~').replace('~',lamp&&on?uaE(lamp[0],lamp[1]+16,62,50,`url(#${u}l)`):'');
    if(lamp)s+=(on?uaE(lamp[0]+20,lamp[1]+24,60,46,`url(#${u}l)`,' opacity=".22"'):'')+uaBulb(lamp[0],lamp[1],on);
    s+=uaP('M5 7h110v4H5zM5 7h3v67H5zM112 7h3v67h-3z','rgba(20,8,4,.3)')+uaFrame(nb)+uaLadder(nb);
    if(!on)s+=uaR(0,0,120,80,'rgba(8,8,18,.55)');
  }
  if(!big&&!on)s+=uaR(0,0,120,80,'rgba(8,8,18,.3)');
  return `<svg class="ucsvg uc-${hid?'dark':t}" viewBox="0 0 120 80" preserveAspectRatio="${ar}" fill="none" aria-hidden="true">${uaPack(s)}</svg>`;
}
/* намёки на то, что скрыто в грунте */
function uaHint(t,r,u,c){
  const x=uaN(48+r()*24),y=uaN(34+r()*14);
  if(t==='clay')return uaP(uaBlob(r,null,22),'#93583a',' opacity=".22"')+uaL(`M${x-20} ${y}q10-4 20 0t18 0`,'#b87850',1.4,' opacity=".5"');
  if(t==='rock')return `<g opacity=".75">`+uaP(`M${x-14} ${y+4}l5-9 11-2 7 6-2 9-13 3z`,sh(c,26))+uaP(`M${x-7} ${y-3}l10-2 4 4-10 2z`,sh(c,46))+uaP(`M${x+16} ${y+14}l4-5 7 1 2 6-7 3z`,sh(c,22))+'</g>';
  if(t==='water')return uaE(x,y+4,34,20,'#2b4f63',' opacity=".35"')+uaE(x,y+6,20,11,'#2f6480',' opacity=".35"')+uaDrop(x-8,y-6,14,'#a8d8f0',r())+uaDrop(x+10,y-2,14,'#a8d8f0',1+r());
  if(t==='void')return uaL(`M${x-24} ${y-8}l9 6 6-3 8 8 9-2 7 7M${x-1} ${y+3}l-4 9M${x-9} ${y-5}l3-8`,'#150e0c',2.2,' stroke-linejoin="round" opacity=".85"')+uaL(`M${x-23} ${y-9}l9 6 6-3 8 8`,sh(c,30),.7,' opacity=".6"');
  if(t==='cache')return uaP(`M${x-9} ${y+7}l3-11 14 4-3 11z`,'#1a1210',' opacity=".55"')+uaP(`M${x-6} ${y+5}l2-8 9 2.5-2 8z`,'#8c6238',' opacity=".8"')+`<path class="ua-blink" d="M${x+7} ${y-9}l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" fill="#ffe9b0"/>`;
  if(t==='tunnel')return uaL(`M0 25H22l3 3M120 25H97l-3-2`,'#8a4a2e',5.5,' opacity=".8"')+uaL('M0 23.5H21M99 23.5h21','#c47a50',1.2,' opacity=".7"')+uaP(`M${x-10} ${y+8}h16l4 5-3 6h-18l-3-6z`,'#62696b',' opacity=".55"');
  if(t==='anom')return uaRad(u+'w','#ff9a3c',.5)+uaE(60,42,52,34,`url(#${u}w)`,' class="ua-glow"')+uaL(`M${x-9} ${y+3}l6-5 5 4 7-6`,'#ffb45e',1.1,' opacity=".75"');
  if(t==='gate')return uaP(`M${x-22} ${y+16}l2-24 12-6 26 2 3 22-9 8z`,'#6a7173',' opacity=".55"')+uaL(`M${x-14} ${y+12}a18 18 0 0 1 32-12`,'#a3adb0',3,' opacity=".7"')+`<g fill="#d0d8da" opacity=".7"><circle cx="${x-11}" cy="${y+3}" r="1.4"/><circle cx="${x-2}" cy="${y-5}" r="1.4"/><circle cx="${x+9}" cy="${y-6}" r="1.4"/></g>`;
  if(t==='open'||t==='room')return uaP(uaBlob(r,null,20),'#1b1210',' opacity=".35"');
  return '';
}
function uaOpen(r,u,y,nb,on){
  const n=nb||{},c=UA_SOIL[y],L=n.l?-2:6,q=n.r?122:114,j=()=>uaN(r()*4-2);
  const d=`M${L} 74V${uaN(46+j())}L${L+(n.l?0:3)} ${26+j()} ${L+(n.l?0:7)} ${n.l?10:15+j()}L30 ${8+j()} 52 ${7+j()} 76 ${8+j()} 96 ${7+j()} ${q-(n.r?0:7)} ${n.r?10:15+j()} ${q-(n.r?0:2)} ${28+j()} ${q} ${50+j()}V74z`;
  let s=uaRad(u+'l','#ffc56a',.62,' gradientUnits="userSpaceOnUse" cx="60" cy="32" r="62"')+uaP(d,sh(c,-24));
  s+=uaL('M24 24q9 4 17 0M52 34q10 4 20 0M28 50q8-4 16 0M76 24q8 4 15 0M74 56q10-4 18 0M44 64q8 3 14 0',sh(c,-36),2.2,' stroke-linecap="round"')+uaL('M34 32l5 6M60 48l5 6M86 38l5 6M46 20l4 5',sh(c,4),1.8,' stroke-linecap="round"')+uaE(70,22,2.6,1.8,sh(c,16))+uaE(36,58,3,2,sh(c,16));
  if(on)s+=uaP(d,`url(#${u}l)`);
  const lg=(x)=>uaR(x,14,6,60,'#8a6238',1)+uaR(x+1.2,14,1.5,60,'#b08a58')+uaL(`M${x} 30h6M${x+1} 52h4`,'#5a3d20',.9)+uaR(x-1.5,71.5,9,2.5,'#5a3d20');
  s+=lg(20)+lg(94)+uaR(12,9,96,6,'#96703f',2)+uaR(13,9.6,94,1.5,'#bd955e')+uaE(13,12,1.7,2.8,'#d2ac74')+uaE(107,12,1.7,2.8,'#d2ac74')+uaL('M26 24l8-9M94 24l-8-9','#8a6238',3.4)+uaBulb(60,18,on);
  s+=uaR(0,74,120,2.4,'#7d5832')+uaL('M18 74v2.4M44 74v2.4M72 74v2.4M100 74v2.4','#4d331c',.8);
  // кирка, ведро, отвал
  s+=uaP('M66 74q4-7 11-6t10 6z',sh(c,14))+uaP('M78 74v-9h9l-1.5 9z','#7d8a94')+uaL('M78 65q4.5-7 9 0','#59636b',1)+uaL('M90 74l-3-24','#b98a52',1.9)+uaL('M80 54q7-6 15-3','#a3adb0',2.3,' stroke-linecap="round"');
  return s+uaLadder(nb)+(on?'':uaR(0,0,120,80,'rgba(8,8,18,.55)'));
}
function uaGate(u,o,nb){
  const k=clamp(o.keys|0,0,3),op=!!o.open;
  let s=uaR(0,0,120,80,'#5a6164')+uaL('M0 26h22M98 26h22M0 54h20M100 54h20M34 0v10M86 0v10','#444a4d',1.3)+uaP('M0 0h120v3H0z','#7b8386')+uaP('M6 26q2 12 4 0zM106 54q2 12 4 0z','#454b4e');
  s+=uaR(0,74,120,6,'#d9b23a')+uaP('M0 80l6-6h8l-6 6zM16 80l6-6h8l-6 6zM32 80l6-6h8l-6 6zM48 80l6-6h8l-6 6zM64 80l6-6h8l-6 6zM80 80l6-6h8l-6 6zM96 80l6-6h8l-6 6zM112 80l6-6h2v6z','#23262b');
  s+=`<circle cx="62" cy="41" r="34" fill="#3a4043"/><circle cx="62" cy="41" r="34" fill="none" stroke="#8c979b" stroke-width="3"/>`;
  if(op){
    s+=`<radialGradient id="${u}g"><stop offset="0" stop-color="#fff2c8"/><stop offset=".35" stop-color="#ffb45e"/><stop offset="1" stop-color="#5a2312"/></radialGradient><circle cx="62" cy="41" r="29" fill="url(#${u}g)"/>`+[24,18,12.5,8].map((q,i)=>`<circle cx="62" cy="41" r="${q}" fill="none" stroke="#3a1a10" stroke-width="${uaN(2.2-i*.4)}" opacity="${uaN(.75-i*.12)}"/>`).join('')+uaL('M40 62L57 45M84 62L67 45','#3a1a10',1.6)+`<circle class="ua-glow" cx="62" cy="41" r="29" fill="url(#${u}g)" opacity=".4"/>`;
    s+=uaP('M34 9q-19 6-19 33t19 33q-7-14-7-33t7-33z','#9aa7ab')+uaP('M34 9q-24 4-25 33t25 33q-19-6-19-33T34 9z','#66737a')+`<g fill="#d6dee0"><circle cx="21" cy="24" r="1.3"/><circle cx="17.5" cy="42" r="1.3"/><circle cx="21" cy="60" r="1.3"/></g>`;
  }else{
    s+=`<circle cx="62" cy="41" r="29" fill="#7b898f"/><circle cx="62" cy="41" r="29" fill="none" stroke="#525d62" stroke-width="1.6"/><circle cx="62" cy="41" r="21" fill="#8f9da3"/>`+uaL('M44 29a22 22 0 0 1 30-7','#c3ced2',2,' stroke-linecap="round" opacity=".8"');
    let b='';for(let i=0;i<12;i++)b+=`<circle cx="${uaN(62+25*Math.cos(i*.5236))}" cy="${uaN(41+25*Math.sin(i*.5236))}" r="1.7"/>`;
    s+=`<g fill="#d6dee0">${b}</g>`+uaR(51,22.6,22,6.6,'#d9b23a',1)+uaT(62,27.8,5.4,'НИИТА','#23262b')+uaR(91,38,7,6,'#525d62')+uaR(26,38,7,6,'#525d62');
    s+=`<circle cx="62" cy="44" r="11.5" fill="none" stroke="#a8402c" stroke-width="3"/>`+uaL('M62 32.5v23M52 38.3l20 11.5M72 38.3l-20 11.5','#a8402c',2)+uaE(62,44,3.5,3.5,'#7d2c1c')+uaE(62,44,1.3,1.3,'#d9b8a8');
  }
  s+=uaR(100,12,15,30,'#2c3235',1.5)+[0,1,2].map(i=>`<circle${i<k||op?' class="ua-glow"':''} cx="107.5" cy="${18+i*9}" r="2.9" fill="${i<k||op?'#7bf0a0':'#7d2c1c'}" stroke="#8c979b" stroke-width=".9"/>`).join('');
  return s+(nb?uaLadder(nb):'');
}
/* ================= НЕБО ================= */
const SKY_PAL={
  day:{s:['#50708f','#93adc0','#d5d8d3'],far:'#8b9fb0',mid:'#64798d',mid2:'#74899b',near:'#3d4d60',near2:'#52647a',sn:'#e8eef2',sn2:'#c3d1dd',cl:'#e6ecf0',lit:'#ffdf9a',dim:'#4f6377',sm:'#eef2f4'},
  eve:{s:['#1d2650','#6d4470','#e88a52'],far:'#6f4a6c',mid:'#432f55',mid2:'#53395f',near:'#251a38',near2:'#382748',sn:'#b79ab4',sn2:'#83698f',cl:'#a8637a',lit:'#ffcf6a',dim:'#2f2142',sm:'#d9a59c'},
  night:{s:['#060b1a','#101f3f','#2a4468'],far:'#20345a',mid:'#142345',mid2:'#1b2d54',near:'#0a1226',near2:'#13203c',sn:'#6c86b0',sn2:'#425b86',cl:'#2b4068',lit:'#ffcb62',dim:'#0c1730',sm:'#4a6288'}
};
/* голое дерево: пара развилок по сиду */
function uaTree(x,y,h,r){
  let d='';const br=(a,b,l,an,k)=>{const e=a+l*Math.sin(an),f=b-l*Math.cos(an);d+=`M${uaN(a)} ${uaN(b)}L${uaN(e)} ${uaN(f)}`;if(k>0){br(e,f,l*(.62+r()*.16),an-.3-r()*.35,k-1);br(e,f,l*(.62+r()*.16),an+.3+r()*.35,k-1);if(k>1)br(a+(e-a)*.6,b+(f-b)*.6,l*.5,an+(r()<.5?-1:1)*.8,k-2)}};
  br(x,y,h*.36,r()*.16-.08,4);return d;
}
const uaFir=(x,y,h)=>`M${x} ${y-h}l${uaN(h*.17)} ${uaN(h*.36)}h-${uaN(h*.06)}l${uaN(h*.14)} ${uaN(h*.28)}h-${uaN(h*.08)}l${uaN(h*.15)} ${uaN(h*.36)}h-${uaN(h*.64)}l${uaN(h*.15)}-${uaN(h*.36)}h-${uaN(h*.08)}l${uaN(h*.14)}-${uaN(h*.28)}h-${uaN(h*.06)}z`;
/* силуэты районов: c — палитра, w(x,y,nx,ny,dx,dy,a,b) добавляет окна */
const SKY_FORM={
  barrack:(c,w,r,sm)=>{
    let f='';for(let x=-6;x<430;x+=9+r()*7)f+=uaFir(uaN(x),208,uaN(22+r()*20+(x<120?10:0)));
    let s=uaP(f,c.mid2);
    // водонапорная башня
    s+=uaP('M66 206l3-62h14l3 62z',c.mid)+uaP('M58 144v-30q18-9 36 0v30l-8 6H66z',c.mid)+uaP('M57 114l19-15 19 15z',c.sn2)+uaL('M58 124h36M58 134h36M69 160h15M68 180h17',c.dim,1.4);w(73,166,1,2,0,14,5,6);
    // бревенчатые дома с трубами
    [[112,54,40],[176,44,32],[262,60,38],[330,46,42]].forEach(([x,b,h],i)=>{const y=208-h*.5;s+=uaR(x,y,b,h*.5,c.mid)+uaP(`M${x-5} ${y}l${b/2+5}-${h*.62} ${b/2+5} ${h*.62}z`,c.mid)+uaP(`M${x-7} ${y+1}l${b/2+7}-${h*.72} ${b/2+7} ${h*.72}-5 0-${b/2+2}-${h*.6}-${b/2+2} ${h*.6}z`,c.sn)+uaR(x+b*.68,y-h*.66,6,h*.4,c.mid)+uaR(x+b*.68-1,y-h*.7,8,2.6,c.sn)+uaL(`M${x} ${y+6}h${b}M${x} ${y+12}h${b}`,c.dim,.8);w(x+7,y+5,Math.floor(b/14),1,14,0,7,8);s+=sm(x+b*.68+3,y-h*.72,.55)});
    // ЛЭП
    [[222,96],[398,82]].forEach(([x,t])=>{s+=uaL(`M${x-13} 208L${x-3} ${t+26}V${t}h6v26L${x+13} 208M${x-20} ${t+16}h40M${x-15} ${t+30}h30M${x-10} 180L${x+8} 158 ${x-5} 138 ${x+4} 120M${x+10} 180L${x-8} 158 ${x+5} 138 ${x-4} 120`,c.mid,1.5)});
    s+=uaL('M-10 132Q100 158 202 112Q310 150 378 98M418 98l20 8M-10 148Q110 172 207 126Q310 164 383 112',c.mid,.8);
    return s+uaL('M0 199h420M0 205h420','#0000',0)+uaP('M0 210v-10l4-4 4 4v10zM12 210v-10l4-4 4 4v10zM24 210v-10l4-4 4 4v10zM36 210v-10l4-4 4 4v10zM48 210v-10l4-4 4 4v10z',c.near2)+uaR(0,203,58,2,c.near2)},
  panel:(c,w)=>{
    const slab=(x,y,b,k,f)=>{let t=uaR(x,y,b,210-y,f)+uaR(x-1,y-3,b+2,4,c.sn2);let q='';for(let i=1;i<k;i++)q+=`M${x} ${uaN(y+(210-y)/k*i)}h${b}`;for(let i=1;i*16<b;i++)q+=`M${x+i*16} ${y}V210`;t+=uaL(q,c.dim,.7,' opacity=".7"');w(x+4,uaN(y+4),Math.floor(b/8),k,8,(210-y)/k,4,5.2);return t};
    let s=slab(196,98,64,11,c.mid2)+slab(-14,84,58,12,c.mid2)+slab(36,112,112,9,c.mid)+slab(372,92,60,11,c.mid2)+slab(252,134,132,7,c.mid);
    s+=[62,94,126].map(x=>uaR(x,104,10,6,c.mid)+uaR(x-1,102,12,2.5,c.sn)).join('')+[276,312,348].map(x=>uaR(x,126,9,6,c.mid)+uaR(x-1,124,11,2.5,c.sn)).join('');
    s+=uaL('M80 109V88M74 91h12M76 95h8M108 109V94M103 97h10M330 131v-22M324 112h12M326 116h8M228 95V74M222 77h12M224 81h8M20 81V64M14 67h12',c.mid,1.3);
    return s},
  stalin:(c,w,r)=>{
    let s='';
    // высотка со шпилем
    s+=uaP('M262 210V132h22v-34h14V68h10V46l5-34 5 34v22h10v30h14v34h22v78z',c.mid2)+uaP('M284 132v-6l5-5 5 5v6zM332 132v-6l5-5 5 5v6zM298 98v-5l4-4 4 4v5zM320 98v-5l4-4 4 4v5z',c.mid2)+uaR(261,130,24,3,c.sn2)+uaR(341,130,24,3,c.sn2)+uaR(283,96,16,2.5,c.sn2)+uaR(327,96,16,2.5,c.sn2)+uaR(306,66,14,2.5,c.sn2)+uaL('M313 12V4',c.sn2,1.5)+uaE(313,3.5,2.3,2.3,c.lit,' class="ua-blink"');
    w(266,138,2,8,8,9,3.6,5);w(346,138,2,8,8,9,3.6,5);w(288,104,6,11,9,9.5,3.6,5.5);w(301,74,3,3,9,8,3.6,4.5);w(310,51,1,2,0,8,5,4);
    // парадный квартал с аркой и башенкой
    s+=uaP('M-10 210v-90h28V98h6l14-22 14 22h6v22h92v90H118v-26q0-18-17-18t-17 18v26z',c.mid)+uaR(-10,118,29,3.5,c.sn)+uaR(57,118,94,3.5,c.sn)+uaR(18,96,40,3,c.sn)+uaP('M36 82l2-8 2 8z',c.sn)+uaL('M38 76V60',c.mid,1.8)+uaP('M38 60h9l-3 3 3 3h-9z',c.mid)+uaR(-10,134,160,1.8,c.dim)+uaR(-10,186,94,1.6,c.dim);
    s+=uaL('M62 134v52M68 134v52M124 134v52M130 134v52M136 134v52',c.mid2,2.2);w(-4,124,3,1,8,0,4,6);w(-4,140,3,5,8,14,4,8);w(26,103,3,1,9,0,5,8);w(24,140,4,5,9,14,4,8);w(74,140,6,2,8,13,4,8);w(141,140,1,5,0,14,4,8);w(62,124,10,1,8.5,0,4,6);
    s+=uaP('M372 210v-94h70v94z',c.mid)+uaR(370,113,70,3.5,c.sn)+uaP('M376 113v-8h8v8zM392 113v-8h8v8zM408 113v-8h8v8z',c.mid);w(378,124,5,6,9,14,4,8);
    return s},
  tower:(c,w)=>{
    const tw=(x,y,b,f)=>{const k=Math.round((208-y)/9);w(x+4,y+6,Math.floor((b-4)/7),k-1,7,9,3.6,5);return uaR(x,y,b,210-y,f)+uaR(x-1.5,y-3,b+3,3.5,c.sn2)+uaR(x+b*.3,y-10,b*.4,8,f)+uaR(x+b*.3-1,y-12,b*.4+2,2.5,c.sn2)+uaL(`M${x+b/2} ${y}V210`,c.dim,2)};
    let s=tw(-6,84,34,c.mid2)+tw(136,96,32,c.mid2)+tw(386,58,38,c.mid2)+tw(248,104,32,c.mid2)+tw(40,40,38,c.mid)+tw(92,70,36,c.mid)+tw(292,30,40,c.mid)+tw(342,76,36,c.mid);
    // телебашня
    s+=uaP('M203 210l5-112h6l5 112z',c.mid2)+uaP('M200 98h22l-4-12h-14zM202 86h18v-4h-18z',c.mid)+uaR(209,40,4,42,c.mid2)+uaR(210.2,12,1.6,30,c.mid2)+uaR(207,62,8,4,c.mid)+`<circle class="ua-blink" cx="211" cy="12" r="2.2" fill="#ff5a4a"/><circle class="ua-blink" cx="211" cy="60" r="1.6" fill="#ff5a4a" style="animation-delay:-.6s"/>`;
    // стройка
    s+=uaL('M174 210V52M180 210V52M174 200l6-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10M150 58h92M177 40l-26 18M177 40l58 18M177 52V38M226 58v26',c.mid,1.5)+uaR(149,58,10,8,c.mid)+uaR(220,84,12,5,c.mid);
    return s},
  elite:(c,w)=>{
    const lines=(x,y,b,k)=>{let q='';for(let i=1;i<k;i++)q+=`M${uaN(x+b/k*i)} ${y}V210`;return uaL(q,c.dim,.8,' opacity=".6"')};
    let s=uaP('M2 210V92l44-40v158z',c.mid)+lines(2,92,44,5)+uaP('M2 92l44-40v8L2 100z',c.sn2)+uaP('M46 52l16 12v146H46z',c.mid2);w(6,106,5,11,8,9,5,4);
    s+=uaP('M84 210V78q0-34 40-46v178z',c.mid2)+uaP('M84 78q0-34 40-46v5q-36 12-40 41z',c.sn2)+uaL('M84 100q22-14 40-16M84 124q22-12 40-13M84 148q22-9 40-10M84 172q22-6 40-6',c.dim,1.1);w(89,88,4,13,8.5,9,5,4);
    s+=uaP('M280 210V40l14-8h22l14 8v170z',c.mid)+uaP('M280 40l14-8h22l14 8v4l-14-8h-22l-14 8z',c.sn2)+lines(280,42,50,6);w(284,50,5,16,9.2,9.5,5.4,4);
    s+=uaP('M352 210V62l12-8h20l12 8v148z',c.mid)+uaP('M352 62l12-8h20l12 8v4l-12-8h-20l-12 8z',c.sn2)+lines(352,64,44,5);w(356,70,4,14,10,9.5,5.4,4);
    s+=uaR(329,104,24,9,c.mid2)+uaR(329,102,24,2.5,c.sn2)+uaL('M333 105v7M339 105v7M345 105v7',c.lit,1.4,' opacity=".7"')+uaL('M305 32V12M374 54V38M46 52V34',c.mid,1.6)+['305 12','374 38','46 34'].map((p,i)=>`<circle class="ua-blink" cx="${p.split(' ')[0]}" cy="${p.split(' ')[1]}" r="1.9" fill="#ff5a4a"${uaDly(i*.5)}/>`).join('');
    // купол зимнего сада и рекламный щит без рекламы
    s+=uaP('M140 210q0-40 46-40t46 40z',c.mid2)+uaL('M140 210q0-40 46-40t46 40M163 210q0-34 23-40 23 6 23 40M186 170v40M146 192h80',c.dim,1.2)+uaP('M150 184q12-14 36-14t36 14q-14-9-36-9t-36 9z',c.sn2)+uaL('M250 210v-50M262 210v-50',c.near2,2)+uaR(236,138,40,24,c.near2)+uaR(238,140,36,20,c.mid2)+uaR(235,135.5,42,3,c.sn);
    return s}
};
function skyScene(o){
  o=o||{};const ph=SKY_PAL[o.phase]?o.phase:'night',form=SKY_FORM[o.form]?o.form:'panel',we=o.weather||'normal',act=clamp(o.act||1,1,3),tr=o.truth||null,r=mulberry(hstr((o.seed||1)+':sky:'+form)),u='sk'+(++uaUID),c={...SKY_PAL[ph]},night=ph==='night',day=ph==='day';
  let sk=c.s.slice();
  if(we==='mild')sk=[sh(sk[0],14),sh(sk[1],10),day?'#e6dcc6':ph==='eve'?'#f0a868':'#4a5570'];
  if(we==='spiky')sk=[sh(sk[0],-10),day?'#7fa6c8':ph==='eve'?'#4a4a86':'#12305c',day?'#cfe6f2':ph==='eve'?'#c987a0':'#3f74a0'];
  if(we==='anomaly')sk=[day?'#3f5570':'#0b1030',day?'#7d8fa8':ph==='eve'?'#4d3a78':'#1c2a5c',day?'#c9b6c0':ph==='eve'?'#d9737a':'#4a3a78'];
  let s=`<defs><linearGradient id="${u}a" x2="0" y2="1"><stop stop-color="${sk[0]}"/><stop offset=".5" stop-color="${sk[1]}"/><stop offset=".84" stop-color="${sk[2]}"/></linearGradient><linearGradient id="${u}h" x2="0" y2="1"><stop stop-color="${sk[2]}" stop-opacity="0"/><stop offset="1" stop-color="${sk[2]}" stop-opacity=".62"/></linearGradient><linearGradient id="${u}n" x2="0" y2="1"><stop stop-color="${c.sn}"/><stop offset="1" stop-color="${c.sn2}"/></linearGradient>${uaRad(u+'g',day?'#fff6df':ph==='eve'?'#ffcf8a':'#cfe0ff',.75)}${uaRad(u+'r',tr==='heart'?'#ff5a3a':'#ffb45e',.75)}</defs>`+uaR(0,0,420,260,`url(#${u}a)`);
  // звёзды: в погасшем городе их втрое больше
  if(!day){let a='',b='';const n=(night?40:12)*(act===3?2.4:1);for(let i=0;i<n;i++){const q=`M${uaN(r()*420)} ${uaN(r()*(night?150:80))}h.01`;if(i%5)a+=q;else b+=q}s+=uaL(a,'#dfe9ff',1.1,' stroke-linecap="round" opacity=".75"')+uaL(b,'#fff',1.9,' stroke-linecap="round" class="ua-blink"')}
  // светило
  const lx=day?uaN(120+r()*40):ph==='eve'?uaN(236+r()*20):uaN(140+r()*30),ly=day?58:ph==='eve'?150:46;
  s+=uaE(lx,ly,day?70:ph==='eve'?110:52,day?70:ph==='eve'?70:52,`url(#${u}g)`);
  if(ph!=='night')s+=`<circle cx="${lx}" cy="${ly}" r="${day?13:17}" fill="${day?'#fffaf0':'#ffd694'}" opacity="${we==='mild'?.6:.9}"/>`;
  else s+=`<circle cx="${lx}" cy="${ly}" r="14" fill="#eef2ff"/><circle cx="${lx-4}" cy="${ly-3}" r="3" fill="#c9d4ee"/><circle cx="${lx+5}" cy="${ly+3}" r="2.2" fill="#c9d4ee"/><circle cx="${lx-1}" cy="${ly+7}" r="1.7" fill="#c9d4ee"/>`;
  if(we==='spiky')s+=`<circle cx="${lx}" cy="${ly}" r="36" fill="none" stroke="#e8f6ff" stroke-width="1.6" opacity=".55"/><circle cx="${lx}" cy="${ly}" r="40" fill="none" stroke="#ffd9b0" stroke-width=".9" opacity=".4"/>`+[-36,36].map(d=>uaE(lx+d,ly,3.5,5.5,'#fff',' opacity=".75"')).join('')+uaL(`M${lx-58} ${ly}h40M${lx+18} ${ly}h40M${lx} ${ly-52}v32M${lx} ${ly+20}v34`,'#e8f6ff',1.1,' opacity=".45"');
  if(tr==='loop'){s+=`<ellipse cx="210" cy="120" rx="176" ry="92" fill="none" stroke="#dfe9ff" stroke-width="1" stroke-dasharray="2 6" opacity=".6"/>`;for(let i=0;i<9;i++){const a=-2.85+i*.27;s+=`<circle cx="${uaN(210+176*Math.cos(a))}" cy="${uaN(120+92*Math.sin(a))}" r="${uaN(5+i*.7)}" fill="${ph==='eve'?'#ffd694':'#eef2ff'}" opacity="${uaN(.12+i*.07)}"/>`}}
  if(tr==='machine')s+=`<g fill="none" stroke="${day?'#fff':'#9fd4ff'}" opacity=".5"><g transform="translate(210 112) scale(1 .5)"><circle r="150" stroke-width="2.5" stroke-dasharray="16 9"/><circle r="122" stroke-width="1.4"/><circle r="92" stroke-width="6" stroke-dasharray="4 14"/></g></g>`;
  if(we==='anomaly')s+=`<g class="sky-aur">`+[['#6ff0b8',30,0],['#8fb8ff',52,40],['#e08af0',20,-30]].map(([f,y,x],i)=>uaP(`M${-20+x} ${y+40}q60-44 120-14t120-10 120 2 110-20v34q-60 34-110 40t-120-8-120 18-120-4z`,f,` opacity="${.2-i*.03}"`)+uaL(`M${-20+x} ${y+40}q60-44 120-14t120-10 120 2 110-20`,f,1.6,' opacity=".6"')).join('')+'</g>';
  // облака
  const cn=we==='mild'?7:we==='spiky'?2:4;
  s+=`<g class="sky-cloud" fill="${c.cl}" opacity="${night?.5:.62}">`;
  for(let i=0;i<cn;i++){const x=uaN(r()*400),y=uaN(24+r()*86),q=uaN(26+r()*26);s+=uaE(x,y,q,uaN(q*.17),c.cl)+uaE(uaN(x-q*.35),uaN(y-q*.13),uaN(q*.42),uaN(q*.19),c.cl)+uaE(uaN(x+q*.25),uaN(y-q*.17),uaN(q*.36),uaN(q*.2),c.cl)+uaE(uaN(x+q*.7),uaN(y+q*.08),uaN(q*.5),uaN(q*.1),c.cl)}
  s+='</g>';
  // дым: в лютый мороз — столбом, обычно — косо
  const smoke=(x,y,k)=>{const v=act===3?0:act===2?.5:.8;if(!v)return '';const dx=we==='spiky'?1:9,q=['',''];for(let i=0;i<7;i++)q[i>3?1:0]+=uaE(uaN(x+dx*k*i*(1+i*.12)),uaN(y-k*(5+i*(we==='spiky'?14:7.5))),uaN(k*(4+i*2.9)),uaN(k*(3.5+i*2)),c.sm);return `<g class="sky-smoke"><g opacity="${uaN(v*.45)}">${q[1]}</g><g opacity="${v}">${q[0]}</g></g>`};
  // окна
  let lit='',dim='';const pr=(act===1?.55:act===2?.26:0)*(day?.3:1);
  const win=(x,y,nx,ny,dx,dy,a,b)=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=`M${uaN(x+i*dx)} ${uaN(y+j*dy)}h${a}v${b}h-${a}z`;if(r()<pr)lit+=q;else dim+=q}};
  // дальний город и ТЭЦ
  const tx={barrack:300,panel:160,stalin:196,tower:236,elite:210}[form]+Math.round(r()*16-8);
  let fd='M-5 212';for(let x=-5;x<426;){const b=uaN(9+r()*17),h=uaN(12+r()*30);fd+=`V${uaN(204-h)}h${b}${r()<.35?`V${uaN(200-h)}h3V${uaN(204-h)}`:''}`;x+=b+3;if(r()<.5){fd+=`V${uaN(196-r()*8)}h${uaN(3+r()*6)}`;x+=5}}
  s+=uaP(fd+'V212z',c.far);
  s+=smoke(tx,92,1.35)+smoke(tx+22,108,1.15)+uaP(`M${tx-4} 212l1.5-120h5l1.5 120zM${tx+18} 212l1.5-104h5l1.5 104z`,c.far)+uaP(`M${tx-34} 212q9-34 2-54h24q-7 20 2 54z`,c.far)+uaP(`M${tx+30} 212v-30h34v-8h12v38z`,c.far)+[96,112,128].map(y=>uaR(tx-3.2,y,6.4,6,act===3?c.sn2:'#c8594c')).join('')+[112,127].map(y=>uaR(tx+18.8,y,6.4,6,act===3?c.sn2:'#c8594c')).join('');
  if(act<3)s+=`<circle class="ua-blink" cx="${tx}" cy="91" r="1.7" fill="#ff5a4a"/>`+smoke(tx-20,160,1);
  if(!day&&act<3){let q='';for(let i=0;i<(act===1?70:26);i++)q+=`M${uaN(r()*420)} ${uaN(180+r()*22)}h1.6`;s+=uaL(q,c.lit,1.5,' opacity=".75"')}
  if(tr==='machine')s+=uaL(`M210 214Q${uaN((210+tx)/2-30)} 130 ${tx-20} 158M224 214Q${uaN((210+tx)/2+60)} 120 ${tx+4} 92M196 214Q${uaN((210+tx)/2-80)} 150 ${tx-26} 162`,'#ffb45e',2,' stroke-dasharray="7 6" opacity=".85" class="ua-glow"');
  s+=uaR(0,120,420,95,`url(#${u}h)`);
  // район
  const mid=SKY_FORM[form](c,win,r,smoke);
  s+=mid+uaP(dim,c.dim,' opacity=".75"')+uaP(lit,c.lit,day?' opacity=".8"':'');
  if(act===3&&!day)s+=uaE(form==='stalin'?74:form==='elite'?98:70,172,9,9,`url(#${u}g)`)+uaR((form==='stalin'?74:form==='elite'?98:70)-1.8,169.5,3.6,5,c.lit); // одно упрямое окно на весь район
  if(tr==='heart')s+=`<g class="ua-glow">${uaE(210,214,170,74,`url(#${u}r)`)}</g>`+uaL('M210 214Q196 170 160 150T120 96M210 214q18-40 52-58t46-62M160 150q-26-4-44 10M262 156q24 0 40 14','#ff8a6a',1.5,' opacity=".5" stroke-linecap="round" class="ua-glow"');
  // снег, гаражи, деревья, провода
  const g0=[[-10,212],[40,206+r()*5],[100,212],[170,207+r()*5],[240,212],[310,206+r()*5],[370,211],[430,206]];
  s+=uaP(uaSmooth(g0)+'V262H-10z',`url(#${u}n)`);
  const gar=(x,y,n,b)=>{let q='';for(let i=0;i<n;i++){const a=x+i*b;q+=uaR(a,y-15,b-1,16,[c.near,c.near2][i%2])+uaR(a+3,y-11,b-7,12,sh([c.near,c.near2][i%2],i%2?-10:12))+uaL(`M${a+3} ${y-7}h${b-7}M${a+3} ${y-3}h${b-7}`,c.dim,.6)+uaP(`M${a-1.5} ${y-14}q1-5 ${b/2}-5.5t${b/2+.5} 5.5z`,c.sn)}return q};
  const mound=(x,y,a)=>uaP(`M${x-a} ${y}q${uaN(a*.5)}-${uaN(a*.36)} ${a}-${uaN(a*.36)}t${a} ${uaN(a*.36)}z`,c.sn);
  if(form==='barrack')s+=gar(352,224,2,30)+uaP('M286 224v-10h40v10z',c.near2)+uaL('M288 217h36M288 220h36M288 223h36',c.dim,1)+uaP('M284 215q22-8 44 0z',c.sn)+uaP(uaFir(26,232,58)+uaFir(52,228,40),c.near)+uaP(`M26 176l5 11-5-2-5 2zM52 190l4 8-4-2-4 2zM18 205l8-5 8 5-8-1z`,c.sn);
  else if(form==='elite')s+=[[22,226],[60,229],[372,227],[404,229]].map(([x,y])=>uaR(x-1,y-14,2,15,c.near)+uaE(x,y-19,9,9,c.near2)+uaP(`M${x-8} ${y-22}q2-7 8-7t8 7q-8-3-16 0z`,c.sn)).join('')+[[92,228],[322,229]].map(([x,y])=>uaP(`M${x} ${y}v-5l5-1 4-5h13l5 5 6 1v5z`,c.near)+uaP(`M${x+8} ${y-10}q8-5 15 0l5 5-25-.5z`,c.sn)+uaE(x+8,y,3,3,c.near)+uaE(x+25,y,3,3,c.near)).join('');
  else s+=gar(form==='tower'?-6:4,224,form==='stalin'?2:4,26)+gar(form==='panel'?318:346,223,form==='stalin'?1:4,26);
  if(form==='stalin')s+=[78,330].map(x=>uaL(`M${x} 230V178M${x-9} 180q1-6 9-6t9 6`,c.near,2.2)+uaR(x-3,226,6,5,c.near)+uaE(x-9,182,3.2,3.2,act<3&&!day?c.lit:c.sn2)+uaE(x+9,182,3.2,3.2,act<3&&!day?c.lit:c.sn2)).join('')+uaL('M-5 196Q100 206 210 196T425 196',c.near,.9);
  if(form==='panel')s+=uaL('M220 232v-20',c.near,2.4)+uaP('M207 214q2-10 13-10t13 10z','#b5503f')+uaP('M208 211q3-8 12-8t12 8q-4-3-6-1t-6-1-6 1-6 1z',c.sn)+uaL('M210 233h20',c.near2,3)+uaL('M176 232l5-22h16l5 22M181 210h16M186 210v13M192 210v13M184.5 223.5h9',c.near,1.5);
  const td=form==='elite'?'':uaTree(form==='barrack'?404:372,232,form==='stalin'?62:72,r)+uaTree(form==='barrack'?252:22,234,form==='tower'?54:66,r)+(form==='barrack'?'':uaTree(form==='panel'?300:120,228,44,r));
  s+=uaL(td,c.near,1.3,' stroke-linecap="round"')+uaL(td,c.sn,.5,' transform="translate(-.5 -.7)" opacity=".7"');
  if(form!=='barrack')s+=uaL('M8 236V148M-1 154h18M0 160h16M414 236V152M405 158h18',c.near,2)+uaL('M-6 156l5-2M17 154Q210 196 405 158M16 160Q210 204 406 160',c.near,.8);
  s+=mound(56,248,66)+mound(366,248,76)+uaP(uaSmooth([[-10,238],[60,234],[140,242],[220,238],[300,244],[380,235],[430,238]])+'V262H-10z',sh(c.sn,day?6:-6))+uaL('M20 246q26-5 52 0M280 250q30-6 62 0M150 252q26-4 48 0',c.sn2,1.6,' stroke-linecap="round" opacity=".8"');
  if(we==='spiky'){let q='';for(let i=0;i<26;i++){const x=uaN(r()*420),y=uaN(r()*230);q+=`M${x} ${y}l-5 15`}s+=uaL(q,'#f0faff',.9,' opacity=".5"')+`<g class="ua-blink" fill="#fff">${[[40,120],[110,70],[200,90],[290,130],[370,60],[330,180]].map(([x,y])=>`<path d="M${x} ${y-4}l.9 3.1 3.1.9-3.1.9-.9 3.1-.9-3.1-3.1-.9 3.1-.9z"/>`).join('')}</g>`}
  if(we==='anomaly'){let q='';for(let i=0;i<30;i++)q+=`<circle cx="${uaN(r()*420)}" cy="${uaN(90+r()*150)}" r="${uaN(.7+r()*1.1)}" class="ua-bub"${uaDly(uaN(r()*2))}/>`;s+=`<g fill="#d8fff0" opacity=".85">${q}</g>`}
  if(we==='mild')s+=uaP('M150 246q14-5 34 0t-4 6-30-6z',sk[1],' opacity=".8"')+uaP('M262 253q12-4 26 0t-2 4-24-4z',sk[1],' opacity=".8"');
  return `<svg class="sky" viewBox="0 0 420 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
}
/* ================= КАРТА ГОРОДА ================= */
const MAP_HOME=[200,416];
const LOC_POS={tec:[322,92],forest:[60,116],river:[134,190],railway:[330,212],theater:[212,262],library:[134,296],depot:[346,300],metro:[56,316],hospital:[276,330],school:[204,346],market:[128,376],h15:[276,410],nii:[348,388],dump:[52,408]};
function cityMapSVG(o){
  o=o||{};const u='mp'+(++uaUID),r=mulberry(hstr((o.seed||13)+':map')),act=clamp(o.act||1,1,3),ink='#4a3a2c';
  const cr=(p,t)=>{const n=p.length,i=Math.min(n-2,Math.floor(t)),f=t-i,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(n-1,i+2)];return [0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
  // линия «от руки»: сплайн с дрожью
  const hand=(p,j,st)=>{const q=[];for(let t=0;t<=p.length-1+.001;t+=1/(st||4)){const a=cr(p,Math.min(t,p.length-1));q.push([a[0]+(r()-.5)*j,a[1]+(r()-.5)*j])}return q};
  const RIV=[[-14,250],[44,226],[110,196],[176,172],[240,160],[304,152],[352,136],[414,146]],RAIL=[[-10,276],[60,262],[140,240],[220,212],[290,222],[348,232],[414,214]],SPUR=[[290,222],[352,190],[372,150],[352,112]];
  const ST=[[[-10,442],[110,446],[230,443],[410,440]],[[-10,354],[70,350],[170,326],[262,298],[340,268],[410,258]],[[200,444],[172,392],[170,326],[174,270],[168,214],[176,172],[190,126],[196,70]],[[92,446],[90,404],[92,350],[96,300],[92,256]],[[310,442],[312,380],[306,318],[298,280],[270,222],[262,158],[258,100]],[[196,112],[258,108],[330,132],[410,120]],[[196,112],[150,120],[124,128],[110,132]],[[172,392],[240,376],[312,366],[410,346]]];
  const riv=hand(RIV,3,6),rail=hand(RAIL,1.2,8),spur=hand(SPUR,1.2,8),st=ST.map(p=>hand(p,1.8,5));
  const near=(L,x,y)=>L.reduce((m,p)=>Math.min(m,Math.hypot(p[0]-x,p[1]-y)),999);
  const D=L=>uaSmooth(L);
  let s=`<defs><pattern id="${u}p" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 .2h10M.2 0v10M2 0v10M4 0v10M6 0v10M8 0v10M0 2h10M0 4h10M0 6h10M0 8h10" stroke="#d99a5e" stroke-width=".25" opacity=".5"/></pattern><pattern id="${u}q" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M0 .3h50M.3 0v50" stroke="#cf8446" stroke-width=".6" opacity=".6"/></pattern>${act<3?`<radialGradient id="${u}v" r=".75"><stop offset=".6" stop-color="#7a5226" stop-opacity="0"/><stop offset="1" stop-color="#5a3414" stop-opacity=".5"/></radialGradient>`:''}</defs>`;
  s+=uaR(0,0,400,460,'#efe3c6')+uaR(0,0,400,460,`url(#${u}p)`)+uaR(0,0,400,460,`url(#${u}q)`);
  // лесопарк
  s+=uaP(uaSmooth([[-12,60],[40,54],[92,66],[116,96],[104,140],[80,168],[40,178],[-12,186]],false)+'z','#a9c08e',' opacity=".6"');
  // река подо льдом
  s+=uaL(D(riv),'#6f94a8',25,' stroke-linecap="round"')+uaL(D(riv),'#c4e0ea',22,' stroke-linecap="round"');
  let ice='';for(let i=3;i<riv.length-2;i+=2){const p=riv[i];ice+=`M${uaN(p[0]-7)} ${uaN(p[1]+r()*8-5)}l5-2 4 3 5-3`}s+=uaL(ice,'#7fa9bd',.9,' stroke-linecap="round"');
  // кварталы
  const LB=[[228,86],[214,122],[238,122],[340,344],[358,340],[376,336],[302,170],[288,172],[318,168],[34,360],[54,358],[238,228],[63,238],[50,244]];
  let bl='',bs='',bh='';const all=st.map(L=>{const q=[];for(let i=0;i<L.length-1;i++)for(let k=0;k<3;k++)q.push([L[i][0]+(L[i+1][0]-L[i][0])*k/3,L[i][1]+(L[i+1][1]-L[i][1])*k/3]);return q}).flat(),lp=Object.values(LOC_POS);
  for(let y=78;y<456;y+=16)for(let x=12;x<394;x+=19){const px=x+r()*7-3,py=y+r()*6-3;
    if(near(lp,px,py)<35||near([MAP_HOME],px,py)<34||near(all,px,py)<13||near(riv,px,py)<25||near(rail,px,py)<13||near(spur,px,py)<13||near(LB,px,py)<17||(px<112&&py<188)||(px>300&&py>424&&py<458)||r()<.14)continue;
    const a=8+r()*7,b=6+r()*4,A=uaN(px-a/2),B=uaN(py-b/2);bl+=`M${A} ${B}h${uaN(a)}v${uaN(b)}h-${uaN(a)}z`;bs+=`M${A} ${uaN(B+b)}l2 2h${uaN(a)}v-${uaN(b)}l-2-2v${uaN(b)}z`;if(r()<.6)bh+=`M${uaN(A+2)} ${uaN(B+b-1)}l${uaN(b-2)}-${uaN(b-2)}M${uaN(A+5)} ${uaN(B+b-1)}l${uaN(b-2)}-${uaN(b-2)}`}
  s+=uaP(bs,'#a88a64',' opacity=".8"')+uaP(bl,'#f3d7a8',` stroke="${ink}" stroke-width=".8" stroke-linejoin="round"`)+uaL(bh,ink,.5,' opacity=".6"');
  // улицы
  s+=st.map(L=>uaL(D(L),ink,7.5,' stroke-linecap="round" opacity=".75"')).join('')+st.map((L,i)=>uaL(D(L),i<3?'#fff4d8':'#f8ebcc',5.8,' stroke-linecap="round"')).join('')+uaL(D(st[2]),'#c93a2a',.8,' stroke-dasharray="5 4" opacity=".8"');
  // рельсы
  s+=[rail,spur].map(L=>uaL(D(L),ink,3.8)+uaL(D(L),'#efe3c6',2.2,' stroke-dasharray="6 6"')).join('');
  // мосты
  s+=[[175,173,-14],[263,157,-6]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})">`+uaR(-5,-15,10,30,'#e8d2a4')+uaL('M-5-16v32M5-16v32M-7-16h3M-7 16h3M4-16h3M4 16h3',ink,1.3)+uaL('M-5-10h10M-5-4h10M-5 2h10M-5 8h10',ink,.5)+'</g>').join('');
  // деревья
  let tr='',tt='';for(let y=66;y<182;y+=15)for(let x=8;x<112;x+=15){const px=x+r()*7-3,py=y+r()*6;if(near([LOC_POS.forest],px,py)<31||px>104-Math.abs(py-110)*.35||near(riv,px,py)<20||near(all,px,py)<9)continue;const h=9+r()*4;tr+=`M${uaN(px)} ${uaN(py-h)}l${uaN(h*.4)} ${uaN(h*.8)}h-${uaN(h*.8)}z`;tt+=`M${uaN(px)} ${uaN(py-h*.2)}v3`}
  s+=uaP(tr,'#6f9460',` stroke="${ink}" stroke-width=".8" stroke-linejoin="round"`)+uaL(tt,ink,1.1);
  // рыбаки, лыжня, пустырь
  s+=uaL('M20 196q24-10 40-34t44-22','#8f7a5a',.9,' stroke-dasharray="3 2.5"')+[[70,214],[226,163],[330,146]].map(([x,y])=>uaE(x,y+3,3.5,1.5,'#4f7d93')+uaL(`M${x+1} ${y+2}l4-6`,ink,.7)+uaE(x+7,y-3,1.7,1.7,'#c93a2a')+uaP(`M${x+5} ${y+3}l.5-5h3.5l.7 5z`,'#59708a')).join('');
  // подписи
  const lb=(x,y,a,t,z,f)=>`<text transform="translate(${x} ${y}) rotate(${a})" font-size="${z||8}" font-style="italic" font-weight="500" font-family="Rubik,sans-serif" fill="${f||ink}" text-anchor="middle" stroke="#efe3c6" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  s+=lb(136,457,1,'ул. Тепличная',8.5)+lb(63,238,-24,'р. Тёплая',9,'#2f6480')+lb(302,170,-9,'лёд 2 метра',7,'#2f6480')+lb(161,292,-88,'пр. Отопителей',7.5)+lb(36,361,-3,'2-я Градирная',7)+lb(358,342,-10,'Подстанционная',6.8)+lb(225,121,-3,'Заречный пер.',7)+lb(238,229,8,'ж/д',7)+lb(228,88,3,'дачи',8,'#7d6a4c');
  // «вы здесь»
  s+=uaE(200,418,25,20,'none',' stroke="#c93a2a" stroke-width="1.8" transform="rotate(-6 200 418)"')+uaL('M176 412q4-15 26-14 24 1 24 18','#c93a2a',1.3)+`<g transform="translate(${MAP_HOME[0]} ${MAP_HOME[1]})" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round">`+uaR(-9,-10,18,20,'#d9743a')+uaP('M-11-9l11-7 11 7z','#f7f3ea')+uaR(-6,-6,4,4,'#ffd84a')+uaR(2,-6,4,4,'#ffd84a')+uaR(-6,1,4,4,'#ffd84a')+uaR(1,2,5,8,'#6d4326')+'</g>'+lb(200,394,0,'дом 13',8.5,'#a82c1e');
  // шапка, роза ветров, условные знаки
  s+=`<g transform="rotate(-1 160 34)">`+uaP('M74 14q66-4 170 0l-5 14 6 15q-90 5-171 1l6-15z','#f8efd8',` stroke="${ink}" stroke-width="1.3"`)+uaT(159,28,11.5,'СХЕМА ГОРОДА',ink)+`<text x="159" y="38.5" font-size="6.6" text-anchor="middle" font-style="italic" font-family="Rubik,sans-serif" fill="#7d6a4c">для гостей и командированных</text></g>`;
  s+=`<g transform="translate(366 40)"><circle r="17" fill="#f8efd8" stroke="${ink}" stroke-width="1"/>`+uaP('M0-15l4 15H-4z','#c93a2a',` stroke="${ink}" stroke-width=".7"`)+uaP('M0 15l4-15H-4z','#f3d7a8',` stroke="${ink}" stroke-width=".7"`)+uaL('M-13 0h6M7 0h6',ink,1)+uaT(0,-18.5,7,'С',ink)+'</g>';
  s+=`<g transform="translate(14 14)" font-family="Rubik,sans-serif" font-size="6" fill="${ink}">`+uaL('M0 3h13',ink,3.2)+uaL('M0 3h13','#efe3c6',1.8,' stroke-dasharray="3 3"')+'<text x="17" y="5">рельсы</text>'+uaL('M0 13h13','#7fa9bd',4)+'<text x="17" y="15">лёд</text>'+uaL('M0 23h13','#c93a2a',.9,' stroke-dasharray="4 2.5"')+'<text x="17" y="25">трамвай</text></g>';
  // кружок от чая, сгибы
  s+=`<circle cx="290" cy="36" r="21" fill="none" stroke="#a8703a" stroke-width="2.6" opacity=".24"/><circle cx="291" cy="37" r="18.5" fill="none" stroke="#a8703a" stroke-width=".8" opacity=".25"/>`+uaL('M133 0v460M267 0v460M0 230h400','#8a6236',1,' opacity=".2"')+uaL('M134.2 0v460M268.2 0v460M0 231.2h400','#fff',1,' opacity=".35"');
  // площадки под значки
  s+=lp.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="24" fill="#f8efd8" opacity=".55"/>`).join('');
  if(o.icons)s+=Object.keys(LOC_POS).map(k=>`<g transform="translate(${LOC_POS[k][0]-21} ${LOC_POS[k][1]-21}) scale(.875)">${uaIconArt(k)}</g>`).join('');
  if(act>1)s+=`<radialGradient id="${u}f" r=".72"><stop offset="${act>2?.52:.7}" stop-color="#e4f3fb" stop-opacity="0"/><stop offset="${act>2?.8:.95}" stop-color="#e4f3fb" stop-opacity=".7"/><stop offset="1" stop-color="#f6fcff" stop-opacity=".95"/></radialGradient>`+uaR(0,0,400,460,`url(#${u}f)`)+uaL('M0 60l26-14M8 56l2-12M16 51l12 4M400 330l-28 10M390 334l-4 12M380 338l-10-7M340 0l8 24M343 9l12 2M346 17l-10 6M60 460l-6-26M57 449l-11-5M55 440l10-7','#fff',1.5,' stroke-linecap="round" opacity=".9"');
  if(act<3)s+=uaR(0,0,400,460,`url(#${u}v)`);
  return `<svg class="citymap" viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}
/* значки мест, 48×48 */
const LOC_ICON={
  market:()=>uaR(7,21,34,21,'#c9955c')+uaR(10,24,28,8,'#5a3d2a')+uaP('M5 21l4-12h30l4 12z','#f7f0e0')+uaP('M11.8 21l2.6-12h6l-1.2 12zM26.8 21L26 9h6l2 12z','#d9443a')+uaP('M5 21h7q0 4-3.5 4T5 21zM19 21h7.8q0 4-3.9 4T19 21zM34 21h9q0 4-4.5 4T34 21z','#d9443a')+uaP('M12 21h7q0 4-3.5 4T12 21zM27 21h7q0 4-3.5 4T27 21z','#f7f0e0')+uaE(15,31,3,3,'#e8953a')+uaE(21,31,3,3,'#e8953a')+uaE(18,28,3,3,'#e8953a')+uaE(28.5,31,2.8,3,'#7cb05a')+uaE(34,31,2.8,3,'#d9443a')+uaR(7,32,34,3,'#e0b47a')+uaL('M15 35v7M24 35v7M33 35v7','#4a3a2c',.8),
  depot:()=>uaL('M14 9l10-5 10 5M24 4v0','#2b2118',1.5)+uaR(9,9,30,30,'#c93a2a',4)+uaR(9,23,30,7,'#f7f0e0')+uaR(12,13,24,10,'#a8d8e8',1.5)+uaL('M24 13v10','#2b2118',1.2)+uaR(17,5.5,14,4,'#f7f0e0',1)+uaE(15,33.5,2.3,2.3,'#ffe08a')+uaE(33,33.5,2.3,2.3,'#ffe08a')+uaR(20,31,8,5,'#8a2418',1)+uaT(24,29,5.5,'13','#2b2118',' stroke="none"')+uaL('M5 43h38M12 39l-3 4M36 39l3 4','#2b2118',1.6)+uaP('M9 12q4-6 15-5t15 5q-15-3-30 0z','#fff'),
  school:()=>uaR(5,20,38,22,'#e8c98a')+uaP('M15 20V13l9-7 9 7v7z','#d9743a')+uaP('M13 14l11-9 11 9-2 1.5-9-7-9 7z','#fff')+`<circle cx="24" cy="15" r="3.3" fill="#f7f0e0"/>`+uaL('M24 13v2h1.6','#2b2118',.9)+uaR(9,24,6,6,'#a8d8e8')+uaR(33,24,6,6,'#a8d8e8')+uaR(9,33,6,6,'#a8d8e8')+uaR(33,33,6,6,'#a8d8e8')+uaR(20,30,8,12,'#7d4a2a')+uaL('M24 30v12','#2b2118',.8)+uaP('M19 24h10v3H19z','#4f8a6a')+uaP('M4 20q6-3 11-1v2H4zM33 19q6-1 11 1v1.5H33z','#fff'),
  forest:()=>uaR(13,35,3,7,'#7d4a2a')+uaR(32,36,3,6,'#7d4a2a')+uaP('M14.5 6l6 10h-3l5 8h-3l5 11H4.5l5-11h-3l5-8h-3z','#4f8a5a')+uaP('M33.5 14l5 8h-2.5l4.5 7h-2.5l4 7h-17l4-7h-2.5l4.5-7h-2.5z','#6fa86a')+uaP('M14.5 6l4 7-4-1.5-4 1.5zM33.5 14l3.5 6-3.5-1.5-3.5 1.5zM9.5 24l5-2 5 2-5-.5z','#fff')+uaP('M3 42q8-4 16-1t26 1v2H3z','#fff'),
  hospital:()=>uaR(8,13,32,29,'#eef2ee')+uaR(5,20,38,22,'#dfe8e4')+uaP('M6 13q18-6 36 0v2H6z','#fff')+uaP('M21.5 15h5v4h4v5h-4v4h-5v-4h-4v-5h4z','#d9443a')+uaR(9,24,5,6,'#a8d8e8')+uaR(34,24,5,6,'#a8d8e8')+uaR(9,33,5,6,'#a8d8e8')+uaR(34,33,5,6,'#a8d8e8')+uaR(19,32,10,10,'#6fa596')+uaL('M24 32v10','#2b2118',.9),
  railway:()=>uaR(4,17,25,18,'#9b5a34',1)+uaL('M9 17v18M14 17v18M19 17v18M24 17v18','#5a3018',.8)+uaR(11,20,10,15,'#b9713f')+uaL('M11 20l10 15M21 20L11 35','#5a3018',.9)+uaP('M3 17q13-6 27 0z','#fff')+uaP('M31 35V22h7v-6h6v19z','#4f7a68')+uaR(39,18.5,3.5,5,'#a8d8e8')+uaR(32.5,16,3,6,'#2b2118')+uaE(10,37,3.5,3.5,'#59636b')+uaE(23,37,3.5,3.5,'#59636b')+uaE(35,37,3.5,3.5,'#59636b')+uaE(42,37.5,2.8,2.8,'#59636b')+uaL('M2 42h44','#2b2118',1.7)+uaE(34,11,3.5,2.6,'#e8ecef')+uaE(38,7,4.5,3.2,'#e8ecef'),
  tec:()=>uaE(20,7,5,3,'#e8ecef')+uaE(26,4.5,5.5,3,'#e8ecef')+uaE(36,12,5,3,'#e8ecef')+uaP('M13 42l1.5-32h4l1.5 32z','#e0dcd0')+uaP('M28 42l1.2-26h3.6L34 42z','#e0dcd0')+uaR(14.2,12,4.7,4,'#d9443a')+uaR(13.9,20,5.2,4,'#d9443a')+uaR(29,19,4.2,4,'#d9443a')+uaR(28.6,27,5,4,'#d9443a')+uaP('M2 42q5-10 2-18h11q-3 8 2 18z','#aeb8ba')+uaR(19,31,26,11,'#8a6a5a')+uaR(22,34,4,4,'#ffd84a')+uaR(29,34,4,4,'#ffd84a')+uaR(36,34,4,4,'#ffd84a')+uaP('M18 31q14-4 28 0z','#fff'),
  nii:()=>uaR(7,12,34,30,'#8f9a94')+uaP('M6 12q18-5 36 0v2H6z','#fff')+uaR(11,17,6,6,'#2f3a3c')+uaR(21,17,6,6,'#2f3a3c')+uaR(31,17,6,6,'#2f3a3c')+uaR(11,27,6,6,'#2f3a3c')+uaR(31,27,6,6,'#7bf0c0')+uaL('M10 18l8 4M10 22l8-4M20 19l8 2','#c9955c',1.6)+uaL('M10 28l8 4','#c9955c',1.6)+`<circle cx="24" cy="35" r="6.5" fill="#59636b"/><circle cx="24" cy="35" r="3" fill="#c9d3d0"/>`+uaL('M24 29v12M18 35h12','#2b2118',1)+uaL('M38 12l-4 6 3 4-4 5','#2b2118',.9)+uaL('M12 11V4M9 6h6','#2b2118',1.3),
  h15:()=>uaR(9,14,30,28,'#7f9ac0')+uaP('M7 15L24 5l17 10z','#4a5f8a')+uaP('M6 15L24 4l18 11-2 1.5L24 7 8 16.5z','#fff')+uaR(31,4,4,7,'#8a4a34')+uaR(13,18,6,6,'#ffd84a')+uaR(29,18,6,6,'#ffd84a')+uaR(13,33,6,6,'#ffd84a')+uaR(29,33,6,6,'#a8d8e8')+uaE(24,24,6.5,5.5,'#f7f0e0')+uaT(24,26.9,7.5,'15','#2b2118',' stroke="none"')+uaR(21,33,6,9,'#7d4a2a'),
  river:()=>uaP('M2 20q12-6 24-2t20-2v24q-10 5-22 2T2 42z','#cfe8f2')+uaL('M6 25l6-2 4 3M34 21l6-1M7 38l6-2','#6fa3b8',1)+uaE(18,35,7.5,3.5,'#2f6480')+uaL('M20 34V22l8-5','#2b2118',1.1)+uaP('M28 34q0-14 6-14t7 14z','#59708a')+uaE(33.5,16.5,3.8,3.8,'#f0c8a0')+uaP('M29 16q0-6 4.5-6t5 6l1.5 3-2.5-1q-4-3-8.5-2z','#8a5a34')+uaR(29,34,12,5,'#c9955c')+uaP('M8 14q4-4 8 0l3-2v5l-3-2q-4 3-8-1z','#e8953a')+uaE(10.5,13.7,.5,.5,'#2b2118'),
  dump:()=>uaP('M3 42q3-14 12-15 3-9 11-8 9 0 11 10 6 3 8 13z','#8a7a62')+uaP('M13 28q5-9 13-8 8 0 11 9-6-4-12-4t-12 3z','#fff')+`<g transform="rotate(-14 16 33)">`+uaR(10,25,11,16,'#e8ecea',1.5)+uaL('M10 31h11M18.5 27v2.5M18.5 33v3','#2b2118',1)+'</g>'+`<circle cx="33" cy="36" r="6.5" fill="#3a3f45"/><circle cx="33" cy="36" r="2.8" fill="#8a7a62"/>`+uaL('M25 20l4-13M29 7l5 2','#59636b',2)+uaP('M38 27l6-3 1 5-5 2z','#c9955c')+uaP('M24 42v-7l5-1v8z','#4f8a9a')+uaP('M7 10q3-3 5 0 2-3 5 0-3-.5-5 2-2-2.5-5-2z','#2b2118'),
  theater:()=>uaP('M4 19L24 6l20 13z','#e8c98a')+uaP('M3 19L24 5l21 14-2.5.5L24 8 5.5 19.5z','#fff')+uaR(6,19,36,4,'#f0dcae')+uaR(8,23,32,15,'#a8433a')+[9,16.5,27,34.5].map(x=>uaR(x,23,4.5,15,'#f7f0e0')).join('')+uaR(4,38,40,4,'#dcc08a')+uaR(21.5,28,5,10,'#5a2418')+uaE(21.5,15,3,3.2,'#fff')+uaE(27,15.5,3,3.2,'#d9b04a')+uaL('M20.3 15.5q1.2 1.3 2.4 0M25.8 17q1.2-1.3 2.4 0','#2b2118',.8),
  metro:()=>uaP('M6 42V28q0-14 18-14t18 14v14z','#9aa3a6')+uaP('M11 42V29q0-10 13-10t13 10v13z','#20242a')+uaL('M16 42l5-14M32 42l-5-14M17.5 38h13M19 33.5h10','#8a7a62',1.4)+uaP('M5 27q3-14 19-14t19 14q-5-9-19-9T5 27z','#fff')+`<circle cx="24" cy="9" r="7" fill="#c93a2a"/>`+uaL('M20.3 12.5V6l3.7 4.5L27.7 6v6.5','#fff',1.7)+uaR(3,34,42,3.5,'#f7f0e0')+uaP('M8 34h5l-3 3.5H5zM18 34h5l-3 3.5h-5zM28 34h5l-3 3.5h-5zM38 34h5l-3 3.5h-5z','#e8953a')+uaL('M7 37.5V43M41 37.5V43','#2b2118',1.8),
  library:()=>uaR(8,34,32,8,'#4f6f9a',1)+uaR(11,26,28,8,'#c8643a',1)+uaR(9,19,27,7,'#5f8f55',1)+uaR(36,35.5,3,5,'#f7f0e0')+uaR(35.5,27.5,3,5,'#f7f0e0')+uaR(32.5,20.5,3,4,'#f7f0e0')+uaL('M13 34v8M16 26v8M14 19v7','#f0cf88',1.2)+uaP('M23 17q-7-5-15-2V5q8-3 15 2 7-5 15-2v10q-8-3-15 2z','#fbf6e6')+uaL('M23 7v10M11 8q5-1 9 1M11 11q5-1 9 1M26 9q4-2 9-1M26 12q4-2 9-1','#4a3a2c',.8)
};
const uaIconArt=k=>`<g stroke="#2b2118" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">${(LOC_ICON[k]||LOC_ICON.nii)()}</g>`;
function locIconSVG(loc){return `<svg class="locic" viewBox="0 0 48 48" aria-hidden="true">${uaIconArt(loc)}</svg>`}
/* ================= АНИМАЦИИ ================= */
const UNDER_CSS=`
.ucsvg,.sky,.citymap,.locic{display:block;width:100%;height:100%}
.ua-fire{animation:uaFire .42s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
@keyframes uaFire{from{transform:scale(.94,.84)}to{transform:scale(1.05,1.1)}}
.ua-gear{animation:uaGear 7s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes uaGear{to{transform:rotate(360deg)}}
.ua-glow{animation:uaGlow 2.6s ease-in-out infinite alternate}
@keyframes uaGlow{from{opacity:.55}to{opacity:1}}
.ua-bub{animation:uaBub 2.4s linear infinite}
@keyframes uaBub{0%{transform:translateY(2px);opacity:0}20%{opacity:.95}100%{transform:translateY(-9px);opacity:0}}
.ua-blink{animation:uaBlink 1.8s ease-in-out infinite}
@keyframes uaBlink{0%,100%{opacity:1}50%{opacity:.18}}
.ua-drip{animation:uaDrip 2.1s ease-in infinite}
@keyframes uaDrip{0%{transform:translateY(0) scale(.4);opacity:0}25%{transform:translateY(0) scale(1);opacity:1}90%{opacity:.9}100%{transform:translateY(var(--d,20px)) scale(1);opacity:0}}
.ua-drip{transform-box:fill-box;transform-origin:50% 0}
.sky-cloud{animation:skyCloud 48s ease-in-out infinite alternate}
@keyframes skyCloud{from{transform:translateX(-16px)}to{transform:translateX(20px)}}
.sky-smoke{animation:skySmoke 7s ease-in-out infinite alternate}
@keyframes skySmoke{from{transform:translate(0,1px);opacity:.8}to{transform:translate(4px,-3px);opacity:1}}
.sky-aur{animation:skyAur 9s ease-in-out infinite alternate}
@keyframes skyAur{from{transform:translateX(-10px);opacity:.6}to{transform:translateX(12px);opacity:1}}
@media (prefers-reduced-motion:reduce){.ua-fire,.ua-gear,.ua-glow,.ua-bub,.ua-blink,.ua-drip,.sky-cloud,.sky-smoke,.sky-aur{animation:none!important}}
`;
