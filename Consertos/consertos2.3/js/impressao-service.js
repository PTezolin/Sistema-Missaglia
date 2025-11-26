// js/impressao-service.js - Módulo de geração e impressão de comprovantes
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

    this.supabase = null;
    this.FILA_IMPRESSAO_TABLE = "fila_impressao";

    this.init();
  }

  async inicializarSupabase() {
    if (this.supabase) return this.supabase;

    try {
      if (window.supabaseClient) {
        this.supabase = window.supabaseClient;
        return this.supabase;
      }

      const supabaseUrl = "https://zsrdebfmmulvxojfvhuw.supabase.co";
      const supabaseKey =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcmRlYmZtbXVsdnhvamZ2aHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyNzg3OTYsImV4cCI6MjA2ODg1NDc5Nn0.8__EDLbvtTJgbI1tp6CCC_A_4fvkv19MlNB9jgRH6_0";

      this.supabase = supabase.createClient(supabaseUrl, supabaseKey);
      return this.supabase;
    } catch (error) {
      console.error("Erro ao inicializar Supabase:", error);
      throw error;
    }
  }

  init() {
    document.addEventListener("cadastroConcluido", (e) => {
      this.gerarEImprimirComprovantes(e.detail);
    });
  }

  formatarValorParaComprovante(valor) {
    if (valor === 0) return "Grátis";
    if (valor === 1) return "Fazer Orçamento";
    return `R$ ${valor?.toFixed?.(2)?.replace(".", ",") || "0,00"}`;
  }

  async gerarEImprimirComprovantes(dados) {
    try {
      const clienteHtml = await this.gerarHtmlComprovante(dados, false, false);
      await this.imprimirHtml(clienteHtml, true);

      await new Promise((resolve) => setTimeout(resolve, 500));

      const lojaHtml = await this.gerarHtmlComprovante(dados, true, true);
      await this.imprimirHtml(lojaHtml, false);
    } catch (error) {
      console.error("Erro ao imprimir comprovantes:", error);
      alert(
        "Erro ao imprimir comprovantes. Verifique a conexão com a impressora."
      );
    }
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
          padding: 8px 0;
          margin-bottom: 8px;
          border-bottom: 1px solid #000;
      }

      .cabecalho-loja h1 {
          font-family: "Montserrat", Arial, sans-serif;
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 3px;
          text-transform: uppercase;
          letter-spacing: 1px;
      }

      .cabecalho-loja h1.nome-cliente-destaque {
          font-size: 22px !important;
          font-weight: 800 !important;
          line-height: 1.2;
          margin: 8px 0;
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
          margin-bottom: 10px;
          padding: 0 6px;
      }

      .secao-titulo {
          font-size: 16px;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 8px;
          padding-bottom: 4px;
          border-bottom: 1px dashed #000;
      }

      .linha-dado {
          display: flex;
          margin-bottom: 6px;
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
          margin-bottom: 6px;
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
          margin-top: 12px;
          padding: 0 6px 8px;
      }

      .contatos-loja {
          border-top: 1px dashed #000;
          margin-bottom: 8px;
          padding-top: 8px;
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
          margin: 8px 0;
          padding-top: 8px;
          border-top: 1px dashed #000;
          line-height: 1.3;
      }

      .termos {
          font-size: 11px;
          text-align: justify;
          margin-top: 8px;
          padding: 0 2mm;
          padding-top: 8px;
          border-top: 1px dashed #000;
          line-height: 1.3;
      }

      .assinatura {
          margin-top: 15px;
          padding-top: 10px;
          border-top: 1px dashed #000;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          padding-bottom: 8px;
      }

      .linha-assinatura {
          margin-top: 12px;
          border-bottom: 1px solid #000;
          padding-bottom: 3px;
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
          </div>
      `;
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
          </div>
      `;
  }

  formatarLista(lista) {
    if (!lista) return "-";
    return Array.isArray(lista) ? lista.filter(Boolean).join(", ") : lista;
  }

  formatarServicos(servicos) {
    return servicos.map((s) => this.formatarServico(s)).join(", ");
  }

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

  async calcularPrevisaoEntrega(dataRecebimento) {
    try {
      const diasPrevisao = await this.obterDiasPrevisaoConfigurados();

      if (!dataRecebimento || typeof dataRecebimento !== "string") {
        throw new Error("Data de recebimento inválida");
      }

      const partesData = dataRecebimento.split("/");
      if (partesData.length !== 3) {
        throw new Error("Formato de data inválido");
      }

      const data = new Date(partesData[2], partesData[1] - 1, partesData[0]);

      if (isNaN(data.getTime())) {
        throw new Error("Data de recebimento inválida");
      }

      data.setDate(data.getDate() + diasPrevisao);

      const isFeriado = (data) => {
        const dia = data.getDate();
        const mes = data.getMonth() + 1;

        const feriadosFixos = [
          { dia: 1, mes: 1 },
          { dia: 21, mes: 4 },
          { dia: 1, mes: 5 },
          { dia: 7, mes: 9 },
          { dia: 12, mes: 10 },
          { dia: 2, mes: 11 },
          { dia: 15, mes: 11 },
          { dia: 20, mes: 11 },
          { dia: 25, mes: 12 },
        ];

        return feriadosFixos.some(
          (feriado) => feriado.dia === dia && feriado.mes === mes
        );
      };

      const isDiaNaoUtil = (data) => {
        const diaSemana = data.getDay();
        return diaSemana === 0 || isFeriado(data);
      };

      while (isDiaNaoUtil(data)) {
        data.setDate(data.getDate() + 1);
      }

      const dia = String(data.getDate()).padStart(2, "0");
      const mes = String(data.getMonth() + 1).padStart(2, "0");
      const ano = data.getFullYear();

      return `${dia}/${mes}/${ano}`;
    } catch (error) {
      console.error("Erro ao calcular previsão de entrega:", error);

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
      await this.inicializarSupabase();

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
        localStorage.setItem(
          "configuracoes_previsao",
          JSON.stringify({
            dias_previsao: data.dias_previsao,
            ultima_atualizacao: new Date().toISOString(),
          })
        );
        return data.dias_previsao;
      }

      const configLocal = localStorage.getItem("configuracoes_previsao");
      if (configLocal) {
        const config = JSON.parse(configLocal);
        return config.dias_previsao || 10;
      }

      return 10;
    } catch (error) {
      console.error("Erro ao obter configurações:", error);

      const configLocal = localStorage.getItem("configuracoes_previsao");
      if (configLocal) {
        const config = JSON.parse(configLocal);
        return config.dias_previsao || 10;
      }

      return 10;
    }
  }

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
}

