/* La Juntada · arte del Truco (todo dibujado acá, original, sin imágenes de terceros):
   naipes españoles con figuras gauchas, dorso, fósforos, Juance, la pulpería y la milonga de fondo. */

/* ======================= Naipes españoles ======================= */
const NP_COL={o:"#b7791f",c:"#b91c1c",e:"#1e4d8c",b:"#6b4220"};
const NP_PONCHO={o:"#c2410c",c:"#9f1239",e:"#1e3a8a",b:"#3f6212"};
const NP_PAUSAS={o:0,c:1,e:2,b:3}; // las "pausas" del marco: así se reconoce el palo en la baraja española
const NP_PIP={
  o:`<circle r="9.5" fill="#f6c431" stroke="#8a5a00" stroke-width="1.3"/><circle r="6.3" fill="#e9a91c" stroke="#8a5a00" stroke-width="1"/><circle r="2.6" fill="#b91c1c" stroke="#8a5a00" stroke-width=".6"/>`,
  c:`<path d="M-8.5-9.5h17c0 7.5-3.2 11-6.8 11.8V5.5h4.2v3.8H-5.9V5.5h4.2V2.3C-5.3 1.5-8.5-2-8.5-9.5z" fill="#c81e1e" stroke="#6b0f0f" stroke-width="1.1" stroke-linejoin="round"/><path d="M-7.8-7.6h15.6" stroke="#f6c431" stroke-width="1.8"/><circle cy="-1.5" r="1.6" fill="#f6c431"/>`,
  e:`<path d="M0-15l2.4 3.8V5.6h-4.8V-11.2z" fill="#dbe9f6" stroke="#1e3a5f" stroke-width=".9" stroke-linejoin="round"/><path d="M0-12V5" stroke="#9db7d3" stroke-width=".8"/><path d="M-6.5 5.4q6.5 2.8 13 0v2.4q-6.5 2.8-13 0z" fill="#f6c431" stroke="#8a5a00" stroke-width=".7"/><rect x="-1.4" y="8" width="2.8" height="4.6" rx=".6" fill="#b91c1c"/><circle cy="14" r="1.8" fill="#f6c431" stroke="#8a5a00" stroke-width=".6"/>`,
  b:`<path d="M-2.4 15c-.9-6.5-.5-16 .5-24-1.1-2.8.4-5.8 2.3-5.8S4.1-11.8 2.8-9c.7 8.4.9 17.4-.4 24z" fill="#a8743a" stroke="#4a2e12" stroke-width=".9"/><path d="M-.4-11.5c-.3 6-.1 16 .2 25" stroke="#d4a066" stroke-width=".9" fill="none"/><circle cx="-.9" cy="-3" r="1.1" fill="#4a2e12"/><circle cx="1.1" cy="3.4" r="1.1" fill="#4a2e12"/><circle cx="-.5" cy="9.6" r="1.1" fill="#4a2e12"/><path d="M1.6-12.5q3-2.5 5-1.5-2 2.6-5 2.3" fill="#4d7c0f"/>`};
const NP_LAY={2:[[30,27],[30,63]],3:[[30,22],[30,45],[30,68]],4:[[20,26],[40,26],[20,64],[40,64]],5:[[20,24],[40,24],[30,45],[20,66],[40,66]],
  6:[[20,23],[40,23],[20,45],[40,45],[20,67],[40,67]],7:[[20,21],[40,21],[30,34],[20,49],[40,49],[20,70],[40,70]]};
