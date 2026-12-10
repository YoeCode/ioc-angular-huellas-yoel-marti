import { Component } from '@angular/core';
import { ConsellsAdopcioComponent } from '../../components/consells-adopcio/consells-adopcio.component';

@Component({
  selector: 'app-inici',
  standalone: true,
  imports: [ConsellsAdopcioComponent],
  templateUrl: './inici.component.html',
  styleUrl: './inici.component.scss',
})
export class IniciComponent {}