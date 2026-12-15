/* La Juntada · CONTRABANDO — juego original, inventado para La Juntada (no es un juego que exista).
   Cada uno recibe una palabra secreta y tiene que meterla en la charla sin que lo descubran.
   Los celus escuchan la mesa: cuando alguien dice una palabra secreta, su dueño suma puntos (aunque la haya dicho otro sin querer).
   Si sospechás de alguien, lo denunciás adivinando su palabra.
   Firebase: contra/{código}: host, creada, cfg, pub/j (estado público en JSON), palabras/{uid} (secreta, solo la lee su dueño),
   jugadores/{uid}, acc (avisos de los celus: lo que oyeron y las denuncias). El celu del que arma la mesa hace de "aduana". */

// <FRASES> (Juance relata; las graba voz/generar_voces.py)
const CB_FRASES={
  cb_sala:"¡Se abrió el puerto! Que vayan pasando los contrabandistas.",
  cb_arranca:["¡Arranca el contrabando! Charlen tranquilos... y metan su palabra sin que nadie se avive.","¡Abrimos la aduana! Hablen de lo que quieran, pero ojito con lo que dicen, eh."],
  cb_paso:["¡Uyyy! ¡Acaba de pasar un contrabando! ¿Quién habrá sido?","¡Pasó, pasó! Alguien la metió y nadie se dio cuenta.","¡Contrabando en la mesa! Ojo, ojo, que acá hay un vivo."],
  cb_cayo:["¡Cayó la aduana! Lo agarraron con las manos en la masa.","¡Te agarraron, contrabandista! A pagar la multa."],
  cb_erro:["¡Le erró! Acusación falsa, multa para el buchón.","Nada que ver, che. Ese estaba limpito."],
  cb_falta1:"¡Queda un minuto! Último momento para meter la palabra.",
  cb_fin_ronda:"¡Se cerró el puerto! A ver qué pasó por la aduana.",
  cb_gana:"¡Tenemos al rey del contrabando! ¡Aplausos para el más vivo de la mesa!"};
// </FRASES>

/* ---------- Palabras: fáciles (1 punto), medias (2) y bravas (3), bien nuestras ---------- */
const CB_PAL={
  1:["mate","asado","empanada","colectivo","milanesa","fernet","dulce de leche","alfajor","abuela","vecino","perro","gato","lluvia","verano","playa","heladera","televisor","celular","cumpleaños","vacaciones","choripán","facturas","pileta","bicicleta","zapatillas","almohada","guitarra","pelota","escuela","farmacia","supermercado","pizza","helado","café","tormenta","domingo","siesta","ravioles","tortilla","chocolate","sombrero","paraguas","mochila","reloj","ventana","cocina","jardín","auto","medialuna","bondi"],
  2:["bombilla","termo","parrilla","chimichurri","colchón","aspiradora","linterna","bufanda","ojotas","sandía","durazno","mermelada","cucaracha","mosquito","hormiga","globo","piñata","payaso","bombero","cartero","peluquería","kiosco","almacén","verdulería","ferretería","terremoto","volcán","cohete","castillo","princesa","pirata","tiburón","cocodrilo","jirafa","pingüino","canguro","carpincho","hornero","tango","bandoneón","poncho","gaucho","yerba","garrapiñada","calesita"],
  3:["ornitorrinco","paracaídas","submarino","astronauta","dinosaurio","guillotina","trapecista","escafandra","catapulta","sacacorchos","monóculo","tobogán","unicornio","momia","vampiro","karaoke","trampolín","armadillo","hipopótamo","calamar","telescopio","iglú","faraón","gladiador","samurái","malabarista","ventrílocuo","acordeón","pantuflas","helicóptero","dromedario","berenjena","espantapájaros","salamandra","boleadoras","mamushka","lechuza","zepelín","marciano","pulpo"]};
const CB_NIVELES={familiar:[1,1,2],picante:[2,2,3],bravo:[2,3,3]};
const cbNorm=s=>tqFon(norm(s).split(" ").filter(Boolean).map(sing).join(" "));
const cbHash=(salt,s)=>hashStr(salt+"|"+s).toString(36);
const cbMMSS=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};

/* ======================= Arte: fileteado porteño (dibujo propio) ======================= */
const CB_MEDIO=`<path d="M120 22C100 22 92 6 74 8 56 10 52 34 68 34c10 0 12-12 4-14" stroke="#f2b705" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <path d="M74 8C60 2 40 4 30 14c-8 8-4 20 6 18 6-1 6-8 1-9" stroke="#f2b705" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M112 27c-14 5-26 11-44 11" stroke="#74b9e8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M30 14c-6-4-14-3-18 2" stroke="#c1121f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="96" cy="12" rx="7" ry="3" transform="rotate(-25 96 12)" fill="#1f8a3b"/><ellipse cx="94" cy="32" rx="7" ry="3" transform="rotate(20 94 32)" fill="#2fae55"/>
  <circle cx="52" cy="22" r="2.4" fill="#c1121f"/><circle cx="44" cy="10" r="1.8" fill="#74b9e8"/>`;
const CB_ORN=`<svg class="cb-orn" viewBox="0 0 240 44" aria-hidden="true">${CB_MEDIO}<g transform="translate(240 0) scale(-1 1)">${CB_MEDIO}</g>
  ${[0,60,120,180,240,300].map(a=>`<ellipse cx="120" cy="13" rx="4.6" ry="8" fill="#c1121f" stroke="#7a0a12" stroke-width=".8" transform="rotate(${a} 120 22)"/>`).join("")}
  <circle cx="120" cy="22" r="5" fill="#f2b705" stroke="#7a4a00"/><circle cx="120" cy="22" r="2" fill="#c1121f"/></svg>`;
const CB_SOL=`<svg viewBox="0 0 40 40" class="cb-sol" aria-hidden="true">${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,r1=11,r2=i%2?16:19;return`<path d="M${20+r1*Math.cos(a-.15)} ${20+r1*Math.sin(a-.15)}L${20+r2*Math.cos(a)} ${20+r2*Math.sin(a)}L${20+r1*Math.cos(a+.15)} ${20+r1*Math.sin(a+.15)}z" fill="#f6c431"/>`}).join("")}
  <circle cx="20" cy="20" r="10.5" fill="#f6c431" stroke="#a35200"/><circle cx="16.4" cy="18.6" r="1" fill="#7a3a00"/><circle cx="23.6" cy="18.6" r="1" fill="#7a3a00"/><path d="M16 23.6q4 2.8 8 0" stroke="#7a3a00" stroke-width="1.1" fill="none"/></svg>`;
