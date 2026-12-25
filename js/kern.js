/* WimmelWELT - kern.js: name space, settings, saved progress, helpers. */
(function () {
    'use strict';
    const WW = window.WW = window.WW || {};
    Object.assign(WW, { VERSION: '1.0.0' });
    const q = WW.frage = new URLSearchParams(location.search);
    WW.test = q.get('test') === '1';

    // ---------- small helpers ----------
    WW.klemm = (v, a, b) => v < a ? a : v > b ? b : v;
    WW.misch1 = (a, b, t) => a + (b - a) * t;
    WW.weich = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
    WW.feder = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t === 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9.4); };      // 0 -> 1 with overshoot
    WW.z = q.get('saat') ? WW.zufall ? WW.zufall(q.get('saat')) : Math.random : Math.random;
    WW.von = (a, b) => a + WW.z() * (b - a);
    WW.aus = l => l[Math.floor(WW.z() * l.length)];
    const horcher = {};
    WW.an = (was, fn) => { (horcher[was] = horcher[was] || []).push(fn); };
    WW.melde = (was, ...a) => { for (const fn of horcher[was] || []) { try { fn(...a); } catch (e) { WW.fehler(e); } } };

    // ---------- errors: collected for the tests, shown with ?zeig=1 ----------
    WW.fehlerliste = [];
    WW.fehler = e => {
        const t = String(e && e.stack || e); if (WW.fehlerliste.length < 40) { WW.fehlerliste.push(t); } if (window.console) { console.error(e); }
        if (q.get('zeig') === '1' || WW.test) { let d = document.getElementById('fehlerkasten'); if (!d) { d = document.createElement('pre'); d.id = 'fehlerkasten'; d.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99998;max-height:40%;max-width:100%;overflow:auto;background:#a00;color:#fff;font:11px monospace;margin:0;padding:6px;white-space:pre-wrap;pointer-events:none'; (document.body || document.documentElement).appendChild(d); } d.textContent = WW.fehlerliste.slice(-6).join('\n\n'); }
    };
    window.addEventListener('error', ev => WW.fehler(ev.error || ev.message)); window.addEventListener('unhandledrejection', ev => WW.fehler(ev.reason));

    // ---------- settings and progress (localStorage, keys with the prefix ww-) ----------
    const lies = (k, sonst) => { try { return Object.assign(sonst, JSON.parse(localStorage.getItem(k) || '{}')); } catch (e) { return sonst; } };
    const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or refused: the game goes on */ } };
    WW.einst = lies('ww-einst', { geraeusche: true, musik: true, stimme: true, qualitaet: 'auto' });
    WW.einstSpeichern = () => { schreib('ww-einst', WW.einst); WW.melde('einst'); };
    /* progress per world: such [ids found], gesucht (tasks ever), raetsel { id: steps done (number or list for 'any order' groups) }, kan (times the rabbit was caught), rad (gear earned), nacht, stufe (search level) */
    WW.stand = lies('ww-stand', { v: 1, welten: {}, finale: false });
    WW.standFuer = id => { const w = WW.stand.welten; w[id] = Object.assign({ such: [], gesucht: 0, raetsel: {}, kan: 0, rad: false, nacht: null, stufe: 1, hilfe: {} }, w[id]); return w[id]; };
    let uhr = 0;
    WW.speichern = sofort => { clearTimeout(uhr); if (sofort) { schreib('ww-stand', WW.stand); } else { uhr = setTimeout(() => schreib('ww-stand', WW.stand), 400); } };
    WW.neuAnfangen = id => { if (id) { delete WW.stand.welten[id]; } else { WW.stand.welten = {}; WW.stand.finale = false; } WW.speichern(true); };
    window.addEventListener('pagehide', () => WW.speichern(true));
    WW.WELTEN = ['hexenmarkt', 'katzenstadt', 'schloss', 'wunderland', 'zauberwald', 'jahrmarkt'];
    WW.raeder = () => WW.WELTEN.filter(w => (WW.stand.welten[w] || {}).rad).length;
    // no-ops until nutzung-app.js replaces them
    WW.nutzung = { aktiv() { }, ereignis() { } };
})();
