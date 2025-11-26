    <main class="conteudo-principal">
      <section class="hero">
        <div class="splide" id="hero-carousel">
          <div class="splide__track">
            <ul class="splide__list">
              <!-- Slide 1 - Centralizado -->
              <li class="splide__slide">
                <div class="hero-slide">
                  <img
                    src="assets/img/banner.jpg"
                    alt="Missaglia Presentes"
                    class="hero-banner desktop"
                  />
                  <img
                    src="assets/img/banner-mobile.jpg"
                    alt="Missaglia Presentes"
                    class="hero-banner mobile"
                  />
                  <div class="hero-conteudo">
                    <h2>
                      Bem-vindos à
                      <span class="quebra-linha">Missaglia Presentes</span>
                    </h2>
                    <p>Descubra nossa coleção de produtos sofisticados</p>
                  </div>
                </div>
              </li>

              <!-- Slide 2 - Alianças (Esquerda) -->
              <li class="splide__slide">
                <div class="hero-slide">
                  <img
                    src="assets/img/banner.jpg"
                    alt="Alianças"
                    class="hero-banner desktop"
                  />
                  <img
                    src="assets/img/banner-mobile.jpg"
                    alt="Alianças"
                    class="hero-banner mobile"
                  />
                  <div class="hero-conteudo slide-esquerda">
                    <h2>Alianças que celebram o amor</h2>
                    <p>
                      Descubra nossos modelos de alianças em ouro, prata e
                      semi-joia, com acabamento artesanal e design atemporal.
                    </p>
                    <a href="aliancas.html" class="hero-btn">Ver Alianças</a>
                  </div>
                </div>
              </li>

              <!-- Slide 3 - Relógios de Pulso (Esquerda) -->
              <li class="splide__slide">
                <div class="hero-slide">
                  <img
                    src="assets/img/banner.jpg"
                    alt="Relógios de Pulso"
                    class="hero-banner desktop"
                  />
                  <img
                    src="assets/img/banner-mobile.jpg"
                    alt="Relógios de Pulso"
                    class="hero-banner mobile"
                  />
                  <div class="hero-conteudo slide-esquerda">
                    <h2>Relógios de Pulso Elegantes</h2>
                    <p>
                      Coleções das marcas Champion, Condor e Mormaii, com
                      estilo, durabilidade e precisão para o seu dia a dia.
                    </p>
                    <a href="relogios.html" class="hero-btn">Ver Relógios</a>
                  </div>
                </div>
              </li>

              <!-- Slide 4 - Relógios de Parede (Esquerda) -->
              <li class="splide__slide">
                <div class="hero-slide">
                  <img
                    src="assets/img/banner.jpg"
                    alt="Relógios de Parede"
                    class="hero-banner desktop"
                  />
                  <img
                    src="assets/img/banner-mobile.jpg"
                    alt="Relógios de Parede"
                    class="hero-banner mobile"
                  />
                  <div class="hero-conteudo slide-esquerda">
                    <h2>Relógios de Parede Modernos</h2>
                    <p>
                      Modelos elegantes que unem funcionalidade e decoração para
                      o seu ambiente.
                    </p>
                    <a href="relogios-parede.html" class="hero-btn"
                      >Ver Modelos</a
                    >
                  </div>
                </div>
              </li>

              <!-- Slide 5 - Despertadores (Esquerda) -->
              <li class="splide__slide">
                <div class="hero-slide">
                  <img
                    src="assets/img/banner.jpg"
                    alt="Despertadores"
                    class="hero-banner desktop"
                  />
                  <img
                    src="assets/img/banner-mobile.jpg"
                    alt="Despertadores"
                    class="hero-banner mobile"
                  />
                  <div class="hero-conteudo slide-esquerda">
                    <h2>Elegância e Pontualidade</h2>
                    <p>
                      Desperte com estilo! Modelos silenciosos e modernos para
                      começar bem o seu dia.
                    </p>
                    <a href="despertadores.html" class="hero-btn"
                      >Ver Despertadores</a
                    >
                  </div>
                </div>
              </li>
            </ul>
          </div>

          <!-- Paginação Retangular -->
          <div class="splide__pagination custom-pagination"></div>
        </div>
      </section>
    </main>

    // carousel.js - Versão mínima e funcional
document.addEventListener("DOMContentLoaded", function () {
  // Configuração básica do Splide
  new Splide("#hero-carousel", {
    type: "fade",
    rewind: true,
    autoplay: true,
    interval: 5000,
    speed: 1000,
    pauseOnHover: true,
    pauseOnFocus: true,
    pagination: true,
    arrows: false,
    classes: {
      pagination: "splide__pagination custom-pagination",
    },
  }).mount();
});

