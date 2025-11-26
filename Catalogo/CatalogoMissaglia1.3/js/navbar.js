// navbar.js - Sistema de navegação tripla para Missaglia Presentes
// Versão: 2.3.0 - Terceira navbar centralizada na página
// Autor: Missaglia Presentes

document.addEventListener("DOMContentLoaded", function () {
  // REMOVA completamente a navbar antiga se existir
  const navbarAntiga = document.querySelector(".cabecalho");
  if (navbarAntiga) {
    navbarAntiga.remove();
  }

  // Estrutura HTML da nova navbar COM TERCEIRA NAVBAR CENTRALIZADA
  const navbarHTML = `
    <!-- NAVBAR MISSAGLIA - VERSÃO TRIPLA -->
    <div class="navbar-missaglia" id="navbarMissaglia">
      <!-- Primeira Navbar -->
      <div class="primeira-navbar">
        <!-- Logo -->
        <div class="navbar-logo">
          <a href="index.html">
            <h1>Missaglia</h1>
          </a>
        </div>
        
        <!-- Container de Ações -->
        <div class="navbar-acoes">
          <!-- Barra de Busca -->
          <div class="navbar-busca">
            <input type="text" class="busca-input" placeholder="Buscar produtos...">
            <i class="fas fa-search busca-icone"></i>
            <div class="busca-sugestoes">
              <!-- Sugestões serão preenchidas via JavaScript -->
            </div>
          </div>
          
          <!-- Ícones de Ação -->
          <div class="navbar-icones">
            <!-- Favoritos -->
            <a href="#" class="icone-acao" id="iconeFavoritos" aria-label="Favoritos">
              <i class="far fa-heart"></i>
              <span class="icone-badge" id="badgeFavoritos" style="display: none;">0</span>
            </a>
            
            <!-- Carrinho -->
            <a href="#" class="icone-acao" id="iconeCarrinho" aria-label="Carrinho de compras">
              <i class="fas fa-shopping-bag"></i>
              <span class="icone-badge" id="badgeCarrinho" style="display: none;">0</span>
            </a>
          </div>
        </div>
      </div>
      
      <!-- Segunda Navbar -->
      <div class="segunda-navbar">
        <nav class="navbar-categorias">
          <!-- Categorias serão preenchidas via JavaScript -->
        </nav>
      </div>
      
      <!-- Terceira Navbar (Dropdown Global) -->
      <div class="terceira-navbar" id="terceiraNavbarGlobal">
        <nav class="navbar-subcategorias" id="navbarSubcategorias">
          <!-- Subcategorias serão preenchidas dinamicamente -->
        </nav>
      </div>
      
      <!-- Navbar Mobile -->
      <div class="navbar-mobile">
        <!-- Logo Mobile -->
        <div class="navbar-mobile-logo">
          <a href="index.html">
            <h1>Missaglia</h1>
          </a>
        </div>
        
        <!-- Ícones Mobile -->
        <div class="navbar-mobile-icones">
          <!-- Favoritos Mobile -->
          <a href="#" class="mobile-icone-acao" id="mobileFavoritos" aria-label="Favoritos">
            <i class="far fa-heart"></i>
            <span class="icone-badge" id="mobileBadgeFavoritos" style="display: none;">0</span>
          </a>
          
          <!-- Carrinho Mobile -->
          <a href="#" class="mobile-icone-acao" id="mobileCarrinho" aria-label="Carrinho">
            <i class="fas fa-shopping-bag"></i>
            <span class="icone-badge" id="mobileBadgeCarrinho" style="display: none;">0</span>
          </a>
          
          <!-- Menu Hambúrguer -->
          <button class="mobile-icone-acao" id="mobileMenuAbrir" aria-label="Abrir menu">
            <i class="fas fa-bars"></i>
          </button>
        </div>
      </div>
      
      <!-- Menu Mobile Expansível -->
      <div class="mobile-menu-overlay" id="mobileMenuOverlay"></div>
      <div class="mobile-menu" id="mobileMenu">
        <!-- Cabeçalho do Menu Mobile -->
        <div class="mobile-menu-header">
          <div class="navbar-mobile-logo">
            <h1>Missaglia</h1>
          </div>
          <button class="mobile-menu-fechar" id="mobileMenuFechar" aria-label="Fechar menu">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <!-- Busca Mobile -->
        <div class="mobile-busca">
          <div style="position: relative;">
            <input type="text" class="mobile-busca-input" placeholder="Buscar produtos...">
            <i class="fas fa-search mobile-busca-icone"></i>
          </div>
        </div>
        
        <!-- Navegação Mobile -->
        <nav class="mobile-navegacao" id="mobileNavegacao">
          <!-- Conteúdo será preenchido via JavaScript -->
        </nav>
        
        <!-- Rodapé do Menu Mobile -->
        <div class="mobile-menu-rodape">
          <a href="https://wa.me/5519993338368" class="mobile-whatsapp" target="_blank">
            <i class="fab fa-whatsapp"></i>
            Fale conosco
          </a>
        </div>
      </div>
    </div>
    
    `;

  // Inserir a navbar no início do body
  document.body.insertAdjacentHTML("afterbegin", navbarHTML);

  // Inicializar a nova navbar
  inicializarNovaNavbar();
});

