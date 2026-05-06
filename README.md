# CC2 - Gestion de parties de jeux de société

## Membres du groupe 22

- Touak Rayane
- Fetmouche Elyes
- Hacini Kamilia
- Chibane Sarah

## Question 1

### Propriétés de l'entité Partie

| Nom de la propriété | Type | Description |
|---|---|---|
| `dateDebut` | `DateTime` | Date et heure de début de la partie |
| `ville` | `string` | Ville où se déroule la partie |
| `nomLieu` | `string` | Nom du lieu précis (ex: salle, café...) |
| `jeu` | `Jeu` | Référence au jeu joué (relation ManyToOne) |
| `nbJoueurs` | `int` | Nombre de joueurs ayant participé |
| `duree` | `int` | Durée effective de la partie en minutes |
| `commentaire` | `string` | Commentaire textuel sur la partie |

> Le lieu est représenté par deux propriétés : `ville` (string) et `nomLieu` (string).

### Commandes utilisées

Aucune commande Symfony ou Angular pour cette question.

## Question 2

### Points d'entrée de l'API

| Ressource | Endpoint |
|---|---|
| Jeux | `/api/jeus` |
| Parties | `/api/parties` |

### Commandes Symfony utilisées

```bash
/tmp/composer install
php bin/console cache:clear
php bin/console make:entity Jeu
php bin/console make:entity Partie
php bin/console make:migration
php bin/console doctrine:migrations:migrate
php -S 0.0.0.0:8000 -t public/
```

## Question 3

### Fixtures

10 jeux réels ajoutés avec une répartition non équilibrée de 50 parties.

### Commandes Symfony utilisées

```bash
php bin/console doctrine:fixtures:load
```

## Question 4

### Composant About

Composant standalone avec l'URL `/about` affichant la description de l'application et les concepteurs.

### Commandes Angular utilisées

```bash
ng generate component about --standalone
ng serve --host 0.0.0.0
```

## Question 5

### Services Angular

Deux services créés pour communiquer avec le backend :
- `JeuService` : gestion des jeux (`/api/jeus`)
- `PartieService` : gestion des parties (`/api/parties`)

### Commandes Angular utilisées

```bash
ng generate service services/jeu
ng generate service services/partie
```

## Question 6

### Composants Angular pour la gestion des jeux

Trois composants standalone créés :
- `JeuxListComponent` : affiche la liste de tous les jeux avec les actions Voir, Modifier, Supprimer (`/jeux`)
- `JeuDetailComponent` : affiche le détail d'un jeu spécifique (`/jeux/:id`)
- `JeuFormComponent` : formulaire pour ajouter ou modifier un jeu (`/jeux/new` et `/jeux/:id/edit`)

### Commandes Angular utilisées

```bash
ng generate component jeux/jeux-list --standalone
ng generate component jeux/jeu-detail --standalone
ng generate component jeux/jeu-form --standalone
```

## Question 7

### Composants Angular pour la gestion des parties

Trois composants standalone créés :
- `PartiesListComponent` : affiche la liste de toutes les parties avec les actions Voir, Modifier, Supprimer (`/parties`)
- `PartieDetailComponent` : affiche le détail d'une partie spécifique (`/parties/:id`)
- `PartieFormComponent` : formulaire pour ajouter ou modifier une partie (`/parties/new` et `/parties/:id/edit`)

### Commandes Angular utilisées

```bash
ng generate component parties/parties-list --standalone
ng generate component parties/partie-detail --standalone
ng generate component parties/partie-form --standalone
```

## Question 8

### Barre de navigation et Material Design

Ajout d'une barre de navigation avec Angular Material (`mat-toolbar`, `mat-button`) contenant les liens vers :
- `/jeux` : liste des jeux
- `/parties` : liste des parties
- `/about` : à propos

### Commandes Angular utilisées

```bash
ng add @angular/material
ng generate component navbar --standalone
```

## Question 9

### Système d'authentification JWT

Mise en place d'un système d'authentification complet :
- Inscription avec choix du rôle (`ROLE_USER` ou `ROLE_ADMIN`)
- Connexion avec génération d'un token JWT
- Déconnexion avec suppression du token
- Affichage de l'email de l'utilisateur connecté dans la navbar
- Intercepteur HTTP pour envoyer automatiquement le token JWT dans chaque requête

### Commandes Symfony utilisées

