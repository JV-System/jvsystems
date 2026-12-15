/* La Juntada · Bingo en vivo: salas en tiempo real con Firebase (proyecto la-juntada-jvs).
   El que canta crea la sala (QR + código de 4 números) y, si quiere, juega también con sus cartones.
   Cada uno elige sus cartones de una serie de 72 (6 colores x 12), como en el bingo de verdad.
   Premios: terna (3 de una fila, opcional), línea (la fila de 5) y bingo (cartón lleno).
   Las bolillas llegan al instante y el celu del que canta verifica los cantos solo. */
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

/* ======================= Cartones: serie de 72 para elegir ======================= */
const BCOL=[{k:"A",n:"Rojo",c:"#ef4444"},{k:"B",n:"Azul",c:"#3b82f6"},{k:"C",n:"Verde",c:"#16a34a"},{k:"D",n:"Amarillo",c:"#eab308"},{k:"E",n:"Violeta",c:"#9333ea"},{k:"F",n:"Naranja",c:"#f97316"}];
const BPC=12,BMAX=3;
const bcInfo=id=>{const c=BCOL.find(x=>x.k===id[0])||BCOL[0];return{...c,nombre:c.n+" "+id.slice(1)}};
const BCACHE={};
const cartonG=(sala,id)=>BCACHE[sala+id]||(BCACHE[sala+id]=bCard(rngSeed(hashStr("juntada-carton-"+sala+"-"+id))));
const idsOrden=a=>a.sort((x,y)=>x[0]===y[0]?+x.slice(1)-+y.slice(1):x<y?-1:1);
const misIds=s=>String(s||"").split(",").filter(x=>/^[A-F]\d{1,2}$/.test(x));
const bTernas=(g,set)=>g.filter(row=>row.filter(n=>n&&set.has(n)).length>=3).length;
const bEstado=(g,set)=>({...bStatus(g,set),ternas:bTernas(g,set)});
function bCardV(g,id,marks){const c=bcInfo(id),s=bEstado(g,marks);
  return`<div class="bcard col" style="--bcc:${c.c}" data-id="${id}"><div class="bhead"><span>🎟️ ${c.nombre}</span><span class="${s.lines||s.ternas?"ok":""}">${bLeyenda(s)}</span></div><div class="bgrid">${g.flat().map(n=>n?`<button class="bc ${marks.has(n)?"m":""}" data-n="${n}">${n}</button>`:`<div class="bc e"></div>`).join("")}</div></div>`}
const bLeyenda=s=>s.full?"🎉 ¡Lleno!":s.lines?`✔ ${s.lines} línea${s.lines>1?"s":""}`:s.ternas?"✔ terna":"";
function bPickerHTML(sala,tab,reservas,uid,players){
  const mine=idsOrden(Object.keys(reservas).filter(id=>reservas[id]===uid)),col=BCOL[tab];
  return`<div class="bpick"><div class="bpick-h"><b>🎟️ Elegí tus cartones</b><span>${mine.length} de ${BMAX}</span></div>
    <p class="hint" style="text-align:left">Mirá los números y tocá los que te gusten. Cada cartón es único: si otro lo eligió, ya no está.</p>
    <div class="bcols">${BCOL.map((c,i)=>`<button class="bcolb ${i===tab?"on":""}" data-t="${i}" style="--bcc:${c.c}"><i></i>${c.n}</button>`).join("")}</div>
    <div class="bminis">${Array.from({length:BPC},(_,j)=>{const id=col.k+(j+1),own=reservas[id],st=own===uid?"mio":own?"ocu":"",g=cartonG(sala,id);
      return`<button class="bmini ${st}" data-id="${id}" style="--bcc:${col.c}"><div class="bmh"><b>${col.n} ${j+1}</b><span>${st==="mio"?"✔ Tuyo":own?`${esc((players[own]||{}).emoji||"🙂")} ocupado`:"Libre"}</span></div><div class="bmg">${g.flat().map(n=>`<span>${n||""}</span>`).join("")}</div></button>`}).join("")}</div>
    ${mine.length?`<div class="bmine"><b>Tus cartones:</b> ${mine.map(id=>`<span style="--bcc:${bcInfo(id).c}">${bcInfo(id).nombre}</span>`).join("")}</div>`:""}</div>`}
function bPickerBind(root,{getTab,setTab,toggle}){
  root.querySelectorAll(".bcolb").forEach(b=>b.onclick=()=>{setTab(+b.dataset.t);click()});
  root.querySelectorAll(".bmini").forEach(b=>b.onclick=()=>toggle(b.dataset.id))}
function bReservar(F,code,reservas,id){const {db,ref,set}=F,own=reservas[id],r=ref(db,`salas/${code}/reservas/${id}`);
  if(own===F.uid){set(r,null).catch(()=>toast("No se pudo soltar el cartón"));tone(500,.06,"triangle",.1);return}
  if(own){toast("Ese cartón ya lo eligió otro 😅");return}
  if(Object.values(reservas).filter(u=>u===F.uid).length>=BMAX){toast(`Máximo ${BMAX} cartones por persona`);return}
  tone(900,.07,"triangle",.12);vib(15);set(r,F.uid).catch(()=>toast("Ese cartón lo agarró otro justo ahora 😅"))}

/* ======================= Plata: precio del cartón y premios ======================= */
// El pozo es lo que pone cada cartón. Premios: % del pozo o monto fijo. La terna es opcional.
function premios(ap,n){if(!ap)return null;const fijo=ap.modo==="fijo";if(!fijo&&!(ap.valor>0))return null;const pozo=(ap.valor||0)*(n||0),t=ap.conTerna;
  const p=k=>fijo?(ap[k]||0):Math.round(pozo*(ap[k]||0)/100);
  return{pozo,terna:t?p("terna"):0,linea:p("linea"),bingo:p("bingo"),fijo,t}}
