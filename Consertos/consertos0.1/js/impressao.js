/**
 * impressao.js - Módulo de geração e impressão de comprovantes
 */

class ImpressaoService {
  constructor() {
    // Configurações padrão
    this.config = {
      loja: {
        nome: "Missaglia Presentes",
        telefones: ["(19) 99333-8368", "(19) 3231-8647"],
        email: "@missagliapresentes",
        endereco:
          "Rua General Osório, 1163 – Centro – Campinas/SP – CEP: 13010-111",
        instagram: "@missagliapresentes",
      },
      termos:
        "Não entregamos sem o comprovante e o produto não retirado dentro de 180 dias será vendido para pagamento do conserto.",
    };

    // Conexão com o Supabase - MODIFICADO
    this.supabase = null; // Inicialmente nulo
    this.FILA_IMPRESSAO_TABLE = "fila_impressao";

    // Inicializa os listeners
    this.init();
  }

  // Adicione este método para inicializar o Supabase:
  async inicializarSupabase() {
    if (this.supabase) return this.supabase;

    try {
      // Usa o cliente global se disponível (como no configuracoes.html)
      if (window.supabaseClient) {
        this.supabase = window.supabaseClient;
        return this.supabase;
      }

      // Se não estiver disponível, cria um novo
      const supabaseUrl = "https://zsrdebfmmulvxojfvhuw.supabase.co";
      const supabaseKey =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhbmFzZSIsInJlZiI6InpzcmRlYmZtbXVsdnhvamZ2aHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyNzg3OTYsImV4cCI6MjA2ODg1NDc5Nn0.8__EDLbvtTJgbI1tp6CCC_A_4fvkv19MlNB9jgRH6_0";

      this.supabase = supabase.createClient(supabaseUrl, supabaseKey);
      return this.supabase;
    } catch (error) {
      console.error("Erro ao inicializar Supabase:", error);
      throw error;
    }
  }

  init() {
    // Configura o listener para impressão automática após cadastro
    document.addEventListener("cadastroConcluido", (e) => {
      this.gerarEImprimirComprovantes(e.detail);
    });
  }

  formatarValorParaComprovante(valor) {
    if (valor === 0) return "Grátis";
    if (valor === 1) return "Fazer Orçamento";

    // Formata outros valores como moeda
    return `R$ ${valor?.toFixed?.(2)?.replace(".", ",") || "0,00"}`;
  }

  /**
   * Gera e imprime ambos os comprovantes (cliente and loja)
   * @param {Object} dados - Dados do conserto
   */
  async gerarEImprimirComprovantes(dados) {
    try {
      // Gera via do cliente (sem sexo) - AGORA É ASYNC
      const clienteHtml = await this.gerarHtmlComprovante(dados, false, false);
      await this.imprimirHtml(clienteHtml, true);

      // Pequena pausa entre as impressões
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Gera via da loja (com sexo e sem logo/rodapé) - AGORA É ASYNC
      const lojaHtml = await this.gerarHtmlComprovante(dados, true, true);
      await this.imprimirHtml(lojaHtml, false);
    } catch (error) {
      console.error("Erro ao imprimir comprovantes:", error);
      alert(
        "Erro ao imprimir comprovantes. Verifique a conexão com a impressora."
      );
    }
  }

  /**
   * Método para gerar HTML do comprovante
   * @param {Object} dados - Dados do conserto
   * @param {boolean} incluirSexo - Se deve incluir informação de sexo
   * @param {boolean} viaLoja - Se é a via da loja (sem logo e rodapé)
   * @returns {string} HTML formatado para impressão
   */
  async gerarHtmlComprovante(dados, incluirSexo, viaLoja = false) {
    // Formatações dos dados
    const valorFormatado =
      dados.valor?.toFixed?.(2)?.replace(".", ",") || "0,00";
    const tipoFormatado = dados.tipo === "relogio" ? "RELÓGIO" : "JOIA";
    const dataAtual = new Date().toLocaleDateString("pt-BR");
    const dataFormatada = dados.data || dataAtual;

    // Calcula a previsão de entrega ANTES de gerar o HTML
    let previsaoEntrega = "10 dias úteis"; // Valor padrão
    try {
      previsaoEntrega = await this.calcularPrevisaoEntrega(dataFormatada);
    } catch (error) {
      console.error("Erro ao calcular previsão:", error);
      // Mantém o valor padrão em caso de erro
    }

    // HTML otimizado para impressão térmica
    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Comprovante - ${dados.ordem || ""}</title>
  <style>
      /* Reset e Configurações Gerais - FONTES GRANDES MANTIDAS */
      * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color: #000;
      }

