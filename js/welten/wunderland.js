/* WimmelWELT - welten/wunderland.js: the world "Wunderland", home of the white rabbit. After the book of 1865 (public domain), in a design of its own:
   paper cut-outs, tea sets, chess and herbariums, turquoise and cherry, logic upside down.
   Parts of this file: helpers - people and animals - pictures (ground, rabbit hole, clock tree, tea party, mushroom wood, stairs, castle of cards) - bau() - search tasks - riddles. */
(function () {
    'use strict';
    const WW = self.WW, B = WW.bild, T = WW.teile, P = WW.puppe, { kreis, oval, recht, rund, viel, stern, funkel, herz, tropfen, mond, blatt, wolke, bogen, spitz, glatt } = WW.form, TI = WW.TINTE, { hell,
        dunkel, misch } = WW.farbe, F = WW.figurtyp, PI = Math.PI;
    const TUE = '#3f9f98', PET = '#256069', MINZ = '#a5d4c2', KIR = '#c2334d', ROSE = '#eba6a8', CREME = '#f4e8cd', SENF = '#dca63a', VIO = '#5a5596', ERDE = '#7b5546';

    // ---------- helpers for pictures ----------
    /** one very large drawing, registered in tiles; every tile paints the same with the same random numbers, so there are no seams. Lay it out with leg() */
    const GROSS = {};
    function gross(name, x0, y0, x1, y1, male) {
        const nx = Math.ceil((x1 - x0) / 680), ny = Math.ceil((y1 - y0) / 680), l = GROSS[name] = [];
        for (let j = 0; j < ny; j++) { for (let i = 0; i < nx; i++) {
            const a = Math.round(x0 + (x1 - x0) * i / nx), c = Math.round(x0 + (x1 - x0) * (i + 1) / nx), b = Math.round(y0 + (y1 - y0) * j / ny), d = Math.round(y0 + (y1 - y0) * (j + 1) / ny),
                n = name + '-' + i + '-' + j; l.push(n);
            B(n, k => { k.r = WW.zufall(name); male(k); k.lichter = k.lichter.filter(q => q[0] >= a && q[0] < c && q[1] >= b && q[1] < d); }, { rahmen: [a - 1, b - 1, c + 1, d + 1] });
        } }
    }
    const leg = (w, name, x, y, o) => { for (const n of GROSS[name]) { w.deko(n, x, y, Object.assign({ z: y }, o)); } };
    /** the four suits of this country: herz, blatt (a heart upside down with a stem), tasse, mond */
    const Z = {
        herz: (x, y, r) => herz(x, y, r),
        blatt: (x, y, r) => `M${x} ${y - r}C${x + r * 1.9} ${y + r * .2} ${x + r * .9} ${y + r * 1.3} ${x + r * .1} ${y + r * .45}L${x + r * .4} ${y + r * 1.25}H${x - r * .4}L${x - r * .1} ${y + r * .45}C${x - r * .9} ${y + r * 1.3} ${x - r * 1.9} ${y + r * .2} ${x} ${y - r}Z`,
        tasse: (x, y, r) => `M${x - r} ${y - r * .7}H${x + r * .65}V${y - r * .5}Q${x + r * 1.35} ${y - r * .5} ${x + r * 1.15} ${y + r * .1}Q${x + r} ${y + r * .4} ${x + r * .5} ${y + r * .4}Q${x + r * .3} ${y + r * .9} ${x - r * .1} ${y + r * .9}H${x - r * .3}Q${x - r} ${y + r * .8} ${x - r} ${y - r * .7}Z`,
        mond: (x, y, r) => `M${x + r * .35} ${y - r * .94}A${r} ${r} 0 1 0 ${x + r * .35} ${y + r * .94}Q${x - r * .7} ${y} ${x + r * .35} ${y - r * .94}Z`
    }, ZF = { herz: KIR, blatt: PET, tasse: '#b9781e', mond: VIO }, ZN = ['herz', 'blatt', 'tasse', 'mond'];
    const AUGEN = { 1: [[0, 0]], 2: [[0, -.27], [0, .27]], 3: [[0, -.3], [0, 0], [0, .3]], 4: [[-.21, -.27], [.21, -.27], [-.21, .27], [.21, .27]], 5: [[-.21, -.28], [.21, -.28], [0, 0], [-.21, .28], [.21,
        .28]], 6: [[-.21, -.3], [.21, -.3], [-.21, 0], [.21, 0], [-.21, .3], [.21, .3]], 7: [[-.21, -.32], [.21, -.32], [0, -.16], [-.21, 0], [.21, 0], [-.21, .32], [.21, .32]] };
    /** playing card standing on (0, 0): suit z, n pips; licht = the pips are windows that glow at night */
    function karte(k, b, h, z, n, o = {}) {
        const f = o.f || ZF[z], r = o.r || Math.min(b, h) * (n > 3 ? .105 : .15); k.teil(rund(-b / 2, -h, b, h, b * .09), o.farbe || CREME, { kante: o.kante || 2, schatten: o.schatten, korn: .4 });
            if (b > 40) { k.linie(rund(-b / 2 + b * .05, -h + b * .05, b * .9, h - b * .1, b * .06), f, Math.max(1, b * .012), { a: .55 }); }
        for (const [u, v] of AUGEN[n]) { const x = u * b * 1.12, y = -h / 2 + v * h * .98; if (o.licht) { k.leuchte(Z[z](x, y, r), '#ffc65a', { r: r * 6.5, tag: [hell(f, .1), f], weich: 5, flacker: .1 });
            } else { k.druck(Z[z](x, y, r), f); } }
        if (b > 34) { for (const s of [1, -1]) { k.g(s * -b * .4, s < 0 ? -b * .11 : -h + b * .11, s < 0 ? PI : 0, 1, q => q.druck(Z[z](0, 0, b * .045), f)); } }
    }
    /** checkerboard between four corners (top left, top right, bottom right, bottom left) */
    function schach(k, e, nx, ny, a, b, o) { const p = (u, v) => [0, 1].map(i => (e[i] * (1 - u) + e[2 + i] * u) * (1 - v) + (e[6 + i] * (1 - u) + e[4 + i] * u) * v); k.teil(viel(...e), a, o); let d = '';
        for (let j = 0; j < ny; j++) { for (let i = 0; i < nx; i++) { if ((i + j) % 2) { d += viel(...p(i / nx, j / ny), ...p((i + 1) / nx, j / ny), ...p((i + 1) / nx, (j + 1) / ny), ...p(i / nx,
        (j + 1) / ny)); } } } k.druck(d, b, { a: .88 }); }
    /** teacup standing on (0, 0); f colour, m pattern, tee colour of the tea, b width */
    function tasse(k, o = {}) {
        const b = o.b || 40, h = o.h || b * .74, f = o.f || CREME, zf = o.zf || KIR; if (o.unter !== false) { k.teil(oval(0, -2, b * .78, b * .15), hell(f, .15), { kante: 1.3, schatten: 3 });
            k.linie(oval(0, -3, b * .6, b * .1), zf, 1.4, { a: .7 }); }
        k.teil(`M${b * .42} ${-h * .84}Q${b * .86} ${-h * .95} ${b * .74} ${-h * .5}Q${b * .64} ${-h * .22} ${b * .3} ${-h * .3}L${b * .34} ${-h * .46}Q${b * .56} ${-h * .42} ${b * .6} ${-h * .58}Q${b * .62} ${-h * .76} ${b * .42} ${-h * .68}Z`,
            f, { kante: 1.2, schatten: 2 });
        k.teil(`M${-b / 2} ${-h}H${b / 2}Q${b * .5} ${-h * .1} ${b * .2} ${-3}H${-b * .2}Q${-b * .5} ${-h * .1} ${-b / 2} ${-h}Z`, f, { muster: o.m, mf: zf, mg: o.mg || b * .3, kante: 1.5 });
            k.teil(oval(0, -h, b / 2, b * .12), hell(f, .2), { kante: 1.2, schatten: 0 }); k.druck(oval(0, -h + b * .015, b * .42, b * .085), o.tee || '#9a4a2a');
            k.druck(oval(-b * .14, -h, b * .12, b * .025), '#ffffff', { a: .5 }); if (o.z) { k.druck(Z[o.z](0, -h * .5, b * .15), zf); }
    }
    /** small label of a herbarium: a paper strip with ink lines */
    const zettel = (k, x, y, b, w) => k.g(x, y, w || 0, 1, q => { q.teil(recht(-b / 2, -8, b, 16), '#fbf3dd', { kante: .9, schatten: 2 });
        q.linie(`M${-b * .4} -3H${b * .3}M${-b * .4} 2H${b * .38}`, '#6a5a78', 1.2, { a: .8 }); });
    /** pressed fern leaf from (0, 0) upwards */
    const farn = (k, h, f, w, n) => k.g(0, 0, w || 0, 1, q => { n = n || Math.round(h / 13); for (let i = 1; i < n;
        i++) { const y = -h * i / n, l = h * .34 * Math.sin(Math.min(1, (1 - i / n) * 1.25) * PI * .5) + 3;
        for (const s of [-1, 1]) { q.teil(blatt(0, y, l, l * .22, s < 0 ? PI + .5 : -.5), i % 2 ? f : hell(f, .12), { kante: 1, schatten: 2 });
        } } q.band(`M0 0Q${h * .03} ${-h * .5} 0 ${-h}`, dunkel(f, .2), Math.max(2.4, h * .02), { kante: .8, schatten: 2 }); });

    // ---------- people and animals ----------
    /** paint something in front of / behind one part of a ready-made puppet */
    const mit = (def, teil, vorn, hinten) => { const t = def.teile.find(q => q.n === teil), m = t.male; t.male = k => { if (hinten) { hinten(k); } m(k); if (vorn) { vorn(k); } }; return def; };
    const statt = (def, teil, male) => { def.teile.find(q => q.n === teil).male = male; return def; };
    const K1 = { kante: 1.5, schatten: 2.6 }, K2 = { kante: 1.1, schatten: 1.8 };
    /** five moods of a face of our own. x, y between the eyes, a distance, r size; mund [x, y, width]; vorn(k, mood) paints the nose, beak ... */
    function minen(o) {
        const { x, y, a, r } = o, [mx, my, mb] = o.mund || [x + 2, y + r * 3, a * .8], je = fn => { fn(x - a / 2, .94); fn(x + a / 2, 1);
            }, auge = (k, p) => je((u, s) => k.auge(u, y, r * s, Object.assign({ iris: o.iris, blick: [.35, .1] }, p))), v = o.vorn || (() => { }), mw = Math.max(1.4, r * .32), mund = o.mund !== false;
        return {
            normal(k) { auge(k); if (mund) { k.linie(`M${mx - mb * .45} ${my}Q${mx} ${my + mb * .3} ${mx + mb * .45} ${my - 1}`, '#7a2436', mw); } v(k, 'normal');
                }, freude(k) { je(u => k.linie(`M${u - r} ${y + r * .4}Q${u} ${y - r * 1.2} ${u + r} ${y + r * .4}`, TI, r * .4));
                if (mund) { k.druck(`M${mx - mb * .5} ${my - 1}Q${mx} ${my + 1} ${mx + mb * .5} ${my - 1}Q${mx + mb * .25} ${my + mb * .65} ${mx} ${my + mb * .6}Q${mx - mb * .3} ${my + mb * .6} ${mx - mb * .5} ${my - 1}Z`,
                '#5a1626'); } v(k, 'freude'); },
            staunen(k) { auge(k, { pupille: .34, blick: [.2, -.15] }); if (mund) { k.druck(oval(mx, my + 2, mb * .2, mb * .27), '#5a1626'); } v(k, 'staunen'); }, schlaf(k) { auge(k, { zu: true });
                if (mund) { k.linie(`M${mx - mb * .22} ${my + 1}q${mb * .22} ${mb * .15} ${mb * .44} 0`, '#7a2436', mw); } v(k, 'schlaf'); }, boese(k) { auge(k, { lid: .34, lidfarbe: o.lid || '#b98a70' });
                if (mund) { k.linie(`M${mx - mb * .4} ${my + 2}Q${mx} ${my - mb * .22} ${mx + mb * .4} ${my + 2}`, '#7a2436', mw); } v(k, 'boese'); }
        };
    }
    function figuren() {
        // ----- the girl: short dark curls, mustard yellow raincoat, red boots, magnifying glass -----
        F('alice', mit(mit(P.mensch({ form: 'mantel', farbe: '#e0ab2e', farbe2: '#2f7f86', schuhe: '#cf3340', haut: 'oliv', haar: '#3b2a2e', frisur: 'locken', sommer: true, schal: '#2f8f8a', groesse: .8,
            iris: '#5a3a26' }), 'koerper', k => { k.teil(rund(-15, 2, 12, 11, 2) + rund(7, 2, 11, 11, 2), '#f0c04a', K2); k.linie('M9 2q3 -9 7 -5M12 2q5 -5 6 1', '#4d8553', 1.8);
            }, k => k.teil('M-15 -50Q-30 -44 -26 -28Q-12 -20 0 -34Z', '#c98f1e', K1)), 'kopf', k => { k.teil(kreis(-15, -45, 4.5), '#cf3340', K2); }));
        // ----- the tea party -----
        const hutturm = k => { k.teil(oval(0, -43, 31, 7), '#f1e6cf', K1); k.teil('M-20 -46Q-24 -72 -8 -76H10Q26 -70 21 -46Q0 -40 -20 -46Z', TUE, { muster: 'punkte', mf: '#fdf4de', mg: 11, kante: 1.6,
            schatten: 3 }); k.teil('M-20 -46Q-21 -52 -20 -56Q0 -50 21 -56V-46Q0 -40 -20 -46Z', KIR, K2); k.teil(oval(2, -77, 22, 4.6), '#f1e6cf', K2);
            k.teil('M-9 -80Q-13 -96 -4 -98H12Q19 -95 14 -80Q3 -77 -9 -80Z', SENF, K1); k.linie('M14 -93q9 0 6 8q-2 4 -7 3', SENF, 3.4); k.teil(oval(4, -99, 13, 3), '#7a3a20', K2);
            k.linie('M4 -99L16 -118M14 -121l5 3', '#d9dde4', 3); };
        F('hutmacher', mit(P.mensch({ duenn: true, form: 'mantel', farbe: '#e9dfc8', muster: 'karo', mf: 'rgba(194,51,77,.5)', mg: 15, farbe2: PET, haut: 'braun', frisur: 'halbglatze', haar: '#8fb0a8',
            bart: 'schnauz', bartfarbe: '#7fa69e', brille: true, nase: 'krumm', schal: TUE, schuhe: KIR, groesse: 1.12 }), 'kopf', hutturm));
        const hh = P.mensch({ kopf: 'hase', fell: '#b98452', form: 'latzhose', farbe: '#a63a4f', farbe2: '#e9d9a8', groesse: 1.02, schuhe: '#5a3a30' });
            F('maerzhase', mit(hh, 'kopf', k => { k.linie('M-16 -84Q-2 -94 16 -82', '#e6c24a', 4); k.linie('M-14 -88Q-2 -97 14 -87M-6 -95l-8 -14M2 -96l2 -15M8 -94l10 -11', '#e6c24a', 2.4);
            T.bluete(k, { x: 13, y: -90, r: 6, farbe: ROSE }); }));
        F('haselmaus', P.mensch({ kopf: 'maus', fell: '#bfa58a', form: 'robe', farbe: MINZ, muster: 'streifen', mf: 'rgba(37,96,105,.35)', hut: 'schlafmuetze', hutfarbe: KIR, schwanz: 'busch', groesse: .6 }));
        // ----- the grinning cat: cream porcelain with turquoise painting, a cherry grin -----
        const kz = P.sitzkatze({ fell: '#ece6d6', bauch: '#fbf6ea', muster: 'ohne', iris: '#e8b43c', groesse: 1.45 }), malerei = '#2f8f92';
            mit(kz, 'koerper', k => { for (const s of [-1, 1]) { k.linie(`M${s * 24} -8q${-s * 9} -3 ${-s * 7} -11t${s * 9} -6t${-s * 5} -9`, malerei, 2.4);
            k.druck(blatt(s * 16, -22, 9, 3, s < 0 ? 3.6 : -.5) + blatt(s * 22, -34, 8, 3, s < 0 ? 2.6 : .5), malerei); } T.bluete(k, { x: 0, y: -26, r: 7, farbe: KIR }); });
        mit(kz, 'kopf', k => { k.linie('M-4 -46q4 7 0 13M-12 -44q2 6 -2 9M4 -46q-2 7 3 10M12 -44q-3 6 2 9M-24 -20q6 -2 9 2M26 -20q-6 -2 -9 2', malerei, 2.4); k.druck(kreis(1, -38, 2.4), KIR); });
            mit(kz, 'schwanz2', k => k.linie('M-9 -8h6M-9 -16h7M-6 -24h7', malerei, 3));
        { const g = kz.teile.find(t => t.n === 'gesicht').varianten; for (const v in g) { const m = g[v]; g[v] = k => { m(k);
            if (v === 'schlaf') { return; } k.druck('M-23 -16Q1 4 27 -17Q24 4 2 6Q-20 4 -23 -16Z', KIR); k.druck('M-19 -12Q1 3 23 -13Q19 1 2 3Q-15 1 -19 -12Z', '#fffaf0');
            k.linie('M-12 -8v7M-5 -5v8M2 -4v8M9 -5v8M16 -8v7', '#a9b8b4', 1.2); }; } } F('grinsekatze', kz);
        // ----- the caterpillar: every ring wears its own knitted sleeve -----
        const ring = (k, x, y, r, f, m) => { k.teil(oval(x, y, r, r * .96), f, { muster: m, mg: 9, mf: 'rgba(255,248,220,.5)', kante: 1.6, schatten: 3 });
            }, stiefel = (k, x, y, f) => { k.linie(`M${x} ${y}v8`, '#6a7f3a', 5); k.teil(`M${x - 5} ${y + 6}h9q8 1 8 8h-17Z`, f, K2); };
        F('raupe', { art: 'mensch', stimme: 'alt', groesse: 1.25, hoehe: 128, geht: 'gleiten', masse: [-92, -128, 48, 3], teile: [
            { n: 'hinten', x: 0, y: 0, z: 0, male: k => { for (const [x, f] of [[-74, KIR], [-46, TUE], [-18, SENF]]) { stiefel(k, x - 5, -16, f); stiefel(k, x + 7, -15, dunkel(f, .2));
                } k.linie('M-92 -26q-12 -4 -10 -16', '#8fa84a', 5); ring(k, -80, -28, 18, '#8fb04e', 'streifen'); ring(k, -54, -30, 21, '#d98a4e', 'quer'); ring(k, -24, -32, 24, '#5fa58e', 'rauten'); } },
            { n: 'koerper', x: 2, y: -34, z: 1, male: k => { ring(k, 2, 4, 25, '#c95a68', 'punkte'); ring(k, 9, -22, 23, '#e0b04a', 'streifen');
                } }, { n: 'armH', an: 'koerper', x: 22, y: -26, z: .5, male: k => k.teil('M-4 -4Q0 -8 4 -4L4 22Q0 26 -4 22Z', '#7d9a40', K2) }, { n: 'unterH', an: 'armH', x: 0, y: 20, z: .6, hand: [0, 16],
                male: k => { k.teil('M-4 -3H4L3 12H-3Z', '#7d9a40', K2); k.teil(kreis(0, 15, 5), '#fbf0dc', K2); } },
            { n: 'kopf', an: 'koerper', x: 12, y: -38, z: 3, male: k => { k.linie('M-10 -42Q-16 -62 -26 -60M8 -44Q12 -64 24 -64', '#5d7a34', 3); k.teil(kreis(-27, -60, 5), KIR, K2);
                k.teil(kreis(25, -64, 5), KIR, K2); k.teil('M-26 -20Q-26 -46 0 -46Q27 -46 27 -20Q26 4 0 4Q-26 4 -26 -20Z', '#a9c25c', { kante: 1.6, schatten: 3, muster: 'fell', mg: 9 });
                k.druck(oval(-13, -10, 6, 4) + oval(18, -10, 6, 4), '#e2574a', { a: .35 }); } },
            { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 3.1, varianten: minen({ x: 3, y: -24, a: 21, r: 5.4, iris: '#7a5a2a', mund: [5, -7, 15], lid: '#8fa84a', vorn: k => { k.linie(kreis(-8, -24,
                9) + kreis(14, -24, 9) + 'M1 -25h4', PET, 2); } }) },
            { n: 'armV', an: 'koerper', x: -6, y: -24, z: 4, male: k => k.teil('M-4 -4Q0 -8 4 -4L4 22Q0 26 -4 22Z', '#93b04a', K2) }, { n: 'unterV', an: 'armV', x: 0, y: 20, z: 4.1, hand: [0, 16],
                male: k => { k.teil('M-4 -3H4L3 12H-3Z', '#93b04a', K2); k.teil(kreis(0, 15, 5), '#fbf0dc', K2); } }] });
        // ----- the court -----
        F('koenigin', mit(mit(P.mensch({ form: 'ballkleid', farbe: PET, farbe2: '#f1e2cc', muster: 'herzen', mf: KIR, mg: 17, haut: 'rosig', nase: 'spitz', frisur: 'kurz', haar: '#6b3a55',
            kragen: '#fbf2dd', groesse: 1.24 }), 'kopf', k => { k.teil(oval(0, -50, 24, 5), '#fbf6ea', K2); k.linie('M0 -52V-86', SENF, 4); k.teil(oval(0, -66, 17, 4), '#fbf6ea', K2);
            k.teil(oval(0, -80, 10, 3), '#fbf6ea', K2); for (const [x, y] of [[-15, -55], [-6, -57], [6, -57], [15, -55], [-9, -70], [9, -70], [0, -72], [0, -89]]) { k.teil(kreis(x, y, 4.6), KIR,
            { kante: .8, schatten: 1.4 }); } }, k => { for (const s of [-1, 1]) { k.teil(`M0 -36Q${s * 10} -78 ${s * 34} -66Q${s * 52} -48 ${s * 34} -20Q${s * 22} -4 ${s * 12} -4Z`, '#6b3a55',
            { kante: 1.6, schatten: 3, muster: 'wellen', mg: 10, mf: 'rgba(255,220,230,.28)' }); } }), 'koerper', k => k.teil(herz(0, -26, 8), KIR, K2)));
        F('koenig', mit(P.mensch({ dick: true, form: 'mantel', farbe: KIR, muster: 'punkte', mf: '#f4e8cd', farbe2: CREME, bart: 'voll', bartfarbe: '#e9e2d6', haar: '#e9e2d6', nase: 'gross',
            groesse: .8 }), 'kopf', k => k.g(4, -34, .1, 1, q => { T.krone(q, { b: 58, farbe: '#e8b43c' }); }), null));
        F('koechin', P.mensch({ dick: true, form: 'kleid', farbe: '#d98a4e', schuerze: '#fbf4e4', hut: 'kopftuch', hutfarbe: TUE, nase: 'gross', haar: '#a4553a', haut: 'rosig', groesse: 1.08 }));
        /** guard of cards: suit, number, head */
        const kartenmann = (z, n, o) => { const d = P.mensch(Object.assign({ duenn: true, form: 'hose', farbe: ZF[z], farbe2: dunkel(ZF[z], .25), schuhe: '#4a3038' }, o));
            statt(d, 'koerper', k => { k.g(0, 27, 0, 1, q => karte(q, 58, 82, z, n, { kante: 1.6, schatten: 3 })); });
            for (const [t, x] of [['armH', 27], ['armV', -27]]) { d.teile.find(q => q.n === t).x = x; } d.teile.find(q => q.n === 'kopf').y = -52; return d; };
        F('karteherz', kartenmann('herz', 3, { hut: 'federhut', hutfarbe: KIR, hutband: MINZ, bart: 'spitz', haar: '#6e4a35' }));
            F('karteblatt', kartenmann('blatt', 5, { hut: 'kappe', hutfarbe: PET, frisur: 'zopf', haar: '#d9a94e', haut: 'braun' }));
            F('kartetasse', kartenmann('tasse', 7, { hut: 'helm', hutband: SENF, nase: 'gross' }));
            F('kartemond', kartenmann('mond', 4, { hut: 'zipfel', hutfarbe: VIO, haut: 'dunkel', haar: '#e9e2d6', bart: 'schnauz' }));
            F('kartebub', kartenmann('herz', 1, { frisur: 'welle', haar: '#c9742e', sommer: true, groesse: .92 }));
        F('froschlakai', mit(P.mensch({ kopf: 'frosch', form: 'mantel', farbe: '#2f7a7a', farbe2: '#f0dfb8', weste: SENF, kragen: '#fff8ea', groesse: .95 }), 'kopf', null, k => { for (const [x,
            y] of [[-26, -26], [-27, -14], [28, -26], [29, -14]]) { k.teil(kreis(x, y, 8), '#fbf6ea', K2); k.linie(`M${x - 3} ${y}a3 3 0 1 1 3 3`, '#b9b0c0', 1.3);
            } k.teil(wolke(0, -46, 48, 22, 3), '#fbf6ea', K1); }));
        const fl = P.mensch({ kopf: 'frosch', fell: '#e08a6a', form: 'mantel', farbe: '#8a3a5a', farbe2: '#f0dfb8', kragen: '#fff8ea', groesse: 1, schwanz: false });
            statt(fl, 'kopf', k => { k.teil('M-14 -30Q-34 -46 -36 -26Q-30 -18 -36 -6Q-24 0 -14 -14Z', '#c96a54', K1); k.teil('M-4 -44Q6 -64 20 -44Z', '#c96a54', K1);
            k.teil('M-20 -22Q-14 -46 8 -46Q32 -44 38 -22Q30 -2 6 0Q-14 -2 -20 -22Z', '#e69a72', { muster: 'schuppen', mg: 9, kante: 1.6, schatten: 3 }); });
            fl.teile.find(t => t.n === 'gesicht').varianten = minen({ x: 14, y: -28, a: 17, r: 5, mund: [30, -14, 12], vorn: k => k.linie('M-2 -34q-6 10 0 22', '#a84a3c', 2) }); F('fischlakai', fl);
        // ----- wood, lake, hole -----
        const do1 = P.vogel({ art: 'taube', farbe: '#6f96a0', fluegel: '#4f7a86', groesse: 1.75, schnabel: SENF, schal: KIR });
            mit(do1, 'koerper', null, k => { k.linie('M-36 -4q-14 -4 -12 -16t-10 -8M-36 -6q-18 4 -20 -4', '#f4e8cd', 4); });
            mit(do1, 'kopf', k => { k.teil('M-9 -20Q-10 -30 4 -31Q16 -30 17 -20Q4 -24 -9 -20Z', '#4a3a4a', K2); k.teil(rund(-4, -42, 16, 13, 2), '#4a3a4a', K2); });
            { const g = do1.teile.find(t => t.n === 'gesicht').varianten; for (const v in g) { const m = g[v]; g[v] = k => { m(k);
            k.teil('M10 -17Q34 -22 38 -6Q38 6 28 8Q32 -2 24 -4Q16 -4 10 -5Z', SENF, K1); k.linie('M12 -9Q22 -10 28 -5', '#8a5a1e', 1.4); }; } } F('dodo', do1);
        F('schildkroete', mit(P.mensch({ kopf: 'frosch', fell: '#a7b87a', form: 'hose', farbe: '#d8d2a8', farbe2: '#8a9a5e', schwanz: false, groesse: .92 }), 'koerper', k => { k.teil(oval(2, -20, 13, 20),
            '#f0e6bc', { muster: 'quer', mg: 8, mf: 'rgba(120,100,50,.3)', kante: 1.2, schatten: 1.5 }); }, k => { k.linie('M-26 -44L-46 -62', '#c9ccd4', 5); k.teil(oval(-49, -65, 8, 6), '#c9ccd4', K2);
            k.teil('M-6 -52Q-46 -48 -44 -14Q-42 14 -8 12Z', '#f1ead8', { muster: 'blumen', mf: TUE, mg: 17, kante: 1.8, schatten: 3.5 }); k.teil(rund(-12, -56, 9, 72, 4), '#e2d6bc', K1); }));
        { const g = P.tier({ art: 'katze', fell: '#d9a24a', muster: 'ohne', fluegel: '#5fa59a', groesse: 1.25 });
            statt(g, 'kopf', k => { k.teil('M-20 -30L-26 -58L-8 -44L0 -62L10 -44Q24 -40 24 -24Q22 0 0 2Q-24 2 -20 -30Z', '#f4ead4', { muster: 'fell', mg: 8, kante: 1.6, schatten: 3 }); });
            g.teile.find(t => t.n === 'gesicht').varianten = minen({ x: 6, y: -27, a: 17, r: 4.8, iris: '#c9742e', mund: false, vorn: k => { k.teil('M10 -24Q32 -28 34 -10Q32 -4 28 -2Q28 -12 12 -12Z', SENF,
            K1); } }); F('greif', g); }
        F('eidechse', P.mensch({ kopf: 'frosch', fell: '#4fa58a', form: 'latzhose', farbe: '#5a5f8a', farbe2: '#e9c9a0', schwanz: 'lang', hut: 'kappe', hutfarbe: '#8a4a3a', groesse: .78 }));
        F('uhrendoktor', P.mensch({ kopf: 'dachs', form: 'mantel', farbe: '#f0e8d8', farbe2: '#4a4a66', brille: true, schal: SENF, groesse: .9 }));
            F('zeit', mit(P.mensch({ form: 'robe', farbe: '#2f4a7a', muster: 'sterne', mf: '#f3d98a', bart: 'lang', bartfarbe: '#dfe7f2', haar: '#dfe7f2', frisur: 'lang', haut: 'dunkel', groesse: 1.2 }),
            'kopf', k => { k.teil('M-13 -46H13L3 -64L13 -82H-13L-3 -64Z', '#e6f2f0', K1); k.druck('M-9 -48H9L1 -60H-1Z', SENF); k.teil(rund(-17, -48, 34, 5, 2) + rund(-17, -86, 34, 5, 2), SENF, K2); }));
        F('zeitungsmann', mit(P.mensch({ form: 'mantel', farbe: '#ece4d0', muster: 'quer', mf: 'rgba(60,40,80,.28)', mg: 6, farbe2: '#7a6a7a', bart: 'schnauz', haar: '#7a4a36', nase: 'knubbel' }), 'kopf',
            k => { k.teil('M-26 -40L0 -72L26 -40Q0 -32 -26 -40Z', '#f0e8d4', { muster: 'quer', mg: 5, mf: 'rgba(60,40,80,.3)', kante: 1.5, schatten: 3 }); k.linie('M0 -70V-38', '#8a7a8a', 1.6); }));
        F('zwilling', mit(P.mensch({ dick: true, form: 'latzhose', farbe: TUE, farbe2: '#f0c9b0', muster: 'streifen', mf: 'rgba(194,51,77,.55)', hut: 'kappe', hutfarbe: KIR, haar: '#d9a94e', haut: 'rosig',
            groesse: .78 }), 'kopf', k => { k.linie('M0 -60v-8', TI, 2); k.teil(oval(-8, -69, 9, 3) + oval(8, -69, 9, 3), SENF, K2); }));
        F('kopfmann', P.mensch({ form: 'hose', farbe: '#7a5a9a', farbe2: '#3f5a5a', hut: 'strohhut', bart: 'schnauz', haar: '#5a3626' }));
            F('kopffrau', P.mensch({ form: 'kleid', farbe: '#e0a03a', muster: 'blumen', mf: KIR, schuerze: MINZ, frisur: 'dutt', haar: '#8a4a3a', haut: 'braun' }));
        const maus = (o) => P.mensch(Object.assign({ kopf: 'maus', form: 'hose', groesse: .52 }, o));
            F('matrose', maus({ farbe: '#fbf4e4', muster: 'quer', mf: KIR, farbe2: PET, hut: 'muetze', hutfarbe: '#3f6fa0' }));
            F('kapitaenin', maus({ form: 'kleid', farbe: TUE, hut: 'federhut', hutfarbe: KIR, hutband: '#fbf0dc', fell: '#8d8a95' }));
            F('mauskind', maus({ form: 'latzhose', farbe: SENF, farbe2: '#e8a0a4', groesse: .42, fell: '#cdb8a6' }));
        F('ferkel', mit(P.tier({ art: 'schwein', groesse: .62 }), 'kopf', k => { k.teil('M-26 -20Q-32 -52 0 -54Q30 -52 26 -24Q18 -42 0 -42Q-18 -42 -20 -14Z', '#fdf6e6', K1);
            k.teil('M-4 0L-18 14L0 8L16 14L4 0Z', ROSE, K2); })); F('igel', P.tier({ art: 'igel', groesse: .72 })); F('rabe', P.vogel({ art: 'rabe', groesse: 1.15, hut: 'turban', hutfarbe: SENF, hutband: KIR }));
        F('uhrenvogel', mit(P.vogel({ art: 'taube', farbe: '#c9953a', fluegel: '#8fc0b4', groesse: .95 }), 'koerper', k => { T.uhr(k, { x: -6, y: 0, r: 11, zeit: [2, 25] });
            }, k => { k.linie('M-20 -10V-26', '#8a6a3a', 3); k.linie(kreis(-26, -30, 5) + kreis(-14, -30, 5), '#8a6a3a', 3); }));
        F('schnecke', { art: 'mensch', stimme: 'kind', groesse: .8, hoehe: 84, geht: 'gleiten', masse: [-58, -88, 58, 2], teile: [{ n: 'koerper', x: 0, y: -4, z: 1,
            male: k => { k.teil('M-56 4Q-40 -10 -8 -12Q22 -12 30 -36Q34 -48 46 -44Q56 -38 50 -20Q44 2 30 4Z', '#e6b48a', K1); k.teil('M-42 -40Q-66 -44 -64 -64L-54 -62Q-52 -52 -38 -52Z', '#f1ead8', K2);
            k.teil('M22 -52Q42 -56 38 -38Q34 -26 18 -30L20 -38Q28 -36 30 -42Q30 -48 20 -44Z', '#f1ead8', K2);
            k.teil('M-42 -30Q-44 -62 -10 -64Q26 -62 24 -30Q22 -8 -8 -8Q-40 -8 -42 -30Z', '#f1ead8', { kante: 1.8, schatten: 3.5 });
            k.linie('M-10 -36a5 5 0 1 1 5 5a11 11 0 1 1 9 -14a18 18 0 1 1 -28 14', TUE, 3); k.teil('M-26 -62Q-8 -76 10 -62Q-8 -56 -26 -62Z', KIR, K2); k.teil(kreis(-8, -72, 4), SENF, K2);
            } }, { n: 'kopf', an: 'koerper', x: 44, y: -40, z: 2, male: k => k.linie('M0 0Q2 -14 -2 -24M6 2Q14 -10 14 -20', '#d99a6e', 4) }, { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 2.1,
            varianten: minen({ x: 6, y: -26, a: 16, r: 6, mund: [8, 10, 9] }) }] });
        // ----- the egg on the wall -----
        const ei = P.mensch({ form: 'hose', farbe: '#f6ecd6', farbe2: '#a63a4f', groesse: 1.05, schuhe: PET });
            statt(ei, 'koerper', k => { k.teil('M-32 -34Q-28 -98 2 -100Q34 -96 36 -34Q36 8 2 10Q-32 8 -32 -34Z', '#f8f0dc', { kante: 2, schatten: 4 });
            k.druck(oval(-14, -28, 7, 5) + oval(24, -28, 7, 5), '#e2574a', { a: .3 }); k.teil('M-33 -18Q2 -4 36 -18Q35 8 2 10Q-31 8 -33 -18Z', TUE, { muster: 'streifen', mf: 'rgba(255,245,215,.4)', mg: 10,
            kante: 1.2, schatten: 2 }); k.teil('M2 -15L-15 -25V-5ZM2 -15L19 -25V-5Z', KIR, K2); k.teil(kreis(2, -15, 4), '#e8b43c', K2); k.linie('M12 -92l-5 8l7 5l-4 7', '#a99a80', 1.5); });
            statt(ei, 'kopf', k => { k.teil(oval(2, -52, 20, 4), SENF, K2); k.teil('M-10 -54Q-10 -68 2 -68Q16 -68 14 -54Z', SENF, K2); }); { const g = ei.teile.find(t => t.n === 'gesicht');
            g.varianten = minen({ x: 5, y: -4, a: 22, r: 5, mund: [6, 14, 18], vorn: k => k.teil(kreis(7, 4, 4), '#f0b8a0', K2) });
            } for (const [t, x] of [['armH', 33], ['armV', -30]]) { ei.teile.find(q => q.n === t).x = x; } F('ei', ei);
        // ----- chess pieces -----
        const fuss = (k, f, o) => { k.teil('M-10 -56Q-9 -12 -20 -2H22Q11 -12 12 -56Z', f, { kante: 1.6, schatten: 3, muster: o, mg: 12, mf: 'rgba(255,248,225,.35)' });
            k.teil(rund(-25, -5, 52, 11, 5), dunkel(f, .1), K1); k.teil(rund(-29, 5, 60, 14, 6), f, K1); k.teil(rund(-17, -60, 36, 8, 4), hell(f, .15), K1); };
        const figur = (f, kopf, m, o) => Object.assign({ art: 'mensch', stimme: 'mann', groesse: .85, hoehe: 122, geht: 'gleiten', masse: [-34, -122, 34, 2], teile: [{ n: 'koerper', x: 0, y: -20, z: 1,
            male: k => fuss(k, f, o && o.muster) }, { n: 'kopf', an: 'koerper', x: 0, y: -56, z: 2, male: kopf }, { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 2.1, varianten: minen(m) }] }, o);
        const kugel = f => k => { k.teil(kreis(1, -24, 24), f, { kante: 1.6, schatten: 3 }); k.druck(oval(-8, -36, 7, 5), '#ffffff', { a: .3 }); };
            F('bauer', figur('#efe3c6', kugel('#efe3c6'), { x: 4, y: -28, a: 17, r: 4.4, mund: [6, -14, 13] }, { groesse: .72, stimme: 'kind' }));
            F('bauerdunkel', figur(PET, kugel(PET), { x: 4, y: -28, a: 17, r: 4.4, mund: [6, -14, 13] }, { groesse: .72, stimme: 'kind' }));
        F('turm', figur(TUE, k => { k.teil('M-24 0V-40H-14V-32H-5V-40H6V-32H15V-40H25V0Z', TUE, { kante: 1.8, schatten: 3, muster: 'stein', mg: 13 });
            }, { x: 3, y: -20, a: 19, r: 4.4, mund: [4, -7, 14] }, { groesse: 1 })); F('springer', figur('#efe3c6',
            k => { k.teil('M-20 2Q-30 -40 -4 -58L-2 -72L10 -58Q34 -48 46 -28Q48 -14 36 -14Q24 -14 16 -24Q18 -8 22 2Z', '#efe3c6', { kante: 1.8, schatten: 3 });
            k.teil('M-4 -60Q-34 -48 -26 2L-18 0Q-24 -36 0 -54Z', KIR, { kante: 1.2, schatten: 2, muster: 'fell', mg: 7 }); k.druck(kreis(39, -26, 2), TI);
            }, { x: 14, y: -42, a: 12, r: 4.2, mund: [32, -18, 9] }, { hoehe: 142, masse: [-34, -142, 44, 2], groesse: .95, geht: 'huepfen', stimme: 'hund' }));
        // ----- flowers that talk -----
        const bluete = (kopf, m, o) => Object.assign({ art: 'mensch', stimme: 'fee', groesse: .9, hoehe: 118, geht: 'gleiten', masse: [-30, -122, 32, 2], teile: [{ n: 'koerper', x: 0, y: 0, z: 1,
            male: k => { k.band('M0 2Q8 -34 0 -72', '#4f8a5c', 7, { schatten: 3 }); k.teil(blatt(0, -6, 34, 9, -.25) + blatt(0, -6, 34, 9, PI + .25), '#5f9a5e', K1);
            } }, { n: 'armH', an: 'koerper', x: 3, y: -40, z: .5, male: k => k.teil('M-3 -2Q-14 18 0 38Q14 18 3 -2Z', '#4f8a5c', K1) }, { n: 'kopf', an: 'koerper', x: 0, y: -70, z: 2, male: kopf },
            { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 2.1, varianten: minen(m) }, { n: 'armV', an: 'koerper', x: -3, y: -40, z: 3, male: k => k.teil('M-3 -2Q-14 18 0 38Q14 18 3 -2Z', '#6fa968', K1) }] }, o);
        F('rosenfrau', bluete(k => { k.teil(wolke(0, -20, 66, 62, 4), dunkel(KIR, .1), K1); k.teil(wolke(1, -19, 50, 46, 7), KIR, K1); k.teil(kreis(2, -18, 19), '#e0607a', K2);
            }, { x: 4, y: -22, a: 15, r: 4, mund: [5, -10, 12] })); F('tulpenmann', bluete(k => { k.teil('M-26 -48Q-34 0 0 2Q34 0 28 -48L14 -34L1 -54L-12 -34Z', SENF, K1);
            k.teil('M-13 -36Q-16 0 1 1Q18 0 15 -36L1 -52Z', '#eebf5a', K2); }, { x: 3, y: -22, a: 15, r: 4, mund: [4, -10, 12] }, { stimme: 'mann' }));
        F('margerite', bluete(k => { let d = ''; for (let i = 0; i < 12; i++) { d += blatt(1, -20, 34, 8, i * .5236); } k.teil(d, '#fdf8ea', K1); k.teil(kreis(1, -20, 17), '#eebf4a', K1);
            }, { x: 3, y: -23, a: 13, r: 3.8, mund: [4, -13, 11] }, { stimme: 'kind', groesse: .72 }));
            F('glockenblume', bluete(k => { k.teil('M-24 2Q-28 -44 0 -48Q30 -44 26 2L16 -5L9 5L1 -4L-8 5L-15 -5Z', VIO, K1); k.teil('M-12 -44Q0 -58 14 -44Q0 -38 -12 -44Z', '#5f9a5e', K2);
            }, { x: 3, y: -22, a: 16, r: 4, mund: [4, -10, 12] }));
        // ----- flamingo, flutterers, fish -----
        F('flamingo', { art: 'vogel', stimme: 'vogel', groesse: 1, hoehe: 150, geht: 'gehen', masse: [-44, -152, 52, 2], teile: [{ n: 'beinH', x: 4, y: -56, z: 0,
            male: k => { k.linie('M0 0L2 28L-2 54M-6 55H9', '#d9687a', 3.4); } }, { n: 'beinV', x: -5, y: -56, z: .1, male: k => { k.linie('M0 0L2 28L-2 54M-6 55H9', '#e88a94', 3.6);
            k.druck(kreis(2, 28, 3), '#d9687a'); } }, { n: 'koerper', x: 0, y: -66, z: 1, male: k => { k.teil('M-42 -8Q-24 -28 6 -22Q28 -14 24 6Q10 20 -14 14Q-34 10 -42 -8Z', '#ee9aa2',
            { muster: 'fell', mg: 9, kante: 1.6, schatten: 3 }); } }, { n: 'kopf', an: 'koerper', x: 18, y: -6, z: 2, maul: true,
            male: k => { k.band('M0 0Q34 -10 18 -36Q2 -58 18 -72', '#ee9aa2', 11, { schatten: 3 }); k.teil(oval(20, -76, 14, 12), '#f2a8ae', K1); k.linie('M-2 -6q16 6 24 -6', TUE, 5);
            } }, { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 2.1, varianten: minen({ x: 22, y: -79, a: 11, r: 3.4, mund: false,
            vorn: k => { k.teil('M29 -82Q46 -82 46 -64Q42 -58 38 -60Q40 -70 28 -70Z', CREME, K2); k.druck('M44 -72Q47 -62 42 -59Q38 -58 39 -63Q42 -68 42 -72Z', TI);
            } }) }, { n: 'fluegelV', an: 'koerper', x: 2, y: -10, z: 3, male: k => { k.teil('M6 -6Q-26 -16 -44 4Q-30 6 -32 13Q-18 12 -14 18Q4 14 8 4Z', '#e07a88',
            { muster: 'schuppen', mg: 9, kante: 1.2, schatten: 2 }); } }] });
        const falter = (fl, kr, o) => { const d = P.falter(o); for (const [n, s] of [['fluegelH', -1], ['fluegelV', 1]]) { statt(d, n, k => k.g(0, 0, 0, s, q => fl(q, s < 0)));
            } if (kr) { statt(d, 'koerper', kr); } return d; };
        F('brotfalter', falter((k, h) => { k.teil('M0 2Q-6 -8 -12 -26Q-26 -34 -38 -24Q-42 -14 -34 -8L-30 14Q-12 16 0 2Z', h ? '#c98f4e' : '#dba765', K2);
            k.druck('M-6 0Q-12 -10 -16 -20Q-26 -26 -33 -19Q-34 -12 -28 -8L-25 8Q-12 9 -6 0Z', h ? '#eed08a' : '#fbeab0'); }, k => { k.teil(rund(-4, -12, 8, 25, 4), '#a4553a', K2);
            k.teil(kreis(0, -15, 6), '#f4e8cd', K2); k.auge(1, -16, 2.4); k.linie('M-2 -20q-3 -7 -7 -8M2 -20q3 -7 7 -8', TI, 1.2); }, {}));
            F('kartenfalter', falter((k, h) => { k.g(-3, 0, -1.05, 1, q => { karte(q, 26, 38, h ? 'blatt' : 'herz', 1, { kante: 1.1, schatten: 1.8 }); }); }, null, {}));
            F('lichtfalter', P.falter({ farbe: '#7ae0d0', licht: true, groesse: .8 }));
        const tb = P.falter({ art: 'fledermaus', farbe: '#5a5590', groesse: 1.05 }); mit(tb, 'koerper', null, k => { k.linie('M-3 8V20M3 8V20', '#3b3560', 2); k.teil(oval(0, 23, 24, 4.5), '#e8dcc0', K2);
            k.g(-8, 22, 0, .42, q => tasse(q, { unter: false })); k.g(9, 22, 0, .36, q => tasse(q, { unter: false, f: MINZ })); }); F('teefledermaus', tb);
            F('fischrot', P.fisch({ farbe: '#d8604f', streifen: '#f6dcc0' })); F('fischblau', P.fisch({ farbe: '#3f9fa8', streifen: '#cfeadf', groesse: .85 }));
    }

    // ---------- pictures: ground, distance, sky ----------
    /** surface of the clock hill and of the castle terrace, world x -> y */
    const HUEGEL = [1040, 1512, 1110, 1470, 1180, 1390, 1250, 1270, 1330, 1205, 1450, 1186, 1600, 1192, 1750, 1180, 1900, 1192, 2060, 1186, 2170, 1206, 2250, 1280, 2310, 1392, 2370, 1474, 2440, 1512];
    const TERR = [5420, 1512, 5480, 1440, 5530, 1300, 5600, 1212, 5720, 1190, 5900, 1184, 6100, 1190, 6300, 1182, 6500, 1190, 6720, 1186];
    const hoeheAuf = (l, x) => { for (let i = 0; i < l.length - 2; i += 2) { if (x >= l[i] && x <= l[i + 2]) { const q = (x - l[i]) / (l[i + 2] - l[i]);
        return l[i + 1] + (l[i + 3] - l[i + 1]) * (q * q * (3 - 2 * q)); } } return 1500; };
    const grasrand = (k, l, x1, x2, ab, name) => { for (let x = x1; x < x2; x += ab) { const r = WW.zufall(name + x), y = hoeheAuf(l, x), a = (hoeheAuf(l, x + 8) - hoeheAuf(l, x - 8)) / 16;
        k.g(x, y + 5, Math.atan(a), 1, q => T.grasbueschel(q, { b: r.von(26, 52), h: r.von(12, 26), farbe: r.aus(['#5f9f7c', '#77b088', '#4d8f78']), saat: x, blueten: r() < .16 ? r.aus([ROSE, '#fdf4de',
        SENF]) : null })); } };
    function bilderBoden() {
        WW.boden('bodenfern', { x1: -1700, x2: 8300, tief: 900, farbe: '#86bdb4', muster: 'rauten', mg: 80, mf: 'rgba(255,248,226,.34)', wellig: 240, lang: 860, saat: 4 });
        WW.boden('bodenhuegel', { x1: -900, x2: 7500, tief: 760, farbe: '#74b3a2', muster: 'blatt', mg: 20, wellig: 130, lang: 640, saat: 3 });
        WW.boden('bodenoben', { x1: -300, x2: 6900, tief: 460, farbe: '#86b98f', wellig: 26, saat: 5, weg: '#ecd9b0', wegb: 40, wegmuster: 'pflaster', abstand: 64, saum: (k, x, y,
            r) => { if (r() < .6) { k.g(x, y + 4, 0, 1, q => T.grasbueschel(q, { b: r.von(24, 48), h: r.von(12, 24), farbe: r() < .5 ? '#6aa582' : '#8dbb86', saat: x })); } } });
        WW.boden('bodenhaupt', { x1: -200, x2: 6800, tief: 560, farbe: '#83b98a', mg: 24, wellig: 10, saat: 2, abstand: 80, saum: (k, x, y,
            r) => { if (r() < .7) { k.g(x, y + 5, 0, 1, q => T.grasbueschel(q, { b: r.von(26, 54), h: r.von(12, 26), farbe: r.aus(['#68a37c', '#7db385', '#94bf7e']), saat: x,
            blueten: r() < .15 ? r.aus(['#fdf4de', ROSE]) : null })); } } });
        WW.boden('bodenvorn', { x1: -400, x2: 7000, tief: 260, farbe: '#3f7a70', wellig: 26, saat: 8, abstand: 44, saum: (k, x, y, r) => { k.g(x, y + 6, 0, 1, q => T.grasbueschel(q,
            { b: r.von(34, 66), h: r.von(18, 44), farbe: r.aus(['#3f7f6c', '#4f8f74', '#35706a']), saat: x })); } });
        // the sun is a clock without hands, fast asleep
        B('sonnenuhrsonne', k => { k.leuchte(kreis(0, 0, 118), '#e6f0ff', { r: 0, tag: ['#fff2cf', '#f6cf8a'], weich: 40, flacker: 0 }); for (let i = 0; i < 12; i++) { const w = i * PI / 6;
            k.linie(`M${Math.cos(w) * 104} ${Math.sin(w) * 104}L${Math.cos(w) * (i % 3 ? 94 : 84)} ${Math.sin(w) * (i % 3 ? 94 : 84)}`, '#b98a4a', i % 3 ? 4 : 8); } k.auge(-34, -14, 13, { zu: true });
            k.auge(34, -14, 13, { zu: true }); k.linie('M-26 30Q0 50 26 30', '#b98a4a', 5); k.druck(oval(-58, 18, 16, 11) + oval(58, 18, 16, 11), '#e58a78', { a: .45 }); });
        // stars and pictures made of stars, only at night
        for (const [n, s] of [['sterne1', 3], ['sterne2', 8], ['sterne3', 17]]) { B(n, k => { const r = WW.zufall('st' + s); for (let i = 0; i < 26; i++) { const g = r.von(2.5, 7);
            k.leuchte(i % 4 ? kreis(r.von(-380, 380), r.von(-260, 260), g * .6) : funkel(r.von(-380, 380), r.von(-260, 260), g * 2.4), i % 5 ? '#fff6d8' : '#bfe8ff', { r: 0, weich: 5 }); } }); }
        for (const [n, p] of [['bildtasse', [-90, -60, -70, 40, -20, 62, 30, 40, 50, -60, -90, -60, 50, -40, 96, -30, 90, 14, 40, 16]], ['bildhase', [-60, 60, -70, 0, -30, -20, -44, -110, -14, -26, 4,
            -116, 6, -24, 34, 6, 60, 40, 30, 66, -60, 60]], ['bildkrone', [-80, 40, -90, -40, -44, 0, 0, -70, 44, 0, 90, -40, 80, 40, -80, 40]]]) { B(n,
            k => { k.linie(WW.form.weg(...p), '#dfeeff', 1.6, { a: .5, strich: [3, 6] }); for (let i = 0; i < p.length; i += 2) { k.leuchte(funkel(p[i], p[i + 1], 13), '#fff0c0', { r: 0, weich: 7 }); } }); }
        B('tassenlaterne', k => { k.teil(oval(0, -3, 20, 5), '#3f5a66', { kante: 1.2 }); k.band('M0 -4V-126Q0 -150 22 -150Q38 -150 36 -134', '#3f5a66', 5.500);
            k.g(36, -86, PI, 1, q => { q.leuchte('M-20 -34H20Q20 -4 8 0H-8Q-20 -4 -20 -34Z', '#ffc060', { r: 230, tag: ['#fbeccb', '#e9c88a'], flacker: .25 });
            q.linie('M20 -28q14 -2 10 12q-3 8 -13 8', '#e9c88a', 4); q.linie('M-20 -26H20', KIR, 2.6); }); k.linie('M36 -134V-86', TI, 1.6); });
            B('wandlampe', k => { k.teil(rund(-4, -6, 8, 22, 3), SENF, { kante: 1 }); k.leuchte(tropfen(0, -14, 9), '#ffb95a', { r: 200, tag: ['#fff0b8', '#ffb95a'], flacker: .4 }); });
            B('seelicht', k => { k.leuchte('M-13 -8L-9 -34H9L13 -8Q0 -3 -13 -8Z', '#ffb060', { r: 150, tag: ['#fbeccb', '#e9c88a'], flacker: .35 });
            k.teil('M-28 -10L-14 4H14L28 -10Q0 0 -28 -10Z', '#fdf6e4', { kante: 1.2 }); });
        B('wo1', k => T.wolke(k, { b: 280, h: 92, farbe: '#f7f2e4' })); B('wo2', k => T.wolke(k, { b: 200, h: 72, saat: 4, farbe: '#f7f2e4' }));
            B('wo3', k => { T.wolke(k, { b: 230, h: 84, saat: 8, farbe: '#f3dcd6' }); });
        // giant chess pieces and cards far away
        B('fernturm', k => { k.teil('M-90 0Q-60 -40 -56 -120L-48 -330H-80V-420H-46V-388H-18V-420H18V-388H46V-420H80V-330H48L56 -120Q60 -40 90 0Z', '#5f9f9c', { muster: 'stein', mg: 40 });
            k.teil(rund(-96, -26, 192, 30, 10), '#549490'); }); B('fernlaeufer', k => { k.teil('M-80 0Q-40 -60 -34 -220Q-70 -300 0 -410Q70 -300 34 -220Q40 -60 80 0Z', '#dfd6b8');
            k.teil(kreis(0, -424, 18), '#dfd6b8'); k.teil(rund(-56, -236, 112, 24, 10), '#cfc4a2'); k.linie('M14 -370L-20 -300', '#8a8470', 8); k.teil(rund(-90, -24, 180, 28, 10), '#cfc4a2'); });
        B('fernpferd', k => { k.teil('M-90 0Q-80 -120 -60 -180Q-90 -330 20 -390L26 -430L64 -380Q130 -350 160 -290Q160 -250 120 -252Q80 -260 50 -290Q30 -200 74 -100Q84 -40 92 0Z', '#dfd6b8');
            k.teil('M20 -392Q-70 -350 -58 -190L-80 -180Q-110 -350 14 -410Z', '#c98f8c', { muster: 'fell', mg: 18 }); k.druck(kreis(82, -330, 9), '#6a5a78'); k.teil(rund(-100, -24, 200, 28, 10), '#cfc4a2'); });
        for (const [n, z, v] of [['fernkarte1', 'herz', 3], ['fernkarte2', 'blatt', 5], ['fernkarte3', 'mond', 2]]) { B(n, k => karte(k, 230, 340, z, v, { farbe: '#e6ddc4', f: misch(ZF[z], '#cfe0d6', .35) })); }
        // clipped trees and tea hills in the middle distance
        B('formbaum1', k => { k.band('M0 0V-60', '#7a5a4a', 14); k.g(0, -56, 0, 1, q => { q.teil('M96 -84Q140 -96 128 -52Q116 -24 82 -30V-46Q108 -44 112 -62Q112 -78 92 -70Z', '#4f9480',
            { muster: 'blatt', mg: 12 }); q.teil('M-100 -120H100Q98 -20 44 -2H-44Q-98 -20 -100 -120Z', '#58a08a', { muster: 'blatt', mg: 13 });
            q.teil(oval(0, -120, 100, 20), '#6fb398', { muster: 'blatt', mg: 11 }); }); }); B('formbaum2', k => { k.band('M0 0V-260', '#7a5a4a', 10);
            for (const [y, r] of [[-56, 62], [-150, 48], [-226, 34]]) { k.teil(kreis(0, y, r), y === -150 ? '#4f9480' : '#62a88c', { muster: 'blatt', mg: 12 }); } });
        B('formbaum3', k => { k.band('M0 0V-50', '#7a5a4a', 14); k.teil(herz(0, -140, 92), '#58a08a', { muster: 'blatt', mg: 13 });
            for (const [x, y] of [[-50, -170], [30, -130], [0, -80], [64, -180], [-20, -200]]) { T.bluete(k, { x, y, r: 9, farbe: ROSE }); } }); B('formbaum4', k => { k.band('M0 0V-40', '#7a5a4a', 14);
            k.teil('M-58 -30Q-70 -110 -30 -170Q-60 -200 -40 -250Q-26 -210 -6 -204Q14 -210 30 -254Q46 -200 20 -172Q66 -120 56 -30Z', '#4f9480', { muster: 'blatt', mg: 13 }); });
        B('tassenhaus', k => { tasse(k, { b: 190, h: 150, f: '#f1e8d2', m: 'punkte', zf: ROSE, mg: 34 }); k.g(-10, -148, 0, 1, q => T.dach(q, { b: 150, h: 90, art: 'glocke', farbe: '#c2606a', ueber: 6 }));
            T.tuer(k, { x: -10, y: -4, b: 34, h: 58, farbe: TUE, rahmen: '#d9c9a6' }); k.fenster(-58, -62, 28, 34, { form: 'rund' }); k.fenster(38, -62, 28, 34, { form: 'rund' }); });
            B('zuckerturm', k => { for (const [x, y, s] of [[-34, 0, 1], [30, 0, 1], [-2, -58, .94], [-6, -112, .8], [2, -158, .64]]) { k.g(x, y, (x % 7) * .02, s,
            q => { q.teil(viel(-32, 0, 32, 0, 32, -58, -32, -58), '#fbf6ea', { muster: 'punkte', mf: 'rgba(160,190,200,.35)', mg: 8 });
            q.teil(viel(-32, -58, 32, -58, 42, -70, -20, -70), '#ffffff', { kante: 1.2, schatten: 0 }); }); } k.fenster(-2, -76, 18, 22, { form: 'bogen', sims: false });
            k.fenster(-34, -16, 20, 24, { form: 'bogen', sims: false }); });
        B('kellemuehle', k => { k.teil('M-52 0L-34 -190H34L52 0Z', '#efe3c8', { muster: 'karo', mf: 'rgba(63,159,152,.4)', mg: 30 });
            k.g(0, -188, 0, 1, q => T.dach(q, { b: 70, h: 56, art: 'glocke', farbe: KIR })); T.tuer(k, { b: 32, h: 56, farbe: PET, rahmen: '#c9b790' }); k.fenster(0, -110, 24, 30, { form: 'rund' }); });
            B('kellefluegel', k => { for (let i = 0; i < 4; i++) { k.g(0, 0, i * PI / 2 + .3, 1, q => { q.band('M0 0V-84', '#cfd4d8', 7); q.teil(oval(0, -106, 20, 28), '#e2e6e6');
            q.druck(oval(-5, -112, 7, 13), '#ffffff', { a: .6 }); }); } k.teil(kreis(0, 0, 10), SENF); });
        // hedge maze, herbarium plants as trees
        B('hecke', k => { k.teil(rund(-150, -74, 300, 78, 22), '#4d9279', { muster: 'blatt', mg: 14 }); k.teil(rund(-150, -84, 300, 26, 13), '#6bb092', { muster: 'blatt', mg: 11 });
            for (const x of [-110, -30, 60, 120]) { T.bluete(k, { x, y: -40 - (x % 4) * 6, r: 7, farbe: x % 20 ? '#fdf4de' : ROSE }); } });
            B('heckentor', k => { k.teil('M-90 4V-90Q-90 -180 0 -184Q90 -180 90 -90V4H44V-80Q44 -124 0 -126Q-44 -124 -44 -80V4Z', '#4d9279', { muster: 'blatt', mg: 14 }); k.teil(Z.herz(0, -200, 20), KIR); });
        B('farn1', k => { farn(k, 230, '#5f9f7a', -.12); farn(k, 180, '#7fb38a', .34); farn(k, 150, '#4f8f78', -.55); zettel(k, 14, -20, 50, .1); }); B('farn2', k => { farn(k, 150, '#8fbf86', .2);
            farn(k, 130, '#5f9f7a', -.3); k.linie('M-14 -30l28 -8', '#fbf3dd', 7); }); B('presse1', k => { k.band('M0 0Q-10 -90 6 -190', '#6f9a6a', 5);
            for (const [y, s, w] of [[-50, 1, -.6], [-80, -1, 3.8], [-112, 1, -.7], [-140, -1, 3.9]]) { k.teil(blatt(-2, y, 50, 13, w), '#7fae74', { kante: 1.2 });
            k.linie(`M-2 ${y}l${s * 34} ${-22}`, '#4f7f58', 1.2); } for (let i = 0; i < 9; i++) { T.bluete(k,
            { x: -26 + (i * 37 % 64), y: -188 - (i * 23 % 50), r: 10, farbe: i % 3 ? '#c96a8a' : '#e6a3b4', n: 6 }); } k.linie('M-16 -30l26 -10M-10 -150l24 8', '#fbf3dd', 7); zettel(k, 20, -12, 58, -.08); });
        B('presse2', k => { k.band('M0 0Q14 -120 -4 -230', '#5f8f7a', 5); for (let i = 0; i < 8; i++) { const y = -46 - i * 23;
            k.teil(blatt(3, y, 62 - i * 5, 9, i % 2 ? -.5 : 3.64), i % 2 ? '#5fa59a' : '#74b3a2', { kante: 1.2 }); } k.teil(stern(-4, -236, 34, 17, 9), VIO);
            k.teil(kreis(-4, -236, 13), SENF, { kante: 1.2 }); k.linie('M-10 -120l28 -6', '#fbf3dd', 7); zettel(k, -20, -14, 54, .06); });
        B('buschblau', k => T.busch(k, { b: 150, h: 92, farbe: '#4a8f86', blueten: '#fdf4de' })); B('buschkir', k => T.busch(k, { b: 130, h: 80, farbe: '#5f9a6a', blueten: KIR, saat: 5 }));
            B('gras1', k => T.grasbueschel(k, { b: 70, h: 34, farbe: '#5f9f7c', blueten: ROSE })); B('gras2', k => T.grasbueschel(k, { b: 56, h: 28, farbe: '#7db385', saat: 7 }));
            B('stein1', k => T.stein(k, { b: 66, h: 34, farbe: '#8fa5a0', moos: true })); B('stein2', k => T.stein(k, { b: 44, h: 26, farbe: '#a59f9a', saat: 4 }));
        B('minipilz', k => { for (const [x, h, f] of [[-20, 34, KIR], [2, 48, TUE], [22, 28, SENF]]) { k.g(x, 0, x * .006, 1, q => T.pilz(q, { h, farbe: f, licht: true })); } });
            B('trittsteine', k => { for (const [x, y, b] of [[-60, 0, 44], [0, 14, 52], [62, 2, 40]]) { k.teil(oval(x, y, b / 2, b * .2), '#e6dcc4', { kante: 1.4, schatten: 3, muster: 'stein', mg: 14 });
            } }); B('pfuetze', k => { k.teil(oval(0, 0, 66, 14), ['#9fd8d2', '#5fb0b0'], { kante: 1.4, schatten: 0 }); k.druck(oval(-18, -3, 20, 3), '#ffffff', { a: .6 });
            k.g(20, 2, 0, .5, q => q.teil('M-14 0H14L8 8H-8Z', '#fbf3dd', { kante: 1 })); });
        // small things in the grass: no lawn without a story
        B('knoepfe', k => { for (const [x, y, r, f] of [[-24, -4, 9, KIR], [0, 2, 12, TUE], [24, -3, 8, SENF]]) { k.teil(oval(x, y, r, r * .62), f, { kante: 1.2, schatten: 2 });
            k.druck(oval(x - r * .25, y, r * .13, r * .1) + oval(x + r * .25, y, r * .13, r * .1), TI); } });
            B('gefallenekarte', k => { k.teil(viel(-34, -6, 6, -16, 34, 4, -8, 14), CREME, { kante: 1.4, schatten: 2.5 }); k.g(0, -1, .12, 1, q => q.druck(Z.blatt(0, 0, 7), PET), .6); });
            B('gefallenekarte2', k => { k.teil(viel(-30, 6, -4, -14, 32, -6, 8, 14), MINZ, { kante: 1.4, schatten: 2.5 }); k.g(1, 0, -.1, 1, q => q.druck(Z.herz(0, 0, 7), KIR), .6); });
            B('gaenseblumen', k => { for (const [x, y, s] of [[-30, 0, 1], [-10, -10, .8], [12, 2, 1.1], [32, -7, .85], [2, 12, .7]]) { k.linie(`M${x} ${y}v${-12 * s}`, '#5f9f6c', 2);
            k.g(x, y - 14 * s, 0, s, q => { let d = ''; for (let i = 0; i < 9; i++) { d += blatt(0, 0, 11, 3, i * .698); } q.teil(d, '#fdfaf0', { kante: .9, schatten: 1.5 });
            q.teil(kreis(0, 0, 4), SENF, { kante: .7, schatten: 0 }); }); } });
        B('schluesselblumen', k => { for (const [x, h, w] of [[-20, 40, -.16], [2, 54, .04], [22, 38, .2]]) { k.g(x, 2, w, 1,
            q => { q.teil(blatt(0, -4, 24, 6, -.5) + blatt(0, -4, 24, 6, PI + .5), '#5f9f7a', { kante: 1, schatten: 1.5 }); T.schluessel(q, { l: h, farbe: '#e6b84a' }); }); } });
            B('kelleblumen', k => { for (const [x, h, w, f] of [[-18, 44, -.2, KIR], [4, 58, .02, '#cfd6d8'], [24, 42, .24, SENF]]) { k.g(x, 2, w, 1,
            q => { q.band(`M0 0V${-h}`, '#6a9a6c', 3.4, { kante: .8, schatten: 1.5 }); q.teil(blatt(0, -8, 20, 5, -.6), '#6fae7c', { kante: .9, schatten: 1.5 });
            q.teil(oval(0, -h - 9, 8, 12), f, { kante: 1.2, schatten: 2 }); q.druck(oval(-2, -h - 12, 2.4, 5), '#ffffff', { a: .6 }); }); } });
            B('teebeutel', k => { k.linie('M14 -4q14 -10 26 -2', '#fbf6ea', 1.6); k.teil(recht(36, -8, 12, 10), KIR, { kante: .8, schatten: 1 });
            k.g(0, 0, -.15, 1, q => q.teil('M-16 -14L-9 -20H9L16 -14V10H-16Z', '#e2c79a', { muster: 'punkte', mg: 5, kante: 1.2, schatten: 2.5 })); });
        B('maulwurfsloch', k => { k.teil('M-44 4Q-34 -26 0 -28Q34 -26 44 4Q0 14 -44 4Z', '#8a6450', { muster: 'schraffur', mg: 8, kante: 1.6 });
            k.teil(oval(0, -20, 20, 7), '#3a2a34', { kante: 1.2, schatten: 0 }); k.band('M4 -20V-54H20', SENF, 6, { schatten: 2 }); k.teil(kreis(24, -54, 7), '#bfe6e2', { kante: 1.2 }); });
            B('fussspuren', k => { for (let i = 0; i < 5; i++) { const x = -60 + i * 30, y = i % 2 ? 7 : -5;
            k.druck(oval(x, y, 8, 4) + oval(x + 10, y - 3, 2.4, 1.6) + oval(x + 11, y + 1, 2.4, 1.6), '#4f7f62', { a: .5 }); } }); B('blumenteppich', k => { const r = WW.zufall('bt');
            k.druck(wolke(0, 0, 300, 74, 5), '#a9cf9a', { a: .5, weich: 10 }); for (let i = 0; i < 26;
            i++) { const w = r.von(0, 6.3), q = Math.sqrt(r()) * .92, x = Math.cos(w) * 142 * q, y = Math.sin(w) * 34 * q; k.linie(`M${x} ${y}v-6`, '#5f9f6c', 1.6);
            T.bluete(k, { x, y: y - 9, r: r.von(4.5, 7.5), farbe: r.aus([KIR, ROSE, '#fdf4de', SENF, '#8a86c8']) }); } }); B('blumenteppich2', k => { const r = WW.zufall('bu');
            k.druck(wolke(0, 0, 260, 64, 9), '#8fc4b0', { a: .55, weich: 10 }); for (let i = 0; i < 22;
            i++) { const w = r.von(0, 6.3), q = Math.sqrt(r()) * .92, x = Math.cos(w) * 120 * q, y = Math.sin(w) * 28 * q, z = ZN[i % 4]; k.linie(`M${x} ${y}v-8`, '#4f8f78', 1.8);
            k.teil(Z[z](x, y - 14, 6), ZF[z], { kante: .9, schatten: 1.2 }); } });
        const insel = (k, fn) => { k.teil('M-150 0Q-120 44 -70 54Q-50 104 -6 128Q10 92 40 78Q60 46 104 40Q140 26 152 0Q0 -22 -150 0Z', ['#a68a78', '#6f5f6c'], { muster: 'stein', mg: 26, ma: .6, kante: 2.2,
            schatten: 8, grad: 'v' }); k.teil('M-156 2Q-140 -16 0 -22Q144 -16 158 2Q130 20 96 12Q60 26 20 14Q-30 28 -70 14Q-120 22 -156 2Z', '#7db58c', { muster: 'gras', mg: 13, kante: 1.8, schatten: 3 });
            fn(); for (const x of [-120, -52, 74, 126]) { k.g(x, -6, 0, .7, q => T.grasbueschel(q, { b: 44, h: 24, farbe: '#5f9f7c', saat: x, blueten: x % 4 ? ROSE : null })); } };
            B('insel1', k => insel(k, () => { k.g(24, -12, 0, 1, q => { tasse(q, { b: 96, f: '#f1e8d2', m: 'streifen', zf: TUE, mg: 16 });
            q.g(-6, -70, 0, 1, z => T.dach(z, { b: 74, h: 50, art: 'glocke', farbe: KIR, ueber: 4 })); T.tuer(q, { x: -6, y: -4, b: 20, h: 34, farbe: SENF, rahmen: '#d9c9a6' });
            q.fenster(18, -26, 14, 18, { form: 'rund' }); }); k.g(-88, -10, 0, 1, q => T.baum(q, { h: 96, b: 70, farbe: '#5fa58c', saat: 3 })); }));
            B('insel2', k => insel(k, () => { k.g(-40, -10, 0, 1, q => T.brunnen(q, { b: 70, dach: KIR, farbe: '#b9aca8' })); k.g(60, -12, 0, .5, q => q.bild('formbaum2', 0, 0));
            k.g(108, -8, 0, .8, q => T.blume(q, { h: 44, farbe: SENF, art: 'tulpe' })); }));
        gross('wegbau', 330, 1500, 930, 1950, k => { k.teil('M770 1502H900Q920 1560 870 1610Q800 1660 660 1670Q470 1680 440 1740Q430 1800 560 1840Q640 1880 620 1940H470Q440 1860 380 1810Q340 1720 430 1640Q540 1600 680 1600Q780 1580 770 1502Z',
            '#e8d6ae', { muster: 'pflaster', mg: 34, kante: 2, schatten: 2 }); });
        gross('wegpilz', 3480, 1500, 4730, 1900, k => { k.teil('M3490 1756Q3700 1700 3800 1640Q3850 1590 3840 1508H3950Q3960 1600 4040 1690Q4160 1800 4330 1700Q4440 1610 4620 1590Q4700 1590 4720 1640Q4560 1650 4460 1740Q4320 1880 4120 1840Q3980 1800 3900 1700Q3780 1790 3490 1800Z',
            '#e2d3b4', { muster: 'pflaster', mg: 36, kante: 2, schatten: 2 }); });
        gross('wegschloss', 5300, 1490, 6620, 1960, k => { schach(k, [5968, 1500, 6192, 1500, 6330, 1950, 5830, 1950], 5, 8, '#f1e2c2', '#cf5a68', { kante: 2.4, schatten: 3 });
            k.teil('M5300 1720Q5420 1690 5500 1690Q5700 1700 5880 1668L5862 1716Q5700 1752 5520 1742Q5400 1744 5300 1772Z', '#e2d3b4', { muster: 'pflaster', mg: 34, kante: 2, schatten: 2 }); });
        // front plane
        B('vornfarn', k => { farn(k, 210, '#2f6a62', -.4); farn(k, 250, '#3a7a6c', .06); farn(k, 190, '#2a6060', .5); });
            B('vornblume', k => { for (const [x, h, f, a] of [[-46, 96, KIR, 'tulpe'], [-8, 130, SENF, 'tulpe'], [34, 104, ROSE, 'tulpe'], [66, 78, KIR, 'tulpe']]) { k.g(x, 0, x * .002, 1, q => T.blume(q,
            { h, farbe: f, art: a, r: 17 })); } }); B('vorntasse', k => { k.g(0, 6, -.22, 1, q => tasse(q, { b: 130, f: '#e9dcc0', m: 'herzen', zf: KIR, mg: 34, unter: false }));
            k.g(70, 8, .5, 1, q => { q.band('M0 0V-90', '#b9c0c4', 8); q.teil(oval(0, -108, 17, 25), '#d5dada'); }); });
            B('vornlaterne', k => T.laterne(k, { h: 230, art: 'haken', farbe: '#2f4a52', licht: '#ffc65a' })); B('vornzaun', k => { for (let i = 0; i < 6;
            i++) { k.g(-110 + i * 44, 4, (i % 3 - 1) * .05, 1, q => { q.band('M0 0V-62', '#c9ced0', 8); q.teil(oval(0, -80, 14, 21), '#e0e4e2'); q.druck(oval(-4, -85, 4, 9), '#ffffff', { a: .7 }); });
            } k.band('M-128 -30Q0 -20 128 -34', KIR, 6); }); B('vornkarte', k => { k.g(0, 20, -.2, 1, q => karte(q, 120, 176, 'blatt', 5)); k.g(66, 26, .24, 1, q => karte(q, 120, 176, 'herz', 3)); });
            B('vornpilz', k => { k.g(-30, 0, -.06, 1, q => T.pilz(q, { h: 120, b: 150, farbe: TUE, licht: true })); k.g(56, 6, .1, 1, q => T.pilz(q, { h: 78, b: 96, farbe: KIR, licht: true })); });
    }

    // ---------- pictures: rabbit hole and rabbit house ----------
    const buechse = (k, x, y, f, h) => { h = h || 22; k.teil(rund(x - 8, y - h, 16, h, 3), f, { kante: 1, schatten: 2 }); k.teil(rund(x - 9, y - h - 4, 18, 6, 2), '#fbf0d8', { kante: .8, schatten: 1 });
        k.druck(recht(x - 5, y - h * .7, 10, h * .36), '#fbf3dd'); };
    function bilderBau() {
        gross('schacht', -80, 120, 560, 1530, k => {
            k.teil('M-90 206Q20 176 120 204L360 208Q440 190 486 246Q528 330 500 460Q470 560 506 690Q540 820 512 960Q488 1080 526 1210Q556 1340 548 1530H-90Z', ['#9a7460', '#5f4550'], { muster: 'schraffur',
                mg: 15, ma: .5, kante: 3, schatten: 10, grad: 'v' });
            for (const [y, f, d] of [[330, '#b98a68', 34], [520, '#7a5a5a', 46], [760, '#a87a62', 40], [980, '#6a5262', 56], [1230, '#8a6a68',
                44]]) { k.druck(`M-90 ${y}Q100 ${y - 26} 250 ${y + 8}T486 ${y - 8}V${y + d}Q380 ${y + d - 22} 250 ${y + d + 6}T-90 ${y + d}Z`, f, { a: .55 }); }
            k.teil('M126 190Q112 300 138 420Q104 560 130 700Q148 860 118 1000Q108 1160 136 1300Q140 1420 96 1530H396Q344 1420 352 1300Q372 1180 344 1040Q330 900 356 760Q374 600 342 470Q330 320 356 194Q240 220 126 190Z',
                ['#2f5a66', '#17303f'], { muster: 'streifen', mg: 26, mf: 'rgba(255,240,200,.07)', kante: 3, schatten: 0, grad: 'v' });
            k.druck('M126 190Q112 300 138 420Q104 560 130 700Q148 860 118 1000Q108 1160 136 1300Q140 1420 96 1530H128Q166 1410 160 1300Q132 1160 146 1000Q174 860 156 700Q130 560 162 420Q138 300 152 194Z',
                '#0f1c2c', { a: .45 });
            for (let x = -80; x < 480; x += 44) { if (x < 104 || x > 360) { k.g(x, 208 + (x > 420 ? (x - 420) * .6 : 0), 0, 1, q => T.grasbueschel(q, { b: 50, h: 28, farbe: x % 88 ? '#5f9f7c' : '#77b088',
                saat: x })); } }
            for (const [x, l, w] of [[140, 90, 18], [176, 60, -10], [300, 76, -14], [336, 110, 12]]) { k.band(`M${x} 200Q${x + w} ${200 + l * .5} ${x - w * .4} ${200 + l}`, '#8a6450', 5,
                { schatten: 2, kante: 1 }); }
            // shelves with jars, books, pictures and lamps down the wall
            const brett = (x, y, b, fn) => { fn(); k.teil(rund(x, y, b, 9, 2), '#c98f5a', { muster: 'bretter', mg: 4, kante: 1.2, schatten: 4 }); }; const glaeser = (x, y, n, s) => { for (let i = 0; i < n;
                i++) { buechse(k, x + 12 + i * 21, y, [KIR, SENF, TUE, '#8fae5a', '#d98a4e'][(i + s) % 5], 18 + (i * 7 + s * 5) % 14); } };
            brett(142, 330, 74, () => glaeser(142, 330, 3, 0)); brett(270, 400, 70, () => k.g(304, 400, 0, 1, q => T.buecherreihe(q, { n: 6, saat: 3 })));
                brett(142, 540, 80, () => { k.g(180, 540, 0, .7, q => tasse(q, { b: 46, m: 'punkte', zf: KIR })); }); brett(268, 640, 82, () => glaeser(270, 640, 3, 2));
                brett(134, 800, 76, () => k.g(172, 800, 0, 1, q => T.buecherreihe(q, { n: 6, saat: 9 }))); brett(262, 900, 80, () => { T.uhr(k, { x: 300, y: 876, r: 20, zeit: [7, 5] }); });
                brett(128, 1080, 82, () => glaeser(130, 1080, 3, 4)); brett(266, 1180, 78, () => k.g(304, 1180, 0, .9, q => T.krug(q, { h: 34, farbe: KIR, blumen: SENF })));
                brett(146, 1330, 76, () => glaeser(148, 1330, 3, 1));
            for (const [x, y, w, f, z] of [[310, 520, .06, SENF, 'herz'], [176, 670, -.08, KIR, 'mond'], [306, 780, .05, TUE, 'tasse'], [170, 940, -.05, SENF, 'blatt'], [308, 1060, .08, KIR, 'herz'], [180,
                1200, -.06, TUE, 'mond']]) { k.g(x, y, w, 1, q => { q.teil(recht(-19, -46, 38, 46), '#c79a3a', { kante: 1.1, schatten: 3 }); q.druck(recht(-14, -41, 28, 36), '#f4e8cd');
                q.druck(Z[z](0, -24, 10), f); }); }
            for (const [x, y] of [[336, 300], [140, 440], [344, 700], [134, 880], [344, 1000], [130, 1180], [344, 1310]]) { k.teil(rund(x - 4, y, 8, 14, 2), '#c79a3a', { kante: .9, schatten: 2 });
                k.leuchte(tropfen(x, y - 6, 7), '#ffb95a', { r: 210, tag: ['#fff0b8', '#ffb95a'], flacker: .4 }); }
            // things in the earth: small burrows, fossils of a tea party
            const loch = (x, y, r, fn) => { k.teil(oval(x, y, r, r * .86), ['#3a5a5f', '#22404a'], { kante: 2.2, schatten: 0 }); fn(); };
                loch(430, 560, 44, () => { k.g(430, 588, 0, .55, q => { q.teil(rund(-40, -16, 80, 18, 5), KIR); q.teil(rund(-46, -34, 12, 36, 4), '#c98f5a'); q.teil(rund(-30, -26, 30, 14, 6), '#fbf6ea');
                }); k.leuchte(kreis(454, 536, 5), '#ffc65a', { r: 110 }); }); loch(440, 860, 46, () => { k.g(440, 892, 0, 1, q => T.tisch(q, { b: 44, h: 22, tuch: ROSE }));
                k.g(440, 866, 0, .5, q => tasse(q, { b: 30, unter: false })); k.leuchte(kreis(440, 826, 5), '#ffc65a', { r: 110 }); });
                loch(40, 700, 48, () => { k.g(40, 736, 0, .8, q => T.kiste(q, { b: 50, h: 24, inhalt: ['#e8883c'] })); k.leuchte(kreis(18, 670, 5), '#ffc65a', { r: 110 }); });
                loch(36, 1120, 46, () => { k.g(38, 1154, 0, .55, q => T.regal(q, { b: 100, h: 100, n: 2, fn: (z, i, y) => buechse(z, 0, y, i ? KIR : SENF, 26) }));
                k.leuchte(kreis(20, 1086, 5), '#ffc65a', { r: 110 }); });
            k.g(60, 430, .5, 1, q => { q.teil('M-24 -30H20Q20 0 6 2H-10Q-24 0 -24 -30Z', '#e9dcc0', { kante: 1.2, schatten: 1 }); });
                k.g(440, 1060, -.4, .9, q => T.schluessel(q, { l: 54, farbe: '#c9b08a' })); k.g(40, 930, .3, 1, q => { q.linie('M0 0a7 7 0 1 1 8 7a15 15 0 1 1 13 -19a24 24 0 1 1 -38 18', '#d9c4a0', 5); });
                k.g(446, 1310, .1, 1, q => { q.teil(rund(-26, -8, 52, 12, 6) + kreis(-28, -10, 9) + kreis(-28, 2, 9) + kreis(28, -10, 9) + kreis(28, 2, 9), '#e9dcc0', { kante: 1, schatten: 1 }); });
                for (const [x, y, r] of [[10, 560, 13], [86, 610, 9], [450, 700, 11], [410, 1180, 14], [66, 1270, 12], [20, 1360, 9], [480, 1420, 10]]) { k.teil(oval(x, y, r * 1.5, r), '#b59a88',
                { kante: 1.2, schatten: 2 }); }
            for (const [x, y] of [[60, 260], [430, 330]]) { T.bluete(k, { x, y, r: 7, farbe: ROSE }); }
        });
        B('loch-schild', k => { T.schild(k, { b: 74, h: 50, pfahl: 46, farbe: '#d9b27a' }); k.band('M0 -84V-64M-10 -74L0 -86L10 -74', KIR, 5, { kante: .6, schatten: 1 }); });
            B('schachtbuch', k => { k.g(0, 0, 0, 1, q => T.buch(q, { offen: true, b: 30, h: 40, f: KIR })); }); B('schachtstuhl', k => T.stuhl(k, { polster: KIR, farbe: '#c98f5a' }));
            B('marmelade', k => { k.teil('M-15 -38H15Q19 -34 18 0Q0 4 -18 0Q-19 -34 -15 -38Z', '#d96a3a'); k.druck(oval(-8, -20, 3, 12), '#ffffff', { a: .5 });
            k.teil('M-20 -40Q0 -52 20 -40L16 -34H-16Z', '#fbf0d8', { muster: 'karo', mf: KIR, mg: 7, kante: 1.2 }); k.teil(rund(-12, -26, 24, 16, 2), '#fdf6e4', { kante: .8, schatten: 1 });
            k.druck(kreis(0, -18, 5), '#e88a2c'); }); B('nachttischlampe', k => { k.band('M0 0V-26', '#c79a3a', 5); k.teil(oval(0, 0, 14, 4), '#c79a3a', { kante: 1.2 });
            k.leuchte('M-20 -26L-12 -52H12L20 -26Q0 -20 -20 -26Z', '#ffb95a', { r: 190, tag: ['#fbe3b0', '#eebd6a'] }); }); B('globus', k => { k.linie('M-20 -22a24 24 0 0 0 40 16', '#c79a3a', 4);
            k.teil(oval(0, 0, 16, 4), '#8a5a3a', { kante: 1.2 }); k.teil(kreis(0, -26, 20), '#5fa8b0'); k.druck('M-14 -36q10 -6 14 2q-4 10 -12 6ZM4 -22q12 -4 12 6q-8 8 -14 2Z', '#8fb86a'); });
        // the house with the ears
        B('kanhaus', k => {
            for (const [s, x] of [[-1, -92], [1, 84]]) { k.g(x, -330, s * .13, 1, q => { q.teil('M-44 30Q-66 -120 0 -226Q66 -120 44 30Z', '#f3ead6', { muster: 'stroh', mg: 15, kante: 2.4 });
                q.teil('M-22 20Q-36 -96 0 -170Q36 -96 22 20Z', '#e5a3a6', { kante: 1.2, schatten: 2 }); }); }
            k.g(150, -346, .05, 1, q => { q.teil('M-17 0L-12 -84H14L18 0Z', '#e07a3a', { muster: 'quer', mg: 9, mf: 'rgba(120,40,10,.3)' });
                for (const w of [-.5, 0, .5]) { q.teil(blatt(0, -84, 40, 9, -PI / 2 + w), '#5f9a5e', { kante: 1.2 }); } });
            k.teil(viel(-196, 0, -204, -232, 204, -232, 196, 0), '#f5e7c8', { muster: 'blumen', mf: 'rgba(63,159,152,.28)', mg: 34 });
                k.teil(recht(-204, -240, 13, 240) + recht(191, -240, 13, 240) + recht(-204, -240, 408, 13), '#7a3f5f', { muster: 'holz', mg: 7, kante: 1.2 });
                k.teil(rund(-210, -20, 420, 24, 4), '#8fa5a0', { muster: 'stein', mg: 24 });
            k.teil('M-250 -214Q-236 -330 -150 -360Q0 -404 150 -360Q236 -330 250 -214Q190 -232 130 -210Q66 -232 0 -208Q-66 -232 -130 -210Q-190 -232 -250 -214Z', '#e6d3a4', { muster: 'stroh', mg: 20,
                kante: 2.6, schatten: 9 }); k.fenster(0, -268, 58, 58, { form: 'rund', rahmen: '#7a3f5f', licht: '#ffc65a' });
            for (const x of [-164, 164]) { k.fenster(x, -86, 34, 46, { form: 'bogen', rahmen: '#7a3f5f' }); k.teil(rund(x - 26, -82, 52, 12, 3), '#8a5636', { kante: 1, schatten: 3 }); for (let i = 0;
                i < 5; i++) { T.bluete(k, { x: x - 20 + i * 10, y: -86 - (i % 2) * 5, r: 6, farbe: i % 2 ? KIR : '#fdf4de' }); } }
        });
        B('kantuer', k => { k.teil(recht(-124, -196, 248, 196), '#f0dfba', { muster: 'streifen', mf: 'rgba(63,159,152,.24)', mg: 22, kante: 1.6 });
            k.teil(recht(-124, -196, 248, 12) + recht(-124, -196, 11, 196) + recht(113, -196, 11, 196), '#7a3f5f', { muster: 'holz', mg: 6, kante: 1 });
            T.tuer(k, { x: 0, y: -2, b: 66, h: 112, form: 'bogen', farbe: TUE, rahmen: '#e6d3a4' }); k.teil(rund(-44, -160, 88, 30, 6), '#fbf3dd', { kante: 1.4 });
            k.g(0, -134, 0, 1, q => { q.druck('M-10 -2Q-16 -22 -5 -20Q-1 -12 -2 -8H2Q1 -12 5 -20Q16 -22 10 -2Q0 6 -10 -2Z', '#7a3f5f'); }); k.fenster(-78, -46, 38, 58, { rahmen: '#7a3f5f' });
            k.fenster(78, -46, 38, 58, { rahmen: '#7a3f5f' }); });
        B('raum-kan', k => T.raum(k, { b: 248, h: 196, wand: '#8fb3a0', tapete: 'streifen', mg: 22, boden: '#a8704a', fn: q => { q.g(-84, -14, 0, 1,
            z => { z.teil(rund(-34, -92, 68, 92, 3), '#9a5f3c', { muster: 'holz', mg: 10 }); z.teil(rund(-28, -86, 56, 36, 2), '#7a4630', { kante: 1 });
            for (const x of [-18, 0, 18]) { z.teil(rund(x - 6, -80, 12, 24, 5), '#fbf6ea', { kante: 1, schatten: 2 }); z.linie(`M${x} -78v8`, '#c9bfa8', 1);
            } for (const y of [-40, -20]) { z.teil(rund(-28, y - 2, 56, 17, 2), '#b9764c', { kante: 1, schatten: 1 }); z.druck(kreis(0, y + 6, 2.6), SENF); } });
            q.g(10, -12, 0, 1, z => T.teppich(z, { b: 130, farbe: KIR })); q.g(84, -16, 0, 1, z => { z.teil('M-30 0V-46Q-30 -78 0 -80Q30 -78 30 -46V0Z', '#a85a4a', { muster: 'stein', mg: 14 });
            z.teil(bogen(0, 0, 34, 34), '#2f2030', { kante: 1 }); z.g(0, 0, 0, .55, u => T.feuer(u, { b: 44, h: 40, r: 170 })); z.teil(rund(-38, -86, 76, 9, 3), '#e6d3a4', { kante: 1.2 }); }); } }));
        B('familienbild', k => { k.teil(recht(-32, -46, 64, 46), '#c79a3a', { kante: 1.2 }); k.teil(recht(-27, -41, 54, 36), '#bfe0d4', { kante: 0, schatten: 0 });
            k.druck('M-27 -14Q0 -22 27 -14V-5H-27Z', '#83b98a'); k.linie('M10 -12V-26', '#7a5a4a', 4); k.druck(wolke(10, -32, 28, 15, 2), '#58a08a'); T.uhr(k, { x: 10, y: -29, r: 6.6, zeit: [3, 0] });
            for (const [x, s] of [[-14, 1], [-3, .62]]) { k.g(x, -7, 0, s, q => { q.druck('M-5 0Q-6 -10 0 -10Q6 -10 5 0Z', x < -10 ? '#7a5a8a' : KIR); q.druck(kreis(0, -13, 4.4), '#fbf6ec');
            q.druck(blatt(-2, -15, 11, 2, -1.8) + blatt(2, -15, 11, 2, -1.35), '#fbf6ec'); }); } });
        B('jackenstaender', k => { k.band('M0 0V-96M-12 0L0 -10L12 0', '#8a5a3a', 5); k.teil('M-14 -82H12L20 -30Q0 -22 -20 -30Z', '#7a2f5a', { kante: 1.4 });
            k.teil(rund(-5, -100, 22, 14, 4), '#4a3a4a', { kante: 1.2 }); }); B('zuspaetzettel', k => { for (const [x, y, w] of [[-20, 0, -.1], [8, -6, .06], [26, 4,
            .2]]) { k.g(x, y, w, 1, q => { q.teil(recht(-13, -16, 26, 30), '#fdf6e4', { kante: .9, schatten: 2 }); T.uhr(q, { x: 0, y: -4, r: 8, zeit: [x > 0 ? 8 : 12, 0] }); q.linie('M-8 9h15', KIR, 1.8); }); } });
        // garden
        B('ohrenzaun', k => { for (let i = 0; i < 9; i++) { k.g(-104 + i * 26, 0, (i % 3 - 1) * .035, 1, q => { q.teil('M-9 4Q-13 -40 0 -68Q13 -40 9 4Z', i % 2 ? '#f6ecd6' : '#ead9ba',
            { kante: 1.4, schatten: 3 }); q.druck('M-4 -8Q-6 -34 0 -50Q6 -34 4 -8Z', ROSE, { a: .8 }); }); } k.teil(rund(-120, -24, 240, 8, 3), '#c98f5a', { kante: 1.2, schatten: 3 }); });
            B('karottenbeet', k => { k.teil('M-120 0Q-110 -26 0 -26Q110 -26 120 0Q0 14 -120 0Z', '#8a5f4c', { muster: 'schraffur', mg: 9 }); for (let i = 0; i < 6; i++) { const x = -92 + i * 37;
            k.teil(`M${x - 10} -18Q${x} -34 ${x + 10} -18Q${x} -10 ${x - 10} -18Z`, '#e07a3a', { kante: 1.1, schatten: 2 });
            for (const w of [-.5, -.1, .35]) { k.teil(blatt(x, -26, 30, 6, -PI / 2 + w), w > 0 ? '#5f9a5e' : '#7db364', { kante: .9, schatten: 1.5 }); } } });
            B('karotte', k => { k.teil('M-14 -44Q0 -52 14 -44Q12 -12 0 4Q-12 -12 -14 -44Z', '#e8823c', { muster: 'quer', mg: 11, mf: 'rgba(140,50,10,.28)' });
            for (const w of [-.5, 0, .5]) { k.teil(blatt(0, -46, 30, 7, -PI / 2 + w), '#6fa552', { kante: 1 }); } });
        B('gurkenkasten', k => { k.teil(viel(-70, 0, -70, -26, 70, -48, 70, 0), '#c98f5a', { muster: 'bretter', mg: 12 });
            k.teil(viel(-74, -28, -46, -56, 92, -76, 72, -50), ['#dff2ee', '#9fd0cc'], { kante: 2 }); k.linie('M-28 -34L-2 -62M24 -42L48 -69', '#fbf3dd', 3);
            for (const [x, y] of [[-30, -40], [10, -48], [48, -56]]) { k.teil(oval(x, y, 15, 6), '#6fa552', { kante: 1, schatten: 1 }); } });
            B('gurkenkasten2', k => { k.teil(viel(-74, -28, 72, -50, 66, -126, -66, -106), ['#dff2ee', '#9fd0cc'], { kante: 2 });
            k.teil(viel(-70, 0, -70, -26, 70, -48, 70, 0), '#c98f5a', { muster: 'bretter', mg: 12 });
            for (const [x, y] of [[-34, -34], [8, -40], [46, -46]]) { k.g(x, y, 0, 1, q => { q.teil('M-9 0Q-12 -34 0 -36Q12 -34 9 0Z', '#6fa552', { kante: 1.2 }); q.auge(-3, -22, 3); q.auge(5, -22, 3);
            q.linie('M-3 -13q4 4 8 0', TI, 1.4); }); } });
        B('hasenpost', k => { k.band('M0 0V-56', '#8a5a3a', 7); for (const s of [-1, 1]) { k.g(s * 9, -88, s * .16, 1, q => { q.teil('M-7 0Q-9 -26 0 -40Q9 -26 7 0Z', '#f6ecd6', { kante: 1.2 });
            q.druck('M-3 -4Q-4 -20 0 -29Q4 -20 3 -4Z', ROSE); }); } k.teil('M-28 -54V-78Q-28 -94 0 -94Q28 -94 28 -78V-54Z', TUE); k.teil(rund(-17, -78, 34, 6, 3), '#1f3f48', { kante: 1 });
            k.teil(recht(-10, -84, 24, 14), '#fdf6e4', { kante: .8, schatten: 1 }); }); B('waescheleine', k => { k.band('M-150 0L-146 -150M150 0L146 -150', '#8a5a3a', 7);
            k.linie('M-146 -146Q0 -110 146 -146', '#e9dcc0', 2.6); for (const [x, y, f] of [[-104, -134, KIR], [-76, -130, TUE], [96, -134, SENF]]) { k.teil(`M${x - 7} ${y}h14v26q14 3 14 12h-28Z`, f,
            { muster: 'quer', mf: 'rgba(255,248,225,.5)', mg: 8, kante: 1.2, schatten: 3 }); } k.g(48, -130, 0, 1, q => { q.teil('M-22 0H22L26 46Q0 54 -26 46Z', '#7a2f5a', { kante: 1.3 });
            q.teil('M-22 0L-34 28L-24 32L-18 12ZM22 0L34 28L24 32L18 12Z', '#7a2f5a', { kante: 1.2 }); }); });
            B('taschentuch', k => { k.teil('M-24 0Q0 8 24 0L21 44Q0 50 -22 42Z', '#fdf8ec', { muster: 'punkte', mf: KIR, mg: 12, kante: 1.3 });
            k.teil(rund(-20, -7, 5, 12, 2) + rund(14, -7, 5, 12, 2), '#c98f5a', { kante: .8, schatten: 1 }); });
        B('schubkarre', k => { k.band('M-34 -22L-86 -36', '#8a5a3a', 6); k.g(0, -34, 0, 1, q => { for (let i = 0; i < 5;
            i++) { q.g(-28 + i * 16, -18 - (i % 2) * 8, -1.3 + i * .2, .8, z => { z.teil('M-10 -30Q0 -36 10 -30Q8 -6 0 4Q-8 -6 -10 -30Z', '#e8823c', { kante: 1 });
            z.teil(blatt(0, -31, 20, 5, -1.6), '#6fa552', { kante: .8 }); }); } }); k.teil(viel(-46, -58, 50, -52, 32, -18, -34, -20), TUE, { muster: 'bretter', mg: 10 });
            T.rad(k, { x: 34, y: -15, r: 15, farbe: '#8a5a3a', n: 6 }); k.band('M-24 -20V0', '#8a5a3a', 5); });
            B('weisserhandschuh', k => { k.teil('M-12 0H12V-22Q22 -30 20 -38Q14 -42 10 -32V-50Q4 -56 3 -46Q0 -60 -5 -50Q-10 -58 -11 -46Q-18 -48 -14 -34Z', '#fdf8ec', { kante: 1.3 });
            k.linie('M-4 -20v-10M3 -20v-10', '#c9bfa8', 1.3); k.teil(rund(-13, -7, 26, 8, 2), ROSE, { kante: 1 }); });
        // the hall of doors at the foot of the shaft
        B('glastisch', k => { for (const [x, w] of [[-34, -.12], [0, 0], [34, .12]]) { k.g(x, 0, w, 1, q => q.band('M0 0V-118', '#a8d0d0', 6, { kf: '#eaf6f4' }));
            } k.teil(oval(0, -118, 62, 13), ['#e6f6f2', '#a6d6d2'], { kante: 2, kf: '#fbfffd' }); k.druck(oval(-16, -121, 24, 4), '#ffffff', { a: .8 }); });
            B('goldschluessel', k => k.g(0, 0, 1.45, 1, q => T.schluessel(q, { l: 40, zeichen: herz(0, -32, 4) })));
        const minitor = (k, f) => { k.teil('M-42 4Q-50 -76 0 -92Q50 -76 42 4H28Q32 -58 0 -68Q-32 -58 -28 4Z', '#8a6450', { muster: 'holz', mg: 8 }); f(k); };
            B('kleinetuer', k => minitor(k, q => { q.teil('M-28 2Q-32 -56 0 -66Q32 -56 28 2Z', KIR, { muster: 'holz', mg: 9 }); q.teil(rund(-6, -34, 12, 17, 3), SENF, { kante: 1 });
            q.druck(kreis(0, -27, 2.6) + recht(-1.300, -27, 2.6, 7), TI); q.linie('M-22 -14h14M-22 -46h12', '#3a3040', 3); }));
            B('kleinetuer2', k => minitor(k, q => { q.leuchte('M-28 2Q-32 -56 0 -66Q32 -56 28 2Z', '#ffe79a', { r: 260, tag: ['#d8f0c8', '#8fd0a8'] }); q.druck('M-26 0Q0 -22 26 0Z', '#5f9f6a');
            for (const [x, y, f] of [[-14, -10, KIR], [0, -15, '#fdf4de'], [13, -9, SENF]]) { T.bluete(q, { x, y, r: 5, farbe: f });
            } q.teil('M28 2Q32 -56 0 -66L44 -72Q58 -40 48 8Z', KIR, { muster: 'holz', mg: 8 }); }));
        B('kuchen', k => { k.teil(oval(0, -2, 40, 8), '#fbf6ea', { kante: 1.4 }); k.teil('M-28 -4V-30Q0 -40 28 -30V-4Q0 4 -28 -4Z', '#e9b46a');
            k.teil(oval(0, -31, 28, 9), '#fbe9c0', { kante: 1.4, schatten: 1 }); k.band('M0 -10V-25M-8 -18L0 -27L8 -18', KIR, 4.6, { kante: .7, schatten: 1 }); });
            B('flaeschchen', k => { k.teil('M-15 0Q-19 -36 -8 -44V-56H8V-44Q19 -36 15 0Q0 5 -15 0Z', '#6fc0b8'); k.druck(oval(-8, -24, 3, 14), '#ffffff', { a: .6 });
            k.teil(rund(-7, -64, 14, 11, 3), '#c98f5a', { kante: 1 }); k.teil(rund(-12, -33, 24, 26, 3), '#fdf6e4', { kante: 1, schatten: 1 });
            k.band('M0 -28V-13M-6 -19L0 -12L6 -19', KIR, 3.6, { kante: .5, schatten: 0 }); });
        B('riesentuer', k => { k.teil(bogen(0, 0, 112, 190), '#6a5262', { muster: 'stein', mg: 20 }); k.teil(bogen(0, 0, 90, 174), '#a8623c', { muster: 'holz', mg: 15 });
            k.linie('M-38 -40h34M-38 -120h34', '#3a3040', 5); k.teil(kreis(28, -78, 7), SENF, { kante: 1.2 }); k.teil(bogen(-14, 0, 26, 42), TUE, { muster: 'holz', mg: 6, kante: 1.2 });
            k.druck(kreis(-6, -18, 2), SENF); }); B('hutablage', k => { k.band('M-46 -60H46', '#8a5a3a', 7);
            for (const [x, f] of [[-32, KIR], [0, SENF], [32, PET]]) { k.linie(`M${x} -58v10`, '#8a5a3a', 4);
            k.teil(`M${x - 15} -36Q${x} -30 ${x + 15} -36L${x + 9} -40Q${x + 9} -56 ${x} -56Q${x - 9} -56 ${x - 9} -40Z`, f, { kante: 1.1, schatten: 2 }); } });
    }

    // ---------- pictures: clock tree and pool of tears ----------
    const kurve = (l, x1, x2, dy) => { const p = []; for (let x = x1; x <= x2; x += 26) { p.push(x, hoeheAuf(l, x) + (dy || 0)); } return glatt(p); };
    const uhrblatt = (k, x, y, l, w, f) => k.g(x, y, w, 1, q => { q.teil(`M0 0L${l * .16} ${-l * .2}L${l * .08} ${-l * .74}L${l * .2} ${-l * .72}L0 ${-l}L${-l * .2} ${-l * .72}L${-l * .08} ${-l * .74}L${-l * .16} ${-l * .2}Z`,
        f, { kante: 1, schatten: 2 }); });
    /** a clock that grows on the tree, hangs from (0, 0) */
    const baumuhr = (k, r, f, zeit, o = {}) => { k.linie('M0 -6Q3 2 0 12', '#5f7a4a', 3.4); k.teil(blatt(1, 2, r * .95, r * .3, .3), '#6fae8c', { kante: 1, schatten: 2 });
        k.teil(blatt(-1, 4, r * .8, r * .26, 2.8), '#5a9a7c', { kante: 1, schatten: 2 }); if (o.glocken) { for (const s of [-1,
        1]) { k.teil(kreis(s * r * .62, 12 + r * .28, r * .34), hell(f, .2), { kante: 1.2, schatten: 2 }); } } T.uhr(k, { r, y: 12 + r, farbe: f, zeit, licht: o.licht });
        if (o.mund) { k.druck(oval(-r * .42, 12 + r * 1.28, r * .13, r * .09) + oval(r * .42, 12 + r * 1.28, r * .13, r * .09), '#e2574a', { a: .5 }); } };
    function bilderUhren() {
        gross('huegel', 1030, 1150, 2450, 1580, k => {
            k.teil(kurve(HUEGEL, 1040, 2440) + 'L2440 1600H1040Z', ['#a68a78', '#6f5f6c'], { muster: 'stein', mg: 38, ma: .7, kante: 3, schatten: 10, grad: 'v' });
            for (const [y, f] of [[1330, '#c2a088'], [1420, '#7f6a72']]) { k.druck(`M1230 ${y}Q1500 ${y - 26} 1750 ${y + 10}T2300 ${y + 6}V${y + 24}Q2000 ${y + 6} 1750 ${y + 36}T1210 ${y + 26}Z`, f, { a: .4 }); }
            // roots of the clock tree come through the rock
            for (const [x, y, u, v, a, b, w] of [[1690, 1200, 1660, 1330, 1720, 1440, 20], [1800, 1200, 1850, 1300, 1830, 1470, 18], [1740, 1200, 1770, 1330, 1776, 1540, 22], [1880, 1215, 1960, 1280, 1950,
                1400, 13], [1640, 1215, 1620, 1260, 1660, 1300, 10]]) { k.band(`M${x} ${y}Q${u} ${v} ${a} ${b}`, '#8a6450', w, { schatten: 5 }); }
            // grass skin on top, hanging over
            const p = []; for (let x = 1040; x <= 2440; x += 30) { p.push(x, hoeheAuf(HUEGEL, x) + 34 + Math.sin(x * .09) * 9);
                } k.teil(kurve(HUEGEL, 1040, 2440) + 'L' + [...Array(p.length / 2).keys()].reverse().map(i => p[i * 2].toFixed(0) + ' ' + p[i * 2 + 1].toFixed(0)).join('L') + 'Z', '#7db58c',
                { muster: 'gras', mg: 18, kante: 2.2, schatten: 5 }); grasrand(k, HUEGEL, 1050, 2430, 58, 'h');
            // doors, windows, a drain and pressed ferns in the rock
            T.tuer(k, { x: 2010, y: 1500, b: 46, h: 76, form: 'rund', farbe: KIR, rahmen: '#c9b790' }); k.fenster(2090, 1420, 30, 34, { form: 'rund', licht: '#ffc65a' });
                k.fenster(2150, 1470, 26, 30, { form: 'bogen', licht: '#ffc65a' }); k.fenster(1890, 1360, 24, 28, { form: 'rund', licht: '#ffc65a' });
                k.fenster(1346, 1340, 26, 32, { form: 'spitz', licht: '#ffc65a' });
            for (const [x, y, h, w] of [[1300, 1330, 60, -.4], [2210, 1360, 66, .4], [1930, 1540, 70, .1], [1800, 1530, 54, -.2]]) { k.g(x, y, 0, 1, q => { farn(q, h, '#6fae8c', w);
                farn(q, h * .7, '#4f8f78', w - .5); }); } for (const [x, y, r] of [[1400, 1300, 14], [2250, 1330, 14], [2250, 1440, 16], [1250, 1420, 15], [1180, 1480, 12]]) { k.teil(oval(x, y, r * 1.5,
                r), '#b9a596', { kante: 1.4, schatten: 3 }); }
            k.teil(rund(2060, 1300, 46, 24, 12), '#5a4a5a', { kante: 1.6 }); k.linie('M2066 1318q16 6 34 0', '#8fd0cc', 4); k.teil(rund(1700, 1486, 34, 30, 4), '#4a3a4a', { kante: 1.4, schatten: 0 });
                k.linie('M1709 1486v30M1717 1486v30M1725 1486v30', '#a9aeb8', 3);
        });
        // the weeping rock face: open eyes at night
        const fels = (k, auf) => { k.teil('M-150 -10Q-182 -120 -132 -200Q-80 -262 0 -258Q92 -262 136 -196Q180 -116 146 -6Q120 74 0 78Q-124 72 -150 -10Z', ['#c4b2a4', '#937f82'], { muster: 'stein', mg: 44,
            ma: .5, kante: 2.8, schatten: 9 }); k.teil('M-146 -150Q-160 -238 -70 -276Q0 -300 78 -272Q154 -240 142 -150Q118 -190 84 -196Q72 -162 46 -204Q20 -172 -8 -208Q-34 -170 -62 -204Q-84 -168 -100 -194Q-128 -180 -146 -150Z',
            '#6fa886', { muster: 'gras', mg: 15, kante: 2, schatten: 5 }); for (const [x, f] of [[-90, ROSE], [-20, '#fdf4de'], [60, SENF], [104, ROSE]]) { T.bluete(k,
            { x, y: -238 + Math.abs(x) * .22, r: 9, farbe: f }); } k.teil('M-14 -130Q-4 -140 12 -130Q18 -90 34 -52Q30 -32 2 -30Q-28 -32 -30 -50Q-16 -90 -14 -130Z', '#cdbcae', { kante: 1.6, schatten: 5 });
            for (const s of [-1, 1]) { k.druck(oval(s * 72, -112, 44, 28), '#6f5a64', { a: .4, weich: 6 });
            if (auf) { k.leuchte(oval(s * 72, -112, 36, 24), '#bff2e6', { r: 220, tag: ['#fbfdf6', '#d6ece4'] }); k.druck(kreis(s * 72, -110, 15), PET); k.druck(kreis(s * 72, -110, 8), TI);
            k.druck(kreis(s * 72 + 5, -116, 4), '#ffffff'); } else { k.teil(`M${s * 72 - 38} -112Q${s * 72} -76 ${s * 72 + 38} -112Q${s * 72} -96 ${s * 72 - 38} -112Z`, '#6a5560', { kante: 1.2,
            schatten: 2 }); k.linie(`M${s * 72 - 24} -96l-6 11M${s * 72} -91v13M${s * 72 + 24} -96l6 11`, TI, 3);
            } k.linie(`M${s * 72 - 34} -150Q${s * 72} ${-168 - s * 0} ${s * 72 + 34} -${s < 0 ? 158 : 150}`, '#6a5560', 6); } k.linie(auf ? 'M-34 16Q4 34 42 14' : 'M-34 24Q4 6 42 22', '#6a4450', 6);
            k.druck(oval(-104, -40, 22, 14) + oval(106, -40, 22, 14), '#d87a78', { a: .35 }); for (const s of [-1,
            1]) { k.teil(`M${s * 72 - 12} -92Q${s * 72 - 20} -10 ${s * 72 - 14} 92H${s * 72 + 14}Q${s * 72 + 18} -10 ${s * 72 + 10} -92Q${s * 72} -84 ${s * 72 - 12} -92Z`, ['#c8eee8', '#62b4bc'],
            { kante: 1.4, schatten: 3 }); k.linie(`M${s * 72 - 5} -70Q${s * 72 - 9} 0 ${s * 72 - 5} 84M${s * 72 + 5} -70Q${s * 72 + 9} 0 ${s * 72 + 6} 84`, '#ffffff', 2.4, { a: .7 }); } };
            B('fels', k => fels(k, false)); B('fels2', k => fels(k, true));
        // trunk with boughs, hollow with a door at the foot
        B('stamm', k => { const f = '#8a6652'; for (const [d, w] of [['M-30 -420Q-120 -520 -250 -540', 44], ['M-250 -540Q-300 -560 -330 -610', 24], ['M20 -430Q120 -540 236 -536', 42],
            ['M236 -536Q300 -560 322 -620', 24], ['M-10 -460Q-40 -580 -120 -660', 34], ['M10 -460Q50 -600 120 -672', 34], ['M0 -460Q-6 -600 10 -730', 32], ['M-140 -512Q-160 -580 -210 -640', 20],
            ['M130 -506Q180 -580 190 -640', 20]]) { k.band(d, f, w, { schatten: 6 }); }
            k.teil('M-190 10Q-128 -20 -116 -110Q-100 -240 -64 -330Q-40 -420 -52 -480H46Q44 -410 72 -320Q110 -230 118 -110Q130 -20 200 8Q150 12 120 -4Q96 22 60 6Q20 20 -30 6Q-80 24 -112 -2Q-150 18 -190 10Z',
            f, { muster: 'holz', mg: 22, kante: 2.8, schatten: 9 }); k.linie('M-60 -300Q-30 -340 -36 -400M54 -260Q30 -330 34 -400M-86 -160Q-74 -210 -70 -240', '#5f4238', 5, { a: .6 });
            k.teil(kreis(2, -262, 44), '#6a4a3e', { kante: 2, schatten: 0 }); T.zahnrad(k, { x: -6, y: -268, r: 26, farbe: SENF }); T.zahnrad(k, { x: 24, y: -244, r: 17, farbe: '#c98f8c', n: 8 });
            k.teil(oval(-84, -60, 16, 24), '#5f4238', { kante: 1.4, schatten: 0 }); k.auge(-88, -64, 5); k.auge(-78, -64, 5);
            for (const [x, y] of [[96, -170], [108, -140]]) { k.teil(`M${x - 24} ${y}Q${x} ${y - 16} ${x + 26} ${y - 4}Q${x} ${y + 9} ${x - 24} ${y}Z`, '#e2a35e', { kante: 1.4 }); } });
        B('baumtuer', k => { k.teil(bogen(0, 0, 136, 178), '#c9a06a', { muster: 'holz', mg: 11, kante: 2 }); k.teil(bogen(0, 0, 116, 166), PET, { muster: 'holz', mg: 16, kante: 1.6 });
            k.linie('M-48 -34h34M-48 -104h34', SENF, 5); T.uhr(k, { y: -118, r: 25, zeit: [12, 0], licht: true }); k.teil(kreis(38, -58, 6), SENF, { kante: 1.2 });
            k.teil(rund(-24, -84, 48, 15, 4), '#fbf3dd', { kante: 1, schatten: 2 }); k.linie('M-16 -76h32', KIR, 2.4); });
        B('raum-uhr', k => T.raum(k, { b: 138, h: 180, wand: '#a8764c', tapete: 'holz', mg: 14, boden: '#7a5038', licht: '#ffc65a', fn: q => { q.g(-30, -86, 0, .86, z => T.regal(z,
            { b: 78, h: 76, n: 2, fn: (u, i, y) => { for (let j = 0; j < 3; j++) { T.uhr(u, { x: -24 + j * 24, y: y - 11, r: 10, zeit: [i * 3 + j * 2 + 1, j * 20], farbe: [SENF, KIR, TUE][(i + j) % 3] });
            } } })); q.g(-14, -14, 0, 1, z => { T.tisch(z, { b: 74, h: 30, farbe: '#c98f5a' }); T.zahnrad(z, { x: -20, y: -44, r: 9, farbe: SENF }); T.zahnrad(z, { x: 0, y: -41, r: 6, farbe: ROSE });
            z.linie('M14 -38l12 -12', '#cfd4d8', 3); }); for (const [x, y, r] of [[44, -130, 13], [56, -108, 9]]) { T.zahnrad(q, { x, y, r, farbe: '#d9b27a' }); } } }));
        for (const [n, b, h, s, f] of [['laub1', 430, 280, 3, '#5fa890'], ['laub2', 380, 250, 9, '#4f967f'], ['laub3', 460, 270, 14, '#74b899'], ['laub4', 320, 230, 21, '#83c2a4']]) { B(n,
            k => { const r = WW.zufall(n); k.teil(wolke(0, 0, b, h, s), misch(f, '#1b4a5a', .2), { muster: 'blatt', mg: 19, kante: 2.4, schatten: 8 });
            k.teil(wolke(b * .04, -h * .07, b * .82, h * .74, s + 2), f, { muster: 'blatt', mg: 17, kante: 1.6, schatten: 5 }); for (let i = 0; i < 9;
            i++) { const w = r.von(0, 6.28), q = Math.sqrt(r()) * .43; uhrblatt(k, Math.cos(w) * b * q, Math.sin(w) * h * q, r.von(26, 42), r.von(-1.6, 1.6), i % 3 ? hell(f, .35) : '#e6c36a'); } }); }
        for (const [n, r, f, z, o] of [['uhr-a', 27, KIR, [7, 40], { glocken: true, licht: true }], ['uhr-b', 30, SENF, [10, 10], { licht: true, mund: true }], ['uhr-drei', 28, SENF, [3, 0], { licht: true,
            mund: true }], ['uhr-c', 26, '#d98a4e', [5, 25], { licht: true }], ['uhr-d', 24, SENF, [8, 50], { licht: true }], ['uhr-e', 29, '#d98a4e', [1, 35], { licht: true, mund: true }], ['uhr-f', 25,
            KIR, [11, 15], { glocken: true, licht: true }], ['uhr-g', 27, SENF, [9, 0], { licht: true }], ['uhr-h', 24, '#d98a4e', [6, 30], { licht: true }], ['uhr-gruen1', 15, '#8fbf6a', [2, 0], {}],
            ['uhr-gruen2', 18, '#7fb56a', [4, 45], {}], ['uhr-gruen3', 12, '#a5cf7a', [12, 20], {}]]) { B(n, k => baumuhr(k, r, f, z, o)); } B('uhrbluete', k => { k.linie('M0 -4V10', '#5f7a4a', 3);
            T.bluete(k, { x: 0, y: 18, r: 14, n: 8, farbe: '#fdf4de', mitte: SENF }); k.linie('M0 18l5 -4M0 18l-2 -6', TI, 1.4); });
        B('uhrschaukel', k => { k.linie('M0 -30V150', '#c79a3a', 5); k.teil(kreis(0, 160, 34), SENF); k.teil(kreis(0, 160, 24), '#f0cf7a', { kante: 1, schatten: 0 });
            k.druck(kreis(-8, 152, 7), '#fff6d8', { a: .8 }); }); B('kuckuckhaus', k => { k.linie('M0 -10V14', '#5a3a2c', 3);
            k.g(0, 74, 0, 1, q => { q.teil(recht(-24, -44, 48, 44), '#a8623c', { muster: 'holz', mg: 7 }); q.teil('M-36 -40L0 -72L36 -40Z', KIR, { muster: 'ziegel', mg: 9 });
            q.teil(rund(-9, -42, 18, 18, 3), '#3a2a34', { kante: 1, schatten: 0 }); T.uhr(q, { y: -12, r: 9, zeit: [4, 0] }); q.linie('M-12 0V22M12 0V30', '#c79a3a', 2);
            q.teil(blatt(-12, 20, 16, 5, 1.57) + blatt(12, 28, 16, 5, 1.57), '#7a5a3a', { kante: 1 }); }); }); B('uhrkorb', k => { T.korb(k, { b: 78, h: 40, henkel: true });
            for (const [x, y, f, z] of [[-22, -50, SENF, [2, 40]], [4, -56, KIR, [6, 10]], [26, -48, '#d98a4e', [9, 30]]]) { T.uhr(k, { x, y, r: 15, farbe: f, zeit: z });
            } k.teil(rund(-42, -44, 84, 9, 4), '#d9a76a', { kante: 1 }); });
        B('uhrleiter', k => T.leiter(k, { h: 260, b: 40, farbe: '#c98f5a' })); B('giesskanne', k => { k.band('M-26 -30Q-58 -44 -62 -66', TUE, 8); k.teil(oval(-64, -70, 11, 7), TUE, { kante: 1.2 });
            k.linie('M22 -40q26 0 14 32', PET, 6); k.teil('M-26 -46H26L22 0H-22Z', TUE); k.teil(rund(-20, -34, 40, 13, 3), '#fbf3dd', { kante: 1, schatten: 1 });
            T.uhr(k, { y: -27, r: 5.5, zeit: [3, 30] }); }); B('fahnemond', k => { k.band('M0 0V-150', '#e6d3a4', 6);
            k.leuchte('M3 -148Q40 -164 78 -146L72 -118L78 -92Q40 -108 3 -94Z', '#7f8ae0', { r: 170, tag: ['#7a76b0', '#5a5596'], flacker: .1 }); k.druck(Z.mond(34, -126, 14), '#fff3cc');
            k.druck(kreis(28, -101, 4) + kreis(42, -101, 4), '#fff3cc'); }); B('fahnetag', k => { k.band('M0 0V-150', '#e6d3a4', 6);
            k.teil('M3 -148Q40 -164 78 -146L72 -118L78 -92Q40 -108 3 -94Z', '#8f8bc0', { kante: 1.6 }); k.auge(28, -122, 7, { zu: true }); k.auge(50, -122, 7, { zu: true });
            k.linie('M34 -108q5 4 10 0', TI, 1.6); });
        // ----- the lake -----
        gross('wasser', 1150, 1520, 2380, 1930, k => {
            k.teil('M1190 1700Q1160 1610 1260 1560Q1400 1522 1560 1540Q1760 1526 1940 1544Q2140 1520 2260 1572Q2370 1620 2340 1720Q2330 1830 2210 1868Q2040 1914 1840 1896Q1640 1922 1450 1892Q1230 1884 1190 1700Z',
                '#e8d3a0', { muster: 'punkte', mg: 13, mf: 'rgba(150,110,60,.16)', kante: 2.4, schatten: 4 });
            k.teil('M1216 1702Q1190 1624 1280 1578Q1400 1544 1560 1558Q1760 1544 1940 1562Q2130 1540 2240 1586Q2340 1628 2314 1716Q2304 1812 2196 1848Q2040 1892 1840 1874Q1640 1900 1460 1872Q1256 1866 1216 1702Z',
                ['#4fa6ac', '#8fd6cc', '#3f8f9c'], { muster: 'wellen', mg: 56, ma: .3, kante: 2, schatten: 0, grad: 'v' });
            for (const [x, y, b] of [[1360, 1610, 60], [1540, 1600, 90], [1980, 1606, 80], [2180, 1640, 50], [1300, 1740, 40], [1700, 1850, 90], [2080, 1820,
                70]]) { k.druck(`M${x - b} ${y}Q${x} ${y - 7} ${x + b} ${y}Q${x} ${y + 6} ${x - b} ${y}Z`, '#ffffff', { a: .35 }); }
        });
        for (const [n, b, f] of [['welle1', 420, '#6fc0c0'], ['welle2', 360, '#5fb0b6']]) { B(n, k => { let d = `M${-b / 2} 6`; for (let x = -b / 2; x < b / 2; x += 40) { d += `q12 -16 26 -7q8 5 14 7`;
            } k.teil(d + `Q${b * .4} 20 0 22Q${-b * .4} 20 ${-b / 2} 6Z`, f, { kante: 1.6, schatten: 3 });
            k.linie(`M${-b * .36} 9q20 6 40 0M${-b * .1} 11q26 6 50 0M${b * .2} 9q16 6 34 0`, '#d8f4ee', 2, { a: .7 }); }); }
        B('boot-tasse', k => { k.band('M0 -50V-150', '#c98f5a', 6); k.teil('M4 -146Q66 -120 60 -70Q34 -84 4 -76Z', KIR, { muster: 'streifen', mf: '#f4e8cd', mg: 18 });
            k.teil('M0 -150l24 8l-24 8Z', SENF, { kante: 1 }); tasse(k, { b: 104, h: 58, f: '#f4ead2', m: 'blumen', zf: TUE, mg: 24, unter: false, tee: '#5a3a30' }); });
            const nuss = (k, s) => { k.band('M0 -26V-96', '#c98f5a', 5); if (s) { k.teil('M4 -94Q48 -90 50 -44Q26 -52 4 -42Z', '#fdf8ec', { muster: 'punkte', mf: KIR, mg: 11, kante: 1.4 });
            } k.teil('M-50 -34Q0 -20 50 -34Q44 2 0 4Q-44 2 -50 -34Z', '#b9804a', { muster: 'schraffur', mg: 9 }); k.linie('M-34 -22q10 12 18 2M-4 -16q10 10 18 0M24 -22q6 8 10 2', '#7a4f2c', 2.4); };
            B('boot-nuss', k => nuss(k, false)); B('boot-nuss2', k => nuss(k, true));
        B('boot-papier', k => { k.teil('M-14 -32L4 -96L30 -32Z', '#fdf6e4', { muster: 'quer', mg: 9, mf: 'rgba(60,40,80,.22)' });
            k.teil('M-66 -44L-34 0H36L70 -46Q36 -28 0 -28Q-34 -28 -66 -44Z', '#fbf0da', { muster: 'quer', mg: 8, mf: 'rgba(60,40,80,.26)' }); k.linie('M4 -94V-30', '#b9a98a', 1.6); });
            B('boot-kelle', k => { k.band('M40 -26Q90 -50 128 -96', '#b9c0c6', 10); k.teil('M-62 -32Q0 -18 54 -34Q44 6 -6 6Q-52 4 -62 -32Z', '#d3d9da', { kante: 2 });
            k.druck('M-46 -18Q-6 -8 30 -16Q10 -2 -10 -2Q-36 -2 -46 -18Z', '#ffffff', { a: .5 }); });
            B('boot-schirm', k => { k.g(0, -26, 0, 1, q => { q.teil('M-64 0Q-54 42 0 44Q54 42 64 0L46 9L30 0L12 9L-6 0L-24 9L-44 0Z', TUE, { muster: 'streifen', mf: '#f4e8cd', mg: 26 }); });
            k.band('M0 4V-92Q0 -108 14 -108Q26 -108 24 -94', '#8a5a3a', 6); });
        B('boje', k => { k.teil('M-24 0L-14 -46H14L24 0Q0 10 -24 0Z', KIR, { muster: 'quer', mf: '#f4e8cd', mg: 22 }); k.band('M0 -44V-112', '#e6d3a4', 5);
            k.teil('M3 -112Q34 -124 62 -110L58 -88L62 -68Q34 -80 3 -70Z', '#efc25c', { kante: 1.6 }); k.druck(Z.tasse(26, -98, 11), '#7a4a1e');
            k.druck(kreis(16, -78, 3.6) + kreis(27, -78, 3.6) + kreis(38, -78, 3.6), '#7a4a1e'); }); B('zielband', k => { k.band('M-110 0V-150M110 0V-150', '#c98f5a', 8);
            k.teil('M-110 -152Q0 -128 110 -152V-112Q0 -88 -110 -112Z', '#f4e8cd'); for (let i = 0; i < 11; i++) { for (let j = 0; j < 2;
            j++) { if ((i + j) % 2) { const x = -108 + i * 19.8, u = Math.cos((x / 110) * 1.4) * 12; k.druck(recht(x, -148 + u + j * 18, 19, 18), PET); } } } });
        B('steg', k => { for (const x of [-90, -30, 30, 90]) { k.band(`M${x} 26V-12`, '#7a5a4a', 9); } k.teil(viel(-124, 0, -108, -18, 112, -18, 128, 0), '#c98f5a', { muster: 'holz', mg: 18 });
            k.teil(rund(-126, -2, 256, 11, 3), '#a8703f', { kante: 1.4 }); }); B('startglocke', k => { k.band('M-26 0V-92H26V0', '#8a5a3a', 7);
            k.g(0, -86, 0, 1.1, q => { q.teil('M-16 40Q-14 30 -12 18Q-10 2 0 1Q10 2 12 18Q14 30 16 40Z', '#e6b04a'); q.teil(kreis(0, 43, 5), '#b9781e', { kante: 1 }); }); k.linie('M0 -40v18', KIR, 3); });
            B('traenenfels', k => { T.stein(k, { b: 190, h: 74, farbe: '#a59a9c', saat: 6 }); k.g(-50, 6, 0, 1, q => T.stein(q, { b: 90, h: 36, farbe: '#b9aca8', saat: 9, moos: true })); });
            B('seerose', k => { for (const [x, y, b] of [[-26, 2, 34], [22, 6, 30], [2, -4, 28]]) { k.teil(`M${x} ${y}L${x + b * .8} ${y - 5}A${b} ${b * .32} 0 1 1 ${x + b * .5} ${y - 9}Z`, '#6fae7c',
            { kante: 1.3, schatten: 2 }); } let d = ''; for (const w of [-2.7, -2.2, -1.57, -.95, -.45]) { d += blatt(2, -4, 28, 9, w); } k.teil(d, '#f6c9cf', { kante: 1.2, schatten: 2 });
            k.teil(kreis(2, -9, 6), SENF, { kante: 1 }); }); B('flaschenpost', k => { k.g(0, 0, -.5, 1, q => { q.teil('M-14 4V-34Q-14 -46 -6 -50V-64H6V-50Q14 -46 14 -34V4Q0 9 -14 4Z', '#8fc8a8');
            q.teil(rund(-7, -34, 14, 28, 3), '#fdf6e4', { kante: 1 }); q.linie('M-7 -24h14', KIR, 2.4); q.teil(rund(-6, -71, 12, 10, 2), '#c98f5a', { kante: 1 }); }); });
            B('schilfe', k => T.schilf(k, { h: 120, n: 7 })); B('regattabude', k => { k.teil(recht(-60, -92, 120, 92), '#f0dfba', { muster: 'bretter', mg: 13 });
            k.teil(rund(-44, -74, 88, 34, 4), '#3f5a66', { kante: 1.6, schatten: 0 }); k.teil(rund(-52, -42, 104, 10, 3), '#c98f5a', { kante: 1.2 }); for (let i = 0; i < 6;
            i++) { k.teil(`M${-66 + i * 22} -122H${-44 + i * 22}L${-46 + i * 24} -86q-13 10 -24 0Z`, i % 2 ? '#f4e8cd' : TUE, { kante: 1.2 }); } k.g(-24, -44, 0, .7, q => T.krone(q, { b: 34 }));
            k.g(16, -44, 0, .6, q => tasse(q, { b: 40, f: SENF, unter: false })); });
        B('fischbild', k => { k.g(0, -26, -PI / 2, 1, q => { q.teil('M-22 0L-40 -14V14Z', '#c94f44');
            q.teil('M-28 0Q-8 -20 14 -13Q28 -8 32 0Q26 9 14 13Q-8 20 -28 0Z', '#e0705a', { muster: 'schuppen', mg: 9 }); q.auge(18, -3, 4); }); });
        B('faehre', k => T.wimpel(k, { b: 420, tief: 34, farben: [KIR, '#f4e8cd', TUE, SENF, ROSE] }));
    }

    // ---------- pictures: the endless tea party ----------
    function bilderTee() {
        gross('decke', 2380, 1548, 3560, 1880, k => { schach(k, [2500, 1562, 3440, 1552, 3548, 1868, 2392, 1862], 16, 5, '#f6e9cd', '#cf5a68', { kante: 2.4, schatten: 5 });
            k.linie('M2506 1570L3434 1560L3536 1860L2404 1854Z', '#fdf8ec', 3, { a: .8, strich: [10, 8] }); k.druck(oval(2700, 1800, 40, 12), '#9a5a3a', { a: .25 });
            k.druck(oval(3240, 1640, 30, 8), '#9a5a3a', { a: .22 }); });
        // the teapot house, about 640 units high: belly, spout, handle, lid
        const PORZ = ['#fbf4e2', '#dfd2bb'], zier = TUE;
        B('kannenhenkel', k => { k.band('M-30 -300Q170 -372 176 -200Q176 -60 -20 -50', '#f0e4ca', 44, { kante: 2.6, schatten: 8 }); k.linie('M-20 -302Q158 -358 160 -200Q160 -76 -16 -66', zier, 5);
            k.teil(rund(-20, -120, 178, 12, 4), '#c98f5a', { muster: 'bretter', mg: 6 }); for (let i = 0; i < 6; i++) { k.band(`M${-6 + i * 30} -120v-28`, '#8a5a3a', 4, { schatten: 2 });
            } k.band('M-14 -148H150', '#8a5a3a', 5, { schatten: 2 }); }); B('kannentuelle', k => { k.teil('M40 -60Q-60 -60 -84 -170Q-96 -236 -152 -262L-118 -306Q-48 -276 -30 -200Q-14 -140 44 -170Z', PORZ,
            { kante: 2.6, schatten: 8, grad: 'v', korn: .3 }); k.linie('M36 -76Q-46 -78 -68 -172Q-80 -232 -132 -262', zier, 5);
            k.teil('M-158 -258L-114 -314Q-100 -306 -108 -292L-142 -250Q-154 -248 -158 -258Z', SENF, { kante: 1.6 }); T.bluete(k, { x: -36, y: -126, r: 12, farbe: KIR }); });
        B('kannenbauch', k => { k.teil(oval(0, -6, 190, 22), '#d9c9a6', { kante: 2 }); k.teil('M-236 -196Q-236 -372 -120 -416H120Q236 -372 236 -196Q230 -52 140 -8H-140Q-230 -52 -236 -196Z', PORZ,
            { kante: 3, schatten: 11, grad: 'v', korn: .3 }); k.druck('M-206 -230Q-200 -346 -116 -390Q-170 -300 -170 -180Q-168 -90 -120 -40Q-204 -90 -206 -230Z', '#ffffff', { a: .5 });
            k.linie('M-150 -398Q0 -372 150 -398M-222 -300Q0 -262 222 -300M-206 -88Q0 -52 206 -88', zier, 6); for (let i = 0; i < 9; i++) { const x = -190 + i * 47.5;
            k.teil(Z.herz(x, -324 + Math.abs(x) * -.05 + 14, 9), KIR, { kante: 1, schatten: 1.5 });
            } for (const s of [-1, 1]) { k.linie(`M${s * 206} -244q${-s * 30} 30 ${-s * 20} 70t${-s * 34} 60`, zier, 4);
            k.druck(blatt(s * 188, -204, 26, 8, s < 0 ? .4 : 2.7) + blatt(s * 184, -168, 24, 8, s < 0 ? 2.6 : .5) + blatt(s * 164, -140, 24, 8, s < 0 ? .3 : 2.8), zier);
            T.bluete(k, { x: s * 204, y: -250, r: 13, farbe: KIR }); } k.fenster(-150, -196, 40, 50, { form: 'rund', rahmen: '#8a5a3a' }); k.fenster(150, -196, 40, 50, { form: 'rund', rahmen: '#8a5a3a' }); });
        B('kannendeckel', k => { k.teil(rund(-10, -190, 34, 40, 4), '#a8623c', { muster: 'stein', mg: 11 }); k.teil(kreis(0, -138, 30), SENF, { kante: 2.2 });
            k.druck(oval(-10, -148, 9, 6), '#ffffff', { a: .5 }); k.teil('M-158 0Q-146 -106 0 -114Q146 -106 158 0Q0 34 -158 0Z', KIR, { muster: 'ziegel', mg: 22, kante: 2.8, schatten: 9 });
            k.linie('M-156 -6Q0 26 156 -6', '#f4e8cd', 7); k.fenster(-66, -38, 30, 34, { form: 'bogen', rahmen: '#7a3f4a' }); k.fenster(66, -38, 30, 34, { form: 'bogen', rahmen: '#7a3f4a' }); });
        B('kannentuer', k => { k.teil(rund(-108, -222, 216, 222, 8), '#f4ead4', { kante: 2, korn: .4 });
            k.teil(rund(-108, -222, 216, 18, 5) + recht(-108, -210, 12, 210) + recht(96, -210, 12, 210), '#c98f5a', { muster: 'holz', mg: 8, kante: 1.2 });
            T.tuer(k, { x: 0, y: -2, b: 76, h: 128, farbe: KIR, rahmen: '#c9b790' }); k.fenster(-68, -58, 32, 54, { rahmen: '#8a5a3a' }); k.fenster(68, -58, 32, 54, { rahmen: '#8a5a3a' });
            k.teil(rund(-58, -188, 116, 34, 8), TUE, { kante: 1.6 }); k.g(0, -160, 0, 1, q => { tasse(q, { b: 26, h: 18, unter: false }); }); k.druck(Z.herz(-38, -171, 7) + Z.herz(38, -171, 7), '#f4e8cd'); });
        B('raum-kanne', k => T.raum(k, { b: 216, h: 222, wand: '#d9a2a0', tapete: 'rauten', mg: 24, mf: 'rgba(255,246,220,.3)', boden: '#a8704a', stock: [116], fn: q => { q.g(-58, -122, 0, .72,
            z => { z.teil(rund(-54, -26, 108, 26, 6), TUE, { muster: 'punkte', mf: '#f4e8cd', mg: 12 }); z.teil(rund(-62, -54, 14, 58, 5), '#8a5a3a'); z.teil(rund(48, -40, 12, 44, 5), '#8a5a3a');
            z.teil(oval(-32, -32, 20, 10), '#fbf6ea', { kante: 1.2 }); }); q.g(62, -122, 0, .56, z => T.regal(z, { b: 100, h: 130, n: 3, fn: (u, i, y) => { for (let j = 0; j < 3;
            j++) { u.g(-30 + j * 30, y, 0, 1, v => tasse(v, { b: 20, f: [CREME, ROSE, MINZ, '#eec36a'][(i + j) % 4], unter: false })); } } }));
            q.g(-66, -14, 0, .8, z => { z.teil(rund(-38, -80, 76, 80, 4), '#3f4a5a'); z.teil(rund(-26, -46, 52, 34, 4), '#241c2c', { kante: 1.2, schatten: 0 });
            z.leuchte('M-18 -14Q-14 -36 0 -40Q14 -36 18 -14Z', '#ff9a3a', { r: 170, flacker: .6 }); z.teil(oval(-14, -84, 22, 12), KIR); z.linie('M8 -84q14 -4 20 -16', KIR, 6);
            z.band('M20 -80V-128', '#3f4a5a', 10); }); q.g(52, -14, 0, .9, z => { T.tisch(z, { b: 84, h: 38, tuch: '#f4e8cd', mf: 'rgba(194,51,77,.4)' }); });
            q.g(96, -60, 0, .7, z => T.leiter(z, { h: 70, b: 22 })); } }));
        // the long table: two halves that do not quite agree about the horizon
        const tafel = (k, d) => { const y = x => -96 + Math.sin(x / 150 + d) * 11; const p = [], u = []; for (let x = -266; x <= 266; x += 28) { p.push(x, y(x)); u.push(x, y(x) + 13);
            } for (const [x, h, f] of [[-226, 0, '#8a5a3a'], [-96, -4, KIR], [60, -8, '#c98f5a'], [214, 0,
            PET]]) { k.teil(`M${x - 9} ${y(x)}Q${x - 18} -56 ${x - 7} -36Q${x - 14} -14 ${x - 11} ${h}H${x + 11}Q${x + 14} -14 ${x + 7} -36Q${x + 18} -56 ${x + 9} ${y(x)}Z`, f, { muster: 'holz', mg: 7,
            kante: 1.6 }); if (h) { k.g(x, 0, 0, 1, q => T.buch(q, { b: 34, h: -h * 1.4 + 2, zeichen: false, farbe: SENF })); } } let s = `L268 ${y(268) + 42}`; for (let x = 268; x > -266;
            x -= 33.4) { s += `q-16.700 20 -33.400 0`; } k.teil(glatt(p) + s + 'Z', '#fbf4e2', { muster: d ? 'karo' : 'blumen', mf: d ? 'rgba(63,159,152,.5)' : 'rgba(194,51,77,.4)', mg: d ? 22 : 34,
            kante: 2, schatten: 6 }); k.linie(glatt(u), '#d9c39b', 3, { a: .7 }); }; B('tafel1', k => tafel(k, 0)); B('tafel2', k => tafel(k, 1.7));
        // impossible cups
        B('tassetuerkis', k => tasse(k, { b: 62, h: 44, f: '#4faea6', zf: '#fdf4de', m: 'punkte', mg: 15 }));
            B('tassekirsch', k => tasse(k, { b: 44, h: 38, f: KIR, zf: '#f4e8cd', m: 'streifen', mg: 11 })); B('tassegelb', k => tasse(k, { b: 32, h: 27, f: '#eebf4a', zf: PET, z: 'herz' }));
            B('tassedreh', k => { k.teil(oval(0, -2, 40, 8), '#f4e8cd', { kante: 1.3 }); k.g(0, -52, PI, 1, q => tasse(q, { b: 52, f: ROSE, zf: KIR, m: 'karo', mg: 12, unter: false }));
            k.teil('M-20 -12Q-26 2 0 2Q26 2 20 -12Q0 -6 -20 -12Z', '#9a4a2a', { kante: 1 }); k.g(30, -8, -.4, 1, q => q.linie('M0 0V-26', '#d3d9da', 3)); });
            B('tassehenkel', k => { tasse(k, { b: 46, f: '#f4e8cd', zf: TUE, m: 'wellen', mg: 14 });
            for (const [x, y, s] of [[-24, -30, -1], [2, -44, 1], [26, -12, 1]]) { k.linie(`M${x} ${y}q${s * 18} -2 ${s * 12} 12t${-s * 12} 2`, TUE, 5); } });
        B('tassenleiter', k => { for (const [y, b, f, z] of [[0, 72, CREME, 'mond'], [-46, 58, MINZ, 'tasse'], [-84, 46, ROSE, 'blatt'], [-116, 36, '#eec36a', 'herz'], [-142, 26, '#fbf6ea',
            null]]) { k.g((y % 9), y, (y % 5) * .02, 1, q => tasse(q, { b, f, z, zf: z ? ZF[z] : KIR })); } }); B('halbetasse', k => { k.teil(oval(0, -2, 40, 8), '#f4e8cd', { kante: 1.3 });
            k.teil('M-28 -40H2L-6 -30L4 -20L-5 -11L1 -2H-10Q-28 -6 -28 -40Z', MINZ, { kante: 1.6 }); k.druck('M-24 -36H0L-6 -30H-24Z', '#9a4a2a');
            k.g(14, -12, .9, 1, q => q.teil('M-6 -14H14V6Q4 10 -4 4Z', MINZ, { kante: 1.4 })); });
        const kanne = (k, f, zf, o = {}) => { k.linie('M26 -44q34 -8 28 18q-6 18 -32 14', dunkel(f, .08), 8);
            k.teil('M-28 -22Q-54 -26 -56 -52L-66 -56L-56 -66Q-42 -60 -40 -46Q-34 -38 -26 -42Z', f, { kante: 1.4 });
            k.teil('M-34 -26Q-36 -56 -14 -58H14Q38 -56 36 -26Q32 0 14 0H-14Q-32 0 -34 -26Z', f, { muster: o.m, mf: zf, mg: 13, kante: 1.8 });
            if (!o.offen) { k.teil('M-20 -56Q-16 -72 2 -72Q18 -72 22 -56Q0 -50 -20 -56Z', zf, { kante: 1.4 }); k.teil(kreis(1, -76, 5), f, { kante: 1 });
            } else { k.teil(oval(1, -57, 20, 5), dunkel(f, .5), { kante: 1.2, schatten: 0 }); } }; B('teekanne', k => kanne(k, '#e6a24a', KIR, { m: 'punkte' }));
            B('teekanneoffen', k => { kanne(k, '#e6a24a', KIR, { m: 'punkte', offen: true }); k.g(44, -4, .3, 1, q => { q.teil('M-20 0Q-16 -16 2 -16Q18 -16 22 0Q0 6 -20 0Z', KIR, { kante: 1.4 });
            q.teil(kreis(1, -20, 5), '#e6a24a', { kante: 1 }); }); }); B('kannedeckel', k => { k.teil('M-20 0Q-16 -16 2 -16Q18 -16 22 0Q0 6 -20 0Z', KIR, { kante: 1.4 });
            k.teil(kreis(1, -20, 5), '#e6a24a', { kante: 1 }); }); B('teekanne2', k => kanne(k, TUE, SENF, { m: 'blumen' }));
        const dose = (k, auf) => { k.teil('M-28 -4Q-36 -40 -24 -44H24Q36 -40 28 -4Q0 4 -28 -4Z', MINZ, { muster: 'herzen', mf: KIR, mg: 15 }); k.linie('M-30 -32q-14 2 -6 16M30 -32q14 2 6 16', TUE, 5);
            if (auf) { k.teil(oval(0, -44, 25, 7), '#fdf8ec', { kante: 1.4 }); k.teil(rund(-20, -58, 40, 16, 8), '#fbeef0', { muster: 'punkte', mf: KIR, mg: 8, kante: 1.2 });
            k.g(34, -8, 1.1, 1, q => q.teil('M-24 0Q0 -18 24 0Z', TUE, { kante: 1.2 })); } else { k.teil('M-26 -42Q0 -66 26 -42Q0 -36 -26 -42Z', TUE, { kante: 1.4 });
            k.teil(kreis(0, -58, 6), SENF, { kante: 1 }); } }; B('zuckerdose', k => dose(k, false)); B('zuckerdose2', k => dose(k, true));
        B('torte', k => { k.teil(oval(0, -40, 50, 9), '#fbf6ea', { kante: 1.6 }); k.band('M0 -40V-6', '#e2d6bc', 9); k.teil(oval(0, -4, 26, 6), '#fbf6ea', { kante: 1.4 });
            k.teil('M-40 -44V-74H40V-44Q0 -34 -40 -44Z', '#a8623c'); k.teil('M-42 -62Q-42 -86 0 -88Q42 -86 42 -62Q36 -52 28 -62Q20 -46 10 -60Q0 -48 -10 -60Q-20 -48 -28 -62Q-36 -52 -42 -62Z', '#f8dfe0',
            { kante: 1.4 }); for (const x of [-26, -9, 9, 26]) { k.teil(kreis(x, -88 + Math.abs(x) * .12, 6), KIR, { kante: 1 }); } }); B('etagere', k => { k.band('M0 0V-104', SENF, 5);
            k.teil(kreis(0, -110, 6), SENF, { kante: 1.2 }); for (const [y, b] of [[-14, 50], [-50, 38], [-82, 26]]) { k.teil(oval(0, y, b, b * .18), '#fbf6ea', { kante: 1.4 });
            const n = Math.round(b / 9); for (let i = 0; i < n; i++) { const x = -b * .7 + i * b * 1.4 / (n - 1);
            k.teil(`M${x - 7} ${y - 3}Q${x - 6} ${y - 15} ${x} ${y - 15}Q${x + 6} ${y - 15} ${x + 7} ${y - 3}Z`, [KIR, SENF, TUE, ROSE][(i + Math.round(b)) % 4], { kante: 1, schatten: 1.5 }); } } });
            B('milchkuh', k => { k.teil('M-34 -8Q-38 -34 -10 -36Q26 -38 32 -20Q36 -6 26 -4H-26Z', '#fbf6ea'); k.druck(oval(4, -26, 11, 7) + oval(-18, -18, 8, 6), '#7a5a5a');
            for (const x of [-22, -10, 14, 24]) { k.teil(rund(x - 3, -8, 7, 10, 2), '#fbf6ea', { kante: 1 });
            } k.teil('M-32 -34Q-48 -44 -50 -26Q-48 -14 -34 -16Q-26 -26 -32 -34Z', '#fbf6ea', { kante: 1.4 }); k.teil(oval(-46, -20, 8, 6), ROSE, { kante: 1 }); k.auge(-40, -30, 3);
            k.linie('M32 -24q14 0 12 14', '#fbf6ea', 4); k.teil(rund(-8, -42, 20, 8, 3), SENF, { kante: 1 }); });
        B('notenblatt', k => { k.band('M0 0V-66M-16 0L0 -14L16 0', '#8a5a3a', 5); k.teil(viel(-46, -58, 46, -66, 50, -124, -42, -118), '#fdf6e4', { kante: 1.6 });
            for (const y of [-74, -86, -98, -110]) { k.linie(`M-40 ${y + 2}L46 ${y - 5}`, '#8a7a9a', 1);
            } for (const [x, y, b, f] of [[-29, -76, 19, '#3f9f98'], [-7, -96, 13, '#eebf4a'], [15, -84, 16, KIR], [36, -101, 13, '#eebf4a']]) { k.g(x, y, 0, 1, q => tasse(q, { b, f, unter: false }));
            } }); B('silberkelle', k => { k.g(0, 0, 1.2, 1, q => { q.band('M0 0V-40', '#c3cacd', 5, { kante: 1 }); q.teil(oval(0, -52, 9, 14), '#dfe5e4', { kante: 1.2 });
            q.druck(oval(-2, -55, 3, 6), '#ffffff', { a: .8 }); }); });
        // chairs that nobody would buy as a set
        B('thronsessel', k => { k.teil('M-34 -40Q-44 -128 0 -132Q44 -128 34 -40Z', KIR, { muster: 'rauten', mf: 'rgba(255,220,180,.35)', mg: 15 }); k.teil(Z.herz(0, -138, 13), SENF);
            k.teil(rund(-44, -62, 16, 40, 7) + rund(28, -62, 16, 40, 7), SENF); k.teil(rund(-36, -46, 72, 22, 8), dunkel(KIR, .15)); for (const x of [-30, 30]) { k.band(`M${x} -26V0`, SENF, 7); } });
            B('badewanne', k => { k.teil('M-56 -58H52Q62 -58 58 -50Q52 -10 24 -10H-30Q-52 -10 -58 -50Q-62 -58 -56 -58Z', '#fbf6ea');
            for (const x of [-34, 30]) { k.teil(`M${x - 6} -12q-4 12 -10 13h18Z`, SENF, { kante: 1.2 }); } k.teil(rund(-62, -64, 122, 10, 5), MINZ);
            for (const [x, y, r] of [[-34, -68, 11], [-16, -72, 13], [6, -69, 11], [26, -73, 14]]) { k.teil(kreis(x, y, r), '#eef8f6', { kante: 1 }); } k.linie('M52 -60q14 -16 0 -26h-10', SENF, 5); });
            B('hochstuhl', k => { for (const s of [-1, 1]) { k.band(`M${s * 26} 0L${s * 15} -92`, '#c98f5a', 6); } k.band('M-22 -28H22M-19 -58H19', '#a8703f', 5); k.teil(rund(-24, -98, 48, 11, 4), TUE);
            k.teil(rund(-20, -142, 40, 38, 8), TUE); k.teil(Z.mond(0, -122, 9), CREME, { kante: 1, schatten: 1 }); }); B('hocker', k => { k.g(0, 0, 0, 1, q => T.pilz(q, { h: 46, b: 62, farbe: SENF })); });
            B('federkissen', k => { k.teil('M-34 -4Q-28 -16 -36 -30Q0 -24 34 -32Q28 -16 36 -2Q0 -10 -34 -4Z', ROSE, { muster: 'rauten', mf: '#fbf6ea', mg: 12 });
            k.linie('M24 -28q8 -10 18 -8', '#fdf8ec', 3); }); B('riesenfeder', k => { k.teil('M-28 10Q-14 -22 34 -20Q18 12 -20 14Z', '#fdf8ec', { kante: 1.2 });
            k.linie('M-34 18L24 -14M-10 5l-4 -9M0 0l-3 -10M10 -6l-2 -8', '#b59a78', 1.8); });
        B('kuchenhaus', k => { k.teil('M-150 0L-136 -190Q0 -220 140 -190L154 0Z', '#d99a5a', { muster: 'punkte', mf: 'rgba(120,60,30,.28)', mg: 21 });
            k.teil('M-146 -78Q0 -100 149 -78L147 -104Q0 -126 -144 -104Z', '#fbeee0', { kante: 1.4, schatten: 2 });
            k.teil('M-152 -176Q-160 -252 0 -258Q160 -252 156 -176Q140 -146 122 -178Q104 -130 80 -180Q56 -146 32 -184Q8 -136 -16 -184Q-44 -142 -66 -180Q-90 -138 -112 -178Q-134 -148 -152 -176Z', '#f3c3c8',
            { kante: 2.2, schatten: 6 }); for (const [x, y] of [[-100, -248], [-36, -262], [34, -262], [98, -248]]) { k.teil(kreis(x, y, 17), KIR); k.linie(`M${x} ${y - 16}q4 -14 13 -17`, '#5f7a4a', 3);
            k.druck(oval(x - 6, y - 6, 4, 3), '#ffffff', { a: .7 }); } T.tuer(k, { x: 6, y: -2, b: 46, h: 70, farbe: '#7a4630', rahmen: '#fbeee0', form: 'rund' });
            k.fenster(-86, -34, 34, 40, { form: 'bogen', rahmen: '#7a4630' }); k.fenster(92, -34, 34, 40, { form: 'bogen', rahmen: '#7a4630' });
            k.fenster(-60, -122, 28, 32, { form: 'rund', rahmen: '#7a4630' }); k.fenster(64, -122, 28, 32, { form: 'rund', rahmen: '#7a4630' }); });
            B('schwebekerze', k => T.kerze(k, { h: 40, b: 11, farbe: '#fbf0d8', r: 250 })); B('kuchenkerze', k => T.kerze(k, { h: 76, b: 20, farbe: '#8fd0c4', r: 260 }));
        B('tassenturm', k => { for (const [x, y, b, f, m, d] of [[0, 0, 160, '#efe2c6', 'karo', TUE], [10, -106, 136, ROSE, 'punkte', '#fbf6ea'], [-8, -198, 112, '#7fc0b0', 'streifen',
            '#f4e8cd']]) { k.g(x, y, x * .003, 1, q => { tasse(q, { b, h: b * .68, f, m, zf: d, mg: b * .16, unter: true });
            q.fenster(-b * .2, -b * .2, b * .17, b * .22, { form: 'bogen', sims: false, rahmen: '#7a4630' });
            q.fenster(b * .16, -b * .2, b * .17, b * .22, { form: 'bogen', sims: false, rahmen: '#7a4630' }); });
            } k.g(-8, -272, 0, 1, q => T.dach(q, { b: 96, h: 66, art: 'glocke', farbe: KIR, ueber: 5 })); T.tuer(k, { x: 0, y: -4, b: 30, h: 54, farbe: KIR, rahmen: '#c9b790' }); });
        B('beutelkette', k => { k.linie('M0 0Q230 96 460 0', '#5a3a3a', 2.4); for (let i = 1; i < 8; i++) { const s = i / 8, x = 460 * s, y = 2 * (1 - s) * s * 96, f = [KIR, SENF, TUE, '#d98a4e'][i % 4];
            k.linie(`M${x} ${y}v16`, '#fbf6ea', 1.6); k.leuchte(`M${x - 13} ${y + 24}L${x - 8} ${y + 16}H${x + 8}L${x + 13} ${y + 24}V${y + 46}H${x - 13}Z`, f, { r: 90, tag: [hell(f, .5), hell(f, .25)],
            weich: 6 }); k.teil(recht(x + 5, y - 2, 12, 10), f, { kante: .8, schatten: 1 }); } }); B('stehlampe', k => { k.teil(oval(0, -3, 24, 6), '#4a5a66', { kante: 1.4 });
            k.band('M0 -4V-160', '#4a5a66', 6); k.leuchte('M-40 -154Q-34 -204 0 -208Q34 -204 40 -154Q0 -144 -40 -154Z', '#ffb95a', { r: 260, tag: ['#fbe3b0', '#f0c06a'] }); for (let i = 0; i < 9;
            i++) { k.linie(`M${-36 + i * 9} -152v12`, KIR, 2.6); } }); B('wegweiser', k => { k.band('M0 0V-176', '#8a5a3a', 10);
            for (const [y, d, f, z] of [[-164, 1, KIR, 'herz'], [-132, -1, TUE, 'tasse'], [-100, 1, SENF, 'mond'], [-68, -1, VIO, 'blatt']]) { k.g(0, y, (y % 7) * .02, 1,
            q => { q.teil(d > 0 ? viel(-20, 0, 56, 0, 72, 13, 56, 26, -20, 26) : viel(20, 0, -56, 0, -72, 13, -56, 26, 20, 26), f, { kante: 1.6, muster: 'bretter', mg: 9 });
            q.druck(Z[z](d * 24, 13, 8), '#fbf6ea'); }); } });
        const schachtel = (k, auf) => { if (!auf) { k.teil(rund(-66, -96, 132, 22, 5), KIR, { muster: 'streifen', mf: '#f4e8cd', mg: 18 });
            } k.teil(rund(-60, -78, 120, 78, 5), '#e9d9b0', { muster: 'streifen', mf: 'rgba(194,51,77,.3)', mg: 18 }); if (auf) { k.teil(oval(0, -78, 58, 9), '#6a4a4a', { kante: 1.4, schatten: 0 });
            k.g(78, -20, 1.2, 1, q => q.teil(rund(-60, -11, 120, 22, 5), KIR, { muster: 'streifen', mf: '#f4e8cd', mg: 18 })); } }; B('hutschachtel', k => { schachtel(k, false);
            k.teil('M0 -98Q-30 -124 -34 -104Q-30 -94 0 -98Q30 -124 34 -104Q30 -94 0 -98Z', TUE, { kante: 1.2 }); }); B('hutschachtel2', k => schachtel(k, true));
        for (let i = 0; i < 4; i++) { B('rad' + i, k => { k.teil(rund(-13, -30, 26, 30, 4), '#fdf8ec', { kante: 1.4 }); k.druck(Z[ZN[i]](0, -15, 8.5), ZF[ZN[i]]); });
            } B('radpunkte', k => { for (let i = 0; i < 4; i++) { for (let j = 0; j <= i; j++) { k.druck(kreis(-42 + i * 28 - i * 2.6 + j * 5.2, 0, 2.2), TI); } } });
        B('schreibpult', k => { k.band('M-40 0L-32 -60M40 0L32 -60', '#7a4a34', 8); k.teil(viel(-54, -60, 54, -60, 46, -96, -46, -84), '#a8623c', { muster: 'bretter', mg: 10 });
            k.g(-6, -84, -.1, 1, q => { q.teil(recht(-24, -4, 44, 20), '#fdf6e4', { kante: 1, schatten: 2 }); q.linie('M-18 4h30M-18 9h20', '#6a5a78', 1.4); });
            k.teil(rund(24, -106, 16, 16, 3), '#3a3560', { kante: 1.2 }); }); B('schreibfeder', k => { k.g(0, 0, .5, 1, q => { q.teil('M-2 0Q-22 -34 4 -72Q20 -36 4 0Z', PET, { kante: 1.2 });
            q.linie('M1 6V-60M1 -20l-9 -9M1 -34l-9 -9M1 -26l8 -9', '#e6f2ee', 1.4); }); }); B('raetselbrief', k => { k.g(0, 0, -.1, 1, q => { q.teil(recht(-26, -34, 52, 34), '#fdf6e4', { kante: 1.4 });
            q.linie('M-25 -33L0 -14L25 -33', '#b9a98a', 1.8); q.teil(kreis(0, -13, 7), KIR, { kante: 1 }); q.druck(Z.herz(0, -13, 3.6), '#f4c8c8'); }); });
        B('servierwagen', k => { for (const y of [-26, -62]) { k.teil(rund(-48, y, 96, 8, 3), SENF, { kante: 1.4 }); } for (const x of [-44, 44]) { k.band(`M${x} -10V-84`, SENF, 5);
            } T.rad(k, { x: -34, y: -10, r: 10, farbe: '#8a5a3a', n: 6 }); T.rad(k, { x: 34, y: -10, r: 10, farbe: '#8a5a3a', n: 6 }); k.g(-22, -62, 0, .6, q => kanne(q, KIR, SENF));
            k.g(20, -62, 0, 1, q => tasse(q, { b: 26, f: MINZ })); k.g(-14, -26, 0, .5, q => T.kiste(q, { inhalt: [ROSE, SENF, '#fbf6ea'], b: 70 })); k.g(24, -26, 0, .8, q => tasse(q, { b: 26, f: ROSE })); });
    }

    // ---------- pictures: mushroom wood ----------
    /** cap of a giant mushroom: b wide, h high, sits on y = 0 */
    const riesenhut = (k, b, h, f, deko) => { k.teil(`M${-b * .46} -6Q0 ${-h * .12} ${b * .46} -6Q${b * .2} ${h * .2} 0 ${h * .2}Q${-b * .2} ${h * .2} ${-b * .46} -6Z`, '#ecdcb8', { kante: 2,
        schatten: 4 }); let d = ''; for (let i = -9; i <= 9; i++) { d += `M${i * b * .05} ${-h * .05 + Math.abs(i) * .5}Q${i * b * .034} ${h * .1} ${i * b * .012} ${h * .185}`;
        } k.linie(d, '#b59a78', 2, { a: .7 }); k.teil(`M${-b / 2} ${h * .02}Q${-b * .5} ${-h * .5} ${-b * .24} ${-h * .82}Q0 ${-h * 1.12} ${b * .25} ${-h * .8}Q${b * .5} ${-h * .48} ${b / 2} ${h * .02}Q${b * .25} ${-h * .1} 0 ${-h * .1}T${-b / 2} ${h * .02}Z`,
        f, { kante: 3, schatten: 10 }); deko(k, b, h); };
    /** a round lace doily */
    const spitzendecke = (k, x, y, r, f) => { let d = ''; const n = Math.max(8, Math.round(r / 3.4)); for (let i = 0; i < n; i++) { const w = i / n * 6.283;
        d += kreis(x + Math.cos(w) * r, y + Math.sin(w) * r * .72, r * .2); } k.teil(d + oval(x, y, r, r * .72), f, { kante: 0, schatten: 2 });
        k.linie(oval(x, y, r * .7, r * .5) + oval(x, y, r * .35, r * .25), KIR, 1.8, { a: .5, strich: [3, 4] }); };
    function bilderPilz() {
        B('riesenhut1', k => riesenhut(k, 680, 300, KIR, (q, b, h) => { for (const [x, y, r] of [[-.3, -.36, 34], [-.08, -.62, 44], [.18, -.42, 38], [.34, -.2, 26], [-.4, -.12, 20], [.06, -.2, 22], [.22,
            -.74, 18], [-.2, -.84, 16]]) { spitzendecke(q, x * b, y * h, r, '#fbf1dc'); } q.fenster(-.02 * b, -.24 * h - 30, 40, 48, { form: 'rund', rahmen: '#8a3040' });
            q.fenster(-.21 * b, -.12 * h, 34, 42, { form: 'rund', rahmen: '#8a3040' }); q.fenster(.36 * b, -.36 * h, 30, 36, { form: 'rund', rahmen: '#8a3040' }); }));
        B('riesenstiel1', k => { k.teil('M-128 6Q-104 -120 -92 -300Q-86 -420 -110 -500H110Q88 -420 94 -300Q106 -110 136 6Q80 24 40 8Q0 26 -50 8Q-96 24 -128 6Z', ['#f7ecd0', '#cdb894'], { muster: 'fell',
            mg: 24, ma: .5, kante: 2.8, schatten: 9, grad: 'h', korn: .5 }); k.teil('M-120 -452Q0 -400 120 -452Q134 -424 112 -408Q0 -360 -112 -408Q-134 -424 -120 -452Z', '#e2d0a8', { muster: 'streifen',
            mg: 14, mf: 'rgba(120,90,50,.25)', kante: 2 }); let d = ''; for (let i = 0; i < 13; i++) { const t = i / 12, y = -40 - t * 320, x = Math.cos(t * 4.7 - .4) * 118 + (t - .5) * 6;
            if (Math.sin(t * 4.7 - .4) > -.35 || i > 9) { d += viel(x - 28, y, x + 28, y - 4, x + 28, y + 9, x - 28, y + 12);
            } } k.teil(d, '#c98f5a', { muster: 'bretter', mg: 5, kante: 1.4, schatten: 5 }); k.fenster(44, -282, 34, 44, { form: 'bogen', rahmen: '#8a5a3a' });
            k.fenster(-38, -352, 28, 36, { form: 'rund', rahmen: '#8a5a3a' }); });
        B('pilztuer', k => { k.teil(bogen(0, 0, 176, 216), '#c98f5a', { muster: 'holz', mg: 13, kante: 2 }); k.teil(bogen(0, 0, 154, 204), '#efe0bc', { muster: 'fell', mg: 16, ma: .5, kante: 1.4 });
            T.tuer(k, { x: -20, y: -2, b: 58, h: 98, form: 'rund', farbe: TUE, rahmen: '#c98f5a' }); k.fenster(46, -52, 34, 44, { form: 'rund', rahmen: '#8a5a3a' });
            k.fenster(0, -136, 38, 42, { form: 'bogen', rahmen: '#8a5a3a' }); k.g(38, -6, 0, .7, q => T.pilz(q, { h: 36, farbe: KIR, licht: true })); });
        B('raum-pilz', k => T.raum(k, { b: 178, h: 218, wand: '#c99a7a', tapete: 'punkte', mg: 20, mf: 'rgba(255,246,220,.28)', boden: '#8a5a3a', stock: [112], licht: '#8fe0d0', fn: q => { q.g(-42, -118,
            0, .62, z => { z.teil(rund(-44, -92, 88, 92, 4), '#8a5a3a', { muster: 'holz', mg: 9 });
            for (const y of [-52, -8]) { z.teil(rund(-40, y - 22, 80, 22, 6), y < -20 ? KIR : TUE, { muster: 'karo', mf: '#f4e8cd', mg: 11 }); z.teil(oval(-26, y - 24, 14, 7), '#fbf6ea', { kante: 1 });
            } }); q.g(42, -118, 0, .8, z => { z.teil(rund(-26, -50, 52, 50, 3), '#b9804a', { muster: 'bretter', mg: 10 });
            for (const [x, y, f] of [[-14, -56, KIR], [2, -60, SENF], [16, -55, TUE], [-4, -72, ROSE]]) { z.teil(kreis(x, y, 10), f, { muster: 'wolle', mg: 7, kante: 1 }); } });
            q.g(-30, -14, 0, .8, z => { T.regal(z, { b: 84, h: 88, n: 3, fn: (u, i, y) => { for (let j = 0; j < 4;
            j++) { u.g(-30 + j * 20, y, 0, 1, v => T.trank(v, { h: 22, art: ['kolben', 'hoch', 'flasche', 'herz'][(i + j) % 4], farbe: ['#5fc0b0', KIR, SENF, '#8a86c8'][(i * 2 + j) % 4], r: 0 })); } } });
            }); q.g(48, -14, 0, .9, z => { T.tisch(z, { b: 58, h: 34, farbe: '#c98f5a' }); z.g(0, -40, 0, 1, u => T.kerze(u, { h: 18, r: 90 })); }); } }));
        B('riesenhut2', k => riesenhut(k, 520, 250, TUE, (q, b, h) => { for (let i = 0; i < 7; i++) { const x = (i - 3) * b * .135;
            q.druck(`M${x - 9} ${-h * .08 - Math.abs(i - 3) * -3}Q${x * .8} ${-h * .5} ${x * .25} ${-h * .96}Q${x * .86 + 8} ${-h * .5} ${x + 11} ${-h * .08}Z`, '#f4e8cd', { a: .85 });
            } q.teil(kreis(0, -h * .97, 15), SENF, { kante: 1.6 }); })); B('riesenstiel2',
            k => { k.teil('M-70 6Q-40 -120 -54 -260Q-60 -330 -46 -380H50Q36 -320 46 -250Q60 -110 82 6Q40 22 0 8Q-40 22 -70 6Z', ['#f4e6cc', '#c4b298'], { muster: 'fell', mg: 22, ma: .5, kante: 2.6,
            schatten: 8, grad: 'h', korn: .5 }); k.teil('M-62 -330Q0 -296 64 -330Q74 -308 56 -296Q0 -268 -54 -296Q-72 -308 -62 -330Z', '#e0d0b0', { muster: 'streifen', mg: 12, mf: 'rgba(120,90,50,.25)',
            kante: 1.8 }); T.tuer(k, { x: 6, y: -4, b: 40, h: 66, farbe: KIR, rahmen: '#c98f5a' }); k.fenster(-4, -120, 30, 38, { form: 'bogen', rahmen: '#8a5a3a' });
            k.fenster(2, -206, 26, 30, { form: 'rund', rahmen: '#8a5a3a' }); });
        B('riesenhut3', k => riesenhut(k, 360, 190, '#e8a05e', (q, b, h) => { for (const [x, y] of [[-.26, -.4], [0, -.62], [.24, -.36], [.05,
            -.24]]) { T.bluete(q, { x: x * b, y: y * h, r: 21, farbe: '#fbf1dc', mitte: KIR }); } }));
            B('riesenstiel3', k => { k.teil('M-46 6Q-26 -90 -38 -230H40Q28 -90 56 6Q0 20 -46 6Z', ['#f4e6cc', '#c4b298'], { muster: 'fell', mg: 20, ma: .5, kante: 2.4, schatten: 7, grad: 'h', korn: .5 });
            k.fenster(2, -90, 28, 36, { form: 'rund', rahmen: '#8a5a3a' }); });
        B('raupenpilz', k => { k.teil('M-54 4Q-34 -70 -48 -136H50Q38 -70 62 4Q0 18 -54 4Z', ['#f7ecd0', '#cdb894'], { muster: 'fell', mg: 18, ma: .5, kante: 2.2, grad: 'h', korn: .5 });
            k.g(0, -124, 0, 1, q => riesenhut(q, 330, 74, SENF, (z, b, h) => { for (const [x, y, r] of [[-110, -24, 13], [-40, -44, 16], [50, -40, 14], [118, -20,
            11]]) { spitzendecke(z, x, y, r, '#fbf1dc'); } })); for (const [x, f] of [[-96, KIR], [-66, TUE], [82, ROSE]]) { k.linie(`M${x} -112v10`, TI, 1.4);
            k.teil(`M${x - 7} -102h14v24q12 3 12 11h-26Z`, f, { muster: 'quer', mf: 'rgba(255,248,225,.6)', mg: 7, kante: 1.2, schatten: 2 }); } });
        B('leuchtpilze', k => { for (const [x, h, f] of [[-46, 60, '#5ad0c0'], [-14, 96, '#7ae0d0'], [26, 72, '#e88aa8'], [54, 46, '#5ad0c0']]) { k.g(x, 0, x * .004, 1, q => T.pilz(q,
            { h, b: h * 1.05, farbe: f, licht: true })); } }); B('hutpilze', k => { for (const [x, h, f] of [[-34, 74, PET], [10, 100, KIR], [46, 58,
            SENF]]) { k.g(x, 0, x * .003, 1, q => { q.teil(rund(-h * .1, -h * .6, h * .2, h * .6, 4), '#efe0bc', { kante: 1.4 });
            q.teil(`M${-h * .4} ${-h * .56}Q0 ${-h * .42} ${h * .4} ${-h * .56}L${h * .24} ${-h * .62}V${-h}H${-h * .24}V${-h * .62}Z`, f);
            q.teil(`M${-h * .24} ${-h * .66}Q0 ${-h * .58} ${h * .24} ${-h * .66}V${-h * .76}Q0 ${-h * .68} ${-h * .24} ${-h * .76}Z`, '#f4e8cd', { kante: 1, schatten: 1 }); }); } });
        B('steckbrief', k => { k.band('M0 0V-128', '#8a5a3a', 8); k.teil(viel(-44, -58, 44, -64, 46, -160, -46, -154), '#fbf0d4', { kante: 1.8 });
            k.linie('M-20 -86Q-32 -110 -16 -122L-18 -138L-6 -128H8L20 -140L20 -122Q34 -106 22 -86Z', PET, 2.2, { strich: [5, 4] }); k.linie('M22 -88q16 0 14 -20', PET, 2.2, { strich: [5, 4] });
            k.druck('M-14 -106Q2 -92 18 -107Q14 -92 2 -91Q-10 -92 -14 -106Z', KIR); k.linie('M-34 -72l18 -1M-34 -66', '#8a7a9a', 2); k.teil(kreis(0, -156, 4), KIR, { kante: .8, schatten: 1.5 });
            k.g(20, -74, 0, 1, q => { q.druck(mond(0, 0, 7), VIO); }); }); B('seifenschale', k => { k.teil(oval(0, -3, 30, 6), '#fbf6ea', { kante: 1.4 });
            k.teil('M-22 -6Q-24 -30 0 -30Q24 -30 22 -6Z', '#9fd8d2'); k.druck(oval(0, -30, 20, 4), '#eefaf6'); k.linie('M8 -28L30 -58', SENF, 4); k.linie(kreis(34, -66, 9), SENF, 3); });
            B('pfeifchen', k => { k.linie('M-30 6Q-10 14 0 -6', '#8a5a3a', 5); k.teil('M-12 -30H14Q14 -4 0 -4Q-12 -4 -12 -30Z', KIR, { kante: 1.2 }); k.druck(oval(1, -30, 11, 3), '#e6f6f2'); });
        B('spinnennetz', k => { k.linie('M-60 -60L60 60M60 -60L-60 60M0 -80V80M-80 0H80', '#f4f2ea', 1.4, { a: .8 }); for (const r of [20, 38, 56]) { let d = ''; for (let i = 0; i < 8;
            i++) { const a = i * PI / 4, b = (i + 1) * PI / 4;
            d += `M${Math.cos(a) * r} ${Math.sin(a) * r}Q${Math.cos((a + b) / 2) * r * .8} ${Math.sin((a + b) / 2) * r * .8} ${Math.cos(b) * r} ${Math.sin(b) * r}`; } k.linie(d, '#f4f2ea', 1.4, { a: .8 });
            } }); B('spinne', k => { k.linie('M0 0V46', '#f4f2ea', 1.4); for (const s of [-1, 1]) { k.linie(`M0 56q${s * 14} -14 ${s * 22} 0M0 60q${s * 16} -4 ${s * 24} 12M0 64q${s * 12} 4 ${s * 17} 18`,
            TI, 2); } k.teil(kreis(0, 60, 13), VIO); k.auge(-4, 57, 4); k.auge(6, 57, 4); k.teil('M-13 68Q0 78 14 68L12 74Q0 84 -12 74Z', KIR, { muster: 'streifen', mf: '#f4e8cd', mg: 5, kante: 1 });
            k.teil(rund(3, 72, 7, 18, 2), KIR, { kante: 1, schatten: 1 }); });
        B('wollkorb', k => { T.korb(k, { b: 70, h: 32, henkel: false, inhalt: [KIR, TUE, SENF, ROSE], fg: 13, zahl: 6 }); k.linie('M20 -44L48 -78M10 -46L16 -84', '#c98f5a', 4);
            k.linie('M30 -8q24 10 30 4t26 2', KIR, 2.4); }); B('schnuerstiefel', k => { k.teil('M-22 -58H12L14 -24Q44 -20 44 0H-26Q-20 -28 -22 -58Z', '#a8623c');
            k.teil(rund(-28, -4, 74, 9, 3), '#6a4030', { kante: 1.2 }); k.linie('M-10 -50L10 -44M-10 -42L12 -36M-10 -34L14 -28', '#fbf0dc', 2.4); k.fenster(-8, -14, 14, 16, { form: 'rund', sims: false });
            }); B('farnlaterne', k => { k.band('M0 0Q-6 -100 14 -150Q34 -186 54 -160', '#4f8f78', 7);
            for (const [y, w] of [[-40, -.4], [-70, 3.4], [-100, -.5]]) { k.teil(blatt(-2, y, 34, 9, w), '#6fae8c', { kante: 1.2 });
            } k.g(54, -160, 0, 1, q => T.lampion(q, { farbe: '#8fe0b0', g: 21, r: 210 })); }); B('fahneblatt', k => { k.band('M0 0V-140', '#e6d3a4', 6);
            k.teil('M3 -140Q38 -154 74 -138L68 -112L74 -86Q38 -102 3 -86Z', MINZ, { kante: 1.6 }); k.druck(Z.blatt(34, -118, 12), PET); k.druck(kreis(35, -94, 4), PET); });
        B('schere', k => { k.g(0, 0, .7, 1, q => { q.linie(kreis(-9, 0, 9), KIR, 5); q.linie(kreis(9, 0, 9), KIR, 5); q.teil('M-6 -8L10 -58L4 -10Z', '#d3d9da', { kante: 1 });
            q.teil('M6 -8L-10 -58L-4 -10Z', '#e6eae8', { kante: 1 }); q.druck(kreis(0, -16, 2.4), TI); }); }); B('musterkarte', k => { karte(k, 48, 66, 'herz', 1, { farbe: '#cfe8e0', f: '#cfe8e0' });
            k.linie('M0 -34Q-4 -54 -18 -52Q-22 -36 0 -34Q22 -36 18 -52Q4 -54 0 -34ZM0 -34Q-16 -32 -14 -20Q-6 -14 0 -34Q16 -32 14 -20Q6 -14 0 -34', KIR, 1.8, { strich: [4, 3] }); });
            B('papierfluegel', k => { for (const s of [-1, 1]) { k.g(0, -20, 0, s, q => { q.teil('M0 0Q10 -34 38 -34Q50 -12 0 0ZM0 0Q36 0 32 22Q14 32 0 0Z', '#cfe8e0', { kante: 1.4 });
            q.druck(Z.herz(26, -20, 6), KIR); q.druck(Z.mond(19, 12, 5), VIO); }); } }); B('raupenfluegel', k => { for (const s of [-1,
            1]) { k.g(0, 0, 0, s, q => { q.teil('M0 0Q20 -110 104 -112Q140 -44 0 0ZM0 0Q104 -10 92 58Q44 92 0 0Z', '#cfe8e0', { kante: 2.2, schatten: 5 }); q.druck(Z.herz(74, -70, 17), KIR);
            q.druck(Z.mond(52, 30, 13), VIO); q.linie('M8 -8Q30 -70 92 -100M8 4Q50 14 80 46', TUE, 2.4, { a: .7 }); }); } });
            B('traumfalter', k => { for (const s of [-1, 1]) { k.g(0, 0, 0, s, q => { q.teil('M0 0Q8 -34 32 -34Q42 -12 0 0ZM0 0Q32 -2 28 20Q12 28 0 0Z', KIR, { kante: 1.4 });
            q.druck(kreis(21, -20, 5) + kreis(16, 9, 4), '#fbf0dc'); }); } k.teil(rund(-3, -14, 6, 28, 3), '#8fb04e', { kante: 1 }); k.auge(-1, -14, 2.6); });
        B('katzenschwanz', k => { k.band('M0 0Q-34 6 -40 -20Q-42 -52 -14 -56Q6 -56 2 -40', '#ece6d6', 15); k.linie('M-46 -16h11M-44 -34h10M-22 -62l3 11M2 -50l-10 5', '#2f8f92', 4); });
            B('katzenohren', k => { for (const s of [-1, 1]) { k.g(s * 17, 0, s * .12, 1, q => { q.teil('M-15 0L0 -38L15 0Q0 6 -15 0Z', '#ece6d6'); q.druck('M-8 -3L0 -26L8 -3Z', ROSE);
            q.linie('M-9 -8l5 -2M9 -8l-5 -2', '#2f8f92', 2.4); }); } }); B('katzenpfote', k => { k.teil('M-11 -48H11V-14Q18 -2 10 2H-12Q-18 -4 -11 -14Z', '#ece6d6');
            k.linie('M-9 -38h7M-9 -28h7M4 -34h6M-3 -3v-6M4 -3v-6', '#2f8f92', 3); }); B('grinsen', k => { k.leuchte('M-46 -26Q0 14 50 -28Q44 16 2 20Q-40 16 -46 -26Z', '#ff8fa0',
            { r: 170, tag: ['#d8506a', KIR], flacker: .2 }); k.leuchte('M-38 -18Q0 14 42 -20Q34 10 2 13Q-30 10 -38 -18Z', '#fff6e0', { r: 0, tag: ['#fffaf0', '#efe6d4'], weich: 3 });
            k.linie('M-24 -8v14M-12 -2v14M0 1v13M12 0v13M24 -6v14', '#a9b8b4', 1.8); });
        B('pilzleiter', k => { for (let i = 0; i < 8; i++) { k.band(`M${-13 + (i % 2) * 2} ${-14 - i * 22}H${14 - (i % 3)}`, '#c98f5a', 6, { schatten: 2 });
            } k.linie('M-14 0Q-18 -90 -12 -186M14 0Q18 -90 12 -186', '#e2d0a8', 4); }); B('teeblatthaus', k => { k.teil('M-54 0Q-66 -70 -30 -110Q-4 -136 0 -170Q8 -134 34 -108Q66 -68 54 0Z', '#5f9f7a',
            { muster: 'blatt', mg: 12 }); k.linie('M0 -160V-64M0 -96L-28 -70M0 -96L28 -72', '#3f7a5f', 2.6); T.tuer(k, { b: 34, h: 54, farbe: '#a8623c', rahmen: '#c9b790' });
            k.fenster(-30, -30, 18, 22, { form: 'rund' }); k.fenster(32, -30, 18, 22, { form: 'rund' }); });
    }

    // ---------- pictures: upside-down stairs ----------
    /** stairs in two colours, n steps up to the right (d = -1: to the left), with a carpet and a rail */
    const stiege = (k, n, sb, sh, d, f1, f2, tep) => { for (let i = n - 1; i >= 0; i--) { const x = d * i * sb, a = d > 0 ? x : x - sb;
        k.teil(viel(a, -i * sh + 14, a, -(i + 1) * sh, a + sb, -(i + 1) * sh, a + sb, -i * sh + 14), i % 2 ? f1 : f2, { kante: 1.4, schatten: 3, muster: 'stein', mg: 22, ma: .5 });
        k.teil(recht(a - 3, -(i + 1) * sh - 4, sb + 6, 7), hell(i % 2 ? f1 : f2, .25), { kante: 1.1, schatten: 2 }); if (tep) { k.druck(recht(a + sb * .2, -(i + 1) * sh - 2, sb * .6, sh), tep, { a: .85 });
        } } k.teil(`M${d > 0 ? 0 : 0} 16L${d * n * sb} ${-(n - 1) * sh + 16}V${-(n - 1) * sh + 34}L0 34Z`, f1, { kante: 1.6, schatten: 4 }); for (let i = 0; i <= n;
        i += 2) { k.band(`M${d * i * sb} ${-i * sh}v-46`, SENF, 4, { schatten: 2, kante: 1 }); } k.band(`M0 -48L${d * n * sb} ${-n * sh - 48}`, '#8a5a3a', 7, { schatten: 3 }); };
    /** a floor in the air: checkered top, moulding, b wide */
    const boden3 = (k, b, f, a, c) => { schach(k, [-b / 2 + 22, -14, b / 2 - 22, -14, b / 2, 8, -b / 2, 8], Math.round(b / 34), 2, a, c, { kante: 1.8 });
        k.teil(rund(-b / 2 - 4, 6, b + 8, 16, 3), f, { kante: 1.8, schatten: 5 }); k.teil(viel(-b / 2 + 8, 22, b / 2 - 8, 22, b / 2 - 34, 40, -b / 2 + 34, 40), dunkel(f, .15), { kante: 1.4, schatten: 4,
        muster: 'streifen', mg: 12, mf: 'rgba(255,245,215,.16)' }); };
    const tuerblatt = (k, form, b, h, f, auf, o = {}) => { const p = e => form === 'rund' ? kreis(0, -h / 2, h / 2 + e) : form === 'spitz' ? spitz(0, e ? 2 : 0, b + e * 2,
        h + e) : form === 'eck' ? recht(-b / 2 - e, -h - e, b + e * 2, h + e) : bogen(0, 0, b + e * 2, h + e); k.teil(p(8), o.rahmen || '#d9c39b', { muster: 'stein', mg: 16, kante: 1.8 });
        if (auf) { k.leuchte(p(0), o.licht || '#ffd98a', { r: h * 2.2, tag: o.innen || ['#cfeae0', '#7fb8b0'] }); if (o.drin) { o.drin(k);
        } k.teil(viel(b / 2, -2, b / 2, -h * .96, b / 2 + b * .34, -h * 1.05, b / 2 + b * .34, 10), f, { muster: 'holz', mg: 9 }); k.teil(kreis(b / 2 + b * .26, -h * .45, b * .06), SENF, { kante: 1 });
        } else { k.teil(p(0), f, { muster: 'holz', mg: b * .22, kante: 0, schatten: 0 }); k.linie(`M${-b * .4} ${-h * .22}h${b * .36}M${-b * .4} ${-h * .62}h${b * .36}`, '#3a3040', Math.max(2, b * .05));
        k.teil(kreis(b * .3, -h * .44, b * .07), SENF, { kante: 1 }); if (o.z) { k.teil(Z[o.z](0, -h * .74, b * .13), '#f4e8cd', { kante: .8, schatten: 1 }); } } };
    /** things for people who walk on the ceiling: the picture is painted the right way up and turned over */
    const kopf = (k, fn) => k.g(0, 0, PI, 1, fn);
    function bilderTreppen() {
        gross('arkade', 4560, 1210, 5560, 1530, k => {
            k.teil('M4604 1246H5520V1540H4604Z', ['#efe3c6', '#cbb994'], { muster: 'stein', mg: 36, ma: .5, kante: 3, schatten: 10, grad: 'v' }); for (let i = 0; i < 5; i++) { const x = 4700 + i * 182;
                k.teil(bogen(x, 1536, 140, 238), '#2f5a62', { kante: 2.6, schatten: 0 }); k.druck(bogen(x + 9, 1536, 128, 226), '#3f7078', { a: .8, muster: 'rauten', mg: 26, mf: 'rgba(255,246,220,.12)' });
                k.teil(viel(x - 13, 1300, x + 13, 1300, x + 9, 1276, x - 9, 1276), SENF, { kante: 1.4 }); k.druck(Z[ZN[i % 4]](x, 1288, 6), '#7a4630'); }
            for (let i = 0; i < 6; i++) { const x = 4609 + i * 182; k.teil(rund(x - 13, 1340, 26, 200, 4), '#f7edd4', { kante: 1.6, muster: 'streifen', mg: 9, mf: 'rgba(140,110,70,.2)' });
                k.teil(rund(x - 21, 1326, 42, 17, 4), SENF, { kante: 1.4 }); k.teil(rund(x - 21, 1518, 42, 20, 4), '#e2d0a8', { kante: 1.4 }); }
            schach(k, [4626, 1218, 5498, 1218, 5540, 1246, 4584, 1246], 26, 2, '#f6ecd4', TUE, { kante: 2.4 }); k.teil(rund(4580, 1244, 964, 18, 4), KIR, { kante: 2, schatten: 6 });
        });
        B('treppeA', k => stiege(k, 9, 30, 28, 1, '#e6d7b4', '#8fc4ba', KIR)); B('treppeB', k => stiege(k, 8, 32, 30, -1, '#efe0c4', '#d9a0a0', PET));
            B('treppeC', k => stiege(k, 8, 32, 30, 1, '#d9cba8', '#e6b86a', KIR)); B('treppekopf', k => kopf(k, q => stiege(q, 8, 28, 26, 1, '#e6d7b4', '#7fb8c0', KIR)));
            B('minitreppe', k => stiege(k, 4, 24, 20, 1, '#e6d7b4', ROSE, null));
        B('podest1', k => boden3(k, 300, '#b9a27a', '#f6ecd4', KIR)); B('podest2', k => boden3(k, 330, SENF, '#f6ecd4', PET)); B('podest3', k => boden3(k, 220, TUE, '#f6ecd4', VIO));
            B('saeule', k => { k.teil(rund(-14, -206, 28, 206, 4), '#f7edd4', { muster: 'streifen', mg: 9, mf: 'rgba(140,110,70,.22)', grad: 'h', korn: .5 });
            k.teil(rund(-24, -16, 48, 18, 4), SENF, { kante: 1.6 }); k.teil('M-26 -204Q-14 -188 -14 -180H14Q14 -188 26 -204V-216H-26Z', SENF, { kante: 1.6 }); });
            B('saeulekrumm', k => { k.band('M0 0Q46 -50 0 -100Q-46 -150 0 -206', '#f7edd4', 27, { kante: 2.2 }); k.teil(rund(-24, -14, 48, 17, 4), KIR, { kante: 1.6 });
            k.teil(rund(-26, -218, 52, 17, 4), KIR, { kante: 1.6 }); });
        // doors of every size: closed / open
        const tueren = [['tuerriesig', 'bogen', 92, 186, KIR, { z: 'herz', drin: k => { k.druck('M-46 0V-60Q0 -90 46 -56V0Z', '#5f9f6a'); k.teil(kreis(8, -130, 20), '#ffe9a8', { kante: 1 });
            } }], ['tuerrund', 'rund', 92, 100, TUE, { z: 'mond', innen: ['#2f3a6a', '#5a5596'], licht: '#8a9af0', drin: k => { for (const [x, y] of [[-20, -66], [12, -78], [24, -40], [-6,
            -30]]) { k.druck(stern(x, y, 7, 3), '#fff3c4'); } } }], ['tuermini', 'bogen', 30, 48, SENF, { drin: k => { k.auge(-6, -26, 5); k.auge(7, -26, 5);
            } }], ['tuereck', 'eck', 62, 118, VIO, { z: 'tasse', innen: ['#f4d9b0', '#d98a6a'], drin: k => { k.teil(recht(-31, -118, 62, 118), '#a8623c',
            { muster: 'stein', mg: 16, kante: 0, schatten: 0 }); } }], ['tuerspitz', 'spitz', 64, 140, '#a8623c', { z: 'blatt', drin: k => { farn(k, 70, '#4f8f78', .1);
            T.bluete(k, { x: -12, y: -50, r: 9, farbe: KIR }); } }]];
        for (const [n, fo, b, h, f, o] of tueren) { B(n, k => tuerblatt(k, fo, b, h, f, false, o)); B(n + '2', k => tuerblatt(k, fo, b, h, f, true, o));
            } B('tuerkopf', k => kopf(k, q => tuerblatt(q, 'bogen', 60, 112, KIR, false, { z: 'herz' })));
            B('tuerkopf2', k => kopf(k, q => tuerblatt(q, 'bogen', 60, 112, KIR, true, { drin: z => { z.g(0, 0, 0, .8, u => T.blume(u, { h: 60, farbe: SENF, art: 'tulpe' })); } })));
        const himmel = auf => k => { k.g(-6, 26, 0, 1, q => T.wolke(q, { b: 330, h: 104, farbe: '#fbf6ea' })); k.teil(oval(0, -16, 70, 12), KIR, { muster: 'rauten', mf: SENF, mg: 14, kante: 1.4 });
            k.g(0, -18, 0, 1, q => tuerblatt(q, 'bogen', 84, 158, TUE, auf, { rahmen: '#f0dfb8', z: 'mond', licht: '#a8b8ff', innen: ['#1d2a5a', '#5a5596', '#e58a8a'],
            drin: z => { for (const [x, y, r] of [[-20, -120, 7], [18, -132, 5], [26, -92, 6], [-26, -78, 4], [2, -104, 4]]) { z.druck(stern(x, y, r, r * .4), '#fff3c4');
            } z.druck(mond(4, -50, 17), '#ffe9a8'); } })); k.teil(rund(-96, -52, 13, 34, 3), '#c98f5a', { kante: 1 }); k.teil(rund(-104, -66, 30, 20, 6), KIR, { kante: 1.2 }); };
            B('himmelstuer', himmel(false)); B('himmelstuer2', himmel(true));
        // the house where the rooms stand on their heads
        B('verkehrthaus', k => { k.teil(viel(-150, 0, -150, -262, 150, -262, 150, 0), '#e2b9a6', { muster: 'rauten', mg: 32, mf: 'rgba(255,246,224,.35)' });
            k.teil(recht(-156, -10, 312, 16) + recht(-150, -262, 13, 262) + recht(137, -262, 13, 262), '#7a4a3a', { muster: 'holz', mg: 7, kante: 1.4 });
            k.teil(rund(-158, -272, 316, 24, 4), '#8d8595', { muster: 'stein', mg: 22 }); k.g(0, -270, 0, 1, q => { q.teil(rund(-44, -12, 88, 12, 3), '#c9b790', { kante: 1.4 });
            q.teil(rund(-34, -24, 68, 14, 3), '#d9c9a6', { kante: 1.4 }); }); }); B('verkehrtdach', k => kopf(k, q => { T.dach(q, { b: 300, h: 112, art: 'spitz', farbe: PET, ueber: 18, mg: 20 });
            q.teil(rund(60, -128, 30, 66, 3), '#a8623c', { muster: 'stein', mg: 11 }); q.fenster(-10, -30, 32, 36, { form: 'rund' }); }));
        B('verkehrttuer', k => { k.teil(recht(-116, -204, 232, 204), '#efd0bc', { muster: 'rauten', mg: 28, mf: 'rgba(194,51,77,.2)', kante: 1.8 });
            k.teil(recht(-116, -204, 232, 11) + recht(-116, -11, 232, 11) + recht(-116, -204, 11, 204) + recht(105, -204, 11, 204), '#7a4a3a', { muster: 'holz', mg: 6, kante: 1.2 });
            k.g(0, -204, PI, 1, q => { T.tuer(q, { x: 0, y: -2, b: 62, h: 108, farbe: SENF, rahmen: '#c9b790' }); q.fenster(-70, -54, 40, 54, { rahmen: '#7a4a3a' });
            q.fenster(70, -54, 40, 54, { rahmen: '#7a4a3a' }); }); k.fenster(-58, -28, 40, 46, { form: 'rund', rahmen: '#7a4a3a' }); k.fenster(58, -28, 40, 46, { form: 'rund', rahmen: '#7a4a3a' }); });
        B('raum-verkehrt', k => { k.g(0, -204, PI, 1, u => T.raum(u, { b: 232, h: 204, wand: '#7fa8a8', tapete: 'blumen', mg: 28, mf: 'rgba(255,246,220,.3)', boden: '#a8704a',
            fn: q => { q.g(6, -10, 0, 1, z => T.teppich(z, { b: 140, farbe: KIR })); q.g(-66, -14, 0, .9, z => { T.tisch(z, { b: 74, h: 40, tuch: '#f4e8cd', mf: 'rgba(194,51,77,.45)' });
            z.g(-12, -46, 0, 1, v => tasse(v, { b: 22, f: SENF })); z.g(18, -46, 0, .8, v => T.krug(v, { h: 26, farbe: KIR, blumen: '#fdf4de' })); });
            q.g(74, -14, 0, 1, z => { z.teil(rund(-30, -54, 60, 40, 10), TUE); z.teil(rund(-36, -34, 14, 32, 5) + rund(22, -34, 14, 32, 5), PET, { kante: 1.2 });
            z.teil(rund(-24, -30, 48, 18, 6), hell(TUE, .2), { kante: 1.2 }); }); for (const [x, y, z2] of [[-30, -140, 'herz'], [34, -132, 'tasse']]) { q.g(x, y, .04, 1,
            z => { z.teil(recht(-17, -22, 34, 40), '#c79a3a', { kante: 1.2 }); z.druck(recht(-12, -17, 24, 30), '#f4e8cd'); z.druck(Z[z2](0, -2, 8), ZF[z2]); }); } } })); });
        // the island that hangs from the sky
        gross('kopfinsel', -560, -40, 560, 300, k => { k.teil('M-560 -60Q-552 60 -470 104Q-300 150 -140 138Q60 128 220 150Q400 156 484 96Q556 50 560 -60Z', ['#6f8f7a', '#8dc090'], { muster: 'gras', mg: 22,
            kante: 3, schatten: 10, grad: 'v' }); k.teil('M-560 -60Q-552 20 -470 58Q-300 96 -140 84Q60 74 220 98Q400 104 484 54Q550 14 560 -60Z', ['#a68a78', '#7f6a72'], { muster: 'stein', mg: 34, ma: .6,
            kante: 2, schatten: 4 }); for (let i = 0; i < 26; i++) { const x = -490 + i * 38.5, r = WW.zufall('ki' + i), y = hoeheAuf([-560, 30, -470, 96, -300, 132, -140, 134, 60, 124, 220, 144, 400, 138,
            484, 90, 560, 0], x) - 4; k.g(x, y, PI, 1, q => T.grasbueschel(q, { b: 50, h: r.von(16, 34), farbe: r.aus(['#5f9f7c', '#77b088', '#4d8f78']), saat: i, blueten: r() < .3 ? ROSE : null }));
            } k.druck('M-460 92Q-200 140 60 118T470 88Q300 132 80 132T-460 100Z', '#ecd9b0', { a: .6, weich: 4 }); });
        B('kopfhaus', k => kopf(k, q => T.haus(q, { b: 170, h: 130, dachart: 'glocke', dh: 96, dach: KIR, wand: '#e9d8b4', fach: '#7a4a3a', fenster: [[-50, 62, 34, 42, 'bogen'], [50, 62, 34, 42, 'bogen']],
            tuer: { x: 0, b: 40, h: 66, farbe: TUE }, giebel: true, kaesten: SENF }))); B('kopfbaum', k => kopf(k, q => T.baum(q, { h: 190, b: 150, farbe: '#5fa58c', saat: 5, fruechte: '#d9a94e',
            fg: 8 }))); B('kopfbaum2', k => kopf(k, q => T.baum(q, { h: 150, b: 100, art: 'pappel', farbe: '#7fb98a', saat: 8 })));
            B('kopfzaun', k => kopf(k, q => T.zaun(q, { b: 150, h: 40, farbe: '#e6d3a4' }))); B('kopflaterne', k => kopf(k, q => T.laterne(q, { h: 150, farbe: '#3f5a66' })));
            B('kopfbrunnen', k => kopf(k, q => T.brunnen(q, { b: 100, dach: PET, farbe: '#b9aca8' })));
        B('fahneherz', k => kopf(k, q => { q.band('M0 0V-118', '#e6d3a4', 6); q.teil('M3 -118Q38 -132 74 -116L68 -90L74 -64Q38 -80 3 -64Z', '#f3c3c8', { kante: 1.6 }); q.druck(Z.herz(34, -95, 12), KIR);
            q.druck(kreis(22, -73, 3.4) + kreis(31, -73, 3.4) + kreis(40, -73, 3.4) + kreis(49, -72, 3.4), KIR); }));
            B('kopfblumen', k => kopf(k, q => { for (const [x, h, f] of [[-22, 44, KIR], [0, 60, '#fdf4de'], [22, 48, SENF]]) { q.g(x, 0, 0, 1, z => T.blume(z, { h, farbe: f })); } }));
            B('kopfbank', k => kopf(k, q => T.bank(q, { b: 110, farbe: '#c98f5a' }))); B('stiefelhaengend', k => { k.linie('M0 0V26', TI, 1.6);
            k.g(0, 26, 0, .7, q => q.teil('M-14 0H14L16 26Q34 30 34 42H-16Z', KIR)); });
        // chess lawn: field with daisy / with frog / plain
        const feldform = 'M-46 -25H66L54 25H-60Z'; for (const [n, f] of [['h', '#f3e8cc'], ['d', '#6fb0a4']]) { B('feld-' + n, k => k.teil(feldform, f,
            { kante: 1.6, schatten: 3, muster: 'gras', mg: 15, ma: .35 })); B('feldblume-' + n, k => { k.teil(feldform, f, { kante: 1.6, schatten: 3, muster: 'gras', mg: 15, ma: .35 });
            for (const [x, y, s] of [[-2, -2, 1], [-22, 8, .7], [22, 8, .75]]) { k.g(x, y, 0, s, q => { let d = ''; for (let i = 0; i < 9; i++) { d += blatt(0, 0, 15, 4, i * .698);
            } q.teil(d, '#ffffff', { kante: 1, schatten: 1.5 }); q.teil(kreis(0, 0, 5), SENF, { kante: .8, schatten: 0 }); }); } });
            B('feldfrosch-' + n, k => { k.teil(feldform, f, { kante: 1.6, schatten: 3, muster: 'gras', mg: 15, ma: .35 });
            k.g(0, 10, 0, .82, q => { q.teil('M-26 2Q-34 -22 -10 -26Q0 -30 12 -26Q36 -22 28 2Q0 8 -26 2Z', '#8fae4a', { kante: 1.4 });
            for (const s of [-1, 1]) { q.teil(kreis(s * 11 + 1, -28, 9), '#8fae4a', { kante: 1.2, schatten: 1 }); q.auge(s * 11 + 1, -29, 5.6, { iris: SENF }); } q.linie('M-15 -11Q1 0 18 -11', TI, 2); }); }); }
        B('kronenkissen', k => { k.teil('M-30 0Q-24 -12 -30 -22Q0 -16 30 -22Q24 -12 30 0Q0 -6 -30 0Z', VIO, { muster: 'rauten', mf: SENF, mg: 11 }); });
            B('schachkrone', k => { k.teil('M-20 0L-26 -26L-12 -14L-8 -32L0 -16L8 -32L12 -14L26 -26L20 0Q0 6 -20 0Z', '#f2c24a', { kante: 1.4 });
            k.teil(kreis(0, -5, 4) + kreis(-12, -4, 3) + kreis(12, -4, 3), KIR, { kante: .7, schatten: 1 }); }); B('zugbild', k => { for (let i = 0; i < 3;
            i++) { for (let j = 0; j < 3; j++) { k.druck(recht(-24 + i * 16, -24 + j * 16, 16, 16), (i + j) % 2 ? '#8fc4ba' : '#f3e8cc'); } } k.linie('M-16 16V-16H0', KIR, 4);
            k.druck(viel(-2, -23, 9, -16, -2, -9), KIR); k.druck(kreis(-16, 16, 5), KIR); }); B('zugtafel', k => { k.band('M0 0V-70', '#8a5a3a', 7);
            k.teil(rund(-38, -134, 76, 76, 5), '#c98f5a', { kante: 1.6 }); k.g(0, -96, 0, 1.25, q => q.bild('zugbild', 0, 0)); });
            B('schachuhr', k => { k.teil(rund(-42, -46, 84, 46, 6), '#a8623c', { muster: 'holz', mg: 12 }); T.uhr(k, { x: -20, y: -23, r: 16, zeit: [4, 10] });
            T.uhr(k, { x: 20, y: -23, r: 16, zeit: [10, 40] }); k.teil(rund(-26, -54, 14, 9, 3) + rund(12, -52, 14, 7, 3), KIR, { kante: 1 }); });
        B('spiegel', k => { k.teil(oval(0, -86, 50, 78), SENF, { kante: 2 }); k.teil(oval(0, -86, 41, 68), ['#dff3f0', '#8fc0c4'], { kante: 1, schatten: 0 });
            k.druck(viel(-26, -60, -4, -142, 10, -142, -12, -56), '#ffffff', { a: .45 }); for (const s of [-1, 1]) { k.band(`M${s * 20} -14L${s * 32} 0`, SENF, 7); } });
            B('spiegelbild', k => { k.teil('M-24 0Q-32 -20 -18 -42Q-12 -56 0 -58Q14 -56 18 -42Q32 -20 25 0Z', PET); k.auge(-7, -34, 6); k.auge(9, -34, 6); k.linie('M-8 -16Q1 -8 11 -16', TI, 2); });
            B('mauerei', k => { k.teil(recht(-110, -92, 220, 92), '#b9a596', { muster: 'stein', mg: 28 }); k.teil(rund(-118, -104, 236, 17, 4), '#d9c9b2', { kante: 1.6 });
            for (const [x, y] of [[-70, -30], [30, -50], [80, -20]]) { k.g(x, y, 0, 1, q => farn(q, 34, '#6fae8c', .3)); } });
            B('sprungtuch', k => { k.teil('M-70 -14Q0 22 70 -14L62 -24Q0 6 -62 -24Z', ROSE, { muster: 'karo', mf: '#fbf6ea', mg: 13 }); });
        B('fliegtasse', k => { k.g(0, 0, .16, 1, q => tasse(q, { b: 60, f: MINZ, zf: KIR, m: 'punkte', mg: 13 }));
            for (const s of [-1, 1]) { k.g(s * 34, -30, s * -.4, s, q => q.teil('M0 0Q22 -30 46 -18Q40 -4 26 0Q36 6 24 12Q8 12 0 0Z', '#fdf8ec', { kante: 1.2 })); } });
            B('ballontasse', k => { k.teil('M-70 -96Q-74 -188 0 -192Q74 -188 70 -96Q46 -52 22 -46H-22Q-46 -52 -70 -96Z', KIR, { muster: 'streifen', mf: '#f4e8cd', mg: 36, grad: 'h', korn: .5 });
            k.linie('M-20 -46L-24 -14M20 -46L24 -14M0 -46V-20', '#7a5a4a', 2.4); k.g(0, 26, 0, 1, q => tasse(q, { b: 58, f: '#f4e8cd', zf: TUE, m: 'karo', mg: 13, unter: false })); });
            B('drachenkarte', k => { k.linie('M0 40Q-20 90 10 130T-6 210', '#fbf3dd', 2); for (const [x, y] of [[-8, 72], [6, 112], [4, 150]]) { k.teil(`M${x} ${y}l-14 -8v16ZM${x} ${y}l14 -8v16Z`, SENF,
            { kante: 1, schatten: 1 }); } k.g(0, 44, .1, 1, q => karte(q, 62, 88, 'mond', 3)); });
    }

    // ---------- pictures: castle of cards, roses, croquet ----------
    function bilderSchloss() {
        gross('terrasse', 5410, 1150, 6720, 1580, k => {
            k.teil(kurve(TERR, 5420, 6720) + 'L6720 1600H5420Z', ['#b9a08c', '#7f6f7a'], { muster: 'stein', mg: 38, ma: .6, kante: 3, schatten: 10, grad: 'v' }); const p = []; for (let x = 5420; x <= 6720;
                x += 30) { p.push(x, hoeheAuf(TERR, x) + (x > 5600 ? 78 : 20 + Math.max(0, x - 5520) * .7) + Math.sin(x * .1) * 8);
                } k.teil(kurve(TERR, 5420, 6720) + 'L' + [...Array(p.length / 2).keys()].reverse().map(i => p[i * 2].toFixed(0) + ' ' + p[i * 2 + 1].toFixed(0)).join('L') + 'Z', '#7db58c',
                { muster: 'gras', mg: 18, kante: 2.2, schatten: 5 }); grasrand(k, TERR, 5430, 6700, 62, 't');
            // niches with cards, espalier, a grate; the stairs in the middle
            for (const [x, z, n] of [[5700, 'mond', 2], [5836, 'tasse', 3], [6360, 'herz', 2], [6500, 'blatt', 4]]) { k.teil(bogen(x, 1490, 92, 176), '#3f5a62', { kante: 2, schatten: 0 });
                k.g(x, 1482, (x % 5 - 2) * .02, 1, q => karte(q, 66, 100, z, n, { licht: true })); k.teil(rund(x - 52, 1486, 104, 14, 4), SENF, { kante: 1.4 }); }
            for (const x of [5768, 6430, 6590]) { for (let i = 0; i < 5; i++) { k.linie(`M${x} 1500L${x + (i - 2) * 26} ${1250 + Math.abs(i - 2) * 14}`, '#8a5a3a', 3.4); } const r = WW.zufall('sp' + x);
                for (let i = 0; i < 13; i++) { const u = r.von(-46, 46), v = r.von(1268, 1430); k.teil(blatt(x + u, v, 28, 8, r.von(-3, 0)), r() < .5 ? '#5f9f7a' : '#7db58c', { kante: 1, schatten: 2 });
                } for (let i = 0; i < 6; i++) { T.bluete(k, { x: x + r.von(-44, 44), y: r.von(1270, 1400), r: 9, farbe: r() < .5 ? KIR : ROSE }); } }
            for (let i = 0; i < 11; i++) { const y = 1212 + i * 27, b = 116 + i * 9; k.teil(viel(6080 - b, y, 6080 + b, y, 6080 + b + 6, y + 30, 6080 - b - 6, y + 30), i % 2 ? '#f1e4c6' : '#e2cda6',
                { kante: 1.6, schatten: 4, muster: 'stein', mg: 30, ma: .4 }); k.druck(viel(6080 - 42 - i * 3, y, 6080 + 42 + i * 3, y, 6080 + 45 + i * 3, y + 27, 6080 - 45 - i * 3, y + 27), KIR, { a: .85 }); }
            for (const s of [-1, 1]) { k.teil(viel(6080 + s * 122, 1196, 6080 + s * 142, 1196, 6080 + s * 246, 1520, 6080 + s * 216, 1520), '#d9c9a6', { kante: 2, muster: 'stein', mg: 22 }); }
        });
        // cards as walls; their pips are the windows
        const wand = [['burgA', 'herz', 5, 168, 236], ['burgB', 'blatt', 4, 168, 236], ['burgC', 'tasse', 6, 150, 210], ['burgD', 'mond', 5, 150, 210], ['burgE', 'herz', 3, 132, 186], ['burgF', 'blatt', 2,
            132, 186], ['burgG', 'tasse', 1, 116, 164]]; for (const [n, z, v, b, h] of wand) { B(n, k => karte(k, b, h, z, v,
            { licht: true, farbe: z === 'mond' || z === 'blatt' ? '#eef0e0' : CREME, kante: 2.6, schatten: 8 })); }
        const quer = (k, b, z, f) => { k.teil(viel(-b / 2, 0, -b / 2 + 14, -18, b / 2 + 14, -18, b / 2, 0), f, { kante: 2, schatten: 6 });
            k.teil(rund(-b / 2, -2, b, 10, 3), '#fbf6ea', { kante: 1.4, schatten: 4 }); for (let i = 0; i < Math.floor(b / 40); i++) { k.druck(Z[z](-b / 2 + 30 + i * 40, -9, 5), CREME); } };
            B('querkarte1', k => quer(k, 560, 'herz', KIR)); B('querkarte2', k => quer(k, 420, 'blatt', TUE)); B('querkarte3', k => quer(k, 250, 'mond', SENF));
        const zelt = (k, b, h, z1, f) => { k.teil(viel(-b / 2, 0, -b / 2 + 20, -10, 14, -h - 8, -4, -h), dunkel(f, .2), { kante: 2, schatten: 5 });
            k.teil(viel(-4, -h, 14, -h - 8, b / 2 + 16, -8, b / 2, 2), CREME, { kante: 2.2, schatten: 7 });
            k.g(b * .23, -h * .5, Math.atan2(h, b / 2) - PI / 2, 1, q => q.druck(Z[z1](0, 0, h * .15), ZF[z1])); }; B('kartendach1', k => zelt(k, 180, 130, 'herz', KIR));
            B('kartendach2', k => zelt(k, 160, 112, 'mond', VIO)); B('kartendach3', k => zelt(k, 150, 150, 'blatt', PET));
        B('rollturm', k => { k.teil('M-62 0V-392Q0 -372 62 -392V0Q0 20 -62 0Z', ['#fbf4e2', '#d9ceb4'], { grad: 'h', kante: 2.6, schatten: 9, korn: .4 });
            k.linie('M-62 -30Q0 -10 62 -30M-62 -366Q0 -346 62 -366', KIR, 5); for (let i = 0; i < 4; i++) { const y = -84 - i * 84;
            k.leuchte(Z[ZN[i]](i % 2 ? 14 : -12, y, 20), '#ffc65a', { r: 130, tag: [hell(ZF[ZN[i]], .1), ZF[ZN[i]]], weich: 5, flacker: .1 }); } k.linie('M36 -386Q44 -200 38 8', '#b9a98a', 1.6, { a: .7 });
            k.g(0, -386, 0, 1, q => { q.teil('M-82 6Q-20 -60 0 -168Q20 -60 82 6Q0 30 -82 6Z', TUE, { muster: 'rauten', mf: 'rgba(255,246,220,.4)', mg: 24, kante: 2.4, schatten: 7 });
            q.band('M0 -164V-214', '#8a5a3a', 4); q.teil('M3 -214q24 -10 46 2l-11 12l11 13q-24 -10 -46 0Z', KIR, { kante: 1.4 }); }); });
        B('burgtor', k => { k.teil(rund(-120, -236, 240, 236, 8), '#fbf0da', { kante: 2.4, korn: .4 }); k.linie(rund(-110, -226, 220, 216, 6), KIR, 3);
            T.tuer(k, { x: 0, y: -2, b: 96, h: 146, form: 'spitz', farbe: KIR, rahmen: '#d9b98a' }); k.linie('M0 -140V-4', '#6a1f30', 3); k.teil(Z.herz(0, -186, 24), KIR, { kante: 1.6 });
            k.teil(Z.herz(0, -186, 13), SENF, { kante: 1 }); for (const s of [-1, 1]) { k.leuchte(Z.herz(s * 82, -56, 15), '#ffc65a', { r: 110, tag: [hell(KIR, .1), KIR], weich: 5 });
            k.leuchte(Z.herz(s * 82, -120, 15), '#ffc65a', { r: 110, tag: [hell(KIR, .1), KIR], weich: 5 }); k.druck(Z.herz(s * 96, -210, 8), KIR); } });
        B('raum-burg', k => T.raum(k, { b: 240, h: 236, wand: '#b9606a', tapete: 'herzen', mg: 26, mf: 'rgba(255,236,210,.3)', boden: '#7a4a3a', stock: [124], fn: q => { q.g(-54, -130, 0, .84,
            z => { z.teil('M-36 -40Q-46 -112 0 -116Q46 -112 36 -40Z', SENF, { muster: 'rauten', mf: KIR, mg: 14 }); z.teil(rund(-40, -44, 80, 26, 6), KIR);
            z.teil(rund(-48, -62, 14, 62, 5) + rund(34, -62, 14, 62, 5), SENF, { kante: 1.4 }); z.teil(Z.herz(0, -122, 13), KIR); });
            q.g(52, -130, 0, .8, z => { z.teil(rund(-34, -78, 68, 78, 3), '#8a5a3a', { muster: 'holz', mg: 10 }); z.teil(oval(0, -48, 24, 28), ['#dff3f0', '#8fc0c4'], { kante: 1.4 }); });
            q.g(-62, -14, 0, .9, z => { z.teil(rund(-40, -66, 80, 66, 3), '#4a4a5e'); z.teil(rund(-28, -42, 56, 34, 3), '#241c2c', { kante: 1.2, schatten: 0 });
            z.leuchte('M-20 -10Q-16 -30 0 -36Q16 -30 20 -10Z', '#ff9a3a', { r: 170, flacker: .6 }); T.kessel(z, { b: 46 }); }); q.g(48, -14, 0, .9, z => { T.tisch(z, { b: 108, h: 38, farbe: '#c98f5a' });
            for (let i = 0; i < 3; i++) { z.teil(oval(-32 + i * 32, -44, 13, 4), '#fbf6ea', { kante: 1 }); } }); } }));
        B('kartenmauer', k => { for (let i = 0; i < 5; i++) { k.g(-104 + i * 52, 4, (i % 2 ? 1 : -1) * .05, 1, q => karte(q, 50, 72, ZN[i % 4], 1 + i % 3)); } });
            B('fahnenkarte', k => { k.band('M0 0V-190', SENF, 6); k.teil('M4 -186Q44 -200 86 -182L78 -146L86 -110Q44 -128 4 -112Z', KIR); k.druck(Z.herz(38, -152, 19), '#f4e8cd'); });
        // garden of the Queen
        const strauch = (k, f, tropf) => { T.busch(k, { b: 170, h: 120, farbe: '#4f8f72', saat: 6 }); for (let i = 0; i < 9;
            i++) { const [x, y] = [[-52, -78], [-14, -104], [30, -98], [62, -66], [16, -66], [-24, -60], [-58, -36], [-6, -28], [42, -30]][i], c = Array.isArray(f) ? f[i % f.length] : f;
            k.teil(wolke(x, y, 34, 31, 4), c, { kante: 1.2, schatten: 3 }); k.linie(`M${x - 5} ${y}a5 5 0 1 1 7 5M${x - 9} ${y + 2}a11 11 0 0 0 18 2`, dunkel(c, .3), 1.6);
            if (tropf) { k.druck(tropfen(x + 4, y + 21, 3), KIR); } } }; B('rosenweiss', k => strauch(k, '#fdf8ec')); B('rosenrot', k => strauch(k, KIR));
            B('rosenhalb', k => strauch(k, [KIR, '#fdf8ec', '#fdf8ec'], false));
        B('rosenstock', k => { k.band('M0 0V-110', '#6f8a4e', 7); k.teil(kreis(0, -146, 48), '#4f8f72', { muster: 'blatt', mg: 11 });
            for (const [x, y] of [[-24, -160], [4, -176], [26, -150], [-6, -136], [22, -122], [-30, -128]]) { k.teil(wolke(x, y, 27, 25, 4), ROSE, { kante: 1.1, schatten: 2 });
            k.linie(`M${x - 4} ${y}a4 4 0 1 1 5 4`, KIR, 1.4); } k.teil(rund(-20, -22, 40, 24, 4), TUE, { muster: 'karo', mf: '#f4e8cd', mg: 10 }); });
            const topf = (k, f) => { k.linie('M-22 -36Q0 -64 22 -36', '#5b5568', 3); k.teil('M-24 -38H24L19 0Q0 6 -19 0Z', '#b9c0c4', { muster: 'quer', mg: 12, mf: 'rgba(60,50,80,.16)' });
            k.teil(oval(0, -38, 24, 6), f, { kante: 1.3, schatten: 0 }); k.druck(`M10 -36q2 22 6 22q4 0 3 -20Z`, f); }; B('farbtopf', k => topf(k, '#4a4456')); B('farbtopf2', k => topf(k, KIR));
            B('malpinsel', k => { k.band('M0 14V-34', '#c98f5a', 5, { kante: 1 }); k.teil(rund(-6, -44, 12, 12, 2), '#cfd4d8', { kante: 1 }); k.teil('M-7 -44Q-6 -60 0 -66Q7 -60 7 -44Z', KIR, { kante: 1 }); });
        B('kirschbaum', k => T.baum(k, { h: 300, b: 250, farbe: '#5f9f72', saat: 12, fruechte: KIR, zahl: 12, fg: 9 })); B('kirschen', k => { k.linie('M-12 -10Q-6 -40 6 -50Q14 -34 14 -8', '#5f7a4a', 3);
            k.teil(blatt(6, -50, 26, 8, .3), '#6fae7c', { kante: 1 }); for (const [x, y] of [[-13, 0], [14, 2]]) { k.teil(kreis(x, y, 14), KIR); k.druck(oval(x - 5, y - 5, 3.4, 2.6), '#ffffff', { a: .8 });
            } }); B('apfel', k => { k.teil('M0 -26Q-22 -36 -24 -12Q-20 6 0 2Q20 6 24 -12Q22 -36 0 -26Z', '#a8c04a'); k.linie('M0 -25q2 -10 8 -12', '#6b4630', 3);
            k.teil(blatt(5, -32, 18, 6, .1), '#5f9a5e', { kante: 1 }); k.druck(oval(-11, -18, 4, 6), '#ffffff', { a: .6 }); k.druck(oval(12, -10, 6, 8), KIR, { a: .4 }); });
            B('obstkorb', k => T.korb(k, { b: 80, h: 40, inhalt: ['#a8c04a', KIR, SENF], fg: 11, zahl: 8 }));
        B('krocketbogen', k => { k.teil('M-34 0Q-40 -86 0 -88Q40 -86 34 0H24Q28 -74 0 -76Q-28 -74 -24 0Z', CREME, { kante: 2, schatten: 6 });
            k.druck(Z.herz(0, -82, 4) + Z.herz(-29, -44, 4) + Z.herz(29, -44, 4), KIR); }); B('krocketbogen2', k => { k.teil('M-34 0Q-40 -86 0 -88Q40 -86 34 0H24Q28 -74 0 -76Q-28 -74 -24 0Z', MINZ,
            { kante: 2, schatten: 6 }); k.druck(Z.mond(0, -82, 4) + Z.mond(-29, -44, 4) + Z.mond(29, -44, 4), VIO); }); B('zielpfahl', k => { k.band('M0 0V-88', '#f4e8cd', 11);
            for (const [y, f] of [[-22, KIR], [-42, TUE], [-62, SENF]]) { k.teil(rund(-7, y, 14, 11, 2), f, { kante: .8, schatten: 1 }); } k.teil(kreis(0, -94, 10), KIR); });
            B('igelkugel', k => { let d = ''; for (let i = 0; i < 22; i++) { const w = i / 22 * 6.283;
            d += (i ? 'L' : 'M') + (Math.cos(w) * 28).toFixed(1) + ' ' + (Math.sin(w) * 28 - 24).toFixed(1) + 'L' + (Math.cos(w + .14) * 21).toFixed(1) + ' ' + (Math.sin(w + .14) * 21 - 24).toFixed(1);
            } k.teil(d + 'Z', '#6b4a38', { muster: 'fell', mg: 8 }); k.teil(oval(8, -18, 12, 9), '#c9a07c', { kante: 1, schatten: 1 }); k.auge(6, -21, 3, { zu: true });
            k.teil(kreis(20, -16, 3.4), '#3b2430', { kante: .7, schatten: 1 }); });
        const tisch = (k) => { T.tisch(k, { b: 150, h: 60, tuch: '#fbf4e2', mf: 'rgba(194,51,77,.45)' }); k.teil(oval(0, -70, 50, 9), '#fbf6ea', { kante: 1.6 }); k.linie(oval(0, -71, 38, 5.500), KIR, 1.4);
            }; B('leererteller', k => { tisch(k); for (const [x, y, r] of [[-22, -72, 3], [-8, -69, 2.4], [10, -73, 3.2], [24, -70, 2.2], [2, -66, 2]]) { k.druck(kreis(x, y, r), '#c98f5a');
            } k.teil('M-6 -72q6 -8 14 0Z', '#c98f5a', { kante: .8, schatten: 1 }); }); const toertchen = k => { for (const [x, y] of [[-26, -4], [0, -4], [26, -4], [-13, -20], [13, -20], [0,
            -35]]) { k.teil(`M${x - 15} ${y - 8}H${x + 15}L${x + 10} ${y + 5}H${x - 10}Z`, '#d99a5a', { kante: 1.1, schatten: 2 }); k.teil(oval(x, y - 9, 14, 6), KIR, { kante: 1, schatten: 1 });
            k.druck(oval(x - 5, y - 11, 4, 1.6), '#ffffff', { a: .7 }); } }; B('toertchen', k => { k.teil(oval(0, 0, 50, 8), '#fbf6ea', { kante: 1.4 }); toertchen(k); });
            B('lupe', k => { k.band('M7 7L24 26', '#8a5530', 8, { kante: 1.2 }); k.teil(kreis(-6, -8, 19), SENF, { kante: 1.4 });
            k.teil(kreis(-6, -8, 13.500), ['#e6f6f4', '#a6d2d4'], { kante: 0, schatten: 0 }); k.druck(oval(-11, -13, 4, 6), '#ffffff', { a: .8 }); });
        B('gerichtspult', k => { k.teil(viel(-62, 0, -54, -88, 54, -88, 62, 0), '#a8623c', { muster: 'holz', mg: 14 }); k.teil(rund(-66, -100, 132, 16, 4), '#8a4a34');
            k.teil(Z.herz(0, -46, 19), SENF, { kante: 1.4 }); k.g(34, -100, -.4, 1, q => { q.band('M0 0V-26', '#c98f5a', 5, { kante: 1 }); q.teil(rund(-14, -38, 28, 14, 3), '#c98f5a', { kante: 1.1 }); });
            }); B('wachhaus', k => { k.teil(recht(-46, -150, 92, 150), KIR, { muster: 'streifen', mf: '#f4e8cd', mg: 23 }); k.teil(bogen(0, 0, 58, 118), '#3a4a56', { kante: 1.6, schatten: 0 });
            k.g(0, -146, 0, 1, q => T.dach(q, { b: 92, h: 72, farbe: PET, art: 'glocke', ueber: 10 })); }); B('posaune', k => { k.linie('M-34 0H8', SENF, 6);
            k.teil('M4 -5Q22 -8 34 -20V20Q22 8 4 5Z', SENF, { kante: 1.4 }); k.teil('M-26 4H-2V30L-14 22L-26 30Z', KIR, { kante: 1.2 }); });
        for (const [n, z, f] of [['sagt-herz-nicht', 'herz', 0], ['sagt-mond', 'mond', 1], ['sagt-blatt', 'blatt', 1], ['sagt-mond-nicht', 'mond', 0]]) { B(n,
            k => { k.druck(Z[z](f ? -20 : 0, 0, 19), ZF[z]); if (f) { k.g(24, 14, 0, .95, q => { q.teil('M-15 -8H15L10 5H-10Z', '#d99a5a', { kante: 1.1, schatten: 0 });
            q.teil(oval(0, -9, 14, 6), KIR, { kante: 1, schatten: 0 }); }); } else { k.linie('M-30 -28L30 28', KIR, 8); k.linie('M-30 -28L30 28', '#fffaf0', 2.4); } }); }
        B('hungermaus', k => { for (const [x, y] of [[-26, 10], [22, 14], [-2, -12]]) { k.bild('mauskind/kopf', x, y + 14, .62); k.bild('mauskind/gesicht.staunen', x, y + 14, .62); } });
        B('pfeffer', k => { k.teil('M-10 0Q-14 -14 -6 -24Q-12 -34 0 -38Q12 -34 6 -24Q14 -14 10 0Z', '#a8623c', { kante: 1.2 }); k.teil(kreis(0, -42, 6), SENF, { kante: 1 }); });
            B('pfefferwolke', k => { k.druck(wolke(0, 0, 34, 26, 4), '#7a6a6a', { a: .5, weich: 5 }); for (const [x, y] of [[-8, -4], [4, 6], [10, -6]]) { k.druck(kreis(x, y, 1.8), TI); } });
            B('suppentopf', k => { T.kessel(k, { b: 78, inhalt: '#e6b04a', farbe: PET, feuer: true }); k.band('M10 -72L34 -118', '#c98f5a', 6); });
            B('kochwagen', k => { k.teil(rund(-70, -84, 140, 62, 6), SENF, { muster: 'bretter', mg: 14 }); T.rad(k, { x: -42, y: -20, r: 20, farbe: KIR }); T.rad(k, { x: 42, y: -20, r: 20, farbe: KIR });
            for (const [x, f] of [[-48, KIR], [-22, TUE], [6, '#a8623c'], [32, ROSE]]) { buechse(k, x, -84, f, 24); } k.linie('M-70 -110H70', '#8a5a3a', 4);
            for (const x of [-50, -18, 18, 50]) { k.linie(`M${x} -110v-10`, '#8a5a3a', 3); } k.g(56, -84, 0, .8, q => q.bild('pfeffer', 0, 0)); });
        B('schlaeger', k => { k.band('M0 20V-58', '#c98f5a', 6); k.teil(rund(-24, -2, 48, 22, 6), KIR, { muster: 'quer', mf: '#f4e8cd', mg: 9 }); });
            B('zepter', k => { k.band('M0 16V-46', SENF, 5, { kante: 1 }); k.teil(Z.herz(0, -56, 12), KIR, { kante: 1.2 }); }); B('spiess', k => { k.band('M0 40V-96', '#8a5a3a', 5, { kante: 1 });
            k.teil('M-9 -92L0 -122L9 -92Z', '#d3d9da', { kante: 1.1 }); k.teil('M2 -90q20 -4 30 4l-10 8l8 9q-16 -4 -28 0Z', TUE, { kante: 1 }); });
            B('schirm', k => { k.band('M0 26V-60', '#8a5a3a', 5, { kante: 1 }); k.teil('M-52 -54Q-44 -100 0 -104Q44 -100 52 -54Q40 -66 26 -54Q14 -66 0 -54Q-14 -66 -26 -54Q-40 -66 -52 -54Z', KIR,
            { muster: 'streifen', mf: '#f4e8cd', mg: 22 }); }); B('zeitung', k => { k.teil('M-26 -36L0 -30L26 -36V4L0 10L-26 4Z', '#f4ecd6', { kante: 1.2 });
            k.linie('M0 -30V10M-21 -25l16 3M-21 -17l16 3M-21 -9l16 3M21 -25l-16 3M21 -17l-16 3', '#8a7a8a', 1.6); }); B('brief', k => { k.teil(recht(-18, -24, 36, 24), '#fdf6e4', { kante: 1.2 });
            k.linie('M-17 -23L0 -10L17 -23', '#b9a98a', 1.4); k.teil(kreis(0, -9, 4.4), TUE, { kante: .8 }); }); B('oelkanne', k => { k.teil('M-14 0Q-18 -26 0 -28Q18 -26 14 0Z', TUE, { kante: 1.2 });
            k.linie('M2 -26L18 -46L32 -50', '#b9c0c4', 4); }); B('fernrohr', k => { k.g(0, 0, -.35, 1, q => { q.teil(rund(-6, -6, 26, 12, 3), SENF, { kante: 1.2 });
            q.teil(rund(18, -8, 22, 16, 3), '#a8623c', { kante: 1.2 }); }); }); B('fahne', k => { k.band('M0 20V-60', '#8a5a3a', 4, { kante: 1 });
            schach(k, [2, -60, 40, -56, 40, -30, 2, -34], 4, 3, '#fdf6e4', TI, { kante: 1.2 }); }); B('stricken', k => { k.linie('M-14 -22L10 8M14 -22L-10 8', '#c98f5a', 3);
            k.teil('M-14 -4Q0 -10 14 -4V22Q0 28 -14 22Z', KIR, { muster: 'wellen', mg: 7, kante: 1 }); }); B('sonnenbrille', k => k.teil(kreis(-10, 0, 9) + kreis(10, 0, 9), TI, { kante: 1 }));
            B('pflaster', k => k.teil(rund(-12, -5, 24, 10, 4), '#e6b48a', { kante: 1 }));
        // the watch of the rabbit: empty, with its time, and the time itself
        const uhrleer = (k, voll) => { k.linie('M0 -52q-14 -10 -30 -2', '#c79a3a', 3); k.teil(kreis(0, -46, 6), '#c79a3a', { kante: 1 }); k.teil(kreis(0, -20, 24), '#c79a3a');
            if (voll) { k.leuchte(kreis(0, -20, 19), '#ffe9a8', { r: 120, tag: ['#fffaf0', '#f2dfb0'] }); } else { k.teil(kreis(0, -20, 19), '#fff8e6', { kante: 0, schatten: 0 }); } for (let i = 0; i < 12;
            i++) { const w = i * PI / 6; k.linie(`M${Math.cos(w) * 16} ${Math.sin(w) * 16 - 20}L${Math.cos(w) * 13} ${Math.sin(w) * 13 - 20}`, TI, i % 3 ? 1.2 : 2.2);
            } if (voll) { k.linie('M0 -20H10M0 -20V-33', TI, 2.4); k.druck(Z.herz(0, -20, 3.4), KIR); } else { k.druck(kreis(0, -20, 1.8), TI); k.linie('M-5 -13q5 -4 10 0', '#8a7a8a', 1.4); } };
            B('leereuhr', k => uhrleer(k, false)); B('vollezeit', k => uhrleer(k, true)); B('zeittropfen', k => { k.leuchte(tropfen(0, -14, 17), '#ffe48a',
            { r: 150, tag: ['#fff3c4', '#f0b83c'], flacker: .3 }); k.linie('M0 -14H9M0 -14V-24', '#8a5a1e', 2.4); }); B('drei', k => { T.uhr(k, { y: 0, r: 26, zeit: [3, 0] }); });
            B('gartenbank', k => { T.bank(k, { b: 170, farbe: TUE }); for (const x of [-60, 0, 60]) { k.druck(Z.herz(x, -58, 7), '#f4e8cd'); } });
        B('hufeisentafel', k => { T.schild(k, { b: 92, h: 60, pfahl: 50, farbe: '#d9b27a' }); k.druck(Z.herz(-26, -84, 9), KIR); k.druck(Z.blatt(-6, -84, 8), PET); k.druck(Z.tasse(16, -84, 8), '#8a5a1e');
            k.druck(Z.mond(34, -84, 8), VIO); k.linie('M-34 -66H36', TI, 2); }); B('teppichrolle', k => { k.teil(oval(0, 0, 120, 12), KIR, { muster: 'rauten', mf: SENF, mg: 16, kante: 1.6 }); });
    }

    // ---------- building the world ----------
    /** action that calls fn(0..1 smoothed) for sek seconds */
    const lauf = (sek, fn) => { let t = 0; return new WW.leben.Aktion(null, dt => { t += dt; const q = Math.min(1, t / sek); fn(WW.weich(q)); return q >= 1; }, () => fn(1)); };
    /** a life that repeats: functions (f, w) => action, or seconds */
    const runde = (...s) => function* (f, w) { yield WW.z() * 4; while (true) { for (const a of s) { yield typeof a === 'function' ? a(f, w) : a; } if (w.nacht && f.o.muede) { f.miene = 'schlaf';
        yield f.tu('schlafen', WW.von(7, 12)); f.miene = f.o.mine || 'normal'; } } };
    /** walking on the ceiling: the figure stands on its head, so left and right are swapped */
    const kgeh = (f, x, o) => { const r = x > f.x ? -1 : 1; return [f.geh(x, f.y, o), function* () { yield .03; f.schau(r); }()]; };
    const FELD = (c, r) => [4760 + c * 114 - r * 14, 1652 + r * 53], BLUMEN = ['01', '11', '20', '21', '23', '30', '31', '32', '41', '42'];
    function bau(w) {
        w.ebene('himmel', .35, .28); w.ebene('fern', .5, .4); w.ebene('huegel', .72, .2); w.ebene('oben', .93, .03); w.ebene('haupt', 1); w.ebene('vorn', 1.1);
        const D = (id, b, x, y, o) => w.ding(id, b, x, y, o), K = (b, x, y, o) => w.deko(b, x, y, o), O = (id, b, x, y, o) => D(id, b, x, y, Object.assign({ ebene: 'oben' }, o)), V = (b, x, y,
            o) => D(null, b, x, y, Object.assign({ ebene: 'vorn' }, o)), zr = WW.zufall('streu'), st = w.wl = { boote: [], schacht: [], uhren: [] };
        // ----- sky -----
        D('sonne', 'sonnenuhrsonne', 3000, 520, { ebene: 'himmel', z: 1, tipp: function* (d) { w.ton('gaehn', d); yield d.reagier('pumpen'); } });
        for (const [b, x, y, v, s] of [['wo1', -600, 330, 5, 1.2], ['wo2', 900, 700, 7, 1], ['wo3', 2500, 240, 4, 1.1], ['wo1', 4300, 760, 6, .9], ['wo2', 5800, 360, 8, 1.2], ['wo3', 7000, 620, 5,
            1]]) { w.treibt(D(null, b, x, y, { ebene: 'himmel', s, z: 2, tipp: { art: 'dehnen', ton: 'wind', teile: 'tropfen', n: 7, teileO: { g: 300, v0: 20 } } }), -1800, 8400, v, 6); }
        [['sterne1', 500, 300], ['sterne2', 1500, 200], ['sterne3', 2500, 340], ['sterne1', 3400, 180], ['sterne2', 4300, 320], ['sterne3', 5200, 220], ['sterne1', 6100, 330], ['sterne2', 2900, 700],
            ['sterne3', 4000, 760]].forEach(([b, x, y], i) => K(b, x, y, { ebene: 'himmel', nur: 'nacht', z: 0, sp: i % 2 ? 1 : -1 }));
            for (const [b, x, y] of [['bildhase', 930, 250], ['bildtasse', 2330, 180], ['bildkrone', 3820, 330], ['bildhase', 6050, 210]]) { D(null, b, x, y,
            { ebene: 'fern', nur: 'nacht', z: 10, tipp: { art: 'pumpen', ton: 'funkel', teile: 'funke', n: 12 } }); }
        for (const [x, y] of [[1122, 1636], [2372, 1790], [4676, 1560], [5316, 1640], [5780, 1622], [6330, 1676]]) { D(null, 'tassenlaterne', x, y,
            { wiegen: .008, sp: x % 4 ? 1 : -1, tipp: { art: 'neigen', ton: 'schalter', licht: true } }); }
        // ----- far away: chess hills, giant pieces and cards -----
        w.boden('bodenfern', 960, { ebene: 'fern' }); const fy = x => 960 + w.bodenY('bodenfern', x) + 24;
            for (const [b, x, s, sp] of [['fernturm', -500, 1, 1], ['fernkarte2', 60, .9, 1], ['fernpferd', 700, 1.1, 1], ['fernlaeufer', 1500, 1, 1], ['fernkarte1', 2080, 1, -1], ['fernturm', 2900, 1.15,
            1], ['fernkarte3', 3420, .9, 1], ['fernpferd', 4100, 1, -1], ['fernlaeufer', 4800, 1.15, 1], ['fernkarte2', 5500, 1.1, 1], ['fernturm', 6100, .9, 1], ['fernkarte1', 6700, 1, 1], ['fernpferd',
            7300, 1.1, -1]]) { D(null, b, x, fy(x), { ebene: 'fern', s, sp, dreh: b.includes('karte') ? (x % 7 - 3) * .03 : 0, z: 900, tipp: b.includes('karte') ? { art: 'drehen',
            ton: 'papier' } : { art: 'neigen', ton: 'stein' } }); }
        // ----- middle distance: clipped trees, spoon mill, sugar towers -----
        w.boden('bodenhuegel', 1040, { ebene: 'huegel' }); const hy = x => 1040 + w.bodenY('bodenhuegel', x) + 14;
            [['formbaum2', -300], ['formbaum1', 60], ['zuckerturm', 420], ['formbaum3', 1000], ['formbaum4', 1230], ['tassenhaus', 1500], ['formbaum2', 2300], ['formbaum1', 2560], ['kellemuehle', 3560],
            ['formbaum3', 3300], ['formbaum4', 3780], ['zuckerturm', 4560], ['formbaum2', 4760], ['formbaum1', 5320], ['kirschbaum', 5640], ['formbaum3', 6400], ['formbaum4', 6660], ['formbaum2',
            6900]].forEach(([b, x], i) => { D(null, b, x, hy(x), { ebene: 'huegel', s: .92 + (i % 4) * .1, sp: i % 3 ? 1 : -1, wiegen: b.startsWith('form') ? .008 : 0,
            tipp: b === 'tassenhaus' ? { art: 'huepfen', ton: 'teller' } : b === 'zuckerturm' ? { art: 'zittern', ton: 'glas' } : { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen' } }); });
        const mf = D('muehle', 'kellefluegel', 3560, hy(3560) - 178, { ebene: 'huegel', z: 1400, tipp: function* (d) { w.ton('kurbel', d); st.muehle = 5; yield 1; } }); st.muehle = .4; st.mf = mf;
        for (let i = 0; i < 26; i++) { const x = -500 + i * 290 + zr.von(-60, 60); K(['buschblau', 'buschkir', 'farn1'][i % 3], x, hy(x) + 6, { ebene: 'huegel', s: zr.von(.8, 1.2) }); }
        // ----- the back path: hedges, tea hamlet -----
        w.boden('bodenoben', 1150, { ebene: 'oben' }); const oy = x => 1150 + w.bodenY('bodenoben', x);
        [['hecke', 620], ['farn1', 900], ['heckentor', 1080], ['hecke', 2420], ['tassenhaus', 2640], ['presse1', 2760], ['presse2', 3190], ['zuckerturm', 3290], ['heckentor', 3470], ['hecke', 3640],
            ['farn1', 3860], ['tassenhaus', 4060], ['presse1', 4230], ['farn2', 4410], ['hecke', 4560], ['presse2', 4470], ['hecke', 5560], ['formbaum1', 5480]].forEach(([b, x], i) => { O(null, b, x,
            oy(x) + 8, { s: b === 'tassenhaus' ? 1.15 : 1, z: 1150 + i * .1, wiegen: b.startsWith('pr') || b.startsWith('farn') ? .012 : 0, tipp: b === 'tassenhaus' ? { art: 'huepfen', ton: 'tuer',
            kommt: 'karotte', kommtH: .9 } : b === 'heckentor' ? { art: 'pumpen', ton: 'blatt', teile: 'herz' } : { art: 'schaukeln', ton: 'blatt', teile: b.startsWith('pr') ? 'bluetenblatt' : 'blattgruen' } }); });
        w.nebel(3900, 1180, 1500, 230, { ebene: 'oben', alpha: .4, farbe: '#cfeee6' }); w.nebel(1500, 1120, 1500, 200, { ebene: 'oben', alpha: .3 });
        // ----- main ground -----
        w.boden('bodenhaupt', 1500);
        for (const [b, x, y] of [['pfuetze', 1130, 1890], ['pfuetze', 3700, 1880], ['pfuetze', 5380, 1890], ['blumenteppich', 160, 1850], ['blumenteppich2', 900, 1770], ['blumenteppich', 4240, 1600],
            ['blumenteppich2', 4560, 1860], ['blumenteppich', 5120, 1590], ['blumenteppich2', 5660, 1640], ['blumenteppich', 6470, 1790], ['blumenteppich2', 5700, 1860], ['blumenteppich', 3640,
            1580]]) { K(b, x, y, { z: 1502 }); }
        leg(w, 'wegbau', 0, 0, { z: 1501 }); leg(w, 'wegpilz', 0, 0, { z: 1501 }); leg(w, 'wegschloss', 0, 0, { z: 1501 });
            for (const [x, y] of [[150, 1880], [1120, 1700], [3780, 1890], [4560, 1700], [6560, 1800]]) { D(null, 'maulwurfsloch', x, y, { tipp: { art: 'drehen', ton: 'quietsch', teile: 'staubwolke', n: 4 } }); }
        for (const [id, b, x, y, dx] of [['schwebinsel1', 'insel1', 720, 790, 16], ['schwebinsel2', 'insel2', 2600, 350, -20], ['schwebinsel3', 'insel1', 3240, 250, 18], ['schwebinsel4', 'insel2', 1130,
            260, 14]]) { w.wogt(D(id, b, x, y, { z: 900, tipp: { art: 'schweben', ton: 'wind', teile: 'blattgruen', teileO: { g: -40 } } }), dx, 12, 9 + (x % 4)); }
        // the slope behind: things on the way between here and there
        [['blumenteppich', 640, 1300], ['formbaum4', 590, 1420], ['presse1', 1180, 1290], ['blumenteppich2', 2440, 1290], ['farn2', 2430, 1400], ['blumenteppich', 3560, 1320], ['kirschbaum', 3510, 1480],
            ['presse2', 3620, 1450], ['heckentor', 3700, 1330], ['blumenteppich2', 4040, 1300], ['kellemuehle', 4236, 1450], ['farn1', 4250, 1320], ['blumenteppich', 4500, 1330], ['formbaum3', 4560,
            1480], ['farn2', 4460, 1240], ['blumenteppich2', 5560, 1290]].forEach(([b, x, y], i) => { O(null, b, x, y,
            { s: b.startsWith('form') || b === 'kellemuehle' || b === 'heckentor' || b === 'kirschbaum' ? .7 : .9, z: y, wiegen: b.startsWith('form') ? .008 : 0, tipp: { art: 'schaukeln',
            ton: b === 'kellemuehle' ? 'kurbel' : 'blatt', teile: 'bluetenblatt' } }); });
        w.figur('wanderer', 'kopfmann', 3480, 1230, { ebene: 'oben', haelt: 'schirm', haeltO: { s: .7 }, leben: runde(f => f.geh(3720, 1240), f => f.tu('staunen', 2), f => f.geh(3420, 1232), 2) });
            w.figur('wanderpferd', 'springer', 4470, 1400, { ebene: 'oben', s: .9, leben: runde(f => f.geh(4560, 1400), 2, f => f.geh(4420, 1396), f => f.ruf('normal'), 3) });
            w.figur('wanderkind', 'kopffrau', 640, 1250, { ebene: 'oben', leben: runde(f => f.geh(1120, 1240), f => f.tu('winken', 2), f => f.geh(600, 1246), 3) });

        // ============ rabbit hole and rabbit house ============
        leg(w, 'schacht', 0, 0, { z: 1400 }); D('lochschild', 'loch-schild', 52, 214, { z: 1401, tipp: { art: 'springen', ton: 'pfiff' } });
            D(null, 'buschkir', 440, 246, { z: 1401, tipp: { art: 'schaukeln', ton: 'blatt', kommt: 'karotte' } }); D(null, 'farn2', -20, 216, { z: 1401, wiegen: .02 });
            D(null, 'presse1', 408, 218, { z: 1400.500, s: .8, wiegen: .015 });
        const steigt = function* (d) { if (d.eilt) { return; } d.eilt = 5; w.ton(d.id === 'fallstuhl' ? 'quietsch' : 'wusch', d); d.funken('funke', 8); yield d.reagier('kreisel'); };
        for (const [id, b, y, x] of [['fallglas', 'marmelade', 1300, 236], ['fallstuhl', 'schachtstuhl', 1050, 250], ['fallbuch', 'schachtbuch', 800, 232], ['falllampe', 'nachttischlampe', 560, 246],
            ['fallglobus', 'globus', 330, 238], ['falltasse', 'tassetuerkis', 1450, 244]]) { const d = D(id, b, x, y, { z: 1410, s: 1, tipp: steigt }); st.schacht.push({ d, x, v: 24 + (y % 7) * 3, p: y }); }
        D('riesentuer', 'riesentuer', 34, 1522, { z: 1505, tipp: { art: 'zittern', ton: 'klopf', kommt: 'igelkugel', kommtH: .2, kommtX: 90 } });
            D('kleinetuer', 'kleinetuer', 468, 1530, { z: 1506, bild2: 'kleinetuer2', tipp: function* (d) { if (d.stand) { w.ton('gloeckchen', d); d.funken('bluetenblatt', 12);
            } else { w.ton('schloss', d); yield d.reagier('zittern'); } } });
        D('glastisch', 'glastisch', 420, 1668, { tipp: { art: 'zittern', ton: 'glas' } }); D('goldschluessel', 'goldschluessel', 404, 1546, { z: 1669, tipp: function* (d) { w.ton('metall', d);
            yield d.reagier('huepfen'); } });
        D(null, 'hocker', 250, 1612, { tipp: 'pumpen' }); D('kuchen', 'kuchen', 250, 1567, { z: 1613, tipp: { art: 'wachsen', ton: 'essen' } }); D(null, 'hocker', 560, 1726, { sp: -1, tipp: 'pumpen' });
            D('flaeschchen', 'flaeschchen', 560, 1681, { z: 1727, tipp: { art: 'ducken', ton: 'schluck' } });
        w.figur('alice', 'alice', 330, 1762, { haelt: 'lupe', haeltO: { s: .8, y: 6 }, stimme: 'kind', leben: runde(f => f.tu('staunen', 2), f => f.schau(-1).geh(200, 1772), f => f.tu('gruebeln', 3),
            f => f.denk('kleinetuer2', 2.4), f => f.geh(350, 1750), f => f.tu('zeigenhoch', 2), f => f.denk('goldschluessel', 2.2), 2), tipp: function* (f) { yield [f.ruf('freude'), f.wachs(f.gr * 1.35,
            .5)]; yield f.wachs(f.gr * .6, .5); yield [f.wachs(f.gr, .5), f.tu('tanzen', 1.6)]; } });
        D('kanwand', 'kanhaus', 830, 1504, { z: 1504, tipp: function* (d) { w.ton('kaninchen', d); yield d.reagier('dehnen'); } }); w.haus('kanhaus', 'kantuer', 'raum-kan', 830, 1502, { z: 1506 });
        D('familienbild', 'familienbild', 4, -92, { in: 'kanhaus', z: 2, tipp: { art: 'wachsen', ton: 'spieluhr' } });
            D('zuspaet', 'zuspaetzettel', 34, -152, { in: 'kanhaus', z: 2, tipp: { art: 'schaukeln', ton: 'papier' } });
            D('jacke', 'jackenstaender', -34, -14, { in: 'kanhaus', z: 3, s: .74, tipp: { art: 'drehen', ton: 'besen' } });
            D('handschuh', 'weisserhandschuh', -92, -106, { in: 'kanhaus', z: 3, s: .8, tipp: function* (d) { w.ton('klatschen', d); yield d.reagier('schaukeln'); } });
        w.figur('schnuppe', 'kaninchen', 18, -14, { in: 'kanhaus', z: 6, s: .72, tut: 'gruebeln', stimme: 'kind', hoehe: 1.25, leben: runde(f => f.geh(48, -14, { tempo: 120 }), f => f.denk('leereuhr', 2),
            f => f.tu('erschrecken', .8), f => f.geh(-16, -14, { tempo: 120 }), f => f.tu('gruebeln', 2)), tipp: function* (f) { yield [f.ruf('staunen'), f.tu('erschrecken', .7)];
            yield f.denk('zuspaetzettel', 2); yield f.tu('schuetteln', 1); } });
        w.quelle(980, 1064, 'dampf', { takt: 1.5, vy: -34, vx: 6, leben: 3.6, s: [.35, 1.1], wehen: 14 });
            D('hasenpost', 'hasenpost', 556, 1590, { tipp: function* (d) { w.ton('brief', d); d.funken('schnipsel', 5); yield d.reagier('dehnen');
            w.streue(556, 1510, 'brief', { n: 3, vy: -160, v0: 60, g: 130, leben: 2, s: [.7, .5], dreh: 2 }); w.ton('flattern', d); } });
        D(null, 'karottenbeet', 716, 1632, { tipp: { art: 'zittern', ton: 'blatt', kommt: 'karotte', kommtH: 1.3 } });
            D('ohrenzaun', 'ohrenzaun', 1000, 1586, { tipp: function* (d) { w.ton('klimper', d); yield d.reagier('dehnen'); } });
            D('gurken', 'gurkenkasten', 1010, 1690, { bild2: 'gurkenkasten2', tipp: { art: 'ruhig', ton: 'glas', wechsel: true } });
            D('schubkarre', 'schubkarre', 1050, 1800, { tipp: { art: 'rollen', ton: 'quietsch' } });
        D('leine', 'waescheleine', 770, 1846, { wiegen: 0, tipp: { art: 'schaukeln', ton: 'wind' } });
            D('taschentuch', 'taschentuch', 786, 1722, { z: 1847, wiegen: .05, tipp: { art: 'schaukeln', ton: 'wusch' } }); D(null, 'uhrleiter', 1050, 1512, { z: 1503, dreh: -.1, s: 1.15 });
        w.figur('bill', 'eidechse', 1046, 1340, { z: 1507, tut: 'staunen', hoehe: 1.3, leben: runde(f => f.tu('zeigenhoch', 2), f => f.denk('karotte', 2), 5) });
            w.figur('gartenmaus', 'mauskind', 690, 1690, { leben: runde(f => f.geh(610, 1690), f => f.tu('ziehen', 2), f => f.geh(800, 1694), f => f.tu('fegen', 2.4), f => f.denk('karotte', 1.6)),
            muede: true }); w.figur('lakai', 'froschlakai', 1020, 1562, { haelt: 'brief', leben: runde(f => f.geh(950, 1562), f => f.tu('verbeugen', 1.6), f => f.geh(1060, 1564), f => f.tu('klatschen', 1), 2) });
        D('kanbank', 'gartenbank', 640, 1534, { z: 1534, s: .82, tipp: { art: 'huepfen', ton: 'holz' } });
            w.figur('schnuppe2', 'kaninchen', 650, 1526, { z: 1535, tut: 'sitzen', stimme: 'kind', hoehe: 1.25, tipp: function* (f) { yield f.ruf('freude'); yield f.denk('herz', 2); } });
            w.hol('schnuppe2').weg = true; D('radgeschenk', 'rad-wunderland', 596, 1494, { z: 1535, s: .7, tipp: { art: 'drehen', ton: 'zahnrad', teile: 'funke' } }); w.hol('radgeschenk').weg = true;

        // ============ clock tree ============
        leg(w, 'huegel', 0, 0, { z: 1200 }); D('fels', 'fels', 1560, 1452, { z: 1201, bild2: 'fels2', tipp: function* (d) { w.ton('seufz', d); d.stand = 1; d.zeigeStand();
            for (const x of [1488, 1632]) { w.streue(x, 1370, 'tropfen', { n: 9, v0: 90, vy: -60, g: 300, leben: 1.2, s: [1, .6] }); } yield d.reagier('pumpen'); w.ton('kichern', d); yield 2.4;
            if (!w.nacht) { d.stand = 0; d.zeigeStand(); } } });
        for (const x of [1488, 1632]) { w.quelle(x, 1536, 'tropfen', { takt: .5, vy: -46, v0: 30, g: 240, leben: .8, s: [.8, .4], streu: 8, z: 1560 }); }
        for (const [b, x, y, z, s] of [['laub1', 1540, 700, 1190, 1.05], ['laub2', 2000, 700, 1191, 1.1], ['laub4', 1390, 780, 1192, 1], ['laub4', 2180, 800, 1193, 1.05], ['laub3', 1760, 500, 1194,
            1.15]]) { D(null, b, x, y, { z, s, wiegen: .006, tipp: { art: 'pumpen', ton: 'blatt', teile: 'blattgruen', n: 12 } }); }
        D(null, 'laub4', 1764, 722, { z: 1211.500, s: .62, wiegen: .01, tipp: { art: 'pumpen', ton: 'blatt', teile: 'blattgruen' } });
        D('uhrschaukel', 'uhrschaukel', 1452, 870, { z: 1195, wiegen: .2, tipp: function* (d) { w.ton('gong', d); d.funken('note', 5); yield d.reagier('schaukeln'); } });
            D('uhrenbaum', 'stamm', 1760, 1204, { z: 1210, tipp: function* (d) { w.ton('zahnrad', d); yield d.reagier('zittern'); for (const u of st.uhren) { u.reagier('schaukeln').los(); } w.ton('uhr', d); } });
        for (const [b, x, y, z, s] of [['laub2', 1590, 560, 1211, .9], ['laub1', 1950, 540, 1212, .92], ['laub4', 1770, 420, 1213, 1], ['laub4', 1420, 660, 1214, .8], ['laub3', 2130, 650, 1215,
            .7]]) { D(null, b, x, y, { z, s, sp: -1, wiegen: .008, tipp: { art: 'pumpen', ton: 'blatt', teile: 'uhrbluete', n: 5 } }); }
        // ripe clocks ring, let go and fall into the sky; a new one grows
        const reif = function* (d) { if (d.reift) { return; } d.reift = true; w.ton(d.o.klang || 'wecker', d); yield d.reagier('zittern'); d.funken('note', 6);
            if (d.id === 'uhrdrei') { yield d.reagier('schaukeln'); d.reift = false; return; } const x = d.x, y = d.y, s = d.s; w.ton('wusch', d); yield d.gleit(x + 30, y - 620, 1.6, { dreh: 2 }); d.x = x;
            d.y = y; d.dreh = 0; d.s = .1; yield 1; w.ton('plopp', d); yield d.wachs(s, 2.4); d.reift = false; };
        [['uhra', 'uhr-a', 1404, 850, 'wecker'], ['uhrb', 'uhr-b', 1560, 700, 'glocke'], ['uhrdrei', 'uhr-drei', 1906, 790, 'spieluhr'], ['uhrc', 'uhr-c', 1626, 800, 'gloeckchen'], ['uhrd', 'uhr-d', 2030,
            820, 'kuckuck'], ['uhre', 'uhr-e', 2110, 700, 'gong'], ['uhrf', 'uhr-f', 1360, 700, 'wecker'], ['uhrg', 'uhr-g', 1756, 560, 'glocke'], ['uhrh', 'uhr-h', 2228, 850, 'gloeckchen'], ['uhrg1',
            'uhr-gruen1', 1500, 590, 'plopp'], ['uhrg2', 'uhr-gruen2', 1890, 600, 'plopp'], ['uhrg3', 'uhr-gruen3', 2020, 560, 'plopp'], [null, 'uhrbluete', 1660, 470, 'funkel'], [null, 'uhrbluete', 2190,
            600, 'funkel'], [null, 'uhrbluete', 1870, 440, 'funkel']].forEach(([id, b, x, y, klang], i) => { st.uhren.push(D(id, b, x, y,
            { z: 1230 + i * .1, wiegen: .05, klang, tipp: b.includes('gruen') || b === 'uhrbluete' ? { art: 'schaukeln', ton: klang, teile: 'bluetenblatt', n: 4 } : reif })); });
        w.haus('uhrwerkstatt', 'baumtuer', 'raum-uhr', 1762, 1198, { z: 1216 }); w.figur('uhrendoktor', 'uhrendoktor', 34, -14, { in: 'uhrwerkstatt', z: 4, s: .62, tut: 'haemmern',
            leben: runde(f => f.tu('haemmern', 4), f => f.tu('gruebeln', 2), f => f.denk('oelkanne', 1.6)) });
            D('werkpendel', 'uhr-c', -46, -92, { in: 'uhrwerkstatt', z: 3, s: .5, wiegen: .3, tipp: { art: 'schaukeln', ton: 'uhr' } });
            D('oelkanne', 'oelkanne', 4, -52, { in: 'uhrwerkstatt', z: 5, s: .6, tipp: { art: 'kippen', ton: 'tropf', teile: 'tropfen' } });
        D('kuckuck', 'kuckuckhaus', 2060, 930, { z: 1218, wiegen: .04, tipp: function* (d) { w.ton('kuckuck', d); w.gast(d, 'federchen', { kommtH: 1.1, kommtTon: 'kuckuck' }); yield d.reagier('huepfen');
            } }); D('uhrkorb', 'uhrkorb', 1964, 1206, { z: 1222, tipp: { art: 'huepfen', ton: 'wecker', teile: 'note' } }); D('baumleiter', 'uhrleiter', 1590, 1206, { z: 1209, dreh: .13, s: 1.2 });
            D('giesskanne', 'giesskanne', 1380, 1214, { z: 1222, tipp: { art: 'kippen', ton: 'giessen', teile: 'tropfen', n: 10, teileO: { g: 300, v0: 60 } } });
        D('fahnemond', 'fahnemond', 2190, 1222, { z: 1221, nur: 'nacht', tipp: { art: 'neigen', ton: 'flattern' } });
            D('fahnetag', 'fahnetag', 2190, 1222, { z: 1221, nur: 'tag', tipp: { art: 'neigen', ton: 'schnarch', teile: 'zzz', n: 2 } }); D(null, 'farn1', 1290, 1262, { z: 1221, s: .8, wiegen: .01 });
            D(null, 'buschblau', 2080, 1204, { z: 1220, s: .7, tipp: { art: 'schaukeln', ton: 'blatt', kommt: 'uhr-gruen2', kommtH: 1.1 } });
        w.figur('greif', 'greif', 1420, 1212, { z: 1223, muede: true, leben: runde(f => f.geh(1500, 1212), f => f.tu('schnueffeln', 2), f => f.geh(1380, 1216), f => f.tu('strecken', 2),
            f => f.denk('uhr-b', 1.8)), stimme: 'eule', hoehe: 1.2 }); w.figur('zeit', 'zeit', 1880, 1218, { z: 1224, nur: 'nacht', tut: 'zaubern', haelt: 'zeittropfen', leben: runde(f => f.geh(1980,
            1220), f => f.tu('zaubern', 3), f => f.geh(1840, 1218), f => f.tu('zeigenhoch', 2.6), f => f.denk('drei', 2.6)), tipp: function* (f) { yield [f.ruf('normal'), f.tu('verbeugen', 1.6)];
            yield f.denk('drei', 2.4); } });
        w.figur('leiterkarte', 'kartemond', 1650, 1218, { z: 1225, haelt: 'giesskanne', haeltO: { s: .5 }, leben: runde(f => f.geh(1580, 1220), f => f.tu('zeigenhoch', 2), f => f.geh(1690, 1222),
            f => f.tu('ruehren', 2)), muede: true }); for (const [i, x, y] of [[1, 1700, 652], [2, 2100, 560]]) { w.figur('uhrvogel' + i, 'uhrenvogel', x, y,
            { z: 1240, sp: i === 2 ? -1 : 1, leben: runde(f => f.tu('picken', 2), 2, f => f.ruf('freude'), f => f.huepf(16, 2), 3), muede: true }); }

        // ============ pool of tears ============
        leg(w, 'wasser', 0, 0, { z: 1545 }); for (const [b, x, y, dx] of [['welle1', 1480, 1632, 30], ['welle2', 2020, 1650, -26], ['welle2', 1520, 1716, 26], ['welle1', 2030, 1734, -30], ['welle1', 1580,
            1800, 28], ['welle2', 2060, 1806, -24], ['welle2', 1700, 1866, 24]]) { w.wogt(K(b, x, y, { z: y + 6 }), dx, 4, 5 + (x % 3)); }
        const boot = (id, b, x, y, wer, typ, o) => { const d = D(id, b, x, y, Object.assign({ z: y, tipp: function* (q) { w.ton('trompete', q);
            w.streue(q.x, q.y, 'tropfen', { n: 10, v0: 110, vy: -60, g: 300, leben: 1, s: [1, .6] }); yield q.reagier('schaukeln');
            } }, o)), f = wer ? w.figur(wer, typ, x, y - 30, { z: y - 1, tut: 'winken', tipp: function* (g) { yield [g.ruf('freude'), g.tu('jubeln', 1.6)]; } }) : null;
            const q = { d, f, x, y, p: x * .01, h: 30, dx: 0 }; st.boote.push(q); return q; };
        Object.assign(boot('boottasse', 'boot-tasse', 1450, 1700, 'kapitaen', 'kapitaenin'), { h: 40 });
            Object.assign(boot('bootpapier', 'boot-papier', 1330, 1776, 'maus2', 'matrose', { }), { h: 18, dx: 18 });
            Object.assign(boot('bootnuss', 'boot-nuss', 1480, 1836, 'maus3', 'mauskind', { bild2: 'boot-nuss2' }), { h: 18, dx: -20 });
            Object.assign(boot('bootschirm', 'boot-schirm', 1590, 1640, 'maus4', 'matrose'), { h: 14, dx: 22 }); boot('bootkelle', 'boot-kelle', 2170, 1838, null); w.hol('maus3').bleib('gruebeln');
        D('boje', 'boje', 1820, 1678, { z: 1679, wiegen: .05, tipp: { art: 'schaukeln', ton: 'glocke' } });
            D('zielband', 'zielband', 2200, 1690, { z: 1660, tipp: { art: 'dehnen', ton: 'jubel', teile: 'konfetti-gelb', n: 12 } });
            D('steg', 'steg', 1246, 1672, { z: 1648, s: .82, tipp: { art: 'zittern', ton: 'knarz' } });
            D('startglocke', 'startglocke', 1166, 1770, { z: 1771, tipp: function* (d) { w.ton('glocke', d); d.funken('note', 6); yield d.reagier('schaukeln'); } });
            D('traenenfels', 'traenenfels', 2052, 1604, { z: 1604, s: .9, tipp: { art: 'ruhig', ton: 'stein' } });
        w.figur('schildkroete', 'schildkroete', 2056, 1548, { z: 1605, mine: 'schlaf', tut: 'gruebeln', stimme: 'alt', leben: runde(f => f.tu('schuetteln', 1.6), f => f.ruf('schlaf'), f => f.tu('floeten',
            3), 2), tipp: function* (f) { f.miene = 'staunen'; w.streue(f.x + 14, f.y - 110, 'tropfen', { n: 14, v0: 110, vy: -60, g: 280, leben: 1.2, s: [1, .6] });
            yield [f.ruf('schlaf'), f.tu('schuetteln', 1)]; f.miene = 'freude'; yield f.tu('tanzen', 2); f.miene = 'schlaf'; } });
        w.figur('dodo', 'dodo', 1262, 1656, { z: 1652, haelt: 'fahne', haeltO: { s: .7, x: 14, y: -4, dreh: .2 }, stimme: 'alt', leben: runde(f => f.tu('nicken', 2), 2, f => f.ruf('normal'),
            f => f.huepf(14, 1), 3) }); for (const [x, y, s] of [[1400, 1868, 1], [1930, 1612, .9], [2240, 1770, 1]]) { D(null, 'seerose', x, y,
            { s, z: y, tipp: { art: 'drehen', ton: 'plopp', kommt: 'tropfen', kommtS: 2 } }); } D('flaschenpost', 'flaschenpost', 1640, 1846, { z: 1846, wiegen: .14,
            tipp: { art: 'kreisel', ton: 'korken', teile: 'schnipsel' } });
        [[1700, 1640], [1960, 1700], [1580, 1756], [2090, 1772]].forEach(([x, y], i) => { const d = D(null, 'seelicht', x, y,
            { z: y, nur: 'nacht', tipp: { art: 'schaukeln', ton: 'gloeckchen', teile: 'funke' } }); w.wogt(d, 40 - i * 6, 4, 9 + i); });
        for (const [x, y, s] of [[1206, 1880, 1], [2330, 1640, .9], [2296, 1876, 1.1], [1196, 1590, .7]]) { D(null, 'schilfe', x, y,
            { s, wiegen: .02, tipp: { art: 'schaukeln', ton: 'blatt', kommt: 'fischbild', kommtH: .5 } });
            } D('regattabude', 'regattabude', 1128, 1574, { z: 1540, tipp: { art: 'huepfen', ton: 'kasse', teile: 'muenze' } });
            D(null, 'faehre', 1160, 1500, { z: 1546, tipp: { art: 'wackeln', ton: 'flattern' } });
            w.figur('budenmaus', 'mauskind', 1118, 1538, { z: 1539, tut: 'winken', leben: runde(f => f.tu('winken', 3), f => f.tu('essen', 3), f => f.denk('torte', 1.6)) });
            for (const [i, t, x, y] of [[1, 'fischrot', 1700, 1772], [2, 'fischblau', 1900, 1850]]) { const f = w.figur('fisch' + i, t, x, y, { z: y - 40, leben: function* (q) { yield i * 2;
            while (true) { yield q.geh(x - 160, y); w.streue(q.x, y - 12, 'tropfen', { n: 5, v0: 60, vy: -80, g: 300, leben: .7, s: [.8, .5] }); yield lauf(1.1, a => { q.a.y = -Math.sin(a * PI) * 74; });
            w.ton('platsch', q); yield q.geh(x + 160, y); yield 1.5; } } }); }

        // ============ the endless tea party ============
        for (const [b, x] of [['tassenturm', 2496]]) { D('tassenturm', b, x, 1518, { z: 1518, s: 1.05, tipp: function* (d) { w.ton('teller', d); yield d.reagier('zittern'); w.ton('glas', d);
            yield d.reagier('dehnen'); } }); }
        const q = 1.08, KX = 2960, KY = 1518; D('henkel', 'kannenhenkel', KX + 200 * q, KY, { z: 1514, s: q, tipp: { art: 'schaukeln', ton: 'knarz' } });
            D('tuelle', 'kannentuelle', KX - 224 * q, KY, { z: 1515, s: q, tipp: function* (d) { w.ton('giessen', d); yield d.reagier('neigen'); for (let i = 0; i < 6;
            i++) { w.streue(KX - 372 * q, KY - 290, 'tropfen', { n: 4, vx: -60, vy: -30, v0: 18, g: 420, leben: 1.1, s: [1.2, .8], farbe: '#c97a4a' }); yield .18; } w.ton('schluck', d); } });
        D('kanne', 'kannenbauch', KX, KY, { z: 1516, s: q, tipp: function* (d) { w.ton('gong', d); yield d.reagier('dehnen'); } });
            D('deckel', 'kannendeckel', KX, KY - 402 * q, { z: 1517, s: q, tipp: function* (d) { if (d.auf2) { return; } d.auf2 = true; const y = d.y; w.ton('dampf', d);
            w.streue(KX, y, 'dampf', { n: 12, v0: 70, vy: -80, leben: 2, s: [.7, 1.6], streu: 80, streuy: 10 }); yield d.gleit(KX + 16, y - 74, .4, { dreh: .16 }); w.ton('pfiff', d); yield .7;
            yield d.gleit(KX, y, .35, { dreh: -.16 }); w.ton('teller', d); yield d.reagier('ducken'); d.auf2 = false; } });
        w.haus('kannenhaus', 'kannentuer', 'raum-kanne', KX, KY - 4, { z: 1519, s: q }); w.figur('teemaus', 'mauskind', -16, -141, { in: 'kannenhaus', z: 5, tut: 'liegen', mine: 'schlaf',
            tipp: function* (f) { w.ton('gaehn', f); f.miene = 'staunen'; yield f.tu('strecken', 1); f.miene = 'schlaf'; } });
            w.figur('teetante', 'koechin', 2, -14, { in: 'kannenhaus', z: 6, s: .56, haelt: 'pfeffer', leben: runde(f => f.geh(-34, -14, { tempo: 40 }), f => f.tu('ruehren', 3), f => f.geh(30, -14,
            { tempo: 40 }), f => f.tu('zeigen', 1.6)) }); D('hausbuch', 'schachtbuch', 50, -56, { in: 'kannenhaus', z: 7, s: .5, tipp: { art: 'blaettern', ton: 'blaettern' } });
            D('hausuhr', 'uhr-g', -20, -212, { in: 'kannenhaus', z: 4, s: .62, tipp: { art: 'zittern', ton: 'wecker' } });
        w.quelle(KX - 380 * q, KY - 318, 'dampf', { takt: .9, vy: -36, vx: -10, leben: 3.4, s: [.4, 1.3], wehen: 16, z: 1600 });
            w.quelle(KX + 6, KY - 620, 'dampf', { takt: 1.7, vy: -30, leben: 3.4, s: [.35, 1.1], wehen: 14, z: 1600 });
        D('kuchenhaus', 'kuchenhaus', 3400, 1520, { z: 1516, tipp: function* (d) { w.ton('essen', d); d.funken('schnipsel', 14); yield d.reagier('ducken');
            for (const k of ['kerze1', 'kerze2']) { w.hol(k).reagier('huepfen').los(); } } }); for (const [i, x] of [[1, 3368], [2, 3432]]) { D('kerze' + i, 'kuchenkerze', x, 1268,
            { z: 1515, tipp: function* (d) { w.ton('feuer', d); d.lichtAn(d.lampeAn === false); d.funken(d.lampeAn === false ? 'rauch' : 'gluehfunke', 6); yield d.reagier('wackeln'); } }); }
        leg(w, 'decke', 0, 0, { z: 1503 }); for (const [x, y, s, z] of [[3166, 1262, .92, 1530], [2350, 1440, .46, 1613]]) { D(null, 'beutelkette', x, y,
            { z, s, tipp: { art: 'wackeln', ton: 'klimper' } }); } D('stehlampe', 'stehlampe', 3590, 1560, { tipp: { art: 'neigen', ton: 'schalter', licht: true } });
            D('wegweiser', 'wegweiser', 2404, 1612, { tipp: function* (d) { w.ton('kurbel', d); yield d.reagier('drehen'); yield d.reagier('drehen'); } });
        // people and seats behind the table
        D('thron', 'thronsessel', 2672, 1664, { tipp: { art: 'huepfen', ton: 'tusch' } }); D('wanne', 'badewanne', 3440, 1672, { tipp: function* (d) { w.ton('blubb', d);
            w.streue(d.x, d.y - 70, 'seifenblase', { n: 14, v0: 40, vy: -50, g: -20, leben: 3, s: [.6, 1.3], streu: 46, streuy: 6 }); yield d.reagier('schaukeln'); } });
            D('hochstuhl', 'hochstuhl', 3228, 1670, { tipp: { art: 'zittern', ton: 'holz' } });
        w.figur('hutmacher', 'hutmacher', 2752, 1672, { stimme: 'mann', haelt: 'tassegelb', haeltO: { s: .8 }, leben: runde(f => f.tu('trinken', 3), f => f.ruf('freude'), f => f.tu('winken', 1.6),
            f => f.denk('teekanne', 2), 2) }); w.figur('maerzhase', 'maerzhase', 3108, 1676, { stimme: 'kind', hoehe: .9, haelt: 'karotte', haeltO: { s: .6, y: 10 }, leben: runde(f => f.tu('klatschen',
            1.4), f => f.tu('essen', 2.6), f => f.huepf(22, 2), f => f.denk('torte', 2), 2) }); w.figur('zwilling1', 'zwilling', 3438, 1656, { z: 1671, tut: 'jubeln', leben: runde(f => f.tu('jubeln', 2),
            f => f.tu('winken', 2), 2) }); w.figur('herrzeitung', 'zeitungsmann', 2584, 1666, { haelt: 'zeitung', haeltO: { s: .9 }, tut: 'lesen', leben: runde(f => f.tu('lesen', 6), f => f.ruf('normal'),
            f => f.tu('nicken', 1.4)) });
        w.figur('hasel', 'haselmaus', 2912, 1652, { z: 1741, tut: 'steh' }); w.hol('hasel').weg = true;
        for (const [b, x] of [['tafel1', 2758], ['tafel2', 3262]]) { D(b, b, x, 1748, { z: 1740, tipp: function* (d) { w.ton('teller', d); yield d.reagier('dehnen');
            for (const e of st.tafel) { if (Math.abs(e.x - d.x) < 270 && !e.r) { e.reagier('huepfen').los(); } } } }); }
        // what stands on the table
        const tz = 1742, T0 = (id, b, x, y, t) => { const d = D(id, b, x, y, { z: tz, tipp: t }); (st.tafel = st.tafel || []).push(d); return d; }, ping = (h) => function* (d) { w.ton('glas', d);
            d.funken('note', 3); yield d.reagier('dehnen'); };
        T0('tassenleiter', 'tassenleiter', 2540, 1655, { art: 'zittern', ton: 'teller' }); T0('tassetuerkis', 'tassetuerkis', 2628, 1650, ping()); T0('tassegelb', 'tassegelb', 2700, 1645, ping());
            T0('tassekirsch', 'tassekirsch', 2762, 1644, ping()); T0('zuckerdose', 'zuckerdose', 2856, 1648, { art: 'huepfen', ton: 'klick', wechsel: true }); w.hol('zuckerdose').o.bild2 = 'zuckerdose2';
            w.hol('zuckerdose').setzeBild('zuckerdose', 'zuckerdose2');
        T0('teekanne', 'teekanne', 2960, 1656, function* (d) { w.ton('schnarch', d); d.funken('zzz', 3, { g: -40, v0: 20 }); yield d.reagier('pumpen'); });
            T0('torte', 'torte', 3062, 1658, { art: 'ducken', ton: 'essen', teile: 'schnipsel' }); T0('tassedreh', 'tassedreh', 3146, 1656, function* (d) { w.ton('plopp', d);
            w.streue(d.x, d.y - 30, 'tropfen', { n: 12, vy: -170, v0: 50, g: -40, leben: 1.4, s: [1, .5], farbe: '#c97a4a' }); yield d.reagier('kreisel'); });
            T0('milchkuh', 'milchkuh', 3222, 1650, { art: 'huepfen', ton: 'schaf', teile: 'tropfen' }); T0('etagere', 'etagere', 3316, 1646, { art: 'drehen', ton: 'klimper' });
            T0('halbetasse', 'halbetasse', 3392, 1646, { art: 'kippen', ton: 'glas' }); T0('teekanne2', 'teekanne2', 3472, 1650, { art: 'kippen', ton: 'giessen', teile: 'tropfen' });
        [[2650, 1540], [2745, 1510], [2905, 1530], [3040, 1500], [3190, 1530], [3370, 1545]].forEach(([x, y], i) => { const d = D(null, 'schwebekerze', x, y,
            { z: 1745, nur: 'nacht', tipp: { art: 'kreisel', ton: 'feuer', teile: 'gluehfunke' } }); w.wogt(d, 8, 14, 5 + i * .7); });
        // in front of the table
        D(null, 'hocker', 2478, 1836, { s: 1.1, tipp: 'pumpen' }); D('federkissen', 'federkissen', 2478, 1790, { z: 1837, tipp: function* (d) { w.ton('feder', d);
            d.funken('federchen', 14, { g: 30, wehen: 30, leben: 3 }); yield d.reagier('ducken'); } });
            D('riesenfeder', 'riesenfeder', 2516, 1782, { z: 1838, wiegen: .06, tipp: { art: 'schweben', ton: 'feder' } });
            D('notenblatt', 'notenblatt', 2836, 1868, { tipp: { art: 'neigen', ton: 'floete', teile: 'note' } }); D(null, 'tassehenkel', 3140, 1846, { tipp: { art: 'drehen', ton: 'teller' } });
            D('silberkelle', 'silberkelle', 3126, 1804, { z: 1847, tipp: { art: 'huepfen', ton: 'metall' } }); D('servierwagen', 'servierwagen', 3506, 1862, { tipp: { art: 'rollen', ton: 'quietsch' } });
        D('hutschachtel', 'hutschachtel', 3310, 1872, { s: 1.12, bild2: 'hutschachtel2', tipp: { art: 'zittern', ton: 'holz' } }); K('radpunkte', 3310, 1872 - 58, { z: 1873 }).geist = true; for (let i = 0;
            i < 4; i++) { const off = [0, 1, 3, 2][i]; D('rad' + (i + 1), 'rad0', 3268 + i * 28, 1861, { z: 1874 + i * .1, ton: 'klick', tipp: { art: 'huepfen', ton: 'klick' } });
            w.drehbar('rad' + (i + 1), 4, (d, n) => { d.setzeBild('rad' + (n + off) % 4); }); } D('schreibfeder', 'schreibfeder', 3334, 1786, { z: 1871, tipp: { art: 'schweben', ton: 'feder' } });
            w.hol('schreibfeder').weg = true;
        D('schreibpult', 'schreibpult', 3640, 1700, { tipp: { art: 'zittern', ton: 'stempel' } });
            w.figur('rabe', 'rabe', 3622, 1610, { z: 1701, stimme: 'vogel', hoehe: .8, leben: runde(f => f.tu('picken', 2), f => f.ruf('normal'), f => f.denk('schreibfeder', 2.4), 3) });
            w.figur('postschnecke', 'schnecke', 3040, 1890, { tempo: 26, leben: runde(f => f.geh(2940, 1892), f => f.ruf('freude'), f => f.geh(3080, 1890), 2) });
            w.figur('ferkel1', 'ferkel', 2560, 1884, { leben: runde(f => f.geh(2420, 1880), f => f.tu('schnueffeln', 2), f => f.geh(2640, 1888), f => f.tu('wedeln', 1.4)), muede: true });
        for (const [i, x, y] of [[1, 2660, 1230], [2, 3240, 1180], [3, 2420, 1120]]) { w.figur('brot' + i, 'brotfalter', x, y,
            { z: 1700, nur: 'tag', tempo: 60, leben: function* (f) { while (true) { yield f.flieg(x + WW.von(-150, 150), y + WW.von(-90, 110), { gangart: 'flattern', tempo: 60 }); yield WW.von(.3, 1.6);
            } } }); w.figur('teefl' + i, 'teefledermaus', x, y, { z: 1700, nur: 'nacht', leben: function* (f) { while (true) { yield f.flieg(x + WW.von(-200, 200), y + WW.von(-110, 110),
            { gangart: 'flattern', tempo: 80 }); yield WW.von(.2, 1); } } }); }

        // ============ mushroom wood ============
        D(null, 'riesenstiel3', 4120, 1508, { z: 1497, s: 1.25, tipp: { art: 'dehnen', ton: 'plopp' } });
            D('hutgelb', 'riesenhut3', 4120, 1508 - 280, { z: 1498, s: 1.15, tipp: { art: 'pumpen', ton: 'plopp', teile: 'staubwolke' } });
            D(null, 'riesenstiel2', 4352, 1518, { z: 1512, tipp: { art: 'dehnen', ton: 'tuer' } });
            D('huttuerkis', 'riesenhut2', 4352, 1146, { z: 1513, tipp: { art: 'pumpen', ton: 'plopp', teile: 'staubwolke' } });
            D(null, 'riesenstiel1', 3900, 1524, { z: 1520, tipp: { art: 'dehnen', ton: 'knarz' } }); D('hutrot', 'riesenhut1', 3900, 1040, { z: 1521, tipp: function* (d) { w.ton('trommel', d);
            yield d.reagier('pumpen'); d.funken('staubwolke', 10); } });
        w.haus('pilzhaus', 'pilztuer', 'raum-pilz', 3902, 1522, { z: 1526 }); w.figur('nachtmaus1', 'mauskind', -46, -152, { in: 'pilzhaus', z: 5, s: .8, tut: 'winken' });
            w.figur('nachtmaus2', 'matrose', 14, -14, { in: 'pilzhaus', z: 7, s: .86, haelt: 'stricken', leben: runde(f => f.geh(-10, -14, { tempo: 30 }), f => f.tu('ruehren', 3), f => f.geh(30, -14,
            { tempo: 30 }), 2) }); D('hausstiefel', 'stiefelhaengend', 62, -206, { in: 'pilzhaus', z: 4, s: .7, wiegen: .1, tipp: { art: 'schaukeln', ton: 'gloeckchen' } });
        D('raupenpilz', 'raupenpilz', 4132, 1716, { tipp: { art: 'pumpen', ton: 'plopp' } }); D('raupenfluegel', 'raupenfluegel', 4126, 1486, { z: 1716.500, tipp: { art: 'klappen', ton: 'flattern' } });
            w.hol('raupenfluegel').weg = true; w.figur('raupe', 'raupe', 4136, 1526, { z: 1717, haelt: 'pfeifchen', haeltO: { x: 6, y: 2, dreh: -.4 }, stimme: 'alt', leben: runde(f => f.tu('trinken', 3),
            f => f.denk('traumfalter', 2.6), f => f.tu('nicken', 1.6), 2), tipp: function* (f) { yield f.ruf('normal'); for (let i = 0; i < 7;
            i++) { w.streue(f.x + 54, f.y - 70, 'seifenblase', { n: 2, vx: 30, vy: -30, v0: 16, g: -12, leben: 3.4, s: [.6, 1.7], wehen: 14 }); w.ton('blubb', f); yield .24; } } });
            D('seifenschale', 'seifenschale', 4030, 1552, { z: 1718, s: .8, tipp: { art: 'schaukeln', ton: 'blubb', teile: 'seifenblase' } });
        w.quelle(4196, 1448, 'seifenblase', { takt: .8, vx: 14, vy: -26, leben: 5, s: [.4, 1.4], wehen: 20, g: -3 });
        const pingel = i => function* (d) { w.ton('funkel', d); d.funken('funke', 8); yield d.reagier('dehnen'); const n = ['leucht1', 'leucht2', 'leucht3', 'leucht4'][(i + 1) % 4], e = w.hol(n);
            w.ton('gloeckchen', e); e.funken('funke', 6); yield e.reagier('dehnen'); }; for (const [i, x, y, s, sp] of [[0, 3700, 1602, 1, 1], [1, 4480, 1572, 1.1, -1], [2, 4250, 1880, .9, 1], [3, 3990,
            1640, .8, -1]]) { D('leucht' + (i + 1), 'leuchtpilze', x, y, { s, sp, tipp: pingel(i) }); }
        D('hutpilze', 'hutpilze', 3770, 1784, { tipp: { art: 'huepfen', ton: 'tusch', kommt: 'weisserhandschuh', kommtH: 1.1 } });
            for (const [x, y, sp] of [[3772, 1610, 1], [4296, 1640, -1], [4560, 1770, -1]]) { D(null, 'farnlaterne', x, y, { sp, wiegen: .012, tipp: { art: 'schaukeln', ton: 'schalter', licht: true } });
            } D('spinnennetz', 'spinnennetz', 4246, 1240, { z: 1511, tipp: { art: 'zittern', ton: 'harfe' } });
            D('spinne', 'spinne', 4262, 1230, { z: 1514, wiegen: .06, tipp: function* (d) { if (d.runter) { return; } d.runter = true; const y = d.y; w.ton('rutsch', d); yield d.gleit(d.x, y + 120, .6);
            d.funken('herz', 4); yield 1.2; yield d.gleit(d.x, y, 1.4); d.runter = false; } });
        D('teeblatthaus', 'teeblatthaus', 3700, 1520, { z: 1519, tipp: { art: 'huepfen', ton: 'klopf', kommt: 'karotte', kommtH: 1.1 } });
            D('steckbrief', 'steckbrief', 4030, 1800, { tipp: { art: 'neigen', ton: 'katze' } }); D('fahneblatt', 'fahneblatt', 4500, 1530, { z: 1515, tipp: { art: 'neigen', ton: 'flattern' } });
            D('wollkorb', 'wollkorb', 4240, 1780, { tipp: { art: 'huepfen', ton: 'wolle' } }); D('schere', 'schere', 4330, 1800, { tipp: { art: 'klappen', ton: 'schere' } });
            D('schnuerstiefel', 'schnuerstiefel', 3870, 1850, { tipp: { art: 'huepfen', ton: 'stampf', kommt: 'karotte', kommtH: 1.3 } });
        for (const [id, x, y, t, s] of [['chor1', 4412, 1716, 'rosenfrau', 1], ['chor2', 4470, 1700, 'tulpenmann', 1.06], ['chor3', 4520, 1722, 'margerite', 1], ['chor4', 4376, 1738, 'glockenblume',
            .9]]) { w.figur(id, t, x, y, { s, tut: 'schunkeln', muede: true, leben: runde(f => f.tu('schunkeln', 3), f => f.tu('nicken', 2), 2) }); }
        w.figur('schneckekind', 'schnecke', 3650, 1650, { s: .7, tempo: 20, leben: runde(f => f.geh(3780, 1654), 2, f => f.geh(3640, 1650), 3) });
            w.figur('pilzmaus', 'mauskind', 3960, 1772, { leben: runde(f => f.geh(3860, 1760), f => f.tu('zeigenhoch', 2), f => f.geh(3980, 1776), f => f.denk('traumfalter', 2)), muede: true });
            w.figur('igel1', 'igel', 3600, 1790, { leben: runde(f => f.geh(3720, 1794), f => f.tu('schnueffeln', 2), f => f.geh(3590, 1786), 2) });
        for (let i = 0; i < 6; i++) { const x = 3680 + i * 150, y = 1360 + (i % 3) * 90; w.figur('licht' + i, 'lichtfalter', x, y, { z: 1810, nur: 'nacht',
            leben: function* (f) { while (true) { yield f.flieg(x + WW.von(-130, 130), y + WW.von(-120, 120), { gangart: 'flattern', tempo: 44 }); yield WW.von(.4, 2); } } }); }
        // the cat in pieces
        const stueck = { art: 'schaukeln', ton: 'schnurr' }; D('katzenschwanz', 'katzenschwanz', 3640, 1262, { ebene: 'oben', z: 1160, tipp: stueck, wiegen: .12 });
            D('katzenohren', 'katzenohren', 3590, 1362, { z: 1561, tipp: { art: 'ducken', ton: 'schnurr' } });
            D('katzenpfote', 'katzenpfote', 2098, 1212, { z: 1219, tipp: { art: 'huepfen', ton: 'katze' } });
            D('grinsen', 'grinsen', 4352, 862, { z: 1530, nur: 'nacht', s: 1.2, tipp: { art: 'wachsen', ton: 'kichern' } });
        w.figur('katze', 'grinsekatze', 4352, 906, { z: 1529, stimme: 'katze', leben: runde(f => f.tu('putzen', 3), f => f.ruf('freude'), 3), tipp: function* (f) { w.ton('schnurr', f);
            yield lauf(.8, a => { f.alpha = 1 - a * .85; }); w.ton('kichern', f); yield .8; yield lauf(.6, a => { f.alpha = .15 + a * .85; }); yield f.tu('wedeln', 1); } }); w.hol('katze').weg = true;
        w.nebel(4000, 1560, 1300, 190, { alpha: .45, farbe: '#bff0e6', nur: 'nacht' });
        D('schwebetasse1', 'fliegtasse', 3640, 1010, { z: 1540, tipp: { art: 'kreisel', ton: 'flattern', teile: 'tropfen' } }); w.wogt(w.hol('schwebetasse1'), 50, 24, 9);

        // ============ upside-down stairs ============
        leg(w, 'arkade', 0, 0, { z: 1500.500 });
        // doors know each other: open one and somebody looks out of the next one
        const TUER = ['tuerriesig', 'tuerrund', 'tuermini', 'tuereck', 'tuerspitz'], auftun = i => function* (d) { if (d.stand) { w.ton('tuerzu', d); yield d.stell(0); return; } w.ton('tuer', d);
            yield d.stell(1); d.funken(['blattgruen', 'stern', 'funke', 'staubwolke', 'bluetenblatt'][i], 10); yield .5; const e = w.hol(TUER[(i + 2) % 5]); if (!e.stand) { w.ton('tuer', e);
            yield e.stell(1); w.ton('kichern', e); yield e.reagier('zittern'); yield 1.6; yield e.stell(0); } yield 2; if (d.stand) { w.ton('tuerzu', d); yield d.stell(0); } };
        TUER.forEach((n, i) => D(n, n, 4700 + i * 182, 1530, { z: 1502, bild2: n + '2', tipp: auftun(i) }));
        for (const x of [4791, 4973, 5155, 5337]) { D(null, 'wandlampe', x, 1412, { z: 1502, tipp: { art: 'dehnen', ton: 'schalter', licht: true } }); }
        K('saeule', 4600, 1240, { z: 1498 }); K('saeulekrumm', 4756, 1240, { z: 1498 }); K('saeule', 5250, 1240, { z: 1498 }); K('saeulekrumm', 5410, 1240, { z: 1498 });
            K('saeule', 5530, 1240, { z: 1498, s: .98 }); D('treppeB', 'treppeB', 5046, 1226, { z: 1499.500, tipp: { art: 'dehnen', ton: 'klimper' } });
            D('treppeC', 'treppeC', 4830, 988, { z: 1496, tipp: { art: 'dehnen', ton: 'klimper' } }); D('podest1', 'podest1', 4680, 1010, { z: 1497, s: 1.04, tipp: { art: 'ruhig', ton: 'holz' } });
            D('podest2', 'podest2', 5402, 1010, { z: 1497, s: 1.04, tipp: { art: 'ruhig', ton: 'holz' } }); D('podest3', 'podest3', 5150, 748, { z: 1494, tipp: { art: 'ruhig', ton: 'holz' } });
        D('verkehrtdach', 'verkehrtdach', 5402, 878, { z: 1498, tipp: { art: 'zittern', ton: 'stein' } }); D('verkehrtwand', 'verkehrthaus', 5402, 880, { z: 1499, tipp: { art: 'neigen', ton: 'knarz' } });
            w.haus('verkehrthaus', 'verkehrttuer', 'raum-verkehrt', 5402, 868, { z: 1500 }); D('verkehrtlampe', 'nachttischlampe', -20, -40, { in: 'verkehrthaus', z: 3, s: .8,
            tipp: { art: 'huepfen', ton: 'schalter', licht: true } });
        const koepfe = f => { f.kasten = function () { const s = this.gesamtS() / this.gr * this.gr, x = this.weltX(), y = this.weltY(); return [x - 34 * s, y - 2, x + 34 * s, y + 150 * s]; }; return f;
            }, kopftipp = function* (f) { yield [f.ruf('freude'), f.tu('winken', 1.5)]; yield f.tu('klatschen', 1); };
        koepfe(w.figur('zimmerkopf', 'zwilling', -8, -192, { in: 'verkehrthaus', z: 6, s: .66, dreh: PI, tut: 'tanzen', tipp: kopftipp }));
            koepfe(w.figur('zimmermaus', 'kapitaenin', 50, -192, { in: 'verkehrthaus', z: 7, s: .9, dreh: PI, tut: 'trinken', tipp: kopftipp }));
            D('schwebebuch', 'schachtbuch', 40, -70, { in: 'verkehrthaus', z: 5, s: .6, wiegen: .1, tipp: { art: 'blaettern', ton: 'blaettern' } });
        leg(w, 'kopfinsel', 5100, 0, { z: 300 }); for (const [id, b, x, y, z, t] of [['kopfhaus', 'kopfhaus', 4870, 128, 301, { art: 'dehnen', ton: 'tuer', teile: 'staubwolke' }], ['kopfbaum', 'kopfbaum',
            5060, 126, 302, { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', teileO: { g: -160 } }], [null, 'kopfzaun', 4700, 122, 303, { art: 'zittern', ton: 'klimper' }], ['fahneherz', 'fahneherz',
            5514, 116, 303, { art: 'neigen', ton: 'flattern' }], [null, 'kopfbaum2', 5602, 84, 302, { art: 'schaukeln', ton: 'blatt' }], [null, 'kopflaterne', 5196, 134, 304, { art: 'neigen',
            ton: 'schalter', licht: true }], [null, 'kopfblumen', 5146, 128, 304, { art: 'schaukeln', ton: 'gloeckchen' }], ['kopfbank', 'kopfbank', 4626, 114, 304, { art: 'huepfen',
            ton: 'holz' }]]) { D(id, b, x, y, { z, tipp: t, wiegen: b.includes('baum') ? .01 : 0 }); }
        D('kopfbrunnen', 'kopfbrunnen', 5362, 140, { z: 303, tipp: function* (d) { w.ton('giessen', d); for (let i = 0; i < 8;
            i++) { w.streue(5362, 246, 'tropfen', { n: 3, vy: -40, v0: 30, g: -260, leben: .9, s: [1.1, .7] }); yield .14; } w.ton('platsch', d); } });
            D('treppekopf', 'treppekopf', 5130, 142, { z: 299, tipp: { art: 'dehnen', ton: 'klimper' } });
        koepfe(w.figur('kopffrau', 'kopffrau', 4960, 128, { z: 306, dreh: PI, haelt: 'giesskanne', haeltO: { s: .5 }, tipp: kopftipp, leben: runde(f => kgeh(f, 5010), f => f.tu('ruehren', 3), f => kgeh(f,
            4790), f => f.tu('winken', 2)) })); koepfe(w.figur('kopfmann', 'kopfmann', 5280, 138, { z: 306, dreh: PI, tut: 'angeln', tipp: kopftipp, leben: runde(f => f.tu('staunen', 3), f => kgeh(f,
            5230), f => f.tu('jubeln', 2), f => kgeh(f, 5290)) })); koepfe(w.figur('kopfkind', 'zwilling', 4720, 122, { z: 306, dreh: PI, tut: 'jubeln', tipp: kopftipp }));
        D('himmelstuer', 'himmelstuer', 4392, 520, { z: 1000, bild2: 'himmelstuer2', wiegen: .012, tipp: function* (d) { if (d.stand) { w.ton('tuerzu', d); yield d.stell(0); return; } w.ton('zauber', d);
            yield d.stell(1); for (let i = 0; i < 5; i++) { w.streue(4392, 430, 'stern', { n: 5, v0: 120, vy: -40, g: 30, leben: 2, s: [.4, .9], dreh: 2 }); yield .25;
            } w.streue(4392, 380, 'federchen', { n: 5, v0: 60, g: 20, leben: 3, wehen: 30 }); } });
        D('spiegel', 'spiegel', 4616, 1640, { tipp: function* (d) { w.ton('spieluhr', d); w.gast(d, 'spiegelbild', { kommtH: 1.05, kommtTon: 'kichern' }); d.funken('funke', 6); yield d.reagier('neigen');
            } }); D('zugtafel', 'zugtafel', 4636, 1836, { tipp: { art: 'neigen', ton: 'holz' } }); D('schachuhr', 'schachuhr', 5420, 1786, { tipp: { art: 'huepfen', ton: 'uhr', teile: 'note' } });
        // chess lawn
        for (let r = 0; r < 4; r++) { for (let c = 0; c < 5; c++) { const [x, y] = FELD(c, r), hell2 = (c + r) % 2 === 0, k = '' + c + r, blume = BLUMEN.includes(k), start = k === '03', ziel = k === '41',
            b = (start || ziel ? 'feld-' : blume ? 'feldblume-' : 'feldfrosch-') + (hell2 ? 'h' : 'd');
            D('feld' + k, b, x, y, { z: 1560 + r, tipp: { art: 'huepfen', ton: blume || ziel ? 'gloeckchen' : start ? 'holz' : 'frosch', teile: blume ? 'bluetenblatt' : null, n: 5 } }); } }
        D('kronenkissen', 'kronenkissen', FELD(4, 1)[0], FELD(4, 1)[1] + 8, { z: 1700, tipp: 'huepfen' });
            D('schachkrone', 'schachkrone', FELD(4, 1)[0], FELD(4, 1)[1] - 10, { z: 1701, tipp: { art: 'drehen', ton: 'funkel', teile: 'funke' } });
            w.figur('springer', 'springer', FELD(0, 3)[0], FELD(0, 3)[1] + 6, { z: 1812, leben: runde(f => f.denk('zugbild', 3), f => f.tu('nicken', 1.6), 3), tipp: function* (f) { w.ton('pferd', f);
            yield f.huepf(30, 2); yield f.denk('zugbild', 3); } }); w.figur('bauer', 'bauer', 5350, 1846, { leben: runde(f => f.tu('schuetteln', 1), f => f.denk('schachkrone', 2.4), 3) });
        w.figur('turm1', 'turm', 5130, 1236, { z: 1503, tempo: 40, leben: runde(f => f.geh(5480, 1236), f => f.tu('nicken', 2), f => f.geh(5110, 1236), 3) });
            w.figur('dunkel1', 'bauerdunkel', 4640, 1002, { z: 1498, tempo: 36, leben: runde(f => f.geh(4760, 1002), 2, f => f.huepf(18, 2), f => f.geh(4600, 1002), 1) });
            w.figur('dunkel2', 'bauerdunkel', 5120, 742, { z: 1496, leben: runde(f => f.tu('nicken', 2), f => f.ruf('freude'), 3) });
            w.figur('zwilling2', 'zwilling', 4700, 1238, { z: 1503, leben: runde(f => f.geh(4800, 1238), f => f.tu('winken', 2), f => f.geh(4640, 1238), f => f.tu('staunen', 2)) });
            w.figur('fischlakai', 'fischlakai', 5270, 1002, { z: 1499, haelt: 'brief', leben: runde(f => f.tu('verbeugen', 1.6), f => f.ruf('normal'), 3) });
        D('mauer', 'mauerei', 5486, 1650, { z: 1610, tipp: { art: 'ruhig', ton: 'stein' } }); w.figur('ei', 'ei', 5470, 1592, { z: 1611, tut: 'sitzen', stimme: 'mann', leben: runde(f => f.tu('sitzen', 3),
            f => f.ruf('freude'), 2), tipp: function* (f) { f.miene = 'staunen'; f.ruf('staunen').los(); w.ton('hicks', f); for (let i = 0; i < 6;
            i++) { yield lauf(.18, a => { f.a.w = 0; f.a.x = Math.sin(a * PI) * (i % 2 ? 12 : -12); }); } f.a.x = 0; f.miene = 'freude'; yield f.tu('sitzen', 1); f.miene = 'normal'; } });
        for (const [i, x, y, t] of [[1, 4470, 200, 'fischblau'], [2, 5850, 420, 'fischrot']]) { w.figur('luftfisch' + i, t, x, y,
            { z: 1100, s: 1.2, leben: function* (f) { while (true) { yield f.geh(x + 260, y + 40, { gangart: 'schwimmen', tempo: 46 });
            w.streue(f.x + 30, f.y - 24, 'seifenblase', { n: 3, vy: -30, v0: 10, leben: 2, s: [.3, .7] }); yield f.geh(x - 60, y - 20, { gangart: 'schwimmen', tempo: 46 }); yield 1; } } }); }

        // ============ castle of cards and croquet lawn ============
        leg(w, 'terrasse', 0, 0, { z: 1200 }); const YB = 1198; const umfall = i => function* (d) { w.ton('blaettern', d); for (let j = 0; j < st.burg.length;
            j++) { const e = st.burg[(i + j) % st.burg.length]; if (!e.r) { e.reagier(j ? 'neigen' : 'klappen').los(); } yield .09; } w.ton('konfetti', d);
            w.streue(6080, 420, 'konfetti-rot', { n: 14, streu: 160, v0: 80, g: 120, leben: 2.2, dreh: 5 }); };
        D('rollturm', 'rollturm', 5690, 1206, { z: 1202, tipp: function* (d) { w.ton('trompete', d); d.funken('note', 8); yield d.reagier('dehnen'); } });
            D('rollturm2', 'rollturm', 6478, 1204, { z: 1202, s: .9, sp: -1, tipp: function* (d) { w.ton('tusch', d); d.funken('konfetti-gelb', 12); yield d.reagier('dehnen'); } });
        st.burg = [['burgA', 5852, YB, 1204, -.025], ['burgB', 6308, YB, 1204, .025], ['querkarte1', 6080, 962, 1205, 0], ['burgC', 5922, 944, 1204, -.03], ['burgG', 6080, 944, 1203, 0], ['burgD', 6238,
            944, 1204, .03], ['querkarte2', 6080, 736, 1205, 0], ['burgE', 6006, 718, 1204, -.03], ['burgF', 6154, 718, 1204, .03], ['querkarte3', 6080, 534, 1205, 0], ['kartendach3', 6080, 516, 1206, 0],
            ['kartendach1', 5810, 962, 1204, 0], ['kartendach2', 6352, 962, 1204, 0], ['kartendach2', 5900, 736, 1204.500, 0], ['kartendach1', 6262, 736, 1204.500, 0]].map(([b, x, y, z, dreh],
            i) => D(null, b, x, y, { z, dreh, s: b === 'burgG' ? 1.24 : 1, tipp: umfall(i) }));
        D('burgfahne', 'fahnenkarte', 6080, 384, { z: 1203, s: .8, wiegen: .02, tipp: { art: 'neigen', ton: 'flattern' } }); w.haus('kartenschloss', 'burgtor', 'raum-burg', 6080, YB + 2, { z: 1207 });
            w.figur('schlosskind1', 'mauskind', 2, -134, { in: 'kartenschloss', z: 5, s: .9, tut: 'jubeln' });
            w.figur('schlosskoch', 'karteherz', -8, -14, { in: 'kartenschloss', z: 6, s: .56, haelt: 'silberkelle', leben: runde(f => f.geh(-24, -14, { tempo: 30 }), f => f.tu('ruehren', 4),
            f => f.geh(18, -14, { tempo: 30 }), 1) }); D('schlossspiegel', 'spiegel', 92, -134, { in: 'kartenschloss', z: 4, s: .4, tipp: { art: 'neigen', ton: 'spieluhr', teile: 'funke' } });
        // court on the terrace
        D('leererteller', 'leererteller', 5836, 1250, { z: 1251, tipp: { art: 'zittern', ton: 'teller' } }); D('tortenberg', 'toertchen', 5836, 1180, { z: 1252, tipp: { art: 'huepfen', ton: 'essen' } });
            w.hol('tortenberg').weg = true; w.figur('koenigin', 'koenigin', 5936, 1252, { z: 1253, haelt: 'zepter', stimme: 'frau', mine: 'boese', leben: runde(f => f.tu('zeigen', 1.6),
            f => f.ruf('boese'), f => f.denk('toertchen', 2.4), 3) });
        D('gerichtspult', 'gerichtspult', 6570, 1252, { tipp: { art: 'huepfen', ton: 'hammer' } });
            w.figur('koenig', 'koenig', 6580, 1236, { z: 1240, stimme: 'mann', leben: runde(f => f.tu('nicken', 2), f => f.tu('haemmern', 1.6), 4), muede: true });
            D('lupe', 'lupe', 6532, 1136, { z: 1253, tipp: { art: 'wachsen', ton: 'lupe' } });
        const zeugen = [['wherz', 'karteherz', 6206, 'sagt-herz-nicht'], ['wblatt', 'karteblatt', 6290, 'sagt-mond'], ['wtasse', 'kartetasse', 6374, 'sagt-blatt'], ['wmond', 'kartemond', 6458,
            'sagt-mond-nicht']]; for (const [id, t, x, b] of zeugen) { w.figur(id, t, x, 1254, { haelt: 'spiess', haeltO: { s: .8 }, stimme: 'mann', leben: runde(f => f.tu('steh', 4),
            f => f.tu('schuetteln', 1), 5), tipp: function* (f) { yield [f.ruf('normal'), f.tu('zeigen', 1)]; yield f.denk(b, 3); yield 1.4; } }); }
        // lawn: roses, croquet, kitchen
        D('rosenbusch', 'rosenweiss', 6330, 1590, { z: 1588, bild2: 'rosenrot', tipp: { art: 'schaukeln', ton: 'blatt', teile: 'bluetenblatt', n: 10 } });
            D('farbtopf', 'farbtopf', 6196, 1650, { bild2: 'farbtopf2', tipp: { art: 'huepfen', ton: 'metall' } });
            w.figur('maler', 'kartetasse', 6240, 1612, { haelt: 'malpinsel', haeltO: { s: .8 }, tut: 'malen', leben: runde(f => f.tu('malen', 4), f => f.denk('kirschen', 2.4), f => f.tu('schuetteln', 1),
            1) }); D('rosenstock1', 'rosenstock', 5650, 1570, { wiegen: .01, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'bluetenblatt' } });
            D(null, 'rosenstock', 5868, 1558, { wiegen: .01, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'bluetenblatt' } });
            D('rosenhalb', 'rosenhalb', 5980, 1572, { s: .9, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'bluetenblatt' } });
        D('kirschbaum', 'kirschbaum', 6500, 1582, { z: 1560, wiegen: .008, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 12 } });
            D('kirschen', 'kirschen', 6440, 1452, { z: 1561, wiegen: .06, tipp: { art: 'schaukeln', ton: 'plopp' } }); D('obstkorb', 'obstkorb', 6556, 1690, { tipp: { art: 'huepfen', ton: 'holz' } });
            D('apfel', 'apfel', 6500, 1716, { tipp: { art: 'rollen', ton: 'huepf' } });
        for (const [id, b, x, y, z] of [['bogen1', 'krocketbogen', 6030, 1750, 1750], ['bogen2', 'krocketbogen2', 6150, 1760, 1760], ['bogen3', 'krocketbogen', 6270, 1770, 1770]]) { D(id, b, x, y,
            { z, tipp: function* (d) { w.ton('blaettern', d); yield d.reagier('springen'); d.funken('schnipsel', 6); } });
            } D('zielpfahl', 'zielpfahl', 6390, 1784, { tipp: { art: 'huepfen', ton: 'glocke', teile: 'stern' } });
        w.figur('flamingo', 'flamingo', 5870, 1758, { stimme: 'vogel', leben: runde(f => f.tu('picken', 1.6), 2, f => f.ruf('normal'), 3), muede: true });
            w.figur('flamingo2', 'flamingo', 6440, 1690, { sp: -1, leben: runde(f => f.geh(6500, 1694), f => f.tu('picken', 2), f => f.geh(6430, 1690), 3), muede: true });
            w.figur('spieler', 'kartemond', 5796, 1744, { haelt: 'schlaeger', haeltO: { s: .8 }, leben: runde(f => f.tu('gruebeln', 2), f => f.tu('haemmern', .8), 3) });
            D('igelball', 'igelkugel', 5944, 1774, { z: 1775, tipp: function* (d) { w.ton('schnarch', d); yield d.reagier('zittern');
            w.streue(d.x + 10, d.y - 70, 'apfel', { n: 1, vy: -20, g: 0, leben: 1.8, s: [.8, .9], gerade: true }); } });
        D('suppentopf', 'suppentopf', 5716, 1696, { z: 1696, sp: -1, s: .9, tipp: function* (d) { w.ton('blubb', d);
            w.streue(5716, 1624, 'pfefferwolke', { n: 6, v0: 40, vy: -40, leben: 1.8, s: [.6, 1.4] }); yield d.reagier('pumpen'); w.ton('nies', d); } });
            w.figur('koechin', 'koechin', 5650, 1704, { haelt: 'pfeffer', haeltO: { s: 1 }, stimme: 'hexe', leben: runde(f => f.tu('ruehren', 4), f => f.tu('haemmern', 1.2), f => f.ruf('normal'), 2) });
            D('kochwagen', 'kochwagen', 5590, 1862, { s: .9, tipp: { art: 'rollen', ton: 'klimper' } });
            D('wachhaus', 'wachhaus', 6570, 1556, { z: 1559, tipp: { art: 'huepfen', ton: 'trommel', kommt: 'posaune', kommtH: 1.05 } });
        D('musterkarte', 'musterkarte', 5990, 1850, { wiegen: 0, dreh: -.12, tipp: { art: 'drehen', ton: 'papier' } });
            D('kartenmauer', 'kartenmauer', 6250, 1880, { tipp: { art: 'dehnen', ton: 'blaettern', teile: 'schnipsel' } });
            w.figur('bube', 'kartebub', 6070, 1866, { leben: runde(f => f.geh(6130, 1866), f => f.tu('tanzen', 2), f => f.geh(6040, 1864), f => f.tu('klatschen', 1)), stimme: 'kind' });
            w.figur('igel3', 'igel', 5944, 1778, { z: 1776 }); w.hol('igel3').weg = true; w.figur('igel2', 'igel', 6420, 1850, { leben: runde(f => f.geh(6540, 1856), f => f.tu('schnueffeln', 2),
            f => f.geh(6400, 1848), 2), muede: true });
        D('ballontasse', 'ballontasse', 5300, 520, { ebene: 'huegel', z: 1500, tipp: { art: 'schweben', ton: 'dampf' } }); w.treibt(w.hol('ballontasse'), -500, 7200, 11, 22);
            D('drachenkarte', 'drachenkarte', 6430, 330, { z: 1100, wiegen: .12, tipp: { art: 'kreisel', ton: 'flattern' } });
            D('schwebetasse2', 'fliegtasse', 2470, 620, { z: 1540, sp: -1, tipp: { art: 'kreisel', ton: 'flattern', teile: 'tropfen' } }); w.wogt(w.hol('schwebetasse2'), 60, 26, 11);
            for (const [i, x, y] of [[1, 5760, 560], [2, 6420, 700], [3, 700, 640], [4, 1130, 900]]) { w.figur('kartenf' + i, 'kartenfalter', x, y,
            { z: 1700, nur: 'tag', leben: function* (f) { while (true) { yield f.flieg(x + WW.von(-160, 160), y + WW.von(-110, 110), { gangart: 'flattern', tempo: 64 }); yield WW.von(.3, 1.4); } } }); }
        D('ballon2', 'ballontasse', 930, 520, { z: 1000, s: .8, tipp: { art: 'schweben', ton: 'dampf' } }); w.wogt(w.hol('ballon2'), 90, 30, 16);
            D('drachen2', 'drachenkarte', 3560, 420, { z: 1000, wiegen: .14, tipp: { art: 'kreisel', ton: 'flattern' } }); w.wogt(w.hol('drachen2'), 40, 20, 8);
            D('drachen3', 'drachenkarte', 2860, 560, { z: 1000, s: .8, sp: -1, wiegen: .14, tipp: { art: 'kreisel', ton: 'flattern' } });

        // small things in the grass, only where nobody stands
        const steht = w.dinge.filter(d => !d.deko && !d.haus && d.e.name === 'haupt' && d.y > 1520); for (let i = 0; i < 260; i++) { const x = zr.von(-60, 6660), y = zr.von(1545, 1900);
            if ((x > 1150 && x < 2380 && y < 1915) || (x > 2380 && x < 3560 && y < 1888) || (x > 4660 && x < 5300 && y > 1600 && y < 1850)) { continue;
            } if (steht.some(d => Math.abs(d.x - x) < 78 && y > d.y - 34 && y < d.y + 60)) { continue;
            } K(zr.aus(['gras1', 'gras2', 'gras2', 'stein2', 'stein1', 'trittsteine', 'gaenseblumen', 'gaenseblumen', 'schluesselblumen', 'kelleblumen', 'knoepfe', 'gefallenekarte', 'gefallenekarte2',
            'teebeutel', 'fussspuren', 'minipilz']), x, y, { s: zr.von(.7, 1.1), sp: zr() < .5 ? -1 : 1, z: y - 30, licht: false }); }

        // ============ front plane ============
        w.boden('bodenvorn', 1946, { ebene: 'vorn' }); [['vornfarn', 60], ['vornblume', 420], ['vorntasse', 700], ['vornpilz', 1090], ['vornzaun', 1450], ['vornblume', 1760], ['vornfarn', 2230],
            ['vornlaterne', 2380], ['vorntasse', 2580], ['vornblume', 2960], ['vornblume', 3440], ['vornpilz', 3700], ['vornfarn', 4080], ['vornpilz', 4420], ['vornkarte', 4720], ['vornzaun', 5080],
            ['vornlaterne', 5440], ['vornblume', 5620], ['vornkarte', 6060], ['vornfarn', 5880], ['vorntasse', 6520]].forEach(([b, x], i) => { V(b, x, b === 'vornlaterne' ? 2010 : 1972 + (i % 3) * 8,
            { s: b === 'vornlaterne' ? .8 : .82 + (i % 3) * .08, sp: i % 2 ? 1 : -1, wiegen: b === 'vornfarn' || b === 'vornblume' ? .012 : 0, tipp: b === 'vornkarte' ? { art: 'klappen',
            ton: 'blaettern' } : b === 'vorntasse' ? { art: 'huepfen', ton: 'teller' } : b === 'vornpilz' ? { art: 'pumpen', ton: 'plopp' } : b === 'vornlaterne' ? { art: 'neigen', ton: 'schalter',
            licht: true } : { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen' } }); });

        // ----- night and day: the rock opens its eyes, by day it sleeps -----
        const nachts = n => { const f = w.hol('fels'); f.stand = n ? 1 : 0; f.zeigeStand(); }; (w.beiNacht = w.beiNacht || []).push(nachts); nachts(w.nacht);
        geschichten(w, st); schritt(w, 0);
    }
    /** every picture: things fall up the shaft, boats rock, the spoon mill turns */
    function schritt(w, dt) {
        const st = w.wl; if (!st || w.sofortModus) { return; } for (const e of st.schacht) { const d = e.d; if (d.faden && !d.faden.fertig && !d.eilt) { continue;
            } if (d.eilt) { d.eilt = Math.max(0, d.eilt - dt * 1.6); } d.y -= e.v * dt * (1 + (d.eilt || 0) * 2.4); d.x = e.x + Math.sin(d.y * .013 + e.p) * 40; d.dreh = Math.sin(d.y * .009 + e.p) * .5;
            const s = Math.min(1, (d.y - 150) / 60, (1530 - d.y) / 60); d.s = Math.max(.02, s); if (d.y < 156) { d.y = 1526; d.eilt = 0; } }
        for (const b of st.boote) { if (b.fest) { continue; } const t = w.uhr * 1.5 + b.p; b.d.x = b.x; b.d.y = b.y + Math.sin(t) * 3; b.d.dreh = Math.sin(t * .8) * .035; if (b.f) { b.f.x = b.x + b.dx;
            b.f.y = b.d.y - b.h; } }
        if (st.mf) { st.mf.dreh += (st.muehle || .4) * dt; if (st.muehle > .4) { st.muehle = Math.max(.4, st.muehle - dt * 1.4); } }
    }

    // ---------- stories that go on by themselves ----------
    function geschichten(w, st) {
        const von = id => w.hol(id), frei = id => { const f = von(id); return !(f.vergeben || f.geliehen || f.weg); };
        // everybody one seat further
        w.geschichte('teeplatz', function* () { if (!frei('hutmacher') || !frei('maerzhase')) { return; } yield w.leih('hutmacher', function* (h) { w.ton('gloeckchen', h);
            yield [h.tu('klatschen', 1.4), h.ruf('freude')]; for (const e of st.tafel) { if (!e.r) { e.reagier('huepfen').los(); } yield .05; } w.ton('teller', h);
            yield [h.geh(3000, 1672, { tempo: 130 }), w.leih('maerzhase', function* (m) { yield m.geh(2900, 1676, { tempo: 130 }); yield m.tu('trinken', 2.4); yield m.ruf('staunen');
            yield m.denk('halbetasse', 2); yield 1.4; })]; yield h.tu('trinken', 2); }); }, [9, 16]);
        w.geschichte('schnarchen', function* () { const d = von('teekanne'); if (von('hasel').weg) { for (let i = 0; i < 3; i++) { w.ton('schnarch', d); d.funken('zzz', 1, { g: -40, v0: 14, leben: 2 });
            yield d.reagier('pumpen'); yield .7; } if (frei('maerzhase')) { yield von('maerzhase').denk('teekanne', 2); } } else { yield von('hasel').ruf('schlaf'); } }, [6, 12]);
        // mouse regatta: who gets to the finish?
        w.geschichte('regatta', function* () { if (w.hol('dodo').vergeben || w.beschaeftigt) { return; } yield w.leih('dodo', function* (f) { yield f.ruf('normal'); w.ton('tusch', f); yield f.huepf(20, 2);
            }); const l = st.boote.filter(b => b.f && !b.wartet && b.d.id !== 'bootschirm' && !(b.d.id === 'bootnuss' && !b.d.stand)), los = l.map(b => b.x), sieger = WW.aus(l);
            yield l.map((b, i) => lauf(b === sieger ? 8 : 9.4 + i, a => { b.x = los[i] + (2120 - i * 40 - los[i]) * a; }));
            if (!sieger.f.vergeben) { yield [sieger.f.tu('jubeln', 1.6), sieger.f.ruf('freude')]; } w.funken('zielband', 'konfetti-gelb', 16); w.ton('jubel', 'zielband'); yield 2.5;
            yield l.map((b, i) => lauf(10 + i, a => { b.x = 2120 - i * 40 + (los[i] - 2120 + i * 40) * a; })); }, [10, 18]);
        // a clock is ripe, falls upwards and a new one grows
        w.geschichte('uhrreift', function* () { const l = ['uhra', 'uhrb', 'uhrc', 'uhre', 'uhrh'], d = von(WW.aus(l)); if (d.reift) { return; } w.antworte(d);
            if (frei('leiterkarte')) { yield w.leih('leiterkarte', function* (f) { f.miene = 'staunen'; yield f.tu('zeigenhoch', 2); f.miene = 'freude'; yield f.tu('klatschen', 1); });
            } yield () => !d.reift; }, [8, 14]);
        // the Queen inspects the roses
        w.geschichte('rosenschreck', function* () { if (!frei('koenigin') || !frei('maler')) { return; } yield w.leih('koenigin', function* (q) { yield q.geh(5990, 1262); yield q.tu('zeigen', 1.4);
            w.ton('trompete', q); yield w.leih('maler', function* (m) { m.miene = 'staunen'; yield [m.tu('erschrecken', 1.6), m.ruf('staunen')]; yield m.tu('verbeugen', 1.6); m.miene = 'normal'; });
            q.miene = 'normal'; yield q.tu('nicken', 1.4); }); }, [12, 20]);
        // practice at croquet: the hoops duck when the flamingo looks
        w.geschichte('krocket', function* () { if (!frei('flamingo') || !frei('spieler')) { return; } yield w.leih('spieler', function* (s) { yield s.tu('zeigen', 1.4);
            yield w.leih('flamingo', function* (f) { yield f.tu('picken', .8); yield f.geh(5840, 1758); f.miene = 'freude'; yield f.huepf(20, 2); }); w.ton('huepf', s); yield s.tu('gruebeln', 2); });
            const l = w.dinge.filter(d => d.namen && d.namen[0].includes('krocketbogen')); for (const b of l) { yield b.reagier('ducken'); } w.ton('kichern', l[1]); }, [8, 15]);
        // soap bubbles for a mouse
        w.geschichte('seifenblasen', function* () { const r = von('raupe'); if (r.vergeben || !frei('pilzmaus')) { return; } yield w.leih('raupe', function* (f) { yield f.tu('trinken', 1.4);
            w.ton('blubb', f); w.streue(f.x + 54, f.y - 74, 'seifenblase', { n: 9, vx: 20, vy: -34, v0: 24, g: -8, leben: 4.4, s: [.6, 1.9], wehen: 20 });
            yield w.leih('pilzmaus', function* (m) { m.miene = 'freude'; yield m.geh(4030, 1770, { tempo: 110 }); yield m.huepf(46, 3); w.ton('plopp', m); yield m.tu('klatschen', 1); });
            yield f.tu('nicken', 1.2); }); }, [7, 14]);
        // the grin wanders about without its cat; later the cat itself comes and goes
        w.geschichte('grinsekatze', function* () { const k = von('katze'); if (k.weg) { const g = von('grinsen'); if (!w.nacht) { w.ton('kichern', 'katzenohren');
            yield von('katzenohren').reagier('ducken'); yield 1; yield von('katzenschwanz').reagier('schaukeln'); return; } if (g.r) { return; } w.ton('kichern', g); yield g.reagier('wachsen'); yield 1.4;
            return; } if (k.vergeben || k.reaktion) { return; } yield w.leih('katze', function* (f) { yield f.ruf('freude'); yield lauf(1.4, a => { f.alpha = 1 - a * .88; }); yield 1.6;
            w.ton('kichern', f); yield lauf(1, a => { f.alpha = .12 + a * .88; }); yield f.tu('wedeln', 1.4); }); }, [8, 15]);
        // a pawn goes in at one door and comes out at another
        w.geschichte('tueren', function* () { if (!frei('zwilling2') || von('tuerrund').stand || von('tuerspitz').stand) { return;
            } yield w.leih('zwilling2', function* (f) { yield f.geh(4882, 1238, { tempo: 90 }); yield f.tu('gruebeln', 1); w.ton('tuer', 'tuerrund'); yield von('tuerrund').stell(1);
            yield lauf(.5, a => { f.alpha = 1 - a; }); yield von('tuerrund').stell(0); w.ton('tuer', 'tuerspitz'); yield von('tuerspitz').stell(1); f.x = 5428; f.y = 1546; const z = f.z; f.z = 1547;
            f.ordne(); yield lauf(.4, a => { f.alpha = a; }); yield von('tuerspitz').stell(0); f.miene = 'staunen'; yield f.tu('staunen', 1.4); f.miene = 'freude'; yield f.tu('jubeln', 1.4);
            yield lauf(.4, a => { f.alpha = 1 - a; }); f.x = 4700; f.y = 1238; f.z = z; f.ordne(); yield lauf(.4, a => { f.alpha = a; }); f.alpha = 1; }); }, [9, 16]);
        // the lady upstairs waters her flowers: here below it rains
        w.geschichte('giesst', function* () { const f = von('kopffrau'); if (f.geliehen) { return; } yield w.leih('kopffrau', function* (q) { yield kgeh(q, 5000); q.tut = 'ruehren'; w.ton('giessen', q);
            for (let i = 0; i < 9; i++) { w.streue(5030, 210, 'tropfen', { n: 3, v0: 16, vy: 60, g: 420, leben: 1.5, s: [1.1, .8] }); yield .18; } });
            if (frei('dunkel2')) { yield w.leih('dunkel2', function* (d) { d.halt('schirm', { s: .7, x: 0, y: -46 }); w.ton('plopp', d); yield d.ruf('staunen'); yield 2.2; d.lass(); yield d.huepf(16, 2);
            }); } }, [9, 17]);
        // the egg wobbles on its wall
        w.geschichte('wackelei', function* () { if (!frei('ei')) { return; } yield w.leih('ei', function* (f) { f.miene = 'staunen'; w.ton('hicks', f); for (let i = 0; i < 10;
            i++) { yield lauf(.16, a => { f.a.x = Math.sin(a * PI) * (i % 2 ? 1 : -1) * (6 + i * 2); }); } w.ton('fall', f); yield lauf(.5, a => { f.a.x = a * 44; f.a.y = a * a * 150; });
            w.ton('huepf', f); w.streue(5520, 1740, 'staubwolke', { n: 6, v0: 60, leben: 1 }); f.miene = 'freude'; yield lauf(.7, a => { f.a.x = 44 - a * 44; f.a.y = 150 - a * 150 - Math.sin(a * PI) * 90;
            }); f.a.x = f.a.y = 0; yield f.ruf('freude'); }); }, [9, 18]);
        // carrot chimney: the lizard gets a cloud of soot
        w.geschichte('schornstein', function* () { yield w.leih('bill', function* (f) { yield f.geh(1040, 1216, { tempo: 40 }); yield f.tu('gruebeln', 1); w.ton('nies', f);
            w.streue(980, 1060, 'rauch', { n: 12, v0: 60, vy: -70, leben: 2, s: [.5, 1.6] }); f.miene = 'staunen'; yield [f.geh(1046, 1340, { tempo: 320 }), f.ruf('staunen')]; w.ton('rutsch', f);
            yield f.tu('schuetteln', 1.2); f.miene = 'normal'; }); }, [8, 16]);
        // pepper: one after the other sneezes
        w.geschichte('pfeffer', function* () { if (!frei('koechin')) { return; } yield w.leih('koechin', function* (f) { yield f.tu('haemmern', 1.6);
            w.streue(5716, 1614, 'pfefferwolke', { n: 9, v0: 60, vx: 40, vy: -30, leben: 2.4, s: [.6, 1.6] }); for (const id of ['spieler', 'flamingo', 'bube']) { const g = von(id);
            if (g.vergeben || g.geliehen) { continue; } yield .4; w.ton('nies', g); yield w.leih(id, function* (n) { n.miene = 'staunen'; yield n.tu('erschrecken', .5);
            w.streue(n.x + 20, n.y - 90, 'tropfen', { n: 5, v0: 80, vx: 60, g: 160, leben: .8, s: [.6, .3] }); yield n.tu('nicken', .6); n.miene = 'normal'; }); } yield f.ruf('freude'); }); }, [10, 18]);
        // letters on foot, very slowly
        w.geschichte('chor', function* () { const l = ['chor1', 'chor2', 'chor3', 'chor4']; if (l.some(i => !frei(i))) { return; } if (w.nacht) { w.ton('schnarch', 'chor2'); yield 2; return;
            } for (const id of l) { const f = von(id); yield w.leih(id, function* (g) { w.ton('floete', g); g.funken('note', 2, { g: -40 }); yield g.ruf('freude'); });
            } yield l.map(id => w.leih(id, function* (g) { yield g.tu('tanzen', 2.4); })); w.ton('harfe', 'chor2'); }, [8, 15]);
        // Father Time shows the three at night
        w.geschichte('zeit', function* () { if (!w.nacht) { w.ton('uhr', 'uhrdrei'); yield von('uhrdrei').reagier('schaukeln'); return; } yield w.leih('zeit', function* (f) { yield f.geh(1900, 1218);
            f.schau(1); yield f.tu('zeigenhoch', 2); if (!von('uhrdrei').weg) { w.funken('uhrdrei', 'funke', 10); w.ton('spieluhr', 'uhrdrei'); } yield f.denk('drei', 2); }); }, [9, 16]);
    }

    // ---------- search tasks ----------
    const SUCH = [
        { ziel: 'hutmacher', satz: 'Finde den Hutmacher mit der Tasse auf dem Kopf!', st: 1 }, { ziel: 'koenigin', satz: 'Wo ist die Königin mit den Kirschen auf dem Kopf?', st: 1 }, { ziel: 'raupe',
            satz: 'Finde die Raupe mit der Brille!', st: 1 }, { ziel: 'kanwand', satz: 'Finde das Haus mit den Hasenohren!', st: 1 }, { ziel: 'kanne', satz: 'Finde das Haus, das eine Teekanne ist!',
            st: 1 }, { ziel: 'hutrot', satz: 'Finde den riesigen kirschroten Pilz!', st: 1 },
        { ziel: 'dodo', satz: 'Wo ist der dicke Vogel mit dem Zylinder?', st: 1 }, { ziel: 'fels', satz: 'Finde den Felsen, der weint!', st: 1 }, { ziel: 'kuchenhaus', satz: 'Finde das Haus aus Kuchen!',
            st: 1 }, { ziel: 'ei', satz: 'Wer sitzt da auf der Mauer? Finde das Ei!', st: 1 }, { ziel: 'greif', satz: 'Finde das Tier mit Adlerkopf und grünen Flügeln!', st: 1 }, { ziel: 'himmelstuer',
            satz: 'Finde die Tür im Himmel!', st: 1 },
        { ziel: 'uhrenbaum', satz: 'Finde den Baum, an dem Uhren wachsen!', st: 1 }, { ziel: ['kopfhaus', 'verkehrtwand', 'verkehrthaus'], satz: 'Finde ein Haus, das auf dem Kopf steht!', st: 1 },
            { ziel: ['flamingo', 'flamingo2'], n: 2, satz: 'Finde zwei Flamingos!', st: 1 }, { ziel: 'boottasse', satz: 'Finde das Boot, das eine Tasse ist!', st: 1 }, { ziel: 'schildkroete',
            satz: 'Finde die Schildkröte mit der Suppenschüssel!', st: 1 }, { ziel: 'wanne', satz: 'Finde die Badewanne bei der Teefeier!', st: 1 },
        { ziel: ['uhra', 'uhrb', 'uhrc', 'uhrd', 'uhre', 'uhrf', 'uhrh'], n: 5, satz: 'Finde fünf reife Uhren am Baum!', st: 2 }, { ziel: ['chor1', 'chor2', 'chor3', 'chor4'], n: 4,
            satz: 'Finde vier Blumen mit Gesicht!', st: 2 }, { ziel: ['kapitaen', 'maus2', 'maus3', 'maus4'], n: 3, satz: 'Finde drei Mäuse, die Boot fahren!', st: 2 }, { ziel: 'notenblatt',
            satz: 'Finde das Lied, das aus Tassen gemalt ist!', st: 2 }, { ziel: 'spiegel', satz: 'Finde den goldenen Spiegel auf der Wiese!', st: 2 }, { ziel: 'gurken',
            satz: 'Finde die Gurken im Glaskasten!', st: 2 },
        { ziel: 'teeblatthaus', satz: 'Finde das Häuschen, das ein grünes Blatt ist!', st: 2 }, { ziel: 'steckbrief', satz: 'Finde das Bild von der verschwundenen Katze!', st: 2 }, { ziel: 'flaschenpost',
            satz: 'Finde die Flasche mit dem Brief darin!', st: 2 }, { ziel: ['bogen1', 'bogen2', 'bogen3'], n: 3, satz: 'Finde drei Tore aus gebogenen Karten!', st: 2 }, { ziel: ['drachenkarte',
            'drachen2', 'drachen3'], n: 3, satz: 'Finde drei Papierdrachen am Himmel!', st: 2 }, { ziel: ['postschnecke', 'schneckekind'], n: 2, satz: 'Finde zwei Schnecken, die in Teekannen wohnen!', st: 2 },
        { ziel: 'rabe', satz: 'Wo sitzt der Rabe mit dem Turban?', st: 2 }, { ziel: ['igel1', 'igel2'], n: 2, satz: 'Finde zwei Igel beim Spazieren!', st: 2 }, { ziel: 'schubkarre',
            satz: 'Finde die Karre voller Karotten!', st: 2 }, { ziel: 'hutpilze', satz: 'Finde drei Pilze, die Hüte tragen!', st: 2 }, { ziel: 'schnuerstiefel',
            satz: 'Finde den Stiefel, in dem jemand wohnt!', st: 2 }, { ziel: ['uhrvogel1', 'uhrvogel2'], n: 2, satz: 'Finde zwei Vögel zum Aufziehen!', st: 2 },
        { ziel: 'fallstuhl', satz: 'Finde den Stuhl, der nach oben fällt!', st: 3 }, { ziel: 'fallbuch', satz: 'Finde das Buch, das nach oben fällt!', st: 3 }, { ziel: 'spinne',
            satz: 'Finde die Spinne mit dem Schal!', st: 3 }, { ziel: 'hausuhr', satz: 'Finde die Uhr im Teekannenhaus!', st: 3 }, { ziel: 'teemaus', satz: 'Wer liegt im Teekannenhaus im Bett?', st: 3 },
            { ziel: 'uhrendoktor', satz: 'Wer repariert im Baumstamm die Uhren?', st: 3 }, { ziel: 'handschuh', satz: 'Finde den weißen Handschuh des Kaninchens!', st: 3 }, { ziel: 'zimmermaus',
            satz: 'Finde die Maus, die an der Zimmerdecke steht!', st: 3 },
        { ziel: 'kopffrau', satz: 'Finde die Frau, die kopfüber Blumen gießt!', st: 3 }, { ziel: ['teefl1', 'teefl2', 'teefl3'], n: 3, satz: 'Finde drei Fledermäuse, die Tee bringen!', st: 3,
            nur: 'nacht' }, { ziel: ['licht0', 'licht1', 'licht2', 'licht3', 'licht4', 'licht5'], n: 4, satz: 'Finde vier leuchtende Falter im Pilzwald!', st: 3, nur: 'nacht' }, { ziel: 'zeit',
            satz: 'Wer trägt eine Sanduhr auf dem Kopf?', st: 3, nur: 'nacht' }, { ziel: 'kuckuck', satz: 'Finde das Kuckuckshäuschen im Uhrenbaum!', st: 3 }, { ziel: 'tuermini',
            satz: 'Finde die kleinste Tür unter den Treppen!', st: 3 }, { ziel: 'nachtmaus2', satz: 'Wer strickt im Pilz einen Strumpf?', st: 3 }, { ziel: 'schlosskind1',
            satz: 'Wer turnt heimlich auf dem Thron herum?', st: 3 }
    ];

    // ---------- riddles ----------
    const DINGE = { feder: { bild: 'riesenfeder', name: 'Feder' }, kirschen: { bild: 'kirschen', name: 'Kirschen' }, taschentuch: { bild: 'taschentuch', name: 'Taschentuch' }, apfel: { bild: 'apfel',
        name: 'Apfel' }, kuchen: { bild: 'kuchen', name: 'Kuchen mit Pfeil' }, flaeschchen: { bild: 'flaeschchen', name: 'Fläschchen mit Pfeil' }, goldschluessel: { bild: 'goldschluessel',
        name: 'Goldener Schlüssel' }, kelle: { bild: 'silberkelle', name: 'Silberlöffel' }, schere: { bild: 'schere', name: 'Schere' }, musterkarte: { bild: 'musterkarte',
        name: 'Karte mit Schnittmuster' }, papierfluegel: { bild: 'papierfluegel', name: 'Papierflügel' }, leereuhr: { bild: 'leereuhr', name: 'Uhr ohne Zeiger' }, zeittropfen: { bild: 'zeittropfen',
        name: 'Ein Tropfen Zeit' }, vollezeit: { bild: 'vollezeit', name: 'Uhr voller Zeit' }, schreibfeder: { bild: 'schreibfeder', name: 'Schreibfeder' }, raetselbrief: { bild: 'raetselbrief',
        name: 'Brief des Raben' }, schachkrone: { bild: 'schachkrone', name: 'Kleine Krone' }, lupe: { bild: 'lupe', name: 'Lupe' }, toertchen: { bild: 'toertchen', name: 'Törtchen' } };
    const fort = d => { d.weg = true; }, da = d => { d.weg = false; d.alpha = 1; };
    const RAETSEL = [
        { id: 'schnarchkanne', titel: 'Wer schnarcht in der Kanne?', bild: 'haselmaus', schwer: 1, text: 'Der Hutmacher möchte Tee. Aber aus der gelben Kanne kommt nur ein Schnarchen!',
            ende: 'Die Haselmaus schläft jetzt süß in der Zuckerdose. Endlich gibt es Tee!', schritte: [
            { nimm: 'feder', von: 'riesenfeder', hin: 'Neben dem rosa Kissen vor dem Teetisch liegt eine weiße Feder.' },
            { nutze: 'feder', auf: 'teekanne', hin: 'Kitzle die schnarchende gelbe Kanne mit der Feder.', *tut(w) { const d = w.hol('teekanne'), h = w.f('hasel'); yield d.reagier('zittern');
                yield w.spiele('nies', d); yield d.bildwechsel('teekanneoffen'); d.o.tipp = { art: 'schaukeln', ton: 'giessen', teile: 'tropfen' }; h.o.z = 1741; da(h); yield h.erscheine();
                h.miene = 'staunen'; yield h.tu('strecken', 1.2); h.miene = 'normal'; yield h.denk('zuckerdose2', 2.6); h.bleib('schlafen'); } },
            { tipp: 'zuckerdose', hin: 'Die Haselmaus braucht ein neues Bett. Öffne die Zuckerdose!', *tut(w) { const d = w.hol('zuckerdose'), h = w.f('hasel');
                d.o.tipp = { art: 'schaukeln', ton: 'schnarch' }; yield d.stell(1); yield h.geh(2872, 1652); yield h.gleit(2858, 1651, .5, { bogen: 40 }); h.bleib('schlafen'); h.miene = 'schlaf';
                w.funken(d, 'herz', 8); yield w.spiele('gaehn', h); } }] },
        { id: 'rosenrot', titel: 'Rosen ohne Farbe', bild: 'rosenrot', schwer: 1, text: 'Die Königin will rote Rosen. Doch der Farbtopf vom Maler ist leer!',
            ende: 'Kirschrot! Die Königin merkt nichts, und die Rosen duften nach Kuchen.', schritte: [
            { nimm: 'kirschen', von: 'kirschen', hin: 'Am Baum neben dem Wachhäuschen hängen zwei dicke Kirschen.' },
            { nutze: 'kirschen', auf: 'farbtopf', hin: 'Wirf die Kirschen in den leeren Eimer vom Maler.', *tut(w) { const d = w.hol('farbtopf');
                w.streue(d.x, d.y - 40, 'tropfen', { n: 10, v0: 90, vy: -90, g: 300, leben: 1, farbe: '#e0506a' }); w.ton('platsch', d); yield d.reagier('ducken'); yield d.stell(1); } },
            { tipp: 'rosenbusch', hin: 'Jetzt ist Farbe da. Tippe den weißen Rosenbusch an!', *tut(w) { const m = w.f('maler'), d = w.hol('rosenbusch'); m.miene = 'freude'; m.schau(1);
                yield m.tu('malen', 1.8); yield d.stell(1); w.funken(d, 'herz', 12); yield d.reagier('pumpen'); m.bleib('verbeugen');
                m.lebe(runde(f => f.tu('winken', 2), f => f.tu('malen', 3), f => f.ruf('freude'), 2)); } }] },
        { id: 'segel', titel: 'Ein Boot ohne Segel', bild: 'boot-nuss2', schwer: 1, text: 'Das kleinste Mäuschen möchte mitfahren. Seine Nussschale hat aber kein Segel!',
            ende: 'Gewonnen! Mit einem Taschentuch segelt es sich am schnellsten.', schritte: [
            { nimm: 'taschentuch', von: 'taschentuch', hin: 'Auf der Wäscheleine beim Kaninchenhaus hängt ein Taschentuch mit roten Punkten.' },
            { nutze: 'taschentuch', auf: 'bootnuss', wunsch: 'taschentuch', hin: 'Das Tuch ist ein gutes Segel für die Nussschale.', *tut(w) { const d = w.hol('bootnuss'), m = w.f('maus3');
                yield d.stell(1); w.funken(d, 'funke', 8); m.miene = 'freude'; yield m.tu('jubeln', 1.4); m.bleib('winken'); } },
            { tipp: 'startglocke', hin: 'Alle sind bereit. Läute die Glocke am Steg!', *tut(w) { const b = w.wl.boote.find(e => e.d.id === 'bootnuss'), x = 1480; b.wartet = true;
                w.ton('glocke', 'startglocke'); yield lauf(5, a => { b.x = x + 640 * a; }); w.funken('zielband', 'konfetti-gelb', 24); w.ton('jubel', 'zielband'); b.f.halt('fahne', { s: .7 });
                b.f.bleib('jubeln'); yield 1.6; yield lauf(5, a => { b.x = x + 640 * (1 - a); }); b.wartet = false; } }] },
        { id: 'igelball', titel: 'Der Ball will nicht rollen', bild: 'igelkugel', schwer: 1, text: 'Beim Krocket ist der Igel der Ball. Er hat Hunger und rollt keinen Schritt!',
            ende: 'Durch alle drei Tore! Der Igel verbeugt sich und kaut zufrieden weiter.', schritte: [
            { nimm: 'apfel', von: 'apfel', hin: 'Unter dem Kirschbaum liegt ein Apfel im Gras.' },
            { nutze: 'apfel', auf: 'igelball', wunsch: 'apfel', hin: 'Gib dem eingerollten Igel den Apfel.', *tut(w) { const d = w.hol('igelball'), i = w.f('igel3'); yield d.reagier('zittern'); fort(d);
                da(i); i.x = 5944; i.y = 1778; i.miene = 'freude'; w.ton('essen', i); w.funken(i, 'schnipsel', 6); yield i.tu('wedeln', 2); i.bleib('wedeln'); } },
            { tipp: 'flamingo', hin: 'Der Igel ist bereit. Tippe den Flamingo an, er ist der Schläger!', *tut(w) { const f = w.f('flamingo'), i = w.f('igel3'), d = w.hol('igelball'); f.schau(1);
                yield f.tu('picken', .8); w.ton('huepf', f); fort(i); da(d); d.x = 5944; d.y = 1774; yield d.gleit(6340, 1806, 2.6, { dreh: 22, weich: false }); d.dreh = 0; fort(d); da(i); i.x = 6336;
                i.y = 1812; i.o.z = null; i.z = 1812; i.ordne(); w.funken('zielpfahl', 'stern', 16); w.ton('jubel', i); yield i.huepf(40, 2); i.bleib('maennchen'); i.miene = 'freude';
                f.lebe(runde(g => g.tu('picken', 2), g => g.ruf('freude'), 4)); } }] },
        { id: 'grossklein', titel: 'Zu groß, zu klein', bild: 'kleinetuer', schwer: 2, text: 'Alice möchte durch die winzige rote Tür. Der Schlüssel liegt hoch auf dem Glastisch.',
            ende: 'Hinter der Tür wartet ein ganzer Garten. Alice hat dir eine Blume gepflückt.', schritte: [
            { alle: [{ nimm: 'kuchen', von: 'kuchen', hin: 'Auf dem linken Pilzhocker steht ein Kuchen. Der Pfeil darauf zeigt nach oben.' }, { nimm: 'flaeschchen', von: 'flaeschchen',
                hin: 'Auf dem rechten Pilzhocker steht ein Fläschchen. Der Pfeil darauf zeigt nach unten.' }] },
            { nutze: 'kuchen', auf: 'alice', wunsch: false, hin: 'Erst muss Alice wachsen, damit sie den Schlüssel erreicht. Der Pfeil nach oben hilft.', *tut(w) { const f = w.f('alice'),
                s = w.hol('goldschluessel'); w.ton('essen', f); yield f.geh(330, 1756); f.schau(1); f.miene = 'staunen'; w.ton('verwandeln', f); yield f.wachs(f.gr * 2.1, 1.4); f.miene = 'freude';
                yield f.tu('zeigen', 1.2); s.z = 1790; yield s.gleit(462, 1776, .7, { bogen: 40 }); w.ton('metall', s); f.bleib('staunen'); } },
            { nimm: 'goldschluessel', von: 'goldschluessel', hin: 'Der Schlüssel liegt jetzt unten im Gras. Heb ihn auf!' },
            { nutze: 'flaeschchen', auf: 'alice', wunsch: false, hin: 'So groß passt Alice nie durch die Tür. Jetzt hilft der Pfeil nach unten.', *tut(w) { const f = w.f('alice'); w.ton('schluck', f);
                yield f.tu('trinken', 1.2); w.ton('verwandeln', f); yield f.wachs(f.gr * .42, 1.4); f.s = f.gr * .42; yield f.geh(440, 1600); f.bleib('winken'); } },
            { nutze: 'goldschluessel', auf: 'kleinetuer', hin: 'Alice ist klein genug. Schließ die kleine rote Tür unten am Erdschacht auf!', *tut(w) { const f = w.f('alice'), d = w.hol('kleinetuer');
                w.ton('schloss', d); yield d.stell(1); w.funken(d, 'bluetenblatt', 16); yield f.geh(468, 1548); yield lauf(.4, a => { f.alpha = 1 - a; }); yield 1; w.ton('zauber', d);
                yield lauf(.4, a => { f.alpha = a; }); f.alpha = 1; f.halt('kopfblumen', { s: .7, dreh: PI }); yield f.geh(380, 1740); yield f.wachs(f.gr, .8); f.s = f.gr;
                f.lebe(runde(g => g.tu('winken', 2), g => g.tu('tanzen', 2), g => g.ruf('freude'), 2)); } }] },
        { id: 'katzenteile', titel: 'Die Katze in Einzelteilen', bild: 'grinsekatze', schwer: 2,
            text: 'Die Grinsekatze hat sich in Luft aufgelöst und überall etwas liegen lassen. Suche Schwanz, Ohren, Pfote und zuletzt ihr Grinsen!',
            ende: 'Da sitzt sie wieder, ganz und gar. Ihr Grinsen war schon immer das Beste.', schritte: [
            { alle: [{ tipp: 'katzenschwanz', hin: 'Hinter der Hecke am Rand vom Pilzwald ringelt sich ein Schwanz.', *tut(w) { const d = w.hol('katzenschwanz'); w.ton('schnurr', d);
                yield d.gleit(d.x + 60, d.y - 160, .8, { dreh: 3 }); fort(d); } }, { tipp: 'katzenohren', hin: 'Welche Lampe hat denn Ohren? Schau hinter das Kuchenhaus!',
                *tut(w) { const d = w.hol('katzenohren'); w.ton('schnurr', d); yield d.gleit(d.x + 60, d.y - 160, .8, { dreh: 3 }); fort(d);
                } }, { tipp: 'katzenpfote', hin: 'Auf dem Hügel mit dem Uhrenbaum steht eine einzelne Pfote im Gras.', *tut(w) { const d = w.hol('katzenpfote'); w.ton('schnurr', d);
                yield d.gleit(d.x + 60, d.y - 160, .8, { dreh: 3 }); fort(d); } }] },
            { tipp: 'grinsen', nacht: true, hin: 'Nachts leuchtet das Grinsen über dem gestreiften türkisen Pilz.', *tut(w) { const g = w.hol('grinsen'), k = w.f('katze'); yield g.reagier('wachsen');
                da(k); w.ton('zauber', k); w.funken(k, 'funke', 18); yield k.erscheine(); fort(g); yield k.ruf('freude'); yield k.tu('wedeln', 1.6); k.vergeben = false;
                k.lebe(runde(f => f.tu('putzen', 3), f => f.ruf('freude'), 3)); } }] },
        { id: 'tassenlied', titel: 'Das Lied der Tassen', bild: 'notenblatt', schwer: 2, text: 'Der Hutmacher hat ein Lied für drei Tassen geschrieben. Wer kann es spielen?',
            ende: 'Was für ein Konzert! Seitdem summt der ganze Tisch.', schritte: [
            { tipp: 'notenblatt', hin: 'Vor dem Tisch steht ein Notenblatt. Sieh dir die gemalten Tassen genau an!', *tut(w) { w.funken('notenblatt', 'note', 8); yield w.spiele('floete', 'notenblatt'); } },
            { nimm: 'kelle', von: 'silberkelle', hin: 'Auf der verknoteten Tasse vor dem Tisch liegt ein Silberlöffel.' },
            { nutze: 'kelle', auf: 'hutmacher', hin: 'Der Hutmacher braucht einen Löffel zum Dirigieren.', *tut(w) { const f = w.f('hutmacher'); f.halt('silberkelle', { s: 1 }); f.miene = 'freude';
                yield f.tu('dirigieren', 1.6); f.bleib('dirigieren'); } },
            { folge: ['tassetuerkis', 'tassegelb', 'tassekirsch', 'tassegelb'], hin: 'Spiele die Tassen auf dem Tisch in der Reihenfolge vom Notenblatt: Türkis, Gelb, Rot und wieder Gelb.',
                *tut(w) { for (const e of w.wl.tafel) { e.reagier('huepfen').los(); } w.ton('spieluhr', 'tassekirsch'); w.wl.konzert = true;
                for (const x of [2628, 2700, 2762]) { w.streue(x, 1600, 'note', { n: 5, vy: -60, v0: 30, g: -20, leben: 2.4 }); } const f = w.f('hutmacher'); f.miene = 'freude'; yield f.tu('tanzen', 2.6);
                f.halt('silberkelle', { s: 1 }); f.lebe(runde(g => g.tu('dirigieren', 5), g => g.tu('verbeugen', 1.6), g => g.ruf('freude'), 1)); } }] },
        { id: 'raupenfluegel', titel: 'Flügel für die Raupe', bild: 'traumfalter', schwer: 2, text: 'Die Raupe träumt vom Fliegen. Aber einen Kokon findet sie viel zu eng.',
            ende: 'Selbst gebastelt fliegt es sich am schönsten. Die Raupe strahlt!', schritte: [
            { alle: [{ nimm: 'schere', von: 'schere', hin: 'Neben dem Wollkorb der Raupe liegt eine Schere.' }, { nimm: 'musterkarte', von: 'musterkarte',
                hin: 'Auf dem Krocketrasen liegt eine helle Karte. Darauf ist ein Falter zum Ausschneiden.' }] },
            { mische: ['schere', 'musterkarte'], gibt: 'papierfluegel', hin: 'Schneide den Falter mit der Schere aus der Karte.' },
            { nutze: 'papierfluegel', auf: 'raupe', wunsch: false, hin: 'Bring der Raupe auf dem gelben Pilz ihre Papierflügel.', *tut(w) { const f = w.f('raupe'), d = w.hol('raupenfluegel'); da(d);
                yield d.erscheine(); f.lass(); f.miene = 'freude'; yield f.ruf('freude'); w.ton('flattern', f); const x = f.x, y = f.y, u = d.x, v = d.y;
                yield [lauf(4.5, a => { const p = a * PI * 2, h = Math.sin(a * PI) * 190, s = Math.sin(p) * 120; f.x = x + s; f.y = y - h; d.x = u + s; d.y = v - h;
                d.a.sx = 1 - Math.abs(Math.sin(a * 60)) * .5; }), function* () { for (let i = 0; i < 6; i++) { w.funken(f, 'funke', 5); yield .6; } }()]; f.x = x; f.y = y; d.x = u; d.y = v; d.a.sx = 1;
                f.vergeben = false; f.lebe(runde(g => g.tu('tanzen', 2), g => g.ruf('freude'), g => g.tu('nicken', 2), 2)); } }] },
        { id: 'verlorenezeit', titel: 'Die verlorene Zeit', bild: 'leereuhr', schwer: 2, kaninchen: true,
            text: 'Das weiße Kaninchen hetzt und hetzt und weiß nicht mehr, warum. Irgendwann hat es seine Zeit verloren.',
            ende: 'Drei Uhr, die schönste Zeit. Das Kaninchen sitzt still, atmet tief und hat Zeit. Auch für dich.', schritte: [
            { tipp: 'familienbild', hin: 'Öffne das Haus mit den Ohren. An der Wand hängt ein Bild von früher.', *tut(w) { const f = w.hol('schnuppe'); yield w.hol('familienbild').reagier('wachsen');
                w.ton('spieluhr', 'familienbild'); yield f.denk('familienbild', 3); yield w.spiele('seufz', f); } },
            { tipp: 'schnuppe', gibt: 'leereuhr', hin: 'Tippe das Kaninchen in seinem Haus an. Es zeigt dir seine leere Uhr.', *tut(w) { const f = w.f('schnuppe');
                f.halt('leereuhr', { s: .8, vorn: true, dreh: 1.7 }); f.miene = 'staunen'; yield f.tu('halten', 1.6); f.lass(); f.miene = 'normal'; f.bleib('gruebeln'); } },
            { tipp: 'uhrdrei', nacht: true, gibt: 'zeittropfen', hin: 'Welche Uhrzeit zeigt der Baum auf dem alten Bild? Tippe nachts genau diese Uhr am Uhrenbaum an.',
                *tut(w) { const d = w.hol('uhrdrei'); w.ton('spieluhr', d); yield d.reagier('schaukeln'); w.funken(d, 'funke', 20); w.ton('zaubergross', d); } },
            { mische: ['leereuhr', 'zeittropfen'], gibt: 'vollezeit', hin: 'Lass den Tropfen Zeit in die leere Uhr fallen.' },
            { nutze: 'vollezeit', auf: 'schnuppe', wunsch: false, hin: 'Bring dem Kaninchen seine Zeit zurück.', *tut(w) { const f = w.f('schnuppe'), g = w.f('schnuppe2'), r = w.hol('radgeschenk');
                f.halt('vollezeit', { s: .8, vorn: true, dreh: 1.7 }); f.miene = 'staunen'; yield f.tu('halten', 1.6); w.ton('uhr', f); f.miene = 'freude'; w.funken(f, 'herz', 10); yield f.ruf('freude');
                yield f.tu('tanzen', 2); fort(f); da(g); g.halt('vollezeit', { s: .7, vorn: true, dreh: 1.05 }); g.miene = 'freude'; g.bleib('sitzen'); w.funken(g, 'funke', 16); yield 1; da(r);
                yield r.erscheine(); w.ton('zahnrad', r); } }] },
        { id: 'hutschachtel', titel: 'Die Hutschachtel', bild: 'hutschachtel', schwer: 3,
            text: 'Warum ist ein Rabe wie ein Schreibtisch? Die Antwort steckt in der Hutschachtel. Vier Räder, vier Zeichen, und überall im Land wehen Fähnchen mit Punkten.',
            ende: 'Der Hutmacher lacht, bis die Tassen klirren. Die Antwort verrät er niemandem.', schritte: [
            { tipp: 'hutschachtel', hin: 'Vor dem Teetisch steht eine gestreifte Schachtel mit vier Rädern. Zähle die Punkte darüber!', *tut(w) { yield w.hol('hutschachtel').reagier('zittern');
                yield w.hol('hutmacher').denk('fragezeichen', 2); } },
            { stell: { rad1: 1, rad2: 2, rad3: 3, rad4: 2 }, hin: 'Ein Punkt: Fahne im Pilzwald. Zwei: am Uhrenbaum, nur nachts. Drei: Boje im Teich. Vier: hängt kopfüber, also dreh das Zeichen im Kopf um!',
                *tut(w) { const d = w.hol('hutschachtel'), f = w.hol('schreibfeder'); w.ton('auf', d); yield d.stell(1); w.funken(d, 'funke', 14); da(f); yield f.erscheine(); } },
            { nimm: 'schreibfeder', von: 'schreibfeder', hin: 'Über der offenen Schachtel schwebt eine Schreibfeder.' },
            { nutze: 'schreibfeder', auf: 'rabe', gibt: 'raetselbrief', wunsch: false, hin: 'Wer sitzt am Schreibpult und denkt ständig an eine Feder?', *tut(w) { const f = w.f('rabe'),
                d = w.hol('schreibpult'); w.ton('kratz', f); for (let i = 0; i < 3; i++) { yield f.tu('picken', .7); w.funken(d, 'schnipsel', 3); } f.miene = 'freude'; yield f.ruf('freude');
                f.lebe(runde(g => g.tu('picken', 2), g => g.ruf('freude'), 3)); } },
            { nutze: 'raetselbrief', auf: 'hutmacher', wunsch: false, hin: 'Der Brief ist für den, der so gern Rätsel stellt und Hüte macht.', *tut(w) { const f = w.f('hutmacher');
                f.halt('raetselbrief', { s: .9 }); yield f.tu('lesen', 1.8); f.miene = 'freude'; w.ton('lachen', f); for (const e of w.wl.tafel) { e.reagier('huepfen').los(); } yield f.tu('jubeln', 2);
                f.halt('silberkelle', { s: 1 }); f.lebe(runde(g => g.tu('lesen', 3), g => g.tu('jubeln', 1.6), g => g.ruf('freude'), 2)); } }] },
        { id: 'springerweg', titel: 'Der Weg des Springers', bild: 'springer', schwer: 3,
            text: 'Der kleine Bauer wäre so gern eine Königin. Der Springer will ihm die Krone holen. Er springt nur, wie Springer springen, und landet nur auf Gänseblümchen.',
            ende: 'Aus dem kleinsten Bauern wird die größte Königin. So ist Schach!', schritte: [
            { tipp: 'springer', hin: 'Tippe den Springer an. Er zeigt dir, wie er springt: zwei Felder geradeaus und eins zur Seite.', *tut(w) { const f = w.hol('springer'); yield f.denk('zugbild', 3); yield 1; } },
            { folge: ['feld11', 'feld32', 'feld20', 'feld41'], hin: 'Zwei hoch, eins rechts. Zwei rechts, eins runter. Zwei hoch, eins links. Zwei rechts, eins runter.',
                *tut(w) { const f = w.f('springer'); for (const [c, r] of [[1, 1], [3, 2], [2, 0], [4, 1]]) { const [x, y] = FELD(c, r); f.schau(x - f.x); f.z = 1702 + r; w.ton('huepf', f);
                yield f.gleit(x - (c === 4 ? 30 : 0), y + 6, .7, { bogen: 90 }); w.funken('feld' + c + r, 'bluetenblatt', 6); yield .2; } f.miene = 'freude'; yield f.ruf('freude'); f.bleib('nicken'); } },
            { nimm: 'schachkrone', von: 'schachkrone', hin: 'Der Springer steht neben dem Kissen. Nimm die kleine Krone!' },
            { nutze: 'schachkrone', auf: 'bauer', hin: 'Setz dem kleinen hellen Bauern die Krone auf.', *tut(w) { const f = w.f('bauer'); f.halt('schachkrone', { y: -44, x: 1, vorn: true, s: .9 });
                w.ton('verwandeln', f); yield f.wachs(f.gr * 1.45, 1.2); f.s = f.gr * 1.45; f.miene = 'freude'; w.funken(f, 'stern', 20); w.ton('tusch', f); yield f.huepf(30, 2);
                f.lebe(runde(g => g.geh(5420, 1850), g => g.tu('nicken', 2), g => g.geh(5330, 1846), g => g.ruf('freude'), 2)); } }] },
        { id: 'toertchen', titel: 'Wer hat die Törtchen?', bild: 'toertchen', schwer: 3,
            text: 'Die Törtchen der Königin sind weg! Vier Wachen denken nach. Drei denken die Wahrheit. Nur wer die Törtchen hat, denkt eine Lüge.',
            ende: 'Alle bekommen ein Törtchen, sogar der Dieb. Die Königin hat zum ersten Mal gelächelt.', schritte: [
            { tipp: 'leererteller', hin: 'Vor dem Kartenschloss steht ein Tisch mit einem leeren Teller.', *tut(w) { w.funken('leererteller', 'schnipsel', 6); const f = w.hol('koenigin');
                yield [f.ruf('boese'), w.hol('leererteller').reagier('zittern')]; } },
            { alle: [{ tipp: 'wherz', hin: 'Frage die Wache mit den Herzen.', *tut(w) { yield w.hol('wherz').denk('sagt-herz-nicht', 3); yield 1.6;
                } }, { tipp: 'wblatt', hin: 'Frage die Wache mit den Blättern.', *tut(w) { yield w.hol('wblatt').denk('sagt-mond', 3); yield 1.6;
                } }, { tipp: 'wtasse', hin: 'Frage die Wache mit den Tassen.', *tut(w) { yield w.hol('wtasse').denk('sagt-blatt', 3); yield 1.6;
                } }, { tipp: 'wmond', hin: 'Frage die Wache mit den Monden.', *tut(w) { yield w.hol('wmond').denk('sagt-mond-nicht', 3); yield 1.6; } }] },
            { nimm: 'lupe', von: 'lupe', hin: 'Auf dem Richterpult liegt eine Lupe.' },
            { nutze: 'lupe', auf: 'wblatt', gibt: 'toertchen', wunsch: false,
                hin: 'Zwei Wachen beschuldigen jemanden. Beide können nicht recht haben. Wessen Gedanke muss die eine Lüge sein? Schau mit der Lupe nach!', *tut(w) { const f = w.f('wblatt');
                f.miene = 'staunen'; yield f.tu('erschrecken', 1); w.funken(f, 'schnipsel', 8); yield f.ruf('staunen'); yield f.denk('hungermaus', 2.6); yield f.tu('verbeugen', 1.6); f.miene = 'normal';
                f.bleib('steh'); } },
            { nutze: 'toertchen', auf: 'koenigin', wunsch: false, hin: 'Bring der Königin ihre Törtchen zurück.', *tut(w) { const f = w.f('koenigin'), d = w.hol('tortenberg'); da(d); yield d.erscheine();
                f.o.mine = 'freude'; f.miene = 'freude'; w.funken(d, 'herz', 14); w.ton('jubel', f); yield f.tu('klatschen', 2); w.hol('wblatt').lebe(runde(g => g.tu('essen', 3), g => g.ruf('freude'), 3));
                w.hol('wblatt').halt('kuchen', { s: .5, hand: 'H' }); f.lebe(runde(g => g.tu('tanzen', 2.4), g => g.ruf('freude'), g => g.denk('herz', 2), 2)); } }] }
    ];

    WW.welt('wunderland', {
        titel: 'Wunderland', farbe: TUE, breite: 6600, hoehe: 2000, start: [2960, 1470, 1],
        stimmung: { licht: ['#fff4dd', '#6a7fc4'], dunst: ['#c4e2da', '#24466a'], himmel: [['#62b3b6', '#bfe4d4', '#fbe4c0'], ['#0a1c38', '#1c4a68', '#7c3c68']] },
        orte: [{ id: 'bau', name: 'Kaninchenbau', x: 600, y: 1450, r: 800, klang: { garten: 1, zimmer: .4 } }, { id: 'uhren', name: 'Uhrenbaum', x: 1760, y: 900, r: 800, klang: { uhren: 1 } },
            { id: 'teich', name: 'Tränenteich', x: 1760, y: 1720, r: 700, klang: { see: 1 } }, { id: 'tee', name: 'Teegesellschaft', x: 2960, y: 1550, r: 850, klang: { tee: 1 } }, { id: 'pilze',
            name: 'Pilzwald', x: 4060, y: 1400, r: 800, klang: { pilze: 1 } }, { id: 'treppen', name: 'Verkehrte Treppen', x: 5080, y: 1150, r: 800, klang: { treppen: 1 } }, { id: 'insel',
            name: 'Insel am Himmel', x: 5100, y: 200, r: 700, klang: { wolken: 1 } }, { id: 'schloss', name: 'Kartenschloss', x: 6080, y: 950, r: 700, klang: { saal: 1 } }, { id: 'rasen',
            name: 'Krocketrasen', x: 6080, y: 1700, r: 700, klang: { garten: 1 } }],
        bilder() { figuren(); bilderBoden(); bilderBau(); bilderUhren(); bilderTee(); bilderPilz(); bilderTreppen(); bilderSchloss(); }, bau, schritt, such: SUCH, dinge: DINGE, raetsel: RAETSEL,
        kaninchen: [[600, 1800, 'haupt', 1], [900, 1860, 'haupt', -1], [1480, 1216, 'haupt', -1], [2110, 1218, 'haupt', 1], [2420, 1740, 'haupt', 1], [3580, 1800, 'haupt', 1], [3850, 1690, 'haupt', -1],
            [4300, 1860, 'haupt', 1], [4560, 1620, 'haupt', -1], [5560, 1780, 'haupt', 1], [6180, 1700, 'haupt', -1], [6120, 1240, 'haupt', 1]]
    });
})();
