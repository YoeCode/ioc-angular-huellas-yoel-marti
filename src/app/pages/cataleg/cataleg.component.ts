import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';

import { Animal, FiltresAnimals } from '../../models/animal.model';
import { AnimalsService } from '../../services/animals.service';

import { LlistaAnimalsComponent } from '../../components/llista-animals/llista-animals.component';
import { FiltresAnimalsComponent } from '../../components/filtres-animals/filtres-animals.component';

@Component({
  selector: 'app-cataleg',
  standalone: true,
  imports: [
    LlistaAnimalsComponent,
    FiltresAnimalsComponent,
  ],
  templateUrl: './cataleg.component.html',
  styleUrl: './cataleg.component.scss',
})
export class CatalegComponent {
  private readonly animalsService = inject(AnimalsService);
  private readonly canviDetector = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  public animalsVisibles: Animal[] = [];
  public carregant = true;
  public missatgeError = '';

  public filtresActius: FiltresAnimals = {
    text: '',
    categoria: '',
  };

  constructor() {
    this.animalsService.estat$
      .pipe(takeUntilDestroyed())
      .subscribe(estat => {
        this.carregant = estat.estat === 'carregant';
        this.missatgeError = '';

        if (estat.estat === 'exit') {
          this.animalsVisibles = estat.animals;
        } else if (estat.estat === 'error') {
          this.missatgeError = estat.missatge;
          this.animalsVisibles = [];
        }

        this.canviDetector.markForCheck();
      });
      this.route.queryParamMap.pipe(
  map(params => {
    const categoria = params.get('categoria') ?? '';

    return {
      text: (params.get('text') ?? '').trim(),
      categoria: ['Gos', 'Gat', 'Conill'].includes(categoria)
        ? categoria
        : '',
    };
  }),

  distinctUntilChanged((anterior, actual) =>
    anterior.text === actual.text
    && anterior.categoria === actual.categoria
  ),

  takeUntilDestroyed(),
).subscribe(filtres => {
  this.filtresActius = filtres;
  this.animalsService.cercar(filtres);
  this.canviDetector.markForCheck();
});
  }

  public aplicaFiltres(filtres: FiltresAnimals): void {
  void this.router.navigate([], {
    relativeTo: this.route,
    queryParams: {
      text: filtres.text.trim() || null,
      categoria: filtres.categoria || null,
    },
  });
}

  public reintentar(): void {
    this.animalsService.reintentar();
  }

  public selecciona(animal: Animal): void {
    void this.router.navigate(['/animals', animal.id]);
  }
}