const NP_ESC={o:{2:.95,3:.85,4:.85,5:.8,6:.72,7:.66},c:{2:.95,3:.85,4:.85,5:.8,6:.72,7:.66},e:{2:1,3:.74,4:.8,5:.7,6:.6,7:.52},b:{2:1,3:.74,4:.8,5:.7,6:.6,7:.52}};
const npPip=(p,x,y,k,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${NP_PIP[p]}</g>`;
function npMarco(p){const n=NP_PAUSAS[p],gw=3.2,gs=2.6;let segs=[[5,55]];
  if(n){const tot=n*gw+(n-1)*gs,g0=30-tot/2;segs=[];let x=5;for(let i=0;i<n;i++){const a=g0+i*(gw+gs);segs.push([x,a]);x=a+gw}segs.push([x,55])}
  const h=y=>segs.map(([a,b])=>`M${a} ${y}H${b}`).join("");
  return`<path d="${h(5)}${h(85)}M5 5V85M55 5V85" stroke="${NP_COL[p]}" stroke-width="1.1" fill="none"/>`}
// Figuras gauchas: 10 = sota (paisanito), 11 = caballo (gaucho a caballo), 12 = rey (el patrón, con corona)
function npFig(n,p){const sk="#eab68c",ln="#3a2414",po=NP_PONCHO[p],co=NP_COL[p];
  const cara=(cx,cy,r)=>`<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r*1.12}" fill="${sk}" stroke="${ln}" stroke-width=".7"/><circle cx="${cx-2.1}" cy="${cy-.6}" r=".8" fill="${ln}"/><circle cx="${cx+2.1}" cy="${cy-.6}" r=".8" fill="${ln}"/>`;
  const sombrero=(cx,cy,w)=>`<ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${w*.2}" fill="#2a1a10"/><path d="M${cx-w*.5} ${cy+.1}q0-${w*.6} ${w*.5}-${w*.6}t${w*.5} ${w*.6}z" fill="#2a1a10"/><path d="M${cx-w*.48} ${cy-w*.18}h${w*.96}" stroke="${co}" stroke-width="1"/>`;
  if(n===10)return`<path d="M23 64h14l1.5 13h-5.2L30 69l-3.3 8h-5.2z" fill="#3b2a1e" stroke="${ln}" stroke-width=".6"/><path d="M21.5 76.8h6M32.5 76.8h6" stroke="#111" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M18 42q12-5 24 0l3 23H15z" fill="${po}" stroke="${ln}" stroke-width=".8"/><path d="M16.2 57.5h27.6" stroke="#f5efe0" stroke-width="1.6" stroke-dasharray="2.2 1.6"/><path d="M15.6 61.5h28.8" stroke="#f6c431" stroke-width="1.2"/>
    <path d="M26 40l4 5 4-5z" fill="#f5efe0" stroke="${ln}" stroke-width=".5"/>${cara(30,33.5,6)}<path d="M28 37q2 1.4 4 0" stroke="${ln}" stroke-width=".6" fill="none"/>${sombrero(30,27.4,10)}
    <path d="M41 46l4.5 4.5" stroke="${po}" stroke-width="3.4" stroke-linecap="round"/>${npPip(p,46,53,.55,p==="e"||p==="b"?20:0)}`;
  if(n===11)return`<path d="M14 54q-5 4-3 12" stroke="${ln}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M18 61v16M23 61v16M38 61v16M42 60v17" stroke="#6b4220" stroke-width="2.5" stroke-linecap="round"/><path d="M18 76.5v1.2M23 76.5v1.2M38 76.5v1.2M42 76.5v1.2" stroke="#111" stroke-width="2.6"/>
    <path d="M14.5 58q1-7 11-7h12q5-9 9.5-9.5l3.5 2.2-1.6 4.2-4 1.2q-1.2 6-3.4 9.2.9 1.8.6 3.7H17q-3.2 0-2.5-4z" fill="#8b5a2b" stroke="${ln}" stroke-width=".8"/><path d="M45 42.5q-4 4-6.5 9.5" stroke="${ln}" stroke-width="2" fill="none"/><circle cx="47.6" cy="45.3" r=".75" fill="${ln}"/>
    <path d="M24 40q6-4 12 0l2.2 15H21.8z" fill="${po}" stroke="${ln}" stroke-width=".8"/><path d="M22.4 51h15.2" stroke="#f5efe0" stroke-width="1.3" stroke-dasharray="2 1.4"/><path d="M28 55l-1 8" stroke="#3b2a1e" stroke-width="3"/><path d="M26.4 63.5h2.4" stroke="#111" stroke-width="2.2" stroke-linecap="round"/>
    ${cara(30,33.5,5.2)}<path d="M27.6 36.2q2.4-1.5 4.8 0" stroke="${ln}" stroke-width="1.1" fill="none"/>${sombrero(30,28.6,8.6)}<path d="M24.5 43l-5-5" stroke="${po}" stroke-width="3" stroke-linecap="round"/>${npPip(p,17,35,.5,p==="e"||p==="b"?-25:0)}`;
  let guarda="";for(let x=16.5;x<44;x+=4)guarda+=`<path d="M${x} 71.2l1.5-1.5 1.5 1.5-1.5 1.5z" fill="#111"/>`;
  return`<path d="M17 45q13-6 26 0l3 33H14z" fill="${po}" stroke="${ln}" stroke-width=".8"/><path d="M14.6 71.2h30.8" stroke="#f5efe0" stroke-width="3.2"/>${guarda}<path d="M22 45q8 6 16 0" stroke="#f6c431" stroke-width="1.6" fill="none"/>
    ${cara(30,34.5,6.2)}<path d="M24.2 36q0 9 5.8 10 5.8-1 5.8-10-2.8 3-5.8 3t-5.8-3z" fill="#7a6656" stroke="${ln}" stroke-width=".5"/><path d="M27 37.4q3-1.6 6 0" stroke="#4a3a2e" stroke-width="1.3" fill="none"/>
    <path d="M23.4 29.2l-.5-7.2 3.4 3.3L30 19.4l3.7 5.9 3.4-3.3-.5 7.2z" fill="#f6c431" stroke="#8a5a00" stroke-width=".7"/><circle cx="30" cy="26.4" r="1" fill="#b91c1c"/><circle cx="25.6" cy="27" r=".7" fill="#1e4d8c"/><circle cx="34.4" cy="27" r=".7" fill="#1e4d8c"/>
    <path d="M41 49l4 4" stroke="${po}" stroke-width="3.4" stroke-linecap="round"/>${npPip(p,45.5,56,.55,p==="e"||p==="b"?15:0)}`}
