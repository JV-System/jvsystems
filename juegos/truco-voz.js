/* La Juntada · Truco en vivo: charla de voz entre los celus de la mesa (como si estuvieran sentados juntos).
   - Conexión directa celu a celu (WebRTC); Firebase solo sirve para presentarlos: truco/{código}/vozp (quién está) y voz/{uid} (buzón).
   - Todos escuchan a los que tienen el micrófono prendido. El micrófono es opcional: apagado, se juega normal con los botones.
   - Los cantos se siguen haciendo con los botones; acá no hay voz de IA. */
const TQV={F:null,code:null,sid:null,peers:{},track:null,mic:false,pres:{},cancel:[],fallas:{},pide:{},t0:0,turn:null};
const TQV_ICE=[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]}];
const tqvR=p=>TQV.F.ref(TQV.F.db,`truco/${TQV.code}/${p}`);
function tqvMandar(to,t,d,r){TQV.F.push(tqvR("voz/"+to),{de:TQV.F.uid,s:TQV.sid,r:r||"",t,d:JSON.stringify(d)}).catch(()=>{})}
function tqvCerrar(uid){const p=TQV.peers[uid];if(!p)return;try{p.pc.close()}catch(e){}if(p.audio&&p.audio.parentNode)p.audio.parentNode.removeChild(p.audio);delete TQV.peers[uid];tqVozPill()}
function tqvPeer(uid,rsid,contesta){tqvCerrar(uid); // el que contesta usa el canal de audio que viene en la oferta
  const pc=new RTCPeerConnection({iceServers:TQV.turn?[...TQV_ICE,TQV.turn]:TQV_ICE}),tr=contesta?null:pc.addTransceiver("audio",{direction:"sendrecv"});
  const audio=document.createElement("audio");audio.autoplay=true;audio.setAttribute("playsinline","");audio.style.display="none";document.body.appendChild(audio);
  const p={pc,tr,audio,rsid,q:[],t0:Date.now(),discT:0,fueT:0};TQV.peers[uid]=p;
  if(tr&&TQV.track)tr.sender.replaceTrack(TQV.track).catch(()=>{});
  pc.ontrack=e=>{audio.srcObject=e.streams&&e.streams[0]||new MediaStream([e.track]);audio.play().catch(()=>{})};
  pc.onicecandidate=e=>{if(e.candidate)tqvMandar(uid,"ice",e.candidate.toJSON(),rsid)};
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==="connected"){TQV.fallas[uid]=0;p.discT=0}else if(s==="disconnected"&&!p.discT)p.discT=Date.now();tqVozPill();
    if(s==="failed"&&TQV.peers[uid]===p)setTimeout(()=>{if(TQV.peers[uid]===p)tqvReintentar(uid)},800)};
  return p}
async function tqvOfertar(uid,rsid){const p=tqvPeer(uid,rsid);try{const o=await p.pc.createOffer();await p.pc.setLocalDescription(o);tqvMandar(uid,"offer",{type:o.type,sdp:o.sdp},rsid)}catch(e){}}
async function tqvMensaje(k,m){TQV.F.set(tqvR(`voz/${TQV.F.uid}/${k}`),null).catch(()=>{});
  if(!m||m.r!==TQV.sid)return;let d;try{d=JSON.parse(m.d)}catch(e){return}const uid=m.de;
  if(m.t==="hola"){if(TQV.F.uid<uid)tqvOfertar(uid,m.s);return} // el otro pide que le vuelva a ofrecer
  try{if(m.t==="offer"){const p=tqvPeer(uid,m.s,true);await p.pc.setRemoteDescription(d);
      p.tr=p.pc.getTransceivers()[0];if(p.tr){p.tr.direction="sendrecv";if(TQV.track)await p.tr.sender.replaceTrack(TQV.track).catch(()=>{})}for(const c of p.q)await p.pc.addIceCandidate(c).catch(()=>{});p.q=[];
      const a=await p.pc.createAnswer();await p.pc.setLocalDescription(a);tqvMandar(uid,"answer",{type:a.type,sdp:a.sdp},m.s)}
    else{const p=TQV.peers[uid];if(!p||p.rsid!==m.s)return;
      if(m.t==="answer"){await p.pc.setRemoteDescription(d);for(const c of p.q)await p.pc.addIceCandidate(c).catch(()=>{});p.q=[]}
      else if(m.t==="ice"){if(p.pc.remoteDescription)await p.pc.addIceCandidate(d).catch(()=>{});else p.q.push(d)}}}catch(e){}}
