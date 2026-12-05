/* LP Premium Scroll — Shofs Photographer
   Camada progressiva: Lenis + GSAP/ScrollTrigger para movimento editorial.
   Não altera catálogo, preços, formulário, Luma, rastreio ou navegação.
   Se a CDN falhar, a camada existente em cinema.js continua funcionando. */
(function () {
  "use strict";

  var root = document.documentElement;
  var mediaMovimento = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduz = mediaMovimento && mediaMovimento.matches;
  if (reduz) return;

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var Lenis = window.Lenis;
  if (!gsap || !ScrollTrigger || !Lenis) {
    root.setAttribute("data-lp-scroll", "fallback");
    return;
  }

  var lenis = null;
  var raf = null;
  var observer = null;
  var fotos = [];

  function limparCamada() {
    if (observer) observer.disconnect();
    if (raf) gsap.ticker.remove(raf);
    if (lenis) lenis.destroy();
    if (ScrollTrigger && ScrollTrigger.getAll) {
      ScrollTrigger.getAll().forEach(function (trigger) { trigger.kill(); });
    }
    if (gsap && gsap.set) {
      gsap.set(["#hero-bg", ".sobre-foto .moldura", "#final-bg"], {
        clearProps: "transform"
      });
      if (fotos.length) gsap.set(fotos, { clearProps: "opacity,visibility,transform" });
    }
    delete window.lenis;
  }

  try {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    /* Lerp alinhado ao ritmo editorial da skill. O toque continua nativo no celular. */
    lenis = new Lenis({
      lerp: 0.09,
      anchors: true,
      smoothWheel: true,
      syncTouch: false
    });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    raf = function (time) { lenis.raf(time * 1000); };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    root.setAttribute("data-lp-scroll", "ready");

    /* Abertura: o fundo respira com a rolagem; o conteúdo e as chamadas continuam nativos. */
    if (document.querySelector("#hero-bg")) {
      gsap.fromTo("#hero-bg",
        { scale: 1.015 },
        {
          scale: 1.075,
          ease: "none",
          scrollTrigger: {
            trigger: "#inicio",
            start: "top top",
            end: "bottom top",
            scrub: 0.75,
            invalidateOnRefresh: true
          }
        }
      );
    }

    /* Retrato: aproximação muito leve, sem deslocar o rosto nem alterar o recorte. */
    if (document.querySelector(".sobre-foto .moldura")) {
      gsap.fromTo(".sobre-foto .moldura",
        { scale: 0.975 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#sobre",
            start: "top 88%",
            end: "center 38%",
            scrub: 0.7,
            invalidateOnRefresh: true
          }
        }
      );
    }

    /* Fechamento: a imagem final ganha profundidade até a chamada de contato. */
    if (document.querySelector("#final-bg")) {
      gsap.fromTo("#final-bg",
        { scale: 1.08 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#contato",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
            invalidateOnRefresh: true
          }
        }
      );
    }

    /* Galeria: entradas em pequenos grupos para não animar dezenas de fotos de uma vez. */
    fotos = gsap.utils.toArray(".galeria .g-item");
    if (fotos.length) {
      gsap.set(fotos, { autoAlpha: 0, y: 26 });
      ScrollTrigger.batch(fotos, {
        start: "top 94%",
        batchMax: 5,
        interval: 0.12,
        once: true,
        onEnter: function (grupo) {
          var ativos = grupo.filter(function (item) {
            return !item.classList.contains("oculto");
          });
          if (!ativos.length) return;
          gsap.to(ativos, {
            autoAlpha: 1,
            y: 0,
            duration: 0.95,
            ease: "expo.out",
            stagger: 0.07,
            overwrite: true
          });
        }
      });
    }

    /* Lenis para enquanto menus, lightbox ou diálogos modais estão abertos. */
    function sincronizaBloqueio() {
      if (!lenis) return;
      var bloqueado = !!document.querySelector(
        "dialog[open], .lb:not([hidden]), .menu.aberto"
      );
      if (bloqueado) lenis.stop();
      else lenis.start();
    }

    observer = new MutationObserver(sincronizaBloqueio);
    document.querySelectorAll("dialog, .lb, .menu").forEach(function (elemento) {
      observer.observe(elemento, {
        attributes: true,
        attributeFilter: ["open", "hidden", "class"]
      });
    });
    sincronizaBloqueio();

    /* Atualiza medidas depois das fontes, imagens e filtros do portfólio. */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
    window.addEventListener("load", function () { ScrollTrigger.refresh(); }, { once: true });
    document.addEventListener("click", function (event) {
      if (event.target && event.target.closest && event.target.closest("#filtros")) {
        requestAnimationFrame(function () { ScrollTrigger.refresh(); });
      }
    });

    window.addEventListener("pagehide", limparCamada, { once: true });
    if (mediaMovimento && mediaMovimento.addEventListener) {
      mediaMovimento.addEventListener("change", function (event) {
        if (!event.matches) return;
        limparCamada();
        root.setAttribute("data-lp-scroll", "reduced");
      }, { once: true });
    }
  } catch (error) {
    limparCamada();
    root.setAttribute("data-lp-scroll", "fallback");
    /* A página permanece funcional com os efeitos CSS/IntersectionObserver de cinema.js. */
    if (window.console && console.warn) console.warn("LP Premium Scroll em modo de segurança:", error);
  }
})();
