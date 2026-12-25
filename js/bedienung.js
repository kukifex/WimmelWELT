/* WimmelWELT - bedienung.js: fingers and the paper things around the picture (HTML): way back, three ways to play, sun / moon, firefly jar, search card,
   bag, riddle book, settings. All icons are painted with the paper kit. */
(function () {
    'use strict';
    const WW = window.WW, S = WW.buehne, U = WW.bedienung = {};
    let wurzel, w = null; const E = {};
    const el = (tag, kl, inhalt, eltern) => { const e = document.createElement(tag); if (kl) { e.className = kl; } if (inhalt != null) { e.textContent = inhalt; } if (eltern) { eltern.appendChild(e); } return e; };

    // ---------- pictures for the page ----------
    const px = () => Math.min(2, window.devicePixelRatio || 1);
    /** paint a picture or figure into a canvas of gr x gr css pixels */
    U.bild = function (name, gr, v, o) {
        const c = el('canvas', 'mal'), d = px(); c.width = c.height = Math.round(gr * d); c.style.width = c.style.height = gr + 'px'; const x = c.getContext('2d');
        try {
            const t = WW.typen[(v || '') + name] || WW.typen[name]; if (t && !WW.bilder[(v || '') + name]) { const s = gr * d / (t.hoehe * 1.42), b = t.art === 'tier' ? .72 : 1; WW.standbild(x, t, c.width * (t.art === 'tier' ? .44 : .5), c.height * .93, s * b, (o && o.mine) || 'normal', { armV: .15, armH: -.25, unterH: -.3 }); return c; }
            const n = WW.finde(name, v), m = WW.masse(n).b, s = gr * d * .94 / Math.max(m[2] - m[0], m[3] - m[1]); WW.maleBild(x, n, s, false, (c.width - (m[2] - m[0]) * s) / 2, (c.height - (m[3] - m[1]) * s) / 2); if (o && o.licht && WW.masse(n).leuchtet) { const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; WW.maleBild(c2.getContext('2d'), n, s, true, (c.width - (m[2] - m[0]) * s) / 2, (c.height - (m[3] - m[1]) * s) / 2); x.drawImage(c2, 0, 0); }
        } catch (e) { WW.fehler(e); } return c;
    };
    const knopf = (kl, icon, name, gr, fn, eltern) => { const b = el('button', 'knopf ' + kl, null, eltern || wurzel); b.type = 'button'; b.setAttribute('aria-label', name); b.appendChild(U.bild('i-' + icon, gr)); tipp(b, () => { WW.ton && WW.ton.an(); WW.klang('knopf'); fn(b); }); return b; };
    /** quick press without the double-tap delay, keyboard works too */
    function tipp(b, fn) { let id = null, x = 0, y = 0; b.addEventListener('pointerdown', e => { id = e.pointerId; x = e.clientX; y = e.clientY; b.classList.add('gedrueckt'); e.stopPropagation(); }); b.addEventListener('pointerup', e => { b.classList.remove('gedrueckt'); if (id === e.pointerId && Math.hypot(e.clientX - x, e.clientY - y) < 30) { fn(e); } id = null; e.preventDefault(); }); b.addEventListener('pointercancel', () => { id = null; b.classList.remove('gedrueckt'); }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } }); }
    U.tipp = tipp; U.knopf = knopf; U.el = el;

    // ---------- fingers on the picture. One finger drags, two pinch, every short touch counts - also several at once ----------
    const finger = new Map(); let ziehen = null, kneifen = null; const WEG = 13;
    function fingerAn(c) {
        const K = S.kamera;
        c.addEventListener('pointerdown', e => { WW.ton && WW.ton.an(); if (e.button > 0) { return; } try { c.setPointerCapture(e.pointerId); } catch (f) { /* made-up events of the tests */ } finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), weg: false, vx: 0, vy: 0, tz: performance.now() }); K.vx = K.vy = 0; S.fahrt = 0; U.los_ = true; });
        c.addEventListener('pointermove', e => {
            const f = finger.get(e.pointerId); if (!f) { return; } const dx = e.clientX - f.x, dy = e.clientY - f.y, jetzt = performance.now(); f.x = e.clientX; f.y = e.clientY; if (!f.weg && Math.hypot(f.x - f.x0, f.y - f.y0) > WEG) { f.weg = true; }
            const l = [...finger.values()], bew = l.filter(q => q.weg); if (!w || w.festgehalten) { return; }
            if (bew.length >= 2) {      // pinch only when two fingers really move
                const [a, b] = bew, d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (!kneifen) { kneifen = { d, mx, my }; } else { const z0 = K.zz, wx = K.zx + (kneifen.mx - S.sicht.b / 2) / z0, wy = K.zy + (kneifen.my - S.sicht.h / 2) / z0; K.zz = WW.klemm(z0 * d / Math.max(20, kneifen.d), S.zmin, S.zmax); K.zx = wx - (mx - S.sicht.b / 2) / K.zz; K.zy = wy - (my - S.sicht.h / 2) / K.zz; kneifen = { d, mx, my }; S.klemme(); K.x = K.zx; K.y = K.zy; K.z = K.zz; } ziehen = null;
            } else if (f.weg && (ziehen === null || ziehen === e.pointerId) && bew.length === 1) { ziehen = e.pointerId; K.zx -= dx / K.zz; K.zy -= dy / K.zz; const dt = Math.max(4, jetzt - f.tz); f.vx = f.vx * .6 - dx / K.zz / dt * 1000 * .4; f.vy = f.vy * .6 - dy / K.zz / dt * 1000 * .4; f.tz = jetzt; S.klemme(); K.x = K.zx; K.y = K.zy; }
        });
        const hoch = (e, ab) => { const f = finger.get(e.pointerId); if (!f) { return; } finger.delete(e.pointerId); if (finger.size < 2) { kneifen = null; } if (ziehen === e.pointerId) { ziehen = null; if (!ab && performance.now() - f.tz < 60 && w && !w.festgehalten) { K.vx = WW.klemm(f.vx, -3000, 3000); K.vy = WW.klemm(f.vy, -2500, 2500); } } if (!ab && !f.weg && performance.now() - f.t < 900 && w && !w.festgehalten) { U.beruehrt(e.clientX, e.clientY); } };
        c.addEventListener('pointerup', e => hoch(e, false)); c.addEventListener('pointercancel', e => hoch(e, true));
        c.addEventListener('wheel', e => { e.preventDefault(); if (!w || w.festgehalten) { return; } const z0 = K.zz, z1 = WW.klemm(z0 * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), S.zmin, S.zmax), dx = (e.clientX - S.sicht.b / 2), dy = (e.clientY - S.sicht.h / 2); K.zx += dx / z0 - dx / z1; K.zy += dy / z0 - dy / z1; K.zz = z1; S.fahrt = 0; S.klemme(); }, { passive: false });
        for (const t of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick']) { document.addEventListener(t, e => e.preventDefault(), { passive: false }); }
        document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.rollt')) { e.preventDefault(); } }, { passive: false });
        window.addEventListener('keydown', e => { if (!w || w.festgehalten || U.offen) { if (e.key === 'Escape') { U.zu(); } return; } const s = 260 / K.zz; if (e.key === 'ArrowLeft') { K.zx -= s; } else if (e.key === 'ArrowRight') { K.zx += s; } else if (e.key === 'ArrowUp') { K.zy -= s; } else if (e.key === 'ArrowDown') { K.zy += s; } else if (e.key === '+') { K.zz *= 1.25; } else if (e.key === '-') { K.zz /= 1.25; } });
    }
    U.beruehrt = function (x, y) { if (!w || w.tot) { return null; } const d = w.tipp(x, y); if (d === null) { WW.klang('papier'); } return d; };

    // ---------- the frame around a world ----------
    U.los = function () {
        wurzel = document.getElementById('seite'); fingerAn(document.getElementById('buehne'));
        E.zurueck = knopf('zurueck', 'buch', 'Zurück zum Buch', 58, () => WW.buch.zeige()); E.nacht = knopf('nacht', 'mond', 'Tag oder Nacht', 54, () => w.tag(!w.nacht)); E.glas = knopf('glas', 'glas', 'Hilfe vom Glühwürmchen', 60, () => { const h = w.hilfe(); if (!h) { WW.klang('falschort'); } });
        E.arten = el('div', 'arten', null, wurzel); for (const [a, i, n] of [['stoebern', 'hand', 'Stöbern'], ['suchen', 'lupe', 'Suchen'], ['raetseln', 'raetsel', 'Rätseln']]) { E[a] = knopf('art', i, n, 56, () => U.modus(a), E.arten); E[a].dataset.art = a; }
        E.lupen = el('div', 'lupen', null, wurzel); knopf('klein', 'plus', 'Größer', 30, () => { S.kamera.zz *= 1.35; }, E.lupen); knopf('klein', 'minus', 'Kleiner', 30, () => { S.kamera.zz /= 1.35; }, E.lupen);
        E.karte = el('div', 'suchkarte', null, wurzel); E.kbild = el('button', 'kbild', null, E.karte); E.kbild.type = 'button'; E.kbild.setAttribute('aria-label', 'Auftrag noch einmal hören'); tipp(E.kbild, () => { if (w.auftrag) { WW.sag(w.auftrag.a.satz, { vorrang: true }); E.kbild.classList.remove('wackelt'); void E.kbild.offsetWidth; E.kbild.classList.add('wackelt'); } });
        const r = el('div', 'krechts', null, E.karte); E.stufen = el('div', 'stufen', null, r); for (let i = 1; i <= 3; i++) { const b = el('button', 'stufe', null, E.stufen); b.type = 'button'; b.setAttribute('aria-label', ['Leicht', 'Mittel', 'Schwer'][i - 1]); for (let j = 0; j < i; j++) { b.appendChild(U.bild('i-stern', 20)); } tipp(b, () => { WW.klang('knopf'); w.st.stufe = i; WW.speichern(); w.neuerAuftrag(); }); } E.zahl = el('div', 'kzahl', '', r); E.weiter = knopf('klein weiter', 'weiter', 'Anderer Auftrag', 34, () => w.neuerAuftrag(), r);
        E.leiste = el('div', 'leiste', null, wurzel); E.rbuch = el('button', 'rbuch', null, E.leiste); E.rbuch.type = 'button'; E.rbuch.setAttribute('aria-label', 'Rätselbuch'); tipp(E.rbuch, () => { WW.klang('blaettern'); U.raetselbuch(); }); E.beutel = el('div', 'beutel rollt', null, E.leiste);
        E.zettel = el('div', 'zettel', null, wurzel); tipp(E.zettel, () => { if (E.zettel.dataset.satz) { WW.sag(E.zettel.dataset.satz, { vorrang: true }); } });
        E.blatt = el('div', 'schleier', null, wurzel); E.blatt.hidden = true; E.blatt.addEventListener('pointerdown', e => { if (e.target === E.blatt) { U.zu(); } });
        E.decke = el('div', 'decke', null, wurzel); E.dreh = el('div', 'dreh', null, E.decke); E.dreh.appendChild(U.bild('i-lupe', 92)); E.decke.hidden = true;
        document.body.dataset.ort = 'nichts';
        WW.an('nacht', n => { E.nacht.replaceChildren(U.bild(n ? 'i-sonne' : 'i-mond', 54)); }); WW.an('auftrag', zeigeAuftrag);
        WW.an('gefunden', (A, d, fertig) => { E.kbild.classList.add('gefunden'); zahl(A); if (fertig) { lob(A); setTimeout(() => { if (w && w.modus === 'suchen' && w.auftrag === A) { w.neuerAuftrag(); } }, 2300); } });
        WW.an('beutel', neu => beutel(neu)); WW.an('passtnicht', () => { E.leiste.classList.remove('wackelt'); void E.leiste.offsetWidth; E.leiste.classList.add('wackelt'); }); WW.an('schritt', () => rbuch()); WW.an('geloest', r => { zettel(r.ende, 9, r.bild); WW.sag(r.ende, { vorrang: true }); rbuch(); w.gewaehlt = w.def.raetsel.find(q => !w.geloest(q) && (q.schwer || 1) <= (r.schwer || 1)) || w.def.raetsel.find(q => !w.geloest(q)) || null; setTimeout(rbuch, 200); });
        WW.an('hinweis', (n, satz) => { const s = n < 3 ? (n === 1 ? 'Schau dich hier in der Gegend um.' : 'Genau hier ist es!') : (satz || 'Tippe hier!'); WW.sag(s, { vorrang: true }); if (w && w.modus === 'raetseln') { zettel(s, 7); } });
        WW.an('rad', id => U.radFeier(id)); WW.an('kaninchen', n => { if (n < 5) { WW.sag(WW.aus(['Da war das Kaninchen!', 'Husch, weg ist es!', 'Es hat es immer eilig.', 'Erwischt!']), {}); } });
    };
    U.welt = function (n, art) { w = n; document.body.dataset.ort = art || (n ? 'welt' : 'nichts'); finger.clear(); ziehen = kneifen = null; zettel(null); };
    U.modus = function (a) { w.modus = a; document.body.dataset.modus = a; for (const b of E.arten.children) { b.classList.toggle('an', b.dataset.art === a); } w.leuchtAus(); w.nimmInHand(null); zettel(null); WW.nutzung.aktiv('welt', w.id + '/' + a); if (a === 'suchen') { if (!w.auftrag || w.auftrag.fertig) { w.neuerAuftrag(); } else { zeigeAuftrag(w.auftrag); } } if (a === 'raetseln') { if (!w.gewaehlt || w.geloest(w.gewaehlt)) { w.gewaehlt = w.def.raetsel.find(r => !w.geloest(r)) || null; } beutel(); rbuch(); if (!w.st.buchgesehen) { w.st.buchgesehen = true; U.raetselbuch(); } else if (w.gewaehlt) { zettel(w.gewaehlt.text, 8, w.gewaehlt.bild); } } if (a === 'stoebern' && !w.st.gestoebert) { w.st.gestoebert = true; WW.sag('Tippe alles an! Alles hier lebt.', {}); } };

    // ---------- searching ----------
    function zahl(A) { E.zahl.replaceChildren(); if (A.n > 1) { for (let i = 0; i < A.n; i++) { E.zahl.appendChild(U.bild(i < A.da.length ? 'i-stern' : 'i-sternleer', 22)); } } else { E.zahl.textContent = w.st.such.filter(i => (w.def.such[i].st || 1) === (A.a.st || 1)).length + ' / ' + w.def.such.filter(a => (a.st || 1) === (A.a.st || 1)).length; } }
    function zeigeAuftrag(A) { if (w.modus !== 'suchen') { return; } const d = w.nachId[A.ziele[0]], a = A.a, b = a.bild || (d && d.istFigur ? d.typ.name : d && d.namen[0]); E.kbild.classList.remove('gefunden'); E.kbild.replaceChildren(U.bild(b, 104, w.v, { mine: 'freude' })); if (a.nur === 'nacht') { const m = U.bild('i-mond', 30); m.classList.add('eck'); E.kbild.appendChild(m); } for (const [i, s] of [...E.stufen.children].entries()) { s.classList.toggle('an', i + 1 === (w.st.stufe || 1)); } zahl(A); E.kbild.classList.add('neu'); setTimeout(() => E.kbild.classList.remove('neu'), 500); WW.sag(a.satz, { vorrang: true }); }
    let letztes = ''; const LOB = ['Gefunden!', 'Super!', 'Prima!', 'Du hast aber gute Augen!', 'Toll gemacht!', 'Wunderbar!', 'Da ist es ja!', 'Klasse!'];
    function lob(A) { let l; do { l = WW.aus(LOB); } while (l === letztes); letztes = l; WW.sag(l, {}); }

    // ---------- riddles ----------
    function rbuch() { if (!w || !w.def.raetsel.length) { return; } E.rbuch.replaceChildren(U.bild(w.gewaehlt ? w.gewaehlt.bild : 'i-buch', 54, w.v)); el('span', 'rzahl', w.geloestZahl + ' / ' + w.def.raetsel.length, E.rbuch); }
    function beutel(neu) {
        if (!w || !E.beutel || w.modus !== 'raetseln') { return; } const l = w.beutel(); E.beutel.replaceChildren(); if (!l.length) { E.beutel.appendChild(el('span', 'leer', 'Dein Beutel ist leer.')); }
        for (const n of l) { const i = (w.def.dinge || {})[n] || { bild: n, name: n }, b = el('button', 'ding' + (w.inHand === n ? ' an' : '') + ([].concat(neu || []).includes(n) ? ' frisch' : ''), null, E.beutel); b.type = 'button'; b.dataset.ding = n; b.setAttribute('aria-label', i.name); b.appendChild(U.bild(i.bild, 58, w.v)); greife(b, n); }
        const h = l.find(n => n === w.inHand); if (h) { const i = w.def.dinge[h]; if (i) { zettel(i.name, 2.5); } }
    }
    /** tap = take into the hand, drag = use where the finger lets go */
    function greife(b, n) {
        let id = null, x = 0, y = 0, geist = null; b.addEventListener('pointerdown', e => { e.stopPropagation(); id = e.pointerId; x = e.clientX; y = e.clientY; try { b.setPointerCapture(id); } catch (f) { /* tests */ } });
        b.addEventListener('pointermove', e => { if (e.pointerId !== id) { return; } if (!geist && Math.hypot(e.clientX - x, e.clientY - y) > 14) { geist = el('div', 'geist', null, wurzel); geist.appendChild(U.bild((w.def.dinge[n] || {}).bild || n, 78, w.v)); b.classList.add('weg'); } if (geist) { geist.style.transform = `translate(${e.clientX - 39}px, ${e.clientY - 52}px)`; } });
        const los = e => { if (e.pointerId !== id) { return; } id = null; b.classList.remove('weg'); if (geist) { geist.remove(); geist = null; if (e.type === 'pointercancel') { return; } const u = document.elementFromPoint(e.clientX, e.clientY), z = u && u.closest && u.closest('.ding'); w.inHand = n; if (z && z !== b) { w.kombiniere(n, z.dataset.ding); } else if (u && u.id === 'buehne') { w.tipp(e.clientX, e.clientY - 12); if (w.inHand === n) { w.nimmInHand(null); } } else { w.nimmInHand(null); } return; }
            WW.klang('knopf'); if (w.inHand && w.inHand !== n) { w.kombiniere(w.inHand, n); } else { w.nimmInHand(w.inHand === n ? null : n); } };
        b.addEventListener('pointerup', los); b.addEventListener('pointercancel', los); b.addEventListener('keydown', e => { if (e.key === 'Enter') { w.nimmInHand(w.inHand === n ? null : n); } });
    }
    U.raetselbuch = function () {
        const b = blatt('raetselblatt'); el('h2', null, 'Rätselbuch', b); el('p', 'unter', w.def.titel + ' – ' + w.geloestZahl + ' von ' + w.def.raetsel.length + ' gelöst', b); const g = el('div', 'rgitter rollt', null, b);
        for (const r of w.def.raetsel) { const k = el('button', 'rkarte' + (w.geloest(r) ? ' fertig' : '') + (r === w.gewaehlt ? ' an' : ''), null, g); k.type = 'button'; k.appendChild(U.bild(r.bild, 68, w.v)); const t = el('div', 'rtext', null, k); el('strong', null, r.titel, t); const s = el('span', 'rsterne', null, t); for (let i = 0; i < (r.schwer || 1); i++) { s.appendChild(U.bild('i-stern', 15)); } if (w.geloest(r)) { const h = U.bild('i-haken', 34); h.classList.add('eck'); k.appendChild(h); } let y0 = 0; k.addEventListener('pointerdown', e => { y0 = e.clientY; }); k.addEventListener('click', e => { if (Math.abs(e.clientY - y0) > 20 && e.clientY) { return; } WW.klang('blaettern'); if (w.geloest(r)) { zettel(r.ende, 8, r.bild); WW.sag(r.ende, { vorrang: true }); } else { w.gewaehlt = r; rbuch(); zettel(r.text, 11, r.bild); WW.sag(r.text, { vorrang: true }); } U.zu(); }); }
        const f = el('div', 'fuss', null, b), n = el('button', 'papierknopf leise', 'Alle Rätsel von vorn', f); halte(n, 2000, () => { w.st.raetsel = {}; w.st.dreh = {}; WW.speichern(true); U.zu(); WW.betrete(w.id, { modus: 'raetseln' }); }); const z = el('button', 'papierknopf', 'Zurück ins Bild', f); tipp(z, () => U.zu());
    };
    /** hold a button for ms; it fills up meanwhile */
    function halte(b, ms, fn) { let t = null; const an = e => { e.preventDefault(); b.classList.add('haelt'); b.style.setProperty('--ms', ms + 'ms'); clearTimeout(t); t = setTimeout(() => { b.classList.remove('haelt'); fn(); }, ms); }, ab = () => { clearTimeout(t); b.classList.remove('haelt'); }; b.addEventListener('pointerdown', an); for (const v of ['pointerup', 'pointerleave', 'pointercancel']) { b.addEventListener(v, ab); } }
    U.halte = halte;

    // ---------- notes, sheets ----------
    let zu = 0; function zettel(t, sek, bild) { clearTimeout(zu); if (!t) { E.zettel.classList.remove('an'); return; } E.zettel.replaceChildren(); if (bild) { E.zettel.appendChild(U.bild(bild, 54, w && w.v)); } el('span', null, t, E.zettel); E.zettel.dataset.satz = /[.!?]$/.test(t) ? t : ''; E.zettel.classList.add('an'); zu = setTimeout(() => E.zettel.classList.remove('an'), (sek || 6) * 1000); }
    U.zettel = zettel;
    function blatt(kl) { E.blatt.replaceChildren(); E.blatt.hidden = false; U.offen = true; const b = el('div', 'blatt ' + (kl || ''), null, E.blatt); return b; } U.blatt = blatt;
    U.zu = function () { if (E.blatt) { E.blatt.hidden = true; E.blatt.replaceChildren(); } U.offen = false; const f = U.beimZu; U.beimZu = null; if (f) { f(); } };
    U.decke = function (an) { E.decke.hidden = !an; };
    U.radFeier = function (id) {
        const b = blatt('feier'), bild = U.bild('rad-' + id, 210); bild.classList.add('dreht'); b.appendChild(bild); el('h2', null, 'Ein Zahnrad!', b); const n = WW.raeder(), satz = n >= 6 ? 'Das war das letzte Zahnrad! Schau ins Buch, die große Uhr wartet.' : 'Das Kaninchen schenkt dir ein Zahnrad der großen Uhr!'; el('p', null, satz, b); WW.sag(satz, { vorrang: true }); const r = el('div', 'radreihe', null, b); for (const x of WW.WELTEN) { const c = U.bild('rad-' + x, 46); if (!(WW.stand.welten[x] || {}).rad) { c.classList.add('fehlt'); } r.appendChild(c); }
        const f = el('div', 'fuss', null, b); tipp(el('button', 'papierknopf', 'Weiterspielen', f), () => U.zu()); tipp(el('button', 'papierknopf', 'Zum Buch', f), () => { U.zu(); WW.buch.zeige(); });
    };
    U.einstellungen = function () {
        const b = blatt('einst'); el('h2', null, 'Einstellungen', b); const E2 = WW.einst, zeile = (n, k) => { const l = el('label', 'zeile', null, b), i = el('input', null, null, l); i.type = 'checkbox'; i.checked = E2[k]; el('span', null, n, l); i.addEventListener('change', () => { E2[k] = i.checked; WW.einstSpeichern(); }); }; zeile('Geräusche', 'geraeusche'); zeile('Musik', 'musik'); zeile('Sprecherstimme', 'stimme');
        const l = el('label', 'zeile', null, b); el('span', null, 'Bildqualität', l); const s = el('select', null, null, l); for (const [v, n] of [['auto', 'Automatisch'], ['hoch', 'Hoch (scharf)'], ['spar', 'Sparsam (kühler)']]) { const o = el('option', null, n, s); o.value = v; o.selected = E2.qualitaet === v; } s.addEventListener('change', () => { E2.qualitaet = s.value; WW.einstSpeichern(); });
        el('p', 'klein', 'Kein Konto, keine Werbung, keine Daten verlassen das Gerät. Die Sprecherstimme ist computererzeugt. Die Bildqualität gilt ab dem nächsten Start.', b); el('p', 'klein', 'Fassung ' + (window.FRISCH && FRISCH.zustand !== 'aus' ? FRISCH.text() : WW.VERSION), b);
        const f = el('div', 'fuss', null, b), nz = el('button', 'papierknopf', 'Nutzung ansehen', f); tipp(nz, () => { U.zu(); if (window.NUTZUNG) { NUTZUNG.ansicht(true); } }); const neu = el('button', 'papierknopf leise', 'Alles von vorn (3 s halten)', f); halte(neu, 3000, () => { WW.neuAnfangen(); location.reload(); }); tipp(el('button', 'papierknopf', 'Fertig', f), () => U.zu());
    };
    WW.sag = (t, o) => { if (WW.stimme) { WW.stimme.sag(t, o); } };

    // ---------- going into a world: the page unfolds ----------
    WW.betrete = async function (id, o) {
        o = o || {}; U.welt(null); U.decke(true); S.laedt = true; try { if (WW.ton) { WW.ton.klangwelt({}); WW.ton.musik(null); } await new Promise(ok => setTimeout(ok, 30)); const n = await WW.oeffne(id, o); if (WW.ton && WW.ton.vorbereiten) { WW.ton.vorbereiten({ musik: n.def.musik || id, orte: [...new Set(n.orte.flatMap(x => Object.keys(x.klang || {})))].slice(0, 6), klaenge: ['aufklappen', 'gefunden', 'papier', 'funkel'] }); } if (!WW.test && o.aufbau !== false && !o.sofort) { for (const d of n.dinge) { d.auf = .001; } } const g = o.sofort ? 40 : 14; await WW.bereit(g); if (WW.jetzt !== n) { return n; } S.laedt = false; U.welt(n, n.def.art || 'welt'); U.decke(false); if (n.def.art) { return n; } WW.ton && WW.ton.musik(n.def.musik || id, { stufe: n.geloestZahl / 12, nacht: n.nacht }); U.modus(o.modus || 'stoebern'); if (!o.sofort && o.aufbau !== false) { WW.klang('aufklappen'); n.aufbau(1.1); WW.sag(n.def.titel + '!', {}); } return n; } catch (e) { S.laedt = false; U.decke(false); throw e; }
    };
    WW.an('einst', () => { if (WW.ton) { WW.ton.regler({ geraeusche: WW.einst.geraeusche ? 1 : 0, musik: WW.einst.musik ? 1 : 0, stimme: WW.einst.stimme ? 1 : 0 }); } }); setTimeout(() => WW.melde('einst'), 0);
    document.addEventListener('visibilitychange', () => { if (WW.ton) { if (document.hidden) { WW.ton.pause(); } else { WW.ton.weiter(); } } });
    if (WW.frage.get('bildrate') === '1') { const d = el('div', 'bildrate', '', document.body); let n = 0, t = performance.now(), l = 0; const f = () => { n++; const j = performance.now(); if (j - t > 500) { l = Math.round(n * 1000 / (j - t)); n = 0; t = j; d.textContent = `${l} B/s  ${S.dpr.toFixed(2)}x  Stufe ${S.stufe}  ${S.zaehler.dinge || 0} Dinge  ${S.zaehler.figuren || 0} Figuren  ${Math.round(WW.maler.bytes / 1e6)} MB  CPU ${Math.round(S.cpu || 0)} ms`; } requestAnimationFrame(f); }; f(); }
    if (WW.frage.get('zonen') === '1') { const c = el('canvas', 'zonen', null, document.body); setInterval(() => { if (!w) { return; } c.width = S.sicht.b; c.height = S.sicht.h; const x = c.getContext('2d'); x.font = '10px system-ui'; for (const d of w.dinge) { if (d.deko || !d.c.visible) { continue; } const k = w.schirmKasten(d), kl = Math.min(k[2] - k[0], k[3] - k[1]); x.strokeStyle = kl < 44 ? '#f33' : d.istFigur ? '#3cf' : '#ff3'; x.strokeRect(k[0], k[1], k[2] - k[0], k[3] - k[1]); x.fillStyle = '#fff'; x.fillText(d.id || d.bild.split(':')[1], k[0] + 2, k[1] + 10); } }, 200); }
})();
