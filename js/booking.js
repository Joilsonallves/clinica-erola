/* ==========================================================================
   ÉLORA Odontologia — agendamento online (demonstrativo)
   Valida o formulário e monta uma mensagem pronta para o WhatsApp da clínica.
   Não existe integração com agenda: nada é confirmado por este site.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.ELORA_CONFIG || {};
  var U = window.EloraUtils;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var dialog, form, stepForm, stepReview, summary, sendLink, sentNote, reviewTitle;

  var WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

  /* ---------- Datas ---------- */
  function pad(n) { return String(n).padStart(2, "0"); }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function parseISO(iso) {
    var p = iso.split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function formatDate(iso) {
    var d = parseISO(iso);
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear() + " (" + WEEKDAYS[d.getDay()] + ")";
  }

  /* ---------- Telefone ---------- */
  function digits(value) { return String(value || "").replace(/\D/g, ""); }
  function maskPhone(value) {
    var d = digits(value).slice(0, 11);
    if (d.length <= 2) return d ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  function validPhone(value) {
    var d = digits(value);
    if ((d.length === 12 || d.length === 13) && d.indexOf("55") === 0) d = d.slice(2);
    if (d.length < 10 || d.length > 11) return false;
    if (/^(\d)\1+$/.test(d)) return false;
    var ddd = Number(d.slice(0, 2));
    if (ddd < 11 || ddd > 99) return false;
    return d.length === 10 || d.charAt(2) === "9";
  }

  /* ---------- Regras de validação ---------- */
  var RULES = {
    nome: function (v) {
      v = v.trim();
      if (!v) return "Informe seu nome completo.";
      if (v.split(/\s+/).length < 2 || v.length < 5) return "Digite nome e sobrenome.";
      return "";
    },
    telefone: function (v) {
      if (!v.trim()) return "Informe um telefone com DDD.";
      if (!validPhone(v)) return "Digite um telefone válido com DDD, por exemplo (71) 90000-0000.";
      return "";
    },
    email: function (v) {
      v = v.trim();
      if (!v) return "Informe seu e-mail.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Digite um e-mail válido, por exemplo nome@email.com.";
      return "";
    },
    especialidade: function (v) { return v ? "" : "Escolha uma especialidade."; },
    data: function (v) {
      if (!v) return "Escolha a data pretendida.";
      if (v < todayISO()) return "Escolha uma data a partir de hoje.";
      var d = parseISO(v);
      var limit = new Date(); limit.setFullYear(limit.getFullYear() + 1);
      if (d > limit) return "Escolha uma data dentro dos próximos 12 meses.";
      if ((CFG.closedWeekdays || []).indexOf(d.getDay()) !== -1) {
        return "Não há atendimento em " + WEEKDAYS[d.getDay()] + ". Escolha outro dia.";
      }
      return "";
    },
    periodo: function (v) { return v ? "" : "Escolha o período preferencial."; },
    consent: function (v) { return v ? "" : "Marque a caixa para continuar."; },
  };

  function fieldValue(name) {
    var els = form.elements[name];
    if (!els) return "";
    if (name === "periodo") {
      var checked = form.querySelector("input[name='periodo']:checked");
      return checked ? checked.value : "";
    }
    if (name === "consent") return form.elements.consent.checked;
    return els.value;
  }

  function errorBox(name) {
    var ids = { nome: "e-nome", telefone: "e-tel", email: "e-email", especialidade: "e-esp", data: "e-data", periodo: "e-periodo", consent: "e-consent" };
    return document.getElementById(ids[name]);
  }

  function controlFor(name) {
    if (name === "periodo") return form.querySelector("input[name='periodo']");
    return form.elements[name];
  }

  function validateField(name, announce) {
    var msg = RULES[name](fieldValue(name));
    var box = errorBox(name);
    var ctrl = controlFor(name);
    box.textContent = msg;
    if (msg) {
      ctrl.setAttribute("aria-invalid", "true");
      if (announce) {
        ctrl.classList.remove("just-failed"); void ctrl.offsetWidth; ctrl.classList.add("just-failed");
      }
    } else {
      ctrl.removeAttribute("aria-invalid");
      ctrl.classList.remove("just-failed");
    }
    return !msg;
  }

  function validateAll() {
    var firstInvalid = null;
    Object.keys(RULES).forEach(function (name) {
      var ok = validateField(name, true);
      if (!ok && !firstInvalid) firstInvalid = controlFor(name);
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  /* ---------- Mensagem para o WhatsApp ---------- */
  function buildMessage() {
    var obs = form.elements.observacoes.value.trim();
    var lines = [
      "Olá! Vim pelo site da " + (CFG.clinicName || "ÉLORA Odontologia") + " e gostaria de solicitar um agendamento.",
      "",
      "*Nome:* " + form.elements.nome.value.trim(),
      "*Telefone/WhatsApp:* " + form.elements.telefone.value.trim(),
      "*E-mail:* " + form.elements.email.value.trim(),
      "*Especialidade:* " + form.elements.especialidade.value,
      "*Data pretendida:* " + formatDate(form.elements.data.value),
      "*Período preferencial:* " + fieldValue("periodo"),
    ];
    if (obs) lines.push("*Observações:* " + obs);
    lines.push("", "Aguardo retorno para confirmar a disponibilidade. Obrigado(a)!");
    return lines.join("\n");
  }

  function renderSummary() {
    var rows = [
      ["Nome", form.elements.nome.value.trim()],
      ["Telefone", form.elements.telefone.value.trim()],
      ["E-mail", form.elements.email.value.trim()],
      ["Especialidade", form.elements.especialidade.value],
      ["Data pretendida", formatDate(form.elements.data.value)],
      ["Período", fieldValue("periodo")],
    ];
    var obs = form.elements.observacoes.value.trim();
    if (obs) rows.push(["Observações", obs]);

    summary.textContent = "";
    rows.forEach(function (r) {
      var wrap = document.createElement("div");
      var dt = document.createElement("dt"); dt.textContent = r[0];
      var dd = document.createElement("dd"); dd.textContent = r[1];
      wrap.appendChild(dt); wrap.appendChild(dd);
      summary.appendChild(wrap);
    });
  }

  /* ---------- Etapas ---------- */
  function showForm() {
    stepReview.hidden = true;
    stepForm.hidden = false;
    sentNote.hidden = true;
  }

  function showReview() {
    renderSummary();
    sendLink.href = U.whatsappUrl(buildMessage());
    stepForm.hidden = true;
    stepReview.hidden = false;
    sentNote.hidden = true;
    dialog.scrollTop = 0;
    reviewTitle.focus();
  }

  function open(specialty) {
    showForm();
    form.elements.data.min = todayISO();
    if (specialty) {
      var opt = Array.prototype.find.call(form.elements.especialidade.options, function (o) { return o.value === specialty || o.text === specialty; });
      if (opt) form.elements.especialidade.value = opt.value || opt.text;
    }
    U.openDialog(dialog);
    var first = form.elements.nome;
    if (first && !first.value) first.focus();
  }

  function init() {
    dialog = $("#booking-dialog");
    form = $("#booking-form");
    if (!dialog || !form || !U) return;

    stepForm = $("#booking-step-form");
    stepReview = $("#booking-step-review");
    summary = $("#booking-summary");
    sendLink = $("#booking-send");
    sentNote = $("#booking-sent-note");
    reviewTitle = $("#review-title");

    U.bindDialog(dialog);
    form.elements.data.min = todayISO();

    /* Qualquer botão com data-open-booking abre o modal. */
    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-open-booking]");
      if (!trigger) return;
      e.preventDefault();
      open(trigger.getAttribute("data-specialty"));
    });

    /* Máscara de telefone. */
    form.elements.telefone.addEventListener("input", function (e) {
      e.target.value = maskPhone(e.target.value);
    });

    /* Valida ao sair do campo e limpa o erro quando o usuário corrige. */
    ["nome", "telefone", "email", "especialidade", "data"].forEach(function (name) {
      var ctrl = form.elements[name];
      ctrl.addEventListener("blur", function () { if (ctrl.value || ctrl.hasAttribute("aria-invalid")) validateField(name, false); });
      ctrl.addEventListener("input", function () { if (ctrl.hasAttribute("aria-invalid")) validateField(name, false); });
      ctrl.addEventListener("change", function () { if (ctrl.hasAttribute("aria-invalid")) validateField(name, false); });
    });
    $$("input[name='periodo']", form).forEach(function (r) {
      r.addEventListener("change", function () { validateField("periodo", false); });
    });
    form.elements.consent.addEventListener("change", function () { validateField("consent", false); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (validateAll()) showReview();
    });

    $("#booking-edit").addEventListener("click", function () {
      showForm();
      form.elements.nome.focus();
    });

    sendLink.addEventListener("click", function () {
      /* O link abre o WhatsApp em outra aba; avisamos que ainda não há confirmação. */
      sentNote.hidden = false;
    });
  }

  window.EloraBooking = { open: open };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
