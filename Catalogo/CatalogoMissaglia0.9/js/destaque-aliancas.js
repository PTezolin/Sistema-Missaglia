// destaque-aliancas.js - Sistema profissional de destaques
class DestaquesManager {
  constructor(productManager) {
    this.productManager = productManager;
    this.catalogos = {
      ouro: typeof catalogoOuro !== "undefined" ? catalogoOuro : [],
      prata: typeof catalogoPrata !== "undefined" ? catalogoPrata : [],
      banhada: typeof catalogoBanhada !== "undefined" ? catalogoBanhada : [],
      rose: typeof catalogoRose !== "undefined" ? catalogoRose : [],
      bodas: typeof catalogoBodas !== "undefined" ? catalogoBodas : [],
    };
  }

  isMobileDevice() {
    return window.innerWidth <= 768;
  }

  getDistribuicao() {
    const isMobile = this.isMobileDevice();

    if (isMobile) {
      return {
        ouro: 3,
        prata: 3,
        banhada: 2,
        bodas: 2,
        rose: 2,
      };
    } else {
      return {
        ouro: 4,
        prata: 4,
        banhada: 4,
        bodas: 4,
        rose: 4,
      };
    }
  }

  gerarSeedDaData() {
    const data = new Date();
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return parseInt(`${ano}${mes}${dia}`);
  }

  hash(seed) {
    let h = seed;
    h = Math.sin(h) * 10000;
    return h - Math.floor(h);
  }

  embaralharDeterministico(array, seed) {
    const novoArray = [...array];
    let currentIndex = novoArray.length;

    while (currentIndex !== 0) {
      const randomIndex = Math.floor(
        this.hash(seed + currentIndex) * currentIndex
      );
      currentIndex--;

      [novoArray[currentIndex], novoArray[randomIndex]] = [
        novoArray[randomIndex],
        novoArray[currentIndex],
      ];
    }

    return novoArray;
  }

  selecionarDestaques() {
    const distribuicao = this.getDistribuicao();
    const seed = this.gerarSeedDaData();

    console.log(
      `Distribuicao ${this.isMobileDevice() ? "MOBILE" : "DESKTOP"}:`,
      distribuicao
    );

    const destaquesSelecionados = [];

    for (const [categoria, quantidadeDesejada] of Object.entries(
      distribuicao
    )) {
      const produtosCategoria = this.catalogos[categoria] || [];

      if (produtosCategoria.length === 0) {
        console.warn(`Categoria ${categoria} nao possui produtos`);
        continue;
      }

      const produtosEmbaralhados = this.embaralharDeterministico(
        [...produtosCategoria],
        seed + categoria.charCodeAt(0)
      );

      const produtosSelecionados = produtosEmbaralhados.slice(
        0,
        quantidadeDesejada
      );

      produtosSelecionados.forEach((produto) => {
        destaquesSelecionados.push({
          ...produto,
          categoriaOrigem: categoria,
          categoriaDisplay: this.getNomeCategoriaDisplay(categoria),
        });
      });

      console.log(
        `${
          produtosSelecionados.length
        } produtos de ${categoria} (${this.getNomeCategoriaDisplay(categoria)})`
      );
    }

    const distribuicaoReal = {};
    destaquesSelecionados.forEach((produto) => {
      distribuicaoReal[produto.categoriaOrigem] =
        (distribuicaoReal[produto.categoriaOrigem] || 0) + 1;
    });

    console.log("Distribuicao Real:", distribuicaoReal);
    console.log(`Total de Destaques: ${destaquesSelecionados.length}`);

    return destaquesSelecionados;
  }

  getNomeCategoriaDisplay(categoria) {
    const nomes = {
      ouro: "Ouro 18k",
      prata: "Prata 925",
      banhada: "Banhada a Ouro",
      rose: "Ouro Rosé",
      bodas: "Bodas",
    };
    return nomes[categoria] || categoria;
  }

