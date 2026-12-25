/* WimmelWELT - nutzung-app.js: usage statistics on this device only (js/nutzung.js, the same file in all kukifex web apps; kept 1 year).
     art 'welt'       was = <world>/<stoebern|suchen|raetseln>   time;  was = <world>: 'fertig' (all riddles solved)
     art 'auftrag'    was = <world>       'gefunden', 'mit Hilfe gefunden'
     art 'raetsel'    was = <world>/<id>  'gelöst', 'mit Hilfe gelöst'
     art 'ding'       was = <world>       'angetippt'     art 'kaninchen' 'erwischt'     art 'zahnrad' 'bekommen'     art 'schirm' buch, finale (time) */
(function () {
    'use strict';
    const WW = window.WW, N = window.NUTZUNG; if (!N) { return; }
    const TITEL = { hexenmarkt: 'Hexenmarkt', katzenstadt: 'Katzenstadt', schloss: 'Schloss der Prinzessin', wunderland: 'Wunderland', zauberwald: 'Zauberwald', jahrmarkt: 'Fliegender Jahrmarkt', buch: 'Das Buch', finale: 'Die große Uhr' }, ART = { stoebern: 'Stöbern', suchen: 'Suchen', raetseln: 'Rätseln' };
    const name = (art, was) => { const [a, b] = String(was).split('/'); return (TITEL[a] || a) + (b ? ': ' + (ART[b] || b) : ''); };
    WW.nutzung = { aktiv(art, was, n) { try { N.aktiv(art, was, n || name(art, was)); } catch (e) { /* statistics never break the game */ } }, ereignis(art, was, erg, n) { try { N.ereignis(art, was, erg, n ? name(art, was.split('/')[0]) + ': ' + n : name(art, was)); } catch (e) { /* ignore */ } } };
    // touching things comes in crowds: collected, written every 20 seconds
    const echt = WW.nutzung.ereignis, topf = {}; WW.nutzung.ereignis = (art, was, erg, n) => { if (art === 'ding') { topf[was] = (topf[was] || 0) + 1; } else { echt(art, was, erg, n); } }; const leere = () => { for (const k in topf) { if (topf[k]) { const z = topf[k]; topf[k] = 0; echt('ding', k, 'angetippt'); const d = N.daten && N.daten(); if (d) { const t = d.tage[Object.keys(d.tage).sort().pop()], e = t && t.e['ding:' + k]; if (e) { e.angetippt += z - 1; } } } } }; setInterval(leere, 20000); window.addEventListener('pagehide', leere); document.addEventListener('visibilitychange', () => { if (document.hidden) { leere(); } });
    N.start('WimmelWELT', { farbe: '#1f8a86', name, arten: { welt: 'Gespielt', auftrag: 'Suchaufträge', raetsel: 'Rätsel', ding: 'Angetippt', kaninchen: 'Weißes Kaninchen', zahnrad: 'Zahnräder', schirm: 'Buch und Finale' }, bericht: () => ({ fassung: WW.VERSION, einstellungen: WW.einst, stand: WW.stand }) });
})();
