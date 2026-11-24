import { AnimalApi } from '../models/animal-api.model';
import { Animal, Especie } from '../models/animal.model';

function normalitzaEspecie(valor: string): Especie {
  switch (valor.trim().toLowerCase()) {
    case 'gos':
      return 'Gos';
    case 'gat':
      return 'Gat';
    case 'conill':
      return 'Conill';
    default:
      throw new Error(`Espècie desconeguda: ${valor}`);
  }
}

export function adaptaAnimal(api: AnimalApi): Animal {
  const edat = Number(api.age.trim());

  return {
    id: api.id,
    nom: api.name.trim() || 'Animal sense nom',
    descripcio:
      api.description.trim() || 'Descripció no disponible',
    categoria: normalitzaEspecie(api.species),
    dataArribada: api.arrival_date.trim(),
    ubicacio: api.location.trim() || 'Ubicació no indicada',
    edat: Number.isFinite(edat) && edat >= 0 ? edat : 0,
    destacat: api.featured ?? false,
  };
}