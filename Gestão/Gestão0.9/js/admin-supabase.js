// supabase-service.js - Serviço de Integração com Supabase
// Versão: 5.0.0 - Módulo de Comunicação e Operações de Banco de Dados
// Responsável por: Conexão, autenticação e operações CRUD no Supabase

class SupabaseService {
  constructor() {
    // Cliente Supabase
    this.supabase = null;

    // Configuração automática do Supabase
    this.supabaseConfig = {
      url: "https://ktwtqpbwxpfgmlmwvzap.supabase.co",
      key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt0d3RxcGJ3eHBmZ21sbXd2emFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1ODcxOTEsImV4cCI6MjA3NzE2MzE5MX0.mgUIyoU41uHQs3sRqvWItRS8Nwzjz2HrYxdWfbKjkqY",
    };

    // Estado de conexão
    this.conectado = false;
  }

  // ===== INICIALIZAÇÃO E CONFIGURAÇÃO =====

  /**
   * Inicializa a conexão com o Supabase
   * @returns {Promise<boolean>} - Retorna true se conectado com sucesso
   */
  async inicializar() {
    console.log("🔄 Inicializando conexão com Supabase...");

    try {
      // Carregar SDK do Supabase dinamicamente se necessário
      if (typeof supabase === "undefined") {
        await this.carregarSDK();
      }

      // Criar cliente Supabase
      this.supabase = supabase.createClient(
        this.supabaseConfig.url,
        this.supabaseConfig.key
      );

      // Testar conexão
      const { data, error } = await this.supabase
        .from("produtos")
        .select("count")
        .limit(1);

      if (error) throw error;

      this.conectado = true;
      console.log("✅ Conexão com Supabase estabelecida!");
      return true;
    } catch (error) {
      console.error("❌ Erro na conexão com Supabase:", error);
      this.conectado = false;
      return false;
    }
  }

  /**
   * Carrega o SDK do Supabase dinamicamente
   * @returns {Promise<void>}
   */
  carregarSDK() {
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

  /**
   * Atualiza a configuração do Supabase
   * @param {string} url - URL do projeto Supabase
   * @param {string} key - Chave de API do Supabase
   */
  atualizarConfiguracao(url, key) {
    this.supabaseConfig.url = url;
    this.supabaseConfig.key = key;

    // Salvar no localStorage
    localStorage.setItem(
      "missaglia_supabase_config",
      JSON.stringify(this.supabaseConfig)
    );
  }

  /**
   * Testa a conexão com o Supabase usando credenciais fornecidas
   * @param {string} url - URL do projeto Supabase
   * @param {string} key - Chave de API do Supabase
   * @returns {Promise<Object>} - Resultado do teste
   */
  async testarConexao(url, key) {
    try {
      await this.carregarSDK();

      const supabaseTest = supabase.createClient(url, key);
      const { data, error } = await supabaseTest
        .from("produtos")
        .select("count")
        .limit(1);

      if (error) throw error;

      return { sucesso: true, mensagem: "Conexão estabelecida com sucesso!" };
    } catch (error) {
      return {
        sucesso: false,
        mensagem: `Falha na conexão: ${error.message}`,
      };
    }
  }

  /**
   * Verifica se está conectado ao Supabase
   * @returns {boolean}
   */
  estaConectado() {
    return this.conectado && this.supabase !== null;
  }

  // ===== OPERAÇÕES DE PRODUTOS =====

  /**
   * Carrega todos os produtos do Supabase
   * @returns {Promise<Array>} - Lista de produtos
   */
  async carregarProdutos() {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const { data, error } = await this.supabase
        .from("produtos")
        .select("*")
        .order("data_criacao", { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      throw error;
    }
  }

  /**
   * Busca um produto específico por ID
   * @param {string} produtoId - ID do produto
   * @returns {Promise<Object>} - Dados do produto
   */
  async buscarProduto(produtoId) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const { data, error } = await this.supabase
        .from("produtos")
        .select("*")
        .eq("id", produtoId)
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error("Erro ao buscar produto:", error);
      throw error;
    }
  }

  /**
   * Cria um novo produto no Supabase
   * @param {Object} dadosProduto - Dados do produto
   * @returns {Promise<Object>} - Produto criado
   */
  async criarProduto(dadosProduto) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const dadosFormatados = {
        ...dadosProduto,
        tags: dadosProduto.tags || [],
        imagens: dadosProduto.imagens || [],
        data_criacao: new Date().toISOString(),
        data_atualizacao: new Date().toISOString(),
      };

      const { data, error } = await this.supabase
        .from("produtos")
        .insert([dadosFormatados])
        .select();

      if (error) throw error;

