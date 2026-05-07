import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PartieService } from '../services/partie.service';
import { JeuService } from '../services/jeu.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './history.component.html',
  styleUrl: './history.component.scss'
})
export class HistoryComponent implements OnInit {
  parties: any[] = [];
  partiesFiltrees: any[] = [];

  jeux: string[] = [];
  villes: string[] = [];
  jeuxParId = new Map<number, string>();

  jeuSelectionne = '';
  villeSelectionnee = '';

  semainePlusActive = 'Aucune donnée';
  jeuLePlusJoueCeMois = 'Aucune donnée';

  constructor(
    private partieService: PartieService,
    private jeuService: JeuService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Lancer les deux appels en parallèle
    forkJoin({
      jeuxResponse: this.jeuService.getJeux(),
      partiesResponse: this.partieService.getParties()
    }).subscribe(({ jeuxResponse, partiesResponse }) => {
      // Construire la map des jeux
      const jeux = jeuxResponse['member'] ?? [];
      for (const jeu of jeux) {
        if (jeu.id && jeu.nom) {
          this.jeuxParId.set(jeu.id, jeu.nom);
        }
      }

      // Charger les parties
      this.parties = (partiesResponse['member'] ?? [])
        .sort((a: any, b: any) =>
          new Date(b.dateDebut).getTime() - new Date(a.dateDebut).getTime()
        );

      this.partiesFiltrees = this.parties;
      this.initFiltres();
      this.calculerStatistiques();
      this.cdr.detectChanges();
    });
  }

  initFiltres(): void {
    this.jeux = [...new Set(this.parties.map(p => this.nomJeu(p)).filter(Boolean))].sort();
    this.villes = [...new Set(this.parties.map(p => p.ville).filter(Boolean))].sort();
  }

  filtrer(): void {
    this.partiesFiltrees = this.parties.filter(partie => {
      const jeuOk = !this.jeuSelectionne || this.nomJeu(partie) === this.jeuSelectionne;
      const villeOk = !this.villeSelectionnee || partie.ville === this.villeSelectionnee;
      return jeuOk && villeOk;
    });
  }

  reset(): void {
    this.jeuSelectionne = '';
    this.villeSelectionnee = '';
    this.partiesFiltrees = this.parties;
  }

  nomJeu(partie: any): string {
    if (!partie.jeu) return 'Jeu inconnu';
    if (typeof partie.jeu === 'object') return partie.jeu.nom ?? 'Jeu inconnu';
    const id = Number(String(partie.jeu).split('/').pop());
    return this.jeuxParId.get(id) ?? `Jeu ${id}`;
  }

  classeDuree(partie: any): string {
    if (partie.duree < 45) return 'short';
    if (partie.duree <= 90) return 'medium';
    return 'long';
  }

  libelleDuree(partie: any): string {
    if (partie.duree < 45) return 'Partie courte';
    if (partie.duree <= 90) return 'Partie moyenne';
    return 'Partie longue';
  }

  calculerStatistiques(): void {
    this.calculerSemainePlusActive();
    this.calculerJeuLePlusJoueCeMois();
  }

  calculerSemainePlusActive(): void {
    const compteSemaines = new Map<string, number>();
    for (const partie of this.parties) {
      const date = new Date(partie.dateDebut);
      const debutSemaine = this.debutSemaine(date).toISOString().slice(0, 10);
      compteSemaines.set(debutSemaine, (compteSemaines.get(debutSemaine) ?? 0) + 1);
    }
    const meilleure = [...compteSemaines.entries()].sort((a, b) => b[1] - a[1])[0];
    if (meilleure) {
      this.semainePlusActive = `Semaine du ${this.formatDateCourte(meilleure[0])} (${meilleure[1]} parties)`;
    }
  }

  calculerJeuLePlusJoueCeMois(): void {
    const maintenant = new Date();
    const mois = maintenant.getMonth();
    const annee = maintenant.getFullYear();
    const compteJeux = new Map<string, number>();
    for (const partie of this.parties) {
      const date = new Date(partie.dateDebut);
      if (date.getMonth() === mois && date.getFullYear() === annee) {
        const nom = this.nomJeu(partie);
        compteJeux.set(nom, (compteJeux.get(nom) ?? 0) + 1);
      }
    }
    const meilleur = [...compteJeux.entries()].sort((a, b) => b[1] - a[1])[0];
    if (meilleur) {
      this.jeuLePlusJoueCeMois = `${meilleur[0]} (${meilleur[1]} parties)`;
    }
  }

  debutSemaine(date: Date): Date {
    const d = new Date(date);
    const jour = d.getDay() || 7;
    d.setDate(d.getDate() - jour + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  formatDateCourte(dateIso: string): string {
    return new Date(dateIso).toLocaleDateString('fr-FR');
  }
}