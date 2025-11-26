// form-handler.js: Controla a troca entre os formulários "Joia" e "Relógio", salvando e restaurando o estado dos campos específicos de cada tipo antes de carregar o novo formulário. Ele também inicializa os componentes dinâmicos após a renderização.

document.addEventListener("DOMContentLoaded", () => {
  const botoesSeletor = document.querySelectorAll(".botao-seletor");
  const formContainer = document.getElementById("form-container");

  // Cache para armazenar dados compartilhados e específicos
  const dadosCompartilhados = {};
  const dadosEspecificos = {
    joia: {},
    relogio: {},
  };

  let tipoAtual = "joia";

  inicializarFormulario();

  botoesSeletor.forEach((botao) => {
    botao.addEventListener("click", () => {
      const novoTipo = botao.dataset.form;

      if (novoTipo !== tipoAtual) {
        // 1. Salvar dados antes de trocar
        salvarDadosFormulario(tipoAtual);

        // 2. Atualizar botões
        botoesSeletor.forEach((b) => b.classList.remove("ativo"));
        botao.classList.add("ativo");

        // 3. Carregar novo formulário
        tipoAtual = novoTipo;
        carregarFormulario(novoTipo);

        // 4. Restaurar dados e, em seguida, carregar o número de ordem
        // O setTimeout é mantido para garantir que o DOM seja atualizado
        setTimeout(() => {
          restaurarDadosFormulario(novoTipo);

          // SINCRONIZAÇÃO: Chama a função para preencher o número de ordem
          // após a renderização e restauração dos dados.
          if (window.dataService && window.dataService._preencherNumeroOrdem) {
            window.dataService._preencherNumeroOrdem(novoTipo);
          }
        }, 50);
      }
    });
  });

  function inicializarFormulario() {
    carregarFormulario("joia");

    // SINCRONIZAÇÃO INICIAL: Carrega o número de ordem para o formulário inicial
    setTimeout(() => {
      if (window.dataService && window.dataService._preencherNumeroOrdem) {
        window.dataService._preencherNumeroOrdem(tipoAtual);
      }
    }, 100); // Um pequeno delay para garantir que o DataService esteja inicializado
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

  function salvarDadosFormulario(tipo) {
    const form = document.querySelector(".formulario-conteudo");
    if (!form) return;

    // Salvar campos compartilhados (comuns entre joia e relógio)
    const camposCompartilhados = ["nome", "telefone", "descricao", "valor"];

    camposCompartilhados.forEach((campo) => {
      const elemento = document.getElementById(campo);
      if (elemento) {
        dadosCompartilhados[campo] = elemento.value;
      }
    });

    // Salvar checkbox pago
    const pago = document.getElementById("pago");
    if (pago) {
      dadosCompartilhados["pago"] = pago.checked;
    }

    // Salvar radio sexo
    const sexoSelecionado = document.querySelector(
      'input[name="sexo"]:checked'
    );
    if (sexoSelecionado) {
      dadosCompartilhados["sexo"] = sexoSelecionado.value;
    }

    // Salvar campos específicos do tipo atual
    const todosInputs = form.querySelectorAll("input, textarea, select");
    todosInputs.forEach((input) => {
      const id = input.id;
      const name = input.name;

      // Ignorar campos compartilhados (já salvos)
      if (
        camposCompartilhados.includes(id) ||
        id === "pago" ||
        name === "sexo"
      ) {
        return;
      }

      if (input.type === "checkbox" && name === "servicos") {
        if (!dadosEspecificos[tipo]["servicos"]) {
          dadosEspecificos[tipo]["servicos"] = [];
        }
        if (input.checked) {
          dadosEspecificos[tipo]["servicos"].push(input.value);
        }
      } else if (input.type === "hidden" && id.includes("selecionado")) {
        dadosEspecificos[tipo][id] = input.value;
      } else if (
        input.type === "text" &&
        !input.classList.contains("tag-input")
      ) {
        dadosEspecificos[tipo][id] = input.value;
      }
    });

    // Salvar tags dos multiselects
    const tagsContainers = form.querySelectorAll(".tags-container");
    tagsContainers.forEach((container) => {
      const multiselect = container.closest(".container-multiselect");
      if (multiselect) {
        const fieldName = multiselect.dataset.field;
        const tags = Array.from(container.querySelectorAll(".tag")).map((tag) =>
          tag.textContent.replace("×", "").trim()
        );
        dadosEspecificos[tipo][fieldName + "_tags"] = tags;
      }
    });
  }

  function restaurarDadosFormulario(tipo) {
    const form = document.querySelector(".formulario-conteudo");
    if (!form) return;

    // Restaurar campos compartilhados
    Object.keys(dadosCompartilhados).forEach((campo) => {
      if (campo === "pago") {
        const elemento = document.getElementById(campo);
        if (elemento) {
          elemento.checked = dadosCompartilhados[campo];
        }
      } else if (campo === "sexo") {
        const radio = document.querySelector(
          `input[name="sexo"][value="${dadosCompartilhados[campo]}"]`
        );
        if (radio) {
          radio.checked = true;
        }
      } else {
        const elemento = document.getElementById(campo);
        if (elemento && dadosCompartilhados[campo]) {
          elemento.value = dadosCompartilhados[campo];
        }
      }
    });

    // Restaurar campos específicos do tipo
    const dadosTipo = dadosEspecificos[tipo];

    Object.keys(dadosTipo).forEach((campo) => {
      if (campo === "servicos") {
        dadosTipo[campo].forEach((valor) => {
          const checkbox = document.querySelector(
            `input[name="servicos"][value="${valor}"]`
          );
          if (checkbox) {
            checkbox.checked = true;
          }
        });
      } else if (campo.endsWith("_tags")) {
        // Restaurar tags do multiselect
        const fieldName = campo.replace("_tags", "");
        const multiselect = document.querySelector(
          `[data-field="${fieldName}"]`
        );
        if (multiselect && dadosTipo[campo].length > 0) {
          const tagsContainer = multiselect.querySelector(".tags-container");
          const hiddenInput = multiselect.querySelector("input[type='hidden']");

          if (tagsContainer && hiddenInput) {
            // Limpar tags existentes antes de restaurar
            tagsContainer.innerHTML = "";

            dadosTipo[campo].forEach((tagText) => {
              // Criar tag visualmente
              const tag = document.createElement("span");
              tag.className = "tag";
              tag.innerHTML = `${tagText}<span class="tag-remove" data-value="${tagText}">×</span>`;
              tagsContainer.appendChild(tag);

              // Marcar checkbox correspondente
              const checkbox = multiselect.querySelector(
                `input[type="checkbox"][data-value="${tagText}"]`
              );
              if (checkbox) {
                checkbox.checked = true;
              }
            });

            // Atualizar hidden input
            hiddenInput.value = dadosTipo[campo].join(",");

            // Reconectar eventos de remoção
            tagsContainer
              .querySelectorAll(".tag-remove")
              .forEach((removeBtn) => {
                removeBtn.addEventListener("click", function () {
                  const value = this.dataset.value;
                  this.parentElement.remove();

                  const checkbox = multiselect.querySelector(
                    `input[type="checkbox"][data-value="${value}"]`
                  );
                  if (checkbox) {
                    checkbox.checked = false;
                  }

                  const tags = Array.from(
                    tagsContainer.querySelectorAll(".tag")
                  ).map((t) => t.textContent.replace("×", "").trim());
                  hiddenInput.value = tags.join(",");
                });
              });
          }
        }
      } else {
        const elemento = document.getElementById(campo);
        if (elemento && dadosTipo[campo]) {
          elemento.value = dadosTipo[campo];
        }
      }
    });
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
    configurarBotaoConfirmar();
  }

  function configurarBotaoConfirmar() {
    const botaoConfirmar = document.querySelector(".botao-confirmar");
    // Remove o listener antigo para evitar duplicação
    if (botaoConfirmar) {
      botaoConfirmar.removeEventListener("click", () => {
        window.dataService.handleFormSubmission();
      });
    }

    if (botaoConfirmar && window.dataService) {
      botaoConfirmar.addEventListener("click", () => {
        window.dataService.handleFormSubmission();
      });
    }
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
