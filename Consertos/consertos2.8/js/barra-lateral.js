// barra-lateral.js: Injeta o HTML da barra lateral no DOM e gerencia a funcionalidade de alternar entre os estados aberto e fechado, ajustando o layout da página.

function inicializarBarraLateral() {
  const barraLateralHTML = `
    <nav class="barra-lateral fechado">
      <header>
        <div class="imagem-texto">
          <span class="imagem">
            <img src="img/logo.png" alt="Logo da Missaglia Presentes">
          </span>
          <div class="texto logo-texto">
            <span class="nome">Missaglia</span>
            <span class="profissao">Consertos Web</span>
          </div>
        </div>
        <i class='bx bx-chevron-right alternar'></i>
      </header>

      <div class="menu-barra">
        <div class="menu">
          <li class="caixa-pesquisa">
            <i class='bx bx-search icone'></i>
            <input type="text" placeholder="Pesquisar...">
          </li>

          <ul class="links-menu">
            <li class="link-navegacao">
              <a href="index.html">
                <i class='bx bx-plus-circle icone'></i>
                <span class="texto texto-navegacao">Cadastrar</span>
              </a>
            </li>
            <li class="link-navegacao">
              <a href="servicos.html">
                <i class='bx bx-show-alt icone'></i>
                <span class="texto texto-navegacao">Visualizar</span>
              </a>
            </li>
            <li class="link-navegacao">
              <a href="servicos.html?filtro=relogio">
                <i class='bx bx-time icone'></i>
                <span class="texto texto-navegacao">Relógios</span>
              </a>
            </li>
            <li class="link-navegacao">
              <a href="servicos.html?filtro=joia">
                <i class='bx bx-diamond icone'></i>
                <span class="texto texto-navegacao">Jóias</span>
              </a>
            </li>
            <li class="link-navegacao">
              <a href="calendario.html">
                <i class='bx bx-calendar icone'></i>
                <span class="texto texto-navegacao">Calendário</span>
              </a>
            </li>
            <li class="link-navegacao">
              <a href="configuracoes.html">
                <i class='bx bx-cog icone'></i>
                <span class="texto texto-navegacao">Configurações</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `;

  // Injeta a barra lateral no início do body
  document.body.insertAdjacentHTML("afterbegin", barraLateralHTML);

  // Referências aos elementos
  const barraLateral = document.querySelector(".barra-lateral");
  const alternar = document.querySelector(".alternar");
  const home = document.querySelector(".home");
  const caixaPesquisa = document.querySelector(".caixa-pesquisa");

  /**
   * Alterna estado da barra lateral (aberta/fechada)
   */
  function alternarBarraLateral() {
    barraLateral.classList.toggle("fechado");
    ajustarLayoutPagina();
  }

  /**
   * Ajusta layout da página baseado no estado da barra
   */
  function ajustarLayoutPagina() {
    const estaFechada = barraLateral.classList.contains("fechado");
    home.classList.toggle("barra-lateral-fechada", estaFechada);
  }

  // Evento do botão alternar
  alternar.addEventListener("click", alternarBarraLateral);

  // Clicar na caixa de pesquisa abre a barra
  caixaPesquisa.addEventListener("click", () => {
    barraLateral.classList.remove("fechado");
    ajustarLayoutPagina();
  });

  // Ajusta layout inicial
  ajustarLayoutPagina();
}

// Inicializa quando DOM estiver pronto
document.addEventListener("DOMContentLoaded", inicializarBarraLateral);
