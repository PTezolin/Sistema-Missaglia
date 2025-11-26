class TabelaMinimalista {
  constructor() {
    this.container = document.querySelector(".moldura-tabela");
    this.dadosOriginais = [];
    this.dadosFiltrados = [];
    this.supabase = window.supabaseClient;
    this.TABLE_NAME = "consertos";
  }

  async inicializar() {
    if (!this.container) {
      console.error("Container da tabela não encontrado");
      return;
    }

    await this.carregarDados();
    this.criarEstruturaHTML();
    this.configurarPesquisa();
    this.renderizarTabela();
    this.aplicarEstilosScroll();
  }

  criarEstruturaHTML() {
    this.container.innerHTML = `
        <div class="tabela-minimalista-container">
          <div class="tabela-minimalista-header">
            <div class="tabela-minimalista-titulo-container">
              <h3 class="tabela-minimalista-titulo">Consertos Pendentes</h3>
              <a href="servicos.html" class="tabela-minimalista-botao-ver-todos" title="Ver tabela completa">
                <i class='bx bx-table'></i>
              </a>
            </div>
          </div>
          
          <div class="tabela-minimalista-wrapper">
            <table class="tabela-minimalista-consertos">
              <thead>
                <tr>
                  <th style="width: 18%">Nº</th>
                  <th style="width: 30%">Cliente</th>
                  <th style="width: 22%">Data</th>
                  <th style="width: 30%">Tipo</th>
                </tr>
              </thead>
              <tbody id="corpo-tabela-minimalista">
                <!-- Dados serão injetados aqui -->
              </tbody>
            </table>
          </div>
        </div>
      `;
  }

  async carregarDados() {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .order("created_at", { ascending: true }); // Alterado para true (mais antigo primeiro)

      if (error) throw error;

      this.dadosOriginais = data || [];
      this.dadosFiltrados = this.filtrarConsertosAtivos([
        ...this.dadosOriginais,
      ]);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      this.dadosOriginais = [];
      this.dadosFiltrados = [];
    }
  }

  filtrarConsertosAtivos(dados) {
    return dados.filter((item) => {
      const status = item.status ? item.status.toLowerCase() : "";
      return !status.includes("retirado");
    });
  }

  configurarPesquisa() {
    const campoPesquisa = document.querySelector(".entrada-pesquisa");
    const botaoPesquisa = document.querySelector(".botao-pesquisar");

    if (!campoPesquisa || !botaoPesquisa) {
      console.warn("Elementos de pesquisa não encontrados");
      return;
    }

    const executarPesquisa = () => {
      const termo = campoPesquisa.value.toLowerCase().trim();
      this.dadosFiltrados = termo
        ? this.filtrarDados(termo)
        : this.filtrarConsertosAtivos([...this.dadosOriginais]);
      this.renderizarTabela();
    };

    campoPesquisa.addEventListener(
      "input",
      this.debounce(executarPesquisa, 300)
    );
    botaoPesquisa.addEventListener("click", executarPesquisa);
  }

  filtrarDados(termo) {
    return this.filtrarConsertosAtivos(this.dadosOriginais).filter((item) => {
      return (
        (item.ordem && item.ordem.toString().includes(termo)) ||
        (item.nome && item.nome.toLowerCase().includes(termo)) ||
        (item.telefone && item.telefone.includes(termo)) ||
        (item.tipo && item.tipo.toLowerCase().includes(termo)) ||
        (item.data && this.formatarData(item.data).includes(termo))
      );
    });
  }

  renderizarTabela() {
    const tbody = document.getElementById("corpo-tabela-minimalista");
    if (!tbody) return;

    const dados =
      this.dadosFiltrados.length > 0
        ? this.dadosFiltrados
        : this.filtrarConsertosAtivos(this.dadosOriginais);
    const itensOrdenados = this.ordenarConsertosAntigosPrimeiro(dados);

    if (itensOrdenados.length === 0) {
      tbody.innerHTML = `
          <tr>
            <td colspan="4" class="tabela-minimalista-sem-itens">
              ${
                document.querySelector(".entrada-pesquisa")?.value
                  ? "Nenhum resultado encontrado"
                  : "Nenhum conserto cadastrado"
              }
            </td>
          </tr>
        `;
      return;
    }

    tbody.innerHTML = itensOrdenados
      .map(
        (item) => `
        <tr data-id="${item.id}">
          <td>${item.ordem || "--"}</td>
          <td class="tabela-minimalista-nome-cliente" title="${
            item.nome || ""
          }">
            ${this.truncarNome(item.nome)}
          </td>
          <td>${this.formatarData(item.data)}</td>
          <td>
            <span class="tabela-minimalista-tipo tabela-minimalista-tipo-${
              item.tipo || ""
            }">
              ${item.tipo === "relogio" ? "Relógio" : "Joia"}
            </span>
          </td>
        </tr>
      `
      )
      .join("");

    tbody.querySelectorAll("tr").forEach((row) => {
      row.addEventListener("click", () => {
        const id = row.dataset.id;
        this.abrirModalVisualizacao(id);
      });
    });
  }

  async abrirModalVisualizacao(id) {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      if (data) {
        // Verifica se o item está retirado
        const isRetirado =
          data.status && data.status.toLowerCase().includes("retirado");
        // Redireciona para a página de serviços com o ID do item e modo correto
        window.location.href = `servicos.html?modo=${
          isRetirado ? "retirados" : "ativos"
        }&id=${id}`;
      }
    } catch (error) {
      console.error("Erro ao abrir modal:", error);
    }
  }

  debounce(func, wait) {
    let timeout;
    return function () {
      const context = this,
        args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        func.apply(context, args);
      }, wait);
    };
  }

  aplicarEstilosScroll() {
    const style = document.createElement("style");
    style.textContent = `
        .tabela-minimalista-wrapper::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .tabela-minimalista-wrapper::-webkit-scrollbar-thumb {
          background-color: var(--cor-borda);
          border-radius: 4px;
        }
        .tabela-minimalista-wrapper::-webkit-scrollbar-track {
          background-color: var(--cor-fundo);
        }
      `;
    document.head.appendChild(style);
  }

  formatarData(dataString) {
    if (!dataString) return "--";

    try {
      const data = new Date(dataString);
      if (isNaN(data.getTime())) return dataString;

      const dia = data.getDate().toString().padStart(2, "0");
      const mes = (data.getMonth() + 1).toString().padStart(2, "0");
      return `${dia}/${mes}`;
    } catch {
      return dataString;
    }
  }

  truncarNome(nome) {
    if (!nome) return "--";
    return nome.length > 20 ? `${nome.substring(0, 17)}...` : nome;
  }

  ordenarConsertosAntigosPrimeiro(dados) {
    return dados.sort((a, b) => {
      const dataA = a.created_at || a.data || "";
      const dataB = b.created_at || b.data || "";
      return new Date(dataA) - new Date(dataB);
    });
  }
}

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  const tabela = new TabelaMinimalista();
  tabela.inicializar();
});
