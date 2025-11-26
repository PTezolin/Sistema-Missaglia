// servicos.js - Sistema unificado de visualização de serviços (Versão Refatorada)
document.addEventListener("DOMContentLoaded", () => {
  new ServicosController();
});

class ServicosController {
  constructor() {
    this.modalFormContainerId = "modal-form-container";
    this.supabase = this.inicializarSupabase();
    this.TABLE_NAME = "consertos";

    this.estado = {
      modo: "ativos",
      filtroTipo: "todos",
      termoBusca: "",
      dadosCompletos: [],
      dadosFiltrados: [],
    };

    this.elementos = this.mapearElementosDOM();
    this.init();
  }

  inicializarSupabase() {
    return window.supabase?.createClient(
      "https://zfivllijxhrhqdwebltq.supabase.co",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8"
    );
  }

  mapearElementosDOM() {
    return {
      tituloPagina: document.getElementById("texto-titulo"),
      contadorItens: document.getElementById("contador-itens"),
      acoesCabecalho: document.getElementById("acoes-cabecalho"),
      campoBusca: document.getElementById("campo-busca"),
      limparBusca: document.getElementById("limpar-busca"),
      filtros: document.querySelectorAll('input[name="filtro-servico"]'),
      mensagemVazia: document.getElementById("mensagem-lista-vazia"),
      iconeVazio: document.getElementById("icone-vazio"),
      textoVazio: document.getElementById("texto-vazio"),
      tabelaContainer: document.getElementById("tabela-container"),
    };
  }

  init() {
    this.carregarParametrosURL();
    this.configurarInterface();
    this.carregarEProcessarDados().then(() => {
      this.verificarIDNaURL();
    });
    this.configurarEventos();
  }

  carregarParametrosURL() {
    const urlParams = new URLSearchParams(window.location.search);
    this.estado.modo =
      urlParams.get("modo") === "retirados" ? "retirados" : "ativos";
    this.estado.filtroTipo = urlParams.get("filtro") || "todos";

    this.elementos.filtros.forEach((filtro) => {
      filtro.checked = filtro.value === this.estado.filtroTipo;
    });
  }

  configurarInterface() {
    const { modo } = this.estado;
    const config =
      modo === "retirados"
        ? {
            titulo: "Serviços Retirados",
            icone: "bx bx-package servicos-vazio-icone",
            texto: "Nenhum item retirado",
            acao: `<a href="servicos.html" class="botao botao--primario">
              <i class='bx bx-arrow-back'></i>
              Ver Serviços Ativos
            </a>`,
          }
        : {
            titulo: "Serviços em Aberto",
            icone: "bx bx-time-five servicos-vazio-icone",
            texto: "Nenhum serviço em aberto",
            acao: `<a href="servicos.html?modo=retirados" class="botao botao--primario">
              <i class='bx bx-check-circle'></i>
              Ver Serviços Retirados
            </a>`,
          };

    this.elementos.tituloPagina.textContent = config.titulo;
    this.elementos.iconeVazio.className = config.icone;
    this.elementos.textoVazio.textContent = config.texto;
    this.elementos.acoesCabecalho.innerHTML = config.acao;
  }

  async carregarEProcessarDados() {
    try {
      if (!this.supabase) throw new Error("Supabase não inicializado");

      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      this.estado.dadosCompletos = data || [];
      this.aplicarFiltros();
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      this.estado.dadosCompletos = [];
      this.aplicarFiltros();
      this.mostrarNotificacao("Erro ao carregar dados", "erro");
    }
  }

  aplicarFiltros() {
    let dadosFiltrados = [...this.estado.dadosCompletos];

    // Filtro por modo
    dadosFiltrados = dadosFiltrados.filter((item) => {
      const status = item.status ? item.status.toLowerCase() : "";
      return this.estado.modo === "retirados"
        ? status.includes("retirado")
        : !status.includes("retirado");
    });

    // Filtro por tipo
    if (this.estado.filtroTipo !== "todos") {
      dadosFiltrados = dadosFiltrados.filter(
        (item) =>
          item.tipo?.toLowerCase() === this.estado.filtroTipo.toLowerCase()
      );
    }

    // Filtro por busca
    if (this.estado.termoBusca) {
      const termo = this.estado.termoBusca.toLowerCase();
      dadosFiltrados = dadosFiltrados.filter(
        (item) =>
          item.nome?.toLowerCase().includes(termo) ||
          item.ordem?.toString().includes(termo) ||
          item.telefone?.includes(termo) ||
          item.status?.toLowerCase().includes(termo)
      );
    }

    this.estado.dadosFiltrados = dadosFiltrados;
    this.renderizarTabela();
    this.atualizarUI();
  }

