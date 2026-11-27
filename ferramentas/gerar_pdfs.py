"""Gera pdfs.js (window.PDFS) a partir do mapa dos PDFs publicados no Cloudflare (mapa.json do Worker).
Uso:  python -I ferramentas/gerar_pdfs.py [caminho/para/mapa.json]
O site monta o link final como DADOS.pdfBase + url. Servicos sem PDF publicado simplesmente nao mostram o link."""
import json, os, shutil, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.stdout.reconfigure(encoding="utf-8")

origem = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(RAIZ), "PROJETO SHOFS", "publico", "propostas", "mapa.json")
copia = os.path.join(AQUI, "fonte", "pdf_mapa.json")
if os.path.exists(origem):
    shutil.copyfile(origem, copia)
mapa = json.load(open(copia, encoding="utf-8"))

saida = {k: {"url": v["url"], "bytes": v["bytes"]} for k, v in sorted(mapa.items())}
for k, v in saida.items():
    assert v["url"].startswith("/propostas/") and v["url"].endswith(".pdf"), k
cab = "/* GERADO por ferramentas/gerar_pdfs.py (mapa dos PDFs publicados no Worker). NAO edite a mao. */\n"
with open(os.path.join(RAIZ, "pdfs.js"), "w", encoding="utf-8") as f:
    f.write(cab + "window.PDFS = " + json.dumps(saida, ensure_ascii=False, indent=1) + ";\n")
print(f"pdfs.js: {len(saida)} PDFs, {sum(v['bytes'] for v in saida.values())/1048576:.1f} MB no total")
for k, v in saida.items():
    print(f"  {k:30s} {v['bytes']/1048576:5.1f} MB  {v['url']}")
