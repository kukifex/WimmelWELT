/* WimmelWELT - gemeinsam.js: pictures and figures every world may use: particles, bubbles, icons of the page, the white rabbit, the firefly, the six cog wheels. */
(function () {
    'use strict';
    const WW = self.WW, B = WW.bild, T = WW.teile, P = WW.puppe, { kreis, oval, recht, rund, viel, stern, funkel, herz, tropfen, mond, blatt, wolke, bogen } = WW.form, TI = WW.TINTE, { hell, dunkel } = WW.farbe;

    // ---------- particles ----------
    B('funke', k => k.leuchte(funkel(0, 0, 13), '#ffe48a', { r: 0, tag: ['#fff6c8', '#ffd45a'], weich: 5 }));
    B('stern', k => k.teil(stern(0, 0, 13, 6), '#ffce4a', { kante: 1.5, schatten: 2 })); B('herz', k => k.teil(herz(0, 0, 11), '#e8506a', { kante: 1.5, schatten: 2 }));
    B('note', k => { k.linie('M4 6V-14L14 -17V2', TI, 3); k.teil(oval(0, 7, 6, 4.5) + oval(10, 3, 6, 4.5), '#4a3560', { kante: 1.2, schatten: 2 }); }); B('konfetti', k => k.teil(viel(-7, -4, 6, -6, 7, 4, -6, 6), '#ffffff', { kante: 0, schatten: 1 }));
    for (const [n, f] of [['rot', '#d8524a'], ['gelb', '#f0b43c'], ['blau', '#4f8fb8'], ['gruen', '#5fa56a'], ['lila', '#7a5ac0']]) { B('konfetti-' + n, k => k.teil(viel(-7, -4, 6, -6, 7, 4, -6, 6), f, { kante: 1, schatten: 1.5 })); }
    B('schnipsel', k => k.teil(viel(-6, -3, 4, -6, 7, 3, -3, 6), '#f4e6c6', { kante: .8, schatten: 1.5 })); B('rauch', k => k.druck(wolke(0, 0, 44, 36, 3), '#e9e2ee', { a: .5, weich: 6 })); B('dampf', k => k.druck(wolke(0, 0, 40, 34, 5), '#ffffff', { a: .45, weich: 8 }));
    B('rauchgruen', k => k.leuchte(wolke(0, 0, 40, 34, 6), '#8be87a', { r: 0, a: .5, weich: 8 })); B('rauchlila', k => k.leuchte(wolke(0, 0, 40, 34, 6), '#c08af0', { r: 0, a: .5, weich: 8 }));
    B('seifenblase', k => { k.druck(kreis(0, 0, 12), '#d8f0ff', { a: .32 }); k.linie(kreis(0, 0, 12), '#ffffff', 1.6, { a: .8 }); k.druck(oval(-4, -5, 3, 2), '#ffffff', { a: .9 }); }); B('tropfen', k => k.teil(tropfen(0, 0, 6), '#6fb8e0', { kante: 1, schatten: 1.5 }));
    B('blattgruen', k => k.teil(blatt(-9, 0, 20, 7, 0), '#6fa552', { kante: 1, schatten: 1.5 })); B('blattherbst', k => k.teil(blatt(-9, 0, 20, 8, 0), '#d8823a', { kante: 1, schatten: 1.5 })); B('bluetenblatt', k => k.teil(blatt(-6, 0, 14, 6, 0), '#f3a6bc', { kante: .8, schatten: 1 }));
    B('federchen', k => { k.teil('M-12 5Q-4 -10 13 -7Q6 5 -8 6Z', '#f6efe0', { kante: .9, schatten: 1.5 }); k.linie('M-13 7L10 -5', '#b59a78', 1); }); B('schnee', k => { k.linie('M0 -8V8M-7 -4L7 4M-7 4L7 -4', '#ffffff', 2); k.druck(kreis(0, 0, 2), '#ffffff'); }); B('muenze', k => { k.teil(kreis(0, 0, 9), '#f0b93c', { kante: 1.3, schatten: 2 }); k.linie(kreis(0, 0, 5.5), '#b9781e', 1.2); });
    B('zzz', k => { k.linie('M-10 -2h8l-8 9h8M2 -14h7l-7 8h7', '#f4e6c6', 3); }); B('fragezeichen', k => k.text('?', 0, 11, 34, '#4a3560')); B('ausrufezeichen', k => k.text('!', 0, 11, 34, '#c23b4a')); B('staubwolke', k => k.druck(wolke(0, 0, 38, 26, 4), '#cdb99a', { a: .55, weich: 5 })); B('gluehfunke', k => k.leuchte(kreis(0, 0, 4), '#ffa24a', { r: 0, weich: 5 }));

    // ---------- bubbles, firefly, watch ----------
    B('blase', k => { k.teil(oval(-14, -10, 5, 4), '#fffaf0', { kante: 1.2, schatten: 3 }); k.teil(oval(-8, -19, 7, 5.5), '#fffaf0', { kante: 1.2, schatten: 3 }); k.teil(wolke(12, -52, 92, 72, 8), '#fffaf0', { kante: 1.6, schatten: 5, korn: .3 }); });
    B('blase-ruf', k => { k.teil('M-20 -84Q12 -92 46 -84Q60 -52 44 -24Q20 -16 0 -20L-18 -2L-12 -24Q-36 -48 -20 -84Z', '#fffaf0', { kante: 1.6, schatten: 5, korn: .3 }); });
    B('gluehwurm', k => { k.teil('M-2 -4Q-14 -16 -20 -10Q-18 -2 -4 0Z', '#dff2f6', { kante: 1, schatten: 1.5 }); k.leuchte(oval(-9, 5, 9, 7), '#d8ff5a', { r: 90, tag: ['#f2ffb0', '#c8e84a'], weich: 9 }); k.teil(oval(3, 1, 8, 7), '#6b4a38', { kante: 1.1, schatten: 2 }); k.auge(5, -1, 3.2); k.auge(10, 0, 2.8); k.linie('M5 -6q0 -7 5 -9M9 -5q3 -5 7 -5', TI, 1.3); k.teil('M0 -4Q-6 -20 3 -20Q8 -12 3 -4Z', '#eaf6f8', { kante: 1, schatten: 1.5 }); });
    B('taschenuhr', k => { k.linie('M0 -30q-10 -8 -22 -2', '#c79a3a', 2.4); k.teil(kreis(0, -30, 4), '#c79a3a', { kante: 1 }); T.uhr(k, { r: 14, y: -13 }); });

    // ---------- the white rabbit (own design: plum tailcoat, mustard scarf, spectacles) ----------
    WW.figurtyp('kaninchen', P.mensch({ kopf: 'hase', fell: '#fbf6ec', form: 'mantel', farbe: '#7a2f5a', kragen: '#f4e6c6', weste: '#d9a13a', schal: '#2f7f86', brille: true, groesse: .82, farbe2: '#4a3a56' }));

    // ---------- the six cog wheels of the great clock, one per world ----------
    WW.RAD = { hexenmarkt: ['#8a5ac0', 'M-7 6Q-4 -4 -3 -9L-9 -12L3 -13Q5 -4 8 6Z'], katzenstadt: ['#e08a3c', 'M-8 6V-6L-8 -11L-3 -7H3L8 -11V6Q0 10 -8 6Z'], schloss: ['#d8507a', 'M-9 6L-10 -6L-4 -1L0 -9L4 -1L10 -6L9 6Z'], wunderland: ['#3f9f98', herz(0, 0, 7)], zauberwald: ['#5f9a4a', blatt(-9, 4, 20, 8, -.5)], jahrmarkt: ['#e8b43c', stern(0, 0, 10, 4.6)] };
    for (const id in WW.RAD) { const [f, z] = WW.RAD[id]; B('rad-' + id, k => { T.zahnrad(k, { r: 30, n: 11, farbe: f, kante: 2 }); k.teil(kreis(0, 0, 14), hell(f, .55), { kante: 1.2, schatten: 2 }); k.druck(z, dunkel(f, .3)); }); }

    // ---------- icons of the page (all about 60 x 60 around 0, 0) ----------
    const I = (n, fn) => B('i-' + n, fn), gold = '#e6b04a';
    I('hand', k => { k.teil('M-7 26Q-16 14 -21 4Q-22 -3 -15 -1L-8 7V-20Q-7 -27 -1 -25Q3 -24 3 -19V-3Q8 -8 12 -3Q18 -5 20 1Q26 1 25 8Q24 20 17 27Z', '#f6d3ae', { kante: 2, schatten: 4 }); k.linie('M3 -2V7M12 0V8M20 4V10', '#a5683f', 1.8); k.linie('M-13 -22L-20 -28M-2 -32V-38M10 -24L17 -31', gold, 3); });
    I('lupe', k => { k.band('M9 9L25 26', '#8a5530', 9); k.teil(kreis(-5, -6, 20), gold, { kante: 1.8 }); k.teil(kreis(-5, -6, 14.5), ['#d6eef2', '#8fc3cf'], { kante: 0, schatten: 0 }); k.auge(-9, -7, 4.6); k.auge(2, -7, 4.6); k.linie('M-9 2Q-4 6 2 2', TI, 2); });
    I('raetsel', k => { k.g(0, 27, .5, 1.25, q => T.schluessel(q, { l: 48 })); k.teil('M-24 -20h13q-5 -11 4 -11t4 11h12v13q11 -5 11 4t-11 4v12h-33Z', '#6a5ab0', { kante: 2 }); k.text('?', -8, 6, 26, '#ffe08a'); });
    I('buch', k => { k.g(0, 22, 0, 1.05, q => T.buch(q, { offen: true, b: 27, h: 44, f: '#8a3340' })); }); I('mond', k => { k.teil(mond(4, 0, 22), '#f7dc8a', { kante: 2 }); k.teil(stern(17, -12, 7, 3), '#fff3c4', { kante: 1.2 }); }); I('sonne', k => { k.teil(stern(0, 0, 28, 18, 12), '#f2a93a', { kante: 2 }); k.teil(kreis(0, 0, 15), '#ffd766', { kante: 1.2 }); k.auge(-5, -2, 2.8); k.auge(5, -2, 2.8); k.linie('M-5 4Q0 9 5 4', TI, 1.8); });
    I('glas', k => { k.teil(rund(-13, -28, 26, 9, 3), '#9a6a40', { kante: 1.4 }); k.teil('M-13 -20Q-20 -16 -20 -8V20Q-20 26 -14 26H14Q20 26 20 20V-8Q20 -16 13 -20Z', ['#cfe7ea', '#8fb9c4'], { kante: 1.8 }); k.g(1, 6, 0, 1.15, q => q.bild('gluehwurm', 0, 0)); k.druck(rund(-15, -10, 5, 26, 2), '#ffffff', { a: .5 }); });
    I('zahnrad', k => { T.zahnrad(k, { r: 27, farbe: '#b9a88e' }); }); I('zurueck', k => { k.band('M22 0H-16M-3 -15L-18 0L-3 15', '#c23b4a', 8); }); I('zu', k => { k.band('M-14 -14L14 14M14 -14L-14 14', '#c23b4a', 8); }); I('weiter', k => { k.band('M-22 0H16M3 -15L18 0L3 15', '#4f9a6a', 8); }); I('ton', k => { k.teil('M-24 -9H-12L4 -23V23L-12 9H-24Z', '#4f7fa5', { kante: 1.8 }); k.linie('M12 -10Q18 0 12 10M19 -17Q30 0 19 17', '#4f7fa5', 4.4); }); I('neu', k => { k.band('M17 -11A20 20 0 1 0 20 5', '#4f9a6a', 7); k.teil(viel(8, -8, 26, -5, 21, -23), '#4f9a6a', { kante: 1.4 }); });
    I('stern', k => k.teil(stern(0, 1, 26, 12.5), '#ffce4a', { kante: 2 })); I('sternleer', k => k.teil(stern(0, 1, 26, 12.5), '#cdbfa2', { kante: 2, korn: .4 })); I('haken', k => { k.band('M-17 2L-5 15L19 -14', '#4f9a6a', 9); }); I('plus', k => k.band('M-15 0H15M0 -15V15', '#4f7fa5', 8)); I('minus', k => k.band('M-15 0H15', '#4f7fa5', 8)); I('beutel', k => { T.sack(k, { b: 46, h: 50, farbe: '#a8743f' }); });
    I('app', k => { k.teil(kreis(0, 0, 28), '#2f6687'); });
})();
