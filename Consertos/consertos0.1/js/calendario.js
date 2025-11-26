// js/calendario.js - Versão Corrigida para mostrar todos os meses

document.addEventListener("DOMContentLoaded", () => {
  if (!window.supabaseClient) {
    const supabaseUrl = "https://zsrdebfmmulvxojfvhuw.supabase.co";
    const supabaseKey =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcmRlYmZtbXVsdnhvamZ2aHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyNzg3OTYsImV4cCI6MjA2ODg1NDc5Nn0.8__EDLbvtTJgbI1tp6CCC_A_4fvkv19MlNB9jgRH6_0";
    window.supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);
  }
  if (typeof inicializarBarraLateral === "function") {
    inicializarBarraLateral();
  }

  new CalendarioController();
});

class CalendarioController {
  constructor() {
    this.supabase = window.supabaseClient;
    this.TABLE_NAME = "consertos";
    this.dataAtual = new Date();
    this.mesAtual = this.dataAtual.getMonth();
    this.anoAtual = this.dataAtual.getFullYear();

    this.dom = {
      mesAtual: document.getElementById("mes-atual"),
      btnAnterior: document.getElementById("btn-mes-anterior"),
      btnProximo: document.getElementById("btn-mes-proximo"),
      grade: document.getElementById("calendario-grade"),
      loading: document.getElementById("loading-calendario"),
      resumo: {
        total: document.getElementById("total-consertos"),
        relogios: document.getElementById("total-relogios"),
        joias: document.getElementById("total-joias"),
        pendentes: document.getElementById("proximas-entregas"),
        entregues: document.getElementById("entregues-mes"),
        valor: document.getElementById("valor-total"),
      },
      modal: {
        container: document.getElementById("modal-detalhes"),
        titulo: document.getElementById("modal-titulo"),
        fechar: document.getElementById("modal-fechar"),
        lista: document.getElementById("lista-consertos"),
      },
    };

    this.estado = {
      todosConsertos: [],
      consertosDoMes: [],
    };

    this.init();
  }

  init() {
    this.configurarEventos();
    this.carregarDadosIniciais();
    this.escutarAtualizacoes();
  }

  async carregarDadosIniciais() {
    this.mostrarLoading(true);
    try {
      const { data, error } = await this.supabase
        .from(this.TABLE_NAME)
        .select("*")
        .order("data", { ascending: true });

      if (error) throw error;

      this.estado.todosConsertos = data || [];
      console.log(
        `[Calendário] Carga inicial: ${this.estado.todosConsertos.length} registros carregados.`
      );

      this.atualizarVisualizacao();
    } catch (error) {
      console.error("[Calendário] Erro na carga inicial de dados:", error);
      alert(
        "Falha ao carregar dados. Verifique as permissões da tabela no Supabase."
      );
    } finally {
      this.mostrarLoading(false);
    }
  }

