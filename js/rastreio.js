/* Rastreio de estatisticas do site (painel da CEO). So funciona DEPOIS do OK do visitante ("Aceitar" no aviso de cookies).
   Respeita o "nao rastrear" do navegador. Nao coleta nome, telefone, e-mail, IP nem o que a pessoa digita (nem no chat).
   Envia so: paginas/secoes vistas e tempo, cliques em botoes (nomes fixos), escolhas do orcamento, origem e tipo de aparelho. */
(function () {
  "use strict";
  var D = window.DADOS || {}, S = window.SHOFS || {};
  var API = ((D.chat && D.chat.api) || "").replace(/\/$/, "");
  if (!API || !(D.rastreio && D.rastreio.ativo)) { window.Rastreio = { evento: function () { }, agora: function () { }, preferencias: function () { } }; return; }

  var KEY = "shofs_cookies", CK_VID = "shofs_vid", SK_SID = "shofs_sid";
  var URL_TRACK = API + "/api/track";
  var buffer = [], secMs = {}, visiveis = {}, ativoAcc = 0, ultimaInteracao = Date.now(), ctxEnviado = false;
  var ligado = false, vid = "", sid = "", novaSessao = false, retorno = 0, scrollFeito = {};

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function slug(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 50); }
  function aleatorio(n) { var a = new Uint8Array(n), s = ""; (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < n; i++) s += "abcdefghijklmnopqrstuvwxyz0123456789".charAt(a[i] % 36); return s; }
  function lerCookie(nome) { var m = document.cookie.match(new RegExp("(?:^|; )" + nome + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : null; }
  function gravaCookie(nome, valor, dias) { document.cookie = nome + "=" + encodeURIComponent(valor) + "; Max-Age=" + Math.round(dias * 86400) + "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); }
  function apagaCookie(nome) { document.cookie = nome + "=; Max-Age=0; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); }

  /* ---------- consentimento ---------- */
  function naoRastrear() { return navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1"; }
  function lerConsent() { try { var v = localStorage.getItem(KEY); if (v) return v; } catch (e) { } return lerCookie(KEY); }
  function gravaConsent(v) { try { localStorage.setItem(KEY, v); } catch (e) { } gravaCookie(KEY, v, 365); }

  /* ---------- envio ---------- */
  function contexto() {
    var ref = "", us = null, um = null, uc = null;
    try { if (document.referrer) { var r = new URL(document.referrer); if (r.hostname !== location.hostname) ref = r.hostname; } } catch (e) { }
    try { var q = new URLSearchParams(location.search); us = q.get("utm_source"); um = q.get("utm_medium"); uc = q.get("utm_campaign"); } catch (e) { }
    var w = window.innerWidth;
    return { ref: ref, us: us ? slug(us) : null, um: um ? slug(um) : null, uc: uc ? slug(uc) : null, tela: w < 700 ? "m" : w < 1100 ? "t" : "d", idioma: (navigator.language || "").slice(0, 10), retorno: retorno };
  }
  function coletaTempos() {
    Object.keys(secMs).forEach(function (k) { if (secMs[k] >= 1000) buffer.push({ t: "sec", n: k, v: secMs[k] }); secMs[k] = 0; });
    if (ativoAcc > 0) { buffer.push({ t: "ativo", v: Math.min(ativoAcc, 60000) }); ativoAcc = 0; }
  }
  function enviar(final) {
    if (!ligado) return;
    coletaTempos();
    if (!buffer.length) return;
    while (buffer.length) {
      var lote = buffer.splice(0, 40), corpo = { sid: sid, vid: vid, eventos: lote };
      if (!ctxEnviado) { corpo.ctx = contexto(); ctxEnviado = true; }
      var json = JSON.stringify(corpo);
      try {
        if (final && navigator.sendBeacon) navigator.sendBeacon(URL_TRACK, new Blob([json], { type: "text/plain" }));
        else fetch(URL_TRACK, { method: "POST", headers: { "content-type": "text/plain" }, body: json, keepalive: true, credentials: "omit", mode: "cors" }).catch(function () { });
      } catch (e) { }
    }
  }
  function evento(t, n, v, x, s) {
    if (!ligado) return;
    var o = { t: t };
    if (n) o.n = n; if (s) o.s = s; if (typeof v === "number") o.v = Math.round(v); if (x) o.x = x;
    buffer.push(o);
    if (buffer.length >= 25) enviar(false);
  }

  /* ---------- secao de um elemento ---------- */
  function secaoDe(e) {
    if (e.closest(".luma, .luma-fab, #barra-luma")) return "luma";
    if (e.closest(".menu")) return "menu";
    if (e.closest(".barra-fixa")) return "barra";
    if (e.closest("header.topo")) return "topo";
    if (e.closest("footer")) return "rodape";
    var s = e.closest("section[id]"); return s ? s.id : "pagina";
  }

  /* ---------- cliques ---------- */
  function descrever(e, s) {
    if (e.hasAttribute("data-cta")) return { t: "clk", n: "cta_" + slug(e.getAttribute("data-cta")) };
    if (e.hasAttribute("data-wa")) return { t: "wa", n: "wa_" + s };
    if (e.hasAttribute("data-ig")) return { t: "ig", n: "ig_" + s };
    if (e.classList.contains("luma-wa")) return { t: "wa", n: "wa_luma" };
    if (e.classList.contains("pdf-link")) { var c = window.Orcamento && window.Orcamento.contexto && window.Orcamento.contexto(); return { t: "pdf", n: (c && c.servico) || "proposta" }; }
    if (e.classList.contains("g-item")) return { t: "galeria", n: slug(e.dataset.cat) };
    if (e.classList.contains("chip")) return { t: "clk", n: "filtro_" + slug(e.dataset.f) };
    if (e.id === "g-mais") return { t: "clk", n: "ver_mais_fotos" };
    if (e.id === "burger") return { t: "clk", n: "menu" };
    if (e.tagName === "A" && e.closest(".nav, .menu-links")) return { t: "clk", n: "nav_" + slug((e.getAttribute("href") || "").replace("#", "")) };
    if (e.tagName === "SUMMARY" && e.closest("#faq")) { var i = Array.prototype.indexOf.call(document.querySelectorAll("#faq summary"), e) + 1; return { t: "faq", n: "faq_" + i }; }
    if (e.classList.contains("aba")) return { t: "clk", n: "aba_" + slug(e.textContent) };
    return null;
  }
  document.addEventListener("click", function (ev) {
    ultimaInteracao = Date.now();
    var e = ev.target && ev.target.closest ? ev.target.closest("a, button, summary, [data-cta], .g-item") : null;
    if (!e) return;
    var s = secaoDe(e), d = descrever(e, s);
    if (d) evento(d.t, d.n, null, null, s);
  }, true);

  /* ---------- secoes (tempo em tela), rolagem e tempo ativo ---------- */
  function observar() {
    if (!("IntersectionObserver" in window)) return;
    var alvos = Array.prototype.slice.call(document.querySelectorAll("main > section[id]"));
    var rodape = document.querySelector("footer.rodape"); var nomes = new Map();
    alvos.forEach(function (a) { nomes.set(a, a.id); }); if (rodape) { alvos.push(rodape); nomes.set(rodape, "rodape"); }
    var thr = []; for (var i = 0; i <= 10; i++) thr.push(i / 10);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var nome = nomes.get(en.target), vis = en.isIntersecting && (en.intersectionRatio >= 0.5 || en.intersectionRect.height >= window.innerHeight * 0.4);
        if (vis) visiveis[nome] = true; else delete visiveis[nome];
      });
    }, { threshold: thr });
    alvos.forEach(function (a) { io.observe(a); });
  }
  setInterval(function () { // a cada 1 s: soma tempo nas secoes visiveis
    if (!ligado || document.hidden) return;
    Object.keys(visiveis).forEach(function (k) { secMs[k] = (secMs[k] || 0) + 1000; });
  }, 1000);
  setInterval(function () { // a cada 5 s: tempo ativo (aba visivel e algum gesto nos ultimos 30 s)
    if (ligado && !document.hidden && Date.now() - ultimaInteracao < 30000) ativoAcc += 5000;
  }, 5000);
  setInterval(function () { enviar(false); }, 10000);
  var rolT = 0;
  window.addEventListener("scroll", function () {
    ultimaInteracao = Date.now();
    var agora = Date.now(); if (agora - rolT < 400) return; rolT = agora;
    var h = Math.max(document.documentElement.scrollHeight, 1), pct = Math.min(100, Math.round((window.scrollY + window.innerHeight) / h * 100));
    [25, 50, 75, 100].forEach(function (m) { if (pct >= m - (m === 100 ? 2 : 0) && !scrollFeito[m]) { scrollFeito[m] = true; evento("scr", String(m), m); } });
  }, { passive: true });
  ["keydown", "touchstart", "mousemove"].forEach(function (n) { window.addEventListener(n, function () { ultimaInteracao = Date.now(); }, { passive: true }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) enviar(true); });
  window.addEventListener("pagehide", function () { enviar(true); });

  /* ---------- ligar / desligar ---------- */
  function ligar() {
    if (ligado) return;
    var antigo = lerCookie(CK_VID);
    vid = antigo && /^[a-z0-9]{12,40}$/.test(antigo) ? antigo : aleatorio(24);
    gravaCookie(CK_VID, vid, 395); // cookie proprio, 13 meses
    try { sid = sessionStorage.getItem(SK_SID) || ""; } catch (e) { }
    if (!/^[a-z0-9]{12,40}$/.test(sid)) { sid = aleatorio(24); novaSessao = true; try { sessionStorage.setItem(SK_SID, sid); } catch (e) { } }
    retorno = antigo ? 1 : 0;
    ligado = true;
    if (novaSessao) evento("pv");
    observar();
  }
  function desligar() {
    ligado = false; buffer = []; secMs = {}; visiveis = {}; ctxEnviado = false;
    apagaCookie(CK_VID); try { sessionStorage.removeItem(SK_SID); } catch (e) { }
  }

  /* ---------- aviso de cookies ---------- */
  var aviso = null;
  function fechaAviso() { if (aviso) { aviso.remove(); aviso = null; } }
  function mostraAviso() {
    fechaAviso();
    aviso = el("section", "cookies"); aviso.setAttribute("role", "region"); aviso.setAttribute("aria-label", "Aviso de cookies");
    aviso.appendChild(el("h2", null, "Sua privacidade importa"));
    aviso.appendChild(el("p", null, "Usamos cookies próprios, só de estatística, para entender quais partes do site ajudam mais e melhorar a sua experiência. Não coletamos nome, telefone nem o que você digita, e não vendemos dados."));
    var acoes = el("div", "cookies-acoes");
    var sim = el("button", "btn btn-ouro btn-sm", "Aceitar"); sim.type = "button";
    sim.addEventListener("click", function () { gravaConsent("sim"); fechaAviso(); ligar(); });
    var nao = el("button", "btn btn-fantasma-escuro btn-sm", "Só o necessário"); nao.type = "button";
    nao.addEventListener("click", function () { gravaConsent("nao"); fechaAviso(); desligar(); });
    var mais = el("button", "link-btn", "Saiba mais"); mais.type = "button";
    mais.addEventListener("click", function () { var d = document.getElementById("dlg-priv"); if (d && S.abreDialogo) S.abreDialogo(d); });
    acoes.appendChild(sim); acoes.appendChild(nao); acoes.appendChild(mais); aviso.appendChild(acoes);
    document.body.appendChild(aviso);
  }

  function iniciar() {
    var area = document.getElementById("cookies-pref"), bt = document.getElementById("abrir-cookies");
    if (area) area.hidden = false; if (bt) bt.addEventListener("click", mostraAviso);
    var consent = lerConsent();
    if (naoRastrear()) { if (consent === "sim") desligar(); }
    else if (consent === "sim") ligar();
    else if (consent !== "nao") setTimeout(mostraAviso, 1200);
  }
  // So pede cookies se a coleta do Worker esta no ar (mesmo teste do chat: POST vazio responde 400 com CORS liberado).
  // Assim o site nunca pede permissao para um painel que ainda nao existe, nem em endereco de teste nao autorizado.
  try { fetch(URL_TRACK, { method: "POST", headers: { "content-type": "text/plain" }, body: "{}", credentials: "omit", mode: "cors" }).then(function (r) { if (r.status === 400) iniciar(); }).catch(function () { }); } catch (e) { }

  window.Rastreio = {
    evento: evento,
    agora: function () { enviar(true); },
    preferencias: mostraAviso,
    _estado: function () { return { ligado: ligado, vid: vid, sid: sid, buffer: buffer.length }; }
  };
})();
