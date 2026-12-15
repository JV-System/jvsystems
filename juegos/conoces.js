/* La Juntada · ¿CUÁNTO ME CONOCÉS? — en vivo, cada uno con su celu.
   Por turno, uno es el protagonista: le sale una pregunta sobre él ("¿Qué edad tengo?", "¿Cuál es mi comida favorita?"…),
   elige en secreto la verdad y los demás adivinan entre 4 opciones. +1 por acierto; el protagonista suma +1 si la mitad lo adivinó.
   Firebase: conoce/{código}: host, creada, cfg, prota, pub/j (público), jugadores, verdad (solo la lee la mesa del que arma),
   votos/{uid} (solo los lee el que arma hasta que se revelan). Juance conduce. */

// <FRASES> (Juance conduce; las graba voz/generar_voces.py)
const CM_FRASES={
  salio_conoces:"¡Salió Cuánto me conocés! A ver quién conoce de verdad a la familia.",
  cm_sala:"¡Mesa abierta! Que se sumen todos, que hoy se sabe quién conoce a quién.",
  cm_arranca:"¡Arrancamos! Uno cuenta la verdad, y los demás... ¡a adivinar!",
  cm_prota:["¡Te toca a vos! Contá la verdad, que nadie la ve.","¡Protagonista en la mesa! Elegí la verdad, sin mentir, eh."],
  cm_votar:["¡A votar! ¿Qué creen ustedes?","¡Dale que se acaba el tiempo! ¿Qué opción es?"],
  cm_bien:["¡Pah! ¡Te conocen un montón!","¡La familia te tiene re junado!","¡Muy bien! Acá se conocen todos."],
  cm_mal:["¡Nadie te conoce, che! ¿Quién sos?","¡Uyyy, le erraron todos!","¡Qué misterio! Nadie la sacó."],
  cm_gana:"¡Tenemos ganador! El que más conoce a la familia."};
// </FRASES>
function cmJ(key,conVoz=true){const v=CM_FRASES[key];if(v==null)return;let k=key,txt=v;if(Array.isArray(v)){const i=Math.random()*v.length|0;k=key+"__"+(i+1);txt=v[i]}
  if(conVoz)say(k);if(typeof tqDice==="function")tqDice(txt,{av:"juance"},2800)}

