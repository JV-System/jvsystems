"""Voces de La Juntada con ElevenLabs (más expresivas que edge-tts).

La clave va en juegos/voz/elevenlabs.key (una sola línea; ese archivo NO se sube al repo)
o en la variable de entorno ELEVENLABS_API_KEY.

Uso (desde la carpeta juegos):
  python voz/elevenlabs.py creditos            -> cuántos caracteres te quedan este mes
  python voz/elevenlabs.py voces               -> busca voces argentinas/uruguayas en la biblioteca
  python voz/elevenlabs.py muestras [N]        -> graba 4 frases con N voces (por defecto 4) en _muestras_voz/
  python voz/elevenlabs.py todo VOICE_ID       -> regraba TODAS las frases de la app con esa voz
"""
import json, os, re, sys, urllib.error, urllib.parse, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
JUEGOS = os.path.dirname(AQUI)
API = "https://api.elevenlabs.io/v1"
MODELO = "eleven_v3"            # el más expresivo: entiende etiquetas como [laughs] o [excited]
MODELO_RESPALDO = "eleven_multilingual_v2"

def clave():
    k = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    ruta = os.path.join(AQUI, "elevenlabs.key")
    if not k and os.path.exists(ruta):
        k = open(ruta, encoding="utf-8").read().strip()
    if not k:
        sys.exit("Falta la clave: pegala en juegos/voz/elevenlabs.key")
    return k

def pedir(metodo, ruta, datos=None, crudo=False):
    req = urllib.request.Request(API + ruta, method=metodo, headers={"xi-api-key": clave(), "Content-Type": "application/json"},
                                 data=json.dumps(datos).encode() if datos is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            cuerpo = r.read()
            return cuerpo if crudo else json.loads(cuerpo or b"{}")
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code}: {e.read().decode(errors='ignore')[:300]}")

def creditos():
    s = pedir("GET", "/user/subscription")
    usados, limite = s.get("character_count", 0), s.get("character_limit", 0)
    return limite - usados, limite

def buscar_voces(maximo=12):
    vistas, salida = set(), []
    for busqueda in ["argentino", "argentina", "rioplatense", "uruguayo", "uruguaya", "porteño", "argentine", "uruguayan"]:
        q = urllib.parse.urlencode({"page_size": 30, "language": "es", "search": busqueda})
        try:
            voces = pedir("GET", f"/shared-voices?{q}").get("voices", [])
        except RuntimeError as e:
            print("  (búsqueda", busqueda, "falló:", e, ")"); continue
        for v in voces:
            if v["voice_id"] in vistas:
                continue
            vistas.add(v["voice_id"]); salida.append(v)
    # primero las que dicen argentino/uruguayo en el acento
    salida.sort(key=lambda v: 0 if re.search(r"argent|urugu|riopl|porte", (v.get("accent") or "") + (v.get("description") or ""), re.I) else 1)
    return salida[:maximo]

def asegurar_voz(v):
    """Las voces de la biblioteca hay que sumarlas a 'Mis voces' antes de usarlas."""
    mias = {x["voice_id"] for x in pedir("GET", "/voices").get("voices", [])}
    if v["voice_id"] in mias:
        return v["voice_id"]
    r = pedir("POST", f"/voices/add/{v['public_owner_id']}/{v['voice_id']}", {"new_name": "Juntada " + v.get("name", "voz")[:20]})
    return r.get("voice_id", v["voice_id"])

def hablar(voice_id, texto, destino):
    for modelo in (MODELO, MODELO_RESPALDO):
        t = texto if modelo == MODELO else re.sub(r"\[[^\]]+\]\s*", "", texto)   # el modelo viejo no entiende etiquetas
        try:
            audio = pedir("POST", f"/text-to-speech/{voice_id}?output_format=mp3_44100_64", {"text": t, "model_id": modelo}, crudo=True)
            open(destino, "wb").write(audio); return modelo
        except RuntimeError as e:
            ultimo = e
    raise ultimo

