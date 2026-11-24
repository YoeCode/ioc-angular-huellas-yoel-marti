import {
  AsyncValidatorFn,
  ValidationErrors,
} from '@angular/forms';
import {
  catchError,
  map,
  of,
  switchMap,
  take,
  timer,
} from 'rxjs';

import { AnimalsService } from '../services/animals.service';

export function cercaAnimalsValidator(
  animalsService: AnimalsService,
): AsyncValidatorFn {
  return control => {
    const text = String(control.value.text ?? '')
      .trim()
      .toLocaleLowerCase('ca');

    const categoria = String(control.value.categoria ?? '');

    if (text.length < 3) {
      return of(null);
    }

    return timer(400).pipe(
      switchMap(() => animalsService.obtenirAnimals()),

      map((animals): ValidationErrors | null => {
        const teResultats = animals.some(animal =>
          animal.nom.toLocaleLowerCase('ca').includes(text)
          && (!categoria || animal.categoria === categoria)
        );

        return teResultats
          ? null
          : { senseResultats: true };
      }),

      catchError(() =>
        of<ValidationErrors>({
          apiNoDisponible: true,
        })
      ),

      take(1),
    );
  };
}