# Site da Shofs Photographer

Site estático (HTML, CSS e JavaScript puros, sem build), com portfólio, **configurador de orçamento** e a **Luma**, assistente virtual de dúvidas.
Base de estrutura inspirada no site do Rafael Bicudo; identidade, paleta e conteúdo são da Shofs.

**Site no ar:** https://shofs-photographer.vercel.app (Vercel, publicado a partir deste repositório)

## Como o cliente usa
1. Vê o portfólio e entra no orçamento, em **3 etapas**: **1) fotografia → 2) pacote e adicionais → 3) seus dados**.
2. O total estimado é calculado na hora (pacote + adicionais com preço cadastrado) e fica sempre visível no resumo.
3. Toca em **Enviar pelo WhatsApp**: abre `wa.me/5511995818206` com a mensagem pronta. O envio só acontece quando o cliente toca em enviar dentro do WhatsApp. Há também **Copiar resumo**.
4. Dúvidas: a **Luma** responde dentro do site (IA no Cloudflare, com o catálogo e as políticas da Shofs). Se a IA estiver fora do ar, o site usa as respostas locais do FAQ.

## Onde editar
| O que | Onde |
|---|---|
| WhatsApp, Instagram, local, flags (PIX, parcelas, Natal), textos da mensagem, FAQ | `dados.js` |
| Pacotes, itens e preços | **não editar à mão**: `catalogo.js` é gerado dos PDFs (`ferramentas/gerar_catalogo.py`) |
| Fotos do portfólio | `assets/fotos/` + `fotos.js` (gerado por `ferramentas/gerar_fotos.py`) |
| Links dos PDFs | `pdfs.js` (gerado por `ferramentas/gerar_pdfs.py` a partir do Worker) |
| Textos das seções | `index.html` |
| Cores e tipografia | início de `css/style.css` (variáveis `:root`) |

### Atualizar preços (ex.: tabela 2027)
1. Troque os PDFs/dados de origem em `ferramentas/fonte/` (ou extraia de novo dos PDFs novos).
2. `python -I ferramentas/gerar_catalogo.py` — recalcula e **confere** cada preço contra a fonte.
3. Ajuste `anoTabela` em `dados.js`.

## Regras de negócio embutidas (e por quê)
- **Preços**: vêm só dos PDFs de proposta 2026. Nada é digitado à mão.
- **Parcelas/"sem juros" não são exibidos** (`flags.mostrarParcelas = false`): os PDFs dizem "sem juros", mas a fotógrafa informou taxas da maquininha e condições por pacote; em 4 PDFs (infantil, newborn, smash, debutante) o nº de parcelas parece invertido. Ligue só depois que ela confirmar.
- **PIX à vista 10%** sobre o valor do pacote (informado pela fotógrafa; não consta dos PDFs). Desligue em `flags.pixAvista`.
- **Deslocamento**: fora de Bragança Paulista e região é "sob consulta", sem valor no total.
- **Sem faixa de investimento** e **sem depoimentos**: só entram quando a fotógrafa definir as faixas / houver depoimentos reais e autorizados.
- **Dados do cliente**: não são gravados em servidor. Ficam só na memória do navegador (sessionStorage) até fechar a aba.
- **Estatísticas (painel da CEO)**: `js/rastreio.js` só liga com o "Aceitar" do aviso de cookies e só se o Worker tiver a coleta no ar (ele testa `POST /api/track`; se não responder, o site nem pede cookies). Respeita "não rastrear". Não envia nome, telefone, IP nem o que a pessoa digita (nem no chat da Luma). O painel privado, protegido por senha, fica em `<Worker>/analytics` (guia em `PROJETO SHOFS/docs/ANALYTICS.md`). Para desligar tudo: `rastreio: { ativo: false }` em `dados.js`.

## Publicar
- **Site**: qualquer hospedagem estática (Cloudflare Pages, GitHub Pages, Vercel). Sem build; publique a pasta inteira (exceto `ferramentas/` e `.claude/`, se preferir).
- **Luma e PDFs**: no Worker `shofs-atendente` (Cloudflare). Veja `PROJETO SHOFS/docs/SITE_WEB.md`. Depois de publicar o site, inclua o endereço dele em `SITE_ORIGINS` do Worker (CORS) e, no `index.html`, troque `og:image` por URL absoluta e adicione `<link rel="canonical">`.

## Antes de divulgar
- Confirmar com a fotógrafa: parcelas/"sem juros", 10% no PIX, endereço completo (as propostas grafam "Alameda Portugal/Portuga/Portugual").
- Autorização de uso de imagem de clientes e crianças no site (a autorização do Instagram pode não cobrir).
- A chave do Gemini no Worker é a gratuita: para o público geral, troque por uma chave com faturamento.
- Testar um orçamento completo no celular.


## Camada LP Premium Scroll

A apresentação recebeu uma camada progressiva com GSAP, ScrollTrigger e Lenis, preservando o site estático e os fluxos existentes. O código fica em `js/lp-premium-scroll.js`; as bibliotecas são carregadas de forma opcional via jsDelivr. Se não carregarem, a camada anterior de `cinema.js` continua funcionando. A preferência por movimento reduzido é respeitada. Diagnóstico, referências, decisões e pendências estão em [docs/LP_PREMIUM_SCROLL.md](docs/LP_PREMIUM_SCROLL.md).
