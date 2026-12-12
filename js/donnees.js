// Contenu de départ. Les proches le modifient ensuite dans Réglages › Mode proche.
// Les thèmes « urgence » et « conversation » ont un rôle particulier (écran d'urgence, F10 / F13).
const CONTENU_INITIAL = {
  version: 1,
  themes: [
    { id: 'conversation', nom: 'Conversation', ico: '💬', phrases: [
      'Oui.', 'Non.', 'Je ne sais pas.', 'Peut-être.',
      "Laissez-moi le temps d'écrire.", "Vous m'avez mal comprise.",
      'Pouvez-vous répéter, s\'il vous plaît ?', "Attendez, je n'ai pas fini.",
      'Je comprends ce que vous dites.', 'Je ne peux pas parler, j\'utilise cette tablette.',
    ]},
    { id: 'urgence', nom: 'Urgence', ico: '⚠', phrases: [
      "J'ai mal.", 'Aidez-moi, s\'il vous plaît.', 'Appelez un proche.',
      "Je ne peux pas parler, j'utilise cette tablette.", 'Appelez un médecin.',
      "Je n'arrive pas à respirer.", 'Je me sens très mal.', 'Je suis tombée.',
    ]},
    { id: 'besoins', nom: 'Besoins', ico: '🙋', phrases: [
      'Je dois aller aux toilettes.', "J'ai soif.", "J'ai faim.", "J'ai froid.", "J'ai chaud.",
      'Je suis fatiguée, je voudrais me reposer.', 'Je voudrais changer de position.',
      'Pouvez-vous m\'apporter mes lunettes ?', 'Pouvez-vous ouvrir la fenêtre ?',
      'Pouvez-vous éteindre la lumière ?', 'Je voudrais être seule un moment.',
      'Pouvez-vous recharger la tablette ?',
    ]},
    { id: 'sante', nom: 'Santé', ico: '🩺', phrases: [
      "J'ai mal à la tête.", "J'ai mal au ventre.", "J'ai la nausée.", "J'ai des vertiges.",
      "Je n'ai pas pris mes médicaments.", "J'ai déjà pris mes médicaments.",
      'Ce médicament ne me convient pas.', 'Je voudrais parler au médecin.',
      'Je suis allergique.', 'Ça va mieux aujourd\'hui.', 'Ça va moins bien aujourd\'hui.',
    ]},
    { id: 'emotions', nom: 'Émotions', ico: '🙂', phrases: [
      'Je suis contente.', 'Je suis triste.', 'Je suis inquiète.', 'Je suis en colère.',
      "J'en ai assez.", 'Je suis découragée.', 'Ça me fait plaisir.', 'Je vous aime.',
      'Merci d\'être là.', 'Ne vous inquiétez pas pour moi.',
    ]},
    { id: 'politesse', nom: 'Politesse', ico: '🤝', phrases: [
      'Bonjour.', 'Bonsoir.', 'Au revoir.', 'Merci beaucoup.', "S'il vous plaît.",
      'Excusez-moi.', 'Bonne journée.', 'Enchantée.', 'Comment allez-vous ?', 'À bientôt.',
    ]},
    { id: 'personnes', nom: 'Personnes', ico: '👥', phrases: [
      'Je voudrais voir ma famille.', 'Pouvez-vous appeler ma famille ?',
      'Je voudrais parler à l\'infirmière.', 'Je voudrais voir l\'orthophoniste.',
      'Qui est venu me voir ?', 'Quand vient la prochaine visite ?',
    ]},
    { id: 'repas', nom: 'Repas', ico: '🍽', phrases: [
      "C'est très bon.", "Je n'aime pas ça.", "Je n'ai plus faim.", 'Encore un peu, s\'il vous plaît.',
      'Pouvez-vous couper ma viande ?', 'Je voudrais un café.', 'Je voudrais un verre d\'eau.',
      "C'est trop chaud.", "C'est trop salé.",
    ]},
    { id: 'sorties', nom: 'Sorties', ico: '🚶', phrases: [
      'Je voudrais sortir.', 'Je voudrais rentrer.', 'On peut faire une pause ?',
      'Je voudrais m\'asseoir.', 'Où sont les toilettes ?', 'Combien ça coûte ?',
      'Je voudrais payer par carte.', 'Pouvez-vous m\'aider à porter ceci ?',
    ]},
  ],
  reglages: {
    voix: '', debit: 1, hauteur: 1, volume: 1,
    cote: 'gauche',            // côté des commandes
    theme: 'sombre',
    delaiAppui: 0,             // ms d'appui minimal avant validation
    validerRelachement: true,  // sinon : validation dès l'appui
    vibration: true,
    lireChaqueMot: false,      // F6
    effacerApresParler: false,
    garderEcranAllume: true,
    code: '0000',
  },
  historique: [],   // 20 dernières phrases dites (F9)
  favoris: [],      // phrases épinglées
  icones: {},       // icône choisie par phrase (texte → emoji), prioritaire sur ICONES_DE_BASE
  appris: { mots: {}, suites: {} }, // prédiction : fréquences des mots et des enchaînements
};

