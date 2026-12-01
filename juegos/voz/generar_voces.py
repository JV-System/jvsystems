"""Genera las voces de La Juntada (voz uruguaya, humana) con edge-tts.

Uso (desde la carpeta juegos):   python voz/generar_voces.py
Requiere: pip install edge-tts   y   node (para leer contenido.js).
Cada frase queda como un mp3 en juegos/voz/ y la lista en voz/lista.js.
Después de regenerar, subí el número de VERSION en sw.js.
"""
import asyncio, json, os, re, subprocess, unicodedata
import edge_tts

VOZ = "es-UY-MateoNeural"   # alternativa femenina: "es-UY-ValentinaNeural"
RATE = "+6%"
AQUI = os.path.dirname(os.path.abspath(__file__))
JUEGOS = os.path.dirname(AQUI)

def slug(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")[:40]

# --- contenido que vive en contenido.js (trivia y narración del lobo) ---
js = open(os.path.join(JUEGOS, "contenido.js"), encoding="utf-8").read()
datos = json.loads(subprocess.check_output(
    ["node", "-e", js + ";process.stdout.write(JSON.stringify({TRIVIA,NOCHE}))"], text=True, encoding="utf-8"))

FRASES = {
    # ruleta
    "salio_quien": "¡Salió Quién soy!", "salio_impostor": "¡Salió El Impostor!", "salio_sabelo": "¡Salió Sabelotodo!",
    "salio_tutti": "¡Salió Tutti Frutti!", "salio_mimica": "¡Salió Mímica!", "salio_papa": "¡Salió Papa caliente!",
    "salio_nisino": "¡Salió Ni sí ni no!", "salio_verdad": "¡Salió Verdad o reto!", "salio_prohibidas": "¡Salió Palabras prohibidas!",
    "salio_rapidito": "¡Salió Tres en cinco!", "salio_preferis": "¡Salió Qué preferís!", "salio_lobo": "¡Salió El Lobo!",
    # tutti frutti
    "basta": "¡Basta para mí, basta para todos!",
    "tiempo_tutti": "¡Se acabó el tiempo! Lápices abajo.",
    "vale_1": "¡Vale!", "vale_2": "¡Esa vale, bien ahí!", "vale_3": "¡Perfecto, vale!",
    "novale": "No, no vale. No empieza con esa letra.",
    "pregunta": "Mmm... esa no la tengo. ¿La mesa la acepta?",
    "vacio": "Nada. Cero puntos.",
    "repetidas": "Hay respuestas repetidas: cinco puntos cada una.",
    "solo20": "¡Uno solo la completó! Veinte puntos.",
    "distintas": "Todas distintas: diez puntos para cada uno.",
    "tabla": "¡Así va la tabla! Miren quién va ganando.",
    # ni sí ni no
    "escuche_si": "¡Epa! Escuché un sí.", "escuche_no": "¡Epa! Escuché un no.",
    # verdad o reto
    "verdad": "¡Verdad!", "reto": "¡Reto!",
    # sabelotodo
    "correcto_1": "¡Correcto!", "correcto_2": "¡Eso! Correcto.", "correcto_3": "¡Muy bien, es esa!",
    # 3 en 5
    "dijo3": "¡Dijo las tres, bien ahí!", "nollego": "Uh... no llegó.",
}
LETRAS = {"A": "a", "B": "be", "C": "ce", "D": "de", "E": "e", "F": "efe", "G": "ge", "H": "hache", "I": "i", "J": "jota",
          "L": "ele", "M": "eme", "N": "ene", "O": "o", "P": "pe", "R": "erre", "S": "ese", "T": "te", "U": "u", "V": "ve corta"}
for l, nombre in LETRAS.items():
    FRASES["letra_" + l] = f"¡Arrancamos! Con la letra {nombre}."
DICHO = {"100 °C": "cien grados", "1969": "mil novecientos sesenta y nueve", "8": "ocho", "7": "siete", "11": "once",
         "366": "trescientos sesenta y seis", "206": "doscientos seis", "3": "tres", "6": "seis", "100": "cien", "60": "sesenta"}
for q in datos["TRIVIA"]:
    bien = q[1]
    FRASES["era_" + slug(bien)] = f"No... era {DICHO.get(bien, bien)}."
for i, (e, t, x) in enumerate(datos["NOCHE"]):
    FRASES[f"noche_{i}"] = f"{t}. {x}".replace("…", "...")

async def una(sem, clave, texto):
    destino = os.path.join(AQUI, clave + ".mp3")
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return
    async with sem:
        for intento in range(3):
            try:
                await edge_tts.Communicate(texto, VOZ, rate=RATE).save(destino)
                return
            except Exception as ex:  # reintenta si el servicio corta
                if intento == 2:
                    raise ex
                await asyncio.sleep(2)

async def main():
    sem = asyncio.Semaphore(6)
    await asyncio.gather(*(una(sem, k, v) for k, v in FRASES.items()))
    lista = {k: k + ".mp3" for k in FRASES}
    with open(os.path.join(AQUI, "lista.js"), "w", encoding="utf-8") as f:
        f.write("/* Generado por generar_voces.py: frase -> audio (voz " + VOZ + ") */\nself.VOZ=" + json.dumps(lista, ensure_ascii=False) + ";\n")
    print(len(lista), "voces listas")

asyncio.run(main())
