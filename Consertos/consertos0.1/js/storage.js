// Configuração inicial do cliente Supabase
window.supabaseClient = supabase.createClient(
  "https://zsrdebfmmulvxojfvhuw.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcmRlYmZtbXVsdnhvamZ2aHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyNzg3OTYsImV4cCI6MjA2ODg1NDc5Nn0.8__EDLbvtTJgbI1tp6CCC_A_4fvkv19MlNB9jgRH6_0"
);

/**
 * Classe principal para gerenciamento de dados dos consertos
 * Versão refatorada para integração com Supabase
 */
class DataService {
  constructor() {
    // Configurações básicas
    this.TABLE_NAME = "consertos"; // Nome da tabela no Supabase
    this.MAX_PHOTOS = 3; // Limite máximo de fotos por conserto
    this.PREVIEW_DURATION = 5000; // Tempo que o preview fica visível (5 segundos)

    // Conexão com o Supabase
    this.supabase = window.supabaseClient;

    // Estado do formulário
    this.currentFormType = "joia"; // Tipo padrão (relogio/joia)
    this.isEditMode = false; // Modo de edição ativo?
    this.currentEditId = null; // ID do item sendo editado

    // Inicializa os listeners
    this.init();
  }

  /**
   * Inicialização do serviço
   */
  init() {
    this.setupConfirmButtonListener();
  }

  // ======================================================================
  // CONTROLE DO FORMULÁRIO
  // ======================================================================

  async getNextOrderNumber(tipo) {
    try {
      // Busca o último número de ordem para o tipo especificado
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("ordem")
        .eq("tipo", tipo)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;

      // Se não houver registros, começa com 1
      if (!data || data.length === 0) return 1;

      // Pega o último número e incrementa
      const lastOrder = parseInt(data[0].ordem) || 0;
      return lastOrder + 1;
    } catch (error) {
      console.error("Erro ao buscar último número de ordem:", error);
      return 1; // Fallback para 1 em caso de erro
    }
  }

  async preencherNumeroOrdem() {
    try {
      const tipo = this.getCurrentFormType();
      const proximoNumero = await this.getNextOrderNumber(tipo);
      const campoOrdem = document.getElementById("ordem");

      if (campoOrdem) {
        campoOrdem.value = proximoNumero;
        campoOrdem.placeholder = proximoNumero;
      }
    } catch (error) {
      console.error("Erro ao gerar número de ordem:", error);
      const campoOrdem = document.getElementById("ordem");
      if (campoOrdem) {
        campoOrdem.placeholder = "Erro ao gerar";
      }
    }
  }