function npAncho(p){
  if(p==="o"){let r="";for(let i=0;i<16;i++){const a=i*Math.PI/8,a1=a-.13,a2=a+.13,R1=15,R2=i%2?20:23;
      r+=`<path d="M${30+R1*Math.cos(a1)} ${45+R1*Math.sin(a1)}L${30+R2*Math.cos(a)} ${45+R2*Math.sin(a)}L${30+R1*Math.cos(a2)} ${45+R1*Math.sin(a2)}z" fill="#f6c431" stroke="#8a5a00" stroke-width=".5"/>`}
    return r+`<circle cx="30" cy="45" r="14.5" fill="#f6c431" stroke="#8a5a00" stroke-width="1.2"/><circle cx="30" cy="45" r="11.5" fill="#efb52a" stroke="#c48a10" stroke-width=".6"/>
      <path d="M24.5 41.5q2-1.6 4 0M31.5 41.5q2-1.6 4 0" stroke="#7a4a00" stroke-width="1" fill="none"/><circle cx="26.5" cy="43" r=".9" fill="#7a4a00"/><circle cx="33.5" cy="43" r=".9" fill="#7a4a00"/><path d="M30 43v4.5l-1.3.6" stroke="#7a4a00" stroke-width=".9" fill="none"/><path d="M26 50q4 3 8 0" stroke="#7a4a00" stroke-width="1" fill="none"/>`}
  if(p==="c")return`${npPip(p,30,45,2.3)}<circle cx="22" cy="31" r="1.2" fill="#f6c431"/><circle cx="38" cy="31" r="1.2" fill="#f6c431"/><path d="M18 70q12 5 24 0" stroke="#b91c1c" stroke-width="1.2" fill="none"/>`;
  if(p==="e")return`<path d="M23 25q14 6 0 13q14 6 0 13q14 6 0 13" stroke="#b91c1c" stroke-width="1.8" fill="none" opacity=".85"/>${npPip(p,30,44,2.55)}`;
  return`<ellipse cx="22.5" cy="25" rx="4" ry="1.8" transform="rotate(-35 22.5 25)" fill="#4d7c0f"/><ellipse cx="38" cy="30" rx="4" ry="1.8" transform="rotate(30 38 30)" fill="#65a30d"/><ellipse cx="23" cy="45" rx="3.6" ry="1.7" transform="rotate(-25 23 45)" fill="#65a30d"/><ellipse cx="37.5" cy="57" rx="3.6" ry="1.7" transform="rotate(25 37.5 57)" fill="#4d7c0f"/>${npPip(p,30,45,2.45)}`}
