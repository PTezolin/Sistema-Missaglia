// Classe para gerenciar os destaques do dia
class DestaquesManager {
  constructor(productManager) {
    this.productManager = productManager;
    this.catalogos = {
      ouro: typeof catalogoOuro !== "undefined" ? catalogoOuro : [],
      prata: typeof catalogoPrata !== "undefined" ? catalogoPrata : [],
      "semi-joia":
        typeof catalogoSemiJoia !== "undefined" ? catalogoSemiJoia : [],
    };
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

  // Seleciona produtos de destaque de forma determinística
  selecionarDestaquesDoDia() {
    const seed = this.gerarSeedDaData();
    const todosProdutos = [];

    // Coletar todos os produtos disponíveis
    for (const [categoria, produtos] of Object.entries(this.catalogos)) {
      produtos.forEach((produto) => {
        todosProdutos.push({
          ...produto,
          categoriaOrigem: categoria,
        });
      });
    }

    // Separar produtos com badge "destaque"
    const produtosComDestaque = todosProdutos.filter(
      (produto) => produto.badges && produto.badges.includes("destaque")
    );

    // Separar produtos sem badge "destaque"
    const produtosSemDestaque = todosProdutos.filter(
      (produto) => !produto.badges || !produto.badges.includes("destaque")
    );

    // Embaralhar arrays de forma determinística usando o seed
    const produtosEmbaralhadosComDestaque = this.embaralharDeterministico(
      [...produtosComDestaque],
      seed
    );
    const produtosEmbaralhadosSemDestaque = this.embaralharDeterministico(
      [...produtosSemDestaque],
      seed + 1
    ); // Usar seed diferente

    // Combinar os arrays (produtos com destaque primeiro)
    const todosProdutosEmbaralhados = [
      ...produtosEmbaralhadosComDestaque,
      ...produtosEmbaralhadosSemDestaque,
    ];

    // Selecionar 6 produtos de forma balanceada entre categorias
    const destaquesSelecionados = [];
    const categorias = ["ouro", "prata", "semi-joia"];
    const produtosPorCategoria = 2; // 2 produtos de cada categoria para totalizar 6

    for (const categoria of categorias) {
      const produtosDaCategoria = todosProdutosEmbaralhados.filter(
        (produto) => produto.categoriaOrigem === categoria
      );

      // Adicionar produtos da categoria atual
      for (
        let i = 0;
        i < produtosPorCategoria && i < produtosDaCategoria.length;
        i++
      ) {
        if (destaquesSelecionados.length < 6) {
          destaquesSelecionados.push(produtosDaCategoria[i]);
        }
      }
    }

    // Se não conseguimos 6 produtos com o balanceamento por categoria,
    // completar com produtos de qualquer categoria
    if (destaquesSelecionados.length < 6) {
      const produtosRestantes = todosProdutosEmbaralhados.filter(
        (produto) => !destaquesSelecionados.includes(produto)
      );

      while (destaquesSelecionados.length < 6 && produtosRestantes.length > 0) {
        destaquesSelecionados.push(produtosRestantes.shift());
      }
    }

    return destaquesSelecionados;
  }

  // Embaralha um array de forma determinística usando o algoritmo Fisher-Yates
  embaralharDeterministico(array, seed) {
    const novoArray = [...array];
    let currentIndex = novoArray.length;
    let randomIndex;

    // Usar a função de hash baseada no seed para gerar índices "aleatórios"
    while (currentIndex !== 0) {
      randomIndex = Math.floor(this.hash(seed + currentIndex) * currentIndex);
      currentIndex--;

      // Trocar elementos
      [novoArray[currentIndex], novoArray[randomIndex]] = [
        novoArray[randomIndex],
        novoArray[currentIndex],
      ];
    }

    return novoArray;
  }

  // Renderiza os destaques do dia no container especificado
  renderizarDestaques(containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`Container com ID ${containerId} não encontrado.`);
      return;
    }

    // Limpar container
    container.innerHTML = "";

    // Selecionar produtos em destaque
    const produtosDestaque = this.selecionarDestaquesDoDia();

    // Renderizar cada produto
    produtosDestaque.forEach((produto) => {
      const productCard = this.productManager.createProductCard(produto);
      container.appendChild(productCard);
    });

    // Adicionar evento de redimensionamento para ajustar layout
    this.configurarResponsividade();
  }

  // Configura a responsividade da grade de produtos
  configurarResponsividade() {
    // A responsividade é tratada principalmente pelo CSS
    // Esta função pode ser expandida para comportamentos mais complexos
    const ajustarLayout = () => {
      // O CSS já cuida da responsividade, mas podemos adicionar lógicas extras aqui se necessário
    };

    // Adicionar listener para redimensionamento
    window.addEventListener("resize", ajustarLayout);

    // Executar uma vez ao carregar
    setTimeout(ajustarLayout, 100);
  }

  // Inicializa o manager e renderiza os destaques
  init(containerId) {
    this.renderizarDestaques(containerId);

    // Verificar se precisa atualizar diariamente (opcional)
    this.configurarAtualizacaoDiaria(containerId);
  }

  // Configura a atualização automática à meia-noite
  configurarAtualizacaoDiaria(containerId) {
    const agora = new Date();
    const meiaNoite = new Date();
    meiaNoite.setHours(24, 0, 0, 0);

    const tempoParaMeiaNoite = meiaNoite - agora;

    // Agendar atualização para a próxima meia-noite
    setTimeout(() => {
      this.renderizarDestaques(containerId);

      // Agendar atualização diária a partir de então
      setInterval(() => {
        this.renderizarDestaques(containerId);
      }, 24 * 60 * 60 * 1000); // 24 horas
    }, tempoParaMeiaNoite);
  }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener("DOMContentLoaded", function () {
  // Verificar se estamos na página inicial (onde os destaques devem aparecer)
  const gradeDestaques = document.getElementById("grade-destaques");

  if (gradeDestaques) {
    // Inicializar o ProductManager se ainda não estiver disponível
    if (typeof productManager === "undefined") {
      window.productManager = new ProductManager();
    }

    // Carregar todos os catálogos no productManager
    const todosProdutos = [
      ...(typeof catalogoOuro !== "undefined" ? catalogoOuro : []),
      ...(typeof catalogoPrata !== "undefined" ? catalogoPrata : []),
      ...(typeof catalogoSemiJoia !== "undefined" ? catalogoSemiJoia : []),
    ];

    productManager.loadProducts(todosProdutos);

    // Inicializar e renderizar os destaques
    const destaquesManager = new DestaquesManager(productManager);
    destaquesManager.init("grade-destaques");

    // Tornar acessível globalmente se necessário
    window.destaquesManager = destaquesManager;
  }
});

// No final do arquivo, modifique a inicialização:
document.addEventListener("DOMContentLoaded", function () {
  // Seu código atual de inicialização...

  // Adicione esta linha para forçar o redimensionamento após renderização
  setTimeout(() => {
    window.dispatchEvent(new Event("resize"));
  }, 100);
});
