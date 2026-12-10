import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Animal } from '../../../models/animal.model';
import { NouAnimalComponent } from '../../../components/nou-animal/nou-animal.component';

@Component({
  selector: 'app-nou-animal-page',
  standalone: true,
  imports: [
    RouterLink,
    NouAnimalComponent,
  ],
  templateUrl: './nou-animal-page.component.html',
  styleUrl: './nou-animal-page.component.scss',
})
export class NouAnimalPageComponent {
  private readonly router = inject(Router);

  public animalCreat(animal: Animal): void {
    void this.router.navigate(['/animals', animal.id]);
  }
}