globalThis.RR = {
    uid: 0,

    render(el, options = {}) {
        this.destroy(el, true);
        const id = options.id || 'normal';
        const theme = globalThis.RR_THEMES?.[id];
        const view = options.view || 'page';
        const phase = options.phase || 'everyday';
        const lang = options.lang || 'id';
        const english = lang === 'en';
        const landing = view === 'home';
        const home = landing || view === 'dashboard';
        const width = Math.max(320, el.clientWidth || innerWidth);
        const compactHeight = view === 'game' ? (width < 576 ? 92 : 112) : (width < 576 ? 118 : width < 992 ? 142 : 164);
        const height = landing
            ? (width < 576 ? 390 : width < 992 ? 450 : 520)
            : view === 'dashboard'
                ? (width < 576 ? 278 : width < 992 ? 320 : 352)
                : view === 'auth'
                    ? (width < 576 ? 184 : 214)
                    : compactHeight;
        const artWidth = theme?.fixedViewBox ? 1200 : (width < 576 ? 720 : 1440);
        const artHeight = theme?.fixedViewBox ? 480 : height;
        const uid = `rr${++this.uid}-`;
        let seed = 71;
        const random = () => (seed = seed * 48271 % 2147483647) / 2147483647;

        let heading = theme?.[english ? 'en' : 'id']?.[0] || (english ? 'A little room to breathe' : 'Ruang untuk bernapas');
        let copy = theme?.[english ? 'en' : 'id']?.[1] || (english ? 'A calm place to notice what is here.' : 'Ruang tenang untuk mengenali perasaan.');
        let note = options.label || '';
        if (theme && phase === 'preparation') note = english ? 'A gentle approach' : 'Menjelang perayaan';
        if (theme && phase === 'transition') note = english ? 'A little warmth remains' : 'Masih terasa hangatnya';
        if (options.status === 'provisional' && home) note += note ? ' · Jadwal sementara' : 'Jadwal sementara';

        const scene = document.createElement('section');
        scene.className = `rr-scene rr-${theme ? id : 'normal'} v-${view} ph-${phase}${landing ? ' rr-hero rr-hero-landing' : view === 'dashboard' ? ' rr-hero rr-hero-dashboard' : ' rr-context'}`;
        scene.style.setProperty('--scene-height', `${height}px`);
        scene.setAttribute('aria-label', `${options.label || heading} — RuangRasa`);

        let illustration = '';
        if (theme?.art) {
            illustration = theme.art(artWidth, artHeight, random)
                .replace(/id="([^"]+)"/g, `id="${uid}$1"`)
                .replace(/url\(#([^\)]+)\)/g, `url(#${uid}$1)`)
                .replace(/href="#([^"]+)"/g, `href="#${uid}$1"`);
        }
        const svg = illustration
            ? `<svg class="rr-art" viewBox="0 0 ${artWidth} ${artHeight}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${illustration}</svg>`
            : '';
        const shouldShowCopy = home || view === 'page' || view === 'exploration';
        scene.innerHTML = `${svg}<div class="rr-copy${shouldShowCopy ? '' : ' rr-copy-quiet'}">${note ? `<span class="rr-eyebrow">${note}</span>` : ''}<h2>${heading}</h2>${shouldShowCopy ? `<p>${copy}</p>` : ''}</div><span class="rr-scene-glow" aria-hidden="true"></span>`;

        el.classList.add('rr');
        const previous = [...el.children];
        previous.forEach((node) => node.classList.add('out'));
        el.append(scene);
        const removePrevious = setTimeout(() => previous.forEach((node) => node.remove()), 500);
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const pointerMove = (event) => {
            if (reduced || width < 768) return;
            const bounds = el.getBoundingClientRect();
            el.style.setProperty('--pointer-x', `${(event.clientX - bounds.left) / bounds.width - .5}`);
            el.style.setProperty('--pointer-y', `${(event.clientY - bounds.top) / bounds.height - .5}`);
        };
        el.addEventListener('pointermove', pointerMove, { passive: true });

        let visibilityObserver = null;
        if ('IntersectionObserver' in window) {
            visibilityObserver = new IntersectionObserver((entries) => {
                for (const entry of entries) scene.classList.toggle('is-in-view', entry.isIntersecting);
            }, { threshold: 0.08 });
            visibilityObserver.observe(scene);
        } else {
            scene.classList.add('is-in-view');
        }

        let resizeObserver = null;
        if ('ResizeObserver' in window) {
            resizeObserver = new ResizeObserver(() => {
                const nextWidth = el.clientWidth || innerWidth;
                if (Math.abs(nextWidth - width) > 80) this.render(el, options);
            });
            resizeObserver.observe(el);
        }
        el._rr = { resizeObserver, visibilityObserver, pointerMove, removePrevious };
    },

    destroy(el, keep = false) {
        if (el._rr) {
            el._rr.resizeObserver?.disconnect();
            el._rr.visibilityObserver?.disconnect();
            el.removeEventListener('pointermove', el._rr.pointerMove);
            clearTimeout(el._rr.removePrevious);
            el._rr = null;
        }
        if (!keep) el.replaceChildren();
    },

    mount(el) {
        el._rrStop?.();
        const renderFromHost = () => this.render(el, {
            id: el.dataset.theme || 'normal',
            phase: el.dataset.phase || 'everyday',
            label: el.dataset.label || '',
            status: el.dataset.status || 'everyday',
            view: el.dataset.view || 'page',
            lang: 'id',
        });
        renderFromHost();
        let midnightTimer;
        const scheduleMidnight = () => {
            clearTimeout(midnightTimer);
            if (el.dataset.simulated) return;
            const next = globalThis.RRCalendarClock?.nextMidnight() || Date.now() + 86400000;
            midnightTimer = setTimeout(() => location.reload(), Math.max(1000, next - Date.now() + 1500));
        };
        scheduleMidnight();
        const onVisibility = () => {
            if (!document.hidden && !el.dataset.simulated) {
                const current = globalThis.RRCalendarClock?.jakartaDate() || el.dataset.date;
                if (current !== el.dataset.date) location.reload();
                else scheduleMidnight();
            }
        };
        document.addEventListener('visibilitychange', onVisibility);
        return el._rrStop = () => {
            clearTimeout(midnightTimer);
            document.removeEventListener('visibilitychange', onVisibility);
            this.destroy(el);
            el._rrStop = null;
        };
    },
};
