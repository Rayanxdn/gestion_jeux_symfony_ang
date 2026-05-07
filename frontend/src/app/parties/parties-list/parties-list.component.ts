import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, combineLatest, map } from 'rxjs';
import { PartieService } from '../../services/partie.service';
import { JeuService } from '../../services/jeu.service';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-parties-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatTableModule,
    MatChipsModule
  ],
  templateUrl: './parties-list.component.html',
  styleUrl: './parties-list.component.scss'
})
export class PartiesListComponent implements OnInit {
  parties$!: Observable<any>;
  displayedColumns = ['date', 'lieu', 'jeu', 'joueurs', 'duree', 'actions'];

  constructor(
    private partieService: PartieService,
    private jeuService: JeuService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadParties();
  }

  loadParties(): void {
    this.parties$ = combineLatest([
      this.partieService.getParties(),
      this.jeuService.getJeux()
    ]).pipe(
      map(([partiesResponse, jeuxResponse]) => {
        const jeux = jeuxResponse['member'] ?? [];
        const jeuxByIri = new Map<string, string>();

        for (const jeu of jeux) {
          if (jeu['@id']) {
            jeuxByIri.set(jeu['@id'], jeu.nom);
          }
          if (jeu.id) {
            jeuxByIri.set(`/api/jeus/${jeu.id}`, jeu.nom);
          }
        }

        const parties = (partiesResponse['member'] ?? []).map((partie: any) => ({
          ...partie,
          jeuNom: this.resolveJeuName(partie.jeu, jeuxByIri)
        }));

        this.cdr.detectChanges();

        return {
          ...partiesResponse,
          member: parties
        };
      })
    );
  }

  resolveJeuName(jeu: any, jeuxByIri: Map<string, string>): string {
    if (!jeu) return `Jeu inconnu`;
    if (typeof jeu === 'object') return jeu.nom ?? `Jeu inconnu`;
    if (typeof jeu === 'string') return jeuxByIri.get(jeu) ?? jeu;
    return `Jeu inconnu`;
  }

  deletePartie(id: number): void {
    const confirmation = confirm(`Voulez-vous vraiment supprimer cette partie ?`);
    if (!confirmation) return;

    this.partieService.deletePartie(id).subscribe(() => {
      this.loadParties();
      this.cdr.detectChanges();
    });
  }
}