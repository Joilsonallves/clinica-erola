/* ==========================================================================
   ÉLORA Odontologia — configuração central
   --------------------------------------------------------------------------
   Tudo que precisa ser trocado antes da publicação está neste arquivo.
   Veja também o README.md (seção "Checklist antes de publicar").
   ========================================================================== */

/* Número de WhatsApp da clínica: DDI + DDD + número, somente dígitos.
   ATENÇÃO: este valor é demonstrativo e DEVE ser substituído antes de publicar. */
const WHATSAPP_NUMBER = "5571999999999";

window.ELORA_CONFIG = Object.freeze({
  whatsappNumber: WHATSAPP_NUMBER,

  /* Mensagem enviada pelo botão flutuante e pelos botões "Agendar pelo WhatsApp". */
  whatsappGreeting:
    "Olá! Vim pelo site da ÉLORA Odontologia e gostaria de agendar uma avaliação.",

  clinicName: "ÉLORA Odontologia",
  city: "Salvador - BA",

  /* Endereço DEMONSTRATIVO. Substitua pelo endereço real validado. */
  address: "Endereço demonstrativo, a ser informado pela clínica",

  /* Horários DEMONSTRATIVOS (exibidos no site e no rodapé). */
  hours: [
    { days: "Segunda a sexta", time: "8h às 19h" },
    { days: "Sábado", time: "8h às 12h" },
  ],

  /* Dias sem atendimento para o formulário (0 = domingo, 6 = sábado). */
  closedWeekdays: [0],

  /* Busca aberta no Google Maps. Troque pelo endereço completo quando houver. */
  mapsQuery: "Salvador, BA",

  /* Cole aqui a URL de incorporação (iframe src) do Google Maps quando houver
     endereço real validado. Enquanto estiver vazio, o mapa não é exibido. */
  mapsEmbedUrl: "",

  /* Agência desenvolvedora (crédito no rodapé). Preencha url para o logo virar link. */
  developer: { name: "Projetar", url: "", logo: "assets/logo/projetar.svg" },

  /* Redes sociais. Substitua pelos perfis reais da clínica. */
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    youtube: "https://www.youtube.com/",
    linkedin: "https://www.linkedin.com/",
  },
});

if (WHATSAPP_NUMBER === "5571999999999") {
  console.warn(
    "[ÉLORA] WHATSAPP_NUMBER ainda é o número demonstrativo. Substitua em js/config.js antes de publicar."
  );
}
