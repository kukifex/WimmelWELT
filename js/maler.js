/* WimmelWELT - maler.js: keeps the painted sheets (textures) in the sizes that are needed right now.
   A "Tafel" = one sheet for one thing (day + glowing night picture) or one figure (all its parts). It exists in up to five sizes:
   steps -2 .. 2 = 1/4 .. 4 times the pixels of normal zoom. Asked for, painted by the workers, handed over as texture, thrown away when
   the memory limit is reached and nobody has looked at it for the longest time. */
(function () {
    'use strict';
    const WW = window.WW, P = window.PIXI, M = WW.maler = { tafeln: new Map(), bytes: 0, spitze: 0, grenze: 230e6, dichte: 2, gemalt: 0, offen: 0 };
    let arbeiter = [], ohne = false, reihe = [], nr = 0; const unterwegs = new Map();
    const RAND = 2, MAX = 2048;

    // How does this browser hand a half transparent picture to the graphics card? Expected: as painted (premultiplied, 128). Some Safari versions differed.
    function probe() {
        try {
            const c = new OffscreenCanvas(4, 4), x = c.getContext('2d'); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 0, 4, 4); const b = c.transferToImageBitmap(), gl = M.renderer.gl, t = gl.createTexture(), f = gl.createFramebuffer(), p = new Uint8Array(4), alt = [gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL), gl.getParameter(gl.TEXTURE_BINDING_2D), gl.getParameter(gl.FRAMEBUFFER_BINDING)];
            gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
            // Pixi remembers these switches and does not ask again: leave everything as it was, otherwise all soft lights get hard edges (seen live 2026-12-25)
            gl.bindFramebuffer(gl.FRAMEBUFFER, alt[2]); gl.deleteFramebuffer(f); gl.bindTexture(gl.TEXTURE_2D, alt[1]); gl.deleteTexture(t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, alt[0]); M.probe = [...p]; if (p[0] > 200) { return 'premultiply-alpha-on-upload'; } if (p[0] < 90) { ohne = true; }
        } catch (e) { M.probe = String(e); } return 'premultiplied-alpha';
    }
    M.probiere = probe;
    M.los = function () {
        M.dichte = M.dichte || 1; M.alpha = probe();
        if (ohne || WW.frage.get('ohne') === 'worker') { ohne = true; return; }
        try {
            const n = Math.min(2, Math.max(1, (navigator.hardwareConcurrency || 4) - 1));
            for (let i = 0; i < n; i++) { const w = new Worker('js/maler-arbeiter.js'); w.last = 0; w.onmessage = ev => fertig(ev.data, w); w.onerror = e => { WW.fehler('Maler: ' + (e.message || 'start')); ohne = true; arbeiter = []; for (const j of unterwegs.values()) { reihe.push(j); } unterwegs.clear(); }; arbeiter.push(w); }
        } catch (e) { ohne = true; arbeiter = []; }
    };
    M.lade = welt => { for (const w of arbeiter) { w.postMessage({ lade: welt }); } };

    class Tafel {
        constructor(id, namen) {            // namen: full picture names; things that glow get a night picture too
            this.id = id; this.teile = []; this.stufen = {}; this.maske = null; this.version = 0; this.benutzt = 0; this.frames = {};
            for (const n of namen) { const m = WW.masse(n), b = { n, b: m.b[2] - m.b[0], h: m.b[3] - m.b[1], x0: m.b[0], y0: m.b[1] }; this.teile.push(Object.assign({ nacht: false }, b)); if (m.leuchtet) { this.teile.push(Object.assign({ nacht: true }, b)); } }
        }
        lage(st) {                          // where everything sits on the sheet at step st
            const l = this.stufen[st]; if (l) { return l; }
            let px = M.dichte * Math.pow(2, st), r;
            for (; ;) { r = this.packe(px); if (r.b <= MAX && r.h <= MAX) { break; } px *= .8; }
            return this.stufen[st] = Object.assign(r, { st, px, da: false, dran: false, tex: null, bytes: r.b * r.h * 4 });
        }
        packe(px) {
            const t = this.teile.map((e, i) => ({ i, b: Math.ceil(e.b * px) + RAND, h: Math.ceil(e.h * px) + RAND })).sort((a, b) => b.h - a.h); let fl = 0, br = 0; for (const e of t) { fl += e.b * e.h; br = Math.max(br, e.b); }
            const w = Math.max(br, Math.min(MAX, Math.ceil(Math.sqrt(fl) * 1.12))), ort = []; let x = 0, y = 0, z = 0, B = 0; for (const e of t) { if (x + e.b > w) { x = 0; y += z; z = 0; } ort[e.i] = [x, y, e.b - RAND, e.h - RAND]; x += e.b; z = Math.max(z, e.h); B = Math.max(B, x); } return { b: B, h: y + z, ort };
        }
        /** best sheet for the wanted density (pixels per unit); asks for a better one. vorrang: smaller = sooner */
        hol(dichte, vorrang, nurDa) {
            let st = Math.ceil(Math.log2(dichte / M.dichte / 1.32)); st = st < -2 ? -2 : st > 2 ? 2 : st; this.benutzt = M.zeit;
            const l = this.stufen[st]; if (l && l.da) { l.benutzt = M.zeit; return l; }
            if (!nurDa) { this.bestelle(st, vorrang); }
            for (const d of [1, -1, 2, -2, 3, -3, 4, -4]) { const e = this.stufen[st + d]; if (e && e.da) { e.benutzt = M.zeit; return e; } }
            return null;
        }
        bestelle(st, vorrang) { const l = this.lage(st); l.vorrang = vorrang == null ? 5 : vorrang; l.benutzt = M.zeit; if (l.da || l.dran) { return l; } l.dran = true; l.t = this; reihe.push(l); M.offen++; return l; }
        wegDamit(st) { const l = this.stufen[st]; if (l && l.da) { l.da = false; M.bytes -= l.bytes; for (const t of l.tex) { t.destroy(false); } l.quelle.destroy(); l.tex = null; l.quelle = null; this.version++; } }
        weg() { for (const st in this.stufen) { this.wegDamit(st); this.stufen[st].tot = true; } this.stufen = {}; this.tot = true; }
    }
    M.tafel = function (id, namen) { let t = M.tafeln.get(id); if (!t) { t = new Tafel(id, namen); M.tafeln.set(id, t); } return t; };
    /** drop everything whose id does not start with one of the given prefixes */
    M.vergiss = function (behalte) { for (const [id, t] of M.tafeln) { if (!behalte.some(b => id.startsWith(b))) { t.weg(); M.tafeln.delete(id); } } reihe = reihe.filter(l => { if (l.tot) { M.offen--; return false; } return true; }); };

    function auftrag(l) { return { id: ++nr, b: l.b, h: l.h, stufe: l.px, maske: !l.t.maske, teile: l.t.teile.map((e, i) => ({ n: e.n, nacht: e.nacht, x: l.ort[i][0], y: l.ort[i][1], b: l.ort[i][2], h: l.ort[i][3] })) }; }
    function fertig(d, w) {
        if (w) { w.last--; } if (!d.id) { WW.fehler(d.fehler); return; }
        const l = unterwegs.get(d.id); unterwegs.delete(d.id); M.offen--; if (!l) { if (d.bild && d.bild.close) { d.bild.close(); } return; } l.dran = false;
        if (d.fehler) { if (w && !M.gemalt) { ohne = true; arbeiter = []; l.dran = true; M.offen++; reihe.push(l); if (window.console) { console.warn('Maler im Hintergrund geht nicht: ' + d.fehler); } return; } WW.fehler(d.fehler); l.kaputt = true; return; } if (l.tot || l.t.tot) { if (d.bild.close) { d.bild.close(); } return; }
        if (d.maske) { l.t.maske = d.maske; }
        const q = new P.ImageSource({ resource: d.bild, alphaMode: M.alpha, scaleMode: 'linear', autoGarbageCollect: false }); if (M.renderer) { M.renderer.texture.initSource(q); if (d.bild.close && WW.frage.get('behalte') !== '1') { d.bild.close(); } }
        l.quelle = q; l.tex = l.ort.map(o => new P.Texture({ source: q, frame: new P.Rectangle(o[0], o[1], o[2], o[3]) })); l.da = true; l.t.version++; M.bytes += l.bytes; M.gemalt++; M.spitze = Math.max(M.spitze, M.bytes);
    }
    M.zeit = 0;
    /** once per frame: hand out work, throw away the oldest */
    M.schritt = function (budgetMs) {
        M.zeit++;
        if (reihe.length) {
            const naechster = () => { let b = -1, w = 1e9; for (let i = 0; i < reihe.length; i++) { const v = reihe[i].vorrang + (M.zeit - reihe[i].benutzt > 90 ? 20 : 0); if (v < w) { w = v; b = i; } } const l = reihe[b]; reihe[b] = reihe[reihe.length - 1]; reihe.pop(); return l; };
            if (ohne) { const t0 = performance.now(); while (reihe.length && performance.now() - t0 < (budgetMs || 7)) { const l = naechster(); if (l.tot) { M.offen--; continue; } const j = auftrag(l); unterwegs.set(j.id, l); let r; try { r = WW.maleAuftrag(j); fertig({ id: j.id, bild: r.bild, maske: r.maske }); } catch (e) { fertig({ id: j.id, fehler: String(e.stack || e) }); } } }
            else { for (const w of arbeiter) { while (w.last < (WW.buehne && WW.buehne.laedt ? 8 : 3) && reihe.length) { const l = naechster(); if (l.tot) { M.offen--; continue; } const j = auftrag(l); unterwegs.set(j.id, l); w.last++; w.postMessage(j); } } }
        }
        if (M.bytes > M.grenze && M.zeit % 10 === 0) {
            const alle = []; for (const t of M.tafeln.values()) { for (const st in t.stufen) { const l = t.stufen[st]; if (l.da && +st > -2 && M.zeit - l.benutzt > 30) { alle.push([l.benutzt, t, st]); } } }
            alle.sort((a, b) => a[0] - b[0]); for (const [, t, st] of alle) { if (M.bytes < M.grenze * .85) { break; } t.wegDamit(st); }
        }
    };
    /** the graphics card lost everything (tablet woke up): paint again */
    M.allesNeu = function () { for (const t of M.tafeln.values()) { for (const st in t.stufen) { const l = t.stufen[st]; if (l.da) { l.da = false; l.tex = null; l.quelle = null; } } t.version++; } M.bytes = 0; };
})();
