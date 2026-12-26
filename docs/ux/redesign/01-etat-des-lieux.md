# 1. État des lieux de l'interface (beta.4)

Captures prises le 2026-12-26 sur le harnais de test du frontend, pas sur une
instance Home Assistant réelle. Les six plus parlantes sont dans `current/`.

## Ce que l'on voit

| Écran | Constat |
|---|---|
| Accueil | Deux cartes de chiffres par parcours. Aucun bouton « commencer » : il faut deviner qu'il faut aller dans Learn ou Quiz. |
| Navigation | Dix onglets texte au même niveau. Sur mobile, ils occupent la moitié du premier écran avant tout contenu. |
| Learn (mobile) | Le bouton principal est suivi de quatre paragraphes d'explication et de trois boutons secondaires de même poids visuel. |
| Stats | Sept blocs de chiffres empilés, chacun avec son paragraphe de définition. Aucun graphique, aucune hiérarchie. |
| Tracks, Settings | Longs formulaires. Sur mobile, la page Tracks fait plusieurs écrans de haut. |
| Ensemble | Pas d'identité : gris, blanc, un bleu par défaut. Le japonais, qui est le sujet, n'est jamais mis en valeur. |

## D'où vient ce rendu

Ce n'est pas Home Assistant qui impose ce rendu. Le panneau n'utilise aucun
composant graphique de HA. Il se contente de reprendre onze variables de thème de
HA (`--primary-color`, `--card-background-color`, etc.) et n'a pas de système de
design à lui : ni palette, ni échelle typographique, ni composants partagés.

Les vraies contraintes du mode d'intégration actuel sont ailleurs :

- le panneau vit dans la page de HA : la barre latérale de HA reste présente sur
  grand écran, et il ne peut pas définir sa propre politique de sécurité (CSP) ;
- il ne peut pas s'installer comme une application à part (icône, plein écran) ;
- aucune ressource ne peut venir d'un CDN : les polices doivent être embarquées,
  et le budget du bundle est de 500 Kio compressés (318 Ko bruts aujourd'hui).

Le point 3 de l'étude (`03-integration.md`) traite ces contraintes.

## Ce qui est solide et doit être conservé

- Le moteur : SRS, sessions persistantes, examens, statistiques honnêtes, ACL.
- La frontière technique : tout passe par les commandes WebSocket de HA.
- Les garde-fous pédagogiques : une réponse déjà visible ne fait jamais
  progresser une carte ; une exposition n'est jamais comptée comme une réussite.
- Les textes FR/EN, l'accessibilité clavier et les tests de bout en bout.

La refonte change la présentation et ajoute des fonctions. Elle ne remet pas en
cause ces fondations.
