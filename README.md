# Huellas · Animals en adopció

Projecte educatiu de **Yoel Martí Solé** per a DA2_OA01,
EAC4: navegació, arquitectura i optimització (RA4).

Continua l’aplicació de l’EAC3 amb pàgines navegables,
detall parametritzat, filtres conservats a la URL,
autenticació simulada i una zona de gestió protegida.

Les dades són fictícies; no és un servei real d’adopcions.

## Entorn

- Node.js 24.22.0 LTS.
- Angular i Angular CLI 22.2.1.
- Angular CDK 22.3.3.
- TypeScript 6.0.3.
- json-server 0.17.4 com a dependència de desenvolupament.
- Git 2.x.
- Components standalone, SCSS i sense SSR.

Les versions queden recollides a package.json i package-lock.json.

## Instal·lació

Des de la carpeta ioc-angular-huellas-yoel-marti:

```bash
npm install
```

## Execució

Cal mantenir dues terminals obertes a l’arrel del projecte.

### Terminal 1: API

```bash
npm run api
```

- Dades: api/db.json.
- URL base: http://localhost:3000.
- Col·lecció: http://localhost:3000/animals.
- Les altes amb POST es desen al fitxer JSON.

### Terminal 2: Angular

```bash
ng serve
```

Obriu http://localhost:4200.

Alternativa si Angular CLI no està disponible globalment:

```bash
npm start
```

## Branca i historial

Branca de treball i lliurament: **ra4-navegacio**.

El punt de partida és l’estat final de ra3-serveis,
commit e87beeb, incorporat abans dels canvis de l’EAC4.

```bash
git branch --show-current
git --no-pager log --oneline --decorate --max-count=5
```

Repositori:
https://github.com/YoeCode/ioc-angular-huellas-yoel-marti

Branca de lliurament:
https://github.com/YoeCode/ioc-angular-huellas-yoel-marti/tree/ra4-navegacio

## Mapa de rutes

| Ruta | Pàgina o secció | Funció |
| --- | --- | --- |
| /inici | IniciComponent | Benvinguda i consells diferits. |
| /animals | CatalegComponent | Catàleg i cerca. |
| /animals/:id | DetallAnimalComponent | Detall segons l’identificador. |
| /login | LoginComponent | Accés amb credencials simulades. |
| /gestio | GESTIO_ROUTES | Secció lazy; redirigeix a nou. |
| /gestio/nou | NouAnimalPageComponent | Alta protegida d’animals. |
| / | Redirecció | Porta a /inici. |
| ** | Redirecció | Porta les adreces desconegudes a /inici. |

App conté la capçalera, el menú, l’indicador «Ets a»,
RouterOutlet i el peu de pàgina.

El menú utilitza RouterLink, RouterLinkActive
i ariaCurrentWhenActive.

## Paràmetres i navegació programàtica

DetallAnimalComponent llegeix id amb ActivatedRoute.paramMap.

Les seccions del detall es controlen amb:
- tab=detall
- tab=ubicacio
- tab=data

El catàleg conserva els filtres amb text i categoria:

http://localhost:4200/animals?text=Luna&categoria=Gat

ActivatedRoute.queryParamMap recupera els criteris.
El formulari se sincronitza mitjançant @Input i ngOnChanges.

La cerca es conserva en recarregar i navegar amb Enrere
i Endavant. Restableix elimina els paràmetres.

CatalegComponent utilitza Router.navigate() per obrir el detall.
Després d’una alta, NouAnimalPageComponent navega al detall
de l’animal acabat de crear.

## Autenticació simulada

Credencials de demostració:

- Usuari: admin
- Contrasenya: huellas123

AuthService conserva l’usuari amb una signal.
La sessió és en memòria i es perd en recarregar.

authGuard és un guard funcional CanActivateFn aplicat a /gestio.
Si no hi ha sessió, redirigeix a /login amb returnUrl.

Després del login, s’utilitza Router.navigateByUrl() per tornar
a una destinació que comenci per /gestio/.
La destinació per defecte és /gestio/nou.

És una simulació educativa, no una autenticació de producció.

## Serveis i formularis

AnimalsService encapsula HttpClient:
- GET de la col·lecció amb obtenirAnimals().
- GET d’un animal amb obtenirAnimal(id).
- POST amb crearAnimal().
- Cerca, estats de càrrega/error/èxit i reintent amb switchMap.

