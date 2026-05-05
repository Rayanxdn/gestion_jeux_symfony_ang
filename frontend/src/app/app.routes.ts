import { Routes } from '@angular/router';
import { AboutComponent } from './about/about.component';
import { JeuxListComponent } from './jeux/jeux-list/jeux-list.component';
import { JeuDetailComponent } from './jeux/jeu-detail/jeu-detail.component';
import { JeuFormComponent } from './jeux/jeu-form/jeu-form.component';
import { PartiesListComponent } from './parties/parties-list/parties-list.component';
import { PartieDetailComponent } from './parties/partie-detail/partie-detail.component';
import { PartieFormComponent } from './parties/partie-form/partie-form.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'about', component: AboutComponent },
  { path: 'jeux', component: JeuxListComponent },
  { path: 'jeux/new', component: JeuFormComponent },
  { path: 'jeux/:id', component: JeuDetailComponent },
  { path: 'jeux/:id/edit', component: JeuFormComponent },
  { path: 'parties', component: PartiesListComponent },
  { path: 'parties/new', component: PartieFormComponent },
  { path: 'parties/:id', component: PartieDetailComponent },
  { path: 'parties/:id/edit', component: PartieFormComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];