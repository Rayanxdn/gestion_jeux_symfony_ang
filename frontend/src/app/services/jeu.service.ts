import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Jeu {
  id?: number;
  nom: string;
  auteur: string;
  editeur: string;
  anneePublication: number;
  nbJoueursMin: number;
  nbJoueursMax: number;
  dureeMin: number;
  dureeMax: number;
  mecanique: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class JeuService {
  private apiUrl = 'http://localhost:8082/api/jeus';
  private headers = new HttpHeaders({'Content-Type': 'application/ld+json'});
  private headersPatch = new HttpHeaders({'Content-Type': 'application/merge-patch+json'});

  constructor(private http: HttpClient) {}

  getJeux(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getJeu(id: number): Observable<Jeu> {
    return this.http.get<Jeu>(`${this.apiUrl}/${id}`);
  }

  createJeu(jeu: Jeu): Observable<Jeu> {
    return this.http.post<Jeu>(this.apiUrl, jeu, { headers: this.headers });
  }

  updateJeu(id: number, jeu: Jeu): Observable<Jeu> {
    return this.http.patch<Jeu>(`${this.apiUrl}/${id}`, jeu, { headers: this.headersPatch });
  }

  deleteJeu(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}