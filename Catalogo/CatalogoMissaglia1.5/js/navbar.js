// navbar.js - Sistema de navegação otimizado para Missaglia
// Versão: 4.0.0 - Refatoração completa para mobile

class NavbarMissaglia {
  constructor() {
    this.categorias = this.definirCategorias();
    this.timeouts = {};
    this.isMobileMenuOpen = false;
    this.init();
  }

  // Dados centralizados das categorias
  definirCategorias() {
    return [
      {
        nome: "Alianças",
        link: "aliancas.html",
        subcategorias: [
          { nome: "Ouro", link: "alianca-ouro.html" },
          { nome: "Prata", link: "alianca-prata.html" },
          { nome: "Folhada a Ouro", link: "alianca-banhada.html" },
          { nome: "Rose", link: "alianca-rose.html" },
          { nome: "Bodas", link: "alianca-bodas.html" },
        ],
      },
      {
        nome: "Anéis",
        link: "aneis.html",
        subcategorias: [
          { nome: "Liso", link: "aneis-liso.html" },
          { nome: "Zirconia", link: "aneis-zirconia.html" },
          { nome: "Solitários", link: "aneis-solitarios.html" },
          { nome: "Aparadores", link: "aneis-aparadores.html" },
          { nome: "Meia Aliança", link: "meia-alianca.html" },
          { nome: "Infantil", link: "aneis-infantil.html" },
        ],
      },
      {
        nome: "Brincos",
        link: "brincos.html",
        subcategorias: [
          { nome: "Liso", link: "brincos-liso.html" },
          { nome: "Zirconia", link: "brincos-zirconia.html" },
          { nome: "Argola Lisas", link: "argolas-lisas.html" },
          { nome: "Argola Cravejada", link: "argolas-cravejada.html" },
          { nome: "Perola", link: "brincos-perola.html" },
          { nome: "Infantil", link: "brincos-infantil.html" },
        ],
      },
      {
        nome: "Correntes",
        link: "correntes.html",
        subcategorias: [
          { nome: "Feminina", link: "correntes-feminina.html" },
          { nome: "Masculina", link: "correntes-masculina.html" },
          { nome: "Gargantilha", link: "gargantilhas.html" },
          { nome: "Escapulario", link: "escapularios.html" },
        ],
      },
      {
        nome: "Pingentes",
        link: "pingentes.html",
        subcategorias: [
          { nome: "Liso", link: "pingentes-liso.html" },
          { nome: "Zirconia", link: "pingentes-zirconia.html" },
          { nome: "Animais", link: "pingentes-animais.html" },
          { nome: "Religiosos", link: "pingentes-religiosos.html" },
          { nome: "Perola", link: "pingentes-perola.html" },
          { nome: "Menino e Menina", link: "pingentes-menino-menina.html" },
        ],
      },
      {
        nome: "Relógios",
        link: "relogios.html",
        subcategorias: [
          { nome: "Masculinos", link: "relogios-masculinos.html" },
          { nome: "Femininos", link: "relogios-femininos.html" },
          { nome: "Champion", link: "relogios-champion.html" },
          { nome: "Condor", link: "relogios-condor.html" },
          { nome: "Mormaii", link: "relogios-mormaii.html" },
          { nome: "Relógios de Parede", link: "relogios-parede.html" },
          { nome: "Despertadores", link: "despertadores.html" },
        ],
      },
      {
        nome: "Acessórios",
        link: "acessorios.html",
        subcategorias: [
          { nome: "Pulseiras", link: "pulseiras.html" },
          { nome: "Tornozeleiras", link: "tornozeleiras.html" },
          { nome: "Letras", link: "letras.html" },
          { nome: "Piercings", link: "piercings.html" },
          { nome: "Outros", link: "outros-acessorios.html" },
        ],
      },
    ];
  }

  init() {
    this.injetarNavbar();
    this.inicializarFuncionalidades();
  }

  // Templates HTML
  gerarTemplateNavbar() {
    return `
      <div class="navbar-missaglia" id="navbarMissaglia">
        <div class="navbar-desktop">
          ${this.gerarPrimeiraNavbar()}
          ${this.gerarSegundaNavbar()}
          ${this.gerarTerceiraNavbar()}
        </div>
        ${this.gerarNavbarMobile()}
        ${this.gerarMenuMobile()}
      </div>
    `;
  }

