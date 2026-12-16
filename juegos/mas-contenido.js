/* La Juntada · MÁS contenido (diciembre 2026): se suma al de contenido.js, conoces.js y contrabando.js.
   Para agregar más, sumá cosas a estas listas: los repetidos se descartan solos. */
(function(){
const clave=x=>String(Array.isArray(x)?x[0]:x&&x.t?x.t:x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").trim();
const sumar=(arr,nuevos)=>{const v=new Set(arr.map(clave));nuevos.forEach(x=>{const k=clave(x);if(!v.has(k)){v.add(k);arr.push(x)}})};

/* ---------- Mímica ---------- */
sumar(MIMICA,["Tender la ropa","Atarse los cordones","Hacer la cama","Lavar los platos","Pasear al perro","Sacar la basura","Regar las plantas","Hacer un muñeco de nieve",
"Tirarse por un tobogán","Andar en patineta","Andar en rollers","Saltar la soga","Jugar a la rayuela","Remontar un barrilete","Hacer burbujas","Comer pochoclo en el cine",
"Ver una película de terror","Abrir un frasco que no se abre","Buscar las llaves","Perder el colectivo","Esperar el colectivo bajo la lluvia","Pisar caca de perro",
"Quemarse la lengua con el mate","Estornudar","Tener hipo","Bostezar en clase","Dormirse en el colectivo","Despertador que no para de sonar","Llegar tarde a la escuela",
"Hacer la fila del banco","Mandar un audio larguísimo","Sacar a bailar a alguien","Bailar cumbia","Bailar tango","Bailar folklore con pañuelo","Hacer la ola en la cancha",
"Festejar un gol","Tirar un triple","Hacer un saque de vóley","Jugar al ping pong","Jugar al pádel","Nadar estilo mariposa","Tirarse de cabeza a la pileta","Bucear",
"Pescar un pez enorme","Montar a caballo","Arrear vacas","Esquilar una oveja","Cortar el pasto","Martillar y pegarse en el dedo","Serruchar una tabla","Pintar un cuadro",
"Tocar la batería","Tocar el violín","Tocar el bandoneón","Tocar la flauta","Cantar ópera","Ser DJ","Mimo encerrado en una caja invisible","Caminar contra el viento",
"Caminar sobre la arena caliente","Caminar en la cuerda floja","Domador de leones","Trapecista","Faquir","Estatua viviente","Cajero de supermercado","Peluquera cortando un flequillo",
"Médico con estetoscopio","Enfermera poniendo una vacuna","Maestra escribiendo en el pizarrón","Policía dirigiendo el tránsito","Cartero escapando de un perro","Chofer de colectivo",
"Piloto aterrizando un avión","Azafata explicando las salidas de emergencia","Paracaidista","Cirujano","Pizzero revoleando la masa","Heladero armando un cucurucho","Barrendero",
"Arquero atajando un penal","Golfista","Luchador de sumo","Karateca rompiendo una tabla","Levantador de pesas","Corredor llegando a la meta","Ciclista subiendo una montaña",
"Piloto de Fórmula 1","Surfista","Patinadora sobre hielo","Ballet","Tigre","Oso","Koala","Perezoso","Gorila","Cocodrilo","Tortuga","Caracol","Cangrejo","Medusa","Tiburón",
"Ballena","Foca","Flamenco","Avestruz","Pavo real","Búho","Águila","Murciélago","Hormiga","Araña","Rana","Conejo","Hámster en la ruedita","Caballo","Burro","Chancho en el barro",
"Oveja","Pato","Mariposa","Abeja","Lombriz","Camaleón","Carpincho","Hornero haciendo su nido","Llama escupiendo","Lobo aullando a la luna","T-Rex con los bracitos cortos",
"Lavarropas centrifugando","Licuadora","Aspiradora","Ventilador","Secador de pelo","Tostadora","Pava hirviendo","Paraguas que se da vuelta con el viento","Semáforo","Reloj cucú",
"Celular vibrando","Microondas","Globo desinflándose","Calesita","Autos chocadores","Primer día de escuela","Ganar la lotería","Ver un fantasma","Encontrar una araña en la cama",
"Caer en un charco","Resbalarse con una cáscara de banana","Quedarse encerrado en el ascensor","Meter los pies en agua helada","Comer algo muy picante","Probar un limón",
"Oler algo muy feo","Comer un helado que se derrite","Comer choclo","Comer un sánguche gigante","Abrir un paquete de galletitas sin hacer ruido","Pelear con un mosquito de noche",
"Buscar señal con el celu","Sacarse una astilla","Afeitarse","Maquillarse","Ponerse un pantalón muy ajustado","Atrapar una mosca","Esconderse en las escondidas","Jugar a la mancha",
"Jugar a las estatuas","Romper una piñata","Soplar las velitas","Envolver un regalo","Armar el arbolito de Navidad","Brindar en Año Nuevo","Trepar a un árbol","Andar en monopatín",
"Hacer una vertical","Hacer una medialuna de gimnasia","Sacar una muela","Ir al dentista con miedo","Enhebrar una aguja","Tejer una bufanda","Amasar pizza","Hacer un huevo frito",
"Dar vuelta un panqueque en el aire","Cebar un mate que se lava","Correr detrás del colectivo","Cruzar la calle con cuidado","Cambiar una rueda del auto","Empujar un auto que no arranca"]);

/* ---------- Palabras prohibidas ---------- */
sumar(PROHIBIDAS,[["Fernet",["coca","bebida","tomar"]],["Gaucho",["campo","caballo","poncho"]],["Tango",["bailar","Gardel","bandoneón"]],["Bandera",["colores","mástil","patria"]],
["Obelisco",["Buenos Aires","alto","monumento"]],["Cataratas",["agua","Iguazú","caída"]],["Glaciar",["hielo","Perito Moreno","frío"]],["Pingüino",["frío","ave","blanco y negro"]],
["Carpincho",["roedor","agua","grande"]],["Hornero",["pájaro","nido","barro"]],["Dulce de leche",["dulce","leche","untar"]],["Alfajor",["galletita","chocolate","relleno"]],
["Medialuna",["desayuno","factura","manteca"]],["Milanesa",["carne","pan rallado","frita"]],["Choripán",["chorizo","pan","parrilla"]],["Locro",["guiso","maíz","25 de mayo"]],
["Ravioles",["pasta","domingo","relleno"]],["Polenta",["maíz","amarilla","comida"]],["Sushi",["arroz","pescado","japonés"]],["Hamburguesa",["pan","carne","comida rápida"]],
["Pochoclo",["maíz","cine","explotar"]],["Sandía",["fruta","roja","semillas"]],["Limón",["ácido","amarillo","jugo"]],["Frutilla",["roja","fruta","crema"]],["Café",["taza","negro","despertar"]],
["Leche",["vaca","blanca","tomar"]],["Queso",["ratón","leche","rallado"]],["Torta",["cumpleaños","velas","dulce"]],["Flan",["postre","dulce de leche","huevo"]],
["Microondas",["calentar","cocina","minutos"]],["Lavarropas",["ropa","lavar","jabón"]],["Aspiradora",["polvo","limpiar","ruido"]],["Ventilador",["calor","aire","aspas"]],
["Estufa",["calor","invierno","fuego"]],["Almohada",["cama","dormir","cabeza"]],["Sillón",["sentarse","living","cómodo"]],["Escalera",["subir","escalones","bajar"]],
["Ascensor",["edificio","piso","subir"]],["Llave",["puerta","abrir","cerradura"]],["Lámpara",["luz","foco","prender"]],["Vela",["fuego","cumpleaños","cera"]],
["Tijera",["cortar","papel","filo"]],["Lápiz",["escribir","goma","punta"]],["Mochila",["espalda","escuela","llevar"]],["Cuaderno",["hojas","escribir","escuela"]],
["Computadora",["teclado","pantalla","internet"]],["Auriculares",["música","orejas","escuchar"]],["Control remoto",["tele","botones","canal"]],["Cepillo de dientes",["pasta","dientes","baño"]],
["Jabón",["lavar","manos","espuma"]],["Toalla",["secarse","baño","playa"]],["Anteojos",["ver","ojos","lentes"]],["Bufanda",["cuello","frío","invierno"]],["Guantes",["manos","frío","dedos"]],
["Ojotas",["pies","playa","verano"]],["Pelota",["fútbol","redonda","patear"]],["Barrilete",["volar","viento","hilo"]],["Globo",["inflar","aire","cumpleaños"]],
["Calesita",["vueltas","sortija","caballitos"]],["Hamaca",["plaza","columpio","balancearse"]],["Tobogán",["plaza","bajar","deslizarse"]],["Carpa",["camping","dormir","armar"]],
["Linterna",["luz","oscuridad","pilas"]],["Brújula",["norte","perderse","aguja"]],["Mapa",["país","ubicación","calles"]],["Valija",["viaje","ropa","aeropuerto"]],
["Hospital",["médico","enfermo","ambulancia"]],["Cine",["película","pochoclo","pantalla"]],["Zoológico",["animales","jaulas","visitar"]],["Circo",["payaso","carpa","malabares"]],
["Biblioteca",["libros","silencio","leer"]],["Museo",["cuadros","historia","visitar"]],["Aeropuerto",["avión","viaje","valija"]],["Estadio",["fútbol","hinchas","partido"]],
["Panadería",["pan","facturas","harina"]],["Kiosco",["golosinas","comprar","alfajor"]],["Farmacia",["remedios","pastillas","receta"]],["Banco",["plata","cajero","cuenta"]],
["Peluquería",["pelo","cortar","tijera"]],["Gimnasio",["ejercicio","pesas","músculos"]],["Granja",["animales","campo","vaca"]],["Isla",["agua","mar","rodeada"]],
["Volcán",["lava","erupción","montaña"]],["Desierto",["arena","calor","camello"]],["Selva",["árboles","animales","Amazonas"]],["Montaña",["alta","nieve","escalar"]],
["Río",["agua","corriente","puente"]],["Mar",["agua","sal","olas"]],["Maestra",["escuela","alumnos","enseñar"]],["Doctor",["médico","enfermo","hospital"]],
["Policía",["ladrón","patrullero","ley"]],["Cartero",["cartas","correo","entregar"]],["Cocinero",["cocina","comida","chef"]],["Astronauta",["espacio","cohete","Luna"]],
["Bebé",["chiquito","llorar","pañal"]],["Abuelo",["viejo","nietos","papá"]],["Rey",["corona","reina","trono"]],["Princesa",["castillo","corona","príncipe"]],
["Bruja",["escoba","magia","sombrero"]],["Vampiro",["sangre","colmillos","Drácula"]],["Superhéroe",["poderes","capa","salvar"]],["Papá Noel",["Navidad","regalos","barba"]],
["Ratón Pérez",["diente","moneda","almohada"]],["Sirena",["mar","cola","pez"]],["Dragón",["fuego","volar","castillo"]],["Extraterrestre",["planeta","nave","marciano"]],
["Tenis",["raqueta","pelota","red"]],["Básquet",["aro","pelota","canasta"]],["Natación",["agua","pileta","nadar"]],["Boxeo",["guantes","ring","piña"]],
["Ajedrez",["rey","tablero","jaque"]],["Truco",["cartas","envido","quiero"]],["Mundial",["fútbol","copa","países"]],["Arquero",["atajar","fútbol","guantes"]],
["Árbitro",["silbato","tarjeta","partido"]],["Arcoíris",["colores","lluvia","cielo"]],["Rayo",["tormenta","trueno","luz"]],["Viento",["aire","soplar","fuerte"]],
["Estrella",["cielo","noche","brillar"]],["Nube",["cielo","blanca","lluvia"]],["Árbol",["hojas","tronco","ramas"]],["Flor",["pétalos","jardín","perfume"]],
["Otoño",["hojas","estación","caer"]],["Invierno",["frío","estación","nieve"]],["Primavera",["flores","estación","septiembre"]],["Casamiento",["novios","boda","fiesta"]],
["Año Nuevo",["brindis","doce","fuegos"]],["Carnaval",["disfraz","espuma","comparsa"]],["Halloween",["disfraz","calabaza","caramelos"]],["Pascua",["huevo","chocolate","conejo"]],
["Recreo",["escuela","timbre","jugar"]],["Examen",["prueba","nota","estudiar"]],["Mudanza",["cajas","casa","camión"]],["Picnic",["mantel","pasto","comida"]],
["Karaoke",["cantar","micrófono","letra"]],["Selfie",["foto","celular","cara"]],["WhatsApp",["mensaje","celular","audio"]],["Videojuego",["jugar","consola","pantalla"]],
["Tatuaje",["piel","tinta","dibujo"]],["Mosquito",["picar","zumbido","verano"]],["Hormiga",["chiquita","insecto","hormiguero"]],["Araña",["telaraña","patas","miedo"]],
["Tiburón",["mar","dientes","pez"]],["Elefante",["trompa","grande","orejas"]],["Jirafa",["cuello","alta","manchas"]],["León",["melena","rey","selva"]],["Mono",["banana","árbol","trepar"]],
["Caballo",["montar","galopar","herradura"]],["Gallina",["huevo","pollo","cacarear"]],["Chancho",["barro","rosado","jamón"]],["Loro",["hablar","plumas","verde"]],
["Tortuga",["lenta","caparazón","verde"]],["Pulpo",["tentáculos","mar","ocho"]],["Murciélago",["noche","cueva","volar"]],["Abrazo",["brazos","cariño","apretar"]],
["Beso",["labios","cariño","mejilla"]],["Sueño",["dormir","noche","soñar"]],["Hipo",["respirar","susto","agua"]],["Cosquillas",["reír","dedos","panza"]],["Bostezo",["sueño","boca","cansancio"]]]);

/* ---------- ¿Quién soy? y ¿Qué tengo en la frente? ---------- */
sumar(QUIEN["🐾 Animales"],["Hormiga","Araña","Ballena","Foca","Koala","Panda","Gorila","Tigre","Cebra","Rinoceronte","Hipopótamo","Camello","Burro","Conejo","Ratón","Hámster","Ardilla",
"Zorro","Lobo","Puma","Carpincho","Ñandú","Hornero","Cóndor","Águila","Flamenco","Pavo real","Pato","Cisne","Murciélago","Caracol","Lombriz","Mosquito","Grillo","Cangrejo","Medusa",
"Estrella de mar","Caballito de mar","Camaleón","Iguana","Avestruz","Llama","Morsa","Perezoso","Mapache","Castor","Erizo","Yaguareté","Hiena","Ciervo","Langosta","Libélula"]);
sumar(QUIEN["🧙 Personajes"],["Caperucita Roja","Lobo Feroz","Pinocho","Cenicienta","Blancanieves","Peter Pan","Capitán Garfio","Aladino","Genio de la lámpara","Robin Hood","Rey Arturo",
"Merlín","Frankenstein","Drácula","Hombre lobo","Gigante","Cíclope","Minotauro","Centauro","Ave fénix","Yeti","Monstruo del lago Ness","Rapunzel","Bella Durmiente","Patito feo",
"Gato con botas","Alicia en el País de las Maravillas","Sherlock Holmes","Robinson Crusoe","Don Quijote","Hada madrina","Reyes Magos","Cupido","Conejo de Pascua","Gaucho","Espantapájaros",
"Hombre invisible","Bruja de los cuentos","Duende de Navidad","Momia egipcia","Faraón","Gladiador","Samurái","Vikingo","Cavernícola","Detective","Espía","Jinete sin cabeza"]);
sumar(QUIEN["🍕 Comidas"],["Locro","Guiso","Ravioles","Ñoquis","Polenta","Pastel de papa","Tarta de verdura","Canelones","Lasaña","Sushi","Taco","Pancho","Choclo","Provoleta","Morcilla",
"Matambre","Puchero","Humita","Pastafrola","Flan","Chocotorta","Arroz con leche","Budín","Churros","Garrapiñada","Manzana acaramelada","Algodón de azúcar","Chupetín","Turrón","Pan dulce",
"Galletitas","Yogur","Queso","Palta","Tomate","Zanahoria","Papa","Cebolla","Limón","Naranja","Manzana","Uva","Durazno","Pera","Ananá","Coco","Mandarina","Kiwi","Cereza","Mango"]);
sumar(QUIEN["👩‍🚒 Profesiones"],["Abogada","Arquitecto","Enfermera","Carpintero","Plomero","Electricista","Carnicero","Verdulero","Kiosquero","Cajera","Mozo","Periodista","Locutora","Actriz",
"Escritor","Músico","DJ","Programadora","Ingeniero","Jueza","Bibliotecaria","Guardavidas","Paleontólogo","Astrónoma","Buzo","Pescador","Camionero","Chofer de colectivo","Azafata",
"Guía turística","Escultor","Diseñadora","Profe de gimnasia","Entrenador","Árbitro","Marinero","Capitana de barco","Leñador","Apicultor","Herrero","Zapatero","Costurera","Cirujano",
"Psicóloga","Farmacéutico","Agricultor","Detective privado","Youtuber","Barrendero","Ordenanza"]);
QUIEN["🏠 Cosas de la casa"]=QUIEN["🏠 Cosas de la casa"]||[];
sumar(QUIEN["🏠 Cosas de la casa"],["Heladera","Lavarropas","Microondas","Licuadora","Tostadora","Pava eléctrica","Inodoro","Ducha","Espejo","Cepillo de dientes","Almohada","Colchón","Sillón",
"Televisor","Control remoto","Lámpara","Ventilador","Estufa","Aire acondicionado","Aspiradora","Escoba","Balde","Plancha","Percha","Placard","Reloj","Mesa","Silla","Cortina","Alfombra",
"Escalera","Timbre","Llave","Candado","Paraguas","Mochila","Termo","Olla","Sartén","Cuchillo","Tenedor","Cuchara","Plato","Vaso","Taza","Botella","Tijera","Martillo","Destornillador",
"Linterna","Vela","Computadora","Auriculares","Parlante","Guitarra","Cajón","Ventana","Puerta","Bañadera","Jabón","Toalla","Peine","Secador de pelo","Despertador","Cucheta"]);
QUIEN["⚽ Deportes"]=QUIEN["⚽ Deportes"]||[];
sumar(QUIEN["⚽ Deportes"],["Fútbol","Básquet","Tenis","Vóley","Rugby","Hockey","Natación","Boxeo","Ciclismo","Atletismo","Golf","Pádel","Ping pong","Ajedrez","Esquí","Surf","Skate","Karate",
"Judo","Gimnasia artística","Polo","Handball","Béisbol","Patín","Escalada","Remo","Equitación","Fórmula 1","Motocross","Bochas","Bowling","Paracaidismo","Buceo","Maratón","Lucha libre",
"Esgrima","Tiro con arco","Taekwondo","Vóley de playa","Snowboard","Kayak","Triatlón","Waterpolo","Salto en largo","Lanzamiento de jabalina","Saltar la soga","Bádminton","Frisbee"]);
QUIEN["🌎 Lugares"]=QUIEN["🌎 Lugares"]||[];
sumar(QUIEN["🌎 Lugares"],["Playa","Montaña","Desierto","Selva","Polo Norte","Escuela","Hospital","Cine","Zoológico","Circo","Biblioteca","Museo","Aeropuerto","Estación de tren","Supermercado",
"Kiosco","Plaza","Cancha de fútbol","Pileta","Iglesia","Castillo","Isla","Volcán","Cueva","Faro","Granja","Shopping","Parque de diversiones","Obelisco","Cataratas del Iguazú",
"Glaciar Perito Moreno","Torre Eiffel","Pirámides de Egipto","Estatua de la Libertad","Muralla China","La Luna","Marte","Bariloche","Mar del Plata","Ushuaia","Antártida","Machu Picchu",
"Cristo Redentor","Coliseo romano","Panadería","Peluquería","Heladería","Veterinaria","Estadio","Teatro","Fondo del mar","Barco","Submarino","Nave espacial"]);

/* ---------- El Impostor ---------- */
sumar(IMPOSTOR,["Casa embrujada","Submarino","Nave espacial","Isla desierta","Fábrica de chocolate","Cueva","Faro","Cárcel","Comisaría","Cuartel de bomberos","Banco","Aeropuerto","Puerto",
"Crucero","Taxi","Ascensor","Terraza","Sótano","Garaje","Huerta","Gallinero","Estancia","Pulpería","Parrilla","Pizzería","Restaurante","Bar","Cafetería","Boliche","Fiesta de 15",
"Bautismo","Graduación","Viaje de egresados","Acto escolar","Recreo","Aula","Laboratorio","Sala de profesores","Consultorio","Quirófano","Guardería","Jardín de infantes","Hotel",
"Carpa en la playa","Natatorio","Club de barrio","Cancha de tenis","Cancha de básquet","Pista de patinaje","Bowling","Karaoke","Teatro","Recital de rock","Feria de artesanías",
"Mercado","Verdulería","Carnicería","Ferretería","Librería","Juguetería","Farmacia","Lavadero","Estación de servicio","Peaje","Ruta","Embotellamiento","Subte","Teleférico",
"Globo aerostático","Helicóptero","Tren fantasma","Calesita","Laberinto","Acuario","Safari","Pirámides de Egipto","Torre Eiffel","Cataratas del Iguazú","Glaciar","Obelisco",
"Antártida","Volcán","Isla","Fondo del mar","Arrecife de coral","Bosque encantado","Planeta Marte","Oficina","Reunión de consorcio","Año Nuevo","Carnaval","Halloween","Kermés",
"Mundial de fútbol","Juegos Olímpicos","Spa","Tienda de disfraces","Torre de control","Barco pesquero","Velero","Kayak en el río","Mudanza","Picnic","Fogón","Pijamada","Sala de espera",
"Cajero automático","Feria del libro","Clase de baile","Gimnasio de boxeo","Escuela de magia","Castillo de arena","Iglú","Granja de vacas","Viñedo","Bodega","Molino","Puente colgante"]);

/* ---------- Papa caliente ---------- */
sumar(PAPA,["una provincia argentina 🇦🇷","una marca de auto 🚗","algo que hay en una cocina 🍳","un superhéroe 🦸","una golosina 🍬","una bebida 🥤","un sabor de helado 🍦",
"algo que se enchufa 🔌","algo que tenga ruedas 🛞","un animal de granja 🐄","un animal del mar 🐟","un insecto 🐜","un pájaro 🐦","algo que se come con cuchara 🥄","una verdura 🥕",
"algo dulce 🍫","algo salado 🧂","algo frío ❄️","algo caliente 🔥","algo de color verde 🟢","algo de color azul 🔵","algo de color amarillo 🟡","algo que hay en el cielo ☁️",
"algo que hay en un dormitorio 🛏️","una canción 🎵","un cantante 🎤","una película 🎬","una serie 📺","un juego de mesa 🎲","un juego de la plaza 🛝","una palabra con A","una palabra con B",
"una palabra con C","una palabra con L","una palabra con R","una palabra con T","una palabra que termine en -ón","un nombre que empiece con J","algo que se pueda romper 💔",
"algo que haga ruido 🔊","algo que se use en invierno 🧣","algo que se use en verano 🩴","algo de Navidad 🎄","algo de un cumpleaños 🎂","una ciudad del mundo 🏙️","una capital 🏛️",
"un río o un lago 🌊","una montaña o un volcán ⛰️","algo de un auto 🚗","una herramienta 🔨","una prenda de ropa 👕","un calzado 👟","una flor 🌸","un árbol 🌳","un postre 🍮",
"una comida típica argentina 🧉","algo que se pone en el pan 🍞","una fruta tropical 🍍","un personaje de cuento 📖","un villano 😈","un mueble 🪑","algo de vidrio 🪟","algo de madera 🪵",
"algo que tenga botones 🔘","algo que se abre y se cierra 🚪","algo que se infla 🎈","un deporte con raqueta 🎾","un jugador de fútbol ⚽","un equipo de fútbol 🏟️","un país de Sudamérica 🌎",
"un país de Asia 🏯","algo que hay en el campo 🐴","algo que hay en el mar 🌊","una palabra en inglés 🇬🇧","una palabra de 3 letras","algo que dé miedo 👻","algo que se hace en el colectivo 🚌",
"algo que dice tu abuela 👵","una excusa para llegar tarde ⏰","un apodo 😜","algo que se regala 🎁","algo que hay en una mochila 🎒","algo que se hace en vacaciones 🏝️","una marca de ropa 👗",
"algo que se compra en el kiosco 🏪","algo que tiene números 🔢","algo que se lava 🧼","algo que brilla ✨","algo que se guarda en la billetera 👛","un baile 💃","algo que se pinta 🖌️"]);

/* ---------- Ni sí ni no ---------- */
sumar(NISINO,["¿Te gusta la pizza?","¿Sos de acá?","¿Tenés celular?","¿Te gusta el fútbol?","¿Sos hincha de algún equipo?","¿Estás jugando?","¿Escuchaste la pregunta?","¿Te acordás de mí?",
"¿Viniste caminando?","¿Te lavaste las manos?","¿Te gusta bailar?","¿Hace calor?","¿Hace frío hoy?","¿Te duele algo?","¿Tenés sueño?","¿Comiste algo rico hoy?","¿Te gusta el dulce de leche?",
"¿Tenés mascota?","¿Te gustan los gatos?","¿Tomaste agua hoy?","¿Usás anteojos?","¿Sabés silbar?","¿Sabés andar en bici?","¿Te gusta madrugar?","¿Te comiste todo?","¿Me estás mintiendo?",
"¿Te gusta este juego?","¿Querés seguir?","¿Estás pensando?","¿Ya terminaste?","¿Te parece bien?","¿Lo hiciste a propósito?","¿Te gustó la comida?","¿Estás nervioso?","¿Me escuchaste bien?",
"¿Es tu turno?","¿Te animás a otra?","¿Querés que repita la pregunta?","¿Sabés contar hasta diez?","¿Tenés los ojos abiertos?","¿Estás sentado?","¿Te gusta el verano?","¿Te gusta la lluvia?",
"¿Fuiste a la playa alguna vez?","¿Viajaste en avión?","¿Sabés manejar?","¿Te gusta cantar?","¿Te sabés el himno?","¿Tenés plata encima?","¿Me prestás tu celu?","¿Me invitás a comer?",
"¿Te gusta cocinar?","¿Lavaste los platos?","¿Hiciste la tarea?","¿Te portaste bien?","¿Sos el más grande de tus hermanos?","¿Te gusta el picante?","¿Comés verduras?","¿Te gusta el queso?",
"¿Le ponés azúcar al café?","¿Tomás mate dulce?","¿Te gusta la cebolla?","¿Te asustan las arañas?","¿Dormís con la luz prendida?","¿Roncás?","¿Te dormiste alguna vez en clase?",
"¿Te sabés mi nombre?","¿Te caigo bien?","¿Somos amigos?","¿Querés un caramelo?","¿Es de día?","¿Es de noche?","¿Llueve afuera?","¿Te gusta tu nombre?","¿Te pusiste perfume?",
"¿Te cortaste el pelo?","¿Esa ropa es nueva?","¿Te gustan mis zapatillas?","¿Estás aburrido?","¿Te estás divirtiendo?","¿Ya perdiste?","¿Seguro que no?","¿Seguro que sí?",
"¿Estás a punto de decirlo?","¿Te cuesta?","¿Pensás ganar?","¿Me tenés miedo?","¿Querés agua?","¿Te sentís bien?","¿Sabés nadar crol?","¿Te gustan las películas de terror?",
"¿Alguna vez te perdiste?","¿Te bañás de noche?","¿Usás pantuflas?","¿Te gusta el helado de chocolate?","¿Creés en los fantasmas?","¿Te comerías una empanada ahora?"]);

/* ---------- ¿Qué preferís? ---------- */
sumar(PREFERIS,[["Tener un perro que habla","Tener un gato que vuela"],["Vivir sin internet","Vivir sin heladera"],["Ser el mejor cocinero del mundo","Ser el mejor futbolista del mundo"],
["Comer asado todos los días","Comer pizza todos los días"],["Tener una casa en el árbol","Tener una casa bajo el agua"],["Saber tocar todos los instrumentos","Saber hablar todos los idiomas"],
["Viajar en tren por todo el país","Viajar en barco por todo el mundo"],["Tener vacaciones de invierno eternas","Tener vacaciones de verano eternas"],["Ser invisible un día","Volar un día"],
["Hablar solo en rima","Hablar solo cantando"],["Tener un robot que limpie","Tener un robot que cocine"],["Dormir en una carpa en la montaña","Dormir en una hamaca en la playa"],
["Que te persiga un ganso","Que te persiga una gallina gigante"],["Tener pelo de colores que cambian","Tener ojos que brillan en la oscuridad"],["Ser un dinosaurio","Ser un dragón"],
["Comer solo cosas dulces","Comer solo cosas saladas"],["Ir al colegio de noche","Trabajar los domingos"],["Nadar con delfines","Volar en globo"],["Conocer a tu yo del futuro","Conocer a tu yo de chico"],
["Tener un botón de pausa","Tener un botón de rebobinar"],["Saltar como un canguro","Correr como un guepardo"],["Vivir en una isla desierta","Vivir en una ciudad gigante"],
["Tener la voz de un pato","Tener la risa de un burro"],["Ser el capitán de un barco pirata","Ser el capitán de una nave espacial"],["Tomar mate frío","Tomar café frío"],
["Que nunca más haga calor","Que nunca más haga frío"],["Ser un superhéroe sin capa","Ser un villano con capa"],["Tener ruedas en lugar de pies","Tener alas en lugar de brazos"],
["Poder respirar bajo el agua","Poder ver en la oscuridad"],["Ganar un viaje a la Luna","Ganar un viaje a Disney"],["Comer sopa con tenedor","Comer helado con cuchillo"],
["No poder usar zapatos","No poder usar campera"],["Que todo lo que tocás se vuelva chocolate","Que todo lo que tocás se vuelva oro"],["Vivir en una casa de chocolate","Vivir en una casa de LEGO"],
["Ser el más inteligente","Ser el más gracioso"],["Despertarte siempre a las 5","Acostarte siempre a las 8"],["Tener un hermano gemelo","Tener diez hermanos"],
["Que tu comida favorita sea gratis","Que tu viaje favorito sea gratis"],["Hacer una fiesta en la pileta","Hacer una fiesta en la nieve"],["Hablar con los muertos","Hablar con los animales"],
["Saber cuándo va a llover","Saber quién te está llamando antes de atender"],["Comer una araña de chocolate","Comer una pizza con banana"],["Ser famoso por bailar","Ser famoso por cantar"],
["Tener un mono de mascota","Tener un pingüino de mascota"],["Vivir en el campo con caballos","Vivir en la ciudad con un perro"],["Estar siempre despeinado","Estar siempre con la ropa al revés"],
["Poder detener el tiempo","Poder volver el tiempo atrás"],["Ser presidente un día","Ser dueño de una fábrica de helados"],["Tener un tobogán en tu casa","Tener una pileta en tu casa"],
["No poder dormir la siesta nunca más","No poder comer postre nunca más"],["Ir a un recital","Ir a un partido del Mundial"],["Ser un pirata","Ser un astronauta"],
["Leer el diario del futuro","Leer el diario secreto de alguien"],["Que te salgan flores en la cabeza","Que te salga humo de las orejas"],["Tener patas de rana","Tener cuello de jirafa"],
["Tener un auto que vuela","Tener una moto que nada"],["Comer siempre frío","Comer siempre muy caliente"],["Saber todos los chistes","Saber todos los secretos"],
["Hacer magia de verdad","Tener un dragón"],["Ser un gaucho del siglo pasado","Ser un astronauta del futuro"],["Pasar un día en el zoológico","Pasar un día en el museo de dinosaurios"],
["Bailar tango","Bailar cumbia"],["Que te regalen un viaje","Que te regalen un celular nuevo"],["Comer milanesa con puré","Comer fideos con tuco"],["Tomar chocolatada","Tomar licuado de banana"],
["Vivir en una película de terror","Vivir en una película de dibujitos"],["Tener tres ojos","Tener tres orejas"],["Que tu mascota sea gigante","Que tu mascota sea diminuta"],
["Ganar al truco siempre","Ganar al Tutti Frutti siempre"],["Ir de campamento","Ir a un hotel de lujo"],["Escribir un libro","Hacer una película"],["Ser el más alto de todos","Ser el más rápido de todos"],
["Olvidarte de todos los nombres","Olvidarte de todas las caras"],["Que te digan siempre la verdad","Que nunca te digan nada feo"],["Tener una bici voladora","Tener una alfombra mágica"],
["Comer un plato de brócoli","Comer un plato de hígado"],["Vivir siempre en invierno con nieve","Vivir siempre en verano con mosquitos"],["Hablar con tu yo de 80 años","Hablar con tu yo de 5 años"],
["Tener un día de 30 horas","Tener una semana de 3 días"],["Ser el mejor en todos los juegos de mesa","Ser el mejor en todos los deportes"],["Que te siga una música de película","Que te sigan aplausos"],
["Estornudar cada vez que mentís","Reírte cada vez que alguien miente"],["Ser una sirena","Ser un centauro"],["Tener superoído","Tener supervista"],["Que siempre haya fila","Que siempre haya tráfico"],
["Comer el último pedazo de pizza","Comer la última empanada"],["Ir a la escuela en monopatín","Ir a la escuela en caballo"],["Tener un mayordomo","Tener un chef"],
["Conocer a tu ídolo","Ser el ídolo de alguien"],["Vivir en Marte","Vivir en el fondo del mar"],["Ser rico y aburrido","Ser divertido y sin plata"],["Ser un perro","Ser un gato"],
["Hablar muy fuerte siempre","Hablar muy bajito siempre"],["Comerte un limón","Comerte un ají"],["Poder cambiar de cara","Poder cambiar de voz"],["Bañarte en una pileta de gelatina","Bañarte en una pileta de pelotitas"],
["Saber cocinar todo","Saber arreglar todo"],["Tener un unicornio","Tener un dinosaurio chiquito"],["Que en tu casa nieve adentro","Que en tu casa llueva adentro"],["Ver solo en blanco y negro","Escuchar todo con eco"]]);

/* ---------- Sabelotodo (trivia) ---------- */
sumar(TRIVIA,[["¿Cuál es la capital de Argentina?","Buenos Aires","Córdoba","Rosario"],["¿Cuál es la capital de Uruguay?","Montevideo","Punta del Este","Colonia"],
["¿Cuál es la capital de Chile?","Santiago","Valparaíso","Concepción"],["¿Cuál es la capital de Perú?","Lima","Cusco","Arequipa"],["¿Cuál es la capital de Francia?","París","Lyon","Marsella"],
["¿Cuál es la capital de Italia?","Roma","Milán","Venecia"],["¿Cuál es la capital de España?","Madrid","Barcelona","Sevilla"],["¿Cuál es la capital de Japón?","Tokio","Osaka","Kioto"],
["¿Cuál es la capital de Australia?","Canberra","Sídney","Melbourne"],["¿Cuál es la capital de Canadá?","Ottawa","Toronto","Montreal"],["¿Cuál es la capital de Estados Unidos?","Washington D. C.","Nueva York","Los Ángeles"],
["¿Cuál es la capital de Paraguay?","Asunción","Ciudad del Este","Encarnación"],["¿Cuál es la capital de Alemania?","Berlín","Múnich","Hamburgo"],["¿Cuál es la capital del Reino Unido?","Londres","Manchester","Liverpool"],
["¿Cuál es la capital de México?","Ciudad de México","Guadalajara","Monterrey"],["¿Cuál es la capital de Colombia?","Bogotá","Medellín","Cali"],["¿Cuál es la capital de Ecuador?","Quito","Guayaquil","Cuenca"],
["¿Cuál es la capital de Portugal?","Lisboa","Oporto","Coímbra"],["¿Cuál es la capital de Grecia?","Atenas","Esparta","Tesalónica"],["¿Cuál es la capital de Egipto?","El Cairo","Alejandría","Luxor"],
["¿Cuál es la capital de Rusia?","Moscú","San Petersburgo","Kiev"],["¿Cuál es la capital de China?","Pekín","Shanghái","Hong Kong"],["¿Cuál es la capital de la provincia de Santa Fe?","Santa Fe","Rosario","Rafaela"],
["¿Cuál es la capital de la provincia de Córdoba?","Córdoba","Villa Carlos Paz","Río Cuarto"],["¿Cuál es la capital de Entre Ríos?","Paraná","Concordia","Gualeguaychú"],
["¿Cuál es la capital de la provincia de Buenos Aires?","La Plata","Mar del Plata","Bahía Blanca"],["¿En qué provincia está Bariloche?","Río Negro","Neuquén","Chubut"],
["¿En qué provincia está el glaciar Perito Moreno?","Santa Cruz","Tierra del Fuego","Chubut"],["¿En qué provincia está Ushuaia?","Tierra del Fuego","Santa Cruz","Chubut"],
["¿En qué provincia está el cerro Aconcagua?","Mendoza","San Juan","Salta"],["¿Cuántas provincias tiene Argentina?","23","24","20"],["¿Qué se celebra el 20 de junio en Argentina?","El Día de la Bandera","El Día de la Independencia","El Día del Padre"],
["¿Quién cruzó los Andes para liberar Chile y Perú?","José de San Martín","Manuel Belgrano","Juan Manuel de Rosas"],["¿Qué baile se asocia con el bandoneón y Buenos Aires?","Tango","Chamamé","Cueca"],
["¿Qué instrumento es típico del tango?","Bandoneón","Charango","Arpa"],["¿De qué país es típica la paella?","España","Italia","México"],["¿De qué país es típico el sushi?","Japón","China","Corea"],
["¿De qué país son típicos los tacos?","México","Perú","Colombia"],["¿De qué país es originaria la pizza?","Italia","Grecia","Francia"],["¿En qué país está la Torre Eiffel?","Francia","Italia","Bélgica"],
["¿En qué país está el Coliseo?","Italia","Grecia","España"],["¿En qué país está Machu Picchu?","Perú","Bolivia","Ecuador"],["¿En qué país está la Estatua de la Libertad?","Estados Unidos","Francia","Canadá"],
["¿En qué país está la Gran Muralla?","China","Japón","India"],["¿En qué país está el Big Ben?","Reino Unido","Irlanda","Australia"],["¿En qué país está el Cristo Redentor?","Brasil","Argentina","Portugal"],
["¿En qué país está el Taj Mahal?","India","Pakistán","Egipto"],["¿Qué río atraviesa Egipto?","Nilo","Amazonas","Danubio"],["¿Cuál es el río más caudaloso del mundo?","Amazonas","Nilo","Misisipi"],
["¿Cuál es el continente más grande?","Asia","África","América"],["¿Cuál es el país más poblado de América del Sur?","Brasil","Argentina","Colombia"],["¿Qué océano separa América de Europa?","Atlántico","Pacífico","Índico"],
["¿Cuál es el país más chico del mundo?","Vaticano","Mónaco","San Marino"],["¿Qué cordillera separa Argentina de Chile?","Los Andes","Los Alpes","Los Pirineos"],
["¿Con cuál de estos países NO limita Argentina?","Perú","Chile","Bolivia"],["¿Cuántos jugadores tiene un equipo de básquet en la cancha?","5","6","7"],
["¿Cuántos jugadores tiene un equipo de vóley en la cancha?","6","5","7"],["¿Cuántos jugadores tiene un equipo de rugby en la cancha?","15","11","13"],
["¿Cada cuántos años se juega el Mundial de fútbol?","4","2","5"],["¿Cuántos Mundiales de fútbol masculino ganó Argentina?","3","2","4"],["¿En qué año ganó Argentina el Mundial de Qatar?","2022","2018","2014"],
["¿Cuánto dura un partido de fútbol sin contar el descuento?","90 minutos","80 minutos","100 minutos"],["¿Cuántos puntos vale un triple en básquet?","3","2","4"],["¿Cuántos puntos vale un try en rugby?","5","3","7"],
["¿Cuántos anillos tiene la bandera olímpica?","5","4","6"],["¿Cuántas casillas tiene un tablero de ajedrez?","64","81","100"],["¿Qué pieza del ajedrez se mueve en forma de L?","El caballo","El alfil","La torre"],
["¿Con cuántas cartas del mazo español se juega al truco?","40","48","50"],["¿Cuál es la carta más alta del truco?","El ancho de espada","El ancho de basto","El siete de oro"],
["¿Cuántas cartas tiene un mazo de póker sin comodines?","52","40","48"],["¿Cuántos meses del año tienen 31 días?","7","6","5"],["¿Qué mes tiene 28 o 29 días?","Febrero","Abril","Noviembre"],
["¿Cuántos segundos tiene un minuto?","60","100","30"],["¿Cuántas horas tiene un día?","24","12","48"],["¿Cuántos ceros tiene un millón?","6","5","7"],["¿Cuánto es 7 × 8?","56","54","64"],
["¿Cuánto es 9 × 9?","81","72","99"],["¿Cuántos lados tiene un octógono?","8","6","10"],["¿Cuántos grados suman los ángulos de un triángulo?","180","360","90"],
["¿Qué número es la X en números romanos?","10","5","50"],["¿Qué número es la L en números romanos?","50","100","500"],["¿Qué número es la C en números romanos?","100","1000","50"],
["¿Cuál es el único número primo par?","2","4","0"],["¿Cuántos centímetros tiene un metro?","100","1000","10"],["¿Cuántos gramos tiene un kilo?","1000","100","10.000"],["¿Cuántas docenas son 36 huevos?","3","4","6"],
["¿Qué planeta está más lejos del Sol?","Neptuno","Urano","Saturno"],["¿Cuántos planetas tiene el sistema solar?","8","9","7"],["¿Qué es el Sol?","Una estrella","Un planeta","Un cometa"],
["¿Cómo se llama la galaxia donde vivimos?","Vía Láctea","Andrómeda","Orión"],["¿Cuál es el planeta más caliente del sistema solar?","Venus","Mercurio","Marte"],["¿Cuál es la fórmula del agua?","H₂O","CO₂","O₂"],
["¿A qué temperatura se congela el agua?","0 °C","10 °C","-10 °C"],["¿Qué órgano bombea la sangre?","El corazón","Los pulmones","El hígado"],["¿Con qué órgano respiramos?","Los pulmones","El estómago","Los riñones"],
["¿Cuántos dientes tiene un adulto con las muelas de juicio?","32","28","36"],["¿Cuántos sentidos se dice que tiene el ser humano?","5","4","6"],["¿En qué parte del cuerpo está la córnea?","En el ojo","En el oído","En la nariz"],
["¿Cuál es el animal más alto del mundo?","La jirafa","El elefante","El avestruz"],["¿Qué mamífero pone huevos?","El ornitorrinco","El murciélago","El delfín"],
["¿Cómo se llama la cría del caballo?","Potrillo","Ternero","Cordero"],["¿Cómo se llama la cría de la vaca?","Ternero","Potrillo","Cachorro"],["¿Cómo se llama la cría de la oveja?","Cordero","Lechón","Pollito"],
["¿Qué come principalmente el oso panda?","Bambú","Pescado","Miel"],["¿Cuál es el ave nacional argentina?","El hornero","El cóndor","El ñandú"],["¿Qué animal construye diques en los ríos?","El castor","La nutria","El carpincho"],
["¿Cuál es el roedor más grande del mundo?","El carpincho","El castor","La rata"],["¿Qué animal cambia de color para camuflarse?","El camaleón","La iguana","El sapo"],
["¿Qué animal duerme colgado cabeza abajo?","El murciélago","El búho","El mono"],["¿Qué tipo de animal es la ballena?","Mamífero","Pez","Reptil"],["¿Qué tipo de animal es la tortuga?","Reptil","Anfibio","Mamífero"],
["¿Qué tipo de animal es la rana?","Anfibio","Reptil","Pez"],["¿De qué planta se hace el chocolate?","Cacao","Café","Caña de azúcar"],["¿Con qué se hace el dulce de leche?","Leche y azúcar","Huevos y harina","Crema y cacao"],
["¿De qué cereal se hace el pochoclo?","Maíz","Trigo","Arroz"],["¿Con qué se hace el guacamole?","Palta","Arvejas","Pepino"],["¿Qué verdura hace llorar al cortarla?","Cebolla","Zanahoria","Papa"],
["¿Qué vitamina tiene mucho la naranja?","Vitamina C","Vitamina D","Vitamina B12"],["¿Quién escribió Don Quijote de la Mancha?","Miguel de Cervantes","Gabriel García Márquez","Jorge Luis Borges"],
["¿Quién escribió el Martín Fierro?","José Hernández","Domingo F. Sarmiento","Jorge Luis Borges"],["¿Quién dibujó a Mafalda?","Quino","Fontanarrosa","Caloi"],
["¿Quién escribió Romeo y Julieta?","William Shakespeare","Charles Dickens","Miguel de Cervantes"],["¿Quién pintó La noche estrellada?","Vincent van Gogh","Claude Monet","Pablo Picasso"],
["¿Quién descubrió la penicilina?","Alexander Fleming","Louis Pasteur","Marie Curie"],["¿En qué año llegó Colón a América?","1492","1500","1810"],["¿En qué año fue la Revolución de Mayo?","1810","1816","1806"],
["¿En qué año se declaró la Independencia argentina?","1816","1810","1853"],["¿En qué ciudad se declaró la Independencia argentina?","San Miguel de Tucumán","Buenos Aires","Córdoba"],
["¿Quién fue el primer hombre en pisar la Luna?","Neil Armstrong","Buzz Aldrin","Yuri Gagarin"],["¿Quién fue el primer ser humano en viajar al espacio?","Yuri Gagarin","Neil Armstrong","John Glenn"],
["¿Qué científica ganó dos premios Nobel?","Marie Curie","Ada Lovelace","Rosalind Franklin"],["¿En qué año se hundió el Titanic?","1912","1905","1920"],
["¿Qué civilización construyó las pirámides de Guiza?","Los egipcios","Los romanos","Los mayas"],["¿Qué idioma se habla en Brasil?","Portugués","Español","Brasileño"],
["¿Qué idioma se habla en Austria?","Alemán","Austríaco","Francés"],["¿Cuál es la moneda de Estados Unidos?","Dólar","Euro","Libra"],["¿Cuál es la moneda de Japón?","Yen","Yuan","Won"],
["¿Cuántas estrellas tiene la bandera de Estados Unidos?","50","48","52"],["¿De qué colores es la bandera argentina?","Celeste y blanca","Azul y blanca","Celeste, blanca y verde"],
["¿De qué colores es la bandera de Italia?","Verde, blanco y rojo","Azul, blanco y rojo","Verde, amarillo y azul"],["¿Qué país tiene una hoja de arce en su bandera?","Canadá","Suiza","Japón"],
["¿Qué país tiene un círculo rojo sobre fondo blanco en su bandera?","Japón","China","Corea del Sur"],["¿Cuántas notas musicales hay (do, re, mi…)?","7","8","5"],
["¿Qué instrumento tocaba Astor Piazzolla?","Bandoneón","Guitarra","Piano"],["¿Quién cantaba «Mi Buenos Aires querido»?","Carlos Gardel","Julio Sosa","Roberto Goyeneche"],
["¿De qué metal suelen ser las latas de gaseosa?","Aluminio","Hierro","Cobre"],["¿Cuál es el material natural más duro?","Diamante","Oro","Hierro"],["¿Qué gas usan las plantas para la fotosíntesis?","Dióxido de carbono","Oxígeno","Nitrógeno"],
["¿Qué parte de la planta absorbe el agua del suelo?","La raíz","Las hojas","La flor"],["¿Cómo se llama cuando el agua se convierte en vapor?","Evaporación","Condensación","Congelación"],
["¿Qué estación empieza en Argentina cerca del 21 de diciembre?","Verano","Invierno","Otoño"],["¿Qué estación empieza en Argentina cerca del 21 de marzo?","Otoño","Primavera","Verano"],
["¿Qué día es el Día de la Primavera en Argentina?","21 de septiembre","21 de marzo","21 de diciembre"],["¿Qué día se festeja el Día del Amigo en Argentina?","20 de julio","14 de febrero","21 de septiembre"],
["¿Qué día es el Día de la Tradición en Argentina?","10 de noviembre","9 de julio","12 de octubre"],["¿Qué se recuerda el 11 de septiembre en Argentina?","El Día del Maestro","El Día del Estudiante","El Día de la Bandera"],
["¿En qué mes es el Día del Padre en Argentina?","Junio","Agosto","Octubre"],["¿En qué mes es el Día de la Madre en Argentina?","Octubre","Mayo","Diciembre"],
["¿Qué color sale de mezclar azul y amarillo?","Verde","Violeta","Naranja"],["¿Qué color sale de mezclar rojo y amarillo?","Naranja","Verde","Marrón"],["¿Qué color sale de mezclar rojo y blanco?","Rosa","Naranja","Bordó"],
["¿Qué hueso protege el cerebro?","El cráneo","La columna","La clavícula"],["¿Cuántas cavidades tiene el corazón humano?","4","2","3"],["¿Qué es más pesado: un kilo de plomo o un kilo de plumas?","Pesan lo mismo","El plomo","Las plumas"],
["¿Cuántas semanas tiene un año, más o menos?","52","48","56"],["¿Qué inventó Johannes Gutenberg?","La imprenta moderna","El telescopio","La brújula"],["¿Qué invento se atribuye a los hermanos Wright?","El avión","El auto","El tren"],
["¿Qué instrumento mide la temperatura?","El termómetro","El barómetro","El velocímetro"],["¿Qué instrumento sirve para ver cosas muy chiquitas?","El microscopio","El telescopio","El periscopio"],
["¿Qué tipo de animal es el pingüino?","Un ave","Un mamífero","Un pez"],["¿Dónde viven los pingüinos emperador?","En la Antártida","En el Polo Norte","En Groenlandia"],
["¿En qué país está el desierto de Atacama?","Chile","Perú","Bolivia"],["¿Cuál es la ciudad más poblada de Argentina?","Buenos Aires","Córdoba","Rosario"],
["¿Qué provincia es famosa por sus vinos al pie de los Andes?","Mendoza","Misiones","Corrientes"],["¿Qué ciudad argentina es conocida como «la Docta»?","Córdoba","Rosario","La Plata"],
["¿En qué ciudad está el Monumento a la Bandera?","Rosario","Buenos Aires","Santa Fe"],["¿Qué es el yaguareté?","Un felino","Un ave","Un pez"],["¿En qué parte del cuerpo está la rótula?","En la rodilla","En el codo","En el hombro"],
["¿Cuál es el océano que baña la costa argentina?","Atlántico","Pacífico","Índico"],["¿Qué animal es símbolo de Australia y salta?","El canguro","El koala","El ñandú"],
["¿Cuántas patas tiene un cangrejo, contando las pinzas?","10","8","6"],["¿Qué planeta tiene un día más largo que su año?","Venus","Marte","Júpiter"],["¿Cuál es el metal más usado en los cables eléctricos?","Cobre","Oro","Plomo"],
["¿Cómo se llama el famoso reloj de Londres?","Big Ben","Gran Reloj","Torre Real"],["¿Qué es un iceberg?","Un bloque de hielo flotante","Una montaña nevada","Un tipo de barco"],
["¿Quién escribió El Principito?","Antoine de Saint-Exupéry","Julio Verne","Hans Christian Andersen"],["¿Quién escribió Veinte mil leguas de viaje submarino?","Julio Verne","H. G. Wells","Mark Twain"],
["¿Cuántos jugadores juegan al truco en una partida de a dos parejas?","4","2","6"],["¿Qué número sale si sumás todos los lados de un dado?","21","18","24"],
["¿Cuántas caras tiene un dado común?","6","8","4"],["¿Qué país inventó los fuegos artificiales?","China","India","Italia"],["¿Cuál es el desierto más seco del mundo (no polar)?","Atacama","Sahara","Gobi"]]);

/* ---------- Verdad o reto ---------- */
sumar(VERDADES,["¿Cuál es tu comida favorita de cuando eras chico?","¿Qué es lo más gracioso que te pasó en la escuela?","¿Cuál fue el mejor regalo que recibiste?",
"¿Qué serie o película viste más de una vez?","¿Cuál es tu canción favorita para bailar?","¿A dónde te gustaría viajar mañana mismo?","¿Qué es lo que más te cuesta hacer temprano?",
"¿Cuál es tu juego de mesa favorito?","¿Qué fue lo último que buscaste en el celu?","¿Cuál es tu palabra favorita?","¿Qué animal te daría miedo tener de mascota?",
"¿Qué cosa rara coleccionaste alguna vez?","¿Qué es lo más lejos que viajaste?","¿Cuál fue tu primer trabajo o tu primera tarea en casa?","¿Qué es lo que más extrañás de ser chico?",
"¿Cuál fue tu disfraz favorito?","¿Qué te gustaría aprender este año?","¿Qué comida no te sale nunca bien?","¿Qué personaje de dibujito te gustaría ser?","¿Cuál es tu mejor recuerdo de un verano?",
"¿Qué cosa hacés que a todos les parece rara?","¿Qué es lo más dulce que hiciste por alguien?","¿Qué es lo que más te hace enojar?","¿Cuál es tu frase o dicho favorito?",
"¿Quién de la mesa es el más gracioso?","¿Quién de la mesa cocina mejor?","¿Quién de la mesa llega siempre tarde?","¿Qué le dirías a tu yo de 10 años?","¿Cuál es tu mayor manía?",
"¿Qué es lo más raro que soñaste?","¿Qué fue lo último que te dio vergüenza ajena?","¿Qué es lo que mejor te sale cocinar?","¿Qué deporte nunca probarías?","¿Cuál fue tu primera mascota?",
"¿Qué te gustaría inventar?","¿Qué es lo más loco que hiciste por un amigo?","¿Cuál es tu apodo y quién te lo puso?","¿Qué es lo que más te gusta de tu familia?","¿Qué materia odiabas en la escuela?",
"¿A qué maestra o profe recordás con cariño?","¿Qué es lo que más te cuesta compartir?","¿Qué harías con un día entero libre?","¿Cuál es la peor comida que probaste?","¿Qué palabra decís todo el tiempo?",
"¿Cuál es tu golosina favorita?","¿Qué es lo primero que hacés al llegar a casa?","¿Qué fue lo más raro que te regalaron?","¿Con qué famoso te confundieron alguna vez?","¿Qué es lo que más te gusta de esta juntada?",
"¿Qué superpoder NO te gustaría tener?","¿Cuál es tu lugar favorito de la casa?","¿Qué es lo que mejor sabés hacer con las manos?","¿Qué es lo que más te asusta de la noche?",
"¿Qué fue lo último que te hizo muy feliz?","¿Qué es lo que nunca te animaste a probar?","¿Cuál es tu recuerdo más lindo de una Navidad?","¿Qué cosa de chico creías que era verdad?",
"¿Qué canción te sabés entera de memoria?","¿Cuál fue la peor caída que tuviste?","¿Qué es lo más raro que hay en tu cartera o mochila ahora?","¿Qué es lo que más te gusta del lugar donde vivís?",
"¿Qué receta de la familia te gustaría aprender?","¿Qué fue lo último que perdiste?","¿Con quién de la mesa te irías de viaje?","¿Qué personaje histórico te gustaría conocer?",
"¿Qué hacés cuando no podés dormir?","¿Qué es lo que más te gusta del verano?","¿Qué es lo que más te gusta del invierno?","¿Cuál es tu mejor chiste?"]);
sumar(RETOS,["Hacé de locutor de radio y anunciá lo que está pasando en la mesa","Imitá a tu personaje de dibujito favorito","Caminá como modelo de pasarela ida y vuelta",
"Hacé la mímica de tu película favorita hasta que la adivinen","Decí 5 frutas en 10 segundos","Hacé un trabalenguas sin equivocarte","Cantá una canción cambiando todas las vocales por la A",
"Contá hasta 20 en voz alta saltando en un pie","Hablá como un gaucho hasta tu próximo turno","Hacé de estatua hasta que alguien diga tu nombre","Saludá a cada uno de la mesa con un saludo distinto",
"Inventá un baile y enseñáselo a la mesa","Imitá el ruido de 3 animales seguidos","Hacé de periodista y entrevistá a la persona de tu izquierda","Contá tu día de ayer como si fueras un villano",
"Hacé tu mejor cara de sorpresa y mantenela 10 segundos","Decí el nombre de todos los de la mesa al revés","Hacé 5 flexiones o 10 aplausos arriba de la cabeza","Imitá a un bebé pidiendo comida",
"Hacé de guía turístico y presentá la habitación como un museo","Decí tres palabras que rimen con «mate»","Hacé de vendedor y vendé un objeto de la mesa","Cantá el himno de tu club o una canción de cancha bajito",
"Hacé la risa más rara que puedas","Bailá como robot durante 15 segundos","Hacé de abuelo contando cómo era todo antes","Hacé una reverencia a cada persona de la mesa",
"Hablá solo con preguntas hasta tu próximo turno","Hacé de cocinero famoso explicando cómo hacer una tostada","Dibujá en el aire algo y que lo adivinen","Decí un piropo de abuela a la persona de tu derecha",
"Contá un recuerdo lindo con alguien de la mesa","Hacé un brindis para la mesa con agua o lo que tengas","Imitá cómo se ríe alguien de la mesa","Hacé de presentador del clima y pronosticá la juntada",
"Caminá como cangrejo hasta la puerta y volvé","Cantá una publicidad que te acuerdes","Hablá como dibujito animado durante 1 minuto","Hacé una pose de foto y quedate así hasta que alguien te saque una",
"Hacé de narrador de fútbol relatando cómo alguien toma agua","Pasá 30 segundos sin pestañear","Decí el abecedario lo más rápido que puedas","Hacé de mimo atrapado en una caja",
"Hacé un poema de 4 líneas sobre la comida","Saludá como reina o rey a toda la mesa","Imitá a un perro que quiere salir a pasear","Hacé de detective y descubrí quién comió lo último",
"Hacé un chiste malo con cara seria","Inventá una canción con el nombre de alguien de la mesa","Hacé equilibrio con un objeto en la cabeza durante 10 segundos","Hacé un sonido de sirena de bomberos",
"Mové las orejas o intentalo durante 10 segundos","Hacé un desfile mostrando tus zapatillas","Hablá como si tuvieras la boca llena hasta tu próximo turno","Imitá a un pájaro que no sabe volar",
"Contá un chiste de gauchos","Hacé de estatua viviente y cobrá una moneda imaginaria","Hacé la ola con toda la mesa","Saltá 10 veces gritando el nombre de tu comida favorita",
"Hacé de profe y tomale una lección a la mesa","Decí 3 cosas por las que estás agradecido hoy","Hacé un ruido de tormenta con lo que tengas a mano","Imitá a un futbolista festejando un gol en cámara lenta"]);

/* ---------- 3 en 5 ---------- */
sumar(RAPIDITO,["3 cosas que hay en una plaza","3 animales que nadan","3 cosas que se hacen con harina","3 cosas que tienen botones","3 cosas que hay en una mochila","3 marcas de gaseosa",
"3 cosas que se enchufan","3 cosas de color rojo","3 cosas de color azul","3 cosas blancas","3 cosas negras","3 animales de la selva","3 animales del campo","3 insectos","3 pájaros",
"3 frutas tropicales","3 cosas para hacer un asado","3 ingredientes de una pizza","3 sabores de empanada","3 postres","3 tipos de pasta","3 cosas que se toman calientes","3 cosas que se toman frías",
"3 capitales del mundo","3 países de Asia","3 países de África","3 ciudades argentinas","3 ríos","3 montañas o volcanes","3 cosas del espacio","3 planetas","3 cosas que brillan",
"3 cosas que se rompen fácil","3 cosas pesadas","3 cosas livianas","3 cosas que se inflan","3 cosas de plástico","3 cosas de vidrio","3 cosas de madera","3 cosas de metal",
"3 herramientas","3 prendas de invierno","3 prendas de verano","3 tipos de calzado","3 cosas que usa un doctor","3 cosas que usa un cocinero","3 cosas que usa un bombero",
"3 cosas que hay en un aula","3 materias del colegio","3 útiles escolares","3 juegos de mesa","3 juegos de cartas","3 deportes sin pelota","3 deportes de agua","3 equipos de fútbol argentinos",
"3 jugadores de fútbol","3 cantantes","3 bandas de rock","3 películas animadas","3 personajes de cuentos de hadas","3 villanos","3 princesas","3 nombres de perro","3 nombres de varón con J",
"3 nombres de mujer con M","3 palabras que rimen con «sol»","3 palabras que terminen en -ito","3 palabras de 2 letras","3 palabras en inglés","3 cosas que se hacen en el baño","3 cosas que hay en el living",
"3 cosas que hay en un auto","3 medios de transporte","3 cosas que vuelan","3 cosas que tienen alas","3 cosas que tienen patas y no son animales","3 cosas con agujeros","3 cosas que pican (comida)",
"3 cosas que huelen rico","3 cosas que huelen feo","3 cosas que hacen ruido de noche","3 cosas que dan miedo","3 cosas que te ponen contento","3 cosas que hay en un hospital","3 cosas de un casamiento",
"3 cosas de Año Nuevo","3 cosas de Halloween","3 cosas de Pascua","3 cosas del carnaval","3 cosas de la playa que no sean arena","3 cosas que se llevan al campo","3 cosas que hay en un kiosco",
"3 cosas que hay en un supermercado","3 cosas que hay en una farmacia","3 cosas que se compran en la ferretería","3 cosas que hay en una heladería","3 animales que ponen huevos","3 animales con cuernos",
"3 animales con cola larga","3 animales chiquititos","3 animales gigantes","3 animales que dan leche","3 cosas que comen los conejos","3 flores","3 árboles","3 verduras verdes","3 cosas que se pelan",
"3 cosas que se cortan con tijera","3 cosas que se lavan","3 cosas que se planchan","3 cosas de cumpleaños de chicos","3 regalos para un abuelo","3 excusas para no hacer la tarea","3 cosas que se dicen en un partido",
"3 instrumentos de viento","3 instrumentos de cuerda","3 bailes","3 colores del arcoíris","3 cosas que hay en el mar","3 palabras que empiecen con Z","3 palabras que empiecen con Ñ o con LL",
"3 superpoderes","3 trabajos de noche","3 cosas que se guardan en la heladera","3 cosas que se guardan en el placard","3 cosas que tienen números","3 cosas que tienen ruedas y motor"]);

/* ---------- ¿Cuánto me conocés? ---------- */
const cm=(k,qs)=>{if(CM_CATS[k])sumar(CM_CATS[k].q,qs)};
cm("edad",[{t:"¿Cuántos primos tengo?",n:[0,80],d:[2,6]},{t:"¿Cuánto calzo?",n:[18,47],d:[1,3]},{t:"¿Cuántos países conozco?",n:[0,60],d:[1,4]},{t:"¿Cuántos mates tomo por día?",n:[0,60],d:[2,6]},
  {t:"¿Cuántas mascotas tuve en mi vida?",n:[0,40],d:[1,3]},{t:"¿Cuántas horas por día uso el celular?",n:[0,18],d:[1,3]},{t:"¿Cuántas provincias argentinas conozco?",n:[0,24],d:[2,4]},
  {t:"¿Cuántas empanadas como de una sentada?",n:[0,30],d:[2,4]},{t:"¿Cuántos años tenía cuando terminé la primaria?",n:[10,20],d:[1,2]},{t:"¿Cuántos amigos íntimos tengo?",n:[0,30],d:[1,3]},
  {t:"¿Cuántas veces fui al dentista este año?",n:[0,20],d:[1,2]},{t:"¿Cuántos libros leí este año?",n:[0,60],d:[1,4]},{t:"¿Cuántas veces por semana como asado?",n:[0,7],d:[1,2]}]);
cm("comida",[{t:"¿Cuál es mi gusto de helado favorito?",o:["Dulce de leche","Chocolate","Frutilla","Limón"]},{t:"¿Qué empanada elijo primero?",o:["Carne","Jamón y queso","Pollo","Humita"]},
  {t:"¿Qué pizza pido?",o:["Muzzarella","Napolitana","Fugazzeta","Especial"]},{t:"¿Qué tomo en el desayuno?",o:["Mate","Café con leche","Té","Nada"]},{t:"¿Qué como cuando estoy triste?",o:["Chocolate","Helado","Papas fritas","No como nada"]},
  {t:"¿Qué fruta prefiero?",o:["Banana","Manzana","Frutilla","Sandía"]},{t:"¿Cómo me gustan los huevos?",o:["Fritos","Revueltos","Duros","No como huevo"]},{t:"¿Qué gaseosa elijo?",o:["Coca","Naranja","Lima limón","Agua nomás"]},
  {t:"¿Qué factura agarro primero?",o:["Medialuna","Vigilante","Bola de fraile","Cañoncito"]},{t:"¿Qué cocino mejor?",o:["Asado","Fideos","Tortilla","Nada, pido delivery"]}]);
cm("gustos",[{t:"¿Qué prefiero un sábado a la noche?",o:["Salir a bailar","Comer afuera","Una peli en casa","Dormir temprano"]},{t:"¿Qué tipo de vacaciones me gustan?",o:["Playa","Montaña","Ciudad","Campo"]},
  {t:"¿Qué juego de mesa elijo?",o:["Truco","Ludo o la Oca","El Estanciero","Ajedrez o damas"]},{t:"¿Qué animal me gustaría tener?",o:["Un caballo","Un loro","Un conejo","Un pez"]},
  {t:"¿Qué flor me gusta más?",o:["Rosas","Girasoles","Jazmines","No me gustan las flores"]},{t:"¿Qué me gusta más de una fiesta?",o:["La comida","La música","La gente","Cuando termina"]},
  {t:"¿Mañana o noche?",o:["Soy de la mañana","Soy de la noche","Soy de la siesta","Depende el día"]},{t:"¿Qué tipo de ropa uso más?",o:["Jogging","Jean y remera","Ropa formal","Lo primero que encuentro"]},
  {t:"¿Qué me gusta coleccionar?",o:["Fotos","Ropa o zapatillas","Cosas de mi club","Nada"]},{t:"¿Qué prefiero regalar?",o:["Algo hecho por mí","Algo útil","Una experiencia","Plata"]}]);
cm("costumbres",[{t:"¿Cómo duermo?",o:["Boca abajo","Boca arriba","De costado","Todo desparramado"]},{t:"¿Qué hago apenas llego a casa?",o:["Me saco las zapatillas","Abro la heladera","Me tiro en el sillón","Pongo música"]},
  {t:"¿Cómo contesto los mensajes?",o:["Al toque","Cuando me acuerdo","Con audios","Con stickers"]},{t:"¿Qué hago en la fila del súper?",o:["Miro el celu","Charlo con alguien","Me impaciento","Agrego cosas al changuito"]},
  {t:"¿Cada cuánto ordeno mi cuarto?",o:["Todos los días","Una vez por semana","Cuando viene visita","Nunca"]},{t:"¿Cómo manejo la plata?",o:["Ahorro todo","La gasto al toque","Anoto cada gasto","Ni idea en qué se va"]},
  {t:"¿Qué hago en un viaje largo en auto?",o:["Duermo","Canto","Charlo","Pregunto si falta mucho"]},{t:"¿Cómo me levanto?",o:["Con la primera alarma","Con cinco alarmas","Sin alarma","Me tienen que despertar"]},
  {t:"¿Qué hago cuando llueve?",o:["Duermo","Miro series","Cocino algo rico","Salgo igual"]},{t:"¿Qué llevo siempre encima?",o:["El celu","Las llaves","Algo para comer","Un abrigo por las dudas"]}]);
cm("infancia",[{t:"¿Cuál era mi dibujito favorito?",o:["Uno de superhéroes","Uno de animales","Uno de princesas","Uno de robots o autos"]},{t:"¿Cómo me portaba de chico?",o:["Un angelito","Un terremoto","Callado","Preguntón"]},
  {t:"¿Qué materia me gustaba más?",o:["Matemática","Lengua","Educación física","Plástica o música"]},{t:"¿Qué me daba miedo de chico?",o:["La oscuridad","El dentista","Los payasos","Los perros grandes"]},
  {t:"¿A qué jugaba en el recreo?",o:["A la pelota","A la mancha","A las figuritas","Charlaba nomás"]},{t:"¿Qué cosa rompí de chico?",o:["Un vidrio","Un adorno de la casa","Un juguete ajeno","Nada, era un santo"]},
  {t:"¿Cómo festejaba mis cumpleaños?",o:["Con pelotero","En casa con la familia","En la plaza","Con una pijamada"]},{t:"¿Qué quería tener de chico?",o:["Una bici","Una consola","Una mascota","Un hermano"]},
  {t:"¿Qué apodo tenía de chico?",o:["Uno por mi nombre","Uno por cómo era","Uno vergonzoso","No tenía"]}]);
cm("persona",[{t:"¿Qué hago cuando estoy nervioso?",o:["Como","Hablo mucho","Me muerdo las uñas","Me quedo callado"]},{t:"¿Cómo soy con la puntualidad?",o:["Siempre temprano","Justo","Siempre tarde","Depende quién"]},
  {t:"¿Qué hago si me equivoco?",o:["Pido perdón al toque","Me hago el distraído","Me río","Le echo la culpa a otro"]},{t:"¿Cómo elijo en un restaurante?",o:["Siempre lo mismo","Pruebo algo nuevo","Pido lo que pide otro","Tardo una eternidad"]},
  {t:"¿Qué tipo de amigo soy?",o:["El que escucha","El que organiza","El que hace reír","El que siempre llega tarde"]},{t:"¿Cómo pierdo en un juego?",o:["Con buena cara","Pido revancha","Me enojo","Hago trampa"]},
  {t:"¿Qué me molesta más?",o:["Que mastiquen fuerte","Que lleguen tarde","El desorden","Que me interrumpan"]},{t:"¿Soy más de…?",o:["Planificar todo","Improvisar","Seguir a los demás","Dejarlo para mañana"]},
  {t:"¿Qué hago en una película triste?",o:["Lloro","Me hago el fuerte","Me duermo","Cambio de canal"]}]);
cm("suenos",[{t:"¿Qué viaje sueño hacer?",o:["Europa","El Caribe","Recorrer Argentina","Japón"]},{t:"¿Qué me gustaría aprender?",o:["Un idioma","Un instrumento","A cocinar mejor","Un deporte"]},
  {t:"¿Qué haría si tuviera un año libre?",o:["Viajar","Estudiar algo","Descansar","Arreglar la casa"]},{t:"¿Qué famoso me gustaría conocer?",o:["Un futbolista","Un cantante","Un actor o actriz","Un científico"]},
  {t:"¿Qué negocio pondría?",o:["Un restaurante","Un kiosco o almacén","Una tienda de ropa","Algo por internet"]},{t:"¿Qué me da más miedo?",o:["Los aviones","Las tormentas","Las cucarachas","Quedarme solo"]},
  {t:"¿Qué me gustaría ser si volviera a nacer?",o:["Un animal","Un deportista","Un artista","Lo mismo que soy"]},{t:"¿Dónde me imagino de viejito?",o:["En el campo","Frente al mar","Cerca de la familia","Viajando"]}]);
cm("tele",[{t:"¿Qué tipo de serie miro?",o:["Policiales","Comedias","Novelas","De miedo"]},{t:"¿Qué escucho para limpiar?",o:["Cumbia","Rock","Pop","Nada, silencio"]},
  {t:"¿Qué hago con las publicidades?",o:["Las miro","Cambio de canal","Voy a la cocina","Las canto"]},{t:"¿Cómo miro el fútbol?",o:["Gritando","Callado y nervioso","Comiendo","No miro fútbol"]},
  {t:"¿Qué música bailo en una fiesta?",o:["Cumbia","Cuarteto","Reggaetón","Rock and roll"]},{t:"¿Qué veo en las redes?",o:["Videos de animales","Recetas","Chismes","Fútbol"]},
  {t:"¿Qué cantante me gusta más?",o:["Uno de cumbia","Uno de rock","Uno de folklore","Uno de pop"]},{t:"¿Qué género de película evito?",o:["Terror","Romántica","Ciencia ficción","Dibujitos"]}]);

/* ---------- Contrabando ---------- */
if(typeof CB_PAL!=="undefined"){
  sumar(CB_PAL[1],["tostada","manteca","fideos","tuco","queso","jamón","pan","agua","leche","azúcar","sal","aceite","tomate","papa","cebolla","huevo","pollo","carne","manzana","naranja",
  "sillón","cama","mesa","silla","puerta","llave","colectivo","taxi","tren","calle","esquina","plaza","club","cancha","partido","gol","equipo","hermano","primo","tía","amigo","jefe","maestra",
  "médico","trabajo","plata","banco","feriado","lunes","viernes","noche","mañana","sol","frío","calor","viento","nube","foto","mensaje","audio","música","canción","película","serie","libro"]);
  sumar(CB_PAL[2],["empanadas de humita","locro","pastafrola","chocotorta","garrafa","ventilador","lavarropas","microondas","licuadora","tostadora","destornillador","martillo","escalera","linterna",
  "carpa","mochilero","colchoneta","sombrilla","heladerita","protector solar","barbijo","termómetro","farmacéutico","veterinario","plomero","electricista","cerrajero","jardinero","sereno","portero",
  "ascensor","terraza","balcón","patio","quincho","asador","estufa","frazada","pijama","despertador","calefón","canilla","inodoro","bidet","ducha","espejo","peine","secador"]);
  sumar(CB_PAL[3],["zarigüeya","mamboretá","yacaré","tatú carreta","oso hormiguero","quirquincho","vizcacha","guanaco","ñandú","chinchilla","escarabajo","luciérnaga","mantis","escorpión","tarántula",
  "jeroglífico","pergamino","catedral","acueducto","laberinto","brújula","sextante","astrolabio","faro","cofre","calavera","telaraña","caldero","varita","pócima","hechizo","alquimista",
  "trapiche","molino","aljibe","carreta","galera","bastón","monóculo","peluca","abanico","acordeonista","titiritero","contorsionista","equilibrista","prestidigitador","domador"]);
}
})();

/* ---------- Que no se repita: entre partidas, primero sale lo que todavía no salió ----------
   fresco("trivia",TRIVIA) → mazo mezclado con lo NO visto adelante; visto("trivia",x) lo marca.
   Cuando ya salió todo, la lista se vacía y empieza de nuevo. */
const vistoClave=x=>String(Array.isArray(x)?x[0]:x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").trim();
function fresco(k,arr){const v=new Set(store.get("visto."+k,[])),nuevos=arr.filter(x=>!v.has(vistoClave(x)));
  if(!nuevos.length){store.set("visto."+k,[]);return shuffle(arr)}
  return[...shuffle(nuevos),...shuffle(arr.filter(x=>v.has(vistoClave(x))))]}
function visto(k,x){const l=store.get("visto."+k,[]),c=vistoClave(x);if(!l.includes(c)){l.push(c);store.set("visto."+k,l)}}
function fresco1(k,arr){const x=fresco(k,arr)[0];visto(k,x);return x}
