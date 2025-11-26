// admin-supabase.js - Integração com Supabase
// Versão: 4.2.0 - Sistema de Catálogo OTIMIZADO

class AdminSupabase {
  constructor(adminInstance) {
    this.admin = adminInstance;
    this.supabase = null;
    this.supabaseConfig = {
      url: "https://ktwtqpbwxpfgmlmwvzap.supabase.co",
      key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt0d3RxcGJ3eHBmZ21sbXd2emFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1ODcxOTEsImV4cCI6MjA3NzE2MzE5MX0.mgUIyoU41uHQs3sRqvWItRS8Nwzjz2HrYxdWfbKjkqY",
    };
  }

  // ===== INICIALIZAÇÃO COM SUPABASE AUTOMÁTICO =====
  async init() {
    console.log("🔄 Inicializando conexão automática com Supabase...");
    this.preencherConfigSupabaseAuto();
    await this.inicializarSupabase();
  }

  preencherConfigSupabaseAuto() {
    if (document.getElementById("supabaseUrl")) {
      document.getElementById("supabaseUrl").value = this.supabaseConfig.url;
      document.getElementById("supabaseKey").value = this.supabaseConfig.key;
    }

    localStorage.setItem(
      "missaglia_supabase_config",
      JSON.stringify(this.supabaseConfig)
    );
  }

  async inicializarSupabase() {
    try {
      if (typeof supabase === "undefined") {
        await this.carregarSDKSupabase();
      }

      this.supabase = supabase.createClient(
        this.supabaseConfig.url,
        this.supabaseConfig.key
      );

      const { data, error } = await this.supabase
        .from("produtos")
        .select("count")
        .limit(1);

      if (error) throw error;

      console.log("✅ Conexão automática com Supabase estabelecida!");
      this.admin.mostrarToast(
        "Conectado automaticamente ao Supabase!",
        "success"
      );
    } catch (error) {
      console.error("❌ Erro na conexão automática com Supabase:", error);
      this.admin.mostrarToast(
        "Aviso: Modo offline ativado (Sem Supabase)",
        "info"
      );
    }
  }

  carregarSDKSupabase() {
    return new Promise((resolve, reject) => {
      if (document.getElementById("supabase-script")) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.id = "supabase-script";
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // ===== OPERAÇÕES SUPABASE - PRODUTOS =====
  async carregarProdutos() {
    if (!this.supabase) {
      await this.admin.carregarDadosLocalStorage();
      return;
    }

    try {
      const { data, error } = await this.supabase
        .from("produtos")
        .select("*")
        .order("data_criacao", { ascending: false });

      if (error) throw error;

      this.admin.produtos = data || [];
      this.admin.atualizarListaProdutos();
      this.admin.atualizarDashboard();
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      await this.admin.carregarDadosLocalStorage();
    }
  }

  async salvarProdutoSupabase(dadosProduto) {
    if (!this.supabase) {
      throw new Error("Supabase não inicializado");
    }

    const dadosFormatados = {
      ...dadosProduto,
      tags: dadosProduto.tags || [],
      imagens: dadosProduto.imagens || [],
      data_atualizacao: new Date().toISOString(),
    };

    if (this.admin.produtoEditando) {
      const { data, error } = await this.supabase
        .from("produtos")
        .update(dadosFormatados)
        .eq("id", this.admin.produtoEditando.id)
        .select();

      if (error) throw error;
      return data[0];
    } else {
      const { data, error } = await this.supabase
        .from("produtos")
        .insert([
          {
            ...dadosFormatados,
            data_criacao: new Date().toISOString(),
          },
        ])
        .select();

      if (error) throw error;
      return data[0];
    }
  }

  async deletarProdutoSupabase(produtoId) {
    if (!this.supabase) {
      throw new Error("Supabase não inicializado");
    }

    const { error } = await this.supabase
      .from("produtos")
      .delete()
      .eq("id", produtoId);

    if (error) throw error;
  }

  // ===== OPERAÇÕES SUPABASE - CATEGORIAS =====
  async carregarCategorias() {
    if (!this.supabase) return;

    try {
      const { data, error } = await this.supabase
        .from("categorias")
        .select("*")
        .order("data_criacao", { ascending: false });

      if (error) throw error;
      this.admin.categorias = data || [];
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
    }
  }

  // ===== CONFIGURAÇÕES SUPABASE =====
  async salvarConfigSupabase() {
    const url = document.getElementById("supabaseUrl")?.value.trim() || "";
    const key = document.getElementById("supabaseKey")?.value.trim() || "";

    if (!url || !key) {
      this.admin.mostrarToast("Preencha todos os campos", "error");
      return;
    }

    try {
      new URL(url);
    } catch {
      this.admin.mostrarToast("URL inválida", "error");
      return;
    }

    try {
      this.admin.mostrarLoading(true);

      this.supabaseConfig = { url, key };
      localStorage.setItem(
        "missaglia_supabase_config",
        JSON.stringify(this.supabaseConfig)
      );

      await this.inicializarSupabase();

      if (this.supabase) {
        await this.carregarProdutos();
        await this.carregarCategorias();
      }

      this.admin.mostrarToast("Configurações do Supabase salvas!", "success");
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      this.admin.mostrarToast(
        "Erro ao salvar configurações: " + error.message,
        "error"
      );
    } finally {
      this.admin.mostrarLoading(false);
    }
  }

  async testarConexaoSupabase() {
    const url = document.getElementById("supabaseUrl")?.value.trim() || "";
    const key = document.getElementById("supabaseKey")?.value.trim() || "";

    if (!url || !key) {
      this.admin.mostrarToast("Preencha URL e Chave da API", "error");
      return;
    }

    try {
      this.admin.mostrarLoading(true);

      const supabaseTest = supabase.createClient(url, key);
      const { data, error } = await supabaseTest
        .from("produtos")
        .select("count")
        .limit(1);

      if (error) throw error;

      this.admin.mostrarToast(
        "✅ Conexão com Supabase estabelecida com sucesso!",
        "success"
      );
    } catch (error) {
      console.error("Erro ao testar conexão:", error);
      this.admin.mostrarToast("❌ Falha na conexão: " + error.message, "error");
    } finally {
      this.admin.mostrarLoading(false);
    }
  }

  // ===== UTILITÁRIOS SUPABASE =====
  isConectado() {
    return this.supabase !== null;
  }

  getCliente() {
    return this.supabase;
  }
}
