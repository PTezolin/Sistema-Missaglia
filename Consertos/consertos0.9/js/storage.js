const SUPABASE_URL = "SUA_URL_DO_SUPABASE";
const SUPABASE_KEY = "SUA_CHAVE_DO_SUPABASE";

const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

class DataService {
  constructor() {
    this.TABLE_NAME = "consertos";
    this.supabase = supabaseClient;
    this.init();
  }

  init() {
    this.setupConfirmButtonListener();
    this.preencherNumeroOrdem();
  }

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

  setupConfirmButtonListener() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-confirmar")) {
        this.handleFormSubmission();
      }
    });
  }

  async handleFormSubmission() {
    try {
      const dados = this.coletarDadosFormulario();

      if (!this.validarDados(dados)) {
        alert("Preencha todos os campos obrigatórios");
        return;
      }

      await this.salvarDados(dados);

      alert("Cadastro realizado com sucesso!");
      if (window.limparFormulario) {
        window.limparFormulario();
      }
      this.preencherNumeroOrdem();
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar cadastro");
    }
  }

  coletarDadosFormulario() {
    const formType = this.getCurrentFormType();

    const hoje = new Date();
    const dataFormatada = `${String(hoje.getDate()).padStart(2, "0")}/${String(
      hoje.getMonth() + 1
    ).padStart(2, "0")}/${hoje.getFullYear()}`;

    const dados = {
      tipo: formType,
      nome: this.getFieldValue("nome"),
      ordem: this.getFieldValue("ordem"),
      telefone: this.getFieldValue("telefone"),
      data: dataFormatada,
      sexo: this.getRadioValue("sexo") || "F",
      descricao: this.getFieldValue("descricao"),
      valor: this.getFieldValue("valor"),
      pago: this.getCheckboxValue("pago"),
      status: "pendente",
    };

    const servicosSelecionados = Array.from(
      document.querySelectorAll('input[name="servicos"]:checked')
    ).map((checkbox) => checkbox.value);
    dados.servicos = servicosSelecionados.join(", ");

    if (formType === "joia") {
      dados.modelos = this.getFieldValue("modelos-selecionados");
      dados.tamanho = this.getFieldValue("tamanho");
      dados.peso = this.getFieldValue("peso");
    } else {
      dados.marcas = this.getFieldValue("marcas-relogio-selecionadas");
      dados.cores = this.getFieldValue("cores-relogio-selecionadas");
      dados.modelos = this.getFieldValue("modelos-relogio-selecionados");
    }

    return dados;
  }

  getFieldValue(id) {
    const field = document.getElementById(id);
    return field ? field.value.trim() : "";
  }

  getRadioValue(name) {
    const radio = document.querySelector(`input[name="${name}"]:checked`);
    return radio ? radio.value : null;
  }

  getCheckboxValue(id) {
    const checkbox = document.getElementById(id);
    return checkbox ? checkbox.checked : false;
  }

  validarDados(dados) {
    return dados.nome && dados.telefone && dados.data && dados.valor;
  }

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

  getCurrentFormType() {
    const activeButton = document.querySelector(".botao-seletor.ativo");
    return activeButton?.dataset.form || "joia";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.dataService = new DataService();
});
