import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly usuariIntern = signal<string | null>(null);

  public readonly usuari = this.usuariIntern.asReadonly();

  public iniciarSessio(
    usuari: string,
    contrasenya: string,
  ): boolean {
    const credencialsCorrectes =
      usuari.trim() === 'admin'
      && contrasenya === 'huellas123';

    if (!credencialsCorrectes) {
      return false;
    }

    this.usuariIntern.set('admin');
    return true;
  }

  public tancarSessio(): void {
    this.usuariIntern.set(null);
  }
}