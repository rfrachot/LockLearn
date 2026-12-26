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
5. Plan de travail : [`docs/plan/UX-R.md`](../../plan/UX-R.md)

## Décisions attendues du mainteneur

Rien ne doit être développé avant ces réponses (lot UX-R.0 du plan).

| # | Question | Recommandation |
|---|---|---|
| 1 | Quelle direction graphique ? | A, « Cahier d'encre » |
| 2 | Quel mode d'intégration ? | Refaire le design dans le panneau, et tester en parallèle une application autonome installable |
| 3 | Le tracé sans guide fait-il progresser une carte ? | Non dans la première version |
| 4 | Quelles fonctions avant la 1.0 ? | Tracé guidé, saisie de la lecture, révision ciblée, objectif du jour et série |
| 5 | Mini-jeux, bibliothèque de kanji, hors connexion ? | Après la 1.0 |
| 6 | Kanji par niveau JLPT ? | Après avoir testé la publication signée des jeux de données |

## Points d'attention

- La spec exclut aujourd'hui la « reconnaissance de tracé » (§131) : elle doit
  être amendée avant de développer le dessin.
- La publication signée des jeux de données n'a jamais été testée.
- L'application KanjiNoMichi n'a pas pu être explorée ; seule sa page de
  présentation a été lue.
