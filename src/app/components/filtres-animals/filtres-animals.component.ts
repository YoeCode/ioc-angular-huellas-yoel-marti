import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnimalsService } from '../../services/animals.service';
import { HistorialCerquesService } from '../../services/historial-cerques.service';
import { cercaAnimalsValidator } from '../../validators/cerca-animals.validator';

import { FiltresAnimals } from '../../models/animal.model';


@Component({
  selector: 'app-filtres-animals',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './filtres-animals.component.html',
  styleUrl: './filtres-animals.component.scss',
})
export class FiltresAnimalsComponent implements OnChanges{
  private readonly fb = inject(FormBuilder).nonNullable;
  @Input() filtres: FiltresAnimals = {
  text: '',
  categoria: '',
};

  @Output() aplicarFiltres = new EventEmitter<FiltresAnimals>();

  private readonly animalsService = inject(AnimalsService);
  private readonly canviDetector = inject(ChangeDetectorRef);
  public readonly historial = inject(HistorialCerquesService);

  public readonly formulari = this.fb.group({
    text: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        control => {
          const text = String(control.value ?? '').trim();

          return text.length >= 3
            ? null
            : { textCurt: true };
        },
      ],
    ],
    categoria: [''],
  },{
    asyncValidators: [
      cercaAnimalsValidator(this.animalsService),
    ]
  });

  constructor() {
  this.formulari.statusChanges
    .pipe(takeUntilDestroyed())
    .subscribe(() => {
      this.canviDetector.markForCheck();
    });
}
public ngOnChanges(changes: SimpleChanges): void {
  if (!changes['filtres']) {
    return;
  }

  const actuals = this.formulari.getRawValue();

  if (
    actuals.text !== this.filtres.text
    || actuals.categoria !== this.filtres.categoria
  ) {
    this.formulari.patchValue({
      text: this.filtres.text,
      categoria: this.filtres.categoria,
    });
  }
}

  public aplica(): void {
  this.formulari.markAllAsTouched();

  if (this.formulari.invalid || this.formulari.pending) {
    return;
  }

  const filtres = this.formulari.getRawValue();

  this.historial.desaTerme(filtres.text);

  this.aplicarFiltres.emit({
    text: filtres.text.trim(),
    categoria: filtres.categoria,
  });
}

  public restableix(): void {
    this.formulari.reset();

    this.aplicarFiltres.emit({
      text: '',
      categoria: '',
    });
  }

  public recuperarCerca(terme: string): void {
  this.formulari.setValue({
    text: terme,
    categoria: '',
  });

  this.formulari.controls.text.markAsTouched();
}
}