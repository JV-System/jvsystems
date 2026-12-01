/* La Juntada · Bingo en vivo: salas en tiempo real con Firebase (proyecto la-juntada-jvs).
   El que canta crea la sala (QR + código de 4 números); cada jugador se une desde su celu.
   Las bolillas llegan al instante, el celu del que canta verifica los cantos solo. */
const FB_CFG={apiKey:"AIzaSyAxs7lv9XCK8_OBW-raM_55Ffb_NQvCw2Y",authDomain:"la-juntada-jvs.firebaseapp.com",databaseURL:"https://la-juntada-jvs-default-rtdb.firebaseio.com",projectId:"la-juntada-jvs",appId:"1:857874133862:web:b205e57e98b82d08370ea7"};
const FBV="10.12.2";
const REACC=["😱","🔥","😂","🙏","👏","🍀"];
const BEMOJIS=["🦊","🐸","🐼","🦄","🐯","🐵","🐙","🐧","🦖","🐨","🐷","🦉","🐶","🐱"];
let FB=null,LIVE=[];
const liveOff=()=>{LIVE.forEach(f=>{try{f()}catch(e){}});LIVE=[]};
const _stopAllBase=stopAll;stopAll=function(){liveOff();_stopAllBase()};

async function fb(){
  if(FB)return FB;
  if(navigator.onLine===false)throw new Error("offline");
  const b=`https://www.gstatic.com/firebasejs/${FBV}/`;
  const [A,U,D]=await Promise.all([import(b+"firebase-app.js"),import(b+"firebase-auth.js"),import(b+"firebase-database.js")]);
  const app=A.initializeApp(FB_CFG),au=U.getAuth(app);
  await au.authStateReady();
  if(!au.currentUser)await U.signInAnonymously(au);
  FB={...D,db:D.getDatabase(app),uid:au.currentUser.uid};return FB;
}
function liveError(st,e){
  const msg=String(e&&(e.code||e.message)||e);
  const why=/offline|network|Failed to fetch|import/i.test(msg)?"Para jugar en vivo hace falta internet.":/configuration-not-found|admin-restricted|operation-not-allowed/i.test(msg)?"Falta activar el ingreso anónimo en Firebase (Authentication → Anónimo).":"No pude conectar con la sala.";
  st.innerHTML=`<div class="spacer"></div><div class="jhead"><div style="font-size:70px">📡</div><h2>Ups</h2><p>${why}</p><p class="hint" style="margin-top:8px">${esc(msg).slice(0,120)}</p></div><div class="spacer"></div>
    <button class="btn" id="eOff">Jugar sin internet (cartones con código)</button><button class="btn ghost" id="eBack">← Volver</button>`;
  $("#eOff").onclick=()=>{G.bingoRole="player";startGame()};$("#eBack").onclick=()=>openGame("bingo");
}
const money=n=>new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(Math.round(n||0));
function premios(ap,n){if(!ap)return null;const fijo=ap.modo==="fijo";if(!fijo&&!(ap.valor>0))return null;const pozo=(ap.valor||0)*(n||0);
  return fijo?{pozo,linea:ap.linea||0,bingo:ap.bingo||0,fijo}:{pozo,linea:Math.round(pozo*(ap.linea||0)/100),bingo:Math.round(pozo*(ap.bingo||0)/100),fijo}}
function apuestaHTML(ap,n,extra=""){const pr=premios(ap,n);if(!pr)return`<div class="plata off">🎉 Se juega <b>por diversión</b>${extra}</div>`;
  return`<div class="plata">${ap.valor>0?`<span>💰 ${money(ap.valor)} <small>por jugador</small></span>`:""}${ap.valor>0&&!pr.fijo?`<span>🏦 Pozo <b>${money(pr.pozo)}</b>${n?` <small>(${n} jug.)</small>`:""}</span>`:""}<span>✋ Línea <b>${money(pr.linea)}</b></span><span>🏆 Bingo <b>${money(pr.bingo)}</b></span>${extra}</div>`}
