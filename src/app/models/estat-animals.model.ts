import { Animal } from './animal.model';

export type EstatAnimals =
  | {
      estat: 'carregant';
    }
  | {
      estat: 'exit';
      animals: Animal[];
    }
  | {
      estat: 'error';
      missatge: string;
    };