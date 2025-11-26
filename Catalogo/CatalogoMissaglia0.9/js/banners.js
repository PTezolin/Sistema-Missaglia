// banners.js - Sistema modular de banners para Missaglia Presentes
// Versão: 1.0.0 - Banners centralizados e reaproveitáveis

class BannersMissaglia {
  constructor() {
    this.banners = this.definirBanners();
    this.init();
  }

  // Dados centralizados de todos os banners
  definirBanners() {
    return {
      institucional: {
        id: "institucional",
        imagemDesktop: "assets/img/banner.jpg",
        imagemMobile: "assets/img/banner-mobile.jpg",
        titulo: "Bem-vindos à Missaglia Presentes",
        descricao: "Descubra nossa coleção de produtos sofisticadas",
        posicaoConteudo: "center",
        linkBotao: null,
        textoBotao: null,
      },
      aliancas: {
        id: "aliancas",
        imagemDesktop: "assets/img/banner-aliancas.jpg",
        imagemMobile: "assets/img/banner-aliancas-mobile.jpg",
        titulo: "Alianças que celebram o amor",
        descricao:
          "Descubra nossos modelos de alianças em ouro, prata e semi-joia, com acabamento artesanal e design atemporal.",
        posicaoConteudo: "left",
        linkBotao: "aliancas.html",
        textoBotao: "Ver Alianças",
      },
      relogios: {
        id: "relogios",
        imagemDesktop: "assets/img/banner-relogio.jpg",
        imagemMobile: "assets/img/banner-relogio-mobile.jpg",
        titulo: "Relógios de Pulso Elegantes",
        descricao:
          "Coleções das marcas Champion, Condor e Mormaii, com estilo, durabilidade e precisão para o seu dia a dia.",
        posicaoConteudo: "left",
        linkBotao: "relogios.html",
        textoBotao: "Ver Relógios",
      },
      relogiosParede: {
        id: "relogiosParede",
        imagemDesktop: "assets/img/banner-relogio-parede-despertador.jpg",
        imagemMobile: "assets/img/banner-relogio-parede-despertador-mobile.jpg",
        titulo: "Relógios de Parede Modernos",
        descricao:
          "Modelos elegantes que unem funcionalidade e decoração para diversos ambientes.",
        posicaoConteudo: "left",
        linkBotao: "relogios-parede.html",
        textoBotao: "Ver Modelos",
      },
      despertadores: {
        id: "despertadores",
        imagemDesktop: "assets/img/banner-despertador.jpg",
        imagemMobile: "assets/img/banner-despertador-mobile.jpg",
        titulo: "Elegância e Pontualidade",
        descricao:
          "Modelos silenciosos e modernos que aliam pontualidade e estilo para começar bem o dia.",
        posicaoConteudo: "left",
        linkBotao: "despertadores.html",
        textoBotao: "Ver Despertadores",
      },
      aliancaspaginas: {
        id: "aliancas",
        imagemDesktop: "assets/img/banner-aliancas.jpg",
        imagemMobile: "assets/img/banner-aliancas-mobile.jpg",
        titulo: "Alianças que celebram o amor",
        descricao:
          "Descubra nossos modelos de alianças em ouro, prata e semi-joia, com acabamento artesanal e design atemporal.",
        posicaoConteudo: "center",
      },
      aliancasouro: {
        id: "aliancas",
        imagemDesktop: "assets/img/banner-alianca-ouro.jpg",
        imagemMobile: "assets/img/banner-alianca-ouro.jpg",
        titulo: "Alianças de Ouro 18k",
        descricao:
          "Descubra nossas alianças em ouro, onde tradição e elegância se unem para celebrar o amor eterno com acabamento artesanal e design atemporal.",
        posicaoConteudo: "center",
      },
      aliancasbanhada: {
        id: "aliancas",
        imagemDesktop: "assets/img/banner-alianca-banhada.jpg",
        imagemMobile: "assets/img/banner-alianca-banhada.jpg",
        titulo: "Alianças Banhadas a Ouro",
        descricao:
          "Descubra nossas alianças em banhadas a ouro, onde tradição e elegância se unem para celebrar o amor eterno com acabamento artesanal e design atemporal.",
        posicaoConteudo: "center",
      },
      aliancasprata: {
        id: "aliancas",
        imagemDesktop: "assets/img/banner-alianca-prata.jpg",
        imagemMobile: "assets/img/banner-alianca-prata.jpg",
        titulo: "Alianças de Prata",
        descricao:
          "Descubra nossas alianças de prata, onde tradição e elegância se unem para celebrar o amor eterno com acabamento artesanal e design atemporal.",
        posicaoConteudo: "center",
      },
      aliancasrose: {
        id: "aliancas",
        imagemDesktop: "assets/img/banner-alianca-rose.jpg",
        imagemMobile: "assets/img/banner-alianca-rose.jpg",
        titulo: "Alianças Rose",
        descricao:
          "Descubra nossas alianças na tonalidade rose, que combinam sofisticação e romantismo em um design contemporâneo com acabamento artesanal e brilho delicado.",
        posicaoConteudo: "center",
      },
      aliancasbodas: {
        id: "aliancas",
        imagemDesktop: "assets/img/banner-alianca-bodas.jpg",
        imagemMobile: "assets/img/banner-alianca-bodas.jpg",
        titulo: "Alianças de Bodas",
        descricao:
          "Celebre seus anos de união com nossas alianças de bodas, criadas para renovar votos e simbolizar o amor duradouro com elegância e acabamento artesanal.",
        posicaoConteudo: "center",
      },
    };
  }