/* ---------- Preguntas: n = número (el protagonista lo escribe y se arman 4 opciones cerca) ---------- */
const CM_CATS={
  edad:{n:"🎂 Edad y números",q:[{t:"¿Cuántos años tengo?",n:[1,99],d:[2,8]},{t:"¿Cuántos hermanos tengo?",n:[0,15],d:[1,3]},{t:"¿A qué edad tuve mi primer celular?",n:[3,80],d:[2,6]},{t:"¿Cuántas veces me mudé en la vida?",n:[0,40],d:[1,4]},{t:"¿A qué edad aprendí a andar en bici?",n:[2,60],d:[1,4]},{t:"¿Cuántas horas duermo por noche?",n:[2,14],d:[1,3]}]},
  comida:{n:"🍽️ Comidas",q:[{t:"¿Cuál es mi comida favorita?",o:["Asado","Pizza","Milanesa con puré","Pastas"]},{t:"¿Qué no como ni loco?",o:["Hígado","Mondongo","Brócoli","Aceitunas"]},{t:"¿Cómo tomo el mate?",o:["Amargo","Dulce","Con yuyos","No tomo mate"]},{t:"¿Qué postre elijo siempre?",o:["Flan con dulce de leche","Helado","Torta de chocolate","Fruta"]},{t:"¿Qué pido en la parrilla?",o:["Vacío","Chorizo","Morcilla","Ensalada nomás"]},{t:"¿Qué como a la noche si estoy solo?",o:["Un sánguche","Delivery","Lo que sobró","Nada, me voy a dormir"]}]},
  gustos:{n:"🎁 Gustos",q:[{t:"¿Perro o gato?",o:["Perro","Gato","Los dos","Ninguno"]},{t:"¿Cuál es mi estación favorita?",o:["Verano","Otoño","Invierno","Primavera"]},{t:"¿Qué regalo me hace más feliz?",o:["Ropa","Algo para la casa","Una salida o un viaje","Algo rico para comer"]},{t:"¿Cuál es mi color favorito?",o:["Azul","Rojo","Verde","Negro"]},{t:"¿A dónde me iría mañana?",o:["A la playa","A la montaña","A una ciudad grande","Me quedo en casa"]},{t:"¿Qué deporte prefiero?",o:["Fútbol","Vóley o básquet","Tenis o pádel","El sillón"]}]},
  costumbres:{n:"🏠 Costumbres",q:[{t:"¿A qué hora me levanto un domingo?",o:["Antes de las 8","De 8 a 10","De 10 a 12","Después del mediodía"]},{t:"¿Qué hago primero al despertarme?",o:["Miro el celu","Pongo el mate o el café","Me baño","Sigo durmiendo"]},{t:"¿Cuánto tardo en prepararme para salir?",o:["5 minutos","15 minutos","Media hora","Una eternidad"]},{t:"¿Cómo llego a los cumpleaños?",o:["Antes que nadie","Justo a horario","Un rato tarde","Cuando ya se van"]},{t:"¿Qué hago en la sobremesa?",o:["Hablo sin parar","Lavo los platos","Me quedo dormido","Miro el celu"]}]},
  infancia:{n:"🧒 Infancia",q:[{t:"¿Qué quería ser de chico?",o:["Futbolista o deportista","Doctor o maestra","Astronauta o bombero","Artista o famoso"]},{t:"¿Cómo era en la escuela?",o:["Aplicado","Charlatán","Dormido","El payaso de la clase"]},{t:"¿Qué juego jugaba más?",o:["La pelota","Las escondidas","Juegos de mesa","Videojuegos"]},{t:"¿Cuál era mi golosina?",o:["Chupetines","Alfajores","Chicles","Caramelos de leche"]}]},
  persona:{n:"🤔 Personalidad",q:[{t:"¿Qué hago en una discusión?",o:["Grito","Me callo","Hago chistes","Me voy"]},{t:"En una fiesta yo soy…",o:["El que baila","El de la parrilla","El que charla con todos","El que se va temprano"]},{t:"¿Cuál es mi superpoder?",o:["Dormir en cualquier lado","Comer de todo","Hablar sin parar","Encontrar ofertas"]},{t:"Si me pierdo, ¿qué hago?",o:["Pregunto","Uso el GPS","Sigo de largo","Llamo a alguien"]},{t:"¿Cómo reacciono a una sorpresa?",o:["Lloro","Grito","Me río","Me hago el que no pasa nada"]}]},
  suenos:{n:"✨ Miedos y sueños",q:[{t:"¿Qué me da más miedo?",o:["Las arañas","Las alturas","La oscuridad","Hablar en público"]},{t:"¿Qué haría si gano la lotería?",o:["Viajar por el mundo","Una casa nueva","Ayudar a la familia","Seguir igual"]},{t:"¿Qué superpoder elegiría?",o:["Volar","Ser invisible","Leer la mente","Teletransportarme"]},{t:"¿Dónde me gustaría vivir?",o:["En el campo","En la playa","En una gran ciudad","Donde vivo ahora"]}]},
  tele:{n:"📺 Tele y música",q:[{t:"¿Qué música pongo en el auto?",o:["Cumbia","Rock nacional","Folklore","Reggaetón"]},{t:"¿Qué miro en la tele?",o:["Fútbol","Series o novelas","Noticias","Documentales"]},{t:"¿Qué película elijo?",o:["Comedia","Terror","Acción","Romántica"]},{t:"¿Qué canto en la ducha?",o:["Un clásico de cancha","Una cumbia","Un tango","No canto"]}]}};
const CM_COL=["#ef4444","#3b82f6","#eab308","#22c55e"],CM_LET=["A","B","C","D"];
function cmOpcionesNum(v,q){const [mn,mx]=q.n,[d1,d2]=q.d,set=new Set([v]);let tries=0;
  while(set.size<4&&tries++<200){const d=(d1+Math.random()*(d2-d1+1)|0)*(Math.random()<.5?-1:1),x=v+d*(1+(set.size>2?1:0));if(x>=mn&&x<=mx)set.add(x)}
  for(let x=v+1;set.size<4;x++)set.add(x);return shuffle([...set])}

