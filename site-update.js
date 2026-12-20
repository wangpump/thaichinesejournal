(() => {
    if (!/^https?:$/.test(location.protocol)) return;

    // GitHub Pages sets Last-Modified to the publication time for each site.
    // Parse the browser's local MM/DD/YYYY HH:mm:ss without relying on
    // engine-specific support for non-ISO dates.
    const parts = document.lastModified.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})$/);
    const loaded = parts
        ? new Date(+parts[3], parts[1] - 1, +parts[2], +parts[4], +parts[5], +parts[6]).getTime()
        : Date.parse(document.lastModified);
    if (!Number.isFinite(loaded)) return;

    const url = new URL(location.href);
    const requested = Number(url.searchParams.get('_tcj'));
    const positionKey = 'tcj:position:' + location.pathname;
    if (requested) {
        url.searchParams.delete('_tcj');
        history.replaceState(history.state, '', url);
        try {
            const saved = JSON.parse(sessionStorage.getItem(positionKey));
            sessionStorage.removeItem(positionKey);
            if (saved?.version === requested) {
                if (saved.expanded) document.getElementById('historicalIssues')?.classList.add('active');
                const restore = () => window.scrollTo(saved.x, saved.y);
                if (document.readyState === 'complete') restore();
                else window.addEventListener('load', restore, {once: true});
            }
        } catch { /* Storage is optional. */ }
    }

    // Keep same-site links and downloads on this release, including cached images.
    for (const el of document.querySelectorAll('a[href], img[src]')) {
        const prop = el.tagName === 'IMG' ? 'src' : 'href';
        const link = new URL(el[prop]);
        if (link.origin !== location.origin || !/\.(html|pdf|png|jpg)$/i.test(link.pathname)) continue;
        if (el.getAttribute(prop).startsWith('#')) continue;
        link.searchParams.set('v', loaded);
        el[prop] = link.href;
    }

    let pending;
    function suspend() {
        pending?.abort();
        pending = undefined;
    }

    async function check() {
        if (pending || document.hidden || navigator.onLine === false) return;
        const controller = new AbortController();
        pending = controller;
        const timeout = setTimeout(() => controller.abort(), 10000);
        try {
            const probe = new URL(location.pathname, location.origin);
            probe.searchParams.set('_check', Date.now());
            const response = await fetch(probe, {
                method: 'HEAD', cache: 'no-store', redirect: 'error', signal: controller.signal
            });
            if (!response.ok || controller.signal.aborted || document.hidden) return;
            const version = Date.parse(response.headers.get('Last-Modified'));
            if (!(version > loaded) || version === requested) return;
            const next = new URL(location.href);
            next.searchParams.delete('v');
            next.searchParams.set('_tcj', version);
            try {
                sessionStorage.setItem(positionKey, JSON.stringify({
                    version, x: scrollX, y: scrollY,
                    expanded: document.getElementById('historicalIssues')?.classList.contains('active')
                }));
            } catch { /* Continue even if storage is disabled. */ }
            location.replace(next.href);
        } catch { /* Keep the readable page and retry on the next check. */ }
        finally {
            clearTimeout(timeout);
            if (pending === controller) pending = undefined;
        }
    }

    document.addEventListener('visibilitychange', () => document.hidden ? suspend() : check());
    window.addEventListener('pagehide', suspend);
    window.addEventListener('offline', suspend);
    window.addEventListener('focus', check);
    window.addEventListener('pageshow', event => { if (event.persisted) check(); });
    window.addEventListener('online', check);
    setInterval(check, 60000);
    check();
})();