// Enchaînements fréquents proposés avant tout apprentissage (le mot suivant le plus probable).
// Ce qu'elle tape ensuite prend vite le dessus.
const SUITES_DE_BASE = {
  '^': ['je', "j'", 'vous', 'pouvez', 'est-ce', 'merci', 'oui', 'non', "c'", 'il'],
  "j'": ['ai', 'aimerais', 'aime', 'étais', 'espère', 'arrive', 'avais'],
  'je': ['suis', 'voudrais', 'veux', 'ne', 'vais', 'peux', 'sais', 'me', 'vous'],
  'ne': ['peux', 'sais', 'veux', 'suis', 'comprends', 'pas'],
  "n'": ['ai', 'arrive', 'est', 'aime'],
  'pas': ['de', 'le', 'la', 'bien', 'encore', 'mal'],
  'vous': ['pouvez', 'êtes', 'avez', 'voulez', 'remercie', 'plaît'],
  'pouvez': ['vous', 'me', "m'"],
  'suis': ['fatiguée', 'contente', 'bien', 'désolée', 'triste', 'inquiète'],
  'ai': ['mal', 'besoin', 'faim', 'soif', 'froid', 'chaud', 'envie'],
  'mal': ['à', 'au', 'aux', 'dormi'],
  'au': ['dos', 'ventre', 'genou', 'bras', 'pied', 'cou', 'cœur'],
  'à': ['la', "l'", 'la maison', 'quelle'],
  'la': ['tête', 'jambe', 'main', 'gorge', 'maison'],
  "c'": ['est'],
  'est': ['bon', 'trop', 'très', 'pas'],
  'voudrais': ['un', 'une', 'aller', 'parler', 'voir', 'manger', 'boire', 'dormir'],
  'besoin': ["d'", 'de'],
  'merci': ['beaucoup', 'pour'],
  'aller': ['aux', 'à', 'dormir', 'me'],
  'aux': ['toilettes', 'jambes', 'pieds'],
};

