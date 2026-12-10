/* Seasonal Christmas layer shared by index.html and garage.html.
   Switches itself on every year from 10 December to 7 January (inclusive) and
   does nothing the rest of the year. Styles live in xmas.css, loaded on demand.
   Preview out of season with ?xmas=1, hide in season with ?xmas=0. */
(() => {
    const inSeason = (date) => {
        const month = date.getMonth() + 1;
        const day = date.getDate();
        return (month === 12 && day >= 10) || (month === 1 && day <= 7);
    };
    const override = new URLSearchParams(location.search).get('xmas');
    if (override === '0' || (override !== '1' && !inSeason(new Date()))) return;

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SVG = 'http://www.w3.org/2000/svg';
    const svgEl = (name, attrs = {}) => {
        const el = document.createElementNS(SVG, name);
        Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
        return el;
    };
    // Deterministic pseudo-random numbers keep the decoration identical on every visit.
    const seeded = (seed) => () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };
    const bilingual = (bg, en) => `<span lang="bg">${bg}</span><span lang="en">${en}</span>`;

    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'xmas.css?v=1.0';
    document.head.append(css);
    root.classList.add('xmas');

    const hero = document.querySelector('.hero');

    // --- String of warm lights draped under the header ---------------------------
    const buildLights = () => {
        if (!hero) return;
        hero.querySelector('.xmas-lights')?.remove();
        const width = hero.clientWidth;
        const spans = Math.max(2, Math.round(width / 230));
        const spanWidth = width / spans;
        const sag = Math.min(30, spanWidth * 0.16);
        const top = 6;
        const svg = svgEl('svg', { class: 'xmas-lights', viewBox: `0 0 ${width} 70`, width, height: 70, 'aria-hidden': 'true' });
        const random = seeded(7);

        let wire = `M0 ${top}`;
        for (let i = 0; i < spans; i++) {
            wire += ` Q${(i + 0.5) * spanWidth} ${top + sag * 2} ${(i + 1) * spanWidth} ${top}`;
        }
        svg.append(svgEl('path', { class: 'xmas-wire', d: wire }));

        const perSpan = Math.max(4, Math.round(spanWidth / 34));
        for (let i = 0; i < spans; i++) {
            for (let j = 0; j < perSpan; j++) {
                const t = (j + 0.5) / perSpan;
                const x = (i + t) * spanWidth;
                const y = top + 4 * sag * t * (1 - t); // point on the quadratic curve
                const bulb = svgEl('g', { class: 'xmas-bulb', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
                bulb.style.setProperty('--tw-delay', `${(-random() * 6).toFixed(2)}s`);
                bulb.style.setProperty('--tw-time', `${(2.6 + random() * 3.2).toFixed(2)}s`);
                bulb.append(
                    svgEl('rect', { class: 'xmas-cap', x: -1.6, y: 0, width: 3.2, height: 3.4, rx: 0.8 }),
                    svgEl('circle', { class: 'xmas-halo', cx: 0, cy: 8, r: 13 }),
                    svgEl('ellipse', { class: 'xmas-glass', cx: 0, cy: 8, rx: 3.1, ry: 4.4 })
                );
                svg.append(bulb);
            }
        }
        const defs = svgEl('defs');
        defs.innerHTML = '<radialGradient id="xmas-halo-fill"><stop offset="0" stop-color="#ffd58a" stop-opacity="0.75"/>' +
            '<stop offset="0.45" stop-color="#ffbe6b" stop-opacity="0.22"/><stop offset="1" stop-color="#ffbe6b" stop-opacity="0"/></radialGradient>';
        svg.prepend(defs);
        hero.append(svg);
    };
    buildLights();
    let resizeTimer;
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
        if (window.innerWidth === lastWidth) return; // ignore mobile address-bar resizes
        lastWidth = window.innerWidth;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildLights, 200);
    });

    // --- Evergreen wreath around the hero seal -----------------------------------
    const seal = document.querySelector('.hero-seal');
    if (seal) {
        const random = seeded(21);
        const wreath = svgEl('g', { class: 'xmas-wreath' });
        const greens = ['#1f3325', '#2b4631', '#36573c', '#44694a', '#27402d'];
        const leaf = 'M0 0 C3 -3.6 9 -3.4 13 0 C9 3.4 3 3.6 0 0Z';
        const count = 64;
        [[66, 1], [60.5, -1]].forEach(([radius, direction], layer) => {
            for (let i = 0; i < count; i++) {
                const angle = (360 / count) * i + layer * 2.8 + random() * 3;
                const tilt = direction * (24 + random() * 26);
                wreath.append(svgEl('path', {
                    d: leaf,
                    fill: greens[Math.floor(random() * greens.length)],
                    transform: `rotate(${angle.toFixed(1)} 60 60) translate(60 ${(60 - radius).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(0.85 + random() * 0.4).toFixed(2)})`
                }));
            }
        });
        // Berries: clusters of deep red with a few gold accents.
        [18, 97, 152, 215, 268, 331].forEach((angle, index) => {
            const gold = index % 2 === 1;
            [[0, 63.5, 2.5], [5.5, 65.5, 2], [2.5, 59.5, 1.8]].forEach(([offset, radius, size]) => {
                const a = (angle + offset) * Math.PI / 180;
                const cx = 60 + Math.sin(a) * radius;
                const cy = 60 - Math.cos(a) * radius;
                wreath.append(svgEl('circle', { class: gold ? 'xmas-berry gold' : 'xmas-berry', cx: cx.toFixed(1), cy: cy.toFixed(1), r: size }));
                wreath.append(svgEl('circle', { class: 'xmas-berry-shine', cx: (cx - size * 0.3).toFixed(1), cy: (cy - size * 0.35).toFixed(1), r: (size * 0.3).toFixed(2) }));
            });
        });
        seal.insertBefore(wreath, seal.querySelector('.seal-bg'));
    }

    // --- Greetings ---------------------------------------------------------------
    const heroText = document.querySelector('.hero-text');
    if (heroText) {
        const greeting = document.createElement('p');
        greeting.className = 'xmas-greeting';
        greeting.innerHTML = '<i aria-hidden="true">✦</i>' + bilingual('Весели празници', 'Season’s Greetings') + '<i aria-hidden="true">✦</i>';
        heroText.append(greeting);
    }
    const footerRule = document.querySelector('.footer-rule');
    if (footerRule) {
        const wish = document.createElement('p');
        wish.className = 'xmas-wish';
        wish.innerHTML = bilingual('Топли и светли празници и щастлива Нова година', 'Warm, bright holidays and a Happy New Year');
        footerRule.before(wish);
    }

    // --- Gentle snowfall -----------------------------------------------------------
    if (reduceMotion) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const ctx = canvas.getContext('2d');

    // One soft flake sprite: white core with a faint gold rim so it also reads on ivory.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const sctx = sprite.getContext('2d');
    const glow = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
    glow.addColorStop(0.35, 'rgba(255, 252, 244, 0.95)');
    glow.addColorStop(0.6, 'rgba(206, 178, 128, 0.4)');
    glow.addColorStop(1, 'rgba(206, 178, 128, 0)');
    sctx.fillStyle = glow;
    sctx.fillRect(0, 0, 32, 32);

    let width = 0, height = 0, flakes = [], frame = 0, last = 0;
    const makeFlake = (anywhere) => {
        const depth = Math.random();
        return {
            x: Math.random() * width,
            y: anywhere ? Math.random() * height : -12,
            size: 3 + depth * 7,
            speed: 14 + depth * 30,
            sway: 8 + Math.random() * 18,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.35 + depth * 0.5
        };
    };
    const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const wanted = Math.round(Math.min(70, Math.max(22, width / 22)));
        while (flakes.length < wanted) flakes.push(makeFlake(true));
        flakes.length = wanted;
    };
    const tick = (now) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.y += f.speed * dt;
            f.phase += dt * 0.7;
            if (f.y > height + 12) flakes[i] = makeFlake(false);
            ctx.globalAlpha = f.alpha;
            ctx.drawImage(sprite, f.x + Math.sin(f.phase) * f.sway, f.y, f.size, f.size);
        }
        frame = requestAnimationFrame(tick);
    };
    const start = () => {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    };
    const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
    };
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
})();