const NP_CACHE={};
function tqNaipe(cd){if(NP_CACHE[cd])return NP_CACHE[cd];const n=parseInt(cd,10),p=cd.slice(-1),col=NP_COL[p];
  let mid;if(n===1)mid=npAncho(p);else if(n>=10)mid=npFig(n,p);
  else{const lay=n===3&&p==="o"?[[19,23],[30,45],[41,67]]:NP_LAY[n],k=NP_ESC[p][n],tall=p==="e"||p==="b";
    mid=lay.map(([x,y])=>npPip(p,x,y,k,tall&&n>3?(x<30?-14:x>30?14:0):0)).join("")}
  const num=`<text x="7.6" y="14.6" font-size="9.5" font-weight="800" font-family="Georgia,'Times New Roman',serif" fill="${col}">${n}</text>`;
  return NP_CACHE[cd]=`<svg viewBox="0 0 60 90" class="naipe"><rect x=".5" y=".5" width="59" height="89" rx="5" fill="#fbf6e9" stroke="#d6c9ab" stroke-width=".8"/>${npMarco(p)}${num}<g transform="rotate(180 30 45)">${num}</g>${mid}</svg>`}
function tqCard(cd,cls=""){return`<div class="tcard ${cls}" data-c="${cd}">${tqNaipe(cd)}</div>`}
const TQ_DORSO=`<svg viewBox="0 0 60 90" class="naipe"><defs><pattern id="npDor" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M4 0L8 4 4 8 0 4z" fill="#9b1c1c"/><circle cx="4" cy="4" r="1" fill="#f6c431"/></pattern></defs><rect x=".5" y=".5" width="59" height="89" rx="5" fill="#6b1111" stroke="#3a0a0a"/><rect x="4" y="4" width="52" height="82" rx="3" fill="url(#npDor)" stroke="#f6c431" stroke-width="1"/><circle cx="30" cy="45" r="9" fill="#6b1111" stroke="#f6c431" stroke-width="1.2"/><text x="30" y="48.5" text-anchor="middle" font-size="8" font-weight="800" font-family="Georgia,serif" fill="#f6c431">JV</text></svg>`;

/* ======================= Fósforos (papel del anotador) ======================= */
function tqFos(n,meta){const rows=meta/15;let s="",y=2;
  for(let r=0;r<rows;r++){for(let g=0;g<3;g++){const k=Math.max(0,Math.min(5,n-(r*15+g*5))),x=2+g*36,S=26;
      const L=[[x,y+S,x,y],[x,y,x+S,y],[x+S,y,x+S,y+S],[x+S,y+S,x,y+S],[x,y+S,x+S,y]];
      L.forEach((l,j)=>{const on=j<k;s+=`<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" stroke="${on?"#c98a45":"rgba(90,58,31,.13)"}" stroke-width="3.4" stroke-linecap="round"/>`+(on?`<circle cx="${l[2]}" cy="${l[3]}" r="2.9" fill="#c81e1e"/>`:"")})}
    y+=26;if(r<rows-1){y+=14;s+=`<line x1="0" y1="${y-7}" x2="104" y2="${y-7}" stroke="rgba(90,58,31,.45)" stroke-dasharray="3 3"/>`}}
  return`<svg class="fos" viewBox="-2 -2 108 ${y+4}">${s}</svg>`}

/* ======================= Juance, el gaucho de la pulpería ======================= */
const TQ_JUANCE=`<svg viewBox="0 0 64 64" class="juance"><circle cx="32" cy="32" r="31" fill="#e8c48a" stroke="#6b4220" stroke-width="2"/>
  <path d="M8 58q4-14 24-15 20 1 24 15-10 6-24 6T8 58z" fill="#9f1239" stroke="#3a2414" stroke-width="1"/><path d="M10 56q22-5 44 0" stroke="#f6c431" stroke-width="2" stroke-dasharray="3 2" fill="none"/>
  <path d="M26 43l6 7 6-7z" fill="#f5efe0" stroke="#3a2414" stroke-width=".8"/>
  <ellipse cx="18.5" cy="33" rx="3" ry="4" fill="#e3a77a" stroke="#3a2414"/><ellipse cx="45.5" cy="33" rx="3" ry="4" fill="#e3a77a" stroke="#3a2414"/>
  <ellipse cx="32" cy="32" rx="13" ry="14.5" fill="#eab68c" stroke="#3a2414" stroke-width="1.2"/>
  <path d="M24 28q3-2.5 6-.6M34 27.4q3-1.9 6 .6" stroke="#3a2414" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="27" cy="31" rx="1.4" ry="1.8" fill="#2a1a10"/><path d="M35.4 31.2q1.6-1.4 3.2 0" stroke="#2a1a10" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="32" cy="35" rx="3.2" ry="3.8" fill="#e3a07a" stroke="#3a2414"/>
  <path d="M21 40q5-5 11-2 6-3 11 2-5 1.5-11-.8-6 2.3-11 .8z" fill="#3a2414"/><path d="M28 43.5q4 2.4 8 0" stroke="#7a2a1a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <ellipse cx="32" cy="20" rx="23" ry="4.6" fill="#24160c"/><path d="M20 20.4q0-12 12-12t12 12z" fill="#24160c"/><path d="M20.6 17.2h22.8" stroke="#c9a24a" stroke-width="2.2"/></svg>`;

