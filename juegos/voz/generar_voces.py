"""Genera las voces de La Juntada (voz uruguaya, con onda) con edge-tts.

Uso (desde la carpeta juegos):   python voz/generar_voces.py
Requiere: pip install edge-tts   y   node (para leer contenido.js).
Cada frase queda como un mp3 en juegos/voz/ y la lista en voz/lista.js.
Una frase puede tener varias versiones (clave__1, clave__2...): la app elige una al azar.
Después de regenerar, subí el número de VERSION en sw.js.
"""
import asyncio, glob, json, os, random, re, subprocess, unicodedata
import edge_tts

VOZ = "es-UY-MateoNeural"   # alternativa femenina: "es-UY-ValentinaNeural"
RATE, PITCH = "+14%", "+10Hz"   # Mateo pícaro: más rápido y más arriba
AQUI = os.path.dirname(os.path.abspath(__file__))
JUEGOS = os.path.dirname(AQUI)
random.seed(7)

def slug(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")[:40]

js = open(os.path.join(JUEGOS, "contenido.js"), encoding="utf-8").read()
datos = json.loads(subprocess.check_output(
    ["node", "-e", js + ";process.stdout.write(JSON.stringify({TRIVIA}))"], text=True, encoding="utf-8"))

F = {}
def frase(clave, *versiones):
    if len(versiones) == 1:
        F[clave] = versiones[0]
    else:
        for i, v in enumerate(versiones, 1):
            F[f"{clave}__{i}"] = v

# ---------- Ruleta ----------
frase("salio_quien", "¡Uuuh, salió Quién soy! Celu a la frente y cara de inteligente, ¿eh?")
frase("salio_impostor", "¡Salió El Impostor! Ojo, ojo... que acá hay uno que se hace el vivo.")
frase("salio_sabelo", "¡Salió Sabelotodo! A ver, cerebritos, ¿cuánto saben?")
frase("salio_tutti", "¡Uuuh, salió Tutti Frutti! ¡Vamo' arriba! Papel y lápiz, que se viene lo bueno.")
frase("salio_mimica", "¡Salió Mímica! Shhh... boquita cerrada y a mover el cuerpo.")
frase("salio_papa", "¡Salió Papa caliente! ¡Quema, quema, quema! ¡Pasala, che!")
frase("salio_nisino", "¡Salió Ni sí ni no! Uyyy... cuidadito con lo que decís.")
frase("salio_verdad", "¡Salió Verdad o reto! Uh... hoy se sabe todo, eh.")
frase("salio_prohibidas", "¡Salió Palabras prohibidas! Ojito con la lengua, ¿eh?")
frase("salio_rapidito", "¡Salió Tres en cinco! ¡Rapidito, rapidito, que no hay tiempo!")
frase("salio_preferis", "¡Salió Qué preferís! A preparar los argumentos, señores.")
frase("salio_lobo", "¡Salió El Lobo! Auuuuuu... que nadie se duerma, eh.")

# ---------- Tutti Frutti ----------
LETRAS = {"A": "a", "B": "be", "C": "ce", "D": "de", "E": "e", "F": "efe", "G": "ge", "H": "hache", "I": "i", "J": "jota",
          "L": "ele", "M": "eme", "N": "ene", "O": "o", "P": "pe", "R": "erre", "S": "ese", "T": "te", "U": "u", "V": "ve corta"}
ARRANQUES = ["¡Ta! Arrancamos con la {l}. ¡Dale, dale, dale!", "¡Atención, familia! Les tocó la {l}. ¡A escribir como locos!",
             "¡Salió la {l}! Lápiz en mano y... ¡ya!", "¡Con la {l}, che! El que se duerme, pierde.", "¡Uh, la {l}! Esta viene complicadita... ¡dale!"]
for k, nombre in LETRAS.items():
    frase("letra_" + k, random.choice(ARRANQUES).format(l=nombre))
frase("basta", "¡Basta para mí, basta para todos! ¡Lápices arriba, que llegó el jurado!")
frase("tiempo_tutti", "¡Pah, se acabó el tiempo! Lápices abajo, que nadie escriba más, ¿eh?")
frase("vale", "A ver, a ver... ¡vale, vale! ¡Una masa, che!", "¡Esa vale! ¡Bien ahí!", "¡Uh, qué bien! Esa entra.", "¡Tremenda! Vale, vale.", "¡Ta, vale! El que sigue.")
frase("novale", "¡Uyyy, no! Esa no empieza con la letra, campeón.", "¡Epa, epa! Mirá bien la letra... no vale.", "Nooo, nooo... ¿con qué letra estamos jugando?")
frase("pregunta", "¡Pah! ¿Y eso qué es? No lo conozco ni de vista... ¿La mesa qué dice?", "Mmm... esa me suena a invento, eh. ¿Vale o no vale, mesa?")
frase("vacio", "¿Nada? ¿Ni una? Cero puntos... pero se te quiere igual.", "En blanco, eh... ¡Para la próxima, campeón!")
frase("repetidas", "¡Uh, se copiaron! Repetidas: cinco puntos cada una.")
frase("solo20", "¡Uno solo la completó! ¡Veinte puntos para el crack!")
frase("distintas", "¡Todas distintas! Diez para cada uno. ¡Qué originales, che!")
frase("tabla", "¡Así va la tabla! Hay uno que viene muy agrandado...", "¡Tablita actualizada! Miren, miren quién va arriba.")

# ---------- Ni sí ni no ----------
frase("escuche_si", "¡Uyyy, dijiste sí! ¡Te agarré, te agarré!")
frase("escuche_no", "¡Uyyy, dijiste no! ¡Te agarré, te agarré!")

# ---------- Verdad o reto ----------
frase("verdad", "¡Verdad! A cantar la posta, eh... nada de mentiritas.", "¡Verdad! Uh, esto se pone picante.")
frase("reto", "¡Reto! Que no te tiemble el pulso, eh.", "¡Reto! Uh, esto va a estar bueno...")

# ---------- Sabelotodo ----------
frase("correcto", "¡Correcto! ¡Qué cerebro, che!", "¡Eso! ¡Sabelotodos!", "¡Bien ahí! Esa la sabían, eh.", "¡Una masa! Correcto, correcto.")
DICHO = {"100 °C": "cien grados", "1969": "mil novecientos sesenta y nueve", "8": "ocho", "7": "siete", "11": "once",
         "366": "trescientos sesenta y seis", "206": "doscientos seis", "3": "tres", "6": "seis", "100": "cien", "60": "sesenta"}
ERRORES = ["¡Nooo! Era {x}. Casi, casi, eh.", "¡Uyyy, no! Era {x}... ¡para la próxima!", "¡Pah, no! Era {x}. ¿Quién lo sabía?", "¡Fallaste, che! Era {x}."]
for q in datos["TRIVIA"]:
    frase("era_" + slug(q[1]), random.choice(ERRORES).format(x=DICHO.get(q[1], q[1])))

# ---------- El Lobo (narración) ----------
NOCHE = [
    "Cae la noche en el pueblo... Todos cierren los ojos. Y nada de espiar, eh.",
    "Lobos... abran los ojos. Despacito, en silencio, señalen a quién se van a comer esta noche... Listo. Lobos, cierren los ojos.",
    "Vidente... abrí los ojos y señalá a alguien. El narrador te hace pulgar arriba si es lobo, y pulgar abajo si no... Vidente, cerrá los ojos.",
    "Médico... abrí los ojos y elegí a quién salvás esta noche. Podés ser vos, eh, no te hagas el humilde... Médico, cerrá los ojos.",
    "¡Buen día, pueblo! Todos abran los ojos. Narrador: contá qué pasó anoche... si el médico salvó a alguien, o si tenemos una baja.",
    "¡Hora del debate! Discutan, acusen, defiéndanse... A la cuenta de tres, todos señalan. Uno... dos... ¡tres! El más votado queda afuera y muestra su rol.",
    "¿Y? ¿Alguien ganó? Si no quedan lobos, ganan los aldeanos. Si los lobos son tantos como los aldeanos, ganan los lobos. Si no... ¡otra noche!",
]
for i, t in enumerate(NOCHE):
    frase(f"noche_{i}", t)

# ---------- 3 en 5 ----------
frase("dijo3", "¡Dijo las tres! ¡Rapidísimo, una masa!", "¡Tremendo, che! Las tres en cinco segundos.")
frase("nollego", "Uh... no llegó. ¡La presión, viste!", "¡Pah! Se le trabó la lengua... no llegó.")

# ---------- Bingo ----------
frase("salio_bingo", "¡Salió Bingo! ¡Cartones en mano, que acá se canta!")
frase("bingo_arranca", "¡Atención, atención! ¡Arranca el bingo! Cartones en mano y los ojitos bien abiertos, eh.")
frase("bingo_verifico", "¡Epa! ¿Alguien cantó? A ver, a ver... pasame el código.")
frase("bingo_linea_ok", "¡Línea! ¡Línea válida! Aplausos para el crack.")
frase("bingo_ok", "¡BINGO! ¡Tenemos ganador! ¡Una masa, che!")
frase("bingo_falsa", "Nooo... falsa alarma, che. ¡Seguimos jugando!")
frase("bingo_fin", "¡Se terminaron las bolillas! ¿Nadie cantó bingo? ¡Pah, qué mala suerte!")
frase("canto_linea", "¡Línea! ¡Línea! ¡Que lo verifiquen!")
frase("canto_bingo", "¡BINGO! ¡BINGO! ¡Que lo verifiquen ya!")
frase("canto_terna", "¡Terna! ¡Terna! ¡Que la verifiquen!")
frase("bingo_terna_ok", "¡Terna! ¡Terna válida! Ahora vamos por la línea.", "¡Ta! ¡Terna para el crack! Seguimos con la línea.")
frase("bingo_terna_ya", "¡La terna ya se cantó, che! Ahora vamos por la línea.")
ESPECIAL = {15: "la niña bonita", 22: "los patitos", 33: "la edad de Cristo", 90: "el abuelo"}
CANTOS = ["¡El {n}!", "¡Salió el {n}!", "¡Atenti: el {n}!", "¡Tenemos el {n}!", "¡Ahí va el {n}!"]
for n in range(1, 91):
    t = random.choice(CANTOS).format(n=n)
    t += f" ¡{ESPECIAL[n]}!" if n in ESPECIAL else f" ¡El {n}!"
    frase(f"bingo_{n}", t)

# ---------- Bingo en vivo ----------
frase("bingo_sala", "¡Sala abierta! Escaneen el código y súmense, que arrancamos enseguida.")
frase("bingo_jugador", "¡Se sumó uno más!", "¡Bienvenido a la mesa!", "¡Llegó otro jugador, vamo' arriba!")
frase("bingo_a_una", "¡Ojo, ojo! Hay uno que está a una...", "¡Uyyy! ¡Alguien está a una nada más!", "¡Atenti, que esto se pone caliente! Hay uno a una.")
frase("bingo_linea_ya", "¡La línea ya se cantó, che! Ahora vamos por el bingo.")

# ---------- Dueños de la Ciudad ----------
frase("salio_ciudad", "¡Salió Dueños de la Ciudad! A comprar barrios, que la ciudad es nuestra.")
frase("ciudad_compra", "¡Compraste! Ahora sos dueño, eh.", "¡Vendido! Una masa de inversión.", "¡Tuyo! Que paguen alquiler los demás.")
frase("ciudad_alquiler", "¡A pagar el alquiler, che!", "Uh... caíste en lo ajeno. ¡A garpar!", "¡Llegó la factura! Pagá el alquiler.")
frase("ciudad_clasico", "¡Clásico! Sacaste doble en la cancha ajena: pagás el doble.")
frase("ciudad_prenda", "¡Prenda! A ver, a ver... que la mesa decida.", "¡Uyyy, te tocó prenda!")
frase("ciudad_inspector", "¡Te agarró el inspector! Derechito a la comisaría.", "¡Alto ahí! Para la comisaría, campeón.")
frase("ciudad_sueldo", "¡Cobraste el sueldo! Doscientos pesitos.", "¡Pasaste por la salida! Sueldo cobrado.")
frase("ciudad_quiebra", "¡Pah! Quebró... se fue a vivir al campo.")
frase("ciudad_changa", "¡Changa! A ver qué te tocó...", "¡Carta de changa! Ojalá sea buena.")
frase("ciudad_plaza", "¡Te llevaste el pozo de la plaza! Qué suerte, che.")
frase("ciudad_mejora", "¡Mejora hecha! Esto ya es otro nivel.", "¡Inauguraste! Ahora el alquiler sale caro.")
frase("ciudad_doble", "¡Doble! Tirás de nuevo.", "¡Sacaste doble, otra vez!")
frase("ciudad_gana", "¡Tenemos dueño de la ciudad! ¡Aplausos para el más rico!")

# ---------- Truco (las frases de Juance viven en truco.js, entre // <FRASES> y // </FRASES>) ----------
tq = open(os.path.join(JUEGOS, "truco.js"), encoding="utf-8").read().split("// <FRASES>")[1].split("// </FRASES>")[0]
tq = tq.split(chr(10), 1)[1]
TQJ = json.loads(subprocess.check_output(["node", "-e", tq + ";process.stdout.write(JSON.stringify({f:TQ_FRASES,yo:TQ_FRASES_YO}))"], text=True, encoding="utf-8"))
TQF = TQJ["f"]
# "tu cantor": tus cantos cuando tocás el botón, con otra voz (argentina) para no confundirlo con Juance
VOZ_DE = {}
for k, v in TQJ["yo"].items():
    frase(k, v)
    VOZ_DE[k] = ("es-AR-TomasNeural", "+8%", "+2Hz")
for k, v in TQF.items():
    frase(k, *(v if isinstance(v, list) else [v]))

# ---------- Contrabando (frases en contrabando.js, entre // <FRASES> y // </FRASES>) ----------
cb = open(os.path.join(JUEGOS, "contrabando.js"), encoding="utf-8").read().split("// <FRASES>")[1].split("// </FRASES>")[0]
cb = cb.split(chr(10), 1)[1]
for k, v in json.loads(subprocess.check_output(["node", "-e", cb + ";process.stdout.write(JSON.stringify(CB_FRASES))"], text=True, encoding="utf-8")).items():
    frase(k, *(v if isinstance(v, list) else [v]))

# ---------- ¿Qué tengo en la frente? (frases en frente.js) ----------
fr = open(os.path.join(JUEGOS, "frente.js"), encoding="utf-8").read().split("// <FRASES>")[1].split("// </FRASES>")[0]
fr = fr.split(chr(10), 1)[1]
for k, v in json.loads(subprocess.check_output(["node", "-e", fr + ";process.stdout.write(JSON.stringify(FR_FRASES))"], text=True, encoding="utf-8")).items():
    frase(k, *(v if isinstance(v, list) else [v]))

# ---------- Escuela de Truco (frases en truco-escuela.js) ----------
te = open(os.path.join(JUEGOS, "truco-escuela.js"), encoding="utf-8").read().split("// <FRASES>")[1].split("// </FRASES>")[0]
te = te.split(chr(10), 1)[1]
for k, v in json.loads(subprocess.check_output(["node", "-e", te + ";process.stdout.write(JSON.stringify(TQE_FRASES))"], text=True, encoding="utf-8")).items():
    frase(k, *(v if isinstance(v, list) else [v]))

# ---------- ¿Cuánto me conocés? (frases en conoces.js) ----------
cm = open(os.path.join(JUEGOS, "conoces.js"), encoding="utf-8").read().split("// <FRASES>")[1].split("// </FRASES>")[0]
cm = cm.split(chr(10), 1)[1]
for k, v in json.loads(subprocess.check_output(["node", "-e", cm + ";process.stdout.write(JSON.stringify(CM_FRASES))"], text=True, encoding="utf-8")).items():
    frase(k, *(v if isinstance(v, list) else [v]))

async def una(sem, clave, texto):
    destino = os.path.join(AQUI, clave + ".mp3")
    async with sem:
        for intento in range(3):
            try:
                voz, rate, pitch = VOZ_DE.get(clave, (VOZ, RATE, PITCH))
                await edge_tts.Communicate(texto, voz, rate=rate, pitch=pitch).save(destino)
                return
            except Exception as ex:
                if intento == 2:
                    raise ex
                await asyncio.sleep(2)

async def main():
    for viejo in glob.glob(os.path.join(AQUI, "*.mp3")):
        os.remove(viejo)
    sem = asyncio.Semaphore(6)
    await asyncio.gather(*(una(sem, k, v) for k, v in F.items()))
    lista = {k: k + ".mp3" for k in F}
    with open(os.path.join(AQUI, "lista.js"), "w", encoding="utf-8") as f:
        f.write("/* Generado por generar_voces.py: frase -> audio (voz " + VOZ + "). clave__N = versiones */\nself.VOZ=" + json.dumps(lista, ensure_ascii=False) + ";\n")
    print(len(lista), "voces listas")

if __name__ == "__main__":
    asyncio.run(main())
