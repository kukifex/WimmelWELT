/* WimmelWELT - welt.js: runs one world: builds it from its data file, finds out what was touched, keeps stories going, search tasks, riddles,
   hints of the firefly, the white rabbit, day and night. The data format is described in README.md, section "World files". */
(function () {
    'use strict';
    const WW = window.WW, P = window.PIXI, M = WW.maler, S = WW.buehne, L = WW.leben;

    // sound with place: pan from the position on the screen, quieter outside
    WW.klang = function (name, d, o) { if (!WW.ton || !WW.einst.geraeusche) { return; } let pan = 0, laut = 1; if (d && d.e) { const x = d.weltX() * d.e.k + d.e.x, y = d.weltY() * d.e.k + d.e.y, b = S.sicht.b, h = S.sicht.h; pan = WW.klemm(x / b * 2 - 1, -1, 1) * .7; const a = Math.max(0, -x, x - b, -y, y - h * 1.3) / b; laut = a > .5 ? 0 : 1 - a * 2; } if (laut > .02 && !WW.weltweit.still) { WW.ton.spiel(name, Object.assign({ pan, laut }, o)); } };
    WW.stimmlaut = function (f, laune) { if (!WW.ton || !WW.einst.geraeusche || WW.weltweit.still) { return; } const x = f.weltX() * f.e.k + f.e.x, y = f.weltY() * f.e.k + f.e.y, b = S.sicht.b, h = S.sicht.h; if (x < -80 || x > b + 80 || y < -40 || y > h + 160) { return; } WW.ton.stimme(f.stimme, { hoehe: f.hoehe, laune, pan: WW.klemm(x / b * 2 - 1, -1, 1) * .7, laut: WW.klemm(f.e.k * 1.1, .35, 1) }); };
    WW.weltweit = { still: false };

    class Welt {
        constructor(def) {
            this.def = def; this.id = def.id; this.v = def.id + ':'; this.dinge = []; this.nachId = {}; this.faeden = []; this.z = {}; this.blasen = []; this.st = WW.standFuer(def.id); this.modus = 'stoebern'; this.sondertipp = {}; this.uhr = 0; this.orte = def.orte || []; this.angetippt = 0;
        }
        // ----- building (used by def.bau(w)) -----
        ebene(name, f, dunst) { return S.ebene(name, f, dunst); }
        ebeneFuer(n) { const e = S.nach[n || 'haupt']; if (!e) { throw new Error('Ebene fehlt: ' + n); } return e; }
        _neu(d) { this.dinge.push(d); if (d.id) { if (this.nachId[d.id]) { WW.fehler('Doppelte id: ' + d.id + ' in ' + this.id); } this.nachId[d.id] = d; } return d; }
        /** something that can be touched. id may be null */
        ding(id, bild, x, y, o) { return this._neu(new L.Ding(this, id, bild, x, y, o)); }
        /** scenery: reacts only with a rustle */
        deko(bild, x, y, o) { const d = new L.Ding(this, null, bild, x, y, o); d.deko = true; return this._neu(d); }
        haus(id, fassade, innen, x, y, o) { return this._neu(new L.Haus(this, id, fassade, innen, x, y, o)); }
        figur(id, typ, x, y, o) { const f = this._neu(new L.Figur(this, id, typ, x, y, o)); f.istFigur = true; if (f.o.leben) { f.lebe(f.o.leben); } else if (f.o.reichweite) { f.lebe(L.bummeln(f.o.reichweite)); } return f; }
        licht(x, y, r, farbe, o) { return S.lampe(Object.assign({ x, y, r, farbe, ebene: this.ebeneFuer(o && o.ebene), flacker: .25 }, o, { ebene: this.ebeneFuer(o && o.ebene) })); }
        /** ground card registered with WW.boden(name, ...): its edge runs along y */
        boden(name, y, o) { const b = WW.boeden[this.v + name] || WW.boeden[name]; for (let i = 0; i < b.n; i++) { this.deko(name + '-' + i, 0, y, Object.assign({ z: y - 1 }, o)); } }
        /** height of that ground at x (add to y) */
        bodenY(name, x) { return (WW.boeden[this.v + name] || WW.boeden[name]).h(x); }
        /** drifting fog bank */
        nebel(x, y, b, h, o) { o = o || {}; const e = this.ebeneFuer(o.ebene), s = new P.Sprite(S.T.nebel); s.anchor.set(.5); s.setSize(b, h); s.zIndex = o.z == null ? y : o.z; s.tint = parseInt((o.farbe || '#ffffff').slice(1), 16); s._roundPixels = e.art; e.c.addChild(s); (this.nebelbank = this.nebelbank || []).push({ s, x, y, b, w: o.weite || 160, t: Math.random() * 60, a: o.alpha == null ? .8 : o.alpha, nur: o.nur, e }); }
        /** a story that runs again and again; pause between = seconds [from, to] */
        geschichte(name, gen, pause) { const w = this, p = pause || [3, 8]; (this.geschichten = this.geschichten || []).push(name); this.faden(function* () { yield WW.z() * p[1]; while (true) { yield gen(w); (w.erzaehlt = w.erzaehlt || {})[name] = (w.erzaehlt[name] || 0) + 1; yield WW.von(p[0], p[1]); } }(), name); }
        faden(gen, name) { const f = new L.Faden(gen, name); this.faeden.push(f); return f; }
        hol(id) { const d = this.nachId[id]; if (!d) { throw new Error('Gibt es nicht: ' + id + ' in ' + this.id); } return d; }
        /** a figure for a riddle or story: stops its own life first */
        f(id) { return this.hol(id).nimmAn(); }
        /** borrow a figure for a story: its own life pauses meanwhile. Does nothing if a riddle has taken the figure over.   yield w.leih('ruby', function* (f) { ... }) */
        *leih(id, gen) { const f = this.hol(id); if (f.vergeben || f.geliehen || f.weg) { return; } const x = f.x, y = f.y, m = f.marke; f.geliehen = true; f.laeuft = false; const fd = new L.Faden(gen(f, this)); yield () => f.marke !== m || fd.schritt(S.dt); if (f.marke === m) { if (f.fd && (Math.abs(f.x - x) > 3 || Math.abs(f.y - y) > 3)) { yield f.geh(x, y); } f.miene = f.o.mine || 'normal'; f.tut = f.grundtut; } f.geliehen = false; }
        /** has riddle rid at least n finished steps (all, if n is missing)? */
        fertig(rid, n) { const q = this.def.raetsel.find(a => a.id === rid), st = this.st.raetsel[rid] || 0, i = typeof st === 'number' ? st : st.n; return i >= (n == null ? q.schritte.length : n); }
        /** something that comes out again and again: smoke, steam, bubbles, notes, leaves, drops. x, y or a thing; o: takt (seconds), ebene, nur, wenn () => bool, and everything of streue() */
        quelle(x, y, bild, o) { o = o || {}; (this.quellen = this.quellen || []).push({ x, y, bild, o, t: Math.random() * (o.takt || 1), e: this.ebeneFuer(o.ebene) }); }
        /** drifts from x1 to x2 and starts again (clouds, boats, birds far away); tempo in units per second, minus = to the left; wog = up and down */
        treibt(d, x1, x2, tempo, wog) { (this.treiber = this.treiber || []).push({ d, x1, x2, v: tempo, y: d.y, wog: wog || 0, p: Math.random() * 6 }); return d; }
        /** sways to and fro for ever (water strips, hanging things): dx, dy = how far, sek = one round */
        wogt(d, dx, dy, sek) { (this.wogen = this.wogen || []).push({ d, x: d.x, y: d.y, dx, dy, w: 6.283 / (sek || 6), p: Math.random() * 6 }); return d; }
        get nacht() { return S.nachtZiel > .5; }
        ton(name, d) { WW.klang(name, typeof d === 'string' ? this.hol(d) : d); }
        spiele(name, d) { return new L.Aktion(() => this.ton(name, d), () => true); }
        funken(d, bild, n, o) { (typeof d === 'string' ? this.hol(d) : d).funken(bild, n, o); }
        /** particles at a place */
        streue(x, y, bild, o) { S.staeube(this.ebeneFuer(o && o.ebene), x, y, bild, Object.assign({ v: this.v }, o)); }

        // ----- bubbles -----
        blase(f, bild, sek, o) {
            if (this.sofortModus) { return; } o = o || {}; const alt = this.blasen.find(b => b.f === f); if (alt) { alt.t = alt.d; } let n; try { n = WW.finde(bild, this.v); } catch (e) { n = WW.findeTyp(bild, this.v).name + '/kopf'; } const m = WW.masse(n).b, c = new P.Container(), sch = new P.Sprite(), inh = new P.Sprite(); c.addChild(sch, inh); f.e.c.addChild(c); c.zIndex = 90000;
            this.blasen.push({ f, c, sch, inh, m, t: 0, d: sek || 2.6, ts: M.tafel('d:' + (o.art === 'ruf' ? 'blase-ruf' : 'blase'), [o.art === 'ruf' ? 'blase-ruf' : 'blase']), ti: M.tafel('d:' + n, [n]) });
        }
        _blasen(dt) {
            for (let i = this.blasen.length - 1; i >= 0; i--) {
                const b = this.blasen[i], f = b.f; b.t += dt; if (b.t >= b.d || f.tot) { b.c.destroy({ children: true }); this.blasen.splice(i, 1); continue; } const da = f.zeigt && f.sieht(); b.c.visible = da; if (!da) { continue; }
                const k = f.kasten(), kl = Math.max(1, .62 / f.e.k), x = (k[0] + k[2]) / 2 + 26 * kl, y = Math.max(k[1] - 4, f.e.oben + 96 * kl), s = WW.feder(b.t * 3) * Math.min(1, (b.d - b.t) * 5) * kl; b.c.position.set(x, y + Math.sin(b.t * 3) * 2); b.c.scale.set(Math.max(.001, s));
                const a = b.ts.hol(f.e.k * S.dpr, 0), l = b.ti.hol(f.e.k * S.dpr, 0); if (a) { f.klebe2(b.sch, b.c, b.ts, a, 0, 1); } if (l) { const m = b.m, q = Math.min(1.15, 46 / Math.max(m[2] - m[0], m[3] - m[1])); f.klebe2(b.inh, b.c, b.ti, l, 0, 1); b.inh.scale.set(q / l.px); b.inh.position.set(12 - (m[0] + m[2]) / 2 * q, -52 - (m[1] + m[3]) / 2 * q); }
            }
        }

        // ----- running -----
        schritt(dt) {
            this.uhr += dt; for (let i = this.faeden.length - 1; i >= 0; i--) { if (this.faeden[i].schritt(dt)) { this.faeden.splice(i, 1); } }
            let n = 0, g = 0; for (const d of this.dinge) { if (d.schritt(dt)) { n++; if (d.istFigur) { g++; } } } S.zaehler.dinge = n; S.zaehler.figuren = g;
            this._blasen(dt); for (const b of this.nebelbank || []) { const nn = b.nur === 'nacht' ? S.n : b.nur === 'tag' ? 1 - S.n : 1; b.s.position.set(b.x + Math.sin((this.uhr + b.t) * .05) * b.w, b.y); b.s.alpha = b.a * nn; b.s.visible = nn > .02; }
            for (const t of this.treiber || []) { const d = t.d; d.x += t.v * dt; if (t.v > 0 ? d.x > t.x2 : d.x < t.x1) { d.x = t.v > 0 ? t.x1 : t.x2; } if (t.wog) { d.y = t.y + Math.sin(this.uhr * 1.3 + t.p) * t.wog; } } for (const t of this.wogen || []) { t.d.x = t.x + Math.sin(this.uhr * t.w + t.p) * t.dx; t.d.y = t.y + Math.cos(this.uhr * t.w * 1.3 + t.p) * t.dy; }
            for (const q of this.quellen || []) { q.t -= dt; if (q.t > 0) { continue; } q.t = (q.o.takt || 1) * (.7 + Math.random() * .6); const e = q.e; if (q.x < e.links - 120 || q.x > e.rechts + 120 || q.y < e.oben - 60 || q.y > e.unten + 200 || (q.o.nur && (q.o.nur === 'nacht') !== this.nacht) || (q.o.wenn && !q.o.wenn()) || this.sofortModus) { continue; } S.staeube(e, q.x, q.y, q.bild, Object.assign({ v: this.v, z: q.o.z == null ? 80000 : q.o.z }, q.o)); }
            if (this.def.schritt) { this.def.schritt(this, dt); } if (this.leucht) { this._leucht(dt); } this._kaninchen(dt); this._klangwelt(dt);
        }
        _klangwelt(dt) { this.kt = (this.kt || 0) - dt; if (this.kt > 0 || !WW.ton) { return; } this.kt = .3; const K = S.kamera, mix = {}, nah = WW.klemm(K.z / S.grundzoom, .4, 1); for (const o of this.orte) { const d = Math.hypot(o.x - K.x, (o.y - K.y) * 1.2), r = o.r || 800, a = WW.klemm(1.25 - d / r, 0, 1) * nah; if (a > .02 && o.klang) { for (const n in o.klang) { mix[n] = Math.max(mix[n] || 0, a * o.klang[n]); } } } if (S.n > .4) { mix.nacht = Math.max(mix.nacht || 0, .5 * S.n); } WW.ton.klangwelt(WW.einst.geraeusche ? mix : {}); }
        /** the pieces rise like in a pop-up book */
        aufbau(sek) {
            let t = 0; for (const d of this.dinge) { d.auf = 0; d.aufw = .15 + (d.e.f < .8 ? 0 : .25) + WW.klemm((d.weltX() - S.kamera.x) / 2600 + .3, 0, .7) * .7 + (d.nr % 9) * .02; } const alle = this.dinge.slice();
            this.faden(function* () { yield () => { t += S.dt / (sek || 1); let fertig = true; for (const d of alle) { const q = (t - d.aufw) * 1.5; d.auf = q <= 0 ? .001 : WW.feder(q); if (q < 1) { fertig = false; } else { d.auf = 1; } } return fertig; }; }(), 'aufbau');
        }
        tag(nacht, sofort) { S.nachtZiel = nacht ? 1 : 0; if (sofort) { S.nachtWert = S.nachtZiel; } this.st.nacht = !!nacht; WW.speichern(); WW.melde('nacht', !!nacht); if (!sofort) { WW.klang(nacht ? 'grille' : 'gloeckchen'); } for (const fn of this.beiNacht || []) { fn(!!nacht); } }

        // ----- what is under the finger? screen coordinates -> candidates, the topmost first -----
        treffer(sx, sy, rand) {
            const l = []; for (let i = S.ebenen.length - 1; i >= 0; i--) { const e = S.ebenen[i], [x, y] = S.zuWelt(e, sx, sy), r = (rand || 12) / e.k; for (const d of this.dinge) { if (d.e === e && d.c.visible && d.alpha > .4 && !d.geist && d.trifft(x, y, r)) { l.push([i, d.c.zIndex, d, d.trifft(x, y, 1 / e.k) ? 1 : 0]); } } }
            const max = l.some(q => q[3]); return l.sort((a, b) => (max ? b[3] - a[3] : 0) || b[0] - a[0] || b[1] - a[1]).map(q => q[2]);
        }
        /** box of a thing on the screen */
        schirmKasten(d) { const b = d.kasten(), e = d.e; return [b[0] * e.k + e.x, b[1] * e.k + e.y, b[2] * e.k + e.x, b[3] * e.k + e.y]; }
        /** finger on x, y: returns the thing that answered */
        tipp(sx, sy) {
            const l = this.treffer(sx, sy); this.letzter = [sx, sy];
            if (this.leucht && this.leucht.frei && Math.hypot(this.leucht.sx - sx, this.leucht.sy - sy) < 44) { WW.klang('gluehwurm'); this.leucht.hops = 1; }
            if (this.kan && this.kan.d.c.visible && this.kan.d.alpha > .5) { const k = this.schirmKasten(this.kan.d); if (sx > k[0] - 16 && sx < k[2] + 16 && sy > k[1] - 16 && sy < k[3] + 16 && !(l[0] && l[0] !== this.kan.d && !l[0].deko && l.includes(this.kan.d) === false)) { this.fangKaninchen(); return this.kan.d; } }
            if (this.modus === 'suchen' && this.auftrag) { const z = this.suchTreffer(sx, sy, l); if (z) { return z; } }
            if (this.modus === 'raetseln') { const z = this.raetselTipp(sx, sy, l); if (z) { return z; } }
            const d = l.find(e => !e.deko) || null, deko = l[0]; if (d && !(deko && deko.deko && l.indexOf(d) > 3)) { this.antworte(d); return d; }
            const e = this.ebeneFuer(), [x, y] = S.zuWelt(deko ? deko.e : e, sx, sy); if (deko && !deko.o.fest) { this.antworte(deko); } else { WW.klang('papier'); } S.staeube(deko ? deko.e : e, x, y, 'schnipsel', { n: 5, v0: 70, g: 160, leben: .8, s: [.5, .3], dreh: 5 }); return deko || null;
        }
        /** the thing plays its little piece */
        antworte(d) {
            if (d.haus && !d.haus.offen) { return; } this.angetippt++; if (!d.deko) { WW.nutzung.ereignis('ding', this.id, 'angetippt'); }
            if (d instanceof L.Haus) { d.oeffne(); return; } const o = d.o, t = o.tipp;
            if (d.istFigur) { if (d.reaktion) { return; } if (typeof t === 'function') { const g = t(d, this); if (g && g.next) { d.reaktion = new L.Faden(g, d.id + '-tipp'); } else { d.reaktion = new L.Faden(L.antwort(d)); } } else { d.reaktion = new L.Faden(L.antwort(d)); } d.laeuftVorher = d.laeuft; d.laeuft = false; return; }
            if (typeof t === 'function') { if (d.faden && !d.faden.fertig) { return; } const g = t(d, this); if (g && g.next) { d.faden = this.faden(g, (d.id || d.bild) + '-tipp'); } return; }
            const r = t && typeof t === 'object' ? t : { art: t || (d.deko ? (d.wiegen ? 'schaukeln' : 'ruhig') : 'wackeln') }; if (r.wechsel) { d.stand = d.stand ? 0 : 1; d.zeigeStand(); if (d.lampeAn === false) { d.lichtAn(false); } } if (r.licht) { d.lichtAn(d.lampeAn === false); }
            if (!d.r) { d.reagier(r.art || 'wackeln').los(); } WW.klang(r.ton || o.ton || (d.deko ? 'papier' : 'holz'), d, r.hoehe ? { hoehe: r.hoehe } : null); if (r.teile) { d.funken(r.teile, r.n || 8, r.teileO); }
            if (r.kommt && !d.gast) { this.gast(d, r.kommt, r); } if (r.ruft) { this.antworte(this.hol(r.ruft)); }
        }
        /** something peeps out behind d and vanishes again */
        gast(d, bild, r) { const k = d.kasten(), z = d.haus ? null : 1, g = d.gast = new L.Ding(this, null, bild, 0, 0, { ebene: d.e.name, in: d.haus ? d.haus.id : undefined, s: r.kommtS || 1, z: d.c.zIndex - .5 - (d.haus ? 5000 : 0) }); if (d.haus) { g.x = d.x; g.y = d.y; } else { g.x = (k[0] + k[2]) / 2 + (r.kommtX || 0); g.y = k[3]; } const oben = g.y - (d.haus ? (d.m.b[3] - d.m.b[1]) * d.s : k[3] - k[1]) * (r.kommtH || .72), unten = g.y; g.geist = true; g.ordne(); this.dinge.push(g); const w = this; this.faden(function* () { yield g.gleit(g.x, oben, .35); w.ton(r.kommtTon || 'kichern', d); yield g.reagier('wackeln'); yield .6; yield g.gleit(g.x, unten, .3); g.ende(); w.dinge.splice(w.dinge.indexOf(g), 1); d.gast = null; }()); return z; }

        // ----- searching -----
        neuerAuftrag(nr) {
            const alle = this.def.such, st = this.st.stufe || 1, offen = alle.map((a, i) => i).filter(i => (alle[i].st || 1) === st && !this.st.such.includes(i)); let i = nr;
            if (i == null) { if (!offen.length) { this.st.such = this.st.such.filter(j => (alle[j].st || 1) !== st); return this.neuerAuftrag(alle.findIndex(a => (a.st || 1) === st)); } const l = offen.filter(j => j !== this.letzterAuftrag); i = WW.aus(l.length ? l : offen); }
            const a = alle[i]; this.letzterAuftrag = i; this.auftrag = { i, a, ziele: [].concat(a.ziel), da: [], n: a.n || 1, hilfe: 0 }; if (a.nur && (a.nur === 'nacht') !== this.nacht) { this.tag(a.nur === 'nacht'); } this.leuchtAus(); WW.melde('auftrag', this.auftrag); return this.auftrag;
        }
        suchTreffer(sx, sy, l) {
            const A = this.auftrag; if (!A || A.fertig) { return null; } const min = (A.a.st || 1) === 1 ? 80 : 44; let t = null; for (const id of A.ziele) { if (A.da.includes(id)) { continue; } const d = this.nachId[id]; if (!d || !d.c.visible) { continue; } if (l.includes(d) && (l.indexOf(d) < 4)) { t = d; break; } const k = this.schirmKasten(d), b = Math.max(0, min - (k[2] - k[0])) / 2, h = Math.max(0, min - (k[3] - k[1])) / 2; if (sx > k[0] - b && sx < k[2] + b && sy > k[1] - h && sy < k[3] + h) { t = d; break; } } if (!t) { return null; }
            A.da.push(t.id); const k = this.schirmKasten(t), fertig = A.da.length >= A.n; S.staeube(t.e, ...S.zuWelt(t.e, (k[0] + k[2]) / 2, (k[1] + k[3]) / 2), 'stern', { n: fertig ? 26 : 12, v0: 190, g: 160, leben: 1.3, s: [.8, .3], dreh: 4 }); if (t.istFigur) { if (!t.reaktion) { t.reaktion = new L.Faden(function* () { t.miene = 'freude'; yield t.typ.art === 'mensch' ? t.tu('jubeln', 1.4) : t.huepf(30, 2); t.miene = t.o.mine || 'normal'; }()); } } else if (!t.r) { t.reagier('wachsen').los(); }
            WW.klang(fertig ? 'gefunden' : 'plopp'); WW.melde('gefunden', A, t, fertig);
            if (fertig) { A.fertig = true; if (!this.st.such.includes(A.i)) { this.st.such.push(A.i); } this.st.gesucht++; WW.speichern(); WW.nutzung.ereignis('auftrag', this.id, A.hilfe ? 'mit Hilfe gefunden' : 'gefunden'); this.leuchtAus(); if (this.st.gesucht >= 20) { this.radVerdient('suchen'); } }
            return t;
        }

        // ----- riddles. Progress: st.raetsel[id] = number of finished steps, steps of an "alle" group count one by one (list) -----
        /** flat list of steps with their state: { r, i, j, s, frei, fertig } */
        schritte(r) { const st = this.st.raetsel[r.id] || 0, n = typeof st === 'number' ? st : st.n, teil = typeof st === 'number' ? [] : st.t, l = []; r.schritte.forEach((s, i) => { if (s.alle) { s.alle.forEach((q, j) => l.push({ r, i, j, s: q, fertig: i < n || (i === n && teil.includes(j)), frei: i === n && !teil.includes(j) })); } else { l.push({ r, i, j: -1, s, fertig: i < n, frei: i === n }); } }); return l; }
        geloest(r) { const st = this.st.raetsel[r.id] || 0; return (typeof st === 'number' ? st : st.n) >= r.schritte.length; }
        get geloestZahl() { return this.def.raetsel.filter(r => this.geloest(r)).length; }
        /** things in the bag = won minus used */
        beutel() { const l = []; for (const r of this.def.raetsel) { for (const e of this.schritte(r)) { if (!e.fertig) { continue; } const s = e.s; for (const g of [].concat(s.gibt || (s.nimm ? s.nimm : []))) { l.push(g); } if (!s.behalte) { for (const v of [].concat(s.nutze || [], s.mische || [])) { const i = l.indexOf(v); if (i >= 0) { l.splice(i, 1); } } } } } return l; }
        ziel(s) { return s.von || s.auf || s.tipp || (s.folge && s.folge[(this.folgeStand || {})[s.folge.join()] || 0]) || (s.stell && Object.keys(s.stell).find(k => (this.drehStand[k] || 0) !== s.stell[k])) || (s.stell && Object.keys(s.stell)[0]) || null; }
        freie() { const l = []; for (const r of this.def.raetsel) { if (!this.geloest(r)) { for (const e of this.schritte(r)) { if (e.frei) { l.push(e); } } } } return l; }
        raetselTipp(sx, sy, l) {
            if (this.beschaeftigt) { return this.beschaeftigt; } const hand = this.inHand, bt = this.beutel(); let best = null, treff = null;
            for (const e of this.freie()) {
                const s = e.s, z = [].concat(s.von || s.auf || s.tipp || s.folge || (s.stell ? Object.keys(s.stell) : [])); for (const id of new Set(z)) {
                    const d = this.nachId[id]; if (!d || !d.c.visible) { continue; } const k = this.schirmKasten(d), b = Math.max(0, 46 - (k[2] - k[0])) / 2, h = Math.max(0, 46 - (k[3] - k[1])) / 2, i = l.indexOf(d), innen = i >= 0 && i < 4 || (sx > k[0] - b && sx < k[2] + b && sy > k[1] - h && sy < k[3] + h && (l.length === 0 || l[0].deko || (k[2] - k[0]) < 60)); if (!innen) { continue; }
                    const rang = (i >= 0 ? i : 9) + (s.nutze && s.nutze !== hand ? 20 : 0); if (!best || rang < best.rang) { best = { rang, e, d, id }; } } }
            if (best) {
                const { e, d, id } = best, s = e.s; if (s.nacht != null && s.nacht !== this.nacht) { best = null; } else if (s.nutze) {
                    if (hand === s.nutze) { this.erledige(e, d); return d; } if (hand) { this.passtNicht(d); return d; } if (d.o.wunsch !== false && s.wunsch !== false) { this.antworte(d); if (d.istFigur || s.wunsch) { this.blase(d, this.itemBild(s.wunsch || s.nutze), 2.4); } return d; }
                } else if (hand) { this.passtNicht(d); return d; } else if (s.folge) { treff = this.folge(e, d, id); return d; } else if (s.stell) { this.drehe(d, id, e); return d; } else { this.erledige(e, d); return d; }
            }
            if (hand && l.length) { const d = l.find(q => !q.deko) || l[0]; this.passtNicht(d); return d; } return treff;
        }
        itemBild(n) { const i = (this.def.dinge || {})[n]; return i ? i.bild : n; }
        passtNicht(d) { WW.klang('falschort', d); if (d && !d.istFigur && !d.r) { d.reagier('zittern').los(); } else if (d && d.istFigur && !d.reaktion) { d.reaktion = new L.Faden(function* () { yield d.tu('schuetteln', .9); }()); } this.nimmInHand(null); WW.melde('passtnicht'); }
        nimmInHand(n) { this.inHand = n; WW.melde('beutel'); }
        folge(e, d, id) { const s = e.s, k = s.folge.join(), F = this.folgeStand = this.folgeStand || {}; let n = F[k] || 0; this.antworte(d); if (s.folge[n] === id) { n++; d.funken('funke', 5); } else { if (n) { WW.klang('falschort', d); } n = s.folge[0] === id ? 1 : 0; } F[k] = n; if (n >= s.folge.length) { F[k] = 0; this.erledige(e, d); } return d; }
        /** things with several positions: w.drehbar(id, n, (d, position) => ...) */
        drehbar(id, n, zeige) { this.drehStand = this.drehStand || {}; const d = this.hol(id); d.dreh_n = n; d.zeigeDreh = zeige; const g = (this.st.dreh || {})[id] || 0; this.drehStand[id] = g; zeige(d, g); }
        drehe(d, id, e) { const n = d.dreh_n; if (!n) { WW.fehler('drehbar fehlt: ' + id); return; } const v = this.drehStand[id] = ((this.drehStand[id] || 0) + 1) % n; (this.st.dreh = this.st.dreh || {})[id] = v; WW.speichern(); WW.klang(d.o.ton || 'zahnrad', d); d.zeigeDreh(d, v); if (!d.istFigur && !d.r) { d.reagier('ruhig').los(); } if (e && Object.keys(e.s.stell).every(k => (this.drehStand[k] || 0) === e.s.stell[k])) { this.erledige(e, d); } }
        kombiniere(a, b) { const e = this.freie().find(q => q.s.mische && q.s.mische.includes(a) && q.s.mische.includes(b) && a !== b); if (!e) { WW.klang('falschort'); this.nimmInHand(null); return false; } this.erledige(e, null); return true; }
        /** a step is done: play its scene, save, tell the page */
        erledige(e, d) {
            const { r, i, j, s } = e, w = this; if (j < 0) { this.st.raetsel[r.id] = i + 1; } else { let t = this.st.raetsel[r.id]; if (typeof t !== 'object') { t = { n: i, t: [] }; } t.t.push(j); if (t.t.length >= r.schritte[i].alle.length) { t = i + 1; } this.st.raetsel[r.id] = t; }
            this.inHand = null; WW.speichern(); this.leuchtAus(); const fertig = this.geloest(r); if (d) { WW.klang(s.nimm ? 'nimm' : s.nutze ? 'nutze' : s.tipp ? 'klick' : 'zauber', d); d.funken('funke', 10); } else { WW.klang('kombiniere'); } this.beschaeftigt = d || true;
            this.faden(function* () {
                if (s.nimm && d && !d.istFigur && s.weg !== false) { yield d.reagier('wachsen'); d.weg = true; } if (s.tut) { yield s.tut(w); } w.beschaeftigt = null; WW.melde('beutel', s.gibt || s.nimm); WW.melde('schritt', r, e);
                if (fertig) { WW.klang('geloest'); const K = S.kamera; S.staeube(null, S.sicht.b / 2, -20, 'konfetti', { n: 60, streu: S.sicht.b * .5, streuy: 10, vy: 120, g: 90, leben: 3, s: [.9, .8], dreh: 6, wehen: 40, verteilt: .8 }); const hf = (w.st.hilfe[r.id] || 0) > 0; WW.nutzung.ereignis('raetsel', w.id + '/' + r.id, hf ? 'mit Hilfe gelöst' : 'gelöst', r.titel); WW.melde('geloest', r, K); if (r.kaninchen) { w.radVerdient('raetseln'); } if (w.geloestZahl === w.def.raetsel.length) { WW.nutzung.ereignis('welt', w.id, 'fertig'); } WW.ton && WW.ton.musik(w.def.musik || w.id, { stufe: w.geloestZahl / 12, nacht: w.nacht }); }
            }(), 'raetsel');
        }
        /** after loading: play all finished steps again without showing them */
        stelleHer() { this.sofortModus = true; WW.weltweit.still = true; for (const r of this.def.raetsel || []) { for (const e of this.schritte(r)) { if (e.fertig) { const s = e.s; if (s.nimm && s.weg !== false && s.von && this.nachId[s.von] && !this.nachId[s.von].istFigur) { this.nachId[s.von].weg = true; } if (s.tut) { L.sofort(s.tut(this)); } } } } this.sofortModus = false; WW.weltweit.still = false; for (const t of S.teilchen) { t.an = false; } }

        // ----- help: the firefly. step 1 = region, 2 = exact place, 3 = what to do -----
        hilfe() {
            let id = null, n = 0, satz = null; if (this.modus === 'suchen' && this.auftrag && !this.auftrag.fertig) { const A = this.auftrag; id = A.ziele.find(z => !A.da.includes(z)); n = ++A.hilfe; }
            else if (this.modus === 'raetseln') { const f = this.freie(), r = this.gewaehlt && !this.geloest(this.gewaehlt) ? this.gewaehlt : null, e = f.find(q => q.r === r && !q.s.mische) || f.find(q => q.r === r) || f[0]; if (!e) { return null; } this.gewaehlt = e.r; const k = e.r.id + '-' + e.i + '-' + e.j; this.hk = this.hk === k ? k : (this.hn = 0, k); n = ++this.hn; this.st.hilfe[e.r.id] = (this.st.hilfe[e.r.id] || 0) + 1; WW.speichern(); id = this.ziel(e.s); satz = e.s.hin; if (e.s.nacht != null && e.s.nacht !== this.nacht && n > 1) { satz = e.s.nacht ? 'Das geht nur bei Nacht.' : 'Das geht nur am Tag.'; } if (!id) { WW.melde('hinweis', 3, satz); return { stufe: 3, satz }; } } else { return null; }
            n = Math.min(3, n); let d = this.nachId[id]; if (!d) { return null; } if (d.o.nur && (d.o.nur === 'nacht') !== this.nacht) { this.tag(d.o.nur === 'nacht'); } if (d.o.unter) { const u = this.hol(d.o.unter); if (!u.stand) { d = u; } } let haus = d.haus; if (haus && n > 1 && !haus.offen) { haus.oeffne(true).los(); } const x = d.weltX(), y = (d.kasten()[1] + d.kasten()[3]) / 2, K = S.kamera; const [wx, wy] = this.zuHaupt(d.e, x, y); if (n === 1) { S.fahre(wx + WW.von(-190, 190), wy + WW.von(-90, 90), Math.max(1, Math.min(1.1, K.z / S.grundzoom))); } else { S.fahre(wx, wy, Math.max(1.5, K.z / S.grundzoom)); }
            this.leuchtAus(); this.leucht = { d, n, t: 0, c: new P.Container(), sx: S.sicht.b - 60, sy: 60, x: null, frei: true }; WW.klang('gluehwurm'); WW.melde('hinweis', n, satz); return { stufe: n, satz };
        }
        /** middle of the screen that shows a point of layer e in the middle */
        zuHaupt(e, x, y) { return [x, y + (e.dy || 0) / e.f]; }
        leuchtAus() { if (this.leucht) { const l = this.leucht; this.leucht = null; if (l.s) { l.s.destroy(); l.g.destroy(); } } }
        _leucht(dt) {
            const l = this.leucht; l.t += dt; const k = this.schirmKasten(l.d), mx = (k[0] + k[2]) / 2, my = (k[1] + k[3]) / 2, r = l.n === 1 ? 170 : Math.max(34, Math.min(120, (k[2] - k[0]) * .6)), zx = mx + Math.cos(l.t * (l.n === 1 ? 1.1 : 2.6)) * r, zy = my + Math.sin(l.t * (l.n === 1 ? 1.7 : 2.6)) * r * .7, a = 1 - Math.exp(-dt * 2.8); l.sx += (zx - l.sx) * a; l.sy += (zy - l.sy) * a;
            const t = M.tafel('d:gluehwurm', ['gluehwurm']), b = t.hol(S.dpr * 1.5, 0); if (!l.g) { l.g = new P.Sprite(S.T.schein); l.g.anchor.set(.5); l.g.blendMode = 'add'; l.g._roundPixels = 1; l.g.tint = 0xd8ff7a; l.s = new P.Sprite(); S.ueber.addChild(l.g, l.s); } l.g.position.set(l.sx, l.sy); l.g.setSize(150 + Math.sin(l.t * 5) * 14, 150 + Math.sin(l.t * 5) * 14); l.g.alpha = .9; if (b) { l.d.w && L.Ding.prototype.klebe2.call({ e: { art: 0 } }, l.s, S.ueber, t, b, 0, 1); l.s.position.set(l.sx, l.sy + Math.sin(l.t * 9) * 3); } l.p = (l.p || 0) - dt; if (l.p < 0) { l.p = .12; S.staeube(null, l.sx, l.sy, 'funke', { n: 1, v0: 14, g: 24, leben: .9, s: [.35, .1], streu: 5 }); } if (l.t > 14) { this.leuchtAus(); }
        }

        // ----- the white rabbit: peeps out, runs away; caught five times it leaves its cog wheel -----
        _kaninchen(dt) {
            const def = this.def.kaninchen; if (!def || !def.length || this.ohneKaninchen) { return; } if (!this.kan) { const f = this.figur('kaninchen', 'kaninchen', 0, 0, { ebene: (def[0][2] || 'haupt'), tempo: 260, stimme: 'kind', hoehe: 1.3 }); f.weg = true; f.o.nichtZaehlen = true; this.kan = { d: f, warte: 6 + WW.z() * 6, nr: Math.floor(WW.z() * def.length) }; } const k = this.kan, d = k.d; if (k.lauf) { if (k.lauf.schritt(dt)) { k.lauf = null; d.weg = true; k.warte = 7 + WW.z() * 10; } return; } k.warte -= dt; if (k.warte > 0) { return; }
            // the nearest hiding places come first: the player shall meet it
            const sicht = def.map((p, i) => [Math.abs(p[0] - S.kamera.x) + Math.abs(p[1] - S.kamera.y) + WW.z() * 700, i]).filter(q => q[1] !== k.nr).sort((a, b) => a[0] - b[0]); k.nr = (sicht[0] || [0, 0])[1]; this.kaninchenKommt(def[k.nr]);
        }
        kaninchenKommt(p) { const k = this.kan, d = k.d, e = this.ebeneFuer(p[2]); if (d.e !== e) { d.e = e; e.c.addChild(d.c); } d.x = p[0]; d.y = p[1]; d.heim = [p[0], p[1]]; d.weg = false; d.alpha = 1; d.blende = null; d.ordne(); d.laeuft = false; d.reaktion = null; const w = this, r = p[3] || (WW.z() < .5 ? -1 : 1); d.schau(r); d.gefangen = false; k.lauf = new L.Faden(function* () { yield d.erscheine(); w.ton('kaninchen', d); yield d.tu('gruebeln', 1.6); d.bleib('halten'); if (WW.z() < .7) { yield d.denk('taschenuhr', 2); } yield d.tu('staunen', 1); yield 2.6; yield d.tu('erschrecken', .6); yield [d.geh(p[0] + r * 260, p[1]), function* () { yield .5; yield d.verschwinde(); }()]; }()); }
        fangKaninchen() {
            const k = this.kan, d = k.d, w = this; if (d.gefangen) { return; } d.gefangen = true; this.st.kan++; WW.speichern(); WW.nutzung.ereignis('kaninchen', this.id, 'erwischt'); const p = d.heim, r = d.x > S.kamera.x ? 1 : -1; d.funken('funke', 14); WW.klang('kaninchen', d); WW.melde('kaninchen', this.st.kan); if (this.st.kan >= 5) { this.radVerdient('stoebern'); } d.nimmAn(); k.lauf = new L.Faden(function* () { d.miene = 'staunen'; yield [d.tu('erschrecken', .5), d.ruf('staunen')]; d.miene = 'freude'; yield d.huepf(50, 1); yield [d.geh(p[0] + r * 380, p[1], { tempo: 420 }), function* () { yield .5; yield d.verschwinde(); }()]; d.miene = 'normal'; }());
        }
        radVerdient(wie) { if (this.st.rad) { return; } this.st.rad = true; WW.speichern(true); WW.nutzung.ereignis('zahnrad', this.id, 'bekommen'); const w = this; this.faden(function* () { yield 1.2; WW.klang('zaubergross'); WW.melde('rad', w.id, wie); }()); }
        ende() { this.leuchtAus(); for (const b of this.blasen) { b.c.destroy({ children: true }); } this.blasen = []; for (const d of this.dinge) { for (const l of d.lampen) { S.lampeWeg(l); } } this.dinge = []; this.faeden = []; this.tot = true; }
    }
    WW.Welt = Welt;

    // ---------- loading and leaving ----------
    const geladen = {};
    WW.ladeDatei = id => geladen[id] || (geladen[id] = new Promise((ok, nein) => { if (WW.welten[id]) { ok(); return; } const s = document.createElement('script'); s.src = 'js/welten/' + id + '.js'; s.onload = ok; s.onerror = () => { delete geladen[id]; nein(new Error('Welt nicht geladen: ' + id)); }; document.head.appendChild(s); }));
    let weltschritt = null;
    /** build a world; the cover lies over it until the visible part is painted */
    WW.oeffne = async function (id, o) {
        o = o || {}; const alt = WW.jetzt; await WW.ladeDatei(id); if (alt) { alt.ende(); WW.jetzt = null; } if (weltschritt) { S.schritte.splice(S.schritte.indexOf(weltschritt), 1); weltschritt = null; }
        S.leeren(); M.vergiss(['d:' + id + ':', 'f:' + id + ':', 't:' + id + ':', 't:schn', 't:st', 't:f', 'd:blase', 'd:gl', 'f:kan']); if (!WW.welten[id].bereit) { WW.bereite(id); M.lade(id); }
        const def = WW.welten[id], w = new Welt(def); WW.weltweit.still = false; w.drehStand = {}; S.grenzen = { b: def.breite, h: def.hoehe, zmin: def.zmin || .5, zmax: def.zmax || 3.6 }; S.stimmung = Object.assign({ licht: ['#fff2dc', '#4a4f96'], dunst: ['#b9cfe0', '#2c3566'], himmel: [['#6fa9c9', '#bfe0dc', '#fbe3b8'], ['#0e1238', '#2a2d6b', '#6a4a86']] }, def.stimmung);
        const nacht = o.nacht != null ? o.nacht : w.st.nacht != null ? w.st.nacht : !!def.nachtStart; S.nachtZiel = S.nachtWert = nacht ? 1 : 0; def.bau(w); w.stelleHer(); const st = o.ort || def.start || [def.breite / 2, def.hoehe / 2, 1]; S.springe(st[0], st[1], st[2] || 1); WW.jetzt = w; weltschritt = dt => { if (!w.tot) { w.schritt(dt); } }; S.schritte.push(weltschritt); WW.melde('nacht', nacht); return w;
    };
    /** resolves when everything visible is painted in the right size (or after max seconds) */
    WW.bereit = function (max) { return new Promise(ok => { const t0 = performance.now(); let ruhig = 0; const p = () => { if (M.offen === 0) { ruhig++; } else { ruhig = 0; } if (ruhig > 3 || performance.now() - t0 > (max || 20) * 1000) { ok(M.offen); } else { setTimeout(p, 40); } }; setTimeout(p, 120); }); };
})();
