import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PartieService } from '../../services/partie.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-parties-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './parties-list.component.html',
  styleUrl: './parties-list.component.scss'
})
export class PartiesListComponent implements OnInit {
  parties$!: Observable<any>;

  constructor(private partieService: PartieService) {}

  ngOnInit(): void {
    this.parties$ = this.partieService.getParties();
  }

  deletePartie(id: number): void {
    this.partieService.deletePartie(id).subscribe(() => {
      this.parties$ = this.partieService.getParties();
    });
  }
}