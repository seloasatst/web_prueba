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

      const animationResponse = await fetch(animationUrl.href, { mode: 'cors' });
      if (!animationResponse.ok) {
        throw new Error('El servidor de Lottie respondió ' + animationResponse.status + '.');
      }
      const animationData = await animationResponse.json();
      const animationBaseUrl = new URL('.', animationUrl.href).href;
      const tileSize = Math.max(40, Math.min(160, Number(settings.size) || 80));
      container.classList.remove('d-none');
      const lottie = await loadLottieLibrary();

      function renderAnimationTiles() {
        container.querySelectorAll('.navbar-lottie-tile').forEach(function (tile) {
          if (tile.animationInstance) tile.animationInstance.destroy();
        });
        container.textContent = '';

        const navWidth = Math.max(navbar.getBoundingClientRect().width, 1);
        const navHeight = Math.max(navbar.getBoundingClientRect().height, 1);
        const tileCount = Math.max(1, Math.ceil(navWidth / tileSize));
        const tileHeight = Math.min(navHeight, tileSize);
        container.style.gridTemplateColumns = 'repeat(' + tileCount + ', minmax(0, 1fr))';

        for (let index = 0; index < tileCount; index += 1) {
          const tile = document.createElement('div');
          tile.className = 'navbar-lottie-tile';
          tile.style.height = tileHeight + 'px';
          container.appendChild(tile);

          const animation = lottie.loadAnimation({
            container: tile,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: JSON.parse(JSON.stringify(animationData)),
            assetsPath: animationBaseUrl,
            rendererSettings: {
              preserveAspectRatio: 'xMidYMid meet'
            }
          });
          tile.animationInstance = animation;
          animation.addEventListener('data_failed', function () {
            tile.remove();
            if (!container.querySelector('.navbar-lottie-tile')) {
              console.error('No se pudo mostrar la animación Lottie configurada.');
              container.classList.add('d-none');
            }
          });
        }
      }

      renderAnimationTiles();
      let resizeTimer;
      window.addEventListener('resize', function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(renderAnimationTiles, 150);
      });
    } catch (error) {
      console.error('No se pudo mostrar la animación Lottie del navbar:', error);
      container.classList.add('d-none');
    }
  }

  window.initNavbarLottie = initNavbarLottie;
})();
