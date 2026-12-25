/* WimmelWELT - los.js: start. Address options for looking and testing: ?welt=<id> &x= &y= &z= &nacht=1 &demo=<name> &modus=suchen|raetseln &zonen=1 &bildrate=1 &dpr= &test=1&testname=<t-...> */
(function () {
    'use strict';
    const WW = window.WW, S = WW.buehne, q = WW.frage;
    let zuende = false; const melde = o => { if (zuende) { return; } if (o.fertig) { zuende = true; if (q.get('warte') === '1') { let n = 0; const f = () => { S.takt(.001); if (++n < 40) { setTimeout(() => requestAnimationFrame(f), 150); } }; requestAnimationFrame(f); } }      /* the screenshot needs a picture painted just now */ if (location.protocol === 'http:' && location.hostname === 'localhost') { return fetch('/_bericht', { method: 'POST', body: JSON.stringify(o) }).catch(() => { }); } };
    WW.berichte = melde;
    if (q.get('warte') === '1') { const i = new Image(); i.src = '/_warte'; i.style.display = 'none'; document.body.appendChild(i); }
    async function los() {
        try { await Promise.race([document.fonts.load('700 20px Almendra'), new Promise(ok => setTimeout(ok, 1500))]); } catch (e) { /* fallback font */ }
        await S.los(document.getElementById('buehne')); WW.maler.los(); if (WW.bedienung) { WW.bedienung.los(); }
        S.lauf(); const id = q.get('welt');
        if (id) { const w = await WW.betrete(id, { sofort: true, nacht: q.get('nacht') ? q.get('nacht') === '1' : null, modus: q.get('modus') }); if (q.get('x')) { S.springe(+q.get('x'), +(q.get('y') || w.def.hoehe / 2), +(q.get('z') || 1)); } for (const h of (q.get('auf') || '').split(',')) { if (h) { const d = w.hol(h); if (d.oeffne) { d.oeffne(true).los(); } else { d.stand = 1; d.zeigeStand(); } } } if (q.get('weiter')) { for (let i = 0; i < +q.get('weiter') * 20; i++) { S.takt(.05, true); } } if (q.get('demo') && w.def.demo && w.def.demo[q.get('demo')]) { await w.def.demo[q.get('demo')](w); } }
        else if (WW.buch) { await WW.buch.zeige(true); }
        if (window.FRISCH && !WW.test) { FRISCH.start({ version: WW.VERSION, ruhig: () => !WW.jetzt || WW.jetzt.id === 'buch', zeigen: () => !WW.jetzt || WW.jetzt.id === 'buch' }); }
        if (q.get('test') === '1') { const s = document.createElement('script'); s.src = 'tests/' + (q.get('testname') || 't-app') + '.js'; s.onerror = () => melde({ fertig: true, ok: false, fehler: ['Test fehlt'] }); document.body.appendChild(s); }
        else if (q.get('warte') === '1') { const vor = +(q.get('vor') || 1.5); await WW.bereit(40); S.laedt = false; for (let i = 0; i < vor * 30; i++) { S.takt(1 / 30, i < vor * 30 - 2); } await WW.bereit(20); S.takt(1 / 60); for (let i = 0; i < 3; i++) { await new Promise(ok => requestAnimationFrame(ok)); S.takt(.001); } melde({ fertig: true, fehler: WW.fehlerliste, zaehler: S.zaehler, mb: Math.round(WW.maler.bytes / 1e6), tafeln: WW.maler.tafeln.size, offen: WW.maler.offen, ms: Math.round(S.msBild), cpu: Math.round(S.cpu) }); }
    }
    los().catch(e => { WW.fehler(e); melde({ fertig: true, ok: false, fehler: WW.fehlerliste }); });
    // a page that hangs still tells what it was doing
    if (q.get('warte') === '1') { let n = 0; setInterval(() => { melde({ stand: ++n, bilder: S.bilder, ms: S.msBild, offen: WW.maler.offen, gemalt: WW.maler.gemalt, welt: !!WW.jetzt, fehler: WW.fehlerliste }); }, 5000); }
})();
