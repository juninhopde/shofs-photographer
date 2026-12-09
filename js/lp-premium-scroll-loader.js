/* Carrega GSAP/Lenis somente em telas grandes. No celular, cinema.js oferece
   a camada visual leve sem baixar bibliotecas de animação externas. */
(function () {
  "use strict";
  var root = document.documentElement;
  var celular = window.matchMedia && window.matchMedia("(max-width: 700px)").matches;
  var reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (celular || reduzir) {
    root.setAttribute("data-lp-scroll", reduzir ? "reduced" : "mobile");
    return;
  }

  var bibliotecas = [
    "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js",
    "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js",
    "https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js"
  ];
  var indice = 0;
  function carregaProxima() {
    if (indice === bibliotecas.length) {
      var camada = document.createElement("script");
      camada.src = "js/lp-premium-scroll.js";
      document.head.appendChild(camada);
      return;
    }
    var script = document.createElement("script");
    script.src = bibliotecas[indice++];
    script.crossOrigin = "anonymous";
    script.onload = carregaProxima;
    script.onerror = function () { root.setAttribute("data-lp-scroll", "fallback"); };
    document.head.appendChild(script);
  }
  root.setAttribute("data-lp-scroll", "loading");
  carregaProxima();
})();
