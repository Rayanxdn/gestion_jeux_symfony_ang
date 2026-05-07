import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { JeuService } from '../services/jeu.service';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './recommendations.component.html',
  styleUrl: './recommendations.component.scss'
})
export class RecommendationsComponent implements OnInit {
  jeux: any[] = [];
  jeuxFiltres: any[] = [];
  nbJoueurs: number | null = null;
  dureeMax: number | null = null;
  mecanique: string = '';
  mecaniques: string[] = [];

  constructor(
    private jeuService: JeuService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.jeuService.getJeux().subscribe({
      next: (response: any) => {
        this.jeux = response['member'] ?? [];
        this.jeuxFiltres = this.jeux;
        this.mecaniques = [...new Set(
          this.jeux
            .map(jeu => jeu.mecanique)
            .filter(mecanique => mecanique !== null && mecanique !== undefined && mecanique !== '')
        )];
        this.cdr.detectChanges();
      },
      error: () => {
        this.cdr.detectChanges();
      }
    });
  }

  filtrer(): void {
    this.jeuxFiltres = this.jeux.filter(jeu => {
      const joueursOk =
        !this.nbJoueurs ||
        (jeu.nbJoueursMin <= this.nbJoueurs && jeu.nbJoueursMax >= this.nbJoueurs);
      const dureeOk =
        !this.dureeMax ||
        jeu.dureeMin <= this.dureeMax;
      const mecaniqueOk =
        !this.mecanique ||
        jeu.mecanique === this.mecanique;
      return joueursOk && dureeOk && mecaniqueOk;
    });
    this.cdr.detectChanges();
  }

  reset(): void {
    this.nbJoueurs = null;
    this.dureeMax = null;
    this.mecanique = '';
    this.jeuxFiltres = this.jeux;
    this.cdr.detectChanges();
  }
}