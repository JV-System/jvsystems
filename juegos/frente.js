/* La Juntada · ¿QUÉ TENGO EN LA FRENTE?
   Cada uno, por turno, se pone el celu en la frente con la pantalla para afuera. Aparece una palabra y los demás le dan pistas.
   NO se puede pasar: la palabra queda hasta que la adivine. Se marca el acierto tocando la pantalla, inclinando el celu para
   abajo o diciendo la palabra en voz alta (el jurado escucha). Gana el que adivina sus palabras en menos tiempo.
   Juance relata con su globito. */

// <FRASES> (Juance relata; las graba voz/generar_voces.py)
const FR_FRASES={
  salio_frente:"¡Salió Qué tengo en la frente! Celu a la cabeza, y hasta que no la adivines, no la pasás.",
  fr_turno:["¡Celu a la frente! Y que no se te note la cara de nervios.","¡Te toca! Frente en alto y a escuchar las pistas.","¡Vamos! Esta la sacás en un ratito."],
  fr_bien:["¡Bien ahí, la sacaste!","¡Esa es! ¡Una masa!","¡Ta! Adivinada.","¡Muy bien, crack!"],
  fr_tarda:["Uh... se está complicando. ¡Pistas, pistas!","¡Dale que se puede! Ayúdenlo un poquito.","Pah, esta viene dura, eh."],
  fr_rinde:"Se rindió... ¡qué palabra brava, che!",
  fr_gana:"¡Tenemos ganador! El que mejor adivina con la frente."};
// </FRASES>
function frJ(key,dice=true){const v=FR_FRASES[key];if(v==null)return;let k=key,txt=v;if(Array.isArray(v)){const i=Math.random()*v.length|0;k=key+"__"+(i+1);txt=v[i]}
  say(k);if(dice&&typeof tqDice==="function")tqDice(txt,{av:"juance"},2600)}