const CB_SELLO=`<div class="cb-sello">${CB_SOL}<span><b>Invento nuestro</b><small>Creado en La Juntada · Hecho en Argentina</small></span></div>`;
function cbHero(){const tag=(x,y,r,t,w)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="0" y="-9" width="${w}" height="18" rx="3" fill="#f5ead0" stroke="#7a4a00" stroke-width="1.2"/><circle cx="6" cy="0" r="2" fill="#7a4a00"/><text x="12" y="4.5" font-family="Rye,Georgia,serif" font-size="11" fill="#c1121f">${t}</text></g>`;
  return`<svg viewBox="0 0 360 236" class="cb-heroimg" role="img" aria-label="Contrabandista con una valija llena de palabras">
  <rect width="360" height="236" rx="18" fill="#0d1410"/><rect x="7" y="7" width="346" height="222" rx="14" fill="none" stroke="#f2b705" stroke-width="4"/><rect x="14" y="14" width="332" height="208" rx="10" fill="none" stroke="#c1121f" stroke-width="2"/>
  <g transform="translate(20 22) scale(.42)">${CB_MEDIO}</g><g transform="translate(340 22) scale(-.42 .42)">${CB_MEDIO}</g><g transform="translate(20 214) scale(.42 -.42)">${CB_MEDIO}</g><g transform="translate(340 214) scale(-.42 -.42)">${CB_MEDIO}</g>
  <path d="M60 30h240l-12 16 12 16H60l12-16z" fill="#c1121f" stroke="#1a0a00" stroke-width="2"/><text x="180" y="54" text-anchor="middle" font-family="Rye,Georgia,serif" font-size="24" fill="#ffd23f" stroke="#1a0a00" stroke-width="1" letter-spacing="2">CONTRABANDO</text>
  <g transform="translate(78 150)">
    <path d="M-34 70q0-46 34-50 34 4 34 50z" fill="#1e3a8a" stroke="#0a1a40" stroke-width="2"/><path d="M-32 52q32-8 64 0" stroke="#f2b705" stroke-width="3" fill="none"/>
    <ellipse cx="0" cy="-6" rx="22" ry="25" fill="#eab68c" stroke="#3a2414" stroke-width="2"/>
    <rect x="-19" y="-14" width="16" height="10" rx="4" fill="#111"/><rect x="3" y="-14" width="16" height="10" rx="4" fill="#111"/><path d="M-3-10h6" stroke="#111" stroke-width="2"/>
    <path d="M-14 8q7-6 14-2 7-4 14 2-7 2-14-1-7 3-14 1z" fill="#3a2414"/>
    <ellipse cx="0" cy="-30" rx="34" ry="6.5" fill="#24160c"/><path d="M-18-30q0-20 18-20t18 20z" fill="#24160c"/><path d="M-17-35h34" stroke="#c1121f" stroke-width="3"/>
    <path d="M14 44q10-20 6-34" stroke="#1e3a8a" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="20" cy="10" r="6" fill="#eab68c" stroke="#3a2414" stroke-width="1.5"/><path d="M20 4v-14" stroke="#eab68c" stroke-width="5" stroke-linecap="round"/><path d="M20 4v-14" stroke="#3a2414" stroke-width="1" fill="none"/>
  </g>
  <g transform="translate(112 78)"><path d="M0 18q0-18 26-18h44q14 0 14 14t-14 14H20l-12 10 2-10Q0 28 0 18z" fill="#fff8e6" stroke="#1a0a00" stroke-width="2"/><text x="42" y="20" text-anchor="middle" font-family="Rye,Georgia,serif" font-size="15" fill="#c1121f">¡Shhh!</text></g>
  <g transform="translate(196 116)">
    <path d="M8 18L22-22h104l14 40z" fill="#6b4220" stroke="#2a1608" stroke-width="2"/>
    ${tag(30,-8,-18,"MATE",50)}${tag(70,-18,-6,"PARAGUAS",72)}${tag(52,6,10,"ORNITORRINCO",96)}${tag(10,14,-28,"FERNET",56)}
    <rect x="0" y="18" width="148" height="70" rx="10" fill="#8b5a2b" stroke="#2a1608" stroke-width="2.4"/>
    <path d="M0 40h148M0 66h148" stroke="#6b4220" stroke-width="3"/><rect x="24" y="18" width="10" height="70" fill="#c1121f" opacity=".85"/><rect x="114" y="18" width="10" height="70" fill="#c1121f" opacity=".85"/>
    <rect x="62" y="44" width="24" height="16" rx="3" fill="#f2b705" stroke="#7a4a00" stroke-width="1.5"/><circle cx="74" cy="52" r="2.6" fill="#7a4a00"/>
    <path d="M58 18v-8q16-8 32 0v8" stroke="#2a1608" stroke-width="4" fill="none"/>
    <g transform="translate(96 60) rotate(-12)"><rect x="0" y="-9" width="46" height="18" rx="3" fill="#74b9e8" stroke="#1e3a8a"/><text x="23" y="4" text-anchor="middle" font-family="Rye,serif" font-size="9" fill="#fff">ADUANA</text></g>
  </g>
  <g transform="translate(298 182)">${CB_SOL.replace('class="cb-sol"','x="-20" y="-20" width="40" height="40"')}</g>
  </svg>`}
function cbTitulo(t,sub){return`<div class="cb-cab">${CB_ORN}<div class="cb-tit">${t}</div>${sub?`<div class="cb-sub">${sub}</div>`:""}${CB_ORN.replace('class="cb-orn"','class="cb-orn abajo"')}</div>`}

/* ======================= Estilos (fileteado: negro, oro, rojo, verde y celeste) ======================= */
(function(){const css=`
body.cb-on{--c:#c1121f;--cg:rgba(193,18,31,.3)}
body.cb-on::before{opacity:1!important;background:radial-gradient(110% 60% at 50% -8%,rgba(31,138,59,.38),transparent 62%),radial-gradient(90% 55% at 50% 108%,rgba(193,18,31,.28),transparent 60%),#0b120e!important}
body.cb-on::after{display:none}
.cb-intro .ihero{display:none}
.cb-hero{position:relative;animation:pop .5s}.cb-heroimg{display:block;width:100%;height:auto;filter:drop-shadow(0 18px 30px rgba(0,0,0,.6))}
.cb-sello{display:flex;align-items:center;gap:10px;justify-content:center;background:linear-gradient(90deg,#74b9e8,#fff 30%,#fff 70%,#74b9e8);color:#1a2a44;border:2px solid #f2b705;border-radius:99px;padding:5px 14px 5px 6px;box-shadow:0 10px 20px -10px #000;margin:2px auto 0;width:max-content;max-width:100%}
.cb-sello .cb-sol{width:34px;height:34px;flex:none}.cb-sello b{display:block;font:400 15px 'Rye',Georgia,serif;color:#c1121f}.cb-sello small{font-size:10.5px;font-weight:800;letter-spacing:.02em}
.cb-cab{text-align:center}.cb-orn{display:block;width:min(260px,80%);height:auto;margin:0 auto}.cb-orn.abajo{transform:scaleY(-1)}
.cb-tit{font:400 clamp(34px,10vw,46px)/1 'Rye',Georgia,serif;color:#ffd23f;-webkit-text-stroke:1.5px #1a0a00;text-shadow:3px 3px 0 #c1121f,6px 6px 0 #1a0a00;letter-spacing:.03em;margin:4px 0}
.cb-sub{color:#d9e7d9;font-size:14px;margin-top:6px}
body.cb-on .box{background:linear-gradient(170deg,#16241b,#0e1712);border:2px solid #f2b705;box-shadow:inset 0 0 0 3px #0b120e,inset 0 0 0 5px rgba(193,18,31,.8),0 14px 26px -16px #000;color:#eaf3ea}
body.cb-on .h3{font:400 17px 'Rye',Georgia,serif;color:#ffd23f}
body.cb-on .seg{background:rgba(0,0,0,.35);border-color:#2f5d3f}body.cb-on .seg button.on{background:#f2b705;color:#1a0a00}
body.cb-on .btn:not(.ghost):not(.light):not(:disabled){background:linear-gradient(#d7263d,#8a0f1c);border:2px solid #f2b705;color:#fff8e6;font-family:'Rye',Georgia,serif;font-weight:400}
body.cb-on .btn.ghost{background:rgba(0,0,0,.35);border:2px solid #74b9e8;color:#eaf3ea}
body.cb-on .pill{background:rgba(0,0,0,.5);border:1px solid #2f5d3f;color:#ffd23f}
body.cb-on .role2{background:linear-gradient(170deg,#16241b,#0e1712);border:2px solid #f2b705;box-shadow:inset 0 0 0 3px #0b120e,inset 0 0 0 5px rgba(193,18,31,.8)}
body.cb-on .role2 b{font:400 20px 'Rye',Georgia,serif;color:#ffd23f}body.cb-on .role2 small{color:#cfe0cf}
body.cb-on .stepi{background:#f5ead0;color:#1a0a00}body.cb-on .stepi::before{background:#c1121f}
body.cb-on .input{background:#f5ead0;color:#1a0a00;border:2px solid #f2b705}
body.cb-on .qrbox{background:#f5ead0;border:3px solid #f2b705}
body.cb-on .notice{background:linear-gradient(#16241b,#0e1712);border:2px solid #f2b705}
body.cb-on .notice b{font-family:'Rye',Georgia,serif;font-weight:400;color:#ffd23f}
.cb-reloj{text-align:center;font:400 58px/1 'Rye',Georgia,serif;color:#fff8e6;text-shadow:3px 3px 0 #c1121f}
.cb-reloj.poco{color:#ffd23f;animation:beat .9s infinite}
.cb-pal{position:relative;background:linear-gradient(#f5ead0,#e8d8b4);color:#1a0a00;border:3px solid #f2b705;border-radius:16px;padding:14px 12px;text-align:center;box-shadow:inset 0 0 0 3px #f5ead0,inset 0 0 0 5px #c1121f,0 16px 28px -14px #000;user-select:none;-webkit-user-select:none;touch-action:none}
.cb-pal small{display:block;font:800 11px var(--disp);letter-spacing:.16em;text-transform:uppercase;color:#7a4a00}
.cb-pal .w{font:400 clamp(30px,10vw,44px)/1.05 'Rye',Georgia,serif;color:#c1121f;margin:8px 0 4px;text-shadow:2px 2px 0 #f2b705;word-break:break-word}
.cb-pal .tapa{font:800 15px var(--disp);color:#1a0a00;padding:16px 0}
.cb-pal .pts{font-size:15px}
.cb-ev{text-align:center;font-weight:800;color:#bfe3ff;min-height:22px}
.cb-tabla{display:flex;flex-direction:column;gap:6px}
.cb-fila{display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.3);border:1px solid #2f5d3f;border-radius:12px;padding:6px 10px}
.cb-fila .juance,.cb-fila .emo1{width:30px;height:30px;font-size:22px;flex:none}.cb-fila b{flex:1}.cb-fila em{font:400 20px 'Rye',serif;color:#ffd23f;font-style:normal}
.cb-fila.yo{border-color:#f2b705}
.cb-den{font-size:20px!important}
.cb-acus{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.cb-acus button{background:rgba(0,0,0,.35);border:2px solid #2f5d3f;border-radius:14px;padding:8px 4px;color:#eaf3ea;font-weight:800;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:4px}
.cb-acus button.on{border-color:#f2b705;background:rgba(242,183,5,.15)}.cb-acus .juance,.cb-acus .emo1{width:40px;height:40px;font-size:28px}
.cb-recap{display:flex;flex-direction:column;gap:6px}
.cb-recap div{background:rgba(0,0,0,.3);border-left:4px solid #1f8a3b;border-radius:8px;padding:7px 10px;font-size:14px}
.cb-recap div.no{border-left-color:#74b9e8;opacity:.85}.cb-recap div.den{border-left-color:#c1121f}
.cb-recap b{color:#ffd23f}.cb-recap i{font-style:normal;font-family:'Rye',serif;color:#ffb4a8}
.cb-oido{min-width:auto;padding:8px 12px}.cb-oido.vivo{box-shadow:0 0 0 2px #22c55e;animation:beat 1.6s infinite}.cb-oido.apag{opacity:.45;filter:grayscale(1)}
`;const el=document.createElement("style");el.textContent=css;document.head.appendChild(el)})();
const _stopAllCb=stopAll;stopAll=function(){document.body.classList.remove("cb-on");CBO.e=null;_stopAllCb()};
function cbAmbiente(){document.body.classList.add("cb-on")}
function cbHeroIntro(on){let h=$("#cbHero");$("#intro").classList.toggle("cb-intro",!!on);if(!on){if(h)h.hidden=true;return}
  if(!h){h=document.createElement("div");h.id="cbHero";h.className="cb-hero";$("#intro .ihero").before(h)}
  h.hidden=false;h.innerHTML=cbHero()+CB_SELLO;cbAmbiente()}

/* ======================= El oído: los celus escuchan la mesa ======================= */
// Las palabras viajan "disfrazadas" (un código hecho con cómo suenan), así ningún celu ve las palabras de los demás.
const CBO={e:null,on:store.get("cb.oido",true),visto:{}};
function cbBuscar(txt,c){const tk=cbNorm(txt).split(" ").filter(Boolean);
  for(let n=1;n<=3;n++)for(let i=0;i+n<=tk.length;i++){const h=cbHash(c.salt,tk.slice(i,i+n).join(" ")),hit=(c.hashes||[]).find(x=>x.h===h);
    if(hit&&(!CBO.visto[hit.id]||Date.now()-CBO.visto[hit.id]>8000)){CBO.visto[hit.id]=Date.now();c.report(hit.id)}}}
function cbOido(on,getCtx){if(!SR)return;if(!on){if(CBO.e){CBO.e.stop();CBO.e=null}cbOidoPill();return}if(CBO.e||!CBO.on)return;noNet=false;
  CBO.e=ear({continuous:true,onText:ev=>{const c=getCtx();if(!c)return;for(let i=ev.resultIndex;i<ev.results.length;i++){const r=ev.results[i];for(let j=0;j<r.length;j++)cbBuscar(r[j].transcript,c)}},
    onEnd:()=>{CBO.e=null;cbOidoPill();if(CBO.on&&!noNet&&S.jury!==false)later(()=>cbOido(true,getCtx),1200)}});cbOidoPill()}
function cbOidoPill(){$$(".cb-oido").forEach(b=>{b.classList.toggle("vivo",!!CBO.e);b.classList.toggle("apag",!CBO.on)})}
const cbOidoBtn=()=>SR?`<button class="pill cb-oido ${CBO.e?"vivo":""} ${CBO.on?"":"apag"}" aria-label="El celu escucha la mesa">👂</button>`:"";
function cbOidoBind(root,getCtx){root.querySelectorAll(".cb-oido").forEach(b=>b.onclick=()=>{CBO.on=!CBO.on;store.set("cb.oido",CBO.on);
  if(CBO.on){toast("👂 Este celu escucha la mesa");cbOido(true,getCtx)}else{cbOido(false);toast("👂 Este celu ya no escucha (los otros sí)")}})}

/* ======================= Pantalla de juego (igual para el que arma y los que se suman) ======================= */
function cbView(st,c){const p=c.pub,me=c.uid,jug=p.jug||{},orden=Object.keys(jug).sort((a,b)=>(p.pts[b]||0)-(p.pts[a]||0));
  const av=u=>tqAvHTML((jug[u]||{}).emoji),nom=u=>u===me?"Vos":esc((jug[u]||{}).nombre||"?");
  const tabla=`<div class="cb-tabla">${orden.map((u,i)=>`<div class="cb-fila ${u===me?"yo":""}">${i===0&&(p.pts[u]||0)>0?"👑":""}${av(u)}<b>${nom(u)}</b><em>${p.pts[u]||0}</em></div>`).join("")}</div>`;
  const top=`<div class="top">${c.code?`<div class="pill live">Mesa ${c.code}</div>`:""}${cbOidoBtn()}${tqMusBtn?"":""}<div class="pill">Ronda ${p.ronda}/${p.rondas}</div></div>`;
  if(p.fase==="jugando"){const w=c.palabra;
    st.innerHTML=`${top}
      <div class="cb-reloj" id="cbReloj">${cbMMSS(p.endsAt-Date.now())}</div>
      <div class="cb-pal" id="cbPal"><small>🤫 Tu palabra secreta</small>${w?`<div class="tapa" id="cbTapa">👆 Mantené apretado para verla<br><span style="font-weight:600;font-size:12.5px;color:#7a4a00">(que no te vean la pantalla)</span></div><div id="cbW" hidden><div class="w">${esc(w.w)}</div><div class="pts">${"⭐".repeat(w.p)} vale ${w.p} punto${w.p>1?"s":""}</div></div>`:`<div class="tapa">Esperando tu palabra…</div>`}</div>
      <p class="hint">Metela en la charla como si nada. Si alguien la dice sin querer, ¡igual sumás! 😏</p>
      <div class="cb-ev" id="cbEv">${esc(c.ultimo||"")}</div>
      <button class="btn cb-den" id="cbDen">🚨 Denunciar a un contrabandista</button>
      ${tabla}${c.host?`<button class="btn ghost sm" id="cbCortar">⏹ Terminar la ronda ya</button>`:""}`;
    const pal=$("#cbPal"),ver=on=>{if(!$("#cbW"))return;$("#cbW").hidden=!on;$("#cbTapa").hidden=on;if(on)vib(10)};
    pal.onpointerdown=e=>{e.preventDefault();ver(true)};pal.onpointerup=pal.onpointerleave=pal.onpointercancel=()=>ver(false);pal.oncontextmenu=e=>e.preventDefault();
    $("#cbDen").onclick=()=>{click();cbDenunciar(c)};if($("#cbCortar"))$("#cbCortar").onclick=()=>{if(confirm("¿Terminar la ronda ahora?"))c.hostCtl.cortar()};
  }else if(p.fase==="pausa"||p.fase==="fin"){const R=p.recap||{pasaron:[],quedaron:[],den:[]},fin=p.fase==="fin",gan=orden[0];
    st.innerHTML=`${top}${cbTitulo(fin?"¡Fin del contrabando!":"Se cerró el puerto",fin?`👑 Ganó <b>${nom(gan)}</b> con ${p.pts[gan]||0} puntos`:`Terminó la ronda ${p.ronda}`)}
      <div class="h3">Lo que pasó por la aduana</div>
      <div class="cb-recap">${R.pasaron.map(x=>`<div><b>${nom(x.uid)}</b> metió <i>«${esc(x.w)}»</i> a los ${cbMMSS(x.seg*1000)} · +${x.p}</div>`).join("")||`<div class="no">Nadie pudo meter nada… ¡qué aduana brava!</div>`}
        ${R.den.map(x=>`<div class="den">🚨 <b>${nom(x.de)}</b> ${x.ok?`agarró a <b>${nom(x.a)}</b> con <i>«${esc(x.w)}»</i>`:`acusó a <b>${nom(x.a)}</b> y le erró`}</div>`).join("")}
        ${R.quedaron.map(x=>`<div class="no">${nom(x.uid)} no pudo meter <i>«${esc(x.w)}»</i></div>`).join("")}</div>
      <div class="h3">Tabla</div>${tabla}
      ${c.host?(fin?`<button class="btn" id="cbOtra">🔁 Jugar otra vez</button>`:`<button class="btn" id="cbSig">▶ Siguiente ronda</button><button class="btn ghost sm" id="cbFin">🏁 Terminar acá</button>`):`<p class="hint">${fin?"¡Buen contrabando!":"Esperando la próxima ronda…"}</p>`}`;
    if($("#cbSig"))$("#cbSig").onclick=()=>{click();c.hostCtl.ronda()};if($("#cbFin"))$("#cbFin").onclick=()=>{click();c.hostCtl.terminar()};if($("#cbOtra"))$("#cbOtra").onclick=()=>{click();c.hostCtl.otra()};
  }
  cbOidoBind(st,c.ctxOido);
}
function cbDenunciar(c){const p=c.pub,jug=p.jug||{},otros=Object.keys(jug).filter(u=>u!==c.uid);let a=null;
  if(c.ultDen&&Date.now()-c.ultDen()<15000){toast("⏳ Esperá un toque antes de denunciar de nuevo");return}
  const draw=()=>{$("#sheetPanel").innerHTML=`<div class="grab"></div><div class="h3" style="font:400 22px 'Rye',serif;color:#ffd23f">🚨 Denunciar</div>
    <p class="hint">¿Quién está contrabandeando? Si adivinás su palabra: +2 para vos y −1 para él. Si le errás: −1 para vos.</p>
    <div class="cb-acus">${otros.map(u=>`<button class="${u===a?"on":""}" data-u="${u}">${tqAvHTML(jug[u].emoji)}${esc(jug[u].nombre)}</button>`).join("")}</div>
    <input class="input" id="cbGuess" maxlength="30" placeholder="¿Qué palabra está metiendo?" autocomplete="off" style="margin-top:10px">
    <button class="btn" id="cbAcusar" ${a?"":"disabled"} style="margin-top:10px">🚨 ¡Lo denuncio!</button>`;
    $$("#sheetPanel .cb-acus button").forEach(b=>b.onclick=()=>{a=b.dataset.u;const g=$("#cbGuess").value;click();draw();$("#cbGuess").value=g});
    $("#cbAcusar").onclick=()=>{const w=$("#cbGuess").value.trim();if(!w){toast("Escribí la palabra que sospechás");return}closeSheet();c.send({t:"denuncia",a,w});toast("🚨 Denuncia enviada a la aduana…")}};
  draw();$("#sheet").classList.add("show")}
// Juance relata: su globito aparece en todos los celus, la voz suena solo en el de la aduana (así no se delata nadie).
function cbJ(key,conVoz){const v=CB_FRASES[key];if(v==null)return;let k=key,txt=v;if(Array.isArray(v)){const i=Math.random()*v.length|0;k=key+"__"+(i+1);txt=v[i]}
  if(conVoz)say(k);tqDice(txt,{av:"juance"},3200)}
function cbEventos(p,seen,c){const evs=(p.evs||[]).filter(e=>e.id>seen);let last=seen,txt=null;const nom=u=>u===c.uid?"Vos":((p.jug||{})[u]||{}).nombre||"?";
  evs.forEach(e=>{last=Math.max(last,e.id);
    if(e.t==="arranca"){cbJ("cb_arranca",c.host);tone(660,.2,"triangle",.14);txt="🚢 ¡Arrancó el contrabando!"}
    else if(e.t==="paso"){bigNotice("🤫","¡Pasó un contrabando!","¿Quién habrá sido?",2600);cbJ("cb_paso",c.host);if(!c.host)vib([40,40,40]);txt="🤫 Pasó un contrabando… ¿quién fue?"}
    else if(e.t==="den"){if(e.ok){bigNotice("🚨",`¡${esc(nom(e.de))} agarró a ${esc(nom(e.a))}!`,`Contrabandeaba «${esc(e.w)}»`,3600);cbJ("cb_cayo",c.host);txt=`🚨 Cayó ${nom(e.a)} con «${e.w}»`}
      else{bigNotice("🙈",`${esc(nom(e.de))} acusó a ${esc(nom(e.a))}…`,"¡y le erró! Multa para el buchón",3200);cbJ("cb_erro",c.host);txt=`🙈 ${nom(e.de)} le erró la denuncia`}vib([60,40,60])}
    else if(e.t==="falta1"){bigNotice("⏰","¡Queda un minuto!","Último momento para meterla",2600);cbJ("cb_falta1",c.host);txt="⏰ ¡Último minuto!"}
    else if(e.t==="fin"){cbJ(e.ultima?"cb_gana":"cb_fin_ronda",c.host);fanfare();if(e.ultima)confetti(200)}});
  return{last,txt}}

/* ======================= Arranque ======================= */
function cbStart(st){cbAmbiente();return G.cbRole==="join"?cbJoin(st):cbHostSetup(st)}
const cbLoading=t=>`<div class="spacer"></div><div class="jhead">${cbTitulo("Contrabando")}<h2 style="margin-top:14px">${t}</h2></div><div class="spacer"></div>`;
function cbError(st,e){const msg=String(e&&(e.code||e.message)||e);
  st.innerHTML=`<div class="spacer"></div>${cbTitulo("Ups")}<p class="hint">${/offline|network|Failed to fetch|import/i.test(msg)?"Para jugar al Contrabando hace falta internet (los celus se hablan entre sí).":"No pude conectar con la mesa."}</p><p class="hint">${esc(msg).slice(0,120)}</p><div class="spacer"></div><button class="btn ghost" id="eBack">← Volver</button>`;
  $("#eBack").onclick=()=>openGame("contrabando")}
function cbHostSetup(st){const cfg=Object.assign({dur:5,rondas:2,nivel:"familiar"},store.get("cb.cfg",{}));let av=tqMiAv();
  const draw=()=>{const nom=$("#jn")?$("#jn").value:null;
    st.innerHTML=`<div class="top"></div>${cbTitulo("Armá la mesa","Vos sos la aduana: tu celu lleva la cuenta")}
      <div class="box"><div class="h3" style="margin:0 0 8px">⏱ ¿Cuánto dura cada ronda?</div><div class="seg" id="cbD">${[3,5,8].map(v=>`<button data-v="${v}" class="${cfg.dur===v?"on":""}">${v} min</button>`).join("")}</div>
        <div class="h3" style="margin:14px 0 8px">🔁 ¿Cuántas rondas?</div><div class="seg" id="cbR">${[1,2,3].map(v=>`<button data-v="${v}" class="${cfg.rondas===v?"on":""}">${v}</button>`).join("")}</div>
        <div class="h3" style="margin:14px 0 8px">🌶️ ¿Qué palabras?</div><div class="seg" id="cbN"><button data-v="familiar" class="${cfg.nivel==="familiar"?"on":""}">Familiar</button><button data-v="picante" class="${cfg.nivel==="picante"?"on":""}">Picante</button><button data-v="bravo" class="${cfg.nivel==="bravo"?"on":""}">Brava</button></div>
        <p class="hint" style="text-align:left;margin-top:8px">${cfg.nivel==="familiar"?"Palabras de todos los días: «mate», «colectivo», «bombilla»…":cfg.nivel==="picante"?"Más difíciles de meter: «carpincho», «bandoneón», «paracaídas»…":"Para valientes: «ornitorrinco», «guillotina», «ventrílocuo»…"}</p></div>
      ${tqPaisanoHTML(av)}
      <div class="spacer"></div><div class="cta"><button class="btn" id="cbGo">Abrir el puerto →</button></div>`;
    if(nom!==null)$("#jn").value=nom;
    [["#cbD","dur",Number],["#cbR","rondas",Number],["#cbN","nivel",String]].forEach(([sel,k,f])=>$$(sel+" button").forEach(b=>b.onclick=()=>{cfg[k]=f(b.dataset.v);click();draw()}));
    tqPaisanoBind(v=>{av=v});
    $("#cbGo").onclick=()=>{const n=$("#jn").value.trim();if(!n){toast("Poné tu nombre 🙂");$("#jn").focus();return}store.set("bingo.nombre",n);store.set("truco.av",av);store.set("cb.cfg",cfg);click();cbHost(st,cfg,n,av)}};
  draw()}
function cbJoin(st){const pre=G.cbPreset||"";G.cbPreset="";let av=tqMiAv();
  st.innerHTML=`<div class="top"></div>${cbTitulo("Sumarme","Pedile el código al que armó la mesa")}
    <input class="input code" id="jc" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(pre)}" autocomplete="off">
    ${"BarcodeDetector"in window?`<button class="btn ghost sm" id="jscan">📷 Escanear el QR</button>`:""}
    ${tqPaisanoHTML(av)}
    <div class="spacer"></div><div class="cta"><button class="btn" id="jgo">Entrar al puerto</button></div>`;
  tqPaisanoBind(v=>{av=v});if($("#jscan"))$("#jscan").onclick=()=>scanQR(c=>{$("#jc").value=c;toast("📷 Mesa "+c)});
  $("#jgo").onclick=()=>{const c=$("#jc").value.trim(),n=$("#jn").value.trim();if(!/^\d{4}$/.test(c)){toast("El código son 4 números");return}if(!n){toast("Poné tu nombre 🙂");return}
    store.set("bingo.nombre",n);store.set("truco.av",av);click();cbPlayer(st,c,n,av)}}

/* ---------- La aduana: el celu del que arma la mesa lleva el juego ---------- */
async function cbHost(st,cfg,nombre,av,resume){const run=RUN;st.innerHTML=cbLoading(resume?"Volviendo al puerto…":"Abriendo el puerto…");
  let F;try{F=await fb()}catch(e){return cbError(st,e)}if(run!==RUN)return;
  const {db,ref,set,get,update,onValue,onChildAdded,onDisconnect}=F;let code=null;
  if(resume){try{const h=await get(ref(db,`contra/${resume.code}/host`));if(h.val()===F.uid)code=resume.code}catch(e){}if(run!==RUN)return;if(!code){mesaBorrar();toast("Esa mesa ya no existe");return goHome()}}
  for(let i=0;i<10&&!code;i++){const c=String(1000+Math.random()*9000|0);try{await set(ref(db,"contra/"+c),{host:F.uid,creada:Date.now(),cfg,pub:{j:JSON.stringify({fase:"lobby"})}});code=c}catch(e){}}
  if(!code)return cbError(st,"No pude abrir la mesa");if(run!==RUN)return;
  const room=ref(db,"contra/"+code),R=p=>ref(db,`contra/${code}/${p}`);
  await (resume?update(R("jugadores/"+F.uid),{online:true}):set(R("jugadores/"+F.uid),{nombre,emoji:av,online:true,t:Date.now()})).catch(()=>{});onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);
  mesaGuardar({juego:"contrabando",rol:"host",code,nombre,emoji:av});mesaOnline(F,`contra/${code}/jugadores/${F.uid}`);
  const H={fase:"lobby",ronda:0,pts:{},pal:{},ok:{},usadas:new Set(),evs:[],evId:0,seq:0,recap:null,endsAt:0,falta1:false,inicio:0,ultDen:{},ya:new Set()};
  if(resume&&resume.H)Object.assign(H,resume.H,{usadas:new Set(resume.H.usadas||[]),ya:new Set(resume.H.ya||[])});
  const guardar=()=>store.set("cb.host",{code,cfg,nombre,av,t:Date.now(),H:{...H,usadas:[...H.usadas],ya:[...H.ya]}});guardar();
  let players={},seen=0,ultimo="";
  const salt=()=>code+"|"+H.ronda;
  const ev=e=>{e.id=++H.evId;H.evs.push(e);if(H.evs.length>14)H.evs.shift()};
  const nueva=uid=>{const nivs=CB_NIVELES[cfg.nivel]||CB_NIVELES.familiar,p=pick(nivs);let pool=CB_PAL[p].filter(w=>!H.usadas.has(w));if(!pool.length){H.usadas.clear();pool=CB_PAL[p]}
    const w=pick(pool);H.usadas.add(w);H.pal[uid]={id:"w"+(++H.seq),w,p,desde:Date.now()}};
  const pub=()=>({fase:H.fase,ronda:H.ronda,rondas:cfg.rondas,endsAt:H.endsAt,pts:H.pts,evs:H.evs,recap:H.recap,salt:salt(),
    hashes:H.fase==="jugando"?Object.values(H.pal).map(x=>({id:x.id,h:cbHash(salt(),cbNorm(x.w))})):[],jug:Object.fromEntries(Object.entries(players).map(([u,x])=>[u,{nombre:x.nombre,emoji:x.emoji}]))});
  const publish=()=>{const upd={"pub/j":JSON.stringify(pub())};Object.entries(H.pal).forEach(([u,x])=>upd["palabras/"+u]=JSON.stringify({id:x.id,w:x.w,p:x.p,ok:H.ok[u]||null}));
    update(room,upd).catch(()=>toast("⚠️ Se cortó internet: la mesa no se actualizó"));guardar();render()};
  const ronda=()=>{H.ronda++;H.fase="jugando";H.endsAt=Date.now()+cfg.dur*60000;H.inicio=Date.now();H.falta1=false;H.recap={pasaron:[],quedaron:[],den:[]};H.ya=new Set();H.pal={};H.ok={};
    Object.keys(players).forEach(nueva);ev({t:"arranca"});publish()};
  const finRonda=()=>{if(H.fase!=="jugando")return;const ultima=H.ronda>=cfg.rondas;H.fase=ultima?"fin":"pausa";
    H.recap.quedaron=Object.entries(H.pal).map(([uid,x])=>({uid,w:x.w}));ev({t:"fin",ultima});publish()};
  const hostCtl={cortar:()=>{H.endsAt=Date.now();finRonda()},ronda:()=>ronda(),terminar:()=>{H.fase="fin";ev({t:"fin",ultima:true});publish()},
    otra:()=>{H.ronda=0;H.pts={};ronda()}};
  const apply=(uid,a)=>{if(H.fase!=="jugando")return;
    if(a.t==="oido"){const owner=Object.keys(H.pal).find(u=>H.pal[u].id===a.id);if(!owner||H.ya.has(a.id))return;H.ya.add(a.id);const x=H.pal[owner];
      H.pts[owner]=(H.pts[owner]||0)+x.p;H.recap.pasaron.push({uid:owner,w:x.w,p:x.p,seg:Math.round((Date.now()-H.inicio)/1000)});H.ok[owner]={w:x.w,p:x.p,at:Date.now()};nueva(owner);ev({t:"paso"});publish()}
    else if(a.t==="denuncia"){if(!players[a.a]||a.a===uid||!H.pal[a.a])return;if(H.ultDen[uid]&&Date.now()-H.ultDen[uid]<12000)return;H.ultDen[uid]=Date.now();
      const x=H.pal[a.a],ok=tqSim(cbNorm(a.w).replace(/ /g,""),cbNorm(x.w).replace(/ /g,""))>=.8;
      if(ok){H.pts[uid]=(H.pts[uid]||0)+2;H.pts[a.a]=Math.max(0,(H.pts[a.a]||0)-1);H.recap.den.push({de:uid,a:a.a,ok:1,w:x.w});ev({t:"den",ok:1,de:uid,a:a.a,w:x.w});nueva(a.a)}
      else{H.pts[uid]=Math.max(0,(H.pts[uid]||0)-1);H.recap.den.push({de:uid,a:a.a,ok:0});ev({t:"den",ok:0,de:uid,a:a.a})}publish()}};
  const ctxOido=()=>H.fase==="jugando"?{salt:salt(),hashes:pub().hashes,report:id=>apply(F.uid,{t:"oido",id})}:null;
  const lobby=()=>{const pl=Object.entries(players);
    st.innerHTML=`<div class="top"><div class="pill live">Puerto abierto</div></div>${cbTitulo("¡Súmense!","Abran La Juntada → Contrabando → <b>Sumarme</b>")}
      <div class="qrbox"><div id="qr"></div><div><div class="k2">Código de la mesa</div><div class="bigcode" style="font:400 42px 'Rye',serif">${code}</div></div></div>
      <div class="sech"><b style="font-family:Rye,serif;color:#ffd23f;font-weight:400">Contrabandistas</b><span>${pl.length}</span></div>
      <div class="cb-tabla">${pl.map(([u,x])=>`<div class="cb-fila ${u===F.uid?"yo":""}">${tqAvHTML(x.emoji)}<b>${esc(x.nombre)}${u===F.uid?" (vos)":""}</b></div>`).join("")}</div>
      <p class="hint">${cfg.rondas} ronda${cfg.rondas>1?"s":""} de ${cfg.dur} minutos · palabras ${cfg.nivel==="familiar"?"familiares":cfg.nivel==="picante"?"picantes":"bravas"}</p>
      <div class="spacer"></div><div class="cta"><button class="btn" id="cbStart" ${pl.length>=3?"":"disabled"}>${pl.length>=3?"🚢 ¡Arranca el contrabando!":`Faltan ${3-pl.length} (mínimo 3)`}</button></div>`;
    $("#cbStart").onclick=()=>{click();ronda();cbOido(true,ctxOido)};
    loadQR().then(()=>{if(!$("#qr"))return;const q=qrcode(0,"M");q.addData(`https://jvsystems.com.ar/juegos/?contra=${code}`);q.make();$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}).catch(()=>{})};
  const render=()=>{if(run!==RUN||!st.isConnected)return;if(H.fase==="lobby")return lobby();const p=pub(),r=cbEventos(p,seen,{host:true,uid:F.uid});seen=r.last;if(r.txt)ultimo=r.txt;
    const x=H.pal[F.uid];if(H.ok[F.uid]&&H.ok[F.uid].at>(H.vistoOk||0)){H.vistoOk=H.ok[F.uid].at;vib([80,40,80]);toast(`✔ ¡La metiste! +${H.ok[F.uid].p} · tenés palabra nueva`)}
    cbView(st,{pub:p,uid:F.uid,palabra:x,code,host:true,hostCtl,ultimo,send:a=>apply(F.uid,a),ultDen:()=>H.ultDen[F.uid]||0,ctxOido})};
  every(()=>{if(H.fase!=="jugando")return;const left=H.endsAt-Date.now();const r=$("#cbReloj");if(r){r.textContent=cbMMSS(left);r.classList.toggle("poco",left<60000)}
    if(left<=60000&&!H.falta1&&cfg.dur>1){H.falta1=true;ev({t:"falta1"});publish()}if(left<=0)finRonda()},500);
  LIVE.push(onValue(R("jugadores"),snap=>{players=snap.val()||{};if(H.fase==="jugando")Object.keys(players).forEach(u=>{if(!H.pal[u])nueva(u)});
    if(H.fase==="lobby")lobby();else publish()}));
  LIVE.push(onChildAdded(R("acc"),snap=>{const v=snap.val()||{};if(snap.key<=(H.lastAcc||""))return;H.lastAcc=snap.key;if(!v.uid||!players[v.uid])return;if((v.ts||0)<Date.now()-60000)return;apply(v.uid,{t:v.t,id:v.id,a:v.a,w:v.w})}));
  if(resume&&H.fase!=="lobby"){seen=H.evId;publish();if(H.fase==="jugando")cbOido(true,ctxOido)}else{if(!resume)cbJ("cb_sala",true);lobby()}
}

/* ---------- Los que se suman ---------- */
async function cbPlayer(st,code,nombre,av){const run=RUN;st.innerHTML=cbLoading("Entrando al puerto "+code+"…");
  let F;try{F=await fb()}catch(e){return cbError(st,e)}if(run!==RUN)return;
  const {db,ref,get,set,update,push,onValue,onDisconnect}=F,R=p=>ref(db,`contra/${code}/${p}`);
  try{const h=await get(R("host"));if(!h.exists()){toast("No existe la mesa "+code);mesaBorrar();return cbJoin(st)}
    const me=R("jugadores/"+F.uid);if((await get(me)).exists())await update(me,{nombre,emoji:av,online:true});else await set(me,{nombre,emoji:av,online:true,t:Date.now()})}catch(e){return cbError(st,e)}
  onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);
  mesaGuardar({juego:"contrabando",rol:"join",code,nombre,emoji:av});mesaOnline(F,`contra/${code}/jugadores/${F.uid}`);
  let pub=null,palabra=null,seen=-1,ultimo="",ultDen=0,vistoOk=0,oidoOn=false;
  const send=a=>{if(a.t==="denuncia")ultDen=Date.now();push(R("acc"),{uid:F.uid,t:a.t,id:a.id||"",a:a.a||"",w:a.w||"",ts:Date.now()}).catch(()=>toast("⚠️ No se pudo mandar. ¿Tenés internet?"))};
  const ctxOido=()=>pub&&pub.fase==="jugando"?{salt:pub.salt,hashes:pub.hashes,report:id=>send({t:"oido",id})}:null;
  const render=()=>{if(run!==RUN||!st.isConnected)return;
    if(!pub||pub.fase==="lobby"){st.innerHTML=`<div class="top"><div class="pill live">Mesa ${code}</div></div>${cbTitulo("¡Adentro!","Esperando que la aduana abra el juego…")}
      <div class="who"><div class="tq-yo">${tqAvHTML(av)}</div>${esc(nombre)}<small>Cuando arranque, vas a ver tu palabra secreta.<br>Este celu escucha la mesa: dejalo a la vista 👂</small></div>`;return}
    cbView(st,{pub,uid:F.uid,palabra,code,host:false,ultimo,send,ultDen:()=>ultDen,ctxOido});
    if(!oidoOn&&pub.fase==="jugando"){oidoOn=true;cbOido(true,ctxOido)}};
  LIVE.push(onValue(R("pub/j"),snap=>{const j=snap.val();if(!j)return;try{pub=JSON.parse(j)}catch(e){return}
    if(pub.fase!=="lobby"){if(seen<0)seen=Math.max(0,(pub.evs||[]).reduce((m,e)=>Math.max(m,e.id),0)-1);const r=cbEventos(pub,seen,{host:false,uid:F.uid});seen=r.last;if(r.txt)ultimo=r.txt}render()}));
  LIVE.push(onValue(R("palabras/"+F.uid),snap=>{const j=snap.val();try{palabra=j?JSON.parse(j):null}catch(e){palabra=null}
    if(palabra&&palabra.ok&&palabra.ok.at>vistoOk){if(vistoOk){vib([80,40,80]);toast(`✔ ¡La metiste! +${palabra.ok.p} · tenés palabra nueva`)}vistoOk=palabra.ok.at}render()}));
  LIVE.push(()=>{try{update(R("jugadores/"+F.uid),{online:false})}catch(e){}});
}

/* ---------- Link ?contra=1234 (QR de la mesa) ---------- */
(function(){const m=new URLSearchParams(location.search).get("contra");if(!/^\d{4}$/.test(m||""))return;
  if(!STANDALONE){const p=document.querySelector(".gnote");if(p)p.innerHTML=`🤫 <b>Te invitaron al Contrabando (mesa ${m}).</b> Instalá la app, abrila y entrá a <b>Contrabando → Sumarme</b> con el código <b>${m}</b>.`;return}
  setTimeout(()=>{G.cbPreset=m;G.cbRole="join";G.id="contrabando";setColor(GAMES.contrabando.color);startGame()},300)})();