      return data[0];
    } catch (error) {
      console.error("Erro ao criar produto:", error);
      throw error;
    }
  }

  /**
   * Atualiza um produto existente no Supabase
   * @param {string} produtoId - ID do produto
   * @param {Object} dadosProduto - Dados atualizados do produto
   * @returns {Promise<Object>} - Produto atualizado
   */
  async atualizarProduto(produtoId, dadosProduto) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const dadosFormatados = {
        ...dadosProduto,
        tags: dadosProduto.tags || [],
        imagens: dadosProduto.imagens || [],
        data_atualizacao: new Date().toISOString(),
      };

      const { data, error } = await this.supabase
        .from("produtos")
        .update(dadosFormatados)
        .eq("id", produtoId)
        .select();

      if (error) throw error;

      return data[0];
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      throw error;
    }
  }

  /**
   * Deleta um produto do Supabase
   * @param {string} produtoId - ID do produto
   * @returns {Promise<void>}
   */
  async deletarProduto(produtoId) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const { error } = await this.supabase
        .from("produtos")
        .delete()
        .eq("id", produtoId);

      if (error) throw error;
    } catch (error) {
      console.error("Erro ao deletar produto:", error);
      throw error;
    }
  }

  /**
   * Cria múltiplos produtos em lote
   * @param {Array} produtos - Lista de produtos para criar
   * @returns {Promise<Array>} - Produtos criados
   */
  async criarProdutosEmLote(produtos) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const produtosFormatados = produtos.map((produto) => ({
        ...produto,
        tags: produto.tags || [],
        imagens: produto.imagens || [],
        data_criacao: new Date().toISOString(),
        data_atualizacao: new Date().toISOString(),
      }));

      const { data, error } = await this.supabase
        .from("produtos")
        .insert(produtosFormatados)
        .select();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error("Erro ao criar produtos em lote:", error);
      throw error;
    }
  }

  // ===== OPERAÇÕES DE CATEGORIAS =====

  /**
   * Carrega todas as categorias do Supabase
   * @returns {Promise<Array>} - Lista de categorias
   */
  async carregarCategorias() {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const { data, error } = await this.supabase
        .from("categorias")
        .select("*")
        .order("data_criacao", { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
      throw error;
    }
  }

  /**
   * Cria uma nova categoria no Supabase
   * @param {Object} dadosCategoria - Dados da categoria
   * @returns {Promise<Object>} - Categoria criada
   */
  async criarCategoria(dadosCategoria) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const dadosFormatados = {
        ...dadosCategoria,
        data_criacao: new Date().toISOString(),
        data_atualizacao: new Date().toISOString(),
      };

      const { data, error } = await this.supabase
        .from("categorias")
        .insert([dadosFormatados])
        .select();

      if (error) throw error;

      return data[0];
    } catch (error) {
      console.error("Erro ao criar categoria:", error);
      throw error;
    }
  }

  /**
   * Atualiza uma categoria existente no Supabase
   * @param {string} categoriaId - ID da categoria
   * @param {Object} dadosCategoria - Dados atualizados da categoria
   * @returns {Promise<Object>} - Categoria atualizada
   */
  async atualizarCategoria(categoriaId, dadosCategoria) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const dadosFormatados = {
        ...dadosCategoria,
        data_atualizacao: new Date().toISOString(),
      };

      const { data, error } = await this.supabase
        .from("categorias")
        .update(dadosFormatados)
        .eq("id", categoriaId)
        .select();

      if (error) throw error;

      return data[0];
    } catch (error) {
      console.error("Erro ao atualizar categoria:", error);
      throw error;
    }
  }

  /**
   * Deleta uma categoria do Supabase
   * @param {string} categoriaId - ID da categoria
   * @returns {Promise<void>}
   */
  async deletarCategoria(categoriaId) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const { error } = await this.supabase
        .from("categorias")
        .delete()
        .eq("id", categoriaId);

      if (error) throw error;
    } catch (error) {
      console.error("Erro ao deletar categoria:", error);
      throw error;
    }
  }

  // ===== OPERAÇÕES DE ESTATÍSTICAS =====

  /**
   * Obtém estatísticas gerais do banco de dados
   * @returns {Promise<Object>} - Estatísticas
   */
  async obterEstatisticas() {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      // Contar produtos
      const { count: totalProdutos, error: errorProdutos } = await this.supabase
        .from("produtos")
        .select("*", { count: "exact", head: true });

      if (errorProdutos) throw errorProdutos;

      // Contar categorias
      const { count: totalCategorias, error: errorCategorias } =
        await this.supabase
          .from("categorias")
          .select("*", { count: "exact", head: true });

      if (errorCategorias) throw errorCategorias;

      return {
        totalProdutos: totalProdutos || 0,
        totalCategorias: totalCategorias || 0,
      };
    } catch (error) {
      console.error("Erro ao obter estatísticas:", error);
      throw error;
    }
  }

  // ===== OPERAÇÕES DE BUSCA E FILTRO =====

  /**
   * Busca produtos por categoria
   * @param {string} categoriaId - ID da categoria
   * @returns {Promise<Array>} - Lista de produtos
   */
  async buscarProdutosPorCategoria(categoriaId) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const { data, error } = await this.supabase
        .from("produtos")
        .select("*")
        .eq("categoria", categoriaId)
        .order("data_criacao", { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error("Erro ao buscar produtos por categoria:", error);
      throw error;
    }
  }

  /**
   * Busca produtos por status
   * @param {string} status - Status do produto (ativo/inativo)
   * @returns {Promise<Array>} - Lista de produtos
   */
  async buscarProdutosPorStatus(status) {
    if (!this.estaConectado()) {
      throw new Error("Supabase não está conectado");
    }

    try {
      const { data, error } = await this.supabase
        .from("produtos")
        .select("*")
        .eq("status", status)
        .order("data_criacao", { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error("Erro ao buscar produtos por status:", error);
      throw error;
    }
  }
}

// Exportar instância única do serviço (Singleton)
window.SupabaseService = SupabaseService;
