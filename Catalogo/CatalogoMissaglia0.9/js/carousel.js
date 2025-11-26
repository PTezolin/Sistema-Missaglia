// carousel.js - Versão compatível com sistema modular
// Versão: 1.1.0 - Compatível com BannersMissaglia

class HeroCarousel {
  constructor() {
    this.carousel = null;
    // 🔥 CORREÇÃO: Não inicializa automaticamente
    // A inicialização agora é feita pelo BannersMissaglia
  }

  // Método para inicialização manual
  init(containerId = "heroSplide") {
    this.setupCarousel(containerId);
  }

  setupCarousel(containerId) {
    const carouselElement = document.getElementById(containerId);
    if (!carouselElement) {
      console.warn(`Elemento do carrossel não encontrado: #${containerId}`);
      return;
    }

    this.carousel = new Splide(`#${containerId}`, {
      type: "fade",
      rewind: true,
      pagination: true,
      arrows: false,
      autoplay: true,
      interval: 6000,
      speed: 1000,
      pauseOnHover: true,
      pauseOnFocus: true,
      drag: true,
      waitForTransition: true,
      updateOnMove: true,
      breakpoints: {
        768: {
          pagination: true,
          drag: true,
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

    // 🔥 CORREÇÃO: Configura evento para animações
    this.carousel.on("moved", (newIndex) => {
      this.ativarAnimacoesSlideAtivo();
    });

    // Ativa animações do slide inicial
    setTimeout(() => {
      this.ativarAnimacoesSlideAtivo();
    }, 100);
  }

  // 🔥 NOVO MÉTODO: Ativa animações do slide ativo
  ativarAnimacoesSlideAtivo() {
    const activeSlide = document.querySelector(".splide__slide.is-active");
    if (!activeSlide) return;

    const elements = [
      activeSlide.querySelector(".carousel-title"),
      activeSlide.querySelector(".carousel-description"),
      activeSlide.querySelector(".carousel-btn"),
    ];

    elements.forEach((element) => {
      if (element) {
        element.style.opacity = "1";
        element.style.transform = "translateY(0)";
      }
    });
  }

  // ... (restante dos métodos permanece igual)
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
      if (document.hidden && this.carousel) {
        this.carousel.pause();
      } else if (this.carousel) {
        this.carousel.play();
      }
    });
  }

  applyImageStyles(img) {
    img.style.willChange = "transform";
  }

  addAccessibilityListeners() {
    const paginationItems = document.querySelectorAll(
      ".splide__pagination__page"
    );

    paginationItems.forEach((item, index) => {
      item.setAttribute("tabindex", "0");
      item.setAttribute("aria-label", `Ir para slide ${index + 1}`);

      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (this.carousel) {
            this.carousel.go(index);
          }
        }
      });
    });

    if (this.carousel) {
      this.carousel.on("moved", (newIndex) => {
        this.announceSlideChange(newIndex + 1);
      });
    }
  }

  announceSlideChange(slideNumber) {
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

    announcer.textContent = `Slide ${slideNumber}`;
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

// 🔥 CORREÇÃO: Não inicializa automaticamente
// A inicialização agora é controlada pelo BannersMissaglia

// Export para uso externo
window.HeroCarousel = HeroCarousel;
