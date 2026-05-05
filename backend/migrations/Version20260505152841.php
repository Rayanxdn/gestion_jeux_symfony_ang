<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260505152841 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TEMPORARY TABLE __temp__partie AS SELECT id, date_debut, ville, nom_lieu, nb_joueurs, duree, commentaire, jeu_id FROM partie');
        $this->addSql('DROP TABLE partie');
        $this->addSql('CREATE TABLE partie (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, date_debut DATETIME NOT NULL, ville VARCHAR(255) NOT NULL, nom_lieu VARCHAR(255) NOT NULL, nb_joueurs INTEGER NOT NULL, duree INTEGER NOT NULL, commentaire CLOB NOT NULL, jeu_id INTEGER NOT NULL, proprietaire_id INTEGER NOT NULL, CONSTRAINT FK_59B1F3D8C9E392E FOREIGN KEY (jeu_id) REFERENCES jeu (id) ON UPDATE NO ACTION ON DELETE NO ACTION NOT DEFERRABLE INITIALLY IMMEDIATE, CONSTRAINT FK_59B1F3D76C50E4A FOREIGN KEY (proprietaire_id) REFERENCES user (id) NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('INSERT INTO partie (id, date_debut, ville, nom_lieu, nb_joueurs, duree, commentaire, jeu_id) SELECT id, date_debut, ville, nom_lieu, nb_joueurs, duree, commentaire, jeu_id FROM __temp__partie');
        $this->addSql('DROP TABLE __temp__partie');
        $this->addSql('CREATE INDEX IDX_59B1F3D8C9E392E ON partie (jeu_id)');
        $this->addSql('CREATE INDEX IDX_59B1F3D76C50E4A ON partie (proprietaire_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TEMPORARY TABLE __temp__partie AS SELECT id, date_debut, ville, nom_lieu, nb_joueurs, duree, commentaire, jeu_id FROM partie');
        $this->addSql('DROP TABLE partie');
        $this->addSql('CREATE TABLE partie (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, date_debut DATETIME NOT NULL, ville VARCHAR(255) NOT NULL, nom_lieu VARCHAR(255) NOT NULL, nb_joueurs INTEGER NOT NULL, duree INTEGER NOT NULL, commentaire CLOB NOT NULL, jeu_id INTEGER NOT NULL, CONSTRAINT FK_59B1F3D8C9E392E FOREIGN KEY (jeu_id) REFERENCES jeu (id) NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('INSERT INTO partie (id, date_debut, ville, nom_lieu, nb_joueurs, duree, commentaire, jeu_id) SELECT id, date_debut, ville, nom_lieu, nb_joueurs, duree, commentaire, jeu_id FROM __temp__partie');
        $this->addSql('DROP TABLE __temp__partie');
        $this->addSql('CREATE INDEX IDX_59B1F3D8C9E392E ON partie (jeu_id)');
    }
}
