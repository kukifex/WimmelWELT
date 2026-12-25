/* WimmelWELT - tests/t-welt.js: everything about ONE world.  index.html?welt=<id>&test=1&testname=t-welt&teil=<part>
     teil=daten    counts, ids, pictures, texts, solver (riddles in 300 random orders: always solvable, nothing can get lost)
     teil=raetsel  plays all riddles through real touches on the picture, riddles mixed at random, then loads the saved state again   (&von=0&bis=12)
     teil=suchen   every search task is found by a real touch; visible, reachable, big enough - its own time of day                 (&von=0&bis=40)
     teil=wild     wild tapping with many fingers, day / night, stories running on, memory, errors                                   */
(async function () {
    'use strict';
    const WW = window.WW, S = WW.buehne, M = WW.maler, U = WW.bedienung, q = WW.frage, teil = q.get('teil') || 'daten', fehler = [], hinweise = [], r = { teil }; let w = WW.jetzt; const def = w.def;
    const ok = (b, t) => { if (!b) { fehler.push(t); } return b; }, warte = ms => new Promise(f => setTimeout(f, ms)), pruefe = n => { (r.geprueft = r.geprueft || {})[n] = (r.geprueft[n] || 0) + 1; };
    /** let the game run fast: n simulated seconds */
    const laufe = async sek => { const n = Math.ceil(sek * 20); for (let i = 0; i < n; i++) { S.takt(.05, i % 20 !== 19); if (i % 40 === 39) { await warte(0); } } };
    const finger = (x, y, id) => { const c = document.getElementById('buehne'), o = { bubbles: true, cancelable: true, pointerId: id || 1, clientX: x, clientY: y, pointerType: 'touch', isPrimary: true, button: 0 }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); };
    /** bring a thing into view and give the point to touch; opens houses and barrels like a player would */
    async function hin(id, zoom) {
        const d = w.nachId[id]; if (!d) { throw new Error('gibt es nicht: ' + id); } if (d.o.nur && (d.o.nur === 'nacht') !== w.nacht) { w.tag(d.o.nur === 'nacht', true); S.nachtWert = S.nachtZiel; }
        if (d.haus && !d.haus.offen) { d.haus.oeffne(true).los(); await laufe(1); } if (d.o.unter && !w.hol(d.o.unter).stand) { const u = w.hol(d.o.unter); await tippAuf(d.o.unter); await laufe(.6); if (!u.stand) { u.stand = 1; u.zeigeStand(); hinweise.push(d.o.unter + ' ging nicht durch Antippen auf (' + id + ')'); } }
        const k0 = d.kasten(), zz = zoom || WW.klemm(Math.min(90 / Math.min(k0[2] - k0[0], k0[3] - k0[1]), 3.2), 1, 3.2); S.springe((k0[0] + k0[2]) / 2, (k0[1] + k0[3]) / 2, zz); S.takt(.02, true); const k1 = w.schirmKasten(d), dy = (k1[1] + k1[3]) / 2 - S.sicht.h / 2, dx = (k1[0] + k1[2]) / 2 - S.sicht.b / 2; S.springe(S.kamera.x + dx / S.kamera.z, S.kamera.y + dy / S.kamera.z, zz); S.takt(.02, true); await warte(0); return d;
    }
    /** a point on the thing where nothing covers it; null = completely covered or off the screen */
    function punkt(d) { const k = w.schirmKasten(d), b = S.sicht.b, h = S.sicht.h; let best = null; for (const [fx, fy] of [[.5, .5], [.5, .35], [.5, .65], [.35, .5], [.65, .5], [.3, .3], [.7, .3], [.3, .7], [.7, .7], [.5, .15], [.5, .85], [.15, .5], [.85, .5], [.2, .9], [.8, .9]]) { const x = k[0] + (k[2] - k[0]) * fx, y = k[1] + (k[3] - k[1]) * fy; if (x < 4 || x > b - 4 || y < 4 || y > h - 4) { continue; } const l = w.treffer(x, y, 2), i = l.indexOf(d); if (i < 0) { continue; } if (i === 0) { return [x, y, 0]; } if (!best || i < best[2]) { best = [x, y, i, l.slice(0, i).map(e => e.id || e.bild)]; } } return best; }
    async function tippAuf(id) { const d = await hin(id), p = punkt(d); if (!p) { return false; } finger(p[0], p[1]); S.takt(.03, true); return p; }
    const satzOk = (t, wo) => { ok(typeof t === 'string' && /[.!?]$/.test(t.trim()), wo + ': Satz fehlt oder endet nicht mit . ! ?: ' + t); if (WW.clips && t) { ok(WW.stimme.hat(t), wo + ': ohne Stimme: ' + t); } };

    // ---------- data and solver ----------
    async function daten() {
        const fig = w.dinge.filter(d => d.istFigur && !d.o.nichtZaehlen), dinge = w.dinge.filter(d => !d.istFigur && !d.deko), R = def.raetsel, N = +(q.get('halb') || 1);
        r.figuren = fig.length; r.figurtypen = new Set(fig.map(f => f.typ.name)).size; r.dinge = dinge.length; r.dingbilder = new Set(dinge.map(d => d.namen[0])).size; r.geschichten = (w.geschichten || []).length; r.auftraege = def.such.length; r.raetsel = R.length; r.haeuser = w.dinge.filter(d => d.innen).length; r.orte = def.orte.length; r.bilder = Object.keys(WW.bilder).filter(n => n.startsWith(w.v) && !n.includes('/')).length;
        ok(fig.length >= 60 * N, 'nur ' + fig.length + ' Figuren'); ok(r.figurtypen >= 32 * N, 'nur ' + r.figurtypen + ' verschiedene Figuren'); ok(dinge.length >= 100 * N, 'nur ' + dinge.length + ' reagierende Dinge'); ok(r.dingbilder >= 70 * N, 'nur ' + r.dingbilder + ' verschiedene Dinge'); ok(r.geschichten >= 10 * N, 'nur ' + r.geschichten + ' Geschichten'); ok(def.such.length >= 40 * N, 'nur ' + def.such.length + ' Suchaufträge'); ok(R.length === 12 || N < 1, R.length + ' Rätsel statt 12'); ok(R.filter(a => a.schwer === 3).length >= 3 * N, 'weniger als drei schwere Rätsel'); ok(r.haeuser >= 4 * N, 'nur ' + r.haeuser + ' Innenräume'); ok((def.kaninchen || []).length >= 8 * N, 'zu wenige Kaninchenverstecke'); ok(R.filter(a => a.kaninchen).length === 1, 'genau ein Rätsel braucht kaninchen: true'); ok(def.breite >= 4776 && def.hoehe >= 1668, 'Welt zu klein');
        for (const s of [1, 2, 3]) { ok(def.such.filter(a => (a.st || 1) === s).length >= 8 * N, 'zu wenige Suchaufträge der Stufe ' + s); } const saetze = new Set();
        def.such.forEach((a, i) => { const z = [].concat(a.ziel); z.forEach(id => ok(w.nachId[id], 'Suchauftrag ' + i + ': Ziel fehlt: ' + id)); ok((a.n || 1) <= z.length, 'Suchauftrag ' + i + ': n zu groß'); satzOk(a.satz, 'Suchauftrag ' + i); ok(!saetze.has(a.satz), 'Suchauftrag doppelt: ' + a.satz); saetze.add(a.satz); });
        const muster = {}, geben = {}; const alle = s => s.alle || [s]; const ids = new Set();
        for (const a of R) {
            ok(!ids.has(a.id), 'Rätsel doppelt: ' + a.id); ids.add(a.id); satzOk(a.text, a.id + '.text'); satzOk(a.ende, a.id + '.ende'); ok(a.titel, a.id + ' ohne Titel'); try { WW.typen[w.v + a.bild] || WW.finde(a.bild, w.v); } catch (e) { fehler.push(a.id + ': Bild fehlt'); } const n = a.schritte.reduce((s, x) => s + alle(x).length, 0); ok(n >= 3 && n <= 9, a.id + ': ' + n + ' Schritte (3 bis 8 sind richtig)');
            for (const x of a.schritte) { for (const s of alle(x)) { satzOk(s.hin, a.id + ' hin'); const z = [].concat(s.von || s.auf || s.tipp || s.folge || (s.stell ? Object.keys(s.stell) : [])); ok(z.length || s.mische, a.id + ': Schritt ohne Ziel'); z.forEach(id => ok(w.nachId[id], a.id + ': Ziel fehlt: ' + id)); if (s.stell) { for (const id in s.stell) { ok(w.nachId[id] && w.nachId[id].dreh_n > s.stell[id], a.id + ': ' + id + ' ist nicht drehbar oder hat zu wenig Stellungen'); } } for (const g of [].concat(s.gibt || s.nimm || [])) { ok(def.dinge[g], a.id + ': Gegenstand nicht in dinge: ' + g); ok(!geben[g], 'Gegenstand gibt es zweimal: ' + g); geben[g] = a.id; } const k = z.join(); if (!s.folge && !s.stell && k) { (muster[k] = muster[k] || []).push(a.id + (s.nutze ? ':' + s.nutze : '')); } } }
        }
        for (const g in def.dinge) { try { WW.finde(def.dinge[g].bild, w.v); } catch (e) { fehler.push('Gegenstand ohne Bild: ' + g); } } for (const k in muster) { const l = muster[k].filter(x => !x.includes(':')); if (new Set(l.map(x => x)).size > 1) { hinweise.push('Ziel ' + k + ' wird in mehreren Rätseln angetippt: ' + l.join()); } }
        // solver: any order of the riddles; a step may only need what is in the bag; nobody else may use it up
        for (let v = 0; v < 300; v++) { const z = WW.zufall('l' + v), st = R.map(() => ({ i: 0, t: [] })), bag = []; let offen = R.length, sch = 0; while (offen && sch++ < 900) { const mg = []; R.forEach((a, k) => { const s = st[k]; if (s.i >= a.schritte.length) { return; } alle(a.schritte[s.i]).forEach((x, j) => { if (!s.t.includes(j) && [].concat(x.nutze || [], x.mische || []).every(g => bag.includes(g))) { mg.push([k, j, x]); } }); }); if (!mg.length) { break; } const [k, j, x] = mg[Math.floor(z() * mg.length)]; if (!x.behalte) { for (const g of [].concat(x.nutze || [], x.mische || [])) { bag.splice(bag.indexOf(g), 1); } } bag.push(...[].concat(x.gibt || x.nimm || [])); st[k].t.push(j); if (st[k].t.length >= alle(R[k].schritte[st[k].i]).length) { st[k].i++; st[k].t = []; if (st[k].i >= R[k].schritte.length) { offen--; } } } if (offen) { fehler.push('Löser: Reihenfolge ' + v + ' bleibt stecken bei ' + R.filter((a, k) => st[k].i < a.schritte.length).map(a => a.id).join()); break; } if (v === 0) { r.rest = bag.slice(); if (bag.length) { hinweise.push('bleibt am Ende im Beutel: ' + bag.join()); } } }
        for (const o of def.orte) { ok(o.klang, 'Ort ohne Klang: ' + o.id); }
        // every glowing thing, every tapped thing must work: touch them all once
        let n = 0; w.modus = 'stoebern'; for (const d of w.dinge.slice()) { if (d.deko || d === (w.kan || {}).d) { continue; } try { d.r = null; d.faden = null; if (!d.haus) { w.antworte(d); n++; } } catch (e) { fehler.push('Antippen ' + (d.id || d.bild) + ': ' + e.message); } } await laufe(4); r.angetippt = n;
    }

    // ---------- riddles by touch ----------
    async function raetsel() {
        U.modus('raetseln'); U.zu(); w.ohneKaninchen = true; const R = def.raetsel.slice(+(q.get('von') || 0), +(q.get('bis') || 99)), z = WW.zufall(q.get('saat') || 'r'); let runde = 0; const plan = {}; r.schritte = 0;
        while (runde++ < 260) {
            const f = w.freie().filter(e => R.includes(e.r) && [].concat(e.s.nutze || [], e.s.mische || []).every(g => w.beutel().includes(g))); if (!f.length) { break; } const e = f[Math.floor(z() * f.length)], s = e.s, name = e.r.id + ' Schritt ' + (e.i + 1) + (e.j >= 0 ? '.' + (e.j + 1) : ''), fertig = () => w.schritte(e.r).find(x => x.i === e.i && x.j === e.j).fertig; plan[name] = (plan[name] || 0) + 1; if (plan[name] > 3) { fehler.push(name + ': geht durch Antippen nicht (' + JSON.stringify({ nimm: s.nimm, nutze: s.nutze, ziel: w.ziel(s) }) + ')'); w.erledige(e, w.nachId[w.ziel(s)]); await laufe(1); continue; }
            if (s.nacht != null && s.nacht !== w.nacht) { w.tag(s.nacht, true); }
            if (s.mische) { w.kombiniere(s.mische[0], s.mische[1]); }
            else if (s.folge) { for (const id of s.folge) { const p = await tippAuf(id); if (!p) { fehler.push(name + ': ' + id + ' ist verdeckt oder nicht zu sehen'); break; } await laufe(.5); if (fertig()) { break; } } }
            else if (s.stell) { for (const id in s.stell) { let n = 0; while ((w.drehStand[id] || 0) !== s.stell[id] && n++ < 14 && !fertig()) { const p = await tippAuf(id); if (!p) { fehler.push(name + ': ' + id + ' ist verdeckt oder nicht zu sehen'); break; } await laufe(.15); } } if (!fertig()) { const id = Object.keys(s.stell)[0], n = w.nachId[id].dreh_n; for (let i = 0; i < n && !fertig(); i++) { await tippAuf(id); await laufe(.1); } } }
            else { if (s.nutze) { w.nimmInHand(s.nutze); } const id = w.ziel(s), p = await tippAuf(id); if (!p) { fehler.push(name + ': ' + id + ' ist verdeckt oder nicht zu sehen'); } else if (p[2] > 1) { hinweise.push(name + ': ' + id + ' liegt hinter ' + p[3].join()); } }
            let t = 0; while (w.beschaeftigt && t++ < 60) { await laufe(.5); } if (t >= 60) { fehler.push(name + ': Szene endet nicht (über 30 s)'); w.beschaeftigt = null; } if (fertig()) { r.schritte++; pruefe('schritt'); } U.zu();
        }
        r.geloest = R.filter(a => w.geloest(a)).length; ok(r.geloest === R.length, 'nur ' + r.geloest + ' von ' + R.length + ' Rätseln gelöst'); r.beutel = w.beutel();
        // saved state: load the world again, everything must still be there, and every search target too
        WW.speichern(true); const lage = d => [Math.round(d.x / 4), Math.round(d.y / 4), d.weg]; await laufe(2); const vor = {}; for (const id in w.nachId) { vor[id] = lage(w.nachId[id]); } w = await WW.oeffne(def.id, { nacht: w.nacht }); w.ohneKaninchen = true; await laufe(1); for (const id in w.nachId) { const d = w.nachId[id], a = vor[id]; if (a && !d.fd && !d.istFigur && a[2] !== d.weg) { fehler.push('nach dem Neuladen ' + (d.weg ? 'fehlt ' : 'ist wieder da: ') + id); } }
        for (const a of def.such) { for (const id of [].concat(a.ziel)) { if (w.nachId[id] && w.nachId[id].weg) { fehler.push('Suchziel ' + id + ' ist nach den Rätseln verschwunden'); } } }
    }

    // ---------- search tasks by touch ----------
    async function suchen() {
        w.ohneKaninchen = true; U.modus('suchen'); const von = +(q.get('von') || 0), bis = Math.min(def.such.length, +(q.get('bis') || 99)); r.gefunden = 0; r.klein = [];
        for (let i = von; i < bis; i++) {
            const a = def.such[i], A = w.neuerAuftrag(i), n = a.n || 1; if (a.nur) { S.nachtWert = S.nachtZiel; } const min = (a.st || 1) === 1 ? 80 : 44; let k = 0;
            for (const id of A.ziele) { if (k >= n) { break; } const zeiten = a.nur || (w.nachId[id] && w.nachId[id].o.nur) ? [a.nur === 'nacht' || w.nachId[id].o.nur === 'nacht'] : [false, true]; for (const nacht of zeiten) { w.tag(nacht, true); S.nachtWert = S.nachtZiel; const d = await hin(id), p = punkt(d), kk = w.schirmKasten(d); if (!d.c.visible) { fehler.push('Auftrag ' + i + ': ' + id + ' ist ' + (nacht ? 'nachts' : 'am Tag') + ' nicht zu sehen'); continue; } if (!p || p[2] > 2) { fehler.push('Auftrag ' + i + ': ' + id + ' ist ' + (nacht ? 'nachts' : 'am Tag') + ' verdeckt' + (p ? ' von ' + p[3].join() : '')); } const gr = Math.max(kk[2] - kk[0], kk[3] - kk[1]) / S.kamera.z * S.zmax; if (gr < min) { fehler.push('Auftrag ' + i + ': ' + id + ' ist selbst ganz nah nur ' + Math.round(gr) + ' Pixel groß'); } }
                const p = await tippAuf(id); if (p) { k = A.da.length; } }
            await laufe(.1); if (A.fertig) { r.gefunden++; pruefe('auftrag'); } else { fehler.push('Auftrag ' + i + ' nicht gefunden: ' + a.satz + ' (' + A.da.length + ' von ' + n + ')'); }
        }
    }

    // ---------- wild play ----------
    async function wild() {
        const z = WW.zufall(q.get('saat') || 'wild'), t0 = performance.now(), bis = +(q.get('sek') || 34) * 1000; let n = 0; r.mb = []; const modi = ['stoebern', 'suchen', 'raetseln'];
        while (performance.now() - t0 < bis) { for (let i = 0; i < 6; i++) { finger(z.von(0, S.sicht.b), z.von(0, S.sicht.h), 10 + i); n++; } if (n % 60 === 0) { S.springe(z.von(0, def.breite), z.von(0, def.hoehe), z.von(.5, 2.6)); } if (n % 300 === 0) { U.zu(); w.tag(z() < .5); } if (n % 420 === 0) { U.modus(z.aus(modi)); if (z() < .5) { w.hilfe(); } } if (n % 90 === 0 && U.offen) { U.zu(); } if (n % 6000 === 0 && r.mb.length < 12) { r.mb.push(Math.round(M.bytes / 1e6)); } await laufe(.4); }
        r.getippt = n; r.spitzeMB = Math.round(M.spitze / 1e6); r.teilchen = S.teilchen.length; r.erzaehlt = w.erzaehlt || {}; const offen = (w.geschichten || []).filter(g => !(w.erzaehlt || {})[g]); if (offen.length) { hinweise.push('Geschichten noch nicht zu Ende erzählt: ' + offen.join()); } r.simuliert = Math.round(w.uhr); ok(M.spitze < 330e6, 'zu viel Bildspeicher: ' + r.spitzeMB + ' MB'); for (const d of w.dinge) { if (!(Number.isFinite(d.x) && Number.isFinite(d.y))) { fehler.push('Ort kaputt: ' + d.id); } } r.dinge = w.dinge.length; r.faeden = w.faeden.length;
    }
    const uhr = setInterval(() => WW.berichte(Object.assign({ laeuft: true, fehler: fehler.slice(0, 40) }, r)), 6000); S.pause(true);
    try { await { daten, raetsel, suchen, wild }[teil](); } catch (e) { fehler.push('Test abgebrochen: ' + (e.stack || e)); }
    if (WW.clips && WW.stimme.ohneClip.length) { fehler.push('ohne Stimme: ' + WW.stimme.ohneClip.slice(0, 20).join(' | ')); }
    clearInterval(uhr); for (const f of WW.fehlerliste) { fehler.push('Skriptfehler: ' + f); } WW.berichte(Object.assign({ fertig: true, ok: !fehler.length, welt: def.id, fehler: fehler.slice(0, 60), hinweise: hinweise.slice(0, 40) }, r));
})();
