# 3. Mode d'intégration dans Home Assistant

## Aujourd'hui

LockLearn enregistre un panneau personnalisé (`panel_custom`, sans iframe) : un
fichier JavaScript servi par HA, affiché dans la page de HA, avec une entrée dans
la barre latérale. Voir `docs/adr/ADR-0007-hacs-panel-serving-and-assets.md`.

## Options

| | A. Panneau, design propre | B. Application autonome | C. Les deux |
|---|---|---|---|
| Principe | On garde le panneau ; LockLearn y applique son propre système de design. | Page servie par l'intégration à sa propre adresse, installable sur téléphone (PWA). | Une seule application, deux portes d'entrée. |
| Apparence libre | Oui, dans la zone du panneau | Oui, tout l'écran | Oui |
| Barre latérale de HA | Reste visible sur grand écran | Absente | Selon la porte d'entrée |
| Icône et plein écran | Non | Oui | Oui |
| Accès depuis l'appli HA du téléphone | Oui | À vérifier | Oui, par le panneau |
| Connexion | Celle de HA, rien à faire | À construire (connexion HA, jeton stocké dans le navigateur) | Les deux |
| Risque | Faible | Moyen : sécurité, cache, mises à jour | Moyen, mais étalé |

Écartées : une application native (hors périmètre, spec §131) et le seul
passage en iframe (`embed_iframe`), qui isole le style mais garde le cadre de HA.

## Recommandation

**Option C, en deux temps.**

1. Refaire le design dans le panneau. C'est là que se trouve l'essentiel du
   gain visuel, et rien ne change côté sécurité ni installation.
2. En parallèle, mener un essai technique de l'application autonome sur
   l'instance de test, puis décider par un ADR.

Le projet impose cet ordre : aucune hypothèse sur Home Assistant ne devient une
décision d'architecture sans essai réel (`MASTER_PLAN.md`, règles).

## Ce que l'essai doit prouver

Ces points viennent de la connaissance générale de HA. Aucun n'a été vérifié
dans cette étude.

- L'intégration peut servir une page à sa propre adresse, et cette page peut se
  connecter à HA avec le compte de l'utilisateur, sans mot de passe propre.
- Le jeton de connexion conservé par le navigateur est protégé de façon
  acceptable ; une revue de sécurité est requise.
- L'installation en PWA fonctionne sur Android et sur iPad, en accès local et
  distant.
- Une mise à jour de l'intégration ne laisse pas une ancienne version en cache.
- Le backend reste seul juge des droits : rien ne change dans les ACL.

## Conséquences communes aux trois options

- **Polices.** Elles doivent être embarquées et sous licence ouverte. Une police
  japonaise complète pèse plusieurs mégaoctets : il faudra n'embarquer qu'un
  sous-ensemble (kana et kanji enseignés) ou s'appuyer sur les polices japonaises
  du système pour le texte courant. Le budget actuel du bundle est de 500 Kio
  compressés ; il devra être revu explicitement.
- **Thème.** LockLearn cesse de dépendre des couleurs du thème HA et gère
  lui-même le clair et le sombre.
- **Hors connexion.** Les réponses sont validées par le serveur. Un vrai mode
  hors connexion demanderait une file d'attente et des règles de conflit : à
  traiter après la 1.0.

## Décision : option C, avec un seul moteur

Il ne s'agit pas de deux applications. Il y a un seul backend (l'intégration) et
un seul code d'interface. Seule change la « porte d'entrée », c'est-à-dire la
façon d'obtenir la connexion à Home Assistant :

- dans le panneau, HA fournit la connexion déjà ouverte ;
- dans l'application autonome, un petit module de connexion l'établit lui-même.

Tout le reste (écrans, thèmes, logique, commandes) est strictement commun. Le
surcoût d'entretien se limite au module de connexion, à la gestion du cache de
l'application installée et à une série de tests supplémentaire.

L'essai technique décrit plus haut reste obligatoire avant de s'engager.

## Vérification du 2026-12-26

La chaîne complète a été exécutée sur le banc de test du projet (Home Assistant
2026.9.3, intégration LockLearn chargée, vraies requêtes HTTP et WebSocket) par
un test temporaire, non conservé dans le dépôt. Les six étapes ont réussi :

1. un fichier livré par l'intégration est accessible avant toute connexion ;
2. HA accepte une page de l'intégration comme adresse de retour après connexion,
   et refuse une adresse d'un autre site ;
3. la connexion standard de HA délivre un jeton d'accès (30 minutes) et un jeton
   de renouvellement ;
4. sans jeton valide, l'API WebSocket refuse la connexion ;
5. avec le jeton, la commande `locklearn/bootstrap` répond comme dans le panneau ;
6. le jeton de renouvellement redonne un accès sans nouvelle connexion.

**Conclusion : c'est possible, avec le même moteur.** L'application autonome
utilise exactement les mêmes commandes que le panneau, et le backend garde le
contrôle des droits.

Un point technique relevé : les fichiers de l'intégration sont aujourd'hui servis
avec un cache de 31 jours. La page d'entrée et le service de mise en cache de
l'application installée devront être servis sans ce cache, sinon une mise à jour
ne serait pas vue.

**Non vérifié**, à faire sur l'instance réelle et sur des appareils :
l'installation sur Android et iPad, l'accès à distance, le comportement dans
l'application mobile de Home Assistant, et la revue de sécurité du stockage du
jeton dans le navigateur.
