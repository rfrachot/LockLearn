# 2. Fonctionnalités à ajouter

Référence fonctionnelle citée par le mainteneur : KanjiNoMichi. L'inventaire
ci-dessous vient de la lecture de sa page de présentation et de sa politique de
confidentialité le 2026-12-26. L'application elle-même n'a pas pu être explorée
(page générée par JavaScript) : son comportement réel n'est pas vérifié.

## Tableau de décision

La colonne « Recommandation » est l'avis initial de l'étude. Le mainteneur a
décidé le 2026-12-26 de tout livrer avant la 1.0, sauf les lignes « Écarté » et
les niveaux JLPT, qui attendent la publication signée des données.

| Fonction | Dans KanjiNoMichi | Dans LockLearn aujourd'hui | Recommandation |
|---|---|---|---|
| Tracé trait par trait, avec guide réglable | Oui, kanji | Absent | **Avant 1.0**, kana et kanji |
| Dessin complet de mémoire, puis comparaison | Oui | Absent | Après le tracé guidé |
| Saisie de la lecture (rōmaji ou kana) | Oui | Existe (réponse libre notée) | **Avant 1.0** : mieux la mettre en avant |
| Révision ciblée (difficiles, à travailler, acquis) | Oui | Partiel (session « cartes difficiles ») | **Avant 1.0** : filtres simples |
| Objectif quotidien et série avec jour de grâce | Oui | Prévu par la spec, calcul existant | **Avant 1.0** : l'afficher |
| Fiche et parcours des kanji (bibliothèque) | Onglet « Kanji » | Liste des cartes concernées seulement | Après 1.0 |
| Mini-jeux chronométrés (six) | Oui | Absent | Après 1.0, deux au plus pour commencer |
| Chemin de progression illustré | Oui (Tōkaidō) | Absent | À ne pas copier ; voir ci-dessous |
| Niveaux JLPT N5 à N1 (2 230 kanji) | Oui | Pack de démarrage de 120 éléments | Dépend des données ; voir ci-dessous |
| XP, niveaux, jetons, thèmes à débloquer | Oui | Absent | Écarté |
| Ligue hebdomadaire | Oui | Absent | Écarté (hors périmètre de la spec) |
| 28 thèmes | Oui | Clair/sombre hérités de HA | Clair et sombre propres ; pas plus avant 1.0 |
| Hors connexion | Oui | Non | Après 1.0 ; voir `03-integration.md` |
| Rappels | Notifications du navigateur | Notifications actionnables sur téléphone | Déjà mieux couvert |

## Le dessin : ce qu'il faut décider

**Données.** KanjiVG fournit l'ordre et le tracé des traits pour les kanji et les
kana. La source est déjà inscrite au registre du projet (CC BY-SA 3.0, à
distribuer comme un lot séparé) et le schéma des assets a été prévu pour elle.
Rien n'est encore produit ni affiché.

**Conflit avec la spec.** `SPEC_V1.md` §131 place hors périmètre
« handwriting recognition » et « kanji stroke recognition ». Le tracé demandé
n'est pas de la reconnaissance libre : l'application connaît déjà le caractère
attendu et compare chaque trait à son modèle (position, direction, ordre). Il
faut tout de même amender la spec et écrire un ADR pour lever l'ambiguïté.

**Effet sur le SRS.** Règle du projet : une réponse déjà visible ne fait jamais
progresser une carte. Donc :

- tracé avec guide : entraînement, sans effet sur le SRS ;
- tracé sans guide, validé trait par trait : pourrait compter comme un rappel
  vérifié, à décider dans l'ADR. Recommandation : ne pas le compter dans la
  première version, mesurer d'abord la fiabilité de la validation.

**Accessibilité.** Le dessin exige un geste précis. Chaque carte doit rester
faisable autrement (QCM, saisie), et le tracé doit marcher au doigt, au stylet
et à la souris.

## Données : le vrai coût caché

Le pack fourni contient 120 éléments. Proposer des kanji par niveau demande de
produire et publier un jeu de données bien plus grand. Deux préalables :

1. La publication signée des jeux de données n'a jamais été testée : aucune clé
   de signature n'est configurée.
2. Les listes JLPT viennent de sources à auditer une par une (licence,
   attribution), comme l'exige `DATA_SOURCES.md`.

## Motivation sans copier KanjiNoMichi

La spec autorise déjà un objectif quotidien et une série avec un jour de grâce.
Elle exclut la gamification complexe et les classements publics. Proposition :

- avant 1.0 : objectif du jour, série, et une vue claire de ce qui est acquis ;
- une métaphore de progression propre à LockLearn, à choisir avec la direction
  graphique retenue (`04-propositions.md`) ;
