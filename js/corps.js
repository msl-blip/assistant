'use strict';
/* F12 – Silhouette du corps (face et dos).
   Repère : viewBox 320 × 660. Les côtés sont ceux de SON corps :
   - vue de face : son côté droit est à GAUCHE de l'écran ;
   - vue de dos  : son côté droit est à DROITE de l'écran.
   Dessin en trois couches :
   1. la silhouette (contour réaliste) ;
   2. les zones visibles, découpées à l'intérieur du contour (lignes de séparation, zone choisie en rouge) ;
   3. les zones tactiles, invisibles et plus larges que le dessin, pour rester faciles à toucher. */

// Contour du corps (symétrique) et tête.
const TETE = [160, 56, 40, 50];
const CONTOUR = 'M146,100 L144,132 Q120,140 96,150 Q70,156 68,184 Q62,240 58,290 Q52,340 50,380 ' +
  'Q40,412 48,440 Q60,456 72,442 Q80,416 74,386 Q80,340 84,300 Q90,250 100,204 ' +
  'Q104,250 116,290 Q100,330 100,376 Q98,450 110,500 Q104,560 112,610 Q94,640 104,652 ' +
  'L152,652 Q158,630 150,612 Q152,560 150,510 Q154,450 158,400 Q160,392 162,400 ' +
  'Q166,450 170,510 Q168,560 170,612 Q162,630 168,652 L216,652 Q226,640 208,610 ' +
  'Q216,560 210,500 Q222,450 220,376 Q220,330 204,290 Q216,250 220,204 ' +
  'Q230,250 236,300 Q240,340 246,386 Q240,416 248,442 Q260,456 272,440 Q280,412 270,380 ' +
  'Q268,340 262,290 Q258,240 252,184 Q250,156 224,150 Q200,140 176,132 L174,100 Z';

// Formes des zones. Rectangles [x, y, l, h] pour la moitié gauche de l'écran ; la droite est le miroir.
const FORMES = {
  tete:      { e: [160, 56, 48, 54] },
  cou:       { r: [130, 106, 60, 36] },
  haut:      { r: [100, 142, 120, 98] },
  milieu:    { r: [100, 240, 120, 80] },
  bas:       { r: [100, 320, 120, 70] },
  epaule:    { g: [40, 142, 60, 48] },
  bras:      { g: [40, 190, 60, 95] },
  coude:     { g: [40, 285, 60, 35] },
  avantbras: { g: [40, 320, 60, 60] },
  main:      { g: [30, 380, 70, 80] },
  cuisse:    { g: [92, 390, 68, 105] },
  fesse:     { g: [92, 390, 68, 55] },
  arcuisse:  { g: [92, 445, 68, 50] },
  genou:     { g: [92, 495, 68, 55] },
  jambe:     { g: [92, 550, 68, 62] },
  pied:      { g: [86, 612, 74, 46] },
};
const miroir = ([x, y, l, h]) => [320 - x - l, y, l, h];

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
        forme: { r: moitie === 'g' ? f.g : miroir(f.g) },
        texte: texte.replace('{m}', droite ? 'droit' : 'gauche').replace('{f}', droite ? 'droite' : 'gauche'),
      });
    }
  }
  return zones;
}

function formeSvg(forme, attrs) {
  if (forme.e) { const [cx, cy, rx, ry] = forme.e; return `<ellipse ${attrs} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`; }
  const [x, y, w, h] = forme.r;
  return `<rect ${attrs} x="${x}" y="${y}" width="${w}" height="${h}"/>`;
}

function svgVue(vue, zoneActive) {
  const id = 'silh-' + vue;
  const zones = zonesVue(vue);
  const [cx, cy, rx, ry] = TETE;
  const corps = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><path d="${CONTOUR}"/>`;
  const visibles = zones.map(z => formeSvg(z.forme, `class="zone-vis${z.texte === zoneActive ? ' active' : ''}"`)).join('');
  const tactiles = zones.map(z => formeSvg(z.forme,
    `class="zone-hit" data-act="zone" data-zone="${esc(z.texte)}" aria-label="J'ai mal ${esc(z.texte)}"`)).join('');
  // Détails discrets : nombril de face, colonne vertébrale de dos
  const detail = vue === 'face'
    ? '<ellipse class="detail" cx="160" cy="300" rx="3" ry="4"/>'
    : '<path class="detail" d="M160,140 L160,380" fill="none"/>';
  const [gauche, droite] = vue === 'face' ? ['D', 'G'] : ['G', 'D'];
  return `<svg viewBox="0 0 320 660" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Corps vu ${vue === 'face' ? 'de face' : 'de dos'}">
    <defs><clipPath id="${id}">${corps}</clipPath></defs>
    <g class="silhouette">${corps}</g>
    <g clip-path="url(#${id})">${visibles}${detail}</g>
    <path class="contour" d="${CONTOUR}"/><ellipse class="contour" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>
    <text class="repere" x="24" y="650">${gauche}</text><text class="repere" x="296" y="650">${droite}</text>
    ${tactiles}
  </svg>`;
}
