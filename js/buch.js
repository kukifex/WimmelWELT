/* WimmelWELT - buch.js: the start screen (the open book on the table, picture data in welten/buch.js) and the way to the finale. */
(function () {
    'use strict';
    const WW = window.WW, U = WW.bedienung, B = WW.buch = {};
    let zahnrad = null, gegruesst = false;
    B.zeige = async function (erstes) {
        if (!zahnrad) { zahnrad = U.knopf('zahnrad', 'zahnrad', 'Einstellungen: 3 Sekunden halten', 46, () => { WW.sag('Für Einstellungen drei Sekunden halten.', { vorrang: true }); }); U.halte(zahnrad, 3000, () => U.einstellungen()); }
        const w = await WW.betrete('buch', { sofort: true, nacht: true }); WW.nutzung.aktiv('schirm', 'buch'); if (WW.ton) { WW.ton.musik('buch', { stufe: WW.raeder() / 6, nacht: false }); }
        if (!WW.test) { WW.klang('blaettern'); w.aufbau(.9); } if (erstes && !gegruesst) { gegruesst = true; const f = () => { window.removeEventListener('pointerup', f, true); setTimeout(() => { if (WW.jetzt && WW.jetzt.id === 'buch' && !U.offen) { WW.ton && WW.ton.musik('buch', { stufe: WW.raeder() / 6 }); } }, 200); }; window.addEventListener('pointerup', f, true); } return w;
    };
    B.waehle = id => { WW.klang('blaettern'); WW.betrete(id); };
    B.uhr = () => { const n = WW.raeder(); if (n >= 6) { WW.klang('zaubergross'); WW.betrete('finale', { sofort: true, nacht: true }).then(() => { WW.nutzung.aktiv('schirm', 'finale'); WW.ton && WW.ton.musik('finale', { stufe: .3 }); }); } else { WW.sag(['Der großen Uhr fehlen noch sechs Zahnräder. Das weiße Kaninchen weiß mehr!', 'Der großen Uhr fehlen noch fünf Zahnräder.', 'Der großen Uhr fehlen noch vier Zahnräder.', 'Der großen Uhr fehlen noch drei Zahnräder.', 'Der großen Uhr fehlen noch zwei Zahnräder.', 'Nur noch ein Zahnrad fehlt!'][n], { vorrang: true }); } };
})();
