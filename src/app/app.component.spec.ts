import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './app.component';
import { Animal } from './models/animal.model';
import { EstatAnimals } from './models/estat-animals.model';
import { AnimalsService } from './services/animals.service';

const ANIMALS_PROVA: Animal[] = [
  {
    id: 1,
    nom: 'Luna',
    descripcio: 'Gossa tranquil·la i afectuosa.',
    categoria: 'Gos',
    dataArribada: '2026-09-12',
    ubicacio: 'Barcelona',
    edat: 4,
    destacat: true,
  },
  {
    id: 2,
    nom: 'Luna Petita',
    descripcio: 'Gata curiosa que gaudeix explorant.',
    categoria: 'Gat',
    dataArribada: '2026-09-18',
    ubicacio: 'Girona',
    edat: 2,
  },
];

describe('Huellas: component principal', () => {
  let estat: BehaviorSubject<EstatAnimals>;
  let servei: {
    estat$: ReturnType<BehaviorSubject<EstatAnimals>['asObservable']>;
    cercar: ReturnType<typeof vi.fn>;
    reintentar: ReturnType<typeof vi.fn>;
    obtenirAnimals: ReturnType<typeof vi.fn>;
    crearAnimal: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    estat = new BehaviorSubject<EstatAnimals>({
      estat: 'carregant',
    });

    servei = {
      estat$: estat.asObservable(),
      cercar: vi.fn(),
      reintentar: vi.fn(),
      obtenirAnimals: vi.fn(() => of(ANIMALS_PROVA)),
      crearAnimal: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: AnimalsService, useValue: servei },
      ],
    }).compileComponents();
  });

  it('mostra càrrega i després els animals rebuts', async () => {
    const f = TestBed.createComponent(App);
    await f.whenStable();

    const el = f.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Carregant animals');
    expect(el.querySelectorAll('app-targeta-animal').length).toBe(0);

    estat.next({
      estat: 'exit',
      animals: ANIMALS_PROVA,
    });
    await f.whenStable();

    expect(el.querySelector('h1')?.textContent).toContain('Huellas');
    expect(el.querySelectorAll('app-targeta-animal').length).toBe(2);
    expect(el.querySelector('.resultats')?.textContent)
      .toContain('2 resultats');
  });

  it('envia els criteris al servei amb el text retallat', async () => {
    const f = TestBed.createComponent(App);
    await f.whenStable();

    f.componentInstance.aplicaFiltres({
      text: ' LUNA ',
      categoria: 'Gat',
    });

    expect(servei.cercar).toHaveBeenCalledWith({
      text: 'LUNA',
      categoria: 'Gat',
    });
  });

  it('conserva la selecció visible i neteja la que queda exclosa', async () => {
    const f = TestBed.createComponent(App);
    await f.whenStable();

    f.componentInstance.selecciona(ANIMALS_PROVA[0]);

    estat.next({
      estat: 'exit',
      animals: [ANIMALS_PROVA[0]],
    });
    await f.whenStable();

    expect(f.componentInstance.animalSeleccionat?.id).toBe(1);

    estat.next({
      estat: 'exit',
      animals: [ANIMALS_PROVA[1]],
    });
    await f.whenStable();

    expect(f.componentInstance.animalSeleccionat).toBeNull();
  });

  it('propaga el clic de la targeta i mostra la data formatada', async () => {
    const f = TestBed.createComponent(App);
    await f.whenStable();

    estat.next({
      estat: 'exit',
      animals: ANIMALS_PROVA,
    });
    await f.whenStable();

    const el = f.nativeElement as HTMLElement;
    const boto = el.querySelector(
      'app-targeta-animal button',
    ) as HTMLButtonElement;

    boto.click();
    await f.whenStable();

    expect(f.componentInstance.animalSeleccionat?.nom).toBe('Luna');
    expect(el.querySelector('aside')?.textContent)
      .toContain('12/09/2026');
    expect(boto.getAttribute('aria-pressed')).toBe('true');
  });

  it('mostra estat buit quan el servei retorna una llista buida', async () => {
    const f = TestBed.createComponent(App);
    await f.whenStable();

    estat.next({
      estat: 'exit',
      animals: [],
    });
    await f.whenStable();

    const el = f.nativeElement as HTMLElement;

    expect(
      el.querySelector('section[aria-label="Llistat d’animals"]')
        ?.textContent,
    ).toContain('No hi ha resultats');

    expect(el.querySelector('.resultats')?.textContent)
      .toContain('0 resultats');
  });

  it('mostra l’error i delega el reintent al servei', async () => {
    const f = TestBed.createComponent(App);
    await f.whenStable();

    estat.next({
      estat: 'error',
      missatge: 'API no disponible',
    });
    await f.whenStable();

    const el = f.nativeElement as HTMLElement;

    expect(el.textContent).toContain('API no disponible');
    expect(el.querySelectorAll('app-targeta-animal').length).toBe(0);

    const boto = Array.from(el.querySelectorAll('button'))
      .find(element => element.textContent?.trim() === 'Reintentar');

    expect(boto).toBeDefined();
    boto!.click();

    expect(servei.reintentar).toHaveBeenCalledTimes(1);
  });
});