'use strict';
/* F12 – Silhouette du corps (face et dos).
   Repère : viewBox 320 × 660. Les côtés sont ceux de SON corps :
   - vue de face : son côté droit est à GAUCHE de l'écran ;
   - vue de dos  : son côté droit est à DROITE de l'écran.
   Dans les textes, {m} / {f} = « droit/gauche » accordé au masculin / féminin. */

// Formes communes. x « g » = moitié gauche de l'écran, « d » = moitié droite.
const FORMES = {
  tete:      { e: [160, 58, 46, 54] },
  cou:       { r: [132, 112, 56, 36] },
  haut:      { r: [104, 148, 112, 97] },
  milieu:    { r: [104, 245, 112, 85] },
  bas:       { r: [104, 330, 112, 55] },
  epaule:    { g: [44, 148, 60, 52],  d: [216, 148, 60, 52] },
  bras:      { g: [44, 200, 60, 85],  d: [216, 200, 60, 85] },
  coude:     { g: [44, 285, 60, 40],  d: [216, 285, 60, 40] },
  avantbras: { g: [44, 325, 60, 60],  d: [216, 325, 60, 60] },
  main:      { g: [40, 385, 68, 55],  d: [212, 385, 68, 55] },
  cuisse:    { g: [106, 385, 52, 105], d: [162, 385, 52, 105] },
  fesse:     { g: [106, 385, 52, 55],  d: [162, 385, 52, 55] },
  arcuisse:  { g: [106, 440, 52, 50],  d: [162, 440, 52, 50] },
  genou:     { g: [106, 490, 52, 55],  d: [162, 490, 52, 55] },
  jambe:     { g: [106, 545, 52, 70],  d: [162, 545, 52, 70] },
  pied:      { g: [92, 615, 66, 40],   d: [162, 615, 66, 40] },
};

const ZONES_FACE = [
  ['tete', 'à la tête'], ['cou', 'au cou'],
  ['haut', 'à la poitrine'], ['milieu', 'au ventre'], ['bas', 'au bas-ventre'],
  ['epaule', "à l'épaule {f}"], ['bras', 'au bras {m}'], ['coude', 'au coude {m}'],
  ['avantbras', "à l'avant-bras {m}"], ['main', 'à la main {f}'],
  ['cuisse', 'à la cuisse {f}'], ['genou', 'au genou {m}'], ['jambe', 'à la jambe {f}'], ['pied', 'au pied {m}'],
];
const ZONES_DOS = [
  ['tete', "à l'arrière de la tête"], ['cou', 'à la nuque'],
  ['haut', 'en haut du dos'], ['milieu', 'au milieu du dos'], ['bas', 'en bas du dos'],
  ['epaule', "à l'épaule {f}"], ['bras', 'au bras {m}'], ['coude', 'au coude {m}'],
  ['avantbras', "à l'avant-bras {m}"], ['main', 'à la main {f}'],
  ['fesse', 'à la fesse {f}'], ['arcuisse', "à l'arrière de la cuisse {f}"],
  ['genou', "à l'arrière du genou {m}"], ['jambe', 'au mollet {m}'], ['pied', 'au talon {m}'],
];

function zonesVue(vue) {
  const liste = vue === 'face' ? ZONES_FACE : ZONES_DOS;
  const zones = [];
  for (const [forme, texte] of liste) {
    const f = FORMES[forme];
    if (f.e || f.r) { zones.push({ forme: f, texte }); continue; }
    for (const moitie of ['g', 'd']) {
      // de face, la moitié gauche de l'écran est son côté droit ; de dos, c'est l'inverse
      const droite = (vue === 'face') === (moitie === 'g');
      zones.push({
        forme: { r: f[moitie] },
        texte: texte.replace('{m}', droite ? 'droit' : 'gauche').replace('{f}', droite ? 'droite' : 'gauche'),
      });
    }
  }
  return zones;
}

function svgVue(vue, zoneActive) {
  const formes = zonesVue(vue).map(z => {
    const phrase = `J'ai mal ${z.texte}.`;
    const cls = `zone${z.texte === zoneActive ? ' active' : ''}`;
    const attrs = `class="${cls}" data-act="zone" data-zone="${esc(z.texte)}" aria-label="${esc(z.texte)}"`;
    if (z.forme.e) { const [cx, cy, rx, ry] = z.forme.e; return `<ellipse ${attrs} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"><title>${esc(phrase)}</title></ellipse>`; }
    const [x, y, w, h] = z.forme.r;
    return `<rect ${attrs} x="${x}" y="${y}" width="${w}" height="${h}" rx="10"><title>${esc(phrase)}</title></rect>`;
  }).join('');
  // Repères de côté sous les pieds : D = son côté droit
  const [gauche, droite] = vue === 'face' ? ['D', 'G'] : ['G', 'D'];
  const reperes = `<text class="repere" x="30" y="650">${gauche}</text><text class="repere" x="290" y="650">${droite}</text>`;
  return `<svg viewBox="0 0 320 660" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Corps vu ${vue === 'face' ? 'de face' : 'de dos'}">${formes}${reperes}</svg>`;
}
