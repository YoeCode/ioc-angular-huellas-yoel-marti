import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  catchError,
  map,
  Observable,
  of,
  shareReplay,
  startWith,
  switchMap,
} from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { AnimalApi } from '../models/animal-api.model';
import { Animal, FiltresAnimals } from '../models/animal.model';
import { EstatAnimals } from '../models/estat-animals.model';
import { adaptaAnimal } from '../adapters/animal.adapter';

@Injectable({
  providedIn: 'root',
})
export class AnimalsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/animals`;

  private readonly criteris = new BehaviorSubject<FiltresAnimals>({
    text: '',
    categoria: '',
  });

  readonly estat$: Observable<EstatAnimals> = this.criteris.pipe(
    switchMap(filtres =>
      this.obtenirAnimals().pipe(
        map(animals => {
          const text = filtres.text.trim().toLocaleLowerCase('ca');

          const filtrats = animals.filter(animal =>
            animal.nom.toLocaleLowerCase('ca').includes(text)
            && (
              !filtres.categoria
              || animal.categoria === filtres.categoria
            )
          );

          return {
            estat: 'exit',
            animals: filtrats,
          } as EstatAnimals;
        }),
        startWith<EstatAnimals>({
          estat: 'carregant',
        }),
        catchError(() =>
          of<EstatAnimals>({
            estat: 'error',
            missatge:
              'No s’han pogut carregar els animals. Comprova que l’API estigui en marxa.',
          })
        ),
      )
    ),
    shareReplay({
      bufferSize: 1,
      refCount: true,
    }),
  );

  obtenirAnimals(): Observable<Animal[]> {
    return this.http.get<AnimalApi[]>(this.url).pipe(
      map(animals => animals.map(adaptaAnimal)),
    );
  }

  obtenirAnimal(id: number): Observable<Animal> {
  return this.http
    .get<AnimalApi>(`${this.url}/${id}`)
    .pipe(
      map(adaptaAnimal),
    );
}

  crearAnimal(animal: Omit<Animal, 'id'>): Observable<Animal> {
  const dadesApi: Omit<AnimalApi, 'id'> = {
    name: animal.nom.trim(),
    description: animal.descripcio.trim(),
    species: animal.categoria.toLowerCase(),
    arrival_date: animal.dataArribada,
    location: animal.ubicacio.trim(),
    age: String(animal.edat),
    featured: animal.destacat ?? false,
  };

  return this.http.post<AnimalApi>(this.url, dadesApi).pipe(
    map(adaptaAnimal),
  );
}

  cercar(filtres: FiltresAnimals): void {
    this.criteris.next({
      text: filtres.text.trim(),
      categoria: filtres.categoria,
    });
  }

  reintentar(): void {
    this.criteris.next({ ...this.criteris.value });
  }
}