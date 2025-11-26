// Classe para gerenciar a página individual do produto
class ProdutoPageManager {
  constructor() {
    this.productManager = new ProductManager();
    this.catalogos = {
      ouro: typeof catalogoOuro !== "undefined" ? catalogoOuro : [],
      prata: typeof catalogoPrata !== "undefined" ? catalogoPrata : [],
      "semi-joia":
        typeof catalogoSemiJoia !== "undefined" ? catalogoSemiJoia : [],
      relogios: typeof catalogoRelogios !== "undefined" ? catalogoRelogios : [],
      "relogio-parede":
        typeof catalogoRelogioParede !== "undefined"
          ? catalogoRelogioParede
          : [],
    };
    this.imagemPrincipalAtual = null;
  }

  // Carrega todos os catálogos disponíveis
  carregarCatalogos() {
    return this.catalogos;
  }

  // Encontra um produto pelo ID em qualquer catálogo
  encontrarProdutoPorId(productId) {
    // Primeiro, tenta encontrar pelo parâmetro de categoria na URL
    const urlParams = new URLSearchParams(window.location.search);
    const categoriaParam = urlParams.get("categoria");

    if (categoriaParam) {
      const categoriaNormalizada = this.normalizarCategoria(categoriaParam);
      if (this.catalogos[categoriaNormalizada]) {
        const produto = this.catalogos[categoriaNormalizada].find(
          (p) => p.id === productId
        );
        if (produto) {
          return { ...produto, categoriaOrigem: categoriaNormalizada };
        }
      }
    }
    // Se não encontrou pela categoria, busca em todos os catálogos
    for (const [categoria, produtos] of Object.entries(this.catalogos)) {
      const produto = produtos.find((p) => p.id === productId);
      if (produto) {
        return { ...produto, categoriaOrigem: categoria };
      }
    }

    return null;
  }

  // Normaliza o nome da categoria para o formato usado internamente
  normalizarCategoria(categoria) {
    const categoriasMap = {
      ouro: "ouro",
      "ouro 18k": "ouro",
      prata: "prata",
      "prata 925": "prata",
      "semi-joia": "semi-joia",
      banhado: "semi-joia",
      relogios: "relogios",
      "relogio-parede": "relogio-parede",
      parede: "relogio-parede",
      despertador: "relogio-parede",
    };

    return categoriasMap[categoria.toLowerCase()] || categoria.toLowerCase();
  }

  // Carrega e exibe o produto na página
  carregarProduto(productId, categoria) {
    const produto = this.encontrarProdutoPorId(productId);

    if (!produto) {
      this.exibirErro("Produto não encontrado.");
      return;
    }

    this.exibirProduto(produto);
    this.carregarProdutosSimilares(produto);
  }

  exibirProduto(produto) {
    const container = document.getElementById("produto-detalhes");

    // HTML para preço - somente se a propriedade preco existir
    const precoHTML = produto.preco
      ? `<div class="produto-preco-detalhe">${produto.preco}</div>`
      : "";

    // Preparar todas as imagens (principal + adicionais)
    const todasImagens = [produto.imagem];
    if (produto.imagens_adicionais && produto.imagens_adicionais.length > 0) {
      todasImagens.push(...produto.imagens_adicionais);
    }

    // HTML para galeria de miniaturas - somente se houver mais de uma imagem
    const galeriaHTML =
      todasImagens.length > 1
        ? this.criarHTMLGaleria(todasImagens, produto.nome)
        : "";

    // Classe para ocultar info-orcamento se tiver preço
    const classeInfoOrcamento = produto.preco ? "oculto" : "";

    container.innerHTML = `
      <div class="container">
        <!-- Botão Voltar -->
        <div class="voltar-container">
          <a href="javascript:history.back()" class="botao-voltar">
            <i class="fas fa-arrow-left"></i>
            Voltar
          </a>
        </div>
        
        <div class="produto-conteudo">
          <div class="produto-galeria">
            <div class="imagem-principal-container">
              <img 
                src="${produto.imagem}" 
                alt="${produto.nome}"
                class="imagem-principal"
                id="imagem-principal"
                onerror="this.src='${produto.fallback}'"
              />
            </div>
            ${galeriaHTML}
          </div>
          <div class="produto-info">
            <h1 class="produto-nome">${produto.nome}</h1>
            
            <span class="produto-material">${this.obterMaterial(produto)}</span>
            
            <p class="produto-descricao">
              ${produto.descricao || this.gerarDescricaoProduto(produto)}
            </p>
            
            ${precoHTML} <!-- PREÇO AGORA APARECE AQUI, APÓS A DESCRIÇÃO -->
            
            <a 
              href="https://wa.me/5519993338368?text=Olá! Gostaria de mais informações sobre: ${encodeURIComponent(
                produto.nome
              )}" 
              target="_blank" 
              class="botao-base botao-preto"
            >
              <i class="fab fa-whatsapp"></i>
              Solicitar Informações
            </a>

            <div class="info-orcamento ${classeInfoOrcamento}">
              <p>Para garantir o melhor atendimento e oferecer informações precisas, não exibimos valores diretamente no site. Isso porque cada peça pode variar conforme numeração, ajustes e outros detalhes. Nossa equipe está à disposição para esclarecer todas as informações e apresentar o orçamento personalizado através do WhatsApp.</p>
            </div>
          </div>
        </div>
      </div>
    `;

    // Inicializa a galeria se houver miniaturas
    if (todasImagens.length > 1) {
      this.inicializarGaleria(todasImagens);
    }
  }

