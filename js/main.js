/* Shofs Photographer — comportamento geral do site (portfolio, hero, FAQ, menu). Sem dependencias. */
(function () {
  "use strict";
  var D = window.DADOS || {};
  var CAT = window.CATALOGO || { servicos: [], categorias: [] };
  var FOTOS = window.FOTOS || {};
  var PDFS = window.PDFS || {};

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function brl(c) { return (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function reduzido() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function foto(nome) { return (FOTOS.base || "assets/fotos/") + nome; }

  /* utilidades compartilhadas com configurador e Luma */
  var S = window.SHOFS = {
    brl: brl, el: el, $: $, $$: $$,
    servico: function (id) { for (var i = 0; i < CAT.servicos.length; i++) if (CAT.servicos[i].id === id) return CAT.servicos[i]; return null; },
    capa: function (id) { return (FOTOS.capas && FOTOS.capas[id]) || null; },
    foto: foto,
    pdf: function (id) { var p = PDFS[id]; return p && D.pdfBase && D._workerOk ? { url: (D.pdfBase || "") + p.url, bytes: p.bytes } : null; },
    waLink: function (texto) { return "https://wa.me/" + D.whatsapp + (texto ? "?text=" + encodeURIComponent(texto) : ""); },
    igLink: function () { return "https://www.instagram.com/" + D.instagram + "/"; },
    toast: function (msg) {
      var t = $("#toast") || (function () { var n = el("div", "toast"); n.id = "toast"; n.setAttribute("role", "status"); document.body.appendChild(n); return n; })();
      t.textContent = msg; t.classList.add("on");
      clearTimeout(S._tt); S._tt = setTimeout(function () { t.classList.remove("on"); }, 3200);
    },
    adicionalPreco: function (adicionalId) {
      for (var i = 0; i < CAT.servicos.length; i++) {
        var ad = CAT.servicos[i].adicionais || [];
        for (var j = 0; j < ad.length; j++) if (ad[j].id === adicionalId) return ad[j].precoCentavos;
      }
      return null;
    },
    menorPreco: function (svc) { var m = Infinity; svc.pacotes.forEach(function (p) { if (p.precoCentavos < m) m = p.precoCentavos; }); return m; },
    esc: function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  };


  /* ---------- Worker (Luma com IA e PDFs): sonda uma vez; sem resposta, o site segue so com o FAQ local ---------- */
  D._workerOk = false;
  if (D.chat && D.chat.api) {
    // POST simples sem dados: o Worker responde 400 (mensagem obrigatoria) com CORS liberado so se estiver no ar e se esta origem for permitida.
    // Nao envia nada de pessoas e nao conta no limite de uso (a validacao vem antes dos contadores).
    fetch(D.chat.api.replace(/\/$/, "") + "/api/site/chat", { method: "POST", headers: { "content-type": "text/plain" }, body: "{}", credentials: "omit", mode: "cors" })
      .then(function (r) { D._workerOk = r.status === 400; if (D._workerOk) document.dispatchEvent(new Event("shofs:worker-ok")); })
      .catch(function () { D._workerOk = false; });
  }

  /* ---------- textos vindos de dados.js ---------- */
  $$("[data-wa]").forEach(function (a) { a.href = S.waLink(D.mensagem && D.mensagem.geral); });
  $$("[data-ig]").forEach(function (a) { a.href = S.igLink(); });
  var ig = $("#ig-arroba"); if (ig) ig.textContent = "@" + D.instagram;
  var rw = $("#rod-wa"); if (rw) rw.textContent = D.whatsappExibicao;
  var rl = $("#rod-local"); if (rl) rl.textContent = D.localExibicao;
  $$(".prazo, #prazo-hero").forEach(function (e) { e.textContent = D.prazoEntrega; });
  $$(".ano-tabela").forEach(function (e) { e.textContent = D.anoTabela; });
  var ano = $("#ano"); if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- hero: troca suave de fotos ---------- */
  function montaCarrossel(host, itens, intervalo) {
    if (!host || !itens || !itens.length) return;
    var celular = window.matchMedia && window.matchMedia("(max-width: 700px)").matches;
    if (celular && host.id === "hero-bg") itens = itens.slice(0, 1);
    var imgs = itens.map(function (it, i) {
      var im = new Image(); im.alt = ""; im.decoding = "async";
      if (i > 0) im.loading = "lazy"; else im.fetchPriority = "high";
      im.src = foto(celular && it.m ? it.m : it.f); im.style.objectPosition = it.pos || "50% 40%";
      host.appendChild(im); return im;
    });
    var atual = 0; imgs[0].classList.add("on");
    if (imgs.length < 2 || reduzido()) return;
    setInterval(function () {
      imgs[atual].classList.remove("on"); atual = (atual + 1) % imgs.length; imgs[atual].classList.add("on");
    }, intervalo || 7000);
  }
  montaCarrossel($("#hero-bg"), FOTOS.hero || [], 8500);
  montaCarrossel($("#final-bg"), (FOTOS.final || FOTOS.hero || []).slice(0, 1));

  /* ---------- sobre ---------- */
  (function () {
    var r = FOTOS.retrato; var ph = $("#sobre-foto .foto-ph");
    if (!r || !ph) return;
    var im = new Image(); im.src = foto(r.f); im.alt = r.alt || "Retrato de Shofs Piskorski"; im.loading = "lazy"; im.decoding = "async";
    im.style.objectPosition = r.pos || "50% 30%";
    ph.replaceWith(im);
  })();

  /* ---------- portfolio ---------- */
  var galeria = $("#galeria"), filtros = $("#filtros");
  var itens = (FOTOS.galeria || []).filter(function (g) { return !g.sensivel; });
  var visiveis = [];
  function montaGaleria() {
    if (!galeria) return;
    if (!itens.length) { $("#portfolio").hidden = true; return; }
    var nomes = {}; (FOTOS.categorias || []).forEach(function (c) { nomes[c.id] = c.nome; });
    itens.forEach(function (g, i) {
      var b = el("button", "g-item"); b.type = "button"; b.dataset.cat = g.cat; b.dataset.i = i;
      b.setAttribute("aria-label", "Ampliar foto: " + (g.alt || "portfólio"));
      var im = new Image(); im.src = foto(g.m || g.f); im.alt = g.alt || ""; im.loading = "lazy"; im.decoding = "async";
      if (g.mw && g.mh) { im.width = g.mw; im.height = g.mh; }
      b.appendChild(im);
      var etiqueta = el("span", "g-legenda");
      etiqueta.appendChild(el("span", "g-legenda-cat", nomes[g.cat] || "Portfólio"));
      etiqueta.appendChild(el("span", "g-legenda-acao", "Ver fotografia"));
      b.appendChild(etiqueta); galeria.appendChild(b);
    });
    var presentes = []; itens.forEach(function (g) { if (presentes.indexOf(g.cat) < 0) presentes.push(g.cat); });
    var ordem = (FOTOS.categorias || []).map(function (c) { return c.id; }).filter(function (id) { return presentes.indexOf(id) >= 0; });
    if (ordem.length > 1) {
      [["todos", "Todos"]].concat(ordem.map(function (id) { return [id, nomes[id]]; })).forEach(function (p, k) {
        var c = el("button", "chip", p[1]); c.type = "button"; c.dataset.f = p[0]; c.setAttribute("aria-pressed", k === 0 ? "true" : "false");
        c.addEventListener("click", function () { filtra(p[0]); });
        filtros.appendChild(c);
      });
    }
    var mais = el("button", "btn btn-fantasma-escuro", "Ver mais fotos"); mais.type = "button"; mais.id = "g-mais";
    mais.addEventListener("click", function () { limite += PASSO_G; aplica(); });
    var fim = $(".portfolio-fim"); if (fim) fim.insertBefore(mais, fim.firstChild);
    galeria.addEventListener("click", function (ev) {
      var b = ev.target.closest(".g-item"); if (!b) return;
      abreLb(visiveis.indexOf(Number(b.dataset.i)));
    });
    aplica();
  }
  /* mostra 16 fotos por vez (a pagina nao vira uma rolagem interminavel e o visitante chega ao orcamento) */
  var PASSO_G = 16, limite = PASSO_G, filtroAtual = "todos";
  function aplica() {
    visiveis = []; var total = 0;
    $$(".g-item", galeria).forEach(function (b) {
      var ok = filtroAtual === "todos" || b.dataset.cat === filtroAtual;
      if (ok) total++;
      var mostra = ok && visiveis.length < limite;
      b.classList.toggle("oculto", !mostra); if (mostra) visiveis.push(Number(b.dataset.i));
    });
    var mais = $("#g-mais"); if (mais) mais.hidden = total <= limite;
  }
  function filtra(f) {
    $$(".chip", filtros).forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.f === f ? "true" : "false"); });
    filtroAtual = f; limite = PASSO_G; aplica();
  }
  montaGaleria();

  /* ---------- lightbox ---------- */
  var lb = $("#lb"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), lbPos = -1, lastFocus = null;
  function mostraLb() {
    var g = itens[visiveis[lbPos]]; if (!g) return;
    lbImg.src = foto(g.f); lbImg.alt = g.alt || ""; lbCap.textContent = g.alt || "";
    var numero = $("#lb-count"); if (numero) numero.textContent = String(lbPos + 1).padStart(2, "0") + " / " + String(visiveis.length).padStart(2, "0");
    var stage = $(".lb-stage", lb); if (stage) { stage.dataset.cat = g.cat || ""; stage.style.setProperty("--lb-photo", "url(\"" + foto(g.f).replace(/[\"\\]/g, "\\$&") + "\")"); }
    var vizinho = itens[visiveis[(lbPos + 1) % visiveis.length]]; if (vizinho) { var pre = new Image(); pre.src = foto(vizinho.f); }
  }
  function abreLb(pos) {
    if (pos < 0) return; lbPos = pos; lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; mostraLb(); $("#lb-x").focus();
  }
  function fechaLb() { lb.hidden = true; document.body.style.overflow = ""; lbImg.removeAttribute("src"); if (lastFocus) lastFocus.focus(); }
  function passa(d) { if (!visiveis.length) return; lbPos = (lbPos + d + visiveis.length) % visiveis.length; mostraLb(); }
  if (lb) {
    $("#lb-x").addEventListener("click", fechaLb);
    $("#lb-ant").addEventListener("click", function () { passa(-1); });
    $("#lb-prox").addEventListener("click", function () { passa(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) fechaLb(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") fechaLb(); else if (e.key === "ArrowLeft") passa(-1); else if (e.key === "ArrowRight") passa(1);
    });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) passa(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
  }

  /* ---------- FAQ ---------- */
  (function () {
    var host = $("#faq"); if (!host) return;
    var foto1 = S.adicionalPreco("foto-extra"), hora = S.adicionalPreco("hora-extra");
    function sub(t) {
      return t.replace("{prazo}", D.prazoEntrega).replace("{ano}", D.anoTabela)
        .replace("{foto_extra}", foto1 != null ? brl(foto1) : "o valor combinado com a Shofs")
        .replace("{hora_extra}", hora != null ? brl(hora) : "o valor combinado com a Shofs");
    }
    S.faqTexto = sub;
    (D.faq || []).filter(function (f) { return f.top; }).forEach(function (f) {
      var d = el("details"); var s = el("summary", null, f.q); var p = el("p", null, sub(f.a));
      d.appendChild(s); d.appendChild(p); host.appendChild(d);
    });
    var bt = $("#abrir-luma-faq"); if (bt) bt.addEventListener("click", function () { if (window.Luma) window.Luma.abrir(); });
  })();

  /* ---------- menu, topo, ancoras ---------- */
  var topo = $("#topo"), burger = $("#burger"), menu = $("#menu");
  function onScroll() { topo.classList.toggle("solido", window.scrollY > 40 || menu.classList.contains("aberto")); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function menuToggle(abrir) {
    menu.classList.toggle("aberto", abrir); burger.setAttribute("aria-expanded", abrir ? "true" : "false");
    burger.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu"); menu.setAttribute("aria-hidden", abrir ? "false" : "true");
    document.body.style.overflow = abrir ? "hidden" : ""; onScroll();
  }
  if (burger) {
    burger.addEventListener("click", function () { menuToggle(!menu.classList.contains("aberto")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menuToggle(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) menuToggle(false); });
  }
  var secs = ["portfolio", "orcamento", "sobre", "duvidas"].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$(".nav a").forEach(function (a) { a.classList.toggle("ativo", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach(function (s) { io.observe(s); });

    /* revelar ao rolar */
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("vis"); rv.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".rv").forEach(function (e) { rv.observe(e); });

    /* barra fixa do celular some enquanto o configurador esta na tela (a barra de resumo assume) */
    var barra = $("#barra-fixa"), orc = $("#orcamento");
    if (barra && orc) {
      new IntersectionObserver(function (es) {
        var vis = es[0].isIntersecting; document.body.classList.toggle("orc-visivel", vis); barra.classList.toggle("oculta", vis);
        document.dispatchEvent(new CustomEvent("shofs:orc-visivel", { detail: vis }));
      }, { threshold: 0.12 }).observe(orc);
    }
  } else {
    $$(".rv").forEach(function (e) { e.classList.add("vis"); });
  }

  /* botoes que abrem o configurador ja num servico */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-servico]");
    if (b && window.Orcamento) { e.preventDefault(); window.Orcamento.abrir(b.dataset.servico); }
  });

  /* privacidade */
  var priv = $("#dlg-priv");
  function abre(d) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
  function fecha(d) { if (d.close) d.close(); else d.removeAttribute("open"); }
  var ap = $("#abrir-priv"); if (ap && priv) ap.addEventListener("click", function () { abre(priv); });
  var fp = $("#dlg-priv-fechar"); if (fp && priv) fp.addEventListener("click", function () { fecha(priv); });
  S.abreDialogo = abre; S.fechaDialogo = fecha;
})();
