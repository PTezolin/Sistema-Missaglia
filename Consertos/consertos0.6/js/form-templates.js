/**
 * Templates HTML para formulários dinâmicos
 * VERSÃO MODIFICADA COM RESPONSIVIDADE MOBILE
 *
 * Alterações aplicadas:
 * - Primeiro ícone de câmera apenas no mobile
 * - Campos ocultos no mobile: ordem, data, tamanho, peso, cores
 * - Valor e checkbox "Pago" lado a lado
 * - Botão confirmar com estilo #0cb854
 */

const FormTemplates = {
  // Template base comum a todos os formulários
  base: `
    <div class="formulario-conteudo">
      <!-- Primeira Linha (Nome e Ordem) -->
      <div class="linha-formulario linha-nome-ordem">
        <div class="grupo-formulario grupo-nome">
          <label for="nome">Nome:</label>
          <input type="text" id="nome" class="entrada-formulario" name="nome" required
            placeholder="Insira o nome do cliente"   
            oninput="this.value=this.value.replace(/[^a-zA-ZÀ-ÿ ]/g,'')">
          <!-- Ícone câmera APENAS NO MOBILE -->
          <div class="container-icone-foto">
            <button type="button" class="botao-foto" title="Adicionar foto">
              <i class='bx bxs-camera-plus'></i>
            </button>
          </div>
        </div>
        
	        <!-- Campo Ordem - OCULTO NO MOBILE -->
	        <div class="grupo-formulario grupo-ordem mobile-hidden">
	          <div class="container-icone-foto mobile-hidden"> <!-- Ocultar o segundo ícone de foto no mobile -->
	            <button type="button" class="botao-foto" title="Adicionar foto">
	              <i class='bx bxs-camera-plus'></i>
	            </button>
	          </div>
	          <label for="ordem">N° Ordem:</label>
	          <input type="text" id="ordem" class="entrada-formulario" name="ordem" readonly placeholder="Carregando...">
	        </div>
      </div>

      <!-- Segunda Linha (Telefone, Data, Sexo) -->
      <div class="linha-formulario linha-telefone-data-sexo">
        <div class="grupo-formulario grupo-telefone">
          <label for="telefone">Telefone:</label>
          <input type="tel" id="telefone" class="entrada-formulario" 
            placeholder="(XX) XXXXX-XXXX" required
            maxlength="15"
            pattern="\\(\\d{2}\\) \\d{4,5}-\\d{4}">
        </div>
        
	        <!-- Campo Data - OCULTO NO MOBILE -->
	        <div class="grupo-formulario grupo-data mobile-hidden">
	          <label for="data">Data:</label>
	          <div class="container-data">
	            <input type="text" id="data" class="entrada-formulario entrada-data" 
	              placeholder="DD/MM/AAAA" maxlength="10">
	            <button type="button" class="botao-calendario">
	              <i class='bx bx-calendar'></i>
	            </button>
	            <div id="datePicker" class="date-picker">
	              <div class="date-picker-header">
	                <button type="button"><i class='bx bx-chevron-left'></i></button>
	                <h4 id="mesAnoAtual"></h4>
	                <button type="button"><i class='bx bx-chevron-right'></i></button>
	              </div>
	              <div class="date-picker-grid" id="datePickerGrid"></div>
	            </div>
	          </div>
	        </div>
        
        <div class="grupo-formulario grupo-sexo">
          <label>Sexo:</label>
          <div class="grupo-radio">
            <label class="opcao-radio">
              <input type="radio" name="sexo" class="entrada-radio" value="F"> F
            </label>
            <label class="opcao-radio">
              <input type="radio" name="sexo" class="entrada-radio" value="M"> M
            </label>
          </div>
        </div>
      </div>

      <!-- Container para campos ESPECÍFICOS -->
      <div id="campos-meio-formulario"></div>

      <!-- Descrição -->
      <div class="linha-formulario">
        <div class="grupo-formulario largura-total">
          <label for="descricao">Descrição:</label>
          <textarea id="descricao" class="textarea-fixo" name="descricao" 
            placeholder="Descreva o problema ou serviço necessário..." autocomplete="off"></textarea>
        </div>
      </div>

      <!-- Linha Final (Valor, Checkbox Pago, Serviços, Botão) -->
      <div class="linha-formulario ultima-linha">
        <!-- Nova Linha para Valor e Pagamento -->
        <div class="linha-valor-pagamento">
          <div class="grupo-formulario grupo-valor">
            <label for="valor">Valor:</label>
            <div class="container-valor-pago">
              <input type="text" id="valor" class="entrada-formulario entrada-valor" 
                placeholder="R$ 0,00" required
                inputmode="numeric"
                autocomplete="off">
              <div class="grupo-pagamento">
                <label for="pago" class="label-checkbox-pago">
                  <i class='bx bx-dollar'></i>  
                  <input type="checkbox" id="pago" name="pago" class="entrada-checkbox-pago" value="true">
                </label>
              </div>
            </div>
          </div>
        </div>
        
        <div id="checkboxes-especificos" class="grupo-formulario grupo-materiais"></div>

        <button type="button" class="botao-confirmar">Confirmar</button>
      </div>
    </div>
  `,

  // Campos específicos para relógio
  relogio: {
    campos: `
      <div class="linha-formulario">
        <div class="grupo-formulario grupo-marca">
          <label>Marcas:</label>
          <div class="container-multiselect" id="marca-relogio-multiselect" data-field="marcas-relogio">
            <div class="input-tags-wrapper">
              <input type="text" class="tag-input" placeholder="Digite ou selecione" autocomplete="off">
              <div class="tags-container"></div>
              <div class="dropdown-icon"><i class='bx bx-chevron-down'></i></div>
            </div>
            <div class="dropdown-multiselect">
              <div class="dropdown-content">
                ${[
                  "Orient",
                  "Technos",
                  "Champion",
                  "Mondaine",
                  "Seculus",
                  "Seiko",
                  "Casio",
                  "Tomy",
                  "Fossil",
                  "Citizen",
                  "Michael Kors",
                  "Condor",
                  "Bulova",
                  "Invicta",
                  "Tissot",
                  "Swatch",
                  "Diesel",
                  "Timex",
                  "Tag Heuer",
                  "Magnum",
                  "Guess",
                  "Omega",
                  "Emporio Armani",
                  "Lacoste",
                  "Puma",
                  "Cartier",
                  "Nautica",
                ]
                  .map(
                    (marca) => `
                    <div class="dropdown-item" data-value="${marca}">
                      <input type="checkbox" data-value="${marca}">
                      <label>${marca}</label>
                    </div>
                  `
                  )
                  .join("")}
              </div>
            </div>
            <input type="hidden" id="marcas-relogio-selecionadas" name="marcas-relogio">
          </div>
        </div>
        
	        <!	 	        <!-- Campo Cores - OCULTO NO MOBILE -->
		        <div class="grupo-formulario grupo-cores mobile-hidden">
	          <label>Cores:</label>
		          <div class="container-multiselect" id="cor-relogio-multiselect" data-field="cores-relogio">
            <div class="input-tags-wrapper">
              <input type="text" class="tag-input" placeholder="Digite ou selecione" autocomplete="off">
              <div class="tags-container"></div>
              <div class="dropdown-icon"><i class='bx bx-chevron-down'></i></div>
            </div>
            <div class="dropdown-multiselect">
              <div class="dropdown-content">
                ${[
                  { value: "prateado", label: "Prateado" },
                  { value: "dourado", label: "Dourado" },
                  { value: "misto", label: "Misto (dourado/prateado)" },
                  { value: "preto", label: "Preto" },
                  { value: "branco", label: "Branco" },
                  { value: "azul", label: "Azul" },
                  { value: "marrom", label: "Marrom" },
                  { value: "cinza", label: "Cinza" },
                  { value: "verde", label: "Verde" },
                  { value: "vermelho", label: "Vermelho" },
                  { value: "rose", label: "Rosé" },
                  { value: "amarelo", label: "Amarelo" },
                  { value: "laranja", label: "Laranja" },
                ]
                  .map(
                    (cor) => `
                  <div class="dropdown-item" data-value="${cor.value}">
                    <input type="checkbox" data-value="${cor.value}">
                    <label>${cor.label}</label>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>
            <input type="hidden" id="cores-relogio-selecionadas" name="cores-relogio">
          </div>
        </div>
        
        <div class="grupo-formulario grupo-modelo">
          <label>Modelos:</label>
          <div class="container-multiselect" id="modelo-relogio-multiselect" data-field="modelos-relogio">
            <div class="input-tags-wrapper">
              <input type="text" class="tag-input" placeholder="Digite ou selecione" autocomplete="off">
              <div class="tags-container"></div>
              <div class="dropdown-icon"><i class='bx bx-chevron-down'></i></div>
            </div>
            <div class="dropdown-multiselect">
              <div class="dropdown-content">
                ${["Pulso", "Parede", "Despertador", "Bolso"]
                  .map(
                    (modelo) => `
                  <div class="dropdown-item" data-value="${modelo.toLowerCase()}">
                    <input type="checkbox" data-value="${modelo.toLowerCase()}">
                    <label>${modelo}</label>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>
            <input type="hidden" id="modelos-relogio-selecionados" name="modelos-relogio">
          </div>
        </div>
      </div>
    `,
    servicos: `
      <div class="grupo-formulario grupo-materiais">
        <label>Serviços:</label>
        <div class="grupo-checkbox">
          <label class="opcao-checkbox">
            <input type="checkbox" class="entrada-checkbox" name="servicos" value="pilha">
            <span>Pilha</span>
          </label>
          <label class="opcao-checkbox">
            <input type="checkbox" class="entrada-checkbox" name="servicos" value="rgeral">
            <span>R. Geral</span>
          </label>
          <label class="opcao-checkbox">
            <input type="checkbox" class="entrada-checkbox" name="servicos" value="vidro">
            <span>Vidro</span>
          </label>
        </div>
      </div>
    `,
  },

  // Campos específicos para joia
  joia: {
    campos: `
	      <div class="linha-formulario">
	        <div class="grupo-formulario grupo-modelo">
	          <label>Modelo:</label>
	          <div class="container-multiselect" id="modelo-multiselect" data-field="modelos">
            <div class="input-tags-wrapper">
              <input type="text" class="tag-input" placeholder="Digite ou selecione" autocomplete="off">
              <div class="tags-container"></div>
              <div class="dropdown-icon"><i class='bx bx-chevron-down'></i></div>
            </div>
            <div class="dropdown-multiselect">
              <div class="dropdown-content">
                ${[
                  "Corrente",
                  "Anel",
                  "Aliança",
                  "Brinco",
                  "Pulseira",
                  "Escapulário",
                  "Pingente",
                  "Gargantilha",
                  "Colar",
                  "Tornozeleira",
                  "Medalha",
                  "Broche",
                  "Piercing",
                ]
                  .map(
                    (modelo) => `
                    <div class="dropdown-item" data-value="${modelo.toLowerCase()}">
                      <input type="checkbox" data-value="${modelo.toLowerCase()}">
                      <label>${modelo}</label>
                    </div>
                  `
                  )
                  .join("")}
              </div>
            </div>
            <input type="hidden" id="modelos-selecionados" name="modelos">
          </div>
        </div>
        
	        <!-- Campo Tamanho - OCULTO NO MOBILE -->
	        <div class="grupo-formulario grupo-tamanho mobile-hidden">
	          <label for="tamanho">Tamanho:</label>
	          <input type="text" id="tamanho" class="entrada-formulario" name="tamanho" 
	            placeholder="Ex: 18cm, 50mm" autocomplete="off">
	        </div>
        
	        <!-- Campo Peso - OCULTO NO MOBILE -->
	        <div class="grupo-formulario grupo-peso mobile-hidden">
	          <label for="peso">Peso:</label>
	          <input type="text" id="peso" class="entrada-formulario" name="peso" 
	            placeholder="Ex: 1.5g" inputmode="numeric" autocomplete="off">
	        </div>
      </div>
    `,
    servicos: `
      <div class="grupo-formulario grupo-materiais">
        <label>Serviços:</label>
        <div class="grupo-checkbox">
          <label class="opcao-checkbox">
            <input type="checkbox" class="entrada-checkbox" name="servicos" value="ouro">
            <span>Ouro</span>
          </label>
          <label class="opcao-checkbox">
            <input type="checkbox" class="entrada-checkbox" name="servicos" value="prata">
            <span>Prata</span>
          </label>
          <label class="opcao-checkbox">
            <input type="checkbox" class="entrada-checkbox" name="servicos" value="banhado">
            <span>S. Joia</span>
          </label>
        </div>
      </div>
    `,
  },
};

// Exporta para uso global
window.FormTemplates = FormTemplates;
