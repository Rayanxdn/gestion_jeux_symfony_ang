import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { JeuService } from '../../services/jeu.service';
import { AuthService } from '../../services/auth.service';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-jeux-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatTableModule,
    MatChipsModule
  ],
  templateUrl: './jeux-list.component.html',
  styleUrl: './jeux-list.component.scss'
})
export class JeuxListComponent implements OnInit {
  jeux$!: Observable<any>;

  displayedColumns = ['nom', 'auteur', 'editeur', 'annee', 'mecanique', 'actions'];

  constructor(
    private jeuService: JeuService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadJeux();
  }

  loadJeux(): void {
    this.jeux$ = this.jeuService.getJeux();
  }

  deleteJeu(id: number): void {
    const confirmation = confirm('Voulez-vous vraiment supprimer ce jeu ?');

    if (!confirmation) {
      return;
    }

    this.jeuService.deleteJeu(id).subscribe(() => {
      this.loadJeux();
    });
  }
}