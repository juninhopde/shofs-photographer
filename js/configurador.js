/* Shofs Photographer — orcamento em 3 etapas: 1 Fotografia > 2 Pacote (+ adicionais) > 3 Seus dados e envio.
   Roda todo no navegador. Precos vem de catalogo.js (gerado dos PDFs). Nada e enviado a servidor: o envio e um link wa.me. */
(function () {
  "use strict";
  var S = window.SHOFS, D = window.DADOS || {}, CAT = window.CATALOGO;
  if (!S || !CAT || !document.getElementById("cfg")) return;
  var $ = S.$, $$ = S.$$, brl = S.brl;
  var KEY = "shofs_orc_v2";
  var STUDIO = "Studio da Shofs (Jardim Europa, Bragança Paulista)";
  var LOCAIS = [STUDIO, "Externo (outro local)", "Ainda não sei"];
  var PASSOS = ["Fotografia", "Pacote", "Seus dados"];

  function h(tag, props, kids) {
    var e = document.createElement(tag);
    if (props) for (var k in props) {
      var v = props[k];
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }

  /* ---------- estado (fica so na aba do navegador) ---------- */
  function novo() {
    return { passo: 1, servico: null, pacote: null, aba: "ensaios", add: {}, fora: false,
      d: { nome: "", whats: "", cidade: "", local: "", data: "", semData: false, obs: "", aceite: false } };
  }
  var ST = novo(), restaurado = false, ERROS = {};
  (function carrega() {
    try {
      var o = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (!o || !o.servico || !S.servico(o.servico)) return;
      var s = S.servico(o.servico), b = novo();
      ST = Object.assign(b, o, { d: Object.assign(b.d, o.d || {}) });
      if (!s.pacotes.some(function (p) { return p.id === ST.pacote; })) ST.pacote = null;
      restaurado = true;
    } catch (e) { /* sem armazenamento: segue normal */ }
  })();
  var saveT;
  function salva() { clearTimeout(saveT); saveT = setTimeout(function () { try { sessionStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } }, 250); }

  function svc() { return ST.servico ? S.servico(ST.servico) : null; }
  function pkg() { var s = svc(); if (!s || !ST.pacote) return null; return s.pacotes.filter(function (p) { return p.id === ST.pacote; })[0] || null; }
  function pixOn() { return !!(D.flags && D.flags.pixAvista && D.flags.pixPercentual > 0); }
  function pixPacote(c) { return Math.round(c * (100 - D.flags.pixPercentual) / 100); }
  function calc() {
    var p = pkg(), s = svc(); if (!p) return null;
    var linhas = [], add = 0;
    (s.adicionais || []).forEach(function (a) { var q = ST.add[a.id] || 0; if (q > 0) { add += q * a.precoCentavos; linhas.push({ a: a, q: q, sub: q * a.precoCentavos }); } });
    return { pacote: p.precoCentavos, linhas: linhas, add: add, total: p.precoCentavos + add, pix: pixOn() ? pixPacote(p.precoCentavos) + add : null };
  }

  /* ---------- validacao ---------- */
  function digitos(t) { return String(t || "").replace(/\D/g, ""); }
  function fmtTel(t) {
    var d = digitos(t).slice(0, 11);
    if (d.length <= 2) return d ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  function hojeISO() { var n = new Date(); return n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); }
  function valida() {
    var e = {}, d = ST.d, p = pkg(), dg = digitos(d.whats);
    if (d.nome.trim().length < 2) e.nome = "Informe o seu nome.";
    if (dg.length < 10 || dg.length > 11 || (dg.length === 11 && dg[2] !== "9")) e.whats = "Informe um WhatsApp válido com DDD, como (11) 99999-9999.";
    if (d.cidade.trim().length < 2) e.cidade = "Informe a sua cidade.";
    if (p && p.local !== "studio" && !d.local.trim()) e.local = p.local === "evento" ? "Informe o local do evento (pode ser “ainda não definido”)." : "Escolha uma opção de local.";
    if (!d.semData) { if (!d.data) e.data = "Informe a data desejada ou marque que ainda não definiu."; else if (d.data < hojeISO()) e.data = "A data precisa ser a partir de hoje."; }
    if (!d.aceite) e.aceite = "É preciso concordar com o uso das informações para montar a mensagem.";
    return e;
  }

  /* ---------- navegacao ---------- */
  function podeIr(n) { return n === 1 || (n === 2 && !!ST.servico) || (n === 3 && !!pkg()); }
  function ir(n) { if (!podeIr(n)) return; ST.passo = n; render(); salva(); rolaTopo(); }
  function rolaTopo() {
    var r = $("#cfg").getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.5) window.scrollTo({ top: window.scrollY + r.top - 84, behavior: "smooth" });
    setTimeout(function () { try { $("#cfg-corpo").focus({ preventScroll: true }); } catch (e) { } }, 350);
  }
  function anuncia(t) {
    var a = $("#cfg-anuncio") || (function () { var n = h("div", { id: "cfg-anuncio", class: "sr", role: "status", "aria-live": "polite" }); document.body.appendChild(n); return n; })();
    a.textContent = ""; setTimeout(function () { a.textContent = t; }, 30);
  }
  function renderPassos() {
    var ol = $("#passos"); ol.textContent = "";
    PASSOS.forEach(function (nome, i) {
      var n = i + 1, feito = n < ST.passo && podeIr(n + 1);
      ol.appendChild(h("li", { class: "passo" + (ST.passo === n ? " ativo" : "") + (feito ? " feito" : "") + (!podeIr(n) ? " bloq" : "") }, [
        h("button", { type: "button", class: "passo-b", "aria-current": ST.passo === n ? "step" : false, "aria-disabled": podeIr(n) ? false : "true", onclick: function () { if (podeIr(n)) ir(n); else anuncia("Complete a etapa anterior para continuar."); } },
          [h("span", { class: "passo-n", text: feito ? "✓" : String(n) }), h("span", { class: "passo-t", text: nome })])]));
    });
  }

  /* ---------- etapa 1: fotografia ---------- */
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
  function lista(aba) { return CAT.servicos.filter(function (s) { return s.categoria === aba && (s.id !== "natal" || (D.flags && D.flags.natalAtivo)); }); }
  function etapa1() {
    var box = h("div", null, [h("h3", { class: "cfg-tit", text: "O que você deseja fotografar?" }), h("p", { class: "cfg-sub", text: "Toque em uma opção para ver os pacotes." })]);
    var abas = h("div", { class: "abas", role: "tablist", "aria-label": "Tipos de serviço" });
    CAT.categorias.forEach(function (c) {
      if (!lista(c.id).length) return;
      abas.appendChild(h("button", { type: "button", role: "tab", class: "aba", "aria-selected": ST.aba === c.id ? "true" : "false", onclick: function () { ST.aba = c.id; salva(); render(); } }, [c.nome]));
    });
    box.appendChild(abas);
    var grade = h("div", { class: "svc-grade" });
    lista(ST.aba).forEach(function (s) {
      var cp = S.capa(s.id), card = h("button", { type: "button", class: "svc", "aria-pressed": ST.servico === s.id ? "true" : "false", onclick: function () { escolheServico(s.id); } });
      if (cp) { var im = h("img", { class: "svc-img", src: S.foto(cp.m || cp.f), alt: "", loading: "lazy", decoding: "async" }); if (cp.pos) im.style.objectPosition = cp.pos; card.appendChild(im); } else card.appendChild(h("span", { class: "svc-semfoto" }));
      if (s.sazonal) card.appendChild(h("span", { class: "svc-tag", text: "Edição de Natal" }));
      var ck = h("span", { class: "svc-check" }); ck.innerHTML = CHECK; card.appendChild(ck);
      card.appendChild(h("span", { class: "svc-info" }, [h("span", { class: "svc-nome", text: s.nome }), h("span", { class: "svc-desc", text: s.descricao }), h("span", { class: "svc-preco", text: "A partir de " + brl(S.menorPreco(s)) })]));
      grade.appendChild(card);
    });
    box.appendChild(grade);
    return box;
  }
  function escolheServico(id, semIr) {
    var s = S.servico(id); if (!s) return;
    if (ST.servico !== id) { ST.servico = id; ST.pacote = null; ST.add = {}; ST.d.local = ""; }
    ST.aba = s.categoria;
    if (semIr) { ST.passo = 2; render(); salva(); } else ir(2);
  }

  /* ---------- etapa 2: pacote + adicionais ---------- */
  function etapa2() {
    var s = svc(), box = h("div", null, [h("h3", { class: "cfg-tit", text: s.nome }), h("p", { class: "cfg-sub", text: "Escolha o pacote. Valores da tabela " + D.anoTabela + "." })]);
    var grade = h("div", { class: "pkg-grade" });
    s.pacotes.forEach(function (p, i) {
      var sel = ST.pacote === p.id, ul = h("ul", { class: "pkg-itens" });
      p.itens.forEach(function (t) { ul.appendChild(h("li", { text: t })); });
      grade.appendChild(h("article", { class: "pkg" + (sel ? " sel" : ""), "data-id": p.id }, [
        i === 0 && s.pacotes.length > 2 ? h("span", { class: "pkg-tag", text: "Pacote mais completo" }) : null,
        h("h4", { class: "pkg-nome", text: p.nome }),
        h("p", { class: "pkg-preco" }, [brl(p.precoCentavos)]),
        h("p", { class: "pkg-pix", text: pixOn() ? "No PIX à vista: " + brl(pixPacote(p.precoCentavos)) : "" }),
        ul,
        h("button", { type: "button", class: "btn btn-escuro pkg-btn", "aria-pressed": sel ? "true" : "false", onclick: function () { escolhePacote(p.id); } }, [sel ? "Escolhido ✓" : "Escolher"])
      ]));
    });
    box.appendChild(grade);
    var pdf = S.pdf(s.id);
    if (pdf) {
      var mb = pdf.bytes ? " · " + (pdf.bytes / 1048576).toFixed(1).replace(".", ",") + " MB" : "";
      var a = h("a", { class: "pdf-link", href: pdf.url, target: "_blank", rel: "noopener" }); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h9l5 5v15H6zm8 1.5V8h4.5zM8 13v2h8v-2zm0 3.5v2h5v-2z"/></svg>';
      a.appendChild(document.createTextNode("Ver a proposta completa em PDF" + mb)); box.appendChild(a);
    }
    // adicionais (opcionais)
    if ((s.adicionais || []).length) {
      box.appendChild(h("h4", { class: "sub-tit", text: "Adicionais (opcional)" }));
      var lst = h("div", { class: "add-lista" });
      s.adicionais.forEach(function (a) {
        var q = ST.add[a.id] || 0;
        var out = h("output", { id: "q-" + a.id, "aria-live": "polite", text: String(q) });
        lst.appendChild(h("div", { class: "add" + (q > 0 ? " on" : ""), id: "add-" + a.id }, [
          h("div", null, [h("span", { class: "add-nome", text: a.nome }), h("span", { class: "add-preco", text: brl(a.precoCentavos) + (a.unidade === "hora" ? " por hora" : a.unidade === "foto" ? " por foto" : " cada") })]),
          h("div", { class: "stepper", role: "group", "aria-label": "Quantidade de " + a.nome }, [
            h("button", { type: "button", "aria-label": "Diminuir " + a.nome, disabled: q <= 0, onclick: function () { setQtd(a, (ST.add[a.id] || 0) - 1); } }, ["−"]), out,
            h("button", { type: "button", "aria-label": "Aumentar " + a.nome, disabled: q >= a.max, onclick: function () { setQtd(a, (ST.add[a.id] || 0) + 1); } }, ["+"])])]));
      });
      box.appendChild(lst);
      if (s.adicionais.some(function (a) { return a.id === "foto-extra"; })) box.appendChild(h("p", { class: "add-obs", text: "Para muitas fotos extras, a Shofs combina uma condição especial." }));
    }
    box.appendChild(h("label", { class: "interruptor", for: "fora" }, [
      h("input", { type: "checkbox", id: "fora", checked: ST.fora, onchange: function (e) { ST.fora = e.target.checked; salva(); renderRes(); } }),
      h("span", null, [h("b", { text: "Meu local é fora de Bragança Paulista e região" }), h("span", { text: "O deslocamento fica sob consulta (taxa de combustível e pedágio, combinada com a Shofs) e não entra no total." })])]));
    return box;
  }
  function escolhePacote(id) {
    ST.pacote = id; var p = pkg();
    if (p.local === "studio") ST.d.local = STUDIO; else if (LOCAIS.indexOf(ST.d.local) < 0 && p.local !== "evento") ST.d.local = ""; else if (p.local === "evento" && LOCAIS.indexOf(ST.d.local) >= 0) ST.d.local = "";
    $$(".pkg").forEach(function (c) {
      var on = c.dataset.id === id; c.classList.toggle("sel", on);
      var b = $(".pkg-btn", c); b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? "Escolhido ✓" : "Escolher";
    });
    salva(); renderNav(); renderRes(); renderPassos(); anuncia("Pacote " + p.nome + " selecionado. Total estimado " + brl(calc().total) + ".");
  }
  function setQtd(a, n) {
    n = Math.max(0, Math.min(a.max, n)); ST.add[a.id] = n;
    var row = $("#add-" + a.id); if (row) { row.classList.toggle("on", n > 0); $("#q-" + a.id).textContent = String(n); var bs = $$("button", row); bs[0].disabled = n <= 0; bs[1].disabled = n >= a.max; }
    salva(); renderRes();
  }

  /* ---------- etapa 3: dados e envio ---------- */
  function campo(id, rotulo, obrig, controle, dica) {
    return h("div", { class: "campo" + (ERROS[id] ? " erro" : ""), id: "c-" + id }, [
      h("label", { for: id }, [rotulo, obrig ? h("em", { text: " *" }) : null]), controle,
      dica ? h("p", { class: "dica", text: dica }) : null, h("p", { class: "erro-msg", id: "e-" + id, text: ERROS[id] || "" })]);
  }
  function limpaErro(k) { delete ERROS[k]; var c = $("#c-" + k); if (c) { c.classList.remove("erro"); $("#e-" + k).textContent = ""; } }
  function liga(input, key, fmt) {
    input.addEventListener("input", function () {
      var v = input.type === "checkbox" ? input.checked : input.value; if (fmt) { v = fmt(v); input.value = v; }
      ST.d[key] = v; limpaErro(key); salva();
    });
    return input;
  }
  function etapa3() {
    var p = pkg(), d = ST.d, box = h("form", { novalidate: true, onsubmit: function (e) { e.preventDefault(); enviar(); } });
    box.appendChild(h("h3", { class: "cfg-tit", text: "Quase lá! Seus dados" }));
    box.appendChild(h("p", { class: "cfg-sub", text: "Só o necessário para a Shofs preparar o seu atendimento. Campos com * são obrigatórios." }));
    var g = h("div", { class: "form-grade" });
    g.appendChild(campo("nome", "Seu nome", true, liga(h("input", { type: "text", id: "nome", value: d.nome, autocomplete: "name", maxlength: 80 }), "nome")));
    g.appendChild(campo("whats", "Seu WhatsApp", true, liga(h("input", { type: "tel", id: "whats", value: fmtTel(d.whats), autocomplete: "tel-national", inputmode: "numeric", placeholder: "(11) 99999-9999", maxlength: 16 }), "whats", fmtTel)));
    g.appendChild(campo("cidade", "Sua cidade", true, liga(h("input", { type: "text", id: "cidade", value: d.cidade, autocomplete: "address-level2", maxlength: 60 }), "cidade")));
    if (p.local === "studio") { ST.d.local = STUDIO; g.appendChild(h("div", { class: "campo" }, [h("label", { text: "Local" }), h("p", { class: "dica", text: "Este pacote é feito em studio: " + STUDIO + "." })])); }
    else if (p.local === "evento") g.appendChild(campo("local", "Local do evento", true, liga(h("input", { type: "text", id: "local", value: d.local, maxlength: 120, placeholder: "Nome do espaço ou bairro" }), "local")));
    else {
      var op = h("div", { class: "opcoes", role: "radiogroup" });
      LOCAIS.forEach(function (t) { op.appendChild(h("label", { class: "opcao" }, [h("input", { type: "radio", name: "local", value: t, checked: d.local === t, onchange: function () { ST.d.local = t; limpaErro("local"); salva(); } }), h("span", { text: t })])); });
      g.appendChild(h("div", { class: "campo" + (ERROS.local ? " erro" : ""), id: "c-local" }, [h("fieldset", null, [h("legend", null, ["Local desejado", h("em", { text: " *" })]), op]), h("p", { class: "erro-msg", id: "e-local", text: ERROS.local || "" })]));
    }
    var inData = liga(h("input", { type: "date", id: "data", value: d.data, min: hojeISO(), disabled: d.semData }), "data");
    var sem = h("label", { class: "opcao" }, [h("input", { type: "checkbox", checked: d.semData, onchange: function (e) { ST.d.semData = e.target.checked; inData.disabled = e.target.checked; if (e.target.checked) { ST.d.data = ""; inData.value = ""; } limpaErro("data"); salva(); } }), h("span", { text: "Ainda não defini a data" })]);
    var cd = campo("data", "Data desejada", true, inData, "A data só fica reservada com o contrato fechado e o pagamento inicial.");
    cd.insertBefore(h("div", { class: "opcoes", style: "margin-top:8px" }, [sem]), $(".dica", cd)); g.appendChild(cd);
    g.appendChild(h("div", { class: "campo cheio" }, [h("label", { for: "obs", text: "Observações (opcional)" }), liga(h("textarea", { id: "obs", maxlength: 400, placeholder: "Quantidade de pessoas, estilo, horário ideal, o que for importante…" }, [d.obs]), "obs")]));
    g.appendChild(h("div", { class: "campo cheio" + (ERROS.aceite ? " erro" : ""), id: "c-aceite" }, [
      h("label", { class: "aceite", for: "aceite" }, [liga(h("input", { type: "checkbox", id: "aceite", checked: d.aceite }), "aceite"),
        h("span", null, ["Concordo em usar estas informações para montar a mensagem enviada ao WhatsApp da Shofs. Elas não são gravadas em servidor. ", h("button", { type: "button", class: "link-btn", onclick: function () { S.abreDialogo($("#dlg-priv")); } }, ["Saiba mais"])])]),
      h("p", { class: "erro-msg", id: "e-aceite", text: ERROS.aceite || "" })]));
    box.appendChild(g);
    return box;
  }

  /* ---------- mensagem do WhatsApp ---------- */
  function limpa(t, max) { return String(t || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/[\r\n]+/g, " ").replace(/\s{2,}/g, " ").trim().slice(0, max || 200); }
  function dataBR(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return "";
    var dias = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
    return m[3] + "/" + m[2] + "/" + m[1] + " (" + dias[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + ")";
  }
  function mensagem() {
    var s = svc(), p = pkg(), c = calc(), d = ST.d, M = D.mensagem || {}, L = [];
    L.push(M.abertura, "", "*DADOS DO CLIENTE*", "Nome: " + limpa(d.nome, 80), "WhatsApp: " + fmtTel(d.whats), "Cidade: " + limpa(d.cidade, 60), "");
    L.push("*MEU PROJETO*", "Tipo de fotografia: " + s.nome, "Pacote escolhido: " + p.nome);
    L.push("Local desejado: " + (p.local === "studio" ? STUDIO : limpa(d.local, 120)));
    L.push("Data pretendida: " + (d.semData ? "ainda não defini" : dataBR(d.data)));
    L.push("", "*ADICIONAIS*");
    if (c.linhas.length) c.linhas.forEach(function (l) { L.push("- " + l.a.nome + " x" + l.q + " (" + brl(l.sub) + ")"); }); else L.push("Nenhum");
    if (ST.fora) L.push("Local fora de Bragança Paulista e região: deslocamento sob consulta");
    L.push("", "*INVESTIMENTO ESTIMADO*", "Valor do pacote: " + brl(c.pacote), "Adicionais: " + brl(c.add), "Total estimado: " + brl(c.total));
    if (c.pix != null) L.push("No PIX à vista: " + brl(c.pix) + " (" + D.flags.pixPercentual + "% de desconto no valor do pacote)");
    L.push("_Valores da tabela " + D.anoTabela + ", sujeitos à confirmação._");
    var obs = limpa(d.obs, 400); if (obs) L.push("", "*OBSERVAÇÕES*", obs);
    L.push("", M.fechamento);
    return L.join("\n");
  }
  function copia(texto, aviso) {
    function alt() { var t = h("textarea", { style: "position:fixed;opacity:0" }, [texto]); document.body.appendChild(t); t.select(); try { document.execCommand("copy"); S.toast(aviso); } catch (e) { S.toast("Não consegui copiar. Selecione o texto e copie."); } t.remove(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(function () { S.toast(aviso); }, alt); else alt();
  }
  /* true se os dados estao completos; se nao, mostra os erros no formulario e leva o foco ao primeiro */
  function confere() {
    ERROS = valida(); var chaves = Object.keys(ERROS);
    if (!chaves.length && pkg()) return true;
    render();
    var k = ["nome", "whats", "cidade", "local", "data", "aceite"].filter(function (x) { return ERROS[x]; })[0], alvo = $("#c-" + k);
    if (alvo) { alvo.scrollIntoView({ behavior: "smooth", block: "center" }); var i = $("input,textarea", alvo); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 300); }
    anuncia("Faltam informações: " + chaves.map(function (x) { return ERROS[x]; }).join(" "));
    return false;
  }
  function enviar() {
    if (!confere()) return;
    var dlg = $("#dlg-enviar"), msg = mensagem(), a = $("#dlg-abrir");
    a.href = S.waLink(msg); $("#dlg-status").textContent = "";
    a.onclick = function () { $("#dlg-status").textContent = "Abrimos o WhatsApp em outra aba. Se não abriu, toque de novo em “Abrir o WhatsApp” ou copie o resumo e cole na conversa."; };
    $("#dlg-copiar").onclick = function () { copia(msg, "Resumo copiado! Cole no WhatsApp da Shofs."); $("#dlg-status").textContent = "Resumo copiado. Abra o WhatsApp da Shofs e cole a mensagem."; };
    $("#dlg-fechar").onclick = function () { S.fechaDialogo(dlg); };
    S.abreDialogo(dlg);
  }

  /* ---------- barra de navegacao e resumo ---------- */
  function renderNav() {
    var nav = $("#cfg-nav"), n = ST.passo; nav.textContent = "";
    nav.appendChild(n > 1 ? h("button", { type: "button", class: "btn btn-fantasma-escuro", onclick: function () { ir(n - 1); } }, ["Voltar"]) : h("span"));
    if (n === 1) { if (!ST.servico) nav.appendChild(h("span", { class: "dica", text: "Escolha uma opção acima." })); else nav.appendChild(h("button", { type: "button", class: "btn btn-ouro", onclick: function () { ir(2); } }, ["Continuar"])); }
    if (n === 2) { nav.appendChild(h("span", { class: "dica", text: pkg() ? "" : "Escolha um pacote para continuar." })); nav.appendChild(h("button", { type: "button", class: "btn btn-ouro", disabled: !pkg(), onclick: function () { ir(3); } }, ["Continuar"])); }
    if (n === 3) {
      nav.appendChild(h("button", { type: "button", class: "link-btn", onclick: function () { if (confere()) copia(mensagem(), "Resumo copiado! Cole no WhatsApp da Shofs."); } }, ["Copiar resumo"]));
      nav.appendChild(h("button", { type: "button", class: "btn btn-wa btn-lg", onclick: enviar }, ["Enviar pelo WhatsApp"]));
    }
  }
  function renderRes() {
    var r = $("#res"), s = svc(), p = pkg(), c = calc(); r.textContent = "";
    r.appendChild(h("p", { class: "res-cab" }, ["Seu orçamento", h("button", { type: "button", class: "res-fechar", onclick: fechaRes }, ["Fechar"])]));
    if (!s) r.appendChild(h("p", { class: "res-vazio", text: "Escolha o tipo de fotografia para começar. O valor vai sendo atualizado aqui a cada escolha." }));
    else {
      r.appendChild(h("p", { class: "res-svc", text: s.nome })); r.appendChild(h("p", { class: "res-pkg", text: p ? p.nome : "Escolha o pacote" }));
      if (c) {
        var ul = h("ul", { class: "res-linhas" }); ul.appendChild(h("li", null, [h("span", { text: "Pacote" }), h("span", { text: brl(c.pacote) })]));
        c.linhas.forEach(function (l) { ul.appendChild(h("li", null, [h("span", { text: l.a.nome + " × " + l.q }), h("span", { text: brl(l.sub) })])); });
        if (ST.fora) ul.appendChild(h("li", { class: "sub" }, [h("span", { text: "Deslocamento" }), h("span", { text: "sob consulta" })]));
        r.appendChild(ul);
        r.appendChild(h("div", { class: "res-total" }, [h("span", { text: "Total estimado" }), h("strong", { text: brl(c.total) })]));
        if (c.pix != null) r.appendChild(h("p", { class: "res-pix", text: "No PIX à vista: " + brl(c.pix) }));
      } else r.appendChild(h("p", { class: "res-vazio", text: "A partir de " + brl(S.menorPreco(s)) + ". Escolha um pacote para ver o total." }));
    }
    r.appendChild(h("p", { class: "res-nota", text: "Estimativa com os valores da tabela " + D.anoTabela + ", sujeita à confirmação de disponibilidade e condições." }));
    $("#res-bar-total").textContent = c ? brl(c.total) : (s ? "A partir de " + brl(S.menorPreco(s)) : "—");
    atualizaBarra();
  }
  var orcVisivel = false;
  function atualizaBarra() { $("#res-bar").hidden = !(orcVisivel && ST.servico); }
  function fechaRes() { $("#res").classList.remove("aberto"); }
  document.addEventListener("shofs:orc-visivel", function (e) { orcVisivel = e.detail; atualizaBarra(); if (!orcVisivel) fechaRes(); });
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
  if (restaurado) setTimeout(function () { S.toast("Retomamos o seu orçamento de onde você parou."); }, 600);
})();
