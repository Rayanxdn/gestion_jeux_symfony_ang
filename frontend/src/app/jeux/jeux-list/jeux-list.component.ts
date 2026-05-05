import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JeuService, Jeu } from '../../services/jeu.service';
import { AuthService } from '../../services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-jeux-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './jeux-list.component.html',
  styleUrl: './jeux-list.component.scss'
})
export class JeuxListComponent implements OnInit {
  jeux$!: Observable<any>;

  constructor(private jeuService: JeuService, public authService: AuthService) {}

  ngOnInit(): void {
    this.jeux$ = this.jeuService.getJeux();
  }

  deleteJeu(id: number): void {
    this.jeuService.deleteJeu(id).subscribe(() => {
      this.jeux$ = this.jeuService.getJeux();
    });
  }
}