```bash
php bin/console make:user
/tmp/composer require lexik/jwt-authentication-bundle
php bin/console lexik:jwt:generate-keypair
php bin/console make:migration
php bin/console doctrine:migrations:migrate
```

### Commandes Angular utilisées

```bash
ng generate service services/auth
ng generate component auth/login --standalone
ng generate component auth/register --standalone
```

## Question 10

### Gestion des droits d'accès

Mise en place d’un contrôle d’accès selon l’état de connexion et le rôle de l’utilisateur.

- Utilisateur non connecté :
  - Peut consulter les jeux
  - Ne peut pas accéder aux parties

- Utilisateur connecté :
  - Peut consulter, ajouter, modifier et supprimer uniquement les parties dont il est propriétaire
  - Ne peut pas ajouter, modifier ou supprimer les jeux

- Administrateur :
  - Peut ajouter, modifier et supprimer les jeux

### Implémentation

- Backend :
  - Ajout d’un propriétaire à l’entité Partie
  - Sécurisation des opérations API Platform avec ROLE_USER, ROLE_ADMIN et le propriétaire de la partie
  - Autorisation de consultation des jeux sans connexion

- Frontend :
  - Ajout de méthodes dans AuthService pour connaître l’état de connexion et le rôle administrateur
  - Affichage du lien vers les parties uniquement pour les utilisateurs connectés
  - Affichage des boutons d’ajout, modification et suppression des jeux uniquement pour les administrateurs

### Commandes utilisées

```bash
mkdir -p frontend/src/app/guards
php bin/console make:migration
php bin/console doctrine:migrations:migrate
php bin/console doctrine:fixtures:load --no-interaction
```

## Question 11

### Extension proposée : Observatoire ludique cartographique

Pour la question 11, nous avons choisi de concevoir une extension intitulée **Observatoire ludique cartographique**.

L’objectif de cette extension est de transformer l’application en un outil d’analyse des parties de jeux de société. Jusqu’à la question 10, l’application permet principalement de gérer des jeux, d’enregistrer des parties, de gérer l’authentification et de contrôler les droits d’accès selon les rôles.

Avec cette extension, l’application ne se limite plus seulement à stocker et afficher des données. Elle permet aussi de les exploiter afin de mieux comprendre les habitudes de jeu du groupe.

L’extension ajoute une nouvelle page côté frontend :

```text
/statistiques
```

Cette page a pour objectif de regrouper :
- des statistiques générales sur les jeux et les parties ;
- des classements automatiques ;
- une synthèse automatique des habitudes de jeu ;
- une carte interactive permettant de visualiser géographiquement les lieux où les parties ont été jouées.

### Objectifs de l’extension

Cette extension doit permettre de répondre automatiquement à plusieurs questions à partir des données déjà enregistrées dans l’application :

- Combien de jeux sont disponibles dans la ludothèque ?
- Combien de parties ont été enregistrées ?
- Quelle est la durée moyenne des parties ?
- Combien de joueurs participent en moyenne à une partie ?
- Quel est le jeu le plus joué ?
- Quelle est la ville la plus active ?
- Quel est le lieu le plus fréquent ?
- Quelles sont les villes où le groupe joue le plus ?
- Quels sont les lieux les plus utilisés ?
- Où se situent géographiquement les lieux de parties ?

L’extension permet donc d’obtenir une vision globale des pratiques de jeu du groupe.

### Données utilisées

L’extension repose uniquement sur les données déjà présentes dans l’application. Elle ne nécessite pas de modification de l’entité `Partie` ni de l’entité `Jeu`.

Elle utilise principalement l’entité `Partie`.

| Propriété | Utilisation dans l’extension |
|---|---|
| `dateDebut` | Permet d’identifier la date de la partie |
| `ville` | Permet d’analyser les villes les plus actives et de placer les marqueurs sur la carte |
| `nomLieu` | Permet d’analyser les lieux les plus fréquents |
| `jeu` | Permet de déterminer les jeux les plus joués |
| `nbJoueurs` | Permet de calculer le nombre moyen de joueurs |
| `duree` | Permet de calculer la durée moyenne des parties |
| `commentaire` | Peut être utilisé pour enrichir l’analyse des parties |

Elle utilise également l’entité `Jeu`.

