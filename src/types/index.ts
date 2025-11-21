export type UserRole = 'admin' | 'ajouteur' | 'visiteur';

export interface User {
  uid: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: Date;
}

export interface Deces {
  id?: string;
  nom: string;
  age: number;
  dateDeces: Date;
  lieuJanaza: string;
  heureJanaza: string;
  lieuEnterrement: string;
  proches: string[];
  photo?: string;
  creePar: string;
  creeLe: Date;
}