// Exporta a instância para uso global
window.impressaoService = new ImpressaoService();

// Integração com o DataService para impressão automática
document.addEventListener("DOMContentLoaded", () => {
  if (window.dataService && window.dataService.handleFormSubmission) {
    const originalHandleFormSubmission =
      window.dataService.handleFormSubmission;

    window.dataService.handleFormSubmission = async function () {
      try {
        const dados = this.coletarDadosFormulario();
        if (!this.validarDados(dados)) return;

        await this.salvarConserto(dados);
        await this.salvarOuAtualizarCliente(dados.nome, dados.telefone);

        // Dispara evento para impressão automática
        document.dispatchEvent(
          new CustomEvent("cadastroConcluido", {
            detail: dados,
          })
        );

        this.limparFormulario();
        await this.preencherNumeroOrdem();

        alert("✅ Cadastro realizado com sucesso!");
      } catch (error) {
        console.error("Erro no envio:", error);
        alert("Erro ao salvar: " + error.message);
      } finally {
        this.salvandoDados = false;
        this.updateButtonState(false);
      }
    };
  }
});

// Inicializa o Supabase quando o documento carregar
document.addEventListener("DOMContentLoaded", () => {
  if (window.impressaoService) {
    window.impressaoService.inicializarSupabase().catch(console.error);
  }
});
