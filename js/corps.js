'use strict';
/* F12 – Silhouette du corps (face et dos).
   Repère : viewBox 320 × 660. Les côtés sont ceux de SON corps :
   - vue de face : son côté droit est à GAUCHE de l'écran ;
   - vue de dos  : son côté droit est à DROITE de l'écran.
   Couches : silhouette (volume en dégradé) → détails anatomiques discrets →
   zone choisie en rouge (découpée dans le corps) → zones tactiles invisibles, plus larges que le dessin. */

/* ---------- Contour : moitié gauche de l'écran en courbes de Bézier, la droite est calculée en miroir ---------- */
const DEPART = [147, 84];
const DEMI_CONTOUR = [            // [contrôle 1, contrôle 2, point]
  [[147, 100], [147, 108], [146, 118]],   // cou
  [[138, 128], [118, 131], [104, 135]],   // trapèze
  [[90, 139], [83, 152], [82, 170]],      // épaule (deltoïde)
  [[79, 200], [73, 240], [68, 278]],      // bras, face externe → coude
  [[63, 310], [57, 345], [53, 372]],      // avant-bras → poignet
  [[44, 388], [40, 410], [44, 428]],      // main, bord externe
  [[48, 440], [58, 446], [64, 437]],      // bout des doigts
  [[70, 422], [72, 402], [70, 390]],      // pouce
  [[74, 385], [75, 379], [73, 374]],      // creux du pouce → poignet
  [[77, 345], [82, 315], [86, 285]],      // avant-bras, face interne
  [[92, 255], [98, 225], [105, 198]],     // bras, face interne → aisselle
  [[108, 196], [110, 198], [111, 204]],   // aisselle
  [[106, 222], [107, 242], [114, 256]],   // poitrine
  [[120, 270], [123, 288], [121, 300]],   // taille
  [[117, 322], [104, 345], [102, 372]],   // hanche
  [[100, 402], [104, 442], [110, 480]],   // cuisse, face externe
  [[112, 500], [110, 520], [112, 536]],   // genou
  [[106, 560], [106, 588], [114, 612]],   // mollet → cheville
  [[110, 630], [100, 644], [102, 651]],   // talon
  [[106, 657], [140, 658], [150, 653]],   // plante, orteils
  [[154, 646], [152, 630], [150, 614]],   // cou-de-pied → cheville interne
  [[154, 590], [156, 565], [152, 540]],   // mollet, face interne
  [[150, 520], [152, 505], [154, 490]],   // genou, face interne
  [[156, 450], [158, 420], [160, 396]],   // cuisse, face interne → entrejambe
];
const mx = ([x, y]) => [320 - x, y];
const pt = ([x, y]) => `${x},${y}`;
const CONTOUR = (() => {
  let d = `M${pt(DEPART)}`;
  for (const [c1, c2, p] of DEMI_CONTOUR) d += ` C${pt(c1)} ${pt(c2)} ${pt(p)}`;
  // retour par la moitié droite, en miroir et en sens inverse
  for (let i = DEMI_CONTOUR.length - 1; i >= 0; i--) {
    const [c1, c2] = DEMI_CONTOUR[i];
    const precedent = i > 0 ? DEMI_CONTOUR[i - 1][2] : DEPART;
    d += ` C${pt(mx(c2))} ${pt(mx(c1))} ${pt(mx(precedent))}`;
  }
  return d + ' Z';
})();
const TETE = [160, 50, 31, 40];   // cx, cy, rx, ry

