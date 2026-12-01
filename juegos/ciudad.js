/* La Juntada · DUEÑOS DE LA CIUDAD
   Juego de propiedades inventado para La Juntada: elegís tu ciudad, comprás barrios, estadios
   y el lugar más emblemático, los mejorás (Kiosco → Parrilla → Boliche) y pagás con plata… o con prendas.
   Se juega con un solo celu que se va pasando. Funciona sin internet. */

const CIU={
  rosario:{n:"Rosario",e:"🌊",top:"Monumento a la Bandera",
    grupos:[["Saladillo","Barrio Alberdi","Arroyito"],["Echesortu","Barrio Martin","Abasto"],["Pichincha","La Florida","Fisherton"],["Puerto Norte","Parque Independencia","Centro"]],
    estadios:["Gigante de Arroyito","Coloso del Parque","Estadio Gabino Sosa","Autódromo de Rosario"]},
  santafe:{n:"Santa Fe",e:"🌉",top:"Puente Colgante",
    grupos:[["Barranquitas","Alto Verde","Villa del Parque"],["Barrio Sur","Sargento Cabral","Las Flores"],["Guadalupe","Siete Jardines","Constituyentes"],["Candioti","Costanera","Centro"]],
    estadios:["Estadio Brigadier López","Estadio 15 de Abril","Hipódromo Las Flores","Puerto de Santa Fe"]},
  caba:{n:"Buenos Aires",e:"🏙️",top:"Obelisco",
    grupos:[["Mataderos","Liniers","Barracas"],["Boedo","Flores","Almagro"],["Caballito","Villa Crespo","San Telmo"],["Belgrano","Palermo","Recoleta"]],
    estadios:["La Bombonera","El Monumental","Nuevo Gasómetro","Estadio Diego Maradona"]},
  cordoba:{n:"Córdoba",e:"⛰️",top:"La Cañada",
    grupos:[["Observatorio","San Vicente","Alta Córdoba"],["Alberdi","General Paz","Villa Belgrano"],["Güemes","Barrio Jardín","Argüello"],["Centro","Nueva Córdoba","Cerro de las Rosas"]],
    estadios:["Estadio Kempes","Gigante de Alberdi","La Boutique","Estadio de Instituto"]},
  montevideo:{n:"Montevideo",e:"🧉",top:"Palacio Salvo",
    grupos:[["La Teja","Cerro","Prado"],["La Blanqueada","Tres Cruces","Cordón"],["Parque Rodó","Buceo","Malvín"],["Ciudad Vieja","Pocitos","Carrasco"]],
    estadios:["Estadio Centenario","Gran Parque Central","Campeón del Siglo","Estadio Franzini"]},
  juntada:{n:"Villa Juntada",e:"🎉",top:"La Gran Parrilla",
    grupos:[["Pasaje Alfajor","Barrio Choripán","Villa Mate"],["Barrio Siesta","Calle Empanada","Pasaje Fernet"],["Barrio Asado","Villa Truco","Plaza Picadito"],["Barrio Dulce de Leche","Altos del Sobremesa","Country Domingo"]],
    estadios:["Cancha del Picadito","Estadio La Previa","Cancha de Bochas","Hipódromo de Juntada"]}
};
const C_LAYOUT=["salida","g0","g0","g0","est","prenda","comi","g1","g1","g1","est","changa","plaza","g2","g2","g2","est","prenda","insp","g3","g3","g3","est","top"];
const C_GCOL=["#a16207","#0ea5e9","#ec4899","#16a34a"];
const C_PCOL=["#ef4444","#3b82f6","#22c55e","#f59e0b","#a855f7","#ec4899"];
const C_NIV=["","🏪 Kiosco","🍖 Parrilla","🪩 Boliche"];
const C_PRENDAS=["Imitá a un relator de fútbol gritando un gol","Cantá el himno de tu club (o inventá uno)","Hacé 10 sentadillas","Bailá cumbia 10 segundos sin música","Decí 3 veces rápido: «Tres tristes tigres tragaban trigo»","Hablá como abuelo hasta tu próximo turno","Contá un chiste (si nadie se ríe, contá otro)","Hacé de vendedor ambulante y ofrecé algo de la mesa","Imitá a alguien de la mesa hasta que adivinen quién es","Hacé una pose de estatua 15 segundos sin reírte","Decí 3 cosas lindas del que está a tu derecha","Cantá el feliz cumpleaños como cantante de ópera","Caminá como pingüino ida y vuelta","Hacé la mímica de cebar un mate perfecto","Contá cómo fue tu día como si fuera un partido","Hablá en rima hasta tu próximo turno","Hacé de mozo y tomale el pedido a todos","Hacé tu mejor risa de villano","Inventá un saludo secreto con alguien de la mesa","Tarareá una canción hasta que la adivinen"];

