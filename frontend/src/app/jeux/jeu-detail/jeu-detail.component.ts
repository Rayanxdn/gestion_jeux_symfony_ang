import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { JeuService, Jeu } from '../../services/jeu.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-jeu-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './jeu-detail.component.html',
  styleUrl: './jeu-detail.component.scss'
})
export class JeuDetailComponent implements OnInit {
  jeu$!: Observable<Jeu>;

  constructor(
    private jeuService: JeuService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.jeu$ = this.jeuService.getJeu(id);
  }
}
