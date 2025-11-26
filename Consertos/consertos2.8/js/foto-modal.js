// foto-modal.js: Controla a abertura/fechamento do modal de fotos, a seleção de arquivos (incluindo drag and drop e opções mobile), o preview das imagens e a emissão do evento fotosConfirmadas.

class FotoModal {
  constructor() {
    this.modal = document.getElementById("fotoModal");
    if (!this.modal) return;

    this.inicializarElementos();
    this.fotosSelecionadas = [];
    this.formularioAtivo = null;
    this.isMobile = window.innerWidth <= 768;

    this.init();
  }

  inicializarElementos() {
    this.fotoInput = document.getElementById("fotoInput");
    this.uploadArea = document.getElementById("uploadArea");
    this.previewContainer = document.getElementById("fotoPreviewContainer");
    this.limparBtn = document.getElementById("limparFotos");
    this.confirmarBtn = document.getElementById("confirmarFotos");
    this.closeBtn = this.modal.querySelector(".modal-fechar");
    this.contador = this.modal.querySelector(".contador-fotos");
    this.mobileOptions = document.getElementById("mobileOptions");
    this.btnGaleria = document.getElementById("btnGaleria");
    this.btnCamera = document.getElementById("btnCamera");
  }

  init() {
    window.fotosNoFormulario = window.fotosNoFormulario || [];
    this.configurarInterfacePorDispositivo();
    this.configurarEventos();
  }

  configurarInterfacePorDispositivo() {
    if (this.isMobile) {
      if (this.mobileOptions) this.mobileOptions.style.display = "flex";
      if (this.uploadArea) this.uploadArea.style.display = "none";
    } else {
      if (this.mobileOptions) this.mobileOptions.style.display = "none";
      if (this.uploadArea) {
        this.uploadArea.style.display = "block";
        this.uploadArea.querySelector("p").textContent =
          "Clique ou arraste até 3 fotos";
      }
    }
  }