(function(){const st=document.createElement("style");st.textContent=`
.cboard{position:relative;display:grid;grid-template-columns:1.25fr repeat(5,1fr) 1.25fr;grid-template-rows:1.25fr repeat(5,1fr) 1.25fr;gap:2px;aspect-ratio:1;background:#0a1630;border-radius:18px;padding:3px;box-shadow:0 20px 40px -20px #000}
.ccell{position:relative;background:#13244a;border-radius:6px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:5px 1px 1px;color:#dbe7ff;cursor:pointer;border:0;font:inherit}
.ccell .bd{position:absolute;top:0;left:0;right:0;height:5px;background:var(--g)}
.ccell .ce{font-size:13px;line-height:1}
.ccell .cn{font-size:6.6px;line-height:1.05;font-weight:800;margin-top:1px;word-break:break-word;max-height:2.2em;overflow:hidden}
.ccell.corner .ce{font-size:18px}.ccell.corner .cn{font-size:7.5px}
.ccell.own{box-shadow:inset 0 0 0 2.5px var(--o)}
.ccell .lv{position:absolute;top:5px;right:1px;font-size:8px}
.ccell .tk{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:center;flex-wrap:wrap;font-size:11px;line-height:1;filter:drop-shadow(0 1px 1px #000)}
.ccell.here{outline:2px solid #fff;outline-offset:-2px;z-index:2}
.ccenter{grid-area:2/2/7/7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:radial-gradient(circle at 50% 40%,#1b3a73,#0b1730 75%);border-radius:10px;padding:6px;text-align:center}
.ccenter .cc{font:800 15px var(--disp);letter-spacing:-.01em}
.ccenter .dice{display:flex;gap:8px}
.ccenter .die{width:42px;height:42px;border-radius:10px;background:#fff;color:#0b1426;display:grid;place-items:center;font:800 24px var(--disp);box-shadow:0 6px 12px -6px #000}
.ccenter .die.roll{animation:dieRoll .5s ease-out}
@keyframes dieRoll{0%{transform:rotate(-200deg) scale(.6)}70%{transform:rotate(20deg) scale(1.1)}}
.ccenter .msg{font-size:12px;color:#c9d6ea;line-height:1.3;min-height:30px;max-width:95%}
.ccenter .pot{font-size:11px;font-weight:800;color:#86efac}
.cturn{display:flex;align-items:center;gap:12px;background:var(--glass);border:2px solid var(--pc);border-radius:20px;padding:10px 14px}
.cturn .pe{font-size:34px}.cturn b{display:block;font:800 18px var(--disp)}.cturn small{color:#86efac;font-weight:800;font-size:15px}
.cplayers{display:flex;flex-wrap:wrap;gap:6px}
.cplayers button{border:1px solid var(--line);background:rgba(255,255,255,.05);border-radius:99px;padding:6px 10px;font-size:12.5px;font-weight:700;color:var(--text);display:flex;gap:6px;align-items:center}
.cplayers button i{width:9px;height:9px;border-radius:50%;background:var(--pc)}
.cplayers button.out{opacity:.4;text-decoration:line-through}
.clog{font-size:12.5px;color:var(--muted);display:flex;flex-direction:column;gap:3px;max-height:84px;overflow:hidden}
.csheet{position:fixed;inset:0;z-index:58;display:flex;align-items:flex-end;justify-content:center;background:rgba(3,8,16,.55);backdrop-filter:blur(3px)}
.csheet .cp{width:100%;max-width:520px;background:linear-gradient(180deg,#16294f,#0a1630);border:1px solid var(--line);border-bottom:0;border-radius:28px 28px 0 0;padding:16px 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;animation:up .35s cubic-bezier(.2,.9,.3,1);text-align:center}
.csheet .card{border-radius:20px;background:#fff;color:#0b1426;overflow:hidden;text-align:left}
.csheet .card .hd{padding:12px 14px;color:#fff;font:800 19px var(--disp);background:var(--g)}
.csheet .card .hd small{display:block;font:700 11px system-ui;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.csheet .card .bdy{padding:10px 14px;font-size:14px;line-height:1.5}
.csheet .card table{width:100%;border-collapse:collapse;font-size:13px}.csheet .card td{padding:3px 0;border-bottom:1px dashed #e2e8f0}.csheet .card td:last-child{text-align:right;font-weight:800}
.csheet .big{font:800 22px/1.2 var(--disp)}
.csheet .acts{display:grid;gap:8px}
.csheet .acts.two{grid-template-columns:1fr 1fr}
.cityg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cityg button{border:1px solid var(--line);background:var(--glass);border-radius:18px;padding:14px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;font:800 15px var(--disp);color:var(--text)}
.cityg button span{font-size:30px}
.cityg button.on{border-color:var(--c);background:linear-gradient(135deg,var(--cg),rgba(255,255,255,.03));box-shadow:0 0 0 2px var(--c)}
`;document.head.appendChild(st)})();

