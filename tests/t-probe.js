/* scratch test: tells what the light map holds */
(async function () {
    const WW = window.WW, S = WW.buehne; await WW.bereit(20); S.takt(.03); const p = S.renderer.extract.pixels({ target: S.lichtTex }), n = p.width * p.height; let mx = [0, 0, 0], s = [0, 0, 0];
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { mx[c] = Math.max(mx[c], p.pixels[i * 4 + c]); s[c] += p.pixels[i * 4 + c]; } }
    const l = S.lampen.slice(0, 4).map(q => [q.visible, q.x | 0, q.y | 0, q.width | 0, q.alpha.toFixed(2), q.tint.toString(16), q.blendMode]);
    WW.berichte({ fertig: true, b: p.width, h: p.height, mx, mittel: s.map(v => v / n | 0), umg: S.umgebung, l, kinder: S.lichtBuehne.children.length, fehler: WW.fehlerliste });
})();