(function(){const st=document.createElement("style");st.textContent=`
.cm-preg{background:#fff;color:var(--ink);border-radius:24px;padding:18px 14px;text-align:center;box-shadow:0 20px 40px -20px #000;animation:pop .35s}
.cm-preg small{display:block;font:800 11px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:#7a8aa3}
.cm-preg b{display:block;font:800 clamp(22px,6.6vw,30px)/1.15 var(--disp);margin-top:6px}
.cm-prota{display:flex;align-items:center;gap:10px;justify-content:center;font-weight:800}
.cm-prota .juance,.cm-prota .emo1{width:42px;height:42px;font-size:30px}
.cm-ops{display:grid;gap:9px}
.cm-op{display:flex;align-items:center;gap:12px;text-align:left;border:0;border-radius:18px;padding:14px;background:var(--oc);color:#fff;font:800 17px var(--disp);box-shadow:0 10px 20px -12px #000;position:relative;transition:transform .12s,opacity .2s}
.cm-op i{font-style:normal;width:32px;height:32px;flex:none;border-radius:10px;background:rgba(0,0,0,.22);display:grid;place-items:center}
.cm-op:active{transform:scale(.97)}.cm-op.elegida{box-shadow:0 0 0 4px #fff,0 10px 20px -12px #000}.cm-op.apagada{opacity:.35}
.cm-op.ok{box-shadow:0 0 0 4px #22c55e,0 0 30px rgba(34,197,94,.6)}.cm-op.ok::after{content:"✔";position:absolute;right:12px;font-size:24px}
.cm-op .quienes{display:flex;gap:2px;margin-left:auto;margin-right:26px;flex-wrap:wrap;justify-content:flex-end}.cm-op .quienes .juance,.cm-op .quienes .emo1{width:24px;height:24px;font-size:17px}
.cm-num{display:flex;align-items:center;justify-content:center;gap:12px}.cm-num button{width:58px;height:58px;border-radius:18px;border:1px solid var(--line);background:var(--glass);color:var(--text);font:800 28px var(--disp)}
.cm-num b{font:800 60px var(--disp);min-width:110px;text-align:center;font-variant-numeric:tabular-nums}
.cm-reloj{font:800 18px var(--disp);font-variant-numeric:tabular-nums}
.cm-tabla{display:flex;flex-direction:column;gap:6px}
.cm-fila{display:flex;align-items:center;gap:10px;background:var(--glass);border:1px solid var(--line);border-radius:12px;padding:6px 10px}
.cm-fila .juance,.cm-fila .emo1{width:30px;height:30px;font-size:22px}.cm-fila b{flex:1}.cm-fila em{font:800 20px var(--disp);font-style:normal;color:var(--accent2)}.cm-fila.yo{border-color:var(--c)}
.cm-cats{display:flex;flex-wrap:wrap;gap:6px}`;document.head.appendChild(st)})();

