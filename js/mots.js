// Écran « Mots » : composer une phrase mot à mot, sans clavier.
// La grille affiche une catégorie (onglet) à la fois et passe d'elle-même à la catégorie
// la plus probable ensuite (je → actions → choses…). Les verbes sont conjugués selon le
// sujet déjà présent dans la phrase, et les adjectifs accordés (au féminin pour « je »).
// Les mots composés s'ajoutent au message commun : Parler, Effacer mot, l'historique… fonctionnent comme ailleurs.

/* ================= Vocabulaire ================= */
// Proches : prénom, genre (accords), emoji. À compléter (mode proche, plus tard).
const PROCHES = [
  ['Fabien', 'm', '💑'], ['Giulia', 'f', '👧'], ['Alessio', 'm', '👦'], ['Giuliano', 'm', '👴'],
  ['Bernard', 'm', '👨'], ['Christiane', 'f', '👩'], ['Cécile', 'f', '👩'], ['Elodie', 'f', '👩'], ['Gabi', 'f', '👩'],
];

// Verbes : [infinitif, emoji, présent (je tu il nous vous ils) ou null si régulier en -er, onglet suivant]
const VERBES = [
  ['être', '🟰', 'suis es est sommes êtes sont', 'ressentis'],
  ['avoir', '🤲', 'ai as a avons avez ont', 'ressentis'],
  ['vouloir', '🙏', 'veux veux veut voulons voulez veulent', 'actions'],
  ['pouvoir', '💪', 'peux peux peut pouvons pouvez peuvent', 'actions'],
  ['aller', '➡️', 'vais vas va allons allez vont', 'lieux'],
  ['faire', '🛠️', 'fais fais fait faisons faites font', 'petits'],
  ['aimer', '❤️', null, 'actions'],
  ['manger', '🍽️', null, 'choses'],
  ['boire', '🥤', 'bois bois boit buvons buvez boivent', 'choses'],
  ['dormir', '😴', 'dors dors dort dormons dormez dorment', 'lieux'],
  ['aider', '🤝', null, 'proches'],
  ['venir', '👋', 'viens viens vient venons venez viennent', 'lieux'],
  ['voir', '👀', 'vois vois voit voyons voyez voient', 'proches'],
  ['regarder', '📺', null, 'choses'],
  ['écouter', '👂', null, 'choses'],
  ['parler', '🗣️', null, 'petits'],
  ['appeler', '📞', 'appelle appelles appelle appelons appelez appellent', 'proches'],
  ['prendre', '✋', 'prends prends prend prenons prenez prennent', 'choses'],
  ['sortir', '🚪', 'sors sors sort sortons sortez sortent', 'lieux'],
  ['rentrer', '🏠', null, 'lieux'],
  // Actions +
  ['attendre', '⏳', 'attends attends attend attendons attendez attendent', 'lieux'],
  ['comprendre', '💡', 'comprends comprends comprend comprenons comprenez comprennent', 'petits'],
  ['savoir', '🧠', 'sais sais sait savons savez savent', 'petits'],
  ['dire', '💬', 'dis dis dit disons dites disent', 'petits'],
  ['penser', '💭', null, 'petits'],
  ['devoir', '☝️', 'dois dois doit devons devez doivent', 'actions'],
  ['finir', '🏁', 'finis finis finit finissons finissez finissent', 'petits'],
  ['ouvrir', '🔓', 'ouvre ouvres ouvre ouvrons ouvrez ouvrent', 'choses'],
  ['fermer', '🔒', null, 'choses'],
  ['mettre', '👕', 'mets mets met mettons mettez mettent', 'choses'],
  ['lire', '📖', 'lis lis lit lisons lisez lisent', 'choses'],
  ['téléphoner', '📱', null, 'proches'],
  ['marcher', '🚶', null, 'lieux'],
  ['changer', '🔄', null, 'choses'],
  ['se reposer', '🛋️', null, 'lieux'],
  ['se lever', '🧍', 'lève lèves lève levons levez lèvent', 'petits'],
  ['se coucher', '🛏️', null, 'lieux'],
  ['se laver', '🚿', null, 'petits'],
  ["s'habiller", '👗', null, 'petits'],
  ["s'asseoir", '🪑', 'assieds assieds assied asseyons asseyez asseyent', 'lieux'],
];