// si salen del juego en el medio, se saca la palabra de la pantalla
let FR_SALIR=null;const _stopAllFr=stopAll;stopAll=function(){if(FR_SALIR){const f=FR_SALIR;FR_SALIR=null;f()}_stopAllFr()};
const frMMSS=ms=>{const s=Math.floor(Math.max(0,ms)/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const frPalabras=cat=>cat&&QUIEN[cat]?[...QUIEN[cat]]:Object.values(QUIEN).flat();

(function(){const st=document.createElement("style");st.textContent=`
.fr-turno{text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}
.fr-turno .quien{font:800 clamp(38px,11vw,54px)/1.05 var(--disp);color:#fff}
.fr-turno .juance{width:96px;height:96px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.5))}
.fr-reloj{font:800 22px var(--disp);font-variant-numeric:tabular-nums}
.fr-reloj.lento{color:#ffb800;animation:beat 1.2s infinite}
.fr-palabra{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:radial-gradient(120% 80% at 50% 40%,#1a3a6b,#07101d);user-select:none;-webkit-user-select:none;touch-action:manipulation}
.fr-palabra .w{background:#fff;color:var(--ink);border-radius:30px;padding:28px 18px;width:min(92vw,560px);text-align:center;font:800 clamp(44px,14vw,84px)/1.05 var(--disp);letter-spacing:-.02em;word-break:break-word;box-shadow:0 30px 60px -24px #000,0 0 0 6px rgba(255,255,255,.08);animation:pop .35s cubic-bezier(.2,1.5,.4,1)}
.fr-palabra .top2{position:absolute;top:max(14px,env(safe-area-inset-top));left:0;right:0;display:flex;justify-content:center;gap:8px}
.fr-palabra .ayuda2{color:#c9d6ea;font-size:14px;text-align:center;line-height:1.35}
.fr-palabra .rinde{position:absolute;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:rgba(0,0,0,.35);border:1px solid var(--line);color:#c9d6ea;border-radius:99px;padding:8px 14px;font-weight:700;font-size:13px}
.fr-palabra.ok{background:radial-gradient(120% 80% at 50% 40%,#0f7a4d,#07101d)}
.fr-tabla{display:flex;flex-direction:column;gap:6px}
.fr-tabla div{display:flex;justify-content:space-between;background:var(--glass);border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-weight:700}
.fr-tabla div b{font-variant-numeric:tabular-nums}`;document.head.appendChild(st)})();

function frenteStart(st){
  const nombres=S.names.length>=2?S.names:["Jugador 1","Jugador 2"];
  const cfg={cat:store.get("fr.cat","🎲 Mezcla"),per:store.get("fr.per",3)};
  const draw=()=>{st.innerHTML=`<div class="top"></div><div class="jhead"><div class="k">🤯 ¿Qué tengo en la frente?</div><h2>¿Cómo jugamos?</h2><p>${nombres.length} jugadores: ${nombres.map(esc).join(", ")}</p></div>
    <div class="box"><div class="h3" style="margin:0 0 8px">Palabras de…</div><div class="opts" id="frC">${[...Object.keys(QUIEN),"🎲 Mezcla"].map(c=>`<button class="chip ${c===cfg.cat?"on":""}">${c}</button>`).join("")}</div>
      <div class="h3" style="margin:14px 0 8px">¿Cuántas palabras adivina cada uno?</div><div class="seg" id="frN">${[1,3,5].map(n=>`<button data-v="${n}" class="${cfg.per===n?"on":""}">${n}</button>`).join("")}</div></div>
    <p class="hint">No se puede pasar: la palabra queda hasta que la adivines. Gana el que tarda menos en total.</p>
    <div class="spacer"></div><div class="cta"><button class="btn" id="frGo">▶ Empezar</button></div>`;
    $$("#frC .chip").forEach(b=>b.onclick=()=>{cfg.cat=b.textContent;store.set("fr.cat",cfg.cat);click();draw()});
    $$("#frN button").forEach(b=>b.onclick=()=>{cfg.per=+b.dataset.v;store.set("fr.per",cfg.per);click();draw()});
    $("#frGo").onclick=()=>{click();frJuego(st,nombres,cfg)}};
  draw()}

function frJuego(st,nombres,cfg){const run=RUN,deck=fresco("quien",frPalabras(cfg.cat==="🎲 Mezcla"?null:cfg.cat));let di=0;
  const J=nombres.map(n=>({n,t:0,hechas:0,log:[]}));let turno=0;
  const total=J.length*cfg.per;let jugadas=0;
  const siguiente=()=>{if(run!==RUN)return;if(jugadas>=total)return fin();const j=J[turno%J.length];
    st.innerHTML=`<div class="top"></div><div class="spacer"></div><div class="fr-turno">${typeof TQ_JUANCE!=="undefined"?TQ_JUANCE:"🤯"}
      <div class="label">Le toca a</div><div class="quien">${esc(j.n)}</div>
      <p class="hint">Palabra ${j.hechas+1} de ${cfg.per}. Ponete el celu en la frente con la pantalla para afuera.<br>Los demás te dan pistas… ¡sin decir la palabra!</p></div>
      <div class="spacer"></div><div class="cta"><button class="btn" id="frListo">🤳 ¡Listo, ya lo tengo en la frente!</button></div>`;
    frJ("fr_turno");
    $("#frListo").onclick=async()=>{click();try{if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==="function")await DeviceOrientationEvent.requestPermission()}catch(e){}
      if(!(await count321())||run!==RUN)return;palabra(j)}};
  const palabra=j=>{const w=deck[di++%deck.length];visto("quien",w);const t0=Date.now();let listo=false,tardaDicho=false;
    const el=document.createElement("div");el.className="fr-palabra";el.innerHTML=`<div class="top2"><span class="pill fr-reloj" id="frT">0:00</span><span class="pill">${esc(j.n)}</span></div>
      <div class="w">${esc(w)}</div><div class="ayuda2">Cuando la adivine: <b>tocá la pantalla</b>, <b>inclinalo para abajo</b> o que la diga en voz alta 🎤</div>
      <button class="rinde" id="frRinde" hidden>🏳️ Me rindo (+1 minuto)</button>`;document.body.appendChild(el);
    const salir=()=>{FR_SALIR=null;window.removeEventListener("deviceorientation",ori);EARS.forEach(e=>e.stop());el.remove()};FR_SALIR=salir;
    const acierto=(rinde,porVoz)=>{if(listo)return;listo=true;const t=Date.now()-t0+(rinde?60000:0);j.t+=t;j.hechas++;j.log.push([w,t,rinde]);jugadas++;turno++;
      if(rinde){nope();frJ("fr_rinde")}else{el.classList.add("ok");ding();vib([40,30,80]);frJ("fr_bien");if(porVoz)toast(`🧑‍⚖️ ¡El jurado escuchó «${w}»!`)}
      el.querySelector(".ayuda2").innerHTML=rinde?`Era <b>${esc(w)}</b>`:`¡Adivinada en <b>${frMMSS(t)}</b>!`;
      setTimeout(()=>{salir();siguiente()},1600)};
    el.addEventListener("click",e=>{if(e.target.id==="frRinde"){e.stopPropagation();if(confirm("¿Te rendís? Se suma 1 minuto a tu tiempo."))acierto(true);return}acierto(false)});
    // inclinar el celu para abajo (como cuando asentís con la cabeza) = la adivinó
    let base=null,cuenta=0;const ori=e=>{if(e.beta==null||listo)return;if(base===null){if(Date.now()-t0>900)base=e.beta;return}
      if(Math.abs(e.beta-base)>55){if(++cuenta>4)acierto(false)}else cuenta=0};
    window.addEventListener("deviceorientation",ori);
    if(juryOn()){const key=norm(w);let used={};ear({continuous:true,onStart:()=>{used={}},onText:ev=>{if(listo)return;
      for(let k=ev.resultIndex;k<ev.results.length;k++){const full=norm(ev.results[k][0].transcript),seg=full.slice(used[k]||0);if(seg&&heard(seg,key)){used[k]=full.length;acierto(false,true)}}}})}
    every(()=>{if(listo||!el.isConnected)return;const ms=Date.now()-t0,r=$("#frT");if(r){r.textContent=frMMSS(ms);r.classList.toggle("lento",ms>45000)}
      if(ms>60000)$("#frRinde").hidden=false;if(ms>40000&&!tardaDicho){tardaDicho=true;frJ("fr_tarda")}},250);
  };
  const fin=()=>{const rk=[...J].sort((a,b)=>a.t-b.t),g=rk[0];frJ("fr_gana");
    result({e:"🏆",t:`¡Ganó ${g.n}!`,big:frMMSS(g.t),sub:`para adivinar ${cfg.per} palabra${cfg.per>1?"s":""}`,party:true,
      list:`<div class="fr-tabla">${rk.map((x,i)=>`<div><span>${["🥇","🥈","🥉"][i]||"·"} ${esc(x.n)}</span><b>${frMMSS(x.t)}</b></div>`).join("")}</div>
        <div class="rlist" style="margin-top:10px">${J.flatMap(x=>x.log.map(([w,t,r])=>`<div><span>${esc(x.n)}: ${esc(w)}</span><span>${r?"🏳️":frMMSS(t)}</span></div>`)).join("")}</div>`})};
  siguiente()}
