/* La Juntada · Truco argentino (40 cartas, con o sin flor, de a 2, 4 o 6) y Anotador de Truco (oculto).
   - Contra Juance: vos contra el gaucho del celu, sin internet.
   - En vivo: el que crea la mesa es el "árbitro" (su celu aplica las reglas); cada uno ve SOLO sus cartas.
     Firebase: truco/{código}: host, creada, cfg, pub/j (mesa pública en JSON), manos/{uid} (privadas), jugadores, acc (jugadas).
   - Anotador: para jugar con el mazo de verdad; fósforos y cantos con voz. */

// <LOGICA> (reglas puras: se prueban en node sin navegador)
const TQ_PALOS=["e","b","o","c"],TQ_NUMS=[1,2,3,4,5,6,7,10,11,12];
const tqMazo=()=>{const m=[];TQ_PALOS.forEach(p=>TQ_NUMS.forEach(n=>m.push(n+p)));return m};
const tqN=c=>parseInt(c,10),tqP=c=>c.slice(-1);
const TQ_RANK={3:10,2:9,1:8,12:7,11:6,10:5,7:4,6:3,5:2,4:1};
const tqRank=c=>c==="1e"?14:c==="1b"?13:c==="7e"?12:c==="7o"?11:TQ_RANK[tqN(c)];
function tqTanto(cs){let best=0;TQ_PALOS.forEach(p=>{const v=(cs||[]).filter(c=>tqP(c)===p).map(c=>tqN(c)>=10?0:tqN(c)).sort((a,b)=>b-a);
  if(v.length>=2)best=Math.max(best,20+v[0]+v[1]);else if(v.length)best=Math.max(best,v[0])});return best}
const TQ_CANTO={2:"truco",3:"retruco",4:"vale4"},TQ_NOM={2:"Truco",3:"Retruco",4:"Vale cuatro"};
const TQ_TXT={flor:"¡Flor!",contraflor:"¡Contra flor!",resto:"¡Contra flor al resto!",achico:"Con flor me achico",truco:"¡Truco!",retruco:"¡Quiero retruco!",vale4:"¡Quiero vale cuatro!",envido:"¡Envido!",real:"¡Real envido!",falta:"¡Falta envido!",quiero:"¡Quiero!",noquiero:"No quiero",mazo:"Me voy al mazo",buenas:"Son buenas"};
const tqMezclar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

const tqFlor=cs=>!!cs&&cs.length===3&&cs.every(c=>tqP(c)===tqP(cs[0]));
const tqFlorVal=cs=>20+cs.reduce((a,c)=>a+(tqN(c)>=10?0:tqN(c)),0);
// Una mano tiene uno o más "duelos": en la redonda juegan todos juntos; en el pica pica (de a 6)
// cada uno juega mano a mano con el de enfrente (0-3, 1-4, 2-5) y los puntos van a su equipo.
function tqNueva(n,meta,seats,evId=0,flor=false,pica=false){const s={n,meta,seats,conFlor:!!flor,pica:!!(pica&&n===6),pts:[0,0],dealer:Math.random()*n|0,manoN:0,evId,hist:[],ultPica:false};tqRepartir(s);return s}
function tqEv(s,e){e.id=++s.evId;s.hist.push(e);if(s.hist.length>24)s.hist.shift()}
const tqDuelo=(s,seat)=>s.duelos.find(d=>d.seats.includes(seat))||s.duelos[0];
const tqZonaPica=s=>s.pica&&s.n===6&&Math.max(...s.pts)>=5&&Math.max(...s.pts)<s.meta-5;
function tqRepartir(s){const m=tqMezclar(tqMazo());s.manoN++;s.dealer=(s.dealer+1)%s.n;s.mano=(s.dealer+1)%s.n;
  s.hands=[];s.orig=[];for(let i=0;i<s.n;i++){s.hands.push(m.splice(0,3));s.orig.push([...s.hands[i]])}
  s.mesa=Array.from({length:s.n},()=>[]);s.bub=null;s.res=null;s.fase="mano";
  s.picaMano=tqZonaPica(s)&&!s.ultPica;s.ultPica=s.picaMano; // una redonda, una pica pica
  const ord=g=>[...g].sort((a,b)=>((a-s.mano+s.n)%s.n)-((b-s.mano+s.n)%s.n));
  s.duelos=(s.picaMano?[[0,3],[1,4],[2,5]]:[[...Array(s.n).keys()]]).map((g,i)=>{const seats=ord(g);
    return{i,seats,mano:seats[0],turn:seats[0],played:[],bazas:[],bazasS:[],baza:0,truco:{nivel:1,quiero:-1},env:{estado:"libre"},pend:null,fase:"mano",res:null}});
  tqEv(s,{t:"reparte",s:s.dealer,pica:s.picaMano})}
function tqSube(cad){const last=cad[cad.length-1],ne=cad.filter(k=>k==="envido").length;
  return last==="envido"?(ne<2?["envido","real","falta"]:["real","falta"]):last==="real"?["falta"]:[]}
// Qué puede hacer un asiento ahora (datos públicos de la mesa + sus 3 cartas originales, para la flor)
function tqLegal(s,seat,orig){const L={jugar:false,envido:[],truco:0,quiero:false,mazo:false,flor:false,floresp:[]};if(s.fase!=="mano"||seat<0||seat>=s.n)return L;
  const d=tqDuelo(s,seat);if(d.fase!=="mano")return L;
  const team=seat%2,p=d.pend,virgen=d.baza===0&&d.env.estado==="libre"&&!s.mesa[seat].length,o=orig||(s.orig?s.orig[seat]:null),tengoFlor=s.conFlor&&tqFlor(o);
  if(p){if(p.resp!==team)return L;L.mazo=true;
    if(p.k==="flor"){L.floresp=["contraflor","resto","achico"];return L}
    L.quiero=true;
    if(p.k==="envido"){L.envido=tqSube(p.cadena);L.flor=tengoFlor&&d.baza===0&&!s.mesa[seat].length} // la flor le gana al envido
    else{if(p.to<4)L.truco=p.to+1;if(p.to===2&&virgen)L.envido=["envido","real","falta"];if(p.to===2&&virgen&&tengoFlor)L.flor=true}
    return L}
  if(d.turn!==seat)return L;
  L.jugar=L.mazo=true;L.flor=virgen&&tengoFlor;
  if(virgen&&d.truco.nivel===1)L.envido=["envido","real","falta"];
  if(d.truco.nivel<4&&(d.truco.quiero===-1||d.truco.quiero===team))L.truco=d.truco.nivel+1;
  return L}
function tqGanaMano(w,manoTeam){const c=[0,0];w.forEach(x=>{if(x>=0)c[x]++});if(c[0]>=2)return 0;if(c[1]>=2)return 1;
  if(w.length===2){if(w[0]<0&&w[1]>=0)return w[1];if(w[0]>=0&&w[1]<0)return w[0];return null}
  if(w.length===3)return w[2]>=0?w[2]:w[0]>=0?w[0]:manoTeam;return null}
const tqEnvNoQ=cad=>cad.length===1?1:cad.slice(0,-1).reduce((a,k)=>a+(k==="real"?3:2),0);
const tqFalta=(s,w)=>s.meta===30&&Math.max(...s.pts)<15?s.meta-s.pts[w]:s.meta-Math.max(...s.pts);
const tqEnvPts=(s,cad,w)=>cad.includes("falta")?tqFalta(s,w):cad.reduce((a,k)=>a+(k==="real"?3:2),0);
function tqSuma(s,team,pts){if(s.fase==="partida")return;const antes=s.pts[team];s.pts[team]+=pts;
  if(s.pts[team]>=s.meta){s.pts[team]=s.meta;s.fase="partida";s.ganador=team;s.duelos.forEach(d=>d.pend=null);tqEv(s,{t:"partida",w:team});return}
  if(s.meta===30&&antes<15&&s.pts[team]>=15)tqEv(s,{t:"buenas",w:team})}
function tqFin(s,d,team,why,pts){d.res={w:team,why,pts};d.fase="fin";d.pend=null;tqEv(s,{t:"fin",w:team,why,pts,duelo:d.i,seats:d.seats});tqSuma(s,team,pts);
  if(s.fase==="mano"&&s.duelos.every(x=>x.fase==="fin")){s.fase="fin";s.res=s.duelos.length===1?d.res:{pica:1,pts:[0,1].map(t=>s.duelos.filter(x=>x.res.w===t).reduce((a,x)=>a+x.res.pts,0))}}}
function tqEnvido(s,d,p){let best=-1,bs=-1,lose=-1,ls=-1;
  for(const seat of d.seats){const t=tqTanto(s.orig[seat]);if(t>best){best=t;bs=seat}}
  const w=bs%2;for(const seat of d.seats){if(seat%2!==w){const t=tqTanto(s.orig[seat]);if(t>lose){lose=t;ls=seat}}}
  const pts=tqEnvPts(s,p.cadena,w);d.env={estado:"cerrado",gana:w,s:bs,tanto:best,ls,pts};d.pend=p.susp||null;
  tqEv(s,{t:"envido",s:bs,tanto:best,ls,w,pts});tqSuma(s,w,pts)}
function tqFlorFin(s,d,team,seat,pts,why,val){d.env.florR={w:team,s:seat,pts,why,val};tqEv(s,{t:"florres",w:team,s:seat,pts,why,val});tqSuma(s,team,pts)}
// Aplica una jugada. Devuelve false si no vale (y no cambia nada).
function tqAccion(s,seat,a){const L=tqLegal(s,seat),team=seat%2,otro=1-team,d=tqDuelo(s,seat),p=d.pend;
  switch(a&&a.t){
  case "jugar":{if(!L.jugar)return false;const i=s.hands[seat].indexOf(a.c);if(i<0)return false;
    s.hands[seat].splice(i,1);s.mesa[seat].push({c:a.c,b:d.baza});d.played.push({s:seat,c:a.c});s.bub=null;tqEv(s,{t:"jugar",s:seat,c:a.c});
    if(d.played.length<d.seats.length){d.turn=d.seats[(d.seats.indexOf(d.turn)+1)%d.seats.length];return true}
    const top=Math.max(...d.played.map(x=>tqRank(x.c))),tops=d.played.filter(x=>tqRank(x.c)===top),
      w=new Set(tops.map(x=>x.s%2)).size===1?tops[0].s%2:-1,ws=w>=0?tops[0].s:-1;
    d.bazas.push(w);d.bazasS.push(ws);tqEv(s,{t:"baza",w,s:ws,b:d.baza,duelo:d.i});
    const hw=tqGanaMano(d.bazas,d.mano%2);
    if(hw!==null){tqFin(s,d,hw,"bazas",d.truco.nivel);return true}
    d.baza++;d.played=[];d.turn=w>=0?ws:d.mano;return true}
  case "truco":{if(!L.truco)return false;const to=L.truco;
    if(p){d.truco.nivel=p.to;d.truco.quiero=team}
    d.pend={k:"truco",to,por:team,resp:otro,s:seat};s.bub={s:seat,k:TQ_CANTO[to]};tqEv(s,{t:"canto",s:seat,k:TQ_CANTO[to]});return true}
  case "envido":{if(!L.envido.includes(a.k))return false;
    if(p&&p.k==="envido"){p.cadena.push(a.k);p.por=team;p.resp=otro;p.s=seat}
    else d.pend={k:"envido",cadena:[a.k],por:team,resp:otro,s:seat,susp:p||null};
    s.bub={s:seat,k:a.k};tqEv(s,{t:"canto",s:seat,k:a.k});return true}
  case "flor":{if(!L.flor)return false;const susp=p?(p.k==="truco"?p:p.susp||null):null;
    d.env={estado:"cerrado",flor:1};s.bub={s:seat,k:"flor"};tqEv(s,{t:"canto",s:seat,k:"flor"});
    const rivales=d.seats.filter(i=>i%2!==team&&tqFlor(s.orig[i]));
    if(!rivales.length){d.pend=susp;tqFlorFin(s,d,team,seat,3,"flor",tqFlorVal(s.orig[seat]));return true}
    d.pend={k:"flor",por:team,resp:otro,s:seat,susp};return true}
  case "contraflor":case "resto":{if(!L.floresp.includes(a.t))return false;s.bub={s:seat,k:a.t};tqEv(s,{t:"canto",s:seat,k:a.t});
    let best=-1,bs=-1;for(const x of d.seats){if(tqFlor(s.orig[x])){const v=tqFlorVal(s.orig[x]);if(v>best){best=v;bs=x}}}
    const w=bs%2;d.pend=p.susp||null;tqFlorFin(s,d,w,bs,a.t==="resto"?tqFalta(s,w):6,a.t,best);return true}
  case "achico":{if(!L.floresp.includes("achico"))return false;s.bub={s:seat,k:"achico"};tqEv(s,{t:"canto",s:seat,k:"achico"});
    d.pend=p.susp||null;tqFlorFin(s,d,p.por,p.s,4,"achico",0);return true}
  case "quiero":{if(!L.quiero)return false;s.bub={s:seat,k:"quiero"};tqEv(s,{t:"quiero",s:seat});
    if(p.k==="truco"){d.truco.nivel=p.to;d.truco.quiero=team;d.pend=null;return true}
    tqEnvido(s,d,p);return true}
  case "noquiero":{if(!L.quiero)return false;s.bub={s:seat,k:"noquiero"};tqEv(s,{t:"noquiero",s:seat});
    if(p.k==="truco"){tqFin(s,d,p.por,"noquiero",d.truco.nivel);return true}
    const pts=tqEnvNoQ(p.cadena);d.env={estado:"cerrado",noq:1,gana:p.por,pts};d.pend=p.susp||null;tqSuma(s,p.por,pts);return true}
  case "mazo":{if(!L.mazo)return false;let pts=d.truco.nivel;
    if(p&&p.k==="flor")pts+=3;
    else if(p&&p.k==="envido"){const e=tqEnvNoQ(p.cadena);d.env={estado:"cerrado",noq:1,gana:otro,pts:e};pts+=e}
    else if(d.baza===0&&d.env.estado==="libre")pts+=1; // irse al mazo en la primera sin envido cantado: 1 más
    s.bub={s:seat,k:"mazo"};tqEv(s,{t:"mazo",s:seat});tqFin(s,d,otro,"mazo",pts);return true}
  }
  return false}
function tqPub(s){const {hands,orig,...r}=s;return r}
// Juance y los paisanos del celu (simple, con algo de picardía y mentira)
function tqBot(s,seat){const L=tqLegal(s,seat),h=s.hands[seat],team=seat%2,d=tqDuelo(s,seat),p=d.pend,tanto=tqTanto(s.orig[seat]),r=Math.random();
  const rk=h.map(tqRank).sort((a,b)=>b-a),max=rk[0]||0,gan=d.bazas.filter(x=>x===team).length,per=d.bazas.filter(x=>x===1-team).length;
  const fuerza=max+(rk[1]||0)*.5+gan*6-per*6;
  if(p&&p.resp===team){
    if(p.k==="flor"){const v=tqFlor(s.orig[seat])?tqFlorVal(s.orig[seat]):0;return{t:v>=33&&r<.35?"resto":v>=29?"contraflor":"achico"}}
    if(L.flor)return{t:"flor"};
    if(p.k==="envido"){const last=p.cadena[p.cadena.length-1];
      if(L.envido.length&&tanto>=30&&r<.55)return{t:"envido",k:tanto>=32&&L.envido.includes("falta")&&r<.3?"falta":L.envido.includes("real")?"real":L.envido[0]};
      const need=last==="falta"?29:p.cadena.length>1?28:25;return{t:tanto>=need||(tanto>=22&&r<.15)?"quiero":"noquiero"}}
    if(L.envido.length&&tanto>=27&&r<.85)return{t:"envido",k:tanto>=31&&r<.5?"real":"envido"};
    if(L.truco&&fuerza>=19&&r<.45)return{t:"truco"};
    return{t:fuerza>=12||r<.18?"quiero":"noquiero"}}
  if(!L.jugar)return null;
  if(L.flor)return{t:"flor"};
  if(L.envido.length){if(tanto>=27&&r<.8)return{t:"envido",k:tanto>=31&&r<.4?"real":"envido"};if(tanto<=5&&r<.05)return{t:"envido",k:"envido"}}
  const pt=fuerza>=20?.55:fuerza>=16?.28:.05;
  if(L.truco&&Math.random()<pt*(d.truco.nivel===1?1:.6))return{t:"truco"};
  const asc=[...h].sort((a,b)=>tqRank(a)-tqRank(b));
  if(!d.played.length)return{t:"jugar",c:d.baza===0&&asc.length===3?asc[1]:asc[asc.length-1]};
  const mejor=d.played.reduce((a,x)=>tqRank(x.c)>tqRank(a.c)?x:a);
  if(mejor.s%2===team)return{t:"jugar",c:asc[0]};
  return{t:"jugar",c:asc.find(c=>tqRank(c)>tqRank(mejor.c))||asc[0]}}
// </LOGICA>

