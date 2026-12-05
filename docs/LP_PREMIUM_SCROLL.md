# Aplicação da skill LP Premium Scroll — Shofs Photographer

## Diagnóstico do projeto existente

- Site estático de página única, sem etapa de build.
- O projeto já possuía identidade editorial própria: fundo escuro quente, creme e dourado; Cormorant Garamond, Jost e Pinyon Script.
- Já havia uma camada cinematográfica em `css/cinema.css` e `js/cinema.js`, com revelações, parallax, faixa fotográfica e respeito a `prefers-reduced-motion`.
- O site contém fluxos essenciais que precisam ser preservados: portfólio filtrável, lightbox, configurador de orçamento, integração com WhatsApp, assistente Luma, PDFs e rastreamento condicionado ao consentimento.
- O acervo contém 177 arquivos de imagem (versões desktop/mobile e manifest). Foi feita inspeção visual de uma amostra representativa de 12 miniaturas, cobrindo retrato, casais, casamento, família, infantil, eventos, corporativo, newborn, aniversário, Natal, smash cake e debutante. Não foi feita revisão visual individual de todos os arquivos.

## Referências de direção visual

| Referência | Elemento observado | Aplicação adequada à Shofs |
|---|---|---|
| [Justin Bettman](https://www.justinbettman.com/) | Navegação enxuta, imagem protagonista e opções de visualização | Manter a navegação clara e reduzir elementos concorrentes às fotos |
| [Dao for Design](https://www.daofor.design/) | Tipografia grande, agrupamento cromático e organização responsiva | Preservar títulos editoriais e categorias claras |
| [Samuel Angibaud](https://www.samuelangibaud.com/) | Apresentação fotográfica simples, com sensação de livro/portfólio | Priorizar ritmo e sequência visual em vez de efeitos decorativos excessivos |
| [Nordica Photography](https://nordicaphotography.com/) | Narrativa emocional, histórias selecionadas e chamada de contato direta | Reforçar o caminho entre portfólio, história e orçamento |
| [Jessica Chou](https://www.jessicachouphotography.com/) | Projetos nomeados e categorias objetivas | Manter a descoberta por categoria e destacar o contexto real de cada trabalho |

A página de Hannah Miles foi tentada, mas não retornou conteúdo navegável nesta revisão; não foi usada como base.

## Síntese de design

**Padrão do nicho:** fotos grandes, navegação curta, categorias reconhecíveis, biografia breve e contato visível.

**O que as melhores referências acrescentam:** edição de portfólio, narrativa por histórias/projetos, tipografia com personalidade, navegação que não compete com as imagens e contato sem fricção.

**Clichês evitados:** trocar o site por um template genérico de três colunas, adicionar depoimentos inventados, criar categorias sem fotos reais ou adicionar movimento que prejudique a leitura e a nitidez.

**Decisões para Shofs:** preservar o preto quente/creme/dourado já associado à marca; manter o retrato real da fotógrafa e as fotografias do acervo; conservar o configurador como conversão principal; aplicar movimento apenas como camada progressiva e sem alterar preços, textos comerciais, integrações ou dados.

## Implementação nesta branch

- Novo arquivo: `js/lp-premium-scroll.js`.
- `index.html`: carregamento opcional de GSAP 3.15.0, ScrollTrigger e Lenis 1.3.30 via jsDelivr, seguido da camada nova.
- Lenis usa `lerp: 0.09`, âncoras habilitadas e toque nativo no celular.
- ScrollTrigger adiciona profundidade sutil ao hero, retrato e cena final; as fotos da galeria entram em pequenos grupos.
- Lenis é pausado quando menu, lightbox ou diálogos modais estão abertos.
- Se a CDN ou as bibliotecas falharem, a camada nova não esconde conteúdo; a implementação existente em `cinema.js` continua como fallback.
- Respeita `prefers-reduced-motion`.
- Nenhum arquivo de catálogo, preço, orçamento, Luma, rastreamento, fotos ou regra comercial foi alterado.

## Verificação e pendências

- Branch: `feat/lp-premium-scroll`.
- A versão `main` não foi alterada e nenhuma publicação de produção foi solicitada ou executada.
- A revisão de referências foi feita pelo conteúdo público disponível; não houve captura comparativa controlada em 390 px e 1440 px.
- Ainda é necessário executar testes reais em 360×640, 390×780 e 1440×900, testar filtros da galeria, lightbox, menu, configurador, diálogos e Luma, verificar console/rede e confirmar fluidez em aparelho físico.
- A camada nova depende de jsDelivr para carregar GSAP e Lenis; se a CDN estiver indisponível, o site permanece com a camada cinematográfica anterior.
- Revisar o acervo completo em folha de contato antes de alterar recortes, ordem ou seleção de fotos.
