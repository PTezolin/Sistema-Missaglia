// navbar.js - Sistema de navegação otimizado para Missaglia
// Versão: 3.0.1 - Contadores vazios para sacola e favoritos

class NavbarMissaglia {
  constructor() {
    this.categorias = this.definirCategorias();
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

  // Template HTML limpo e organizado
  gerarTemplateNavbar() {
    return `
            <div class="navbar-missaglia" id="navbarMissaglia">
                <!-- Desktop -->
                <div class="navbar-desktop">
                    ${this.gerarPrimeiraNavbar()}
                    ${this.gerarSegundaNavbar()}
                    ${this.gerarTerceiraNavbar()}
                </div>

                <!-- Mobile -->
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
                        <i class="fas fa-search busca-icone"></i>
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
                
                <div class="mobile-menu-rodape">
                    <a href="https://wa.me/5519993338368" class="mobile-whatsapp" target="_blank">
                        <i class="fab fa-whatsapp"></i>
                        Fale conosco
                    </a>
                </div>
            </div>
        `;
  }

  gerarMenuMobileCategorias() {
    return this.categorias
      .map(
        (categoria) => `
            <div class="mobile-categoria-item">
                <a href="${
                  categoria.link
                }" class="mobile-categoria-link" data-categoria="${
          categoria.nome
        }">
                    <span>${categoria.nome}</span>
                    ${
                      categoria.subcategorias.length
                        ? '<i class="fas fa-chevron-down mobile-categoria-icone"></i>'
                        : ""
                    }
                </a>
                ${
                  categoria.subcategorias.length
                    ? `
                    <div class="mobile-subcategorias" id="subcategorias-${categoria.nome.toLowerCase()}">
                        ${categoria.subcategorias
                          .map(
                            (sub) => `
                            <a href="${sub.link}" class="mobile-subcategoria-link">${sub.nome}</a>
                        `
                          )
                          .join("")}
                    </div>
                `
                    : ""
                }
            </div>
        `
      )
      .join("");
  }

  injetarNavbar() {
    // Remove navbar antiga se existir
    const navbarAntiga = document.querySelector(".cabecalho");
    if (navbarAntiga) navbarAntiga.remove();

    // Injeta nova navbar
    document.body.insertAdjacentHTML("afterbegin", this.gerarTemplateNavbar());
  }

  inicializarFuncionalidades() {
    this.inicializarDropdowns();
    this.inicializarMobile();
    this.inicializarBusca();
    this.inicializarContadores();
    this.inicializarScroll();
    this.destacarCategoriaAtiva();
  }

  inicializarDropdowns() {
    const categoriaItems = document.querySelectorAll(".categoria-item");
    const terceiraNavbar = document.getElementById("terceiraNavbar");
    const navbarSubcategorias = document.getElementById("navbarSubcategorias");

    let timeoutEntrada, timeoutSaida;

    categoriaItems.forEach((item) => {
      const categoriaNome = item.getAttribute("data-categoria");
      const categoria = this.categorias.find(
        (cat) => cat.nome === categoriaNome
      );

      item.addEventListener("mouseenter", () => {
        clearTimeout(timeoutSaida);

        timeoutEntrada = setTimeout(() => {
          if (categoria?.subcategorias?.length) {
            this.mostrarSubcategorias(
              categoria,
              navbarSubcategorias,
              terceiraNavbar
            );
          }
        }, 150);
      });

      item.addEventListener("mouseleave", () => {
        clearTimeout(timeoutEntrada);
        timeoutSaida = setTimeout(() => {
          this.esconderTerceiraNavbar(terceiraNavbar);
        }, 200);
      });
    });

    // Eventos para a terceira navbar
    if (terceiraNavbar) {
      terceiraNavbar.addEventListener("mouseenter", () =>
        clearTimeout(timeoutSaida)
      );
      terceiraNavbar.addEventListener("mouseleave", () => {
        timeoutSaida = setTimeout(
          () => this.esconderTerceiraNavbar(terceiraNavbar),
          200
        );
      });
    }
  }

  mostrarSubcategorias(categoria, container, navbar) {
    const html = categoria.subcategorias
      .map(
        (sub) => `
            <a href="${sub.link}" class="subcategoria-link">${sub.nome}</a>
        `
      )
      .join("");

    container.innerHTML = html;
    navbar.style.opacity = "1";
    navbar.style.visibility = "visible";
  }

  esconderTerceiraNavbar(navbar) {
    if (navbar) {
      navbar.style.opacity = "0";
      navbar.style.visibility = "hidden";
    }
  }

  inicializarMobile() {
    const menuAbrir = document.getElementById("mobileMenuAbrir");
    const menuFechar = document.getElementById("mobileMenuFechar");
    const menuOverlay = document.getElementById("mobileMenuOverlay");
    const menu = document.getElementById("mobileMenu");

    if (menuAbrir && menuFechar && menuOverlay && menu) {
      const abrirMenu = () => {
        menu.classList.add("ativo");
        menuOverlay.classList.add("ativo");
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden"; // 🔥 ADICIONADO
      };

      const fecharMenu = () => {
        menu.classList.remove("ativo");
        menuOverlay.classList.remove("ativo");
        document.body.style.overflow = "";
        document.documentElement.style.overflow = ""; // 🔥 ADICIONADO
      };

      menuAbrir.addEventListener("click", abrirMenu);
      menuFechar.addEventListener("click", fecharMenu);
      menuOverlay.addEventListener("click", fecharMenu);

      // Accordion mobile
      this.inicializarAccordionMobile();
    }
  }

  inicializarAccordionMobile() {
    const categoriaLinks = document.querySelectorAll(".mobile-categoria-link");

    categoriaLinks.forEach((link) => {
      const hasIcone = link.querySelector(".mobile-categoria-icone");

      if (hasIcone) {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          const categoriaNome = link.getAttribute("data-categoria");
          const subcategorias = document.getElementById(
            `subcategorias-${categoriaNome.toLowerCase()}`
          );

          if (subcategorias) {
            // Fecha outros
            document
              .querySelectorAll(".mobile-subcategorias.ativo")
              .forEach((sub) => {
                if (sub !== subcategorias) {
                  sub.classList.remove("ativo");
                  sub.previousElementSibling.classList.remove("ativo");
                }
              });

            // Alterna atual
            subcategorias.classList.toggle("ativo");
            link.classList.toggle("ativo");
          }
        });
      }
    });
  }

  inicializarBusca() {
    const buscaInput = document.querySelector(".busca-input");
    const buscaSugestoes = document.querySelector(".busca-sugestoes");
    const mobileBuscaInput = document.querySelector(".mobile-busca-input");

    const sugestoes = [
      "Alianças de Ouro",
      "Anéis Solitários",
      "Brincos de Argola",
      "Correntes Masculinas",
      "Relógios Champion",
      "Pingentes de Zircônia",
    ];

    if (buscaInput && buscaSugestoes) {
      buscaInput.addEventListener("input", (e) => {
        const termo = e.target.value.toLowerCase().trim();

        if (termo.length > 2) {
          const filtradas = sugestoes.filter((s) =>
            s.toLowerCase().includes(termo)
          );

          if (filtradas.length) {
            buscaSugestoes.innerHTML = filtradas
              .map(
                (s) => `
                            <div class="sugestao-item">${s}</div>
                        `
              )
              .join("");
            buscaSugestoes.classList.add("ativo");
          } else {
            buscaSugestoes.classList.remove("ativo");
          }
        } else {
          buscaSugestoes.classList.remove("ativo");
        }
      });

      // Fechar sugestões ao clicar fora
      document.addEventListener("click", (e) => {
        if (
          !buscaInput.contains(e.target) &&
          !buscaSugestoes.contains(e.target)
        ) {
          buscaSugestoes.classList.remove("ativo");
        }
      });

      // Buscar ao pressionar Enter
      buscaInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          this.realizarBusca(e.target.value);
        }
      });
    }

    // Busca mobile
    if (mobileBuscaInput) {
      mobileBuscaInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          this.realizarBusca(e.target.value);
        }
      });
    }
  }

  inicializarContadores() {
    // 🔥 ALTERADO: Contadores começam vazios (0)
    const favoritosCount = 0; // Alterado de 3 para 0
    const carrinhoCount = 0; // Alterado de 2 para 0

    this.atualizarBadge("badgeFavoritos", favoritosCount);
    this.atualizarBadge("badgeCarrinho", carrinhoCount);
    this.atualizarBadge("mobileBadgeFavoritos", favoritosCount);
    this.atualizarBadge("mobileBadgeCarrinho", carrinhoCount);

    // Eventos dos ícones (mantidos para futura funcionalidade)
    document
      .querySelectorAll("#iconeFavoritos, #mobileFavoritos")
      .forEach((icone) => {
        icone.addEventListener("click", function (e) {
          e.preventDefault();
          // Lógica para abrir favoritos (futura implementação)
          console.log("Abrir favoritos");
        });
      });

    document
      .querySelectorAll("#iconeCarrinho, #mobileCarrinho")
      .forEach((icone) => {
        icone.addEventListener("click", function (e) {
          e.preventDefault();
          // Lógica para abrir carrinho (futura implementação)
          console.log("Abrir carrinho");
        });
      });
  }

  atualizarBadge(badgeId, count) {
    const badge = document.getElementById(badgeId);
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? "flex" : "none"; // 🔥 Badge só aparece se count > 0
    }
  }

  inicializarScroll() {
    let ultimoScroll = 0;
    const navbar = document.getElementById("navbarMissaglia");

    if (navbar) {
      window.addEventListener("scroll", () => {
        const scrollAtual = window.pageYOffset;

        if (scrollAtual > ultimoScroll && scrollAtual > 100) {
          navbar.style.transform = "translateY(-100%)";
        } else {
          navbar.style.transform = "translateY(0)";
        }

        ultimoScroll = scrollAtual;
      });
    }
  }

  destacarCategoriaAtiva() {
    const urlAtual = window.location.pathname;
    const nomeArquivo = urlAtual.split("/").pop();

    // Destacar na navbar desktop
    document.querySelectorAll(".categoria-link").forEach((link) => {
      if (link.getAttribute("href") === nomeArquivo) {
        link.classList.add("ativo");
      }
    });

    // Destacar no mobile
    document
      .querySelectorAll(".mobile-categoria-link, .mobile-subcategoria-link")
      .forEach((link) => {
        if (link.getAttribute("href") === nomeArquivo) {
          link.classList.add("ativo");
        }
      });
  }

  realizarBusca(termo) {
    if (termo.trim()) {
      window.location.href = `busca.html?q=${encodeURIComponent(termo)}`;
    }
  }
}

// Inicialização quando DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  new NavbarMissaglia();
});