// Adjectif : { a: 'masculin', f: 'féminin' (si irrégulier), inv: true (invariable) }
// Mot simple : { m: 'texte' }. Champ « ensuite » : onglet à afficher après.
const ONGLETS_MOTS = [
  { id: 'qui', nom: 'Qui', ico: '🙋', c: '#f39c34', mots: [
    { ouvrir: 'proches', l: 'Mes proches', i: '🫂' },
    { p: 'je', pers: 0, i: '🙋‍♀️' }, { p: 'tu', pers: 1, i: '👉' }, { p: 'il', pers: 2, i: '👨' }, { p: 'elle', pers: 2, i: '👩' },
    { p: 'on', pers: 2, i: '👥' }, { p: 'nous', pers: 3, i: '👫' }, { p: 'vous', pers: 4, i: '👨‍👩‍👧' }, { p: 'ils', pers: 5, i: '👬' },
    { p: 'elles', pers: 5, i: '👭' }, { m: 'me', i: '👈', ensuite: 'actions' }, { m: 'moi', i: '🙋‍♀️' },
  ]},
  // Proches : sous-liste ouverte par la case « Mes proches » de « Qui » (pas dans la colonne des catégories) ;
  // elle peut s'allonger sans limite (le panneau défile)
  { id: 'proches', nom: 'Mes proches', ico: '🫂', c: '#f39c34', parent: 'qui', mots: PROCHES.map(([nom, g, i]) => ({ nom, g, i })) },
  { id: 'actions', nom: 'Actions', ico: '🏃', c: '#d35fd3', mots: VERBES.slice(0, 20).map(v => ({ v })) },
  { id: 'actions2', nom: 'Actions +', ico: '➕', c: '#d35fd3', mots: VERBES.slice(20).map(v => ({ v })) },
  { id: 'ressentis', nom: 'Ressentis', ico: '😊', c: '#4aa3df', mots: [
    { m: 'mal', aux: 'avoir', i: '🤕', ensuite: 'corps' }, { m: 'faim', aux: 'avoir', i: '🍽️' }, { m: 'soif', aux: 'avoir', i: '🥤' }, { m: 'froid', aux: 'avoir', i: '🥶' },
    { m: 'chaud', aux: 'avoir', i: '🥵' }, { m: 'sommeil', aux: 'avoir', i: '😴' }, { m: 'besoin de', aux: 'avoir', i: '🙏', ensuite: 'actions' }, { m: 'envie de', aux: 'avoir', i: '✨', ensuite: 'actions' },
    { m: 'peur', aux: 'avoir', i: '😨' }, { a: 'fatigué', i: '🥱' }, { a: 'content', i: '😊' }, { a: 'triste', i: '😢' },
    { a: 'malade', i: '🤒' }, { a: 'inquiet', f: 'inquiète', i: '😟' }, { a: 'en colère', inv: true, i: '😠' }, { a: 'heureux', f: 'heureuse', i: '😃' },
    { m: 'bien', aux: 'aller', i: '👍' }, { m: 'mieux', aux: 'aller', i: '📈' }, { m: "d'accord", aux: 'être', i: '👌' }, { a: 'prêt', i: '✅' },
  ]},
  { id: 'choses', nom: 'Choses', ico: '🍽', c: '#e0c341', mots: [
    { m: "de l'eau", i: '💧' }, { m: 'du café', i: '☕' }, { m: 'du thé', i: '🍵' }, { m: 'à manger', i: '🍽️' },
    { m: 'à boire', i: '🥤' }, { m: 'du pain', i: '🥖' }, { m: 'un fruit', i: '🍎' }, { m: 'un dessert', i: '🍰' },
    { m: 'du chocolat', i: '🍫' }, { m: 'de la soupe', i: '🥣' }, { m: 'mes lunettes', i: '👓' }, { m: 'mon téléphone', i: '📱' },
    { m: 'la télé', i: '📺' }, { m: 'de la musique', i: '🎵' }, { m: 'un livre', i: '📖' }, { m: 'mes médicaments', i: '💊' },
    { m: 'un mouchoir', i: '🤧' }, { m: 'une couverture', i: '🧣' }, { m: "de l'aide", i: '🆘' }, { m: 'un câlin', i: '🤗' },
  ]},
  { id: 'lieux', nom: 'Où · Quand', ico: '📍', c: '#4caf50', mots: [
    { m: 'ici', i: '📍' }, { m: 'là-bas', i: '👉' }, { m: 'à la maison', i: '🏠' }, { m: 'dehors', i: '🌳' },
    { m: 'au lit', i: '🛏️' }, { m: 'aux toilettes', i: '🚻' }, { m: 'dans la chambre', i: '🚪' }, { m: 'au salon', i: '🛋️' },
    { m: 'dans la cuisine', i: '🍳' }, { m: 'au jardin', i: '🌷' }, { m: "à l'hôpital", i: '🏥' }, { m: 'chez le médecin', i: '🩺' },
    { m: 'maintenant', i: '⏰' }, { m: 'tout de suite', i: '⚡' }, { m: 'plus tard', i: '⏳' }, { m: "aujourd'hui", i: '📅' },
    { m: 'demain', i: '🌅' }, { m: 'hier', i: '⬅️' }, { m: 'ce matin', i: '🌄' }, { m: 'ce soir', i: '🌙' },
  ]},
  { id: 'corps', nom: 'Corps', ico: '🦴', c: '#ef6f6f', mots: [
    { m: 'à la tête', i: '🤕' }, { m: 'aux yeux', i: '👀' }, { m: "à l'oreille", i: '👂' }, { m: 'aux dents', i: '🦷' },
    { m: 'à la gorge', i: '🗣️' }, { m: 'au cou', i: '🧣' }, { m: "à l'épaule", i: '🤷' }, { m: 'au bras', i: '💪' },
    { m: 'à la main', i: '✋' }, { m: 'à la poitrine', i: '🫁' }, { m: 'au cœur', i: '❤️' }, { m: 'au ventre', i: '😣' },
    { m: 'au dos', i: '🔙' }, { m: 'à la hanche', i: '🦴' }, { m: 'à la jambe', i: '🦵' }, { m: 'au genou', i: '🦿' },
    { m: 'au pied', i: '🦶' }, { m: 'aux jambes', i: '🦵' }, { m: 'ici', i: '👇' }, { m: 'partout', i: '😫' },
  ]},
  { id: 'petits', nom: 'Petits mots', ico: '🔗', c: '#9aa5b1', mots: [
    { pas: true, m: 'pas', i: '🚫' }, { m: 'et', i: '&', et: true }, { m: 'encore', i: '🔁' }, { m: 'plus', i: '➕' }, { m: 'très', i: '‼️' },
    { m: 'un peu', i: '🤏' }, { m: 'beaucoup', i: '💯' }, { m: 'avec', i: '🤝', ensuite: 'proches' }, { m: 'pour', i: '🎁' },
    { m: 'oui', i: '👍' }, { m: 'non', i: '👎' }, { m: 'merci', i: '🙏' }, { m: "s'il te plaît", i: '🥺' },
    { m: 'est-ce que', i: '❓', ensuite: 'qui' }, { m: 'quoi', i: '❔' }, { m: 'où', i: '📍', ensuite: 'qui' }, { m: 'qui', i: '👤' },
    { m: 'quand', i: '🕐', ensuite: 'qui' }, { m: 'pourquoi', i: '🤔', ensuite: 'qui' }, { m: 'comment', i: '🤷', ensuite: 'qui' },
    { question: true, m: '?', l: 'question ?', i: '❓' },
  ]},
];