  // Modifique o método init() para chamar a pré-geração
  init() {
    this.setupConfirmButtonListener();
    this.preencherNumeroOrdem(); // Adicione esta linha

    // Observe mudanças no tipo de formulário
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-seletor")) {
        this.preencherNumeroOrdem();
      }
    });
  }

  /**
   * Configura o listener para o botão de confirmação
   */
  setupConfirmButtonListener() {
    // Usa event delegation para funcionar com elementos dinâmicos
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-confirmar")) {
        this.handleFormSubmission();
      }
    });
  }

  /**
   * Manipula o envio do formulário
   */
  async handleFormSubmission() {
    try {
      // 1. Coleta os dados do formulário
      const dados = this.coletarDadosFormulario();
      console.log("Dados coletados:", dados);

      // 2. Valida os campos obrigatórios
      if (!this.validarDados(dados)) {
        console.log("Validação falhou");
        return;
      }

      // 3. Salva no Supabase
      const dadosSalvos = await this.salvarDados(dados);
      console.log("Dados salvos com sucesso:", dadosSalvos);

      // 4. Mostra feedback visual
      this.mostrarPreviewDados(dadosSalvos);

      // 5. Limpa o formulário para novo cadastro
      this.limparFormulario();

      // 6. Recarrega o formulário se necessário
      document.querySelector(".botao-seletor.ativo")?.click();
    } catch (error) {
      console.error("Erro completo no envio:", {
        error: error,
        message: error.message,
        stack: error.stack,
      });
      alert(
        "Erro ao salvar: " +
          (error.message || "Verifique o console para detalhes")
      );
    }
  }

  // ======================================================================
  // COLETA DE DADOS
  // ======================================================================

  /**
   * Coleta todos os dados do formulário ativo
   * @returns {Object} Dados formatados do conserto
   */
  coletarDadosFormulario() {
    const formType = this.getCurrentFormType();
    const dados = {
      tipo: formType,
      fotos: window.fotosNoFormulario || [], // Fotos do modal
      status: "pendente", // Status padrão
    };

    // Campos comuns a relógios e joias
    this.coletarCamposComuns(dados);

    // Campos específicos por tipo
    if (formType === "relogio") {
      this.coletarDadosRelogio(dados);
    } else {
      this.coletarDadosJoia(dados);
    }

    // Serviços selecionados
    dados.servicos = this.getCheckedValues("servicos");

    return dados;
  }

  /**
   * Coleta campos comuns a todos os tipos de conserto
   * @param {Object} dados - Objeto onde os dados serão armazenados
   */
  coletarCamposComuns(dados) {
    // Informações básicas do cliente
    dados.nome = document.getElementById("nome")?.value.trim() || "";
    dados.ordem = document.getElementById("ordem")?.value.trim() || "";
    dados.telefone = document.getElementById("telefone")?.value.trim() || "";
    dados.data = document.getElementById("data")?.value.trim() || "";
    dados.sexo =
      document.querySelector('input[name="sexo"]:checked')?.value || "F";
    dados.descricao = document.getElementById("descricao")?.value.trim() || "";
    dados.pago = document.getElementById("pago")?.checked || false;

    // Formata o valor monetário
    const valorInput = document.getElementById("valor");
    if (valorInput) {
      // Verifica se é um dos valores especiais (0 ou 1)
      if (valorInput.value.includes("(Grátis)")) {
        dados.valor = 0;
      } else if (valorInput.value.includes("(A Orçar)")) {
        dados.valor = 1;
      } else {
        // Processa valores normais
        const valorNumerico = parseFloat(
          valorInput.value.replace(/[^\d,]/g, "").replace(",", ".")
        );
        dados.valor = isNaN(valorNumerico) ? null : valorNumerico;
      }
    }
  }

  /**
   * Coleta dados específicos de relógios
   * @param {Object} dados - Objeto onde os dados serão armazenados
   */
  coletarDadosRelogio(dados) {
    try {
      // Características do relógio
      dados.marcas = this.getSelectedValues("marcas-relogio-selecionadas");
      dados.cores = this.getSelectedValues("cores-relogio-selecionadas");
      dados.modelos = this.getSelectedValues("modelos-relogio-selecionados");
    } catch (error) {
      console.error("Erro ao coletar dados de relógio:", error);
      // Define valores padrão em caso de erro
      dados.marcas = [];
      dados.cores = [];
      dados.modelos = [];
    }
  }

  /**
   * Coleta dados específicos de joias
   * @param {Object} dados - Objeto onde os dados serão armazenados
   */
  coletarDadosJoia(dados) {
    // Características da joia
    dados.modelo = this.getSelectedValues("modelos-selecionados");
    dados.tamanho = document.getElementById("tamanho")?.value.trim() || "";
    dados.peso = document.getElementById("peso")?.value.trim() || "";
  }

  // ======================================================================
  // MÉTODOS AUXILIARES PARA COLETA DE DADOS
  // ======================================================================

  /**
   * Obtém valores selecionados em inputs multiselect
   * @param {string} hiddenInputId - ID do input hidden que armazena os valores
   * @returns {Array} Lista de valores selecionados
   */
  getSelectedValues(hiddenInputId) {
    const hiddenInput = document.getElementById(hiddenInputId);
    if (!hiddenInput) {
      console.error(`Elemento não encontrado: ${hiddenInputId}`);
      return [];
    }
    return hiddenInput.value.split(",").filter(Boolean);
  }

  /**
   * Obtém valores de checkboxes marcados
   * @param {string} name - Nome do grupo de checkboxes
   * @returns {Array} Lista de valores selecionados
   */
  getCheckedValues(name) {
    return Array.from(
      document.querySelectorAll(`input[name="${name}"]:checked`)
    ).map((el) => el.value);
  }

  /**
   * Obtém o tipo de formulário ativo (relogio/joia)
   * @returns {string} Tipo do formulário ativo
   */
  getCurrentFormType() {
    const activeButton = document.querySelector(".botao-seletor.ativo");
    return activeButton?.dataset.form || "relogio";
  }

  // ======================================================================
  // VALIDAÇÃO DE DADOS
  // ======================================================================

  /**
   * Valida os dados do formulário
   * @param {Object} dados - Dados coletados do formulário
   * @returns {boolean} True se válido, False se inválido
   */
  validarDados(dados) {
    const form =
      document.querySelector(".formulario-conteudo") ||
      document.querySelector("form");
    let valido = true;

    // Verifica todos os campos obrigatórios
    const campos = form.querySelectorAll("input[required], textarea[required]");
    campos.forEach((input) => {
      const campoValido = validarCampo(input);
      if (!campoValido) {
        valido = false;
        exibirErro(input, false);

        // Rola até o primeiro campo inválido
        if (valido === false) {
          input.closest(".grupo-formulario").scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }
    });

    return valido;
  }

  // ======================================================================
  // INTEGRAÇÃO COM SUPABASE
  // ======================================================================

  /**
   * Formata os dados do formulário para o padrão do Supabase
   * @param {Object} dadosForm - Dados coletados do formulário
   * @returns {Object} Dados formatados para o Supabase
   */
  formatarDadosParaSupabase(dadosForm) {
    // Dados básicos comuns a todos os consertos
    const baseData = {
      tipo: dadosForm.tipo,
      nome: dadosForm.nome,
      ordem: dadosForm.ordem,
      telefone: dadosForm.telefone,
      data: dadosForm.data,
      sexo: dadosForm.sexo,
      descricao: dadosForm.descricao,
      valor: dadosForm.valor, // Já vem formatado corretamente
      status: dadosForm.status || "pendente",
      servicos: dadosForm.servicos || [],
      fotos: dadosForm.fotos || [],
      pago: dadosForm.pago || false,
    };

    // Dados específicos para relógios
    if (dadosForm.tipo === "relogio") {
      return {
        ...baseData,
        marcas_relogio: dadosForm.marcas,
        cores_relogio: dadosForm.cores,
        modelos_relogio: dadosForm.modelos,
        modelos_joia: null,
        tamanho_joia: null,
        peso_joia: null,
      };
    }
    // Dados específicos para joias
    else {
      return {
        ...baseData,
        marcas_relogio: null,
        cores_relogio: null,
        modelos_relogio: null,
        modelos_joia: dadosForm.modelo,
        tamanho_joia: dadosForm.tamanho,
        peso_joia: dadosForm.peso,
      };
    }
  }

  /**
   * Salva os dados no Supabase
   * @param {Object} dadosForm - Dados coletados do formulário
   * @returns {Promise<Object>} Dados salvos no Supabase
   */
  async salvarDados(dadosForm) {
    try {
      // Validação extra para o valor
      if (dadosForm.valor === null || dadosForm.valor === undefined) {
        throw new Error("Valor inválido ou não informado");
      }

      // Gera o número de ordem antes de salvar
      if (!this.isEditMode) {
        dadosForm.ordem = (
          await this.getNextOrderNumber(dadosForm.tipo)
        ).toString();
      }

      // Restante do método permanece igual
      const dadosSupabase = this.formatarDadosParaSupabase(dadosForm);
      dadosSupabase.id = this.isEditMode ? this.currentEditId : this.gerarId();

      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .upsert([dadosSupabase])
        .select();

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error("Erro ao salvar no Supabase:", error);
      throw new Error(
        "Falha ao salvar os dados. Verifique os valores informados."
      );
    }
  }

  /**
   * Carrega todos os consertos do Supabase
   * @returns {Promise<Array>} Lista de consertos ordenados por data
   */
  async carregarTodosDados() {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      return [];
    }
  }

  /**
   * Busca um conserto específico por ID
   * @param {string} id - ID do conserto
   * @returns {Promise<Object|null>} Dados do conserto ou null se não encontrado
   */
  async buscarPorId(id) {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Erro ao buscar conserto:", error);
      return null;
    }
  }

  /**
   * Exclui um conserto do Supabase
   * @param {string} id - ID do conserto a ser excluído
   * @returns {Promise<boolean>} True se excluído com sucesso
   */
  async excluirRegistro(id) {
    try {
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .delete()
        .eq("id", id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao excluir conserto:", error);
      return false;
    }
  }

  /**
   * Gera um ID único para novos registros
   * @returns {string} ID único baseado em timestamp
   */
  gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // ======================================================================
  // FEEDBACK VISUAL E LIMPEZA
  // ======================================================================

  /**
   * Mostra um preview dos dados salvos
   * @param {Object} dados - Dados do conserto salvo
   */
  mostrarPreviewDados(dados) {
    if (document.querySelector(".preview-dados")) return;

    // Verifica se os dados são válidos
    if (!dados || dados.valor === undefined) {
      console.error("Dados inválidos para preview:", dados);
      return;
    }

    let valorFormatado;
    if (dados.valor === 0) {
      valorFormatado = "Grátis";
    } else if (dados.valor === 1) {
      valorFormatado = "A Orçar";
    } else {
      valorFormatado = dados.valor?.toFixed?.(2)?.replace(".", ",") || "0,00";
      valorFormatado = `R$ ${valorFormatado}`;
    }

    // Cria o elemento de preview
    const preview = document.createElement("div");
    preview.className = "preview-dados";

    // Estilos do preview
    Object.assign(preview.style, {
      position: "fixed",
      bottom: "22px",
      right: "22px",
      width: "350px",
      padding: "15px",
      backgroundColor: "#fff",
      borderRadius: "8px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      zIndex: "1000",
      transition: "all 0.3s ease",
      borderLeft: "4px solid var(--cor-destaque)",
    });

    // Conteúdo do preview
    preview.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <h4 style="margin: 0; color: var(--cor-destaque);">Cadastro realizado!</h4>
                <button class="fechar-preview" style="background: none; border: none; font-size: 18px; cursor: pointer;">×</button>
            </div>
            
            <div style="margin-bottom: 10px;">
                <p style="margin: 5px 0;"><strong>Cliente:</strong> ${
                  dados.nome || "Não informado"
                }</p>
                <p style="margin: 5px 0;"><strong>Ordem:</strong> ${
                  dados.ordem || "Não informado"
                }</p>
                <p style="margin: 5px 0;"><strong>Telefone:</strong> ${
                  dados.telefone || "Não informado"
                }</p>
                <p style="margin: 5px 0;"><strong>Data:</strong> ${
                  dados.data || "Não informada"
                }</p>
                <p style="margin: 5px 0;"><strong>Valor:</strong> R$ ${valorFormatado}</p>
            </div>
            
            ${
              dados.fotos?.length > 0
                ? `
                <div style="margin-top: 10px;">
                    <img src="${dados.fotos[0].url}" alt="Preview" style="width: 50%; border-radius: 4px; border: 1px solid #eee;">
                </div>
            `
                : ""
            }
        `;

    // Adiciona ao DOM
    document.body.appendChild(preview);

    // Configura o botão de fechar
    preview.querySelector(".fechar-preview").addEventListener("click", () => {
      preview.remove();
    });

    // Remove automaticamente após o tempo definido
    setTimeout(() => {
      if (document.body.contains(preview)) {
        preview.style.opacity = "0";
        setTimeout(() => preview.remove(), 3000);
      }
    }, this.PREVIEW_DURATION);
  }

  /**
   * Limpa todos os campos do formulário
   */
  limparFormulario() {
    // Limpa campos comuns
    document.getElementById("ordem").value = "";
    document.getElementById("ordem").placeholder = "Carregando...";
    document.getElementById("nome").value = "";
    document.getElementById("telefone").value = "";
    document.getElementById("data").value = this.formatarDataAtual();
    document.getElementById("descricao").value = "";
    document.getElementById("valor").value = "";

    // Limpa campos específicos baseados no tipo atual
    if (this.currentFormType === "relogio") {
      this.limparMultiselectSeExistir("marca-relogio-multiselect");
      this.limparMultiselectSeExistir("cor-relogio-multiselect");
      this.limparMultiselectSeExistir("modelo-relogio-multiselect");
    } else {
      this.limparMultiselectSeExistir("modelo-multiselect");
      const tamanhoInput = document.getElementById("tamanho");
      const pesoInput = document.getElementById("peso");
      if (tamanhoInput) tamanhoInput.value = "";
      if (pesoInput) pesoInput.value = "";
    }

    // Limpa serviços selecionados
    document.querySelectorAll('input[name="servicos"]').forEach((cb) => {
      cb.checked = false;
    });

    // Limpa fotos
    window.fotosNoFormulario = [];

    // Pré-gera o próximo número
    this.preencherNumeroOrdem();
  }

  limparMultiselectSeExistir(containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.log(
        `Multiselect ${containerId} não encontrado - ignorando limpeza`
      );
      return;
    }

    const tagsContainer = container.querySelector(".tags-container");
    const hiddenInput = container.querySelector('input[type="hidden"]');

    if (tagsContainer) tagsContainer.innerHTML = "";
    if (hiddenInput) hiddenInput.value = "";

    container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = false;
    });
  }

  /**
   * Limpa um componente multiselect específico
   * @param {string} containerId - ID do container do multiselect
   */
  limparMultiselect(containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.warn(`Container não encontrado: ${containerId}`);
      return;
    }

    const tagsContainer = container.querySelector(".tags-container");
    const hiddenInput = container.querySelector('input[type="hidden"]');

    if (tagsContainer) tagsContainer.innerHTML = "";
    if (hiddenInput) hiddenInput.value = "";

    // Desmarca todos os checkboxes
    container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = false;
    });
  }

  /**
   * Formata a data atual no padrão DD/MM/AAAA
   * @returns {string} Data formatada
   */
  formatarDataAtual() {
    const data = new Date();
    const dia = String(data.getDate()).padStart(2, "0");
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
  }
}

// Inicializa o serviço quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  new DataService();
});
