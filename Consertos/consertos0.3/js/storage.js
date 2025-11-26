/**
 * Gerenciamento de dados com Supabase
 * Configure suas credenciais do Supabase abaixo
 */

// Configuração do Supabase - SUBSTITUA COM SUAS CREDENCIAIS
const SUPABASE_URL = "SUA_URL_DO_SUPABASE";
const SUPABASE_KEY = "SUA_CHAVE_DO_SUPABASE";

// Inicializa cliente Supabase
const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

/**
 * Classe para gerenciar dados de consertos
 */
class DataService {
  constructor() {
    this.TABLE_NAME = "consertos";
    this.supabase = supabaseClient;
    this.currentFormType = "joia";
    this.init();
  }

  init() {
    this.setupConfirmButtonListener();
    this.preencherNumeroOrdem();
  }

  /**
   * Busca próximo número de ordem
   */
  async getNextOrderNumber(tipo) {
    if (!this.supabase) {
      console.warn("Supabase não configurado");
      return 1;
    }

    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("ordem")
        .eq("tipo", tipo)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;

      if (!data || data.length === 0) return 1;

      const lastOrder = parseInt(data[0].ordem) || 0;
      return lastOrder + 1;
    } catch (error) {
      console.error("Erro ao buscar ordem:", error);
      return 1;
    }
  }

  /**
   * Preenche campo de número de ordem
   */
  async preencherNumeroOrdem() {
    try {
      const tipo = this.getCurrentFormType();
      const proximoNumero = await this.getNextOrderNumber(tipo);
      const campoOrdem = document.getElementById("ordem");

      if (campoOrdem) {
        campoOrdem.value = proximoNumero;
      }
    } catch (error) {
      console.error("Erro ao gerar número:", error);
    }
  }

  /**
   * Configura listener do botão confirmar
   */
  setupConfirmButtonListener() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-confirmar")) {
        this.handleFormSubmission();
      }
    });
  }

  /**
   * Manipula envio do formulário
   */
  async handleFormSubmission() {
    try {
      const dados = this.coletarDadosFormulario();

      if (!this.validarDados(dados)) {
        alert("Preencha todos os campos obrigatórios");
        return;
      }

      await this.salvarDados(dados);

      alert("Cadastro realizado com sucesso!");
      limparFormulario();
      this.preencherNumeroOrdem();
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar cadastro");
    }
  }

  /**
   * Coleta dados do formulário
   */
  coletarDadosFormulario() {
    const formType = this.getCurrentFormType();

    // Obtém data automaticamente (dia atual)
    const hoje = new Date();
    const dataFormatada = `${String(hoje.getDate()).padStart(2, "0")}/${String(
      hoje.getMonth() + 1
    ).padStart(2, "0")}/${hoje.getFullYear()}`;

    const dados = {
      tipo: formType,
      nome: document.getElementById("nome")?.value.trim() || "",
      ordem: document.getElementById("ordem")?.value.trim() || "",
      telefone: document.getElementById("telefone")?.value.trim() || "",
      data: dataFormatada, // Data automática
      sexo: document.querySelector('input[name="sexo"]:checked')?.value || "F",
      descricao: document.getElementById("descricao")?.value.trim() || "",
      valor: document.getElementById("valor")?.value.trim() || "",
      pago: document.getElementById("pago")?.checked || false,
      status: "pendente",
    };

    // Coletar serviços selecionados (checkboxes)
    const servicosSelecionados = Array.from(
      document.querySelectorAll('input[name="servicos"]:checked')
    ).map((checkbox) => checkbox.value);
    dados.servicos = servicosSelecionados.join(", ");

    // Campos específicos por tipo
    if (formType === "joia") {
      // Multiselect de modelos
      dados.modelos =
        document.getElementById("modelos-selecionados")?.value || "";
      dados.tamanho = document.getElementById("tamanho")?.value.trim() || "";
      dados.peso = document.getElementById("peso")?.value.trim() || "";
    } else {
      // Multiselects de relógio
      dados.marcas =
        document.getElementById("marcas-relogio-selecionadas")?.value || "";
      dados.cores =
        document.getElementById("cores-relogio-selecionadas")?.value || "";
      dados.modelos =
        document.getElementById("modelos-relogio-selecionados")?.value || "";
    }

    return dados;
  }

  /**
   * Valida dados do formulário
   */
  validarDados(dados) {
    return dados.nome && dados.telefone && dados.data && dados.valor;
  }

  /**
   * Salva dados no Supabase
   */
  async salvarDados(dados) {
    if (!this.supabase) {
      console.warn("Supabase não configurado - dados:", dados);
      return dados;
    }

    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .insert([dados])
        .select();

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error("Erro ao salvar no Supabase:", error);
      throw error;
    }
  }

  /**
   * Obtém tipo de formulário ativo
   */
  getCurrentFormType() {
    const activeButton = document.querySelector(".botao-seletor.ativo");
    return activeButton?.dataset.form || "joia";
  }
}

// Inicializa quando DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  window.dataService = new DataService();
});
