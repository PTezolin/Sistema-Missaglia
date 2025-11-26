/**
 * device-detector.js - Utilitário para detectar tipo de dispositivo
 * Versão 1.0
 */

class DeviceDetector {
  constructor() {
    this.isMobile = this.detectMobile();
    this.isTablet = this.detectTablet();
    this.isDesktop = !this.isMobile && !this.isTablet;

    console.log(`📱 Dispositivo detectado: ${this.getDeviceType()}`);
  }

  /**
   * Detecta se é dispositivo móvel
   */
  detectMobile() {
    // Verifica user agent
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;

    // Verifica padrões mobile
    const mobileRegex =
      /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i;

    // Verifica touch e tamanho de tela
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth <= 768;

    return mobileRegex.test(userAgent) || (isTouchDevice && isSmallScreen);
  }

  /**
   * Detecta se é tablet
   */
  detectTablet() {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;

    // Tablets normalmente têm iPad no nome ou Android com tela grande
    const isIPad = /iPad/i.test(userAgent);
    const isAndroidTablet =
      /Android/i.test(userAgent) && !/Mobile/i.test(userAgent);

    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const isMediumScreen = window.innerWidth > 768 && window.innerWidth <= 1024;

    return isIPad || isAndroidTablet || (isTouchDevice && isMediumScreen);
  }

  /**
   * Retorna o tipo de dispositivo como string
   */
  getDeviceType() {
    if (this.isMobile) return "mobile";
    if (this.isTablet) return "tablet";
    return "desktop";
  }

  /**
   * Verifica se pode imprimir (apenas desktop)
   */
  podeImprimir() {
    return this.isDesktop;
  }

  /**
   * Atualiza detecção em tempo real (útil para rotação de tela)
   */
  atualizarDeteccao() {
    this.isMobile = this.detectMobile();
    this.isTablet = this.detectTablet();
    this.isDesktop = !this.isMobile && !this.isTablet;

    console.log(`📱 Dispositivo atualizado: ${this.getDeviceType()}`);

    // Dispara evento personalizado
    document.dispatchEvent(
      new CustomEvent("deviceTypeChanged", {
        detail: {
          type: this.getDeviceType(),
          canPrint: this.podeImprimir(),
        },
      })
    );
  }
}

// Instância global
window.deviceDetector = new DeviceDetector();

// Listener para redimensionamento (debounced)
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    window.deviceDetector.atualizarDeteccao();
  }, 250);
});

// Listener para mudança de orientação
window.addEventListener("orientationchange", () => {
  setTimeout(() => {
    window.deviceDetector.atualizarDeteccao();
  }, 100);
});

console.log("✅ DeviceDetector inicializado");