  escutarAtualizacoes() {
    this.supabase
      .channel("public:consertos")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "consertos" },
        (payload) => {
          console.log("[Calendário] Mudança detectada:", payload.eventType);
          this.carregarDadosIniciais();
        }
      )
      .subscribe();
  }

  configurarEventos() {
    this.dom.btnAnterior.addEventListener("click", () => this.mudarMes(-1));
    this.dom.btnProximo.addEventListener("click", () => this.mudarMes(1));
    this.dom.modal.fechar.addEventListener("click", () => this.fecharModal());
    window.addEventListener("click", (e) => {
      if (e.target === this.dom.modal.container) this.fecharModal();
    });
  }

  mudarMes(direcao) {
    this.mesAtual += direcao;
    if (this.mesAtual < 0) {
      this.mesAtual = 11;
      this.anoAtual--;
    } else if (this.mesAtual > 11) {
      this.mesAtual = 0;
      this.anoAtual++;
    }
    this.atualizarVisualizacao();
  }

  atualizarVisualizacao() {
    this.filtrarConsertosParaOMesVisivel();
    this.renderizarCalendario();
    this.atualizarResumo();
  }

  // Agora garante que todos os meses futuros sejam exibidos
  filtrarConsertosParaOMesVisivel() {
    this.estado.consertosDoMes = this.estado.todosConsertos.filter(
      (conserto) => {
        if (!conserto.data || typeof conserto.data !== "string") return false;

        // Converte de DD/MM/AAAA para objeto Date
        const partes = conserto.data.split("/");
        if (partes.length !== 3) return false;

        const dia = parseInt(partes[0], 10);
        const mes = parseInt(partes[1], 10) - 1; // mês começa do 0
        const ano = parseInt(partes[2], 10);

        const dataConserto = new Date(ano, mes, dia);

        // Filtra pelo mês/ano atualmente visível no calendário
        return (
          dataConserto.getMonth() === this.mesAtual &&
          dataConserto.getFullYear() === this.anoAtual
        );
      }
    );
  }

  renderizarCalendario() {
    this.dom.mesAtual.textContent = `${this.obterNomeMes(this.mesAtual)} ${
      this.anoAtual
    }`;
    this.dom.grade.innerHTML = "";

    const primeiroDiaDoMes = new Date(this.anoAtual, this.mesAtual, 1).getDay();
    const totalDiasNoMes = new Date(
      this.anoAtual,
      this.mesAtual + 1,
      0
    ).getDate();

    for (let i = 0; i < primeiroDiaDoMes; i++) {
      this.dom.grade.appendChild(this.criarDiaVazio());
    }

    for (let dia = 1; dia <= totalDiasNoMes; dia++) {
      this.dom.grade.appendChild(this.criarDiaElemento(dia));
    }
  }

  criarDiaVazio() {
    const diaVazio = document.createElement("div");
    diaVazio.className = "dia-calendario vazio";
    return diaVazio;
  }

  criarDiaElemento(dia) {
    const diaElement = document.createElement("div");
    diaElement.className = "dia-calendario";
    if (this.isHoje(dia)) diaElement.classList.add("hoje");

    const numeroDia = document.createElement("div");
    numeroDia.className = "numero-dia";
    numeroDia.textContent = dia;
    diaElement.appendChild(numeroDia);

    const consertosDoDia = this.estado.consertosDoMes.filter((c) => {
      const diaDoConserto = parseInt(c.data.split("/")[0], 10);
      return diaDoConserto === dia;
    });

    if (consertosDoDia.length > 0) {
      const containerConsertos = document.createElement("div");
      containerConsertos.className = "consertos-dia";

      consertosDoDia.slice(0, 2).forEach((conserto) => {
        containerConsertos.appendChild(this.criarCardConserto(conserto));
      });

      if (consertosDoDia.length > 2) {
        const contador = document.createElement("div");
        contador.className = "contador-consertos";
        contador.textContent = `+${consertosDoDia.length - 2} mais`;
        containerConsertos.appendChild(contador);
      }

      diaElement.appendChild(containerConsertos);
      diaElement.addEventListener("click", () =>
        this.mostrarDetalhesDia(dia, consertosDoDia)
      );
    }
    return diaElement;
  }

  isFinalizado(conserto) {
    if (!conserto || !conserto.status) return false;
    const status = conserto.status.toLowerCase();
    return (
      status.includes("concluído") ||
      status.includes("concluido") ||
      status.includes("entregue") ||
      status.includes("retirado")
    );
  }

  criarCardConserto(conserto) {
    const card = document.createElement("div");
    const finalizado = this.isFinalizado(conserto);
    card.className = `card-conserto ${conserto.tipo} ${
      finalizado ? "entregue" : ""
    }`;

    const nome = conserto.nome || "Cliente";
    card.innerHTML = `
        <span class="numero-ordem">#${conserto.ordem || "N/A"}</span>
        <span class="nome-cliente" title="${nome}">${
      nome.length > 10 ? nome.substring(0, 9) + "..." : nome
    }</span>
    `;
    return card;
  }

  mostrarDetalhesDia(dia, consertos) {
    this.dom.modal.titulo.textContent = `Detalhes do dia ${dia}`;
    this.dom.modal.lista.innerHTML = consertos
      .map(
        (c) => `
        <div class="card-conserto ${c.tipo} ${
          this.isFinalizado(c) ? "entregue" : ""
        }">
          <span class="numero-ordem">#${c.ordem || "N/A"}</span>
          <span class="nome-cliente">${c.nome || "Cliente"}</span>
          <span>${c.descricao || ""}</span>
        </div>
      `
      )
      .join("");

    this.dom.modal.container.style.display = "block";
  }

  fecharModal() {
    this.dom.modal.container.style.display = "none";
  }

  obterNomeMes(mes) {
    const nomes = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro",
    ];
    return nomes[mes] || "";
  }

  isHoje(dia) {
    const hoje = new Date();
    return (
      dia === hoje.getDate() &&
      this.mesAtual === hoje.getMonth() &&
      this.anoAtual === hoje.getFullYear()
    );
  }

  atualizarResumo() {
    const total = this.estado.consertosDoMes.length;
    const relogios = this.estado.consertosDoMes.filter(
      (c) => c.tipo === "relogio"
    ).length;
    const joias = this.estado.consertosDoMes.filter(
      (c) => c.tipo === "joia"
    ).length;
    const entregues = this.estado.consertosDoMes.filter((c) =>
      this.isFinalizado(c)
    ).length;
    const pendentes = total - entregues;
    const valor = this.estado.consertosDoMes.reduce(
      (acc, c) => acc + (parseFloat(c.valor) || 0),
      0
    );

    this.dom.resumo.total.textContent = total;
    this.dom.resumo.relogios.textContent = relogios;
    this.dom.resumo.joias.textContent = joias;
    this.dom.resumo.entregues.textContent = entregues;
    this.dom.resumo.pendentes.textContent = pendentes;
    this.dom.resumo.valor.textContent =
      "R$ " + valor.toFixed(2).replace(".", ",");
  }

  mostrarLoading(mostrar) {
    this.dom.loading.style.display = mostrar ? "flex" : "none";
  }
}
