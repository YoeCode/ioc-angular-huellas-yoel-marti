import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { App } from './app.component';
import { authGuard } from './guards/auth.guard';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-pagina-prova',
  standalone: true,
  template: '<h2>Pàgina de prova</h2>',
})
class PaginaProvaComponent {}

const RUTES_PROVA: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'inici',
  },
  {
    path: 'inici',
    title: 'Inici · Huellas',
    component: PaginaProvaComponent,
  },
  {
    path: 'animals',
    title: 'Animals · Huellas',
    component: PaginaProvaComponent,
  },
  {
    path: 'login',
    title: 'Accés · Huellas',
    component: PaginaProvaComponent,
  },
  {
    path: 'gestio',
    canActivate: [authGuard],
    children: [
      {
        path: 'nou',
        title: 'Nou animal · Huellas',
        component: PaginaProvaComponent,
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'inici',
  },
];

describe('Huellas: navegació i protecció', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let auth: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, PaginaProvaComponent],
      providers: [
        provideRouter(RUTES_PROVA),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    auth = TestBed.inject(AuthService);

    fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    await router.navigateByUrl('/inici');
    await fixture.whenStable();
  });

  it('mostra Huellas, quatre destinacions i la pàgina navegada', () => {
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent).toContain('Huellas');

    const enllacos = Array.from(
      el.querySelectorAll('nav[aria-label="Navegació principal"] a'),
    );

    expect(enllacos.map(a => a.textContent?.trim())).toEqual([
      'Inici',
      'Animals',
      'Gestió',
      'Accés',
    ]);

    expect(el.querySelector('main h2')?.textContent)
      .toContain('Pàgina de prova');
  });

  it('actualitza l’indicador i marca la ruta activa', async () => {
    await router.navigateByUrl('/animals');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.paginaActual())
      .toBe('Animals · Huellas');

    expect(el.textContent).toContain('Ets a: Animals · Huellas');

    const actiu = el.querySelector(
      'nav a[aria-current="page"]',
    );

    expect(actiu?.textContent?.trim()).toBe('Animals');
    expect(actiu?.classList.contains('actiu')).toBe(true);
  });

  it('redirigeix una ruta desconeguda a inici', async () => {
    await router.navigateByUrl('/ruta-inexistent');
    await fixture.whenStable();

    expect(router.url).toBe('/inici');
  });

  it('redirigeix al login amb returnUrl si no hi ha sessió', async () => {
    await router.navigateByUrl('/gestio/nou');
    await fixture.whenStable();

    const url = router.parseUrl(router.url);

    expect(url.root.children['primary'].segments[0].path)
      .toBe('login');

    expect(url.queryParams['returnUrl']).toBe('/gestio/nou');
    expect(auth.usuari()).toBeNull();
  });

  it('permet entrar a gestió amb una sessió vàlida', async () => {
    expect(
      auth.iniciarSessio('admin', 'huellas123'),
    ).toBe(true);

    await router.navigateByUrl('/gestio/nou');
    await fixture.whenStable();

    expect(router.url).toBe('/gestio/nou');
    expect(fixture.componentInstance.paginaActual())
      .toBe('Nou animal · Huellas');
  });
});