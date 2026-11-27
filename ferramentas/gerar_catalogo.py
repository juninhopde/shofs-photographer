"""Gera catalogo.js (window.CATALOGO) a partir dos PDFs de proposta 2026 da Shofs.

Fontes (em ferramentas/fonte/):
  - pacotes_pdf.json  : pacotes extraidos DIRETO dos PDFs (nome, preco, itens, parcelas), por coluna.
  - servicos_catalogo_antigo.json : adicionais oficiais (hora extra, foto digital extra, impressos do Natal).

Regra de ouro: PRECOS nunca sao digitados aqui. Vem do JSON extraido dos PDFs.
Textos dos itens passam por uma tabela de limpeza; linha desconhecida = erro (nada passa sem revisao).

Uso:  python -I ferramentas/gerar_catalogo.py
"""
import json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.stdout.reconfigure(encoding="utf-8")

PACOTES = json.load(open(os.path.join(AQUI, "fonte", "pacotes_pdf.json"), encoding="utf-8"))
ANTIGO = json.load(open(os.path.join(AQUI, "fonte", "servicos_catalogo_antigo.json"), encoding="utf-8"))
ANTIGO_POR_ID = {s["id"]: s for s in ANTIGO["servicos"]}

# ---------------------------------------------------------------- limpeza dos itens
# sequencias de linhas brutas (quebras de linha do PDF) -> itens limpos
MERGES = [
    (("COBERTURA DE ATÉ 4 HORAS DE", "FESTA."), ["Cobertura de até 4 horas de festa"]),
    (("DURAÇÃO DE ATÉ 4 HORAS DE", "COBERTURA"), ["Duração de até 4 horas de cobertura"]),
    (("DURAÇÃO DE ATÉ 3 HORAS DE", "COBERTURA"), ["Duração de até 3 horas de cobertura"]),
    (("CAIXA COM PEN DRIVE E 20 FOTOS", "10X15"), ["Caixa com pen drive e 20 fotos 10x15"]),
    (("CAIXA COM PEN DRIVE E 15 FOTOS", "10X15"), ["Caixa com pen drive e 15 fotos 10x15"]),
    (("TEASER DE MELHORES MOMENTOS EM", "HD ( ENVIO EM ALTA QUALIDADE)"), ["Teaser de melhores momentos em HD (envio em alta qualidade)"]),
    (("TRATAMENTO DE TODAS AS FOTOS ENVIO", "DAS FOTOS VIA LINK EM ALTA QUALIDADE"), ["Tratamento de todas as fotos", "Envio das fotos via link em alta qualidade"]),
    (("ENSAIO PRÉ-WEDDING - 25 FOTOS", "INCLUSA"), ["Ensaio pré-wedding com 25 fotos"]),
    (("ENSAIO FOTOGRÁFICO - 25 FOTOS", "INCLUSA"), ["Ensaio fotográfico com 25 fotos"]),
    (("ENSAIO FOTOGRÁFICO - 15 FOTOS", "INCLUSA"), ["Ensaio fotográfico com 15 fotos"]),
    (("COBERTURA RECEPÇÃO AOS", "CONVIDADOS"), ["Cobertura da recepção aos convidados"]),
    (("ENSAIO PRÉ-WEDDING CASAL 15", "FOTOS"), ["Ensaio pré-wedding de casal com 15 fotos"]),
    (("TRATAMENTO DE PELE E IMAGEM NO", "ENSAIO"), ["Tratamento de pele e imagem no ensaio"]),
    (("ENSAIO CASAL PÓS CIVIL DURAÇÃO DE 30", "MIN."), ["Ensaio de casal pós-civil (duração de 30 min)"]),
    (("ENSAIO CASAL PÓS CIVIL DURAÇÃO", "DE 30 MIN."), ["Ensaio de casal pós-civil (duração de 30 min)"]),
    (("ENSAIO CASAL PÓS CIVIL", "DURAÇÃO DE 30 MIN."), ["Ensaio de casal pós-civil (duração de 30 min)"]),
    (("FOTOS RECEPÇÃO AOS CONVIDADOS PÓS", "CIVIL DURAÇÃO DE ATÉ 2:00"), ["Fotos da recepção aos convidados pós-civil (até 2h)"]),
    (("ENVIO DAS FOTOS VIA LINK", "EM ALTA QUALIDADE."), ["Envio das fotos via link em alta qualidade"]),
    (("2 CENARIO DIFERENTES", "PARA SEU BEBE"), ["2 cenários diferentes para o seu bebê"]),
    (("ENSAIO PÓS-WEDDING", "INCLUINDO O ENSAIO COM PADRINHOS."), ["Ensaio pós-wedding, incluindo o ensaio com padrinhos"]),
]
SINGLES = {
    "1 FOTÓGRAFO": "1 fotógrafo", "1FOTÓGRAFO": "1 fotógrafo", "2FOTÓGRAFO": "2 fotógrafos", "AUXILIAR": "Auxiliar",
    "TRATAMENTO DE IMAGEM": "Tratamento de imagem", "TRATAMENTO DE PELE": "Tratamento de pele",
    "ENVIO DAS FOTOS VIA LINK EM ALTA QUALIDADE.": "Envio das fotos via link em alta qualidade",
    "ENVIO DAS FOTOS VIA LINK EM ALTA QUALIDADE": "Envio das fotos via link em alta qualidade",
    "15 FOTOS REVELADA 10X15": "15 fotos reveladas 10x15",
    "CAIXA COM PENDRIVE": "Caixa com pen drive", "CAIXA COM PEN DRIVE": "Caixa com pen drive",
    "QUADRO 62X85": "Quadro 62x85", "1 QUADRO 62X85": "Quadro 62x85", "QUADRO 30X42": "Quadro 30x42",
    "TRATAMENTO DE TODAS AS FOTOS": "Tratamento de todas as fotos",
    "ENSAIO EM STUDIO": "Ensaio em studio", "ENSAIO EM STUDIO OU EXTERNO": "Ensaio em studio ou externo",
    "COBERTURA FESTA COMPLETA": "Cobertura de festa completa",
    "FESTA SEM LIMITE DE FOTOS,": "Festa sem limite de fotos",
    "COBERTURA SEM LIMITE DE FOTOS,": "Cobertura sem limite de fotos",
    "CERIMONIAL SEM LIMITE DE FOTOS,": "Cerimonial sem limite de fotos",
    "SEM LIMITE DE FOTOS CERIMONIAL.": "Cerimonial sem limite de fotos",
    "20 FOTOS TRATADAS": "20 fotos tratadas", "15 FOTOS TRATADAS": "15 fotos tratadas",
    "30 FOTOS TRATADAS": "30 fotos tratadas", "25 FOTOS TRATADAS": "25 fotos tratadas",
    "ACESSORIO E CENARIOS INCLUSO": "Acessórios e cenários inclusos",
    "TEASER EM VÍDEO MELHORES MOMENTOS": "Teaser em vídeo dos melhores momentos",
    "COBERTURA CIVIL": "Cobertura do civil",
    "BALÃO COM NÚMERO": "Balão com número", "BALÕES": "Balões", "VELA FAISCA": "Vela faísca", "CHAMPANHE": "Champanhe",
    "TAÇA": "Taça", "CONFETE TUBO": "Confete tubo",
    "CENÁRIO NATALINO": "Cenário natalino", "FOTOS NO BOLO": "Fotos no bolo", "FOTOS NA BANHEIRA": "Fotos na banheira",
    "ROUPINHA": "Roupinha", "ROUPINHAS": "Roupinhas", "WRAPS": "Wraps",
    "COBERTURA CERIMONIA COMPLETA": "Cobertura da cerimônia completa",
    "COBERTURA RECEPÇÃO AOS CONVIDADOS": "Cobertura da recepção aos convidados",
    "ENSAIO PÓS-WEDDING": "Ensaio pós-wedding", "MAKING OFF DEBUTANTE": "Making of da debutante",
    "MAKING OFF NOIVA": "Making of da noiva", "MAKING OFF NOIVO": "Making of do noivo",
    "3 CENARIO DIFERENTES PARA SEU BEBE": "3 cenários diferentes para o seu bebê",
    "2 CENARIO DIFERENTES PARA SEU BEBE": "2 cenários diferentes para o seu bebê",
    "ENSAIO FOTOGRÁFICO - 20 FOTOS INCLUSA": "Ensaio fotográfico com 20 fotos",
    "ENSAIO FOTOGRÁFICO - 30 FOTOS INCLUSA": "Ensaio fotográfico com 30 fotos",
    "ENSAIO PRÉ-WEDDING - 30 FOTOS INCLUSA": "Ensaio pré-wedding com 30 fotos",
    "ENSAIO PRÉ-WEDDING CASAL 20 FOTOS": "Ensaio pré-wedding de casal com 20 fotos",
    "TEASER DA FESTA": "Teaser da festa", "TEASER DO ENSAIO": "Teaser do ensaio",
    "CAIXA COM PEN DRIVE E 20 FOTOS 10X15": "Caixa com pen drive e 20 fotos 10x15",
}
# grupos de itens consecutivos que viram uma linha so
GRUPOS = [
    {"Balões", "Balão com número", "Vela faísca", "Champanhe", "Taça", "Confete tubo"},
    {"Roupinhas", "Roupinha", "Wraps", "Acessórios e cenários inclusos"},
]


