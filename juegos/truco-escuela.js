/* La Juntada · ESCUELA DE TRUCO — Juance enseña a jugar paso a paso, con pruebas en cada lección,
   un examen final con diploma y una partida de práctica donde Juance te va soplando qué conviene. */

// <FRASES> (Juance enseña; las graba voz/generar_voces.py)
const TQE_FRASES={
  esc_hola:"¡Bienvenido a la Escuela de Truco! Acá te enseño todo, paso a paso. Elegí por dónde arrancar.",
  esc_mazo_1:"El truco se juega con la baraja española de cuarenta cartas. Sin ochos, sin nueves y sin comodines.",
  esc_mazo_2:"Hay cuatro palos: espada, basto, oro y copa. Cada palo va del uno al siete, y después vienen la sota, el caballo y el rey.",
  esc_mano_1:"A cada uno le tocan tres cartas. En cada vuelta, todos tiran una: eso es una baza, y se la lleva la carta más brava.",
  esc_mano_2:"La mano la gana el que se lleva dos de las tres bazas. A veces con dos alcanza y ni se juega la tercera.",
  esc_mano_3:"Si las dos cartas valen lo mismo, la baza es parda: un empate. Si la primera es parda, gana el que se lleve la segunda. Y si empatan todo, gana el que es mano, el que tiró primero.",
  esc_valor_1:"Ojo, que acá el número no manda. Las cuatro más bravas son: el ancho de espada, el ancho de basto, el siete de espada y el siete de oro.",
  esc_valor_2:"Después vienen los tres, los dos, y los anchos falsos, el uno de oro y el de copa. Más abajo, el rey, el caballo y la sota.",
  esc_valor_3:"Y al fondo, los sietes falsos, los seis, los cincos, y el cuatro, que es la más pobre del mazo. Acá tenés la escalera entera.",
  esc_envido_1:"El envido es otra pelea aparte, por los puntos de tus cartas. Se canta en la primera baza, antes de tirar tu carta.",
  esc_envido_2:"Si tenés dos cartas del mismo palo, sumás veinte, más los números de esas dos. La sota, el caballo y el rey valen cero.",
  esc_envido_3:"Si no tenés dos del mismo palo, tu envido es tu carta más alta, sin contar las figuras. Y si empatan, gana el que es mano.",
  esc_cantos_1:"Envido vale dos. Real envido vale tres. Y falta envido vale lo que le falta al que va ganando para terminar el partido.",
  esc_cantos_2:"Se pueden ir sumando: envido, envido, son cuatro; envido y real envido, cinco. Al que le cantan dice quiero, o no quiero.",
  esc_cantos_3:"Si dicen no quiero, el que cantó se lleva un punto. Y si ya venían subiendo, se lleva lo que valía antes del último canto.",
  esc_truco_1:"Si nadie canta nada, la mano vale un punto. Si cantás truco y te lo quieren, vale dos.",
  esc_truco_2:"El que dijo quiero puede subir: retruco vale tres, y vale cuatro, cuatro. Solo puede subir el que quiso.",
  esc_truco_3:"Si no te lo quieren, ganás lo que valía antes: truco no querido, un punto; retruco no querido, dos. Y si tus cartas son malas, te podés ir al mazo.",
  esc_truco_4:"Un secreto: el envido está primero. Si te cantan truco en la primera baza, todavía podés contestar con envido.",
  esc_flor_1:"La flor es tener las tres cartas del mismo palo. Solo cuenta si antes de empezar arreglaron jugar con flor.",
  esc_flor_2:"Si tenés flor, la cantás y te llevás tres puntos, y ya no hay envido. Si el otro también tiene, puede cantar contra flor, y ahí se pelean.",
  esc_partido_1:"Se juega a quince o a treinta. A treinta, los primeros quince son las malas, y los otros quince, las buenas.",
  esc_partido_2:"Los puntos se anotan con palitos: cuatro hacen un cuadradito, y el quinto lo cruza.",
  esc_partido_3:"Y si juegan en parejas, se pasan señas a escondidas: las cejas son el ancho de espada, el guiño el de basto, y así. ¡Que no te vea el rival!",
  esc_prueba:["¡A ver cuánto aprendiste! Vamos con la prueba.","Ahora, la prueba. Tranquilo, que no hay apuro."],
  esc_ok:["¡Eso, paisano!","¡Muy bien!","¡Tal cual!","¡Así se hace!"],
  esc_no:["Casi, casi. Mirá bien.","No, paisano. Fijate la explicación.","Uy, esa no era."],
  esc_aprobo:["¡Aprobaste! Ya sabés más que mi compadre.","¡Muy bien! Lección aprendida."],
  esc_repasar:"Te faltó poquito. Repasá y probá de nuevo, que no hay apuro.",
  esc_examen:"Llegó el examen final. Ocho preguntas de todo un poco. ¡Suerte, paisano!",
  esc_diploma:"¡Felicitaciones! Ya sos truquero recibido. ¡Ahora a jugar contra Juance!",
  esc_practica:"Juguemos una de práctica. Yo te voy soplando qué conviene hacer."};
// </FRASES>

