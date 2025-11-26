// autocomplete-descricao.js: Gerencia o recurso de autocompletar para o campo "Descrição", filtrando sugestões com base no tipo de formulário ativo (Joia/Relógio) e na linha de texto atual.

document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Inicializando Autocomplete Aprimorado para Descrição");

  // Sugestões organizadas por tipo de formulário
  const SUGESTOES_POR_TIPO = {
    joia: [
      "1 Corrente de ouro modelo veneziana para soldar com",
      "1 Corrente de prata modelo veneziana para soldar com",
      "1 Anel de ouro para soldar",
      "1 Anel de prata para soldar",
      "1 Pulseira de ouro para soldar",
      "1 Pulseira de prata para soldar",
      "1 Par de Brinco de ouro para soldar",
      "1 Par de Brinco de prata para soldar",
      "1 Anel de ouro para aumentar",
      "1 Anel de ouro para diminuir",
      "1 Anel de prata para aumentar",
      "1 Anel de prata para diminuir",
      "1 Corrente de ouro para limpeza",
      "1 Corrente de prata para limpeza",
      "1 Aliança de ouro para soldar",
      "1 Aliança de prata para soldar",
      "1 Pingente de ouro para soldar",
      "1 Pingente de prata para soldar",
      "1 Corrente de ouro para trocar fecho",
      "1 Corrente de prata para trocar fecho",
      "1 Pulseira de ouro para trocar fecho",
      "1 Pulseira de prata para trocar fecho",
      "1 Corrente de ouro para soldar argola",
      "1 Corrente de prata para soldar argola",
      "1 Pulseira de ouro para soldar argola",
      "1 Pulseira de prata para soldar argola",
      "1 Tornozeleira de ouro para soldar",
      "1 Tornozeleira de prata para soldar",
      "1 Par de Brinco de ouro para trocar tarraxa",
      "1 Par de Brinco de prata para trocar tarraxa",
      "1 Colar para reenfiar a corrente e verificar a integridade",
      "1 Corrente de ouro modelo groumet para soldar com",
      "1 Corrente de prata modelo groumet para soldar com",
      "1 Corrente de ouro modelo cartier para soldar com",
      "1 Corrente de prata modelo cartier para soldar com",
      "1 Corrente de ouro modelo singapura para soldar com",
      "1 Corrente de prata modelo singapura para soldar com",
      "1 Corrente de ouro modelo elo português para soldar com",
      "1 Corrente de prata modelo elo português para soldar com",
    ],
    relogio: [
      "1 Relógio para trocar a bateria",
      "1 Relógio para identificar o defeito no funcionamento e realizar análise detalhada do motivo da falha.",
      "1 Relógio para trocar a pulseira",
      "1 Relógio para trocar o vidro",
      "1 Relógio para revisão geral",
      "1 Relógio para ajuste de tamanho",
      "1 Relógio para revisão geral",
      "1 Relógio para reparo no mecanismo",
      "1 Relógio para troca de coroa",
      "1 Relógio para colar os numeros",
    ],
  };

  let autocompleteContainer = null;
  let activeTextarea = null;
  let currentFormType = "joia";
  let currentSuggestions = [];
  let highlightedIndex = -1;

  // Inicialização do sistema
  function init() {
    criarContainer();
    setupFormTypeDetection();
    setupEventListeners();
    detectarFormularioInicial();
    console.log("✅ Autocomplete inicializado com sucesso");
  }

  // Configura detecção do tipo de formulário
  function setupFormTypeDetection() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "class") {
          atualizarTipoFormulario();
        }
      });
    });

    const botoes = document.querySelectorAll(".botao-seletor");
    botoes.forEach((botao) => {
      observer.observe(botao, { attributes: true });

      // Backup para clique direto
      botao.addEventListener("click", () => {
        setTimeout(atualizarTipoFormulario, 50);
      });
    });
  }

  function atualizarTipoFormulario() {
    const joiaBtn = document.querySelector(
      '.botao-seletor[data-form="joia"].ativo'
    );
    const relogioBtn = document.querySelector(
      '.botao-seletor[data-form="relogio"].ativo'
    );

    const novoTipo = relogioBtn ? "relogio" : "joia";

    if (novoTipo !== currentFormType) {
      currentFormType = novoTipo;
      console.log(`🔄 Formulário alterado para: ${currentFormType}`);

      // Atualizar sugestões se o textarea estiver ativo
      if (activeTextarea) {
        const linhaAtual = getCurrentLine(activeTextarea);
        if (linhaAtual.length > 0) {
          mostrarSugestoesParaTexto(linhaAtual);
        }
      }
    }
  }

  // Cria container do autocomplete
  function criarContainer() {
    if (autocompleteContainer) return;

    autocompleteContainer = document.createElement("div");
    autocompleteContainer.className = "autocomplete-descricao-container";
    autocompleteContainer.id = "autocomplete-descricao";

    document.body.appendChild(autocompleteContainer);
  }

  // Configura event listeners
  function setupEventListeners() {
    // Delegação de eventos para input
    document.addEventListener("input", (e) => {
      if (e.target.id === "descricao") {
        activeTextarea = e.target;
        const texto = getCurrentLine(activeTextarea);
        mostrarSugestoesParaTexto(texto);
      }
    });

    // Foco no textarea
    document.addEventListener("focusin", (e) => {
      if (e.target.id === "descricao") {
        activeTextarea = e.target;
        const texto = getCurrentLine(activeTextarea);
        if (texto.length > 0) {
          mostrarSugestoesParaTexto(texto);
        }
      }
    });

    // Clique fora para fechar
    document.addEventListener("click", (e) => {
      if (activeTextarea && autocompleteContainer) {
        const isAutocompleteClick = autocompleteContainer.contains(e.target);
        const isTextareaClick = activeTextarea.contains(e.target);

        if (!isAutocompleteClick && !isTextareaClick) {
          esconderAutocomplete();
        }
      }
    });

    // Navegação por teclado
    document.addEventListener("keydown", (e) => {
      if (
        !activeTextarea ||
        !autocompleteContainer ||
        autocompleteContainer.style.display === "none"
      ) {
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          navegarSugestoes(1);
          break;
        case "ArrowUp":
          e.preventDefault();
          navegarSugestoes(-1);
          break;
        case "Enter":
          e.preventDefault();
          selecionarSugestaoAtual();
          break;
        case "Escape":
          esconderAutocomplete();
          break;
        case "Tab":
          esconderAutocomplete();
          break;
      }
    });

    // Reposicionar durante scroll
    document.addEventListener(
      "scroll",
      () => {
        if (activeTextarea && autocompleteContainer.style.display === "block") {
          reposicionarAutocomplete();
        }
      },
      true
    );
  }

  // Obtém a linha atual do textarea
  function getCurrentLine(textarea) {
    const cursorPos = textarea.selectionStart;
    const value = textarea.value;
    const lineStart = value.lastIndexOf("\n", cursorPos - 1) + 1;
    const lineEnd = value.indexOf("\n", cursorPos);
    return value
      .substring(lineStart, lineEnd === -1 ? value.length : lineEnd)
      .trim();
  }

  // Mostra sugestões baseadas no texto
  function mostrarSugestoesParaTexto(texto) {
    if (texto.length === 0) {
      esconderAutocomplete();
      return;
    }

    const sugestoesDoTipo = SUGESTOES_POR_TIPO[currentFormType] || [];
    const filtradas = sugestoesDoTipo.filter((s) =>
      s.toLowerCase().includes(texto.toLowerCase())
    );

    currentSuggestions = filtradas;
    highlightedIndex = -1;

    if (filtradas.length > 0) {
      renderizarSugestoes(filtradas);
    } else {
      esconderAutocomplete();
    }
  }

  // Renderiza a lista de sugestões
  function renderizarSugestoes(sugestoes) {
    if (!autocompleteContainer) return;

    autocompleteContainer.innerHTML = "";

    sugestoes.forEach((sugestao, index) => {
      const item = document.createElement("div");
      item.className = `autocomplete-item ${
        index === highlightedIndex ? "highlighted" : ""
      }`;
      item.textContent = sugestao;
      item.dataset.index = index;

      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        selecionarSugestao(sugestao);
      });

      autocompleteContainer.appendChild(item);
    });

    reposicionarAutocomplete();
    autocompleteContainer.style.display = "block";
  }

  // Reposiciona o autocomplete
  function reposicionarAutocomplete() {
    if (!activeTextarea || !autocompleteContainer) return;

    const textareaRect = activeTextarea.getBoundingClientRect();
    const scrollY = window.scrollY || document.documentElement.scrollTop;

    autocompleteContainer.style.top = `${textareaRect.bottom + scrollY}px`;
    autocompleteContainer.style.left = `${textareaRect.left}px`;
    autocompleteContainer.style.width = `${textareaRect.width}px`;
  }

  // Navega pelas sugestões
  function navegarSugestoes(direcao) {
    if (currentSuggestions.length === 0) return;

    highlightedIndex += direcao;

    if (highlightedIndex < 0) {
      highlightedIndex = currentSuggestions.length - 1;
    } else if (highlightedIndex >= currentSuggestions.length) {
      highlightedIndex = 0;
    }

    // Atualizar highlight visual
    const items = autocompleteContainer.querySelectorAll(".autocomplete-item");
    items.forEach((item, index) => {
      item.classList.toggle("highlighted", index === highlightedIndex);
    });

    // Scroll para o item destacado
    const itemDestacado = items[highlightedIndex];
    if (itemDestacado) {
      itemDestacado.scrollIntoView({ block: "nearest" });
    }
  }

  // Seleciona a sugestão atual (teclado)
  function selecionarSugestaoAtual() {
    if (highlightedIndex >= 0 && highlightedIndex < currentSuggestions.length) {
      selecionarSugestao(currentSuggestions[highlightedIndex]);
    }
  }

  // Seleciona uma sugestão específica
  function selecionarSugestao(sugestao) {
    if (!activeTextarea) return;

    const cursorPos = activeTextarea.selectionStart;
    const value = activeTextarea.value;
    const lineStart = value.lastIndexOf("\n", cursorPos - 1) + 1;
    const lineEnd = value.indexOf("\n", cursorPos);

    const newValue =
      value.substring(0, lineStart) +
      sugestao +
      "\n" +
      (lineEnd === -1 ? "" : value.substring(lineEnd + 1));

    activeTextarea.value = newValue;

    // Posicionar cursor no início da próxima linha
    const newCursorPos = lineStart + sugestao.length + 1;
    activeTextarea.setSelectionRange(newCursorPos, newCursorPos);

    esconderAutocomplete();
    activeTextarea.focus();

    // Disparar evento de input para outros listeners
    activeTextarea.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // Esconde o autocomplete
  function esconderAutocomplete() {
    if (autocompleteContainer) {
      autocompleteContainer.style.display = "none";
      highlightedIndex = -1;
    }
  }

  // Detecta formulário inicial
  function detectarFormularioInicial() {
    const relogioBtnAtivo = document.querySelector(
      '.botao-seletor[data-form="relogio"].ativo'
    );
    currentFormType = relogioBtnAtivo ? "relogio" : "joia";
    console.log(`📋 Formulário inicial detectado: ${currentFormType}`);
  }

  // Inicializar
  init();
});
