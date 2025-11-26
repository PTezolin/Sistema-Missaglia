// ============= STORAGE SERVICE COM DETECÇÃO DE DISPOSITIVO =============
// Sistema inteligente que diferencia cadastro mobile e desktop para impressão

const SUPABASE_URL = "https://zfivllijxhrhqdwebltq.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8";
const STORAGE_BUCKET = "Conserto-Missaglia";

const supabaseClient = window.supabase?.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

class DataService {
  constructor() {
    this.TABLE_NAME = "consertos";
    this.TABLE_CLIENTES = "clientes";
    this.supabase = supabaseClient;
    this.fotosUpload = [];
    this.salvandoDados = false;

    this.init();
  }

  init() {
    this.setupConfirmButtonListener();
    this.setupPhotoHandlers();
    this.preencherNumeroOrdem();
  }

  setupConfirmButtonListener() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-confirmar")) {
        e.preventDefault();
        e.stopPropagation();
        this.handleFormSubmission();
      }
    });
  }

  setupPhotoHandlers() {
    document.addEventListener("fotosConfirmadas", (e) => {
      if (e.detail?.fotos) {
        this.processarFotos(e.detail.fotos);
      }
    });

    const checkPhotos = setInterval(() => {
      if (window.fotosNoFormulario?.length > 0) {
        const fotos = [...window.fotosNoFormulario];
        window.fotosNoFormulario = [];
        this.processarFotos(fotos);
      }
    }, 500);

    setTimeout(() => clearInterval(checkPhotos), 30000);
  }

  async processarFotos(fotos) {
    if (!fotos?.length) return;

    console.log("📸 Processando fotos:", fotos.length);

    for (const foto of fotos) {
      try {
        const blob = await fetch(foto.url).then((res) => res.blob());
        const nomeArquivo = `${Date.now()}_${Math.random()
          .toString(36)
          .substring(2)}.${foto.name.split(".").pop()}`;
        const caminho = `uploads/${nomeArquivo}`;

        const { error } = await this.supabase.storage
          .from(STORAGE_BUCKET)
          .upload(caminho, blob, {
            contentType: foto.type,
            cacheControl: "3600",
            upsert: false,
          });

        if (error) throw error;

        const { data: urlData } = this.supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(caminho);

        this.fotosUpload.push({
          url: urlData.publicUrl,
          caminho: caminho,
          nome: foto.name,
          tamanho: foto.size,
          tipo: foto.type,
          dataUpload: new Date().toISOString(),
        });

        console.log("✅ Foto enviada:", foto.name);
      } catch (erro) {
        console.error("❌ Erro ao processar foto:", foto.name, erro);
      }
    }
  }

  async getNextOrderNumber(tipo) {
    if (!this.supabase) return 1;

    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("ordem")
        .eq("tipo", tipo)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;
      if (!data?.length) return 1;

      return parseInt(data[0].ordem) + 1 || 1;
    } catch (error) {
      console.error("❌ Erro ao buscar ordem:", error);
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
      console.error("❌ Erro ao gerar número:", error);
    }
  }

  async handleFormSubmission() {
    if (this.salvandoDados) {
      console.log("⚠️ Salvamento em andamento...");
      return;
    }

    try {
      this.salvandoDados = true;
      this.updateButtonState(true);

      const dados = this.coletarDadosFormulario();

      if (!this.validarDados(dados)) {
        alert("Preencha todos os campos obrigatórios");
        return;
      }

      console.log("💾 Salvando dados...");

      // Detecta dispositivo e define status de impressão
      const isMobile = window.deviceDetector?.isMobileDevice() || false;
      dados.status_impressao = isMobile ? "pendente" : "impresso";
      dados.dispositivo_cadastro = isMobile ? "mobile" : "desktop";

      console.log(`📱 Dispositivo: ${isMobile ? "Mobile" : "Desktop"}`);
      console.log(`🖨️ Status impressão: ${dados.status_impressao}`);

      await this.salvarOuAtualizarCliente(dados.nome, dados.telefone);
      const consertoSalvo = await this.salvarConserto(dados);

      alert("✅ Cadastro realizado com sucesso!");

      // CRÍTICO: Dispara impressão SOMENTE em desktop
      if (!isMobile && consertoSalvo) {
        console.log("🖨️ Desktop detectado - iniciando impressão automática");
        document.dispatchEvent(
          new CustomEvent("cadastroConcluido", {
            detail: consertoSalvo,
          })
        );

        // Marca como impresso após disparar evento
        await this.marcarComoImpresso(consertoSalvo.id);
      } else if (isMobile) {
        console.log(
          "📱 Mobile detectado - cadastro salvo como pendente para impressão no desktop"
        );
      }

      this.limparFormulario();
      this.fotosUpload = [];
      await this.preencherNumeroOrdem();
    } catch (error) {
      console.error("❌ Erro ao salvar:", error);
      alert("❌ Erro ao salvar cadastro: " + error.message);
    } finally {
      this.salvandoDados = false;
      this.updateButtonState(false);
    }
  }

  async marcarComoImpresso(id) {
    if (!this.supabase || !id) return;

    try {
      const { error } = await this.supabase
        .from(this.TABLE_NAME)
        .update({
          status_impressao: "impresso",
          data_impressao: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;
      console.log("✅ Marcado como impresso:", id);
    } catch (error) {
      console.error("❌ Erro ao marcar como impresso:", error);
    }
  }

  async salvarOuAtualizarCliente(nome, telefone) {
    if (!this.supabase || !nome || !telefone) return;

    try {
      const telefoneLimpo = telefone.replace(/\D/g, "");

      const { error } = await this.supabase.from(this.TABLE_CLIENTES).upsert(
        {
          telefone: telefoneLimpo,
          nome: nome.trim(),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "telefone",
          ignoreDuplicates: false,
        }
      );

      if (error) throw error;

      console.log("✅ Cliente salvo/atualizado:", telefoneLimpo);
    } catch (error) {
      console.error("❌ Erro ao salvar cliente:", error);
      throw error;
    }
  }

  async salvarConserto(dados) {
    if (!this.supabase) {
      console.warn("⚠️ Supabase não configurado");
      return;
    }

    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .insert([dados])
        .select();

      if (error) throw error;

      console.log("✅ Conserto salvo:", data[0]);
      return data[0];
    } catch (error) {
      console.error("❌ Erro ao salvar conserto:", error);
      throw error;
    }
  }

  coletarDadosFormulario() {
    const formType = this.getCurrentFormType();
    const inputData = document.getElementById("data");
    const dataFormatada =
      inputData?.value || new Date().toLocaleDateString("pt-BR");

    const dados = {
      id: `${formType}-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      tipo: formType,
      nome: this.getFieldValue("nome"),
      ordem: this.getFieldValue("ordem"),
      telefone: this.getFieldValue("telefone").replace(/\D/g, ""),
      data: dataFormatada,
      sexo: this.getRadioValue("sexo") || "F",
      descricao: this.getFieldValue("descricao"),
      valor: this.formatarValorNumerico(this.getFieldValue("valor")),
      pago: this.getCheckboxValue("pago"),
      status: "pendente",
      created_at: new Date().toISOString(),
    };

    const servicosSelecionados = Array.from(
      document.querySelectorAll('input[name="servicos"]:checked')
    ).map((checkbox) => checkbox.value);

    dados.servicos =
      servicosSelecionados.length > 0 ? servicosSelecionados : null;

    if (formType === "joia") {
      dados.modelos_joia = this.getArrayValue("modelos-selecionados");
      dados.tamanho_joia = this.getFieldValue("tamanho") || null;
      dados.peso_joia = this.getFieldValue("peso") || null;
    } else {
      dados.marcas_relogio = this.getArrayValue("marcas-relogio-selecionadas");
      dados.cores_relogio = this.getArrayValue("cores-relogio-selecionadas");
      dados.modelos_relogio = this.getArrayValue(
        "modelos-relogio-selecionados"
      );
    }

    dados.fotos = this.fotosUpload.length > 0 ? this.fotosUpload : null;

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

  getArrayValue(id) {
    const value = this.getFieldValue(id);
    return value ? value.split(",").filter(Boolean) : null;
  }

  formatarValorNumerico(valorString) {
    if (!valorString) return 0;
    const valorLimpo = valorString
      .replace(/R\$\s?/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    return parseFloat(valorLimpo) || 0;
  }

  validarDados(dados) {
    if (!dados.nome || !dados.telefone || dados.valor === undefined) {
      const camposFaltantes = [];
      if (!dados.nome) camposFaltantes.push("nome");
      if (!dados.telefone) camposFaltantes.push("telefone");
      if (dados.valor === undefined) camposFaltantes.push("valor");

      console.warn("⚠️ Campos obrigatórios faltando:", camposFaltantes);

      camposFaltantes.forEach((campo) => {
        const elemento = document.getElementById(campo);
        if (elemento) {
          elemento.style.borderColor = "var(--cor-perigo, #e74c3c)";
          elemento.focus();
        }
      });

      return false;
    }
    return true;
  }

  updateButtonState(salvando) {
    const botao = document.querySelector(".botao-confirmar");
    if (botao) {
      botao.disabled = salvando;
      botao.style.opacity = salvando ? "0.6" : "1";
      botao.style.cursor = salvando ? "not-allowed" : "pointer";
      botao.textContent = salvando ? "Salvando..." : "Confirmar";
    }
  }

  limparFormulario() {
    if (window.limparFormulario) {
      window.limparFormulario();
    } else {
      const formulario = document.querySelector(".formulario-conteudo");
      if (formulario) {
        const inputs = formulario.querySelectorAll("input, textarea, select");
        inputs.forEach((input) => {
          if (input.type === "checkbox" || input.type === "radio") {
            input.checked = false;
          } else if (input.id !== "ordem") {
            input.value = "";
          }
          input.style.borderColor = "";
        });
      }
    }
  }

  getCurrentFormType() {
    const activeButton = document.querySelector(".botao-seletor.ativo");
    return activeButton?.dataset.form || "joia";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.dataService = new DataService();
  console.log("✅ DataService inicializado");
});
