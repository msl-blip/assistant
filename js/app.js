'use strict';
/* Application CAA – phase 1. Tout est local : rien ne quitte la tablette. */

const CLE = 'caa-donnees-v1';      // ne jamais changer : les mises à jour doivent conserver les données
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'");

/* ================= Données ================= */
function copie(o) { return JSON.parse(JSON.stringify(o)); }
// Passage au tutoiement : phrases de départ d'avant → nouvelles. Seules les phrases restées
// identiques au contenu de départ sont converties ; celles écrites par un proche ne bougent pas.
const MIGRATION_TUTOIEMENT = {
  "Laissez-moi le temps d'écrire.": "Laisse-moi le temps d'écrire.",
  "Vous m'avez mal comprise.": "Tu m'as mal comprise.",
  "Pouvez-vous répéter, s'il vous plaît ?": "Peux-tu répéter, s'il te plaît ?",
  "Attendez, je n'ai pas fini.": "Attends, je n'ai pas fini.",
  'Je comprends ce que vous dites.': 'Je comprends ce que tu dis.',
  "Aidez-moi, s'il vous plaît.": "Aide-moi, s'il te plaît.",
  'Appelez un proche.': 'Appelle un proche.',
  'Appelez un médecin.': 'Appelle un médecin.',
  "Pouvez-vous m'apporter mes lunettes ?": "Peux-tu m'apporter mes lunettes ?",
  'Pouvez-vous ouvrir la fenêtre ?': 'Peux-tu ouvrir la fenêtre ?',
  'Pouvez-vous éteindre la lumière ?': 'Peux-tu éteindre la lumière ?',
  'Pouvez-vous recharger la tablette ?': 'Peux-tu recharger la tablette ?',
  'Je vous aime.': "Je t'aime.",
  'Ne vous inquiétez pas pour moi.': "Ne t'inquiète pas pour moi.",
  "S'il vous plaît.": "S'il te plaît.",
  'Excusez-moi.': 'Excuse-moi.',
  'Comment allez-vous ?': 'Comment vas-tu ?',
  'Pouvez-vous appeler ma famille ?': 'Peux-tu appeler ma famille ?',
  "Encore un peu, s'il vous plaît.": "Encore un peu, s'il te plaît.",
  'Pouvez-vous couper ma viande ?': 'Peux-tu couper ma viande ?',
  "Pouvez-vous m'aider à porter ceci ?": "Peux-tu m'aider à porter ceci ?",
};
// Corrections successives du contenu de départ, chacune appliquée une seule fois, dans l'ordre.
const MIGRATIONS = [
  ['tutoiement', MIGRATION_TUTOIEMENT],
  ['pas-assez-sale', { "C'est trop salé.": "Ce n'est pas assez salé." }],
  // ajout : [thème, phrase à insérer, phrase après laquelle l'insérer (sinon à la fin)]
  ['aider-manger', {}, ['repas', "Peux-tu m'aider à manger ?", 'Peux-tu couper ma viande ?']],
  ['c-est-froid', {}, ['repas', "C'est froid.", "C'est trop chaud."]],
  // retrait : [thème, phrases à retirer]
  ['sans-oui-non', {}, null, ['conversation', ['Oui.', 'Non.']]],   // désormais en tête du rail
  // réglages : valeurs remises une fois (l'utilisateur peut les changer ensuite)
  ['hauteur-1', {}, null, null, { hauteur: 1 }],
  ['voix-fr-fr', {}, null, null, { voix: '' }],   // voix par défaut : française de France (fr_FR)
  ['regarder-tv', {}, ['besoins', 'Je veux regarder la TV.', 'Je voudrais être seule un moment.']],
];
function migrer(e, d) {
  const faites = Array.isArray(d.migrations) ? d.migrations : [];
  const anciennesDonnees = Object.keys(d).length > 0;
  for (const [nom, table, ajout, retrait, reglages] of MIGRATIONS) {
    if (!anciennesDonnees || faites.includes(nom)) continue;
    if (reglages) Object.assign(e.reglages, reglages);
    if (retrait) {
      const th = e.themes.find(t => t.id === retrait[0]);
      if (th) th.phrases = th.phrases.filter(p => !retrait[1].includes(p));
    }
    if (ajout) {
      const [idTheme, phrase, apres] = ajout;
      const th = e.themes.find(t => t.id === idTheme);
      if (th && !th.phrases.includes(phrase)) {
        const i = th.phrases.indexOf(apres);
        th.phrases.splice(i >= 0 ? i + 1 : th.phrases.length, 0, phrase);
      }
    }
    const m = t => table[t] || t;
    e.themes.forEach(th => { th.phrases = th.phrases.map(m); });
    e.historique = e.historique.map(m);
    e.favoris = e.favoris.map(m);
    for (const [ancien, nouveau] of Object.entries(table)) {
      if (ancien in e.icones) { e.icones[nouveau] = e.icones[ancien]; delete e.icones[ancien]; }
    }
  }
  e.migrations = MIGRATIONS.map(([nom]) => nom);
  return e;
}

function fusionner(d) {
  const base = copie(CONTENU_INITIAL);
  return migrer({
    version: base.version,
    themes: Array.isArray(d.themes) ? d.themes : base.themes,
    reglages: { ...base.reglages, ...(d.reglages || {}) },
    historique: Array.isArray(d.historique) ? d.historique : [],
    favoris: Array.isArray(d.favoris) ? d.favoris : [],
    icones: d.icones && typeof d.icones === 'object' ? d.icones : {},
    appris: d.appris && d.appris.mots ? d.appris : base.appris,
  }, d);
}
function charger() {
  try { const s = localStorage.getItem(CLE); if (s) return fusionner(JSON.parse(s)); } catch (e) { console.error(e); }
  return copie(CONTENU_INITIAL);
}
function sauver() {   // enregistrement à chaque modification (fiabilité)
  try { localStorage.setItem(CLE, JSON.stringify(etat)); }
  catch (e) { toast('Enregistrement impossible : ' + e.message); }
}
let etat = charger();
sauver();   // enregistre aussitôt les conversions éventuelles (ex. tutoiement)
const R = () => etat.reglages;
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ================= État de l'interface ================= */
let message = '';
let ecranActif = 'phrases';
let themeOuvert = null;
let deverrouille = false;
let codeSaisi = '';
let themeEdite = null;
let confirmeReinit = false;

