/* La Juntada · Truco (argentino, 40 cartas, sin flor) y Anotador de Truco.
   - Contra Mateo: vos contra el celu, sin internet.
   - En vivo: el que crea la mesa es el "árbitro" (su celu aplica las reglas); cada uno ve SOLO sus cartas.
     Firebase: truco/{código}: host, creada, cfg, pub/j (mesa pública en JSON), manos/{uid} (privadas), jugadores, acc (jugadas).
   - Anotador: para jugar con el mazo de verdad; fósforos y cantos con la voz de Mateo. */

// <LOGICA> (reglas puras: se prueban en node sin navegador)
const TQ_PALOS=["e","b","o","c"],TQ_NUMS=[1,2,3,4,5,6,7,10,11,12];
const tqMazo=()=>{const m=[];TQ_PALOS.forEach(p=>TQ_NUMS.forEach(n=>m.push(n+p)));return m};
const tqN=c=>parseInt(c,10),tqP=c=>c.slice(-1);
const TQ_RANK={3:10,2:9,1:8,12:7,11:6,10:5,7:4,6:3,5:2,4:1};
const tqRank=c=>c==="1e"?14:c==="1b"?13:c==="7e"?12:c==="7o"?11:TQ_RANK[tqN(c)];
function tqTanto(cs){let best=0;TQ_PALOS.forEach(p=>{const v=(cs||[]).filter(c=>tqP(c)===p).map(c=>tqN(c)>=10?0:tqN(c)).sort((a,b)=>b-a);
  if(v.length>=2)best=Math.max(best,20+v[0]+v[1]);else if(v.length)best=Math.max(best,v[0])});return best}
const TQ_CANTO={2:"truco",3:"retruco",4:"vale4"},TQ_NOM={2:"Truco",3:"Retruco",4:"Vale cuatro"};
const TQ_TXT={truco:"¡Truco!",retruco:"¡Quiero retruco!",vale4:"¡Quiero vale cuatro!",envido:"¡Envido!",real:"¡Real envido!",falta:"¡Falta envido!",quiero:"¡Quiero!",noquiero:"No quiero",mazo:"Me voy al mazo",buenas:"Son buenas"};
const tqMezclar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

function tqNueva(n,meta,seats,evId=0){const s={n,meta,seats,pts:[0,0],dealer:Math.random()*n|0,manoN:0,evId,hist:[]};tqRepartir(s);return s}
function tqEv(s,e){e.id=++s.evId;s.hist.push(e);if(s.hist.length>16)s.hist.shift()}
function tqRepartir(s){const m=tqMezclar(tqMazo());s.manoN++;s.dealer=(s.dealer+1)%s.n;s.mano=(s.dealer+1)%s.n;
  s.hands=[];s.orig=[];for(let i=0;i<s.n;i++){s.hands.push(m.splice(0,3));s.orig.push([...s.hands[i]])}
  s.mesa=Array.from({length:s.n},()=>[]);s.played=[];s.bazas=[];s.bazasS=[];s.baza=0;s.turn=s.mano;
  s.truco={nivel:1,quiero:-1};s.env={estado:"libre"};s.pend=null;s.bub=null;s.res=null;s.fase="mano";tqEv(s,{t:"reparte",s:s.dealer})}
function tqSube(cad){const last=cad[cad.length-1],ne=cad.filter(k=>k==="envido").length;
  return last==="envido"?(ne<2?["envido","real","falta"]:["real","falta"]):last==="real"?["falta"]:[]}
// Qué puede hacer un asiento ahora (usa solo datos públicos de la mesa)
function tqLegal(s,seat){const L={jugar:false,envido:[],truco:0,quiero:false,mazo:false};if(s.fase!=="mano"||seat<0||seat>=s.n)return L;
  const team=seat%2,p=s.pend,virgen=s.baza===0&&s.env.estado==="libre"&&!s.mesa[seat].length;
  if(p){if(p.resp!==team)return L;L.quiero=L.mazo=true;
    if(p.k==="envido")L.envido=tqSube(p.cadena);
    else{if(p.to<4)L.truco=p.to+1;if(p.to===2&&virgen)L.envido=["envido","real","falta"]}
    return L}
  if(s.turn!==seat)return L;
  L.jugar=L.mazo=true;
  if(virgen&&s.truco.nivel===1)L.envido=["envido","real","falta"];
  if(s.truco.nivel<4&&(s.truco.quiero===-1||s.truco.quiero===team))L.truco=s.truco.nivel+1;
  return L}
function tqGanaMano(w,manoTeam){const c=[0,0];w.forEach(x=>{if(x>=0)c[x]++});if(c[0]>=2)return 0;if(c[1]>=2)return 1;
  if(w.length===2){if(w[0]<0&&w[1]>=0)return w[1];if(w[0]>=0&&w[1]<0)return w[0];return null}
  if(w.length===3)return w[2]>=0?w[2]:w[0]>=0?w[0]:manoTeam;return null}
const tqEnvNoQ=cad=>cad.length===1?1:cad.slice(0,-1).reduce((a,k)=>a+(k==="real"?3:2),0);
const tqFalta=(s,w)=>s.meta===30&&Math.max(...s.pts)<15?s.meta-s.pts[w]:s.meta-Math.max(...s.pts);
const tqEnvPts=(s,cad,w)=>cad.includes("falta")?tqFalta(s,w):cad.reduce((a,k)=>a+(k==="real"?3:2),0);
function tqSuma(s,team,pts){const antes=s.pts[team];s.pts[team]+=pts;
  if(s.pts[team]>=s.meta){s.pts[team]=s.meta;s.fase="partida";s.ganador=team;s.pend=null;tqEv(s,{t:"partida",w:team});return}
  if(s.meta===30&&antes<15&&s.pts[team]>=15)tqEv(s,{t:"buenas",w:team})}
function tqFin(s,team,why,pts){s.res={w:team,why,pts};s.fase="fin";s.pend=null;tqEv(s,{t:"fin",w:team,why,pts});tqSuma(s,team,pts)}
function tqEnvido(s,p){let best=-1,bs=-1,lose=-1,ls=-1;
  for(let i=0;i<s.n;i++){const seat=(s.mano+i)%s.n,t=tqTanto(s.orig[seat]);if(t>best){best=t;bs=seat}}
  const w=bs%2;for(let i=0;i<s.n;i++){const seat=(s.mano+i)%s.n;if(seat%2!==w){const t=tqTanto(s.orig[seat]);if(t>lose){lose=t;ls=seat}}}
  const pts=tqEnvPts(s,p.cadena,w);s.env={estado:"cerrado",gana:w,s:bs,tanto:best,ls,pts};s.pend=p.susp||null;
  tqEv(s,{t:"envido",s:bs,tanto:best,ls,w,pts});tqSuma(s,w,pts)}
