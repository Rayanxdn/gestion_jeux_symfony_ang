import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, combineLatest, map } from 'rxjs';

import { PartieService, Partie } from '../../services/partie.service';
import { JeuService } from '../../services/jeu.service';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-partie-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule
  ],
  templateUrl: './partie-detail.component.html',
  styleUrl: './partie-detail.component.scss'
})
export class PartieDetailComponent implements OnInit {
  partie$!: Observable<any>;

  constructor(
    private partieService: PartieService,
    private jeuService: JeuService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.partie$ = combineLatest([
      this.partieService.getPartie(id),
      this.jeuService.getJeux()
    ]).pipe(
      map(([partie, jeuxResponse]) => {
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

        return {
          ...partie,
          jeuNom: this.resolveJeuName(partie.jeu, jeuxByIri)
        };
      })
    );
  }

  resolveJeuName(jeu: any, jeuxByIri: Map<string, string>): string {
    if (!jeu) {
      return 'Jeu inconnu';
    }

    if (typeof jeu === 'object') {
      return jeu.nom ?? 'Jeu inconnu';
    }

    if (typeof jeu === 'string') {
      return jeuxByIri.get(jeu) ?? jeu;
    }

    return 'Jeu inconnu';
  }
}