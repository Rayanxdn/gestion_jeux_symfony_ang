import { Routes } from '@angular/router';
import { AboutComponent } from './about/about.component';
import { StatistiquesComponent } from './statistiques/statistiques.component';
import { RecommendationsComponent } from './recommendations/recommendations.component';
import { HistoryComponent } from './history/history.component';
import { JeuxListComponent } from './jeux/jeux-list/jeux-list.component';
import { JeuDetailComponent } from './jeux/jeu-detail/jeu-detail.component';
import { JeuFormComponent } from './jeux/jeu-form/jeu-form.component';
import { PartiesListComponent } from './parties/parties-list/parties-list.component';
import { PartieDetailComponent } from './parties/partie-detail/partie-detail.component';
import { PartieFormComponent } from './parties/partie-form/partie-form.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'about', component: AboutComponent },
  { path: 'statistiques', component: StatistiquesComponent, canActivate: [authGuard] },
  { path: 'recommendations', component: RecommendationsComponent },
  { path: 'history', component: HistoryComponent, canActivate: [authGuard] },

  { path: 'jeux', component: JeuxListComponent },
  { path: 'jeux/new', component: JeuFormComponent, canActivate: [adminGuard] },
  { path: 'jeux/:id', component: JeuDetailComponent },
  { path: 'jeux/:id/edit', component: JeuFormComponent, canActivate: [adminGuard] },

  { path: 'parties', component: PartiesListComponent, canActivate: [authGuard] },
  { path: 'parties/new', component: PartieFormComponent, canActivate: [authGuard] },
  { path: 'parties/:id', component: PartieDetailComponent, canActivate: [authGuard] },
  { path: 'parties/:id/edit', component: PartieFormComponent, canActivate: [authGuard] },

  { path: '', redirectTo: 'jeux', pathMatch: 'full' }
];