/**
 * Função principal para inicializar a nova navbar
 */
function inicializarNovaNavbar() {
  // Dados das categorias e subcategorias
  const categorias = [
    {
      nome: "Alianças",
      link: "aliancas.html",
      subcategorias: [
        { nome: "Ouro", link: "ouro.html" },
        { nome: "Prata", link: "prata.html" },
        { nome: "Folhada a Ouro", link: "folhada-ouro.html" },
        { nome: "Rose", link: "rose.html" },
        { nome: "Bodas", link: "bodas.html" },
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

  // Popular a segunda navbar (categorias desktop)
  popularCategoriasDesktop(categorias);

  // Popular o menu mobile
  popularMenuMobile(categorias);

  // Inicializar funcionalidades
  inicializarFuncionalidades();

  // Destacar categoria ativa
  destacarCategoriaAtiva();

  console.log("Navbar tripla Missaglia carregada com sucesso!");
}

/**
 * Popular as categorias na segunda navbar (desktop)
 */
function popularCategoriasDesktop(categorias) {
  const containerCategorias = document.querySelector(".navbar-categorias");

  if (!containerCategorias) {
    console.error("Container de categorias não encontrado!");
    return;
  }

  let htmlCategorias = "";

  categorias.forEach((categoria) => {
    htmlCategorias += `
      <div class="categoria-item" data-categoria="${categoria.nome}">
        <a href="${categoria.link}" class="categoria-link">
          ${categoria.nome}
        </a>
      </div>
    `;
  });

  containerCategorias.innerHTML = htmlCategorias;
}

/**
 * Popular o menu mobile com categorias e subcategorias
 */
function popularMenuMobile(categorias) {
  const mobileNavegacao = document.getElementById("mobileNavegacao");

  if (!mobileNavegacao) {
    console.error("Navegação mobile não encontrada!");
    return;
  }

  let htmlMobile = `
    <div class="mobile-categoria-titulo">Categorias</div>
  `;

  categorias.forEach((categoria) => {
    const hasSubcategorias =
      categoria.subcategorias && categoria.subcategorias.length > 0;

    htmlMobile += `
      <div class="mobile-categoria-item">
        <a href="${
          categoria.link
        }" class="mobile-categoria-link" data-categoria="${categoria.nome}">
          <span>${categoria.nome}</span>
          ${
            hasSubcategorias
              ? '<i class="fas fa-chevron-down mobile-categoria-icone"></i>'
              : ""
          }
        </a>
        ${
          hasSubcategorias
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
    `;
  });

  mobileNavegacao.innerHTML = htmlMobile;
}

/**
 * Inicializar todas as funcionalidades da navbar
 */
function inicializarFuncionalidades() {
  // Funcionalidades de busca
  inicializarBusca();

  // Funcionalidades mobile
  inicializarMobile();

  // Contadores de favoritos e carrinho
  inicializarContadores();

  // Eventos de scroll
  inicializarScroll();

  // Eventos da terceira navbar centralizada
  inicializarTerceiraNavbarCentralizada();

  // Eventos de teclado
  inicializarEventosTeclado();
}

/**
 * Inicializar funcionalidades da terceira navbar CENTRALIZADA
 */
function inicializarTerceiraNavbarCentralizada() {
  const categoriaItems = document.querySelectorAll(".categoria-item");
  const terceiraNavbar = document.getElementById("terceiraNavbarGlobal");
  const navbarSubcategorias = document.getElementById("navbarSubcategorias");

  if (!terceiraNavbar || !navbarSubcategorias) {
    console.error("Elementos da terceira navbar não encontrados!");
    return;
  }

  // Dados das categorias para referência
  const categorias = [
    {
      nome: "Alianças",
      subcategorias: [
        { nome: "Ouro", link: "ouro.html" },
        { nome: "Prata", link: "prata.html" },
        { nome: "Folhada a Ouro", link: "folhada-ouro.html" },
        { nome: "Rose", link: "rose.html" },
        { nome: "Bodas", link: "bodas.html" },
      ],
    },
    {
      nome: "Anéis",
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
      subcategorias: [
        { nome: "Feminina", link: "correntes-feminina.html" },
        { nome: "Masculina", link: "correntes-masculina.html" },
        { nome: "Gargantilha", link: "gargantilhas.html" },
        { nome: "Escapulario", link: "escapularios.html" },
      ],
    },
    {
      nome: "Pingentes",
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
      subcategorias: [
        { nome: "Pulseiras", link: "pulseiras.html" },
        { nome: "Tornozeleiras", link: "tornozeleiras.html" },
        { nome: "Letras", link: "letras.html" },
        { nome: "Piercings", link: "piercings.html" },
        { nome: "Outros", link: "outros-acessorios.html" },
      ],
    },
  ];

  let timeoutEntrada, timeoutSaida;
  let categoriaAtiva = null;

  categoriaItems.forEach((item) => {
    const categoriaNome = item.getAttribute("data-categoria");

    // Mouse enter - mostrar terceira navbar
    item.addEventListener("mouseenter", function () {
      clearTimeout(timeoutSaida);

      timeoutEntrada = setTimeout(() => {
        // Encontrar a categoria correspondente
        const categoria = categorias.find((cat) => cat.nome === categoriaNome);

        if (
          categoria &&
          categoria.subcategorias &&
          categoria.subcategorias.length > 0
        ) {
          categoriaAtiva = categoriaNome;

          // Popular a terceira navbar com as subcategorias
          const htmlSubcategorias = categoria.subcategorias
            .map(
              (sub) => `
              <a href="${sub.link}" class="subcategoria-link" data-categoria="${categoriaNome}">
                ${sub.nome}
              </a>
            `
            )
            .join("");

          navbarSubcategorias.innerHTML = htmlSubcategorias;

          // Mostrar a terceira navbar
          terceiraNavbar.style.opacity = "1";
          terceiraNavbar.style.visibility = "visible";

          // Ajustar altura do spacer
          const spacer = document.getElementById("navbarSpacer");
          if (spacer) {
            spacer.style.height =
              "calc(var(--altura-primeira-navbar) + var(--altura-segunda-navbar) + var(--altura-terceira-navbar))";
          }
        }
      }, 150);
    });

    // Mouse leave - esconder terceira navbar
    item.addEventListener("mouseleave", function () {
      clearTimeout(timeoutEntrada);

      timeoutSaida = setTimeout(() => {
        if (categoriaAtiva === categoriaNome) {
          esconderTerceiraNavbar();
        }
      }, 200);
    });
  });

  // Eventos para a terceira navbar
  terceiraNavbar.addEventListener("mouseenter", function () {
    clearTimeout(timeoutSaida);
  });

  terceiraNavbar.addEventListener("mouseleave", function () {
    timeoutSaida = setTimeout(() => {
      esconderTerceiraNavbar();
    }, 200);
  });

  // Função para esconder a terceira navbar
  function esconderTerceiraNavbar() {
    terceiraNavbar.style.opacity = "0";
    terceiraNavbar.style.visibility = "hidden";
    categoriaAtiva = null;

    // Restaurar altura do spacer
    const spacer = document.getElementById("navbarSpacer");
    if (spacer) {
      spacer.style.height =
        "calc(var(--altura-primeira-navbar) + var(--altura-segunda-navbar))";
    }
  }
}

/**
 * Inicializar funcionalidades de busca
 */
function inicializarBusca() {
  const buscaInput = document.querySelector(".busca-input");
  const buscaSugestoes = document.querySelector(".busca-sugestoes");
  const mobileBuscaInput = document.querySelector(".mobile-busca-input");

  if (buscaInput && buscaSugestoes) {
    // Sugestões de busca
    const sugestoes = [
      "Alianças de Ouro",
      "Anéis Solitários",
      "Brincos de Argola",
      "Correntes Masculinas",
      "Relógios Champion",
      "Pingentes de Zircônia",
      "Acessórios em Prata",
    ];

    buscaInput.addEventListener("input", function (e) {
      const termo = e.target.value.toLowerCase().trim();

      if (termo.length > 2) {
        const sugestoesFiltradas = sugestoes.filter((sugestao) =>
          sugestao.toLowerCase().includes(termo)
        );

        if (sugestoesFiltradas.length > 0) {
          buscaSugestoes.innerHTML = sugestoesFiltradas
            .map(
              (sugestao) => `
            <div class="sugestao-item" data-sugestao="${sugestao}">
              ${sugestao}
            </div>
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
    document.addEventListener("click", function (e) {
      if (
        !buscaInput.contains(e.target) &&
        !buscaSugestoes.contains(e.target)
      ) {
        buscaSugestoes.classList.remove("ativo");
      }
    });

    // Selecionar sugestão
    buscaSugestoes.addEventListener("click", function (e) {
      if (e.target.classList.contains("sugestao-item")) {
        const sugestao = e.target.getAttribute("data-sugestao");
        buscaInput.value = sugestao;
        buscaSugestoes.classList.remove("ativo");
        realizarBusca(sugestao);
      }
    });

    // Buscar ao pressionar Enter
    buscaInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        realizarBusca(e.target.value);
      }
    });
  }

  // Busca mobile
  if (mobileBuscaInput) {
    mobileBuscaInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        realizarBusca(e.target.value);
      }
    });
  }
}

/**
 * Inicializar funcionalidades mobile
 */
function inicializarMobile() {
  const menuAbrir = document.getElementById("mobileMenuAbrir");
  const menuFechar = document.getElementById("mobileMenuFechar");
  const menuOverlay = document.getElementById("mobileMenuOverlay");
  const menu = document.getElementById("mobileMenu");

  if (menuAbrir && menuFechar && menuOverlay && menu) {
    // Abrir menu
    menuAbrir.addEventListener("click", function (e) {
      e.preventDefault();
      menu.classList.add("ativo");
      menuOverlay.classList.add("ativo");
      document.body.style.overflow = "hidden";
    });

    // Fechar menu
    function fecharMenu() {
      menu.classList.remove("ativo");
      menuOverlay.classList.remove("ativo");
      document.body.style.overflow = "";
    }

    menuFechar.addEventListener("click", fecharMenu);
    menuOverlay.addEventListener("click", fecharMenu);

    // Accordion para subcategorias mobile
    const categoriaLinks = document.querySelectorAll(".mobile-categoria-link");

    categoriaLinks.forEach((link) => {
      const hasIcone = link.querySelector(".mobile-categoria-icone");

      if (hasIcone) {
        link.addEventListener("click", function (e) {
          e.preventDefault();
          const categoriaNome = this.getAttribute("data-categoria");
          const subcategorias = document.getElementById(
            `subcategorias-${categoriaNome.toLowerCase()}`
          );

          if (subcategorias) {
            const isAtivo = subcategorias.classList.contains("ativo");

            // Fechar todos os outros
            document
              .querySelectorAll(".mobile-subcategorias.ativo")
              .forEach((sub) => {
                if (sub !== subcategorias) {
                  sub.classList.remove("ativo");
                  sub.previousElementSibling.classList.remove("ativo");
                }
              });

            // Alternar atual
            subcategorias.classList.toggle("ativo");
            this.classList.toggle("ativo");

            // Scroll para visualização
            if (!isAtivo) {
              setTimeout(() => {
                subcategorias.scrollIntoView({
                  behavior: "smooth",
                  block: "nearest",
                });
              }, 300);
            }
          }
        });
      }
    });
  }
}

/**
 * Inicializar contadores de favoritos e carrinho
 */
function inicializarContadores() {
  // Simular dados - na implementação real, buscar do localStorage ou API
  const favoritosCount = 3;
  const carrinhoCount = 2;

  // Atualizar badges desktop
  atualizarBadge("badgeFavoritos", favoritosCount);
  atualizarBadge("badgeCarrinho", carrinhoCount);

  // Atualizar badges mobile
  atualizarBadge("mobileBadgeFavoritos", favoritosCount);
  atualizarBadge("mobileBadgeCarrinho", carrinhoCount);

  // Eventos dos ícones
  document
    .querySelectorAll("#iconeFavoritos, #mobileFavoritos")
    .forEach((icone) => {
      icone.addEventListener("click", function (e) {
        e.preventDefault();
        // Lógica para abrir favoritos
        console.log("Abrir favoritos");
      });
    });

  document
    .querySelectorAll("#iconeCarrinho, #mobileCarrinho")
    .forEach((icone) => {
      icone.addEventListener("click", function (e) {
        e.preventDefault();
        // Lógica para abrir carrinho
        console.log("Abrir carrinho");
      });
    });
}

/**
 * Atualizar badge de contador
 */
function atualizarBadge(badgeId, count) {
  const badge = document.getElementById(badgeId);
  if (badge) {
    if (count > 0) {
      badge.textContent = count;
      badge.style.display = "flex";
    } else {
      badge.style.display = "none";
    }
  }
}

/**
 * Inicializar comportamento no scroll
 */
function inicializarScroll() {
  let ultimoScroll = 0;
  const navbar = document.getElementById("navbarMissaglia");
  const spacer = document.getElementById("navbarSpacer");

  if (!navbar || !spacer) return;

  window.addEventListener("scroll", function () {
    const scrollAtual = window.pageYOffset;

    // Esconder navbar no scroll para baixo, mostrar no scroll para cima
    if (scrollAtual > ultimoScroll && scrollAtual > 100) {
      navbar.style.transform = "translateY(-100%)";
    } else {
      navbar.style.transform = "translateY(0)";
    }

    ultimoScroll = scrollAtual;
  });
}

/**
 * Inicializar eventos de teclado para acessibilidade
 */
function inicializarEventosTeclado() {
  document.addEventListener("keydown", function (e) {
    // ESC fecha menu mobile
    if (e.key === "Escape") {
      const menu = document.getElementById("mobileMenu");
      if (menu && menu.classList.contains("ativo")) {
        menu.classList.remove("ativo");
        document.getElementById("mobileMenuOverlay").classList.remove("ativo");
        document.body.style.overflow = "";
      }
    }
  });
}

/**
 * Destacar categoria ativa baseada na URL atual
 */
function destacarCategoriaAtiva() {
  const urlAtual = window.location.pathname;
  const nomeArquivo = urlAtual.split("/").pop();

  // Destacar na segunda navbar
  document.querySelectorAll(".categoria-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === nomeArquivo) {
      link.classList.add("ativo");
    }
  });

  // Destacar no mobile
  document
    .querySelectorAll(".mobile-categoria-link, .mobile-subcategoria-link")
    .forEach((link) => {
      const href = link.getAttribute("href");
      if (href === nomeArquivo) {
        link.classList.add("ativo");
      }
    });
}

/**
 * Função para realizar busca
 */
function realizarBusca(termo) {
  if (termo.trim()) {
    // Redirecionar para página de busca com o termo
    window.location.href = `busca.html?q=${encodeURIComponent(termo)}`;
  }
}

// Exportar funções para uso externo se necessário
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    inicializarNovaNavbar,
    atualizarBadge,
    destacarCategoriaAtiva,
  };
}
