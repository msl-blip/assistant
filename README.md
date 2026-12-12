# Assistant

Application de communication (CAA) pour tablette Android : parler à voix haute, vite, d'une seule main, sans connexion internet.

Elle s'installe depuis Chrome (menu ⋮ › « Installer l'application ») et fonctionne ensuite hors ligne. Toutes les données personnelles (phrases, historique, mots appris) restent sur la tablette : rien n'est envoyé.

## Mise à jour

Modifier les fichiers, augmenter `NUMERO` dans `sw.js` (version mineure : 1.0 → 1.1 → 1.2…), puis publier. Ce numéro s'affiche dans Réglages. La tablette récupère la nouvelle version au lancement suivant, quand elle a du réseau, et l'affiche au lancement d'après. Les données personnelles sont conservées.

## Test en local

`serveur.ps1` sert le dossier sur le port 8000 du réseau local (sans HTTPS : pas d'installation ni de mode hors ligne dans ce cas).

## Crédits

Dictionnaire de prédiction : [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (Hermit Dave), d'après OpenSubtitles, licence CC BY-SA 4.0.
