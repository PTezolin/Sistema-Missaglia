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

    if (!this.isMobile && this.uploadArea) {
      this.configurarDragAndDrop();
    }

    window.addEventListener("resize", () => {
      const novoIsMobile = window.innerWidth <= 768;
      if (novoIsMobile !== this.isMobile) {
        this.isMobile = novoIsMobile;
        this.configurarInterfacePorDispositivo();
      }
    });
  }

  abrirCamera() {
    if (this.fotosSelecionadas.length >= 3) return;

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";

    input.onchange = (e) => {
      if (e.target.files && e.target.files.length > 0) {
        this.processarArquivosSelecionados(e.target.files);
      }
    };

    input.click();
  }

  abrirGaleria() {
    if (this.fotosSelecionadas.length >= 3) return;

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;

    input.onchange = (e) => {
      if (e.target.files && e.target.files.length > 0) {
        this.processarArquivosSelecionados(e.target.files);
      }
    };

    input.click();
  }

  processarArquivosSelecionados(files) {
    const dataTransfer = new DataTransfer();
    for (let i = 0; i < files.length; i++) {
      if (this.fotosSelecionadas.length < 3) {
        dataTransfer.items.add(files[i]);
      }
    }
    this.fotoInput.files = dataTransfer.files;
    this.fotoInput.dispatchEvent(new Event("change"));
  }

  handleUploadClick() {
    if (this.fotosSelecionadas.length < 3 && !this.isMobile) {
      this.fotoInput.click();
    }
  }

  abrirModal() {
    this.isMobile = window.innerWidth <= 768;
    this.configurarInterfacePorDispositivo();

    const botaoAtivo = document.querySelector(".botao-seletor.ativo");
    this.formularioAtivo = botaoAtivo?.dataset.form || "relogio";

    this.fotosSelecionadas = [...(window.fotosNoFormulario || [])];

    this.modal.classList.add("aberto");
    document.body.style.overflow = "hidden";
    this.atualizarInterface();
  }

  fecharModal() {
    this.modal.classList.remove("aberto");
    document.body.style.overflow = "";
  }

  atualizarInterface() {
    const totalFotos = this.fotosSelecionadas.length;

    if (this.contador) {
      this.contador.textContent = `(${totalFotos}/3)`;
    }

    if (this.confirmarBtn) {
      this.confirmarBtn.disabled = totalFotos === 0;
    }

    if (this.previewContainer) {
      this.previewContainer.innerHTML = this.fotosSelecionadas
        .map(
          (foto, index) => `
          <div class="foto-item">
            <img src="${foto.url}" alt="Preview ${index + 1}">
            <button class="remover-preview" data-index="${index}">×</button>
          </div>
        `
        )
        .join("");

      this.previewContainer
        .querySelectorAll(".remover-preview")
        .forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.removerFoto(parseInt(btn.dataset.index));
          });
        });
    }

    if (this.uploadArea) {
      this.uploadArea.classList.toggle("limite-alcancado", totalFotos >= 3);
    }

    if (this.isMobile) {
      const limiteAtingido = totalFotos >= 3;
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
      const { url, width, height } = await this.redimensionarImagem(
        file,
        800,
        800,
        0.7
      );

      this.fotosSelecionadas.push({
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: file.lastModified,
        url: url,
        dimensions: { width, height },
      });

      this.atualizarInterface();
    } catch (error) {
      console.error("Erro ao processar imagem:", error);
      alert("Erro ao processar a imagem. Por favor, tente novamente.");
    }
  }

  redimensionarImagem(file, maxWidth, maxHeight, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        img.src = e.target.result;

        img.onload = () => {
          const canvas = document.createElement("canvas");
          const { width, height } = this.calcularProporcoes(
            img.width,
            img.height,
            maxWidth,
            maxHeight
          );

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          resolve({
            url: canvas.toDataURL("image/jpeg", quality),
            width,
            height,
          });
        };

        img.onerror = reject;
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  calcularProporcoes(width, height, maxWidth, maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);

    return {
      width: Math.floor(width * ratio),
      height: Math.floor(height * ratio),
    };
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
    window.fotosNoFormulario = [...this.fotosSelecionadas];
    this.fecharModal();
    console.log("Fotos confirmadas:", this.fotosSelecionadas);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  try {
    new FotoModal();
  } catch (error) {
    console.error("Erro ao inicializar o modal de fotos:", error);
  }
});
