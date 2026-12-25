/* WimmelWELT - buehne.js: the stage. PixiJS (WebGL), cardboard layers with depth, camera, light, particles, quality control.
   Depth: a layer with factor f is drawn at zoom * f around the middle of the screen, so what stands in the middle always fits together and
   everything else shifts while scrolling, like in a real paper theatre.
   Light: a small light map (ambient colour + warm circles) is painted first; the batch shader multiplies every picture with it. Pictures that
   glow ignore it. The free number "roundPixels" of a sprite carries: bit 0 = glows, bits 1-8 = haze of its layer. */
(function () {
    'use strict';
    const WW = window.WW, P = window.PIXI, M = WW.maler, { rgb } = WW.farbe;
    const S = WW.buehne = { kamera: { x: 0, y: 0, z: 1, zx: 0, zy: 0, zz: 1, vx: 0, vy: 0 }, ebenen: [], nachtWert: 0, nachtZiel: 0, zeit: 0, dt: 0, sicht: { b: 1, h: 1 }, zaehler: {} };
    const LICHTTEIL = 5;                     // the light map has 1/5 of the screen size (css pixels)

    // ---------- shader: batch + light map ----------
    let uni = null;
    function lichtShader(renderer) {
        const n = Math.min(15, renderer.limits.maxBatchableTextures); renderer.limits.maxBatchableTextures = n;
        const textur = { name: 'texture-batch-bit', vertex: { header: 'in vec2 aTextureIdAndRound; out float vTextureId; out float vArt;', main: 'vTextureId = aTextureIdAndRound.y; vArt = aTextureIdAndRound.x;' },
            fragment: { header: `in float vTextureId; in float vArt; uniform sampler2D uTextures[${n}]; uniform sampler2D uLicht; uniform vec4 uSchirm; uniform vec4 uDunst;`,
                main: Array.from({ length: n }, (_, i) => (i ? 'else ' : '') + (i < n - 1 ? `if (vTextureId < ${i}.5) ` : '') + `{ outColor = texture(uTextures[${i}], vUV); }`).join('\n'),
                end: `if (uSchirm.w > 0.5) { float art = floor(vArt + 0.5); float selbst = mod(art, 2.0); if (selbst < 0.5) { float d = floor(art / 2.0) / 255.0; vec3 l = texture(uLicht, vec2(gl_FragCoord.x * uSchirm.x, uSchirm.z + gl_FragCoord.y * uSchirm.y)).rgb * 2.0; l = 1.45 * (1.0 - exp(-l * 1.1)); vec3 f = finalColor.rgb * l; f = max(vec3(0.0), mix(vec3(dot(f, vec3(0.3, 0.59, 0.11))), f, 1.2)); finalColor.rgb = mix(f, uDunst.rgb * finalColor.a, d); } }` } };
        const gl = P.compileHighShaderGlProgram({ name: 'papier', bits: [P.colorBitGl, textur] });
        uni = new P.UniformGroup({ uLicht: { value: 15, type: 'i32' }, uSchirm: { value: new Float32Array([1, 1, 0, 0]), type: 'vec4<f32>' }, uDunst: { value: new Float32Array([.5, .5, .6, 1]), type: 'vec4<f32>' } });
        const shader = new P.Shader({ glProgram: gl, resources: { batchSamplers: P.getBatchSamplersUniformGroup(n), licht: uni } }); shader.maxTextures = n;
        const alt = P.DefaultBatcher.prototype; alt._updateMaxTextures = function () { this.shader = shader; };
        const pack = P.Batcher.prototype.begin; P.DefaultBatcher.prototype.begin = function () { this.shader = shader; return pack.call(this); };
    }

    // ---------- small textures ----------
    const T = {};
    function scheibe(gr, stops) { const c = document.createElement('canvas'); c.width = c.height = gr; const x = c.getContext('2d'), g = x.createRadialGradient(gr / 2, gr / 2, 0, gr / 2, gr / 2, gr / 2); for (const [p, a] of stops) { g.addColorStop(p, `rgba(255,255,255,${a})`); } x.fillStyle = g; x.fillRect(0, 0, gr, gr); return P.Texture.from(c); }
    function texturen() {
        T.licht = scheibe(128, [[0, 1], [.18, .82], [.4, .42], [.68, .13], [1, 0]]); T.schein = scheibe(128, [[0, .95], [.1, .5], [.3, .17], [.62, .045], [1, 0]]);
        const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), r = WW.zufall('nebel'); for (let i = 0; i < 46; i++) { const u = r.von(40, 216), v = r.von(40, 88), q = r.von(16, 38) * (1 - Math.abs(u - 128) / 210), g = x.createRadialGradient(u, v, 0, u, v, q); g.addColorStop(0, 'rgba(255,255,255,.11)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(u - q, v - q, q * 2, q * 2); } T.nebel = P.Texture.from(c);
        const d = document.createElement('canvas'); d.width = d.height = 256; const y = d.getContext('2d'), g = y.createRadialGradient(128, 128, 92, 128, 128, 182); g.addColorStop(0, 'rgba(22,8,34,0)'); g.addColorStop(1, 'rgba(22,8,34,.62)'); y.fillStyle = g; y.fillRect(0, 0, 256, 256); T.rand = P.Texture.from(d);
        const e = document.createElement('canvas'); e.width = 4; e.height = 256; S.himmelbild = e; T.himmel = P.Texture.from(e);
    }

    S.los = async function (canvas) {
        const w = window.innerWidth, h = window.innerHeight, q = WW.frage, dpr = Math.min(2, window.devicePixelRatio || 1); S.dprMax = q.get('dpr') ? +q.get('dpr') : dpr; S.dpr = S.dprMax;
        if (WW.einst.qualitaet === 'spar') { S.dpr = Math.min(S.dpr, 1.25); }
        const app = S.app = new P.Application();
        await app.init({ canvas, width: w, height: h, resolution: S.dpr, autoDensity: true, antialias: false, background: '#1c1430', preference: 'webgl', autoStart: false, sharedTicker: false, powerPreference: 'high-performance', eventMode: 'none', preserveDrawingBuffer: WW.test || q.get('warte') === '1' });
        S.renderer = app.renderer; M.renderer = app.renderer; M.dichte = Math.min(S.dpr, 1.7); M.grenze = (WW.einst.qualitaet === 'spar' ? 130e6 : 230e6);
        lichtShader(app.renderer); texturen(); if (app.renderer.gc) { app.renderer.gc.enabled = false; } if (app.renderer.textureGC) { app.renderer.textureGC.active = false; }
        S.himmel = new P.Sprite(T.himmel); S.himmel._roundPixels = 1; S.welt = new P.Container(); S.ueber = new P.Container(); S.rand = new P.Sprite(T.rand); S.rand._roundPixels = 1; S.deckel = new P.Container();
        app.stage.addChild(S.himmel, S.welt, S.ueber, S.rand, S.deckel);
        S.lichtBuehne = new P.Container(); S.lichtTex = P.RenderTexture.create({ width: Math.ceil(w / LICHTTEIL), height: Math.ceil(h / LICHTTEIL), resolution: 1 }); S.lampen = []; S.hoefe = [];
        canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { M.allesNeu(); });
        window.addEventListener('resize', S.groesse); S.groesse();
    };
    S.groesse = function () {
        const w = Math.max(320, window.innerWidth), h = Math.max(240, window.innerHeight); S.app.renderer.resize(w, h, S.dpr); S.sicht.b = w; S.sicht.h = h; S.lichtTex.resize(Math.ceil(w / LICHTTEIL), Math.ceil(h / LICHTTEIL));
        S.himmel.setSize(w, h); S.rand.setSize(w * 1.02, h * 1.02); S.rand.position.set(-w * .01, -h * .01); S.grundzoom = WW.klemm(Math.min(w / 1194, h / 834) * 1, .5, 1.6); S.frisch = true; WW.melde('groesse');
    };

    // ---------- layers ----------
    S.leeren = function () { for (const e of S.ebenen) { e.c.destroy({ children: true }); } S.ebenen = []; S.nach = {}; S.lampenListe = []; for (const t of S.teilchen) { t.an = false; } S.teilchen.length = 0; S.frei = []; S.ueber.removeChildren(); S.hoefe.length = 0; };
    S.nach = {}; S.lampenListe = []; S.teilchen = []; S.frei = [];
    /** name, f depth factor (1 = main plane), dunst 0..1 haze */
    S.ebene = function (name, f, dunst) { const e = { name, f, dunst: dunst || 0, art: Math.round((dunst || 0) * 255) * 2, c: new P.Container({ isRenderGroup: true, sortableChildren: true }), dinge: [], x: 0, y: 0, k: 1 }; S.ebenen.push(e); S.ebenen.sort((a, b) => a.f - b.f); S.nach[name] = e; S.welt.removeChildren(); for (const a of S.ebenen) { S.welt.addChild(a.c); } return e; };
    S.zuSchirm = (e, x, y) => [x * e.k + e.x, y * e.k + e.y]; S.zuWelt = (e, x, y) => [(x - e.x) / e.k, (y - e.y) / e.k];
    /** light source in a layer. { x, y, r, farbe (css), flacker, ebene, staerke, tag (share of its power by day), an } */
    S.lampe = function (l) { const c = rgb(l.farbe); l.tint = (c[0] << 16) | (c[1] << 8) | c[2]; l.phase = Math.random() * 9; l.staerke = l.staerke == null ? 1 : l.staerke; l.an = l.an !== false; S.lampenListe.push(l); return l; };
    S.lampeWeg = l => { const i = S.lampenListe.indexOf(l); if (i >= 0) { S.lampenListe.splice(i, 1); } };

    // ---------- camera ----------
    const K = S.kamera;
    S.grenzen = { b: 1000, h: 1000, zmin: .5, zmax: 3.6 };
    S.klemme = function () {
        const g = S.grenzen, s = S.sicht, zmin = Math.max(g.zmin * S.grundzoom, s.h / g.h, s.b / g.b); S.zmin = zmin; S.zmax = g.zmax * S.grundzoom; K.zz = WW.klemm(K.zz, zmin, S.zmax);
        const hb = s.b / 2 / K.zz, hh = s.h / 2 / K.zz; K.zx = g.b <= hb * 2 ? g.b / 2 : WW.klemm(K.zx, hb, g.b - hb); K.zy = g.h <= hh * 2 ? g.h / 2 : WW.klemm(K.zy, hh, g.h - hh);
    };
    S.springe = (x, y, z) => { K.zx = x; K.zy = y; if (z) { K.zz = z * S.grundzoom; } K.vx = K.vy = 0; S.klemme(); K.x = K.zx; K.y = K.zy; K.z = K.zz; S.frisch = true; };
    S.fahre = (x, y, z) => { K.zx = x; K.zy = y; if (z) { K.zz = z * S.grundzoom; } K.vx = K.vy = 0; S.klemme(); S.fahrt = 1; };
    function kamera(dt) {
        if (K.vx || K.vy) { K.zx += K.vx * dt; K.zy += K.vy * dt; const b = Math.exp(-dt * 3.4); K.vx *= b; K.vy *= b; if (Math.abs(K.vx) + Math.abs(K.vy) < 6) { K.vx = K.vy = 0; } }
        S.klemme(); const a = 1 - Math.exp(-dt * (S.fahrt ? 3.2 : 16)); if (S.fahrt && Math.hypot(K.zx - K.x, K.zy - K.y) < 3 && Math.abs(K.zz - K.z) < .01) { S.fahrt = 0; }
        K.x += (K.zx - K.x) * a; K.y += (K.zy - K.y) * a; K.z += (K.zz - K.z) * a;
        const s = S.sicht, wx = Math.sin(S.zeit * .23) * 5 / K.z, wy = Math.sin(S.zeit * .31 + 1) * 3 / K.z;      // the hand that holds the book is never quite still
        for (const e of S.ebenen) { e.k = K.z * e.f; const t = (e.f - 1) * 1.6; e.x = s.b / 2 - (K.x + wx * t) * e.k; e.y = s.h / 2 - (K.y + wy * t) * e.k + (e.dy || 0) * K.z; e.c.position.set(e.x, e.y); e.c.scale.set(e.k); e.links = -e.x / e.k; e.rechts = (s.b - e.x) / e.k; e.oben = -e.y / e.k; e.unten = (s.h - e.y) / e.k; }
    }

    // ---------- light ----------
    /* Pixi hands the uniforms of a batch shader to the graphics card only at its very first use (GlBatchAdaptor._didUploadHash). Ours change with every
       pass (light map on / off, screen size, haze), so the note "already handed over" is torn up each time. */
    const melde_ = () => { uni.update(); const a = S.renderer.renderPipes.batch && S.renderer.renderPipes.batch._adaptor; if (a) { a._didUploadHash = {}; } };
    const farbmisch = (a, b, t) => { const x = rgb(a), y = rgb(b); return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; };
    S.stimmung = { licht: ['#fff2dc', '#4a4f96'], dunst: ['#b9cfe0', '#2c3566'], himmel: [['#6fa9c9', '#bfe0dc', '#fbe3b8'], ['#0e1238', '#2a2d6b', '#6a4a86']], kraft: 1 };
    let himmelStand = '';
    function licht(dt) {
        if (S.nachtWert !== S.nachtZiel) { const d = dt / 2.6; S.nachtWert = S.nachtZiel > S.nachtWert ? Math.min(S.nachtZiel, S.nachtWert + d) : Math.max(S.nachtZiel, S.nachtWert - d); }
        const n = WW.weich(S.nachtWert), m = S.stimmung, a = farbmisch(m.licht[0], m.licht[1], n), d = farbmisch(m.dunst[0], m.dunst[1], n); S.n = n;
        const hs = n.toFixed(2) + m.himmel[0][0]; if (hs !== himmelStand) { himmelStand = hs; const c = S.himmelbild, x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); for (let i = 0; i < 3; i++) { const f = farbmisch(m.himmel[0][i], m.himmel[1][i], n); g.addColorStop(i / 2, `rgb(${f.map(Math.round)})`); } x.fillStyle = g; x.fillRect(0, 0, 4, 256); T.himmel.source.update(); }
        const w = S.sicht.b, h = S.sicht.h, wahl = S.lichtwahl = S.lichtwahl || []; let i = 0, j = 0; wahl.length = 0;
        for (const l of S.lampenListe) {
            if (!l.an || !l.ebene || (l.ding && !l.ding.zeigt)) { continue; } const kraft = l.staerke * (l.tag == null ? .16 : l.tag) * (1 - n) + l.staerke * n; if (kraft < .02) { continue; }
            const e = l.ebene, r = l.r * e.k; if (r < 9) { continue; } const x = (l.wx ? l.wx(l) : l.x) * e.k + e.x, y = (l.wy ? l.wy(l) : l.y) * e.k + e.y; if (x < -r || x > w + r || y < -r || y > h + r) { continue; } l.sx = x; l.sy = y; l.sr = r; l.kr = kraft; wahl.push(l);
        }
        if (wahl.length > 150) { wahl.sort((a, b) => b.sr * b.kr - a.sr * a.kr); wahl.length = 150; }        // many lamps in the overview: the big ones matter
        for (const l of wahl) {
            const { sx: x, sy: y, sr: r, kr: kraft } = l, fl = 1 - (l.flacker || 0) * .32 * (.5 + .5 * Math.sin(S.zeit * 7.3 + l.phase * 5) * Math.sin(S.zeit * 4.1 + l.phase));
            let s = S.lampen[i]; if (!s) { s = S.lampen[i] = new P.Sprite(T.licht); s.anchor.set(.5); s.blendMode = 'add'; S.lichtBuehne.addChild(s); } i++; s.visible = true; s.position.set(x / LICHTTEIL, y / LICHTTEIL); s.setSize(r * 2 * fl / LICHTTEIL, r * 2 * fl / LICHTTEIL); s.tint = l.tint; s.alpha = Math.min(1, kraft * .34 * fl);
            if (l.hof !== 0 && l.ebene.f > .9 && n > .05 && j < 90) {          /* halos lie over everything: those of far layers would shine through the walls in front */ let q = S.hoefe[j]; if (!q) { q = S.hoefe[j] = new P.Sprite(T.schein); q.anchor.set(.5); q.blendMode = 'add'; q._roundPixels = 1; S.ueber.addChild(q); } j++; q.visible = true; const g = Math.min(r * 1.1, 260 * K.z) * fl; q.position.set(x, y); q.setSize(g, g); q.tint = l.tint; q.alpha = .42 * kraft * n * (l.hof || 1); }
        }
        S.zaehler.lampen = i; for (; i < S.lampen.length; i++) { S.lampen[i].visible = false; } for (; j < S.hoefe.length; j++) { S.hoefe[j].visible = false; }
        const k = .5 * (m.kraft || 1) * (1.16 - .16 * n); uni.uniforms.uDunst[0] = d[0] / 255; uni.uniforms.uDunst[1] = d[1] / 255; uni.uniforms.uDunst[2] = d[2] / 255; S.umgebung = [a[0] / 255 * k, a[1] / 255 * k, a[2] / 255 * k, 1];
        uni.uniforms.uSchirm[3] = 0; melde_(); S.renderer.texture.bind(P.Texture.WHITE.source, 15);      // never read the light map while painting it
        S.renderer.render({ container: S.lichtBuehne, target: S.lichtTex, clearColor: S.umgebung, clear: true });
        const px = w * S.dpr, py = h * S.dpr; uni.uniforms.uSchirm.set([1 / px, -1 / py, 1, S.frageOhneLicht ? 0 : 1]); melde_(); S.renderer.texture.bind(S.lichtTex.source, 15);
        S.rand.alpha = .34 + .4 * n;
    }

    // ---------- particles ----------
    /** x, y in layer e (or null = screen); bild = picture name; o: vx vy (range), g gravity, leben, s [from, to], dreh, glueht, n, streu, modus 'add', farbe */
    S.staeube = function (e, x, y, bild, o) {
        o = o || {}; const n = Math.round((o.n || 1) * (S.sparsam ? .5 : 1)) || 1, voll = WW.bilder[bild] ? bild : WW.finde(bild, o.v), t = M.tafel('t:' + voll, [voll]);
        for (let i = 0; i < n && S.teilchen.length < (S.sparsam ? 160 : 380); i++) {
            const p = S.frei.pop() || { s: new P.Sprite() }, w = Math.random() * 6.283, v = (o.v0 || 0) * (.4 + Math.random() * .8);
            p.t = t; p.e = e; p.x = x + (Math.random() - .5) * (o.streu || 0) * 2; p.y = y + (Math.random() - .5) * (o.streuy == null ? o.streu || 0 : o.streuy) * 2; p.vx = (o.vx || 0) + Math.cos(w) * v; p.vy = (o.vy || 0) + Math.sin(w) * v; p.g = o.g || 0; p.l = 0; p.leben = (o.leben || 1.2) * (.7 + Math.random() * .6); p.s0 = (o.s ? o.s[0] : 1) * (.7 + Math.random() * .6); p.s1 = o.s ? o.s[1] : 1; p.w = o.gerade ? 0 : w; p.vw = (o.dreh || 0) * (Math.random() - .5) * 2; p.wehen = o.wehen || 0; p.warte = (o.verteilt || 0) * Math.random(); p.alpha = o.alpha || 1; p.zieh = o.zieh || 0; p.an = true;
            p.s._roundPixels = o.glueht === false ? (e ? e.art : 0) : 1; p.s.blendMode = o.modus || 'normal'; p.s.tint = o.farbe ? parseInt(o.farbe.slice(1), 16) : 0xffffff; p.s.visible = false; (e ? e.c : S.ueber).addChild(p.s); p.s.zIndex = o.z == null ? 99999 : o.z; p.nr = o.glueht !== false && t.teile[1] ? 1 : 0; S.teilchen.push(p);
        }
    };
    function staub(dt) {
        const L = S.teilchen; for (let i = L.length - 1; i >= 0; i--) {
            const p = L[i]; if (p.warte > 0) { p.warte -= dt; continue; } p.l += dt; const q = p.l / p.leben;
            if (q >= 1 || !p.an) { if (p.s.parent) { p.s.parent.removeChild(p.s); } S.frei.push(p); L[i] = L[L.length - 1]; L.pop(); continue; }
            const br = p.zieh ? Math.exp(-p.zieh * dt) : 1; p.vx *= br; p.vy = p.vy * br + p.g * dt; p.x += (p.vx + Math.sin(p.l * 3 + p.w) * p.wehen) * dt; p.y += p.vy * dt; p.w += p.vw * dt;
            const k = p.e ? p.e.k : 1, l = p.t.hol(k * S.dpr * p.s0, 2); if (!l) { continue; } const e = p.t.teile[p.nr], s = p.s0 * (1 + (p.s1 - 1) * q); if (p.s.texture !== l.tex[p.nr]) { p.s.texture = l.tex[p.nr]; }
            p.s.pivot.set(-e.x0 * l.px, -e.y0 * l.px); p.s.scale.set(s / l.px); p.s.position.set(p.x, p.y); p.s.rotation = p.w; p.s.alpha = p.alpha * Math.min(1, q * 8) * Math.min(1, (1 - q) * 3); p.s.visible = true;
        }
    }

    // ---------- quality: measured picture time decides about resolution, particles and shadows of light ----------
    const zeiten = []; let still = 0; S.stufe = 0;
    function guete(roh) {
        if (WW.test || WW.einst.qualitaet !== 'auto' || document.hidden || roh > 250 || S.laedt) { return; } zeiten.push(roh); if (zeiten.length < 90) { return; }
        zeiten.sort((a, b) => a - b); const m = zeiten[Math.floor(zeiten.length * .7)]; zeiten.length = 0; if (still > 0) { still--; return; }
        if (m > 21 && S.stufe < 3) { S.stufe++; still = 1; S.setzeStufe(); }
    }
    S.setzeStufe = function () { S.sparsam = S.stufe >= 2 || WW.einst.qualitaet === 'spar'; const f = [1, .8, .66, .55][S.stufe]; const d = Math.max(1, S.dprMax * f); if (Math.abs(d - S.dpr) > .05) { S.dpr = d; S.groesse(); } };

    // ---------- the loop ----------
    let letzte = 0, pause = false; S.schritte = [];
    S.bild = function (t) {
        if (pause) { return; } const roh = letzte ? t - letzte : 16; letzte = t; const dt = Math.min(.05, Math.max(.001, roh / 1000)) * (S.tempo || 1); guete(roh); S.roh = roh;
        S.takt(dt);
    };
    /** one step; blind = calculate only, paint nothing (tests) */
    S.takt = function (dt, blind) {
        S.zeit += dt; S.dt = dt; const t0 = performance.now();
        try { kamera(dt); for (const f of S.schritte) { f(dt); } staub(dt); M.schritt(S.laedt ? 60 : 7); if (!blind) { licht(dt); } else { S.nachtWert = S.nachtZiel; S.n = S.nachtZiel; } S.cpu = performance.now() - t0; if (!blind) { S.app.render(); } S.frisch = false; } catch (e) { WW.fehler(e); }
        S.msBild = performance.now() - t0; S.bilder = (S.bilder || 0) + 1;
    };
    S.lauf = function () {
        // tests and pictures on the server (no graphics card): only calculate here, painting happens on demand - otherwise every page burns several processor cores
        if (WW.test || WW.frage.get('warte') === '1') { setInterval(() => { if (!pause) { S.takt(.04, true); } }, 40); return; }
        const f = t => { S.bild(t); requestAnimationFrame(f); }; requestAnimationFrame(f); };
    S.pause = an => { pause = an; letzte = 0; }; document.addEventListener('visibilitychange', () => S.pause(document.hidden));
    S.T = T;
})();
