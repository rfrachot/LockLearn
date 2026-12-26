# 4. Propositions graphiques

Trois directions, produites le 2026-12-26 par Claude Opus 5.6 à partir du même
cahier des charges. Chaque fichier s'ouvre dans un navigateur, sans connexion,
et contient les mêmes écrans : accueil, apprendre, quiz corrigé, dessin,
progression, accueil enfant, grand écran, et le système (couleurs, typographie,
composants). Un bouton bascule entre clair et sombre.

| | A. Cahier d'encre | B. Touche ! | C. Veilleuse |
|---|---|---|---|
| Fichier | `proposals/a-encre-papier.html` | `proposals/b-vif-ludique.html` | `proposals/c-nuit-focus.html` |
| Idée | La case du cahier d'écriture japonais : elle se remplit d'encre quand la carte est retenue. | Tout ce qui se presse est une touche épaisse ; une couleur par activité. | Une seule chose éclairée par écran : ce qu'il faut faire maintenant. |
| Ambiance | Calme, soignée, papier et encre, un seul rouge | Vive, colorée, tactile, proche du jeu | Sombre d'abord, lumineuse, feutrée |
| Navigation grand écran | Marge à gauche | Barre en haut | Barre en haut |
| Polices prévues (licence ouverte) | Shippori Mincho, Zen Kaku Gothic New, Klee One | M PLUS Rounded 1c, Klee One | Figtree, Zen Kaku Gothic New, Klee One |
| Point fort | Identité la plus personnelle ; le dessin et la progression partagent la même image | La plus engageante au premier regard, très lisible pour un enfant | La plus « application moderne », confortable le soir |
| Risque | Plus sobre : la motivation repose sur la qualité, pas sur la couleur | Grands aplats saturés : peut lasser un adulte au quotidien | La plus proche de ce qui existe ailleurs ; halos coûteux sur de vieilles tablettes |

## Limites communes

- Maquettes statiques : on ne peut pas dessiner, les données sont fictives.
- Rendu fait avec des polices de repli. Les polices prévues ne sont pas
  installées : graisses et largeurs changeront. Leurs licences et leur
  couverture des accents français restent à vérifier à la source.
- Les tracés du caractère dessiné sont approximatifs et faits à la main ; aucune
  donnée KanjiVG n'est incluse.
- Vérifié pour chaque fichier : aucune requête externe, aucune erreur dans la
  console, pas de débordement des cadres. Les contrastes annoncés par les
  auteurs n'ont pas été remesurés par un outil indépendant.
- C utilise `light-dark()` et `:has()`, qui demandent un navigateur récent.
- États non dessinés : fin de session, « rien à revoir », examen, gestion.

## Recommandation

**A, « Cahier d'encre », comme base.** C'est la seule dont l'idée relie la
nouveauté demandée (le dessin) au cœur du produit (ce qui est retenu) : la même
case sert à tracer et à montrer la progression. Elle donne à LockLearn une
identité qui ne ressemble ni à Home Assistant ni à KanjiNoMichi.

À reprendre des deux autres :

- de B, le retour tactile des boutons de réponse et l'accueil enfant plus direct ;
- de C, le principe « une seule chose mise en avant par écran » pendant une session.

Ce choix reste une affaire de goût : il revient au mainteneur.
