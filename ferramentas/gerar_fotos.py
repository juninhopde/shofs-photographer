"""Gera fotos.js (window.FOTOS) e assets/og.jpg a partir de assets/fotos/manifest.json (curadoria das fotos dos PDFs).
Uso:  python -I ferramentas/gerar_fotos.py
- Agrupa as categorias do manifesto em filtros do portfolio.
- Intercala as categorias na galeria (melhor qualidade primeiro) para dar ritmo visual.
- Nunca inclui foto marcada como sensivel."""
import json, os, sys
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
FOTOS_DIR = os.path.join(RAIZ, "assets", "fotos")
sys.stdout.reconfigure(encoding="utf-8")

M = json.load(open(os.path.join(FOTOS_DIR, "manifest.json"), encoding="utf-8"))
POR_ARQ = {f["arquivo"]: f for f in M["fotos"]}

# categoria do manifesto -> filtro do portfolio
GRUPOS = [
    ("casamentos", "Casamentos", ["casamento"]),
    ("casais", "Casais", ["casal"]),
    ("familias", "Famílias", ["familia"]),
    ("infantil", "Infantil e newborn", ["infantil", "newborn", "smash", "aniversario-infantil"]),
    ("festas", "Festas e eventos", ["cha", "evento-festa", "aniversario", "detalhe", "debutante"]),
    ("corporativo", "Corporativo", ["corporativo"]),
    ("natal", "Natal", ["natal"]),
]
GRUPO_DE = {c: g[0] for g in GRUPOS for c in g[2]}

# hero e fundo do CTA final (escolha editorial; o manifesto sugeriu o hero, aqui ficam so os de paisagem/entardecer)
HERO = ["casal-05.webp", "casal-08.webp", "casal-01.webp", "familia-05.webp"]
FINAL = ["casal-06.webp", "casal-07.webp"]
EXCLUIR_GALERIA = {"bastidor-01.webp"}  # bastidor so entra se quiser; retrato fica na secao "Sobre"


def item(arq):
    f = POR_ARQ[arq]
    return {"f": f["arquivo"], "m": f["arquivo_m"], "w": f["largura"], "h": f["altura"], "mw": f["largura_m"], "mh": f["altura_m"],
            "pos": f.get("pos") or "50% 40%", "alt": f.get("alt") or ""}


# galeria: intercala grupos
por_grupo = {g[0]: [] for g in GRUPOS}
for f in M["fotos"]:
    if f.get("sensivel") or f["arquivo"] in EXCLUIR_GALERIA or f["categoria"] not in GRUPO_DE:
        continue
    por_grupo[GRUPO_DE[f["categoria"]]].append(f)
for g in por_grupo.values():
    g.sort(key=lambda f: (-f.get("qualidade", 3), f["arquivo"]))
galeria, i = [], 0
while any(por_grupo.values()):
    for gid, _, _ in GRUPOS:
        if por_grupo[gid]:
            f = por_grupo[gid].pop(0)
            it = item(f["arquivo"]); it["cat"] = gid; it["crianca"] = bool(f.get("crianca"))
            galeria.append(it)

capas = {}
for sid, arq in M["capas"].items():
    if arq and arq in POR_ARQ:
        capas[sid] = item(arq)

out = {
    "base": "assets/fotos/",
    "categorias": [{"id": gid, "nome": nome} for gid, nome, _ in GRUPOS],
    "hero": [item(a) for a in HERO],
    "final": [item(a) for a in FINAL],
    "capas": capas,
    "retrato": item(M["retrato_fotografa"]),
    "galeria": galeria,
}
cab = "/* GERADO por ferramentas/gerar_fotos.py a partir de assets/fotos/manifest.json. NAO edite a mao. */\n"
with open(os.path.join(RAIZ, "fotos.js"), "w", encoding="utf-8") as fh:
    fh.write(cab + "window.FOTOS = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")

# ---- imagem de compartilhamento (og.jpg 1200x630): foto + degradê + monograma
base = Image.open(os.path.join(FOTOS_DIR, "casal-05.webp")).convert("RGB")
alvo_w, alvo_h = 1200, 630
esc = max(alvo_w / base.width, alvo_h / base.height)
base = base.resize((int(base.width * esc) + 1, int(base.height * esc) + 1), Image.LANCZOS)
x = (base.width - alvo_w) // 2; y = int((base.height - alvo_h) * 0.45)
og = base.crop((x, y, x + alvo_w, y + alvo_h))
grad = Image.new("RGBA", og.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(grad)
for yy in range(og.height):
    a = int(max(0, (yy - og.height * 0.35) / (og.height * 0.65)) ** 1.4 * 215)
    gd.line([(0, yy), (og.width, yy)], fill=(20, 17, 13, a))
og = Image.alpha_composite(og.convert("RGBA"), grad)
mono = Image.open(os.path.join(RAIZ, "assets", "logo", "monograma-sp-claro.png")).convert("RGBA")
mono.thumbnail((150, 130))
og.alpha_composite(mono, (56, og.height - mono.height - 50))
og.convert("RGB").save(os.path.join(RAIZ, "assets", "og.jpg"), quality=86, optimize=True)

cont = {}
for g in galeria: cont[g["cat"]] = cont.get(g["cat"], 0) + 1
print(f"fotos.js: hero={len(out['hero'])} final={len(out['final'])} capas={len(capas)} galeria={len(galeria)}")
print("por filtro:", cont)
print("servicos sem capa:", [s for s, a in M['capas'].items() if not a])
print("og.jpg:", os.path.getsize(os.path.join(RAIZ, 'assets', 'og.jpg')) // 1024, "KB")