// Aplica una jugada. Devuelve false si no vale (y no cambia nada).
function tqAccion(s,seat,a){const L=tqLegal(s,seat),team=seat%2,otro=1-team,p=s.pend;
  switch(a&&a.t){
  case "jugar":{if(!L.jugar)return false;const i=s.hands[seat].indexOf(a.c);if(i<0)return false;
    s.hands[seat].splice(i,1);s.mesa[seat].push({c:a.c,b:s.baza});s.played.push({s:seat,c:a.c});s.bub=null;tqEv(s,{t:"jugar",s:seat,c:a.c});
    if(s.played.length<s.n){s.turn=(s.turn+1)%s.n;return true}
    const top=Math.max(...s.played.map(x=>tqRank(x.c))),tops=s.played.filter(x=>tqRank(x.c)===top),
      w=new Set(tops.map(x=>x.s%2)).size===1?tops[0].s%2:-1,ws=w>=0?tops[0].s:-1;
    s.bazas.push(w);s.bazasS.push(ws);tqEv(s,{t:"baza",w,s:ws,b:s.baza});
    const hw=tqGanaMano(s.bazas,s.mano%2);
    if(hw!==null){tqFin(s,hw,"bazas",s.truco.nivel);return true}
    s.baza++;s.played=[];s.turn=w>=0?ws:s.mano;return true}
  case "truco":{if(!L.truco)return false;const to=L.truco;
    if(p){s.truco.nivel=p.to;s.truco.quiero=team}
    s.pend={k:"truco",to,por:team,resp:otro};s.bub={s:seat,k:TQ_CANTO[to]};tqEv(s,{t:"canto",s:seat,k:TQ_CANTO[to]});return true}
  case "envido":{if(!L.envido.includes(a.k))return false;
    if(p&&p.k==="envido"){p.cadena.push(a.k);p.por=team;p.resp=otro}
    else s.pend={k:"envido",cadena:[a.k],por:team,resp:otro,susp:p||null};
    s.bub={s:seat,k:a.k};tqEv(s,{t:"canto",s:seat,k:a.k});return true}
  case "quiero":{if(!L.quiero)return false;s.bub={s:seat,k:"quiero"};tqEv(s,{t:"quiero",s:seat});
    if(p.k==="truco"){s.truco.nivel=p.to;s.truco.quiero=team;s.pend=null;return true}
    tqEnvido(s,p);return true}
  case "noquiero":{if(!L.quiero)return false;s.bub={s:seat,k:"noquiero"};tqEv(s,{t:"noquiero",s:seat});
    if(p.k==="truco"){tqFin(s,p.por,"noquiero",s.truco.nivel);return true}
    const pts=tqEnvNoQ(p.cadena);s.env={estado:"cerrado",noq:1,gana:p.por,pts};s.pend=p.susp||null;tqSuma(s,p.por,pts);return true}
  case "mazo":{if(!L.mazo)return false;let pts=s.truco.nivel;
    if(p&&p.k==="envido"){const e=tqEnvNoQ(p.cadena);s.env={estado:"cerrado",noq:1,gana:otro,pts:e};pts+=e}
    else if(s.baza===0&&s.env.estado==="libre")pts+=1; // irse al mazo en la primera sin envido cantado: 1 más
    s.bub={s:seat,k:"mazo"};tqEv(s,{t:"mazo",s:seat});tqFin(s,otro,"mazo",pts);return true}
  }
  return false}
function tqPub(s){const {hands,orig,...r}=s;return r}
// Mateo: jugador del celu (simple, con algo de picardía y mentira)
function tqBot(s,seat){const L=tqLegal(s,seat),h=s.hands[seat],team=seat%2,p=s.pend,tanto=tqTanto(s.orig[seat]),r=Math.random();
  const rk=h.map(tqRank).sort((a,b)=>b-a),max=rk[0]||0,gan=s.bazas.filter(x=>x===team).length,per=s.bazas.filter(x=>x===1-team).length;
  const fuerza=max+(rk[1]||0)*.5+gan*6-per*6;
  if(p&&p.resp===team){
    if(p.k==="envido"){const last=p.cadena[p.cadena.length-1];
      if(L.envido.length&&tanto>=30&&r<.55)return{t:"envido",k:tanto>=32&&L.envido.includes("falta")&&r<.3?"falta":L.envido.includes("real")?"real":L.envido[0]};
      const need=last==="falta"?29:p.cadena.length>1?28:25;return{t:tanto>=need||(tanto>=22&&r<.15)?"quiero":"noquiero"}}
    if(L.envido.length&&tanto>=27&&r<.85)return{t:"envido",k:tanto>=31&&r<.5?"real":"envido"};
    if(L.truco&&fuerza>=19&&r<.45)return{t:"truco"};
    return{t:fuerza>=12||r<.18?"quiero":"noquiero"}}
  if(!L.jugar)return null;
  if(L.envido.length){if(tanto>=27&&r<.8)return{t:"envido",k:tanto>=31&&r<.4?"real":"envido"};if(tanto<=5&&r<.05)return{t:"envido",k:"envido"}}
  const pt=fuerza>=20?.55:fuerza>=16?.28:.05;
  if(L.truco&&Math.random()<pt*(s.truco.nivel===1?1:.6))return{t:"truco"};
  const asc=[...h].sort((a,b)=>tqRank(a)-tqRank(b));
  if(!s.played.length)return{t:"jugar",c:s.baza===0&&asc.length===3?asc[1]:asc[asc.length-1]};
  const mejor=s.played.reduce((a,x)=>tqRank(x.c)>tqRank(a.c)?x:a);
  if(mejor.s%2===team)return{t:"jugar",c:asc[0]};
  return{t:"jugar",c:asc.find(c=>tqRank(c)>tqRank(mejor.c))||asc[0]}}
// </LOGICA>

/* ======================= Dibujo: cartas españolas y fósforos ======================= */
const TQ_SVG={
  o:`<circle cx="20" cy="20" r="15" fill="#f2b705" stroke="#a66f00" stroke-width="2"/><circle cx="20" cy="20" r="8.5" fill="none" stroke="#a66f00" stroke-width="2"/><circle cx="20" cy="20" r="3" fill="#a66f00"/>`,
  c:`<path d="M9 6h22c0 9-4 14.5-9 15.5V28h5.5v5h-15v-5H18v-6.5C13 20.5 9 15 9 6z" fill="#d62828" stroke="#7a1010" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9h16" stroke="#ffd166" stroke-width="2"/>`,
  e:`<path d="M20 2l3.2 5.5V27h-6.4V7.5z" fill="#cfe0f2" stroke="#2c4a70" stroke-width="1.6" stroke-linejoin="round"/><rect x="10.5" y="26.5" width="19" height="4" rx="2" fill="#2c4a70"/><rect x="18.2" y="30" width="3.6" height="6" fill="#7a4b1d"/><circle cx="20" cy="37.2" r="2.2" fill="#f2b705"/>`,
  b:`<path d="M16.5 37.5c-1.5-8-.5-17 .8-26.5-1.3-3.5.6-8 3.9-8s5.2 4.3 3.9 8c.2 9.5-.3 18.5-2.3 26.5z" fill="#5f9e32" stroke="#25501a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="18.6" cy="15" r="1.7" fill="#25501a"/><circle cx="22.4" cy="22" r="1.7" fill="#25501a"/><circle cx="19.2" cy="29" r="1.7" fill="#25501a"/>`};
