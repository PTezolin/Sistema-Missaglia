document.addEventListener("DOMContentLoaded", () => {
  const botoesSeletor = document.querySelectorAll(".botao-seletor");
  const formContainer = document.getElementById("form-container");

  inicializarFormulario();

  botoesSeletor.forEach((botao) => {
    botao.addEventListener("click", () => {
      const tipoForm = botao.dataset.form;
      botoesSeletor.forEach((b) => b.classList.remove("ativo"));
      botao.classList.add("ativo");
      carregarFormulario(tipoForm);
    });
  });

  function inicializarFormulario() {
    carregarFormulario("joia");
  }

  function carregarFormulario(tipo) {
    if (!formContainer || !window.FormTemplates) return;

    formContainer.innerHTML = window.FormTemplates.base;

    const camposMeio = document.getElementById("campos-meio-formulario");
    if (camposMeio && window.FormTemplates[tipo]) {
      camposMeio.innerHTML = window.FormTemplates[tipo].campos;
    }

    const containerCheckboxes = document.getElementById(
      "checkboxes-especificos"
    );
    if (containerCheckboxes && window.FormTemplates[tipo]) {
      containerCheckboxes.innerHTML = window.FormTemplates[tipo].servicos;
    }

    inicializarComponentes();
  }

  function inicializarComponentes() {
    inicializarDatePicker();

    document.querySelectorAll(".container-multiselect").forEach((container) => {
      if (window.initMultiSelect) {
        window.initMultiSelect(container);
      }
    });

    configurarMascaras();
    configurarModalFotos();
  }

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

  function inicializarDatePicker() {
    const botaoCalendario = document.querySelector(".botao-calendario");
    if (botaoCalendario && window.mostrarDatePicker) {
      botaoCalendario.addEventListener("click", function () {
        window.mostrarDatePicker(this);
      });
    }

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

  function configurarModalFotos() {
    const botoesFoto = document.querySelectorAll(".botao-foto");
    const modal = document.getElementById("fotoModal");
    const closeModal = document.querySelector(".modal-fechar");

    botoesFoto.forEach((botao) => {
      botao.addEventListener("click", () => {
        if (modal) modal.style.display = "block";
      });
    });

    if (closeModal && modal) {
      closeModal.addEventListener("click", () => {
        modal.style.display = "none";
      });
    }

    if (modal) {
      window.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
      });
    }
  }
});
