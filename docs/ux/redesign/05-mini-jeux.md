# 5. Mini-jeux : propositions

Propositions du 2026-12-26, préparées avec l'aide de l'IA. Les idées viennent de
la connaissance générale des jeux d'apprentissage et de deux jeux japonais
traditionnels ; aucune recherche en ligne n'a été faite. Exemple d'interface :
`proposals/c-jeux.html`.

L'exemple d'interface a été produit par Claude Opus 5.6 dans le style
« Veilleuse ». Il montre le hub, cinq jeux en cours de partie, la fin de partie,
le conseil de pause, la limite d'un profil enfant et Karuta sur grand écran. Il
est statique : rien n'y est jouable. Les conseils sur les kana qu'il affiche ont
été relus, mais restent à valider par une personne qui connaît le japonais.

## Ce qu'un jeu doit respecter

- **Plaisant d'abord** : une règle comprise en dix secondes, une partie qu'on a
  envie de relancer.
- **On apprend quand même** : chaque jeu fait retrouver une information de
  mémoire, et chaque erreur est expliquée par un contraste, pas seulement notée.
- **Sans fin** : aucune limite au nombre ni à la durée des parties.
- **Entraînement seulement** : un jeu ne modifie jamais le calendrier de
  révision. En fin de partie, il propose de revoir « pour de vrai » les cartes
  ratées ; cette révision-là compte.
- **Cartes déjà vues** : un jeu n'utilise que ce que le profil a déjà appris.
- **Deux rythmes** : « Tempo » (chrono, vies) et « Tranquille » (ni l'un ni
  l'autre), pour que la vitesse ne soit jamais obligatoire.
- **Seul le record personnel** est affiché. Pas de classement, pas de monnaie.

## Les huit jeux proposés

| Jeu | Principe | Ce qu'il entraîne | Rythme | Données nécessaires |
|---|---|---|---|---|
| **Karuta** | Une carte est appelée, il faut l'attraper sur le tapis | Reconnaître vite les kana, puis les mots | Vif | Déjà disponibles |
| **Jumeaux** | Deux signes qui se ressemblent, un seul est le bon | Ne plus confondre (シ/ツ, ね/れ, 待/持) | Vif | Déjà disponibles |
| **Shiritori** | Trouver un mot qui commence par la fin du précédent | Lire les kana, retrouver son vocabulaire | Posé | Déjà disponibles, mais il faut plus de mots |
| **Mots mêlés** | Retrouver ses mots dans une grille de kana | Lire, reconnaître la forme des mots | Calme | Déjà disponibles |
| **Frappe** | Des mots arrivent, on tape leur lecture | Produire la lecture, pas seulement la reconnaître | Vif | Déjà disponibles |
| **Trait de lumière** | Le kanji s'écrit trait par trait, on le devine au plus tôt | Ordre des traits, forme des kanji | Posé | Tracés (lot UX-R.7) |
| **Atelier** | Assembler un kanji à partir de ses morceaux (日 + 月 = 明) | Structure et logique des kanji | Calme | Composants (lot UX-R.7) |
| **Calligraphe** | Tracer de mémoire le signe demandé | Écrire | Calme | Moteur de dessin (lot UX-R.8) |

### Pourquoi ces jeux

- **Karuta** et **Shiritori** sont de vrais jeux japonais, pratiqués par les
  enfants au Japon. Ils donnent à LockLearn une couleur que ni Home Assistant
  ni les applications concurrentes n'ont.
- **Jumeaux** est le plus utile : il s'appuie sur les confusions réelles du
  profil, que LockLearn enregistre déjà, et sur les groupes de signes proches
  prévus dans les contenus. Comparer deux signes côte à côte est un des moyens
  les plus sûrs d'arrêter de les confondre.
- **Atelier** est celui qui apprend le plus sur les kanji : comprendre qu'un
  kanji est fait de morceaux qui ont un sens aide à le retenir.
- **Frappe** est le seul où l'on produit la réponse au lieu de la choisir.
- **Mots mêlés** et **Calligraphe** offrent un moment calme, sans chrono.

### Comment une partie continue sans fin

- Karuta : quand le tapis est vide, on redistribue, un peu plus vite.
- Jumeaux : les paires ratées reviennent, de nouvelles paires s'ajoutent.
- Shiritori : la chaîne continue tant qu'un mot connu convient.
- Les jeux calmes génèrent une nouvelle grille ou un nouveau signe.

En mode Tempo, une partie s'arrête quand les trois « lumières » sont perdues ; on
relance aussitôt. En mode Tranquille, seul le joueur décide d'arrêter.

## Ordre recommandé

1. **Karuta, Jumeaux, Shiritori** : jouables avec les contenus actuels, trois
   ambiances différentes.
2. **Mots mêlés, Frappe**.
3. **Trait de lumière, Atelier, Calligraphe**, quand les tracés et le dessin
   existent.

## Idées écartées

| Idée | Raison |
|---|---|
| Compter les traits | Amusant, mais on n'en retire presque rien |
| Vrai ou faux pur | Une chance sur deux au hasard ; Jumeaux fait mieux le même travail |
| Jeu de rythme | Demande du son, que LockLearn ne gère pas encore |
| Classement entre membres du foyer | Exclu par la spec et par les décisions du mainteneur |

## Selon le profil

- Le questionnaire d'orientation indique aussi le goût pour le jeu : vif ou
  calme, beaucoup ou peu. L'accueil met en avant les jeux qui correspondent.
- Le hub propose le jeu le plus utile du moment (« tu confonds souvent シ et ツ »).
- Profil enfant : cibles plus grandes, mode Tranquille par défaut, et la limite
  de temps éventuelle fixée par le propriétaire du profil.

## Limites et décisions

- **Contenu actuel.** Le pack fourni contient les kana et vingt mots, sans kanji
  isolés. Les jeux de kana sont jouables tout de suite ; Shiritori et les jeux
  de kanji prendront leur intérêt avec plus de contenu. **Décidé le
  2026-12-26 :** le contenu sera fortement étoffé, voir
  [7. Contenu](07-contenu.md).
- **Place dans la navigation.** La barre est limitée à cinq entrées. **Décidé le
  2026-12-26 :** « Jouer » remplace « Dessiner », et le tracé se retrouve dans
  Apprendre, Réviser et Jouer.
- **Duel sur la même tablette.** Karuta se prête bien à deux joueurs face à
  face. **Décidé le 2026-12-26 :** le duel sur un seul appareil est retenu. Il
  n'utilise pas le réseau ; la spec, qui exclut le multijoueur en temps réel,
  doit le préciser.
- **Message de pause.** Le texte proposé dit qu'on retient moins bien après une
  longue séance. C'est une formulation prudente d'un effet connu, pas un chiffre
  mesuré par LockLearn ; le seuil par défaut reste à choisir.
