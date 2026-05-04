import { Routes } from '@angular/router';
import { AboutComponent } from './about/about.component';
import { JeuxListComponent } from './jeux/jeux-list/jeux-list.component';
import { JeuDetailComponent } from './jeux/jeu-detail/jeu-detail.component';
import { JeuFormComponent } from './jeux/jeu-form/jeu-form.component';

export const routes: Routes = [
  { path: 'about', component: AboutComponent },
  { path: 'jeux', component: JeuxListComponent },
  { path: 'jeux/new', component: JeuFormComponent },
  { path: 'jeux/:id', component: JeuDetailComponent },
  { path: 'jeux/:id/edit', component: JeuFormComponent },
  { path: '', redirectTo: 'jeux', pathMatch: 'full' }
];
