import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { HttpErrorResponse, HttpClient } from '@angular/common/http';

import { PartieService, Partie } from '../../services/partie.service';
import { JeuService } from '../../services/jeu.service';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

@Component({
  selector: 'app-partie-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatAutocompleteModule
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
  error = '';

  villeControl = new FormControl('');
  villesSuggestions: string[] = [];

  constructor(
    private partieService: PartieService,
    private jeuService: JeuService,
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.jeux$ = this.jeuService.getJeux();

    // Autocomplétion ville
    this.villeControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        if (!value || value.length < 3) return of([]);
        return this.searchVilles(value);
      })
    ).subscribe(villes => {
      this.villesSuggestions = villes;
      this.cdr.detectChanges();
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.id = Number(id);

      this.partieService.getPartie(this.id).subscribe({
        next: partie => {
          this.partie = {
            ...partie,
            dateDebut: this.toDateTimeLocalValue(partie.dateDebut),
            jeu: this.resolveJeuIri(partie.jeu)
          };
          this.villeControl.setValue(this.partie.ville);
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = `Impossible de charger les informations de la partie.`;
          this.cdr.detectChanges();
        }
      });
    }
  }

  searchVilles(query: string): Observable<string[]> {
    const params = new URLSearchParams({
      q: query,
      format: 'json',
      limit: '5',
      countrycodes: 'fr',
      featureType: 'city'
    });

    return new Observable(observer => {
      fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`)
        .then(r => r.json())
        .then(data => {
          const villes = data
            .map((item: any) => item.display_name.split(',')[0].trim())
            .filter((v: string, i: number, arr: string[]) => arr.indexOf(v) === i);
          observer.next(villes);
          observer.complete();
        })
        .catch(() => {
          observer.next([]);
          observer.complete();
        });
    });
  }

  onVilleSelected(ville: string): void {
    this.partie.ville = ville;
  }

  onVilleInput(event: any): void {
    this.partie.ville = event.target.value;
  }

  resolveJeuIri(jeu: any): string {
    if (!jeu) return '';
    if (typeof jeu === 'string') return jeu;
    if (jeu['@id']) return jeu['@id'];
    if (jeu.id) return `/api/jeus/${jeu.id}`;
    return '';
  }

  toDateTimeLocalValue(value: string): string {
    if (!value) return '';
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16);
  }

  goBack(): void {
    this.router.navigate(['/parties']);
  }

  onSubmit(): void {
    this.error = '';

    const validationError = this.validatePartie();
    if (validationError) {
      this.error = validationError;
      return;
    }

    const partieToSend = {
      ...this.partie,
      nbJoueurs: Number(this.partie.nbJoueurs),
      duree: Number(this.partie.duree),
      dateDebut: new Date(this.partie.dateDebut).toISOString()
    };

    const request = this.isEdit
      ? this.partieService.updatePartie(this.id, partieToSend)
      : this.partieService.createPartie(partieToSend);

    request.subscribe({
      next: () => {
        this.cdr.detectChanges();
        this.router.navigate(['/parties']);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) {
          this.error = `Les données de la partie sont invalides. Vérifiez les champs du formulaire.`;
        } else if (error.status === 401) {
          this.error = `Vous devez être connecté pour ajouter ou modifier une partie.`;
        } else if (error.status === 403) {
          this.error = `Vous ne pouvez modifier que vos propres parties.`;
        } else if (error.status === 0) {
          this.error = `Impossible de contacter le serveur. Vérifiez que Symfony est lancé.`;
        } else {
          this.error = this.isEdit
            ? `Erreur lors de la modification de la partie.`
            : `Erreur lors de la création de la partie.`;
        }
        this.cdr.detectChanges();
      }
    });
  }

  private validatePartie(): string {
    if (!this.partie.dateDebut) return `Veuillez renseigner la date et l'heure de la partie.`;
    if (Number.isNaN(new Date(this.partie.dateDebut).getTime())) return `La date saisie est invalide.`;
    if (!this.partie.ville.trim()) return `Veuillez renseigner la ville.`;
    if (!this.partie.nomLieu.trim()) return `Veuillez renseigner le nom du lieu.`;
    if (!this.partie.jeu) return `Veuillez choisir le jeu joué.`;
    if (Number(this.partie.nbJoueurs) <= 0) return `Le nombre de joueurs doit être positif.`;
    if (Number(this.partie.duree) <= 0) return `La durée doit être positive.`;
    return '';
  }
}