      body {
          font-family: "Montserrat", Arial, sans-serif;
          background-color: #f5f5f5;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 10px;
          margin: 0;
      }

      /* Container do Comprovante - ESPAÇAMENTOS AJUSTADOS */
      .comprovante-container {
          width: 80mm;
          background-color: white;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
          padding: 4mm; /* AUMENTADO */
          position: relative;
      }

      /* Cabeçalho da Loja - Versão Minimalista - ESPAÇAMENTOS AUMENTADOS */
      .cabecalho-loja {
          text-align: center;
          padding: 8px 0; /* AUMENTADO */
          margin-bottom: 8px; /* AUMENTADO */
          border-bottom: 1px solid #000;
      }

      .cabecalho-loja h1 {
          font-family: "Montserrat", Arial, sans-serif;
          font-size: 18px; /* MANTIDO - FONTE GRANDE */
          font-weight: 600;
          margin-bottom: 3px; /* AUMENTADO */
          text-transform: uppercase;
          letter-spacing: 1px;
      }

      /* Estilo especial para nome do cliente no cabeçalho da via da loja */
      .cabecalho-loja h1.nome-cliente-destaque {
          font-size: 22px !important; /* MANTIDO - FONTE GRANDE */
          font-weight: 800 !important;
          line-height: 1.2;
          margin: 8px 0; /* AUMENTADO */
          color: #000;
          text-transform: uppercase;
          letter-spacing: 0.5px;
      }

      .cabecalho-loja .desde {
          font-size: 10px; /* MANTIDO */
          letter-spacing: 0.3px;
      }

      /* Tags de Identificação do Serviço - ESPAÇAMENTOS AUMENTADOS */
      .tags-servico {
          display: flex;
          justify-content: space-between;
          margin: 10px 0; /* AUMENTADO */
          gap: 8px; /* AUMENTADO */
      }

      .tag-tipo, .tag-numero {
          padding: 6px 10px; /* MANTIDO */
          border-radius: 4px;
          font-weight: 700;
          text-align: center;
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
          flex: 1;
      }

      .tag-tipo {
          background-color: #000;
          color: white;
      }

      .tag-numero {
          border: 2px solid #000;
          color: #000;
      }

      /* Seções de Dados - ESPAÇAMENTOS AUMENTADOS */
      .secao-dados {
          margin-bottom: 10px; /* AUMENTADO */
          padding: 0 6px;
      }

      .secao-titulo {
          font-size: 16px; /* MANTIDO - FONTE GRANDE */
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 8px; /* AUMENTADO */
          padding-bottom: 4px; /* AUMENTADO */
          border-bottom: 1px dashed #000;
      }

      .linha-dado {
          display: flex;
          margin-bottom: 6px; /* AUMENTADO */
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
      }

      .linha-dado-full {
          margin-bottom: 5px; /* AUMENTADO */
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
          width: 100%;
      }

      .linha-dado .rotulo, .linha-dado-full .rotulo {
          font-weight: 600;
          min-width: 32mm; /* MANTIDO - LARGURA MAIOR */
          flex-shrink: 0;
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
      }

      .linha-dado .valor {
          flex-grow: 1;
          word-break: break-word;
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
      }

      .linha-descricao {
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
          margin-bottom: 6px; /* AUMENTADO */
          text-align: justify;
      }

      .linha-descricao .rotulo {
          font-weight: 600;
          margin-bottom: 3px; /* AUMENTADO */
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
          display: block;
      }

      .linha-descricao .valor {
          white-space: pre-wrap;
          word-wrap: break-word;
          overflow-wrap: anywhere;
          word-break: break-all;
          hyphens: manual;
          text-align: left;
          line-height: 1.4; /* AUMENTADO */
          display: block;
          width: 100%;
          font-size: 14px; /* MANTIDO - FONTE GRANDE */
      }