  gerarPrimeiraNavbar() {
    return `
      <div class="primeira-navbar">
        <div class="navbar-logo">
          <a href="index.html">
            <h1>Missaglia</h1>
          </a>
        </div>
        <div class="navbar-acoes">
          <div class="navbar-busca">
            <input type="text" class="busca-input" placeholder="Buscar produtos...">
            <i class="fas fa-search busca-icone" id="icone-busca"></i>
            <div class="busca-sugestoes"></div>
          </div>
          <div class="navbar-icones">
            <a href="#" class="icone-acao" id="iconeFavoritos" aria-label="Favoritos">
              <i class="far fa-heart"></i>
              <span class="icone-badge" id="badgeFavoritos">0</span>
            </a>
            <a href="#" class="icone-acao" id="iconeCarrinho" aria-label="Carrinho">
              <i class="fas fa-shopping-bag"></i>
              <span class="icone-badge" id="badgeCarrinho">0</span>
            </a>
          </div>
        </div>
      </div>
    `;
  }

  gerarSegundaNavbar() {
    return `
      <div class="segunda-navbar">
        <nav class="navbar-categorias">
          ${this.categorias
            .map(
              (cat) => `
            <div class="categoria-item" data-categoria="${cat.nome}">
              <a href="${cat.link}" class="categoria-link">${cat.nome}</a>
            </div>
          `
            )
            .join("")}
        </nav>
      </div>
    `;
  }

  gerarTerceiraNavbar() {
    return `
      <div class="terceira-navbar" id="terceiraNavbar">
        <nav class="navbar-subcategorias" id="navbarSubcategorias"></nav>
      </div>
    `;
  }

  gerarNavbarMobile() {
    return `
      <div class="navbar-mobile">
        <div class="navbar-mobile-logo">
          <a href="index.html">
            <h1>Missaglia</h1>
          </a>
        </div>
        <div class="navbar-mobile-icones">
          <a href="#" class="mobile-icone-acao" id="mobileFavoritos">
            <i class="far fa-heart"></i>
            <span class="icone-badge" id="mobileBadgeFavoritos">0</span>
          </a>
          <a href="#" class="mobile-icone-acao" id="mobileCarrinho">
            <i class="fas fa-shopping-bag"></i>
            <span class="icone-badge" id="mobileBadgeCarrinho">0</span>
          </a>
          <button class="mobile-icone-acao" id="mobileMenuAbrir" aria-label="Abrir menu">
            <i class="fas fa-bars"></i>
          </button>
        </div>
      </div>
    `;
  }

  gerarMenuMobile() {
    return `
      <div class="mobile-menu-overlay" id="mobileMenuOverlay"></div>
      <div class="mobile-menu" id="mobileMenu">
        <div class="mobile-menu-header">
          <div class="navbar-mobile-logo">
            <h1>Missaglia</h1>
          </div>
          <button class="mobile-menu-fechar" id="mobileMenuFechar" aria-label="Fechar menu">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="mobile-busca">
          <input type="text" class="mobile-busca-input" placeholder="Buscar produtos...">
          <i class="fas fa-search mobile-busca-icone"></i>
        </div>
        <nav class="mobile-navegacao" id="mobileNavegacao">
          <div class="mobile-categoria-titulo">Categorias</div>
          ${this.gerarMenuMobileCategorias()}
        </nav>
      </div>
    `;
  }

  gerarMenuMobileCategorias() {
    return this.categorias
      .map(
        (categoria) => `
      <div class="mobile-categoria-item">
        <button class="mobile-categoria-link" data-categoria="${
          categoria.nome
        }">
          <span>${categoria.nome}</span>
          <i class="fas fa-chevron-down mobile-categoria-icone"></i>
        </button>
        <div class="mobile-subcategorias" id="subcategorias-${categoria.nome}">
          ${categoria.subcategorias
            .map(
              (sub) => `
            <a href="${sub.link}" class="mobile-subcategoria-link">${sub.nome}</a>
          `
            )
            .join("")}
        </div>
      </div>
    `
      )
      .join("");
  }

  injetarNavbar() {
    const navbarHtml = this.gerarTemplateNavbar();
    document.body.insertAdjacentHTML("afterbegin", navbarHtml);
  }

  inicializarFuncionalidades() {
    this.inicializarDesktop();
    this.inicializarMobile();
    this.inicializarBusca();
    this.inicializarBadges();
    this.inicializarEventosGlobais();
  }

  // Funcionalidades Desktop
  inicializarDesktop() {
    this.inicializarHoverCategorias();
    this.inicializarSubcategorias();
  }

