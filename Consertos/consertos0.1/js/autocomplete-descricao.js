// js/autocomplete-descricao.js - Versão com sugestões separadas por tipo
document.addEventListener("DOMContentLoaded", () => {
  console.log("Inicializando Autocomplete com suporte a múltiplas linhas e tipos de formulário.");

  // Sugestões organizadas por tipo de formulário
  const SUGESTOES_POR_TIPO = {
    joia: [
      "1 Corrente de ouro para soldar",
      "1 Corrente de prata para soldar",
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
      "1 Colar para reenfiar a corrente e verificar a integridade"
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
      "1 Relógio para colar os numeros"
    ]
  };

  let autocompleteContainer = null;
  let activeTextarea = null;
  let currentFormType = 'joia'; // Valor padrão

  // Configura listeners para detectar o tipo de formulário ativo
  function setupFormTypeDetection() {
    // Observa mudanças no botão ativo
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const joiaBtn = document.querySelector('.botao-seletor[data-form="joia"]');
          const relogioBtn = document.querySelector('.botao-seletor[data-form="relogio"]');
          
          if (joiaBtn && joiaBtn.classList.contains('ativo')) {
            currentFormType = 'joia';
            console.log('Formulário alterado para: Joia');
          } else if (relogioBtn && relogioBtn.classList.contains('ativo')) {
            currentFormType = 'relogio';
            console.log('Formulário alterado para: Relógio');
          }
        }
      });
    });

    // Observa ambos os botões
    const joiaBtn = document.querySelector('.botao-seletor[data-form="joia"]');
    const relogioBtn = document.querySelector('.botao-seletor[data-form="relogio"]');
    
    if (joiaBtn) observer.observe(joiaBtn, { attributes: true });
    if (relogioBtn) observer.observe(relogioBtn, { attributes: true });

    // Configura clique direto nos botões (backup)
    if (joiaBtn) {
      joiaBtn.addEventListener('click', () => {
        currentFormType = 'joia';
        console.log('Formulário alterado para: Joia (click)');
      });
    }
    
    if (relogioBtn) {
      relogioBtn.addEventListener('click', () => {
        currentFormType = 'relogio';
        console.log('Formulário alterado para: Relógio (click)');
      });
    }
  }

  function criarContainer() {
    if (autocompleteContainer) return;

    autocompleteContainer = document.createElement("div");
    autocompleteContainer.className = "autocomplete-container";
    Object.assign(autocompleteContainer.style, {
      position: "absolute",
      zIndex: "1001",
      background: "white",
      border: "1px solid #ddd",
      borderRadius: "4px",
      boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
      maxHeight: "200px",
      overflowY: "auto",
      display: "none",
    });
    document.body.appendChild(autocompleteContainer);
  }

  function getCurrentLine(textarea) {
    const cursorPos = textarea.selectionStart;
    const value = textarea.value;
    const lineStart = value.lastIndexOf("\n", cursorPos - 1) + 1;
    const lineEnd = value.indexOf("\n", cursorPos);
    return value
      .substring(lineStart, lineEnd === -1 ? value.length : lineEnd)
      .trim();
  }

  function mostrarSugestoes(sugestoes, textarea) {
    if (!sugestoes.length) {
      autocompleteContainer.style.display = "none";
      return;
    }

    autocompleteContainer.innerHTML = "";
    sugestoes.forEach((sugestao) => {
      const item = document.createElement("div");
      item.className = "autocomplete-item";
      item.textContent = sugestao;
      Object.assign(item.style, {
        padding: "10px",
        cursor: "pointer",
        borderBottom: "1px solid #f0f0f0",
      });
      item.onmouseenter = () => (item.style.backgroundColor = "#f5f5f5");
      item.onmouseleave = () => (item.style.backgroundColor = "white");

      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        const cursorPos = textarea.selectionStart;
        const value = textarea.value;
        const lineStart = value.lastIndexOf("\n", cursorPos - 1) + 1;
        const lineEnd = value.indexOf("\n", cursorPos);

        const newValue =
          value.substring(0, lineStart) +
          sugestao +
          "\n" +
          (lineEnd === -1 ? "" : value.substring(lineEnd + 1));

        textarea.value = newValue;

        const newCursorPos = lineStart + sugestao.length + 1;
        textarea.setSelectionRange(newCursorPos, newCursorPos);

        autocompleteContainer.style.display = "none";
        textarea.focus();
      });
      autocompleteContainer.appendChild(item);
    });

    // Posiciona o container relativo ao textarea
    const textareaRect = textarea.getBoundingClientRect();
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    
    autocompleteContainer.style.position = "absolute";
    autocompleteContainer.style.width = textarea.offsetWidth + "px";
    autocompleteContainer.style.top = (textareaRect.bottom + scrollY) + "px";
    autocompleteContainer.style.left = textareaRect.left + "px";
    autocompleteContainer.style.display = "block";
  }

  // Delegação de eventos
  document.addEventListener("input", (e) => {
    if (e.target.id === "descricao") {
      activeTextarea = e.target;
      const linhaAtual = getCurrentLine(activeTextarea);

      if (linhaAtual.length > 0) {
        // Filtra as sugestões baseadas no tipo de formulário atual
        const sugestoesDoTipo = SUGESTOES_POR_TIPO[currentFormType] || [];
        const filtradas = sugestoesDoTipo.filter((s) =>
          s.toLowerCase().includes(linhaAtual.toLowerCase())
        );
        mostrarSugestoes(filtradas, activeTextarea);
      } else {
        if (autocompleteContainer) autocompleteContainer.style.display = "none";
      }
    }
  });

  document.addEventListener("focusin", (e) => {
    if (e.target.id === "descricao") {
      activeTextarea = e.target;
      const linhaAtual = getCurrentLine(activeTextarea);
      if (linhaAtual.length > 0) {
        const sugestoesDoTipo = SUGESTOES_POR_TIPO[currentFormType] || [];
        const filtradas = sugestoesDoTipo.filter((s) =>
          s.toLowerCase().includes(linhaAtual.toLowerCase())
        );
        mostrarSugestoes(filtradas, activeTextarea);
      }
    }
  });

  document.addEventListener("click", (e) => {
    if (
      activeTextarea &&
      !activeTextarea.contains(e.target) &&
      autocompleteContainer &&
      !autocompleteContainer.contains(e.target)
    ) {
      autocompleteContainer.style.display = "none";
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

    const items = autocompleteContainer.querySelectorAll(".autocomplete-item");
    if (!items.length) return;

    const currentItem = autocompleteContainer.querySelector(
      ".autocomplete-item.highlighted"
    );

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!currentItem) {
          items[0].classList.add("highlighted");
        } else {
          currentItem.classList.remove("highlighted");
          const nextItem = currentItem.nextElementSibling || items[0];
          nextItem.classList.add("highlighted");
          nextItem.scrollIntoView({ block: "nearest" });
        }
        break;

      case "ArrowUp":
        e.preventDefault();
        if (!currentItem) {
          items[items.length - 1].classList.add("highlighted");
        } else {
          currentItem.classList.remove("highlighted");
          const prevItem =
            currentItem.previousElementSibling || items[items.length - 1];
          prevItem.classList.add("highlighted");
          prevItem.scrollIntoView({ block: "nearest" });
        }
        break;

      case "Enter":
        e.preventDefault();
        if (currentItem) {
          currentItem.dispatchEvent(new MouseEvent("mousedown"));
        }
        break;

      case "Escape":
        autocompleteContainer.style.display = "none";
        break;
    }
  });

  // Atualiza posição durante scroll
  document.addEventListener("scroll", () => {
    if (activeTextarea && autocompleteContainer.style.display === "block") {
      const textareaRect = activeTextarea.getBoundingClientRect();
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      
      autocompleteContainer.style.top = (textareaRect.bottom + scrollY) + "px";
      autocompleteContainer.style.left = textareaRect.left + "px";
    }
  }, true);

  // Inicialização
  setupFormTypeDetection();
  criarContainer();

  // Detecta o tipo inicial
  const joiaBtnAtivo = document.querySelector('.botao-seletor[data-form="joia"].ativo');
  const relogioBtnAtivo = document.querySelector('.botao-seletor[data-form="relogio"].ativo');
  
  if (relogioBtnAtivo) {
    currentFormType = 'relogio';
    console.log('Formulário inicial: Relógio');
  } else if (joiaBtnAtivo) {
    currentFormType = 'joia';
    console.log('Formulário inicial: Joia');
  }
});