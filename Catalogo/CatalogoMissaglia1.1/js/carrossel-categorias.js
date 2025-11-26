// Inicialização do carrossel com Splide - VERSÃO COM SLIDES PARCIAIS
class CarrosselCategorias {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.splide = null;
    this.splideContainer = this.container.querySelector(".splide-container");
    this.isMobile = window.innerWidth <= 767;

    this.init();
  }

  init() {
    const splideElement = this.container.querySelector(".splide");

    if (!splideElement) return;

    // CONFIGURAÇÕES OTIMIZADAS PARA DESKTOP COM SLIDES PARCIAIS
    const baseConfig = {
      type: "loop",
      drag: "free",
      focus: "center",
      gap: "1rem",
      pagination: !this.isMobile,
      arrows: !this.isMobile,
      speed: 600,
      easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      padding: { left: "10%", right: "10%" }, // PADDING ASSIMÉTRICO PARA SLIDES PARCIAIS
      autoplay: true, // AUTOPLAY ATIVO EM TODOS OS DISPOSITIVOS
      interval: 4000,
      pauseOnHover: true,
      pauseOnFocus: true,
      resetProgress: false,
      classes: {
        pagination: "splide__pagination custom-pagination",
      },
      breakpoints: {
        // MOBILE - COM AUTOPLAY ATIVO
        767: {
          perPage: 2,
          gap: "0.5rem",
          arrows: false,
          pagination: false,
          padding: "0.5rem",
          dragMinThreshold: 5,
          autoplay: true, // AUTOPLAY ATIVO NO MOBILE
          interval: 4000, // MESMO INTERVALO
          type: "loop",
          trimSpace: true,
        },
        480: {
          perPage: 2,
          gap: "0.4rem",
          padding: "0.4rem",
          autoplay: true, // AUTOPLAY ATIVO NO MOBILE
          interval: 4000, // MESMO INTERVALO
          type: "loop",
          trimSpace: true,
        },
        360: {
          perPage: 2,
          gap: "0.3rem",
          padding: "0.3rem",
          autoplay: true, // AUTOPLAY ATIVO NO MOBILE
          interval: 4000, // MESMO INTERVALO
          type: "loop",
          trimSpace: true,
        },
      },
    };

    // CONFIGURAÇÃO DESKTOP COM SLIDES PARCIAIS
    if (!this.isMobile) {
      baseConfig.perPage = 3; // 3 slides visíveis (1 completo + 2 parciais)
      baseConfig.focus = 0; // Foco no primeiro slide completo
      baseConfig.padding = { left: "15%", right: "15%" }; // 15% de cada lado para mostrar partes dos slides laterais
      baseConfig.trimSpace = false; // Importante para mostrar os slides parciais
    }

    try {
      // Inicializar Splide
      this.splide = new Splide(splideElement, baseConfig);
      this.splide.mount();

      // Forçar apenas 2 bolinhas na paginação
      this.limitPagination();

      // Aplicar estilos customizados aos botões
      this.customizeArrows();

      // CORREÇÃO MOBILE: Prevenir vazamento após inicialização
      this.preventMobileOverflow();

      // Aplicar estilos específicos para slides parciais no desktop
      if (!this.isMobile) {
        this.stylePartialSlides();
      }
    } catch (error) {
      console.error("Erro ao inicializar Splide:", error);
    }

    // Event listener para resize
    this.setupResizeHandler();
  }

  // NOVO MÉTODO: Estilizar slides parciais no desktop
  stylePartialSlides() {
    setTimeout(() => {
      const slides = this.container.querySelectorAll(".splide__slide");
      slides.forEach((slide, index) => {
        // Aplicar transição suave para os slides
        slide.style.transition = "transform 0.3s ease, opacity 0.3s ease";
      });
    }, 100);
  }

  // MÉTODO: Prevenir vazamento no mobile
  preventMobileOverflow() {
    if (!this.isMobile) return;

    setTimeout(() => {
      const track = this.container.querySelector(".splide__track");
      const list = this.container.querySelector(".splide__list");

      if (track && list) {
        // Garantir que não haja overflow horizontal
        track.style.overflow = "hidden";
        track.style.width = "100%";

        // Calcular largura máxima baseada nos slides
        const slides = this.container.querySelectorAll(".splide__slide");
        if (slides.length > 0) {
          const slideWidth = slides[0].offsetWidth;
          const gap = 8; // 0.5rem ≈ 8px
          const maxWidth = (slideWidth + gap) * 2; // 2 slides + gap

          list.style.maxWidth = `${maxWidth}px`;
          list.style.margin = "0 auto";
        }
      }
    }, 100);
  }

  customizeArrows() {
    // Garantir que os botões tenham os estilos corretos
    setTimeout(() => {
      const arrows = this.container.querySelectorAll(".splide__arrow");
      arrows.forEach((arrow) => {
        // Aplicar estilos diretamente para garantir
        arrow.style.backgroundColor = "var(--preto-primario)";
        arrow.style.border = "2px solid var(--branco-primario)";
        arrow.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.3)";

        const svg = arrow.querySelector("svg");
        if (svg) {
          svg.style.fill = "var(--branco-primario)";
        }
      });
    }, 100);
  }

  setupResizeHandler() {
    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const newIsMobile = window.innerWidth <= 767;

        if (newIsMobile !== this.isMobile && this.splide) {
          this.isMobile = newIsMobile;
          this.splide.destroy();
          this.init();
        }
      }, 250);
    });
  }

  limitPagination() {
    if (this.isMobile) return;

    setTimeout(() => {
      const paginationItems = this.container.querySelectorAll(
        ".splide__pagination li"
      );
      paginationItems.forEach((item, index) => {
        if (index >= 2) {
          item.style.display = "none";
        }
      });
    }, 100);
  }
}

// INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", function () {
  const carrosselContainer = document.getElementById("carrossel-categorias");

  if (!carrosselContainer) return;

  if (typeof Splide === "undefined") {
    console.log("Carregando Splide.js...");

    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/dist/js/splide.min.js";
    script.onload = function () {
      setTimeout(() => {
        new CarrosselCategorias("carrossel-categorias");
      }, 100);
    };
    script.onerror = function () {
      console.error("Falha ao carregar Splide.js");
    };
    document.head.appendChild(script);

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/dist/css/splide.min.css";
    document.head.appendChild(link);
  } else {
    new CarrosselCategorias("carrossel-categorias");
  }
});