| Propriété | Utilisation dans l’extension |
|---|---|
| `nom` | Permet d’afficher le nom du jeu dans les classements |
| `mecanique` | Permet d’identifier les mécaniques les plus représentées |
| `dureeMin` / `dureeMax` | Peuvent être comparées avec la durée réelle des parties |
| `nbJoueursMin` / `nbJoueursMax` | Peuvent être comparés avec le nombre réel de joueurs |

Les données seront récupérées côté Angular grâce aux services déjà existants :
- `JeuService`
- `PartieService`

### Statistiques générales prévues

La page d’observatoire affichera plusieurs cartes statistiques.

Les indicateurs prévus sont les suivants :

| Statistique | Description |
|---|---|
| Nombre total de jeux | Nombre de jeux enregistrés dans la ludothèque |
| Nombre total de parties | Nombre de parties enregistrées |
| Durée moyenne | Moyenne des durées réelles des parties |
| Nombre moyen de joueurs | Moyenne du nombre de joueurs par partie |
| Jeu le plus joué | Jeu associé au plus grand nombre de parties |
| Ville la plus active | Ville dans laquelle le plus de parties ont été jouées |
| Lieu le plus fréquent | Lieu précis le plus utilisé |
| Mécanique principale | Mécanique la plus représentée dans les jeux |

Ces statistiques permettent d’avoir une vue rapide de l’activité globale de l’application.

### Classements prévus

L’extension proposera également des classements automatiques.

Les classements prévus sont :
- top 5 des jeux les plus joués ;
- top 5 des villes les plus actives ;
- top 5 des lieux les plus fréquents.

Exemple de classement attendu :

```text
Top jeux :
1. Catan — 12 parties
2. Azul — 8 parties
3. Dixit — 6 parties
```

Ces classements permettent de visualiser rapidement les éléments les plus importants de l’historique des parties.

### Carte interactive des lieux de parties

Une partie importante de l’extension est l’ajout d’une vraie carte interactive.

Cette carte permettra d’afficher les lieux de parties à partir des champs déjà présents dans l’entité `Partie` :
- `ville`
- `nomLieu`

Exemple :

```text
Ville : Orléans
Nom du lieu : Café des jeux
```

L’objectif est de placer automatiquement un marqueur sur la carte pour représenter les villes ou lieux dans lesquels des parties ont été jouées.

Chaque marqueur affichera des informations utiles, par exemple :
- le nom du lieu ;
- la ville ;
- le nombre de parties jouées à cet endroit ;
- la durée moyenne des parties dans ce lieu ;
- les jeux joués dans ce lieu.

### Choix technique pour la carte

Nous ne souhaitons pas modifier le backend pour ajouter des propriétés comme `latitude` ou `longitude` à l’entité `Partie`.

L’extension utilisera donc un système de géocodage automatique côté frontend.

Le principe est le suivant :
1. Angular récupère les parties depuis l’API.
2. Pour chaque lieu unique, Angular construit une recherche à partir de `nomLieu` et `ville`.
3. Le lieu est envoyé à un service de géocodage.
4. Le service renvoie des coordonnées géographiques.
5. Angular affiche un marqueur sur la carte.

Exemple de recherche :

```text
Café des jeux, Orléans, France
```

Si le lieu précis n’est pas trouvé, l’application pourra utiliser uniquement la ville :

```text
Orléans, France
```

Cela permet d’afficher une carte dynamique sans modifier la structure de la base de données.

### Librairies prévues

Pour afficher la carte interactive, nous prévoyons d’utiliser la librairie suivante :

```text
Leaflet
```

Leaflet est une librairie JavaScript permettant d’afficher des cartes interactives dans une application web.

Pour le fond de carte, l’extension utilisera les tuiles OpenStreetMap.

Pour le géocodage automatique des villes et lieux, l’extension utilisera le service Nominatim basé sur OpenStreetMap.

Comme cette extension nécessite l’installation de packages supplémentaires, les commandes nécessaires seront placées dans un script shell exécutable nommé :

```text
extension.sh
```

Ce fichier sera placé à la racine du projet, conformément à la consigne de la question 12.

### Packages nécessaires

Les packages nécessaires à l’extension sont :
- `leaflet`
- `@types/leaflet`

Les commandes prévues seront :

```bash
npm install leaflet
npm install --save-dev @types/leaflet
```

Ces commandes seront regroupées dans le fichier `extension.sh`.

### Respect de la question 12

La question 12 demande que les commandes nécessaires à l’installation de packages supplémentaires soient placées dans un script shell exécutable nommé `extension.sh`.

