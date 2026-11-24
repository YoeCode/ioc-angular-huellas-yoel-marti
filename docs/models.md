# Models i adaptador de Huellas

## Fitxers

- Model API: src/app/models/animal-api.model.ts
- Model intern: src/app/models/animal.model.ts
- Adaptador: src/app/adapters/animal.adapter.ts

AnimalApi representa la resposta de l’API.
Animal representa les dades que utilitza la interfície.
La funció adaptaAnimal transforma i normalitza cada animal rebut.

## Mapatge API → model intern

| Camp API | Tipus API | Camp intern | Tipus intern | Transformació |
| --- | --- | --- | --- | --- |
| id | number | id | number | Es conserva. |
| name | string | nom | string | trim(); si queda buit, Animal sense nom. |
| description | string | descripcio | string | trim(); si queda buit, Descripció no disponible. |
| species | string | categoria | Especie | Elimina espais i converteix gos/gat/conill en Gos/Gat/Conill. Una espècie desconeguda genera un error. |
| arrival_date | string | dataArribada | string | Elimina espais; conserva la data ISO de l’API. |
| location | string | ubicacio | string | trim(); si queda buit, Ubicació no indicada. |
| age | string | edat | number | Converteix amb Number(); si no és finit o és negatiu, assigna 0. |
| featured | boolean opcional | destacat | boolean opcional | Si no arriba, assigna false. |

## Exemple de normalització

Un animal rebut amb name: " Luna ", species: "gos" i age: "4"
es transforma en nom: "Luna", categoria: "Gos" i edat: 4.

Si featured no està informat, destacat pren el valor false.