/* ======================= Pantalla (igual para el que arma y los que se suman) ======================= */
function cmView(st,c){const p=c.pub,me=c.uid,jug=p.jug||{},av=u=>tqAvHTML((jug[u]||{}).emoji),nom=u=>u===me?"Vos":esc((jug[u]||{}).nombre||"?");
  const orden=Object.keys(jug).sort((a,b)=>(p.pts[b]||0)-(p.pts[a]||0));
  const tabla=`<div class="cm-tabla">${orden.map((u,i)=>`<div class="cm-fila ${u===me?"yo":""}">${i===0&&(p.pts[u]||0)>0?"👑":""}${av(u)}<b>${nom(u)}</b><em>${p.pts[u]||0}</em></div>`).join("")}</div>`;
  const top=`<div class="top">${c.code?`<div class="pill live">Mesa ${c.code}</div>`:""}<div class="pill">Ronda ${p.ronda}/${p.rondas}</div>${p.fase==="vota"?`<div class="pill cm-reloj" id="cmT">⏱ ${Math.max(0,Math.ceil((p.endsAt-Date.now())/1000))}</div>`:""}</div>`;
  const preg=`<div class="cm-prota">${av(p.prota)}<span>${p.prota===me?"Pregunta sobre <b>vos</b>":`Pregunta sobre <b>${nom(p.prota)}</b>`}</span></div>
    <div class="cm-preg"><small>${esc(p.q.cat)}</small><b>${esc(p.q.t)}</b></div>`;
  let cuerpo="";
  if(p.fase==="elige"){
    if(p.prota===me){cuerpo=`<p class="hint">🤫 Elegí la <b>verdad</b>. Nadie la ve hasta el final.</p>`+(p.q.num?`<div class="cm-num"><button id="cmMenos">−</button><b id="cmN">${c.num}</b><button id="cmMas">+</button></div><button class="btn" id="cmOkN">✔ Esa es la verdad</button>`
        :`<div class="cm-ops">${p.q.op.map((o,i)=>`<button class="cm-op" style="--oc:${CM_COL[i]}" data-i="${i}"><i>${CM_LET[i]}</i>${esc(o)}</button>`).join("")}</div>`)}
    else cuerpo=`<p class="hint">⏳ Esperando que ${nom(p.prota)} elija la verdad…</p>`}
  else if(p.fase==="vota"){const yaVoto=c.voto!=null;
    if(p.prota===me)cuerpo=`<p class="hint">🤞 Están adivinando… <b>${p.votaron.length}</b> de ${Object.keys(jug).length-1} respondieron</p>`;
    else cuerpo=`<p class="hint">${yaVoto?"✔ ¡Listo! Esperando a los demás…":"¿Cuál es la verdad? Tocá una"}</p><div class="cm-ops">${p.ops.map((o,i)=>`<button class="cm-op ${yaVoto?(c.voto===i?"elegida":"apagada"):""}" style="--oc:${CM_COL[i]}" data-v="${i}" ${yaVoto?"disabled":""}><i>${CM_LET[i]}</i>${esc(String(o))}</button>`).join("")}</div>
      <p class="hint">${p.votaron.length} de ${Object.keys(jug).length-1} respondieron</p>`}
  else if(p.fase==="revela"){const R=p.reveal,acerto=Object.values(R.votos).filter(i=>i===R.ok).length,total=Object.keys(jug).length-1;
    cuerpo=`<div class="cm-ops">${p.ops.map((o,i)=>`<div class="cm-op ${i===R.ok?"ok":"apagada"}" style="--oc:${CM_COL[i]}"><i>${CM_LET[i]}</i>${esc(String(o))}<span class="quienes">${Object.entries(R.votos).filter(([,v])=>v===i).map(([u])=>av(u)).join("")}</span></div>`).join("")}</div>
      <p class="hint"><b>${acerto} de ${total}</b> ${acerto===1?"lo adivinó":"lo adivinaron"}${acerto*2>=total&&total?` · ¡${p.prota===me?"Vos también sumás":nom(p.prota)+" también suma"} +1! 😄`:""}</p>${tabla}
      ${c.host?`<button class="btn" id="cmSig">${p.ronda>=p.rondas?"🏁 Ver quién ganó":"▶ Siguiente pregunta"}</button>`:`<p class="hint">Esperando la siguiente…</p>`}`}
  else if(p.fase==="fin"){const max=p.pts[orden[0]]||0,gan=orden.filter(u=>(p.pts[u]||0)===max),y=a=>a.length>1?a.slice(0,-1).join(", ")+" y "+a[a.length-1]:a[0];
    cuerpo=`<div class="jhead"><div style="font-size:64px">🏆</div><h2>${gan.length>1?`¡Empate entre ${y(gan.map(nom))}!`:(gan[0]===me?"¡Ganaste vos!":`¡Ganó ${nom(gan[0])}!`)}</h2><p>${gan.length>1?"Los que más conocen":"El que más conoce"} a la familia, con ${max} punto${max===1?"":"s"}</p></div>${tabla}
      ${c.host?`<button class="btn" id="cmOtra">🔁 Jugar otra vez</button>`:""}`}
  st.innerHTML=top+(p.fase==="fin"?"":preg)+cuerpo+(p.fase==="elige"&&c.host?`<button class="btn ghost sm" id="cmSaltar">⏭ Cambiar la pregunta</button>`:"");
  $$(".cm-op[data-i]").forEach(b=>b.onclick=()=>{click();c.verdad(+b.dataset.i)});
  if($("#cmMenos")){const upd=d=>{c.num=Math.max(p.q.n[0],Math.min(p.q.n[1],c.num+d));$("#cmN").textContent=c.num;click()};$("#cmMenos").onclick=()=>upd(-1);$("#cmMas").onclick=()=>upd(1);$("#cmOkN").onclick=()=>{click();c.verdad(c.num)}}
  $$(".cm-op[data-v]").forEach(b=>b.onclick=()=>{if(c.voto!=null)return;tone(700+(+b.dataset.v)*120,.08,"triangle",.12);vib(15);c.votar(+b.dataset.v)});
  if($("#cmSig"))$("#cmSig").onclick=()=>{click();c.hostCtl.siguiente()};if($("#cmOtra"))$("#cmOtra").onclick=()=>{click();c.hostCtl.otra()};if($("#cmSaltar"))$("#cmSaltar").onclick=()=>{click();c.hostCtl.saltar()};
}
function cmEventos(p,seen,c){const evs=(p.evs||[]).filter(e=>e.id>seen);let last=seen;
  evs.forEach(e=>{last=Math.max(last,e.id);
    if(e.t==="arranca")cmJ("cm_arranca",c.host);
    else if(e.t==="ronda"){if(p.prota===c.uid){cmJ("cm_prota",true);vib([60,40,60])}else tone(660,.15,"triangle",.12)}
    else if(e.t==="vota"){if(p.prota!==c.uid){cmJ("cm_votar",c.host);vib(30)}}
    else if(e.t==="revela"){if(e.bien){ding();confetti(70);cmJ("cm_bien",c.host)}else{nope();cmJ("cm_mal",c.host)}
      if(c.voto!=null&&p.prota!==c.uid){if(c.voto===e.ok)toast("✔ ¡Acertaste! +1");else toast("✖ Le erraste")}}
    else if(e.t==="fin"){fanfare();confetti(200);cmJ("cm_gana",c.host)}});
  return last}