// Al entrar a una mesa en vivo (el que la arma y los que se suman)
function tqVozStart(F,code){if(!window.RTCPeerConnection)return;tqVozStop();
  TQV.F=F;TQV.code=code;TQV.mic=store.get("truco.voz",false)===code; // al volver a la misma mesa, el micrófono queda como estaba
  TQV.sid=Math.random().toString(36).slice(2,10);TQV.pres={};
  const me=tqvR("vozp/"+F.uid);
  F.set(tqvR("voz/"+F.uid),null).catch(()=>{}).then(()=>{if(TQV.code!==code)return;
    TQV.cancel.push(F.onValue(F.ref(F.db,".info/connected"),s=>{if(!s.val()||TQV.code!==code)return;
      F.onDisconnect(me).set(null).catch(()=>{});F.set(me,{sid:TQV.sid,mic:TQV.mic}).catch(()=>{})}));
    TQV.cancel.push(F.onChildAdded(tqvR("voz/"+F.uid),s=>tqvMensaje(s.key,s.val())));
    TQV.cancel.push(F.onValue(tqvR("vozp"),s=>{const v=s.val()||{};TQV.pres=v;
      Object.entries(TQV.peers).forEach(([u,p])=>{p.fueT=v[u]?0:p.fueT||Date.now()});
      Object.entries(v).forEach(([u,x])=>{if(u===F.uid||!x||!x.sid)return;const p=TQV.peers[u];
        if(F.uid<u&&(!p||p.rsid!==x.sid))tqvOfertar(u,x.sid)}); // ofrece siempre el de uid menor
      tqVozPill()}));
    if(TQV.mic)tqVozMic(true,true)});
  F.get(F.ref(F.db,"turn")).then(s=>{const v=s.val();if(v&&v.urls)TQV.turn=v}).catch(()=>{}); // retransmisión opcional (si se configura)
  TQV.t0=Date.now();TQV.fallas={};TQV.pide={};TQV.vig=setInterval(tqvVigilar,3000);
  LIVE.push(tqVozStop)}
// Vigilante: si una conexión se cae o se traba, la vuelve a armar sola
function tqvReintentar(uid){const x=TQV.pres[uid];if(!x||!x.sid||!TQV.code)return;TQV.fallas[uid]=(TQV.fallas[uid]||0)+1;
  if(TQV.F.uid<uid)tqvOfertar(uid,x.sid);else{TQV.pide[uid]=Date.now();const p=TQV.peers[uid];if(p)p.t0=Date.now();tqvMandar(uid,"hola",0,x.sid)}tqVozPill()}
function tqvVigilar(){if(!TQV.code||!TQV.F)return;const now=Date.now();
  Object.entries(TQV.peers).forEach(([u,p])=>{if(p.fueT&&now-p.fueT>25000)tqvCerrar(u)}); // se fue de verdad
  Object.entries(TQV.pres).forEach(([u,x])=>{if(u===TQV.F.uid||!x||!x.sid)return;const p=TQV.peers[u],s=p?p.pc.connectionState:"none";
    if(s==="connected")return;
    const desde=p?p.t0:Math.max(TQV.t0,TQV.pide[u]||0);
    if(s==="failed"||s==="closed"||(s==="disconnected"&&now-p.discT>5000)||((s==="none"||s==="new"||s==="connecting")&&now-desde>(TQV.fallas[u]?20000:12000)))tqvReintentar(u)});
  tqVozPill()}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&TQV.code)setTimeout(tqvVigilar,1500)});
function tqVozStop(){clearInterval(TQV.vig);TQV.cancel.forEach(f=>{try{f()}catch(e){}});TQV.cancel=[];Object.keys(TQV.peers).forEach(tqvCerrar);
  if(TQV.track){TQV.track.stop();TQV.track=null}
  if(TQV.F&&TQV.code){try{TQV.F.set(tqvR("vozp/"+TQV.F.uid),null).catch(()=>{})}catch(e){}}TQV.code=null;tqVozPill()}
