/**
 * impressao.js - Sistema Dinâmico e Invisível de Impressão de Comprovantes
 * Versão 4.0 - Totalmente integrado e invisível
 *
 * Gera dinamicamente o conteúdo de impressão em segundo plano,
 * sem necessidade de páginas separadas ou navegação adicional.
 */

class ImpressaoService {
  constructor() {
    // Configurações da loja
    this.config = {
      loja: {
        nome: "MISSAGLIA PRESENTES",
        telefones: ["(19) 99333-8368", "(19) 3231-8647"],
        instagram: "@missagliapresentes",
        whatsapp: "(19) 99333-8368",
        endereco:
          "Rua General Osório, 1163 – Centro – Campinas/SP – CEP: 13010-111",
      },
      termos:
        "Não entregamos sem o comprovante e o produto não retirado dentro de 180 dias será vendido para pagamento do conserto.",
    };

    // Conexão com o Supabase
    this.supabase = null;
    this.FILA_IMPRESSAO_TABLE = "fila_impressao";

    // Inicialização
    this.init();
  }

  /**
   * Inicializa o serviço de impressão
   */
  init() {
    // Listener para cadastro concluído
    document.addEventListener("cadastroConcluido", (e) => {
      this.confirmarEImprimir(e.detail);
    });

    console.log(
      "✅ Serviço de impressão dinâmica inicializado (totalmente invisível)"
    );
  }

  /**
   * Inicializa o cliente Supabase
   */
  async inicializarSupabase() {
    if (this.supabase) return this.supabase;

    try {
      // Usa cliente global se disponível
      if (window.supabaseClient) {
        this.supabase = window.supabaseClient;
        return this.supabase;
      }

      // Cria novo cliente
      const supabaseUrl = "https://zsrdebfmmulvxojfvhuw.supabase.co";
      const supabaseKey =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcmRlYmZtbXVsdnhvamZ2aHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyNzg3OTYsImV4cCI6MjA2ODg1NDc5Nn0.8__EDLbvtTJgbI1tp6CCC_A_4fvkv19MlNB9jgRH6_0";

      this.supabase = supabase.createClient(supabaseUrl, supabaseKey);
      return this.supabase;
    } catch (error) {
      console.error("❌ Erro ao inicializar Supabase:", error);
      throw error;
    }
  }

  /**
   * Formata valor monetário para comprovante
   */
  formatarValorParaComprovante(valor) {
    const valorNum = parseFloat(valor);

    if (valorNum === 0) {
      return "Grátis";
    } else if (valorNum === 1) {
      return "A Orçar";
    } else {
      return `R$ ${valorNum.toFixed(2).replace(".", ",")}`;
    }
  }

  /**
   * Confirma com o usuário antes de imprimir
   */
  async confirmarEImprimir(dados) {
    // Exibe modal de confirmação
    const confirmado = await this.mostrarModalConfirmacao(dados);

    if (confirmado) {
      await this.gerarEImprimirComprovantes(dados);
    }
  }

