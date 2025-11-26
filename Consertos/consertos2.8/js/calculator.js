// calculator.js: Implementa a lógica da calculadora de preços, incluindo a injeção do botão no formulário, a exibição do modal, o cálculo simples de soma de valores digitados e a aplicação do resultado no campo "Valor".

class CalculadoraPrecos {
  constructor() {
    this.calculadoraVisivel = false;
    this.calculadoraContainer = null;
    this.campoValor = null;
    this.inputCalculadora = null;

    this.inicializar();
  }

  inicializar() {
    this.criarCalculadora();
    this.configurarEventos();
    console.log("🧮 Calculadora de preços inicializada");

    // Tentar injetar o botão imediatamente
    setTimeout(() => this.injetarBotaoCalculadora(), 500);

    // Observar mudanças no DOM
    this.observarMudancas();
  }

  criarCalculadora() {
    this.calculadoraContainer = document.createElement("div");
    this.calculadoraContainer.className = "calculadora-container";
    this.calculadoraContainer.innerHTML = `
            <div class="calculadora-header">
                <span>Calculadora de Preços</span>
                <button type="button" class="calculadora-fechar">
                    <i class='bx bx-x'></i>
                </button>
            </div>
            <div class="calculadora-body">
                <input type="text" 
                       class="calculadora-input" 
                       placeholder="Ex: 30 20 15"
                       inputmode="numeric">
                <div class="calculadora-preview">
                    <span>Resultado: </span>
                    <span class="calculadora-resultado">R$ 0,00</span>
                </div>
            </div>
            <div class="calculadora-footer">
                <button type="button" class="btn-calculadora btn-calculadora-limpar">
                    Limpar
                </button>
                <button type="button" class="btn-calculadora btn-calculadora-aplicar">
                    Aplicar
                </button>
            </div>
        `;

    document.body.appendChild(this.calculadoraContainer);
    this.inputCalculadora =
      this.calculadoraContainer.querySelector(".calculadora-input");
  }

