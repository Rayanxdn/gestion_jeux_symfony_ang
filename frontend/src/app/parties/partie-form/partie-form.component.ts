import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';

import { PartieService, Partie } from '../../services/partie.service';
import { JeuService } from '../../services/jeu.service';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-partie-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './partie-form.component.html',
  styleUrl: './partie-form.component.scss'
})
export class PartieFormComponent implements OnInit {
  partie: Partie = {
    dateDebut: '',
    ville: '',
    nomLieu: '',
    jeu: '',
    nbJoueurs: 2,
    duree: 30,
    commentaire: ''
  };

  jeux$!: Observable<any>;
  isEdit = false;
  id!: number;

  constructor(
    private partieService: PartieService,
    private jeuService: JeuService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.jeux$ = this.jeuService.getJeux();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEdit = true;
      this.id = Number(id);

      this.partieService.getPartie(this.id).subscribe(partie => {
        this.partie = {
          ...partie,
          dateDebut: this.toDateTimeLocalValue(partie.dateDebut),
          jeu: this.resolveJeuIri(partie.jeu)
        };
      });
    }
  }

  resolveJeuIri(jeu: any): string {
    if (!jeu) {
      return '';
    }

    if (typeof jeu === 'string') {
      return jeu;
    }

    if (jeu['@id']) {
      return jeu['@id'];
    }

    if (jeu.id) {
      return `/api/jeus/${jeu.id}`;
    }

    return '';
  }

  toDateTimeLocalValue(value: string): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);

    return localDate.toISOString().slice(0, 16);
  }

  goBack(): void {
    this.router.navigate(['/parties']);
  }

  onSubmit(): void {
    const partieToSend = {
      ...this.partie,
      dateDebut: new Date(this.partie.dateDebut).toISOString()
    };

    if (this.isEdit) {
      this.partieService.updatePartie(this.id, partieToSend).subscribe(() => {
        this.router.navigate(['/parties']);
      });
    } else {
      this.partieService.createPartie(partieToSend).subscribe(() => {
        this.router.navigate(['/parties']);
      });
    }
  }
}