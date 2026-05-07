import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { JeuService, Jeu } from '../../services/jeu.service';
import { Mecanique } from '../../services/mecanique.enum';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-jeu-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './jeu-form.component.html',
  styleUrl: './jeu-form.component.scss'
})
export class JeuFormComponent implements OnInit {
  jeu: Jeu = {
    nom: '',
    auteur: '',
    editeur: '',
    anneePublication: 2000,
    nbJoueursMin: 1,
    nbJoueursMax: 4,
    dureeMin: 30,
    dureeMax: 60,
    mecanique: Mecanique.COOPERATION,
    description: ''
  };

  mecaniques = [
    { label: 'Coopération', value: Mecanique.COOPERATION },
    { label: 'Placement d’ouvriers', value: Mecanique.PLACEMENT_OUVRIERS },
    { label: 'Deck building', value: Mecanique.DECK_BUILDING },
    { label: 'Draft', value: Mecanique.DRAFT },
    { label: 'Enchères', value: Mecanique.ENCHERES },
    { label: 'Rôle', value: Mecanique.ROLE },
    { label: 'Stratégie', value: Mecanique.STRATEGIE },
    { label: 'Déduction', value: Mecanique.DEDUCTION },
    { label: 'Dés', value: Mecanique.DES },
    { label: 'Cartes', value: Mecanique.CARTES }
  ];

  isEdit = false;
  id!: number;
  error = '';

  constructor(
    private jeuService: JeuService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEdit = true;
      this.id = Number(id);

      this.jeuService.getJeu(this.id).subscribe(jeu => {
        this.jeu = {
          ...jeu,
          mecanique: this.normalizeMecanique(jeu.mecanique)
        };
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/jeux']);
  }

  onSubmit(): void {
    this.error = '';

    const jeuToSend: Jeu = {
      ...this.jeu,
      anneePublication: Number(this.jeu.anneePublication),
      nbJoueursMin: Number(this.jeu.nbJoueursMin),
      nbJoueursMax: Number(this.jeu.nbJoueursMax),
      dureeMin: Number(this.jeu.dureeMin),
      dureeMax: Number(this.jeu.dureeMax),
      mecanique: this.normalizeMecanique(this.jeu.mecanique)
    };

    if (this.isEdit) {
      this.jeuService.updateJeu(this.id, jeuToSend).subscribe({
        next: () => {
          this.router.navigate(['/jeux']);
        },
        error: error => {
          console.error('Erreur modification jeu :', error);
          this.error = 'Erreur lors de la modification du jeu.';
        }
      });
    } else {
      this.jeuService.createJeu(jeuToSend).subscribe({
        next: () => {
          this.router.navigate(['/jeux']);
        },
        error: error => {
          console.error('Erreur création jeu :', error);
          this.error = 'Erreur lors de la création du jeu.';
        }
      });
    }
  }

  private normalizeMecanique(value: string): string {
    if (!value) {
      return Mecanique.COOPERATION;
    }

    const normalized = value.toLowerCase();

    const match = this.mecaniques.find(mecanique =>
      mecanique.value === normalized
    );

    return match?.value ?? normalized;
  }
}