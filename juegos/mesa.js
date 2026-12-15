/* La Juntada · Mesa activa: si estás en una mesa en vivo (Truco, Bingo, Contrabando, ¿Cuánto me conocés?) y la app se cierra,
   se va a segundo plano o salís un rato, al volver entrás directo a la mesa y seguís donde estabas.
   - Cada juego llama mesaGuardar() al entrar/armar la mesa. Queda en el celu (vivo.mesa) hasta 4 h sin uso.
   - Al abrir la app (o el mismo juego) vuelve sola a la mesa. El ✕ pregunta: salir un rato (la mesa sigue) o dejar la mesa.
   - mesaOnline(): al reconectarse (volver de segundo plano) vuelve a marcarte "conectado" en la mesa. */
const MESA_DB={truco:"truco",bingo:"salas",contrabando:"contra",conoces:"conoce"};
const MESA_MAX=4*3600e3;
const mesaActual=()=>{const m=store.get("vivo.mesa",null);if(!m||!MESA_DB[m.juego]||!/^\d{4}$/.test(m.code||""))return null;if(Date.now()-(m.t||0)>MESA_MAX){store.set("vivo.mesa",null);return null}return m};
function mesaGuardar(m){store.set("vivo.mesa",{...m,t:Date.now(),fuera:false});mesaBanner()}
function mesaBorrar(){store.set("vivo.mesa",null);mesaBanner()}
const mesaEn=()=>{const m=mesaActual();return m&&$("#play").classList.contains("active")&&G.id===m.juego?m:null};
// mientras jugás en la mesa, se mantiene "fresca"
setInterval(()=>{const m=mesaEn();if(m&&document.visibilityState==="visible")store.set("vivo.mesa",{...m,t:Date.now(),fuera:false})},20000);

// Vuelve a marcarte conectado cada vez que Firebase se reconecta (p. ej. al volver de segundo plano)
function mesaOnline(F,path){try{LIVE.push(F.onValue(F.ref(F.db,".info/connected"),s=>{if(!s.val())return;
  F.onDisconnect(F.ref(F.db,path+"/online")).set(false).catch(()=>{});F.update(F.ref(F.db,path),{online:true}).catch(()=>{})}))}catch(e){}}

const MESA_NOM={truco:"🃏 Truco",bingo:"🎱 Bingo en vivo",contrabando:"🤫 Contrabando",conoces:"🎂 ¿Cuánto me conocés?"};
const MESA_IR={
  truco:{host:(st,m)=>{tqAmbiente();G.trucoRole="host";const sv=store.get("truco.host",null);
           if(!sv||sv.code!==m.code)return mesaPerdida(st,m);return tqHost(st,sv.cfg,sv.nombre,sv.emoji,sv)},
         join:(st,m)=>{tqAmbiente();G.trucoRole="join";return tqPlayer(st,m.code,m.nombre,m.emoji)}},
  bingo:{host:(st,m)=>{G.bingoRole="host";return liveHost(st,null,null,m.code)},
         join:(st,m)=>{G.bingoRole="join";return livePlay(st,m.code,m.nombre,m.emoji)}},
  contrabando:{host:(st,m)=>{cbAmbiente();G.cbRole="host";const sv=store.get("cb.host",null);
           if(!sv||sv.code!==m.code)return mesaPerdida(st,m);return cbHost(st,sv.cfg,sv.nombre,sv.av,sv)},
         join:(st,m)=>{cbAmbiente();G.cbRole="join";return cbPlayer(st,m.code,m.nombre,m.emoji)}},
  conoces:{host:(st,m)=>{G.cmRole="host";const sv=store.get("cm.host",null);
           if(!sv||sv.code!==m.code)return mesaPerdida(st,m);return cmHost(st,sv.cfg,sv.nombre,sv.av,sv)},
         join:(st,m)=>{G.cmRole="join";return cmPlayer(st,m.code,m.nombre,m.emoji)}}};
function mesaPerdida(st,m){mesaBorrar();toast(`La mesa ${m.code} ya no se puede retomar`);goHome()}

async function mesaVolver(m){
  if(!m)return;const ir=MESA_IR[m.juego]&&MESA_IR[m.juego][m.rol];if(!ir)return mesaBorrar();
  G.id=m.juego;setColor(GAMES[m.juego].color);stopAll();const st=$("#stage");st.innerHTML=typeof loading==="function"?loading("Volviendo a la mesa "+m.code+"…"):"";show("play");keepAwake(true);
  const run=RUN;
  // ¿La mesa sigue abierta? (si no hay internet, entramos igual: cada juego muestra su aviso)
  try{const F=await fb();const h=await F.get(F.ref(F.db,`${MESA_DB[m.juego]}/${m.code}/host`));if(run!==RUN)return;
    if(!h.exists()||(m.rol==="host"&&h.val()!==F.uid)){mesaBorrar();toast(`La mesa ${m.code} ya se cerró`);return goHome()}}catch(e){}
  if(run!==RUN)return;store.set("vivo.mesa",{...m,t:Date.now(),fuera:false});ir(st,m)}

