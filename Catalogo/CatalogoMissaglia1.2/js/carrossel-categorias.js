// carousel-unificado.js - Controla todos os carrosseis do site

// ===== CARROSSEL HERO (BANNER PRINCIPAL) =====
class HeroCarousel {
  constructor() {
    this.carousel = null;
    this.init();
  }

  init() {
    const carouselElement = document.getElementById("heroSplide");
    if (!carouselElement) return;

    this.carousel = new Splide(carouselElement, {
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
    });

    this.carousel.mount();
  }
}

// ===== CARROSSEL DE CATEGORIAS DE PRODUTOS =====
class CategoriasProdutosCarousel {
  constructor() {
    this.carousel = null;
    this.init();
  }

  init() {
    const carouselElement = document.querySelector(
      "#carrossel-categorias-produtos .splide"
    );
    if (!carouselElement) {
      console.log(
        "Carrossel de categorias de produtos não encontrado - isso é normal se não estiver na página"
      );
      return;
    }

    this.carousel = new Splide(carouselElement, {
      type: "loop",
      rewind: true,
      autoplay: false,
      speed: 600,
      drag: true,
      arrows: false,
      pagination: true,
      perPage: 4,
      perMove: 1,
      gap: 0,
      padding: { left: 0, right: 0 },
      breakpoints: {
        1200: { perPage: 4 },
        1024: { perPage: 3 },
        768: { perPage: 2 },
        480: { perPage: 1 },
      },
    });

    this.carousel.mount();
    this.setupCustomControls();
  }

  setupCustomControls() {
    const prevBtn = document.querySelector(
      ".categorias-produtos-controle-prev"
    );
    const nextBtn = document.querySelector(
      ".categorias-produtos-controle-next"
    );

    if (prevBtn && this.carousel) {
      prevBtn.addEventListener("click", () => this.carousel.go("-"));
    }

    if (nextBtn && this.carousel) {
      nextBtn.addEventListener("click", () => this.carousel.go("+"));
    }
  }
}

// ===== INICIALIZAÇÃO GERAL =====
document.addEventListener("DOMContentLoaded", function () {
  // Inicializa o carrossel hero se existir na página
  const heroCarousel = document.getElementById("heroSplide");
  if (heroCarousel) {
    new HeroCarousel();
  }

  // Inicializa o carrossel de categorias se existir na página
  const categoriasCarousel = document.querySelector(
    "#carrossel-categorias-produtos"
  );
  if (categoriasCarousel) {
    new CategoriasProdutosCarousel();
  }

  console.log("Carrosseis Missaglia inicializados com sucesso!");
});