let CJ=null;
const _stopAllCiudad=stopAll;stopAll=function(){$$(".csheet").forEach(e=>e.remove());_stopAllCiudad()};
const cRnd=n=>Math.random()*n|0;
const cCur=()=>CJ.players[CJ.turn];
const cVivos=()=>CJ.players.filter(p=>!p.out);
const cSave=()=>store.set("ciudad.partida",CJ);
function cTablero(key){const c=CIU[key],sq=[],gi=[0,0,0,0];let ei=0;
  C_LAYOUT.forEach(t=>{
    if(t[0]==="g"){const g=+t[1],j=gi[g]++,price=[100,160,220,300][g]+j*20;sq.push({t:"barrio",g,n:c.grupos[g][j],price,base:Math.round(price/10),e:"🏘️"})}
    else if(t==="est"){const n=c.estadios[ei++];sq.push({t:"estadio",n,price:200,e:/autódromo/i.test(n)?"🏎️":/hipódromo/i.test(n)?"🐎":/puerto/i.test(n)?"⚓":/bochas/i.test(n)?"🎳":"🏟️"})}
    else if(t==="top")sq.push({t:"top",n:c.top,price:400,e:"⭐"});
    else sq.push({t,n:{salida:"Salida",prenda:"Prenda",comi:"Comisaría",changa:"Changa",plaza:"La Plaza",insp:"¡Inspector!"}[t],e:{salida:"🏁",prenda:"🎭",comi:"🚓",changa:"🎲",plaza:"🌳",insp:"👮"}[t]})});
  return sq}
const cEsProp=s=>s.t==="barrio"||s.t==="estadio"||s.t==="top";
const cGrupoCompleto=(g,o)=>CJ.sq.every((s,i)=>s.t!=="barrio"||s.g!==g||CJ.own[i]===o);
function cRenta(i,doble){const s=CJ.sq[i],o=CJ.own[i];if(o==null)return 0;
  if(s.t==="estadio"){const n=CJ.sq.filter((x,k)=>x.t==="estadio"&&CJ.own[k]===o).length;return[0,25,50,100,200][n]*(doble?2:1)}
  const lv=CJ.lvl[i]||0;if(s.t==="top")return[40,120,300,600][lv];
  if(lv)return s.base*[1,5,12,25][lv];return s.base*(cGrupoCompleto(s.g,o)?2:1)}
const cCostoMejora=i=>CJ.sq[i].t==="top"?200:Math.round(CJ.sq[i].price/2);
const cPuedeMejorar=(i,o)=>{const s=CJ.sq[i];return CJ.own[i]===o&&(CJ.lvl[i]||0)<3&&(s.t==="top"||(s.t==="barrio"&&cGrupoCompleto(s.g,o)))};
function cValorProp(i){return CJ.sq[i].price+(CJ.lvl[i]||0)*cCostoMejora(i)}
function cPatrimonio(pi){return CJ.players[pi].money+CJ.sq.reduce((a,s,i)=>a+(CJ.own[i]===pi?cValorProp(i):0),0)}
function cLog(t){CJ.log.unshift(t);CJ.log=CJ.log.slice(0,8);CJ.msg=t}
const cPos=i=>i<=6?[7,7-i]:i<=12?[7-(i-6),1]:i<=18?[1,1+(i-12)]:[1+(i-18),7];

/* ---------- plata ---------- */
function cCobrar(p,m){p.money+=m}
function cLiquidar(p,necesita){const pi=CJ.players.indexOf(p);
  const mias=CJ.sq.map((s,i)=>i).filter(i=>CJ.own[i]===pi).sort((a,b)=>cValorProp(a)-cValorProp(b));
  for(const i of mias){if(p.money>=necesita)break;const v=Math.round(cValorProp(i)/2);p.money+=v;delete CJ.own[i];delete CJ.lvl[i];cLog(`${p.e} ${p.n} vendió ${CJ.sq[i].n} por ${money(v)}`)}}
function cPagar(p,m,dest){ // dest: jugador, "plaza" o null (banco)
  if(p.money<m)cLiquidar(p,m);
  const pagado=Math.min(m,p.money);p.money-=pagado;
  if(dest==="plaza")CJ.pozo+=pagado;else if(dest)dest.money+=pagado;
  if(pagado<m){cQuiebra(p);return false}return true}
function cQuiebra(p){const pi=CJ.players.indexOf(p);p.out=true;p.money=0;CJ.sq.forEach((s,i)=>{if(CJ.own[i]===pi){delete CJ.own[i];delete CJ.lvl[i]}});
  cLog(`💸 ${p.e} ${p.n} quebró y se fue a vivir al campo 🐄`);say("ciudad_quiebra");nope()}

