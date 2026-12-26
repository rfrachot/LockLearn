# 6. Moteur de dessin : réutiliser ou construire ?

Étude du 2026-12-26, préparée avec l'aide de l'IA. Les licences citées ont été
lues sur les pages publiques des projets ce jour-là. Elles doivent être
revérifiées dans les fichiers de licence eux-mêmes avant toute intégration.
Aucun essai sur appareil n'a été fait.

## Recommandation

**Validée par le mainteneur le 2026-12-26**, qui demande aussi que le moteur soit
écrit dès maintenant. La décision est consignée dans
`docs/adr/ADR-0058-drawing-engine.md` et dans l'amendement 0.2 de la spec.

Construire un moteur propre à LockLearn, découpé en petits modules, sur les
données KanjiVG, en reprenant des algorithmes publiés plutôt qu'une bibliothèque
entière.

Aucune bibliothèque trouvée ne couvre plus de deux des cinq objectifs. Les deux
plus difficiles, montrer les défauts et noter le tracé, ne sont couverts par
aucune.

## Les cinq objectifs face à l'existant

| Objectif | Hanzi Writer | KanjiCanvas, Tecack | Moteur LockLearn |
|---|---|---|---|
| Guide : caractère fantôme, numéros des traits | Fantôme et animation ; pas de numéros dans la documentation lue | Non | Oui |
| Tablette, téléphone, stylet | Doigt et souris ; stylet non vérifié | Canevas simple ; stylet non vérifié | Oui, voir plus bas |
| Dictionnaire : retrouver un kanji en le dessinant | Non, il faut connaître le caractère attendu | Oui, c'est son rôle | À écrire, même famille d'algorithme |
| Apprentissage : comparer au modèle, montrer les défauts | Accepte ou refuse chaque trait, peut refuser un trait tracé à l'envers, n'explique pas l'erreur | Non | Oui |
| Note A à D | Non, seulement un nombre d'erreurs | Non, une liste de candidats | Oui |
| Données et licence | Code MIT. Données japonaises : paquet annoncé expérimental, sous licences cumulées (Arphic Public License et LGPL ; licence Unicode en plus pour le fork le plus récent) | Code MIT. Origine et licence des modèles de référence non indiquées dans le README | KanjiVG, CC BY-SA 3.0, déjà au registre du projet |

Pistes écartées :

- **kanjidraw** : code sous AGPL v3+, incompatible avec la distribution MIT du
  projet sans audit.
- **Reconnaissance par réseau de neurones** : modèles de plusieurs Mo face à un
  budget de 500 Kio ; les deux modèles trouvés sont l'un sous LGPL, l'autre sous
  une licence à usage restreint, et les conditions de leurs données
  d'entraînement n'ont pas pu être vérifiées. À réévaluer seulement si la reconnaissance par traits ne suffit pas.
- **Services de reconnaissance en ligne** : contraires au fonctionnement local.

### Pourquoi ne pas assembler Hanzi Writer et KanjiCanvas

- Trois descriptions différentes du même caractère (contours, modèles de
  reconnaissance, KanjiVG pour les numéros), qui peuvent diverger.
- Deux licences de données à auditer, dont une hors de la liste admise par la
  spec §77.
- Les défauts et la note resteraient à écrire, et ils demandent d'accéder au
  cœur de la comparaison des traits.
- Règles du projet : aucune dépendance chargée depuis un CDN, budget de taille,
  composants Lit typés.

### Ce qu'on reprend quand même

- De Hanzi Writer : le principe d'une validation trait par trait avec tolérance
  réglable et indice après plusieurs erreurs. Son code MIT sert de référence.
- De KanjiCanvas : la reconnaissance indépendante de l'ordre et du nombre de
  traits. Son code MIT peut être repris avec mention ; les modèles de référence
  seront régénérés depuis KanjiVG par le pipeline du projet.
- De KanjiVG : la géométrie, l'ordre et le type de chaque trait.

## Architecture proposée

| Module | Rôle | Où |
|---|---|---|
| Surface de saisie | Capte les traits au doigt, au stylet et à la souris | Frontend |
| Modèle de tracé | Traits de chaque caractère, convertis depuis KanjiVG à la construction du jeu de données | Asset signé |
| Guide | Fantôme, numéros, point de départ, sens, animation d'un trait | Frontend |
| Évaluateur | Compare le tracé au modèle et liste les défauts | À décider, voir « À trancher » |
| Notation | Transforme les défauts en note A à D | Avec l'évaluateur |
| Reconnaissance libre | Propose des candidats pour un caractère inconnu | Frontend, hors du fil principal |

**Surface de saisie.** Un seul code pour doigt, stylet et souris (Pointer
Events). La page ne défile pas pendant le tracé. La pression du stylet règle
l'épaisseur de l'encre et n'entre jamais dans la note. Quand un stylet est
utilisé, la paume posée sur l'écran est ignorée. Boutons « annuler le dernier
trait » et « effacer » accessibles au pouce, disposition pour gaucher.

