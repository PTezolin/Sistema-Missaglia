// navbar.js - Sistema de navegação dinâmico para Missaglia Presentes
// Versão: 1.0.4 - Menu atualizado com Relógios de Parede
// Autor: Missaglia Presentes
// Descrição: Gerenciamento da navbar responsiva com funcionalidades de acessibilidade

/**
 * Inicializa a navbar quando o DOM estiver completamente carregado
 */
document.addEventListener("DOMContentLoaded", function () {
  // Criar a estrutura do header
  const headerHTML = `
    <header class="cabecalho">
      <div class="container">
        <!-- Logo -->
        <div class="logo">
          <a href="index.html" style="text-decoration: none;">
            <h1 class="logo-cursivo">Missaglia</h1>
          </a>
        </div>

        <!-- Menu de navegação desktop -->
        <nav class="navegacao-desktop">
          <ul class="lista-navegacao">
            <li><a href="index.html" class="link-navegacao">Início</a></li>
            <li><a href="ouro.html" class="link-navegacao">Ouro</a></li>
            <li><a href="prata.html" class="link-navegacao">Prata</a></li>
            <li><a href="semi-joia.html" class="link-navegacao">Semi-joia</a></li>
            <li><a href="relogios.html" class="link-navegacao">Relógios</a></li>
          </ul>
        </nav>

        <!-- Botão WhatsApp -->
        <a
          href="https://wa.me/5519993338368"
          target="_blank"
          class="botao-whatsapp"
        >
          <i class="fab fa-whatsapp icone-whatsapp"></i>
          WhatsApp
        </a>

        <!-- Menu hambúrguer mobile -->
        <button class="menu-hamburguer" id="menuHamburguer" aria-label="Abrir menu de navegação">
          <span class="linha-hamburguer"></span>
          <span class="linha-hamburguer"></span>
          <span class="linha-hamburguer"></span>
        </button>
      </div>

      <!-- Menu mobile -->
      <nav class="navegacao-mobile" id="navegacaoMobile">
        <ul class="lista-navegacao-mobile">
          <li><a href="index.html" class="link-navegacao-mobile">Início</a></li>
          <li><a href="ouro.html" class="link-navegacao-mobile">Ouro</a></li>
          <li><a href="prata.html" class="link-navegacao-mobile">Prata</a></li>
          <li><a href="semi-joia.html" class="link-navegacao-mobile">Semi-joia</a></li>
          <li><a href="relogios.html" class="link-navegacao-mobile">Relógios</a></li>
          <li><a href="relogio-parede.html" class="link-navegacao-mobile">Relógios de Parede</a></li>
        </ul>
      </nav>
    </header>

    <!-- Overlay para mobile - FORA DO HEADER -->
    <div class="navbar-overlay" id="navbarOverlay"></div>
  `;

  // Inserir o header no início do body
  document.body.insertAdjacentHTML("afterbegin", headerHTML);

  // Adicionar estilos CSS dinamicamente para o overlay
  adicionarEstilosOverlay();

  // Inicializar funcionalidades da navbar
  inicializarNavbar();

  // Destacar link ativo baseado na página atual
  destacarLinkAtivo();

  console.log("Navbar Missaglia carregada com sucesso!");
});

/**
 * Adiciona estilos CSS para o overlay diretamente no JavaScript
 */
