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
      if (!settings || !settings.active) return;

      const animationDataCache = new Map();
      const animationRetryCounts = new Map();
      let currentAnimationUrl = '';
      let currentAnimationData = null;
      let currentAnimations = [];
      let stateRequestId = 0;
      let requestedScrollState = null;
      let resizeTimer;
      let animationRetryTimer;
      const lottie = await loadLottieLibrary();

      function clearAnimationTiles() {
        currentAnimations.forEach(function (animation) {
          animation.destroy();
        });
        currentAnimations = [];
        container.textContent = '';
      }

      function scheduleAnimationRetry(urlValue) {
        const retryCount = animationRetryCounts.get(urlValue) || 0;
        if (retryCount >= 2) return;

        animationRetryCounts.set(urlValue, retryCount + 1);
        requestedScrollState = null;
        window.clearTimeout(animationRetryTimer);
        animationRetryTimer = window.setTimeout(function () {
          applyAnimationForScrollState().catch(function (error) {
            console.error('No se pudo reintentar la animación del navbar:', error);
          });
        }, 350);
      }

      async function getAnimationData(urlValue) {
        const animationUrl = new URL(urlValue);
        if (animationUrl.protocol !== 'https:') {
          throw new Error('La URL de la animación debe usar HTTPS.');
        }

        if (animationDataCache.has(animationUrl.href)) {
          return animationDataCache.get(animationUrl.href);
        }

        const animationResponse = await fetch(animationUrl.href, { mode: 'cors' });
        if (!animationResponse.ok) {
          throw new Error('El servidor de Lottie respondió ' + animationResponse.status + '.');
        }
        const animationData = await animationResponse.json();
        if (!animationData || typeof animationData !== 'object') {
          throw new Error('El archivo de animación Lottie no contiene JSON válido.');
        }

        const animationConfig = {
          data: animationData,
          assetsPath: new URL('.', animationUrl.href).href
        };
        animationDataCache.set(animationUrl.href, animationConfig);
        return animationConfig;
      }

      function renderAnimationTiles() {
        if (!currentAnimationData) return;

        clearAnimationTiles();

        const navWidth = Math.max(navbar.getBoundingClientRect().width, 1);
        const navHeight = Math.max(navbar.getBoundingClientRect().height, 1);
        const animationWidth = Number(currentAnimationData.data.w);
        const animationHeight = Number(currentAnimationData.data.h);
        const aspectRatio = animationWidth > 0 && animationHeight > 0
          ? animationWidth / animationHeight
          : 1;
        const naturalTileWidth = navHeight * aspectRatio;
        const tileCount = Math.max(1, Math.floor(navWidth / naturalTileWidth));
        container.style.gridTemplateColumns = 'repeat(' + tileCount + ', minmax(0, 1fr))';

        for (let index = 0; index < tileCount; index += 1) {
          const tile = document.createElement('div');
          tile.className = 'navbar-lottie-tile';
          tile.style.height = navHeight + 'px';
          container.appendChild(tile);

          const animation = lottie.loadAnimation({
            container: tile,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: JSON.parse(JSON.stringify(currentAnimationData.data)),
            assetsPath: currentAnimationData.assetsPath,
            rendererSettings: {
              preserveAspectRatio: 'xMidYMid meet'
            }
          });
          currentAnimations.push(animation);
          animation.addEventListener('data_failed', function () {
            const animationIndex = currentAnimations.indexOf(animation);
            if (animationIndex === -1) return;

            currentAnimations.splice(animationIndex, 1);
            animation.destroy();
            tile.remove();
            if (!container.querySelector('.navbar-lottie-tile')) {
              console.error('No se pudo mostrar la animación Lottie configurada.');
              container.classList.add('d-none');
              const failedUrl = currentAnimationUrl;
              currentAnimationUrl = '';
              currentAnimationData = null;
              scheduleAnimationRetry(failedUrl);
            }
          });
        }
      }

      async function applyAnimationForScrollState() {
        const isScrolled = window.scrollY > 45;
        const scrollState = isScrolled ? 'scrolled' : 'top';
        if (scrollState === requestedScrollState) return;
        requestedScrollState = scrollState;

        const urlValue = isScrolled
          ? settings.animation_url_scrolled
          : settings.animation_url_top;
        const requestId = ++stateRequestId;

        if (!urlValue) {
          currentAnimationUrl = '';
          currentAnimationData = null;
          clearAnimationTiles();
          container.classList.add('d-none');
          return;
        }

        if (urlValue === currentAnimationUrl && currentAnimationData) return;

        let animationConfig;
        try {
          animationConfig = await getAnimationData(urlValue);
        } catch (error) {
          if (requestId === stateRequestId) {
            currentAnimationUrl = '';
            currentAnimationData = null;
            clearAnimationTiles();
            container.classList.add('d-none');
            requestedScrollState = null;
            scheduleAnimationRetry(urlValue);
          }
          throw error;
        }
        if (requestId !== stateRequestId) return;

        currentAnimationUrl = urlValue;
        currentAnimationData = animationConfig;
        container.classList.remove('d-none');
        renderAnimationTiles();
      }

      function scheduleAnimationRender() {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(renderAnimationTiles, 150);
      }

      function syncScrollState() {
        applyAnimationForScrollState().catch(function (error) {
          console.error('No se pudo actualizar la animación del navbar al desplazarse:', error);
        });
      }

      function scheduleScrollStateSync() {
        window.requestAnimationFrame(syncScrollState);
      }

      window.addEventListener('scroll', syncScrollState, { passive: true });
      window.addEventListener('pageshow', scheduleScrollStateSync);
      window.addEventListener('load', scheduleScrollStateSync);

      await applyAnimationForScrollState();
      scheduleScrollStateSync();
      window.setTimeout(syncScrollState, 300);
      window.addEventListener('resize', function () {
        scheduleAnimationRender();
      });
      if ('ResizeObserver' in window) {
        const navbarObserver = new ResizeObserver(scheduleAnimationRender);
        navbarObserver.observe(navbar);
      }
    } catch (error) {
      console.error('No se pudo mostrar la animación Lottie del navbar:', error);
      container.classList.add('d-none');
    }
  }

  window.initNavbarLottie = initNavbarLottie;
})();
