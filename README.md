# CC2 - Gestion de parties de jeux de société

## Membres du groupe 22

- Touak Rayane
- Fetmouche Elyes
- Hacini Kamilia
- Chibane Sarah

## Question 1

### Propriétés de l'entité Partie

| Nom de la propriété | Type       | Description                                |
| ------------------- | ---------- | ------------------------------------------ |
| `dateDebut`         | `DateTime` | Date et heure de début de la partie        |
| `ville`             | `string`   | Ville où se déroule la partie              |
| `nomLieu`           | `string`   | Nom du lieu précis (ex: salle, café...)    |
| `jeu`               | `Jeu`      | Référence au jeu joué (relation ManyToOne) |
| `nbJoueurs`         | `int`      | Nombre de joueurs ayant participé          |
| `duree`             | `int`      | Durée effective de la partie en minutes    |
| `commentaire`       | `string`   | Commentaire textuel sur la partie          |

> Le lieu est représenté par deux propriétés : `ville` (string) et `nomLieu` (string).

### Commandes utilisées

Aucune commande Symfony ou Angular pour cette question.

## Question 2

### Points d'entrée de l'API

| Ressource | Endpoint       |
| --------- | -------------- |
| Jeux      | `/api/jeus`    |
| Parties   | `/api/parties` |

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

### Extension 1 : Observatoire ludique cartographique

La première extension ajoutée au projet est un **observatoire ludique cartographique**.

L’objectif de cette extension est d’ajouter une page de statistiques permettant d’analyser les jeux et les parties enregistrés dans l’application. Cette page est accessible depuis le frontend via la route :

```text
/statistiques
```

Cette extension permet notamment d’afficher :

- le nombre total de jeux ;
- le nombre total de parties ;
- la durée moyenne des parties ;
- le nombre moyen de joueurs ;
- le jeu le plus joué ;
- la ville la plus active ;
- le lieu le plus fréquent ;
- des classements des jeux, villes et lieux les plus utilisés.

L’extension ajoute également une carte interactive. Cette carte permet de visualiser les villes et lieux dans lesquels les parties ont été jouées. Les données utilisées proviennent directement des champs déjà présents dans l’entité `Partie`, notamment `ville` et `nomLieu`.

Pour afficher la carte, nous avons utilisé **Leaflet** avec OpenStreetMap. Les lieux sont géocodés automatiquement à partir des informations saisies dans les parties. Cette solution permet d’ajouter une vraie visualisation géographique sans modifier le backend et sans ajouter de champs `latitude` ou `longitude` à l’entité `Partie`.

Cette extension rend l’application plus complète, car elle ne sert plus uniquement à gérer des jeux et des parties : elle permet aussi d’exploiter les données enregistrées et d’obtenir une vision globale des habitudes de jeu.

### Packages utilisés pour l’extension 1

Cette extension nécessite les packages suivants :

```text
leaflet
@types/leaflet
```

Les commandes d’installation sont placées dans le fichier `extension.sh`, situé à la racine du projet, conformément à la consigne de la question 12.

Contenu du script :

```bash
#!/bin/sh

cd frontend

npm install leaflet
npm install --save-dev @types/leaflet
```

---

### Extension 2 : Mode jour / mode nuit

La deuxième extension ajoutée est un **mode jour / mode nuit**.

Le frontend actuel correspond au mode nuit, avec une identité visuelle sombre basée sur le noir et le grenat. L’extension ajoute un mode jour plus clair, afin d’améliorer le confort de lecture et de permettre à l’utilisateur de choisir l’affichage qu’il préfère.

Un bouton est ajouté dans la barre de navigation pour basculer entre les deux thèmes :

```text
☀️ Mode jour
🌙 Mode nuit
```

Le choix du thème est sauvegardé dans le navigateur avec `localStorage`. Ainsi, lorsqu’un utilisateur choisit un thème et recharge la page, l’application conserve son choix.

Cette extension concerne uniquement le frontend. Elle ne modifie pas le backend, la base de données, les jeux, les parties ou les règles de sécurité. Elle repose principalement sur :

- un service Angular de gestion du thème ;
- des variables CSS ;
- l’attribut `data-theme` appliqué à la page ;
- le stockage du choix utilisateur dans `localStorage`.

Cette extension améliore l’expérience utilisateur, l’accessibilité visuelle et la personnalisation de l’interface.

### Packages utilisés pour l’extension 2

Aucun package supplémentaire n’est nécessaire pour cette extension.

Elle utilise uniquement Angular, CSS et `localStorage`. Le fichier `extension.sh` n’a donc pas besoin d’être modifié pour cette deuxième extension.

### Extension 3 : Système de recommandations de jeux

Ajout d’une page `/recommendations` permettant de recommander automatiquement des jeux selon plusieurs critères :

- nombre de joueurs ;
- durée maximale ;
- mécanique de jeu.

L’utilisateur peut filtrer les jeux enregistrés dans la base afin d’obtenir une sélection adaptée à ses besoins.

Cette extension ajoute :

- une interface de filtrage dynamique ;
- des cartes de recommandations ;
- une recherche basée sur les données des jeux enregistrés.

### Commandes Angular utilisées

```bash
ng generate component recommendations --standalone
```

### Extension 4 : Historique chronologique des parties

Ajout d’une page `/history` affichant les parties sous forme de timeline chronologique.

Cette extension permet :

- de visualiser les parties par date ;
- de filtrer les parties par jeu et par ville ;
- de différencier les parties selon leur durée ;
- d’afficher des statistiques comme la semaine la plus active et le jeu le plus joué du mois.

### Commandes Angular utilisées

```bash
ng generate component history --standalone
```