// <FRASES> (las graba voz/generar_voces.py con la voz uruguaya; Juance es el gaucho de la pulpería)
const TQ_FRASES={
  salio_truco:"¡Salió el Truco! A ver quién miente mejor, paisano.",
  salio_anotador:"¡Salió el Anotador de Truco! Saquen el mazo, que yo llevo los fósforos.",
  truco_hola:["¡Buenas, buenas! Soy Juance. Siéntese, que el mate está caliente.","¡Bienvenido a la pulpería! Juance lo espera para un truquito.","¡Arrime la silla, paisano! A ver qué cartas le tocan."],
  truco_truco:["¡Truco!","¡Truco, paisano!","¡Le canto truco, compadre!"],
  truco_retruco:["¡Quiero retruco!","¡Quiero retruco, y aguántese esa!"],
  truco_vale4:["¡Quiero vale cuatro!","¡Vale cuatro, y que sea lo que Dios quiera!"],
  truco_envido:["¡Envido!","Envido, ¿eh?","Le canto envido, amigazo."],
  truco_real:["¡Real envido!","¡Real envido, mi viejo!"],
  truco_falta:["¡Falta envido!","¡Falta envido, a todo o nada!"],
  truco_quiero:["¡Quiero!","¡Quiero, quiero!","Dale nomás... quiero."],
  truco_noquiero:["No quiero.","Ni a palos, no quiero.","Pah... no quiero."],
  truco_mazo:["Me voy al mazo.","Al mazo... con estas cartas ni el diablo."],
  truco_flor:["¡Flor!","¡Flor, y de la buena!","¡Tengo flor, paisano!"],
  truco_contraflor:["¡Contra flor!","¡Contra flor, y que Dios reparta suerte!"],
  truco_resto:["¡Contra flor al resto!","¡Contra flor al resto, y pongo el rancho!"],
  truco_achico:["Con flor me achico.","Con flor me achico, compadre."],
  truco_buenas:["Son buenas.","Son buenas, son buenas...","Son buenas, qué le vamos a hacer."],
  truco_parda:["¡Parda!","¡Pardas, che!"],
  truco_mano_gana:["¡Esta es mía, paisano!","¡Se la llevó el gaucho!","¡Ta! Me la llevo para el rancho."],
  truco_mano_pierde:["Bien jugada, compadre.","Uh... esa me dolió en el alma.","Ta, ta... la próxima es mía."],
  truco_buenas15:["¡Entraron en las buenas!","¡Ya están en las buenas, che!"],
  truco_partida:"¡Se terminó el partido! ¡Aplausos para los ganadores!",
  truco_juance_gana:["¡Le gané, paisano! Vaya a practicar al galpón y vuelva.","¡Partido para Juance! ¿Quiere la revancha?"],
  truco_juance_pierde:["Me ganó, compadre... pero quiero la revancha, eh.","¡Pah, qué paliza! Se nota que tiene calle."],
  truco_pica:["¡Pica pica, señores! Cada uno contra el de enfrente.","¡Se viene el pica pica! Mano a mano con el de enfrente."],
  truco_sala:"¡Mesa de truco abierta! Arrimen las sillas, que se viene lindo.",
  truco_arranca:"¡Se reparte! Que gane el que mejor miente."};
[0,1,2,3,4,5,6,7,20,21,22,23,24,25,26,27,28,29,30,31,32,33].forEach(n=>TQ_FRASES["truco_t_"+n]=n>=20?`¡Tengo ${n}!`:`Tengo ${n}.`);
// Tu cantor: canta TUS cantos cuando tocás el botón (si no grabaste los tuyos). Otra voz, para no confundirlo con Juance.
const TQ_FRASES_YO={yo_truco:"¡Truco!",yo_retruco:"¡Quiero retruco!",yo_vale4:"¡Quiero vale cuatro!",yo_envido:"¡Envido!",yo_real:"¡Real envido!",yo_falta:"¡Falta envido!",
  yo_quiero:"¡Quiero!",yo_noquiero:"¡No quiero!",yo_flor:"¡Flor!",yo_contraflor:"¡Contra flor!",yo_resto:"¡Contra flor al resto!",yo_achico:"Con flor me achico.",yo_mazo:"Me voy al mazo."};
// </FRASES>
let tqUlt="";
function tqVoz(key){const v=TQ_FRASES[key];if(v==null)return"";let k=key,txt=v;
  if(Array.isArray(v)){let i;do{i=Math.random()*v.length|0}while(v.length>1&&key+"__"+(i+1)===tqUlt);k=key+"__"+(i+1);txt=v[i]}
  tqUlt=k;say(k);const a=typeof tqEntender==="function"?tqParse(txt):null;if(a)TQO.bot={a,t:Date.now()};
  try{if(VOICE_A)VOICE_A.addEventListener("ended",()=>{if(TQO.bot)TQO.bot.t=Date.now()})}catch(e){}return txt}
function tqDice(txt,quien,ms=2900){if(!txt)return;quien=quien||{av:"juance"};$$(".tq-dice").forEach(x=>x.remove());const d=document.createElement("div");d.className="tq-dice";
  d.innerHTML=`<p>${quien.av==="juance"?"":`<b>${esc(quien.nombre)}:</b> `}${esc(txt)}</p>${tqAvHTML(quien.emoji,quien.av)}`;document.body.appendChild(d);setTimeout(()=>d.classList.add("out"),ms);setTimeout(()=>d.remove(),ms+450)}
// Pantalla de entrada (intro) con la pulpería
function tqHeroIntro(on,titulo){let h=$("#tqHero");$("#intro").classList.toggle("tq-intro",!!on);
  if(!on){if(h)h.hidden=true;return}
  if(!h){h=document.createElement("div");h.id="tqHero";h.className="tq-hero";$("#intro .ihero").before(h)}
  h.hidden=false;h.innerHTML=`${tqPulperia()}<div class="tq-hero-t"><b>${titulo}</b><span>en la pulpería de Juance</span></div>`;tqAmbiente();
  // íconos camperos para las tres maneras de jugar
  setTimeout(()=>{const ic={tEsc:`<i class="esc-ico">🎓</i>`,tLocal:TQ_JUANCE,tHost:tqNaipe("1e"),tJoin:tqAvatar(3),tAnot:tqFos(15,15)};Object.entries(ic).forEach(([id,svg])=>{const sp=document.querySelector("#"+id+">span");if(sp)sp.innerHTML=svg})},0)}

