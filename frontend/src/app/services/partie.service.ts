import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Partie {
  id?: number;
  dateDebut: string;
  ville: string;
  nomLieu: string;
  jeu: string;
  nbJoueurs: number;
  duree: number;
  commentaire: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartieService {
  private apiUrl = 'http://localhost:8082/api/parties';

  constructor(private http: HttpClient) {}

  getParties(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getPartie(id: number): Observable<Partie> {
    return this.http.get<Partie>(`${this.apiUrl}/${id}`);
  }

  createPartie(partie: Partie): Observable<Partie> {
    return this.http.post<Partie>(this.apiUrl, partie);
  }

  updatePartie(id: number, partie: Partie): Observable<Partie> {
    return this.http.put<Partie>(`${this.apiUrl}/${id}`, partie);
  }

  deletePartie(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
