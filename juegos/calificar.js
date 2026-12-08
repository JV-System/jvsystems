/* La Juntada · Opiniones: a los 5 minutos de uso Juance pide nombre + apellido + correo + estrellas + comentario, y lo vuelve a pedir cada tanto.
   Sale en el inicio, entre juegos, o en el medio del Truco contra Juance / Escuela / Anotador (que no tienen apuro).
   No interrumpe juegos en vivo ni con reloj. Si cierran sin mandar, vuelve a preguntar a los 10 min (máx. 4 veces por ronda).
   Se guarda en Firebase (la-juntada-jvs) en calificaciones/{id}. Solo la puede leer un celu "admin":
   tocar 5 veces el número de versión al pie del inicio → pide la clave (está en firebase/CLAVE_OPINIONES.txt, fuera de git).
   Si no hay internet al enviarla, queda guardada en el celu y se manda sola cuando vuelve la conexión. */
const CAL={primeraSeg:5*60,cadaSeg:90*60,luegoSeg:10*60,maxLuego:4};
const CAL_SIN_APURO=["local","escuela","anotador"];

// Cuenta el tiempo de uso (solo con la pantalla prendida) y las partidas empezadas
setInterval(()=>{if(document.visibilityState!=="visible")return;store.set("cal.seg",store.get("cal.seg",0)+15);calQuizas()},15000);
const _startGameCal=startGame;startGame=function(){store.set("cal.partidas",store.get("cal.partidas",0)+1);return _startGameCal.apply(this,arguments)};
const _goHomeCal=goHome;goHome=function(){_goHomeCal.apply(this,arguments);setTimeout(calQuizas,700)};

function calToca(){if(!STANDALONE&&!store.get("cal.test",false))return false;
  const seg=store.get("cal.seg",0),ult=store.get("op.ultima",null),luego=store.get("op.luego",null);
  if(seg<(ult==null?CAL.primeraSeg:ult+CAL.cadaSeg))return false;
  if(luego){if(luego.n>=CAL.maxLuego){store.set("op.ultima",seg);store.set("op.luego",null);return false}
    if(seg<luego.seg+CAL.luegoSeg)return false}
  return true}
// ¿Es buen momento? En el inicio / pantallas sin juego, o en un Truco sin apuro. Nunca en vivo ni con reloj.
function calMomento(){if($("#sheet").classList.contains("show"))return false;
  if($("#home").classList.contains("active")||!playing)return true;
  return G.id==="truco"&&CAL_SIN_APURO.includes(G.trucoRole||"local")}
function calQuizas(){if(calToca()&&calMomento())calPedir()}