Nous respecterons cette consigne en ajoutant à la racine du projet le fichier suivant :

```bash
#!/bin/sh

cd frontend

npm install leaflet
npm install --save-dev @types/leaflet
```

Ce script permettra d’installer les dépendances nécessaires à la carte interactive.

### Justification de l’extension

Cette extension est cohérente avec le sujet, car elle exploite directement les entités principales de l’application :
- `Jeu`
- `Partie`

Elle ne crée pas une fonctionnalité isolée ou uniquement décorative. Elle valorise les données déjà enregistrées dans l’application.

Elle permet notamment :
- d’exploiter les parties enregistrées ;
- d’analyser les habitudes de jeu ;
- de visualiser les villes et lieux utilisés ;
- d’ajouter une vraie valeur fonctionnelle au projet ;
- de rendre l’application plus complète et plus professionnelle.

L’extension transforme donc l’application en un véritable tableau de bord d’observation des pratiques ludiques.

### Résultat attendu

À la fin de l’implémentation, l’utilisateur connecté pourra accéder à une page `/statistiques`.

Cette page affichera :
- des cartes de statistiques générales ;
- les principaux classements ;
- une synthèse automatique ;
- une carte interactive avec des marqueurs correspondant aux lieux des parties.

L’extension permettra ainsi d’avoir une vision à la fois statistique et géographique de l’activité de jeu.

### Limites prévues

Cette extension repose sur le géocodage automatique des villes et lieux.

Cela signifie que :
- certains lieux peuvent ne pas être trouvés si leur nom est trop imprécis ;
- la position affichée peut correspondre à la ville plutôt qu’au lieu exact ;
- le service de géocodage dépend d’une connexion Internet ;
- les résultats peuvent varier selon la précision des données saisies.

Cependant, cette approche permet de respecter une contrainte importante du projet : ne pas modifier le backend ni l’entité `Partie`.

### Améliorations possibles

Plusieurs améliorations pourraient être envisagées par la suite :
- ajouter un filtre par ville ;
- ajouter un filtre par période ;
- afficher les parties futures et passées différemment ;
- ajouter des badges automatiques sur les jeux les plus joués ;
- afficher le nombre de parties par mois ;
- ajouter une analyse des commentaires ;
- ajouter une comparaison entre la durée prévue d’un jeu et la durée réelle des parties ;
- ajouter une sauvegarde locale des coordonnées géocodées pour limiter les requêtes.

### Résumé de l’extension

```text
Nom de l’extension :
Observatoire ludique cartographique

Objectif :
Analyser les parties enregistrées et visualiser leurs lieux sur une carte.

Fonctionnalités principales :
- statistiques générales ;
- classements ;
- synthèse automatique ;
- carte interactive ;
- géocodage automatique des villes et lieux ;
- aucune modification du backend.

Technologies utilisées :
- Angular
- Leaflet
- OpenStreetMap
- Nominatim

Fichier d’installation des packages :
extension.sh
```

---

### Extension 2 : Mode jour / mode nuit

Nous avons également conçu une deuxième extension intitulée **Mode jour / mode nuit**.

L’objectif de cette extension est d’améliorer le confort visuel et l’expérience utilisateur de l’application en permettant à l’utilisateur de choisir entre deux thèmes d’affichage.

Le thème actuel de l’application correspond au **mode nuit**. Il repose sur une identité visuelle sombre avec des couleurs grenat et noir, ce qui donne une ambiance cohérente avec l’univers des jeux de société.

L’extension ajoute un **mode jour**, plus clair, afin de rendre l’interface plus lisible pour les utilisateurs qui préfèrent une ambiance visuelle moins sombre.

Cette extension permet donc à l’utilisateur de basculer entre :

- un mode nuit, sombre, basé sur la palette grenat/noir ;
- un mode jour, plus clair, tout en conservant les couleurs principales de l’application.

### Objectifs de l’extension

Cette extension a plusieurs objectifs :

- améliorer le confort de lecture ;
- proposer une interface plus accessible ;
- permettre à l’utilisateur de personnaliser l’affichage ;
- conserver l’identité visuelle du projet ;
- rendre le frontend plus professionnel.

Le mode jour/nuit permet aussi de montrer que l’interface n’est pas figée et que l’application peut s’adapter aux préférences de l’utilisateur.

### Fonctionnement prévu

