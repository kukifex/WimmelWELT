/* WimmelWELT - papier.js: the paper kit. Every picture of the game is a small function that cuts and paints pieces of cardboard.
   Runs in the page (measuring only) and in the painter workers (painting); no DOM in here.

     WW.bild('kessel', k => {
         k.teil(oval(0, -40, 50, 40), '#3b3550', { muster: 'fell' });     // one piece of card: shadow, cut edge, paint, grain
         k.druck(kreis(10, -50, 8), '#fff', { a: .4 });                    // printed / painted onto it, no edge
         k.linie('M-40 -60Q0 -80 40 -60', TINTE, 3);                       // ink line
         k.leuchte(oval(0, -8, 30, 10), '#ff9a3a', { r: 160 });            // glows at night and throws light
     });
   Coordinates: 1 unit = 1 CSS pixel at normal zoom, y points down, (0, 0) = where the thing stands on the ground.
   The size is measured automatically. Paths are SVG path strings; WW.form has helpers that return such strings. */
(function () {
    'use strict';
    const WW = self.WW = self.WW || {};

    // ---------- colours ----------
    const rgbMerk = new Map();
    function rgb(c) {
        let r = rgbMerk.get(c);
        if (!r) {
            let h = c.slice(1); if (h.length === 3) { h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; }
            r = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; rgbMerk.set(c, r);
        }
        return r;
    }
    const zwei = n => ('0' + Math.max(0, Math.min(255, Math.round(n))).toString(16)).slice(-2);
    const misch = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + zwei(x[0] + (y[0] - x[0]) * t) + zwei(x[1] + (y[1] - x[1]) * t) + zwei(x[2] + (y[2] - x[2]) * t); };
    const hell = (c, t) => misch(c, '#fff3d6', t == null ? 0.2 : t);
    const dunkel = (c, t) => misch(c, '#1d1038', t == null ? 0.2 : t);
    const mitA = (c, a) => { const r = rgb(c); return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')'; };
    WW.farbe = { rgb, misch, hell, dunkel, mitA };
    const TINTE = WW.TINTE = '#2a1a33', KARTON = WW.KARTON = '#f4e6c6', SCHNITT = '#a98a5c';

    // ---------- random numbers that are the same every time ----------
    WW.zufall = function (saat) {
        let s = 0; const t = String(saat); for (let i = 0; i < t.length; i++) { s = Math.imul(s ^ t.charCodeAt(i), 16777619) + 13 | 0; }
        const f = () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
        f.von = (a, b) => a + f() * (b - a);
        f.ganz = (a, b) => Math.floor(f.von(a, b + 1));
        f.aus = l => l[Math.floor(f() * l.length)];
        return f;
    };

    // ---------- shapes: return SVG path strings ----------
    const z = n => Math.round(n * 100) / 100;
    const F = WW.form = {
        kreis: (x, y, r) => F.oval(x, y, r, r),
        oval: (x, y, a, b) => `M${z(x - a)} ${z(y)}A${z(a)} ${z(b)} 0 1 1 ${z(x + a)} ${z(y)}A${z(a)} ${z(b)} 0 1 1 ${z(x - a)} ${z(y)}Z`,
        recht: (x, y, b, h) => `M${z(x)} ${z(y)}h${z(b)}v${z(h)}h${z(-b)}Z`,
        rund: (x, y, b, h, r) => { r = Math.min(r == null ? 8 : r, b / 2, h / 2); return `M${z(x + r)} ${z(y)}h${z(b - 2 * r)}q${z(r)} 0 ${z(r)} ${z(r)}v${z(h - 2 * r)}q0 ${z(r)} ${z(-r)} ${z(r)}h${z(2 * r - b)}q${z(-r)} 0 ${z(-r)} ${z(-r)}v${z(2 * r - h)}q0 ${z(-r)} ${z(r)} ${z(-r)}Z`; },
        viel: (...p) => 'M' + p.map(z).reduce((s, v, i) => s + (i ? (i % 2 ? ' ' : 'L') : '') + v, '') + 'Z',                       // corners x,y,x,y ...
        weg: (...p) => 'M' + p.map(z).reduce((s, v, i) => s + (i ? (i % 2 ? ' ' : 'L') : '') + v, ''),                              // open line
        glatt: (p, zu) => {                                                                                                         // smooth curve through points [x,y,x,y..]
            const n = p.length / 2, X = i => p[((i % n + n) % n) * 2], Y = i => p[((i % n + n) % n) * 2 + 1], k = (i, f) => zu ? f(i) : f(Math.max(0, Math.min(n - 1, i)));
            let s = `M${z(X(0))} ${z(Y(0))}`;
            for (let i = 0; i < (zu ? n : n - 1); i++) { s += `C${z(X(i) + (k(i + 1, X) - k(i - 1, X)) / 6)} ${z(Y(i) + (k(i + 1, Y) - k(i - 1, Y)) / 6)} ${z(X(i + 1) - (k(i + 2, X) - k(i, X)) / 6)} ${z(Y(i + 1) - (k(i + 2, Y) - k(i, Y)) / 6)} ${z(X(i + 1))} ${z(Y(i + 1))}`; }
            return s + (zu ? 'Z' : '');
        },
        stern: (x, y, a, b, n, w) => { const p = []; n = n || 5; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, v = (w || 0) - Math.PI / 2 + i * Math.PI / n; p.push(x + Math.cos(v) * r, y + Math.sin(v) * r); } return F.viel(...p); },
        funkel: (x, y, r) => `M${z(x)} ${z(y - r)}Q${z(x + r * .12)} ${z(y - r * .12)} ${z(x + r)} ${z(y)}Q${z(x + r * .12)} ${z(y + r * .12)} ${z(x)} ${z(y + r)}Q${z(x - r * .12)} ${z(y + r * .12)} ${z(x - r)} ${z(y)}Q${z(x - r * .12)} ${z(y - r * .12)} ${z(x)} ${z(y - r)}Z`,
        herz: (x, y, r) => `M${z(x)} ${z(y + r)}C${z(x - r * 1.9)} ${z(y - r * .2)} ${z(x - r * .9)} ${z(y - r * 1.5)} ${z(x)} ${z(y - r * .45)}C${z(x + r * .9)} ${z(y - r * 1.5)} ${z(x + r * 1.9)} ${z(y - r * .2)} ${z(x)} ${z(y + r)}Z`,
        tropfen: (x, y, r) => `M${z(x)} ${z(y - r * 1.7)}C${z(x + r * .5)} ${z(y - r * .8)} ${z(x + r)} ${z(y - r * .4)} ${z(x + r)} ${z(y)}A${z(r)} ${z(r)} 0 1 1 ${z(x - r)} ${z(y)}C${z(x - r)} ${z(y - r * .4)} ${z(x - r * .5)} ${z(y - r * .8)} ${z(x)} ${z(y - r * 1.7)}Z`,
        mond: (x, y, r) => `M${z(x + r * .35)} ${z(y - r)}A${z(r)} ${z(r)} 0 1 0 ${z(x + r * .35)} ${z(y + r)}A${z(r * .82)} ${z(r * 1.02)} 0 0 1 ${z(x + r * .35)} ${z(y - r)}Z`,
        blatt: (x, y, l, b, w) => { const c = Math.cos(w || 0), s = Math.sin(w || 0), q = (u, v) => `${z(x + u * c - v * s)} ${z(y + u * s + v * c)}`; return `M${q(0, 0)}Q${q(l * .45, -b)} ${q(l, 0)}Q${q(l * .45, b)} ${q(0, 0)}Z`; },
        bogen: (x, y, b, h) => `M${z(x - b / 2)} ${z(y)}V${z(y - h + b / 2)}A${z(b / 2)} ${z(b / 2)} 0 0 1 ${z(x + b / 2)} ${z(y - h + b / 2)}V${z(y)}Z`,                     // round-arched door / window, x = middle, y = bottom
        spitz: (x, y, b, h) => `M${z(x - b / 2)} ${z(y)}V${z(y - h * .55)}Q${z(x - b / 2)} ${z(y - h * .8)} ${z(x)} ${z(y - h)}Q${z(x + b / 2)} ${z(y - h * .8)} ${z(x + b / 2)} ${z(y - h * .55)}V${z(y)}Z`,   // gothic arch
        wolke: (x, y, b, h, saat) => {                                                                                              // cloud / tree crown / bush: closed bumpy outline
            const r = WW.zufall('w' + (saat || 1) + b + h), n = Math.max(6, Math.round((b + h) / 34)), p = [];
            for (let i = 0; i < n; i++) { const v = i / n * Math.PI * 2 + r.von(-.12, .12); p.push([x + Math.cos(v) * b / 2 * r.von(.86, 1), y + Math.sin(v) * h / 2 * r.von(.86, 1)]); }
            let s = `M${z(p[0][0])} ${z(p[0][1])}`;
            for (let i = 0; i < n; i++) { const q = p[(i + 1) % n], a = p[i], d = Math.hypot(q[0] - a[0], q[1] - a[1]) * .56; s += `A${z(d)} ${z(d)} 0 0 1 ${z(q[0])} ${z(q[1])}`; }
            return s + 'Z';
        },
        girlande: (x1, y1, x2, y2, tief) => `M${z(x1)} ${z(y1)}Q${z((x1 + x2) / 2)} ${z((y1 + y2) / 2 + tief * 2)} ${z(x2)} ${z(y2)}`,
        // ground card: hilly upper edge from x1 to x2 around y, closed at the bottom
        huegel: (x1, x2, y, unten, hoehe, saat) => {
            const r = WW.zufall('h' + (saat || 1)), p = [], n = Math.max(3, Math.round((x2 - x1) / 170));
            for (let i = 0; i <= n; i++) { p.push(x1 + (x2 - x1) * i / n, y + r.von(-hoehe, hoehe) / 2); }
            return F.glatt(p) + `L${z(x2)} ${z(unten)}L${z(x1)} ${z(unten)}Z`;
        }
    };

    // ---------- SVG path -> polylines (measuring, hand-cut edge, clipping) ----------
    const wegMerk = new Map();
    function arcPunkte(P, x1, y1, a, b, phi, gross, sweep, x2, y2) {
        if (!a || !b) { P.push(x2, y2); return; }
        const c = Math.cos(phi), s = Math.sin(phi), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, u = c * dx + s * dy, v = -s * dx + c * dy;
        a = Math.abs(a); b = Math.abs(b); const l = u * u / (a * a) + v * v / (b * b); if (l > 1) { a *= Math.sqrt(l); b *= Math.sqrt(l); }
        const q = Math.max(0, (a * a * b * b - a * a * v * v - b * b * u * u) / (a * a * v * v + b * b * u * u)), k = (gross === sweep ? -1 : 1) * Math.sqrt(q);
        const mx = k * a * v / b, my = -k * b * u / a, cx = c * mx - s * my + (x1 + x2) / 2, cy = s * mx + c * my + (y1 + y2) / 2;
        const w1 = Math.atan2((v - my) / b, (u - mx) / a); let dw = Math.atan2((-v - my) / b, (-u - mx) / a) - w1;
        if (sweep && dw < 0) { dw += 2 * Math.PI; } if (!sweep && dw > 0) { dw -= 2 * Math.PI; }
        const n = Math.max(3, Math.min(60, Math.ceil(Math.abs(dw) * Math.sqrt(Math.max(a, b)) * 1.1)));
        for (let i = 1; i <= n; i++) { const w = w1 + dw * i / n, e = a * Math.cos(w), f = b * Math.sin(w); P.push(c * e - s * f + cx, s * e + c * f + cy); }
    }
    function lies(d) {
        let g = wegMerk.get(d); if (g) { return g; }
        const t = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [], teile = []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, P = null, vor = '';
        const zahl = () => parseFloat(t[i++]), flagge = () => {          // arc flags may be glued together ("0 01")
            const s = t[i]; if (s.length > 1 && (s[0] === '0' || s[0] === '1') && s[1] !== '.') { t[i] = s.slice(1); return +s[0]; } i++; return +s;
        };
        while (i < t.length) {
            if (/[a-zA-Z]/.test(t[i])) { c = t[i++]; }
            const R = c === c.toLowerCase(), ox = R ? x : 0, oy = R ? y : 0, C = c.toUpperCase();
            if (C === 'M') { x = ox + zahl(); y = oy + zahl(); sx = x; sy = y; P = [x, y]; teile.push({ p: P, zu: false }); c = R ? 'l' : 'L'; }
            else if (C === 'Z') { if (teile.length) { teile[teile.length - 1].zu = true; } x = sx; y = sy; P = null; }
            else {
                if (!P) { P = [x, y]; teile.push({ p: P, zu: false }); }
                if (C === 'L') { x = ox + zahl(); y = oy + zahl(); P.push(x, y); }
                else if (C === 'H') { x = ox + zahl(); P.push(x, y); }
                else if (C === 'V') { y = oy + zahl(); P.push(x, y); }
                else if (C === 'C' || C === 'S') {
                    let a, b; if (C === 'C') { a = ox + zahl(); b = oy + zahl(); } else if (/[CS]/.test(vor)) { a = 2 * x - px; b = 2 * y - py; } else { a = x; b = y; }
                    const e = ox + zahl(), f = oy + zahl(), g2 = ox + zahl(), h = oy + zahl(), n = Math.max(3, Math.min(26, Math.ceil(Math.sqrt(Math.hypot(a - x, b - y) + Math.hypot(e - a, f - b) + Math.hypot(g2 - e, h - f)) * 1.1)));
                    for (let j = 1; j <= n; j++) { const s = j / n, r = 1 - s; P.push(r * r * r * x + 3 * r * r * s * a + 3 * r * s * s * e + s * s * s * g2, r * r * r * y + 3 * r * r * s * b + 3 * r * s * s * f + s * s * s * h); }
                    px = e; py = f; x = g2; y = h;
                } else if (C === 'Q' || C === 'T') {
                    let a, b; if (C === 'Q') { a = ox + zahl(); b = oy + zahl(); } else if (/[QT]/.test(vor)) { a = 2 * x - px; b = 2 * y - py; } else { a = x; b = y; }
                    const g2 = ox + zahl(), h = oy + zahl(), n = Math.max(3, Math.min(22, Math.ceil(Math.sqrt(Math.hypot(a - x, b - y) + Math.hypot(g2 - a, h - b)) * 1.1)));
                    for (let j = 1; j <= n; j++) { const s = j / n, r = 1 - s; P.push(r * r * x + 2 * r * s * a + s * s * g2, r * r * y + 2 * r * s * b + s * s * h); }
                    px = a; py = b; x = g2; y = h;
                } else if (C === 'A') {
                    const a = zahl(), b = zahl(), w = zahl() * Math.PI / 180, l = flagge(), s = flagge(), g2 = ox + zahl(), h = oy + zahl();
                    arcPunkte(P, x, y, a, b, w, l, s, g2, h); x = g2; y = h;
                } else { throw new Error('Pfad nicht verstanden: ' + c + ' in ' + d.slice(0, 80)); }
            }
            vor = C;
        }
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const s of teile) { for (let j = 0; j < s.p.length; j += 2) { const a = s.p[j], b = s.p[j + 1]; if (!(a === a && b === b)) { throw new Error('Pfad mit NaN: ' + d.slice(0, 80)); } if (a < x0) { x0 = a; } if (a > x1) { x1 = a; } if (b < y0) { y0 = b; } if (b > y1) { y1 = b; } } }
        g = { d, teile, b: [x0, y0, x1, y1], voll: null, schnitt: null };
        if (wegMerk.size > 6000) { wegMerk.clear(); }
        wegMerk.set(d, g); return g;
    }
    WW.lies = lies;
    function vollPfad(g) { return g.voll || (g.voll = new Path2D(g.d)); }
    // the edge as scissors leave it: short straight cuts, a little in and out
    function schnittPfad(g, weite) {
        if (g.schnitt && g.weite === weite) { return g.schnitt; }
        const p = new Path2D(), r = WW.zufall(g.d.length + g.d.slice(0, 24));
        for (const s of g.teile) {
            const q = s.p, n = q.length; let lx = q[0], ly = q[1], erst = true;
            for (let j = 0; j < n; j += 2) {
                const letzte = j >= n - 2; if (!erst && !letzte && Math.hypot(q[j] - lx, q[j + 1] - ly) < 3.2) { continue; }
                const a = q[j] + r.von(-weite, weite), b = q[j + 1] + r.von(-weite, weite); lx = q[j]; ly = q[j + 1];
                if (erst) { p.moveTo(a, b); erst = false; } else { p.lineTo(a, b); }
            }
            if (s.zu) { p.closePath(); }
        }
        g.schnitt = p; g.weite = weite; return p;
    }

    // ---------- grain: tiles made once per worker ----------
    let korn = null;
    function koerner() {
        if (korn) { return korn; }
        const G = 256, neu = () => { const c = new OffscreenCanvas(G, G); return [c, c.getContext('2d')]; };
        const rauschen = (r, n) => { const w = new Float32Array(n * n); for (let i = 0; i < w.length; i++) { w[i] = r(); } return (x, y) => { x = x / G * n; y = y / G * n; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (i, j) => w[(j % n) * n + i % n]; return (h(a, b) * (1 - s) + h(a + 1, b) * s) * (1 - t) + (h(a, b + 1) * (1 - s) + h(a + 1, b + 1) * s) * t; }; };
        // gouache: soft light and dark clouds, brushed sideways
        const [cf, xf] = neu(), bf = xf.createImageData(G, G), r = WW.zufall('gouache'), n1 = rauschen(r, 5), n2 = rauschen(r, 13), n3 = rauschen(r, 31);
        for (let y = 0; y < G; y++) { for (let x = 0; x < G; x++) {
            const v = n1(x, y) * .5 + n2(x, (y * 2) % G) * .32 + n3(x, (y * 3) % G) * .18 - .5, i = (y * G + x) * 4, w = v > 0 ? 255 : 18;
            bf.data[i] = w; bf.data[i + 1] = v > 0 ? 246 : 8; bf.data[i + 2] = v > 0 ? 222 : 40; bf.data[i + 3] = Math.min(255, Math.abs(v) * (v > 0 ? 300 : 200));
        } }
        xf.putImageData(bf, 0, 0);
        // paper: fine specks and short fibres, in screen pixels so that it stays crisp at every zoom
        const [cp, xp] = neu(), bp = xp.createImageData(G, G);
        for (let i = 0; i < G * G; i++) { const v = r() - .5; bp.data[i * 4] = bp.data[i * 4 + 1] = bp.data[i * 4 + 2] = v > 0 ? 255 : 0; bp.data[i * 4 + 3] = Math.abs(v) * 34; }
        xp.putImageData(bp, 0, 0); xp.lineWidth = .8;
        for (let i = 0; i < 260; i++) { const x = r() * G, y = r() * G, w = r() * 6.3, l = r.von(4, 13); xp.strokeStyle = r() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(40,20,50,.09)'; xp.beginPath(); xp.moveTo(x, y); xp.quadraticCurveTo(x + Math.cos(w) * l * .5 + r.von(-3, 3), y + Math.sin(w) * l * .5 + r.von(-3, 3), x + Math.cos(w) * l, y + Math.sin(w) * l); xp.stroke(); }
        return korn = { gouache: cf, faser: cp };
    }

    // ---------- printed patterns, drawn inside the clip of a piece ----------
    const MUSTER = {
        // roof tiles with a round lower edge
        ziegel(c, b, f, g, r) { for (let y = b[1] - g, j = 0; y < b[3] + g; y += g * .72, j++) { for (let x = b[0] - g - (j % 2) * g / 2; x < b[2] + g; x += g) { const t = r(); c.fillStyle = mitA(t < .5 ? '#1d1038' : '#fff3d6', Math.abs(t - .5) * .34); c.beginPath(); c.moveTo(x, y); c.lineTo(x + g, y); c.lineTo(x + g, y + g * .5); c.quadraticCurveTo(x + g * .5, y + g * 1.12, x, y + g * .5); c.fill(); c.beginPath(); c.moveTo(x + g, y); c.lineTo(x + g, y + g * .5); c.quadraticCurveTo(x + g * .5, y + g * 1.12, x, y + g * .5); c.stroke(); } } },
        schuppen(c, b, f, g, r) { MUSTER.ziegel(c, b, f, g, r); },
        // boards with grain
        holz(c, b, f, g, r) { c.save(); for (let x = b[0]; x < b[2]; x += g * r.von(.85, 1.15)) { const t = r(); c.fillStyle = mitA(t < .5 ? '#1d1038' : '#fff3d6', Math.abs(t - .5) * .3); c.fillRect(x, b[1], g, b[3] - b[1]); c.beginPath(); c.moveTo(x, b[1]); c.lineTo(x + r.von(-1, 1), b[3]); c.stroke(); c.save(); c.lineWidth *= .45; for (let i = 0; i < 3; i++) { const u = x + r.von(.2, .8) * g; let y = b[1] + r() * 20; c.beginPath(); c.moveTo(u, y); while (y < b[3]) { y += r.von(14, 40); c.quadraticCurveTo(u + r.von(-2.5, 2.5), y - 10, u + r.von(-1, 1), y); } c.stroke(); } c.restore(); } c.restore(); },
        bretter(c, b, f, g, r) { for (let y = b[1]; y < b[3]; y += g * r.von(.9, 1.1)) { const t = r(); c.fillStyle = mitA(t < .5 ? '#1d1038' : '#fff3d6', Math.abs(t - .5) * .3); c.fillRect(b[0], y, b[2] - b[0], g); c.beginPath(); c.moveTo(b[0], y); c.lineTo(b[2], y + r.von(-1, 1)); c.stroke(); for (let i = 0; i < 2; i++) { const x = r.von(b[0], b[2]); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + g); c.stroke(); } } },
        // stone wall: only some stones are drawn, the rest stays calm
        stein(c, b, f, g, r) { for (let y = b[1], j = 0; y < b[3]; y += g * .7, j++) { for (let x = b[0] - r() * g; x < b[2];) { const w = g * r.von(.8, 1.5); if (r() < .6) { c.fillStyle = mitA(r() < .5 ? '#1d1038' : '#fff3d6', r.von(.04, .17)); c.beginPath(); c.roundRect(x + 1, y + 1, w - 2.4, g * .7 - 2.4, g * .18); c.fill(); c.stroke(); } x += w; } } },
        pflaster(c, b, f, g, r) { for (let y = b[1], j = 0; y < b[3]; y += g * .55, j++) { for (let x = b[0] - r() * g; x < b[2];) { const w = g * r.von(.7, 1.3); c.fillStyle = mitA(r() < .5 ? '#1d1038' : '#fff3d6', r.von(.03, .15)); c.beginPath(); c.ellipse(x + w / 2, y + g * .27, w * .46, g * .24, 0, 0, 7); c.fill(); if (r() < .5) { c.stroke(); } x += w; } } },
        stroh(c, b, f, g, r) { const n = (b[2] - b[0]) * (b[3] - b[1]) / (g * g) * 3; for (let i = 0; i < Math.min(n, 1500); i++) { const x = r.von(b[0], b[2]), y = r.von(b[1], b[3]); c.strokeStyle = mitA(r() < .5 ? '#1d1038' : '#fff3d6', r.von(.12, .42)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + r.von(-g * .22, g * .22), y + g * r.von(.7, 1.6)); c.stroke(); } },
        fell(c, b, f, g, r) { const n = (b[2] - b[0]) * (b[3] - b[1]) / (g * g) * 2; for (let i = 0; i < Math.min(n, 900); i++) { const x = r.von(b[0], b[2]), y = r.von(b[1], b[3]); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + g * .1, y + g * .4, x + r.von(-g * .3, g * .3), y + g * r.von(.5, .9)); c.stroke(); } },
        gras(c, b, f, g, r) { const n = (b[2] - b[0]) * (b[3] - b[1]) / (g * g) * 1.1; for (let i = 0; i < Math.min(n, 2600); i++) { const x = r.von(b[0], b[2]), y = r.von(b[1], b[3]), h = g * r.von(.4, .9); c.strokeStyle = mitA(r() < .55 ? '#16302a' : '#f2f3a8', r.von(.10, .34)); c.beginPath(); c.moveTo(x - g * .2, y - h * .7); c.quadraticCurveTo(x - g * .1, y - h * .2, x, y); c.quadraticCurveTo(x, y - h * .5, x + g * .06, y - h); c.moveTo(x, y); c.quadraticCurveTo(x + g * .15, y - h * .3, x + g * .28, y - h * .6); c.stroke(); } },
        blatt(c, b, f, g, r) { const n = (b[2] - b[0]) * (b[3] - b[1]) / (g * g) * 1.5; for (let i = 0; i < Math.min(n, 1500); i++) { const x = r.von(b[0], b[2]), y = r.von(b[1], b[3]), w = r.von(-.9, .9) + Math.PI / 2; c.fillStyle = mitA(r() < .5 ? '#102a30' : '#fff6b0', r.von(.06, .28)); c.beginPath(); c.ellipse(x, y, g * .5, g * .22, w, 0, 7); c.fill(); } },
        punkte(c, b, f, g, r) { c.fillStyle = f; for (let y = b[1], j = 0; y < b[3] + g; y += g, j++) { for (let x = b[0] + (j % 2) * g / 2; x < b[2] + g; x += g) { c.beginPath(); c.arc(x, y, g * .2, 0, 7); c.fill(); } } },
        streifen(c, b, f, g) { c.fillStyle = f; for (let x = b[0]; x < b[2]; x += g) { c.fillRect(x, b[1], g / 2, b[3] - b[1]); } },
        quer(c, b, f, g) { c.fillStyle = f; for (let y = b[1]; y < b[3]; y += g) { c.fillRect(b[0], y, b[2] - b[0], g / 2); } },
        schraeg(c, b, f, g) { c.save(); c.strokeStyle = f; c.lineWidth = g / 2; const h = b[3] - b[1]; for (let x = b[0] - h; x < b[2]; x += g * 1.4) { c.beginPath(); c.moveTo(x, b[3]); c.lineTo(x + h, b[1]); c.stroke(); } c.restore(); },
        karo(c, b, f, g) { c.save(); c.globalAlpha *= .55; MUSTER.streifen(c, b, f, g); MUSTER.quer(c, b, f, g); c.restore(); },
        rauten(c, b, f, g) { c.fillStyle = f; for (let y = b[1], j = 0; y < b[3] + g; y += g, j++) { for (let x = b[0] + (j % 2) * g / 2; x < b[2] + g; x += g) { c.beginPath(); c.moveTo(x, y - g * .5); c.lineTo(x + g * .27, y); c.lineTo(x, y + g * .5); c.lineTo(x - g * .27, y); c.fill(); } } },
        sterne(c, b, f, g, r) { c.fillStyle = f; for (let y = b[1] + g * .4, j = 0; y < b[3] + g; y += g, j++) { for (let x = b[0] + (j % 2) * g / 2; x < b[2] + g; x += g) { c.fill(new Path2D(F.stern(x + r.von(-2, 2), y, g * .26, g * .11, 5, r()))); } } },
        blumen(c, b, f, g, r) { for (let y = b[1] + g * .4, j = 0; y < b[3] + g; y += g, j++) { for (let x = b[0] + (j % 2) * g / 2; x < b[2] + g; x += g) { c.fillStyle = f; const w = r() * 6; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(w + i * 1.257) * g * .15, y + Math.sin(w + i * 1.257) * g * .15, g * .11, 0, 7); c.fill(); } c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(x, y, g * .08, 0, 7); c.fill(); } } },
        herzen(c, b, f, g) { c.fillStyle = f; for (let y = b[1] + g * .4, j = 0; y < b[3] + g; y += g, j++) { for (let x = b[0] + (j % 2) * g / 2; x < b[2] + g; x += g) { c.fill(new Path2D(F.herz(x, y, g * .2))); } } },
        wellen(c, b, f, g) { for (let y = b[1] + g * .5; y < b[3] + g; y += g * .7) { c.beginPath(); c.moveTo(b[0] - g, y); for (let x = b[0] - g; x < b[2] + g; x += g) { c.quadraticCurveTo(x + g * .25, y - g * .3, x + g * .5, y); c.quadraticCurveTo(x + g * .75, y + g * .3, x + g, y); } c.stroke(); } },
        wolle(c, b, f, g, r) { for (let i = 0, n = Math.min(400, (b[2] - b[0]) * (b[3] - b[1]) / (g * g) * 1.4); i < n; i++) { const x = r.von(b[0], b[2]), y = r.von(b[1], b[3]), w = r() * 6; c.beginPath(); c.arc(x, y, g * r.von(.25, .5), w, w + 4.2); c.stroke(); } },
        // engraving: parallel ink lines, for shadows and an old-book feeling
        schraffur(c, b, f, g, r) { const h = b[3] - b[1]; for (let x = b[0] - h; x < b[2]; x += g) { c.beginPath(); c.moveTo(x + r.von(-1, 1), b[3]); c.lineTo(x + h * .55 + r.von(-1, 1), b[1]); c.stroke(); } },
        fachwerk(c, b, f, g) { c.save(); c.lineWidth = g * .16; c.strokeStyle = f; for (let x = b[0]; x < b[2]; x += g) { c.beginPath(); c.moveTo(x, b[1]); c.lineTo(x, b[3]); c.stroke(); } c.restore(); }
    };
    WW.muster = Object.keys(MUSTER);

    // ---------- the pen ----------
    class Stift {
        // ctx = null: measure only. stufe = pixels per unit. nacht: only what glows, everything in front of it punches a hole
        constructor(ctx, stufe, nacht, name, v) {
            this.v = v || '';
            this.c = ctx; this.stufe = stufe || 1; this.nacht = !!nacht; this.b = [1e9, 1e9, -1e9, -1e9]; this.lichter = []; this.m = [1, 0, 0, 1, 0, 0];
            this.r = WW.zufall(name || 'x'); this.masse = 1;
        }
        _weite(b, rand) {
            const m = this.m;
            for (const [x, y] of [[b[0] - rand, b[1] - rand], [b[2] + rand, b[1] - rand], [b[0] - rand, b[3] + rand], [b[2] + rand, b[3] + rand]]) {
                const u = m[0] * x + m[2] * y + m[4], v = m[1] * x + m[3] * y + m[5];
                if (u < this.b[0]) { this.b[0] = u; } if (u > this.b[2]) { this.b[2] = u; } if (v < this.b[1]) { this.b[1] = v; } if (v > this.b[3]) { this.b[3] = v; }
            }
        }
        /** group: everything in fn is moved to x, y, turned by dreh (radians) and scaled by s (negative sx = mirrored) */
        g(x, y, dreh, s, fn, sy) {
            const alt = this.m, am = this.masse, w = Math.cos(dreh || 0), q = Math.sin(dreh || 0); s = s == null ? 1 : s; sy = sy == null ? Math.abs(s) : sy;
            const n = [w * s, q * s, -q * sy, w * sy, x, y];
            this.m = [alt[0] * n[0] + alt[2] * n[1], alt[1] * n[0] + alt[3] * n[1], alt[0] * n[2] + alt[2] * n[3], alt[1] * n[2] + alt[3] * n[3], alt[0] * x + alt[2] * y + alt[4], alt[1] * x + alt[3] * y + alt[5]];
            this.masse = am * Math.abs(sy);
            if (this.c) { this.c.save(); this.c.transform(...n); }
            fn(this);
            if (this.c) { this.c.restore(); }
            this.m = alt; this.masse = am; return this;
        }
        _farbe(f, b, o) {
            const c = this.c; let a, e;
            if (Array.isArray(f)) { a = f[0]; e = f[1]; } else { a = hell(f, .13); e = dunkel(f, .17); }
            let v; if (o.grad === 'r') { const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, r = Math.max(b[2] - b[0], b[3] - b[1]) / 2; v = c.createRadialGradient(x - r * .25, y - r * .3, r * .05, x, y, r * 1.1); }
            else if (o.grad === 'h') { v = c.createLinearGradient(b[0], 0, b[2], 0); } else if (o.grad === 'v') { v = c.createLinearGradient(0, b[1], 0, b[3]); } else { v = c.createLinearGradient(b[0] + (b[2] - b[0]) * .3, b[1], b[0] + (b[2] - b[0]) * .7, b[3]); }
            v.addColorStop(0, a); if (Array.isArray(f) && f[2]) { v.addColorStop(.5, e); v.addColorStop(1, f[2]); } else { v.addColorStop(1, e); }
            return v;
        }
        _koernung(b, a, fest) {
            const c = this.c, K = koerner(), g = c.createPattern(K.gouache, 'repeat');
            g.setTransform(fest ? { a: 2.1, b: 0, c: 0, d: 1.3, e: 0, f: 0 } : { a: .9, b: 0, c: 0, d: .9, e: this.r.von(0, 256), f: this.r.von(0, 256) });      // plain numbers: no DOMMatrix needed in the worker c.globalAlpha = a; c.fillStyle = g; c.fillRect(b[0] - 2, b[1] - 2, b[2] - b[0] + 4, b[3] - b[1] + 4); c.globalAlpha = 1;
        }
        _muster(o, b, farbe) {
            const c = this.c; c.save(); c.globalAlpha = o.ma == null ? 1 : o.ma; const gf = Array.isArray(farbe) ? farbe[1] : farbe, gl = rgb(gf), licht = gl[0] * .3 + gl[1] * .59 + gl[2] * .11, f = o.mf || (licht > 205 ? mitA(dunkel(gf, .32), .5) : mitA(dunkel(gf, .65), .55));
            c.strokeStyle = f; c.lineWidth = o.ml || 1; c.lineCap = 'round'; (MUSTER[o.muster] || (() => { throw new Error('Muster unbekannt: ' + o.muster); }))(c, b, f, o.mg || 14, this.r); c.restore();
        }
        // the same pattern on neighbouring ground pieces: cells of 240 units, each with its own fixed random numbers
        _musterFest(o, b, farbe) { for (let i = Math.floor(b[0] / 240); i * 240 < b[2]; i++) { const alt = this.r; this.r = WW.zufall('feld' + i + o.muster); this._muster(o, [i * 240, b[1], (i + 1) * 240 - .01, b[3]], farbe); this.r = alt; } }
        /** one piece of painted cardboard. farbe '#rrggbb' or [top, bottom] or [top, middle, bottom].
            o: kante (width of the cut edge, 2.2; 0 = none), kf (its colour), schatten (length of the shadow, 5; 0 = none), muster + mf mg ma ml (pattern, its colour, size, opacity, line width), grad 'v' 'h' 'r', korn (strength of the gouache, .8), regel ('evenodd' = holes) */
        teil(d, farbe, o) {
            o = o || {}; const g = lies(d), k = o.kante == null ? 2.2 : o.kante, s = o.schatten == null ? 5 : o.schatten;
            this._weite(g.b, k + 1.5); if (s) { this._weite([g.b[0], g.b[1], g.b[2] + s, g.b[3] + s * 1.6], s * 1.2); }
            const c = this.c; if (!c) { return this; }
            const p = vollPfad(g), regel = o.regel || 'nonzero';
            if (this.nacht) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(p, regel); if (k) { c.lineWidth = k * 2; c.stroke(p); } c.restore(); return this; }
            const e = schnittPfad(g, k ? Math.min(.75, k * .3) : 0), px = this.stufe * this.masse;
            c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
            if (k || s) {
                if (s) { c.shadowColor = 'rgba(22,8,38,.42)'; c.shadowBlur = s * 1.25 * px; c.shadowOffsetX = s * .55 * px; c.shadowOffsetY = s * .95 * px; }
                const kf = o.kf || KARTON;
                c.save(); c.translate(k * .28, k * .5); c.strokeStyle = c.fillStyle = o.kf ? dunkel(kf, .35) : SCHNITT; c.lineWidth = k * 2; if (k) { c.stroke(e); } if (!k || regel === 'nonzero') { c.fill(k ? e : p, regel); } c.restore();
                c.shadowColor = 'transparent'; if (k) { c.strokeStyle = kf; c.lineWidth = k * 2; c.stroke(e); }
            }
            c.fillStyle = this._farbe(farbe, g.b, o); c.fill(p, regel);
            c.clip(p, regel);
            const gr = Math.max(g.b[2] - g.b[0], g.b[3] - g.b[1]);
            if (gr > 7) { this._koernung(g.b, o.korn == null ? .8 : o.korn, o.fest); }
            if (o.muster) { if (o.fest) { this._musterFest(o, [Math.max(g.b[0], o.fest[0]), g.b[1], Math.min(g.b[2], o.fest[1]), g.b[3]], farbe); } else { this._muster(o, g.b, farbe); } }
            if (gr > 5 && o.praegung !== 0) {         // the paint catches light at the upper left cut and sinks into shadow at the lower right
                const w = Math.min(2.6, .7 + gr * .02); c.lineWidth = w * 1.6;
                c.save(); c.translate(w * .55, w * .7); c.strokeStyle = 'rgba(255,248,222,.30)'; c.stroke(p); c.restore();
                c.save(); c.translate(-w * .55, -w * .8); c.strokeStyle = 'rgba(24,8,44,.24)'; c.stroke(p); c.restore();
            }
            c.restore(); return this;
        }
        /** painted onto the card: no edge, no shadow. o: a (opacity), muster..., grad, weich (soft edge in units), modus (canvas blend mode) */
        druck(d, farbe, o) {
            o = o || {}; const g = lies(d); this._weite(g.b, (o.weich || 0) * 1.5); const c = this.c; if (!c) { return this; }
            const p = vollPfad(g);
            if (this.nacht) { if ((o.a == null ? 1 : o.a) > .6) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fill(p, o.regel || 'nonzero'); c.restore(); } return this; }
            c.save(); c.globalAlpha = o.a == null ? 1 : o.a; if (o.modus) { c.globalCompositeOperation = o.modus; }
            if (o.weich) { c.shadowColor = Array.isArray(farbe) ? farbe[0] : farbe; c.shadowBlur = o.weich * this.stufe * this.masse; }
            c.fillStyle = Array.isArray(farbe) ? this._farbe(farbe, g.b, o) : farbe; c.fill(p, o.regel || 'nonzero');
            if (o.muster) { c.clip(p); this._muster(o, g.b, farbe); }
            c.restore(); return this;
        }
        /** ink or thread. o: a, strich [on, off], ende 'butt' */
        linie(d, farbe, breite, o) {
            o = o || {}; const g = lies(d), w = breite || 2; this._weite(g.b, w / 2 + .5); const c = this.c; if (!c) { return this; }
            c.save(); if (this.nacht) { c.globalCompositeOperation = 'destination-out'; } c.globalAlpha = o.a == null ? 1 : o.a; c.strokeStyle = farbe || TINTE; c.lineWidth = w; c.lineCap = o.ende || 'round'; c.lineJoin = 'round'; if (o.strich) { c.setLineDash(o.strich); } c.stroke(vollPfad(g)); c.restore(); return this;
        }
        /** a line cut out of card (rope, branch, pole): with edge and shadow */
        band(d, farbe, breite, o) {
            o = o || {}; const g = lies(d), k = o.kante == null ? 1.6 : o.kante, w = breite || 8, s = o.schatten == null ? 4 : o.schatten; this._weite(g.b, w / 2 + k + s * 2.2); const c = this.c; if (!c) { return this; }
            const p = vollPfad(g), px = this.stufe * this.masse; c.save(); c.lineCap = o.ende || 'round'; c.lineJoin = 'round';
            if (this.nacht) { c.globalCompositeOperation = 'destination-out'; c.lineWidth = w; c.stroke(p); c.restore(); return this; }
            if (s) { c.shadowColor = 'rgba(22,8,38,.40)'; c.shadowBlur = s * 1.2 * px; c.shadowOffsetX = s * .5 * px; c.shadowOffsetY = s * .9 * px; }
            c.strokeStyle = o.kf || KARTON; c.lineWidth = w + k * 2; c.stroke(p); c.shadowColor = 'transparent';
            c.strokeStyle = dunkel(farbe, .22); c.lineWidth = w; c.stroke(p); c.translate(-w * .07, -w * .1); c.strokeStyle = farbe; c.lineWidth = w * .72; c.stroke(p); c.translate(-w * .06, -w * .08); c.strokeStyle = hell(farbe, .28); c.globalAlpha = .6; c.lineWidth = w * .2; c.stroke(p); c.restore(); return this;
        }
        /** glows: by day a calm colour, at night bright, and it throws light. o: r (reach of the light, default from the size; 0 = none), tag (colour by day), flacker (0..1), a, weich */
        leuchte(d, farbe, o) {
            o = o || {}; const g = lies(d), w = Math.max(g.b[2] - g.b[0], g.b[3] - g.b[1]), h = o.weich == null ? Math.min(14, w * .35) : o.weich; this._weite(g.b, h * 1.6);
            const mx = (g.b[0] + g.b[2]) / 2, my = (g.b[1] + g.b[3]) / 2, m = this.m, r = o.r == null ? w * 2.4 + 40 : o.r;
            this.leuchtet = true; if (r) { this.lichter.push([m[0] * mx + m[2] * my + m[4], m[1] * mx + m[3] * my + m[5], r * this.masse, farbe, o.flacker == null ? .25 : o.flacker]); }
            const c = this.c; if (!c) { return this; } const p = vollPfad(g); c.save(); c.globalAlpha = o.a == null ? 1 : o.a;
            if (this.nacht) {
                const v = c.createRadialGradient(mx, my, 0, mx, my, w * .62); v.addColorStop(0, misch(farbe, '#fffbe6', .72)); v.addColorStop(.55, misch(farbe, '#fff0b8', .28)); v.addColorStop(1, farbe);
                c.shadowColor = farbe; c.shadowBlur = h * this.stufe * this.masse; c.fillStyle = v; c.fill(p);
            } else { c.fillStyle = this._farbe(o.tag || misch(farbe, '#fff3d6', .3), g.b, o); c.fill(p); c.clip(p); c.lineWidth = 2.4; c.translate(1, 1.4); c.strokeStyle = 'rgba(30,10,50,.30)'; c.stroke(p); }
            c.restore(); return this;
        }
        /** window: form 'recht' 'bogen' 'spitz' 'rund', x = middle, y = bottom. o: licht (colour), rahmen (colour), sprossen (1 = cross, 0 = none), laden (shutters, colour), sims (sill, false = none), r */
        fenster(x, y, b, h, o) {
            o = o || {}; const form = o.form || 'recht', r = o.rahmen || '#6b4630', p = (d) => form === 'bogen' ? F.bogen(x, y + d, b + d * 2, h + d * 2) : form === 'spitz' ? F.spitz(x, y + d, b + d * 2, h + d * 2) : form === 'rund' ? F.oval(x, y - h / 2, b / 2 + d, h / 2 + d) : F.rund(x - b / 2 - d, y - h - d, b + d * 2, h + d * 2, 2);
            if (o.laden) { for (const s of [-1, 1]) { this.teil(F.rund(x + s * (b * .5 + b * .24 + 3) - b * .23, y - h - 2, b * .46, h + 4, 2), o.laden, { kante: 1.2, schatten: 3, muster: 'bretter', mg: 6 }); } }
            this.teil(p(4), r, { kante: 1.2, schatten: 3 });
            this.leuchte(p(0), o.licht || '#ffbf4d', { tag: o.tag || ['#33456b', '#6d86a3'], r: o.r == null ? 70 + b * 1.7 : o.r, flacker: .12, weich: 6 });
            const c = o.sprossen == null ? 1 : o.sprossen;
            if (c) { this.linie(`M${x} ${y - h + (form === 'spitz' ? 3 : 0)}V${y}M${x - b / 2} ${y - h * .52}H${x + b / 2}` + (c > 1 ? `M${x - b / 4} ${y - h * .85}V${y}M${x + b / 4} ${y - h * .85}V${y}` : ''), r, Math.max(2, b * .07), { ende: 'butt' }); }
            this.druck(F.viel(x - b * .38, y - h * .18, x - b * .02, y - h * .82, x + b * .12, y - h * .82, x - b * .24, y - h * .18), '#ffffff', { a: .16 });
            if (o.sims !== false && form !== 'rund') { this.teil(F.rund(x - b / 2 - 8, y + 2, b + 16, 6, 2), hell(r, .25), { kante: 1, schatten: 3 }); }
            return this;
        }
        /** letters painted on a sign (font Almendra), x = middle, y = baseline */
        text(t, x, y, gr, farbe, o) {
            o = o || {}; const w = t.length * gr * .62; this._weite([x - w / 2, y - gr, x + w / 2, y + gr * .3], 2); const c = this.c; if (!c) { return this; }
            c.save(); if (this.nacht) { c.globalCompositeOperation = 'destination-out'; } c.font = '700 ' + gr + 'px Almendra, Georgia, serif'; c.textAlign = 'center'; c.fillStyle = farbe || TINTE; if (o.bogen) { c.translate(x, y); c.rotate(o.bogen); c.fillText(t, 0, 0); } else { c.fillText(t, x, y); } c.restore(); return this;
        }
        /** one big letter cut out of card (title) */
        wort(t, gr, farbe) {
            this._weite([-gr * .5, -gr * .85, gr * .5, gr * .28], 8); const c = this.c; if (!c) { return this; } c.save(); c.font = '700 ' + gr + 'px Almendra, Georgia, serif'; c.textAlign = 'center'; c.lineJoin = 'round';
            if (this.nacht) { c.globalCompositeOperation = 'destination-out'; c.lineWidth = 10; c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); return this; }
            const px = this.stufe * this.masse; c.shadowColor = 'rgba(22,8,38,.5)'; c.shadowBlur = 9 * px; c.shadowOffsetX = 4 * px; c.shadowOffsetY = 7 * px; c.lineWidth = 11; c.strokeStyle = SCHNITT; c.save(); c.translate(1, 1.8); c.strokeText(t, 0, 0); c.restore(); c.shadowColor = 'transparent'; c.strokeStyle = KARTON; c.strokeText(t, 0, 0);
            const g = c.createLinearGradient(0, -gr * .7, 0, gr * .15); g.addColorStop(0, hell(farbe, .28)); g.addColorStop(1, dunkel(farbe, .2)); c.fillStyle = g; c.fillText(t, 0, 0); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,248,222,.5)'; c.strokeText(t, .3, .6); c.restore(); return this;
        }
        /** paint another registered picture into this one */
        bild(name, x, y, s, dreh, spiegel) { const m = WW.bilder[WW.finde(name, this.v)]; return this.g(x, y, dreh || 0, (spiegel ? -1 : 1) * (s || 1), k => m.male(k, m.o), s || 1); }
        /** eyes for things and animals. o: r pupil size share, iris, blick [dx, dy] -1..1, lid 0..1 closed */
        auge(x, y, r, o) {
            o = o || {}; const bl = o.blick || [.25, .1];
            if (o.zu) { return this.linie(`M${x - r} ${y}Q${x} ${y + r * .9} ${x + r} ${y}`, TINTE, Math.max(1.4, r * .35)); }
            this.druck(F.oval(x, y, r, r * 1.12), o.weiss || '#fffaf0'); this.linie(F.oval(x, y, r, r * 1.12), TINTE, Math.max(.8, r * .13), { a: .75 });
            const px = x + bl[0] * r * .4, py = y + bl[1] * r * .4; if (o.iris) { this.druck(F.kreis(px, py, r * .66), o.iris); }
            this.druck(o.schlitz ? F.oval(px, py, r * .2, r * .62) : F.kreis(px, py, r * (o.pupille || .5)), '#1b1026'); this.druck(F.kreis(px + r * .2, py - r * .24, r * .17), '#ffffff');
            if (o.lid) { this.druck(`M${x - r * 1.05} ${y - r * 1.15}h${r * 2.1}V${y - r * 1.15 + r * 2.2 * o.lid}q${-r * 1.05} ${r * .35} ${-r * 2.1} 0Z`, o.lidfarbe || '#caa'); }
            return this;
        }
    }
    WW.Stift = Stift;

    // ---------- the picture register ----------
    // Names belong to the world that registers them (WW.vorsilbe = 'hexenmarkt:' while its bilder() runs), so worlds never collide.
    WW.bilder = WW.bilder || {}; WW.vorsilbe = '';
    /** register a picture. male(k, o) paints it; o = free options handed through */
    WW.bild = function (name, male, o) { const n = WW.vorsilbe + name; WW.bilder[n] = { name: n, male, o, v: WW.vorsilbe, mass: null }; return n; };
    /** look a picture up: first in the world v ('' = shared), then among the shared ones; returns the full name */
    WW.finde = function (name, v) { if (WW.bilder[name]) { return v && WW.bilder[v + name] ? v + name : name; } if (v && WW.bilder[v + name]) { return v + name; } throw new Error('Bild fehlt: ' + (v || '') + name); };
    WW.masse = function (name) {              // { b: [x0, y0, x1, y1], lichter, leuchtet }
        const e = WW.bilder[name]; if (!e) { throw new Error('Bild fehlt: ' + name); }
        if (!e.mass) { const k = new Stift(null, 1, false, name, e.v); try { e.male(k, e.o); } catch (f) { f.message = 'Bild ' + name + ': ' + f.message; throw f; } const b = (e.o && e.o.rahmen) || k.b; if (b[0] > b[2]) { b[0] = b[1] = -1; b[2] = b[3] = 1; } e.mass = { b: [Math.floor(b[0]) - 1, Math.floor(b[1]) - 1, Math.ceil(b[2]) + 1, Math.ceil(b[3]) + 1], lichter: k.lichter, leuchtet: !!k.leuchtet }; }
        return e.mass;
    };
    /** paint onto a context; x, y (pixels) = where the upper left corner of the picture goes */
    WW.maleBild = function (ctx, name, stufe, nacht, x, y) {
        const e = WW.bilder[name], m = WW.masse(name), k = new Stift(ctx, stufe, nacht, name, e.v);
        ctx.save(); ctx.setTransform(stufe, 0, 0, stufe, (x || 0) - m.b[0] * stufe, (y || 0) - m.b[1] * stufe); e.male(k, e.o); ctx.restore(); return k;
    };
    /** job of the painter: one sheet with several pictures. { teile: [{ n name, nacht, x, y, b, h (pixels) }], b, h, stufe, maske } -> { bild, maske } */
    WW.maleAuftrag = function (j) {
        const c = new OffscreenCanvas(j.b, j.h), x = c.getContext('2d');
        for (const t of j.teile) { x.save(); x.beginPath(); x.rect(t.x, t.y, t.b, t.h); x.clip(); WW.maleBild(x, t.n, j.stufe, t.nacht, t.x, t.y); x.restore(); }
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(koerner().faser, 'repeat');
        for (const t of j.teile) { if (!t.nacht) { x.fillRect(t.x, t.y, t.b, t.h); } }
        let maske = null;
        if (j.maske) {                          // where can it be touched: coarse grid of the first picture, 1 = card, 0 = air
            const t = j.teile[0], mb = Math.max(1, Math.round(t.b / j.stufe / 6)), mh = Math.max(1, Math.round(t.h / j.stufe / 6)), k = new OffscreenCanvas(mb, mh), y = k.getContext('2d', { willReadFrequently: true });
            y.imageSmoothingQuality = 'medium'; y.drawImage(c, t.x, t.y, t.b, t.h, 0, 0, mb, mh); const d = y.getImageData(0, 0, mb, mh).data, m = new Uint8Array(mb * mh); for (let i = 0; i < m.length; i++) { m[i] = d[i * 4 + 3] > 118 ? 1 : 0; } maske = { b: mb, h: mh, m };
        }
        return { bild: c, maske };
    };
    // worlds register themselves here: page and painter load the same file; the painter only uses bilder()
    WW.welten = WW.welten || {};
    WW.welt = function (id, def) { def.id = id; WW.welten[id] = def; return def; };
    WW.bereite = function (id) { const d = WW.welten[id]; if (d.bereit) { return; } WW.vorsilbe = id + ':'; try { if (d.bilder) { d.bilder(); } } finally { WW.vorsilbe = ''; } d.bereit = true; };
})();