const calMailOk=s=>/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(s);
const calJuego=()=>{const g=$("#home").classList.contains("active")?null:GAMES[G.id];return g?g.n:"Inicio"};
function calPedir(){let estrellas=0;const juego=calJuego();
  const luego=store.get("op.luego",{n:0})||{n:0};store.set("op.luego",{n:(luego.n||0)+1,seg:store.get("cal.seg",0)}); // si la cierran sin mandar, cuenta como "más tarde"
  const ju=typeof TQ_JUANCE!=="undefined"?TQ_JUANCE:"🤠",otra=store.get("op.ultima",null)!=null;
  $("#sheetPanel").innerHTML=`<div class="grab"></div>
    <div class="cal-ju">${ju}<p>${otra?"¡Che, de nuevo yo! ¿Cómo la venís pasando?":"¡Che! ¿Qué te parece La Juntada?"} Contame, que me ayuda un montón 🙌</p></div>
    ${juego!=="Inicio"?`<div class="cal-donde">Estás jugando: <b>${esc(juego)}</b></div>`:""}
    <div class="cal-est" id="calEst">${[1,2,3,4,5].map(i=>`<button data-e="${i}" aria-label="${i} estrella${i>1?"s":""}">★</button>`).join("")}</div>
    <div class="cal-leyenda" id="calLey">Tocá las estrellas</div>
    <div class="row2"><input class="input" id="calNom" maxlength="30" placeholder="Nombre" value="${esc(store.get("op.nombre","")||String(store.get("bingo.nombre","")).split(" ")[0]||"")}" autocomplete="given-name"><input class="input" id="calApe" maxlength="30" placeholder="Apellido" value="${esc(store.get("op.apellido",""))}" autocomplete="family-name"></div>
    <input class="input" id="calMail" type="email" inputmode="email" maxlength="80" placeholder="Tu correo" value="${esc(store.get("op.correo",""))}" autocomplete="email">
    <textarea class="input" id="calCom" maxlength="500" rows="3" placeholder="Tu comentario: ¿qué te gustó, qué cambiarías, qué falla?" style="resize:none;font-family:inherit"></textarea>
    <div class="cal-falta" id="calFalta"></div>
    <button class="btn" id="calOk" disabled>Enviar opinión</button>
    <button class="cal-luego" id="calLuego">Más tarde</button>`;
  const ley=["","Uh… ¿qué le falta? 😕","Más o menos 😐","¡Está buena! 🙂","¡Muy buena! 😄","¡Una masa! 🤩"];
  const pintar=()=>{$$("#calEst button").forEach(b=>b.classList.toggle("on",+b.dataset.e<=estrellas));$("#calLey").textContent=ley[estrellas]||"Tocá las estrellas";
    const m=$("#calMail").value.trim(),c=$("#calCom").value.trim();
    const no=$("#calNom").value.trim(),ap=$("#calApe").value.trim();
    const falta=!estrellas?"Falta la puntuación":!no?"Falta tu nombre":!ap?"Falta tu apellido":!calMailOk(m)?"Falta un correo válido":c.length<3?"Falta el comentario":"";
    $("#calFalta").textContent=falta;$("#calOk").disabled=!!falta};
  $$("#calEst button").forEach(b=>b.onclick=()=>{estrellas=+b.dataset.e;tone(600+estrellas*120,.08,"triangle",.12);vib(15);pintar()});
  ["#calNom","#calApe","#calMail","#calCom"].forEach(s=>$(s).oninput=pintar);
  $("#calLuego").onclick=()=>closeSheet();
  $("#calOk").onclick=()=>{const correo=$("#calMail").value.trim().toLowerCase().slice(0,80);
    const d={estrellas,correo,comentario:$("#calCom").value.trim().slice(0,500),juego:juego.slice(0,30),nombre:$("#calNom").value.trim().slice(0,30),apellido:$("#calApe").value.trim().slice(0,30),
      t:Date.now(),minutos:Math.round(store.get("cal.seg",0)/60),partidas:store.get("cal.partidas",0),version:($("#appv")&&$("#appv").textContent)||""};
    store.set("op.correo",correo);store.set("op.nombre",d.nombre);store.set("op.apellido",d.apellido);store.set("op.ultima",store.get("cal.seg",0));store.set("op.luego",null);
    const pend=store.get("op.pendientes",[]);pend.push(d);store.set("op.pendientes",pend.slice(-10));calEnviar();
    $("#sheetPanel").innerHTML=`<div class="grab"></div><div class="cal-ju">${ju}<p>¡Gracias, ${esc(d.nombre)}! ${"★".repeat(estrellas)}<br>Con esto seguimos mejorando La Juntada.</p></div><button class="btn" id="calFin">¡A seguir jugando!</button>`;
    $("#calFin").onclick=()=>closeSheet();fanfare();confetti(120)};
  pintar();$("#sheet").classList.add("show")}

// Manda las opiniones a Firebase; si no hay internet, quedan guardadas y se reintenta
async function calEnviar(){const viejo=store.get("cal.pendiente",null);let pend=store.get("op.pendientes",[]);
  if(viejo){pend=[viejo,...pend];store.set("cal.pendiente",null);store.set("op.pendientes",pend)}
  if(!pend.length||navigator.onLine===false)return;
  try{const F=await fb();while(pend.length){await F.push(F.ref(F.db,"calificaciones"),{...pend[0],uid:F.uid});pend.shift();store.set("op.pendientes",pend)}}catch(e){}}
addEventListener("online",()=>setTimeout(calEnviar,2000));setTimeout(calEnviar,6000);

/* ---------- Ver las opiniones (solo Juan): 5 toques en el número de versión ---------- */
let calToques=[];
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("#appv"))return;const now=Date.now();
  calToques=calToques.filter(t=>now-t<2500);calToques.push(now);if(calToques.length>=5){calToques=[];calAdmin()}});
async function calAdmin(){
  $("#sheetPanel").innerHTML=`<div class="grab"></div><div class="label">⭐ Opiniones</div><p class="hint" id="opEst">Conectando…</p>`;$("#sheet").classList.add("show");
  let F;try{F=await fb()}catch(e){$("#opEst").textContent="Hace falta internet para ver las opiniones.";return}
  try{const snap=await F.get(F.query(F.ref(F.db,"calificaciones"),F.orderByChild("t"),F.limitToLast(500)));calLista(snap.val()||{})}
  catch(e){calClave(F)}}
function calClave(F){
  $("#sheetPanel").innerHTML=`<div class="grab"></div><div class="label">🔒 Opiniones</div><p class="hint">Poné la clave para ver las opiniones en este celu (se pide una sola vez).</p>
    <input class="input" id="opClave" type="password" autocomplete="off" placeholder="Clave"><div class="cal-falta" id="opErr"></div>
    <button class="btn" id="opOk">Entrar</button><button class="cal-luego" id="opNo">Cancelar</button>`;
  $("#opNo").onclick=()=>closeSheet();
  $("#opOk").onclick=async()=>{const k=$("#opClave").value.trim();if(!k)return;$("#opErr").textContent="Probando…";
    try{await F.set(F.ref(F.db,"admins/"+F.uid),k);calAdmin()}catch(e){$("#opErr").textContent="Clave incorrecta"}}}
