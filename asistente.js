/* Asistente de la página: responde en el navegador con los mismos textos del sitio.
   No usa servicios externos ni guarda nada. Lo que no sabe lo pasa a WhatsApp.
   Para sumar una respuesta: agregar un tema en TEMAS (p = palabras sin acento, en es/en/pt). */
(function () {
  const TEL = '543434728484';
  const L = () => window.currentLang || 'es';
  const t = o => typeof o === 'string' ? o : (o[L()] || o.es);
  // texto que ya está en la página, en el idioma elegido
  const w = k => { const e = document.querySelector('[data-i18n="' + k + '"]'); return e ? e.textContent.trim() : ''; };
  const wa = q => 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(q ? t(UI.waQ) + q : t(UI.waH));

  const UI = {
    nombre: { es: 'Asistente de JV Systems', en: 'JV Systems assistant', pt: 'Assistente da JV Systems' },
    sub: { es: 'Respuestas automáticas', en: 'Automatic answers', pt: 'Respostas automáticas' },
    abrir: { es: 'Abrir el asistente', en: 'Open the assistant', pt: 'Abrir o assistente' },
    cerrar: { es: 'Cerrar', en: 'Close', pt: 'Fechar' },
    globo: { es: '¿Dudas? Preguntame', en: 'Questions? Ask me', pt: 'Dúvidas? Pergunte' },
    hola: { es: '¡Hola! Preguntame por precios, plazos o si podemos resolver algo de tu negocio.', en: 'Hi! Ask me about prices, timelines or whether we can solve something in your business.', pt: 'Olá! Pergunte sobre preços, prazos ou se podemos resolver algo no seu negócio.' },
    ph: { es: 'Escribí tu pregunta', en: 'Type your question', pt: 'Escreva sua pergunta' },
    enviar: { es: 'Enviar', en: 'Send', pt: 'Enviar' },
    wa: { es: 'Hablar por WhatsApp', en: 'Chat on WhatsApp', pt: 'Falar pelo WhatsApp' },
    waQ: { es: 'Hola, vi la página y quería consultar: ', en: 'Hi, I saw your website and would like to ask: ', pt: 'Olá, vi o site e queria perguntar: ' },
    waH: { es: 'Hola, vi la página y quería consultar por un sistema para mi negocio.', en: 'Hi, I saw your website and would like to ask about a system for my business.', pt: 'Olá, vi o site e queria consultar sobre um sistema para o meu negócio.' },
    nose: { es: 'Eso no lo sé responder. Pasale la pregunta a Juan por WhatsApp: ya queda escrita, solo tenés que enviarla.', en: 'I do not have an answer for that. Send it to Juan on WhatsApp: your question is already written, just press send.', pt: 'Isso eu não sei responder. Mande a pergunta ao Juan pelo WhatsApp: ela já fica escrita, é só enviar.' },
    mandar: { es: 'Enviar esta pregunta', en: 'Send this question', pt: 'Enviar esta pergunta' },
    otra: { es: 'También te puede servir:', en: 'You can also ask:', pt: 'Você também pode perguntar:' }
  };

  const demo = (u, k) => ({ u, k });
  const TEMAS = {
    precio: { p: 'precio|cuesta|cuestan|costo|costos|costar|vale|valen|cuanto sale|cuanto salen|cobran|cobras|tarifa|presupuesto|cotiza|cotizacion|barato|caro|price|pricing|cost|costs|how much|quote|preco|custa|custo|orcamento|quanto fica|quanto sai', b: { es: '¿Cuánto cuesta?', en: 'How much does it cost?', pt: 'Quanto custa?' }, r: () => w('faq.a2'), s: ['plazo', 'contrato', 'sistemas'] },
    plazo: { p: 'tarda|tardan|demora|demoran|plazo|plazos|tiempo|cuando estaria|cuando esta listo|dias|semanas|meses|how long|timeline|deadline|weeks|ready|prazo|quanto tempo|demora|leva', b: { es: '¿Cuánto tarda?', en: 'How long does it take?', pt: 'Quanto tempo leva?' }, r: () => w('faq.a1'), s: ['proceso', 'precio'] },
    proceso: { p: 'como trabajan|como trabajas|como es el proceso|proceso|pasos|como empiezo|como empezamos|empezar|arrancar|contratar|contratarlos|how do you work|process|get started|start|como funciona o processo|processo|etapas|comecar', b: { es: '¿Cómo empezamos?', en: 'How do we start?', pt: 'Como começamos?' }, r: () => [1, 2, 3, 4].map(n => n + '. ' + w('proceso.s' + n + '.title') + '. ' + w('proceso.s' + n + '.desc')).join('\n'), s: ['precio', 'plazo'] },
    equipos: { p: 'instalar|instalo|instala|equipo|equipos|servidor|celular|celulares|tablet|computadora|android|iphone|app|aplicacion|play store|navegador|install|hardware|phone|device|download|equipamento|equipamentos|baixar|computador', b: { es: '¿Hay que instalar algo?', en: 'Do I need to install anything?', pt: 'Preciso instalar algo?' }, r: () => w('faq.a3'), s: ['conectar', 'precio'] },
    conectar: { p: 'excel|planilla|planillas|google sheets|conectar|conecta|conectan|integrar|integracion|integra|base de datos|tango|xubio|bejerman|otro sistema|sistema actual|migrar|spreadsheet|spreadsheets|integrate|integration|connect|database|migrate|planilha|planilhas|banco de dados', b: { es: '¿Sirve con mi Excel?', en: 'Does it work with my Excel?', pt: 'Funciona com meu Excel?' }, r: () => w('faq.a4'), s: ['proceso', 'tablero'] },
    soporte: { p: 'soporte|despues de la entrega|mantenimiento del sistema|garantia|ajustes|cambios|actualizaciones|si falla|no anda|se rompe|error|support|warranty|after delivery|updates|changes|breaks|suporte|depois da entrega|ajustes|mudancas', b: { es: '¿Y después de la entrega?', en: 'What about after delivery?', pt: 'E depois da entrega?' }, r: () => w('faq.a5'), s: ['contrato', 'quien'] },
    contrato: { p: 'contrato|contratos|firmar|firmamos|por escrito|condiciones|formal|contract|agreement|terms|assinar|condicoes', b: { es: '¿Hay contrato?', en: 'Is there a contract?', pt: 'Existe contrato?' }, r: () => w('faq.a6'), s: ['precio', 'soporte'] },
    lugar: { p: 'donde estan|donde queda|donde son|ubicacion|ubicados|direccion|ciudad|ciudades|pais|paises|provincia|otra provincia|remoto|remota|presencial|exterior|uruguay|brasil|espana|chile|paraguay|where|located|remote|country|countries|city|onde|localizacao|cidade|cidades', b: { es: '¿Trabajan a distancia?', en: 'Do you work remotely?', pt: 'Trabalham à distância?' }, r: () => w('faq.a7'), s: ['proceso', 'contacto'] },
    quien: { p: 'quien sos|quienes son|quien es|quien esta|juan|dueno|empresa son|equipo son|sobre ustedes|nosotros|who are you|who is|about you|owner|quem e|quem sao|sobre voces', b: { es: '¿Quién está detrás?', en: 'Who is behind it?', pt: 'Quem está por trás?' }, r: () => w('sobre.p1') + ' ' + w('sobre.p2'), s: ['proceso', 'contacto'] },
    contacto: { p: 'contacto|contactar|telefono|numero|mail|email|correo|whatsapp de|hablar con|persona|humano|llamar|reunion|videollamada|asesor|contact|call|human|person|meeting|talk to|telefone|falar com|pessoa|reuniao|ligar', b: { es: 'Quiero hablar con alguien', en: 'I want to talk to someone', pt: 'Quero falar com alguém' }, r: () => t({ es: 'Escribinos por WhatsApp al 343 472-8484 o por mail a jvillanueva@jvsystems.com.ar. En general respondemos el mismo día.', en: 'Message us on WhatsApp at +54 343 472-8484 or email jvillanueva@jvsystems.com.ar. We usually reply the same day.', pt: 'Escreva pelo WhatsApp +54 343 472-8484 ou para jvillanueva@jvsystems.com.ar. Geralmente respondemos no mesmo dia.' }), wa: 1, s: ['precio', 'proceso'] },
    sistemas: { p: 'que hacen|que haces|que ofrecen|que venden|servicios|sistemas|que sistemas|que desarrollan|a que se dedican|demo|demos|ejemplo|ejemplos|probar|what do you do|services|systems|examples|try|o que fazem|servicos|exemplos|testar', b: { es: '¿Qué sistemas hacen?', en: 'What systems do you build?', pt: 'Que sistemas fazem?' }, r: () => t({ es: 'Desarrollamos sistemas a medida. Estos los podés probar ahora mismo, con datos de ejemplo:', en: 'We build custom systems. You can try these right now, with sample data:', pt: 'Desenvolvemos sistemas sob medida. Estes você pode testar agora, com dados de exemplo:' }), d: [demo('/ordenpro/', 'sis.a.h'), demo('/barberpro/demo/', 'sis.c.h'), demo('/logistica/', 'sis.e.h'), demo('/eventos/', 'sis.h.h'), demo('/sabores/dashboard-preview.html', 'nav.bi')], s: ['tienda', 'horarios', 'otro'] },
    ordenes: { p: 'orden|ordenes|orden de trabajo|servicio tecnico|tecnico|tecnicos|taller|talleres|mecanico|reparacion|reparaciones|service|factura|facturar|facturas|facturacion|afip|arca|mantenimiento|comprobante|firma|work order|work orders|invoice|invoicing|repair|repairs|technician|workshop|ordem|ordens|faturamento|fatura|oficina|manutencao', b: { es: 'Órdenes y facturación', en: 'Orders and invoicing', pt: 'Ordens e faturamento' }, r: () => w('sis.a.p1'), d: [demo('/ordenpro/', 'sis.a.l')], s: ['precio', 'conectar'] },
    tienda: { p: 'tienda|tiendas|ecommerce|e commerce|vender online|vender por internet|carrito|catalogo|mercado pago|mercadopago|local de ropa|ropa|productos|negocio online|store|shop|sell online|cart|loja|lojas|vender pela internet|carrinho|produtos', b: { es: 'Tienda online', en: 'Online store', pt: 'Loja online' }, r: () => w('sis.b.p1'), wa: 1, s: ['precio', 'plazo'] },
    turnos: { p: 'turno|turnos|reserva|reservas|reservar|agenda|cita|citas|barberia|barberias|peluqueria|estetica|consultorio|medico|dentista|odontologo|kinesiologo|psicologo|cancha|canchas|veterinaria|unas|booking|bookings|appointment|appointments|barber|barbershop|salon de belleza|clinic|agendamento|agendamentos|agendar|barbearia|clinica|salao de beleza', b: { es: 'Turnos online', en: 'Online bookings', pt: 'Agendamento online' }, r: () => w('sis.c.p1'), d: [demo('/barberpro/demo/', 'sis.c.l')], s: ['precio', 'equipos'] },
    horarios: { p: 'horario del personal|horarios|asistencia|fichar|fichada|fichaje|marcar|marcacion|empleado|empleados|personal|horas trabajadas|horas extra|horas extras|control de horas|reloj|rrhh|recursos humanos|vacaciones|lector|huella|attendance|time tracking|clock in|employees|staff|hours|ponto|funcionarios|horas|ferias', b: { es: 'Control de horarios', en: 'Time tracking', pt: 'Controle de ponto' }, r: () => w('sis.d.p1'), wa: 1, s: ['equipos', 'precio'] },
    logistica: { p: 'logistica|deposito|depositos|almacen|flota|camion|camiones|reparto|repartos|chofer|choferes|entrega a domicilio|entregas|distribuidora|distribuidor|transporte|stock|inventario|mercaderia|envios|wms|erp|logistics|warehouse|fleet|truck|trucks|delivery|deliveries|inventory|estoque|frota|caminhao|caminhoes|armazem|motorista|transportadora|distribuidora', b: { es: 'Logística y stock', en: 'Logistics and stock', pt: 'Logística e estoque' }, r: () => w('sis.e.p1'), d: [demo('/logistica/', 'sis.e.l')], s: ['precio', 'conectar'] },
    eventos: { p: 'fiesta|fiestas|evento|eventos|cumpleanos|boda|bodas|casamiento|casamientos|quince|15 anos|invitacion|invitaciones|invitados|salon de fiestas|salon de eventos|bautismo|party|parties|event|events|wedding|weddings|birthday|guests|festa|festas|casamento|casamentos|aniversario|convidados|convite', b: { es: 'Fiestas y eventos', en: 'Parties and events', pt: 'Festas e eventos' }, r: () => w('sis.h.p1'), d: [demo('/eventos/', 'sis.h.l')], s: ['precio', 'plazo'] },
    tablero: { p: 'tablero|tableros|dashboard|dashboards|power bi|powerbi|reporte|reportes|informe|informes|grafico|graficos|indicadores|estadisticas|report|reports|analytics|metrics|charts|painel|relatorio|relatorios|indicadores', b: { es: 'Tableros con mis números', en: 'Dashboards with my numbers', pt: 'Painéis com meus números' }, r: () => w('bi.desc'), d: [demo('/sabores/dashboard-preview.html', 'bi.openBtn')], s: ['conectar', 'precio'] },
    planta: { p: 'plc|planta|fabrica|maquina|maquinas|industria|industrial|automatizacion|sensores|factory|plant|machine|machines|automation|clp|automacao', b: { es: 'Equipos de planta', en: 'Plant equipment', pt: 'Equipamentos de fábrica' }, r: () => t({ es: 'Ya hicimos algo así: ', en: 'We have done something like that: ', pt: 'Já fizemos algo assim: ' }) + w('sis.f.p2').charAt(0).toLowerCase() + w('sis.f.p2').slice(1), wa: 1, s: ['proceso', 'precio'] },
    otro: { p: 'a medida|otra cosa|otro tipo|algo distinto|no esta en la lista|se puede hacer|pueden hacer|podrian hacer|necesito un sistema|quiero un sistema|mi negocio|mi empresa|cobranza|cobranzas|caja|presupuestos|gastos|custom|something else|can you build|my business|my company|sob medida|outra coisa|podem fazer|meu negocio|minha empresa', b: { es: 'Lo mío es otra cosa', en: 'Mine is something else', pt: 'O meu é outra coisa' }, r: () => w('sis.g.p1') + ' ' + w('sis.g.p2'), wa: 1, s: ['proceso', 'precio'] },
    datos: { p: 'seguridad|seguro|seguros|segura|privacidad|mis datos|datos seguros|backup|respaldo|copia de seguridad|nube|hackeo|security|secure|safe|privacy|cloud|seguranca|privacidade|meus dados|nuvem', b: { es: '¿Dónde quedan mis datos?', en: 'Where is my data kept?', pt: 'Onde ficam meus dados?' }, r: () => t({ es: 'Depende de cada sistema: dónde se guardan, quién entra y cómo se hacen las copias se define antes de empezar. Si es importante para vos, preguntalo y lo dejamos en el contrato.', en: 'It depends on each system: where data is stored, who has access and how backups are made is agreed before starting. If it matters to you, ask and we will put it in the contract.', pt: 'Depende de cada sistema: onde ficam, quem acessa e como são feitas as cópias é definido antes de começar. Se for importante para você, pergunte e colocamos no contrato.' }), wa: 1, s: ['contrato', 'soporte'] },
    bot: { p: 'sos un robot|sos una ia|sos humano|sos real|inteligencia artificial|chatgpt|como te llamas|are you a robot|are you human|are you real|are you ai|voce e um robo|voce e humano', b: '', r: () => t({ es: 'Soy un asistente automático: tengo respuestas preparadas sobre lo que hacemos. Para algo puntual te conviene hablar con Juan.', en: 'I am an automatic assistant with prepared answers about what we do. For something specific, talk to Juan.', pt: 'Sou um assistente automático, com respostas prontas sobre o que fazemos. Para algo específico, fale com o Juan.' }), wa: 1, s: ['sistemas', 'precio'] },
    gracias: { p: 'gracias|muchas gracias|genial|perfecto|buenisimo|chau|adios|thanks|thank you|great|bye|obrigado|obrigada|valeu|tchau', b: '', debil: 1, r: () => t({ es: '¡De nada! Cualquier otra duda, acá estoy.', en: 'You are welcome! I am here if anything else comes up.', pt: 'De nada! Qualquer outra dúvida, estou aqui.' }), s: [] },
    saludo: { p: 'hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|que tal|hi|hello|hey|good morning|ola|oi|bom dia|boa tarde|boa noite', b: '', debil: 1, r: () => t({ es: '¡Hola! ¿Qué querés saber?', en: 'Hi! What would you like to know?', pt: 'Olá! O que você quer saber?' }), s: ['sistemas', 'precio', 'plazo'] }
  };
  const INICIO = ['sistemas', 'precio', 'plazo', 'equipos', 'otro'];
  const GENERALES = ['sistemas', 'otro', 'quien', 'equipos'];

  const limpio = s => ' ' + s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  function buscar(txt) {
    const q = limpio(txt), r = [];
    for (const id in TEMAS) {
      let n = 0;
      new Set(TEMAS[id].p.split('|')).forEach(p => { if (q.includes(' ' + p + ' ')) n += p.split(' ').length > 1 ? 3 : 2; });
      if (n) r.push({ id, n: TEMAS[id].debil ? .5 : GENERALES.includes(id) ? n - 1 : n });
    }
    r.sort((a, b) => b.n - a.n);
    const f = r.filter(x => x.n >= 1);
    if (!f.length) return r.slice(0, 1).map(x => x.id);
    // si pregunta por un sistema puntual, sobra la respuesta general
    const g = f.filter(x => !GENERALES.includes(x.id));
    return (g.length ? g : f).slice(0, 2).map(x => x.id);
  }

  const css = document.createElement('style');
  css.textContent = `
  .asi-b{position:fixed;right:1.1rem;bottom:calc(1.75rem + 66px);z-index:200;width:74px;padding:0;border:0;background:none;cursor:pointer;transition:transform .15s}
  .asi-b img,.asi-c img{display:block;width:100%;height:auto}.asi-b img{filter:drop-shadow(0 0 1px #fff) drop-shadow(0 4px 9px rgba(10,20,40,.35))}.asi-b:hover{transform:translateY(-3px)}
  .asi-g{position:absolute;right:calc(100% + 6px);top:16px;white-space:nowrap;background:#fff;color:#0f1a2b;border:1px solid #cfd8e5;border-radius:12px 12px 2px 12px;padding:.5rem .75rem;font:600 .9rem var(--font);box-shadow:0 6px 18px rgba(10,20,40,.16)}
  .asi-p{position:fixed;right:1.75rem;bottom:1.75rem;z-index:210;width:384px;height:min(620px,calc(100vh - 6.5rem));display:flex;flex-direction:column;background:#fff;color:#1c2736;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px rgba(15,26,43,.12),0 22px 60px rgba(8,16,32,.38);font-family:var(--font)}
  .asi-p[hidden],.asi-b[hidden],.asi-g[hidden]{display:none}
  .asi-c{display:flex;align-items:flex-end;gap:.8rem;background:#0b1019;color:#fff;padding:.7rem .8rem 0 1rem;flex:none}.asi-c img{width:62px}
  .asi-c div{flex:1;align-self:center;padding-bottom:.6rem}.asi-c strong{display:block;font-size:1rem}.asi-c span{font-size:.85rem;color:#a9b4c4}
  .asi-x{align-self:flex-start;width:40px;height:40px;border:0;border-radius:8px;background:none;color:#fff;cursor:pointer;display:grid;place-items:center}.asi-x:hover{background:rgba(255,255,255,.1)}.asi-x svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
  .asi-m{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:1rem;display:flex;flex-direction:column;gap:.6rem;background:#f3f6fa}
  .asi-m p{max-width:88%;padding:.65rem .85rem;font-size:.95rem;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere;border-radius:14px}
  .asi-r{align-self:flex-start;background:#fff;border:1px solid #dde4ed;border-bottom-left-radius:3px!important}.asi-u{align-self:flex-end;background:#1d4fc4;color:#fff;border-bottom-right-radius:3px!important}
  .asi-l{display:flex;flex-wrap:wrap;gap:.45rem;max-width:100%}.asi-l small{width:100%;font-size:.82rem;color:#526073}
  .asi-l a,.asi-l button{font:600 .88rem var(--font);padding:.55rem .8rem;border-radius:9px;cursor:pointer;text-decoration:none;text-align:left}
  .asi-l button{background:#fff;color:#1a3f9c;border:1px solid #b9c7e4}.asi-l button:hover{background:#e9effb}.asi-l a{background:#0b1019;color:#fff;border:1px solid #0b1019}.asi-l a.asi-w{background:#0d7a3b;border-color:#0d7a3b}
  .asi-f{flex:none;display:flex;gap:.5rem;padding:.7rem .8rem .4rem;border-top:1px solid #dde4ed}.asi-f input{flex:1;min-width:0;font:400 16px var(--font);color:#1c2736;background:#fff;border:1px solid #8e9bb0;border-radius:9px;padding:.6rem .75rem}
  .asi-f button{border:0;border-radius:9px;background:#f59e0b;color:#0b1220;font:600 .92rem var(--font);padding:0 1rem;cursor:pointer}
  .asi-d{flex:none;text-align:center;padding:.15rem 0 .75rem;font-size:.9rem}.asi-d a{color:#0b6a33;font-weight:600}
  .asi-p :focus-visible,.asi-b:focus-visible{outline:2px solid #f59e0b;outline-offset:2px}
  @media(max-width:768px){.asi-b{right:.7rem;bottom:138px;width:56px}.asi-g{top:8px;font-size:.85rem}.asi-p{right:0;left:0;bottom:0;width:auto;height:min(88dvh,640px);border-radius:16px 16px 0 0}.asi-d{padding-bottom:calc(.75rem + env(safe-area-inset-bottom))}}
  @media(prefers-reduced-motion:reduce){.asi-b{transition:none}}`;
  document.head.append(css);

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const robot = () => { const i = new Image(150, 173); i.src = '/img/robot.webp?v=1'; i.alt = ''; return i; };
  const boton = el('button', 'asi-b'), globo = el('span', 'asi-g'), panel = el('section', 'asi-p');
  boton.type = 'button'; globo.hidden = true; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); boton.setAttribute('aria-expanded', 'false');
  boton.append(robot(), globo);
  const cab = el('header', 'asi-c'), tit = el('div'), nom = el('strong'), sub = el('span'), x = el('button', 'asi-x');
  x.type = 'button'; x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  tit.append(nom, sub); cab.append(robot(), tit, x);
  const msj = el('div', 'asi-m'); msj.setAttribute('role', 'log'); msj.setAttribute('aria-live', 'polite'); msj.tabIndex = 0;
  const form = el('form', 'asi-f'), inp = el('input'), env = el('button'); inp.type = 'text'; inp.maxLength = 300; inp.autocomplete = 'off'; form.append(inp, env);
  const pie = el('div', 'asi-d'), pieA = el('a'); pieA.target = '_blank'; pieA.rel = 'noopener'; pie.append(pieA);
  panel.append(cab, msj, form, pie); document.body.append(boton, panel);

  const link = (u, txt, c) => { const a = el('a', c, txt); a.href = u; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const fila = (hijos, titulo) => { const d = el('div', 'asi-l'); if (titulo) d.append(el('small', '', titulo)); d.append(...hijos); msj.append(d); };
  const chips = ids => ids.map(id => { const b = el('button', '', t(TEMAS[id].b)); b.type = 'button'; b.onclick = () => { decir(t(TEMAS[id].b)); responder([id]); }; return b; });
  let ultimo = null;
  function decir(txt) { const p = el('p', 'asi-u', txt); msj.append(p); ultimo = p; }
  // deja a la vista la pregunta con su respuesta debajo
  function bajar() { if (ultimo) msj.scrollTop = ultimo.offsetTop - msj.offsetTop - 12; }
  function responder(ids, q) {
    if (!ids.length) {
      msj.append(el('p', 'asi-r', t(UI.nose)));
      fila([link(wa(q), t(UI.mandar), 'asi-w')]); fila(chips(['sistemas', 'precio', 'proceso']), t(UI.otra));
    } else {
      const links = [], sig = [];
      ids.forEach(id => {
        const T = TEMAS[id]; msj.append(el('p', 'asi-r', T.r()));
        (T.d || []).forEach(d => links.push(link(d.u, w(d.k))));
        if (T.wa && !links.some(a => a.className)) links.push(link(wa(q || (T.b ? t(T.b) : '')), t(UI.wa), 'asi-w'));
        T.s.forEach(s => { if (!ids.includes(s) && !sig.includes(s)) sig.push(s); });
      });
      if (links.length) fila(links);
      if (sig.length) fila(chips(sig.slice(0, 3)), t(UI.otra));
    }
    bajar();
  }
  function idioma() {
    nom.textContent = t(UI.nombre); sub.textContent = t(UI.sub); globo.textContent = t(UI.globo);
    panel.setAttribute('aria-label', t(UI.nombre)); boton.setAttribute('aria-label', t(UI.abrir)); x.setAttribute('aria-label', t(UI.cerrar));
    inp.placeholder = t(UI.ph); inp.setAttribute('aria-label', t(UI.ph)); env.textContent = t(UI.enviar); pieA.textContent = t(UI.wa); pieA.href = wa();
    msj.textContent = ''; ultimo = null; msj.append(el('p', 'asi-r', t(UI.hola))); fila(chips(INICIO));
  }
  const flot = document.getElementById('waFloat');
  function abrir(si) {
    panel.hidden = !si; boton.hidden = si; globo.hidden = true; boton.setAttribute('aria-expanded', si);
    if (flot) flot.style.display = si ? 'none' : '';
    if (si) { try { sessionStorage.setItem('jvsAsi', 1); } catch (e) {} if (matchMedia('(hover:hover)').matches) inp.focus(); else x.focus(); } else boton.focus();
  }
  boton.onclick = () => abrir(true); x.onclick = () => abrir(false);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });
  form.onsubmit = e => { e.preventDefault(); const q = inp.value.trim(); if (!q) return; inp.value = ''; decir(q); responder(buscar(q), q); };
  idioma();
  new MutationObserver(idioma).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // el globito aparece una sola vez por visita y se va solo
  let visto; try { visto = sessionStorage.getItem('jvsAsi'); } catch (e) {}
  if (!visto) setTimeout(() => { if (panel.hidden) { globo.hidden = false; try { sessionStorage.setItem('jvsAsi', 1); } catch (e) {} setTimeout(() => { globo.hidden = true; }, 9000); } }, 5000);
  window.asistenteBuscar = buscar;
})();
