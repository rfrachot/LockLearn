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

## Essai sur l'instance réelle (UX-R.9)

Le code d'essai existe depuis le 2026-12-27 : page d'entrée
`/locklearn_app/`, connexion, installation et mise à jour. Il est testé sur un faux
Home Assistant. Les points ci-dessous demandent l'instance réelle et des appareils.
**Si l'un des points 1 à 6 échoue, le lot s'arrête et le mainteneur décide.**

Préparation : une sauvegarde de Home Assistant, version 2026.6 ou plus récente, le
dossier `custom_components/locklearn` de la branche copié à la place de l'ancien,
puis un redémarrage. L'installation sur téléphone demande une adresse en
`https://` : sur une adresse `http://`, l'application s'ouvre mais ne s'installe pas
sur Android et n'a pas de cache.

| # | Appareil | À faire | Attendu |
|---|---|---|---|
| 1 | Ordinateur | Ouvrir `/locklearn_app/`, se connecter sans cocher la case, puis recharger | L'accueil s'affiche ; après rechargement, la connexion est redemandée |
| 2 | Ordinateur | Cocher « Rester connecté », se connecter, recharger, puis « Gérer » et « Se déconnecter » | L'accueil revient sans mot de passe ; après déconnexion, la session a disparu du profil Home Assistant |
| 3 | Android, Chrome, https | Installer l'application, l'ouvrir par son icône, se connecter | Plein écran, sans barre d'adresse, même après la connexion |
| 4 | iPad, Safari, https | « Sur l'écran d'accueil », ouvrir par l'icône, se connecter, fermer, rouvrir | Plein écran ; la connexion revient bien dans l'application et est conservée |
| 5 | Téléphone, hors de la maison | Ouvrir l'application par l'accès à distance et répondre à une carte | Même comportement qu'à la maison |
| 6 | Téléphone | Laisser l'application en veille 10 minutes, revenir, répondre à une carte | La réponse passe, sans rechargement |
| 7 | Application mobile Home Assistant | Ouvrir LockLearn par le menu | Le panneau fonctionne comme avant |
| 8 | Ordinateur | Après la première connexion, outils du navigateur, « Cache Storage » | Aucune adresse contenant `?code=` |

Résultats :

- 2026-12-27, instance réelle (Home Assistant 2026.12.2), par le navigateur de test,
  en `https://` à travers Cloudflare et sans se connecter : la page s'ouvre, le cache
  est créé, Chrome ne signale aucun obstacle à l'installation et la page de connexion
  de Home Assistant accepte l'adresse. Défaut trouvé et corrigé : Cloudflare gardait
  `sw.js` en cache 4 heures ; l'adresse n'a plus d'extension.
- 2026-12-27, même instance, essais du mainteneur : points 1, 2 et 7 réussis.
- 2026-12-27, version `185534e` : le mainteneur déclare les points 3, 4, 5, 6 et 8
  bons, sans détail par appareil. Tous les points sont donc validés.