  // Cria o HTML da galeria de miniaturas
  criarHTMLGaleria(imagens, nomeProduto) {
    return `
      <div class="galeria-miniaturas">
        <div class="miniaturas-container">
          ${imagens
            .map(
              (imagem, index) => `
            <div class="miniatura-item ${index === 0 ? "miniatura-ativa" : ""}" 
                 data-imagem="${imagem}" 
                 data-index="${index}">
              <img 
                src="${imagem}" 
                alt="${nomeProduto} - Vista ${index + 1}"
                class="imagem-miniatura"
                onerror="this.style.display='none'"
              />
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // Inicializa a funcionalidade da galeria
  inicializarGaleria(imagens) {
    const miniaturas = document.querySelectorAll(".miniatura-item");
    const imagemPrincipal = document.getElementById("imagem-principal");

    this.imagemPrincipalAtual = imagemPrincipal.src;

    miniaturas.forEach((miniatura) => {
      miniatura.addEventListener("click", () => {
        const novaImagem = miniatura.getAttribute("data-imagem");

        // Atualiza a imagem principal com efeito de transição
        this.trocarImagemPrincipal(imagemPrincipal, novaImagem);

        // Atualiza o estado ativo das miniaturas
        this.atualizarMiniaturasAtivas(miniatura);
      });
    });
  }

  // Troca a imagem principal com efeito de fade
  trocarImagemPrincipal(imagemPrincipal, novaSrc) {
    // Adiciona classe de fade out
    imagemPrincipal.style.opacity = "0";

    setTimeout(() => {
      imagemPrincipal.src = novaSrc;
      this.imagemPrincipalAtual = novaSrc;

      // Fade in
      imagemPrincipal.style.opacity = "1";
    }, 200);
  }

  // Atualiza as miniaturas ativas
  atualizarMiniaturasAtivas(miniaturaClicada) {
    // Remove a classe ativa de todas as miniaturas
    document.querySelectorAll(".miniatura-item").forEach((item) => {
      item.classList.remove("miniatura-ativa");
    });

    // Adiciona a classe ativa na miniatura clicada
    miniaturaClicada.classList.add("miniatura-ativa");
  }

  obterMaterial(produto) {
    if (produto.tags.includes("ouro")) return "Ouro 18k";
    if (produto.tags.includes("prata")) return "Prata 925";
    if (produto.tags.includes("semi-joia") || produto.tags.includes("banhado"))
      return "Banhado a Ouro";
    if (
      produto.tags.includes("condor") ||
      produto.tags.includes("mormaii") ||
      produto.tags.includes("herweg") ||
      produto.tags.includes("parede") ||
      produto.tags.includes("despertador")
    )
      return produto.categoria;
    return produto.categoria;
  }

  // Gera uma descrição para o produto com base em suas tags (fallback)
  gerarDescricaoProduto(produto) {
    const tags = produto.tags.split(" ");
    let descricao = "";

    if (tags.includes("aliança")) descricao += "Aliança ";
    if (tags.includes("ouro")) descricao += "em Ouro 18k ";
    if (tags.includes("prata")) descricao += "em Prata 925 ";
    if (tags.includes("banhado") || tags.includes("semi-joia"))
      descricao += "Banhado a Ouro ";

    if (tags.includes("anatômica")) descricao += "de perfil anatômico ";
    else if (tags.includes("reta")) descricao += "de perfil reto ";

    if (tags.includes("zircônia")) descricao += "com detalhes em zircônia ";

    // Adiciona informações de medida se disponível
    const medidas = tags.filter((tag) => tag.includes("mm"));
    if (medidas.length > 0) {
      descricao += `medindo ${medidas[0]} `;
    }

    descricao += "– peça exclusiva Missaglia Presentes.";

    return descricao;
  }

  // Carrega e exibe produtos similares
  carregarProdutosSimilares(produtoPrincipal) {
    const produtosSimilares = this.encontrarProdutosSimilares(produtoPrincipal);
    const container = document.getElementById("produtos-similares");

    if (produtosSimilares.length === 0) {
      container.innerHTML = `
      <div class="container">
        <h2 class="titulo-secao">
          Produtos Similares<span class="ponto-elegante">.</span>
        </h2>
        <div class="sem-produtos">
          <p>Nenhum produto similar encontrado.</p>
        </div>
        ${this.gerarLinkExtra()}
      </div>
    `;
      return;
    }

    // Limita a quantidade de produtos com base no dispositivo
    const limite = window.innerWidth < 768 ? 4 : 3;
    const produtosExibir = produtosSimilares.slice(0, limite);

    // Renderiza os produtos
    const gradeSimilares = document.getElementById("grade-similares");
    gradeSimilares.innerHTML = "";
    produtosExibir.forEach((produto) => {
      const productCard = this.productManager.createProductCard(produto);
      gradeSimilares.appendChild(productCard);
    });

    // Adiciona o link extra após os produtos similares
    container.insertAdjacentHTML("beforeend", this.gerarLinkExtra());
  }

  // Encontra produtos similares com base no produto atual
  encontrarProdutosSimilares(produtoPrincipal) {
    const produtosCategoria =
      this.catalogos[produtoPrincipal.categoriaOrigem] || [];

    // Filtra produtos da mesma categoria, excluindo o produto atual
    let produtosSimilares = produtosCategoria.filter(
      (p) => p.id !== produtoPrincipal.id
    );

    // Se não houver produtos suficientes na mesma categoria, busca em outras
    if (produtosSimilares.length < 4) {
      Object.entries(this.catalogos).forEach(([categoria, produtos]) => {
        if (categoria !== produtoPrincipal.categoriaOrigem) {
          produtosSimilares = produtosSimilares.concat(
            produtos.filter((p) => p.id !== produtoPrincipal.id)
          );
        }
      });
    }

    // Ordena por similaridade de tags (priorizando produtos com mais tags em comum)
    produtosSimilares.sort((a, b) => {
      const similaridadeA = this.calcularSimilaridade(
        produtoPrincipal.tags,
        a.tags
      );
      const similaridadeB = this.calcularSimilaridade(
        produtoPrincipal.tags,
        b.tags
      );
      return similaridadeB - similaridadeA;
    });

    return produtosSimilares;
  }

  // Calcula a similaridade entre duas strings de tags
  calcularSimilaridade(tags1, tags2) {
    const tagsArray1 = tags1.toLowerCase().split(" ");
    const tagsArray2 = tags2.toLowerCase().split(" ");

    const tagsComuns = tagsArray1.filter(
      (tag) =>
        tagsArray2.includes(tag) &&
        ![
          "aliança",
          "ouro",
          "prata",
          "semi-joia",
          "banhado",
          "relogio",
          "condor",
          "mormaii",
        ].includes(tag)
    );

    return tagsComuns.length;
  }

  gerarLinkExtra() {
    return `
    <div class="link-extra-container">
      <a href="javascript:history.back()" class="botao-base botao-borda">
        Ver mais opções
      </a>
    </div>
  `;
  }

  // Exibe mensagem de erro
  exibirErro(mensagem) {
    const container = document.getElementById("produto-detalhes");
    container.innerHTML = `
      <div class="container">
        <div class="produto-erro">
          <p>${mensagem}</p>
          <a href="index.html" class="botao-base botao-preto">
            <i class="fas fa-arrow-left"></i>
            Voltar ao Catálogo
          </a>
        </div>
      </div>
    `;

    // Oculta a seção de produtos similares
    document.getElementById("produtos-similares").style.display = "none";
  }
}

// No final do arquivo produtopagemanager.js, adicione:
window.addEventListener("resize", function () {
  // Recarregar produtos similares ao redimensionar para ajustar layout
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get("id");
  const categoria = urlParams.get("categoria");

  if (productId && categoria && window.produtoManager) {
    const produto = window.produtoManager.encontrarProdutoPorId(productId);
    if (produto) {
      window.produtoManager.carregarProdutosSimilares(produto);
    }
  }
});