/* ======================= La pulpería (pantalla de entrada) ======================= */
function tqGaucho(x,y,s,flip,o){const sk=o.skin||"#e8b48a",ln="#2b1a0d";
  const side=`<path d="M-30 12Q-30-38-2-46Q26-40 30 12Z" fill="${o.poncho}" stroke="${ln}" stroke-width="1.4"/><path d="M-29-6Q0-13 29-6" stroke="${o.stripe}" stroke-width="4" fill="none"/><path d="M-30 3Q0-4 30 3" stroke="#f5efe0" stroke-width="2" stroke-dasharray="3 3" fill="none"/>
    <path d="M-8-46H8L0-35Z" fill="${o.panu}"/><rect x="-4" y="-53" width="8" height="8" fill="${sk}"/>
    <path d="M-13-68q-4 10 3 17" stroke="${o.pelo}" stroke-width="3.5" fill="none"/><ellipse cx="0" cy="-66" rx="14" ry="16" fill="${sk}" stroke="${ln}" stroke-width="1.5"/><ellipse cx="-9" cy="-64" rx="3" ry="4.5" fill="${sk}" stroke="${ln}"/>
    <path d="M8-71q14 1 15 10 0 7-10 6" fill="${sk}" stroke="${ln}" stroke-width="1.5"/><ellipse cx="6" cy="-72" rx="1.8" ry="2.4" fill="#1a1008"/><path d="M1-78q5-4 10 0" stroke="${ln}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M3-56q9-7 20-1-5 3-10 2-5 3-10-1z" fill="${o.pelo}"/><path d="M7-51q4 2 7 0" stroke="#7a2a1a" stroke-width="1.3" fill="none"/>
    <path d="M-23-79Q0-87 25-79Q0-74-23-79Z" fill="${o.hat}"/><path d="M-11-80Q-11-96 1-96Q13-96 12-80Z" fill="${o.hat}"/><path d="M-11-84Q1-87 12-84" stroke="${o.band}" stroke-width="2.6" fill="none"/>
    <path d="M14-38Q26-30 30-18" stroke="${o.poncho}" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="31" cy="-18" r="4.5" fill="${sk}" stroke="${ln}"/>
    <g transform="translate(31 -22)"><rect x="-4" y="-14" width="9" height="13" rx="1" fill="#fbf6e9" stroke="#333" transform="rotate(-24)"/><rect x="-4" y="-14" width="9" height="13" rx="1" fill="#fbf6e9" stroke="#333"/><rect x="-4" y="-14" width="9" height="13" rx="1" fill="#fbf6e9" stroke="#333" transform="rotate(24)"/></g>`;
  const front=`<path d="M-34 12Q-32-38 0-46Q32-38 34 12Z" fill="${o.poncho}" stroke="${ln}" stroke-width="1.4"/><path d="M-33-4Q0-11 33-4" stroke="${o.stripe}" stroke-width="4" fill="none"/><path d="M-34 5Q0-2 34 5" stroke="#f5efe0" stroke-width="2" stroke-dasharray="3 3" fill="none"/>
    <path d="M-9-46H9L0-34Z" fill="${o.panu}"/><ellipse cx="-15" cy="-66" rx="3.4" ry="5" fill="${sk}" stroke="${ln}"/><ellipse cx="15" cy="-66" rx="3.4" ry="5" fill="${sk}" stroke="${ln}"/>
    <ellipse cx="0" cy="-67" rx="15" ry="17" fill="${sk}" stroke="${ln}" stroke-width="1.5"/>${o.barba?`<path d="M-13-62q0 18 13 20 13-2 13-20-6 6-13 6t-13-6z" fill="${o.pelo}"/>`:""}
    <path d="M-10-77q4-4 8-1M2-78q4-3 8 1" stroke="${ln}" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="-6" cy="-71" rx="1.8" ry="2.4" fill="#1a1008"/><ellipse cx="6" cy="-71" rx="1.8" ry="2.4" fill="#1a1008"/>
    <ellipse cx="0" cy="-64" rx="4.6" ry="6" fill="${sk}" stroke="${ln}" stroke-width="1.3"/><path d="M-15-55q7-8 15-3 8-5 15 3-7 1-15-1.5-8 2.5-15 1.5z" fill="${o.pelo}"/>
    <ellipse cx="0" cy="-82" rx="25" ry="5" fill="${o.hat}"/><path d="M-13-83Q-12-100 0-100Q12-100 13-83Z" fill="${o.hat}"/><path d="M-12.5-87H12.5" stroke="${o.band}" stroke-width="2.6"/>
    ${o.cartas?`<path d="M-20-30q10 8 20 6M20-30q-10 8-20 6" stroke="${o.poncho}" stroke-width="9" stroke-linecap="round" fill="none"/><g transform="translate(0 -26)"><rect x="-5" y="-15" width="10" height="14" rx="1" fill="#fbf6e9" stroke="#333" transform="rotate(-20)"/><rect x="-5" y="-15" width="10" height="14" rx="1" fill="#fbf6e9" stroke="#333"/><rect x="-5" y="-15" width="10" height="14" rx="1" fill="#fbf6e9" stroke="#333" transform="rotate(20)"/></g><circle cx="-3" cy="-24" r="4" fill="${sk}" stroke="${ln}"/><circle cx="3" cy="-24" r="4" fill="${sk}" stroke="${ln}"/>`:""}`;
  return`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">${o.front?front:side}</g>`}