function adicionarEstilosOverlay() {
  const style = document.createElement("style");
  style.textContent = `
    /* OVERLAY MOBILE */
    .navbar-overlay {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 998;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .navbar-overlay.ativo {
      display: block;
      opacity: 1;
    }

    /* Ajuste para navegação mobile ficar acima do overlay */
    .navegacao-mobile {
      z-index: 999;
      position: relative;
    }

    /* Melhorias para navegação mobile */
    .lista-navegacao-mobile {
      list-style: none;
      padding: 0;
      margin: 0;
      background: var(--branco-primario);
    }

    .link-navegacao-mobile {
      display: block;
      text-decoration: none;
      color: var(--preto-primario);
      padding: 1rem 1.5rem;
      font-size: 1.1rem;
      font-weight: var(--peso-medio);
      transition: var(--transicao);
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);
      min-height: 46px;
      display: flex;
      align-items: center;
      position: relative;
    }

    .link-navegacao-mobile:active {
      background-color: rgba(0, 0, 0, 0.03);
    }

    .link-navegacao-mobile.ativo {
      background-color: rgba(230, 199, 123, 0.1);
      font-weight: var(--peso-semi-negrito);
    }

    /* Indicador visual para item ativo mobile */
    .link-navegacao-mobile.ativo::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      width: 4px;
      height: 100%;
      background: linear-gradient(180deg, var(--destaque-ouro), var(--ouro-claro));
    }

    /* Desktop - esconder overlay e menu mobile */
    @media (min-width: 768px) {
      .navbar-overlay {
        display: none !important;
      }
      
      .navegacao-mobile {
        display: none !important;
      }
    }

    /* Mobile - esconder navegação desktop */
    @media (max-width: 767px) {
      .navegacao-desktop {
        display: none;
      }
    }

    /* Acessibilidade - reduzir movimento */
    @media (prefers-reduced-motion: reduce) {
      .navbar-overlay {
        transition: none;
      }
      
      .link-navegacao-mobile {
        transition: none;
      }
    }

    /* Melhorias para mobile muito pequeno */
    @media (max-width: 360px) {
      .link-navegacao-mobile {
        padding: 0.9rem 1.25rem;
        font-size: 1rem;
        min-height: 44px;
      }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Função principal para inicializar todas as funcionalidades da navbar
 */
function inicializarNavbar() {
  // Elementos do DOM
  const menuHamburguer = document.getElementById("menuHamburguer");
  const navegacaoMobile = document.getElementById("navegacaoMobile");
  const navMobileLinks = document.querySelectorAll(".link-navegacao-mobile");
  const cabecalho = document.querySelector(".cabecalho");
  const navbarOverlay = document.getElementById("navbarOverlay");

  // Verificar se todos os elementos existem
  if (!menuHamburguer || !navegacaoMobile || !navbarOverlay) {
    console.error("❌ Elementos da navbar não encontrados!");
    return;
  }

  // Toggle do menu mobile
  function toggleMobileMenu() {
    const isOpening = !navegacaoMobile.classList.contains("ativo");

    menuHamburguer.classList.toggle("ativo");
    navegacaoMobile.classList.toggle("ativo");
    navbarOverlay.classList.toggle("ativo");

    // Atualizar atributo aria-expanded para acessibilidade
    menuHamburguer.setAttribute("aria-expanded", isOpening.toString());

    // Previne scroll do body quando menu está aberto
    if (isOpening) {
      document.body.style.overflow = "hidden";
      // Foco no primeiro link para acessibilidade
      setTimeout(() => {
        const firstLink = navMobileLinks[0];
        if (firstLink) firstLink.focus();
      }, 100);
    } else {
      document.body.style.overflow = "";
      // Retorna foco para o botão hambúrguer
      menuHamburguer.focus();
    }
  }

  // Fecha o menu mobile
  function closeMobileMenu() {
    menuHamburguer.classList.remove("ativo");
    navegacaoMobile.classList.remove("ativo");
    navbarOverlay.classList.remove("ativo");
    menuHamburguer.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  // Event listener para o botão hambúrguer
  menuHamburguer.addEventListener("click", function (e) {
    e.stopPropagation();
    toggleMobileMenu();
  });

  // Suporte para teclado (acessibilidade)
  menuHamburguer.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleMobileMenu();
    }

    // ESC fecha o menu se estiver aberto
    if (e.key === "Escape" && navegacaoMobile.classList.contains("ativo")) {
      closeMobileMenu();
    }
  });

  // Fecha menu mobile ao clicar em um link
  navMobileLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      // Permite que o link funcione normalmente
      setTimeout(() => {
        closeMobileMenu();
      }, 100);
    });

    // Suporte a teclado para links mobile
    link.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        setTimeout(() => {
          closeMobileMenu();
        }, 100);
      }

      // ESC fecha o menu
      if (e.key === "Escape") {
        closeMobileMenu();
        menuHamburguer.focus();
      }
    });
  });

  // Fecha menu mobile ao clicar no overlay
  navbarOverlay.addEventListener("click", closeMobileMenu);

  // Fecha menu mobile ao redimensionar a tela para desktop
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 768) {
      closeMobileMenu();
    }
  });

  // Fecha menu mobile ao pressionar ESC (backup)
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navegacaoMobile.classList.contains("ativo")) {
      closeMobileMenu();
    }
  });

  // Efeito de header ao fazer scroll
  let lastScrollTop = 0;

  window.addEventListener("scroll", function () {
    if (!cabecalho) return;

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // Adiciona sombra ao header quando não está no topo
    if (scrollTop > 10) {
      cabecalho.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.1)";
    } else {
      cabecalho.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.08)";
    }

    lastScrollTop = scrollTop;
  });

  // Prevenir que cliques dentro do menu mobile fechem o menu
  navegacaoMobile.addEventListener("click", function (e) {
    e.stopPropagation();
  });
}

/**
 * Destaca o link de navegação correspondente à página atual
 * Melhora a experiência do usuário indicando visualmente onde ele está
 */
function destacarLinkAtivo() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(
    ".link-navegacao, .link-navegacao-mobile"
  );

  navLinks.forEach((link) => {
    const linkPage = link.getAttribute("href");

    // Remover classe ativa de todos os links
    link.classList.remove("ativo");

    // Verificar se é a página atual
    if (linkPage === currentPage) {
      link.classList.add("ativo");
    }

    // Caso especial para index.html
    if (currentPage === "" && linkPage === "index.html") {
      link.classList.add("ativo");
    }
  });
}

/**
 * Função utilitária para verificar se um elemento está visível na viewport
 * @param {Element} element - Elemento DOM a ser verificado
 * @returns {boolean} - True se o elemento está visível
 */
function isElementInViewport(element) {
  if (!element) return false;

  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <=
      (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

// Exportar funções para uso global (se necessário)
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    destacarLinkAtivo,
    isElementInViewport,
  };
}
