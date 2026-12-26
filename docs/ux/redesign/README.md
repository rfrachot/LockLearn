# Refonte visuelle de LockLearn — étude préparatoire

Étude du 2026-12-26, préparée avec l'aide de l'IA (Claude Fable 5.2 pour
l'étude, Claude Opus 5.6 pour les maquettes). À relire et valider par le
mainteneur avant toute mise en œuvre.

## Demande du mainteneur

- L'interface actuelle est jugée très laide ; l'application doit être agréable
  et donner envie d'y revenir.
- LockLearn n'a plus à suivre le style de Home Assistant, quitte à changer son
  mode d'intégration.
- Ajouter le dessin des hiragana, katakana et kanji, et d'autres fonctions
  inspirées de KanjiNoMichi, sans en copier le design.
- La refonte passe avant la version stable 1.0.0.

## Contenu

1. [État des lieux](01-etat-des-lieux.md) — captures dans `current/`.
2. [Fonctionnalités](02-fonctionnalites.md)
3. [Mode d'intégration](03-integration.md)
4. [Propositions graphiques](04-propositions.md) — maquettes dans `proposals/`.
5. [Mini-jeux](05-mini-jeux.md) — exemple d'interface dans `proposals/c-jeux.html`.
6. [Moteur de dessin](06-moteur-de-dessin.md) — réutiliser ou construire.
7. [Contenu et moyens mnémotechniques](07-contenu.md)
8. Plan de travail : [`docs/plan/UX-R.md`](../../plan/UX-R.md)

Les décisions ci-dessous sont devenues normatives le 2026-12-27 : amendement
0.3 de `SPEC_V1.md` et ADR-0059 à ADR-0062 dans `docs/adr/`. En cas d'écart,
la spec et les ADR prévalent sur cette étude.

## Décisions du mainteneur (2026-12-26)

| # | Sujet | Décision |
|---|---|---|
| 1 | Direction graphique | **C, « Veilleuse ».** On ne développe que C pour l'instant ; A et B viendront plus tard comme thèmes. |
| 2 | Intégration | Panneau Home Assistant **et** application autonome installable, à condition de partager le même moteur et le même code. |
| 3 | Effet du dessin sur la progression | Réglage utilisateur, dont la valeur initiale dépend de l'orientation d'apprentissage du profil (ligne 6). |
| 4 | Périmètre avant la 1.0 | **Tout** : tracé, saisie de la lecture, révision ciblée, objectif et série, mini-jeux, bibliothèque de kanji, hors connexion. |
| 5 | Kanji par niveau JLPT | Après avoir testé la publication signée des jeux de données. |
| 6 | Orientation d'apprentissage | À la première utilisation, quelques questions indirectes déduisent l'objectif du profil et préremplissent ses réglages. Tout reste modifiable. Pour un enfant, les questions s'adressent à lui, même si un adulte répond pour lui. |
| 7 | Mini-jeux | Sans limite de durée. |
| 8 | Temps passé | L'application peut signaler qu'une séance trop longue devient contre-productive ; l'utilisateur reste libre de continuer. Pour un profil enfant, le propriétaire peut fixer une vraie limite. |
| 9 | Navigation | « Jouer » remplace « Dessiner » dans la barre. Le tracé se retrouve dans Apprendre, Réviser et Jouer. |
| 10 | Duel | Karuta à deux joueurs sur la même tablette, sans réseau. |
| 11 | Contenu | Étoffer fortement les dictionnaires avec des sources compatibles avec le modèle de licence. Si possible, un moyen mnémotechnique par caractère. Voir [7](07-contenu.md). |
| 12 | Dessin | Le moteur doit servir cinq objectifs : guide (caractère fantôme, numéros des traits), tablette, téléphone et stylet, recherche d'un kanji en le dessinant, mise en valeur des défauts du tracé, note de A à D. La recherche par le dessin lève l'exclusion précédente de la reconnaissance libre. |
| 13 | Moteur de dessin | Moteur propre au projet, sur les données KanjiVG ([6](06-moteur-de-dessin.md)). Il est écrit dès maintenant, sans attendre les autres lots. |
| 14 | Évaluation du tracé | Côté serveur tant que cela n'ajoute pas trop de délai ; sinon côté client. |
| 15 | Moyens mnémotechniques | Relus par un autre modèle de langage. Le vocabulaire et les propositions sortent dans un format exportable ([7](07-contenu.md)). |

Restent exclus : classements, monnaie ou boutique, application native,
multijoueur en réseau.

L'amendement 0.2 de la spec et `docs/adr/ADR-0058-drawing-engine.md` consignent
les décisions 12 à 14.

Ces décisions fixent le périmètre. Elles ne remplacent pas le lot UX-R.0 :
l'amendement de la spec et les ADR restent à écrire avant de développer.

## Points d'attention

- La spec exclut aujourd'hui la reconnaissance de tracé, la reconnaissance
  libre de l'écriture et le multijoueur en temps réel (§131) : elle doit être
  amendée avant de développer le dessin, la recherche par le dessin et le duel.
- La publication signée des jeux de données n'a jamais été testée. Sans elle,
  aucun nouveau contenu ne peut être installé.
- Aucun jeu de moyens mnémotechniques réutilisable n'a été trouvé : ils sont à
  rédiger, puis à faire relire par une personne qui connaît le japonais.
- L'application KanjiNoMichi n'a pas pu être explorée ; seule sa page de
  présentation a été lue.
