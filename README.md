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
