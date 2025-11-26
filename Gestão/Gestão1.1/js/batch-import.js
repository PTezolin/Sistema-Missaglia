// batch-import.js - Módulo de Cadastro em Lote para Sistema Missaglia
// Versão: 1.0.0
// Descrição: Importação de produtos via JSON + pasta de imagens

class BatchImportManager {
  constructor(adminInstance) {
    this.admin = adminInstance;
    this.jsonData = null;
    this.imagesMap = new Map();
    this.validationErrors = [];
    this.validationWarnings = [];
    this.processResults = {
      total: 0,
      success: 0,
      failed: 0,
      errors: [],
    };

    this.init();
  }

  init() {
    console.log("🚀 Inicializando módulo de Cadastro em Lote...");
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Upload de arquivo JSON
    const jsonFileInput = document.getElementById("batchJsonFile");
    if (jsonFileInput) {
      jsonFileInput.addEventListener("change", (e) =>
        this.handleJsonFileUpload(e)
      );
    }

    // Upload de pasta de imagens
    const imagesInput = document.getElementById("batchImagesFolder");
    if (imagesInput) {
      imagesInput.addEventListener("change", (e) => this.handleImagesUpload(e));
    }

    // Botão Validar
    const btnValidate = document.getElementById("btnValidateBatch");
    if (btnValidate) {
      btnValidate.addEventListener("click", () => this.validateBatchData());
    }

    // Botão Processar
    const btnProcess = document.getElementById("btnProcessBatch");
    if (btnProcess) {
      btnProcess.addEventListener("click", () => this.processBatch());
    }

    // Botão Limpar
    const btnClear = document.getElementById("btnClearBatch");
    if (btnClear) {
      btnClear.addEventListener("click", () => this.clearBatchData());
    }
  }

  // ===== UPLOAD DE ARQUIVOS =====

