// js/clientes-service.js - Serviço para gerenciamento de clientes (ATUALIZADO)
class ClientesService {
  constructor() {
    this.NOME_TABELA = "clientes";
    this.supabase = window.supabase?.createClient(
      "https://zfivllijxhrhqdwebltq.supabase.co",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8"
    );

    this.modalCliente = null;
    this.clienteEncontrado = null;
    this.novoNome = "";

    this.inicializar();
  }

  inicializar() {
    this.criarModalCliente();
    this.configurarEventos();
    console.log("✅ Serviço de clientes inicializado");
  }

  // ==================== MODAL DE CONFIRMAÇÃO (ATUALIZADO) ====================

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
            <strong>Nome cadastrado:</strong> <span id="cliente-nome"></span><br>
            <strong>Telefone:</strong> <span id="cliente-telefone"></span>
            <strong>Total de consertos:</strong> <span id="cliente-total-consertos"></span>
          </div>
          <div class="opcoes-nome">
            <label class="opcao-nome">
              <input type="radio" name="opcaoNome" value="usarExistente" checked>
              <span>Usar nome cadastrado: <strong id="nome-cadastrado"></strong></span>
            </label>
            <label class="opcao-nome">
              <input type="radio" name="opcaoNome" value="usarNovo">
              <span>Usar outro nome:</span>
            </label>
            <input type="text" 
                   id="novo-nome-input" 
                   class="novo-nome-input" 
                   placeholder="Digite o novo nome"
                   style="display: none;">
          </div>
        </div>
        <div class="modal-cliente-footer">
          <button class="btn-cliente btn-cancelar">Cancelar</button>
          <button class="btn-cliente btn-confirmar">Confirmar</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modalCliente);

    // Configurar eventos do modal
    this.configurarEventosModal();
  }

  configurarEventosModal() {
    const fecharBtn = this.modalCliente.querySelector(".modal-cliente-fechar");
    const btnCancelar = this.modalCliente.querySelector(".btn-cancelar");
    const btnConfirmar = this.modalCliente.querySelector(".btn-confirmar");
    const radioButtons = this.modalCliente.querySelectorAll(
      'input[name="opcaoNome"]'
    );
    const novoNomeInput = this.modalCliente.querySelector("#novo-nome-input");

    fecharBtn.addEventListener("click", () => this.fecharModal());
    btnCancelar.addEventListener("click", () => this.cancelarAcao());
    btnConfirmar.addEventListener("click", () => this.confirmarAcao());

    // Mostrar/ocultar campo de novo nome
    radioButtons.forEach((radio) => {
      radio.addEventListener("change", (e) => {
        if (e.target.value === "usarNovo") {
          novoNomeInput.style.display = "block";
          novoNomeInput.focus();
        } else {
          novoNomeInput.style.display = "none";
          this.novoNome = "";
        }
      });
    });

    // Capturar novo nome digitado
    novoNomeInput.addEventListener("input", (e) => {
      this.novoNome = e.target.value.trim();
    });

    // Fechar modal ao clicar fora
    this.modalCliente.addEventListener("click", (e) => {
      if (e.target === this.modalCliente) {
        this.fecharModal();
      }
    });
  }

  mostrarModal(cliente) {
    this.clienteEncontrado = cliente;
    this.novoNome = "";

    // Atualizar informações do cliente
    document.getElementById("cliente-nome").textContent = cliente.nome;
    document.getElementById("cliente-telefone").textContent = cliente.telefone;
    document.getElementById("cliente-total-consertos").textContent =
      cliente.total_consertos || 0;
    document.getElementById("nome-cadastrado").textContent = cliente.nome;

    // Resetar opções
    document.querySelector(
      'input[name="opcaoNome"][value="usarExistente"]'
    ).checked = true;
    document.getElementById("novo-nome-input").style.display = "none";
    document.getElementById("novo-nome-input").value = "";

    this.modalCliente.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  fecharModal() {
    this.modalCliente.style.display = "none";
    document.body.style.overflow = "";
    this.clienteEncontrado = null;
    this.novoNome = "";
  }

  cancelarAcao() {
    // Limpar campo de telefone para evitar confusão
    const telefoneInput = document.getElementById("telefone");
    if (telefoneInput) {
      telefoneInput.value = "";
      telefoneInput.focus();
    }
    this.fecharModal();
  }

  async confirmarAcao() {
    const opcaoSelecionada = document.querySelector(
      'input[name="opcaoNome"]:checked'
    ).value;
    const nomeInput = document.getElementById("nome");

    if (!nomeInput) {
      this.fecharModal();
      return;
    }

    if (opcaoSelecionada === "usarExistente") {
      // Usar nome existente
      nomeInput.value = this.clienteEncontrado.nome;
    } else {
      // Usar novo nome - atualizar o cliente existente
      if (this.novoNome) {
        nomeInput.value = this.novoNome;

        // Atualizar o nome do cliente no banco de dados
        await this.atualizarCliente(
          this.clienteEncontrado.telefone,
          this.novoNome
        );
      } else {
        // Se não digitou novo nome, usar o existente
        nomeInput.value = this.clienteEncontrado.nome;
      }
    }

    nomeInput.dispatchEvent(new Event("input", { bubbles: true }));
    this.fecharModal();
  }

  // ==================== OPERAÇÕES COM O BANCO (ATUALIZADAS) ====================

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

  async salvarCliente(nome, telefone) {
    if (!this.supabase || !nome || !telefone) {
      return false;
    }

    try {
      const telefoneLimpo = telefone.replace(/\D/g, "");

      // Verificar se já existe
      const clienteExistente = await this.verificarClientePorTelefone(
        telefoneLimpo
      );

      if (clienteExistente) {
        console.log(
          "ℹ️ Cliente já existe, atualizando informações:",
          clienteExistente
        );

        // Atualizar nome se for diferente
        if (clienteExistente.nome !== nome.trim()) {
          await this.atualizarCliente(telefoneLimpo, nome.trim());
        }

        return true;
      }

      // Inserir novo cliente
      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .insert([
          {
            nome: nome.trim(),
            telefone: telefoneLimpo,
            total_consertos: 0,
          },
        ])
        .select();

      if (error) throw error;

      console.log("✅ Cliente salvo com sucesso:", data[0]);
      return true;
    } catch (error) {
      console.error("❌ Erro ao salvar cliente:", error);
      return false;
    }
  }

  async atualizarCliente(telefone, novoNome) {
    if (!this.supabase || !telefone || !novoNome) {
      return false;
    }

    try {
      const telefoneLimpo = telefone.replace(/\D/g, "");

      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .update({
          nome: novoNome.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("telefone", telefoneLimpo)
        .select();

      if (error) throw error;

      console.log("✅ Cliente atualizado com sucesso:", data[0]);
      return true;
    } catch (error) {
      console.error("❌ Erro ao atualizar cliente:", error);
      return false;
    }
  }

  // ==================== MÉTODOS PARA VISUALIZAÇÃO DE HISTÓRICO ====================

  async obterTodosClientes() {
    if (!this.supabase) {
      return [];
    }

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
    if (!this.supabase || !telefone) {
      return [];
    }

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

  // ==================== INTEGRAÇÃO COM O FORMULÁRIO ====================

  configurarEventos() {
    // Evento para verificar cliente quando telefone for preenchido
    document.addEventListener("input", (e) => {
      if (e.target.id === "telefone" && e.target.value.length >= 14) {
        this.processarVerificacaoTelefone(e.target.value);
      }
    });

    // Evento para salvar cliente quando formulário for enviado
    document.addEventListener("click", async (e) => {
      if (e.target.closest(".botao-confirmar")) {
        await this.processarSalvamentoCliente();
      }
    });
  }

  async processarVerificacaoTelefone(telefone) {
    const nomeInput = document.getElementById("nome");

    // Só verifica se o campo nome estiver vazio
    if (!nomeInput || nomeInput.value.trim()) {
      return;
    }

    try {
      const cliente = await this.verificarClientePorTelefone(telefone);

      if (cliente) {
        console.log("📞 Cliente encontrado:", cliente);

        // Pequeno delay para melhor UX
        setTimeout(() => {
          this.mostrarModal(cliente);
        }, 500);
      }
    } catch (error) {
      console.error("❌ Erro ao processar verificação:", error);
    }
  }

  async processarSalvamentoCliente() {
    const nomeInput = document.getElementById("nome");
    const telefoneInput = document.getElementById("telefone");

    if (!nomeInput || !telefoneInput) {
      return;
    }

    const nome = nomeInput.value.trim();
    const telefone = telefoneInput.value;

    if (nome && telefone.length >= 10) {
      try {
        const sucesso = await this.salvarCliente(nome, telefone);

        if (sucesso) {
          console.log("✅ Cliente processado com sucesso");
        } else {
          console.warn("⚠️ Não foi possível salvar o cliente");
        }
      } catch (error) {
        console.error("❌ Erro ao processar cliente:", error);
      }
    }
  }

  // ==================== MÉTODOS ÚTEIS ====================

  formatarTelefone(telefone) {
    return telefone.replace(/\D/g, "");
  }

  validarDadosCliente(nome, telefone) {
    return (
      nome &&
      nome.trim().length >= 2 &&
      telefone &&
      telefone.replace(/\D/g, "").length >= 10
    );
  }
}

// ==================== INICIALIZAÇÃO ====================
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    window.clientesService = new ClientesService();
  }, 1000);
});
