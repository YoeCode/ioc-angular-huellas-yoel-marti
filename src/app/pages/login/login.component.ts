import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  public missatgeError = '';

  public readonly formulari = this.fb.group({
    usuari: ['', Validators.required],
    contrasenya: ['', Validators.required],
  });

  public entrar(): void {
    this.formulari.markAllAsTouched();
    this.missatgeError = '';

    if (this.formulari.invalid) {
      return;
    }

    const dades = this.formulari.getRawValue();

    const correcte = this.auth.iniciarSessio(
      dades.usuari,
      dades.contrasenya,
    );

    if (!correcte) {
      this.missatgeError = 'Usuari o contrasenya incorrectes.';
      return;
    }

    const returnUrl =
      this.route.snapshot.queryParamMap.get('returnUrl');

    const destinacio =
      returnUrl?.startsWith('/gestio/')
        ? returnUrl
        : '/gestio/nou';

    void this.router.navigateByUrl(destinacio);
  }
}