/* WimmelWELT - welten/zauberwald.js: the enchanted forest at night. Six places from left to right:
   mushroom clearing with the badger's den (0-1150), tree house village on the giant tree (1150-2600), owl post (2600-3450),
   glowing lake (3450-4600), troll bridge (4600-5250), the sleeping stone giant with the star gazer (5250-6000). */
(function () {
    'use strict';
    const WW = self.WW, B = WW.bild, T = WW.teile, P = WW.puppe, F = WW.figurtyp, { kreis, oval, recht, rund, viel, glatt, stern, funkel, herz, tropfen, mond, blatt, bogen, wolke } = WW.form, TI = WW.TINTE,
        { hell, dunkel, misch } = WW.farbe;
    const RINDE = '#73533f', HOLZ = '#a5764a', MOOS = '#6f9a4d', TANNE = '#3d7a62', TUERKIS = '#5ff0d8', VIOLETT = '#b58cf5', LATERNE = '#ffbf5a', KLEIN = { kante: 1, schatten: 1.8 }, MINI = { kante: .7, schatten: 1 };

    // ---------- small drawing helpers ----------
    /** many leaves in one piece of card along a line of points */
    const blaetter = (p, l, r) => { let d = ''; for (let i = 0; i < p.length; i += 2) { d += blatt(p[i], p[i + 1], l * r.von(.7, 1.15), l * .36, r.von(0, 6.28)); } return d; };
    /** a fern frond from x, y: length l, direction w, bend q */
    function wedel(k, x, y, l, w, q, farbe) {
        let d = '', m = `M${x} ${y}`; const n = 11; let u = x, v = y; for (let i = 1; i <= n; i++) { const t = i / n, a = w + q * t * t; u += Math.cos(a) * l / n; v += Math.sin(a) * l / n;
            m += `L${u.toFixed(1)} ${v.toFixed(1)}`; if (i > 1) { const g = l * .26 * Math.sin(Math.PI * (1 - t * .86)) + 3; d += blatt(u, v, g, g * .26, a - 1.15) + blatt(u, v, g, g * .26, a + 1.15); } }
        k.teil(d, farbe, { kante: 1, schatten: 2.4 }); k.linie(m, dunkel(farbe, .35), Math.max(1.4, l * .02));
    }
    function farn(k, o) { const r = WW.zufall('farn' + (o.saat || 1)), n = o.n || 6, l = o.l || 90;
        for (let i = 0; i < n; i++) { const t = n === 1 ? .5 : i / (n - 1), w = -Math.PI + .35 + t * (Math.PI - .7);
        wedel(k, (t - .5) * 10, 0, l * r.von(.78, 1.08) * (1 - Math.abs(t - .5) * .3), w, (t - .5) * 1.5, misch(o.farbe || '#2f6f52', i % 2 ? '#a8d06a' : '#143040', r.von(.05, .24))); } }
    /** hanging or climbing ivy along points */
    function efeu(k, p, o) { o = o || {}; const r = WW.zufall('efeu' + p.length + p[0] + (o.saat || 1)), weg = glatt(p); k.linie(weg, '#4a3a30', o.dick || 2.6); const g = WW.lies(weg).teile[0].p, l = [];
        for (let i = 0; i < g.length; i += 4) { l.push(g[i] + r.von(-4, 4), g[i + 1] + r.von(-4, 4)); } k.teil(blaetter(l, o.l || 15, r), o.farbe || '#4f8a5a', { kante: .9, schatten: 2 });
        if (o.blueten) { for (let i = 0; i < l.length; i += 10) { T.bluete(k, { x: l[i], y: l[i + 1], r: 4.6, farbe: o.blueten }); } } }
    /** bark lines and knots on a trunk between x0..x1, y0..y1 */
    function borke(k, x0, x1, y0, y1, n, saat) { const r = WW.zufall('borke' + (saat || 1)); let d = '', e = '';
        for (let i = 0; i < n; i++) { const x = r.von(x0, x1), y = r.von(y0, y1), l = r.von(26, 90), q = r.von(-7, 7); d += `M${x} ${y}q${q} ${l * .5} ${q * .4} ${l}`;
        if (i % 3 === 0) { e += `M${x + 5} ${y + 4}q${q} ${l * .5} ${q * .4} ${l * .8}`; } } k.linie(d, '#2e1d2e', 2.2, { a: .5 }); k.linie(e, '#e8c79a', 1.4, { a: .35 }); }
    const astloch = (k, x, y, r) => { k.teil(oval(x, y, r, r * 1.3), '#8a6248', { kante: 1, schatten: 2 }); k.druck(oval(x, y, r * .7, r), '#2a1a2c');
        k.linie(`M${x - r * 1.3} ${y - r * 1.2}Q${x} ${y - r * 2} ${x + r * 1.3} ${y - r * 1.1}M${x - r * 1.2} ${y + r * 1.4}Q${x} ${y + r * 2} ${x + r * 1.3} ${y + r * 1.2}`, '#2e1d2e', 1.8, { a: .5 }); };
    const moosfleck = (k, x, y, b, h, s) => k.teil(wolke(x, y, b, h, s || 3), MOOS, { muster: 'blatt', mg: 7, kante: .9, schatten: 2 });
    const laub = (k, b, h, f, s) => { k.teil(wolke(-b * .2, h * .1, b * .62, h * .72, s), misch(f, '#122a3c', .34), { muster: 'blatt', mg: 15 });
        k.teil(wolke(b * .22, h * .06, b * .56, h * .7, s + 2), misch(f, '#122a3c', .2), { muster: 'blatt', mg: 15 }); k.teil(wolke(-b * .04, -h * .16, b * .62, h * .62, s + 5), f, { muster: 'blatt', mg: 15 });
        k.teil(wolke(b * .06, -h * .3, b * .34, h * .28, s + 7), hell(f, .14), { muster: 'blatt', mg: 13, kante: 1.4 }); };
    const eichel = (k, x, y, g, f) => k.g(x, y, 0, g, q => { q.teil('M-7 -2Q-7 9 0 13Q7 9 7 -2Z', f || '#d19a4e', MINI); q.teil('M-8.500 -2Q-8 -10 0 -10Q8 -10 8.500 -2Q0 1 -8.500 -2Z', '#7a5236', MINI);
        q.linie('M0 -10v-4', '#5a3a2c', 1.8); });
    /** arched room: walls, floor boards, lamp */
    function stube(k, b, h, wand, boden, o) { o = o || {}; const d = o.form || `M${-b / 2} 0V${-h * .55}Q${-b / 2} ${-h} 0 ${-h}Q${b / 2} ${-h} ${b / 2} ${-h * .55}V0Z`;
        k.teil(d, [dunkel(wand, .36), dunkel(wand, .06)], { muster: o.muster || 'holz', mg: o.mg || 18, mf: o.mf });
        k.teil(viel(-b / 2 + 2, 0, -b / 2 + 16, -18, b / 2 - 16, -18, b / 2 - 2, 0), boden, { muster: 'bretter', mg: 6, kante: 1, schatten: 0 }); }
    const bord = (k, x, y, b) => k.teil(rund(x - b / 2, y, b, 6, 1), '#8a5f3e', KLEIN);
    const auf = (k, x, y, s, fn, dreh) => k.g(x, y, dreh || 0, s, fn);
    // six signs for the lock of the old chest and the letter boxes
    const ZEICHEN = [stern(0, 0, 12, 5.4), blatt(-12, 3, 25, 10, -.3) + 'M0 0', tropfen(0, 4, 9), mond(2, 0, 12), 'M-13 0Q-12 -13 0 -14Q12 -13 13 0Q0 -4 -13 0ZM-4 -2H4L5 12H-5Z', herz(0, 1, 10)],
        ZFARBE = ['#ffd45a', '#8ad06a', '#6fc8f0', '#fff0b8', '#f08a7a', '#f08ac0'];
    // star pictures: points and lines; order = 0 owl, 1 fish, 2 mushroom, 3 crown
    const STERNBILD = [
        { p: [-90, -120, 90, -120, -60, -70, 60, -70, 0, -40, -80, 40, 80, 40, 0, 110], l: [0, 2, 2, 3, 3, 1, 0, 5, 1, 6, 5, 7, 6, 7, 2, 4, 3, 4], g: [2, 3] },
        { p: [-140, -50, -140, 60, -70, 0, 20, -70, 110, -30, 150, 10, 100, 50, 20, 70], l: [0, 2, 1, 2, 0, 1, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 2], g: [4] },
        { p: [-130, 0, -80, -90, 0, -120, 80, -90, 130, 0, -34, 6, 34, 6, -40, 110, 40, 110], l: [0, 1, 1, 2, 2, 3, 3, 4, 0, 5, 5, 6, 6, 4, 5, 7, 6, 8, 7, 8], g: [2] },
        { p: [-120, -80, -50, -10, 0, -110, 50, -10, 120, -80, 90, 80, -90, 80], l: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 0], g: [0, 2, 4] }];
    const sternbild = (k, i, s, f, w) => { const b = STERNBILD[i], q = (j) => `${b.p[j * 2] * s} ${b.p[j * 2 + 1] * s}`; let d = '';
        for (let j = 0; j < b.l.length; j += 2) { d += `M${q(b.l[j])}L${q(b.l[j + 1])}`; } k.linie(d, f, w, { a: .8 });
        for (let j = 0; j < b.p.length / 2; j++) { k.druck(funkel(b.p[j * 2] * s, b.p[j * 2 + 1] * s, (b.g.includes(j) ? 24 : 15) * s), f); } };
    // the same four signs as carvings
    const RUNE = [k => { k.linie('M-20 -26L-12 -18H12L20 -26V6Q14 24 0 24Q-14 24 -20 6Z', '#eafff4', 4); k.linie(kreis(-8, -4, 5.5) + kreis(8, -4, 5.5) + 'M-3 5L0 11L3 5', '#eafff4', 3); },
        k => k.linie('M-26 -12L-12 0L-26 12ZM-12 0Q4 -20 26 0Q4 20 -12 0M12 -3v.1', '#eafff4', 4), k => k.linie('M-24 0Q-22 -24 0 -25Q22 -24 24 0Q0 -7 -24 0M-7 -2L-8 22H8L7 -2', '#eafff4', 4),
        k => k.linie('M-22 18L-26 -16L-10 0L0 -22L10 0L26 -16L22 18Z', '#eafff4', 4)];

    // =====================================================================================================================
    function bilderGrund() {
        const gras = (k, x, y, r) => { if (r() < .75) { k.g(x, y + 5, 0, 1, q => T.grasbueschel(q, { b: r.von(26, 56), h: r.von(14, 30), farbe: r() < .5 ? '#4f8560' : '#6b9a58', saat: x })); } };
        WW.boden('b-berg', { x1: -1400, x2: 7400, tief: 900, farbe: '#5f86a6', muster: 'schraffur', mg: 16, ma: .35, wellig: 240, lang: 1000 });
        WW.boden('b-mitte', { x1: -900, x2: 6900, tief: 800, farbe: '#4f7f86', muster: 'blatt', mg: 20, wellig: 70, lang: 640, saat: 3 });
        WW.boden('b-hinten', { x1: -400, x2: 6400, tief: 700, farbe: '#4a7a66', wellig: 34, saat: 5, abstand: 80, saum: gras });
        WW.boden('b-grund', { x1: -300, x2: 6300, tief: 480, farbe: ['#6a9a68', '#2c4a44'], wellig: 16, saat: 2, abstand: 66, saum: gras });
        WW.boden('b-pfad', { x1: -300, x2: 3480, tief: 300, farbe: ['#a89078', '#5a4650'], muster: 'pflaster', mg: 34, wellig: 12, saat: 7, abstand: 60, saum: (k, x, y, r) => {
            if (r() < .5) { k.g(x, y + 7, 0, 1, q => T.stein(q, { b: r.von(20, 44), h: r.von(10, 18), saat: x, farbe: '#8f93a4', moos: r() < .5 })); } else { gras(k, x, y, r); } } });
        WW.boden('b-wiese', { x1: -300, x2: 6300, tief: 330, farbe: ['#5c9468', '#27453f'], wellig: 22, saat: 4, abstand: 52, saum: gras });
        WW.boden('b-hang', { x1: -300, x2: 1080, tief: 400, farbe: ['#80694f', '#4a3440'], muster: 'wellen', mg: 74, ma: .55, wellig: 18, saat: 6, abstand: 34, oben: 40, saum: (k, x, y, r) => {
            k.teil(wolke(x, y + 8, 62, r.von(24, 44), x & 63), r() < .5 ? '#5f9560' : '#4f8560', { muster: 'gras', mg: 12, kante: 1.6, schatten: 4 });
            if (r() < .4) { k.g(x, y - 4, 0, 1, q => T.grasbueschel(q, { b: 34, h: 26, farbe: '#6fa35c', saat: x })); } } });
        WW.boden('b-huegel', { x1: 5190, x2: 6300, tief: 420, farbe: ['#7f8576', '#3f4456'], muster: 'stein', mg: 50, ma: .8, wellig: 22, saat: 8, abstand: 36, oben: 40, saum: (k, x, y, r) => {
            k.teil(wolke(x, y + 7, 60, r.von(22, 40), x & 63), r() < .5 ? '#5a8f66' : '#6b9a5a', { muster: 'gras', mg: 12, kante: 1.6, schatten: 4 }); } });
        for (const [n, f, m] of [['b-see1', '#3f8fa8', 3], ['b-see2', '#357f9e', 5], ['b-see3', '#2f7294', 8], ['b-see4', '#2a6688', 11]]) {
            WW.boden(n, { x1: 3400, x2: 4700, tief: 200, farbe: [hell(f, .22), dunkel(f, .16)], muster: 'wellen', mg: 40, mf: 'rgba(190,255,246,.35)', wellig: 13, lang: 150, saat: m, kf: '#c8f4ee' }); }
        WW.boden('b-bach', { x1: 4680, x2: 5290, tief: 200, farbe: ['#58a6b8', '#2a6688'], muster: 'wellen', mg: 32, mf: 'rgba(200,255,250,.45)', wellig: 10, lang: 120, saat: 4, kf: '#c8f4ee' });
        WW.boden('b-vorn', { x1: -400, x2: 6400, tief: 260, farbe: ['#3f6f58', '#1f3a3c'], wellig: 26, saat: 12, abstand: 44, saum: (k, x, y, r) => {
            k.g(x, y + 8, 0, 1, q => T.grasbueschel(q, { b: r.von(40, 74), h: r.von(24, 52), farbe: r() < .5 ? '#3f7656' : '#57885a', saat: x })); } });

        // sky
        B('mond', k => { k.leuchte(kreis(0, 0, 200), '#fff2c4', { r: 1500, tag: ['#f4f0e2', '#dfe2da'], weich: 60, flacker: 0 });
            for (const [x, y, r] of [[-70, -90, 30], [70, -70, 44], [100, 60, 26], [-110, 50, 34], [-10, 120, 28]]) { k.druck(kreis(x, y, r), '#cdb27c', { a: .28 }); }
            k.linie('M-70 -8Q-48 14 -26 -8M26 -8Q48 14 70 -8', '#8a7048', 9, { a: .8 }); k.linie('M-24 58Q0 78 30 54', '#8a7048', 8, { a: .8 });
            k.druck(oval(-78, 28, 24, 14) + oval(80, 26, 24, 14), '#f0a890', { a: .4 }); });
        B('sonne', k => { k.druck(kreis(0, 0, 300), '#fff0c0', { a: .35, weich: 60 }); k.teil(stern(0, 0, 250, 190, 18), '#ffd982', { kante: 7, schatten: 0 });
            k.teil(kreis(0, 0, 165), '#ffe9ae', { kante: 6, schatten: 8 }); k.auge(-56, -20, 26, { iris: '#c07a2c', lid: .4, lidfarbe: '#ffe0a0' });
            k.auge(56, -20, 26, { iris: '#c07a2c', lid: .4, lidfarbe: '#ffe0a0' }); k.linie('M-50 50Q0 92 52 48', '#a0602c', 11); k.druck(oval(-96, 30, 26, 16) + oval(96, 30, 26, 16), '#f59a70', { a: .5 }); });
        B('sterne1', k => { const r = WW.zufall('st1'); for (let i = 0; i < 26; i++) {
            k.leuchte((i % 5 ? kreis : funkel)(r.von(-430, 430), r.von(-330, 330), i % 5 ? r.von(3, 7) : r.von(16, 30)), i % 3 ? '#e8f4ff' : '#ffeec0', { r: 0, weich: 8, tag: '#dfe8e4' }); } });
        B('sterne2', k => { const r = WW.zufall('st2'); for (let i = 0; i < 24; i++) {
            k.leuchte((i % 6 ? kreis : funkel)(r.von(-430, 430), r.von(-330, 330), i % 6 ? r.von(3, 7) : r.von(16, 34)), i % 4 ? '#dff0ff' : '#e0ccff', { r: 0, weich: 8, tag: '#dfe8e4' }); } });
        STERNBILD.forEach((b, i) => { const s = 1.45, q = j => `${b.p[j * 2] * s} ${b.p[j * 2 + 1] * s}`; let d = ''; for (let j = 0; j < b.l.length; j += 2) { d += `M${q(b.l[j])}L${q(b.l[j + 1])}`; }
            const punkte = k => { for (let j = 0; j < b.p.length / 2; j++) { const g = b.g.includes(j);
                k.leuchte((g ? funkel : kreis)(b.p[j * 2] * s, b.p[j * 2 + 1] * s, g ? 40 : 13), g ? '#ffe9a0' : '#e4f6ff', { r: 0, weich: 14 }); } };
            const linien = (k, a, w) => { const g = WW.lies(d); for (const t of g.teile) { const [x, y, u, v] = t.p, l = Math.hypot(u - x, v - y), nx = -(v - y) / l * w, ny = (u - x) / l * w;
                k.leuchte(viel(x + nx, y + ny, u + nx, v + ny, u - nx, v - ny, x - nx, y - ny), '#9fd8ff', { r: 0, a, weich: 4 }); } };
            B('sb' + i, k => { linien(k, .35, 1.6); punkte(k); }); B('sb' + i + 'x', k => { linien(k, 1, 4); punkte(k); }); });
        B('schnuppe', k => { k.leuchte('M0 0Q-150 -36 -420 -150Q-140 -70 0 0Z', '#cfeaff', { r: 0, a: .8, weich: 14 }); k.leuchte(funkel(0, 0, 60), '#fff6d0', { r: 300, weich: 20 }); });
        B('wolke1', k => { T.wolke(k, { b: 620, h: 170, farbe: '#a9c0d0' }); }); B('wolke2', k => { T.wolke(k, { b: 460, h: 130, saat: 4, farbe: '#b9c2dc' }); });
        // acorn airship of the owl post, a skein of geese
        B('luftschiff', k => { k.linie('M-70 -40L-34 34M70 -40L34 34M-20 -20L-14 34M20 -20L14 34', '#d8b98a', 2.6);
            k.teil('M-128 -92Q-120 -166 0 -172Q104 -168 132 -104Q142 -92 132 -80Q104 -22 0 -18Q-120 -22 -128 -92Z', ['#e0b06a', '#a8743f'], { muster: 'quer', mg: 30, mf: 'rgba(110,60,30,.16)' });
            k.teil('M-40 -169Q-130 -160 -134 -92Q-130 -26 -40 -20Q-66 -92 -40 -169Z', '#7a5236', { muster: 'schuppen', mg: 17 }); k.band('M-134 -94H-158', '#5a3d3c', 9, KLEIN);
            k.teil(blatt(-150, -94, 54, 20, -2.2) + blatt(-150, -94, 54, 20, 2.2), '#5a9a5a', { kante: 1.6, muster: 'blatt', mg: 8 }); k.teil(rund(14, -124, 74, 48, 5), '#f3e6c4', { kante: 1.6 });
            k.linie('M14 -124L51 -94L88 -124', '#a9825a', 3); k.teil(kreis(51, -94, 8), '#c23b4a', KLEIN);
            k.g(6, 34, 0, .62, q => { q.teil('M-26 -56L-15 -46H17L28 -56Q30 -30 26 -14Q16 1 0 0Q-18 1 -25 -14Q-29 -30 -26 -56Z', '#a07a56', { muster: 'fell', mg: 7 }); q.auge(-9, -28, 9, { iris: '#f0b43c' });
                q.auge(12, -28, 9, { iris: '#f0b43c' }); q.teil('M-3 -20H6L2 -8Z', '#e8a33c', MINI); q.teil('M-24 -44Q0 -66 26 -44L22 -40Q0 -54 -20 -40Z', '#5a3a2c', KLEIN); });
                k.teil('M-48 30H48L38 66H-38Z', '#b98a5a', { muster: 'karo', mf: 'rgba(90,45,20,.4)', mg: 10 }); k.teil(rund(-53, 25, 106, 10, 4), '#8a5f3e', KLEIN); k.linie('M46 40H64', '#5a3a2c', 2.4);
                k.leuchte(oval(64, 52, 9, 11), LATERNE, { r: 210, flacker: .3 }); });
        B('gaense', k => { for (const [x, y] of [[0, 0], [-90, 46], [-180, 96], [-84, -50], [-172, -104], [-262, -150]]) {
            k.teil(`M${x} ${y}Q${x - 26} ${y - 40} ${x - 66} ${y - 34}Q${x - 40} ${y - 10} ${x - 34} ${y + 4}Q${x - 52} ${y + 14} ${x - 58} ${y + 34}Q${x - 20} ${y + 26} ${x - 6} ${y + 9}L${x + 34} ${y + 3}Z`,
            '#f3ead6', { kante: 3, schatten: 0 }); } });
        // far forest
        B('fernwald1', k => { const r = WW.zufall('fw1'); for (let i = 0; i < 9; i++) { const x = -330 + i * 82 + r.von(-14, 14), h = r.von(260, 520);
            k.g(x, r.von(0, 24), 0, 1, q => T.baum(q, { art: 'tanne', h, b: h * .42, farbe: i % 2 ? '#4f8590' : '#437684', saat: i, stufen: 5 })); } });
        B('fernwald2', k => { const r = WW.zufall('fw2'); for (let i = 0; i < 7; i++) { const x = -300 + i * 100 + r.von(-14, 14), h = r.von(230, 430);
            k.g(x, r.von(0, 24), 0, 1, q => T.baum(q, { art: i % 3 ? 'tanne' : 'pappel', h, b: h * .5, farbe: i % 2 ? '#5a8f98' : '#4a7c8c', saat: i + 9, stufen: 4 })); } });
        B('fernlicht', k => { k.teil(viel(-26, 0, -26, -34, 0, -58, 26, -34, 26, 0), '#4a5a74', { kante: 2 }); k.leuchte(rund(-9, -30, 18, 20, 3), LATERNE, { r: 160 });
            k.teil(viel(-34, -30, 0, -66, 34, -30, 26, -28, 0, -54, -26, -28), '#37506a', { kante: 1.6 }); });
        B('fernschloss', k => { for (const [x, b, h] of [[-90, 50, 190], [70, 56, 240], [-10, 90, 150], [130, 40, 130]]) {
            k.g(x, 0, 0, 1, q => { q.teil(recht(-b / 2, -h, b, h), '#6f8aa8', { muster: 'stein', mg: 24 }); q.teil(viel(-b / 2 - 8, -h, 0, -h - b * 1.5, b / 2 + 8, -h), '#56658f');
            q.leuchte(bogen(0, -h * .6, 14, 26), LATERNE, { r: 90 }); }); } });
        // big trunks in the middle distance
        const riesenstamm = (n, b, h, f, extra) => B(n, k => { k.teil(glatt([-b * .9, 20, -b * .5, -h * .16, -b * .42, -h * .5, -b * .46, -h, b * .44, -h, b * .42, -h * .5, b * .54, -h * .14, b * .95, 20, b * .3,
            34, -b * .3, 34], true), f, { muster: 'stroh', mg: 46, ma: .5, grad: 'h' }); borke(k, -b * .36, b * .36, -h * .94, -h * .1, 26, n); extra(k); });
        riesenstamm('mstamm1', 170, 880, '#5a7078', k => { astloch(k, 20, -560, 20); moosfleck(k, -50, -120, 90, 60); efeu(k, [-60, -10, -30, -200, -70, -380, -20, -560, -60, -760], { farbe: '#4f8a78' }); });
        riesenstamm('mstamm2', 130, 860, '#64707e', k => { astloch(k, -10, -300, 16); moosfleck(k, 30, -80, 80, 50, 8);
            for (let i = 0; i < 4; i++) { k.teil(`M46 ${-420 - i * 34}q44 -16 52 8q-30 8 -52 4Z`, '#c9a27a', KLEIN); } });
        riesenstamm('stamm2', 170, 790, '#85604a', k => { astloch(k, 24, -300, 17); moosfleck(k, -40, -90, 90, 60, 5); efeu(k, [50, -10, 40, -160, 64, -300, 40, -440], { l: 18 });
            for (let i = 0; i < 3; i++) { k.teil(`M-62 ${-200 - i * 40}q-46 -14 -50 8q28 8 50 4Z`, '#d8a86a', KLEIN); } });
        B('mfenster', k => { k.fenster(0, 0, 34, 46, { form: 'bogen', rahmen: '#4a4a52' }); k.teil(rund(-30, 6, 60, 9, 3), '#6b5a5a', KLEIN);
            for (let i = 0; i < 5; i++) { T.bluete(k, { x: -22 + i * 11, y: 3, r: 5, farbe: '#b58cf5' }); } });
        B('mtuer', k => { T.tuer(k, { b: 46, h: 78, farbe: '#5a7a7a', form: 'rund', rahmen: '#7a7f8a' }); });
        B('mkrone1', k => laub(k, 640, 420, '#4f8a86', 3)); B('mkrone2', k => laub(k, 560, 380, '#477f7a', 11));
        // trees behind the main plane
        B('tanne1', k => T.baum(k, { art: 'tanne', h: 470, b: 230, farbe: '#3f7f6c', stufen: 6 })); B('tanne2', k => T.baum(k, { art: 'tanne', h: 360, b: 200, farbe: '#4a8a6c', stufen: 5, saat: 4 }));
        B('birke', k => { k.teil(glatt([-22, 6, -13, -120, -15, -330, 10, -330, 13, -120, 24, 6], true), '#d9dccd', { grad: 'h' });
            for (let i = 0; i < 11; i++) { k.linie(`M${i % 2 ? -10 : 0} ${-30 - i * 27}h${8 + (i * 5) % 8}`, '#4a4452', 3.4); } k.auge(-4, -170, 4); k.auge(7, -170, 4); k.linie('M-4 -158q6 5 11 0', TI, 1.6);
            auf(k, 0, -400, 1, q => laub(q, 250, 230, '#7fa862', 6)); });
        B('buche', k => T.baum(k, { h: 420, b: 330, farbe: '#4f8a62', saat: 5 })); B('kahlbaum', k => T.baum(k, { art: 'kahl', h: 380, stamm: '#5f5566', saat: 3 }));
        // canopy that hangs into the picture from above
        B('dach1', k => { k.band('M-420 -30Q-200 20 60 0Q260 -20 430 40', RINDE, 26);
            k.teil(blaetter([-380, 10, -330, 40, -280, 20, -230, 50, -190, 30, -140, 60, -90, 26, -40, 48, 10, 30, 60, 62, 120, 30, 170, 52, 230, 26, 290, 50, 340, 40, 400, 70, -300, -10, -100, -10, 100, -20, 300, 0],
            90, WW.zufall('d1')), '#3f7f62', { muster: 'blatt', mg: 12, kante: 1.6 });
            k.teil(blaetter([-350, 0, -260, 10, -160, 10, -60, 6, 40, 6, 140, 4, 250, 6, 350, 20], 70, WW.zufall('d2')), '#5c9a66', { kante: 1.4 }); });
        B('dach2', k => { k.band('M-380 20Q-160 -30 0 6Q200 40 400 -20', RINDE, 22); const r = WW.zufall('d3');
            for (let i = 0; i < 9; i++) { wedel(k, -340 + i * 84, i % 2 ? 0 : 10, r.von(110, 190), 1.57 + r.von(-.35, .35), r.von(-.4, .4), misch('#3f7f62', '#9ac06a', r.von(0, .4))); } });
        // small green things
        B('farn1', k => farn(k, { l: 96, n: 7 })); B('farn2', k => farn(k, { l: 70, n: 5, saat: 5, farbe: '#3f8a52' })); B('farn3', k => farn(k, { l: 170, n: 7, saat: 8, farbe: '#28604c' }));
        B('leuchtfarn', k => { for (let i = 0; i < 5; i++) { const t = i / 4 - .5, x = t * 116, y = -76 + Math.abs(t) * 60; k.band(`M${t * 12} 0Q${t * 60} ${-60} ${x} ${y}`, '#3f7a6a', 4, KLEIN);
            k.linie(`M${x} ${y}q${t < 0 ? -20 : 20} -4 ${t < 0 ? -16 : 16} 14q${t < 0 ? 4 : -4} 9 ${t < 0 ? 10 : -10} 4`, '#3f7a6a', 3.6);
            k.leuchte(kreis(x + (t < 0 ? -9 : 9), y + 11, 8), i % 2 ? TUERKIS : '#9af07a', { r: 90 }); } });
        B('gras1', k => T.grasbueschel(k, { b: 80, h: 34, farbe: '#5f9a5c' })); B('gras2', k => T.grasbueschel(k, { b: 60, h: 28, farbe: '#4f8a68', saat: 4, blueten: '#c9b4ff' }));
        B('klee', k => { for (let i = 0; i < 7; i++) { const x = -36 + i * 12, y = -10 - (i * 7) % 16; k.linie(`M${x} 2V${y}`, '#4a8a52', 1.8);
            for (const w of [-1.57, .5, 2.64]) { k.teil(herz(x + Math.cos(w) * 5, y + Math.sin(w) * 5, 4.4), i === 3 ? '#8fd06a' : '#5fa35a', MINI); } } });
        B('pusteblumen', k => { for (const [x, h] of [[-22, 54], [4, 76], [26, 46]]) { k.g(x, 0, x * .006, 1, q => T.blume(q, { h, art: 'loewenzahn', r: 13 })); } });
            B('sternblumen', k => { for (const [x, h, f] of [[-24, 34, '#f3ead6'], [-6, 48, '#b8a4f4'], [16, 38, '#f3ead6'], [32, 28, '#8fc8f0']]) { k.g(x, 0, x * .005, 1, q => T.blume(q, { h, farbe: f, n: 5, r: 9 })); } });
        B('astholz', k => { k.band('M-52 0Q-10 -14 48 -8', RINDE, 9); k.band('M-6 -10Q10 -26 30 -30', RINDE, 5); k.teil(blaetter([32, -30, 26, -34, 50, -8], 17, WW.zufall('ah')), '#7fb05a', KLEIN); });
            B('fliegenpilz', k => { T.pilz(k, { h: 46, b: 48 }); k.g(24, 2, .1, 1, q => T.pilz(q, { h: 24, b: 26 })); });
        B('moosstein', k => { T.stein(k, { b: 90, h: 54, moos: true, farbe: '#7f8798' }); k.auge(-8, -22, 3.4, { zu: true }); k.auge(12, -22, 3.4, { zu: true }); });
            B('kiesel', k => { T.stein(k, { b: 44, h: 22, saat: 3, farbe: '#98a0ae' }); k.g(34, 4, 0, 1, q => T.stein(q, { b: 30, h: 16, saat: 5, farbe: '#7f8798' })); });
        B('wurzel1', k => k.teil('M-120 6Q-80 -36 -30 -30Q10 -60 40 -24Q90 -20 120 6Q80 -4 56 4Q20 -14 -8 2Q-40 -12 -66 4Q-90 0 -120 6Z', RINDE, { muster: 'holz', mg: 10 }));
        B('pfuetze', k => { k.teil(glatt([-70, 0, -40, -15, 10, -12, 60, -14, 78, 2, 30, 13, -30, 12], true), ['#7fb8c8', '#3f7a98'], { kante: 1.2, schatten: 0, kf: '#b9c9b9' });
            k.leuchte(funkel(-22, -2, 6), '#ffffff', { r: 0 }); k.leuchte(funkel(28, 2, 8), '#fff0b8', { r: 0 }); k.linie('M-44 3q14 4 30 1M6 -6q18 -3 34 0', '#d8f4f4', 1.4, { a: .7 }); });
        B('blaetterhaufen', k => { const r = WW.zufall('bh'), p = []; for (let i = 0; i < 40; i++) { const x = r.von(-60, 60); p.push(x, -r() * (44 - Math.abs(x) * .6)); }
            k.teil(blaetter(p.slice(0, 40), 26, r), '#a8683c', KLEIN); k.teil(blaetter(p.slice(40), 24, r), '#d49a4a', KLEIN); });
        for (const [n, f, l] of [['pilze-t', '#43c8c0', true], ['pilze-v', '#a06ae0', true], ['pilze-b', '#b0673c', false]]) {
            B(n, k => { for (const [x, h, w] of [[-26, 34, -.15], [22, 28, .16], [0, 52, 0], [40, 18, .2]]) { k.g(x, 0, w, 1, q => T.pilz(q, { h, b: h * 1.05, farbe: f, licht: l, punkte: l ? '#eafff8' : '#f0dcb8' }));
            } }); }
        B('glockenblume', k => { k.band('M0 0Q-6 -50 14 -88Q22 -104 40 -100', '#4a8a62', 4, KLEIN); k.band('M0 -10Q-10 -40 -34 -56', '#4a8a62', 3.4, KLEIN);
            for (const [x, y, s] of [[40, -98, 1], [20, -84, .8], [-35, -54, .85]]) {
            k.g(x, y, 0, s, q => { q.leuchte('M0 -4Q15 0 14 22L7 17L0 25L-7 17L-14 22Q-15 0 0 -4Z', '#7ab0ff', { r: 110, tag: ['#b8c8f8', '#7a8ae0'] }); q.linie('M0 20v8', '#fff0b8', 2.4); }); }
            k.teil(blatt(0, -4, 44, 13, -.5) + blatt(0, -4, 40, 12, -2.5), '#4a8a62', KLEIN); });
        B('lichtknospe', k => { k.band('M0 0Q4 -24 0 -44', '#4a8a62', 4, KLEIN); k.teil(blatt(0, -6, 34, 11, -.6) + blatt(0, -6, 34, 11, -2.5), '#5a9a62', KLEIN);
            k.teil('M0 -72Q-15 -58 -10 -42Q0 -36 10 -42Q15 -58 0 -72Z', '#7a5ab0', KLEIN); });
        B('lichtknospe-auf', k => { k.band('M0 0Q4 -24 0 -44', '#4a8a62', 4, KLEIN); k.teil(blatt(0, -6, 34, 11, -.6) + blatt(0, -6, 34, 11, -2.5), '#5a9a62', KLEIN);
            for (const w of [-1.1, 1.1, -.55, .55, 0]) { k.g(0, -44, w, 1, q => q.leuchte('M0 4Q-13 -14 0 -40Q13 -14 0 4Z', '#c89aff', { r: 0, tag: ['#e0c4ff', '#a880e0'] })); }
            k.leuchte(kreis(0, -50, 9), '#fff0a0', { r: 170 }); });
        // lamps
        B('astlaterne', k => { k.band('M0 4Q-12 -80 -2 -150Q8 -196 52 -186', RINDE, 11); k.band('M-6 -96Q-26 -110 -30 -134', RINDE, 5);
            k.teil(blaetter([-30, -136, -24, -128, 4, -180, 20, -192], 18, WW.zufall('al')), '#5a9a62', KLEIN); k.linie('M52 -186v16', TI, 2);
            k.g(52, -170, 0, 1, q => { q.teil('M-13 8Q-12 -4 0 -5Q12 -4 13 8Z', '#7a5236', KLEIN); q.leuchte('M-13 8H13Q14 30 0 42Q-14 30 -13 8Z', LATERNE, { r: 240, flacker: .3, tag: ['#f6e0a8', '#d9b066'] });
            q.linie('M-13 8Q0 14 13 8M0 10V40', '#7a5236', 1.8); }); });
        B('pilzlampe', k => { k.teil('M-9 0Q-6 -60 -10 -112H10Q6 -60 10 0Z', '#dccdb0', { muster: 'fell', mg: 8 });
            k.leuchte('M-46 -104Q-42 -152 0 -154Q42 -152 46 -104Q0 -118 -46 -104Z', '#f0a050', { r: 230, flacker: .2, tag: ['#f4c890', '#d88a4a'] });
            for (const [x, y, r] of [[-22, -126, 6], [6, -138, 7], [26, -122, 5]]) { k.druck(kreis(x, y, r), '#fff4dc'); } k.linie('M-34 -108L-10 -100M34 -108L10 -100', '#a8784c', 1.6); });
        for (const [n, f] of [['glas-g', '#ffe07a'], ['glas-t', TUERKIS], ['glas-v', VIOLETT]]) {
            B(n, k => { k.linie('M0 0V18M-9 24Q0 10 9 24', '#4a3a3a', 1.8); k.teil(rund(-9, 22, 18, 7, 2), '#8a6a4a', MINI);
            k.teil('M-9 29Q-16 33 -15 42V58Q-15 64 -9 64H9Q15 64 15 58V42Q16 33 9 29Z', '#bfe0e0', { kante: 1.2, schatten: 2.5 }); k.leuchte(kreis(-3, 50, 5), f, { r: 130, flacker: .8, weich: 9 });
            k.leuchte(kreis(6, 40, 3.4), f, { r: 0, weich: 7 }); k.druck(rund(-11, 34, 3.4, 22, 2), '#ffffff', { a: .6 }); }); }
        B('lichterkette', k => { T.wimpel(k, { b: 300, tief: 34, lichter: true, n: 9, farben: ['#ffd05a', TUERKIS, VIOLETT, '#ff9a6a'] }); });
            B('kette-dy', k => { T.wimpel(k, { b: 260, dy: 60, tief: 26, lichter: true, n: 8, farben: ['#ffd05a', '#ff9a6a', VIOLETT] }); });
        B('spur', k => { for (const [x, y, w] of [[-40, 0, 1.4], [-14, -9, 1.7], [12, 2, 1.45], [38, -8, 1.7]]) {
            k.g(x, y, w, .8, q => { q.leuchte(oval(0, 3, 6.5, 8), '#9affea', { r: 26 }); for (const [u, v] of [[-7, -7], [0, -10], [7, -7]]) { q.leuchte(oval(u, v, 2.6, 3.6), '#9affea', { r: 0 }); } }); } });
        // living light
        B('sonnenstrahl', k => { for (const [x, b, a] of [[-150, 60, .16], [-40, 90, .2], [70, 40, .14], [160, 70, .12]]) {
            for (let i = 0; i < 9; i++) { const q = b * (1 - (i % 3) * .24), h = 300 + i * 62, u = h * .4;
            k.druck(viel(x - q * .6 + u, -h, x + q * .5 + u, -h, x + q * .9, -(i % 4) * 44, x - q * .9, -((i + 2) % 4) * 44), '#fff2c0', { a: a * .16 }); } } });
        B('leuchtpunkt', k => k.leuchte(kreis(0, 0, 4), '#e6ff8a', { r: 0, weich: 9 })); B('pollen', k => k.druck(kreis(0, 0, 3), '#fff6d0', { a: .85, weich: 3 }));
        B('nebelgeist', k => { k.leuchte('M-34 6Q-40 -40 -22 -66Q0 -92 22 -66Q42 -40 34 6Q24 -8 14 6Q4 -8 -4 8Q-14 -8 -22 8Q-28 -2 -34 6Z', '#bfe6ff', { a: .75, r: 90, tag: ['#f4faff', '#cfe0ea'], weich: 10 });
            k.druck(oval(-8, -50, 4, 6) + oval(10, -50, 4, 6), '#2a3a5a'); k.druck(oval(1, -36, 4, 5), '#2a3a5a'); });
    }

    // =====================================================================================================================
    // mushroom clearing and badger's den
    function bilderPilze() {
        // the mushroom roundabout: stem, cap, hanging seats
        B('karussell-stiel', k => { k.teil('M-74 10Q-46 -60 -40 -190Q-44 -300 -60 -372H60Q44 -300 40 -190Q46 -60 80 10Q0 26 -74 10Z', '#e6d9bd', { muster: 'fell', mg: 14, grad: 'h' });
            k.linie('M-30 -40Q-18 -180 -34 -340M26 -30Q16 -180 30 -340M0 -20Q4 -180 0 -350', '#a08a72', 2.4, { a: .5 }); k.teil(oval(0, -300, 92, 22), '#c9b391', { muster: 'streifen', mg: 9, mf: 'rgba(90,50,40,.3)' });
            T.tuer(k, { b: 40, h: 66, y: -4, farbe: '#7a4a86', rahmen: '#b09a86' }); k.teil(rund(-30, -112, 60, 28, 6), '#7a5236', { muster: 'bretter', mg: 9, kante: 1.4 });
                k.teil(stern(-14, -98, 9, 4), '#ffd45a', MINI); k.teil(stern(12, -98, 9, 4), '#ffd45a', MINI); k.band('M34 -160h26v-14', '#b98a4a', 5, KLEIN); k.teil(kreis(60, -178, 6), '#c23b4a', KLEIN); });
        B('karussell-hut', k => { k.teil('M-236 -16Q-232 -190 0 -202Q232 -190 236 -16Q120 -58 0 -58Q-120 -58 -236 -16Z', ['#c85a8a', '#6d2f6a'], { muster: 'schuppen', mg: 34, ma: .5 });
            k.teil('M-236 -16Q-120 -58 0 -58Q120 -58 236 -16Q196 -14 172 -28Q146 -14 118 -36Q90 -20 60 -42Q30 -26 0 -44Q-30 -26 -60 -42Q-90 -20 -118 -36Q-146 -14 -172 -28Q-196 -14 -236 -16Z', '#f3e3c0', { kante: 1.6 });
            for (const [x, y, r] of [[-150, -96, 22], [-76, -146, 26], [16, -164, 20], [92, -128, 28], [166, -80, 18], [-20, -104, 18], [-196, -52, 14], [44, -92, 14]]) {
                k.leuchte(oval(x, y, r, r * .78), '#ffd9a0', { r: r * 3.4, tag: ['#fff4dc', '#e8d6b0'], weich: 10 }); } k.teil(kreis(0, -210, 13), '#ffd45a', KLEIN);
                k.teil('M2 -222q20 -14 40 -2l-9 9l9 11q-20 -10 -40 0Z', '#4fb0a8', KLEIN); });
        for (const [n, f] of [['sitz-a', '#4f9ab0'], ['sitz-b', '#d08a3c'], ['sitz-c', '#8a62b8'], ['sitz-d', '#5a9a5a']]) {
            B(n, k => { k.linie('M-16 0L-20 168M16 0L20 168', '#6b4a38', 2.2); k.teil(`M-30 164H30Q28 190 0 192Q-28 190 -30 164Z`, f, { muster: 'holz', mg: 8 }); k.teil(rund(-33, 158, 66, 9, 4), hell(f, .3), KLEIN);
            k.teil(viel(-6, 176, 0, 170, 6, 176, 0, 184), '#ffd45a', MINI); }); }
        // tall glowing mushrooms, each a different kind
        B('riesenpilz-v', k => { k.teil('M-26 4Q-14 -120 -34 -300H26Q10 -140 34 4Q4 14 -26 4Z', '#cdbfe0', { muster: 'fell', mg: 12, grad: 'h' });
            k.teil('M-50 -262Q-8 -238 44 -266L36 -238Q0 -216 -42 -236Z', '#a48fc8', KLEIN);
            k.leuchte('M-120 -286Q-90 -300 -4 -300Q90 -300 116 -286Q60 -262 0 -262Q-62 -262 -120 -286Z', '#d3a6ff', { r: 260, tag: ['#e6d6fa', '#b596dc'] });
            k.teil('M-124 -284Q-112 -390 -4 -432Q112 -392 120 -284Q60 -306 -2 -306Q-66 -306 -124 -284Z', ['#9a6ad8', '#54358a'], { muster: 'punkte', mf: 'rgba(230,210,255,.5)', mg: 26 });
            k.auge(-9, -120, 5, { zu: true }); k.auge(10, -120, 5, { zu: true }); k.linie('M-6 -106q7 5 13 0', TI, 1.8); });
        B('riesenpilz-t', k => { k.teil('M-18 4Q-30 -90 -8 -214H20Q0 -90 26 4Z', '#cfe6d8', { muster: 'fell', mg: 12, grad: 'h' });
            k.leuchte('M-86 -190Q-70 -260 -34 -288Q8 -316 48 -280Q84 -244 94 -188Q50 -204 4 -204Q-44 -204 -86 -190Z', '#38c8b8', { r: 300, tag: ['#8adcc8', '#3f9f98'] });
            for (const [x, y, r] of [[-40, -240, 10], [6, -270, 12], [46, -232, 9], [0, -226, 7]]) { k.druck(oval(x, y, r, r * .8), '#eafff4', { a: .85 }); }
            for (let i = 0; i < 7; i++) { k.linie(`M${-62 + i * 22} -196v${12 + (i % 3) * 10}`, '#bff0e0', 2); k.leuchte(kreis(-62 + i * 22, -180 + (i % 3) * 10, 3.6), '#d8fff0', { r: 0 }); } });
        B('trichterpilz', k => { k.teil('M-16 4Q-10 -70 -70 -150Q-30 -168 6 -164Q50 -166 78 -148Q18 -70 20 4Z', ['#f0b45a', '#b0673c'], { muster: 'streifen', mg: 12, mf: 'rgba(110,50,30,.25)' });
            k.teil('M-74 -150Q-40 -172 4 -166Q50 -172 82 -148Q46 -136 4 -138Q-40 -136 -74 -150Z', '#f6d08a', KLEIN); });
        // fairy tailor in a mushroom: the front of the stem folds open, the cap stays
        B('pilzhaus-front', k => { k.teil('M-106 0Q-88 -70 -98 -192H98Q88 -70 106 0Z', '#efe0c2', { muster: 'fell', mg: 13, grad: 'h' }); T.tuer(k, { x: 34, b: 50, h: 92, farbe: '#3f8a86', rahmen: '#c8a27a' });
            k.fenster(-42, -48, 46, 58, { form: 'bogen', rahmen: '#8a5a4a' }); k.teil(rund(-74, -44, 64, 13, 4), '#a8743f', KLEIN);
            for (let i = 0; i < 6; i++) { T.bluete(k, { x: -68 + i * 11, y: -46 - (i % 2) * 5, r: 6, farbe: ['#c89aff', '#7ab0ff', '#f0a0c0'][i % 3] }); } k.fenster(0, -140, 30, 30, { form: 'rund', rahmen: '#8a5a4a' });
            k.linie('M66 -128H96', '#5a3a2c', 4); k.linie('M84 -126v10', TI, 1.6); k.teil(rund(62, -116, 44, 34, 6), '#8a62b8', KLEIN); k.linie('M72 -92L96 -108', '#e8e4f0', 3.4);
                k.linie('M92 -105q8 10 -2 18t2 8', '#ffd45a', 1.8); k.druck(bogen(-90, 0, 12, 14), '#3b2430'); });
        B('pilzhaus-raum', k => { stube(k, 204, 196, '#d08a7a', '#9a6a4a', { form: 'M-102 0Q-86 -70 -94 -194H94Q86 -70 102 0Z', muster: 'blumen', mf: 'rgba(255,240,210,.35)', mg: 18 }); bord(k, -36, -118, 112);
            [['#c23b4a', -80], ['#4f9ab0', -62], ['#ffd45a', -44], ['#8a62b8', -26]].forEach(([f, x]) => { k.teil(rund(x - 6, -134, 12, 16, 2), f, MINI);
            k.teil(rund(x - 8, -136, 16, 4, 1) + rund(x - 8, -120, 16, 4, 1), '#c9a06a', MINI); }); k.linie('M0 -190v22', TI, 1.6);
            k.leuchte('M-15 -168Q-14 -182 0 -183Q14 -182 15 -168Q0 -164 -15 -168Z', LATERNE, { r: 190 });
            auf(k, 60, -4, .62, q => { q.band('M0 0V-60', '#6b4a38', 6);
                q.teil('M-24 -56Q-30 -110 -16 -146Q0 -152 16 -146Q30 -110 24 -56Q44 -20 50 -8Q0 6 -50 -8Q-44 -20 -24 -56Z', '#7a8ae0', { muster: 'sterne', mf: 'rgba(255,255,255,.5)', mg: 14 });
                q.teil(kreis(0, -158, 9), '#6b4a38', KLEIN); }); T.teppich(k, { b: 110, farbe: '#5a7ab0' }); });
        B('pilzhaus-dach', k => { k.teil('M-176 10Q-172 -128 -20 -150Q30 -214 52 -186Q46 -166 40 -148Q166 -122 178 10Q90 -22 0 -22Q-92 -22 -176 10Z', ['#4fb0a0', '#24606a'], { muster: 'schuppen', mg: 24, ma: .6 });
            k.teil('M-176 10Q-92 -22 0 -22Q90 -22 178 10Q86 0 0 0Q-88 0 -176 10Z', '#f3e3c0', KLEIN);
            for (const [x, y, r] of [[-108, -58, 18], [-34, -106, 22], [56, -92, 17], [120, -40, 15], [14, -52, 14]]) { k.druck(oval(x, y, r, r * .75), '#e8fff0', { a: .85 }); }
            k.teil(recht(84, -170, 22, 60), '#b07a6a', { muster: 'stein', mg: 11, kante: 1.4 }); k.teil(rund(78, -176, 34, 9, 3), '#8a5a4a', KLEIN); });
        B('feenring', k => { for (let i = 0; i < 11; i++) { const w = Math.PI + i / 10 * Math.PI * 2 * .92, x = Math.cos(w) * 118, y = Math.sin(w) * 26;
            k.g(x, y, 0, .5 + (y + 26) / 130, q => T.pilz(q, { h: 34, b: 38, farbe: i % 2 ? '#e88ab0' : '#7ad0c0', punkte: '#fff', licht: i % 3 === 0 })); } });
        B('taublatt', k => { k.band('M0 0Q-4 -30 10 -56', '#4a8a62', 5, KLEIN); k.teil('M-54 -50Q-30 -92 18 -84Q66 -76 74 -44Q40 -30 8 -34Q-30 -32 -54 -50Z', '#6fae6a', { muster: 'fell', mg: 8 });
            k.linie('M-50 -52Q10 -66 70 -46M-10 -58L-4 -78M20 -58L30 -76', '#3f6f48', 1.6);
            for (const [x, y, r] of [[-26, -58, 7], [8, -50, 5], [40, -60, 8], [20, -74, 4]]) { k.druck(kreis(x, y, r), '#d8f6ff', { a: .8 }); k.linie(kreis(x, y, r), '#ffffff', 1.2);
            k.druck(kreis(x - r * .3, y - r * .4, r * .25), '#ffffff'); } });
        B('schnittmuster', k => { k.teil(viel(-46, -118, 40, -122, 46, -8, -42, -4), '#efe2c0', { kante: 1.4 });
            k.g(0, -92, 0, 1, q => { q.teil(rund(-34, -12, 18, 22, 3), '#e8ecf4', KLEIN); q.linie('M-34 -6H-16M-34 -1H-16M-34 4H-16M-16 6q12 10 20 -4', '#8a94b0', 1.6); q.teil(kreis(20, -4, 13), '#f7dc8a', KLEIN);
            q.linie('M4 14q8 -6 16 0t16 0M8 21q7 -5 13 0t13 0', '#3f8aa8', 2.4); }); k.linie('M-2 -58v16M-8 -48l6 8l6 -8', '#8a5a4a', 2.6);
            k.g(0, -14, 0, .3, q => { q.leuchte('M-24 -56Q-30 -76 -14 -84Q0 -76 14 -84Q30 -76 24 -56Q48 -12 54 0Q0 14 -54 0Q-48 -12 -24 -56Z', '#fff0a0', { r: 0 }); }); k.teil(kreis(-40, -116, 3.4), '#c23b4a', MINI);
            k.teil(kreis(36, -118, 3.4), '#c23b4a', MINI); });
        B('rennbahn', k => { k.teil(glatt([-150, 0, -140, -26, 0, -34, 140, -26, 152, 0, 120, 18, -120, 18], true), '#b99a78', { muster: 'pflaster', mg: 16 });
            k.linie('M-138 -8Q0 -20 140 -8', '#f3e3c0', 2, { strich: [9, 7] }); for (const x of [-140, 140]) { k.band(`M${x} -4V-74`, '#8a5c38', 4, KLEIN); }
            k.teil(viel(-140, -74, 140, -74, 140, -54, -140, -54), '#f3e3c0', { muster: 'karo', mf: '#3b2b44', mg: 20, kante: 1.2 }); k.text('1', -110, 10, 15, '#7a5236'); k.text('2', -110, -9, 12, '#7a5236'); });
        // cliff face with the den
        B('hangrand', k => { k.teil(glatt([-120, -384, -40, -396, 30, -360, 84, -290, 106, -200, 150, -110, 184, -50, 226, 10, 60, 22, -96, 14, -74, -60, -118, -120, -84, -190, -126, -260, -96, -330], true),
            ['#86705a', '#4c3642'], { muster: 'wellen', mg: 74, ma: .5 }); for (const [x, y, b] of [[-84, -40, 60], [-96, -160, 46], [-92, -286, 54]]) {
            k.g(x, y, 0, 1, q => T.stein(q, { b, h: b * .6, saat: b, moos: true })); }
            k.teil('M-134 -380Q-50 -410 28 -374Q84 -330 104 -240Q84 -276 60 -304Q30 -344 -20 -354Q-76 -366 -134 -350Z', '#5f9560', { muster: 'gras', mg: 12 });
            for (let i = 0; i < 9; i++) { k.teil(rund(-40 + i * 22, -338 + i * 37, 88, 20, 7), misch('#b5a89c', '#77687a', i / 12), { kante: 1.8, schatten: 6, muster: 'schraffur', mg: 6 }); }
            efeu(k, [-128, -360, -110, -250, -124, -140], { l: 17 }); });
        B('dachs-front', k => { const d = 'M-262 0Q-276 -120 -206 -214Q-120 -300 10 -296Q170 -300 226 -196Q272 -110 262 0Z'; k.teil(d, ['#6f9a62', '#5a4640', '#3f2c38'], { muster: 'gras', mg: 16 });
            borke(k, -200, 200, -150, -20, 12, 4);
            for (const [x, y, r] of [[-180, -96, 26], [196, -120, 22], [130, -226, 18], [-110, -226, 20]]) { k.teil(oval(x, y, r, r * .7), '#8d8a99', { kante: 1.2, schatten: 3, muster: 'schraffur', mg: 6 }); }
            k.teil(kreis(20, -74, 78), '#7a5a48', { muster: 'holz', mg: 12 }); k.teil(kreis(20, -72, 63), '#4f7f6a', { muster: 'holz', mg: 14 }); k.linie('M-34 -98h52M-34 -48h52', '#33303f', 5);
                k.teil(kreis(58, -70, 6), '#e6b04a', KLEIN); k.leuchte(kreis(20, -102, 14), LATERNE, { r: 120, tag: '#8aa6b8' }); k.linie('M20 -116v28M6 -102h28', '#33303f', 2.6);
            k.fenster(-130, -110, 48, 42, { form: 'rund', rahmen: '#7a5a48' }); k.fenster(158, -46, 44, 40, { form: 'rund', rahmen: '#7a5a48' });
                k.teil('M-26 -160Q20 -186 68 -160L60 -150Q20 -170 -18 -150Z', '#5f9560', KLEIN); efeu(k, [-250, -30, -236, -140, -170, -230, -60, -282], { l: 19, blueten: '#f3e6b0' });
                efeu(k, [252, -20, 236, -130, 180, -220], { l: 17 }); auf(k, 104, 0, .8, q => { q.teil(rund(-24, -22, 48, 22, 4), '#c49150', { muster: 'stroh', mg: 7, kante: 1.2 }); q.text('HU?', 0, -6, 13, '#5a3a2c');
                }); });
        B('dachs-raum', k => { const d = 'M-258 0Q-270 -118 -202 -210Q-118 -292 10 -290Q168 -292 222 -194Q266 -108 258 0Z'; k.teil(d, ['#5a3d3a', '#8a5f48'], { muster: 'schraffur', mg: 12 });
            k.linie('M-190 -200q20 40 6 70M-90 -262q10 30 -8 58M120 -262q-6 34 14 60M190 -200q-24 20 -18 52', '#b98a5c', 5, { a: .7 });
            k.teil(viel(-256, 0, -236, -20, 238, -20, 256, 0), '#a5764a', { muster: 'bretter', mg: 7, kante: 1, schatten: 0 }); k.teil(rund(-214, -146, 196, 10, 3), '#8a5f3e', { muster: 'bretter', mg: 5 });
                k.teil(rund(60, -128, 172, 10, 3), '#8a5f3e', { muster: 'bretter', mg: 5 }); k.band('M-22 -20V-148', '#7a5236', 7); k.band('M-22 -140L2 -140', '#7a5236', 5);
                auf(k, 22, -18, .74, q => T.leiter(q, { h: 158, b: 30 }));
            // stove, shelf with jam, pots
            k.teil(rund(-226, -88, 74, 70, 8), '#5b5568', { muster: 'stein', mg: 14 }); k.leuchte(bogen(-190, -28, 40, 34), '#ff9a3a', { r: 200, flacker: .6 }); k.band('M-190 -88V-140', '#4a4458', 13);
                k.teil(rund(-208, -100, 32, 14, 4), '#4f8a8a', KLEIN); for (let i = 0; i < 5; i++) {
                k.g(-196 + i * 34, -148, 0, 1, q => { q.teil(rund(-11, -26, 22, 26, 5), ['#c23b4a', '#e0903c', '#7a4a86', '#5a9a5a', '#d8b04a'][i], KLEIN);
                q.teil(rund(-12, -31, 24, 8, 3), '#f3e3c0', { muster: 'karo', mf: '#c23b4a', mg: 6, kante: .8, schatten: 1 }); }); }
            // bunk beds in the root
            k.teil(rund(74, -68, 150, 14, 4), '#8a5f3e', KLEIN); k.teil(rund(78, -88, 142, 24, 8), '#4f7ab0', { muster: 'karo', mf: 'rgba(255,240,200,.4)', mg: 12 });
                k.teil(rund(184, -100, 38, 20, 8), '#f3ead6', KLEIN); k.band('M78 -20V-72M220 -20V-72', '#7a5236', 7); auf(k, 118, -132, .8, q => T.bilderrahmen(q, { b: 46, h: 54, farbe: '#5a7a6a' }));
                k.auge(114, -156, 3); k.auge(123, -156, 3); auf(k, 172, -134, .8, q => T.uhr(q, { r: 20, zeit: [8, 5] })); k.linie('M-120 -262v26M150 -258v24', TI, 1.8);
                k.leuchte(oval(-120, -224, 11, 13), LATERNE, { r: 280 }); k.leuchte(oval(150, -222, 11, 13), LATERNE, { r: 260 }); T.teppich(k, { b: 150, farbe: '#a8484a' }); });
        B('maus-tuer', k => { T.tuer(k, { b: 26, h: 38, farbe: '#c2703a', rahmen: '#a89a94' }); k.teil(rund(-24, -58, 48, 12, 3), '#e3c792', KLEIN); k.linie('M-16 -52h6M-6 -52h10M8 -52h9', '#5a3a2c', 2);
            k.teil(rund(-20, 0, 40, 6, 2), '#8d8a99', KLEIN); });
        B('maus-tuer-auf', k => { k.teil(bogen(0, 0, 36, 44), '#a89a94', { muster: 'stein', mg: 10, kante: 1.2 }); k.leuchte(bogen(0, -2, 26, 38), '#ffcf6a', { r: 100, tag: ['#6b4a38', '#3f2c38'] });
            k.g(4, -2, 0, .3, q => { q.teil(kreis(-17, -46, 15) + kreis(19, -46, 15), '#a9a0ad', KLEIN); q.teil('M-20 -26Q-18 -44 0 -44Q18 -44 24 -22Q36 -12 30 -6Q14 2 -4 -1Q-20 -6 -20 -26Z', '#a9a0ad', KLEIN);
            q.auge(-3, -27, 5); q.auge(14, -27, 5); }); k.teil(viel(-14, -2, -26, 6, -26, -34, -14, -40), '#c2703a', KLEIN); k.teil(rund(-24, -58, 48, 12, 3), '#e3c792', KLEIN); });
        B('kristalle', k => { for (const [x, h, w, f] of [[-30, 46, -.5, '#7a8af0'], [-12, 66, -.18, TUERKIS], [10, 54, .16, '#8ac8ff'], [30, 40, .5, VIOLETT]]) {
            k.g(x * .5, 0, w, 1, q => { q.leuchte(viel(-9, 0, -11, -h * .7, 0, -h, 11, -h * .7, 9, 0), f, { r: h * 2.4, tag: [hell(f, .5), f] });
            q.linie(`M0 ${-h + 4}V-2M-10 ${-h * .7}L0 ${-h * .6}L10 ${-h * .7}`, '#ffffff', 1.3, { a: .7 }); }); }
            k.teil(glatt([-40, 6, -30, -10, -8, -14, 12, -10, 34, -12, 44, 6, 0, 14], true), '#6b5a5a', { muster: 'schraffur', mg: 6 }); });
        B('fossil', k => { k.teil(glatt([-34, 4, -36, -40, -6, -58, 30, -44, 36, -4, 4, 8], true), '#a89a8a', { muster: 'schraffur', mg: 7 });
            k.linie('M4 -20a5 5 0 1 1 -8 -4a11 11 0 1 1 17 10a17 17 0 1 1 -26 -17a23 23 0 0 1 36 -4', '#5a4a4a', 3.4); });
        B('wurzelwerk', k => { k.band('M-10 0Q-24 60 -8 120Q0 160 -20 200', RINDE, 10); k.band('M14 0Q26 50 12 96Q4 130 24 158', RINDE, 7); k.band('M-14 60Q-50 80 -52 118', RINDE, 5);
            k.band('M20 70Q48 84 46 110', RINDE, 4); });
        B('erdhuegel', k => { k.teil(glatt([-44, 4, -34, -20, -8, -36, 18, -30, 38, -12, 46, 4], false) + 'Q0 12 -44 4Z', '#7a5a48', { muster: 'schraffur', mg: 6 });
            for (const [x, y] of [[-20, -14], [6, -24], [22, -8]]) { k.druck(kreis(x, y, 3), '#4a3340'); } });
        B('maulwurf', k => { k.teil('M-24 0Q-28 -44 0 -50Q28 -44 24 0Z', '#4f4a5e', { muster: 'fell', mg: 6 }); k.teil(oval(4, -22, 11, 8), '#e8a8a8', KLEIN); k.auge(-6, -34, 3, { zu: true });
            k.auge(10, -34, 3, { zu: true }); k.teil(oval(-24, -6, 10, 7) + oval(24, -6, 10, 7), '#e8b8a8', KLEIN); k.teil('M-20 -44Q0 -60 20 -44L16 -40Q0 -50 -16 -40Z', '#e6b04a', KLEIN);
            k.leuchte(kreis(0, -52, 5), '#fff0a0', { r: 90 }); });
    }

    // =====================================================================================================================
    // tree house village
    function bilderBaum() {
        B('stamm', k => { const d = glatt([-206, 10, -168, -130, -152, -320, -160, -470, -140, -640, -128, -780, -142, -890, 0, -896, 140, -890, 126, -770, 142, -620, 150, -460, 146, -310, 172, -130, 214, 10, 0,
            22], true); k.teil(d, ['#8f6a4c', '#5a4350'], { muster: 'stroh', mg: 62, ma: .55, grad: 'h', kante: 3, schatten: 9 }); borke(k, -140, 130, -850, -60, 64, 1); astloch(k, -84, -700, 22);
            astloch(k, 92, -560, 18); moosfleck(k, -120, -300, 90, 130, 4); moosfleck(k, 110, -760, 80, 90, 6); efeu(k, [150, -20, 128, -160, 110, -300, 128, -460, 90, -620], { l: 20 });
            efeu(k, [-150, -40, -128, -200, -140, -360], { l: 19, blueten: '#d8c8ff' }); });
        B('wurzelfuss', k => { const f = ['#8a664c', '#573f48'], m = { muster: 'stroh', mg: 40, ma: .5, kante: 2.6, schatten: 7 };
            for (const s of [-1, 1]) { k.g(0, 0, 0, s, q => { q.teil('M140 -300Q160 -140 262 -86Q360 -50 440 8Q350 -14 280 -8Q306 8 300 28Q250 4 190 0Q168 18 140 34Q118 8 124 -40Q134 -170 140 -300Z', f, m);
            q.linie('M168 -160Q200 -90 300 -52M156 -60Q200 -30 250 -22', '#2e1d2e', 2.6, { a: .45 }); }); } moosfleck(k, -250, -66, 130, 40, 5); moosfleck(k, 262, -60, 120, 36, 7); });
        B('gabel', k => { k.teil('M-140 40Q-130 -40 -220 -120Q-290 -170 -350 -190Q-340 -214 -300 -212Q-200 -190 -130 -120Q-110 -190 -150 -290L-112 -300Q-70 -220 -56 -130Q-20 -200 -10 -330H34Q30 -200 60 -120Q100 -200 180 -250Q250 -290 330 -290Q340 -262 310 -256Q210 -230 150 -120Q130 -40 140 40Z',
            ['#8a664c', '#6a4c4c'], { muster: 'stroh', mg: 40, ma: .5, kante: 2.6, schatten: 8 }); borke(k, -110, 110, -100, 10, 12, 8); });
        B('krone1', k => laub(k, 560, 380, '#4f8f62', 2)); B('krone2', k => laub(k, 480, 330, '#5c9a5e', 9)); B('krone3', k => laub(k, 420, 280, '#3f8068', 15));
        B('baumgesicht', k => { k.teil('M-20 -54Q-30 -10 -34 14Q-20 30 0 28Q24 30 32 12Q22 -8 18 -54Z', '#9a7254', { muster: 'holz', mg: 12 });
            k.linie('M-82 -46Q-56 -24 -30 -44M30 -44Q56 -24 82 -46', '#2e1d2e', 5); k.teil('M-96 -78Q-56 -104 -24 -72Q-56 -84 -92 -64Z', MOOS, KLEIN); k.teil('M96 -78Q56 -104 24 -72Q56 -84 92 -64Z', MOOS, KLEIN);
            k.linie('M-44 58Q0 74 44 56', '#2e1d2e', 5); k.teil('M-50 40Q-30 30 -4 38Q24 28 50 38Q40 50 4 48Q-30 52 -50 40Z', MOOS, KLEIN); });
        B('baumgesicht-wach', k => { for (const s of [-1, 1]) { k.teil(oval(s * 56, -40, 32, 24), '#6a4a3a', { kante: 1.4 }); k.auge(s * 56, -38, 19, { iris: '#ffb84a', blick: [0, .2] }); }
            k.teil('M-20 -54Q-30 -10 -34 14Q-20 30 0 28Q24 30 32 12Q22 -8 18 -54Z', '#9a7254', { muster: 'holz', mg: 12 }); k.teil('M-100 -92Q-56 -118 -20 -86Q-56 -96 -96 -76Z', MOOS, KLEIN);
            k.teil('M100 -92Q56 -118 20 -86Q56 -96 96 -76Z', MOOS, KLEIN); k.teil('M-58 46Q0 62 58 44Q44 92 0 94Q-46 92 -58 46Z', '#3f2030', { kante: 1.4 }); k.druck(oval(0, 82, 26, 9), '#d8707a');
            k.teil('M-60 38Q-30 28 -4 38Q24 26 60 36Q44 52 4 48Q-34 54 -60 38Z', MOOS, KLEIN); k.druck(oval(-84, 10, 18, 11) + oval(84, 10, 18, 11), '#e88a70', { a: .5 }); });
        // platforms with braces, planks, rope rail
        const platte = (n, b, saat) => B(n, k => { const r = WW.zufall('pl' + n); for (const s of [-1, 1]) { k.band(`M${s * b * .4} 6L${s * b * .16} 92`, '#7a5640', 11); }
            k.teil(rund(-b / 2, -16, b, 26, 5), HOLZ, { muster: 'holz', mg: 22 }); k.teil(rund(-b / 2 - 6, -22, b + 12, 9, 4), hell(HOLZ, .15), KLEIN); const z = Math.round(b / 62); let d = '';
            for (let i = 0; i <= z; i++) { const x = -b / 2 + 8 + (b - 16) * i / z; k.band(`M${x} -18V-62`, '#8a6046', 6, KLEIN);
            if (i < z) { const u = -b / 2 + 8 + (b - 16) * (i + 1) / z; d += `M${x} -56Q${(x + u) / 2} -42 ${u} -56M${x} -38Q${(x + u) / 2} -26 ${u} -38`; } } k.linie(d, '#d8b98a', 3.2);
            k.linie(d, '#8a6a4a', 1, { a: .7 }); for (let i = 0; i < b / 70; i++) { const x = r.von(-b / 2 + 14, b / 2 - 14); k.teil(blaetter([x, 12, x + 5, 20, x - 4, 26, x + 2, 34], 13, r), '#5a9a62', KLEIN); } });
        platte('platte1', 640); platte('platte2', 580); platte('platte3', 380); platte('platte4', 270);
        const seil = (n, b, dy, t) => B(n, k => { const Y = s => 2 * (1 - s) * s * (dy / 2 + t * 2) + s * s * dy, m = Math.round(b / 15);
            k.linie(`M0 -44Q${b / 2} ${dy / 2 + t * 2 - 40} ${b} ${dy - 44}`, '#b99a6a', 4);
            for (let i = 0; i <= m; i++) { const s = i / m; if (i % 2 === 0) { k.linie(`M${b * s} ${Y(s)}V${Y(s) - 44}`, '#b99a6a', 1.8); }
            if (i < m) { k.g(b * (s + .5 / m), Y(s + .5 / m), Math.atan2(Y(s + 1 / m) - Y(s), b / m), 1, q => q.teil(rund(-6.5, -4, 13, 9, 2), i % 5 === 3 ? '#8a5f3e' : '#b5854f', { kante: 1, schatten: 3 })); } }
            k.linie(`M0 -36Q${b / 2} ${dy / 2 + t * 2 - 30} ${b} ${dy - 36}`, '#d8b98a', 4); });
        seil('steg1', 206, -30, 22); seil('steg2', 190, -100, 14); seil('steg3', 200, -30, 20);
        B('wendel', k => { for (let i = 0; i < 9; i++) { const y = -20 - i * 36, x = -178 + i * 40; k.band(`M${x - 16} ${y}V${y - 58}`, '#8a6046', 5, KLEIN);
            k.teil(viel(x - 30, y, x + 30, y - 4, x + 24, y + 13, x - 24, y + 15), i % 2 ? HOLZ : '#b98a5a', { muster: 'bretter', mg: 7, kante: 1.6 }); } k.band('M-194 -78Q-20 -220 132 -366', '#8a6046', 7); });
        // tree house 1: the library, a crooked box of boards
        B('bib-front', k => { k.teil('M-108 0L-116 -176H112L108 0Z', '#c9a06a', { muster: 'bretter', mg: 17 });
            k.teil(recht(-118, -180, 10, 182) + recht(104, -180, 10, 182) + recht(-116, -98, 230, 8), '#7a5236', { kante: 1, schatten: 3 });
            T.tuer(k, { x: -54, b: 46, h: 78, farbe: '#8a3340', form: 'recht', rahmen: '#7a5236' }); k.fenster(46, -30, 64, 48, { rahmen: '#7a5236', sprossen: 2 });
            k.fenster(-54, -112, 34, 40, { form: 'bogen', rahmen: '#7a5236' }); k.fenster(48, -112, 50, 42, { form: 'rund', rahmen: '#7a5236' }); auf(k, 0, -98, .55, q => T.buch(q, { offen: true, b: 26, h: 40 }));
            k.teil(rund(12, -28, 70, 12, 3), '#8a5636', KLEIN); for (let i = 0; i < 6; i++) { k.teil(tropfen(18 + i * 12, -34, 5), i % 2 ? '#e0903c' : '#c23b4a', MINI); } });
        B('bib-raum', k => { stube(k, 222, 178, '#8a6a9a', '#a5764a', { form: 'M-108 0L-114 -176H110L108 0Z', muster: 'sterne', mf: 'rgba(255,230,160,.22)', mg: 20 });
            k.teil(rund(-110, -98, 218, 8, 2), '#8a5f3e', KLEIN); auf(k, -60, -102, .72, q => T.regal(q, { b: 108, h: 84, n: 2, fn: (z, i, y) => z.g(0, y, 0, 1, x => T.buecherreihe(x, { n: 10, saat: i + 3 })) }));
            auf(k, 62, -102, .72, q => T.regal(q, { b: 96, h: 84, n: 2, fn: (z, i, y) => z.g(0, y, 0, 1, x => T.buecherreihe(x, { n: 9, saat: i + 7 })) }));
            auf(k, -78, -16, .8, q => T.regal(q, { b: 62, h: 84, n: 2, fn: (z, i, y) => z.g(0, y, 0, 1, x => T.buecherreihe(x, { n: 5, saat: i + 11 })) })); k.linie('M0 -176v18', TI, 1.6);
            k.leuchte(oval(0, -150, 9, 11), LATERNE, { r: 230 }); auf(k, 74, -16, .8, q => { q.teil(rund(-26, -34, 52, 28, 8), '#8a3340', KLEIN); q.teil(rund(-30, -74, 14, 66, 6), '#a03a4a', KLEIN);
            q.teil(rund(14, -48, 13, 40, 6), '#a03a4a', KLEIN); }); T.teppich(k, { b: 90, farbe: '#3f6a8a' }); });
        B('bib-dach', k => { k.teil('M-146 8Q-90 -40 -70 -92Q-52 -140 6 -134Q44 -128 50 -96Q96 -70 142 6Q70 22 0 14Q-80 24 -146 8Z', '#6a8a5a', { muster: 'schuppen', mg: 20 });
            k.teil(recht(58, -150, 20, 70), '#9a7a72', { muster: 'stein', mg: 10, kante: 1.4 }); k.teil(rund(52, -156, 32, 9, 3), '#7a5a54', KLEIN); k.fenster(-6, -40, 34, 34, { form: 'rund', rahmen: '#7a5236' });
            moosfleck(k, -78, -30, 60, 34, 4); k.linie('M-138 10L-150 34M136 10L150 30', '#7a5236', 4); });
        // tree house 2: the acorn where the little ones sleep
        B('eichel-front', k => { k.teil('M-112 -168H112Q120 -84 70 -26Q40 2 0 6Q-40 2 -70 -26Q-120 -84 -112 -168Z', ['#e0b06a', '#a8743f'], { grad: 'h', muster: 'streifen', mg: 26, mf: 'rgba(110,60,30,.14)' });
            T.tuer(k, { x: 0, y: -8, b: 50, h: 86, farbe: '#4f7f9a', rahmen: '#8a5f3e' }); k.fenster(-68, -86, 40, 40, { form: 'rund', rahmen: '#8a5f3e', licht: '#ffd27a' });
            k.fenster(68, -86, 40, 40, { form: 'rund', rahmen: '#8a5f3e', licht: '#ffd27a' }); k.linie('M-40 -126q40 16 80 0', '#7a5236', 2);
            [-26, 0, 26].forEach((x, i) => k.teil(stern(x, -116 + (i === 1 ? 5 : 0), 9, 4), '#ffe08a', MINI)); });
        B('eichel-raum', k => { stube(k, 216, 170, '#5a7ab0', '#a5764a', { form: 'M-108 -166H108Q116 -84 68 -26Q40 0 0 4Q-40 0 -68 -26Q-116 -84 -108 -166Z', muster: 'sterne', mf: 'rgba(255,245,190,.5)', mg: 24 });
            k.teil(rund(-100, -84, 200, 9, 3), '#8a5f3e', KLEIN); for (const [x, y, f] of [[-58, -90, '#c23b4a'], [56, -90, '#4f8a55'], [-2, -18, '#8a62b8']]) {
            k.teil(rund(x - 38, y - 20, 76, 18, 7), f, { muster: 'karo', mf: 'rgba(255,240,200,.45)', mg: 10 }); k.teil(rund(x - 40, y - 34, 8, 34, 3), '#7a5236', KLEIN);
            k.teil(rund(x - 32, y - 28, 24, 14, 6), '#f6efe0', KLEIN); } k.linie('M0 -166v20', TI, 1.5); k.leuchte(mond(0, -132, 13), '#ffe9a0', { r: 220 });
            auf(k, 78, -40, .5, q => T.kiste(q, { b: 50, h: 34, inhalt: ['#c23b4a', '#ffd45a', '#4f9ab0'] })); });
        B('eichel-dach', k => { k.teil('M-134 10Q-140 -90 -40 -116Q-14 -122 -8 -128Q-14 -160 14 -178L26 -166Q10 -150 14 -124Q136 -104 134 10Q70 26 0 24Q-70 26 -134 10Z', ['#8a6044', '#5a3d3c'],
            { muster: 'schuppen', mg: 21 }); k.linie('M-120 16Q0 36 122 16', '#c9a06a', 3, { strich: [6, 6] }); });
        // left tree: a wicker ball
        B('kugelnest', k => { k.teil(kreis(0, -86, 88), '#c49a5e', { muster: 'karo', mg: 15, mf: 'rgba(90,50,25,.42)' }); const r = WW.zufall('kn');
            for (let i = 0; i < 9; i++) { k.linie(`M${r.von(-80, -40)} ${r.von(-130, -40)}Q0 ${r.von(-190, 10)} ${r.von(40, 80)} ${r.von(-130, -40)}`, '#7a5236', 2.6, { a: .8 }); }
            T.tuer(k, { x: 16, y: -14, b: 44, h: 72, form: 'rund', farbe: '#c2703a', rahmen: '#8a5f3e' }); k.fenster(-46, -80, 34, 36, { form: 'rund', rahmen: '#7a5236' });
            k.teil('M-96 -108Q-64 -194 0 -196Q66 -194 96 -108Q50 -138 0 -136Q-50 -138 -96 -108Z', '#5a9a6a', { muster: 'blatt', mg: 12 });
            k.teil(blaetter([-80, -118, -50, -140, -20, -150, 14, -150, 44, -142, 76, -120], 34, r), '#79b060', KLEIN); });
        // right tree: bakery with an oven chimney
        B('backhaus', k => { k.teil('M-104 0L-96 -140Q-90 -168 0 -172Q90 -168 96 -140L104 0Z', '#dcae86', { muster: 'stein', mg: 26 }); k.teil(recht(60, -270, 34, 120), '#a8705c', { muster: 'stein', mg: 14 });
            k.teil(rund(52, -278, 50, 12, 4), '#7d5148', KLEIN); k.teil('M-132 -132Q-96 -210 -10 -228Q92 -212 132 -132Q64 -152 0 -150Q-66 -152 -132 -132Z', '#a8484a', { muster: 'ziegel', mg: 19 });
            T.tuer(k, { x: 58, b: 44, h: 80, farbe: '#5a7a4a' }); k.teil(bogen(-32, -28, 98, 74), '#7a5236', KLEIN); k.leuchte(bogen(-32, -32, 86, 64), '#ffb04a', { r: 210, tag: ['#7a5a4a', '#4a3340'] });
            k.teil(rund(-86, -36, 108, 12, 3), HOLZ, { muster: 'bretter', mg: 6 });
            for (const [x, f] of [[-68, '#c9853c'], [-46, '#b0673c'], [-22, '#d49a4a'], [2, '#b0673c']]) { k.teil(`M${x - 13} -36Q${x - 13} -52 ${x} -53Q${x + 13} -52 ${x + 13} -36Z`, f, KLEIN);
            k.linie(`M${x - 6} -47l4 6M${x + 1} -48l4 6`, '#7a4a26', 1.6); } k.linie('M-100 -128H-128M-118 -128v14', '#4a3a3a', 4); k.linie('M-118 -96q-16 -20 -2 -22q8 2 2 14q-6 -12 2 -14q14 2 -2 22', '#c9853c', 5); });
        // the lantern house on top
        B('laternenhaus', k => { k.teil(viel(-58, 0, -50, -14, 50, -14, 58, 0), '#7a5236', { muster: 'bretter', mg: 6 });
            for (let i = 0; i < 4; i++) { k.leuchte(viel(-46 + i * 23.5, -14, -46 + i * 23.5, -104, -25 + i * 23.5, -104, -25 + i * 23.5, -14), i % 2 ? '#ffd27a' : '#ffbf5a',
            { r: i === 1 ? 460 : 0, tag: ['#e0ecec', '#a8c8cc'], weich: 5 }); } k.linie('M-46 -14V-104M-22.5 -14V-104M1 -14V-104M24.500 -14V-104M48 -14V-104M-46 -60H48', '#6b4630', 4.4);
            k.teil('M-70 -100Q-30 -130 -10 -176Q4 -196 34 -200Q16 -184 14 -168Q30 -126 72 -100Q0 -86 -70 -100Z', '#8a5a9a', { muster: 'ziegel', mg: 15 }); k.teil(kreis(34, -202, 6), '#ffd45a', KLEIN);
            k.g(-2, -34, 0, .5, q => { q.druck('M-30 24Q-34 -30 0 -36Q34 -30 30 24Z', '#5a3a2c', { a: .55 }); }); });
        // lifts
        B('aufzugkran', k => { k.band('M-90 20L10 -86H112', '#7a5640', 12); k.band('M-20 -54L20 -86M40 -86L40 -40', '#7a5640', 8); T.rad(k, { x: 104, y: -76, r: 19, farbe: '#8a6046' }); });
        B('aufzugseil', k => { k.linie('M0 0V330', '#d8b98a', 3.4); k.linie('M0 0V330', '#7a5a3a', 1, { strich: [4, 5] }); });
        B('aufzugkorb', k => { k.linie('M-40 -58L0 -112L40 -58', '#8a6a4a', 3.4); k.teil(kreis(0, -114, 6), '#e6b04a', KLEIN);
            k.teil('M-50 -60H50Q50 -10 40 0H-40Q-50 -10 -50 -60Z', '#b5854f', { muster: 'karo', mg: 12, mf: 'rgba(90,45,20,.45)' }); k.teil(rund(-55, -66, 110, 12, 5), '#8a5f3e', KLEIN);
            k.teil(rund(-15, -42, 30, 24, 4), '#f3e3c0', KLEIN); k.linie('M0 -22v-14M-6 -30l6 -7l6 7', '#5a7a4a', 3); });
        B('winde', k => { k.teil(viel(-48, 0, -36, -72, -26, -72, -18, 0) + viel(48, 0, 36, -72, 26, -72, 18, 0), '#7a5640', { muster: 'holz', mg: 8 });
            k.teil(rund(-34, -74, 68, 32, 8), '#a5764a', { muster: 'holz', mg: 9 }); k.teil(kreis(48, -58, 15) + kreis(48, -58, 9), '#8d91a5', { regel: 'evenodd', kante: 1.2 }); k.band('M48 -58L74 -38', '#5b5568', 6);
            k.linie('M-20 -72l-6 -12M-6 -72q4 -10 -4 -16', '#d8b98a', 3); });
        B('winde-neu', k => { k.teil(viel(-48, 0, -36, -72, -26, -72, -18, 0) + viel(48, 0, 36, -72, 26, -72, 18, 0), '#7a5640', { muster: 'holz', mg: 8 });
            k.teil(rund(-34, -74, 68, 32, 8), '#a5764a', { muster: 'holz', mg: 9 }); for (let i = 0; i < 7; i++) { k.linie(`M${-24 + i * 8} -76q5 16 0 34`, i % 2 ? '#e0c494' : '#c9a870', 6); }
            k.linie('M-24 -74V-120', '#d8b98a', 4); k.teil(kreis(48, -58, 15) + kreis(48, -58, 9), '#c9cede', { regel: 'evenodd', kante: 1.2 }); k.band('M48 -58L74 -38', '#8d91a5', 6); });
        B('hebel', k => { k.band('M0 0V-58', '#8d91a5', 7); k.teil(kreis(0, -62, 11), '#c23b4a', { kante: 1.4 }); k.druck(kreis(-3, -65, 3), '#fff', { a: .6 }); k.teil(kreis(0, 0, 9), '#5b5568', KLEIN); });
        B('hebelkasten', k => { k.teil(rund(-84, -46, 168, 46, 6), '#8a6046', { muster: 'bretter', mg: 12 });
            for (const x of [-52, 0, 52]) { k.teil(rund(x - 20, -38, 40, 26, 4), '#5b5568', KLEIN); k.linie(`M${x - 15} -18L${x - 9} -24M${x} -20v-8M${x + 15} -18L${x + 9} -24`, '#f3d27a', 2); } });
        B('hebelplan', k => { k.teil(viel(-58, -96, 54, -100, 60, -6, -54, -2), '#efe2c0', { kante: 1.4 }); k.teil(rund(-42, -34, 84, 20, 3), '#c9a06a', MINI);
            [[-28, .75], [0, 0], [28, .75]].forEach(([x, w]) => k.g(x, -30, w, .6, q => { q.linie('M0 0V-46', '#5b5568', 6); q.druck(kreis(0, -52, 9), '#c23b4a'); }));
            k.linie('M36 -84v16M30 -78l6 -8l6 8', '#5a7a4a', 3); k.teil(rund(-10, -92, 20, 15, 3), '#b5854f', MINI); k.teil(kreis(-52, -92, 3.6), '#4f7fa5', MINI); k.teil(kreis(50, -94, 3.6), '#4f7fa5', MINI); });
        B('liftglocke', k => { k.band('M-26 0V-74H4', '#7a5640', 7); k.linie('M4 -72v10', TI, 2); k.teil('M-13 -34Q-11 -40 -9 -52Q-6 -62 4 -62Q14 -62 17 -52Q19 -40 21 -34Z', '#e6b04a', { kante: 1.3 });
            k.teil(kreis(4, -31, 4), '#a8743f', MINI); });
        // village things
        B('waescheleine', k => { k.linie('M0 0Q130 34 260 -4', '#d8b98a', 2.4);
            const st = [[34, 8, '#c23b4a', 'M-13 0H13L16 34H-16Z'], [78, 14, '#f3ead6', 'M-15 0H15V14H8V40H-8V14H-15Z'], [176, 14, '#5a8ab0', 'M-16 0H16L12 30L2 26L-2 42L-14 38Z'],
            [222, 6, '#e0903c', 'M-7 0H7V22L16 28Q14 34 4 33L-7 28Z']]; for (const [x, y, f, d] of st) {
            k.g(x, y, .04, 1, q => { q.teil(d, f, { kante: 1.1, schatten: 3, muster: f === '#c23b4a' ? 'punkte' : 'quer', mf: 'rgba(255,255,255,.3)', mg: 9 });
            q.teil(rund(-10, -5, 4, 10, 1) + rund(6, -5, 4, 10, 1), '#c9a06a', MINI); }); } });
        B('stoffsack', k => { k.g(0, 0, 0, .8, q => T.sack(q, { b: 46, h: 54, farbe: '#d8c8a0' })); k.g(0, -16, 0, .6, q => q.druck(mond(0, 0, 13), '#5a7ab0')); });
        B('haengematte', k => { k.linie('M-120 -70L-66 -30M120 -70L66 -30', '#d8b98a', 3);
            k.teil('M-84 -40Q0 44 84 -40Q60 10 0 14Q-60 10 -84 -40Z', '#4f9a8a', { muster: 'streifen', mf: 'rgba(255,240,200,.5)', mg: 14 }); k.linie('M-84 -40Q0 10 84 -40', '#2f6a5a', 3); });
        B('windspiel', k => { k.linie('M0 0V20', TI, 1.8); k.teil(oval(0, 24, 26, 7), '#a5764a', KLEIN);
            for (let i = 0; i < 5; i++) { const x = -20 + i * 10; k.linie(`M${x} 26V${44 + (i % 2) * 8}`, TI, 1);
            k.leuchte(rund(x - 3, 44 + (i % 2) * 8, 6, 40 - Math.abs(i - 2) * 7, 3), i % 2 ? TUERKIS : '#bcd8ff', { r: i === 2 ? 90 : 0, tag: '#dfe8f0' }); } k.linie('M0 30V104', TI, 1);
            k.teil(blatt(0, 100, 24, 9, 1.57), '#6fae6a', KLEIN); });
        B('vogelnest', k => { const r = WW.zufall('vn'); for (const [x, w] of [[-20, -.2], [2, 0], [22, .2]]) {
            k.g(x, -12, w, 1, q => { q.teil(kreis(0, -9, 11), '#a7b0c4', KLEIN); q.auge(-4, -11, 3); q.auge(4, -11, 3); q.teil(viel(-6, -6, 6, -6, 0, 6), '#f0a83c', MINI); }); }
            k.teil('M-46 -14Q-40 16 0 18Q40 16 46 -14Q0 2 -46 -14Z', '#8a6044', { muster: 'stroh', mg: 8 }); let d = '';
            for (let i = 0; i < 16; i++) { d += `M${r.von(-44, 30)} ${r.von(-10, 10)}l${r.von(10, 26)} ${r.von(-9, 9)}`; } k.linie(d, '#c9a06a', 1.8); });
        B('werkbank', k => { T.tisch(k, { b: 170, h: 56, farbe: '#a5764a' }); k.g(-56, -62, 0, 1, q => { q.teil(rund(-18, -16, 36, 16, 3), '#5b5568', KLEIN); q.teil(rund(6, -26, 10, 26, 2), '#8d91a5', KLEIN); });
            k.g(0, -62, 0, 1, q => { q.teil(viel(-20, 0, -12, -22, 12, -22, 20, 0), '#d8b07a', KLEIN); q.teil(viel(-14, -22, 0, -36, 14, -22), '#c23b4a', KLEIN); q.druck(kreis(0, -10, 4), '#3b2430'); });
            k.linie('M36 -64l26 -8M50 -70l6 12', '#8d91a5', 4); k.teil(rund(60, -78, 18, 9, 2), '#7a5236', KLEIN); for (let i = 0; i < 6; i++) { k.linie(`M${-60 + i * 22} -2q6 -8 12 0t6 -4`, '#e3bd82', 3); } });
        B('einmachglas', k => { k.teil(rund(-13, -44, 26, 9, 3), '#8a6a4a', KLEIN); k.teil('M-12 -36Q-19 -32 -18 -22V-6Q-18 0 -12 0H12Q18 0 18 -6V-22Q19 -32 12 -36Z', '#cfe8ea', { kante: 1.4 });
            k.druck(rund(-13, -30, 4, 24, 2), '#fff', { a: .7 }); });
        B('goldpilz', k => { for (const [x, h, w] of [[-34, 50, -.16], [32, 44, .18], [0, 84, 0]]) {
            k.g(x, 0, w, 1, q => { q.teil(`M-7 0Q-4 ${-h * .5} -6 ${-h * .8}H6Q4 ${-h * .5} 8 0Z`, '#f0e2c0', KLEIN);
            q.leuchte(`M${-h * .5} ${-h * .66}Q${-h * .4} ${-h * 1.1} 0 ${-h * 1.14}Q${h * .4} ${-h * 1.1} ${h * .5} ${-h * .66}Q0 ${-h * .86} ${-h * .5} ${-h * .66}Z`, '#ffc83a',
            { r: h * 2.4, tag: ['#ffe9a0', '#e0a83a'] }); }); } for (const [x, y] of [[-20, -100], [14, -110], [40, -76], [-46, -70]]) { k.leuchte(funkel(x, y, 7), '#fff0a0', { r: 0 }); } });
        B('eichelkorb', k => { for (const [x, y, w] of [[-22, -36, -.4], [-6, -42, .1], [12, -38, .5], [24, -34, -.2]]) { k.g(x, y, w, .95, q => eichel(q, 0, 0, 1)); }
            k.g(0, 0, 0, 1, q => T.korb(q, { b: 66, h: 34, henkel: false })); });
        B('regentonne', k => { T.fass(k, { b: 62, h: 74, inhalt: '#5aa6c0' });
            k.g(6, -70, 0, 1, q => { q.teil('M-15 0Q-16 -20 0 -21Q16 -20 15 0Z', '#6faa4a', KLEIN); q.teil(kreis(-7, -20, 6) + kreis(8, -20, 6), '#6faa4a', KLEIN); q.auge(-7, -21, 4); q.auge(8, -21, 4);
            q.linie('M-8 -9q8 6 16 0', TI, 1.6); }); });
        B('regentonne-zu', k => { T.fass(k, { b: 62, h: 74, inhalt: '#5aa6c0' }); });
        B('maerchenstuhl', k => { k.teil('M-40 0Q-50 -80 -34 -126Q0 -150 34 -126Q50 -80 40 0Q34 -40 26 -44H-26Q-34 -40 -40 0Z', '#8a6044', { muster: 'holz', mg: 12 });
            k.teil(rund(-30, -50, 60, 14, 6), '#8a3340', KLEIN); k.teil(herz(0, -100, 10), '#ffd45a', MINI); });
        B('stumpfsitz', k => { k.teil('M-24 2Q-20 -14 -20 -30H20Q20 -14 26 2Q0 8 -24 2Z', RINDE, { muster: 'holz', mg: 7 }); k.teil(oval(0, -30, 20, 6), '#d8b07a', KLEIN);
            k.linie(oval(0, -30, 12, 3.4) + oval(0, -30, 5, 1.6), '#8a5f3e', 1.2); });
        B('wegweiser', k => { k.band('M0 0V-150', '#7a5236', 9); k.g(0, -122, -.04, 1, q => { q.teil(viel(-14, -14, 52, -14, 66, 0, 52, 14, -14, 14), '#c9a06a', { muster: 'bretter', mg: 9 });
            q.g(18, 4, 0, .5, z => { z.teil('M-26 -10L-15 -28H15L26 -10Q28 16 0 18Q-28 16 -26 -10Z', '#8a6044', MINI); z.auge(-9, -6, 7); z.auge(9, -6, 7); }); });
            k.g(0, -86, .05, 1, q => { q.teil(viel(14, -14, -52, -14, -66, 0, -52, 14, 14, 14), '#b98a5a', { muster: 'bretter', mg: 9 }); q.g(-20, 11, 0, .42, z => T.pilz(z, { h: 48 })); });
            k.g(0, -50, -.03, 1, q => { q.teil(viel(-14, -14, 52, -14, 66, 0, 52, 14, -14, 14), '#a5764a', { muster: 'bretter', mg: 9 }); q.linie('M4 -3q8 -7 16 0t16 0M4 6q8 -7 16 0t16 0', '#2f6a9a', 3); }); });
        B('nussbude', k => T.stand(k, { b: 170, h: 176, dach: ['#5a8a5a', '#f3e3c0'], tuch: '#8a5236', zeichen: 'M-8 -4Q-8 8 0 12Q8 8 8 -4ZM-10 -4Q-9 -12 0 -12Q9 -12 10 -4Z', fn: (q, y) => {
            for (const [x, f] of [[-58, '#8a5236'], [-20, '#c9853c'], [20, '#6b4028'], [58, '#d49a4a']]) { q.g(x, y, 0, .6, z => T.korb(z, { b: 54, h: 26, inhalt: f, henkel: false, zahl: 11 })); } } }));
    }

    // =====================================================================================================================
    // owl post: a building that is a giant wooden owl
    function bilderPost() {
        B('eule-leib', k => { k.teil('M-236 0Q-300 -180 -262 -360Q-232 -520 -170 -590H170Q232 -520 262 -360Q300 -180 236 0Q0 26 -236 0Z', ['#a88460', '#6d4c44'],
            { muster: 'schuppen', mg: 40, kante: 3, schatten: 10 }); k.teil('M-168 -6Q-206 -200 -170 -380Q-120 -500 0 -510Q120 -500 170 -380Q206 -200 168 -6Q0 12 -168 -6Z', '#d9bc8c',
            { muster: 'schuppen', mg: 30, ma: .55 }); moosfleck(k, -226, -70, 80, 90, 3); moosfleck(k, 226, -130, 70, 110, 6); });
        B('eule-kopf', k => { k.teil('M-222 -20Q-262 -150 -236 -300L-262 -404Q-190 -380 -130 -318Q0 -352 130 -318Q190 -380 262 -404L236 -300Q262 -150 222 -20Q120 26 0 28Q-120 26 -222 -20Z', ['#9a7654', '#70503f'],
            { muster: 'schuppen', mg: 36, kante: 3, schatten: 10 }); for (const s of [-1, 1]) { k.teil(kreis(s * 100, -160, 98), '#e0c698', { muster: 'fell', mg: 15 });
            k.linie(stern(s * 100, -160, 92, 74, 26), '#8a6448', 2, { a: .5 }); k.teil(viel(s * 236, -300, s * 252, -384, s * 178, -330), '#5a3d3c', KLEIN); }
            k.teil('M-150 -276Q-60 -252 0 -216Q60 -252 150 -276Q70 -300 0 -262Q-70 -300 -150 -276Z', '#5f4440', { kante: 1.6 }); });
        const augenrand = k => { k.teil(kreis(0, 0, 66), '#7a5236', { muster: 'holz', mg: 12 }); };
        B('eule-auge', k => { augenrand(k); k.leuchte(kreis(0, 0, 53), '#ffc24a', { r: 330, tag: ['#ffe0a0', '#e8a83c'], flacker: .1 }); k.druck(kreis(0, 0, 25), '#2a1a33'); k.druck(kreis(9, -10, 9), '#fff6dc');
            k.linie('M-53 0H-25M25 0H53M0 -53V-25M0 25V53', '#7a5236', 5); });
        B('eule-auge-zu', k => { augenrand(k); k.teil(kreis(0, 0, 53), '#a88460', { muster: 'schuppen', mg: 16, kante: 0, schatten: 0 }); k.linie('M-46 6Q0 40 46 6', '#2a1a33', 7);
            k.linie('M-34 22l-8 11M-12 30l-3 13M14 30l4 13M36 21l8 11', '#2a1a33', 4); });
        B('eule-schnabel', k => { k.teil('M-40 -56Q0 -78 40 -56Q36 0 0 48Q-36 0 -40 -56Z', '#e8a33c', { muster: 'holz', mg: 12, kante: 2.4 }); k.linie('M-34 -30Q0 -16 34 -30', '#8a4a1c', 3);
            k.druck(rund(-22, -24, 44, 9, 3), '#3b2430'); k.druck(oval(-13, -48, 4, 3) + oval(13, -48, 4, 3), '#8a4a1c'); });
        B('eule-fluegel', k => { k.teil('M-20 0Q-90 60 -96 220Q-90 360 -40 430Q0 380 20 260Q40 120 30 20Q6 -14 -20 0Z', ['#8a6448', '#573f42'], { muster: 'schuppen', mg: 34, kante: 2.6, schatten: 8 });
            for (let i = 0; i < 5; i++) { k.linie(`M${-74 + i * 10} ${170 + i * 26}Q${-30 + i * 6} ${200 + i * 26} ${14 - i * 4} ${180 + i * 30}`, '#3b2836', 3, { a: .5 }); } });
        B('eule-fuss', k => { k.teil('M-50 0Q-56 -30 -30 -34Q-26 -56 0 -56Q26 -56 30 -34Q56 -30 50 0Q34 10 24 -4Q0 14 -24 -4Q-34 10 -50 0Z', '#e8a33c', { muster: 'holz', mg: 12 }); });
        B('post-front', k => { k.teil('M-146 0V-170Q-140 -282 0 -290Q140 -282 146 -170V0Z', '#c08a5c', { muster: 'holz', mg: 24 }); k.linie('M0 -290V0', '#4a3038', 4);
            for (const s of [-1, 1]) { k.linie(`M${s * 140} -60H${s * 40}M${s * 140} -200H${s * 40}`, '#3a3040', 7); k.fenster(s * 74, -108, 62, 76, { form: 'bogen', rahmen: '#7a5236' });
            k.teil(kreis(s * 16, -96, 8), '#e6b04a', KLEIN); } k.teil(rund(-70, -272, 140, 44, 8), '#2f6a72', { kante: 1.6 }); k.text('POST', 0, -239, 33, '#ffe08a');
            auf(k, 0, -22, 1, q => { q.teil(rund(-34, -36, 68, 42, 3), '#f3e6c4', { kante: 1.4 }); q.linie('M-34 -36L0 -10L34 -36', '#a9825a', 2.4); q.teil(kreis(0, -11, 8), '#c23b4a', KLEIN); }); });
        B('post-raum', k => { stube(k, 290, 288, '#7a5a86', '#a5764a', { form: 'M-145 0V-170Q-140 -280 0 -288Q140 -280 145 -170V0Z', muster: 'streifen', mf: 'rgba(255,240,200,.10)', mg: 26 });
            k.teil(rund(-142, -142, 284, 10, 2), '#8a5f3e', { muster: 'bretter', mg: 5 });
            // pigeon holes with letters
            const r = WW.zufall('fach'); k.teil(rund(-126, -262 + 18, 252, 100, 4), '#5a3d3c', { muster: 'holz', mg: 14 });
                for (let j = 0; j < 3; j++) { for (let i = 0; i < 8; i++) { const x = -118 + i * 30, y = -236 + j * 31; k.druck(recht(x, y, 26, 26), '#2f1f30', { a: .8 });
                for (let n = r.ganz(0, 3); n > 0; n--) { k.teil(rund(x + 2 + n * 2, y + 8 + n * 4, 18, 12, 1), r.aus(['#f3e6c4', '#d8e4ec', '#f0c8c0', '#dfe8c0']), MINI); } } }
            k.linie('M0 -286v26', TI, 1.8); auf(k, -112, -18, .7, q => T.leiter(q, { h: 178, b: 30 })); k.leuchte(oval(118, -196 + 80, 9, 11), LATERNE, { r: 250 }); k.leuchte(oval(-80, -112, 9, 11), LATERNE, { r: 220 });
            auf(k, 34, -16, 1, q => { q.teil(rund(-34, -52, 68, 8, 2), '#a5764a', KLEIN); q.band('M-26 -44V0M26 -44V0', '#7a5236', 6); }); T.teppich(k, { b: 130, farbe: '#2f6a72' }); });
        B('post-schalter', k => { k.teil(recht(-150, -150, 300, 100), '#4a3038', { muster: 'holz', mg: 18, schatten: 0 });
            for (let i = 0; i < 6; i++) { k.teil(rund(-136 + i * 47, -146, 38, 22, 2), ['#d8e4ec', '#f3e6c4', '#f0c8c0'][i % 3], MINI); } });
        B('post-tresen', k => { k.teil(recht(-160, -58, 320, 60), '#a5764a', { muster: 'holz', mg: 19 }); k.teil(rund(-170, -68, 340, 14, 4), hell(HOLZ, .14), { muster: 'bretter', mg: 7, kante: 1.6 });
            for (const x of [-110, 0, 110]) { k.teil(rund(x - 34, -44, 68, 34, 4), '#c08a5c', KLEIN); } k.g(-110, -27, 0, .9, q => q.druck(ZEICHEN[1], '#4f8a55'));
            k.g(0, -27, 0, .9, q => { q.teil(rund(-20, -13, 40, 26, 2), '#f3e6c4', KLEIN); q.linie('M-20 -13L0 3L20 -13', '#a9825a', 1.6); }); k.g(110, -27, 0, .9, q => q.druck(ZEICHEN[0], '#e6b04a'));
            k.g(-132, -68, 0, .9, q => { q.teil('M-13 0Q-12 -16 0 -17Q12 -16 13 0Z', '#e6b04a', KLEIN); q.teil(kreis(0, -19, 3), '#c23b4a', MINI); }); });
        B('post-vordach', k => { const n = 9, w = 40; for (let i = 0; i < n; i++) { const x = -180 + i * w;
            k.teil(`M${x * .9} -44H${(x + w) * .9}L${x + w} 0q${-w / 2} 16 ${-w} 0Z`, i % 2 ? '#f3e3c0' : '#2f7a82', { kante: 1.3, schatten: 4 }); } k.teil(rund(-168, -52, 336, 12, 4), '#2f6a72', KLEIN); });
        B('stange', k => { k.band('M0 4V-300', '#7a5236', 10); for (const [y, b] of [[-292, 74], [-214, 96], [-136, 70]]) { k.band(`M${-b} ${y}H${b}`, '#a5764a', 8);
            for (const s of [-1, 1]) { k.linie(`M${s * b * .5} ${y + 2}v13`, '#4a3a3a', 1.6); k.teil(rund(s * b * .5 - 13, y + 15, 26, 14, 3), '#f3e3c0', MINI);
            k.druck(rund(s * b * .5 - 8, y + 19, 16, 3, 1), '#8a5a4a'); } } k.teil('M-26 4Q-10 -10 0 -10Q12 -10 28 4Q0 12 -26 4Z', '#7f8798', KLEIN); });
        B('pakete', k => { const p = (x, y, b, h, f, s) => { k.teil(recht(x, y - h, b, h), f, { muster: 'karo', mf: 'rgba(80,50,30,.14)', mg: 9, kante: 1.4 });
            k.linie(`M${x + b / 2} ${y - h}v${h}M${x} ${y - h / 2}h${b}`, s, 3); k.linie(`M${x + b / 2} ${y - h}q-14 -14 -16 -2t16 2q14 -14 16 -2t-16 2`, s, 2.6); }; p(-74, 0, 72, 54, '#c9a06a', '#c23b4a');
            p(4, 0, 64, 46, '#b98a5a', '#2f6a72'); p(-44, -54, 58, 42, '#d8b88a', '#8a62b8'); p(20, -46, 40, 30, '#a5764a', '#e6b04a'); p(-24, -96, 34, 24, '#c9a06a', '#c23b4a');
            k.teil(rund(-66, -30, 20, 14, 2), '#f3e6c4', MINI); });
        B('paket-huepf', k => { k.teil(recht(-34, -48, 68, 48), '#d8b07a', { muster: 'karo', mf: 'rgba(80,50,30,.14)', mg: 9 }); k.linie('M0 -48V0M-34 -24H34', '#5a9a5a', 4);
            k.linie('M0 -48q-16 -16 -18 -2t18 2q16 -16 18 -2t-18 2', '#5a9a5a', 3); for (const [x, y] of [[-20, -36], [20, -36], [-20, -12], [20, -12]]) { k.druck(kreis(x, y, 4), '#4a3038'); } });
        B('paket-offen', k => { k.teil(viel(-34, -48, -52, -62, -14, -66, 0, -50), '#c9a06a', KLEIN); k.teil(viel(34, -48, 52, -62, 14, -66, 0, -50), '#c9a06a', KLEIN);
            k.g(0, -34, 0, .72, q => { q.teil(kreis(0, -28, 24), '#6faa4a', KLEIN); q.teil(kreis(-12, -50, 10) + kreis(12, -50, 10), '#6faa4a', KLEIN); q.auge(-12, -50, 7); q.auge(12, -50, 7);
            q.linie('M-14 -22Q0 -8 14 -22', TI, 2.4); }); k.teil(recht(-34, -48, 68, 48), '#d8b07a', { muster: 'karo', mf: 'rgba(80,50,30,.14)', mg: 9 }); k.linie('M0 -20V0M-34 -24H34', '#5a9a5a', 4); });
        B('waage', k => { k.teil('M-30 0Q-26 -14 -8 -16V-60H8V-16Q26 -14 30 0Z', '#5b5568', KLEIN); k.teil(kreis(0, -50, 20), '#f3e3c0', { kante: 1.6, kf: '#e6b04a' }); k.linie('M0 -50L10 -62', '#c23b4a', 3);
            k.linie('M-12 -44l3 -2M0 -64v-3M12 -44l-3 -2', TI, 1.6); k.teil('M-40 -72H40Q30 -58 0 -58Q-30 -58 -40 -72Z', '#c9cede', { kante: 1.4 }); });
        B('stempelpult', k => { T.tisch(k, { b: 90, h: 50, farbe: '#a5764a' });
            k.g(-20, -56, 0, 1, q => { q.teil(rund(-13, -8, 26, 8, 2), '#c23b4a', KLEIN); q.teil(rund(-4, -28, 8, 22, 4), '#7a5236', KLEIN); q.teil(kreis(0, -30, 7), '#a5764a', KLEIN); });
            k.teil(rund(6, -62, 32, 6, 2), '#4a3a6a', KLEIN); k.teil(rund(10, -72, 28, 9, 1), '#f3e6c4', MINI); });
        B('rutsche', k => { k.teil('M0 0Q90 40 150 150Q190 230 290 250L286 268Q176 252 134 158Q80 58 -6 20Z', '#b5854f', { muster: 'holz', mg: 11 });
            k.linie('M0 4Q86 40 144 152Q184 234 288 254', '#f0d8a8', 3, { a: .7 }); });
        B('postkorb', k => { k.g(0, 0, 0, 1, q => T.korb(q, { b: 74, h: 44, henkel: false, farbe: '#b98a5a' })); });
        B('postkorb-voll', k => { for (const [x, y, w, f] of [[-20, -48, -.3, '#f3e6c4'], [2, -54, .15, '#d8e4ec'], [22, -47, .4, '#f0c8c0']]) {
            k.g(x, y, w, 1, q => { q.teil(rund(-16, -11, 32, 22, 2), f, KLEIN); q.linie('M-16 -11L0 2L16 -11', '#a9825a', 1.6); }); } k.g(0, 0, 0, 1, q => T.korb(q, { b: 74, h: 44, henkel: false, farbe: '#b98a5a' })); });
        const kasten = (n, z, f, zeichen) => B(n, k => { k.band('M0 4V-70', '#7a5236', 9); k.teil(rund(-34, -118, 68, 54, 8), f, { muster: 'holz', mg: 12 });
            k.teil('M-42 -112Q-36 -144 0 -146Q36 -144 42 -112Q0 -124 -42 -112Z', dunkel(f, .25), { muster: 'schuppen', mg: 12, kante: 1.6 }); k.teil(rund(-18, -110, 36, 6, 2), '#2a1a33', MINI);
            k.g(0, -84, 0, 1.05, q => q.druck(zeichen[0], zeichen[1])); for (let i = 0; i < z; i++) { eichel(k, (i - (z - 1) / 2) * 17, -148, .85); } });
        kasten('kasten1', 1, '#7a4a6a', [ZEICHEN[3], ZFARBE[3]]); kasten('kasten2', 2, '#4a6a4a', [ZEICHEN[4], ZFARBE[4]]); kasten('kasten3', 3, '#3f5a80', [ZEICHEN[2], ZFARBE[2]]);
        B('truhe-staub', k => { k.teil('M-46 -34Q-46 -58 -34 -60H34Q46 -58 46 -34Z', '#7a5a50', { muster: 'bretter', mg: 8 }); k.teil(recht(-46, -34, 92, 36), '#6b4a48', { muster: 'bretter', mg: 9 });
            k.druck(wolke(-10, -40, 70, 30, 4), '#d8d0c4', { a: .55 }); k.druck(wolke(24, -14, 44, 20, 5), '#d8d0c4', { a: .5 }); k.linie('M46 -58L62 -72M46 -58Q58 -58 62 -46M62 -72Q60 -58 62 -46', '#e8e4ec', 1); });
        B('truhe-rein', k => { k.teil('M-46 -34Q-46 -58 -34 -60H34Q46 -58 46 -34Z', '#a5603f', { muster: 'bretter', mg: 8 }); k.teil(recht(-46, -34, 92, 36), '#8a4a34', { muster: 'bretter', mg: 9 });
            k.teil(recht(-38, -60, 7, 62) + recht(31, -60, 7, 62), '#e6b04a', MINI);
            for (let i = 0; i < 3; i++) { const n = i + 1; for (let j = 0; j < n; j++) { eichel(k, -20 + i * 20 + (j - (n - 1) / 2) * 6, -46, .34); } } });
        B('truhe-offen', k => { k.teil('M-46 -34Q-48 -72 -36 -76H36Q48 -72 46 -34Z', '#5a3030', { muster: 'bretter', mg: 8 }); k.leuchte(oval(0, -35, 38, 8), '#ffd86a', { r: 160 });
            k.teil(rund(-20, -50, 40, 24, 2), '#efe0b8', KLEIN); k.teil(kreis(0, -40, 5), '#c23b4a', MINI); k.teil(recht(-46, -34, 92, 36), '#8a4a34', { muster: 'bretter', mg: 9 });
            k.teil(recht(-38, -34, 7, 36) + recht(31, -34, 7, 36), '#e6b04a', MINI); });
        ZEICHEN.forEach((z, i) => B('zr' + i, k => { k.teil(kreis(0, 0, 15), '#c9cede', { kante: 1.2, kf: '#e6b04a' }); k.g(0, 0, 0, .8, q => q.druck(z, dunkel(ZFARBE[i], .35))); }));
        B('altbrief', k => { k.teil(viel(-26, -36, 22, -38, 27, 0, -23, 3), '#e8d6a8', { kante: 1.3 }); k.linie('M-14 -26q20 -4 26 0M-15 -19q12 -3 18 0', '#c9b080', 1.6); k.teil(kreis(4, -7, 6), '#c23b4a', MINI); });
        B('geheimbrief', k => { k.teil(viel(-30, -44, 28, -46, 32, 0, -28, 3), '#ffe9b0', { kante: 1.3 });
            k.g(1, -22, 0, .27, q => { q.linie('M-60 -30Q-40 -14 -22 -28M22 -28Q40 -14 60 -30M-40 46Q0 66 40 46', '#8a4a2c', 9); q.linie('M-14 -40Q-28 0 -26 16Q0 30 26 14', '#8a4a2c', 8);
            q.linie('M-84 70Q-60 -110 0 -112Q60 -110 84 70', '#8a4a2c', 9); }); k.druck(herz(20, -36, 5), '#c23b4a'); });
        B('kerzenpult', k => { k.teil('M-30 0Q-16 -10 -14 -60H14Q16 -10 30 0Z', '#7a5236', { muster: 'holz', mg: 8 }); k.teil(rund(-34, -68, 68, 12, 4), HOLZ, KLEIN);
            k.g(0, -68, 0, 1, q => T.kerze(q, { h: 46, b: 22, r: 190 })); k.teil('M-16 -68q-4 -12 4 -16v16ZM10 -68v-9q9 2 7 9Z', '#fff4da', MINI); });
        B('sortierplan', k => { k.teil(viel(-54, -112, 54, -114, 58, -4, -52, 0), '#e8dcc0', { kante: 1.4 });
            [[0, 'M-11 -8H11L0 9Z'], [1, ''], [2, '']].forEach(([i]) => { const y = -90 + i * 32; k.linie(`M-44 ${y + 14}H46`, '#b9a07a', 1.4); for (let j = 0; j <= i; j++) { eichel(k, -38 + j * 13, y, .68); }
            k.linie(`M10 ${y}h12m-5 -5l5 5l-5 5`, '#8a5a4a', 2); k.teil(rund(28, y - 9, 18, 18, 3), '#c9cede', MINI); k.text('?', 37, y + 6, 15, '#5a4a6a'); }); k.teil(kreis(0, -112, 4), '#c23b4a', MINI); });
        B('postkarren', k => { T.karren(k, { b: 130, farbe: '#2f7a82', fn: (q, y) => { q.g(-22, y, 0, .8, z => T.sack(z, { b: 56, h: 60, farbe: '#d8c49a' }));
            q.g(26, y, 0, .8, z => T.sack(z, { b: 50, h: 50, farbe: '#c2a274' })); q.teil(rund(-6, y - 18, 30, 20, 2), '#f3e6c4', KLEIN); } });
            k.g(-16, -42, 0, 1, q => { q.teil('M-14 -7Q-10 -14 0 -12Q12 -18 15 -7Q6 -5 6 3Q-2 7 -8 1Q-14 0 -14 -7Z', '#e6b04a', MINI); }); });
        B('fahnenmast', k => { k.band('M0 0V-170', '#7a5236', 7); k.teil(kreis(0, -174, 8), '#e6b04a', KLEIN); k.teil('M4 -166Q40 -180 76 -164L68 -146L78 -126Q40 -142 4 -126Z', '#2f7a82', { kante: 1.6 });
            k.g(38, -148, 0, .8, q => { q.teil(rund(-17, -11, 34, 22, 2), '#f3e6c4', MINI); q.linie('M-17 -11L0 3L17 -11', '#a9825a', 1.6); }); });
        B('feder-gross', k => { k.teil('M0 0Q-26 -30 -20 -74Q-6 -96 10 -100Q26 -60 4 -4Z', '#cfa878', { muster: 'fell', mg: 6 });
            k.linie('M2 6Q-4 -50 8 -96M-1 -30l-14 -8M0 -48l-13 -8M2 -40l13 -12M3 -60l12 -10', '#7a5236', 1.8); });
    }

    // =====================================================================================================================
    // glowing lake
    function bilderSee() {
        B('ufer-l', k => { k.teil(glatt([-190, 40, -176, -150, -120, -250, -30, -262, 60, -190, 96, -110, 170, -60, 210, 30, 60, 60, -80, 60], true), ['#5f9560', '#3a4a4a'], { muster: 'gras', mg: 16 });
            for (const [x, y, b] of [[96, -20, 80], [30, 14, 90], [150, 20, 70]]) { k.g(x, y, 0, 1, q => T.stein(q, { b, h: b * .5, saat: x, moos: true })); } });
        B('weide', k => { k.teil(glatt([-86, 20, -44, -110, -60, -260, -20, -420, 30, -520, 66, -500, 40, -380, 34, -250, 50, -120, 96, 20], true), '#7a5c4c', { muster: 'holz', mg: 18, grad: 'h' });
            borke(k, -40, 40, -420, -50, 16, 21); astloch(k, 0, -300, 17); k.band('M34 -480Q130 -590 280 -560', '#7a5c4c', 24); k.band('M20 -480Q-60 -600 -190 -580', '#7a5c4c', 22); });
        B('weidenlaub', k => { const r = WW.zufall('wl'); for (let j = 0; j < 2; j++) {
            for (let i = 0; i < 13; i++) { const x = -250 + i * 42 + j * 18, l = r.von(180, 420) * (1 - Math.abs(i - 6) * .03), q = r.von(-20, 20), m = `M${x * .8} -40Q${x + q} ${l * .4} ${x + q * .6} ${l}`,
            t = WW.lies(m).teile[0].p, p = []; for (let n = 2; n < t.length; n += 2) { p.push(t[n], t[n + 1]); if (n > 4) { p.push((t[n] + t[n - 2]) / 2, (t[n + 1] + t[n - 1]) / 2); } } k.linie(m, '#4f7a4c', 2.4);
            k.teil(p.reduce((s, v, n) => n % 2 ? s : s + blatt(p[n], p[n + 1], 26, 7, 1.57 + (n % 4 ? .5 : -.5)), ''), misch('#6fae6a', j ? '#d8e88a' : '#1f4a5a', r.von(.1, .35)), { kante: .8, schatten: 2 }); } }
            k.teil(wolke(-10, -60, 540, 150, 6), '#5f9a62', { muster: 'blatt', mg: 14 }); });
        B('mondbahn', k => { const r = WW.zufall('mb'); for (let i = 0; i < 22; i++) { const y = i * 11, m = 24 + i * 5.4, x = r.von(-m, m), b = r.von(14, 30) + i * .9, h = r.von(2.6, 4.6);
            k.leuchte(`M${x - b} ${y}Q${x - b * .5} ${y - h * 1.6} ${x} ${y - h * .5}Q${x + b * .5} ${y - h * 1.8} ${x + b} ${y}Q${x + b * .4} ${y + h * 1.4} ${x} ${y + h * .8}Q${x - b * .5} ${y + h * 1.6} ${x - b} ${y}Z`,
            '#fff0b8', { r: i === 9 ? 360 : 0, weich: 7, tag: '#dff4f0' }); } });
        B('lichtwelle', k => { const r = WW.zufall('lw'); for (let i = 0; i < 12; i++) { const x = r.von(-150, 150), y = r.von(-26, 30), b = r.von(8, 26);
            k.leuchte(`M${x - b} ${y}Q${x} ${y - 5} ${x + b} ${y}Q${x} ${y + 4} ${x - b} ${y}Z`, i % 3 ? '#4af0dc' : '#9affea', { r: i === 4 ? 230 : 0, weich: 7, a: .9, tag: '#a8dce0' }); } });
        B('mondbahn-tag', k => { for (let i = 0; i < 6; i++) { k.druck(funkel((i * 47) % 130 - 60, i * 34, 13), '#ffffff', { a: .8 }); } });
        // house boat
        B('rumpf', k => { k.teil('M-196 -52Q-150 -40 -120 -40H130Q176 -44 210 -78Q200 -10 150 14H-130Q-186 2 -196 -52Z', '#a8484a', { muster: 'bretter', mg: 13, kante: 2.6 });
            k.teil('M-198 -56Q-150 -42 -120 -42H130Q176 -46 212 -82L216 -72Q180 -30 130 -28H-120Q-160 -30 -196 -44Z', '#f3e3c0', KLEIN);
            for (const x of [-90, -30, 30, 90]) { k.teil(kreis(x, -10, 11), '#e6b04a', KLEIN); k.leuchte(kreis(x, -10, 7), LATERNE, { r: 60 }); } });
        B('boot-front', k => { k.teil('M-114 0V-134H114V0Z', '#5f9aa0', { muster: 'bretter', mg: 15 }); k.teil(recht(-118, -138, 9, 140) + recht(109, -138, 9, 140), '#f3e3c0', KLEIN);
            T.tuer(k, { x: -58, b: 46, h: 82, farbe: '#e0903c', form: 'bogen', rahmen: '#f3e3c0' }); k.fenster(40, -44, 86, 56, { rahmen: '#f3e3c0', sprossen: 2 }); k.teil(rund(-8, -40, 98, 13, 3), '#a8743f', KLEIN);
            for (let i = 0; i < 8; i++) { T.bluete(k, { x: -2 + i * 12, y: -42 - (i % 2) * 4, r: 6, farbe: ['#f08a7a', '#ffd45a'][i % 2] }); }
            auf(k, -58, -98, .7, q => q.teil(kreis(0, -8, 16) + kreis(0, -8, 8), '#f3e3c0', { regel: 'evenodd', kante: 1 })); });
        B('boot-raum', k => { stube(k, 226, 134, '#c98a5c', '#8a5f3e', { form: 'M-113 0V-133H113V0Z', muster: 'bretter', mg: 14 }); k.fenster(-70, -58, 34, 34, { form: 'rund', rahmen: '#f3e3c0', r: 60 });
            auf(k, 66, -16, .8, q => { q.teil(rund(-44, -26, 88, 20, 6), '#c23b4a', { muster: 'karo', mf: 'rgba(255,240,200,.5)', mg: 9 }); q.teil(rund(-50, -44, 8, 42, 3), '#7a5236', KLEIN);
            q.teil(rund(-40, -36, 26, 14, 6), '#f6efe0', KLEIN); }); bord(k, 56, -72, 92);
            for (const [x, f] of [[24, '#4f9ab0'], [44, '#e0903c'], [84, '#8a62b8']]) { k.teil(`M${x - 8} -72V-86H${x + 8}V-72Z`, f, MINI); } k.linie('M0 -133v18', TI, 1.6);
            k.leuchte(oval(0, -106, 9, 11), LATERNE, { r: 210 }); auf(k, -12, -14, .62, q => T.tisch(q, { b: 74, h: 44, tuch: '#f3e3c0', mf: 'rgba(79,154,176,.6)' })); });
        B('boot-dach', k => { k.teil('M-134 8Q-120 -34 0 -40Q120 -34 134 8Q60 -4 0 -4Q-60 -4 -134 8Z', '#e0a83a', { muster: 'bretter', mg: 9 }); k.teil(recht(44, -84, 22, 54), '#5b5568', KLEIN);
            k.teil('M36 -82Q55 -102 74 -82Z', '#8d91a5', KLEIN); k.linie('M-96 -20h70M-92 -20v-12h60v12', '#7a5236', 2.4);
            for (const [x, f] of [[-82, '#5a9a5a'], [-62, '#79b060'], [-44, '#5a9a5a']]) { k.teil(wolke(x, -40, 22, 20, x + 90), f, MINI); } });
        B('blattboot', k => { k.teil('M-52 -16Q-20 6 30 -4Q52 -10 62 -26Q56 6 18 14Q-34 18 -52 -16Z', '#5a9a5a', { muster: 'fell', mg: 8 }); k.linie('M-46 -12Q0 12 56 -20', '#3f6f48', 2);
            k.band('M0 0V-76', '#8a6046', 4, KLEIN); k.teil('M3 -74Q44 -60 46 -14Q22 -22 3 -12Z', '#f0c86a', { kante: 1.4 }); k.linie('M4 -64Q30 -44 36 -20M4 -44Q20 -34 26 -20', '#b0803a', 1.6); });
        B('nussschale', k => { k.teil('M-44 -18Q-40 14 0 16Q40 14 44 -18Q0 -6 -44 -18Z', '#b5854f', { muster: 'schuppen', mg: 13 }); k.teil(oval(0, -18, 44, 8), '#7a5236', KLEIN);
            k.band('M4 -18V-88', '#8a6046', 4, KLEIN); k.teil(viel(7, -86, 44, -34, 7, -28), '#f3e3c0', KLEIN); k.druck(herz(20, -46, 6), '#c23b4a');
            k.g(-26, -20, 0, 1, q => { q.linie('M0 0V-26', '#7a5236', 2.4); q.leuchte(kreis(0, -32, 7), LATERNE, { r: 130 }); }); });
        B('schwimmlicht', k => { k.teil('M-24 -2Q0 14 24 -2Q12 8 0 8Q-12 8 -24 -2Z', '#4f8a62', KLEIN);
            for (const w of [-1.2, 1.2, -.6, .6, 0]) { k.g(0, 2, w, 1, q => q.teil('M0 0Q-9 -12 0 -26Q9 -12 0 0Z', '#f3c8dc', KLEIN)); } k.leuchte(tropfen(0, -12, 5), '#ffd06a', { r: 170, flacker: .5 }); });
        B('seerosenblatt', k => { k.teil('M-58 0Q-52 -17 0 -18Q52 -17 58 0Q50 16 6 17L14 2L-10 16Q-52 14 -58 0Z', '#4f9a62', { muster: 'schuppen', mg: 14, ma: .4, kante: 1.4, schatten: 3 });
            k.linie('M12 2L-40 -4M12 2L-14 -13M12 2L36 -10M12 2L44 6', '#2f6a4a', 1.4); });
        const rose = (n, f, l) => { B(n, k => { k.teil('M-40 2Q0 16 40 2Q20 12 0 12Q-20 12 -40 2Z', '#4f9a62', KLEIN); k.teil('M0 4Q-19 -10 -8 -34Q0 -44 8 -34Q19 -10 0 4Z', f, KLEIN);
            k.teil('M0 4Q-24 -4 -20 -24Q-8 -20 0 4ZM0 4Q24 -4 20 -24Q8 -20 0 4Z', hell(f, .2), KLEIN); });
            B(n + '-auf', k => { k.teil('M-40 2Q0 16 40 2Q20 12 0 12Q-20 12 -40 2Z', '#4f9a62', KLEIN);
            for (const w of [-1.35, 1.35, -.9, .9, -.45, .45, 0]) { k.g(0, 2, w, 1, q => q.leuchte('M0 0Q-10 -16 0 -38Q10 -16 0 0Z', f, { r: 0, tag: [hell(f, .4), f] })); } k.leuchte(kreis(0, -10, 8), l, { r: 190 }); }); };
        rose('rose-r', '#f08ab8', '#fff0a0'); rose('rose-w', '#e8f0ff', '#ffe08a'); rose('rose-v', '#a88af0', '#d8fff0');
        B('schilf1', k => T.schilf(k, { h: 150, n: 8 })); B('schilf2', k => T.schilf(k, { h: 110, n: 6, saat: 4 }));
        B('steg', k => { for (const x of [-130, -50, 40, 120]) { k.band(`M${x} -20V58`, '#6b5046', 11); } k.teil(rund(-160, -30, 320, 18, 3), HOLZ, { muster: 'holz', mg: 22 });
            k.band('M-140 -30V-74', '#7a5236', 9); k.linie('M-140 -58q30 20 26 32', '#d8b98a', 3); k.teil(kreis(-140, -76, 8), '#c23b4a', KLEIN); });
        B('insel', k => { k.teil(glatt([-230, 24, -190, -20, -110, -50, 0, -66, 110, -52, 186, -20, 236, 24, 100, 46, -100, 46], true), ['#6b9a5a', '#4a4a4c'], { muster: 'gras', mg: 15 });
            for (const [x, y, b] of [[-168, 26, 70], [-60, 40, 90], [70, 42, 80], [172, 28, 64]]) { k.g(x, y, 0, 1, q => T.stein(q, { b, h: b * .44, saat: b, moos: true })); } });
        // moon clock, mirrors, beams
        const phase = (k, n, r) => { k.teil(kreis(0, 0, r), '#33406a', KLEIN); const l = '#ffedb0';
            if (n === 4) { k.leuchte(kreis(0, 0, r * .86), l, { r: 0, tag: l }); } else if (n > 0) { const s = n < 4 ? 1 : -1, m = n < 4 ? n : 8 - n, a = r * .86, q = Math.abs(m - 2) * .5 * a;
            k.g(0, 0, 0, s, z => z.leuchte(`M0 ${-a}A${a} ${a} 0 0 1 0 ${a}` + (m === 2 ? 'Z' : `A${q} ${a} 0 0 ${m < 2 ? 0 : 1} 0 ${-a}Z`), l, { r: 0, tag: l })); } };
        B('monduhr', k => { k.teil('M-60 0Q-40 -14 -30 -60H30Q40 -14 60 0Q0 12 -60 0Z', '#8d93a6', { muster: 'stein', mg: 18 }); k.teil(rund(-44, -68, 88, 14, 4), '#a9aebe', KLEIN);
            k.teil(kreis(0, -146, 84), '#a9aebe', { muster: 'schraffur', mg: 7, kante: 2.4 }); k.teil(kreis(0, -146, 72), '#2f3a62', { muster: 'sterne', mf: 'rgba(255,240,190,.35)', mg: 16 });
            for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4 - Math.PI / 2; k.g(Math.cos(w) * 55, -146 + Math.sin(w) * 55, 0, 1, q => phase(q, i, 13)); } efeu(k, [-40, -4, -56, -40, -40, -70], { l: 13 }); });
        B('uhrzeiger', k => { k.teil('M-4 8L-3 -38L-9 -34L0 -54L9 -34L3 -38L4 8Z', '#e6b04a', { kante: 1.2 }); k.teil(kreis(0, 0, 8), '#c79a3a', KLEIN); });
        B('zeiger-ding', k => { k.g(0, -4, .5, 1, q => { q.teil('M-4 8L-3 -38L-9 -34L0 -54L9 -34L3 -38L4 8Z', '#e6b04a', { kante: 1.2 });
            q.teil(kreis(0, 0, 8) + kreis(0, 0, 3.4), '#c79a3a', { regel: 'evenodd', kante: 1 }); }); });
        B('spiegel', k => { k.teil(kreis(0, 0, 38), '#c79a3a', { kante: 1.8 }); k.leuchte(kreis(0, 0, 30), '#cfeaff', { r: 90, tag: ['#e8f4f8', '#8ab0c8'] });
            k.druck(viel(-20, 6, 4, -24, 13, -21, -14, 15), '#ffffff', { a: .7 }); k.teil(viel(38, -8, 58, 0, 38, 8), '#e6b04a', KLEIN); k.teil(kreis(-38, 0, 6) + kreis(0, -38, 5) + kreis(0, 38, 5), '#e6b04a', KLEIN); });
        B('spiegelfuss', k => { k.teil('M-34 0Q-12 -10 -8 -60L-26 -84L-18 -90L0 -72L18 -90L26 -84L8 -60Q12 -10 34 0Q0 10 -34 0Z', '#8d93a6', { muster: 'schraffur', mg: 6 }); });
        const strahl = (n, l) => B(n, k => { k.leuchte(`M0 -5L${l} -9Q${l + 10} 0 ${l} 9L0 5Z`, '#bfe4ff', { r: 0, a: .5, weich: 14, tag: '#eaf4f8' });
            k.leuchte(`M0 -1.200H${l}V1.200H0Z`, '#ffffff', { r: 0, a: .8, weich: 4 }); }); strahl('strahl-a', 460); strahl('strahl-b', 768); strahl('strahl-c', 678); strahl('strahl-k', 260); strahl('strahl-m', 640);
        B('hohlstumpf', k => { k.teil('M-86 10Q-70 -40 -72 -110L-54 -146L-34 -118L-10 -160L14 -122L40 -150L66 -112Q66 -40 90 10Q0 30 -86 10Z', ['#8a6448', '#5a4048'], { muster: 'holz', mg: 15, grad: 'h' });
            k.teil(oval(0, -62, 36, 42), '#8a6248', KLEIN); k.druck(oval(0, -60, 28, 34), '#1d1430'); moosfleck(k, -58, -22, 60, 34, 4);
            for (let i = 0; i < 3; i++) { k.teil(`M58 ${-50 - i * 22}q28 -10 32 6q-18 6 -32 2Z`, '#d8a86a', KLEIN); } });
        B('hohlstumpf-hell', k => { k.teil('M-86 10Q-70 -40 -72 -110L-54 -146L-34 -118L-10 -160L14 -122L40 -150L66 -112Q66 -40 90 10Q0 30 -86 10Z', ['#8a6448', '#5a4048'], { muster: 'holz', mg: 15, grad: 'h' });
            k.teil(oval(0, -62, 36, 42), '#8a6248', KLEIN); k.druck(oval(0, -60, 28, 34), '#2a3a6a'); k.leuchte(oval(0, -60, 26, 32), '#5fa8e8', { r: 200, a: .6, tag: '#a8c0d0' }); moosfleck(k, -58, -22, 60, 34, 4); });
        // concert
        B('notenpult', k => { k.band('M0 0V-66M-22 4L0 -16L22 4', '#4a3a4a', 5); k.teil(viel(-62, -134, 62, -134, 54, -62, -54, -62), '#f6ecd0', { kante: 1.8, kf: '#7a5236' });
            k.linie('M-46 -118H46M-46 -108H46M-46 -98H46M-46 -88H46M-46 -78H46', '#8a7a8a', 1.2);
            [['#e8c84a', -36, -92], ['#5a9ad8', -12, -106], ['#e0705a', 12, -84], ['#6faa4a', 36, -112]].forEach(([f, x, y]) => { k.teil(oval(x, y, 10, 8), f, MINI);
            k.druck(kreis(x - 4, y - 7, 3.4) + kreis(x + 4, y - 7, 3.4), f); k.druck(kreis(x - 4, y - 8, 1.6) + kreis(x + 4, y - 8, 1.6), TI); k.linie(`M${x + 10} ${y}V${y - 18}`, TI, 1.8); }); });
        B('entennest', k => { k.teil('M-50 0Q-46 -20 0 -20Q46 -20 50 0Q30 16 0 16Q-30 16 -50 0Z', '#b09a6a', { muster: 'stroh', mg: 9 }); });
        B('blubber', k => { for (const [x, y, r] of [[-18, 0, 9], [2, -8, 13], [20, 2, 7], [-4, 8, 6]]) { k.druck(kreis(x, y, r), '#d8fff8', { a: .45 }); k.linie(kreis(x, y, r), '#ffffff', 1.4, { a: .9 });
            k.druck(kreis(x - r * .35, y - r * .35, r * .22), '#ffffff'); } });
        B('seeschlange', k => { const f = '#4fa89a', M2 = { muster: 'schuppen', mg: 13 };
            for (const [x, r] of [[-150, 34], [-78, 46]]) { k.teil(`M${x - r} 6Q${x - r} ${-r * 1.5} ${x} ${-r * 1.5}Q${x + r} ${-r * 1.5} ${x + r} 6H${x + r * .45}Q${x + r * .4} ${-r * .7} ${x} ${-r * .7}Q${x - r * .4} ${-r * .7} ${x - r * .45} 6Z`,
            f, M2); k.teil(viel(x - 12, -r * 1.46, x, -r * 1.9, x + 12, -r * 1.46), '#f0c86a', KLEIN); }
            k.teil('M-10 6Q-20 -90 20 -150Q50 -190 100 -170Q130 -158 128 -138Q120 -120 80 -122Q56 -120 50 -90Q40 -40 44 6Z', f, M2); k.auge(62, -156, 12, { iris: '#f0c84a' }); k.linie('M84 -134q22 8 38 -8', TI, 2.4);
            k.druck(kreis(114, -154, 3), '#2f6a62'); k.teil(viel(22, -152, 8, -176, 36, -168) + viel(6, -120, -14, -134, 12, -140), '#f0c86a', KLEIN);
            k.teil('M4 -58Q20 -48 44 -58L42 -40Q20 -32 2 -42Z', '#c23b4a', { muster: 'streifen', mf: 'rgba(255,255,255,.4)', mg: 8, kante: 1.2 }); k.teil('M10 -44L4 -6L20 -8L24 -40Z', '#c23b4a', KLEIN); });
        B('wasserring', k => { k.teil('M-52 0Q-40 -12 0 -12Q40 -12 52 0Q40 14 0 14Q-40 14 -52 0ZM-30 0Q-22 6 0 6Q22 6 30 0Q20 -5 0 -5Q-20 -5 -30 0Z', '#8fdce0',
            { regel: 'evenodd', kante: 1, schatten: 2, kf: '#eafffb' }); });
        B('wasserwelle', k => { k.teil('M-60 0Q-44 -14 -28 -3Q-12 -15 4 -3Q20 -15 36 -3Q48 -12 62 0Q50 20 0 22Q-50 20 -60 0Z', '#4f9fb8',
            { muster: 'wellen', mg: 18, mf: 'rgba(200,255,250,.5)', kante: 1.3, schatten: 2, kf: '#c8f4ee' }); });
        B('flaschenpost', k => { k.g(0, -4, 1.1, 1, q => { q.teil('M-13 16Q-15 -10 -13 -14Q-12 -22 -5 -26V-40H5V-26Q12 -22 13 -14Q15 -10 13 16Q0 22 -13 16Z', '#8fc8a8', { kante: 1.4 });
            q.teil(rund(-6, 6 - 18, 13, 24, 3), '#f3e6c4', MINI); q.teil(rund(-5, -48, 10, 11, 2), '#a5764a', MINI); q.druck(rund(-10, -12, 3, 24, 1), '#fff', { a: .7 }); }); });
        B('boje', k => { k.linie('M0 0V-6', TI, 1.6); k.teil(kreis(0, 0, 13), '#f3ead6', KLEIN); k.teil('M-13 0A13 13 0 0 1 13 0Z', '#d8404a', KLEIN); k.linie('M0 -13v-10', '#7a5236', 3); });
        B('fels', k => { k.teil(glatt([-150, 20, -168, -120, -130, -280, -150, -420, -90, -500, 40, -510, 130, -470, 150, -330, 128, -200, 170, -80, 160, 20, 0, 40], true), ['#8f95a4', '#4a4c62'],
            { muster: 'stein', mg: 54, kante: 3, schatten: 9 }); moosfleck(k, -90, -486, 130, 46, 3); moosfleck(k, 90, -474, 110, 40, 5); efeu(k, [-140, -400, -120, -300, -146, -180, -120, -70], { l: 17 });
            efeu(k, [140, -420, 120, -310, 140, -200], { l: 16, blueten: '#c8b4ff' }); k.druck('M-62 -480Q-40 -260 -58 20H72Q50 -240 60 -480Z', '#2f3a55', { a: .5 }); });
        B('wasserfall', k => { k.teil('M-52 -478Q0 -502 52 -478Q46 -240 66 10Q0 26 -62 10Q-44 -240 -52 -478Z', ['#bfeef0', '#5fb0c8'], { kante: 1.6, kf: '#eafffb', schatten: 3 }); const r = WW.zufall('wf');
            let d = ''; for (let i = 0; i < 18; i++) { const x = r.von(-42, 42), y = r.von(-460, -90); d += `M${x} ${y}q${r.von(-5, 5)} 40 ${x * .1} ${r.von(50, 90)}`; } k.linie(d, '#ffffff', 3, { a: .75 });
            k.linie(d, '#3f8fa8', 1.4, { a: .4 }); });
        B('gischt', k => { k.druck(wolke(0, 0, 170, 60, 4), '#ffffff', { a: .6, weich: 10 }); for (let i = 0; i < 8; i++) { k.druck(kreis(-70 + i * 20, -20 - (i * 7) % 24, 4), '#ffffff', { a: .8 }); } });
        B('muschel', k => { k.teil('M-22 0Q-26 -20 -4 -28Q20 -30 26 -10Q28 4 12 6Q-10 10 -22 0Z', '#f0b8c8', { kante: 1.3 });
            k.linie('M12 4Q-2 -8 8 -14Q20 -14 18 -4M-14 -2Q-16 -16 -4 -22M-4 0Q-8 -14 4 -24', '#b0607a', 1.8); k.teil(viel(-20, -4, -44, 4, -20, 6), '#e8d0b0', KLEIN); });
        B('libelle', k => { for (const [w, s] of [[-.5, 1], [-.1, .9], [-2.64, 1], [-3.04, .9]]) { k.teil(blatt(0, -2, 34 * s, 7, w), '#cff4f4', { kante: .7, schatten: 1 }); }
            k.leuchte(rund(-3, -6, 6, 34, 3), TUERKIS, { r: 60 }); k.teil(kreis(0, -9, 6), '#2f6a72', MINI); });
        B('angelschnur', k => { k.linie('M0 0V120', '#f3ead6', 1.4); });
    }

    // =====================================================================================================================
    // troll bridge
    function bilderBruecke() {
        B('bruecke', k => { k.teil('M-330 10V-268Q-160 -326 0 -326Q170 -326 334 -268V10H240V-70Q236 -196 134 -204Q34 -196 30 -70V10H-26V-60Q-36 -204 -150 -212Q-262 -204 -270 -60V10Z', ['#9c98a6', '#565264'],
            { muster: 'stein', mg: 38, kante: 3, schatten: 10 });
            for (const [x, y, a, b] of [[-148, -64, 122, 152], [134, -70, 106, 138]]) { for (let i = 0; i <= 10; i++) { const w = Math.PI + i / 10 * Math.PI;
                k.g(x + Math.cos(w) * (a + 8), y + Math.sin(w) * (b + 4), w + Math.PI / 2, 1, q => q.teil(rund(-17, -14, 34, 30, 4), i === 5 ? '#c9bfae' : '#aeaab6', { kante: 1.3, schatten: 2.5 })); } }
            k.teil('M-338 -266Q-160 -326 0 -326Q170 -326 342 -266L342 -290Q170 -354 0 -354Q-160 -354 -338 -290Z', '#aeaab6', { muster: 'stein', mg: 26, kante: 2 });
                for (const x of [-322, -170, -2, 170, 324]) { const y = -352 + Math.abs(x) * Math.abs(x) / 1720; k.teil(rund(x - 17, y - 20, 34, 58, 4), '#b9b4be', { muster: 'stein', mg: 15, kante: 1.6 });
                k.teil(kreis(x, y - 32, 13), '#8d93a6', KLEIN); }
            moosfleck(k, -300, -290, 90, 34, 3); moosfleck(k, 60, -336, 110, 26, 7); efeu(k, [-300, -280, -312, -180, -296, -90, -312, 0], { l: 17 });
                efeu(k, [270, -280, 290, -200, 280, -120], { l: 17, blueten: '#f3e6b0' }); efeu(k, [-20, -310, 6, -220, -2, -140], { l: 15 }); });
        B('troll-front', k => { const d = 'M-104 0V-66Q-100 -188 0 -196Q100 -188 104 -66V0Z'; k.teil(d, '#8a7a8a', { muster: 'stein', mg: 24 });
            T.tuer(k, { x: 22, b: 72, h: 118, farbe: '#5a7a4a', rahmen: '#6b6070' });
            k.g(22, -84, 0, 1, q => { q.teil('M-16 -2Q-18 -20 0 -21Q18 -20 16 -2Q8 6 0 4Q-8 6 -16 -2Z', '#e6b04a', KLEIN); q.linie(kreis(0, 10, 11), '#e6b04a', 4); q.auge(-6, -10, 3.4); q.auge(6, -10, 3.4); });
            k.fenster(-58, -52, 40, 40, { form: 'rund', rahmen: '#6b6070' }); k.teil(rund(-84, -40, 52, 13, 4), '#7a5236', KLEIN);
            for (let i = 0; i < 4; i++) { k.g(-76 + i * 12, -38, 0, .3, q => T.pilz(q, { h: 50, farbe: i % 2 ? '#c23b4a' : '#e0903c' })); } k.linie('M-20 -150l60 -8', '#5a3a2c', 2); });
        B('troll-raum', k => { stube(k, 206, 192, '#6a7a5a', '#7a5a44', { form: 'M-103 0V-66Q-98 -186 0 -194Q98 -186 103 -66V0Z', muster: 'stein', mg: 26 }); bord(k, 40, -108, 90);
            [['#d8404a', 10], ['#4f9ab0', 32], ['#ffd45a', 54], ['#8a62b8', 74]].forEach(([f, x], i) => { k.teil(rund(x - 9, -130, 18, 22, 5), '#cfe0e4', KLEIN);
            for (let n = 0; n < 5; n++) { k.druck(kreis(x - 5 + (n % 3) * 5, -112 - Math.floor(n / 3) * 6, 3), f); } });
            auf(k, 52, -14, .72, q => { q.teil(rund(-56, -36, 112, 28, 9), '#a8743f', { muster: 'fell', mg: 8 }); q.teil(rund(-60, -58, 10, 56, 4), '#5a4034', KLEIN);
            q.teil(rund(-46, -50, 34, 20, 9), '#c9b48a', KLEIN); }); k.leuchte(bogen(-66, -16, 44, 44), '#ff9a3a', { r: 220, flacker: .6 });
            k.teil('M-94 -14V-66Q-66 -84 -38 -66V-14H-46V-40Q-66 -70 -86 -40V-14Z', '#5b5568', { muster: 'stein', mg: 11, kante: 1.2 }); auf(k, -66, -76, .7, q => T.krug(q, { h: 34, farbe: '#c2703a' }));
            auf(k, -34, -112, .7, q => T.bilderrahmen(q, { b: 44, h: 44, farbe: '#e8c8a0' })); k.druck(kreis(-34, -128, 8), '#8fae6a'); k.auge(-37, -129, 2.4); k.auge(-31, -129, 2.4); });
        B('zollhaus', k => { k.teil(recht(-48, -112, 96, 114), '#c23b4a', { muster: 'streifen', mf: 'rgba(255,240,210,.85)', mg: 32 });
            k.teil('M-66 -108Q-40 -156 0 -168Q40 -156 66 -108Q0 -124 -66 -108Z', '#5a6a8a', { muster: 'ziegel', mg: 13 }); k.leuchte(recht(-30, -92, 60, 42), '#ffcf7a', { r: 170, tag: ['#5a4a5a', '#3f3044'] });
            k.teil(rund(-38, -52, 76, 9, 2), HOLZ, KLEIN); k.teil(kreis(0, -172, 7), '#e6b04a', KLEIN); k.teil(kreis(0, -128, 12), '#f3e3c0', KLEIN);
            for (const [x, y] of [[-3, -131], [3, -131], [-3, -125], [3, -125]]) { k.druck(kreis(x, y, 1.8), '#c23b4a'); } });
        B('schranke', k => { k.teil(rund(-10, -10, 156, 13, 5), '#f3e3c0', { kante: 1.4 });
            for (let i = 0; i < 5; i++) { k.druck(viel(4 + i * 28, -10, 18 + i * 28, -10, 12 + i * 28, 3, -2 + i * 28, 3), '#c23b4a'); } k.teil(kreis(0, -3, 12), '#5b5568', KLEIN);
            k.teil(kreis(146, -4, 9), '#ffd45a', KLEIN); }); B('schrankpfahl', k => k.band('M0 6V-54', '#5b5568', 13));
        B('zolltafel', k => { k.band('M0 0V-60', '#7a5236', 9); k.teil(rund(-62, -144, 124, 88, 8), '#efe2c0', { kante: 2, kf: '#7a5236' }); k.teil(kreis(-32, -114, 15), '#d8404a', KLEIN);
            k.teil(kreis(8, -114, 15), '#4f8fd0', KLEIN); for (const x of [-32, 8]) { for (const [u, v] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { k.druck(kreis(x + u, -114 + v, 2.4), '#2a1a33'); } }
            k.linie('M-12 -118v8M-16 -114h8M27 -118v8M23 -114h8', '#5a4a5a', 2.6); k.teil(kreis(44, -114, 13), '#f0c85a', KLEIN); k.linie('M36 -118q3 -4 6 0M46 -118q3 -4 6 0', TI, 1.8);
            k.teil('M36 -112H52Q51 -102 44 -102Q37 -102 36 -112Z', '#5a1626', MINI); k.linie('M-46 -84h34', '#8a7a8a', 3); k.linie('M2 -84h16M12 -90l8 6l-8 6', '#5a8a4a', 3.4);
            k.teil(rund(28, -92, 26, 14, 3), '#c23b4a', MINI); k.linie('M-46 -70h92', '#b9a07a', 2, { strich: [7, 6] }); });
        B('knopfglas', k => { k.teil('M-24 -60Q-34 -54 -32 -40V-10Q-32 0 -22 0H22Q32 0 32 -10V-40Q34 -54 24 -60Z', '#cfe4ea', { kante: 1.8 }); const r = WW.zufall('kg');
            for (let i = 0; i < 26; i++) { const x = r.von(-24, 24), y = -r.von(6, 34); k.teil(kreis(x, y, 5), r.aus(['#d8404a', '#ffd45a', '#4f8fd0', '#5aa85a', '#c98af0', '#f3e3c0']), MINI);
            k.druck(kreis(x - 1.4, y, .9) + kreis(x + 1.4, y, .9), TI); } k.teil(rund(-26, -70, 52, 12, 4), '#7a5236', KLEIN); k.druck(rund(-26, -50, 5, 38, 2), '#ffffff', { a: .65 }); });
        B('waschplatz', k => { k.teil('M-52 0Q-58 -26 -52 -36H52Q58 -26 52 0Q0 10 -52 0Z', '#a5764a', { muster: 'holz', mg: 12 }); k.teil(oval(0, -36, 52, 10), '#9fdcec', KLEIN);
            for (const [x, y, r] of [[-28, -44, 10], [-8, -50, 13], [16, -46, 11], [34, -42, 8]]) { k.druck(kreis(x, y, r), '#ffffff', { a: .75 }); k.linie(kreis(x, y, r), '#ffffff', 1); }
            k.g(26, -30, .3, 1, q => { q.teil(rund(-14, -50, 28, 52, 3), '#c9a06a', KLEIN); for (let i = 0; i < 5; i++) { q.linie(`M-10 ${-42 + i * 7}h20`, '#8a5f3e', 2); } }); });
        B('spinnennetz', k => { let d = ''; const n = 9; for (let i = 0; i < n; i++) { const w = i / n * 6.283; d += `M0 0L${Math.cos(w) * 88} ${Math.sin(w) * 88}`; }
            for (const r of [18, 34, 50, 66, 80]) { for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, m = (a + b) / 2;
            d += `M${Math.cos(a) * r} ${Math.sin(a) * r}Q${Math.cos(m) * r * .84} ${Math.sin(m) * r * .84} ${Math.cos(b) * r} ${Math.sin(b) * r}`; } } k.linie(d, '#eef4ff', 1.5, { a: .9 });
            for (const [x, y] of [[40, 30], [-50, 14], [10, -50], [-22, 44], [60, -22]]) { k.leuchte(kreis(x, y, 3), '#e8f8ff', { r: 0 }); } });
        B('spinne', k => { k.linie('M0 -150V-20', '#eef4ff', 1.3); for (const s of [-1, 1]) {
            k.linie(`M${s * 12} -8Q${s * 34} -30 ${s * 40} -2M${s * 13} -2Q${s * 34} -14 ${s * 36} 14M${s * 12} 4Q${s * 28} 6 ${s * 26} 26M${s * 10} -14Q${s * 24} -40 ${s * 34} -30`, '#3a3050', 3); }
            k.teil(kreis(0, 0, 19), '#5a4a86', { muster: 'fell', mg: 6 }); k.teil(kreis(0, -17, 12), '#6b5a9a', KLEIN); k.auge(-5, -19, 4.4); k.auge(6, -19, 4.4); k.linie('M-4 -11q5 4 9 0', TI, 1.6);
            k.teil('M-13 -9Q0 -2 13 -9L12 -3Q0 4 -12 -3Z', '#e0903c', { muster: 'streifen', mf: 'rgba(255,255,255,.6)', mg: 6, kante: .8 }); k.teil('M8 -4L16 14L8 15L4 -2Z', '#e0903c', MINI); });
        B('bruecklaterne', k => { T.laterne(k, { h: 126, farbe: '#4a4a5c', art: 'pfahl' }); });
        B('warnschild', k => { k.band('M0 0V-64', '#7a5236', 7); k.teil(viel(-38, -58, 0, -124, 38, -58), '#ffd45a', { kante: 1.8, kf: '#c23b4a' });
            k.g(0, -62, 0, .62, q => { q.teil('M-23 -30Q-22 -51 0 -51Q23 -51 24 -30Q30 -12 17 -1Q0 8 -16 0Q-30 -10 -23 -30Z', '#8fae6a', KLEIN); q.auge(-8, -28, 5); q.auge(10, -28, 5);
            q.teil(oval(1, -16, 8, 7), '#a8c07a', MINI); }); });
        B('steinbank', k => { k.teil(rund(-70, -34, 140, 14, 5), '#a9aebe', { muster: 'schraffur', mg: 7 }); k.teil(rund(-54, -22, 22, 24, 3) + rund(32, -22, 22, 24, 3), '#8d93a6', { muster: 'schraffur', mg: 6 }); });
        B('stufen', k => { for (let i = 0; i < 7; i++) { k.teil(rund(-80 + i * 19, -26 - i * 26, 92, 30, 5), misch('#a9a4ae', '#6b6676', (6 - i) / 9), { muster: 'stein', mg: 18, kante: 1.6 }); } });
        B('socke-einzeln', k => { k.teil('M-8 -40H8V-14L20 -8Q20 4 8 4L-8 -4Z', '#d8404a', { muster: 'quer', mf: 'rgba(255,255,255,.7)', mg: 9, kante: 1.2 }); });
    }

    // =====================================================================================================================
    // the stone giant and the star gazer
    function bilderRiese() {
        B('riese-kopf', k => { const d = glatt([-380, 60, -372, -90, -350, -260, -290, -430, -170, -560, 10, -606, 190, -566, 310, -440, 362, -270, 384, -90, 400, 60, 200, 90, -200, 90], true);
            k.teil(d, ['#9aa1a6', '#565a70'], { muster: 'stein', mg: 90, ma: .4, kante: 3.4, schatten: 12 });
            k.linie('M-280 -330Q-240 -360 -190 -352M-60 -520l24 46l-10 40M250 -330l-30 50l14 30M-330 -140l40 30l-6 46M300 -90l-46 20M-120 -40l-30 30M170 10l-40 26', '#3a3a50', 4, { a: .55 });
                k.druck('M-250 -140Q-200 -60 -220 40Q-280 0 -300 -90Z', '#3a3a50', { a: .16 }); k.druck('M250 -140Q200 -60 230 40Q290 0 310 -90Z', '#3a3a50', { a: .16 });
                for (let i = 0; i < 5; i++) { k.druck(oval(-210, -96, 74 - i * 12, 44 - i * 7), '#c8907c', { a: .07 }); k.druck(oval(214, -96, 74 - i * 12, 44 - i * 7), '#c8907c', { a: .07 }); } });
        B('riese-haar', k => { k.teil('M-360 -190Q-400 -330 -300 -440Q-190 -580 10 -590Q210 -580 316 -450Q400 -330 366 -190Q340 -250 322 -290Q300 -240 270 -330Q230 -290 206 -380Q160 -330 120 -404Q70 -350 26 -410Q-30 -350 -76 -400Q-120 -330 -166 -380Q-190 -300 -236 -330Q-260 -250 -300 -300Q-330 -240 -360 -190Z',
            ['#7fae5c', '#3f6f52'], { muster: 'gras', mg: 20, kante: 2.6, schatten: 8 }); const r = WW.zufall('rh');
            for (let i = 0; i < 12; i++) { const x = -250 + i * 46; T.bluete(k, { x, y: -470 + Math.abs(x) * .32 + r.von(-20, 30), r: r.von(7, 12), farbe: r.aus(['#f3ead6', '#c8b4ff', '#ffd45a']) }); } });
        B('riese-baeume', k => { k.g(-150, 0, -.08, 1, q => T.baum(q, { art: 'tanne', h: 190, b: 110, farbe: '#3f7f6c', saat: 3 }));
            k.g(-70, -20, 0, 1, q => T.baum(q, { h: 140, b: 110, farbe: '#5a9a5e', saat: 6 })); k.g(10, -26, .04, 1, q => T.baum(q, { art: 'tanne', h: 150, b: 90, farbe: '#4a8a6c', saat: 8 })); });
        const lidauge = (k, auf) => { k.teil(glatt([-88, 4, -50, -46, 14, -56, 70, -36, 92, 6, 50, 38, -44, 38], true), '#666a80', { muster: 'schraffur', mg: 9 });
            if (auf) { k.leuchte(glatt([-70, 2, -36, -32, 14, -38, 56, -22, 72, 4, 40, 24, -36, 24], true), '#e8f6d0', { r: 240, tag: ['#f6f2dc', '#d8dcc0'] }); k.druck(kreis(4, -4, 27), '#5fb08a');
            k.linie(kreis(4, -4, 27), '#2f6a5a', 4); k.druck(kreis(4, -4, 13), '#1b1026'); k.druck(kreis(12, -14, 7), '#ffffff');
            } else { k.teil(glatt([-76, 2, -40, -36, 14, -44, 62, -26, 78, 6, 40, 28, -36, 28], true), '#9aa1a6', { muster: 'schraffur', mg: 10, kante: 1.4 }); k.linie('M-72 8Q0 44 74 10', '#2a2a40', 7); } };
        B('riese-auge', k => lidauge(k, false)); B('riese-auge-auf', k => lidauge(k, true));
        B('riese-braue', k => { k.teil('M-110 14Q-90 -30 -20 -34Q60 -36 112 0Q60 -6 20 2Q-50 0 -110 14Z', '#5a8a4f', { muster: 'gras', mg: 13 });
            k.teil(blaetter([-80, 4, -50, 0, -20, -4, 10, 0, 44, -4, 80, 0], 24, WW.zufall('br')), '#79ac5a', KLEIN); });
        B('riese-nase', k => { k.teil('M-40 -170Q-56 -80 -92 -34Q-110 20 -56 28Q-30 40 0 30Q34 40 60 28Q112 18 92 -34Q56 -80 44 -170Q0 -190 -40 -170Z', ['#a9b0b4', '#6a6e84'],
            { muster: 'schraffur', mg: 12, kante: 2.4, schatten: 8 }); k.druck(oval(-38, 16, 20, 10) + oval(38, 16, 20, 10), '#2a2a40', { a: .8 }); });
        B('riese-mund', k => { k.linie('M-130 0Q-60 30 0 16Q60 30 130 -4', '#2a2a40', 10); k.teil('M-100 12Q-50 40 0 28Q50 40 100 10Q60 58 0 58Q-60 58 -100 12Z', '#8a8fa0', { muster: 'schraffur', mg: 9 }); });
        B('riese-mund-auf', k => { k.teil('M-130 -6Q0 26 130 -8Q112 84 0 90Q-112 84 -130 -6Z', '#3a2438', { kante: 2.2, kf: '#8a8fa0' }); k.teil(oval(0, 72, 54, 18), '#c86a78', KLEIN);
            for (const x of [-78, -40, 40, 78]) { k.teil(rund(x - 13, 4 - Math.abs(x) * .05, 26, 22, 5), '#e8e4d0', KLEIN); } });
        B('riese-bart', k => { const r = WW.zufall('rb'); for (let i = 0; i < 13; i++) { const x = -170 + i * 28, l = 130 - Math.abs(x) * .5 + r.von(-14, 14);
            wedel(k, x, -6 + Math.abs(x) * .12, l, 1.57 + x * .0016, r.von(-.3, .3), misch('#4f8a58', '#a8c86a', r.von(0, .5))); }
            k.teil(blaetter([-190, 6, -150, 0, -110, -2, -70, -6, -30, -4, 10, -6, 50, -4, 90, -4, 130, 0, 180, 6], 40, r), '#5f9a5c', KLEIN); });
        B('riese-ohr', k => { k.teil('M10 -90Q-70 -110 -80 -30Q-84 50 -20 80Q14 84 14 40Z', ['#8f959c', '#5a5e74'], { muster: 'stein', mg: 30, kante: 2.4 });
            k.linie('M-6 -56Q-52 -60 -50 -10Q-44 30 -14 36', '#3a3a50', 6, { a: .7 }); k.g(-40, -92, 0, .5, q => T.pilz(q, { h: 50, farbe: '#c23b4a' })); });
        B('riese-hand', k => { k.teil('M-120 30Q-150 -50 -110 -110Q-60 -140 20 -130Q90 -126 120 -80Q136 -20 116 30Q0 54 -120 30Z', ['#a0a7ab', '#5f6378'], { muster: 'stein', mg: 44, kante: 2.6, schatten: 8 });
            for (const [x, h] of [[-92, 74], [-42, 92], [10, 90], [60, 74]]) { k.teil(rund(x - 24, -h - 34, 48, h + 40, 22), ['#a9b0b4', '#6a6e84'], { muster: 'schraffur', mg: 11, kante: 2 });
            k.linie(`M${x - 14} ${-h + 8}q14 8 28 0`, '#3a3a50', 3, { a: .6 }); k.druck(rund(x - 13, -h - 28, 26, 16, 8), '#c8ced0', { a: .7 }); } });
        B('moospolster', k => { k.teil(wolke(0, -14, 84, 34, 5), '#7fb552', { muster: 'gras', mg: 9 });
            for (const [x, y] of [[-22, -28], [2, -32], [24, -24]]) { k.linie(`M${x} ${y + 6}v-12`, '#b0603c', 1.6); k.teil(tropfen(x, y - 5, 3.4), '#c8803c', MINI); } });
        for (let i = 0; i < 4; i++) { B('rune' + i, k => { k.leuchte(kreis(0, 0, 31), '#4ac8c0', { r: 100, tag: ['#8aa8b0', '#667a8c'], weich: 10 }); RUNE[i](k); }); }
        B('runenstein', k => { k.teil('M-54 6Q-62 -60 -46 -118Q-20 -152 14 -146Q52 -132 54 -90Q60 -40 58 6Q0 22 -54 6Z', ['#8f95a4', '#565a72'], { muster: 'schraffur', mg: 10, kante: 2.4 });
            moosfleck(k, -26, -128, 54, 24, 4); k.linie(kreis(0, -72, 38), '#3a3a50', 3, { a: .6 }); });
        B('sternwarte', k => { k.teil('M-84 0L-74 -118H74L84 0Z', '#d8c3a0', { muster: 'stein', mg: 24 }); T.tuer(k, { x: -30, b: 42, h: 74, farbe: '#3f5a80' }); k.fenster(34, -42, 34, 42, { form: 'bogen' });
            k.teil(rund(-86, -130, 172, 16, 4), '#a5764a', { muster: 'bretter', mg: 7 }); k.teil('M-80 -128Q-78 -222 0 -226Q78 -222 80 -128Z', '#4a6a9a', { muster: 'sterne', mf: 'rgba(255,235,160,.7)', mg: 22 });
            k.teil('M-16 -128Q-14 -220 12 -224Q38 -220 36 -128Z', '#2a2440', { kante: 1.6 }); });
        B('fernrohr', k => { k.band('M0 0L-26 56M0 0L26 56M0 0V60', '#7a5236', 6);
            k.g(0, -6, -.62, 1, q => { q.teil(rund(-52, -11, 50, 22, 3), '#a5764a', { muster: 'holz', mg: 7 }); q.teil(rund(-6, -14, 50, 28, 3), '#c79a3a', { kante: 1.4 });
            q.teil(rund(40, -18, 40, 36, 3), '#a5764a', { muster: 'holz', mg: 8 }); q.teil(rund(76, -20, 9, 40, 3), '#e6b04a', KLEIN); q.druck(recht(78, -8, 3, 16), '#2a1a33');
            q.teil(rund(-60, -7, 12, 14, 2), '#5b5568', KLEIN); }); });
        B('fernrohr-heil', k => { k.band('M0 0L-26 56M0 0L26 56M0 0V60', '#7a5236', 6);
            k.g(0, -6, -.62, 1, q => { q.teil(rund(-52, -11, 50, 22, 3), '#a5764a', { muster: 'holz', mg: 7 }); q.teil(rund(-6, -14, 50, 28, 3), '#c79a3a', { kante: 1.4 });
            q.teil(rund(40, -18, 40, 36, 3), '#a5764a', { muster: 'holz', mg: 8 }); q.teil(rund(76, -20, 9, 40, 3), '#e6b04a', KLEIN); q.leuchte(oval(88, 0, 7, 17), '#a8e0ff', { r: 170 });
            q.teil(rund(-60, -7, 12, 14, 2), '#5b5568', KLEIN); }); });
        B('sternkarte', k => { k.teil(viel(-108, -116, 108, -118, 112, -4, -106, 0), ['#33447a', '#232c58'], { kante: 1.8, kf: '#e6d3a0' });
            k.teil(rund(-116, -124, 232, 11, 5) + rund(-114, -4, 230, 11, 5), '#c79a3a', KLEIN);
            for (let i = 0; i < 4; i++) { const x = -78 + i * 52; k.g(x, -84, 0, 1, q => sternbild(q, i, .16, '#cfe8ff', 1.6)); k.linie(`M${x} -58v9m-4 -4l4 4l4 -4`, '#e6b04a', 2); k.g(x, -26, 0, .56, q => RUNE[i](q)); } });
        B('steintreppe', k => { for (let i = 0; i < 8; i++) { k.teil(rund(-60 + i * 21, -24 - i * 25, 84, 28, 6), misch('#a9aebe', '#5f637a', (7 - i) / 11), { muster: 'schraffur', mg: 8, kante: 1.6 }); } });
        B('steinkreis', k => { for (const [x, h, b] of [[-90, 150, 46], [90, 140, 50]]) {
            k.teil(glatt([x - b / 2, 6, x - b * .46, -h * .6, x - b * .2, -h, x + b * .3, -h * .97, x + b * .52, -h * .5, x + b / 2, 8], false) + 'Z', '#8d93a6', { muster: 'schraffur', mg: 10 }); }
            k.teil(glatt([-140, -146, -60, -168, 60, -160, 146, -140, 130, -112, 0, -128, -126, -118], true), '#a0a6b6', { muster: 'schraffur', mg: 10 }); moosfleck(k, -50, -164, 90, 24, 3); });
        B('nasennest', k => { k.g(0, -10, 0, 1, q => { q.teil('M-17 0Q-20 -26 0 -28Q20 -26 17 0Z', '#e0903c', KLEIN); q.auge(-5, -18, 3.6); q.auge(7, -18, 3.6);
            q.teil(viel(-2, -13, 7, -13, 2, -6), '#5b5568', MINI); }); k.teil('M-32 -12Q-28 10 0 11Q28 10 32 -12Q0 -2 -32 -12Z', '#9a7a50', { muster: 'stroh', mg: 7 }); });
        B('teetisch', k => { T.tisch(k, { b: 96, h: 46, tuch: '#4a5a8a', muster: 'sterne', mf: 'rgba(255,235,160,.8)' }); k.g(-22, -52, 0, .8, q => T.krug(q, { h: 32, farbe: '#e8e4f0' }));
            k.g(16, -52, 0, .7, q => T.buch(q, { offen: true, b: 22, h: 30 })); });
    }

    // =====================================================================================================================
    // items for the bag, front pieces, bubbles
    function bilderDinge() {
        B('tasche', k => { k.linie('M-20 -30Q0 -74 20 -30', '#7a4a2c', 4); k.teil(rund(-26, -34, 52, 36, 7), '#a8603c', { kante: 1.6 }); k.teil('M-28 -36H28V-22Q14 -8 0 -8Q-14 -8 -28 -22Z', '#c2783f', KLEIN);
            k.teil(rund(-7, -14, 14, 9, 2), '#e6b04a', MINI); k.g(0, -25, 0, .5, q => { q.teil(rund(-16, -10, 32, 20, 2), '#f3e6c4', MINI); q.linie('M-16 -10L0 3L16 -10', '#a9825a', 2); }); });
        B('brief-dachs', k => { k.teil(rund(-30, -42, 60, 42, 3), '#f3e6c4', { kante: 1.4 }); k.linie('M-30 -42L0 -18L30 -42', '#a9825a', 2);
            k.g(12, -5, 0, .38, q => { q.teil('M-24 -30Q-20 -47 0 -47Q20 -47 26 -30Q34 -14 34 -10Q16 0 0 0Q-22 -8 -24 -30Z', '#5b5663', KLEIN);
            q.druck('M-5 -47Q-4 -24 0 -12Q14 -10 33 -10Q16 -1 0 -1Q-20 -6 -23 -22L-18 -40Q-16 -20 -9 -20Q-12 -36 -5 -47Z', '#f6efe4'); q.auge(-7, -28, 4); q.auge(14, -28, 4); }); });
        B('leuchtglas', k => { k.teil(rund(-13, -44, 26, 9, 3), '#8a6a4a', KLEIN); k.teil('M-12 -36Q-19 -32 -18 -22V-6Q-18 0 -12 0H12Q18 0 18 -6V-22Q19 -32 12 -36Z', '#fff0c0', { kante: 1.4 });
            k.leuchte(wolke(0, -14, 28, 24, 3), '#ffc83a', { r: 170, flacker: .5 }); });
        B('taktstock', k => { k.g(0, 0, .5, 1, q => { q.teil('M-2 0L-1 -58H1L3 0Z', '#f6efe0', { kante: 1.1 }); q.teil(tropfen(0, 6, 6), '#a03a4a', KLEIN); }); });
        B('haken', k => { k.linie('M4 -40V-14Q4 0 -8 0Q-18 -2 -16 -14', '#8d91a5', 5); k.linie('M4 -40V-14Q4 0 -8 0Q-18 -2 -16 -14', '#e8ecf4', 2); k.linie(kreis(4, -45, 5), '#8d91a5', 3.4);
            k.linie('M-16 -14l8 5', '#8d91a5', 4); });
        B('stiefel', k => { k.teil('M-14 -48H12V-18Q34 -14 34 -2V4H-14Z', '#5a7a4a', { kante: 1.5 }); k.teil(rund(-17, -52, 32, 10, 3), '#7a9a5a', KLEIN); k.teil(rund(-15, 0, 50, 7, 2), '#3f4a3a', KLEIN);
            k.druck(tropfen(20, -8, 4), '#9fdcec'); });
        for (const [n, f] of [['knopf-rot', '#d8404a'], ['knopf-blau', '#4f8fd0']]) {
            B(n, k => { k.teil(kreis(0, -13, 14), f, { kante: 1.4 }); k.linie(kreis(0, -13, 10), dunkel(f, .4), 1.6);
            for (const [x, y] of [[-3.6, -16.6], [3.6, -16.6], [-3.6, -9.4], [3.6, -9.4]]) { k.druck(kreis(x, y, 2), '#2a1a33'); } }); }
        B('witzbuch', k => { k.teil(rund(-19, -48, 40, 50, 3), '#f6ead0', { kante: 0 }); k.teil(rund(-21, -50, 40, 50, 3), '#f0a83c', { kante: 1.5 }); k.linie('M-14 -50V0', '#a8642c', 2.4);
            k.teil(kreis(3, -26, 13), '#fff0a0', MINI); k.linie('M-5 -30q3 -4 6 0M5 -30q3 -4 6 0', TI, 1.8); k.druck('M-5 -24H11Q10 -14 3 -14Q-4 -14 -5 -24Z', '#5a1626'); });
        B('kissen', k => { k.teil('M-34 -34Q0 -26 34 -34Q28 -17 34 0Q0 -7 -34 0Q-28 -17 -34 -34Z', '#8ab86a', { kante: 1.5, muster: 'gras', mg: 8 }); k.druck(mond(0, -17, 9), '#fff4c8'); });
        B('garnrolle', k => { k.teil(rund(-13, -30, 26, 26, 3), '#f2f5ff', { kante: 1 }); k.linie('M-13 -25H13M-13 -20H13M-13 -15H13M-13 -10H13', '#a8b4d0', 1.6);
            k.teil(rund(-17, -35, 34, 7, 2) + rund(-17, -6, 34, 7, 2), '#c9a06a', KLEIN); k.linie('M13 -12q14 6 8 -10', '#eef4ff', 1.8); });
        B('mondgarn', k => { k.leuchte(rund(-13, -30, 26, 26, 3), '#fff0b0', { r: 110 }); k.linie('M-13 -25H13M-13 -20H13M-13 -15H13M-13 -10H13', '#d8b04a', 1.4);
            k.teil(rund(-17, -35, 34, 7, 2) + rund(-17, -6, 34, 7, 2), '#c9a06a', KLEIN); k.leuchte(funkel(22, -26, 8), '#fff6d0', { r: 0 }); });
        B('leuchtkleid', k => { k.leuchte('M-10 -46Q-14 -52 -7 -56Q0 -50 7 -56Q14 -52 10 -46L8 -34Q24 -10 27 0Q0 8 -27 0Q-24 -10 -8 -34Z', '#fff0a0', { r: 130, tag: ['#fff6cc', '#f0d070'] });
            for (const [x, y] of [[-8, -12], [8, -18], [2, -4], [-14, -4], [15, -5]]) { k.druck(funkel(x, y, 4.5), '#ffffff'); } });
        B('seilrolle', k => { for (let i = 0; i < 4; i++) { k.linie(oval(0, -10 - i * 6, 28 - i, 8), '#8a6a42', 7.5); k.linie(oval(0, -10 - i * 6, 28 - i, 8), '#dcbf8e', 5); }
            k.linie('M26 -12Q44 -8 40 4', '#dcbf8e', 5); });
        B('oelkanne', k => { k.linie('M14 -18L46 -44', '#8d91a5', 5); k.teil('M-20 0Q-22 -18 -10 -26H10Q22 -18 20 0Z', '#4f8a8a', { kante: 1.5 }); k.teil(rund(-6, -34, 12, 10, 3), '#c79a3a', KLEIN);
            k.linie('M-18 -6Q-38 -10 -30 -24Q-24 -30 -14 -22', '#4f8a8a', 4); k.druck(tropfen(0, -8, 5), '#ffd45a'); k.teil(tropfen(50, -40, 3), '#e6b04a', MINI); });
        B('brot', k => { k.teil('M-30 0Q-38 -28 -18 -32Q0 -38 18 -32Q38 -28 30 0Z', '#c9853c', { kante: 1.5 }); k.linie('M-16 -26l8 12M-1 -29l8 13M14 -27l7 12', '#f3d8a0', 4); });
        B('linse', k => { k.teil(kreis(0, -18, 19) + kreis(0, -18, 14), '#c79a3a', { regel: 'evenodd', kante: 1.2 }); k.leuchte(kreis(0, -18, 14), '#a8e4ff', { r: 60, tag: ['#dff4fa', '#8fc3cf'] });
            k.druck(viel(-9, -14, 1, -28, 6, -26, -5, -9), '#ffffff', { a: .8 }); });
        B('putztuch', k => { k.teil('M-28 -34Q0 -44 28 -36Q22 -18 30 0Q14 -6 4 2Q-10 -6 -26 2Q-20 -18 -28 -34Z', '#e8b0c4', { muster: 'karo', mf: 'rgba(200,60,90,.55)', mg: 11, kante: 1.3 }); });
        B('zettel-mond', k => { k.teil(viel(-24, -44, 22, -46, 26, 0, -22, 2), '#efe2c0', { kante: 1.2 }); k.druck(kreis(0, -28, 11), '#e0b84a'); k.linie('M0 -14v6', '#8a5a4a', 2);
            k.g(0, -4, 0, .3, q => T.zahnrad(q, { r: 14, farbe: '#5f9a4a' })); });
        B('lachmund', k => { k.teil(kreis(0, 0, 22), '#f0c85a', KLEIN); k.linie('M-13 -7q5 -7 10 0M4 -7q5 -7 10 0', TI, 2.6); k.druck('M-13 2H14Q12 16 0 16Q-12 16 -13 2Z', '#5a1626'); });
        B('angelrute', k => { k.band('M0 14L84 -92', '#8a5c38', 4, { kante: .8, schatten: 2 }); k.linie('M84 -92Q90 -20 86 40', '#f3ead6', 1.3); });
        B('laterne-hand', k => { k.linie('M0 0V8', TI, 1.8); k.teil(viel(-11, 10, 11, 10, 6, 4, -6, 4), '#4a4a5c', KLEIN); k.leuchte(rund(-9, 11, 18, 22, 3), LATERNE, { r: 200, flacker: .3 });
            k.linie('M0 11V33', '#4a4a5c', 1.8); k.teil(rund(-11, 33, 22, 5, 1), '#4a4a5c', KLEIN); });
            B('laterne-leer', k => { k.linie('M0 0V8', TI, 1.8); k.teil(viel(-11, 10, 11, 10, 6, 4, -6, 4), '#4a4a5c', KLEIN); k.teil(rund(-9, 11, 18, 22, 3), '#8a98a8', MINI); k.linie('M0 11V33', '#4a4a5c', 1.8);
            k.teil(rund(-11, 33, 22, 5, 1), '#4a4a5c', KLEIN); });
        B('nadelfaden', k => { k.linie('M0 0L26 -20', '#e8ecf4', 3); k.linie('M4 -3q-20 10 -10 22t-8 16', '#ffe08a', 1.8); });
            B('stricken', k => { k.linie('M-6 -10L20 10M22 -12L-2 12', '#c9a06a', 3); k.teil('M-6 0H22L20 34Q8 40 -4 34Z', '#c23b4a', { muster: 'quer', mf: 'rgba(255,255,255,.5)', mg: 7, kante: 1 }); });
            B('hammerle', k => { k.band('M0 10V-26', '#a5764a', 4, KLEIN); k.teil(rund(-13, -36, 26, 13, 3), '#5b5568', KLEIN); });
            B('flosche', k => { k.linie('M0 6V-34', '#c79a3a', 5); k.druck(kreis(0, -24, 1.6) + kreis(0, -16, 1.6) + kreis(0, -8, 1.6), TI); });
            B('stab-stern', k => { k.linie('M0 14V-34', '#8a5c38', 3.4); k.leuchte(stern(0, -42, 12, 5.4), '#fff0a0', { r: 110 }); });
            B('becher', k => { k.teil('M-9 0L-11 -20H11L9 0Z', '#c2703a', KLEIN); k.linie('M11 -16q10 0 8 8q-2 4 -9 4', '#c2703a', 3); });
            B('buchle', k => k.g(0, 8, 0, .8, q => T.buch(q, { offen: true, b: 18, h: 28 }))); B('fernglas', k => { k.teil(rund(-4, -10, 30, 12, 4), '#5b5568', KLEIN); k.teil(rund(20, -13, 10, 18, 3), '#c79a3a', KLEIN); });
        B('wichteldorf', k => { for (const [x, h, f, w] of [[-120, 70, '#c86a5a', '#d8c8a8'], [-50, 92, '#5a8ab0', '#c8b8a0'], [20, 64, '#8a6ab0', '#d8c8a8'], [92, 84, '#c89a4a', '#c0b098']]) {
            k.teil(recht(x - 24, -h * .55, 48, h * .55), w, { muster: 'stein', mg: 14, kante: 1.6 });
            k.teil(`M${x - 38} ${-h * .5}Q${x - 16} ${-h * .8} ${x + 8} ${-h * 1.5}Q${x + 16} ${-h * .8} ${x + 38} ${-h * .5}Z`, f, { muster: 'ziegel', mg: 10, kante: 1.6 });
            k.leuchte(bogen(x - 8, -h * .16, 13, 18), LATERNE, { r: 90 }); k.teil(bogen(x + 11, 0, 14, 24), '#6b4a3a', MINI); } });
        B('himmelslaterne', k => { k.leuchte('M-20 0Q-34 -34 -18 -56Q0 -66 18 -56Q34 -34 20 0Q0 8 -20 0Z', '#ffb45a', { r: 230, flacker: .4, tag: ['#fff0d0', '#e8b880'] });
            k.linie('M-20 0Q0 8 20 0M-6 -60Q-12 -30 -7 4M6 -60Q12 -30 7 4', '#a8602c', 1.5, { a: .6 }); });
        B('eichellicht', k => { k.linie('M0 0V22', TI, 1.8); k.teil('M-17 36Q-16 22 0 20Q16 22 17 36Q0 44 -17 36Z', '#7a5236', { muster: 'schuppen', mg: 7, kante: 1.2 });
            k.leuchte('M-14 39Q0 45 14 39Q14 60 0 70Q-14 60 -14 39Z', LATERNE, { r: 200, flacker: .3, tag: ['#f0d8a0', '#d0a860'] }); });
        B('vogelhaus', k => { k.linie('M0 0V16', TI, 1.8); k.teil(viel(-36, 38, 0, 8, 36, 38), '#4f8a9a', { muster: 'ziegel', mg: 9 }); k.teil(rund(-26, 34, 52, 50, 3), '#e0b070', { muster: 'bretter', mg: 9 });
            k.druck(kreis(0, 54, 11), '#3a2438'); k.band('M0 74V82M-10 78H10', '#8a5c38', 4, MINI); k.teil(herz(-17, 74, 4) + herz(17, 74, 4), '#c23b4a', MINI); });
        B('baumschaukel', k => { k.linie('M-22 0L-24 150M22 0L24 150', '#d8b98a', 2.6); k.teil(rund(-34, 148, 68, 10, 3), HOLZ, { muster: 'bretter', mg: 5 }); });
            B('baumtuer', k => { T.tuer(k, { b: 34, h: 52, farbe: '#5a8a6a', rahmen: '#7a5236' }); k.teil(rund(-30, 0, 60, 8, 3), HOLZ, KLEIN); });
        B('kobel', k => { k.teil(kreis(0, -34, 38), '#8a6044', { muster: 'stroh', mg: 10 }); k.druck(oval(6, -32, 15, 17), '#2a1a2c');
            k.teil(blaetter([-28, -52, -12, -66, 10, -68, 28, -54, -34, -28], 20, WW.zufall('ko')), '#79b060', KLEIN); eichel(k, 34, -4, .8); });
        B('eichelchen', k => eichel(k, 0, 0, 1)); B('ranke', k => { const r = WW.zufall('ra'), p = []; for (let i = 0; i < 26; i++) { p.push(Math.sin(i * .5) * 5, -i * 26); } k.linie(glatt(p), '#3f6a4a', 3);
            k.teil(blaetter(p, 15, r), '#4f8f62', KLEIN); });
        B('rankekurz', k => { const p = []; for (let i = 0; i < 7; i++) { p.push(Math.sin(i * .6) * 4, -i * 24); } k.linie(glatt(p), '#3f6a4a', 3); k.teil(blaetter(p, 15, WW.zufall('rk')), '#4f8f62', KLEIN); });
        B('spieluhr', k => { k.teil(rund(-24, -26, 48, 26, 4), '#8a62b8', { muster: 'sterne', mf: 'rgba(255,230,150,.7)', mg: 12, kante: 1.3 }); k.teil(viel(-24, -26, -20, -46, 28, -46, 24, -26), '#6a4a98', KLEIN);
            k.g(0, -26, 0, .3, q => { q.teil('M-20 0Q-10 -30 0 -40Q10 -30 20 0Z', '#f3a6bc', MINI); q.teil(kreis(0, -46, 9), '#f4cfac', MINI); }); k.band('M24 -14h12v-8', '#e6b04a', 3, MINI); });
            B('topf', k => { k.teil('M-22 -24Q-24 0 0 0Q24 0 22 -24Z', '#5b5568', KLEIN); k.teil(oval(0, -24, 24, 6), '#8d91a5', KLEIN); k.teil(kreis(0, -31, 4), '#c23b4a', MINI);
            k.linie('M-24 -18h-8M24 -18h8', '#5b5568', 4); });
        B('besen-klein', k => k.g(0, 0, 0, .8, q => T.besen(q, { h: 120 })));
            B('baumbluete', k => { for (let i = 0; i < 6; i++) { k.g(0, 0, i * 1.047, 1, q => q.leuchte('M0 0Q-17 -16 0 -38Q17 -16 0 0Z', '#ffb8d8', { r: 0, tag: ['#fff0f6', '#f3a6c4'] })); }
            k.leuchte(kreis(0, 0, 9), '#ffe27a', { r: 150 }); }); B('teddy', k => { k.teil(kreis(-9, -34, 6) + kreis(9, -34, 6), '#b07c4c', KLEIN); k.teil(oval(0, -11, 13, 12), '#b07c4c', KLEIN);
            k.teil(kreis(0, -26, 12), '#c08c5a', KLEIN); k.druck(kreis(-4, -28, 1.8) + kreis(4, -28, 1.8), TI); k.druck(oval(0, -23, 3, 2), TI); k.linie('M-9 -16q9 6 18 0', '#c23b4a', 3.4); });
        // front layer: cut off by the lower edge
        B('v-busch1', k => { T.busch(k, { b: 300, h: 170, farbe: '#33664f', blueten: '#b89af0', zahl: 9 }); });
            B('v-busch2', k => { T.busch(k, { b: 240, h: 130, farbe: '#3f7352', saat: 6, blueten: '#8fd8e8', zahl: 8 }); });
        B('v-farn', k => farn(k, { l: 230, n: 7, saat: 3, farbe: '#2f6a58' }));
            B('v-pilze', k => { for (const [x, h, w, f] of [[-60, 110, -.1, '#c23b4a'], [54, 90, .13, '#e0783c'], [0, 160, 0, '#c23b4a']]) { k.g(x, 0, w, 1, q => T.pilz(q, { h, farbe: f })); } });
            B('v-leucht', k => { for (const [x, h, w] of [[-50, 90, -.12], [46, 76, .14], [0, 130, 0]]) { k.g(x, 0, w, 1, q => T.pilz(q, { h, b: h * .9, farbe: '#3fc0b4', licht: true, punkte: '#eafff8' })); } });
        B('v-stamm', k => { k.teil(glatt([-240, 60, -250, -40, -190, -74, 0, -84, 200, -70, 250, -30, 240, 60], true), RINDE, { muster: 'bretter', mg: 14 }); k.teil(oval(238, 0, 34, 52), '#d0a878', { kante: 1.6 });
            k.linie(oval(238, 0, 22, 34) + oval(238, 0, 10, 16), '#8a5f3e', 2); moosfleck(k, -90, -78, 190, 40, 4); k.g(60, -78, 0, .6, q => T.pilz(q, { h: 60, farbe: '#d8a03c' }));
            k.g(-190, -60, 0, .9, q => { q.teil('M-24 4Q-30 -14 -6 -16Q14 -18 26 0Q14 6 -24 4Z', '#8fbf6a', KLEIN); q.linie('M22 -4q6 -14 10 -16M18 -6q0 -14 3 -18', '#6f9a4d', 2);
            q.teil(kreis(-4, -16, 14), '#c2703a', KLEIN); q.linie('M-4 -16a4 4 0 1 1 -5 -4a8 8 0 1 1 12 8', '#5a3a2c', 2); }); });
        B('v-wurzel', k => { k.teil('M-280 80Q-250 -60 -150 -100Q-60 -130 -20 -40Q10 -90 90 -84Q210 -60 260 80Z', RINDE, { muster: 'holz', mg: 18 });
            k.druck('M-190 80Q-170 -20 -130 -30Q-90 -20 -84 80Z', '#1d1430', { a: .75 }); k.druck(kreis(-146, 10, 5) + kreis(-124, 10, 5), '#ffe08a'); moosfleck(k, 80, -76, 120, 34, 6); });
        B('v-zaun', k => T.zaun(k, { b: 260, h: 84, farbe: '#8a6448' })); B('v-gras', k => T.grasbueschel(k, { b: 200, h: 84, farbe: '#33705a', saat: 6 }));
            B('v-schilf', k => T.schilf(k, { h: 230, n: 9, saat: 8 })); B('v-stein', k => { T.stein(k, { b: 240, h: 120, moos: true, farbe: '#6b7086' }); });
            B('v-blume', k => { for (const [x, h, w] of [[-34, 120, -.15], [30, 100, .16], [0, 150, 0]]) { k.g(x, 0, w, 1, q => T.blume(q, { h, art: 'glocke', farbe: '#8a7ae0' })); } });
        B('schnecke-klein', k => { k.teil('M-24 4Q-30 -10 -6 -12Q14 -14 30 -20Q34 -8 26 0Q14 6 -24 4Z', '#a8c87a', KLEIN); k.linie('M24 -18q4 -12 10 -14M29 -18q8 -8 14 -8', '#7f9a5a', 2);
            k.teil(kreis(-4, -16, 15), '#8a62b8', KLEIN); k.linie('M-4 -16a4 4 0 1 1 -5 -4a8 8 0 1 1 12 8', '#f3e3c0', 2); });
        B('raupe', k => { for (let i = 5; i >= 0; i--) { k.teil(kreis(-34 + i * 13, -10 - (i % 2) * 4, 10), i % 2 ? '#8ad06a' : '#5fae5a', KLEIN); } k.teil(kreis(44, -20, 14), '#ffd45a', KLEIN);
            k.auge(41, -23, 3.4); k.auge(51, -23, 3.4); k.linie('M42 -14q5 4 9 0M40 -33q-3 -8 -8 -9M48 -33q4 -8 9 -8', TI, 1.6); });
            B('falterpuppe', k => { k.linie('M0 0V10', '#5a4a3a', 2); k.teil('M0 8Q-14 20 -10 44Q0 64 10 44Q14 20 0 8Z', '#7fae5c', { muster: 'quer', mf: 'rgba(40,60,30,.3)', mg: 9, kante: 1.2 }); });
            B('falterpuppe-auf', k => { k.linie('M0 0V10', '#5a4a3a', 2); k.leuchte('M0 34Q-14 -4 -46 0Q-54 30 -6 38Q-40 44 -32 66Q-10 70 0 42Q10 70 32 66Q40 44 6 38Q54 30 46 0Q14 -4 0 34Z', '#8ab8ff', { r: 170 });
            k.teil(rund(-3, 20, 6, 30, 3), '#4a3a5a', MINI); });
    }

    // =====================================================================================================================
    // everybody who lives here
    function figuren() {
        const M = (n, o) => F(n, P.mensch(o)), wichtel = (n, o) => M(n, Object.assign({ hut: 'zipfel', nase: 'knubbel', groesse: .62 }, o));
        wichtel('wichtel-rot', { farbe: '#4f7a4a', hutfarbe: '#c23b4a', bart: 'voll', bartfarbe: '#f3ead6', guertel: '#5a3a2c', dick: true });
            wichtel('wichtel-blau', { farbe: '#8a5236', hutfarbe: '#3f6aa8', bart: 'schnauz', bartfarbe: '#8a5a3a', form: 'latzhose', farbe2: '#e6c98a' });
            wichtel('wichtel-gruen', { form: 'kleid', farbe: '#5a9a5a', hutfarbe: '#e0903c', frisur: 'zoepfe', haar: '#c9622e', schuerze: '#f3e3c0', sommer: true, nase: 'klein' });
            wichtel('wichtel-lila', { farbe: '#d8b04a', hutfarbe: '#8a62b8', groesse: .46, frisur: 'wild', haar: '#3b2430', haut: 'braun', nase: 'klein' });
            wichtel('wichtel-gelbkind', { form: 'robe', farbe: '#e6e0f0', hutfarbe: '#4f9ab0', groesse: .46, frisur: 'pony', haar: '#d8a04a', nase: 'klein' });
            wichtel('wichtel-opa', { form: 'mantel', farbe: '#7a4a6a', hutfarbe: '#2f6a72', bart: 'lang', bartfarbe: '#eae6ee', brille: true, groesse: .68 });
            wichtel('wichtel-socke', { farbe: '#c2783f', farbe2: '#4a5a7a', hutfarbe: '#d8b04a', bart: 'spitz', bartfarbe: '#c9622e', schal: '#4f9a8a' });
            wichtel('wichtel-oma', { form: 'kleid', farbe: '#a8485a', hutfarbe: '#5a7a4a', frisur: 'dutt', haar: '#e4e0e8', brille: true, alt: true });
        M('dachsvater', { kopf: 'dachs', form: 'mantel', farbe: '#5a7aa8', hut: 'schlafmuetze', hutfarbe: '#5a7aa8', dick: true, muster: 'streifen', mf: 'rgba(255,255,255,.35)' });
            M('dachsmutter', { kopf: 'dachs', form: 'kleid', farbe: '#a8485a', schuerze: '#f3e3c0', groesse: .92 }); M('dachskind', { kopf: 'dachs', form: 'latzhose', farbe: '#4f8a6a', farbe2: '#f0c86a', groesse: .6 });
        M('igel-angler', { kopf: 'igel', form: 'mantel', farbe: '#d8b04a', hut: 'strohhut', hutband: '#3f6aa8', groesse: .78, farbe2: '#4a5a6a' });
            M('igelkind', { kopf: 'igel', form: 'hose', farbe: '#d8604a', schal: '#4f9ab0', groesse: .52 });
            M('igel-oma', { kopf: 'igel', form: 'kleid', farbe: '#6a5a9a', brille: true, schal: '#e0903c', groesse: .72, muster: 'blumen', mf: 'rgba(255,255,255,.5)' });
        M('frosch-dirigent', { kopf: 'frosch', form: 'mantel', farbe: '#2f2f4a', weste: '#c23b4a', hut: 'zylinder', hutfarbe: '#2f2f4a', groesse: .74 });
            for (const [n, fell, farbe, form, hut, g] of [['gelb', '#e0c040', '#7a4a8a', 'kleid', 'schleife', .54], ['blau', '#5a9ad8', '#e6a93c', 'hose', null, .62],
            ['gruen', '#6faa4a', '#c23b4a', 'hose', 'kappe', .7], ['rot', '#dc6e58', '#3f6a8a', 'kleid', 'kranz', .58]]) {
            M('frosch-' + n, { kopf: 'frosch', fell, farbe, form, hut, hutfarbe: '#f08ab8', groesse: g, dick: n === 'gruen' }); }
        M('postmeister', { kopf: 'eule', form: 'mantel', farbe: '#2f6a72', hut: 'kappe', hutfarbe: '#2f6a72', brille: true, kragen: '#e6b04a', groesse: .88, dick: true });
            M('sortiererin', { kopf: 'eule', fell: '#c9b8a0', form: 'kleid', farbe: '#8a4a6a', schuerze: '#f3e3c0', groesse: .72 });
            M('pips', { kopf: 'eule', fell: '#b9a4c8', form: 'hose', farbe: '#e0903c', hut: 'kappe', hutfarbe: '#2f7a82', groesse: .5 });
        M('fee-tuerkis', { form: 'kleid', farbe: '#4fb8b0', fluegel: '#c8fff4', frisur: 'dutt', haar: '#f3e0a0', ohren: 'spitz', groesse: .56, hut: 'kranz', hutfarbe: '#f3a6bc', hutband: '#fff0b0' });
            M('fee-rosa', { form: 'kleid', farbe: '#e07aa0', fluegel: '#ffe0f0', frisur: 'locken', haar: '#7a4a2c', haut: 'dunkel', ohren: 'spitz', groesse: .56 });
            M('fee-gelb', { form: 'rock', farbe: '#f3e3c0', farbe2: '#e6b04a', fluegel: '#fff2c0', frisur: 'zopf', haar: '#b8482e', ohren: 'spitz', groesse: .5, sommer: true });
            M('schneiderin', { form: 'kleid', farbe: '#7a5ab0', schuerze: '#f0d9a8', fluegel: '#e4d4ff', frisur: 'dutt', haar: '#d8d4e0', brille: true, ohren: 'spitz', groesse: .7, alt: true });
            M('feelicht', { form: 'kleid', farbe: '#8a94a8', fluegel: '#ccd4e0', frisur: 'pony', haar: '#4a4a6a', ohren: 'spitz', groesse: .42 });
            M('feelicht-hell', { form: 'kleid', farbe: '#ffe27a', fluegel: '#fff6c8', frisur: 'pony', haar: '#4a4a6a', ohren: 'spitz', groesse: .42 });
        M('nixe', { form: 'robe', farbe: '#2f9a9a', haut: '#8fd0d0', haar: '#1f6a8a', frisur: 'welle', hut: 'diadem', hutfarbe: '#f3ead6', hutband: '#f08ab8', muster: 'schuppen', ohren: 'spitz', groesse: .82,
            backe: '#f08ab8' }); M('wassergeist', { form: 'robe', farbe: '#4f8ad0', haut: '#a8d8e8', haar: '#5fd0b0', frisur: 'wild', ohren: 'spitz', groesse: .6, muster: 'wellen' });
            M('wassermann', { form: 'robe', farbe: '#3f7a6a', haut: '#8fc0a8', haar: '#4f8a5a', bart: 'lang', bartfarbe: '#6fae7a', frisur: 'halbglatze', hut: 'krone', hutfarbe: '#e6b04a', groesse: .84 });
        M('troll', { kopf: 'troll', form: 'hose', farbe: '#a8643c', farbe2: '#4a4a62', weste: '#4a6a5a', guertel: '#3b2a2c', dick: true, groesse: 1.36, haar: '#5a7a3a', iris: '#d8903c' });
            M('trollkind', { kopf: 'troll', form: 'latzhose', farbe: '#c25a4a', farbe2: '#f0dca0', groesse: .72, haut: '#a8c07a', haar: '#c9622e', stimme: 'kind' });
            M('trolloma', { kopf: 'troll', form: 'kleid', farbe: '#6a5a8a', haut: '#9aae84', haar: '#d8d4dc', frisur: 'dutt', schuerze: '#d8c8a0', brille: true, dick: true, groesse: .98 });
        M('waechter', { kopf: 'fuchs', form: 'mantel', farbe: '#3f4a72', hut: 'federhut', hutfarbe: '#3f4a72', hutband: '#e6b04a', schal: '#c23b4a', groesse: .9, farbe2: '#2f2f4a' });
            M('liftbaer', { kopf: 'baer', form: 'latzhose', farbe: '#3f6a8a', farbe2: '#c23b4a', hut: 'kappe', hutfarbe: '#e0a83a', dick: true, groesse: 1.08 });
            M('baecker', { kopf: 'hase', fell: '#d8c8b8', form: 'hose', farbe: '#f3ead6', schuerze: '#f8f2e4', hut: 'kochmuetze', groesse: .78 });
            M('mausmutter', { kopf: 'maus', form: 'kleid', farbe: '#4f8a9a', schuerze: '#f3e3c0', hut: 'kopftuch', hutfarbe: '#c23b4a', groesse: .56 });
            M('mauskind', { kopf: 'maus', fell: '#c8bcc0', form: 'hose', farbe: '#e6b04a', groesse: .4 });
            M('mausfloete', { kopf: 'maus', fell: '#a08a7a', form: 'mantel', farbe: '#5a7a4a', hut: 'federhut', hutfarbe: '#5a7a4a', hutband: '#c23b4a', groesse: .52 });
        M('waschbaer', { kopf: 'waschbaer', form: 'hose', farbe: '#d8d0e0', farbe2: '#5a6a8a', schuerze: '#7ab0c8', groesse: .74 });
            M('kapitaen', { kopf: 'hund', fell: '#c9a07a', form: 'mantel', farbe: '#2f4a7a', hut: 'kappe', hutfarbe: '#f3ead6', kragen: '#f3ead6', groesse: .82 });
            M('sterngucker', { kopf: 'ziege', form: 'robe', farbe: '#3a4a8a', muster: 'sterne', mf: 'rgba(255,230,150,.8)', hut: 'zipfel', hutfarbe: '#3a4a8a', brille: true, groesse: .86 });
            M('sternkind', { form: 'kleid', farbe: '#d8b04a', frisur: 'zoepfe', haar: '#2a2030', haut: 'braun', brille: true, schal: '#4a6a9a', groesse: .64 });
            M('baumgeist', { form: 'robe', farbe: '#6b8a4a', haut: '#a88a62', haar: '#5a9a5a', frisur: 'welle', hut: 'kranz', hutfarbe: '#e88a5a', hutband: '#f3ead6', ohren: 'spitz', muster: 'schuppen', groesse: .86,
            stimme: 'fee' });
        F('eule-grau', P.vogel({ art: 'eule', farbe: '#8d8a9c' })); F('eule-weiss', P.vogel({ art: 'eule', farbe: '#e4e2e8', groesse: 1.08 }));
            F('eule-braun', P.vogel({ art: 'eule', farbe: '#a8744a', groesse: .8 })); F('ente', P.vogel({ art: 'ente', farbe: '#5a8a7a', schal: '#c23b4a' })); F('rabe', P.vogel({ art: 'rabe' }));
        F('eichhorn', P.tier({ art: 'eichhorn', groesse: .72 })); F('fuchskind', P.tier({ art: 'fuchs', groesse: .7 })); F('einhorn', P.tier({ art: 'einhorn', maehne: '#8fd8e8' }));
            F('hase', P.tier({ art: 'hase', fell: '#c9b8a8', groesse: .8 })); F('igel', P.tier({ art: 'igel', groesse: .72 })); F('maus', P.tier({ art: 'maus', groesse: .6 }));
        F('nachtfalter', P.falter({ farbe: '#9a8ad8' })); F('leuchtfalter', P.falter({ farbe: '#6fe8e0', licht: true, groesse: .9 })); F('tagfalter', P.falter({ farbe: '#e8903c', groesse: .9 }));
            F('fledermaus', P.falter({ art: 'fledermaus', farbe: '#6a5a92' })); F('biene', P.falter({ art: 'biene', groesse: .8 })); F('leuchtfisch', P.fisch({ farbe: '#58d0c8', streifen: '#eafff8', groesse: .8 }));
            F('goldfisch', P.fisch({ farbe: '#f0a03c', groesse: .9 }));
        // snail with a lantern house: a puppet of its own
        const schnecke = (n, fell, haus) => F(n, { art: 'tier', stimme: 'maus', groesse: 1, hoehe: 66, geht: 'gleiten', masse: [-44, -62, 52, 4], teile: [
            { n: 'koerper', x: 0, y: -10, z: 1, male: k => { k.teil('M-52 12Q-40 -6 -10 -6Q20 -8 34 -26L48 -14Q44 10 24 12Q-10 15 -52 12Z', fell,
                { muster: 'punkte', mf: 'rgba(255,255,220,.35)', mg: 9, kante: 1.4, schatten: 2.5 }); } },
            { n: 'haus', an: 'koerper', x: -6, y: -4, z: 2, male: k => { k.teil(kreis(0, -22, 27), haus, { kante: 1.6, schatten: 3 });
                k.linie('M2 -20a6 6 0 1 1 -8 -5a13 13 0 1 1 20 12a19 19 0 1 1 -30 -18', dunkel(haus, .45), 2.6); k.leuchte(rund(-6, -12, 11, 13, 5), LATERNE, { r: 90 });
                k.teil(recht(8, -58, 9, 16), '#8a5a4a', { kante: 1, schatten: 2 }); } },
            { n: 'kopf', an: 'koerper', x: 38, y: -18, z: 3, male: k => { k.linie('M0 0q-2 -14 -7 -20M6 0q4 -12 10 -16', dunkel(fell, .2), 3.4);
                k.teil('M-10 4Q-12 -14 4 -14Q18 -12 16 2Q8 12 -10 4Z', fell, { kante: 1.2, schatten: 2 }); } },
            { n: 'gesicht', an: 'kopf', x: 0, y: 0, z: 4, varianten: { normal: k => { k.auge(-8, -24, 5); k.auge(17, -20, 5); k.linie('M4 -2q5 4 9 -1', TI, 1.6); }, freude: k => { k.auge(-8, -24, 5);
                k.auge(17, -20, 5); k.druck('M2 -4H14Q12 5 7 4Q3 4 2 -4Z', '#5a1626');
                }, staunen: k => { k.auge(-8, -25, 6.4, { pupille: .3 }); k.auge(17, -21, 6.4, { pupille: .3 }); k.druck(oval(8, 0, 3, 4), '#5a1626'); }, schlaf: k => { k.auge(-8, -24, 5, { zu: true });
                k.auge(17, -20, 5, { zu: true }); k.linie('M4 -1h7', TI, 1.6);
                }, boese: k => { k.auge(-8, -24, 5, { lid: .4, lidfarbe: fell }); k.auge(17, -20, 5, { lid: .4, lidfarbe: fell }); k.linie('M3 1q5 -5 10 -1', TI, 1.6); } } }] });
        schnecke('schnecke', '#b8d07a', '#8a62b8'); schnecke('schnecke2', '#e0b48a', '#4f9a9a');
    }

    // ---------- lives ----------
    /** one habit by day, one by night */
    const tagnacht = (t, n, mt, mn) => function* (f, w) { while (true) { const x = w.nacht; f.bleib(x ? n : t); f.miene = (x ? mn : mt) || 'normal'; yield () => w.nacht !== x; } };
    /** walks round a list of [x, y, movement, seconds, mood, thought] */
    const runde = l => function* (f, w) { yield WW.z() * 4; while (true) { for (const [x, y, t, s, m, d] of l) { yield f.geh(x, y); f.miene = m || 'normal'; if (d) { yield f.denk(d, 2); }
        yield f.tu(t || 'steh', s || 2); f.miene = 'normal'; } } };
    const flattert = (b, h) => function* (f) { const [x, y] = f.heim; while (true) { yield f.geh(x + WW.von(-b, b), y + WW.von(-h, h), { tempo: WW.von(40, 90), gangart: 'flattern' });
        if (WW.z() < .3) { yield WW.von(.4, 1.4); } } };
    const schwimmt = (b) => function* (f) { const [x, y] = f.heim; while (true) { yield f.geh(x + WW.von(-b, b), y + WW.von(-8, 8), { tempo: WW.von(24, 60) }); yield WW.von(.5, 2); } };
    const wechsel = (l) => function* (f) { yield WW.z() * 3; while (true) { for (const [t, s, m] of l) { f.miene = m || 'normal'; yield f.tu(t, s); } } };
    /** short scene for a touch: movement, mood, voice, thing that flies */
    const szene = (tu, sek, laune, ton, teil, n) => function* (f, w) { f.miene = laune || 'freude'; WW.stimmlaut(f, laune || 'freude'); if (ton) { w.ton(ton, f); }
        if (teil) { f.funken(teil, n || 6, { v0: 60, g: -30, leben: 1.6 }); } yield f.tu(tu, sek || 1.4); f.miene = 'normal'; };
    // the four rune stones start with the owl on top of each
    const LISTE_SPIEGEL = [['spiegel1', 4012, 1326], ['spiegel2', 4466, 1226], ['spiegel3', 3706, 1132]], ZIEL = [3334, 1716], winkel = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    const SPIEGEL_WINKEL = [[-1.1, winkel([4012, 1326], [4466, 1226]), .9, 2.4], [-1.5, 1.8, winkel([4466, 1226], [3706, 1132]), 2.6], [-.5, .7, -2.4, winkel([3706, 1132], ZIEL)]], SPIEGEL_RICHTIG = [1, 2, 3];
    /** shows the moon beam as far as it gets */
    function strahlen(w) {
        const an = w.monduhrAn, d = w.drehStand || {}; let da = an; for (const n of ['strahl-m', 's1', 's1k', 's2', 's2k', 's3', 's3k']) { w.hol(n).weg = true; } if (!an) { return; } w.hol('strahl-m').weg = false;
        LISTE_SPIEGEL.forEach(([id], i) => { if (!da) { return; } const p = d[id] || 0, r = p === SPIEGEL_RICHTIG[i];
            if (r) { w.hol('s' + (i + 1)).weg = false; } else { const k = w.hol('s' + (i + 1) + 'k'); k.weg = false; k.dreh = SPIEGEL_WINKEL[i][p]; da = false; } });
    }

    // =====================================================================================================================
    function bau(w) {
        w.ebene('himmel', .35, 0); w.ebene('fern', .5, .5); w.ebene('mitte', .72, .24); w.ebene('hinten', .9, .07); w.ebene('haupt', 1); w.ebene('vorn', 1.12);
        const r = WW.zufall('zauberwald'), D = (b, x, y, o) => w.deko(b, x, y, o), G = (id, b, x, y, o) => w.ding(id, b, x, y, o), Fg = (id, t, x, y, o) => w.figur(id, t, x, y, o);
        const H = 3000;                                              // order of everything up in the trees

        // ---------- sky ----------
        const hi = o => Object.assign({ ebene: 'himmel' }, o);
        G('mond', 'mond', 4000, -120, hi({ nur: 'nacht', z: 5, tipp: function* (d, w) { w.ton('spieluhr', d);
            w.streue(d.x, d.y, 'stern', { ebene: 'himmel', n: 14, v0: 260, g: 60, leben: 2.4, s: [2.6, 1], dreh: 2 }); yield d.reagier('schaukeln'); } }));
            G('sonne', 'sonne', 3300, -300, hi({ nur: 'tag', z: 5, tipp: { art: 'drehen', ton: 'harfe' } }));
        for (const [x, y, b, s] of [[700, -500, 'sterne1', 1], [1500, -150, 'sterne2', 1], [2300, -520, 'sterne1', 1.1], [3100, -560, 'sterne2', 1.1], [4100, -820, 'sterne1', 1], [5000, -640, 'sterne2', 1.1],
            [6100, -560, 'sterne1', 1.1], [2700, 60, 'sterne2', .8], [100, 40, 'sterne2', 1], [5600, 330, 'sterne2', .8], [3400, 240, 'sterne1', .8]]) { D(b, x, y, hi({ nur: 'nacht', s, z: 1, wiegen: .004 })); }
        [1, 3, 0, 2].forEach((n, i) => G('sb' + n, 'sb' + n, 4560 + i * 500, [20, -110, -20, 60][i],
            hi({ nur: 'nacht', bild2: 'sb' + n + 'x', z: 4, tipp: function* (d, w) { w.ton('harfe', d); if (!w.linseDa) { yield d.stell(1); yield 2.2; yield d.stell(0); } else { yield d.reagier('ruhig'); } } })));
        for (const [b, x, y, v] of [['wolke1', 900, -60, 7], ['wolke2', 2500, 170, 5], ['wolke1', 5200, 260, 6], ['wolke2', 4000, 330, 8]]) {
            w.treibt(G(null, b, x, y, hi({ z: 6, alpha: .8, tipp: { art: 'pumpen', ton: 'wind', teile: 'tropfen', n: 6, teileO: { ebene: 'himmel', s: [3, 2], g: 300 } } })), -1600, 7600, v, 8); }
        w.treibt(G('gaense', 'gaense', 3600, -560, hi({ nur: 'tag', z: 8, s: 1.1, tipp: { art: 'pumpen', ton: 'gans', teile: 'federchen', n: 6, teileO: { ebene: 'himmel', s: [2.4, 2], g: 60, leben: 3 } } })),
            -1400, 7800, 46, 30);
        w.treibt(G('luftschiff', 'luftschiff', 5000, 520, { ebene: 'mitte', z: 1395, s: 1.15, wiegen: .03,
            tipp: { art: 'schweben', ton: 'eule', teile: 'brief-dachs', n: 4, teileO: { g: 90, wehen: 50, leben: 3, s: [.7, .7] } } }), 2700, 6900, 11, 22);
        G('schnuppe', 'schnuppe', -9000, -500, hi({ z: 7 }));

        // ---------- far and middle distance ----------
        w.boden('b-berg', 1010, { ebene: 'fern' }); for (let i = 0; i < 13; i++) { const x = -1000 + i * 640;
            D(i % 2 ? 'fernwald1' : 'fernwald2', x, 1080 + w.bodenY('b-berg', x) * .6, { ebene: 'fern', s: .9 + r() * .4, z: 1100 + i % 3 }); }
            G('fernschloss', 'fernschloss', 4700, 860, { ebene: 'fern', z: 1005, tipp: { art: 'wachsen', ton: 'kirchglocke', teile: 'funke' } });
            for (const [x, y] of [[1500, 1110], [3600, 1130], [5700, 1120], [300, 1120]]) { G(null, 'fernlicht', x, y, { ebene: 'fern', z: 1130, tipp: { art: 'huepfen', ton: 'tuer', licht: true } }); }
        w.boden('b-mitte', 1250, { ebene: 'mitte' }); const mi = o => Object.assign({ ebene: 'mitte' }, o);
        [[-500, 1], [-120, 2], [420, 1], [820, 2], [1160, 1], [1500, 2], [2060, 1], [2700, 2], [2920, 1], [3260, 2], [3560, 1], [4700, 2], [6250, 1], [6600, 2]].forEach(([x, n], i) => {
            const y = 1290 + (i % 3) * 14; D('mstamm' + n, x, y, mi({ sp: i % 2 ? -1 : 1, z: y, s: .95 + (i % 3) * .07 }));
            D(i % 2 ? 'mkrone1' : 'mkrone2', x + 30, y - 860, mi({ sp: i % 2 ? -1 : 1, z: y + 1, wiegen: .006 })); if (i % 2 === 0) { D('mkrone2', x - 220, y - 720, mi({ z: y - 20, s: .8 })); } });
        [[430, 900], [1165, 1020], [2055, 860], [2925, 980], [3565, 820], [4700, 940], [-115, 860],
            [825, 700]].forEach(([x, y], i) => G('mf' + i, 'mfenster', x, y,
            mi({ z: 1400, tipp: { art: 'ruhig', ton: 'tuer', kommt: ['eule-grau/kopf', 'maus/kopf', 'fuchskind/kopf'][i % 3], kommtH: .5, teile: 'zzz', n: 2, licht: true } })));
            for (const [x, y, s] of [[4230, 1262, 1.1], [3980, 1290, .9], [5560, 1270, 1], [2360, 1284, .9]]) { G(null, 'wichteldorf', x, y, mi({ z: y, s, tipp: { art: 'huepfen', ton: 'tuer', licht: true } }));
            } [[3700, 700], [4100, 560], [4420, 760], [3950, 860], [4980, 700], [5460, 560]].forEach(([x, y], i) => {
            w.treibt(w.ding('hl' + i, 'himmelslaterne', x, y, mi({ z: 1390, nur: 'nacht', s: .8 + (i % 3) * .2, wiegen: .05, tipp: { art: 'schweben', ton: 'harfe', teile: 'funke', n: 8 } })), x - 260, x + 420,
            5 + i % 3 * 2, 24); }); G('mtuer1', 'mtuer', 1500, 1300, mi({ z: 1400, tipp: { art: 'klappen', ton: 'tuer' } })); G('mtuer2', 'mtuer', 3262, 1310, mi({ z: 1400, tipp: { art: 'klappen', ton: 'quietsch' } }));
        [['tanne1', -100], ['buche', 130], ['tanne2', 700], ['birke', 1000], ['tanne2', 1470], ['birke', 1680], ['tanne1', 2240], ['kahlbaum', 2660], ['birke', 3330], ['tanne1', 3700], ['tanne2', 3860],
            ['tanne2', 4030], ['buche', 4240], ['tanne1', 4420], ['tanne2', 4800], ['kahlbaum', 5130], ['birke', 5230], ['tanne1', 6060],
            ['tanne2', 6200]].forEach(([b, x], i) => G(null, b, x, 1400 + (i % 3) * 16,
            { ebene: 'hinten', wiegen: .008, sp: i % 2 ? -1 : 1, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 7, teileO: { g: 90, wehen: 40, leben: 2.4 } } }));
        w.boden('b-hinten', 1390, { ebene: 'hinten' }); for (const [x, y, b, o] of [[60, 70, 'dach1', {}], [820, 50, 'dach2', { sp: -1 }], [1420, 90, 'dach1', { sp: -1 }], [2620, 60, 'dach2', {}],
            [3140, 60, 'dach1', {}], [4780, 40, 'dach2', { s: .8 }]]) { G(null, b, x, y,
            Object.assign({ ebene: 'hinten', z: 1500, wiegen: .01, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 9, teileO: { g: 100, wehen: 50, leben: 3 } } }, o)); }

        // ---------- ground ----------
        w.boden('b-hang', 1130); w.boden('b-huegel', 1330); w.boden('b-grund', 1470); w.boden('b-pfad', 1600); w.boden('b-wiese', 1735); w.boden('b-vorn', 1888, { ebene: 'vorn' });
        const seen = [['b-see1', 1350], ['b-see2', 1440], ['b-see3', 1550], ['b-see4', 1650], ['b-bach', 1560], ['b-bach', 1634]].map(([n, y], i) => { const a = w.dinge.length;
            w.boden(n, y, { fest: true, z: [1470, 1471, 1549, 1649, 1559, 1633][i] }); return { d: w.dinge.slice(a), i }; }); w.wasser = seen;

        bauPilze(w, r, D, G, Fg); bauBaum(w, r, D, G, Fg, H); bauPost(w, r, D, G, Fg); bauSee(w, r, D, G, Fg); bauBruecke(w, r, D, G, Fg); bauRiese(w, r, D, G, Fg); bauVorn(w, r, D, G, Fg);
        geschichten(w);
    }

    // =====================================================================================================================
    function bauPilze(w, r, D, G, Fg) {
        // roundabout
        G('karussell', 'karussell-stiel', 290, 1152, { z: 1150, tipp: function* (d, w) { w.karussell = 1; w.ton('spieluhr', d); yield d.reagier('ruhig'); yield 5; w.karussell = 0; } });
            G('karussellhut', 'karussell-hut', 290, 836, { z: 1163, ton: 'spieluhr', tipp: function* (d, w) { w.karussell = 1; w.ton('spieluhr', d); d.funken('note', 6, { g: -40 }); yield d.reagier('schaukeln');
            yield 5; w.karussell = 0; } });
        [['a', 118], ['b', 214], ['c', 372], ['d', 466]].forEach(([n, x], i) => { G('sitz-' + n, 'sitz-' + n, x, 782, { z: i % 2 ? 1149 : 1160, wiegen: .05, tipp: { art: 'schaukeln', ton: 'quietsch' } }); });
        Fg('k-wichtel', 'wichtel-lila', 118, 966, { z: 1159.5, tut: 'sitzen', mine: 'freude', tipp: szene('jubeln', 1.6, 'freude', 'lachen') });
            Fg('k-maus', 'mauskind', 466, 962, { z: 1148.5, tut: 'sitzen', mine: 'freude', tipp: szene('winken', 1.6, 'freude', 'maus') });
        w.sitze = ['a', 'b', 'c', 'd'].map(n => w.hol('sitz-' + n)); w.reiter = [w.hol('k-wichtel'), w.hol('k-maus')];
        // tall mushrooms
        G('pilz-v', 'riesenpilz-v', 646, 1150, { z: 1140, wiegen: .008, tipp: function* (d, w) { w.ton('gaehn', d); d.funken('funke', 12); yield d.reagier('dehnen'); yield d.reagier('schaukeln'); } });
            G('pilz-t', 'riesenpilz-t', 1020, 1148, { z: 1139, wiegen: .01, tipp: { art: 'pumpen', ton: 'glas', teile: 'tropfen', n: 9, teileO: { g: 260 } } });
            G('trichter', 'trichterpilz', 16, 1160, { z: 1155, tipp: { art: 'dehnen', ton: 'plopp', kommt: 'maus/kopf', kommtS: 1.2 } });
        G('schnittmuster', 'schnittmuster', 650, 1062, { z: 1141, ton: 'papier', tipp: { art: 'klappen', ton: 'papier' } });
        // tailor
        w.haus('hPilz', 'pilzhaus-front', 'pilzhaus-raum', 840, 1160, { z: 1158 }); G('pilzdach', 'pilzhaus-dach', 840, 972, { z: 1161, tipp: { art: 'pumpen', ton: 'huepf', teile: 'herz', n: 4 } });
            w.quelle(934, 794, 'rauchlila', { takt: 1.6, vx: 8, vy: -34, leben: 3.4, s: [.5, 1.5], wehen: 14, n: 1 });
        Fg('schneiderin', 'schneiderin', -30, -8, { in: 'hPilz', z: 20, tut: 'halten', haelt: 'nadelfaden', haeltO: { s: .8 }, leben: wechsel([['halten', 4], ['malen', 3], ['nicken', 1.2]]),
            tipp: szene('klatschen', 1.5, 'freude', 'schere') }); G('d_knopfRot', 'knopf-rot', 6, -118, { in: 'hPilz', z: 30, s: .7 }); G('naehkasten', 'eichelkorb', -68, -12, { in: 'hPilz', z: 22, s: .5, ton: 'holz' });
        // clearing
        G('feenring', 'feenring', 532, 1188, { z: 1150, tipp: function* (d, w) { w.ton('gloeckchen', d);
            for (let i = 0; i < 7; i++) { w.streue(d.x - 100 + i * 33, d.y - 10, 'funke', { n: 2, v0: 40, g: -60, leben: 1.2 }); yield .12; } yield d.reagier('ruhig'); } });
        Fg('fee1', 'fee-tuerkis', 470, 1176, { haelt: 'stab-stern', haeltO: { s: .7 }, leben: wechsel([['tanzen', 4, 'freude'], ['zaubern', 2.5], ['steh', 1.5]]),
            tipp: szene('zaubern', 1.8, 'freude', 'zauber', 'funke', 14) });
            Fg('fee2', 'fee-rosa', 560, 1186, { leben: wechsel([['tanzen', 5, 'freude'], ['klatschen', 2, 'freude'], ['steh', 1]]), tipp: szene('tanzen', 2, 'freude', 'kichern', 'bluetenblatt', 9) });
            Fg('fee3', 'fee-gelb', 612, 1178, { leben: wechsel([['tanzen', 3, 'freude'], ['verbeugen', 1.6], ['steh', 2]]), tipp: function* (f, w) { f.miene = 'freude'; WW.stimmlaut(f, 'freude');
            yield f.flieg(f.x + 30, f.y - 110); f.funken('funke', 10); yield f.flieg(f.x - 30, f.y + 110); } });
        G('sitzpilz', 'pilze-b', 724, 1186, { s: 1, z: 1171, tipp: { art: 'ducken', ton: 'plopp' } });
            Fg('feelicht', 'feelicht', 724, 1138, { z: 1186, tut: 'sitzen', leben: function* (f) { while (true) { f.miene = 'normal'; yield f.tu('gruebeln', 4); yield f.ruf('schlaf'); yield f.denk('leuchtkleid', 2.4);
            yield 4; } } });
        G('taublatt', 'taublatt', 400, 1188, { z: 1184, tipp: { art: 'neigen', ton: 'tropf', teile: 'tropfen', n: 7 } }); G('d_linse', 'linse', 420, 1136, { z: 1185, s: .72 });
        for (const [x, y, b, s] of [[180, 1180, 'pilze-t', .9], [60, 1186, 'pilze-v', 1], [918, 1192, 'pilze-t', 1.05], [972, 1170, 'pilze-v', .8], [330, 1186, 'pilze-b', .7]]) {
            G(null, b, x, y, { s, z: y - 6, tipp: { art: 'huepfen', ton: 'plopp', teile: 'funke', n: 6, licht: true } }); }
            for (const [x, s] of [[-60, 1], [140, .8], [760, .9], [1000, 1]]) { G(null, 'leuchtfarn', x, 1172, { s, z: 1166, wiegen: .03, tipp: { art: 'neigen', ton: 'harfe', teile: 'funke', n: 6 } }); }
        for (const [x, y, n] of [[40, 40, 'glas-t'], [560, 60, 'glas-g'], [905, 90, 'glas-v'], [700, 200, 'glas-t']]) {
            G(null, n, x, 520 + y, { ebene: 'hinten', z: 1510, s: 1.3, wiegen: .07, tipp: { art: 'schaukeln', ton: 'glas', licht: true } }); D('ranke', x, 524 + y, { ebene: 'hinten', z: 1509 }); }
        // cliff
        w.haus('hDachs', 'dachs-front', 'dachs-raum', 470, 1490, { z: 1478 });
            Fg('dachsvater', 'dachsvater', 150, -46, { in: 'hDachs', z: 8, s: .72, tut: 'sitzen', leben: function* (f, w) { while (true) { f.miene = 'normal'; f.bleib('sitzen'); yield 3; yield f.ruf('schlaf');
            yield f.denk('kissen', 2.4); yield 5; } } }); Fg('dachskind2', 'dachskind', 22, -74, { in: 'hDachs', z: 7, s: .9, tut: 'winken' });
            G('spieluhr', 'spieluhr', 186, -118, { in: 'hDachs', z: 12, s: .8, ton: 'spieluhr', tipp: { art: 'drehen', ton: 'spieluhr', teile: 'note', n: 5, teileO: { g: -40 } } });
            G('d_knopfBlau', 'knopf-blau', -52, -8, { in: 'hDachs', z: 14, s: .8 }); G('topf', 'topf', -190, -88, { in: 'hDachs', z: 13, tipp: { art: 'pumpen', ton: 'blubb', teile: 'dampf', n: 4, teileO: { g: -60 } } });
        G('mausTuer', 'maus-tuer', 838, 1482, { z: 1477, bild2: 'maus-tuer-auf', s: 1.15, tipp: { art: 'ruhig', ton: 'tuer', wechsel: true } });
            G('kristalle', 'kristalle', 96, 1478, { z: 1476, s: 1.25, tipp: function* (d, w) { for (let i = 0; i < 4; i++) { w.ton('glas', d); d.funken('funke', 4); yield .22; } yield d.reagier('ruhig'); } });
            G('fossil', 'fossil', 912, 1372, { z: 1472, tipp: { art: 'drehen', ton: 'stein', kommt: 'schnecke-klein', kommtH: 1 } });
            G('kristalle2', 'kristalle', 770, 1330, { z: 1471, s: .7, dreh: .3, tipp: { art: 'zittern', ton: 'glas', teile: 'funke' } });
        for (const [x, s] of [[160, 1], [776, .9], [942, 1.05], [0, 1.1]]) { D('wurzelwerk', x, 1168, { z: 1170, s, sp: x % 3 ? 1 : -1, wiegen: .015 }); }
            G('hangrand', 'hangrand', 1078, 1506, { z: 1474, tipp: { art: 'nichts', ton: 'stein', teile: 'staubwolke', n: 3 } });
            G('falterpuppe', 'falterpuppe', 962, 1300, { z: 1475, bild2: 'falterpuppe-auf', wiegen: .06, s: 1.1, tipp: function* (d, w) { if (d.stand) { yield d.reagier('schweben'); yield d.stell(0);
            } else { yield d.reagier('zittern'); yield d.stell(1); w.ton('verwandeln', d); d.funken('funke', 14); } } });
        // in front of the den
        G('kasten2', 'kasten2', 768, 1612, { z: 1610, ton: 'klopf', tipp: { art: 'huepfen', ton: 'brief', kommt: 'brief-dachs', kommtH: .95 } });
            Fg('dachsmutter', 'dachsmutter', 352, 1590, { z: 1604, haelt: 'besen-klein', haeltO: { s: .8, dreh: 2.7 }, leben: wechsel([['fegen', 5], ['steh', 2], ['schuetteln', 1]]),
            tipp: szene('winken', 1.6, 'freude', 'besen') }); Fg('dachskind', 'dachskind', 610, 1622,
            { leben: runde([[660, 1640, 'staunen', 1.4, 'staunen'], [540, 1630, 'tanzen', 2, 'freude'], [610, 1622, 'winken', 1.4]]), tipp: szene('jubeln', 1.6, 'freude', 'kichern') });
        G('rennbahn', 'rennbahn', 250, 1748, { z: 1737, tipp: { art: 'nichts', ton: 'pfiff', teile: 'konfetti-rot', n: 14, teileO: { g: 200, v0: 160 } } });
            Fg('schnecke1', 'schnecke', 130, 1742, { z: 1741, tempo: 9, tipp: szene('gleiten', .8, 'staunen', 'plopp') });
            Fg('schnecke2', 'schnecke2', 146, 1762, { z: 1762, tempo: 10, tipp: szene('gleiten', .8, 'freude', 'kichern') });
            Fg('igelkind', 'igelkind', 420, 1782, { leben: wechsel([['jubeln', 2, 'freude'], ['steh', 2], ['klatschen', 2, 'freude']]), tipp: szene('tanzen', 1.8, 'freude', 'lachen') });
            Fg('igel-oma', 'igel-oma', 506, 1772, { z: 1779, haelt: 'stricken', haeltO: { s: .8, vorn: true }, tut: 'halten', tipp: szene('nicken', 1.6, 'freude', 'wolle', 'note', 3) });
            D('stumpfsitz', 506, 1780, { z: 1770 });
        for (const [i, x, y] of [[1, 900, 1790], [2, 1046, 1672], [3, 40, 1690]]) {
            G('huegel' + i, 'erdhuegel', x, y, { tipp: function* (d, w) { w.ton('plopp', d); d.funken('staubwolke', 3); w.gast(d, 'maulwurf', { kommtH: 1.5, kommtTon: 'kichern' }); yield d.reagier('pumpen'); } }); }
        G('glockenblumen', 'glockenblume', 690, 1800, { wiegen: .03, s: 1.1, tipp: { art: 'schaukeln', ton: 'gloeckchen', teile: 'note', n: 4, teileO: { g: -40 } } });
            G('raupe', 'raupe', 834, 1700, { s: .9, tipp: { art: 'dehnen', ton: 'kichern' } });
    }

    function bauBaum(w, r, D, G, Fg, H) {
        // the giant tree
        for (const [b, x, y, z, s, sp] of [['krone3', 1560, 520, 1560, 1.1, 1], ['krone1', 2200, 480, 1561, 1.05, -1], ['krone2', 1880, 160, 1562, 1.1, 1], ['krone1', 1720, 330, 1563, 1, 1],
            ['krone2', 2070, 300, 1564, 1.05, -1], ['krone3', 2330, 620, 1559, .9, 1], ['krone3', 1450, 660, 1558, .8, -1]]) {
            G(null, b, x, y, { z, s, sp, wiegen: .006, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 12, teileO: { g: 90, wehen: 50, leben: 3.2, streu: 160 } } }); }
        G('gabel', 'gabel', 1880, 740, { z: 1570.6, tipp: { art: 'nichts', ton: 'knarz' } }); G('stamm', 'stamm', 1880, 1590, { z: 1571, tipp: { art: 'nichts', ton: 'klopf', teile: 'blattgruen', n: 6 } });
            G('wurzelfuss', 'wurzelfuss', 1880, 1600, { z: 1570.5, tipp: { art: 'nichts', ton: 'klopf' } });
        G('baumgesicht', 'baumgesicht', 1880, 1430, { z: 1593, bild2: 'baumgesicht-wach', tipp: function* (d, w) { if (w.fertig('truhe')) { w.ton('kichern', d);
            w.streue(d.x, 900, 'bluetenblatt', { n: 22, v0: 60, g: 60, wehen: 60, streu: 260, leben: 4 }); yield d.reagier('ruhig'); return; } w.ton('gaehn', d); yield d.stell(1); yield d.reagier('ruhig'); yield 1.8;
            w.streue(d.x, d.y - 300, 'blattgruen', { n: 10, v0: 40, g: 80, wehen: 40, streu: 130, leben: 3 }); yield d.stell(0); } });
        G('wendel', 'wendel', 1880, 1214, { z: 1575, tipp: { art: 'nichts', ton: 'schritt' } });
        G('platte1', 'platte1', 1880, 1230, { z: H + 40, tipp: { art: 'nichts', ton: 'holz' } }); G('platte2', 'platte2', 1900, 930, { z: H + 41, tipp: { art: 'nichts', ton: 'holz' } });
            G('platte3', 'platte3', 1800, 700, { z: H + 42, tipp: { art: 'nichts', ton: 'holz' } });
        // blossoms that open when the old tree is happy
        for (let i = 0; i < 9; i++) { const x = 1530 + i * 88, y = 260 + Math.abs(i - 4) * 74 + (i % 2) * 50;
            G('bluete' + i, 'baumbluete', x, y, { z: 1569, weg: true, s: .8 + (i % 3) * .25, tipp: { art: 'drehen', ton: 'harfe', teile: 'bluetenblatt', n: 6, teileO: { g: 60, wehen: 40, leben: 3 } } }); }
        // library
        w.haus('hBib', 'bib-front', 'bib-raum', 2076, 1216, { z: H + 1 });
            G('bibdach', 'bib-dach', 2076, 1042, { z: H + 2, tipp: { art: 'pumpen', ton: 'knarz', kommt: 'eichhorn/kopf', kommtH: 1.12, kommtS: .8 } });
            Fg('bibwichtel', 'wichtel-oma', -6, -14, { in: 'hBib', z: 20, s: .95, tut: 'lesen', haelt: 'buchle', haeltO: { s: .7 }, tipp: szene('zeigen', 1.4, 'staunen', 'blaettern') });
            G('d_witz', 'witzbuch', 34, -18, { in: 'hBib', z: 24, s: .62 }); Fg('lesemaus', 'mausfloete', 74, -40, { in: 'hBib', z: 18, s: .8, tut: 'sitzlesen', haelt: 'buchle', haeltO: { s: .5 } });
        // acorn bedroom
        w.haus('hSchlaf', 'eichel-front', 'eichel-raum', 2084, 916, { z: H + 3 }); G('eicheldach', 'eichel-dach', 2084, 756, { z: H + 47, tipp: { art: 'drehen', ton: 'holz', teile: 'blattherbst', n: 6 } });
            Fg('schlaf1', 'wichtel-gelbkind', -24, -102, { in: 'hSchlaf', z: 6, s: .9, tut: 'liegen' }); Fg('schlaf2', 'mauskind', 88, -102, { in: 'hSchlaf', z: 6, s: .95, tut: 'liegen' });
            Fg('mausmutter', 'mausmutter', 40, -8, { in: 'hSchlaf', z: 21, s: .95, tut: 'lesen', haelt: 'buchle', haeltO: { s: .6 }, tipp: szene('schunkeln', 1.8, 'schlaf', 'spieluhr', 'zzz', 3) });
            G('teddy', 'teddy', -58, -22, { in: 'hSchlaf', z: 22, s: .8, tipp: { art: 'huepfen', ton: 'quietsch', teile: 'herz', n: 3 } });
        w.quelle(2000, 760, 'zzz', { takt: 2.6, vx: 10, vy: -26, leben: 3, s: [.6, 1.1], wehen: 12, nur: 'nacht', gerade: true, z: H + 60 });
        G('laternenhaus', 'laternenhaus', 1790, 686, { z: H + 5, ton: 'schalter', tipp: { art: 'ruhig', ton: 'schalter', licht: true } });
            Fg('lampenwichtel', 'wichtel-gruen', 1896, 688, { z: H + 6, haelt: 'laterne-hand', haeltO: { s: .7 }, tut: 'halten', leben: wechsel([['halten', 4], ['zeigenhoch', 2], ['winken', 1.6, 'freude']]),
            tipp: szene('winken', 1.6, 'freude', 'gloeckchen') }); G('fernrohrchen', 'windspiel', 1700, 946,
            { z: H + 46, wiegen: .05, tipp: { art: 'schaukeln', ton: 'gloeckchen', teile: 'note', n: 3, teileO: { g: -40 } } });
        G('nest', 'vogelnest', 1600, 616, { z: H + 5, tipp: function* (d, w) { w.ton('huhn', d); yield d.reagier('zittern'); w.ton('kichern', d); yield d.reagier('huepfen'); } });
        // small life in the crown
        for (const [i, x, y] of [[1, 1470, 300], [2, 1640, 210], [3, 1990, 130], [4, 2210, 240], [5, 2330, 470], [6, 1400, 520], [7, 2560, 700]]) {
            G('eichellicht' + i, 'eichellicht', x, y, { z: 1567, s: 1.1, wiegen: .06, tipp: { art: 'schaukeln', ton: 'schalter', licht: true } }); }
        G('vogelhaus', 'vogelhaus', 2280, 300, { z: 1567.5, wiegen: .04, tipp: { art: 'schaukeln', ton: 'klopf', kommt: 'ente/kopf', kommtS: .7, kommtH: .7, teile: 'note', n: 3, teileO: { g: -40 } } });
            G('kobel', 'kobel', 1520, 420, { z: 1567, tipp: { art: 'zittern', ton: 'maus', kommt: 'eichhorn/kopf', kommtS: .8, kommtH: 1.24 } });
            Fg('kletterer', 'eichhorn', 1980, 470, { z: 1572, leben: runde([[2130, 455, 'schnueffeln', 2], [1990, 470, 'maennchen', 1.6, 'freude'], [2060, 462, 'wedeln', 1.4]]),
            tipp: szene('maennchen', 1.6, 'freude', 'maus', 'eichelchen', 3) });
        G('baumschaukel', 'baumschaukel', 2300, 560, { z: 1566, wiegen: .07, tipp: { art: 'schaukeln', ton: 'quietsch' } });
            G('baumtuer', 'baumtuer', 2470, 800, { z: 1562.5, tipp: { art: 'klappen', ton: 'tuer', kommt: 'wichtel-oma/kopf', kommtH: 1.3, kommtS: .8 } });
            Fg('eule5', 'eule-grau', 1740, 300, { z: 1568, leben: tagnacht('schlafen', 'steh', 'schlaf'), tipp: szene('fliegen', 1.2, 'staunen', 'eule', 'federchen', 5) });
        // side trees
        G('stamm-l', 'stamm2', 1310, 1596, { z: 1560.5, tipp: { art: 'nichts', ton: 'klopf' } });
            G(null, 'krone2', 1310, 650, { z: 1561.5, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 10, teileO: { g: 90, wehen: 50, leben: 3 } } });
            G(null, 'krone3', 1230, 560, { z: 1560.2, sp: -1, tipp: { art: 'schaukeln', ton: 'blatt' } }); G('platte-l', 'platte4', 1310, 966, { z: H + 43, tipp: { art: 'nichts', ton: 'holz' } });
            G('kugelnest', 'kugelnest', 1310, 954, { z: H + 1, wiegen: .008, tipp: { art: 'pumpen', ton: 'klopf', kommt: 'wichtel-blau/kopf', kommtH: 1.16, kommtS: .8 } });
        G('stamm-r', 'stamm2', 2470, 1596, { z: 1560.6, sp: -1, tipp: { art: 'nichts', ton: 'klopf' } });
            G(null, 'krone1', 2490, 770, { z: 1561.6, s: .95, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 10, teileO: { g: 90, wehen: 50, leben: 3 } } });
            G('platte-r', 'platte4', 2470, 1130, { z: H + 44, tipp: { art: 'nichts', ton: 'holz' } });
            G('backhaus', 'backhaus', 2470, 1118, { z: H + 1, tipp: { art: 'pumpen', ton: 'gloeckchen', teile: 'dampf', n: 5, teileO: { g: -80, leben: 2 } } });
            w.quelle(2547, 836, 'rauch', { takt: 1.2, vx: 10, vy: -36, leben: 3.4, s: [.5, 1.6], wehen: 12, z: H + 1 });
            Fg('baecker', 'baecker', 2560, 1116, { z: H + 5, leben: wechsel([['ruehren', 4], ['steh', 2], ['winken', 1.6, 'freude']]), tipp: szene('jubeln', 1.5, 'freude', 'teller') });
            G('d_brot', 'brot', 2400, 1108, { z: H + 45, s: .8 });
        // bridges
        G('steg1', 'steg1', 1424, 950, { z: H + 30, wiegen: .006, tipp: { art: 'zittern', ton: 'knarz' } }); G('steg2', 'steg2', 2196, 1212, { z: H + 30, wiegen: .006, tipp: { art: 'zittern', ton: 'knarz' } });
            G('steg3', 'steg3', 2596, 1112, { z: H + 30, wiegen: .006, tipp: { art: 'zittern', ton: 'knarz' } });
        G('leine', 'waescheleine', 1408, 800, { z: H + 10, wiegen: .012, tipp: { art: 'schaukeln', ton: 'flattern' } }); G('d_sack', 'stoffsack', 1540, 862, { z: H + 11, wiegen: .05, s: .9 });
        // lift
        G('kran', 'aufzugkran', 1606, 1214, { z: H + 8, sp: -1, tipp: { art: 'nichts', ton: 'kurbel' } }); G('liftseil', 'aufzugseil', 1502, 1160, { z: 1594, weg: true });
            G('winde', 'winde', 1706, 1216, { z: H + 9, tipp: { art: 'zittern', ton: 'kurbel' } });
        G('korb', 'aufzugkorb', 1502, 1586, { z: 1597, tipp: { art: 'pumpen', ton: 'quietsch' } });
            Fg('liftbaer', 'liftbaer', 1610, 1640, { leben: function* (f, w) { while (true) { f.miene = 'normal'; yield f.tu('gruebeln', 3); yield f.denk('winde', 2.2); yield f.tu('schuetteln', 1.2); yield 4; } } });
            Fg('liftgast', 'wichtel-rot', 1420, 1650, { leben: function* (f) { while (true) { yield f.tu('steh', 3); f.miene = 'boese'; yield [f.tu('zeigenhoch', 1.6), f.ruf('boese')]; f.miene = 'normal'; yield 5; } } });
        G('hebelplan', 'hebelplan', 1312, 1470, { z: 1562, ton: 'papier', tipp: { art: 'klappen', ton: 'papier' } }); G('hebelkasten', 'hebelkasten', 1310, 1650, { z: 1640, ton: 'metall' });
            [0, 1, 2].forEach(i => { G('hebel' + (i + 1), 'hebel', 1258 + i * 52, 1624, { z: 1641 + i * .1, ton: 'schalter' }); w.drehbar('hebel' + (i + 1), 3, (d, n) => { d.dreh = (n - 1) * .75; }); });
            G('liftglocke', 'liftglocke', 1408, 1580, { z: 1596, ton: 'glocke', tipp: { art: 'schaukeln', ton: 'glocke' } });
        // on the ground
        G('werkbank', 'werkbank', 1150, 1636, { z: 1626, tipp: { art: 'huepfen', ton: 'hammer', teile: 'schnipsel', n: 8 } });
            Fg('schreiner', 'wichtel-blau', 1100, 1650, { z: 1645, haelt: 'hammerle', haeltO: { s: .8 }, tut: 'haemmern', leben: wechsel([['haemmern', 4], ['steh', 1.5], ['nicken', 1]]),
            tipp: szene('jubeln', 1.4, 'freude', 'hammer') }); G('d_oel', 'oelkanne', 1196, 1574, { z: 1627, s: .7 }); G('d_glas', 'einmachglas', 1108, 1576, { z: 1627, s: .86 });
        G('maerchenstuhl', 'maerchenstuhl', 1690, 1786, { z: 1770, ton: 'knarz' });
            Fg('maerchenopa', 'wichtel-opa', 1690, 1758, { z: 1784, tut: 'sitzlesen', haelt: 'buchle', haeltO: { s: .8 }, tipp: szene('zeigenhoch', 1.8, 'staunen', 'zauber', 'stern', 6) });
            Fg('zuhoerer1', 'mauskind', 1600, 1800, { tut: 'staunen', leben: wechsel([['staunen', 4, 'staunen'], ['klatschen', 2, 'freude']]) });
            Fg('zuhoerer2', 'fuchskind', 1790, 1806, { sp: -1, leben: wechsel([['steh', 4], ['wedeln', 2, 'freude']]), tipp: szene('maennchen', 1.6, 'freude', 'hund') });
            Fg('zuhoerer3', 'wichtel-lila', 1546, 1816, { leben: wechsel([['staunen', 3, 'staunen'], ['nicken', 1.4], ['steh', 2]]) });
        G('regentonne', 'regentonne-zu', 2176, 1628, { z: 1615, bild2: 'regentonne', tipp: { art: 'huepfen', ton: 'platsch', wechsel: true, teile: 'tropfen', n: 8, teileO: { g: 300, v0: 120 } } });
            G('haengematte', 'haengematte', 2280, 1500, { z: 1563, wiegen: .05, tipp: { art: 'schaukeln', ton: 'schnarch' } });
            Fg('faul', 'hase', 2280, 1508, { z: 1562.5, s: .9, leben: function* (f) { f.bleib('schlafen'); f.miene = 'schlaf';
            while (true) { yield 5; f.funken('zzz', 1, { v0: 6, g: -20, leben: 2.4, gerade: true }); } }, tipp: szene('strecken', 1.8, 'staunen', 'gaehn') });
        G('nussbude', 'nussbude', 2390, 1654, { z: 1636, tipp: { art: 'huepfen', ton: 'gloeckchen', teile: 'blattherbst', n: 5 } });
            Fg('nussfrau', 'wichtel-gruen', 2390, 1640, { z: 1634, s: 1.15, leben: wechsel([['winken', 2, 'freude'], ['ruehren', 3], ['steh', 2]]), tipp: szene('zeigen', 1.4, 'freude', 'muenze') });
            Fg('eichhorn1', 'eichhorn', 2490, 1690, { leben: runde([[2490, 1690, 'schnueffeln', 2], [2540, 1712, 'maennchen', 2, 'freude'], [2440, 1706, 'schnueffeln', 1.6]]),
            tipp: szene('maennchen', 1.6, 'freude', 'maus') }); G('eichelkorb', 'eichelkorb', 2300, 1700, { tipp: { art: 'huepfen', ton: 'holz', kommt: 'eichhorn/kopf', kommtH: 1.3 } });
        G('goldpilz', 'goldpilz', 2030, 1690, { s: .95, tipp: { art: 'pumpen', ton: 'funkel', teile: 'funke', n: 16, teileO: { g: -40, leben: 2 } } });
            G('wurzeltuer', 'maus-tuer', 2068, 1600, { z: 1594, bild2: 'maus-tuer-auf', s: 1.2, tipp: { art: 'ruhig', ton: 'tuer', wechsel: true } });
            G('wegweiser', 'wegweiser', 990, 1640, { ton: 'holz', tipp: { art: 'drehen', ton: 'quietsch' } });
        G('astlaterne1', 'astlaterne', 1470, 1746, { tipp: { art: 'schaukeln', ton: 'schalter', licht: true } });
            G('astlaterne2', 'astlaterne', 2230, 1764, { sp: -1, tipp: { art: 'schaukeln', ton: 'schalter', licht: true } });
            G('pilzlampe1', 'pilzlampe', 1020, 1800, { s: .9, tipp: { art: 'ducken', ton: 'schalter', licht: true } });
        for (const [x, y, b, o] of [[1570, 1330, 'lichterkette', {}], [1980, 1330, 'kette-dy', {}], [1620, 1010, 'kette-dy', {}], [2360, 1230, 'lichterkette', { s: .74 }], [1192, 1062, 'lichterkette', { s: .78 }],
            [1680, 780, 'lichterkette', { s: .8 }]]) { G(null, b, x, y, Object.assign({ z: H + 46, tipp: { art: 'ruhig', ton: 'schalter', licht: true } }, o)); }
        // glowing buds along the path: touch the first and the light runs on
        w.knospen = [1080, 1200, 1330, 1860, 1960, 2120, 2320, 2560].map((x, i) => G('knospe' + i, 'lichtknospe', x, 1816 + (i % 3) * 16,
            { bild2: 'lichtknospe-auf', wiegen: .03, s: 1.05, tipp: d => knospenlauf(w, i) }));
        Fg('waechter', 'waechter', 1180, 1722, { haelt: 'laterne-leer', haeltO: { s: .95 }, tut: 'halten', leben: function* (f) { while (true) { f.miene = 'normal'; f.bleib('halten'); yield 3;
            yield f.denk('leuchtglas', 2.4); yield f.tu('schuetteln', 1); yield 4; } } });
        Fg('specht', 'rabe', 1764, 880, { z: H + 7, s: .7, leben: wechsel([['picken', 3], ['steh', 2]]), tipp: szene('fliegen', 1.2, 'staunen', 'rabe', 'federchen', 5) });
            Fg('baumgeist', 'baumgeist', 1760, 1628, { z: 1628, s: .9, leben: wechsel([['malen', 4], ['steh', 3], ['tanzen', 3, 'freude']]), tipp: szene('zaubern', 2, 'freude', 'zauber', 'bluetenblatt', 14) });
        G('tasche', 'tasche', 1236, 1036, { z: H + 47, wiegen: .06, s: .95 }); G('nussknacker', 'raupe', 1960, 1790, { s: .8, sp: -1, tipp: { art: 'dehnen', ton: 'knarz' } });
    }
    /** light runs from bud to bud */
    function* knospenlauf(w, i) { const l = w.knospen, an = l[i].stand ? 0 : 1;
        for (let j = 0; j < l.length; j++) { const p = [l[i - j], j ? l[i + j] : null].filter(q => q && q.stand !== an);
        for (const q of p) { q.stell(an).los(); if (an) { q.funken('funke', 6); } w.ton(an ? 'harfe' : 'plopp', q); } if (p.length) { yield .28; } } }

    function bauPost(w, r, D, G, Fg) {
        const auge = { bild2: 'eule-auge-zu', tipp: function* (d, w) { w.ton('eule', d); const a = w.hol('auge-l'), b = w.hol('auge-r'); d.stell(1).los(); yield .35; yield d.stell(0); yield .5; a.stell(1).los();
            b.stell(1).los(); yield .5; a.stell(0).los(); b.stell(0).los(); } };
        G('eulenleib', 'eule-leib', 3020, 1572, { z: 1560, tipp: { art: 'nichts', ton: 'klopf' } });
            G('eulenkopf', 'eule-kopf', 3020, 1016, { z: 1563, tipp: function* (d, w) { w.ton('eule', d); d.funken('federchen', 9, { v0: 120, g: 60, wehen: 40, leben: 3, streu: 160 }); yield d.reagier('ruhig'); } });
            G('auge-l', 'eule-auge', 2920, 856, Object.assign({ z: 1565 }, auge)); G('auge-r', 'eule-auge', 3120, 856, Object.assign({ z: 1565 }, auge));
        G('schnabel', 'eule-schnabel', 3020, 930, { z: 1566, tipp: function* (d, w) { w.ton('klopf', d); yield d.reagier('huepfen'); w.ton('brief', d);
            d.funken('brief-dachs', 3, { v0: 100, g: 300, s: [.5, .5], leben: 1.6 }); } });
            G('fluegel-l', 'eule-fluegel', 2788, 1018, { z: 1564, tipp: { art: 'neigen', ton: 'flattern', teile: 'federchen', n: 8, teileO: { g: 60, wehen: 40, leben: 3 } } });
            G('fluegel-r', 'eule-fluegel', 3252, 1018, { z: 1564, sp: -1, tipp: { art: 'neigen', ton: 'flattern', teile: 'federchen', n: 8, teileO: { g: 60, wehen: 40, leben: 3 } } });
            for (const x of [2836, 3204]) { G(null, 'eule-fuss', x, 1608, { z: 1600.5, s: 1.15, tipp: { art: 'pumpen', ton: 'kratz' } }); }
        w.haus('hPost', 'post-front', 'post-raum', 3020, 1376, { z: 1566 });
        Fg('sortiererin', 'sortiererin', 52, -14, { in: 'hPost', z: 6, haelt: 'brief-dachs', haeltO: { s: .4 }, leben: wechsel([['lesen', 3], ['zeigenhoch', 1.6], ['nicken', 1.2]]),
            tipp: szene('erschrecken', 1.1, 'staunen', 'brief', 'schnipsel', 10) });
        G('truhe', 'truhe-staub', -28, -14, { in: 'hPost', z: 20, s: 1.12, tipp: function* (d, w) { if (!w.truheRein) { w.ton('nies', d); d.funken('staubwolke', 4, { g: -20 }); } else { w.ton('schloss', d); }
            yield d.reagier('zittern'); } });
        [0, 1, 2].forEach(i => { G('rad' + (i + 1), 'zr0', -28 + (i - 1) * 29, -33, { in: 'hPost', z: 21 + i, s: .82, ton: 'zahnrad' }); w.drehbar('rad' + (i + 1), 6, (d, n) => { d.setzeBild('zr' + n); }); });
        G('wecker', 'waage', 38, -78, { in: 'hPost', z: 7, s: .5, ton: 'glocke' });
        // counter
        D('post-schalter', 3020, 1572, { z: 1567 }); Fg('postmeister', 'postmeister', 2980, 1572,
            { z: 1567.5, leben: wechsel([['steh', 2], ['nicken', 1.4], ['haemmern', 2], ['zeigen', 1.4]]), tipp: szene('haemmern', 1.4, 'freude', 'stempel', 'schnipsel', 6) });
            G('tresen', 'post-tresen', 3020, 1590, { z: 1600.2, tipp: { art: 'nichts', ton: 'glocke' } }); G('waage', 'waage', 3120, 1524, { z: 1600.3, s: .9, tipp: { art: 'pumpen', ton: 'gloeckchen' } });
            D('post-vordach', 3020, 1420, { z: 1600.4 }); G('vordachlicht', 'lichterkette', 2870, 1424, { z: 1600.5, tipp: { art: 'ruhig', ton: 'schalter', licht: true } });
        G('sortierplan', 'sortierplan', 2790, 1580, { z: 1600.6, s: .95, tipp: { art: 'klappen', ton: 'papier' } });
        G('stange1', 'stange', 2680, 1640, { ton: 'holz' }); G('stange2', 'stange', 3398, 1640, { sp: -1, ton: 'holz' });
            G('pakete', 'pakete', 3296, 1640, { tipp: { art: 'zittern', ton: 'holz', kommt: 'maus/kopf', kommtH: 1.08, kommtS: 1.1 } });
            G('huepfpaket', 'paket-huepf', 3130, 1732, { bild2: 'paket-offen', tipp: { art: 'springen', ton: 'frosch', wechsel: true } });
        G('rutsche', 'rutsche', 2752, 1270, { z: 1599, sp: -1, tipp: function* (d, w) { const b = w.hol('rutschbrief'); w.ton('rutsch', d); b.x = 2740; b.y = 1262; yield b.gleit(2610, 1420, .6, { dreh: -1 });
            yield b.gleit(2480, 1530, .5, { dreh: -.6 }); b.x = -9000; b.dreh = 0; w.ton('plopp', d); w.hol('postkorb').reagier('huepfen').los(); } });
            G('rutschbrief', 'brief-dachs', -9000, 1262, { z: 1599.5, s: .6 }); G('postkorb', 'postkorb-voll', 2462, 1590, { z: 1640, tipp: { art: 'huepfen', ton: 'brief', teile: 'schnipsel', n: 6 } });
        G('kerzenpult', 'kerzenpult', 2880, 1690, { tipp: { art: 'nichts', ton: 'feuer', licht: true } }); G('stempelpult', 'stempelpult', 2760, 1718, { tipp: { art: 'huepfen', ton: 'stempel' } });
            G('fahnenmast', 'fahnenmast', 2566, 1660, { wiegen: .01, tipp: { art: 'schaukeln', ton: 'trompete' } }); G('postkarren', 'postkarren', 3080, 1812, { tipp: { art: 'rollen', ton: 'quietsch' } });
        G('d_feder', 'feder-gross', 3474, 1822, { s: .8, dreh: .5 });
        Fg('pips', 'pips', 2700, 1750, { leben: function* (f) { while (true) { f.miene = 'normal'; yield f.tu('gruebeln', 3); yield f.denk('tasche', 2.4); yield f.tu('staunen', 1.4); yield 4; } } });
        const eulenruf = szene('fliegen', 1.2, 'staunen', 'eule', 'federchen', 5);
        Fg('eule1', 'eule-grau', 2640, 1346, { z: 1645, leben: tagnacht('schlafen', 'steh', 'schlaf'), tipp: eulenruf });
            Fg('eule2', 'eule-weiss', 2734, 1424, { z: 1645, leben: tagnacht('schlafen', 'picken', 'schlaf'), tipp: eulenruf });
            Fg('eule3', 'eule-braun', 3440, 1346, { z: 1645, leben: tagnacht('schlafen', 'steh', 'schlaf'), tipp: eulenruf });
            Fg('eule4', 'eule-braun', 3340, 1426, { z: 1645, sp: -1, leben: tagnacht('schlafen', 'steh', 'schlaf') });
        Fg('luftpost', 'eule-weiss', 3330, 700, { z: 4000, tut: 'fliegen', leben: function* (f) { const [x, y] = f.heim; f.halt('brief-dachs', { s: .5, y: 22 }); yield 1;
            while (true) { yield f.flieg(2500, 560, { tempo: 150 }); yield f.flieg(1500, 760); yield f.flieg(2700, 470, { tempo: 160 }); yield f.flieg(4300, 900); yield f.flieg(x, y, { tempo: 150 });
            yield f.tu('fliegen', 1); } }, tipp: szene('fliegen', 1, 'freude', 'eule', 'brief-dachs', 2) });
        Fg('kunde1', 'wassermann', 3120, 1640, { z: 1641, s: .9, sp: -1, leben: wechsel([['steh', 3], ['zeigen', 1.6], ['nicken', 1.2]]), tipp: szene('verbeugen', 1.6, 'freude', 'platsch', 'tropfen', 8) });
            Fg('kunde2', 'wichtel-gruen', 3206, 1664, { sp: -1, haelt: 'paket-huepf', haeltO: { s: .6, vorn: true, y: 14 }, tut: 'tragen' });
        G('knospeP', 'glockenblume', 2930, 1838, { wiegen: .03, tipp: { art: 'schaukeln', ton: 'gloeckchen', teile: 'note', n: 3, teileO: { g: -40 } } });
    }

    function bauSee(w, r, D, G, Fg) {
        G('uferl', 'ufer-l', 3436, 1610, { z: 1601, tipp: { art: 'nichts', ton: 'blatt' } }); G('weide', 'weide', 3530, 1520, { z: 1597, tipp: { art: 'nichts', ton: 'knarz' } });
            G('weidenlaub', 'weidenlaub', 3560, 1010, { z: 1598, wiegen: .008, s: .92, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 12, teileO: { g: 80, wehen: 50, leben: 3, streu: 140 } } });
        G('mondbahn', 'mondbahn', 4404, 1372, { z: 1548, nur: 'nacht', tipp: function* (d, w) { w.ton('harfe', d); d.funken('funke', 16, { g: -30, leben: 2 }); yield d.reagier('pumpen'); } });
            G('sonnenglitzer', 'mondbahn-tag', 4404, 1392, { z: 1548, nur: 'tag', tipp: { art: 'pumpen', ton: 'funkel' } });
        // house boat (hull, cabin and captain rock together, see schritt)
        G('rumpf', 'rumpf', 3850, 1566, { z: 1545, tipp: { art: 'nichts', ton: 'platsch', teile: 'tropfen', n: 9, teileO: { g: 300, v0: 130 } } });
            w.haus('hBoot', 'boot-front', 'boot-raum', 3830, 1524, { z: 1546 }); G('bootdach', 'boot-dach', 3830, 1388, { z: 1547, tipp: { art: 'pumpen', ton: 'gong' } });
            w.quelle(3885, 1300, 'rauch', { takt: 1.3, vx: 8, vy: -34, leben: 3.2, s: [.4, 1.4], wehen: 12, z: 1547 });
        Fg('kapitaen', 'kapitaen', 3990, 1536, { z: 1544, haelt: 'fernglas', haeltO: { s: .8 }, leben: wechsel([['trinken', 3], ['zeigen', 1.6], ['steh', 2]]), tipp: szene('verbeugen', 1.6, 'freude', 'glocke') });
            Fg('koch', 'igelkind', -14, -14, { in: 'hBoot', z: 6, s: .95, leben: wechsel([['ruehren', 4], ['trinken', 2]]), tipp: szene('klatschen', 1.5, 'freude', 'teller') });
            G('d_zeiger', 'zeiger-ding', 90, -88, { in: 'hBoot', z: 9, s: .62, dreh: .4 });
        w.boot = ['rumpf', 'hBoot', 'bootdach', 'kapitaen'].map(id => ({ d: w.hol(id), y: w.hol(id).y }));
        // island with the moon clock
        G('insel', 'insel', 4130, 1500, { z: 1480, tipp: { art: 'nichts', ton: 'blatt' } }); G('monduhr', 'monduhr', 4150, 1470, { z: 1481, tipp: { art: 'nichts', ton: 'uhr', teile: 'funke', n: 6 } });
            G('uhrzeiger', 'uhrzeiger', 4150, 1324, { z: 1482, weg: true }); w.hol('uhrzeiger').geist = true;
        Fg('rk', 'kaninchen', 4244, 1484, { z: 1484, stimme: 'kind', hoehe: 1.3, sp: -1, leben: function* (f) { while (true) { f.miene = 'normal'; yield f.tu('gruebeln', 3); yield f.denk('uhrzeiger', 2.2); yield 2;
            yield f.denk('taschenuhr', 2); yield f.tu('schuetteln', 1); yield 3; } } }); G('zettel', 'zettel-mond', 4070, 1484, { z: 1486, s: .9, ton: 'papier', tipp: { art: 'klappen', ton: 'papier' } });
        G('spiegelfuss1', 'spiegelfuss', 4012, 1448, { z: 1481.5, tipp: { art: 'nichts', ton: 'stein' } }); G('spiegelfuss2', 'spiegelfuss', 4466, 1340, { z: 1498, tipp: { art: 'nichts', ton: 'stein' } });
        const st = (id, b, x, y, dreh) => { const d = G(id, b, x, y, { z: 60000, weg: true, nur: 'nacht', dreh, tipp: { art: 'nichts', ton: 'funkel' } }); d.geist = true; return d; };
        st('strahl-m', 'strahl-m', 4320, 770, winkel([4320, 770], [4012, 1326]));
            LISTE_SPIEGEL.forEach(([id, x, y], i) => { st('s' + (i + 1), ['strahl-a', 'strahl-b', 'strahl-c'][i], x, y, SPIEGEL_WINKEL[i][SPIEGEL_RICHTIG[i]]); st('s' + (i + 1) + 'k', 'strahl-k', x, y, 0); });
        LISTE_SPIEGEL.forEach(([id, x, y], i) => { G(id, 'spiegel', x, y, { z: 60001, ton: 'glas' }); w.drehbar(id, 4, (d, n) => { d.dreh = SPIEGEL_WINKEL[i][n]; if (w.fertigGebaut) { strahlen(w); } }); });
            G('spiegelseil', 'rankekurz', 3706, 1096, { z: 60000.5, tipp: { art: 'nichts', ton: 'blatt' } });
        w.drehbar('monduhr', 8, (d, n) => { const z = w.hol('uhrzeiger'); z.dreh = n * Math.PI / 4; });
        G('hohlstumpf', 'hohlstumpf', ZIEL[0], 1776, { z: 1760, bild2: 'hohlstumpf-hell', tipp: { art: 'nichts', ton: 'klopf', teile: 'blattherbst', n: 5 } });
            G('d_rad', 'rad-zauberwald', ZIEL[0], 1716, { z: 1761, s: .72, weg: true });
        // drifting boats behind the island
        w.treibt(G('blattboot', 'blattboot', 3700, 1446, { z: 1470.6, tipp: { art: 'schaukeln', ton: 'platsch', teile: 'tropfen', n: 6, teileO: { g: 300 } } }), 3480, 4560, 13, 3);
            w.treibt(G('nussschale', 'nussschale', 4300, 1448, { z: 1470.7, sp: -1, tipp: { art: 'schaukeln', ton: 'gloeckchen' } }), 3480, 4560, -10, 3);
        for (const [i, x, y] of [[0, 3560, 1548], [1, 4260, 1650], [2, 4420, 1546], [3, 3700, 1652], [4, 4080, 1552]]) {
            w.wogt(G('licht' + i, 'schwimmlicht', x, y, { z: y > 1600 ? 1649 : 1549, nur: 'nacht', tipp: { art: 'huepfen', ton: 'gloeckchen', licht: true } }), 14, 2, 7); }
        for (const [i, x, y, z] of [[0, 3620, 1400, 1470.1], [1, 4400, 1404, 1470.1], [2, 3700, 1500, 1472], [3, 4480, 1498, 1472], [4, 3920, 1622, 1650], [5, 4370, 1690, 1651], [6, 3560, 1626, 1550],
            [7, 4500, 1700, 1651], [8, 5010, 1664, 1634], [9, 3760, 1700, 1650.5]]) {
            w.wogt(G('lw' + i, 'lichtwelle', x, y, { z, sp: i % 2 ? -1 : 1, tipp: { art: 'pumpen', ton: 'harfe', teile: 'funke', n: 8, teileO: { g: -30 } } }), 26, 3, 8); }
        // waterfall
        G('fels', 'fels', 4610, 1520, { z: 1470.2, tipp: { art: 'nichts', ton: 'stein', teile: 'staubwolke', n: 3 } });
            G('wasserfall', 'wasserfall', 4618, 1520, { z: 1470.3, tipp: { art: 'dehnen', ton: 'platsch', teile: 'tropfen', n: 16, teileO: { g: 260, v0: 120, streu: 40 } } });
            G('gischt', 'gischt', 4618, 1500, { z: 1472, tipp: { art: 'pumpen', ton: 'zisch' } }); w.quelle(4618, 1490, 'dampf', { takt: .5, vy: -26, leben: 2, s: [.5, 1.3], streu: 60, n: 1, z: 1473 });
        // water people: hidden from the waist down behind the water card
        Fg('nixe', 'nixe', 4270, 1588, { z: 1548.5, leben: function* (f) { while (true) { f.miene = 'normal'; yield f.tu('gruebeln', 3); yield f.denk('muschel', 2.4); yield f.tu('steh', 2); yield 3; } } });
            Fg('wassergeist', 'wassergeist', 4560, 1572, { z: 1548.6, leben: wechsel([['jubeln', 1.6, 'freude'], ['steh', 2], ['winken', 1.6, 'freude'], ['steh', 3]]),
            tipp: szene('jubeln', 1.6, 'freude', 'platsch', 'tropfen', 14) });
            Fg('wassergeist2', 'wassergeist', 3620, 1580, { z: 1548.4, s: 1.1, leben: wechsel([['floeten', 5], ['steh', 2]]), haelt: 'flosche', haeltO: { s: .7 }, tipp: szene('tanzen', 1.8, 'freude', 'floete', 'note', 5) });
        G('blubber', 'blubber', 3980, 1586, { z: 1650, tipp: function* (d, w) { const s = w.hol('schlange'); if (s.los1) { return; } s.los1 = true; w.ton('blubb', d); yield d.reagier('pumpen'); s.x = 4040;
            w.ton('platsch', d); w.streue(d.x, 1560, 'tropfen', { n: 14, v0: 150, g: 300, z: 1652 }); yield s.gleit(s.x, 1566, 1.1); w.ton('drache', s); s.funken('note', 4, { g: -40 }); yield s.reagier('schaukeln');
            yield 1.4; yield s.gleit(s.x, 1760, 1); s.x = -9000; s.los1 = false; } }); G('schlange', 'seeschlange', -9000, 1760, { z: 1547.5, tipp: { art: 'schaukeln', ton: 'kichern' } });
        // choir on water lily leaves
        [['gelb', 3930, 1712], ['blau', 4042, 1724], ['rot', 4158, 1712], ['gruen', 4270, 1722]].forEach(([n, x, y], i) => {
            G('blatt-' + n, 'seerosenblatt', x, y, { z: 1700 + i, s: 1.1, tipp: { art: 'pumpen', ton: 'platsch' } });
            Fg('f-' + n, 'frosch-' + n, x, y - 2, { z: 1710 + i, hoehe: [1.5, 1.2, 1.35, .8][i], leben: wechsel([['steh', 3], ['nicken', 1.4], ['steh', 2]]), tipp: function* (f, w) { f.miene = 'freude';
            w.ton('frosch', f); f.funken('note', 2, { v0: 30, g: -60, leben: 1.4 }); yield f.tu('zeigenhoch', .8); f.miene = 'normal'; } }); });
        G('notenpult', 'notenpult', 3796, 1790, { s: 1.05, ton: 'papier', tipp: { art: 'klappen', ton: 'blaettern' } });
            Fg('dirigent', 'frosch-dirigent', 3708, 1786, { leben: function* (f) { while (true) { f.miene = 'normal'; yield f.tu('gruebeln', 3); yield f.denk('taktstock', 2.4); yield f.tu('schuetteln', 1); yield 4;
            } } }); G('d_takt', 'taktstock', 4622, 1722, { z: 1736, s: 1.05 });
        // jetty with the fishing hedgehog
        G('steg', 'steg', 4540, 1690, { z: 1690, tipp: { art: 'nichts', ton: 'holz' } });
            Fg('igel-angler', 'igel-angler', 4440, 1664, { z: 1691, sp: -1, tut: 'angeln', haelt: 'angelrute', haeltO: { s: .9, dreh: 1.35 }, leben: function* (f) { while (true) { f.miene = 'normal'; f.bleib('angeln');
            yield 4; yield f.denk('haken', 2.4); yield 5; } } }); G('boje', 'boje', 4342, 1690, { z: 1712, ton: 'plopp', tipp: { art: 'huepfen', ton: 'plopp', teile: 'tropfen', n: 5, teileO: { g: 300 } } });
            G('kasten3', 'kasten3', 4660, 1690, { z: 1692, ton: 'klopf', tipp: { art: 'huepfen', ton: 'platsch', kommt: 'goldfisch/koerper', kommtH: 1.02 } });
        G('entennest', 'entennest', 3640, 1712, { z: 1702, tipp: { art: 'zittern', ton: 'blatt' } });
            Fg('ente', 'ente', 3640, 1702, { z: 1701, s: 1.1, leben: function* (f) { while (true) { yield f.tu('steh', 4); yield f.denk('brot', 2.2); yield f.tu('picken', 2); yield 4; } },
            tipp: szene('picken', 1.4, 'boese', 'ente', 'federchen', 4) }); G('d_muschel', 'muschel', 3640, 1702, { z: 1703, weg: true, s: .9 });
        for (const [x, y, b, s] of [[3560, 1690, 'rose-r', 1], [3826, 1660, 'rose-w', .9], [4350, 1646, 'rose-v', .9], [4100, 1640, 'rose-r', .8], [4400, 1726, 'rose-w', 1]]) {
            G('ro' + x, b, x, y, { z: y > 1655 ? 1700 : 1649.5, s, bild2: b + '-auf', tipp: function* (d, w) { w.ton('harfe', d); yield d.stell(d.stand ? 0 : 1); if (d.stand) { d.funken('funke', 8, { g: -40 }); } } }); }
        for (const [x, y, b, s] of [[3486, 1730, 'schilf1', 1], [3580, 1742, 'schilf2', 1], [4384, 1742, 'schilf2', .8], [4610, 1760, 'schilf1', .9], [4704, 1650, 'schilf1', .9], [4290, 1500, 'schilf2', .7]]) {
            G(null, b, x, y, { s, wiegen: .02, tipp: { art: 'schaukeln', ton: 'blatt', kommt: s === .9 ? 'libelle' : undefined, kommtH: 1.1 } }); }
        G('flaschenpost', 'flaschenpost', 4214, 1684, { z: 1698, wiegen: .12, s: .9, tipp: { art: 'schaukeln', ton: 'korken' } }); G('seilrolle', 'seilrolle', 4584, 1664, { z: 1693, s: .9 });
        Fg('lf1', 'leuchtfisch', 3700, 1640, { z: 1651, nur: 'nacht', leben: schwimmt(90) }); Fg('lf2', 'leuchtfisch', 4480, 1640, { z: 1651, nur: 'nacht', leben: schwimmt(60), sp: -1 });
            Fg('gf1', 'goldfisch', 4120, 1688, { z: 1651, leben: schwimmt(110) });
        G('libelle1', 'libelle', 3780, 1610, { z: 1800, wiegen: .2, tipp: { art: 'kreisel', ton: 'flattern' } }); w.wogt(w.hol('libelle1'), 70, 26, 5);
            G('libelle2', 'libelle', 4330, 1560, { z: 1800, wiegen: .2, tipp: { art: 'kreisel', ton: 'flattern' } }); w.wogt(w.hol('libelle2'), 50, 34, 6);
            G('geist1', 'nebelgeist', 3980, 1260, { z: 1469, nur: 'nacht', alpha: .8, tipp: { art: 'drehen', ton: 'kichern' } }); w.wogt(w.hol('geist1'), 150, 26, 16);
            G('geist2', 'nebelgeist', 4430, 1330, { z: 1469, nur: 'nacht', alpha: .7, s: .7, tipp: { art: 'schweben', ton: 'seufz' } }); w.wogt(w.hol('geist2'), 90, 20, 12);
    }

    function bauBruecke(w, r, D, G, Fg) {
        G('bruecke', 'bruecke', 4960, 1622, { z: 1620, tipp: { art: 'nichts', ton: 'stein' } }); w.haus('hTroll', 'troll-front', 'troll-raum', 5094, 1626, { z: 1619 });
            Fg('trolloma', 'trolloma', 40, -10, { in: 'hTroll', z: 9, s: .82, leben: wechsel([['ruehren', 4], ['trinken', 2], ['nicken', 1.4]]), tipp: szene('klatschen', 1.6, 'freude', 'lachen') });
            G('knopfglas', 'knopfglas', 74, -108, { in: 'hTroll', z: 11, s: .62, ton: 'rassel', tipp: { art: 'zittern', ton: 'rassel' } });
        Fg('troll', 'troll', 4960, 1306, { z: 1612, leben: function* (f) { while (true) { f.miene = 'normal'; yield f.tu('steh', 2.4); yield f.denk('knopf-rot', 1.8); yield 1; yield f.denk('knopf-blau', 1.8);
            yield 1; yield f.denk('lachmund', 1.8); f.miene = 'boese'; yield f.tu('schuetteln', 1.4); f.miene = 'normal'; yield 3; } } });
        G('zollhaus', 'zollhaus', 5116, 1306, { z: 1610, tipp: { art: 'pumpen', ton: 'kasse', kommt: 'maus/kopf', kommtH: 1.05 } });
            G('schrankpfahl', 'schrankpfahl', 4870, 1300, { z: 1611, tipp: { art: 'nichts', ton: 'metall' } });
            G('schranke', 'schranke', 4870, 1254, { z: 1613, sp: -1, ton: 'quietsch', tipp: { art: 'zittern', ton: 'quietsch' } });
            Fg('wartend', 'schnecke2', 4736, 1290, { z: 1609, s: 1.15, leben: wechsel([['steh', 4], ['nicken', 1], ['steh', 3]]), tipp: szene('gleiten', 1, 'staunen', 'seufz') });
            Fg('wartend2', 'wichtel-rot', 4670, 1326, { z: 1608, leben: wechsel([['gruebeln', 3], ['zeigen', 1.6, 'boese'], ['steh', 2]]) });
        for (const [x, y] of [[4790, 1292], [5204, 1310]]) { G(null, 'bruecklaterne', x, y, { z: 1607, tipp: { art: 'schaukeln', ton: 'schalter', licht: true } }); }
            G('zolltafel', 'zolltafel', 4778, 1776, { ton: 'holz' }); G('warnschild', 'warnschild', 5226, 1762, { wiegen: .01, tipp: { art: 'drehen', ton: 'metall' } });
            G('kasten1', 'kasten1', 4742, 1690, { z: 1690, ton: 'klopf', tipp: { art: 'huepfen', ton: 'brief', teile: 'blattgruen', n: 5 } });
        G('uferstein', 'v-stein', 5282, 1752, { z: 1700, s: .8, tipp: { art: 'nichts', ton: 'stein' } });
            G('netz', 'spinnennetz', 4812, 1500, { z: 1618.5, s: .95, wiegen: .02, tipp: { art: 'zittern', ton: 'harfe', teile: 'tropfen', n: 5 } });
            G('spinne', 'spinne', 4812, 1520, { z: 1618.6, wiegen: .06, s: .9, tipp: { art: 'dehnen', ton: 'harfe' } });
        G('waschplatz', 'waschplatz', 4950, 1716, { z: 1716, tipp: { art: 'huepfen', ton: 'platsch', teile: 'seifenblase', n: 9, teileO: { g: -40, leben: 2.4 } } });
            Fg('waschbaer', 'waschbaer', 4880, 1722, { z: 1722, leben: wechsel([['saegen', 4], ['steh', 1.4], ['gruebeln', 2]]), tipp: szene('jubeln', 1.6, 'freude', 'blubb', 'seifenblase', 8) });
            G('d_tuch', 'putztuch', 5040, 1708, { z: 1717, s: .9, wiegen: .03 }); G('socke', 'socke-einzeln', 5164, 1700, { z: 1701, wiegen: .03 });
        Fg('trollkind', 'trollkind', 5090, 1794, { leben: runde([[5090, 1794, 'jubeln', 1.6, 'freude'], [5150, 1810, 'steh', 2], [5040, 1800, 'tanzen', 2.4, 'freude']]),
            tipp: szene('jubeln', 1.6, 'freude', 'lachen') }); G('schlafstein', 'moosstein', 4660, 1812, { tipp: { art: 'huepfen', ton: 'stein', teile: 'zzz', n: 1 } });
            G('stufen', 'stufen', 5336, 1612, { z: 1622, sp: -1, tipp: { art: 'nichts', ton: 'stein' } });
        w.quelle(5030, 1430, 'rauch', { takt: 2, vx: 6, vy: -26, leben: 2.6, s: [.3, 1], z: 1606 }); Fg('flm1', 'fledermaus', 4900, 1150, { z: 4000, nur: 'nacht', leben: flattert(170, 60) });
            Fg('flm2', 'fledermaus', 2620, 900, { z: 4000, nur: 'nacht', leben: flattert(170, 90) });
        for (const [x, y, b, s] of [[4850, 1658, 'kiesel', 1], [5040, 1668, 'kiesel', .8], [4700, 1770, 'pilze-t', .9], [5190, 1836, 'pilze-v', .9]]) {
            G(null, b, x, y, { s, tipp: { art: 'huepfen', ton: 'plopp', teile: 'funke', n: 5, licht: b !== 'kiesel' } }); } G('schwelle', 'wurzel1', 5094, 1652, { z: 1640, s: .7, ton: 'holz' });
    }

    function bauRiese(w, r, D, G, Fg) {
        const X = 5640, Y = 1600; G('riese', 'riese-kopf', X, Y, { z: 1590, tipp: function* (d, w) { yield riesenblick(w, 1.6); } });
            G('riesenhaar', 'riese-haar', X, Y, { z: 1591, tipp: { art: 'nichts', ton: 'blatt', teile: 'bluetenblatt', n: 10, teileO: { g: 70, wehen: 40, leben: 3, streu: 200 } } });
            G('ohr', 'riese-ohr', X - 372, Y - 150, { z: 1589, tipp: function* (d, w) { w.ton('kichern', d); yield d.reagier('zittern'); yield riesenblick(w, .8); } });
            G(null, 'riese-ohr', X + 380, Y - 150, { z: 1589, sp: -1, tipp: { art: 'zittern', ton: 'stein' } });
        for (const [n, s] of [['l', -1], ['r', 1]]) { G('rauge-' + n, 'riese-auge', X + s * 138, Y - 196, { z: 1592, sp: s, bild2: 'riese-auge-auf', tipp: function* (d, w) { yield riesenblick(w, 1.4); } });
            G('braue-' + n, 'riese-braue', X + s * 142, Y - 262, { z: 1593, sp: s, tipp: { art: 'neigen', ton: 'blatt' } }); }
        G('riesennase', 'riese-nase', X, Y - 60, { z: 1594, tipp: function* (d, w) { w.ton('schnarch', d); yield d.reagier('pumpen');
            w.streue(X, Y - 20, 'blattgruen', { n: 9, v0: 60, vy: 60, g: 40, wehen: 40, leben: 2.4, z: 1700 }); } });
            G('riesenmund', 'riese-mund', X, Y + 24, { z: 1593.5, bild2: 'riese-mund-auf', tipp: function* (d, w) { w.ton('gaehn', d); yield d.stell(1); yield 1.2; yield d.stell(w.fertig('riese') ? 1 : 0); } });
            G('riesenbart', 'riese-bart', X, Y + 78, { z: 1595, tipp: { art: 'nichts', ton: 'blatt', teile: 'gluehwurm', n: 3, teileO: { g: -40, s: [.6, .4], leben: 2 } } });
        G('nasennest', 'nasennest', X, Y - 236, { z: 1596, s: .9, tipp: { art: 'huepfen', ton: 'huhn', teile: 'federchen', n: 5 } });
            G('hand', 'riese-hand', 5944, 1712, { z: 1596, tipp: { art: 'dehnen', ton: 'stein' } }); G('d_moos', 'moospolster', 5950, 1590, { z: 1597 });
        G('riesenbaeume', 'riese-baeume', 5400, 1236, { z: 1588, tipp: { art: 'schaukeln', ton: 'blatt', teile: 'blattgruen', n: 8 } });
        // the star gazer on the giant's head
        G('sternwarte', 'sternwarte', 5836, 1160, { z: 1588.5, tipp: { art: 'drehen', ton: 'tuer' } });
            G('fernrohr', 'fernrohr', 5700, 972, { z: 1597, bild2: 'fernrohr-heil', tipp: { art: 'neigen', ton: 'metall' } });
            Fg('sterngucker', 'sterngucker', 5640, 1022, { z: 1597.5, leben: function* (f) { while (true) { f.miene = 'normal'; yield f.tu('zeigenhoch', 2); yield f.denk('linse', 2.4); yield f.tu('gruebeln', 3);
            yield 4; } } }); G('sternkarte', 'sternkarte', 5486, 1016, { z: 1587, ton: 'papier', tipp: { art: 'klappen', ton: 'papier', teile: 'stern', n: 5 } }); D('schrankpfahl', 5396, 1064, { z: 1586 });
            D('schrankpfahl', 5576, 1064, { z: 1586 });
        Fg('sternkind', 'sternkind', 5800, 1022, { z: 1597.4, haelt: 'fernglas', haeltO: { s: .8 }, leben: wechsel([['trinken', 3], ['staunen', 2, 'staunen'], ['winken', 1.6, 'freude']]),
            tipp: szene('jubeln', 1.5, 'freude', 'funkel', 'stern', 7) }); G('steinkreis', 'steinkreis', 5270, 1364, { z: 1360, tipp: { art: 'nichts', ton: 'stein', teile: 'funke', n: 10 } });
            Fg('einhorn', 'einhorn', 5270, 1372, { z: 1366, s: .92, nur: 'nacht', leben: wechsel([['steh', 4], ['schnueffeln', 3], ['wedeln', 1.6]]), tipp: szene('maennchen', 1.6, 'freude', 'pferd', 'funke', 14) });
        G('teetisch', 'teetisch', 6016, 1838, { tipp: { art: 'huepfen', ton: 'teller' } }); G('steinbank', 'steinbank', 5870, 1852, { ton: 'stein', tipp: { art: 'zittern', ton: 'stein' } });
        // rune stones
        [[5386, 1800], [5520, 1826], [5760, 1826], [5896, 1796]].forEach(([x, y], i) => { G('stein' + (i + 1), 'runenstein', x, y, { z: y, s: .92, tipp: { art: 'zittern', ton: 'stein' } });
            G('rune' + (i + 1), 'rune0', x + 1, y - 66, { z: y + .5, s: .92, ton: 'stein' }); w.drehbar('rune' + (i + 1), 4, (d, n) => { d.setzeBild('rune' + n); }); });
        Fg('wichtelsocke', 'wichtel-socke', 5640, 1846, { leben: function* (f) { while (true) { f.miene = 'normal'; yield f.huepf(22, 3); yield f.denk('stiefel', 2.4); yield f.tu('schuetteln', 1.2); yield 4; } } });
        for (const [x, y, b, s] of [[5300, 1836, 'pilze-t', .9], [5450, 1850, 'leuchtfarn', .8], [5700, 1880, 'pilze-v', .8], [5990, 1370, 'leuchtfarn', .9], [5230, 1410, 'pilze-t', .7]]) {
            G(null, b, x, y, { s, tipp: { art: 'huepfen', ton: 'plopp', teile: 'funke', n: 6, licht: true } }); } G('astlaterne3', 'astlaterne', 5236, 1846, { tipp: { art: 'schaukeln', ton: 'schalter', licht: true } });
        Fg('igel2', 'igel', 5570, 1886, { leben: schnuppert(50), tipp: szene('maennchen', 1.4, 'freude', 'maus') });
    }
    const schnuppert = b => function* (f) { const [x, y] = f.heim; while (true) { yield f.geh(x + WW.von(-b, b), y); yield f.tu('schnueffeln', WW.von(1, 3)); } };
    /** the giant wakes for a moment: slow, stone on stone */
    function* riesenblick(w, sek) { if (w.riesenauge) { return; } w.riesenauge = true; const a = w.hol('rauge-l'), b = w.hol('rauge-r'), auf = w.fertig('riese'); w.ton('stein', a);
        if (auf) { a.stell(0).los(); b.stell(0).los(); yield .5; a.stell(1).los(); b.stell(1).los(); w.ton('kichern', a); } else { yield a.stell(1); yield .5; yield b.stell(1); w.ton('gaehn', a);
        w.streue(5640, 1120, 'staubwolke', { n: 4, v0: 40, g: 60, streu: 180 }); yield sek; yield a.stell(0); yield .3; yield b.stell(0); } w.riesenauge = false; }

    function bauVorn(w, r, D, G, Fg) {
        // little fillers on path and meadow
        const zeug = ['klee', 'gras1', 'sternblumen', 'kiesel', 'gras2', 'farn2', 'fliegenpilz', 'klee', 'astholz', 'pusteblumen', 'gras1', 'blaetterhaufen', 'sternblumen', 'gras2', 'pfuetze', 'klee'],
            frei = (x, y) => w.dinge.every(d => (d.deko && !d.zeugs) || d.e.name !== 'haupt' || Math.abs(d.x - x) > 62 || Math.abs(d.y - y) > 34), leise = { art: 'schaukeln', ton: 'blatt' };
        const streu = (n, x0, x1, y0, y1, l, o, ausser) => { for (let i = 0; i < n; i++) { const x = r.von(x0, x1), y = r.von(y0, y1), b = l[i % l.length];
            if ((ausser && ausser(x, y, b)) || !frei(x, y)) { continue; } const d = G(null, b, x, y,
            Object.assign({ s: r.von(.6, 1), sp: r() < .5 ? -1 : 1, wiegen: /gras|farn|blumen/.test(b) ? .02 : 0, tipp: leise }, o(b, y, i))); d.zeugs = true; } };
        streu(230, -40, 6040, 1738, 1884, zeug, (b, y, i) => ({ z: b === 'pfuetze' ? 1736 : y,
            tipp: b === 'blaetterhaufen' ? { art: 'pumpen', ton: 'blatt', teile: 'blattherbst', n: 9, kommt: i % 2 ? 'igel/kopf' : 'maus/kopf', kommtH: 1.2 } : b === 'pfuetze' ? { art: 'pumpen', ton: 'platsch',
            teile: 'tropfen', n: 9, teileO: { g: 300, v0: 120 } } : b === 'kiesel' ? { art: 'huepfen', ton: 'stein' } : leise }), (x, y, b) => b === 'pfuetze' && x > 5200);
        streu(120, -40, 6040, 1482, 1590, ['farn1', 'gras1', 'sternblumen', 'gras2', 'moosstein', 'klee', 'farn3', 'gras1'], (b, y) => ({ z: Math.min(y, 1555) }), x => (x > 3380 && x < 5240) || (x > 190 && x < 960));
        streu(24, -20, 1080, 1150, 1196, ['gras1', 'farn2', 'gras2'], () => ({}));
        for (const [x, n, s] of [[-40, 'v-busch1', 1], [260, 'v-farn', .9], [520, 'v-pilze', 1], [760, 'v-busch2', 1], [1010, 'v-gras', 1], [1240, 'v-stamm', .8], [1560, 'v-farn', .8], [1760, 'v-leucht', 1],
            [1960, 'v-gras', 1], [2200, 'v-busch2', 1.05], [2450, 'v-zaun', 1], [2690, 'v-zaun', 1], [2860, 'v-blume', 1], [3080, 'v-farn', .85], [3300, 'v-wurzel', .8], [3620, 'v-schilf', .8], [3860, 'v-leucht', .8],
            [4060, 'v-gras', 1], [4300, 'v-schilf', .75], [4520, 'v-stein', .9], [4760, 'v-farn', .8], [4960, 'v-pilze', .8], [5200, 'v-busch1', .85], [5480, 'v-gras', 1], [5700, 'v-blume', .8], [5920, 'v-farn', 1],
            [6080, 'v-stein', 1.1]]) { G(null, n, x, 1948, { ebene: 'vorn', s: s * .8, sp: x % 40 ? 1 : -1, z: 2000 + x % 7, wiegen: /farn|gras|schilf|blume/.test(n) ? .014 : 0,
            tipp: n === 'v-wurzel' ? { art: 'nichts', ton: 'fauch', kommt: 'dachskind/kopf', kommtH: 1.3 } : n === 'v-stamm' ? { art: 'nichts', ton: 'klopf', kommt: 'waschbaer/kopf', kommtH: 1.4,
            kommtX: -40 } : { art: 'schaukeln', ton: 'blatt', teile: n === 'v-blume' ? 'bluetenblatt' : 'blattgruen', n: 5, teileO: { g: 90, leben: 2 } } }); }
        // flutterers
        for (const [i, x, y] of [[1, 640, 980], [2, 1480, 1500], [3, 2140, 1420], [4, 3560, 1420], [5, 5480, 1420], [6, 4960, 1230]]) {
            Fg('lfalter' + i, 'leuchtfalter', x, y, { z: 4100, nur: 'nacht', leben: flattert(130, 70), s: .8 }); }
            for (const [i, x, y] of [[1, 400, 1060], [2, 2300, 1560], [3, 4100, 1300], [4, 5700, 1520]]) {
            Fg('tfalter' + i, i % 2 ? 'tagfalter' : 'biene', x, y, { z: 4100, nur: 'tag', leben: flattert(130, 60), s: .8 }); }
            Fg('nfalter1', 'nachtfalter', 1860, 600, { z: 4100, nur: 'nacht', leben: flattert(70, 50), s: .8 });
        // living light: fireflies everywhere at night, pollen by day
        for (const [x, y] of [[180, 1040], [640, 1330], [980, 1620], [1420, 1380], [1720, 1560], [2260, 1330], [2600, 1480], [3200, 1700], [3480, 1330], [3900, 1480], [4300, 1300], [4700, 1420], [5180, 1520],
            [5500, 1700], [5900, 1500], [1880, 1000], [2300, 760], [1500, 760]]) {
            w.quelle(x, y, 'leuchtpunkt', { takt: .7, streu: 170, streuy: 120, v0: 16, g: -4, wehen: 26, leben: 4, s: [.7, .9], nur: 'nacht', n: 1, gerade: true, z: 5000 });
            w.quelle(x, y - 120, 'pollen', { takt: 1.3, streu: 200, streuy: 130, vx: 12, g: 6, wehen: 18, leben: 5, s: [.8, .8], nur: 'tag', n: 1, z: 5000 }); }
        // glowing footprints, only at night
        for (const [i, x, y, d] of [[0, 2960, 1866, 0], [1, 3080, 1870, 0], [2, 3200, 1862, -.1], [3, 700, 1866, 0], [4, 830, 1862, 0]]) {
            G('spur' + i, 'spur', x, y, { z: 1737, nur: 'nacht', dreh: d, tipp: { art: 'huepfen', ton: 'kaninchen', teile: 'funke', n: 5 } }); }
        for (const [x, y, b, h, e, a] of [[500, 1480, 1100, 170, 'haupt', .35], [2300, 1520, 1300, 170, 'haupt', .3], [4050, 1420, 1100, 200, 'haupt', .6], [5000, 1560, 800, 160, 'haupt', .45],
            [1500, 1250, 1800, 300, 'mitte', .8], [3600, 1250, 1900, 300, 'mitte', .8], [5600, 1240, 1700, 300, 'mitte', .8], [2600, 1000, 2600, 380, 'fern', .8]]) {
            w.nebel(x, y, b, h, { ebene: e, alpha: a, z: e === 'haupt' ? 1640 : 99990, farbe: '#d8ecf4' }); }
        for (const [x, y, rr, f, s] of [[330, 1100, 420, '#d890ff', .6], [1880, 1430, 380, '#ffc27a', .55], [2076, 1330, 300, '#ffcf8a', .5], [3020, 1500, 440, '#ffc87a', .75], [4150, 1420, 420, '#9fd0ff', .7],
            [4960, 1420, 460, '#7fc8e8', .55], [5640, 1450, 560, '#8fc8e8', .7], [470, 1520, 400, '#ffc88a', .6], [5300, 1330, 300, '#e8d0ff', .7]]) { w.licht(x, y, rr, f, { staerke: s, tag: .05, hof: 0, flacker: .1 }); }
        // golden morning: light shafts and warm mist, only by day
        for (const [x, y, s] of [[420, 1500, 1.1], [1230, 1560, 1], [2320, 1620, 1.15], [2960, 1500, 1], [3980, 1500, 1.2], [4760, 1500, 1], [5440, 1560, 1.1]]) {
            w.ding(null, 'sonnenstrahl', x, y, { z: 3900, s, nur: 'tag', wiegen: .012 }).geist = true; }
        for (const [x, y, b, h, e, a] of [[700, 1420, 1500, 260, 'haupt', .5], [2300, 1440, 1600, 260, 'haupt', .45], [4000, 1380, 1500, 260, 'haupt', .6], [5500, 1420, 1300, 260, 'haupt', .4],
            [1200, 1180, 2200, 420, 'mitte', .9], [3400, 1180, 2200, 420, 'mitte', .9], [5300, 1180, 2200, 420, 'mitte', .9], [900, 900, 3200, 560, 'fern', .9], [3600, 900, 3200, 560, 'fern', .9]]) {
            w.nebel(x, y, b, h, { ebene: e, alpha: a, z: e === 'haupt' ? 3901 : 99991, farbe: '#ffe7ae', nur: 'tag' }); }
        for (const [x, y, z, s, b] of [[2322, 1500, 1637, .9, 'eichellicht'], [2458, 1500, 1637, .9, 'eichellicht'], [3462, 1150, 1599, 1.1, 'eichellicht'], [3640, 1270, 1599, 1.1, 'eichellicht'],
            [2608, 1442, 1641, 1, 'glas-g'], [3470, 1442, 1641, 1, 'glas-t'], [1226, 1330, 1562, 1.1, 'glas-v'], [2556, 1290, 1562, 1.1, 'glas-t']]) {
            G(null, b, x, y, { z, s, wiegen: .06, tipp: { art: 'schaukeln', ton: 'glas', licht: true } }); }
            G('astlaterne4', 'astlaterne', 1014, 1520, { z: 1479, s: .95, tipp: { art: 'schaukeln', ton: 'schalter', licht: true } });
            G('astlaterne5', 'astlaterne', 2620, 1862, { sp: -1, tipp: { art: 'schaukeln', ton: 'schalter', licht: true } });
        // appear when riddles are solved
        G('dachsfest', 'lichterkette', 320, 1318, { z: 1605, weg: true, tipp: { art: 'ruhig', ton: 'schalter', licht: true } });
            G('handblume', 'rose-v-auf', 5950, 1586, { z: 1598, s: 2, weg: true, tipp: { art: 'drehen', ton: 'harfe', teile: 'funke', n: 12 } });
            Fg('feehell', 'feelicht-hell', 724, 1138, { z: 1187, weg: true, tut: 'fliegen', tipp: szene('tanzen', 1.6, 'freude', 'kichern', 'funke', 14) });
            ['1', '2', '3'].forEach((n, i) => G('geistlicht' + n, 'schwimmlicht', 4130 + i * 90, 1662 + (i % 2) * 14, { z: 1649.7, weg: true, s: 1.15, tipp: { art: 'huepfen', ton: 'harfe', licht: true } }));
        G('d_haken', 'haken', 2566, 1582, { z: 1661, wiegen: .08, s: .9 });
        w.fertigGebaut = true; strahlen(w);
    }
    /** runs with every picture: water strips, house boat, roundabout */
    function schritt(w, dt) {
        const t = w.uhr; for (const s of w.wasser) { const x = Math.sin(t * .5 + s.i * 1.3) * 9, y = Math.cos(t * .7 + s.i) * 2.4; for (const d of s.d) { if (d.y0 == null) { d.y0 = d.y; } d.x = x; d.y = d.y0 + y; } }
        const y = Math.sin(t * .9) * 3; for (const b of w.boot) { b.d.y = b.y + y; b.d.dreh = Math.sin(t * .7) * .008; }
        w.kv = (w.kv || 0) + ((w.karussell ? 1 : .12) - (w.kv || 0)) * Math.min(1, dt * 1.4); w.kp = (w.kp || 0) + w.kv * dt * 1.9;
        w.sitze.forEach((d, i) => { const p = w.kp + i * 1.5708, x = 290 + Math.cos(p) * 182, vorn = Math.sin(p) > 0, f = i === 0 ? w.reiter[0] : i === 2 ? w.reiter[1] : null; d.x = x; d.y = 804 + Math.sin(p) * 14;
            d.s = 1 + Math.sin(p) * .1; d.z = vorn ? 1160 : 1148; d.dreh = -Math.cos(p) * w.kv * .3; d.ordne();
            if (f) { f.x = x - Math.sin(d.dreh) * 176; f.y = d.y + 170 * d.s; f.z = d.z - .5; f.ordne(); f.dx = vorn ? -1 : 1; } });
    }

    // =====================================================================================================================
    // stories that go on by themselves
    function geschichten(w) {
        const S = (n, g, p) => w.geschichte(n, g, p);
        S('karussell', function* () { w.karussell = 1; w.ton('spieluhr', w.hol('karussell'));
            for (let i = 0; i < 5; i++) { w.streue(290, 720, 'note', { n: 1, v0: 20, g: -30, leben: 2.4, streu: 120, z: 5000 }); yield 1.4; } w.karussell = 0; yield 1.5; }, [9, 18]);
        S('dachsversteck', function* () { yield [w.leih('dachsmutter', function* (m) { yield m.tu('steh', .8); yield m.denk('dachskind/kopf', 1.8); yield m.geh(430, 1600); yield m.ruf('staunen');
            yield m.tu('staunen', 1.6); yield 2.4; m.miene = 'freude'; yield m.tu('klatschen', 1.4);
            }), w.leih('dachskind', function* (k) { k.miene = 'freude'; yield k.geh(780, 1604, { tempo: 130 }); yield k.tu('sitzen', 3.4); yield [k.huepf(44, 2), k.ruf('freude')];
            yield k.geh(520, 1626, { tempo: 130 }); yield k.tu('jubeln', 1.2); })]; });
        S('feenreigen', function* () { w.ton('gloeckchen', w.hol('feenring'));
            yield ['fee1', 'fee2', 'fee3'].map((id, i) => w.leih(id, function* (f) { f.miene = 'freude'; const x = [560, 640, 480][i], h = f.y; yield f.geh(x, h - 60, { gangart: 'fliegen', tempo: 90 });
            f.funken('funke', 6); yield f.geh([640, 480, 560][i], h - 20, { gangart: 'fliegen', tempo: 90 }); f.funken('funke', 6); yield f.tu('tanzen', 1.6); })); w.hol('pilz-v').reagier('schaukeln').los();
            w.ton('harfe', w.hol('pilz-v')); });
        S('schneckenrennen', function* () { yield w.leih('igelkind', function* (f) { f.miene = 'freude'; yield [f.tu('jubeln', 1.4), f.ruf('freude')]; }); w.ton('pfiff', w.hol('rennbahn'));
            const sieg = WW.z() < .5; yield [w.leih('schnecke1', function* (f) { yield f.geh(372, 1742, { tempo: sieg ? 30 : 25 }); if (sieg) { f.funken('konfetti-gelb', 8, { g: 160 }); yield f.huepf(16, 2); } yield 1;
            yield f.geh(130, 1742, { tempo: 40 }); }), w.leih('schnecke2', function* (f) { yield f.geh(388, 1762, { tempo: sieg ? 26 : 31 });
            if (!sieg) { f.funken('konfetti-rot', 8, { g: 160 }); yield f.huepf(16, 2); } yield 1; yield f.geh(146, 1762, { tempo: 40 }); })]; }, [6, 14]);
        S('maerchen', function* () { yield [w.leih('maerchenopa', function* (f) { f.bleib('sitzlesen'); yield f.denk('einhorn/kopf', 2.2); yield 2.4; yield f.denk('seeschlange', 2.2); yield 2.4;
            yield f.denk('herz', 2); yield 1.4; }), w.leih('zuhoerer1', function* (f) { f.miene = 'staunen'; yield f.tu('staunen', 4.6); f.miene = 'freude'; yield f.tu('klatschen', 1.8); }),
            w.leih('zuhoerer3', function* (f) { yield 2; f.miene = 'staunen'; yield f.tu('erschrecken', 1.4); f.miene = 'freude'; yield f.tu('jubeln', 2); })]; w.ton('klatschen', w.hol('maerchenstuhl')); });
        S('aufzug', function* () { const k = w.hol('korb'); if (w.fertig('lift')) { w.ton('glocke', k); yield w.leih('eichhorn1', function* (f) { yield f.geh(1502, 1640, { tempo: 260 }); }); w.ton('kurbel', k);
            yield k.gleit(1502, 1586, 2.6); yield 1; w.ton('kurbel', k); yield k.gleit(1502, 1228, 2.6);
            } else { yield w.leih('liftbaer', function* (f) { yield f.geh(1562, 1640); yield f.tu('ziehen', 2.4); k.reagier('zittern').los(); w.ton('knarz', k); yield f.ruf('boese'); }); } });
        S('luftpost', function* () { yield w.leih('eule2', function* (f) { f.miene = 'freude'; yield f.flieg(3070, 1480, { tempo: 260 }); f.halt('brief-dachs', { s: .5, y: 20 }); w.ton('stempel', f); yield .5;
            yield f.flieg(2300, 900, { tempo: 260 }); yield f.flieg(1940, 640, { tempo: 240 }); w.ton('brief', f); f.lass();
            yield w.leih('lampenwichtel', function* (l) { l.miene = 'freude'; yield [l.tu('jubeln', 1.4), l.ruf('freude')]; }); yield f.flieg(2734, 1424, { tempo: 280 }); }); }, [8, 16]);
        S('huepfpaket', function* () { const p = w.hol('huepfpaket'); if (!p.stand) { yield p.reagier('huepfen'); w.ton('frosch', p);
            yield w.leih('postmeister', function* (f) { f.miene = 'staunen'; yield f.tu('erschrecken', 1); yield f.denk('fragezeichen', 1.6); f.miene = 'normal'; yield f.tu('haemmern', 1.4); w.ton('stempel', f); });
            } else { yield w.leih('postmeister', function* (f) { f.miene = 'freude'; yield f.tu('winken', 1.6); }); p.stell(0).los(); } });
        S('froschprobe', function* () { for (const id of ['f-blau', 'f-gelb', 'f-gruen', 'f-rot']) {
            yield w.leih(id, function* (f) { f.miene = 'freude'; w.ton('frosch', f); f.funken('note', 2, { g: -50 }); yield f.tu('zeigenhoch', .7); }); }
            if (!w.fertig('chor')) { yield w.leih('dirigent', function* (f) { f.miene = 'boese'; yield [f.tu('schuetteln', 1.2), f.ruf('boese')]; yield f.denk('notenpult', 1.8); });
            } else { yield w.leih('dirigent', function* (f) { f.miene = 'freude'; yield f.tu('verbeugen', 1.6); }); w.ton('klatschen', w.hol('steg')); } });
        S('wasserspass', function* () { const k = w.hol('rumpf'); yield w.leih('wassergeist2', function* (f) { yield f.geh(3700, 1690); w.ton('blubb', f); yield .8; yield f.geh(3712, 1576, { tempo: 160 });
            w.ton('platsch', k); w.streue(3740, 1540, 'tropfen', { n: 18, v0: 190, g: 340, z: 1600 }); f.miene = 'freude'; yield f.tu('jubeln', 1.4); });
            yield w.leih('kapitaen', function* (f) { f.miene = 'staunen'; yield f.tu('erschrecken', 1); f.miene = 'boese'; yield [f.tu('zeigen', 1.4), f.ruf('boese')]; f.miene = 'freude'; yield f.tu('winken', 1.2); }); });
        S('trollwitz', function* () { yield w.leih('trollkind', function* (f) { yield f.geh(4990, 1800); f.miene = 'freude'; yield [f.tu('zeigenhoch', 1.6), f.ruf('freude')]; yield f.denk('ente/kopf', 1.8); });
            yield w.leih('troll', function* (f) { f.miene = 'freude'; w.ton('lachen', f); yield f.tu('tanzen', 1.8); }); w.hol('zollhaus').reagier('zittern').los();
            yield w.leih('wartend2', function* (f) { yield f.tu('schuetteln', 1.2); }); });
        S('waschtag', function* () { const s = w.hol('socke'); yield w.leih('waschbaer', function* (f) { f.funken('seifenblase', 6, { g: -40, leben: 2.4 }); yield f.tu('saegen', 1.6); f.miene = 'staunen';
            w.ton('wind', s); yield f.tu('zeigen', .8); }); yield s.gleit(5180, 1560, 1, { bogen: 40, dreh: 3.1 }); yield s.gleit(5120, 1700, .8, { bogen: -20, dreh: 3.18 }); w.ton('plopp', s);
            yield w.leih('trollkind', function* (f) { yield f.zu('socke', 40); f.miene = 'freude'; yield f.tu('jubeln', 1); }); yield s.gleit(5164, 1700, .5, { bogen: 40 }); s.dreh = 0; });
        S('riesentraum', function* () { const n = w.hol('riesennase'); for (let i = 0; i < 3; i++) { w.ton('schnarch', n); yield n.reagier('dehnen');
            w.streue(5640, 1590, 'blattgruen', { n: 3, v0: 30, vy: 50, g: 20, wehen: 40, leben: 2.2, z: 1700 }); yield 1; } w.ton('huhn', n); w.hol('nasennest').reagier('huepfen').los();
            if (!w.riesenauge) { yield riesenblick(w, .7); } });
        S('sternschnuppe', function* () { if (w.nacht) { const s = w.hol('schnuppe'), x = 2500 + WW.z() * 3000; s.x = x; s.y = -420; w.ton('harfe', s); yield s.gleit(x + 900, -90, 1.5, { weich: false });
            s.x = -9000; yield [w.leih('sternkind', function* (f) { f.miene = 'staunen'; yield f.tu('zeigenhoch', 1.6); f.miene = 'freude'; yield f.tu('jubeln', 1.2); }),
            w.leih('lampenwichtel', function* (f) { f.miene = 'staunen'; yield f.tu('staunen', 2); })];
            } else { yield w.leih('sternkind', function* (f) { yield f.denk('sonne', 1.8); f.miene = 'freude'; yield f.tu('winken', 1.4); }); } });
        S('nachtwache', function* () { if (w.fertig('laterne')) { const f = w.hol('waechter'); w.ton('schritt', f); yield knospenlauf(w, 0); yield 5; yield knospenlauf(w, 0);
            } else { yield w.leih('waechter', function* (f) { yield f.geh(1290, 1722); f.miene = 'staunen'; yield f.tu('erschrecken', .9); yield f.denk('fragezeichen', 1.6); }); } }, [10, 20]);
        S('eichelregen', function* () { yield w.leih('specht', function* (f) { w.ton('klopf', f); yield f.tu('picken', 1.6); });
            w.streue(1764, 960, 'eichelchen', { n: 4, v0: 40, g: 420, leben: 1.6, z: 1700, dreh: 5 }); yield 1.1;
            yield w.leih('baumgeist', function* (f) { f.miene = 'staunen'; w.ton('klopf', f); yield f.tu('erschrecken', .9); yield f.denk('eichelkorb', 1.8); f.miene = 'freude'; yield f.tu('winken', 1.2); }); });
    }

    // =====================================================================================================================
    const jubel = (f, b) => { f.miene = 'freude'; f.bleib(b); };
    WW.welt('zauberwald', {
        titel: 'Zauberwald', farbe: '#2f6f62', breite: 6000, hoehe: 1950, start: [2180, 1420, 1], nachtStart: true, bilder() { bilderGrund(); bilderPilze(); bilderBaum(); bilderPost(); bilderSee(); bilderBruecke();
            bilderRiese(); bilderDinge(); figuren(); }, bau, schritt,
        stimmung: { kraft: 1.55, licht: ['#ffe6b8', '#3a5698'], dunst: ['#e8dcae', '#1f3c68'], himmel: [['#8cc0b8', '#e6e6bc', '#ffdf98'], ['#081230', '#183362', '#3a6c88']] },
        orte: [{ id: 'pilze', name: 'Pilzlichtung', x: 520, y: 1300, r: 760, klang: { pilze: 1, wald: .4 } }, { id: 'baum', name: 'Baumhausdorf', x: 1880, y: 1250, r: 900, klang: { wald: 1 } },
            { id: 'post', name: 'Eulenpost', x: 3020, y: 1300, r: 600, klang: { wald: .6, laden: .5 } }, { id: 'see', name: 'Leuchtender See', x: 4060, y: 1500, r: 700, klang: { see: 1 } },
            { id: 'bruecke', name: 'Trollbrücke', x: 4960, y: 1500, r: 520, klang: { bruecke: 1 } }, { id: 'riese', name: 'Steinriese', x: 5640, y: 1400, r: 620, klang: { wald: .7, wolken: .4 } }],
        kaninchen: [[230, 1860, 'haupt', 1], [880, 1590, 'haupt', -1], [1440, 1860, 'haupt', 1], [2060, 1850, 'haupt', 1], [2560, 1840, 'haupt', -1], [3040, 1780, 'haupt', 1], [3560, 1860, 'haupt', 1],
            [4460, 1850, 'haupt', -1], [4860, 1850, 'haupt', 1], [5330, 1870, 'haupt', 1], [700, 1160, 'haupt', -1]],
        such: [
            { ziel: 'karussellhut', satz: 'Finde das Karussell unter dem großen Pilz!', st: 1 }, { ziel: 'troll', satz: 'Finde den großen Troll auf der Brücke!', st: 1 },
                { ziel: 'liftbaer', satz: 'Wo ist der Bär mit der gelben Mütze?', st: 1 }, { ziel: 'rumpf', satz: 'Finde das rote Hausboot!', st: 1 }, { ziel: 'monduhr', satz: 'Wo steht die steinerne Monduhr?', st: 1 },
            { ziel: 'wasserfall', satz: 'Finde den Wasserfall!', st: 1 }, { ziel: 'waechter', satz: 'Finde den Fuchs mit dem Federhut!', st: 1 },
                { ziel: 'baecker', satz: 'Wo ist der Hase mit der Kochmütze?', st: 1 }, { ziel: 'laternenhaus', satz: 'Finde das Laternenhaus ganz oben im Baum!', st: 1 },
                { ziel: 'sternwarte', satz: 'Finde die Sternwarte mit der blauen Kuppel!', st: 1 },
            { ziel: 'mond', satz: 'Wo steht der Mond am Himmel?', st: 1, nur: 'nacht' }, { ziel: 'einhorn', satz: 'In der Nacht kommt das Einhorn. Finde es!', st: 1, nur: 'nacht' },
                { ziel: 'riesennase', satz: 'Finde die Nase vom steinernen Riesen!', st: 1 }, { ziel: 'dachsmutter', satz: 'Finde die Dachsmama mit dem Besen!', st: 1 },
                { ziel: 'dirigent', satz: 'Finde den Frosch mit dem Zylinder!', st: 1 }, { ziel: 'postkarren', satz: 'Wo steht der Postkarren?', st: 1 },
                { ziel: 'schnabel', satz: 'Finde den Schnabel der riesigen Holzeule!', st: 1 },
            { ziel: ['kasten1', 'kasten2', 'kasten3'], n: 3, satz: 'Finde drei Briefkästen mit Eicheln auf dem Dach!', st: 2 },
                { ziel: ['f-gelb', 'f-blau', 'f-rot', 'f-gruen'], n: 4, satz: 'Finde alle vier Frösche im Chor!', st: 2 },
                { ziel: ['knospe0', 'knospe1', 'knospe2', 'knospe3', 'knospe4', 'knospe5', 'knospe6', 'knospe7'], n: 5, satz: 'Finde fünf Lichtknospen am Weg!', st: 2 },
                { ziel: ['spiegel1', 'spiegel2', 'spiegel3'], n: 3, satz: 'Finde drei runde Spiegel am See!', st: 2 }, { ziel: 'wegweiser', satz: 'Finde den Wegweiser mit den drei Schildern!', st: 2 },
            { ziel: 'nest', satz: 'Finde das Nest mit den drei Vogelkindern!', st: 2 }, { ziel: 'faul', satz: 'Wer schläft in der Hängematte?', st: 2 },
                { ziel: ['schnecke1', 'schnecke2'], n: 2, satz: 'Finde beide Schnecken auf der Rennbahn!', st: 2 }, { ziel: 'flaschenpost', satz: 'Im See schwimmt eine Flaschenpost. Findest du sie?', st: 2 },
                { ziel: 'spinne', satz: 'Finde die Spinne mit dem Schal!', st: 2 }, { ziel: 'fernrohrchen', satz: 'Finde das klingende Windspiel!', st: 2 },
                { ziel: 'warnschild', satz: 'Welches Schild warnt vor dem Troll?', st: 2 },
            { ziel: 'pakete', satz: 'Finde den Stapel mit den Paketen!', st: 2 }, { ziel: 'notenpult', satz: 'Finde die Noten für den Froschchor!', st: 2 },
                { ziel: 'nussschale', satz: 'Finde das Boot aus einer Nussschale!', st: 2 }, { ziel: 'sternkarte', satz: 'Wo hängt die Sternkarte?', st: 2 },
                { ziel: 'luftschiff', satz: 'Finde das fliegende Postschiff aus einer Eichel!', st: 2 }, { ziel: 'igel-oma', satz: 'Finde die strickende Igeloma!', st: 2 },
            { ziel: 'nasennest', satz: 'Wer brütet auf der Nase vom Riesen?', st: 3 }, { ziel: 'teddy', satz: 'Im Eichelhaus sitzt ein Teddy. Finde ihn!', st: 3 },
                { ziel: 'spieluhr', satz: 'Finde die Spieluhr im Dachsbau!', st: 3 }, { ziel: 'knopfglas', satz: 'Wo sammelt die Trolloma ihre Knöpfe?', st: 3 },
                { ziel: 'raupe', satz: 'Finde die Raupe mit dem gelben Kopf vor dem Dachsbau!', st: 3 }, { ziel: 'mausTuer', satz: 'Finde die kleine Maustür neben dem Dachsbau!', st: 3 },
                { ziel: 'koch', satz: 'Wer kocht im Hausboot?', st: 3 },
            { ziel: 'lesemaus', satz: 'Im Baumhaus mit dem Buch liest eine Maus. Finde sie!', st: 3 },
                { ziel: ['spur0', 'spur1', 'spur2', 'spur3', 'spur4'], n: 3, satz: 'Finde drei leuchtende Fußspuren!', st: 3, nur: 'nacht' },
                { ziel: 'falterpuppe', satz: 'Finde die grüne Schmetterlingspuppe an der Felswand!', st: 3 }, { ziel: 'fossil', satz: 'Finde die versteinerte Schnecke!', st: 3 },
                { ziel: 'boje', satz: 'Finde den kleinen Schwimmer an der Angel!', st: 3 }, { ziel: 'topf', satz: 'Was kocht auf dem Herd im Dachsbau?', st: 3 },
                { ziel: 'zettel', satz: 'Finde den Zettel, den das Kaninchen verloren hat!', st: 3 }, { ziel: 'sortiererin', satz: 'Wer sortiert im Eulenbauch die Briefe?', st: 3 },
                { ziel: ['flm1', 'flm2'], n: 2, satz: 'Finde zwei Fledermäuse!', st: 3, nur: 'nacht' }
        ],
        dinge: {
            tasche: { bild: 'tasche', name: 'Posttasche' }, brief: { bild: 'brief-dachs', name: 'Brief an die Dachse' }, glas: { bild: 'einmachglas', name: 'leeres Glas' },
                leuchtglas: { bild: 'leuchtglas', name: 'Leuchtglas' }, taktstock: { bild: 'taktstock', name: 'Taktstock' }, haken: { bild: 'haken', name: 'Angelhaken' }, stiefel: { bild: 'stiefel', name: 'nasser Stiefel' },
            knopfRot: { bild: 'knopf-rot', name: 'roter Knopf' }, knopfBlau: { bild: 'knopf-blau', name: 'blauer Knopf' }, witzbuch: { bild: 'witzbuch', name: 'Witzebuch' },
                moos: { bild: 'moospolster', name: 'Moospolster' }, stoffsack: { bild: 'stoffsack', name: 'leerer Stoffsack' }, kissen: { bild: 'kissen', name: 'Mooskissen' },
            seidenfaden: { bild: 'garnrolle', name: 'Spinnenseide' }, mondfaden: { bild: 'mondgarn', name: 'Mondfaden' }, leuchtkleid: { bild: 'leuchtkleid', name: 'Leuchtkleid' },
                seil: { bild: 'seilrolle', name: 'Seil' }, oel: { bild: 'oelkanne', name: 'Ölkanne' }, brot: { bild: 'brot', name: 'Brot' }, muschel: { bild: 'muschel', name: 'Muschelhorn' },
            linse: { bild: 'linse', name: 'Glaslinse' }, feder: { bild: 'feder-gross', name: 'Eulenfeder' }, tuch: { bild: 'putztuch', name: 'Putztuch' }, altbrief: { bild: 'altbrief', name: 'alter Brief' },
                geheimbrief: { bild: 'geheimbrief', name: 'Geheimbrief' }, zeiger: { bild: 'uhrzeiger', name: 'Uhrzeiger' }, zahnrad: { bild: 'rad-zauberwald', name: 'Zahnrad' }
        },
        raetsel: [
            { id: 'post', titel: 'Pips lernt fliegen', bild: 'pips', schwer: 1, text: 'Die kleine Eule Pips möchte ihren ersten Brief austragen. Aber ihr fehlt etwas Wichtiges.',
                ende: 'Der erste Brief ist da. Pips platzt fast vor Stolz!', schritte: [
                { nimm: 'tasche', von: 'tasche', hin: 'Am linken Baum hängt unter der Plattform eine Posttasche. Nimm sie.' },
                { nutze: 'tasche', auf: 'pips', gibt: 'brief', hin: 'Gib Pips die Tasche.', tut: function* (w) { const f = w.f('pips'); f.halt('tasche', { s: .7, y: 26 }); f.miene = 'freude'; yield f.huepf(40, 2);
                    yield f.geh(2700, 1640, { gangart: 'fliegen', tempo: 160 }); yield f.geh(2700, 1750, { gangart: 'fliegen', tempo: 160 }); jubel(f, 'winken'); } },
                { nutze: 'brief', auf: 'dachsmutter', hin: 'Auf dem Brief ist ein Dachs. Bring ihn zum Dachsbau.', tut: function* (w) { const f = w.f('dachsmutter'); f.lass(); f.halt('brief-dachs', { s: .6 });
                    yield f.tu('lesen', 1.6); jubel(f, 'winken'); f.tut = f.grundtut = 'steh'; const l = w.hol('dachsfest'); yield l.erscheine(); w.ton('gloeckchen', l);
                    yield w.hol('dachskind').vergeben ? .1 : w.leih('dachskind', function* (k) { yield k.tu('jubeln', 1.4); }); } }] },
            { id: 'laterne', titel: 'Licht für den Nachtwächter', bild: 'laterne-hand', schwer: 1, text: 'Die Laterne vom Nachtwächter ist aus. Er träumt von einem Glas voller Licht.',
                ende: 'Jetzt findet jeder seinen Weg. Gute Nacht, Zauberwald!', schritte: [
                { nimm: 'glas', von: 'd_glas', hin: 'Auf der Werkbank steht ein leeres Glas. Nimm es.' },
                { nutze: 'glas', auf: 'goldpilz', gibt: 'leuchtglas', hin: 'Halte das Glas an den goldenen Leuchtpilz.', tut: function* (w) { const d = w.hol('goldpilz'); d.funken('funke', 16, { g: -30 });
                    yield d.reagier('pumpen'); } },
                { nutze: 'leuchtglas', auf: 'waechter', hin: 'Bring dem Fuchs das leuchtende Glas.', tut: function* (w) { const f = w.f('waechter'); f.halt('laterne-hand', { s: .95 }); f.miene = 'freude';
                    yield f.tu('jubeln', 1.2); f.miene = 'normal'; for (const k of w.knospen) { k.stell(1).los(); if (!w.sofortModus) { k.funken('funke', 5); w.ton('harfe', k); } yield .2;
                    } f.lebe(runde([[1180, 1722, 'winken', 2, 'freude'], [1420, 1726, 'steh', 2], [2540, 1726, 'zeigenhoch', 2], [2000, 1722, 'halten', 2]])); } }] },
            { id: 'chor', titel: 'Der Froschchor', bild: 'notenpult', schwer: 1, text: 'Der Froschdirigent ist verzweifelt. Ohne Taktstock singen alle durcheinander!',
                ende: 'Bravo! So schön hat der See noch nie geklungen.', schritte: [
                { nimm: 'taktstock', von: 'd_takt', hin: 'Im Schilf neben dem Steg steckt der Taktstock.' },
                { nutze: 'taktstock', auf: 'dirigent', hin: 'Gib dem Froschdirigenten seinen Taktstock.', tut: function* (w) { const f = w.f('dirigent'); f.halt('taktstock', { s: .8, dreh: 3.1 });
                    yield f.tu('verbeugen', 1.4); jubel(f, 'dirigieren'); } },
                { folge: ['f-gelb', 'f-blau', 'f-rot', 'f-gruen'], hin: 'Schau auf die Noten. Die Farben zeigen, welcher Frosch wann singt.', tut: function* (w) {
                    for (const n of ['3560', '3826', '4350', '4100', '4400']) { const r = w.hol('ro' + n); r.stell(1).los(); if (!w.sofortModus) { r.funken('funke', 6); } } w.ton('klatschen', w.hol('steg'));
                    yield ['gelb', 'blau', 'rot', 'gruen'].map(n => { const f = w.f('f-' + n); f.lebe(wechsel([['schunkeln', 5, 'freude'], ['zeigenhoch', 1, 'freude']])); return f.huepf(30, 2); }); } }] },
            { id: 'angel', titel: 'Der einsame Stiefel', bild: 'stiefel', schwer: 1, text: 'Der Igel fängt nichts, denn an seiner Schnur fehlt etwas. Und beim Riesen friert ein Fuß.',
                ende: 'Kein Fisch, aber zwei warme Füße. Das ist doch ein guter Fang!', schritte: [
                { nimm: 'haken', von: 'd_haken', hin: 'Am Fahnenmast der Eulenpost hängt ein Angelhaken.' },
                { nutze: 'haken', auf: 'igel-angler', hin: 'Bring dem Igel auf dem Steg den Haken.', tut: function* (w) { const f = w.f('igel-angler'); yield f.tu('nicken', 1); jubel(f, 'angeln'); } },
                { tipp: 'boje', gibt: 'stiefel', hin: 'Der Schwimmer zuckt. Tippe ihn an!', tut: function* (w) { const b = w.hol('boje'); w.ton('platsch', b); b.funken('tropfen', 14, { v0: 150, g: 300 });
                    yield b.reagier('ducken'); yield b.reagier('huepfen'); } },
                { nutze: 'stiefel', auf: 'wichtelsocke', hin: 'Ein Wichtel vor dem Riesen hat nur einen Stiefel.', tut: function* (w) { const f = w.f('wichtelsocke'); yield f.huepf(40, 2); jubel(f, 'tanzen'); } }] },
            { id: 'zoll', titel: 'Der Zoll des Trolls', bild: 'zolltafel', schwer: 2, text: 'Niemand darf über die Brücke. Was verlangt der Troll? Die Tafel vor der Brücke zeigt es.',
                ende: 'Der Troll lacht, bis die Brücke wackelt. Freie Fahrt für alle!', schritte: [
                { alle: [{ nimm: 'knopfRot', von: 'd_knopfRot', hin: 'In der Pilzschneiderei liegt ein roter Knopf auf dem Bord.' },
                    { nimm: 'knopfBlau', von: 'd_knopfBlau', hin: 'Im Dachsbau liegt ein blauer Knopf auf dem Teppich.' }] },
                { alle: [{ nutze: 'knopfRot', auf: 'troll', hin: 'Gib dem Troll den roten Knopf.', tut: function* (w) { const f = w.f('troll'); yield f.tu('nicken', 1); } },
                    { nutze: 'knopfBlau', auf: 'troll', hin: 'Gib dem Troll den blauen Knopf.', tut: function* (w) { const f = w.f('troll'); yield f.tu('nicken', 1); } }] },
                { nimm: 'witzbuch', von: 'd_witz', hin: 'Die Tafel zeigt noch ein lachendes Gesicht. So ein Buch steht im Baumhaus mit den Büchern.' },
                { nutze: 'witzbuch', auf: 'troll', hin: 'Lies dem Troll einen Witz vor.', tut: function* (w) { const f = w.f('troll'), s = w.hol('schranke'); f.miene = 'freude'; w.ton('lachen', f);
                    f.funken('stern', 12); yield [f.tu('jubeln', 2), w.hol('zollhaus').reagier('zittern')]; f.lebe(wechsel([['schunkeln', 4, 'freude'], ['klatschen', 2, 'freude'], ['steh', 2]]));
                    yield s.drehe(1.25, .8); const a = w.f('wartend'), b = w.f('wartend2'); yield [a.geh(5010, 1280, { tempo: 60 }), b.geh(4840, 1326)];
                    a.lebe(wechsel([['steh', 3, 'freude'], ['nicken', 1, 'freude']])); jubel(b, 'winken'); } }] },
            { id: 'dachs', titel: 'Papa Dachs kann nicht schlafen', bild: 'kissen', schwer: 2, text: 'Papa Dachs ist hundemüde. Er wünscht sich ein weiches Kissen, und das muss man erst einmal machen.',
                ende: 'Er schnarcht schon. Pssst!', schritte: [
                { alle: [{ nimm: 'moos', von: 'd_moos', hin: 'Auf der Hand vom Steinriesen wächst ein weiches Moospolster.' },
                    { nimm: 'stoffsack', von: 'd_sack', hin: 'An der Wäscheleine im Baumhausdorf hängt ein leerer Sack mit einem Mond darauf.' }] },
                { mische: ['moos', 'stoffsack'], gibt: 'kissen', hin: 'Stopfe das Moos in den Sack.' },
                { nutze: 'kissen', auf: 'dachsvater', hin: 'Bring Papa Dachs das Kissen in den Bau.', tut: function* (w) { const f = w.f('dachsvater'); f.x = 214; f.y = -92; f.ordne(); f.bleib('liegen');
                    f.miene = 'staunen'; yield .4; } },
                { tipp: 'spieluhr', hin: 'Nun fehlt noch ein Schlaflied. Zieh die Spieluhr im Bau auf.', tut: function* (w) { const f = w.f('dachsvater'); w.ton('spieluhr', w.hol('spieluhr'));
                    w.hol('spieluhr').funken('note', 5, { g: -40 }); f.lebe(function* (g) { g.bleib('liegen'); g.miene = 'schlaf';
                    while (true) { yield 3; g.funken('zzz', 1, { v0: 6, g: -16, leben: 2.4, gerade: true }); } }); yield 1; } }] },
            { id: 'fee', titel: 'Die Fee ohne Licht', bild: 'leuchtkleid', schwer: 2, text: 'Eine kleine Fee sitzt traurig auf ihrem Pilz. Sie allein leuchtet nicht. Am großen Pilz hängt ein Schnittmuster.',
                ende: 'Sie leuchtet! Heute Nacht tanzen alle vier.', schritte: [
                { tipp: 'spinne', gibt: 'seidenfaden', hin: 'Unter der Trollbrücke sitzt eine Spinne. Bitte sie um einen Faden.', tut: function* (w) { const s = w.hol('spinne'); w.ton('harfe', s);
                    yield s.reagier('dehnen'); } },
                { nutze: 'seidenfaden', auf: 'mondbahn', gibt: 'mondfaden', nacht: true, hin: 'Tauche den Faden nachts in das Mondlicht auf dem See.', tut: function* (w) { const m = w.hol('mondbahn');
                    m.funken('funke', 18, { g: -30 }); w.ton('zauber', m); yield m.reagier('pumpen'); } },
                { nutze: 'mondfaden', auf: 'schneiderin', gibt: 'leuchtkleid', hin: 'Bring den Mondfaden zur Schneiderin im Pilzhaus.', tut: function* (w) { const f = w.f('schneiderin'); yield f.tu('malen', 1.6);
                    f.funken('funke', 12); f.miene = 'freude'; yield f.tu('klatschen', 1); f.lebe(wechsel([['halten', 4], ['malen', 3], ['nicken', 1.2, 'freude']])); } },
                { nutze: 'leuchtkleid', auf: 'feelicht', hin: 'Schenke der kleinen Fee das Leuchtkleid.', tut: function* (w) { const a = w.f('feelicht'), b = w.hol('feehell'); a.funken('funke', 20);
                    w.ton('verwandeln', a); a.weg = true; b.weg = false; w.f('feehell'); b.miene = 'freude'; yield b.geh(724, 1040, { gangart: 'fliegen', tempo: 90 });
                    b.lebe(function* (f) { while (true) { f.miene = 'freude'; yield f.geh(724 + WW.von(-120, 60), 1050 + WW.von(-60, 60), { gangart: 'fliegen', tempo: 70 }); f.funken('funke', 2); } }); } }] },
            { id: 'lift', titel: 'Der kaputte Aufzug', bild: 'aufzugkorb', schwer: 2, text: 'Der Aufzug steht still: Das Seil ist gerissen, die Winde quietscht und die Hebel sind verstellt.',
                ende: 'Es geht aufwärts! Bitte einsteigen und gut festhalten.', schritte: [
                { alle: [{ nimm: 'seil', von: 'seilrolle', hin: 'Auf dem Bootssteg liegt eine Rolle Seil.' }, { nimm: 'oel', von: 'd_oel', hin: 'Auf der Werkbank im Dorf steht eine Ölkanne.' }] },
                { nutze: 'seil', auf: 'winde', hin: 'Bring das Seil an die Winde oben auf der großen Plattform.', tut: function* (w) { yield w.hol('winde').bildwechsel('winde-neu');
                    yield w.hol('liftseil').erscheine(); } },
                { nutze: 'oel', auf: 'winde', hin: 'Öle die Winde.', tut: function* (w) { const d = w.hol('winde'); d.funken('tropfen', 5, { g: 200 }); yield d.reagier('kreisel'); } },
                { stell: { hebel1: 2, hebel2: 1, hebel3: 2 }, hin: 'Stelle die drei Hebel so wie auf dem Plan am linken Baumstamm.', tut: function* (w) { w.ton('zahnrad', w.hol('hebelkasten'));
                    yield w.hol('korb').reagier('huepfen'); } },
                { tipp: 'liftglocke', hin: 'Läute die Glocke neben dem Aufzug.', tut: function* (w) { const k = w.hol('korb'), g = w.f('liftgast'), b = w.f('liftbaer'); g.miene = 'freude'; yield g.geh(1502, 1640);
                    g.z = 1596.5; g.y = 1578; g.ordne(); jubel(b, 'ziehen'); w.ton('kurbel', k); yield [k.gleit(1502, 1228, 3), g.geh(1502, 1220, { tempo: 119, gangart: 'steh' })]; g.z = 3039; g.ordne();
                    yield g.geh(1590, 1214); jubel(g, 'jubeln'); b.lebe(wechsel([['winken', 2, 'freude'], ['ziehen', 3], ['steh', 2, 'freude']])); } }] },
            { id: 'muschel', titel: 'Das Lied der Wasserfrau', bild: 'muschel', schwer: 2, text: 'Die Wasserfrau sucht ihr Muschelhorn. Jemand am Ufer sitzt darauf und rührt sich nicht.',
                ende: 'Ihr Lied weckt alle Lichter im See.', schritte: [
                { nimm: 'brot', von: 'd_brot', hin: 'Vor der Bäckerei im rechten Baum liegt ein frisches Brot.' },
                { nutze: 'brot', auf: 'ente', hin: 'Die Ente im Nest am Ufer hat großen Hunger.', tut: function* (w) { const f = w.f('ente'); f.miene = 'freude'; yield f.tu('picken', 1.4);
                    yield f.geh(3750, 1690, { gangart: 'fliegen', tempo: 120 }); f.lebe(wechsel([['steh', 4, 'freude'], ['picken', 2]])); yield w.hol('d_muschel').erscheine(); } },
                { nimm: 'muschel', von: 'd_muschel', hin: 'Im Nest liegt das Muschelhorn!' },
                { nutze: 'muschel', auf: 'nixe', hin: 'Bring der Wasserfrau ihr Muschelhorn.', tut: function* (w) { const f = w.f('nixe'); f.halt('muschel', { s: .8, vorn: true }); f.miene = 'freude';
                    w.ton('floete', f); f.funken('note', 6, { g: -40 }); yield f.tu('floeten', 1.6);
                    for (const id of ['geistlicht1', 'geistlicht2', 'geistlicht3']) { yield w.hol(id).erscheine(); } f.lebe(wechsel([['floeten', 5, 'freude'], ['schunkeln', 3, 'freude']])); } }] },
            { id: 'riese', titel: 'Der Traum des Riesen', bild: 'runenstein', schwer: 3,
                text: 'Vier Runensteine liegen vor dem Riesen. Der Sternengucker weiß: Sie müssen dasselbe erzählen wie der Nachthimmel darüber.',
                ende: 'Der Riese ist wach. Und er hat tausend Jahre lang nur schön geträumt!', schritte: [
                { nimm: 'linse', von: 'd_linse', hin: 'Auf der Pilzlichtung glitzert eine Glaslinse über dem Taublatt.' },
                { nutze: 'linse', auf: 'fernrohr', hin: 'Setze die Linse in das Fernrohr auf dem Kopf des Riesen.', tut: function* (w) { w.linseDa = true;
                    for (let i = 0; i < 4; i++) { w.hol('sb' + i).stell(1).los(); } yield w.hol('fernrohr').stell(1); w.hol('fernrohr').funken('stern', 12); const f = w.f('sterngucker'); f.miene = 'freude';
                    yield f.tu('jubeln', 1.6); f.lebe(wechsel([['zeigenhoch', 4, 'freude'], ['nicken', 1.4], ['gruebeln', 3]])); } },
                { stell: { rune1: 1, rune2: 3, rune3: 0, rune4: 2 }, hin: 'Lies nachts die Sternbilder von links nach rechts. Die Sternkarte zeigt, welches Zeichen zu welchem Bild gehört.', tut: function* (w) {
                    for (let i = 1; i < 5; i++) { const s = w.hol('stein' + i); if (!w.sofortModus) { s.funken('funke', 8, { g: -40 }); w.ton('gong', s); } yield s.reagier('huepfen'); } w.ton('stein', w.hol('riese'));
                    yield w.hol('riesenbaeume').reagier('zittern'); } },
                { nimm: 'feder', von: 'd_feder', hin: 'Die Steine leuchten, doch der Riese schläft weiter. Eine große Feder liegt bei der Eulenpost.' },
                { nutze: 'feder', auf: 'riesennase', hin: 'Kitzle den Riesen an der Nase.', tut: function* (w) { const n = w.hol('riesennase'); yield n.reagier('zittern'); w.hol('riesenmund').stell(1).los();
                    yield .7; w.ton('nies', n); if (!w.sofortModus) { w.streue(5640, 1560, 'blattgruen', { n: 26, v0: 260, g: 120, wehen: 60, leben: 2.6, z: 1900 });
                    w.streue(5640, 1200, 'bluetenblatt', { n: 20, v0: 120, g: 60, wehen: 60, leben: 3.4, streu: 240, z: 1900 }); }
                    yield [n.reagier('pumpen'), w.hol('nasennest').reagier('springen'), w.hol('riesenbaeume').reagier('schaukeln')]; yield w.hol('rauge-l').stell(1); yield .4; yield w.hol('rauge-r').stell(1);
                    yield w.hol('handblume').erscheine(); } }] },
            { id: 'truhe', titel: 'Die verschlossene Posttruhe', bild: 'truhe-rein', schwer: 3, text: 'Im Bauch der Eule steht eine verstaubte Truhe mit drei Rädern. Der Plan am Schalter gibt ein Rätsel auf.',
                ende: 'Nach hundert Jahren ist der Liebesbrief endlich angekommen. Der alte Baum blüht!', schritte: [
                { nimm: 'tuch', von: 'd_tuch', hin: 'Beim Waschbären liegt ein sauberes Putztuch.' },
                { nutze: 'tuch', auf: 'truhe', hin: 'Wische den Staub von der Truhe im Bauch der Eule.', tut: function* (w) { const t = w.hol('truhe'); w.truheRein = true; t.funken('staubwolke', 6, { g: -20 });
                    yield t.bildwechsel('truhe-rein'); yield t.reagier('ruhig'); } },
                { stell: { rad1: 3, rad2: 4, rad3: 2 }, hin: 'Über den Rädern sind eine, zwei und drei Eicheln. Welche Briefkästen tragen so viele Eicheln, und was ist darauf gemalt?', tut: function* (w) {
                    const t = w.hol('truhe'); w.ton('schloss', t); for (let i = 1; i < 4; i++) { w.hol('rad' + i).weg = true; } yield t.bildwechsel('truhe-offen'); t.funken('funke', 14, { g: -30 });
                    yield t.reagier('huepfen'); } },
                { nimm: 'altbrief', von: 'truhe', weg: false, hin: 'In der Truhe liegt ein uralter Brief. Nimm ihn heraus.', tut: function* (w) { yield w.hol('truhe').reagier('ruhig'); } },
                { nutze: 'altbrief', auf: 'kerzenpult', gibt: 'geheimbrief', hin: 'Die Schrift ist unsichtbar. Halte den Brief vor die große Kerze am Postplatz.', tut: function* (w) { const k = w.hol('kerzenpult');
                    w.ton('zauber', k); k.funken('gluehfunke', 12, { g: -60 }); yield k.reagier('ruhig'); } },
                { nutze: 'geheimbrief', auf: 'baumgesicht', hin: 'Das gezeichnete Gesicht gehört dem ältesten Baum im Wald.', tut: function* (w) { const b = w.hol('baumgesicht'); yield b.stell(1);
                    w.ton('harfe', b); b.funken('herz', 12, { g: -40 }); for (let i = 0; i < 9; i++) { const q = w.hol('bluete' + i); q.weg = false; q.alpha = 1;
                    if (!w.sofortModus) { q.funken('bluetenblatt', 4, { g: 50, wehen: 40, leben: 3 }); w.ton('glas', q); } yield .18; } } }] },
            { id: 'rad', titel: 'Das Rad im Mondlicht', bild: 'monduhr', schwer: 3, kaninchen: true,
                text: 'Das weiße Kaninchen hat sein Zahnrad so gut versteckt, dass nur der Mond es findet. Doch die Monduhr geht falsch.',
                ende: 'Gerade noch rechtzeitig! Das Kaninchen verbeugt sich und schenkt dir das Zahnrad.', schritte: [
                { nimm: 'zeiger', von: 'd_zeiger', hin: 'Im Hausboot hängt etwas an der Wand, das eigentlich zu einer Uhr gehört.' },
                { nutze: 'zeiger', auf: 'monduhr', hin: 'Setze den Zeiger auf die Monduhr.', tut: function* (w) { w.zeigerDa = true; const z = w.hol('uhrzeiger'); yield z.erscheine(); w.ton('uhr', z); } },
                { stell: { monduhr: 4 }, nacht: true, hin: 'Die Monduhr soll denselben Mond zeigen, der am Nachthimmel steht.', tut: function* (w) { w.monduhrAn = true; strahlen(w);
                    if (!w.sofortModus) { w.ton('zaubergross', w.hol('monduhr')); } yield w.hol('monduhr').reagier('ruhig'); } },
                { stell: { spiegel1: 1, spiegel2: 2, spiegel3: 3 }, nacht: true, hin: 'Drehe die drei Spiegel. Der Mondstrahl soll von Spiegel zu Spiegel springen, bis in den hohlen Baumstumpf.',
                    tut: function* (w) { strahlen(w); const h = w.hol('hohlstumpf'); yield h.stell(1); w.ton('harfe', h); h.funken('funke', 16, { g: -30 }); yield w.hol('d_rad').erscheine(); } },
                { nimm: 'zahnrad', von: 'd_rad', hin: 'Im hohlen Baumstumpf blinkt das Zahnrad!' },
                { nutze: 'zahnrad', auf: 'rk', hin: 'Bring dem Kaninchen auf der Insel sein Zahnrad.', tut: function* (w) { const f = w.f('rk'); f.miene = 'freude'; yield f.huepf(50, 2);
                    yield f.tu('verbeugen', 1.6); f.halt('taschenuhr', { s: .8 }); f.lebe(wechsel([['winken', 2, 'freude'], ['halten', 3], ['tanzen', 3, 'freude']])); } }] }
        ]
    });
})();
