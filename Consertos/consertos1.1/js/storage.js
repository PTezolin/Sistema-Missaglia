const SUPABASE_URL = "https://zfivllijxhrhqdwebltq.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8";
const STORAGE_BUCKET = "Conserto-Missaglia"; // Nome do bucket

const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

class DataService {
  constructor() {
    this.TABLE_NAME = "consertos";
    this.supabase = supabaseClient;
    this.uploadedPhotos = []; // Array temporário para fotos antes de salvar
    this.isSaving = false; // Flag para prevenir duplicação
    this.init();
  }

  init() {
    // REMOVIDO: setupConfirmButtonListener() - já está no form-handler.js
    this.setupPhotoUploadListener();
    this.preencherNumeroOrdem();
  }

  // ==================== FUNCIONALIDADES DE STORAGE ====================

  setupPhotoUploadListener() {
    document.addEventListener("change", (e) => {
      if (e.target.id === "foto-input") {
        this.handlePhotoUpload(e.target.files);
      }
    });

    // Listener para remover fotos
    document.addEventListener("click", (e) => {
      if (e.target.closest(".remover-foto")) {
        const index = parseInt(e.target.closest(".remover-foto").dataset.index);
        this.removerFoto(index);
      }
    });
  }

  async handlePhotoUpload(files) {
    if (!files || files.length === 0) return;

    const previewContainer = document.getElementById("fotos-preview");
    if (!previewContainer) {
      console.warn("Container de preview não encontrado");
      return;
    }

    for (const file of files) {
      try {
        // Validar arquivo
        if (!file.type.startsWith("image/")) {
          alert(`${file.name} não é uma imagem válida`);
          continue;
        }

        if (file.size > 5 * 1024 * 1024) {
          alert(`${file.name} excede o tamanho máximo de 5MB`);
          continue;
        }

        // Gerar nome único
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const fileExtension = file.name.split(".").pop();
        const fileName = `${timestamp}_${randomString}.${fileExtension}`;
        const filePath = `uploads/${fileName}`;

        // Upload para Supabase Storage
        const { data, error } = await this.supabase.storage
          .from(STORAGE_BUCKET)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) throw error;

        // Obter URL pública
        const { data: publicUrlData } = this.supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(filePath);

        const photoData = {
          url: publicUrlData.publicUrl,
          path: filePath,
          name: file.name,
          size: file.size,
          uploadedAt: new Date().toISOString(),
        };

        this.uploadedPhotos.push(photoData);
        this.renderPhotoPreview(photoData, this.uploadedPhotos.length - 1);
      } catch (error) {
        console.error("Erro ao fazer upload:", error);
        alert(`Erro ao fazer upload de ${file.name}`);
      }
    }