  inicializarHoverCategorias() {
    const categoriaItems = document.querySelectorAll(".categoria-item");
    const terceiraNavbar = document.getElementById("terceiraNavbar");

    categoriaItems.forEach((item) => {
      const categoriaNome = item.dataset.categoria;

      // Mouse enter
      item.addEventListener("mouseenter", () => {
        this.timeouts.hover = setTimeout(() => {
          this.mostrarSubcategorias(categoriaNome);
          terceiraNavbar.style.opacity = "1";
          terceiraNavbar.style.visibility = "visible";
        }, 150);
      });

      // Mouse leave
      item.addEventListener("mouseleave", () => {
        clearTimeout(this.timeouts.hover);
        this.timeouts.hide = setTimeout(() => {
          this.esconderSubcategorias();
          terceiraNavbar.style.opacity = "0";
          terceiraNavbar.style.visibility = "hidden";
        }, 200);
      });
    });

    // Prevenir esconder quando hover na terceira navbar
    terceiraNavbar.addEventListener("mouseenter", () => {
      clearTimeout(this.timeouts.hide);
    });

    terceiraNavbar.addEventListener("mouseleave", () => {
      this.timeouts.hide = setTimeout(() => {
        this.esconderSubcategorias();
        terceiraNavbar.style.opacity = "0";
        terceiraNavbar.style.visibility = "hidden";
      }, 200);
    });
  }

  inicializarSubcategorias() {
    const navbarSubcategorias = document.getElementById("navbarSubcategorias");
    navbarSubcategorias.innerHTML = "";
  }

  mostrarSubcategorias(categoriaNome) {
    const categoria = this.categorias.find((cat) => cat.nome === categoriaNome);
    const navbarSubcategorias = document.getElementById("navbarSubcategorias");

    if (categoria) {
      navbarSubcategorias.innerHTML = categoria.subcategorias
        .map(
          (sub) => `
        <a href="${sub.link}" class="subcategoria-link">${sub.nome}</a>
      `
        )
        .join("");

      // Atualizar estado ativo
      document.querySelectorAll(".categoria-link").forEach((link) => {
        link.classList.remove("ativo");
      });
      document
        .querySelector(`[data-categoria="${categoriaNome}"] .categoria-link`)
        ?.classList.add("ativo");
    }
  }

  esconderSubcategorias() {
    const navbarSubcategorias = document.getElementById("navbarSubcategorias");
    navbarSubcategorias.innerHTML = "";

    // Remover estado ativo
    document.querySelectorAll(".categoria-link").forEach((link) => {
      link.classList.remove("ativo");
    });
  }

  // Funcionalidades Mobile
  inicializarMobile() {
    this.inicializarMenuMobile();
    this.inicializarSubmenusMobile();
  }

