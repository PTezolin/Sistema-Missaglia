// servicos.js - Sistema unificado de visualização de serviços
document.addEventListener("DOMContentLoaded", () => {
  new ServicosController();
});

class ServicosController {
  constructor() {
    this.modalFormContainerId = "modal-form-container";
    this.supabase = window.supabaseClient;
    this.TABLE_NAME = "consertos";

    // Elementos do DOM
    this.tituloPagina = document.getElementById("texto-titulo");
    this.contadorItens = document.getElementById("contador-itens");
    this.acoesCabecalho = document.getElementById("acoes-cabecalho");
    this.campoBusca = document.getElementById("campo-busca");
    this.limparBusca = document.getElementById("limpar-busca");
    this.filtros = document.querySelectorAll('input[name="filtro-servico"]');
    this.mensagemVazia = document.getElementById("mensagem-lista-vazia");
    this.iconeVazio = document.getElementById("icone-vazio");
    this.textoVazio = document.getElementById("texto-vazio");
    this.tabelaContainer = document.getElementById("tabela-container");

    // Estado da aplicação
    this.estado = {
      modo: "ativos", // 'ativos' ou 'retirados'
      filtroTipo: "todos", // 'todos', 'relogio', 'joia'
      termoBusca: "",
      dadosCompletos: [],
      dadosFiltrados: [],
    };

    this.init();
  }

  init() {
    this.carregarParametrosURL();
    this.configurarInterface();
    this.carregarEProcessarDados().then(() => {
      // Verifica se há um ID na URL após carregar os dados
      const urlParams = new URLSearchParams(window.location.search);
      const id = urlParams.get("id");
      if (id) {
        this.mostrarModalVisualizacao(id);
      }
    });
    this.configurarEventos();
  }

  carregarParametrosURL() {
    const urlParams = new URLSearchParams(window.location.search);
    this.estado.modo =
      urlParams.get("modo") === "retirados" ? "retirados" : "ativos";
    this.estado.filtroTipo = urlParams.get("filtro") || "todos";
  }

  configurarInterface() {
    if (this.estado.modo === "retirados") {
      this.tituloPagina.textContent = "Serviços Retirados";
      this.iconeVazio.className = "bx bx-package servicos-vazio-icone";
      this.textoVazio.textContent = "Nenhum item retirado";

      this.acoesCabecalho.innerHTML = `
                <a href="servicos.html" class="servicos-botao servicos-botao--primario">
                    <i class='bx bx-arrow-back'></i>
                    Ver Serviços Ativos
                </a>
            `;
    } else {
      this.tituloPagina.textContent = "Serviços em Aberto";
      this.iconeVazio.className = "bx bx-time-five servicos-vazio-icone";
      this.textoVazio.textContent = "Nenhum serviço em aberto";

      this.acoesCabecalho.innerHTML = `
                <a href="servicos.html?modo=retirados" class="servicos-botao servicos-botao--primario">
                    <i class='bx bx-check-circle'></i>
                    Ver Serviços Retirados
                </a>
            `;
    }
  }