const ESC_PALO={e:"espada",b:"basto",o:"oro",c:"copa"},ESC_PALOS=["Espada","Basto","Oro","Copa"];
const escVal=c=>tqN(c)>=10?0:tqN(c);
function escNom(cd){if(cd==="1e")return"ancho de espada";if(cd==="1b")return"ancho de basto";const n=tqN(cd);return({1:"uno",10:"sota",11:"caballo",12:"rey"}[n]||n)+" de "+ESC_PALO[tqP(cd)]}
const escEl=cd=>(tqN(cd)===10?"la ":"el ")+escNom(cd),escAl=cd=>tqN(cd)===10?"a la "+escNom(cd):"al "+escNom(cd),escMay=s=>s[0].toUpperCase()+s.slice(1);
const ESC_FALSA=cd=>cd==="7b"||cd==="7c"?" (es un siete falso)":cd==="1o"||cd==="1c"?" (es un ancho falso)":"";
const escRnd=a=>a[Math.random()*a.length|0];
function escMano(par){const m=tqMezclar(tqMazo());if(!par)return m.slice(0,3);const p=escRnd(TQ_PALOS),mis=m.filter(c=>tqP(c)===p),otras=m.filter(c=>tqP(c)!==p);return tqMezclar([mis[0],mis[1],otras[0]])}
function escJ(key,conVoz=true){const v=TQE_FRASES[key];if(v==null)return"";let k=key,txt=v;if(Array.isArray(v)){const i=Math.random()*v.length|0;k=key+"__"+(i+1);txt=v[i]}if(conVoz)say(k);return txt}
const escCartas=(cs,cls="sm")=>`<div class="esc-cartas">${cs.map(c=>tqCard(c,cls)).join("")}</div>`;
const ESC_ESCALERA=[["1e"],["1b"],["7e"],["7o"],["3e","3b","3o","3c"],["2e","2b","2o","2c"],["1o","1c"],["12e","12b","12o","12c"],["11e","11b","11o","11c"],["10e","10b","10o","10c"],["7b","7c"],["6e","6b","6o","6c"],["5e","5b","5o","5c"],["4e","4b","4o","4c"]];
const ESC_ESC_NOM=["Ancho de espada","Ancho de basto","7 de espada","7 de oro","Los tres","Los dos","Anchos falsos","Los reyes","Los caballos","Las sotas","Sietes falsos","Los seis","Los cincos","Los cuatros"];
const escEscalera=(desde,hasta,cls="xs")=>`<div class="esc-esc">${ESC_ESCALERA.slice(desde,hasta).map((f,i)=>`<div class="esc-esc-f"><em>${desde+i+1}º</em>${f.map(c=>tqCard(c,cls)).join("")}<small>${ESC_ESC_NOM[desde+i]}</small></div>`).join("")}</div>`;

/* ---------- Preguntas ---------- */
// t = pregunta de texto: la primera opción es la correcta (se mezclan al mostrar)
const escT=(q,ops,exp,vis="")=>({q,vis,ops:ops.map(h=>({h})),ok:0,exp});
function escMezclar(p){const idx=tqMezclar(p.ops.map((_,i)=>i));return{...p,ops:idx.map(i=>p.ops[i]),ok:idx.indexOf(p.ok)}}
function qPalo(){const cd=escRnd(tqMazo());return{q:"¿De qué palo es esta carta?",vis:escCartas([cd],""),ops:ESC_PALOS.map(h=>({h})),ok:TQ_PALOS.indexOf(tqP(cd)),exp:`Es ${escEl(cd)}.`}}
function qFigura(){const n=escRnd([10,11,12]),cd=n+escRnd(TQ_PALOS);return{q:"¿Cómo se llama esta carta?",vis:escCartas([cd],""),ops:["Sota","Caballo","Rey","As"].map(h=>({h})),ok:n-10,exp:"La sota es el 10, el caballo el 11 y el rey el 12."}}
function qMata(parda){const m=tqMazo();let a,b;
  if(parda){const f=escRnd(ESC_ESCALERA.filter(f=>f.length>1)),x=tqMezclar(f);a=x[0];b=x[1]}
  else{do{a=escRnd(m);b=escRnd(m)}while(tqRank(a)===tqRank(b))}
  const ra=tqRank(a),rb=tqRank(b),ok=ra===rb?2:ra>rb?0:1,g=ra>rb?a:b,p=ra>rb?b:a;
  return{q:"¿Qué carta gana la baza?",vis:"",cartas:true,ops:[{h:tqCard(a,""),c:1},{h:tqCard(b,""),c:1},{h:"🤝 Parda"}],ok,
    exp:ok===2?`${escMay(escEl(a))} y ${escEl(b)} valen lo mismo: es parda.`:`${escMay(escEl(g))}${ESC_FALSA(g)} le gana ${escAl(p)}${ESC_FALSA(p)}.`}}
