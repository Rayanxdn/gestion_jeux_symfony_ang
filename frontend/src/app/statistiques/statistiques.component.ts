import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';

import { JeuService } from '../services/jeu.service';
import { PartieService } from '../services/partie.service';

import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

import * as L from 'leaflet';

interface RankingItem {
  label: string;
  count: number;
}

interface LocationGroup {
  key: string;
  ville: string;
  nomLieu: string;
  count: number;
  dureeMoyenne: number;
  jeux: string[];
  lat?: number;
  lng?: number;
  geocoded: boolean;
}

@Component({
  selector: 'app-statistiques',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatChipsModule
  ],
  templateUrl: './statistiques.component.html',
  styleUrl: './statistiques.component.scss'
})
export class StatistiquesComponent implements OnInit, AfterViewInit, OnDestroy {
  jeux: any[] = [];
  parties: any[] = [];

  totalJeux = 0;
  totalParties = 0;
  dureeMoyenne = 0;
  joueursMoyens = 0;

  jeuLePlusJoue = 'Aucun';
  villeLaPlusActive = 'Aucune';
  lieuLePlusFrequent = 'Aucun';
  mecaniquePrincipale = 'Aucune';

  topJeux: RankingItem[] = [];
  topVilles: RankingItem[] = [];
  topLieux: RankingItem[] = [];

  locationGroups: LocationGroup[] = [];
  geocodingMessage = 'Chargement de la carte...';

  private map?: L.Map;
  private markersLayer?: L.LayerGroup;
  private mapReady = false;

  // Cache en mémoire pour éviter les requêtes répétées
  private geoCache = new Map<string, { lat: number; lng: number } | null>();

  constructor(
    private jeuService: JeuService,
    private partieService: PartieService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    forkJoin({
      jeuxResponse: this.jeuService.getJeux(),
      partiesResponse: this.partieService.getParties()
    }).subscribe({
      next: ({ jeuxResponse, partiesResponse }) => {
        this.jeux = this.extractCollection(jeuxResponse);
        this.parties = this.extractCollection(partiesResponse);

        this.computeStatistics();
        // Grouper par ville uniquement pour réduire le nombre de requêtes géocodage
        this.prepareLocationsByVille();

        this.changeDetector.detectChanges();

        if (this.mapReady) {
          this.geocodeLocationsAndRenderMap();
        }
      },
      error: error => {
        console.error('Erreur chargement statistiques :', error);
        this.geocodingMessage = 'Impossible de charger les données statistiques.';
        this.changeDetector.detectChanges();
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initMap();
      this.mapReady = true;

      if (this.locationGroups.length > 0) {
        this.geocodeLocationsAndRenderMap();
      }

      this.changeDetector.detectChanges();
    }, 0);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private extractCollection(response: any): any[] {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.member)) return response.member;
    if (Array.isArray(response['hydra:member'])) return response['hydra:member'];
    return [];
  }

  private computeStatistics(): void {
    this.totalJeux = this.jeux.length;
    this.totalParties = this.parties.length;

    this.dureeMoyenne = this.average(
      this.parties.map(partie => Number(partie.duree) || 0)
    );

    this.joueursMoyens = this.average(
      this.parties.map(partie => Number(partie.nbJoueurs) || 0)
    );

    const jeuxByIri = this.createJeuxByIriMap();
    const jeuCounter = new Map<string, number>();
    const villeCounter = new Map<string, number>();
    const lieuCounter = new Map<string, number>();
    const mecaniqueCounter = new Map<string, number>();

    for (const partie of this.parties) {
      const jeuNom = this.resolveJeuName(partie.jeu, jeuxByIri);
      this.incrementCounter(jeuCounter, jeuNom);
      if (partie.ville) this.incrementCounter(villeCounter, partie.ville);
      if (partie.nomLieu) this.incrementCounter(lieuCounter, `${partie.nomLieu} — ${partie.ville}`);
    }

    for (const jeu of this.jeux) {
      if (jeu.mecanique) this.incrementCounter(mecaniqueCounter, jeu.mecanique);
    }

    this.topJeux = this.toRanking(jeuCounter, 5);
    this.topVilles = this.toRanking(villeCounter, 5);
    this.topLieux = this.toRanking(lieuCounter, 5);

    this.jeuLePlusJoue = this.topJeux[0]?.label ?? 'Aucun';
    this.villeLaPlusActive = this.topVilles[0]?.label ?? 'Aucune';
    this.lieuLePlusFrequent = this.topLieux[0]?.label ?? 'Aucun';
    this.mecaniquePrincipale = this.toRanking(mecaniqueCounter, 1)[0]?.label ?? 'Aucune';
  }

  // Grouper par ville uniquement → beaucoup moins de requêtes géocodage
  private prepareLocationsByVille(): void {
    const jeuxByIri = this.createJeuxByIriMap();
    const groups = new Map<string, any[]>();

    for (const partie of this.parties) {
      const ville = this.normalizeText(partie.ville);
      if (!ville) continue;

      if (!groups.has(ville)) groups.set(ville, []);
      groups.get(ville)?.push(partie);
    }

    this.locationGroups = Array.from(groups.entries()).map(([ville, groupParties]) => {
      const lieux = [...new Set(groupParties.map(p => p.nomLieu).filter(Boolean))];
      const jeux = Array.from(
        new Set(groupParties.map(partie => this.resolveJeuName(partie.jeu, jeuxByIri)))
      );

      return {
        key: ville,
        ville: groupParties[0].ville,
        nomLieu: lieux.join(', ') || 'Plusieurs lieux',
        count: groupParties.length,
        dureeMoyenne: this.average(groupParties.map(p => Number(p.duree) || 0)),
        jeux,
        geocoded: false
      };
    });
  }

