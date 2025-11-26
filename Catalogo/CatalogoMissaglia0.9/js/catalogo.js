// catalogo.js - Sistema de Catálogo para Missaglia Presentes
// Versão: 2.4.0 - Suporte completo a 5 categorias

class CatalogoMissaglia {
  constructor() {
    this.produtos = [];
    this.produtosFiltrados = [];
    this.paginaAtual = 1;
    this.produtosPorPagina = 32;
    this.filtroAtivo = "todos";
    this.ordenacao = "recentes";
    this.termoBusca = "";
    this.timeoutBusca = null;

    this.selectors = {
      ordenar: "#ordenar",
      buscaInput: ".busca-catalogo-input",
      produtosGrid: "#produtosGrid",
      produtosLoading: "#produtosLoading",
      paginacaoNav: "#paginacaoNav",
      filtroBtns: ".filtro-btn",
    };

    this.init();
  }

  init() {
    this.carregarProdutos();
    this.inicializarEventos();
  }

  carregarProdutos() {
    this.mostrarLoading(true);

    setTimeout(() => {
      // Detecta automaticamente qual catálogo carregar baseado na página
      let catalogoProdutos = [];
      let categoriaDetectada = "";

      if (typeof catalogoOuro !== "undefined" && Array.isArray(catalogoOuro)) {
        catalogoProdutos = catalogoOuro;
        categoriaDetectada = "Ouro 18k";
        console.log("Carregando catálogo de ouro...");
      } else if (
        typeof catalogoBanhada !== "undefined" &&
        Array.isArray(catalogoBanhada)
      ) {
        catalogoProdutos = catalogoBanhada;
        categoriaDetectada = "Banhada a Ouro";
        console.log("Carregando catálogo banhada...");
      } else if (
        typeof catalogoPrata !== "undefined" &&
        Array.isArray(catalogoPrata)
      ) {
        catalogoProdutos = catalogoPrata;
        categoriaDetectada = "Prata 925";
        console.log("Carregando catálogo prata...");
      } else if (
        typeof catalogoRose !== "undefined" &&
        Array.isArray(catalogoRose)
      ) {
        catalogoProdutos = catalogoRose;
        categoriaDetectada = "Ouro Rosé 18k";
        console.log("Carregando catálogo rosé...");
      } else if (
        typeof catalogoBodas !== "undefined" &&
        Array.isArray(catalogoBodas)
      ) {
        catalogoProdutos = catalogoBodas;
        categoriaDetectada = "Bodas";
        console.log("Carregando catálogo bodas...");
      } else {
        console.warn("Dados reais não encontrados. Usando dados mock.");
        catalogoProdutos = this.gerarProdutosMock();
        categoriaDetectada = "Produtos";
      }

      this.produtos = this.processarProdutosReais(
        catalogoProdutos,
        categoriaDetectada
      );
      this.aplicarFiltrosEBusca();
      this.mostrarLoading(false);
    }, 500);
  }

  processarProdutosReais(produtosArray, categoriaPadrao = "Produtos") {
    return produtosArray.map((produto, index) => ({
      id: produto.id || `produto-${index + 1}`,
      nome: produto.nome,
      tags: produto.tags || "",
      material: produto.categoria || categoriaPadrao,
      imagem: produto.imagem,
      fallback: produto.fallback || this.getFallbackImage(categoriaPadrao),
      popularidade: Math.floor(Math.random() * 1000),
      indiceOriginal: index,
    }));
  }

  getFallbackImage(categoria) {
    const fallbacks = {
      "Ouro 18k":
        "https://via.placeholder.com/300x200/f5f5f5/FFD700?text=Aliança+Ouro",
      "Banhada a Ouro":
        "https://via.placeholder.com/300x200/f5f5f5/FFD700?text=Aliança+Banhada",
      "Prata 925":
        "https://via.placeholder.com/300x200/f5f5f5/C0C0C0?text=Aliança+Prata",
      "Ouro Rosé 18k":
        "https://via.placeholder.com/300x200/f5f5f5/E6BAA3?text=Aliança+Rosé",
      Bodas:
        "https://via.placeholder.com/300x200/f5f5f5/FFB6C1?text=Aliança+Bodas",
    };
    return (
      fallbacks[categoria] ||
      "https://via.placeholder.com/300x200/f5f5f5/666666?text=Aliança"
    );
  }