/* ======================= Arranque ======================= */
function cmStart(st){return G.cmRole==="join"?cmJoin(st):cmHostSetup(st)}
const cmLoading=t=>`<div class="spacer"></div><div class="jhead"><div style="font-size:60px" class="spinme">🎂</div><h2>${t}</h2></div><div class="spacer"></div>`;
function cmError(st,e){const msg=String(e&&(e.code||e.message)||e);st.innerHTML=`<div class="spacer"></div><div class="jhead"><div style="font-size:60px">📡</div><h2>Ups</h2><p>${/offline|network|Failed|import/i.test(msg)?"Para jugar en vivo hace falta internet.":"No pude conectar con la mesa."}</p></div><div class="spacer"></div><button class="btn ghost" id="eBack">← Volver</button>`;$("#eBack").onclick=()=>openGame("conoces")}
function cmHostSetup(st){const cfg=Object.assign({vueltas:1,cats:Object.keys(CM_CATS)},store.get("cm.cfg",{}));let av=tqMiAv();
  const draw=()=>{const nom=$("#jn")?$("#jn").value:null;
    st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🎂 ¿Cuánto me conocés?</div><h2>Armá la mesa</h2><p>Cada uno juega desde su celu</p></div>
      <div class="box"><div class="h3" style="margin:0 0 8px">¿De qué preguntamos?</div><div class="cm-cats" id="cmC">${Object.entries(CM_CATS).map(([k,x])=>`<button class="chip ${cfg.cats.includes(k)?"on":""}" data-k="${k}">${x.n}</button>`).join("")}</div>
        <div class="h3" style="margin:14px 0 8px">¿Cuántas veces es protagonista cada uno?</div><div class="seg" id="cmV">${[1,2,3].map(v=>`<button data-v="${v}" class="${cfg.vueltas===v?"on":""}">${v}</button>`).join("")}</div></div>
      ${tqPaisanoHTML(av)}<div class="spacer"></div><div class="cta"><button class="btn" id="cmGo">Abrir la mesa →</button></div>`;
    if(nom!==null)$("#jn").value=nom;
    $$("#cmC .chip").forEach(b=>b.onclick=()=>{const k=b.dataset.k;cfg.cats=cfg.cats.includes(k)?cfg.cats.filter(x=>x!==k):[...cfg.cats,k];if(!cfg.cats.length)cfg.cats=[k];click();draw()});
    $$("#cmV button").forEach(b=>b.onclick=()=>{cfg.vueltas=+b.dataset.v;click();draw()});tqPaisanoBind(v=>{av=v});
    $("#cmGo").onclick=()=>{const n=$("#jn").value.trim();if(!n){toast("Poné tu nombre 🙂");return}store.set("bingo.nombre",n);store.set("truco.av",av);store.set("cm.cfg",cfg);click();cmHost(st,cfg,n,av)}};
  draw()}
function cmJoin(st){const pre=G.cmPreset||"";G.cmPreset="";let av=tqMiAv();
  st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🎂 ¿Cuánto me conocés?</div><h2>Sumarme</h2><p>Pedile el código al que armó la mesa</p></div>
    <input class="input code" id="jc" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(pre)}" autocomplete="off">
    ${"BarcodeDetector"in window?`<button class="btn ghost sm" id="jscan">📷 Escanear el QR</button>`:""}${tqPaisanoHTML(av)}
    <div class="spacer"></div><div class="cta"><button class="btn" id="jgo">Entrar</button></div>`;
  tqPaisanoBind(v=>{av=v});if($("#jscan"))$("#jscan").onclick=()=>scanQR(c=>{$("#jc").value=c;toast("📷 Mesa "+c)});
  $("#jgo").onclick=()=>{const c=$("#jc").value.trim(),n=$("#jn").value.trim();if(!/^\d{4}$/.test(c)){toast("El código son 4 números");return}if(!n){toast("Poné tu nombre 🙂");return}
    store.set("bingo.nombre",n);store.set("truco.av",av);click();cmPlayer(st,c,n,av)}}

/* ---------- El que arma la mesa: lleva el juego ---------- */
async function cmHost(st,cfg,nombre,av,resume){const run=RUN;st.innerHTML=cmLoading(resume?"Volviendo a la mesa…":"Abriendo la mesa…");
  let F;try{F=await fb()}catch(e){return cmError(st,e)}if(run!==RUN)return;
  const {db,ref,set,get,update,onValue,onDisconnect}=F;let code=null;
  if(resume){try{const h=await get(ref(db,`conoce/${resume.code}/host`));if(h.val()===F.uid)code=resume.code}catch(e){}if(run!==RUN)return;if(!code){mesaBorrar();toast("Esa mesa ya no existe");return goHome()}}
  for(let i=0;i<10&&!code;i++){const c=String(1000+Math.random()*9000|0);try{await set(ref(db,"conoce/"+c),{host:F.uid,creada:Date.now(),cfg,pub:{j:JSON.stringify({fase:"lobby"})}});code=c}catch(e){}}
  if(!code)return cmError(st,"No pude abrir la mesa");if(run!==RUN)return;
  const room=ref(db,"conoce/"+code),R=p=>ref(db,`conoce/${code}/${p}`);
  await (resume?update(R("jugadores/"+F.uid),{online:true}):set(R("jugadores/"+F.uid),{nombre,emoji:av,online:true,t:Date.now()})).catch(()=>{});onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);
  mesaGuardar({juego:"conoces",rol:"host",code,nombre,emoji:av});mesaOnline(F,`conoce/${code}/jugadores/${F.uid}`);
  const H={fase:"lobby",ronda:0,rondas:0,orden:[],prota:null,q:null,qRaw:null,ops:null,ok:null,votos:{},pts:{},evs:[],evId:0,usadas:new Set(),endsAt:0};
  if(resume&&resume.H)Object.assign(H,resume.H,{usadas:new Set(resume.H.usadas||[])});
  const guardar=()=>store.set("cm.host",{code,cfg,nombre,av,t:Date.now(),miVoto,num,H:{...H,usadas:[...H.usadas]}});
  let players={},seen=0,miVoto=resume?resume.miVoto??null:null,num=resume&&resume.num||30;guardar();
  const ev=e=>{e.id=++H.evId;H.evs.push(e);if(H.evs.length>12)H.evs.shift()};
  const pub=()=>({fase:H.fase,ronda:H.ronda,rondas:H.rondas,prota:H.prota,q:H.q,ops:H.ops,votaron:Object.keys(H.votos),endsAt:H.endsAt,pts:H.pts,evs:H.evs,
    reveal:H.fase==="revela"?{ok:H.ok,votos:Object.fromEntries(Object.entries(H.votos).map(([u,v])=>[u,v.i]))}:null,jug:Object.fromEntries(Object.entries(players).map(([u,x])=>[u,{nombre:x.nombre,emoji:x.emoji}]))});
  const publish=(extra={})=>{update(room,{"pub/j":JSON.stringify(pub()),...extra}).catch(()=>toast("⚠️ Se cortó internet"));guardar();render()};
  const pregunta=()=>{const pool=[];cfg.cats.forEach(k=>CM_CATS[k].q.forEach((q,i)=>pool.push({k,i,q})));let libres=pool.filter(x=>!H.usadas.has(x.k+x.i));if(!libres.length){H.usadas.clear();libres=pool}
    const x=pick(libres);H.usadas.add(x.k+x.i);H.qRaw=x.q;H.q={cat:CM_CATS[x.k].n,t:x.q.t,num:!!x.q.n,n:x.q.n||null,op:x.q.o?shuffle(x.q.o):null}};
  const ronda=()=>{H.ronda++;H.fase="elige";H.prota=H.orden[(H.ronda-1)%H.orden.length];H.votos={};H.ops=null;H.ok=null;miVoto=null;pregunta();if(H.q.num)num=Math.round((H.q.n[0]+Math.min(H.q.n[1],60))/2);
    ev({t:"ronda"});publish({prota:H.prota,verdad:null,votos:null})};
  const empezar=()=>{H.orden=shuffle(Object.keys(players));H.rondas=H.orden.length*cfg.vueltas;H.ronda=0;H.pts={};ev({t:"arranca"});ronda()};
  const recibirVerdad=v=>{if(H.fase!=="elige")return;if(H.q.num){H.ops=cmOpcionesNum(v,H.qRaw);H.ok=H.ops.indexOf(v)}else{H.ops=H.q.op;H.ok=v}
    H.fase="vota";H.endsAt=Date.now()+30000;ev({t:"vota"});publish()};
  const revelar=()=>{if(H.fase!=="vota")return;H.fase="revela";const total=Object.keys(players).length-1;let bien=0;
    Object.entries(H.votos).forEach(([u,v])=>{if(v.i===H.ok){H.pts[u]=(H.pts[u]||0)+1;bien++}});
    if(total&&bien*2>=total)H.pts[H.prota]=(H.pts[H.prota]||0)+1;ev({t:"revela",bien:total?bien*2>=total:false,ok:H.ok});publish()};
  const hostCtl={siguiente:()=>{if(H.ronda>=H.rondas){H.fase="fin";ev({t:"fin"});publish()}else ronda()},otra:()=>empezar(),saltar:()=>{if(H.fase!=="elige")return;pregunta();ev({t:"ronda"});publish({verdad:null})}};
  const lobby=()=>{const pl=Object.entries(players);
    st.innerHTML=`<div class="top"><div class="pill live">Mesa en vivo</div></div><div class="jhead"><div class="k">🎂 ¿Cuánto me conocés?</div><h2>¡Súmense!</h2><p>Abran La Juntada → ¿Cuánto me conocés? → <b>Sumarme</b></p></div>
      <div class="qrbox"><div id="qr"></div><div><div class="k2">Código de la mesa</div><div class="bigcode" style="font-size:44px">${code}</div></div></div>
      <div class="cm-tabla">${pl.map(([u,x])=>`<div class="cm-fila ${u===F.uid?"yo":""}">${tqAvHTML(x.emoji)}<b>${esc(x.nombre)}${u===F.uid?" (vos)":""}</b></div>`).join("")}</div>
      <div class="spacer"></div><div class="cta"><button class="btn" id="cmStart" ${pl.length>=3?"":"disabled"}>${pl.length>=3?"🎂 ¡Arrancar!":`Faltan ${3-pl.length} (mínimo 3)`}</button></div>`;
    $("#cmStart").onclick=()=>{click();empezar()};
    loadQR().then(()=>{if(!$("#qr"))return;const q=qrcode(0,"M");q.addData(`https://jvsystems.com.ar/juegos/?conoce=${code}`);q.make();$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}).catch(()=>{})};
  const render=()=>{if(run!==RUN||!st.isConnected)return;if(H.fase==="lobby")return lobby();const p=pub();seen=cmEventos(p,seen,{host:true,uid:F.uid,voto:miVoto});
    cmView(st,{pub:p,uid:F.uid,code,host:true,hostCtl,voto:miVoto,num,verdad:v=>{set(R("verdad"),{v,uid:F.uid}).catch(()=>{})},votar:i=>{miVoto=i;set(R("votos/"+F.uid),{i,t:Date.now()}).catch(()=>{});render()}})};
  every(()=>{if(H.fase==="vota"){const left=H.endsAt-Date.now(),el=$("#cmT");if(el)el.textContent="⏱ "+Math.max(0,Math.ceil(left/1000));if(left<=0)revelar()}},300);
  LIVE.push(onValue(R("jugadores"),snap=>{players=snap.val()||{};if(H.fase==="lobby")lobby();else publish()}));
  LIVE.push(onValue(R("verdad"),snap=>{const v=snap.val();if(v&&v.uid===H.prota&&typeof v.v==="number")recibirVerdad(v.v)}));
  LIVE.push(onValue(R("votos"),snap=>{if(H.fase!=="vota")return;const v=snap.val()||{};H.votos={};Object.entries(v).forEach(([u,x])=>{if(u!==H.prota&&players[u]&&typeof x.i==="number")H.votos[u]=x});
    const faltan=Object.keys(players).filter(u=>u!==H.prota&&!H.votos[u]).length;if(!faltan)revelar();else publish()}));
  if(resume&&H.fase!=="lobby"){seen=H.evId;publish()}else{if(!resume)cmJ("cm_sala");lobby()}
}

