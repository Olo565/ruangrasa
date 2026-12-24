(() => {
    let activeHost = null;
    let stop = null;

    const unmount = () => {
        stop?.();
        stop = null;
        activeHost = null;
    };

    const mountCurrent = () => {
        const host = document.getElementById('rr-season');
        if (!host) {
            unmount();
            return;
        }
        if (host === activeHost && host.querySelector('.rr-scene:not(.out)')) return;
        unmount();
        if (!window.RR || typeof window.RR.mount !== 'function') return;

        try {
            document.body.dataset.seasonalTheme = host.dataset.theme || 'normal';
            host.replaceChildren();
            stop = window.RR.mount(host);
            activeHost = host;
        } catch (error) {
            host.innerHTML = '<section class="rr-seasonal-fallback"><h2>Ruang untuk bernapas</h2><p>Ruang untuk mengenali dan memahami perasaanmu.</p></section>';
            console.warn('Suasana musiman tidak dapat dimuat.', error);
        }
    };

    window.addEventListener('rr:before-navigate', unmount);
    window.addEventListener('rr:page-loaded', mountCurrent);
    window.addEventListener('pageshow', mountCurrent);
    window.addEventListener('pagehide', unmount);
    mountCurrent();
})();
