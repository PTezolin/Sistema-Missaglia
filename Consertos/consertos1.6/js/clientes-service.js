// js/clientes-service.js - Serviço para gerenciamento de clientes (TIMING CORRIGIDO)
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

  // ==================== MODAL DE CONFIRMAÇÃO ====================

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
          <p>Encontramos cliente(s) cadastrado(s) com este telefone:</p>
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
              <span>Cadastrar novo cliente com mesmo telefone</span>
            </label>
            <input type="text" 
                   id="novo-nome-input" 
                   class="novo-nome-input" 
                   placeholder="Digite o novo nome"
                   style="display: none;">
          </div>
          <div class="info-importante">
            <i class='bx bx-info-circle'></i>
            <span>Ambos os clientes serão mantidos no sistema.</span>
          </div>
        </div>
        <div class="modal-cliente-footer">
          <button class="btn-cliente btn-cancelar">Cancelar</button>
          <button class="btn-cliente btn-confirmar">Confirmar</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modalCliente);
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

    novoNomeInput.addEventListener("input", (e) => {
      this.novoNome = e.target.value.trim();
    });

    this.modalCliente.addEventListener("click", (e) => {
      if (e.target === this.modalCliente) {
        this.fecharModal();
      }
    });
  }

  async mostrarModal(cliente) {
    this.clienteEncontrado = cliente;
    this.novoNome = "";

    // Buscar contagem REAL de consertos
    const totalConsertosReal = await this.obterTotalConsertosCliente(
      cliente.telefone
    );

    document.getElementById("cliente-nome").textContent = cliente.nome;
    document.getElementById("cliente-telefone").textContent = cliente.telefone;
    document.getElementById("cliente-total-consertos").textContent =
      totalConsertosReal;
    document.getElementById("nome-cadastrado").textContent = cliente.nome;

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
      nomeInput.value = this.clienteEncontrado.nome;
    } else {
      if (this.novoNome) {
        nomeInput.value = this.novoNome;
      } else {
        nomeInput.value = this.clienteEncontrado.nome;
      }
    }

    nomeInput.dispatchEvent(new Event("input", { bubbles: true }));
    this.fecharModal();
  }

  // ==================== OPERAÇÕES COM O BANCO (TIMING CORRIGIDO) ====================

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
        .order("created_at", { ascending: true })
        .limit(1)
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
      const nomeLimpo = nome.trim();

      // Verificar se JÁ EXISTE um cliente com este nome E telefone
      const clienteExistente = await this.verificarClienteExato(
        nomeLimpo,
        telefoneLimpo
      );

      if (clienteExistente) {
        console.log(
          "ℹ️ Cliente já existe com mesmo nome e telefone:",
          clienteExistente
        );
        return true;
      }

      // SEMPRE criar novo registro
      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .insert([
          {
            nome: nomeLimpo,
            telefone: telefoneLimpo,
            total_consertos: 0,
          },
        ])
        .select();

      if (error) throw error;
      console.log("✅ Novo cliente criado com sucesso:", data[0]);
      return true;
    } catch (error) {
      console.error("❌ Erro ao salvar cliente:", error);
      return false;
    }
  }

  async verificarClienteExato(nome, telefone) {
    if (!this.supabase) {
      return null;
    }

    try {
      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .select("nome, telefone")
        .eq("nome", nome)
        .eq("telefone", telefone)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("❌ Erro ao verificar cliente exato:", error);
      return null;
    }
  }

  async obterTotalConsertosCliente(telefone) {
    if (!this.supabase || !telefone) {
      return 0;
    }

    try {
      const telefoneLimpo = telefone.replace(/\D/g, "");
      const { data, error } = await this.supabase
        .from("consertos")
        .select("id", { count: "exact" })
        .eq("telefone", telefoneLimpo);

      if (error) throw error;
      return data ? data.length : 0;
    } catch (error) {
      console.error("❌ Erro ao contar consertos:", error);
      return 0;
    }
  }

  // ==================== NOVO MÉTODO PARA ATUALIZAÇÃO APÓS CONSERTO ====================

  async atualizarContadoresAposConserto(telefone) {
    if (!this.supabase || !telefone) {
      return false;
    }

    try {
      const telefoneLimpo = telefone.replace(/\D/g, "");

      // Aguardar um pouco para garantir que o conserto foi inserido
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Buscar contagem REAL atualizada
      const totalReal = await this.obterTotalConsertosCliente(telefoneLimpo);

      console.log(
        `📊 Atualizando contadores para telefone ${telefoneLimpo}: ${totalReal} consertos`
      );

      // Atualizar TODOS os clientes com este telefone
      const { error } = await this.supabase
        .from(this.NOME_TABELA)
        .update({
          total_consertos: totalReal,
          ultimo_conserto: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("telefone", telefoneLimpo);

      if (error) throw error;

      console.log("✅ Contadores atualizados com sucesso");
      return true;
    } catch (error) {
      console.error("❌ Erro ao atualizar contadores:", error);
      return false;
    }
  }

  // ==================== INTEGRAÇÃO COM O FORMULÁRIO (TIMING CORRIGIDO) ====================

  configurarEventos() {
    // Evento para verificar cliente quando telefone for preenchido
    document.addEventListener("input", (e) => {
      if (e.target.id === "telefone" && e.target.value.length >= 14) {
        this.processarVerificacaoTelefone(e.target.value);
      }
    });

    // Interceptar o clique do botão confirmar para garantir a ordem correta
    document.addEventListener("click", async (e) => {
      if (e.target.closest(".botao-confirmar")) {
        await this.processarSalvamentoComTimingCorreto();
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
        }, 500);
      }
    } catch (error) {
      console.error("❌ Erro ao processar verificação:", error);
    }
  }

  async processarSalvamentoComTimingCorreto() {
    const nomeInput = document.getElementById("nome");
    const telefoneInput = document.getElementById("telefone");

    if (!nomeInput || !telefoneInput) {
      return;
    }

    const nome = nomeInput.value.trim();
    const telefone = telefoneInput.value;

    if (nome && telefone.length >= 10) {
      try {
        // 1. Primeiro salva o cliente
        const clienteSalvo = await this.salvarCliente(nome, telefone);

        if (clienteSalvo) {
          console.log("✅ Cliente salvo com sucesso");

          // 2. Aguardar o processamento do formulário principal (conserto)
          // O conserto será salvo pelo storage.js normalmente

          // 3. Após um delay, atualizar os contadores
          setTimeout(async () => {
            await this.atualizarContadoresAposConserto(telefone);
          }, 2000); // Delay maior para garantir que o conserto foi inserido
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