function escTantoExp(h){let best=null;
  TQ_PALOS.forEach(p=>{const cs=h.filter(c=>tqP(c)===p).sort((x,y)=>escVal(y)-escVal(x));if(cs.length>=2){const v=20+escVal(cs[0])+escVal(cs[1]);if(!best||v>best.v)best={v,cs}}});
  if(best){const [x,y]=best.cs,fig=[x,y].some(c=>tqN(c)>=10);return`${escMay(escEl(x))} y ${escEl(y)} son del mismo palo: 20 + ${escVal(x)} + ${escVal(y)} = ${best.v}.${fig?" (Las figuras valen 0.)":""}`}
  return`No hay dos del mismo palo: vale la carta más alta${h.some(c=>tqN(c)>=10)?", y las figuras valen 0":""}. Son ${tqTanto(h)}.`}
function qTanto(){const h=escMano(Math.random()<.7),t=tqTanto(h),s=new Set([t]);
  const cara=c=>tqN(c);let mal=0;TQ_PALOS.forEach(p=>{const v=h.filter(c=>tqP(c)===p).map(cara).sort((a,b)=>b-a);if(v.length>=2)mal=Math.max(mal,20+v[0]+v[1])}); // error típico: contar las figuras
  [mal,t>=20?t-20:t+20,t+1,t-1,t+2,t-2,t+3].forEach(x=>{if(s.size<4&&x>=0&&x<=40)s.add(x)});
  const ops=tqMezclar([...s]);return{q:"¿Cuánto tiene de envido?",vis:escCartas(h),ops:ops.map(x=>({h:String(x)})),ok:ops.indexOf(t),exp:escTantoExp(h)}}
function qFlor(){const si=Math.random()<.5;let h;if(si){const p=escRnd(TQ_PALOS);h=tqMezclar(tqMazo().filter(c=>tqP(c)===p)).slice(0,3)}else h=escMano(true);
  return{q:"¿Tiene flor?",vis:escCartas(h),ops:[{h:"🌼 Sí, tiene flor"},{h:"No"}],ok:si?0:1,exp:si?`Las tres son de ${ESC_PALO[tqP(h[0])]}: ¡es flor!`:"Para la flor tienen que ser las tres del mismo palo."}}

const ESC_TXT={
  mazo40:escT("¿Cuántas cartas tiene el mazo del truco?",["40","48","50","52"],"Son 40: se sacan los ochos, los nueves y los comodines."),
  m1:escT("Ganaste la primera baza y la segunda. ¿Qué pasa?",["Ganaste la mano","Hay que jugar la tercera","Es parda"],"Con dos bazas ya ganaste la mano: la tercera ni se juega."),
  m2:escT("La primera fue parda y la segunda la ganó el otro. ¿Quién gana la mano?",["El otro","Vos","Se juega la tercera"],"Si la primera es parda, gana el que se lleva la segunda."),
  m3:escT("Ganaste la primera y perdiste la segunda. ¿Qué pasa?",["Se juega la tercera","Ganaste la mano","Perdiste la mano"],"Van uno a uno: la tercera baza define."),
  m4:escT("Las tres bazas fueron pardas y vos sos mano. ¿Quién gana?",["Vos, por ser mano","El otro","Nadie, se reparte de nuevo"],"Si empatan todo, gana el que es mano."),
  m5:escT("¿Cuántas cartas te tocan en cada mano?",["3","4","5","7"],"Tres cartas a cada uno."),
  v1:escT("¿Cuál es la carta más brava del truco?",["El ancho de espada","El ancho de basto","El 7 de oro","El rey de espada"],"El ancho de espada, «el macho», le gana a todas."),
  c1:escT("Te cantan envido, decís quiero y ganás. ¿Cuántos puntos te llevás?",["2","1","3","4"],"El envido querido vale 2."),
  c2:escT("Cantan envido y después real envido, y se quiere. ¿Cuánto vale?",["5","3","4","6"],"Envido (2) + real envido (3) = 5."),
  c3:escT("Te cantan envido y decís no quiero. ¿Qué pasa?",["El otro se lleva 1 punto","El otro se lleva 2","No pasa nada"],"Envido no querido: 1 punto para el que cantó."),
  c4:escT("¿Cuándo se puede cantar el envido?",["En la primera baza, antes de tirar","En cualquier momento","Solo en la última baza"],"El envido se canta en la primera baza, antes de tirar tu carta."),
  c5:escT("Los dos tienen 28 de envido. ¿Quién gana?",["El que es mano","El que cantó","Nadie"],"En el envido, si empatan, gana el que es mano."),
  c6:escT("Tenés 7 y 5 de espada y un rey de copa. ¿Cuánto tenés?",["32","12","25","22"],"7 y 5 de espada son del mismo palo: 20 + 7 + 5 = 32.",escCartas(["7e","5e","12c"])),
  t1:escT("Cantás truco, te dicen quiero y ganás la mano. ¿Cuántos puntos?",["2","1","3","4"],"El truco querido vale 2."),
  t2:escT("Cantás retruco y te dicen no quiero. ¿Cuántos puntos te llevás?",["2","3","1","4"],"Retruco no querido: te llevás lo que valía el truco, 2."),
  t3:escT("¿Quién puede cantar retruco?",["El que dijo quiero al truco","El que cantó truco","Cualquiera"],"Solo puede subir el que quiso."),
  t4:escT("Te vas al mazo y nadie cantó nada. ¿Qué pasa?",["El otro se lleva 1 punto","El otro se lleva 2","Nadie suma"],"Sin cantos, la mano vale 1: se lo lleva el otro."),
  t5:escT("¿Cuánto vale el vale cuatro querido?",["4","3","5","2"],"Vale cuatro: 4 puntos."),
  t6:escT("En la primera baza te cantan truco. ¿Podés cantar envido?",["Sí, el envido está primero","No, ya es tarde","Solo si tenés flor"],"El envido está primero: podés contestar el truco con envido."),
  f1:escT("¿Cuánto vale la flor?",["3","2","4","1"],"La flor vale 3 puntos."),
  p1:escT("Juegan a 30 y tenés 18 puntos. ¿Dónde estás?",["En las buenas","En las malas","Ya ganaste"],"A 30: hasta 15 son las malas, después las buenas."),
  p2:escT("¿Cuántos puntos hay en un cuadradito cruzado de palitos?",["5","4","6","10"],"Cuatro palitos hacen el cuadradito y el quinto lo cruza: 5."),
  p3:escT("Tu compañero levanta las cejas. ¿Qué te dice?",["Tengo el ancho de espada","Tengo el ancho de basto","No tengo nada"],"Las cejas son el ancho de espada."),
  p4:escT("Tu compañero te guiña el ojo. ¿Qué tiene?",["El ancho de basto","El 7 de oro","Flor"],"El guiño es el ancho de basto.")};
