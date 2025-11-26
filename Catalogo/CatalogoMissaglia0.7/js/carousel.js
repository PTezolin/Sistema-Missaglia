// carousel.js - Sistema Hero Carousel para Missaglia Presentes
// Versão: 1.0.0 - Configuração Splide com fade e autoplay

class HeroCarousel {
  constructor() {
    this.carousel = null;
    this.init();
  }

  init() {
    // Aguarda o DOM estar pronto
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.setupCarousel());
    } else {
      this.setupCarousel();
    }
  }

  // No método setupCarousel(), atualize a configuração:
  setupCarousel() {
    const carouselElement = document.getElementById("heroSplide");
    if (!carouselElement) return;

    this.carousel = new Splide("#heroSplide", {
      type: "fade",
      rewind: true,
      pagination: true,
      arrows: false,
      autoplay: true,
      interval: 6000,
      speed: 1000,
      pauseOnHover: true,
      pauseOnFocus: true,

      // 🔥 NOVO: Melhora experiência mobile
      drag: true, // Permite arrastar
      waitForTransition: true,
      updateOnMove: true,

      // 🔥 NOVO: Otimizações para mobile
      breakpoints: {
        768: {
          pagination: true, // Garante paginação visível
          drag: true, // Permite arrastar
        },
      },

      classes: {
        pagination: "splide__pagination custom-pagination",
        page: "splide__pagination__page",
      },
    });

    this.carousel.mount();
    this.optimizePerformance();
    this.addAccessibilityListeners();
  }

  optimizePerformance() {
    // Preload de imagens para melhor performance
    const images = document.querySelectorAll(".carousel-image");
    images.forEach((img) => {
      if (img.complete) {
        this.applyImageStyles(img);
      } else {
        img.addEventListener("load", () => this.applyImageStyles(img));
      }
    });

    // Pausa autoplay quando a página não está visível
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.carousel.pause();
      } else {
        this.carousel.play();
      }
    });
  }

  applyImageStyles(img) {
    // Garante que as imagens estão otimizadas
    img.style.willChange = "transform";
    img.loading = "eager";
  }

  addAccessibilityListeners() {
    // Adiciona suporte a teclado para a paginação
    const paginationItems = document.querySelectorAll(
      ".splide__pagination__page"
    );

    paginationItems.forEach((item, index) => {
      item.setAttribute("tabindex", "0");
      item.setAttribute("aria-label", `Ir para slide ${index + 1}`);

      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.carousel.go(index);
        }
      });
    });

    // Anúncio de mudança de slide para leitores de tela
    this.carousel.on("moved", (newIndex) => {
      this.announceSlideChange(newIndex + 1);
    });
  }

  announceSlideChange(slideNumber) {
    // Cria um elemento para anunciar mudanças de slide
    let announcer = document.getElementById("carousel-announcer");

    if (!announcer) {
      announcer = document.createElement("div");
      announcer.id = "carousel-announcer";
      announcer.setAttribute("aria-live", "polite");
      announcer.setAttribute("aria-atomic", "true");
      announcer.style.cssText = `
                position: absolute;
                left: -10000px;
                width: 1px;
                height: 1px;
                overflow: hidden;
            `;
      document.body.appendChild(announcer);
    }

    announcer.textContent = `Slide ${slideNumber} de 5`;
  }

  // Métodos públicos para controle externo
  play() {
    if (this.carousel) {
      this.carousel.play();
    }
  }

  pause() {
    if (this.carousel) {
      this.carousel.pause();
    }
  }

  goToSlide(index) {
    if (this.carousel) {
      this.carousel.go(index);
    }
  }

  destroy() {
    if (this.carousel) {
      this.carousel.destroy();
    }
  }
}

// Inicialização automática
document.addEventListener("DOMContentLoaded", () => {
  new HeroCarousel();
});

// Export para uso externo (se necessário)
if (typeof module !== "undefined" && module.exports) {
  module.exports = HeroCarousel;
}
