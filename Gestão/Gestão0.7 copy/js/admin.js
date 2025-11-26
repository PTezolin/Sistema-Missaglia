// admin.js - Sistema de Gestão Missaglia COM SUPABASE AUTOMÁTICO
// Versão: 4.3.0 (Refinado) - Importação JSON com Mapeamento Completo

class AdminMissaglia {
  constructor() {
    this.produtos = [];
    this.categorias = [];
    this.configuracoes = {};
    this.produtoEditando = null;
    this.categoriaEditando = null;
    this.passoImportacao = 1;
    this.arquivoImportacao = null;
    this.dadosJSON = null;

    // Supabase Client - CONFIGURAÇÃO AUTOMÁTICA
    this.supabase = null;
    this.supabaseConfig = {
      url: "https://ktwtqpbwxpfgmlmwvzap.supabase.co",
      key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt0d3RxcGJ3eHBmZ21sbXd2emFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1ODcxOTEsImV4cCI6MjA3NzE2MzE5MX0.mgUIyoU41uHQs3sRqvWItRS8Nwzjz2HrYxdWfbKjkqY",
    };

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
    this.MAX_FILE_SIZE = 5 * 1024 * 1024;
    this.MAX_IMPORT_SIZE = 10 * 1024 * 1024;

    this.init();
  }

  // ===== INICIALIZAÇÃO COM SUPABASE AUTOMÁTICO =====
  async init() {
    console.log("🚀 Inicializando Admin Missaglia...");

    this.preencherConfigSupabaseAuto();
    await this.inicializarSupabase();

    this.inicializarEventListeners();
    await this.carregarDadosIniciais();
    this.inicializarNavegacao();
    this.inicializarFiltros();
    this.configurarFechamentoEscGlobal();

    console.log("✨ Painel Administrativo Missaglia inicializado");
  }

  preencherConfigSupabaseAuto() {
    if (document.getElementById("supabaseUrl")) {
      document.getElementById("supabaseUrl").value = this.supabaseConfig.url;
      document.getElementById("supabaseKey").value = this.supabaseConfig.key;
    }

    localStorage.setItem(
      "missaglia_supabase_config",
      JSON.stringify(this.supabaseConfig)
    );
  }

  async inicializarSupabase() {
    console.log("🔄 Inicializando conexão com Supabase...");

    try {
      if (typeof supabase === "undefined") {
        await this.carregarSDKSupabase();
      }

      this.supabase = supabase.createClient(
        this.supabaseConfig.url,
        this.supabaseConfig.key
      );

      const { data, error } = await this.supabase
        .from("produtos")
        .select("count")
        .limit(1);

      if (error) throw error;

      console.log("✅ Conexão com Supabase estabelecida!");
      this.mostrarToast("Conectado automaticamente ao Supabase!", "success");
    } catch (error) {
      console.error("❌ Erro na conexão com Supabase:", error);
      this.mostrarToast("Modo offline ativado (Sem Supabase)", "info");
    }
  }