function tqPulperia(){let tablas="",guarda="";for(let x=18;x<360;x+=26)tablas+=`<path d="M${x} 16V240" stroke="rgba(60,30,10,.35)" stroke-width="2"/>`;
  for(let x=36,i=0;x<328;x+=9,i++)guarda+=`<path d="M${x} 194.5l4.5-4 4.5 4-4.5 4z" fill="${i%2?"#111":"#f5efe0"}"/>`;
  return`<svg viewBox="0 0 360 240" class="pulperia" role="img" aria-label="Gauchos jugando al truco en una pulpería">
  <defs><linearGradient id="tqpW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9824a"/><stop offset="1" stop-color="#7d4a26"/></linearGradient>
    <linearGradient id="tqpS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ff"/><stop offset="1" stop-color="#fff1c9"/></linearGradient>
    <radialGradient id="tqpG"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
  <rect width="360" height="240" fill="url(#tqpW)"/>${tablas}<rect width="360" height="16" fill="#4a2c16"/><rect y="16" width="360" height="4" fill="rgba(0,0,0,.25)"/>
  <rect x="22" y="38" width="78" height="66" fill="url(#tqpS)"/><path d="M25 92q20-14 40-4 18-10 33 2v14H25z" fill="#7fb069"/><circle cx="84" cy="54" r="6" fill="#ffd166"/>
  <rect x="22" y="38" width="78" height="66" fill="none" stroke="#4a2c16" stroke-width="6"/><path d="M61 38V104M22 71H100" stroke="#4a2c16" stroke-width="4"/>
  <path d="M100 42V104L210 240H150Z" fill="#fff3c4" opacity=".12"/>
  <path d="M142 34a8 8 0 1 0 16 0" stroke="#8a8a8a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="150" cy="25" r="1.5" fill="#444"/>
  <rect x="248" y="46" width="102" height="5" fill="#4a2c16"/><rect x="256" y="24" width="9" height="22" rx="2" fill="#2f5d3a"/><rect x="258.5" y="16" width="4" height="9" fill="#2f5d3a"/>
  <rect x="272" y="28" width="10" height="18" rx="2" fill="#6b3b1a"/><rect x="275" y="21" width="4" height="8" fill="#6b3b1a"/><rect x="289" y="22" width="8" height="24" rx="2" fill="#8fb3a8" opacity=".85"/><rect x="291" y="15" width="4" height="8" fill="#8fb3a8"/>
  <ellipse cx="312" cy="38" rx="9" ry="8" fill="#c8a165"/><rect x="306" y="28" width="12" height="4" fill="#8a5a2b"/><rect x="328" y="25" width="9" height="21" rx="2" fill="#2f5d3a"/><rect x="330.5" y="17" width="4" height="9" fill="#2f5d3a"/>
  <g transform="translate(330 120) rotate(-18)"><rect x="-2.5" y="-46" width="5" height="40" fill="#5a3a1f"/><rect x="-4" y="-52" width="8" height="8" rx="1.5" fill="#3a2414"/><circle cy="0" r="12" fill="#b8742e" stroke="#5a3a1f" stroke-width="1.5"/><circle cy="-13" r="9" fill="#b8742e" stroke="#5a3a1f" stroke-width="1.5"/><circle cy="-4" r="3.6" fill="#3a2414"/><path d="M-1.5-44V8M1.5-44V8" stroke="#eee" stroke-width=".5"/></g>
  <circle cx="200" cy="44" r="70" fill="url(#tqpG)"/><path d="M200 0V28" stroke="#2b1a0d" stroke-width="2"/><path d="M190 28h20l-3 17h-14z" fill="#2b1a0d"/><rect x="193.5" y="30" width="13" height="12" fill="#ffd98a"/>
  ${tqGaucho(238,176,.82,false,{front:1,poncho:"#8a5a2b",stripe:"#f5efe0",panu:"#1e40af",hat:"#6b4a2b",band:"#2b1a0d",pelo:"#cfcfcf",skin:"#dca37a",barba:1})}
  ${tqGaucho(178,182,.9,false,{front:1,cartas:1,poncho:"#3b4a6b",stripe:"#c9a24a",panu:"#c1121f",hat:"#4a3020",band:"#c9a24a",pelo:"#3a2414"})}
  ${tqGaucho(74,184,1.02,false,{poncho:"#7a1f1f",stripe:"#e0b04a",panu:"#f5efe0",hat:"#1b120b",band:"#8a5a2b",pelo:"#2b1a0d"})}
  ${tqGaucho(290,184,1.02,true,{poncho:"#556b2f",stripe:"#f5efe0",panu:"#1e40af",hat:"#2b2b2b",band:"#c1121f",pelo:"#5b5b5b",skin:"#e3a77a"})}
  <path d="M30 178H330L352 204H8Z" fill="#6e4322"/><path d="M48 176H312L330 200H30Z" fill="#a3161a"/><path d="M33 190.5H327V198.5H33Z" fill="#7a0f12"/>${guarda}
  <rect x="8" y="204" width="344" height="36" fill="#4e2f17"/><path d="M8 204H352" stroke="#2b1a0d" stroke-width="2"/>
  <g transform="translate(120 172)"><ellipse rx="9" ry="10.5" fill="#6b8e23" stroke="#33470f" stroke-width="1.2"/><ellipse cy="-8" rx="5.5" ry="2.2" fill="#3a2414"/><path d="M2-8L9-22" stroke="#c0c0c0" stroke-width="2" stroke-linecap="round"/></g>
  <g transform="translate(252 170)"><path d="M-12 4q0-14 12-14t12 14z" fill="#3d3d3d" stroke="#1a1a1a"/><path d="M11 -2q8-4 10-10" stroke="#3d3d3d" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-8-9q8-12 16 0" stroke="#1a1a1a" stroke-width="2" fill="none"/><rect x="-13" y="3" width="26" height="3" rx="1" fill="#2a2a2a"/></g>
  <g transform="translate(176 184) rotate(-8)"><rect x="-7" y="-10" width="14" height="20" rx="1.5" fill="#fbf6e9" stroke="#333"/><circle r="4" fill="#f6c431" stroke="#8a5a00"/></g>
  <g transform="translate(196 186) rotate(10)"><rect x="-7" y="-10" width="14" height="20" rx="1.5" fill="#fbf6e9" stroke="#333"/><path d="M0-7V5" stroke="#1e4d8c" stroke-width="2.2"/></g>
  <path d="M212 186l9-3M214 189l9-2M213 192l8-4" stroke="#c98a45" stroke-width="1.6" stroke-linecap="round"/></svg>`}