(function(){const RYE="'Rye',Georgia,serif",GU=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='9'%3E%3Crect width='18' height='9' fill='%239b1c1c'/%3E%3Cpath d='M0 4.5L4.5 0 9 4.5 4.5 9z' fill='%23111'/%3E%3Cpath d='M9 4.5L13.5 0 18 4.5 13.5 9z' fill='%23f5efe0'/%3E%3Cpath d='M2.5 4.5l2-2 2 2-2 2z' fill='%23f5efe0'/%3E%3Cpath d='M11.5 4.5l2-2 2 2-2 2z' fill='%23111'/%3E%3C/svg%3E")`,css=`
body.tq-on::before{opacity:1!important;background:linear-gradient(rgba(18,9,3,.45),rgba(18,9,3,.88)),repeating-linear-gradient(90deg,#5b3a22 0 38px,#4b2f1b 38px 40px,#664229 40px 78px,#462b18 78px 80px)!important}
body.tq-on::after{display:none}
.tq-intro .ihero{display:none}
.tq-hero{position:relative;border-radius:20px;overflow:hidden;border:3px solid #4a2c16;box-shadow:0 20px 40px -16px #000;animation:pop .5s}
.tq-hero .pulperia{display:block;width:100%;height:auto}
.tq-hero-t{position:absolute;left:0;right:0;bottom:0;padding:6px 12px 8px;text-align:center;background:linear-gradient(transparent,rgba(20,10,4,.85))}
.tq-hero-t b{display:block;font:400 40px/1 ${RYE};color:#f6d77a;text-shadow:0 3px 0 #3a1a08,0 0 18px rgba(246,196,49,.4);letter-spacing:.04em}
.tq-hero-t span{font:700 13px var(--disp);color:#f3e2bf;letter-spacing:.06em}
.tq-score{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch}
.tq-team{background:linear-gradient(#f5ead0,#e4d2aa);color:#3a2414;border-radius:6px 6px 16px 16px;padding:7px 10px 8px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:3px;box-shadow:0 10px 20px -10px #000,inset 0 -2px 0 rgba(0,0,0,.08)}
.tq-team small{font-weight:800;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:#7a5a3a;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tq-team b{font:400 26px/1 ${RYE};color:#3a2414}
.tq-team.me{box-shadow:0 0 0 3px #f6c431,0 10px 20px -10px #000}
.tq-team .fos{width:62px;height:auto}
.tq-meta{display:grid;place-items:center;text-align:center;color:#e8d3a8;font-size:12px;font-weight:700}
.tq-meta b{font:400 22px ${RYE};color:#f6d77a}
.tq-mesa{position:relative;background:radial-gradient(ellipse at 50% 15%,rgba(255,220,160,.25),transparent 70%),repeating-linear-gradient(0deg,#8a5a32 0 13px,#7d5029 13px 14px,#93633a 14px 27px,#784c27 27px 28px);border-radius:14px;padding:17px 10px 15px;display:flex;flex-direction:column;gap:6px;box-shadow:inset 0 0 34px rgba(0,0,0,.5),0 16px 30px -14px #000}
.tq-mesa::before,.tq-mesa::after{content:"";position:absolute;left:0;right:0;height:9px;background:${GU} repeat-x;background-size:18px 9px}
.tq-mesa::before{top:0;border-radius:14px 14px 0 0}.tq-mesa::after{bottom:0;border-radius:0 0 14px 14px}
.tq-row{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,52px);gap:6px;align-items:center}
.tq-row.amigo .tq-who b{color:#f6d77a}
.tq-who{position:relative;display:flex;align-items:center;gap:6px;min-width:0}
.tq-who i{font-style:normal;font-size:22px;line-height:1}.tq-who .juance{width:32px;height:32px;display:block}
.tq-who span{min-width:0;display:flex;flex-direction:column;gap:2px}
.tq-who b{font-size:14px;color:#fff3d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px #000}
.tq-who small{font-size:11px;color:#f0d9b0;text-shadow:0 1px 2px #000}
.tq-who.turn b::before{content:"▶ ";color:#f6c431}
.tq-who .tq-backs{display:flex;flex-direction:row;gap:2px;margin-top:1px}.tq-backs i{width:9px;height:13px;border-radius:2px;background:#7f1d1d;border:1px solid #f6c431;box-shadow:0 1px 2px #000}
.tq-bub{position:absolute;left:26px;top:-15px;z-index:2;background:#fff8e6;color:#2a1a10;font:800 12px var(--disp);font-style:normal;border-radius:12px 12px 12px 3px;padding:3px 8px;white-space:nowrap;box-shadow:0 6px 14px rgba(0,0,0,.45);animation:pop .35s cubic-bezier(.2,1.6,.4,1)}
.tslot{width:52px;height:78px;border-radius:6px;border:1.5px dashed rgba(255,236,200,.28)}
.tq-foot{min-height:16px}
.tq-bz{font-size:10.5px;font-weight:800;text-align:center;color:#fff3d6;white-space:nowrap;text-shadow:0 1px 2px #000}
.tq-bz.ok{color:#bff7c4}.tq-bz.ko{color:#ffc1b5}
.tcard{position:relative;width:96px;height:144px;border-radius:9px;box-shadow:0 12px 22px -8px #000;flex:none;user-select:none;transition:transform .15s,box-shadow .15s,opacity .2s}
.tcard .naipe{display:block;width:100%;height:100%}
.tcard.sm{width:52px;height:78px;border-radius:5px;box-shadow:0 6px 10px -4px #000;animation:pop .3s}
.tcard.sm.won{box-shadow:0 0 0 2.5px #f6c431,0 6px 14px -4px #000}
.tq-hand{display:flex;justify-content:center;gap:8px;padding-top:16px;min-height:162px}
.tq-hand .tcard.sel{transform:translateY(-18px) scale(1.05);box-shadow:0 0 0 3px #f6c431,0 20px 30px -10px #000}
.tq-hand .tcard.dis{filter:brightness(.82)}
.tq-hand .tcard:not(.dis):active{transform:scale(.96)}
.tq-status{text-align:center;font-weight:700;font-size:15px;min-height:22px;color:#f3e2bf;text-shadow:0 1px 3px #000}
.tq-info{text-align:center;font-size:13px;color:#d9c39b;margin-top:-8px}
.tq-tanto{text-align:center;font-size:13px;color:#d9c39b;margin-top:-6px}.tq-tanto b{color:#f6d77a}
.tq-bar{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:8px}
.tq-bar .btn,.tq-resp .btn{font:400 17px ${RYE};letter-spacing:.02em;border:1.5px solid #c9a24a;color:#f6d77a;background:linear-gradient(#4a2e18,#24160c);box-shadow:0 10px 18px -10px #000,inset 0 1px 0 rgba(255,255,255,.12)}
.tq-bar .btn{font-size:15px;padding:13px 6px;white-space:nowrap}
.tq-bar .btn[data-a=truco]{background:linear-gradient(#b3191e,#6b0f12);color:#fff3d6}
.tq-bar .btn:disabled{opacity:.38}
.tq-resp .btn[data-a=quiero]{background:linear-gradient(#2f8a3a,#1b5e20);color:#fff}.tq-resp .btn[data-a=noquiero]{background:linear-gradient(#b3191e,#6b0f12);color:#fff}
.tq-envm[hidden]{display:none}
.tq-envm{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:-6px}
.tq-envm button,.tq-sube button{border:1.5px solid #c9a24a;background:rgba(20,10,4,.55);color:#f6d77a;border-radius:12px;padding:11px 6px;font:800 14px var(--disp)}
.tq-pend{border:2px solid #c9a24a;border-radius:18px;padding:11px 12px;background:linear-gradient(#3b2414,#1e1209);text-align:center;display:flex;flex-direction:column;gap:7px;animation:pop .35s;box-shadow:0 16px 30px -14px #000}
.tq-pend small{font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#d9c39b;font-size:11.5px}
.tq-pend h3{font:400 26px/1.05 ${RYE};margin:0;color:#f6d77a}
.tq-pend p{margin:0;color:#f3e2bf;font-size:14px}
.tq-mio b{font-size:18px;color:#f6d77a}
.tq-resp{display:grid;grid-template-columns:1.3fr 1fr;gap:8px}
.tq-sube{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.tq-mazo{background:none;border:0;color:#d9c39b;font-weight:700;text-decoration:underline;font-size:13.5px}
.tq-over{text-align:center;border:2px solid #c9a24a;border-radius:20px;padding:16px;background:linear-gradient(#3b2414,#1e1209);display:flex;flex-direction:column;gap:8px;color:#f3e2bf}
.tq-over h3{font:400 30px ${RYE};margin:0;color:#f6d77a}.tq-over p{margin:0}
.tq-seats{display:flex;flex-direction:column;gap:8px}
.tq-seat{display:flex;align-items:center;gap:10px;background:rgba(20,10,4,.5);border:1px solid rgba(201,162,74,.45);border-radius:14px;padding:10px 12px}
.tq-seat i{font-style:normal;font-size:24px}.tq-seat b{flex:1}.tq-seat small{color:#d9c39b;font-weight:700;font-size:12px}
.tq-seat.libre{opacity:.45;border-style:dashed}
.tq-mus{min-width:auto;padding:8px 12px;font-size:16px}
.tq-dice{position:fixed;z-index:80;top:max(64px,calc(env(safe-area-inset-top) + 56px));left:50%;transform:translateX(-50%);width:min(92vw,430px);display:flex;align-items:center;gap:10px;pointer-events:none;animation:pop .35s cubic-bezier(.2,1.5,.4,1)}
.tq-dice p{flex:1;margin:0;background:#fff8e6;color:#2a1a10;border-radius:18px 18px 4px 18px;padding:10px 14px;font:800 15px/1.25 var(--disp);box-shadow:0 14px 30px -10px #000;border:2px solid #c9a24a}
.tq-dice .juance{width:62px;height:62px;flex:none;filter:drop-shadow(0 8px 14px rgba(0,0,0,.5))}
.tq-dice.out{transition:opacity .4s,transform .4s;opacity:0;transform:translateX(-50%) translateY(-10px)}
.tq-juance{display:flex;flex-direction:column;align-items:center;gap:10px}.tq-juance .juance{width:130px;height:130px;filter:drop-shadow(0 14px 24px rgba(0,0,0,.55))}
.tq-juance p{margin:0;background:#fff8e6;color:#2a1a10;border-radius:16px;padding:9px 14px;font:800 15px var(--disp);border:2px solid #c9a24a;max-width:300px;text-align:center}
body.tq-on .row2 .btn,body.tq-on .cta .btn,body.tq-on .tq-over .btn{font:400 19px ${RYE};border:1.5px solid #c9a24a;color:#f6d77a;background:linear-gradient(#4a2e18,#24160c);box-shadow:0 12px 22px -12px #000}
body.tq-on .row2 .btn:first-child,body.tq-on .cta .btn:not(:disabled),body.tq-on .tq-over .btn{background:linear-gradient(#b3191e,#6b0f12);color:#fff3d6}
body.tq-on .jhead h2{font:400 32px/1.1 ${RYE};color:#f6d77a;letter-spacing:.01em}
.an-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.an-col{background:linear-gradient(#f5ead0,#e4d2aa);color:#3a2414;border-radius:8px 8px 18px 18px;padding:12px 10px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;box-shadow:0 14px 26px -12px #000}
.an-col.gano{box-shadow:0 0 0 3px #f6c431,0 14px 26px -12px #000}
.an-name{background:transparent;border:0;border-bottom:1.5px dashed rgba(58,36,20,.35);color:#3a2414;font:400 19px ${RYE};text-align:center;width:100%;padding:4px 0;border-radius:0}
.an-pts{font:400 52px/1 ${RYE};font-variant-numeric:tabular-nums;color:#3a2414}
.an-fos{width:100%;background:none;border:0;padding:0}.an-fos .fos{width:100%;height:auto}
.an-st{font-size:11.5px;color:#7a5a3a;font-weight:800;text-transform:uppercase;letter-spacing:.08em}
.an-btns{display:grid;grid-template-columns:auto 1fr;gap:6px;width:100%}
.an-btns .btn{padding:14px 10px;font-family:${RYE};font-weight:400;background:linear-gradient(#4a2e18,#24160c);color:#f6d77a;border:1.5px solid #c9a24a;box-shadow:none}
.an-btns .an-p{background:linear-gradient(#b3191e,#6b0f12);color:#fff}
.an-cantos{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.an-cantos button{border:1.5px solid #c9a24a;background:rgba(20,10,4,.55);color:#f6d77a;border-radius:99px;padding:9px 13px;font:800 14px var(--disp)}
.an-cantos button:active{transform:scale(.95)}

/* ---- todo el truco en clave campo: madera, cuero, papel y guarda pampa ---- */
body.tq-on{--c:#b3191e;--cg:rgba(179,25,30,.3)}
body.tq-on .jhead .k{color:#d9c39b}body.tq-on .jhead p,body.tq-on .hint{color:#d9c39b}
body.tq-on .jhead::after{content:"";display:block;height:9px;width:70%;margin:12px auto 0;background:${GU} repeat-x;background-size:18px 9px;border-radius:2px;opacity:.95}
body.tq-on .box{background:linear-gradient(170deg,#5d3b22,#3a2414);border:1.5px solid #8a6238;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 14px 26px -16px #000;color:#f3e2bf}
body.tq-on .h3{font:400 17px ${RYE};color:#f6d77a;letter-spacing:.01em}
body.tq-on .seg{background:rgba(20,10,4,.55);border-color:#8a6238}
body.tq-on .seg button{color:#e8d3a8;font-weight:800}
body.tq-on .seg button.on{background:linear-gradient(#f5ead0,#e4d2aa);color:#3a2414;box-shadow:0 4px 10px -4px #000}
body.tq-on .input{background:#f5ead0;color:#3a2414;border:1.5px solid #8a6238}
body.tq-on .input::placeholder{color:#a08560}
body.tq-on .role2{border:2px solid #c9a24a;color:#f3e2bf;box-shadow:0 14px 26px -14px #000,inset 0 1px 0 rgba(255,255,255,.12);
  background:radial-gradient(circle at 12px 12px,#e6c875 0 2.2px,transparent 3px),radial-gradient(circle at calc(100% - 12px) 12px,#e6c875 0 2.2px,transparent 3px),radial-gradient(circle at 12px calc(100% - 12px),#e6c875 0 2.2px,transparent 3px),radial-gradient(circle at calc(100% - 12px) calc(100% - 12px),#e6c875 0 2.2px,transparent 3px),repeating-linear-gradient(0deg,#7a4e2a 0 15px,#6f4524 15px 16px,#835530 16px 31px,#6a4222 31px 32px)}
body.tq-on .role2 b{font:400 20px ${RYE};color:#f6d77a;text-shadow:0 2px 0 #2a1608}
body.tq-on .role2 small{color:#f0d9b0}
body.tq-on .stepi{background:linear-gradient(#f5ead0,#e6d4ac);color:#3a2414;border:none;border-radius:6px 6px 14px 14px;box-shadow:0 10px 20px -14px #000}
body.tq-on .stepi::before{background:#9b1c1c;color:#fff3d6}
body.tq-on .pill{background:rgba(30,16,6,.75);border:1px solid #8a6238;color:#f6d77a}
body.tq-on .pill.live{color:#bff7c4}
body.tq-on .exit,body.tq-on .back{background:rgba(30,16,6,.8);border:1px solid #8a6238;color:#f6d77a}
body.tq-on .btn.light{background:linear-gradient(#f5ead0,#e4d2aa);color:#3a2414;border:1.5px solid #c9a24a;font-family:${RYE};font-weight:400}
body.tq-on .btn.ghost{background:linear-gradient(#4a2e18,#24160c);border:1.5px solid #c9a24a;color:#f6d77a}
body.tq-on .btn:not(.ghost):not(.light):not(:disabled){background:linear-gradient(#b3191e,#6b0f12);color:#fff3d6;border:1.5px solid #c9a24a;box-shadow:0 12px 22px -12px #000}
body.tq-on .qrbox{background:linear-gradient(#f5ead0,#e8d8b4);border:3px solid #8a6238}
body.tq-on .qrbox .bigcode{font-family:${RYE};font-weight:400;color:#3a2414}
body.tq-on .sech b{font:400 19px ${RYE};color:#f6d77a}body.tq-on .sech span{color:#d9c39b}
body.tq-on .pchip{background:rgba(30,16,6,.6);border-color:#8a6238;color:#f3e2bf}
body.tq-on .who{color:#f6d77a;font-family:${RYE};font-weight:400}body.tq-on .who small{color:#e8d3a8}
body.tq-on .notice{background:linear-gradient(#f5ead0,#e4d2aa);border:2px solid #c9a24a;color:#3a2414}
body.tq-on .notice b{color:#3a2414;font-family:${RYE};font-weight:400}body.tq-on .notice span{color:#5a3a22}
body.tq-on .toast{background:#3a2414;color:#f6d77a;border:1px solid #c9a24a}
body.tq-on .input.code{font-family:${RYE};font-weight:400}
.tq-seat.eqA{border-left:5px solid #c9a24a}.tq-seat.eqB{border-left:5px solid #9b1c1c}
.tq-seat .juance,.tq-seat .emo1{width:36px;height:36px;font-size:26px}
.pchip .juance{width:24px;height:24px;display:block}
.tq-yo .juance{width:110px;height:110px;margin:0 auto 6px;display:block;filter:drop-shadow(0 12px 20px rgba(0,0,0,.5))}
.tq-avs{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.tq-avs button{background:none;border:3px solid transparent;border-radius:50%;padding:0;transition:transform .12s}
.tq-avs button.on{border-color:#f6c431;box-shadow:0 0 0 3px rgba(246,196,49,.3);transform:scale(1.06)}
.tq-avs .juance{width:100%;height:auto;display:block}
.emo1{font-size:22px;line-height:1}
.tq-mesa.n4 .tq-row{grid-template-columns:minmax(0,1fr) repeat(3,46px)}.tq-mesa.n4 .tcard.sm,.tq-mesa.n4 .tslot{width:46px;height:69px}
.tq-mesa.n6 .tq-row{grid-template-columns:minmax(0,1fr) repeat(3,40px);gap:5px}.tq-mesa.n6 .tcard.sm,.tq-mesa.n6 .tslot{width:40px;height:60px}
.tq-mesa.n6 .tq-who .juance{width:26px;height:26px}.tq-mesa.n6{gap:4px}
.tq-oido{min-width:auto;padding:8px 12px;font-size:16px}
.tq-oido.vivo{box-shadow:0 0 0 2px #22c55e;animation:beat 1.6s infinite}
.tq-oido.apag{opacity:.45;filter:grayscale(1)}
.tq-vozh{font-size:12.5px!important;color:#bff7c4!important}
.tq-eco{text-align:center;font-size:13.5px;color:#d9c39b;background:rgba(20,10,4,.55);border:1px dashed #8a6238;border-radius:12px;padding:8px 10px;cursor:pointer;transition:background .2s}
.tq-eco.vivo{background:rgba(34,197,94,.18);border-style:solid;border-color:#22c55e;color:#e8ffe9}
.tq-eco b{color:#fff}
.btn.tq-florb{font:400 21px ${RYE};background:linear-gradient(#f6c431,#c98a10)!important;color:#3a2414!important;border:2px solid #fff3d6!important;animation:beat 1.4s infinite}
.tq-trofeo{font-size:54px}
.tq-spin{width:64px;margin:0 auto 10px;animation:spin 1.3s linear infinite}.tq-spin .naipe{display:block;width:100%;height:auto}
.tq-dice p b{color:#9b1c1c}
.tq-who .tq-sena{position:absolute;left:-8px;top:-20px;z-index:3;font-style:normal;animation:senaPop 5s ease forwards;pointer-events:none}
.tq-sena b{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#fff8e6;border:2px solid #f6c431;font-size:27px;box-shadow:0 8px 16px -6px #000}
.tq-sena.flip b,.tq-senav .flip,.tq-senas .flip{transform:scaleX(-1)}
@keyframes senaPop{0%{transform:scale(0) rotate(-20deg)}8%{transform:scale(1.3)}14%,86%{transform:scale(1)}100%{transform:scale(0);opacity:0}}
.tq-senav{position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:85;display:flex;align-items:center;gap:12px;background:linear-gradient(#3b2414,#1e1209);border:2px solid #c9a24a;border-radius:18px;padding:10px 14px;color:#f3e2bf;box-shadow:0 18px 30px -12px #000;width:min(92vw,420px);animation:pop .35s cubic-bezier(.2,1.5,.4,1);pointer-events:none}
.tq-senav span{font-size:44px;line-height:1;display:inline-block}.tq-senav b{display:block;color:#f6d77a;font:400 16px 'Rye',Georgia,serif}.tq-senav small{font-size:13px}.tq-senav i{font-style:normal;color:#bff7c4;font-weight:800}
.tq-senav.out{transition:opacity .45s;opacity:0}
.tq-senab{background:rgba(20,10,4,.5);border:1.5px dashed #c9a24a;color:#f6d77a;border-radius:12px;padding:10px;font-weight:800;font-size:14px}
.tq-senas{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
.tq-senas button{display:flex;align-items:center;gap:8px;text-align:left;background:rgba(20,10,4,.45);border:1px solid #8a6238;border-radius:12px;padding:8px;color:#f3e2bf}
.tq-senas button span{font-size:30px;flex:none;display:inline-block}.tq-senas b{display:block;font-size:12.5px;color:#f6d77a}.tq-senas small{font-size:11px;color:#d9c39b}
body.tq-on .role2>span .fos{width:54px;height:auto;display:block}
.tq-hand .tcard{touch-action:none;cursor:grab}
.tq-hand .tcard.drag{transition:none;z-index:5;box-shadow:0 0 0 3px #f6c431,0 24px 34px -10px #000}
.tq-hand .tcard.tira{box-shadow:0 0 0 4px #22c55e,0 24px 34px -10px #000}
.tcard.sm.nueva{animation:tirada .5s cubic-bezier(.2,1.3,.4,1)}
.tcard.sm.nueva.mia{animation:tiradaMia .45s cubic-bezier(.2,1.3,.4,1)}
@keyframes tirada{from{transform:translateY(-70px) rotate(-30deg) scale(1.7);opacity:0}}
@keyframes tiradaMia{from{transform:translateY(90px) rotate(20deg) scale(1.6);opacity:0}}
.tq-grito{position:fixed;left:50%;top:40%;z-index:95;pointer-events:none;text-align:center;transform:translate(-50%,-50%) rotate(-6deg);animation:grito 1.5s cubic-bezier(.2,1.5,.4,1) forwards}
.tq-grito b{display:block;font:400 clamp(40px,13vw,64px)/1 'Rye',Georgia,serif;color:#f6d77a;-webkit-text-stroke:2px #3a1608;text-shadow:0 6px 0 #3a1608,0 0 40px rgba(246,196,49,.6);white-space:nowrap}
.tq-grito small{display:inline-block;font:800 14px var(--disp);color:#3a2414;background:#f5ead0;border:2px solid #c9a24a;border-radius:99px;padding:3px 12px;margin-bottom:6px}
.tq-grito.chico b{font-size:clamp(32px,10vw,48px)}
@keyframes grito{0%{transform:translate(-50%,-50%) rotate(-6deg) scale(2.4);opacity:0}14%{transform:translate(-50%,-50%) rotate(-6deg) scale(.92);opacity:1}22%{transform:translate(-50%,-50%) rotate(-3deg) scale(1.04)}30%,78%{transform:translate(-50%,-50%) rotate(-6deg) scale(1)}100%{transform:translate(-50%,-62%) rotate(-6deg) scale(1);opacity:0}}
.tq-grtit{font:400 24px 'Rye',Georgia,serif;color:#f6d77a}
body.tq-on .panel{background:linear-gradient(170deg,#5d3b22,#2e1c0f);border:1.5px solid #c9a24a;color:#f3e2bf}
.tq-grs{display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow:auto;width:100%}
.tq-gr{display:grid;grid-template-columns:1fr auto auto auto;gap:6px;align-items:center;background:rgba(20,10,4,.45);border:1px solid #8a6238;border-radius:12px;padding:6px 8px}
.tq-gr.ok{border-color:#22c55e}.tq-gr b{font-size:14px;color:#f6d77a}
.tq-gr button{border:1px solid #c9a24a;background:rgba(0,0,0,.3);color:#f3e2bf;border-radius:10px;padding:7px 9px;font-weight:800;font-size:12.5px}
.tq-gr button:disabled{opacity:.3}.tq-gr .grb{background:linear-gradient(#b3191e,#6b0f12);color:#fff3d6}
.tq-pica{text-align:center;background:linear-gradient(#9b1c1c,#6b0f12);color:#fff3d6;border:1.5px solid #c9a24a;border-radius:12px;padding:8px 10px;font-size:13.5px;box-shadow:0 10px 20px -12px #000;animation:pop .35s}
.tq-pica b{font-family:'Rye',Georgia,serif;font-weight:400;color:#f6d77a}
.tq-row.otro{opacity:.5}
.role2 b .tagvivo{font-size:10.5px;grid-row:auto}
body.tq-on .cta{background:linear-gradient(rgba(36,21,11,0),#24150b 45%)}
body.tq-on .top{gap:6px}body.tq-on .top .pill{padding:7px 10px;font-size:15px;min-width:auto}
body.tq-on .role2 b .tagvivo{font:800 10px system-ui;background:rgba(0,0,0,.35);color:#bff7c4;letter-spacing:.08em;text-shadow:none;vertical-align:middle}
body.tq-on .role2>span{display:grid;place-items:center;width:54px}.esc-ico{font-style:normal;font-size:40px;line-height:1;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
body.tq-on .role2>span .juance{width:52px;height:52px;display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
body.tq-on .role2>span .naipe{width:36px;height:auto;display:block;transform:rotate(-8deg);filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
body.tq-on .tq-resp .btn[data-a=quiero]{background:linear-gradient(#2f8a3a,#1b5e20)!important;color:#fff!important}
`;const el=document.createElement("style");el.textContent=css;document.head.appendChild(el)})();

/* ======================= Paisanos: avatares gauchos para elegir ======================= */
// [piel, sombrero (null = paisana con vincha), poncho, pelo, bigote, barba, trenzas]
const TQ_AVS=[["#eab68c","#24160c","#9f1239","#3a2414",1,0,0],["#d9a07a","#5a3a1f","#1e3a8a","#2b1a0d",1,1,0],["#c68a5e","#7a6a5a","#3f6212","#1a1008",1,0,0],
  ["#f0c8a0","#1e3a5f","#b45309","#8a5a2b",0,0,0],["#eab68c",null,"#be185d","#3a2414",0,0,1],["#d9a07a","#6b4a2b","#7c2d12","#cfcfcf",1,1,0],
  ["#c68a5e",null,"#0f766e","#1a1008",0,0,1],["#f0c8a0","#24160c","#4338ca","#c47a3a",1,0,0],["#eab68c","#8a5a2b","#a16207","#5b5b5b",1,0,0],["#d9a07a",null,"#9f1239","#6b3b1a",0,0,1]];
function tqAvatar(i){const [sk,hat,po,pelo,big,bar,muj]=TQ_AVS[i%TQ_AVS.length],ln="#3a2414";
  return`<svg viewBox="0 0 64 64" class="juance"><circle cx="32" cy="32" r="31" fill="#e8c48a" stroke="#6b4220" stroke-width="2"/>
    ${muj?`<path d="M18 30q-5 16 0 25M46 30q5 16 0 25" stroke="${pelo}" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="18" cy="56" r="2.6" fill="#c1121f"/><circle cx="46" cy="56" r="2.6" fill="#c1121f"/>`:""}
    <path d="M8 58q4-14 24-15 20 1 24 15-10 6-24 6T8 58z" fill="${po}" stroke="${ln}"/><path d="M10 56q22-5 44 0" stroke="#f6c431" stroke-width="2" stroke-dasharray="3 2" fill="none"/>
    <path d="M26 43l6 7 6-7z" fill="#f5efe0" stroke="${ln}" stroke-width=".8"/>
    <ellipse cx="18.5" cy="33" rx="3" ry="4" fill="${sk}" stroke="${ln}"/><ellipse cx="45.5" cy="33" rx="3" ry="4" fill="${sk}" stroke="${ln}"/>
    <ellipse cx="32" cy="32" rx="13" ry="14.5" fill="${sk}" stroke="${ln}" stroke-width="1.2"/>
    ${bar?`<path d="M20 34q0 15 12 16 12-1 12-16-5 6-12 6t-12-6z" fill="${pelo}"/>`:""}
    <ellipse cx="27" cy="30.5" rx="1.4" ry="1.8" fill="#2a1a10"/><ellipse cx="37" cy="30.5" rx="1.4" ry="1.8" fill="#2a1a10"/>
    <path d="M24 26.6q3-2 6-.4M34 26.2q3-1.6 6 .4" stroke="${muj?ln:pelo}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    ${muj?`<circle cx="24.5" cy="36" r="2.2" fill="#f4978e" opacity=".7"/><circle cx="39.5" cy="36" r="2.2" fill="#f4978e" opacity=".7"/>`:""}
    <path d="M32 31.5q-2.4 5 .4 5.6" stroke="#b9805a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    ${big?`<path d="M23 40q4.5-4.5 9-2 4.5-2.5 9 2-4.5 1.2-9-.6-4.5 1.8-9 .6z" fill="${pelo}"/>`:""}<path d="M28.5 42.6q3.5 2.2 7 0" stroke="#7a2a1a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    ${hat?`<ellipse cx="32" cy="20" rx="22" ry="4.5" fill="${hat}"/><path d="M20 20.4q0-12 12-12t12 12z" fill="${hat}"/><path d="M20.6 17.2h22.8" stroke="#c9a24a" stroke-width="2"/>`
      :`<path d="M18 30q-1-19 14-19t14 19q-5-9-14-9t-14 9z" fill="${pelo}"/><path d="M17.5 23q14.5-10 29 0" stroke="${po}" stroke-width="3.6" fill="none"/>`}</svg>`}
const tqAvHTML=(e,av)=>av==="juance"?TQ_JUANCE:/^g\d$/.test(e||"")?tqAvatar(+e.slice(1)):`<span class="emo1">${esc(e||"🙂")}</span>`;
const tqMiAv=()=>store.get("truco.av","g"+(Math.random()*TQ_AVS.length|0));
function tqPaisanoHTML(av){return`<div class="box"><div class="h3" style="margin:0 0 8px">Tu nombre</div><input class="input" id="jn" maxlength="14" placeholder="Ej: Tío Carlos" value="${esc(store.get("bingo.nombre",S.names[0]||""))}">
  <div class="h3" style="margin:14px 0 8px">Elegí tu paisano</div><div class="tq-avs" id="tqAvs">${TQ_AVS.map((_,i)=>`<button class="${"g"+i===av?"on":""}" data-v="g${i}" aria-label="Paisano ${i+1}">${tqAvatar(i)}</button>`).join("")}</div></div>`}
function tqPaisanoBind(set){$$("#tqAvs button").forEach(b=>b.onclick=()=>{set(b.dataset.v);click();$$("#tqAvs button").forEach(x=>x.classList.toggle("on",x===b))})}
const TQ_NJ={2:"mano a mano",4:"de a 4 (parejas)",6:"de a 6 (tríos)"};

/* ======================= Cantar con tu propia voz ======================= */
// El celu escucha todo el tiempo y reacciona al toque (no espera a que termines la frase):
// «truco», «quiero retruco», «vale cuatro», «envido», «real envido», «falta envido», «flor», «quiero», «no quiero», «me voy al mazo».
// Para no confundirse con Juance: si lo que escucha es justo lo que Juance acaba de cantar, lo ignora.
const TQO={on:store.get("truco.oido",true),e:null,ctx:null,ult:"",ultT:0,bot:null,err:"",dudoso:null};
const tqOidoOK=()=>!!SR&&navigator.onLine!==false;
const tqMismo=(a,b)=>a&&b&&a.t===b.t&&(a.k||"")===(b.k||"")&&(a.to||0)===(b.to||0);
function tqEco(txt,ms=1800){const el=$("#tqEco");if(!el)return;el.innerHTML=txt;el.classList.add("vivo");clearTimeout(TQO.ecoT);TQO.ecoT=setTimeout(()=>{if($("#tqEco"))$("#tqEco").innerHTML=tqEcoBase();el.classList.remove("vivo")},ms)}
const tqEcoBase=()=>!SR?"":!TQO.on?"Micrófono apagado: cantás con los botones":TQO.err?String(TQO.err).replace(/^🎤\s*/,""):TQO.e?(TQO.ctx&&TQO.ctx.L&&TQO.ctx.L.quiero?"Te cantaron: decí «quiero» o «no quiero»":"Escuchando: decí «envido», «truco», «quiero»…"):"🎤 Tocá acá para cantar con tu voz";
// ---- El "entendedor": relaciona lo que escuchó con el canto más parecido ----
// 1) Pasa todo a cómo SUENA (v=b, z=s, qu=k, sin h…), así «el vino», «en vivo» o «embido» quedan cerca de «envido».
// 2) Compara con frases típicas de cada canto, tolerando letras de más o de menos.
// 3) Solo considera lo que se puede cantar en ese momento (si te cantaron truco, «quiero» es lo esperable).
// 4) Aprende: si no te entendió y enseguida tocás el botón, la próxima vez esa frase ya vale.
const TQ_CMD={
  noquiero:{a:{t:"noquiero"},f:["no quiero","no kiero","no quiero nada","ni a palos","no quieres","no quiere","no te quiero","ni loco","paso","no no","nah"]},
  quiero:{a:{t:"quiero"},f:["quiero","kiero","quiero nomas","dale quiero","quiere","quieres","acepto","si quiero","dale","si","va","de una","obvio","bueno dale","quiero quiero"]},
  truco:{a:{t:"truco",to:2},f:["truco","trucos","truko","te canto truco","truca","trucho"]},
  retruco:{a:{t:"truco",to:3},f:["retruco","re truco","red truco","quiero retruco","retrucos","de truco"]},
  vale4:{a:{t:"truco",to:4},f:["vale cuatro","quiero vale cuatro","vale cuarto","bale cuatro","vale 4"]},
  envido:{a:{t:"envido",k:"envido"},f:["envido","en vivo","el vino","invito","bendito","envidio","envio","embido","en bido","te canto envido","envidia"]},
  real:{a:{t:"envido",k:"real"},f:["real envido","real en vivo","real el vino","real"]},
  falta:{a:{t:"envido",k:"falta"},f:["falta envido","falta en vivo","la falta","falta"]},
  flor:{a:{t:"flor"},f:["flor","tengo flor","flora","flores","flo"]},
  contraflor:{a:{t:"contraflor"},f:["contra flor","contraflor","contra flora","contra flores"]},
  resto:{a:{t:"resto"},f:["contra flor al resto","al resto"]},
  achico:{a:{t:"achico"},f:["con flor me achico","me achico","achico"]},
  mazo:{a:{t:"mazo"},f:["me voy al mazo","al mazo","me voy al maso"],min:.86}};
const TQ_DUDOSOS=new Set(["quiero","envido"]); // pueden seguir («quiero retruco», «envido… real envido»): esperan el final de la frase
function tqFon(s){return norm(String(s).replace(/4/g," cuatro ")).replace(/qu/g,"k").replace(/c([ei])/g,"s$1").replace(/z/g,"s").replace(/c/g,"k").replace(/v/g,"b").replace(/w/g,"u").replace(/h/g,"").replace(/ll/g,"y").replace(/x/g,"ks").replace(/(.)\1+/g,"$1").replace(/\s+/g," ").trim()}
function tqLev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const tqSim=(a,b)=>a&&b?1-tqLev(a,b)/Math.max(a.length,b.length):0;
function tqPuntaje(f,fr){const w=f.split(" "),fw=fr.split(" ").length,fj=fr.replace(/ /g,"");let best=0;
  for(let n=Math.max(1,fw-1);n<=fw+1;n++)for(let i=0;i+n<=w.length;i++)best=Math.max(best,tqSim(w.slice(i,i+n).join(""),fj));return best}
const TQ_FON={};Object.entries(TQ_CMD).forEach(([k,c])=>TQ_FON[k]=c.f.map(tqFon));
const tqAprendido=()=>store.get("truco.aprendido",{});
// Devuelve el canto más parecido {k,a,sc} o null. "permitido" filtra por lo que se puede cantar ahora.
function tqEntender(txt,permitido){const f=tqFon(txt);if(!f)return null;const apr=tqAprendido();let best=null;
  for(const [k,c] of Object.entries(TQ_CMD)){if(permitido&&!permitido(c.a))continue;
    const frases=TQ_FON[k].concat(Object.keys(apr).filter(x=>apr[x]===k));
    for(const fr of frases){const sc=tqPuntaje(f,fr),len=fr.replace(/ /g,"").length,min=c.min||(len<=4?.75:.68);
      if(sc<min)continue;
      if(!best||sc>best.sc+.001||(Math.abs(sc-best.sc)<=.001&&len>best.len))best={k,a:c.a,sc,len}}}
  return best}
const tqPermite=L=>a=>a.t==="truco"?L.truco===a.to:a.t==="envido"?(L.envido||[]).includes(a.k):a.t==="quiero"||a.t==="noquiero"?!!L.quiero:a.t==="flor"?!!L.flor:a.t==="mazo"?!!L.mazo:(L.floresp||[]).includes(a.t);
const tqParse=t=>{const b=tqEntender(t,null);return b?b.a:null}; // sin contexto (para reconocer lo que canta Juance)
const TQ_NOMBRE={noquiero:"No quiero",quiero:"¡Quiero!",truco:"¡Truco!",retruco:"¡Retruco!",vale4:"¡Vale cuatro!",envido:"¡Envido!",real:"¡Real envido!",falta:"¡Falta envido!",flor:"¡Flor!",contraflor:"¡Contra flor!",resto:"¡Al resto!",achico:"Me achico",mazo:"Al mazo"};
// clave del canto que hizo alguien con los botones (para aprender)
function tqClaveDe(a,L){if(a.t==="truco")return{2:"truco",3:"retruco",4:"vale4"}[L.truco]||null;if(a.t==="envido")return a.k;return TQ_CMD[a.t]?a.t:null}
function tqAprender(a,L){const d=TQO.dudoso;if(!d||Date.now()-d.t>6000)return;TQO.dudoso=null;const k=tqClaveDe(a,L);if(!k||d.fon.length<3||d.fon.split(" ").length>4)return;
  const apr=tqAprendido();apr[d.fon]=k;const ks=Object.keys(apr);if(ks.length>60)delete apr[ks[0]];store.set("truco.aprendido",apr);
  toast(`🧠 Aprendí: cuando decís «${d.txt}» es ${TQ_NOMBRE[k]}`)}
function tqOidoAplica(best,txt){const c=TQO.ctx;if(!c||!c.L)return false;
  // eco de Juance: lo que él acaba de cantar no cuenta como tuyo
  if(TQO.bot&&Date.now()-TQO.bot.t<3500&&tqMismo(best.a,TQO.bot.a))return false;
  const act=best.a.t==="truco"?{t:"truco"}:best.a;
  const k=JSON.stringify(act);if(k===TQO.ult&&Date.now()-TQO.ultT<2500)return true;TQO.ult=k;TQO.ultT=Date.now();TQO.dudoso=null;
  tqEco(`🎤 «${esc(txt.trim())}» → <b>${TQ_NOMBRE[best.k]}</b>`,2400);vib(25);TQO.porVoz=true;c.send(act);return true}
function tqOidoPill(){if(typeof tqMusAjustar==="function")tqMusAjustar();$$(".tq-oido").forEach(b=>{b.classList.toggle("vivo",!!TQO.e);b.classList.toggle("apag",!TQO.on)});const el=$("#tqEco");if(el&&!el.classList.contains("vivo"))el.innerHTML=tqEcoBase()}
function tqOido(on){if(!SR)return;
  if(!on){if(TQO.e){TQO.e.stop();TQO.e=null}tqOidoPill();return}
  if(TQO.e||!TQO.on){tqOidoPill();return}
  if(!tqOidoOK()){TQO.err="📴 Para cantar con la voz hace falta internet";tqOidoPill();return}
  noNet=false;TQO.err="";
  const e=ear({continuous:true,onText:ev=>{
      const c=TQO.ctx,perm=c&&c.L?tqPermite(c.L):()=>false;
      for(let i=ev.resultIndex;i<ev.results.length;i++){const r=ev.results[i];let best=null,btx="";
        for(let j=0;j<r.length;j++){const tx=r[j].transcript,b=tqEntender(tx,perm);if(b&&(!best||b.sc>best.sc)){best=b;btx=tx}}
        const tx0=(r[0]&&r[0].transcript||"").trim();
        if(!r.isFinal){ // mientras habla
          if(best&&best.sc>=.85&&!TQ_DUDOSOS.has(best.k)){clearTimeout(TQO.espera);if(tqOidoAplica(best,btx))return}
          else if(best&&best.sc>=.8){ // «quiero» / «envido»: espera medio segundo por si sigue la frase, y canta
            clearTimeout(TQO.espera);const b=best,tb=btx;tqEco(`🎤 «${esc(tx0)}»…`,1200);TQO.espera=setTimeout(()=>tqOidoAplica(b,tb),550)}
          else if(tx0)tqEco(`🎤 «${esc(tx0)}»…`,1200);continue}
        clearTimeout(TQO.espera);
        if(best){if(tqOidoAplica(best,btx))return}
        else if(tx0&&Date.now()-TQO.ultT<2500){} // ya respondiste hace un toque: no molesta con avisos
        else if(tx0){const sinCtx=tqEntender(tx0,null);
          if(sinCtx)tqEco(`🎤 «${esc(tx0)}» → ${TQ_NOMBRE[sinCtx.k]}, pero ahora no se puede`,2200);
          else{TQO.dudoso={fon:tqFon(tx0),txt:tx0,t:Date.now()};tqEco(`🎤 «${esc(tx0)}» · no te entendí: tocá el botón y aprendo`,2600)}}}},
    onEnd:()=>{TQO.e=null;
      if(S.jury===false){TQO.err="🎤 Sin permiso de micrófono: activalo en el navegador";S.jury=true}
      else if(noNet)TQO.err="📴 Para cantar con la voz hace falta internet";
      tqOidoPill();
      if(TQO.on&&!TQO.err)later(()=>tqOido(true),1200)}}); // si se cortó solo, vuelve a escuchar
  TQO.e=e;tqOidoPill()}
const TQ_FLORCITA=`<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" style="display:block;margin:1px auto 0">${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="10" cy="5" rx="2.3" ry="4" fill="#f6d77a" transform="rotate(${a} 10 10)"/>`).join("")}<circle cx="10" cy="10" r="2.6" fill="#9b5a1c" stroke="#f6d77a" stroke-width="1"/></svg>`;
const TQ_MIC=`<svg class="tq-mic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.6" y="2.5" width="6.8" height="11.5" rx="3.4" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5M8.3 21h7.4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
function tqOidoBtn(){return SR?`<button class="pill tq-oido ${TQO.e?"vivo":""} ${TQO.on?"":"apag"}" aria-label="Cantar con tu voz">${TQ_MIC}</button>`:""}
function tqOidoBind(root){root.querySelectorAll(".tq-oido").forEach(b=>b.onclick=()=>{TQO.on=!TQO.on;store.set("truco.oido",TQO.on);TQO.err="";
  if(TQO.on){tqOido(true);toast("🎤 Cantá nomás: «truco», «quiero», «envido», «flor»…")}else{tqOido(false);toast("Micrófono apagado: cantás con los botones")}});
  const eco=root.querySelector("#tqEco");if(eco)eco.onclick=()=>{if(!TQO.on){TQO.on=true;store.set("truco.oido",true)}TQO.err="";if(TQO.e){TQO.e.stop();TQO.e=null}tqOido(true)}}

const _stopAllOido=stopAll;stopAll=function(){TQO.e=null;TQO.ctx=null;_stopAllOido()};

/* ======================= Pantalla de la mesa (igual para todos los modos) ======================= */
function tqView(st,c){
  const s=c.pub,me=c.me,n=s.n,myT=me>=0?me%2:0,h=c.hand?c.hand.h||[]:[],o=c.hand?c.hand.o||[]:[];
  const L=me>=0&&!c.busy?tqLegal(s,me,o):{envido:[],floresp:[]};
  TQO.ctx=me>=0?{L,send:c.send}:null;
  const nm=i=>i===me?"Vos":esc(s.seats[i].nombre);
  const tn=t=>n===2?(me>=0?(t===myT?"Vos":nm(1-me)):nm(t)):(me>=0?(t===myT?"Nosotros":"Ellos"):"Equipo "+"AB"[t]);
  const ord=me>=0?Array.from({length:n},(_,k)=>(me+1+k)%n):Array.from({length:n},(_,k)=>k);
  const d=me>=0?tqDuelo(s,me):s.duelos[0],pica=!!s.picaMano,rival=pica&&me>=0?d.seats.find(x=>x!==me):-1;
  const teams=me>=0?[myT,1-myT]:[0,1],fin=s.fase==="fin",over=s.fase==="partida",p=d.pend,pendMe=!!(p&&me>=0&&p.resp===myT&&s.fase==="mano"&&d.fase==="mano");
  const quien=pk=>pica&&me>=0?nm(rival):tn(pk);
  const ultJ=[...(s.hist||[])].reverse().find(e=>e.t==="jugar"),animC=ultJ&&ultJ.id>(TQO.anim||0)?ultJ.c:null;if(ultJ)TQO.anim=Math.max(TQO.anim||0,ultJ.id);
  const cell=(seat,b)=>{const x=s.mesa[seat].find(m=>m.b===b);return x?tqCard(x.c,"sm"+(tqDuelo(s,seat).bazasS[b]===seat?" won":"")+(x.c===animC?(seat===me?" nueva mia":" nueva"):"")):`<div class="tslot"></div>`};
  const bz=b=>{if(b>=d.bazas.length)return"<span></span>";const w=d.bazas[b];
    return`<span class="tq-bz ${w<0||me<0?"":w===myT?"ok":"ko"}">${w<0?"parda":me<0?tn(w):w===myT?(n===2?"✔ tuya":"✔ nuestra"):(n===2?"✖ suya":"✖ de ellos")}</span>`};
  let status;
  if(over)status="";
  else if(fin&&s.res&&s.res.pica){const a=s.res.pts[teams[0]],b=s.res.pts[teams[1]];status=`🗡️ Pica pica: <b>${tn(teams[0])} +${a}</b> · ${tn(teams[1])} +${b}`}
  else if(fin){const r=s.res;status=`🏆 Mano para <b>${tn(r.w)}</b> · +${r.pts}${r.why==="noquiero"?" (no quisieron)":r.why==="mazo"?" (al mazo)":""}`}
  else if(d.fase==="fin"){const r=d.res;status=`${r.w===myT?"✔":"✖"} Tu duelo: +${r.pts} ${tn(r.w)}. Esperando que terminen los otros…`}
  else if(p)status=pendMe?"":`⏳ Esperando la respuesta de <b>${pica?nm(d.seats.find(x=>x%2===p.resp)):tn(p.resp)}</b>…`;
  else status=d.turn===me?(c.sel?"Tocala de nuevo o deslizala para arriba 👆":(TQO.e?`${TQ_MIC} <b>Te toca</b>: deslizá una carta o cantá con tu voz…`:`👉 <b>Te toca</b>: deslizá una carta para arriba`)):`Juega <b>${nm(d.turn)}</b>…`;
  const fr=d.env.florR;
  const envTxt=fr?`🌼 Flor: ${nm(fr.s)}${fr.why==="achico"?" (se achicaron)":fr.why!=="flor"?` con ${fr.val}`:""} (+${fr.pts})`:d.env.estado==="cerrado"&&!d.env.flor?(d.env.noq?`Envido no querido: +${d.env.pts} ${tn(d.env.gana)}`:`🎯 Envido: ${nm(d.env.s)} con ${d.env.tanto} (+${d.env.pts})`):"";
  const nivTxt=d.truco.nivel>1?`${TQ_NOM[d.truco.nivel]} querido: la mano vale ${d.truco.nivel}`:"";
  const voz=TQO.e?`<p class="tq-vozh">🎤 Podés responder con tu voz</p>`:"";
  let pendH="";
  if(pendMe&&p.k==="flor")pendH=`<div class="tq-pend"><small>${quien(p.por)} ${n===2||pica?"cantó":"cantaron"}</small><h3>¡Flor!</h3><p>Ustedes también tienen flor. ¿Qué hacen?</p>${tqFlor(o)?`<p class="tq-mio">Tu flor: <b>${tqFlorVal(o)}</b></p>`:""}
      <div class="tq-sube"><button data-a="contraflor">¡Contra flor! (6)</button><button data-a="resto">¡Al resto!</button><button data-a="achico">Me achico (+4 ellos)</button></div>${voz}</div>`;
  else if(pendMe){const tit=p.k==="truco"?TQ_TXT[TQ_CANTO[p.to]]:p.cadena.map(k=>TQ_TXT[k]).join(" ");
    const si=p.k==="truco"?`se juegan ${p.to}`:p.cadena.includes("falta")?"se juega la falta":`se juegan ${p.cadena.reduce((a,k)=>a+(k==="real"?3:2),0)}`;
    const no=p.k==="truco"?d.truco.nivel:tqEnvNoQ(p.cadena);
    pendH=`<div class="tq-pend"><small>${quien(p.por)} ${n===2||pica?"cantó":"cantaron"}</small><h3>${tit}</h3><p>Si querés, ${si}. Si no, ${n===2||pica?"se lleva":"se llevan"} ${no}.</p>
      ${p.k==="envido"||L.envido.length?`<p class="tq-mio">Tu envido: <b>${tqTanto(o)}</b>${tqFlor(o)&&s.conFlor?` · ¡tenés <b>flor</b>!`:""}</p>`:""}
      ${L.flor?`<button class="btn tq-florb" data-a="flor">🌼 ¡FLOR!</button>`:""}
      <div class="tq-resp"><button class="btn" data-a="quiero">¡Quiero!</button><button class="btn ghost" data-a="noquiero">No quiero</button></div>
      ${L.truco||L.envido.length?`<div class="tq-sube">${L.truco?`<button data-a="truco">${TQ_TXT[TQ_CANTO[L.truco]]}</button>`:""}${L.envido.map(k=>`<button data-a="envido" data-k="${k}">${p.k==="truco"&&k==="envido"?"El envido está primero":TQ_TXT[k]}</button>`).join("")}</div>`:""}
      ${voz}<button class="tq-mazo" data-a="mazo">Irme al mazo</button></div>`}
  const bar=me>=0&&!p&&!fin&&!over&&d.fase==="mano"?`${L.flor?`<button class="btn tq-florb" data-a="flor">🌼 ¡Tengo FLOR!</button>`:""}<div class="tq-bar"><button class="btn ghost sm" data-a="env" ${L.envido.length?"":"disabled"}>Envido ▾</button><button class="btn sm" data-a="truco" ${L.truco?"":"disabled"}>${L.truco?{2:"¡Truco!",3:"¡Retruco!",4:"¡Vale 4!"}[L.truco]:"Truco"}</button><button class="btn ghost sm" data-a="mazo" ${L.mazo?"":"disabled"}>Mazo</button></div>
    <div class="tq-envm" hidden>${L.envido.map(k=>`<button data-a="envido" data-k="${k}">${TQ_TXT[k].replace(/[¡!]/g,"")}</button>`).join("")}</div>`:"";
  const overH=over?`<div class="tq-over"><div class="tq-trofeo">🏆</div><h3>${me<0?`¡Ganó ${n===2?"":"el "}${tn(s.ganador)}!`:s.ganador===myT?(n===2?"¡Ganaste!":"¡Ganamos!"):(n===2?`¡Ganó ${nm(1-me)}!`:"¡Ganaron ellos!")}</h3><p>${s.pts[teams[0]]} a ${s.pts[teams[1]]}</p>${c.onRevancha?`<button class="btn" data-a="revancha">🔁 Revancha</button>`:`<p class="hint">Esperando la revancha de ${esc(s.seats[0].nombre)}…</p>`}</div>`:"";
  st.innerHTML=`<div class="top tq-top"><div class="tq-vsg">${c.code?`<div class="pill live">Mesa ${c.code}</div>`:`<div class="pill">vs Juance</div>`}${c.code?tqVozBtn():tqOidoBtn()}</div>${tqMusBtn()}<div class="pill tq-manop">Mano ${s.manoN}</div></div>
    <div class="tq-score">${teams.map((t,i)=>`<div class="tq-team ${me>=0&&t===myT?"me":""}"><small>${tn(t)}</small><b>${s.pts[t]}</b>${tqFos(s.pts[t],s.meta)}</div>`+(i===0?`<div class="tq-meta"><span>a</span><b>${s.meta}</b><i>${s.conFlor?"🌼":TQ_FLORCITA}</i></div>`:"")).join("")}</div>
    ${pica?`<div class="tq-pica">🗡️ <b>¡Pica pica!</b> Cada uno mano a mano con el de enfrente${me>=0?` · vos contra <b>${nm(rival)}</b>`:""}</div>`:""}
    <div class="tq-mesa n${n}">${ord.map(seat=>{const dd=tqDuelo(s,seat);return`<div class="tq-row ${me>=0&&seat%2===myT?"amigo":""} ${pica&&me>=0&&!d.seats.includes(seat)?"otro":""}" data-seat="${seat}"><div class="tq-who ${!dd.pend&&dd.fase==="mano"&&s.fase==="mano"&&dd.turn===seat?"turn":""}"><i>${tqAvHTML(s.seats[seat].emoji,s.seats[seat].av)}</i><span><b>${nm(seat)}</b><small>${pica&&me>=0&&seat===rival?"🗡️ tu rival":s.dealer===seat?"🃏 reparte":dd.mano===seat?"✋ es mano":n>=4&&me>=0&&seat%2===myT&&seat!==me?"🤝 compañero":""}</small>${seat!==me&&s.fase==="mano"?`<span class="tq-backs">${"<i></i>".repeat(3-s.mesa[seat].length)}</span>`:""}</span>${s.bub&&s.bub.s===seat?`<em class="tq-bub">${TQ_TXT[s.bub.k]}</em>`:""}${TQS[seat]&&TQS[seat].hasta>Date.now()&&(me<0||seat%2===myT)?tqSenaHTML(tqSena(TQS[seat].k)):""}</div>${[0,1,2].map(b=>cell(seat,b)).join("")}</div>`}).join("")}
      <div class="tq-row tq-foot"><span></span>${[0,1,2].map(bz).join("")}</div></div>
    ${status?`<div class="tq-status">${status}</div>`:""}${envTxt||nivTxt?`<div class="tq-info">${[nivTxt,envTxt].filter(Boolean).join(" · ")}</div>`:""}
    ${overH}${pendH}
    ${c.ayuda&&me>=0&&!over&&!fin&&typeof tqAyuda==="function"?tqAyuda(s,d,me,o,h,L,p,pendMe):""}${me>=0&&!over?`${d.baza===0&&d.env.estado==="libre"&&!fin&&o.length?`<div class="tq-tanto">Tu envido: <b>${tqTanto(o)}</b>${s.conFlor&&tqFlor(o)?` · 🌼 <b>¡flor!</b>`:""}</div>`:""}<div class="tq-hand">${h.map(cd=>tqCard(cd,(cd===c.sel&&L.jugar?"sel ":"")+(L.jugar?"":"dis"))).join("")}</div>`:me<0?`<p class="hint">👀 Estás mirando la mesa</p>`:""}
    ${bar}${c.onSena&&n>=4&&me>=0&&s.fase==="mano"?`<button class="tq-senab" data-a="senas">🤫 Hacerle una seña a tu equipo</button>`:""}
    ${c.code?tqVozBar():me>=0&&!over&&SR?`<div class="tq-ecow"><i class="tq-ola"></i>${TQ_MIC}<div class="tq-eco" id="tqEco">${tqEcoBase()}</div><i class="tq-ola der"></i></div>`:""}`;
  tqMusBind(st);if(c.code)tqVozBind(st);else tqOidoBind(st);
  st.querySelectorAll(".tq-hand .tcard").forEach(el=>{const cd=el.dataset.c;
    el.onpointerdown=e=>{if(!L.jugar)return;try{el.setPointerCapture(e.pointerId)}catch(_){}const x0=e.clientX,y0=e.clientY;let dx=0,dy=0,mov=false;el.classList.add("drag");
      el.onpointermove=ev=>{dx=ev.clientX-x0;dy=ev.clientY-y0;if(Math.abs(dx)>6||Math.abs(dy)>6)mov=true;if(mov)el.style.transform=`translate(${dx}px,${Math.min(dy,24)}px) rotate(${dx/10}deg)`;el.classList.toggle("tira",dy<-60)};
      const fin=ev=>{el.onpointermove=el.onpointerup=el.onpointercancel=null;el.classList.remove("drag","tira");
        if(ev.type==="pointerup"&&mov&&dy<-60){tqVuela(el);el.style.visibility="hidden";c.send({t:"jugar",c:cd});return}
        el.style.transform="";if(ev.type==="pointerup"&&!mov){if(c.sel===cd){tqVuela(el);el.style.visibility="hidden";c.send({t:"jugar",c:cd})}else{click();c.setSel(cd)}}};
      el.onpointerup=fin;el.onpointercancel=fin}});
  st.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==="env"){const m=st.querySelector(".tq-envm");m.hidden=!m.hidden;click();return}
    if(a==="revancha"){click();c.onRevancha();return}
    if(a==="senas"){click();tqSenaElegir(c);return}
    if(a==="mazo"&&!confirm("¿Te vas al mazo? Pierden esta mano."))return;
    const act=a==="envido"?{t:"envido",k:b.dataset.k}:{t:a};tqAprender(act,L);
    click();c.send(act)});
}
// Sonidos, voces y avisos. Contra el celu hablan Juance y los paisanos (voz + globito); en vivo cada uno canta con su propia voz.
function tqSonidos(s,seen,me,{local=false,host=false}={}){
  const evs=(s.hist||[]).filter(e=>e.id>seen),voces=[];let last=seen;
  const nm=i=>i===me?"Vos":s.seats[i]?s.seats[i].nombre:"?",J=(k,seat)=>voces.push({k,seat}),N=k=>voces.push({k});
  const juance=s.seats.findIndex(x=>x.av==="juance");
  evs.forEach(e=>{last=Math.max(last,e.id);const bot=local&&e.s>=0&&e.s!==me;
    switch(e.t){
      case "canto":tqGrito(TQ_TXT[e.k],nm(e.s));if(bot)J("truco_"+e.k,e.s);else if(e.s===me){if(TQO.porVoz)TQO.porVoz=false;else tqCantoMio(e.k)}else{tone(700,.12,"square",.06);tone(940,.14,"square",.05,.1)}vib([60,40,60]);break;
      case "quiero":case "noquiero":case "mazo":tqGrito(TQ_TXT[e.t],nm(e.s),1);if(bot)J("truco_"+e.t,e.s);else if(e.s===me){if(TQO.porVoz)TQO.porVoz=false;else tqCantoMio(e.t)}else tone(600,.1,"triangle",.08);break;
      case "jugar":tone(420,.06,"triangle",.1);vib(8);break;
      case "baza":if(e.w<0&&local)N("truco_parda");break;
      case "envido":bigNotice("🎯",`Envido para ${esc(nm(e.s))}`,`${e.tanto} de envido · +${e.pts}`,3200);
        if(local){if(e.s!==me)J("truco_t_"+e.tanto,e.s);else if(e.ls>=0)J("truco_buenas",e.ls)}break;
      case "florres":bigNotice("🌼",`Flor para ${esc(nm(e.s))}`,e.why==="achico"?"Se achicaron · +4":e.why==="flor"?`+${e.pts}`:`${e.val} de flor · +${e.pts}`,3200);break;
      case "fin":if(local&&juance>=0&&(!e.seats||e.seats.includes(juance))){if(e.w===juance%2&&Math.random()<.6)J("truco_mano_gana",juance);else if(e.w!==juance%2&&Math.random()<.5)J("truco_mano_pierde",juance)}else ding();break;
      case "buenas":if(local)N("truco_buenas15");break;
      case "partida":fanfare();confetti(160);if(local&&juance>=0)J(e.w===me%2?"truco_juance_pierde":"truco_juance_gana",juance);break;
      case "reparte":noise(.22,.1);if(e.pica){bigNotice("🗡️","¡Pica pica!","Cada uno mano a mano con el de enfrente",3200);if(local)N("truco_pica")}break}});
  voces.forEach((v,i)=>{const f=()=>{const txt=tqVoz(v.k);if(v.seat!=null)tqDice(txt,s.seats[v.seat])};i?later(f,i*1500):f()});
  return last}

/* ======================= Más vida: tus cantos suenan, gritos en pantalla, cartas que vuelan ======================= */
const TQ_MIS=[["envido","¡Envido!"],["real","¡Real envido!"],["falta","¡Falta envido!"],["truco","¡Truco!"],["retruco","¡Quiero retruco!"],["vale4","¡Quiero vale cuatro!"],
  ["quiero","¡Quiero!"],["noquiero","¡No quiero!"],["flor","¡Flor!"],["contraflor","¡Contra flor!"],["resto","¡Contra flor al resto!"],["achico","Con flor me achico"],["mazo","Me voy al mazo"]];
const tqMiVozKey=k=>"juntada.truco.voz."+k;
const tqMiGrab=k=>{try{return localStorage.getItem(tqMiVozKey(k))}catch(e){return null}};
// Suena tu canto: tu propia grabación si la hiciste, si no «tu cantor». (Si lo cantaste con la voz, no repite.)
function tqCantoMio(k){if(!S.sound)return;const cmd=TQ_CMD[k];if(cmd)TQO.bot={a:cmd.a,t:Date.now()};const d=tqMiGrab(k);
  try{if(d){if(VOICE_A)VOICE_A.pause();VOICE_A=new Audio(d);VOICE_A.play().catch(()=>{})}else{tone(700,.12,"square",.06);tone(940,.14,"square",.05,.1)}
    if(VOICE_A)VOICE_A.addEventListener("ended",()=>{if(TQO.bot)TQO.bot.t=Date.now()})}catch(e){}}
// Grito grande en el medio de la pantalla
function tqGrito(txt,quien,chico){$$(".tq-grito").forEach(x=>x.remove());const d=document.createElement("div");d.className="tq-grito"+(chico?" chico":"");
  d.innerHTML=`${quien?`<small>${esc(quien)}</small>`:""}<b>${txt}</b>`;document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}
// La carta vuela de tu mano a la mesa
function tqVuela(el){try{const r=el.getBoundingClientRect(),m=$(".tq-mesa"),mr=m?m.getBoundingClientRect():{left:r.left,top:r.top-220,width:r.width,height:0};
  const cl=el.cloneNode(true);cl.classList.remove("sel","drag","dis");cl.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:90;pointer-events:none;transform:none`;
  document.body.appendChild(cl);const tx=mr.left+mr.width/2-(r.left+r.width/2),ty=mr.top+mr.height*.72-(r.top+r.height/2);
  cl.animate([{transform:"translate(0,0) rotate(0) scale(1)"},{transform:`translate(${tx}px,${ty}px) rotate(${Math.random()*40-20}deg) scale(.5)`,opacity:.15}],{duration:380,easing:"cubic-bezier(.3,.7,.4,1)"}).onfinish=()=>cl.remove();
  noise(.18,.12);vib(15)}catch(e){}}
// Grabar tus cantos con tu propia voz (quedan guardados en el celu)
function tqGrabar(){let grabando=null;
  const draw=()=>{$("#sheetPanel").innerHTML=`<div class="grab"></div><div class="tq-grtit">🎙️ Tus cantos con tu voz</div>
    <p class="hint">Tocá ● y cantá cada uno (tenés 2 segundos). Cuando lo toques en el juego, suena tu voz. Si no grabás alguno, lo canta «tu cantor».</p>
    <div class="tq-grs">${TQ_MIS.map(([k,tx])=>{const tiene=!!tqMiGrab(k);return`<div class="tq-gr ${tiene?"ok":""}"><b>${tx}</b><button data-g="${k}" class="grb">${grabando===k?"■ Grabando…":tiene?"● Otra vez":"● Grabar"}</button><button data-p="${k}" ${tiene?"":"disabled"} aria-label="Escuchar">▶</button><button data-d="${k}" ${tiene?"":"disabled"} aria-label="Borrar">✕</button></div>`}).join("")}</div>
    <button class="btn" id="grOk">Listo</button>`;
    $$("#sheetPanel [data-g]").forEach(b=>b.onclick=()=>rec(b.dataset.g));
    $$("#sheetPanel [data-p]").forEach(b=>b.onclick=()=>{const d=tqMiGrab(b.dataset.p);if(d)new Audio(d).play().catch(()=>{})});
    $$("#sheetPanel [data-d]").forEach(b=>b.onclick=()=>{try{localStorage.removeItem(tqMiVozKey(b.dataset.d))}catch(e){}draw()});
    $("#grOk").onclick=()=>closeSheet()};
  const rec=async k=>{if(grabando){if(grabando.mr&&grabando.mr.state==="recording")grabando.mr.stop();return}
    if(!navigator.mediaDevices||!window.MediaRecorder){toast("Este celu no deja grabar audio");return}
    let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast("🎤 Sin permiso de micrófono");return}
    const mr=new MediaRecorder(st),ch=[];grabando={k,mr};mr.ondataavailable=e=>ch.push(e.data);
    mr.onstop=()=>{st.getTracks().forEach(x=>x.stop());const b=new Blob(ch,{type:mr.mimeType||"audio/webm"}),fr=new FileReader();
      fr.onload=()=>{try{localStorage.setItem(tqMiVozKey(k),fr.result);toast("✔ ¡Grabado!");new Audio(fr.result).play().catch(()=>{})}catch(e){toast("No hay lugar para guardar la grabación")}grabando=null;draw()};fr.readAsDataURL(b)};
    mr.start();vib(30);draw();setTimeout(()=>{if(mr.state==="recording")mr.stop()},2200)};
  draw();$("#sheet").classList.add("show")}
const tqGrabarBtn=()=>`<button class="btn ghost sm" id="tqGrabar">🎙️ Grabá tus cantos con tu voz</button>`;
function tqGrabarBind(){const b=$("#tqGrabar");if(b)b.onclick=()=>{click();tqGrabar()}}

/* ======================= Señas argentinas (de a 4 y de a 6): solo las ve tu equipo ======================= */
const TQ_SENAS=[
  {k:"1e",e:"🤨",g:"Levanta las cejas",c:"Ancho de espada"},{k:"1b",e:"😉",g:"Guiña el ojo",c:"Ancho de basto"},
  {k:"7e",e:"😏",g:"Tuerce la boca a la derecha",c:"Siete de espada"},{k:"7o",e:"😏",g:"Tuerce la boca a la izquierda",c:"Siete de oro",f:1},
  {k:"3",e:"🫦",g:"Se muerde el labio",c:"Tiene un tres"},{k:"2",e:"😗",g:"Hace trompita",c:"Tiene un dos"},
  {k:"1f",e:"😮",g:"Abre la boca",c:"Ancho falso"},{k:"flor",e:"😤",g:"Infla los cachetes",c:"Tiene flor"},
  {k:"env",e:"👂",g:"Se toca la oreja",c:"Tiene buen envido"},{k:"nada",e:"😑",g:"Cierra los ojos",c:"No tiene nada"}];
const tqSena=k=>TQ_SENAS.find(x=>x.k===k);
const TQS={}; // seña que está mostrando cada asiento: {k,hasta}
const tqSenaHTML=x=>`<em class="tq-sena ${x.f?"flip":""}" title="${x.g}"><b>${x.e}</b></em>`;
function tqSenaMostrar(s,seat,k,me){const x=tqSena(k);if(!x)return;TQS[seat]={k,hasta:Date.now()+5000};
  const w=document.querySelector(`.tq-row[data-seat="${seat}"] .tq-who`);if(w){w.querySelectorAll(".tq-sena").forEach(e=>e.remove());w.insertAdjacentHTML("beforeend",tqSenaHTML(x))}
  if(seat!==me){vib([30,60,30]);tone(1200,.05,"sine",.06);tqSenaAviso((s.seats[seat]||{}).nombre||"Tu compañero",x)}}
function tqSenaAviso(nombre,x){$$(".tq-senav").forEach(e=>e.remove());const d=document.createElement("div");d.className="tq-senav";
  d.innerHTML=`<span class="${x.f?"flip":""}">${x.e}</span><div><b>${esc(nombre)} te hizo una seña</b><small>${x.g} · <i>${x.c}</i></small></div>`;
  document.body.appendChild(d);setTimeout(()=>d.classList.add("out"),3800);setTimeout(()=>d.remove(),4300)}
function tqSenaElegir(c){$("#sheetPanel").innerHTML=`<div class="grab"></div><div class="tq-grtit">🤫 Seña a tu equipo</div>
    <p class="hint">Solo la ven tus compañeros. Los rivales no se enteran… salvo que te miren la cara 😏</p>
    <div class="tq-senas">${TQ_SENAS.map(x=>`<button data-k="${x.k}"><span class="${x.f?"flip":""}">${x.e}</span><div><b>${x.g}</b><small>${x.c}</small></div></button>`).join("")}</div>`;
  $$("#sheetPanel .tq-senas button").forEach(b=>b.onclick=()=>{closeSheet();c.onSena(b.dataset.k);toast("🤫 Le hiciste la seña a tu equipo")});
  $("#sheet").classList.add("show")}
// La seña que haría un paisano del celu con lo que le queda en la mano
function tqSenaDe(cs,conFlor){const tiene=c=>cs.includes(c);if(tiene("1e"))return"1e";if(tiene("1b"))return"1b";if(tiene("7e"))return"7e";if(tiene("7o"))return"7o";
  if(conFlor&&tqFlor(cs))return"flor";if(cs.some(c=>tqN(c)===3))return"3";if(cs.some(c=>tqN(c)===2))return"2";if(tiene("1o")||tiene("1c"))return"1f";
  if(cs.length===3&&tqTanto(cs)>=28)return"env";return"nada"}

/* ======================= Arranque según lo que eligió en la intro ======================= */
function trucoStart(st){tqAmbiente();const r=G.trucoRole||"local";if(r==="anotador")return tqAnotador(st);if(r==="escuela")return tqEscuela(st);if(r==="host")return tqHostSetup(st);if(r==="join")return tqJoin(st);return tqLocalSetup(st)}
function tqOpcionesHTML(cfg){return`<div class="box"><div class="h3" style="margin:0 0 8px">¿De a cuántos?</div><div class="seg" id="tqN">${[2,4,6].map(v=>`<button data-v="${v}" class="${cfg.n===v?"on":""}">${v===2?"Mano a mano":"De a "+v}</button>`).join("")}</div>
    <div class="h3" style="margin:14px 0 8px">¿Se juega con flor?</div><div class="seg" id="tqF"><button data-v="0" class="${cfg.flor?"":"on"}">Sin flor</button><button data-v="1" class="${cfg.flor?"on":""}">🌼 Con flor</button></div>
    <p class="hint" style="text-align:left;margin-top:8px">${cfg.flor?"Flor: 3 cartas del mismo palo. Vale 3, y si el otro también tiene: contra flor, al resto o «con flor me achico».":"Sin flor: solo envido y truco."}</p>
    ${cfg.n===6?`<div class="h3" style="margin:14px 0 8px">¿Con pica pica?</div><div class="seg" id="tqP"><button data-v="0" class="${cfg.pica?"":"on"}">Sin pica pica</button><button data-v="1" class="${cfg.pica?"on":""}">🗡️ Con pica pica</button></div>
    <p class="hint" style="text-align:left;margin-top:8px">${cfg.pica?"Desde los 5 puntos hasta faltando 5, se alterna: una mano redonda (los 6) y una de pica pica, donde cada uno juega mano a mano con el de enfrente y los puntos van al equipo.":"Todas las manos se juegan redondas, los 6 juntos."}</p>`:""}</div>`}
function tqOpcionesBind(cfg,redraw){$$("#tqN button").forEach(b=>b.onclick=()=>{cfg.n=+b.dataset.v;click();redraw()});$$("#tqF button").forEach(b=>b.onclick=()=>{cfg.flor=b.dataset.v==="1";click();redraw()});$$("#tqP button").forEach(b=>b.onclick=()=>{cfg.pica=b.dataset.v==="1";click();redraw()})}

/* ---------- Contra Juance, el gaucho del celu (sin internet) ---------- */
const TQ_BOTS=[{nombre:"Doña Rosa",emoji:"g4"},{nombre:"El Tano",emoji:"g2"},{nombre:"La Negra",emoji:"g6"},{nombre:"Don Ramón",emoji:"g5"}];
function tqLocalSetup(st){
  if(G.tqNew){G.tqNew=false;return tqLocal(st,store.get("truco.localcfg",{n:2,meta:15,flor:false}))}
  const cfg=Object.assign({n:2,flor:false,pica:true},store.get("truco.localcfg",{}));let av=tqMiAv();
  const sv=store.get("truco.local",null),seguir=sv&&sv.fase&&sv.fase!=="partida"&&sv.hands&&sv.duelos;
  const draw=()=>{st.innerHTML=`<div class="top">${tqMusBtn()}</div><div class="jhead"><div class="k">🃏 Truco · sin internet</div><h2>Vos contra Juance</h2></div>
    <div class="tq-juance">${TQ_JUANCE}<p>${cfg.n===2?"¡Siéntese, paisano! ¿Cómo lo jugamos?":`¡Arrimen las sillas! Jugás con ${cfg.n===4?"Doña Rosa":"Doña Rosa y La Negra"} contra mi gente.`}</p></div>
    ${tqOpcionesHTML(cfg)}
    <div class="box"><div class="h3" style="margin:0 0 8px">Elegí tu paisano</div><div class="tq-avs" id="tqAvs">${TQ_AVS.map((_,i)=>`<button class="${"g"+i===av?"on":""}" data-v="g${i}">${tqAvatar(i)}</button>`).join("")}</div></div>
    ${seguir?`<button class="btn light" id="tqSeg">▶ Seguir la partida (${sv.pts[0]} a ${sv.pts[1]})</button>`:""}
    <div class="row2"><button class="btn" id="tq15">A 15</button><button class="btn ghost" id="tq30">A 30</button></div>
    <p class="hint">A 30 se juega con malas y buenas.</p>${tqGrabarBtn()}`;
    tqMusBind(st);tqGrabarBind();tqOpcionesBind(cfg,draw);tqPaisanoBind(v=>{av=v;store.set("truco.av",v)});
    if(seguir)$("#tqSeg").onclick=()=>{click();tqLocal(st,{n:sv.n,meta:sv.meta,flor:sv.conFlor,pica:sv.pica},sv)};
    const go=meta=>()=>{click();store.set("truco.av",av);const c={n:cfg.n,meta,flor:cfg.flor,pica:cfg.n===6&&cfg.pica};store.set("truco.localcfg",c);tqLocal(st,c)};
    $("#tq15").onclick=go(15);$("#tq30").onclick=go(30)};
  draw();
}
function tqLocal(st,cfg,resume){
  const run=RUN,JU={nombre:"Juance",emoji:"🤠",av:"juance"},n=cfg.n||2;
  const seats=[{nombre:"Vos",emoji:tqMiAv()},JU,...TQ_BOTS].slice(0,n);
  let s=resume||tqNueva(n,cfg.meta,seats,0,cfg.flor,cfg.pica);s.seats=seats;
  let seen=resume?s.evId:Math.max(0,s.evId-1),sel=null,tok=0;
  if(!resume)later(()=>{if(run===RUN)tqDice(tqVoz("truco_hola"),JU)},500);
  const save=()=>store.set("truco.local",s);
  // ¿quién del celu tiene que jugar o responder ahora? (si le cantan a tu equipo, respondés vos)
  const actor=()=>{if(s.fase!=="mano")return-1;
    for(const d of s.duelos){if(d.fase!=="mano")continue;const p=d.pend;
      if(p){if(p.resp===0&&d.seats.includes(0))continue; // si le cantan a tu equipo y estás en ese duelo, respondés vos
        const cs=d.seats.filter(i=>i%2===p.resp&&i!==0);if(!cs.length)continue;
        if(p.k==="flor"){const f=cs.find(i=>tqFlor(s.orig[i]));if(f!=null)return f}
        const fl=cs.find(i=>tqLegal(s,i).flor);return fl!=null?fl:cs[0]}
      if(d.turn!==0)return d.turn}
    return-1};
  const compas=()=>[...Array(s.n).keys()].filter(i=>i&&i%2===0);
  const senaBot=(seat,ms)=>later(()=>{if(run===RUN&&s.fase==="mano")tqSenaMostrar(s,seat,tqSenaDe(s.hands[seat],s.conFlor),0)},ms);
  let senaMano=0;
  const onSena=k=>{tqSenaMostrar(s,0,k,0);compas().forEach((seat,i)=>senaBot(seat,1300+i*1400))};
  const render=()=>{if(run!==RUN||!st.isConnected)return;tqView(st,{pub:s,me:0,hand:{h:s.hands[0],o:s.orig[0]},sel,ayuda:!!cfg.ayuda,send:a=>act(0,a),setSel:cd=>{sel=cd;render()},onSena:s.n>=4?onSena:null,
    onRevancha:()=>{s=tqNueva(n,cfg.meta,seats,s.evId,cfg.flor,cfg.pica);seen=s.evId-1;sel=null;flow()}})};
  const flow=()=>{seen=tqSonidos(s,seen,0,{local:true});save();render();const t=++tok;
    if(s.n>=4&&s.fase==="mano"&&senaMano!==s.manoN){senaMano=s.manoN;compas().forEach((seat,i)=>{if(Math.random()<.7)senaBot(seat,1800+i*1600+Math.random()*900)})}
    if(s.fase==="mano"){const a=actor();if(a>0)later(()=>{if(t!==tok||run!==RUN)return;const x=tqBot(s,a);if(x&&tqAccion(s,a,x))flow()},800+Math.random()*700)}
    else if(s.fase==="fin")later(()=>{if(t!==tok||run!==RUN)return;tqRepartir(s);sel=null;flow()},3400)};
  const act=(seat,a)=>{if(!tqAccion(s,seat,a))return;if(a.t==="jugar")sel=null;flow()};
  flow();tqOido(true);
}

/* ---------- En vivo: errores y carga ---------- */
const tqLoading=t=>`<div class="spacer"></div><div class="jhead"><div class="tq-spin">${TQ_DORSO}</div><h2>${t}</h2></div><div class="spacer"></div>`;
function tqError(st,e){const msg=String(e&&(e.code||e.message)||e);
  const why=/offline|network|Failed to fetch|import/i.test(msg)?"Para jugar en vivo hace falta internet.":/PERMISSION_DENIED|permission/i.test(msg)?"La mesa no deja entrar (¿el código está bien?).":"No pude conectar con la mesa.";
  st.innerHTML=`<div class="spacer"></div><div class="jhead"><div class="tq-juance" style="margin-bottom:8px">${TQ_JUANCE}</div><h2>Se cortó el alambrado</h2><p>${why}</p><p class="hint" style="margin-top:8px">${esc(msg).slice(0,120)}</p></div><div class="spacer"></div>
    <button class="btn" id="eLoc">🤠 Jugar contra Juance (sin internet)</button><button class="btn ghost" id="eBack">← Volver</button>`;
  $("#eLoc").onclick=()=>{G.trucoRole="local";startGame()};$("#eBack").onclick=()=>openGame("truco")}

/* ---------- En vivo: el que arma la mesa (árbitro) ---------- */
function tqHostSetup(st){
  const cfg=Object.assign({n:2,meta:15,flor:false,pica:true},store.get("truco.cfg",{}));let av=tqMiAv();
  const sv=store.get("truco.host",null),seguir=sv&&sv.s&&sv.s.duelos&&Date.now()-sv.t<6*3600e3&&sv.s.fase!=="partida";
  const draw=()=>{const nom=$("#jn")?$("#jn").value:null;st.innerHTML=`<div class="top">${tqMusBtn()}</div><div class="jhead"><div class="k">🃏 Truco en vivo</div><h2>Armá la mesa</h2><p>Cada uno juega desde su celu, con sus cartas</p></div>
    ${seguir?`<button class="btn light" id="tqSeg">▶ Seguir la mesa ${sv.code} (${sv.s.pts[0]} a ${sv.s.pts[1]})</button>`:""}
    ${tqOpcionesHTML(cfg)}
    <div class="box"><div class="h3" style="margin:0 0 8px">¿A cuánto?</div><div class="seg" id="tqM"><button data-v="15" class="${cfg.meta===15?"on":""}">A 15</button><button data-v="30" class="${cfg.meta===30?"on":""}">A 30</button></div></div>
    ${tqPaisanoHTML(av)}${tqGrabarBtn()}
    <div class="spacer"></div><div class="cta"><button class="btn" id="tqGo">Abrir la mesa →</button></div>`;
    if(nom!==null)$("#jn").value=nom;
    tqMusBind(st);tqOpcionesBind(cfg,draw);$$("#tqM button").forEach(b=>b.onclick=()=>{cfg.meta=+b.dataset.v;click();draw()});
    tqPaisanoBind(v=>{av=v});tqGrabarBind();
    if(seguir)$("#tqSeg").onclick=()=>{click();tqHost(st,sv.cfg,sv.nombre,sv.emoji,sv)};
    $("#tqGo").onclick=()=>{const nom=$("#jn").value.trim();if(!nom){toast("Poné tu nombre 🙂");$("#jn").focus();return}
      store.set("bingo.nombre",nom);store.set("truco.av",av);store.set("truco.cfg",cfg);click();tqHost(st,{n:cfg.n,meta:cfg.meta,flor:!!cfg.flor,pica:cfg.n===6&&!!cfg.pica},nom,av)}};
  draw();
}
async function tqHost(st,cfg,nombre,emoji,resume){
  const run=RUN;st.innerHTML=tqLoading(resume?"Volviendo a la mesa…":"Abriendo la mesa…");
  let F;try{F=await fb()}catch(e){return tqError(st,e)}if(run!==RUN)return;
  const {db,ref,set,update,get,onValue,onChildAdded,onDisconnect}=F;
  let code=null;
  if(resume){try{const h=await get(ref(db,`truco/${resume.code}/host`));if(h.val()===F.uid)code=resume.code}catch(e){}if(!code){toast("Esa mesa ya no existe: abrimos una nueva");resume=null}}
  for(let i=0;i<10&&!code;i++){const c=String(1000+Math.random()*9000|0);try{await set(ref(db,"truco/"+c),{host:F.uid,creada:Date.now(),cfg,pub:{j:JSON.stringify({fase:"lobby",n:cfg.n})}});code=c}catch(e){}}
  if(!code)return tqError(st,"No pude abrir la mesa");if(run!==RUN)return;
  const room=ref(db,"truco/"+code),R=p=>ref(db,`truco/${code}/${p}`);
  try{await set(R("jugadores/"+F.uid),{nombre,emoji,online:true,t:resume?0:Date.now()})}catch(e){return tqError(st,e)}
  onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);
  mesaGuardar({juego:"truco",rol:"host",code,nombre,emoji});mesaOnline(F,`truco/${code}/jugadores/${F.uid}`);
  if(!resume||!resume.s)store.set("truco.host",{code,cfg,nombre,emoji,s:null,t:Date.now()}); // así se puede retomar también desde la sala de espera
  let s=resume?resume.s:null,players={},rot=0,sel=null,seen=s?s.evId:0,tok=0,senasOn=false;
  const order=()=>{const others=Object.entries(players).filter(([u])=>u!==F.uid).sort((a,b)=>(a[1].t||0)-(b[1].t||0)).map(([u])=>u);
    const r=others.length?rot%Math.min(others.length,cfg.n-1||1):0;return[F.uid,...others.slice(r),...others.slice(0,r)]};
  const publish=()=>{const upd={"pub/j":JSON.stringify(tqPub(s))};s.seats.forEach((x,i)=>{upd["manos/"+x.uid]=JSON.stringify({h:s.hands[i],o:s.orig[i]});upd["equipo/"+x.uid]=String(i%2)});
    update(room,upd).catch(()=>toast("⚠️ Se cortó internet: la mesa no se actualizó"));store.set("truco.host",{code,cfg,nombre,emoji,s,t:Date.now()})};
  let lastAcc=s&&s.lastAcc||"";
  const render=()=>{if(run!==RUN||!st.isConnected)return;if(!s)return lobby();
    if(s.n>=4&&!senasOn){senasOn=true;LIVE.push(F.onChildAdded(F.query(R("senas/0"),F.orderByChild("t"),F.startAt(Date.now())),sn=>{const v=sn.val();if(!v||v.uid===F.uid)return;const seat=s.seats.findIndex(x=>x.uid===v.uid);if(seat>=0)tqSenaMostrar(s,seat,v.k,0)}))}
    tqView(st,{pub:s,me:0,hand:{h:s.hands[0],o:s.orig[0]},sel,code,send:a=>apply(0,a),setSel:cd=>{sel=cd;render()},onSena:s.n>=4?k=>{tqSenaMostrar(s,0,k,0);F.push(R("senas/0"),{uid:F.uid,k,t:Date.now()}).catch(()=>toast("⚠️ No se pudo mandar la seña"))}:null,onRevancha:()=>{s=tqNueva(cfg.n,cfg.meta,s.seats,s.evId,cfg.flor,cfg.pica);s.lastAcc=lastAcc;sel=null;after()}})};
  const after=()=>{publish();seen=tqSonidos(s,seen,0,{host:true});render();const t=++tok;
    if(s.fase==="fin")later(()=>{if(t!==tok||run!==RUN||s.fase!=="fin")return;tqRepartir(s);sel=null;after()},4200)};
  const apply=(seat,a)=>{if(!s||!tqAccion(s,seat,a))return;if(seat===0&&a.t==="jugar")sel=null;after()};
  const lobby=()=>{const ord=order(),pl=ord.map(u=>players[u]).filter(Boolean),n=cfg.n;
    st.innerHTML=`<div class="top">${tqMusBtn()}<div class="pill live">Mesa en vivo</div></div>
      <div class="jhead"><div class="k">🃏 Truco ${TQ_NJ[n]} · a ${cfg.meta} · ${cfg.flor?"con flor 🌼":"sin flor"}${cfg.pica?" · pica pica 🗡️":""}</div><h2>¡Arrimen las sillas!</h2><p>Abran La Juntada → Truco → <b>Unirme a una mesa</b></p></div>
      <div class="qrbox"><div id="qr"></div><div><div class="k2">Código de la mesa</div><div class="bigcode" style="font-size:44px">${code}</div></div></div>
      <div class="sech"><b>${n===2?"Jugadores":"Equipos"}</b><span>${Math.min(pl.length,n)}/${n}</span></div>
      <div class="tq-seats">${Array.from({length:n},(_,i)=>{const u=ord[i],x=u&&players[u];return`<div class="tq-seat ${x?"":"libre"} ${n>2?(i%2?"eqB":"eqA"):""}"><i>${x?tqAvHTML(x.emoji):"🪑"}</i><b>${x?esc(x.nombre)+(u===F.uid?" (vos)":""):"Silla libre"}</b><small>${n>2?(i%2?"Equipo B":"Equipo A"):""}</small></div>`}).join("")}</div>
      ${pl.length>n?`<p class="hint">👀 ${pl.length-n} mirando: ${pl.slice(n).map(x=>esc(x.nombre)).join(", ")}</p>`:""}
      ${n>2&&pl.length>=3?`<button class="btn ghost sm" id="tqRot">🔀 Cambiar equipos</button>`:""}
      ${tqVozBar()}<div class="spacer"></div><div class="cta"><button class="btn" id="tqStart" ${pl.length>=n?"":"disabled"}>${pl.length>=n?"🃏 ¡A repartir!":`Faltan ${n-pl.length}`}</button></div>`;
    tqMusBind(st);tqVozBind(st);if($("#tqRot"))$("#tqRot").onclick=()=>{rot++;click();lobby()};
    $("#tqStart").onclick=()=>{const o=order().slice(0,n);if(o.length<n)return;
      s=tqNueva(n,cfg.meta,o.map(u=>({uid:u,nombre:players[u].nombre,emoji:players[u].emoji})),0,cfg.flor,cfg.pica);s.lastAcc=lastAcc;seen=s.evId-1;after()};
    loadQR().then(()=>{if(!$("#qr"))return;const q=qrcode(0,"M");q.addData(`https://jvsystems.com.ar/juegos/?truco=${code}`);q.make();$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}).catch(()=>{if($("#qr"))$("#qr").innerHTML=`<div class="hint">QR no disponible: usen el código</div>`})};
  const known=new Set();
  LIVE.push(onValue(R("jugadores"),snap=>{players=snap.val()||{};Object.keys(players).forEach(u=>{if(!known.has(u)){known.add(u);if(!s&&u!==F.uid){tone(880,.1,"triangle",.12);vib(20)}}});if(!s)lobby()}));
  LIVE.push(onChildAdded(R("acc"),snap=>{const k=snap.key,v=snap.val()||{};if(!s||k<=lastAcc)return;lastAcc=k;s.lastAcc=k;
    const seat=s.seats.findIndex(x=>x.uid===v.uid);if(seat<0)return;apply(seat,{t:v.t,c:v.c,k:v.k})}));
  tqVozStart(F,code);
  if(s){publish();render();if(s.fase==="fin")after()}else lobby();
}

/* ---------- En vivo: el que se suma ---------- */
function tqJoin(st){
  const pre=G.trucoPreset||"";G.trucoPreset="";let av=tqMiAv();
  st.innerHTML=`<div class="top">${tqMusBtn()}</div><div class="jhead"><div class="k">🎟️ Truco en vivo</div><h2>Sentarme a la mesa</h2><p>Pedile el código al que la armó</p></div>
    <input class="input code" id="jc" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(pre)}" autocomplete="off">
    ${"BarcodeDetector"in window?`<button class="btn ghost sm" id="jscan">📷 Escanear el QR</button>`:""}
    ${tqPaisanoHTML(av)}${tqGrabarBtn()}
    <div class="spacer"></div><div class="cta"><button class="btn" id="jgo">Sentarme a la mesa</button></div>`;
  tqMusBind(st);tqPaisanoBind(v=>{av=v});tqGrabarBind();
  if($("#jscan"))$("#jscan").onclick=()=>scanQR(c=>{$("#jc").value=c;toast("📷 Mesa "+c)});
  $("#jgo").onclick=()=>{const c=$("#jc").value.trim(),n=$("#jn").value.trim();
    if(!/^\d{4}$/.test(c)){toast("El código son 4 números");return}if(!n){toast("Poné tu nombre 🙂");$("#jn").focus();return}
    store.set("bingo.nombre",n);store.set("truco.av",av);click();tqPlayer(st,c,n,av)};
}
async function tqPlayer(st,code,nombre,emoji){
  const run=RUN;st.innerHTML=tqLoading("Entrando a la mesa "+code+"…");
  let F;try{F=await fb()}catch(e){return tqError(st,e)}if(run!==RUN)return;
  const {db,ref,get,set,update,push,onValue,onDisconnect}=F,R=p=>ref(db,`truco/${code}/${p}`);
  try{const h=await get(R("host"));if(!h.exists()){toast("No existe la mesa "+code);return tqJoin(st)}
    const me=R("jugadores/"+F.uid),ex=await get(me);
    if(ex.exists())await update(me,{nombre,emoji,online:true});else await set(me,{nombre,emoji,online:true,t:Date.now()})}catch(e){return tqError(st,e)}
  if(run!==RUN)return;
  onDisconnect(R(`jugadores/${F.uid}/online`)).set(false);
  mesaGuardar({juego:"truco",rol:"join",code,nombre,emoji});mesaOnline(F,`truco/${code}/jugadores/${F.uid}`);tqVozStart(F,code);
  let pub=null,hand=null,players={},seen=-1,sel=null,busy=false,tok=0,oido=false,senasOn=false;
  const send=a=>{if(busy)return;busy=true;const t=++tok;later(()=>{if(t===tok&&busy){busy=false;render()}},3500);
    push(R("acc"),{uid:F.uid,t:a.t,c:a.c||"",k:a.k||"",ts:Date.now()}).catch(()=>{busy=false;toast("⚠️ No se pudo mandar. ¿Tenés internet?");render()});render()};
  const render=()=>{if(run!==RUN||!st.isConnected)return;
    if(!pub||pub.fase==="lobby"){const pl=Object.values(players);
      st.innerHTML=`<div class="top">${tqMusBtn()}<div class="pill live">Mesa ${code}</div></div><div class="spacer"></div>
        <div class="who"><div class="tq-yo">${tqAvHTML(emoji)}</div>¡Ya estás sentado, ${esc(nombre)}!<small>Esperando que repartan… 🃏<br>Tus cartas las ves solo vos, en tu celu.<br>🎙️ Si querés, prendé el micrófono y charlá con la mesa.</small></div>
        <div class="pchips" style="justify-content:center">${pl.map(p=>`<span class="pchip ${p.online===false?"off":""}"><i>${tqAvHTML(p.emoji)}</i><b>${esc(p.nombre)}</b></span>`).join("")}</div>${tqVozBar()}<div class="spacer"></div>`;tqMusBind(st);tqVozBind(st);return}
    const me=pub.seats.findIndex(x=>x.uid===F.uid),eq=String(me%2);
    if(pub.n>=4&&me>=0&&!senasOn){senasOn=true;LIVE.push(F.onChildAdded(F.query(R("senas/"+eq),F.orderByChild("t"),F.startAt(Date.now())),sn=>{const v=sn.val();if(!v||v.uid===F.uid||!pub)return;const seat=pub.seats.findIndex(x=>x.uid===v.uid);if(seat>=0)tqSenaMostrar(pub,seat,v.k,me)}))}
    tqView(st,{pub,me,hand,sel,busy,code,send,setSel:cd=>{sel=cd;render()},onSena:pub.n>=4&&me>=0?k=>{tqSenaMostrar(pub,me,k,me);push(R("senas/"+eq),{uid:F.uid,k,t:Date.now()}).catch(()=>toast("⚠️ No se pudo mandar la seña"))}:null});};
  LIVE.push(onValue(R("pub/j"),snap=>{const j=snap.val();if(!j)return;let np;try{np=JSON.parse(j)}catch(e){return}
    const nuevaMano=!pub||np.manoN!==pub.manoN;pub=np;if(nuevaMano)sel=null;
    if(pub.fase!=="lobby"){const me=pub.seats.findIndex(x=>x.uid===F.uid);if(seen<0)seen=pub.evId;else seen=tqSonidos(pub,seen,me)}
    busy=false;render()}));
  LIVE.push(onValue(R("manos/"+F.uid),snap=>{const j=snap.val();try{hand=j?JSON.parse(j):null}catch(e){hand=null}render()}));
  LIVE.push(onValue(R("jugadores"),snap=>{players=snap.val()||{};if(!pub||pub.fase==="lobby")render()}));
  LIVE.push(()=>{try{update(R("jugadores/"+F.uid),{online:false})}catch(e){}});
}

/* ======================= Anotador de palitos (con el mazo de verdad) ======================= */
// Mesa de madera de verdad (vetas hechas con ruido estirado) y fósforos de palito con cabeza roja.
const AN_MADERA=(()=>{const sv=`<svg xmlns='http://www.w3.org/2000/svg' width='700' height='700'><filter id='v'><feTurbulence type='fractalNoise' baseFrequency='0.0035 0.11' numOctaves='5' seed='11'/><feColorMatrix values='0 0 0 0 0.20  0 0 0 0 0.11  0 0 0 0 0.05  0 0 0 1.35 -0.42'/></filter><filter id='l'><feTurbulence type='fractalNoise' baseFrequency='0.006 0.32' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 0.93  0 0 0 0 0.72  0 0 0 0 0.45  0 0 0 0.9 -0.5'/></filter><rect width='700' height='700' fill='%23946033'/><rect width='700' height='700' filter='url(%23v)'/><rect width='700' height='700' filter='url(%23l)'/></svg>`;
  return`url("data:image/svg+xml,${sv.replace(/#/g,"%23").replace(/"/g,"'").replace(/</g,"%3C").replace(/>/g,"%3E")}")`})();
// Un fósforo: palito de madera con su cabeza; x1,y1 → x2,y2 (la cabeza queda en la punta 2)
function anFosforo(x1,y1,x2,y2,j,nuevo){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),a=Math.atan2(dy,dx)*180/Math.PI,cx=(x1+x2)/2+j[0],cy=(y1+y2)/2+j[1];
  return`<g transform="translate(${cx} ${cy}) rotate(${a+j[2]})"><g class="${nuevo?"an-nuevo":""}">
    <rect x="${-len/2}" y="-2.6" width="${len}" height="5.2" rx="1.6" fill="url(#anPalo)" stroke="#8a5a2b" stroke-width=".5"/>
    <path d="M${-len/2+4} -.8H${len/2-12}M${-len/2+10} 1H${len/2-18}" stroke="#b98a52" stroke-width=".45" opacity=".8"/>
    <ellipse cx="${len/2-3}" cy="0" rx="7" ry="4.4" fill="url(#anCab)" stroke="#3a0703" stroke-width=".5"/>
    <ellipse cx="${len/2-4.5}" cy="-1.5" rx="2.6" ry="1.1" fill="#ff8a70" opacity=".55"/></g></g>`}
// Cuadradito de 4 + uno cruzado = 5. Grupos uno abajo del otro; a 30, raya entre malas y buenas.
function anPalitos(n,meta,nuevo){const grupos=meta/5;let s="",y=6,idx=0;
  const lados=[[16,86,16,10],[16,10,90,10],[90,10,90,86],[90,86,16,86],[16,86,90,10]];
  for(let g=0;g<grupos;g++){if(meta===30&&g===3){s+=`<path d="M4 ${y+6}H102" stroke="#f5e6c8" stroke-width="1.6" stroke-dasharray="5 4" opacity=".6"/><text x="53" y="${y+20}" text-anchor="middle" font-family="Rye,Georgia,serif" font-size="11" fill="#f5e6c8" opacity=".75">BUENAS</text>`;y+=28}
    lados.forEach((l,j)=>{const on=idx<n,r=((idx*7919)%11-5)/5,jit=[r*1.2,-r,r*2.2];
      s+=on?`<g transform="translate(0 ${y})">${anFosforo(l[0],l[1],l[2],l[3],jit,idx===nuevo)}</g>`:`<line x1="${l[0]}" y1="${l[1]+y}" x2="${l[2]}" y2="${l[3]+y}" stroke="rgba(255,240,210,.13)" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round"/>`;idx++});
    y+=96}
  return`<svg viewBox="0 0 106 ${y}" class="an-svg" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="anPalo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfab"/><stop offset=".5" stop-color="#e2b977"/><stop offset="1" stop-color="#b98848"/></linearGradient>
    <radialGradient id="anCab" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e0503c"/><stop offset=".6" stop-color="#9c1a10"/><stop offset="1" stop-color="#4a0805"/></radialGradient></defs>${s}</svg>`}
(function(){const st=document.createElement("style");st.textContent=`
.an-full{position:fixed;inset:0;z-index:25;display:flex;flex-direction:column;gap:6px;padding:max(10px,env(safe-area-inset-top)) 10px max(12px,env(safe-area-inset-bottom));
  background:linear-gradient(rgba(0,0,0,.08),rgba(0,0,0,.35)),${AN_MADERA},#7a4a26;background-size:auto,700px 700px;box-shadow:inset 0 0 120px rgba(0,0,0,.55)}
.an-barra{display:flex;align-items:center;gap:8px;justify-content:flex-end;min-height:44px}.an-barra .seg{min-width:150px}
.an-tablero{flex:1;display:grid;grid-template-columns:1fr 8px 1fr;gap:8px;min-height:0}
.an-divisor{border-radius:4px;background:linear-gradient(90deg,#2e1a0c,#6b4022 45%,#2e1a0c);box-shadow:inset 0 0 6px #000}
.an-lado{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:0;border-radius:16px;padding:4px 2px;transition:background .3s}
.an-lado.gano{background:rgba(246,196,49,.16);box-shadow:inset 0 0 0 2px #f6c431}
.an-nombre{background:transparent;border:0;border-bottom:1.5px dashed rgba(245,230,200,.35);color:#f5e6c8;font:400 21px/1.2 'Rye',Georgia,serif;text-align:center;width:100%;padding:2px 0;text-shadow:0 2px 0 #2a1608,0 0 10px rgba(0,0,0,.4);border-radius:0}
.an-num{font:400 44px/1 'Rye',Georgia,serif;color:#fff3d6;text-shadow:0 3px 0 #2a1608,0 0 16px rgba(0,0,0,.5)}
.an-palitos{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.an-svg{height:100%;max-width:100%;filter:drop-shadow(0 3px 2px rgba(0,0,0,.55))}
.an-nuevo{animation:anCae .45s cubic-bezier(.2,1.4,.4,1)}
@keyframes anCae{from{transform:translateY(-26px) rotate(-25deg);opacity:0}}
.an-est{font:800 11.5px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:#f0d9b0;text-shadow:0 1px 2px #000}
.an-bot{display:grid;grid-template-columns:auto 1fr;gap:6px;width:100%}
.an-bot button{border:1.5px solid #c9a24a;border-radius:14px;font:400 22px 'Rye',Georgia,serif;padding:10px 8px;box-shadow:0 8px 14px -8px #000}
.an-menos{background:linear-gradient(#4a2e18,#24160c);color:#f6d77a;min-width:48px}
.an-mas{background:linear-gradient(#b3191e,#6b0f12);color:#fff3d6}
.an-mas:disabled{opacity:.4}`;document.head.appendChild(st)})();
function tqAnotador(st){tqAmbiente();
  let A=Object.assign({a:0,b:0,meta:30,na:"Nosotros",nb:"Ellos"},store.get("truco.anot",{})),nuevo=null;
  const save=()=>store.set("truco.anot",A);
  const estado=k=>A[k]>=A.meta?"🏆 ¡Ganaron!":A.meta===30?(A[k]<15?"En las malas":"En las buenas"):`Faltan ${A.meta-A[k]}`;
  const draw=()=>{const gano=A.a>=A.meta?"a":A.b>=A.meta?"b":"";
    st.innerHTML=`<div class="an-full"><div class="an-barra">${tqMusBtn()}<div class="seg" id="anM"><button data-v="15" class="${A.meta===15?"on":""}">A 15</button><button data-v="30" class="${A.meta===30?"on":""}">A 30</button></div><button class="pill" id="anNew" aria-label="Partida nueva"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="display:block"><path d="M19 12a7 7 0 1 1-2.1-5" stroke="#f6d77a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M17.5 2.5v5h-5" stroke="#f6d77a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      <div class="an-tablero">${["a","b"].map(k=>`<div class="an-lado ${gano===k?"gano":""}"><div class="an-cab"><input class="an-nombre" data-k="${k}" value="${esc(A["n"+k])}" maxlength="12" aria-label="Nombre">
        <div class="an-num">${A[k]}</div></div><div class="an-palitos" data-k="${k}" aria-label="Sumar un punto">${anPalitos(A[k],A.meta,nuevo&&nuevo.k===k?nuevo.i:-1)}</div><div class="an-est">${estado(k)}</div>
        <div class="an-bot"><button class="an-menos" data-k="${k}" aria-label="Restar un punto">−</button><button class="an-mas" data-k="${k}" ${gano?"disabled":""}>＋1</button></div></div>`).join(`<div class="an-divisor"><span>a</span><b>${A.meta}</b><i>${TQ_FLORCITA}</i></div>`)}</div></div>`;
    nuevo=null;tqMusBind(st);
    $$("#anM button").forEach(b=>b.onclick=()=>{A.meta=+b.dataset.v;A.a=Math.min(A.a,A.meta);A.b=Math.min(A.b,A.meta);save();click();draw()});
    $$(".an-nombre").forEach(i=>i.onchange=()=>{A["n"+i.dataset.k]=i.value.trim()||(i.dataset.k==="a"?"Nosotros":"Ellos");save()});
    $$(".an-mas,.an-palitos").forEach(b=>b.onclick=()=>suma(b.dataset.k,1));
    $$(".an-menos").forEach(b=>b.onclick=()=>suma(b.dataset.k,-1));
    $("#anNew").onclick=()=>{if((A.a||A.b)&&!confirm("¿Empezar de cero?"))return;A.a=A.b=0;save();click();draw()}};
  const suma=(k,d)=>{if(A.a>=A.meta||A.b>=A.meta){if(d>0)return}const antes=A[k];A[k]=Math.max(0,Math.min(A.meta,A[k]+d));if(A[k]===antes)return;save();
    if(d>0){nuevo={k,i:A[k]-1};noise(.09,.12);tone(1500,.03,"square",.04);vib(15)}else tone(420,.08,"triangle",.1);
    if(A[k]>=A.meta){say("truco_partida");fanfare();confetti(180);bigNotice("🏆",`¡Ganaron ${esc(A["n"+k])}!`,`${A.a} a ${A.b}`,5000)}
    else if(A.meta===30&&antes<15&&A[k]>=15)say("truco_buenas15");
    draw()};
  draw();
}


/* ===== Estilo pulpería v2 (pedido de Juan, 07/12/2026): pergamino, cuero, oro y madera ===== */
(function(){const RYE="'Rye',Georgia,serif",GUARDA=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='12'%3E%3Crect width='16' height='12' fill='%233a2213'/%3E%3Cpath d='M0 1.2H16M0 10.8H16' stroke='%23b8915f' stroke-width='1'/%3E%3Cpath d='M0 6L4 2.6 8 6 4 9.4zM8 6L12 2.6 16 6 12 9.4z' fill='none' stroke='%23d9b98a' stroke-width='1.1'/%3E%3Ccircle cx='4' cy='6' r='1' fill='%23f0dcb0'/%3E%3Ccircle cx='12' cy='6' r='1' fill='%23f0dcb0'/%3E%3C/svg%3E")`;
const st=document.createElement("style");st.textContent=`
body.tq-on .pill,body.tq-on .exit,body.tq-on .back{background:linear-gradient(#4a2c17,#2a180b);border:1.5px solid #b8914f;color:#f6d77a;box-shadow:0 6px 12px -6px #000,inset 0 1px 0 rgba(255,255,255,.12)}
body.tq-on .exit{border-radius:14px}
body.tq-on .tq-mus{border-radius:14px;padding:8px 12px}
.tq-vsg{display:flex;align-items:center;margin-left:auto}
.tq-vsg>.pill{padding-right:26px!important;border-radius:999px}
body.tq-on .tq-oido{width:44px;height:44px;margin-left:-22px;border-radius:50%;padding:0!important;display:grid;place-items:center;position:relative;z-index:1;
  background:radial-gradient(circle at 50% 35%,#6b4422,#2a180b);border:2px solid #e8c25a;color:#f6d77a;box-shadow:0 0 0 2px rgba(0,0,0,.35),0 0 14px rgba(246,196,49,.45)}
body.tq-on .tq-oido.vivo{box-shadow:0 0 0 2px rgba(0,0,0,.35),0 0 18px rgba(246,196,49,.85);animation:beat 1.6s infinite}
.tq-mic{width:20px;height:20px;display:inline-block;vertical-align:-4px;color:#f6d77a}
body.tq-on .tq-manop{background:linear-gradient(#f9df8a,#e0b04a 55%,#c08a2c)!important;color:#3a2414!important;border:1.5px solid #fbe7a6!important;font-family:${RYE}!important;font-weight:400!important;box-shadow:0 6px 14px -6px #000,inset 0 1px 0 rgba(255,255,255,.6)!important}
/* tanteador */
.tq-score{grid-template-columns:1fr 70px 1fr;gap:0;background:radial-gradient(ellipse at 50% 0%,#fbf5e6,#ecdcb8 70%,#e2cc9c);border:2px solid #c9a24a;border-radius:16px;
  box-shadow:0 14px 24px -12px #000,inset 0 0 0 3px rgba(255,255,255,.35),inset 0 -6px 14px rgba(140,100,40,.18);margin-bottom:14px;position:relative}
.tq-team{background:none!important;box-shadow:none!important;border-radius:0;padding:8px 6px 9px}
.tq-team small{color:#6b4a2b}.tq-team b{font-size:30px}
.tq-team.me small{color:#9b1c1c}
.tq-team .fos{width:70px}
.tq-meta{position:relative;margin:-2px 0 -20px;padding:7px 0 18px;display:flex;flex-direction:column;align-items:center;gap:0;
  background:linear-gradient(90deg,#5e2e12,#8b4a22 30%,#9a5528 50%,#8b4a22 70%,#5e2e12);clip-path:polygon(0 0,100% 0,100% 80%,50% 100%,0 80%);
  filter:drop-shadow(0 6px 6px rgba(0,0,0,.45));color:#f3dca5;font-size:13px;font-weight:700}
.tq-meta::before{content:"";position:absolute;inset:4px 5px 8px;border-left:1px dashed rgba(246,215,122,.55);border-right:1px dashed rgba(246,215,122,.55);pointer-events:none}
.tq-meta span{line-height:1}.tq-meta b{font:400 26px/1.05 ${RYE};color:#f6d77a;text-shadow:0 2px 0 #3a1a08}.tq-meta i{font-style:normal;color:#f6d77a;font-size:15px;line-height:1.1}
/* mesa */
.tq-mesa{background:radial-gradient(ellipse at 50% 10%,rgba(255,220,160,.16),transparent 70%),repeating-linear-gradient(0deg,#6a4224 0 13px,#5f3a1e 13px 14px,#71472a 14px 27px,#5a371b 27px 28px)!important;
  border:2px solid #2e1a0c;border-radius:16px;padding:20px 12px 18px;box-shadow:inset 0 0 40px rgba(0,0,0,.55),0 16px 26px -14px #000}
.tq-mesa::before,.tq-mesa::after{height:12px!important;background:${GUARDA} repeat-x!important;background-size:16px 12px!important}
.tq-mesa::before{border-radius:14px 14px 0 0}.tq-mesa::after{border-radius:0 0 14px 14px}
.tslot{border:1.5px solid rgba(255,236,200,.2)!important;border-radius:9px!important;background:linear-gradient(rgba(255,240,215,.12),rgba(255,240,215,.04));box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.tq-who>i{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 35%,#fff6dc,#e2c894);box-shadow:0 0 0 2px #c9a24a,0 4px 10px rgba(0,0,0,.55)}
.tq-who>i .juance,.tq-who>i svg{width:36px!important;height:36px!important}
.tq-mesa.n6 .tq-who>i{width:30px;height:30px}.tq-mesa.n6 .tq-who>i .juance,.tq-mesa.n6 .tq-who>i svg{width:27px!important;height:27px!important}
.tq-who b{font-size:15px}
/* estado, envido y mano */
.tq-status{font-size:15.5px;color:#fff3d6}
.tq-tanto{display:table;margin:2px auto -6px;background:linear-gradient(#f9df8a,#e0b04a 55%,#c08a2c);color:#3a2414;border:1.5px solid #fbe7a6;border-radius:999px;padding:4px 16px;font:700 14px var(--disp);box-shadow:0 6px 12px -6px #000,inset 0 1px 0 rgba(255,255,255,.55)}
.tq-tanto b{color:#3a2414;font-size:15px}
.tq-hand{gap:10px;padding-top:12px}
.tq-hand .tcard{width:100px;height:155px;border-radius:10px;box-shadow:0 16px 24px -10px #000}
/* botones */
.tq-bar{gap:10px}
.tq-bar .btn,.tq-resp .btn{border-radius:16px!important;border:2px solid #c9a24a!important;font:400 19px ${RYE}!important;padding:13px 6px!important;
  box-shadow:0 12px 20px -10px #000,inset 0 1px 0 rgba(255,255,255,.25),inset 0 -3px 0 rgba(0,0,0,.25)!important}
.tq-bar .btn[data-a=env]{background:linear-gradient(#f9df8a,#e0b04a 55%,#b8822a)!important;color:#3a2414!important;border-color:#fbe7a6!important}
.tq-bar .btn[data-a=truco]{background:linear-gradient(#cf2a2a,#9b1c1c 55%,#6b0f12)!important;color:#fff3d6!important;border-color:#e8c25a!important}
.tq-bar .btn[data-a=mazo]{background:linear-gradient(#6b4422,#3a2414)!important;color:#f6d77a!important}
.tq-resp .btn[data-a=quiero]{background:linear-gradient(#cf2a2a,#9b1c1c 55%,#6b0f12)!important;color:#fff3d6!important;border-color:#e8c25a!important}
.tq-resp .btn[data-a=noquiero]{background:linear-gradient(#6b4422,#3a2414)!important;color:#f6d77a!important}
/* barra de escucha */
.tq-ecow{display:flex;align-items:center;gap:8px;background:linear-gradient(#2c1a0d,#1a0f07);border:1.5px solid #6b4a2b;border-radius:999px;padding:8px 14px;box-shadow:inset 0 2px 6px rgba(0,0,0,.6)}
.tq-ecow .tq-mic{flex:none;width:18px;height:18px}
.tq-ecow .tq-eco{flex:1;background:none!important;border:0!important;padding:0!important;text-align:left;font-size:13.5px;color:#e8d3a8!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tq-ola{flex:none;width:22px;height:16px;background:linear-gradient(#e8c25a,#e8c25a) 0 50%/3px 40% no-repeat,linear-gradient(#e8c25a,#e8c25a) 6px 50%/3px 80% no-repeat,linear-gradient(#e8c25a,#e8c25a) 12px 50%/3px 55% no-repeat,linear-gradient(#e8c25a,#e8c25a) 18px 50%/3px 30% no-repeat;opacity:.7}
.tq-ola.der{transform:scaleX(-1)}
.tq-ecow:has(.vivo){border-color:#e8c25a;box-shadow:0 0 14px rgba(246,196,49,.35),inset 0 2px 6px rgba(0,0,0,.6)}.tq-ecow:has(.vivo) .tq-ola{opacity:1;animation:tqOla .6s ease-in-out infinite alternate}
@keyframes tqOla{to{transform:scaleY(.45)}}
/* el resto de las pantallas del truco */
body.tq-on .btn:not(.ghost):not(.light):not(:disabled){background:linear-gradient(#cf2a2a,#9b1c1c 55%,#6b0f12);border:2px solid #e8c25a;border-radius:16px;box-shadow:0 12px 20px -10px #000,inset 0 1px 0 rgba(255,255,255,.25),inset 0 -3px 0 rgba(0,0,0,.25)}
body.tq-on .btn.ghost{background:linear-gradient(#6b4422,#3a2414);border:2px solid #c9a24a;border-radius:16px}
body.tq-on .btn.light{background:linear-gradient(#f9df8a,#e0b04a 55%,#b8822a);border:2px solid #fbe7a6;color:#3a2414;border-radius:16px}
body.tq-on .seg{background:linear-gradient(#2c1a0d,#1a0f07);border:1.5px solid #6b4a2b}
body.tq-on .seg button.on{background:linear-gradient(#f9df8a,#e0b04a 55%,#c08a2c);color:#3a2414;box-shadow:0 4px 10px -4px #000,inset 0 1px 0 rgba(255,255,255,.55)}
body.tq-on .jhead::after{height:12px;background:${GUARDA} repeat-x;background-size:16px 12px}
/* anotador */
.an-cab{width:100%;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px 10px;border-radius:14px;background:radial-gradient(ellipse at 50% 0%,#fbf5e6,#ecdcb8 70%,#e2cc9c);border:2px solid #c9a24a;box-shadow:0 12px 22px -12px #000,inset 0 0 0 3px rgba(255,255,255,.35)}
.an-cab .an-nombre{color:#6b4a2b;text-shadow:none;border-bottom-color:rgba(107,74,43,.35);font-size:19px}
.an-cab .an-num{color:#3a2414;text-shadow:none;font-size:46px}
.an-tablero{grid-template-columns:1fr 46px 1fr}
.an-divisor{align-self:start;margin-top:0;height:112px;border-radius:0;display:flex;flex-direction:column;align-items:center;padding:10px 0 18px;box-shadow:none;
  background:linear-gradient(90deg,#5e2e12,#8b4a22 30%,#9a5528 50%,#8b4a22 70%,#5e2e12);clip-path:polygon(0 0,100% 0,100% 82%,50% 100%,0 82%);filter:drop-shadow(0 6px 6px rgba(0,0,0,.45));color:#f3dca5;font-size:12px;font-weight:700}
.an-divisor b{font:400 22px/1.1 ${RYE};color:#f6d77a}.an-divisor i{font-style:normal;color:#f6d77a}
.an-lado{gap:6px}
.an-bot button{border-radius:16px;border-width:2px;box-shadow:0 12px 20px -10px #000,inset 0 1px 0 rgba(255,255,255,.25),inset 0 -3px 0 rgba(0,0,0,.25)}
.an-menos{background:linear-gradient(#6b4422,#3a2414)!important}
.an-mas{background:linear-gradient(#f9df8a,#e0b04a 55%,#b8822a)!important;color:#3a2414!important;border-color:#fbe7a6!important}
.an-barra .pill{border-radius:14px}
`;document.head.appendChild(st)})();

/* ---------- Link ?truco=1234 (QR de la mesa) ---------- */
(function(){const m=new URLSearchParams(location.search).get("truco");if(!/^\d{4}$/.test(m||""))return;
  if(!STANDALONE){const p=document.querySelector(".gnote");if(p)p.innerHTML=`🃏 <b>Te invitaron a la mesa de truco ${m}.</b> Instalá la app, abrila y entrá a <b>Truco → Unirme a una mesa</b> con el código <b>${m}</b>.`;return}
  setTimeout(()=>{G.trucoPreset=m;G.trucoRole="join";G.id="truco";setColor(GAMES.truco.color);startGame()},300)})();

/* ---------- Pantalla compacta: la mesa entera entra en el celu sin bajar (se achica según el alto de la pantalla) ---------- */
(function(){const st=document.createElement("style");st.textContent=`
#stage:has(>.tq-mesa){gap:clamp(6px,1.1dvh,14px);--tqC:clamp(92px,18dvh,155px);--tqS:clamp(48px,9.4dvh,78px)}
#stage:has(>.tq-pend){--tqC:clamp(68px,13.6dvh,140px);--tqS:clamp(38px,6.6dvh,78px);gap:clamp(5px,1dvh,14px)}
#stage:has(>.tq-mesa.n4){--tqS:clamp(40px,7dvh,69px)}#stage:has(>.tq-pend):has(>.tq-mesa.n4){--tqS:clamp(36px,5.6dvh,69px)}
#stage:has(>.tq-mesa.n6){--tqS:clamp(34px,5.4dvh,60px)}#stage:has(>.tq-pend):has(>.tq-mesa.n6){--tqS:clamp(32px,4.4dvh,60px)}
#stage:has(>.tq-mesa) .tq-top{min-height:0;margin:0;flex-wrap:nowrap;gap:6px}#stage:has(>.tq-mesa) .tq-top .pill{white-space:nowrap}
#stage:has(>.tq-mesa) .tq-vsg .pill.live{font-size:clamp(12.5px,3.9vw,17px);padding-left:9px;padding-right:9px}#stage:has(>.tq-mesa) .tq-manop{font-size:clamp(13px,3.9vw,17px);padding-left:10px;padding-right:10px}
#stage:has(>.tq-mesa) .tq-score{margin-bottom:clamp(8px,1.6dvh,14px)}
#stage:has(>.tq-mesa) .tq-team{padding:clamp(3px,.8dvh,8px) 6px clamp(4px,.9dvh,9px);gap:2px}
#stage:has(>.tq-mesa) .tq-team b{font-size:clamp(22px,3.6dvh,30px)}
#stage:has(>.tq-mesa) .tq-team .fos{width:clamp(50px,8dvh,70px)}
#stage:has(>.tq-mesa) .tq-meta{padding:clamp(3px,.8dvh,7px) 0 clamp(12px,2.2dvh,18px)}#stage:has(>.tq-mesa) .tq-meta b{font-size:clamp(20px,3.3dvh,26px)}
#stage:has(>.tq-mesa) .tq-mesa{padding:clamp(14px,2.4dvh,20px) 10px clamp(12px,2.2dvh,18px);gap:clamp(3px,.8dvh,8px)}
#stage:has(>.tq-mesa) .tq-row{grid-template-columns:minmax(0,1fr) repeat(3,calc(var(--tqS)*.667))!important}
#stage:has(>.tq-mesa) .tcard.sm,#stage:has(>.tq-mesa) .tslot{width:calc(var(--tqS)*.667)!important;height:var(--tqS)!important}
#stage:has(>.tq-mesa) .tq-who>i{width:clamp(30px,5dvh,40px);height:clamp(30px,5dvh,40px)}
#stage:has(>.tq-mesa) .tq-foot{min-height:12px}
#stage:has(>.tq-mesa) .tq-hand{padding-top:clamp(4px,1.2dvh,12px);min-height:0;gap:clamp(6px,2vw,10px)}
#stage:has(>.tq-mesa) .tq-hand .tcard{height:var(--tqC);width:calc(var(--tqC)*.645)}
#stage:has(>.tq-mesa) .tq-status{font-size:clamp(13.5px,2dvh,15.5px);min-height:0}
#stage:has(>.tq-mesa) .tq-bar .btn{padding:clamp(9px,1.6dvh,13px) 6px!important;font-size:clamp(16px,2.4dvh,19px)!important}
#stage:has(>.tq-pend) .tq-tanto{display:none}
#stage:has(>.tq-mesa) .tq-pend{padding:clamp(7px,1.2dvh,11px) 10px;gap:clamp(3px,.7dvh,7px)}
#stage:has(>.tq-mesa) .tq-pend h3{font-size:clamp(20px,3.2dvh,26px)}
#stage:has(>.tq-mesa) .tq-pend p{font-size:clamp(12.5px,1.85dvh,14px)}
#stage:has(>.tq-mesa) .tq-resp .btn{padding:clamp(8px,1.5dvh,13px) 6px!important;font-size:clamp(16px,2.5dvh,19px)!important}
#stage:has(>.tq-mesa) .tq-sube button{padding:clamp(6px,1.2dvh,11px) 8px}
#stage:has(>.tq-mesa) .tq-mazo{padding:2px}
#stage:has(>.tq-pend) .tq-sube{flex-wrap:nowrap;gap:6px}#stage:has(>.tq-pend) .tq-sube button{flex:1 1 0;min-width:0;white-space:nowrap;font-size:clamp(11.5px,3.4vw,14px);padding:clamp(6px,1.1dvh,10px) 3px}
#stage:has(>.tq-pend) .tq-ecow{display:none}#stage:has(>.tq-pend) .tq-pend .tq-vozh{display:none}
#stage:has(>.tq-mesa) .tq-ecow{margin-top:0}
@media (max-height:690px){#stage:has(>.tq-mesa) .tq-team .fos{display:none}#stage:has(>.tq-mesa) .tq-meta{padding-bottom:10px}#stage:has(>.tq-pend) .tq-pend small{font-size:10.5px}}`;document.head.appendChild(st)})();