  async carregarEProcessarDados() {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .order("created_at", { ascending: true }); // Alterado para true (mais antigo primeiro)

      if (error) throw error;

      this.estado.dadosCompletos = data || [];
      this.aplicarFiltros();
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      this.estado.dadosCompletos = [];
      this.aplicarFiltros();
    }
  }

  aplicarFiltros() {
    let dadosFiltrados = [...this.estado.dadosCompletos]; // Cria uma cópia para não modificar o original

    // Aplica os filtros (mantém a mesma lógica)
    dadosFiltrados = dadosFiltrados.filter((item) => {
      const status = item.status ? item.status.toLowerCase() : "";

      if (this.estado.modo === "retirados") {
        return status.includes("retirado");
      } else {
        return !status.includes("retirado");
      }
    });

    // Filtro por tipo
    if (this.estado.filtroTipo !== "todos") {
      dadosFiltrados = dadosFiltrados.filter(
        (item) =>
          item.tipo &&
          item.tipo.toLowerCase() === this.estado.filtroTipo.toLowerCase()
      );
    }

    // Filtro por busca
    if (this.estado.termoBusca) {
      const termo = this.estado.termoBusca.toLowerCase();
      dadosFiltrados = dadosFiltrados.filter(
        (item) =>
          (item.nome && item.nome.toLowerCase().includes(termo)) ||
          (item.ordem && item.ordem.toString().includes(termo)) ||
          (item.telefone && item.telefone.includes(termo)) ||
          (item.status && item.status.toLowerCase().includes(termo))
      );
    }

    // Mantém a ordenação original (já vem ordenado do Supabase)
    this.estado.dadosFiltrados = dadosFiltrados;
    this.renderizarTabela();
    this.atualizarUI();
  }

  formatarValorParaExibicao(valor) {
    if (valor === 0) return "Grátis";
    if (valor === 1) return "A Orçar";
    return valor ? `R$ ${valor.toFixed(2).replace(".", ",")}` : "";
  }

  renderizarTabela() {
    if (this.estado.dadosFiltrados.length === 0) {
      this.tabelaContainer.innerHTML = "";
      return;
    }

    this.tabelaContainer.innerHTML = `
            <div class="tabela-wrapper">
                <table class="tabela-consertos">
                    <thead>
                        <tr>
                            <th>Nº</th>
                            <th>Cliente</th>
                            <th>Telefone</th>
                            <th>Tipo</th>
                            ${
                              this.estado.modo === "retirados"
                                ? "<th>Data Retirada</th>"
                                : "<th>Status</th>"
                            }
                            <th>Data</th>
                            <th>Valor</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.estado.dadosFiltrados
                          .map(
                            (item) => `
                            <tr data-id="${item.id}">
                                <td>${item.ordem || ""}</td>
                                <td>${item.nome || ""}</td>
                                <td>${item.telefone || ""}</td>
                                <td>
                                    <span class="tag-tipo tipo-${
                                      item.tipo || ""
                                    }">
                                        ${
                                          item.tipo === "relogio"
                                            ? "Relógio"
                                            : "Joia"
                                        }
                                    </span>
                                </td>
                                ${
                                  this.estado.modo === "retirados"
                                    ? `<td>${
                                        item.dataRetirada || item.data || ""
                                      }</td>`
                                    : this.renderizarStatusDropdown(item)
                                }
                                <td>${item.data || ""}</td>
                                <td>${this.formatarValorParaExibicao(
                                  item.valor
                                )}</td>

                                <td class="celula-acoes">
                                    <div class="acoes-container">
                                        <button class="acao-btn whatsapp" title="Enviar WhatsApp">
                                            <i class='bx bxl-whatsapp'></i>
                                        </button>
                                        <button class="acao-btn visualizar" title="Visualizar">
                                            <i class='bx bx-show'></i>
                                        </button>
                                        ${
                                          this.estado.modo === "ativos"
                                            ? `
                                        <button class="acao-btn editar" title="Editar">
                                            <i class='bx bx-edit'></i>
                                        </button>
                                        <button class="acao-btn retirar" title="Retirar">
                                            <i class='bx bx-check-circle'></i>
                                        </button>
                                        `
                                            : ""
                                        }
                                        <button class="acao-btn deletar" title="Excluir">
                                            <i class='bx bx-trash'></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>
        `;

    this.configurarDropdownsStatus();
    this.configurarBotoesAcao(); // Adiciona os eventos dos botões de ação
  }

  renderizarStatusDropdown(item) {
    const statusClass = this.getStatusClass(item.status);
    const statusText = item.status || "Pendente";

    return `
            <td>
                <div class="dropdown-status">
                    <button class="status-btn status-${statusClass}">
                        ${statusText}
                        <i class='bx bx-chevron-down'></i>
                    </button>
                    <div class="dropdown-status-content">
                        <button data-status="Pendente">Pendente</button>
                        <button data-status="Concluído">Concluído</button>
                        <button data-status="Atrasado">Atrasado</button>
                        <button data-status="Retirado">Retirado</button>
                    </div>
                </div>
            </td>
        `;
  }

  configurarDropdownsStatus() {
    document.querySelectorAll(".dropdown-status").forEach((dropdown) => {
      const btn = dropdown.querySelector(".status-btn");
      const content = dropdown.querySelector(".dropdown-status-content");
      const row = dropdown.closest("tr");

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Fecha todos os outros dropdowns
        document.querySelectorAll(".dropdown-status").forEach((d) => {
          if (d !== dropdown) d.classList.remove("active");
        });

        // Alterna o dropdown atual
        dropdown.classList.toggle("active");

        // Calcula posição absoluta correta
        const rect = btn.getBoundingClientRect();
        const tableRect = dropdown.closest("table").getBoundingClientRect();

        // Posiciona o dropdown fixo na janela
        content.style.position = "fixed";
        content.style.left = `${rect.left}px`;
        content.style.top = `${rect.bottom}px`;
        content.style.width = `${rect.width}px`;
        content.style.zIndex = "1001";
      });

      // Configura os botões do dropdown
      content.querySelectorAll("button").forEach((option) => {
        option.addEventListener("click", async (e) => {
          e.stopPropagation();
          const novoStatus = option.getAttribute("data-status");
          const itemId = row.dataset.id;

          // Atualiza visualmente
          btn.innerHTML = `${novoStatus} <i class='bx bx-chevron-down'></i>`;

          // Atualiza classes de estilo
          btn.className = "status-btn";
          const statusClass = this.getStatusClass(novoStatus);
          btn.classList.add(`status-${statusClass}`);

          // Fecha o dropdown
          dropdown.classList.remove("active");

          // Atualiza no Supabase
          try {
            const { error } = await this.supabase
              .from(this.TABLE_NAME)
              .update({ status: novoStatus })
              .eq("id", itemId);

            if (error) throw error;

            // Recarrega os dados
            this.carregarEProcessarDados();
          } catch (error) {
            console.error("Erro ao atualizar status:", error);
            alert("Erro ao atualizar status. Tente novamente.");
          }
        });
      });
    });

    // Fecha dropdowns ao clicar fora
    document.addEventListener("click", () => {
      document.querySelectorAll(".dropdown-status").forEach((dropdown) => {
        dropdown.classList.remove("active");
      });
    });

    // Fecha dropdowns ao rolar
    window.addEventListener(
      "scroll",
      () => {
        document.querySelectorAll(".dropdown-status").forEach((dropdown) => {
          dropdown.classList.remove("active");
        });
      },
      true
    );
  }

  configurarBotoesAcao() {
    // WhatsApp
    document.querySelectorAll(".acao-btn.whatsapp").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = e.target.closest("tr").dataset.id;
        this.enviarWhatsApp(id);
      });
    });

    // Visualizar
    document.querySelectorAll(".acao-btn.visualizar").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = e.target.closest("tr").dataset.id;
        this.mostrarModalVisualizacao(id);
      });
    });

    // Excluir
    document.querySelectorAll(".acao-btn.deletar").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = e.target.closest("tr").dataset.id;
        this.excluirItem(id);
      });
    });

    // Editar
    document.querySelectorAll(".acao-btn.editar").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = e.target.closest("tr").dataset.id;
        this.editarItem(id);
      });
    });

    document.querySelectorAll(".acao-btn.retirar").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const id = e.target.closest("tr").dataset.id;
        if (confirm("Confirmar retirada deste item?")) {
          await this.retirarConserto(id);
        }
      });
    });
  }

  async enviarWhatsApp(id) {
    try {
      // Busca os dados completos do item
      const item = this.estado.dadosFiltrados.find((item) => item.id === id);
      if (!item) return;

      // Formata o telefone (remove tudo que não for número)
      const phone = item.telefone.replace(/\D/g, "");
      if (!phone) {
        alert("Número de telefone inválido");
        return;
      }

      // Cria a mensagem personalizada
      const message =
        `Olá ${
          item.nome || "Cliente"
        }, aqui está a informação sobre seu serviço:\n\n` +
        `*Nº Ordem:* ${item.ordem || "N/A"}\n` +
        `*Tipo:* ${item.tipo === "relogio" ? "Relógio" : "Joia"}\n` +
        `*Status:* ${item.status || "Pendente"}\n` +
        `*Valor:* ${
          item.valor ? `R$ ${item.valor.toFixed(2).replace(".", ",")}` : "N/A"
        }\n` +
        `*Descrição:* ${item.descricao || "Não informada"}\n\n` +
        `Atenciosamente, Missaglia Relojoaria.`;

      // Codifica a mensagem para URL
      const encodedMessage = encodeURIComponent(message);

      // Abre o WhatsApp Web/App
      window.open(`https://wa.me/${phone}?text=${encodedMessage}`, "_blank");
    } catch (error) {
      console.error("Erro ao enviar WhatsApp:", error);
      alert("Erro ao preparar mensagem para WhatsApp");
    }
  }

  async excluirItem(id) {
    try {
      // Confirmação do usuário
      const confirmacao = confirm(
        "Deseja realmente excluir este item permanentemente?"
      );
      if (!confirmacao) return;

      // Mostra feedback visual (opcional)
      const row = document.querySelector(`tr[data-id="${id}"]`);
      if (row) row.style.opacity = "0.5";

      // Executa a exclusão no Supabase
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .delete()
        .eq("id", id);

      if (error) throw error;

      // Atualiza a interface sem recarregar tudo
      this.estado.dadosCompletos = this.estado.dadosCompletos.filter(
        (item) => item.id !== id
      );
      this.aplicarFiltros();

      // Feedback ao usuário
      this.mostrarNotificacao("Item excluído com sucesso", "sucesso");
    } catch (error) {
      console.error("Erro ao excluir item:", error);

      // Restaura o visual se houver erro
      const row = document.querySelector(`tr[data-id="${id}"]`);
      if (row) row.style.opacity = "1";

      alert("Erro ao excluir o item. Tente novamente.");
    }
  }

  async editarItem(id) {
    try {
      // 1. Busca os dados completos do item
      const item = await this.buscarItemCompleto(id);
      if (!item) {
        this.mostrarNotificacao("Item não encontrado", "erro");
        return;
      }

      // 2. Abre o modal de visualização
      await this.mostrarModalVisualizacao(id);

      // 3. Configura o modal para modo de edição
      this.configurarModalParaEdicao(item);
    } catch (error) {
      console.error("Erro ao editar item:", error);
      this.mostrarNotificacao("Erro ao abrir editor", "erro");
    }
  }

  configurarModalParaEdicao(item) {
    const modal = document.getElementById("visualizarModal");
    if (!modal) return;

    // 1. Habilita todos os campos de entrada
    modal.querySelectorAll("input, textarea, select").forEach((el) => {
      el.readOnly = false;
      el.disabled = false;
      el.style.backgroundColor = "#fff";
      el.style.borderColor = "#bdc3c7";
      el.style.pointerEvents = "auto";
    });

    // 2. Altera o título do modal
    const titulo = modal.querySelector("h3");
    if (titulo) {
      titulo.innerHTML = `Editando Serviço <span id="modal-ordem">#${
        item.ordem || ""
      }</span>`;
    }

    // 3. Configura o botão de salvar
    const footer = modal.querySelector(".modal-visualizacao-footer");
    if (footer) {
      // Remove botões existentes exceto fechar
      Array.from(footer.children).forEach((btn) => {
        if (!btn.classList.contains("fechar")) {
          btn.remove();
        }
      });

      // Adiciona botão de salvar
      const salvarBtn = document.createElement("button");
      salvarBtn.className = "modal-visualizacao-botao salvar";
      salvarBtn.innerHTML = '<i class="bx bx-save"></i> Salvar';
      salvarBtn.addEventListener("click", () => this.salvarEdicao(item.id));

      // Insere antes do botão fechar
      footer.insertBefore(salvarBtn, footer.querySelector(".fechar"));
    }

    // 4. Configura multiselects para edição
    this.configurarMultiselectsParaEdicao();
  }

  configurarMultiselectsParaEdicao() {
    // Implementação específica para habilitar os multiselects
    // Você precisará adaptar isso conforme sua implementação de multiselect
    document.querySelectorAll(".container-multiselect").forEach((container) => {
      container.style.pointerEvents = "auto";
      container.querySelector(".input-tags-wrapper").style.backgroundColor =
        "#fff";
      container.querySelector(".input-tags-wrapper").style.borderColor =
        "#bdc3c7";
    });
  }

  async salvarEdicao(id) {
    try {
      // 1. Coleta os dados do formulário
      const dadosAtualizados = this.coletarDadosDoModal();

      // 2. Valida os dados
      if (!this.validarDadosModal(dadosAtualizados)) {
        return;
      }

      // 3. Atualiza no Supabase
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .update(dadosAtualizados)
        .eq("id", id);

      if (error) throw error;

      // 4. Atualiza a interface
      this.mostrarNotificacao("Alterações salvas com sucesso!", "sucesso");
      this.carregarEProcessarDados();
      this.fecharModal();
    } catch (error) {
      console.error("Erro ao salvar edição:", error);
      this.mostrarNotificacao("Erro ao salvar alterações", "erro");
    }
  }

  coletarDadosDoModal() {
    const formType =
      document.querySelector('#modal-form-container [name="tipo"]')?.value ||
      "relogio";
    const dados = {
      tipo: formType,
      status: "pendente", // Status padrão
    };

    // Campos comuns
    dados.nome =
      document.querySelector("#modal-form-container #nome")?.value.trim() || "";
    dados.ordem =
      document.querySelector("#modal-form-container #ordem")?.value.trim() ||
      "";
    dados.telefone =
      document.querySelector("#modal-form-container #telefone")?.value.trim() ||
      "";
    dados.data =
      document.querySelector("#modal-form-container #data")?.value.trim() || "";
    dados.sexo =
      document.querySelector('#modal-form-container input[name="sexo"]:checked')
        ?.value || "F";
    dados.descricao =
      document
        .querySelector("#modal-form-container #descricao")
        ?.value.trim() || "";

    // Valor monetário
    const valorInput = document.querySelector("#modal-form-container #valor");
    if (valorInput) {
      const valorNumerico = parseFloat(
        valorInput.value.replace(/[^\d,]/g, "").replace(",", ".")
      );
      dados.valor = isNaN(valorNumerico) ? 0 : valorNumerico;
    }

    // Campos específicos
    if (formType === "relogio") {
      dados.marcas_relogio = this.getSelectedValuesFromModal(
        "marcas-relogio-selecionadas"
      );
      dados.cores_relogio = this.getSelectedValuesFromModal(
        "cores-relogio-selecionadas"
      );
      dados.modelos_relogio = this.getSelectedValuesFromModal(
        "modelos-relogio-selecionados"
      );
    } else {
      dados.modelos_joia = this.getSelectedValuesFromModal(
        "modelos-selecionados"
      );
      dados.tamanho_joia =
        document
          .querySelector("#modal-form-container #tamanho")
          ?.value.trim() || "";
      dados.peso_joia =
        document.querySelector("#modal-form-container #peso")?.value.trim() ||
        "";
    }

    // Serviços selecionados
    dados.servicos = Array.from(
      document.querySelectorAll(
        '#modal-form-container input[name="servicos"]:checked'
      )
    ).map((el) => el.value);

    return dados;
  }

  getSelectedValuesFromModal(hiddenInputId) {
    const hiddenInput = document.querySelector(
      `#modal-form-container #${hiddenInputId}`
    );
    return hiddenInput?.value.split(",").filter(Boolean) || [];
  }

  validarDadosModal(dados) {
    let valido = true;
    const modal = document.getElementById("modal-form-container");

    // Verifica campos obrigatórios
    const camposObrigatorios = modal.querySelectorAll("[required]");
    camposObrigatorios.forEach((campo) => {
      if (!campo.value.trim()) {
        campo.style.borderColor = "#e74c3c";
        valido = false;

        // Rola até o primeiro campo inválido
        if (valido === false) {
          campo.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }
    });

    return valido;
  }

  async retirarConserto(id) {
    try {
      // Formata a data corretamente para o PostgreSQL (AAAA-MM-DD)
      const dataAtual = new Date();
      const dataFormatada = dataAtual.toISOString().split("T")[0]; // Formato "AAAA-MM-DD"

      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .update({
          status: "Retirado",
          data_retirada: dataFormatada, // Usando o formato ISO
        })
        .eq("id", id);

      if (error) throw error;

      // Atualiza a interface
      this.carregarEProcessarDados();
      this.mostrarNotificacao("Item retirado com sucesso", "sucesso");

      return true;
    } catch (error) {
      console.error("Erro ao retirar:", error);
      this.mostrarNotificacao("Erro ao retirar: " + error.message, "erro");
      throw error;
    }
  }

  mostrarNotificacao(mensagem, tipo = "info") {
    const notificacao = document.createElement("div");
    notificacao.className = `notificacao notificacao-${tipo}`;
    notificacao.textContent = mensagem;

    document.body.appendChild(notificacao);

    setTimeout(() => {
      notificacao.classList.add("fade-out");
      setTimeout(() => notificacao.remove(), 500);
    }, 3000);
  }

  atualizarUI() {
    this.contadorItens.textContent = `${this.estado.dadosFiltrados.length} ${
      this.estado.dadosFiltrados.length === 1 ? "item" : "itens"
    }`;

    if (this.estado.dadosFiltrados.length === 0) {
      this.mensagemVazia.style.display = "flex";
      this.tabelaContainer.style.display = "none";
    } else {
      this.mensagemVazia.style.display = "none";
      this.tabelaContainer.style.display = "block";
    }

    this.limparBusca.hidden = !this.estado.termoBusca;
  }

  configurarEventos() {
    // Busca
    this.campoBusca.addEventListener(
      "input",
      this.debounce(() => {
        this.estado.termoBusca = this.campoBusca.value;
        this.aplicarFiltros();
      }, 300)
    );

    // Limpar busca
    this.limparBusca.addEventListener("click", () => {
      this.campoBusca.value = "";
      this.estado.termoBusca = "";
      this.aplicarFiltros();
    });

    // Filtros
    this.filtros.forEach((filtro) => {
      filtro.addEventListener("change", () => {
        this.estado.filtroTipo = filtro.value;
        this.aplicarFiltros();
      });
    });
  }

  // Funções auxiliares
  getStatusClass(status) {
    if (!status) return "pendente";
    const statusLower = status.toLowerCase();
    if (statusLower.includes("pendente")) return "pendente";
    if (statusLower.includes("concluído") || statusLower.includes("concluido"))
      return "concluido";
    if (statusLower.includes("atrasado")) return "atrasado";
    if (statusLower.includes("retirado")) return "retirado";
    return "pendente";
  }

  debounce(func, wait) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  async mostrarModalVisualizacao(id) {
    try {
      this.mostrarModalCarregando();

      // Primeiro verifica se o item já está nos dados carregados
      let item = this.estado.dadosCompletos.find((item) => item.id === id);

      // Se não encontrou, busca no Supabase
      if (!item) {
        item = await this.buscarItemCompleto(id);
      }

      if (!item) {
        this.mostrarNotificacao("Item não encontrado", "erro");
        return this.fecharModal();
      }

      await this.preencherModalComDados(item);
    } catch (error) {
      console.error("Erro ao mostrar modal:", error);
      this.mostrarNotificacao("Erro ao carregar detalhes", "erro");
      this.fecharModal();
    }
  }

  async buscarItemCompleto(id) {
    const { data, error } = await this.supabase
      .from(this.TABLE_NAME)
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data;
  }

  mostrarModalCarregando() {
    const modal = document.getElementById("visualizarModal");
    if (!modal) return;

    modal.style.display = "block";
    modal.querySelector(".modal-visualizacao-body").innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; height: 200px;">
                <div class="loader"></div>
            </div>
        `;

    // Configura eventos de fechar
    modal.querySelector(".modal-visualizacao-fechar").onclick = () =>
      this.fecharModal();
    modal
      .querySelector(".modal-visualizacao-botao.fechar")
      ?.addEventListener("click", () => this.fecharModal());
    modal.addEventListener(
      "click",
      (e) => e.target === modal && this.fecharModal()
    );
  }

  async preencherModalComDados(item) {
    const formContainer = document.getElementById(this.modalFormContainerId);
    if (!formContainer) return;

    // Atualiza cabeçalho
    const ordemElement = document.getElementById("modal-ordem");
    if (ordemElement)
      ordemElement.textContent = item.ordem ? `#${item.ordem}` : "";

    // Limpa e prepara container
    formContainer.innerHTML = "";
    const formContent = document.createElement("div");
    formContent.className = "formulario-conteudo";
    formContainer.appendChild(formContent);

    // Carrega formulário específico
    await this.carregarFormularioNoModal(formContent, item.tipo || "relogio");
    this.preencherDadosFormulario(item);
    this.configurarBotaoWhatsApp(item);
  }

  async carregarFormularioNoModal(container, tipo) {
    // Carrega HTML base
    container.innerHTML = this.getFormularioBaseHTML();

    // Injeta campos específicos
    const containerMeio = container.querySelector("#campos-meio-formulario");
    if (containerMeio)
      containerMeio.innerHTML = this.getTemplateEspecifico(tipo);

    // Injeta checkboxes
    const checkboxesContainer = container.querySelector(
      "#checkboxes-especificos"
    );
    if (checkboxesContainer)
      checkboxesContainer.innerHTML = this.getCheckboxesEspecificos(tipo);

    // Desabilita interação
    this.desabilitarInteracaoFormulario(container);
  }

  preencherDadosFormulario(item) {
    // Preenche campos comuns
    this.preencherCampo("nome", item.nome);
    this.preencherCampo("ordem", item.ordem);
    this.preencherCampo("telefone", item.telefone);
    this.preencherCampo("data", item.data);
    this.preencherCampo("descricao", item.descricao);

    // Valor formatado
    if (item.valor) {
      this.preencherCampo(
        "valor",
        `R$ ${item.valor.toFixed(2).replace(".", ",")}`
      );
    }

    // Sexo
    if (item.sexo) {
      const sexoInput = document.querySelector(
        `input[name="sexo"][value="${item.sexo}"]`
      );
      if (sexoInput) sexoInput.checked = true;
    }

    // Campos específicos
    if (item.tipo === "relogio") {
      this.preencherDadosRelogio(item);
    } else {
      this.preencherDadosJoia(item);
    }

    // Serviços
    if (item.servicos && item.servicos.length > 0) {
      item.servicos.forEach((s) => {
        const checkbox = document.querySelector(
          `input[name="servicos"][value="${s}"]`
        );
        if (checkbox) checkbox.checked = true;
      });
    }

    // Fotos
    if (item.fotos && item.fotos.length > 0) {
      this.adicionarGaleriaFotos(item.fotos);
    }
  }

  // Métodos auxiliares
  preencherCampo(id, valor) {
    const campo = document.getElementById(id);
    if (campo) campo.value = valor || "";
  }

  desabilitarInteracaoFormulario(container) {
    // Desabilita todos os campos de entrada
    container.querySelectorAll("input, textarea, select").forEach((el) => {
      el.readOnly = true;
      el.disabled = true;
    });

    // Remove elementos interativos
    ["botao-confirmar", "botao-foto", "botao-calendario"].forEach(
      (className) => {
        container.querySelector(`.${className}`)?.remove();
      }
    );
  }

  // Métodos de template (substitua com seus templates reais)
  getFormularioBaseHTML() {
    return `
            <!-- Primeira Linha (Nome e Ordem) -->
            <div class="linha-formulario linha-nome-ordem">
                <div class="grupo-formulario grupo-nome">
                    <label for="nome">Nome:</label>
                    <input type="text" id="nome" class="entrada-formulario" name="nome">
                </div>
                
                <div class="grupo-formulario grupo-ordem">
                    <label for="ordem">N° Ordem:</label>
                    <input type="text" id="ordem" class="entrada-formulario" name="ordem">
                </div>
            </div>

            <!-- Segunda Linha (Telefone, Data, Sexo) -->
            <div class="linha-formulario linha-telefone-data-sexo">
                <div class="grupo-formulario grupo-telefone">
                    <label for="telefone">Telefone:</label>
                    <input type="tel" id="telefone" class="entrada-formulario">
                </div>
                
                <div class="grupo-formulario grupo-data">
                    <label for="data">Data:</label>
                    <input type="text" id="data" class="entrada-formulario entrada-data">
                </div>
                
                <div class="grupo-formulario grupo-sexo">
                    <label>Sexo:</label>
                    <div class="grupo-radio">
                        <label class="opcao-radio">
                            <input type="radio" name="sexo" class="entrada-radio" value="F"> F
                        </label>
                        <label class="opcao-radio">
                            <input type="radio" name="sexo" class="entrada-radio" value="M"> M
                        </label>
                    </div>
                </div>
            </div>

            <!-- Container para campos ESPECÍFICOS -->
            <div id="campos-meio-formulario"></div>

            <!-- Descrição -->
            <div class="linha-formulario">
                <div class="grupo-formulario largura-total">
                    <label for="descricao">Descrição:</label>
                    <textarea id="descricao" class="textarea-fixo" name="descricao"></textarea>
                </div>
            </div>

            <!-- Linha Final (Valor e Botão) -->
            <div class="linha-formulario ultima-linha">
                <div class="grupo-formulario grupo-valor">
                    <label for="valor">Valor:</label>
                    <input type="text" id="valor" class="entrada-formulario entrada-valor">
                </div>

                <!-- Container para checkboxes ESPECÍFICOS -->
                <div id="checkboxes-especificos" class="grupo-formulario grupo-materiais"></div>
            </div>
        `;
  }

  getTemplateEspecifico(tipo) {
    return tipo === "relogio"
      ? `
            <div class="linha-formulario">
                <div class="grupo-formulario grupo-marca">
                    <label>Marcas:</label>
                    <div class="container-multiselect" id="marca-relogio-multiselect">
                        <div class="input-tags-wrapper">
                            <div class="tags-container" id="marca-relogio-tags"></div>
                        </div>
                        <input type="hidden" id="marcas-relogio-selecionadas" name="marcas-relogio">
                    </div>
                </div>
                
                <div class="grupo-formulario grupo-cor">
                    <label>Cores:</label>
                    <div class="container-multiselect" id="cor-relogio-multiselect">
                        <div class="input-tags-wrapper">
                            <div class="tags-container" id="cor-relogio-tags"></div>
                        </div>
                        <input type="hidden" id="cores-relogio-selecionadas" name="cores-relogio">
                    </div>
                </div>
                
                <div class="grupo-formulario grupo-modelo">
                    <label>Modelos:</label>
                    <div class="container-multiselect" id="modelo-relogio-multiselect">
                        <div class="input-tags-wrapper">
                            <div class="tags-container" id="modelo-relogio-tags"></div>
                        </div>
                        <input type="hidden" id="modelos-relogio-selecionados" name="modelos-relogio">
                    </div>
                </div>
            </div>
        `
      : `
            <div class="linha-formulario">
                <div class="grupo-formulario grupo-modelo">
                    <label>Modelo:</label>
                    <div class="container-multiselect" id="modelo-multiselect">
                        <div class="input-tags-wrapper">
                            <div class="tags-container" id="modelo-tags"></div>
                        </div>
                        <input type="hidden" id="modelos-selecionados" name="modelos">
                    </div>
                </div>
                
                <div class="grupo-formulario grupo-tamanho">
                    <label for="tamanho">Tamanho:</label>
                    <input type="text" id="tamanho" class="entrada-formulario" name="tamanho">
                </div>
                
                <div class="grupo-formulario grupo-peso">
                    <label for="peso">Peso:</label>
                    <input type="text" id="peso" class="entrada-formulario" name="peso">
                </div>
            </div>
        `;
  }

  getCheckboxesEspecificos(tipo) {
    return tipo === "relogio"
      ? `
            <label>Serviços:</label>
            <div class="grupo-checkbox">
                <label class="opcao-checkbox">
                    <input type="checkbox" class="entrada-checkbox" name="servicos" value="pilha">
                    <span>Pilha</span>
                </label>
                <label class="opcao-checkbox">
                    <input type="checkbox" class="entrada-checkbox" name="servicos" value="rgeral">
                    <span>R. Geral</span>
                </label>
                <label class="opcao-checkbox">
                    <input type="checkbox" class="entrada-checkbox" name="servicos" value="vidro">
                    <span>Vidro</span>
                </label>
            </div>
        `
      : `
            <label>Serviços:</label>
            <div class="grupo-checkbox">
                <label class="opcao-checkbox">
                    <input type="checkbox" class="entrada-checkbox" name="servicos" value="ouro">
                    <span>Ouro</span>
                </label>
                <label class="opcao-checkbox">
                    <input type="checkbox" class="entrada-checkbox" name="servicos" value="prata">
                    <span>Prata</span>
                </label>
                <label class="opcao-checkbox">
                    <input type="checkbox" class="entrada-checkbox" name="servicos" value="banhado">
                    <span>S. Joia</span>
                </label>
            </div>
        `;
  }

  preencherMultiselect(hiddenInputId, valores) {
    // Garante que temos um array válido
    const valoresArray = Array.isArray(valores)
      ? valores
      : [valores].filter(Boolean);

    // Encontra o container do multiselect de forma mais robusta
    let container = document
      .querySelector(`#${hiddenInputId}`)
      .closest(".container-multiselect");

    if (!container) {
      console.error(
        `Container do multiselect não encontrado para: ${hiddenInputId}`
      );
      return;
    }

    const tagsContainer = container.querySelector(".tags-container");
    if (!tagsContainer) {
      console.error(`Tags container não encontrado em: ${hiddenInputId}`);
      return;
    }

    // Limpa tags existentes
    tagsContainer.innerHTML = "";

    // Adiciona novas tags apenas se houver valores
    if (valoresArray.length > 0) {
      valoresArray.forEach((valor) => {
        if (valor) {
          // Verifica se o valor não é vazio
          const tagElement = document.createElement("div");
          tagElement.className = "tag";
          tagElement.innerHTML = `<span>${valor}</span>`;
          tagsContainer.appendChild(tagElement);
        }
      });
    } else {
      // Mostra uma mensagem se não houver valores
      const emptyTag = document.createElement("div");
      emptyTag.className = "tag tag-vazio";
      emptyTag.innerHTML = "<span>Nenhum selecionado</span>";
      tagsContainer.appendChild(emptyTag);
    }
  }

  preencherDadosRelogio(item) {
    // Processa marcas (garante que é array)
    const marcas = Array.isArray(item.marcas_relogio)
      ? item.marcas_relogio
      : item.marcas_relogio
      ? [item.marcas_relogio]
      : [];

    // Processa cores (garante que é array)
    const cores = Array.isArray(item.cores_relogio)
      ? item.cores_relogio
      : item.cores_relogio
      ? [item.cores_relogio]
      : [];

    // Processa modelos (garante que é array)
    const modelos = Array.isArray(item.modelos_relogio)
      ? item.modelos_relogio
      : item.modelos_relogio
      ? [item.modelos_relogio]
      : [];

    this.preencherMultiselect("marcas-relogio-selecionadas", marcas);
    this.preencherMultiselect("cores-relogio-selecionadas", cores);
    this.preencherMultiselect("modelos-relogio-selecionados", modelos);
  }

  preencherDadosJoia(item) {
    // Processa modelos (garante que é array)
    const modelos = Array.isArray(item.modelos_joia)
      ? item.modelos_joia
      : item.modelos_joia
      ? [item.modelos_joia]
      : [];

    this.preencherCampo("tamanho", item.tamanho_joia || "");
    this.preencherCampo("peso", item.peso_joia || "");
    this.preencherMultiselect("modelos-selecionados", modelos);
  }

  adicionarGaleriaFotos(fotos) {
    if (!fotos?.length) return;

    const formContainer = document.getElementById("modal-form-container");
    const galeria = document.createElement("div");
    galeria.className = "galeria-fotos";

    galeria.innerHTML = fotos
      .map(
        (foto, index) => `
            <div class="foto-item">
                <img src="${foto.url || foto}" alt="Foto ${
          index + 1
        } do conserto">
            </div>
        `
      )
      .join("");

    formContainer.appendChild(galeria);
  }

  // No método configurarBotaoWhatsApp, ADICIONE a funcionalidade do botão Imprimir:

  configurarBotaoWhatsApp(item) {
    // Configura o botão WhatsApp
    document.getElementById("modal-whatsapp")?.addEventListener("click", () => {
      this.enviarWhatsApp(item.id);
    });

    // CORREÇÃO: ADICIONE ESTA FUNCIONALIDADE PARA O BOTÃO IMPRIMIR
    document.getElementById("modal-imprimir")?.addEventListener("click", () => {
      console.log("Imprimir item:", item);
      if (
        window.impressaoService &&
        window.impressaoService.abrirDialogoImpressao
      ) {
        window.impressaoService.abrirDialogoImpressao(item);
      } else {
        console.error("Serviço de impressão não disponível");
        alert("Serviço de impressão não disponível no momento.");
      }
    });

    // Configura os demais botões
    document.getElementById("modal-editar")?.addEventListener("click", () => {
      this.editarItem(item.id);
    });

    document.getElementById("modal-retirar")?.addEventListener("click", () => {
      if (confirm("Confirmar retirada deste item?")) {
        this.retirarConserto(item.id);
        this.fecharModal();
      }
    });

    document.getElementById("modal-excluir")?.addEventListener("click", () => {
      if (
        confirm("Tem certeza que deseja excluir este item permanentemente?")
      ) {
        this.excluirItem(item.id);
        this.fecharModal();
      }
    });

    document
      .querySelector(".modal-visualizacao-botao.fechar")
      ?.addEventListener("click", () => {
        this.fecharModal();
      });
  }

  fecharModal() {
    const modal = document.getElementById("visualizarModal");
    if (modal) modal.style.display = "none";

    // Remove o parâmetro ID da URL sem recarregar a página
    if (window.location.search.includes("id=")) {
      const url = new URL(window.location);
      url.searchParams.delete("id");
      window.history.replaceState({}, "", url);
    }
  }
}
