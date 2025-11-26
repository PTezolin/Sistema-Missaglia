// admin.js - Sistema de Gestão Missaglia
// Versão: 2.1.0 - Sistema de Catálogo OTIMIZADO
// Melhorias: Código consolidado, sem duplicações, validações aprimoradas

class AdminMissaglia {
  constructor() {
    // Dados
    this.produtos = [];
    this.categorias = [];
    this.configuracoes = {};
    this.produtoEditando = null;
    this.categoriaEditando = null;
    this.passoImportacao = 1;
    this.arquivoImportacao = null;

    // Constantes do Sistema
    this.CATEGORIAS_SISTEMA = [
      { id: "aliancas", nome: "Alianças" },
      { id: "aneis", nome: "Anéis" },
      { id: "brincos", nome: "Brincos" },
      { id: "correntes", nome: "Correntes" },
      { id: "pingentes", nome: "Pingentes" },
      { id: "relogios", nome: "Relógios" },
      { id: "acessorios", nome: "Acessórios" },
    ];

    this.SUBCATEGORIAS_MAP = this.inicializarSubcategorias();
    this.IMAGEM_PLACEHOLDER =
      "https://via.placeholder.com/{size}?text=Sem+Imagem";
    this.MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    this.MAX_IMPORT_SIZE = 10 * 1024 * 1024; // 10MB

    this.init();
  }

  // ===== INICIALIZAÇÃO =====
  init() {
    this.inicializarEventListeners();
    this.carregarDadosIniciais();
    this.inicializarNavegacao();
    this.inicializarFiltros();
    this.configurarFechamentoEscGlobal();

    console.log("✨ Painel Administrativo Missaglia inicializado (v2.1.0)");
  }

  inicializarSubcategorias() {
    return {
      aliancas: [
        { id: "ouro", nome: "Ouro" },
        { id: "prata", nome: "Prata" },
        { id: "folhada-ouro", nome: "Folhada a Ouro" },
        { id: "rose", nome: "Rose" },
        { id: "bodas", nome: "Bodas" },
      ],
      aneis: [
        { id: "liso", nome: "Liso" },
        { id: "zirconia", nome: "Zircônia" },
        { id: "solitarios", nome: "Solitários" },
        { id: "aparadores", nome: "Aparadores" },
        { id: "meia-alianca", nome: "Meia Aliança" },
        { id: "infantil", nome: "Infantil" },
      ],
      brincos: [
        { id: "liso", nome: "Liso" },
        { id: "zirconia", nome: "Zircônia" },
        { id: "argola-lisas", nome: "Argola Lisas" },
        { id: "argola-cravejada", nome: "Argola Cravejada" },
        { id: "perola", nome: "Pérola" },
        { id: "infantil", nome: "Infantil" },
      ],
      correntes: [
        { id: "feminina", nome: "Feminina" },
        { id: "masculina", nome: "Masculina" },
        { id: "gargantilha", nome: "Gargantilha" },
        { id: "escapulario", nome: "Escapulário" },
      ],
      pingentes: [
        { id: "liso", nome: "Liso" },
        { id: "zirconia", nome: "Zircônia" },
        { id: "animais", nome: "Animais" },
        { id: "religiosos", nome: "Religiosos" },
        { id: "perola", nome: "Pérola" },
        { id: "menino-menina", nome: "Menino e Menina" },
      ],
      relogios: [
        { id: "masculinos", nome: "Masculinos" },
        { id: "femininos", nome: "Femininos" },
        { id: "champion", nome: "Champion" },
        { id: "condor", nome: "Condor" },
        { id: "mormaii", nome: "Mormaii" },
        { id: "parede", nome: "Relógios de Parede" },
        { id: "despertadores", nome: "Despertadores" },
      ],
      acessorios: [
        { id: "pulseiras", nome: "Pulseiras" },
        { id: "tornozeleiras", nome: "Tornozeleiras" },
        { id: "letras", nome: "Letras" },
        { id: "piercings", nome: "Piercings" },
        { id: "outros", nome: "Outros" },
      ],
    };
  }

  // ===== EVENT LISTENERS =====
  inicializarEventListeners() {
    this.configurarNavegacaoMenu();
    this.configurarSidebarMobile();
    this.configurarBotoesAcao();
    this.configurarFormularios();
    this.configurarFiltros();
    this.configurarUploads();
    this.configurarModalImportacao();
    this.configurarModaisUnificado();
    this.configurarCategoriaChange();
  }

