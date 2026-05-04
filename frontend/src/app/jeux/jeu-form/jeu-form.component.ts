import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { JeuService, Jeu } from '../../services/jeu.service';
import { Mecanique } from '../../services/mecanique.enum';

@Component({
  selector: 'app-jeu-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './jeu-form.component.html',
  styleUrl: './jeu-form.component.scss'
})
export class JeuFormComponent implements OnInit {
  jeu: Jeu = {
    nom: '',
    auteur: '',
    editeur: '',
    anneePublication: 2024,
    nbJoueursMin: 2,
    nbJoueursMax: 4,
    dureeMin: 30,
    dureeMax: 60,
    mecanique: '',
    description: ''
  };
  mecaniques = Object.values(Mecanique);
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
      this.jeuService.getJeu(this.id).subscribe(jeu => this.jeu = jeu);
    }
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
