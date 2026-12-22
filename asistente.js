/* Asistente de la página: responde en el navegador con los mismos textos del sitio.
   No usa servicios externos ni guarda nada. Lo que no sabe lo pasa a WhatsApp.
   Para sumar una respuesta: agregar un tema en TEMAS (p = palabras sin acento, en es/en/pt).
   Los rubros y los problemas están en asistente-rubros.js. */
(function () {
  // ── Mascota: cuadros en orden y cuánto dura cada uno (ms). Con «menos movimiento» se ve solo el primero.
  const CUADROS = ['/assets/mate/frame_1.webp', '/assets/mate/frame_2.webp', '/assets/mate/frame_3.webp', '/assets/mate/frame_4.webp'];
  const DURACION = [1000, 1200, 1100, 1300];
  const TEL = '543434728484';
  const L = () => window.currentLang || 'es';
  const t = o => typeof o === 'string' ? o : (o[L()] || o.es);
  // texto que ya está en la página, en el idioma elegido
  const w = k => { const e = document.querySelector('[data-i18n="' + k + '"]'); return e ? e.textContent.trim() : ''; };
  let rubro = null; // { id, palabra }: el negocio del que se viene hablando
  const wa = q => 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(rubro ? t(UI.waR) + rubro.palabra + '. ' + (q ? t(UI.waC) + q : t(UI.waN)) : q ? t(UI.waQ) + q : t(UI.waH));

  const UI = {
    nombre: { es: 'Asistente de JV Systems', en: 'JV Systems assistant', pt: 'Assistente da JV Systems' },
    sub: { es: 'Respuestas automáticas', en: 'Automatic answers', pt: 'Respostas automáticas' },
    abrir: { es: 'Abrir el asistente', en: 'Open the assistant', pt: 'Abrir o assistente' },
    cerrar: { es: 'Cerrar', en: 'Close', pt: 'Fechar' },
    globo: { es: '¿Dudas? Preguntame', en: 'Questions? Ask me', pt: 'Dúvidas? Pergunte' },
    hola: { es: '¡Hola! Contame qué negocio tenés o qué te complica, y te digo qué podemos desarrollar.', en: 'Hi! Tell me what business you have or what is giving you trouble, and I will tell you what we can build.', pt: 'Olá! Conte que negócio você tem ou o que está complicado, e eu digo o que podemos desenvolver.' },
    ph: { es: 'Ej.: tengo una heladería', en: 'E.g. I have a bakery', pt: 'Ex.: tenho uma padaria' },
    rub: { es: 'Para tu rubro (@) podemos desarrollar, por ejemplo:', en: 'For your business (@) we can build, for example:', pt: 'Para o seu negócio (@) podemos desenvolver, por exemplo:' },
    fin: { es: '¿Qué es lo que más trabajo te da hoy?', en: 'What takes you the most work today?', pt: 'O que mais dá trabalho hoje?' },
    raro: { es: 'No tengo ejemplos cargados para «@», pero lo desarrollamos a medida igual. ¿Qué es lo que más trabajo te da hoy?', en: 'I have no examples ready for "@", but we can still build it for you. What takes you the most work today?', pt: 'Não tenho exemplos prontos para «@», mas desenvolvemos sob medida do mesmo jeito. O que mais dá trabalho hoje?' },
    demos: { es: 'Demos que te pueden servir:', en: 'Demos worth trying:', pt: 'Demos que podem ajudar:' },
    waR: { es: 'Hola, vi la página. Tengo este negocio: ', en: 'Hi, I saw your website. My business: ', pt: 'Olá, vi o site. Meu negócio: ' },
    waC: { es: 'Quería consultar: ', en: 'I would like to ask: ', pt: 'Queria perguntar: ' },
    waN: { es: 'Quería saber qué sistema me conviene.', en: 'I would like to know which system suits me.', pt: 'Queria saber qual sistema me convém.' },
    min: { es: 'Achicar la mascota', en: 'Minimize the mascot', pt: 'Minimizar o mascote' },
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
    plazo: { p: 'tarda|tardan|demora|demoran|plazo|plazos|cuanto tiempo|cuando estaria|cuando esta listo|dias|semanas|meses|how long|timeline|deadline|weeks|ready|prazo|quanto tempo|demora|leva', b: { es: '¿Cuánto tarda?', en: 'How long does it take?', pt: 'Quanto tempo leva?' }, r: () => w('faq.a1'), s: ['proceso', 'precio'] },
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
    eventos: { p: 'los 15|mis 15|quince|quinceanera|fiesta|fiestas|evento|eventos|cumpleanos|boda|bodas|casamiento|casamientos|quince|15 anos|invitacion|invitaciones|invitados|salon de fiestas|salon de eventos|bautismo|party|parties|event|events|wedding|weddings|birthday|guests|festa|festas|casamento|casamentos|aniversario|convidados|convite', b: { es: 'Fiestas y eventos', en: 'Parties and events', pt: 'Festas e eventos' }, r: () => w('sis.h.p1'), d: [demo('/eventos/', 'sis.h.l')], s: ['precio', 'plazo'] },
    tablero: { p: 'tablero|tableros|dashboard|dashboards|power bi|powerbi|reporte|reportes|informe|informes|grafico|graficos|indicadores|estadisticas|report|reports|analytics|metrics|charts|painel|relatorio|relatorios|indicadores', b: { es: 'Tableros con mis números', en: 'Dashboards with my numbers', pt: 'Painéis com meus números' }, r: () => w('bi.desc'), d: [demo('/sabores/dashboard-preview.html', 'bi.openBtn')], s: ['conectar', 'precio'] },
    planta: { p: 'plc|planta|fabrica|maquina|maquinas|industria|industrial|automatizacion|sensores|factory|plant|machine|machines|automation|clp|automacao', b: { es: 'Equipos de planta', en: 'Plant equipment', pt: 'Equipamentos de fábrica' }, r: () => t({ es: 'Ya hicimos algo así: ', en: 'We have done something like that: ', pt: 'Já fizemos algo assim: ' }) + w('sis.f.p2').charAt(0).toLowerCase() + w('sis.f.p2').slice(1), wa: 1, s: ['proceso', 'precio'] },
    otro: { p: 'a medida|otra cosa|otro tipo|algo distinto|no esta en la lista|se puede hacer|pueden hacer|podrian hacer|necesito un sistema|quiero un sistema|mi negocio|mi empresa|cobranza|cobranzas|caja|presupuestos|gastos|custom|something else|can you build|my business|my company|sob medida|outra coisa|podem fazer|meu negocio|minha empresa', b: { es: 'Lo mío es otra cosa', en: 'Mine is something else', pt: 'O meu é outra coisa' }, r: () => w('sis.g.p1') + ' ' + w('sis.g.p2'), wa: 1, s: ['proceso', 'precio'] },
    datos: { p: 'seguridad|seguro|seguros|segura|privacidad|mis datos|datos seguros|backup|respaldo|copia de seguridad|nube|hackeo|security|secure|safe|privacy|cloud|seguranca|privacidade|meus dados|nuvem', b: { es: '¿Dónde quedan mis datos?', en: 'Where is my data kept?', pt: 'Onde ficam meus dados?' }, r: () => t({ es: 'Depende de cada sistema: dónde se guardan, quién entra y cómo se hacen las copias se define antes de empezar. Si es importante para vos, preguntalo y lo dejamos en el contrato.', en: 'It depends on each system: where data is stored, who has access and how backups are made is agreed before starting. If it matters to you, ask and we will put it in the contract.', pt: 'Depende de cada sistema: onde ficam, quem acessa e como são feitas as cópias é definido antes de começar. Se for importante para você, pergunte e colocamos no contrato.' }), wa: 1, s: ['contrato', 'soporte'] },
    bot: { p: 'sos un robot|sos una ia|sos humano|sos real|inteligencia artificial|chatgpt|como te llamas|are you a robot|are you human|are you real|are you ai|voce e um robo|voce e humano', b: '', r: () => t({ es: 'Soy un asistente automático: tengo respuestas preparadas sobre lo que hacemos. Para algo puntual te conviene hablar con Juan.', en: 'I am an automatic assistant with prepared answers about what we do. For something specific, talk to Juan.', pt: 'Sou um assistente automático, com respostas prontas sobre o que fazemos. Para algo específico, fale com o Juan.' }), wa: 1, s: ['sistemas', 'precio'] },
    cual: { p: 'que me recomendas|que me recomiendan|que me conviene|what do you recommend|o que me recomenda', b: '', r: () => t({ es: '¿De qué es tu negocio? Escribime el rubro (por ejemplo: heladería, taller, consultorio) y te digo qué podemos desarrollar.', en: 'What kind of business is it? Type it (for example: bakery, repair shop, clinic) and I will tell you what we can build.', pt: 'Qual é o ramo do seu negócio? Escreva (por exemplo: padaria, oficina, consultório) e eu digo o que podemos desenvolver.' }), s: ['tiempo', 'ganancia', 'cobros'] },
    dale: { p: 'dale|me interesa|quiero eso|quiero contratar|quiero arrancar|lo quiero|me sirve|me gusta|i am interested|sounds good|interested|i want it|tenho interesse|me interessa|quero isso|gostei', b: '', r: () => t({ es: 'Buenísimo. El próximo paso es contarle a Juan cómo lo hacen hoy: sirve una planilla, una foto del cuaderno o un audio. Con eso te pasa un presupuesto por escrito.', en: 'Great. The next step is telling Juan how you do it today: a spreadsheet, a photo of the notebook or a voice message is enough. With that he sends you a written quote.', pt: 'Ótimo. O próximo passo é contar ao Juan como fazem hoje: serve uma planilha, uma foto do caderno ou um áudio. Com isso ele envia um orçamento por escrito.' }), wa: 1, s: ['precio', 'plazo'] },
    gracias: { p: 'gracias|muchas gracias|genial|perfecto|buenisimo|chau|adios|thanks|thank you|great|bye|obrigado|obrigada|valeu|tchau', b: '', debil: 1, r: () => t({ es: '¡De nada! Cualquier otra duda, acá estoy.', en: 'You are welcome! I am here if anything else comes up.', pt: 'De nada! Qualquer outra dúvida, estou aqui.' }), s: [] },
    saludo: { p: 'hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|que tal|hi|hello|hey|good morning|ola|oi|bom dia|boa tarde|boa noite', b: '', debil: 1, r: () => t({ es: '¡Hola! ¿Qué querés saber?', en: 'Hi! What would you like to know?', pt: 'Olá! O que você quer saber?' }), s: ['sistemas', 'precio', 'plazo'] }
  };
  const RUBROS = window.ASISTENTE_RUBROS || {}, PROB = window.ASISTENTE_PROBLEMAS || {};
  for (const id in PROB) TEMAS[id] = { p: PROB[id].p, b: PROB[id].b, r: () => t(PROB[id]), dd: PROB[id].d, wa: 1, s: ['precio', 'proceso'] };
  // qué demo muestra cada sistema y qué problema suele venir con él
  const DEMO = {}; for (const id in TEMAS) if (id !== 'sistemas' && TEMAS[id].d) DEMO[id] = TEMAS[id].d[0];
  const DUELE = { tienda: 'pedidos', logistica: 'faltastock', turnos: 'faltas', tablero: 'ganancia', ordenes: 'presus', horarios: 'horarios', eventos: 'cobros', planta: 'tiempo' };
  const INICIO = ['sistemas', 'precio', 'plazo', 'tiempo', 'ganancia'];
  const GENERALES = ['sistemas', 'otro', 'quien', 'equipos'];
  const GENERICAS = /^(negocio|empresa|local|comercio|emprendimiento|pyme|duda|dudas|pregunta|consulta|problema|idea|proyecto|sistema|cosa|poco|vez|amigo|amiga|socio|cliente|clientes|empleado|empleados|business|company|question|problem|idea|project|system|shop|store|negocio|duvida|pergunta|loja|web|pagina|app)$/;

  const limpio = s => ' ' + s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const frases = p => [...new Set(p.split('|'))].sort((a, b) => b.length - a.length);
  // «oficina» es taller en portugués, pero no en castellano
  const vale = p => p !== 'oficina' || L() === 'pt';
  const LISTA = {}; for (const id in RUBROS) LISTA[id] = frases(RUBROS[id].p); for (const id in TEMAS) LISTA[id] = frases(TEMAS[id].p);
  const VOCAB = [...new Set(Object.values(LISTA).flat().filter(p => !p.includes(' ') && p.length > 4))];

  function distancia(a, b) {
    let f = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(f[j] + 1, n[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = n; }
    return f[b.length];
  }
  // corrige palabras mal escritas comparando con las que conoce
  const COMUNES = /^(cuando|cuanto|cuanta|quiero|puedo|puede|pueden|tengo|tienen|tenes|hacen|hacer|donde|sobre|algun|alguna|otros|otras|tambien|necesito|quisiera|gente|mucho|muchos|mucha|cosas|cosa|estan|would|could|which|their|there|about|quero|posso|minha|cuotas|nuevo|nueva|menos|porque|parte|puesto|mejor|comprar|cuenta|cuentas|carta|personas)$/;
  function corregir(q) {
    return ' ' + q.trim().split(' ').map(x => {
      if (x.length < 5 || COMUNES.test(x) || VOCAB.includes(x)) return x;
      let m = x, d = x.length > 7 ? 3 : 2;
      VOCAB.forEach(v => { const ini = v[0] === x[0]; if ((ini || x.length > 6) && Math.abs(v.length - x.length) < 3) { const k = distancia(x, v) + (ini ? 0 : 1); if (k < d) { d = k; m = v; } } });
      return m;
    }).join(' ') + ' ';
  }

  function analizar(q) {
    let rub = null, resto = q;
    for (const id in RUBROS) LISTA[id].forEach(p => { if (vale(p) && q.includes(' ' + p + ' ') && (!rub || p.length > rub.p.length)) rub = { id, p, i: q.indexOf(' ' + p + ' ') }; });
    if (rub) LISTA[rub.id].forEach(p => { resto = resto.split(' ' + p + ' ').join(' # '); });
    const temas = [];
    for (const id in TEMAS) {
      let n = 0, i = 1e9, r = resto;
      LISTA[id].forEach(p => { const k = r.indexOf(' ' + p + ' '); if (k >= 0) { n += p.includes(' ') ? 3 : 2; i = Math.min(i, k); r = r.split(' ' + p + ' ').join(' # '); } });
      if (n) temas.push({ id, i, n: TEMAS[id].debil ? .5 : GENERALES.includes(id) ? n - 1 : n });
    }
    temas.sort((a, b) => b.n - a.n);
    return { rub, temas };
  }
  const INFO = ['precio', 'plazo', 'contrato', 'soporte', 'datos', 'conectar', 'lugar', 'contacto', 'equipos'];
  // devuelve { ids, rub, palabra }: qué temas contestar y de qué negocio habla
  function buscar(txt) {
    const orig = limpio(txt); let q = orig, a = analizar(q);
    if (!a.rub && !a.temas.some(x => x.n >= 1 && !GENERALES.includes(x.id))) { const c = corregir(q); if (c !== q) { const b = analizar(c); if (b.rub || b.temas.length > a.temas.length) { a = b; q = c; } } }
    const fuertes = a.temas.filter(x => x.n >= 1), punt = fuertes.filter(x => !GENERALES.includes(x.id) || (a.rub && x.id === 'equipos'));
    if (a.rub) {
      const R = RUBROS[a.rub.id], x = punt.find(y => y.id !== R.d[0] || y.i < a.rub.i);
      const ids = !x ? ['#'] : INFO.includes(x.id) || x.i < a.rub.i ? [x.id, '#'] : ['#', x.id];
      const k = q.trim().split(' ').indexOf(a.rub.p.split(' ')[0]), n = a.rub.p.split(' ').length;
      const pal = txt.trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(k, k + n).join(' ').toLowerCase();
      return { ids, rub: a.rub.id, palabra: q === orig && k >= 0 && pal ? pal : a.rub.p };
    }
    if (punt.length) return { ids: punt.slice(0, 2).map(x => x.id) };
    // un negocio que no está en la lista: «tengo una fábrica de velas»
    const m = orig.match(/ (?:tengo|abri|manejo|soy duen[oa] de|trabajo en|trabajo con|sistema para|algo para|i have|i own|i run|system for|tenho|sou don[oa] de|trabalho com|sistema para) (?:(?:una?|unos|unas|mi|el|la|a|an|my|uma?|meu|minha) )?(?:(?:negocio|local|empresa|emprendimiento|business|company|loja) (?:de |of |que )?)?([a-z]+(?: (?:(?:de|para|of|for) [a-z]+|home|shop|store|business|company))?) /);
    if (m && !GENERICAS.test(m[1].split(' ')[0]) && !/^(que|para|de|un|una|mi|a|the)$/.test(m[1])) return { ids: ['?'], rub: '?', palabra: m[1] };
    if (fuertes.length) return { ids: [fuertes[0].id] };
    if (/ (tengo|abri|i have|i own|tenho) .*(empresa|negocio|local|comercio|emprendimiento|pyme|business|company|shop|store|loja) /.test(orig)) return { ids: ['cual'] };
    if (/^ (si|ok|bueno|claro|yes|sure|sim) $/.test(orig)) return { ids: ['dale'] };
    return { ids: a.temas.slice(0, 1).map(x => x.id) };
  }

  const css = document.createElement('style');
  css.textContent = `
  .asi-w0{position:fixed;right:14px;bottom:14px;z-index:200;width:124px;transition:transform .35s ease}
  .asi-b{display:block;position:relative;width:100%;aspect-ratio:17/16;padding:0;border:0;background:none;cursor:pointer;animation:asi-flota 3.6s ease-in-out infinite;filter:drop-shadow(0 4px 9px rgba(10,20,40,.3))}
  .asi-b img{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .28s linear .16s}.asi-b img.on{opacity:1;z-index:1;transition-delay:0s}
  .asi-c img{display:block;height:auto}
  @keyframes asi-flota{50%{transform:translateY(-5px)}}
  .asi-w0.borde{transform:translateX(calc(50% + 14px))}.asi-w0.borde:hover,.asi-w0.borde:focus-within{transform:none}
  .asi-n{position:absolute;right:-4px;top:-10px;z-index:3;width:30px;height:30px;padding:0;border:1px solid #b9c4d4;border-radius:50%;background:#fff;color:#1c2736;cursor:pointer;display:grid;place-items:center;opacity:0;transition:opacity .15s}.asi-n svg{width:14px;height:14px;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}
  .asi-w0:hover .asi-n,.asi-n:focus-visible{opacity:1}
  .asi-w0.mini{width:54px;transform:none}.asi-w0.mini .asi-n{display:none}
  .asi-w0.mini .asi-b{aspect-ratio:1;border-radius:50%;overflow:hidden;background:#dfe9ff;border:2px solid #fff;box-shadow:0 4px 14px rgba(10,20,40,.35);animation:none;filter:none}
  .asi-w0.mini .asi-b img{width:164%;height:auto;inset:auto;left:-28%;top:-2%}
  .asi-g{position:absolute;right:calc(100% + 2px);top:10px;white-space:nowrap;background:#fff;color:#0f1a2b;border:1px solid #cfd8e5;border-radius:12px 12px 2px 12px;padding:.5rem .75rem;font:600 .9rem var(--font);box-shadow:0 6px 18px rgba(10,20,40,.16)}
  .asi-p{position:fixed;right:1.25rem;bottom:1.25rem;z-index:210;width:384px;height:min(640px,calc(100vh - 5.5rem));display:flex;flex-direction:column;background:#fff;color:#1c2736;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px rgba(15,26,43,.12),0 22px 60px rgba(8,16,32,.38);font-family:var(--font)}
  .asi-p[hidden],.asi-w0[hidden],.asi-g[hidden]{display:none}
  .asi-c{display:flex;align-items:flex-end;gap:.8rem;background:#0b1019;color:#fff;padding:.7rem .8rem 0 1rem;flex:none}.asi-c img{width:78px}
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
  .asi-p :focus-visible,.asi-w0 :focus-visible{outline:2px solid #f59e0b;outline-offset:2px}
  @media(max-width:768px){.asi-w0{right:8px;bottom:calc(74px + env(safe-area-inset-bottom));width:88px}.asi-w0.borde{transform:translateX(calc(50% + 8px))}.asi-n{opacity:1;width:28px;height:28px;right:auto;left:-6px}.asi-g{top:4px;font-size:.85rem}.asi-p{right:0;left:0;bottom:0;width:auto;height:min(88dvh,640px);border-radius:16px 16px 0 0}.asi-d{padding-bottom:calc(.75rem + env(safe-area-inset-bottom))}}
  @media(prefers-reduced-motion:reduce){.asi-b{animation:none}.asi-w0,.asi-b img{transition:none}}`;
  document.head.append(css);

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const robot = () => { const i = new Image(340, 320); i.src = CUADROS[0]; i.alt = ''; return i; };
  const caja = el('div', 'asi-w0'), mini = el('button', 'asi-n'), boton = el('button', 'asi-b'), globo = el('span', 'asi-g'), panel = el('section', 'asi-p');
  boton.type = 'button'; globo.hidden = true; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); boton.setAttribute('aria-expanded', 'false');
  mini.type = 'button'; mini.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
  const cuadros = [robot()]; cuadros[0].className = 'on'; boton.append(cuadros[0]); caja.append(boton, mini, globo);
  const cab = el('header', 'asi-c'), tit = el('div'), nom = el('strong'), sub = el('span'), x = el('button', 'asi-x');
  x.type = 'button'; x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  tit.append(nom, sub); cab.append(robot(), tit, x);
  const msj = el('div', 'asi-m'); msj.setAttribute('role', 'log'); msj.setAttribute('aria-live', 'polite'); msj.tabIndex = 0;
  const form = el('form', 'asi-f'), inp = el('input'), env = el('button'); inp.type = 'text'; inp.maxLength = 300; inp.autocomplete = 'off'; form.append(inp, env);
  const pie = el('div', 'asi-d'), pieA = el('a'); pieA.target = '_blank'; pieA.rel = 'noopener'; pie.append(pieA);
  panel.append(cab, msj, form, pie); document.body.append(caja, panel);

  const link = (u, txt, c) => { const a = el('a', c, txt); a.href = u; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const fila = (hijos, titulo) => { const d = el('div', 'asi-l'); if (titulo) d.append(el('small', '', titulo)); d.append(...hijos); msj.append(d); };
  const chips = ids => ids.map(id => { const b = el('button', '', t(TEMAS[id].b)); b.type = 'button'; b.onclick = () => { decir(t(TEMAS[id].b)); responder([id], t(TEMAS[id].b)); }; return b; });
  let ultimo = null;
  function decir(txt) { const p = el('p', 'asi-u', txt); msj.append(p); ultimo = p; }
  // deja a la vista la pregunta con su respuesta debajo
  function bajar() { if (ultimo) msj.scrollTop = ultimo.offsetTop - msj.offsetTop - 12; }
  const unicos = l => [...new Set(l)];
  function responder(ids, q) {
    if (!ids.length) {
      msj.append(el('p', 'asi-r', t(UI.nose)));
      fila([link(wa(q), t(UI.mandar), 'asi-w')]); fila(chips(['sistemas', 'precio', 'proceso']), t(UI.otra));
    } else {
      let demos = [], sig = [], ws = false, esRubro = false; const links = [];
      ids.forEach(id => {
        if (id === '#') {
          const R = RUBROS[rubro.id]; esRubro = ws = true;
          msj.append(el('p', 'asi-r', t(UI.rub).replace('@', rubro.palabra) + '\n' + t(R).map(x => '• ' + x).join('\n')));
          demos.push(...R.d.filter(d => DEMO[d]).slice(0, 2)); sig.push(...R.d.map(d => DUELE[d]).slice(0, 2), 'precio');
        } else if (id === '?') {
          ws = true; msj.append(el('p', 'asi-r', t(UI.raro).replace('@', rubro.palabra))); sig.push('pedidos', 'cobros', 'faltastock', 'tiempo', 'ganancia');
        } else {
          const T = TEMAS[id]; msj.append(el('p', 'asi-r', T.r()));
          if (id === 'sistemas') T.d.forEach(d => links.push(link(d.u, w(d.k))));
          else if (T.d) demos.push(id);
          if (T.dd) demos.push(...T.dd.filter(d => DEMO[d]).slice(0, 1));
          ws = ws || T.wa; sig.push(...T.s);
        }
      });
      demos = unicos(demos).slice(0, 2); sig = unicos(sig).filter(s => !ids.includes(s));
      demos.forEach(d => links.push(link(DEMO[d].u, t(TEMAS[d].b))));
      if (links.length) fila(links, demos.length ? t(UI.demos) : '');
      if (sig.length) fila(chips(ids[0] === '?' ? sig : sig.slice(0, 3)), ids[0] === '?' ? '' : t(esRubro ? UI.fin : UI.otra));
      if (ws) fila([link(wa(q), t(UI.wa), 'asi-w')]);
    }
    pieA.href = wa(); bajar();
  }
  function idioma() {
    nom.textContent = t(UI.nombre); sub.textContent = t(UI.sub); globo.textContent = t(UI.globo);
    panel.setAttribute('aria-label', t(UI.nombre)); boton.setAttribute('aria-label', t(UI.abrir)); x.setAttribute('aria-label', t(UI.cerrar)); mini.setAttribute('aria-label', t(UI.min)); mini.title = t(UI.min);
    inp.placeholder = t(UI.ph); inp.setAttribute('aria-label', t(UI.ph)); env.textContent = t(UI.enviar); pieA.textContent = t(UI.wa); pieA.href = wa();
    msj.textContent = ''; ultimo = rubro = null; msj.append(el('p', 'asi-r', t(UI.hola))); fila(chips(INICIO));
  }
  function abrir(si) {
    panel.hidden = !si; caja.hidden = si; girar(); globo.hidden = true; boton.setAttribute('aria-expanded', si);
    if (si) { try { sessionStorage.setItem('jvsAsi', 1); } catch (e) {} if (matchMedia('(hover:hover)').matches) inp.focus(); else x.focus(); } else boton.focus();
  }

  // ── Animación: cambia de cuadro con fundido; se pausa si no se ve
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'); let n = 0, reloj = 0;
  const cargar = () => Promise.all(CUADROS.slice(1).map((u, k) => { const i = new Image(340, 320); i.alt = ''; i.src = u; cuadros[k + 1] = i; return i.decode().then(() => boton.append(i)); }));
  function mostrar(k) { cuadros.forEach((c, j) => c.classList.toggle('on', j === k)); n = k; }
  function girar() {
    clearTimeout(reloj);
    if (quieto.matches || cuadros.length < CUADROS.length) return mostrar(0);
    if (document.hidden || caja.hidden || caja.classList.contains('mini')) return;
    reloj = setTimeout(() => { mostrar((n + 1) % CUADROS.length); girar(); }, DURACION[n] || 1100);
  }
  const arrancar = () => { if (!quieto.matches && cuadros.length === 1) cargar().then(girar, () => { cuadros.length = 1; }); else girar(); };
  arrancar(); quieto.addEventListener('change', arrancar); document.addEventListener('visibilitychange', girar);

  // ── No tapar: si debajo hay texto, botones o imágenes, se corre al borde y asoma
  let pend = 0;
  function ubicar() {
    pend = 0; if (caja.hidden || caja.classList.contains('mini')) return;
    const W = caja.offsetWidth, H = caja.offsetHeight, cs = getComputedStyle(caja), R = innerWidth - parseFloat(cs.right), B = innerHeight - parseFloat(cs.bottom), izq = R - W + 6, arr = B - H + 6;
    const choca = r => r.width && r.right > izq && r.left < R && r.bottom > arr && r.top < B;
    caja.classList.toggle('borde', [...document.querySelectorAll('section h1,section h2,section h3,section p,section a,section img,section li,section label,section input,section textarea,section button,section summary,footer p')].some(e => {
      if (e.closest('.asi-p') || (e.tagName === 'IMG' && innerWidth < 768) || !choca(e.getBoundingClientRect())) return false;
      if (/^(IMG|INPUT|TEXTAREA|BUTTON)$/.test(e.tagName)) return true;
      const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].some(choca);
    }));
  }
  const ver = () => { if (!pend) pend = setTimeout(ubicar, 120); };
  addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver); addEventListener('load', ver); ver();

  const achicar = si => { caja.classList.toggle('mini', si); globo.hidden = true; mostrar(0); girar(); if (!si) ver(); try { localStorage.setItem('jvsMini', si ? 1 : ''); } catch (e) {} };
  mini.onclick = () => { achicar(true); boton.focus(); };
  try { if (localStorage.getItem('jvsMini')) achicar(true); } catch (e) {}
  boton.onclick = () => { if (caja.classList.contains('mini')) achicar(false); abrir(true); }; x.onclick = () => abrir(false);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });
  form.onsubmit = e => { e.preventDefault(); const q = inp.value.trim(); if (!q) return; inp.value = ''; decir(q); const b = buscar(q); if (b.rub) rubro = { id: b.rub, palabra: b.palabra }; responder(b.ids, q); };
  idioma();
  new MutationObserver(idioma).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // el globito aparece una sola vez por visita y se va solo
  let visto; try { visto = sessionStorage.getItem('jvsAsi'); } catch (e) {}
  if (!visto) setTimeout(() => { if (panel.hidden && !caja.classList.contains('mini')) { caja.classList.remove('borde'); globo.hidden = false; try { sessionStorage.setItem('jvsAsi', 1); } catch (e) {} setTimeout(() => { globo.hidden = true; }, 9000); } }, 5000);
  window.asistenteBuscar = buscar;
})();
