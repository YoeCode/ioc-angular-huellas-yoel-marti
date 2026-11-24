import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class HistorialCerquesService {
  private readonly clau = 'huellas.historialCerques';

  private readonly avisIntern = signal('');
  private readonly termesInterns = signal<string[]>(this.carrega());

  public readonly termes = this.termesInterns.asReadonly();
  public readonly avis = this.avisIntern.asReadonly();

  public desaTerme(valor: string): void {
    const terme = valor.trim();

    if (terme.length < 3) {
      return;
    }

    const actuals = this.termesInterns();

    if (
      actuals[0]?.toLocaleLowerCase('ca')
      === terme.toLocaleLowerCase('ca')
    ) {
      return;
    }

    const nous = [terme, ...actuals].slice(0, 10);

    this.termesInterns.set(nous);

    try {
      localStorage.setItem(this.clau, JSON.stringify(nous));
      this.avisIntern.set('');
    } catch {
      this.avisIntern.set(
        'No s’ha pogut desar l’historial en aquest navegador.',
      );
    }
  }

  private carrega(): string[] {
    try {
      const contingut = localStorage.getItem(this.clau);

      if (!contingut) {
        return [];
      }

      const dades: unknown = JSON.parse(contingut);

      if (!Array.isArray(dades)) {
        return [];
      }

      return dades
        .filter((terme): terme is string => typeof terme === 'string')
        .map(terme => terme.trim())
        .filter(terme => terme.length >= 3)
        .slice(0, 10);
    } catch {
      this.avisIntern.set(
        'No s’ha pogut recuperar l’historial del navegador.',
      );

      return [];
    }
  }
}