/* ---------- cartas de changa ---------- */
const C_CHANGAS=[
  ["🎰","¡Ganaste la quiniela!","Cobrás $150",p=>cCobrar(p,150)],
  ["🧉","Vendiste mates en la plaza","Cobrás $60",p=>cCobrar(p,60)],
  ["🎂","¡Es tu cumpleaños!","Cada jugador te regala $30",p=>cVivos().forEach(o=>{if(o!==p)cPagar(o,30,p)})],
  ["⚽","¡Tu equipo ganó el clásico!","Cada uno te paga $40 de la apuesta",p=>cVivos().forEach(o=>{if(o!==p)cPagar(o,40,p)})],
  ["🛞","Se te pinchó una goma","Pagás $80 (va al pozo de la plaza)",p=>cPagar(p,80,"plaza")],
  ["🧾","Llegó la factura de la luz","Pagás $100 (va al pozo de la plaza)",p=>cPagar(p,100,"plaza")],
  ["🍖","Asado para todos","Pagás $25 a cada jugador",p=>cVivos().forEach(o=>{if(o!==p)cPagar(p,25,o)})],
  ["👵","Herencia de la tía abuela","Cobrás $250",p=>cCobrar(p,250)],
  ["🎟️","Te sacaste una rifa","Cobrás $100",p=>cCobrar(p,100)],
  ["🔧","Se rompió el calefón","Pagás $120 (va al pozo de la plaza)",p=>cPagar(p,120,"plaza")],
  ["🏗️","Revalúo municipal","Pagás $25 por cada mejora que tengas",p=>{const pi=CJ.players.indexOf(p),n=Object.keys(CJ.lvl).reduce((a,i)=>a+(CJ.own[i]===pi?CJ.lvl[i]:0),0);if(n)cPagar(p,25*n,"plaza")}],
  ["💸","Te devolvieron una plata que prestaste","Cobrás $50",p=>cCobrar(p,50)],
  ["🚌","Paro de colectivos","Volvés 3 casilleros",async p=>{for(let k=0;k<3;k++){p.pos=(p.pos+23)%24;cRender();await wait(170)}await cCaer(p);return"movio"}],
  ["🏃","Saliste a correr","Avanzás hasta la Salida y cobrás el sueldo",async p=>{await cMover(p,(24-p.pos)%24||24);return"fin"}],
  ["👮","Te paró el inspector","Andá derecho a la Comisaría",p=>{cComisaria(p);return"preso"}],
  ["🏟️","Te regalaron una entrada","Andá al estadio más cercano",async p=>{let k=0;do{k++}while(CJ.sq[(p.pos+k)%24].t!=="estadio");await cMover(p,k);await cCaer(p);return"movio"}]
];

/* ---------- pantalla de juego ---------- */
let cStage=null;
function cRender(){if(!CJ||!cStage||!cStage.isConnected)return;const p=cCur(),c=CIU[CJ.city];
  const cells=CJ.sq.map((s,i)=>{const [r,col]=cPos(i),o=CJ.own[i],oc=o!=null?CJ.players[o].col:"",here=CJ.players.filter(x=>!x.out&&x.pos===i).map(x=>x.e).join(""),corner=[0,6,12,18].includes(i);
    const g=s.t==="barrio"?C_GCOL[s.g]:s.t==="estadio"?"#94a3b8":s.t==="top"?"#ffb800":"transparent";
    return`<button class="ccell ${corner?"corner":""} ${o!=null?"own":""} ${p&&!p.out&&p.pos===i?"here":""}" data-i="${i}" style="grid-area:${r}/${col};--g:${g};--o:${oc}">${cEsProp(s)?`<span class="bd"></span>`:""}<span class="ce">${s.e}</span><span class="cn">${esc(s.n)}</span>${CJ.lvl[i]?`<span class="lv">${C_NIV[CJ.lvl[i]].split(" ")[0]}</span>`:""}${here?`<span class="tk">${here}</span>`:""}</button>`}).join("");
  const d=CJ.dice||{d1:"?",d2:"?"},puedeMej=CJ.sq.some((s,i)=>cPuedeMejorar(i,CJ.turn));
  cStage.innerHTML=`<div class="top"><div class="pill">${c.e} ${c.n}</div><div class="pill">Vuelta ${CJ.round}${CJ.modo==="corta"?"/"+CJ.maxRound:""}</div></div>
    <div class="cboard">${cells}<div class="ccenter"><div class="cc">Dueños de ${esc(c.n)}</div><div class="dice"><div class="die ${CJ.rolled?"roll":""}">${d.d1}</div><div class="die ${CJ.rolled?"roll":""}">${d.d2}</div></div><div class="msg">${esc(CJ.msg||"¡Que empiece la juntada!")}</div><div class="pot">🌳 Pozo de la plaza: ${money(CJ.pozo)}</div></div></div>
    <div class="cturn" style="--pc:${p.col}"><span class="pe">${p.e}</span><div style="flex:1"><b>Le toca a ${esc(p.n)}</b><small>${money(p.money)}</small></div>${p.preso?`<span class="pill">🚓 Preso</span>`:""}</div>
    <div class="row2" id="cActs"></div>
    <div class="cplayers">${CJ.players.map((x,i)=>`<button data-p="${i}" class="${x.out?"out":""}" style="--pc:${x.col}"><i></i>${x.e} ${esc(x.n)} · ${money(x.money)}</button>`).join("")}</div>
    <div class="clog">${CJ.log.slice(0,4).map(t=>`<div>• ${esc(t)}</div>`).join("")}</div>
    <button class="link" id="cEnd">🏁 Terminar partida y ver quién ganó</button>`;
  CJ.rolled=false;
  const A=$("#cActs");
  if(CJ.phase==="roll")A.innerHTML=`<button class="btn" id="cRoll" style="grid-column:${puedeMej?"auto":"1/-1"}">🎲 Tirar dados</button>${puedeMej?`<button class="btn ghost" id="cMej">🏗️ Mejorar</button>`:""}`;
  else if(CJ.phase==="end")A.innerHTML=`<button class="btn light" id="cNext" style="grid-column:${puedeMej?"auto":"1/-1"}">Pasarle el celu →</button>${puedeMej?`<button class="btn ghost" id="cMej">🏗️ Mejorar</button>`:""}`;
  else if(CJ.phase==="preso")A.innerHTML=`<button class="btn" id="cPay">💸 Pagar $50 y salir</button><button class="btn ghost" id="cPrendaSal">🎭 Prenda y salgo</button><button class="btn ghost" id="cWait" style="grid-column:1/-1">⏳ Me quedo (pierdo el turno)</button>`;
  else A.innerHTML=`<button class="btn" disabled style="grid-column:1/-1">…</button>`;
  if($("#cRoll"))$("#cRoll").onclick=cTirar;
  if($("#cNext"))$("#cNext").onclick=()=>{click();cSiguiente()};
  if($("#cMej"))$("#cMej").onclick=cMejorar;
  if($("#cPay"))$("#cPay").onclick=()=>{click();if(cPagar(p,50,"plaza")){p.preso=0;cLog(`${p.e} ${p.n} pagó la fianza y salió`);CJ.phase="roll"}else cFinTurno(true);cSave();cRender()};
  if($("#cPrendaSal"))$("#cPrendaSal").onclick=()=>cPrenda(p,"salir");
  if($("#cWait"))$("#cWait").onclick=()=>{click();p.preso=0;cLog(`${p.e} ${p.n} se quedó en la comisaría`);cSiguiente()};
  $$(".ccell").forEach(b=>b.onclick=()=>cInfo(+b.dataset.i));
  $$(".cplayers button").forEach(b=>b.onclick=()=>cJugadorInfo(+b.dataset.p));
  $("#cEnd").onclick=()=>{if(confirm("¿Terminar la partida y ver quién ganó?"))cFinal()};
}
function cSheet(html,acts,two){const el=document.createElement("div");el.className="csheet";
  el.innerHTML=`<div class="cp">${html}<div class="acts ${two?"two":""}">${acts.map((a,i)=>`<button class="btn ${a.cls||""}" data-a="${i}" ${a.dis?"disabled":""}>${a.l}</button>`).join("")}</div></div>`;
  document.body.appendChild(el);el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{el.remove();click();acts[+b.dataset.a].f&&acts[+b.dataset.a].f()});return el}
