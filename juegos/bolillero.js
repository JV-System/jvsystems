/* La Juntada · Bolillero: al sacar una bolilla aparece por encima de todo un bolillero de alambre que gira,
   cae la bolilla por la canaleta, viene al centro en grande con el número y Juance lo canta.
   Uso: bolillero(n,{voz:true,corto:false}). Tocar en cualquier lado lo cierra. */
const BBX_COL=["#e11d48","#f97316","#eab308","#16a34a","#0891b2","#2563eb","#7c3aed","#c026d3","#db2777"]; // un color por decena
const bbxCol=n=>BBX_COL[Math.min(8,Math.floor((n-1)/10))];
const BBX_U=["","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte",
  "veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
const BBX_D=["","","","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
const bbxPalabra=n=>n<30?BBX_U[n]:BBX_D[Math.floor(n/10)]+(n%10?" y "+BBX_U[n%10]:"");
const BBX_DICHOS={1:"¡El primerito!",7:"¡El de la suerte!",15:"¡La niña bonita!",22:"¡Los patitos!",33:"¡La edad de Cristo!",77:"¡Las banderitas!",88:"¡Las gorditas!",90:"¡El abuelo!"};

function bbxSVG(){ // bolillero de alambre con manija, visto de frente
  const cx=150,cy=128,R=96,hex=a=>Array.from({length:6},(_,i)=>{const t=(i*60+a)*Math.PI/180;return[cx+R*Math.cos(t),cy+R*Math.sin(t)]});
  const H=hex(0),rng=rngSeed(hashStr("bolillero"));
  const bolas=Array.from({length:22},(_,i)=>{const a=rng()*Math.PI*2,r=Math.sqrt(rng())*68;const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a)*.9+12,n=1+Math.floor(rng()*90);
    return`<g class="bbx-b" style="animation-delay:-${(rng()*1.2).toFixed(2)}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="${bbxCol(n)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#fff" opacity=".92"/><circle cx="${(x-4).toFixed(1)}" cy="${(y-4).toFixed(1)}" r="2.6" fill="#fff" opacity=".7"/></g>`}).join("");
  return`<svg viewBox="0 0 300 300" class="bbx-svg" aria-hidden="true"><defs>
    <linearGradient id="bbxOro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f2c14e"/><stop offset=".7" stop-color="#b07a12"/><stop offset="1" stop-color="#6e4a05"/></linearGradient>
    <linearGradient id="bbxMad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4b1f"/><stop offset="1" stop-color="#4a2410"/></linearGradient>
    <radialGradient id="bbxVid" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <clipPath id="bbxClip"><polygon points="${H.map(p=>p.join(",")).join(" ")}"/></clipPath></defs>
    <ellipse cx="150" cy="282" rx="118" ry="10" fill="#000" opacity=".35"/>
    <path d="M60 270 L240 270 L226 248 L74 248Z" fill="url(#bbxMad)" stroke="#2b1408" stroke-width="2"/>
    <path d="M74 248 L226 248" stroke="#c98a4b" stroke-width="2" opacity=".6"/>
    <path d="M96 248 L150 ${cy} M204 248 L150 ${cy}" stroke="url(#bbxOro)" stroke-width="9" stroke-linecap="round"/>
    <path d="M222 ${cy+70} Q240 ${cy+92} 262 ${cy+104} L262 ${cy+114} Q236 ${cy+104} 214 ${cy+80}Z" fill="url(#bbxOro)" stroke="#6e4a05" stroke-width="1.5"/>
    <g class="bbx-tambor" style="transform-origin:${cx}px ${cy}px">
      <g clip-path="url(#bbxClip)"><circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(20,10,4,.55)"/><g class="bbx-bolas" style="transform-origin:${cx}px ${cy}px">${bolas}</g><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#bbxVid)"/></g>
      <polygon points="${H.map(p=>p.join(",")).join(" ")}" fill="none" stroke="url(#bbxOro)" stroke-width="7" stroke-linejoin="round"/>
      ${H.map(p=>`<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="#f2c14e" stroke-width="2" opacity=".75"/>`).join("")}
      <polygon points="${hex(0).map(p=>[(cx+(p[0]-cx)*.55).toFixed(1),(cy+(p[1]-cy)*.55).toFixed(1)].join(",")).join(" ")}" fill="none" stroke="#f2c14e" stroke-width="2" opacity=".65"/>
      ${H.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5" fill="url(#bbxOro)" stroke="#6e4a05"/>`).join("")}
      <path d="M${cx} ${cy} L${cx+62} ${cy-58}" stroke="url(#bbxOro)" stroke-width="7" stroke-linecap="round"/><circle cx="${cx+62}" cy="${cy-58}" r="10" fill="#8a1c1c" stroke="#3b0a0a" stroke-width="2"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="13" fill="url(#bbxOro)" stroke="#6e4a05" stroke-width="2"/><circle cx="${cx-3}" cy="${cy-3}" r="4" fill="#fff" opacity=".6"/>
  </svg>`}

let bbxActual=null;
/* o.giro: ms que gira (si no, según corto). o.onSale(): se llama cuando la bolilla sale por la canaleta (o si cierran antes):
   el que canta recién ahí manda la bolilla a los demás, así nadie la ve antes. o.espera: n=null, gira hasta que llamen el.sale(n). */
function bolillero(n,o={}){
  if(bbxActual)bbxActual.cerrar(true);
  const corto=!!o.corto,quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el=document.createElement("div");el.className="bbx"+(corto?" corto":"");
  el.innerHTML=`<div class="bbx-esc">${bbxSVG()}</div><div class="bbx-bola"><span><b></b></span></div><div class="bbx-txt"></div>`;
  document.body.appendChild(el);
  const esc=el.querySelector(".bbx-esc"),bola=el.querySelector(".bbx-bola"),txt=el.querySelector(".bbx-txt");
  const giro=quieto?0:o.giro!=null?o.giro:corto?700:1300,timers=[];let cerrado=false,salio=false;
  const T=(f,ms)=>timers.push(setTimeout(f,ms));
  const avisar=()=>{if(salio)return;salio=true;if(o.onSale)try{o.onSale()}catch(e){}};
  const cerrar=(ya)=>{if(cerrado)return;cerrado=true;timers.forEach(clearTimeout);if(bbxActual&&bbxActual.el===el)bbxActual=null;
    if(n!=null)avisar();
    if(ya){el.remove();return}el.classList.add("chau");setTimeout(()=>el.remove(),320)};
  bbxActual={el,cerrar};el.onclick=()=>cerrar();
  requestAnimationFrame(()=>el.classList.add("on"));
  const tambor=el.querySelector(".bbx-tambor"),bolas=el.querySelector(".bbx-bolas");
  if(o.espera){tambor.style.animation="bbx-gira 1300ms linear infinite";bolas.style.animation="bbx-revuelve 1300ms ease-in-out infinite";T(()=>cerrar(),12000)}
  else{tambor.style.animation=giro?`bbx-gira ${giro}ms cubic-bezier(.45,.05,.35,1) both`:"none";bolas.style.animation=giro?`bbx-revuelve ${giro}ms ease-in-out both`:"none"}
  // traqueteo de las bolillas mientras gira
  if(giro&&!corto&&!o.espera)for(let t=60;t<giro-80;t+=55+Math.random()*70)T(()=>tone(1400+Math.random()*1600,.025,"square",.025),t);
  // sale la bolilla por la canaleta y viene al centro en grande
  const sale=num=>{if(cerrado)return;n=num;timers.forEach(clearTimeout);timers.length=0;avisar();
    const dicho=BBX_DICHOS[n]||BCALL[n]||"";bola.style.setProperty("--bc",bbxCol(n));bola.querySelector("b").textContent=n;
    const pal=bbxPalabra(n);txt.innerHTML=`<div class="bbx-pal">${pal[0].toUpperCase()+pal.slice(1)}</div>${dicho?`<div class="bbx-dicho">${dicho}</div>`:""}`;
    const r=esc.getBoundingClientRect(),k=r.width/300,sx=r.left+262*k,sy=r.top+(128+109)*k;
    const b=bola.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2,s0=22*k/b.width;
    tone(320,.18,"triangle",.12,0,820);vib(30);T(()=>esc.classList.add("atras"),corto?180:330);
    bola.style.visibility="visible";
    const a=bola.animate([
      {transform:`translate(${sx-bx}px,${sy-by}px) scale(${s0}) rotate(-200deg)`,offset:0},
      {transform:`translate(${sx-bx+26*k}px,${sy-by+6*k}px) scale(${s0*1.1}) rotate(-120deg)`,offset:.22},
      {transform:`translate(0px,-30px) scale(1.12) rotate(10deg)`,offset:.78},
      {transform:`translate(0,0) scale(1) rotate(0deg)`,offset:1}],{duration:quieto?1:corto?520:780,easing:"cubic-bezier(.3,.7,.25,1)",fill:"both"});
    a.onfinish=()=>{if(cerrado)return;bola.classList.add("lista");txt.classList.add("on");tone(880,.12,"sine",.1);
      if(o.voz!==false)say("bingo_"+n);
      T(()=>cerrar(),o.ms||(corto?1700:2900))}};
  el.sale=sale;
  if(!o.espera)T(()=>sale(n),giro);
  return el}
/* Velocidad del automático del Bingo (la elige el que canta; queda guardada) */
const BVEL=[{k:"lento",n:"🐢 Lento",seg:14,giro:1500},{k:"normal",n:"Normal",seg:10,giro:1300},{k:"rapido",n:"Rápido",seg:7,giro:1000},{k:"turbo",n:"⚡ Turbo",seg:5,giro:650}];
const bVel=()=>BVEL.find(v=>v.k===store.get("bingo.vel","normal"))||BVEL[1];
const bVelOpts=()=>{const v=bVel();return{giro:v.giro,ms:Math.max(900,Math.min(2900,v.seg*1000-v.giro-780-700))}};
const bVelHTML=()=>`<div class="bvel"><span>Velocidad del automático</span><div class="seg">${BVEL.map(v=>`<button data-vel="${v.k}" class="${v.k===bVel().k?"on":""}">${v.n}</button>`).join("")}</div><small id="bVelSeg">Una bolilla cada ${bVel().seg} s</small></div>`;
function bVelBind(root,alCambiar){root.querySelectorAll("[data-vel]").forEach(b=>b.onclick=()=>{store.set("bingo.vel",b.dataset.vel);click();
  root.querySelectorAll("[data-vel]").forEach(x=>x.classList.toggle("on",x===b));const s=root.querySelector("#bVelSeg");if(s)s.textContent=`Una bolilla cada ${bVel().seg} s`;if(alCambiar)alCambiar()})}

(function(){const st=document.createElement("style");st.textContent=`
.bbx{position:fixed;inset:0;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
  background:radial-gradient(circle at 50% 42%,rgba(52,30,8,.94),rgba(4,6,12,.97) 72%);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  opacity:0;transition:opacity .22s;cursor:pointer;overflow:hidden}
