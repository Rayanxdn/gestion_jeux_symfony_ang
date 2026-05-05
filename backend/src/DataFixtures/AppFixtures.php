<?php

namespace App\DataFixtures;

use App\Entity\Jeu;
use App\Entity\Partie;
use App\Entity\Mecanique;
use App\Entity\User;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;

class AppFixtures extends Fixture
{
    public function __construct(private UserPasswordHasherInterface $passwordHasher)
    {
    }
    public function load(ObjectManager $manager): void
    {
        $user = new User();
        $user->setEmail('user@test.fr');
        $user->setRoles(['ROLE_USER']);
        $user->setPassword($this->passwordHasher->hashPassword($user, 'password'));
        $manager->persist($user);

        $admin = new User();
        $admin->setEmail('admin@test.fr');
        $admin->setRoles(['ROLE_ADMIN']);
        $admin->setPassword($this->passwordHasher->hashPassword($admin, 'password'));
        $manager->persist($admin);

        // 10 jeux réels
        $jeuxData = [
            [
                'nom' => 'Catan',
                'auteur' => 'Klaus Teuber',
                'editeur' => 'Kosmos',
                'anneePublication' => 1995,
                'nbJoueursMin' => 3,
                'nbJoueursMax' => 4,
                'dureeMin' => 60,
                'dureeMax' => 120,
                'mecanique' => Mecanique::PLACEMENT_OUVRIERS,
                'description' => 'Jeu de colonisation et de commerce sur une île.'
            ],
            [
                'nom' => 'Ticket to Ride',
                'auteur' => 'Alan R. Moon',
                'editeur' => 'Days of Wonder',
                'anneePublication' => 2004,
                'nbJoueursMin' => 2,
                'nbJoueursMax' => 5,
                'dureeMin' => 45,
                'dureeMax' => 90,
                'mecanique' => Mecanique::DRAFT,
                'description' => 'Jeu de construction de réseaux ferroviaires.'
            ],
            [
                'nom' => 'Pandemic',
                'auteur' => 'Matt Leacock',
                'editeur' => 'Z-Man Games',
                'anneePublication' => 2008,
                'nbJoueursMin' => 2,
                'nbJoueursMax' => 4,
                'dureeMin' => 45,
                'dureeMax' => 75,
                'mecanique' => Mecanique::COOPERATION,
                'description' => 'Jeu coopératif de lutte contre des épidémies mondiales.'
            ],
            [
                'nom' => 'Dominion',
                'auteur' => 'Donald X. Vaccarino',
                'editeur' => 'Rio Grande Games',
                'anneePublication' => 2008,
                'nbJoueursMin' => 2,
                'nbJoueursMax' => 4,
                'dureeMin' => 30,
                'dureeMax' => 60,
                'mecanique' => Mecanique::DECK_BUILDING,
                'description' => 'Le jeu de deck-building original.'
            ],
            [
                'nom' => 'Seven Wonders',
                'auteur' => 'Antoine Bauza',
                'editeur' => 'Repos Production',
                'anneePublication' => 2010,
                'nbJoueursMin' => 2,
                'nbJoueursMax' => 7,
                'dureeMin' => 30,
                'dureeMax' => 45,
                'mecanique' => Mecanique::DRAFT,
                'description' => 'Jeu de draft autour des merveilles du monde antique.'
            ],
            [
                'nom' => 'Agricola',
                'auteur' => 'Uwe Rosenberg',
                'editeur' => 'Lookout Games',
                'anneePublication' => 2007,
                'nbJoueursMin' => 1,
                'nbJoueursMax' => 5,
                'dureeMin' => 90,
                'dureeMax' => 150,
                'mecanique' => Mecanique::PLACEMENT_OUVRIERS,
                'description' => 'Jeu de gestion de ferme médiévale.'
            ],
            [
                'nom' => 'Terraforming Mars',
                'auteur' => 'Jacob Fryxelius',
                'editeur' => 'FryxGames',
                'anneePublication' => 2016,
                'nbJoueursMin' => 1,
                'nbJoueursMax' => 5,
                'dureeMin' => 120,
                'dureeMax' => 180,
                'mecanique' => Mecanique::CARTES,
                'description' => 'Jeu de terraformation de la planète Mars.'
            ],
            [
                'nom' => 'Azul',
                'auteur' => 'Michael Kiesling',
                'editeur' => 'Plan B Games',
                'anneePublication' => 2017,
                'nbJoueursMin' => 2,
                'nbJoueursMax' => 4,
                'dureeMin' => 30,
                'dureeMax' => 45,
                'mecanique' => Mecanique::DRAFT,
                'description' => 'Jeu de pose de tuiles inspiré des azulejos portugais.'
            ],
            [
                'nom' => 'Wingspan',
                'auteur' => 'Elizabeth Hargrave',
                'editeur' => 'Stonemaier Games',
                'anneePublication' => 2019,
                'nbJoueursMin' => 1,
                'nbJoueursMax' => 5,
                'dureeMin' => 40,
                'dureeMax' => 70,
                'mecanique' => Mecanique::CARTES,
                'description' => 'Jeu de collection d\'oiseaux pour ornithologues.'
            ],
            [
                'nom' => 'Les Aventuriers du Rail Europe',
                'auteur' => 'Alan R. Moon',
                'editeur' => 'Days of Wonder',
                'anneePublication' => 2005,
                'nbJoueursMin' => 2,
                'nbJoueursMax' => 5,
                'dureeMin' => 60,
                'dureeMax' => 90,
                'mecanique' => Mecanique::DRAFT,
                'description' => 'Version européenne du célèbre jeu de trains.'
            ],
        ];

        $jeux = [];
        foreach ($jeuxData as $data) {
            $jeu = new Jeu();
            $jeu->setNom($data['nom']);
            $jeu->setAuteur($data['auteur']);
            $jeu->setEditeur($data['editeur']);
            $jeu->setAnneePublication($data['anneePublication']);
            $jeu->setNbJoueursMin($data['nbJoueursMin']);
            $jeu->setNbJoueursMax($data['nbJoueursMax']);
            $jeu->setDureeMin($data['dureeMin']);
            $jeu->setDureeMax($data['dureeMax']);
            $jeu->setMecanique($data['mecanique']);
            $jeu->setDescription($data['description']);
            $manager->persist($jeu);
            $jeux[] = $jeu;
        }

        // Répartition non équilibrée : certains jeux ont plus de parties
        $repartition = [
            0 => 12, // Catan : 12 parties
            1 => 10, // Ticket to Ride : 10 parties
            2 => 8,  // Pandemic : 8 parties
            3 => 6,  // Dominion : 6 parties
            4 => 5,  // Seven Wonders : 5 parties
            5 => 4,  // Agricola : 4 parties
            6 => 2,  // Terraforming Mars : 2 parties
            7 => 1,  // Azul : 1 partie
            8 => 1,  // Wingspan : 1 partie
            9 => 1,  // Aventuriers du Rail : 1 partie
        ];

        $villes = ['Paris', 'Lyon', 'Orléans', 'Bordeaux', 'Marseille'];
        $lieux = ['Café du coin', 'Salle de jeux', 'Maison', 'Club', 'Bibliothèque'];
        $commentaires = [
            'Très bonne partie !',
            'Partie serrée jusqu\'à la fin.',
            'Débutants présents, partie sympa.',
            'Victoire écrasante du premier joueur.',
            'Partie longue mais intense.',
        ];

        foreach ($repartition as $jeuIndex => $nbParties) {
            for ($i = 0; $i < $nbParties; $i++) {
                $partie = new Partie();
                $dateDebut = new \DateTime();
                $dateDebut->modify('-' . rand(1, 365) . ' days');
                $dateDebut->setTime(rand(14, 22), rand(0, 59));
                $partie->setDateDebut($dateDebut);
                $partie->setVille($villes[array_rand($villes)]);
                $partie->setNomLieu($lieux[array_rand($lieux)]);
                $partie->setJeu($jeux[$jeuIndex]);
                $partie->setProprietaire($user);
                $nbJoueursMin = $jeux[$jeuIndex]->getNbJoueursMin();
                $nbJoueursMax = $jeux[$jeuIndex]->getNbJoueursMax();
                $partie->setNbJoueurs(rand($nbJoueursMin, $nbJoueursMax));
                $dureeMin = $jeux[$jeuIndex]->getDureeMin();
                $dureeMax = $jeux[$jeuIndex]->getDureeMax();
                $partie->setDuree(rand($dureeMin, $dureeMax));
                $partie->setCommentaire($commentaires[array_rand($commentaires)]);
                $manager->persist($partie);
            }
        }

        $manager->flush();
    }
}