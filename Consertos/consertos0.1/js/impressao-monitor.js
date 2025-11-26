// Versão completa e corrigida do impressao-monitor.js
document.addEventListener("DOMContentLoaded", async () => {
  console.log("Inicializando monitor de impressão...");

  try {
    // 1. Verifica se o Supabase está carregado
    if (typeof supabase === "undefined") {
      throw new Error(
        "Biblioteca Supabase não carregada. Verifique se o script do Supabase foi incluído antes deste arquivo."
      );
    }

    // 2. Configurações do cliente Supabase
    const supabaseUrl = "https://zsrdebfmmulvxojfvhuw.supabase.co";
    const supabaseKey =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcmRlYmZtbXVsdnhvamZ2aHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyNzg3OTYsImV4cCI6MjA2ODg1NDc5Nn0.8__EDLbvtTJgbI1tp6CCC_A_4fvkv19MlNB9jgRH6_0";

    // 3. Cria o cliente Supabase
    const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);
    console.log("Cliente Supabase inicializado com sucesso");

    // Configurações do sistema
    const FILA_IMPRESSAO_TABLE = "fila_impressao";
    const POLLING_INTERVAL = 5000; // 5 segundos
    let pollingIntervalId = null;
    let isMonitoring = false;

    // Elementos da UI
    const statusElement = document.getElementById("status");
    const logContainer = document.getElementById("logContainer");
    const startBtn = document.getElementById("startBtn");
    const stopBtn = document.getElementById("stopBtn");

    // Função para adicionar log na interface e no console
    function addLog(message, type = "info") {
      const now = new Date();
      const timeString = now.toLocaleTimeString();
      const logEntry = document.createElement("div");
      logEntry.className = `log-entry log-${type}`;
      logEntry.innerHTML = `<span class="log-time">[${timeString}]</span> ${message}`;

      if (logContainer) {
        logContainer.appendChild(logEntry);
        logContainer.scrollTop = logContainer.scrollHeight;
      }

      console.log(`[${type.toUpperCase()}] ${message}`);
    }

    // Função para atualizar o status na interface
    function updateStatus(active) {
      if (!statusElement || !startBtn || !stopBtn) {
        console.error("Elementos da UI não encontrados");
        return;
      }

      isMonitoring = active;
      if (active) {
        statusElement.textContent = "Monitoramento ATIVO";
        statusElement.className = "status active";
        startBtn.disabled = true;
        stopBtn.disabled = false;
        addLog("Monitoramento iniciado", "success");
      } else {
        statusElement.textContent = "Monitoramento INATIVO";
        statusElement.className = "status inactive";
        startBtn.disabled = false;
        stopBtn.disabled = true;
        addLog("Monitoramento parado", "info");
      }
    }

    // Teste de conexão com o Supabase
    async function testSupabaseConnection() {
      try {
        addLog("Testando conexão com o Supabase...", "info");
        const { data, error } = await supabaseClient
          .from(FILA_IMPRESSAO_TABLE)
          .select("id")
          .limit(1);

        if (error) throw error;
        addLog("✅ Conexão com Supabase estabelecida com sucesso", "success");
        return true;
      } catch (error) {
        addLog(`❌ Falha na conexão com Supabase: ${error.message}`, "error");
        console.error("Erro de conexão com Supabase:", error);
        return false;
      }
    }

    // Função para iniciar o monitoramento
    async function startMonitoring() {
      if (isMonitoring) return;

      const connectionOK = await testSupabaseConnection();
      if (!connectionOK) {
        addLog(
          "Não foi possível iniciar o monitoramento devido a problemas de conexão",
          "error"
        );
        return;
      }

      updateStatus(true);
      addLog("Iniciando verificação de trabalhos...", "info");

      // Primeira verificação imediata
      await checkPrintQueue();

      // Configura verificação periódica
      pollingIntervalId = setInterval(checkPrintQueue, POLLING_INTERVAL);
      addLog(
        `Monitoramento ativo (verificando a cada ${
          POLLING_INTERVAL / 1000
        } segundos)`,
        "success"
      );
    }

    // Função para parar o monitoramento
    function stopMonitoring() {
      if (!isMonitoring) return;

      if (pollingIntervalId) {
        clearInterval(pollingIntervalId);
        pollingIntervalId = null;
      }

      updateStatus(false);
    }

    // Função para verificar a fila de impressão
    async function checkPrintQueue() {
      try {
        addLog("Verificando fila de impressão...", "info");

        const { data: printJobs, error } = await supabaseClient
          .from(FILA_IMPRESSAO_TABLE)
          .select("*")
          .eq("status", "pendente")
          .order("criado_em", { ascending: true });

        if (error) throw error;

        if (printJobs.length === 0) {
          addLog("Nenhum trabalho pendente encontrado", "info");
          return;
        }

        addLog(
          `Encontrados ${printJobs.length} trabalho(s) pendente(s)`,
          "success"
        );

        // Processa cada trabalho sequencialmente
        for (const job of printJobs) {
          await processPrintJob(job);
        }
      } catch (error) {
        addLog(`Erro ao verificar fila: ${error.message}`, "error");
        console.error("Erro ao verificar fila de impressão:", error);
      }
    }

    // Função para processar um trabalho de impressão
    async function processPrintJob(job) {
      try {
        addLog(`Processando trabalho ID: ${job.id}`, "info");

        // Marca como "em processamento"
        const { error: updateError } = await supabaseClient
          .from(FILA_IMPRESSAO_TABLE)
          .update({ status: "processando" })
          .eq("id", job.id);

        if (updateError) throw updateError;

        // Imprime o conteúdo
        await printHtml(job.html, job.metadata?.cortar_papel || false);

        // Marca como "concluído"
        const { error: completeError } = await supabaseClient
          .from(FILA_IMPRESSAO_TABLE)
          .update({ status: "concluido" })
          .eq("id", job.id);

        if (completeError) throw completeError;

        addLog(`✅ Trabalho ${job.id} impresso com sucesso`, "success");
      } catch (error) {
        addLog(`❌ Erro no trabalho ${job.id}: ${error.message}`, "error");
        console.error(`Erro ao processar trabalho ${job.id}:`, error);

        // Tenta marcar como "erro"
        try {
          await supabaseClient
            .from(FILA_IMPRESSAO_TABLE)
            .update({
              status: "erro",
              metadata: { ...(job.metadata || {}), error: error.message },
            })
            .eq("id", job.id);
        } catch (e) {
          console.error("Erro ao atualizar status para erro:", e);
        }
      }
    }

    // Função para imprimir o HTML
    async function printHtml(html, cortarPapel) {
      return new Promise((resolve) => {
        addLog("Preparando para impressão...", "info");

        const iframe = document.createElement("iframe");
        iframe.style.display = "none";
        document.body.appendChild(iframe);

        const iframeDoc =
          iframe.contentDocument || iframe.contentWindow.document;
        iframeDoc.open();
        iframeDoc.write(html);
        iframeDoc.close();

        // Configuração para impressão térmica
        const style = iframeDoc.createElement("style");
        style.textContent = `
                    @page {
                        size: 80mm auto;
                        margin: 0;
                    }
                    body {
                        width: 80mm !important;
                        height: auto !important;
                        padding: 0 5mm !important;
                        margin: 0 !important;
                    }
                    ${
                      cortarPapel
                        ? `@media print {
                                body::after {
                                    content: "\\000C";
                                    display: block;
                                    height: 0;
                                    visibility: hidden;
                                }
                            }`
                        : ""
                    }
                `;
        iframeDoc.head.appendChild(style);

        // Dispara a impressão
        setTimeout(() => {
          try {
            iframe.contentWindow.print();
            addLog("Impressão enviada para a impressora", "success");
          } catch (printError) {
            addLog(
              `Erro ao enviar para impressora: ${printError.message}`,
              "error"
            );
            throw printError;
          }

          // Limpeza
          setTimeout(() => {
            document.body.removeChild(iframe);
            resolve();
          }, 200);
        }, 200);
      });
    }

    // Configura os event listeners
    if (startBtn) {
      startBtn.addEventListener("click", startMonitoring);
    } else {
      console.error("Botão 'Iniciar' não encontrado");
    }

    if (stopBtn) {
      stopBtn.addEventListener("click", stopMonitoring);
    } else {
      console.error("Botão 'Parar' não encontrado");
    }

    // Inicialização automática se for Windows
    const isWindows = navigator.userAgent.toLowerCase().includes("windows");
    addLog(
      `Sistema detectado: ${isWindows ? "Windows" : "Não-Windows"}`,
      "info"
    );

    if (isWindows) {
      addLog("Iniciando monitoramento automaticamente...", "info");
      await startMonitoring();
    } else {
      addLog("Sistema não é Windows. Aguardando comando manual...", "info");
    }
  } catch (error) {
    console.error("Erro na inicialização do monitor:", error);

    // Mostra mensagem de erro na UI
    const errorMessage = `Erro na inicialização: ${error.message}`;
    if (logContainer) {
      const errorEntry = document.createElement("div");
      errorEntry.className = "log-entry log-error";
      errorEntry.textContent = errorMessage;
      logContainer.appendChild(errorEntry);
    }

    if (statusElement) {
      statusElement.textContent = "ERRO DE INICIALIZAÇÃO";
      statusElement.className = "status inactive";
    }

    alert(
      "Erro crítico na inicialização do monitor. Verifique o console para detalhes."
    );
  }
});