  configurarEventos() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-foto")) {
        this.abrirModal();
      }
      if (e.target === this.modal) {
        this.fecharModal();
      }
    });

    if (this.fotoInput) {
      this.fotoInput.addEventListener("change", (e) =>
        this.handleFileSelect(e)
      );
    }

    if (this.uploadArea) {
      this.uploadArea.addEventListener("click", () => this.handleUploadClick());
    }

    if (this.limparBtn) {
      this.limparBtn.addEventListener("click", () => this.limparFotos());
    }

    if (this.confirmarBtn) {
      this.confirmarBtn.addEventListener("click", () => this.confirmarFotos());
    }

    if (this.closeBtn) {
      this.closeBtn.addEventListener("click", () => this.fecharModal());
    }

    if (this.isMobile) {
      if (this.btnGaleria) {
        this.btnGaleria.addEventListener("click", () => this.abrirGaleria());
      }

      if (this.btnCamera) {
        this.btnCamera.addEventListener("click", () => this.abrirCamera());
      }
    }

    this.configurarDragAndDrop();
  }

  abrirModal() {
    if (!this.modal) return;
    this.modal.style.display = "block";
    document.body.style.overflow = "hidden";
  }

  fecharModal() {
    if (!this.modal) return;
    this.modal.style.display = "none";
    document.body.style.overflow = "";
  }

  handleUploadClick() {
    if (this.fotosSelecionadas.length >= 3) {
      alert("Você já selecionou o máximo de 3 fotos!");
      return;
    }
    if (this.fotoInput) this.fotoInput.click();
  }

  abrirGaleria() {
    if (this.fotosSelecionadas.length >= 3) {
      alert("Você já selecionou o máximo de 3 fotos!");
      return;
    }
    if (this.fotoInput) {
      this.fotoInput.removeAttribute("capture");
      this.fotoInput.click();
    }
  }

  abrirCamera() {
    if (this.fotosSelecionadas.length >= 3) {
      alert("Você já selecionou o máximo de 3 fotos!");
      return;
    }
    if (this.fotoInput) {
      this.fotoInput.setAttribute("capture", "environment");
      this.fotoInput.click();
    }
  }

  atualizarInterface() {
    this.renderizarPreviews();
    this.atualizarContador();
    this.atualizarBotoes();
  }

  renderizarPreviews() {
    if (!this.previewContainer) return;

    this.previewContainer.innerHTML = "";

    this.fotosSelecionadas.forEach((foto, index) => {
      const fotoItem = document.createElement("div");
      fotoItem.className = "foto-item"; // ✅ Classe correta para o CSS

      fotoItem.innerHTML = `
        <img src="${foto.url}" alt="${foto.name}">
        <button type="button" class="remover-preview" data-index="${index}">
          <i class='bx bx-x'></i>
        </button>
      `;

      // Adicionar evento de remoção
      fotoItem
        .querySelector(".remover-preview")
        .addEventListener("click", (e) => {
          e.stopPropagation();
          this.removerFoto(index);
        });

      this.previewContainer.appendChild(fotoItem);
    });
  }

  formatarTamanho(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  atualizarContador() {
    if (this.contador) {
      const total = this.fotosSelecionadas.length;
      this.contador.textContent = `${total}/3 foto${total !== 1 ? "s" : ""}`;
    }
  }

  atualizarBotoes() {
    const totalFotos = this.fotosSelecionadas.length;

    if (this.limparBtn) {
      this.limparBtn.disabled = totalFotos === 0;
    }

    if (this.confirmarBtn) {
      this.confirmarBtn.disabled = totalFotos === 0;
    }

    const limiteAtingido = totalFotos >= 3;

    if (this.uploadArea) {
      this.uploadArea.classList.toggle("limite-alcancado", limiteAtingido);
      this.uploadArea
        .querySelectorAll("button")
        .forEach((btn) => (btn.disabled = limiteAtingido));
    }

    if (this.isMobile) {
      if (this.btnGaleria) {
        this.btnGaleria.disabled = limiteAtingido;
        this.btnGaleria.style.opacity = limiteAtingido ? "0.5" : "1";
      }
      if (this.btnCamera) {
        this.btnCamera.disabled = limiteAtingido;
        this.btnCamera.style.opacity = limiteAtingido ? "0.5" : "1";
      }
    }
  }

  configurarDragAndDrop() {
    if (!this.uploadArea) return;

    const handleDrag = (e) => {
      e.preventDefault();
      if (this.fotosSelecionadas.length < 3) {
        this.uploadArea.style.borderColor = "var(--cor-destaque)";
        this.uploadArea.style.backgroundColor = "rgba(4, 0, 45, 0.1)";
      }
    };

    this.uploadArea.addEventListener("dragover", handleDrag);
    this.uploadArea.addEventListener("dragenter", handleDrag);

    this.uploadArea.addEventListener("dragleave", () => {
      this.uploadArea.style.borderColor = "";
      this.uploadArea.style.backgroundColor = "";
    });

    this.uploadArea.addEventListener("drop", (e) => {
      e.preventDefault();
      this.uploadArea.style.borderColor = "";
      this.uploadArea.style.backgroundColor = "";

      if (
        e.dataTransfer.files.length > 0 &&
        this.fotosSelecionadas.length < 3
      ) {
        this.fotoInput.files = e.dataTransfer.files;
        this.fotoInput.dispatchEvent(new Event("change"));
      }
    });
  }

  handleFileSelect(event) {
    if (!event.target.files || event.target.files.length === 0) return;

    const files = Array.from(event.target.files)
      .slice(0, 3 - this.fotosSelecionadas.length)
      .filter((file) => file.type.match("image.*"));

    if (files.length !== event.target.files.length) {
      alert("Por favor, selecione apenas imagens!");
    }

    files.forEach((file) => this.processarImagem(file));
  }

  async processarImagem(file) {
    try {
      const reader = new FileReader();

      reader.onload = (e) => {
        this.fotosSelecionadas.push({
          name: file.name,
          type: file.type,
          size: file.size,
          lastModified: file.lastModified,
          url: e.target.result,
          dimensions: { width: 0, height: 0 },
        });

        this.atualizarInterface();
      };

      reader.onerror = () => {
        console.error("Erro ao ler arquivo:", file.name);
        alert("Erro ao processar a imagem. Tente novamente.");
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Erro ao processar imagem:", error);
      alert("Erro ao processar a imagem. Tente novamente.");
    }
  }

  removerFoto(index) {
    if (index >= 0 && index < this.fotosSelecionadas.length) {
      this.fotosSelecionadas.splice(index, 1);
      this.atualizarInterface();
    }
  }

  limparFotos() {
    this.fotosSelecionadas = [];
    window.fotosNoFormulario = [];
    this.atualizarInterface();
  }

  confirmarFotos() {
    // Armazenar fotos localmente (backward compatibility)
    window.fotosNoFormulario = [...this.fotosSelecionadas];

    // Disparar evento customizado para integração com sistema de storage
    const eventoFotos = new CustomEvent("fotosConfirmadas", {
      detail: {
        fotos: this.fotosSelecionadas,
        timestamp: new Date().toISOString(),
      },
    });
    document.dispatchEvent(eventoFotos);

    console.log("✅ Fotos confirmadas:", this.fotosSelecionadas.length);
    console.log("📤 Evento 'fotosConfirmadas' disparado");

    this.fecharModal();

    // Feedback visual
    this.mostrarNotificacao(
      `${this.fotosSelecionadas.length} foto(s) adicionada(s)`
    );
  }

  mostrarNotificacao(mensagem) {
    const notificacao = document.createElement("div");
    notificacao.className = "notificacao-foto";
    notificacao.textContent = mensagem;
    notificacao.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--cor-sucesso, #4caf50);
      color: white;
      padding: 15px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(notificacao);

    setTimeout(() => {
      notificacao.style.animation = "slideOut 0.3s ease-in";
      setTimeout(() => notificacao.remove(), 300);
    }, 3000);
  }
}

// Adicionar estilos de animação
const estilos = document.createElement("style");
estilos.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(estilos);

// Inicializar modal
document.addEventListener("DOMContentLoaded", () => {
  try {
    window.fotoModal = new FotoModal();
    console.log("✅ FotoModal inicializado e integrado");
  } catch (error) {
    console.error("❌ Erro ao inicializar FotoModal:", error);
  }
});