      /* Rodapé com Contatos - ESPAÇAMENTOS AUMENTADOS */
      .rodape {
          margin-top: 12px; /* AUMENTADO */
          padding: 0 6px 8px; /* AUMENTADO */
      }

      .contatos-loja {
          border-top: 1px dashed #000;
          margin-bottom: 8px; /* AUMENTADO */
          padding-top: 8px; /* AUMENTADO */
      }

      .contato-item {
          display: flex;
          align-items: center;
          margin-bottom: 4px; /* AUMENTADO */
          font-size: 12px; /* MANTIDO */
      }

      .contato-icone {
          margin-right: 8px; /* AUMENTADO */
          font-size: 14px; /* MANTIDO */
          width: 16px;
          text-align: center;
      }

      .endereco {
          font-size: 11px; /* MANTIDO */
          text-align: center;
          margin: 8px 0; /* AUMENTADO */
          padding-top: 8px; /* AUMENTADO */
          border-top: 1px dashed #000;
          line-height: 1.3; /* AUMENTADO */
      }

      .termos {
          font-size: 11px; /* MANTIDO */
          text-align: justify;
          margin-top: 8px; /* AUMENTADO */
          padding: 0 2mm;
          padding-top: 8px; /* AUMENTADO */
          border-top: 1px dashed #000;
          line-height: 1.3; /* AUMENTADO */
      }

      /* Campo de assinatura - NOVO */
      .assinatura {
          margin-top: 15px;
          padding-top: 10px;
          border-top: 1px dashed #000;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
      }

      .linha-assinatura {
          margin-top: 5px;
          border-bottom: 1px solid #000;
          padding-bottom: 3px;
          min-height: 20px;
      }

      /* NOME DO CLIENTE COM FONTE AUMENTADA APENAS NA VIA DA LOJA */
      body:not(.via-cliente) .linha-dado:first-child .valor {
          font-size: 22px !important; /* MANTIDO - FONTE MUITO GRANDE */
          font-weight: 800 !important;
          line-height: 1.2;
          margin: 8px 0; /* AUMENTADO */
          color: #000;
          text-transform: uppercase;
          letter-spacing: 0.5px;
      }

      /* Estilos específicos para impressão - OTIMIZADOS */
      @media print {
          body {
              background-color: transparent;
              padding: 0;
              margin: 0;
              display: block;
              min-height: auto;
          }

          .comprovante-container {
              box-shadow: none;
              width: 80mm;
              height: auto;
              margin: 0 auto;
              padding: 3mm !important; /* AUMENTADO */
          }

          /* Garante que o nome do cliente fique grande na impressão */
          .cabecalho-loja h1.nome-cliente-destaque {
              font-size: 16px !important;
              font-weight: 800 !important;
          }

          /* NOME DO CLIENTE AUMENTADO NA IMPRESSÃO DA VIA DA LOJA */
          body:not(.via-cliente) .linha-dado:first-child .valor {
              font-size: 22px !important;
              font-weight: 800 !important;
              line-height: 1.2;
              margin: 8px 0;
              color: #000;
              text-transform: uppercase;
              letter-spacing: 0.5px;
          }

          @page {
              size: 80mm auto;
              margin: 0 !important;
              padding: 0 !important;
          }
      }
  </style>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <!-- Bootstrap Icons -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" />
</head>
<body>
  <div class="comprovante-container">
      <!-- Cabeçalho da Loja - Nome do cliente em destaque na via da loja -->
      <header class="cabecalho-loja">
          ${
            viaLoja
              ? `
          <h1 class="nome-cliente-destaque">${dados.nome || "Cliente"}</h1>
          `
              : `
          <h1>${this.config.loja.nome}</h1>
          <p class="desde">Desde 1949</p>
          `
          }
      </header>

      <!-- Tags de Identificação (mantidas em ambas as vias) -->
      <div class="tags-servico">
          <div class="tag-tipo">${tipoFormatado}</div>
          <div class="tag-numero">Nº ${dados.ordem || "000"}</div>
      </div>