  gerarProdutosMock() {
    const tagsPorTipo = {
      lisa: "lisa polida brilho",
      fosca: "fosca satinada cetim",
      mista: "mista fosca polida",
      zirconia: "zircônia zirconia diamante",
      filete: "filete dourado bicolor",
      friso: "friso lisa polida",
      cantos: "cantos quinada",
      anatomica: "anatômica anatomica comfort",
      abaulada: "abaulada convexa",
      reta: "reta lisa plana",
      quinada: "quinada cantos",
      leve: "leve fina delicada",
      meia: "meia semi aliança",
    };

    return Array.from({ length: 32 }, (_, index) => {
      const tipos = Object.keys(tagsPorTipo);
      const tipoAleatorio = tipos[Math.floor(Math.random() * tipos.length)];

      return {
        id: index + 1,
        nome: `Aliança ${this.gerarNomeAleatorio(tipoAleatorio)}`,
        tags: tagsPorTipo[tipoAleatorio],
        material: "Produtos",
        imagem: `assets/img/produtos/alianca-${(index % 12) + 1}.jpg`,
        fallback:
          "https://via.placeholder.com/300x200/f5f5f5/666666?text=Aliança",
        popularidade: Math.floor(Math.random() * 1000),
        indiceOriginal: index,
      };
    });
  }

  gerarNomeAleatorio(tipo) {
    const nomes = {
      lisa: ["Clássica", "Essencial", "Pura", "Minimalista"],
      fosca: ["Fosca Elegante", "Fosca Premium", "Fosca Sofisticada"],
      mista: ["Mista Moderna", "Mista Clássica", "Mista Premium"],
      zirconia: ["Com Zircônia", "Zircônia Brilhante", "Zircônia Premium"],
      filete: ["Com Filete Dourado", "Filete Elegante", "Filete Premium"],
      friso: ["Com Friso", "Friso Detalhado", "Friso Elegante"],
      cantos: ["Com Cantos", "Cantos Definidos", "Cantos Premium"],
      anatomica: [
        "Anatômica Conforto",
        "Anatômica Premium",
        "Anatômica Especial",
      ],
      abaulada: ["Abaulada Clássica", "Abaulada Elegante", "Abaulada Premium"],
      reta: ["Reta Clássica", "Reta Essencial", "Reta Minimalista"],
      quinada: ["Quinada Tradicional", "Quinada Especial", "Quinada Clássica"],
      leve: ["Linha Leve", "Leve e Delicada", "Leve Premium"],
      meia: ["Meia Aliança", "Semi Aliança", "Meia Aliança Elegante"],
    };

    const listaNomes = nomes[tipo] || ["Elegante", "Clássica", "Premium"];
    return listaNomes[Math.floor(Math.random() * listaNomes.length)];
  }

  inicializarEventos() {
    // Evento de ordenação
    const selectOrdenar = document.querySelector(this.selectors.ordenar);
    if (selectOrdenar) {
      selectOrdenar.addEventListener("change", (e) => {
        this.ordenacao = e.target.value;
        this.aplicarFiltrosEBusca();
      });
    }

    // Evento de busca com debounce
    const inputBusca = document.querySelector(this.selectors.buscaInput);
    if (inputBusca) {
      inputBusca.addEventListener("input", (e) => {
        this.termoBusca = e.target.value.toLowerCase().trim();

        clearTimeout(this.timeoutBusca);
        this.timeoutBusca = setTimeout(() => {
          this.aplicarFiltrosEBusca();
        }, 300);
      });
    }

    // Eventos de filtro
    const botoesFiltro = document.querySelectorAll(this.selectors.filtroBtns);
    botoesFiltro.forEach((botao) => {
      botao.addEventListener("click", (e) => {
        this.atualizarFiltroAtivo(e.target);
      });
    });
  }

  atualizarFiltroAtivo(botaoClicado) {
    const filtro = botaoClicado.getAttribute("data-filtro");

    // Remove classe ativo de todos os botões
    document.querySelectorAll(this.selectors.filtroBtns).forEach((btn) => {
      btn.classList.remove("ativo");
    });

    // Adiciona classe ativo ao botão clicado
    botaoClicado.classList.add("ativo");

    this.filtroAtivo = filtro;
    this.paginaAtual = 1;
    this.aplicarFiltrosEBusca();
  }

