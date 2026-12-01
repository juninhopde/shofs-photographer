/* Shofs Photographer — orcamento: 1 Fotografia > 2 Pacote > 3 Revisar e enviar (adicionais + nome + data + WhatsApp).
   Tudo no navegador; precos de catalogo.js (gerado dos PDFs). O envio e um link wa.me com o resumo pronto. */
(function () {
  "use strict";
  var S = window.SHOFS, D = window.DADOS || {}, CAT = window.CATALOGO;
  if (!S || !CAT || !document.getElementById("cfg")) return;
  var $ = S.$, $$ = S.$$, brl = S.brl;
  var KEY = "shofs_orc_v3";
  var STUDIO = "Studio da Shofs (Jardim Europa)";
  var LOCAIS = [STUDIO, "Externo", "A combinar"];
  var PASSOS = ["Fotografia", "Pacote", "Enviar"];

  function h(tag, props, kids) {
    var e = document.createElement(tag);
    if (props) for (var k in props) {
      var v = props[k];
      if (k === "class") e.className = v; else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }

  function rastro(t, n, v, x) { try { if (window.Rastreio) window.Rastreio.evento(t, n, v, x); } catch (e) { } } // estatistica anonima (so com OK de cookies)

  function novo() { return { passo: 1, servico: null, pacote: null, aba: "ensaios", add: {}, fora: false, d: { nome: "", local: "", data: "", obs: "" } }; }
  var ST = novo(), ERRO = "";
  try {
    var o = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (o && o.servico && S.servico(o.servico)) { var b = novo(); ST = Object.assign(b, o, { d: Object.assign(b.d, o.d || {}) }); if (!S.servico(ST.servico).pacotes.some(function (p) { return p.id === ST.pacote; })) ST.pacote = null; }
  } catch (e) { }
  var saveT; function salva() { clearTimeout(saveT); saveT = setTimeout(function () { try { sessionStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } }, 200); }

  function svc() { return ST.servico ? S.servico(ST.servico) : null; }
  function pkg() { var s = svc(); return s && ST.pacote ? s.pacotes.filter(function (p) { return p.id === ST.pacote; })[0] || null : null; }
  function pixOn() { return !!(D.flags && D.flags.pixAvista && D.flags.pixPercentual > 0); }
  function pixPacote(c) { return Math.round(c * (100 - D.flags.pixPercentual) / 100); }
  function calc() {
    var p = pkg(), s = svc(); if (!p) return null; var linhas = [], add = 0;
    (s.adicionais || []).forEach(function (a) { var q = ST.add[a.id] || 0; if (q > 0) { add += q * a.precoCentavos; linhas.push({ a: a, q: q, sub: q * a.precoCentavos }); } });
    return { pacote: p.precoCentavos, linhas: linhas, add: add, total: p.precoCentavos + add, pix: pixOn() ? pixPacote(p.precoCentavos) + add : null };
  }
  function hojeISO() { var n = new Date(); return n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); }
  function valida() {
    if (ST.d.nome.trim().length < 2) return "Escreva o seu nome para a Shofs saber com quem está falando.";
    if (ST.d.data && ST.d.data < hojeISO()) return "A data precisa ser a partir de hoje (ou deixe em branco se ainda não sabe).";
    return "";
  }

  function podeIr(n) { return n === 1 || (n === 2 && !!ST.servico) || (n === 3 && !!pkg()); }
  function ir(n) { if (!podeIr(n)) return; ST.passo = n; ERRO = ""; render(); salva(); rolaTopo(); }
  function rolaTopo() {
    var r = $("#cfg").getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.5) window.scrollTo({ top: window.scrollY + r.top - 84, behavior: "smooth" });
    setTimeout(function () { try { $("#cfg-corpo").focus({ preventScroll: true }); } catch (e) { } }, 350);
  }
  function renderPassos() {
    var ol = $("#passos"); ol.textContent = "";
    PASSOS.forEach(function (nome, i) {
      var n = i + 1, feito = n < ST.passo;
      ol.appendChild(h("li", { class: "passo" + (ST.passo === n ? " ativo" : "") + (feito ? " feito" : "") + (!podeIr(n) ? " bloq" : "") }, [
        h("button", { type: "button", class: "passo-b", "aria-current": ST.passo === n ? "step" : false, onclick: function () { ir(n); } },
          [h("span", { class: "passo-n", text: feito ? "✓" : String(n) }), h("span", { class: "passo-t", text: nome })])]));
    });
  }

  /* 1. fotografia */
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
  function lista(aba) { return CAT.servicos.filter(function (s) { return s.categoria === aba && (s.id !== "natal" || (D.flags && D.flags.natalAtivo)); }); }
  function etapa1() {
    var box = h("div", null, [h("h3", { class: "cfg-tit", text: "O que você deseja fotografar?" }), h("p", { class: "cfg-sub", text: "Toque em uma opção." })]);
    var abas = h("div", { class: "abas", role: "tablist" });
    CAT.categorias.forEach(function (c) { if (lista(c.id).length) abas.appendChild(h("button", { type: "button", role: "tab", class: "aba", "aria-selected": ST.aba === c.id ? "true" : "false", onclick: function () { ST.aba = c.id; salva(); render(); } }, [c.nome])); });
    box.appendChild(abas);
    var grade = h("div", { class: "svc-grade" });
    lista(ST.aba).forEach(function (s) {
      var cp = S.capa(s.id), card = h("button", { type: "button", class: "svc", "aria-pressed": ST.servico === s.id ? "true" : "false", onclick: function () { escolheServico(s.id); } });
      if (cp) { var im = h("img", { class: "svc-img", src: S.foto(cp.m || cp.f), alt: "", loading: "lazy", decoding: "async" }); if (cp.pos) im.style.objectPosition = cp.pos; card.appendChild(im); } else card.appendChild(h("span", { class: "svc-semfoto" }));
      if (s.sazonal) card.appendChild(h("span", { class: "svc-tag", text: "Natal" }));
      var ck = h("span", { class: "svc-check" }); ck.innerHTML = CHECK; card.appendChild(ck);
      card.appendChild(h("span", { class: "svc-info" }, [h("span", { class: "svc-nome", text: s.nome }), h("span", { class: "svc-desc", text: s.descricao }), h("span", { class: "svc-preco", text: "A partir de " + brl(S.menorPreco(s)) })]));
      grade.appendChild(card);
    });
    box.appendChild(grade);
    return box;
  }
  function escolheServico(id, semRolar) {
    var s = S.servico(id); if (!s) return;
    if (ST.servico !== id) { ST.servico = id; ST.pacote = null; ST.add = {}; ST.d.local = ""; rastro("orc_serv", id); }
    ST.aba = s.categoria; ST.passo = 2; render(); salva(); if (!semRolar) rolaTopo();
  }

  /* 2. pacote (tocar em um pacote ja leva para o envio) */
  function etapa2() {
    var s = svc(), box = h("div", null, [h("h3", { class: "cfg-tit", text: s.nome }), h("p", { class: "cfg-sub", text: "Escolha o pacote. Valores da tabela " + D.anoTabela + "." })]);
    var grade = h("div", { class: "pkg-grade" });
    s.pacotes.forEach(function (p, i) {
      var sel = ST.pacote === p.id, ul = h("ul", { class: "pkg-itens" });
      p.itens.forEach(function (t) { ul.appendChild(h("li", { text: t })); });
      grade.appendChild(h("article", { class: "pkg" + (sel ? " sel" : "") }, [
        i === 0 && s.pacotes.length > 2 ? h("span", { class: "pkg-tag", text: "Mais completo" }) : null,
        h("h4", { class: "pkg-nome", text: p.nome }),
        h("p", { class: "pkg-preco" }, [brl(p.precoCentavos)]),
        pixOn() ? h("p", { class: "pkg-pix", text: "No PIX à vista: " + brl(pixPacote(p.precoCentavos)) }) : null,
        ul,
        h("button", { type: "button", class: "btn " + (sel ? "btn-ouro" : "btn-escuro") + " pkg-btn", onclick: function () { escolhePacote(p.id); } }, [sel ? "Escolhido ✓ · Continuar" : "Escolher este pacote"])
      ]));
    });
    box.appendChild(grade);
    var pdf = S.pdf(s.id);
    if (pdf) {
      var a = h("a", { class: "pdf-link", href: pdf.url, target: "_blank", rel: "noopener" }); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h9l5 5v15H6zm8 1.5V8h4.5zM8 13v2h8v-2zm0 3.5v2h5v-2z"/></svg>';
      a.appendChild(document.createTextNode("Ver a proposta completa em PDF")); box.appendChild(a);
    }
    return box;
  }
  function escolhePacote(id) {
    ST.pacote = id; var p = pkg(); rastro("orc_pac", id, null, { serv: ST.servico });
    if (p.local === "studio") ST.d.local = STUDIO; else if (p.local === "evento" ? LOCAIS.indexOf(ST.d.local) >= 0 : LOCAIS.indexOf(ST.d.local) < 0) ST.d.local = "";
    ir(3);
  }

  /* 3. revisar e enviar */
  function setQtd(a, n) {
    n = Math.max(0, Math.min(a.max, n)); ST.add[a.id] = n;
    var row = $("#add-" + a.id); if (row) { row.classList.toggle("on", n > 0); $("#q-" + a.id).textContent = String(n); var bs = $$("button", row); bs[0].disabled = n <= 0; bs[1].disabled = n >= a.max; }
    salva(); renderRes(); atualizaEnvio();
  }
  function campo(rotulo, controle, dica) { return h("div", { class: "campo" }, [h("label", { for: controle.id }, [rotulo]), controle, dica ? h("p", { class: "dica", text: dica }) : null]); }
  function liga(input, key) { input.addEventListener("input", function () { ST.d[key] = input.value; if (ERRO) { ERRO = ""; $("#erro-envio").textContent = ""; } salva(); atualizaEnvio(); }); return input; }
  function etapa3() {
    var s = svc(), p = pkg(), c = calc(), d = ST.d, box = h("div");
    box.appendChild(h("h3", { class: "cfg-tit", text: "Revise e envie" }));
    box.appendChild(h("p", { class: "cfg-sub", text: "Confira o resumo e envie pelo WhatsApp. Se informar uma data, a mensagem incluirá uma prévia para a fotógrafa revisar e salvar na Agenda Google." }));
    // resumo escolhido
    box.appendChild(h("div", { class: "escolha" }, [
      h("div", null, [h("span", { class: "escolha-rot", text: s.nome }), h("strong", { text: p.nome })]),
      h("span", { class: "escolha-preco", text: brl(p.precoCentavos) }),
      h("button", { type: "button", class: "link-btn", onclick: function () { ir(2); } }, ["Trocar"])]));
    // adicionais
    if ((s.adicionais || []).length) {
      box.appendChild(h("h4", { class: "sub-tit", text: "Adicionais (opcional)" }));
      var lst = h("div", { class: "add-lista" });
      s.adicionais.forEach(function (a) {
        var q = ST.add[a.id] || 0;
        lst.appendChild(h("div", { class: "add" + (q > 0 ? " on" : ""), id: "add-" + a.id }, [
          h("div", null, [h("span", { class: "add-nome", text: a.nome }), h("span", { class: "add-preco", text: brl(a.precoCentavos) + (a.unidade === "hora" ? " por hora" : a.unidade === "foto" ? " por foto" : " cada") })]),
          h("div", { class: "stepper", role: "group", "aria-label": "Quantidade de " + a.nome }, [
            h("button", { type: "button", "aria-label": "Diminuir " + a.nome, disabled: q <= 0, onclick: function () { setQtd(a, (ST.add[a.id] || 0) - 1); } }, ["−"]),
            h("output", { id: "q-" + a.id, text: String(q) }),
            h("button", { type: "button", "aria-label": "Aumentar " + a.nome, disabled: q >= a.max, onclick: function () { setQtd(a, (ST.add[a.id] || 0) + 1); } }, ["+"])])]));
      });
      box.appendChild(lst);
    }
    // dados
    box.appendChild(h("h4", { class: "sub-tit", text: "Seus dados" }));
    var g = h("div", { class: "form-grade" });
    g.appendChild(campo("Seu nome *", liga(h("input", { type: "text", id: "nome", value: d.nome, autocomplete: "name", maxlength: 80, placeholder: "Como podemos te chamar?" }), "nome")));
    g.appendChild(campo("Data desejada", liga(h("input", { type: "date", id: "data", value: d.data, min: hojeISO() }), "data"), "Deixe em branco se ainda não sabe."));
    if (p.local === "evento") g.appendChild(campo("Local do evento", liga(h("input", { type: "text", id: "local", value: d.local, maxlength: 120, placeholder: "Espaço, bairro ou cidade" }), "local")));
    else if (p.local !== "studio") {
      var op = h("div", { class: "opcoes", role: "radiogroup", "aria-label": "Local" });
      LOCAIS.forEach(function (t) { op.appendChild(h("label", { class: "opcao" }, [h("input", { type: "radio", name: "local", value: t, checked: d.local === t, onchange: function () { ST.d.local = t; salva(); atualizaEnvio(); } }), h("span", { text: t })])); });
      g.appendChild(h("div", { class: "campo" }, [h("span", { class: "rot-campo", text: "Local" }), op]));
    }
    g.appendChild(h("div", { class: "campo cheio" }, [h("label", { for: "obs", text: "Observações (opcional)" }), liga(h("textarea", { id: "obs", maxlength: 400, placeholder: "Cidade, quantidade de pessoas, horário, estilo…" }, [d.obs]), "obs")]));
    box.appendChild(g);
    box.appendChild(h("label", { class: "interruptor", for: "fora" }, [
      h("input", { type: "checkbox", id: "fora", checked: ST.fora, onchange: function (e) { ST.fora = e.target.checked; salva(); renderRes(); atualizaEnvio(); } }),
      h("span", null, [h("b", { text: "É fora de Bragança Paulista e região" }), h("span", { text: "Deslocamento sob consulta (combustível e pedágio), fora do total." })])]));
    // envio
    var envio = h("div", { class: "envio" }, [
      h("div", { class: "envio-total" }, [h("span", { text: "Total estimado" }), h("strong", { id: "envio-total", text: brl(c.total) }), c.pix != null ? h("small", { id: "envio-pix", text: "No PIX à vista: " + brl(c.pix) }) : null]),
      h("a", { class: "btn btn-wa btn-lg envio-btn", id: "envio-btn", href: "#", target: "_blank", rel: "noopener", onclick: enviar }, [icoWa(), "Enviar orçamento pelo WhatsApp"]),
      h("p", { class: "erro-msg", id: "erro-envio", role: "alert", text: ERRO }),
      h("p", { class: "envio-nota" }, ["Abre o WhatsApp da Shofs com o resumo pronto; o envio só acontece quando você tocar em enviar. A prévia não reserva a data: a fotógrafa revisa e salva o evento na própria Agenda Google. Nada é gravado no site. ",
        h("button", { type: "button", class: "link-btn", onclick: function () { if (!valida()) copia(mensagem()); else mostraErro(valida()); } }, ["Copiar resumo"])])]);
    box.appendChild(envio);
    setTimeout(atualizaEnvio, 0);
    return box;
  }
  function icoWa() { var sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sv.setAttribute("class", "ico"); sv.setAttribute("viewBox", "0 0 24 24"); var u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#i-wa"); sv.appendChild(u); return sv; }
  function atualizaEnvio() {
    var a = $("#envio-btn"); if (!a || !pkg()) return;
    a.href = S.waLink(mensagem());
    var c = calc(); var t = $("#envio-total"); if (t) t.textContent = brl(c.total); var px = $("#envio-pix"); if (px && c.pix != null) px.textContent = "No PIX à vista: " + brl(c.pix);
  }
  function mostraErro(t) { ERRO = t; var e = $("#erro-envio"); if (e) e.textContent = t; var n = $("#nome"); if (n && /nome/.test(t)) n.focus(); }
  function enviar(ev) {
    var e = valida(); if (e) { ev.preventDefault(); mostraErro(e); return; }
    atualizaEnvio(); S.toast("Abrindo o WhatsApp da Shofs… é só tocar em enviar.");
    var cq = calc(); // quem pediu cotacao: pacote, total e quantos adicionais (sem nome, telefone ou texto)
    rastro("orc_env", ST.servico, cq ? cq.total : null, { serv: ST.servico, pac: ST.pacote, add: cq ? cq.linhas.length : 0, fora: ST.fora ? 1 : 0 });
    if (window.Rastreio && window.Rastreio.agora) window.Rastreio.agora(); // a pessoa vai sair para o WhatsApp: envia ja
  }
  function copia(texto) {
    rastro("orc_copiar", ST.pacote);
    function alt() { var t = h("textarea", { style: "position:fixed;opacity:0" }, [texto]); document.body.appendChild(t); t.select(); try { document.execCommand("copy"); S.toast("Resumo copiado!"); } catch (e) { } t.remove(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(function () { S.toast("Resumo copiado!"); }, alt); else alt();
  }

  /* mensagem para a fotografa */
  function limpa(t, max) { return String(t || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s{2,}/g, " ").trim().slice(0, max || 200); }
  function dataBR(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return ""; var dias = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]; return m[3] + "/" + m[2] + "/" + m[1] + " (" + dias[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + ")"; }
  function linkPreviaAgenda() {
    if (!ST.d.data) return "";
    var s = svc(), p = pkg(), d = ST.d, proximo = new Date(d.data + "T12:00:00");
    proximo.setDate(proximo.getDate() + 1);
    var fim = proximo.getFullYear() + ("0" + (proximo.getMonth() + 1)).slice(-2) + ("0" + proximo.getDate()).slice(-2);
    var inicio = d.data.replace(/-/g, "");
    var titulo = "PRÉVIA · Confirmar com a fotógrafa · " + (s ? s.nome : "Ensaio") + (p ? " · " + p.nome : "");
    var detalhes = ["Pedido recebido pelo site Shofs Photographer.", "Cliente: " + limpa(d.nome, 80), "Serviço: " + (s ? s.nome : ""), "Pacote: " + (p ? p.nome : ""), "Horário ainda não definido; confirmar com a fotógrafa.", "Esta é apenas uma prévia, não confirma nem reserva a data."].join("\n");
    var local = p && p.local === "studio" ? STUDIO : limpa(d.local, 120);
    return "https://calendar.google.com/calendar/r/eventedit?action=TEMPLATE&dates=" + inicio + "/" + fim + "&text=" + encodeURIComponent(titulo) + "&details=" + encodeURIComponent(detalhes) + (local ? "&location=" + encodeURIComponent(local) : "");
  }
  function mensagem() {
    var s = svc(), p = pkg(), c = calc(), d = ST.d, L = [];
    L.push("Olá, Shofs! 📸 Montei meu orçamento pelo site:", "");
    L.push("*" + s.nome + "* — " + p.nome + " (" + brl(c.pacote) + ")");
    c.linhas.forEach(function (l) { L.push("+ " + l.a.nome + " x" + l.q + " (" + brl(l.sub) + ")"); });
    L.push("*Total estimado: " + brl(c.total) + "*");
    if (c.pix != null) L.push("No PIX à vista: " + brl(c.pix));
    L.push("");
    L.push("Nome: " + (limpa(d.nome, 80) || "-"));
    L.push("Data: " + (d.data ? dataBR(d.data) : "ainda não defini"));
    var loc = p.local === "studio" ? STUDIO : limpa(d.local, 120); if (loc) L.push("Local: " + loc);
    if (ST.fora) L.push("Fora de Bragança Paulista e região (deslocamento a combinar)");
    var obs = limpa(d.obs, 400); if (obs) L.push("Obs.: " + obs);
    L.push("", "Pode me confirmar a disponibilidade? Obrigado(a)!");
    var agenda = linkPreviaAgenda();
    if (agenda) L.push("", "Prévia para a fotógrafa adicionar à Agenda Google (ela pode revisar e salvar):", agenda, "_Horário a combinar. A data só fica reservada após confirmação, contrato e pagamento inicial._");
    L.push("_Valores da tabela " + D.anoTabela + ", sujeitos à confirmação._");
    return L.join("\n");
  }

  function renderNav() {
    var nav = $("#cfg-nav"), n = ST.passo; nav.textContent = "";
    nav.appendChild(n > 1 ? h("button", { type: "button", class: "btn btn-fantasma-escuro", onclick: function () { ir(n - 1); } }, ["Voltar"]) : h("span"));
    if (n === 1 && ST.servico) nav.appendChild(h("button", { type: "button", class: "btn btn-ouro", onclick: function () { ir(2); } }, ["Continuar"]));
    if (n === 2 && pkg()) nav.appendChild(h("button", { type: "button", class: "btn btn-ouro", onclick: function () { ir(3); } }, ["Continuar"]));
  }
  function renderRes() {
    var r = $("#res"), s = svc(), p = pkg(), c = calc(); r.textContent = "";
    r.appendChild(h("p", { class: "res-cab" }, ["Seu orçamento", h("button", { type: "button", class: "res-fechar", onclick: fechaRes }, ["Fechar"])]));
    if (!s) r.appendChild(h("p", { class: "res-vazio", text: "Escolha o tipo de fotografia. O valor aparece aqui a cada escolha." }));
    else {
      r.appendChild(h("p", { class: "res-svc", text: s.nome })); r.appendChild(h("p", { class: "res-pkg", text: p ? p.nome : "Escolha o pacote" }));
      if (c) {
        var ul = h("ul", { class: "res-linhas" }); ul.appendChild(h("li", null, [h("span", { text: "Pacote" }), h("span", { text: brl(c.pacote) })]));
        c.linhas.forEach(function (l) { ul.appendChild(h("li", null, [h("span", { text: l.a.nome + " × " + l.q }), h("span", { text: brl(l.sub) })])); });
        if (ST.fora) ul.appendChild(h("li", { class: "sub" }, [h("span", { text: "Deslocamento" }), h("span", { text: "sob consulta" })]));
        r.appendChild(ul);
        r.appendChild(h("div", { class: "res-total" }, [h("span", { text: "Total estimado" }), h("strong", { text: brl(c.total) })]));
        if (c.pix != null) r.appendChild(h("p", { class: "res-pix", text: "No PIX à vista: " + brl(c.pix) }));
      } else r.appendChild(h("p", { class: "res-vazio", text: "A partir de " + brl(S.menorPreco(s)) + "." }));
    }
    r.appendChild(h("p", { class: "res-nota", text: "Estimativa da tabela " + D.anoTabela + ", sujeita à confirmação de data e condições." }));
    $("#res-bar-total").textContent = c ? brl(c.total) : (s ? "A partir de " + brl(S.menorPreco(s)) : "—");
    atualizaBarra();
  }
  var orcVisivel = false;
  function atualizaBarra() { $("#res-bar").hidden = !(orcVisivel && ST.servico && ST.passo < 3); }
  function fechaRes() { $("#res").classList.remove("aberto"); }
  document.addEventListener("shofs:orc-visivel", function (e) { orcVisivel = e.detail; atualizaBarra(); if (!orcVisivel) fechaRes(); });
  document.addEventListener("shofs:worker-ok", function () { if (ST.passo === 2) render(); });
  $("#res-bar-btn").addEventListener("click", function () { $("#res").classList.add("aberto"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechaRes(); });

  function render() {
    if (ST.passo >= 2 && !ST.servico) ST.passo = 1;
    if (ST.passo === 3 && !pkg()) ST.passo = 2;
    renderPassos();
    var corpo = $("#cfg-corpo"); corpo.textContent = "";
    corpo.appendChild(ST.passo === 1 ? etapa1() : ST.passo === 2 ? etapa2() : etapa3());
    renderNav(); renderRes();
  }

  window.Orcamento = {
    abrir: function (id) { if (id && S.servico(id)) escolheServico(id, true); rolaTopo(); },
    contexto: function () { var s = svc(), p = pkg(); return { servico: s ? s.id : null, servicoNome: s ? s.nome : null, pacote: p ? p.nome : null }; },
    _mensagem: mensagem, _estado: function () { return ST; }, _valida: valida, _calc: calc
  };
  render();
})();
