// footer.js - Footer dinâmico para Missaglia Presentes
// Versão: 2.1.0 - Categorias em duas colunas
// Autor: Missaglia Presentes

document.addEventListener("DOMContentLoaded", function () {
  // Criar a estrutura do footer
  const footerHTML = `
    <footer class="footer-missaglia">
      <div class="container">
        <div class="footer-conteudo">
          <!-- Coluna 1: Logo e descrição -->
          <div class="footer-coluna footer-coluna-logo">
            <div class="footer-logo">
              <h2>Missaglia</h2>
            </div>
            <p class="footer-descricao">
              Tradição e excelência em ourivesaria desde 1949. Peças únicas com a qualidade que só a Missaglia oferece.
            </p>
          </div>

          <!-- Coluna 2: Categorias em duas colunas -->
          <div class="footer-coluna footer-navegacao">
            <h3 class="footer-titulo">Categorias</h3>
            <ul class="footer-links-grid">
              <li><a href="aliancas.html">Alianças</a></li>
              <li><a href="aneis.html">Anéis</a></li>
              <li><a href="brincos.html">Brincos</a></li>
              <li><a href="correntes.html">Correntes</a></li>
              <li><a href="pingentes.html">Pingentes</a></li>
              <li><a href="relogios.html">Relógios</a></li>
              <li><a href="acessorios.html">Acessórios</a></li>
            </ul>
          </div>

          <!-- Coluna 3: Contato -->
          <div class="footer-coluna">
            <h3 class="footer-titulo">Contato</h3>
            <div class="footer-contato">
              <div class="contato-item">
                <i class="fas fa-map-marker-alt"></i>
                <p>Rua General Osório, 1163 - Centro, Campinas - SP</p>
              </div>
              <div class="contato-item">
                <i class="fas fa-phone"></i>
                <p>(19) 3231-8647</p>
              </div>
              <div class="contato-item">
                <i class="fab fa-whatsapp"></i>
                <p>(19) 99333-8368</p>
              </div>
              <div class="contato-item">
                <i class="fab fa-instagram"></i>
                <p>@missagliapresentes</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Rodapé inferior -->
        <div class="footer-rodape">
          <p>© 2025 Missaglia Presentes - Todos os direitos reservados</p>
        </div>
      </div>
    </footer>
  `;

  // Inserir o footer no final do body
  document.body.insertAdjacentHTML("beforeend", footerHTML);

  console.log("Footer Missaglia carregado com sucesso!");
});
