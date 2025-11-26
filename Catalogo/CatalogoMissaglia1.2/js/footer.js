// footer.js - Footer dinâmico para Missaglia Presentes
// Versão: 1.3.0 - Adicionada coluna de Relógios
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

          <!-- Coluna 2: Navegação (oculta em mobile) -->
          <div class="footer-coluna footer-navegacao">
            <h3 class="footer-titulo">Menu</h3>
            <ul class="footer-links">
              <li><a href="ouro.html">Ouro</a></li>
              <li><a href="semi-joia.html">Semi-joia</a></li>
              <li><a href="prata.html">Prata</a></li>
              <li><a href="relogios.html">Relógios</a></li>
              <li><a href="relogio-parede.html">Despertadores e Relógios de Parede</a></li>
            </ul>
          </div>

          <!-- Coluna 4: Contato -->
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
