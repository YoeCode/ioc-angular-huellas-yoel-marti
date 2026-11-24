import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Animal, FiltresAnimals } from './models/animal.model';
import { AnimalsService } from './services/animals.service';

import { LlistaAnimalsComponent } from './components/llista-animals/llista-animals.component';
import { FiltresAnimalsComponent } from './components/filtres-animals/filtres-animals.component';
import { EtiquetaEspecieComponent } from './components/etiqueta-especie/etiqueta-especie.component';
import { NouAnimalComponent } from './components/nou-animal/nou-animal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    DatePipe,
    LlistaAnimalsComponent,
    FiltresAnimalsComponent,
    EtiquetaEspecieComponent,
    NouAnimalComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class App {
  private readonly animalsService = inject(AnimalsService);
  private readonly canviDetector = inject(ChangeDetectorRef);

  public appName = 'Huellas';
  public animalsVisibles: Animal[] = [];
  public animalSeleccionat: Animal | null = null;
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

          if (
            this.animalSeleccionat
            && !this.animalsVisibles.some(
              animal => animal.id === this.animalSeleccionat?.id
            )
          ) {
            this.animalSeleccionat = null;
          }
        } else if (estat.estat === 'error') {
          this.missatgeError = estat.missatge;
          this.animalsVisibles = [];
          this.animalSeleccionat = null;
        }

        this.canviDetector.markForCheck();
      });
  }

  public aplicaFiltres(filtres: FiltresAnimals): void {
    this.filtresActius = {
      text: filtres.text.trim(),
      categoria: filtres.categoria,
    };

    this.animalsService.cercar(this.filtresActius);
  }

  public reintentar(): void {
    this.animalsService.reintentar();
  }

  public selecciona(animal: Animal): void {
    this.animalSeleccionat = animal;
  }

  public animalCreat(): void {
  this.animalsService.reintentar();
  }
}