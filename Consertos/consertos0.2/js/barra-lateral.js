/**
 * Gera e controla a barra lateral dinâmica
 */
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

  document.body.insertAdjacentHTML("afterbegin", barraLateralHTML);

  const elementos = {
    barraLateral: document.querySelector(".barra-lateral"),
    alternar: document.querySelector(".alternar"),
    home: document.querySelector(".home"),
  };

  const alternarBarraLateral = () => {
    elementos.barraLateral.classList.toggle("fechado");
    ajustarLayoutPagina();
  };

  const ajustarLayoutPagina = () => {
    const estaFechada = elementos.barraLateral.classList.contains("fechado");
    elementos.home.classList.toggle("barra-lateral-fechada", estaFechada);
  };

  elementos.alternar.addEventListener("click", alternarBarraLateral);

  document.querySelector(".caixa-pesquisa").addEventListener("click", () => {
    elementos.barraLateral.classList.remove("fechado");
    ajustarLayoutPagina();
  });

  ajustarLayoutPagina();
}

document.addEventListener("DOMContentLoaded", inicializarBarraLateral);
