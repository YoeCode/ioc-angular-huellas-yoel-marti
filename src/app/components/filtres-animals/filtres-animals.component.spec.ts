import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { FiltresAnimalsComponent } from './filtres-animals.component';
import { AnimalsService } from '../../services/animals.service';
import { HistorialCerquesService } from '../../services/historial-cerques.service';
import { Animal } from '../../models/animal.model';

const ANIMALS_PROVA: Animal[] = [
  {
    id: 1,
    nom: 'Luna',
    descripcio: 'Gossa tranquil·la i afectuosa.',
    categoria: 'Gos',
    dataArribada: '2026-09-12',
    ubicacio: 'Barcelona',
    edat: 4,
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

describe('Formulari reactiu de cerca', () => {
  let fixture: ComponentFixture<FiltresAnimalsComponent>;
  let component: FiltresAnimalsComponent;

  const servei = {
    obtenirAnimals: vi.fn(() => of(ANIMALS_PROVA)),
  };

  const historial = {
    termes: signal<string[]>([]),
    avis: signal(''),
    desaTerme: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [FiltresAnimalsComponent],
      providers: [
        { provide: AnimalsService, useValue: servei },
        { provide: HistorialCerquesService, useValue: historial },
      ],
    }).compileComponents();

    vi.useFakeTimers();

    fixture = TestBed.createComponent(FiltresAnimalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('rebutja textos curts sense consultar l’API', () => {
    const emetre = vi.spyOn(component.aplicarFiltres, 'emit');

    component.formulari.controls.text.setValue('Lu');
    component.aplica();

    expect(component.formulari.invalid).toBe(true);
    expect(component.formulari.controls.text.touched).toBe(true);
    expect(servei.obtenirAnimals).not.toHaveBeenCalled();
    expect(emetre).not.toHaveBeenCalled();
    expect(historial.desaTerme).not.toHaveBeenCalled();
  });

  it('espera 400 ms i permet aplicar una cerca amb coincidències', async () => {
    const emetre = vi.spyOn(component.aplicarFiltres, 'emit');

    component.formulari.setValue({
      text: ' Luna ',
      categoria: 'Gat',
    });

    expect(component.formulari.pending).toBe(true);

    await vi.advanceTimersByTimeAsync(399);

    expect(servei.obtenirAnimals).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);

    expect(servei.obtenirAnimals).toHaveBeenCalledTimes(1);
    expect(component.formulari.valid).toBe(true);

    component.aplica();

    expect(emetre).toHaveBeenCalledWith({
      text: 'Luna',
      categoria: 'Gat',
    });
    expect(historial.desaTerme).toHaveBeenCalledWith(' Luna ');
  });

  it('rebutja una cerca sense coincidències i no la desa', async () => {
    const emetre = vi.spyOn(component.aplicarFiltres, 'emit');

    component.formulari.setValue({
      text: 'zzzz',
      categoria: '',
    });

    await vi.advanceTimersByTimeAsync(400);

    expect(component.formulari.hasError('senseResultats')).toBe(true);
    expect(component.formulari.invalid).toBe(true);

    component.aplica();

    expect(emetre).not.toHaveBeenCalled();
    expect(historial.desaTerme).not.toHaveBeenCalled();
  });

  it('recupera un terme i restableix els camps i els criteris', async () => {
    const emetre = vi.spyOn(component.aplicarFiltres, 'emit');

    component.formulari.controls.categoria.setValue('Gos');
    component.recuperarCerca('Luna');

    expect(component.formulari.getRawValue()).toEqual({
      text: 'Luna',
      categoria: '',
    });

    await vi.advanceTimersByTimeAsync(400);

    expect(component.formulari.valid).toBe(true);

    component.restableix();

    expect(component.formulari.getRawValue()).toEqual({
      text: '',
      categoria: '',
    });
    expect(component.formulari.pristine).toBe(true);
    expect(component.formulari.untouched).toBe(true);
    expect(emetre).toHaveBeenLastCalledWith({
      text: '',
      categoria: '',
    });
    expect(historial.desaTerme).not.toHaveBeenCalled();
  });
});