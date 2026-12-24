/* Selected free photographic anchors for themes whose main subject needs
 * recognizable anatomy/material detail. All images are embedded locally so
 * seasonal pages do not depend on a third-party image request at runtime. */
(() => {
    const T = globalThis.RR_THEMES;

    // Use a single cropped-photo treatment for the additional, individually
    // researched scenes. The existing theme copy, calendar and page renderer
    // remain the source of truth; this only replaces its visual backdrop.
    const photoScene = (file, top, bottom, position = 'xMidYMid slice', accent = '#f7e2b4') => {
        return () => `<defs>
            <linearGradient id="rr-photo-shade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${top}" stop-opacity=".38"/><stop offset=".43" stop-color="${top}" stop-opacity=".16"/><stop offset="1" stop-color="${top}" stop-opacity=".03"/></linearGradient>
            <linearGradient id="rr-photo-foot" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${bottom}" stop-opacity="0"/><stop offset="1" stop-color="${bottom}" stop-opacity=".27"/></linearGradient>
            <radialGradient id="rr-photo-halo"><stop stop-color="${accent}" stop-opacity=".24"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
        </defs>
        <image class="rr-seasonal-photo" href="/seasonal/assets/artdirection/${file}" x="0" y="0" width="1200" height="480" preserveAspectRatio="${position}"/>
        <rect width="1200" height="480" fill="url(#rr-photo-shade)"/>
        <rect width="1200" height="480" fill="url(#rr-photo-foot)"/>
        <ellipse cx="900" cy="95" rx="340" ry="245" fill="url(#rr-photo-halo)"/>
        <path d="M0 452Q228 432 432 450T822 442T1200 448V480H0Z" fill="${bottom}" opacity=".2"/>`;
    };

    const researchedScenes = {
        newyear: ['newyear-jakarta-fireworks-30136067.webp', '#111b36', '#1c2336', 'xMidYMid slice', '#e5b9ff'],
        imlek: ['imlek-lion-dance-30711031.webp', '#40121a', '#351c1b', 'xMidYMin slice', '#ffd27d'],
        ramadan: ['ramadan-lanterns-36503110.webp', '#2a1c17', '#251b17', 'xMidYMid slice', '#f6c970'],
        fitri: ['fitri-family-banten-36293296.webp', '#253027', '#343729', 'xMidYMin slice', '#f3d69d'],
        nyepi: ['nyepi-ulundanu-bali-29377718.webp', '#192c35', '#273831', 'xMidYMid slice', '#d8e8dc'],
        waisak: ['waisak-borobudur-lanterns-23017784.webp', '#171d28', '#211f24', 'xMidYMid slice', '#eacb89'],
        paskah: ['paskah-bunny-eggs-6897446.webp', '#403429', '#46372d', 'xMidYMid slice', '#f3c9a6'],
        batik: ['batik-artisan-west-java-35243379.webp', '#211b16', '#2a2119', 'xMidYMid slice', '#d8b56c'],
        merdeka: ['merdeka-indonesia-flag-9177958.webp', '#233540', '#273c3c', 'xMidYMid slice', '#f3e8d9'],
        kartini: ['kartini-kebaya-west-java-40670314.webp', '#392a27', '#302923', 'xMidYMid slice', '#e5c3a5'],
        guru: ['guru-classroom-banten-35548841.webp', '#28332f', '#30332c', 'xMidYMid slice', '#f2dca7'],
        deepawali: ['deepawali-rangoli-34400035.webp', '#301918', '#2a191b', 'xMidYMid slice', '#f6be5c'],
        nuzulul: ['nuzulul-quran-reading-jakarta-34400686.webp', '#211c1a', '#26201c', 'xMidYMid slice', '#e7d0a7'],
        isra: ['isra-istiqlal-night-6268451.webp', '#10182c', '#192537', 'xMidYMid slice', '#d7c8a2'],
        adha: ['adha-rural-livestock-37310182.webp', '#302c25', '#30392b', 'xMidYMid slice', '#efd49d'],
        mental: ['mental-wellness-yoga-jakarta-40635698.webp', '#1e2524', '#27312c', 'xMidYMid slice', '#d9c9a7'],
        ibu: ['ibu-family-indonesia-36439241.webp', '#22221e', '#2c2823', 'xMidYMid slice', '#edc7a5'],
        anak: ['anak-park-swing-40641086.webp', '#253128', '#26342b', 'xMidYMid slice', '#d9d6a8'],
        literasi: ['literasi-reading-jakarta-27171181.webp', '#202622', '#2b2b25', 'xMidYMid slice', '#dbc79f'],
        jumatagung: ['jumatagung-lampung-church-33429145.webp', '#241c1b', '#251e1a', 'xMidYMid slice', '#e4c891'],
        kenaikan: ['kenaikan-semarang-church-dusk-37298616.webp', '#252322', '#28221e', 'xMidYMid slice', '#e6c995'],
        pahlawan: ['pahlawan-jakarta-heroes-monument-30492903.webp', '#252622', '#292820', 'xMidYMid slice', '#d6bb86'],
        hijriah: ['hijriah-istiqlal-sunset-34347376.webp', '#282126', '#292320', 'xMidYMid slice', '#eac9a2'],
        maulid: ['maulid-indonesia-mosque-night-33893801.webp', '#171d1a', '#202620', 'xMidYMid slice', '#d9c492'],
        pancasila: ['pancasila-garuda-facade-38068243.webp', '#26303a', '#282d2c', 'xMidYMid slice', '#d4c69e'],
        pemuda: ['pemuda-banten-cultural-gathering-37853487.webp', '#27302b', '#2c3027', 'xMidYMid slice', '#dfc395'],
    };
    Object.entries(researchedScenes).forEach(([id, [file, top, bottom, position, accent]]) => {
        if (!T?.[id]) return;
        T[id].art = photoScene(file, top, bottom, position, accent);
        T[id].fixedViewBox = true;
    });

    if (T?.christmas) {
        T.christmas.art = () => `<defs>
            <linearGradient id="rr-photo-winter-shade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#15251e" stop-opacity=".52"/><stop offset=".37" stop-color="#15251e" stop-opacity=".16"/><stop offset="1" stop-color="#14221c" stop-opacity=".24"/></linearGradient>
            <radialGradient id="rr-photo-winter-glow"><stop stop-color="#f6dba3" stop-opacity=".18"/><stop offset="1" stop-color="#f6dba3" stop-opacity="0"/></radialGradient>
        </defs>
        <image class="rr-christmas-photo" href="/seasonal/assets/artdirection/christmas-room-olga-solodilova-34804404.webp" x="0" y="0" width="1200" height="480" preserveAspectRatio="xMidYMid slice"/>
        <rect width="1200" height="480" fill="url(#rr-photo-winter-shade)"/>
        <ellipse cx="310" cy="188" rx="450" ry="350" fill="url(#rr-photo-winter-glow)"/>`;
    }

    if (T?.buruh) {
        T.buruh.art = () => `<defs>
            <linearGradient id="rr-labor-grade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#24352f" stop-opacity=".22"/><stop offset="1" stop-color="#1b3029" stop-opacity=".56"/></linearGradient>
            <linearGradient id="rr-labor-copy-shade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#17261f" stop-opacity=".72"/><stop offset=".56" stop-color="#17261f" stop-opacity=".18"/><stop offset="1" stop-color="#17261f" stop-opacity=".04"/></linearGradient>
        </defs>
        <image href="/seasonal/assets/artdirection/workers-site-mehmet-kirkgoz-11580364.webp" x="0" y="0" width="1200" height="480" preserveAspectRatio="xMidYMid slice"/>
        <rect width="1200" height="480" fill="url(#rr-labor-grade)"/>
        <rect width="1200" height="480" fill="url(#rr-labor-copy-shade)"/>
        <path d="M0 438Q250 414 504 438T1000 430T1200 438V480H0Z" fill="#273b31" opacity=".23"/>`;
    }

    if (T?.earth) {
        T.earth.art = () => `<defs>
            <linearGradient id="rr-earth-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1d3841"/><stop offset=".6" stop-color="#83a89a"/><stop offset="1" stop-color="#d8d4b0"/></linearGradient>
            <radialGradient id="rr-earth-halo"><stop stop-color="#b9e2d1" stop-opacity=".34"/><stop offset=".68" stop-color="#9ed2c1" stop-opacity=".12"/><stop offset="1" stop-color="#9ed2c1" stop-opacity="0"/></radialGradient>
            <radialGradient id="rr-earth-shadow" cx=".32" cy=".25"><stop offset=".57" stop-color="#07191d" stop-opacity="0"/><stop offset="1" stop-color="#07191d" stop-opacity=".65"/></radialGradient>
            <clipPath id="rr-earth-disc"><circle cx="650" cy="165" r="114"/></clipPath>
            <linearGradient id="rr-earth-copy-shade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#142b27" stop-opacity=".72"/><stop offset=".58" stop-color="#142b27" stop-opacity=".16"/><stop offset="1" stop-color="#142b27" stop-opacity="0"/></linearGradient>
        </defs>
        <rect width="1200" height="480" fill="url(#rr-earth-sky)"/>
        <circle cx="650" cy="165" r="150" fill="url(#rr-earth-halo)"/>
        <circle cx="650" cy="165" r="118" fill="#142d44" opacity=".55"/>
        <g clip-path="url(#rr-earth-disc)"><image href="/seasonal/assets/artdirection/nasa-blue-marble-1900.webp" x="536" y="51" width="228" height="228" preserveAspectRatio="xMidYMid slice"/><circle cx="650" cy="165" r="114" fill="url(#rr-earth-shadow)"/></g>
        <circle cx="650" cy="165" r="114" fill="none" stroke="#d6f1e5" stroke-opacity=".55" stroke-width="2"/>
        <path d="M0 340Q154 298 301 329T589 321T835 333T1200 308V480H0Z" fill="#799878"/>
        <path d="M0 381Q159 345 351 376T718 364T1200 360V480H0Z" fill="#52765b"/>
        <path d="M0 426Q204 396 404 424T820 414T1200 422V480H0Z" fill="#344f3e"/>
        <path d="M0 444Q180 421 340 442T670 436T1020 442T1200 431" fill="none" stroke="#c6d7ac" stroke-opacity=".42" stroke-width="2"/>
        <rect width="1200" height="480" fill="url(#rr-earth-copy-shade)"/>`;
    }
})();
