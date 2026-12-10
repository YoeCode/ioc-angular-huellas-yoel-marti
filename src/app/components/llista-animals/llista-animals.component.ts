import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { Animal } from '../../models/animal.model';
import { TargetaAnimalComponent } from '../targeta-animal/targeta-animal.component';

@Component({
  selector: 'app-llista-animals',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ScrollingModule,
    TargetaAnimalComponent,
  ],
  templateUrl: './llista-animals.component.html',
  styles: `
    :host {
      display: block;
      min-width: 0;
    }

    .viewport {
      width: 100%;
      height: 640px;
      max-height: 70vh;
    }

    .fila {
      height: 320px;
      padding-bottom: 16px;
      box-sizing: border-box;
    }

    .fila app-targeta-animal {
      display: block;
      height: 100%;
    }
  `,
})
export class LlistaAnimalsComponent {
  @Input() animals: Animal[] = [];
  @Input() seleccionatId: number | null = null;
  @Output() seleccionar = new EventEmitter<Animal>();

  public identificarAnimal(_index: number, animal: Animal): number {
    return animal.id;
  }
}