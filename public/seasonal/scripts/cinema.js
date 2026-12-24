(() => {
    const render = RR.render;
    const destroy = RR.destroy;
    const actions = {
        christmas: 'Titipkan harapan', newyear: 'Lepaskan harapan', imlek: 'Kirim doa baik',
        ramadan: 'Nyalakan niat', fitri: 'Kirim maaf', merdeka: 'Lepaskan satu beban',
        mental: 'Ambil satu napas', batik: 'Tambah satu titik', earth: 'Tanam harapan',
        isra: 'Panjatkan harapan', nyepi: 'Duduk dalam hening', waisak: 'Bagikan welas asih',
        paskah: 'Simpan harapan baru', adha: 'Berbagi kebaikan', nuzulul: 'Baca satu ayat',
    };

    RR.render = function (host, options) {
        render.call(this, host, options);
        const scene = host.lastElementChild;
        if (!scene || !['home', 'dashboard'].includes(options.view)) return;
        scene.insertAdjacentHTML('beforeend', '<span class="rr-light" aria-hidden="true"></span>');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'rr-wish';
        button.textContent = actions[options.id] || 'Simpan satu harapan';
        scene.querySelector('.rr-copy')?.append(button);
        button.addEventListener('click', () => {
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
                button.textContent = 'Disimpan sebentar di hati';
                return;
            }
            if (scene.querySelectorAll('.rr-p').length > 12) return;
            const total = options.id === 'imlek' ? 3 : 7;
            for (let index = 0; index < total; index += 1) {
                const particle = document.createElement('i');
                particle.className = 'rr-p';
                particle.style.left = `${12 + Math.random() * 76}%`;
                scene.append(particle);
                const animation = particle.animate([
                    { translate: '0 0', opacity: 0 },
                    { opacity: 1, offset: .14 },
                    { translate: `${Math.random() * 70 - 35}px ${-scene.clientHeight * (.55 + Math.random() * .35)}px`, opacity: 0 },
                ], { duration: 3200 + Math.random() * 1200, delay: index * 120, easing: 'ease-out', fill: 'forwards' });
                animation.onfinish = () => particle.remove();
            }
            button.textContent = 'Disimpan sebentar di hati';
        }, { once: true });
    };

    RR.destroy = function (host, keep) {
        destroy.call(this, host, keep);
    };
})();