      <!-- Dados do Cliente -->
      <section class="secao-dados">
          <h2 class="secao-titulo">DADOS DO CLIENTE</h2>
          ${
            viaLoja
              ? ""
              : `
          <div class="linha-dado">
              <span class="rotulo">Nome:</span>
              <span class="valor">${dados.nome || "-"}</span>
          </div>
          `
          }
          <div class="linha-dado">
              <span class="rotulo">Telefone:</span>
              <span class="valor">${dados.telefone || "-"}</span>
          </div>
          ${
            incluirSexo
              ? `
          <div class="linha-dado">
              <span class="rotulo">Sexo:</span>
              <span class="valor">${
                dados.sexo === "M" ? "Masculino" : "Feminino"
              }</span>
          </div>
          `
              : ""
          }
      </section>

      <!-- Dados do Conserto -->
      <section class="secao-dados">
          <h2 class="secao-titulo">DADOS DO CONSERTO</h2>
          <div class="linha-dado">
              <span class="rotulo">Data:</span>
              <span class="valor">${dataFormatada}</span>
          </div>
          
          ${
            dados.tipo === "relogio"
              ? this.gerarDadosRelogio(dados)
              : this.gerarDadosJoia(dados)
          }
          
          ${
            dados.servicos?.length > 0
              ? `
          <div class="linha-dado">
              <span class="rotulo">Serviços:</span>
              <span class="valor">${this.formatarServicos(
                dados.servicos
              )}</span>
          </div>
          `
              : ""
          }
          
          <div class="linha-descricao">
              <span class="rotulo">Descrição:</span>
              <div class="valor">${dados.descricao || "-"}</div>
          </div>
          <div class="linha-dado">
              <span class="rotulo">Valor:</span>
              <span class="valor">${this.formatarValorParaComprovante(
                dados.valor
              )}</span>
          </div>
          ${
            dados.pago
              ? `
          <div class="linha-dado">
              <span class="rotulo">Status:</span>
              <span class="valor" style="font-weight: bold; color: #000;">PAGO</span>
          </div>
          `
              : ""
          }
          
        <!-- Previsão de entrega (apenas via do cliente) - Ocupando duas colunas -->
        ${
          viaLoja
            ? ""
            : `
        <div class="linha-dado-full" style="margin-top: 8px; text-align: left;">
            <span class="valor" style="font-weight: 600;">Previsão de entrega:</span>
            <br>
            <span class="valor">${previsaoEntrega} após às 10h</span>
        </div>
        `
        }
      </section>

      <!-- Campo de assinatura apenas na via da loja -->
      ${
        viaLoja
          ? `
      <div class="assinatura">
          <div>Assinatura: </div>
          <div class="linha-assinatura"></div>
      </div>
      `
          : ""
      }

