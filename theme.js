/* Portfolio theme layer: light/dark toggle + pointer glow.
   Loaded with defer after the site bundle; touches nothing the bundle renders. */
(function () {
    var KEY = 'reem-portfolio-theme';
    var root = document.documentElement;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function stored() {
        try {
            var v = localStorage.getItem(KEY);
            return v === 'dark' || v === 'light' ? v : null;
        } catch (e) { return null; }
    }
    function save(t) {
        try { localStorage.setItem(KEY, t); } catch (e) {}
    }
    function preferred() {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    function apply(t) {
        root.setAttribute('data-theme', t);
        var btn = document.getElementById('rp-theme-toggle');
        if (btn) {
            var next = t === 'dark' ? 'light' : 'dark';
            var label = next === 'dark' ? 'Switch to dark theme' : 'Switch to light theme';
            btn.setAttribute('aria-label', label);
            btn.setAttribute('title', label);
            btn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
        }
    }

    var theme = stored() || preferred();
    apply(theme);

    /* ---------- toggle button ---------- */
    var MOON = '<svg class="rp-theme-icon rp-theme-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.7 8.7 0 1 0 11 11Z"/></svg>';
    var SUN = '<svg class="rp-theme-icon rp-theme-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.1M12 19.2v2.1M2.7 12h2.1M19.2 12h2.1M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1l-1.5 1.5"/></svg>';

    function buildToggle() {
        if (document.getElementById('rp-theme-toggle')) return;
        var btn = document.createElement('button');
        btn.id = 'rp-theme-toggle';
        btn.type = 'button';
        btn.className = 'rp-theme-toggle';
        btn.innerHTML = MOON + SUN;
        btn.addEventListener('click', function () {
            theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            save(theme);
            apply(theme);
        });
        document.body.appendChild(btn);
        apply(root.getAttribute('data-theme') || theme);
    }

    /* ---------- keep the toggle sitting in the nav row ---------- */
    var frame = 0;
    function place() {
        frame = 0;
        var btn = document.getElementById('rp-theme-toggle');
        if (!btn) return;
        var nav = document.querySelector('.rp-nav');
        if (!nav) return;
        var brand = document.querySelector('.rp-brand') || nav;
        var navBox = nav.getBoundingClientRect();
        var brandBox = brand.getBoundingClientRect();
        var padRight = parseFloat(window.getComputedStyle(nav).paddingRight) || 20;
        var w = btn.offsetWidth || 34;
        var h = btn.offsetHeight || 34;
        var x = navBox.right - padRight - w;
        var y = brandBox.top + (brandBox.height - h) / 2;
        btn.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
        btn.classList.add('is-placed');
    }
    function schedule() {
        if (!frame) frame = requestAnimationFrame(place);
    }
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);

    /* ---------- pointer glow ---------- */
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var glow = null;
    var pending = false;
    var px = 0, py = 0;

    function startGlow() {
        if (!fine || reduceMotion) return;
        glow = document.createElement('div');
        glow.className = 'rp-theme-glow';
        glow.setAttribute('aria-hidden', 'true');
        document.body.appendChild(glow);
        window.addEventListener('pointermove', function (e) {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            px = e.clientX;
            py = e.clientY;
            if (pending) return;
            pending = true;
            requestAnimationFrame(function () {
                pending = false;
                glow.style.setProperty('--gx', px + 'px');
                glow.style.setProperty('--gy', py + 'px');
                glow.classList.add('is-on');
            });
        }, { passive: true });
        document.addEventListener('mouseleave', function () {
            glow.classList.remove('is-on');
        });
    }

    /* ---------- boot: the app mounts after us ---------- */
    function boot() {
        buildToggle();
        startGlow();
        place();
        var tries = 0;
        var poll = setInterval(function () {
            place();
            if (++tries > 24) clearInterval(poll);
        }, 200);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