function liveHostSetup(st){
  const ap=Object.assign({valor:1000,modo:"pozo",linea:30,bingo:70},store.get("bingo.apuesta",{}));
  const draw=()=>{
    st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🎱 Bingo en vivo</div><h2>Armá la sala</h2><p>¿Por cuánto se juega?</p></div>
      <div class="box"><div class="h3" style="margin:0 0 8px">💰 Cuánto pone cada jugador</div>
        <div class="money"><span>$</span><input class="input" id="apV" inputmode="numeric" value="${ap.valor||""}" placeholder="0"></div>
        <div class="opts" style="justify-content:flex-start;margin-top:10px">${[500,1000,2000,5000].map(v=>`<button class="chip ${ap.valor==v?"on":""}" data-v="${v}">${money(v)}</button>`).join("")}<button class="chip ${!ap.valor?"on":""}" data-v="0">🎉 Por diversión</button></div></div>
      <div class="box"><div class="h3" style="margin:0 0 8px">🏆 Cuánto se paga</div>
        <div class="seg" id="apM"><button data-v="pozo" class="${ap.modo==="pozo"?"on":""}">% del pozo</button><button data-v="fijo" class="${ap.modo==="fijo"?"on":""}">Monto fijo</button></div>
        <div id="apP" style="margin-top:12px"></div><p class="hint" id="apEj" style="text-align:left;margin-top:10px"></p></div>
      <p class="hint">La app no maneja plata: solo anota lo que arreglan entre ustedes 😉</p>
      <div class="spacer"></div><div class="cta"><button class="btn" id="apGo">Crear sala →</button></div>`;
    const ej=()=>{const pr=premios(ap,6);$("#apEj").innerHTML=!pr?"Sin plata en juego: ¡a jugar por el honor! 🏅":pr.fijo?`Se paga <b>${money(pr.linea)}</b> la línea y <b>${money(pr.bingo)}</b> el bingo.`:`Ejemplo: con 6 jugadores el pozo es <b>${money(pr.pozo)}</b> → Línea <b>${money(pr.linea)}</b> · Bingo <b>${money(pr.bingo)}</b>. El pozo se cierra cuando arranca el bingo.`};
    const panel=()=>{const P=$("#apP");
      if(ap.modo==="pozo"){if(ap.linea>90||ap.linea<0)ap.linea=30;ap.bingo=100-ap.linea;
        P.innerHTML=`<div class="split"><span>✋ Línea <b id="pl1">${ap.linea}%</b></span><span>🏆 Bingo <b id="pb1">${ap.bingo}%</b></span></div><input type="range" id="apR" min="0" max="50" step="5" value="${ap.linea}" class="range">`;
        $("#apR").oninput=e=>{ap.linea=+e.target.value;ap.bingo=100-ap.linea;$("#pl1").textContent=ap.linea+"%";$("#pb1").textContent=ap.bingo+"%";ej()}}
      else{P.innerHTML=`<div class="row2"><label class="lbl">✋ Línea<div class="money"><span>$</span><input class="input" id="apL" inputmode="numeric" value="${ap.lineaF||""}" placeholder="0"></div></label><label class="lbl">🏆 Bingo<div class="money"><span>$</span><input class="input" id="apB" inputmode="numeric" value="${ap.bingoF||""}" placeholder="0"></div></label></div>`;
        const r=()=>{ap.lineaF=+($("#apL").value.replace(/\D/g,"")||0);ap.bingoF=+($("#apB").value.replace(/\D/g,"")||0);ap.linea=ap.lineaF;ap.bingo=ap.bingoF;ej()};$("#apL").oninput=r;$("#apB").oninput=r;r()}
      ej()};
    $("#apV").oninput=e=>{ap.valor=+(e.target.value.replace(/\D/g,"")||0);$$(".opts .chip").forEach(c=>c.classList.toggle("on",+c.dataset.v===ap.valor||(!ap.valor&&c.dataset.v==="0")));ej()};
    $$(".opts .chip").forEach(c=>c.onclick=()=>{ap.valor=+c.dataset.v;$("#apV").value=ap.valor||"";click();$$(".opts .chip").forEach(x=>x.classList.toggle("on",x===c));ej()});
    $$("#apM button").forEach(b=>b.onclick=()=>{ap.modo=b.dataset.v;click();$$("#apM button").forEach(x=>x.classList.toggle("on",x===b));if(ap.modo==="pozo"){ap.linea=30;ap.bingo=70}else{ap.linea=ap.lineaF||0;ap.bingo=ap.bingoF||0}panel()});
    $("#apGo").onclick=()=>{if(ap.modo==="fijo"&&!(ap.bingo>0)&&ap.valor>0){toast("Poné cuánto se paga el bingo 🏆");return}
      store.set("bingo.apuesta",ap);click();const out={valor:ap.valor||0,modo:ap.modo,linea:ap.linea||0,bingo:ap.bingo||0};liveHost(st,out)};
    panel()};
  draw();
}
const loading=t=>`<div class="spacer"></div><div class="jhead"><div style="font-size:60px" class="spinme">🎱</div><h2>${t}</h2></div><div class="spacer"></div>`;
function cardCode(uid,sala,partida){let h=hashStr(uid+"|"+sala+"|"+partida),s="";for(let i=0;i<6;i++){s+=BABC[h%BABC.length];h=(Math.floor(h/BABC.length)^hashStr(s+uid))>>>0}return s}
function faltan(cards,set){let b=99,l=99;cards.forEach(g=>{const nums=g.flat().filter(Boolean);b=Math.min(b,nums.filter(n=>!set.has(n)).length);g.forEach(r=>{l=Math.min(l,r.filter(n=>n&&!set.has(n)).length)})});return{b,l}}
function flyEmoji(e){const d=document.createElement("div");d.className="fly";d.textContent=e;d.style.left=(10+Math.random()*80)+"vw";d.style.setProperty("--dx",(Math.random()*60-30)+"px");document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function bigNotice(emoji,title,sub,ms=3800){$$(".notice").forEach(x=>x.remove());const a=document.createElement("div");a.className="notice";a.innerHTML=`<div class="ne">${emoji}</div><b>${title}</b>${sub?`<span>${sub}</span>`:""}`;document.body.appendChild(a);setTimeout(()=>a.remove(),ms)}
function loadQR(){return window.qrcode?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}

/* ---------------- EL QUE CANTA (crea la sala) ---------------- */
async function liveHost(st,ap){
  const run=RUN;st.innerHTML=loading("Abriendo la sala…");
  let F;try{F=await fb()}catch(e){return liveError(st,e)}if(run!==RUN)return;
  const {db,ref,set,update,onValue,onChildAdded,query,orderByChild,startAt}=F;
  let code=null;
  for(let i=0;i<10&&!code;i++){const c=String(1000+Math.random()*9000|0);try{await set(ref(db,"salas/"+c),{host:F.uid,creada:Date.now(),estado:"lobby",partida:1,apuesta:ap||{valor:0,modo:"pozo",linea:0,bingo:0}});code=c}catch(e){}}
  if(!code)return liveError(st,"No pude crear la sala");
  const room=ref(db,"salas/"+code),R=p=>ref(db,`salas/${code}/${p}`);
  let nJug=0,players={},called=[],bag=shuffle(Array.from({length:90},(_,i)=>i+1)),estado="lobby",partida=1,auto=false,lineaDada=false,aUna=new Set(),seenJoin=new Set(),done=new Set();
  say("bingo_sala");
  const sched=()=>later(()=>{if(auto)next()},8500);
  const plist=()=>Object.entries(players).map(([uid,p])=>({uid,...p})).sort((a,b)=>(a.faltan??99)-(b.faltan??99));
  const chips=()=>plist().map(p=>`<span class="pchip ${p.online===false?"off":""} ${estado==="jugando"&&p.faltan===1?"hot":""}"><i>${esc(p.emoji||"🙂")}</i><b>${esc(p.nombre||"?")}</b>${estado==="jugando"&&p.faltan!=null?`<small>${p.faltan===0?"¡lleno!":"faltan "+p.faltan}</small>`:""}</span>`).join("")||`<span class="hint">Todavía no hay nadie… ¡que escaneen el QR!</span>`;
  const drawLobby=async()=>{
    st.innerHTML=`<div class="top"><div class="pill live">Sala en vivo</div></div>
      <div class="jhead"><div class="k">🎱 Bingo en vivo</div><h2>¡Súmense!</h2><p>Abran La Juntada → Bingo → <b>Unirme a una sala</b></p></div>
      <div class="qrbox"><div id="qr"></div><div><div class="k2">Código de la sala</div><div class="bigcode" style="font-size:54px">${code}</div></div></div>
      <div id="plataH">${apuestaHTML(ap,Object.keys(players).length)}</div>
      <div class="sech"><b>Jugadores</b><span id="pc">${Object.keys(players).length}</span></div><div class="pchips" id="pl">${chips()}</div>
      <div class="spacer"></div><div class="cta"><button class="btn" id="go" ${Object.keys(players).length?"":"disabled"}>▶ Empezar el bingo</button></div>`;
    $("#go").onclick=()=>{click();estado="jugando";nJug=Object.keys(players).length;update(room,{estado,"apuesta/jugadores":nJug});say("bingo_arranca");drawGame()};
    try{await loadQR();const q=qrcode(0,"M");q.addData(`https://jvsystems.com.ar/juegos/?sala=${code}`);q.make();if($("#qr"))$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){if($("#qr"))$("#qr").innerHTML=`<div class="hint">QR no disponible: usen el código</div>`}
  };
  const drawGame=(roll)=>{const set=new Set(called),last=called[called.length-1];
    st.innerHTML=`<div class="top"><div class="pill live">Sala ${code}</div><div class="pill">🎱 ${called.length}/90</div></div>
      <div class="ball ${roll?"roll":""}"><span>${last||"?"}</span></div>
      <div class="callout">${last?(BCALL[last]||"&nbsp;"):"¡Sacá la primera bolilla!"}</div>
      <div class="recent">${called.slice(-6,-1).reverse().map(n=>`<span>${n}</span>`).join("")}</div>
      <button class="btn" id="bDraw" ${bag.length&&estado==="jugando"?"":"disabled"}>🎱 Sacar bolilla</button>
      <div class="row2"><button class="btn ghost sm" id="bAuto" ${estado==="jugando"?"":"disabled"}>${auto?"⏸ Pausar":"▶ Automático"}</button><button class="btn light sm" id="bNext">${estado==="fin"?"🔄 Otra partida":"👥 Jugadores"}</button></div>
      ${apuestaHTML(ap,nJug)}
      <div class="sech"><b>En juego</b><span>${lineaDada?"✔ Línea cantada":"Falta la línea"}</span></div><div class="pchips" id="pl">${chips()}</div>
      <div class="h3">Tablero</div><div class="board">${Array.from({length:90},(_,i)=>`<span class="${set.has(i+1)?"on":""}">${i+1}</span>`).join("")}</div>`;
    $("#bDraw").onclick=()=>{auto=false;stopTimers();next()};
    $("#bAuto").onclick=()=>{auto=!auto;click();stopTimers();if(auto)next();else drawGame()};
    $("#bNext").onclick=()=>{click();if(estado==="fin")newGame();else $("#pl").scrollIntoView({behavior:"smooth"})};
  };
  const next=()=>{if(estado!=="jugando")return;if(!bag.length){auto=false;say("bingo_fin");drawGame();return}
    const n=bag.pop();called.push(n);update(room,{[`bolillas/${called.length-1}`]:n,ultima:n});
    tone(300,.25,"triangle",.12,0,900);vib(30);say("bingo_"+n);drawGame(true);if(auto)sched()};
  const newGame=()=>{partida++;called=[];bag=shuffle(Array.from({length:90},(_,i)=>i+1));lineaDada=false;aUna=new Set();estado="lobby";auto=false;stopTimers();
    update(room,{partida,estado,bolillas:null,ultima:null,cantos:null,resultados:null,linea:null,ganador:null});drawLobby()};
  const verify=(id,c)=>{if(done.has(id))return;done.add(id);const p=players[c.uid];if(!p||estado!=="jugando")return;
    const salio=new Set(called),ok=new Set((Array.isArray(c.marcas)?c.marcas:Object.values(c.marcas||{})).map(Number).filter(n=>salio.has(n))),ss=bCards(p.codigo).map(g=>bStatus(g,ok));
    const res=c.tipo==="bingo"?(ss.some(x=>x.full)?"bingo":"falsa"):(lineaDada?"ya":ss.some(x=>x.lines)?"linea":"falsa");
    const pr=premios(ap,nJug),premio=pr?(res==="bingo"?pr.bingo:res==="linea"?pr.linea:0):0,gana=premio?` · se lleva ${money(premio)} 💰`:"";
    const upd={[`resultados/${id}`]:{uid:c.uid,nombre:p.nombre,emoji:p.emoji,tipo:c.tipo,res,premio,t:Date.now()}};
    if(res==="linea"){lineaDada=true;upd.linea={uid:c.uid,nombre:p.nombre};say("bingo_linea_ok");ding();confetti(90);bigNotice("✔",`¡Línea para ${esc(p.nombre)}!`,p.emoji+gana)}
    else if(res==="bingo"){estado="fin";auto=false;stopTimers();upd.estado="fin";upd.ganador={uid:c.uid,nombre:p.nombre,emoji:p.emoji};say("bingo_ok");fanfare();confetti(260);bigNotice("🏆",`¡BINGO de ${esc(p.nombre)}!`,p.emoji+gana,6000)}
    else if(res==="ya"){say("bingo_linea_ya");bigNotice("✋",`${esc(p.nombre)} cantó línea`,"pero ya se había cantado")}
    else{say("bingo_falsa");nope();bigNotice("😅",`Falsa alarma de ${esc(p.nombre)}`,"¡Seguimos jugando!")}
    update(room,upd);if(st.isConnected&&$("#bDraw"))drawGame()};
  LIVE.push(onValue(R("jugadores"),s=>{players=s.val()||{};
    Object.entries(players).forEach(([uid,p])=>{const k=uid+"|"+partida;
      if(!seenJoin.has(uid)){seenJoin.add(uid);if(estado==="lobby"){say("bingo_jugador");tone(880,.1,"triangle",.12)}}
      if(estado==="jugando"&&p.faltan===1&&!aUna.has(k)){aUna.add(k);say("bingo_a_una");bigNotice("🔥",`¡${esc(p.nombre)} está a una!`,p.emoji)}});
    if($("#pl"))$("#pl").innerHTML=chips();if($("#pc"))$("#pc").textContent=Object.keys(players).length;if($("#go"))$("#go").disabled=!Object.keys(players).length;if($("#plataH"))$("#plataH").innerHTML=apuestaHTML(ap,Object.keys(players).length)}));
  LIVE.push(onChildAdded(R("cantos"),s=>verify(s.key,s.val()||{})));
  LIVE.push(onChildAdded(query(R("reacciones"),orderByChild("t"),startAt(Date.now())),s=>{const v=s.val();if(v&&v.e){flyEmoji(v.e);tone(1200+Math.random()*400,.04,"sine",.05)}}));
  drawLobby();
}