  async handleJsonFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const fileInfo = document.getElementById("jsonFileInfo");
    fileInfo.innerHTML =
      '<div class="loading-spinner">Carregando arquivo JSON...</div>';

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!Array.isArray(data)) {
        throw new Error("O arquivo JSON deve conter um array de produtos");
      }

      this.jsonData = data;

      fileInfo.innerHTML = `
        <div class="file-info-success">
          <i class="fas fa-check-circle"></i>
          <strong>${file.name}</strong>
          <span>${data.length} produtos detectados</span>
        </div>
      `;

      this.checkReadyForValidation();
      this.admin.mostrarToast("Arquivo JSON carregado com sucesso!", "success");
    } catch (error) {
      console.error("Erro ao carregar JSON:", error);
      fileInfo.innerHTML = `
        <div class="file-info-error">
          <i class="fas fa-exclamation-triangle"></i>
          <strong>Erro:</strong> ${error.message}
        </div>
      `;
      this.jsonData = null;
      this.admin.mostrarToast(
        "Erro ao carregar arquivo JSON: " + error.message,
        "error"
      );
    }
  }

  async handleImagesUpload(event) {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    const folderInfo = document.getElementById("imagesfolderInfo");
    folderInfo.innerHTML =
      '<div class="loading-spinner">Processando imagens...</div>';

    try {
      this.imagesMap.clear();

      // Processar cada arquivo e criar mapa de imagens por caminho
      for (const file of files) {
        if (file.type.startsWith("image/")) {
          // Extrair caminho relativo do arquivo
          const path = this.extractRelativePath(file);

          // Converter para base64
          const base64 = await this.fileToBase64(file);

          this.imagesMap.set(path, {
            file: file,
            base64: base64,
            name: file.name,
            size: file.size,
            type: file.type,
          });
        }
      }

      const imageCount = this.imagesMap.size;
      const totalSize = files.reduce((sum, f) => sum + f.size, 0);
      const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);

      folderInfo.innerHTML = `
        <div class="file-info-success">
          <i class="fas fa-check-circle"></i>
          <strong>Pasta processada</strong>
          <span>${imageCount} imagens (${totalSizeMB} MB)</span>
        </div>
      `;

      this.checkReadyForValidation();
      this.admin.mostrarToast(
        `${imageCount} imagens carregadas com sucesso!`,
        "success"
      );
    } catch (error) {
      console.error("Erro ao processar imagens:", error);
      folderInfo.innerHTML = `
        <div class="file-info-error">
          <i class="fas fa-exclamation-triangle"></i>
          <strong>Erro:</strong> ${error.message}
        </div>
      `;
      this.imagesMap.clear();
      this.admin.mostrarToast(
        "Erro ao processar imagens: " + error.message,
        "error"
      );
    }
  }

  extractRelativePath(file) {
    // Extrai caminho relativo do arquivo
    const webkitPath = file.webkitRelativePath || file.name;

    // Remove o primeiro diretório (nome da pasta selecionada)
    const parts = webkitPath.split("/");
    if (parts.length > 1) {
      parts.shift(); // Remove primeiro elemento (nome da pasta raiz)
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

  checkReadyForValidation() {
    const btnValidate = document.getElementById("btnValidateBatch");
    if (this.jsonData && this.imagesMap.size > 0) {
      btnValidate.disabled = false;
    } else {
      btnValidate.disabled = true;
    }
  }

  // ===== VALIDAÇÃO =====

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
    resultsContainer.innerHTML =
      '<div class="loading-spinner">Validando dados...</div>';

    setTimeout(() => {
      this.performValidation();
      this.displayValidationResults();
    }, 500);
  }

  performValidation() {
    const requiredFields = ["nome", "categoria", "subcategoria", "status"];

    this.jsonData.forEach((produto, index) => {
      const lineNum = index + 1;

      // Validar campos obrigatórios
      requiredFields.forEach((field) => {
        if (!produto[field]) {
          this.validationErrors.push({
            line: lineNum,
            field: field,
            message: `Campo obrigatório "${field}" está vazio`,
            produto: produto.nome || `Produto ${lineNum}`,
          });
        }
      });

      // Validar ID único
      if (!produto.id) {
        this.validationErrors.push({
          line: lineNum,
          field: "id",
          message: "ID do produto é obrigatório",
          produto: produto.nome || `Produto ${lineNum}`,
        });
      }

      // Validar categoria válida
      if (produto.categoria) {
        const categoriaValida = this.admin.CATEGORIAS_SISTEMA.find(
          (c) => c.id === produto.categoria
        );
        if (!categoriaValida) {
          this.validationErrors.push({
            line: lineNum,
            field: "categoria",
            message: `Categoria "${produto.categoria}" não existe no sistema`,
            produto: produto.nome || `Produto ${lineNum}`,
          });
        }
      }

      // Validar subcategoria válida
      if (produto.categoria && produto.subcategoria) {
        const subcategorias =
          this.admin.SUBCATEGORIAS_MAP[produto.categoria] || [];
        const subcategoriaValida = subcategorias.find(
          (s) => s.id === produto.subcategoria
        );
        if (!subcategoriaValida) {
          this.validationWarnings.push({
            line: lineNum,
            field: "subcategoria",
            message: `Subcategoria "${produto.subcategoria}" pode não existir para categoria "${produto.categoria}"`,
            produto: produto.nome || `Produto ${lineNum}`,
          });
        }
      }

      // Validar imagens
      if (produto.imagens) {
        if (typeof produto.imagens === "object" && produto.imagens.principal) {
          // Formato otimizado (com principal, adicionais, fallback)
          const imagemPrincipal = produto.imagens.principal;

          if (
            !this.imageExistsInMap(imagemPrincipal) &&
            !this.isExternalUrl(imagemPrincipal)
          ) {
            this.validationErrors.push({
              line: lineNum,
              field: "imagens.principal",
              message: `Imagem principal "${imagemPrincipal}" não encontrada na pasta`,
              produto: produto.nome || `Produto ${lineNum}`,
            });
          }

          // Validar imagens adicionais
          if (
            produto.imagens.adicionais &&
            Array.isArray(produto.imagens.adicionais)
          ) {
            produto.imagens.adicionais.forEach((imgPath, imgIndex) => {
              if (
                !this.imageExistsInMap(imgPath) &&
                !this.isExternalUrl(imgPath)
              ) {
                this.validationWarnings.push({
                  line: lineNum,
                  field: `imagens.adicionais[${imgIndex}]`,
                  message: `Imagem adicional "${imgPath}" não encontrada`,
                  produto: produto.nome || `Produto ${lineNum}`,
                });
              }
            });
          }
        } else if (Array.isArray(produto.imagens)) {
          // Formato antigo (array simples)
          produto.imagens.forEach((img, imgIndex) => {
            const imgPath = typeof img === "string" ? img : img.url;
            if (
              !this.imageExistsInMap(imgPath) &&
              !this.isExternalUrl(imgPath)
            ) {
              this.validationWarnings.push({
                line: lineNum,
                field: `imagens[${imgIndex}]`,
                message: `Imagem "${imgPath}" não encontrada`,
                produto: produto.nome || `Produto ${lineNum}`,
              });
            }
          });
        }
      } else {
        this.validationWarnings.push({
          line: lineNum,
          field: "imagens",
          message: "Produto não possui imagens definidas",
          produto: produto.nome || `Produto ${lineNum}`,
        });
      }

      // Validar preço (se presente)
      if (produto.preco !== null && produto.preco !== undefined) {
        if (typeof produto.preco !== "number" || produto.preco < 0) {
          this.validationErrors.push({
            line: lineNum,
            field: "preco",
            message: "Preço deve ser um número positivo ou null",
            produto: produto.nome || `Produto ${lineNum}`,
          });
        }
      }

      // Validar estoque
      if (produto.estoque === undefined || produto.estoque === null) {
        this.validationErrors.push({
          line: lineNum,
          field: "estoque",
          message: "Estoque é obrigatório",
          produto: produto.nome || `Produto ${lineNum}`,
        });
      } else if (typeof produto.estoque !== "number" || produto.estoque < 0) {
        this.validationErrors.push({
          line: lineNum,
          field: "estoque",
          message: "Estoque deve ser um número positivo",
          produto: produto.nome || `Produto ${lineNum}`,
        });
      }

      // Validar tags (se presente)
      if (produto.tags && !Array.isArray(produto.tags)) {
        this.validationErrors.push({
          line: lineNum,
          field: "tags",
          message: "Tags deve ser um array",
          produto: produto.nome || `Produto ${lineNum}`,
        });
      }
    });
  }

  imageExistsInMap(imagePath) {
    // Verifica se a imagem existe no mapa (com ou sem variações de caminho)
    if (this.imagesMap.has(imagePath)) return true;

    // Tentar encontrar com variações de caminho
    const normalizedPath = imagePath.replace(/\\/g, "/");
    for (const [key] of this.imagesMap) {
      const normalizedKey = key.replace(/\\/g, "/");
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
    // Retorna a imagem do mapa
    if (this.imagesMap.has(imagePath)) {
      return this.imagesMap.get(imagePath);
    }

    // Tentar encontrar com variações de caminho
    const normalizedPath = imagePath.replace(/\\/g, "/");
    for (const [key, value] of this.imagesMap) {
      const normalizedKey = key.replace(/\\/g, "/");
      if (
        normalizedKey === normalizedPath ||
        normalizedKey.endsWith("/" + normalizedPath)
      ) {
        return value;
      }
    }

    return null;
  }

  isExternalUrl(path) {
    return path && (path.startsWith("http://") || path.startsWith("https://"));
  }

  displayValidationResults() {
    const resultsContainer = document.getElementById("batchValidationResults");
    const btnProcess = document.getElementById("btnProcessBatch");

    let html = '<div class="validation-results">';

    // Estatísticas
    html += `
      <div class="validation-stats">
        <div class="stat-item">
          <i class="fas fa-file-alt"></i>
          <span><strong>${this.jsonData.length}</strong> Produtos</span>
        </div>
        <div class="stat-item ${
          this.validationErrors.length === 0 ? "success" : "error"
        }">
          <i class="fas ${
            this.validationErrors.length === 0
              ? "fa-check-circle"
              : "fa-exclamation-circle"
          }"></i>
          <span><strong>${this.validationErrors.length}</strong> Erros</span>
        </div>
        <div class="stat-item ${
          this.validationWarnings.length === 0 ? "success" : "warning"
        }">
          <i class="fas ${
            this.validationWarnings.length === 0
              ? "fa-check-circle"
              : "fa-exclamation-triangle"
          }"></i>
          <span><strong>${this.validationWarnings.length}</strong> Avisos</span>
        </div>
        <div class="stat-item">
          <i class="fas fa-images"></i>
          <span><strong>${this.imagesMap.size}</strong> Imagens</span>
        </div>
      </div>
    `;

    // Erros
    if (this.validationErrors.length > 0) {
      html += '<div class="validation-section error-section">';
      html +=
        '<h4><i class="fas fa-exclamation-circle"></i> Erros Encontrados</h4>';
      html += '<div class="validation-list">';
      this.validationErrors.forEach((error) => {
        html += `
          <div class="validation-item error">
            <div class="validation-header">
              <strong>Linha ${error.line}: ${this.admin.sanitizeInput(
          error.produto
        )}</strong>
              <span class="field-badge">${error.field}</span>
            </div>
            <div class="validation-message">${error.message}</div>
          </div>
        `;
      });
      html += "</div></div>";
    }

    // Avisos
    if (this.validationWarnings.length > 0) {
      html += '<div class="validation-section warning-section">';
      html += '<h4><i class="fas fa-exclamation-triangle"></i> Avisos</h4>';
      html += '<div class="validation-list">';
      this.validationWarnings.forEach((warning) => {
        html += `
          <div class="validation-item warning">
            <div class="validation-header">
              <strong>Linha ${warning.line}: ${this.admin.sanitizeInput(
          warning.produto
        )}</strong>
              <span class="field-badge">${warning.field}</span>
            </div>
            <div class="validation-message">${warning.message}</div>
          </div>
        `;
      });
      html += "</div></div>";
    }

    // Sucesso
    if (
      this.validationErrors.length === 0 &&
      this.validationWarnings.length === 0
    ) {
      html += `
        <div class="validation-success">
          <i class="fas fa-check-circle"></i>
          <h4>Validação Concluída com Sucesso!</h4>
          <p>Todos os dados estão corretos e prontos para importação.</p>
        </div>
      `;
    }

    html += "</div>";

    resultsContainer.innerHTML = html;

    // Habilitar botão de processar apenas se não houver erros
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

  // ===== PROCESSAMENTO DO LOTE =====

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

    this.processResults = {
      total: this.jsonData.length,
      success: 0,
      failed: 0,
      errors: [],
    };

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

    try {
      for (let i = 0; i < this.jsonData.length; i++) {
        const produto = this.jsonData[i];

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

        // Atualizar progresso
        const progress = ((i + 1) / this.processResults.total) * 100;
        document.getElementById("batchProgressFill").style.width =
          progress + "%";
        document.getElementById("batchProgressText").textContent = `${
          i + 1
        } / ${this.processResults.total}`;

        // Pequeno delay para não sobrecarregar
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      this.displayProcessResults();
      this.admin.atualizarListaProdutos();
      this.admin.atualizarDashboard();
    } catch (error) {
      console.error("Erro no processamento do lote:", error);
      this.admin.mostrarToast(
        "Erro no processamento: " + error.message,
        "error"
      );
    } finally {
      btnProcess.disabled = false;
      btnValidate.disabled = false;
    }
  }

  async processarProduto(produtoData) {
    // Preparar dados do produto
    const dadosProduto = {
      id: produtoData.id,
      nome: produtoData.nome,
      categoria: produtoData.categoria,
      subcategoria: produtoData.subcategoria,
      descricao: produtoData.descricao || "",
      preco: produtoData.preco !== undefined ? produtoData.preco : null,
      estoque: produtoData.estoque || 0,
      status: produtoData.status || "ativo",
      destaque: produtoData.destaque || "normal",
      tags: Array.isArray(produtoData.tags) ? produtoData.tags : [],
      imagens: await this.processarImagens(produtoData.imagens),
    };

    // Salvar no Supabase ou localStorage
    if (this.admin.supabase) {
      return await this.salvarProdutoSupabase(dadosProduto);
    } else {
      return await this.salvarProdutoLocal(dadosProduto);
    }
  }

  async processarImagens(imagensData) {
    if (!imagensData) return [];

    const imagensProcessadas = [];

    if (typeof imagensData === "object" && imagensData.principal) {
      // Formato otimizado
      const imgPrincipal = await this.processarImagemIndividual(
        imagensData.principal
      );
      if (imgPrincipal) {
        imagensProcessadas.push({ ...imgPrincipal, principal: true });
      }

      if (imagensData.adicionais && Array.isArray(imagensData.adicionais)) {
        for (const imgPath of imagensData.adicionais) {
          const img = await this.processarImagemIndividual(imgPath);
          if (img) {
            imagensProcessadas.push({ ...img, principal: false });
          }
        }
      }
    } else if (Array.isArray(imagensData)) {
      // Formato antigo
      for (let i = 0; i < imagensData.length; i++) {
        const imgPath =
          typeof imagensData[i] === "string"
            ? imagensData[i]
            : imagensData[i].url;
        const img = await this.processarImagemIndividual(imgPath);
        if (img) {
          imagensProcessadas.push({ ...img, principal: i === 0 });
        }
      }
    }

    return imagensProcessadas;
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
    // Gerar UUID se não existir ou se for um ID textual
    const produtoId = this.isValidUUID(dadosProduto.id)
      ? dadosProduto.id
      : this.gerarUUID();

    const dadosFormatados = {
      ...dadosProduto,
      id: produtoId,
      tags: dadosProduto.tags || [],
      imagens: dadosProduto.imagens || [],
      data_atualizacao: new Date().toISOString(),
      // Converter null para 0
      preco: dadosProduto.preco === null ? 0 : dadosProduto.preco,
    };

    const { data, error } = await this.admin.supabase
      .from("produtos")
      .upsert([dadosFormatados], {
        onConflict: "id",
      })
      .select();

    if (error) throw error;

    // Atualizar array local
    const index = this.admin.produtos.findIndex((p) => p.id === produtoId);
    if (index !== -1) {
      this.admin.produtos[index] = data[0];
    } else {
      this.admin.produtos.unshift(data[0]);
    }

    return data[0];
  }

  gerarUUID() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
      /[xy]/g,
      function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      }
    );
  }

  isValidUUID(uuid) {
    const regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return regex.test(uuid);
  }

  async salvarProdutoLocal(dadosProduto) {
    const index = this.admin.produtos.findIndex(
      (p) => p.id === dadosProduto.id
    );

    const produtoCompleto = {
      ...dadosProduto,
      dataCriacao: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString(),
    };

    if (index !== -1) {
      this.admin.produtos[index] = produtoCompleto;
    } else {
      this.admin.produtos.unshift(produtoCompleto);
    }

    this.admin.salvarDadosLocalStorage();
    return produtoCompleto;
  }

  displayProcessResults() {
    const progressContainer = document.getElementById("batchProcessProgress");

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
      html += '<div class="errors-section">';
      html += "<h5>Erros Durante o Processamento:</h5>";
      html += '<ul class="error-list">';
      this.processResults.errors.forEach((err) => {
        html += `<li><strong>${this.admin.sanitizeInput(
          err.produto
        )}</strong>: ${err.error}</li>`;
      });
      html += "</ul></div>";
    }

    html += "</div>";
    progressContainer.innerHTML = html;

    if (this.processResults.success > 0) {
      this.admin.mostrarToast(
        `Importação concluída: ${this.processResults.success} produto(s) importado(s)!`,
        "success"
      );
    }
  }

  // ===== LIMPAR DADOS =====

  clearBatchData() {
    this.jsonData = null;
    this.imagesMap.clear();
    this.validationErrors = [];
    this.validationWarnings = [];

    document.getElementById("batchJsonFile").value = "";
    document.getElementById("batchImagesFolder").value = "";
    document.getElementById("jsonFileInfo").innerHTML = "";
    document.getElementById("imagesfolderInfo").innerHTML = "";
    document.getElementById("batchValidationResults").innerHTML = "";
    document.getElementById("batchProcessProgress").innerHTML = "";

    const btnValidate = document.getElementById("btnValidateBatch");
    const btnProcess = document.getElementById("btnProcessBatch");

    btnValidate.disabled = true;
    btnProcess.style.display = "none";
    btnProcess.disabled = true;

    this.admin.mostrarToast("Dados do lote limpos", "info");
  }
}

// Inicializar módulo quando o admin estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  // Aguardar a instância do admin estar disponível
  const checkAdmin = setInterval(() => {
    if (
      window.adminMissaglia &&
      window.adminMissaglia instanceof AdminMissaglia
    ) {
      window.batchImportManager = new BatchImportManager(window.adminMissaglia);
      console.log("✅ Módulo de Cadastro em Lote inicializado");
      clearInterval(checkAdmin);
    }
  }, 100);
});
