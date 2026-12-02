/* La Juntada · Calificación: después de un rato de juego, Juance pide UNA vez 5 estrellas + nombre y apellido.
   Una vez enviada no vuelve a pedirla. Si dicen "más tarde", vuelve a preguntar más adelante (como mucho 3 veces).
   Se guarda en Firebase (la-juntada-jvs) en calificaciones/{id}: nadie la puede leer desde la app, solo Juan desde la consola.
   Si no hay internet al enviarla, queda guardada en el celu y se manda sola cuando vuelve la conexión. */
const CAL={minSeg:15*60,minPartidas:2,esperaSeg:30*60,maxPosponer:3};

// Cuenta el tiempo de juego (solo con la pantalla prendida y jugando) y las partidas empezadas
setInterval(()=>{if(document.visibilityState==="visible"&&playing)store.set("cal.seg",store.get("cal.seg",0)+15)},15000);
const _startGameCal=startGame;startGame=function(){store.set("cal.partidas",store.get("cal.partidas",0)+1);return _startGameCal.apply(this,arguments)};
const _goHomeCal=goHome;goHome=function(){_goHomeCal.apply(this,arguments);setTimeout(calQuizas,700)};

function calToca(){if(store.get("cal.hecha",false)||!STANDALONE&&!store.get("cal.test",false))return false;
  const seg=store.get("cal.seg",0),pos=store.get("cal.pos",null);
  if(seg<CAL.minSeg||store.get("cal.partidas",0)<CAL.minPartidas)return false;
  if(pos){if(pos.n>=CAL.maxPosponer)return false;if(seg<pos.seg+CAL.esperaSeg)return false}
  return true}
function calQuizas(){if(calToca()&&$("#home").classList.contains("active")&&!$("#sheet").classList.contains("show"))calPedir()}
function calPedir(){let estrellas=0;const nombre=store.get("bingo.nombre","");
  $("#sheetPanel").innerHTML=`<div class="grab"></div>
    <div class="cal-ju">${typeof TQ_JUANCE!=="undefined"?TQ_JUANCE:"🤠"}<p>¡Che! ¿Qué te parece La Juntada? Calificala, que me ayuda un montón 🙌</p></div>
    <div class="cal-est" id="calEst">${[1,2,3,4,5].map(i=>`<button data-e="${i}" aria-label="${i} estrella${i>1?"s":""}">★</button>`).join("")}</div>
    <div class="cal-leyenda" id="calLey">Tocá las estrellas</div>
    <div class="row2"><input class="input" id="calNom" maxlength="30" placeholder="Nombre" value="${esc(nombre.split(" ")[0]||"")}" autocomplete="given-name"><input class="input" id="calApe" maxlength="30" placeholder="Apellido" autocomplete="family-name"></div>
    <textarea class="input" id="calCom" maxlength="300" rows="2" placeholder="¿Algo para decirnos? (opcional)" style="resize:none"></textarea>
    <button class="btn" id="calOk" disabled>Enviar calificación</button>
    <button class="cal-luego" id="calLuego">Más tarde</button>`;
  const ley=["","Uh… ¿qué le falta? 😕","Más o menos 😐","¡Está buena! 🙂","¡Muy buena! 😄","¡Una masa! 🤩"];
  const pintar=()=>{$$("#calEst button").forEach(b=>b.classList.toggle("on",+b.dataset.e<=estrellas));$("#calLey").textContent=ley[estrellas]||"Tocá las estrellas";
    $("#calOk").disabled=!(estrellas&&$("#calNom").value.trim()&&$("#calApe").value.trim())};
  $$("#calEst button").forEach(b=>b.onclick=()=>{estrellas=+b.dataset.e;tone(600+estrellas*120,.08,"triangle",.12);vib(15);pintar()});
  ["#calNom","#calApe"].forEach(s=>$(s).oninput=pintar);
  $("#calLuego").onclick=()=>{const pos=store.get("cal.pos",{n:0});store.set("cal.pos",{n:(pos.n||0)+1,seg:store.get("cal.seg",0)});closeSheet()};
  $("#calOk").onclick=()=>{const d={estrellas,nombre:$("#calNom").value.trim().slice(0,30),apellido:$("#calApe").value.trim().slice(0,30),comentario:$("#calCom").value.trim().slice(0,300),
      t:Date.now(),minutos:Math.round(store.get("cal.seg",0)/60),partidas:store.get("cal.partidas",0),version:($("#appv")&&$("#appv").textContent)||""};
    store.set("cal.hecha",true);store.set("cal.pendiente",d);calEnviar();
    $("#sheetPanel").innerHTML=`<div class="grab"></div><div class="cal-ju">${typeof TQ_JUANCE!=="undefined"?TQ_JUANCE:"🤠"}<p>¡Gracias, ${esc(d.nombre)}! ${"★".repeat(estrellas)}<br>Con esto seguimos mejorando La Juntada.</p></div><button class="btn" id="calFin">¡A seguir jugando!</button>`;
    $("#calFin").onclick=()=>closeSheet();fanfare();confetti(120)};
  pintar();$("#sheet").classList.add("show")}
// Manda la calificación a Firebase; si no hay internet, queda guardada y se reintenta
async function calEnviar(){const d=store.get("cal.pendiente",null);if(!d||navigator.onLine===false)return;
  try{const F=await fb();await F.push(F.ref(F.db,"calificaciones"),{...d,uid:F.uid});store.set("cal.pendiente",null)}catch(e){}}
addEventListener("online",()=>setTimeout(calEnviar,2000));setTimeout(calEnviar,6000);

(function(){const st=document.createElement("style");st.textContent=`
.cal-ju{display:flex;align-items:center;gap:10px;text-align:left}.cal-ju .juance{width:64px;height:64px;flex:none}.cal-ju p{margin:0;font-weight:700;font-size:15px;line-height:1.35}
.cal-est{display:flex;justify-content:center;gap:6px;margin-top:6px}
.cal-est button{font-size:44px;line-height:1;background:none;border:0;color:rgba(255,255,255,.18);padding:0 2px;transition:transform .15s,color .15s}
.cal-est button.on{color:#ffc81f;text-shadow:0 0 18px rgba(255,200,31,.6);transform:scale(1.08)}
.cal-est button:active{transform:scale(.9)}
.cal-leyenda{text-align:center;font-weight:800;color:var(--muted);min-height:20px}
.cal-luego{background:none;border:0;color:var(--muted);font-weight:700;text-decoration:underline;font-size:14px}`;document.head.appendChild(st)})();