// Cartel en el inicio: "Tenés una mesa abierta"
function mesaBanner(){const m=mesaActual();let b=$("#mesaBan");
  if(!m){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="mesaBan";const tb=$("#home .topbar");tb.parentNode.insertBefore(b,tb.nextSibling)}
  b.innerHTML=`<div class="mb-txt"><b>Tenés una mesa abierta</b><span>${MESA_NOM[m.juego]} · mesa ${m.code}${m.rol==="host"?" · la armaste vos":""}</span></div>
    <button class="btn sm" id="mbIr">▶ Volver</button><button class="mb-x" id="mbX" aria-label="Dejar la mesa">✕</button>`;
  $("#mbIr").onclick=()=>{click();mesaVolver(mesaActual())};
  $("#mbX").onclick=()=>{if(confirm(`¿Dejar la mesa ${m.code}? Ya no vas a volver a entrar sola.`)){mesaBorrar();click()}}}

// Entrar al mismo juego → directo a la mesa
const _openGameMesa=openGame;openGame=function(id){const m=mesaActual();if(m&&m.juego===id)return mesaVolver(m);return _openGameMesa.apply(this,arguments)};
const _goHomeMesa=goHome;goHome=function(){_goHomeMesa.apply(this,arguments);mesaBanner()};

// Botones destacados del inicio (Bingo: Crear sala / Unirme · Contrabando: Armar / Sumarme): si ya estás en esa mesa con ese rol, volvés a ella
document.addEventListener("click",e=>{const r=e.target.closest("#feat .fgo,#featC .fgo");if(!r)return;const m=mesaActual(),juego=r.closest("#feat")?"bingo":"contrabando";
  if(!m||m.juego!==juego||m.rol!==r.dataset.r)return;e.stopPropagation();e.preventDefault();ac();click();mesaVolver(m)},true);

// ✕ dentro de una mesa: salir un rato o dejarla
$("#exit").onclick=()=>{click();const m=mesaEn();if(!m)return _openGameMesa(G.id);
  $("#sheetPanel").innerHTML=`<div class="grab"></div><div class="label">${MESA_NOM[m.juego]} · mesa ${m.code}</div>
    <p style="margin:0 0 4px;text-align:center;font-weight:700">¿Qué querés hacer?</p>
    <button class="btn" id="mxRato">⏸ Salir un rato (la mesa sigue)</button>
    <button class="btn ghost" id="mxDejar">🚪 Dejar la mesa</button>
    <p class="hint" style="text-align:center">${m.rol==="host"?"Si la dejás, los demás no van a poder seguir: vos sos el que la maneja.":"Si salís un rato, al volver a abrir el juego entrás directo a la mesa."}</p>`;
  $("#mxRato").onclick=()=>{closeSheet();store.set("vivo.mesa",{...m,t:Date.now(),fuera:true});goHome()};
  $("#mxDejar").onclick=()=>{closeSheet();mesaBorrar();_openGameMesa(m.juego)};
  $("#sheet").classList.add("show")};


// Al abrir la app: si estabas en una mesa (y no saliste a propósito), volvés directo
(function(){mesaBanner();const m=mesaActual();const q=new URLSearchParams(location.search);
  if(!m||m.fuera||!STANDALONE||["sala","truco","contra","conoce"].some(k=>q.get(k)))return;
  setTimeout(()=>{if($("#home").classList.contains("active"))mesaVolver(m)},500)})();

(function(){const st=document.createElement("style");st.textContent=`
#mesaBan{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:12px 12px 12px 16px;border-radius:18px;background:linear-gradient(135deg,rgba(34,197,94,.22),rgba(34,197,94,.08));border:1.5px solid rgba(34,197,94,.55);animation:mbLate 2.4s ease-in-out infinite}
#mesaBan .mb-txt{flex:1;min-width:0;display:flex;flex-direction:column}#mesaBan .mb-txt b{font-size:15px}#mesaBan .mb-txt span{font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mesaBan .btn{width:auto;padding:10px 14px;flex:none}#mesaBan .mb-x{background:none;border:0;color:var(--muted);font-size:18px;padding:4px 6px}
@keyframes mbLate{50%{box-shadow:0 0 0 4px rgba(34,197,94,.12)}}`;document.head.appendChild(st)})();
