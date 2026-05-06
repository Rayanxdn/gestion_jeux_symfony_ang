import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { PartieService, Partie } from '../../services/partie.service';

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
  partie$!: Observable<Partie>;

  constructor(
    private partieService: PartieService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.partie$ = this.partieService.getPartie(id);
  }

  getJeuName(partie: any): string {
    if (!partie?.jeu) {
      return 'Jeu inconnu';
    }

    if (typeof partie.jeu === 'string') {
      return partie.jeu;
    }

    return partie.jeu.nom ?? 'Jeu inconnu';
  }
}