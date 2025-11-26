// ============================================
// DETECTOR DE DISPOSITIVO
// ============================================
// Detecta se o usuário está em mobile ou desktop
// para controlar o fluxo de impressão

class DeviceDetector {
  constructor() {
    this.isMobile = this.detectMobile();
    this.isDesktop = !this.isMobile;

    console.log(
      `📱 Dispositivo detectado: ${this.isMobile ? "Mobile" : "Desktop"}`
    );
  }

  detectMobile() {
    // Verifica por múltiplos fatores para garantir detecção precisa
    const userAgent = navigator.userAgent.toLowerCase();
    const isMobileUA =
      /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
        userAgent
      );
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth <= 768;

    // É considerado mobile se tiver user agent mobile E (touch ou tela pequena)
    return isMobileUA && (isTouchDevice || isSmallScreen);
  }

  isMobileDevice() {
    return this.isMobile;
  }

  isDesktopDevice() {
    return this.isDesktop;
  }
}

// Instância global
window.deviceDetector = new DeviceDetector();