.bbx.on{opacity:1}.bbx.chau{opacity:0;transition:opacity .3s}
.bbx::before{content:"";position:absolute;inset:-20%;background:repeating-conic-gradient(from 0deg at 50% 45%,rgba(255,200,80,.06) 0 8deg,transparent 8deg 20deg);animation:bbx-rayos 14s linear infinite;pointer-events:none}
.bbx-esc{position:absolute;top:50%;left:50%;width:min(78vw,340px);transform:translate(-50%,-58%);transition:transform .7s cubic-bezier(.3,.7,.25,1),opacity .7s,filter .7s}
.bbx-esc.atras{transform:translate(-50%,-112%) scale(.55);opacity:.38;filter:blur(1.5px)}
.bbx.corto .bbx-esc{width:min(62vw,260px)}
.bbx-svg{width:100%;display:block;filter:drop-shadow(0 18px 30px rgba(0,0,0,.6))}
.bbx-b{animation:bbx-salta .35s ease-in-out infinite alternate}
.bbx-bola{position:relative;z-index:2;width:min(64vw,270px);aspect-ratio:1;border-radius:50%;visibility:hidden;display:grid;place-items:center;
  background:radial-gradient(circle at 34% 28%,#fff 0,color-mix(in srgb,var(--bc) 35%,#fff) 14%,var(--bc) 48%,color-mix(in srgb,var(--bc) 55%,#000) 100%);
  box-shadow:0 40px 70px -28px #000,inset -16px -22px 40px rgba(0,0,0,.3),inset 10px 12px 26px rgba(255,255,255,.25)}
.bbx-bola::after{content:"";position:absolute;left:18%;top:11%;width:26%;height:15%;border-radius:50%;background:rgba(255,255,255,.55);filter:blur(4px);transform:rotate(-28deg)}
.bbx-bola span{width:60%;height:60%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#f1ece0);display:grid;place-items:center;box-shadow:inset 0 -6px 14px rgba(0,0,0,.14),0 0 0 4px rgba(255,255,255,.35)}
.bbx-bola b{font:800 clamp(64px,24vw,118px)/1 var(--disp);color:#1a1206;letter-spacing:-.04em}
.bbx-bola.lista{animation:bbx-late 1.6s ease-in-out infinite}
.bbx-bola.lista span{animation:bbx-pop .45s cubic-bezier(.2,1.6,.4,1)}
.bbx-txt{position:relative;z-index:2;text-align:center;opacity:0;transform:translateY(14px);transition:opacity .35s,transform .35s;min-height:70px}
.bbx-txt.on{opacity:1;transform:none}
.bbx-pal{font:800 clamp(28px,8.5vw,40px)/1.1 var(--disp);color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.6)}
.bvel{display:flex;flex-direction:column;gap:6px;text-align:center}.bvel>span{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}.bvel .seg button{flex:1;font-size:13px;padding:8px 4px}.bvel small{font-size:12px;color:var(--muted)}
.bbx-dicho{margin-top:6px;display:inline-block;padding:6px 16px;border-radius:999px;background:linear-gradient(180deg,#ffd76a,#e0a21a);color:#3a2203;font-weight:800;font-size:17px;box-shadow:0 8px 20px -8px rgba(0,0,0,.6)}
.bbx.corto .bbx-bola{width:min(54vw,220px)}
@keyframes bbx-gira{0%{transform:rotate(0)}100%{transform:rotate(1080deg)}}
@keyframes bbx-revuelve{0%{transform:rotate(0)}50%{transform:rotate(-260deg)}100%{transform:rotate(-420deg)}}
@keyframes bbx-salta{to{transform:translateY(-5px)}}
@keyframes bbx-rayos{to{transform:rotate(360deg)}}
@keyframes bbx-late{50%{transform:scale(1.035)}}
@keyframes bbx-pop{from{transform:scale(.6)}}`;document.head.appendChild(st)})();
