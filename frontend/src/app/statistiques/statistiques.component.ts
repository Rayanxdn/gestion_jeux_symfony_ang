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
        this.prepareLocations();

        console.log('Stats calculées :', {
          totalJeux: this.totalJeux,
          totalParties: this.totalParties,
          dureeMoyenne: this.dureeMoyenne,
          joueursMoyens: this.joueursMoyens,
          jeuLePlusJoue: this.jeuLePlusJoue,
          villeLaPlusActive: this.villeLaPlusActive,
          lieuLePlusFrequent: this.lieuLePlusFrequent,
          topJeux: this.topJeux,
          topVilles: this.topVilles,
          topLieux: this.topLieux
        });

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
    if (!response) {
      return [];
    }

    if (Array.isArray(response)) {
      return response;
    }

    if (Array.isArray(response.member)) {
      return response.member;
    }

    if (Array.isArray(response['hydra:member'])) {
      return response['hydra:member'];
    }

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

      if (partie.ville) {
        this.incrementCounter(villeCounter, partie.ville);
      }

      if (partie.nomLieu) {
        this.incrementCounter(lieuCounter, `${partie.nomLieu} — ${partie.ville}`);
      }
    }

    for (const jeu of this.jeux) {
      if (jeu.mecanique) {
        this.incrementCounter(mecaniqueCounter, jeu.mecanique);
      }
    }

    this.topJeux = this.toRanking(jeuCounter, 5);
    this.topVilles = this.toRanking(villeCounter, 5);
    this.topLieux = this.toRanking(lieuCounter, 5);

    this.jeuLePlusJoue = this.topJeux[0]?.label ?? 'Aucun';
    this.villeLaPlusActive = this.topVilles[0]?.label ?? 'Aucune';
    this.lieuLePlusFrequent = this.topLieux[0]?.label ?? 'Aucun';
    this.mecaniquePrincipale = this.toRanking(mecaniqueCounter, 1)[0]?.label ?? 'Aucune';
  }

  private prepareLocations(): void {
    const jeuxByIri = this.createJeuxByIriMap();
    const groups = new Map<string, any[]>();

    for (const partie of this.parties) {
      const ville = this.normalizeText(partie.ville);
      const nomLieu = this.normalizeText(partie.nomLieu);

      if (!ville) {
        continue;
      }

      const key = `${nomLieu || 'Lieu non précisé'}|${ville}`;

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key)?.push(partie);
    }

    this.locationGroups = Array.from(groups.entries()).map(([key, groupParties]) => {
      const first = groupParties[0];

      const jeux = Array.from(
        new Set(
          groupParties.map(partie => this.resolveJeuName(partie.jeu, jeuxByIri))
        )
      );

      return {
        key,
        ville: first.ville,
        nomLieu: first.nomLieu || 'Lieu non précisé',
        count: groupParties.length,
        dureeMoyenne: this.average(
          groupParties.map(partie => Number(partie.duree) || 0)
        ),
        jeux,
        geocoded: false
      };
    });
  }

  private initMap(): void {
    if (this.map) {
      return;
    }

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
    if (!this.map || !this.markersLayer) {
      return;
    }

    this.geocodingMessage = 'Géocodage des lieux en cours...';
    this.changeDetector.detectChanges();

    const geocodedLocations: LocationGroup[] = [];

    for (const location of this.locationGroups) {
      const coordinates = await this.geocodeLocation(location);

      if (coordinates) {
        location.lat = coordinates.lat;
        location.lng = coordinates.lng;
        location.geocoded = true;
        geocodedLocations.push(location);
      }

      await this.delay(1100);
    }

    this.renderMarkers(geocodedLocations);

    if (geocodedLocations.length === 0) {
      this.geocodingMessage = 'Aucun lieu n’a pu être placé sur la carte.';
    } else {
      this.geocodingMessage = `${geocodedLocations.length} lieu(x) affiché(s) sur la carte.`;
    }

    this.changeDetector.detectChanges();
  }

  private async geocodeLocation(
    location: LocationGroup
  ): Promise<{ lat: number; lng: number } | null> {
    const preciseQuery = `${location.nomLieu}, ${location.ville}, France`;
    const cityQuery = `${location.ville}, France`;

    return await this.fetchCoordinates(preciseQuery)
      ?? await this.fetchCoordinates(cityQuery);
  }

  private async fetchCoordinates(
    query: string
  ): Promise<{ lat: number; lng: number } | null> {
    const cacheKey = `geo:${query}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
      return JSON.parse(cached);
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

      if (!Array.isArray(data) || data.length === 0) {
        return null;
      }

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
    if (!this.map || !this.markersLayer) {
      return;
    }

    this.markersLayer.clearLayers();

    const bounds: L.LatLngTuple[] = [];

    for (const location of locations) {
      if (location.lat === undefined || location.lng === undefined) {
        continue;
      }

      const markerIcon = L.divIcon({
        className: 'custom-map-marker',
        html: '🎲',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18]
      });

      const marker = L.marker([location.lat, location.lng], {
        icon: markerIcon
      });

      marker.bindPopup(`
        <strong>${location.nomLieu}</strong><br>
        ${location.ville}<br>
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
      if (jeu['@id']) {
        jeuxByIri.set(jeu['@id'], jeu);
      }

      if (jeu.id) {
        jeuxByIri.set(`/api/jeus/${jeu.id}`, jeu);
      }
    }

    return jeuxByIri;
  }

  private resolveJeuName(jeu: any, jeuxByIri: Map<string, any>): string {
    if (!jeu) {
      return 'Jeu inconnu';
    }

    if (typeof jeu === 'object') {
      return jeu.nom ?? 'Jeu inconnu';
    }

    if (typeof jeu === 'string') {
      return jeuxByIri.get(jeu)?.nom ?? jeu;
    }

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

    if (validValues.length === 0) {
      return 0;
    }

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