  criarDestaquesFallback() {
    const distribuicao = this.getDistribuicao();
    const destaques = [];

    console.log(
      `Usando fallback para distribuicao ${
        this.isMobileDevice() ? "MOBILE" : "DESKTOP"
      }`
    );

    const produtosFallback = {
      ouro: [
        {
          id: "fallback-ouro-1",
          nome: "Aliança de Ouro Anatômica Abaulada 4.0mm",
          imagem: "assets/img/ouro/alianca-ouro-12411.jpg",
        },
        {
          id: "fallback-ouro-2",
          nome: "Aliança de Ouro com Zircônia 1.5mm",
          imagem: "assets/img/ouro/alianca-ouro-12421P.jpg",
        },
        {
          id: "fallback-ouro-3",
          nome: "Aliança de Ouro Quinada 4,00 X 0,55",
          imagem: "assets/img/ouro/alianca-ouro-14411.jpg",
        },
        {
          id: "fallback-ouro-4",
          nome: "Aliança de Ouro Trabalhada com Friso",
          imagem: "assets/img/ouro/alianca-ouro-13511.jpg",
        },
      ],
      prata: [
        {
          id: "fallback-prata-1",
          nome: "Aliança de Prata Lisa 4mm",
          imagem: "assets/img/prata/alianca-prata-L4.jpg",
        },
        {
          id: "fallback-prata-2",
          nome: "Aliança de Prata Anatômica",
          imagem: "assets/img/prata/alianca-prata-2612.jpg",
        },
        {
          id: "fallback-prata-3",
          nome: "Aliança de Prata Comfort",
          imagem: "assets/img/prata/alianca-prata-comfort.jpg",
        },
        {
          id: "fallback-prata-4",
          nome: "Aliança de Prata com Zircônia",
          imagem: "assets/img/prata/alianca-prata-zirconia.jpg",
        },
      ],
      banhada: [
        {
          id: "fallback-banhada-1",
          nome: "Aliança Banhada a Ouro Lisa",
          imagem: "assets/img/banhado/alianca-banhada-13210401.jpg",
        },
        {
          id: "fallback-banhada-2",
          nome: "Aliança Banhada Comfort",
          imagem: "assets/img/banhado/alianca-banhada-comfort.jpg",
        },
        {
          id: "fallback-banhada-3",
          nome: "Aliança Banhada com Zircônia",
          imagem: "assets/img/banhado/alianca-banhada-zirconia.jpg",
        },
        {
          id: "fallback-banhada-4",
          nome: "Aliança Banhada Anatômica",
          imagem: "assets/img/banhado/alianca-banhada-anatomica.jpg",
        },
      ],
      rose: [
        {
          id: "fallback-rose-1",
          nome: "Aliança de Ouro Rosé Comfort",
          imagem: "assets/img/rose/alianca-rose-exemplo.jpg",
        },
        {
          id: "fallback-rose-2",
          nome: "Aliança Rosé Meia Cana",
          imagem: "assets/img/rose/alianca-rose-meia-cana.jpg",
        },
        {
          id: "fallback-rose-3",
          nome: "Aliança Rosé com Zircônia",
          imagem: "assets/img/rose/alianca-rose-zirconia.jpg",
        },
        {
          id: "fallback-rose-4",
          nome: "Aliança Rosé Anatômica",
          imagem: "assets/img/rose/alianca-rose-anatomica.jpg",
        },
      ],
      bodas: [
        {
          id: "fallback-bodas-1",
          nome: "Aliança de Bodas Clássica",
          imagem: "assets/img/bodas/alianca-bodas-exemplo.jpg",
        },
        {
          id: "fallback-bodas-2",
          nome: "Aliança de Bodas Bicolor",
          imagem: "assets/img/bodas/alianca-bodas-bicolor.jpg",
        },
        {
          id: "fallback-bodas-3",
          nome: "Aliança de Bodas com Diamantes",
          imagem: "assets/img/bodas/alianca-bodas-diamantes.jpg",
        },
        {
          id: "fallback-bodas-4",
          nome: "Aliança de Bodas Comfort",
          imagem: "assets/img/bodas/alianca-bodas-comfort.jpg",
        },
      ],
    };

    for (const [categoria, quantidade] of Object.entries(distribuicao)) {
      const produtos = produtosFallback[categoria] || [];
      const produtosSelecionados = produtos.slice(0, quantidade);

      produtosSelecionados.forEach((produto) => {
        destaques.push({
          ...produto,
          categoriaOrigem: categoria,
          categoriaDisplay: this.getNomeCategoriaDisplay(categoria),
          fonte: "fallback",
        });
      });

      console.log(
        `Fallback: ${produtosSelecionados.length} produtos de ${categoria}`
      );
    }

    return destaques;
  }

  renderizarDestaques(containerId) {
    const container = document.getElementById(containerId);
    const loading = document.getElementById("destaquesLoading");

    if (!container) {
      console.error(`Container com ID ${containerId} nao encontrado`);
      return;
    }

    this.mostrarLoading(true);
    container.innerHTML = "";

    setTimeout(() => {
      try {
        let produtosDestaque;

        const catalogosDisponiveis = Object.values(this.catalogos).some(
          (catalogo) => catalogo && catalogo.length > 0
        );

        if (catalogosDisponiveis) {
          produtosDestaque = this.selecionarDestaques();
        } else {
          console.warn("Usando dados fallback");
          produtosDestaque = this.criarDestaquesFallback();
        }

        produtosDestaque.forEach((produto) => {
          const productCard = this.productManager.criarCardProduto(produto);
          container.appendChild(productCard);
        });

        this.mostrarLoading(false);
        console.log(
          `Destaques renderizados: ${produtosDestaque.length} produtos`
        );
      } catch (error) {
        console.error("Erro ao renderizar destaques:", error);
        this.mostrarErro(container, error);
      }
    }, 100);
  }

  mostrarLoading(mostrar) {
    const loading = document.getElementById("destaquesLoading");
    const grid = document.getElementById("destaquesGrid");

    if (loading) {
      loading.style.display = mostrar ? "flex" : "none";
    }

    if (grid) {
      grid.style.display = mostrar ? "none" : "grid";
    }
  }

  mostrarErro(container, error) {
    container.innerHTML = `
      <div class="destaques-vazio">
        <i class="fas fa-exclamation-triangle"></i>
        <h3>Erro ao carregar produtos</h3>
        <p>Tente recarregar a página</p>
      </div>
    `;
    container.style.display = "block";
    this.mostrarLoading(false);
  }

  configurarResponsividade(containerId) {
    let timeout;

    const redimensionarHandler = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        console.log("Redimensionamento detectado - Recarregando destaques");
        this.renderizarDestaques(containerId);
      }, 300);
    };

    window.addEventListener("resize", redimensionarHandler);
  }

  init(containerId) {
    console.log("Iniciando DestaquesManager");
    this.renderizarDestaques(containerId);
    this.configurarResponsividade(containerId);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const gradeDestaques = document.getElementById("destaquesGrid");

  if (gradeDestaques) {
    const productManager = new ProductManager();
    productManager.carregarCatalogos();

    const destaquesManager = new DestaquesManager(productManager);
    destaquesManager.init("destaquesGrid");

    window.destaquesManager = destaquesManager;
    window.productManager = productManager;
  }
});

if (
  document.readyState === "complete" ||
  document.readyState === "interactive"
) {
  setTimeout(() => {
    document.dispatchEvent(new Event("DOMContentLoaded"));
  }, 100);
}