/* ================= Voix ================= */
const synth = window.speechSynthesis;
let voixFr = [];
function chargerVoix() {
  if (!synth) return;
  voixFr = synth.getVoices().filter(v => /^fr/i.test(v.lang));
  if (ecranActif === 'reglages') rendreReglages();
}
// Android écrit souvent « fr_FR » (tiret bas) au lieu de « fr-FR »
const estFrFR = v => v.lang.replace('_', '-').toLowerCase() === 'fr-fr';
function voixActive() {
  return voixFr.find(v => v.voiceURI === R().voix)
      || voixFr.find(v => v.localService && estFrFR(v))
      || voixFr.find(estFrFR) || voixFr[0] || null;
}
function dire(texte, { histo = true } = {}) {
  texte = (texte || '').trim();
  if (!texte) return;
  if (!synth) { toast('Synthèse vocale indisponible sur ce navigateur.'); return; }
  if (synth.speaking || synth.pending) synth.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  const v = voixActive();
  if (v) u.voice = v;
  u.lang = v ? v.lang.replace('_', '-') : 'fr-FR';
  u.rate = +R().debit; u.pitch = +R().hauteur; u.volume = +R().volume;
  u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') toast('Erreur de voix : ' + e.error); };
  synth.speak(u);
  synth.resume();
  if (histo) ajouterHistorique(texte);
}
if (synth) { chargerVoix(); synth.addEventListener('voiceschanged', chargerVoix); }

/* ================= Historique & favoris ================= */
function ajouterHistorique(t) {
  etat.historique = [t, ...etat.historique.filter(x => x !== t)].slice(0, 20);
  sauver();
  if (ecranActif === 'historique') rendreHistorique();
}
function basculerFavori(t) {
  etat.favoris = etat.favoris.includes(t) ? etat.favoris.filter(x => x !== t) : [...etat.favoris, t];
  sauver();
}

/* ================= Prédiction ================= */
let DICO = [], DICO_N = [];
fetch('data/mots-fr.txt').then(r => r.text()).then(t => {
  DICO = t.split('\n').map(s => s.trim()).filter(Boolean);
  DICO_N = DICO.map(norm);
  rendreSuggestions();
}).catch(() => toast('Dictionnaire introuvable : prédiction limitée.'));

