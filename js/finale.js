/* WimmelWELT - finale.js: small helpers for the finale (picture and story in welten/finale.js). */
(function () {
    'use strict';
    const WW = window.WW;
    /** everything is done: remember it, tell the statistics, richer music */
    WW.finaleFertig = function () { const neu = !WW.stand.finale; WW.stand.finale = true; WW.speichern(true); if (neu) { WW.nutzung.ereignis('welt', 'finale', 'fertig'); } if (WW.ton) { WW.ton.musik('finale', { stufe: 1 }); } };
})();