  renderizarTabela() {
    const { dadosFiltrados } = this.estado;

    if (dadosFiltrados.length === 0) {
      this.elementos.tabelaContainer.innerHTML = "";
      this.elementos.mensagemVazia.style.display = "flex";
      return;
    }

    this.elementos.mensagemVazia.style.display = "none";
    this.elementos.tabelaContainer.innerHTML = this.gerarHTMLTabela();
    this.configurarDropdownsStatus();
    this.configurarBotoesAcao();
  }

  gerarHTMLTabela() {
    const { dadosFiltrados, modo } = this.estado;

    return `
      <div class="tabela-wrapper">
        <table class="tabela-consertos">
          <thead>
            <tr>
              <th>Nº</th>
              <th>Cliente</th>
              <th>Telefone</th>
              <th>Tipo</th>
              ${
                modo === "retirados"
                  ? "<th>Data Retirada</th>"
                  : "<th>Status</th>"
              }
              <th>Data</th>
              <th>Valor</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${dadosFiltrados
              .map((item) => this.gerarLinhaTabela(item))
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  gerarLinhaTabela(item) {
    const { modo } = this.estado;

    return `
      <tr data-id="${item.id}">
        <td>${item.ordem || ""}</td>
        <td>${item.nome || ""}</td>
        <td>${item.telefone || ""}</td>
        <td>
          <span class="tag-tipo tipo-${item.tipo || ""}">
            ${item.tipo === "relogio" ? "Relógio" : "Joia"}
          </span>
        </td>
        ${
          modo === "retirados"
            ? `<td>${item.data_retirada || item.data || ""}</td>`
            : this.renderizarStatusDropdown(item)
        }
        <td>${item.data || ""}</td>
        <td>${this.formatarValorParaExibicao(item.valor)}</td>
        <td class="celula-acoes">
          <div class="acoes-container">
            <button class="acao-btn whatsapp" title="Enviar WhatsApp">
              <i class='bx bxl-whatsapp'></i>
            </button>
            <button class="acao-btn visualizar" title="Visualizar">
              <i class='bx bx-show'></i>
            </button>
            ${modo === "ativos" ? this.gerarBotoesAtivos() : ""}
            <button class="acao-btn deletar" title="Excluir">
              <i class='bx bx-trash'></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  gerarBotoesAtivos() {
    return `
      <button class="acao-btn editar" title="Editar">
        <i class='bx bx-edit'></i>
      </button>
      <button class="acao-btn retirar" title="Retirar">
        <i class='bx bx-check-circle'></i>
      </button>
    `;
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

  formatarValorParaExibicao(valor) {
    if (valor === 0) return "Grátis";
    if (valor === 1) return "A Orçar";
    return valor ? `R$ ${valor.toFixed(2).replace(".", ",")}` : "";
  }

  configurarDropdownsStatus() {
    document.querySelectorAll(".dropdown-status").forEach((dropdown) => {
      const btn = dropdown.querySelector(".status-btn");

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();

        document.querySelectorAll(".dropdown-status").forEach((d) => {
          if (d !== dropdown) d.classList.remove("active");
        });

        dropdown.classList.toggle("active");
      });

      dropdown
        .querySelectorAll(".dropdown-status-content button")
        .forEach((option) => {
          option.addEventListener("click", async (e) => {
            e.stopPropagation();
            await this.atualizarStatus(
              dropdown.closest("tr").dataset.id,
              option.getAttribute("data-status")
            );
          });
        });
    });

    document.addEventListener("click", () => {
      document.querySelectorAll(".dropdown-status").forEach((dropdown) => {
        dropdown.classList.remove("active");
      });
    });
  }

  async atualizarStatus(itemId, novoStatus) {
    try {
      const updateData = {
        status: novoStatus,
        ...(novoStatus === "Retirado" && {
          data_retirada: new Date().toISOString().split("T")[0],
        }),
      };

      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .update(updateData)
        .eq("id", itemId);

      if (error) throw error;

      this.carregarEProcessarDados();
      this.mostrarNotificacao("Status atualizado com sucesso", "sucesso");
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      this.mostrarNotificacao("Erro ao atualizar status", "erro");
    }
  }

