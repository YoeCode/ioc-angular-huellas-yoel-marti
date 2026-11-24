export interface AnimalApi {
  id: number;
  name: string;
  description: string;
  species: string;
  arrival_date: string;
  location: string;
  age: string;
  featured?: boolean;
}