/* ================================================================================= */
/* ===== HERO COM ESTILO ESPECÍFICO ===== */
.hero {
  position: relative;
  height: clamp(50vh, 65vh, 70vh);
  min-height: 300px;
  max-height: 500px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  overflow: hidden;
  box-shadow: var(--sombra-hover);
}

/* Overlay gradiente */
.hero::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to right, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0.3));
  z-index: 1;
}

.hero-slide {
  position: relative;
  width: 100%;
  height: 100%;
}

.hero-banner {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right;
  z-index: 0;
}

/* Imagem específica para desktop */
.hero-banner.desktop {
  display: block;
}

.hero-banner.mobile {
  display: none;
}

.hero-conteudo {
  position: relative;
  z-index: 2;
  max-width: min(1200px, 90vw);
  padding: 0 var(--espacamento-md);
  color: var(--branco-primario);
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  gap: var(--espacamento-md);
  align-items: center;
  text-align: center;
  height: 100%;
  justify-content: center;
}

/* Conteúdo alinhado à esquerda */
.hero-conteudo.slide-esquerda {
  align-items: flex-start;
  text-align: left;
  margin-left: 10%;
}

.hero h2 {
  font-family: var(--fonte-display);
  font-size: var(--texto-hero);
  color: var(--branco-primario);
  font-weight: var(--peso-normal);
  margin-bottom: 0;
  line-height: 1.1;
  letter-spacing: 1px;
}

.hero p {
  font-family: var(--fonte-corpo);
  font-size: clamp(1rem, 2.5vw, 1.4rem);
  color: var(--branco-primario);
  font-weight: var(--peso-leve);
  line-height: 1.4;
  max-width: 800px;
  margin: 0 auto;
  letter-spacing: 0.5px;
}

.hero-conteudo.slide-esquerda p {
  margin: 0;
  max-width: 600px;
}

/* Botão estilo específico */
.hero-btn {
  display: inline-block;
  padding: 12px 36px;
  background: var(--preto-primario);
  color: var(--branco-primario);
  border: 2px solid var(--branco-primario);
  border-radius: 36px;
  text-decoration: none;
  font-family: var(--fonte-ui);
  font-weight: var(--peso-medio);
  font-size: var(--texto-base);
  transition: var(--transicao);
  margin-top: var(--espacamento-sm);
}

.hero-btn:hover {
  background: var(--branco-primario);
  color: var(--preto-primario);
  transform: translateY(-2px);
}

/* Quebra de linha específica para mobile */
.quebra-linha {
  display: inline-block;
}

/* Paginação Retangular Personalizada */
.custom-pagination {
  bottom: 2rem;
  gap: 8px;
}

.custom-pagination .splide__pagination__page {
  width: 30px;
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.5);
  border: none;
  transition: var(--transicao);
  opacity: 0.7;
}

.custom-pagination .splide__pagination__page:hover {
  opacity: 1;
  transform: scale(1.1);
}

.custom-pagination .splide__pagination__page.is-active {
  background: var(--destaque-ouro);
  opacity: 1;
  transform: scale(1.2);
}

/* ===== MOBILE STYLES ===== */
@media (max-width: 767px) {
  .hero {
    height: clamp(40vh, 50vh, 60vh);
    min-height: 250px;
    max-height: 400px;
    margin-top: calc(var(--altura-navbar-mobile));
  }

  /* Troca a imagem no mobile */
  .hero-banner.desktop {
    display: none;
  }

  .hero-banner.mobile {
    display: block;
    object-position: center;
  }

  /* Ajustes adicionais para o conteúdo no mobile */
  .hero-conteudo {
    padding: 0 var(--espacamento-sm);
    gap: var(--espacamento-sm);
  }

  .hero-conteudo.slide-esquerda {
    margin-left: 5%;
    align-items: center;
    text-align: center;
  }

  .hero h2 {
    font-size: clamp(1.8rem, 5vw, 3rem);
  }

  .hero p {
    font-size: clamp(0.9rem, 2vw, 1.2rem);
  }

  .quebra-linha {
    display: block;
    margin-top: 0.5rem;
  }

  /* Paginação mobile */
  .custom-pagination {
    bottom: 1rem;
  }

  .custom-pagination .splide__pagination__page {
    width: 25px;
    height: 5px;
  }
}

/* ===== MOBILE PEQUENO (até 480px) ===== */
@media (max-width: 480px) {
  .hero {
    height: 50vh;
    min-height: 220px;
    max-height: 350px;
  }

  .hero-conteudo {
    gap: var(--espacamento-xs);
  }

  .hero h2 {
    font-size: clamp(2rem, 4.5vw, 2.5rem);
    margin-bottom: 1rem;
  }

  .hero p {
    font-size: clamp(1rem, 1.8vw, 1.1rem);
  }
}