const TQ_COL={o:"#a66f00",c:"#c1121f",e:"#1d4f8a",b:"#2f6b1c"};
function tqCard(cd,cls=""){const n=tqN(cd),p=tqP(cd),lab=n===10?"SOTA":n===11?"CABALLO":n===12?"REY":(cd==="1e"||cd==="1b")?"ANCHO":"";
  return`<div class="tcard ${cls}" data-c="${cd}" style="--tc:${TQ_COL[p]}"><span class="tn">${n}</span><svg viewBox="0 0 40 40">${TQ_SVG[p]}</svg><span class="tn tn2">${n}</span>${lab?`<span class="tl">${lab}</span>`:""}</div>`}
// Fósforos: cuadradito de 4 + uno cruzado = 5. Una fila = 15 (a 30: malas arriba, buenas abajo).
function tqFos(n,meta){const rows=meta/15;let s="",y=2;
  for(let r=0;r<rows;r++){for(let g=0;g<3;g++){const k=Math.max(0,Math.min(5,n-(r*15+g*5))),x=2+g*36,S=26;
      const L=[[x,y+S,x,y],[x,y,x+S,y],[x+S,y,x+S,y+S],[x+S,y+S,x,y+S],[x,y+S,x+S,y]];
      L.forEach((l,j)=>{const on=j<k;s+=`<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" stroke="${on?"#f3d9a4":"rgba(255,255,255,.1)"}" stroke-width="3.2" stroke-linecap="round"/>`+(on?`<circle cx="${l[2]}" cy="${l[3]}" r="2.8" fill="#e0482b"/>`:"")})}
    y+=26;if(r<rows-1){y+=14;s+=`<line x1="0" y1="${y-7}" x2="104" y2="${y-7}" stroke="rgba(255,255,255,.28)" stroke-dasharray="3 3"/>`}}
  return`<svg class="fos" viewBox="-2 -2 108 ${y+4}">${s}</svg>`}

(function(){const css=`
.tq-score{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch}
.tq-team{background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:8px 10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px}
.tq-team small{font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tq-team b{font:800 26px/1 var(--disp)}
.tq-team.me{border-color:var(--c);box-shadow:0 0 0 1px var(--c) inset}
.tq-team .fos{width:76px;height:auto}
.tq-meta{display:grid;place-items:center;text-align:center;color:var(--muted);font-size:12px;font-weight:700}
.tq-meta b{font:800 20px var(--disp);color:var(--text)}
.tq-mesa{background:radial-gradient(120% 90% at 50% 0,#1f7a46,#0f4a2a);border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:10px;display:flex;flex-direction:column;gap:6px;box-shadow:inset 0 0 40px rgba(0,0,0,.35)}
.tq-row{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,46px);gap:6px;align-items:center}
.tq-row.amigo .tq-who b{color:#ffe08a}
.tq-who{position:relative;display:flex;align-items:center;gap:6px;min-width:0}
.tq-who i{font-style:normal;font-size:22px}
.tq-who span{min-width:0;display:flex;flex-direction:column}
.tq-who b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tq-who small{font-size:11px;color:#cfe8d6;opacity:.8}
.tq-who.turn b::before{content:"▶ ";color:#ffb800}
.tq-bub{position:absolute;left:24px;top:-14px;z-index:2;background:#fff;color:#111;font:800 12px var(--disp);font-style:normal;border-radius:12px 12px 12px 3px;padding:3px 8px;white-space:nowrap;box-shadow:0 6px 14px rgba(0,0,0,.4);animation:pop .35s cubic-bezier(.2,1.6,.4,1)}
.tslot{width:46px;height:68px;border-radius:8px;border:1.5px dashed rgba(255,255,255,.18)}
.tq-foot{min-height:18px}
.tq-bz{font-size:10.5px;font-weight:800;text-align:center;color:#e7f5ec;opacity:.85;white-space:nowrap}
.tq-bz.ok{color:#9dffb8}.tq-bz.ko{color:#ffb4a8}
.tcard{position:relative;width:92px;height:136px;border-radius:12px;background:linear-gradient(160deg,#fffdf6,#f1e9d6);color:var(--tc);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 22px -10px #000,inset 0 0 0 2px rgba(0,0,0,.06);flex:none;user-select:none;transition:transform .15s,box-shadow .15s,opacity .2s}
.tcard svg{width:56%;height:auto}
.tcard .tn{position:absolute;top:5px;left:8px;font:800 22px/1 var(--disp)}
.tcard .tn2{top:auto;left:auto;bottom:5px;right:8px;transform:rotate(180deg)}
.tcard .tl{position:absolute;top:8px;right:7px;text-align:right;font:800 8.5px var(--disp);letter-spacing:.12em;opacity:.75}
.tcard.sm{width:46px;height:68px;border-radius:8px;box-shadow:0 6px 12px -6px #000}
.tcard.sm .tn{font-size:12px;top:3px;left:4px}.tcard.sm .tn2,.tcard.sm .tl{display:none}
.tcard.sm.won{box-shadow:0 0 0 3px #ffb800,0 6px 14px -4px #000}
.tq-hand{display:flex;justify-content:center;gap:10px;padding-top:14px;min-height:150px}
.tq-hand .tcard.sel{transform:translateY(-16px) scale(1.04);box-shadow:0 0 0 3px var(--c),0 18px 30px -10px #000}
.tq-hand .tcard.dis{opacity:.6}
.tq-hand .tcard:not(.dis):active{transform:scale(.96)}
.tq-status{text-align:center;font-weight:700;font-size:15px;min-height:22px;color:#dbe6f7}
.tq-info{text-align:center;font-size:13px;color:var(--muted);margin-top:-8px}
.tq-tanto{text-align:center;font-size:13px;color:var(--muted);margin-top:-6px}.tq-tanto b{color:var(--text)}
.tq-bar{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:8px}
.tq-bar .btn:disabled{opacity:.35}
.tq-envm[hidden]{display:none}
.tq-envm{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:-6px}
.tq-envm button,.tq-sube button{border:1px solid var(--c);background:rgba(255,255,255,.06);color:var(--text);border-radius:14px;padding:11px 6px;font:800 14px var(--disp)}
.tq-pend{border:2px solid var(--c);border-radius:22px;padding:14px;background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.02));text-align:center;display:flex;flex-direction:column;gap:10px;animation:pop .35s}
.tq-pend small{font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-size:11.5px}
.tq-pend h3{font:800 30px/1 var(--disp);margin:0}
.tq-pend p{margin:0;color:#c9d6ea;font-size:14px}
.tq-mio b{font-size:18px;color:#fff}
.tq-resp{display:grid;grid-template-columns:1.3fr 1fr;gap:8px}
.tq-sube{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.tq-mazo{background:none;border:0;color:var(--muted);font-weight:700;text-decoration:underline;font-size:13.5px}
.tq-over{text-align:center;border:1px solid var(--accent);border-radius:24px;padding:16px;background:linear-gradient(135deg,rgba(255,184,0,.18),rgba(255,140,0,.04));display:flex;flex-direction:column;gap:8px}
.tq-over h3{font:800 28px var(--disp);margin:0}.tq-over p{margin:0}
.tq-seats{display:flex;flex-direction:column;gap:8px}
.tq-seat{display:flex;align-items:center;gap:10px;background:var(--glass);border:1px solid var(--line);border-radius:16px;padding:10px 12px}
.tq-seat i{font-style:normal;font-size:24px}.tq-seat b{flex:1}.tq-seat small{color:var(--muted);font-weight:700;font-size:12px}
.tq-seat.libre{opacity:.45;border-style:dashed}
.an-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.an-col{border:1px solid var(--line);background:var(--glass);border-radius:22px;padding:12px 10px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center}
.an-col.gano{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset}
.an-name{background:transparent;border:0;border-bottom:1px dashed rgba(255,255,255,.25);color:inherit;font:800 18px var(--disp);text-align:center;width:100%;padding:4px 0;border-radius:0}
.an-pts{font:800 54px/1 var(--disp);font-variant-numeric:tabular-nums}
.an-fos{width:100%;background:none;border:0;padding:0}.an-fos .fos{width:100%;height:auto}
.an-st{font-size:11.5px;color:var(--muted);font-weight:800;text-transform:uppercase;letter-spacing:.08em}
.an-btns{display:grid;grid-template-columns:auto 1fr;gap:6px;width:100%}
.an-btns .btn{padding:14px 10px}
.an-cantos{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.an-cantos button{border:1px solid var(--line);background:var(--glass);color:var(--text);border-radius:99px;padding:9px 13px;font:800 14px var(--disp)}
.an-cantos button:active{transform:scale(.95);border-color:var(--c)}
`;const el=document.createElement("style");el.textContent=css;document.head.appendChild(el)})();