  /**
   * Mostra modal de confirmação antes de imprimir
   */
  mostrarModalConfirmacao(dados) {
    return new Promise((resolve) => {
      const modal = document.createElement("div");
      modal.className = "modal-confirmacao-impressao";
      modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-conteudo">
          <div class="modal-header">
            <h3>🖨️ Confirmar Impressão</h3>
          </div>
          <div class="modal-body">
            <p><strong>Ordem:</strong> ${dados.ordem || "N/A"}</p>
            <p><strong>Cliente:</strong> ${dados.nome || "N/A"}</p>
            <p><strong>Tipo:</strong> ${
              dados.tipo === "relogio" ? "Relógio" : "Joia"
            }</p>
            <p><strong>Valor:</strong> ${this.formatarValorParaComprovante(
              dados.valor
            )}</p>
            <div class="modal-info">
              <p>Serão impressas 2 vias:</p>
              <ul>
                <li>Via do Cliente (com contatos e termos)</li>
                <li>Via da Loja (com campo de assinatura)</li>
              </ul>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-cancelar">Cancelar</button>
            <button class="btn-confirmar">Confirmar Impressão</button>
          </div>
        </div>
      `;

      // Estilos do modal (injetado dinamicamente)
      const style = document.createElement("style");
      style.textContent = `
        .modal-confirmacao-impressao {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 10000;
          display: flex;
          justify-content: center;
          align-items: center;
          animation: fadeIn 0.2s ease;
        }
        .modal-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.6);
        }
        .modal-conteudo {
          position: relative;
          background: white;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
          width: 90%;
          max-width: 450px;
          animation: slideUp 0.3s ease;
        }
        .modal-header {
          padding: 20px 24px;
          border-bottom: 2px solid #f0f0f0;
        }
        .modal-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
        }
        .modal-body {
          padding: 24px;
        }
        .modal-body p {
          margin: 8px 0;
          font-size: 15px;
          color: #333;
        }
        .modal-info {
          margin-top: 16px;
          padding: 16px;
          background: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid #1565c0;
        }
        .modal-info p {
          margin: 0 0 8px 0;
          font-weight: 600;
          color: #1565c0;
        }
        .modal-info ul {
          margin: 0;
          padding-left: 20px;
        }
        .modal-info li {
          margin: 4px 0;
          font-size: 14px;
          color: #555;
        }
        .modal-footer {
          padding: 16px 24px;
          border-top: 2px solid #f0f0f0;
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }
        .modal-footer button {
          padding: 10px 20px;
          border: none;
          border-radius: 6px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-cancelar {
          background: #e0e0e0;
          color: #333;
        }
        .btn-cancelar:hover {
          background: #d0d0d0;
        }
        .btn-confirmar {
          background: #2e7d32;
          color: white;
        }
        .btn-confirmar:hover {
          background: #1b5e20;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `;

      document.head.appendChild(style);
      document.body.appendChild(modal);

      // Event listeners
      const btnCancelar = modal.querySelector(".btn-cancelar");
      const btnConfirmar = modal.querySelector(".btn-confirmar");
      const overlay = modal.querySelector(".modal-overlay");

      const fechar = (resultado) => {
        modal.remove();
        style.remove();
        resolve(resultado);
      };

      btnCancelar.addEventListener("click", () => fechar(false));
      overlay.addEventListener("click", () => fechar(false));
      btnConfirmar.addEventListener("click", () => fechar(true));
    });
  }

  /**
   * Gera e imprime os comprovantes (cliente e loja)
   */
  async gerarEImprimirComprovantes(dados) {
    try {
      console.log("🖨️ Iniciando impressão dos comprovantes...");

      // Gera e imprime via do cliente
      const clienteHtml = await this.gerarHtmlComprovante(dados, false, false);
      await this.imprimirHtml(clienteHtml, true);

      // Aguarda 500ms entre impressões
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Gera e imprime via da loja
      const lojaHtml = await this.gerarHtmlComprovante(dados, true, true);
      await this.imprimirHtml(lojaHtml, false);

      console.log("✅ Impressão concluída com sucesso!");
      this.mostrarMensagemSucesso();
    } catch (error) {
      console.error("❌ Erro ao imprimir comprovantes:", error);
      alert(
        "Erro ao imprimir comprovantes. Verifique a conexão com a impressora."
      );
    }
  }

  /**
   * Gera HTML de uma via específica (cliente ou loja)
   */
  async gerarHtmlComprovante(dados, incluirSexo, viaLoja = false) {
    const tipoFormatado = dados.tipo === "relogio" ? "RELÓGIO" : "JOIA";
    const dataFormatada = dados.data || new Date().toLocaleDateString("pt-BR");

    // Calcula previsão de entrega
    let previsaoEntrega = "10 dias úteis";
    try {
      previsaoEntrega = await this.calcularPrevisaoEntrega(dataFormatada);
    } catch (error) {
      console.error("Erro ao calcular previsão:", error);
    }

    // Valor formatado
    const valorFormatado = this.formatarValorParaComprovante(dados.valor);

    // Dados específicos por tipo
    let dadosEspecificos = "";
    if (dados.tipo === "relogio") {
      dadosEspecificos = `
        ${this.gerarLinhaDado(
          "Marca",
          this.formatarLista(dados.marcas_relogio)
        )}
        ${this.gerarLinhaDado(
          "Modelo",
          this.formatarLista(dados.modelos_relogio)
        )}
        ${this.gerarLinhaDado("Cor", this.formatarLista(dados.cores_relogio))}
      `;
    } else {
      dadosEspecificos = `
        ${this.gerarLinhaDado("Modelo", this.formatarLista(dados.modelos_joia))}
        ${this.gerarLinhaDado("Tamanho", dados.tamanho_joia || "-")}
        ${this.gerarLinhaDado("Peso", dados.peso_joia || "-")}
      `;
    }

    // Serviços
    const servicosTexto =
      dados.servicos?.length > 0 ? this.formatarServicos(dados.servicos) : "-";

    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Comprovante - ${dados.ordem || ""}</title>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" />
  <style>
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
      background-color: #ffffff;
      width: 80mm;
      margin: 0 auto;
    }

    .comprovante-container {
      width: 80mm;
      padding: 4mm;
      page-break-after: always;
    }

    /* Cabeçalho */
    .cabecalho {
      text-align: center;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 2px solid #000;
    }

    .cabecalho h1 {
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 4px;
      color: #000;
    }

    .cabecalho-loja h1 {
      font-size: 20px;
      font-weight: 800;
      text-transform: uppercase;
    }

    .cabecalho .desde {
      font-size: 11px;
      color: #666;
      font-weight: 500;
    }

    /* Tags de Identificação */
    .tags-servico {
      display: flex;
      justify-content: space-between;
      margin: 12px 0;
      gap: 8px;
    }

    .tag-tipo, .tag-numero {
      flex: 1;
      padding: 8px;
      border-radius: 4px;
      font-weight: 700;
      text-align: center;
      font-size: 14px;
    }

    .tag-tipo {
      background-color: #000;
      color: white;
    }

    .tag-numero {
      border: 2px solid #000;
      color: #000;
    }

    /* Seções */
    .secao {
      margin-bottom: 12px;
    }

    .secao-titulo {
      font-size: 15px;
      font-weight: 700;
      text-transform: uppercase;
      margin-bottom: 8px;
      padding-bottom: 4px;
      border-bottom: 1px dashed #000;
      color: #000;
    }

    .linha-dado {
      display: flex;
      margin-bottom: 5px;
      font-size: 14px;
    }

    .linha-dado .rotulo {
      font-weight: 600;
      min-width: 28mm;
      flex-shrink: 0;
      color: #000;
    }

    .linha-dado .valor {
      flex-grow: 1;
      word-break: break-word;
      color: #000;
    }

    /* Descrição */
    .linha-descricao {
      margin-bottom: 6px;
    }

    .linha-descricao .rotulo {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 4px;
      display: block;
      color: #000;
    }

    .linha-descricao .valor {
      font-size: 14px;
      white-space: pre-wrap;
      word-break: break-word;
      color: #000;
    }

    /* Valor em destaque */
    .valor-destaque {
      text-align: center;
      font-size: 20px;
      font-weight: 800;
      margin: 14px 0;
      padding: 12px;
      border: 3px solid #000;
      border-radius: 6px;
      color: #000;
    }

    /* Status PAGO */
    .status-pago {
      text-align: center;
      font-size: 16px;
      font-weight: 800;
      margin: 10px 0;
      padding: 10px;
      background-color: #000;
      color: white;
      border-radius: 4px;
    }

    /* Previsão de Entrega */
    .previsao-entrega {
      margin: 12px 0;
      padding: 10px;
      border: 2px solid #000;
      border-radius: 6px;
      text-align: center;
    }

    .previsao-entrega .titulo {
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 6px;
      color: #000;
    }

    .previsao-entrega .data {
      font-size: 16px;
      font-weight: 800;
      color: #000;
    }

    /* Assinatura (apenas via loja) */
    .assinatura {
      margin-top: 24px;
      padding-top: 40px;
      border-top: 2px solid #000;
      text-align: center;
    }

    .assinatura .titulo {
      font-size: 12px;
      font-weight: 600;
      color: #000;
    }

    /* Contatos (apenas via cliente) */
    .contatos {
      margin: 14px 0;
      padding: 10px;
      background-color: #f5f5f5;
      border-radius: 6px;
      text-align: center;
    }

    .contatos .linha {
      font-size: 12px;
      margin: 4px 0;
      color: #000;
      font-weight: 500;
    }

    /* Termos (apenas via cliente) */
    .termos {
      margin-top: 12px;
      padding: 10px;
      border: 2px solid #000;
      border-radius: 6px;
      text-align: center;
    }

    .termos .texto {
      font-size: 11px;
      line-height: 1.5;
      color: #000;
      font-weight: 500;
    }

    @media print {
      body {
        background: none;
      }
      .comprovante-container {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body class="${viaLoja ? "via-loja" : "via-cliente"}">
  <div class="comprovante-container">
    <!-- Cabeçalho -->
    <div class="cabecalho ${viaLoja ? "cabecalho-loja" : ""}">
      ${!viaLoja ? `<h1>${this.config.loja.nome}</h1>` : ""}
      ${!viaLoja ? `<div class="desde">Desde 1949</div>` : ""}
      ${viaLoja ? `<h1>${dados.nome || "Cliente"}</h1>` : ""}
    </div>

    <!-- Tags de Identificação -->
    <div class="tags-servico">
      <div class="tag-tipo">${tipoFormatado}</div>
      <div class="tag-numero">Nº ${dados.ordem || "000"}</div>
    </div>

    <!-- Dados do Cliente -->
    <div class="secao">
      <div class="secao-titulo">Cliente</div>
      ${!viaLoja ? this.gerarLinhaDado("Nome", dados.nome || "-") : ""}
      ${this.gerarLinhaDado("Telefone", dados.telefone || "-")}
      ${
        viaLoja
          ? this.gerarLinhaDado(
              "Sexo",
              dados.sexo === "M" ? "Masculino" : "Feminino"
            )
          : ""
      }
    </div>

    <!-- Dados do Conserto -->
    <div class="secao">
      <div class="secao-titulo">Conserto</div>
      ${this.gerarLinhaDado("Data", dataFormatada)}
      ${dadosEspecificos}
      ${this.gerarLinhaDado("Serviços", servicosTexto)}
      ${
        dados.descricao
          ? `
        <div class="linha-descricao">
          <span class="rotulo">Descrição:</span>
          <div class="valor">${dados.descricao}</div>
        </div>
      `
          : ""
      }
    </div>

    <!-- Valor -->
    <div class="valor-destaque">${valorFormatado}</div>

    <!-- Status PAGO -->
    ${dados.pago ? '<div class="status-pago">✓ PAGO</div>' : ""}

    <!-- Previsão de Entrega -->
    <div class="previsao-entrega">
      <div class="titulo">PREVISÃO DE ENTREGA:</div>
      <div class="data">${previsaoEntrega} após às 10h</div>
    </div>

    <!-- Campo de Assinatura (apenas via loja) -->
    ${
      viaLoja
        ? `
      <div class="assinatura">
        <div class="titulo">ASSINATURA DO CLIENTE</div>
      </div>
    `
        : ""
    }

    <!-- Contatos (apenas via cliente) -->
    ${
      !viaLoja
        ? `
      <div class="contatos">
        <div class="linha">${this.config.loja.instagram}</div>
        <div class="linha">WhatsApp: ${this.config.loja.whatsapp}</div>
        <div class="linha">Tel: ${this.config.loja.telefones.join(" / ")}</div>
        <div class="linha">${this.config.loja.endereco}</div>
      </div>
    `
        : ""
    }

    <!-- Termos (apenas via cliente) -->
    ${
      !viaLoja
        ? `
      <div class="termos">
        <div class="texto">${this.config.termos}</div>
      </div>
    `
        : ""
    }
  </div>
</body>
</html>
    `;
  }

  /**
   * Gera linha de dado formatada
   */
  gerarLinhaDado(rotulo, valor) {
    return `
      <div class="linha-dado">
        <span class="rotulo">${rotulo}:</span>
        <span class="valor">${valor}</span>
      </div>
    `;
  }

  /**
   * Formata lista de valores
   */
  formatarLista(lista) {
    if (!lista) return "-";
    return Array.isArray(lista) ? lista.filter(Boolean).join(", ") : lista;
  }

  /**
   * Formata serviços
   */
  formatarServicos(servicos) {
    return servicos.map((s) => this.formatarServico(s)).join(", ");
  }

  /**
   * Formata nome do serviço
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

  /**
   * Calcula previsão de entrega (dias úteis)
   */
  async calcularPrevisaoEntrega(dataRecebimento) {
    try {
      // Obter configuração de dias
      const supabase = await this.inicializarSupabase();
      const { data: config } = await supabase
        .from("configuracoes")
        .select("dias_previsao")
        .eq("id", 1)
        .single();

      const diasUteis = config?.dias_previsao || 10;

      // Parse da data
      const [dia, mes, ano] = dataRecebimento.split("/");
      const dataInicio = new Date(ano, mes - 1, dia);

      // Feriados nacionais (dd/mm)
      const feriados = [
        "01/01", // Ano Novo
        "21/04", // Tiradentes
        "01/05", // Dia do Trabalho
        "07/09", // Independência
        "12/10", // N. Sra. Aparecida
        "02/11", // Finados
        "15/11", // Proclamação da República
        "20/11", // Consciência Negra
        "25/12", // Natal
      ];

      let diasContados = 0;
      let dataAtual = new Date(dataInicio);

      while (diasContados < diasUteis) {
        dataAtual.setDate(dataAtual.getDate() + 1);

        const diaSemana = dataAtual.getDay();
        const dataStr = `${String(dataAtual.getDate()).padStart(
          2,
          "0"
        )}/${String(dataAtual.getMonth() + 1).padStart(2, "0")}`;

        // Conta apenas dias úteis (seg-sex, exceto feriados)
        if (diaSemana !== 0 && diaSemana !== 6 && !feriados.includes(dataStr)) {
          diasContados++;
        }
      }

      return dataAtual.toLocaleDateString("pt-BR");
    } catch (error) {
      console.error("Erro ao calcular previsão:", error);
      return "A definir";
    }
  }

  /**
   * Imprime HTML usando iframe invisível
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

      setTimeout(() => {
        iframe.contentWindow.print();

        setTimeout(() => {
          document.body.removeChild(iframe);
          resolve();
        }, 200);
      }, 200);
    });
  }

  /**
   * Mostra mensagem de sucesso após impressão
   */
  mostrarMensagemSucesso() {
    const toast = document.createElement("div");
    toast.className = "toast-sucesso-impressao";
    toast.innerHTML = `
      <div class="toast-conteudo">
        <span class="toast-icone">✓</span>
        <span class="toast-texto">Comprovantes enviados para impressão!</span>
      </div>
    `;

    const style = document.createElement("style");
    style.textContent = `
      .toast-sucesso-impressao {
        position: fixed;
        top: 24px;
        right: 24px;
        z-index: 10001;
        animation: toastSlideIn 0.3s ease;
      }
      .toast-conteudo {
        background: #2e7d32;
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 15px;
        font-weight: 500;
      }
      .toast-icone {
        font-size: 20px;
        font-weight: bold;
      }
      @keyframes toastSlideIn {
        from {
          opacity: 0;
          transform: translateX(100px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes toastSlideOut {
        from {
          opacity: 1;
          transform: translateX(0);
        }
        to {
          opacity: 0;
          transform: translateX(100px);
        }
      }
    `;

    document.head.appendChild(style);
    document.body.appendChild(toast);

    // Remove após 3 segundos
    setTimeout(() => {
      toast.style.animation = "toastSlideOut 0.3s ease";
      setTimeout(() => {
        toast.remove();
        style.remove();
      }, 300);
    }, 3000);
  }

  /**
   * Adiciona conserto à fila de impressão (para mobile)
   */
  async adicionarNaFila(dados) {
    try {
      const supabase = await this.inicializarSupabase();
      const htmlCompleto =
        (await this.gerarHtmlComprovante(dados, false, false)) +
        (await this.gerarHtmlComprovante(dados, true, true));

      const { data, error } = await supabase
        .from(this.FILA_IMPRESSAO_TABLE)
        .insert({
          html: htmlCompleto,
          status: "pendente",
          metadata: {
            ordem: dados.ordem,
            cliente: dados.nome,
            tipo: dados.tipo,
          },
        })
        .select()
        .single();

      if (error) throw error;

      console.log("✅ Adicionado à fila de impressão:", data.id);
      return { success: true, data };
    } catch (error) {
      console.error("❌ Erro ao adicionar na fila:", error);
      return { success: false, error };
    }
  }
}

// Inicializa o serviço automaticamente
window.impressaoService = new ImpressaoService();
console.log("🖨️ Sistema de impressão dinâmica e invisível pronto!");
