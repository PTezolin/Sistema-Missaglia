// clientes-service.js: É responsável pela interação com a tabela de clientes no Supabase. Ele verifica se um cliente existe ao digitar o telefone e exibe o modal de confirmação para preenchimento automático do nome.

class ClientesService {
  constructor() {
    this.NOME_TABELA = "clientes";
    this.supabase = window.supabase?.createClient(
      "https://zfivllijxhrhqdwebltq.supabase.co",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8"
    );

    this.modalCliente = null;
    this.clienteEncontrado = null;

    this.inicializar();
  }

  inicializar() {
    this.criarModalCliente();
    this.configurarEventos();
    console.log("✅ Serviço de clientes inicializado");
  }

  criarModalCliente() {
    if (this.modalCliente) return;

    this.modalCliente = document.createElement("div");
    this.modalCliente.className = "modal-cliente";
    this.modalCliente.innerHTML = `
      <div class="modal-cliente-conteudo">
        <div class="modal-cliente-header">
          <h3>Cliente Encontrado</h3>
          <button class="modal-cliente-fechar">&times;</button>
        </div>
        <div class="modal-cliente-body">
          <p>Encontramos um cliente cadastrado com este telefone:</p>
          <div class="cliente-info">
            <strong>Nome:</strong> <span id="cliente-nome"></span><br>
            <strong>Telefone:</strong> <span id="cliente-telefone"></span><br>
            <strong>Total de consertos:</strong> <span id="cliente-total-consertos"></span>
          </div>
          <p class="cliente-info-texto">O nome no formulário será preenchido automaticamente.</p>
        </div>
        <div class="modal-cliente-footer">
          <button class="btn-cliente btn-ok">OK, Entendi</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modalCliente);
    this.configurarEventosModal();
  }

  configurarEventosModal() {
    const fecharBtn = this.modalCliente.querySelector(".modal-cliente-fechar");
    const btnOk = this.modalCliente.querySelector(".btn-ok");

    fecharBtn.addEventListener("click", () => this.fecharModal());
    btnOk.addEventListener("click", () => this.confirmarAcao());

    this.modalCliente.addEventListener("click", (e) => {
      if (e.target === this.modalCliente) {
        this.fecharModal();
      }
    });
  }

  mostrarModal(cliente) {
    this.clienteEncontrado = cliente;

    document.getElementById("cliente-nome").textContent = cliente.nome;
    document.getElementById("cliente-telefone").textContent =
      this.formatarTelefone(cliente.telefone);
    document.getElementById("cliente-total-consertos").textContent =
      cliente.total_consertos || 0;

    this.modalCliente.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  fecharModal() {
    this.modalCliente.style.display = "none";
    document.body.style.overflow = "";
    this.clienteEncontrado = null;
  }

  confirmarAcao() {
    const nomeInput = document.getElementById("nome");

    if (nomeInput && this.clienteEncontrado) {
      nomeInput.value = this.clienteEncontrado.nome;
      nomeInput.dispatchEvent(new Event("input", { bubbles: true }));
    }

    this.fecharModal();
  }

  async verificarClientePorTelefone(telefone) {
    if (!this.supabase || !telefone || telefone.length < 10) {
      return null;
    }

    try {
      const telefoneLimpo = telefone.replace(/\D/g, "");

      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .select("nome, telefone, total_consertos, ultimo_conserto")
        .eq("telefone", telefoneLimpo)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("❌ Erro ao buscar cliente:", error);
      return null;
    }
  }

  async obterTodosClientes() {
    if (!this.supabase) return [];

    try {
      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .select("nome, telefone, total_consertos, ultimo_conserto, created_at")
        .order("total_consertos", { ascending: false })
        .order("ultimo_conserto", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("❌ Erro ao buscar clientes:", error);
      return [];
    }
  }

  async obterHistoricoCliente(telefone) {
    if (!this.supabase || !telefone) return [];

    try {
      const telefoneLimpo = telefone.replace(/\D/g, "");

      const { data, error } = await this.supabase
        .from("consertos")
        .select("id, tipo, descricao, valor, created_at, status")
        .eq("telefone", telefoneLimpo)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("❌ Erro ao buscar histórico:", error);
      return [];
    }
  }

  configurarEventos() {
    document.addEventListener("input", (e) => {
      if (e.target.id === "telefone" && e.target.value.length >= 14) {
        this.processarVerificacaoTelefone(e.target.value);
      }
    });
  }

  async processarVerificacaoTelefone(telefone) {
    const nomeInput = document.getElementById("nome");

    if (!nomeInput || nomeInput.value.trim()) {
      return;
    }

    try {
      const cliente = await this.verificarClientePorTelefone(telefone);

      if (cliente) {
        console.log("📞 Cliente encontrado:", cliente);
        setTimeout(() => {
          this.mostrarModal(cliente);
        }, 300);
      }
    } catch (error) {
      console.error("❌ Erro ao processar verificação:", error);
    }
  }

  formatarTelefone(telefone) {
    const limpo = telefone.replace(/\D/g, "");
    if (limpo.length === 11) {
      return `(${limpo.substr(0, 2)}) ${limpo.substr(2, 5)}-${limpo.substr(7)}`;
    } else if (limpo.length === 10) {
      return `(${limpo.substr(0, 2)}) ${limpo.substr(2, 4)}-${limpo.substr(6)}`;
    }
    return telefone;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    window.clientesService = new ClientesService();
  }, 1000);
});