/* ---------------- JUGADOR (se une a la sala) ---------------- */
function liveJoin(st){
  const pre=G.salaPreset||"";G.salaPreset="";let emoji=store.get("bingo.emoji",pick(BEMOJIS));
  st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🎟️ Bingo en vivo</div><h2>Unirme a una sala</h2><p>Pedile el código al que canta</p></div>
    <input class="input code" id="jc" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(pre)}" autocomplete="off">
    ${"BarcodeDetector"in window?`<button class="btn ghost sm" id="jscan">📷 Escanear el QR</button>`:""}
    <div class="box"><div class="h3" style="margin:0 0 8px">Tu nombre</div><input class="input" id="jn" maxlength="14" placeholder="Ej: Abuela" value="${esc(store.get("bingo.nombre",S.names[0]||""))}">
      <div class="emo" id="je">${BEMOJIS.map(e=>`<button class="${e===emoji?"on":""}">${e}</button>`).join("")}</div></div>
    <div class="spacer"></div><div class="cta"><button class="btn" id="jgo">Entrar a la sala</button></div>`;
  $$("#je button").forEach(b=>b.onclick=()=>{emoji=b.textContent;click();$$("#je button").forEach(x=>x.classList.toggle("on",x===b))});
  if($("#jscan"))$("#jscan").onclick=()=>scanQR(c=>{$("#jc").value=c;toast("📷 Sala "+c)});
  $("#jgo").onclick=()=>{const c=$("#jc").value.trim(),n=$("#jn").value.trim();
    if(!/^\d{4}$/.test(c)){toast("El código son 4 números");return}if(!n){toast("Poné tu nombre 🙂");$("#jn").focus();return}
    store.set("bingo.nombre",n);store.set("bingo.emoji",emoji);click();livePlay(st,c,n,emoji)};
}
async function livePlay(st,code,nombre,emoji){
  const run=RUN;st.innerHTML=loading("Entrando a la sala "+code+"…");
  let F;try{F=await fb()}catch(e){return liveError(st,e)}if(run!==RUN)return;
  const {db,ref,get,set,update,push,onValue,onChildAdded,onDisconnect,query,orderByChild,startAt}=F;
  const R=p=>ref(db,`salas/${code}/${p}`);
  let snap;try{snap=await get(ref(db,"salas/"+code))}catch(e){return liveError(st,e)}
  if(!snap.exists()){toast("No existe la sala "+code);return liveJoin(st)}
  const joined=Date.now(),me=R("jugadores/"+F.uid);
  let apuesta=snap.val().apuesta||null,partida=snap.val().partida||1,estado=snap.val().estado||"lobby",called=[],cards=[],all=new Set(),marks=new Set(),lastSent="",lastReact=0,players={};
  const mkey=()=>`bingo.vivo.${code}.${partida}`;
  const setup=()=>{const codigo=cardCode(F.uid,code,partida);cards=bCards(codigo);all=new Set(cards.flat(2).filter(Boolean));called=[];marks=new Set(store.get(mkey(),[]));
    set(me,{nombre,emoji,codigo,online:true,faltan:15,linea:5,t:Date.now()}).catch(()=>toast("⚠️ No pude anotarte en la sala. Salí y volvé a entrar."));onDisconnect(ref(db,`salas/${code}/jugadores/${F.uid}/online`)).set(false)};
  setup();
  called=Object.values(snap.val().bolillas||{}).filter(n=>typeof n==="number");
  // Lo que cuenta es lo que CADA UNO marcó: si no lo marcaste, no vale.
  const sendFalta=()=>{const f=faltan(cards,marks),k=f.b+"|"+f.l;if(k!==lastSent){lastSent=k;update(me,{faltan:f.b,linea:f.l,online:true})}return f};
  const lobby=()=>{const others=Object.values(players);
    st.innerHTML=`<div class="top"><div class="pill live">Sala ${code}</div></div><div class="spacer"></div>
      <div class="who"><span style="font-size:70px">${esc(emoji)}</span><br>¡Estás adentro, ${esc(nombre)}!<small>Esperando que el que canta arranque… 🎱<br>Ojo: <b>los números los marcás vos</b>. ¡No te duermas!</small></div>
      ${apuestaHTML(apuesta,apuesta&&apuesta.jugadores||others.length)}
      <div class="pchips" style="justify-content:center">${others.map(p=>`<span class="pchip"><i>${esc(p.emoji)}</i><b>${esc(p.nombre)}</b></span>`).join("")}</div><div class="spacer"></div>`};
  const game=()=>{const last=called[called.length-1];
    st.innerHTML=`<div class="top"><div class="pill live">Sala ${code}</div><div class="pill" id="ncount">🎱 ${called.length}</div></div>
      <div class="mini"><div class="ball sm"><span id="lb">${last||"?"}</span></div><div><div class="k2">Última bolilla</div><b id="falta"></b><small id="faltaL"></small></div></div>
      <div id="plataJ">${apuestaHTML(apuesta,apuesta&&apuesta.jugadores)}</div>
      <div class="label">Tocá los números que van saliendo 👆</div>
      ${cards.map((g,i)=>bCardHTML(g,i,{marks})).join("")}
      <div class="reacts">${REACC.map(e=>`<button>${e}</button>`).join("")}</div>
      <div class="claim"><button class="btn ghost" id="cL">✋ ¡LÍNEA!</button><button class="btn" id="cB">🎉 ¡BINGO!</button></div>`;
    $$("#stage .bc[data-n]").forEach(b=>b.onclick=()=>{const n=+b.dataset.n,on=!marks.has(n);if(on)marks.add(n);else marks.delete(n);store.set(mkey(),[...marks]);
      $$(`#stage .bc[data-n="${n}"]`).forEach(x=>x.classList.toggle("m",on));tone(on?900:500,.05,"triangle",.1);vib(12);upd()});
    $("#cL").onclick=()=>claim("linea");$("#cB").onclick=()=>claim("bingo");
    $$(".reacts button").forEach(b=>b.onclick=()=>{if(Date.now()-lastReact<900)return;lastReact=Date.now();push(R("reacciones"),{uid:F.uid,e:b.textContent,t:Date.now()});flyEmoji(b.textContent);vib(10)});
    upd()};
  const upd=()=>{const f=sendFalta(),ss=cards.map(g=>bStatus(g,marks));if(!$("#cL"))return;
    $("#cL").disabled=!ss.some(x=>x.lines)||estado!=="jugando";$("#cB").disabled=!ss.some(x=>x.full)||estado!=="jugando";
    $("#falta").innerHTML=f.b===0?"¡Marcaste todo un cartón! ¡Cantá BINGO!":`Te faltan marcar <em>${f.b}</em> para BINGO`;$("#faltaL").textContent=f.l===0?"¡Tenés una línea marcada!":`y ${f.l} para línea`;
    $$("#stage .bcard").forEach((c,i)=>{const h=c.querySelector(".bhead span:last-child"),x=ss[i];h.className=x.lines?"ok":"";h.textContent=x.full?"🎉 ¡Lleno!":x.lines?`✔ ${x.lines} línea${x.lines>1?"s":""}`:""})};
  const claim=tipo=>{push(R("cantos"),{uid:F.uid,tipo,marcas:[...marks].filter(n=>all.has(n)),t:Date.now()}).catch(()=>toast("⚠️ No se pudo mandar el canto. ¿Tenés internet?"));say(tipo==="bingo"?"canto_bingo":"canto_linea");vib([100,50,100,50,200]);$("#cL").disabled=$("#cB").disabled=true;
    bigNotice(tipo==="bingo"?"🎉":"✋",`¡Cantaste ${tipo==="bingo"?"BINGO":"LÍNEA"}!`,"El que canta lo está verificando…",3000)};
  LIVE.push(onValue(R("jugadores"),s=>{players=s.val()||{};if(estado==="lobby"&&st.isConnected)lobby()}));
  LIVE.push(onValue(R("apuesta"),s=>{apuesta=s.val();if($("#plataJ"))$("#plataJ").innerHTML=apuestaHTML(apuesta,apuesta&&apuesta.jugadores);else if(estado==="lobby"&&st.isConnected)lobby()}));
  LIVE.push(onValue(R("estado"),s=>{const e=s.val()||"lobby",prev=estado;estado=e;if(e==="jugando"&&prev!=="jugando"){tone(660,.2,"triangle",.14);game()}else if(e==="lobby")lobby();else upd()}));
  LIVE.push(onValue(R("partida"),s=>{const p=s.val()||1;if(p!==partida){partida=p;setup();lastSent="";bigNotice("🔄","¡Partida nueva!","Te tocaron cartones nuevos");lobby()}}));
  LIVE.push(onChildAdded(R("bolillas"),s=>{const n=s.val();if(typeof n!=="number"||called.includes(n))return;called.push(n);
    if(!$("#lb")){if(estado==="jugando")game();return}
    $("#lb").textContent=n;if($("#ncount"))$("#ncount").textContent="🎱 "+called.length;const b=$(".mini .ball");b.classList.remove("roll");void b.offsetWidth;b.classList.add("roll");tone(500,.08,"sine",.08);vib(20)}));
  LIVE.push(onChildAdded(query(R("resultados"),orderByChild("t"),startAt(joined)),s=>{const r=s.val();if(!r)return;const mio=r.uid===F.uid;
    const gana=r.premio?` · ${mio?"te llevás":"se lleva"} ${money(r.premio)} 💰`:"";
    if(r.res==="bingo"){bigNotice("🏆",mio?"¡GANASTE EL BINGO!":`¡BINGO de ${esc(r.nombre)}!`,r.emoji+gana,6500);confetti(mio?300:140);if(mio)fanfare()}
    else if(r.res==="linea"){bigNotice("✔",mio?"¡Tu línea es válida!":`¡Línea para ${esc(r.nombre)}!`,r.emoji+gana);confetti(60)}
    else if(r.res==="falsa"){bigNotice("😅",mio?"Falsa alarma… ¡marcaste uno que no salió!":`Falsa alarma de ${esc(r.nombre)}`,"¡Seguimos!");if(mio)upd()}
    else if(r.res==="ya"&&mio){bigNotice("✋","La línea ya se cantó","Ahora vamos por el BINGO");upd()}}));
  LIVE.push(()=>{try{update(me,{online:false})}catch(e){}});
  if(estado==="jugando")game();else lobby();
}