  inicializarMenuMobile() {
    const abrirBtn = document.getElementById("mobileMenuAbrir");
    const fecharBtn = document.getElementById("mobileMenuFechar");
    const overlay = document.getElementById("mobileMenuOverlay");
    const menu = document.getElementById("mobileMenu");

    const abrirMenu = () => {
      menu.classList.add("ativo");
      overlay.classList.add("ativo");
      this.isMobileMenuOpen = true;
      document.body.style.overflow = "hidden";
    };

    const fecharMenu = () => {
      menu.classList.remove("ativo");
      overlay.classList.remove("ativo");
      this.isMobileMenuOpen = false;
      document.body.style.overflow = "";
      this.fecharTodosSubmenusMobile();
    };

    abrirBtn?.addEventListener("click", abrirMenu);
    fecharBtn?.addEventListener("click", fecharMenu);
    overlay?.addEventListener("click", fecharMenu);

    // Fechar com ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isMobileMenuOpen) {
        fecharMenu();
      }
    });
  }

  inicializarSubmenusMobile() {
    const categoriaLinks = document.querySelectorAll(".mobile-categoria-link");

    categoriaLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const categoriaNome = link.dataset.categoria;
        const subcategorias = document.getElementById(
          `subcategorias-${categoriaNome}`
        );

        // Alternar estado
        const estaAtivo = link.classList.contains("ativo");

        // Fechar todos primeiro
        this.fecharTodosSubmenusMobile();

        // Abrir se não estava ativo
        if (!estaAtivo) {
          link.classList.add("ativo");
          subcategorias.classList.add("ativo");
        }
      });
    });
  }

  fecharTodosSubmenusMobile() {
    document.querySelectorAll(".mobile-categoria-link").forEach((link) => {
      link.classList.remove("ativo");
    });
    document.querySelectorAll(".mobile-subcategorias").forEach((sub) => {
      sub.classList.remove("ativo");
    });
  }

  // Sistema de Busca
  inicializarBusca() {
    this.inicializarBuscaDesktop();
    this.inicializarBuscaMobile();
  }

  inicializarBuscaDesktop() {
    const buscaInput = document.querySelector(".busca-input");
    const sugestoes = document.querySelector(".busca-sugestoes");

    if (!buscaInput || !sugestoes) return;

    buscaInput.addEventListener("input", (e) => {
      const termo = e.target.value.trim();

      if (termo.length > 2) {
        this.mostrarSugestoes(termo, sugestoes);
        sugestoes.classList.add("ativo");
      } else {
        sugestoes.classList.remove("ativo");
      }
    });

    buscaInput.addEventListener("focus", () => {
      if (sugestoes.innerHTML.trim()) {
        sugestoes.classList.add("ativo");
      }
    });

    // Fechar sugestões ao clicar fora
    document.addEventListener("click", (e) => {
      if (!buscaInput.contains(e.target) && !sugestoes.contains(e.target)) {
        sugestoes.classList.remove("ativo");
      }
    });

    // Navegação por teclado
    buscaInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const primeiraSugestao = sugestoes.querySelector(".sugestao-item");
        primeiraSugestao?.focus();
      }
    });
  }

  inicializarBuscaMobile() {
    const buscaInput = document.querySelector(".mobile-busca-input");
    if (!buscaInput) return;

    buscaInput.addEventListener("input", (e) => {
      const termo = e.target.value.trim();
      // Implementar lógica de busca mobile se necessário
    });

    buscaInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        const termo = e.target.value.trim();
        if (termo) {
          this.executarBusca(termo);
        }
      }
    });
  }

  mostrarSugestoes(termo, container) {
    // Simular sugestões baseadas nas categorias
    const todasSubcategorias = this.categorias.flatMap(
      (cat) => cat.subcategorias
    );
    const sugestoes = todasSubcategorias
      .filter((sub) => sub.nome.toLowerCase().includes(termo.toLowerCase()))
      .slice(0, 5);

    container.innerHTML = sugestoes
      .map(
        (sugestao) => `
      <div class="sugestao-item" tabindex="0" data-link="${sugestao.link}">
        ${sugestao.nome}
      </div>
    `
      )
      .join("");

    // Adicionar eventos às sugestões
    container.querySelectorAll(".sugestao-item").forEach((item) => {
      item.addEventListener("click", () => {
        window.location.href = item.dataset.link;
      });

      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          window.location.href = item.dataset.link;
        }
      });
    });
  }

  executarBusca(termo) {
    // Implementar lógica de busca real aqui
    console.log("Executando busca por:", termo);
    // window.location.href = `busca.html?q=${encodeURIComponent(termo)}`;
  }

  // Sistema de Badges
  inicializarBadges() {
    this.atualizarBadges();
  }

  atualizarBadges() {
    // Simular dados - em produção, buscar do localStorage ou API
    const favoritos = parseInt(
      localStorage.getItem("favoritosMissaglia") || "0"
    );
    const carrinho = parseInt(localStorage.getItem("carrinhoMissaglia") || "0");

    // Atualizar badges desktop
    const badgeFavoritos = document.getElementById("badgeFavoritos");
    const badgeCarrinho = document.getElementById("badgeCarrinho");

    // Atualizar badges mobile
    const mobileBadgeFavoritos = document.getElementById(
      "mobileBadgeFavoritos"
    );
    const mobileBadgeCarrinho = document.getElementById("mobileBadgeCarrinho");

    if (badgeFavoritos) {
      badgeFavoritos.textContent = favoritos;
      badgeFavoritos.style.display = favoritos > 0 ? "flex" : "none";
    }

    if (badgeCarrinho) {
      badgeCarrinho.textContent = carrinho;
      badgeCarrinho.style.display = carrinho > 0 ? "flex" : "none";
    }

    if (mobileBadgeFavoritos) {
      mobileBadgeFavoritos.textContent = favoritos;
      mobileBadgeFavoritos.style.display = favoritos > 0 ? "flex" : "none";
    }

    if (mobileBadgeCarrinho) {
      mobileBadgeCarrinho.textContent = carrinho;
      mobileBadgeCarrinho.style.display = carrinho > 0 ? "flex" : "none";
    }
  }

  // Eventos Globais
  inicializarEventosGlobais() {
    // REMOVER COMPORTAMENTO DE ESCONDER NO SCROLL
    /*
  let ultimoScroll = 0;
  const navbar = document.getElementById("navbarMissaglia");

  window.addEventListener("scroll", () => {
    const scrollAtual = window.pageYOffset;

    if (scrollAtual > 100 && scrollAtual > ultimoScroll) {
      navbar.style.transform = "translateY(-100%)";
    } else {
      navbar.style.transform = "translateY(0)";
    }

    ultimoScroll = scrollAtual;
  });
  */

    // Manter apenas o resize observer para responsividade
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        if (entry.contentRect.width <= 767) {
          this.esconderSubcategorias();
        }
      }
    });

    resizeObserver.observe(document.body);
  }
}

// Inicialização quando DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  new NavbarMissaglia();
});

// Export para uso global (se necessário)
window.NavbarMissaglia = NavbarMissaglia;