  configurarBotoesAcao() {
    this.configurarBotao(".acao-btn.whatsapp", (e) =>
      this.enviarWhatsApp(e.target.closest("tr").dataset.id)
    );

    this.configurarBotao(".acao-btn.visualizar", (e) =>
      this.mostrarModalVisualizacao(e.target.closest("tr").dataset.id)
    );

    this.configurarBotao(".acao-btn.deletar", (e) =>
      this.excluirItem(e.target.closest("tr").dataset.id)
    );

    this.configurarBotao(".acao-btn.editar", (e) =>
      this.editarItem(e.target.closest("tr").dataset.id)
    );

    this.configurarBotao(".acao-btn.retirar", async (e) => {
      if (confirm("Confirmar retirada deste item?")) {
        await this.retirarConserto(e.target.closest("tr").dataset.id);
      }
    });
  }

  configurarBotao(seletor, callback) {
    document.querySelectorAll(seletor).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        callback(e);
      });
    });
  }

  async enviarWhatsApp(id) {
    try {
      const item = this.estado.dadosFiltrados.find((item) => item.id === id);
      if (!item) return;

      const phone = item.telefone.replace(/\D/g, "");
      if (!phone) {
        alert("Número de telefone inválido");
        return;
      }

      const message = this.gerarMensagemWhatsApp(item);
      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/${phone}?text=${encodedMessage}`, "_blank");
    } catch (error) {
      console.error("Erro ao enviar WhatsApp:", error);
      this.mostrarNotificacao(
        "Erro ao preparar mensagem para WhatsApp",
        "erro"
      );
    }
  }

  gerarMensagemWhatsApp(item) {
    return (
      `Olá ${
        item.nome || "Cliente"
      }, aqui está a informação sobre seu serviço:\n\n` +
      `*Nº Ordem:* ${item.ordem || "N/A"}\n` +
      `*Tipo:* ${item.tipo === "relogio" ? "Relógio" : "Joia"}\n` +
      `*Status:* ${item.status || "Pendente"}\n` +
      `*Valor:* ${this.formatarValorParaExibicao(item.valor)}\n` +
      `*Descrição:* ${item.descricao || "Não informada"}\n\n` +
      `Atenciosamente, Missaglia Relojoaria.`
    );
  }

  async excluirItem(id) {
    try {
      const confirmacao = confirm(
        "Deseja realmente excluir este item permanentemente?"
      );
      if (!confirmacao) return;

      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .delete()
        .eq("id", id);

      if (error) throw error;

      this.estado.dadosCompletos = this.estado.dadosCompletos.filter(
        (item) => item.id !== id
      );
      this.aplicarFiltros();
      this.mostrarNotificacao("Item excluído com sucesso", "sucesso");
    } catch (error) {
      console.error("Erro ao excluir item:", error);
      this.mostrarNotificacao("Erro ao excluir o item", "erro");
    }
  }

  async editarItem(id) {
    try {
      const item = await this.buscarItemCompleto(id);
      if (!item) {
        this.mostrarNotificacao("Item não encontrado", "erro");
        return;
      }

      await this.mostrarModalVisualizacao(id);
      this.configurarModalParaEdicao(item);
    } catch (error) {
      console.error("Erro ao editar item:", error);
      this.mostrarNotificacao("Erro ao abrir editor", "erro");
    }
  }

  configurarModalParaEdicao(item) {
    const modal = document.getElementById("visualizarModal");
    if (!modal) return;

    // Habilita campos para edição
    modal.querySelectorAll("input, textarea, select").forEach((el) => {
      el.readOnly = false;
      el.disabled = false;
      el.style.backgroundColor = "#fff";
      el.style.borderColor = "#bdc3c7";
    });

    // Altera o título
    const titulo = modal.querySelector("h3");
    if (titulo) {
      titulo.innerHTML = `Editando Serviço <span id="modal-ordem">#${
        item.ordem || ""
      }</span>`;
    }

    // Configura botão de salvar
    this.adicionarBotaoSalvar(modal, item.id);
  }

  adicionarBotaoSalvar(modal, itemId) {
    const footer = modal.querySelector(".modal-visualizacao-footer");
    if (!footer) return;

    const existingSaveBtn = footer.querySelector(".salvar");
    if (existingSaveBtn) existingSaveBtn.remove();

    const salvarBtn = document.createElement("button");
    salvarBtn.className = "botao botao--sucesso salvar";
    salvarBtn.innerHTML = '<i class="bx bx-save"></i> Salvar';
    salvarBtn.addEventListener("click", () => this.salvarEdicao(itemId));

    const fecharBtn = footer.querySelector(".fechar");
    footer.insertBefore(salvarBtn, fecharBtn);
  }

  async salvarEdicao(id) {
    try {
      const dadosAtualizados = this.coletarDadosDoModal();
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .update(dadosAtualizados)
        .eq("id", id);

      if (error) throw error;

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

    return {
      tipo: formType,
      status: "pendente",
      nome:
        document.querySelector("#modal-form-container #nome")?.value.trim() ||
        "",
      ordem:
        document.querySelector("#modal-form-container #ordem")?.value.trim() ||
        "",
      telefone:
        document
          .querySelector("#modal-form-container #telefone")
          ?.value.trim() || "",
      data:
        document.querySelector("#modal-form-container #data")?.value.trim() ||
        "",
      sexo:
        document.querySelector(
          '#modal-form-container input[name="sexo"]:checked'
        )?.value || "F",
      descricao:
        document
          .querySelector("#modal-form-container #descricao")
          ?.value.trim() || "",
      valor: this.extrairValorNumerico("#modal-form-container #valor"),
    };
  }

  extrairValorNumerico(seletor) {
    const valorInput = document.querySelector(seletor);
    if (!valorInput) return 0;

    const valorNumerico = parseFloat(
      valorInput.value.replace(/[^\d,]/g, "").replace(",", ".")
    );
    return isNaN(valorNumerico) ? 0 : valorNumerico;
  }

  async retirarConserto(id) {
    try {
      const dataAtual = new Date().toISOString().split("T")[0];
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .update({
          status: "Retirado",
          data_retirada: dataAtual,
        })
        .eq("id", id);

      if (error) throw error;

      this.carregarEProcessarDados();
      this.mostrarNotificacao("Item retirado com sucesso", "sucesso");
    } catch (error) {
      console.error("Erro ao retirar:", error);
      this.mostrarNotificacao("Erro ao retirar item", "erro");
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
    const { dadosFiltrados } = this.estado;
    this.elementos.contadorItens.textContent = `${dadosFiltrados.length} ${
      dadosFiltrados.length === 1 ? "item" : "itens"
    }`;

    this.elementos.limparBusca.hidden = !this.estado.termoBusca;
  }

  configurarEventos() {
    // Busca
    this.elementos.campoBusca.addEventListener(
      "input",
      this.debounce(() => {
        this.estado.termoBusca = this.elementos.campoBusca.value;
        this.aplicarFiltros();
      }, 300)
    );

    // Limpar busca
    this.elementos.limparBusca.addEventListener("click", () => {
      this.elementos.campoBusca.value = "";
      this.estado.termoBusca = "";
      this.aplicarFiltros();
    });

    // Filtros
    this.elementos.filtros.forEach((filtro) => {
      filtro.addEventListener("change", () => {
        this.estado.filtroTipo = filtro.value;
        this.aplicarFiltros();
      });
    });
  }

  // Métodos auxiliares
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

  verificarIDNaURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");
    if (id) this.mostrarModalVisualizacao(id);
  }

  async mostrarModalVisualizacao(id) {
    try {
      this.mostrarModalCarregando();
      let item =
        this.estado.dadosCompletos.find((item) => item.id === id) ||
        (await this.buscarItemCompleto(id));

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

    this.configurarEventosFecharModal(modal);
  }

  configurarEventosFecharModal(modal) {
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

    this.atualizarCabecalhoModal(item);
    await this.carregarFormularioNoModal(item.tipo || "relogio");
    this.preencherDadosFormulario(item);
    this.configurarBotoesModal(item);
  }

  atualizarCabecalhoModal(item) {
    const ordemElement = document.getElementById("modal-ordem");
    if (ordemElement)
      ordemElement.textContent = item.ordem ? `#${item.ordem}` : "";
  }

  async carregarFormularioNoModal(tipo) {
    const formContainer = document.getElementById(this.modalFormContainerId);
    if (!formContainer) return;

    formContainer.innerHTML = "";
    const formContent = document.createElement("div");
    formContent.className = "formulario-conteudo";
    formContainer.appendChild(formContent);

    // Carrega HTML base
    if (window.FormTemplates?.base) {
      formContent.innerHTML = window.FormTemplates.base;
    } else {
      formContent.innerHTML = this.getFormularioBaseHTML();
    }

    // Injeta campos específicos
    this.injetarCamposEspecificos(formContent, tipo);
    this.desabilitarInteracaoFormulario(formContent);
  }

  injetarCamposEspecificos(container, tipo) {
    const containerMeio = container.querySelector("#campos-meio-formulario");
    const checkboxesContainer = container.querySelector(
      "#checkboxes-especificos"
    );

    if (containerMeio && window.FormTemplates?.[tipo]) {
      containerMeio.innerHTML = window.FormTemplates[tipo].campos;
    }

    if (checkboxesContainer && window.FormTemplates?.[tipo]) {
      checkboxesContainer.innerHTML = window.FormTemplates[tipo].servicos;
    }
  }

  preencherDadosFormulario(item) {
    // Campos básicos
    ["nome", "ordem", "telefone", "data", "descricao"].forEach((campo) => {
      this.preencherCampo(campo, item[campo]);
    });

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

    // Serviços
    if (item.servicos?.length > 0) {
      item.servicos.forEach((s) => {
        const checkbox = document.querySelector(
          `input[name="servicos"][value="${s}"]`
        );
        if (checkbox) checkbox.checked = true;
      });
    }

    // Fotos
    if (item.fotos?.length > 0) {
      this.adicionarGaleriaFotos(item.fotos);
    }
  }

  preencherCampo(id, valor) {
    const campo = document.getElementById(id);
    if (campo) campo.value = valor || "";
  }

  desabilitarInteracaoFormulario(container) {
    container.querySelectorAll("input, textarea, select").forEach((el) => {
      el.readOnly = true;
      el.disabled = true;
    });

    ["botao-confirmar", "botao-foto", "botao-calendario"].forEach(
      (className) => {
        container.querySelector(`.${className}`)?.remove();
      }
    );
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
        } do conserto" onerror="this.style.display='none'">
          </div>
        `
      )
      .join("");

    formContainer.appendChild(galeria);
  }

  configurarBotoesModal(item) {
    const configBotoes = [
      { id: "modal-whatsapp", callback: () => this.enviarWhatsApp(item.id) },
      { id: "modal-imprimir", callback: () => this.imprimirItem(item) },
      { id: "modal-editar", callback: () => this.editarItem(item.id) },
      { id: "modal-retirar", callback: () => this.confirmarRetirada(item.id) },
      { id: "modal-excluir", callback: () => this.confirmarExclusao(item.id) },
    ];

    configBotoes.forEach(({ id, callback }) => {
      document.getElementById(id)?.addEventListener("click", callback);
    });

    document
      .querySelector(".modal-visualizacao-botao.fechar")
      ?.addEventListener("click", () => {
        this.fecharModal();
      });
  }

  imprimirItem(item) {
    if (window.impressaoService) {
      window.impressaoService.processarImpressaoAutomatica(item);
    } else {
      this.mostrarNotificacao("Serviço de impressão não disponível", "erro");
    }
  }

  confirmarRetirada(id) {
    if (confirm("Confirmar retirada deste item?")) {
      this.retirarConserto(id);
      this.fecharModal();
    }
  }

  confirmarExclusao(id) {
    if (confirm("Tem certeza que deseja excluir este item permanentemente?")) {
      this.excluirItem(id);
      this.fecharModal();
    }
  }

  fecharModal() {
    const modal = document.getElementById("visualizarModal");
    if (modal) modal.style.display = "none";

    // Remove o parâmetro ID da URL
    if (window.location.search.includes("id=")) {
      const url = new URL(window.location);
      url.searchParams.delete("id");
      window.history.replaceState({}, "", url);
    }
  }

  // Fallback templates
  getFormularioBaseHTML() {
    return `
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

      <div id="campos-meio-formulario"></div>

      <div class="linha-formulario">
        <div class="grupo-formulario largura-total">
          <label for="descricao">Descrição:</label>
          <textarea id="descricao" class="textarea-fixo" name="descricao"></textarea>
        </div>
      </div>

      <div class="linha-formulario ultima-linha">
        <div class="grupo-formulario grupo-valor">
          <label for="valor">Valor:</label>
          <input type="text" id="valor" class="entrada-formulario entrada-valor">
        </div>

        <div id="checkboxes-especificos" class="grupo-formulario grupo-materiais"></div>
      </div>
    `;
  }
}