Un bouton est ajouté dans la barre de navigation.

Ce bouton permet de basculer entre les deux thèmes :

```text
☀️ Mode jour
🌙 Mode nuit
```

Lorsque l’utilisateur clique sur le bouton, l’application change dynamiquement de thème.

Le choix de l’utilisateur est sauvegardé dans le navigateur grâce au `localStorage`.

Ainsi, si l’utilisateur choisit le mode jour puis recharge la page, l’application reste en mode jour. De la même manière, s’il choisit le mode nuit, ce choix est conservé.

### Choix technique

L’extension repose sur l’utilisation de variables CSS.

Le thème nuit est défini comme thème par défaut avec les couleurs actuelles du projet :

```text
noir
grenat
bordeaux
texte clair
cartes sombres
```

Le thème jour est défini avec des couleurs plus claires :

```text
fond clair
cartes blanches ou rosées
texte sombre
grenat conservé comme couleur principale
```

Techniquement, Angular change un attribut sur l’élément HTML principal :

```html
<html data-theme="dark">
```

ou :

```html
<html data-theme="light">
```

Les styles CSS utilisent ensuite cet attribut pour appliquer les bonnes couleurs.

### Données utilisées

Cette extension ne nécessite aucune nouvelle donnée métier.

Elle ne modifie pas :

- les jeux ;
- les parties ;
- les utilisateurs ;
- les rôles ;
- le backend ;
- la base de données.

Elle concerne uniquement l’interface utilisateur.

### Fichiers concernés

Les principaux fichiers concernés par cette extension sont :

```text
frontend/src/app/services/theme.service.ts
frontend/src/app/navbar/navbar.component.ts
frontend/src/app/navbar/navbar.component.html
frontend/src/app/navbar/navbar.component.scss
frontend/src/app/app.component.scss
frontend/src/styles.scss
```

### Packages supplémentaires

Cette extension ne nécessite pas l’installation de package supplémentaire.

Elle utilise uniquement :

- Angular ;
- les variables CSS ;
- le `localStorage`.

Par conséquent, aucune commande supplémentaire n’est ajoutée dans `extension.sh` pour cette extension.

Le fichier `extension.sh` reste uniquement utilisé pour les dépendances nécessaires à l’extension cartographique, notamment Leaflet.

### Justification de l’extension

Cette extension est pertinente car elle améliore directement l’expérience utilisateur.

Elle apporte une fonctionnalité visible sur l’ensemble de l’application et pas seulement sur une page précise.

Elle permet également de rendre l’application plus agréable à utiliser selon les préférences de chacun.

Le mode nuit conserve l’ambiance sombre et grenat choisie pour le projet. Le mode jour apporte une alternative plus claire, plus lisible et plus confortable.

Cette extension améliore donc :

- l’ergonomie ;
- l’accessibilité ;
- la personnalisation ;
- la qualité visuelle du frontend.

### Résultat attendu

À la fin de l’implémentation, l’utilisateur peut cliquer sur un bouton dans la navbar pour changer de thème.

Le thème est appliqué à l’ensemble de l’application :

- page des jeux ;
- page des parties ;
- formulaires ;
- page à propos ;
- page statistiques ;
- navbar ;
- cartes ;
- tableaux.

Le choix du thème est conservé même après rechargement de la page.

### Limites

Cette extension ne change pas le fonctionnement métier de l’application.

Elle ne modifie pas les données ni les règles de sécurité.

Son objectif est principalement lié à l’interface utilisateur et au confort visuel.

### Améliorations possibles

Plusieurs améliorations pourraient être ajoutées par la suite :

- détecter automatiquement le thème préféré du système ;
- ajouter une animation de transition entre les deux thèmes ;
- proposer plusieurs palettes de couleurs ;
- permettre à l’utilisateur de choisir une couleur principale ;
- adapter plus finement certains composants Angular Material au thème choisi.

### Résumé de l’extension

```text
Nom de l’extension :
Mode jour / mode nuit

Objectif :
Permettre à l’utilisateur de choisir entre une interface sombre et une interface claire.

Fonctionnalités principales :
- bouton de changement de thème ;
- mode nuit basé sur la palette grenat/noir ;
- mode jour plus clair ;
- sauvegarde du choix dans localStorage ;
- application du thème à tout le frontend.

Technologies utilisées :
- Angular
- CSS variables
- localStorage

Packages supplémentaires :
Aucun
```