/* ======================= Pantalla de la mesa (igual para todos los modos) ======================= */
function tqView(st,c){
  const s=c.pub,me=c.me,n=s.n,myT=me>=0?me%2:0,h=c.hand?c.hand.h||[]:[],o=c.hand?c.hand.o||[]:[];
  const L=me>=0&&!c.busy?tqLegal(s,me):{envido:[]};
  const nm=i=>i===me?"Vos":esc(s.seats[i].nombre);
  const tn=t=>n===2?(me>=0?(t===myT?"Vos":nm(1-me)):nm(t)):(me>=0?(t===myT?"Nosotros":"Ellos"):"Pareja "+"AB"[t]);
  const ord=me>=0?Array.from({length:n},(_,k)=>(me+1+k)%n):Array.from({length:n},(_,k)=>k);
  const teams=me>=0?[myT,1-myT]:[0,1],fin=s.fase==="fin",over=s.fase==="partida",p=s.pend,pendMe=!!(p&&me>=0&&p.resp===myT&&s.fase==="mano");
  const cell=(seat,b)=>{const x=s.mesa[seat].find(m=>m.b===b);return x?tqCard(x.c,"sm"+(s.bazasS[b]===seat?" won":"")):`<div class="tslot"></div>`};
  const bz=b=>{if(b>=s.bazas.length)return"<span></span>";const w=s.bazas[b];
    return`<span class="tq-bz ${w<0||me<0?"":w===myT?"ok":"ko"}">${w<0?"parda":me<0?tn(w):w===myT?(n===2?"✔ tuya":"✔ nuestra"):(n===2?"✖ suya":"✖ de ellos")}</span>`};
  let status;
  if(over)status="";
  else if(fin){const r=s.res;status=`🏆 Mano para <b>${tn(r.w)}</b> · +${r.pts}${r.why==="noquiero"?" (no quisieron)":r.why==="mazo"?" (al mazo)":""}`}
  else if(p)status=pendMe?"":`⏳ Esperando la respuesta de <b>${tn(p.resp)}</b>…`;
  else status=s.turn===me?(c.sel?"Tocala de nuevo para tirarla 👇":"👉 <b>Te toca</b>: tocá una carta"):`Juega <b>${nm(s.turn)}</b>…`;
  const envTxt=s.env.estado==="cerrado"?(s.env.noq?`Envido no querido: +${s.env.pts} ${tn(s.env.gana)}`:`🎯 Envido: ${nm(s.env.s)} con ${s.env.tanto} (+${s.env.pts})`):"";
  const nivTxt=s.truco.nivel>1?`${TQ_NOM[s.truco.nivel]} querido: la mano vale ${s.truco.nivel}`:"";
  let pendH="";
  if(pendMe){const tit=p.k==="truco"?TQ_TXT[TQ_CANTO[p.to]]:p.cadena.map(k=>TQ_TXT[k]).join(" ");
    const si=p.k==="truco"?`se juegan ${p.to}`:p.cadena.includes("falta")?"se juega la falta":`se juegan ${p.cadena.reduce((a,k)=>a+(k==="real"?3:2),0)}`;
    const no=p.k==="truco"?s.truco.nivel:tqEnvNoQ(p.cadena);
    pendH=`<div class="tq-pend"><small>${tn(p.por)} ${n===2&&me>=0?"cantó":"cantaron"}</small><h3>${tit}</h3><p>Si querés, ${si}. Si no, ${n===2?"se lleva":"se llevan"} ${no}.</p>
      ${p.k==="envido"||L.envido.length?`<p class="tq-mio">Tu envido: <b>${tqTanto(o)}</b></p>`:""}
      <div class="tq-resp"><button class="btn" data-a="quiero">¡Quiero!</button><button class="btn ghost" data-a="noquiero">No quiero</button></div>
      ${L.truco||L.envido.length?`<div class="tq-sube">${L.truco?`<button data-a="truco">${TQ_TXT[TQ_CANTO[L.truco]]}</button>`:""}${L.envido.map(k=>`<button data-a="envido" data-k="${k}">${p.k==="truco"&&k==="envido"?"El envido está primero":TQ_TXT[k]}</button>`).join("")}</div>`:""}
      <button class="tq-mazo" data-a="mazo">Irme al mazo</button></div>`}
  const bar=me>=0&&!p&&!fin&&!over?`<div class="tq-bar"><button class="btn ghost sm" data-a="env" ${L.envido.length?"":"disabled"}>Envido ▾</button><button class="btn sm" data-a="truco" ${L.truco?"":"disabled"}>${L.truco?{2:"¡Truco!",3:"¡Retruco!",4:"¡Vale 4!"}[L.truco]:"Truco"}</button><button class="btn ghost sm" data-a="mazo" ${L.mazo?"":"disabled"}>🏳️ Mazo</button></div>
    <div class="tq-envm" hidden>${L.envido.map(k=>`<button data-a="envido" data-k="${k}">${TQ_TXT[k].replace(/[¡!]/g,"")}</button>`).join("")}</div>`:"";
  const overH=over?`<div class="tq-over"><div style="font-size:54px">🏆</div><h3>${me<0?`¡Ganó ${n===2?"":"la "}${tn(s.ganador)}!`:s.ganador===myT?(n===2?"¡Ganaste!":"¡Ganamos!"):(n===2?`¡Ganó ${nm(1-me)}!`:"¡Ganaron ellos!")}</h3><p>${s.pts[teams[0]]} a ${s.pts[teams[1]]}</p>${c.onRevancha?`<button class="btn" data-a="revancha">🔁 Revancha</button>`:`<p class="hint">Esperando la revancha de ${esc(s.seats[0].nombre)}…</p>`}</div>`:"";
  st.innerHTML=`<div class="top">${c.code?`<div class="pill live">Mesa ${c.code}</div>`:`<div class="pill">🧉 vs Mateo</div>`}<div class="pill">Mano ${s.manoN}</div></div>
    <div class="tq-score">${teams.map((t,i)=>`<div class="tq-team ${me>=0&&t===myT?"me":""}"><small>${tn(t)}</small><b>${s.pts[t]}</b>${tqFos(s.pts[t],s.meta)}</div>`+(i===0?`<div class="tq-meta"><span>a<br><b>${s.meta}</b></span></div>`:"")).join("")}</div>
    <div class="tq-mesa">${ord.map(seat=>`<div class="tq-row ${me>=0&&seat%2===myT?"amigo":""}"><div class="tq-who ${!p&&s.fase==="mano"&&s.turn===seat?"turn":""}"><i>${esc(s.seats[seat].emoji||"🙂")}</i><span><b>${nm(seat)}</b><small>${s.dealer===seat?"🃏 reparte":s.mano===seat?"✋ es mano":n===4?(seat%2===myT&&me>=0&&seat!==me?"🤝 compañero":""):""}</small></span>${s.bub&&s.bub.s===seat?`<em class="tq-bub">${TQ_TXT[s.bub.k]}</em>`:""}</div>${[0,1,2].map(b=>cell(seat,b)).join("")}</div>`).join("")}
      <div class="tq-row tq-foot"><span></span>${[0,1,2].map(bz).join("")}</div></div>
    ${status?`<div class="tq-status">${status}</div>`:""}${envTxt||nivTxt?`<div class="tq-info">${[nivTxt,envTxt].filter(Boolean).join(" · ")}</div>`:""}
    ${overH}${pendH}
    ${me>=0&&!over?`<div class="tq-hand">${h.map(cd=>tqCard(cd,(cd===c.sel&&L.jugar?"sel ":"")+(L.jugar?"":"dis"))).join("")}</div>${s.baza===0&&s.env.estado==="libre"&&!fin&&o.length?`<div class="tq-tanto">Tu envido: <b>${tqTanto(o)}</b></div>`:""}`:me<0?`<p class="hint">👀 Estás mirando la mesa</p>`:""}
    ${bar}`;
  st.querySelectorAll(".tq-hand .tcard").forEach(el=>el.onclick=()=>{if(!L.jugar)return;const cd=el.dataset.c;if(c.sel===cd)c.send({t:"jugar",c:cd});else{click();c.setSel(cd)}});
  st.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==="env"){const m=st.querySelector(".tq-envm");m.hidden=!m.hidden;click();return}
    if(a==="revancha"){click();c.onRevancha();return}
    if(a==="mazo"&&!confirm("¿Te vas al mazo? Pierden esta mano."))return;
    click();c.send(a==="envido"?{t:"envido",k:b.dataset.k}:{t:a})});
}
// Sonidos, voz de Mateo y avisos de lo que pasó en la mesa. Devuelve el último evento visto.
function tqSonidos(s,seen,me,{local=false,host=false}={}){
  const evs=(s.hist||[]).filter(e=>e.id>seen),voces=[];let last=seen;
  const nm=i=>i===me?"Vos":s.seats[i]?s.seats[i].nombre:"?";
  evs.forEach(e=>{last=Math.max(last,e.id);const yo=local||e.s===me;
    switch(e.t){
      case "canto":if(yo)voces.push("truco_"+e.k);else{tone(700,.12,"square",.06);tone(940,.14,"square",.05,.1)}vib([60,40,60]);break;
      case "quiero":case "noquiero":case "mazo":if(yo)voces.push("truco_"+e.t);else tone(600,.1,"triangle",.08);break;
      case "jugar":tone(420,.06,"triangle",.1);vib(8);break;
      case "baza":if(e.w<0&&(local||host))voces.push("truco_parda");break;
      case "envido":bigNotice("🎯",`Envido para ${esc(nm(e.s))}`,`${e.tanto} de envido · +${e.pts}`,3200);
        if(local){if(e.s===me)voces.push("truco_buenas");else voces.push("truco_t_"+e.tanto)}
        else if(e.s===me)voces.push("truco_t_"+e.tanto);else if(e.ls===me)voces.push("truco_buenas");break;
      case "fin":if(local){if(e.w!==me%2&&Math.random()<.6)voces.push("truco_mano_gana");else if(e.w===me%2&&Math.random()<.5)voces.push("truco_mano_pierde")}else ding();break;
      case "buenas":if(local||host)voces.push("truco_buenas15");break;
      case "partida":fanfare();confetti(160);if(local)voces.push(e.w===me%2?"truco_mateo_pierde":"truco_mateo_gana");else if(host)voces.push("truco_partida");break;
      case "reparte":noise(.22,.1);break}});
  voces.forEach((k,i)=>i?later(()=>say(k),i*1500):say(k));
  return last}

