// Classe para gerenciar o sistema de filtros
class FilterManager {
  constructor(productManager) {
    this.productManager = productManager;
    this.activeFilters = new Set();
    this.filterElements = [];
  }

  // Inicializa os filtros
  initFilters(containerSelector) {
    const filterContainer = document.querySelector(containerSelector);
    if (!filterContainer) return;

    this.filterElements = Array.from(
      filterContainer.querySelectorAll(".filtro-link")
    );

    // Adiciona eventos de clique aos filtros
    this.filterElements.forEach((filter) => {
      filter.addEventListener("click", (e) => {
        e.preventDefault();
        this.toggleFilter(filter.dataset.filtro, filter);
      });
    });
  }

  // Ativa/desativa um filtro
  toggleFilter(filterName, filterElement) {
    if (filterName === "todos") {
      this.clearFilters();
      this.setActiveFilter(filterElement);
      this.applyFilters();
      return;
    }

    // Limpa todos os filtros antes de aplicar um novo (seleção única)
    this.clearFilters();

    // Adiciona o filtro selecionado
    this.activeFilters.add(filterName);
    this.updateFilterUI(filterName, true);

    this.applyFilters();
  }

  // Aplica os filtros ativos
  applyFilters() {
    const filteredProducts =
      this.activeFilters.size === 0 || this.activeFilters.has("todos")
        ? this.productManager.products
        : this.productManager.filterProducts(Array.from(this.activeFilters));

    this.productManager.renderProducts("grade-produtos", filteredProducts);

    // Chama o callback se existir
    if (this.onFilterChange) {
      this.onFilterChange(filteredProducts);
    }
  }

  // Limpa todos os filtros
  clearFilters() {
    this.activeFilters.clear();
    this.filterElements.forEach((filter) => {
      filter.classList.remove("ativo");
    });
  }

  // Atualiza a UI do filtro
  updateFilterUI(filterName, isActive) {
    const filterElement = this.filterElements.find(
      (filter) => filter.dataset.filtro === filterName
    );
    if (filterElement) {
      if (isActive) {
        filterElement.classList.add("ativo");
      } else {
        filterElement.classList.remove("ativo");
      }
    }
  }

  // Define um filtro como ativo
  setActiveFilter(filterElement) {
    this.filterElements.forEach((filter) => {
      filter.classList.remove("ativo");
    });
    filterElement.classList.add("ativo");
  }

  // Adiciona callback para quando os filtros mudam
  setOnFilterChange(callback) {
    this.onFilterChange = callback;
  }
}
