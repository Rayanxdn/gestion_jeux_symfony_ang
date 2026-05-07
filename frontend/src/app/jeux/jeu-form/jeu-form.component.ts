import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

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
    { label: `Placement d'ouvriers`, value: Mecanique.PLACEMENT_OUVRIERS },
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
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEdit = true;
      this.id = Number(id);

      this.jeuService.getJeu(this.id).subscribe({
        next: jeu => {
          this.jeu = {
            ...jeu,
            mecanique: this.normalizeMecanique(jeu.mecanique)
          };
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = `Impossible de charger les informations du jeu.`;
          this.cdr.detectChanges();
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/jeux']);
  }

  onSubmit(): void {
    this.error = '';

    const validationError = this.validateJeu();
    if (validationError) {
      this.error = validationError;
      return;
    }

    const jeuToSend: Jeu = {
      ...this.jeu,
      anneePublication: Number(this.jeu.anneePublication),
      nbJoueursMin: Number(this.jeu.nbJoueursMin),
      nbJoueursMax: Number(this.jeu.nbJoueursMax),
      dureeMin: Number(this.jeu.dureeMin),
      dureeMax: Number(this.jeu.dureeMax),
      mecanique: this.normalizeMecanique(this.jeu.mecanique)
    };

    const request = this.isEdit
      ? this.jeuService.updateJeu(this.id, jeuToSend)
      : this.jeuService.createJeu(jeuToSend);

    request.subscribe({
      next: () => {
        this.cdr.detectChanges();
        this.router.navigate(['/jeux']);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) {
          this.error = `Les données du jeu sont invalides. Vérifiez les champs du formulaire.`;
        } else if (error.status === 401) {
          this.error = `Vous devez être connecté pour effectuer cette action.`;
        } else if (error.status === 403) {
          this.error = `Seul un administrateur peut ajouter, modifier ou supprimer un jeu.`;
        } else if (error.status === 0) {
          this.error = `Impossible de contacter le serveur. Vérifiez que Symfony est lancé.`;
        } else {
          this.error = this.isEdit
            ? `Erreur lors de la modification du jeu.`
            : `Erreur lors de la création du jeu.`;
        }
        this.cdr.detectChanges();
      }
    });
  }

  private validateJeu(): string {
    if (!this.jeu.nom.trim()) return `Veuillez renseigner le nom du jeu.`;
    if (!this.jeu.auteur.trim()) return `Veuillez renseigner l'auteur du jeu.`;
    if (!this.jeu.editeur.trim()) return `Veuillez renseigner l'éditeur du jeu.`;
    if (!this.jeu.description.trim()) return `Veuillez renseigner une description.`;
    if (!this.jeu.mecanique) return `Veuillez choisir une mécanique.`;
    if (Number(this.jeu.anneePublication) <= 0) return `L'année de publication doit être positive.`;
    if (Number(this.jeu.nbJoueursMin) <= 0 || Number(this.jeu.nbJoueursMax) <= 0) return `Le nombre de joueurs doit être positif.`;
    if (Number(this.jeu.nbJoueursMin) > Number(this.jeu.nbJoueursMax)) return `Le nombre de joueurs minimum ne peut pas dépasser le maximum.`;
    if (Number(this.jeu.dureeMin) <= 0 || Number(this.jeu.dureeMax) <= 0) return `La durée doit être positive.`;
    if (Number(this.jeu.dureeMin) > Number(this.jeu.dureeMax)) return `La durée minimum ne peut pas dépasser la durée maximum.`;
    return '';
  }

  private normalizeMecanique(value: string): string {
    if (!value) return Mecanique.COOPERATION;
    const normalized = value.toLowerCase();
    const match = this.mecaniques.find(mecanique => mecanique.value === normalized);
    return match?.value ?? normalized;
  }
}