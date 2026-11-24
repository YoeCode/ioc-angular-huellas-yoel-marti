import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Animal, Especie } from '../../models/animal.model';
import { AnimalsService } from '../../services/animals.service';

@Component({
  selector: 'app-nou-animal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './nou-animal.component.html',
  styleUrl: './nou-animal.component.scss',
})
export class NouAnimalComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly animalsService = inject(AnimalsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly canviDetector = inject(ChangeDetectorRef);

  @Output() creat = new EventEmitter<Animal>();

  public desant = false;
  public missatgeError = '';
  public missatgeExit = '';

  public readonly formulari = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(3)]],
    descripcio: [
      '',
      [Validators.required, Validators.minLength(10)],
    ],
    categoria: this.fb.control<Especie>('Gos'),
    dataArribada: ['', Validators.required],
    ubicacio: ['', Validators.required],
    edat: [0, [Validators.required, Validators.min(0)]],
    destacat: [false],
  });

  public desa(): void {
    if (this.desant) {
      return;
    }

    this.formulari.markAllAsTouched();
    this.missatgeError = '';
    this.missatgeExit = '';

    const dades = this.formulari.getRawValue();

    if (
      this.formulari.invalid
      || dades.nom.trim().length < 3
      || dades.descripcio.trim().length < 10
      || !dades.ubicacio.trim()
    ) {
      this.missatgeError = 'Revisa els camps del formulari.';
      return;
    }

    this.desant = true;

    this.animalsService.crearAnimal(dades)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: animal => {
          this.desant = false;
          this.missatgeExit =
            `S’ha creat ${animal.nom} correctament.`;

          this.formulari.reset();
          this.creat.emit(animal);
          this.canviDetector.markForCheck();
        },
        error: () => {
          this.desant = false;
          this.missatgeError =
            'No s’ha pogut completar l’alta. Comprova que l’API estigui en marxa.';

          this.canviDetector.markForCheck();
        },
      });
  }
}