      ${
        viaLoja
          ? ""
          : `
      <!-- Rodapé com Contatos (apenas para via do cliente) -->
      <footer class="rodape">
          <div class="contatos-loja">
              <div class="contato-item">
                  <span class="contato-icone"><i class="bi bi-instagram"></i></span>
                  <span>${this.config.loja.instagram}</span>
              </div>
              <div class="contato-item">
                  <span class="contato-icone"><i class="bi bi-whatsapp"></i></span>
                  <span>${this.config.loja.telefones[0]}</span>
              </div>
              <div class="contato-item">
                  <span class="contato-icone"><i class="bi bi-telephone"></i></span>
                  <span>${this.config.loja.telefones[1]}</span>
              </div>
          </div>

          <div class="endereco">
              ${this.config.loja.endereco}
          </div>

          ${
            !incluirSexo
              ? `
          <div class="termos">
              ${this.config.termos}
          </div>
          `
              : ""
          }
      </footer>
      `
      }
  </div>
</body>
</html>
      `;
  }

  /**
   * Gera seção de dados específicos para relógios
   * @param {Object} dados - Dados do conserto
   * @returns {string} HTML formatado
   */
  gerarDadosRelogio(dados) {
    return `
          <div class="linha-dado">
              <span class="rotulo">Marca:</span>
              <span class="valor">${this.formatarLista(
                dados.marcas_relogio
              )}</span>
          </div>
          <div class="linha-dado">
              <span class="rotulo">Modelo:</span>
              <span class="valor">${this.formatarLista(
                dados.modelos_relogio
              )}</span>
          </div>
          <div class="linha-dado">
              <span class="rotulo">Cor:</span>
              <span class="valor">${this.formatarLista(
                dados.cores_relogio
              )}</span>
          </div>
      `;
  }

  /**
   * Gera seção de dados específicos para joias
   * @param {Object} dados - Dados do conserto
   * @returns {string} HTML formatado
   */
  gerarDadosJoia(dados) {
    return `
          <div class="linha-dado">
              <span class="rotulo">Modelo:</span>
              <span class="valor">${this.formatarLista(
                dados.modelos_joia
              )}</span>
          </div>
          <div class="linha-dado">
              <span class="rotulo">Tamanho:</span>
              <span class="valor">${dados.tamanho_joia || "-"}</span>
          </div>
          <div class="linha-dado">
              <span class="rotulo">Peso:</span>
              <span class="valor">${dados.peso_joia || "-"}</span>
          </div>
      `;
  }

  /**
   * Formata uma lista de valores para exibição
   * @param {Array} lista - Lista de valores
   * @returns {string} Valores formatados
   */
  formatarLista(lista) {
    if (!lista) return "-";
    return Array.isArray(lista) ? lista.filter(Boolean).join(", ") : lista;
  }

  /**
   * Formata os serviços para exibição
   * @param {Array} servicos - Lista de serviços
   * @returns {string} Serviços formatados
   */
  formatarServicos(servicos) {
    return servicos.map((s) => this.formatarServico(s)).join(", ");
  }

  /**
   * Formata o nome do serviço para exibição
   * @param {string} servico - Código do serviço
   * @returns {string} Nome formatado do serviço
   */
  formatarServico(servico) {
    const servicosMap = {
      pilha: "Troca de Pilha",
      rgeral: "Revisão Geral",
      vidro: "Troca de Vidro",
      ouro: "Conserto em Ouro",
      prata: "Conserto em Prata",
      banhado: "Serviço em Joia",
    };
    return servicosMap[servico] || servico;
  }

  // Modifique também o método calcularPrevisaoEntrega para melhor tratamento de erros:
  async calcularPrevisaoEntrega(dataRecebimento) {
    try {
      // Obtém o número de dias configurado
      const diasPrevisao = await this.obterDiasPrevisaoConfigurados();

      // Valida a data de recebimento
      if (!dataRecebimento || typeof dataRecebimento !== "string") {
        throw new Error("Data de recebimento inválida");
      }

      // Converte a data brasileira para formato Date
      const partesData = dataRecebimento.split("/");
      if (partesData.length !== 3) {
        throw new Error("Formato de data inválido");
      }

      const data = new Date(partesData[2], partesData[1] - 1, partesData[0]);

      // Verifica se a data é válida
      if (isNaN(data.getTime())) {
        throw new Error("Data de recebimento inválida");
      }

      // Adiciona os dias configurados
      data.setDate(data.getDate() + diasPrevisao);

      // Função para verificar se é feriado
      const isFeriado = (data) => {
        const dia = data.getDate();
        const mes = data.getMonth() + 1;

        // Feriados de data fixa (DD/MM)
        const feriadosFixos = [
          { dia: 1, mes: 1 }, // Ano Novo
          { dia: 21, mes: 4 }, // Tiradentes
          { dia: 1, mes: 5 }, // Dia do Trabalho
          { dia: 7, mes: 9 }, // Independência do Brasil
          { dia: 12, mes: 10 }, // Nossa Senhora Aparecida
          { dia: 2, mes: 11 }, // Finados
          { dia: 15, mes: 11 }, // Proclamação da República
          { dia: 20, mes: 11 }, // Dia da Consciência Negra
          { dia: 25, mes: 12 }, // Natal
        ];

        return feriadosFixos.some(
          (feriado) => feriado.dia === dia && feriado.mes === mes
        );
      };

      // Função para verificar se é fim de semana ou feriado
      const isDiaNaoUtil = (data) => {
        const diaSemana = data.getDay();
        return diaSemana === 0 || isFeriado(data); // Domingo ou feriado
      };

      // Ajusta a data se cair em domingo ou feriado
      while (isDiaNaoUtil(data)) {
        data.setDate(data.getDate() + 1); // Avança para o próximo dia
      }

      // Formata a data de volta para o formato brasileiro
      const dia = String(data.getDate()).padStart(2, "0");
      const mes = String(data.getMonth() + 1).padStart(2, "0");
      const ano = data.getFullYear();

      return `${dia}/${mes}/${ano}`;
    } catch (error) {
      console.error("Erro ao calcular previsão de entrega:", error);

      // Fallback: retorna mensagem com número de dias
      try {
        const dias = await this.obterDiasPrevisaoConfigurados();
        return `em ${dias} dias úteis`;
      } catch (fallbackError) {
        return "em 10 dias úteis";
      }
    }
  }

  async obterDiasPrevisaoConfigurados() {
    try {
      // Inicializa o Supabase se necessário
      await this.inicializarSupabase();

      // Tenta obter do Supabase
      const { data, error } = await this.supabase
        .from("configuracoes")
        .select("dias_previsao")
        .eq("id", 1)
        .single();

      if (
        !error &&
        data &&
        data.dias_previsao !== null &&
        data.dias_previsao !== undefined
      ) {
        // Atualiza o localStorage como cache
        localStorage.setItem(
          "configuracoes_previsao",
          JSON.stringify({
            dias_previsao: data.dias_previsao,
            ultima_atualizacao: new Date().toISOString(),
          })
        );
        return data.dias_previsao;
      }

      // Fallback para localStorage
      const configLocal = localStorage.getItem("configuracoes_previsao");
      if (configLocal) {
        const config = JSON.parse(configLocal);
        return config.dias_previsao || 10;
      }

      return 10; // Valor padrão
    } catch (error) {
      console.error("Erro ao obter configurações:", error);

      // Fallback para localStorage em caso de erro
      const configLocal = localStorage.getItem("configuracoes_previsao");
      if (configLocal) {
        const config = JSON.parse(configLocal);
        return config.dias_previsao || 10;
      }

      return 10; // Valor padrão
    }
  }

  /**
   * Imprime o HTML gerado
   * @param {string} html - Conteúdo HTML a ser impresso
   * @param {boolean} cortarPapel - Se deve incluir comando para cortar o papel
   * @returns {Promise} Promise que resolve quando a impressão é concluída
   */
  async imprimirHtml(html, cortarPapel) {
    return new Promise((resolve) => {
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      // Configuração OTIMIZADA para impressão térmica com menos espaço
      const style = iframeDoc.createElement("style");
      style.textContent = `
              @page {
                  size: 80mm auto;
                  margin: 0 !important;
                  padding: 0 !important;
              }
              body {
                  width: 80mm !important;
                  height: auto !important;
                  padding: 0 !important;
                  margin: 0 !important;
                  display: block !important;
                  min-height: auto !important;
              }
              .comprovante-container {
                  padding: 2mm !important;
                  margin: 0 auto !important;
                  box-shadow: none !important;
              }
              ${
                cortarPapel
                  ? `
              @media print {
                  body::after {
                      content: "\\000C";
                      display: block;
                      height: 0;
                      visibility: hidden;
                  }
              }
              `
                  : ""
              }
          `;
      iframeDoc.head.appendChild(style);

      // Impressão com timeout ajustado
      setTimeout(() => {
        iframe.contentWindow.print();

        // Remove o iframe após um pequeno delay
        setTimeout(() => {
          document.body.removeChild(iframe);
          resolve();
        }, 200);
      }, 200);
    });
  }

  /**
   * Abre diálogo para impressão sob demanda
   * @param {Object} dados - Dados do conserto
   */
  async abrirDialogoImpressao(dados) {
    const dialog = document.createElement("div");
    dialog.className = "dialogo-impressao";
    dialog.innerHTML = `
        <div class="dialogo-conteudo">
            <h3>Imprimir Comprovante</h3>
            <p>Selecione o tipo de comprovante a ser impresso:</p>
            <div class="opcoes-impressao">
                <button class="botao-impressao" data-tipo="cliente">Via do Cliente</button>
                <button class="botao-impressao" data-tipo="loja">Via da Loja</button>
                <button class="botao-impressao cancelar">Cancelar</button>
            </div>
        </div>
    `;

    // Adiciona eventos
    dialog.querySelectorAll(".botao-impressao").forEach((botao) => {
      botao.addEventListener("click", async (e) => {
        const tipo = botao.dataset.tipo;
        botao.disabled = true;

        try {
          if (tipo === "cliente") {
            const html = await this.gerarHtmlComprovante(dados, false, false);
            await this.imprimirHtml(html, true);
          } else if (tipo === "loja") {
            const html = await this.gerarHtmlComprovante(dados, true, true);
            await this.imprimirHtml(html, false);
          }
        } catch (error) {
          console.error("Erro ao imprimir:", error);
          alert("Erro ao imprimir comprovante.");
        } finally {
          dialog.remove();
        }
      });
    });

    // Fecha ao clicar no botão cancelar ou fora do diálogo
    dialog
      .querySelector(".cancelar")
      .addEventListener("click", () => dialog.remove());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) {
        dialog.remove();
      }
    });

    document.body.appendChild(dialog);
  }

  async enviarParaFilaImpressao(html, cortarPapel) {
    try {
      const { data, error } = await this.supabase
        .from(this.FILA_IMPRESSAO_TABLE)
        .insert([
          {
            html,
            metadata: { cortar_papel: cortarPapel },
          },
        ])
        .select();

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error("Erro ao enviar para fila de impressão:", error);
      throw error;
    }
  }

  async imprimirHtml(html, cortarPapel) {
    // Verifica se é uma impressão local (navegador no computador)
    if (this.isLocalPrinterAvailable()) {
      return this.imprimirLocalmente(html, cortarPapel);
    }

    // Caso contrário, envia para a fila de impressão
    return this.enviarParaFilaImpressao(html, cortarPapel);
  }

  isLocalPrinterAvailable() {
    // Dispositivos móveis geralmente não têm impressora conectada
    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
    return !isMobile;
  }

  async imprimirLocalmente(html, cortarPapel) {
    return new Promise((resolve) => {
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      // Configuração otimizada para impressão térmica
      const style = iframeDoc.createElement("style");
      style.textContent = `
              @page {
                  size: 80mm auto;
                  margin: 0;
              }
              body {
                  width: 80mm !important;
                  height: auto !important;
                  padding: 0 !important;
                  margin: 0 !important;
              }
              ${
                cortarPapel
                  ? `
              @media print {
                  body::after {
                      content: "\\000C";
                      display: block;
                      height: 0;
                      visibility: hidden;
                  }
              }
              `
                  : ""
              }
          `;
      iframeDoc.head.appendChild(style);

      // Impressão com timeout ajustado
      setTimeout(() => {
        iframe.contentWindow.print();

        // Remove o iframe após um pequeno delay
        setTimeout(() => {
          document.body.removeChild(iframe);
          resolve();
        }, 200);
      }, 200);
    });
  }
}

// Exporta a instância para uso global
window.impressaoService = new ImpressaoService();

// Integração com o DataService para impressão automática
document.addEventListener("DOMContentLoaded", () => {
  // Modifica o DataService para disparar evento após cadastro
  const originalHandleFormSubmission =
    DataService.prototype.handleFormSubmission;

  DataService.prototype.handleFormSubmission = async function () {
    try {
      const dados = this.coletarDadosFormulario();
      if (!this.validarDados(dados)) return;

      const dadosSalvos = await this.salvarDados(dados);
      this.mostrarPreviewDados(dadosSalvos);
      this.limparFormulario();

      // Dispara evento para impressão automática
      document.dispatchEvent(
        new CustomEvent("cadastroConcluido", {
          detail: dadosSalvos,
        })
      );

      document.querySelector(".botao-seletor.ativo")?.click();
    } catch (error) {
      console.error("Erro no envio:", error);
      alert("Erro ao salvar: " + error.message);
    }
  };
});

// Integração com a tabela de serviços
document.addEventListener("DOMContentLoaded", () => {
  // Adiciona listener para o botão de impressão na tabela
  document.addEventListener("click", (e) => {
    if (e.target.closest(".acao-btn.imprimir")) {
      const id = e.target.closest("tr").dataset.id;
      const servicosController = window.servicosController;

      if (servicosController) {
        const item = servicosController.estado.dadosFiltrados.find(
          (i) => i.id === id
        );
        if (item) {
          window.impressaoService.abrirDialogoImpressao(item);
        }
      }
    }
  });
});

// Garante que o Supabase seja inicializado quando o documento carregar
document.addEventListener("DOMContentLoaded", () => {
  // Inicializa o Supabase previamente para melhor performance
  if (window.impressaoService) {
    window.impressaoService.inicializarSupabase().catch(console.error);
  }
});