/* ======================= Arranque según lo que eligió en la intro ======================= */
function trucoStart(st){const r=G.trucoRole||"local";if(r==="host")return tqHostSetup(st);if(r==="join")return tqJoin(st);return tqLocalSetup(st)}

/* ---------- Contra Mateo (sin internet) ---------- */
function tqLocalSetup(st){
  if(G.tqNew){G.tqNew=false;return tqLocal(st,G.tqMeta||15)}
  const sv=store.get("truco.local",null),seguir=sv&&sv.fase&&sv.fase!=="partida"&&sv.hands;
  st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🃏 Truco</div><h2>Vos contra Mateo</h2><p>Sin internet. ¿A cuánto jugamos?</p></div>
    <div class="spacer"></div><div style="font-size:84px;text-align:center">🧉</div><div class="spacer"></div>
    ${seguir?`<button class="btn light" id="tqSeg">▶ Seguir la partida (Vos ${sv.pts[0]} · Mateo ${sv.pts[1]})</button>`:""}
    <div class="row2"><button class="btn" id="tq15">A 15</button><button class="btn ghost" id="tq30">A 30</button></div>
    <p class="hint">A 30 se juega con malas y buenas.</p>`;
  if(seguir)$("#tqSeg").onclick=()=>{click();tqLocal(st,sv.meta,sv)};
  $("#tq15").onclick=()=>{click();tqLocal(st,15)};$("#tq30").onclick=()=>{click();tqLocal(st,30)};
}
function tqLocal(st,meta,resume){
  const run=RUN;G.tqMeta=meta;
  let s=resume||tqNueva(2,meta,[{nombre:"Vos",emoji:store.get("bingo.emoji","🙂")},{nombre:"Mateo",emoji:"🧉"}]);
  let seen=resume?s.evId:Math.max(0,s.evId-1),sel=null,tok=0;
  const save=()=>store.set("truco.local",s);
  const render=()=>{if(run!==RUN||!st.isConnected)return;tqView(st,{pub:s,me:0,hand:{h:s.hands[0],o:s.orig[0]},sel,send:a=>act(0,a),setSel:cd=>{sel=cd;render()},
    onRevancha:()=>{s=tqNueva(2,meta,s.seats,s.evId);seen=s.evId-1;sel=null;flow()}})};
  const flow=()=>{seen=tqSonidos(s,seen,0,{local:true});save();render();const t=++tok;
    if(s.fase==="mano"){const L=tqLegal(s,1);if(L.jugar||L.quiero)later(()=>{if(t!==tok||run!==RUN)return;const a=tqBot(s,1);if(a&&tqAccion(s,1,a))flow()},700+Math.random()*700)}
    else if(s.fase==="fin")later(()=>{if(t!==tok||run!==RUN)return;tqRepartir(s);sel=null;flow()},3400)};
  const act=(seat,a)=>{if(!tqAccion(s,seat,a))return;if(a.t==="jugar")sel=null;flow()};
  flow();
}

/* ---------- En vivo: errores y carga ---------- */
const tqLoading=t=>`<div class="spacer"></div><div class="jhead"><div style="font-size:60px" class="spinme">🃏</div><h2>${t}</h2></div><div class="spacer"></div>`;
function tqError(st,e){const msg=String(e&&(e.code||e.message)||e);
  const why=/offline|network|Failed to fetch|import/i.test(msg)?"Para jugar en vivo hace falta internet.":/PERMISSION_DENIED|permission/i.test(msg)?"La mesa no deja entrar (¿el código está bien?).":"No pude conectar con la mesa.";
  st.innerHTML=`<div class="spacer"></div><div class="jhead"><div style="font-size:70px">📡</div><h2>Ups</h2><p>${why}</p><p class="hint" style="margin-top:8px">${esc(msg).slice(0,120)}</p></div><div class="spacer"></div>
    <button class="btn" id="eLoc">🧉 Jugar contra Mateo (sin internet)</button><button class="btn ghost" id="eBack">← Volver</button>`;
  $("#eLoc").onclick=()=>{G.trucoRole="local";startGame()};$("#eBack").onclick=()=>openGame("truco")}
function tqNombreHTML(emoji){return`<div class="box"><div class="h3" style="margin:0 0 8px">Tu nombre</div><input class="input" id="jn" maxlength="14" placeholder="Ej: Tío Carlos" value="${esc(store.get("bingo.nombre",S.names[0]||""))}">
  <div class="emo" id="je">${BEMOJIS.map(e=>`<button class="${e===emoji?"on":""}">${e}</button>`).join("")}</div></div>`}
function tqNombreBind(get,set){$$("#je button").forEach(b=>b.onclick=()=>{set(b.textContent);click();$$("#je button").forEach(x=>x.classList.toggle("on",x===b))})}

/* ---------- En vivo: el que arma la mesa (árbitro) ---------- */
function tqHostSetup(st){
  const cfg=Object.assign({n:2,meta:15},store.get("truco.cfg",{}));let emoji=store.get("bingo.emoji",pick(BEMOJIS));
  const sv=store.get("truco.host",null),seguir=sv&&sv.s&&Date.now()-sv.t<6*3600e3&&sv.s.fase!=="partida";
  const draw=()=>{st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🃏 Truco en vivo</div><h2>Armá la mesa</h2><p>Cada uno juega desde su celu</p></div>
    ${seguir?`<button class="btn light" id="tqSeg">▶ Seguir la mesa ${sv.code} (${sv.s.pts[0]} a ${sv.s.pts[1]})</button>`:""}
    <div class="box"><div class="h3" style="margin:0 0 8px">¿Cuántos juegan?</div><div class="seg" id="tqN"><button data-v="2" class="${cfg.n===2?"on":""}">Mano a mano (2)</button><button data-v="4" class="${cfg.n===4?"on":""}">Parejas (4)</button></div>
      <div class="h3" style="margin:12px 0 8px">¿A cuánto?</div><div class="seg" id="tqM"><button data-v="15" class="${cfg.meta===15?"on":""}">A 15</button><button data-v="30" class="${cfg.meta===30?"on":""}">A 30</button></div></div>
    ${tqNombreHTML(emoji)}
    <div class="spacer"></div><div class="cta"><button class="btn" id="tqGo">Abrir la mesa →</button></div>`;
    $$("#tqN button").forEach(b=>b.onclick=()=>{cfg.n=+b.dataset.v;click();draw()});$$("#tqM button").forEach(b=>b.onclick=()=>{cfg.meta=+b.dataset.v;click();draw()});
    tqNombreBind(()=>emoji,e=>emoji=e);
    if(seguir)$("#tqSeg").onclick=()=>{click();tqHost(st,sv.cfg,sv.nombre,sv.emoji,sv)};
    $("#tqGo").onclick=()=>{const nom=$("#jn").value.trim();if(!nom){toast("Poné tu nombre 🙂");$("#jn").focus();return}
      store.set("bingo.nombre",nom);store.set("bingo.emoji",emoji);store.set("truco.cfg",cfg);click();tqHost(st,{n:cfg.n,meta:cfg.meta},nom,emoji)}};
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
  let s=resume?resume.s:null,players={},rot=0,sel=null,seen=s?s.evId:0,tok=0;
  if(!resume)say("truco_sala");
  const order=()=>{const others=Object.entries(players).filter(([u])=>u!==F.uid).sort((a,b)=>(a[1].t||0)-(b[1].t||0)).map(([u])=>u);
    const r=others.length?rot%Math.min(others.length,cfg.n-1||1):0;return[F.uid,...others.slice(r),...others.slice(0,r)]};
  const publish=()=>{const upd={"pub/j":JSON.stringify(tqPub(s))};s.seats.forEach((x,i)=>upd["manos/"+x.uid]=JSON.stringify({h:s.hands[i],o:s.orig[i]}));
    update(room,upd).catch(()=>toast("⚠️ Se cortó internet: la mesa no se actualizó"));store.set("truco.host",{code,cfg,nombre,emoji,s,t:Date.now()})};
  const render=()=>{if(run!==RUN||!st.isConnected)return;if(!s)return lobby();
    tqView(st,{pub:s,me:0,hand:{h:s.hands[0],o:s.orig[0]},sel,code,send:a=>apply(0,a),setSel:cd=>{sel=cd;render()},onRevancha:()=>{s=tqNueva(cfg.n,cfg.meta,s.seats,s.evId);s.lastAcc=lastAcc;sel=null;say("truco_arranca");after()}})};
  let lastAcc=s&&s.lastAcc||"";
  const after=()=>{publish();seen=tqSonidos(s,seen,0,{host:true});render();const t=++tok;
    if(s.fase==="fin")later(()=>{if(t!==tok||run!==RUN||s.fase!=="fin")return;tqRepartir(s);sel=null;after()},4200)};
  const apply=(seat,a)=>{if(!s||!tqAccion(s,seat,a))return;if(seat===0&&a.t==="jugar")sel=null;after()};
  const lobby=()=>{const ord=order(),pl=ord.map(u=>players[u]).filter(Boolean),n=cfg.n;
    st.innerHTML=`<div class="top"><div class="pill live">Mesa en vivo</div></div>
      <div class="jhead"><div class="k">🃏 Truco en vivo · ${n===2?"mano a mano":"parejas"} · a ${cfg.meta}</div><h2>¡Siéntense!</h2><p>Abran La Juntada → Truco → <b>Unirme a una mesa</b></p></div>
      <div class="qrbox"><div id="qr"></div><div><div class="k2">Código de la mesa</div><div class="bigcode" style="font-size:44px">${code}</div></div></div>
      <div class="sech"><b>${n===2?"Jugadores":"Parejas"}</b><span>${Math.min(pl.length,n)}/${n}</span></div>
      <div class="tq-seats">${Array.from({length:n},(_,i)=>{const u=ord[i],x=u&&players[u];return`<div class="tq-seat ${x?"":"libre"}"><i>${x?esc(x.emoji):"🪑"}</i><b>${x?esc(x.nombre)+(u===F.uid?" (vos)":""):"Lugar libre"}</b><small>${n===4?(i%2?"Pareja B":"Pareja A"):""}</small></div>`}).join("")}</div>
      ${pl.length>n?`<p class="hint">👀 ${pl.length-n} mirando: ${pl.slice(n).map(x=>esc(x.nombre)).join(", ")}</p>`:""}
      ${n===4&&pl.length>=3?`<button class="btn ghost sm" id="tqRot">🔀 Cambiar parejas</button>`:""}
      <div class="spacer"></div><div class="cta"><button class="btn" id="tqStart" ${pl.length>=n?"":"disabled"}>${pl.length>=n?"🃏 ¡A repartir!":`Faltan ${n-pl.length}`}</button></div>`;
    if($("#tqRot"))$("#tqRot").onclick=()=>{rot++;click();lobby()};
    $("#tqStart").onclick=()=>{const o=order().slice(0,n);if(o.length<n)return;
      s=tqNueva(n,cfg.meta,o.map(u=>({uid:u,nombre:players[u].nombre,emoji:players[u].emoji})));s.lastAcc=lastAcc;seen=s.evId-1;say("truco_arranca");after()};
    loadQR().then(()=>{if(!$("#qr"))return;const q=qrcode(0,"M");q.addData(`https://jvsystems.com.ar/juegos/?truco=${code}`);q.make();$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}).catch(()=>{if($("#qr"))$("#qr").innerHTML=`<div class="hint">QR no disponible: usen el código</div>`})};
  const known=new Set();
  LIVE.push(onValue(R("jugadores"),snap=>{players=snap.val()||{};Object.keys(players).forEach(u=>{if(!known.has(u)){known.add(u);if(!s&&u!==F.uid){tone(880,.1,"triangle",.12);vib(20)}}});if(!s)lobby()}));
  LIVE.push(onChildAdded(R("acc"),snap=>{const k=snap.key,v=snap.val()||{};if(!s||k<=lastAcc)return;lastAcc=k;s.lastAcc=k;
    const seat=s.seats.findIndex(x=>x.uid===v.uid);if(seat<0)return;apply(seat,{t:v.t,c:v.c,k:v.k})}));
  if(s){publish();render();if(s.fase==="fin")after()}else lobby();
}

