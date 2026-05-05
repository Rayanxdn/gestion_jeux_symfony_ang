import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PartieService, Partie } from '../../services/partie.service';
import { JeuService } from '../../services/jeu.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-partie-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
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
      this.partieService.getPartie(this.id).subscribe(partie => this.partie = partie);
    }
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
