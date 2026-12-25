/* WimmelWELT - sw.js: offline. The app files are stored at installation; a new version replaces them.
   VERSION, STAND and the list are written by tools\Update-Dateilisten.ps1 - do not edit by hand. */
var VERSION = '1.0.1';
var STAND = 'b54e31cec3';
var KERN = 'wimmelwelt-' + VERSION + '-' + STAND;
var STIMME = 'wimmelwelt-stimme';      // the voice files survive app updates: their names carry a checksum
var STIMMEN = ['stimme/s0-cb754568.bin', 'stimme/s1-065e2918.bin', 'stimme/s2-9391ba44.bin', 'stimme/s3-9386fdeb.bin', 'stimme/s4-a676cccb.bin', 'stimme/s5-abc71488.bin'];
var LISTE = [
    /* LISTE-ANFANG */
    './',
    'css/app.css',
    'img/app-120.png',
    'img/app-152.png',
    'img/app-167.png',
    'img/app-180.png',
    'img/app-192.png',
    'img/app-512.png',
    'img/app-maske-512.png',
    'js/bauteile.js',
    'js/bedienung.js',
    'js/buch.js',
    'js/buehne.js',
    'js/figuren.js',
    'js/finale.js',
    'js/frisch.js',
    'js/gemeinsam.js',
    'js/kern.js',
    'js/leben.js',
    'js/los.js',
    'js/maler-arbeiter.js',
    'js/maler.js',
    'js/nutzung-app.js',
    'js/nutzung.js',
    'js/papier.js',
    'js/stimme.js',
    'js/ton.js',
    'js/welt.js',
    'js/welten/buch.js',
    'js/welten/finale.js',
    'js/welten/hexenmarkt.js',
    'js/welten/jahrmarkt.js',
    'js/welten/katzenstadt.js',
    'js/welten/schloss.js',
    'js/welten/wunderland.js',
    'js/welten/zauberwald.js',
    'kukifex.json',
    'lib/pixi-LICENSE.txt',
    'lib/pixi.min.js',
    'lib/schrift/alegreya-latin-500-normal.woff2',
    'lib/schrift/alegreya-latin-700-normal.woff2',
    'lib/schrift/alegreya-LICENSE.txt',
    'lib/schrift/almendra-latin-700-normal.woff2',
    'lib/schrift/almendra-LICENSE.txt',
    'manifest.webmanifest',
    'stimme/index.js'
    /* LISTE-ENDE */
];

self.addEventListener('install', function (ev) {
    ev.waitUntil(caches.open(KERN).then(function (c) { return c.addAll(LISTE.map(function (u) { return new Request(u, { cache: 'reload' }); }));   // past the browser cache: never mix files of two versions
    }).then(function () { return self.skipWaiting(); }));
});
// the voice (2 MB) comes after the start, so that it does not hold up a new version (js/frisch.js sends the message)
self.addEventListener('message', function (ev) { if (ev.data === 'nachladen') { ev.waitUntil(stimmeHolen()); } });
// fetch missing voice files, drop old ones; if one fails it comes with its first use
function stimmeHolen() {
    return caches.open(STIMME).then(function (c) {
        return c.keys().then(function (da) {
            var hat = da.map(function (r) { return new URL(r.url).pathname.replace(/^.*\/(stimme\/)/, '$1'); });
            return Promise.all(da.filter(function (r, i) { return STIMMEN.indexOf(hat[i]) < 0; }).map(function (r) { return c.delete(r); }).concat(
                STIMMEN.filter(function (s) { return hat.indexOf(s) < 0; }).map(function (s) { return c.add(s).catch(function () { /* later */ }); })));
        });
    }).catch(function () { /* works without */ });
}
self.addEventListener('activate', function (ev) {
    var gabAlte = false;
    ev.waitUntil(caches.keys().then(function (namen) {
        return Promise.all(namen.map(function (n) {
            if (n !== KERN && n !== STIMME && n.indexOf('wimmelwelt-') === 0) { gabAlte = true; return caches.delete(n); }
        }));
    }).then(function () { return self.clients.claim(); }).then(function () { return gabAlte ? alteSeiten() : null; }));
});
// Pages of versions before frisch.js do not know how to renew themselves: whoever does not answer is loaded again, once.
function alteSeiten() {
    return self.clients.matchAll({ type: 'window' }).then(function (l) {
        return Promise.all(l.map(function (s) {
            return new Promise(function (ok) {
                var k = new MessageChannel(), uhr = setTimeout(function () { try { if (s.navigate) { s.navigate(s.url).catch(function () { /* next start */ }); } } catch (e) { /* next start */ } ok(); }, 1500);
                k.port1.onmessage = function () { clearTimeout(uhr); ok(); };
                s.postMessage({ frisch: 'neu' }, [k.port2]);
            });
        }));
    });
}
self.addEventListener('fetch', function (ev) {
    var anfrage = ev.request;
    if (anfrage.method !== 'GET') { return; }
    var url = new URL(anfrage.url);
    if (url.origin !== self.location.origin || /\/sw\.js$/.test(url.pathname)) { return; }      // sw.js = the question for a new version
    ev.respondWith(caches.match(anfrage, { ignoreSearch: true }).then(function (treffer) {
        if (treffer) { return treffer; }
        return fetch(anfrage).then(function (antwort) {
            if (antwort && antwort.status === 200 && antwort.type === 'basic') {
                var kopie = antwort.clone();
                caches.open(/\/stimme\/[^/]+\.bin$/.test(url.pathname) ? STIMME : KERN).then(function (c) { c.put(anfrage, kopie); });
            }
            return antwort;
        });
    }));
});