function cCard(i){const s=CJ.sq[i],o=CJ.own[i],g=s.t==="barrio"?C_GCOL[s.g]:s.t==="estadio"?"#475569":"#d97706";
  let filas="";
  if(s.t==="barrio")filas=`<tr><td>Alquiler</td><td>${money(s.base)}</td></tr><tr><td>Con el barrio completo</td><td>${money(s.base*2)}</td></tr><tr><td>🏪 Kiosco</td><td>${money(s.base*5)}</td></tr><tr><td>🍖 Parrilla</td><td>${money(s.base*12)}</td></tr><tr><td>🪩 Boliche</td><td>${money(s.base*25)}</td></tr>`;
  else if(s.t==="estadio")filas=`<tr><td>Con 1 estadio</td><td>$25</td></tr><tr><td>Con 2</td><td>$50</td></tr><tr><td>Con 3</td><td>$100</td></tr><tr><td>Con los 4</td><td>$200</td></tr><tr><td>⚽ Si el que cae sacó doble</td><td>¡Clásico: x2!</td></tr>`;
  else filas=`<tr><td>Alquiler</td><td>$40</td></tr><tr><td>🏪 Kiosco</td><td>$120</td></tr><tr><td>🍖 Parrilla</td><td>$300</td></tr><tr><td>🪩 Boliche</td><td>$600</td></tr>`;
  return`<div class="card" style="--g:${g}"><div class="hd"><small>${s.t==="barrio"?"Barrio":s.t==="estadio"?"Estadio":"Lugar emblemático"} · ${money(s.price)}</small>${s.e} ${esc(s.n)}</div><div class="bdy">${o!=null?`<p style="margin:0 0 6px">Dueño: <b>${CJ.players[o].e} ${esc(CJ.players[o].n)}</b>${CJ.lvl[i]?` · ${C_NIV[CJ.lvl[i]]}`:""}</p>`:""}<table>${filas}</table>${s.t!=="estadio"?`<p style="margin:6px 0 0;font-size:12px;color:#64748b">Mejora: ${money(cCostoMejora(i))} cada una${s.t==="barrio"?" (con el barrio completo)":""}</p>`:""}</div></div>`}