  init() {
    // Aguarda o DOM estar pronto
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.setup());
    } else {
      this.setup();
    }
  }

  setup() {
    // Verifica se existe o container de banners
    this.container = document.getElementById("heroBanners");
    if (!this.container) {
      console.warn("Container de banners não encontrado (#heroBanners)");
      return;
    }

    // Verifica se há banners configurados
    const bannersConfig = this.container.getAttribute("data-banners");
    if (!bannersConfig) {
      console.warn("Nenhum banner configurado no data-banners");
      return;
    }

    // Carrega os banners especificados
    this.loadBanners(bannersConfig.split(","));
  }

  // Método principal para carregar banners
  loadBanners(bannersIds) {
    if (!Array.isArray(bannersIds)) {
      bannersIds = [bannersIds];
    }

    const bannersFiltrados = bannersIds
      .map((id) => id.trim())
      .filter((id) => this.banners[id])
      .map((id) => this.banners[id]);

    if (bannersFiltrados.length === 0) {
      console.warn("Nenhum banner válido encontrado:", bannersIds);
      return;
    }

    this.renderizarBanners(bannersFiltrados);
  }

  // Renderiza os banners no container
  renderizarBanners(banners) {
    if (banners.length === 1) {
      // Banner único - sem carrossel
      this.renderizarBannerUnico(banners[0]);
    } else {
      // Múltiplos banners - com carrossel
      this.renderizarCarrossel(banners);
    }
  }

  // Renderiza um único banner (sem carrossel)
  renderizarBannerUnico(banner) {
    const bannerHTML = this.gerarBannerHTML(banner);
    this.container.innerHTML = bannerHTML;
    this.container.classList.add("banner-unico");

    // Aplica estilos específicos para banner único
    this.ajustarEstilosBannerUnico();

    // Ativa animações imediatamente para banner único
    setTimeout(() => this.ativarAnimacoesBannerUnico(), 100);
  }

  // Renderiza múltiplos banners com carrossel
  renderizarCarrossel(banners) {
    const slidesHTML = banners
      .map(
        (banner) =>
          `<li class="splide__slide">${this.gerarBannerHTML(banner)}</li>`
      )
      .join("");

    const carouselHTML = `
      <div class="splide" id="heroSplide">
        <div class="splide__track">
          <ul class="splide__list">
            ${slidesHTML}
          </ul>
        </div>
      </div>
    `;

    this.container.innerHTML = carouselHTML;
    this.container.classList.add("banner-carrossel");

    // Inicializa o carrossel
    this.inicializarCarrossel();
  }

  // Gera o HTML de um banner individual
  gerarBannerHTML(banner) {
    const classePosicao = `carousel-${banner.posicaoConteudo}`;
    const botaoHTML = banner.linkBotao
      ? `<a href="${banner.linkBotao}" class="carousel-btn">${banner.textoBotao}</a>`
      : "";

    return `
      <div class="carousel-slide">
        <picture>
          <source media="(max-width: 768px)" srcset="${banner.imagemMobile}">
          <img src="${banner.imagemDesktop}" 
               alt="${banner.titulo}" 
               class="carousel-image"
               loading="${banner.id === "institucional" ? "eager" : "lazy"}">
        </picture>
        <div class="carousel-content ${classePosicao}">
          <h2 class="carousel-title">${banner.titulo}</h2>
          <p class="carousel-description">${banner.descricao}</p>
          ${botaoHTML}
        </div>
      </div>
    `;
  }

  // Inicializa o carrossel Splide
  inicializarCarrossel() {
    const carouselElement = document.getElementById("heroSplide");
    if (!carouselElement) return;

    // Aguarda um frame para garantir que o DOM foi atualizado
    setTimeout(() => {
      if (typeof Splide !== "undefined") {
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

        // Ativa animações para o slide ativo
        this.carousel.on("moved", (newIndex) => {
          this.ativarAnimacoesSlideAtivo();
        });

        // Ativa animações do slide inicial
        setTimeout(() => {
          this.ativarAnimacoesSlideAtivo();
        }, 200);
      } else {
        console.error("Splide não carregado. Verifique a ordem dos scripts.");
      }
    }, 0);
  }

  // Ativa animações para slide ativo (carrossel)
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
        setTimeout(() => {
          element.style.opacity = "1";
          element.style.transform = "translateY(0)";
        }, 200);
      }
    });
  }

  // Ativa animações para banner único
  ativarAnimacoesBannerUnico() {
    const elements = [
      this.container.querySelector(".carousel-title"),
      this.container.querySelector(".carousel-description"),
      this.container.querySelector(".carousel-btn"),
    ];

    elements.forEach((element) => {
      if (element) {
        setTimeout(() => {
          element.style.opacity = "1";
          element.style.transform = "translateY(0)";
        }, 200);
      }
    });
  }

  // Ajusta estilos para banner único
  ajustarEstilosBannerUnico() {
    // Remove paginação se existir
    const pagination = this.container.querySelector(".splide__pagination");
    if (pagination) {
      pagination.style.display = "none";
    }
  }

  // Método para adicionar banner dinamicamente (uso avançado)
  adicionarBanner(bannerConfig) {
    const novoBanner = {
      id: bannerConfig.id || `banner-${Date.now()}`,
      imagemDesktop: bannerConfig.imagemDesktop,
      imagemMobile: bannerConfig.imagemMobile || bannerConfig.imagemDesktop,
      titulo: bannerConfig.titulo,
      descricao: bannerConfig.descricao,
      posicaoConteudo: bannerConfig.posicaoConteudo || "left",
      linkBotao: bannerConfig.linkBotao || null,
      textoBotao: bannerConfig.textoBotao || null,
    };

    this.banners[novoBanner.id] = novoBanner;
    return novoBanner.id;
  }

  // Método para obter banner por ID
  getBanner(id) {
    return this.banners[id];
  }

  // Método para listar todos os banners disponíveis
  listarBanners() {
    return Object.keys(this.banners);
  }
}

// Inicialização automática quando o DOM estiver pronto
let bannersInstance = null;

document.addEventListener("DOMContentLoaded", () => {
  bannersInstance = new BannersMissaglia();
});

// Export para uso global
window.BannersMissaglia = BannersMissaglia;
window.bannersInstance = bannersInstance;
