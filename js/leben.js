/* WimmelWELT - leben.js: everything that stands and moves on the stage: things (Ding), folding houses (Haus), jointed paper figures (Figur),
   the movements of figures (GESTEN), what things do when touched (REAKTIONEN), and threads: stories written as generator functions.

     function* (f, w) { while (true) { yield f.geh(400); yield f.tu('winken', 2); yield 1.5; yield [w.f('hund').geh(420), f.geh(500)]; } }
   yield <seconds> | <action> | [actions side by side] | <generator> | <function: wait until true>.   In "sofort" mode (restoring a saved game) every action jumps to its end. */
(function () {
    'use strict';
    const WW = window.WW, P = window.PIXI, M = WW.maler, S = WW.buehne, L = WW.leben = {};

    // ---------- threads ----------
    class Aktion { constructor(start, schritt, ende) { this.a = start; this.s = schritt; this.e = ende; this.an = false; } los() { this.an = true; if (this.a) { this.a(); } } schritt(dt) { if (!this.an) { this.los(); } return this.s ? this.s(dt) : true; } sofort() { if (!this.an) { this.los(); } if (this.e) { this.e(); } } }
    L.Aktion = Aktion;
    const istGen = x => x && typeof x.next === 'function';
    class Faden {
        constructor(gen, name) { this.stapel = [gen]; this.name = name; this.jetzt = null; this.fertig = false; }
        schritt(dt) {
            if (this.fertig) { return true; } let n = 0;
            while (n++ < 60) {
                if (this.jetzt != null) { const r = this.pruef(this.jetzt, dt); if (r === false) { return false; } this.jetzt = null; dt = 0; }
                const g = this.stapel[this.stapel.length - 1]; let r; try { r = g.next(); } catch (e) { WW.fehler(e); this.fertig = true; return true; }
                if (r.done) { this.stapel.pop(); if (!this.stapel.length) { this.fertig = true; return true; } continue; }
                let v = r.value; if (istGen(v)) { this.stapel.push(v); continue; } if (typeof v === 'number') { v = { rest: v }; } if (v == null) { return false; } this.jetzt = v;
            }
            return false;
        }
        pruef(v, dt) {
            if (typeof v === 'function') { return !!v(); }
            if (Array.isArray(v)) { let alle = true; for (let i = 0; i < v.length; i++) { let e = v[i]; if (e == null) { continue; } if (istGen(e)) { e = v[i] = new Faden(e); } if (typeof e === 'number') { e = v[i] = { rest: e }; } if ((e instanceof Faden ? e.schritt(dt) : this.pruef(e, dt)) === false) { alle = false; } else { v[i] = null; } } return alle; }
            if ('rest' in v) { v.rest -= dt; return v.rest <= 0; }
            return !!v.schritt(dt);
        }
    }
    L.Faden = Faden;
    L.sofort = function (gen) { let n = 0; const ein = v => { if (v == null || typeof v === 'number' || typeof v === 'function') { return; } if (istGen(v)) { L.sofort(v); return; } if (Array.isArray(v)) { v.forEach(ein); return; } if (v.sofort) { v.sofort(); } }; for (; ;) { let r; try { r = gen.next(); } catch (e) { WW.fehler(e); return; } if (r.done) { return; } ein(r.value); if (++n > 4000) { WW.fehler('Endloser Ablauf beim Wiederherstellen'); return; } } };

    // ---------- what things do when they are touched: d.a = { x, y, w, sx, sy } offsets, q 0..1 ----------
    const si = Math.sin, PI = Math.PI, aus = q => 1 - q;
    const REAKTIONEN = L.REAKTIONEN = {
        wackeln: [.7, (a, q) => { a.w = si(q * 22) * .13 * aus(q); }], huepfen: [.65, (a, q) => { const h = Math.abs(si(q * PI * 2)) * aus(q); a.y = -h * 34; a.sy = 1 + h * .12; a.sx = 1 - h * .08; }],
        drehen: [.9, (a, q) => { a.sx = Math.cos(q * PI * 4) * .999 || .01; }], klappen: [.6, (a, q) => { a.sx = 1 - si(q * PI) * .9; }], wachsen: [.7, (a, q) => { const h = si(q * PI); a.sx = a.sy = 1 + h * .32; }],
        schaukeln: [1.6, (a, q) => { a.w = si(q * 15) * .3 * aus(q); }], zittern: [.6, (a, q) => { a.x = si(q * 70) * 3.4 * aus(q); a.w = si(q * 55) * .03 * aus(q); }], ducken: [.55, (a, q) => { const h = si(q * PI); a.sy = 1 - h * .42; a.sx = 1 + h * .2; }],
        kippen: [1, (a, q) => { a.w = si(Math.min(1, q * 1.6) * PI) * .55; }], kreisel: [1, (a, q) => { a.w = q * PI * 2; a.y = -si(q * PI) * 40; }], rollen: [1.6, (a, q) => { const h = si(q * PI); a.x = h * 70; a.w = h * 2.2; }],
        springen: [.9, (a, q) => { a.y = -si(q * PI) * 90; a.w = q * PI * 2; }], neigen: [.9, (a, q) => { a.w = si(q * PI) * .24; }], blaettern: [1, (a, q) => { a.sx = Math.abs(Math.cos(q * PI * 3)) * .9 + .1; }],
        schweben: [2.4, (a, q) => { a.y = -si(q * PI) * 60; a.w = si(q * 12) * .08; }], pumpen: [.9, (a, q) => { const h = si(q * PI * 6) * aus(q); a.sx = 1 + h * .1; a.sy = 1 - h * .12; }], weg: [1.3, (a, q) => { const h = q < .3 ? 1 - q / .3 : q > .75 ? WW.feder((q - .75) / .25) : 0; a.sx = a.sy = Math.max(.001, h); }],
        fallen: [1.5, (a, q) => { const h = q < .25 ? q * 4 : q < .7 ? 1 : 1 - (q - .7) / .3; a.w = WW.weich(h) * 1.35; }], dehnen: [.9, (a, q) => { const h = si(q * PI * 3) * aus(q); a.sy = 1 + h * .3; a.sx = 1 - h * .14; }], ruhig: [.4, (a, q) => { a.sx = a.sy = 1 + si(q * PI) * .06; }], nichts: [.1, () => { }]
    };
    let nummer = 0;

    // ---------- Ding ----------
    class Ding {
        /** o: ebene, s, sp (-1 = mirrored), dreh, z (order; default y), wiegen (sway), tipp, ton, bild2 (second state), nur 'tag'|'nacht', in (house id), unter (id of a thing that must be open), licht (false = no lamps), alpha, name */
        constructor(w, id, bild, x, y, o) {
            this.w = w; this.id = id; this.nr = nummer++; this.x = x; this.y = y; this.o = o = o || {}; this.s = o.s || 1; this.sp = o.sp || 1; this.dreh = o.dreh || 0; this.z = o.z; this.alpha = o.alpha == null ? 1 : o.alpha; this.wiegen = o.wiegen || 0; this.stand = 0; this.weg = !!o.weg; this.a = { x: 0, y: 0, w: 0, sx: 1, sy: 1 };
            this.c = new P.Container(); this.c.visible = false; this.auf = 1; this.v = w.v; this.lampen = [];
            this.haus = o.in ? w.hol(o.in) : null; this.e = this.haus ? this.haus.e : w.ebeneFuer(o.ebene); (this.haus ? this.haus.innenC : this.e.c).addChild(this.c); this.c.zIndex = this.z == null ? this.y : this.z; if (this.haus) { this.c.zIndex = (this.z == null ? this.y : this.z) + 5000; }
            if (bild) { this.setzeBild(bild, o.bild2); }
        }
        setzeBild(b1, b2) {
            this.namen = [WW.finde(b1, this.v)]; if (b2) { this.namen.push(WW.finde(b2, this.v)); } this.t = null; this.tv = -1; for (const l of this.lampen) { S.lampeWeg(l); } this.lampen = []; this.zeigeStand();
        }
        zeigeStand() {
            const n = this.namen[Math.min(this.stand, this.namen.length - 1)]; this.bild = n; this.m = WW.masse(n); this.t = M.tafel('d:' + n, [n]); this.tv = -1; for (const l of this.lampen) { S.lampeWeg(l); } this.lampen = [];
            if (this.o.licht !== false) { for (const l of this.m.lichter) { this.lampen.push(S.lampe({ ding: this, lx: l[0], ly: l[1], r: l[2] * this.s, farbe: l[3], flacker: l[4], ebene: this.e, an: this.lampeAn !== false, wx: Ding.wx, wy: Ding.wy, staerke: this.o.hell || 1 })); } }
        }
        static wx(l) { const d = l.ding; return d.weltX() + (l.lx * Math.cos(d.c.rotation) - l.ly * Math.sin(d.c.rotation)) * d.s * d.sp + d.a.x; }
        static wy(l) { const d = l.ding; return d.weltY() + (l.lx * Math.sin(d.c.rotation) + l.ly * Math.cos(d.c.rotation)) * d.s + d.a.y; }
        weltX() { return this.haus ? this.haus.x + this.x * this.haus.s * this.haus.sp : this.x; } weltY() { return this.haus ? this.haus.y + this.y * this.haus.s : this.y; } gesamtS() { return this.haus ? this.s * this.haus.s : this.s; }
        /** box in layer coordinates */
        kasten() { const m = this.m.b, s = this.gesamtS(), x = this.weltX() + this.a.x, y = this.weltY() + this.a.y, sp = this.sp * (this.haus ? this.haus.sp : 1), w = this.dreh; let x0 = m[0] * s * sp, x1 = m[2] * s * sp, y0 = m[1] * s, y1 = m[3] * s; if (x0 > x1) { const t = x0; x0 = x1; x1 = t; } if (Math.abs(w) > .3) { const c = Math.cos(w), q = Math.sin(w), X = [x0 * c - y0 * q, x1 * c - y0 * q, x0 * c - y1 * q, x1 * c - y1 * q], Y = [x0 * q + y0 * c, x1 * q + y0 * c, x0 * q + y1 * c, x1 * q + y1 * c]; x0 = Math.min(...X); x1 = Math.max(...X); y0 = Math.min(...Y); y1 = Math.max(...Y); } return [x + x0, y + y0, x + x1, y + y1]; }
        /** may it be seen at all right now (time of day, open house, not taken away)? */
        get zeigt() { if (this.weg) { return false; } const n = this.o.nur; if (n && (n === 'nacht') !== (S.nachtWert > .5)) { return false; } if (this.haus && !(this.haus.offen > .35)) { return false; } if (this.o.unter) { const u = this.w.hol(this.o.unter); if (!u || !u.stand || !u.zeigt) { return false; } } return true; }
        sieht() { const e = this.e, b = this.kasten(), r = 60; return b[2] > e.links - r && b[0] < e.rechts + r && b[3] > e.oben - r && b[1] < e.unten + r; }
        /** is point (layer coordinates) on the card? rand = tolerance */
        trifft(px, py, rand) {
            const b = this.kasten(); if (px < b[0] - rand || px > b[2] + rand || py < b[1] - rand || py > b[3] + rand) { return false; } const k = this.t && this.t.maske; if (!k || this.o.voll) { return px > b[0] && px < b[2] && py > b[1] && py < b[3]; }
            const s = this.gesamtS(), sp = this.sp * (this.haus ? this.haus.sp : 1), m = this.m.b, dx = (px - this.weltX() - this.a.x) / s * sp, dy = (py - this.weltY() - this.a.y) / s, w = -this.dreh * sp, u = dx * Math.cos(w) - dy * Math.sin(w), v = dx * Math.sin(w) + dy * Math.cos(w), i = (u - m[0]) / (m[2] - m[0]) * k.b, j = (v - m[1]) / (m[3] - m[1]) * k.h, r = Math.ceil(rand / s / 6);
            for (let y = Math.max(0, Math.floor(j - r)); y <= Math.min(k.h - 1, Math.floor(j + r)); y++) { for (let x = Math.max(0, Math.floor(i - r)); x <= Math.min(k.b - 1, Math.floor(i + r)); x++) { if (k.m[y * k.b + x]) { return true; } } } return false;
        }
        schritt(dt) {
            const c = this.c; if (this.r) { this.r.t += dt; const q = this.r.t / this.r.d; this.a.x = this.a.y = this.a.w = 0; this.a.sx = this.a.sy = 1; if (q >= 1) { const f = this.r.f; this.r = null; if (f) { f(); } } else { this.r.fn(this.a, q); } }
            if (this.blende != null) { this.alpha += (this.blende - this.alpha) * Math.min(1, dt * 6); if (Math.abs(this.blende - this.alpha) < .02) { this.alpha = this.blende; this.blende = null; if (!this.alpha) { this.weg = true; } } }
            if (!this.zeigt || !this.sieht()) { if (c.visible) { c.visible = false; } return false; }
            const auf = this.auf, wg = this.wiegen ? si(S.zeit * (.7 + (this.nr % 7) * .06) + this.nr) * this.wiegen : 0; c.visible = true; c.position.set(this.x + this.a.x, this.y + this.a.y); c.rotation = this.dreh + this.a.w + wg; c.scale.set(this.s * this.sp * this.a.sx, this.s * this.a.sy * auf); c.alpha = this.alpha; if (auf < 1) { c.skew.x = (1 - auf) * .5; } else if (c.skew.x) { c.skew.x = 0; }
            this.male(); return true;
        }
        dichte() { return this.e.k * S.dpr * this.gesamtS(); }
        male() { this.sprite = this.hefte(this.sprite, this.c, this.t, 0, 0); const n = this.t.teile[1]; if (n) { const h = this.lampeAn === false ? 0 : .12 + .88 * S.n; this.nachtS = this.hefte(this.nachtS, this.c, this.t, 1, 1); if (this.nachtS) { this.nachtS.alpha = this.o.immerhell ? 1 : h; } } else if (this.nachtS) { this.nachtS.visible = false; } }
        /** put the best sheet onto a sprite */
        hefte(sp, eltern, t, nr, glueht, index) {
            const l = t.hol(this.dichte(), this.vorrang == null ? 1 : this.vorrang); if (!l) { if (sp) { sp.visible = false; } return sp; }
            if (!sp) { sp = new P.Sprite(); if (index != null) { eltern.addChildAt(sp, Math.min(index, eltern.children.length)); } else { eltern.addChild(sp); } } const tx = l.tex[nr];
            const art = glueht ? 1 : this.e.art; if (sp.texture !== tx) { sp.texture = tx; const e = t.teile[nr]; sp.pivot.set(-e.x0 * l.px, -e.y0 * l.px); sp.scale.set(1 / l.px); } if (sp._roundPixels !== art) { sp._roundPixels = art; } if (!sp.visible) { sp.visible = true; } return sp;
        }
        klebe2(sp, c, t, l, i, gl) { if (!sp) { sp = new P.Sprite(); c.addChild(sp); } const tx = l.tex[i]; if (sp.texture !== tx) { sp.texture = tx; const e = t.teile[i]; sp.pivot.set(-e.x0 * l.px, -e.y0 * l.px); sp.scale.set(1 / l.px); } sp._roundPixels = gl ? 1 : this.e.art; return sp; }
        // ----- actions for stories and riddles -----
        /** play one of REAKTIONEN */
        reagier(art, f) { const r = REAKTIONEN[art] || REAKTIONEN.wackeln; return new Aktion(() => { this.r = { t: 0, d: r[0], fn: r[1], f }; }, () => !this.r, () => { this.r = null; this.a = { x: 0, y: 0, w: 0, sx: 1, sy: 1 }; }); }
        /** glide to x, y in dauer seconds; o: bogen (height of the arc), dreh (turn while moving), s (end size), weich (false = even speed) */
        gleit(x, y, dauer, o) { o = o || {}; let t = 0, x0, y0, s0, w0; const d = dauer || 1, ende = () => { this.x = x; this.y = y; if (o.s) { this.s = o.s; } if (o.dreh != null) { this.dreh = w0 + o.dreh; } this.ordne(); }; return new Aktion(() => { x0 = this.x; y0 = this.y; s0 = this.s; w0 = this.dreh; }, dt => { t += dt; const q = Math.min(1, t / d), e = o.weich === false ? q : WW.weich(q); this.x = x0 + (x - x0) * e; this.y = y0 + (y - y0) * e - si(q * PI) * (o.bogen || 0); if (o.s) { this.s = s0 + (o.s - s0) * e; } if (o.dreh != null) { this.dreh = w0 + o.dreh * e; } this.ordne(); if (q >= 1) { ende(); return true; } return false; }, ende); }
        fall(y, o) { let v = 0; const ende = () => { this.y = y; this.ordne(); }; return new Aktion(null, dt => { v += 1500 * dt; this.y += v * dt; if (this.y >= y) { this.y = y; if (v > 260 && !(o && o.dumpf)) { v = -v * .32; this.y -= 1; } else { ende(); return true; } } return false; }, ende); }
        drehe(w, dauer) { let t = 0, w0; return new Aktion(() => { w0 = this.dreh; }, dt => { t += dt; const q = Math.min(1, t / (dauer || .6)); this.dreh = w0 + (w - w0) * WW.weich(q); return q >= 1; }, () => { this.dreh = w; }); }
        wachs(s, dauer) { let t = 0, s0; return new Aktion(() => { s0 = this.s; }, dt => { t += dt; const q = Math.min(1, t / (dauer || .6)); this.s = s0 + (s - s0) * WW.feder(q); return q >= 1; }, () => { this.s = s; }); }
        /** disappear / appear */
        verschwinde(dauer) { return new Aktion(() => { this.blende = 0; }, () => this.weg, () => { this.alpha = 0; this.blende = null; this.weg = true; }); }
        erscheine() { return new Aktion(() => { this.weg = false; this.alpha = 0; this.blende = 1; this.r = { t: 0, d: .5, fn: (a, q) => { a.sx = a.sy = WW.feder(q); } }; }, () => this.blende == null, () => { this.weg = false; this.alpha = 1; this.blende = null; this.r = null; this.a = { x: 0, y: 0, w: 0, sx: 1, sy: 1 }; }); }
        /** 0 = first picture (closed), 1 = second (open) */
        stell(n) { return new Aktion(() => { if (this.stand !== n) { this.stand = n; this.zeigeStand(); this.r = { t: 0, d: .45, fn: REAKTIONEN.ruhig[1] }; } }, () => true); }
        bildwechsel(b1, b2) { return new Aktion(() => { this.stand = 0; this.o.bild2 = b2; this.setzeBild(b1, b2); }, () => true); }
        lichtAn(an) { this.lampeAn = an; for (const l of this.lampen) { l.an = an; } }
        ordne() { const z = this.z == null ? this.y : this.z, i = this.haus ? z + 5000 : z; if (this.c.zIndex !== i) { this.c.zIndex = i; } }
        funken(bild, n, o) { const b = this.kasten(); S.staeube(this.e, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, bild || 'stern', Object.assign({ n: n || 8, v0: 90, g: 120, leben: 1.1, s: [.5, .3], dreh: 3, streu: Math.min(60, (b[2] - b[0]) * .3), v: this.v }, o)); }
        ende() { for (const l of this.lampen) { S.lampeWeg(l); } this.c.destroy({ children: true }); }
    }
    L.Ding = Ding;

    // ---------- Haus: the front folds away like a book cover and shows the room ----------
    class Haus extends Ding {
        constructor(w, id, bild, innen, x, y, o) { super(w, id, bild, x, y, o); this.offen = 0; this.ziel = 0; this.innen = WW.finde(innen, this.v); this.innenC = new P.Container({ sortableChildren: true }); this.klappe = new P.Container(); this.c.addChild(this.innenC, this.klappe); this.it = M.tafel('d:' + this.innen, [this.innen]); this.im = WW.masse(this.innen); this.drin = []; for (const l of this.im.lichter) { this.lampen.push(S.lampe({ ding: this, lx: l[0], ly: l[1], r: l[2] * this.s, farbe: l[3], flacker: l[4], ebene: this.e, an: true, wx: Ding.wx, wy: Ding.wy, innen: true, staerke: 0, tag: .9 })); } }
        schritt(dt) { if (this.offen !== this.ziel) { this.offen = this.ziel > this.offen ? Math.min(1, this.offen + dt * 1.5) : Math.max(0, this.offen - dt * 1.9); for (const l of this.lampen) { if (l.innen) { l.staerke = this.offen; } } } const da = super.schritt(dt); return da; }
        male() {
            const q = WW.weich(this.offen), b = this.m.b, li = b[0] + 8, k = 1 - q * .93; this.klappe.position.set(li, 0); this.klappe.pivot.set(li, 0); this.klappe.scale.set(k, 1); this.klappe.skew.y = -si(q * PI * .5) * .10 - si(q * PI) * .12;
            this.sprite = this.hefte(this.sprite, this.klappe, this.t, 0, 0); if (this.sprite) { const h = 1 - q * .35; this.sprite.tint = q > 0 ? (Math.round(255 * h) * 65793) : 0xffffff; } if (this.t.teile[1]) { this.nachtS = this.hefte(this.nachtS, this.klappe, this.t, 1, 1); if (this.nachtS) { this.nachtS.alpha = (.12 + .88 * S.n) * (1 - q); } }
            this.innenC.visible = this.offen > .01; if (this.innenC.visible) { this.is = this.hefte(this.is, this.innenC, this.it, 0, 0); if (this.is) { this.is.zIndex = -1e6; } if (this.it.teile[1]) { this.ins = this.hefte(this.ins, this.innenC, this.it, 1, 1); if (this.ins) { this.ins.zIndex = -1e6 + 1; } } }
        }
        oeffne(an) { this.ziel = an == null ? (this.ziel ? 0 : 1) : an ? 1 : 0; WW.klang(this.ziel ? 'aufklappen' : 'zu', this); return new Aktion(null, () => this.offen === this.ziel, () => { this.offen = this.ziel; }); }
    }
    L.Haus = Haus;

    // ---------- movements: z = target angles (radians, + = clockwise; arms: minus = forwards / up), t = seconds, f = figure ----------
    const G = L.GESTEN = {
        steh(z, t, f) { const a = si(t * 1.7 + f.nr); z.koerper = a * .02; z.kopf = si(t * .9 + f.nr * 2) * .05; z.armV = .1 + a * .05; z.unterV = -.15; z.armH = -.1 - a * .05; z.unterH = -.2; z.y = a * .6; z.schwanz = si(t * 1.3 + f.nr) * .14; z.schwanz2 = si(t * 1.3 + f.nr - .8) * .3; },
        gehen(z, t, f) { const p = f.weg2 * .062 / f.gr, s = si(p); z.beinV = s * .52; z.beinH = -s * .52; z.armV = -s * .5; z.unterV = -.35 - s * .15; z.armH = s * .5; z.unterH = -.35 + s * .15; z.koerper = .05 + si(p * 2) * .025; z.kopf = -si(p * 2) * .04; z.y = -Math.abs(Math.cos(p)) * 3.4; z.schwanz = si(p * .8) * .16; z.schwanz2 = si(p * .8 - 1) * .34; },
        gleiten(z, t, f) { const p = f.weg2 * .05 / f.gr, s = si(p); z.armV = -s * .3; z.unterV = -.35; z.armH = s * .3; z.unterH = -.35; z.koerper = si(p) * .045; z.kopf = -si(p) * .03; z.y = -Math.abs(s) * 3; },
        traben(z, t, f) { const p = f.weg2 * .075 / f.gr, s = si(p), c = Math.cos(p); z.beinVV = s * .55; z.beinHH = s * .5; z.beinVH = -s * .55; z.beinHV = -s * .5; z.koerper = c * .025; z.kopf = -c * .06; z.y = -Math.abs(c) * 3; z.schwanz = si(p * .7) * .2; z.schwanz2 = si(p * .7 - 1) * .4; },
        hopsen(z, t, f) { const p = f.weg2 * .1 / f.gr, h = Math.abs(si(p)); z.y = -h * 9; z.beinV = h * .5; z.beinH = -h * .4; z.kopf = -si(p * 2) * .12; z.fluegelV = -h * .3; },
        huepfen(z, t, f) { const h = Math.abs(si(f.weg2 * .06 / f.gr)); z.y = -h * 16; z.koerper = h * .06; z.kopf = -h * .08; z.schwanz = h * .4; },
        flattern(z, t, f) { const p = si(t * 17 + f.nr); z.fluegelV = p * .75; z.fluegelH = -p * .75; z.y = si(t * 2.4 + f.nr) * 7; }, schwimmen(z, t, f) { z.schwanz = si(t * 8 + f.nr) * .4; z.flosse = si(t * 5) * .4; z.y = si(t * 1.6 + f.nr) * 3; z.koerper = si(t * 8 + f.nr) * .04; },
        fliegen(z, t, f) { const p = si(t * 11 + f.nr); z.fluegelV = -.3 + p * .95; z.fluegelH = .1 + p * .75; z.y = -p * 4; z.beinV = z.beinH = .9; z.kopf = -.05; z.koerper = -.06; z.armV = -.9; z.armH = -.9; },
        winken(z, t) { G.ruhe(z, t); z.armV = -2.5; z.unterV = -.35 + si(t * 9) * .5; z.kopf = -.06; }, jubeln(z, t) { G.ruhe(z, t); const s = si(t * 10); z.armV = -2.7 + s * .25; z.unterV = -.2; z.armH = -2.6 - s * .25; z.unterH = -.2; z.y = -Math.abs(si(t * 7)) * 15; z.kopf = -.1; z.beinV = .1; z.beinH = -.1; z.schwanz2 = si(t * 12) * .5; },
        klatschen(z, t) { G.ruhe(z, t); const s = si(t * 13); z.armV = -1.15; z.unterV = -.75 + s * .28; z.armH = -1.15; z.unterH = -.55 - s * .28; }, zeigen(z, t) { G.ruhe(z, t); z.armV = -1.62; z.unterV = -.05 + si(t * 5) * .05; z.kopf = -.06; z.koerper = .06; }, zeigenhoch(z, t) { G.ruhe(z, t); z.armV = -2.35; z.unterV = -.05 + si(t * 5) * .06; z.kopf = -.25; },
        ruehren(z, t) { G.ruhe(z, t); z.armV = -.95 + si(t * 3.2) * .22; z.unterV = -.8 + Math.cos(t * 3.2) * .3; z.armH = -.95 + si(t * 3.2 + .7) * .18; z.unterH = -.7; z.koerper = .09 + si(t * 3.2) * .04; z.kopf = .08; }, tragen(z, t) { G.ruhe(z, t); z.armV = -1.05; z.unterV = -.75; z.armH = -1.05; z.unterH = -.75; }, halten(z, t) { G.ruhe(z, t); z.armV = -.7; z.unterV = -1; },
        lesen(z, t) { G.ruhe(z, t); z.armV = -.75; z.unterV = -1.15; z.armH = -.75; z.unterH = -1.05; z.kopf = .16 + si(t * .8) * .06; }, trinken(z, t) { G.ruhe(z, t); const h = Math.max(0, si(t * 1.4)); z.armV = -.8 - h * .55; z.unterV = -1.2 - h * .55; z.kopf = -h * .18; }, essen(z, t) { G.trinken(z, t * 1.7); }, tanzen(z, t) { const s = si(t * 5.2), c = Math.cos(t * 5.2); z.koerper = s * .11; z.kopf = -s * .13; z.armV = -1.3 + c * .9; z.unterV = -.5 - s * .4; z.armH = -1.3 - c * .9; z.unterH = -.5 + s * .4; z.beinV = Math.max(0, s) * .4; z.beinH = -Math.max(0, -s) * .4; z.y = -Math.abs(c) * 8; z.schwanz2 = c * .5; },
        schunkeln(z, t) { G.ruhe(z, t); z.koerper = si(t * 2.8) * .09; z.kopf = si(t * 2.8 - .5) * .1; }, haemmern(z, t) { G.ruhe(z, t); const h = Math.pow(Math.abs(si(t * 4)), .6); z.armV = -.7 - h * 1.5; z.unterV = -.5 - h * .5; z.koerper = .1 - h * .08; }, saegen(z, t) { G.ruhe(z, t); const s = si(t * 6); z.armV = -.8 + s * .4; z.unterV = -.7 - s * .5; z.koerper = .14; }, fegen(z, t) { G.ruhe(z, t); const s = si(t * 3.6); z.armV = -.55 + s * .35; z.unterV = -.5; z.armH = -.85 + s * .35; z.unterH = -.4; z.koerper = .1 + s * .05; }, malen(z, t) { G.ruhe(z, t); z.armV = -1.55 + si(t * 3) * .25; z.unterV = -.35 + Math.cos(t * 4.4) * .25; z.kopf = -.05 + si(t * 1.1) * .06; },
        sitzen(z, t) { G.ruhe(z, t); z.beinV = -1.45; z.beinH = -1.35; z.y = 24; z.armV = -.35; z.unterV = -.7; }, sitzlesen(z, t) { G.lesen(z, t); z.beinV = -1.45; z.beinH = -1.35; z.y = 24; }, schlafen(z, t) { const a = si(t * 1.3); z.kopf = .3 + a * .04; z.koerper = .05 + a * .02; z.armV = .05; z.armH = -.05; z.schwanz2 = a * .08; z.y = a * .8; }, liegen(z, t) { const a = si(t * 1.3); z.dreh = -PI / 2 + .06; z.y = -8; z.kopf = a * .03; z.armV = .1; }, staunen(z, t) { G.ruhe(z, t); z.kopf = -.16; z.armV = -.5; z.unterV = -1.9; z.armH = -.5; z.unterH = -1.9; z.koerper = -.05; }, erschrecken(z, t) { const s = si(t * 30) * .03; z.koerper = -.12 + s; z.kopf = -.12; z.armV = -2.2; z.unterV = -.5; z.armH = -2.2; z.unterH = -.5; z.y = -6; }, nicken(z, t) { G.ruhe(z, t); z.kopf = Math.max(0, si(t * 6)) * .24; }, schuetteln(z, t) { G.ruhe(z, t); z.kopf = si(t * 9) * .13; }, gruebeln(z, t) { G.ruhe(z, t); z.armV = -.55; z.unterV = -2.15; z.kopf = .1 + si(t * 1.2) * .07; z.armH = -.6; z.unterH = -1.4; }, verbeugen(z, t) { const h = si(Math.min(1, t / 1.6) * PI); z.koerper = h * .7; z.kopf = h * .25; z.armV = h * .6; z.armH = -h * 1.4; }, geigen(z, t) { G.ruhe(z, t); z.armH = -1.5; z.unterH = -.5; z.armV = -1.35 + si(t * 5) * .16; z.unterV = -1.0 + si(t * 5) * .5; z.kopf = .14; z.koerper = si(t * 2.5) * .05; }, trommeln(z, t) { G.ruhe(z, t); z.armV = -.85 + si(t * 12) * .3; z.unterV = -.6; z.armH = -.85 - si(t * 12) * .3; z.unterH = -.6; z.kopf = si(t * 6) * .07; }, floeten(z, t) { G.ruhe(z, t); z.armV = -1.05; z.unterV = -1.5 + si(t * 7) * .06; z.armH = -1.1; z.unterH = -1.3; z.koerper = si(t * 2.4) * .06; }, dirigieren(z, t) { G.ruhe(z, t); z.armV = -1.7 + si(t * 4.2) * .6; z.unterV = -.4 + Math.cos(t * 8.4) * .3; z.armH = -1.5 - si(t * 4.2) * .5; z.unterH = -.4; }, angeln(z, t) { G.ruhe(z, t); z.armV = -1.25 + si(t * 1.1) * .06; z.unterV = -.35; z.armH = -1.1; z.unterH = -.5; }, ziehen(z, t) { G.ruhe(z, t); const s = si(t * 3); z.koerper = -.2 + s * .06; z.armV = -1.35; z.unterV = -.1; z.armH = -1.35; z.unterH = -.1; z.beinV = -.35; z.beinH = .3; }, zaubern(z, t) { G.ruhe(z, t); z.armV = -1.9 + si(t * 6) * .3; z.unterV = -.4 + Math.cos(t * 6) * .35; z.armH = -1.2; z.unterH = -.7; z.koerper = -.05; },
        picken(z, t, f) { const h = Math.max(0, si(t * 5 + f.nr)); z.koerper = h * .5; z.kopf = h * .4; }, putzen(z, t, f) { z.beinV = -1.7 + si(t * 8) * .25; z.kopf = .15 + si(t * 8) * .06; z.schwanz2 = si(t) * .3; }, wedeln(z, t, f) { G.steh(z, t, f); z.schwanz = si(t * 14) * .5; z.schwanz2 = si(t * 14 - .6) * .5; z.y = -Math.abs(si(t * 7)) * 3; }, schnueffeln(z, t) { z.koerper = .1; z.kopf = .35 + si(t * 11) * .05; z.schwanz2 = si(t * 5) * .3; }, maennchen(z, t) { z.dreh = -.95; z.kopf = .85; z.y = -6; z.beinVV = -.4 + si(t * 9) * .3; z.beinVH = -.7 - si(t * 9) * .3; z.beinHV = .95; z.beinHH = .95; }, strecken(z, t) { const h = si(Math.min(1, t / 2) * PI); z.koerper = h * .22; z.kopf = -h * .3; z.beinVV = -h * .8; z.beinVH = -h * .8; z.schwanz = -h * .4; },
        ruhe(z, t) { const a = si(t * 1.7); z.koerper = a * .02; z.kopf = si(t * .9) * .04; z.armV = .1; z.unterV = -.2; z.armH = -.1; z.unterH = -.25; z.schwanz = a * .1; z.schwanz2 = si(t * 1.7 - 1) * .25; }
    };
    const MIENE = { jubeln: 'freude', tanzen: 'freude', schlafen: 'schlaf', liegen: 'schlaf', erschrecken: 'staunen', staunen: 'staunen', klatschen: 'freude', winken: 'freude', wedeln: 'freude' };

    // ---------- Figur ----------
    class Figur extends Ding {
        /** o as for Ding, plus: tut (movement while nothing else happens, 'steh'), haelt (picture in the hand), stimme (voice, see ton.js), hoehe (pitch), tempo (units per second), mine, leben: function* (f, w), tipp: function* (f, w), reichweite (strolls that far around its place if there is no leben) */
        constructor(w, id, typ, x, y, o) {
            super(w, id, null, x, y, o); o = this.o; const t = this.typ = WW.findeTyp(typ, w.v); this.gr = (o.s || 1) * t.groesse; this.s = this.gr; this.m = { b: [-t.hoehe * .3, -t.hoehe, t.hoehe * .3, 2], lichter: [] }; if (t.art === 'tier') { this.m.b = [-62, -t.hoehe, 78, 2]; } else if (t.art === 'vogel') { this.m.b = [-36, -58, 40, 2]; } else if (t.art === 'falter' || t.art === 'fisch') { this.m.b = [-34, -44, 34, 4]; } else if (t.masse) { this.m.b = t.masse; }
            this.t = M.tafel('f:' + t.name, t.bilder); this.tut = o.tut || 'steh'; this.grundtut = this.tut; this.gt = WW.z() * 9; this.weg2 = 0; this.heim = [x, y]; this.marke = 0; this.tempo = o.tempo || 62; this.miene = o.mine || 'normal'; this.dx = this.sp; this.blinzel = 2 + WW.z() * 4; this.haende = {}; this.sagt = 0; this.glieder = []; this.nachName = {}; this.zi = {};
            this.stimme = o.stimme || STIMMEN(t); this.hoehe = o.hoehe || (.9 + (this.nr * 37 % 23) / 100) / Math.sqrt(t.groesse);
            for (const p of t.teile) { const g = { p, c: new P.Container({ sortableChildren: true }), s: null, w: p.r || 0, v: 0, nr: -1, x: p.x, y: p.y }; g.c.zIndex = p.z; g.c.position.set(p.x, p.y); if (p.s) { g.c.scale.set(p.s); } const e = p.an ? this.nachName[p.an].c : this.c; if (!p.an) { this.c.sortableChildren = true; } e.addChild(g.c); this.nachName[p.n] = g; this.glieder.push(g); }
            const idx = new Map(); this.t.teile.forEach((e, i) => { idx.set(e.n + (e.nacht ? '#n' : ''), i); }); for (const g of this.glieder) { const b = g.p.bild; g.ix = typeof b === 'string' ? idx.get(b) : null; g.nx = typeof b === 'string' ? idx.get(b + '#n') : null; if (g.ix == null) { g.vx = {}; for (const v in b) { g.vx[v] = idx.get(b[v]); } } }
            for (const g of this.glieder) { if (typeof g.p.bild === 'string') { for (const l of WW.masse(g.p.bild).lichter) { this.lampen.push(S.lampe({ ding: this, lx: l[0] + g.p.x, ly: l[1] + g.p.y - (g.p.an ? 46 : 0), r: l[2] * this.gr, farbe: l[3], flacker: l[4], ebene: this.e, an: true, wx: Ding.wx, wy: Ding.wy })); } } }
            if (o.haelt) { this.halt(o.haelt, o.haeltO); }
        }
        kasten() { const b = this.m.b, s = this.gesamtS(), x = this.weltX(), y = this.weltY(); return [x + b[0] * s, y + b[1] * s + this.a.y, x + b[2] * s, y + b[3] * s + this.a.y]; }
        trifft(px, py, r) { const b = this.kasten(); return px > b[0] - r && px < b[2] + r && py > b[1] - r && py < b[3] + r; }
        get mitte() { const b = this.kasten(); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }
        /** hold a picture in the hand (animals: in the mouth). o: hand 'V'|'H', dreh, s, x, y */
        halt(bild, o) { o = o || {}; const h = o.hand || 'V'; this.lass(h); if (!bild) { return this; } const n = WW.finde(bild, this.v), g = this.nachName['unter' + h] || this.nachName.kopf || this.glieder[0], hp = g.p.hand || (g.p.maul ? [26, -4] : [0, 0]), c = new P.Container(); c.zIndex = o.vorn ? 99 : -1; c.position.set(hp[0] + (o.x || 0), hp[1] + (o.y || 0)); c.rotation = o.dreh || 0; c.scale.set((o.s || 1) / this.typ.groesse); g.c.addChild(c); this.haende[h] = { c, t: M.tafel('d:' + n, [n]), n, s: null, k: (o.s || 1) / this.typ.groesse, bild }; for (const l of WW.masse(n).lichter) { const q = S.lampe({ ding: this, lx: 14, ly: -56, r: l[2] * (o.s || 1), farbe: l[3], flacker: l[4], ebene: this.e, an: true, wx: Ding.wx, wy: Ding.wy }); this.lampen.push(q); (this.haende[h].lampen = this.haende[h].lampen || []).push(q); } return this; }
        lass(h) { h = h || 'V'; const e = this.haende[h]; if (e) { for (const l of e.lampen || []) { S.lampeWeg(l); this.lampen.splice(this.lampen.indexOf(l), 1); } e.c.destroy({ children: true }); delete this.haende[h]; } return this; }
        schau(r) { this.dx = r < 0 ? -1 : 1; return this; } schauZu(o) { return this.schau((o.weltX ? o.weltX() : o.x) - this.weltX()); }
        mine(m) { this.miene = m; return this; }
        /** movement that goes on until changed (also the new resting movement) */
        bleib(name) { if (!G[name]) { WW.fehler('Geste fehlt: ' + name); } this.tut = this.grundtut = name; this.gt = 0; return this; }
        schritt(dt) {
            if (this.reaktion) { this.inReaktion = true; const f = this.reaktion; if (f.schritt(dt) && this.reaktion === f) { this.reaktion = null; } this.inReaktion = false; } if (this.fd && !this.reaktion && !this.geliehen) { this.fd.schritt(dt); } this.gt += dt; if (this.sagt > 0) { this.sagt -= dt; }
            const mx = this.sp + (this.dx - this.sp) * Math.min(1, dt * 11); this.sp = Math.abs(this.dx - mx) < .03 ? this.dx : mx;
            return super.schritt(dt);
        }
        male() {
            const klein = this.e.k * this.gr < .3, z = this.zi; for (const k in z) { z[k] = 0; } if (!(klein && (S.bilder + this.nr) % 2)) {
                const name = this.laeuft ? (this.gangart || this.typ.geht) : this.tut; (G[name] || G.steh)(z, this.gt, this); if (this.laeuft && this.traegt) { z.armV = -1.05; z.unterV = -.75; z.armH = -1.05; z.unterH = -.75; }
                const dt = Math.min(.034, S.dt * (klein ? 2 : 1)), st = this.laeuft || name === 'flattern' || name === 'fliegen' ? 420 : 170, da = this.laeuft || st > 300 ? 34 : 17;
                for (const g of this.glieder) { const zw = (z[g.p.n] || 0) + (g.p.r || 0); if (this.neu === undefined) { g.w = zw; } g.v += ((zw - g.w) * st - g.v * da) * dt; g.w += g.v * dt; g.c.rotation = g.w; } this.neu = 1; this.gy = (this.gy || 0) + ((z.y || 0) - (this.gy || 0)) * .5; this.gd = (this.gd || 0) + ((z.dreh || 0) - (this.gd || 0)) * .2;
            }
            this.c.position.y += this.gy * this.gr; this.c.rotation += this.gd * (this.sp < 0 ? -1 : 1);
            const l = this.t.hol(this.dichte(), 2); let m = this.miene !== 'normal' ? this.miene : MIENE[this.tut] && !this.laeuft ? MIENE[this.tut] : 'normal'; this.blinzel -= S.dt; if (this.blinzel < .12 && m === 'normal') { m = 'schlaf'; if (this.blinzel < 0) { this.blinzel = 2 + Math.random() * 4; } } if (this.sagt > 0) { m = Math.sin(this.sagt * 24) > 0 ? 'freude' : m === 'freude' ? 'normal' : m; }
            for (const g of this.glieder) { if (!l) { if (g.s) { g.s.visible = false; } continue; } const i = g.vx ? (g.vx[m] == null ? g.vx.normal : g.vx[m]) : g.ix; g.s = this.klebe(g.s, g.c, l, i, 0, g.p.z); if (g.nx != null) { g.ns = this.klebe(g.ns, g.c, l, g.nx, 1, g.p.z + .01); if (g.ns) { g.ns.alpha = .12 + .88 * S.n; } } }
            for (const h in this.haende) { const e = this.haende[h]; const a = e.t.hol(this.dichte() * e.k, 2); if (a) { e.s = this.klebe2(e.s, e.c, e.t, a, 0, 0); if (e.t.teile[1]) { e.ns = this.klebe2(e.ns, e.c, e.t, a, 1, 1); e.ns.alpha = .12 + .88 * S.n; } } }
        }
        klebe(sp, c, l, i, gl, z) { const t = this.t; if (!sp) { sp = new P.Sprite(); sp.zIndex = z; c.addChild(sp); } const tx = l.tex[i]; if (sp.texture !== tx) { sp.texture = tx; const e = t.teile[i]; sp.pivot.set(-e.x0 * l.px, -e.y0 * l.px); sp.scale.set(1 / l.px); } sp._roundPixels = gl ? 1 : this.e.art; if (!sp.visible) { sp.visible = true; } return sp; }
        // ----- actions -----
        /** walk to x (and y). o: tempo, gangart ('fliegen' ...), traegt */
        geh(x, y, o) {
            o = o || {}; let mk; const zy = y == null ? null : y, ende = () => { this.x = x; if (zy != null) { this.y = zy; } this.laeuft = false; this.gangart = null; this.ordne(); };
            return new Aktion(() => { mk = this.marke; this.laeuft = true; this.gangart = o.gangart || null; if (Math.abs(x - this.x) > 2) { this.schau(x - this.x); } }, dt => { if (mk !== this.marke) { return true; } if (this.reaktion && !this.inReaktion) { return false; } this.laeuft = true; const dx = x - this.x, dy = (zy == null ? this.y : zy) - this.y, d = Math.hypot(dx, dy), v = (o.tempo || this.tempo) * dt; this.weg2 += v; if (d <= v) { ende(); return true; } this.x += dx / d * v; this.y += dy / d * v; this.ordne(); return false; }, ende);
        }
        zu(o, abstand, opt) { const p = o.weltX ? o : this.w.hol(o), a = abstand == null ? 60 : abstand; return this.geh(p.weltX() + (this.x < p.weltX() ? -a : a), null, opt); }
        flieg(x, y, o) { return this.geh(x, y, Object.assign({ gangart: 'fliegen', tempo: 170 }, o)); }
        /** do a movement for some seconds, then rest again */
        tu(name, sek) { let t = 0, mk; if (!G[name]) { WW.fehler('Geste fehlt: ' + name); } const ende = () => { this.tut = this.grundtut; }; return new Aktion(() => { mk = this.marke; this.tut = name; this.gt = 0; this.laeuft = false; }, dt => { if (mk !== this.marke) { return true; } t += dt; if (t >= (sek || 1.5)) { ende(); return true; } return false; }, ende); }
        huepf(h, n) { let t = 0; n = n || 1; return new Aktion(() => { WW.klang('huepf', this); }, dt => { t += dt * 2.4; if (t >= n) { this.a.y = 0; return true; } this.a.y = -Math.abs(si(t * PI)) * (h || 30); return false; }, () => { this.a.y = 0; }); }
        /** wordless voice; laune normal freude staunen schlaf boese */
        ruf(laune) { return new Aktion(() => { this.sagt = .9; WW.stimmlaut(this, laune || (this.miene === 'normal' ? 'normal' : this.miene)); }, () => this.sagt <= .1, () => { }); }
        /** thought bubble with a picture (or two: 'a', 'b'): this is how figures tell what they want */
        denk(bild, sek, o) { return new Aktion(() => { if (this.sicht !== false) { this.w.blase(this, bild, sek || 2.6, o); } }, () => true); }
        freu() { return new Aktion(() => { this.miene = 'freude'; }, () => true); }
        /** start / replace / end the life story of this figure */
        lebe(gen) { this.laeuft = false; this.a.y = 0; this.fd = gen ? new Faden(gen(this, this.w), this.id) : null; this.tut = this.grundtut; return this; }
        /** taken over by a riddle or story: stops its own life, forgets reactions */
        nimmAn() { this.marke++; this.vergeben = true; this.lebe(null); this.reaktion = null; this.miene = 'normal'; return this; }
    }
    L.Figur = Figur;
    const STIMMEN = t => { const k = (t.teile.find(p => p.n === 'kopf') || {}).stimme; return k || t.stimme || ({ vogel: 'vogel', falter: 'fee', fisch: 'frosch' }[t.art] || 'mann'); };

    // default answers of figures when touched
    L.antwort = function* (f) {
        const alt = f.miene, r = WW.z(), art = f.typ.art; f.miene = 'freude'; WW.stimmlaut(f, 'freude');
        if (art === 'mensch') { if (r < .3) { yield [f.tu('winken', 1.5), f.ruf('freude')]; } else if (r < .5) { yield f.huepf(34, 2); } else if (r < .7) { yield f.tu('tanzen', 1.8); } else if (r < .85) { yield f.tu('verbeugen', 1.6); } else { f.miene = 'staunen'; yield f.tu('erschrecken', .7); f.miene = 'freude'; yield f.tu('klatschen', 1); } }
        else if (art === 'tier') { yield r < .4 ? f.tu('wedeln', 1.4) : r < .7 ? f.tu('maennchen', 1.6) : f.huepf(38, 2); }
        else if (art === 'vogel') { yield [f.tu('fliegen', 1.1), f.huepf(46, 1)]; } else { yield f.huepf(28, 2); }
        f.miene = alt;
    };
    L.bummeln = weite => function* (f) { const [x, y] = f.heim; yield WW.z() * 3; while (true) { yield f.geh(x + WW.von(-weite, weite), y); f.miene = 'normal'; yield f.tu(WW.aus(['steh', 'steh', 'gruebeln', 'staunen', 'nicken']), WW.von(1.5, 4.5)); } };
})();
