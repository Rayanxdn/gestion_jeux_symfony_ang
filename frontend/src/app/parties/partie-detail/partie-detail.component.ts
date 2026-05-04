import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PartieService, Partie } from '../../services/partie.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-partie-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './partie-detail.component.html',
  styleUrl: './partie-detail.component.scss'
})
export class PartieDetailComponent implements OnInit {
  partie$!: Observable<Partie>;

  constructor(
    private partieService: PartieService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.partie$ = this.partieService.getPartie(id);
  }
}