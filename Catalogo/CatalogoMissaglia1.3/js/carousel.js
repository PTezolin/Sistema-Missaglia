// carousel.js - Versão mínima e funcional
document.addEventListener("DOMContentLoaded", function () {
  // Configuração básica do Splide
  new Splide("#hero-carousel", {
    type: "fade",
    rewind: true,
    autoplay: true,
    interval: 6000,
    speed: 1000,
    pauseOnHover: true,
    pauseOnFocus: true,
    pagination: true,
    arrows: false,
    classes: {
      pagination: "splide__pagination custom-pagination",
    },
  }).mount();
});