**Modèle de tracé.** KanjiVG décrit la ligne centrale de chaque trait, dans
l'ordre. Le fantôme sera donc dessiné comme un trait épais et arrondi, ce qui
s'accorde avec le filament du style « Veilleuse ». Le SVG d'origine n'est jamais
injecté dans la page : le pipeline le convertit en listes de points.

**Défauts signalés.** Ordre, sens, placement, longueur, forme, trait manquant,
trait en trop, deux traits fusionnés. Chaque défaut est montré sur le dessin :
numéro attendu, flèche de sens, trait modèle en surimpression.

Non jugés dans la première version : crochets de fin de trait, pleins et déliés.
Un doigt sur un écran ne permet pas de les mesurer de façon fiable.

**Reconnaissance libre.** Elle sert au mode dictionnaire : dessiner un kanji
inconnu, choisir parmi une dizaine de candidats, ouvrir sa fiche. Elle tourne
sur l'appareil, sans réseau. Elle tolère un ordre des traits faux ; un nombre de
traits très éloigné ou une écriture cursive la dégradent.

## Note A à D (proposition)

| Note | Condition |
|---|---|
| A | Tous les traits, dans l'ordre et le bon sens ; forme et proportions dans la tolérance fine. |
| B | Ordre et sens corrects ; défauts légers de forme, de longueur ou de placement. |
| C | Caractère reconnaissable, avec une erreur d'ordre ou de sens, ou des défauts marqués. |
| D | Trait manquant ou en trop, ou caractère non reconnaissable. |

Les seuils sont à calibrer sur un corpus de tracés réels (doigt et stylet,
adultes et enfants). Pour un profil enfant, la tolérance de forme est plus large.

Effet sur la progression, à confirmer dans l'ADR : un tracé avec guide ne compte
jamais. Sans guide, la note minimale pour compter est un réglage du parcours,
prérempli par l'orientation d'apprentissage (B si l'écriture est l'objectif, C
sinon).

## Décisions prises le 2026-12-26

1. **Où tourne l'évaluateur.** La règle du projet veut que le serveur fasse
   autorité et que la réponse ne soit pas envoyée avant la tentative.
   Décision : côté serveur, tant que cela n'ajoute pas trop de délai ; sinon
   côté client. Le budget proposé est de 100 ms en médiane et 250 ms au 95e
   centile entre la fin d'un trait et son retour. En entraînement, chaque
   trait est envoyé et corrigé aussitôt. En tracé sans guide qui compte, le
   caractère entier est envoyé, puis le serveur renvoie la note, les défauts et
   le modèle. Une copie côté navigateur ne sera écrite que si le délai mesuré
   rend l'entraînement désagréable.
2. **Tracé hors connexion.** Avec un évaluateur côté serveur, le tracé n'est pas
   disponible hors connexion dans la première version.
3. **Spec.** L'amendement 0.2 fait entrer le tracé et la reconnaissance libre
   dans le périmètre, cette dernière pour la recherche dans la bibliothèque
   uniquement.

## État au 2026-12-26

Écrit et testé :

- l'évaluateur côté serveur, en mode trait par trait et en mode caractère entier,
  avec les huit défauts et la note de A à D
  (`custom_components/locklearn/core/drawing.py`) ;
- la conversion des tracés KanjiVG en modèles de traits
  (`datasets/tools/stroke_models.py`) ;
- la surface de dessin, son guide et l'affichage des défauts
  (`frontend/src/draw-surface.ts`) ;
- la reconnaissance libre pour la recherche (`frontend/src/draw-recognizer.ts`) ;
- une page d'essai pour dessiner au doigt, au stylet ou à la souris, décrite
  dans `DEVELOPMENT.md`.

Pas encore fait : le branchement dans l'application. Il attend la publication
signée des données de tracé (lot UX-R.7) et les écrans du lot UX-R.8.

### Premières mesures

Elles ont été prises sur la machine de développement, avec des tracés simulés
par programme. Elles ne remplacent pas des tracés faits par des personnes.

| Mesure | Résultat |
|---|---|
| Conversion de KanjiVG `r20260714` | 6 589 caractères convertis sans échec en 6 secondes |
| Kana et kanji d'usage courant | Tous présents dans KanjiVG |
| Taille des modèles pour 2 311 caractères | 1,7 Mo, 0,5 Mo une fois compressés |
| Calcul de l'évaluateur | Moins de 0,5 ms par trait et environ 1 ms par caractère |
| Pire cas accepté : 64 traits de 2 048 points contre un modèle de 64 traits | 0,2 à 0,4 seconde |
| Aller-retour par la page d'essai, sur la même machine | 4 à 14 ms |
| Tracé recopié sur le modèle, avec tremblement | Note A pour les 21 caractères d'essai |
| Mauvais caractère tracé à la place du bon | Note D pour les 420 paires essayées |
| Recherche parmi 2 311 caractères, sur 1 156 tracés déformés de cinq façons | Bon caractère en tête dans 97 à 99,6 % des cas, dans les cinq premiers dans au moins 99,7 % |
| Durée d'une recherche | Environ 14 ms |

