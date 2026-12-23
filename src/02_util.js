/* ================= UTIL ================= */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const R=Math.random;
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rng=mulberry(1);
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
const pick=arr=>arr[Math.floor(rng()*arr.length)];
const fmt=n=>Math.round(n);
const f1=n=>(Math.round(n*10)/10).toFixed(1);
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

