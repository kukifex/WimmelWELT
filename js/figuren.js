/* WimmelWELT - figuren.js: paper puppets with joints. A figure type = a tree of parts; each part is a picture whose (0, 0) is its joint.

     WW.figurtyp('baeckerin', WW.puppe.mensch({ kleid: '#c23b4a', hut: 'kochmuetze', nase: 'knubbel' }));
     WW.figurtyp('minka', WW.puppe.katze({ fell: '#e08a3c' }));
   Part: { n: name, an: parent (none = root), x, y: joint in the parent's coordinates, z: order (small = behind), male(k) or
   varianten { name: male } (e.g. faces), hand: true = things can be held here }.  Figures look to the RIGHT.
   Movements live in leben.js; they turn parts by name: kopf koerper armH unterH armV unterV beinH beinV (H = behind, V = in front) schwanz schwanz2 ... */
(function () {
    'use strict';
    const WW = self.WW, F = WW.form, T = WW.teile, TINTE = WW.TINTE, { hell, dunkel, misch } = WW.farbe;
    const { kreis, oval, recht, rund, viel, glatt, stern, herz, tropfen, blatt, wolke } = F;
    WW.typen = WW.typen || {};
    WW.figurtyp = function (name, def) {
        def.name = WW.vorsilbe + name; def.v = WW.vorsilbe; def.bilder = [];
        const da = new Set(), l = []; while (l.length < def.teile.length) { const n = l.length; for (const t of def.teile) { if (!da.has(t.n) && (!t.an || da.has(t.an))) { da.add(t.n); l.push(t); } } if (l.length === n) { throw new Error('Gelenk ohne Eltern in ' + name); } } def.teile = l;      // parents first
        for (const t of def.teile) {
            if (t.varianten) { t.bild = {}; for (const v in t.varianten) { t.bild[v] = WW.bild(name + '/' + t.n + '.' + v, t.varianten[v]); def.bilder.push(t.bild[v]); } }
            else { t.bild = WW.bild(name + '/' + t.n, t.male); def.bilder.push(t.bild); }
        }
        WW.typen[def.name] = def; return def;
    };
    WW.findeTyp = (name, v) => { const t = WW.typen[(v || '') + name] || WW.typen[name]; if (!t) { throw new Error('Figur fehlt: ' + (v || '') + name); } return t; };
    const P = WW.puppe = {};
    const K = { kante: 1.5, schatten: 2.6 }, KF = { kante: 1.1, schatten: 1.8 };

    // ---------- faces: five moods for every head. x0,y0 middle between the eyes, a distance, r eye size ----------
    function gesichter(o) {
        const { x, y, a, r } = o, m = o.mund || { x, y: y + r * 3.2, b: a * .8 }, br = o.braue, bf = o.brauenfarbe || TINTE, extra = o.extra || (() => { });
        const augen = (k, p) => { for (const s of [-1, 1]) { k.auge(x + s * a / 2, y, r * (s < 0 ? .94 : 1), Object.assign({ iris: o.iris, weiss: o.weiss, schlitz: o.schlitz, pupille: o.pupille, blick: [.35, .1] }, p)); } };
        const braue = (k, d, n) => { if (br !== false) { for (const s of [-1, 1]) { k.linie(`M${x + s * a / 2 - r * 1.05} ${y - r * 1.75 - d + (s > 0 ? n : -n) * r * -.45}Q${x + s * a / 2} ${y - r * 2.15 - d} ${x + s * a / 2 + r * 1.05} ${y - r * 1.75 - d + (s > 0 ? -n : n) * r * -.45}`, bf, o.brauenbreite || r * .42); } } };
        const lippe = o.lippe || '#7a2436';
        return {
            normal(k) { augen(k, {}); braue(k, 0, 0); k.linie(`M${m.x - m.b * .42} ${m.y}Q${m.x} ${m.y + m.b * .28} ${m.x + m.b * .46} ${m.y - 1}`, lippe, Math.max(1.3, r * .34)); extra(k, 'normal'); },
            freude(k) { for (const s of [-1, 1]) { const u = x + s * a / 2; k.linie(`M${u - r} ${y + r * .4}Q${u} ${y - r * 1.2} ${u + r} ${y + r * .4}`, TINTE, r * .42); } braue(k, 1.5, 0); k.druck(`M${m.x - m.b * .5} ${m.y - 1.5}Q${m.x} ${m.y + 1} ${m.x + m.b * .52} ${m.y - 2}Q${m.x + m.b * .3} ${m.y + m.b * .62} ${m.x} ${m.y + m.b * .6}Q${m.x - m.b * .34} ${m.y + m.b * .58} ${m.x - m.b * .5} ${m.y - 1.5}Z`, '#5a1626'); k.druck(oval(m.x + 1, m.y + m.b * .42, m.b * .24, m.b * .13), '#e8788a'); extra(k, 'freude'); },
            staunen(k) { augen(k, { pupille: .34, blick: [.2, -.15] }); braue(k, 3, 0); k.druck(oval(m.x, m.y + 1.5, m.b * .2, m.b * .27), '#5a1626'); extra(k, 'staunen'); },
            schlaf(k) { augen(k, { zu: true }); k.linie(`M${m.x - m.b * .22} ${m.y + 1}q${m.b * .22} ${m.b * .14} ${m.b * .44} 0`, lippe, Math.max(1.2, r * .3)); extra(k, 'schlaf'); },
            boese(k) { augen(k, { lid: .32, lidfarbe: o.lidfarbe || dunkel(o.haut || '#d9a27a', .2) }); braue(k, -1.6, 1.4); k.linie(`M${m.x - m.b * .4} ${m.y + 2.5}Q${m.x} ${m.y - m.b * .22} ${m.x + m.b * .42} ${m.y + 2}`, lippe, Math.max(1.3, r * .36)); extra(k, 'boese'); }
        };
    }

    // ---------- heads. All sit on the neck joint (0, 0) and reach up to about y = -52 ----------
    const HAUT = { hell: '#f4cfac', rosig: '#efbd9c', braun: '#b67a4e', dunkel: '#7d4c33', oliv: '#d8aa78', gruen: '#8fbf6a', blau: '#8fb8d0', grau: '#a9a6b4' };
    function haare(k, o, hinten) {
        const f = o.haar || '#5a3626', art = o.frisur || 'kurz', m = { kante: 1.3, schatten: 2.2, muster: 'fell', mg: 9 };
        if (hinten) {
            if (art === 'lang') { k.teil('M-24 -30Q-32 0 -27 24Q-8 30 6 20L16 -30Z', f, m); }
            else if (art === 'zopf') { k.teil('M-18 -20Q-34 -8 -29 14Q-26 28 -19 34Q-20 20 -14 6L-6 -12Z', f, m); k.teil(rund(-29, 16, 12, 5, 2), o.band || '#d8524a', KF); }
            else if (art === 'zoepfe') { for (const s of [-1, 1]) { k.teil(`M${s * 15} -22Q${s * 36} -18 ${s * 32} 6Q${s * 30} 14 ${s * 25} 17Q${s * 24} 0 ${s * 13} -8Z`, f, m); k.teil(kreis(s * 30, 3, 3.6), o.band || '#d8524a', KF); } }
            else if (art === 'locken') { k.teil(wolke(-1, -26, 66, 58, 3), f, Object.assign({}, m, { muster: 'wolle', mg: 10 })); }
            else if (art === 'dutt') { k.teil(kreis(-10, -56, 11), f, m); }
            else if (art === 'wild') { k.teil('M-20 4L-36 0L-28 -12L-42 -18L-29 -26L-38 -40L-23 -40L-24 -56L-9 -48L0 -60L8 -48L24 -54L22 -38L34 -34L24 -24L34 -10L20 -8Z', f, m); }
            else if (art === 'welle') { k.teil('M-20 -40Q-40 -14 -30 10Q-36 22 -26 34Q-12 30 -14 12L-4 -6L14 -4Q28 6 24 22Q34 14 28 -6Q30 -30 14 -44Z', f, m); }
            return;
        }
        if (art === 'glatze') { return; }
        if (art === 'locken') { k.teil(wolke(-2, -44, 50, 22, 5), f, Object.assign({}, m, { muster: 'wolle', mg: 9 })); return; }
        if (art === 'halbglatze') { k.teil('M-21 -36Q-28 -18 -20 -8Q-16 -14 -16 -28Z', f, m); return; }
        if (art === 'punk') { k.teil('M-14 -44L-16 -62L-6 -52L-2 -70L5 -54L14 -66L13 -46Q0 -52 -14 -44Z', f, m); return; }
        k.teil(art === 'pony' ? 'M-22 -20Q-27 -50 0 -51Q26 -50 22 -26Q16 -33 0 -33Q-14 -33 -17 -20Z' : 'M-22 -16Q-28 -50 0 -51Q25 -50 22 -28Q14 -34 6 -42Q-4 -32 -16 -31Q-16 -22 -22 -16Z', f, m);
    }
    function hut(k, o) {
        const h = o.hut, f = o.hutfarbe || '#4a3560', b = o.hutband || '#e6a93c'; if (!h) { return; }
        const S = { kante: 1.6, schatten: 3.4 };
        if (h === 'hexe') { k.teil('M-20 -43Q-14 -64 -10 -84Q-8 -100 -30 -106Q-6 -112 4 -94Q12 -70 20 -45Q0 -38 -20 -43Z', f, Object.assign({ muster: o.hutmuster, mf: o.hutmf, mg: 12 }, S)); k.teil('M-20 -43Q-18 -52 -16 -56Q0 -50 17 -56Q19 -50 20 -45Q0 -38 -20 -43Z', b, KF); k.teil(rund(-4, -55, 10, 9, 2) + rund(-1.5, -52.5, 5, 4, 1), '#f3d27a', { kante: .8, schatten: 1, regel: 'evenodd' }); k.teil('M-42 -36Q-22 -50 0 -49Q24 -50 42 -40Q24 -33 0 -35Q-22 -35 -42 -36Z', hell(f, .06), S); }
        else if (h === 'zylinder') { k.teil('M-17 -44L-20 -84Q0 -90 20 -84L17 -44Z', f, S); k.teil('M-17 -44L-18 -56Q0 -51 18 -56L17 -44Z', b, KF); k.teil('M-32 -43Q0 -53 32 -43Q0 -34 -32 -43Z', hell(f, .08), S); }
        else if (h === 'kochmuetze') { k.teil(wolke(0, -68, 58, 36, 6), '#fbf4e6', S); k.teil('M-20 -42L-22 -60Q0 -54 22 -60L20 -42Q0 -36 -20 -42Z', '#fffaf0', S); }
        else if (h === 'krone') { k.g(0, -43, 0, 1, q => T.krone(q, { b: 38, farbe: o.hutfarbe })); }
        else if (h === 'diadem') { k.teil('M-19 -42Q0 -50 20 -42L16 -48L10 -47L8 -55L1 -49L0 -62L-5 -49L-10 -55L-12 -47Z', o.hutfarbe || '#f3d27a', KF); k.teil(tropfen(0, -49, 3), b, { kante: .6, schatten: 1 }); }
        else if (h === 'muetze') { k.teil('M-22 -38Q-24 -62 0 -62Q24 -62 22 -40Z', f, Object.assign({ muster: 'streifen', mg: 8, mf: 'rgba(255,255,255,.18)' }, S)); k.teil(rund(-24, -44, 48, 10, 5), hell(f, .25), Object.assign({ muster: 'streifen', mg: 5, mf: 'rgba(40,20,60,.18)' }, KF)); k.teil(kreis(0, -65, 7), b, KF); }
        else if (h === 'schlafmuetze' || h === 'zipfel') { k.teil('M-22 -38Q-22 -58 -4 -66Q-20 -82 -42 -66Q-24 -92 4 -76Q22 -64 22 -40Q0 -34 -22 -38Z', f, Object.assign({ muster: h === 'zipfel' ? undefined : 'streifen', mg: 12, mf: 'rgba(255,255,255,.35)' }, S)); k.teil(rund(-24, -44, 48, 9, 4), '#fbf0dc', KF); k.teil(kreis(-42, -64, 6), '#fbf0dc', KF); }
        else if (h === 'kopftuch') { k.teil('M-24 -14Q-30 -52 0 -54Q28 -52 24 -26Q18 -40 2 -41Q-14 -40 -18 -14Q-22 -4 -30 2Q-30 -8 -24 -14Z', f, Object.assign({ muster: o.hutmuster || 'punkte', mf: o.hutmf || 'rgba(255,255,255,.6)', mg: 9 }, S)); }
        else if (h === 'strohhut') { k.teil('M-17 -42Q-17 -62 0 -62Q18 -62 17 -42Z', '#e3bd62', Object.assign({ muster: 'karo', mg: 6, mf: 'rgba(120,70,20,.3)' }, S)); k.teil('M-17 -42L-17 -49Q0 -44 17 -49L17 -42Z', b, KF); k.teil(oval(0, -42, 38, 7), '#eccb7a', Object.assign({ muster: 'quer', mg: 4, mf: 'rgba(120,70,20,.2)' }, S)); }
        else if (h === 'narr') { for (const [s, c] of [[-1, f], [1, b]]) { k.teil(`M0 -58Q${s * 12} -66 ${s * 34} -54Q${s * 40} -46 ${s * 36} -36Q${s * 28} -46 ${s * 21} -36Q0 -34 0 -40Z`, c, S); k.teil(kreis(s * 36, -34, 4.5), '#f3d27a', KF); } }
        else if (h === 'helm') { k.teil('M-24 -26Q-26 -60 0 -62Q26 -60 24 -26L15 -28V-36H-10V-24Z', '#a9adbd', S); k.teil('M-2 -62Q-22 -84 -34 -62Q-18 -66 -2 -56Z', b, S); }
        else if (h === 'kranz') { for (let i = 0; i < 6; i++) { T.bluete(k, { x: -20 + i * 8, y: -43 - Math.sin(i / 5 * 3.14) * 6, r: 6, farbe: i % 2 ? b : (o.hutfarbe || '#e8688a') }); } }
        else if (h === 'kappe') { k.teil('M-22 -38Q-22 -60 0 -60Q22 -60 22 -40Z', f, S); k.teil('M4 -44Q30 -48 40 -36Q22 -36 6 -36Z', hell(f, .1), S); }
        else if (h === 'turban') { k.teil(wolke(0, -51, 54, 26, 3), f, S); k.linie('M-22 -44Q0 -62 22 -48M-24 -52Q-2 -68 20 -56', dunkel(f, .3), 1.6); k.teil(tropfen(2, -52, 5), b, KF); }
        else if (h === 'federhut') { k.teil('M-18 -42Q-16 -60 2 -60Q20 -58 19 -42Z', f, S); k.teil('M-36 -44Q0 -54 38 -48Q30 -36 0 -37Q-24 -36 -36 -44Z', hell(f, .08), S); k.teil('M-10 -50Q-34 -60 -42 -84Q-14 -80 -4 -50Z', b, Object.assign({ muster: 'fell', mg: 6 }, KF)); }
        else if (h === 'pilz') { k.g(0, -38, 0, 1, q => { q.teil('M-34 0Q-32 -34 0 -36Q32 -34 34 0Q0 -12 -34 0Z', f, S); for (const [x, y, r] of [[-16, -18, 5], [4, -26, 6], [20, -14, 4]]) { q.druck(kreis(x, y, r), '#fff4dc'); } }); }
        else if (h === 'schleife') { k.teil('M0 -50L-20 -62Q-24 -50 -18 -42ZM0 -50L20 -62Q24 -50 18 -42Z', f, KF); k.teil(kreis(0, -51, 4.5), dunkel(f, .15), KF); }
        else { throw new Error('Hut unbekannt: ' + h); }
    }
    P.huete = 'hexe zylinder kochmuetze krone diadem muetze schlafmuetze zipfel kopftuch strohhut narr helm kranz kappe turban federhut pilz schleife'.split(' ');
    P.frisuren = 'kurz lang zopf zoepfe locken dutt wild welle glatze halbglatze punk pony'.split(' ');
    P.koepfe = 'mensch katze maus hase hund fuchs baer frosch eule troll schwein igel dachs ziege waschbaer eichhorn schaf'.split(' ');

    // head pictures: { hinten(k)?, kopf(k), gesicht }
    function kopf(o) {
        const art = o.kopf || 'mensch', h = HAUT[o.haut] || o.haut || HAUT.hell, r = {};
        if (art === 'mensch' || art === 'troll') {
            const tr = art === 'troll', oo = tr ? Object.assign({ frisur: 'wild' }, o) : o, hh = tr && !o.haut ? '#8fae6a' : h;
            r.kopf = k => {
                haare(k, oo, true);
                if (tr || o.ohren === 'spitz') { k.teil('M-17 -28Q-44 -44 -40 -26Q-34 -12 -18 -16Z', hh, K); } else { k.teil(oval(-19, -22, 5, 7), hh, KF); }
                k.teil(tr ? 'M-23 -30Q-22 -51 0 -51Q23 -51 24 -30Q30 -12 17 -1Q0 8 -16 0Q-30 -10 -23 -30Z' : o.dick ? 'M-21 -30Q-20 -49 1 -49Q22 -49 22 -30Q27 -12 15 -1Q0 6 -14 0Q-27 -10 -21 -30Z' : 'M-20 -30Q-20 -49 1 -49Q21 -49 21 -29Q22 -10 12 -1Q1 5 -9 0Q-20 -9 -20 -30Z', hh, K);
                k.druck(oval(-9, -13, 5.5, 4), o.backe || '#e2574a', { a: .28, weich: 3 }); k.druck(oval(15, -13, 5, 4), o.backe || '#e2574a', { a: .28, weich: 3 });
                haare(k, oo, false); hut(k, oo);
            };
            const nase = (k) => { const n = o.nase || (tr ? 'gross' : 'klein'), f = misch(hh, '#d0604a', .22); if (n === 'klein') { k.linie('M4 -20q5 5 -1 6', dunkel(hh, .45), 1.8); } else if (n === 'spitz') { k.teil('M2 -23L19 -14Q9 -9 1 -13Z', f, KF); } else if (n === 'krumm') { k.teil('M1 -25Q18 -24 21 -9Q14 -14 8 -10Q0 -10 1 -25Z', f, KF); k.druck(kreis(12, -17, 1.8), dunkel(hh, .4)); } else if (n === 'gross') { k.teil(oval(6, -16, 9, 7.5), f, KF); } else { k.teil(kreis(5, -16, 5.4), f, KF); } };
            const bart = (k) => { const b = o.bart, f = o.bartfarbe || o.haar || '#8a8494', m = { kante: 1.2, schatten: 2, muster: 'fell', mg: 7 }; if (b === 'voll') { k.teil('M-19 -18Q-22 8 -4 18Q14 22 21 0L20 -17Q14 -8 4 -9Q-10 -8 -19 -18Z', f, m); } else if (b === 'lang') { k.teil('M-19 -18Q-24 20 0 50Q24 24 21 0L20 -17Q14 -8 4 -9Q-10 -8 -19 -18Z', f, m); } else if (b === 'spitz') { k.teil('M-4 -3Q4 -1 10 -3L4 13Z', f, m); } else if (b === 'schnauz') { k.teil('M4 -13Q-6 -14 -13 -5Q-4 -4 4 -8Q12 -4 21 -6Q14 -14 4 -13Z', f, m); } };
            const brille = (k) => { if (o.brille) { for (const x of [-6, 11]) { k.linie(kreis(x, -26, 8), o.brille === true ? '#c79a3a' : o.brille, 1.9); k.druck(kreis(x, -26, 8), '#ffffff', { a: .14 }); } k.linie('M2 -26h1', '#c79a3a', 2); } };
            r.gesicht = gesichter({ x: 2.5, y: -26, a: 17, r: tr ? 4.6 : 4.3, iris: o.iris || '#5a7a4a', haut: hh, brauenfarbe: o.haar || '#4a3026', mund: { x: 4, y: o.bart ? -5.5 : -8, b: 15 }, lippe: o.lippe, extra: k => { if (o.bart && o.bart !== 'schnauz') { bart(k); } nase(k); if (o.bart === 'schnauz') { bart(k); } brille(k); if (o.sommer) { for (const [x, y] of [[-10, -17], [-7, -14.5], [13, -17], [16, -14.5]]) { k.druck(kreis(x, y, 1), '#b0623a'); } } } });
            if (o.bart && o.bart !== 'schnauz' && o.bart !== 'spitz') { const alt = r.gesicht; for (const v in alt) { const f = alt[v]; alt[v] = k => { bart(k); const b = o.bart; o.bart = null; f(k); o.bart = b; k.linie('M-4 -6Q4 -2 12 -6', '#7a2436', 1.8); }; } }
            return r;
        }
        const f = o.fell || { katze: '#e08a3c', maus: '#a9a0ad', hase: '#f6efe4', hund: '#b07c4c', fuchs: '#d9682e', baer: '#7d5238', frosch: '#6faa4a', eule: '#a07a56', schwein: '#efa6a0', igel: '#c9a07c', dachs: '#5b5663', ziege: '#e9e2d6', waschbaer: '#8d8a95', eichhorn: '#c9602e', schaf: '#f3ead8' }[art], bauch = o.bauch || hell(f, .45), rosa = '#ef9aa5', M = Object.assign({ muster: 'fell', mg: 8 }, K);
        const schnurr = k => { k.linie('M-15 -13L-30 -17M-15 -10L-30 -8M20 -13L34 -18M20 -10L34 -9', '#fff6e4', 1.1, { a: .9 }); };
        r.kopf = k => {
            if (art === 'katze') { for (const [s, w] of [[-1, 1], [1, 1]]) { k.teil(`M${s * 5} -44L${s * 22} -62L${s * 24} -30Z`, f, M); k.druck(viel(s * 11, -45, s * 20, -55, s * 21, -37), rosa); } k.teil('M-24 -26Q-24 -48 0 -48Q25 -48 25 -26Q26 -4 0 -1Q-25 -4 -24 -26Z', f, M); if (o.muster !== 'ohne') { k.linie('M-4 -46V-36M4 -46V-36M0 -47V-33M-24 -24L-15 -22M-23 -17L-15 -17M25 -24L17 -22', dunkel(f, .38), 2.6); } k.druck('M-10 -14Q0 -22 12 -14Q12 -3 1 -2Q-10 -3 -10 -14Z', bauch); if (o.fleck) { k.druck(oval(11, -28, 11, 12), o.fleck, { a: .9 }); } }
            else if (art === 'maus') { for (const s of [-1, 1]) { k.teil(kreis(s * 19, -46, 15), f, M); k.druck(kreis(s * 19, -45, 9.5), rosa); } k.teil('M-20 -26Q-18 -44 0 -44Q18 -44 24 -22Q36 -12 30 -6Q14 2 -4 -1Q-20 -6 -20 -26Z', f, M); }
            else if (art === 'hase') { for (const [s, w] of [[-1, -.16], [1, .12]]) { k.g(s * 9, -42, w, 1, q => { q.teil('M-7 4Q-12 -30 0 -52Q12 -30 7 4Z', f, M); q.druck('M-3 0Q-6 -26 0 -42Q6 -26 3 0Z', rosa); }); } k.teil('M-21 -24Q-21 -46 0 -46Q22 -46 23 -24Q24 -2 1 -1Q-21 -3 -21 -24Z', f, M); k.druck(oval(2, -9, 11, 7.5), '#ffffff', { a: .8 }); }
            else if (art === 'hund') { k.teil('M-20 -26Q-20 -46 0 -46Q20 -46 22 -28Q34 -20 32 -8Q18 1 0 0Q-20 -4 -20 -26Z', f, M); k.druck('M4 -20Q28 -22 31 -8Q16 0 4 -3Z', bauch); k.teil('M-14 -44Q-34 -42 -32 -14Q-24 -4 -16 -18Z', dunkel(f, .3), M); k.teil('M12 -46Q26 -48 27 -30Q22 -24 15 -34Z', dunkel(f, .22), M); }
            else if (art === 'fuchs' || art === 'dachs' || art === 'waschbaer') { for (const s of [-1, 1]) { k.teil(art === 'fuchs' ? `M${s * 5} -42L${s * 21} -62L${s * 24} -28Z` : kreis(s * 17, -44, 8), f, M); k.druck(art === 'fuchs' ? viel(s * 12, -44, s * 19, -54, s * 20, -38) : kreis(s * 17, -44, 4), '#3b2430'); } k.teil('M-24 -30Q-20 -47 0 -47Q20 -47 26 -30Q34 -14 34 -10Q16 0 0 0Q-22 -8 -24 -30Z', f, M); if (art === 'fuchs') { k.druck('M-23 -22Q-10 -22 0 -12Q14 -20 27 -24Q34 -14 33 -10Q16 -1 0 -1Q-18 -6 -23 -22Z', '#fbf0dc'); } else if (art === 'dachs') { k.druck('M-5 -47Q-4 -24 0 -12Q14 -10 33 -10Q16 -1 0 -1Q-20 -6 -23 -22L-18 -40Q-16 -20 -9 -20Q-12 -36 -5 -47Z', '#f6efe4'); } else { k.druck('M-23 -30Q0 -38 27 -30Q24 -16 12 -18Q2 -24 -8 -18Q-20 -16 -23 -30Z', '#3f3a48'); k.druck('M0 -14Q18 -20 33 -10Q16 -1 0 -1Q-10 -4 0 -14Z', '#f6efe4'); } }
            else if (art === 'baer') { for (const s of [-1, 1]) { k.teil(kreis(s * 18, -44, 10), f, M); k.druck(kreis(s * 18, -43, 5.5), bauch); } k.teil('M-25 -26Q-25 -49 0 -49Q26 -49 26 -26Q26 -1 0 0Q-25 -2 -25 -26Z', f, M); k.druck(oval(4, -12, 13, 9.5), bauch); }
            else if (art === 'frosch') { for (const s of [-1, 1]) { k.teil(kreis(s * 12 + 2, -40, 11), f, K); } k.teil('M-28 -18Q-26 -40 0 -40Q28 -40 30 -18Q26 0 0 0Q-26 0 -28 -18Z', f, K); k.druck('M-22 -12Q0 2 25 -12Q20 -1 0 -1Q-18 -1 -22 -12Z', bauch); }
            else if (art === 'eule') { k.teil('M-26 -56L-15 -46H17L28 -56Q30 -30 26 -14Q16 1 0 0Q-18 1 -25 -14Q-29 -30 -26 -56Z', f, M); for (const s of [-1, 1]) { k.druck(kreis(s * 11 + 1, -26, 13), hell(f, .5)); k.linie(stern(s * 11 + 1, -26, 12.500, 8, 14), dunkel(f, .1), 1, { a: .6 }); } }
            else if (art === 'schwein') { for (const s of [-1, 1]) { k.teil(`M${s * 8} -44L${s * 24} -56L${s * 26} -32Z`, dunkel(f, .1), K); } k.teil('M-25 -25Q-24 -47 0 -47Q26 -47 26 -25Q27 -1 0 0Q-26 -1 -25 -25Z', f, K); }
            else if (art === 'igel') { k.teil('M4 -56L-6 -47L-16 -57L-19 -44L-32 -48L-28 -35L-41 -31L-30 -23L-38 -13L-25 -12L-26 0L-10 -3L10 -40L20 -52Z', '#6b4a38', M); k.teil('M-12 -20Q-10 -42 6 -42Q18 -40 24 -20Q36 -14 33 -8Q14 1 0 -1Q-14 -4 -12 -20Z', f, K); }
            else if (art === 'eichhorn') { for (const s of [-1, 1]) { k.teil(`M${s * 6} -42L${s * 15} -58L${s * 14} -72L${s * 21} -60L${s * 24} -34Z`, f, M); k.druck(viel(s * 12, -44, s * 17, -54, s * 20, -38), dunkel(f, .35)); } k.teil('M-22 -26Q-22 -46 0 -46Q23 -46 24 -26Q30 -16 25 -8Q14 0 0 -1Q-20 -4 -22 -26Z', f, M); k.druck('M-13 -13Q0 -21 24 -15Q27 -7 20 -4Q4 1 -8 -3Q-14 -7 -13 -13Z', '#fbf0dc'); }
            else if (art === 'schaf') { for (const s of [-1, 1]) { k.teil(blatt(s * 14, -30, 21, 7, s > 0 ? .5 : 2.64), dunkel(f, .55), K); } k.teil('M-17 -30Q-17 -44 0 -44Q19 -44 19 -28Q22 -10 14 -2Q4 4 -7 -1Q-17 -10 -17 -30Z', o.gesichtfarbe || '#8a7884', K); k.teil(wolke(0, -44, 40, 22, 5), f, Object.assign({}, M, { muster: 'wolle', mg: 9 })); }
            else if (art === 'ziege') { for (const s of [-1, 1]) { k.teil(`M${s * 5} -44Q${s * 8} -64 ${s * 24} -66Q${s * 16} -54 ${s * 15} -42Z`, '#b59a78', K); k.teil(blatt(s * 17, -32, 20, 7, s > 0 ? .3 : 2.84), f, K); } k.teil('M-18 -28Q-18 -46 0 -46Q20 -46 20 -28Q24 -10 18 -2Q6 4 -6 0Q-18 -10 -18 -28Z', f, M); k.teil('M0 0Q8 1 12 -1L8 18Z', dunkel(f, .1), KF); }
            hut(k, o);
        };
        const nasen = { katze: k => { k.druck('M-2 -15H6L2 -11Z', '#d96a7a'); schnurr(k); }, maus: k => { k.teil(kreis(30, -10, 4), '#d96a7a', KF); k.linie('M22 -8L38 -4M22 -11L40 -13', '#fff6e4', 1); }, hase: k => { k.druck('M-2 -16H6L2 -12Z', '#d96a7a'); k.druck(recht(-1.500, -5, 3, 6) + recht(2, -5, 3, 6), '#ffffff'); schnurr(k); }, hund: k => { k.teil(oval(27, -16, 6, 4.8), '#3b2430', KF); }, fuchs: k => { k.teil(kreis(32, -11, 4), '#3b2430', KF); }, dachs: k => { k.teil(kreis(32, -11, 4), '#3b2430', KF); }, waschbaer: k => { k.teil(kreis(32, -11, 4), '#3b2430', KF); }, baer: k => { k.teil(oval(4, -17, 6, 4.4), '#3b2430', KF); }, frosch: k => { k.druck(kreis(0, -20, 1.3) + kreis(6, -20, 1.3), dunkel(f, .5)); }, eule: k => { k.teil('M-3 -22H6L2 -10Z', '#e8a33c', KF); }, schwein: k => { k.teil(oval(5, -16, 10, 7.5), dunkel(f, .08), KF); k.druck(oval(1.500, -16, 1.8, 3) + oval(8.500, -16, 1.8, 3), '#8a3a48'); }, igel: k => { k.teil(kreis(32, -10, 4.2), '#3b2430', KF); }, eichhorn: k => { k.druck('M4 -17H11L7.500 -13Z', '#3b2430'); k.druck(recht(4.500, -6, 3, 5) + recht(8, -6, 3, 5), '#ffffff'); }, schaf: k => { k.druck(oval(1, -10, 2, 1.4) + oval(7, -10, 2, 1.4), '#2a1a33'); }, ziege: k => { k.druck(oval(5, -11, 2, 1.4) + oval(11, -11, 2, 1.4), '#8a5a58'); } };
        const lage = { katze: [2, -26, 22, 5.4, 2, -8, 13], maus: [6, -27, 18, 4.4, 16, -6, 12], hase: [2, -26, 21, 4.8, 2, -8, 11], hund: [4, -30, 18, 4.6, 16, -7, 16], fuchs: [3, -28, 21, 4.4, 16, -7, 13], dachs: [3, -28, 21, 4, 16, -7, 13], waschbaer: [3, -27, 21, 4.4, 16, -7, 13], baer: [3, -30, 19, 4, 4, -9, 12], frosch: [2, -41, 24, 6.6, 1, -13, 34], eule: [1, -27, 22, 8, 2, -8, 3], schwein: [4, -29, 20, 4.2, 5, -6, 13], igel: [8, -25, 15, 3.8, 19, -7, 11], ziege: [3, -29, 20, 4.4, 7, -5, 12], eichhorn: [3, -27, 20, 5, 7, -8, 12], schaf: [3, -26, 18, 4.4, 4, -5, 11] }[art];
        const iris = o.iris || { katze: '#c9d64a', eule: '#f0b43c', frosch: '#e8c84a' }[art];
        r.gesicht = gesichter({ x: lage[0], y: lage[1], a: lage[2], r: lage[3], iris, schlitz: art === 'katze', haut: f, lidfarbe: dunkel(f, .15), braue: ['katze', 'hase', 'frosch', 'maus', 'eichhorn', 'schaf'].includes(art) ? false : undefined, brauenfarbe: dunkel(f, .5), mund: { x: lage[4], y: lage[5], b: lage[6] }, extra: k => { nasen[art](k); if (o.brille) { for (const s of [-1, 1]) { k.linie(kreis(lage[0] + s * lage[2] / 2, lage[1], lage[3] * 1.6), '#c79a3a', 1.7); } } } });
        r.fell = f; return r;
    }

    // ---------- upright figures: people and animals in clothes. About 150 units tall ----------
    /** o: kopf (see WW.puppe.koepfe), haut hell|rosig|braun|dunkel|oliv|gruen or colour, haar, frisur, hut, hutfarbe, hutband, nase klein|spitz|krumm|gross|knubbel, bart voll|lang|spitz|schnauz, brille,
           form 'kleid' 'rock' 'hose' 'mantel' 'robe' 'ballkleid' 'latzhose' 'ruestung', farbe (main), farbe2 (trousers / skirt), muster, mf, schuerze, kragen, guertel, schal, aermel, schuhe, dick, fluegel, umhang, schwanz (animals: automatic), groesse (1; child .68) */
    P.mensch = function (o = {}) {
        const kf = kopf(o), h = kf.fell || HAUT[o.haut] || o.haut || (o.kopf === 'troll' ? '#8fae6a' : HAUT.hell), f = o.farbe || '#4a7fa5', f2 = o.farbe2 || dunkel(f, .3), form = o.form || 'hose', d = o.dick ? 1.36 : o.duenn ? .84 : 1, ae = o.aermel || f, sch = o.schuhe || '#4a3038';
        const M = Object.assign({ muster: o.muster === 'ohne' ? undefined : o.muster, mf: o.mf || 'rgba(255,244,214,.55)', mg: o.mg || 11 }, K), lang = form === 'robe' || form === 'ballkleid', tier = kf.fell && !['frosch', 'schwein', 'eule'].includes(o.kopf);
        const bein = (dx) => k => { const c = form === 'hose' || form === 'mantel' || form === 'latzhose' ? (form === 'latzhose' ? f : f2) : form === 'ruestung' ? '#8d91a5' : o.struempfe || h; k.teil(`M-7 -4H7L6 36H-5Z`, dunkel(c, dx ? .16 : 0), KF); k.teil('M-7 34H6Q17 36 17 45H-7Z', dunkel(sch, dx ? .15 : 0), KF); };
        const rumpf = k => {
            if (o.umhang) { k.teil(`M${-12 * d} -46Q${-34 * d} 0 ${-30 * d} 36Q${-14 * d} 42 0 38L6 -46Z`, o.umhang, K); }
            if (form === 'kleid' || form === 'rock') { k.teil(`M${-12 * d} -46Q${-15 * d} -20 ${-15 * d} -10Q${-24 * d} 10 ${-27 * d} 28Q0 38 ${28 * d} 28Q${23 * d} 6 ${15 * d} -10Q${16 * d} -24 ${12 * d} -46Q0 -51 ${-12 * d} -46Z`, form === 'rock' ? f2 : f, M); if (form === 'rock') { k.teil(`M${-12 * d} -46Q${-16 * d} -24 ${-15 * d} -9Q0 -4 ${15 * d} -9Q${16 * d} -24 ${12 * d} -46Q0 -51 ${-12 * d} -46Z`, f, K); } }
            else if (form === 'robe') { k.teil(`M${-12 * d} -46Q${-19 * d} 0 ${-25 * d} 42Q0 50 ${26 * d} 42Q${19 * d} 0 ${12 * d} -46Q0 -51 ${-12 * d} -46Z`, f, M); k.linie(`M0 -46Q3 0 1 44`, dunkel(f, .35), 1.6); }
            else if (form === 'ballkleid') { k.teil(`M${-11} -6Q-40 6 -48 42Q0 54 50 42Q40 6 12 -6Z`, f2, M); k.teil('M-10 -5Q-20 18 -20 44Q0 50 22 44Q20 18 11 -5Z', hell(f2, .22), M); k.teil('M-13 -46Q-11 -24 -11 -4Q0 2 12 -4Q12 -24 13 -46Q0 -36 -13 -46Z', f, K); }
            else if (form === 'mantel') { k.teil(`M${-13 * d} -46Q${-18 * d} -10 ${-19 * d} 20Q${-6 * d} 26 0 20Q${8 * d} 26 ${20 * d} 20Q${18 * d} -10 ${13 * d} -46Q0 -51 ${-13 * d} -46Z`, f, M); k.linie('M3 -44Q6 -10 4 20', dunkel(f, .4), 1.8); for (const y of [-32, -20, -8]) { k.teil(kreis(8, y, 2.4), '#f3d27a', { kante: .7, schatten: 1 }); } }
            else if (form === 'latzhose') { k.teil(`M${-13 * d} -46Q${-17 * d} -20 ${-15 * d} 4H${15 * d}Q${17 * d} -20 ${13 * d} -46Q0 -51 ${-13 * d} -46Z`, f2, Object.assign({}, M, { muster: o.muster || 'quer', mg: 9 })); k.teil(`M${-10 * d} -32H${10 * d}V-16L${16 * d} -14V6H${-16 * d}V-14L${-10 * d} -16Z`, f, KF); k.linie(`M${-9 * d} -32L${-11 * d} -46M${9 * d} -32L${11 * d} -46`, f, 4); k.druck(kreis(-7 * d, -29, 1.8) + kreis(7 * d, -29, 1.8), '#f3d27a'); }
            else if (form === 'ruestung') { k.teil('M-14 -46Q-20 -24 -14 4Q0 10 15 4Q20 -24 14 -46Q0 -52 -14 -46Z', '#a9adbd', K); k.teil('M-8 -36H9V-20Q9 -10 .5 -5Q-8 -10 -8 -20Z', f, KF); }
            else { k.teil(`M${-13 * d} -46Q${-(o.dick ? 21 : 16)} -20 ${-15 * d} 4Q0 9 ${15 * d} 4Q${o.dick ? 23 : 17} -20 ${13 * d} -46Q0 -51 ${-13 * d} -46Z`, f, M); }
            if (o.weste) { k.teil(`M${-13 * d} -45Q${-16 * d} -20 ${-14 * d} 2L-2 2Q-1 -26 -5 -46ZM${13 * d} -45Q${16 * d} -20 ${14 * d} 2L5 2Q4 -26 7 -46Z`, o.weste, KF); }
            if (o.schuerze) { k.teil(`M${-10 * d} -20H${11 * d}Q${18 * d} 4 ${15 * d} 22Q0 30 ${-14 * d} 22Q${-17 * d} 4 ${-10 * d} -20Z`, o.schuerze, Object.assign({}, KF, { muster: o.schuerzenmuster })); }
            if (o.guertel) { k.teil(`M${-15 * d} -13Q0 -7 ${15 * d} -13V-6Q0 0 ${-15 * d} -6Z`, o.guertel, KF); k.teil(rund(-3, -11, 8, 8, 1), '#f3d27a', { kante: .7, schatten: 1 }); }
            if (o.kragen) { k.teil(`M${-13 * d} -48Q0 -58 ${14 * d} -48Q${16 * d} -38 7 -37L0 -42L-6 -37Q${-16 * d} -38 ${-13 * d} -48Z`, o.kragen, KF); }
            if (o.schal) { k.teil('M-14 -50Q0 -42 15 -50Q18 -42 13 -38Q0 -33 -13 -38Q-18 -42 -14 -50Z', o.schal, Object.assign({ muster: 'streifen', mg: 7, mf: 'rgba(255,255,255,.4)' }, KF)); k.teil('M-9 -40L-14 -12L-5 -10L-1 -38Z', o.schal, KF); }
            if (o.zeichen) { k.druck(o.zeichen, o.zeichenfarbe || '#f3d27a'); }
        };
        const arm = v => k => { k.teil('M-6 -5Q0 -10 6 -4L5 23Q0 27 -5 23Z', dunkel(ae, v ? 0 : .16), KF); }, unter = v => k => { k.teil('M-5 -4Q0 -7 5 -4L4 14H-4Z', dunkel(form === 'ruestung' ? '#a9adbd' : ae, v ? 0 : .16), KF); k.teil(tier ? oval(0, 19, 6.2, 6) : 'M-4 13H4Q7 18 5 23Q0 27 -4 23Q-7 18 -4 13Z', dunkel(h, v ? 0 : .12), KF); };
        const teile = [
            { n: 'koerper', x: 0, y: -46, z: 4, male: rumpf },
            { n: 'armH', an: 'koerper', x: 11 * d, y: -39, z: 1, male: arm(false) }, { n: 'unterH', an: 'armH', x: 0, y: 22, z: 1.1, male: unter(false), hand: [0, 20] },
            { n: 'kopf', an: 'koerper', x: 0, y: -46, z: 5, male: kf.kopf }, { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 5.1, varianten: kf.gesicht },
            { n: 'armV', an: 'koerper', x: -11 * d, y: -39, z: 6, male: arm(true) }, { n: 'unterV', an: 'armV', x: 0, y: 22, z: 6.1, male: unter(true), hand: [0, 20] }
        ];
        if (!lang) { teile.push({ n: 'beinH', x: 6 * d, y: -46, z: 2, male: bein(1) }, { n: 'beinV', x: -5 * d, y: -46, z: 3, male: bein(0) }); }
        if (o.fluegel) { for (const [n, s, z] of [['fluegelH', .85, .2], ['fluegelV', 1, .3]]) { teile.push({ n, an: 'koerper', x: -6, y: -34, z, male: k => { k.teil(`M0 0Q${-30 * s} ${-58 * s} ${-52 * s} ${-40 * s}Q${-62 * s} ${-14 * s} 0 0ZM0 4Q${-40 * s} ${6 * s} ${-40 * s} ${28 * s}Q${-22 * s} ${40 * s} 0 4Z`, o.fluegel, K); k.linie(`M-4 -2Q${-26 * s} ${-26 * s} ${-44 * s} ${-34 * s}M-4 -2L${-46 * s} ${-20 * s}`, '#ffffff', 1.2, { a: .6 }); } }); } }
        const sw = o.schwanz === false ? null : o.schwanz || (kf.fell && ({ katze: 'lang', maus: 'duenn', fuchs: 'busch', eichhorn: 'busch', hund: 'lang', waschbaer: 'busch', hase: 'puschel', dachs: 'puschel', schwein: 'kringel' }[o.kopf]));
        if (sw) {
            const c = kf.fell || h;
            if (sw === 'lang' || sw === 'busch' || sw === 'duenn') { const b = sw === 'busch' ? 19 : sw === 'duenn' ? 4 : 10; teile.push({ n: 'schwanz', an: 'koerper', x: -10 * d, y: 0, z: .5, male: k => k.band('M0 0Q-18 8 -32 -4', c, b * .8, { schatten: 2.6 }) }, { n: 'schwanz2', an: 'schwanz', x: -32, y: -4, z: .6, male: k => { k.band('M0 0Q-14 -10 -10 -34', c, b, { schatten: 2.6 }); if (sw === 'busch') { k.band('M-9 -28L-10 -38', '#fbf0dc', b * .8, { kante: .4, schatten: 0 }); } } }); }
            else if (sw === 'puschel') { teile.push({ n: 'schwanz', an: 'koerper', x: -15 * d, y: 0, z: .5, male: k => k.teil(wolke(-4, 0, 20, 18, 2), hell(c, .3), KF) }); }
            else { teile.push({ n: 'schwanz', an: 'koerper', x: -15 * d, y: -2, z: .5, male: k => k.linie('M0 0q-8 2 -8 -5t6 -3t2 8t-12 2', dunkel(c, .1), 3) }); }
        }
        return { art: 'mensch', stimme: o.kopf && o.kopf !== 'mensch' ? ({ katze: 'katze', maus: 'maus', hund: 'hund', fuchs: 'hund', frosch: 'frosch', eule: 'eule', troll: 'riese', schwein: 'schwein', baer: 'riese', hase: 'kind' }[o.kopf] || 'alt') : (o.groesse || 1) < .8 ? 'kind' : o.hut === 'hexe' ? 'hexe' : o.fluegel ? 'fee' : o.bart === 'lang' || o.alt ? 'alt' : o.bart || !['kleid', 'rock', 'ballkleid'].includes(form) ? 'mann' : 'frau', teile, groesse: o.groesse || 1, hoehe: 150, lang, geht: lang ? 'gleiten' : 'gehen' };
    };

    // ---------- four-legged animals, about 80 units long, 60 high. art: katze hund fuchs maus schwein schaf ziege pferd einhorn baer igel hase waschbaer drache ----------
    P.tier = function (o = {}) {
        const a = o.art || 'katze', kopfart = ['pferd', 'einhorn', 'drache'].includes(a) ? null : a, kf = kopfart ? kopf(Object.assign({}, o, { kopf: kopfart })) : rosskopf(o, a);
        const f = kf.fell || o.fell || '#e08a3c', gr = a === 'pferd' || a === 'einhorn', dr = a === 'drache', bl = gr ? 50 : dr ? 34 : { hund: 30, fuchs: 28, ziege: 32, schaf: 24, baer: 26, schwein: 18, igel: 10, maus: 12, eichhorn: 11 }[a] || 24, L = gr ? 52 : dr ? 60 : { schwein: 42, baer: 46, schaf: 42, igel: 34, maus: 30, eichhorn: 27 }[a] || 40, H = gr ? 26 : dr ? 32 : { schwein: 22, baer: 25, schaf: 24, igel: 20, maus: 15, eichhorn: 17 }[a] || 16, y = -bl - H * .55;
        const M = Object.assign({ muster: a === 'schaf' ? 'wolle' : dr ? 'schuppen' : 'fell', mg: a === 'schaf' ? 13 : 9 }, K);
        const bein = (dx) => k => { const w = gr ? 6 : dr ? 8 : a === 'baer' ? 8 : 4.6; k.teil(`M${-w * 1.5} -3Q${-w * 1.3} ${-w * 2.2} 0 ${-w * 2.2}Q${w * 1.5} ${-w * 2} ${w * 1.35} 0Q${w * 1.1} ${bl * .3} ${w * .75} ${bl - 4}H${-w * .75}Q${-w * .9} ${bl * .4} ${-w * 1.5} -3Z`, dunkel(a === 'schaf' ? '#4a3f4a' : f, dx ? .22 : .04), KF); k.teil(gr ? `M${-w * .9} ${bl - 6}H${w * .9}L${w * 1.2} ${bl + 2}H${-w}Z` : oval(1.5, bl - 1, w * 1.15, 4), gr ? '#4a3038' : dunkel(hell(f, .3), dx ? .2 : 0), KF); };
        const teile = [
            { n: 'koerper', x: 0, y, z: 4, male: k => {
                if (a === 'schaf') { k.teil(wolke(0, 0, L * 2.1, H * 2.3, 4), f, M); }
                else if (a === 'igel') { k.teil(glatt([-L, 6, -L * .7, -H * .8, 0, -H * 1.1, L * .8, -H * .5, L, 8, 0, H * .8], true), hell(f, .2), K); let d = `M${L * .9} 2`; for (let i = 0; i <= 12; i++) { const w = -.2 - i / 12 * 2.9; d += `L${Math.cos(w) * L * 1.22} ${Math.sin(w) * H * 1.75 + 3}L${Math.cos(w - .12) * L * .95} ${Math.sin(w - .12) * H * 1.2 + 3}`; } k.teil(d + 'Z', '#6b4a38', M); }
                else { k.teil(glatt([-L, -H * .1, -L * .8, -H * .85, 0, -H * .8, L * .8, -H, L, -H * .1, L * .72, H * .75, 0, H * .72, -L * .75, H * .8], true), f, M); k.druck(oval(0, H * .5, L * .62, H * .26), o.bauch || hell(f, .4), { a: .8 }); }
                if (a === 'katze' && o.muster !== 'ohne') { for (const x of [-24, -10, 4, 18]) { k.linie(`M${x} ${-H * .8}Q${x - 4} ${-H * .2} ${x} ${H * .1}`, dunkel(f, .38), 3.4); } }
                if (o.fleck) { k.druck(oval(-L * .3, -H * .3, L * .3, H * .45), o.fleck, { a: .9 }); k.druck(oval(L * .4, 0, L * .2, H * .4), o.fleck, { a: .9 }); }
                if (dr) { for (let i = 0; i < 6; i++) { const x = -L * .8 + i * L * .3; k.teil(viel(x - 8, -H * .8, x + 1, -H * 1.35, x + 9, -H * .82), o.zacken || '#e8a33c', KF); } }
                if (o.sattel) { k.teil(`M${-L * .45} ${-H * .95}Q0 ${-H * .6} ${L * .4} ${-H * .98}L${L * .3} ${H * .3}Q0 ${H * .5} ${-L * .34} ${H * .3}Z`, o.sattel, Object.assign({ muster: 'rauten', mf: '#f3d27a', mg: 12 }, KF)); }
                if (o.halsband) { k.linie(`M${L * .7} ${-H * .95}Q${L * .95} ${-H * .2} ${L * .8} ${H * .6}`, o.halsband, 4); }
            } },
            { n: 'beinHH', x: -L * .52, y: -bl, z: 1, male: bein(1) }, { n: 'beinVH', x: L * .66, y: -bl, z: 1.1, male: bein(1) }, { n: 'beinHV', x: -L * .72, y: -bl, z: 5, male: bein(0) }, { n: 'beinVV', x: L * .48, y: -bl, z: 5.1, male: bein(0) },
            { n: 'kopf', an: 'koerper', x: gr || dr ? L * .78 : L * .86, y: gr || dr ? -H * .5 : -H * .35, z: 6, male: kf.kopf, s: gr || dr ? 1 : { maus: .62, igel: .66, schaf: .86, eichhorn: .74, katze: .8, baer: 1, schwein: .92 }[a] || .82, maul: true }
        ];
        teile.push({ n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 6.1, varianten: kf.gesicht });
        const sb = { fuchs: 17, waschbaer: 15, maus: 3.4, hund: 7, katze: 9, drache: 15 }[a];
        if (sb) { const c = dunkel(f, .04); teile.push({ n: 'schwanz', an: 'koerper', x: -L * .9, y: -H * .3, z: .5, male: k => k.band('M0 0Q-18 4 -28 -10', c, sb * .85, { schatten: 2.6 }) }, { n: 'schwanz2', an: 'schwanz', x: -28, y: -10, z: .6, male: k => { k.band('M0 0Q-10 -12 -4 -34', c, sb, { schatten: 2.6 }); if (dr) { k.teil('M-14 -32L-2 -58L9 -30Z', o.zacken || '#e8a33c', KF); } if (a === 'fuchs') { k.band('M-5 -28L-4 -38', '#fbf0dc', sb * .8, { kante: .4, schatten: 0 }); } } }); }
        else if (a === 'eichhorn') { teile.push({ n: 'schwanz', an: 'koerper', x: -L * .8, y: 0, z: .5, male: k => { k.teil('M4 6Q-22 14 -30 -8Q-36 -34 -22 -52Q-8 -68 8 -56Q16 -46 4 -42Q-6 -40 -4 -26Q0 -10 8 -2Z', f, M); k.druck('M-6 0Q-22 -6 -21 -26Q-18 -46 -4 -52Q-13 -38 -11 -24Q-8 -8 -6 0Z', hell(f, .4), { a: .6 }); } }); }
        else if (gr) { teile.push({ n: 'schwanz', an: 'koerper', x: -L * .95, y: -H * .6, z: .5, male: k => k.teil('M0 0Q-26 -4 -30 30Q-32 52 -20 60Q-16 30 2 14Z', o.maehne || (a === 'einhorn' ? '#d98ac0' : '#6b4630'), Object.assign({ muster: 'fell' }, K)) }); }
        else if (a === 'schwein') { teile.push({ n: 'schwanz', an: 'koerper', x: -L * .95, y: -H * .3, z: .5, male: k => k.linie('M0 0q-9 2 -9 -6t7 -3t2 9t-13 1', dunkel(f, .12), 3.4) }); }
        else if (a !== 'igel') { teile.push({ n: 'schwanz', an: 'koerper', x: -L * .95, y: -H * .4, z: .5, male: k => k.teil(wolke(-4, 0, 18, 16, 2), hell(f, .3), KF) }); }
        if (dr || o.fluegel) { const c = o.fluegel || '#e8a33c'; for (const [n, z, q] of [['fluegelH', .3, .2], ['fluegelV', 7, 0]]) { teile.push({ n, an: 'koerper', x: 2, y: -H * .7, z, male: k => { k.teil('M0 0Q-10 -52 -58 -72Q-56 -50 -72 -44Q-58 -32 -62 -14Q-44 -20 -38 -4Q-24 -14 0 0Z', dunkel(c, q), K); k.linie('M-2 -2Q-16 -44 -56 -70M-2 -2Q-30 -30 -70 -43M-2 -2Q-34 -16 -60 -15', dunkel(c, .4), 2); } }); } }
        return { art: 'tier', stimme: { katze: 'katze', maus: 'maus', schwein: 'schwein', drache: 'drache', igel: 'maus', hase: 'maus', baer: 'riese' }[a] || 'hund', teile, groesse: o.groesse || 1, hoehe: bl + H * 2 + 24, geht: 'traben', beine: bl };
    };
    function rosskopf(o, a) {
        const f = o.fell || (a === 'drache' ? '#5fa05a' : a === 'einhorn' ? '#f6efe8' : '#a9693c'), m = o.maehne || (a === 'einhorn' ? '#d98ac0' : '#6b4630'), dr = a === 'drache';
        const g = gesichter({ x: dr ? 30 : 27, y: dr ? -56 : -57, a: dr ? 14 : 10, r: dr ? 5.6 : 4, iris: dr ? '#f0b43c' : undefined, schlitz: dr, haut: f, brauenfarbe: dunkel(f, .4), mund: dr ? { x: 48, y: -36, b: 20 } : { x: 44, y: -38, b: 10 }, extra: k => { k.druck(dr ? kreis(52, -47, 2.2) + kreis(58, -46, 2.2) : oval(47, -45, 2.4, 1.7), dunkel(f, .55)); } });
        return { fell: f, gesicht: g, kopf: k => {
            if (!dr) { k.teil('M-10 -6Q2 -58 16 -74Q-10 -72 -22 -40Q-28 -14 -20 6Z', m, Object.assign({ muster: 'fell' }, K)); }
            k.teil(dr ? 'M-14 10Q0 -30 8 -56Q14 -76 34 -72Q46 -64 62 -52Q68 -40 58 -34Q40 -30 28 -36Q22 -10 14 14Z' : 'M-16 8Q-2 -30 8 -58Q14 -76 30 -72Q40 -60 54 -48Q58 -36 48 -33Q36 -32 26 -42Q20 -10 14 12Z', f, Object.assign({ muster: dr ? 'schuppen' : 'fell', mg: 9 }, K));
            if (dr) { k.teil('M8 -66Q-4 -84 -16 -84Q-8 -74 2 -56Z', '#f3e3c0', KF); k.teil('M20 -72Q14 -92 2 -96Q6 -82 12 -68Z', '#f3e3c0', KF); k.druck('M-6 10Q10 -20 20 -38L28 -36Q22 -10 14 14Z', hell(f, .45), { muster: 'quer', mg: 8, mf: 'rgba(60,40,20,.25)' }); }
            else { k.teil('M12 -68L10 -88L22 -72Z', f, KF); k.teil('M12 -74Q24 -80 30 -66Q22 -64 16 -54Z', m, KF); if (a === 'einhorn') { k.leuchte('M22 -74L40 -104L30 -70Z', '#ffe39a', { r: 70, tag: ['#fff0c0', '#e6b84e'] }); } if (o.zaum) { k.linie('M36 -64Q34 -48 40 -36M10 -44Q26 -50 38 -50', o.zaum, 2.6); } }
        } };
    }
    P.katze = o => P.tier(Object.assign({ art: 'katze' }, o));

    // ---------- sitting cat, front view, 78 high ----------
    P.sitzkatze = function (o = {}) {
        const kf = kopf(Object.assign({}, o, { kopf: o.kopf || 'katze' })), f = kf.fell, M = Object.assign({ muster: 'fell', mg: 9 }, K);
        return { art: 'sitz', stimme: 'katze', groesse: o.groesse || 1, hoehe: 108, geht: 'huepfen', teile: [
            { n: 'schwanz', x: -18, y: -8, z: 0, male: k => k.band('M0 0Q-22 6 -30 -12', f, 9, { schatten: 2.6 }) }, { n: 'schwanz2', an: 'schwanz', x: -30, y: -12, z: .1, male: k => k.band('M0 0Q-8 -14 2 -30', f, 9.500, { schatten: 2.6 }) },
            { n: 'koerper', x: 0, y: 0, z: 1, male: k => { k.teil('M-25 0Q-34 -20 -18 -42Q-14 -56 0 -58Q15 -56 19 -42Q34 -20 26 0Q0 6 -25 0Z', f, M); k.druck('M-10 -2Q-14 -30 0 -48Q15 -30 11 -2Z', o.bauch || hell(f, .45), { a: .85 }); if (o.muster !== 'ohne') { k.linie('M-24 -24L-15 -21M-25 -15L-16 -13M25 -24L17 -21M26 -15L18 -13', dunkel(f, .38), 3); } if (o.halsband) { k.linie('M-15 -48Q0 -40 16 -48', o.halsband, 5); k.teil(kreis(1, -42, 4), '#f3d27a', KF); } } },
            { n: 'beinH', x: 8, y: -26, z: 2, male: k => { k.teil('M-6 -4H6L5 20Q10 26 4 27H-6Z', hell(f, .06), KF); } }, { n: 'beinV', x: -8, y: -26, z: 2.1, male: k => { k.teil('M-6 -4H6L5 20Q10 26 4 27H-6Z', f, KF); }, hand: [0, 22] },
            { n: 'kopf', an: 'koerper', x: 0, y: -46, z: 3, male: kf.kopf, maul: true }, { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 3.1, varianten: kf.gesicht }] };
    };

    // ---------- birds: art rabe eule huhn ente taube papagei gans; about 50 high ----------
    P.vogel = function (o = {}) {
        const a = o.art || 'rabe', f = o.farbe || { rabe: '#3b3550', eule: '#a07a56', huhn: '#e9dcc6', ente: '#e8c24a', taube: '#a7b0c4', papagei: '#d8404f', gans: '#f6f0e4', hahn: '#b0482e' }[a], s = o.schnabel || (a === 'rabe' ? '#5b5568' : '#e8952e'), gross = a === 'gans', M = Object.assign({ muster: 'fell', mg: 7 }, K), eule = a === 'eule';
        const g = gesichter({ x: eule ? 1 : 6, y: eule ? -13 : -11, a: eule ? 15 : 9, r: eule ? 5.8 : 3.2, iris: eule ? '#f0b43c' : undefined, braue: false, haut: f, mund: { x: 5, y: eule ? -2 : -3, b: eule ? 2 : 1 }, extra: (k, v) => { const auf = v === 'freude' || v === 'staunen'; if (eule) { k.teil('M-3 -11H5L1 -2Z', s, KF); } else { k.teil(auf ? 'M12 -14Q26 -18 32 -10Q22 -10 12 -9Z' : 'M12 -14Q28 -14 32 -6Q22 -6 12 -7Z', s, KF); if (auf) { k.teil('M12 -8Q22 -6 26 -1Q18 -1 11 -4Z', dunkel(s, .15), KF); } } } });
        return { art: 'vogel', stimme: eule ? 'eule' : 'vogel', groesse: o.groesse || 1, hoehe: gross ? 84 : 62, geht: 'hopsen', teile: [
            { n: 'beinH', x: 5, y: -13, z: 0, male: k => k.linie('M0 0V12M-2 13H7M0 12L4 9', '#c9772a', 2.4) }, { n: 'beinV', x: -3, y: -13, z: .1, male: k => k.linie('M0 0V12M-2 13H7M0 12L4 9', '#e8952e', 2.4) },
            { n: 'fluegelH', an: 'koerper', x: 2, y: -9, z: .5, r: .12, male: k => k.teil('M4 -5Q-24 -12 -42 6Q-28 6 -30 13Q-18 10 -16 16Q-2 14 6 6Z', dunkel(f, .28), KF) },
            { n: 'koerper', x: 0, y: -26, z: 1, male: k => { if (eule) { k.teil('M-17 -14Q0 -24 18 -14Q22 10 10 16Q0 19 -10 16Q-22 10 -17 -14Z', f, M); k.druck('M-9 -10Q0 -14 10 -10Q13 8 6 13H-6Q-12 8 -9 -10Z', hell(f, .5), { muster: 'schuppen', mg: 7 }); } else { k.teil(`M-40 ${a === 'hahn' || a === 'huhn' ? -20 : -6}Q-30 -10 -16 -13Q6 -22 17 -8Q22 8 8 15Q-14 19 -26 6Q-36 4 -40 ${a === 'hahn' || a === 'huhn' ? -20 : -6}Z`, f, M); if (a === 'hahn') { k.teil('M-24 -6Q-50 -20 -44 -40Q-34 -24 -26 -22Q-36 -36 -26 -46Q-20 -26 -16 -12Z', '#2f6d6d', K); } k.druck(oval(4, 4, 11, 9), hell(f, .4), { a: .5 }); if (gross) { k.teil('M4 -4Q2 -26 6 -38H18Q18 -16 18 2Z', f, K); } } if (o.schal) { k.linie('M4 -17Q12 -11 19 -16', o.schal, 5); } } },
            { n: 'kopf', an: 'koerper', x: eule ? 0 : 9, y: gross ? -36 : -14, z: 2, maul: true, male: k => { if (eule) { k.teil('M-20 -28L-11 -22H13L22 -28Q23 -12 18 -2Q0 6 -17 -2Q-22 -12 -20 -28Z', f, M); for (const x of [-6.500, 8.500]) { k.druck(kreis(x, -13, 8.500), hell(f, .55)); } } else { k.teil(kreis(4, -10, 12), f, M); if (a === 'huhn' || a === 'hahn') { k.teil('M-6 -18Q-6 -28 0 -24Q2 -32 7 -25Q13 -30 12 -19Z', '#d8404f', KF); k.teil(oval(13, 0, 3, 5), '#d8404f', KF); } if (a === 'papagei') { k.teil('M-4 -18Q-14 -28 -18 -20Q-10 -20 -6 -12Z', '#f0b43c', KF); } } if (o.hut) { k.g(eule ? 1 : 4, eule ? 22 : 24, 0, 1, q => hut(q, o)); } } },
            { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 2.1, varianten: g },
            { n: 'fluegelV', an: 'koerper', x: -2, y: -8, z: 3, male: k => { k.teil(eule ? 'M2 -7Q-22 -8 -24 20Q-12 20 -8 14Q2 14 6 2Z' : 'M6 -6Q-22 -13 -40 6Q-27 6 -29 13Q-17 10 -15 16Q0 14 8 5Z', o.fluegel || dunkel(f, .1), Object.assign({ muster: 'schuppen', mg: 8 }, KF)); } }] };
    };

    // ---------- small flutterers: butterfly, bat, fairy light, bee ----------
    P.falter = function (o = {}) {
        const a = o.art || 'falter', f = o.farbe || '#e88a3c', w = a === 'fledermaus' ? 'M0 0Q-8 -20 -34 -22Q-30 -12 -36 -4Q-26 -6 -22 4Q-14 -2 -8 8Z' : a === 'biene' ? 'M0 0Q-6 -22 -18 -18Q-20 -6 0 0Z' : 'M0 0Q-8 -26 -28 -26Q-36 -10 0 0ZM0 0Q-26 0 -24 16Q-12 24 0 0Z', c = a === 'biene' ? '#eaf4ff' : f;
        const fl = q => k => { k.g(0, 0, 0, q ? -1 : 1, k => { if (o.licht) { k.leuchte(w, dunkel(c, q * .4), { r: q ? 0 : 60, tag: [hell(c, .4), c] }); } else { k.teil(w, dunkel(c, q * .4), KF); } if (a === 'falter') { k.druck(kreis(-20, -17, 4) + kreis(-15, 9, 3), hell(f, .6)); } }); };
        return { art: 'falter', groesse: o.groesse || 1, hoehe: 40, geht: 'flattern', teile: [{ n: 'fluegelH', x: 1, y: -20, z: 0, male: fl(.25) }, { n: 'koerper', x: 0, y: -20, z: 1, male: k => { if (a === 'fledermaus') { k.teil('M-7 -14L-4 -8H4L8 -14Q10 2 5 10Q0 13 -5 10Q-9 2 -7 -14Z', dunkel(f, .1), KF); k.auge(-2.500, -4, 2.2); k.auge(4, -4, 2.2); } else if (a === 'biene') { k.teil(oval(0, 0, 13, 9), '#f0b43c', Object.assign({ muster: 'streifen', mf: '#3b2430', mg: 9 }, KF)); k.auge(8, -2, 2.6); } else { k.teil(rund(-3, -10, 6, 22, 3), '#4a3038', KF); k.linie('M0 -10q-2 -8 -7 -10M1 -10q3 -8 8 -9', TINTE, 1.2); } } }, { n: 'fluegelV', x: -1, y: -20, z: 2, male: fl(0) }] };
    };
    P.fisch = function (o = {}) { const f = o.farbe || '#e8823c'; return { art: 'fisch', groesse: o.groesse || 1, hoehe: 40, geht: 'schwimmen', teile: [{ n: 'schwanz', x: -22, y: -20, z: 0, male: k => k.teil('M4 0Q-14 -18 -20 -16Q-14 0 -20 16Q-14 18 4 0Z', dunkel(f, .1), KF) }, { n: 'koerper', x: 0, y: -20, z: 1, male: k => { k.teil('M-6 -12Q2 -26 14 -11Z', dunkel(f, .1), KF); k.teil('M-26 0Q-8 -20 14 -13Q28 -8 32 0Q26 9 14 13Q-8 20 -26 0Z', f, Object.assign({ muster: 'schuppen', mg: 9 }, K)); if (o.streifen) { k.linie('M0 -14Q6 0 0 14M12 -12Q17 0 12 12', o.streifen, 4); } k.auge(20, -3, 4); k.linie('M28 5q-4 3 -7 1', TINTE, 1.5); } }, { n: 'flosse', x: 4, y: -17, z: 2, male: k => k.teil('M0 0Q-14 2 -16 14Q-2 14 6 2Z', hell(f, .2), KF) }] }; };

    /** a figure as a still picture (cards, contact sheet). s = units to pixels, pose = { part: angle } */
    WW.standbild = function (ctx, typ, x, y, s, mine, pose) {
        const t = typeof typ === 'string' ? WW.typen[typ] : typ, g = s, map = {};
        for (const p of t.teile) { const v = p.an ? map[p.an] : null, m = v ? v.m : [g, 0, 0, g, x, y], w = (pose && pose[p.n]) || p.r || 0, c = Math.cos(w), q = Math.sin(w), k = p.s || 1; map[p.n] = { p, z: v && p.z < 90 ? p.z : p.z, m: [(m[0] * c + m[2] * q) * k, (m[1] * c + m[3] * q) * k, (m[2] * c - m[0] * q) * k, (m[3] * c - m[1] * q) * k, m[0] * p.x + m[2] * p.y + m[4], m[1] * p.x + m[3] * p.y + m[5]] }; }
        for (const e of Object.values(map).sort((a, b) => a.p.z - b.p.z)) { const b = typeof e.p.bild === 'string' ? e.p.bild : e.p.bild[mine || 'normal'] || Object.values(e.p.bild)[0], ma = WW.masse(b), st = s * 1.4, c = new OffscreenCanvas(Math.ceil((ma.b[2] - ma.b[0]) * st), Math.ceil((ma.b[3] - ma.b[1]) * st)); WW.maleBild(c.getContext('2d'), b, st); ctx.save(); ctx.transform(...e.m); ctx.drawImage(c, ma.b[0], ma.b[1], c.width / st, c.height / st); ctx.restore(); }
    };
})();
