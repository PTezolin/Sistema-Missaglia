// admin.js - Sistema de Gestão Missaglia (Interface Estática)
// Versão: 1.0.0 - Demonstração visual

class AdminMissaglia {
  constructor() {
    this.init();
  }

  init() {
    this.inicializarNavegacao();
    this.inicializarSidebar();
    this.inicializarModal();
    this.inicializarFormulario();
    this.inicializarFiltros();
    this.inicializarAcoes();
  }

  // ===== NAVEGAÇÃO ENTRE SEÇÕES =====
  inicializarNavegacao() {
    const navItems = document.querySelectorAll(".nav-item");
    const sections = document.querySelectorAll(".admin-section");

    navItems.forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const targetSection = item.dataset.section;

        // Remove active de todos
        navItems.forEach((nav) => nav.classList.remove("active"));
        sections.forEach((section) => section.classList.remove("active"));

        // Adiciona active ao clicado
        item.classList.add("active");
        document.getElementById(targetSection)?.classList.add("active");
      });
    });
  }

  // ===== SIDEBAR MOBILE =====
  inicializarSidebar() {
    const btnToggle = document.getElementById("btnToggleSidebar");
    const sidebar = document.getElementById("sidebar");

    btnToggle?.addEventListener("click", () => {
      sidebar.classList.toggle("active");
    });

    // Fechar sidebar ao clicar em um item no mobile
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach((item) => {
      item.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
          sidebar.classList.remove("active");
        }
      });
    });
  }

  // ===== MODAL =====
  inicializarModal() {
    const modal = document.getElementById("modalProduto");
    const btnNovo = document.getElementById("btnNovoProduto");
    const btnFechar = document.getElementById("btnFecharModal");
    const btnCancelar = document.getElementById("btnCancelar");
    const overlay = modal?.querySelector(".modal-overlay");

    const abrirModal = () => {
      modal.classList.add("active");
      document.body.style.overflow = "hidden";
    };

    const fecharModal = () => {
      modal.classList.remove("active");
      document.body.style.overflow = "";
      this.limparFormulario();
    };

    btnNovo?.addEventListener("click", abrirModal);
    btnFechar?.addEventListener("click", fecharModal);
    btnCancelar?.addEventListener("click", fecharModal);
    overlay?.addEventListener("click", fecharModal);

    // Fechar com ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("active")) {
        fecharModal();
      }
    });
  }

  // ===== FORMULÁRIO =====
  inicializarFormulario() {
    const form = document.getElementById("formProduto");
    const btnSalvar = document.getElementById("btnSalvarProduto");
    const inputImagem = document.getElementById("imagemProduto");
    const filePreview = document.getElementById("filePreview");

    // Upload de imagem com preview
    inputImagem?.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          filePreview.innerHTML = `
            <img src="${event.target.result}" alt="Preview" />
            <p>${file.name}</p>
          `;
          filePreview.classList.add("active");
        };
        reader.readAsDataURL(file);
      }
    });

    // Salvar produto (demonstração)
    btnSalvar?.addEventListener("click", (e) => {
      e.preventDefault();
      if (this.validarFormulario(form)) {
        this.salvarProduto();
      }
    });

    // Máscara de preço
    const inputPreco = document.getElementById("precoProduto");
    inputPreco?.addEventListener("input", (e) => {
      let valor = e.target.value.replace(/\D/g, "");
      valor = (valor / 100).toFixed(2);
      valor = valor.replace(".", ",");
      valor = valor.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
      e.target.value = "R$ " + valor;
    });
  }

  validarFormulario(form) {
    const inputs = form.querySelectorAll("[required]");
    let valido = true;

    inputs.forEach((input) => {
      if (!input.value.trim()) {
        input.style.borderColor = "var(--vermelho)";
        valido = false;
      } else {
        input.style.borderColor = "var(--cinza-medio)";
      }
    });

    if (!valido) {
      this.mostrarNotificacao("Preencha todos os campos obrigatórios", "erro");
    }

    return valido;
  }

  salvarProduto() {
    const nome = document.getElementById("nomeProduto").value;
    const categoria = document.getElementById("categoriaProduto").value;
    const preco = document.getElementById("precoProduto").value;
    const estoque = document.getElementById("estoqueProduto").value;
    const status = document.getElementById("statusProduto").value;
    const descricao = document.getElementById("descricaoProduto").value;

    // Simulação de salvamento
    console.log("Produto a ser salvo:", {
      nome,
      categoria,
      preco,
      estoque,
      status,
      descricao,
    });

    this.mostrarNotificacao("Produto salvo com sucesso!", "sucesso");
    this.limparFormulario();
    document.getElementById("modalProduto").classList.remove("active");
    document.body.style.overflow = "";

    // Adicionar à tabela (demonstração)
    this.adicionarProdutoTabela({
      nome,
      categoria,
      preco,
      estoque,
      status,
    });
  }

  adicionarProdutoTabela(produto) {
    const tbody = document.getElementById("produtosTableBody");
    const statusClass = produto.status === "ativo" ? "ativo" : "inativo";
    const statusText = produto.status === "ativo" ? "Ativo" : "Inativo";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <img src="https://via.placeholder.com/50" alt="Produto" class="table-image" />
      </td>
      <td>${produto.nome}</td>
      <td>${this.formatarCategoria(produto.categoria)}</td>
      <td>${produto.preco}</td>
      <td>${produto.estoque}</td>
      <td><span class="badge-status ${statusClass}">${statusText}</span></td>
      <td>
        <div class="action-buttons">
          <button class="btn-action edit" title="Editar">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-action delete" title="Excluir">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);

    // Adicionar eventos aos novos botões
    this.inicializarAcoesProduto(tr);
  }

  formatarCategoria(categoria) {
    const categorias = {
      aliancas: "Alianças",
      aneis: "Anéis",
      brincos: "Brincos",
      relogios: "Relógios",
    };
    return categorias[categoria] || categoria;
  }

  limparFormulario() {
    const form = document.getElementById("formProduto");
    form?.reset();
    const filePreview = document.getElementById("filePreview");
    filePreview.classList.remove("active");
    filePreview.innerHTML = "";
  }

  // ===== FILTROS =====
  inicializarFiltros() {
    const searchInput = document.getElementById("searchProdutos");
    const filterCategoria = document.getElementById("filterCategoria");
    const filterStatus = document.getElementById("filterStatus");

    searchInput?.addEventListener("input", (e) => {
      this.filtrarProdutos();
    });

    filterCategoria?.addEventListener("change", () => {
      this.filtrarProdutos();
    });

    filterStatus?.addEventListener("change", () => {
      this.filtrarProdutos();
    });
  }

  filtrarProdutos() {
    const searchTerm = document
      .getElementById("searchProdutos")
      .value.toLowerCase();
    const categoriaFiltro = document.getElementById("filterCategoria").value;
    const statusFiltro = document.getElementById("filterStatus").value;

    const tbody = document.getElementById("produtosTableBody");
    const rows = tbody.querySelectorAll("tr");

    rows.forEach((row) => {
      const nome = row.cells[1].textContent.toLowerCase();
      const categoria = row.cells[2].textContent;
      const status = row.querySelector(".badge-status").textContent;

      let mostrar = true;

      // Filtro de busca
      if (searchTerm && !nome.includes(searchTerm)) {
        mostrar = false;
      }

      // Filtro de categoria
      if (
        categoriaFiltro &&
        this.formatarCategoria(categoriaFiltro) !== categoria
      ) {
        mostrar = false;
      }

      // Filtro de status
      if (statusFiltro && status.toLowerCase() !== statusFiltro) {
        mostrar = false;
      }

      row.style.display = mostrar ? "" : "none";
    });
  }

  // ===== AÇÕES =====
  inicializarAcoes() {
    // Botões de editar
    document.querySelectorAll(".btn-action.edit").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const row = e.target.closest("tr");
        this.editarProduto(row);
      });
    });

    // Botões de deletar
    document.querySelectorAll(".btn-action.delete").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const row = e.target.closest("tr");
        this.deletarProduto(row);
      });
    });
  }

  inicializarAcoesProduto(row) {
    const btnEdit = row.querySelector(".btn-action.edit");
    const btnDelete = row.querySelector(".btn-action.delete");

    btnEdit?.addEventListener("click", () => {
      this.editarProduto(row);
    });

    btnDelete?.addEventListener("click", () => {
      this.deletarProduto(row);
    });
  }

  editarProduto(row) {
    const nome = row.cells[1].textContent;
    this.mostrarNotificacao(`Editando: ${nome}`, "info");
    // Aqui você implementaria a lógica de edição
    document.getElementById("modalProduto").classList.add("active");
    document.body.style.overflow = "hidden";
  }

  deletarProduto(row) {
    const nome = row.cells[1].textContent;
    if (confirm(`Deseja realmente excluir o produto "${nome}"?`)) {
      row.remove();
      this.mostrarNotificacao(`Produto "${nome}" excluído`, "sucesso");
    }
  }

  // ===== NOTIFICAÇÕES =====
  mostrarNotificacao(mensagem, tipo = "info") {
    // Criar elemento de notificação
    const notificacao = document.createElement("div");
    notificacao.className = `notificacao notificacao-${tipo}`;
    notificacao.textContent = mensagem;

    // Estilos inline (você pode mover para o CSS)
    notificacao.style.cssText = `
      position: fixed;
      top: 90px;
      right: 20px;
      background: var(--branco-primario);
      padding: 1rem 1.5rem;
      border-radius: 0.5rem;
      box-shadow: var(--sombra-hover);
      z-index: 3000;
      animation: slideIn 0.3s ease;
      border-left: 4px solid ${this.getCorTipo(tipo)};
    `;

    document.body.appendChild(notificacao);

    // Remover após 3 segundos
    setTimeout(() => {
      notificacao.style.animation = "slideOut 0.3s ease";
      setTimeout(() => {
        notificacao.remove();
      }, 300);
    }, 3000);
  }

  getCorTipo(tipo) {
    const cores = {
      sucesso: "#28a745",
      erro: "#dc3545",
      info: "#007bff",
      aviso: "#ffc107",
    };
    return cores[tipo] || cores.info;
  }
}

// Adicionar animações de notificação ao CSS inline
const style = document.createElement("style");
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Inicializar quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  new AdminMissaglia();
  console.log("✨ Painel Administrativo Missaglia carregado com sucesso!");
  console.log("📝 Esta é uma interface de demonstração estática");
});
