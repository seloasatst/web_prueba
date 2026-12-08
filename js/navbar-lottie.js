(function () {
  'use strict';

  let lottieLibraryPromise;

  function loadLottieLibrary() {
    if (window.lottie) return Promise.resolve(window.lottie);
    if (lottieLibraryPromise) return lottieLibraryPromise;

    lottieLibraryPromise = new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js';
      script.onload = function () {
        if (window.lottie) {
          resolve(window.lottie);
        } else {
          reject(new Error('La librería Lottie no se inicializó.'));
        }
      };
      script.onerror = function () {
        reject(new Error('No se pudo descargar la librería Lottie.'));
      };
      document.head.appendChild(script);
    });

    return lottieLibraryPromise;
  }

  async function initNavbarLottie(navbar) {
    const container = navbar.querySelector('#navbarLottieAnimation');
    if (!container) return;

    try {
      const apiUrl = new URL('php/navbar_lottie_api.php?active=1', document.baseURI);
      const response = await fetch(apiUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('El servidor respondió ' + response.status + ' al consultar la animación.');
      }

      const data = await response.json();
      const settings = data && data.success ? data.settings : null;
      if (!settings || !settings.active || !settings.animation_url) return;

      const animationUrl = new URL(settings.animation_url);
      if (animationUrl.protocol !== 'https:') {
        throw new Error('La URL de la animación debe usar HTTPS.');
      }

      const size = Number(settings.size);
      container.style.setProperty('--navbar-lottie-size', (Number.isFinite(size) ? size : 56) + 'px');
      container.classList.remove('d-none');
      const lottie = await loadLottieLibrary();
      const animation = lottie.loadAnimation({
        container: container,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: animationUrl.href
      });
      animation.addEventListener('data_failed', function () {
        console.error('No se pudo leer el JSON de la animación Lottie configurada.');
        container.classList.add('d-none');
      });
    } catch (error) {
      console.error('No se pudo mostrar la animación Lottie del navbar:', error);
      container.classList.add('d-none');
    }
  }

  window.initNavbarLottie = initNavbarLottie;
})();