Les respostes passen per adaptaAnimal abans d’arribar a la vista.

HistorialCerquesService conserva fins a 10 termes a localStorage,
evita duplicats consecutius i gestiona errors amb try/catch.

FiltresAnimalsComponent utilitza un formulari reactiu:
- Text obligatori de 3 caràcters com a mínim.
- Espècie opcional.
- Validació asíncrona contra l’API amb espera de 400 ms.
- Recuperació de cerques de l’historial.

NouAnimalComponent és el formulari reactiu d’alta.
Ara s’utilitza dins de la pàgina protegida de gestió.

## Arquitectura i càrrega per seccions

- pages: pàgines associades a rutes.
- components: peces reutilitzables.
- services: dades, historial i autenticació.
- guards: protecció de rutes.
- models i adapters: tipatge i normalització.
- config: configuració centralitzada.

Les pàgines utilitzen loadComponent.
La secció de gestió utilitza loadChildren i gestio.routes.ts.

app.config.ts configura el preloading amb:

```typescript
provideRouter(
  routes,
  withPreloading(PreloadAllModules),
)
```

El preloading descarrega codi en segon pla.
El guard continua controlant l’accés a la secció protegida.

## Decisions de rendiment

### OnPush

LlistaAnimalsComponent i TargetaAnimalComponent declaren
ChangeDetectionStrategy.OnPush explícitament.

Les dades de cerca es lliuren en nous arrays i els components
continuen actualitzant-se mitjançant entrades i esdeveniments.

### Llista virtualitzada

LlistaAnimalsComponent utilitza Angular CDK:
ScrollingModule, cdk-virtual-scroll-viewport i *cdkVirtualFor.

Les files tenen una altura fixa de 320 px, igual a itemSize.
Els elements s’identifiquen amb animal.id.

Es renderitzen els elements propers al viewport i un buffer.

### @defer

IniciComponent carrega ConsellsAdopcioComponent
amb @defer (on interaction).

El botó del placeholder activa la càrrega dels consells,
que són contingut complementari.

## Build de producció

```bash
ng build
```

Mesura obtinguda al build comprovat de l’EAC4:

- Mida inicial: 307,83 kB.
- Transferència inicial estimada: 83,74 kB.

Chunks lazy amb nom descriptiu:
- cataleg-component: 40,60 kB.
- nou-animal-page-component: 6,06 kB.
- detall-animal-component: 4,25 kB.
- login-component: 2,68 kB.
- consells-adopcio-component: 930 bytes.
- inici-component: 858 bytes.
- gestio-routes: 204 bytes.

També es generen chunks auxiliars sense nom descriptiu.
Les mides corresponen a Raw size.

Aquestes dades mesuren els fitxers generats,
no el temps real de càrrega en un dispositiu.

## Comprovacions

- Navegació principal i ruta activa.
- Redirecció d’una URL desconeguda.
- Detall mitjançant URL directa.
- Canvi de secció amb el paràmetre tab.
- Cerca conservada en recarregar i navegar Enrere/Endavant.
- Redirecció al login amb returnUrl.
- Error de credencials i retorn després del login correcte.
- Desplaçament de la llista virtualitzada.
- Càrrega dels consells després de la interacció.

Per executar les proves:

```bash
npm test -- --watch=false
```

La suite està adaptada a la separació d’App en pàgines.
S’han superat 14 proves en 3 fitxers: navegació i guard,
servei HTTP i formulari reactiu.

Les proves de navegació utilitzen pàgines de prova i el guard real.
Les peticions HTTP es simulen sense dependre de l’API local.

## Accessibilitat

Enllaç de salt al contingut, labels associats als camps,
focus visible i avisos amb role="status" o role="alert".

La ruta activa i la secció seleccionada del detall
s’identifiquen visualment i amb aria-current.

## Documentació tècnica

- [Models i adaptador](docs/models.md)
- [Serveis](docs/serveis.md)
- [Formularis](docs/formularis.md)
- [Navegació i arquitectura](docs/navegacio.md)

## Lliurament

El document ODT ha d’incloure les dades del projecte,
el mapa de rutes, les credencials simulades, les comandes,
les captures i el commit final publicat a ra4-navegacio.

El repositori i la branca han de ser públics i accessibles
durant el període de revisió.