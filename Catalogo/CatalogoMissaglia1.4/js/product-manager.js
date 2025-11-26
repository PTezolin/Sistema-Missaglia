// product-manager.js - Gerenciador de produtos
class ProductManager {
  constructor() {
    this.produtos = [];
    this.catalogos = {};
  }

  carregarCatalogos() {
    this.catalogos = {
      ouro: typeof catalogoOuro !== "undefined" ? catalogoOuro : [],
      prata: typeof catalogoPrata !== "undefined" ? catalogoPrata : [],
      banhada: typeof catalogoBanhada !== "undefined" ? catalogoBanhada : [],
      rose: typeof catalogoRose !== "undefined" ? catalogoRose : [],
      bodas: typeof catalogoBodas !== "undefined" ? catalogoBodas : [],
    };

    this.produtos = [];
    for (const [categoria, produtos] of Object.entries(this.catalogos)) {
      produtos.forEach((produto) => {
        this.produtos.push({
          ...produto,
          categoriaOrigem: categoria,
        });
      });
    }

    console.log(`ProductManager: ${this.produtos.length} produtos carregados`);
    return this.produtos;
  }

  criarCardProduto(produto) {
    const imagemSrc = produto.imagem || produto.fallback;
    const imagemFallback =
      produto.fallback ||
      this.getImagemPadrao(produto.categoriaDisplay || produto.categoriaOrigem);

    const card = document.createElement("article");
    card.className = "produto-card";
    card.innerHTML = `
      <div class="produto-imagem-container">
        <img 
          src="${imagemSrc}" 
          alt="${produto.nome}"
          class="produto-imagem"
          loading="lazy"
          onerror="this.src='${imagemFallback}'"
        >
        <span class="produto-categoria">${
          produto.categoriaDisplay || produto.categoria
        }</span>
      </div>
      <div class="produto-info">
        <h3 class="produto-nome">${produto.nome}</h3>
      </div>
    `;

    return card;
  }

  getImagemPadrao(categoria) {
    const cores = {
      "Ouro 18k": "FFD700",
      "Prata 925": "C0C0C0",
      "Banhada a Ouro": "daa520",
      "Ouro Rosé": "E6BAA3",
      Bodas: "FFB6C1",
      ouro: "FFD700",
      prata: "C0C0C0",
      banhada: "daa520",
      rose: "E6BAA3",
      bodas: "FFB6C1",
    };

    const cor = cores[categoria] || "666666";
    return `https://via.placeholder.com/300x200/f5f5f5/${cor}?text=Aliança+Missaglia`;
  }
}
