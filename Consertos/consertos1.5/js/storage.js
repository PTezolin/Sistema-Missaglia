// ==================== CONFIGURAÇÃO SUPABASE ====================
const SUPABASE_URL = "https://zfivllijxhrhqdwebltq.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaXZsbGlqeGhyaHFkd2VibHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1Mzg5OTUsImV4cCI6MjA3ODExNDk5NX0.1pvjmGk7v7PYlcTD5jAQoRVmxeq1xd9btkt-2hFwgk8";
const STORAGE_BUCKET = "Conserto-Missaglia";

const supabaseClient = window.supabase?.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ==================== SERVIÇO DE DADOS ====================
class ServicoArmazenamento {
  constructor() {
    this.NOME_TABELA = "consertos";
    this.supabase = supabaseClient;
    this.fotosUpload = [];
    this.salvandoDados = false;

    this.inicializar();
  }

  inicializar() {
    this.configurarEventosFotos();
    this.configurarEventoBotaoGlobal(); // ✅ Nova abordagem
    this.atualizarNumeroOrdem();
  }

  // ==================== GESTÃO DE EVENTOS DO BOTÃO ====================

  configurarEventoBotaoGlobal() {
    // Event listener global que funciona mesmo após recarregar o formulário
    document.addEventListener("click", (e) => {
      if (e.target.closest(".botao-confirmar")) {
        e.preventDefault();
        e.stopPropagation();
        this.processarFormulario();
      }
    });

    console.log("✅ Evento global do botão confirmar configurado");
  }

  // ==================== GESTÃO DE FOTOS ====================

  configurarEventosFotos() {
    document.addEventListener("fotosConfirmadas", (e) => {
      if (e.detail && e.detail.fotos) {
        this.processarFotosModal(e.detail.fotos);
      }
    });

    const verificarFotos = setInterval(() => {
      if (window.fotosNoFormulario && window.fotosNoFormulario.length > 0) {
        const fotosParaProcessar = [...window.fotosNoFormulario];
        window.fotosNoFormulario = [];
        this.processarFotosModal(fotosParaProcessar);
      }
    }, 500);

    setTimeout(() => clearInterval(verificarFotos), 30000);
  }

  async processarFotosModal(fotos) {
    if (!fotos || fotos.length === 0) return;

    console.log("📸 Processando fotos do modal:", fotos.length);

    for (const foto of fotos) {
      try {
        const blob = await this.base64ParaBlob(foto.url, foto.type);
        const nomeArquivo = this.gerarNomeUnico(foto.name);
        const caminhoArquivo = `uploads/${nomeArquivo}`;

        const { data, error } = await this.supabase.storage
          .from(STORAGE_BUCKET)
          .upload(caminhoArquivo, blob, {
            cacheControl: "3600",
            upsert: false,
            contentType: foto.type,
          });

        if (error) throw error;

        const { data: urlPublica } = this.supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(caminhoArquivo);

        const dadosFoto = {
          url: urlPublica.publicUrl,
          caminho: caminhoArquivo,
          nome: foto.name,
          tamanho: foto.size,
          tipo: foto.type,
          dimensoes: foto.dimensions,
          dataUpload: new Date().toISOString(),
        };

        this.fotosUpload.push(dadosFoto);
        console.log("✅ Foto enviada com sucesso:", dadosFoto.nome);
      } catch (erro) {
        console.error("❌ Erro ao processar foto:", foto.name, erro);
      }
    }

    console.log("📦 Total de fotos processadas:", this.fotosUpload.length);
  }

  base64ParaBlob(base64, tipo) {
    return fetch(base64)
      .then((res) => res.blob())
      .then((blob) => new Blob([blob], { type: tipo }));
  }

  gerarNomeUnico(nomeOriginal) {
    const timestamp = Date.now();
    const aleatorio = Math.random().toString(36).substring(2, 15);
    const extensao = nomeOriginal.split(".").pop();
    return `${timestamp}_${aleatorio}.${extensao}`;
  }