const escTx=k=>()=>ESC_TXT[k];

/* ---------- Lecciones ---------- */
const ESC=[
  {id:"mazo",e:"🎴",ic:()=>tqNaipe("1o"),t:"El mazo",d:"Las 40 cartas y sus palos",vis:[
    ()=>escCartas(["1e","1b","1o","1c"],""),
    ()=>`<div class="esc-palos">${TQ_PALOS.map((p,i)=>`<div>${tqCard("1"+p,"sm")}<small>${ESC_PALOS[i]}</small></div>`).join("")}</div><div class="esc-palos">${[10,11,12].map(n=>`<div>${tqCard(n+"o","sm")}<small>${{10:"Sota (10)",11:"Caballo (11)",12:"Rey (12)"}[n]}</small></div>`).join("")}</div>`],
    prueba:()=>[qPalo(),qFigura(),qPalo(),escTx("mazo40")()]},
  {id:"mano",e:"✋",t:"Cómo se gana una mano",d:"Las tres bazas y las pardas",vis:[
    ()=>`<div class="esc-duelo"><div><small>Vos</small>${tqCard("3e","sm won")}</div><b>vs</b><div><small>Juance</small>${tqCard("12o","sm")}</div></div><p class="esc-nota">El 3 le gana al rey: la baza es tuya ✔</p>`,
    ()=>`<div class="esc-bazas"><span class="ok">1ª ✔ tuya</span><span class="ok">2ª ✔ tuya</span><span>3ª · ni se juega</span></div><p class="esc-nota">Dos de tres: ¡la mano es tuya!</p>`,
    ()=>`<div class="esc-duelo"><div><small>Vos</small>${tqCard("3o","sm")}</div><b>=</b><div><small>Juance</small>${tqCard("3c","sm")}</div></div><p class="esc-nota">Dos tres valen lo mismo: ¡parda! 🤝</p>`],
    prueba:()=>["m1","m2","m3","m4","m5"].map(k=>ESC_TXT[k])},
  {id:"valor",e:"⚔️",t:"Qué carta mata a cuál",d:"La escalera de las cartas",vis:[
    ()=>`<div class="esc-top4">${[["1e","Ancho de espada","el macho"],["1b","Ancho de basto","la hembra"],["7e","Siete de espada",""],["7o","Siete de oro",""]].map(([c,n,a],i)=>`<div>${tqCard(c,"sm")}<b>${i+1}º</b><small>${n}${a?`<br><i>${a}</i>`:""}</small></div>`).join("")}</div>`,
    ()=>escEscalera(4,10),()=>escEscalera(0,14)],
    prueba:()=>[qMata(),qMata(),qMata(true),qMata(),qMata(),ESC_TXT.v1]},
  {id:"envido",e:"🗣️",t:"El envido",d:"Cómo contar tus puntos",vis:[
    ()=>`<div class="esc-nota big">🗣️ ¡Envido!</div><p class="esc-nota">Es una pelea aparte: no importa quién gane las bazas.</p>`,
    ()=>`${escCartas(["7e","6e","4b"])}<p class="esc-nota">7 y 6 de espada: 20 + 7 + 6 = <b>33</b> (lo máximo)</p>${escCartas(["12o","5o","3c"])}<p class="esc-nota">Rey y 5 de oro: 20 + 0 + 5 = <b>25</b></p>`,
    ()=>`${escCartas(["7o","3b","11c"])}<p class="esc-nota">Ninguno del mismo palo: vale el más alto, <b>7</b></p>`],
    prueba:()=>[qTanto(),qTanto(),qTanto(),qTanto(),ESC_TXT.c6]},
  {id:"cantos",e:"💬",t:"Cantar el envido",d:"Envido, real envido y falta",vis:[
    ()=>`<div class="esc-tabla"><div><b>Envido</b><em>2</em></div><div><b>Real envido</b><em>3</em></div><div><b>Falta envido</b><em>lo que falta</em></div></div>`,
    ()=>`<div class="esc-tabla"><div><b>Envido + envido</b><em>4</em></div><div><b>Envido + real envido</b><em>5</em></div><div><b>Quiero / No quiero</b><em>¿?</em></div></div>`,
    ()=>`<div class="esc-tabla"><div><b>Envido no querido</b><em>1</em></div><div><b>Envido, envido, no quiero</b><em>2</em></div></div>`],
    prueba:()=>["c1","c2","c3","c4","c5"].map(k=>ESC_TXT[k])},
  {id:"truco",e:"🔥",t:"El truco",d:"Truco, retruco y vale cuatro",vis:[
    ()=>`<div class="esc-tabla"><div><b>Sin cantar</b><em>1</em></div><div><b>¡Truco!</b><em>2</em></div></div>`,
    ()=>`<div class="esc-tabla"><div><b>¡Truco!</b><em>2</em></div><div><b>¡Quiero retruco!</b><em>3</em></div><div><b>¡Quiero vale cuatro!</b><em>4</em></div></div>`,
    ()=>`<div class="esc-tabla"><div><b>Truco no querido</b><em>1</em></div><div><b>Retruco no querido</b><em>2</em></div><div><b>Vale cuatro no querido</b><em>3</em></div><div><b>Me voy al mazo</b><em>🏳️</em></div></div>`,
    ()=>`<div class="esc-nota big">«¡El envido está primero!»</div>`],
    prueba:()=>["t1","t2","t3","t4","t5","t6"].map(k=>ESC_TXT[k])},
  {id:"flor",e:"🌼",t:"La flor",d:"Solo si la arreglan antes",vis:[
    ()=>`${escCartas(["7c","4c","11c"])}<p class="esc-nota">Las tres de copa: ¡flor! 🌼</p>`,
    ()=>`<div class="esc-tabla"><div><b>¡Flor!</b><em>3</em></div><div><b>¡Contra flor!</b><em>la pelean</em></div><div><b>Con flor me achico</b><em>🏳️</em></div></div>`],
    prueba:()=>[qFlor(),qFlor(),qFlor(),ESC_TXT.f1]},
  {id:"partido",e:"🏆",t:"El partido y las señas",d:"A 15 o a 30, palitos y señas",vis:[
    ()=>`<div class="esc-tabla"><div><b>A 15</b><em>rapidito</em></div><div><b>A 30: malas</b><em>0 a 15</em></div><div><b>A 30: buenas</b><em>15 a 30</em></div></div>`,
    ()=>`<div class="esc-palitos">${anPalitos(8,15,-1)}</div><p class="esc-nota">Acá hay 8 puntos: un cuadradito cruzado (5) y 3 palitos.</p>`,
    ()=>`<div class="tq-senas esc-senas">${TQ_SENAS.slice(0,6).map(x=>`<div class="esc-sena"><span>${x.e}</span><div><b>${x.g}</b><small>${x.c}</small></div></div>`).join("")}</div>`],
    prueba:()=>["p1","p2","p3","p4"].map(k=>ESC_TXT[k])}];