  private initMap(): void {
    if (this.map) return;

    this.map = L.map('parties-map', {
      center: [46.603354, 1.888334],
      zoom: 5,
      scrollWheelZoom: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.markersLayer = L.layerGroup().addTo(this.map);
  }

  private async geocodeLocationsAndRenderMap(): Promise<void> {
    if (!this.map || !this.markersLayer) return;

    this.geocodingMessage = `Géocodage de ${this.locationGroups.length} ville(s)...`;
    this.changeDetector.detectChanges();

    const geocodedLocations: LocationGroup[] = [];

    for (const location of this.locationGroups) {
      // Vérifier d'abord localStorage puis cache mémoire
      const cacheKey = `geo:${location.ville}, France`;
      const cached = this.geoCache.get(cacheKey)
        ?? this.getFromLocalStorage(cacheKey);

      if (cached !== undefined) {
        if (cached) {
          location.lat = cached.lat;
          location.lng = cached.lng;
          location.geocoded = true;
          geocodedLocations.push(location);
        }
        // Pas de delay si on utilise le cache
        continue;
      }

      const coordinates = await this.fetchCoordinates(`${location.ville}, France`);
      this.geoCache.set(cacheKey, coordinates);

      if (coordinates) {
        location.lat = coordinates.lat;
        location.lng = coordinates.lng;
        location.geocoded = true;
        geocodedLocations.push(location);
      }

      // Delay uniquement pour les vraies requêtes HTTP
      await this.delay(1100);
    }

    this.renderMarkers(geocodedLocations);

    this.geocodingMessage = geocodedLocations.length === 0
      ? `Aucun lieu n'a pu être placé sur la carte.`
      : `${geocodedLocations.length} ville(s) affichée(s) sur la carte.`;

    this.changeDetector.detectChanges();
  }

  private getFromLocalStorage(key: string): { lat: number; lng: number } | null | undefined {
    try {
      const cached = localStorage.getItem(key);
      if (cached) {
        const parsed = JSON.parse(cached);
        this.geoCache.set(key, parsed);
        return parsed;
      }
    } catch {}
    return undefined;
  }

  private async fetchCoordinates(query: string): Promise<{ lat: number; lng: number } | null> {
    const cacheKey = `geo:${query}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {}
    }

    const params = new URLSearchParams({
      q: query,
      format: 'json',
      limit: '1',
      countrycodes: 'fr'
    });

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params.toString()}`
      );
      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0) return null;

      const coordinates = {
        lat: Number(data[0].lat),
        lng: Number(data[0].lon)
      };

      localStorage.setItem(cacheKey, JSON.stringify(coordinates));
      return coordinates;
    } catch {
      return null;
    }
  }

  private renderMarkers(locations: LocationGroup[]): void {
    if (!this.map || !this.markersLayer) return;

    this.markersLayer.clearLayers();
    const bounds: L.LatLngTuple[] = [];

    for (const location of locations) {
      if (location.lat === undefined || location.lng === undefined) continue;

      const markerIcon = L.divIcon({
        className: 'custom-map-marker',
        html: '🎲',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18]
      });

      const marker = L.marker([location.lat, location.lng], { icon: markerIcon });

      marker.bindPopup(`
        <strong>${location.ville}</strong><br>
        Lieux : ${location.nomLieu}<br>
        ${location.count} partie(s)<br>
        Durée moyenne : ${location.dureeMoyenne} min<br>
        Jeux : ${location.jeux.slice(0, 4).join(', ')}
      `);

      marker.addTo(this.markersLayer);
      bounds.push([location.lat, location.lng]);
    }

    if (bounds.length > 0) {
      this.map.fitBounds(L.latLngBounds(bounds), {
        padding: [32, 32],
        maxZoom: 13
      });
    }
  }

  private createJeuxByIriMap(): Map<string, any> {
    const jeuxByIri = new Map<string, any>();
    for (const jeu of this.jeux) {
      if (jeu['@id']) jeuxByIri.set(jeu['@id'], jeu);
      if (jeu.id) jeuxByIri.set(`/api/jeus/${jeu.id}`, jeu);
    }
    return jeuxByIri;
  }

  private resolveJeuName(jeu: any, jeuxByIri: Map<string, any>): string {
    if (!jeu) return 'Jeu inconnu';
    if (typeof jeu === 'object') return jeu.nom ?? 'Jeu inconnu';
    if (typeof jeu === 'string') return jeuxByIri.get(jeu)?.nom ?? jeu;
    return 'Jeu inconnu';
  }

  private incrementCounter(counter: Map<string, number>, key: string): void {
    counter.set(key, (counter.get(key) ?? 0) + 1);
  }

  private toRanking(counter: Map<string, number>, limit: number): RankingItem[] {
    return Array.from(counter.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  private average(values: number[]): number {
    const validValues = values.filter(value => value > 0);
    if (validValues.length === 0) return 0;
    const total = validValues.reduce((sum, value) => sum + value, 0);
    return Math.round(total / validValues.length);
  }

  private normalizeText(value: string): string {
    return value?.trim() ?? '';
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}