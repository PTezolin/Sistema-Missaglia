/* =====================================================
   CATEGORIAS CAROUSEL - REFATORADO (COM CLASSES SEGMENTO)
   Missaglia Presentes
   ===================================================== */

class SegmentoCarousel {
  constructor() {
    this.carousel = null;
    this.init();
  }

  init() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.setupCarousel());
    } else {
      this.setupCarousel();
    }
  }

  setupCarousel() {
    const carouselElement = document.querySelector(
      "#segmento-carousel .splide"
    );

    if (!carouselElement) {
      console.warn("Elemento do carrossel de segmentos não encontrado");
      return;
    }

    this.carousel = new Splide(carouselElement, {
      type: "loop",
      rewind: true,

      // AUTOPLAY CONFIGURADO CORRETAMENTE
      autoplay: true,
      interval: 4000, // 4 segundos entre transições
      pauseOnHover: true,
      pauseOnFocus: true,

      speed: 600,
      easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      drag: true,
      dragMinThreshold: {
        mouse: 4,
        touch: 10,
      },
      flickPower: 300,
      arrows: false,
      pagination: true,
      perPage: 5,
      perMove: 1,
      gap: "0px",
      padding: { left: "0px", right: "0px" },
      focus: "center",
      trimSpace: false,
      updateOnMove: true,

      breakpoints: {
        // Desktop grande
        1600: {
          perPage: 5,
          gap: "0px",
        },
        // Desktop
        1200: {
          perPage: 4,
          gap: "0px",
        },
        // Tablet grande
        1024: {
          perPage: 3,
          gap: "0px",
        },
        // Tablet
        768: {
          perPage: 3,
          gap: "0px",
          padding: { left: "8px", right: "8px" },
        },
        // Mobile grande
        600: {
          perPage: 2,
          gap: "0px",
          padding: { left: "6px", right: "6px" },
        },
        // Mobile médio
        480: {
          perPage: 2,
          gap: "0px",
          padding: { left: "5px", right: "5px" },
        },
        // Mobile pequeno
        360: {
          perPage: 2,
          gap: "0px",
          padding: { left: "4px", right: "4px" },
        },
      },
    });

    this.carousel.mount();
    this.setupCustomControls();
    this.setupEventListeners();
  }

  setupCustomControls() {
    const prevBtn = document.querySelector(".segmento-controle-prev");
    const nextBtn = document.querySelector(".segmento-controle-next");

    if (prevBtn && this.carousel) {
      prevBtn.addEventListener("click", () => {
        this.carousel.go("<");
        // Reinicia o autoplay após clique manual
        if (this.carousel.Components.Autoplay) {
          this.carousel.Components.Autoplay.pause();
          setTimeout(() => {
            this.carousel.Components.Autoplay.play();
          }, 4000);
        }
      });
    }

    if (nextBtn && this.carousel) {
      nextBtn.addEventListener("click", () => {
        this.carousel.go(">");
        // Reinicia o autoplay após clique manual
        if (this.carousel.Components.Autoplay) {
          this.carousel.Components.Autoplay.pause();
          setTimeout(() => {
            this.carousel.Components.Autoplay.play();
          }, 4000);
        }
      });
    }
  }

  setupEventListeners() {
    if (!this.carousel) return;

    this.carousel.on("moved", (newIndex) => {
      // Analytics ou outras ações podem ser adicionadas aqui
      console.log("Carrossel movido para o slide:", newIndex);
    });

    this.carousel.on("autoplay:play", () => {
      console.log("Autoplay iniciado");
    });

    this.carousel.on("autoplay:pause", () => {
      console.log("Autoplay pausado");
    });

    this.carousel.on("drag", () => {
      const track = document.querySelector("#segmento-carousel .splide__track");
      if (track) {
        track.style.cursor = "grabbing";
      }
      // Pausa autoplay durante o drag
      if (this.carousel.Components.Autoplay) {
        this.carousel.Components.Autoplay.pause();
      }
    });

    this.carousel.on("dragged", () => {
      const track = document.querySelector("#segmento-carousel .splide__track");
      if (track) {
        track.style.cursor = "grab";
      }
      // Reinicia autoplay após drag
      if (this.carousel.Components.Autoplay) {
        setTimeout(() => {
          this.carousel.Components.Autoplay.play();
        }, 3000);
      }
    });

    // Pausa em hover (já configurado no Splide, mas adicionamos log)
    const carouselElement = document.querySelector("#segmento-carousel");
    if (carouselElement) {
      carouselElement.addEventListener("mouseenter", () => {
        console.log("Mouse entrou - autoplay pausado");
      });

      carouselElement.addEventListener("mouseleave", () => {
        console.log("Mouse saiu - autoplay retomado");
      });
    }
  }

  // Método para iniciar/parar autoplay manualmente
  toggleAutoplay() {
    if (this.carousel && this.carousel.Components.Autoplay) {
      if (this.carousel.Components.Autoplay.isPaused()) {
        this.carousel.Components.Autoplay.play();
      } else {
        this.carousel.Components.Autoplay.pause();
      }
    }
  }

  // Método para definir intervalo do autoplay
  setAutoplayInterval(interval) {
    if (this.carousel && this.carousel.Components.Autoplay) {
      this.carousel.options.interval = interval;
      this.carousel.Components.Autoplay._interval = interval;
    }
  }

  destroy() {
    if (this.carousel) {
      this.carousel.destroy();
      this.carousel = null;
    }
  }

  goToSlide(index) {
    if (this.carousel) {
      this.carousel.go(index);
    }
  }

  refresh() {
    if (this.carousel) {
      this.carousel.refresh();
    }
  }
}

// Inicialização automática
let segmentoCarouselInstance = null;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    segmentoCarouselInstance = new SegmentoCarousel();
  });
} else {
  segmentoCarouselInstance = new SegmentoCarousel();
}

// Exporta para uso global
window.SegmentoCarousel = SegmentoCarousel;
window.segmentoCarouselInstance = segmentoCarouselInstance;
