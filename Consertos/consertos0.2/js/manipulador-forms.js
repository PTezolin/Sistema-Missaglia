/**
 * Gerencia a renderização e alternância dos formulários Joia/Relógio
 */
document.addEventListener("DOMContentLoaded", () => {
  const botoes = document.querySelectorAll(".botao-seletor");
  const container = document.getElementById("form-container");

  // Template HTML base comum
  const htmlBase = `
        <div class="formulario-conteudo">
            <!-- Nome e Ordem -->
            <div class="linha-formulario">
                <div class="grupo-formulario">
                    <label for="nome">Nome:</label>
                    <input type="text" id="nome" class="entrada-formulario" required placeholder="Nome do cliente">
                </div>
                <div class="grupo-formulario">
                    <label for="ordem">N° Ordem:</label>
                    <input type="text" id="ordem" class="entrada-formulario" readonly placeholder="Carregando...">
                </div>
            </div>

            <!-- Telefone, Data, Sexo -->
            <div class="linha-formulario">
                <div class="grupo-formulario">
                    <label for="telefone">Telefone:</label>
                    <input type="tel" id="telefone" class="entrada-formulario" required placeholder="(XX) XXXXX-XXXX">
                </div>
                <div class="grupo-formulario">
                    <label for="data">Data:</label>
                    <input type="date" id="data" class="entrada-formulario" required>
                </div>
                <div class="grupo-formulario">
                    <label>Sexo:</label>
                    <div class="grupo-radio">
                        <label class="opcao-radio">
                            <input type="radio" name="sexo" value="F" class="entrada-radio"> F
                        </label>
                        <label class="opcao-radio">
                            <input type="radio" name="sexo" value="M" class="entrada-radio"> M
                        </label>
                    </div>
                </div>
            </div>

            <!-- Campos específicos por tipo -->
            <div id="campos-especificos"></div>

            <!-- Descrição -->
            <div class="linha-formulario">
                <div class="grupo-formulario" style="flex: 1 1 100%;">
                    <label for="descricao">Descrição do Serviço:</label>
                    <textarea id="descricao" class="textarea-fixo" placeholder="Descreva o problema ou serviço necessário..."></textarea>
                </div>
            </div>

            <!-- Valor e Botão -->
            <div class="linha-formulario">
                <div class="grupo-formulario">
                    <label for="valor">Valor:</label>
                    <input type="text" id="valor" class="entrada-formulario" required placeholder="R$ 0,00">
                </div>
                <div class="grupo-formulario">
                    <label>
                        <input type="checkbox" id="pago" name="pago"> Pago
                    </label>
                </div>
                <button type="button" class="botao-confirmar">Confirmar Cadastro</button>
            </div>
        </div>
    `;

  // Campos específicos por tipo
  const camposEspecificos = {
    joia: `
            <div class="linha-formulario">
                <div class="grupo-formulario">
                    <label for="tipo-joia">Tipo de Joia:</label>
                    <select id="tipo-joia" class="entrada-formulario">
                        <option value="">Selecione...</option>
                        <option value="anel">Anel</option>
                        <option value="colar">Colar</option>
                        <option value="pulseira">Pulseira</option>
                        <option value="brinco">Brinco</option>
                    </select>
                </div>
                <div class="grupo-formulario">
                    <label for="material">Material:</label>
                    <select id="material" class="entrada-formulario">
                        <option value="">Selecione...</option>
                        <option value="ouro">Ouro</option>
                        <option value="prata">Prata</option>
                        <option value="aco">Aço</option>
                    </select>
                </div>
            </div>
        `,
    relogio: `
            <div class="linha-formulario">
                <div class="grupo-formulario">
                    <label for="marca">Marca:</label>
                    <input type="text" id="marca" class="entrada-formulario" placeholder="Marca do relógio">
                </div>
                <div class="grupo-formulario">
                    <label for="modelo">Modelo:</label>
                    <input type="text" id="modelo" class="entrada-formulario" placeholder="Modelo do relógio">
                </div>
            </div>
        `,
  };

  // Renderiza o formulário
  function renderizarFormulario(tipo) {
    container.innerHTML = htmlBase;
    const camposContainer = document.getElementById("campos-especificos");
    camposContainer.innerHTML = camposEspecificos[tipo];

    // Atualiza número de ordem
    if (window.dataService) {
      window.dataService.preencherNumeroOrdem();
    }
  }

  // Event listeners dos botões
  botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
      botoes.forEach((b) => b.classList.remove("ativo"));
      botao.classList.add("ativo");
      const tipo = botao.dataset.form;
      renderizarFormulario(tipo);
    });
  });

  // Renderiza o formulário inicial (joia)
  renderizarFormulario("joia");
});
