import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Partie {
  id?: number;
  dateDebut: string;
  ville: string;
  nomLieu: string;
  jeu: any;
  nbJoueurs: number;
  duree: number;
  commentaire: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartieService {
  private apiUrl = 'http://localhost:8082/api/parties';
  private headers = new HttpHeaders({'Content-Type': 'application/ld+json'});
  private headersPatch = new HttpHeaders({'Content-Type': 'application/merge-patch+json'});

  constructor(private http: HttpClient) {}

  getParties(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}?pagination=false`);
  }

  getPartie(id: number): Observable<Partie> {
    return this.http.get<Partie>(`${this.apiUrl}/${id}`);
  }

  createPartie(partie: Partie): Observable<Partie> {
    return this.http.post<Partie>(this.apiUrl, partie, { headers: this.headers });
  }

  updatePartie(id: number, partie: Partie): Observable<Partie> {
    return this.http.patch<Partie>(`${this.apiUrl}/${id}`, partie, { headers: this.headersPatch });
  }

  deletePartie(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