const escExamen=()=>tqMezclar([qMata(),qMata(),qMata(true),qTanto(),qTanto(),qFlor(),ESC_TXT[escRnd(["c1","c2","c3","c5"])],ESC_TXT[escRnd(["t1","t2","t3","t4","t6"])]]);

(function(){const st=document.createElement("style");st.textContent=`
.esc-j{display:flex;align-items:flex-end;gap:8px}.esc-j .juance{width:64px;height:64px;flex:none;filter:drop-shadow(0 8px 14px rgba(0,0,0,.5))}
.esc-j p{margin:0;flex:1;position:relative;background:#fff8e6;color:#2a1a10;border-radius:16px 16px 16px 4px;padding:10px 12px;font:700 15px/1.35 var(--disp);border:2px solid #c9a24a;box-shadow:0 10px 20px -12px #000}
.esc-j p button{float:right;margin:-4px -4px 0 6px;border:0;background:transparent;font-size:18px;padding:2px}
.esc-vis{display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 0}
.esc-cartas{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.esc-cartas .tcard:not(.sm){width:78px;height:117px}
.esc-palos{display:flex;gap:10px;justify-content:center}.esc-palos>div,.esc-top4>div{display:flex;flex-direction:column;align-items:center;gap:4px}
.esc-palos small,.esc-top4 small{font:800 12px var(--disp);color:#f0d9b0;text-align:center}.esc-top4 small i{font-weight:600;color:#d9c39b}
.esc-top4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:100%}.esc-top4 b{font:400 18px 'Rye',Georgia,serif;color:#f6d77a}
.esc-duelo{display:flex;align-items:center;gap:14px}.esc-duelo>div{display:flex;flex-direction:column;align-items:center;gap:4px}.esc-duelo small{font-weight:800;color:#f0d9b0}.esc-duelo>b{font:400 24px 'Rye',Georgia,serif;color:#f6d77a}
.esc-nota{margin:0;text-align:center;color:#f3e2bf;font-weight:700}.esc-nota.big{font:400 26px 'Rye',Georgia,serif;color:#f6d77a;text-shadow:0 3px 0 #2a1608}
.esc-bazas{display:flex;gap:6px}.esc-bazas span{background:rgba(20,10,4,.5);border:1px solid #8a6238;border-radius:10px;padding:8px 10px;font-weight:800;color:#d9c39b;font-size:13px}.esc-bazas span.ok{border-color:#65a30d;color:#bef264}
.esc-esc{display:flex;flex-direction:column;gap:3px;width:100%}.esc-esc-f{display:flex;align-items:center;gap:4px;background:rgba(20,10,4,.35);border-radius:8px;padding:2px 6px}
.esc-esc-f small{margin-left:auto;font:800 12px var(--disp);color:#f0d9b0;text-align:right}.esc-esc-f em{font:400 15px 'Rye',Georgia,serif;font-style:normal;color:#f6d77a;width:34px}
.tcard.xs{width:30px;height:45px;border-radius:4px;box-shadow:0 4px 6px -3px #000}
.esc-tabla{display:flex;flex-direction:column;gap:6px;width:100%}.esc-tabla>div{display:flex;align-items:center;justify-content:space-between;gap:10px;background:rgba(20,10,4,.45);border:1px solid #8a6238;border-radius:12px;padding:10px 14px}
.esc-tabla b{font:400 18px 'Rye',Georgia,serif;color:#f6d77a}.esc-tabla em{font:800 20px var(--disp);font-style:normal;color:#fff3d6}
.esc-palitos{height:200px;display:flex;justify-content:center}.esc-palitos svg{height:100%}
.esc-sena{display:flex;align-items:center;gap:8px;background:rgba(20,10,4,.45);border:1px solid #8a6238;border-radius:12px;padding:8px;color:#f3e2bf}.esc-sena span{font-size:28px}.esc-sena b{display:block;font-size:12.5px;color:#f6d77a}.esc-sena small{font-size:11px;color:#d9c39b}
.esc-pasos{display:flex;gap:5px;justify-content:center}.esc-pasos i{width:9px;height:9px;border-radius:50%;background:rgba(246,215,122,.3)}.esc-pasos i.on{background:#f6d77a}
.esc-q{font:400 21px/1.2 'Rye',Georgia,serif;color:#f6d77a;text-align:center;margin:0;text-shadow:0 2px 0 #2a1608}
.esc-ops{display:grid;gap:8px}.esc-ops.cartas{grid-template-columns:1fr 1fr}.esc-ops.cartas .esc-op:last-child{grid-column:1/-1}
.esc-op{border:2px solid #c9a24a;border-radius:16px;padding:13px;background:linear-gradient(#f5ead0,#e4d2aa);color:#3a2414;font:800 17px var(--disp);box-shadow:0 10px 18px -10px #000;transition:transform .12s,opacity .2s}
.esc-op.c{background:rgba(20,10,4,.35);display:flex;justify-content:center;padding:10px}.esc-op.c .tcard{width:84px;height:126px}
.esc-op:active{transform:scale(.97)}.esc-op.ok{border-color:#22c55e;box-shadow:0 0 0 3px #22c55e,0 0 26px rgba(34,197,94,.55)}.esc-op.ko{border-color:#ef4444;box-shadow:0 0 0 3px #ef4444}.esc-op.off{opacity:.45}
.esc-exp{background:#fff8e6;color:#2a1a10;border-radius:14px;padding:10px 12px;font-weight:700;border-left:6px solid var(--ec,#22c55e);animation:pop .3s}
.esc-prog{height:8px;border-radius:5px;background:rgba(20,10,4,.5);overflow:hidden}.esc-prog i{display:block;height:100%;background:linear-gradient(90deg,#c9a24a,#f6d77a)}
.esc-lec .role2>span .naipe{width:36px;transform:rotate(-8deg)}.esc-lec .role2 small b{color:#bef264}.esc-lec .role2.hecha{border-color:#65a30d}
.esc-diploma{background:linear-gradient(#f7eed5,#e8d4a6);color:#3a2414;border:6px double #8a6238;border-radius:10px;padding:18px 14px;text-align:center;box-shadow:0 20px 40px -18px #000}
.esc-diploma h3{font:400 26px 'Rye',Georgia,serif;margin:4px 0;color:#7a1f12}.esc-diploma b{font:400 30px 'Rye',Georgia,serif;display:block;margin:8px 0}.esc-diploma .juance{width:80px;height:80px;margin:0 auto}
.tq-ayuda{background:#fff8e6;color:#2a1a10;border:2px dashed #c9a24a;border-radius:12px;padding:7px 10px;font:700 13.5px/1.3 var(--disp);margin:2px 0}`;document.head.appendChild(st)})();

