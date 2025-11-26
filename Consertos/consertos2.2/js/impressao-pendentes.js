// ============================================
// GERENCIADOR DE IMPRESSÕES PENDENTES
// ============================================
// Gerencia cadastros pendentes de impressão
// Visível apenas em desktop

const SUPABASE_URL = "https://zfivllijxhrhqdwebltq.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8";

class ImpressaoPendentesManager {
  constructor() {
    this.supabase = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY);
    this.pendentes = [];
    this.container = null;
    this.realtimeChannel = null;

    if (window.deviceDetector?.isDesktopDevice()) {
      this.init();
    }
  }

  init() {
    console.log("🖨️ Inicializando gerenciador de impressões pendentes");
    this.criarInterface();
    this.carregarPendentes();
    this.setupRealtime();
  }

  criarInterface() {
    // Verifica se já existe o container
    let container = document.getElementById("impressoes-pendentes-container");

    if (!container) {
      // Cria o container após a moldura de pesquisa
      const molduraPesquisa = document.querySelector(".moldura-pesquisar");
      if (molduraPesquisa) {
        container = document.createElement("div");
        container.id = "impressoes-pendentes-container";
        container.className = "moldura-impressoes-pendentes";
        container.innerHTML = `
          <div class="header-pendentes">
            <h3 class="titulo-pendentes">
              <i class="bx bx-printer"></i>
              Impressões Pendentes
              <span class="badge-count" id="badge-pendentes">0</span>
            </h3>
            <button class="btn-atualizar" id="btn-atualizar-pendentes" title="Atualizar lista">
              <i class="bx bx-refresh"></i>
            </button>
          </div>
          <div class="lista-pendentes" id="lista-pendentes">
            <p class="mensagem-vazia">Nenhuma impressão pendente</p>
          </div>
        `;

        molduraPesquisa.parentNode.insertBefore(
          container,
          molduraPesquisa.nextSibling
        );
      }
    }

    this.container = container;

    // Setup event listeners
    const btnAtualizar = document.getElementById("btn-atualizar-pendentes");
    if (btnAtualizar) {
      btnAtualizar.addEventListener("click", () => this.carregarPendentes());
    }
  }

  async carregarPendentes() {
    if (!this.supabase) return;

    try {
      console.log("🔄 Carregando cadastros pendentes...");

      const { data, error } = await this.supabase
        .from("consertos")
        .select("*")
        .eq("status_impressao", "pendente")
        .order("created_at", { ascending: false });

      if (error) throw error;

      this.pendentes = data || [];
      this.renderizarPendentes();

      console.log(`✅ ${this.pendentes.length} pendentes carregados`);
    } catch (error) {
      console.error("❌ Erro ao carregar pendentes:", error);
    }
  }

  renderizarPendentes() {
    const lista = document.getElementById("lista-pendentes");
    const badge = document.getElementById("badge-pendentes");

    if (!lista || !badge) return;

    // Atualiza badge
    badge.textContent = this.pendentes.length;
    badge.style.display = this.pendentes.length > 0 ? "inline-flex" : "none";

    // Renderiza lista
    if (this.pendentes.length === 0) {
      lista.innerHTML =
        '<p class="mensagem-vazia">Nenhuma impressão pendente</p>';
      return;
    }

    lista.innerHTML = this.pendentes
      .map(
        (item) => `
      <div class="item-pendente" data-id="${item.id}">
        <div class="item-info">
          <div class="item-header">
            <span class="item-tipo">${
              item.tipo === "joia" ? "💍 Joia" : "⌚ Relógio"
            }</span>
            <span class="item-ordem">#${item.ordem}</span>
          </div>
          <div class="item-cliente">
            <strong>${item.nome}</strong>
          </div>
          <div class="item-detalhes">
            <span>${item.telefone}</span>
            <span class="item-data">${this.formatarData(item.created_at)}</span>
          </div>
        </div>
        <button class="btn-imprimir-pendente" data-id="${item.id}">
          <i class="bx bx-printer"></i>
          Imprimir
        </button>
      </div>
    `
      )
      .join("");

    // Adiciona event listeners aos botões
    lista.querySelectorAll(".btn-imprimir-pendente").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        this.confirmarImpressao(id);
      });
    });
  }

  async confirmarImpressao(id) {
    const item = this.pendentes.find((p) => p.id === id);
    if (!item) return;

    // Dispara evento de impressão com os dados do cadastro
    document.dispatchEvent(
      new CustomEvent("cadastroConcluido", {
        detail: item,
      })
    );

    // Aguarda um momento para a impressão ser iniciada
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Marca como impresso no banco
    await this.marcarComoImpresso(id);
  }

  async marcarComoImpresso(id) {
    if (!this.supabase) return;

    try {
      const { error } = await this.supabase
        .from("consertos")
        .update({
          status_impressao: "impresso",
          data_impressao: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;

      console.log("✅ Marcado como impresso:", id);

      // Remove da lista local
      this.pendentes = this.pendentes.filter((p) => p.id !== id);
      this.renderizarPendentes();
    } catch (error) {
      console.error("❌ Erro ao marcar como impresso:", error);
    }
  }

  setupRealtime() {
    if (!this.supabase) return;

    console.log("🔴 Configurando realtime para impressões pendentes");

    // Remove canal anterior se existir
    if (this.realtimeChannel) {
      this.supabase.removeChannel(this.realtimeChannel);
    }

    // Cria novo canal
    this.realtimeChannel = this.supabase
      .channel("impressoes-pendentes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "consertos",
          filter: "status_impressao=eq.pendente",
        },
        (payload) => {
          console.log("🆕 Novo cadastro pendente detectado:", payload.new);
          this.pendentes.unshift(payload.new);
          this.renderizarPendentes();
          this.notificarNovoPendente(payload.new);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "consertos",
        },
        (payload) => {
          if (payload.new.status_impressao === "impresso") {
            console.log("✅ Cadastro impresso:", payload.new.id);
            this.pendentes = this.pendentes.filter(
              (p) => p.id !== payload.new.id
            );
            this.renderizarPendentes();
          }
        }
      )
      .subscribe();
  }

  notificarNovoPendente(item) {
    // Adiciona animação visual
    const badge = document.getElementById("badge-pendentes");
    if (badge) {
      badge.classList.add("pulse-animation");
      setTimeout(() => badge.classList.remove("pulse-animation"), 1000);
    }

    // Mostra notificação se suportado
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Nova impressão pendente", {
        body: `${item.tipo === "joia" ? "Joia" : "Relógio"} - ${item.nome}`,
        icon: "/favicon.ico",
      });
    }
  }

  formatarData(dataISO) {
    const data = new Date(dataISO);
    const hoje = new Date();
    const diffMs = hoje - data;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Agora";
    if (diffMins < 60) return `${diffMins}min atrás`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h atrás`;

    return data.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  destroy() {
    if (this.realtimeChannel) {
      this.supabase.removeChannel(this.realtimeChannel);
    }
  }
}

// Inicializa apenas em desktop
document.addEventListener("DOMContentLoaded", () => {
  if (window.deviceDetector?.isDesktopDevice()) {
    window.impressaoPendentesManager = new ImpressaoPendentesManager();
    console.log("✅ Gerenciador de impressões pendentes inicializado");
  } else {
    console.log(
      "📱 Modo mobile: gerenciador de impressões pendentes desativado"
    );
  }
});
