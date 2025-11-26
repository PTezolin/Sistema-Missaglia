// storage.js: O núcleo da persistência de dados. Inicializa o cliente Supabase, gerencia o upload de fotos, coleta todos os dados do formulário, salva o conserto e o cliente (usando upsert) e calcula o próximo número de ordem.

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

    this._init();
  }

  _init() {
    this._setupConfirmButtonListener();
    this._setupPhotoHandlers();
    this._preencherNumeroOrdem();
  }

  _setupConfirmButtonListener() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-confirmar")) {
        e.preventDefault();
        e.stopPropagation();
        this.handleFormSubmission();
      }
    });
  }

  _setupPhotoHandlers() {
    document.addEventListener("fotosConfirmadas", (e) => {
      if (e.detail?.fotos) {
        this._processarFotos(e.detail.fotos);
      }
    });

    const checkPhotos = setInterval(() => {
      if (window.fotosNoFormulario?.length > 0) {
        const fotos = [...window.fotosNoFormulario];
        window.fotosNoFormulario = [];
        this._processarFotos(fotos);
      }
    }, 500);

    setTimeout(() => clearInterval(checkPhotos), 30000);
  }

  async _processarFotos(fotos) {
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

  async _getNextOrderNumber(tipo) {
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

  async _preencherNumeroOrdem() {
    try {
      const tipo = this._getCurrentFormType();
      const proximoNumero = await this._getNextOrderNumber(tipo);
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
      this._updateButtonState(true);

      const dados = this._coletarDadosFormulario();

      if (!this._validarDados(dados)) {
        alert("Preencha todos os campos obrigatórios");
        return;
      }

      console.log("💾 Salvando dados...");

      await this._salvarOuAtualizarCliente(dados.nome, dados.telefone);
      const consertoSalvo = await this._salvarConserto(dados);

      // Dispara evento para impressão automática
      document.dispatchEvent(
        new CustomEvent("cadastroConcluido", {
          detail: consertoSalvo || dados,
        })
      );

      alert("✅ Cadastro realizado com sucesso!");

      this._limparFormulario();
      this.fotosUpload = [];
      await this._preencherNumeroOrdem();
    } catch (error) {
      console.error("❌ Erro ao salvar:", error);
      alert("❌ Erro ao salvar cadastro: " + error.message);
    } finally {
      this.salvandoDados = false;
      this._updateButtonState(false);
    }
  }

  async _salvarOuAtualizarCliente(nome, telefone) {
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

  async _salvarConserto(dados) {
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

  _coletarDadosFormulario() {
    const formType = this._getCurrentFormType();
    const inputData = document.getElementById("data");
    const dataFormatada =
      inputData?.value || new Date().toLocaleDateString("pt-BR");

    const dados = {
      id: `${formType}-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      tipo: formType,
      nome: this._getFieldValue("nome"),
      ordem: this._getFieldValue("ordem"),
      telefone: this._getFieldValue("telefone").replace(/\D/g, ""),
      data: dataFormatada,
      sexo: this._getRadioValue("sexo") || "F",
      descricao: this._getFieldValue("descricao"),
      valor: this._formatarValorNumerico(this._getFieldValue("valor")),
      pago: this._getCheckboxValue("pago"),
      status: "pendente",
      created_at: new Date().toISOString(),
    };

    const servicosSelecionados = Array.from(
      document.querySelectorAll('input[name="servicos"]:checked')
    ).map((checkbox) => checkbox.value);

    dados.servicos =
      servicosSelecionados.length > 0 ? servicosSelecionados : null;

    if (formType === "joia") {
      dados.modelos_joia = this._getArrayValue("modelos-selecionados");
      dados.tamanho_joia = this._getFieldValue("tamanho") || null;
      dados.peso_joia = this._getFieldValue("peso") || null;
    } else {
      // Tipo relogio
      dados.marcas_relogio = this._getArrayValue("marcas-relogio-selecionadas");
      dados.cores_relogio = this._getArrayValue("cores-relogio-selecionadas");
      dados.modelos_relogio = this._getArrayValue(
        "modelos-relogio-selecionados"
      );
    }

    dados.fotos = this.fotosUpload.length > 0 ? this.fotosUpload : null;

    return dados;
  }

  _getFieldValue(id) {
    const field = document.getElementById(id);
    return field ? field.value.trim() : "";
  }

  _getRadioValue(name) {
    const radio = document.querySelector(`input[name="${name}"]:checked`);
    return radio ? radio.value : null;
  }

  _getCheckboxValue(id) {
    const checkbox = document.getElementById(id);
    return checkbox ? checkbox.checked : false;
  }

  _getArrayValue(id) {
    const value = this._getFieldValue(id);
    return value ? value.split(",").filter(Boolean) : null;
  }

  _formatarValorNumerico(valorString) {
    if (!valorString) return 0;
    const valorLimpo = valorString
      .replace(/R\$\s?/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    return parseFloat(valorLimpo) || 0;
  }

  _validarDados(dados) {
    if (!dados.nome || !dados.telefone || !dados.valor) {
      const camposFaltantes = [];
      if (!dados.nome) camposFaltantes.push("nome");
      if (!dados.telefone) camposFaltantes.push("telefone");
      if (!dados.valor) camposFaltantes.push("valor");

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

  _updateButtonState(salvando) {
    const botao = document.querySelector(".botao-confirmar");
    if (botao) {
      botao.disabled = salvando;
      botao.style.opacity = salvando ? "0.6" : "1";
      botao.style.cursor = salvando ? "not-allowed" : "pointer";
      botao.textContent = salvando ? "Salvando..." : "Confirmar";
    }
  }

  _limparFormulario() {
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

  _getCurrentFormType() {
    const activeButton = document.querySelector(".botao-seletor.ativo");
    return activeButton?.dataset.form || "joia";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.dataService = new DataService();
  console.log("✅ DataService inicializado");
});