function tokens(texte) { return (texte.toLowerCase().replace(/’/g, "'").match(/[a-zà-ÿœæ0-9-]+'?/g) || []); }

function apprendre(texte) {
  const a = etat.appris;
  let prec = '^';
  for (const t of tokens(texte)) {
    a.mots[t] = (a.mots[t] || 0) + 1;
    (a.suites[prec] = a.suites[prec] || {})[t] = (a.suites[prec][t] || 0) + 1;
    prec = t;
  }
  sauver();
}

function contexte() {
  const m = message.match(/([^\s'.,!?]*)$/);
  const prefixe = m[1];
  const avant = message.slice(0, message.length - prefixe.length);
  let precedent = '^';
  if (!/[.!?]\s*$/.test(avant)) {
    const t = tokens(avant);
    if (t.length) precedent = t[t.length - 1];
  }
  return { prefixe, avant, precedent };
}

function predire() {
  const { prefixe, precedent } = contexte();
  const p = norm(prefixe);
  const scores = new Map();
  const ajouter = (mot, s) => scores.set(mot, (scores.get(mot) || 0) + s);
  const a = etat.appris;
  // 1. Enchaînements déjà utilisés par elle
  const suites = a.suites[precedent] || {};
  for (const [mot, n] of Object.entries(suites)) if (norm(mot).startsWith(p)) ajouter(mot, 100000 * n);
  // 1 bis. Enchaînements courants (avant apprentissage)
  (SUITES_DE_BASE[precedent] || []).forEach((mot, i) => { if (norm(mot).startsWith(p)) ajouter(mot, 70000 - i * 1000); });
  // 2. Ses mots fréquents
  if (p) for (const [mot, n] of Object.entries(a.mots)) if (norm(mot).startsWith(p)) ajouter(mot, 20000 * n);
  // 3. Dictionnaire (rang de fréquence)
  let trouves = 0;
  for (let i = 0; i < DICO.length && trouves < 80; i++) {
    if (DICO_N[i].startsWith(p)) { ajouter(DICO[i], 50000 - i); trouves++; }
  }
  let liste = [...scores.entries()].sort((x, y) => y[1] - x[1]).map(e => e[0]);
  // Après une élision (j', l', qu'…), seul un mot commençant par une voyelle ou un h convient.
  if (precedent.endsWith("'")) liste = liste.filter(m => /^[aeiouyhàâäéèêëîïôöùûüœæ]/i.test(m));
  return liste.slice(0, 5);
}

/* ================= Message ================= */
function majMessage() {
  $('#message-texte').textContent = message;
  const m = $('#message'); m.scrollTop = m.scrollHeight;
  if (ecranActif === 'clavier') rendreSuggestions();
  if (ecranActif === 'mots') rendreMots();
  majBarre();
}
// Barre adaptée : sur les écrans où une phrase touchée est dite tout de suite (Accueil, Douleur, Historique,
// Réglages), la bande du message, Parler et Effacer sont masqués… sauf si une phrase est en cours.
function majBarre() {
  const saisie = ecranActif === 'mots' || ecranActif === 'clavier' || message.trim() !== '';
  document.body.classList.toggle('sans-saisie', !saisie);
  document.body.classList.toggle('message-vide', !message.trim());
}
function fermerPlus() { $('#plus').hidden = true; $('#rail .plus').setAttribute('aria-expanded', 'false'); }
function motTermine(mot) { if (R().lireChaqueMot && mot) dire(mot, { histo: false }); }

function taper(c) {
  if (c === 'retour') { message = message.slice(0, -1); return majMessage(); }
  if (c === ' ') {
    const { prefixe } = contexte();
    message = message.replace(/ $/, '') + ' ';
    motTermine(prefixe);
    return majMessage();
  }
  if (/^[.,!?]$/.test(c)) {
    const { prefixe } = contexte();
    message = message.replace(/\s+$/, '') + c + ' ';
    motTermine(prefixe);
    return majMessage();
  }
  message += c;
  majMessage();
}
function choisirSuggestion(mot) {
  const { avant } = contexte();
  message = avant + mot + (mot.endsWith("'") ? '' : ' ');
  motTermine(mot);
  majMessage();
}

/* ================= Rendu des écrans ================= */
function allerEcran(nom) {
  if (ecranActif === 'reglages' && nom !== 'reglages') { deverrouille = false; codeSaisi = ''; themeEdite = null; }
  if (nom === 'phrases' && ecranActif === 'phrases') themeOuvert = null; // 2e appui = retour aux thèmes
  ecranActif = nom;
  document.body.classList.remove('vue-corps');   // remis par rendreDouleur si besoin
  document.querySelectorAll('.ecran').forEach(e => e.classList.toggle('actif', e.id === 'ecran-' + nom));
  document.querySelectorAll('#rail .nav').forEach(b => b.classList.toggle('actif', b.dataset.ecran === nom || (b.dataset.act === 'plus' && ['clavier', 'historique', 'reglages'].includes(nom))));
  fermerPlus();
  majBarre();
  ({ phrases: rendrePhrases, mots: rendreMots, clavier: rendreClavier, douleur: rendreDouleur, historique: rendreHistorique, reglages: rendreReglages })[nom]();
}

// Icône d'une phrase : celle choisie dans le mode proche, sinon celle du contenu de départ.
function icoPour(t) {
  if (Object.prototype.hasOwnProperty.call(etat.icones, t)) return etat.icones[t];
  return ICONES_DE_BASE[t] || '';
}
function avecIco(t) {
  const ico = icoPour(t);
  return `${ico ? `<span class="ico">${esc(ico)}</span>` : ''}<span class="txt">${esc(t)}</span>`;
}
function boutonPhrase(t, cls = '') {
  return `<button class="${cls}" data-act="dire" data-texte="${esc(t)}">${avecIco(t)}</button>`;
}

function rendrePhrases() {
  const el = $('#ecran-phrases');
  if (themeOuvert) {
    const th = themeOuvert === 'favoris'
      ? { nom: 'Favoris', ico: '★', phrases: etat.favoris }
      : etat.themes.find(t => t.id === themeOuvert);
    if (!th) { themeOuvert = null; return rendrePhrases(); }
    el.innerHTML = `
      <div class="barre-titre">
        <button data-act="themes">← Thèmes</button>
        <h2>${esc(th.ico || '')} ${esc(th.nom)}</h2>
      </div>
      <div class="grille">${th.phrases.map(p => boutonPhrase(p)).join('') || '<p class="vide">Aucune phrase dans ce thème.</p>'}</div>`;
  } else {
    const fav = etat.favoris.length ? `<button class="theme-favoris" data-act="theme" data-id="favoris"><span class="ico">★</span>Favoris</button>` : '';
    // « Urgence » n'est pas proposé ici : le bouton rouge de la barre ouvre déjà ces phrases (modifiables dans Réglages)
    el.innerHTML = `<div class="grille themes">${fav}${etat.themes.filter(t => t.id !== 'urgence').map(t =>
      `<button class="theme-${esc(t.id)}" data-act="theme" data-id="${esc(t.id)}"><span class="ico">${esc(t.ico || '•')}</span>${esc(t.nom)}</button>`).join('')}</div>`;
  }
  el.scrollTop = 0;
}

const RANGEES = [
  'azertyuiop'.split(''),
  'qsdfghjklm'.split(''),
  ['w', 'x', 'c', 'v', 'b', 'n', "'", '-', { c: 'retour', l: '⌫', cls: 'large2' }],
];
const ACCENTS = 'éèàçùêâîôû'.split('');
const CHIFFRES = '1234567890'.split('');
let modeChiffres = false;
function rendreClavier() {
  const t = c => typeof c === 'string'
    ? `<button data-act="touche" data-c="${esc(c)}">${esc(c)}</button>`
    : `<button class="${c.cls || ''}" data-act="touche" data-c="${esc(c.c)}">${esc(c.l)}</button>`;
  const rangees = [...RANGEES, modeChiffres ? CHIFFRES : ACCENTS, [
    '?', ',', '.', '!',
    { c: ' ', l: 'espace', cls: 'large4 touche-espace' },
    { c: 'chiffres', l: modeChiffres ? 'éàç' : '123', cls: 'large2' },
  ]];
  $('#touches').innerHTML = rangees.map(r => `<div class="rangee">${r.map(t).join('')}</div>`).join('');
  rendreSuggestions();
}
function rendreSuggestions() {
  if (ecranActif !== 'clavier') return;
  const s = predire();
  while (s.length < 5) s.push('');
  $('#suggestions').innerHTML = s.map(m => m
    ? `<button data-act="suggestion" data-mot="${esc(m)}">${esc(m)}</button>`
    : '<button disabled style="opacity:.3"></button>').join('');
}

const COULEURS_DOULEUR = ['#4caf50', '#66bb3a', '#8bc34a', '#c0ca33', '#fdd835', '#ffc107', '#ffa000', '#fb8c00', '#f4511e', '#e53935', '#c62828'];
const PHRASES_DOULEUR = [
  'La douleur augmente.', 'La douleur diminue.', "C'est une douleur constante.", 'La douleur va et vient.',
  'Ça lance.', 'Ça brûle.', 'Ça serre.', 'Ça pique.', "J'ai besoin d'un antidouleur.", "L'antidouleur ne fait pas effet.",
];
let vueDouleur = 'corps';      // 'corps' (Où ?) ou 'echelle' (Combien ?)
let vueCorpsTel = 'face';      // téléphone en portrait : une seule vue à la fois
let zoneChoisie = null;        // { texte, t } : reprise dans la phrase de l'échelle pendant 2 min
const DUREE_ZONE = 2 * 60 * 1000;
function zoneRecente() { return zoneChoisie && Date.now() - zoneChoisie.t < DUREE_ZONE ? zoneChoisie.texte : null; }

function rendreDouleur() {
  const onglet = (v, l) => `<button class="onglet ${vueDouleur === v ? 'actif' : ''}" data-act="vue-douleur" data-vue="${v}">${l}</button>`;
  const zone = zoneRecente();
  let contenu;
  if (vueDouleur === 'corps') {
    contenu = `
      <div class="corps vue-${vueCorpsTel}">
        <figure class="fig-face"><figcaption>De face</figcaption>${svgVue('face', zone)}</figure>
        <figure class="fig-dos"><figcaption>De dos</figcaption>${svgVue('dos', zone)}</figure>
      </div>
      <button class="bascule-vue" data-act="bascule-corps">${vueCorpsTel === 'face' ? '↻ Voir de dos' : '↻ Voir de face'}</button>`;
  } else {
    contenu = `
      ${zone ? `<div class="zone-choisie"><span>Zone : <b>${esc(zone.replace(/^(à la |à l'|au |aux |en )/, ''))}</b> — sera dite avec le chiffre</span><button data-act="oublier-zone">✕ Retirer</button></div>` : ''}
      <div class="echelle">${COULEURS_DOULEUR.map((c, n) =>
        `<button style="background:${c}${n >= 9 ? ';color:#fff' : ''}" data-act="douleur" data-n="${n}">${n}</button>`).join('')}</div>
      <div class="legende"><span>0 : aucune douleur</span><span>5 : moyenne</span><span>10 : insupportable</span></div>
      <div class="grille">${PHRASES_DOULEUR.map(p => boutonPhrase(p)).join('')}</div>`;
  }
  $('#ecran-douleur').innerHTML = `<div class="onglets">${onglet('corps', '📍 Où ?')}${onglet('echelle', '🔢 Combien ?')}</div>${contenu}`;
  document.body.classList.toggle('vue-corps', vueDouleur === 'corps');
}

function rendreHistorique() {
  const ligne = t => `<div class="ligne">
      <button class="dire" data-act="dire" data-texte="${esc(t)}">${avecIco(t)}</button>
      <button class="epingle ${etat.favoris.includes(t) ? 'oui' : ''}" data-act="epingler" data-texte="${esc(t)}" aria-label="Épingler">★</button>
    </div>`;
  $('#ecran-historique').innerHTML = `
    <h2>Dernières phrases dites</h2>
    ${etat.historique.map(ligne).join('') || '<p class="vide">Rien pour l\'instant.</p>'}
    <h2>Favoris (★ pour épingler ou retirer)</h2>
    ${etat.favoris.map(ligne).join('') || '<p class="vide">Aucun favori.</p>'}`;
}

/* ---------- Urgence ---------- */
function ouvrirUrgence() {
  const th = etat.themes.find(t => t.id === 'urgence');
  const phrases = th ? th.phrases : ["J'ai mal.", "Aide-moi, s'il te plaît."];
  const el = $('#urgence');
  el.innerHTML = `
    <div class="haut"><button class="fermer" data-act="fermer-urgence">✕ Fermer</button><h2>⚠ Urgence</h2></div>
    <div class="grille-urgence">${phrases.map(p => `<button data-act="dire" data-texte="${esc(p)}">${avecIco(p)}</button>`).join('')}</div>`;
  el.hidden = false;
}

/* ---------- Réglages (mode proche) ---------- */
function rendreReglages() {
  const el = $('#ecran-reglages');
  if (!deverrouille) {
    el.innerHTML = `
      <div class="panneau" style="align-self:center;width:min(480px,100%)">
        <h3 style="text-align:center">Mode proche : entre le code</h3>
        <div class="points">${[0, 1, 2, 3].map(i => `<i class="${i < codeSaisi.length ? 'plein' : ''}"></i>`).join('')}</div>
        <div class="pave">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '✕', 0, '⌫'].map(c =>
          `<button data-act="code" data-c="${c}">${c}</button>`).join('')}</div>
      </div>
      <p class="version">${texteVersion()}</p>`;
    return;
  }
  if (themeEdite) return rendreEditionTheme();
  const r = R();
  const bascule = (cle, libelle) => `<button class="bascule ${r[cle] ? 'oui' : ''}" data-act="bascule" data-cle="${cle}">${libelle}</button>`;
  const v = voixActive();
  el.innerHTML = `
    <div class="barre-titre"><h2>Mode proche</h2><button data-act="verrouiller">🔒 Verrouiller</button></div>

    <div class="panneau">
      <h3>Voix</h3>
      <div class="champ"><label>Voix française</label>
        <select class="texte" data-champ="voix">${voixFr.length ? voixFr.map(x =>
          `<option value="${esc(x.voiceURI)}" ${v && x.voiceURI === v.voiceURI ? 'selected' : ''}>${esc(x.name)} (${esc(x.lang)}${x.localService ? '' : ', réseau'})</option>`).join('')
          : '<option>Aucune voix française installée</option>'}</select><span></span></div>
      ${[['debit', 'Débit', .5, 2, .1], ['hauteur', 'Hauteur', .5, 2, .1], ['volume', 'Volume', 0, 1, .1]].map(([k, l, mn, mx, st]) =>
        `<div class="champ"><label>${l}</label><input type="range" min="${mn}" max="${mx}" step="${st}" value="${r[k]}" data-champ="${k}"><output>${r[k]}</output></div>`).join('')}
      <div class="actions"><button data-act="tester-voix">🔊 Tester la voix</button></div>
    </div>

    <div class="panneau">
      <h3>Utilisation</h3>
      <div class="bascules">
        ${bascule('validerRelachement', 'Valider au relâchement du doigt')}
        ${bascule('vibration', 'Vibration à chaque appui')}
        ${bascule('lireChaqueMot', 'Lire chaque mot terminé')}
        ${bascule('effacerApresParler', 'Effacer la phrase après « Parler »')}
        ${bascule('garderEcranAllume', "Garder l'écran allumé")}
        <button class="bascule ${r.cote === 'droite' ? 'oui' : ''}" data-act="cote">Commandes à droite</button>
        <button class="bascule ${r.theme === 'clair' ? 'oui' : ''}" data-act="theme-couleur">Affichage clair</button>
      </div>
      <div class="champ"><label>Durée d'appui minimale</label>
        <input type="range" min="0" max="1000" step="100" value="${r.delaiAppui}" data-champ="delaiAppui"><output>${(r.delaiAppui / 1000).toFixed(1)} s</output></div>
    </div>

    <div class="panneau">
      <h3>Thèmes et phrases</h3>
      ${etat.themes.map((t, i) => `<div class="edit-ligne">
        <button class="libelle" style="text-align:left" data-act="editer-theme" data-i="${i}">${esc(t.ico || '')} ${esc(t.nom)} <span class="petit">· ${t.phrases.length} phrases ›</span></button>
        <button data-act="theme-monter" data-i="${i}" aria-label="Monter">↑</button>
        <button data-act="theme-descendre" data-i="${i}" aria-label="Descendre">↓</button>
        <button data-act="editer-theme" data-i="${i}" aria-label="Modifier">✎</button>
        <button data-act="theme-supprimer" data-i="${i}" aria-label="Supprimer" ${['urgence', 'conversation'].includes(t.id) ? 'disabled style="opacity:.3"' : ''}>🗑</button>
      </div>`).join('')}
      <div class="edit-ligne" style="grid-template-columns:1fr auto">
        <input class="texte" id="nouveau-theme" placeholder="Nom du nouveau thème">
        <button data-act="theme-ajouter">＋ Ajouter</button>
      </div>
    </div>

    <div class="panneau">
      <h3>Sauvegarde</h3>
      <p class="petit" style="margin:0">Enregistre tout (phrases, réglages, historique, mots appris) dans un fichier, à garder hors de la tablette.</p>
      <div class="actions">
        <button data-act="exporter">💾 Sauvegarder dans un fichier</button>
        <button data-act="importer">📂 Restaurer un fichier</button>
        <button class="${confirmeReinit ? 'danger' : ''}" data-act="reinitialiser">${confirmeReinit ? 'Appuyer encore pour confirmer' : '↺ Revenir au contenu de départ'}</button>
      </div>
      <input type="file" id="fichier-import" accept=".json,application/json" hidden>
    </div>

    <div class="panneau">
      <h3>Code du mode proche</h3>
      <div class="edit-ligne" style="grid-template-columns:1fr auto">
        <input class="texte" id="nouveau-code" inputmode="numeric" maxlength="4" placeholder="Nouveau code à 4 chiffres">
        <button data-act="changer-code">Changer</button>
      </div>
      ${r.code === '0000' ? '<p class="petit" style="margin:0">⚠ Le code est encore 0000 : pense à le changer.</p>' : ''}
    </div>

    <div class="panneau">
      <h3>À propos</h3>
      <p class="petit" style="margin:0"><b>${texteVersion()}</b><br>
      Données uniquement sur cet appareil · aucun compte, aucune publicité.<br>
      Dictionnaire de prédiction : FrequencyWords (Hermit Dave), d'après OpenSubtitles, licence CC BY-SA 4.0.</p>
    </div>`;
}

function rendreEditionTheme() {
  const t = etat.themes[themeEdite];
  if (!t) { themeEdite = null; return rendreReglages(); }
  $('#ecran-reglages').innerHTML = `
    <div class="barre-titre"><button data-act="fin-edition">← Retour</button><h2>Modifier le thème</h2></div>
    <div class="panneau">
      <div class="champ"><label>Nom</label><input class="texte" data-champ-theme="nom" value="${esc(t.nom)}"><span></span></div>
      <div class="champ"><label>Icône (emoji)</label><input class="texte" data-champ-theme="ico" value="${esc(t.ico || '')}" maxlength="16"><span></span></div>
    </div>
    <div class="panneau">
      <h3>Phrases : icône (emoji, facultative) et texte, modifiables directement</h3>
      ${t.phrases.map((p, i) => `<div class="edit-ligne avec-ico">
        <input class="texte ico-champ" data-champ-ico="${i}" value="${esc(icoPour(p))}" maxlength="16" aria-label="Icône">
        <input class="texte" data-champ-phrase="${i}" value="${esc(p)}">
        <button data-act="phrase-monter" data-i="${i}" aria-label="Monter">↑</button>
        <button data-act="phrase-descendre" data-i="${i}" aria-label="Descendre">↓</button>
        <button data-act="phrase-ecouter" data-i="${i}" aria-label="Écouter">🔊</button>
        <button data-act="phrase-supprimer" data-i="${i}" aria-label="Supprimer">🗑</button>
      </div>`).join('')}
      <div class="edit-ligne" style="grid-template-columns:1fr auto">
        <input class="texte" id="nouvelle-phrase" placeholder="Nouvelle phrase">
        <button data-act="phrase-ajouter">＋ Ajouter</button>
      </div>
    </div>`;
}

function deplacer(liste, i, d) {
  const j = i + d;
  if (j < 0 || j >= liste.length) return;
  [liste[i], liste[j]] = [liste[j], liste[i]];
  sauver();
}

/* ================= Actions ================= */
const ACTIONS = {
  parler() {
    if (!message.trim()) return toast('Écris ou choisis une phrase.');
    // Question sans point d'interrogation (« où est Fabien ») : on l'ajoute, pour l'intonation
    const derniere = message.split(/[.!?]/).pop();
    if (/^\s*(quoi|où|qui|quand|pourquoi|comment|combien|est-ce)(?=[\s-]|$)/i.test(derniere) && derniere.trim()) {
      message = message.replace(/\s+$/, '') + ' ? ';
      majMessage();
    }
    apprendre(message);
    dire(message);
    if (R().effacerApresParler) { message = ''; majMessage(); }
  },
  'effacer-mot'() {
    if (ecranActif === 'mots' && annulerDernierMot()) return;
    message = message.replace(/\s+$/, '').replace(/[^\s']*'?$/, ''); majMessage();
  },
  mot: el => insererMot(el.dataset.onglet, +el.dataset.i),
  'onglet-mots': el => choisirOngletMots(el.dataset.id),
  'tout-effacer'() { message = ''; majMessage(); },
  plus() { const p = $('#plus'); p.hidden = !p.hidden; $('#rail .plus').setAttribute('aria-expanded', String(!p.hidden)); },
  repeter() { etat.historique[0] ? dire(etat.historique[0]) : toast('Aucune phrase à répéter.'); },
  envoyer() {
    // phrase en cours, sinon la dernière dite ; menu de partage d'Android (WhatsApp, SMS, e-mail…)
    const texte = message.trim() || etat.historique[0];
    if (!texte) return toast('Écris ou choisis une phrase à envoyer.');
    if (navigator.share) navigator.share({ text: texte }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(texte).then(() => toast('Phrase copiée : colle-la dans un message.'), () => toast('Envoi impossible sur cet appareil.'));
    else toast('Envoi impossible sur cet appareil.');
  },
  urgence: ouvrirUrgence,
  'fermer-urgence'() { $('#urgence').hidden = true; },
  ecran: el => allerEcran(el.dataset.ecran),
  theme: el => { themeOuvert = el.dataset.id; rendrePhrases(); },
  themes() { themeOuvert = null; rendrePhrases(); },
  dire: el => dire(el.dataset.texte),
  touche(el) {
    if (el.dataset.c === 'chiffres') { modeChiffres = !modeChiffres; return rendreClavier(); }
    taper(el.dataset.c);
  },
  suggestion: el => choisirSuggestion(el.dataset.mot),
  douleur(el) {
    const n = +el.dataset.n, zone = zoneRecente();
    if (n === 0) dire(zone ? `Je n'ai plus mal ${zone}.` : "Je n'ai pas mal.");
    else if (zone) {
      const debut = zone.replace(/^à la /, 'À la ').replace(/^à l'/, "À l'").replace(/^au /, 'Au ').replace(/^en /, 'En ');
      dire(`${debut}, ma douleur est à ${n} sur 10.`);
    } else dire(`Ma douleur est à ${n} sur 10.`);
    zoneChoisie = null;
    rendreDouleur();
  },
  zone(el) {
    zoneChoisie = { texte: el.dataset.zone, t: Date.now() };
    dire(`J'ai mal ${el.dataset.zone}.`);
    rendreDouleur();
  },
  'vue-douleur'(el) { vueDouleur = el.dataset.vue; rendreDouleur(); },
  'bascule-corps'() { vueCorpsTel = vueCorpsTel === 'face' ? 'dos' : 'face'; rendreDouleur(); },
  'oublier-zone'() { zoneChoisie = null; rendreDouleur(); },
  epingler(el) { basculerFavori(el.dataset.texte); rendreHistorique(); },

  code(el) {
    const c = el.dataset.c;
    if (c === '✕') codeSaisi = '';
    else if (c === '⌫') codeSaisi = codeSaisi.slice(0, -1);
    else if (codeSaisi.length < 4) codeSaisi += c;
    if (codeSaisi.length === 4) {
      if (codeSaisi === R().code) deverrouille = true;
      else toast('Code incorrect.');
      codeSaisi = '';
    }
    rendreReglages();
  },
  verrouiller() { deverrouille = false; rendreReglages(); },
  bascule(el) { const k = el.dataset.cle; R()[k] = !R()[k]; sauver(); appliquerReglages(); rendreReglages(); },
  cote() { R().cote = R().cote === 'droite' ? 'gauche' : 'droite'; sauver(); appliquerReglages(); rendreReglages(); },
  'theme-couleur'() { R().theme = R().theme === 'clair' ? 'sombre' : 'clair'; sauver(); appliquerReglages(); rendreReglages(); },
  'tester-voix'() { dire('Bonjour, voici ma voix. Je peux parler grâce à cette tablette.', { histo: false }); },

  'editer-theme'(el) { themeEdite = +el.dataset.i; rendreReglages(); $('#ecran-reglages').scrollTop = 0; },
  'fin-edition'() { themeEdite = null; rendreReglages(); },
  'theme-monter'(el) { deplacer(etat.themes, +el.dataset.i, -1); rendreReglages(); },
  'theme-descendre'(el) { deplacer(etat.themes, +el.dataset.i, 1); rendreReglages(); },
  'theme-supprimer'(el) {
    const i = +el.dataset.i, t = etat.themes[i];
    if (!t || ['urgence', 'conversation'].includes(t.id)) return;
    if (el.dataset.confirme !== '1') { el.dataset.confirme = '1'; el.classList.add('danger'); el.textContent = '✓?'; return toast(`Appuyer encore pour supprimer « ${t.nom} ».`); }
    etat.themes.splice(i, 1); sauver(); rendreReglages();
  },
  'theme-ajouter'() {
    const nom = $('#nouveau-theme').value.trim();
    if (!nom) return toast('Donne un nom au thème.');
    etat.themes.push({ id: 't' + Date.now(), nom, ico: '•', phrases: [] });
    sauver(); themeEdite = etat.themes.length - 1; rendreReglages();
  },
  'phrase-monter'(el) { deplacer(etat.themes[themeEdite].phrases, +el.dataset.i, -1); rendreReglages(); },
  'phrase-descendre'(el) { deplacer(etat.themes[themeEdite].phrases, +el.dataset.i, 1); rendreReglages(); },
  'phrase-ecouter'(el) { dire(etat.themes[themeEdite].phrases[+el.dataset.i], { histo: false }); },
  'phrase-supprimer'(el) {
    if (el.dataset.confirme !== '1') { el.dataset.confirme = '1'; el.classList.add('danger'); el.textContent = '✓?'; return toast('Appuyer encore pour supprimer.'); }
    etat.themes[themeEdite].phrases.splice(+el.dataset.i, 1); sauver(); rendreReglages();
  },
  'phrase-ajouter'() {
    const p = $('#nouvelle-phrase').value.trim();
    if (!p) return toast('Écris la phrase à ajouter.');
    etat.themes[themeEdite].phrases.push(p); sauver(); rendreReglages();
    setTimeout(() => $('#nouvelle-phrase')?.focus(), 50);
  },

  exporter() {
    const d = new Date(), z = n => String(n).padStart(2, '0');
    const nom = `sauvegarde-assistant-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`;
    const blob = new Blob([JSON.stringify(etat, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast(`Fichier « ${nom} » enregistré dans Téléchargements.`);
  },
  importer() { $('#fichier-import').click(); },
  reinitialiser() {
    if (!confirmeReinit) { confirmeReinit = true; rendreReglages(); setTimeout(() => { confirmeReinit = false; if (deverrouille && !themeEdite) rendreReglages(); }, 5000); return; }
    confirmeReinit = false;
    const garde = { reglages: etat.reglages, appris: etat.appris };
    etat = fusionner({ ...copie(CONTENU_INITIAL), ...garde });
    sauver(); toast('Phrases et thèmes remis au contenu de départ (réglages et mots appris conservés).');
    rendreReglages();
  },
  'changer-code'() {
    const c = $('#nouveau-code').value.trim();
    if (!/^\d{4}$/.test(c)) return toast('Le code doit faire exactement 4 chiffres.');
    R().code = c; sauver(); toast('Code changé.'); rendreReglages();
  },
};

/* Champs modifiables (réglages et édition) */
document.addEventListener('input', e => {
  const k = e.target.dataset.champ;
  if (k && e.target.type === 'range') {
    R()[k] = +e.target.value;
    e.target.nextElementSibling.textContent = k === 'delaiAppui' ? (R()[k] / 1000).toFixed(1) + ' s' : R()[k];
    sauver();
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.champ === 'voix') { R().voix = t.value; sauver(); }
  else if (t.dataset.champTheme) { etat.themes[themeEdite][t.dataset.champTheme] = t.value.trim(); sauver(); }
  else if (t.dataset.champPhrase !== undefined) {
    const i = +t.dataset.champPhrase, v = t.value.trim();
    const ancien = etat.themes[themeEdite].phrases[i];
    if (v && v !== ancien) {
      etat.icones[v] = icoPour(ancien);          // l'icône suit la phrase modifiée
      etat.themes[themeEdite].phrases[i] = v;
    }
    sauver();
  } else if (t.dataset.champIco !== undefined) {
    const p = etat.themes[themeEdite].phrases[+t.dataset.champIco];
    etat.icones[p] = t.value.trim();             // vide = pas d'icône
    sauver();
  } else if (t.id === 'fichier-import' && t.files[0]) {
    t.files[0].text().then(txt => {
      const d = JSON.parse(txt);
      if (!Array.isArray(d.themes)) throw new Error('format inconnu');
      etat = fusionner(d); sauver(); appliquerReglages();
      toast('Sauvegarde restaurée.'); rendreReglages();
    }).catch(err => toast('Fichier illisible : ' + err.message));
  }
});

/* ================= Gestion des appuis =================
   Un seul doigt, un seul appui. Durée d'appui minimale réglable ;
   validation au relâchement (défaut) ou dès l'appui. */
let appui = null;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  if (appui) annulerAppui();
  appui = { el, t: performance.now(), id: e.pointerId };
  el.classList.add('appui');
  if (!R().validerRelachement) {
    appui.minuterie = setTimeout(() => { const a = appui; finirAppui(); if (a) declencher(a.el); }, R().delaiAppui);
  }
});
document.addEventListener('pointerup', e => {
  if (!appui || appui.id !== e.pointerId) return;
  const { el, t } = appui;
  finirAppui();
  if (!R().validerRelachement) return;
  const sous = document.elementFromPoint(e.clientX, e.clientY);
  if (sous && sous.closest('[data-act]') === el && performance.now() - t >= R().delaiAppui) declencher(el);
});
document.addEventListener('pointercancel', () => annulerAppui());
function finirAppui() { if (!appui) return; clearTimeout(appui.minuterie); const el = appui.el; setTimeout(() => el.classList.remove('appui'), 120); appui = null; }
function annulerAppui() { if (!appui) return; clearTimeout(appui.minuterie); appui.el.classList.remove('appui'); appui = null; }
document.addEventListener('contextmenu', e => { if (!e.target.closest('input, select')) e.preventDefault(); });
// Les boutons sont gérés par pointerdown/up : on neutralise le clic natif pour éviter les doubles déclenchements.
document.addEventListener('click', e => { if (e.target.closest('[data-act]')) e.preventDefault(); }, true);

function declencher(el) {
  if (R().vibration && navigator.vibrate) navigator.vibrate(15);
  demanderEcranAllume();
  if (el.dataset.act !== 'plus') fermerPlus();   // tout autre appui referme le menu « Plus »
  const f = ACTIONS[el.dataset.act];
  if (f) { try { f(el); } catch (err) { console.error(err); toast('Erreur : ' + err.message); } }
}

/* ================= Divers ================= */
let minuterieToast;
function toast(t) {
  const el = $('#toast'); el.textContent = t; el.hidden = false;
  clearTimeout(minuterieToast); minuterieToast = setTimeout(() => { el.hidden = true; }, 3500);
}

let verrouEcran = null;
async function demanderEcranAllume() {
  if (!R().garderEcranAllume) { if (verrouEcran) { verrouEcran.release(); verrouEcran = null; } return; }
  if (verrouEcran || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
  try { verrouEcran = await navigator.wakeLock.request('screen'); verrouEcran.addEventListener('release', () => { verrouEcran = null; }); } catch (e) { /* refusé : sans gravité */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') demanderEcranAllume(); });

function appliquerReglages() {
  document.body.classList.toggle('droitier', R().cote === 'droite');
  document.body.classList.toggle('clair', R().theme === 'clair');
  document.body.classList.toggle('sombre', R().theme !== 'clair');
  demanderEcranAllume();
}

/* ================= Mises à jour =================
   1. « Nouvelle version disponible, installation en cours… » (un nouveau service worker s'installe)
   2. « Mise à jour prête ✓ » + bouton Appliquer (sinon appliquée au prochain lancement)
   (Pas de message quand la nouvelle version est ouverte : le numéro est visible dans Réglages.) */
let minuterieMaj;
function bandeauMaj(texte, { appliquer = false, duree = 0 } = {}) {
  $('#maj-texte').textContent = texte;
  $('#maj-appliquer').hidden = !appliquer;
  $('#maj').hidden = false;
  clearTimeout(minuterieMaj);
  if (duree) minuterieMaj = setTimeout(() => { $('#maj').hidden = true; }, duree);
}
ACTIONS['maj-fermer'] = () => { $('#maj').hidden = true; };
ACTIONS['maj-appliquer'] = () => {
  try { sessionStorage.setItem('caa-message', message); } catch (e) { /* sans gravité */ }
  location.reload();
};

async function versionInstallee() {
  if (!window.caches) return null;               // hors HTTPS : pas de cache, pas de numéro
  // caches nommés « assistant-1.0 », « assistant-1.1 »… ; le plus récent l'emporte
  const nums = (await caches.keys()).map(k => (k.match(/^assistant-(\d+(?:\.\d+)*)$/) || [])[1]).filter(Boolean);
  const comparer = (a, b) => {
    const x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
    return 0;
  };
  return nums.sort(comparer).pop() || null;
}
// Numéro affiché dans Réglages : celui de la version en cours d'utilisation
var VERSION_APP = null;
function texteVersion() { return `Assistant · version ${VERSION_APP || '—'}`; }
versionInstallee().then(v => {
  VERSION_APP = v;
  if (ecranActif === 'reglages') rendreReglages();
}).catch(() => {});

if ('serviceWorker' in navigator && window.isSecureContext) {
  const premiereInstallation = !navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const nouveau = reg.installing;
      if (!nouveau) return;
      const maj = !premiereInstallation || !!navigator.serviceWorker.controller;
      bandeauMaj(maj ? '🔄 Nouvelle version disponible, installation en cours…' : '⬇ Préparation du mode hors ligne…');
      nouveau.addEventListener('statechange', () => {
        if (nouveau.state === 'activated') {
          if (maj) bandeauMaj('✓ Mise à jour prête. Elle s\'appliquera au prochain lancement.', { appliquer: true, duree: 20000 });
          else { bandeauMaj('✓ Assistant fonctionne maintenant sans internet.', { duree: 6000 }); versionInstallee().then(v => { if (v) VERSION_APP = v; }); }
        } else if (nouveau.state === 'redundant') {
          // installation abandonnée (doublon ou réseau coupé) : on masque le bandeau si rien d'autre n'est en cours ;
          // la mise à jour sera retentée plus tard
          setTimeout(() => {
            if (!reg.installing && $('#maj-texte').textContent.startsWith('🔄')) $('#maj').hidden = true;
          }, 2000);
        }
      });
    });
    // Recherche de mise à jour : au retour dans l'appli (au plus toutes les 5 min) et toutes les 30 min
    let derniereVerif = Date.now();
    const verifier = () => { if (navigator.onLine) { derniereVerif = Date.now(); reg.update().catch(() => {}); } };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - derniereVerif > 5 * 60 * 1000) verifier();
    });
    setInterval(verifier, 30 * 60 * 1000);
  }).catch(e => console.warn('Service worker :', e));
}

// Phrase en cours conservée lors d'un « Appliquer maintenant »
try { const m = sessionStorage.getItem('caa-message'); if (m) { message = m; sessionStorage.removeItem('caa-message'); } } catch (e) { /* sans gravité */ }

appliquerReglages();
allerEcran('phrases');
majMessage();
