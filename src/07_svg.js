/* ================= SVG ================= */
let duckUID=0;
function duckSVG(){
  const u='d'+(++duckUID);
  return `<svg class="ducksvg" viewBox="0 0 130 104" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="${u}b" cx="42%" cy="35%" r="80%"><stop offset="0%" stop-color="#ffe27a"/><stop offset="60%" stop-color="#ffd23f"/><stop offset="100%" stop-color="#f0a828"/></radialGradient></defs>
  <ellipse cx="62" cy="90" rx="50" ry="11" fill="#22406e"/>
  <ellipse cx="62" cy="88" rx="46" ry="9" fill="#2f6fb0"/>
  <ellipse class="ripple" cx="62" cy="88" rx="34" ry="6" fill="none" stroke="#7fb3e0" stroke-width="1.4" opacity=".6"/>
  <g class="duckfloat">
    <g class="duckbody">
      <path d="M26 68 Q12 62 17 48 Q26 53 31 58 Z" fill="#f5b82e"/>
      <path d="M25 68 C21 50 38 42 58 44 C78 46 90 56 88 67 C86 79 68 85 52 85 C38 85 29 78 25 68 Z" fill="url(#${u}b)"/>
      <path d="M44 58 Q57 51 66 58 Q59 67 46 64 Z" fill="#f0a828"/>
      <path d="M44 58 Q57 51 66 58" fill="none" stroke="#d89018" stroke-width="1.6" stroke-linecap="round"/>
      <g transform="translate(27,52) rotate(-8)">
        <rect x="0" y="4" width="9" height="17" rx="3.5" fill="#e84545"/>
        <rect x="1.5" y="1" width="6" height="4" rx="1.5" fill="#b83030"/>
        <path d="M8 5 Q13 6 12 11" fill="none" stroke="#333" stroke-width="1.6"/>
        <rect x="2" y="8" width="5" height="6" rx="1" fill="#fff" opacity=".85"/>
      </g>
      <path d="M30 55 L38 74" stroke="#c98a1a" stroke-width="2" opacity=".5"/>
    </g>
    <g class="head">
      <circle cx="78" cy="36" r="18" fill="url(#${u}b)"/>
      <circle cx="72" cy="42" r="4" fill="#ffb85c" opacity=".55"/>
      <path d="M91 31 Q107 28 110 35 Q105 41 91 40 Z" fill="#ff8c42"/>
      <path class="beak-lo" d="M91 40 Q104 42 106 45 Q99 49 90 45 Z" fill="#f07030"/>
      <path d="M92 36 Q100 36 105 36" stroke="#d86420" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <circle cx="82" cy="31" r="3.4" fill="#141414"/>
      <circle cx="83.2" cy="29.8" r="1.1" fill="#fff"/>
      <rect class="lid" x="78" y="27" width="9" height="8" rx="4" fill="#ffd23f"/>
      <circle class="beak-tip" cx="110" cy="37" r="1" fill="none"/>
    </g>
  </g>
  <path d="M18 84 Q62 96 106 84 L106 92 Q62 102 18 92 Z" fill="#2f6fb0" opacity=".9"/>
  <path d="M24 86 Q62 95 100 86" fill="none" stroke="#7fb3e0" stroke-width="1.6" opacity=".7"/>
  </svg>`;
}
function boilerSVG(){
  return `<svg viewBox="0 0 110 118" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="fgl" cx="50%" cy="60%" r="60%"><stop offset="0%" stop-color="#ffe27a"/><stop offset="45%" stop-color="#ff9d3c"/><stop offset="100%" stop-color="#c92a10"/></radialGradient></defs>
  <path d="M85 24 L85 8 L98 8" fill="none" stroke="#8fa3c0" stroke-width="6" stroke-linecap="round"/>
  <path d="M20 20 A38 38 0 0 1 90 20" fill="none" stroke="#22355a" stroke-width="9"/>
  <path d="M20 20 A38 38 0 0 1 55 6" fill="none" stroke="#5fce7f" stroke-width="4"/>
  <path d="M55 6 A38 38 0 0 1 78 11" fill="none" stroke="#ffb020" stroke-width="4"/>
  <path d="M78 11 A38 38 0 0 1 90 20" fill="none" stroke="#ff5d5d" stroke-width="4"/>
  <line class="needle" x1="55" y1="24" x2="55" y2="4" stroke="#fff1dc" stroke-width="3" stroke-linecap="round" style="transform-origin:55px 24px;transition:transform .3s"/>
  <circle cx="55" cy="24" r="4" fill="#fff1dc"/>
  <rect x="17" y="30" width="76" height="76" rx="9" fill="#cfd6e4"/>
  <rect x="17" y="30" width="76" height="76" rx="9" fill="none" stroke="#8fa3c0" stroke-width="2"/>
  <rect x="22" y="35" width="30" height="9" rx="3" fill="#aab8cc"/>
  <circle cx="80" cy="39" r="4" fill="#5a6a84"/><circle cx="68" cy="39" r="3" fill="#8a3a2a"/>
  <circle cx="55" cy="74" r="24" fill="#1a2436" stroke="#8fa3c0" stroke-width="4"/>
  <circle class="fireglow" cx="55" cy="76" r="16" fill="url(#fgl)"/>
  <path d="M46 78 Q50 68 55 74 Q58 64 63 72 Q66 76 62 82 Q55 88 48 82 Z" fill="#ffe27a" opacity=".85" class="fireglow"/>
  <path d="M40 62 A20 20 0 0 1 58 55" fill="none" stroke="#fff" stroke-width="2.5" opacity=".35" stroke-linecap="round"/>
  <rect x="24" y="106" width="10" height="6" rx="2" fill="#8fa3c0"/><rect x="76" y="106" width="10" height="6" rx="2" fill="#8fa3c0"/>
  <text x="55" y="102" text-anchor="middle" font-size="6.5" font-family="Rubik" fill="#5a6a84" font-weight="600">ГРИША-МАТИК 3000</text>
  </svg>`;
}