/* ======================= Milonga de fondo (guitarra punteada, compuesta acá) ======================= */
const TQM={on:store.get("truco.musica",true),buf:{},out:null,step:0,next:0,tid:null};
function tqPluck(f,bright){const a=ac(),key=f.toFixed(2)+"|"+bright;if(TQM.buf[key])return TQM.buf[key];
  const sr=a.sampleRate,len=Math.floor(sr*2.4),b=a.createBuffer(1,len,sr),d=b.getChannelData(0),N=Math.max(2,Math.round(sr/f)),ring=new Float32Array(N);
  let last=0;for(let i=0;i<N;i++){last=last*(1-bright)+(Math.random()*2-1)*bright;ring[i]=last}
  let idx=0;for(let i=0;i<len;i++){const nx=(idx+1)%N,v=ring[idx];d[i]=v;ring[idx]=.4985*(v+ring[nx]);idx=nx}
  const fade=Math.floor(len*.15);for(let i=0;i<fade;i++)d[len-1-i]*=i/fade;
  return TQM.buf[key]=b}
function tqNota(f,t,vol,bright=.55){const a=ac(),s=a.createBufferSource(),g=a.createGain();s.buffer=tqPluck(f,bright);g.gain.value=vol;s.connect(g);g.connect(TQM.out);s.start(t)}
const TQ_COMP=["Am","Am","E7","E7","E7","E7","Am","Am","Am","A7","Dm","Dm","Am","E7","Am","E7"];
const TQ_BAJO={Am:[110,164.81,110],E7:[82.41,123.47,82.41],Dm:[73.42,110,73.42],A7:[110,164.81,110]};
const TQ_ACORDE={Am:[220,261.63,329.63],E7:[207.65,246.94,293.66,329.63],Dm:[293.66,349.23,440],A7:[220,277.18,392]};
const TQ_MELO=[[[0,440],[3,523.25],[6,659.25]],[[0,587.33],[3,523.25],[6,493.88]],[[0,493.88],[3,415.3],[6,493.88]],[[0,587.33],[4,523.25]],
  [[0,493.88],[3,440],[6,415.3]],[[0,329.63]],[[0,440],[3,493.88],[6,523.25]],[[0,440]],
  [[0,659.25],[2,587.33],[4,523.25],[6,493.88]],[[0,440],[2,554.37],[4,659.25],[6,783.99]],[[0,698.46],[2,659.25],[4,587.33],[6,440]],[[0,587.33],[4,698.46]],
  [[0,659.25],[2,523.25],[4,440],[6,523.25]],[[0,493.88],[2,587.33],[4,415.3],[6,493.88]],[[0,440],[2,523.25],[4,659.25],[6,523.25]],[[0,493.88],[4,415.3]]];
