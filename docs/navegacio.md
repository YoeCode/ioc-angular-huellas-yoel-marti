# Navegació i arquitectura de Huellas

## Organització del projecte

```text
api/
  db.json
docs/
  models.md
  serveis.md
  formularis.md
  navegacio.md
src/app/
  adapters/
  components/
    consells-adopcio/
    etiqueta-especie/
    filtres-animals/
    llista-animals/
    nou-animal/
    targeta-animal/
  config/
    api.config.ts
  guards/
    auth.guard.ts
  models/
  pages/
    inici/
    cataleg/
    detall-animal/
    login/
    gestio/
      gestio.routes.ts
      nou-animal-page/
  services/
    animals.service.ts
    auth.service.ts
    historial-cerques.service.ts
  app.component.ts
  app.component.html
  app.component.scss
  app.config.ts
  app.routes.ts
```

## Separació de responsabilitats

- App: estructura comuna, menú, indicador de navegació i RouterOutlet.
- pages: pàgines associades a rutes.
- components: peces reutilitzables de presentació i formularis.
- services: accés HTTP, historial i autenticació simulada.
- guards: control d’accés a les rutes.
- models: tipus de dades.
- adapters: transformació de dades de l’API.
- config: configuració centralitzada de l’API.

## Mapa de rutes

| Ruta | Pàgina o secció | Funció |
| --- | --- | --- |
| /inici | IniciComponent | Benvinguda i consells diferits. |
| /animals | CatalegComponent | Catàleg i cerca. |
| /animals/:id | DetallAnimalComponent | Detall d’un animal. |
| /login | LoginComponent | Autenticació simulada. |
| /gestio | GESTIO_ROUTES | Secció lazy; redirigeix a nou. |
| /gestio/nou | NouAnimalPageComponent | Alta protegida. |
| / | Redirecció | Porta a /inici. |
| ** | Redirecció | Porta les adreces desconegudes a /inici. |

## Navegació

El menú utilitza RouterLink i RouterLinkActive.
ariaCurrentWhenActive identifica la pàgina actual.

L’indicador «Ets a» mostra el títol de la ruta més profunda.
App escolta NavigationEnd i exposa el títol amb toSignal().

Seleccionar un animal al catàleg executa Router.navigate()
per obrir /animals/:id.

Després d’una alta correcta, la pàgina de gestió navega
al detall de l’animal creat.

## Paràmetres i estat de la URL

DetallAnimalComponent llegeix id amb ActivatedRoute.paramMap.

Les seccions del detall utilitzen:
- tab=detall
- tab=ubicacio
- tab=data

El catàleg conserva la cerca amb text i categoria.
Exemple: /animals?text=Luna&categoria=Gat.

CatalegComponent escolta queryParamMap i consulta el servei.
Els filtres es passen al formulari mitjançant @Input.
ngOnChanges sincronitza els camps quan canvia la URL.

Això permet recuperar la cerca en recarregar i navegar
amb els botons Enrere i Endavant.

## Autenticació i protecció

AuthService conserva l’usuari amb una signal.

Credencials de demostració:
- Usuari: admin
- Contrasenya: huellas123

authGuard és un guard funcional CanActivateFn aplicat a /gestio.
Si no hi ha sessió, retorna un UrlTree cap a /login
amb returnUrl igual a la ruta sol·licitada.

LoginComponent valida les credencials i consumeix returnUrl.
Admet retorns que comencen per /gestio/ i utilitza
/gestio/nou com a destinació per defecte.

La sessió és en memòria i es perd en recarregar.
És una simulació educativa, no una autenticació de producció.

## Lazy loading i preloading

Les pàgines utilitzen loadComponent.

La secció /gestio utilitza loadChildren per carregar
pages/gestio/gestio.routes.ts.

app.config.ts configura:
provideRouter(routes, withPreloading(PreloadAllModules)).

El preloading descarrega rutes en segon pla.
No autoritza l’accés: el guard continua comprovant la sessió.

## Decisions de rendiment

### OnPush

LlistaAnimalsComponent i TargetaAnimalComponent declaren
ChangeDetectionStrategy.OnPush explícitament.

El servei retorna nous arrays en obtenir i filtrar dades.
Les entrades i els esdeveniments mantenen la compatibilitat
amb aquesta estratègia.

### Angular CDK

LlistaAnimalsComponent utilitza ScrollingModule,
cdk-virtual-scroll-viewport i *cdkVirtualFor.

Les files tenen una altura fixa de 320 px, igual a itemSize.
La identificació dels elements utilitza animal.id.
Es renderitzen els elements propers al viewport i un buffer.

### Contingut diferit

IniciComponent utilitza @defer (on interaction) per carregar
ConsellsAdopcioComponent quan l’usuari prem el botó del placeholder.

Els consells són contingut complementari i no són necessaris
per començar a navegar.

## Evidència del build

El build de producció comprovat mostra:
- Mida inicial: 307,83 kB.
- Transferència inicial estimada: 83,74 kB.

Hi ha chunks lazy per al catàleg, el detall, el login,
la pàgina de gestió, l’inici, gestio-routes i els consells,
a més de chunks auxiliars compartits.

Aquestes dades descriuen la mida generada.
No representen una mesura del temps de càrrega real.