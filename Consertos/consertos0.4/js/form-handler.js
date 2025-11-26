/**
 * Manipulador de formulários dinâmicos
 * Controla a alternância entre formulários de joia e relógio
 */

document.addEventListener("DOMContentLoaded", () => {
  const botoesSeletor = document.querySelectorAll(".botao-seletor");
  const formContainer = document.getElementById("form-container");

  // Inicializa com o formulário de joia ativo
  inicializarFormulario();

  // Configura eventos dos botões seletores
  botoesSeletor.forEach((botao) => {
    botao.addEventListener("click", () => {
      const tipoForm = botao.dataset.form;

      // Atualiza classes dos botões
      botoesSeletor.forEach((b) => b.classList.remove("ativo"));
      botao.classList.add("ativo");

      // Carrega o formulário correspondente
      carregarFormulario(tipoForm);
    });
  });

  /**
   * Inicializa o formulário padrão (joia)
   */
  function inicializarFormulario() {
    carregarFormulario("joia");
  }

  /**
   * Carrega o formulário dinâmico baseado no tipo
   * @param {string} tipo - 'joia' ou 'relogio'
   */
  function carregarFormulario(tipo) {
    if (!formContainer || !window.FormTemplates) return;

    // 1. Injeta o template base
    formContainer.innerHTML = window.FormTemplates.base;

    // 2. Injeta os campos específicos do tipo
    const camposMeio = document.getElementById("campos-meio-formulario");
    if (camposMeio && window.FormTemplates[tipo]) {
      camposMeio.innerHTML = window.FormTemplates[tipo].campos;
    }

    // 3. Injeta os checkboxes específicos
    const containerCheckboxes = document.getElementById(
      "checkboxes-especificos"
    );
    if (containerCheckboxes && window.FormTemplates[tipo]) {
      containerCheckboxes.innerHTML = window.FormTemplates[tipo].servicos;
    }

    // 4. Inicializa componentes
    inicializarComponentes();
  }

  /**
   * Inicializa todos os componentes do formulário
   */
  function inicializarComponentes() {
    // Inicializa date picker
    inicializarDatePicker();

    // Inicializa multiselects
    document.querySelectorAll(".container-multiselect").forEach((container) => {
      if (window.initMultiSelect) {
        window.initMultiSelect(container);
      }
    });

    // Configura máscaras de formatação
    configurarMascaras();

    // Configura modal de fotos
    configurarModalFotos();
  }

  /**
   * Configura máscaras de formatação para campos
   */
  function configurarMascaras() {
    const telefoneInput = document.getElementById("telefone");
    const valorInput = document.getElementById("valor");
    const dataInput = document.getElementById("data");

    if (telefoneInput && window.formatarTelefone) {
      telefoneInput.addEventListener("input", function () {
        window.formatarTelefone(this);
      });
    }

    if (valorInput && window.formatarValorDinamico) {
      valorInput.addEventListener("input", function () {
        window.formatarValorDinamico(this);
      });
      valorInput.addEventListener("focus", function () {
        this.select();
      });
    }

    if (dataInput && window.formatarDataInput) {
      dataInput.addEventListener("input", window.formatarDataInput);
    }
  }

  /**
   * Inicializa o date picker personalizado
   */
  function inicializarDatePicker() {
    const botaoCalendario = document.querySelector(".botao-calendario");
    if (botaoCalendario && window.mostrarDatePicker) {
      botaoCalendario.addEventListener("click", function () {
        window.mostrarDatePicker(this);
      });
    }

    // Configura navegação do calendário
    const datePickerHeader = document.querySelector(".date-picker-header");
    if (datePickerHeader) {
      const btnPrev = datePickerHeader.querySelector("button:first-child");
      const btnNext = datePickerHeader.querySelector("button:last-child");

      if (btnPrev && window.mudarMes) {
        btnPrev.addEventListener("click", () => window.mudarMes(-1));
      }

      if (btnNext && window.mudarMes) {
        btnNext.addEventListener("click", () => window.mudarMes(1));
      }
    }
  }

  /**
   * Configura funcionalidade do modal de fotos
   */
  function configurarModalFotos() {
    const botoesFoto = document.querySelectorAll(".botao-foto");
    const modal = document.getElementById("fotoModal");
    const closeModal = document.querySelector(".close-modal");

    botoesFoto.forEach((botao) => {
      botao.addEventListener("click", () => {
        if (modal) {
          modal.style.display = "block";
        }
      });
    });

    if (closeModal && modal) {
      closeModal.addEventListener("click", () => {
        modal.style.display = "none";
      });
    }

    // Fecha modal ao clicar fora
    if (modal) {
      window.addEventListener("click", (e) => {
        if (e.target === modal) {
          modal.style.display = "none";
        }
      });
    }
  }
});