  carregarSDKSupabase() {
    return new Promise((resolve, reject) => {
      if (document.getElementById("supabase-script")) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.id = "supabase-script";
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // ===== OPERAÇÕES SUPABASE - PRODUTOS =====
  async carregarProdutos() {
    if (!this.supabase) {
      await this.carregarDadosLocalStorage();
      return;
    }

    try {
      const { data, error } = await this.supabase
        .from("produtos")
        .select("*")
        .order("data_criacao", { ascending: false });

      if (error) throw error;

      this.produtos = data || [];
      this.atualizarListaProdutos();
      this.atualizarDashboard();
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      await this.carregarDadosLocalStorage();
    }
  }

  async salvarProdutoSupabase(dadosProduto) {
    if (!this.supabase) {
      throw new Error("Supabase não inicializado");
    }

    const dadosFormatados = {
      ...dadosProduto,
      tags: dadosProduto.tags || [],
      imagens: dadosProduto.imagens || [],
      data_atualizacao: new Date().toISOString(),
    };

    if (this.produtoEditando) {
      const { data, error } = await this.supabase
        .from("produtos")
        .update(dadosFormatados)
        .eq("id", this.produtoEditando.id)
        .select();

      if (error) throw error;
      return data[0];
    } else {
      const { data, error } = await this.supabase
        .from("produtos")
        .insert([
          {
            ...dadosFormatados,
            data_criacao: new Date().toISOString(),
          },
        ])
        .select();

      if (error) throw error;
      return data[0];
    }
  }

  async deletarProdutoSupabase(produtoId) {
    if (!this.supabase) {
      throw new Error("Supabase não inicializado");
    }

    const { error } = await this.supabase
      .from("produtos")
      .delete()
      .eq("id", produtoId);

    if (error) throw error;
  }

  // ===== OPERAÇÕES SUPABASE - CATEGORIAS =====
  async carregarCategorias() {
    if (!this.supabase) return;

    try {
      const { data, error } = await this.supabase
        .from("categorias")
        .select("*")
        .order("data_criacao", { ascending: false });

      if (error) throw error;
      this.categorias = data || [];
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
    }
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
    const btnNovoProduto = document.getElementById("btnNovoProduto");
    if (btnNovoProduto) {
      btnNovoProduto.addEventListener("click", () => {
        this.abrirModalProduto();
      });
    }

    const btnSalvarProduto = document.getElementById("btnSalvarProduto");
    if (btnSalvarProduto) {
      btnSalvarProduto.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.salvarProduto();
      });
    }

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

    document
      .getElementById("btnTestarConexao")
      ?.addEventListener("click", () => {
        this.testarConexaoSupabase();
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
    const formProduto = document.getElementById("formProduto");
    if (formProduto) {
      formProduto.addEventListener("submit", (e) => {
        e.preventDefault();
        this.salvarProduto();
      });
    }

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
  }

  configurarModaisUnificado() {
    document.querySelectorAll("[data-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modalId = btn.dataset.modal;
        this.fecharModal(modalId);
      });
    });

    document.querySelectorAll("[data-modal-cancel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modalId = btn.dataset.modalCancel;
        this.fecharModal(modalId);
      });
    });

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

    this.carregarSubcategorias(produto.categoria);

    setTimeout(() => {
      document.getElementById("produtoSubcategoria").value =
        produto.subcategoria || "";
    }, 50);

    document.getElementById("produtoPreco").value =
      produto.preco !== null && produto.preco !== undefined
        ? produto.preco
        : "";
    document.getElementById("produtoEstoque").value = produto.estoque || "";
    document.getElementById("produtoDescricao").value =
      this.sanitizeInput(produto.descricao) || "";
    document.getElementById("produtoStatus").value = produto.status || "ativo";
    document.getElementById("produtoDestaque").value =
      produto.destaque || "normal";
    document.getElementById("produtoTags").value = produto.tags
      ? Array.isArray(produto.tags)
        ? produto.tags.join(", ")
        : produto.tags
      : "";

    if (produto.imagens) {
      if (typeof produto.imagens === "object" && produto.imagens.principal) {
        this.carregarPreviewImagensOtimizada(produto.imagens);
      } else if (Array.isArray(produto.imagens) && produto.imagens.length > 0) {
        this.carregarPreviewImagens(produto.imagens);
      }
    }
  }

  limparFormProduto() {
    document.getElementById("formProduto").reset();
    document.getElementById("imagesPreview").innerHTML = "";
    this.produtoEditando = null;
  }

  async salvarProduto() {
    const form = document.getElementById("formProduto");
    if (!form) {
      this.mostrarToast("Erro: formulário não encontrado", "error");
      return;
    }

    if (!this.validarFormulario(form)) {
      this.mostrarToast("Preencha todos os campos obrigatórios", "error");
      return;
    }

    const dadosProduto = this.coletarDadosFormProduto();

    if (dadosProduto.preco !== null && dadosProduto.preco < 0) {
      this.mostrarToast("Preço não pode ser negativo", "error");
      return;
    }

    if (dadosProduto.estoque < 0) {
      this.mostrarToast("Estoque não pode ser negativo", "error");
      return;
    }

    try {
      this.mostrarLoading(true);

      let produtoSalvo;

      if (this.supabase) {
        produtoSalvo = await this.salvarProdutoSupabase(dadosProduto);

        if (this.produtoEditando) {
          const index = this.produtos.findIndex(
            (p) => p.id === this.produtoEditando.id
          );
          if (index !== -1) {
            this.produtos[index] = produtoSalvo;
          }
          this.mostrarToast("Produto atualizado com sucesso!", "success");
        } else {
          this.produtos.unshift(produtoSalvo);
          this.mostrarToast("Produto criado com sucesso!", "success");
        }
      } else {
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

        this.salvarDadosLocalStorage();
      }

      this.atualizarListaProdutos();
      this.atualizarDashboard();
      this.fecharModal("modalProduto");
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      this.mostrarToast("Erro ao salvar produto: " + error.message, "error");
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

    const precoInput = document.getElementById("produtoPreco").value.trim();
    const preco = precoInput === "" ? null : parseFloat(precoInput);

    return {
      nome: this.sanitizeInput(
        document.getElementById("produtoNome").value.trim()
      ),
      categoria: document.getElementById("produtoCategoria").value,
      subcategoria: document.getElementById("produtoSubcategoria").value,
      preco: preco,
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

        if (this.supabase) {
          await this.deletarProdutoSupabase(produtoId);
        } else {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }

        this.produtos = this.produtos.filter((p) => p.id !== produtoId);
        this.atualizarListaProdutos();
        this.atualizarDashboard();

        if (!this.supabase) {
          this.salvarDadosLocalStorage();
        }

        this.mostrarToast("Produto excluído com sucesso!", "success");
      } catch (error) {
        console.error("Erro ao excluir produto:", error);
        this.mostrarToast("Erro ao excluir produto: " + error.message, "error");
      } finally {
        this.mostrarLoading(false);
      }
    }
  }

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

  abrirModalImportacao() {
    const modal = document.getElementById("modalImportar");
    this.passoImportacao = 1;
    this.arquivoImportacao = null;
    this.dadosJSON = null;

    this.atualizarPassoImportacao();
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  processarArquivoImportacao(arquivo) {
    if (!arquivo) return;

    const extensao = arquivo.name
      .toLowerCase()
      .substring(arquivo.name.lastIndexOf("."));

    if (extensao !== ".json") {
      this.mostrarToast(
        "Tipo de arquivo não suportado. Use apenas JSON.",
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
    this.carregarJSONParaMapeamento(arquivo);
  }

  async carregarJSONParaMapeamento(arquivo) {
    try {
      const dados = await this.processarArquivoJSONParaMapeamento(arquivo);
      this.dadosJSON = dados;
      this.mostrarToast("Arquivo JSON carregado com sucesso!", "success");
    } catch (error) {
      console.error("Erro ao carregar JSON:", error);
      this.mostrarToast(`Erro ao carregar JSON: ${error.message}`, "error");
    }
  }

  async processarArquivoJSONParaMapeamento(arquivo) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const dados = JSON.parse(e.target.result);

          if (!Array.isArray(dados)) {
            throw new Error("O arquivo JSON deve conter um array de produtos");
          }

          resolve(dados);
        } catch (error) {
          reject(new Error(`Erro ao processar JSON: ${error.message}`));
        }
      };

      reader.onerror = () => reject(new Error("Erro ao ler arquivo"));
      reader.readAsText(arquivo);
    });
  }

  gerarInterfaceMapeamento() {
    const container = document.getElementById("mapeamentoColunas");
    if (!container || !this.dadosJSON || this.dadosJSON.length === 0) {
      container.innerHTML =
        '<div class="empty-state-sm">Nenhum dado disponível para mapeamento</div>';
      return;
    }

    const primeiroProduto = this.dadosJSON[0];
    const chavesDisponiveis = Object.keys(primeiroProduto);

    const camposSistema = [
      { id: "id", nome: "ID do Produto", obrigatorio: true },
      { id: "nome", nome: "Nome do Produto", obrigatorio: true },
      { id: "categoria", nome: "Categoria", obrigatorio: true },
      { id: "subcategoria", nome: "Subcategoria", obrigatorio: false },
      { id: "descricao", nome: "Descrição", obrigatorio: false },
      { id: "preco", nome: "Preço", obrigatorio: false },
      { id: "estoque", nome: "Estoque", obrigatorio: true },
      { id: "tags", nome: "Tags", obrigatorio: false },
      { id: "status", nome: "Status", obrigatorio: false },
      { id: "destaque", nome: "Destaque", obrigatorio: false },
    ];

    let html = `
      <div class="mapeamento-header">
        <h4>Mapeamento de Campos</h4>
        <p>Relacione as colunas do seu arquivo JSON com os campos do sistema</p>
      </div>
      <div class="mapeamento-grid">
        <div class="mapeamento-linha mapeamento-cabecalho">
          <div class="campo-sistema">Campo do Sistema</div>
          <div class="campo-arquivo">Campo no Arquivo JSON</div>
          <div class="campo-status">Status</div>
        </div>
    `;

    camposSistema.forEach((campo) => {
      const valorAtual = this.obterMapeamentoAtual(campo.id, primeiroProduto);
      const obrigatorio = campo.obrigatorio
        ? '<span class="obrigatorio">*</span>'
        : "";

      html += `
        <div class="mapeamento-linha" data-campo="${campo.id}">
          <div class="campo-sistema">
            <label>${campo.nome} ${obrigatorio}</label>
            ${
              campo.obrigatorio
                ? '<small class="text-muted">Obrigatório</small>'
                : ""
            }
          </div>
          <div class="campo-arquivo">
            <select class="form-select campo-mapeamento" data-campo="${
              campo.id
            }">
              <option value="">-- Selecionar campo --</option>
              ${chavesDisponiveis
                .map(
                  (chave) => `
                <option value="${chave}" ${
                    valorAtual === chave ? "selected" : ""
                  }>
                  ${chave} ${this.obterExemploValor(primeiroProduto[chave])}
                </option>
              `
                )
                .join("")}
            </select>
          </div>
          <div class="campo-status">
            ${this.obterStatusMapeamento(
              campo.id,
              valorAtual,
              campo.obrigatorio
            )}
          </div>
        </div>
      `;
    });

    html += `
      </div>
      <div class="mapeamento-preview">
        <h5>Prévia do Primeiro Produto:</h5>
        <div class="preview-content">
          <pre>${JSON.stringify(primeiroProduto, null, 2)}</pre>
        </div>
      </div>
    `;

    container.innerHTML = html;

    container.querySelectorAll(".campo-mapeamento").forEach((select) => {
      select.addEventListener("change", (e) => {
        this.atualizarStatusMapeamento(e.target.dataset.campo, e.target.value);
      });
    });
  }

  obterMapeamentoAtual(campoSistema, produtoExemplo) {
    const mapeamentoAuto = {
      id: ["id", "codigo", "sku", "product_id"],
      nome: ["nome", "name", "product", "titulo", "title"],
      categoria: ["categoria", "category", "categ", "cat"],
      subcategoria: ["subcategoria", "subcategory", "subcateg", "subcat"],
      descricao: ["descricao", "description", "desc", "details"],
      preco: ["preco", "price", "valor", "value", "cost"],
      estoque: ["estoque", "stock", "quantity", "qtd"],
      tags: ["tags", "tag", "keywords", "palavras_chave"],
      status: ["status", "state", "ativo", "active"],
      destaque: ["destaque", "featured", "highlight", "destaque"],
    };

    const chavesPossiveis = mapeamentoAuto[campoSistema] || [campoSistema];
    const chavesProduto = Object.keys(produtoExemplo);

    for (const chavePossivel of chavesPossiveis) {
      if (chavesProduto.includes(chavePossivel)) {
        return chavePossivel;
      }
    }

    return "";
  }

  obterExemploValor(valor) {
    if (valor === null || valor === undefined) return "";

    let texto = "";
    if (Array.isArray(valor)) {
      texto = ` [${valor.slice(0, 2).join(", ")}${
        valor.length > 2 ? "..." : ""
      }]`;
    } else if (typeof valor === "object") {
      texto = " [objeto]";
    } else {
      const strValor = String(valor);
      texto = ` (${
        strValor.length > 20 ? strValor.substring(0, 20) + "..." : strValor
      })`;
    }

    return texto;
  }

  obterStatusMapeamento(campoId, valorAtual, obrigatorio) {
    if (!valorAtual) {
      if (obrigatorio) {
        return '<span class="status-erro"><i class="fas fa-times-circle"></i> Obrigatório</span>';
      } else {
        return '<span class="status-info"><i class="fas fa-info-circle"></i> Opcional</span>';
      }
    } else {
      return '<span class="status-sucesso"><i class="fas fa-check-circle"></i> Mapeado</span>';
    }
  }

  atualizarStatusMapeamento(campoId, valorSelecionado) {
    const linha = document.querySelector(`[data-campo="${campoId}"]`);
    if (!linha) return;

    const statusElement = linha.querySelector(".campo-status");
    const campoObrigatorio = linha.querySelector(".obrigatorio") !== null;

    statusElement.innerHTML = this.obterStatusMapeamento(
      campoId,
      valorSelecionado,
      campoObrigatorio
    );
  }

  validarMapeamentoCompleto() {
    const camposObrigatorios = ["id", "nome", "categoria", "estoque"];
    let valido = true;
    const erros = [];

    camposObrigatorios.forEach((campo) => {
      const select = document.querySelector(`[data-campo="${campo}"]`);
      if (select && !select.value) {
        valido = false;
        erros.push(`Campo "${campo}" é obrigatório`);
      }
    });

    return { valido, erros };
  }

  avancarPassoImportacao() {
    if (this.passoImportacao === 1 && !this.arquivoImportacao) {
      this.mostrarToast("Selecione um arquivo para continuar", "error");
      return;
    }

    if (this.passoImportacao === 1) {
      this.passoImportacao++;
      this.atualizarPassoImportacao();
      this.gerarInterfaceMapeamento();
    } else if (this.passoImportacao === 2) {
      const validacao = this.validarMapeamentoCompleto();
      if (!validacao.valido) {
        this.mostrarToast(
          `Erros no mapeamento: ${validacao.erros.join(", ")}`,
          "error"
        );
        return;
      }

      this.passoImportacao++;
      this.atualizarPassoImportacao();
      this.gerarPreviewImportacao();
    }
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

  gerarPreviewImportacao() {
    const container = document.getElementById("previewImportacao");
    if (!container || !this.dadosJSON) {
      container.innerHTML =
        '<div class="empty-state-sm">Nenhum dado disponível para preview</div>';
      return;
    }

    const mapeamentos = this.obterMapeamentosAtuais();
    const dadosMapeados = this.dadosJSON.map((produto) =>
      this.aplicarMapeamento(produto, mapeamentos)
    );

    let html = `
      <div class="preview-header">
        <h4>Prévia da Importação</h4>
        <p>Revise os dados antes de importar (mostrando ${Math.min(
          dadosMapeados.length,
          5
        )} de ${dadosMapeados.length} produtos)</p>
      </div>
      <div class="preview-stats">
        <div class="stat-item">
          <strong>Total de Produtos:</strong> ${dadosMapeados.length}
        </div>
        <div class="stat-item">
          <strong>Próxima Ação:</strong> ${
            this.supabase ? "Salvar no Supabase" : "Salvar no LocalStorage"
          }
        </div>
      </div>
      <div class="preview-table">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Preço</th>
              <th>Estoque</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
    `;

    dadosMapeados.slice(0, 5).forEach((produto) => {
      html += `
        <tr>
          <td>${produto.id || "-"}</td>
          <td>${produto.nome || "-"}</td>
          <td>${produto.categoria || "-"}</td>
          <td>${this.formatarMoeda(produto.preco)}</td>
          <td>${produto.estoque || 0}</td>
          <td><span class="badge-status ${produto.status || "ativo"}">${
        produto.status || "Ativo"
      }</span></td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
      <div class="preview-actions">
        <button type="button" class="btn-secondary" onclick="adminMissaglia.voltarPassoImportacao()">
          <i class="fas fa-arrow-left"></i> Voltar para Mapeamento
        </button>
      </div>
    `;

    container.innerHTML = html;
  }

  obterMapeamentosAtuais() {
    const mapeamentos = {};
    const selects = document.querySelectorAll(".campo-mapeamento");

    selects.forEach((select) => {
      if (select.value) {
        mapeamentos[select.dataset.campo] = select.value;
      }
    });

    return mapeamentos;
  }

  aplicarMapeamento(produto, mapeamentos) {
    const produtoMapeado = {};

    Object.keys(mapeamentos).forEach((campoSistema) => {
      const campoArquivo = mapeamentos[campoSistema];
      produtoMapeado[campoSistema] = produto[campoArquivo];
    });

    produtoMapeado.status = produtoMapeado.status || "ativo";
    produtoMapeado.destaque = produtoMapeado.destaque || "normal";
    produtoMapeado.estoque = parseInt(produtoMapeado.estoque) || 0;

    if (typeof produtoMapeado.tags === "string") {
      produtoMapeado.tags = produtoMapeado.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag);
    }

    return produtoMapeado;
  }

  async processarImportacao() {
    if (!this.arquivoImportacao || !this.dadosJSON) {
      this.mostrarToast("Nenhum arquivo selecionado", "error");
      return;
    }

    try {
      this.mostrarLoading(true);

      const mapeamentos = this.obterMapeamentosAtuais();
      const produtosImportados = this.dadosJSON
        .map((produto) => this.aplicarMapeamento(produto, mapeamentos))
        .filter((produto) => produto.id && produto.nome && produto.categoria);

      if (produtosImportados.length === 0) {
        this.mostrarToast(
          "Nenhum produto válido encontrado após o mapeamento",
          "warning"
        );
        return;
      }

      const produtosComImagens = produtosImportados.map((produto) => ({
        ...produto,
        imagens: this.validarEstruturaImagens(produto.imagens),
        data_criacao: produto.data_criacao || new Date().toISOString(),
        data_atualizacao: produto.data_atualizacao || new Date().toISOString(),
      }));

      if (this.supabase) {
        let sucessos = 0;
        let erros = 0;

        for (const produto of produtosComImagens) {
          try {
            await this.salvarProdutoSupabase(produto);
            sucessos++;
          } catch (error) {
            console.error(`Erro ao salvar produto ${produto.id}:`, error);
            erros++;
          }
        }

        await this.carregarProdutos();

        this.mostrarToast(
          `Importação concluída: ${sucessos} sucessos, ${erros} erros`,
          erros > 0 ? "warning" : "success"
        );
      } else {
        this.produtos = [...produtosComImagens, ...this.produtos];
        this.salvarDadosLocalStorage();

        this.mostrarToast(
          `${produtosComImagens.length} produtos importados com sucesso!`,
          "success"
        );
      }

      this.atualizarListaProdutos();
      this.atualizarDashboard();
      this.fecharModal("modalImportar");
    } catch (error) {
      console.error("Erro na importação:", error);
      this.mostrarToast(
        `Erro ao processar importação: ${error.message}`,
        "error"
      );
    } finally {
      this.mostrarLoading(false);
    }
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

  validarEstruturaImagens(imagens) {
    if (!imagens) {
      return {
        principal: this.getImagemPlaceholder("600x600"),
        fallback: this.getImagemPlaceholder("600x600"),
        adicionais: [],
      };
    }

    if (typeof imagens === "object" && imagens.principal) {
      return {
        principal: imagens.principal || this.getImagemPlaceholder("600x600"),
        fallback: imagens.fallback || this.getImagemPlaceholder("600x600"),
        adicionais: Array.isArray(imagens.adicionais) ? imagens.adicionais : [],
      };
    }

    if (Array.isArray(imagens)) {
      return {
        principal: imagens[0]?.url || this.getImagemPlaceholder("600x600"),
        fallback: this.getImagemPlaceholder("600x600"),
        adicionais: imagens
          .slice(1)
          .map((img) => img.url)
          .filter((url) => url),
      };
    }

    return {
      principal: this.getImagemPlaceholder("600x600"),
      fallback: this.getImagemPlaceholder("600x600"),
      adicionais: [],
    };
  }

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

  carregarPreviewImagensOtimizada(imagensObj) {
    const previewContainer = document.getElementById("imagesPreview");
    previewContainer.innerHTML = "";

    const todasImagens = [];

    if (imagensObj.principal) {
      todasImagens.push(imagensObj.principal);
    }

    if (imagensObj.adicionais && Array.isArray(imagensObj.adicionais)) {
      todasImagens.push(...imagensObj.adicionais);
    }

    todasImagens.forEach((url, index) => {
      const imageItem = this.criarItemPreviewImagem(
        url,
        `Imagem ${index + 1}`,
        index
      );
      previewContainer.appendChild(imageItem);
    });
  }

  inicializarFiltros() {
    this.atualizarFiltroCategorias();
  }

  atualizarFiltroCategorias() {
    const select = document.getElementById("filterCategoria");
    const selectProduto = document.getElementById("produtoCategoria");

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
        let imagemUrl;
        if (produto.imagens) {
          if (
            typeof produto.imagens === "object" &&
            produto.imagens.principal
          ) {
            imagemUrl =
              produto.imagens.principal ||
              produto.imagens.fallback ||
              this.getImagemPlaceholder("50");
          } else if (
            Array.isArray(produto.imagens) &&
            produto.imagens.length > 0
          ) {
            imagemUrl = produto.imagens[0].url;
          } else {
            imagemUrl = this.getImagemPlaceholder("50");
          }
        } else {
          imagemUrl = this.getImagemPlaceholder("50");
        }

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
      const dataAtualizacao = new Date(p.data_atualizacao || p.dataAtualizacao);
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
        let imagemUrl;
        if (produto.imagens) {
          if (
            typeof produto.imagens === "object" &&
            produto.imagens.principal
          ) {
            imagemUrl =
              produto.imagens.principal ||
              produto.imagens.fallback ||
              this.getImagemPlaceholder("60");
          } else if (
            Array.isArray(produto.imagens) &&
            produto.imagens.length > 0
          ) {
            imagemUrl = produto.imagens[0].url;
          } else {
            imagemUrl = this.getImagemPlaceholder("60");
          }
        } else {
          imagemUrl = this.getImagemPlaceholder("60");
        }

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

  async salvarConfigSupabase() {
    const url = document.getElementById("supabaseUrl")?.value.trim() || "";
    const key = document.getElementById("supabaseKey")?.value.trim() || "";

    if (!url || !key) {
      this.mostrarToast("Preencha todos os campos", "error");
      return;
    }

    try {
      new URL(url);
    } catch {
      this.mostrarToast("URL inválida", "error");
      return;
    }

    try {
      this.mostrarLoading(true);

      this.supabaseConfig = { url, key };
      localStorage.setItem(
        "missaglia_supabase_config",
        JSON.stringify(this.supabaseConfig)
      );

      await this.inicializarSupabase();

      if (this.supabase) {
        await this.carregarProdutos();
        await this.carregarCategorias();
      }

      this.mostrarToast("Configurações do Supabase salvas!", "success");
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      this.mostrarToast(
        "Erro ao salvar configurações: " + error.message,
        "error"
      );
    } finally {
      this.mostrarLoading(false);
    }
  }

  async testarConexaoSupabase() {
    const url = document.getElementById("supabaseUrl")?.value.trim() || "";
    const key = document.getElementById("supabaseKey")?.value.trim() || "";

    if (!url || !key) {
      this.mostrarToast("Preencha URL e Chave da API", "error");
      return;
    }

    try {
      this.mostrarLoading(true);

      const supabaseTest = supabase.createClient(url, key);
      const { data, error } = await supabaseTest
        .from("produtos")
        .select("count")
        .limit(1);

      if (error) throw error;

      this.mostrarToast(
        "✅ Conexão com Supabase estabelecida com sucesso!",
        "success"
      );
    } catch (error) {
      console.error("Erro ao testar conexão:", error);
      this.mostrarToast("❌ Falha na conexão: " + error.message, "error");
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
    return texto.replace(/<[^>]*>/g, "").replace(/[<>'"]/g, "");
  }

  formatarMoeda(valor) {
    if (valor === null || valor === undefined) {
      return "Sob Consulta";
    }
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);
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

    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.animation = "toastSlideOut 0.3s ease";
        setTimeout(() => toast.remove(), 300);
      }
    }, 5000);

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

  fecharModal(modalId, callback = null) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove("active");
    document.body.style.overflow = "";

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
        this.dadosJSON = null;
        this.removerArquivoImportacao();
        break;
    }

    if (callback) callback();
  }

  async carregarDadosIniciais() {
    if (this.supabase) {
      await this.carregarProdutos();
      await this.carregarCategorias();
    } else {
      this.carregarDadosLocalStorage();
    }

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
        data_criacao: new Date().toISOString(),
        data_atualizacao: new Date().toISOString(),
      });
    }

    return produtos;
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
}

// ===== INICIALIZAÇÃO DO SISTEMA =====
document.addEventListener("DOMContentLoaded", function () {
  console.log("🚀 DOM Carregado - Inicializando AdminMissaglia...");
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