  limparFotos() {
    this.fotosUpload = [];
    console.log("🧹 Cache de fotos limpo");
  }

  // ==================== NÚMERO DE ORDEM ====================

  async obterProximaOrdem(tipo) {
    if (!this.supabase) {
      console.warn("⚠️ Supabase não configurado");
      return 1;
    }

    try {
      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .select("ordem")
        .eq("tipo", tipo)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;

      if (!data || data.length === 0) return 1;

      const ultimaOrdem = parseInt(data[0].ordem) || 0;
      return ultimaOrdem + 1;
    } catch (erro) {
      console.error("❌ Erro ao buscar ordem:", erro);
      return 1;
    }
  }

  async atualizarNumeroOrdem() {
    try {
      const tipo = this.obterTipoFormularioAtual();
      const proximaOrdem = await this.obterProximaOrdem(tipo);
      const campoOrdem = document.getElementById("ordem");

      if (campoOrdem) {
        campoOrdem.value = proximaOrdem;
        console.log(`📋 Ordem atualizada para ${tipo}:`, proximaOrdem);
      }
    } catch (erro) {
      console.error("❌ Erro ao atualizar número de ordem:", erro);
    }
  }

  // ==================== COLETA E VALIDAÇÃO DE DADOS ====================

  coletarDadosFormulario() {
    const tipoFormulario = this.obterTipoFormularioAtual();

    const inputData = document.getElementById("data");
    const dataFormatada =
      inputData?.value || new Date().toLocaleDateString("pt-BR");

    const dados = {
      id: `${tipoFormulario}-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      tipo: tipoFormulario,
      nome: this.obterValorCampo("nome"),
      ordem: parseInt(this.obterValorCampo("ordem")) || 1,
      telefone: this.obterValorCampo("telefone"),
      data: dataFormatada,
      sexo: this.obterValorRadio("sexo") || "F",
      descricao: this.obterValorCampo("descricao"),
      valor: this.formatarValorNumerico(this.obterValorCampo("valor")),
      pago: this.obterValorCheckbox("pago"),
      status: "pendente",
      created_at: new Date().toISOString(),
    };

    const servicosSelecionados = Array.from(
      document.querySelectorAll('input[name="servicos"]:checked')
    ).map((checkbox) => checkbox.value);
    dados.servicos =
      servicosSelecionados.length > 0 ? servicosSelecionados : null;

    if (tipoFormulario === "joia") {
      dados.modelos_joia = this.obterArrayCampo("modelos-selecionados");
      dados.tamanho_joia = this.obterValorCampo("tamanho") || null;
      dados.peso_joia = this.obterValorCampo("peso") || null;
    } else if (tipoFormulario === "relogio") {
      dados.marcas_relogio = this.obterArrayCampo(
        "marcas-relogio-selecionadas"
      );
      dados.cores_relogio = this.obterArrayCampo("cores-relogio-selecionadas");
      dados.modelos_relogio = this.obterArrayCampo(
        "modelos-relogio-selecionados"
      );
    }

    dados.fotos = this.fotosUpload.length > 0 ? this.fotosUpload : null;

    console.log("📊 Dados coletados:", dados);
    return dados;
  }

  obterValorCampo(id) {
    const campo = document.getElementById(id);
    return campo ? campo.value.trim() : "";
  }

  obterValorRadio(nome) {
    const radio = document.querySelector(`input[name="${nome}"]:checked`);
    return radio ? radio.value : null;
  }

  obterValorCheckbox(id) {
    const checkbox = document.getElementById(id);
    return checkbox ? checkbox.checked : false;
  }

  obterArrayCampo(id) {
    const valor = this.obterValorCampo(id);
    return valor ? valor.split(",").filter(Boolean) : null;
  }

  formatarValorNumerico(valorString) {
    if (!valorString) return 0;
    const valorLimpo = valorString
      .replace(/R\$\s?/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    return parseFloat(valorLimpo) || 0;
  }

  validarDados(dados) {
    const camposObrigatorios = ["nome", "telefone", "valor"];
    const camposFaltantes = camposObrigatorios.filter((campo) => !dados[campo]);

    if (camposFaltantes.length > 0) {
      console.warn("⚠️ Campos obrigatórios faltando:", camposFaltantes);
      camposFaltantes.forEach((campo) => {
        const elemento = document.getElementById(campo);
        if (elemento) {
          elemento.style.borderColor = "var(--cor-perigo, #ff0000)";
          elemento.focus();
        }
      });
      return false;
    }
    return true;
  }

  // ==================== SALVAMENTO ====================

  async processarFormulario() {
    if (this.salvandoDados) {
      console.log("⚠️ Salvamento já em andamento...");
      return;
    }

    try {
      this.salvandoDados = true;
      console.log("🚀 Iniciando salvamento...");

      // Feedback visual do botão
      this.atualizarEstadoBotao(true);

      const dados = this.coletarDadosFormulario();

      if (!this.validarDados(dados)) {
        alert("Por favor, preencha todos os campos obrigatórios.");
        this.salvandoDados = false;
        this.atualizarEstadoBotao(false);
        return;
      }

      if (window.clientesService) {
        await window.clientesService.processarSalvamentoCliente();
      }

      console.log("💾 Salvando no Supabase...");
      const resultado = await this.salvarNoBanco(dados);
      console.log("✅ Salvo com sucesso:", resultado);

      alert("✅ Cadastro realizado com sucesso!");

      // Resetar estado APÓS sucesso
      this.limparFormulario();
      this.limparFotos();
      await this.atualizarNumeroOrdem();
    } catch (erro) {
      console.error("❌ Erro ao processar formulário:", erro);
      alert("❌ Erro ao salvar cadastro: " + erro.message);
    } finally {
      // SEMPRE liberar o estado, mesmo em caso de erro
      this.salvandoDados = false;
      this.atualizarEstadoBotao(false);
      console.log("🏁 Processo finalizado - estado liberado");
    }
  }

  atualizarEstadoBotao(salvando) {
    const botaoConfirmar = document.querySelector(".botao-confirmar");
    if (botaoConfirmar) {
      if (salvando) {
        botaoConfirmar.disabled = true;
        botaoConfirmar.style.opacity = "0.6";
        botaoConfirmar.style.cursor = "not-allowed";
        botaoConfirmar.textContent = "Salvando...";
      } else {
        botaoConfirmar.disabled = false;
        botaoConfirmar.style.opacity = "1";
        botaoConfirmar.style.cursor = "pointer";
        botaoConfirmar.textContent = "Confirmar";
      }
    }
  }

  async salvarNoBanco(dados) {
    if (!this.supabase) {
      console.warn("⚠️ Supabase não configurado - simulando salvamento");
      return dados;
    }

    try {
      const { data, error } = await this.supabase
        .from(this.NOME_TABELA)
        .insert([dados])
        .select();

      if (error) throw error;
      return data[0];
    } catch (erro) {
      console.error("❌ Erro ao inserir no Supabase:", erro);
      throw erro;
    }
  }

  limparFormulario() {
    if (window.limparFormulario) {
      window.limparFormulario();
    } else {
      const formulario = document.querySelector(".formulario-conteudo");
      if (formulario) {
        const inputs = formulario.querySelectorAll("input, textarea, select");
        inputs.forEach((input) => {
          if (input.type === "checkbox" || input.type === "radio") {
            input.checked = false;
          } else if (input.id !== "ordem") {
            input.value = "";
          }
        });
      }
    }
  }

  // ==================== UTILITÁRIOS ====================

  obterTipoFormularioAtual() {
    const botaoAtivo = document.querySelector(".botao-seletor.ativo");
    return botaoAtivo?.dataset.form || "joia";
  }
}

// ==================== INICIALIZAÇÃO ====================
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    window.servicoArmazenamento = new ServicoArmazenamento();
    console.log("✅ ServicoArmazenamento inicializado");
  }, 1000);
});