function apuestaHTML(ap,n,extra=""){const pr=premios(ap,n);
  if(!pr)return`<div class="plata off">🎉 Se juega <b>por diversión</b>${ap&&ap.conTerna?" · con terna":""}${extra}</div>`;
  return`<div class="plata">${ap.valor>0?`<span>💰 ${money(ap.valor)} <small>el cartón</small></span>`:""}${ap.valor>0&&!pr.fijo?`<span>🏦 Pozo <b>${money(pr.pozo)}</b>${n?` <small>(${n} ${n===1?"cartón":"cartones"})</small>`:""}</span>`:""}${pr.t?`<span>🎯 Terna <b>${money(pr.terna)}</b></span>`:""}<span>✋ Línea <b>${money(pr.linea)}</b></span><span>🏆 Bingo <b>${money(pr.bingo)}</b></span>${extra}</div>`}
const REPARTOS={no:[[0,30,70],[0,20,80],[0,40,60]],si:[[20,30,50],[15,25,60],[10,30,60]]};
function liveHostSetup(st){
  const ap=Object.assign({valor:500,modo:"pozo",terna:0,linea:30,bingo:70,conTerna:false,juega:true},store.get("bingo.apuesta",{}));
  let emoji=store.get("bingo.emoji",pick(BEMOJIS));
  const draw=()=>{const rep=REPARTOS[ap.conTerna?"si":"no"];if(ap.modo==="pozo"&&!rep.some(r=>r[0]===(ap.conTerna?ap.terna:0)&&r[1]===ap.linea&&r[2]===ap.bingo))[ap.terna,ap.linea,ap.bingo]=rep[0];
    st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🎱 Bingo en vivo</div><h2>Armá la sala</h2></div>
      <div class="box"><div class="h3" style="margin:0 0 8px">🙋 ¿Vos también jugás?</div>
        <div class="seg" id="apJ"><button data-v="1" class="${ap.juega?"on":""}">🎟️ Sí, canto y juego</button><button data-v="0" class="${ap.juega?"":"on"}">📺 Solo canto</button></div>
        <p class="hint" style="text-align:left;margin-top:8px">${ap.juega?"Vas a sacar las bolillas y también marcar tus propios cartones en este celu.":"Ideal si cantás desde la compu o la tele: este equipo solo saca las bolillas."}</p>
        ${ap.juega?`<div style="margin-top:10px">${tqNombreSimple(emoji)}</div>`:""}</div>
      <div class="box"><div class="h3" style="margin:0 0 8px">🎯 ¿Se juega con terna?</div>
        <div class="seg" id="apT"><button data-v="0" class="${ap.conTerna?"":"on"}">Línea y bingo</button><button data-v="1" class="${ap.conTerna?"on":""}">Terna, línea y bingo</button></div>
        <p class="hint" style="text-align:left;margin-top:8px">Terna: 3 números de una misma fila. Línea: la fila entera (5). Bingo: el cartón lleno.</p></div>
      <div class="box"><div class="h3" style="margin:0 0 8px">💰 Cuánto sale cada cartón</div>
        <div class="money"><span>$</span><input class="input" id="apV" inputmode="numeric" value="${ap.valor||""}" placeholder="0"></div>
        <div class="opts" id="apVc" style="justify-content:flex-start;margin-top:10px">${[200,500,1000,2000].map(v=>`<button class="chip ${ap.valor==v?"on":""}" data-v="${v}">${money(v)}</button>`).join("")}<button class="chip ${!ap.valor?"on":""}" data-v="0">🎉 Por diversión</button></div></div>
      <div class="box"><div class="h3" style="margin:0 0 8px">🏆 Cuánto se paga</div>
        <div class="seg" id="apM"><button data-v="pozo" class="${ap.modo==="pozo"?"on":""}">% del pozo</button><button data-v="fijo" class="${ap.modo==="fijo"?"on":""}">Monto fijo</button></div>
        <div id="apP" style="margin-top:12px"></div><p class="hint" id="apEj" style="text-align:left;margin-top:10px"></p></div>
      <p class="hint">La app no maneja plata: solo anota lo que arreglan entre ustedes 😉</p>
      <div class="spacer"></div><div class="cta"><button class="btn" id="apGo">Crear sala →</button></div>`;
    const ej=()=>{const pr=premios(ap,10);$("#apEj").innerHTML=!pr?"Sin plata en juego: ¡a jugar por el honor! 🏅":pr.fijo?`Se paga ${pr.t?`<b>${money(pr.terna)}</b> la terna, `:""}<b>${money(pr.linea)}</b> la línea y <b>${money(pr.bingo)}</b> el bingo.`:`Ejemplo: con 10 cartones el pozo es <b>${money(pr.pozo)}</b> → ${pr.t?`Terna <b>${money(pr.terna)}</b> · `:""}Línea <b>${money(pr.linea)}</b> · Bingo <b>${money(pr.bingo)}</b>.`};
    const panel=()=>{const P=$("#apP");
      if(ap.modo==="pozo"){P.innerHTML=`<div class="opts" style="justify-content:flex-start">${rep.map((r,i)=>`<button class="chip ${r[1]===ap.linea&&r[2]===ap.bingo&&(!ap.conTerna||r[0]===ap.terna)?"on":""}" data-i="${i}">${ap.conTerna?`🎯 ${r[0]}% · `:""}✋ ${r[1]}% · 🏆 ${r[2]}%</button>`).join("")}</div>`;
        P.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{[ap.terna,ap.linea,ap.bingo]=rep[+b.dataset.i];click();panel()})}
      else{const f=(k,l)=>`<label class="lbl">${l}<div class="money"><span>$</span><input class="input" data-k="${k}" inputmode="numeric" value="${ap[k+"F"]||""}" placeholder="0"></div></label>`;
        P.innerHTML=`<div class="${ap.conTerna?"":"row2"}" style="${ap.conTerna?"display:grid;gap:10px":""}">${ap.conTerna?f("terna","🎯 Terna"):""}${f("linea","✋ Línea")}${f("bingo","🏆 Bingo")}</div>`;
        P.querySelectorAll("input").forEach(i=>i.oninput=()=>{ap[i.dataset.k+"F"]=+(i.value.replace(/\D/g,"")||0);ej()})}
      ej()};
    $$("#apJ button").forEach(b=>b.onclick=()=>{ap.juega=b.dataset.v==="1";click();draw()});
    $$("#apT button").forEach(b=>b.onclick=()=>{ap.conTerna=b.dataset.v==="1";[ap.terna,ap.linea,ap.bingo]=REPARTOS[ap.conTerna?"si":"no"][0];click();draw()});
    $$("#je button").forEach(b=>b.onclick=()=>{emoji=b.textContent;click();$$("#je button").forEach(x=>x.classList.toggle("on",x===b))});
    $("#apV").oninput=e=>{ap.valor=+(e.target.value.replace(/\D/g,"")||0);$$("#apVc .chip").forEach(c=>c.classList.toggle("on",+c.dataset.v===ap.valor||(!ap.valor&&c.dataset.v==="0")));ej()};
    $$("#apVc .chip").forEach(c=>c.onclick=()=>{ap.valor=+c.dataset.v;$("#apV").value=ap.valor||"";click();$$("#apVc .chip").forEach(x=>x.classList.toggle("on",x===c));ej()});
    $$("#apM button").forEach(b=>b.onclick=()=>{ap.modo=b.dataset.v;click();draw()});
    $("#apGo").onclick=()=>{let nombre="";
      if(ap.juega){nombre=$("#jn").value.trim();if(!nombre){toast("Poné tu nombre 🙂");$("#jn").focus();return}store.set("bingo.nombre",nombre);store.set("bingo.emoji",emoji)}
      const fijo=ap.modo==="fijo",val=k=>fijo?(ap[k+"F"]||0):(ap[k]||0);
      if(fijo&&!(val("bingo")>0)&&ap.valor>0){toast("Poné cuánto se paga el bingo 🏆");return}
      store.set("bingo.apuesta",ap);click();
      liveHost(st,{valor:ap.valor||0,modo:ap.modo,conTerna:!!ap.conTerna,terna:ap.conTerna?val("terna"):0,linea:val("linea"),bingo:val("bingo")},ap.juega?{nombre,emoji}:null)};
    panel()};
  draw();
}
function tqNombreSimple(emoji){return`<input class="input" id="jn" maxlength="14" placeholder="Tu nombre" value="${esc(store.get("bingo.nombre",S.names[0]||""))}"><div class="emo" id="je">${BEMOJIS.map(e=>`<button class="${e===emoji?"on":""}">${e}</button>`).join("")}</div>`}
const loading=t=>`<div class="spacer"></div><div class="jhead"><div style="font-size:60px" class="spinme">🎱</div><h2>${t}</h2></div><div class="spacer"></div>`;
function cardCode(uid,sala,partida){let h=hashStr(uid+"|"+sala+"|"+partida),s="";for(let i=0;i<6;i++){s+=BABC[h%BABC.length];h=(Math.floor(h/BABC.length)^hashStr(s+uid))>>>0}return s}
function faltan(cards,set){let b=99,l=99;cards.forEach(g=>{const nums=g.flat().filter(Boolean);b=Math.min(b,nums.filter(n=>!set.has(n)).length);g.forEach(r=>{l=Math.min(l,r.filter(n=>n&&!set.has(n)).length)})});return{b,l}}
function flyEmoji(e){const d=document.createElement("div");d.className="fly";d.textContent=e;d.style.left=(10+Math.random()*80)+"vw";d.style.setProperty("--dx",(Math.random()*60-30)+"px");document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function bigNotice(emoji,title,sub,ms=3800){$$(".notice").forEach(x=>x.remove());const a=document.createElement("div");a.className="notice";a.innerHTML=`<div class="ne">${emoji}</div><b>${title}</b>${sub?`<span>${sub}</span>`:""}`;document.body.appendChild(a);setTimeout(()=>a.remove(),ms)}
function loadQR(){return window.qrcode?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
const PREMIO_TXT={terna:"TERNA",linea:"LÍNEA",bingo:"BINGO"};

/* ======================= Mis cartones en juego (lo usan el que canta y los jugadores) ======================= */
// Arma la parte de "mis cartones": marcar a mano, ver qué falta y cantar terna / línea / bingo.
function misCartonesUI({code,F,getCards,marks,mkey,getEstado,getEtapa,getAp,onFalta,onCanto}){
  const ui={};
  ui.html=()=>{const cards=getCards(),ap=getAp()||{};
    if(!cards.length)return`<div class="box" style="text-align:center"><b>👀 No elegiste cartones</b><p class="hint">Esta partida la mirás. En la próxima elegí los tuyos antes de que arranque.</p></div>`;
    return`<div class="mini"><div><div class="k2">Te faltan</div><b id="falta"></b><small id="faltaL"></small></div></div>
      <div class="label">Tocá los números que van saliendo 👆</div>
      ${cards.map(([id,g])=>bCardV(g,id,marks)).join("")}
      <div class="claim ${ap.conTerna?"c3":""}">${ap.conTerna?`<button class="btn ghost" id="cT">🎯 ¡TERNA!</button>`:""}<button class="btn ghost" id="cL">✋ ¡LÍNEA!</button><button class="btn" id="cB">🎉 ¡BINGO!</button></div>`};
  ui.bind=root=>{root.querySelectorAll(".bcard .bc[data-n]").forEach(b=>b.onclick=()=>{const n=+b.dataset.n,on=!marks.has(n);if(on)marks.add(n);else marks.delete(n);store.set(mkey(),[...marks]);
      root.querySelectorAll(`.bc[data-n="${n}"]`).forEach(x=>x.classList.toggle("m",on));tone(on?900:500,.05,"triangle",.1);vib(12);ui.upd()});
    [["cT","terna"],["cL","linea"],["cB","bingo"]].forEach(([i,t])=>{const b=root.querySelector("#"+i);if(b)b.onclick=()=>claim(t)});ui.upd()};
  const claim=tipo=>{const all=new Set(getCards().flatMap(([,g])=>g.flat()).filter(Boolean));
    say("canto_"+tipo);vib([100,50,100,50,200]);["cT","cL","cB"].forEach(i=>{const b=$("#"+i);if(b)b.disabled=true});
    bigNotice(tipo==="bingo"?"🎉":tipo==="terna"?"🎯":"✋",`¡Cantaste ${PREMIO_TXT[tipo]}!`,"Verificando…",3000);onCanto&&onCanto();
    F.push(F.ref(F.db,`salas/${code}/cantos`),{uid:F.uid,tipo,marcas:[...marks].filter(n=>all.has(n)),t:Date.now()}).catch(()=>toast("⚠️ No se pudo mandar el canto. ¿Tenés internet?"))};
  ui.upd=()=>{const cards=getCards();if(!cards.length||!$("#cB"))return;const ss=cards.map(([,g])=>bEstado(g,marks)),f=faltan(cards.map(x=>x[1]),marks),et=getEtapa(),jugando=getEstado()==="jugando";
    onFalta&&onFalta(f);
    if($("#cT"))$("#cT").disabled=!jugando||et!=="terna"||!ss.some(x=>x.ternas);
    $("#cL").disabled=!jugando||et==="bingo"||!ss.some(x=>x.lines);$("#cB").disabled=!jugando||!ss.some(x=>x.full);
    $("#falta").innerHTML=f.b===0?"¡Marcaste todo un cartón! ¡Cantá BINGO!":`<em>${f.b}</em> para BINGO`;
    $("#faltaL").textContent=f.l===0?"¡Tenés una línea marcada!":`y ${f.l} para línea`;
    document.querySelectorAll("#stage .bcard.col").forEach((c,i)=>{const h=c.querySelector(".bhead span:last-child"),x=ss[i];if(!h||!x)return;h.className=x.lines||x.ternas?"ok":"";h.textContent=bLeyenda(x)})};
  return ui}

/* ---------------- EL QUE CANTA (crea la sala; puede jugar también) ---------------- */
async function liveHost(st,ap,yo,resume){ // resume = código de una sala propia para retomarla (se cerró la app)
  const run=RUN;st.innerHTML=loading(resume?"Volviendo a la sala…":"Abriendo la sala…");
  let F;try{F=await fb()}catch(e){return liveError(st,e)}if(run!==RUN)return;
  const {db,ref,set,get,update,onValue,onChildAdded,onDisconnect,query,orderByChild,startAt}=F;
  let code=null,v0=null;
  if(resume){try{v0=(await get(ref(db,"salas/"+resume))).val();if(v0&&v0.host===F.uid){code=resume;ap=v0.apuesta||{};const j=(v0.jugadores||{})[F.uid];yo=j?{nombre:j.nombre,emoji:j.emoji}:null}}catch(e){return liveError(st,e)}
    if(run!==RUN)return;if(!code){mesaBorrar();toast("Esa sala ya no existe");return goHome()}}
  const etapa0=ap.conTerna?"terna":"linea";
  for(let i=0;i<10&&!code;i++){const c=String(1000+Math.random()*9000|0);try{await set(ref(db,"salas/"+c),{host:F.uid,creada:Date.now(),estado:"lobby",partida:1,etapa:etapa0,apuesta:ap});code=c}catch(e){}}
  if(!code)return liveError(st,"No pude crear la sala");
  const room=ref(db,"salas/"+code),R=p=>ref(db,`salas/${code}/${p}`),juega=!!yo;
  if(juega){try{if(v0)await update(R("jugadores/"+F.uid),{online:true});else await set(R("jugadores/"+F.uid),{nombre:yo.nombre,emoji:yo.emoji,cartones:"",online:true,faltan:15,linea:5,t:Date.now(),canta:true})}catch(e){}onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);mesaOnline(F,`salas/${code}/jugadores/${F.uid}`)}
  mesaGuardar({juego:"bingo",rol:"host",code,nombre:yo?yo.nombre:"",emoji:yo?yo.emoji:""});
  let players={},reservas={},called=[],bag=shuffle(Array.from({length:90},(_,i)=>i+1)),estado="lobby",partida=1,etapa=etapa0,auto=false,aUna=new Set(),seenJoin=new Set(),done=new Set(),tab=0,lastF="";
  if(v0){ // retomamos la sala tal cual estaba: bolillas que salieron, etapa, cantos ya verificados
    players=v0.jugadores||{};reservas=v0.reservas||{};called=Object.entries(v0.bolillas||{}).sort((a,b)=>+a[0]-+b[0]).map(x=>x[1]).filter(n=>typeof n==="number");
    const sal=new Set(called);bag=shuffle(Array.from({length:90},(_,i)=>i+1).filter(n=>!sal.has(n)));estado=v0.estado||"lobby";partida=v0.partida||1;etapa=v0.etapa||etapa0;
    done=new Set(Object.keys(v0.resultados||{}));Object.entries(players).forEach(([u,p])=>{seenJoin.add(u);if(p.faltan===1)aUna.add(u+"|"+partida)})}
  const nCart=()=>Object.keys(reservas).length;
  const mkey=()=>`bingo.vivo.${code}.${partida}`;let marks=new Set(store.get(mkey(),[]));
  const myCards=()=>idsOrden(Object.keys(reservas).filter(id=>reservas[id]===F.uid)).map(id=>[id,cartonG(code,id)]);
  const yoUI=juega?misCartonesUI({code,F,getCards:myCards,marks,mkey,getEstado:()=>estado,getEtapa:()=>etapa,getAp:()=>ap,
    onFalta:f=>{const k=f.b+"|"+f.l;if(k!==lastF){lastF=k;update(R("jugadores/"+F.uid),{faltan:f.b,linea:f.l,online:true})}}}):null;
  if(!v0)say("bingo_sala");
  const sched=()=>later(()=>{if(auto)next()},bVel().seg*1000);
  const plist=()=>Object.entries(players).map(([uid,p])=>({uid,...p,nc:Object.values(reservas).filter(u=>u===uid).length})).sort((a,b)=>(a.faltan??99)-(b.faltan??99));
  const chips=()=>plist().map(p=>`<span class="pchip ${p.online===false?"off":""} ${estado==="jugando"&&p.faltan===1?"hot":""}"><i>${esc(p.emoji||"🙂")}</i><b>${esc(p.nombre||"?")}${p.uid===F.uid?" (vos)":""}</b><small>${estado==="jugando"&&p.faltan!=null&&p.nc?(p.faltan===0?"¡lleno!":"faltan "+p.faltan):`🎟️ ${p.nc}`}</small></span>`).join("")||`<span class="hint">Todavía no hay nadie… ¡que escaneen el QR!</span>`;
  const premioTxt=()=>etapa==="terna"?"Se juega la TERNA 🎯":etapa==="linea"?"Se juega la LÍNEA ✋":"Vamos por el BINGO 🏆";
  const drawPicker=()=>{const el=$("#bpk");if(!el)return;el.innerHTML=bPickerHTML(code,tab,reservas,F.uid,players);bPickerBind(el,{setTab:t=>{tab=t;drawPicker()},toggle:id=>bReservar(F,code,reservas,id)})};
  const drawLobby=async()=>{
    st.innerHTML=`<div class="top"><div class="pill live">Sala en vivo</div></div>
      <div class="jhead"><div class="k">🎱 Bingo en vivo${ap.conTerna?" · con terna":""}</div><h2>¡Súmense!</h2><p>Abran La Juntada → Bingo → <b>Unirme a una sala</b> y elijan sus cartones</p></div>
      <div class="qrbox"><div id="qr"></div><div><div class="k2">Código de la sala</div><div class="bigcode" style="font-size:48px">${code}</div></div></div>
      <div id="plataH">${apuestaHTML(ap,nCart())}</div>
      <div class="sech"><b>Jugadores</b><span id="pc">${Object.keys(players).length} · 🎟️ ${nCart()}</span></div><div class="pchips" id="pl">${chips()}</div>
      ${juega?`<div id="bpk"></div>`:""}
      <div class="spacer"></div><div class="cta"><button class="btn" id="go" ${nCart()?"":"disabled"}>${nCart()?"▶ Empezar el bingo":"Esperando que elijan cartones…"}</button></div>`;
    if(juega)drawPicker();
    $("#go").onclick=()=>{if(!nCart())return;click();estado="jugando";etapa=etapa0;marks.clear();store.set(mkey(),[]);
      update(room,{estado,etapa,"apuesta/cartones":nCart(),"apuesta/jugadores":Object.keys(players).length});ap.cartones=nCart();say("bingo_arranca");drawGame()};
    try{await loadQR();const q=qrcode(0,"M");q.addData(`https://jvsystems.com.ar/juegos/?sala=${code}`);q.make();if($("#qr"))$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){if($("#qr"))$("#qr").innerHTML=`<div class="hint">QR no disponible: usen el código</div>`}
  };
  const drawGame=()=>{const set=new Set(called),last=called[called.length-1];
    const ctl=`<div class="row2"><button class="btn ghost sm" id="bAuto" ${estado==="jugando"?"":"disabled"}>${auto?"⏸ Pausar":"▶ Automático"}</button><button class="btn light sm" id="bNext">${estado==="fin"?"🔄 Otra partida":"👥 Jugadores"}</button></div>${bVelHTML()}`;
    const tablero=`<div class="sech"><b>En juego</b><span id="etapaT">${premioTxt()}</span></div><div class="pchips" id="pl">${chips()}</div>
      <div class="h3">Tablero</div><div class="board" id="board">${Array.from({length:90},(_,i)=>`<span class="${set.has(i+1)?"on":""}">${i+1}</span>`).join("")}</div>`;
    st.innerHTML=juega?`<div class="top"><div class="pill live">Sala ${code}</div><div class="pill" id="hn">🎱 ${called.length}/90</div></div>
      <div class="hcant"><div class="ball sm" id="hb"><span>${last||"?"}</span></div><div class="hcol"><div class="callout" id="hco" style="text-align:left">${last?(BCALL[last]||premioTxt()):"¡Sacá la primera!"}</div>
        <button class="btn sm" id="bDraw" ${bag.length&&estado==="jugando"?"":"disabled"}>🎱 Sacar bolilla</button></div></div>
      ${ctl}${apuestaHTML(ap,ap.cartones||nCart())}<div id="mios">${yoUI.html()}</div>
      <details class="offmode"><summary>👥 Jugadores y tablero</summary>${tablero}</details>`
    :`<div class="top"><div class="pill live">Sala ${code}</div><div class="pill" id="hn">🎱 ${called.length}/90</div></div>
      <div class="ball" id="hb"><span>${last||"?"}</span></div>
      <div class="callout" id="hco">${last?(BCALL[last]||"&nbsp;"):"¡Sacá la primera bolilla!"}</div>
      <div class="recent" id="hrec">${called.slice(-6,-1).reverse().map(n=>`<span>${n}</span>`).join("")}</div>
      <button class="btn" id="bDraw" ${bag.length&&estado==="jugando"?"":"disabled"}>🎱 Sacar bolilla</button>${ctl}
      ${apuestaHTML(ap,ap.cartones||nCart())}${tablero}`;
    $("#bDraw").onclick=()=>{auto=false;stopTimers();next()};
    $("#bAuto").onclick=()=>{auto=!auto;click();stopTimers();if(auto)next();$("#bAuto").textContent=auto?"⏸ Pausar":"▶ Automático"};
    $("#bNext").onclick=()=>{click();if(estado==="fin")newGame();else{const d=st.querySelector("details");if(d)d.open=true;$("#pl").scrollIntoView({behavior:"smooth"})}};
    bVelBind(st,()=>{if(auto){stopTimers();sched()}});
    if(juega)yoUI.bind($("#mios"));
  };
  const updBall=roll=>{const last=called[called.length-1];if(!$("#hb"))return;$("#hb span").textContent=last||"?";
    if(roll){const b=$("#hb");b.classList.remove("roll");void b.offsetWidth;b.classList.add("roll")}
    $("#hn").textContent=`🎱 ${called.length}/90`;$("#hco").innerHTML=last?(BCALL[last]||(juega?premioTxt():"&nbsp;")):"";
    if($("#hrec"))$("#hrec").innerHTML=called.slice(-6,-1).reverse().map(n=>`<span>${n}</span>`).join("");
    const bs=$$("#board span");if(last&&bs[last-1])bs[last-1].classList.add("on");
    $("#bDraw").disabled=!bag.length||estado!=="jugando"};
  const next=()=>{if(estado!=="jugando")return;if(!bag.length){auto=false;say("bingo_fin");updBall();return}
    const n=bag.pop(),i=called.length,p0=partida;called.push(n);update(room,{gira:Date.now()}); // los demás ven girar el bolillero
    // la bolilla les llega recién cuando sale por la canaleta, así nadie la ve antes que el que canta
    updBall(true);bolillero(n,{...bVelOpts(),onSale:()=>{if(partida===p0)update(room,{[`bolillas/${i}`]:n,ultima:n})}});if(auto)sched()};
  const newGame=()=>{partida++;called=[];bag=shuffle(Array.from({length:90},(_,i)=>i+1));etapa=etapa0;aUna=new Set();estado="lobby";auto=false;stopTimers();marks.clear();lastF="";
    update(room,{partida,estado,etapa,bolillas:null,ultima:null,cantos:null,resultados:null,linea:null,terna:null,ganador:null});drawLobby()};
  const verify=(id,c)=>{if(done.has(id))return;done.add(id);const p=players[c.uid];if(!p||estado!=="jugando")return;
    const salio=new Set(called),ok=new Set((Array.isArray(c.marcas)?c.marcas:Object.values(c.marcas||{})).map(Number).filter(n=>salio.has(n)));
    const ids=misIds(p.cartones).filter(x=>reservas[x]===c.uid),gs=ids.length?ids.map(x=>cartonG(code,x)):(p.codigo?bCards(p.codigo):[]),ss=gs.map(g=>bEstado(g,ok));
    let res;if(c.tipo==="bingo")res=ss.some(x=>x.full)?"bingo":"falsa";
    else if(c.tipo==="linea")res=etapa==="bingo"?"ya":ss.some(x=>x.lines)?"linea":"falsa";
    else res=etapa!=="terna"?"ya":ss.some(x=>x.ternas)?"terna":"falsa";
    const pr=premios(ap,ap.cartones||nCart()),premio=pr&&pr[res]||0,gana=premio?` · se lleva ${money(premio)} 💰`:"",nom=esc(p.nombre)+(c.uid===F.uid?" (vos)":"");
    const upd={[`resultados/${id}`]:{uid:c.uid,nombre:p.nombre,emoji:p.emoji,tipo:c.tipo,res,premio,t:Date.now()}};
    if(res==="terna"){etapa="linea";upd.etapa=etapa;upd.terna={uid:c.uid,nombre:p.nombre};say("bingo_terna_ok");ding();confetti(70);bigNotice("🎯",`¡Terna para ${nom}!`,p.emoji+gana)}
    else if(res==="linea"){etapa="bingo";upd.etapa=etapa;upd.linea={uid:c.uid,nombre:p.nombre};say("bingo_linea_ok");ding();confetti(90);bigNotice("✔",`¡Línea para ${nom}!`,p.emoji+gana)}
    else if(res==="bingo"){estado="fin";auto=false;stopTimers();upd.estado="fin";upd.ganador={uid:c.uid,nombre:p.nombre,emoji:p.emoji};say("bingo_ok");fanfare();confetti(260);bigNotice("🏆",`¡BINGO de ${nom}!`,p.emoji+gana,6000)}
    else if(res==="ya"){say(c.tipo==="terna"?"bingo_terna_ya":"bingo_linea_ya");bigNotice("✋",`${nom} cantó ${c.tipo==="terna"?"terna":"línea"}`,"pero ya se había cantado")}
    else{say("bingo_falsa");nope();bigNotice("😅",`Falsa alarma de ${nom}`,"¡Seguimos jugando!")}
    update(room,upd);
    if(res==="bingo"&&st.isConnected)drawGame();else{if($("#etapaT"))$("#etapaT").textContent=premioTxt();if(yoUI)yoUI.upd()}};
  LIVE.push(onValue(R("jugadores"),s=>{players=s.val()||{};
    Object.entries(players).forEach(([uid,p])=>{const k=uid+"|"+partida;
      if(!seenJoin.has(uid)){seenJoin.add(uid);if(estado==="lobby"&&uid!==F.uid){say("bingo_jugador");tone(880,.1,"triangle",.12)}}
      if(estado==="jugando"&&p.faltan===1&&!aUna.has(k)){aUna.add(k);say("bingo_a_una");bigNotice("🔥",`¡${esc(p.nombre)} está a una!`,p.emoji)}});
    if($("#pl"))$("#pl").innerHTML=chips();if($("#pc"))$("#pc").textContent=`${Object.keys(players).length} · 🎟️ ${nCart()}`}));
  LIVE.push(onValue(R("reservas"),s=>{reservas=s.val()||{};
    if(juega&&estado==="lobby"){const mine=idsOrden(Object.keys(reservas).filter(id=>reservas[id]===F.uid)).join(",");if(players[F.uid]&&players[F.uid].cartones!==mine)update(R("jugadores/"+F.uid),{cartones:mine})}
    if(estado==="lobby"){drawPicker();if($("#plataH"))$("#plataH").innerHTML=apuestaHTML(ap,nCart());if($("#pl"))$("#pl").innerHTML=chips();if($("#pc"))$("#pc").textContent=`${Object.keys(players).length} · 🎟️ ${nCart()}`;
      if($("#go")){$("#go").disabled=!nCart();$("#go").textContent=nCart()?"▶ Empezar el bingo":"Esperando que elijan cartones…"}}}));
  LIVE.push(onChildAdded(R("cantos"),s=>verify(s.key,s.val()||{})));
  LIVE.push(onChildAdded(query(R("reacciones"),orderByChild("t"),startAt(Date.now())),s=>{const v=s.val();if(v&&v.e){flyEmoji(v.e);tone(1200+Math.random()*400,.04,"sine",.05)}}));
  if(estado==="lobby")drawLobby();else drawGame();
}