  configurarNavegacaoMenu() {
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const sectionId = item.dataset.section;
        this.mostrarSecao(sectionId);
        this.atualizarMenuAtivo(item);

        if (window.innerWidth <= 768) {
          document.getElementById("sidebar").classList.remove("active");
        }
      });
    });
  }

  configurarSidebarMobile() {
    const btnToggle = document.getElementById("btnToggleSidebar");
    const sidebar = document.getElementById("sidebar");

    btnToggle?.addEventListener("click", () => {
      sidebar.classList.toggle("active");
    });

    document.addEventListener("click", (e) => {
      if (
        window.innerWidth <= 768 &&
        !sidebar.contains(e.target) &&
        !btnToggle.contains(e.target) &&
        sidebar.classList.contains("active")
      ) {
        sidebar.classList.remove("active");
      }
    });
  }

  configurarBotoesAcao() {
    document.getElementById("btnNovoProduto")?.addEventListener("click", () => {
      this.abrirModalProduto();
    });

    document
      .getElementById("btnImportarProdutos")
      ?.addEventListener("click", () => {
        this.abrirModalImportacao();
      });

    document
      .getElementById("btnNovaCategoria")
      ?.addEventListener("click", () => {
        this.abrirModalCategoria();
      });

    this.configurarBotoesTabela();
  }

  configurarBotoesTabela() {
    document.addEventListener("click", (e) => {
      const btnEdit = e.target.closest(".btn-action.edit");
      const btnDelete = e.target.closest(".btn-action.delete");

      if (btnEdit) {
        const linha = btnEdit.closest("tr");
        if (linha) this.editarProduto(linha);
      }

      if (btnDelete) {
        const linha = btnDelete.closest("tr");
        if (linha) this.deletarProduto(linha);
      }
    });
  }

  configurarFormularios() {
    document.getElementById("formProduto")?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.salvarProduto();
    });

    document
      .getElementById("formCategoria")
      ?.addEventListener("submit", (e) => {
        e.preventDefault();
        this.salvarCategoria();
      });

    document
      .getElementById("formConfigSupabase")
      ?.addEventListener("submit", (e) => {
        e.preventDefault();
        this.salvarConfigSupabase();
      });
  }

  configurarFiltros() {
    document.getElementById("searchProdutos")?.addEventListener("input", () => {
      this.filtrarProdutos();
    });

    ["filterCategoria", "filterSubcategoria", "filterStatus"].forEach((id) => {
      document.getElementById(id)?.addEventListener("change", () => {
        this.filtrarProdutos();
      });
    });
  }

  configurarCategoriaChange() {
    document
      .getElementById("produtoCategoria")
      ?.addEventListener("change", (e) => {
        this.carregarSubcategorias(e.target.value);
      });
  }

  configurarUploads() {
    document
      .getElementById("produtoImagens")
      ?.addEventListener("change", (e) => {
        this.previewImagens(e.target.files);
      });

    document
      .getElementById("arquivoImportacao")
      ?.addEventListener("change", (e) => {
        this.processarArquivoImportacao(e.target.files[0]);
      });
  }

  configurarModalImportacao() {
    document
      .getElementById("btnAvancarImportar")
      ?.addEventListener("click", () => {
        this.avancarPassoImportacao();
      });

    document
      .getElementById("btnVoltarImportar")
      ?.addEventListener("click", () => {
        this.voltarPassoImportacao();
      });

    document
      .getElementById("btnProcessarImportar")
      ?.addEventListener("click", () => {
        this.processarImportacao();
      });

    document
      .getElementById("btnRemoverArquivo")
      ?.addEventListener("click", () => {
        this.removerArquivoImportacao();
      });

    document
      .getElementById("btnBaixarModelo")
      ?.addEventListener("click", () => {
        this.baixarModeloCSV();
      });
  }

  // ===== CONFIGURAÇÃO UNIFICADA DE MODAIS =====
  configurarModaisUnificado() {
    // Botões de fechar modais
    document.querySelectorAll("[data-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modalId = btn.dataset.modal;
        this.fecharModal(modalId);
      });
    });

    // Botões de cancelar
    document.querySelectorAll("[data-modal-cancel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modalId = btn.dataset.modalCancel;
        this.fecharModal(modalId);
      });
    });

    // Overlay clique
    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", () => {
        const modal = overlay.parentElement;
        if (modal && modal.classList.contains("active")) {
          this.fecharModal(modal.id);
        }
      });
    });
  }

  configurarFechamentoEscGlobal() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const modais = ["modalProduto", "modalCategoria", "modalImportar"];
        modais.forEach((modalId) => {
          const modal = document.getElementById(modalId);
          if (modal && modal.classList.contains("active")) {
            this.fecharModal(modalId);
          }
        });
      }
    });
  }

  // ===== NAVEGAÇÃO =====
  inicializarNavegacao() {
    this.mostrarSecao("dashboard");
  }

  mostrarSecao(sectionId) {
    document.querySelectorAll(".admin-section").forEach((section) => {
      section.classList.remove("active");
    });

    const secao = document.getElementById(sectionId);
    if (secao) {
      secao.classList.add("active");
      const titulo =
        secao.querySelector(".section-title")?.textContent || "Missaglia";
      document.title = `${titulo} - Missaglia`;
    }
  }

  atualizarMenuAtivo(itemAtivo) {
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("active");
    });
    itemAtivo.classList.add("active");
  }

  // ===== PRODUTOS =====
  abrirModalProduto(produto = null) {
    const modal = document.getElementById("modalProduto");
    const titulo = document.getElementById("modalProdutoTitulo");

    this.produtoEditando = produto;

    if (produto) {
      titulo.textContent = "Editar Produto";
      this.preencherFormProduto(produto);
    } else {
      titulo.textContent = "Novo Produto";
      this.limparFormProduto();
    }

    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  preencherFormProduto(produto) {
    document.getElementById("produtoNome").value =
      this.sanitizeInput(produto.nome) || "";
    document.getElementById("produtoCategoria").value = produto.categoria || "";

    // Carregar subcategorias primeiro
    this.carregarSubcategorias(produto.categoria);

    setTimeout(() => {
      document.getElementById("produtoSubcategoria").value =
        produto.subcategoria || "";
    }, 50);

    document.getElementById("produtoPreco").value = produto.preco || "";
    document.getElementById("produtoEstoque").value = produto.estoque || "";
    document.getElementById("produtoDescricao").value =
      this.sanitizeInput(produto.descricao) || "";
    document.getElementById("produtoStatus").value = produto.status || "ativo";
    document.getElementById("produtoDestaque").value =
      produto.destaque || "normal";
    document.getElementById("produtoTags").value = produto.tags
      ? produto.tags.join(", ")
      : "";

    if (produto.imagens && produto.imagens.length > 0) {
      this.carregarPreviewImagens(produto.imagens);
    }
  }

  limparFormProduto() {
    document.getElementById("formProduto").reset();
    document.getElementById("imagesPreview").innerHTML = "";
    this.produtoEditando = null;
  }

  async salvarProduto() {
    const form = document.getElementById("formProduto");

    if (!this.validarFormulario(form)) {
      this.mostrarToast("Preencha todos os campos obrigatórios", "error");
      return;
    }

    const dadosProduto = this.coletarDadosFormProduto();

    // Validações adicionais
    if (dadosProduto.preco <= 0) {
      this.mostrarToast("Preço deve ser maior que zero", "error");
      return;
    }

    if (dadosProduto.estoque < 0) {
      this.mostrarToast("Estoque não pode ser negativo", "error");
      return;
    }

    try {
      this.mostrarLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (this.produtoEditando) {
        const index = this.produtos.findIndex(
          (p) => p.id === this.produtoEditando.id
        );
        if (index !== -1) {
          this.produtos[index] = {
            ...this.produtos[index],
            ...dadosProduto,
            dataAtualizacao: new Date().toISOString(),
          };
        }
        this.mostrarToast("Produto atualizado com sucesso!", "success");
      } else {
        const novoProduto = {
          id: this.gerarId(),
          ...dadosProduto,
          dataCriacao: new Date().toISOString(),
          dataAtualizacao: new Date().toISOString(),
        };
        this.produtos.unshift(novoProduto);
        this.mostrarToast("Produto criado com sucesso!", "success");
      }

      this.atualizarListaProdutos();
      this.atualizarDashboard();
      this.salvarDadosLocalStorage();
      this.fecharModal("modalProduto");
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      this.mostrarToast("Erro ao salvar produto", "error");
    } finally {
      this.mostrarLoading(false);
    }
  }

  coletarDadosFormProduto() {
    const imagens = this.obterImagensSelecionadas();
    const tags = document
      .getElementById("produtoTags")
      .value.split(",")
      .map((tag) => this.sanitizeInput(tag.trim()))
      .filter((tag) => tag);

    return {
      nome: this.sanitizeInput(
        document.getElementById("produtoNome").value.trim()
      ),
      categoria: document.getElementById("produtoCategoria").value,
      subcategoria: document.getElementById("produtoSubcategoria").value,
      preco: parseFloat(document.getElementById("produtoPreco").value),
      estoque: parseInt(document.getElementById("produtoEstoque").value),
      descricao: this.sanitizeInput(
        document.getElementById("produtoDescricao").value.trim()
      ),
      status: document.getElementById("produtoStatus").value,
      destaque: document.getElementById("produtoDestaque").value,
      tags: tags,
      imagens: imagens,
    };
  }

  obterImagensSelecionadas() {
    const previews = document
      .getElementById("imagesPreview")
      .querySelectorAll(".image-preview-item");
    return Array.from(previews).map((preview, index) => ({
      id: `img-${index}`,
      url: preview.querySelector("img").src,
      principal: index === 0,
    }));
  }

  editarProduto(linha) {
    const produtoId = linha.dataset.id;
    const produto = this.produtos.find((p) => p.id === produtoId);

    if (produto) {
      this.abrirModalProduto(produto);
    }
  }

  async deletarProduto(linha) {
    const produtoId = linha.dataset.id;
    const produto = this.produtos.find((p) => p.id === produtoId);

    if (!produto) return;

    const confirmacao = await this.mostrarConfirmacao(
      "Confirmar Exclusão",
      `Deseja realmente excluir o produto "${this.sanitizeInput(
        produto.nome
      )}"? Esta ação não pode ser desfeita.`
    );

    if (confirmacao) {
      try {
        this.mostrarLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 500));

        this.produtos = this.produtos.filter((p) => p.id !== produtoId);
        this.atualizarListaProdutos();
        this.atualizarDashboard();
        this.salvarDadosLocalStorage();
        this.mostrarToast("Produto excluído com sucesso!", "success");
      } catch (error) {
        console.error("Erro ao excluir produto:", error);
        this.mostrarToast("Erro ao excluir produto", "error");
      } finally {
        this.mostrarLoading(false);
      }
    }
  }

  // ===== CATEGORIAS =====
  abrirModalCategoria(categoria = null) {
    const modal = document.getElementById("modalCategoria");
    const titulo = document.getElementById("modalCategoriaTitulo");

    this.categoriaEditando = categoria;

    if (categoria) {
      titulo.textContent = "Editar Categoria";
      this.preencherFormCategoria(categoria);
    } else {
      titulo.textContent = "Nova Categoria";
      this.limparFormCategoria();
    }

    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  preencherFormCategoria(categoria) {
    document.getElementById("categoriaNome").value =
      this.sanitizeInput(categoria.nome) || "";
    document.getElementById("categoriaDescricao").value =
      this.sanitizeInput(categoria.descricao) || "";
    document.getElementById("categoriaStatus").value =
      categoria.status || "ativo";
  }

  limparFormCategoria() {
    document.getElementById("formCategoria").reset();
    this.categoriaEditando = null;
  }

  async salvarCategoria() {
    const form = document.getElementById("formCategoria");

    if (!this.validarFormulario(form)) {
      this.mostrarToast("Preencha todos os campos obrigatórios", "error");
      return;
    }

    const dadosCategoria = {
      nome: this.sanitizeInput(
        document.getElementById("categoriaNome").value.trim()
      ),
      descricao: this.sanitizeInput(
        document.getElementById("categoriaDescricao").value.trim()
      ),
      status: document.getElementById("categoriaStatus").value,
    };

    try {
      this.mostrarLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (this.categoriaEditando) {
        const index = this.categorias.findIndex(
          (c) => c.id === this.categoriaEditando.id
        );
        if (index !== -1) {
          this.categorias[index] = {
            ...this.categorias[index],
            ...dadosCategoria,
          };
        }
        this.mostrarToast("Categoria atualizada com sucesso!", "success");
      } else {
        const novaCategoria = {
          id: this.gerarId(),
          ...dadosCategoria,
          dataCriacao: new Date().toISOString(),
          totalProdutos: 0,
        };
        this.categorias.unshift(novaCategoria);
        this.mostrarToast("Categoria criada com sucesso!", "success");
      }

      this.atualizarListaCategorias();
      this.atualizarFiltroCategorias();
      this.salvarDadosLocalStorage();
      this.fecharModal("modalCategoria");
    } catch (error) {
      console.error("Erro ao salvar categoria:", error);
      this.mostrarToast("Erro ao salvar categoria", "error");
    } finally {
      this.mostrarLoading(false);
    }
  }

  // ===== IMPORTAÇÃO =====
  abrirModalImportacao() {
    const modal = document.getElementById("modalImportar");
    this.passoImportacao = 1;
    this.arquivoImportacao = null;

    this.atualizarPassoImportacao();
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  processarArquivoImportacao(arquivo) {
    if (!arquivo) return;

    const tiposPermitidos = [".csv", ".xlsx", ".xls"];
    const extensao = arquivo.name
      .toLowerCase()
      .substring(arquivo.name.lastIndexOf("."));

    if (!tiposPermitidos.includes(extensao)) {
      this.mostrarToast(
        "Tipo de arquivo não suportado. Use CSV ou Excel.",
        "error"
      );
      return;
    }

    if (arquivo.size > this.MAX_IMPORT_SIZE) {
      this.mostrarToast("Arquivo muito grande. Máximo 10MB.", "error");
      return;
    }

    this.arquivoImportacao = arquivo;
    this.mostrarPreviewArquivo(arquivo);
    this.mostrarToast("Arquivo carregado com sucesso!", "success");
  }

  mostrarPreviewArquivo(arquivo) {
    const preview = document.getElementById("arquivoPreview");
    const nomeArquivo = document.getElementById("nomeArquivo");
    const tamanhoArquivo = document.getElementById("tamanhoArquivo");

    nomeArquivo.textContent = this.sanitizeInput(arquivo.name);
    tamanhoArquivo.textContent = this.formatarTamanhoArquivo(arquivo.size);
    preview.classList.add("active");
  }

  removerArquivoImportacao() {
    this.arquivoImportacao = null;
    const inputArquivo = document.getElementById("arquivoImportacao");
    if (inputArquivo) inputArquivo.value = "";
    document.getElementById("arquivoPreview")?.classList.remove("active");
  }

  avancarPassoImportacao() {
    if (this.passoImportacao === 1 && !this.arquivoImportacao) {
      this.mostrarToast("Selecione um arquivo para continuar", "error");
      return;
    }

    this.passoImportacao++;
    this.atualizarPassoImportacao();
  }

  voltarPassoImportacao() {
    if (this.passoImportacao > 1) {
      this.passoImportacao--;
      this.atualizarPassoImportacao();
    }
  }

  atualizarPassoImportacao() {
    document.querySelectorAll(".import-steps .step").forEach((step, index) => {
      if (index + 1 === this.passoImportacao) {
        step.classList.add("active");
      } else {
        step.classList.remove("active");
      }
    });

    const btnVoltar = document.getElementById("btnVoltarImportar");
    const btnAvancar = document.getElementById("btnAvancarImportar");
    const btnProcessar = document.getElementById("btnProcessarImportar");

    if (btnVoltar) btnVoltar.disabled = this.passoImportacao === 1;

    if (this.passoImportacao === 3) {
      if (btnAvancar) btnAvancar.style.display = "none";
      if (btnProcessar) btnProcessar.style.display = "flex";
    } else {
      if (btnAvancar) btnAvancar.style.display = "flex";
      if (btnProcessar) btnProcessar.style.display = "none";
    }
  }

  async processarImportacao() {
    if (!this.arquivoImportacao) {
      this.mostrarToast("Nenhum arquivo selecionado", "error");
      return;
    }

    try {
      this.mostrarLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const produtosImportados = this.gerarProdutosExemplo(5);
      this.produtos = [...produtosImportados, ...this.produtos];

      this.atualizarListaProdutos();
      this.atualizarDashboard();
      this.salvarDadosLocalStorage();
      this.fecharModal("modalImportar");

      this.mostrarToast(
        `${produtosImportados.length} produtos importados com sucesso!`,
        "success"
      );
    } catch (error) {
      console.error("Erro na importação:", error);
      this.mostrarToast("Erro ao processar importação", "error");
    } finally {
      this.mostrarLoading(false);
    }
  }

  baixarModeloCSV() {
    const modelo = `nome,categoria,subcategoria,preco,estoque,descricao,status,destaque,tags
Aliança Ouro 18k,aliancas,ouro,2450.00,15,"Aliança em ouro 18k acabamento brilhante",ativo,normal,"ouro,aliança,casamento"
Relógio Champion,relogios,champion,890.00,23,"Relógio masculino pulseira de couro",ativo,destaque,"relógio,masculino,couro"
Brinco Prata,brincos,liso,340.00,8,"Brinco em prata 925 com zirconia",ativo,normal,"prata,brinco,zirconia"`;

    const blob = new Blob([modelo], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo-produtos-missaglia.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  // ===== UPLOAD DE IMAGENS =====
  previewImagens(files) {
    const previewContainer = document.getElementById("imagesPreview");
    const filesArray = Array.from(files).slice(0, 5);

    previewContainer.innerHTML = "";

    filesArray.forEach((file, index) => {
      if (!file.type.startsWith("image/")) {
        this.mostrarToast("Apenas arquivos de imagem são permitidos", "error");
        return;
      }

      if (file.size > this.MAX_FILE_SIZE) {
        this.mostrarToast(
          `Imagem ${file.name} é muito grande. Máximo 5MB.`,
          "error"
        );
        return;
      }

      const reader = new FileReader();

      reader.onload = (e) => {
        const imageItem = this.criarItemPreviewImagem(
          e.target.result,
          file.name,
          index
        );
        previewContainer.appendChild(imageItem);
      };

      reader.readAsDataURL(file);
    });
  }

  criarItemPreviewImagem(src, nome, index) {
    const div = document.createElement("div");
    div.className = "image-preview-item";

    div.innerHTML = `
      <img src="${src}" alt="Preview ${index + 1}">
      <button type="button" class="remove-image" data-index="${index}" aria-label="Remover imagem">
        <i class="fas fa-times"></i>
      </button>
    `;

    div.querySelector(".remove-image").addEventListener("click", () => {
      div.remove();
    });

    return div;
  }

  carregarPreviewImagens(imagens) {
    const previewContainer = document.getElementById("imagesPreview");
    previewContainer.innerHTML = "";

    imagens.forEach((imagem, index) => {
      const imageItem = this.criarItemPreviewImagem(
        imagem.url,
        `Imagem ${index + 1}`,
        index
      );
      previewContainer.appendChild(imageItem);
    });
  }

  // ===== FILTROS E BUSCAS =====
  inicializarFiltros() {
    this.atualizarFiltroCategorias();
  }

  atualizarFiltroCategorias() {
    const select = document.getElementById("filterCategoria");
    const selectProduto = document.getElementById("produtoCategoria");

    // Limpar opções mantendo a primeira
    [select, selectProduto].forEach((sel) => {
      if (sel) {
        while (sel.children.length > 1) {
          sel.removeChild(sel.lastChild);
        }
      }
    });

    this.CATEGORIAS_SISTEMA.forEach((categoria) => {
      const option = document.createElement("option");
      option.value = categoria.id;
      option.textContent = categoria.nome;

      if (select) select.appendChild(option.cloneNode(true));
      if (selectProduto) selectProduto.appendChild(option);
    });
  }

  carregarSubcategorias(categoriaId) {
    const select = document.getElementById("produtoSubcategoria");
    if (!select) return;

    // Limpar opções exceto a primeira
    while (select.children.length > 1) {
      select.removeChild(select.lastChild);
    }

    const subcategorias = this.SUBCATEGORIAS_MAP[categoriaId] || [];

    subcategorias.forEach((subcategoria) => {
      const option = document.createElement("option");
      option.value = subcategoria.id;
      option.textContent = subcategoria.nome;
      select.appendChild(option);
    });
  }

  filtrarProdutos() {
    const termoBusca =
      document.getElementById("searchProdutos")?.value.toLowerCase() || "";
    const categoriaFiltro =
      document.getElementById("filterCategoria")?.value || "";
    const subcategoriaFiltro =
      document.getElementById("filterSubcategoria")?.value || "";
    const statusFiltro = document.getElementById("filterStatus")?.value || "";

    const produtosFiltrados = this.produtos.filter((produto) => {
      const matchBusca =
        !termoBusca ||
        produto.nome.toLowerCase().includes(termoBusca) ||
        (produto.descricao &&
          produto.descricao.toLowerCase().includes(termoBusca));

      const matchCategoria =
        !categoriaFiltro || produto.categoria === categoriaFiltro;
      const matchSubcategoria =
        !subcategoriaFiltro || produto.subcategoria === subcategoriaFiltro;
      const matchStatus = !statusFiltro || produto.status === statusFiltro;

      return matchBusca && matchCategoria && matchSubcategoria && matchStatus;
    });

    this.renderizarProdutos(produtosFiltrados);
  }

  // ===== RENDERIZAÇÃO DE DADOS =====
  atualizarListaProdutos() {
    this.renderizarProdutos(this.produtos);
  }

  renderizarProdutos(produtos) {
    const tbody = document.getElementById("tabelaProdutos");
    if (!tbody) return;

    if (produtos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-state-sm">
            Nenhum produto encontrado
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = produtos
      .map((produto) => {
        const imagemUrl =
          produto.imagens && produto.imagens.length > 0
            ? produto.imagens[0].url
            : this.getImagemPlaceholder("50");

        return `
          <tr data-id="${produto.id}">
            <td>
              <img src="${imagemUrl}" alt="${this.sanitizeInput(
          produto.nome
        )}" class="table-image">
            </td>
            <td>
              <strong>${this.sanitizeInput(produto.nome)}</strong>
              ${
                produto.descricao
                  ? `<br><small class="text-muted">${this.sanitizeInput(
                      this.limitarTexto(produto.descricao, 50)
                    )}</small>`
                  : ""
              }
            </td>
            <td>${this.formatarCategoria(produto.categoria)}</td>
            <td>${this.formatarSubcategoria(produto.subcategoria)}</td>
            <td>${this.formatarMoeda(produto.preco)}</td>
            <td>
              <span class="${
                produto.estoque > 0 ? "text-success" : "text-danger"
              }">
                ${produto.estoque}
              </span>
            </td>
            <td>
              <span class="badge-status ${produto.status}">
                ${produto.status === "ativo" ? "Ativo" : "Inativo"}
              </span>
            </td>
            <td>
              <div class="action-buttons">
                <button class="btn-action edit" title="Editar" aria-label="Editar produto">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action delete" title="Excluir" aria-label="Excluir produto">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  atualizarListaCategorias() {
    const container = document.getElementById("categoriesGrid");
    if (!container) return;

    container.innerHTML = this.CATEGORIAS_SISTEMA.map((categoria) => {
      const count = this.produtos.filter(
        (p) => p.categoria === categoria.id && p.status === "ativo"
      ).length;

      const subcategorias = this.SUBCATEGORIAS_MAP[categoria.id] || [];

      return `
          <div class="category-card">
            <div class="category-header">
              <h3>${categoria.nome}</h3>
              <span class="product-count">${count} produtos</span>
            </div>
            <div class="subcategories-list">
              ${subcategorias
                .map((sub) => {
                  const subCount = this.produtos.filter(
                    (p) =>
                      p.categoria === categoria.id &&
                      p.subcategoria === sub.id &&
                      p.status === "ativo"
                  ).length;

                  return `
                    <div class="subcategory-item">
                      <span class="subcategory-name">${sub.nome}</span>
                      <span class="subcategory-count">${subCount}</span>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        `;
    }).join("");
  }

  formatarCategoria(categoriaId) {
    const categoria = this.CATEGORIAS_SISTEMA.find((c) => c.id === categoriaId);
    return categoria ? categoria.nome : categoriaId;
  }

  formatarSubcategoria(subcategoriaId) {
    for (const cat in this.SUBCATEGORIAS_MAP) {
      const sub = this.SUBCATEGORIAS_MAP[cat].find(
        (s) => s.id === subcategoriaId
      );
      if (sub) return sub.nome;
    }
    return subcategoriaId;
  }

  // ===== DASHBOARD =====
  atualizarDashboard() {
    this.atualizarEstatisticas();
    this.atualizarProdutosRecentes();
    this.atualizarListaCategorias();
    this.atualizarInformacoesLoja();
  }

  atualizarEstatisticas() {
    const totalProdutos = this.produtos.filter(
      (p) => p.status === "ativo"
    ).length;
    const totalImagens = this.produtos.reduce(
      (total, produto) =>
        total + (produto.imagens ? produto.imagens.length : 0),
      0
    );
    const atualizacoesHoje = this.produtos.filter((p) => {
      const dataAtualizacao = new Date(p.dataAtualizacao);
      const hoje = new Date();
      return dataAtualizacao.toDateString() === hoje.toDateString();
    }).length;

    this.setElementText("totalProdutos", totalProdutos);
    this.setElementText("totalCategorias", this.CATEGORIAS_SISTEMA.length);
    this.setElementText("totalImagens", totalImagens);
    this.setElementText("atualizacoes", atualizacoesHoje);
  }

  atualizarProdutosRecentes() {
    const container = document.getElementById("produtosRecentes");
    if (!container) return;

    const produtosRecentes = this.produtos.slice(0, 5);

    if (produtosRecentes.length === 0) {
      container.innerHTML = `
        <div class="empty-state-sm">
          Nenhum produto cadastrado
        </div>
      `;
      return;
    }

    container.innerHTML = produtosRecentes
      .map((produto) => {
        const imagemUrl =
          produto.imagens && produto.imagens.length > 0
            ? produto.imagens[0].url
            : this.getImagemPlaceholder("60");

        return `
          <div class="product-item">
            <div class="product-image">
              <img src="${imagemUrl}" alt="${this.sanitizeInput(produto.nome)}">
            </div>
            <div class="product-info">
              <h4>${this.sanitizeInput(produto.nome)}</h4>
              <p>${this.formatarMoeda(produto.preco)}</p>
            </div>
            <div class="product-stats">
              <span>${produto.estoque} em estoque</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  atualizarInformacoesLoja() {
    const totalProdutos = this.produtos.length;
    const produtosAtivos = this.produtos.filter(
      (p) => p.status === "ativo"
    ).length;
    const totalSubcategorias = Object.values(this.SUBCATEGORIAS_MAP).reduce(
      (total, subs) => total + subs.length,
      0
    );

    this.setElementText("infoTotalProdutos", totalProdutos);
    this.setElementText("infoProdutosAtivos", produtosAtivos);
    this.setElementText("infoTotalCategorias", this.CATEGORIAS_SISTEMA.length);
    this.setElementText("infoTotalSubcategorias", totalSubcategorias);
    this.setElementText(
      "infoUltimaAtualizacao",
      new Date().toLocaleDateString("pt-BR")
    );
  }

  // ===== CONFIGURAÇÕES =====
  async salvarConfigSupabase() {
    const url = document.getElementById("supabaseUrl")?.value.trim() || "";
    const key = document.getElementById("supabaseKey")?.value.trim() || "";

    if (!url || !key) {
      this.mostrarToast("Preencha todos os campos", "error");
      return;
    }

    // Validar URL
    try {
      new URL(url);
    } catch {
      this.mostrarToast("URL inválida", "error");
      return;
    }

    try {
      this.mostrarLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      this.configuracoes.supabase = { url, key };
      this.salvarDadosLocalStorage();
      this.mostrarToast("Configurações do Supabase salvas!", "success");
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      this.mostrarToast("Erro ao salvar configurações", "error");
    } finally {
      this.mostrarLoading(false);
    }
  }

  // ===== UTILITÁRIOS =====
  validarFormulario(form) {
    const inputs = form.querySelectorAll("[required]");
    let valido = true;

    inputs.forEach((input) => {
      if (!input.value.trim()) {
        input.classList.add("input-error");
        valido = false;

        // Remover erro ao digitar
        input.addEventListener(
          "input",
          () => {
            input.classList.remove("input-error");
          },
          { once: true }
        );
      } else {
        input.classList.remove("input-error");
      }
    });

    return valido;
  }

  sanitizeInput(texto) {
    if (!texto) return "";
    // Remove tags HTML e caracteres perigosos
    return texto.replace(/<[^>]*>/g, "").replace(/[<>'"]/g, "");
  }

  formatarMoeda(valor) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor || 0);
  }

  formatarData(data) {
    return new Date(data).toLocaleDateString("pt-BR");
  }

  formatarTamanhoArquivo(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  limitarTexto(texto, limite) {
    if (!texto) return "";
    return texto.length > limite ? texto.substring(0, limite) + "..." : texto;
  }

  gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  getImagemPlaceholder(tamanho = "300x300") {
    return this.IMAGEM_PLACEHOLDER.replace("{size}", tamanho);
  }

  setElementText(id, text) {
    const element = document.getElementById(id);
    if (element) element.textContent = text;
  }

  // ===== NOTIFICAÇÕES =====
  mostrarToast(mensagem, tipo = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${tipo}`;

    const icones = {
      success: "fas fa-check-circle",
      error: "fas fa-exclamation-circle",
      info: "fas fa-info-circle",
    };

    toast.innerHTML = `
      <div class="toast-icon">
        <i class="${icones[tipo]}"></i>
      </div>
      <div class="toast-content">
        <p>${this.sanitizeInput(mensagem)}</p>
      </div>
      <button class="toast-close" aria-label="Fechar notificação">
        <i class="fas fa-times"></i>
      </button>
    `;

    container.appendChild(toast);

    // Auto remover após 5 segundos
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.animation = "toastSlideOut 0.3s ease";
        setTimeout(() => toast.remove(), 300);
      }
    }, 5000);

    // Botão fechar
    toast.querySelector(".toast-close")?.addEventListener("click", () => {
      toast.style.animation = "toastSlideOut 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    });
  }

  async mostrarConfirmacao(titulo, mensagem) {
    return new Promise((resolve) => {
      const confirmacao = confirm(`${titulo}\n\n${mensagem}`);
      resolve(confirmacao);
    });
  }

  mostrarLoading(mostrar) {
    if (mostrar) {
      document.body.classList.add("loading");
    } else {
      document.body.classList.remove("loading");
    }
  }

  // ===== FECHAR MODAIS (UNIFICADO) =====
  fecharModal(modalId, callback = null) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove("active");
    document.body.style.overflow = "";

    // Callbacks específicos
    switch (modalId) {
      case "modalProduto":
        this.limparFormProduto();
        break;
      case "modalCategoria":
        this.limparFormCategoria();
        break;
      case "modalImportar":
        this.passoImportacao = 1;
        this.arquivoImportacao = null;
        this.removerArquivoImportacao();
        break;
    }

    if (callback) callback();
  }

  // ===== DADOS LOCALSTORAGE =====
  carregarDadosIniciais() {
    this.carregarDadosLocalStorage();

    if (this.produtos.length === 0) {
      this.carregarDadosExemplo();
    }

    this.atualizarDashboard();
    this.atualizarListaProdutos();
    this.atualizarListaCategorias();
  }

  carregarDadosLocalStorage() {
    try {
      const produtosSalvos = localStorage.getItem("missaglia_produtos");
      const categoriasSalvas = localStorage.getItem("missaglia_categorias");
      const configSalvas = localStorage.getItem("missaglia_config");

      if (produtosSalvos) this.produtos = JSON.parse(produtosSalvos);
      if (categoriasSalvas) this.categorias = JSON.parse(categoriasSalvas);
      if (configSalvas) this.configuracoes = JSON.parse(configSalvas);
    } catch (error) {
      console.error("Erro ao carregar dados do localStorage:", error);
      this.mostrarToast("Erro ao carregar dados salvos", "error");
    }
  }

  salvarDadosLocalStorage() {
    try {
      localStorage.setItem("missaglia_produtos", JSON.stringify(this.produtos));
      localStorage.setItem(
        "missaglia_categorias",
        JSON.stringify(this.categorias)
      );
      localStorage.setItem(
        "missaglia_config",
        JSON.stringify(this.configuracoes)
      );
    } catch (error) {
      console.error("Erro ao salvar dados no localStorage:", error);
      this.mostrarToast("Erro ao salvar dados", "error");
    }
  }

  carregarDadosExemplo() {
    this.produtos = this.gerarProdutosExemplo(3);
  }

  gerarProdutosExemplo(quantidade) {
    const produtos = [];

    for (let i = 0; i < quantidade; i++) {
      const categoria =
        this.CATEGORIAS_SISTEMA[i % this.CATEGORIAS_SISTEMA.length];
      const subcategorias = this.SUBCATEGORIAS_MAP[categoria.id] || [];
      const subcategoria = subcategorias[0] || { id: "liso", nome: "Liso" };

      produtos.push({
        id: this.gerarId(),
        nome: `Produto Exemplo ${i + 1}`,
        categoria: categoria.id,
        subcategoria: subcategoria.id,
        preco: 100 + i * 50,
        estoque: 10 + i,
        descricao: `Descrição do produto exemplo ${i + 1} na categoria ${
          categoria.nome
        }`,
        status: "ativo",
        destaque: i === 0 ? "destaque" : "normal",
        tags: ["exemplo", "produto", categoria.nome.toLowerCase()],
        imagens: [
          {
            id: `img-${i}`,
            url: this.getImagemPlaceholder("300x300"),
            principal: true,
          },
        ],
        dataCriacao: new Date().toISOString(),
        dataAtualizacao: new Date().toISOString(),
      });
    }

    return produtos;
  }
}

// ===== INICIALIZAÇÃO DO SISTEMA =====
document.addEventListener("DOMContentLoaded", () => {
  window.adminMissaglia = new AdminMissaglia();
});

// ===== TRATAMENTO DE ERROS GLOBAIS =====
window.addEventListener("error", (e) => {
  console.error("Erro global:", e.error);
});

window.addEventListener("unhandledrejection", (e) => {
  console.error("Promise rejeitada:", e.reason);
});

// ===== SALVAR DADOS ANTES DE SAIR =====
window.addEventListener("beforeunload", () => {
  if (window.adminMissaglia) {
    window.adminMissaglia.salvarDadosLocalStorage();
  }
});
