// ============================================================================
// batch-import.js - Módulo de Cadastro em Lote para Sistema Missaglia
// Versão: 2.0.0 (Otimizada)
// Descrição: Importação de produtos via JSON + pasta de imagens
// ============================================================================

class BatchImportManager {
  // Constantes
  static REQUIRED_FIELDS = ["nome", "categoria", "subcategoria", "status"];
  static PROCESS_DELAY = 100; // ms entre processamentos
  static ADMIN_CHECK_INTERVAL = 100; // ms para verificação do admin

  constructor(adminInstance) {
    this.admin = adminInstance;
    this.resetState();
    this.init();
  }

  resetState() {
    this.jsonData = null;
    this.imagesMap = new Map();
    this.validationErrors = [];
    this.validationWarnings = [];
    this.processResults = { total: 0, success: 0, failed: 0, errors: [] };
  }

  init() {
    console.log("🚀 Inicializando módulo de Cadastro em Lote...");
    this.setupEventListeners();
  }

  // ========================================================================
  // EVENT LISTENERS
  // ========================================================================

  setupEventListeners() {
    const listeners = {
      batchJsonFile: (e) => this.handleJsonFileUpload(e),
      batchImagesFolder: (e) => this.handleImagesUpload(e),
      btnValidateBatch: () => this.validateBatchData(),
      btnProcessBatch: () => this.processBatch(),
      btnClearBatch: () => this.clearBatchData(),
    };

    Object.entries(listeners).forEach(([id, handler]) => {
      const element = document.getElementById(id);
      if (element) {
        element.addEventListener(
          id.startsWith("btn") ? "click" : "change",
          handler
        );
      }
    });
  }

  // ========================================================================
  // UPLOAD DE ARQUIVOS
  // ========================================================================

  async handleJsonFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const fileInfo = document.getElementById("jsonFileInfo");
    this.showLoading(fileInfo, "Carregando arquivo JSON...");