/* ---------- Los que se suman ---------- */
async function cmPlayer(st,code,nombre,av){const run=RUN;st.innerHTML=cmLoading("Entrando a la mesa "+code+"…");
  let F;try{F=await fb()}catch(e){return cmError(st,e)}if(run!==RUN)return;
  const {db,ref,get,set,update,onValue,onDisconnect}=F,R=p=>ref(db,`conoce/${code}/${p}`);
  try{const h=await get(R("host"));if(!h.exists()){toast("No existe la mesa "+code);mesaBorrar();return cmJoin(st)}
    const me=R("jugadores/"+F.uid);if((await get(me)).exists())await update(me,{nombre,emoji:av,online:true});else await set(me,{nombre,emoji:av,online:true,t:Date.now()})}catch(e){return cmError(st,e)}
  onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);
  mesaGuardar({juego:"conoces",rol:"join",code,nombre,emoji:av});mesaOnline(F,`conoce/${code}/jugadores/${F.uid}`);
  let pub=null,seen=-1,miVoto=null,ronda=0,num=30;
  const render=()=>{if(run!==RUN||!st.isConnected)return;
    if(!pub||pub.fase==="lobby"){st.innerHTML=`<div class="top"><div class="pill live">Mesa ${code}</div></div><div class="spacer"></div><div class="who"><div class="tq-yo">${tqAvHTML(av)}</div>¡Adentro, ${esc(nombre)}!<small>Esperando que arranque… 🎂</small></div><div class="spacer"></div>`;return}
    cmView(st,{pub,uid:F.uid,code,host:false,voto:miVoto,num,verdad:v=>{set(R("verdad"),{v,uid:F.uid}).catch(()=>toast("⚠️ No se pudo mandar"))},votar:i=>{miVoto=i;set(R("votos/"+F.uid),{i,t:Date.now()}).catch(()=>toast("⚠️ No se pudo mandar"));render()}})};
  LIVE.push(onValue(R("pub/j"),snap=>{const j=snap.val();if(!j)return;try{pub=JSON.parse(j)}catch(e){return}
    if(pub.ronda!==ronda){ronda=pub.ronda;miVoto=null;if(pub.q&&pub.q.num)num=Math.round((pub.q.n[0]+Math.min(pub.q.n[1],60))/2)}
    if(pub.fase!=="lobby"){if(seen<0)seen=Math.max(0,(pub.evs||[]).reduce((m,e)=>Math.max(m,e.id),0)-1);seen=cmEventos(pub,seen,{host:false,uid:F.uid,voto:miVoto})}render()}));
  every(()=>{if(pub&&pub.fase==="vota"){const el=$("#cmT");if(el)el.textContent="⏱ "+Math.max(0,Math.ceil((pub.endsAt-Date.now())/1000))}},300);
  LIVE.push(()=>{try{update(R("jugadores/"+F.uid),{online:false})}catch(e){}});
}

/* ---------- Link ?conoce=1234 (QR de la mesa) ---------- */
(function(){const m=new URLSearchParams(location.search).get("conoce");if(!/^\d{4}$/.test(m||""))return;
  if(!STANDALONE){const p=document.querySelector(".gnote");if(p)p.innerHTML=`🎂 <b>Te invitaron a ¿Cuánto me conocés? (mesa ${m}).</b> Instalá la app, abrila y entrá con el código <b>${m}</b>.`;return}
  setTimeout(()=>{G.cmPreset=m;G.cmRole="join";G.id="conoces";setColor(GAMES.conoces.color);startGame()},300)})();
