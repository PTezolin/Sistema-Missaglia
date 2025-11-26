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
    this.init();
  }

  init() {
    this.setupConfirmButtonListener();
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

      // Adicionar fotos ao objeto de dados
      dados.fotos = this.uploadedPhotos.length > 0 ? this.uploadedPhotos : null;

      await this.salvarDados(dados);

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
      id: `${formType}-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      tipo: formType,
      nome: this.getFieldValue("nome"),
      ordem: this.getFieldValue("ordem"),
      telefone: this.getFieldValue("telefone"),
      data: dataFormatada,
      sexo: this.getRadioValue("sexo") || "F",
      descricao: this.getFieldValue("descricao"),
      valor: parseFloat(this.getFieldValue("valor")) || 0,
      pago: this.getCheckboxValue("pago"),
      status: "pendente",
    };

    const servicosSelecionados = Array.from(
      document.querySelectorAll('input[name="servicos"]:checked')
    ).map((checkbox) => checkbox.value);
    dados.servicos =
      servicosSelecionados.length > 0 ? servicosSelecionados : null;

    if (formType === "joia") {
      const modelos = this.getFieldValue("modelos-selecionados");
      dados.modelos_joia = modelos
        ? modelos.split(",").map((m) => m.trim())
        : null;
      dados.tamanho_joia = this.getFieldValue("tamanho") || null;
      dados.peso_joia = this.getFieldValue("peso") || null;
      dados.marcas_relogio = null;
      dados.cores_relogio = null;
      dados.modelos_relogio = null;
    } else {
      const marcas = this.getFieldValue("marcas-relogio-selecionadas");
      const cores = this.getFieldValue("cores-relogio-selecionadas");
      const modelos = this.getFieldValue("modelos-relogio-selecionados");

      dados.marcas_relogio = marcas
        ? marcas.split(",").map((m) => m.trim())
        : null;
      dados.cores_relogio = cores
        ? cores.split(",").map((c) => c.trim())
        : null;
      dados.modelos_relogio = modelos
        ? modelos.split(",").map((m) => m.trim())
        : null;
      dados.modelos_joia = null;
      dados.tamanho_joia = null;
      dados.peso_joia = null;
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
