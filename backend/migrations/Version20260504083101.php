<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260504083101 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE jeu (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, nom VARCHAR(255) NOT NULL, auteur VARCHAR(255) NOT NULL, editeur VARCHAR(255) NOT NULL, annee_publication INTEGER NOT NULL, nb_joueurs_min INTEGER NOT NULL, nb_joueurs_max INTEGER NOT NULL, duree_min INTEGER NOT NULL, duree_max INTEGER NOT NULL, mecanique VARCHAR(255) NOT NULL, description CLOB NOT NULL)');
        $this->addSql('CREATE TABLE partie (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, date_debut DATETIME NOT NULL, ville VARCHAR(255) NOT NULL, nom_lieu VARCHAR(255) NOT NULL, nb_joueurs INTEGER NOT NULL, duree INTEGER NOT NULL, commentaire CLOB NOT NULL, jeu_id INTEGER NOT NULL, CONSTRAINT FK_59B1F3D8C9E392E FOREIGN KEY (jeu_id) REFERENCES jeu (id) NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE INDEX IDX_59B1F3D8C9E392E ON partie (jeu_id)');
        $this->addSql('CREATE TABLE messenger_messages (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, body CLOB NOT NULL, headers CLOB NOT NULL, queue_name VARCHAR(190) NOT NULL, created_at DATETIME NOT NULL, available_at DATETIME NOT NULL, delivered_at DATETIME DEFAULT NULL)');
        $this->addSql('CREATE INDEX IDX_75EA56E0FB7336F0E3BD61CE16BA31DBBF396750 ON messenger_messages (queue_name, available_at, delivered_at, id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP TABLE jeu');
        $this->addSql('DROP TABLE partie');
        $this->addSql('DROP TABLE messenger_messages');
    }
}
