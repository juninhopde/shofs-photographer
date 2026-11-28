/* ============================================================
   dados.js — configuracao do site da Shofs Photographer.
   Tudo que e texto/numero/flag do negocio fica aqui.
   Precos NAO ficam aqui: vem de catalogo.js (gerado dos PDFs 2026).
   ============================================================ */
window.DADOS = {
  marca: {
    nome: "Shofs Photographer",
    sub: "Fotografia criativa",
    fotografa: "Shofs Piskorski"
  },

  // WhatsApp da fotografa (formato internacional, so digitos). Recebe o orcamento pronto.
  whatsapp: "5511995818206",
  whatsappExibicao: "(11) 99581-8206",
  instagram: "shofs_photographer",
  cidade: "Bragança Paulista",
  localExibicao: "Jardim Europa, Bragança Paulista – SP",

  // Ano das tabelas de preco (as propostas em PDF valem para este ano).
  anoTabela: 2026,

  flags: {
    // Os PDFs dizem "parcelado em Nx sem juros", mas a fotografa informou que o cartao tem as taxas da maquininha
    // e que as condicoes variam. Enquanto ela nao confirmar, o site NAO publica numero de parcelas nem "sem juros".
    mostrarParcelas: false,
    // PIX a vista: 10% de desconto sobre o valor do pacote (informado pela fotografa; nao consta dos PDFs).
    pixAvista: true,
    pixPercentual: 10,
    // Depoimentos reais e autorizados ainda nao existem: secao desligada.
    mostrarDepoimentos: false,
    // Faixa do Especial de Natal (desligue quando a temporada acabar).
    natalAtivo: true  // mostra o servico 'Especial de Natal' no orcamento (desligue quando a temporada acabar)
  },

  // Luma, assistente virtual de duvidas (Cloudflare Worker). Se a API nao responder, o site usa as respostas locais (faq abaixo).
  chat: {
    ativo: true,
    nome: "Luma",
    // Worker do Cloudflare (Luma com IA + PDFs). O site testa se ele esta no ar: se nao estiver, usa o FAQ local e esconde os PDFs.
    api: "https://shofs-atendente.mariano-contabilidade1993.workers.dev"
  },
  // Estatisticas do painel da CEO (so com o OK de cookies do visitante; envia para o mesmo Worker em /api/track).
  rastreio: { ativo: true },
  // Onde ficam publicados os PDFs das propostas (mesmo Worker, rota /propostas/...).
  pdfBase: "https://shofs-atendente.mariano-contabilidade1993.workers.dev",

  prazoEntrega: "7 a 15 dias úteis",

  // Mensagem do WhatsApp (o configurador monta o corpo; estes sao os textos fixos).
  mensagem: {
    abertura: "Olá! Gostaria de solicitar um orçamento fotográfico.\nPreparei meu projeto pelo site da Shofs Photographer.",
    fechamento: "Gostaria de receber a confirmação de disponibilidade e as condições para contratação.\nObrigado(a)!",
    geral: "Olá! Vim pelo site da Shofs Photographer e gostaria de mais informações."
  },

  /* Perguntas frequentes. Respostas escritas a partir do que a fotografa informou (politicas e FAQ do atendente).
     Marcadores: {foto_extra} e {hora_extra} viram o valor do catalogo. "k" = palavras-chave da busca local da Luma. */
  faq: [
    { q: "Quais pacotes existem?",
      a: "Cada tipo de fotografia tem de 3 a 4 pacotes, do mais simples ao mais completo (nos ensaios, por exemplo: Mini Essencial, Exclusive, Completo e Premium). No orçamento do site você vê o que cada pacote inclui e o valor, e também pode abrir a proposta em PDF de cada serviço.",
      k: ["pacote", "pacotes", "existem", "opcoes", "tipos", "servicos", "ensaios", "quais", "planos"] },
    { q: "Com quanto tempo de antecedência preciso agendar?",
      a: "Não existe um prazo mínimo fixo: a data só fica garantida depois do contrato fechado. Para datas muito procuradas (fins de semana, dezembro, casamentos e festas), o ideal é falar com a Shofs o quanto antes para conferir a disponibilidade.",
      k: ["antecedencia", "quanto tempo antes", "com quanto tempo", "agendar antes", "meses antes"] },
    { q: "Vocês dão desconto?",
      a: "No PIX à vista tem desconto no valor do pacote (você vê o valor no orçamento do site). Outras condições especiais quem alinha é a própria Shofs, na hora do contrato.",
      k: ["desconto", "promocao", "mais barato", "abatimento", "negociar", "cupom"] },
    { q: "Preciso pagar sinal para reservar?",
      a: "Sim. No cartão, o pagamento é feito no fechamento do contrato. No parcelamento pelo PIX, a primeira parcela é paga no fechamento e é ela que garante a data. Os detalhes do pagamento a Shofs passa no contrato.",
      k: ["sinal", "entrada", "garantir a data", "primeira parcela", "adiantamento"] },
    { q: "O contrato é obrigatório?",
      a: "É sim, e é para a sua segurança também. Dá para assinar de forma digital ou presencialmente no escritório, como ficar melhor para você.",
      k: ["contrato", "assinar", "assinatura", "digital"] },
    { q: "Posso comprar todas as fotos do ensaio?",
      a: "Pode sim! Nesse caso a Shofs trabalha com um valor diferenciado e adapta o pacote para você. Quem fecha esse valor é ela, pelo WhatsApp.",
      k: ["todas as fotos", "comprar todas", "fotos todas", "pacote completo de fotos"] },
    { q: "Posso pedir ajuste na edição das fotos?",
      a: "Pode. São pouquíssimos casos, mas se algum detalhe da edição não te agradar, a Shofs avalia e faz os ajustes necessários. Só não dá para mudar o cenário ou o ambiente, porque as fotos são escolhidas por você.",
      k: ["ajuste", "alterar", "alteracao", "refazer", "mudar a foto", "retocar"] },
    { q: "Vocês entregam fotos sem edição?",
      a: "Não. Todas as imagens passam pelo tratamento da Shofs antes de chegarem até você, para garantir a qualidade do trabalho.",
      k: ["sem edicao", "sem tratamento", "fotos cruas", "raw", "brutas", "originais"] },
    { q: "A Shofs trabalha sozinha ou com equipe?",
      a: "Nos eventos a Shofs trabalha em equipe; nos ensaios geralmente não precisa. A quantidade de profissionais depende do pacote e aparece nos itens de cada um (por exemplo: 1 fotógrafo, 2 fotógrafos, auxiliar).",
      k: ["equipe", "sozinha", "quantos fotografos", "auxiliar", "segundo fotografo"] },
    { q: "Vocês ajudam a escolher os looks e a posar?",
      a: "Ajudam sim! Você pode mandar as opções de roupa que a Shofs ajuda a escolher, e o ensaio é todo direcionado: ela orienta cada pose do começo ao fim. A ideia é uma foto espontânea e natural.",
      k: ["look", "looks", "roupa", "escolher roupa", "posar", "pose", "orientacao", "dicas"] },
    { q: "Vocês fazem ensaio no fim de semana?",
      a: "Fazem sim! Os ensaios de fim de semana dependem da disponibilidade da agenda; no orçamento você pode informar a data que prefere e a Shofs confirma.",
      k: ["fim de semana", "final de semana", "sabado", "domingo", "feriado"] },
    { q: "Onde fica o studio da Shofs?",
      a: "O studio e o escritório ficam no Jardim Europa, em Bragança Paulista. O endereço completo a Shofs passa quando combinar o atendimento com você.",
      k: ["onde fica", "endereco", "studio", "estudio", "escritorio", "localizacao", "jardim europa"] },
    { top: true, q: "Como faço para reservar a minha data?",
      a: "A data fica reservada quando o contrato é fechado e o pagamento inicial é feito. O contrato é obrigatório e pode ser assinado de forma digital ou presencial, no escritório. Antes disso, a Shofs confirma a disponibilidade da data com você pelo WhatsApp.",
      k: ["reservar", "reserva", "data", "agendar", "agenda", "contrato", "sinal", "disponibilidade", "disponivel"] },
    { top: true, q: "Quais são as formas de pagamento?",
      a: "Temos PIX à vista com desconto, cartão de crédito ou parcelamento no próprio PIX, desde que fique quitado até um mês antes do evento (ou, no caso de ensaio, até a semana em que ele acontece). As condições do cartão dependem do pacote, e a Shofs alinha tudo direitinho com você.",
      k: ["pagamento", "pagar", "pix", "cartao", "parcelar", "parcela", "desconto", "avista", "credito", "juros"] },
    { top: true, q: "Em quanto tempo recebo as fotos?",
      a: "O prazo geralmente é de {prazo}, e muitas vezes as fotos seguem na mesma semana. Nos ensaios, a seleção das fotos é feita no fim da sessão. A entrega é conforme o pacote: link digital, fotos impressas ou pen drive com caixa personalizada.",
      k: ["prazo", "entrega", "receber", "quando", "tempo", "dias", "demora", "fotos", "link", "pendrive"] },
    { q: "Todas as fotos são tratadas?",
      a: "Sim. Todas as fotos entregues passam por tratamento de imagem (e, nos ensaios, de pele), com coloração e os ajustes necessários. Não entregamos fotos sem edição.",
      k: ["tratadas", "tratamento", "edicao", "editadas", "editar", "retoque", "pele", "sem edicao"] },
    { top: true, q: "Posso escolher as fotos que vou receber?",
      a: "Nos ensaios, sim: fazemos bem mais fotos do que o contratado e, no fim da sessão, você escolhe as que quer receber, respeitando a quantidade do pacote. Se quiser mais, cada foto digital extra custa {foto_extra}. Para uma quantidade grande, a Shofs combina uma condição especial.",
      k: ["escolher", "selecao", "selecionar", "extra", "extras", "quantidade", "quantas", "foto extra", "todas"] },
    { q: "Quanto tempo dura o ensaio?",
      a: "A sessão costuma durar de 1h a 1h30. Como você escolhe as fotos no fim, o ideal é reservar de 2h a 2h30 na agenda, para fazer tudo com calma.",
      k: ["duracao", "dura", "quanto tempo", "horas", "sessao", "demora"] },
    { top: true, q: "O ensaio é em estúdio ou externo?",
      a: "Depende do pacote: os pacotes de ensaio podem ser em studio ou externo, e o mais simples (Mini Essencial/Essencial) é em studio. O studio fica no Jardim Europa, em Bragança Paulista. Você também pode sugerir o local; a Shofs indica cenários que já conhece bem.",
      k: ["estudio", "studio", "externo", "local", "onde", "lugar", "cenario", "fica", "endereco"] },
    { top: true, q: "Vocês atendem fora de Bragança Paulista? Tem taxa de deslocamento?",
      a: "Atendemos Bragança Paulista e região sem taxa de deslocamento. Para uma cidade mais distante, existe uma taxa de combustível e pedágio, e a Shofs combina o valor com você. No orçamento, basta marcar que o local é fora da região: o deslocamento fica como sob consulta.",
      k: ["deslocamento", "taxa", "cidade", "regiao", "outra cidade", "viagem", "distante", "pedagio", "combustivel", "atende"] },
    { top: true, q: "Preciso levar roupas? Maquiagem e cabelo estão inclusos?",
      a: "Roupas, acessórios e itens pessoais ficam por conta do cliente; recomendamos de 2 a 3 trocas, para a sessão ficar tranquila. Maquiagem e cabelo não estão inclusos e a Shofs não oferece esse serviço: você escolhe quem preferir. Se quiser, pode mandar as opções de look para ajudarmos a escolher.",
      k: ["roupa", "roupas", "look", "trocas", "maquiagem", "cabelo", "produzir", "incluso", "acessorios"] },
    { q: "Não sei posar. Isso é um problema?",
      a: "Pode ficar tranquilo(a)! O ensaio é todo direcionado: a Shofs orienta cada pose e cada movimento do começo ao fim. A proposta é uma fotografia espontânea e natural, então ninguém precisa saber posar.",
      k: ["posar", "pose", "timido", "vergonha", "direcionado", "natural", "primeira vez"] },
    { q: "Posso levar acompanhante, família ou pet?",
      a: "Pode sim. Nos ensaios, só pedimos que você avise antes, para a Shofs pensar nas poses e ajustar a dinâmica. Não há um limite fixo de pessoas: depende do pacote escolhido.",
      k: ["acompanhante", "familia", "marido", "esposa", "filhos", "pet", "cachorro", "animal", "pessoas", "levar"] },
    { top: true, q: "E se chover no dia do ensaio ou eu precisar remarcar?",
      a: "A gente remarca. Na semana do ensaio ficamos de olho na previsão do tempo para remarcar ou trocar o local com antecedência. Se você precisar remarcar por algum imprevisto, a Shofs reagenda para uma data boa para os dois lados. Atrasos curtos, avisados, não têm problema; acima de uns 30 a 40 minutos a sessão precisa ser remarcada.",
      k: ["chuva", "chover", "remarcar", "reagendar", "atraso", "atrasar", "cancelar", "imprevisto"] },
    { q: "Vocês fazem álbuns, fotos impressas ou vídeo?",
      a: "Trabalhamos com álbuns e fotos impressas: fale com a Shofs pelo WhatsApp para ver as opções disponíveis. Também fazemos vídeos de ensaio e teasers de aniversário e 15 anos. Não fazemos a filmagem completa de eventos, como um casamento inteiro; nesse caso indicamos profissionais parceiros.",
      k: ["album", "albuns", "impressa", "impressas", "impresso", "quadro", "video", "filmagem", "filmar", "teaser"] },
    { q: "Como funciona nos eventos? Tem equipe e hora extra?",
      a: "Nos eventos a Shofs trabalha em equipe, e a quantidade de profissionais depende do pacote (está nos itens de cada um). Se o evento passar do horário contratado, a hora extra custa {hora_extra}, sujeita à disponibilidade da equipe.",
      k: ["evento", "equipe", "hora extra", "horas", "festa", "casamento", "making", "cobertura", "auxiliar"] },
    { top: true, q: "Vocês publicam as minhas fotos nas redes sociais?",
      a: "Só com a sua autorização. O contrato tem uma cláusula de uso de imagem, em que você escolhe se autoriza ou não a divulgação.",
      k: ["publicar", "redes", "instagram", "autorizar", "autorizacao", "imagem", "divulgar", "privacidade"] },
    { q: "Posso montar um pacote personalizado?",
      a: "Pode. A Shofs usa como base um pacote que já tenha o que você quer e, se houver algum item de que você não precisa, ele pode ser retirado com abatimento no valor. Quem ajusta o valor final é a própria Shofs, depois de receber o seu orçamento.",
      k: ["personalizado", "personalizar", "montar", "retirar", "tirar item", "sob medida", "diferente"] },
    { q: "Os valores têm validade?",
      a: "Os valores do site seguem as propostas de {ano}. O orçamento enviado é uma estimativa sujeita à confirmação de disponibilidade e condições pela Shofs. Para outras datas, a Shofs confirma os valores com você.",
      k: ["validade", "valor", "valores", "preco", "precos", "quanto custa", "ano", "tabela", "orcamento"] }
  ]
};
