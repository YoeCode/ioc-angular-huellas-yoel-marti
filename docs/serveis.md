# Serveis de Huellas

## API local

L’API utilitza json-server 0.17.4 amb les dades d’api/db.json.

- Arrencada: npm run api
- URL base: http://localhost:3000
- Col·lecció: http://localhost:3000/animals
- Configuració centralitzada: src/app/config/api.config.ts

Angular s’executa en una altra terminal amb ng serve.

## AnimalsService

Fitxer: src/app/services/animals.service.ts

El servei injecta HttpClient i encapsula les peticions HTTP.
Els components no construeixen URLs ni fan peticions directament.

### GET

obtenirAnimals() consulta GET /animals.

Rep AnimalApi[], aplica adaptaAnimal a cada element
i retorna un Observable<Animal[]>.

### POST

crearAnimal() rep un animal del model intern sense id.

Converteix els camps al format de l’API i envia POST /animals.
json-server assigna l’identificador i desa el nou animal.
La resposta passa per adaptaAnimal abans de retornar-la.

### Cerca i estats

cercar() emet el text i la categoria en un BehaviorSubject.

El flux estat$ utilitza switchMap per iniciar una consulta
amb els criteris actuals. Una nova emissió cancel·la la
subscripció a la consulta anterior.

El filtratge s’aplica al servei sobre les dades adaptades:
coincidència del nom sense distingir majúscules i, si
s’ha seleccionat una espècie, coincidència de categoria.

Estats del llistat:

- carregant: emès amb startWith abans de la consulta.
- exit: conté els animals filtrats; pot ser una llista buida.
- error: conté un missatge per mostrar a la interfície.

catchError és dins de switchMap perquè un error no tanqui
el flux de cerques.

shareReplay comparteix l’últim estat entre subscriptors.

### Reintent

reintentar() torna a emetre els últims criteris.
La interfície pot repetir la consulta sense recarregar la pàgina.

### Validació asíncrona

cercaAnimalsValidator utilitza obtenirAnimals() per comprovar
si el text i la categoria tenen coincidències.

Aquesta comprovació no modifica els criteris del llistat.
La cerca s’aplica quan l’usuari prem Aplica.

## HistorialCerquesService

Fitxer: src/app/services/historial-cerques.service.ts

Desa fins a 10 termes vàlids amb la clau:

huellas.historialCerques

Els termes més recents apareixen primer.
No s’afegeixen duplicats consecutius, ignorant majúscules
i espais exteriors.

La lectura, la conversió JSON i l’escriptura a localStorage
estan protegides amb try/catch.

Si falla la persistència, es mostra un avís.
Les noves entrades poden continuar disponibles en memòria
durant la sessió.