FALTANDO = set()


def limpar(brutos, contexto):
    saida, i = [], 0
    while i < len(brutos):
        for padrao, itens in MERGES:
            n = len(padrao)
            if tuple(brutos[i : i + n]) == padrao:
                saida.extend(itens)
                i += n
                break
        else:
            b = brutos[i]
            if b not in SINGLES:
                FALTANDO.add((b, contexto))
                saida.append(b)
            else:
                saida.append(SINGLES[b])
            i += 1
    return agrupar(saida)


def agrupar(itens):
    saida, i = [], 0
    while i < len(itens):
        grupo = next((g for g in GRUPOS if itens[i] in g), None)
        if not grupo:
            saida.append(itens[i]); i += 1; continue
        j = i
        while j < len(itens) and itens[j] in grupo:
            j += 1
        seq = itens[i:j]
        if len(seq) == 1:
            saida.append(seq[0])
        else:
            partes = [seq[0]] + [s[0].lower() + s[1:] for s in seq[1:]]
            texto = ", ".join(partes[:-1]) + " e " + partes[-1]
            saida.append(texto)
        i = j
    return saida


def centavos(txt):
    m = re.search(r"R\$\s*([\d.,]+)", txt)
    return int(re.sub(r"[.,]", "", m.group(1)))  # tolera o "R$1,070,00" digitado errado nos PDFs