/* ---------- En vivo: el que se suma ---------- */
function tqJoin(st){
  const pre=G.trucoPreset||"";G.trucoPreset="";let emoji=store.get("bingo.emoji",pick(BEMOJIS));
  st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🎟️ Truco en vivo</div><h2>Unirme a una mesa</h2><p>Pedile el código al que la armó</p></div>
    <input class="input code" id="jc" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(pre)}" autocomplete="off">
    ${"BarcodeDetector"in window?`<button class="btn ghost sm" id="jscan">📷 Escanear el QR</button>`:""}
    ${tqNombreHTML(emoji)}
    <div class="spacer"></div><div class="cta"><button class="btn" id="jgo">Sentarme a la mesa</button></div>`;
  tqNombreBind(()=>emoji,e=>emoji=e);
  if($("#jscan"))$("#jscan").onclick=()=>scanQR(c=>{$("#jc").value=c;toast("📷 Mesa "+c)});
  $("#jgo").onclick=()=>{const c=$("#jc").value.trim(),n=$("#jn").value.trim();
    if(!/^\d{4}$/.test(c)){toast("El código son 4 números");return}if(!n){toast("Poné tu nombre 🙂");$("#jn").focus();return}
    store.set("bingo.nombre",n);store.set("bingo.emoji",emoji);click();tqPlayer(st,c,n,emoji)};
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
  let pub=null,hand=null,players={},seen=-1,sel=null,busy=false,tok=0;
  const send=a=>{if(busy)return;busy=true;const t=++tok;later(()=>{if(t===tok&&busy){busy=false;render()}},3500);
    push(R("acc"),{uid:F.uid,t:a.t,c:a.c||"",k:a.k||"",ts:Date.now()}).catch(()=>{busy=false;toast("⚠️ No se pudo mandar. ¿Tenés internet?");render()});render()};
  const render=()=>{if(run!==RUN||!st.isConnected)return;
    if(!pub||pub.fase==="lobby"){const pl=Object.values(players);
      st.innerHTML=`<div class="top"><div class="pill live">Mesa ${code}</div></div><div class="spacer"></div>
        <div class="who"><span style="font-size:70px">${esc(emoji)}</span><br>¡Ya estás sentado, ${esc(nombre)}!<small>Esperando que repartan… 🃏<br>Tus cartas las ves solo vos, en tu celu.</small></div>
        <div class="pchips" style="justify-content:center">${pl.map(p=>`<span class="pchip ${p.online===false?"off":""}"><i>${esc(p.emoji)}</i><b>${esc(p.nombre)}</b></span>`).join("")}</div><div class="spacer"></div>`;return}
    const me=pub.seats.findIndex(x=>x.uid===F.uid);
    tqView(st,{pub,me,hand,sel,busy,code,send,setSel:cd=>{sel=cd;render()}})};
  LIVE.push(onValue(R("pub/j"),snap=>{const j=snap.val();if(!j)return;let np;try{np=JSON.parse(j)}catch(e){return}
    const nuevaMano=!pub||np.manoN!==pub.manoN;pub=np;if(nuevaMano)sel=null;
    if(pub.fase!=="lobby"){const me=pub.seats.findIndex(x=>x.uid===F.uid);if(seen<0)seen=pub.evId;else seen=tqSonidos(pub,seen,me)}
    busy=false;render()}));
  LIVE.push(onValue(R("manos/"+F.uid),snap=>{const j=snap.val();try{hand=j?JSON.parse(j):null}catch(e){hand=null}render()}));
  LIVE.push(onValue(R("jugadores"),snap=>{players=snap.val()||{};if(!pub||pub.fase==="lobby")render()}));
  LIVE.push(()=>{try{update(R("jugadores/"+F.uid),{online:false})}catch(e){}});
}

/* ======================= Anotador de Truco (con el mazo de verdad) ======================= */
function tqAnotador(st){
  let A=Object.assign({a:0,b:0,meta:30,na:"Nosotros",nb:"Ellos"},store.get("truco.anot",{}));
  const save=()=>store.set("truco.anot",A);
  const estado=k=>A[k]>=A.meta?"🏆 ¡Ganaron!":A.meta===30?(A[k]<15?"En las malas":"En las buenas"):`Faltan ${A.meta-A[k]}`;
  const draw=()=>{const gano=A.a>=A.meta?"a":A.b>=A.meta?"b":"";
    st.innerHTML=`<div class="top"><div class="seg" id="anM" style="min-width:170px"><button data-v="15" class="${A.meta===15?"on":""}">A 15</button><button data-v="30" class="${A.meta===30?"on":""}">A 30</button></div></div>
      <div class="an-cols">${["a","b"].map(k=>`<div class="an-col ${gano===k?"gano":""}"><input class="an-name" data-k="${k}" value="${esc(A["n"+k])}" maxlength="12" aria-label="Nombre">
        <div class="an-pts">${A[k]}</div><button class="an-fos" data-k="${k}" aria-label="Sumar un punto">${tqFos(A[k],A.meta)}</button><div class="an-st">${estado(k)}</div>
        <div class="an-btns"><button class="btn ghost sm an-m" data-k="${k}">−1</button><button class="btn an-p" data-k="${k}" ${gano?"disabled":""}>＋1</button></div></div>`).join("")}</div>
      <div class="label">Cantá con Mateo 🎙️</div>
      <div class="an-cantos">${["truco","retruco","vale4","envido","real","falta","quiero","noquiero","buenas","mazo"].map(k=>`<button data-k="${k}">${TQ_TXT[k]}</button>`).join("")}</div>
      <div class="spacer"></div><button class="btn ghost sm" id="anNew">🔄 Partida nueva</button>`;
    $$("#anM button").forEach(b=>b.onclick=()=>{A.meta=+b.dataset.v;A.a=Math.min(A.a,A.meta);A.b=Math.min(A.b,A.meta);save();click();draw()});
    $$(".an-name").forEach(i=>i.onchange=()=>{A["n"+i.dataset.k]=i.value.trim()||(i.dataset.k==="a"?"Nosotros":"Ellos");save()});
    $$(".an-p,.an-fos").forEach(b=>b.onclick=()=>suma(b.dataset.k,1));
    $$(".an-m").forEach(b=>b.onclick=()=>suma(b.dataset.k,-1));
    $$(".an-cantos button").forEach(b=>b.onclick=()=>{say("truco_"+b.dataset.k);vib(20)});
    $("#anNew").onclick=()=>{if((A.a||A.b)&&!confirm("¿Empezar de cero?"))return;A.a=A.b=0;save();click();draw()}};
  const suma=(k,d)=>{if(A.a>=A.meta||A.b>=A.meta){if(d>0)return}const antes=A[k];A[k]=Math.max(0,Math.min(A.meta,A[k]+d));if(A[k]===antes)return;save();
    if(d>0){tone(980,.06,"triangle",.12);vib(15)}else tone(420,.08,"triangle",.1);
    if(A[k]>=A.meta){say("truco_partida");fanfare();confetti(180);bigNotice("🏆",`¡Ganaron ${esc(A["n"+k])}!`,`${A.a} a ${A.b}`,5000)}
    else if(A.meta===30&&antes<15&&A[k]>=15)say("truco_buenas15");
    draw()};
  draw();
}

/* ---------- Link ?truco=1234 (QR de la mesa) ---------- */
(function(){const m=new URLSearchParams(location.search).get("truco");if(!/^\d{4}$/.test(m||""))return;
  if(!STANDALONE){const p=document.querySelector(".gnote");if(p)p.innerHTML=`🃏 <b>Te invitaron a la mesa de truco ${m}.</b> Instalá la app, abrila y entrá a <b>Truco → Unirme a una mesa</b> con el código <b>${m}</b>.`;return}
  setTimeout(()=>{G.trucoPreset=m;G.trucoRole="join";G.id="truco";setColor(GAMES.truco.color);startGame()},300)})();