- pas de monnaie, pas de boutique, pas de classement.

## Mini-jeux : prudence

Un jeu chronométré donne un signal peu fiable sur ce qui est réellement retenu.
S'ils sont ajoutés, ils doivent être enregistrés comme de l'entraînement et ne
jamais modifier le SRS. « Kanji mystère » réutiliserait les données de tracé.

## Décisions du 2026-12-26

**Effet du dessin sur la progression.** C'est un réglage par parcours, activé
par défaut. Proposition pour la valeur par défaut, à confirmer dans l'ADR :

- écrire un caractère de mémoire est un rappel plus exigeant que le
  reconnaître. Il compte donc, mais sur une carte « écriture » distincte de la
  carte « reconnaissance » : savoir lire 駅 ne prouve pas qu'on sait l'écrire ;
- il ne compte que sans guide, sans indice, et si tous les traits sont validés ;
- avec un guide visible, il ne compte jamais. Ce point n'est pas réglable : c'est
  une règle de fond du projet.

Risque : si la validation accepte un tracé faux, la carte progresse à tort. Le
lot de dessin doit mesurer ce taux d'erreur sur un jeu d'essai avant activation.

**Mini-jeux, bibliothèque, hors connexion : avant la 1.0.** Deux réserves
demeurent, indépendantes du calendrier :

- les mini-jeux chronométrés sont enregistrés comme entraînement et ne modifient
  jamais le SRS ;
- le hors connexion change une règle actuelle (une réponse non confirmée par le
  serveur n'est pas enregistrée). Il lui faut un ADR : file d'attente, rejeu,
  conflits entre appareils. Il n'a de sens que dans l'application installée.

## Orientation d'apprentissage (décision du 2026-12-26)

Constat du mainteneur : tous les apprenants n'ont pas le même but. Pour les
kanji, par exemple, savoir les lire lui paraît plus utile au début que savoir
les écrire ; d'autres pensent l'inverse.

**Principe.** Les mécanismes de LockLearn s'adaptent au profil : ses objectifs,
ses goûts, sa façon d'apprendre.

**À la première utilisation**, le profil répond à une courte série de questions
indirectes (par exemple « Qu'aimerais-tu savoir faire dans trois mois ? » plutôt
que « Veux-tu des cartes d'écriture ? »). Les réponses donnent une orientation,
qui prérègle l'application. Exemples de réglages concernés :

| Réglage | Lire d'abord | Écrire aussi | Préparer un examen |
|---|---|---|---|
| Cartes de reconnaissance et de lecture | Oui | Oui | Oui |
| Cartes d'écriture (tracé de mémoire) | Désactivées | Activées et comptées | Selon le niveau visé |
| Tracé guidé | Disponible, en entraînement | Mis en avant | Disponible |
| Mini-jeux | Selon le goût exprimé | Selon le goût exprimé | En retrait |
| Rythme et longueur des séances | Selon le temps annoncé | Selon le temps annoncé | Soutenu |

Ce tableau est une illustration ; la liste exacte des orientations et des
réglages est à fixer dans la spec.

**Règles proposées.**

- Le préréglage est une table fixe et lisible, pas une boîte noire : mêmes
  réponses, mêmes réglages. Aucun modèle d'IA n'intervient (la spec l'exclut).
- L'application montre ce qu'elle a déduit et pourquoi ; tout réglage reste
  modifiable, et le questionnaire peut être refait.
- Les règles de fond ne sont pas des réglages : une réponse déjà visible ne fait
  jamais progresser une carte, quelle que soit l'orientation.
- Un profil enfant reçoit un questionnaire adapté, formulé pour l'enfant : ce
  sont ses objectifs et ses goûts qui comptent, même si un adulte saisit les
  réponses à sa place.

Cela règle la question de la valeur par défaut du dessin : elle dépend de
l'orientation, et non d'un choix unique pour tous.

## Mini-jeux sans limite et temps passé (décision du 2026-12-26)

- Les mini-jeux peuvent se jouer sans fin. Ils restent de l'entraînement et ne
  modifient jamais le SRS.
- L'application peut prévenir qu'une séance très longue risque d'être
  contre-productive. C'est un conseil : l'utilisateur peut continuer, et le seuil
  dépend du profil. La spec demande déjà de ne pas transformer la fatigue en
  échecs ; ce message en est le prolongement.
- Pour un profil enfant, le propriétaire du profil peut fixer une vraie limite
  de temps à la place du simple conseil. Cette limite est appliquée par le
  backend, pas seulement par l'interface.