function cInfo(i){const s=CJ.sq[i];if(!cEsProp(s)){const t={salida:"Cada vez que pasás por acá cobrás el sueldo: $200.",prenda:"Sacás una prenda: si la cumplís cobrás $50; si no, pagás $100 al pozo de la plaza.",comi:"Si estás de visita, no pasa nada. Si te trajo el inspector, perdés un turno (o pagás $50, o hacés una prenda).",changa:"Sacás una carta de changa: puede ser buena… o no tanto.",plaza:"Te llevás todo el pozo de la plaza (multas y gastos).",insp:"¡Te agarró el inspector! Andá a la comisaría."}[s.t];
  return cSheet(`<div class="big">${s.e} ${esc(s.n)}</div><p class="hint">${t}</p>`,[{l:"Cerrar",cls:"ghost"}])}
  cSheet(cCard(i),[{l:"Cerrar",cls:"ghost"}])}
function cJugadorInfo(pi){const p=CJ.players[pi],mias=CJ.sq.map((s,i)=>i).filter(i=>CJ.own[i]===pi);
  cSheet(`<div class="big">${p.e} ${esc(p.n)}</div><p class="hint">${money(p.money)} en mano · patrimonio ${money(cPatrimonio(pi))}</p><div class="cplayers" style="justify-content:center">${mias.length?mias.map(i=>`<button style="--pc:${CJ.sq[i].t==="barrio"?C_GCOL[CJ.sq[i].g]:"#94a3b8"}"><i></i>${CJ.sq[i].e} ${esc(CJ.sq[i].n)}${CJ.lvl[i]?" "+C_NIV[CJ.lvl[i]].split(" ")[0]:""}</button>`).join(""):`<span class="hint">Todavía no tiene propiedades</span>`}</div>`,[{l:"Cerrar",cls:"ghost"}])}

/* ---------- turno ---------- */
async function cTirar(){if(CJ.phase!=="roll")return;ac();CJ.phase="moving";const p=cCur(),d1=1+cRnd(6),d2=1+cRnd(6);
  CJ.dice={d1,d2,doble:d1===d2};CJ.rolled=true;tone(500,.06,"square",.06);vib(30);cRender();await wait(550);
  if(CJ.dice.doble){CJ.dobles++;if(CJ.dobles>=3){cLog(`${p.e} ${p.n} sacó 3 dobles seguidos: ¡sospechoso! 👮`);cComisaria(p);return cFinTurno(true)}cLog(`${p.e} ${p.n} sacó doble (${d1}+${d2})`);say("ciudad_doble")}
  else cLog(`${p.e} ${p.n} sacó ${d1}+${d2}`);
  await cMover(p,d1+d2);await cCaer(p);}
async function cMover(p,n){for(let k=0;k<n;k++){p.pos=(p.pos+1)%24;if(p.pos===0){cCobrar(p,200);cLog(`${p.e} ${p.n} pasó por la Salida: cobra el sueldo (+$200)`);say("ciudad_sueldo");ding()}else tone(700+k*20,.04,"triangle",.06);cRender();await wait(170)}}
function cComisaria(p){p.pos=6;p.preso=1;CJ.dobles=0;cLog(`👮 ${p.e} ${p.n} va a la comisaría`);say("ciudad_inspector");buzzer();cRender()}
function cFinTurno(forzar){const p=cCur();if(!forzar&&CJ.dice&&CJ.dice.doble&&!p.preso&&!p.out){CJ.phase="roll";cLog(`¡Doble! ${p.e} ${p.n} tira de nuevo`)}else CJ.phase="end";cSave();if(cChequearFin())return;cRender()}
function cSiguiente(){const n=CJ.players.length;CJ.dobles=0;CJ.dice=null;let k=CJ.turn;
  for(let s=0;s<n;s++){k=(k+1)%n;if(k===0)CJ.round++;if(!CJ.players[k].out)break}
  CJ.turn=k;if(cChequearFin())return;const p=cCur();CJ.phase=p.preso?"preso":"roll";CJ.msg=p.preso?`${p.e} ${p.n} está en la comisaría 🚓`:`Le toca a ${p.e} ${p.n}`;cSave();cRender();tone(880,.1,"triangle",.1)}
function cChequearFin(){if(cVivos().length<=1||(CJ.modo==="corta"&&CJ.round>CJ.maxRound)){cFinal();return true}return false}
async function cCaer(p){const i=p.pos,s=CJ.sq[i],pi=CJ.players.indexOf(p);cRender();
  if(cEsProp(s)){const o=CJ.own[i];
    if(o==null){return cSheet(cCard(i)+`<p class="hint" style="margin:0">Tenés ${money(p.money)}</p>`,[
        {l:`🏠 Comprar por ${money(s.price)}`,dis:p.money<s.price,f:()=>{p.money-=s.price;CJ.own[i]=pi;cLog(`🏠 ${p.e} ${p.n} compró ${s.n}`);say("ciudad_compra");fanfare();cFinTurno()}},
        {l:"No, gracias",cls:"ghost",f:()=>{cLog(`${p.e} ${p.n} no compró ${s.n}`);cFinTurno()}}])}
    if(o===pi){cLog(`${p.e} ${p.n} está en su propiedad: ${s.n}`);return cFinTurno()}
    const dueño=CJ.players[o],clasico=s.t==="estadio"&&CJ.dice&&CJ.dice.doble,r=cRenta(i,clasico);
    say(clasico?"ciudad_clasico":"ciudad_alquiler");
    return cSheet(`<div class="big">${s.e} ${esc(s.n)}</div><p style="margin:0">Es de <b>${dueño.e} ${esc(dueño.n)}</b>${CJ.lvl[i]?` (${C_NIV[CJ.lvl[i]]})`:""}${clasico?"<br>⚽ <b>¡Clásico!</b> Sacaste doble: se paga x2":""}</p><div class="big" style="color:#fca5a5">Alquiler: ${money(r)}</div>`,[
      {l:`💸 Pagar ${money(r)}`,f:()=>{cPagar(p,r,dueño);cLog(`${p.e} ${p.n} le pagó ${money(r)} a ${dueño.n}`);cFinTurno()}},
      {l:"🎭 Hago una prenda y pago la mitad",cls:"ghost",f:()=>cPrenda(p,"rebaja",{r,dueño})}])}
  switch(s.t){
    case"prenda":return cPrenda(p,"casillero");
    case"changa":{const ch=pick(C_CHANGAS);say("ciudad_changa");
      return cSheet(`<div style="font-size:54px">${ch[0]}</div><div class="big">${ch[1]}</div><p class="hint" style="margin:0">${ch[2]}</p>`,[{l:"Dale",f:async()=>{const r=await ch[3](p);cLog(`🎲 ${p.e} ${p.n}: ${ch[1]}`);if(r==="movio")return;if(r==="preso")return cFinTurno(true);cFinTurno()}}])}
    case"plaza":{const m=CJ.pozo;CJ.pozo=0;cCobrar(p,m);cLog(m?`🌳 ${p.e} ${p.n} se llevó el pozo de la plaza: ${money(m)}`:`🌳 ${p.e} ${p.n} descansa en la plaza (el pozo estaba vacío)`);if(m){say("ciudad_plaza");confetti(60)}return cFinTurno()}
    case"insp":cComisaria(p);return cFinTurno(true);
    default:cLog(s.t==="comi"?`${p.e} ${p.n} pasa de visita por la comisaría`:`${p.e} ${p.n} está en la Salida`);return cFinTurno()}
}
function cPrenda(p,motivo,extra){const pr=pick(C_PRENDAS);say("ciudad_prenda");
  const html=`<div style="font-size:54px">🎭</div><div class="k2" style="color:#ffb800">Prenda para ${esc(p.n)}</div><div class="big">${esc(pr)}</div><p class="hint" style="margin:0">${motivo==="rebaja"?`Si la cumple, paga ${money(Math.ceil(extra.r/2))} en vez de ${money(extra.r)}. Decide ${esc(extra.dueño.n)} 😏`:motivo==="salir"?"Si la cumple, sale de la comisaría y juega":"Si la cumple, cobra $50. Si no, paga $100 al pozo de la plaza"}</p>`;
  cSheet(html,[
    {l:"✅ ¡La cumplió!",f:()=>{confetti(50);
      if(motivo==="rebaja"){const m=Math.ceil(extra.r/2);cPagar(p,m,extra.dueño);cLog(`🎭 ${p.e} ${p.n} hizo la prenda y pagó la mitad (${money(m)})`);cFinTurno()}
      else if(motivo==="salir"){p.preso=0;CJ.phase="roll";cLog(`🎭 ${p.e} ${p.n} hizo la prenda y salió de la comisaría`);cSave();cRender()}
      else{cCobrar(p,50);cLog(`🎭 ${p.e} ${p.n} cumplió la prenda: +$50`);cFinTurno()}}},
    {l:"❌ No la hizo",cls:"ghost",f:()=>{nope();
      if(motivo==="rebaja"){cPagar(p,extra.r,extra.dueño);cLog(`${p.e} ${p.n} no hizo la prenda: pagó ${money(extra.r)} completo`);cFinTurno()}
      else if(motivo==="salir"){p.preso=0;cLog(`${p.e} ${p.n} no hizo la prenda: se queda en la comisaría`);cSiguiente()}
      else{cPagar(p,100,"plaza");cLog(`${p.e} ${p.n} no hizo la prenda: $100 al pozo de la plaza`);cFinTurno()}}}],true)}
function cMejorar(){const pi=CJ.turn,p=cCur(),ops=CJ.sq.map((s,i)=>i).filter(i=>cPuedeMejorar(i,pi));
  if(!ops.length)return toast("Para mejorar necesitás el barrio completo (o el lugar emblemático)");
  cSheet(`<div class="big">🏗️ Mejorar</div><p class="hint" style="margin:0">🏪 Kiosco → 🍖 Parrilla → 🪩 Boliche · tenés ${money(p.money)}</p>`,
    ops.map(i=>{const lv=(CJ.lvl[i]||0)+1,c=cCostoMejora(i);return{l:`${CJ.sq[i].e} ${CJ.sq[i].n} → ${C_NIV[lv]} (${money(c)})`,cls:"ghost",dis:p.money<c,f:()=>{p.money-=c;CJ.lvl[i]=lv;cLog(`🏗️ ${p.e} ${p.n} puso un ${C_NIV[lv]} en ${CJ.sq[i].n}`);say("ciudad_mejora");fanfare();cSave();cRender()}}}).concat([{l:"Listo",cls:""}]))}
function cFinal(){const orden=CJ.players.map((p,i)=>({p,v:p.out?-1:cPatrimonio(i)})).sort((a,b)=>b.v-a.v),w=orden[0].p,c=CIU[CJ.city];
  store.set("ciudad.partida",null);say("ciudad_gana");
  result({e:"🏆",t:`¡${w.e} ${w.n} es dueño de ${c.n}!`,big:money(orden[0].v),sub:"patrimonio: plata + propiedades + mejoras",party:true,
    list:`<div class="rlist">${orden.map((o,i)=>`<div><span>${["🥇","🥈","🥉"][i]||i+1+"."} ${o.p.e} ${esc(o.p.n)}</span><span>${o.p.out?"quebró 🐄":money(o.v)}</span></div>`).join("")}</div>`})}

/* ---------- armado de la partida ---------- */
function ciudadStart(st){cStage=st;const guardada=store.get("ciudad.partida",null);let city=store.get("ciudad.ultima","rosario"),modo="corta";
  const draw=()=>{st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🏙️ Dueños de la Ciudad</div><h2>Elegí tu ciudad</h2></div>
    ${guardada?`<button class="btn light" id="cResume">▶ Seguir la partida de ${esc(CIU[guardada.city].n)} (vuelta ${guardada.round})</button>`:""}
    <div class="cityg">${Object.entries(CIU).map(([k,c])=>`<button data-k="${k}" class="${k===city?"on":""}"><span>${c.e}</span>${c.n}</button>`).join("")}</div>
    <div class="box"><div class="h3" style="margin:0 0 10px">¿Quiénes juegan? <small class="muted">(2 a 6)</small></div><div class="addrow"><input class="input" id="cNm" maxlength="12" placeholder="Nombre" autocomplete="off" enterkeyhint="done"><button class="btn sm" id="cAdd" style="width:auto;padding:0 18px">＋</button></div><div class="names" id="cNames"></div></div>
    <div class="seg" id="cModo"><button data-v="corta" class="${modo==="corta"?"on":""}">⏱️ Partida corta (15 vueltas)</button><button data-v="larga" class="${modo==="larga"?"on":""}">💸 Hasta la quiebra</button></div>
    <div class="spacer"></div><div class="cta"><button class="btn" id="cGo">🎲 Empezar</button></div>`;
    const names=()=>{$("#cNames").innerHTML=S.names.slice(0,6).map((n,i)=>`<span class="name">${esc(n)}<button data-i="${i}">✕</button></span>`).join("");
      $$("#cNames button").forEach(b=>b.onclick=()=>{S.names.splice(+b.dataset.i,1);store.set("names",S.names);names()});
      $("#cGo").disabled=S.names.length<2;$("#cGo").textContent=S.names.length<2?`Sumá ${2-S.names.length} jugador${S.names.length===1?"":"es"} más`:"🎲 Empezar"};
    const add=()=>{const v=$("#cNm").value.trim();if(!v)return;if(S.names.length>=6)return toast("Máximo 6 jugadores");if(S.names.some(n=>n.toLowerCase()===v.toLowerCase()))return toast(`${v} ya está 😉`);
      S.names.push(v);store.set("names",S.names);$("#cNm").value="";$("#cNm").focus();click();names()};
    $("#cAdd").onclick=add;$("#cNm").addEventListener("keydown",e=>{if(e.key==="Enter")add()});names();
    $$(".cityg button").forEach(b=>b.onclick=()=>{city=b.dataset.k;click();$$(".cityg button").forEach(x=>x.classList.toggle("on",x===b))});
    $$("#cModo button").forEach(b=>b.onclick=()=>{modo=b.dataset.v;click();$$("#cModo button").forEach(x=>x.classList.toggle("on",x===b))});
    if($("#cResume"))$("#cResume").onclick=()=>{CJ=guardada;if(!["roll","end","preso"].includes(CJ.phase))CJ.phase="end";click();cRender()};
    $("#cGo").onclick=()=>{store.set("ciudad.ultima",city);const em=["🧉","🚗","🐶","🎸","⚽","🦄"];
      CJ={city,sq:cTablero(city),own:{},lvl:{},pozo:0,turn:0,round:1,modo,maxRound:15,dobles:0,dice:null,log:[],msg:"",phase:"roll",
        players:shuffle(S.names.slice(0,6)).map((n,i)=>({n,e:em[i],col:C_PCOL[i],money:1500,pos:0,preso:0,out:false}))};
      cLog(`¡Arranca la partida en ${CIU[city].n}! Empieza ${CJ.players[0].e} ${CJ.players[0].n}`);say("salio_ciudad");cSave();cRender()};
  };
  draw();
}
