/* Camada cinematografica (so apresentacao). Nao toca em links, botoes, formularios, textos, dados nem integracoes:
   so adiciona classes de estilo, uma faixa decorativa com foto do proprio portfolio e movimentos leves de rolagem.
   Respeita "menos movimento" do aparelho. Se algo falhar, a classe `cine` sai e o site fica como era. */
(function () {
  "use strict";
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  var S = window.SHOFS || {}, FOTOS = window.FOTOS || {};
  var pares = [];   // {host, el, f, max, vis}
  var rodando = false, quadro = 0, barra = null, ios = [];

  /* faixa de tela ampla com uma foto que ja existe no site (decorativa: sem texto, escondida de leitores de tela) */
  function faixa() {
    var alvo = $("#portfolio"), fotos = (FOTOS.hero || []).slice(0, 3);
    var ja = $(".cine-faixa"); if (ja) return ja;
    if (!alvo || !fotos.length || !S.foto) return null;
    var fig = document.createElement("section"); fig.className = "cine-faixa";
    fig.setAttribute("aria-label", "Três histórias fotografadas pela Shofs");
    var grade = document.createElement("div"); grade.className = "cine-faixa-grade";
    var rotulos = { "natal-06.webp": "Retrato de Natal", "casamento-09.webp": "Ensaio no palacete", "casal-09.webp": "Amor ao entardecer" };
    fotos.forEach(function (f, i) {
      var quadro = document.createElement("figure"); quadro.className = "cine-faixa-card";
      var im = new Image(); im.alt = f.alt || "Fotografia do portfólio Shofs"; im.decoding = "async"; im.loading = "lazy"; im.src = S.foto(f.f);
      if (f.m && f.w) { im.srcset = S.foto(f.m) + " " + (f.mw || 720) + "w, " + S.foto(f.f) + " " + f.w + "w"; im.sizes = "(max-width: 640px) 100vw, 33.333vw"; }
      if (f.pos) im.style.objectPosition = f.pos;
      var legenda = document.createElement("figcaption"); legenda.className = "cine-faixa-legenda";
      var num = document.createElement("span"); num.className = "cine-faixa-numero"; num.textContent = "0" + (i + 1);
      var titulo = document.createElement("span"); titulo.className = "cine-faixa-titulo"; titulo.textContent = rotulos[f.f] || "Histórias para guardar";
      legenda.appendChild(num); legenda.appendChild(titulo); quadro.appendChild(im); quadro.appendChild(legenda); grade.appendChild(quadro);
    });
    fig.appendChild(grade); alvo.parentNode.insertBefore(fig, alvo.nextSibling);
    return fig;
  }

  function observa(lista, quando, opcoes) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { quando(en.target, en.isIntersecting); }); }, opcoes || { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    lista.forEach(function (e) { io.observe(e); }); ios.push(io); return io;
  }

  /* progresso da rolagem + parallax (um unico requestAnimationFrame) */
  function tick() {
    quadro = 0;
    var h = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (barra) barra.style.transform = "scaleX(" + Math.min(1, Math.max(0, window.scrollY / h)).toFixed(4) + ")";
    var vh = window.innerHeight, suave = window.innerWidth < 700 ? 0.6 : 1;
    pares.forEach(function (p) {
      if (!p.vis) return;
      var r = p.host.getBoundingClientRect(), off = r.top + r.height / 2 - vh / 2;
      var lim = p.el.offsetHeight * p.max, y = Math.max(-lim, Math.min(lim, -off * p.f * suave));
      p.el.style.translate = "0 " + y.toFixed(1) + "px";
    });
  }
  function agenda() { if (!quadro) quadro = window.requestAnimationFrame(tick); }

  function parallax(host, el, f, max) {
    if (!host || !el) return;
    var p = { host: host, el: el, f: f, max: max, vis: false }; pares.push(p);
    observa([host], function (_, v) { p.vis = v; if (v) agenda(); }, { rootMargin: "120px 0px 120px 0px", threshold: 0 });
  }

  function iniciar() {
    root.classList.add("cine");

    barra = document.createElement("div"); barra.className = "cine-progresso"; barra.setAttribute("aria-hidden", "true"); document.body.appendChild(barra);

    /* hero e chamada final: luz pausa fora da tela; fundo com profundidade */
    var hero = $("#inicio"), fin = $("#contato");
    if (hero) observa([hero], function (e, v) { e.classList.toggle("cine-fora", !v); }, { threshold: 0 });
    parallax(hero, $("#hero-bg"), 0.2, 0.075);
    parallax(fin, $("#final-bg"), 0.16, 0.075);

    /* retrato dentro da moldura */
    var mold = $(".moldura");
    parallax(mold, $("img", mold), 0.06, 0.04);

    /* faixa de tela ampla */
    var fx = faixa();
    if (fx) { parallax(fx, $("img", fx), 0.2, 0.1); observa([fx], function (e, v) { if (v) e.classList.add("cine-vis"); }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }); }

    /* titulos de secao */
    observa($$(".sec-cab"), function (e, v) { if (v) e.classList.add("cine-vis"); });

    /* textos que surgem um apos o outro dentro do mesmo bloco */
    $$(".rv").forEach(function (e) {
      var irmaos = $$(".rv", e.parentNode).filter(function (x) { return x.parentNode === e.parentNode; });
      var i = irmaos.indexOf(e); e.style.setProperty("--rv-d", Math.min(i, 5) * 110 + "ms");
    });

    /* galeria: cada foto abre como uma cortina; limpa as classes depois (nada fica pendurado nos hovers) */
    var galeria = $("#galeria");
    if (galeria) {
      var itens = $$(".g-item", galeria);
      var revela = function (it) {
        if (!it.classList.contains("cine-pre") || it.classList.contains("cine-in")) return;
        it.classList.add("cine-in");
        setTimeout(function () { it.classList.remove("cine-pre", "cine-in"); it.style.removeProperty("--d"); }, 2300);
      };
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); revela(en.target); } });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
      ios.push(io);
      itens.forEach(function (it, i) { it.classList.add("cine-pre"); it.style.setProperty("--d", (i % 4) * 80 + "ms"); io.observe(it); });
      // rede de seguranca: se o navegador deixar de avisar (aba em segundo plano, etc.), a geometria revela o que ja esta na tela
      var ultimoY = -1, vezes = 0;
      var rede = setInterval(function () {
        var restantes = $$(".g-item.cine-pre:not(.cine-in)", galeria);
        if (!restantes.length || !rodando) { clearInterval(rede); return; }
        if (document.hidden) return;
        if (window.scrollY === ultimoY && ++vezes > 3) return; // parado na mesma posicao: nada novo para revelar
        if (window.scrollY !== ultimoY) vezes = 0;
        ultimoY = window.scrollY;
        restantes.forEach(function (it) { var r = it.getBoundingClientRect(); if (r.height > 0 && r.bottom > 0 && r.top < window.innerHeight * 0.94) revela(it); });
      }, 800);
    }

    /* luz que acompanha o mouse em servicos e pacotes (so com mouse de verdade) */
    if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var aguarda = false, ult = null;
      document.addEventListener("pointermove", function (ev) {
        var t = ev.target && ev.target.closest ? ev.target.closest(".svc, .pkg") : null;
        if (!t) return; ult = { t: t, x: ev.clientX, y: ev.clientY };
        if (aguarda) return; aguarda = true;
        window.requestAnimationFrame(function () {
          aguarda = false; if (!ult) return; var r = ult.t.getBoundingClientRect();
          ult.t.style.setProperty("--mx", (ult.x - r.left).toFixed(0) + "px"); ult.t.style.setProperty("--my", (ult.y - r.top).toFixed(0) + "px");
        });
      }, { passive: true });
    }

    window.addEventListener("scroll", agenda, { passive: true });
    window.addEventListener("resize", agenda, { passive: true });
    rodando = true; agenda();
  }

  /* se o visitante ligar "menos movimento" depois, tudo volta ao normal na hora */
  function parar() {
    if (!rodando) return; rodando = false;
    root.classList.remove("cine");
    ios.forEach(function (io) { io.disconnect(); }); ios = [];
    window.removeEventListener("scroll", agenda); window.removeEventListener("resize", agenda);
    pares.forEach(function (p) { p.el.style.translate = ""; }); pares = [];
    $$(".cine-pre").forEach(function (e) { e.classList.remove("cine-pre", "cine-in"); e.style.removeProperty("--d"); });
    if (barra && barra.parentNode) barra.parentNode.removeChild(barra);
  }

  try {
    var reduz = mq && mq.matches;
    faixa(); // a faixa e so imagem: vale tambem sem movimento
    if (!reduz && "IntersectionObserver" in window) iniciar();
    if (mq && mq.addEventListener) mq.addEventListener("change", function (e) { if (e.matches) parar(); });
  } catch (e) { parar(); root.classList.remove("cine"); }
})();