/* ================= Grammaire ================= */
const ELISION = { je: "j'", ne: "n'", me: "m'", te: "t'", se: "s'", de: "d'", que: "qu'" };
const SANS_ELISION = Object.fromEntries(Object.entries(ELISION).map(([a, b]) => [b, a]));
const H_ASPIRE = new Set(['haut', 'hâte', 'honte', 'hanche', 'huit']);
const PRONOMS_SUJETS = { je: 0, "j'": 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 };
const PRONOMS_REFLECHIS = ['me', 'te', 'se', 'nous', 'vous', 'se'];
const GENRE_PRONOM = { elle: 'f', elles: 'f' };

function voyelle(mot) {
  if (!mot) return false;
  const m = mot.toLowerCase();
  if (/^h/.test(m)) return !H_ASPIRE.has(m.replace(/[^a-zâ]/g, ''));
  return /^[aeiouyàâäéèêëîïôöùûüœæ]/.test(m);
}

// Présent de l'indicatif (6 formes) d'un verbe de la liste
function conjugaison(v) {
  const [inf, , formes] = v;
  if (formes) return formes.split(' ');
  const base = inf.replace(/^(se |s')/, '');
  const rad = base.slice(0, -2);
  return [rad + 'e', rad + 'es', rad + 'e', rad + (rad.endsWith('g') ? 'eons' : 'ons'), rad + 'ez', rad + 'ent'];
}
const FORMES_CONJUGUEES = new Set(VERBES.flatMap(conjugaison));
const PRENOMS = new Map(PROCHES.map(([n, g]) => [n, g]));

// Découpe en mots, en séparant les élisions : « j'ai » → « j' » + « ai »
function decouper(texte) {
  return texte.trim() ? texte.trim().split(/\s+/).flatMap(c => c.match(/[^']*'|[^']+/g)) : [];
}
function assembler(mots) {
  return mots.reduce((s, m) => s + (s && !s.endsWith("'") ? ' ' : '') + m, '');
}
// Élisions automatiques dans les deux sens : je + ai → j'ai ; j' + suis → je suis
function elider(mots) {
  for (let i = 0; i < mots.length - 1; i++) {
    const m = mots[i].toLowerCase(), suivant = mots[i + 1];
    if (ELISION[m] && voyelle(suivant)) mots[i] = ELISION[m];
    else if (SANS_ELISION[m] && !voyelle(suivant) && !(m === "s'" && /^ils?$/i.test(suivant))) mots[i] = SANS_ELISION[m];
  }
  return mots;
}

// Analyse de la phrase en cours (après le dernier . ! ?) : sujet, genre, verbe déjà conjugué ?
function analyserPhrase(texte) {
  const fin = Math.max(texte.lastIndexOf('.'), texte.lastIndexOf('!'), texte.lastIndexOf('?'));
  const avant = texte.slice(0, fin + 1);
  const mots = decouper(texte.slice(fin + 1));
  let pers = null, genre = 'm', conj = false, attente = null;   // attente : sujet déjà vu avant « et »
  // deux sujets reliés par « et » : Fabien et Giulia → ils ; Fabien et moi → nous ; Giulia et Cécile → elles
  const relier = (a, g) => {
    if (!attente) return;
    pers = attente.pers === 0 || attente.pers === 3 || a === 0 || a === 3 ? 3 : attente.pers === 1 || attente.pers === 4 || a === 1 || a === 4 ? 4 : 5;
    genre = attente.genre === 'f' && g === 'f' ? 'f' : 'm';
    attente = null;
  };
  mots.forEach((m, i) => {
    const b = m.toLowerCase();
    if (b in PRONOMS_SUJETS && !(i > 0 && mots[i - 1].toLowerCase() === "s'")) {
      pers = PRONOMS_SUJETS[b];
      genre = pers === 0 ? 'f' : (GENRE_PRONOM[b] || 'm');   // « je » : elle-même, au féminin
      relier(pers, genre);
      conj = false;
    } else if (PRENOMS.has(m.replace(/,$/, '')) && !conj) {
      pers = 2; genre = PRENOMS.get(m.replace(/,$/, '')); relier(pers, genre);
      if (m.endsWith(',')) attente = { pers, genre };   // « Fabien, Giulia et Alessio »
    }
    else if (b === 'et' && pers !== null && !conj) attente = { pers, genre };
    else if (b === 'moi' && attente && !conj) relier(0, 'f');
    // « je mange et » : le verbe suivant se conjugue aussi (je mange et bois) ; « je veux manger et » : infinitif (et boire)
    else if (b === 'et' && conj && FORMES_CONJUGUEES.has((mots[i - 1] || '').toLowerCase())) conj = false;
    // « où », « quand »… en début de phrase : le verbe suit directement (où est Fabien)
    else if (pers === null && /^(où|quand|comment|pourquoi|qui|quoi|combien)$/.test(b)) pers = 2;
    else if (pers !== null && FORMES_CONJUGUEES.has(b)) conj = true;
  });
  return { avant, mots, pers, genre, conj };
}

// Mots à ajouter pour une case de la grille, selon le contexte
// Ressenti choisi juste après le sujet, sans verbe : on ajoute le verbe qui convient
// (je + faim → j'ai faim ; je + fatiguée → je suis fatiguée ; je + bien → je vais bien)
function motsPour(e, ctx) {
  const aux = e.aux || (e.a ? 'être' : null);
  const mots = motsSansAux(e, ctx);
  if (aux && ctx.pers !== null && !ctx.conj) return [conjugaison(VERBES.find(v => v[0] === aux))[ctx.pers], ...mots];
  return mots;
}
function motsSansAux(e, ctx) {
  if (e.p) return [e.p];
  if (e.nom) return [e.nom];
  if (e.v) {
    const [inf] = e.v, refl = /^(se |s')/.test(inf), base = inf.replace(/^(se |s')/, '');
    const p = ctx.pers ?? 2;
    if (ctx.pers !== null && !ctx.conj) {
      const forme = conjugaison(e.v)[ctx.pers];
      return refl ? [PRONOMS_REFLECHIS[ctx.pers], forme] : [forme];
    }
    return refl ? [PRONOMS_REFLECHIS[p], base] : [base];
  }
  if (e.a) {
    if (e.inv) return decouper(e.a);
    const pluriel = ctx.pers !== null && ctx.pers >= 3;
    let mot = ctx.genre === 'f' ? (e.f || e.a + (e.a.endsWith('e') ? '' : 'e')) : e.a;
    if (pluriel && !/[sx]$/.test(mot)) mot += 's';
    return [mot];
  }
  return decouper(e.m);
}
function libelle(e, ctx) {
  if (e.l) return e.l;
  return assembler(elider(motsPour(e, ctx)));
}

// « pas » : la négation encadre le dernier verbe conjugué (je veux → je ne veux pas)
function nier(mots) {
  let iv = -1;
  for (let i = mots.length - 1; i >= 0; i--) if (FORMES_CONJUGUEES.has(mots[i].toLowerCase())) { iv = i; break; }
  if (iv < 0 || /^n(e|')$/i.test(mots[iv - 1] || '') || /^n(e|')$/i.test(mots[iv - 2] || '')) return [...mots, 'pas'];
  const debut = ['me', "m'", 'te', "t'", 'se', "s'"].includes((mots[iv - 1] || '').toLowerCase()) ? iv - 1 : iv;
  return [...mots.slice(0, debut), 'ne', ...mots.slice(debut, iv + 1), 'pas', ...mots.slice(iv + 1)];
}

/* ================= Écran ================= */
let ongletMots = 'qui';
let ongletDernierMot = null;   // catégorie du dernier mot ajouté (pour « et »)
let messageVuMots = '';     // message au dernier affichage de la grille
const annulationsMots = [];   // pour que « Effacer mot » retire d'un coup ce qu'une case a ajouté

function rendreMots() {
  const ctx = analyserPhrase(message);
  // retour sur « Qui » seulement au moment où la phrase vient d'être vidée (pas quand on choisit un onglet)
  if (!message.trim() && messageVuMots.trim()) ongletMots = 'qui';
  messageVuMots = message;
  const og = ONGLETS_MOTS.find(o => o.id === ongletMots) || ONGLETS_MOTS[0];
  // les catégories (bande foncée) et les mots (panneau teinté de la couleur de la catégorie ouverte)
  const ancienneGrille = $('#ecran-mots .grille-mots');
  const defilement = ancienneGrille && ancienneGrille.dataset.onglet === og.id ? ancienneGrille.scrollTop : 0;
  $('#ecran-mots').innerHTML = `<div class="mots-cadre" style="--c:${og.c}">
    <div class="onglets-mots">${ONGLETS_MOTS.filter(o => !o.parent).map(o =>
      `<button class="${o.id === og.id || o.id === og.parent ? 'actif' : ''}" style="--c:${o.c}" data-act="onglet-mots" data-id="${o.id}"><span class="ico">${o.ico}</span><span>${esc(o.nom)}</span></button>`).join('')}</div>
    <div class="panneau-mots">
      <div class="titre-ligne">${og.parent ? `<button class="retour-mots" data-act="onglet-mots" data-id="${og.parent}">← Retour</button>` : ''}<h3 class="titre-mots">${og.ico} ${esc(og.nom)}</h3></div>
      <div class="grille-mots" data-onglet="${og.id}">${og.mots.map((e, i) => {
        const ico = e.i || (e.v && e.v[1]) || '';
        return `<button class="${e.ouvrir ? 'dossier' : ''}" style="--c:${og.c}" data-act="mot" data-onglet="${og.id}" data-i="${i}"><span class="ico">${ico}</span><span class="txt">${esc(libelle(e, ctx))}${e.ouvrir ? ' ›' : ''}</span></button>`;
      }).join('')}</div>
    </div>
  </div>`;
  if (defilement) $('#ecran-mots .grille-mots').scrollTop = defilement;   // même catégorie : on garde la position
}

function choisirOngletMots(id) { ongletMots = id; rendreMots(); }

function insererMot(idOnglet, i) {
  const og = ONGLETS_MOTS.find(o => o.id === idOnglet), e = og && og.mots[i];
  if (!e) return;
  if (e.ouvrir) { choisirOngletMots(e.ouvrir); return; }   // « Mes proches » : ouvre la sous-liste
  if (e.question) { ongletMots = 'qui'; taper('?'); return; }
  const ancien = message, ctx = analyserPhrase(message);
  let ajout = motsPour(e, ctx);
  // Article partitif après « de » ou « pas » : besoin de + de l'eau → besoin d'eau ; pas + du café → pas de café
  const dernier = (ctx.mots[ctx.mots.length - 1] || '').toLowerCase();
  if (['de', "d'", 'pas'].includes(dernier)) {
    const a0 = (ajout[0] || '').toLowerCase(), a1 = (ajout[1] || '').toLowerCase();
    let sans = null;
    if (a0 === 'du' || a0 === 'des') sans = ajout.slice(1);
    else if (a0 === 'de' && (a1 === 'la' || a1 === "l'")) sans = ajout.slice(2);
    if (sans && sans.length) ajout = dernier === 'pas' ? ['de', ...sans] : sans;
  }
  // Plusieurs prénoms à la suite : reliés automatiquement (Fabien + Giulia → Fabien et Giulia ;
  // + Alessio → Fabien, Giulia et Alessio)
  const base = [...ctx.mots], n = base.length;
  if (e.nom && n && PRENOMS.has(base[n - 1])) {
    if (base[n - 2] === 'et' && n >= 3) { base[n - 3] += ','; base.splice(n - 2, 1); }
    base.push('et');
  }
  const mots = elider(e.pas ? nier(ctx.mots) : [...base, ...ajout]);
  const phrase = assembler(mots);
  message = ctx.avant + (ctx.avant && !/\s$/.test(ctx.avant) ? ' ' : '') + phrase + (phrase.endsWith("'") ? '' : ' ');
  annulationsMots.push({ avant: ancien, apres: message });
  if (annulationsMots.length > 50) annulationsMots.shift();
  // onglet suivant : selon la case choisie ; après « et », on revient à la catégorie du mot d'avant
  // (du pain et → Choses ; Fabien et → Mes proches ; je mange et → Actions)
  const ongletAvant = ongletDernierMot;
  ongletDernierMot = idOnglet;
  if (e.et) ongletMots = ongletAvant || 'qui';
  else if (e.ensuite) ongletMots = e.ensuite;
  else if (e.p || (e.nom && !ctx.conj)) ongletMots = 'actions';
  else if (e.v) ongletMots = e.v[3] || ongletMots;
  else if (e.pas) ongletMots = 'actions';
  motTermine(assembler(ajout));
  majMessage();
}

// Effacer mot : annule d'un coup le dernier ajout fait depuis la grille, s'il est encore en fin de message
function annulerDernierMot() {
  const d = annulationsMots[annulationsMots.length - 1];
  if (!d || d.apres !== message) return false;
  annulationsMots.pop();
  message = d.avant;
  const ctx = analyserPhrase(message);
  if (!ctx.mots.length) ongletMots = 'qui';
  majMessage();
  return true;
}
