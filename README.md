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