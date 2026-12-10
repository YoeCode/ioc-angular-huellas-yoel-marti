import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, distinctUntilChanged, map, of, switchMap } from 'rxjs';

import { Animal } from '../../models/animal.model';
import { AnimalsService } from '../../services/animals.service';
import { EtiquetaEspecieComponent } from '../../components/etiqueta-especie/etiqueta-especie.component';

@Component({
  selector: 'app-detall-animal',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    EtiquetaEspecieComponent,
  ],
  templateUrl: './detall-animal.component.html',
  styleUrl: './detall-animal.component.scss',
})
export class DetallAnimalComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly animalsService = inject(AnimalsService);
  private readonly canviDetector = inject(ChangeDetectorRef);

  public animal: Animal | null = null;
  public carregant = true;
  public missatgeError = '';
  public pestanya: 'detall' | 'ubicacio' | 'data' = 'detall';

  constructor() {
    this.route.paramMap.pipe(
      map(params => params.get('id')),
      distinctUntilChanged(),

      switchMap(valor => {
        this.carregant = true;
        this.animal = null;
        this.missatgeError = '';
        this.canviDetector.markForCheck();

        const id = Number(valor);

        if (!Number.isSafeInteger(id) || id <= 0) {
          this.missatgeError = 'L’identificador de l’animal no és vàlid.';
          return of(null);
        }

        return this.animalsService.obtenirAnimal(id).pipe(
          catchError(error => {
            this.missatgeError = error.status === 404
              ? 'No s’ha trobat aquest animal.'
              : 'No s’ha pogut carregar l’animal. Comprova l’API.';

            return of(null);
          }),
        );
      }),

      takeUntilDestroyed(),
    ).subscribe(animal => {
      this.animal = animal;
      this.carregant = false;
      this.canviDetector.markForCheck();
    });
    this.route.queryParamMap
  .pipe(takeUntilDestroyed())
  .subscribe(params => {
    const tab = params.get('tab');

    this.pestanya =
      tab === 'ubicacio' || tab === 'data'
        ? tab
        : 'detall';

    this.canviDetector.markForCheck();
  });
  }
}