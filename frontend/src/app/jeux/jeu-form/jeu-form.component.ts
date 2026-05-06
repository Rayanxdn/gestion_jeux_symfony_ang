import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { JeuService, Jeu } from '../../services/jeu.service';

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
    mecanique: '',
    description: ''
  };

  mecaniques = [
    'COOPERATION',
    'PLACEMENT_OUVRIERS',
    'DECK_BUILDING',
    'DRAFT',
    'ENCHERES',
    'CARTES'
  ];

  isEdit = false;
  id!: number;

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
        this.jeu = jeu;
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/jeux']);
  }

  onSubmit(): void {
    if (this.isEdit) {
      this.jeuService.updateJeu(this.id, this.jeu).subscribe(() => {
        this.router.navigate(['/jeux']);
      });
    } else {
      this.jeuService.createJeu(this.jeu).subscribe(() => {
        this.router.navigate(['/jeux']);
      });
    }
  }
}