def titulo(t):
    return " ".join(p.capitalize() for p in t.split())


# ---------------------------------------------------------------- servicos
# (id, nome, categoria, tipo, arquivo-pdf, descricao curta, tem_foto_extra / hora_extra via catalogo antigo)
SERVICOS = [
    ("ensaio-casal", "Ensaio de Casal", "ensaios", "ensaio", "PROPOSTA ENSAIO FOTOGRÁFICO DE CASAL - 2026.pdf",
     "Cumplicidade, afeto e luz natural para guardar o jeito único de vocês."),
    ("ensaio-familia", "Ensaio de Família", "ensaios", "ensaio", "PROPOSTA ENSAIO FOTOGRÁFICO FAMILÍA - 2026.pdf",
     "Todos juntos, com naturalidade: risos, abraços e memórias que ficam."),
    ("ensaio-infantil", "Ensaio Infantil", "ensaios", "ensaio", "_PROPOSTA ENSAIO INFANTIL - 2026.pdf",
     "Enquanto a infância passa, as fotografias continuam contando essa história."),
    ("newborn", "Newborn", "ensaios", "ensaio", "PROPOSTA NEWBORN - 2026.pdf",
     "Os primeiros dias passam rápido, mas as memórias ficam para sempre."),
    ("smash-the-cake", "Smash the Cake", "ensaios", "ensaio", "_PROPOSTA SMASH THE CAKE - 2026.pdf",
     "O bolo acaba, a bagunça passa, e cada sorriso fica preservado."),
    ("ensaio-aniversario", "Ensaio de Aniversário", "ensaios", "ensaio", "_PROPOSTA ENSAIO FOTOGRÁFICO ANIVERSÁRIO - 2026.pdf",
     "Balões, champanhe e confete: o seu aniversário merece ser fotografado."),
    ("ensaio-corporativo-feminino", "Corporativo Feminino", "ensaios", "ensaio", "PROPOSTA ENSAIO CORPORATIVO FEMININO - 2026.pdf",
     "Imagem profissional com tratamento de pele e de imagem para a sua marca."),
    ("ensaio-corporativo-masculino", "Corporativo Masculino", "ensaios", "ensaio", "_PROPOSTA ENSAIO CORPORATIVO MASCULINO - 2026.pdf",
     "Retrato profissional com presença, para o trabalho e para as redes."),
    ("ensaio-sensual", "Ensaio Sensual", "ensaios", "ensaio", "PROPOSTA ENSAIO SENSUAL 2026.pdf",
     "Um ensaio feito com cuidado e respeito, para se ver com outros olhos."),
    ("natal", "Especial de Natal", "ensaios", "ensaio", "PROPOSTA ESPECIAL DE  NATAL - 2026.pdf",
     "Cenário natalino para guardar o Natal em família, em fotos."),
    ("aniversario-infantil", "Aniversário Infantil", "festas", "evento", "PROPOSTA ANIVERSÁRIO INFANTIL - 2026.pdf",
     "Cobertura da festa, do primeiro ao último sorriso."),
    ("cha-revelacao", "Chá Revelação", "festas", "evento", "_PROPOSTA CHÁ REVELAÇÃO - 2026.pdf",
     "O momento da descoberta registrado com todo o carinho."),
    ("cha-bebe-fraldas", "Chá de Bebê | Fraldas", "festas", "evento", "Cópia de PROPOSTA CHÁ BEBÊ  FRALDAS - 2026.pdf",
     "A espera mais doce da vida, contada em fotografias."),
    ("eventos", "Cobertura de Eventos", "festas", "evento", "Cópia de PROPOSTA EVENTOS - 2025.pdf",
     "Cobertura fotográfica para a sua festa ou celebração."),
    ("casamento-civil", "Casamento Civil", "casamentos", "casamento", "PROPOSTA CASAMENTO CIVIL - 2026.pdf",
     "O sim no civil, com ensaio do casal e a recepção, conforme o pacote."),
    ("casamento", "Casamento (Wedding Day)", "casamentos", "casamento", "PROPOSTA WEDDIND DAY - 2026.pdf.pdf",
     "Seu dia tão especial, da preparação à recepção dos convidados."),
    ("debutante", "Debutante", "casamentos", "evento", "PROPOSTA DEBUTANTE - 2026.pdf.pdf",
     "Ensaio, making of e a festa dos 15 anos contados com emoção."),
]

