# 7. Étoffer le contenu et ajouter des moyens mnémotechniques

Étude du 2026-12-26, préparée avec l'aide de l'IA. Les licences citées doivent
être revérifiées à la source avant toute intégration, comme l'exige
`DATA_SOURCES.md`. Rien n'a encore été produit : ce document décrit le travail
du lot UX-R.13.

## Décision du mainteneur

Étoffer fortement les dictionnaires, avec des sources compatibles avec le modèle
de licence du projet, et ajouter si possible un moyen mnémotechnique pour chaque
caractère.

## Où on en est

- Le pack fourni contient 100 kana et 20 mots, tous rédigés par le projet.
- Le pipeline sait déjà lire JMdict, KANJIDIC2, Wiktionary, Tatoeba et KanjiVG.
- Seules deux recettes existent : le pack de départ et un essai de volume.
- Les significations importées sont en anglais uniquement.

Le manque n'est donc pas technique. Il manque des recettes, des choix de
sélection et une publication signée.

## Ce qu'on peut ajouter avec les sources déjà approuvées

| Lot de contenu | Source | Licence | Remarque |
|---|---|---|---|
| Kana complets : sons voilés, combinaisons, petits kana, voyelles longues | Rédaction du projet | CC BY-SA 4.0 | Aucun préalable |
| Kanji par année scolaire japonaise : 1 026 kanji en six années, puis le reste des 2 136 kanji d'usage courant | KANJIDIC2 | CC BY-SA 4.0 | L'année figure dans la source |
| Composants et radicaux | KanjiVG | CC BY-SA 3.0 | Lot séparé, comme les tracés |
| Mots courants, regroupés selon les kanji qu'ils utilisent | JMdict | CC BY-SA 4.0 | Un mot se débloque quand ses kanji sont connus |
| Phrases d'exemple limitées aux mots déjà connus | Tatoeba | CC BY 2.0 FR | Auteur cité phrase par phrase |
| Tracés des kana et des kanji | KanjiVG | CC BY-SA 3.0 | Lot UX-R.7 |

Les volumes exacts sont à mesurer à la construction.

## Ce qui demande un audit avant d'être utilisé

| Besoin | Piste | État |
|---|---|---|
| Significations en français | Wiktionary en français, déjà approuvé pour le texte | Couverture à mesurer |
| Significations en français | Traductions françaises de JMdict et de KANJIDIC2 | Exclues par l'audit de 2026-09 tant que leurs droits ne sont pas vérifiés |
| Significations en français | Traduction rédigée par le projet à partir de l'anglais | Possible : œuvre dérivée sous CC BY-SA 4.0, avec relecture humaine |
| Kanji par niveau JLPT | Listes de Jonathan Waller | Annoncées sous CC BY par des sources secondaires ; site d'origine peut-être fermé, licence à confirmer à la source |
| Kanji par niveau JLPT | KANJIDIC2 | Ne contient que l'ancien classement en quatre niveaux |

Il n'existe pas de liste JLPT officielle. Tout classement par niveau sera
présenté comme une estimation.

**Recommandation.** Classer d'abord par année scolaire et par fréquence, qui
viennent d'une source déjà approuvée. Ajouter le classement JLPT après audit.

## Moyens mnémotechniques

**Aucun jeu réutilisable n'a été trouvé.** Kanji alive publie ses données sous
CC BY 4.0 mais en exclut ses aides mnémotechniques. Kanshudo interdit la copie
des siennes. Aucune licence n'a été trouvée pour celles de Koohii. Heisig et
WaniKani sont des produits commerciaux.

La spec §77.8 prévoit déjà la réponse : le projet rédige les siennes, sous
CC BY-SA 4.0.

### Méthode proposée

1. **Kana.** Une image par caractère, en français, qui relie la forme au son.
   Une centaine de textes courts.
2. **Composants.** Un mot-clé français par composant, toujours le même.
3. **Kanji.** Une phrase qui relie les mots-clés des composants au sens du
   kanji. La décomposition vient de KanjiVG.
