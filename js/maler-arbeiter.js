/* WimmelWELT - maler-arbeiter.js: painter in the background (web worker). Paints sheets of pictures so that the game never stands still. */
'use strict';
importScripts('papier.js', 'bauteile.js', 'figuren.js', 'gemeinsam.js');
let schrift = Promise.resolve();
try { const f = new FontFace('Almendra', 'url(../lib/schrift/almendra-latin-700-normal.woff2)', { weight: '700' }); schrift = f.load().then(() => self.fonts.add(f)).catch(() => { }); } catch (e) { /* signs then use the fallback font */ }
let kette = schrift;
self.onmessage = ev => {
    const d = ev.data;
    kette = kette.then(() => {
        if (d.lade) { importScripts('welten/' + d.lade + '.js'); WW.bereite(d.lade); return; }
        try { const r = WW.maleAuftrag(d), b = r.bild.transferToImageBitmap(); self.postMessage({ id: d.id, bild: b, maske: r.maske }, [b]); }
        catch (e) { self.postMessage({ id: d.id, fehler: String(e.stack || e) }); }
    }).catch(e => self.postMessage({ fehler: String(e.stack || e) }));
};