/* ---------- Pantallas ---------- */
function tqEscuela(st){tqAmbiente();const P=()=>Object.assign({hechas:{}},store.get("truco.escuela",{})),guardar=x=>store.set("truco.escuela",x);
  const jHTML=(txt,key)=>`<div class="esc-j">${TQ_JUANCE}<p>${key?`<button class="esc-rep" data-k="${key}" aria-label="Repetir">🔊</button>`:""}${esc(txt)}</p></div>`;
  const bindRep=()=>$$(".esc-rep").forEach(b=>b.onclick=()=>{click();say(b.dataset.k)});
  const menu=(hablar)=>{const p=P(),n=ESC.filter(l=>p.hechas[l.id]).length,txt=hablar===false?TQE_FRASES.esc_hola:escJ("esc_hola");
    st.innerHTML=`<div class="top">${tqMusBtn()}</div><div class="jhead"><div class="k">🎓 Truco · aprendé a jugar</div><h2>Escuela de Truco</h2></div>
      ${jHTML(txt,"esc_hola")}<div class="esc-prog"><i style="width:${n/ESC.length*100}%"></i></div><p class="hint" style="margin:0">${n} de ${ESC.length} lecciones aprobadas${p.diploma?" · 🎓 ¡Truquero recibido!":""}</p>
      <div class="roles2 esc-lec">${ESC.map((l,i)=>`<button class="role2 ${p.hechas[l.id]?"hecha":""}" data-i="${i}"><span>${l.ic?l.ic():l.e}</span><b>${i+1}. ${l.t}</b><small>${l.d}${p.hechas[l.id]?` · <b>✔ aprobada</b>`:""}</small></button>`).join("")}
        <button class="role2" id="escEx"><span>🎓</span><b>Examen final</b><small>8 preguntas de todo un poco. Si aprobás, diploma de truquero.</small></button>
        <button class="role2" id="escPr"><span>🤠</span><b>Partida de práctica</b><small>Contra Juance, a 15, y él te va soplando qué conviene hacer.</small></button></div>`;
    tqMusBind(st);bindRep();
    $$(".esc-lec .role2[data-i]").forEach(b=>b.onclick=()=>{click();leccion(+b.dataset.i,0)});
    $("#escEx").onclick=()=>{click();prueba(-1)};$("#escPr").onclick=()=>{click();practica()}};
  const leccion=(li,pi)=>{const l=ESC[li],key=`esc_${l.id}_${pi+1}`,ult=pi===l.vis.length-1,txt=escJ(key);
    st.innerHTML=`<div class="top"><button class="pill" id="escM">← Lecciones</button><div class="pill">${l.e} ${li+1}/${ESC.length}</div></div>
      <div class="jhead" style="margin:0"><h2 style="font-size:26px">${l.t}</h2></div><div class="esc-pasos">${l.vis.map((_,i)=>`<i class="${i<=pi?"on":""}"></i>`).join("")}</div>
      ${jHTML(txt,key)}<div class="box esc-vis">${l.vis[pi]()}</div><div class="spacer"></div>
      <div class="row2">${pi?`<button class="btn ghost" id="escAnt">◀ Atrás</button>`:`<span></span>`}<button class="btn" id="escSig">${ult?"✍️ A la prueba":"Siguiente ▶"}</button></div>`;
    bindRep();$("#escM").onclick=()=>{click();menu(false)};if($("#escAnt"))$("#escAnt").onclick=()=>{click();leccion(li,pi-1)};
    $("#escSig").onclick=()=>{click();ult?prueba(li):leccion(li,pi+1)}};
  // li = número de lección, o -1 para el examen final
  const prueba=li=>{const ex=li<0,qs=(ex?escExamen():ESC[li].prueba()).map(escMezclar);let i=0,bien=0;
    const intro=escJ(ex?"esc_examen":"esc_prueba");
    const show=(resp)=>{const q=qs[i],hecho=resp!=null;
      st.innerHTML=`<div class="top"><button class="pill" id="escM">← Lecciones</button><div class="pill">${ex?"🎓 Examen":ESC[li].e+" Prueba"} · ${i+1}/${qs.length}</div></div>
        ${i===0&&!hecho?jHTML(intro):""}<div class="esc-prog"><i style="width:${(i+(hecho?1:0))/qs.length*100}%"></i></div>
        <p class="esc-q">${q.q}</p>${q.vis?`<div class="esc-vis">${q.vis}</div>`:""}
        <div class="esc-ops ${q.cartas?"cartas":""}">${q.ops.map((o,k)=>`<button class="esc-op ${o.c?"c":""} ${hecho?(k===q.ok?"ok":k===resp?"ko":"off"):""}" data-k="${k}" ${hecho?"disabled":""}>${o.h}</button>`).join("")}</div>
        ${hecho?`<div class="esc-exp" style="--ec:${resp===q.ok?"#22c55e":"#ef4444"}">${resp===q.ok?"✔ ":"✖ "}${esc(q.exp)}</div><div class="spacer"></div><button class="btn" id="escSig">${i+1<qs.length?"Siguiente ▶":"Ver cómo me fue"}</button>`:""}`;
      $("#escM").onclick=()=>{click();menu(false)};
      $$(".esc-op:not([disabled])").forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===q.ok;if(ok){bien++;ding();vib(20)}else{nope();vib([40,30,40])}
        tqDice(escJ(ok?"esc_ok":"esc_no"),{av:"juance"},1800);show(k)});
      if($("#escSig"))$("#escSig").onclick=()=>{click();if(++i<qs.length)show(null);else fin()}};
    const fin=()=>{const tot=qs.length,aprobo=ex?bien>=tot-2:bien>=tot-1,p=P();
      if(aprobo&&!ex){p.hechas[ESC[li].id]=Math.max(p.hechas[ESC[li].id]||0,bien);guardar(p)}
      if(aprobo&&ex){p.diploma=store.get("bingo.nombre","")||"Paisano";guardar(p);return diploma(bien,tot)}
      const txt=escJ(aprobo?"esc_aprobo":"esc_repasar");if(aprobo){fanfare();confetti(120)}
      const sig=!ex&&li+1<ESC.length?li+1:-1;
      st.innerHTML=`<div class="top"></div><div class="spacer"></div><div class="jhead"><div style="font-size:64px">${aprobo?"🏅":"📚"}</div><h2>${bien} de ${tot}</h2><p>${aprobo?"¡Aprobada!":"Te faltó poquito"}</p></div>${jHTML(txt)}<div class="spacer"></div>
        <div class="cta">${aprobo&&sig>=0?`<button class="btn" id="escNext">Siguiente lección: ${ESC[sig].e} ${ESC[sig].t} ▶</button>`:""}
        ${aprobo&&!ex&&sig<0?`<button class="btn" id="escExB">🎓 Ir al examen final</button>`:""}
        ${!aprobo?`<button class="btn" id="escOtra">🔁 Probar de nuevo</button>${ex?"":`<button class="btn ghost" id="escRep">📖 Repasar la lección</button>`}`:""}
        <button class="btn ghost" id="escM">← Lecciones</button></div>`;
      $("#escM").onclick=()=>{click();menu(false)};
      if($("#escNext"))$("#escNext").onclick=()=>{click();leccion(sig,0)};if($("#escExB"))$("#escExB").onclick=()=>{click();prueba(-1)};
      if($("#escOtra"))$("#escOtra").onclick=()=>{click();prueba(li)};if($("#escRep"))$("#escRep").onclick=()=>{click();leccion(li,0)}};
    show(null)};
  const diploma=(bien,tot)=>{const nom=P().diploma;escJ("esc_diploma");fanfare();confetti(220);
    st.innerHTML=`<div class="top"></div><div class="spacer"></div><div class="esc-diploma">${TQ_JUANCE}<div>La Pulpería de Juance otorga el</div><h3>Diploma de Truquero</h3><div>a</div>
      <b>${esc(nom)}</b><div>por saber jugar al truco como la gente.<br>Examen: ${bien} de ${tot} ✔</div></div><div class="spacer"></div>
      <div class="cta"><button class="btn" id="escPr">🤠 Jugar la de práctica con Juance</button><button class="btn ghost" id="escM">← Lecciones</button></div>`;
    $("#escM").onclick=()=>{click();menu(false)};$("#escPr").onclick=()=>{click();practica()}};
  const practica=()=>{say("esc_practica");later(()=>tqLocal(st,{n:2,meta:15,flor:false,pica:false,ayuda:true}),50)};
  menu();
}