// Icônes (emoji) des phrases de départ, retrouvées par le texte exact de la phrase.
// Les icônes choisies ou modifiées dans le mode proche sont dans etat.icones et passent avant.
const ICONES_DE_BASE = {
  // Conversation
  'Oui.': '👍', 'Non.': '👎', 'Je ne sais pas.': '🤷‍♀️', 'Peut-être.': '🤔',
  "Laissez-moi le temps d'écrire.": '⏳', "Vous m'avez mal comprise.": '❌',
  "Pouvez-vous répéter, s'il vous plaît ?": '🔁', "Attendez, je n'ai pas fini.": '✋',
  'Je comprends ce que vous dites.': '👌', "Je ne peux pas parler, j'utilise cette tablette.": '📱',
  // Urgence
  "J'ai mal.": '🤕', "Aidez-moi, s'il vous plaît.": '🆘', 'Appelez un proche.': '📞',
  'Appelez un médecin.': '🩺', "Je n'arrive pas à respirer.": '🫁', 'Je me sens très mal.': '🥴',
  'Je suis tombée.': '⚠️',
  // Besoins
  'Je dois aller aux toilettes.': '🚻', "J'ai soif.": '🥤', "J'ai faim.": '🍽️', "J'ai froid.": '🥶',
  "J'ai chaud.": '🥵', 'Je suis fatiguée, je voudrais me reposer.': '😴',
  'Je voudrais changer de position.': '🛏️', "Pouvez-vous m'apporter mes lunettes ?": '👓',
  'Pouvez-vous ouvrir la fenêtre ?': '🪟', 'Pouvez-vous éteindre la lumière ?': '💡',
  'Je voudrais être seule un moment.': '🚪', 'Pouvez-vous recharger la tablette ?': '🔌',
  // Santé
  "J'ai mal à la tête.": '🤕', "J'ai mal au ventre.": '😣', "J'ai la nausée.": '🤢',
  "J'ai des vertiges.": '😵‍💫', "Je n'ai pas pris mes médicaments.": '💊',
  "J'ai déjà pris mes médicaments.": '✅', 'Ce médicament ne me convient pas.': '🚫',
  'Je voudrais parler au médecin.': '🩺', 'Je suis allergique.': '⚠️',
  "Ça va mieux aujourd'hui.": '📈', "Ça va moins bien aujourd'hui.": '📉',
  // Émotions
  'Je suis contente.': '😊', 'Je suis triste.': '😢', 'Je suis inquiète.': '😟',
  'Je suis en colère.': '😠', "J'en ai assez.": '😤', 'Je suis découragée.': '😞',
  'Ça me fait plaisir.': '😃', 'Je vous aime.': '❤️', "Merci d'être là.": '🤗',
  'Ne vous inquiétez pas pour moi.': '🙂',
  // Politesse
  'Bonjour.': '👋', 'Bonsoir.': '🌙', 'Au revoir.': '👋', 'Merci beaucoup.': '🙏',
  "S'il vous plaît.": '🙏', 'Excusez-moi.': '🙇‍♀️', 'Bonne journée.': '☀️', 'Enchantée.': '🤝',
  'Comment allez-vous ?': '💬', 'À bientôt.': '👋',
  // Personnes
  'Je voudrais voir ma famille.': '👨‍👩‍👧', 'Pouvez-vous appeler ma famille ?': '📞',
  "Je voudrais parler à l'infirmière.": '👩‍⚕️', "Je voudrais voir l'orthophoniste.": '🗣️',
  'Qui est venu me voir ?': '❓', 'Quand vient la prochaine visite ?': '📅',
  // Repas
  "C'est très bon.": '😋', "Je n'aime pas ça.": '👎', "Je n'ai plus faim.": '🙅‍♀️',
  "Encore un peu, s'il vous plaît.": '➕', 'Pouvez-vous couper ma viande ?': '🔪',
  'Je voudrais un café.': '☕', "Je voudrais un verre d'eau.": '💧', "C'est trop chaud.": '🔥',
  "C'est trop salé.": '🧂',
  // Sorties
  'Je voudrais sortir.': '🌳', 'Je voudrais rentrer.': '🏠', 'On peut faire une pause ?': '⏸️',
  "Je voudrais m'asseoir.": '🪑', 'Où sont les toilettes ?': '🚻', 'Combien ça coûte ?': '💶',
  'Je voudrais payer par carte.': '💳', "Pouvez-vous m'aider à porter ceci ?": '🛍️',
  // Douleur (écran Douleur › Combien ?)
  'La douleur augmente.': '📈', 'La douleur diminue.': '📉', "C'est une douleur constante.": '➖',
  'La douleur va et vient.': '🔄', 'Ça lance.': '⚡', 'Ça brûle.': '🔥', 'Ça serre.': '🗜️',
  'Ça pique.': '📌', "J'ai besoin d'un antidouleur.": '💊', "L'antidouleur ne fait pas effet.": '🚫',
};