/* ---------------- JUGADOR (se une a la sala) ---------------- */
function liveJoin(st){
  const pre=G.salaPreset||"";G.salaPreset="";let emoji=store.get("bingo.emoji",pick(BEMOJIS));
  st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🎟️ Bingo en vivo</div><h2>Unirme a una sala</h2><p>Pedile el código al que canta</p></div>
    <input class="input code" id="jc" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(pre)}" autocomplete="off">
    ${"BarcodeDetector"in window?`<button class="btn ghost sm" id="jscan">📷 Escanear el QR</button>`:""}
    <div class="box"><div class="h3" style="margin:0 0 8px">Tu nombre</div><input class="input" id="jn" maxlength="14" placeholder="Ej: Abuela" value="${esc(store.get("bingo.nombre",S.names[0]||""))}">
      <div class="emo" id="je">${BEMOJIS.map(e=>`<button class="${e===emoji?"on":""}">${e}</button>`).join("")}</div></div>
    <div class="spacer"></div><div class="cta"><button class="btn" id="jgo">Entrar y elegir cartones</button></div>`;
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
  const joined=Date.now(),me=R("jugadores/"+F.uid),v0=snap.val();
  let apuesta=v0.apuesta||null,partida=v0.partida||1,estado=v0.estado||"lobby",etapa=v0.etapa||"linea",reservas=v0.reservas||{},called=[],players=v0.jugadores||{},tab=0,lastF="",lastReact=0,cards=[];
  const mkey=()=>`bingo.vivo.${code}.${partida}`;let marks=new Set(store.get(mkey(),[]));
  const mineIds=()=>idsOrden(Object.keys(reservas).filter(id=>reservas[id]===F.uid));
  const setCards=()=>{cards=mineIds().map(id=>[id,cartonG(code,id)])};setCards();
  try{if((v0.jugadores||{})[F.uid])await update(me,{nombre,emoji,cartones:mineIds().join(","),online:true});else await set(me,{nombre,emoji,cartones:mineIds().join(","),online:true,faltan:15,linea:5,t:Date.now()})}catch(e){toast("⚠️ No pude anotarte en la sala. Salí y volvé a entrar.")}
  onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);
  mesaGuardar({juego:"bingo",rol:"join",code,nombre,emoji});mesaOnline(F,`salas/${code}/jugadores/${F.uid}`);
  called=Object.values(v0.bolillas||{}).filter(n=>typeof n==="number");
  let giraVista=v0.gira||0,bbxEsp=null; // cuando el que canta gira el bolillero, acá también gira hasta que llega la bolilla
  LIVE.push(onValue(R("gira"),s=>{const g=s.val()||0;if(g<=giraVista)return;giraVista=g;if(estado==="jugando")bbxEsp=bolillero(null,{espera:true,corto:true,voz:false})}));
  const nCart=()=>Object.keys(reservas).length;
  const ui=misCartonesUI({code,F,getCards:()=>cards,marks,mkey,getEstado:()=>estado,getEtapa:()=>etapa,getAp:()=>apuesta,
    onFalta:f=>{const k=f.b+"|"+f.l;if(k!==lastF){lastF=k;update(me,{faltan:f.b,linea:f.l,online:true})}}});
  const drawPicker=()=>{const el=$("#bpk");if(!el)return;el.innerHTML=bPickerHTML(code,tab,reservas,F.uid,players);bPickerBind(el,{setTab:t=>{tab=t;drawPicker()},toggle:id=>bReservar(F,code,reservas,id)})};
  const lobby=()=>{
    st.innerHTML=`<div class="top"><div class="pill live">Sala ${code}</div></div>
      <div class="who"><span style="font-size:52px">${esc(emoji)}</span><br>¡Estás adentro, ${esc(nombre)}!<small>Elegí tus cartones mientras arranca 🎱 Ojo: <b>los números los marcás vos</b>.</small></div>
      <div id="plataJ">${apuestaHTML(apuesta,nCart(),apuesta&&apuesta.conTerna?"":"")}</div>
      <div id="bpk"></div>`;drawPicker()};
  const game=()=>{const last=called[called.length-1];
    st.innerHTML=`<div class="top"><div class="pill live">Sala ${code}</div><div class="pill" id="ncount">🎱 ${called.length}</div></div>
      <div class="mini"><div class="ball sm"><span id="lb">${last||"?"}</span></div><div><div class="k2">Última bolilla</div><b id="etapaJ">${etapa==="terna"?"Se juega la TERNA 🎯":etapa==="linea"?"Se juega la LÍNEA ✋":"Vamos por el BINGO 🏆"}</b></div></div>
      <div id="plataJ">${apuestaHTML(apuesta,apuesta&&apuesta.cartones)}</div>
      <div id="mios">${ui.html()}</div>
      <div class="reacts">${REACC.map(e=>`<button>${e}</button>`).join("")}</div>`;
    ui.bind($("#mios"));
    $$(".reacts button").forEach(b=>b.onclick=()=>{if(Date.now()-lastReact<900)return;lastReact=Date.now();push(R("reacciones"),{uid:F.uid,e:b.textContent,t:Date.now()});flyEmoji(b.textContent);vib(10)})};
  LIVE.push(onValue(R("jugadores"),s=>{players=s.val()||{};if(estado==="lobby"&&st.isConnected)drawPicker()}));
  LIVE.push(onValue(R("reservas"),s=>{reservas=s.val()||{};if(estado==="jugando")return;
    const m=mineIds().join(",");if(cards.map(c=>c[0]).join(",")!==m){setCards();update(me,{cartones:m})}
    if(st.isConnected){drawPicker();if($("#plataJ"))$("#plataJ").innerHTML=apuestaHTML(apuesta,nCart())}}));
  LIVE.push(onValue(R("apuesta"),s=>{apuesta=s.val();if($("#plataJ"))$("#plataJ").innerHTML=apuestaHTML(apuesta,estado==="jugando"?apuesta&&apuesta.cartones:nCart())}));
  LIVE.push(onValue(R("etapa"),s=>{etapa=s.val()||"linea";if($("#etapaJ"))$("#etapaJ").textContent=etapa==="terna"?"Se juega la TERNA 🎯":etapa==="linea"?"Se juega la LÍNEA ✋":"Vamos por el BINGO 🏆";ui.upd()}));
  LIVE.push(onValue(R("estado"),s=>{const e=s.val()||"lobby",prev=estado;estado=e;if(e==="jugando"&&prev!=="jugando"){setCards();tone(660,.2,"triangle",.14);game()}else if(e==="lobby")lobby();else ui.upd()}));
  LIVE.push(onValue(R("partida"),s=>{const p=s.val()||1;if(p!==partida){partida=p;marks.clear();store.set(mkey(),[]);lastF="";called=[];bigNotice("🔄","¡Partida nueva!","Podés cambiar tus cartones antes de que arranque");if(estado==="lobby")lobby()}}));
  LIVE.push(onChildAdded(R("bolillas"),s=>{const n=s.val();if(typeof n!=="number"||called.includes(n))return;called.push(n);
    if(estado==="jugando"){if(bbxEsp&&bbxActual&&bbxActual.el===bbxEsp)bbxEsp.sale(n);else bolillero(n,{voz:false,corto:true,giro:250})}bbxEsp=null;
    if(!$("#lb")){if(estado==="jugando")game();return}
    $("#lb").textContent=n;if($("#ncount"))$("#ncount").textContent="🎱 "+called.length;const b=$(".mini .ball");b.classList.remove("roll");void b.offsetWidth;b.classList.add("roll");tone(500,.08,"sine",.08);vib(20)}));
  LIVE.push(onChildAdded(query(R("resultados"),orderByChild("t"),startAt(joined)),s=>{const r=s.val();if(!r)return;const mio=r.uid===F.uid;
    const gana=r.premio?` · ${mio?"te llevás":"se lleva"} ${money(r.premio)} 💰`:"";
    if(r.res==="bingo"){bigNotice("🏆",mio?"¡GANASTE EL BINGO!":`¡BINGO de ${esc(r.nombre)}!`,r.emoji+gana,6500);confetti(mio?300:140);if(mio)fanfare()}
    else if(r.res==="linea"){bigNotice("✔",mio?"¡Tu línea es válida!":`¡Línea para ${esc(r.nombre)}!`,r.emoji+gana);confetti(60)}
    else if(r.res==="terna"){bigNotice("🎯",mio?"¡Tu terna es válida!":`¡Terna para ${esc(r.nombre)}!`,r.emoji+gana);confetti(40)}
    else if(r.res==="falsa"){bigNotice("😅",mio?"Falsa alarma… ¡marcaste uno que no salió!":`Falsa alarma de ${esc(r.nombre)}`,"¡Seguimos!");if(mio)ui.upd()}
    else if(r.res==="ya"&&mio){bigNotice("✋",`La ${r.tipo==="terna"?"terna":"línea"} ya se cantó`,"Ahora vamos por lo que sigue");ui.upd()}}));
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
  (async function loop(){while(on){try{const r=await det.detect(v);const t=r[0]&&r[0].rawValue;const m=t&&(t.match(/(?:sala|truco|contra|conoce)=(\d{4})/)||t.match(/^(\d{4})$/));if(m){end();onCode(m[1]);return}}catch(e){}await wait(250)}})();
}

/* ---------------- Estilos del selector de cartones ---------------- */
(function(){const el=document.createElement("style");el.textContent=`
.bcard.col::before{background:var(--bcc)}
.bpick{display:flex;flex-direction:column;gap:10px}
.bpick-h{display:flex;justify-content:space-between;align-items:baseline}.bpick-h b{font:800 19px var(--disp)}.bpick-h span{font:800 13px var(--disp);color:var(--accent2)}
.bcols{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 2px}
.bcolb{flex:none;display:flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--glass);color:var(--text);border-radius:99px;padding:8px 12px;font-weight:800;font-size:13.5px}
.bcolb i{width:12px;height:12px;border-radius:50%;background:var(--bcc)}
.bcolb.on{background:var(--bcc);border-color:var(--bcc);color:#fff}.bcolb.on i{background:#fff}
.bminis{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bmini{background:#fff;color:var(--ink);border:0;border-top:6px solid var(--bcc);border-radius:10px;padding:5px 5px 6px;text-align:left;position:relative;transition:transform .12s,box-shadow .15s}
.bmini:active{transform:scale(.97)}
.bmh{display:flex;justify-content:space-between;align-items:baseline;margin:0 2px 4px;gap:4px}.bmh b{font:800 12px var(--disp)}.bmh span{font-size:10px;font-weight:800;color:#64748b;white-space:nowrap}
.bmg{display:grid;grid-template-columns:repeat(9,1fr);gap:1px}
.bmg span{font:700 9.5px/1 var(--disp);text-align:center;padding:3px 0;background:#f1f5f9;border-radius:2px;min-height:14px}
.bmini.mio{box-shadow:0 0 0 3px var(--bcc),0 10px 20px -10px #000}.bmini.mio .bmh span{color:#059669}
.bmini.ocu{opacity:.38}
.bmine{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px}
.bmine span{background:var(--bcc);color:#fff;border-radius:99px;padding:4px 10px;font-weight:800;font-size:12px}
.claim.c3{grid-template-columns:1fr 1fr 1.15fr}.claim.c3 .btn{padding:15px 6px;font-size:15.5px}
.hcant{display:flex;align-items:center;gap:14px;background:var(--glass);border:1px solid var(--line);border-radius:22px;padding:10px 14px}
.hcol{flex:1;display:flex;flex-direction:column;gap:8px;min-width:0}
`;document.head.appendChild(el)})();

/* ---------------- Enganche con el Bingo y con el link ?sala= ---------------- */
const _bingoBase=bingo;
bingo=function(st){if(G.bingoRole==="host")return liveHostSetup(st);if(G.bingoRole==="join")return liveJoin(st);return _bingoBase(st)};
(function(){const sala=new URLSearchParams(location.search).get("sala");if(!/^\d{4}$/.test(sala||""))return;
  if(!STANDALONE){const p=document.querySelector(".gnote");if(p)p.innerHTML=`🎱 <b>Te invitaron a la sala ${sala}.</b> Instalá la app, abrila y entrá a <b>Bingo → Unirme a una sala</b> con el código <b>${sala}</b>.`;return}
  setTimeout(()=>{G.salaPreset=sala;G.bingoRole="join";G.id="bingo";setColor(GAMES.bingo.color);startGame()},300)})();
