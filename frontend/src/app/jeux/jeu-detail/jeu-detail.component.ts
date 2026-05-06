import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { JeuService, Jeu } from '../../services/jeu.service';
import { AuthService } from '../../services/auth.service';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-jeu-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule
  ],
  templateUrl: './jeu-detail.component.html',
  styleUrl: './jeu-detail.component.scss'
})
export class JeuDetailComponent implements OnInit {
  jeu$!: Observable<Jeu>;

  constructor(
    private jeuService: JeuService,
    private route: ActivatedRoute,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.jeu$ = this.jeuService.getJeu(id);
  }
}