Le calcul côté serveur est négligeable pour un vrai caractère. Le délai ressenti
dépendra donc du réseau entre l'appareil et Home Assistant, qui n'a pas été
mesuré. Le pire cas ne peut venir que d'un envoi volontairement abusif : au
branchement, le calcul devra tourner hors de la boucle principale de Home
Assistant et le nombre d'appels par connexion devra être limité.

### Relecture indépendante

Une relecture du code par un second agent, avant fusion, a trouvé trois défauts
confirmés, corrigés avec leurs tests de non-régression :

- un nombre entier démesuré dans un tracé faisait planter l'évaluateur au lieu
  d'être refusé proprement ;
- un trait tracé en double pouvait passer inaperçu quand un autre trait en
  regroupait deux, et la note restait C au lieu de D ;
- un simple point posé à la place d'un caractère d'un seul trait obtenait C au
  lieu de D.

Elle a aussi conduit à durcir quatre points : un trait parasite ne change plus
l'appariement des autres traits ; le stylet reprend la main quand la paume s'est
posée avant lui ; la surface continue de fonctionner après avoir été déplacée
dans la page ; le convertisseur refuse un tracé qui ne commence pas par un
déplacement.

Une seconde relecture, portant sur ces corrections, a trouvé une régression
introduite par l'une d'elles : en mode guidé, un tracé fidèle mais décalé en
bloc passait de B à D, parce que les traits étaient appariés à leurs voisins.
La règle d'appariement a été reprise : le plus de traits possible sont appariés
dans la limite de distance, puis la distance totale la plus faible l'emporte.
Vérifié sur 37 000 tracés décalés des caractères d'essai et sur 34 kanji
courants lus dans KanjiVG : les notes sont redevenues celles d'avant, et un
trait parasite ne change toujours pas l'appariement des autres.

### Premier réglage sur un vrai tracé

Le 26 décembre 2026, le mainteneur a essayé la page d'essai et jugé la notation
trop indulgente : un 本 recopié sur le guide, avec un troisième trait trop
vertical et un quatrième trait parti trop à gauche, obtenait A sans aucun défaut
signalé.

Mesures de ce tracé : les traits 3 et 4 s'écartaient du modèle de 6 à 7 % du côté
de la case en moyenne, soit environ deux largeurs du trait fantôme. Aucun seuil
n'était franchi, car la tolérance fine valait 7 % pour la position et 4 % pour
la forme.

Les tolérances fines, qui séparent A de B, ont été resserrées :

| Tolérance fine | Avant | Après |
|---|---|---|
| Position d'un trait | 7 % du côté de la case | 4,5 % |
| Forme d'un trait | 4 % | 2,5 % |
| Rapport de longueur | 1,3 | 1,2 |

Le profil enfant reste 1,4 fois plus large. Les tolérances larges, qui séparent
B de C et décident du refus d'un trait en mode pas à pas, n'ont pas changé.

Effet, mesuré sur des tracés simulés des 21 caractères d'essai, profil standard :

| Soin du tracé simulé | Note A avant | Note A après |
|---|---|---|
| Traits décalés d'au plus 3 % | 100 % | 99 % |
| Traits décalés d'au plus 5 % | 99 % | 71 % |
| Traits décalés d'au plus 8 % | 64 % | 18 % |
| Traits décalés d'au plus 12 % | 19 % | 4 % |

Le tracé du mainteneur obtient maintenant B, avec des remarques sur les traits 3
et 4.

Décision du mainteneur, le 26 décembre 2026, après un nouvel essai : ce réglage
est conservé. Les tolérances larges ne sont pas modifiées : un trait doit
s'écarter de 15 % du côté de la case pour compter comme un défaut marqué. Ce
point pourra être revu lors de l'essai au doigt et au stylet, avec des adultes
et des enfants, qui reste à faire avant qu'un tracé puisse compter.

### Reste à vérifier avec de vrais tracés

- Les défauts annoncés sont-ils les bons pour des tracés faits au doigt et au
  stylet, par des adultes et des enfants ? Les seuils sont provisoires.
- Le délai par trait sur l'hôte Home Assistant réel, à comparer au budget de
  100 ms en médiane et 250 ms au 95e centile.
- Le taux de réussite de la recherche sur des tracés réels.
- Le message donné pour un simple point posé à la place d'un trait : il est
  refusé, mais annoncé « mauvais ordre » quand il tombe près d'un petit trait
  du modèle, et « trop court » sinon.

Un tracé ne doit pas compter pour la progression avant ces vérifications.

## Sources consultées

- Hanzi Writer : <https://github.com/chanind/hanzi-writer>,
  <https://hanziwriter.org/docs.html>
- Données japonaises pour Hanzi Writer :
  <https://github.com/chanind/hanzi-writer-data-jp>,
  <https://www.npmjs.com/package/@k1low/hanzi-writer-data-jp>
- KanjiCanvas : <https://github.com/asdfjkl/kanjicanvas>
- Tecack : <https://github.com/ublib/tecack>
- kanjidraw : <https://github.com/obfusk/kanjidraw>
- KanjiVG : <https://github.com/KanjiVG/kanjivg>