    // Limpar input
    document.getElementById("foto-input").value = "";
  }

  renderPhotoPreview(photoData, index) {
    const previewContainer = document.getElementById("fotos-preview");
    if (!previewContainer) return;

    const photoDiv = document.createElement("div");
    photoDiv.className = "foto-preview-item";
    photoDiv.style.cssText = `
      position: relative;
      display: inline-block;
      margin: 5px;
      border: 2px solid #ddd;
      border-radius: 8px;
      overflow: hidden;
    `;

    photoDiv.innerHTML = `
      <img src="${photoData.url}" alt="${photoData.name}" 
           style="width: 100px; height: 100px; object-fit: cover; display: block;">
      <button class="remover-foto" data-index="${index}" 
              style="position: absolute; top: 5px; right: 5px; background: red; color: white; 
                     border: none; border-radius: 50%; width: 25px; height: 25px; cursor: pointer;
                     font-weight: bold; line-height: 1;">×</button>
    `;

    previewContainer.appendChild(photoDiv);
  }

  async removerFoto(index) {
    try {
      const photo = this.uploadedPhotos[index];
      if (!photo) return;

      // Remover do storage
      const { error } = await this.supabase.storage
        .from(STORAGE_BUCKET)
        .remove([photo.path]);

      if (error) throw error;

      // Remover do array
      this.uploadedPhotos.splice(index, 1);

      // Recriar preview
      this.renderAllPhotos();
    } catch (error) {
      console.error("Erro ao remover foto:", error);
      alert("Erro ao remover foto");
    }
  }

  renderAllPhotos() {
    const previewContainer = document.getElementById("fotos-preview");
    if (!previewContainer) return;

    previewContainer.innerHTML = "";
    this.uploadedPhotos.forEach((photo, index) => {
      this.renderPhotoPreview(photo, index);
    });
  }

  async carregarFotosConserto(consertoId) {
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("fotos")
        .eq("id", consertoId)
        .single();

      if (error) throw error;

      if (data && data.fotos) {
        this.uploadedPhotos = Array.isArray(data.fotos) ? data.fotos : [];
        this.renderAllPhotos();
      }
    } catch (error) {
      console.error("Erro ao carregar fotos:", error);
    }
  }

  // ==================== FUNCIONALIDADES EXISTENTES ====================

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

  async handleFormSubmission() {
    // Prevenir múltiplos envios simultâneos
    if (this.isSaving) {
      console.log("⚠️ Salvamento já em andamento, aguarde...");
      return;
    }

    try {
      this.isSaving = true;
      console.log("🚀 Iniciando processo de salvamento...");

      const dados = this.coletarDadosFormulario();

      if (!this.validarDados(dados)) {
        alert("Preencha todos os campos obrigatórios");
        this.isSaving = false;
        return;
      }

      // Adicionar fotos ao objeto de dados
      dados.fotos = this.uploadedPhotos.length > 0 ? this.uploadedPhotos : null;

      console.log("💾 Salvando dados no Supabase...", dados);
      const resultado = await this.salvarDados(dados);
      console.log("✅ Dados salvos com sucesso:", resultado);

      alert("Cadastro realizado com sucesso!");

      // Limpar fotos após salvar
      this.uploadedPhotos = [];
      const previewContainer = document.getElementById("fotos-preview");
      if (previewContainer) previewContainer.innerHTML = "";

      if (window.limparFormulario) {
        window.limparFormulario();
      }
      this.preencherNumeroOrdem();
    } catch (error) {
      console.error("❌ Erro ao salvar:", error);
      alert("Erro ao salvar cadastro: " + error.message);
    } finally {
      this.isSaving = false;
      console.log("🏁 Processo de salvamento finalizado");
    }
  }

  coletarDadosFormulario() {
    console.log("🔍 Multiselect valores:", {
      modelos: this.getFieldValue("modelos-selecionados"),
      marcas: this.getFieldValue("marcas-relogio-selecionadas"),
      cores: this.getFieldValue("cores-relogio-selecionadas"),
    });

    const formType = this.getCurrentFormType();

    // Usar data do input ou data atual
    const dataInput = document.getElementById("data");
    const dataFormatada =
      dataInput && dataInput.value
        ? dataInput.value
        : new Date().toLocaleDateString("pt-BR");

    const dados = {
      id: `${formType}-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      tipo: formType,
      nome: this.getFieldValue("nome"),
      ordem: parseInt(this.getFieldValue("ordem")) || 1,
      telefone: this.getFieldValue("telefone"),
      data: dataFormatada,
      sexo: this.getRadioValue("sexo") || "F",
      descricao: this.getFieldValue("descricao"),
      valor: this.formatarValorParaNumero(this.getFieldValue("valor")),
      pago: this.getCheckboxValue("pago"),
      status: "pendente",
      created_at: new Date().toISOString(),
    };

    // Coletar serviços
    const servicosSelecionados = Array.from(
      document.querySelectorAll('input[name="servicos"]:checked')
    ).map((checkbox) => checkbox.value);
    dados.servicos =
      servicosSelecionados.length > 0 ? servicosSelecionados : null;

    // Coletar dados específicos do tipo
    if (formType === "joia") {
      dados.modelos_joia =
        this.getFieldValue("modelos-selecionados")
          ?.split(",")
          .filter(Boolean) || null;
      dados.tamanho_joia = this.getFieldValue("tamanho") || null;
      dados.peso_joia = this.getFieldValue("peso") || null;
    } else {
      dados.marcas_relogio =
        this.getFieldValue("marcas-relogio-selecionadas")
          ?.split(",")
          .filter(Boolean) || null;
      dados.cores_relogio =
        this.getFieldValue("cores-relogio-selecionadas")
          ?.split(",")
          .filter(Boolean) || null;
      dados.modelos_relogio =
        this.getFieldValue("modelos-relogio-selecionados")
          ?.split(",")
          .filter(Boolean) || null;
    }

    console.log("📊 Dados coletados:", dados);
    return dados;
  }

  // Adicionar função auxiliar para converter valor
  formatarValorParaNumero(valorString) {
    if (!valorString) return 0;

    // Remover "R$" e espaços, converter para número
    const valorLimpo = valorString
      .replace(/R\$\s?/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    return parseFloat(valorLimpo) || 0;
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
    const camposObrigatorios = ["nome", "telefone", "valor"];
    const camposFaltantes = camposObrigatorios.filter((campo) => !dados[campo]);

    if (camposFaltantes.length > 0) {
      console.warn("⚠️ Campos obrigatórios faltando:", camposFaltantes);
      return false;
    }

    return true;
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
      console.error("❌ Erro ao salvar no Supabase:", error);
      throw error;
    }
  }

  getCurrentFormType() {
    const activeButton = document.querySelector(".botao-seletor.ativo");
    return activeButton?.dataset.form || "joia";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Aguardar um pouco para garantir que todos os componentes estejam carregados
  setTimeout(() => {
    window.dataService = new DataService();
    console.log("✅ DataService inicializado");
  }, 1000);
});
