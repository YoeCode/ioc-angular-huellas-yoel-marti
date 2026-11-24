import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AnimalsService } from './animals.service';
import { API_BASE_URL } from '../config/api.config';
import { AnimalApi } from '../models/animal-api.model';
import { Animal } from '../models/animal.model';

const ANIMAL_API: AnimalApi = {
  id: 1,
  name: ' Luna ',
  description: ' Gossa tranquil·la i afectuosa. ',
  species: 'gos',
  arrival_date: '2026-09-12',
  location: ' Barcelona ',
  age: '4',
};

describe('AnimalsService: HTTP', () => {
  let servei: AnimalsService;
  let http: HttpTestingController;

  const url = `${API_BASE_URL}/animals`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    servei = TestBed.inject(AnimalsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('fa GET i normalitza la resposta de l’API', () => {
    let resultat: Animal[] = [];

    servei.obtenirAnimals().subscribe(animals => {
      resultat = animals;
    });

    const peticio = http.expectOne(url);

    expect(peticio.request.method).toBe('GET');

    peticio.flush([ANIMAL_API]);

    expect(resultat).toEqual([
      {
        id: 1,
        nom: 'Luna',
        descripcio: 'Gossa tranquil·la i afectuosa.',
        categoria: 'Gos',
        dataArribada: '2026-09-12',
        ubicacio: 'Barcelona',
        edat: 4,
        destacat: false,
      },
    ]);
  });

  it('fa POST amb el format de l’API i adapta l’animal creat', () => {
    const nouAnimal: Omit<Animal, 'id'> = {
      nom: ' Neu ',
      descripcio: ' Gata tranquil·la i afectuosa. ',
      categoria: 'Gat',
      dataArribada: '2026-11-23',
      ubicacio: ' Barcelona ',
      edat: 2,
      destacat: true,
    };

    let resultat: Animal | undefined;

    servei.crearAnimal(nouAnimal).subscribe(animal => {
      resultat = animal;
    });

    const peticio = http.expectOne(url);

    expect(peticio.request.method).toBe('POST');
    expect(peticio.request.body).toEqual({
      name: 'Neu',
      description: 'Gata tranquil·la i afectuosa.',
      species: 'gat',
      arrival_date: '2026-11-23',
      location: 'Barcelona',
      age: '2',
      featured: true,
    });

    peticio.flush({
      ...peticio.request.body,
      id: 11,
    });

    expect(resultat).toEqual({
      id: 11,
      nom: 'Neu',
      descripcio: 'Gata tranquil·la i afectuosa.',
      categoria: 'Gat',
      dataArribada: '2026-11-23',
      ubicacio: 'Barcelona',
      edat: 2,
      destacat: true,
    });
  });
    it('emet càrrega i filtra per nom i espècie', () => {
    const gatApi: AnimalApi = {
      ...ANIMAL_API,
      id: 2,
      name: 'Luna Petita',
      species: 'gat',
    };

    const estats: string[] = [];
    let resultat: Animal[] = [];

    servei.cercar({
      text: ' LUNA ',
      categoria: 'Gat',
    });

    const subscripcio = servei.estat$.subscribe(estat => {
      estats.push(estat.estat);

      if (estat.estat === 'exit') {
        resultat = estat.animals;
      }
    });

    expect(estats).toEqual(['carregant']);

    http.expectOne(url).flush([ANIMAL_API, gatApi]);

    expect(estats).toEqual(['carregant', 'exit']);
    expect(resultat.map(animal => animal.id)).toEqual([2]);

    subscripcio.unsubscribe();
  });

  it('cancel·la la petició anterior quan arriba una nova cerca', () => {
    let resultat: Animal[] = [];

    const subscripcio = servei.estat$.subscribe(estat => {
      if (estat.estat === 'exit') {
        resultat = estat.animals;
      }
    });

    const primeraPeticio = http.expectOne(url);

    servei.cercar({
      text: 'Luna',
      categoria: 'Gos',
    });

    expect(primeraPeticio.cancelled).toBe(true);

    const segonaPeticio = http.expectOne(url);
    segonaPeticio.flush([ANIMAL_API]);

    expect(resultat.map(animal => animal.nom)).toEqual(['Luna']);

    subscripcio.unsubscribe();
  });

  it('emet error i reintenta conservant els últims criteris', () => {
    const gatApi: AnimalApi = {
      ...ANIMAL_API,
      id: 2,
      name: 'Luna Petita',
      species: 'gat',
    };

    const estats: string[] = [];
    let resultat: Animal[] = [];
    let missatgeError = '';

    servei.cercar({
      text: 'Luna',
      categoria: 'Gat',
    });

    const subscripcio = servei.estat$.subscribe(estat => {
      estats.push(estat.estat);

      if (estat.estat === 'exit') {
        resultat = estat.animals;
      } else if (estat.estat === 'error') {
        missatgeError = estat.missatge;
      }
    });

    http.expectOne(url).flush('API no disponible', {
      status: 503,
      statusText: 'Service Unavailable',
    });

    expect(estats).toEqual(['carregant', 'error']);
    expect(missatgeError).toContain(
      'No s’han pogut carregar els animals',
    );

    servei.reintentar();

    expect(estats).toEqual([
      'carregant',
      'error',
      'carregant',
    ]);

    http.expectOne(url).flush([ANIMAL_API, gatApi]);

    expect(estats).toEqual([
      'carregant',
      'error',
      'carregant',
      'exit',
    ]);
    expect(resultat.map(animal => animal.id)).toEqual([2]);

    subscripcio.unsubscribe();
  });
});