// Prender / apagar mi micrófono (los demás me escuchan)
async function tqVozMic(on,auto){
  if(on){if(!TQV.track){try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});TQV.track=s.getAudioTracks()[0]}
      catch(e){TQV.mic=false;if(!auto)toast("🎙️ No hay permiso de micrófono: activalo en el navegador");tqVozPill();return}}
    if(!TQV.code){TQV.track.stop();TQV.track=null;return}}
  else if(TQV.track){TQV.track.stop();TQV.track=null}
  TQV.mic=!!on;store.set("truco.voz",TQV.mic?TQV.code:false);
  Object.values(TQV.peers).forEach(p=>{if(p.tr)p.tr.sender.replaceTrack(TQV.track).catch(()=>{})});
  if(TQV.F&&TQV.code)TQV.F.update(tqvR("vozp/"+TQV.F.uid),{mic:TQV.mic}).catch(()=>{});
  if(typeof tqMusAjustar==="function")tqMusAjustar();tqVozPill()}
const tqVozConect=()=>Object.values(TQV.peers).filter(p=>p.pc.connectionState==="connected").length;
const tqVozHablan=()=>Object.entries(TQV.pres).filter(([u,x])=>TQV.F&&u!==TQV.F.uid&&x&&x.mic).length;
function tqVozTxt(){if(!window.RTCPeerConnection)return"Este celu no permite charlar por voz";const c=tqVozConect(),h=tqVozHablan();
  const otros=TQV.F?Object.keys(TQV.pres).filter(u=>u!==TQV.F.uid).length:0,mal=Object.values(TQV.fallas).some(n=>n>=2);
  const est=!otros&&!c?"esperando a los demás (tienen que tener la app actualizada)":c?(TQV.mic?`te escuch${c===1?"a 1":"an "+c}`:`conectado con ${c}`)+(c<otros?" · conectando al resto…":"")
    :mal?"no logra conectar: prueben todos en el mismo wifi":"conectando…";
  return TQV.mic?`<b>Micrófono prendido</b> · ${est}`:`<b>Charlar con la mesa</b> · tocá para hablar${h&&c?` · ${h===1?"1 está":h+" están"} hablando`:otros&&!c?` · ${est}`:""}`}
function tqVozBtn(){return`<button class="pill tq-oido tq-voz ${TQV.mic?"vivo":"apag"}" aria-label="Micrófono para charlar con la mesa">${TQ_MIC}</button>`}
function tqVozBar(){return`<button class="tq-ecow tq-vozbar ${TQV.mic?"on":""}"><i class="tq-ola"></i>${TQ_MIC}<div class="tq-eco">${tqVozTxt()}</div><i class="tq-ola der"></i></button>`}
function tqVozPill(){$$(".tq-voz").forEach(b=>{b.classList.toggle("vivo",TQV.mic);b.classList.toggle("apag",!TQV.mic)});
  $$(".tq-vozbar").forEach(b=>{b.classList.toggle("on",TQV.mic);const e=b.querySelector(".tq-eco");if(e)e.innerHTML=tqVozTxt()})}
function tqVozBind(root){root.querySelectorAll(".tq-voz,.tq-vozbar").forEach(b=>b.onclick=()=>{click();
  if(TQV.mic){tqVozMic(false);toast("🔇 Micrófono apagado: igual escuchás a la mesa")}else{tqVozMic(true).then(()=>{if(TQV.mic)toast("🎙️ ¡Ya te escuchan! Hablá nomás")})}})}
(function(){const st=document.createElement("style");st.textContent=`
.tq-vozbar{width:100%;border:0;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tq-vozbar .tq-eco{font-size:13px}.tq-vozbar .tq-eco b{color:#f6d77a}
.tq-vozbar:not(.on) .tq-ola{opacity:.25;animation:none}
.tq-vozbar.on{box-shadow:0 0 0 2px #22c55e inset,0 0 16px rgba(34,197,94,.35)}`;document.head.appendChild(st)})();
