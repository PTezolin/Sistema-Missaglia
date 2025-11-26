// impressao-service.js: Gerencia a lógica de impressão do comprovante. Ele detecta o dispositivo (mobile ou desktop), envia o comprovante para uma fila de impressão (mobile) ou imprime diretamente (desktop), e contém a lógica para gerar o HTML formatado do comprovante (via cliente e via loja).

class ImpressaoService {
  constructor() {
    // Configurações padrão
    this.config = {
      loja: {
        nome: "Missaglia Presentes",
        telefones: ["(19) 99333-8368", "(19) 3231-8647"],
        email: "@missagliapresentes",
        site: "missaglia.com.br",
        endereco:
          "Rua General Osório, 1163 – Centro – Campinas/SP – CEP: 13010-111",
        instagram: "@missagliapresentes",
      },
      termos:
        "Não entregamos sem o comprovante e o produto não retirado dentro de 180 dias será vendido para pagamento do conserto.",
    };

    this.supabase = null;
    this.FILA_IMPRESSAO_TABLE = "fila_impressao";
    this.isMobile = this.detectarDispositivoMobile();

    // Estado do sistema
    this.monitorAtivo = false;
    this.intervaloMonitor = null;

    this.init();
  }

  detectarDispositivoMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  }

  async inicializarSupabase() {
    if (this.supabase) return this.supabase;

    try {
      // Usa o mesmo cliente Supabase do sistema principal
      if (window.supabaseClient) {
        this.supabase = window.supabaseClient;
      } else {
        const supabaseUrl = "https://zfivllijxhrhqdwebltq.supabase.co";
        const supabaseKey =
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8";

        this.supabase = supabase.createClient(supabaseUrl, supabaseKey);
      }

      return this.supabase;
    } catch (error) {
      console.error("Erro ao inicializar Supabase:", error);
      throw error;
    }
  }

  init() {
    // Configura o listener para impressão automática após cadastro
    document.addEventListener("cadastroConcluido", (e) => {
      this.processarImpressaoAutomatica(e.detail);
    });

    // Inicializa o monitor automaticamente se for desktop
    if (!this.isMobile) {
      this.iniciarMonitorAutomatico();
    }

    // Inicializa o Supabase
    this.inicializarSupabase().catch(console.error);

    console.log(
      `✅ Sistema de impressão inicializado - Modo: ${
        this.isMobile ? "Mobile" : "Desktop"
      }`
    );
  }

  /**
   * Processa a impressão de forma inteligente baseada no dispositivo
   */
  async processarImpressaoAutomatica(dados) {
    try {
      console.log("🖨️ Processando impressão automática...");

      if (this.isMobile) {
        // Mobile: Envia para fila de impressão
        await this.enviarParaFilaImpressao(dados);
        console.log("📱 Comprovante enviado para fila de impressão");
      } else {
        // Desktop: Imprime diretamente
        await this.imprimirDiretamente(dados);
        console.log("💻 Comprovante impresso diretamente");
      }
    } catch (error) {
      console.error("❌ Erro no processamento de impressão:", error);
      // Não mostra alerta para não interferir na experiência do usuário
    }
  }

  /**
   * Envia comprovantes para a fila de impressão (usado no mobile)
   */
  async enviarParaFilaImpressao(dados) {
    try {
      await this.inicializarSupabase();

      // Gera HTML de ambos os comprovantes
      const clienteHtml = await this.gerarHtmlComprovante(dados, false, false);
      const lojaHtml = await this.gerarHtmlComprovante(dados, true, true);

      // Envia via do cliente para fila
      await this.adicionarNaFila(clienteHtml, true, "mobile");

      // Pequena pausa
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Envia via da loja para fila
      await this.adicionarNaFila(lojaHtml, false, "mobile");
    } catch (error) {
      console.error("❌ Erro ao enviar para fila:", error);
      throw error;
    }
  }

  /**
   * Imprime diretamente (usado no desktop)
   */
  async imprimirDiretamente(dados) {
    try {
      const clienteHtml = await this.gerarHtmlComprovante(dados, false, false);
      await this.imprimirHtml(clienteHtml, true);

      await new Promise((resolve) => setTimeout(resolve, 500));

      const lojaHtml = await this.gerarHtmlComprovante(dados, true, true);
      await this.imprimirHtml(lojaHtml, false);
    } catch (error) {
      console.error("❌ Erro na impressão direta:", error);
      throw error;
    }
  }

  /**
   * Adiciona um trabalho na fila de impressão
   */
  async adicionarNaFila(html, cortarPapel, dispositivoOrigem = null) {
    try {
      await this.inicializarSupabase();

      const { data, error } = await this.supabase
        .from(this.FILA_IMPRESSAO_TABLE)
        .insert([
          {
            html,
            metadata: {
              cortar_papel: cortarPapel,
              dispositivo_origem:
                dispositivoOrigem || (this.isMobile ? "mobile" : "desktop"),
            },
            status: "pendente",
            dispositivo_origem:
              dispositivoOrigem || (this.isMobile ? "mobile" : "desktop"),
          },
        ])
        .select();

      if (error) throw error;

      console.log("✅ Trabalho adicionado à fila:", data[0].id);
      return data[0];
    } catch (error) {
      console.error("❌ Erro ao adicionar na fila:", error);
      throw error;
    }
  }

  /**
   * Inicia o monitor automático da fila (apenas desktop)
   */
  async iniciarMonitorAutomatico() {
    if (this.monitorAtivo) return;

    try {
      await this.inicializarSupabase();

      this.monitorAtivo = true;

      // Verifica imediatamente por trabalhos pendentes
      await this.verificarFilaImpressao();

      // Configura verificação periódica a cada 5 segundos
      this.intervaloMonitor = setInterval(() => {
        this.verificarFilaImpressao();
      }, 5000);

      console.log("🔍 Monitor de impressão ativado");
    } catch (error) {
      console.error("❌ Erro ao iniciar monitor:", error);
    }
  }

  /**
   * Para o monitor automático
   */
  pararMonitorAutomatico() {
    if (this.intervaloMonitor) {
      clearInterval(this.intervaloMonitor);
      this.intervaloMonitor = null;
    }
    this.monitorAtivo = false;
    console.log("🔍 Monitor de impressão desativado");
  }

  /**
   * Verifica e processa a fila de impressão
   */
  async verificarFilaImpressao() {
    if (!this.supabase) return;

    try {
      const { data: trabalhos, error } = await this.supabase
        .from(this.FILA_IMPRESSAO_TABLE)
        .select("*")
        .eq("status", "pendente")
        .order("criado_em", { ascending: true })
        .limit(5);

      if (error) throw error;

      if (trabalhos && trabalhos.length > 0) {
        console.log(
          `📋 ${trabalhos.length} trabalho(s) pendente(s) encontrado(s)`
        );

        // Processa cada trabalho sequencialmente
        for (const trabalho of trabalhos) {
          await this.processarTrabalhoImpressao(trabalho);
        }
      }
    } catch (error) {
      console.error("❌ Erro ao verificar fila:", error);
    }
  }

  /**
   * Processa um trabalho individual da fila
   */
  async processarTrabalhoImpressao(trabalho) {
    try {
      console.log(`🖨️ Processando trabalho: ${trabalho.id}`);

      // Marca como processando
      await this.supabase
        .from(this.FILA_IMPRESSAO_TABLE)
        .update({ status: "processando" })
        .eq("id", trabalho.id);

      // Executa a impressão
      const cortarPapel = trabalho.metadata?.cortar_papel || false;
      await this.imprimirHtml(trabalho.html, cortarPapel);

      // Marca como concluído
      await this.supabase
        .from(this.FILA_IMPRESSAO_TABLE)
        .update({ status: "concluido" })
        .eq("id", trabalho.id);

      console.log(`✅ Trabalho ${trabalho.id} impresso com sucesso`);
    } catch (error) {
      console.error(`❌ Erro no trabalho ${trabalho.id}:`, error);

      // Marca como erro
      try {
        await this.supabase
          .from(this.FILA_IMPRESSAO_TABLE)
          .update({
            status: "erro",
            metadata: {
              ...trabalho.metadata,
              erro: error.message,
            },
          })
          .eq("id", trabalho.id);
      } catch (updateError) {
        console.error("Erro ao atualizar status para erro:", updateError);
      }
    }
  }

  /**
   * Função de impressão HTML universal
   */
  async imprimirHtml(html, cortarPapel = false) {
    return new Promise((resolve, reject) => {
      const iframe = document.createElement("iframe");
      iframe.style.cssText = `
        position: fixed;
        left: -10000px;
        top: -10000px;
        width: 80mm;
        height: 0;
        border: none;
        opacity: 0;
        pointer-events: none;
      `;

      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      // Configuração para impressão térmica
      const style = iframeDoc.createElement("style");
      style.textContent = `
        @page {
          size: 80mm auto;
          margin: 0 !important;
          padding: 0 !important;
        }
        body {
          width: 80mm !important;
          margin: 0 !important;
          padding: 0 !important;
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

      // Configura eventos de impressão
      iframe.contentWindow.onbeforeprint = () => {
        console.log("🖨️ Iniciando impressão...");
      };

      iframe.contentWindow.onafterprint = () => {
        console.log("✅ Impressão concluída");
        // Limpeza
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
          resolve();
        }, 100);
      };

      // Dispara a impressão
      setTimeout(() => {
        try {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        } catch (printError) {
          reject(printError);
        }
      }, 500);
    });
  }

  // ======================================================================
  // MÉTODOS DE GERAÇÃO DE HTML (mantidos da versão anterior)
  // ======================================================================

  formatarValorParaComprovante(valor) {
    if (valor === 0) return "Grátis";
    if (valor === 1) return "Fazer Orçamento";
    return `R$ ${valor?.toFixed?.(2)?.replace(".", ",") || "0,00"}`;
  }

  async gerarHtmlComprovante(dados, incluirSexo, viaLoja = false) {
    const valorFormatado =
      dados.valor?.toFixed?.(2)?.replace(".", ",") || "0,00";
    const tipoFormatado = dados.tipo === "relogio" ? "RELÓGIO" : "JOIA";
    const dataAtual = new Date().toLocaleDateString("pt-BR");
    const dataFormatada = dados.data || dataAtual;

    let previsaoEntrega = "10 dias úteis";
    try {
      previsaoEntrega = await this.calcularPrevisaoEntrega(dataFormatada);
    } catch (error) {
      console.error("Erro ao calcular previsão:", error);
    }

    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Comprovante - ${dados.ordem || ""}</title>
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
          background-color: #f5f5f5;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 10px;
          margin: 0;
      }

      .comprovante-container {
          width: 80mm;
          background-color: white;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
          padding: 4mm;
          position: relative;
      }

      .cabecalho-loja {
          text-align: center;
          padding: 10px 0; /* Aumentado de 8px para 10px */
          margin-bottom: 12px; /* Aumentado de 8px para 12px */
          border-bottom: 1px solid #000;
      }

      .cabecalho-loja h1 {
          font-family: "Montserrat", Arial, sans-serif;
          font-size: 20px; /* Aumentado de 18px para 20px - VIA DO CLIENTE */
          font-weight: 600;
          margin-bottom: 4px; /* Aumentado de 3px para 4px */
          text-transform: uppercase;
          letter-spacing: 1px;
      }

      .cabecalho-loja h1.nome-cliente-destaque {
          font-size: 24px !important; /* Aumentado de 22px para 24px - VIA DA LOJA */
          font-weight: 800 !important;
          line-height: 1.2;
          margin: 10px 0; /* Aumentado de 8px para 10px */
          color: #000;
          text-transform: uppercase;
          letter-spacing: 0.5px;
      }

      .cabecalho-loja .desde {
          font-size: 10px;
          letter-spacing: 0.3px;
      }

      .tags-servico {
          display: flex;
          justify-content: space-between;
          margin: 10px 0;
          gap: 8px;
      }

      .tag-tipo, .tag-numero {
          padding: 6px 10px;
          border-radius: 4px;
          font-weight: 700;
          text-align: center;
          font-size: 14px;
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

      .secao-dados {
          margin-bottom: 15px; /* Aumentado de 10px para 15px */
          padding: 0 6px;
      }

      .secao-titulo {
          font-size: 16px;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 10px; /* Aumentado de 8px para 10px */
          padding-bottom: 6px; /* Aumentado de 4px para 6px */
          border-bottom: 1px dashed #000;
      }

      .linha-dado {
          display: flex;
          margin-bottom: 8px; /* Aumentado de 6px para 8px */
          font-size: 14px;
      }

      .linha-dado-full {
          margin-bottom: 5px;
          font-size: 14px;
          width: 100%;
      }

      .linha-dado .rotulo, .linha-dado-full .rotulo {
          font-weight: 600;
          min-width: 32mm;
          flex-shrink: 0;
          font-size: 14px;
      }

      .linha-dado .valor {
          flex-grow: 1;
          word-break: break-word;
          font-size: 14px;
      }

      .linha-descricao {
          font-size: 14px;
          margin-bottom: 8px; /* Aumentado de 6px para 8px */
          text-align: justify;
      }

      .linha-descricao .rotulo {
          font-weight: 600;
          margin-bottom: 3px;
          font-size: 14px;
          display: block;
      }

      .linha-descricao .valor {
          white-space: pre-wrap;
          word-wrap: break-word;
          overflow-wrap: anywhere;
          word-break: break-all;
          hyphens: manual;
          text-align: left;
          line-height: 1.4;
          display: block;
          width: 100%;
          font-size: 14px;
      }

      .rodape {
          margin-top: 15px; /* Aumentado de 12px para 15px */
          padding: 0 6px 10px; /* Aumentado padding-bottom de 8px para 10px */
      }

      .contatos-loja {
          border-top: 1px dashed #000;
          margin-bottom: 10px; /* Aumentado de 8px para 10px */
          padding-top: 10px; /* Aumentado de 8px para 10px */
      }


      .contato-item {
          display: flex;
          align-items: center;
          margin-bottom: 4px;
          font-size: 12px;
      }

      .contato-icone {
          margin-right: 8px;
          font-size: 14px;
          width: 16px;
          text-align: center;
      }

      .endereco {
          font-size: 11px;
          text-align: center;
          margin: 10px 0; /* Aumentado de 8px para 10px */
          padding-top: 10px; /* Aumentado de 8px para 10px */
          border-top: 1px dashed #000;
          line-height: 1.3;
      }

      .termos {
          font-size: 11px;
          text-align: justify;
          margin-top: 10px; /* Aumentado de 8px para 10px */
          padding: 0 2mm;
          padding-top: 10px; /* Aumentado de 8px para 10px */
          border-top: 1px dashed #000;
          line-height: 1.3;
      }

      .assinatura {
          margin-top: 20px; /* Aumentado de 15px para 20px */
          padding-top: 15px; /* Aumentado de 10px para 15px */
          border-top: 1px dashed #000;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          padding-bottom: 10px; /* Aumentado de 8px para 10px */
      }

      .linha-assinatura {
          margin-top: 15px; /* AUMENTADO DE 12px PARA 15px - MAIOR ESPAÇAMENTO */
          border-bottom: 1px solid #000;
          padding-bottom: 4px; /* Aumentado de 3px para 4px */
          min-height: 20px;
      }

      body:not(.via-cliente) .linha-dado:first-child .valor {
          font-size: 22px !important;
          font-weight: 800 !important;
          line-height: 1.2;
          margin: 8px 0;
          color: #000;
          text-transform: uppercase;
          letter-spacing: 0.5px;
      }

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
              padding: 3mm !important;
          }

          .cabecalho-loja h1.nome-cliente-destaque {
              font-size: 16px !important;
              font-weight: 800 !important;
          }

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
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" />
</head>
<body class="${viaLoja ? "via-loja" : "via-cliente"}">
  <div class="comprovante-container">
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

      <div class="tags-servico">
          <div class="tag-tipo">${tipoFormatado}</div>
          <div class="tag-numero">Nº ${dados.ordem || "000"}</div>
      </div>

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
          
          <!-- PREVISÃO DE ENTREGA - AGORA EM AMBAS AS VIAS -->
          <div class="linha-dado-full" style="margin-top: 8px; text-align: left;">
              <span class="valor" style="font-weight: 600;">Previsão de entrega:</span>
              <br>
              <span class="valor">${previsaoEntrega} após às 10h</span>
          </div>
      </section>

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
      <footer class="rodape">
          <div class="contatos-loja">
              <div class="contato-item">
                  <span class="contato-icone"><i class="bi bi-instagram"></i></span>
                  <span>${this.config.loja.instagram}</span>
              </div>
              <div class="contato-item">
                  <span class="contato-icone"><i class="bi bi-globe"></i></span>
                  <span>missaglia.com.br</span>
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
          </div>`;
  }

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
          </div>`;
  }

  formatarLista(lista) {
    if (!lista) return "-";
    return Array.isArray(lista) ? lista.filter(Boolean).join(", ") : lista;
  }

  formatarServicos(servicos) {
    const servicosMap = {
      pilha: "Troca de Pilha",
      rgeral: "Revisão Geral",
      vidro: "Troca de Vidro",
      ouro: "Conserto em Ouro",
      prata: "Conserto em Prata",
      banhado: "Serviço em Joia",
    };
    return servicos.map((s) => servicosMap[s] || s).join(", ");
  }

  async calcularPrevisaoEntrega(dataRecebimento) {
    try {
      const diasPrevisao = 10; // Valor padrão

      if (!dataRecebimento) return `em ${diasPrevisao} dias úteis`;

      const partesData = dataRecebimento.split("/");
      if (partesData.length !== 3) return `em ${diasPrevisao} dias úteis`;

      const data = new Date(partesData[2], partesData[1] - 1, partesData[0]);
      if (isNaN(data.getTime())) return `em ${diasPrevisao} dias úteis`;

      data.setDate(data.getDate() + diasPrevisao);

      const dia = String(data.getDate()).padStart(2, "0");
      const mes = String(data.getMonth() + 1).padStart(2, "0");
      const ano = data.getFullYear();

      return `${dia}/${mes}/${ano}`;
    } catch (error) {
      return "em 10 dias úteis";
    }
  }
}

// Inicialização automática
document.addEventListener("DOMContentLoaded", () => {
  window.impressaoService = new ImpressaoService();
  console.log("🚀 Sistema de impressão carregado e pronto");
});
