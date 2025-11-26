// Classe para gerenciar a renderização de produtos
class ProductManager {
  constructor() {
    this.products = [];
  }

  // Carrega produtos de um catálogo
  loadProducts(products) {
    this.products = products;
    return this;
  }

  // Filtra produtos por tags
  filterProducts(filterTags) {
    if (!filterTags || filterTags.length === 0) return this.products;

    return this.products.filter((product) => {
      return filterTags.some((tag) =>
        product.tags.toLowerCase().includes(tag.toLowerCase())
      );
    });
  }

  // Renderiza produtos em um container
  renderProducts(containerId, productsToRender = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const products = productsToRender || this.products;

    // Limpa o container
    container.innerHTML = "";

    // Adiciona cada produto
    products.forEach((product) => {
      const productCard = this.createProductCard(product);
      container.appendChild(productCard);
    });

    // Se não houver produtos, exibe mensagem
    if (products.length === 0) {
      container.innerHTML = `
        <div class="sem-produtos">
          <p>Nenhum produto encontrado para os filtros selecionados.</p>
        </div>
      `;
    }
  }

  // Cria um card de produto individual
  createProductCard(product) {
    // Verificação para garantir que o produto existe
    if (!product) {
      console.error("Produto indefinido passado para createProductCard");
      return document.createElement("div"); // Retorna um elemento vazio
    }

    const card = document.createElement("div");
    card.className = "card-produto";
    card.setAttribute("data-produto-id", product.id);
    card.setAttribute(
      "data-categoria",
      product.categoria ? product.categoria.toLowerCase() : ""
    );
    card.setAttribute("data-tags", product.tags || "");

    // Gerar badges dinamicamente
    const badgesHTML =
      product.badges && product.badges.length > 0
        ? product.badges
            .map(
              (badge) =>
                `<span class="badge badge-${badge}">${this.formatBadgeText(
                  badge
                )}</span>`
            )
            .join("")
        : "";

    // CORREÇÃO: Usar fallback local se a imagem não existir
    const fallbackImage = "assets/img/placeholder-produto.jpg";
    const imagemSrc = product.imagem || fallbackImage;

    // HTML do preço - somente se a propriedade preco existir
    const precoHTML = product.preco
      ? `<div class="produto-preco">${product.preco}</div>`
      : "";

    card.innerHTML = `
  <div class="imagem-produto-container">
    <img
      src="${imagemSrc}"
      alt="${product.nome || "Produto"}"
      class="imagem-produto"
      loading="lazy"
      onerror="this.src='${fallbackImage}'; this.onerror=null;"
    />
    <span class="badge-categoria">${product.categoria || ""}</span>
    ${badgesHTML ? `<div class="badge-container">${badgesHTML}</div>` : ""}
  </div>
  <div class="info-produto">
    <h3 class="nome-produto">${product.nome || "Produto sem nome"}</h3>
    ${precoHTML}
  </div>
`;

    // Adiciona evento de clique para redirecionar para a página do produto
    if (!product.noRedirect) {
      card.addEventListener("click", () => {
        const categoria =
          product.categoriaOrigem ||
          (product.categoria ? product.categoria.toLowerCase() : "");
        window.location.href = `produto.html?id=${product.id}&categoria=${categoria}`;
      });
    }

    return card;
  }

  // Formatar texto do badge
  formatBadgeText(badge) {
    const badgeTexts = {
      destaque: "Destaque",
      novo: "Novo",
      promocao: "Promoção",
      limitado: "Limitado",
    };
    return badgeTexts[badge] || badge;
  }
}