  configurarEventos() {
    // Eventos da calculadora
    this.calculadoraContainer
      .querySelector(".calculadora-fechar")
      .addEventListener("click", () => {
        this.esconderCalculadora();
      });

    this.calculadoraContainer
      .querySelector(".btn-calculadora-limpar")
      .addEventListener("click", () => {
        this.limparCalculadora();
      });

    this.calculadoraContainer
      .querySelector(".btn-calculadora-aplicar")
      .addEventListener("click", () => {
        this.aplicarResultado();
      });

    // Input da calculadora - cálculo em tempo real
    this.inputCalculadora.addEventListener("input", () => {
      this.atualizarPreview();
    });

    this.inputCalculadora.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        this.aplicarResultado();
      } else if (e.key === "Escape") {
        this.esconderCalculadora();
      }
    });

    // Fechar ao clicar fora
    document.addEventListener("click", (e) => {
      if (
        this.calculadoraVisivel &&
        !this.calculadoraContainer.contains(e.target) &&
        !e.target.closest(".botao-calculadora")
      ) {
        this.esconderCalculadora();
      }
    });
  }

  observarMudancas() {
    const observer = new MutationObserver(() => {
      this.injetarBotaoCalculadora();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  injetarBotaoCalculadora() {
    const containerValor = document.querySelector(".container-valor-pago");
    if (!containerValor) return;

    const botaoExistente = containerValor.querySelector(".botao-calculadora");
    if (botaoExistente) return;

    const botaoCalculadora = document.createElement("button");
    botaoCalculadora.type = "button";
    botaoCalculadora.className = "botao-calculadora";
    botaoCalculadora.title = "Abrir calculadora de preços";
    botaoCalculadora.innerHTML = '<i class="bx bx-calculator"></i>';

    botaoCalculadora.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.mostrarCalculadora();
    });

    // Inserir antes do grupo de pagamento
    const grupoPagamento = containerValor.querySelector(".grupo-pagamento");
    if (grupoPagamento) {
      containerValor.insertBefore(botaoCalculadora, grupoPagamento);
    }
  }

  // No método mostrarCalculadora() do calculator.js
  mostrarCalculadora() {
    this.campoValor = document.getElementById("valor");
    if (!this.campoValor) return;

    // POSICIONAMENTO RELATIVO À TELA
    if (window.innerWidth > 768) {
      // DESKTOP - Centralizado horizontalmente, 20% do topo
      this.calculadoraContainer.style.top = "20%";
      this.calculadoraContainer.style.left = "50%";
      this.calculadoraContainer.style.transform = "translateX(-50%)";
      this.calculadoraContainer.style.width = "320px";

      console.log("📍 Calculadora posicionada no centro superior da tela");
    } else {
      // MOBILE - Centralizado na tela
      this.calculadoraContainer.style.top = "50%";
      this.calculadoraContainer.style.left = "50%";
      this.calculadoraContainer.style.transform = "translate(-50%, -50%)";
      this.calculadoraContainer.style.width = "90vw";
      this.calculadoraContainer.style.maxWidth = "320px";
    }

    // Mostrar calculadora
    this.calculadoraContainer.classList.add("visivel");
    this.calculadoraVisivel = true;

    // Focar no input
    setTimeout(() => {
      this.inputCalculadora.focus();
      this.inputCalculadora.select();
      this.forcarTecladoNumerico();
    }, 100);
  }

  esconderCalculadora() {
    this.calculadoraContainer.classList.remove("visivel");
    this.calculadoraVisivel = false;

    if (this.campoValor) {
      this.campoValor.focus();
    }
  }

  limparCalculadora() {
    this.inputCalculadora.value = "";
    this.atualizarPreview();
    this.inputCalculadora.focus();
  }

  atualizarPreview() {
    const expressao = this.inputCalculadora.value.trim();
    const resultadoElement = this.calculadoraContainer.querySelector(
      ".calculadora-resultado"
    );

    if (!expressao) {
      resultadoElement.textContent = "R$ 0,00";
      resultadoElement.classList.remove("erro");
      return;
    }

    try {
      const resultado = this.calcularExpressao(expressao);
      resultadoElement.textContent = this.formatarValor(resultado);
      resultadoElement.classList.remove("erro");
    } catch (error) {
      resultadoElement.textContent = "Digite números";
      resultadoElement.classList.add("erro");
    }
  }

  calcularExpressao(expressao) {
    // MÉTODO SIMPLES: Encontrar todos os números e somar
    const numeros = expressao.match(/\d+[\.,]?\d*/g);

    if (!numeros || numeros.length === 0) {
      throw new Error("Nenhum número encontrado");
    }

    // Converter para números (tratar tanto . quanto , como decimal)
    const valores = numeros.map((num) => {
      // Substituir vírgula por ponto para parseFloat
      const numeroString = num.replace(",", ".");
      return parseFloat(numeroString) || 0;
    });

    // Somar todos os números
    const resultado = valores.reduce((total, num) => total + num, 0);

    return Math.max(0, resultado);
  }

  formatarValor(valor) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);
  }

  aplicarResultado() {
    try {
      const expressao = this.inputCalculadora.value.trim();
      if (!expressao) {
        this.esconderCalculadora();
        return;
      }

      const resultado = this.calcularExpressao(expressao);
      const valorFormatado = this.formatarValor(resultado);

      // Atualizar campo valor principal
      if (this.campoValor) {
        this.campoValor.value = valorFormatado;
        this.campoValor.dispatchEvent(new Event("input", { bubbles: true }));
      }

      this.esconderCalculadora();
    } catch (error) {
      // Feedback visual de erro
      this.inputCalculadora.style.borderColor = "var(--cor-perigo)";
      setTimeout(() => {
        this.inputCalculadora.style.borderColor = "";
      }, 2000);
    }
  }
}

// Inicialização simples
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    window.calculadoraPrecos = new CalculadoraPrecos();
  }, 1000);
});
