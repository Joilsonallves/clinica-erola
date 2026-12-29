/* ==========================================================================
   ÉLORA Odontologia — comportamento geral
   Header, menu móvel, animações de entrada, configuração, tratamentos.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.ELORA_CONFIG || {};
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Utilidades compartilhadas (usadas também por booking.js) ---------- */
  function whatsappUrl(message) {
    var number = String(CFG.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(message || CFG.whatsappGreeting || "");
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.classList.add("is-locked");
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  /* Fecha por botão, clique no fundo e Esc (nativo do <dialog>). */
  function bindDialog(dialog) {
    if (!dialog) return;
    $$("[data-close]", dialog).forEach(function (btn) {
      btn.addEventListener("click", function () { closeDialog(dialog); });
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener("close", function () {
      if (!$("dialog[open]")) document.body.classList.remove("is-locked");
    });
  }

  window.EloraUtils = { whatsappUrl: whatsappUrl, openDialog: openDialog, closeDialog: closeDialog, bindDialog: bindDialog };

  /* ---------- Preenche links e textos a partir da configuração ---------- */
  function applyConfig() {
    var url = whatsappUrl(CFG.whatsappGreeting);
    $$("[data-wa]").forEach(function (a) { a.href = url; });

    $$("[data-config='city']").forEach(function (el) { if (CFG.city) el.textContent = CFG.city; });
    $$("[data-config='address']").forEach(function (el) { if (CFG.address) el.textContent = CFG.address; });
    $$("[data-config='address-short']").forEach(function (el) { if (CFG.address) el.textContent = CFG.address; });

    if (Array.isArray(CFG.hours) && CFG.hours.length) {
      $$("[data-config='hours-list']").forEach(function (el) {
        el.textContent = "";
        CFG.hours.forEach(function (h, i) {
          if (i) el.appendChild(document.createElement("br"));
          el.appendChild(document.createTextNode(h.days + ", " + h.time));
        });
      });
    }

    if (CFG.social) {
      $$("[data-social]").forEach(function (a) {
        var href = CFG.social[a.getAttribute("data-social")];
        if (href) a.href = href; else a.closest("li").hidden = true;
      });
    }

    var mapsBtn = $("[data-maps]");
    if (mapsBtn && CFG.mapsQuery) {
      mapsBtn.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CFG.mapsQuery);
    }

    var mapBox = $("[data-map]");
    if (mapBox && CFG.mapsEmbedUrl) {
      var frame = document.createElement("iframe");
      frame.src = CFG.mapsEmbedUrl;
      frame.title = "Mapa com a localização da ÉLORA Odontologia";
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      frame.setAttribute("allowfullscreen", "");
      mapBox.textContent = "";
      mapBox.appendChild(frame);
    }

    var dev = $("[data-dev]");
    if (dev && CFG.developer && CFG.developer.url) {
      var logo = dev.firstElementChild;
      var link = document.createElement("a");
      link.href = CFG.developer.url;
      link.target = "_blank";
      link.rel = "noopener";
      link.setAttribute("aria-label", "Site desenvolvido por " + (CFG.developer.name || "Projetar"));
      dev.appendChild(link);
      if (logo) link.appendChild(logo);
    }

    var year = $("[data-year]");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Header: transparente no hero, sólido ao rolar ---------- */
  function initHeader() {
    var header = $("#site-header");
    if (!header) return;
    var update = function () {
      header.classList.toggle("is-solid", window.scrollY > 24);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ---------- Menu móvel ---------- */
  function initNav() {
    var toggle = $(".nav-toggle");
    var nav = $("#primary-nav");
    var header = $("#site-header");
    if (!toggle || !nav) return;

    var mq = window.matchMedia("(max-width: 900px)");

    function setOpen(open, returnFocus) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      nav.classList.toggle("is-open", open);
      header.classList.toggle("menu-open", open);
      document.body.classList.toggle("is-locked", open);
      if (!open && returnFocus) toggle.focus();
    }

    /* No mobile o menu fechado não deve ser focável por teclado. */
    function syncInert() {
      var hidden = mq.matches && !nav.classList.contains("is-open");
      if ("inert" in nav) nav.inert = hidden;
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
      syncInert();
      if (nav.classList.contains("is-open")) {
        var first = $("a", nav);
        if (first) first.focus();
      }
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a, button")) { setOpen(false); syncInert(); }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false, true); syncInert();
      }
    });

    var onChange = function () {
      if (!mq.matches) setOpen(false);
      syncInert();
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
    syncInert();
  }

  /* ---------- Destaque do link ativo conforme a seção visível ---------- */
  function initScrollSpy() {
    if (!("IntersectionObserver" in window)) return;
    var links = $$(".primary-nav a[href^='#']");
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        var link = map[entry.target.id];
        if (link) link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Animações de entrada ---------- */
  function initReveal() {
    var targets = [].concat(
      $$(".section-head"), $$(".specialty-card"), $$(".about-copy"), $$(".gallery-item"),
      $$(".team-card"), $$(".quote"), $$(".cta-copy"), $$(".cta-actions"), $$(".location-info"), $$(".pillars-list li")
    );
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;

    targets.forEach(function (el, i) {
      el.setAttribute("data-reveal", "");
      var siblingIndex = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--reveal-delay", Math.min(siblingIndex, 3) * 0.08 + "s");
    });

    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Tratamento: modal informativo ---------- */
  var TREATMENTS = {
    implantes: {
      title: "Implantes dentários",
      intro: "Opção de reabilitação oral para repor dentes ausentes. A indicação depende de avaliação clínica e de exames.",
      points: [
        "Avaliação inicial para entender sua história e suas necessidades",
        "Planejamento individual, com os exames que o profissional indicar",
        "Explicação das etapas, do acompanhamento e dos cuidados necessários",
      ],
      specialty: "Implantes dentários",
    },
    ortodontia: {
      title: "Ortodontia",
      intro: "Tratamento voltado ao alinhamento dos dentes e da mordida. O tipo de aparelho e a duração variam de pessoa para pessoa.",
      points: [
        "Avaliação da posição dos dentes e da mordida",
        "Conversa sobre as alternativas de tratamento disponíveis",
        "Acompanhamento periódico definido pelo profissional",
      ],
      specialty: "Ortodontia",
    },
    estetica: {
      title: "Estética dental",
      intro: "Cuidados voltados à aparência e à harmonia do sorriso, sempre respeitando a saúde dos seus dentes.",
      points: [
        "Avaliação da saúde bucal antes de qualquer procedimento estético",
        "Conversa sobre o que você deseja e o que é indicado para o seu caso",
        "Orientações de manutenção após o tratamento",
      ],
      specialty: "Estética dental",
    },
    geral: {
      title: "Clínica geral",
      intro: "Acompanhamento da saúde bucal para todas as idades, com foco em prevenção e cuidado contínuo.",
      points: [
        "Consultas de rotina e avaliação da saúde bucal",
        "Limpeza e orientações de higiene",
        "Encaminhamento para uma especialidade quando necessário",
      ],
      specialty: "Clínica geral",
    },
  };

  function initTreatments() {
    var dialog = $("#treatment-dialog");
    if (!dialog) return;
    bindDialog(dialog);
    var title = $("#treatment-title");
    var intro = $("#treatment-intro");
    var list = $("#treatment-points");
    var bookBtn = $("#treatment-book");
    var current = null;

    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-treatment]");
      if (!trigger) return;
      var data = TREATMENTS[trigger.getAttribute("data-treatment")];
      if (!data) return;
      current = data;
      title.textContent = data.title;
      intro.textContent = data.intro;
      list.textContent = "";
      data.points.forEach(function (p) {
        var li = document.createElement("li");
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "icon");
        svg.setAttribute("aria-hidden", "true");
        var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-check");
        svg.appendChild(use);
        li.appendChild(svg);
        li.appendChild(document.createTextNode(p));
        list.appendChild(li);
      });
      openDialog(dialog);
    });

    bookBtn.addEventListener("click", function () {
      closeDialog(dialog);
      if (window.EloraBooking && current) window.EloraBooking.open(current.specialty);
    });
  }

  /* ---------- Fotos que falharem ao carregar ---------- */
  function initImageFallback() {
    $$(".photo img").forEach(function (img) {
      var fail = function () { img.closest(".photo").classList.add("is-broken"); };
      img.addEventListener("error", fail);
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) fail();
    });
  }

  function init() {
    applyConfig();
    initHeader();
    initNav();
    initScrollSpy();
    initReveal();
    initTreatments();
    initImageFallback();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