/* ---------------- Escanear QR (Android/Chrome) ---------------- */
async function scanQR(onCode){
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})}catch(e){toast("No pude abrir la cámara");return}
  const ov=document.createElement("div");ov.className="alarm";ov.innerHTML=`<video playsinline muted style="width:100%;max-width:420px;border-radius:22px"></video><p class="hint">Apuntá al QR del que canta</p><button class="btn ghost" style="max-width:420px">Cancelar</button>`;
  document.body.appendChild(ov);const v=ov.querySelector("video");v.srcObject=stream;await v.play().catch(()=>{});
  const det=new BarcodeDetector({formats:["qr_code"]});let on=true;
  const end=()=>{on=false;stream.getTracks().forEach(t=>t.stop());ov.remove()};ov.querySelector(".btn").onclick=end;
  (async function loop(){while(on){try{const r=await det.detect(v);const t=r[0]&&r[0].rawValue;const m=t&&(t.match(/(?:sala|truco)=(\d{4})/)||t.match(/^(\d{4})$/));if(m){end();onCode(m[1]);return}}catch(e){}await wait(250)}})();
}

/* ---------------- Enganche con el Bingo y con el link ?sala= ---------------- */
const _bingoBase=bingo;
bingo=function(st){if(G.bingoRole==="host")return liveHostSetup(st);if(G.bingoRole==="join")return liveJoin(st);return _bingoBase(st)};
(function(){const sala=new URLSearchParams(location.search).get("sala");if(!/^\d{4}$/.test(sala||""))return;
  if(!STANDALONE){const p=document.querySelector(".gnote");if(p)p.innerHTML=`🎱 <b>Te invitaron a la sala ${sala}.</b> Instalá la app, abrila y entrá a <b>Bingo → Unirme a una sala</b> con el código <b>${sala}</b>.`;return}
  setTimeout(()=>{G.salaPreset=sala;G.bingoRole="join";G.id="bingo";setColor(GAMES.bingo.color);startGame()},300)})();
