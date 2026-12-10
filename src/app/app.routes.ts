import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'inici',
  },
  {
    path: 'inici',
    title: 'Inici · Huellas',
    loadComponent: () =>
      import('./pages/inici/inici.component')
        .then(m => m.IniciComponent),
  },
  {
    path: 'animals',
    title: 'Animals · Huellas',
    loadComponent: () =>
      import('./pages/cataleg/cataleg.component')
        .then(m => m.CatalegComponent),
  },
  {
    path: 'animals/:id',
    title: 'Detall de l’animal · Huellas',
    loadComponent: () =>
      import('./pages/detall-animal/detall-animal.component')
        .then(m => m.DetallAnimalComponent),
  },
    {
    path: 'login',
    title: 'Accés · Huellas',
    loadComponent: () =>
      import('./pages/login/login.component')
        .then(m => m.LoginComponent),
  },
  {
    path: 'gestio',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/gestio/gestio.routes')
        .then(m => m.GESTIO_ROUTES),
  },
  {
    path: '**',
    redirectTo: 'inici',
  },
];