  aplicarFiltrosEBusca() {
    let produtosFiltrados = [...this.produtos];

    // Aplica filtro por tipo usando as tags
    if (this.filtroAtivo !== "todos") {
      produtosFiltrados = produtosFiltrados.filter((produto) =>
        this.produtoTemFiltro(produto, this.filtroAtivo)
      );
    }

    // Aplica busca
    if (this.termoBusca) {
      produtosFiltrados = produtosFiltrados.filter((produto) => {
        const buscaNome = produto.nome.toLowerCase().includes(this.termoBusca);
        const buscaMaterial = produto.material
          .toLowerCase()
          .includes(this.termoBusca);
        const buscaTags =
          produto.tags && produto.tags.toLowerCase().includes(this.termoBusca);

        return buscaNome || buscaMaterial || buscaTags;
      });
    }

    // Aplica ordenação
    produtosFiltrados = this.aplicarOrdenacao(produtosFiltrados);

    this.produtosFiltrados = produtosFiltrados;
    this.renderizarProdutos();
    this.renderizarPaginacao();
  }

  // Verifica se o produto atende ao filtro baseado nas tags
  produtoTemFiltro(produto, filtro) {
    if (!produto.tags) return false;

    const tags = produto.tags.toLowerCase();

    // Mapeamento completo de filtros para palavras-chave nas tags
    const mapeamentoFiltros = {
      // Filtros gerais
      todos: [],

      // Filtros para ouro e rosé
      lisa: ["lisa", "polida", "brilho"],
      fosca: ["fosca", "satinada", "satinado", "cetim"],
      escovada: ["escovada", "escovado", "texturizada"],
      zirconia: ["zircônia", "zirconia", "diamante"],
      quinada: ["quinada"],
      friso: ["friso"],
      anatomica: ["anatômica", "anatomica", "comfort"],
      abaulada: ["abaulada"],

      // Filtros para banhada
      mista: ["mista", "misto"],
      cantos: ["cantos", "quinada"],
      reta: ["reta", "reto"],

      // Filtros para prata
      filete: ["filete", "dourado", "bicolor"],
      leve: ["leve", "fina", "delicada"],
      meia: ["meia", "semi"],

      // Filtros para bodas
      ouroamarelo: ["ouro amarelo", "amarelo"],
      ourorose: ["ouro rosé", "rosé", "rose"],
      ourobranco: ["ouro branco", "branco"],
      bicolor: ["bicolor", "duas cores"],
      tricolor: ["tricolor", "três cores", "tres cores"],
      diamante: ["diamante", "diamantes"],
      gravura: ["gravura", "gravado", "personalizada"],
      clasica: ["clássica", "classica", "tradicional"],
    };

    const palavrasChave = mapeamentoFiltros[filtro] || [filtro];
    return palavrasChave.some((palavra) => tags.includes(palavra));
  }

  aplicarOrdenacao(produtos) {
    const ordenacoes = {
      "a-z": (a, b) => a.nome.localeCompare(b.nome),
      "z-a": (a, b) => b.nome.localeCompare(a.nome),
      populares: (a, b) => b.popularidade - a.popularidade,
      recentes: (a, b) => a.indiceOriginal - b.indiceOriginal,
    };

    return produtos.sort(ordenacoes[this.ordenacao] || ordenacoes["recentes"]);
  }

  renderizarProdutos() {
    const grid = document.querySelector(this.selectors.produtosGrid);
    if (!grid) return;

    const inicio = (this.paginaAtual - 1) * this.produtosPorPagina;
    const fim = inicio + this.produtosPorPagina;
    const produtosPagina = this.produtosFiltrados.slice(inicio, fim);

    if (produtosPagina.length === 0) {
      grid.innerHTML = this.renderizarEstadoVazio();
      return;
    }

    grid.innerHTML = produtosPagina
      .map((produto) => this.renderizarCardProduto(produto))
      .join("");
  }

  renderizarCardProduto(produto) {
    return `
      <div class="produto-card" data-produto-id="${produto.id}" data-tags="${
      produto.tags || ""
    }">
        <div class="produto-imagem-wrapper">
          <img src="${produto.imagem}" 
               alt="${produto.nome}" 
               class="produto-imagem" 
               loading="lazy"
               onerror="this.src='${produto.fallback}'">
          <span class="produto-tag">${produto.material}</span>
        </div>
        <div class="produto-conteudo">
          <h3 class="produto-titulo">${produto.nome}</h3>
        </div>
      </div>
    `;
  }

