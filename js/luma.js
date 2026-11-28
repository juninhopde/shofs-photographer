/* Luma — assistente virtual de duvidas da Shofs. Fala com o Worker no Cloudflare (POST /api/site/chat);
   se a API nao responder, usa o FAQ local (dados.js). Nunca finge ser humana e nunca inventa preco: precos vem do catalogo. */
(function () {
  "use strict";
  var S = window.SHOFS, D = window.DADOS || {};
  if (!S || !D.chat || !D.chat.ativo) return;
  var $ = S.$, el = S.el, brl = S.brl;
  var KEY = "shofs_luma_v1", MAX_IN = 500, TIMEOUT = 16000;
  var CHIPS = ["Quais pacotes existem?", "Prazo de entrega das fotos", "Como reservo a minha data?", "Formas de pagamento", "Posso levar acompanhante?"];
  var estado = { sessao: "", msgs: [] }, ocupada = false, painel, listaMsgs, entrada, fab;

  function sid() { var a = new Uint8Array(12); (window.crypto || window.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function carrega() {
    try { var o = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (o && o.sessao && Array.isArray(o.msgs)) estado = o; } catch (e) { }
    if (!estado.sessao) { try { estado.sessao = sid(); } catch (e) { estado.sessao = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); } }
  }
  function salva() { try { estado.msgs = estado.msgs.slice(-24); sessionStorage.setItem(KEY, JSON.stringify(estado)); } catch (e) { } }

  /* ---------- UI ---------- */
  function monta() {
    fab = el("button", "luma-fab"); fab.type = "button"; fab.setAttribute("aria-label", "Abrir conversa com a Luma, assistente virtual");
    var av = el("span", "av"); var im = new Image(); im.src = "assets/logo/monograma-sp-claro.png"; im.alt = ""; im.onerror = function () { im.remove(); av.textContent = "L"; }; av.appendChild(im);
    var rot = el("span", "luma-rotulo"); rot.appendChild(document.createTextNode("Dúvidas?")); var b = el("b", null, "Fale com a Luma"); rot.appendChild(b);
    fab.appendChild(av); fab.appendChild(rot); fab.addEventListener("click", abrir);
    var wa = el("a", "luma-wa"); wa.href = S.waLink(D.mensagem && D.mensagem.geral); wa.target = "_blank"; wa.rel = "noopener"; wa.setAttribute("aria-label", "Falar com a Shofs no WhatsApp");
    wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>';
    document.body.appendChild(wa); document.body.appendChild(fab);

    painel = el("section", "luma"); painel.setAttribute("role", "dialog"); painel.setAttribute("aria-label", "Conversa com a Luma, assistente virtual da Shofs"); painel.setAttribute("aria-hidden", "true");
    var cab = el("div", "luma-cab"); var av2 = el("span", "av"); var im2 = new Image(); im2.src = "assets/logo/monograma-sp-claro.png"; im2.alt = ""; im2.onerror = function () { im2.remove(); av2.textContent = "L"; }; av2.appendChild(im2);
    var tt = el("div"); tt.appendChild(el("h2", null, D.chat.nome || "Luma")); tt.appendChild(el("p", null, "Assistente virtual da Shofs"));
    var x = el("button", null, "×"); x.type = "button"; x.setAttribute("aria-label", "Fechar conversa"); x.addEventListener("click", fechar);
    cab.appendChild(av2); cab.appendChild(tt); cab.appendChild(x);
    listaMsgs = el("div", "luma-msgs"); listaMsgs.setAttribute("aria-live", "polite"); listaMsgs.setAttribute("role", "log");
    var chips = el("div", "luma-chips"); chips.id = "luma-chips";
    CHIPS.forEach(function (c) { var bt = el("button", null, c); bt.type = "button"; bt.addEventListener("click", function () { pergunta(c); }); chips.appendChild(bt); });
    var form = el("form", "luma-form"); form.noValidate = true;
    entrada = el("input"); entrada.type = "text"; entrada.maxLength = MAX_IN; entrada.placeholder = "Escreva a sua dúvida…"; entrada.setAttribute("aria-label", "Escreva a sua dúvida para a Luma"); entrada.autocomplete = "off";
    var env = el("button"); env.type = "submit"; env.setAttribute("aria-label", "Enviar mensagem"); env.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21 23 12 2 3v7l15 2-15 2z"/></svg>';
    form.appendChild(entrada); form.appendChild(env);
    form.addEventListener("submit", function (e) { e.preventDefault(); var t = entrada.value.trim(); if (t) { entrada.value = ""; pergunta(t); } });
    var aviso = el("p", "luma-aviso", "A Luma é uma assistente virtual e pode errar: o orçamento enviado pelo site é uma estimativa, e a Shofs confirma data e condições pelo WhatsApp. Não envie dados pessoais por aqui.");
    painel.appendChild(cab); painel.appendChild(listaMsgs); painel.appendChild(chips); painel.appendChild(form); painel.appendChild(aviso);
    document.body.appendChild(painel);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && painel.classList.contains("aberta")) fechar(); });
  }

  function bolha(m) {
    var b = el("div", "msg " + (m.p === "cli" ? "msg-cli" : "msg-luma"), m.t); listaMsgs.appendChild(b);
    if (m.acoes && m.acoes.length) {
      var box = el("div", "luma-acoes");
      m.acoes.forEach(function (a) {
        var node;
        if (a.tipo === "orcamento") { node = el("button", null, a.rotulo || "Montar meu orçamento"); node.type = "button"; node.addEventListener("click", function () { fechar(); if (a.servico && window.Orcamento) window.Orcamento.abrir(a.servico); else { var o = document.getElementById("orcamento"); if (o) o.scrollIntoView({ behavior: "smooth" }); } }); }
        else { node = el("a", a.tipo === "whatsapp" ? "prim" : null, a.rotulo || (a.tipo === "pdf" ? "Ver proposta em PDF" : "Falar no WhatsApp")); node.href = a.url; node.target = "_blank"; node.rel = "noopener"; }
        box.appendChild(node);
      });
      listaMsgs.appendChild(box);
    }
    listaMsgs.scrollTop = listaMsgs.scrollHeight;
  }
  function renderTudo() { listaMsgs.textContent = ""; estado.msgs.forEach(bolha); }
  function digitando(on) {
    var d = document.getElementById("luma-dig");
    if (on && !d) { d = el("div", "digitando"); d.id = "luma-dig"; d.setAttribute("aria-label", "A Luma está escrevendo"); d.innerHTML = "<i></i><i></i><i></i>"; listaMsgs.appendChild(d); listaMsgs.scrollTop = listaMsgs.scrollHeight; }
    if (!on && d) d.remove();
  }

  /* ---------- abrir / fechar ---------- */
  function abrir() {
    if (!painel.classList.contains("aberta") && window.Rastreio) window.Rastreio.evento("luma_abrir");
    painel.classList.add("aberta"); painel.setAttribute("aria-hidden", "false"); fab.style.display = "none";
    if (!estado.msgs.length) {
      estado.msgs.push({ p: "luma", t: "Oi! Eu sou a Luma, assistente virtual da Shofs Photographer 😊 Posso tirar as suas dúvidas sobre ensaios, eventos, pacotes e como funciona o atendimento. Sobre o que você quer saber?" });
      salva();
    }
    renderTudo(); setTimeout(function () { entrada.focus(); }, 300);
  }
  function fechar() { painel.classList.remove("aberta"); painel.setAttribute("aria-hidden", "true"); fab.style.display = ""; }

  /* ---------- API + contingencia local ---------- */
  function urlSegura(tipo, url) {
    if (typeof url !== "string") return null;
    if (tipo === "whatsapp") return /^https:\/\/wa\.me\/\d{10,15}(\?|$)/.test(url) ? url : null;
    if (tipo === "pdf") {
      if (url.charAt(0) === "/" && url.indexOf("/propostas/") === 0) return (D.pdfBase || "") + url;
      return (D.pdfBase && url.indexOf(D.pdfBase + "/propostas/") === 0) ? url : null;
    }
    return null;
  }
  function acoesDe(lista) {
    var out = [];
    (Array.isArray(lista) ? lista : []).slice(0, 3).forEach(function (a) {
      if (!a || typeof a !== "object") return;
      var rot = String(a.rotulo || "").slice(0, 40);
      if (a.tipo === "orcamento") out.push({ tipo: "orcamento", rotulo: rot });
      else if (a.tipo === "whatsapp" || a.tipo === "pdf") { var u = urlSegura(a.tipo, a.url || (a.tipo === "whatsapp" ? S.waLink(D.mensagem && D.mensagem.geral) : "")); if (u) out.push({ tipo: a.tipo, rotulo: rot, url: u }); }
    });
    return out;
  }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
  /* precos direto do catalogo (gerado dos PDFs): responde "quanto custa X" sem depender da IA */
  var APELIDOS = [["ensaio-casal", ["casal", "namorados", "noivos"]], ["ensaio-familia", ["familia"]], ["newborn", ["newborn", "recem nascido", "recem-nascido"]],
    ["smash-the-cake", ["smash"]], ["ensaio-infantil", ["infantil", "crianca"]], ["ensaio-aniversario", ["ensaio de aniversario"]], ["ensaio-corporativo-feminino", ["corporativo feminino"]],
    ["ensaio-corporativo-masculino", ["corporativo masculino", "corporativo"]], ["ensaio-sensual", ["sensual", "boudoir"]], ["natal", ["natal"]], ["cha-revelacao", ["cha revelacao", "revelacao"]],
    ["cha-bebe-fraldas", ["cha de bebe", "cha de fraldas", "fraldas"]], ["casamento-civil", ["civil"]], ["debutante", ["debutante", "15 anos", "quinze anos"]],
    ["aniversario-infantil", ["aniversario infantil", "festa infantil"]], ["casamento", ["casamento", "wedding"]], ["eventos", ["evento", "festa"]]];
  function respostaPreco(texto) {
    var t = norm(texto); if (!/(custa|preco|valor|quanto|investimento|tabela)/.test(t) || /(quanto tempo|dura|demora|prazo|horas|quantas fotos|quantas pessoas|quantas trocas)/.test(t)) return null;
    var CAT = window.CATALOGO; if (!CAT) return null;
    for (var i = 0; i < APELIDOS.length; i++) {
      var ok = APELIDOS[i][1].some(function (a) { return t.indexOf(norm(a)) >= 0; }); if (!ok) continue;
      var s = SHOFS.servico(APELIDOS[i][0]); if (!s) continue;
      var lista = s.pacotes.map(function (p) { return p.nome + ": " + brl(p.precoCentavos); }).join("; ");
      return { resposta: s.nome + " (tabela " + (D.anoTabela || "") + "): " + lista + ". No orçamento do site você vê o que cada pacote inclui e o total com adicionais 😊", acoes: [{ tipo: "orcamento", rotulo: "Montar meu orçamento" }], origem: "faq" };
    }
    return { resposta: "Os valores variam por tipo de fotografia e pacote. Me conta qual você quer (casal, família, newborn, casamento, debutante…) que eu te passo, ou veja tudo no orçamento do site 😊", acoes: [{ tipo: "orcamento", rotulo: "Montar meu orçamento" }], origem: "faq" };
  }
  function respostaIdentidade(texto) {
    var t = norm(texto);
    if (/(voce e|vc e|e uma) (pessoa|humana|robo|ia|real|bot)|pessoa de verdade|falando com (uma pessoa|robo|humano)/.test(t))
      return { resposta: "Sou a Luma, a assistente virtual da Shofs Photographer 😊 Tiro dúvidas sobre ensaios, eventos e pacotes. Para fechar data e contrato, você fala direto com a Shofs pelo WhatsApp.", acoes: [{ tipo: "whatsapp", rotulo: "Falar com a Shofs", url: S.waLink(D.mensagem && D.mensagem.geral) }], origem: "faq" };
    return null;
  }
  function respostaLocal(texto) {
    if (window.LumaLocal) return window.LumaLocal.responder(texto);
    var especial = respostaIdentidade(texto) || respostaPreco(texto); if (especial) return especial;

    var t = " " + norm(texto) + " ", toks = t.trim().split(" ").filter(function (w) { return w.length >= 4; });
    var melhor = null, nota = 0;
    (D.faq || []).forEach(function (f) {
      var sc = 0, q = " " + norm(f.q) + " ";
      (f.k || []).forEach(function (k) { if (t.indexOf(" " + norm(k) + " ") >= 0 || t.indexOf(norm(k)) >= 0 && norm(k).length >= 5) sc += 2; });
      toks.forEach(function (w) { if (q.indexOf(w) >= 0) sc += 1; });
      if (sc > nota) { nota = sc; melhor = f; }
    });
    var acoes = [{ tipo: "orcamento", rotulo: "Montar meu orçamento" }, { tipo: "whatsapp", rotulo: "Falar com a Shofs", url: S.waLink(D.mensagem && D.mensagem.geral) }];
    if (melhor && nota >= 2) return { resposta: (S.faqTexto ? S.faqTexto(melhor.a) : melhor.a), acoes: acoes, origem: "faq" };
    return { resposta: "Não encontrei essa resposta por aqui. Para não te passar nada errado, o melhor é falar direto com a Shofs pelo WhatsApp, ou montar o seu orçamento no site e tirar o restante com ela. 😊", acoes: acoes, origem: "contingencia" };
  }
  function chamaApi(texto) {
    var base = (D.chat.api || "").replace(/\/$/, ""); if (!base || !D._workerOk) return Promise.reject(new Error("api indisponivel"));
    var ctx = window.Orcamento ? window.Orcamento.contexto() : {};
    var hist = estado.msgs.slice(-7, -1).filter(function (m) { return m.t; }).map(function (m) { return { papel: m.p === "cli" ? "cliente" : "luma", texto: String(m.t).slice(0, 600) }; });
    var ctrl = ("AbortController" in window) ? new AbortController() : null, to = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT);
    var corpo = { mensagem: texto.slice(0, MAX_IN), historico: hist, sessao: estado.sessao, contexto: { servico: ctx.servico || undefined, pacote: ctx.pacote || undefined } };
    return fetch(base + "/api/site/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo), signal: ctrl ? ctrl.signal : undefined, credentials: "omit", mode: "cors" })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (j) { if (!j || typeof j.resposta !== "string" || !j.resposta.trim()) throw new Error("resposta vazia"); var r = { resposta: j.resposta.slice(0, 1500), acoes: acoesDe(j.acoes), origem: j.origem || "ia" };
        if (r.origem !== "ia") return respostaLocal(texto);  // so a resposta da IA de verdade vale; FAQ/contingencia do servidor perdem para o cerebro local  // a IA nao pode agora: o FAQ local responde melhor que o aviso generico
        return r; });
  }

  function pergunta(texto) {
    if (ocupada) return; texto = String(texto).slice(0, MAX_IN);
    if (!painel.classList.contains("aberta")) abrir();
    estado.msgs.push({ p: "cli", t: texto }); bolha(estado.msgs[estado.msgs.length - 1]); salva();
    if (window.Rastreio) window.Rastreio.evento("luma_msg"); // so conta a pergunta; o texto nunca e enviado
    var chips = document.getElementById("luma-chips"); if (chips) chips.style.display = "none";
    ocupada = true; digitando(true);
    chamaApi(texto).catch(function () { return respostaLocal(texto); }).then(function (r) {
      digitando(false); var m = { p: "luma", t: r.resposta, acoes: r.acoes }; estado.msgs.push(m); bolha(m); salva(); ocupada = false;
    });
  }

  carrega(); monta();
  var bl = document.getElementById("barra-luma"); if (bl) bl.addEventListener("click", abrir);
  window.Luma = { abrir: abrir, fechar: fechar, perguntar: pergunta, _local: respostaLocal };
})();
