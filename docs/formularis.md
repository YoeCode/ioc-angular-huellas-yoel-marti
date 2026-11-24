# Formularis de Huellas

Els formularis utilitzen ReactiveFormsModule i FormBuilder
amb controls no anul·lables.

## Formulari de cerca

Fitxers:
- src/app/components/filtres-animals/filtres-animals.component.ts
- src/app/components/filtres-animals/filtres-animals.component.html

### Camps

- text: terme de cerca obligatori.
- categoria: espècie opcional; buida significa totes.

### Validació síncrona

El text utilitza Validators.required i Validators.minLength(3).
Un validador addicional comprova que hi hagi almenys tres
caràcters després d’eliminar els espais exteriors.

L’error es mostra quan el control ha estat tocat i és invàlid.

### Validació asíncrona

Fitxer: src/app/validators/cerca-animals.validator.ts

cercaAnimalsValidator s’aplica al grup del formulari,
perquè comprova conjuntament el text i la categoria.

Espera 400 ms amb timer(400) abans de consultar l’API.
Si els valors canvien, es cancel·la la validació anterior.

Resultats:
- null: existeixen coincidències.
- senseResultats: no hi ha animals que coincideixin.
- apiNoDisponible: no s’ha pogut completar la consulta.

Durant la validació es mostra un missatge amb role="status".
El botó Aplica es deshabilita si el formulari és invàlid
o està pendent de validació.

### Aplicació i neteja

aplica() emet els criteris validats i desa el terme a l’historial.

restableix() reinicia el formulari i emet criteris buits
per recuperar el llistat complet.

### Historial

HistorialCerquesService conserva fins a 10 termes a localStorage.
Evita duplicats consecutius i gestiona errors amb try/catch.

Seleccionar una entrada recupera el text, buida la categoria
i inicia una nova validació. L’usuari prem Aplica per cercar.

## Formulari d’alta

Fitxers:
- src/app/components/nou-animal/nou-animal.component.ts
- src/app/components/nou-animal/nou-animal.component.html

### Camps i validacions

- nom: obligatori, mínim de 3 caràcters.
- descripcio: obligatòria, mínim de 10 caràcters.
- categoria: Gos, Gat o Conill; valor inicial Gos.
- dataArribada: obligatòria.
- ubicacio: obligatòria.
- edat: obligatòria i igual o superior a zero.
- destacat: booleà, inicialment false.

Abans d’enviar, també es comproven les longituds del nom
i la descripció sense espais exteriors i que la ubicació
no contingui només espais.

### Enviament

desa() crida AnimalsService.crearAnimal().

Mentre s’envia, es deshabilita el fieldset i s’eviten
enviaments repetits.

Si l’alta acaba correctament:
- es mostra el nom de l’animal creat;
- es reinicia el formulari;
- s’emet creat perquè App actualitzi el llistat.

Si falla, es mostra un missatge i es conserven els camps.

## Accessibilitat

Els controls tenen labels associats mitjançant for i id.
Els errors utilitzen role="alert".
Els missatges de comprovació i confirmació utilitzen
role="status" i aria-live.