function calLista(obj){const L=Object.values(obj).filter(x=>x&&x.t).sort((a,b)=>b.t-a.t);
  const prom=L.length?L.reduce((s,x)=>s+(+x.estrellas||0),0)/L.length:0;
  const mails=[...new Set(L.map(x=>x.correo).filter(Boolean))],gente=new Set(L.map(x=>x.correo||[x.nombre,x.apellido].join(" ").toLowerCase())).size,pl=(n,s,p)=>n+" "+(n===1?s:p);
  const fecha=t=>new Date(t).toLocaleString("es-AR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
  $("#sheetPanel").innerHTML=`<div class="grab"></div><div class="label">⭐ Opiniones</div>
    <div class="op-res"><b>${pl(L.length,"</b>opinión","</b>opiniones")} · <b>${pl(gente,"</b>persona","</b>personas")} · promedio <b>${prom.toFixed(1)}</b> <span class="op-st">★</span></div>
    <div class="op-lista">${L.map(x=>`<div class="op-it"><div class="op-cab"><span class="op-st">${"★".repeat(+x.estrellas||0)}<i>${"★".repeat(5-(+x.estrellas||0))}</i></span><span>${fecha(x.t)}</span></div>
      <div class="op-nom">${esc([x.nombre,x.apellido].filter(Boolean).join(" ")||"(sin nombre)")}</div>${x.correo?`<div class="op-mail">${esc(x.correo)}</div>`:""}
      ${x.comentario?`<div class="op-com">${esc(x.comentario)}</div>`:""}
      <div class="op-meta">${esc(x.juego||"")}${x.minutos!=null?` · ${x.minutos} min de uso`:""}${x.partidas!=null?` · ${x.partidas} partidas`:""}${x.version?` · ${esc(x.version)}`:""}</div></div>`).join("")||`<p class="hint">Todavía no hay opiniones.</p>`}</div>
    ${mails.length?`<button class="btn" id="opMails">📋 ${mails.length===1?"Copiar el correo":`Copiar los ${mails.length} correos`}</button>`:""}<button class="cal-luego" id="opCerrar">Cerrar</button>`;
  $("#opCerrar").onclick=()=>closeSheet();
  if($("#opMails"))$("#opMails").onclick=async()=>{try{await navigator.clipboard.writeText(mails.join(", "));$("#opMails").textContent="✅ Copiados"}catch(e){prompt("Correos:",mails.join(", "))}}}

(function(){const st=document.createElement("style");st.textContent=`
.cal-ju{display:flex;align-items:center;gap:10px;text-align:left}.cal-ju .juance{width:64px;height:64px;flex:none}.cal-ju p{margin:0;font-weight:700;font-size:15px;line-height:1.35}
.cal-donde{text-align:center;font-size:13px;color:var(--muted)}
.cal-est{display:flex;justify-content:center;gap:6px;margin-top:6px}
.cal-est button{font-size:44px;line-height:1;background:none;border:0;color:rgba(255,255,255,.18);padding:0 2px;transition:transform .15s,color .15s}
.cal-est button.on{color:#ffc81f;text-shadow:0 0 18px rgba(255,200,31,.6);transform:scale(1.08)}
.cal-est button:active{transform:scale(.9)}
.cal-leyenda{text-align:center;font-weight:800;color:var(--muted);min-height:20px}
.cal-falta{text-align:center;font-size:13px;font-weight:700;color:#ffb35c;min-height:18px}
.cal-luego{background:none;border:0;color:var(--muted);font-weight:700;text-decoration:underline;font-size:14px}
#appv{cursor:default;user-select:none;-webkit-user-select:none}
.op-res{text-align:center;font-size:14px}.op-st{color:#ffc81f;letter-spacing:1px}.op-st i{font-style:normal;color:rgba(255,255,255,.18)}
.op-lista{max-height:58vh;overflow:auto;display:flex;flex-direction:column;gap:8px;text-align:left;-webkit-overflow-scrolling:touch}
.op-it{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:9px 11px}
.op-cab{display:flex;justify-content:space-between;font-size:12px;color:var(--muted)}
.op-nom{font-weight:800;font-size:15px}.op-mail{font-size:13px;color:#9cc3ff;word-break:break-all}.op-com{font-size:14px;line-height:1.35;margin-top:3px;white-space:pre-wrap}
.op-meta{font-size:11px;color:var(--muted);margin-top:4px}`;document.head.appendChild(st)})();
