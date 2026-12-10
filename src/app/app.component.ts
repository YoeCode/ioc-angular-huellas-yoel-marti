import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class App {
  private readonly router = inject(Router);

  public readonly appName = 'Huellas';

  public readonly paginaActual = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => {
        let ruta = this.router.routerState.snapshot.root;

        while (ruta.firstChild) {
          ruta = ruta.firstChild;
        }

        return ruta.title ?? 'Huellas';
      }),
    ),
    { initialValue: 'Huellas' },
  );
}