# Etiquetas de emoción para el modelo v3 (en inglés, así las entiende)
def con_emocion(clave_frase, texto):
    reglas = [("salio_", "[excited] "), ("bingo_ok", "[excited] "), ("canto_", "[shouting] "), ("bingo_linea_ok", "[excited] "),
              ("vacio", "[laughs] "), ("escuche_", "[laughs] "), ("nollego", "[laughs] "), ("pregunta", "[curious] "),
              ("novale", "[playfully] "), ("bingo_falsa", "[laughs] "), ("noche_1", "[whispers] "), ("noche_0", "[mysterious] ")]
    for pref, tag in reglas:
        if clave_frase.startswith(pref):
            return tag + texto
    return texto

MUESTRAS = [
    "[excited] ¡Uuuh, salió Tutti Frutti! ¡Vamo' arriba! Papel y lápiz, que se viene lo bueno.",
    "A ver, a ver... ¿perro? [laughs] ¡Vale, vale! ¡Una masa, che!",
    "[curious] ¡Pah! ¿Y eso qué es? No lo conozco ni de vista... ¿La mesa qué dice?",
    "[excited] ¡Atenti! ¡Salió el 47! ¡El 47! [laughs] ¿Quién lo tiene?",
]

def main():
    if len(sys.argv) < 2:
        print(__doc__); return
    orden = sys.argv[1]
    if orden == "creditos":
        q, lim = creditos(); print(f"Te quedan {q} de {lim} caracteres este mes")
    elif orden == "voces":
        for v in buscar_voces(20):
            print(f"{v['voice_id']}  {v.get('name','')[:28]:28}  {v.get('gender','')[:6]:6}  {v.get('accent','')[:18]:18}  {(v.get('description') or '')[:60]}")
    elif orden == "muestras":
        n = int(sys.argv[2]) if len(sys.argv) > 2 else 4
        texto = " ".join(MUESTRAS)
        q, _ = creditos(); print(f"Créditos disponibles: {q}. Cada muestra usa ~{len(texto)}.")
        os.makedirs(os.path.join(JUEGOS, "_muestras_voz"), exist_ok=True)
        hechas = 0
        for v in buscar_voces(12):
            if hechas >= n:
                break
            nombre = re.sub(r"[^A-Za-z0-9]+", "_", v.get("name", "voz"))[:24]
            destino = os.path.join(JUEGOS, "_muestras_voz", f"eleven_{hechas+1}_{nombre}.mp3")
            try:
                vid = asegurar_voz(v)
                modelo = hablar(vid, texto, destino)
                print(f"OK {destino}  (voz {vid}, {v.get('accent','')}, modelo {modelo})"); hechas += 1
            except RuntimeError as e:
                print("  salteo", v.get("name"), "->", e)
        print(hechas, "muestras listas")
    elif orden == "todo":
        if len(sys.argv) < 3:
            sys.exit("Decime el VOICE_ID: python voz/elevenlabs.py todo VOICE_ID")
        vid = sys.argv[2]
        sys.path.insert(0, AQUI)
        import generar_voces as gv
        total = sum(len(t) for t in gv.F.values())
        q, _ = creditos()
        print(f"Frases: {len(gv.F)}  caracteres: {total}  disponibles: {q}")
        if total > q:
            sys.exit("No alcanzan los créditos de este mes para regrabar todo.")
        for i, (k, t) in enumerate(gv.F.items(), 1):
            hablar(vid, con_emocion(k, t), os.path.join(AQUI, k + ".mp3"))
            print(f"{i}/{len(gv.F)} {k}")
        lista = {k: k + ".mp3" for k in gv.F}
        with open(os.path.join(AQUI, "lista.js"), "w", encoding="utf-8") as f:
            f.write("/* Generado por elevenlabs.py: frase -> audio (voz ElevenLabs " + vid + "). clave__N = versiones */\nself.VOZ=" + json.dumps(lista, ensure_ascii=False) + ";\n")
        print("Listo. Subí VERSION en sw.js.")
    else:
        print(__doc__)

if __name__ == "__main__":
    main()