/* Détails anatomiques (traits discrets), décrits pour la moitié gauche puis mis en miroir. */
const sym = d => [d, d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${320 - +x},${y}`)];
const DETAILS = {
  face: [
    ...sym('M134,134 Q147,141 157,137'),              // clavicule
    ...sym('M116,236 Q132,252 152,242'),              // sous la poitrine
    ...sym('M120,352 Q140,376 156,391'),              // pli de l'aine
    ...sym('M121,520 Q131,528 142,521'),              // rotule
    ...sym('M58,398 Q62,410 66,418'),                 // pouce
  ],
  dos: [
    'M160,132 L160,356',                              // colonne
    ...sym('M124,166 Q128,196 148,214'),              // omoplate
    ...sym('M126,300 Q142,306 152,300'),              // creux des reins
    'M160,356 L160,394',                              // sillon fessier
    ...sym('M110,390 Q132,406 156,398'),              // pli fessier
    ...sym('M120,526 L142,526'),                      // creux du genou
    ...sym('M70,282 Q76,286 82,284'),                 // coude
  ],
};

/* Cheveux mi-longs, sobres. De face : ils encadrent le visage ; de dos : ils couvrent la tête. */
const CHEVEUX = {
  // masse arriÃ¨re (visible de chaque cÃ´tÃ© de la tÃªte et du cou) + frange sur le dessus du crÃ¢ne
  derriere: 'M126,56 C120,16 150,4 160,6 C172,4 200,16 194,56 C198,80 196,98 190,108 C176,114 144,114 130,108 C124,98 122,80 126,56 Z',
  frange: 'M129,50 C127,20 148,9 160,9 C172,9 193,20 191,50 C186,36 174,28 160,28 C146,28 134,36 129,50 Z',
};

/* ---------- Zones (zones tactiles : rectangles [x, y, l, h] de la moitié gauche, miroir à droite) ---------- */
const FORMES = {
  tete:      { e: [160, 50, 44, 46] },
  cou:       { r: [132, 92, 56, 36] },
  haut:      { r: [110, 128, 100, 112] },
  milieu:    { r: [104, 240, 112, 75] },
  bas:       { r: [100, 315, 120, 80] },
  hautDos:   { r: [110, 128, 100, 87] },
  milieuDos: { r: [104, 215, 112, 75] },
  basDos:    { r: [102, 290, 116, 60] },
  epaule:    { g: [64, 128, 46, 50] },
  bras:      { g: [50, 178, 56, 97] },
  coude:     { g: [44, 275, 58, 35] },
  avantbras: { g: [38, 310, 60, 62] },
  main:      { g: [28, 372, 64, 78] },
  cuisse:    { g: [96, 395, 64, 100] },
  fesse:     { g: [96, 350, 64, 82] },
  arcuisse:  { g: [96, 432, 64, 63] },
  genou:     { g: [96, 495, 64, 50] },
  jambe:     { g: [96, 545, 64, 68] },
  pied:      { g: [88, 613, 72, 46] },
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
  ['hautDos', 'en haut du dos'], ['milieuDos', 'au milieu du dos'], ['basDos', 'en bas du dos'],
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
  const active = zones.filter(z => z.texte === zoneActive).map(z => formeSvg(z.forme, 'class="zone-active" rx="18"')).join('');
  const tactiles = zones.map(z => formeSvg(z.forme,
    `class="zone-hit" data-act="zone" data-zone="${esc(z.texte)}" aria-label="J'ai mal ${esc(z.texte)}"`)).join('');
  const details = DETAILS[vue].map(d => `<path d="${d}"/>`).join('') + (vue === 'face' ? '<ellipse cx="160" cy="302" rx="2.5" ry="3.5"/>' : '');
  const [gauche, droite] = vue === 'face' ? ['D', 'G'] : ['G', 'D'];
  return `<svg viewBox="0 0 320 660" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Corps vu ${vue === 'face' ? 'de face' : 'de dos'}">
    <defs>
      <clipPath id="${id}">${corps}</clipPath>
      <linearGradient id="${id}-vol" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" class="vol-bord"/><stop offset=".5" class="vol-centre"/><stop offset="1" class="vol-bord"/>
      </linearGradient>
    </defs>
    ${vue === 'face' ? `<path class="cheveux" d="${CHEVEUX.derriere}"/>` : ''}
    <g class="silhouette" fill="url(#${id}-vol)">${corps}</g>
    <g clip-path="url(#${id})"><g class="zone-active-g">${active}</g><g class="details">${details}</g></g>
    <path class="contour" d="${CONTOUR}"/><ellipse class="contour" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>
    <path class="cheveux" d="${vue === 'face' ? CHEVEUX.frange : CHEVEUX.derriere}"/>
    <text class="repere" x="24" y="650">${gauche}</text><text class="repere" x="296" y="650">${droite}</text>
    ${tactiles}
  </svg>`;
}
