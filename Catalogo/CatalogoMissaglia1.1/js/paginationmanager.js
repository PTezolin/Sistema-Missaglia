// Classe para gerenciar a paginação
class PaginationManager {
  constructor(productManager, containerId, productsPerPage = 18) {
    this.productManager = productManager;
    this.containerId = containerId;
    this.productsPerPage = productsPerPage;
    this.currentPage = 1;
    this.filteredProducts = [];
  }

  // Inicializa a paginação
  init(initialProducts = []) {
    this.filteredProducts = initialProducts;
    this.renderPagination();
  }

  // Atualiza os produtos filtrados
  updateFilteredProducts(products) {
    this.filteredProducts = products;
    this.currentPage = 1;
    this.renderPagination();
    this.renderProducts();
  }

  // Renderiza os produtos da página atual
  renderProducts() {
    const startIndex = (this.currentPage - 1) * this.productsPerPage;
    const endIndex = startIndex + this.productsPerPage;
    const productsToRender = this.filteredProducts.slice(startIndex, endIndex);

    this.productManager.renderProducts(this.containerId, productsToRender);
  }

  // Renderiza os controles de paginação
  renderPagination() {
    const totalPages = Math.ceil(
      this.filteredProducts.length / this.productsPerPage
    );

    // Não mostra paginação se não houver produtos suficientes
    if (totalPages <= 1) {
      document.getElementById("paginacao").innerHTML = "";
      return;
    }

    let paginationHTML = "";

    // Botão Anterior
    if (this.currentPage > 1) {
      paginationHTML += `<a href="#" class="pagina-link" data-pagina="prev">&laquo; Anterior</a>`;
    }

    // Botões de página
    const pagesToShow = this.calculatePagesToShow(this.currentPage, totalPages);

    pagesToShow.forEach((page) => {
      if (page === "...") {
        paginationHTML += `<span class="pagina-link ellipsis">...</span>`;
      } else {
        const isActive = page === this.currentPage ? "ativo" : "";
        paginationHTML += `<a href="#" class="pagina-link ${isActive}" data-pagina="${page}">${page}</a>`;
      }
    });

    // Botão Próximo
    if (this.currentPage < totalPages) {
      paginationHTML += `<a href="#" class="pagina-link" data-pagina="next">Próximo &raquo;</a>`;
    }

    document.getElementById("paginacao").innerHTML = paginationHTML;
    this.addPaginationEvents();
  }

  // Calcula quais páginas mostrar
  calculatePagesToShow(currentPage, totalPages) {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Mostra todas as páginas
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Lógica para mostrar páginas com ellipsis
      if (currentPage <= 3) {
        // Primeiras páginas
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Últimas páginas
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        // Páginas do meio
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  }

  // Adiciona eventos aos botões de paginação
  addPaginationEvents() {
    const pageLinks = document.querySelectorAll(".pagina-link");

    pageLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();

        const pageValue = link.getAttribute("data-pagina");

        if (pageValue === "prev") {
          this.navigateToPage(this.currentPage - 1);
        } else if (pageValue === "next") {
          this.navigateToPage(this.currentPage + 1);
        } else if (!isNaN(pageValue)) {
          this.navigateToPage(parseInt(pageValue));
        }
      });
    });
  }

  // Navega para uma página específica
  navigateToPage(page) {
    const totalPages = Math.ceil(
      this.filteredProducts.length / this.productsPerPage
    );

    if (page < 1) page = 1;
    if (page > totalPages) page = totalPages;

    this.currentPage = page;
    this.renderProducts();
    this.renderPagination();

    // Scroll suave para o topo da seção
    setTimeout(() => {
      const catalogSection = document.querySelector(".catalogo-categoria");
      if (catalogSection) {
        const offset = 60;
        const elementPosition = catalogSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    }, 100);
  }
}
