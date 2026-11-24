# Huellas · Animals en adopció

Projecte educatiu de **Yoel Martí Solé** per a DA2_OA01,
EAC3: serveis HTTP i formularis avançats (RA3).

Continua el projecte de l’EAC2. Permet consultar animals,
cercar per nom i espècie, veure’n el detall i crear-ne de nous.

Les dades són fictícies; no és un servei real d’adopcions.

## Entorn

- Node.js 24.22.0 LTS.
- Angular i Angular CLI 22.2.1.
- TypeScript 6.0.3.
- json-server 0.17.4, instal·lat com a dependència de desenvolupament.
- Git 2.x.
- Components standalone, SCSS i sense SSR.

Les versions de les dependències queden recollides a
package.json i package-lock.json.

## Instal·lació

Des de la carpeta ioc-angular-huellas-yoel-marti:

```bash
npm install
```

## Execució

Cal mantenir dues terminals obertes a la carpeta del projecte.

### Terminal 1: API

```bash
npm run api
```

- Fitxer de dades: api/db.json.
- Port: 3000.
- URL base: http://localhost:3000.
- Col·lecció: http://localhost:3000/animals.

Les altes amb POST es desen a api/db.json.

### Terminal 2: Angular

```bash
ng serve
```

Obriu http://localhost:4200.

Si Angular CLI no està disponible globalment, utilitzeu:

```bash
npm start
```

## Branca i historial

Branca de treball i lliurament: **ra3-serveis**.

S’hi ha incorporat l’estat final de ra2-components,
amb el commit c201d97 com a punt de partida de l’EAC3.

Per consultar la branca i l’historial:

```bash
git branch --show-current
git --no-pager log --oneline --decorate --max-count=5
```

Repositori:
https://github.com/YoeCode/ioc-angular-huellas-yoel-marti

Branca de lliurament:
https://github.com/YoeCode/ioc-angular-huellas-yoel-marti/tree/ra3-serveis

## API, models i adaptador

- api/db.json: dades inicials amb almenys 10 animals.
- src/app/config/api.config.ts: URL base centralitzada.
- src/app/models/animal-api.model.ts: resposta de l’API.
- src/app/models/animal.model.ts: model intern i criteris de cerca.
- src/app/models/estat-animals.model.ts: estats del llistat.
- src/app/adapters/animal.adapter.ts: transformació i normalització.

L’adaptador elimina espais, substitueix textos buits,
converteix l’edat a número, normalitza les espècies
i aplica un valor per defecte a destacat.

La interfície utilitza les dades adaptades de l’API.
El fitxer mock de l’EAC2 es conserva com a material anterior.

## Serveis

### AnimalsService

Fitxer: src/app/services/animals.service.ts.

- Injecta HttpClient i encapsula les URLs i peticions.
- obtenirAnimals(): GET /animals amb adaptació de la resposta.
- crearAnimal(): POST /animals amb conversió al format de l’API.
- cercar(): actualitza els criteris de text i categoria.
- estat$: exposa càrrega, èxit i error.
- switchMap cancel·la la subscripció a consultes anteriors.
- reintentar(): repeteix l’última consulta.

El filtratge per nom i espècie es fa al servei
després de rebre i adaptar les dades.

### HistorialCerquesService

Fitxer: src/app/services/historial-cerques.service.ts.

Conserva fins a 10 termes amb la clau
huellas.historialCerques a localStorage.

Evita duplicats consecutius ignorant majúscules i espais
exteriors. Protegeix la lectura i l’escriptura amb try/catch.

## Components i formularis

| Component | Responsabilitat |
| --- | --- |
| App | Coordina estats, criteris, selecció i detall. |
| FiltresAnimalsComponent | Formulari reactiu de cerca i historial. |
| NouAnimalComponent | Formulari reactiu d’alta amb POST. |
| LlistaAnimalsComponent | Recorre els animals i reemet la selecció. |
| TargetaAnimalComponent | Mostra un animal en un botó seleccionable. |
| EtiquetaEspecieComponent | Mostra l’espècie normalitzada. |

### Cerca

- Text obligatori amb un mínim de 3 caràcters.
- Categoria opcional.
- Validació asíncrona del text i la categoria contra l’API.
- Espera de 400 ms abans de consultar.
- Aplica deshabilitat si el formulari és invàlid o està pendent.
- Restableix neteja els camps i recupera el llistat complet.
- L’historial permet recuperar un terme i tornar-lo a aplicar.

Exemples:
- Luna + Gat: mostra Luna Petita.
- Lu: error de longitud mínima.
- zzzz: error asíncron sense coincidències; no s’aplica la cerca.

### Alta

Permet introduir nom, descripció, espècie, data d’arribada,
ubicació, edat i marca d’adopció destacada.

Valida els camps, impedeix enviaments repetits mentre desa
i mostra un missatge d’èxit o error.

Després d’una alta correcta, actualitza el llistat
conservant els filtres actius.

## Estats i accessibilitat

- Missatge de càrrega amb role="status".
- Error de consulta amb role="alert" i botó Reintentar.
- Comptador, estat buit i detall amb data formatada.
- Plantilles amb @if, @else i @for amb track.
- Labels associats als camps i focus visible.
- Enllaç de salt al contingut principal.
- Layout adaptable a escriptori i mòbil.

## Comprovacions manuals

1. Arrencar l’API i Angular.
2. Comprovar el llistat i el detall.
3. Aplicar Luna + Gat.
4. Comprovar els errors amb Lu i zzzz.
5. Aplicar cerques i recarregar per comprovar l’historial.
6. Crear un animal i comprovar-lo també a /animals.
7. Aturar l’API, provocar una consulta i observar el banner.
8. Arrencar l’API i prémer Reintentar sense recarregar.
9. Comprovar navegació amb teclat i amplada mòbil.

Per observar la càrrega amb més facilitat es pot executar
temporalment l’API amb:

```bash
npm run api -- --delay 2000
```

Després cal tornar a l’execució normal amb npm run api.

## Proves i compilació

```bash
npm test -- --watch=false
npm run build
```

Les proves estan adaptades als serveis HTTP i als formularis
reactius. La comprovació final ha superat 15 proves en 3 fitxers.
Les peticions HTTP es simulen sense dependre de l’API local.

## Documentació tècnica

- [Models i adaptador](docs/models.md)
- [Serveis](docs/serveis.md)
- [Formularis](docs/formularis.md)

## Lliurament

El document de respostes ODT ha d’incloure les dades del projecte,
les comandes d’execució, les evidències dels exercicis 1–5
i el commit final publicat a ra3-serveis.

El repositori i la branca han de ser públics i accessibles
durant el període de revisió.