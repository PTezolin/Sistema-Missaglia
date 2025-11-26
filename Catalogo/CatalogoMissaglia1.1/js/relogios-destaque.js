// Classe para gerenciar os relógios em destaque
class RelogiosDestaqueManager {
  constructor(productManager) {
    this.productManager = productManager;
    this.catalogoRelogios =
      typeof catalogoRelogios !== "undefined" ? catalogoRelogios : [];
  }

  // Gera um seed baseado na data atual (formato YYYYMMDD)
  gerarSeedDaData() {
    const data = new Date();
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return parseInt(`${ano}${mes}${dia}`);
  }

  // Função de hash simples para gerar números pseudoaleatórios determinísticos
  hash(seed) {
    let h = seed;
    h = Math.sin(h) * 10000;
    return h - Math.floor(h);
  }

  // Embaralha um array de forma determinística usando o algoritmo Fisher-Yates
  embaralharDeterministico(array, seed) {
    const novoArray = [...array];
    let currentIndex = novoArray.length;
    let randomIndex;

    while (currentIndex !== 0) {
      randomIndex = Math.floor(this.hash(seed + currentIndex) * currentIndex);
      currentIndex--;

      [novoArray[currentIndex], novoArray[randomIndex]] = [
        novoArray[randomIndex],
        novoArray[currentIndex],
      ];
    }

    return novoArray;
  }

  // Seleciona relógios em destaque balanceados por marca
  selecionarRelogiosDestaque() {
    if (this.catalogoRelogios.length === 0) {
      return [];
    }

    const seed = this.gerarSeedDaData();
    const destaquesSelecionados = [];

    // Separar relógios por marca
    const relogiosChampion = this.catalogoRelogios.filter(
      (produto) =>
        produto.categoria && produto.categoria.toLowerCase() === "champion"
    );

    const relogiosCondor = this.catalogoRelogios.filter(
      (produto) =>
        produto.categoria && produto.categoria.toLowerCase() === "condor"
    );

    const relogiosMormaii = this.catalogoRelogios.filter(
      (produto) =>
        produto.categoria && produto.categoria.toLowerCase() === "mormaii"
    );

    // Embaralhar cada categoria
    const championEmbaralhados = this.embaralharDeterministico(
      [...relogiosChampion],
      seed
    );
    const condorEmbaralhados = this.embaralharDeterministico(
      [...relogiosCondor],
      seed + 1
    );
    const mormaiiEmbaralhados = this.embaralharDeterministico(
      [...relogiosMormaii],
      seed + 2
    );

    // Selecionar 2 de cada marca
    const produtosPorMarca = 2;

    for (
      let i = 0;
      i < produtosPorMarca && i < championEmbaralhados.length;
      i++
    ) {
      destaquesSelecionados.push(championEmbaralhados[i]);
    }

    for (
      let i = 0;
      i < produtosPorMarca && i < condorEmbaralhados.length;
      i++
    ) {
      destaquesSelecionados.push(condorEmbaralhados[i]);
    }

    for (
      let i = 0;
      i < produtosPorMarca && i < mormaiiEmbaralhados.length;
      i++
    ) {
      destaquesSelecionados.push(mormaiiEmbaralhados[i]);
    }

    // Completar com produtos de outras marcas se necessário
    if (destaquesSelecionados.length < 6) {
      const todasMarcasEmbaralhadas = this.embaralharDeterministico(
        [
          ...championEmbaralhados,
          ...condorEmbaralhados,
          ...mormaiiEmbaralhados,
        ],
        seed + 3
      );

      const produtosRestantes = todasMarcasEmbaralhadas.filter(
        (produto) => !destaquesSelecionados.includes(produto)
      );

      while (destaquesSelecionados.length < 6 && produtosRestantes.length > 0) {
        destaquesSelecionados.push(produtosRestantes.shift());
      }
    }

    return destaquesSelecionados;
  }

  // Renderiza os relógios em destaque no container especificado
  renderizarRelogiosDestaque(containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
      return;
    }

    container.innerHTML = "";

    const relogiosDestaque = this.selecionarRelogiosDestaque();

    if (relogiosDestaque.length === 0) {
      container.innerHTML =
        '<p class="sem-produtos">Nenhum relógio em destaque encontrado.</p>';
      return;
    }

    relogiosDestaque.forEach((produto) => {
      const productCard = this.productManager.createProductCard(produto);
      if (productCard) {
        container.appendChild(productCard);
      }
    });

    this.configurarResponsividade();
  }

  // Configura a responsividade da grade de produtos
  configurarResponsividade() {
    const ajustarLayout = () => {};
    window.addEventListener("resize", ajustarLayout);
    setTimeout(ajustarLayout, 100);
  }

  // Inicializa o manager e renderiza os relógios em destaque
  init(containerId) {
    this.renderizarRelogiosDestaque(containerId);
    this.configurarAtualizacaoDiaria(containerId);
  }

  // Configura a atualização automática à meia-noite
  configurarAtualizacaoDiaria(containerId) {
    const agora = new Date();
    const meiaNoite = new Date();
    meiaNoite.setHours(24, 0, 0, 0);

    const tempoParaMeiaNoite = meiaNoite - agora;

    setTimeout(() => {
      this.renderizarRelogiosDestaque(containerId);
      setInterval(() => {
        this.renderizarRelogiosDestaque(containerId);
      }, 24 * 60 * 60 * 1000);
    }, tempoParaMeiaNoite);
  }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener("DOMContentLoaded", function () {
  const gradeRelogiosDestaque = document.getElementById(
    "grade-relogios-destaque"
  );

  if (gradeRelogiosDestaque) {
    if (typeof productManager === "undefined") {
      window.productManager = new ProductManager();
    }

    if (typeof catalogoRelogios !== "undefined") {
      productManager.loadProducts(catalogoRelogios);
      const relogiosDestaqueManager = new RelogiosDestaqueManager(
        productManager
      );
      relogiosDestaqueManager.init("grade-relogios-destaque");
      window.relogiosDestaqueManager = relogiosDestaqueManager;
    }
  }
});
