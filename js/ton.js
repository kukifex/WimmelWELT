/* WimmelWELT - ton.js: all sound of the game, synthesised (no audio files, no libraries).

   Three parts:
   1. werkstatt()  pure number crunching (samples in, samples out). Runs in a Web Worker built from its own source text,
                   so rendering never costs the game a frame; without a worker it runs in small steps on the page.
   2. THEMEN       the scores of the eight music themes (melodies, chords, layers) as text, plus the arranger noten().
   3. motor(ac)    the Web Audio graph: buses, voices, ambience cross-fade, note scheduler, limiter.

   Use: see WW.ton at the end of the file. an() with the first touch; wishes made before it (music, ambience, volume) are kept. */
(function () {
    'use strict';
    const WW = window.WW = window.WW || {};

    // =====================================================================================================================
    // 1. Workshop: renders every sound. Self-contained, nothing from outside this function may be used in here.
    // =====================================================================================================================
    function werkstatt() {
        const SR = 32000, TAU = Math.PI * 2;
        let r = Math.random;
        function saat(text) {                       // text -> random generator, so a key always renders the same sound
            let h = 2166136261; for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 16777619); }
            let a = h >>> 0;
            return function () { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
        }
        const z = (a, b) => a + (b - a) * r(), zi = (a, b) => Math.floor(z(a, b + 1)), wahl = l => l[Math.floor(r() * l.length)];
        const hz = m => 440 * Math.pow(2, (m - 69) / 12), leer = s => new Float32Array(Math.max(64, Math.ceil(s * SR)));
        const weich = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

        // a parameter is a number, [from, to] (glide), [[x, value], ...] (points, x = 0..1) or a function of x
        function kurve(p) {
            if (typeof p === 'function') { return p; }
            if (!Array.isArray(p)) { return () => p; }
            if (!Array.isArray(p[0])) { p = [[0, p[0]], [1, p[1]]]; }
            const log = p.every(q => q[1] > 0);
            return x => {
                let i = 1; while (i < p.length - 1 && x > p[i][0]) { i++; }
                const a = p[i - 1], b = p[i], q = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0] || 1)));
                return log ? a[1] * Math.pow(b[1] / a[1], q) : a[1] + (b[1] - a[1]) * q;
            };
        }
        function huelle(t, d, a, rr, k) {           // soft attack, soft release, optional exponential decay (k: e-folds over the length)
            let e = weich(t / a) * weich((d - t) / rr);
            return k ? e * Math.exp(-k * t / d) : e;
        }
        function svf(typ) {                         // state variable filter, may be retuned while running
            let i1 = 0, i2 = 0, g = 0, k = 1, a1 = 0, a2 = 0, a3 = 0;
            return {
                f(f, q) { g = Math.tan(Math.PI * Math.min(f, SR * 0.45) / SR); k = 1 / q; a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; },
                x(v0) {
                    const v3 = v0 - i2, v1 = a1 * i1 + a2 * v3, v2 = i2 + a2 * i1 + a3 * v3; i1 = 2 * v1 - i1; i2 = 2 * v2 - i2;
                    return typ === 'lp' ? v2 : typ === 'hp' ? v0 - k * v1 - v2 : v1 * k;
                }
            };
        }
        const blep = (p, dt) => { if (p < dt) { p /= dt; return p + p - p * p - 1; } if (p > 1 - dt) { p = (p - 1) / dt; return p * p + p + p + 1; } return 0; };

        // ---------- drawing tools: each adds something to buffer b at time t ----------
        // tone. o: art sin|tri|saege|eck, a, r, k (envelope), vib [Hz, semitones], fm [ratio, index, decay], trem [Hz, depth]
        function ton(b, t, d, f, g, o = {}) {
            const s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), fk = kurve(f), art = o.art || 'sin';
            const a = o.a || 0.004, rr = o.r || Math.min(0.06, d * 0.4), vp = z(0, TAU);
            let ph = 0, mp = 0, e = 0, de = 0, dt = 0, ix = 0, y;
            for (let i = 0; i < n; i++) {
                if (!(i & 15)) {
                    const x = i / n, tt = i / SR;
                    let ff = fk(x); if (o.vib) { ff *= Math.pow(2, Math.sin(TAU * o.vib[0] * tt + vp) * o.vib[1] / 12); }
                    dt = Math.min(0.45, ff / SR);
                    let e2 = g * huelle(tt + 16 / SR, d, a, rr, o.k); if (o.trem) { e2 *= 1 - o.trem[1] * (0.5 + 0.5 * Math.sin(TAU * o.trem[0] * tt)); }
                    de = (e2 - e) / 16; if (o.fm) { ix = o.fm[1] * Math.exp(-(o.fm[2] || 0) * x); }
                }
                e += de; ph += dt; if (ph >= 1) { ph -= 1; }
                if (art === 'sin') { y = Math.sin(TAU * ph + (o.fm ? ix * Math.sin(TAU * (mp = (mp + dt * o.fm[0]) % 1)) : 0)); }
                else if (art === 'tri') { y = 1 - 4 * Math.abs(ph - 0.5); }
                else if (art === 'saege') { y = 2 * ph - 1 - blep(ph, dt); }
                else { y = (ph < 0.5 ? 1 : -1) + blep(ph, dt) - blep((ph + 0.5) % 1, dt); }
                b[s + i] += y * e;
            }
        }
        // filtered noise. o: typ, a, r, k, koern [grains per second, depth 0..1] (crackle), am (function of x)
        function rau(b, t, d, f, q, g, o = {}) {
            const s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), fk = kurve(f), fl = svf(o.typ || 'bp');
            const a = o.a || 0.004, rr = o.r || Math.min(0.08, d * 0.5), kp = o.koern ? o.koern[0] / SR : 0, kt = o.koern ? o.koern[1] : 0, kd = o.koern ? Math.exp(-o.koern[0] * 0.9 / SR) : 0;
            let e = 0, de = 0, kg = 0.4;
            for (let i = 0; i < n; i++) {
                if (!(i & 15)) {
                    const x = i / n, ff = fk(x); fl.f(ff, q);
                    let e2 = g * huelle((i + 16) / SR, d, a, rr, o.k); if (o.am) { e2 *= o.am(x); }
                    if (!o.typ) { e2 *= Math.min(5, Math.sqrt(6000 * q / ff)); }          // narrow bands stay as loud as wide ones
                    de = (e2 - e) / 16;
                }
                e += de;
                let y = fl.x(r() * 2 - 1);
                if (kp) { kg *= kd; if (r() < kp) { kg += r() * r() * 2.2; } y *= 1 - kt + kt * kg; }
                b[s + i] += y * e;
            }
        }
        // ringing body: list of [frequency, strength, seconds until -60 dB]
        function modal(b, t, liste, g) {
            const s = Math.round(t * SR);
            for (const [f, a, t60] of liste) {
                if (f > SR * 0.42 || f < 20) { continue; }
                const w = TAU * f / SR, R = Math.pow(10, -3 / (t60 * SR)), c = 2 * R * Math.cos(w), R2 = R * R, n = Math.min(b.length - s, Math.round(t60 * 1.15 * SR));
                let y1 = 0, y2 = -Math.sin(w) / R; const ga = g * a, aus = Math.min(n, 400);
                for (let i = 0; i < n; i++) { const y = c * y1 - R2 * y2; y2 = y1; y1 = y; b[s + i] += ga * (i > n - aus ? y * (n - i) / aus : y); }
            }
        }
        // plucked string. o: s = damping of the loop 0..0.5, t60, hell = brightness of the pluck (Hz), pos = where it is plucked
        function zupf(b, t, f, d, g, o = {}) {
            const S = o.s === undefined ? 0.4 : o.s, P = SR / f - S, N = Math.floor(P - 0.1), fr = P - N, C = (1 - fr) / (1 + fr);
            const dl = new Float32Array(N), s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), lp = svf('lp'); lp.f(o.hell || 2500, 0.7);
            let sum = 0; for (let i = 0; i < 200; i++) { lp.x(r() * 2 - 1); }
            for (let i = 0; i < N; i++) { dl[i] = lp.x(r() * 2 - 1); }
            const pp = Math.max(1, Math.round(N * (o.pos || 0.2))), d2 = dl.slice(); for (let i = 0; i < N; i++) { dl[i] = d2[i] - 0.8 * d2[(i + pp) % N]; sum += dl[i]; }
            let q = 0; for (let i = 0; i < N; i++) { dl[i] -= sum / N; q += dl[i] * dl[i]; }
            const nm = g * 0.4 / Math.sqrt(q / N || 1), rho = Math.pow(10, -3 / (f * (o.t60 || 1)));
            let p = 0, l = 0, y1 = 0, ap = 0;
            for (let i = 0; i < n; i++) {
                const x = dl[p], y = (1 - S) * x + S * l; l = x; ap = C * y + y1 - C * ap; y1 = y; dl[p] = rho * ap; if (++p >= N) { p = 0; }
                b[s + i] += x * nm * (i < 40 ? i / 40 : i > n - 600 ? (n - i) / 600 : 1);
            }
        }
        // sustained pipe / reed / string: one cycle built from harmonics amp(k, Hz), read with vibrato and slight detuning
        function welle(b, t, d, f, amp, g, o = {}) {
            const L = 1024, tab = new Float32Array(L + 1), K = Math.min(o.K || 24, Math.floor(SR * 0.4 / f)); let q = 0;
            for (let k = 1; k <= K; k++) { const a = amp(k, k * f); if (!a) { continue; } q += a * a / 2; const w = TAU * k / L, p0 = k * k * 0.7; for (let i = 0; i <= L; i++) { tab[i] += a * Math.sin(w * i + p0); } }
            const nm = g * 0.35 / Math.sqrt(q || 1), s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), a = o.a || 0.03, rr = o.r || 0.08, vib = o.vib || [5, 0];
            for (const cent of (o.cent || [0])) {
                let ph = z(0, 1), e = 0, de = 0, dt = 0, w1 = z(0, TAU), w2 = z(0, TAU), vr = vib[0] * z(0.95, 1.05);
                for (let i = 0; i < n; i++) {
                    if (!(i & 31)) {
                        const tt = i / SR, v = vib[1] * weich((tt - 0.12) / 0.35);
                        dt = f * Math.pow(2, (cent / 100 + v * Math.sin(TAU * vr * tt + w1) + 0.02 * Math.sin(TAU * 0.9 * tt + w2)) / 12) / SR;
                        const e2 = nm / Math.sqrt((o.cent || [0]).length) * huelle(tt + 32 / SR, d, a, rr, o.k) * (1 + 0.35 * v * Math.sin(TAU * vr * tt + w1)); de = (e2 - e) / 32;
                    }
                    e += de; ph += dt; if (ph >= 1) { ph -= 1; }
                    const x = ph * L, j = x | 0; b[s + i] += e * (tab[j] + (tab[j + 1] - tab[j]) * (x - j));
                }
            }
        }
        // throat: saw-like glottis + breath through five formants in a row. Tracks over x = 0..1:
        // f0 (Hz), F [[x, F1, F2, F3], ...], amp, hauch (breath 0..1); rau = roughness, tr = shortness of the throat, hell = tilt (Hz)
        function kehle(b, t, d, o) {
            const s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), f0k = kurve(o.f0), ak = kurve(o.amp === undefined ? 1 : o.amp), hk = kurve(o.hauch === undefined ? 0.06 : o.hauch);
            const tr = o.tr || 1, F = o.F, rh = o.rau || 0, bw = o.bw || 1, a = o.a || 0.012, rr = o.r || 0.04, B = [75, 100, 150, 230, 320];
            const cA = new Float64Array(5), cB = new Float64Array(5), cC = new Float64Array(5), y1 = new Float64Array(5), y2 = new Float64Array(5), tl = 1 - Math.exp(-TAU * (o.hell || 2600) / SR);
            let ph = 0, dt = 0, per = 1, jit = 1, e = 0, de = 0, h = 0, lp = 0, j = 1, ungerade = false; const vp = z(0, TAU), dp = z(0, TAU);
            for (let i = 0; i < n; i++) {
                if (!(i & 31)) {
                    const x = i / n, tt = i / SR; let f = f0k(x);
                    if (o.vib) { f *= Math.pow(2, Math.sin(TAU * o.vib[0] * tt + vp) * o.vib[1] / 12); }
                    f *= 1 + 0.006 * Math.sin(TAU * 7.3 * tt + dp) + 0.004 * Math.sin(TAU * 13.1 * tt);
                    dt = f / SR; h = hk(x);
                    while (j < F.length - 1 && x > F[j][0]) { j++; }
                    const p = F[j - 1], q = F[j] || p, m = Math.min(1, Math.max(0, (x - p[0]) / (q[0] - p[0] || 1)));
                    for (let c = 0; c < 5; c++) {
                        const ff = Math.min(13500, (c < 3 ? p[c + 1] + (q[c + 1] - p[c + 1]) * m : c === 3 ? 3500 : 4600) * tr), C = -Math.exp(-TAU * B[c] * bw * Math.sqrt(tr) / SR);
                        cC[c] = C; cB[c] = 2 * Math.sqrt(-C) * Math.cos(TAU * ff / SR); cA[c] = 1 - cB[c] - C;
                    }
                    const e2 = (o.g || 1) * ak(x) * huelle(tt + 32 / SR, d, a, rr, o.k); de = (e2 - e) / 32;
                }
                e += de; ph += dt * jit;
                if (ph >= 1) { ph -= 1; ungerade = !ungerade; if (rh) { jit = 1 + rh * z(-0.05, 0.05); per = 1 - rh * (ungerade ? 0.45 : 0) - rh * 0.3 * r(); } }
                lp += tl * ((2 * ph - 1 - blep(ph, dt)) * per - lp);
                let y = lp * (1 - h * 0.7) + (r() * 2 - 1) * h * (ph < 0.6 ? 0.55 : 0.25);
                for (let c = 0; c < 5; c++) { const v = cA[c] * y + cB[c] * y1[c] + cC[c] * y2[c]; y2[c] = y1[c]; y1[c] = v; y = v; }
                b[s + i] += y * e;
            }
        }
        function koerper(b, liste) {                // resonances of a wooden body, mixed on top
            const fl = liste.map(([f, q]) => { const x = svf('bp'); x.f(f, q); return x; });
            for (let i = 0; i < b.length; i++) { const x = b[i]; let y = x; for (let k = 0; k < fl.length; k++) { y += liste[k][2] * fl[k].x(x); } b[i] = y; }
        }
        function filtern(b, typ, f, q) { const x = svf(typ); x.f(f, q || 0.7); for (let i = 0; i < b.length; i++) { b[i] = x.x(b[i]); } return b; }
        function misch(ziel, q, t, g, tempo = 1) {  // mix buffer q into ziel
            const s = Math.round(t * SR), n = Math.min(ziel.length - s, Math.floor((q.length - 1) / tempo));
            for (let i = 0; i < n; i++) { const x = i * tempo, j = x | 0; ziel[s + i] += g * (q[j] + (q[j + 1] - q[j]) * (x - j)); }
        }
        function hall(b, extra, mix, lpf) {         // small room, baked in (for far sounds)
            const n = b.length + Math.round(extra * SR), aus = new Float32Array(n), fb = 0.82;
            for (const D of [1187, 1301, 1423, 1571]) {
                const dl = new Float32Array(D); let p = 0, l = 0;
                for (let i = 0; i < n; i++) { const y = dl[p]; l += 0.45 * (y - l); dl[p] = (i < b.length ? b[i] : 0) + fb * l; if (++p >= D) { p = 0; } aus[i] += y * 0.25; }
            }
            for (const D of [241, 83]) { const dl = new Float32Array(D); let p = 0; for (let i = 0; i < n; i++) { const v = dl[p], y = v - 0.6 * aus[i]; dl[p] = aus[i] + 0.6 * y; aus[i] = y; if (++p >= D) { p = 0; } } }
            for (let i = 0; i < n; i++) { aus[i] = aus[i] * mix + (i < b.length ? b[i] * (1 - mix) : 0); }
            return lpf ? filtern(aus, 'lp', lpf, 0.6) : aus;
        }
        // loudness as a small loudspeaker plays it: high-pass, loudest 100 ms (short sounds count as short)
        function pegel(b, eck = 350, teil = 1) {
            const h1 = svf('hp'), W = Math.round(SR * 0.025), bl = []; h1.f(eck, 0.7); let q = 0, i;
            for (i = 0; i < b.length; i++) { const y = h1.x(b[i]); q += y * y; if (i % W === W - 1) { bl.push(q); q = 0; } }
            bl.push(q, 0, 0, 0); const w = []; for (i = 0; i + 3 < bl.length; i++) { w.push((bl[i] + bl[i + 1] + bl[i + 2] + bl[i + 3]) / (4 * W)); }
            w.sort((x, y) => x - y); return 10 * Math.log10(w[Math.min(w.length - 1, Math.floor(w.length * teil))] + 1e-12);
        }
        function schlank(b, k) { const a = 1 - Math.exp(-TAU * 520 / SR); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] -= k * l; } return b; }      // bass shelf
        function fertig(b, db, eck, duenn) {        // no DC, no click, set loudness, tame peaks, cut the silent tail; duenn = take out some bass (small speakers cannot play it)
            filtern(b, 'hp', 70, 0.7); if (duenn) { schlank(b, duenn); }
            const g = Math.pow(10, (db - pegel(b, eck)) / 20); let i, e = b.length;
            for (i = 0; i < b.length; i++) { const x = b[i] * g, a = Math.abs(x); b[i] = a > 0.6 ? Math.sign(x) * (0.6 + 0.3 * Math.tanh((a - 0.6) / 0.3)) : x; }
            while (e > 800 && Math.abs(b[e - 1]) < 0.0004) { e--; }
            e = Math.min(b.length, e + 200); b = b.subarray(0, e);
            for (i = 0; i < 16; i++) { b[i] *= i / 16; } const f = Math.min(320, e >> 2); for (i = 0; i < f; i++) { b[e - 1 - i] *= i / f; }
            return b;
        }

        // ---------- instruments (one note each, exact pitch) ----------
        const spek = (liste, bis) => (k, f) => liste.reduce((s, [m, w, a]) => s + a / (1 + Math.pow((f - m) / w, 2)), 0.03) / Math.pow(k, 0.5) / (1 + Math.pow(f / bis, 4));
        const G_AMP = spek([[290, 90, 0.8], [480, 110, 1], [950, 250, 0.7], [1500, 500, 0.5], [2600, 700, 0.25]], 4200);
        const F_AMP = spek([[480, 130, 1], [1150, 220, 0.45], [2000, 400, 0.12]], 3200);
        // l = length in s, halt = sustained (the note is ended by the player), rest: draw(b, Hz, midi)
        const INSTR = {
            pizz: { l: 1.1, z(b, f) { zupf(b, 0, f, 1.1, 1, { s: 0.45, t60: 0.75 * Math.pow(300 / f, 0.35), hell: 2100, pos: 0.17 }); rau(b, 0, 0.02, 700, 1, 0.12, { k: 3 }); koerper(b, [[290, 3, 0.8], [520, 3, 0.7], [1100, 2, 0.4]]); } },
            harfe: { l: 2.6, z(b, f) { zupf(b, 0, f, 2.6, 1, { s: 0.3, t60: 2.8 * Math.pow(250 / f, 0.5), hell: 2300, pos: 0.4 }); koerper(b, [[330, 2, 0.4], [700, 2, 0.3]]); } },
            cembalo: { l: 1.5, z(b, f) { zupf(b, 0, f, 1.5, 0.8, { s: 0.16, t60: 1.6 * Math.pow(300 / f, 0.3), hell: 4200, pos: 0.12 }); zupf(b, 0.002, f * 2, 1.4, 0.3, { s: 0.2, t60: 1.1, hell: 4500, pos: 0.15 }); rau(b, 0, 0.012, 2200, 1, 0.1, { k: 2 }); koerper(b, [[420, 2, 0.6], [900, 2, 0.4]]); filtern(b, 'lp', 5200, 0.6); } },
            bass: { l: 1.5, z(b, f) { zupf(b, 0, f, 1.5, 1, { s: 0.42, t60: 1.8, hell: 1500, pos: 0.13 }); modal(b, 0, [[f, 0.5, 1], [f * 2, 0.4, 0.8], [f * 3, 0.35, 0.55], [f * 4, 0.3, 0.45], [f * 5, 0.2, 0.35], [f * 6, 0.12, 0.3]], 0.8); rau(b, 0, 0.03, 600, 1, 0.1, { k: 3 }); koerper(b, [[420, 2, 0.7], [800, 2, 0.4]]); } },
            klavier: { l: 2.2, z(b, f) { const l = []; for (let k = 1; k < 12; k++) { l.push([f * k * Math.sqrt(1 + 0.0004 * k * k), Math.pow(k, -1.25) * (k % 7 ? 1 : 0.3), 2.6 * Math.pow(250 / f, 0.4) / Math.pow(k, 0.7)]); } modal(b, 0, l, 1); modal(b, 0, l.slice(0, 5).map(x => [x[0] * 1.0007, x[1] * 0.6, x[2]]), 1); rau(b, 0, 0.025, 900, 0.8, 0.12, { k: 3 }); filtern(b, 'lp', 3600, 0.6); } },
            celesta: { l: 1.9, z(b, f) { modal(b, 0, [[f, 1, 1.7], [f * 1.001, 0.4, 1.9], [f * 2, 0.16, 0.9], [f * 4.02, 0.12, 0.35], [f * 8.1, 0.03, 0.12]], 1); rau(b, 0, 0.012, 1500, 1, 0.12, { k: 3 }); } },
            spieluhr: { l: 2.2, z(b, f) { modal(b, 0.003, [[f, 1, 2], [f * 1.0012, 0.35, 2.2], [f * 2.003, 0.3, 1.1], [f * 3.01, 0.1, 0.5], [f * 5.42, 0.07, 0.18]], 1); rau(b, 0, 0.008, 2600, 2, 0.16, { k: 2 }); } },
            vibraphon: { l: 2.8, z(b, f) { modal(b, 0, [[f, 1, 2.8], [f * 2, 0.07, 1.4], [f * 4, 0.18, 0.7], [f * 9.9, 0.03, 0.12]], 1); rau(b, 0, 0.015, 900, 1, 0.1, { k: 3 }); for (let i = 0; i < b.length; i++) { b[i] *= 1 - 0.3 * (0.5 - 0.5 * Math.cos(TAU * 4.8 * i / SR)); } } },
            glockenspiel: { l: 1.6, z(b, f) { modal(b, 0, [[f, 1, 1.5], [f * 2.76, 0.14, 0.5], [f * 5.4, 0.04, 0.2]], 1); rau(b, 0, 0.008, 2400, 1.5, 0.08, { k: 2 }); } },
            klarinette: { l: 4.4, halt: 1, z(b, f) { welle(b, 0, 4.4, f, (k, h) => (k % 2 ? 1 : 0.13 + 0.02 * k) / Math.pow(k, 1.05) / (1 + Math.pow(h / 2300, 3)), 1, { a: 0.045, vib: [4.8, 0.12], K: 18 }); rau(b, 0, 4.4, 1500, 0.8, 0.012, { a: 0.05 }); } },
            fagott: { l: 3, halt: 1, z(b, f) { welle(b, 0, 3, f, F_AMP, 1, { a: 0.035, vib: [5, 0.12], K: 28 }); rau(b, 0, 0.06, 700, 1, 0.05); } },
            streicher: { l: 5.6, halt: 1, z(b, f) { welle(b, 0, 5.6, f, G_AMP, 1, { a: 0.28, cent: [-7, 0, 6], vib: [5.1, 0.16], K: 26 }); rau(b, 0, 5.6, 2400, 0.7, 0.003, { a: 0.3 }); } },
            geige: { l: 4, halt: 1, z(b, f) { welle(b, 0, 4, f, G_AMP, 1, { a: 0.07, vib: [5.6, 0.28], K: 26 }); rau(b, 0, 0.1, 2200, 1, 0.03); } },
            blockfloete: { l: 4, halt: 1, z(b, f) { welle(b, 0, 4, f, k => [0, 1, 0.1, 0.16, 0.03, 0.03][k] || 0, 1, { a: 0.03, vib: [4.9, 0.13] }); rau(b, 0, 4, f * 2, 1.2, 0.012, { a: 0.03 }); rau(b, 0, 0.05, f * 3, 2, 0.08, { k: 2 }); } },
            floete: { l: 5, halt: 1, z(b, f) { welle(b, 0, 5, f, k => [0, 1, 0.42, 0.2, 0.08, 0.05, 0.02][k] || 0, 1, { a: 0.09, vib: [4.7, 0.2] }); rau(b, 0, 5, f * 2, 0.7, 0.03, { a: 0.09 }); } },
            glas: { l: 6, halt: 1, z(b, f) { welle(b, 0, 6, f, k => [0, 1, 0.12, 0.05][k] || 0, 0.8, { a: 0.7, cent: [-5, 5], vib: [0.7, 0.06], r: 0.6 }); welle(b, 0, 6, f * 2, k => [0, 1, 0, 0.1][k] || 0, 0.3, { a: 1.3, cent: [-4, 6], vib: [0.9, 0.07], r: 0.6 }); } },
            drehorgel: { l: 2.6, halt: 1, z(b, f) { welle(b, 0, 2.6, f, k => [0, 1, 0.08, 0.36, 0.05, 0.16, 0.02, 0.07][k] || 0, 0.8, { a: 0.018, cent: [-4, 5], vib: [5.5, 0.03] }); welle(b, 0.004, 2.59, f * 2, k => [0, 1, 0.3, 0.12, 0.05][k] || 0, 0.35, { a: 0.02 }); rau(b, 0, 0.04, f * 3, 2, 0.1, { k: 2 }); } },
            akkordeon: { l: 4, halt: 1, z(b, f) { welle(b, 0, 4, f, (k, h) => 1 / Math.pow(k, 0.75) / (1 + Math.pow(h / 2400, 3)), 1, { a: 0.06, cent: [-6, 7], K: 20 }); } },
            trompete: { l: 2.4, halt: 1, z(b, f) { welle(b, 0, 2.4, f, (k, h) => 1 / (1 + Math.pow((h - 1000) / 900, 2)) + 0.4 / k, 0.9, { a: 0.035, vib: [5.3, 0.12], K: 16 }); rau(b, 0, 0.04, f * 2, 1.5, 0.06); } },
            besen: { l: 0.3, eins: 1, z(b) { rau(b, 0, 0.26, [2300, 3200], 0.5, 1, { a: 0.03, k: 2, koern: [1500, 0.4] }); } },
            besenlang: { l: 0.7, eins: 1, z(b) { rau(b, 0, 0.68, x => 2300 + 700 * Math.sin(x * 3), 0.6, 1, { a: 0.25, r: 0.3, koern: [1500, 0.4] }); } },
            trommel: { l: 0.5, eins: 1, z(b) { ton(b, 0, 0.3, [190, 120], 0.8, { k: 4 }); modal(b, 0, [[405, 0.8, 0.2], [560, 0.7, 0.16], [790, 0.45, 0.12], [1100, 0.2, 0.08]], 1); rau(b, 0, 0.12, 1000, 0.6, 0.5, { k: 3 }); } },
            tamburin: { l: 0.35, eins: 1, z(b) { for (let i = 0; i < 6; i++) { modal(b, r() * 0.035, [[z(2600, 3400), 0.5, 0.16], [z(4200, 5600), 0.4, 0.12], [z(6200, 7800), 0.2, 0.08]], z(0.2, 0.5)); } rau(b, 0, 0.08, 900, 0.8, 0.5, { k: 3 }); } },
            triangel: { l: 1.2, eins: 1, z(b) { modal(b, 0, [[1980, 0.7, 0.9], [2930, 0.35, 0.7], [4470, 0.18, 0.4], [6100, 0.08, 0.3]], 1); } },
            tick: { l: 0.12, eins: 1, z(b) { modal(b, 0, [[1250, 1, 0.05], [2100, 0.5, 0.035], [620, 0.6, 0.06]], 1); } },
            tack: { l: 0.12, eins: 1, z(b) { modal(b, 0, [[880, 1, 0.06], [1500, 0.5, 0.04], [450, 0.6, 0.07]], 1); } },
            pauke: { l: 1.6, z(b, f) { modal(b, 0, [[f, 1, 1.4], [f * 1.5, 0.7, 1], [f * 1.99, 0.7, 0.8], [f * 2.44, 0.6, 0.6], [f * 2.9, 0.6, 0.5], [f * 4.2, 0.55, 0.35], [f * 5.6, 0.35, 0.25]], 1); rau(b, 0, 0.1, 650, 0.7, 0.45, { k: 3 }); } }
        };
        const klein = new Map();
        function instr(name, m) {                   // finished note sample, equally loud for all instruments
            const s = name + ':' + m; if (klein.has(s)) { return klein.get(s); }
            const I = INSTR[name], b = leer(I.l), alt = r; r = saat(s); I.z(b, hz(m), m); r = alt;
            const y = fertig(b, -20, 220); if (klein.size > 60) { klein.clear(); } klein.set(s, y); return y;
        }
        function note(b, t, name, m, d, g) {        // one note into a one-shot
            const q = instr(name, Math.round(m)), s = Math.round(t * SR), n = Math.min(b.length - s, q.length), e = Math.round(d * SR), rl = INSTR[name].halt ? 1800 : 5000;
            for (let i = 0; i < n; i++) { const h = i < e ? 1 : Math.exp(-(i - e) / rl); if (h < 0.001) { break; } b[s + i] += q[i] * g * 5 * h; }
        }

        // ---------- small recipes used by many sounds ----------
        function raschel(b, t, d, g, h = 1) {       // paper: many short crackling grains
            for (let i = Math.ceil(d * 30); i > 0; i--) { rau(b, t + z(0, d * 0.9), z(0.015, 0.075), z(850, 3300) * h, 0.8, g * Math.pow(z(0.3, 1), 2), { koern: [1100, 0.85], a: 0.003, k: 2 }); }
            rau(b, t, d, 1300 * h, 0.5, g * 0.25, { koern: [240, 0.95], a: 0.02 });
        }
        function knarren(b, t, d, rate, g, fs = [430, 870, 1480, 2250]) {     // stick-slip pulses on wood
            const k = kurve(rate); let x = 0;
            while (x < d) { modal(b, t + x, fs.map((f, i) => [f * z(0.985, 1.015), 1 / (i + 1), 0.045]), g * (0.4 + 0.6 * Math.sin(Math.PI * x / d)) * z(0.6, 1)); x += 1 / (k(x / d) * z(0.88, 1.12)); }
        }
        function bums(b, t, f, g) {                 // soft thump with enough body for small speakers
            ton(b, t, 0.16, [f * 1.7, f], g, { k: 4 }); modal(b, t, [[f * 3.1, 0.7, 0.1], [f * 4.6, 0.5, 0.08], [f * 7, 0.2, 0.05]], g); rau(b, t, 0.08, 750, 0.6, g * 0.45, { k: 3 });
        }
        function holz(b, t, f, g, l = 1) { modal(b, t, [[f, 1, 0.09 * l], [f * 2.21, 0.5, 0.05 * l], [f * 3.6, 0.22, 0.03 * l]], g); rau(b, t, 0.008, f * 2.5, 1, g * 0.2, { k: 2 }); }
        function glocke(b, t, f, g, l = 1) { modal(b, t, [[f, 1, 1.5 * l], [f * 1.003, 0.5, 1.6 * l], [f * 2.02, 0.35, 0.9 * l], [f * 2.74, 0.2, 0.6 * l], [f * 4.1, 0.08, 0.3 * l]], g); }
        function blase(b, t, f, g) { ton(b, t, z(0.05, 0.1), [f, f * z(1.5, 2)], g, { k: 2.5, a: 0.008 }); }           // bubble
        function zirp(b, t, f) { for (let i = 0; i < 4; i++) { ton(b, t + i * 0.034, 0.026, f, 0.5, { a: 0.008, r: 0.012 }); ton(b, t + i * 0.034, 0.026, f / 2, 0.28, { a: 0.008, r: 0.012 }); } }      // cricket
        function klatsch(b, t, g) { rau(b, t, z(0.018, 0.035), z(1000, 2100), 1.1, g, { k: 3, a: 0.0015 }); }
        function flug(b, t, d, a, m, e, g, q = 1.2) { rau(b, t, d, [[0, a], [0.5, m], [1, e]], q, g, { a: d * 0.35, r: d * 0.5 }); }     // whoosh
        function schweif(b, t, d, toene, g, hoch = 1) {      // magic: glassy tones that swim into each other, sliding upwards
            toene.forEach((m, i) => {
                const t0 = t + d * 0.45 * i / toene.length, l = d - (t0 - t);
                ton(b, t0, l, [[0, hz(m) * (hoch ? 0.94 : 1.06)], [0.25, hz(m)], [1, hz(m) * 1.004]], g * 0.5, { a: l * 0.22, r: l * 0.55, vib: [z(4, 6), 0.14], fm: [2, 1, 1.5] });
                ton(b, t0, l, hz(m) * 1.006, g * 0.3, { a: l * 0.3, r: l * 0.5, trem: [z(5, 8), 0.6] });
            });
        }
        function funken(b, t, d, n, g, basis = 84) { const s = [0, 2, 4, 7, 9, 12]; for (let i = 0; i < n; i++) { const f = hz(basis + wahl(s)); modal(b, t + d * Math.pow(i / n, 0.9) + z(0, 0.03), [[f, 1, z(0.2, 0.5)], [f * 2.01, 0.15, 0.15]], g * z(0.3, 1)); } }
        const V = { a: [760, 1250, 2550], e: [480, 1900, 2550], i: [300, 2250, 3000], o: [520, 900, 2450], u: [370, 800, 2300], ae: [640, 1700, 2500], oe: [470, 1450, 2350], ue: [300, 1750, 2300] };
        const vok = (...l) => l.map((v, i) => [l.length > 1 ? i / (l.length - 1) : 0].concat(V[v]));     // vowel path for kehle()

        // ---------- babble: wordless speech ----------
        // f0 base pitch, tr throat, tempo, hauch breath, rau roughness, weite melody range, hell tilt
        const ARTEN = {
            frau: { f0: 212, tr: 1.15, tempo: 1, hauch: 0.07, rau: 0, weite: 1, hell: 2600 }, mann: { f0: 122, tr: 1, tempo: 0.95, hauch: 0.05, rau: 0.06, weite: 0.9, hell: 2300 },
            kind: { f0: 305, tr: 1.33, tempo: 1.12, hauch: 0.08, rau: 0, weite: 1.3, hell: 2800 }, hexe: { f0: 232, tr: 1.08, tempo: 1.1, hauch: 0.1, rau: 0.45, weite: 1.6, hell: 3300, nase: 1 },
            alt: { f0: 138, tr: 1.02, tempo: 0.8, hauch: 0.16, rau: 0.25, weite: 0.8, hell: 1900, vib: [5.5, 0.45] }, riese: { f0: 78, tr: 0.8, tempo: 0.72, hauch: 0.08, rau: 0.35, weite: 0.8, hell: 2600 },
            fee: { f0: 395, tr: 1.45, tempo: 1.25, hauch: 0.22, rau: 0, weite: 1.4, hell: 2600, glitzer: 1 }, geist: { f0: 285, tr: 1.2, tempo: 0.6, hauch: 0.4, rau: 0, weite: 1.1, hell: 2300, vib: [5.2, 0.5], laute: ['h', 'w', ''], vokale: ['u', 'o', 'o', 'oe'] },
            katze: { f0: 460, tr: 1.4, tempo: 0.62, hauch: 0.06, rau: 0.05, weite: 1.2, hell: 2700, laute: ['m', 'm', 'j'], zwei: [['i', 'a'], ['e', 'a'], ['a', 'u'], ['i', 'au']] },
            maus: { f0: 700, tr: 1.75, tempo: 1.7, hauch: 0.1, rau: 0, weite: 1.6, hell: 3000, laute: ['p', 'w', 'b', ''], vokale: ['i', 'e', 'ue', 'i'] },
            hund: { f0: 190, tr: 1, tempo: 0.95, hauch: 0.14, rau: 0.35, weite: 1.7, hell: 2500, laute: ['w', 'w', 'r', 'w'], vokale: ['u', 'o', 'a', 'a'], stoss: 0.8 },
            eule: { f0: 400, tr: 1.25, tempo: 0.72, hauch: 0.28, rau: 0, weite: 0.8, hell: 2000, laute: ['h', 'h', 'w'], vokale: ['u', 'u', 'o'], stoss: 0.5 },
            frosch: { f0: 118, tr: 1.12, tempo: 0.9, hauch: 0.05, rau: 0.75, weite: 1.1, hell: 3200, laute: ['w', 'g', 'b'], vokale: ['a', 'ae', 'o'], stoss: 0.8 },
            schwein: { f0: 165, tr: 1.1, tempo: 0.95, hauch: 0.12, rau: 0.65, weite: 1.6, hell: 2800, laute: ['n', 'g', ''], zwei: [['o', 'i'], ['u', 'i'], ['oe', 'a']], nase: 1, stoss: 0.5 },
            drache: { f0: 86, tr: 0.76, tempo: 0.7, hauch: 0.2, rau: 0.55, weite: 1, hell: 3000, laute: ['r', 'g', 'w'], vokale: ['o', 'a', 'u', 'oe'] }
        };
        const LAUNEN = {     // melody in semitones over the phrase, syllables, tempo, base shift
            normal: { m: [[[0, 1], [0.3, 3], [0.7, 0.5], [1, -2.5]], [[0, 0], [0.4, 2.5], [0.75, 0], [1, 5]], [[0, 2], [0.5, -0.5], [0.75, 2], [1, -3]]], n: [3, 6], tempo: 1, um: 0, v: ['a', 'e', 'o', 'a', 'i', 'ae', 'u', 'oe'] },
            freude: { m: [[[0, 1], [0.35, 7], [0.6, 3], [1, 8]], [[0, 5], [0.25, 1], [0.6, 8], [1, 3]]], n: [4, 7], tempo: 1.25, um: 3, v: ['a', 'i', 'e', 'a', 'ae', 'i'] },
            staunen: { m: [[[0, -1], [0.45, 7], [0.65, 6.5], [1, -1]], [[0, 0], [0.7, 6], [1, 9]]], n: [1, 2], tempo: 0.4, um: 2, v: ['o', 'a', 'o', 'a', 'oe'] },
            schlaf: { m: [[[0, 1], [0.3, 2], [1, -4]], [[0, 0], [0.4, 1], [1, -4.5]]], n: [2, 4], tempo: 0.62, um: -1.5, v: ['a', 'o', 'u', 'oe'] },
            boese: { m: [[[0, 3], [0.3, 0], [0.6, 1], [1, -4]], [[0, 1], [0.5, 3], [1, -5]]], n: [3, 5], tempo: 1.05, um: -3, v: ['o', 'u', 'a', 'oe', 'ae'] }
        };
        function vogelsatz(L) {                     // birds talk in little whistles instead of formants
            const n = L === LAUNEN.staunen ? 2 : zi(L.n[0] + 1, L.n[1] + 1), b = leer(1.45), mel = kurve(wahl(L.m)), tm = 0.115 / Math.pow(L.tempo, 0.8); let t = 0.01;
            for (let i = 0; i < n && t < 1.2; i++) {
                const d = Math.min(0.42, tm * z(0.7, 1.4)), f = 1500 * Math.pow(2, (mel(i / Math.max(1, n - 1)) * 0.9 + L.um) / 12), a = z(0.8, 1.25), e = z(0.8, 1.2);
                ton(b, t, d, [[0, f * a], [0.35, f * 1.1], [1, f * e]], 1, { a: 0.012, r: d * 0.5, fm: [1, 0.25, 0], vib: L.um < -2 ? [18, 0.8] : [28, r() < 0.3 ? 1 : 0.1] }); ton(b, t, d, [[0, f * a / 2], [0.35, f * 0.55], [1, f * e / 2]], 0.35, { a: 0.012, r: d * 0.5 }); t += d + z(0.02, 0.06);
            }
            return b;
        }
        function satz(art, laune) {
            const L = LAUNEN[laune] || LAUNEN.normal; if (art === 'vogel') { return vogelsatz(L); }
            const A = ARTEN[art] || ARTEN.frau, tief = A.zwei ? 0.6 : 1, n = Math.max(1, Math.round(zi(L.n[0], L.n[1]) * Math.min(1.25, A.tempo) * tief)), basis = A.f0 * Math.pow(2, (L.um * Math.min(1, A.weite)) / 12) * z(0.96, 1.04);
            const sil = 0.165 / (A.tempo * L.tempo), F = [], P = [], AM = [], H = [], extra = []; let t = 0.012, alt = null; const mel = kurve(wahl(L.m)), betont = zi(0, Math.min(2, n - 1));
            const roh = []; for (let i = 0; i < n; i++) { roh.push(sil * z(0.75, 1.25) * (i === n - 1 ? 1.45 : 1) * (i === betont ? 1.2 : 1)); }
            const summe = roh.reduce((s, x) => s + x, 0), stauch = Math.min(1, 1.25 / summe) * Math.max(1, 0.36 / summe);
            const rahmen = (tt, f, amp, h) => { F.push([tt, f[0], f[1], f[2]]); AM.push([tt, Math.max(0.0001, amp)]); H.push([tt, h]); };
            for (let i = 0; i < n; i++) {
                const d = roh[i] * stauch, stark = i === betont ? 1 : z(0.62, 0.85), st = (mel(n > 1 ? i / (n - 1) : 0.5)) * A.weite, st2 = n > 1 ? st : 0;
                let v = wahl(A.zwei || L.v), v2 = Array.isArray(v) ? v[1] : r() < 0.3 ? wahl(['i', 'u', 'o']) : v; if (Array.isArray(v)) { v = v[0]; } else if (A.vokale) { v = wahl(A.vokale); v2 = r() < 0.5 ? wahl(A.vokale) : v; }
                // long and last syllables always travel from one vowel to another ('wow', 'uiii', 'ooah'), otherwise they sound like an organ
                if (!A.zwei && (n === 1 || (i === n - 1 && (v === v2 || L.tempo < 0.7)))) { const q = laune === 'staunen' ? [['u', 'o'], ['a', 'o'], ['o', 'a'], ['u', 'i'], ['a', 'u']] : laune === 'schlaf' ? [['a', 'o'], ['o', 'u'], ['oe', 'u'], ['a', 'u']] : [['a', 'i'], ['o', 'a'], ['e', 'a'], ['a', 'u'], ['ae', 'i'], ['o', 'i']]; [v, v2] = wahl(q); } if (v2 === 'au') { v2 = 'o'; }
                let c = i && r() < 0.12 && !A.laute ? '' : wahl(A.laute || (laune === 'boese' ? ['g', 'b', 'd', 'r', 'm', 'k'] : laune === 'staunen' ? ['', 'h', 'w'] : laune === 'schlaf' ? ['m', 'n', 'w', 'h', 'l'] : ['m', 'n', 'b', 'd', 'l', 'w', 'j', 'g', 'h', 'p', 't', 'l', 'm']));
                const h0 = A.hauch * (laune === 'schlaf' ? 1.9 : laune === 'staunen' ? 1.5 : 1), w1 = V[v], w2 = V[v2], cl = Math.min(d * 0.35, c === '' ? 0.012 : 0.055), lo = { b: [350, 750, 2200], p: [350, 750, 2200], d: [350, 1750, 2600], t: [350, 1750, 2600], g: [330, 2000, 2350], k: [330, 2000, 2350], m: [280, 950, 2250], n: [280, 1550, 2500], w: [320, 660, 2150], j: [280, 2150, 2900], l: [370, 1250, 2700], r: [450, 1250, 1750], h: w1 }[c] || alt || w1;
                if (c === 'm' || c === 'n') { rahmen(t, lo, 0.3, 0.02); rahmen(t + cl * 0.85, lo, 0.34, 0.02); }
                else if (c === 'l' || c === 'w' || c === 'j' || c === 'r') { rahmen(t, lo, 0.35, h0); rahmen(t + cl * 0.5, lo, c === 'r' ? 0.18 : 0.42, h0); }
                else if (c === 'h') { rahmen(t, lo, 0.12, 0.85); rahmen(t + cl, lo, 0.3, 0.6); }
                else if (c) { rahmen(t, lo, 0.02, h0); rahmen(t + cl * 0.6, lo, 0.012, h0); extra.push([t + cl * 0.62, c]); if (c === 'p' || c === 't' || c === 'k') { rahmen(t + cl * 0.95, lo, 0.35, 0.8); } }
                const an = t + cl + (c ? 0.022 : 0.008), en = t + d, lg = d > 0.45;
                rahmen(an, w1, stark, h0); rahmen(an + (en - an) * 0.45, v === v2 ? w1 : [(w1[0] + w2[0]) / 2, (w1[1] + w2[1]) / 2, (w1[2] + w2[2]) / 2], stark * 0.95, h0);
                if (lg) { rahmen(an + (en - an) * 0.75, w2, stark * 0.75, h0 * 1.2); }
                rahmen(en - Math.min(0.03, d * 0.15), w2, stark * (A.stoss ? 0.25 : 0.55), h0 * 1.3);
                const akz = i === betont ? 1.8 : 0.7, st0 = A.stoss ? 4 * A.stoss : akz;
                if (n === 1) { for (let k = 0; k <= 6; k++) { P.push([t + d * k / 6, basis * Math.pow(2, mel(k / 6) * A.weite / 12)]); } }
                else { P.push([t, basis * Math.pow(2, (st2 - (A.stoss ? 2 : 0.8)) / 12)], [t + d * 0.4, basis * Math.pow(2, (st2 + st0) / 12)], [en - 0.004, basis * Math.pow(2, (st2 - (i === n - 1 ? 1.5 : A.stoss ? 3 : 0.4)) / 12)]); }
                t = en + (A.stoss ? 0.045 * A.stoss : 0) + (r() < 0.12 && i < n - 1 ? 0.05 : 0); if (A.stoss || t > en) { rahmen(en, w2, 0.02, h0); } alt = w2;
            }
            const d = t + 0.05, b = leer(d + 0.03), x = l => l.map(q => [q[0] / d].concat(q.slice(1)));
            kehle(b, 0, d, { f0: x(P), F: x(F), amp: x(AM), hauch: x(H), tr: A.tr, rau: A.rau * (laune === 'boese' ? 1.5 : 1) + (laune === 'boese' ? 0.18 : 0), vib: A.vib, hell: A.hell * (laune === 'schlaf' ? 0.8 : laune === 'freude' ? 1.15 : 1), r: 0.05 });
            let m = 0; for (let i = 0; i < b.length; i++) { m = Math.max(m, Math.abs(b[i])); }
            for (const [te, c] of extra) { rau(b, te, 0.018, { p: 900, b: 800, t: 3000, d: 2700, k: 1700, g: 1500 }[c] * Math.sqrt(A.tr), 1.2, m * ('ptk'.includes(c) ? 0.1 : 0.06), { k: 2 }); }
            if (A.nase) { koerper(b, [[1050 * A.tr, 5, 0.9], [2100, 4, 0.35]]); }
            if (A.glitzer) { funken(b, d * 0.2, d * 0.6, 4, m * 0.12, 81); }
            if (art === 'drache') { rau(b, 0, d, 480, 0.8, m * 0.12, { a: 0.1, r: 0.2, koern: [60, 0.6] }); }
            return b;
        }

        // ---------- one-shots: name: [loudness dB, seconds, draw(b), flags]   flags: n = more reverb, t = follows the key of the music ----------
        const kling = (b, t, l, i, g, dt = 0.09, d = 0.5) => l.forEach((m, k) => note(b, t + k * dt, i, m, d, g));
        function wau(b, t, f, g, d = 0.17) { kehle(b, t, d, { f0: [[0, f * 0.8], [0.3, f * 1.5], [1, f * 0.75]], F: [[0, 350, 800, 2300], [0.3, 750, 1250, 2500], [1, 420, 900, 2300]], tr: 1.05, rau: 0.35, hauch: 0.14, hell: 2600, g, a: 0.012, r: 0.07 }); rau(b, t + d * 0.6, 0.09, 1100, 0.8, g * 0.05, { a: 0.02 }); }
        function haha(b, t, n, f, tr, v, g, dt) { for (let i = 0; i < n; i++) { const q = f * Math.pow(2, (3 - i * 5 / n + z(-0.6, 0.6)) / 12); kehle(b, t + i * dt * z(0.95, 1.05), dt * 0.85, { f0: [q * 1.05, q * 0.86], F: vok(v, v), tr, hauch: [[0, 0.8], [0.25, 0.15], [1, 0.4]], g: g * (1 - i / n * 0.4), a: 0.02, r: 0.05 }); } }
        const D3 = [0, 4, 7, 12];
        const KLANG = {
            // paper, wood, things
            papier: [-21, 0.5, b => raschel(b, 0, z(0.3, 0.42), 1)],
            blaettern: [-20, 0.7, b => { rau(b, 0, 0.42, [[0, 600], [0.6, 2300], [1, 1100]], 0.8, 0.8, { a: 0.18, r: 0.16, koern: [500, 0.7] }); raschel(b, 0.05, 0.38, 0.8); bums(b, 0.43, 170, 0.35); raschel(b, 0.42, 0.1, 0.7, 0.7); }],
            aufklappen: [-19, 2.1, b => { raschel(b, 0, 1, 0.55); knarren(b, 0.12, 0.85, [[0, 24], [0.6, 60], [1, 34]], 0.5); rau(b, 0.2, 0.8, [400, 1500], 0.7, 0.4, { a: 0.6, r: 0.12 }); bums(b, 1.0, 130, 1.3); raschel(b, 1.0, 0.16, 1, 0.8); [1.13, 1.24, 1.33, 1.41].forEach((t, i) => { ton(b, t, 0.09, [300 + i * 90, 560 + i * 130], 0.3, { k: 2 }); raschel(b, t, 0.06, 0.7); }); }, 'n'],
            knarz: [-21, 0.8, b => knarren(b, 0, z(0.45, 0.7), [[0, z(22, 34)], [0.55, z(60, 85)], [1, z(28, 44)]], 1)],
            tuer: [-20, 1.1, b => { holz(b, 0, 900, 0.7); holz(b, 0.07, 640, 0.6); knarren(b, 0.14, 0.7, [[0, 26], [0.7, 74], [1, 55]], 0.8); rau(b, 0.2, 0.6, [500, 1000], 0.8, 0.15, { a: 0.3 }); }],
            tuerzu: [-20, 0.8, b => { knarren(b, 0, 0.22, [60, 30], 0.5); bums(b, 0.24, 125, 1.2); holz(b, 0.245, 420, 0.7, 1.4); holz(b, 0.33, 950, 0.4); }, '', 0.7],
            klopf: [-20, 0.75, b => [0, 0.17, 0.34].forEach(t => { holz(b, t + z(0, 0.01), 390 * z(0.97, 1.03), 1, 1.3); bums(b, t, 190, 0.35); }), '', 0.4],
            klick: [-25, 0.12, b => { holz(b, 0, 1500, 0.8, 0.5); holz(b, 0.028, 1150, 0.5, 0.5); }],
            holz: [-20, 0.3, b => holz(b, 0, z(560, 700), 1, 1.6)],
            stein: [-20, 0.35, b => { modal(b, 0, [[820, 0.8, 0.05], [1730, 0.6, 0.035], [2600, 0.3, 0.025]], 1); rau(b, 0, 0.2, 900, 0.6, 0.35, { koern: [300, 0.9], k: 3 }); bums(b, 0, 190, 0.4); }],
            metall: [-21, 0.9, b => { const f = z(480, 560); modal(b, 0, [[f, 1, 0.6], [f * 2.33, 0.7, 0.45], [f * 3.9, 0.35, 0.3], [f * 5.7, 0.15, 0.2]], 1); rau(b, 0, 0.012, 1700, 1, 0.2); }],
            glas: [-22, 0.9, b => { const f = z(1240, 1420); modal(b, 0, [[f, 1, 0.7], [f * 1.004, 0.4, 0.6], [f * 2.31, 0.35, 0.3], [f * 3.8, 0.1, 0.15]], 1); }],
            glocke: [-20, 1.8, b => glocke(b, 0, z(760, 820), 1), 'n'],
            gloeckchen: [-22, 1.2, b => { const f = z(1450, 1600); glocke(b, 0, f, 0.8, 0.6); glocke(b, z(0.13, 0.17), f * 1.12, 0.7, 0.6); }, 'n'],
            kirchglocke: [-20, 3.6, b => { const f = 330; modal(b, 0, [[f / 2, 0.5, 3.4], [f, 0.8, 2.6], [f * 1.19, 0.7, 2.2], [f * 1.5, 0.4, 1.6], [f * 2, 0.9, 1.7], [f * 2.52, 0.3, 1], [f * 3.02, 0.3, 0.8], [f * 4.05, 0.15, 0.5]], 1); rau(b, 0, 0.03, 900, 0.8, 0.2, { k: 3 }); }, 'n', 0.3],
            uhr: [-24, 0.75, b => { note(b, 0, 'tick', 60, 0.1, 1); note(b, 0.5, 'tack', 60, 0.1, 1); }],
            gong: [-20, 3.2, b => { const f = 176; modal(b, 0, [[f, 1, 3], [f * 1.48, 0.6, 2.4], [f * 2.05, 0.8, 2.2], [f * 2.71, 0.6, 1.8], [f * 3.42, 0.5, 1.4], [f * 4.6, 0.25, 0.8]], 1); rau(b, 0, 1.6, [500, 1100], 0.8, 0.12, { a: 0.3, r: 1 }); }, 'n', 0.9],
            wecker: [-21, 1.3, b => { for (let i = 0; i < 15; i++) { const f = i % 2 ? 1180 : 1050; modal(b, i * 0.062, [[f, 1, 0.3], [f * 2.4, 0.3, 0.15]], z(0.7, 1)); holz(b, i * 0.062, 700, 0.2, 0.5); } }],
            spieluhr: [-21, 2.4, b => kling(b, 0, wahl([[72, 76, 79, 84, 79, 76], [79, 76, 72, 74, 76, 79], [76, 79, 84, 83, 79, 84]]), 'spieluhr', 1, 0.19, 0.9), 'nt'],
            kuckuck: [-20, 2, b => { holz(b, 0, 800, 0.5); [0.12, 0.92].forEach(t => { note(b, t, 'blockfloete', 79, 0.2, 1); note(b, t + 0.3, 'blockfloete', 75, 0.28, 1); rau(b, t, 0.2, 1300, 0.6, 0.02); }); }, 'n'],
            quietsch: [-23, 0.5, b => { const f = z(780, 980); kehle(b, 0, 0.34, { f0: [[0, f], [0.4, f * 1.35], [1, f * 0.9]], F: [[0, 900, 1900, 2900], [1, 1100, 2200, 3000]], hauch: 0.1, rau: 0.2 }); }],
            korken: [-19, 0.35, b => { rau(b, 0, 0.09, 1300, 2, 0.2, { koern: [120, 0.9] }); ton(b, 0.09, 0.07, [380, 880], 1, { k: 2 }); rau(b, 0.09, 0.04, 1200, 0.7, 0.5, { k: 3 }); }],
            teller: [-21, 0.6, b => [0, 0.11, 0.17, 0.3].forEach(t => { const f = z(980, 1500); modal(b, t, [[f, 1, 0.16], [f * 1.72, 0.6, 0.1], [f * 2.6, 0.3, 0.07]], z(0.4, 1)); })],
            besen: [-22, 0.8, b => { rau(b, 0, 0.32, [1300, 2200], 0.6, 1, { a: 0.1, r: 0.15, koern: [900, 0.6] }); rau(b, 0.4, 0.32, [2100, 1200], 0.6, 0.9, { a: 0.1, r: 0.15, koern: [900, 0.6] }); }],
            // water, fire, air
            plopp: [-20, 0.25, b => { const f = z(330, 460); ton(b, 0, 0.12, [f, f * 2.4], 1, { k: 1.5 }); rau(b, 0, 0.02, 1100, 0.8, 0.25); }],
            blubb: [-20, 0.7, b => { for (let i = zi(3, 5); i > 0; i--) { blase(b, z(0, 0.45), z(320, 720), z(0.5, 1)); } }],
            platsch: [-19, 0.9, b => { rau(b, 0, 0.5, [1900, 700], 0.6, 1, { k: 4 }); rau(b, 0.05, 0.6, 1500, 0.7, 0.35, { koern: [90, 0.95], k: 2 }); bums(b, 0, 180, 0.7); for (let i = 0; i < 7; i++) { blase(b, z(0.08, 0.6), z(450, 1100), z(0.15, 0.4)); } }],
            tropf: [-21, 0.6, b => { const f = z(820, 1150); ton(b, 0, 0.09, [[0, f], [0.3, f * 0.86], [1, f * 1.7]], 1, { k: 2.5 }); ton(b, 0.13, 0.07, [f * 1.3, f * 1.9], 0.3, { k: 2 }); }, 'n'],
            giessen: [-21, 1.5, b => { rau(b, 0, 1.4, [[0, 700], [1, 1700]], 1.6, 0.4, { a: 0.12, r: 0.2, koern: [70, 0.5] }); for (let i = 0; i < 34; i++) { const x = r(); blase(b, x * 1.3, (420 + 700 * x) * z(0.8, 1.3), z(0.2, 0.7)); } }],
            zisch: [-22, 0.9, b => { rau(b, 0, 0.8, [2800, 1700], 0.6, 1, { a: 0.03, k: 3 }); rau(b, 0, 0.7, 900, 0.6, 0.3, { koern: [80, 0.9], k: 2 }); }],
            feuer: [-20, 1.3, b => { rau(b, 0, 1.2, [[0, 350], [0.3, 1000], [1, 500]], 0.6, 0.8, { a: 0.2, r: 0.6, koern: [28, 0.4] }); for (let i = 0; i < 16; i++) { holz(b, z(0.1, 1.1), z(700, 1900), z(0.1, 0.5), 0.35); } }],
            dampf: [-21, 1, b => [0, 0.24, 0.48].forEach((t, i) => rau(b, t, 0.26, [900 + i * 150, 1700], 0.6, 1 - i * 0.2, { a: 0.03, k: 2.5 }))],
            wusch: [-20, 0.6, b => flug(b, 0, z(0.38, 0.5), 450, z(1500, 2100), 700, 1)],
            wind: [-22, 1.9, b => { flug(b, 0, 1.8, 420, z(820, 1050), 480, 1, 3); flug(b, 0.1, 1.6, 700, 1500, 800, 0.35, 1.5); }],
            flattern: [-20, 0.8, b => { for (let i = 0; i < 9; i++) { rau(b, i * 0.075, 0.065, [1500, 800], 0.8, 1 - i * 0.07, { a: 0.015, k: 1.5 }); bums(b, i * 0.075 + 0.02, 210, 0.12); } }],
            knall: [-18, 0.6, b => { ton(b, 0, 0.09, [420, 170], 0.9, { k: 3 }); rau(b, 0, 0.09, 1300, 0.5, 1, { k: 4, a: 0.001 }); raschel(b, 0.06, 0.4, 0.4); }],
            konfetti: [-19, 1.3, b => { ton(b, 0, 0.08, [420, 190], 0.7, { k: 3 }); rau(b, 0, 0.07, 1400, 0.5, 0.8, { k: 4 }); for (let i = 0; i < 40; i++) { const x = r(); rau(b, 0.08 + x, 0.02, z(1300, 3600), 1.2, 0.45 * (1 - x * 0.8) * r(), { k: 2 }); } funken(b, 0.1, 0.6, 5, 0.1); }],
            feuerwerk: [-19, 2.1, b => { ton(b, 0, 0.55, [420, 1250], 0.22, { a: 0.1, r: 0.15, vib: [11, 0.25] }); rau(b, 0, 0.55, [800, 1900], 1, 0.12, { a: 0.2, r: 0.1 }); bums(b, 0.6, 150, 1.5); rau(b, 0.6, 0.5, [1300, 500], 0.5, 0.9, { k: 4 }); for (let i = 0; i < 46; i++) { const x = r(); rau(b, 0.75 + x * 1.1, 0.014, z(1200, 3400), 1.4, 0.5 * (1 - x) * z(0.3, 1), { k: 2 }); } funken(b, 0.7, 0.9, 12, 0.13, 82); }, 'n'],
            schnee: [-22, 0.6, b => [0, 0.26].forEach(t => rau(b, t, 0.2, [1100, 1900], 0.7, 1, { a: 0.05, r: 0.1, koern: [420, 0.9] }))],
            blatt: [-23, 1, b => { [0, 0.27, 0.55].forEach((t, i) => rau(b, t, 0.3, [1700 - i * 200, 1000], 0.7, 0.7 - i * 0.1, { a: 0.13, r: 0.14, koern: [300, 0.8] })); raschel(b, 0.8, 0.1, 0.4); }],
            // movement
            huepf: [-20, 0.35, b => { const f = z(270, 330); ton(b, 0, 0.17, [f, f * 2.1], 1, { a: 0.01, r: 0.08, fm: [1, 0.6, 1] }); rau(b, 0, 0.03, 900, 0.7, 0.25, { k: 2 }); }],
            feder: [-20, 1, b => { const f = z(300, 350); ton(b, 0, 0.85, x => f * (1 + 0.35 * Math.exp(-x * 2) * Math.sin(TAU * (12 * x * (1 + x * 0.5)))), 1, { k: 3.2, fm: [2, 1.3, 2] }); holz(b, 0, 520, 0.3); }, '', 0.8],
            rutsch: [-20, 0.8, b => { ton(b, 0, 0.6, [1000, 380], 0.7, { a: 0.03, r: 0.12, vib: [9, 0.2], fm: [1, 0.3, 0] }); rau(b, 0, 0.6, [1600, 700], 0.8, 0.35, { a: 0.05 }); }],
            fall: [-20, 1.1, b => { ton(b, 0, 0.65, [[0, 1150], [0.2, 1050], [1, 330]], 0.7, { a: 0.03, r: 0.05, vib: [7, 0.15], fm: [1, 0.3, 0] }); bums(b, 0.68, 150, 1.4); raschel(b, 0.68, 0.18, 0.8); }],
            stampf: [-19, 0.35, b => { bums(b, 0, z(120, 145), 1.4); rau(b, 0, 0.12, 800, 0.5, 0.4, { k: 3, koern: [300, 0.6] }); }, '', 0.92],
            schritt: [-24, 0.5, b => [0, 0.24].forEach((t, i) => { bums(b, t, i ? 200 : 180, 0.5); rau(b, t, 0.07, 1100, 0.6, 0.45, { k: 2, koern: [500, 0.6] }); }), '', 0.6],
            kaninchen: [-20, 1, b => { [0, 0.19, 0.38, 0.57].forEach((t, i) => { const f = 330 + (i % 2) * 60; ton(b, t, 0.11, [f, f * 1.9], 0.7, { k: 1.2, fm: [1, 0.4, 1] }); rau(b, t, 0.03, 1100, 0.7, 0.25, { k: 2 }); note(b, t + 0.095, i % 2 ? 'tack' : 'tick', 60, 0.1, 0.8); }); glocke(b, 0.68, 1560, 0.16, 0.4); }],
            // music things
            rassel: [-21, 0.7, b => { for (let i = 0; i < 6; i++) { rau(b, i * 0.095, 0.07, 2700, 0.7, i % 3 ? 0.6 : 1, { a: 0.015, k: 1, koern: [600, 0.8] }); rau(b, i * 0.095, 0.07, 950, 0.8, 0.3, { a: 0.015 }); } }],
            trommel: [-19, 0.9, b => wahl([[0, 0.14, 0.28, 0.42], [0, 0.21, 0.42], [0, 0.1, 0.2, 0.42]]).forEach((t, i, l) => note(b, t, 'trommel', 60, 0.4, i === l.length - 1 ? 1.2 : 0.75)), '', 0.6],
            pauke: [-19, 1.6, b => { note(b, 0, 'pauke', 45, 1.4, 0.7); note(b, 0.16, 'pauke', 50, 1.4, 1); }, 'n', 0.95],
            tusch: [-19, 1.7, b => { [[0, 67], [0.13, 72], [0.26, 76], [0.42, 79]].forEach(([t, m], i) => { const d = i === 3 ? 0.75 : 0.11; note(b, t, 'trompete', m, d, 1); note(b, t, 'trompete', m - [3, 5, 4, 3][i], d, 0.6); if (i === 3) { note(b, t, 'trompete', 67, d, 0.5); note(b, t, 'pauke', 48, 1, 1); } }); funken(b, 0.5, 0.6, 7, 0.09); }, 'nt', 0.3],
            trompete: [-20, 1.1, b => wahl([[67, 72, 76], [72, 67, 72], [76, 74, 79]]).forEach((m, i) => note(b, [0, 0.16, 0.32][i], 'trompete', m, i === 2 ? 0.45 : 0.12, 1)), 'nt'],
            geige: [-20, 1.5, b => wahl([[76, 79, 77, 76], [72, 76, 79, 84], [79, 77, 76, 74]]).forEach((m, i) => note(b, i * 0.2, 'geige', m, i === 3 ? 0.55 : 0.18, 1)), 'nt'],
            floete: [-21, 1.4, b => wahl([[79, 81, 79, 84], [84, 83, 84, 79], [76, 79, 81, 79]]).forEach((m, i) => note(b, i * 0.15, 'floete', m, i === 3 ? 0.6 : 0.14, 1)), 'nt'],
            harfe: [-20, 2.6, b => kling(b, 0, r() < 0.5 ? [60, 64, 67, 72, 76, 79, 84, 88] : [84, 79, 76, 72, 67, 64, 60], 'harfe', 1, 0.06, 1.5), 'nt'],
            klimper: [-20, 1.7, b => wahl([[72, 76, 79, 76, 84], [79, 76, 74, 72, 67], [72, 74, 76, 79, 76]]).forEach((m, i) => note(b, i * 0.15, 'klavier', m, 0.35, 1)), 'nt'],
            akkordeon: [-20, 1.5, b => { [48, 60, 64, 67].forEach(m => note(b, 0, 'akkordeon', m, 0.38, 0.6)); [55, 59, 65, 67].forEach(m => note(b, 0.46, 'akkordeon', m, 0.16, 0.5)); [48, 60, 64, 72].forEach(m => note(b, 0.7, 'akkordeon', m, 0.5, 0.6)); }, 't', 0.4],
            // magic and rewards
            funkel: [-23, 1.2, b => funken(b, 0, 0.6, 10, 0.5, 81), 'nt'],
            zauber: [-20, 1.9, b => { schweif(b, 0, 1.7, wahl([[69, 72, 76, 81], [67, 72, 74, 79], [64, 69, 71, 76]]), 0.8); flug(b, 0, 1.3, 600, 2100, 1200, 0.14, 3); funken(b, 0.35, 1, 10, 0.24); }, 'nt'],
            zaubergross: [-18, 3.6, b => { schweif(b, 0, 2.2, [60, 64, 67, 72, 76, 79], 0.6); schweif(b, 1.0, 2.4, [72, 76, 79, 84], 0.7); flug(b, 0, 1.4, 350, 1900, 900, 0.3, 2); [48, 60, 67, 76].forEach(m => note(b, 1.1, 'glas', m, 1.6, 0.5)); kling(b, 1.1, [60, 64, 67, 72, 76, 79, 84], 'harfe', 0.5, 0.05, 1.4); funken(b, 1.2, 1.5, 16, 0.14); }, 'nt'],
            verwandeln: [-20, 1.6, b => { rau(b, 0, 1, x => 700 + 1300 * x + 350 * Math.sin(x * 38), 3, 0.5, { a: 0.3, r: 0.2 }); ton(b, 0, 1, x => 260 * Math.pow(2, x * 1.6 + 0.12 * Math.sin(x * 50)), 0.35, { a: 0.25, r: 0.15, fm: [1.5, 1.2, 0] }); schweif(b, 0.3, 1.2, [72, 76, 79], 0.4); ton(b, 1, 0.12, [400, 1000], 0.8, { k: 2 }); raschel(b, 1, 0.12, 0.4); funken(b, 1.02, 0.4, 5, 0.15); }, 'n'],
            gefunden: [-19, 1.5, b => { const l = wahl([[72, 76, 79, 84], [67, 72, 76, 79], [72, 79, 76, 84]]); l.forEach((m, i) => { const t = [0, 0.09, 0.18, 0.31][i], g = i === 3 ? 1 : 0.8; note(b, t, 'celesta', m, 0.8, g); note(b, t, 'pizz', m - 12, 0.4, 0.6); }); note(b, 0.31, 'celesta', l[3] - 5, 0.8, 0.5); raschel(b, 0, 0.12, 0.12); funken(b, 0.36, 0.35, 5, 0.05); }, 'nt'],
            geloest: [-18, 3.2, b => { kling(b, 0, [55, 60, 64, 67, 72, 76, 79], 'harfe', 0.55, 0.05, 1.2); [[0.36, 79, 0.2], [0.56, 84, 0.2], [0.76, 83, 0.12], [0.9, 84, 0.12], [1.04, 88, 0.9]].forEach(([t, m, d], i) => { note(b, t, 'blockfloete', m - 12, d, 0.7); note(b, t, 'glockenspiel', m, 0.9, 0.45); if (i !== 2) { note(b, t, 'pizz', m - 24, 0.4, 0.5); } }); [60, 64, 67].forEach(m => note(b, 0.34, 'streicher', m, 0.6, 0.35)); [60, 67, 72, 76].forEach(m => note(b, 1.02, 'streicher', m, 1.1, 0.38)); note(b, 1.04, 'pauke', 48, 1.2, 0.5); kling(b, 1.1, [72, 76, 79, 84, 88], 'harfe', 0.4, 0.06, 1.2); funken(b, 1.1, 1, 10, 0.07); }, 'nt'],
            falschort: [-23, 0.65, b => [[0, 1], [0.27, 0.84]].forEach(([t, q]) => kehle(b, t, 0.22, { f0: [[0, 232 * q], [0.5, 240 * q], [1, 222 * q]], F: [[0, 380, 1050, 2200], [1, 360, 950, 2200]], tr: 1.15, bw: 1.6, hell: 3000, a: 0.03, r: 0.09 })), '', 0.8],
            nimm: [-20, 0.7, b => { raschel(b, 0, 0.1, 0.35); note(b, 0.02, 'pizz', 67, 0.2, 0.8); note(b, 0.1, 'celesta', 79, 0.5, 0.8); ton(b, 0, 0.1, [350, 800], 0.12); }, 't'],
            nutze: [-20, 0.7, b => { holz(b, 0, 560, 0.35, 1.3); note(b, 0.03, 'pizz', 60, 0.25, 0.9); note(b, 0.13, 'pizz', 67, 0.35, 0.9); note(b, 0.13, 'celesta', 72, 0.5, 0.5); }, 't'],
            kombiniere: [-20, 1.3, b => { note(b, 0, 'pizz', 64, 0.2, 0.8); note(b, 0, 'pizz', 79, 0.2, 0.7); note(b, 0.13, 'pizz', 67, 0.2, 0.8); note(b, 0.13, 'pizz', 76, 0.2, 0.7); holz(b, 0.27, 720, 0.35); note(b, 0.28, 'celesta', 72, 0.8, 1); note(b, 0.28, 'celesta', 84, 0.8, 0.5); funken(b, 0.34, 0.4, 5, 0.05); }, 't'],
            gluehwurm: [-23, 1.3, b => { schweif(b, 0, 1.2, [79, 83], 0.7); ton(b, 0, 1.1, [560, 600], 0.2, { a: 0.3, r: 0.6, trem: [7, 0.5] }); }, 'nt'],
            lupe: [-23, 0.6, b => { ton(b, 0, 0.4, [520, 1040], 0.6, { a: 0.09, r: 0.2, fm: [2, 0.5, 1] }); rau(b, 0, 0.35, [900, 2000], 2, 0.15, { a: 0.1 }); modal(b, 0.26, [[1560, 0.4, 0.3], [2350, 0.1, 0.15]], 1); }],
            // tools and mechanics
            schloss: [-20, 0.9, b => { [0, 0.05, 0.11].forEach(t => modal(b, t, [[z(1500, 2100), 0.5, 0.07], [z(2500, 3200), 0.25, 0.05]], 0.6)); [0.24, 0.31, 0.38, 0.45].forEach(t => holz(b, t, 1250, 0.35, 0.5)); holz(b, 0.55, 480, 1.1, 1.4); modal(b, 0.55, [[700, 0.5, 0.2], [1650, 0.35, 0.14]], 0.8); }],
            schalter: [-22, 0.3, b => { holz(b, 0, 980, 0.8, 0.7); holz(b, 0.07, 560, 1, 1); }],
            zahnrad: [-21, 1, b => { for (let i = 0; i < 12; i++) { holz(b, i * 0.07 + z(0, 0.004), i % 3 ? 880 : 640, 0.7, 0.6); modal(b, i * 0.07, [[1480, 0.2, 0.06], [2270, 0.12, 0.05]], 0.7); } }],
            muenze: [-21, 0.9, b => { const f = z(1750, 1950); [0, 0.09].forEach((t, i) => modal(b, t, [[f * (i ? 1.33 : 1), 1, i ? 0.6 : 0.2], [f * 2.1 * (i ? 1.33 : 1), 0.18, 0.2], [f * 0.5, 0.25, 0.15]], 0.8)); }],
            kasse: [-20, 1.3, b => { [0, 0.06, 0.12].forEach(t => holz(b, t, z(700, 1000), 0.5, 0.7)); rau(b, 0.15, 0.2, [500, 1100], 0.8, 0.3, { a: 0.1 }); bums(b, 0.36, 170, 0.6); glocke(b, 0.22, 1320, 0.8, 0.6); glocke(b, 0.29, 1760, 0.5, 0.5); }],
            kratz: [-22, 0.7, b => [0, 0.17, 0.33].forEach(t => rau(b, t, 0.14, [1500, 2300], 1.2, 1, { a: 0.03, koern: [260, 0.85] }))],
            saege: [-21, 1.2, b => [0, 0.27, 0.54, 0.81].forEach((t, i) => rau(b, t, 0.23, i % 2 ? [1500, 1050] : [900, 1500], 1.6, 1, { a: 0.05, r: 0.08, am: x => 0.6 + 0.4 * Math.sin(x * 90) }))],
            hammer: [-19, 0.9, b => [0, 0.25, 0.5].forEach((t, i) => { holz(b, t, 470 + i * 45, 1, 1.3); modal(b, t, [[1180, 0.35, 0.16], [2050, 0.15, 0.1]], 0.7); bums(b, t, 180, 0.4); })],
            schere: [-22, 0.6, b => [0, 0.24].forEach(t => { rau(b, t, 0.11, [1700, 2900], 1.3, 0.7, { a: 0.05, r: 0.02 }); modal(b, t + 0.11, [[1650, 0.5, 0.07], [2700, 0.25, 0.05]], 0.5); raschel(b, t + 0.03, 0.08, 0.3); })],
            wolle: [-22, 0.8, b => { [0, 0.15, 0.27, 0.37].forEach((t, i) => { rau(b, t, 0.12, 620, 0.5, 0.7 - i * 0.12, { a: 0.03, r: 0.07 }); ton(b, t, 0.1, [300 + i * 25, 380 + i * 25], 0.4 - i * 0.06, { a: 0.02 }); }); }],
            stempel: [-20, 0.45, b => { bums(b, 0, 165, 1.2); holz(b, 0, 430, 0.5); rau(b, 0.17, 0.12, [900, 1700], 0.8, 0.25, { a: 0.03, koern: [400, 0.6] }); }, '', 0.85],
            brief: [-21, 0.8, b => { raschel(b, 0, 0.3, 0.7); rau(b, 0.3, 0.16, [900, 1900], 0.8, 0.5, { a: 0.08 }); holz(b, 0.48, 520, 0.6); }],
            kurbel: [-22, 1.2, b => { for (let i = 0; i < 4; i++) { knarren(b, i * 0.27, 0.22, [30, 55], 0.6, [560, 1100, 1900]); holz(b, i * 0.27 + 0.22, 820, 0.35, 0.6); } }],
            // body noises
            essen: [-20, 1.1, b => [0, 0.27, 0.5, 0.74].forEach(t => { rau(b, t, 0.13, z(1000, 1500), 0.7, 1, { a: 0.008, koern: [220, 0.95], k: 1.5 }); rau(b, t + 0.12, 0.07, 600, 1, 0.3, { a: 0.02 }); })],
            schlabber: [-21, 1.1, b => { for (let i = 0; i < 5; i++) { const t = i * 0.19; ton(b, t, 0.09, [430, 760], 0.6, { a: 0.02, r: 0.04 }); rau(b, t, 0.1, [900, 1900], 1.5, 0.4, { a: 0.03, r: 0.04 }); } }],
            schluck: [-20, 0.8, b => [0, 0.23, 0.46].forEach((t, i) => { const f = 330 + i * 45; ton(b, t, 0.13, [[0, f * 1.2], [0.4, f * 0.8], [1, f * 1.8]], 1, { a: 0.015, r: 0.05, fm: [1, 0.7, 0] }); }), '', 0.4],
            hicks: [-20, 0.4, b => { kehle(b, 0, 0.12, { f0: [330, 640], F: vok('i', 'i'), tr: 1.25, a: 0.01, r: 0.012 }); holz(b, 0.12, 700, 0.03); }, '', 0.4],
            nies: [-19, 1.5, b => { kehle(b, 0, 0.26, { f0: [250, 320], F: vok('a', 'a'), tr: 1.2, hauch: 0.6, a: 0.08, r: 0.08, g: 0.5 }); kehle(b, 0.36, 0.3, { f0: [290, 400], F: vok('a', 'e'), tr: 1.2, hauch: 0.6, a: 0.08, r: 0.06, g: 0.7 }); rau(b, 0.8, 0.16, [2600, 2000], 0.8, 0.4, { a: 0.012, r: 0.06 }); kehle(b, 0.88, 0.26, { f0: [[0, 520], [0.2, 480], [1, 270]], F: vok('i', 'i'), tr: 1.2, hauch: 0.25, r: 0.15 }); }],
            schnarch: [-21, 2, b => { rau(b, 0, 0.8, [450, 780], 1.2, 1, { a: 0.3, r: 0.25, am: x => 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(x * 60)), 2) }); kehle(b, 0, 0.8, { f0: [62, 78], F: vok('o', 'oe'), rau: 0.8, hauch: 0.4, a: 0.25, r: 0.2, g: 1.6 }); ton(b, 1.05, 0.7, [[0, 700], [0.3, 1050], [1, 620]], 0.12, { a: 0.15, r: 0.35, vib: [6, 0.2] }); rau(b, 1.0, 0.8, 1100, 0.8, 0.13, { a: 0.2, r: 0.4 }); }],
            gaehn: [-21, 1.5, b => kehle(b, 0, 1.35, { f0: [[0, 250], [0.35, 370], [1, 165]], F: vok('a', 'a', 'o', 'u'), tr: 1.15, hauch: [[0, 0.7], [0.4, 0.3], [1, 0.8]], a: 0.25, r: 0.4 })],
            lachen: [-20, 1.2, b => haha(b, 0, zi(5, 6), z(170, 215), 1.08, 'a', 1, 0.165)],
            kichern: [-21, 1, b => haha(b, 0, zi(6, 7), z(370, 430), 1.35, 'i', 1, 0.115), '', 0.4],
            seufz: [-22, 1.1, b => kehle(b, 0, 0.95, { f0: [[0, 290], [0.2, 310], [1, 170]], F: vok('a', 'a', 'o'), tr: 1.15, hauch: [[0, 0.35], [1, 0.75]], a: 0.1, r: 0.4 })],
            staun: [-20, 1.3, b => [[205, 1.1, 0], [310, 1.33, 0.05], [122, 1, 0.03]].forEach(([f, tr, t]) => kehle(b, t, 1.1, { f0: [[0, f], [0.45, f * 1.5], [1, f * 0.95]], F: vok('u', 'o', 'o', 'u'), tr, hauch: 0.14, a: 0.12, r: 0.4 })), 'n'],
            jubel: [-19, 2.1, b => { for (let i = 0; i < 9; i++) { const f = z(170, 420); kehle(b, z(0, 0.4), z(0.9, 1.4), { f0: [[0, f], [0.25, f * 1.45], [1, f * 1.1]], F: r() < 0.6 ? vok('i', 'e', 'ae') : vok('u', 'a', 'a'), tr: 0.75 + f / 640, hauch: 0.15, a: 0.1, r: 0.5, vib: [z(4, 7), 0.4], g: 0.5 }); } for (let i = 0; i < 40; i++) { klatsch(b, 0.2 + z(0, 1.6), z(0.3, 0.9)); } }, 'n'],
            klatschen: [-20, 1.6, b => { for (let i = 0; i < 46; i++) { klatsch(b, z(0, 1.4), z(0.2, 0.9)); } }],
            pups: [-20, 0.6, b => kehle(b, 0, z(0.28, 0.42), { f0: [[0, z(150, 190)], [0.4, 125], [1, z(190, 250)]], F: [[0, 420, 900, 1900], [1, 620, 1150, 2100]], rau: 0.7, bw: 1.6, hell: 3000, r: 0.05 })],
            kuss: [-22, 0.3, b => { ton(b, 0, 0.09, [900, 1700], 0.6, { a: 0.03, r: 0.02 }); rau(b, 0.02, 0.08, [1500, 2600], 2, 0.4, { a: 0.04, r: 0.02 }); }],
            // animals
            frosch: [-20, 0.7, b => [0, 0.27].forEach(t => kehle(b, t, 0.19, { f0: [[0, 96], [0.5, 128], [1, 100]], F: [[0, 380, 850, 2200], [0.45, 820, 1350, 2500], [1, 520, 1000, 2300]], rau: 0.5, tr: 1.1, hell: 3200, r: 0.05 }))],
            grille: [-26, 0.9, b => [0, 0.27, 0.54].forEach(t => zirp(b, t, 3150))],
            eule: [-21, 1.8, b => [[0, 0.24], [0.5, 0.16], [0.74, 0.6]].forEach(([t, d]) => kehle(b, t, d, { f0: [[0, 365], [0.3, 412], [1, 360]], F: vok('u', 'u'), tr: 1.25, hauch: 0.2, hell: 1900, a: 0.05, r: d * 0.4, vib: d > 0.5 ? [7, 0.4] : null })), 'n', 0.6],
            rabe: [-21, 0.9, b => [0, 0.4].forEach(t => kehle(b, t, 0.28, { f0: [[0, 250], [0.3, 285], [1, 215]], F: [[0, 700, 1300, 2300], [0.4, 950, 1500, 2500], [1, 750, 1300, 2300]], rau: 0.85, hauch: 0.2, hell: 2600, r: 0.08 }))],
            huhn: [-20, 1.1, b => [[0, 0.07], [0.15, 0.07], [0.3, 0.07], [0.45, 0.34]].forEach(([t, d], i) => kehle(b, t, d, { f0: i < 3 ? [390, 330] : [[0, 400], [0.4, 640], [1, 420]], F: i < 3 ? vok('o', 'o') : vok('o', 'a', 'ae'), tr: 1.35, hauch: 0.1, rau: 0.15, r: d * 0.4 }))],
            hahn: [-20, 1.6, b => [[0, 0.13, 440, 520, 'i'], [0.17, 0.13, 540, 600, 'e'], [0.34, 0.12, 640, 700, 'i'], [0.5, 0.75, 760, 480, 'i']].forEach(([t, d, a, e, v], i) => kehle(b, t, d, { f0: i < 3 ? [a, e] : [[0, 690], [0.3, 800], [0.6, 760], [1, 430]], F: vok(v, i < 3 ? v : 'ae'), tr: 1.3, rau: 0.2, r: d * 0.35, vib: [9, 0.3] }))],
            ente: [-20, 0.9, b => [0, 0.23, 0.44].forEach((t, i) => kehle(b, t, 0.17, { f0: [238 - i * 14, 200 - i * 12], F: [[0, 600, 1300, 2300], [0.4, 980, 1650, 2600], [1, 700, 1400, 2300]], rau: 0.3, bw: 0.8, hell: 3300, g: 1 - i * 0.22, r: 0.05 }))],
            gans: [-20, 0.9, b => [0, 0.36].forEach((t, i) => kehle(b, t, 0.26, { f0: [[0, 270], [0.35, 420], [1, 330]], F: [[0, 500, 1100, 2300], [0.4, 850, 1400, 2500], [1, 650, 1250, 2300]], rau: 0.3, hauch: 0.12, g: 1 - i * 0.2, r: 0.08 }))],
            schaf: [-20, 1.1, b => kehle(b, 0, z(0.75, 0.95), { f0: [[0, 265], [0.2, 300], [1, 250]], F: [[0, 300, 1100, 2300], [0.12, 620, 1650, 2500], [1, 560, 1600, 2450]], tr: 1.1, vib: [7.5, 1.1], rau: 0.15, hauch: 0.1, a: 0.04, r: 0.2 })],
            schwein: [-20, 1, b => { [0, 0.24].forEach(t => { kehle(b, t, 0.16, { f0: [105, 85], F: [[0, 420, 1100, 2200], [1, 600, 1300, 2300]], rau: 0.9, hauch: 0.35, hell: 3000 }); rau(b, t, 0.15, 750, 1, 0.09, { am: x => 0.5 + 0.5 * Math.sin(x * 60) }); }); kehle(b, 0.5, 0.3, { f0: [[0, 260], [0.6, 560], [1, 430]], F: vok('o', 'i'), tr: 1.15, rau: 0.3, hauch: 0.1, g: 0.8, r: 0.08 }); }],
            pferd: [-20, 1.6, b => { kehle(b, 0, 1.15, { f0: [[0, 480], [0.12, 800], [0.5, 640], [1, 300]], F: [[0, 500, 1500, 2500], [0.2, 800, 1800, 2700], [1, 600, 1300, 2400]], vib: [11, 1.4], rau: 0.25, hauch: 0.12, a: 0.05, r: 0.25 }); rau(b, 1.2, 0.3, 700, 0.8, 0.4, { am: x => Math.pow(Math.sin(x * 22), 2) }); }],
            hund: [-19, 0.7, b => { const f = z(180, 230); wau(b, 0, f, 1); wau(b, 0.27, f * 1.06, 0.95, 0.2); }],
            katze: [-20, 1, b => { const f = z(440, 500); kehle(b, 0, z(0.62, 0.8), { f0: [[0, f], [0.3, f * 1.42], [0.65, f * 1.25], [1, f * 0.85]], F: [[0, 280, 1500, 2500], [0.15, 330, 2100, 2850], [0.45, 800, 1500, 2600], [0.8, 560, 950, 2400], [1, 400, 800, 2300]], tr: 1.3, amp: [[0, 0.3], [0.15, 0.8], [0.45, 1], [1, 0.5]], hauch: 0.06, a: 0.05, r: 0.2 }); }],
            schnurr: [-23, 1.9, b => { for (let i = 0; i < 46; i++) { const t = i * 0.04 + z(0, 0.002), e = 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * (i / 23 % 1)), 0.7); modal(b, t, [[165, 0.8, 0.05], [390, 0.8, 0.035], [620, 0.5, 0.03], [1050, 0.2, 0.02]], e * z(0.8, 1)); rau(b, t, 0.022, 750, 0.7, 0.18 * e, { k: 2 }); } }, '', 0.75],
            fauch: [-22, 0.8, b => { rau(b, 0, 0.65, [[0, 1500], [0.3, 2500], [1, 1600]], 0.7, 1, { a: 0.06, r: 0.35 }); rau(b, 0, 0.6, 800, 0.7, 0.4, { a: 0.06, r: 0.3 }); }],
            maus: [-22, 0.7, b => { for (let i = 0; i < 3; i++) { const f = z(1150, 1450); kehle(b, i * 0.14, 0.08, { f0: [[0, f], [0.4, f * 1.3], [1, f]], F: [[0, 700, 1500, 2700], [1, 700, 1500, 2700]], tr: 1.6, r: 0.03, hell: 2200 }); } }],
            biene: [-23, 1.5, b => { const l = z(0, 6); [1, 1.01].forEach(q => ton(b, 0, 1.4, x => q * 232 * (1 + 0.06 * Math.sin(x * 14 + l) - 0.07 * x), 0.5, { art: 'saege', a: 0.45, r: 0.6, trem: [21, 0.3] })); koerper(b, [[700, 3, 1], [1300, 3, 0.6]]); filtern(b, 'lp', 2200, 0.7); }, '', 0.4],
            drache: [-20, 1.7, b => { kehle(b, 0, 1, { f0: [[0, 82], [0.4, 118], [1, 74]], F: vok('u', 'o', 'a', 'o'), tr: 0.78, rau: 0.5, hauch: 0.15, hell: 3200, a: 0.12, r: 0.3 }); rau(b, 0.95, 0.5, [700, 1500], 0.7, 0.4, { a: 0.06, k: 2 }); for (let i = 0; i < 6; i++) { holz(b, z(1, 1.4), z(900, 1700), 0.12, 0.4); } }, 'n', 0.5],
            pfiff: [-22, 0.7, b => { const f = z(1150, 1300); ton(b, 0, 0.16, [f * 0.8, f * 1.25], 0.8, { a: 0.03, r: 0.05 }); ton(b, 0.24, 0.3, [[0, f], [0.4, f * 1.35], [1, f * 0.85]], 0.9, { a: 0.03, r: 0.12 }); rau(b, 0, 0.55, f, 2, 0.05, { a: 0.03 }); }],
            // screen buttons
            knopf: [-27, 0.2, b => { holz(b, 0, 640, 0.6); raschel(b, 0, 0.05, 0.4); ton(b, 0, 0.05, [420, 640], 0.4); }],
            auf: [-25, 0.7, b => { raschel(b, 0, 0.2, 0.35); note(b, 0.03, 'pizz', 67, 0.2, 0.7); note(b, 0.12, 'pizz', 72, 0.3, 0.8); }, 't'],
            zu: [-25, 0.7, b => { raschel(b, 0, 0.2, 0.35); note(b, 0.03, 'pizz', 72, 0.2, 0.7); note(b, 0.12, 'pizz', 67, 0.3, 0.8); }, 't']
        };
        function einzeln(name, v) { const alt = r; r = saat(name + '/' + v); const K = KLANG[name], b = leer(K[1]); K[2](b); r = alt; return fertig(b, K[0], 350, K[4]); }

        // ---------- ambience: seamless stereo loops, everything wraps around at the end ----------
        const N = 12 * SR, X = SR;                  // loop 12 s, cross-fade 1 s
        function matte(P, f, q, g, o = {}) {        // endless noise; f and g may be functions of the loop position (whole periods!)
            const fk = kurve(f), gk = kurve(g);
            for (const k of P) {
                const y = new Float32Array(N + X), fl = svf(o.typ || 'bp'); let e = 0, kg = 0.4; const kp = o.koern ? o.koern[0] / SR : 0, kd = o.koern ? Math.exp(-o.koern[0] / SR) : 0;
                for (let i = 0; i < N + X; i++) {
                    if (!(i & 63)) { const x = i / N % 1, ff = fk(x); fl.f(ff, q); e = gk(x) * (o.typ ? 1 : Math.min(5, Math.sqrt(6000 * q / ff))); }
                    let s = fl.x(r() * 2 - 1) * e; if (kp) { kg *= kd; if (r() < kp) { kg += r() * r() * 2.5; } s *= 1 - o.koern[1] + o.koern[1] * kg; } y[i] = s;
                }
                for (let i = 0; i < N; i++) { k[i] += i < X ? y[i] * Math.sqrt(i / X) + y[N + i] * Math.sqrt(1 - i / X) : y[i]; }
            }
        }
        function rein(P, q, t, pan, g) { const s = Math.round(t * SR), l = g * Math.cos((pan + 1) * Math.PI / 4), re = g * Math.sin((pan + 1) * Math.PI / 4); for (let i = 0; i < q.length; i++) { const j = (s + i) % N; P[0][j] += q[i] * l; P[1][j] += q[i] * re; } }
        const klangfern = new Map();
        function fern(name, v, lpf = 1800) { const s = name + v + lpf; if (!klangfern.has(s)) { const alt = r, b = hall(einzeln(name, v), 0.9, 0.55, lpf); r = alt; if (klangfern.size > 24) { klangfern.clear(); } klangfern.set(s, b); } return klangfern.get(s); }
        function streu(P, namen, n, g, lpf) { for (let i = 0; i < n; i++) { rein(P, fern(wahl(namen), zi(0, 1), lpf), z(0, 12), z(-0.85, 0.85), g * z(0.4, 1)); } }
        function streuKlein(P, n, d, g, mal) { for (let i = 0; i < n; i++) { const b = leer(d); mal(b, i / n); rein(P, b, z(0, 12), z(-0.9, 0.9), g * z(0.3, 1)); } }
        function gemurmel(P, arten, n, g, lpf) { for (let i = 0; i < n; i++) { const b = fertig(satz(wahl(arten), wahl(['normal', 'normal', 'freude'])), -20); rein(P, hall(b, 0.5, 0.5, lpf), i * 12 / n + z(0, 0.6), z(-0.9, 0.9), g * z(0.5, 1)); } }
        // three crickets, each with its own place, pitch and rhythm
        function grillen(P, g) { [[0.7, 2850, 13], [-0.75, 3180, 11], [0.1, 2620, 5]].forEach(([pan, f, n]) => { for (let i = 0; i < n; i++) { const b = leer(0.6), l = zi(1, 3); for (let k = 0; k < l; k++) { zirp(b, k * 0.19, f * z(0.99, 1.01)); } rein(P, b, i * 12 / n + z(0, 0.35), pan, g * z(0.4, 1)); } }); }
        const wog = (n, tiefe, p = 0) => x => 1 + tiefe * Math.sin(TAU * (n * x + p)) * 0.7 + tiefe * 0.3 * Math.sin(TAU * ((n * 2 + 1) * x + p * 3));
        const mal = (a, f) => x => a * f(x);
        const blasen = (P, n, g, a = 280, e = 800) => streuKlein(P, n, 0.12, g, b => blase(b, 0, z(a, e), 1));
        function toene(P, instrument, liste, n, g, lpf = 2200) { for (let i = 0; i < n; i++) { const m = wahl(liste), b = leer(3); note(b, 0, instrument, m, INSTR[instrument].halt ? 1.6 : 2, 0.5); rein(P, hall(b, 0.6, 0.45, lpf), i * 12 / n + z(0, 8 / n), z(-0.7, 0.7), g * z(0.4, 1)); } }
        const LEUTE = ['frau', 'mann', 'kind', 'alt', 'frau', 'hexe'], KATZEN = ['katze', 'katze', 'maus', 'hund'];
        const BETT = {
            markt: P => { gemurmel(P, LEUTE, 26, 0.7, 1500); matte(P, 700, 0.5, mal(0.02, wog(2, 0.4))); streu(P, ['holz', 'teller', 'schritt', 'muenze'], 12, 0.25); streu(P, ['glocke'], 2, 0.25, 1500); },
            kessel: P => { blasen(P, 130, 0.5, 240, 620); matte(P, 480, 0.7, mal(0.09, wog(3, 0.4))); matte(P, 1400, 0.6, 0.05, { koern: [22, 0.95] }); streuKlein(P, 40, 0.06, 0.25, b => holz(b, 0, z(700, 1700), 1, 0.35)); },
            gasse: P => { matte(P, x => 620 * wog(2, 0.3)(x), 1.4, mal(0.05, wog(1, 0.5))); streu(P, ['schritt'], 5, 0.6); toene(P, 'glockenspiel', [76, 79, 81, 83, 86], 9, 0.35); streu(P, ['knarz'], 1, 0.25, 1200); },
            schule: P => { gemurmel(P, ['kind', 'kind', 'kind', 'hexe'], 20, 0.8, 1900); streuKlein(P, 14, 0.2, 0.08, b => rau(b, 0, 0.16, [1500, 2100], 2, 1, { a: 0.02, koern: [300, 0.6] })); streu(P, ['papier', 'kichern', 'holz'], 7, 0.3); },
            daecher: P => { matte(P, x => 700 * wog(1, 0.35)(x), 1.6, mal(0.09, wog(2, 0.6))); matte(P, 1500, 0.7, mal(0.025, wog(3, 0.6, 0.3))); for (let i = 0; i < 5; i++) { rein(P, hall(fertig(satz('vogel', 'normal'), -22), 0.8, 0.65, 2400), z(0, 12), z(-0.9, 0.9), z(0.2, 0.5)); } },
            laden: P => { gemurmel(P, KATZEN, 7, 0.5, 1700); matte(P, 600, 0.5, 0.025); streu(P, ['muenze', 'papier', 'holz', 'teller', 'platsch'], 10, 0.35); streu(P, ['gloeckchen'], 1, 0.3); },
            cafe: P => { gemurmel(P, ['katze', 'frau', 'katze', 'alt'], 16, 0.5, 1300); streu(P, ['teller', 'glas', 'teller', 'schluck'], 13, 0.35, 2400); matte(P, 520, 0.6, mal(0.03, wog(2, 0.3))); streu(P, ['schnurr'], 2, 0.6, 1500); },
            fabrik: P => { for (let i = 0; i < 48; i++) { const t = i * 0.25, b = leer(0.4); if (i % 4 === 0) { bums(b, 0, 160, 0.9); holz(b, 0, 380, 0.5, 1.4); } else if (i % 4 === 2) { holz(b, 0, 520, 0.7, 1.2); } else { holz(b, 0, i % 8 === 1 ? 760 : 690, 0.3); } if (i % 8 === 6) { rau(b, 0.02, 0.3, [900, 1700], 0.6, 0.35, { a: 0.04, k: 2 }); } rein(P, hall(b, 0.3, 0.35, 2600), t, i % 4 === 2 ? 0.4 : -0.25, 1); } matte(P, 520, 0.8, 0.04); for (let i = 0; i < 6; i++) { const b = leer(1.2); knarren(b, 0, 1, [26, 34], 0.25); rein(P, b, i * 2 + 0.5, 0.5, 0.4); } },
            konzert: P => { matte(P, 560, 0.5, mal(0.05, wog(2, 0.4))); gemurmel(P, KATZEN, 5, 0.25, 1000); toene(P, 'geige', [57, 60, 65, 69, 72], 7, 0.5, 1600); toene(P, 'klarinette', [65, 69, 72, 67], 3, 0.35, 1600); streu(P, ['papier', 'knarz'], 4, 0.25); },
            kueche: P => { matte(P, 2100, 0.6, mal(0.07, wog(3, 0.35)), { koern: [500, 0.6] }); blasen(P, 50, 0.4, 300, 700); for (let k = 0; k < 3; k++) { const t0 = z(0, 12); for (let i = 0; i < 7; i++) { const b = leer(0.15); holz(b, 0, 480, 1); rein(P, b, t0 + i * 0.17, 0.5, 0.35); } } streu(P, ['teller', 'metall', 'glas'], 8, 0.25, 2000); },
            saal: P => { matte(P, 460, 0.5, mal(0.06, wog(1, 0.4))); toene(P, 'geige', [62, 66, 69, 74, 78], 9, 0.55, 1500); toene(P, 'cembalo', [62, 66, 69, 74, 76], 10, 0.3, 1500); gemurmel(P, ['frau', 'mann', 'alt'], 7, 0.3, 900); streu(P, ['schritt'], 3, 0.4); },
            kerker: P => { matte(P, 430, 1.2, mal(0.07, wog(1, 0.5))); for (let i = 0; i < 12; i++) { rein(P, hall(einzeln('tropf', zi(0, 3)), 1.2, 0.7, 3000), z(0, 12), z(-0.8, 0.8), z(0.2, 0.7)); } streu(P, ['maus', 'knarz', 'metall'], 4, 0.25, 1600); },
            stall: P => { for (let i = 0; i < 3; i++) { const b = leer(4); rau(b, 0, 1.7, [430, 760], 1, 0.9, { a: 0.8, r: 0.7 }); rau(b, 2, 1.8, [700, 400], 0.9, 0.7, { a: 0.5, r: 1.1 }); kehle(b, 0, 1.6, { f0: [64, 80], F: vok('o', 'oe'), rau: 0.7, hauch: 0.3, a: 0.6, r: 0.6, g: 1.2 }); rein(P, b, i * 4, -0.1, 0.6); } matte(P, 1500, 0.6, 0.02, { koern: [30, 0.9] }); streu(P, ['papier', 'schnee'], 6, 0.35, 2000); },
            garten: P => { for (let i = 0; i < 9; i++) { rein(P, hall(fertig(satz('vogel', wahl(['freude', 'normal'])), -22), 0.6, 0.4, 3200), i * 1.33 + z(0, 0.7), z(-0.9, 0.9), z(0.3, 0.8)); } matte(P, 1200, 0.6, 0.035, { koern: [120, 0.6] }); blasen(P, 70, 0.18, 500, 1300); rein(P, einzeln('biene', 0), 2, -0.6, 0.5); rein(P, einzeln('biene', 1), 8, 0.5, 0.5); },
            wald: P => { matte(P, x => 520 * wog(1, 0.25)(x), 1.2, mal(0.06, wog(2, 0.6))); grillen(P, 0.07); rein(P, fern('eule', 0, 1300), 3.5, -0.5, 0.6); streu(P, ['blatt', 'knarz'], 4, 0.4); },
            see: P => { matte(P, x => 750 * wog(4, 0.35)(x), 0.7, x => 0.10 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 4 * x), 1.6) + 0.015); matte(P, x => 1100 * wog(3, 0.3)(x), 0.7, x => 0.05 * Math.pow(0.5 + 0.5 * Math.sin(TAU * (3 * x + 0.3)), 1.6)); blasen(P, 30, 0.25, 350, 800); for (let i = 0; i < 7; i++) { rein(P, fern('frosch', zi(0, 2), 1900), z(0, 12), z(-0.9, 0.9), z(0.2, 0.6)); } },
            bruecke: P => { matte(P, 700, 0.8, 0.06, { koern: [40, 0.4] }); matte(P, 1500, 0.8, 0.03, { koern: [90, 0.6] }); blasen(P, 170, 0.3, 350, 1100); streu(P, ['knarz', 'stein'], 4, 0.3, 1500); },
            pilze: P => { toene(P, 'pizz', [60, 62, 64, 67, 72, 74, 76], 12, 0.6, 2600); streuKlein(P, 16, 0.3, 0.35, b => ton(b, 0, 0.2, [z(350, 700), z(600, 1300)], 1, { a: 0.02, r: 0.12, fm: [1, 0.5, 0] })); for (let i = 0; i < 6; i++) { rein(P, hall(einzeln('tropf', i), 0.8, 0.6, 2600), z(0, 12), z(-0.8, 0.8), 0.35); } matte(P, x => 560 * wog(3, 0.3)(x), 2, mal(0.03, wog(2, 0.6))); },
            uhren: P => { [[12, 1250, 0.5, -0.6], [15, 900, 0.5, 0.5], [18, 1700, 0.3, 0.1], [24, 1100, 0.3, 0.8], [8, 560, 0.8, -0.2]].forEach(([n, f, g, p]) => { for (let i = 0; i < n * 2; i++) { const b = leer(0.2); holz(b, 0, i % 2 ? f * 0.82 : f, 1, 0.8); rein(P, b, i * 6 / n, p, g * 0.6); } }); streu(P, ['zahnrad'], 2, 0.4, 1800); rein(P, fern('gloeckchen', 0, 2200), 5, 0.6, 0.3); matte(P, 500, 0.6, 0.02); },
            tee: P => { streu(P, ['teller', 'glas', 'schluck', 'teller', 'giessen'], 15, 0.4, 2600); const l = [60, 64, 67, 64, 62, 60]; l.forEach((m, i) => { const b = leer(1.2); kehle(b, 0, 0.9, { f0: hz(m), F: [[0, 420, 1000, 2200], [1, 420, 950, 2200]], tr: 1.15, bw: 1.6, hell: 2600, vib: [5, 0.2], a: 0.1, r: 0.25 }); rein(P, hall(b, 0.5, 0.4, 1600), i * 0.9 + 2, -0.4, 0.5); }); gemurmel(P, ['frau', 'maus', 'alt', 'mann'], 9, 0.4, 1500); matte(P, 700, 0.5, 0.02); },
            treppen: P => { for (let i = 0; i < 12; i++) { const h = i % 2, b = leer(1.4), f = z(0.9, 1.1); kehle(b, 0, 1.2, { f0: h ? [240 * f, 420 * f] : [420 * f, 230 * f], F: h ? vok('u', 'o', 'a') : vok('a', 'o', 'u'), hauch: 0.75, tr: 1.15, a: 0.3, r: 0.5 }); rein(P, hall(b, 0.8, 0.6, 2200), i + z(0, 0.4), z(-0.9, 0.9), 0.6); } for (let k = 0; k < 4; k++) { for (let i = 0; i < 6; i++) { const b = leer(0.2); holz(b, 0, 420 * Math.pow(1.12, k % 2 ? 6 - i : i), 1); rein(P, b, k * 3 + 0.5 + i * 0.22, (i - 3) / 4, 0.18); } } matte(P, 520, 1.5, mal(0.03, wog(2, 0.5))); },
            jahrmarkt: P => { gemurmel(P, ['kind', 'frau', 'mann', 'kind'], 22, 0.6, 1300); toene(P, 'drehorgel', [55, 59, 62, 67, 71, 74], 12, 0.4, 1100); streu(P, ['kichern', 'jubel', 'trommel', 'klatschen'], 5, 0.25, 1300); matte(P, 700, 0.5, 0.03); },
            wolken: P => { matte(P, x => 820 * wog(1, 0.3)(x), 2, mal(0.08, wog(2, 0.6))); matte(P, x => 1300 * wog(2, 0.2, 0.4)(x), 1.4, mal(0.04, wog(1, 0.7, 0.5))); toene(P, 'glas', [67, 71, 74, 79], 5, 0.4, 2400); toene(P, 'glockenspiel', [79, 81, 83, 86], 5, 0.18, 2600); },
            spiegel: P => { toene(P, 'glas', [67, 69, 71, 74, 79, 81], 10, 0.6, 3000); streuKlein(P, 14, 1.2, 0.2, b => { const f = hz(wahl([79, 81, 83, 86, 91])); modal(b, 0, [[f, 1, 0.9], [f * 2.3, 0.2, 0.3]], 1); }); matte(P, x => 1100 * wog(2, 0.3)(x), 4, mal(0.02, wog(3, 0.6))); streu(P, ['kichern'], 1, 0.25, 1600); },
            schiff: P => { for (let i = 0; i < 6; i++) { const b = leer(1.8); knarren(b, 0, z(1, 1.6), [[0, 16], [0.5, 34], [1, 18]], 0.7, [400, 800, 1250]); rein(P, hall(b, 0.4, 0.3, 2000), i * 2 + z(0, 0.5), z(-0.7, 0.7), 0.7); } matte(P, 620, 0.9, x => 0.05 * (0.6 + 0.4 * Math.sin(TAU * 36 * x))); matte(P, 1500, 0.8, x => 0.025 * (0.6 + 0.4 * Math.sin(TAU * 36 * x)), { koern: [200, 0.5] }); for (let i = 0; i < 24; i++) { const b = leer(0.2); holz(b, 0, i % 2 ? 640 : 820, 1, 0.7); rein(P, b, i * 0.5, 0.3, 0.14); } matte(P, 480, 0.6, mal(0.03, wog(2, 0.6))); },
            nacht: P => { grillen(P, 0.06); matte(P, x => 480 * wog(1, 0.2)(x), 1, mal(0.05, wog(2, 0.5))); rein(P, fern('eule', 1, 1200), 7, 0.6, 0.35); },
            zimmer: P => { for (let i = 0; i < 24; i++) { const b = leer(0.2); holz(b, 0, i % 2 ? 760 : 920, 1, 0.9); rein(P, b, i * 0.5, 0.35, 0.3); } matte(P, 450, 0.6, mal(0.03, wog(1, 0.3))); matte(P, 1100, 0.6, 0.012, { koern: [12, 0.95] }); streu(P, ['knarz', 'papier'], 3, 0.25, 1500); },
            buch: P => { matte(P, x => 520 * wog(3, 0.2)(x), 0.7, mal(0.09, wog(5, 0.35))); streuKlein(P, 60, 0.07, 0.4, b => { holz(b, 0, z(600, 1900), Math.pow(r(), 2), 0.35); }); matte(P, 1300, 0.6, 0.035, { koern: [16, 0.96] }); streu(P, ['papier', 'blaettern'], 3, 0.35, 2200); }
        };
        function bett(name) {
            r = saat(name); const P = [new Float32Array(N), new Float32Array(N)]; BETT[name](P); for (const k of P) { schlank(k, 0.6); }
            const m = new Float32Array(N); for (const k of P) { filtern(k, 'hp', 90, 0.7); } for (let i = 0; i < N; i++) { m[i] = P[0][i] + P[1][i]; }
            const g = 0.92 * Math.pow(10, (-33.5 - Math.max(pegel(m, 350, 0.75), pegel(m, 350, 0.97) - 2.5) + 3) / 20); let i;
            for (const k of P) { for (i = 0; i < N; i++) { const x = k[i] * g, a = Math.abs(x); k[i] = a > 0.15 ? Math.sign(x) * (0.15 + 0.1 * Math.tanh((a - 0.15) / 0.1)) : x; } for (i = 0; i < 32; i++) { const d = (k[N - 1] - k[0]) / 2 * (1 - i / 32); k[i] += d; k[N - 1 - i] -= d; } }
            return P;
        }
        // keys: e:name:variant one-shot, f:name:variant far one-shot, s:art:laune:variant voice, i:instrument:midi, b:name ambience
        function mach(schl) {
            const [k, a, b, c] = schl.split(':');
            if (k === 'e') { return [einzeln(a, b)]; }
            if (k === 'f') { return [fertig(hall(einzeln(a, b), 1, 0.55, 1900), -21)]; }
            if (k === 's') { r = saat(schl); return [fertig(satz(a, b), -20, 350, b === 'staunen' ? (a === 'riese' || a === 'drache' ? 0.96 : 0.82) : ({ riese: 0.85, drache: 0.85, geist: 0.75, eule: 0.75, alt: 0.75, mann: 0.65, schwein: 0.75 })[a] || 0.5)]; }
            if (k === 'i') { return [instr(a, +b)]; }
            return bett(a);
        }
        return {
            SR, mach, namen: Object.keys(KLANG), arten: Object.keys(ARTEN).concat('vogel'), launen: Object.keys(LAUNEN), betten: Object.keys(BETT),
            merkmal: Object.fromEntries(Object.entries(KLANG).map(([n, k]) => [n, k[3] || ''])), instr: Object.fromEntries(Object.entries(INSTR).map(([n, i]) => [n, { halt: !!i.halt, eins: !!i.eins, l: i.l }]))
        };
    }

    // =====================================================================================================================
    // 2. Scores. Everything original. Melody: note:beats (default 1), '-' = rest, '|' = bar line; sections have 8 bars, chords one entry per bar
    //    ('Am,D7' = two in one bar). spuren = layers: i instrument (a list alternates per section), art = what it plays, ab = from which
    //    share of solved riddles (stufe) it joins, g level, pan, lo = lowest note, the rest depends on art.
    // =====================================================================================================================
    const THEMEN = {
        // sly minor waltz
        hexenmarkt: { grund: -5, tk: 3, bpm: 142, laut: 1.3, form: ['A', 'A2', 'B', 'A', 'C', 'A2', 'B', 'A2'], teile: {
            A: ['Em B7 C7 B7 Em Am B7 Em', 'b4 e5 g5 | f#5:2 d#5 | e5 g5 bb5 | a5:2 f#5 | g5 e5 b4 | c5:2 a4 | b4 d#5 f#5 | e5:3'],
            A2: ['Em B7 C7 B7 Am Em B7 Em', 'b4 e5 g5 | f#5:2 d#5 | e5 g5 bb5 | a5:2 b5 | c6 a5 e5 | b5 g5 e5 | f#5 d#5 b4 | e5:2 -'],
            B: ['G G D7 D7 Am Em C7 B7', 'd5 g5 b5 | a5:.5 b5:.5 g5:2 | c6 a5 f#5 | a5:2 d5 | c5 e5 a5 | g5:2 e5 | bb4 e5 g5 | f#5:2 b4'],
            C: ['Am Am Em Em F F B7 B7', 'a4:2 c5 | e5:3 | g5:2 f#5 | e5:3 | f5:2 a5 | c6:2 a5 | b5:1.5 a5:.5 f#5 | d#5:2 b4'] },
        spuren: [
            { i: 'pizz', art: 'bass', ab: 0, g: 0.34, pan: -0.1, lo: 40, muster: [[[0, 0, 0.9]], [[0, 1, 0.9]]] }, { i: 'pizz', art: 'akk', ab: 0, g: 0.12, pan: 0.25, lo: 57, auf: [1, 2], d: 0.35 },
            { i: ['klarinette', 'klarinette', 'geige'], art: 'mel', ab: 0, g: 0.3, pan: -0.2, okt: -12, kurz: 0.86 }, { i: 'celesta', art: 'mel', ab: 0.12, g: 0.16, pan: 0.4, okt: 0, nur: 0.75 },
            { i: 'fagott', art: 'gegen', ab: 0.3, g: 0.2, pan: 0.15, lo: 45 }, { i: 'streicher', art: 'flaeche', ab: 0.48, g: 0.075, pan: -0.35, lo: 55 },
            { i: 'spieluhr', art: 'arp', ab: 0.65, g: 0.085, pan: 0.5, lo: 71, schritt: 0.5, folge: [0, 2, 1, 3, 2, 1], d: 0.6 }, { art: 'schlag', ab: 0.82, g: 0.13, pan: 0.1, folge: [[0, 'trommel', 0.7], [1, 'tamburin', 0.6], [2, 'tamburin', 0.8]] }] },
        // soft swing at midnight
        katzenstadt: { grund: 5, tk: 4, bpm: 108, sw: 0.64, laut: 1.3, form: ['A', 'A2', 'B', 'A2'], teile: {
            A: ['Fmaj7 Dm7 Gm7 C7 Fmaj7 D7 Gm7,C7 F6', '-:.5 c5:.5 a4:.5 c5:.5 e5 c5 | d5:1.5 c5:.5 a4:2 | -:.5 d5:.5 bb4:.5 d5:.5 f5 d5 | e5:1.5 d5:.5 c5:2 | -:.5 c5:.5 e5:.5 g5:.5 a5 g5 | f#5:1.5 a5:.5 c5:2 | bb4:.5 d5:.5 f5:.5 a5:.5 g5 e5 | f5:3 -'],
            A2: ['Fmaj7 Dm7 Gm7 C7 Fmaj7 D7 Gm7,C7 F6', '-:.5 c5:.5 a4:.5 c5:.5 e5 c5 | d5:1.5 c5:.5 a4:2 | -:.5 d5:.5 bb4:.5 d5:.5 f5 d5 | e5:1.5 d5:.5 c5:2 | -:.5 c5:.5 e5:.5 g5:.5 a5 c6 | a5:1.5 f#5:.5 d5:2 | bb5:.5 a5:.5 g5:.5 f5:.5 e5 g5 | f5:2.5 c5:.5 f5'],
            B: ['Bbmaj7 Bbm6 Am7 D7 Gm7 C7 Am7,D7 Gm7,C7', 'd5:1.5 f5:.5 a5:2 | g5:1.5 f5:.5 db5:2 | c5:1.5 e5:.5 g5:2 | f#5:1.5 e5:.5 c5:2 | bb4:1.5 d5:.5 f5:2 | e5 g5 bb5 g5 | a5 e5 f#5 c5 | d5 bb4 e5 c5'] },
        spuren: [
            { i: 'bass', art: 'gehen', ab: 0, g: 0.36, pan: 0, lo: 36 }, { i: ['vibraphon', 'klarinette', 'vibraphon', 'vibraphon'], art: 'mel', ab: 0, g: 0.3, pan: 0.2, okt: 0, kurz: 0.95 }, { art: 'schlag', ab: 0, g: 0.075, pan: -0.3, folge: [[0, 'besenlang', 0.7], [1, 'besen', 1], [1.5, 'besen', 0.5], [2, 'besenlang', 0.7], [3, 'besen', 1], [3.5, 'besen', 0.5]] },
            { i: 'klavier', art: 'akk', ab: 0.18, g: 0.1, pan: -0.4, lo: 56, auf: [0.5, 2.5], auf2: [1.5, 3], d: 0.45 }, { i: 'akkordeon', art: 'gegen', ab: 0.36, g: 0.13, pan: 0.35, lo: 55 },
            { i: 'streicher', art: 'flaeche', ab: 0.52, g: 0.06, pan: -0.15, lo: 57 }, { i: 'pizz', art: 'arp', ab: 0.68, g: 0.12, pan: 0.5, lo: 64, schritt: 0.5, folge: [null, 0, null, 2, 1, null, 3, null], d: 0.4 }, { i: 'glockenspiel', art: 'funkeln', ab: 0.84, g: 0.07, pan: -0.5, lo: 77, p: 0.22 }, { art: 'schlag', ab: 0.75, g: 0.13, pan: 0.1, folge: [[1, 'tick', 0.6], [3, 'tick', 0.7], [3.5, 'tack', 0.4]] }] },
        // baroque dance
        schloss: { grund: 2, tk: 4, bpm: 100, laut: 1.38, form: ['A', 'A2', 'B', 'A2'], teile: {
            A: ['D G A7 D Bm Em A7 D', 'd5 f#5:.5 g5:.5 a5 f#5 | b5:1.5 a5:.5 g5 d5 | e5 g5:.5 f#5:.5 e5 c#5 | d5:1.5 e5:.5 f#5:2 | f#5 b5:.5 a5:.5 b5 d5 | e5 g5:.5 f#5:.5 g5 b5 | a5 g5:.5 f#5:.5 e5 c#5 | d5:4'],
            A2: ['D G A7 D Bm Em A7 D', 'd5:.5 e5:.5 f#5:.5 g5:.5 a5 d6 | b5:.5 c#6:.5 d6:.5 b5:.5 g5 b5 | a5:.5 b5:.5 a5:.5 g5:.5 e5 c#5 | f#5:.5 e5:.5 d5:.5 e5:.5 f#5:2 | b5:.5 a5:.5 f#5:.5 a5:.5 b5 f#5 | g5:.5 f#5:.5 e5:.5 f#5:.5 g5 b5 | a5:.5 g5:.5 f#5:.5 e5:.5 a5 c#5 | d5:4'],
            B: ['Bm F#m G D Em Bm E7 A7', 'b5:1.5 a5:.5 f#5 d5 | c#5:1.5 d5:.5 f#5 a5 | b5 a5:.5 g5:.5 d5 g5 | f#5:2.5 e5:.5 d5 | g5:1.5 f#5:.5 e5 b5 | d6:1.5 c#6:.5 b5 f#5 | g#5 b5:.5 a5:.5 g#5 e5 | a5:3 -'] },
        spuren: [
            { i: 'cembalo', art: 'arp', ab: 0, g: 0.13, pan: -0.3, lo: 57, schritt: 0.5, folge: [0, 2, 1, 3, 2, 3, 1, 2], d: 0.45 }, { i: 'fagott', art: 'bass', ab: 0, g: 0.165, pan: -0.05, lo: 38, muster: [[[0, 0, 0.9], [1, 0, 0.45], [2, 1, 0.9], [3, 3, 0.8]], [[0, 0, 0.9], [2, 3, 0.9], [3, 1, 0.8]]] },
            { i: 'blockfloete', art: 'mel', ab: 0, g: 0.24, pan: 0.2, okt: 0, kurz: 0.88 }, { i: 'streicher', art: 'flaeche', ab: 0.16, g: 0.085, pan: 0.05, lo: 57 }, { i: 'geige', art: 'gegen', ab: 0.33, g: 0.15, pan: -0.45, lo: 62 }, { i: 'pizz', art: 'akk', ab: 0.5, g: 0.1, pan: 0.45, lo: 62, auf: [1, 3], d: 0.35 },
            { i: 'geige', art: 'terz', ab: 0.65, g: 0.13, pan: 0.45, okt: 0, kurz: 0.88 }, { i: 'pauke', art: 'bass', ab: 0.8, g: 0.15, pan: 0, lo: 38, muster: [[[0, 0, 1]], [[0, 0, 1], [3, 1, 0.5], [3.5, 1, 0.5]]] }, { i: 'glockenspiel', art: 'mel', ab: 0.9, g: 0.06, pan: -0.2, okt: 0, nur: 1 }] },
        // music box in seven, unit = eighth note
        wunderland: { grund: 0, tk: 7, bpm: 204, laut: 1.4, form: ['A', 'A2', 'B', 'A', 'A2'], teile: {
            A: ['C D C Eb F Ab G7 C', 'e5:2 g5:2 c6 b5 g5 | f#5:2 a5:2 d6:3 | e5:2 g5:2 c6 b5 c6 | bb5:2 g5:2 eb5:3 | a5:2 f5:2 c5 d5 f5 | eb5:2 ab5:2 c6:3 | b5:2 g5:2 f5 d5 b4 | c5:4 -:3'],
            A2: ['C D C Eb F Ab G7 C', 'g5:2 e5:2 c5 d5 e5 | f#5:2 d5:2 a5:3 | g5:2 c6:2 e6 d6 c6 | bb5:2 g5:2 bb5:3 | a5 c6 a5 f5:2 g5 a5 | ab5:2 eb5:2 c6:3 | b5:2 d6:2 b5 g5 f5 | e5:4 -:3'],
            B: ['Am E7 F C Dm Ab Db G7', 'c5:2 e5:2 a5:3 | g#5:2 e5:2 b4:3 | a4:2 c5:2 f5:3 | e5:2 g5:2 c5:3 | d5:2 f5:2 a5 g5 f5 | eb5:2 c5:2 ab5:3 | db5:2 f5:2 ab5:3 | g5:2 b4:2 d5:3'] },
        spuren: [
            { i: 'spieluhr', art: 'mel', ab: 0, g: 0.26, pan: 0.2, okt: 0, kurz: 2 }, { i: 'fagott', art: 'bass', ab: 0, g: 0.18, pan: -0.2, lo: 40, muster: [[[0, 0, 1], [4, 1, 1.2]], [[0, 0, 1], [2, 3, 0.8], [4, 1, 1.6]]] }, { i: 'pizz', art: 'akk', ab: 0.1, g: 0.11, pan: 0.35, lo: 60, auf: [2, 5, 6], d: 0.7 },
            { i: 'celesta', art: 'arp', ab: 0.28, g: 0.09, pan: -0.45, lo: 67, schritt: 1, folge: [0, null, 1, null, 2, 3, 1], d: 1.5 }, { i: 'klarinette', art: 'gegen', ab: 0.44, g: 0.17, pan: 0.1, lo: 53 }, { art: 'schlag', ab: 0.58, g: 0.13, pan: 0.5, folge: [[0, 'tack', 1], [2, 'tick', 0.7], [4, 'tack', 0.8], [5, 'tick', 0.45], [6, 'tick', 0.6]] },
            { i: 'glas', art: 'flaeche', ab: 0.72, g: 0.07, pan: -0.1, lo: 60 }, { i: 'blockfloete', art: 'terz', ab: 0.86, g: 0.12, pan: -0.35, okt: 0, kurz: 0.8 }] },
        // night forest: slow, wide
        zauberwald: { grund: -7, tk: 4, bpm: 69, laut: 1.5, form: ['A', 'B', 'A2'], teile: {
            A: ['Dm9 G Dm9 Am7 Bbmaj7 F Gm7 Am7', 'a4:3 d5 | e5:2 d5 b4 | a4:3 f4 | g4:3 e4 | bb4:2 d5 f5 | c5:3 a4 | bb4:2 g4 bb4 | a4:4'],
            B: ['F C Gm7 Dm Bbmaj7 C Dm7 A', 'c5:2 f5 a5 | g5:3 e5 | f5:2 d5 bb4 | a4:4 | d5:2 f5 a5 | g5:2 e5 c5 | f5:2 e5 d5 | c#5:4'],
            A2: ['Dm9 G Dm9 Am7 Bbmaj7 F Gm7,C Dm', 'a4:2 d5 e5 | g5:2 d5 b4 | f5:3 e5 | c5:2 e5 g5 | f5:2 d5 bb4 | a4:2 c5 f5 | d5:2 e5 c5 | d5:4'] },
        spuren: [
            { i: 'harfe', art: 'arp', ab: 0, g: 0.17, pan: -0.25, lo: 50, schritt: 0.5, folge: [0, 2, 3, 4, 5, 4, 3, 2], d: 2.2 }, { i: ['floete', 'klarinette', 'floete'], art: 'mel', ab: 0, g: 0.25, pan: 0.15, okt: 0, kurz: 1 }, { i: 'glas', art: 'flaeche', ab: 0, g: 0.06, pan: 0.3, lo: 60, n: 3 },
            { i: 'streicher', art: 'flaeche', ab: 0.18, g: 0.085, pan: -0.35, lo: 48, n: 3 }, { i: 'celesta', art: 'funkeln', ab: 0.36, g: 0.09, pan: 0.5, lo: 74, p: 0.35 }, { i: 'geige', art: 'gegen', ab: 0.54, g: 0.13, pan: -0.1, lo: 57 },
            { i: 'spieluhr', art: 'arp', ab: 0.7, g: 0.07, pan: -0.5, lo: 74, schritt: 1, folge: [null, 1, 3, 2], d: 2 }, { art: 'schlag', ab: 0.86, g: 0.13, pan: 0, folge: [[0, 'trommel', 0.8], [2.5, 'trommel', 0.45], [3, 'triangel', 0.25]] }] },
        // little barrel organ
        jahrmarkt: { grund: -5, tk: 3, bpm: 158, laut: 1.65, form: ['A', 'A2', 'B', 'B2', 'A', 'A2', 'C', 'A2'], teile: {
            A: ['G G Am Am D7 D7 G D7', 'd5 g5 b5 | d6:2 b5 | c6 b5 a5 | e5:3 | f#5 a5 c6 | d6:2 c6 | b5 d6 b5 | a5:2 -'],
            A2: ['G G Am Am D7 D7 G G', 'd5 g5 b5 | d6:2 b5 | c6 b5 a5 | e6:3 | d6 c6 a5 | f#5:2 a5 | g5 b5 g5 | g5:2 -'],
            B: ['C C G G A7 A7 D7 D7', 'e5 g5 c6 | e6:2 c6 | d6 b5 g5 | b5:3 | c#6 e6 c#6 | a5:2 g5 | f#5 a5 c6 | a5:3'],
            B2: ['C Cm G E7 Am D7 G G', 'e6 c6 g5 | eb6:2 c6 | d6 b5 g5 | g#5:2 b5 | c6 b5 a5 | f#5:2 a5 | g5 d5 g5 | b5:2 -'],
            C: ['Em Em B7 B7 C G D7 D7', 'g5:2 e5 | b5:2 g5 | f#5 a5 b5 | d#5:3 | e5 g5 c6 | b5:2 g5 | a5 f#5 d5 | c6:2 a5'] },
        spuren: [
            { i: 'drehorgel', art: 'mel', ab: 0, g: 0.24, pan: 0.1, okt: -12, kurz: 0.86 }, { i: 'drehorgel', art: 'bass', ab: 0, g: 0.2, pan: -0.2, lo: 43, muster: [[[0, 0, 0.8]], [[0, 1, 0.8]]] }, { i: 'drehorgel', art: 'akk', ab: 0, g: 0.07, pan: 0.3, lo: 59, auf: [1, 2], d: 0.45 },
            { i: 'glockenspiel', art: 'mel', ab: 0.12, g: 0.1, pan: -0.4, okt: 0, nur: 0.8 }, { i: 'akkordeon', art: 'terz', ab: 0.3, g: 0.13, pan: 0.4, okt: -12, kurz: 0.86 }, { art: 'schlag', ab: 0.46, g: 0.14, pan: 0, folge: [[0, 'trommel', 0.8], [1, 'tamburin', 0.5], [2, 'tamburin', 0.6]] },
            { i: 'klarinette', art: 'gegen', ab: 0.62, g: 0.15, pan: -0.3, lo: 55 }, { i: 'floete', art: 'arp', ab: 0.78, g: 0.09, pan: 0.5, lo: 71, schritt: 0.5, folge: [null, null, 0, 1, 2, 3], d: 0.3 }, { art: 'schlag', ab: 0.9, g: 0.12, pan: 0.4, folge: [[0, 'triangel', 0.6]] }] },
        // start screen: lullaby
        buch: { grund: 5, tk: 3, bpm: 86, laut: 1.5, form: ['A', 'A2', 'B', 'A2'], teile: {
            A: ['F Bb F C7 F Dm Gm C7', 'c5:2 f5 | d5:2 f5 | a5:2 g5 | e5:3 | c5:2 f5 | a5:2 f5 | g5 bb5 d5 | c5:3'],
            A2: ['F Bb F C7 F Bb C7 F', 'c5:2 f5 | d5:2 f5 | a5:2 c6 | bb5:2 g5 | a5 f5 c5 | d5:2 f5 | e5 g5 c5 | f5:3'],
            B: ['Bb F Gm Dm Bb F G7 C7', 'bb5:2 f5 | a5:2 f5 | g5 d5 bb4 | a4:2 d5 | f5:2 d5 | c5:2 a5 | b4 d5 g5 | e5:2 c5'] },
        spuren: [
            { i: 'spieluhr', art: 'mel', ab: 0, g: 0.27, pan: 0.15, okt: 0, kurz: 2.5 }, { i: 'harfe', art: 'arp', ab: 0, g: 0.15, pan: -0.25, lo: 48, schritt: 1, folge: [0, 2, 3], d: 2.4 }, { i: 'glas', art: 'flaeche', ab: 0, g: 0.045, pan: 0.3, lo: 60 }, { i: 'celesta', art: 'arp', ab: 0.2, g: 0.075, pan: 0.45, lo: 72, schritt: 0.5, folge: [null, null, null, 1, 2, 3], d: 1.2 },
            { i: 'streicher', art: 'flaeche', ab: 0.4, g: 0.08, pan: -0.3, lo: 53 }, { i: 'floete', art: 'gegen', ab: 0.6, g: 0.15, pan: -0.1, lo: 60 }, { i: 'pizz', art: 'bass', ab: 0.75, g: 0.18, pan: 0, lo: 41, muster: [[[0, 0, 1]], [[0, 0, 1], [2, 1, 1]]] }, { i: 'spieluhr', art: 'mel', ab: 0.9, g: 0.09, pan: -0.5, okt: 12, nur: 0.6, kurz: 2 }] },
        // finale: the opening motifs of all six worlds, one after the other
        finale: { grund: -5, tk: 4, bpm: 122, laut: 1.35, form: ['A', 'A2', 'B', 'C', 'A2'], teile: {
            A: ['G D Em C G C D7 G', 'd5 g5 b5 d6 | d5 f#5:.5 g5:.5 a5 f#5 | b4 e5 g5 f#5:.5 d#5:.5 | e5 g5 c6:.5 b5:.5 g5 | d5 g5 b5 d6 | e6:1.5 d6:.5 c6:2 | c6 a5:.5 b5:.5 a5 f#5 | g5:3 -'],
            A2: ['G D Em C G C D7 G', 'd5 g5 b5 d6 | d5 f#5:.5 g5:.5 a5 f#5 | b4 e5 g5 f#5:.5 d#5:.5 | e5 g5 c6:.5 b5:.5 g5 | b5:1.5 c6:.5 d6 b5 | e6 c6 g5 c6 | d6 c6:.5 b5:.5 a5 d6 | g5:3 -'],
            B: ['Em7 A7 D Bm C G Am7 D7', '-:.5 b4:.5 g4:.5 b4:.5 d5 b4 | c#5:1.5 b4:.5 g4:2 | a4:2 d5 e5 | f#5:2 d5 b4 | c5 e5 g5:.5 f#5:.5 g5 | d5 g5 b5 g5 | a5:1.5 b5:.5 c6 e5 | d5 f#5 a5 c6'],
            C: ['G Em C D G C D7 G', 'd6:2 b5 g5 | g5:1.5 a5:.5 b5:2 | c6:2 e6 c6 | a5:4 | d6:2 b5 g5 | e6:2 d6 c6 | a5 c6 a5 f#5 | g5:4'] },
        spuren: [
            { i: ['klarinette', 'geige', 'klarinette', 'geige', 'geige'], art: 'mel', ab: 0, g: 0.24, pan: -0.15, okt: 0, kurz: 0.92 }, { i: 'pizz', art: 'bass', ab: 0, g: 0.3, pan: 0, lo: 40, muster: [[[0, 0, 1], [2, 1, 1]], [[0, 0, 1], [2, 3, 1], [3, 1, 0.8]]] }, { i: 'harfe', art: 'arp', ab: 0, g: 0.11, pan: 0.35, lo: 55, schritt: 0.5, folge: [0, 1, 2, 3, 4, 3, 2, 1], d: 1.2 },
            { i: 'streicher', art: 'flaeche', ab: 0.1, g: 0.08, pan: -0.35, lo: 55 }, { i: 'drehorgel', art: 'akk', ab: 0.25, g: 0.055, pan: 0.45, lo: 59, auf: [1, 3], d: 0.45 }, { i: 'glockenspiel', art: 'mel', ab: 0.38, g: 0.08, pan: 0.3, okt: 0, nur: 1 }, { art: 'schlag', ab: 0.5, g: 0.13, pan: 0, folge: [[0, 'trommel', 0.9], [1, 'tamburin', 0.6], [2, 'trommel', 0.7], [3, 'tamburin', 0.6], [3.5, 'tamburin', 0.4]] },
            { i: 'trompete', art: 'terz', ab: 0.65, g: 0.12, pan: -0.4, okt: 0, kurz: 0.85 }, { i: 'pauke', art: 'bass', ab: 0.78, g: 0.15, pan: 0, lo: 38, muster: [[[0, 0, 1]], [[0, 0, 1], [3, 1, 0.5], [3.5, 1, 0.5]]] }, { i: 'cembalo', art: 'gegen', ab: 0.88, g: 0.1, pan: 0.15, lo: 60 }] }
    };
    const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, vz = s => s === '#' ? 1 : s === 'b' ? -1 : 0;
    const AKK = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], m6: [0, 3, 7, 9], 6: [0, 4, 7, 9] };
    const zufall = s => { let a = s * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    const abPc = (pc, lo) => lo + ((pc - lo) % 12 + 12) % 12;           // lowest note >= lo with this pitch class
    const lage = (ak, lo, n) => { const l = []; for (let m = lo; l.length < n; m++) { if (ak.t.includes(m % 12)) { l.push(m); } } return l; };
    function akkord(s) { const m = /^([A-G])([#b]?)(.*)$/.exec(s), g = (PC[m[1].toLowerCase()] + vz(m[2]) + 12) % 12; return { g, t: AKK[m[3]].map(x => (g + x) % 12), iv: AKK[m[3]] }; }
    function lesen(T) {                         // parse once: bars of chords and melody, guide-tone lines per layer
        if (T.fertig) { return T; }
        for (const n in T.teile) {
            const [ak, mel] = T.teile[n], takte = mel.split('|').map(t => { let b = 0; return t.trim().split(/\s+/).map(w => { const m = /^(?:([a-g])([#b]?)(\d)|-)(?::([\d.]+))?$/.exec(w), d = +(m[4] || 1), e = { b, d, m: m[1] ? PC[m[1]] + vz(m[2]) + 12 * (+m[3] + 1) : 0 }; b += d; return e; }); });
            T.teile[n] = { ak: ak.split(' ').map(t => t.split(',').map(akkord)), mel: takte };
        }
        T.fertig = true; return T;
    }
    // one bar (counted from the start of the theme) as a list of notes { s layer, i instrument, m midi, b beat, d beats, v strength }
    function noten(id, takt) {
        const T = lesen(THEMEN[id]), nr = Math.floor(takt / 8), runde = Math.floor(nr / T.form.length), sn = nr % T.form.length, tn = takt % 8, teil = T.teile[T.form[sn]], ak = teil.ak[tn], tk = T.tk, r = zufall(takt + 7), aus = [];
        const an = b => ak[Math.min(ak.length - 1, Math.floor(b / tk * ak.length))], sw = b => { const g = Math.floor(b), x = b - g; return T.sw ? g + (x <= 0.5 ? x * 2 * T.sw : T.sw + (x - 0.5) * 2 * (1 - T.sw)) : b; };
        const bogen = 0.88 + 0.12 * Math.sin(Math.PI * (tn + 0.5) / 8), mel = teil.mel[tn];
        T.spuren.forEach((S, s) => {
            const i = Array.isArray(S.i) ? S.i[(sn + runde) % S.i.length] : S.i;
            const neu = (b, m, d, v, j) => aus.push({ s, i: j || i, m, b: sw(b), d, v: v * bogen * (b === 0 ? 1.08 : 1) * (0.93 + 0.14 * r()) });
            if (S.art === 'mel') {
                // the ornament layer rests in some bars, and from the second round on some long notes get a neighbour note
                if (S.nur && S.nur < 1 && r() > S.nur) { return; }
                for (const e of mel) {
                    if (!e.m) { continue; } const m = e.m + S.okt;
                    if (runde && !S.nur && e.d >= 2 && r() < 0.4) { const h = lage(an(e.b), m + 1, 1)[0]; neu(e.b, m, e.d - 1, 1); neu(e.b + e.d - 1, h - m < 6 ? h : m, 0.5 * (S.kurz || 1), 0.75); neu(e.b + e.d - 0.5, m, 0.5 * (S.kurz || 1), 0.8); }
                    else { neu(e.b, m, e.d * (S.kurz || 1), 1); }
                }
            } else if (S.art === 'terz') {
                for (const e of mel) { if (!e.m) { continue; } const t = an(e.b).t; let m = e.m - 3; while (!t.includes(m % 12)) { m--; } neu(e.b, m + S.okt, e.d * (S.kurz || 1), 0.9); }
            } else if (S.art === 'gegen') {
                // guide tones: the third or seventh of each chord, always the nearest one, then a step on
                S.linie = S.linie || {}; const L = S.linie[T.form[sn]] = S.linie[T.form[sn]] || (() => {
                    let alt = S.lo + 7; return teil.ak.map(t => t.map(a => { const k = []; for (let m = S.lo; m < S.lo + 16; m++) { if (a.t[1] === m % 12 || (a.t[3] || a.t[2]) === m % 12) { k.push(m); } } k.sort((x, y) => Math.abs(x - alt) - Math.abs(y - alt)); alt = k[0]; return k[0]; }));
                })();
                const l = L[tn], m = l[0]; if (l.length > 1) { neu(0, m, tk / 2 * 0.95, 0.9); neu(tk / 2, l[1], tk / 2 * 0.95, 0.9); return; }
                const nx = L[(tn + 1) % 8][0], t = lage(ak[0], m + (nx >= m ? 1 : -7), 6).filter(x => nx >= m ? x > m : x < m), zw = nx >= m ? t[0] : t[t.length - 1], h = tk === 3 ? 2 : tk === 7 ? 4 : tk / 2;
                neu(0, m, h * 0.97, 0.9); neu(h, tn === 7 || zw === undefined ? m : zw, (tk - h) * 0.92, 0.78);
            } else if (S.art === 'bass') {
                for (const [b, w, d] of S.muster[tn % S.muster.length]) { const a = an(b), g = abPc(a.g, S.lo), x = [0, 7, 12, a.iv[1]][w]; neu(b, g + (x === 7 && g + 7 > S.lo + 12 ? -5 : x), d, w ? 0.85 : 1); }
            } else if (S.art === 'gehen') {
                const a = ak[0], b = ak[ak.length - 1], nx = teil.ak[(tn + 1) % 8][0], g = abPc(a.g, S.lo), z = abPc(nx.g, S.lo);
                const w = ak.length > 1 ? [g, g + a.iv[1], abPc(b.g, S.lo), 0] : [g, g + a.iv[r() < 0.5 ? 1 : 2], r() < 0.5 && g < S.lo + 8 ? g + 12 : g + 7, 0]; w[3] = r() < 0.5 ? z + 1 : z - 1; if (w[3] < S.lo) { w[3] = z + 1; }
                w.forEach((m, k) => neu(k, m, 0.92, k % 2 ? 0.85 : 1)); if (r() < 0.25) { neu(2.5, w[2], 0.3, 0.5); }
            } else if (S.art === 'akk') {
                for (const b of (S.auf2 && tn % 2 ? S.auf2 : S.auf)) { lage(an(b), S.lo, 3).forEach(m => neu(b, m, S.d, b === S.auf[0] ? 1 : 0.85)); }
            } else if (S.art === 'arp') {
                for (let k = 0; k * S.schritt < tk - 0.01; k++) { const f = S.folge[(k + (runde % 2 && S.folge.length > 5 ? 2 : 0)) % S.folge.length]; if (f === null) { continue; } neu(k * S.schritt, lage(an(k * S.schritt), S.lo, f + 1)[f], S.d, k % 2 ? 0.8 : 1); }
            } else if (S.art === 'flaeche') {
                ak.forEach((a, k) => lage(a, S.lo, S.n || 3).forEach(m => neu(k * tk / ak.length, m, tk / ak.length * 1.02, 1)));
            } else if (S.art === 'funkeln') {
                for (let b = 0; b < tk; b += 0.5) { if (r() < S.p) { neu(b, lage(an(b), S.lo, 5)[Math.floor(r() * 5)], 1.5, 0.5 + 0.5 * r()); } }
            } else { for (const [b, j, v] of S.folge) { neu(b, 60, 1, v, j); } }
        });
        return aus;
    }

    // =====================================================================================================================
    // 3. Engine on an AudioContext. sofort = render everything on the spot (tests with an OfflineAudioContext).
    // =====================================================================================================================
    const W = werkstatt(), WERKTEXT = 'const W=(' + werkstatt + ')();onmessage=e=>{let p;try{p=W.mach(e.data).map(b=>b.slice());}catch(x){postMessage({k:e.data,fehler:String(x)});return;}postMessage({k:e.data,p},p.map(b=>b.buffer));};';
    const MB = 1048576, GRENZE = 72 * MB, STIMMEN_MAX = 24;
    // sparse events on top of the loops, so that nobody hears the loop: [far sound, seconds between, level]
    const EREIGNIS = {
        markt: [['huhn', 17, 0.4], ['rabe', 26, 0.3], ['lachen', 21, 0.35], ['glocke', 23, 0.3], ['hund', 31, 0.3]], kessel: [['dampf', 11, 0.4], ['blubb', 6, 0.5]], gasse: [['tuer', 24, 0.35], ['rabe', 30, 0.25], ['katze', 33, 0.25]], schule: [['kichern', 11, 0.4], ['nies', 31, 0.3], ['gloeckchen', 28, 0.3]],
        daecher: [['rabe', 22, 0.3], ['katze', 19, 0.35], ['kirchglocke', 45, 0.25]], laden: [['kasse', 19, 0.4], ['gloeckchen', 24, 0.3], ['katze', 17, 0.3]], cafe: [['glas', 12, 0.3], ['katze', 21, 0.3], ['schlabber', 18, 0.35]], fabrik: [['dampf', 9, 0.4], ['zahnrad', 14, 0.35]], konzert: [['klatschen', 27, 0.3], ['katze', 23, 0.25]],
        kueche: [['teller', 9, 0.35], ['zisch', 13, 0.35], ['giessen', 21, 0.35]], saal: [['klatschen', 33, 0.25], ['kichern', 23, 0.25]], kerker: [['tropf', 5, 0.5], ['maus', 14, 0.35], ['tuerzu', 34, 0.3]], stall: [['drache', 21, 0.35], ['schnee', 13, 0.35], ['huhn', 27, 0.25]], garten: [['ente', 23, 0.3], ['biene', 15, 0.35], ['schere', 19, 0.25]],
        wald: [['eule', 17, 0.45], ['blatt', 11, 0.4], ['knarz', 23, 0.3]], see: [['frosch', 9, 0.4], ['platsch', 21, 0.3], ['ente', 29, 0.25]], bruecke: [['knarz', 17, 0.35], ['platsch', 19, 0.25], ['schnarch', 37, 0.3]], pilze: [['plopp', 7, 0.45], ['feder', 25, 0.25], ['tropf', 9, 0.4]], uhren: [['kuckuck', 23, 0.4], ['zahnrad', 13, 0.35], ['wecker', 41, 0.2]],
        tee: [['teller', 8, 0.35], ['schluck', 13, 0.35], ['kichern', 21, 0.3]], treppen: [['schritt', 8, 0.45], ['tuer', 21, 0.3], ['kichern', 27, 0.25]], jahrmarkt: [['jubel', 21, 0.3], ['trommel', 17, 0.3], ['gloeckchen', 14, 0.3]], wolken: [['flattern', 13, 0.35], ['wusch', 17, 0.35]], spiegel: [['glas', 9, 0.35], ['kichern', 19, 0.3], ['funkel', 13, 0.3]],
        schiff: [['dampf', 11, 0.35], ['gloeckchen', 26, 0.3], ['kurbel', 17, 0.3]], nacht: [['eule', 19, 0.35], ['katze', 41, 0.2]], zimmer: [['papier', 19, 0.3], ['knarz', 27, 0.3]], buch: [['papier', 13, 0.4], ['knarz', 29, 0.25]]
    };
    const ZUERST = ['knopf', 'papier', 'plopp', 'auf', 'zu', 'aufklappen', 'gefunden', 'falschort', 'huepf', 'zauber', 'nimm', 'nutze', 'blaettern', 'geloest', 'funkel', 'tuer', 'holz', 'wusch', 'kaninchen', 'gluehwurm'];

    // Store of rendered sounds with two workers (short jobs / long jobs). Works without an AudioContext, so the first sounds are ready before the first touch.
    // sofort = no workers, render on the spot. holen(key, priority, cb): cb runs at once when the sound is there, otherwise after rendering.
    function speicher(sofort) {
        const lager = new Map(), offen = new Map(), laeuft = [null, null], fest = new Set(); let bytes = 0, werker = null, uhr = 0;
        const bahn = k => k[0] === 'b' || k[0] === 'i' ? 1 : 0;
        function weg(k) { const e = lager.get(k); if (e) { lager.delete(k); bytes -= e.by; } }
        function ablegen(k, p) {
            const b = new AudioBuffer({ numberOfChannels: p.length, length: p[0].length, sampleRate: W.SR }); p.forEach((d, c) => b.copyToChannel(d, c));
            const e = { buf: b, by: p.length * p[0].length * 4, z: ++uhr }; lager.set(k, e); bytes += e.by;
            if (bytes > GRENZE) { for (const [x] of [...lager].filter(q => !fest.has(q[0]) && q[0] !== k).sort((q, w) => q[1].z - w[1].z)) { weg(x); if (bytes < GRENZE * 0.85) { break; } } }     // oldest first
            return b;
        }
        function ankunft(k, p) { const o = offen.get(k); offen.delete(k); laeuft[bahn(k)] = null; if (p) { const b = ablegen(k, p); if (o) { o.cb.forEach(f => f(b)); } } schub(); }
        function werkerAn() {
            if (werker) { return; } werker = [null, null];
            try {
                const url = URL.createObjectURL(new Blob([WERKTEXT], { type: 'text/javascript' }));
                werker = [0, 1].map(n => { const w = new Worker(url); w.onmessage = e => { if (e.data.fehler) { console.warn('ton: ' + e.data.k + ' ' + e.data.fehler); } ankunft(e.data.k, e.data.p); }; w.onerror = e => { e.preventDefault(); werker[n] = null; laeuft[n] = null; schub(); }; return w; });
            } catch (e) { werker = [null, null]; }
        }
        function schub() {                          // next job of each lane; without a worker it runs here, one per breath
            for (const n of [0, 1]) {
                if (laeuft[n]) { continue; } let best = null;
                for (const [k, o] of offen) { if (bahn(k) === n && (!best || o.prio < best[1].prio)) { best = [k, o]; } }
                if (!best) { continue; } const k = laeuft[n] = best[0];
                if (werker[n]) { werker[n].postMessage(k); } else { setTimeout(() => { let p = null; try { p = W.mach(k); } catch (e) { console.warn('ton: ' + k + ' ' + e); } ankunft(k, p); }, 25); }
            }
        }
        function holen(k, prio, cb) {
            const e = lager.get(k); if (e) { e.z = ++uhr; if (cb) { cb(e.buf); } return; }
            if (sofort) { const b = ablegen(k, W.mach(k)); if (cb) { cb(b); } return; }
            const o = offen.get(k); if (o) { o.prio = Math.min(o.prio, prio); if (cb) { o.cb.push(cb); } return; }
            offen.set(k, { prio, cb: cb ? [cb] : [] }); werkerAn(); schub();
        }
        return { lager, fest, holen, weg, zahlen: () => ({ mb: Math.round(bytes / MB * 10) / 10, gerendert: lager.size, offen: offen.size, werker: !!(werker && werker[0] && werker[1]) }), leer: () => !offen.size };
    }

    // sample keys of a theme: [key, needed for the first section at this stufe?]; every third semitone is sampled, the rest is retuned
    const zone = n => W.instr[n.i].eins ? 60 : Math.round(n.m / 3) * 3, schl = n => 'i:' + n.i + ':' + zone(n);
    function schluessel(id, stufe) {
        const T = lesen(THEMEN[id]);
        if (!T.proben) { const a = new Map(); for (let t = 0; t < T.form.length * 16; t++) { for (const n of noten(id, t)) { const k = schl(n), v = t < 8 ? T.spuren[n.s].ab : 9; a.set(k, Math.min(v, a.has(k) ? a.get(k) : 9)); } } T.proben = [...a]; }
        return T.proben.map(([k, ab]) => [k, ab <= stufe + 0.02]);
    }

    function motor(ac, sofort, L) {
        L = L || speicher(sofort);
        const jetzt = () => ac.currentTime, V = { geraeusche: 1, musik: 1, stimme: 1 };
        const G = (v, ziel) => { const g = ac.createGain(); g.gain.value = v; if (ziel) { g.connect(ziel); } return g; };
        const F = (typ, f, ziel, g) => { const x = ac.createBiquadFilter(); x.type = typ; x.frequency.value = f; if (g) { x.gain.value = g; } else { x.Q.value = 0.6; } x.connect(ziel); return x; };
        const nach = (p, v, tau) => { const t = jetzt(), w = p.value; p.cancelScheduledValues(0); p.setValueAtTime(w, t); p.setTargetAtTime(v, t, tau); };      // clears the old automation, so the list never grows

        // mix: everything -> summe -> warm shelf -> limiter -> soft clip (never above 0.98) -> out
        const kappe = ac.createWaveShaper(), kv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); kv[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.16 * Math.tanh((a - 0.8) / 0.16)); } kappe.curve = kv; kappe.connect(ac.destination);
        const komp = ac.createDynamicsCompressor(); komp.threshold.value = -7; komp.knee.value = 4; komp.ratio.value = 16; komp.attack.value = 0.003; komp.release.value = 0.18; komp.connect(G(0.63, kappe));   // 0.63 takes back the make-up gain the node adds by itself
        const summe = F('highpass', 75, F('highshelf', 4800, komp, -3)), duckG = G(1, summe), duckA = G(1, summe), duckM = G(1, summe), dipM = G(1, duckM);
        const bus = { fx: G(1, duckG), amb: G(1, duckA), mus: G(1, dipM), spr: G(1.25, summe) };
        // one small theatre room for everything
        const raum = ac.createConvolver(), hn = Math.round(ac.sampleRate * 1.3), hb = ac.createBuffer(2, hn, ac.sampleRate), zr = zufall(5);
        for (let c = 0; c < 2; c++) { const d = hb.getChannelData(c); let l = 0; for (let i = 0; i < hn; i++) { const x = i / hn; l += (0.55 - 0.45 * x) * ((zr() * 2 - 1) - l); d[i] = l * Math.exp(-5.2 * x) * Math.min(1, i / 300) * (1 - x); } }
        raum.buffer = hb; raum.connect(G(0.9, summe));
        const nassWenig = G(0.1, raum), nassViel = G(0.34, raum), nassMusik = G(0.2, raum);
        bus.fx.connect(nassWenig); bus.mus.connect(nassMusik); const fxNass = G(1, bus.fx); fxNass.connect(nassViel);

        const { holen, lager, fest, weg } = L;

        // ---------- one-shots and voices ----------
        let klingt = []; const zuletzt = {}, letzteVar = {}, gewarnt = {};
        function start(buf, ziel, name, laut, pan, rate, wann, max) {
            const t = Math.max(jetzt(), wann || 0), ende = t + buf.duration / rate; klingt = klingt.filter(s => s.ende > jetzt());
            const gleich = klingt.filter(s => s.name === name); let opfer = null;
            if (gleich.length >= (max || 5)) { opfer = gleich[0]; } else if (klingt.length >= STIMMEN_MAX) { opfer = klingt.reduce((a, b) => a.laut * (a.ende - t) < b.laut * (b.ende - t) ? a : b); }
            if (opfer) { opfer.g.gain.setTargetAtTime(0, t, 0.015); try { opfer.q.stop(t + 0.09); } catch (e) { /* already ended */ } klingt.splice(klingt.indexOf(opfer), 1); }
            const q = ac.createBufferSource(), g = G(laut); q.buffer = buf; q.playbackRate.value = rate; q.connect(g);
            if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(ziel); } else { g.connect(ziel); }
            q.start(t); q.onended = () => { q.disconnect(); g.disconnect(); }; const s = { q, g, ende, name, laut }; klingt.push(s); return s;
        }
        function wahlVar(praefix, anzahl) {         // a finished variant that is not the last one; asks for more in the background
            const da = []; let fehlt = -1; for (let v = 0; v < anzahl; v++) { if (lager.has(praefix + v)) { da.push(v); } else if (fehlt < 0) { fehlt = v; } }
            if (!da.length) { return praefix + 0; }
            if (fehlt >= 0) { holen(praefix + fehlt, 6); }
            const l = da.length > 1 ? da.filter(v => v !== letzteVar[praefix]) : da, v = l[Math.floor(Math.random() * l.length)]; letzteVar[praefix] = v; return praefix + v;
        }
        function spiel(name, o = {}) {
            const mk = W.merkmal[name];
            if (mk === undefined) { if (!gewarnt[name]) { gewarnt[name] = true; console.warn('WW.ton.spiel: unbekannter Klang "' + name + '"'); } return; }
            const t = jetzt(), wann = o.wann || 0; if (!wann && t - (zuletzt[name] === undefined ? -9 : zuletzt[name]) < 0.04) { return; } zuletzt[name] = t;
            const ton = mk.includes('t'), rate = (o.hoehe || 1) * (ton ? Math.pow(2, grund() / 12) * (1 + (Math.random() - 0.5) * 0.006) : 1 + (Math.random() - 0.5) * 0.09), laut = (o.laut === undefined ? 1 : o.laut) * (0.88 + 0.12 * Math.random());
            const bis = t + 0.4; holen(wahlVar('e:' + name + ':', 3), 0, b => { if (jetzt() > bis) { return; } start(b, mk.includes('n') ? fxNass : bus.fx, name, laut, o.pan || 0, rate, wann); if (name === 'geloest' || name === 'tusch' || name === 'zaubergross') { const p = dipM.gain, s = Math.max(jetzt(), wann), v = p.value; p.cancelScheduledValues(0); p.setValueAtTime(v, jetzt()); p.setTargetAtTime(0.3, s, 0.08); p.setTargetAtTime(1, s + b.duration * 0.6, 0.5); } });
        }
        const reden = {};
        function stimme(art, o = {}) {
            if (!W.arten.includes(art)) { if (!gewarnt['s' + art]) { gewarnt['s' + art] = true; console.warn('WW.ton.stimme: unbekannte Stimme "' + art + '"'); } return; }
            const laune = W.launen.includes(o.laune) ? o.laune : 'normal', k = 's:' + art + ':' + laune + ':', R = reden[k] = reden[k] || { basis: 0, n: 0, letzte: -1 };
            // window of three phrases that moves on: nobody says the same thing for ever
            if (++R.n % 5 === 0) { weg(k + R.basis); R.basis++; }
            const da = []; for (let v = R.basis; v < R.basis + 3; v++) { if (lager.has(k + v) && v !== R.letzte) { da.push(v); } }
            const v = da.length ? da[Math.floor(Math.random() * da.length)] : R.letzte === R.basis ? R.basis + 1 : R.basis, bis = jetzt() + 0.6; R.letzte = v;
            holen(k + v, 0, b => { if (jetzt() <= bis) { start(b, bus.fx, 'stimme', (o.laut === undefined ? 1 : o.laut) * 0.95, o.pan || 0, (o.hoehe || 1) * (0.97 + 0.06 * Math.random()), o.wann, 6); } });
            for (let x = R.basis; x < R.basis + 3; x++) { holen(k + x, 5); }
        }

        // ---------- ambience ----------
        const betten = {};
        function klangwelt(gew) {
            const namen = Object.keys(gew || {}).filter(n => gew[n] > 0.01 && W.betten.includes(n)).sort((a, b) => gew[b] - gew[a]).slice(0, 6), norm = Math.max(1, Math.sqrt(namen.reduce((s, n) => s + gew[n] * gew[n], 0)));
            for (const n in gew) { if (!W.betten.includes(n) && !gewarnt['b' + n]) { gewarnt['b' + n] = true; console.warn('WW.ton.klangwelt: unbekannter Ort "' + n + '"'); } }
            for (const n of namen) {
                const B = betten[n] = betten[n] || { q: null, g: null, ziel: 0, still: 0, ev: (EREIGNIS[n] || []).map(e => ({ n: e[0], alle: e[1], g: e[2], t: jetzt() + e[1] * (0.15 + 0.7 * Math.random()) })) };
                const v = Math.min(1, gew[n]) / norm; B.still = 0;
                if (!B.g) { B.g = G(0, bus.amb); fest.add('b:' + n); holen('b:' + n, 2, b => { if (!betten[n] || betten[n] !== B) { return; } B.q = ac.createBufferSource(); B.q.buffer = b; B.q.loop = true; B.q.connect(B.g); B.q.start(jetzt(), sofort ? 0 : Math.random() * 11); }); }
                if (Math.abs(v - B.ziel) > 0.012) { B.ziel = v; nach(B.g.gain, v, sofort ? 0.05 : 0.35); }
            }
            for (const n in betten) { const B = betten[n]; if (!namen.includes(n) && !B.still) { B.still = jetzt() + 0.001; B.ziel = 0; nach(B.g.gain, 0, 0.35); } }
        }
        function orte() {                           // called by the clock: stop silent loops, scatter far events
            const t = jetzt();
            for (const n in betten) {
                const B = betten[n];
                if (B.still && t - B.still > 4) { if (B.q) { B.q.stop(); B.q.disconnect(); } B.g.disconnect(); fest.delete('b:' + n); delete betten[n]; continue; }
                if (B.ziel < 0.2) { continue; }
                for (const e of B.ev) { if (t > e.t) { e.t = t + e.alle * (0.6 + 0.8 * Math.random()); holen('f:' + e.n + ':' + Math.floor(Math.random() * 2), 4, b => start(b, bus.amb, 'ort', e.g * B.ziel * 0.8, Math.random() * 1.6 - 0.8, 0.94 + 0.12 * Math.random(), 0, 5)); } }
            }
        }

        // ---------- music ----------
        let stueck = null; const alteStuecke = [];
        const grund = () => { const g = stueck ? THEMEN[stueck.id].grund : 0; return g < -6 ? g + 12 : g; };
        const pegelStufe = (S, stufe) => S.ab === 0 ? 1 : Math.max(0, Math.min(1, (stufe - S.ab) / 0.08 + 0.15));
        function musik(id, o = {}) {
            if (id && !THEMEN[id]) { if (!gewarnt['m' + id]) { gewarnt['m' + id] = true; console.warn('WW.ton.musik: unbekanntes Stück "' + id + '"'); } return; }
            if (stueck && stueck.id !== id) { const M = stueck; M.aus = jetzt(); nach(M.g.gain, 0, 0.6); alteStuecke.push(M); stueck = null; }
            if (!id) { return; }
            const T = lesen(THEMEN[id]);
            if (!stueck) {
                const M = stueck = { id, takt: 0, t: 0, bereit: false, stufe: 0, nacht: false };
                M.g = G(0, bus.mus); M.lp = F('lowpass', 13000, M.g);
                M.sp = T.spuren.map(S => { const g = G(0), p = ac.createStereoPanner(); p.pan.value = S.pan || 0; g.connect(p); p.connect(M.lp); return { g, ziel: 0 }; });
                const alle = schluessel(id, o.stufe || 0); M.keys = alle.map(q => q[0]); M.keys.forEach(k => fest.add(k)); let rest = 1;
                const da = () => { if (--rest === 0) { M.bereit = true; } };
                for (const [k, gleich] of alle) { if (gleich) { rest++; holen(k, 1, da); } else { holen(k, 3); } } da();
            }
            const M = stueck, stufe = o.stufe === undefined ? M.stufe : Math.max(0, Math.min(1, o.stufe)), nacht = o.nacht === undefined ? M.nacht : !!o.nacht;
            if (M.neu !== false || stufe !== M.stufe || nacht !== M.nacht) {
                M.stufe = stufe; M.nacht = nacht; const tau = M.neu === false ? 0.8 : 0.01; let voll = 0;
                T.spuren.forEach((S, i) => { const v = pegelStufe(S, stufe); voll += v; if (v !== M.sp[i].ziel) { M.sp[i].ziel = v; nach(M.sp[i].g.gain, v * S.g, tau); } });
                nach(M.lp.frequency, nacht ? 1900 : 13000, tau); M.pegel = T.laut * (nacht ? 0.82 : 1) * (1.12 - 0.028 * voll); if (M.an) { nach(M.g.gain, M.pegel, 0.8); } M.neu = false;
            }
        }
        function takte(bis) {                       // schedules whole bars ahead; layers that are silent cost nothing
            const M = stueck; if (!M || !M.bereit) { return; } const T = THEMEN[M.id];
            if (!M.an) { M.an = true; M.t = jetzt() + 0.12; M.g.gain.setTargetAtTime(M.pegel, M.t, sofort ? 0.05 : 0.5); }
            while (M.t < bis) {
                const s = 60 / (T.bpm * (M.nacht ? 0.88 : 1)); if (M.t < jetzt() - 0.02) { M.t = jetzt() + 0.08; }
                for (const n of noten(M.id, M.takt)) {
                    if (!M.sp[n.s].ziel) { continue; } const k = schl(n), e = lager.get(k); if (!e) { holen(k, 2); continue; }
                    const I = W.instr[n.i], t = Math.max(jetzt(), M.t + n.b * s + (Math.random() - 0.5) * 0.012), d = n.d * s, q = ac.createBufferSource(), g = G(n.v), rel = I.halt ? 0.09 : 0.22; q.buffer = e.buf;
                    q.playbackRate.value = I.eins ? 1 : Math.pow(2, (n.m - zone(n)) / 12); q.connect(g); g.connect(M.sp[n.s].g); q.start(t); if (!I.eins) { g.gain.setValueAtTime(n.v, t); g.gain.setTargetAtTime(0, t + d, n.i === 'glas' || n.i === 'streicher' ? 0.3 : rel); q.stop(t + d + (n.i === 'glas' || n.i === 'streicher' ? 2 : rel * 7)); }
                    q.onended = () => { q.disconnect(); g.disconnect(); };
                }
                M.t += T.tk * s; M.takt++;
            }
        }
        function altesWeg() { for (let i = alteStuecke.length - 1; i >= 0; i--) { const M = alteStuecke[i]; if (jetzt() - M.aus > 4) { M.sp.forEach(s => s.g.disconnect()); M.lp.disconnect(); M.g.disconnect(); M.keys.forEach(k => { if (!stueck || !stueck.keys.includes(k)) { fest.delete(k); } }); alteStuecke.splice(i, 1); } } }

        let vorrat = null;
        function schlag() {                         // the clock, ten times per second
            if (ac.state !== 'running') { return; } takte(jetzt() + 1.3); orte(); altesWeg();
            if (!vorrat) { vorrat = ZUERST.concat(W.namen.filter(n => !ZUERST.includes(n))); }          // render all one-shots once, whenever the workshop is idle
            if (vorrat.length && L.leer()) { holen('e:' + vorrat.shift() + ':0', 9); }
        }
        return {
            ac, spiel, stimme, klangwelt, musik, takte, orte, schlag, holen, lager,
            regler(r) { for (const k in V) { if (r && r[k] !== undefined) { V[k] = Math.max(0, Math.min(1, +r[k] || 0)); } } nach(bus.fx.gain, V.geraeusche, 0.04); nach(bus.amb.gain, V.geraeusche, 0.04); nach(bus.mus.gain, V.musik, 0.04); nach(bus.spr.gain, V.stimme * 1.25, 0.04); },
            ducken(ja) { const t = ja ? 0.07 : 0.3; nach(duckG.gain, ja ? 0.45 : 1, t); nach(duckA.gain, ja ? 0.4 : 1, t); nach(duckM.gain, ja ? 0.35 : 1, t); },
            sprache: () => ({ ac, ziel: bus.spr }),
            zustand: () => ({ zeit: jetzt(), status: ac.state, klaenge: klingt.filter(s => s.ende > jetzt()).length, ...L.zahlen(), orte: Object.keys(betten), musik: stueck && stueck.id, musikLaeuft: !!(stueck && stueck.an), takt: stueck ? stueck.takt : 0 })
        };
    }

    // =====================================================================================================================
    // Public part
    // =====================================================================================================================
    let M = null, LAGER = null, uhrwerk = 0, still = false; const wunsch = { regler: {}, musik: null, ort: null, duck: false };
    function wach() {                               // iPad: a phone call or another app leaves the context 'interrupted' or 'suspended'
        if (!M || still) { return; } if (M.ac.state !== 'running') { const p = M.ac.resume(); if (p && p.catch) { p.catch(() => { /* next touch tries again */ }); } }
        if (!uhrwerk) { uhrwerk = setInterval(M.schlag, 100); }
    }
    function vorab() {                              // before the first touch: render the start music and the first screen sounds in the background
        LAGER = LAGER || speicher(false); if (wunsch.musik) { for (const [k, gleich] of schluessel(wunsch.musik[0], wunsch.musik[1].stufe || 0)) { if (gleich) { LAGER.holen(k, 1); } } } ZUERST.slice(0, 6).forEach(n => LAGER.holen('e:' + n + ':0', 5));
    }
    const sicher = f => { try { return f(); } catch (e) { console.warn('ton: ' + e); return undefined; } };
    WW.ton = {
        an() {
            sicher(() => {
                if (M && M.ac.state === 'closed') { clearInterval(uhrwerk); uhrwerk = 0; M = null; }
                if (!M) {
                    const K = window.AudioContext || window.webkitAudioContext; if (!K) { return; }
                    try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; } } catch (e) { /* only Safari knows it: sound although the device is muted */ }
                    LAGER = LAGER || speicher(false); M = motor(new K({ latencyHint: 'interactive' }), false, LAGER); M.regler(wunsch.regler); if (wunsch.duck) { M.ducken(true); }
                    if (wunsch.musik) { M.musik(wunsch.musik[0], wunsch.musik[1]); } if (wunsch.ort) { M.klangwelt(wunsch.ort); }
                    for (const n of ['pointerdown', 'touchend', 'keydown']) { window.addEventListener(n, wach, { capture: true, passive: true }); }
                }
                still = false; wach();
            });
        },
        pause() { still = true; clearInterval(uhrwerk); uhrwerk = 0; if (M) { sicher(() => { M.ac.suspend(); }); } },
        weiter() { still = false; sicher(wach); },
        regler(r) { Object.assign(wunsch.regler, r); if (M) { sicher(() => M.regler(wunsch.regler)); } },
        spiel(name, o) { if (!M || still) { return; } sicher(() => { wach(); M.spiel(name, o || {}); }); },
        stimme(art, o) { if (!M || still) { return; } sicher(() => { wach(); M.stimme(art, o || {}); }); },
        klangwelt(gew) { wunsch.ort = gew || {}; if (M) { sicher(() => M.klangwelt(wunsch.ort)); } },
        musik(id, o) { wunsch.musik = id ? [id, Object.assign({}, wunsch.musik && wunsch.musik[0] === id ? wunsch.musik[1] : {}, o)] : null; sicher(() => { if (M) { M.musik(id, o || {}); } else if (id && THEMEN[id]) { vorab(); } }); },
        ducken(ja) { wunsch.duck = !!ja; if (M) { sicher(() => M.ducken(!!ja)); } },
        // optional, for the loading screen of a world: render its music, places and special sounds ahead, in the background
        vorbereiten(o) { sicher(() => { LAGER = LAGER || speicher(false); if (o.musik && THEMEN[o.musik]) { schluessel(o.musik, 1).forEach(([k]) => LAGER.holen(k, 4)); } (o.orte || []).filter(n => W.betten.includes(n)).forEach(n => LAGER.holen('b:' + n, 4)); (o.klaenge || []).filter(n => n in W.merkmal).forEach(n => LAGER.holen('e:' + n + ':0', 4)); }); },
        sprache() { return M ? M.sprache() : null; },
        namen: () => W.namen.slice(), stimmen: () => W.arten.slice(), launen: () => W.launen.slice(), orte: () => W.betten.slice(), stuecke: () => Object.keys(THEMEN),
        zustand: () => M ? M.zustand() : null,
        _innen: { W, motor, speicher, THEMEN, noten, lesen }       // for tests/t-ton.html only
    };
})();