4. **Rédaction.** Premier jet assisté par IA, puis relecture par un autre
   modèle de langage (décision du mainteneur, 2026-12-26). Chaque texte porte
   un état : brouillon, relu par un modèle, relu par une personne, rejeté.
5. **Publication.** Niveau par niveau. Un brouillon n'est affiché qu'avec la
   mention « suggestion non relue ».
6. **Moyen personnel.** L'utilisateur peut écrire le sien, enregistré comme une
   annotation privée. Un moyen qu'on invente soi-même se retient souvent mieux.

La règle existante reste valable : afficher le moyen mnémotechnique avant de
répondre empêche la carte de progresser.

### Format d'échange pour la relecture

Le vocabulaire et les propositions de moyens mnémotechniques doivent pouvoir
sortir du projet et y revenir (décision du mainteneur, 2026-12-26). Le pipeline
produit donc deux fichiers de même contenu :

- un CSV en UTF-8, lisible dans un tableur ;
- un JSONL, une ligne par élément, pour un programme ou un modèle.

| Colonne | Contenu |
|---|---|
| `id` | Identifiant stable de l'élément |
| `kind` | `kana`, `component`, `kanji` ou `word` |
| `glyph` | Le caractère ou le mot |
| `reading` | Lecture |
| `meaning_fr` | Sens en français |
| `components` | Composants et leurs mots-clés |
| `mnemonic_fr` | Proposition de moyen mnémotechnique |
| `review_state` | `draft`, `model_reviewed`, `human_reviewed` ou `rejected` |
| `reviewer` | Nom du modèle ou de la personne |
| `comment` | Remarque du relecteur |
| `mnemonic_fr_revised` | Texte corrigé par le relecteur, vide s'il est accepté |

Le relecteur remplit les quatre dernières colonnes. Le pipeline réimporte le
fichier et refuse une ligne dont l'identifiant ou le caractère a changé.

### Points d'attention

- **Relecture par un modèle.** Deux modèles peuvent partager la même erreur.
  L'état distingue donc « relu par un modèle » de « relu par une personne ».
- **Volume.** Plus de 2 000 textes pour les kanji d'usage courant. La relecture
  humaine est le vrai coût.
- **Droit d'auteur.** Le statut d'un texte rédigé par IA varie selon les pays.
  À faire vérifier avant de publier ces textes sous CC BY-SA 4.0.
- **Qualité.** Un mauvais moyen mnémotechnique induit en erreur. Mieux vaut
  aucun texte qu'un texte faux.

## Ordre proposé

1. Kana complets et leurs moyens mnémotechniques.
2. Kanji de première année (80 kanji), leurs composants, leurs mots et leurs
   moyens mnémotechniques relus. Ce lot sert de modèle aux suivants.
3. Années 2 à 6, puis le reste des kanji d'usage courant.
4. Phrases d'exemple.
5. Classement JLPT, après audit.

Ce travail touche le pipeline et non l'interface. Il peut avancer en parallèle
des lots d'interface dès que le lot UX-R.0 est fusionné.

## Préalables

- Une clé de signature configurée et une publication signée vérifiée. Sans elle,
  aucun nouveau contenu ne peut être installé.
- Mise à jour du registre des sources, de `DATA_SOURCES.md` et de l'audit pour
  chaque source ou champ nouveau.
- Respect des règles de sélection existantes (ADR-0012), par exemple pas de
  carte de lecture isolée pour un kanji.

## Sources consultées

- Kanji alive : <https://github.com/kanjialive/kanji-data-media>,
  <https://app.kanjialive.com/partials/docs.html>
- Kanshudo, conditions d'utilisation : <https://www.kanshudo.com/tc.html>
- Kanjium : <https://github.com/mvf/kanjium>
- Listes JLPT de Jonathan Waller, via
  <https://github.com/Bluskyo/JLPT_Vocabulary> et
  <https://git.pvv.ntnu.no/oysteikt/tanos-japanese-word-books>