function tqPaso(i,t){const bar=(i>>3)%16,st=i%8,ch=TQ_COMP[bar];
  const bi=[0,3,6].indexOf(st);if(bi>=0)tqNota(TQ_BAJO[ch][bi],t,.6,.35);
  if(st===2||st===5||st===7)TQ_ACORDE[ch].forEach((f,k)=>tqNota(f,t+k*.014,st===7?.07:.12,.5));
  const m=TQ_MELO[bar].find(x=>x[0]===st);if(m&&(i>>7)%2===0||m&&bar>=8)tqNota(m[1],t+.004,.34,.7)}
const tqMusOn=()=>TQM.on&&S.sound;
function tqMusStop(){if(TQM.tid){clearInterval(TQM.tid);TQM.tid=null}}
function tqMusica(on){if(!on){tqMusStop();return}if(!tqMusOn()||TQM.tid)return;const a=ac();
  if(!TQM.out){const g=a.createGain(),lp=a.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3200;g.gain.value=.17;g.connect(lp);lp.connect(a.destination);TQM.out=g}
  const sem=60/94/4;TQM.next=a.currentTime+.15;TQM.step=0;
  TQM.tid=setInterval(()=>{if(!tqMusOn()){tqMusStop();return}if(TQM.next<a.currentTime)TQM.next=a.currentTime+.05;while(TQM.next<a.currentTime+.35){tqPaso(TQM.step,TQM.next);TQM.next+=sem;TQM.step++}},90)}
// al salir del juego: se apaga la música y vuelve el fondo normal
const _stopAllTq=stopAll;stopAll=function(){tqMusStop();document.body.classList.remove("tq-on");_stopAllTq()};
function tqAmbiente(){document.body.classList.add("tq-on");tqMusica(true)}
function tqMusBtn(){return`<button class="pill tq-mus" aria-label="Música">${TQM.on?"🎵":"🔇"}</button>`}
function tqMusBind(root){root.querySelectorAll(".tq-mus").forEach(b=>b.onclick=()=>{TQM.on=!TQM.on;store.set("truco.musica",TQM.on);b.textContent=TQM.on?"🎵":"🔇";
  if(TQM.on){if(!S.sound)toast("🔇 Prendé el sonido (arriba en el inicio) para escuchar la milonga");tqMusica(true)}else tqMusStop()})}