CATEGORIAS = [
    {"id": "ensaios", "nome": "Ensaios", "desc": "Sessões em studio ou externas"},
    {"id": "festas", "nome": "Festas e eventos", "desc": "Cobertura de aniversários, chás e eventos"},
    {"id": "casamentos", "nome": "Casamentos e 15 anos", "desc": "Civil, wedding day e debutante"},
]

HORA_EXTRA = {"id": "hora-extra", "nome": "Hora extra", "unidade": "hora", "max": 6,
              "descricao": "Uma hora a mais de cobertura, sujeita à disponibilidade da equipe."}
FOTO_EXTRA = {"id": "foto-extra", "nome": "Foto digital extra", "unidade": "foto", "max": 60,
              "descricao": "Foto tratada além das incluídas no pacote. Para muitas fotos extras, a Shofs combina uma condição especial."}


def slug(t):
    t = t.lower()
    for a, b in (("ç", "c"), ("ã", "a"), ("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u"), ("ê", "e"), ("â", "a"), ("ô", "o")):
        t = t.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def adicionais_de(sid):
    ant = ANTIGO_POR_ID.get(sid if sid != "eventos" else "cha-bebe-fraldas")
    saida = []
    for a in ant["adicionais"]:
        preco = a["preco_centavos"]
        if a["nome"] == "Hora extra":
            saida.append({**HORA_EXTRA, "precoCentavos": preco})
        elif a["nome"] == "Foto digital extra":
            saida.append({**FOTO_EXTRA, "precoCentavos": preco})
        else:  # impressos do Natal
            saida.append({"id": slug(a["nome"]), "nome": a["nome"], "unidade": "un", "max": 30,
                          "descricao": "Impresso com a sua foto.", "precoCentavos": preco})
    return saida


def local_opcoes(itens, tipo):
    txt = " | ".join(itens).lower()
    if "ensaio em studio ou externo" in txt:
        return "studio-externo"
    if "ensaio em studio" in txt:
        return "studio"
    return "a-combinar" if tipo == "ensaio" else "evento"