/* ---------- Ayudita de Juance en la partida de práctica ---------- */
function tqAyuda(s,d,me,o,h,L,p,pendMe){const t=tqTanto(o),mio=me%2,bravas=h.filter(c=>tqRank(c)>=10).length,ganadas=d.bazas.filter(w=>w===mio).length;
  const mejor=[...h].sort((a,b)=>tqRank(b)-tqRank(a))[0];let m="";
  if(pendMe&&p.k==="envido")m=`Tenés <b>${t}</b> de envido. ${t>=28?"¡Es bueno, querelo!":t>=25?"Es medio pelo: si te animás, querelo.":"Es poquito: mejor decí no quiero."}`;
  else if(pendMe&&p.k==="truco")m=`Te cantaron ${TQ_NOM[p.to]}. Tenés ${bravas} carta${bravas===1?"":"s"} brava${bravas===1?"":"s"} (un 3 o mejor)${ganadas?" y ya ganaste una baza":""}. ${bravas>=2||(bravas&&ganadas)?"¡Querelo!":L.envido.length&&t>=27?"Antes, aprovechá: ¡el envido está primero!":"Si no tenés nada, decí no quiero."}`;
  else if(pendMe&&p.k==="flor")m="Te cantaron flor. Si no te animás a pelearla, achicate.";
  else if(L.jugar){const riv=d.seats.filter(x=>x%2!==mio).map(x=>(s.mesa[x]||[]).find(c=>c.b===d.baza)).filter(Boolean).map(x=>x.c).sort((a,b)=>tqRank(b)-tqRank(a))[0];
    if(riv){const matan=h.filter(c=>tqRank(c)>tqRank(riv)).sort((a,b)=>tqRank(a)-tqRank(b));
      m=matan.length?`Para ganar esta baza necesitás algo más bravo que ${escEl(riv)}: te alcanza con <b>${escEl(matan[0])}</b>.`:`No tenés con qué ganarle ${escAl(riv)}: tirá tu carta más baja.`}
    else m=(L.envido.length?`Tenés <b>${t}</b> de envido${t>=27?": ¡cantá envido antes de tirar!":". "}`:"")+(d.baza===0?" En la primera, tirá una del medio y guardá la más brava.":` Tu carta más brava es <b>${escEl(mejor)}</b>.`);}
  return m?`<div class="tq-ayuda">💡 ${m}</div>`:""}
