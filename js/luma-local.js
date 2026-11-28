/* Luma local — o "cerebro" que responde no proprio site quando a IA (Gemini) nao responde.
   Usa o catalogo (precos e itens dos PDFs), o FAQ de dados.js e uma memoria curta da conversa
   (servico de interesse, pacote e nome do cliente). Nunca inventa preco: tudo vem do catalogo. */
(function () {
  "use strict";
  var D = window.DADOS || {}, CAT = window.CATALOGO || { servicos: [] };
  var KEY = "shofs_luma_memo_v1";
  var memo = { servico: null, pacote: null, nome: "", ultimaIntencao: "" };
  try { var m = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (m) memo = Object.assign(memo, m); } catch (e) { }
  function guarda() { try { sessionStorage.setItem(KEY, JSON.stringify(memo)); } catch (e) { } }

  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
  function brl(c) { return (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function um(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function servico(id) { for (var i = 0; i < CAT.servicos.length; i++) if (CAT.servicos[i].id === id) return CAT.servicos[i]; return null; }
  function menor(s) { return Math.min.apply(null, s.pacotes.map(function (p) { return p.precoCentavos; })); }
  function tem(t, re) { return re.test(t); }
  function chamado() { return memo.nome ? ", " + memo.nome : ""; }
  function wa() { return "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent((D.mensagem && D.mensagem.geral) || "Olá!"); }
  var A_WA = function () { return { tipo: "whatsapp", rotulo: "Falar com a Shofs", url: wa() }; };
  var A_ORC = function (sid) { return { tipo: "orcamento", rotulo: sid ? "Montar orçamento de " + servico(sid).nome : "Montar meu orçamento", servico: sid || null }; };

  var APELIDOS = [
    ["ensaio-casal", ["casal", "namorad", "noivos", "pre wedding", "prewedding"]], ["ensaio-familia", ["familia"]],
    ["newborn", ["newborn", "recem nascido", "recem-nascido", "bebe recem"]], ["smash-the-cake", ["smash"]],
    ["ensaio-infantil", ["ensaio infantil", "crianca", "filho", "filha"]], ["ensaio-aniversario", ["ensaio de aniversario", "aniversario adulto", "meu aniversario"]],
    ["ensaio-corporativo-feminino", ["corporativo feminino", "profissional feminino"]], ["ensaio-corporativo-masculino", ["corporativo masculino", "profissional masculino"]],
    ["ensaio-corporativo-feminino", ["corporativo", "linkedin", "profissional", "empresa"]],
    ["ensaio-sensual", ["sensual", "boudoir"]], ["natal", ["natal", "natalino"]], ["cha-revelacao", ["revelacao"]],
    ["cha-bebe-fraldas", ["cha de bebe", "cha de fralda", "fraldas", "cha bebe"]], ["casamento-civil", ["civil", "cartorio"]],
    ["debutante", ["debutante", "15 anos", "quinze anos"]], ["aniversario-infantil", ["aniversario infantil", "festa infantil", "festinha"]],
    ["casamento", ["casamento", "wedding", "casar", "noiva"]], ["eventos", ["evento", "festa", "confraternizacao", "batizado"]]];
  function achaServico(t) {
    for (var i = 0; i < APELIDOS.length; i++) for (var j = 0; j < APELIDOS[i][1].length; j++) if (t.indexOf(norm(APELIDOS[i][1][j])) >= 0 && servico(APELIDOS[i][0])) return APELIDOS[i][0];
    return null;
  }
  function achaPacote(t, s) {
    if (!s) return null;
    var nomes = ["premium", "completo", "completa", "light", "exclusive", "exclusivo", "mini", "essencial"];
    for (var i = 0; i < nomes.length; i++) if (t.indexOf(nomes[i]) >= 0) {
      var alvo = nomes[i].replace("exclusivo", "exclusive").replace(/complet[oa]/, "complet");
      for (var k = 0; k < s.pacotes.length; k++) if (norm(s.pacotes[k].nome).indexOf(alvo) >= 0) return s.pacotes[k];
    }
    return null;
  }
  function fotosDo(p) {
    if (p.itens.some(function (x) { return /sem limite/i.test(x); })) return "sem limite de";
    for (var i = 0; i < p.itens.length; i++) { if (/10x15|revelad/i.test(p.itens[i])) continue; var m = /(\d+) fotos/.exec(p.itens[i]); if (m) return m[1]; }
    return null;
  }
  function lerFaq(texto) {
    var t = " " + norm(texto) + " ", toks = t.trim().split(" ").filter(function (w) { return w.length >= 4; });
    var melhor = null, nota = 0;
    (D.faq || []).forEach(function (f) {
      var sc = 0, q = " " + norm(f.q) + " ";
      (f.k || []).forEach(function (k) { var n = norm(k); if (t.indexOf(" " + n + " ") >= 0) sc += 3; else if (n.length >= 5 && t.indexOf(n) >= 0) sc += 2; });
      toks.forEach(function (w) { if (q.indexOf(" " + w) >= 0) sc += 1; });
      if (sc > nota) { nota = sc; melhor = f; }
    });
    if (!melhor || nota < 3) return null;
    var txt = melhor.a.replace("{prazo}", D.prazoEntrega || "").replace("{ano}", D.anoTabela || "");
    var fe = null, he = null;
    CAT.servicos.forEach(function (s) { (s.adicionais || []).forEach(function (a) { if (a.id === "foto-extra") fe = a.precoCentavos; if (a.id === "hora-extra") he = a.precoCentavos; }); });
    return txt.replace("{foto_extra}", fe != null ? brl(fe) : "um valor que a Shofs te passa").replace("{hora_extra}", he != null ? brl(he) : "um valor que a Shofs te passa");
  }


  /* glossario dos itens que aparecem nos pacotes (PDFs) + em quais pacotes cada item vem */
  var GLOSSARIO = [
    { re: /teaser|video|filmagem|filme/, item: /teaser/i, nome: "Teaser", txt: "O teaser é um vídeo curtinho com os melhores momentos, ótimo para postar e guardar." },
    { re: /quadro|62x85|30x42/, item: /quadro/i, nome: "Quadro", txt: "É um quadro impresso com a foto que você mais amar, para decorar a casa (62x85 na maioria dos pacotes)." },
    { re: /pen ?drive|caixa/, item: /pen drive/i, nome: "Caixa com pen drive", txt: "Suas fotos vêm num pen drive dentro de uma caixinha personalizada, lindo para guardar ou presentear." },
    { re: /revelad|impressas|10x15/, item: /revelad|10x15/i, nome: "Fotos reveladas", txt: "São fotos impressas em papel fotográfico (10x15), além das digitais." },
    { re: /making ?of|making off|preparacao|se arrumando/, item: /making of/i, nome: "Making of", txt: "É a cobertura da preparação: os momentos se arrumando antes da cerimônia ou da festa." },
    { re: /pre ?wedding/, item: /pré-wedding/i, nome: "Ensaio pré-wedding", txt: "É um ensaio do casal antes do grande dia, ótimo para conhecer a Shofs e usar as fotos em convites e telão." },
    { re: /pos ?wedding|pos ?civil|padrinhos/, item: /pós-wedding|pós-civil/i, nome: "Ensaio pós-cerimônia", txt: "É um ensaio rapidinho logo depois da cerimônia, com os noivos (e, conforme o pacote, padrinhos)." },
    { re: /auxiliar|segundo fotografo|2 fotografos|dois fotografos/, item: /auxiliar|2 fotógrafos/i, nome: "Equipe extra", txt: "Nos pacotes maiores a Shofs leva fotógrafo auxiliar ou segundo fotógrafo, para não perder nenhum ângulo." },
    { re: /tratamento de pele|pele|retoque/, item: /pele/i, nome: "Tratamento de pele", txt: "É a edição cuidadosa da pele, natural e sem exageros, além do tratamento de cor e luz." },
    { re: /sem limite|limite de fotos|quantas fotos na festa|ilimitad/, item: /sem limite/i, nome: "Sem limite de fotos", txt: "Na cobertura de festa você recebe todas as fotos boas do evento, sem um número máximo." },
    { re: /wrap|roupinha|acessorio|cenario/, item: /wraps|roupinha|cenário/i, nome: "Roupinhas e cenários", txt: "No newborn e no smash a Shofs já tem roupinhas, wraps, acessórios e cenários; você não precisa levar nada disso." },
    { re: /horas de cobertura|quantas horas|duracao da festa|4 horas|3 horas/, item: /horas/i, nome: "Duração da cobertura", txt: "Cada pacote de festa tem um tempo de cobertura (3 ou 4 horas). Se passar, dá para contratar hora extra." },
    { re: /externo|ao ar livre|parque|fazenda/, item: /externo/i, nome: "Ensaio externo", txt: "Os pacotes maiores de ensaio podem ser em studio ou externo; os mais simples são em studio." }
  ];
  function glossario(t, s) {
    for (var i = 0; i < GLOSSARIO.length; i++) {
      var g = GLOSSARIO[i]; if (!g.re.test(t)) continue;
      var txt = g.txt;
      if (s) {
        var comItem = s.pacotes.filter(function (p) { return p.itens.some(function (x) { return g.item.test(x); }); }).map(function (p) { return p.nome; });
        if (comItem.length) txt += "\n\nEm " + s.nome + ", vem em: " + comItem.join(", ") + ".";
        else {
          var outros = CAT.servicos.filter(function (x) { return x.pacotes.some(function (p) { return p.itens.some(function (y) { return g.item.test(y); }); }); }).map(function (x) { return x.nome; }).slice(0, 5);
          txt += "\n\nEm " + s.nome + " esse item não vem nos pacotes" + (outros.length ? "; ele aparece em: " + outros.join(", ") + "." : ".") + " Se quiser incluir, a Shofs avalia com você.";
        }
      } else txt += "\n\nMe conta qual fotografia você quer que eu te digo em quais pacotes vem 😊";
      return txt;
    }
    return null;
  }
  function comparar(t, s) {
    if (!s) return null;
    var ord = s.pacotes.slice().sort(function (a, b) { return a.precoCentavos - b.precoCentavos; });
    if (/mais barato|mais em conta|menor preco|mais simples|basico|economico/.test(t)) { var p = ord[0]; return "O mais em conta de " + s.nome + " é o " + p.nome + ", por " + brl(p.precoCentavos) + ":\n• " + p.itens.join("\n• "); }
    if (/mais completo|melhor pacote|mais caro|top|premium de verdade|com tudo/.test(t)) { var q = ord[ord.length - 1]; return "O mais completo de " + s.nome + " é o " + q.nome + ", por " + brl(q.precoCentavos) + ":\n• " + q.itens.join("\n• "); }
    if (/mais fotos|maior quantidade/.test(t)) { var mx = s.pacotes.slice().sort(function (a, b) { return (+fotosDo(b) || 0) - (+fotosDo(a) || 0); })[0]; return "Em " + s.nome + ", o " + mx.nome + " é o que tem mais fotos" + (fotosDo(mx) ? " (" + fotosDo(mx) + ")" : "") + ", por " + brl(mx.precoCentavos) + "."; }
    return null;
  }
  var BIO = "A Shofs Piskorski tem mais de 10 anos de experiência na fotografia e é especialista em eternizar momentos únicos, de casamentos e aniversários a ensaios e eventos corporativos. O trabalho dela é sensível e natural: cada clique para transmitir sentimentos de verdade 💛 O studio fica no Jardim Europa, em Bragança Paulista, e o Instagram é @" + (D.instagram || "shofs_photographer") + ".";

  /* ---------------------------------------------------------------- resposta */
  function responder(texto) {
    var t = norm(texto), ctx = (window.Orcamento && window.Orcamento.contexto && window.Orcamento.contexto()) || {};
    // memoria: nome, servico citado ou escolhido no orcamento
    var mn = /(?:meu nome e|me chamo|sou a|sou o)\s+([a-z]{2,20})/.exec(t);
    if (mn && ["luma", "cliente"].indexOf(mn[1]) < 0) memo.nome = mn[1].charAt(0).toUpperCase() + mn[1].slice(1);
    var sid = achaServico(t); if (sid) { memo.servico = sid; memo.pacote = null; }
    if (!memo.servico && ctx.servico) memo.servico = ctx.servico;
    var s = memo.servico ? servico(memo.servico) : null;
    var p = achaPacote(t, s); if (p) memo.pacote = p.id;
    if (!p && s && memo.pacote) p = s.pacotes.filter(function (x) { return x.id === memo.pacote; })[0] || null;
    guarda();
    var r = intencao(t, texto, s, p, sid, mn);
    memo.ultimaIntencao = r._i || ""; guarda();
    delete r._i; r.origem = "faq"; return r;
  }

  function intencao(t, bruto, s, p, sidAgora, mn) {
    // saudacao e cortesia
    if (/^(oi+|ola|ola+|bom dia|boa tarde|boa noite|hey|e ai|eai|opa)\b/.test(t) && t.split(" ").length <= 4)
      return { _i: "oi", resposta: um(["Oii", "Olá", "Oi, tudo bem?"]) + chamado() + "! 😊 Sou a Luma, assistente virtual da Shofs. O que você quer fotografar? Ensaio, festa, casamento…", acoes: [A_ORC()] };
    if (mn && t.split(" ").length <= 6) return { _i: "nome", resposta: "Prazer, " + memo.nome + "! 💛 Me conta: o que você quer fotografar?", acoes: [A_ORC()] };
    if (/(obrigad|valeu|agradeco|muito bom|perfeito|otimo|show)/.test(t) && t.split(" ").length <= 6)
      return { _i: "obrigado", resposta: um(["Imagina", "Eu que agradeço", "Por nada"]) + chamado() + "! 💛 Quando quiser, é só montar o orçamento ou chamar a Shofs no WhatsApp.", acoes: [A_ORC(memo.servico), A_WA()] };
    if (/(voce|vc) (e|eh) (um|uma)? ?(pessoa|humana|humano|robo|ia|real|bot|atendente)|pessoa de verdade|falando com (uma pessoa|um robo|robo|humano|alguem)|e (um|uma) (robo|bot|ia)/.test(t))
      return { _i: "quem", resposta: "Sou a Luma, a assistente virtual da Shofs Photographer 😊 Eu tiro dúvidas sobre ensaios, festas, pacotes e valores. Para confirmar data e contrato, você fala direto com a Shofs pelo WhatsApp.", acoes: [A_WA()] };

    // quer contratar / agendar
    if (/(quero (fechar|contratar|agendar|reservar|marcar)|como (fecho|contrato)|vamos fechar|quero esse)/.test(t)) {
      var txt = s ? "Que alegria" + chamado() + "! 🥰 Monte o orçamento de " + s.nome + " aqui no site (leva 1 minutinho) e ele chega pronto no WhatsApp da Shofs, que confirma a data com você." : "Que alegria" + chamado() + "! 🥰 É só montar o orçamento aqui no site e ele chega pronto no WhatsApp da Shofs, que confirma a data com você.";
      return { _i: "fechar", resposta: txt + " A data fica reservada com o contrato e o pagamento inicial.", acoes: [A_ORC(memo.servico), A_WA()] };
    }

    // "voces fazem X?" com um servico citado: confirma e apresenta
    var perguntaFazem = /(voces|vcs|voce|vc|a shofs) (fazem|faz|tem|trabalham|fotografam|atendem)/.test(t);
    if (perguntaFazem && sidAgora && s) return { _i: "fazem", resposta: um(["Fazemos sim", "Fazemos, sim", "Sim"]) + chamado() + "! 💛 " + s.descricao + " São " + s.pacotes.length + " pacotes, a partir de " + brl(menor(s)) + ". Quer ver os valores ou o que vem em cada um?", acoes: [A_ORC(s.id)] };
    var listaServicos = /(quais|que) (servicos|ensaios|tipos de|opcoes de)|o que (voces|vcs|voce) (fazem|faz|fotografam)/.test(t);
    var faqCedo = perguntaFazem && !listaServicos ? lerFaq(bruto) : null;
    if (faqCedo) return { _i: "faq", resposta: faqCedo, acoes: [A_ORC(memo.servico)] };
    // lista de servicos
    if (/(quais|que) (servicos|ensaios|tipos|opcoes)|o que (voces|vcs|voce) (fazem|faz|fotografam)|voces fazem|vcs fazem/.test(t) && !sidAgora) {
      var cats = (CAT.categorias || []).map(function (c) { return c.nome + ": " + CAT.servicos.filter(function (x) { return x.categoria === c.id; }).map(function (x) { return x.nome; }).join(", "); });
      return { _i: "servicos", resposta: "A Shofs fotografa bastante coisa 📸\n\n" + cats.join("\n") + "\n\nQual desses você tem em mente?", acoes: [A_ORC()] };
    }

    var querPreco = /(custa|preco|valor|quanto e|quanto fica|quanto sai|investimento|tabela|orcamento)/.test(t) && !/(quanto tempo|dura|demora|prazo)/.test(t);
    var querItens = /(inclui|incluso|vem com|o que vem|o que tem|quantas fotos|quantidade de fotos|diferenca|compara|qual (pacote|o melhor)|recomenda|indica)/.test(t);
    var querPdf = /(pdf|proposta|catalogo|apresentacao)/.test(t);
    var querExtra = /(foto extra|fotos extras|mais fotos|hora extra)/.test(t) || (s && s.id === "natal" && /(impress|quadro|calendario|chaveiro|polaroid|bola)/.test(t));

    if (s && querPdf) {
      var pdf = window.SHOFS && window.SHOFS.pdf && window.SHOFS.pdf(s.id);
      return { _i: "pdf", resposta: pdf ? "Claro! Aqui está a proposta completa de " + s.nome + ", com fotos e todos os pacotes 😊" : "A proposta completa de " + s.nome + " a Shofs te envia pelo WhatsApp. Aqui no site você já vê todos os pacotes e valores no orçamento.", acoes: (pdf ? [{ tipo: "pdf", rotulo: "Ver a proposta em PDF", url: pdf.url }] : []).concat([A_ORC(s.id)]) };
    }
    if (s && querExtra) {
      var ads = (s.adicionais || []).map(function (a) { return a.nome + ": " + brl(a.precoCentavos) + (a.unidade === "hora" ? " por hora" : a.unidade === "foto" ? " por foto" : ""); });
      return { _i: "extras", resposta: ads.length ? "Em " + s.nome + " você pode adicionar:\n" + ads.join("\n") + "\n\nDá pra escolher a quantidade direto no orçamento 😉" : "Para " + s.nome + " os extras são combinados com a Shofs.", acoes: [A_ORC(s.id)] };
    }
    if (/(quem e a shofs|quem e ela|sobre a shofs|sobre a fotografa|experiencia|quanto tempo de (fotografia|carreira)|ha quanto tempo|e boa|portfolio|trabalho dela|instagram)/.test(t))
      return { _i: "bio", resposta: BIO, acoes: [{ tipo: "whatsapp", rotulo: "Falar com a Shofs", url: wa() }] };
    var cmp = comparar(t, s); if (cmp) return { _i: "comparar2", resposta: cmp, acoes: [A_ORC(s.id)] };
    var gl = !querPreco ? glossario(t, s) : null; if (gl && !(p && querItens)) return { _i: "glossario", resposta: gl, acoes: [A_ORC(memo.servico)] };
    var comparando = /(diferenca|compara|quais pacotes|os pacotes|todos os pacotes|qual pacote|recomenda|indica)/.test(t);
    if (s && p && !comparando && (querItens || querPreco || /\b(premium|completo|completa|light|exclusive|exclusivo|mini|essencial)\b/.test(t))) {
      return { _i: "pacote", resposta: um(["Claro!", "Com certeza!", "Vamos lá!"]) + " O pacote " + p.nome + " de " + s.nome + " sai por " + brl(p.precoCentavos) + " e inclui:\n• " + p.itens.join("\n• ") + (D.flags && D.flags.pixAvista ? "\n\nNo PIX à vista tem " + D.flags.pixPercentual + "% de desconto no valor do pacote 😊" : ""), acoes: [A_ORC(s.id)] };
    }
    if (s && querItens) {
      var lin = s.pacotes.map(function (x) { var f = fotosDo(x); return "• " + x.nome + " (" + brl(x.precoCentavos) + ")" + (f ? ": " + f + " fotos" : ": " + x.itens[0].toLowerCase()); });
      return { _i: "comparar", resposta: "Em " + s.nome + " são " + s.pacotes.length + " opções, do mais completo ao mais enxuto:\n" + lin.join("\n") + "\n\nSe quiser, me diz qual te chamou atenção que eu conto tudo o que vem nele 😊", acoes: [A_ORC(s.id)] };
    }
    if (s && (querPreco || (sidAgora && t.split(" ").length <= 4))) {
      var lp = s.pacotes.map(function (x) { return "• " + x.nome + ": " + brl(x.precoCentavos); });
      return { _i: "preco", resposta: s.nome + " (valores " + (D.anoTabela || "") + "):\n" + lp.join("\n") + (D.flags && D.flags.pixAvista ? "\n\nNo PIX à vista tem " + D.flags.pixPercentual + "% de desconto no pacote." : "") + "\nQuer saber o que vem em algum deles?", acoes: [A_ORC(s.id)] };
    }
    if (querPreco && !s) {
      var faixa = CAT.servicos.filter(function (x) { return ["ensaio-casal", "newborn", "casamento", "debutante", "aniversario-infantil"].indexOf(x.id) >= 0; }).map(function (x) { return "• " + x.nome + ": a partir de " + brl(menor(x)); });
      return { _i: "precoGeral", resposta: "Os valores mudam conforme o tipo de fotografia e o pacote. Alguns exemplos:\n" + faixa.join("\n") + "\n\nMe conta o que você quer fotografar que eu te passo os valores certinhos 😊", acoes: [A_ORC()] };
    }

    // FAQ (politicas, prazos, pagamento, local...)
    var f = lerFaq(bruto);
    if (f) return { _i: "faq", resposta: f, acoes: memo.servico ? [A_ORC(memo.servico)] : [A_ORC()] };

    // so citou o servico
    if (s && sidAgora) return { _i: "servico", resposta: "Que lindo, " + s.nome.toLowerCase() + "! 💛 " + s.descricao + " Os pacotes começam em " + brl(menor(s)) + ". Quer ver os valores ou o que vem em cada pacote?", acoes: [A_ORC(s.id)] };

    // nunca deixa sem caminho
    return { _i: "nao-sei", resposta: "Hmm, essa eu prefiro não chutar pra não te passar nada errado" + chamado() + " 😊 Posso te ajudar com valores, o que vem em cada pacote, prazo de entrega, pagamento ou como reservar a data. E se for algo bem específico, a Shofs responde rapidinho no WhatsApp.", acoes: [A_ORC(memo.servico), A_WA()] };
  }

  window.LumaLocal = { responder: responder, memoria: function () { return memo; } };
})();
