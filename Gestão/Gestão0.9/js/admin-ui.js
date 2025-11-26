// admin-ui.js - Interface e Interações do Usuário
// Versão: 4.2.0 - Sistema de Catálogo OTIMIZADO

class AdminUI {
  constructor(adminInstance) {
    this.admin = adminInstance;
    this.init();
  }

  init() {
    console.log("🎨 Inicializando Interface do Usuário...");
    this.inicializarEventListeners();
    this.configurarModaisUnificado();
    this.configurarFechamentoEscGlobal();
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
    console.log("🔧 Configurando botões de ação...");

    const btnNovoProduto = document.getElementById("btnNovoProduto");
    if (btnNovoProduto) {
      btnNovoProduto.addEventListener("click", () => {
        console.log("➕ Botão Novo Produto clicado");
        this.admin.abrirModalProduto();
      });
    }

    const btnSalvarProduto = document.getElementById("btnSalvarProduto");
    if (btnSalvarProduto) {
      console.log("✅ Botão Salvar Produto encontrado, configurando evento...");
      btnSalvarProduto.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log("💾 Botão Salvar Produto CLICADO!");
        this.admin.salvarProduto();
      });
    } else {
      console.error("❌ Botão Salvar Produto NÃO encontrado!");
    }

    document
      .getElementById("btnImportarProdutos")
      ?.addEventListener("click", () => {
        this.admin.abrirModalImportacao();
      });

    document
      .getElementById("btnNovaCategoria")
      ?.addEventListener("click", () => {
        this.admin.abrirModalCategoria();
      });

    document
      .getElementById("btnTestarConexao")
      ?.addEventListener("click", () => {
        this.admin.testarConexaoSupabase();
      });

    this.configurarBotoesTabela();
  }

  configurarBotoesTabela() {
    document.addEventListener("click", (e) => {
      const btnEdit = e.target.closest(".btn-action.edit");
      const btnDelete = e.target.closest(".btn-action.delete");

      if (btnEdit) {
        const linha = btnEdit.closest("tr");
        if (linha) this.admin.editarProduto(linha);
      }

      if (btnDelete) {
        const linha = btnDelete.closest("tr");
        if (linha) this.admin.deletarProduto(linha);
      }
    });
  }

  configurarFormularios() {
    const formProduto = document.getElementById("formProduto");
    if (formProduto) {
      formProduto.addEventListener("submit", (e) => {
        e.preventDefault();
        console.log("📝 Formulário submetido");
        this.admin.salvarProduto();
      });
    }

    document
      .getElementById("formCategoria")
      ?.addEventListener("submit", (e) => {
        e.preventDefault();
        this.admin.salvarCategoria();
      });

    document
      .getElementById("formConfigSupabase")
      ?.addEventListener("submit", (e) => {
        e.preventDefault();
        this.admin.salvarConfigSupabase();
      });
  }

  configurarFiltros() {
    document.getElementById("searchProdutos")?.addEventListener("input", () => {
      this.admin.filtrarProdutos();
    });

    ["filterCategoria", "filterSubcategoria", "filterStatus"].forEach((id) => {
      document.getElementById(id)?.addEventListener("change", () => {
        this.admin.filtrarProdutos();
      });
    });
  }

  configurarCategoriaChange() {
    document
      .getElementById("produtoCategoria")
      ?.addEventListener("change", (e) => {
        this.admin.carregarSubcategorias(e.target.value);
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
        this.admin.processarArquivoImportacao(e.target.files[0]);
      });
  }

  configurarModalImportacao() {
    document
      .getElementById("btnAvancarImportar")
      ?.addEventListener("click", () => {
        this.admin.avancarPassoImportacao();
      });

    document
      .getElementById("btnVoltarImportar")
      ?.addEventListener("click", () => {
        this.admin.voltarPassoImportacao();
      });

    document
      .getElementById("btnProcessarImportar")
      ?.addEventListener("click", () => {
        this.admin.processarImportacao();
      });

    document
      .getElementById("btnRemoverArquivo")
      ?.addEventListener("click", () => {
        this.admin.removerArquivoImportacao();
      });

    document
      .getElementById("btnBaixarModelo")
      ?.addEventListener("click", () => {
        this.admin.baixarModeloJSON();
      });
  }

  // ===== CONFIGURAÇÃO UNIFICADA DE MODAIS =====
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

  // ===== UPLOAD DE IMAGENS =====
  previewImagens(files) {
    const previewContainer = document.getElementById("imagesPreview");
    const filesArray = Array.from(files).slice(0, 5);

    previewContainer.innerHTML = "";

    filesArray.forEach((file, index) => {
      if (!file.type.startsWith("image/")) {
        this.admin.mostrarToast(
          "Apenas arquivos de imagem são permitidos",
          "error"
        );
        return;
      }

      if (file.size > this.admin.MAX_FILE_SIZE) {
        this.admin.mostrarToast(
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

  // ===== FECHAR MODAIS (UNIFICADO) =====
  fecharModal(modalId, callback = null) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove("active");
    document.body.style.overflow = "";

    switch (modalId) {
      case "modalProduto":
        this.admin.limparFormProduto();
        break;
      case "modalCategoria":
        this.admin.limparFormCategoria();
        break;
      case "modalImportar":
        this.admin.passoImportacao = 1;
        this.admin.arquivoImportacao = null;
        this.admin.dadosJSON = null;
        this.admin.removerArquivoImportacao();
        break;
    }

    if (callback) callback();
  }

  // ===== UTILITÁRIOS DE INTERFACE =====
  mostrarLoading(mostrar) {
    if (mostrar) {
      document.body.classList.add("loading");
    } else {
      document.body.classList.remove("loading");
    }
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
                <p>${this.admin.sanitizeInput(mensagem)}</p>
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

  // ===== RENDERIZAÇÃO DE DADOS =====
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
              this.admin.getImagemPlaceholder("50");
          } else if (
            Array.isArray(produto.imagens) &&
            produto.imagens.length > 0
          ) {
            imagemUrl = produto.imagens[0].url;
          } else {
            imagemUrl = this.admin.getImagemPlaceholder("50");
          }
        } else {
          imagemUrl = this.admin.getImagemPlaceholder("50");
        }

        return `
                <tr data-id="${produto.id}">
                    <td>
                        <img src="${imagemUrl}" alt="${this.admin.sanitizeInput(
          produto.nome
        )}" class="table-image">
                    </td>
                    <td>
                        <strong>${this.admin.sanitizeInput(
                          produto.nome
                        )}</strong>
                        ${
                          produto.descricao
                            ? `<br><small class="text-muted">${this.admin.sanitizeInput(
                                this.admin.limitarTexto(produto.descricao, 50)
                              )}</small>`
                            : ""
                        }
                    </td>
                    <td>${this.admin.formatarCategoria(produto.categoria)}</td>
                    <td>${this.admin.formatarSubcategoria(
                      produto.subcategoria
                    )}</td>
                    <td>${this.admin.formatarMoeda(produto.preco)}</td>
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

    container.innerHTML = this.admin.CATEGORIAS_SISTEMA.map((categoria) => {
      const count = this.admin.produtos.filter(
        (p) => p.categoria === categoria.id && p.status === "ativo"
      ).length;
      const subcategorias = this.admin.SUBCATEGORIAS_MAP[categoria.id] || [];

      return `
                <div class="category-card">
                    <div class="category-header">
                        <h3>${categoria.nome}</h3>
                        <span class="product-count">${count} produtos</span>
                    </div>
                    <div class="subcategories-list">
                        ${subcategorias
                          .map((sub) => {
                            const subCount = this.admin.produtos.filter(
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

  atualizarProdutosRecentes() {
    const container = document.getElementById("produtosRecentes");
    if (!container) return;

    const produtosRecentes = this.admin.produtos.slice(0, 5);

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
              this.admin.getImagemPlaceholder("60");
          } else if (
            Array.isArray(produto.imagens) &&
            produto.imagens.length > 0
          ) {
            imagemUrl = produto.imagens[0].url;
          } else {
            imagemUrl = this.admin.getImagemPlaceholder("60");
          }
        } else {
          imagemUrl = this.admin.getImagemPlaceholder("60");
        }

        return `
                <div class="product-item">
                    <div class="product-image">
                        <img src="${imagemUrl}" alt="${this.admin.sanitizeInput(
          produto.nome
        )}">
                    </div>
                    <div class="product-info">
                        <h4>${this.admin.sanitizeInput(produto.nome)}</h4>
                        <p>${this.admin.formatarMoeda(produto.preco)}</p>
                    </div>
                    <div class="product-stats">
                        <span>${produto.estoque} em estoque</span>
                    </div>
                </div>
            `;
      })
      .join("");
  }
}