def montar():
    servicos = []
    anomalias = []
    for sid, nome, cat, tipo, arquivo, desc in SERVICOS:
        if arquivo not in PACOTES:
            raise SystemExit(f"PDF nao encontrado na extracao: {arquivo}")
        brutos = [k for p in PACOTES[arquivo] for k in p["pacotes"] if k["preco"]]
        pacotes = []
        for n, k in enumerate(brutos, 1):
            itens = limpar(k["itens"], f"{sid} / {k['titulo']}")
            pacotes.append({
                "id": f"{sid}:{n}", "ordem": n, "nome": titulo(k["titulo"]),
                "precoCentavos": centavos(k["preco"]), "itens": itens,
                "local": local_opcoes(itens, tipo),
                "parcelasPdf": k["parcelas"],  # NAO exibido por padrao (ver flags.mostrarParcelas)
            })
        # sanidade: preco decrescente com a ordem e parcelas coerentes (so avisa)
        for a, b in zip(pacotes, pacotes[1:]):
            if b["precoCentavos"] >= a["precoCentavos"]:
                anomalias.append(f"{sid}: preco nao decresce entre {a['nome']} e {b['nome']}")
            if a["parcelasPdf"] and b["parcelasPdf"] and b["parcelasPdf"] > a["parcelasPdf"]:
                anomalias.append(f"{sid}: parcelas do PDF crescem de {a['nome']} ({a['parcelasPdf']}x) para {b['nome']} ({b['parcelasPdf']}x)")
        servicos.append({
            "id": sid, "nome": nome, "categoria": cat, "tipo": tipo, "descricao": desc,
            "sazonal": sid == "natal", "pdfArquivo": arquivo, "pacotes": pacotes, "adicionais": adicionais_de(sid),
        })
    return servicos, anomalias


def conferir(servicos):
    """Reconfere preco por preco contra o JSON extraido dos PDFs (assert)."""
    for s in servicos:
        brutos = [k for p in PACOTES[s["pdfArquivo"]] for k in p["pacotes"] if k["preco"]]
        assert len(brutos) == len(s["pacotes"]), s["id"]
        for k, p in zip(brutos, s["pacotes"]):
            assert centavos(k["preco"]) == p["precoCentavos"], (s["id"], p["nome"])
    # e contra o catalogo antigo do projeto do atendente (mesma fonte, outra extracao)
    divergencias = []
    for s in servicos:
        ant = ANTIGO_POR_ID.get(s["id"] if s["id"] != "eventos" else "cha-bebe-fraldas")
        a = [(p["preco_centavos"], p["parcelas_max"]) for p in ant["pacotes"]]
        n = [(p["precoCentavos"], p["parcelasPdf"]) for p in s["pacotes"]]
        if a != n:
            divergencias.append(s["id"])
    return divergencias


if __name__ == "__main__":
    servicos, anomalias = montar()
    if FALTANDO:
        for b, ctx in sorted(FALTANDO):
            print(f"LINHA SEM TRADUCAO: {b!r}   (em {ctx})")
        raise SystemExit(1)
    div = conferir(servicos)
    out = {"anoTabela": 2026, "categorias": CATEGORIAS, "servicos": servicos}
    corpo = json.dumps(out, ensure_ascii=False, indent=1)
    cab = ("/* GERADO por ferramentas/gerar_catalogo.py a partir dos PDFs de proposta 2026. NAO edite a mao:\n"
           "   precos vem direto da extracao dos PDFs. Para mudar texto de item, edite as tabelas do gerador. */\n")
    with open(os.path.join(RAIZ, "catalogo.js"), "w", encoding="utf-8") as f:
        f.write(cab + "window.CATALOGO = " + corpo + ";\n")
    print(f"catalogo.js: {len(servicos)} servicos, {sum(len(s['pacotes']) for s in servicos)} pacotes")
    print("Divergencias vs catalogo antigo (preco+parcelas):", div or "nenhuma")
    print("Anomalias nos PDFs:")
    for a in anomalias:
        print("  -", a)
    print()
    for s in servicos:
        print(f"[{s['categoria']}] {s['nome']}  adicionais={[a['nome'] for a in s['adicionais']][:3]}...")
        for p in s["pacotes"]:
            print(f"   {p['nome']:22s} R$ {p['precoCentavos']/100:8,.2f}  {p['parcelasPdf']}x  local={p['local']}  ({len(p['itens'])} itens)")