    try {
      const data = await this.parseJsonFile(file);
      this.validateJsonStructure(data);

      this.jsonData = data;
      this.showFileInfo(
        fileInfo,
        file.name,
        `${data.length} produtos detectados`,
        true
      );
      this.checkReadyForValidation();
      this.admin.mostrarToast("Arquivo JSON carregado com sucesso!", "success");
    } catch (error) {
      this.handleFileError(fileInfo, error);
      this.jsonData = null;
      this.admin.mostrarToast(
        "Erro ao carregar arquivo JSON: " + error.message,
        "error"
      );
    }
  }

  async parseJsonFile(file) {
    const text = await file.text();
    return JSON.parse(text);
  }

  validateJsonStructure(data) {
    if (!Array.isArray(data)) {
      throw new Error("O arquivo JSON deve conter um array de produtos");
    }
  }

  async handleImagesUpload(event) {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    const folderInfo = document.getElementById("imagesfolderInfo");
    this.showLoading(folderInfo, "Processando imagens...");

    try {
      await this.processImagesFolder(files);

      const totalSize = this.calculateTotalSize(files);
      this.showFileInfo(
        folderInfo,
        "Pasta processada",
        `${this.imagesMap.size} imagens (${totalSize} MB)`,
        true
      );
      this.checkReadyForValidation();
      this.admin.mostrarToast(
        `${this.imagesMap.size} imagens carregadas com sucesso!`,
        "success"
      );
    } catch (error) {
      this.handleFileError(folderInfo, error);
      this.imagesMap.clear();
      this.admin.mostrarToast(
        "Erro ao processar imagens: " + error.message,
        "error"
      );
    }
  }

  async processImagesFolder(files) {
    this.imagesMap.clear();

    const imageFiles = files.filter((file) => file.type.startsWith("image/"));

    await Promise.all(
      imageFiles.map(async (file) => {
        const path = this.extractRelativePath(file);
        const base64 = await this.fileToBase64(file);

        this.imagesMap.set(path, {
          file,
          base64,
          name: file.name,
          size: file.size,
          type: file.type,
        });
      })
    );
  }

  extractRelativePath(file) {
    const webkitPath = file.webkitRelativePath || file.name;
    const parts = webkitPath.split("/");

    if (parts.length > 1) {
      parts.shift(); // Remove pasta raiz
    }

    return parts.join("/");
  }

  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  calculateTotalSize(files) {
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    return (totalBytes / (1024 * 1024)).toFixed(2);
  }

  checkReadyForValidation() {
    const btnValidate = document.getElementById("btnValidateBatch");
    if (btnValidate) {
      btnValidate.disabled = !(this.jsonData && this.imagesMap.size > 0);
    }
  }

  // ========================================================================
  // UI HELPERS
  // ========================================================================

  showLoading(element, message) {
    element.innerHTML = `<div class="loading-spinner">${message}</div>`;
  }

  showFileInfo(element, title, details, isSuccess = true) {
    const className = isSuccess ? "file-info-success" : "file-info-error";
    const icon = isSuccess ? "fa-check-circle" : "fa-exclamation-triangle";

    element.innerHTML = `
      <div class="${className}">
        <i class="fas ${icon}"></i>
        <strong>${title}</strong>
        <span>${details}</span>
      </div>
    `;
  }

  handleFileError(element, error) {
    console.error("Erro:", error);
    this.showFileInfo(element, "Erro:", error.message, false);
  }

  // ========================================================================
  // VALIDAÇÃO
  // ========================================================================

  validateBatchData() {
    if (!this.jsonData || this.imagesMap.size === 0) {
      this.admin.mostrarToast(
        "Carregue o JSON e as imagens antes de validar",
        "error"
      );
      return;
    }

    this.validationErrors = [];
    this.validationWarnings = [];

    const resultsContainer = document.getElementById("batchValidationResults");
    this.showLoading(resultsContainer, "Validando dados...");

    setTimeout(() => {
      this.performValidation();
      this.displayValidationResults();
    }, 500);
  }

  performValidation() {
    this.jsonData.forEach((produto, index) => {
      const lineNum = index + 1;
      const produtoName = produto.nome || `Produto ${lineNum}`;

      this.validateRequiredFields(produto, lineNum, produtoName);
      this.validateId(produto, lineNum, produtoName);
      this.validateCategoria(produto, lineNum, produtoName);
      this.validateSubcategoria(produto, lineNum, produtoName);
      this.validateImages(produto, lineNum, produtoName);
      this.validatePrice(produto, lineNum, produtoName);
      this.validateStock(produto, lineNum, produtoName);
      this.validateTags(produto, lineNum, produtoName);
    });
  }

  validateRequiredFields(produto, lineNum, produtoName) {
    BatchImportManager.REQUIRED_FIELDS.forEach((field) => {
      if (!produto[field]) {
        this.addValidationError(
          lineNum,
          field,
          `Campo obrigatório "${field}" está vazio`,
          produtoName
        );
      }
    });
  }

  validateId(produto, lineNum, produtoName) {
    if (!produto.id) {
      this.addValidationError(
        lineNum,
        "id",
        "ID do produto é obrigatório",
        produtoName
      );
    }
  }

  validateCategoria(produto, lineNum, produtoName) {
    if (!produto.categoria) return;

    const categoriaValida = this.admin.CATEGORIAS_SISTEMA.find(
      (c) => c.id === produto.categoria
    );

    if (!categoriaValida) {
      this.addValidationError(
        lineNum,
        "categoria",
        `Categoria "${produto.categoria}" não existe no sistema`,
        produtoName
      );
    }
  }

  validateSubcategoria(produto, lineNum, produtoName) {
    if (!produto.categoria || !produto.subcategoria) return;

    const subcategorias = this.admin.SUBCATEGORIAS_MAP[produto.categoria] || [];
    const subcategoriaValida = subcategorias.find(
      (s) => s.id === produto.subcategoria
    );

    if (!subcategoriaValida) {
      this.addValidationWarning(
        lineNum,
        "subcategoria",
        `Subcategoria "${produto.subcategoria}" pode não existir para categoria "${produto.categoria}"`,
        produtoName
      );
    }
  }

  validateImages(produto, lineNum, produtoName) {
    if (!produto.imagens) {
      this.addValidationWarning(
        lineNum,
        "imagens",
        "Produto não possui imagens definidas",
        produtoName
      );
      return;
    }

    if (this.isStructuredImageFormat(produto.imagens)) {
      this.validateStructuredImages(produto.imagens, lineNum, produtoName);
    } else if (Array.isArray(produto.imagens)) {
      this.validateArrayImages(produto.imagens, lineNum, produtoName);
    }
  }

  isStructuredImageFormat(imagens) {
    return typeof imagens === "object" && imagens.principal;
  }

  validateStructuredImages(imagens, lineNum, produtoName) {
    const imagemPrincipal = imagens.principal;

    if (!this.imageExists(imagemPrincipal)) {
      this.addValidationError(
        lineNum,
        "imagens.principal",
        `Imagem principal "${imagemPrincipal}" não encontrada na pasta`,
        produtoName
      );
    }

    if (imagens.adicionais && Array.isArray(imagens.adicionais)) {
      imagens.adicionais.forEach((imgPath, imgIndex) => {
        if (!this.imageExists(imgPath)) {
          this.addValidationWarning(
            lineNum,
            `imagens.adicionais[${imgIndex}]`,
            `Imagem adicional "${imgPath}" não encontrada`,
            produtoName
          );
        }
      });
    }
  }

  validateArrayImages(imagens, lineNum, produtoName) {
    imagens.forEach((img, imgIndex) => {
      const imgPath = typeof img === "string" ? img : img.url;
      if (!this.imageExists(imgPath)) {
        this.addValidationWarning(
          lineNum,
          `imagens[${imgIndex}]`,
          `Imagem "${imgPath}" não encontrada`,
          produtoName
        );
      }
    });
  }

  validatePrice(produto, lineNum, produtoName) {
    if (produto.preco === null || produto.preco === undefined) return;

    if (typeof produto.preco !== "number" || produto.preco < 0) {
      this.addValidationError(
        lineNum,
        "preco",
        "Preço deve ser um número positivo ou null",
        produtoName
      );
    }
  }

  validateStock(produto, lineNum, produtoName) {
    if (produto.estoque === undefined || produto.estoque === null) {
      this.addValidationError(
        lineNum,
        "estoque",
        "Estoque é obrigatório",
        produtoName
      );
      return;
    }

    if (typeof produto.estoque !== "number" || produto.estoque < 0) {
      this.addValidationError(
        lineNum,
        "estoque",
        "Estoque deve ser um número positivo",
        produtoName
      );
    }
  }

  validateTags(produto, lineNum, produtoName) {
    if (produto.tags && !Array.isArray(produto.tags)) {
      this.addValidationError(
        lineNum,
        "tags",
        "Tags deve ser um array",
        produtoName
      );
    }
  }

  imageExists(imagePath) {
    return this.isExternalUrl(imagePath) || this.imageExistsInMap(imagePath);
  }

  imageExistsInMap(imagePath) {
    if (this.imagesMap.has(imagePath)) return true;

    const normalizedPath = this.normalizePath(imagePath);

    for (const [key] of this.imagesMap) {
      const normalizedKey = this.normalizePath(key);
      if (
        normalizedKey === normalizedPath ||
        normalizedKey.endsWith("/" + normalizedPath)
      ) {
        return true;
      }
    }

    return false;
  }

  getImageFromMap(imagePath) {
    if (this.imagesMap.has(imagePath)) {
      return this.imagesMap.get(imagePath);
    }

    const normalizedPath = this.normalizePath(imagePath);

    for (const [key, value] of this.imagesMap) {
      const normalizedKey = this.normalizePath(key);
      if (
        normalizedKey === normalizedPath ||
        normalizedKey.endsWith("/" + normalizedPath)
      ) {
        return value;
      }
    }

    return null;
  }

  normalizePath(path) {
    return path.replace(/\\/g, "/");
  }

  isExternalUrl(path) {
    return path && (path.startsWith("http://") || path.startsWith("https://"));
  }

  addValidationError(line, field, message, produto) {
    this.validationErrors.push({ line, field, message, produto });
  }

  addValidationWarning(line, field, message, produto) {
    this.validationWarnings.push({ line, field, message, produto });
  }

  displayValidationResults() {
    const resultsContainer = document.getElementById("batchValidationResults");
    const btnProcess = document.getElementById("btnProcessBatch");

    const html = this.buildValidationResultsHTML();
    resultsContainer.innerHTML = html;

    this.updateProcessButton(btnProcess);
  }

  buildValidationResultsHTML() {
    let html = '<div class="validation-results">';
    html += this.buildValidationStats();

    if (this.validationErrors.length > 0) {
      html += this.buildValidationSection(
        "Erros Encontrados",
        this.validationErrors,
        "error"
      );
    }

    if (this.validationWarnings.length > 0) {
      html += this.buildValidationSection(
        "Avisos",
        this.validationWarnings,
        "warning"
      );
    }

    if (
      this.validationErrors.length === 0 &&
      this.validationWarnings.length === 0
    ) {
      html += this.buildSuccessMessage();
    }

    html += "</div>";
    return html;
  }

  buildValidationStats() {
    const stats = [
      {
        icon: "fa-file-alt",
        label: "Produtos",
        value: this.jsonData.length,
        type: "",
      },
      {
        icon:
          this.validationErrors.length === 0
            ? "fa-check-circle"
            : "fa-exclamation-circle",
        label: "Erros",
        value: this.validationErrors.length,
        type: this.validationErrors.length === 0 ? "success" : "error",
      },
      {
        icon:
          this.validationWarnings.length === 0
            ? "fa-check-circle"
            : "fa-exclamation-triangle",
        label: "Avisos",
        value: this.validationWarnings.length,
        type: this.validationWarnings.length === 0 ? "success" : "warning",
      },
      {
        icon: "fa-images",
        label: "Imagens",
        value: this.imagesMap.size,
        type: "",
      },
    ];

    let html = '<div class="validation-stats">';
    stats.forEach((stat) => {
      html += `
        <div class="stat-item ${stat.type}">
          <i class="fas ${stat.icon}"></i>
          <span><strong>${stat.value}</strong> ${stat.label}</span>
        </div>
      `;
    });
    html += "</div>";

    return html;
  }

  buildValidationSection(title, items, type) {
    const icon =
      type === "error" ? "fa-exclamation-circle" : "fa-exclamation-triangle";

    let html = `<div class="validation-section ${type}-section">`;
    html += `<h4><i class="fas ${icon}"></i> ${title}</h4>`;
    html += '<div class="validation-list">';

    items.forEach((item) => {
      html += `
        <div class="validation-item ${type}">
          <div class="validation-header">
            <strong>Linha ${item.line}: ${this.admin.sanitizeInput(
        item.produto
      )}</strong>
            <span class="field-badge">${item.field}</span>
          </div>
          <div class="validation-message">${item.message}</div>
        </div>
      `;
    });

    html += "</div></div>";
    return html;
  }

  buildSuccessMessage() {
    return `
      <div class="validation-success">
        <i class="fas fa-check-circle"></i>
        <h4>Validação Concluída com Sucesso!</h4>
        <p>Todos os dados estão corretos e prontos para importação.</p>
      </div>
    `;
  }

  updateProcessButton(btnProcess) {
    if (this.validationErrors.length === 0) {
      btnProcess.style.display = "inline-flex";
      btnProcess.disabled = false;
      this.admin.mostrarToast(
        "Validação concluída! Pronto para processar.",
        "success"
      );
    } else {
      btnProcess.style.display = "none";
      btnProcess.disabled = true;
      this.admin.mostrarToast(
        `Validação falhou: ${this.validationErrors.length} erro(s) encontrado(s)`,
        "error"
      );
    }
  }

  // ========================================================================
  // PROCESSAMENTO DO LOTE
  // ========================================================================

  async processBatch() {
    if (this.validationErrors.length > 0) {
      this.admin.mostrarToast("Corrija os erros antes de processar", "error");
      return;
    }

    const confirmacao = await this.admin.mostrarConfirmacao(
      "Confirmar Importação",
      `Deseja importar ${this.jsonData.length} produto(s)? Esta operação pode levar alguns minutos.`
    );

    if (!confirmacao) return;

    this.initializeProcessResults();
    this.setupProcessUI();

    try {
      await this.processAllProducts();
      this.displayProcessResults();
      this.updateAdminViews();
    } catch (error) {
      console.error("Erro no processamento do lote:", error);
      this.admin.mostrarToast(
        "Erro no processamento: " + error.message,
        "error"
      );
    } finally {
      this.enableProcessButtons();
    }
  }

  initializeProcessResults() {
    this.processResults = {
      total: this.jsonData.length,
      success: 0,
      failed: 0,
      errors: [],
    };
  }

  setupProcessUI() {
    const progressContainer = document.getElementById("batchProcessProgress");
    const btnProcess = document.getElementById("btnProcessBatch");
    const btnValidate = document.getElementById("btnValidateBatch");

    btnProcess.disabled = true;
    btnValidate.disabled = true;

    progressContainer.innerHTML = `
      <div class="progress-container">
        <h4><i class="fas fa-spinner fa-spin"></i> Processando Importação...</h4>
        <div class="progress-bar">
          <div class="progress-fill" id="batchProgressFill" style="width: 0%"></div>
        </div>
        <div class="progress-text" id="batchProgressText">0 / ${this.processResults.total}</div>
      </div>
    `;
  }

  async processAllProducts() {
    for (let i = 0; i < this.jsonData.length; i++) {
      await this.processSingleProduct(this.jsonData[i], i);
      this.updateProgressBar(i + 1);
      await this.delay(BatchImportManager.PROCESS_DELAY);
    }
  }

  async processSingleProduct(produto, index) {
    try {
      await this.processarProduto(produto);
      this.processResults.success++;
    } catch (error) {
      console.error(`Erro ao processar produto ${produto.id}:`, error);
      this.processResults.failed++;
      this.processResults.errors.push({
        produto: produto.nome || produto.id,
        error: error.message,
      });
    }
  }

  updateProgressBar(current) {
    const progress = (current / this.processResults.total) * 100;
    const fillElement = document.getElementById("batchProgressFill");
    const textElement = document.getElementById("batchProgressText");

    if (fillElement) fillElement.style.width = progress + "%";
    if (textElement)
      textElement.textContent = `${current} / ${this.processResults.total}`;
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async processarProduto(produtoData) {
    const dadosProduto = await this.prepareProdutoData(produtoData);

    return this.admin.supabase
      ? this.salvarProdutoSupabase(dadosProduto)
      : this.salvarProdutoLocal(dadosProduto);
  }

  async prepareProdutoData(produtoData) {
    return {
      id: produtoData.id,
      nome: produtoData.nome,
      categoria: produtoData.categoria,
      subcategoria: produtoData.subcategoria,
      descricao: produtoData.descricao || "",
      preco: produtoData.preco ?? null,
      estoque: produtoData.estoque || 0,
      status: produtoData.status || "ativo",
      destaque: produtoData.destaque || "normal",
      tags: Array.isArray(produtoData.tags) ? produtoData.tags : [],
      imagens: await this.processarImagens(produtoData.imagens),
    };
  }

  async processarImagens(imagensData) {
    if (!imagensData) return [];

    return this.isStructuredImageFormat(imagensData)
      ? this.processStructuredImages(imagensData)
      : this.processArrayImages(imagensData);
  }

  async processStructuredImages(imagensData) {
    const imagensProcessadas = [];

    const imgPrincipal = await this.processarImagemIndividual(
      imagensData.principal
    );
    if (imgPrincipal) {
      imagensProcessadas.push({ ...imgPrincipal, principal: true });
    }

    if (imagensData.adicionais && Array.isArray(imagensData.adicionais)) {
      const adicionais = await Promise.all(
        imagensData.adicionais.map((imgPath) =>
          this.processarImagemIndividual(imgPath)
        )
      );

      adicionais.forEach((img) => {
        if (img) imagensProcessadas.push({ ...img, principal: false });
      });
    }

    return imagensProcessadas;
  }

  async processArrayImages(imagensData) {
    if (!Array.isArray(imagensData)) return [];

    const imagensProcessadas = await Promise.all(
      imagensData.map(async (imgData, index) => {
        const imgPath = typeof imgData === "string" ? imgData : imgData.url;
        const img = await this.processarImagemIndividual(imgPath);
        return img ? { ...img, principal: index === 0 } : null;
      })
    );

    return imagensProcessadas.filter((img) => img !== null);
  }

  async processarImagemIndividual(imagePath) {
    if (this.isExternalUrl(imagePath)) {
      return {
        id: this.admin.gerarId(),
        url: imagePath,
        principal: false,
      };
    }

    const imageData = this.getImageFromMap(imagePath);
    if (imageData) {
      return {
        id: this.admin.gerarId(),
        url: imageData.base64,
        principal: false,
      };
    }

    return null;
  }

  async salvarProdutoSupabase(dadosProduto) {
    const timestamp = new Date().toISOString();

    const { data, error } = await this.admin.supabase
      .from("produtos")
      .upsert(
        [
          {
            ...dadosProduto,
            data_criacao: timestamp,
            data_atualizacao: timestamp,
          },
        ],
        { onConflict: "id" }
      )
      .select();

    if (error) throw error;

    this.updateLocalProductsList(data[0]);
    return data[0];
  }

  async salvarProdutoLocal(dadosProduto) {
    const timestamp = new Date().toISOString();

    const produtoCompleto = {
      ...dadosProduto,
      dataCriacao: timestamp,
      dataAtualizacao: timestamp,
    };

    this.updateLocalProductsList(produtoCompleto);
    this.admin.salvarDadosLocalStorage();

    return produtoCompleto;
  }

  updateLocalProductsList(produto) {
    const index = this.admin.produtos.findIndex((p) => p.id === produto.id);

    if (index !== -1) {
      this.admin.produtos[index] = produto;
    } else {
      this.admin.produtos.unshift(produto);
    }
  }

  displayProcessResults() {
    const progressContainer = document.getElementById("batchProcessProgress");
    progressContainer.innerHTML = this.buildProcessResultsHTML();

    if (this.processResults.success > 0) {
      this.admin.mostrarToast(
        `Importação concluída: ${this.processResults.success} produto(s) importado(s)!`,
        "success"
      );
    }
  }

  buildProcessResultsHTML() {
    let html = '<div class="process-results">';
    html +=
      '<h4><i class="fas fa-check-circle"></i> Processamento Concluído</h4>';

    html += `
      <div class="results-summary">
        <div class="result-item success">
          <i class="fas fa-check"></i>
          <span><strong>${this.processResults.success}</strong> Sucesso</span>
        </div>
        <div class="result-item ${
          this.processResults.failed > 0 ? "error" : "inactive"
        }">
          <i class="fas fa-times"></i>
          <span><strong>${this.processResults.failed}</strong> Falhas</span>
        </div>
      </div>
    `;

    if (this.processResults.errors.length > 0) {
      html += this.buildErrorsList();
    }

    html += "</div>";
    return html;
  }

  buildErrorsList() {
    let html = '<div class="errors-section">';
    html += "<h5>Erros Durante o Processamento:</h5>";
    html += '<ul class="error-list">';

    this.processResults.errors.forEach((err) => {
      html += `<li><strong>${this.admin.sanitizeInput(err.produto)}</strong>: ${
        err.error
      }</li>`;
    });

    html += "</ul></div>";
    return html;
  }

  updateAdminViews() {
    this.admin.atualizarListaProdutos();
    this.admin.atualizarDashboard();
  }

  enableProcessButtons() {
    const btnProcess = document.getElementById("btnProcessBatch");
    const btnValidate = document.getElementById("btnValidateBatch");

    if (btnProcess) btnProcess.disabled = false;
    if (btnValidate) btnValidate.disabled = false;
  }

  // ========================================================================
  // LIMPAR DADOS
  // ========================================================================

  clearBatchData() {
    this.resetState();
    this.clearUI();
    this.admin.mostrarToast("Dados do lote limpos", "info");
  }

  clearUI() {
    const elements = {
      batchJsonFile: "",
      batchImagesFolder: "",
      jsonFileInfo: "",
      imagesfolderInfo: "",
      batchValidationResults: "",
      batchProcessProgress: "",
    };

    Object.entries(elements).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) {
        if (id.includes("File") || id.includes("Folder")) {
          element.value = value;
        } else {
          element.innerHTML = value;
        }
      }
    });

    const btnValidate = document.getElementById("btnValidateBatch");
    const btnProcess = document.getElementById("btnProcessBatch");

    if (btnValidate) btnValidate.disabled = true;
    if (btnProcess) {
      btnProcess.style.display = "none";
      btnProcess.disabled = true;
    }
  }
}

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  const checkAdmin = setInterval(() => {
    if (
      window.adminMissaglia &&
      window.adminMissaglia instanceof AdminMissaglia
    ) {
      window.batchImportManager = new BatchImportManager(window.adminMissaglia);
      console.log("✅ Módulo de Cadastro em Lote inicializado");
      clearInterval(checkAdmin);
    }
  }, BatchImportManager.ADMIN_CHECK_INTERVAL);
});