  renderizarEstadoVazio() {
    return `
      <div class="estado-vazio">
        <i class="fas fa-search"></i>
        <h3>Nenhum produto encontrado</h3>
        <p>Tente ajustar os filtros ou termos de busca.</p>
      </div>
    `;
  }

  renderizarPaginacao() {
    const nav = document.querySelector(this.selectors.paginacaoNav);
    if (!nav) return;

    const totalPaginas = Math.ceil(
      this.produtosFiltrados.length / this.produtosPorPagina
    );

    if (totalPaginas <= 1) {
      nav.innerHTML = "";
      return;
    }

    let paginacaoHTML = "";

    // Botão anterior
    paginacaoHTML += `
      <button class="paginacao-btn ${this.paginaAtual === 1 ? "disabled" : ""}" 
              ${this.paginaAtual === 1 ? "disabled" : ""}
              onclick="catalogo.irParaPagina(${this.paginaAtual - 1})">
        <i class="fas fa-chevron-left"></i>
      </button>
    `;

    // Números das páginas
    const paginasVisiveis = this.calcularPaginasVisiveis(totalPaginas);
    paginasVisiveis.forEach((numero) => {
      if (numero === "...") {
        paginacaoHTML += `<span class="paginacao-pontos">...</span>`;
      } else {
        paginacaoHTML += `
          <button class="paginacao-btn ${
            numero === this.paginaAtual ? "ativo" : ""
          }" 
                  onclick="catalogo.irParaPagina(${numero})">
            ${numero}
          </button>
        `;
      }
    });

    // Botão próximo
    paginacaoHTML += `
      <button class="paginacao-btn ${
        this.paginaAtual === totalPaginas ? "disabled" : ""
      }" 
              ${this.paginaAtual === totalPaginas ? "disabled" : ""}
              onclick="catalogo.irParaPagina(${this.paginaAtual + 1})">
        <i class="fas fa-chevron-right"></i>
      </button>
    `;

    nav.innerHTML = paginacaoHTML;
  }

  calcularPaginasVisiveis(totalPaginas) {
    const paginas = [];
    const range = 2;

    for (let i = 1; i <= totalPaginas; i++) {
      if (
        i === 1 ||
        i === totalPaginas ||
        (i >= this.paginaAtual - range && i <= this.paginaAtual + range)
      ) {
        paginas.push(i);
      } else if (
        i === this.paginaAtual - range - 1 ||
        i === this.paginaAtual + range + 1
      ) {
        paginas.push("...");
      }
    }

    // Remove pontos consecutivos
    return paginas.filter(
      (pagina, index, array) => pagina !== "..." || array[index - 1] !== "..."
    );
  }

  irParaPagina(pagina) {
    const totalPaginas = Math.ceil(
      this.produtosFiltrados.length / this.produtosPorPagina
    );

    if (pagina < 1 || pagina > totalPaginas) {
      return;
    }

    this.paginaAtual = pagina;
    this.renderizarProdutos();
    this.renderizarPaginacao();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  mostrarLoading(mostrar) {
    const loading = document.querySelector(this.selectors.produtosLoading);
    const grid = document.querySelector(this.selectors.produtosGrid);

    if (loading && grid) {
      if (mostrar) {
        loading.classList.add("mostrar");
        grid.style.opacity = "0.3";
      } else {
        loading.classList.remove("mostrar");
        grid.style.opacity = "1";
      }
    }
  }

  // Debug para verificar a correspondência de filtros
  debugFiltros() {
    console.log("=== DEBUG FILTROS ===");

    const filtros = [
      "lisa",
      "fosca",
      "escovada",
      "zirconia",
      "quinada",
      "friso",
      "anatomica",
      "abaulada",
      "mista",
      "cantos",
      "reta",
      "filete",
      "leve",
      "meia",
      "ouroamarelo",
      "ourorose",
      "ourobranco",
      "bicolor",
      "tricolor",
      "diamante",
      "gravura",
      "clasica",
    ];

    filtros.forEach((filtro) => {
      const produtosComFiltro = this.produtos.filter((produto) =>
        this.produtoTemFiltro(produto, filtro)
      );
      console.log(`Filtro "${filtro}": ${produtosComFiltro.length} produtos`);
    });
  }
}

// Inicialização
let catalogo = null;

document.addEventListener("DOMContentLoaded", () => {
  catalogo = new CatalogoMissaglia();
});

// Export para uso global
window.CatalogoMissaglia = CatalogoMissaglia;
window.catalogo = catalogo;
