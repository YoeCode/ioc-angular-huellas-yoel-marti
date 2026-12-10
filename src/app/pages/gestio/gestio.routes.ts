import { Routes } from '@angular/router';

export const GESTIO_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'nou',
  },
  {
    path: 'nou',
    title: 'Nou animal · Huellas',
    loadComponent: () =>
      import('./nou-animal-page/nou-animal-page.component')
        .then(m => m.NouAnimalPageComponent),
  },
];